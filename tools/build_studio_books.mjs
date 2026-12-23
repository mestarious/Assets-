// Draws the premium diaries of studio_diaries.mjs into planner/books/<id>/ and lists them in books.json.
// Run from a folder where playwright and the fonts are installed. Give ids to build only those.
import { DAYS, H, openStudio, range, W, writeBook } from './planner_sheet.mjs';
import { DIARIES as FIRST } from './studio_diaries.mjs';
import { MORE } from './studio_diaries_more.mjs';
import { Page, THEMES } from './studio.mjs';

const DIARIES = [...FIRST, ...MORE];
const APPS = ['discipline360', 'mydiary', 'planning360'], BAR = 104, NOTES = 5;
const entryId = (n) => `entry-${String(n).padStart(3, '0')}`;
const slug = (s) => `x-${s.toLowerCase().replace(/[^a-z]+/g, '-')}`;

function book(d) {
  const n = d.count ?? 60, unit = d.unit ?? 'Day', stickers = d.stickers ?? THEMES[d.theme].stickers, look = stickers.split(' ');
  const tabs = [['contents', '📔', 'Inside'], ['me', look[0], 'Me'], ...d.extras.map(([name, e]) => [slug(name), e, name]), ['notes', '📝', 'Notes']];
  const step = (W - 150) / tabs.length, at = (i) => 75 + i * step;
  const nav = tabs.map(([to, , label], i) => ({ to, label, x: at(i) / W, y: (H - BAR + 2) / H, w: step / W, h: (BAR - 6) / H }));

  // Paper with the emoji menu along the bottom and arrows at its ends.
  const sheet = (tab, before, after) => {
    const s = new Page(d.theme, d.few), t = s.t; s.look = look; s.backdrop(30, BAR + 8);
    s.bg(`<rect x="18" y="${H - BAR}" width="${W - 36}" height="${BAR - 12}" rx="30" fill="${t.card}" stroke="${s.line}" stroke-width="2.500"/>`);
    tabs.forEach(([id, e, label], i) => {
      if (id === tab) s.bg(`<rect x="${at(i) + 5}" y="${H - BAR + 6}" width="${step - 10}" height="${BAR - 24}" rx="22" fill="${t.a}"/>`);
      s.emo(e, at(i) + step / 2 - 24, H - BAR + 9, 48); s.say(at(i) + step / 2, H - BAR + 78, label, 18 * (t.body === 'Orbitron' ? 0.76 : 1), { at: 'middle', max: step - 12, weight: s.bold });
    });
    for (const [to, label, x, d1] of [[before, 'Page before', 24, 'M22 16L10 30L22 44'], [after, 'Next page', W - 72, 'M12 16L24 30L12 44']]) if (to) { s.raw(`<path class="bg" transform="translate(${x + 8} ${H - BAR + 16})" d="${d1}" fill="none" stroke="${s.mark}" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/>`); s.link(to, label, x, H - BAR + 2, 48, BAR - 6); }
    return s;
  };
  const filled = (tab, head, rows, before, after) => { const s = sheet(tab, before, after); s.fill(rows, s.header(head), H - BAR - 28); return s; };

  const cover = () => {
    const s = new Page(d.theme, d.few), t = s.t, foil = t.foil ? 'url(#foil)' : undefined; s.look = look; s.backdrop(0);
    const k = t.small ?? 1, lines = d.cover, card = t.card, big = Math.min(118, 700 / Math.max(...lines.map((l) => l.length)) * 1.9) * k;
    const title = (y, max, size = big) => lines.forEach((l, i) => s.say(500, y + i * size * 1.12, l, size, { key: true, font: t.title, weight: t.heavy, at: 'middle', max, fill: foil ?? s.ink, italic: t.italic, glow: t.back === 'neon' }));
    const below = (y, size) => y + (lines.length - 1) * size * 1.12;
    const emblem = (y, z = 190) => { s.emo(look[0], 500 - z / 2, y, z); s.emo(look[1], 500 - z * 1.12, y + z * 0.42, z * 0.58, { turn: -12 }); s.emo(look[2], 500 + z * 0.54, y + z * 0.42, z * 0.58, { turn: 12 }); };
    let end = 1000;
    if (t.plate === 'frame') {
      s.bg(`<rect x="110" y="120" width="780" height="1174" fill="${card}" fill-opacity="${t.dark ? 0.86 : 0.93}" filter="url(#shade)"/><g fill="none" stroke="url(#foil)"><rect x="132" y="142" width="736" height="1130" stroke-width="7"/><rect x="150" y="160" width="700" height="1094" stroke-width="2.500"/><path d="M500 640m-150 0a150 150 0 1 0 300 0a150 150 0 1 0 -300 0" stroke-width="0"/>${[[150, 160, 1, 1], [850, 160, -1, 1], [150, 1254, 1, -1], [850, 1254, -1, -1]].map(([x, y, a, b]) => `<path d="M${x + 14 * a} ${y + 96 * b}Q${x + 14 * a} ${y + 14 * b} ${x + 96 * a} ${y + 14 * b}M${x + 30 * a} ${y + 70 * b}Q${x + 34 * a} ${y + 34 * b} ${x + 70 * a} ${y + 30 * b}" stroke-width="4"/>`).join('')}</g>`);
      emblem(270, 220); title(660, 640); end = below(660, big) + 96;
    } else if (t.plate === 'arch') {
      s.bg(`<path d="M130 1310V520a370 370 0 0 1 740 0V1310Z" fill="${card}" fill-opacity=".95" filter="url(#shade)"/><path d="M154 1286V522a346 346 0 0 1 692 0V1286Z" fill="none" stroke="${foil ?? t.mark}" stroke-width="4"/>`);
      emblem(300, 230); title(700, 620); end = below(700, big) + 90;
    } else if (t.plate === 'circle') {
      s.bg(`<circle cx="500" cy="600" r="420" fill="${card}" fill-opacity="${t.dark ? 0.8 : 0.95}" filter="url(#shade)"/><circle cx="500" cy="600" r="396" fill="none" stroke="${t.mark}" stroke-width="4" stroke-dasharray="2 13" stroke-linecap="round"/>`);
      emblem(262, 200); title(620, 680); end = below(620, big) + 84;
    } else if (t.plate === 'polaroid') {
      s.bg(`<g transform="rotate(-3 500 560)"><rect x="170" y="130" width="660" height="800" fill="#fff" filter="url(#shade)"/></g><path d="M400 100h200l-8 14l8 14l-8 14l8 14H400l8 -14l-8 -14l8 -14Z" fill="${t.a}" opacity=".95"/>`);
      s.raw(`<g data-picture="1" transform="rotate(-3 500 560)"><rect x="210" y="180" width="580" height="540" fill="${t.b}"/><use href="#emoji-1f4f7" x="410" y="350" width="180" height="180"/></g>`);
      s.emo(look[1], 150, 690, 120, { turn: -14 }); s.emo(look[2], 740, 100, 110, { turn: 16 }); title(860, 560, Math.min(big, 84)); end = 1010;
    } else if (t.plate === 'burst') {
      const star = (R, r) => range(48).map((i) => { const a = i * Math.PI / 24, q = i % 2 ? R : r; return `${(500 + q * Math.cos(a)).toFixed(0)} ${(600 + q * Math.sin(a)).toFixed(0)}`; }).join('L');
      s.bg(`<path d="M${star(462, 418)}Z" fill="${t.mark}"/><path d="M${star(440, 398)}Z" fill="${card}"/><circle cx="500" cy="600" r="374" fill="none" stroke="${s.ink}" stroke-width="3" stroke-dasharray="12 9"/>`);
      emblem(278, 190); title(620, 640); end = below(620, big) + 84;
    } else if (t.plate === 'scroll') {
      s.bg(`<g filter="url(#shade)"><rect x="150" y="150" width="700" height="1140" fill="${card}"/>${[120, 1270].map((y) => `<rect x="110" y="${y}" width="780" height="70" rx="35" fill="${t.a}" stroke="${s.ink}" stroke-width="4"/><ellipse cx="130" cy="${y + 35}" rx="11" ry="26" fill="none" stroke="${s.ink}" stroke-width="4"/><ellipse cx="870" cy="${y + 35}" rx="11" ry="26" fill="none" stroke="${s.ink}" stroke-width="4"/>`).join('')}</g>`);
      emblem(270, 220); title(660, 640); end = below(660, big) + 90;
    } else if (t.plate === 'blob') {
      s.bg(`<path d="M520 150C760 130 910 330 900 590C894 820 800 1060 520 1064C240 1068 92 880 104 610C114 360 270 170 520 150Z" fill="${card}" stroke="${t.mark}" stroke-width="7" filter="url(#shade)"/>`);
      emblem(270, 210); title(640, 660); end = below(640, big) + 84;
    } else if (t.plate === 'none') {
      emblem(250, 230); title(680, 820, big * 1.2); end = below(680, big * 1.2) + 80;
    } else {
      const h = 420 + lines.length * big * 1.12;
      s.bg(`<g transform="rotate(${t.back === 'pixel' || t.body === 'Poppins' ? 0 : -1.5} 500 640)"><rect x="112" y="${640 - h / 2 + 12}" width="800" height="${h}" rx="34" fill="${t.dark ? t.line : t.mark}" opacity=".85"/><rect x="100" y="${640 - h / 2}" width="800" height="${h}" rx="34" fill="${card}"/><rect x="118" y="${640 - h / 2 + 18}" width="764" height="${h - 36}" rx="24" fill="none" stroke="${t.dark ? t.line : t.mark}" stroke-width="4" stroke-dasharray="14 10"/></g>`);
      const top = 640 - h / 2; emblem(top + 40, 190); title(top + 250 + big, 700); end = below(top + 250 + big, big) + 70;
    }
    if (['Pacifico', 'Satisfy', 'Playball', 'Sansita Swashed'].includes(t.title)) end += 26; // their tails hang low
    s.say(500, end, d.sub, 34 * (t.body === 'Orbitron' ? 0.74 : 1), { at: 'middle', max: 600, italic: t.body === 'Cormorant Garamond', fill: s.ink });
    const by = 1150;
    s.bg(`<rect x="250" y="${by - 46}" width="500" height="64" rx="32" fill="${card}" stroke="${foil ?? t.mark}" stroke-width="3"/>`); s.field('text', 'name', 'My name', 280, by - 40, 440, 52); s.values = { name: 'My name' };
    s.bg(`<rect x="370" y="${by + 38}" width="260" height="66" rx="33" fill="${t.mark}"/>`); s.say(500, by + 81, 'Open  →', 30 * (t.body === 'Orbitron' ? 0.8 : 1), { at: 'middle', weight: s.bold, fill: t.dark ? '#1B1420' : '#FFFFFF' }); s.link('me', 'Open the diary', 370, by + 38, 260, 66);
    return s;
  };

  const me = () => filled('me', { title: 'All About Me', sub: 'Hello, this is my diary', date: 'Started' }, [
    [5, [1, 'photo', 'My photo', { c: '📷' }], [1.25, 'ask', 'About me', { q: ['Name', 'Birthday', 'I live in', 'I love'], side: 0.38 }]],
    [2.1, [1, 'mood', 'Lately I feel', {}]],
    [4.2, [1, 'lines', 'Why I keep this diary', { icon: look[1] }], [1, 'lines', 'What I hope to find in it', { icon: look[2] }]],
    [1.7, [1, 'lines', 'My promise to myself', { icon: look[3] }]]], null, 'contents');

  const contents = () => {
    const s = sheet('contents', 'me', entryId(1)), top = s.header({ title: 'Inside', sub: 'Tap anything to open it', date: null }), end = H - BAR - 28;
    const rows = tabs.slice(2), per = 3, bh = 74;
    rows.forEach(([to, e, label], i) => { const x = 62 + (i % per) * 296, y = top + Math.floor(i / per) * (bh + 14); s.bg(`<rect x="${x}" y="${y}" width="284" height="${bh}" rx="18" fill="${s.C[i % 3]}" fill-opacity="${s.t.dark ? 1 : 0.7}" stroke="${s.line}" stroke-width="1.600"/>`); s.emo(e, x + 12, y + 11, 52); s.say(x + 76, y + 47, label, 26 * (s.t.body === 'Orbitron' ? 0.76 : 1), { weight: s.bold, max: 196 }); s.link(to, `Open ${label}`, x, y, 284, bh); });
    const y0 = top + Math.ceil(rows.length / per) * (bh + 14) + 10, [x, y, w, h] = s.frame(62, y0, W - 124, end - y0, `${unit.replace(/([^aeiou])y$/, '$1ie').replace(/ch$/, 'che')}s`, look[0]);
    const cols = n > 53 ? 10 : n > 40 ? 9 : n > 30 ? 8 : 6, lines = Math.ceil(n / cols), cw = w / cols, rh = h / lines, z = Math.min(cw - 10, rh - 10);
    for (const i of range(n)) { const cx = x + cw * ((i - 1) % cols + 0.5), cy = y + rh * (Math.floor((i - 1) / cols) + 0.5); s.bg(`<rect x="${cx - cw / 2 + 5}" y="${cy - z / 2}" width="${cw - 10}" height="${z}" rx="${z / 3}" fill="${s.t.dark ? s.t.b : '#fff'}" stroke="${s.line}" stroke-width="1.800"/>`); s.say(cx, cy + 10, i, 28 * (s.t.body === 'Orbitron' ? 0.76 : 1), { at: 'middle', weight: s.bold }); s.link(entryId(i), `Open ${unit.toLowerCase()} ${i}`, cx - cw / 2 + 5, cy - z / 2, cw - 10, z); }
    return s;
  };

  const [title, sub, rows, head = {}] = d.entry, pages = [];
  for (const i of range(n)) pages.push([entryId(i), `${unit} ${i}`, () => filled(null, { title, sub, ...head, days: false, tag: `${unit} ${i}` }, head.days ? [[1.25, [1, 'mood', '', { bare: true, set: DAYS.map((x, k) => [['🌙', '🔥', '🌿', '⚡', '🌸', '🎉', '☀️'][k], x]) }]], ...rows] : rows, i > 1 ? entryId(i - 1) : 'contents', i < n ? entryId(i + 1) : slug(d.extras[0][0])), 'entry']);
  // Extras and notes: the first copy keeps the name the menu links to.
  for (const [list, copies] of [...d.extras.map((x) => [x, x[5] ?? 1]), [['Notes', '📝', 'Notes', 'Room to think', [[1, [1, 'lines', 'Anything at all', { icon: '✏️' }]]]], NOTES]]) {
    const [name, , t1, t2, r] = list, base = name === 'Notes' ? 'notes' : slug(name), id = (c) => (c === 1 ? base : `${base}-${c}`);
    for (const c of range(copies)) pages.push([id(c), copies > 1 ? `${name} ${c}` : name, () => filled(base, { title: t1, sub: t2, ...(copies > 1 ? { tag: `Page ${c}` } : {}) }, r, c > 1 ? id(c - 1) : null, c < copies ? id(c + 1) : null), base]);
  }
  // Every copy of a page must look the same, so all but the outer ones share a picture and the outer ones get their own arrows.
  const art = new Map();
  const plan = [['cover', d.name, cover], ['me', 'All about me', me], ['contents', 'Inside', contents], ...pages].map(([id, name, draw, group]) => {
    if (!group) return [id, name, draw];
    const look1 = draw().svg.join(''), key = `${group}\n${look1}`;
    if (!art.has(key)) art.set(key, id);
    return [id, name, draw, art.get(key)];
  });
  return { folder: d.id, nav, ink: THEMES[d.theme].ink, mark: THEMES[d.theme].mark, quality: 0.82, plan, info: { id: d.id, name: d.name, category: d.category, ...((THEMES[d.theme].foil || THEMES[d.theme].dark) && { vip: true }), apps: APPS } };
}

const only = process.argv.slice(2), studio = await openStudio();
try { for (const d of DIARIES.filter((x) => !only.length || only.includes(x.id))) { process.stdout.write(`${d.id}: `); await writeBook({ ...book(d), studio }); } } finally { await studio.close(); }
