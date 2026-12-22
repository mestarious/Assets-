// The drawing kit shared by the build_*.mjs planner scripts.
import { createHash } from 'node:crypto';
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

export const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const require = createRequire(join(process.cwd(), 'x.js'));
const { chromium } = require('playwright');

export let W = 1000, H = 1414; // pages are drawn in these units and saved SCALE times larger
export const SCALE = 1.5;
export const setPage = (w, h) => { W = w; H = h; };
export const DAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
export const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
export const LONG = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];
export const two = (n) => String(n).padStart(2, '0');
export const range = (n) => Array.from({ length: n }, (_, i) => i + 1);

// The dates of one year. Weeks start on Monday; a week belongs to the month most of it is in.
export const DAY = 86400000;
export function calendar(year) {
  const utc = (m, d) => Date.UTC(year, m - 1, d);
  const at = (t) => { const d = new Date(t); return { m: d.getUTCMonth() + 1, d: d.getUTCDate(), wd: (d.getUTCDay() + 6) % 7 }; };
  const FIRST = utc(1, 1), LAST = utc(12, 31), WEEK1 = FIRST - at(FIRST).wd * DAY;
  const weekOf = (t) => Math.floor((t - WEEK1) / DAY / 7) + 1, weekStart = (n) => WEEK1 + (n - 1) * 7 * DAY;
  const short = (t) => { const { d, m } = at(t); return `${d} ${MONTHS[m - 1].slice(0, 3)}`; };
  return {
    utc, at, FIRST, LAST, weekOf, weekStart, short, WEEKS: weekOf(LAST),
    daysIn: (m) => at(utc(m + 1, 0)).d,
    dayId: (t) => { const { m, d } = at(t); return `day-${two(m)}-${two(d)}`; },
    weekMonth: (n) => at(Math.min(Math.max(weekStart(n) + 3 * DAY, FIRST), LAST)).m,
    weekName: (n) => `Week ${n}: ${short(weekStart(n))} – ${short(weekStart(n) + 6 * DAY)}`,
    dates: Array.from({ length: (LAST - FIRST) / DAY + 1 }, (_, i) => FIRST + i * DAY),
  };
}

const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;');

