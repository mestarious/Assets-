// The drawing kit shared by the build_*.mjs planner scripts.
import { createHash } from 'node:crypto';
import { copyFileSync, existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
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

// The colours a face, star, drop or heart turns when tapped. Anything else turns the page's mark colour.
const FACE = ['#7DCB72', '#BBDD5F', '#FFD84A', '#FFAE57', '#F47C7C'];
export const GOLD = '#FFD23F', WATER = '#7CC4F2', LOVE = '#F58CA4';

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
    this.field('pick', `${id}-${mood + 1}`, label, x, y, s, s, { group: id, value: mood + 1, tint: FACE[mood] });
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
      this.field('rate', `${id}-${n}`, `${label} ${n}`, x + (n - 1) * step, y, s, s, { group: id, value: n, tint: GOLD });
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

const FONTS = { Poppins: ['poppins', 400, 600, 700], 'Patrick Hand': ['patrick-hand', 400], Oswald: ['oswald', 400, 600, 700], Nunito: ['nunito', 400, 600, 700], 'Playfair Display': ['playfair-display', 400, 700, '400i'], 'Great Vibes': ['great-vibes', 400],
  Pacifico: ['pacifico', 400], 'Dancing Script': ['dancing-script', 700], 'Amatic SC': ['amatic-sc', 700], 'Bebas Neue': ['bebas-neue', 400], Lobster: ['lobster', 400], Satisfy: ['satisfy', 400],
  'Shadows Into Light': ['shadows-into-light', 400], 'Abril Fatface': ['abril-fatface', 400], Cinzel: ['cinzel', 400, 700], 'Cinzel Decorative': ['cinzel-decorative', 700], 'Cormorant Garamond': ['cormorant-garamond', 500, 700, '500i'],
  Fredoka: ['fredoka', 400, 600], 'Baloo 2': ['baloo-2', 500, 700], Comfortaa: ['comfortaa', 400, 700], 'Permanent Marker': ['permanent-marker', 400], Sacramento: ['sacramento', 400], Righteous: ['righteous', 400],
  'Press Start 2P': ['press-start-2p', 400], 'Special Elite': ['special-elite', 400], 'Indie Flower': ['indie-flower', 400], 'Gochi Hand': ['gochi-hand', 400], 'Architects Daughter': ['architects-daughter', 400],
  Orbitron: ['orbitron', 500, 700], Chewy: ['chewy', 400], Quicksand: ['quicksand', 500, 700], 'Josefin Sans': ['josefin-sans', 400, 600], 'DM Serif Display': ['dm-serif-display', 400], 'Marck Script': ['marck-script', 400],
  Caveat: ['caveat', 600], Monoton: ['monoton', 400], Limelight: ['limelight', 400], Rye: ['rye', 400],
  Bangers: ['bangers', 400], 'Comic Neue': ['comic-neue', 400, 700], 'Bowlby One': ['bowlby-one', 400], 'Work Sans': ['work-sans', 400, 600], 'Yeseva One': ['yeseva-one', 400], Lora: ['lora', 400, 700], 'Poiret One': ['poiret-one', 400], Raleway: ['raleway', 400, 700],
  'Share Tech Mono': ['share-tech-mono', 400], 'Kaushan Script': ['kaushan-script', 400], 'Mountains of Christmas': ['mountains-of-christmas', 700], Creepster: ['creepster', 400], UnifrakturCook: ['unifrakturcook', 700], 'Old Standard TT': ['old-standard-tt', 400, 700],
  'Caveat Brush': ['caveat-brush', 400], Karla: ['karla', 400, 700], 'Berkshire Swash': ['berkshire-swash', 400], Philosopher: ['philosopher', 400, 700], Audiowide: ['audiowide', 400], 'Exo 2': ['exo-2', 400, 700], Italiana: ['italiana', 400],
  'Bubblegum Sans': ['bubblegum-sans', 400], Sniglet: ['sniglet', 400], 'Cabin Sketch': ['cabin-sketch', 700], 'Emilys Candy': ['emilys-candy', 400],
  'Titan One': ['titan-one', 400], 'Zen Antique': ['zen-antique', 400], Boogaloo: ['boogaloo', 400], 'Sansita Swashed': ['sansita-swashed', 700], 'Luckiest Guy': ['luckiest-guy', 400], 'Alfa Slab One': ['alfa-slab-one', 400], Playball: ['playball', 400], Metamorphous: ['metamorphous', 400],
  'Tenor Sans': ['tenor-sans', 400], Chango: ['chango', 400], Schoolbell: ['schoolbell', 400], Syncopate: ['syncopate', 700], 'IM Fell English SC': ['im-fell-english-sc', 400], Galindo: ['galindo', 400], 'Pirata One': ['pirata-one', 400], 'Lilita One': ['lilita-one', 400],
  'Varela Round': ['varela-round', 400], Mulish: ['mulish', 400, 700], Cabin: ['cabin', 400, 700], Signika: ['signika', 400, 600], Andika: ['andika', 400, 700], Rubik: ['rubik', 400, 600], Alegreya: ['alegreya', 400, 700], Neucha: ['neucha', 400] };
const FILES = Object.entries(FONTS).flatMap(([family, [pkg, ...weights]]) => weights.map((w) => {
  const style = String(w).endsWith('i') ? 'italic' : 'normal', weight = parseInt(w, 10);
  return { family, weight, style, pkg, from: require.resolve(`@fontsource/${pkg}/files/${pkg}-latin-${weight}-${style}.woff2`) };
}));
const css = FILES.map((f) => `@font-face{font-family:"${f.family}";font-weight:${f.weight};font-style:${f.style};src:url(data:font/woff2;base64,${readFileSync(f.from).toString('base64')})}`).join('');

// The fonts apps need to show a printed word that was changed.
export function saveFonts() {
  mkdirSync(join(ROOT, 'planner/fonts'), { recursive: true });
  const fonts = FILES.map(({ family, weight, style, pkg, from }) => {
    const file = `planner/fonts/${pkg}-${weight}${style === 'italic' ? '-italic' : ''}.woff2`, bytes = readFileSync(from);
    writeFileSync(join(ROOT, file), bytes);
    copyFileSync(join(dirname(from), '../LICENSE'), join(ROOT, `planner/fonts/${pkg}-LICENSE`));
    return { family, weight, style, file, bytes: bytes.length, sha256: sha256(bytes) };
  });
  writeFileSync(join(ROOT, 'planner/fonts.json'), `{"version":1,"fonts":[\n${fonts.map((f) => JSON.stringify(f)).join(',\n')}\n]}\n`);
}

// Colour emoji, drawn once by build_emoji.mjs and used as pictures so they look the same on every phone.
const emojiList = join(ROOT, 'planner/emoji.json');
const EMOJI = new Set(existsSync(emojiList) ? JSON.parse(readFileSync(emojiList, 'utf8')).groups.flatMap((g) => g.emoji) : []);
const SYMBOLS = [...EMOJI].map((e) => `<symbol id="emoji-${e}" viewBox="0 0 144 144"><image width="144" height="144" href="data:image/webp;base64,${readFileSync(join(ROOT, `planner/emoji/${e}.webp`)).toString('base64')}"/></symbol>`).join('');
export const code = (char) => [...char].map((c) => c.codePointAt(0).toString(16)).filter((c) => c !== 'fe0f').join('-');
// dim is how an emoji looks before it is tapped.
export function emoji(char, x, y, s, { dim, turn } = {}) {
  const e = code(char);
  if (!EMOJI.has(e)) throw new Error(`${char} (${e}) is not in planner/emoji.json`);
  return `<use href="#emoji-${e}" x="${x}" y="${y}" width="${s}" height="${s}"${dim ? ' opacity=".42" style="filter:grayscale(1)"' : ''}${turn ? ` transform="rotate(${turn} ${x + s / 2} ${y + s / 2})"` : ''}/>`;
}

// What a filled-in page looks like, drawn only from its fields.
export const filled = (f, s) => {
  const said = s.values?.[f.id] ?? (f.type === 'date' ? '22 Dec' : 'abc');
  const x = f.x * W, y = f.y * H, w = f.w * W, h = f.h * H;
  const turn = f.rot ? ` transform="rotate(${f.rot} ${x + w / 2} ${y + h / 2})"` : '';
  const box = `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${s.mark}" fill-opacity=".13"/>`;
  if (f.type === 'text' || f.type === 'date') return `${box}<text x="${x + 4}" y="${y + h - 9}" font-family="Patrick Hand" font-size="22" fill="${s.mark}">${said}</text>`;
  if (f.type === 'area') return box;
  if (f.emoji) return f.type === 'tick' || f.value <= 2 ? `<use href="#emoji-${f.emoji}" x="${x}" y="${y}" width="${w}" height="${h}"/>` : '';
  return f.type === 'tick' || f.value <= 2 ? `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="6"${turn} fill="${s.mark}" fill-opacity=".45"/>` : '';
};

export const sha256 = (bytes) => createHash('sha256').update(bytes).digest('hex');
export const rounded = (f) => Object.fromEntries(Object.entries(f).map(([k, v]) => [k, typeof v === 'number' ? +v.toFixed(5) : v]));

// Runs in the browser: finds the printed words and pictures people can change, then hides them.
// An element (or group) of class bg is background; one with data-picture is a photo frame.
// taps are the boxes of the page's fields and links, in page units.
// On a page with data-few only titles (data-key) and photo frames can be changed; all else stays printed.
function findPrinted({ taps, W, H }) {
  const svg = document.querySelector('svg');
  const cross = (a, b) => Math.max(0, Math.min(a.x + a.w, b.x + b.w) - Math.max(a.x, b.x)) * Math.max(0, Math.min(a.y + a.h, b.y + b.h) - Math.max(a.y, b.y));
  const holds = (a, b) => b.x + b.w / 2 > a.x && b.x + b.w / 2 < a.x + a.w && b.y + b.h / 2 > a.y && b.y + b.h / 2 < a.y + a.h;
  const boxOf = (el) => { const r = el.getBoundingClientRect(); const x = Math.max(0, r.x - 3), y = Math.max(0, r.y - 3); return { x, y, w: Math.min(W, r.right + 3) - x, h: Math.min(H, r.bottom + 3) - y }; };
  const area = (b) => Math.max(0, b.w) * Math.max(0, b.h);
  const seen = {}, few = !!svg.querySelector('[data-few]'), stays = [];

  const words = [...svg.querySelectorAll('text')].flatMap((el) => {
    const upright = boxOf(el), text = el.textContent.trim();
    // Words inside a circle, a writing box or a link belong to it.
    if (!text || el.closest('.bg') || area(upright) < 20 || taps.some((t) => holds(t, upright))) return [];
    if (few && !('key' in el.dataset) && !('hint' in el.dataset)) { stays.push(upright); return []; }
    const b = el.getBBox(), m = el.getScreenCTM(), k = Math.hypot(m.a, m.b), look = getComputedStyle(el.querySelector('tspan') ?? el), base = getComputedStyle(el);
    const w = b.width * k, h = b.height * k, cx = m.a * (b.x + b.width / 2) + m.c * (b.y + b.height / 2) + m.e, cy = m.b * (b.x + b.width / 2) + m.d * (b.y + b.height / 2) + m.f;
    const rot = Math.round(Math.atan2(m.b, m.a) * 180 / Math.PI), n = seen[text] = (seen[text] ?? 0) + 1, gap = parseFloat(base.letterSpacing) || 0;
    el.style.visibility = 'hidden';
    return [{
      id: `word:${text}${n > 1 ? `#${n}` : ''}`, text, x: cx - w / 2, y: cy - h / 2, w, h, size: parseFloat(base.fontSize) * k,
      font: base.fontFamily.replace(/"/g, ''), weight: +look.fontWeight, color: el.dataset.color ?? look.fill, align: base.textAnchor,
      ...(base.fontStyle === 'italic' && { italic: true }), ...(gap && { gap: gap * k }), ...(rot && { rot }), ...('hint' in el.dataset && { hint: true }),
    }];
  });

  // Separate drawings: shapes with curves, but not a face or star to tap, nor the shape behind a title.
  // A group spread over the page, or over places to write, is only a list of drawings.
  const spread = (el) => { const b = boxOf(el); return area(b) > W * H / 5 || taps.some((t) => cross(t, b)); };
  const parts = (el) => (el.classList.contains('bg') ? [] : el.tagName === 'g' && !el.hasAttribute('transform') && spread(el) ? [...el.children].flatMap(parts) : [el]);
  let pics = [...svg.children].flatMap(parts).flatMap((el) => {
    const whole = ['g', 'image', 'use'].includes(el.tagName);
    if ('picture' in el.dataset) return [{ ...boxOf(el), els: [el], alone: true }];
    if (few) { if (el.tagName === 'use') stays.push(boxOf(el)); return []; }
    const drawn = whole ? !el.querySelector('text') : ['circle', 'ellipse', 'polygon'].includes(el.tagName) || (el.tagName === 'path' && /[cqasz]/i.test(el.getAttribute('d')));
    if (!drawn) return [];
    const b = boxOf(el);
    if (area(b) <= 0 || taps.some((t) => cross(t, b) > area(b) / 2) || (!whole && words.some((w) => holds(b, w)))) return [];
    return [{ ...b, els: [el] }];
  });
  for (let again = true; again;) {
    again = false;
    for (let i = 0; i < pics.length && !again; i++) for (let j = i + 1; j < pics.length && !again; j++) {
      const a = pics[i], b = pics[j];
      if (!cross(a, b) || a.alone || b.alone) continue;
      const x = Math.min(a.x, b.x), y = Math.min(a.y, b.y), u = { els: [...a.els, ...b.els], x, y, w: Math.max(a.x + a.w, b.x + b.w) - x, h: Math.max(a.y + a.h, b.y + b.h) - y };
      if (taps.some((t) => cross(t, u) > cross(t, a) + cross(t, b) + 1)) continue;
      pics[i] = u; pics.splice(j, 1); again = true;
    }
  }
  const pictures = [];
  for (const was of pics.sort((a, b) => area(b) - area(a))) {
    let b = was;
    // A new photo must not cover a place to write or another photo, so cut off the smallest side that does.
    for (const t of [...taps, ...pictures]) if (area(b) && cross(t, b)) {
      const right = b.x + b.w, low = b.y + b.h, size = (c) => (Math.min(c.w, c.h) > 0 ? area(c) : 0);
      b = [{ ...b, w: t.x - b.x }, { ...b, h: t.y - b.y }, { ...b, x: t.x + t.w, w: right - t.x - t.w }, { ...b, y: t.y + t.h, h: low - t.y - t.h }].sort((p, q) => size(q) - size(p))[0];
    }
    if (Math.min(b.w, b.h) >= 34 && Math.max(b.w / b.h, b.h / b.w) < 10 && area(b) >= area(was) * 0.45) {
      // Hidden like the words, unless a word is printed on top: then changing the word must not lose the picture.
      const over = words.some((w) => !w.hint && cross(w, b));
      if (!over) for (const el of b.els) el.style.visibility = 'hidden';
      pictures.push({ x: b.x, y: b.y, w: b.w, h: b.h, id: `picture:${Math.round(b.x)}-${Math.round(b.y)}`, ...(over && { over }) });
    }
  }

  // How much wider a word may grow before it meets something else.
  for (const a of words) {
    const near = [...taps, ...stays, ...words.filter((b) => b !== a), ...pictures.filter((b) => !holds(a, b) && !holds(b, a))].filter((b) => b.y < a.y + a.h * 0.8 && b.y + b.h > a.y + a.h * 0.2);
    const left = a.x - Math.max(12, ...near.filter((b) => b.x < a.x).map((b) => b.x + b.w)), right = Math.min(W - 12, ...near.filter((b) => b.x > a.x).map((b) => b.x)) - a.x - a.w;
    const free = a.align === 'middle' ? 2 * Math.min(left, right) : a.align === 'end' ? left : right;
    a.room = a.rot ? 0 : Math.max(0, Math.min(free - 6, a.w * 3));
  }

  // The outline of what is tapped in each group of faces, stars or circles, in percent of its box.
  const looks = {}, shapes = [...svg.querySelectorAll('circle,ellipse,polygon,path,rect')].map((el) => ({ el, b: boxOf(el) }));
  for (const f of taps) if (f.group && !f.emoji && !f.rot && !looks[f.group]) {
    const fit = shapes.filter(({ b }) => holds(f, b) && area(b) > area(f) * 0.35 && area(b) < area(f) * 1.9).sort((p, q) => area(q.b) - area(p.b))[0]?.el;
    if (!fit) continue;
    const m = fit.getScreenCTM(), long = fit.getTotalLength();
    looks[f.group] = Array.from({ length: 40 }, (_, i) => {
      const p = fit.getPointAtLength(long * i / 40).matrixTransform(m);
      return `${Math.round((p.x - f.x) / f.w * 100)}% ${Math.round((p.y - f.y) / f.h * 100)}%`;
    }).join(',');
  }
  return { words, pictures, looks };
}

// Opens a browser; shot(svg) gives the page as WebP bytes. Up to `tabs` shots run at once.
export async function openStudio(tabs = 4) {
  const browser = await chromium.launch();
  const free = await Promise.all(range(tabs).map(async () => {
    const tab = await browser.newPage({ viewport: { width: W, height: H }, deviceScaleFactor: SCALE });
    await tab.setContent(`<style>${css}body{margin:0}svg{display:block}</style><svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}"></svg><svg width="0" height="0" style="position:absolute">${SYMBOLS}</svg>`);
    await tab.evaluate(() => Promise.all([...document.querySelectorAll("symbol image")].map((i) => i.decode())));
    await tab.evaluate(() => Promise.all([...document.fonts].map((f) => f.load())));
    return tab;
  }));
  const waiting = [];
  const shot = async (body, { prepare, thumb, quality = 0.9 } = {}) => {
    const tab = free.pop() ?? await new Promise((give) => waiting.push(give));
    // The browser can leave patches of the page before on a new one, so it gets an empty page in between.
    await tab.evaluate(async (svg) => {
      const page = document.querySelector('svg'), next = () => new Promise((go) => requestAnimationFrame(() => requestAnimationFrame(go)));
      page.innerHTML = ''; await next(); page.innerHTML = svg; await next();
    }, body);
    await tab.evaluate(() => Promise.all([...document.querySelector('svg').querySelectorAll('image')].map((i) => i.decode())));
    // Titles made to fit a width get smaller until they do.
    await tab.evaluate(() => { for (const el of document.querySelectorAll('text[data-fit]')) { const k = el.dataset.fit / el.getComputedTextLength(); if (k < 1) el.setAttribute('font-size', el.getAttribute('font-size') * k); } });
    await prepare?.(tab);
    const png = (await tab.screenshot()).toString('base64');
    const [url, small] = await tab.evaluate(async ({ data, thumb, quality }) => {
      const img = new Image();
      img.src = `data:image/png;base64,${data}`;
      await img.decode();
      const draw = (width, q) => {
        const c = Object.assign(document.createElement('canvas'), { width, height: Math.round(img.height * width / img.width) }), pen = c.getContext('2d');
        pen.imageSmoothingQuality = 'high';
        pen.drawImage(img, 0, 0, c.width, c.height);
        return c.toDataURL('image/webp', q);
      };
      return [draw(img.width, quality), thumb && draw(360, 0.8)];
    }, { data: png, thumb, quality });
    const next = waiting.shift();
    if (next) next(tab); else free.push(tab);
    if (thumb) writeFileSync(join(ROOT, thumb), Buffer.from(small.split(',')[1], 'base64'));
    return Buffer.from(url.split(',')[1], 'base64');
  };
  // The same page without its words and pictures, saved next to it, with what can be changed on it.
  const printed = async (body, taps, file, quality) => {
    let found;
    const image = await shot(body, { quality, prepare: async (tab) => { found = await tab.evaluate(findPrinted, { taps: taps.map((t) => ({ ...t, x: t.x * W, y: t.y * H, w: t.w * W, h: t.h * H })), W, H }); } });
    writeFileSync(join(ROOT, file), image);
    const part = ({ x, y, w, h, size, gap, room, ...rest }) => rounded({ ...rest, x: x / W, y: y / H, w: w / W, h: h / H, ...(size && { size: size / H, room: room / W }), ...(gap && { gap: gap / H }) });
    return { blank: { file, bytes: image.length, sha256: sha256(image) }, words: found.words.map(part), pictures: found.pictures.map(part), looks: found.looks };
  };
  return { shot, printed, close: () => browser.close() };
}

// A link this big (a cover, say) lies under the words and pictures people can change; apps show an Open button for it.
const BIG = 0.1;
export const box = (to, label, x, y, w, h) => ({ to, label, x: x / W, y: y / H, w: w / W, h: h / H });

// Draws a linked planner into planner/books/<folder> and lists it in planner/books.json.
// plan: [id, title, draw, art]; pages with the same art share one picture.
export async function writeBook({ folder: name, info, ink, mark, nav, plan, preview, quality, studio }) {
  const folder = `planner/books/${name}`;
  mkdirSync(join(ROOT, folder), { recursive: true });
  if (preview) mkdirSync(preview, { recursive: true });
  const ids = new Set(plan.map(([id]) => id));
  if (ids.size !== plan.length) throw new Error('two pages have the same id');
  const { shot, printed, close } = studio ?? await openStudio();
  const drawn = new Map(), layouts = new Map(), previews = [];
  const outline = (l) => `<rect x="${l.x * W}" y="${l.y * H}" width="${l.w * W}" height="${l.h * H}" fill="none" stroke="#1565FF" stroke-width="3"/>`;
  const sheets = plan.map(([id, title, draw, art = id]) => {
    const s = draw(), hasNav = id !== 'cover', svg = s.svg.join('');
    const taps = [...(hasNav ? nav : []), ...s.links];
    check(id, [...s.fields, ...taps.map((l, i) => ({ ...l, id: `link ${i} to ${l.to}` }))]);
    for (const l of taps) if (!ids.has(l.to)) throw new Error(`${id} links to ${l.to}, which is not a page`);
    for (const key of Object.keys(s.values ?? {})) if (!s.fields.some((f) => f.id === key)) throw new Error(`${id} fills in ${key}, which is not a field`);
    if (!drawn.has(art)) {
      drawn.set(art, { svg, picture: shot(svg, { quality, thumb: art === 'cover' && `${folder}/thumb.webp` }).then((image) => {
        writeFileSync(join(ROOT, folder, `${art}.webp`), image);
        return { file: `${folder}/${art}.webp`, bytes: image.length, sha256: sha256(image) };
      }), print: printed(svg, [...s.fields, ...taps.filter((l) => l.w * l.h < BIG)], `${folder}/${art}-blank.webp`, quality) });
      if (preview) previews.push(shot(svg + s.fields.map((f) => filled(f, s)).join('') + taps.map(outline).join('')).then((image) => writeFileSync(join(preview, `${art}.webp`), image)));
    } else if (drawn.get(art).svg !== svg) throw new Error(`${id} does not look like the other ${art} pages`);
    const fields = JSON.stringify(s.fields.map(rounded));
    if (!layouts.has(fields)) layouts.set(fields, art);
    return { id, title, art, nav: hasNav, layout: layouts.get(fields), links: s.links.map(rounded), ...(s.values && { values: s.values }) };
  });
  if (new Set(layouts.values()).size !== layouts.size) throw new Error('two layouts have the same name');
  const pages = await Promise.all(sheets.map(async ({ id, title, art, ...rest }) => ({ id, title, ...await drawn.get(art).picture, print: art, ...rest })));
  const prints = await Promise.all([...drawn].map(async ([art, d]) => `${JSON.stringify(art)}:${JSON.stringify(await d.print)}`));
  await Promise.all(previews);
  if (!studio) await close();

  const row = (x) => JSON.stringify(x), file = `${folder}/book.json`;
  const text = `{"version":1,${row(info).slice(1, -1)},"width":${W * SCALE},"height":${H * SCALE},"ink":"${ink}","mark":"${mark}","start":"cover",
"nav":${row(nav.map(rounded))},
"layouts":{
${[...layouts].map(([fields, key]) => `${row(key)}:${fields}`).join(',\n')}
},
"prints":{
${prints.join(',\n')}
},
"pages":[
${pages.map(row).join(',\n')}
]}
`;
  JSON.parse(text);
  writeFileSync(join(ROOT, file), text);
  const listFile = join(ROOT, 'planner/books.json');
  const books = JSON.parse(readFileSync(listFile, 'utf8')).books.filter((b) => b.id !== info.id);
  books.push({ ...info, cover: `${folder}/cover.webp`, thumb: `${folder}/thumb.webp`, file, bytes: Buffer.byteLength(text), sha256: sha256(text) });
  books.sort((a, b) => (a.year ?? 9999) - (b.year ?? 9999) || (a.id < b.id ? -1 : 1));
  writeFileSync(listFile, `{"version":1,"books":[\n${books.map(row).join(',\n')}\n]}\n`);
  console.log(`${pages.length} pages, ${drawn.size} pictures, ${layouts.size} layouts`);
}