export class Sheet {
  constructor({ font, bg = '#fff', ink, line, mark }) {
    Object.assign(this, { font, ink, line, mark, svg: [], fields: [], links: [] });
    this.rect(0, 0, W, H, bg);
  }
  raw(s) { this.svg.push(s); }
  rect(x, y, w, h, fill = 'none', stroke = 'none', r = 0, sw = 2) {
    this.raw(`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${fill}" stroke="${stroke}" stroke-width="${sw}"/>`);
  }
  rule(x1, y1, x2, y2 = y1, sw = 2, color = this.line) {
    this.raw(`<path d="M${x1} ${y1}L${x2} ${y2}" stroke="${color}" stroke-width="${sw}"/>`);
  }
  text(x, y, s, size = 24, { font = this.font, weight = 400, fill = this.ink, at = 'start', gap = 0, style = 'normal' } = {}) {
    this.raw(`<text x="${x}" y="${y}" font-family="${font}" font-size="${size}" font-weight="${weight}" fill="${fill}" text-anchor="${at}" letter-spacing="${gap}" font-style="${style}">${esc(s)}</text>`);
  }
  // A bar with its title centred.
  bar(x, y, w, h, s, fill, opts = {}) {
    this.rect(x, y, w, h, fill, opts.stroke, opts.r);
    this.text(x + w / 2, y + h / 2 + (opts.size ?? 24) * 0.35, s, opts.size ?? 24, { weight: 600, at: 'middle', ...opts });
  }
  field(type, id, label, x, y, w, h, extra = {}) {
    this.fields.push({ id, type, label, x: x / W, y: y / H, w: w / W, h: h / H, ...extra });
  }
  // One written line resting on a rule at y.
  write(id, label, x, y, w, type = 'text') {
    this.rule(x, y, x + w);
    this.field(type, id, label, x, y - 34, w, 33);
  }
  // "Label: ______", the rule starting at lx.
  labelled(id, label, x, lx, y, x2, { type, size = 24, weight = 600 } = {}) {
    this.text(x, y - 4, `${label}:`, size, { weight });
    this.write(id, label, lx, y, x2 - lx, type);
  }
  // n ruled lines that are one field; lineHeight keeps the writing on the rules.
  ruled(id, label, x, y, w, n, gap = 40) {
    for (const i of range(n)) this.rule(x, y + i * gap, x + w);
    this.field('area', id, label, x, y, w, n * gap, { lineHeight: gap / H });
  }
  area(id, label, x, y, w, h) { this.field('area', id, label, x, y, w, h); }
  tick(id, label, x, y, s = 34, { round, type = 'tick', group, value, fill = 'none' } = {}) {
    this.rect(x, y, s, s, fill, this.line, round ? s / 2 : 5);
    this.field(type, id, label, x, y, s, s, group ? { group, value } : {});
  }
  face(id, x, y, mood, s = 54) {
    const c = s / 2, X = x + c, Y = y + c, k = s / 54;
    const mouth = [
      `M${X - 13 * k} ${Y + 4 * k}Q${X} ${Y + 24 * k} ${X + 13 * k} ${Y + 4 * k}Z`,
      `M${X - 12 * k} ${Y + 7 * k}Q${X} ${Y + 18 * k} ${X + 12 * k} ${Y + 7 * k}`,
      `M${X - 11 * k} ${Y + 10 * k}H${X + 11 * k}`,
      `M${X - 11 * k} ${Y + 14 * k}Q${X} ${Y + 3 * k} ${X + 11 * k} ${Y + 14 * k}`,
      `M${X - 11 * k} ${Y + 17 * k}Q${X} ${Y - 3 * k} ${X + 11 * k} ${Y + 17 * k}Z`,
    ][mood];
    this.raw(`<g fill="none" stroke="${this.ink}" stroke-width="${2.4 * k}" stroke-linecap="round" stroke-linejoin="round"><circle cx="${X}" cy="${Y}" r="${c - 2}"/><path d="${mouth}"/></g><g fill="${this.ink}"><circle cx="${X - 9 * k}" cy="${Y - 6 * k}" r="${3 * k}"/><circle cx="${X + 9 * k}" cy="${Y - 6 * k}" r="${3 * k}"/></g>`);
    const label = ['Great', 'Good', 'Okay', 'Low', 'Awful'][mood];
    this.field('pick', `${id}-${mood + 1}`, label, x, y, s, s, { group: id, value: mood + 1 });
  }
  faces(id, x, y, step = 68, s = 54) { for (const m of range(5)) this.face(id, x + (m - 1) * step, y, m - 1, s); }
  stars(id, label, x, y, step = 64, s = 50) {
    for (const n of range(5)) {
      const cx = x + (n - 1) * step + s / 2, cy = y + s / 2;
      const pts = range(10).map((i) => {
        const a = (i - 1) * Math.PI / 5 - Math.PI / 2, r = i % 2 ? s / 2 : s / 4.6;
        return `${(cx + r * Math.cos(a)).toFixed(1)},${(cy + r * Math.sin(a)).toFixed(1)}`;
      });
      this.raw(`<polygon points="${pts.join(' ')}" fill="none" stroke="${this.line}" stroke-width="2" stroke-linejoin="round"/>`);
      this.field('rate', `${id}-${n}`, `${label} ${n}`, x + (n - 1) * step, y, s, s, { group: id, value: n });
    }
  }
  numbers(id, label, x, y, n, step, s) {
    for (const i of range(n)) {
      this.tick(`${id}-${i}`, `${label} ${i}`, x + (i - 1) * step, y, s, { round: true, type: 'pick', group: id, value: i });
      this.text(x + (i - 1) * step + s / 2, y + s / 2 + s * 0.17, i, s * 0.46, { at: 'middle' });
    }
  }
  link(to, label, x, y, w, h) { this.links.push(box(to, label, x, y, w, h)); }
  // A box with a title bar in the page's tint.
  panel(x, y, w, h, t, { at: side = 'middle', size = 19 } = {}) {
    this.raw(`<path d="M${x} ${y + 36}V${y + 8}q0 -8 8 -8H${x + w - 8}q8 0 8 8V${y + 36}Z" fill="${this.tint}"/>`);
    this.rect(x, y, w, h, 'none', this.line, 8, 1.8);
    this.rule(x, y + 36, x + w, y + 36, 1.8);
    this.text(side === 'middle' ? x + w / 2 : x + 14, y + 25, t, size, { at: side, weight: 600 });
  }
  note(id, t, x, y, w, h) { this.panel(x, y, w, h, t); this.area(id, t, x + 8, y + 40, w - 16, h - 46); }
  todo(id, label, x, y, w, s = 26, look) { this.tick(`${id}-done`, `${label} done`, x, y - s - 3, s, look); this.write(id, label, x + s + 8, y, w - s - 8); }
  target(x, y, r, color) {
    this.raw(`<g fill="none" stroke="${color}" stroke-width="${r / 9}" stroke-linecap="round"><circle cx="${x}" cy="${y}" r="${r}"/><circle cx="${x}" cy="${y}" r="${r * 0.6}"/><circle cx="${x}" cy="${y}" r="${r * 0.2}" fill="${color}"/><path d="M${x} ${y}L${x + r * 1.15} ${y - r * 1.15}m0 0v${-r * 0.35}m0 ${r * 0.35}h${r * 0.35}"/></g>`);
  }
}

// Stops the build when a field is off the page, repeated, or on top of another.
export function check(id, fields) {
  const bad = (m) => { throw new Error(`${id}: ${m}`); };
  if (new Set(fields.map((f) => f.id)).size !== fields.length) bad('repeated field id');
  fields.forEach((a, i) => {
    if (a.x < 0 || a.y < 0 || a.w <= 0 || a.h <= 0 || a.x + a.w > 1 || a.y + a.h > 1) bad(`${a.id} is off the page`);
    for (const b of fields.slice(i + 1)) {
      if (a.rot && b.rot) continue; // ring cells: their upright boxes overlap, the turned ones do not
      const dx = Math.min(a.x + a.w, b.x + b.w) - Math.max(a.x, b.x), dy = Math.min(a.y + a.h, b.y + b.h) - Math.max(a.y, b.y);
      if (dx > 1e-6 && dy > 1e-6) bad(`${a.id} overlaps ${b.id}`);
    }
  });
}

const FONTS = { Poppins: ['poppins', 400, 600, 700], 'Patrick Hand': ['patrick-hand', 400], Oswald: ['oswald', 400, 600, 700], Nunito: ['nunito', 400, 600, 700], 'Playfair Display': ['playfair-display', 400, 700, '400i'], 'Great Vibes': ['great-vibes', 400] };
const css = Object.entries(FONTS).flatMap(([name, [pkg, ...weights]]) => weights.map((w) => {
  const italic = String(w).endsWith('i'), n = parseInt(w, 10);
  const file = require.resolve(`@fontsource/${pkg}/files/${pkg}-latin-${n}-${italic ? 'italic' : 'normal'}.woff2`);
  return `@font-face{font-family:"${name}";font-weight:${n};font-style:${italic ? 'italic' : 'normal'};src:url(data:font/woff2;base64,${readFileSync(file).toString('base64')})}`;
})).join('');

// What a filled-in page looks like, drawn only from its fields.
export const filled = (f, s) => {
  const said = s.values?.[f.id] ?? (f.type === 'date' ? '22 Dec' : 'abc');
  const x = f.x * W, y = f.y * H, w = f.w * W, h = f.h * H;
  const turn = f.rot ? ` transform="rotate(${f.rot} ${x + w / 2} ${y + h / 2})"` : '';
  const box = `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${s.mark}" fill-opacity=".13"/>`;
  if (f.type === 'text' || f.type === 'date') return `${box}<text x="${x + 4}" y="${y + h - 9}" font-family="Patrick Hand" font-size="22" fill="${s.mark}">${said}</text>`;
  if (f.type === 'area') return box;
  return f.type === 'tick' || f.value <= 2 ? `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="6"${turn} fill="${s.mark}" fill-opacity=".45"/>` : '';
};

export const sha256 = (bytes) => createHash('sha256').update(bytes).digest('hex');
export const rounded = (f) => Object.fromEntries(Object.entries(f).map(([k, v]) => [k, typeof v === 'number' ? +v.toFixed(5) : v]));

// Opens a browser; shot(svg) gives the page as WebP bytes. Up to `tabs` shots run at once.
export async function openStudio(tabs = 4) {
  const browser = await chromium.launch();
  const free = await Promise.all(range(tabs).map(async () => {
    const tab = await browser.newPage({ viewport: { width: W, height: H }, deviceScaleFactor: SCALE });
    await tab.setContent(`<style>${css}body{margin:0}svg{display:block}</style><svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}"></svg>`);
    await tab.evaluate(() => Promise.all([...document.fonts].map((f) => f.load())));
    return tab;
  }));
  const waiting = [];
  const shot = async (body) => {
    const tab = free.pop() ?? await new Promise((give) => waiting.push(give));
    await tab.evaluate((svg) => { document.querySelector('svg').innerHTML = svg; }, body);
    await tab.evaluate(() => Promise.all([...document.querySelectorAll('image')].map((i) => i.decode())));
    const png = (await tab.screenshot()).toString('base64');
    const url = await tab.evaluate(async (data) => {
      const img = new Image();
      img.src = `data:image/png;base64,${data}`;
      await img.decode();
      const c = Object.assign(document.createElement('canvas'), { width: img.width, height: img.height });
      c.getContext('2d').drawImage(img, 0, 0);
      return c.toDataURL('image/webp', 0.9);
    }, png);
    const next = waiting.shift();
    if (next) next(tab); else free.push(tab);
    return Buffer.from(url.split(',')[1], 'base64');
  };
  return { shot, close: () => browser.close() };
}

export const box = (to, label, x, y, w, h) => ({ to, label, x: x / W, y: y / H, w: w / W, h: h / H });

// Draws a linked planner into planner/books/<folder> and lists it in planner/books.json.
// plan: [id, title, draw, art]; pages with the same art share one picture.
export async function writeBook({ folder: name, info, ink, mark, nav, plan, preview }) {
  const folder = `planner/books/${name}`;
  mkdirSync(join(ROOT, folder), { recursive: true });
  if (preview) mkdirSync(preview, { recursive: true });
  const ids = new Set(plan.map(([id]) => id));
  if (ids.size !== plan.length) throw new Error('two pages have the same id');
  const { shot, close } = await openStudio();
  const drawn = new Map(), layouts = new Map(), previews = [];
  const outline = (l) => `<rect x="${l.x * W}" y="${l.y * H}" width="${l.w * W}" height="${l.h * H}" fill="none" stroke="#1565FF" stroke-width="3"/>`;
  const sheets = plan.map(([id, title, draw, art = id]) => {
    const s = draw(), hasNav = id !== 'cover', svg = s.svg.join('');
    const taps = [...(hasNav ? nav : []), ...s.links];
    check(id, [...s.fields, ...taps.map((l, i) => ({ ...l, id: `link ${i} to ${l.to}` }))]);
    for (const l of taps) if (!ids.has(l.to)) throw new Error(`${id} links to ${l.to}, which is not a page`);
    for (const key of Object.keys(s.values ?? {})) if (!s.fields.some((f) => f.id === key)) throw new Error(`${id} fills in ${key}, which is not a field`);
    if (!drawn.has(art)) {
      drawn.set(art, { svg, picture: shot(svg).then((image) => {
        writeFileSync(join(ROOT, folder, `${art}.webp`), image);
        return { file: `${folder}/${art}.webp`, bytes: image.length, sha256: sha256(image) };
      }) });
      if (preview) previews.push(shot(svg + s.fields.map((f) => filled(f, s)).join('') + taps.map(outline).join('')).then((image) => writeFileSync(join(preview, `${art}.webp`), image)));
    } else if (drawn.get(art).svg !== svg) throw new Error(`${id} does not look like the other ${art} pages`);
    const fields = JSON.stringify(s.fields.map(rounded));
    if (!layouts.has(fields)) layouts.set(fields, art);
    return { id, title, art, nav: hasNav, layout: layouts.get(fields), links: s.links.map(rounded), ...(s.values && { values: s.values }) };
  });
  if (new Set(layouts.values()).size !== layouts.size) throw new Error('two layouts have the same name');
  const pages = await Promise.all(sheets.map(async ({ id, title, art, ...rest }) => ({ id, title, ...await drawn.get(art).picture, ...rest })));
  await Promise.all(previews);
  await close();

  const row = (x) => JSON.stringify(x), file = `${folder}/book.json`;
  const text = `{"version":1,${row(info).slice(1, -1)},"width":${W * SCALE},"height":${H * SCALE},"ink":"${ink}","mark":"${mark}","start":"cover",
"nav":${row(nav.map(rounded))},
"layouts":{
${[...layouts].map(([fields, key]) => `${row(key)}:${fields}`).join(',\n')}
},
"pages":[
${pages.map(row).join(',\n')}
]}
`;
  JSON.parse(text);
  writeFileSync(join(ROOT, file), text);
  const listFile = join(ROOT, 'planner/books.json');
  const books = JSON.parse(readFileSync(listFile, 'utf8')).books.filter((b) => b.id !== info.id);
  books.push({ ...info, cover: `${folder}/cover.webp`, file, bytes: Buffer.byteLength(text), sha256: sha256(text) });
  books.sort((a, b) => (a.year ?? 9999) - (b.year ?? 9999) || (a.id < b.id ? -1 : 1));
  writeFileSync(listFile, `{"version":1,"books":[\n${books.map(row).join(',\n')}\n]}\n`);
  console.log(`${pages.length} pages, ${drawn.size} pictures, ${layouts.size} layouts`);
}
