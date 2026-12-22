// Draws a linked year planner: planner/books/<year>/book.json and its pages.
//
// Usage: node tools/build_planner_book.mjs [year] [preview folder]
// Needs the same packages as build_planner_pages.mjs. The preview folder gets every
// page with its fields filled in and its links outlined, to check them by eye.
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { check, DAYS, filled, H, openStudio, range, ROOT, rounded, SCALE, sha256, Sheet, W } from './planner_sheet.mjs';

const YEAR = Number(process.argv[2] ?? 2027);
if (!Number.isInteger(YEAR) || YEAR < 2000 || YEAR > 2100) throw new Error('The year must be a whole number, like 2027');
const preview = process.argv[3];

const PAPER = '#FFFDF8', CLAY = '#E8CBB5', BLUSH = '#F7E9DE', GREEN = '#3F6B5C', INK = '#2E2A28';
const L = 40, R = 910, CW = R - L; // the writing area, left of the side tabs
const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
const two = (n) => String(n).padStart(2, '0');
const daysIn = (m) => new Date(Date.UTC(YEAR, m, 0)).getUTCDate();
const firstDay = (m) => (new Date(Date.UTC(YEAR, m - 1, 1)).getUTCDay() + 6) % 7; // Monday is 0
const FINANCE = [['income', 'Income'], ['expense', 'Expense'], ['debt', 'Debt'], ['bill', 'Bill']];
const WELLNESS = [['habit', 'Habit'], ['mood', 'Mood'], ['reading', 'Reading'], ['sleep', 'Sleep'], ['water', 'Water']];
const SECTIONS = [['finance', 'Finance'], ['wellness', 'Wellness'], ['recipes', 'Recipes'], ['watchlist', 'Watchlist'], ['contacts', 'Contacts'], ['notes', 'Notes']];

const box = (to, label, x, y, w, h) => ({ to, label, x: x / W, y: y / H, w: w / W, h: h / H });
const SIDE = 944, TAB = 930 / 6, MONTH_Y = 390, MONTH_H = (H - MONTH_Y) / 12;
const NAV = [
  ...SECTIONS.map(([id, t], i) => box(id, t, i * TAB, 0, TAB, 56)),
  ...range(4).map((q) => box(`quarter-${q}`, `Quarter ${q}`, SIDE, (q - 1) * 75, 56, 75)),
  box('home', 'Year overview', SIDE, 312, 56, 78),
  ...MONTHS.map((m, i) => box(`month-${two(i + 1)}`, m, SIDE, MONTH_Y + i * MONTH_H, 56, MONTH_H)),
];

class BookPage extends Sheet {
  constructor({ section, quarter, month, home } = {}) {
    super({ font: 'Poppins', bg: PAPER, ink: INK, line: '#B9A999', mark: GREEN });
    this.links = [];
    this.rect(0, 0, 930, 56, CLAY);
    SECTIONS.forEach(([id, t], i) => {
      const on = id === section;
      if (on) this.raw(`<path d="M${i * TAB} 57v-37a12 12 0 0 1 12 -12h${TAB - 24}a12 12 0 0 1 12 12v37Z" fill="${PAPER}"/>`);
      this.text((i + 0.5) * TAB, 38, t, 22, { at: 'middle', weight: on ? 700 : 400 });
    });
    this.rect(SIDE, 0, 56, 300, CLAY);
    this.rect(SIDE, 312, 56, H - 312, GREEN);
    const side = (y, h, t, on, fill) => {
      const cy = y + h / 2;
      if (on) this.raw(`<path d="M${SIDE - 1} ${y + 4}h37a12 12 0 0 1 12 12v${h - 32}a12 12 0 0 1 -12 12h-37Z" fill="${PAPER}"/>`);
      this.raw(`<g transform="rotate(90 ${SIDE + 28} ${cy})">`);
      this.text(SIDE + 28, cy + 8, t, 22, { at: 'middle', weight: on ? 700 : 400, fill: on ? INK : fill });
      this.raw('</g>');
    };
    for (const q of range(4)) side((q - 1) * 75, 75, q, q === quarter, INK);
    if (home) this.raw(`<path d="M${SIDE - 1} 318h37a12 12 0 0 1 12 12v42a12 12 0 0 1 -12 12h-37Z" fill="${PAPER}"/>`);
    this.raw(`<path d="M955 351l17 -15l17 15M960 349v16h24v-16" fill="none" stroke="${home ? INK : '#fff'}" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/>`);
    MONTHS.forEach((m, i) => side(MONTH_Y + i * MONTH_H, MONTH_H, m.slice(0, 3).toUpperCase(), i + 1 === month, '#fff'));
  }
  link(to, label, x, y, w, h) { this.links.push(box(to, label, x, y, w, h)); }
  title(t, right) {
    this.text(L, 124, t, 46, { weight: 600 });
    if (right) this.text(R, 120, right, 30, { weight: 600, at: 'end' });
  }
  // The row of sister trackers under a title.
  sisters(list, current, m) {
    list.forEach(([id, t], i) => {
      const x = L + i * 126, on = id === current;
      this.bar(x, 144, 118, 36, t, on ? GREEN : BLUSH, { r: 18, size: 20, weight: on ? 600 : 400, fill: on ? '#fff' : INK });
      if (!on) this.link(`${id}-${two(m)}`, `${t} tracker`, x, 144, 118, 36);
    });
  }
  panel(x, y, w, h, t) {
    this.rect(x, y, w, h, BLUSH, 'none', 14);
    this.text(x + w / 2, y + 38, t, 26, { weight: 600, at: 'middle' });
  }
}

const cover = () => {
  const s = new Sheet({ font: 'Poppins', bg: '#F3DFCB', ink: '#4A3428', line: '#4A3428', mark: '#C8643C' });
  s.links = [box('home', 'Open the planner', 0, 0, W, H)];
  let seed = YEAR; // the same year always gives the same cover
  const rnd = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
  s.raw(`<defs><linearGradient id="sky" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#FBF1E4"/><stop offset=".55" stop-color="#F3DCC6"/><stop offset="1" stop-color="#DDB699"/></linearGradient>
    <linearGradient id="pot" x1="0" x2="1"><stop offset="0" stop-color="#B9775A"/><stop offset=".4" stop-color="#D9997A"/><stop offset="1" stop-color="#9C5D43"/></linearGradient>
    <filter id="soft" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="26"/></filter></defs><rect width="${W}" height="${H}" fill="url(#sky)"/>`);
  s.raw('<g filter="url(#soft)" opacity=".5"><path d="M620 0L1000 0L1000 560L250 1414L0 1414L0 1000Z" fill="#FFF8EC"/><path d="M700 1414L1000 930V1414Z" fill="#B98566"/></g>');
  s.raw('<circle cx="690" cy="800" r="215" fill="#E9A77F" opacity=".45"/>');
  const stems = [], leaves = [];
  const sprig = (x, y, a, len, colour, big) => {
    let d = `M${x} ${y}`;
    const steps = Math.round(len / 26), bend = (rnd() - 0.5) * 0.1;
    for (const i of range(steps)) {
      a += bend + (rnd() - 0.5) * 0.05;
      x += Math.cos(a) * 26; y += Math.sin(a) * 26;
      d += `L${x.toFixed(1)} ${y.toFixed(1)}`;
      if (i < steps * 0.3) continue;
      const size = big * (1.25 - 0.75 * i / steps);
      for (const side of [-1, 1]) {
        const turn = (a + side * (0.75 + rnd() * 0.3)) * 180 / Math.PI;
        leaves.push(`<path d="M0 0Q${size * 0.5} ${-size * 0.32} ${size} 0Q${size * 0.5} ${size * 0.32} 0 0Z" fill="${colour}" opacity="${(0.72 + rnd() * 0.28).toFixed(2)}" transform="translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${turn.toFixed(1)})"/>`);
      }
    }
    leaves.push(`<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${big * 0.13}" fill="${colour}"/>`);
    stems.push(`<path d="${d}" fill="none" stroke="#7A5A45" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round"/>`);
  };
  [[-2.15, 470, '#7E9A83', 62], [-1.3, 500, '#C77B58', 48], [-1.72, 560, '#3F6B5C', 66], [-0.92, 450, '#D8A25E', 46], [-2.5, 370, '#C77B58', 44], [-1.05, 330, '#7E9A83', 56], [-1.95, 330, '#D8A25E', 40]]
    .forEach(([a, len, c, big]) => sprig(690 + Math.cos(a) * 28, 1080, a, len, c, big));
  s.raw(stems.join('') + leaves.join(''));
  s.raw('<ellipse cx="730" cy="1352" rx="210" ry="22" fill="#7A4A34" opacity=".35" filter="url(#soft)"/><path d="M632 1068Q640 1120 592 1180Q560 1290 640 1350H740Q820 1290 788 1180Q740 1120 748 1068Z" fill="url(#pot)"/><ellipse cx="690" cy="1068" rx="58" ry="12" fill="#7F4730"/>');
  s.rect(0, 0, 34, H, '#C99C7D'); s.rect(34, 0, 5, H, '#A97C5E');
  s.text(100, 270, 'My Planner', 176, { font: 'Great Vibes' });
  s.text(112, 360, YEAR, 52, { weight: 700, gap: 14 });
  s.text(330, 356, 'ONE DAY AT A TIME', 28, { gap: 7 });
  s.rule(112, 396, 420, 396, 3);
  s.text(112, 446, 'DREAM  ·  PLAN  ·  DO  ·  LOOK BACK', 21, { gap: 5 });
  return s;
};

const home = () => {
  const s = new BookPage({ home: true });
  s.title(YEAR, 'The year at a glance');
  MONTHS.forEach((name, i) => {
    const x = L + (i % 3) * 295, y = 160 + Math.floor(i / 3) * 262, first = firstDay(i + 1);
    s.panel(x, y, 280, 248, name);
    s.link(`month-${two(i + 1)}`, name, x, y, 280, 248);
    DAYS.forEach((d, c) => s.text(x + 32 + c * 36, y + 70, d[0], 17, { weight: 600, at: 'middle', fill: GREEN }));
    for (const d of range(daysIn(i + 1))) {
      const cell = first + d - 1;
      s.text(x + 32 + (cell % 7) * 36, y + 98 + Math.floor(cell / 7) * 27, d, 18, { at: 'middle' });
    }
  });
  s.labelled('word', 'My word for the year', L, 330, 1260, R);
  s.labelled('dream', 'One big dream', L, 250, 1312, R);
  s.labelled('promise', 'A promise to myself', L, 310, 1364, R);
  return s;
};

const quarter = (q) => {
  const s = new BookPage({ quarter: q }), m = q * 3 - 3;
  s.title(`Quarter ${q}`, `${MONTHS[m].slice(0, 3)} – ${MONTHS[m + 2].slice(0, 3)} ${YEAR}`);
  s.labelled('focus', 'Focus', L, 135, 200, R);
  s.text(L, 256, 'Three goals that matter most', 26, { weight: 600 });
  for (const i of range(3)) { const y = 268 + i * 50; s.tick(`goal-${i}-done`, `Goal ${i} done`, L, y - 36, 36); s.write(`goal-${i}`, `Goal ${i}`, L + 50, y, CW - 50); }
  for (const c of range(3)) {
    const x = L + (c - 1) * 295, name = MONTHS[m + c - 1];
    s.rect(x, 460, 280, 520, 'none', s.line, 14);
    s.bar(x, 460, 280, 54, name, CLAY, { r: 14, weight: 600 });
    s.link(`month-${two(m + c)}`, name, x, 460, 280, 54);
    for (const i of range(9)) { const y = 520 + i * 49; s.tick(`plan-${c}-${i}-done`, `${name} ${i} done`, x + 14, y - 32, 30); s.write(`plan-${c}-${i}`, `${name} ${i}`, x + 54, y, 212); }
  }
  s.panel(L, 1010, 425, 364, 'What went well'); s.ruled('well', 'What went well', L + 18, 1062, 389, 7, 42);
  s.panel(485, 1010, 425, 364, 'What to change'); s.ruled('change', 'What to change', 503, 1062, 389, 7, 42);
  return s;
};

const month = (m) => {
  const s = new BookPage({ month: m }), first = firstDay(m), n = daysIn(m);
  s.title(`${MONTHS[m - 1]} ${YEAR}`);
  const weeks = Math.ceil((first + n) / 7), cw = CW / 7, top = 200, ch = 760 / weeks;
  s.rect(L, 152, CW, 48, CLAY);
  DAYS.forEach((d, i) => s.text(L + (i + 0.5) * cw, 184, d, 22, { weight: 600, at: 'middle' }));
  for (let c = 0; c < weeks * 7; c++) {
    const x = L + (c % 7) * cw, y = top + Math.floor(c / 7) * ch, d = c - first + 1;
    const real = d >= 1 && d <= n;
    s.rect(x, y, cw, ch, real ? 'none' : BLUSH, s.line, 0, 1.5);
    if (!real) continue;
    s.text(x + 10, y + 27, d, 22, { weight: 600, fill: c % 7 > 4 ? '#C8643C' : INK });
    s.area(`day-${d}`, `${d} ${MONTHS[m - 1]}`, x + 5, y + 33, cw - 10, ch - 37);
  }
  s.text(L, 1006, 'Trackers', 24, { weight: 600 });
  [...FINANCE, ...WELLNESS].forEach(([id, t], i) => {
    const row = i < 4 ? 0 : 1, x = 180 + (row ? i - 4 : i) * 148, y = 978 + row * 52;
    s.bar(x, y, 138, 42, t, row ? GREEN : CLAY, { r: 21, size: 21, weight: 600, fill: row ? '#fff' : INK });
    s.link(`${id}-${two(m)}`, `${t} tracker`, x, y, 138, 42);
  });
  s.text(L, 1116, 'Goals', 26, { weight: 600 });
  for (const i of range(5)) { const y = 1130 + i * 47; s.tick(`goal-${i}-done`, `Goal ${i} done`, L, y - 33, 32); s.write(`goal-${i}`, `Goal ${i}`, L + 46, y, 379); }
  s.text(485, 1116, 'Notes', 26, { weight: 600 }); s.ruled('notes', 'Notes', 485, 1130, 425, 5, 47);
  return s;
};

const hub = (section, title, list) => {
  const s = new BookPage({ section }), h = list.length > 4 ? 206 : 232, step = list.length > 4 ? 236 : 284;
  s.text(L + CW / 2, 150, title, 58, { weight: 600, at: 'middle' });
  list.forEach(([id, t], i) => {
    const y = 192 + i * step, cell = (CW - 60) / 6, ch = (h - 86) / 2;
    s.panel(L, y, CW, h, `${t} Tracker`);
    MONTHS.forEach((m, k) => {
      const x = L + 30 + (k % 6) * cell, cy = y + 58 + Math.floor(k / 6) * (ch + 8);
      s.bar(x + 4, cy, cell - 8, ch, m.slice(0, 3), i % 2 ? CLAY : '#fff', { r: 12, weight: 400 });
      s.link(`${id}-${two(k + 1)}`, `${t} tracker, ${m}`, x + 4, cy, cell - 8, ch);
    });
  });
  return s;
};

// kind of column: text, date or tick. The total sits under the column named by `sum`.
const TABLES = {
  income: { cols: [['date', 'Date', 140, 'date'], ['what', 'Description', 370], ['source', 'Source', 180], ['amount', 'Amount', 180]], sum: ['amount'] },
  expense: { cols: [['date', 'Date', 140, 'date'], ['what', 'Description', 370], ['category', 'Category', 180], ['amount', 'Amount', 180]], sum: ['amount'] },
  debt: { cols: [['who', 'Owed to', 270], ['due', 'Due', 130, 'date'], ['start', 'Balance', 155], ['paid', 'Paid', 155], ['left', 'Still owed', 160]], sum: ['start', 'paid', 'left'] },
  bill: { cols: [['what', 'Bill', 380], ['due', 'Due', 150, 'date'], ['amount', 'Amount', 200], ['paid', 'Paid', 140, 'tick']], sum: ['amount'] },
};
const table = (id, m) => {
  const s = new BookPage({ section: 'finance', month: m }), { cols, sum } = TABLES[id], rows = 25, rh = 44, top = 250;
  s.title(`${FINANCE.find(([f]) => f === id)[1]} Tracker`, `${MONTHS[m - 1]} ${YEAR}`);
  s.sisters(FINANCE, id, m);
  s.raw(`<path d="M${L} ${top}v-36a14 14 0 0 1 14 -14h${CW - 28}a14 14 0 0 1 14 14v36Z" fill="${CLAY}"/>`);
  const end = top + rows * rh;
  s.rect(L, end, CW, 50, BLUSH);
  s.text(L + 16, end + 34, 'Total', 24, { weight: 600 });
  let x = L;
  for (const [key, t, w, type = 'text'] of cols) {
    s.text(x + w / 2, 234, t, 24, { weight: 600, at: 'middle' });
    if (x > L) s.rule(x, 200, x, end + (sum.includes(key) ? 50 : 0));
    for (const r of range(rows)) {
      const y = top + (r - 1) * rh;
      if (type === 'tick') s.tick(`${key}-${r}`, `${t} ${r}`, x + w / 2 - 15, y + 7, 30);
      else s.field(type, `${key}-${r}`, `${t} ${r}`, x + 6, y + 4, w - 12, rh - 8);
    }
    if (sum.includes(key)) s.field('text', `total-${key}`, `Total ${t.toLowerCase()}`, x + 6, end + 6, w - 12, 38);
    x += w;
  }
  for (let r = 0; r <= rows; r++) s.rule(L, top + r * rh, R, top + r * rh, 1.5);
  s.rect(L, 200, CW, end - 150, 'none', s.line, 14);
  return s;
};

const ICONS = {
  habit: '<path d="M-62 -20A66 66 0 0 1 58 -32M62 20A66 66 0 0 1 -58 32M58 -32l6 -30M58 -32l-30 -6M-58 32l-6 30M-58 32l30 6M-26 2l18 18l36 -38"/>',
  mood: '<circle r="62"/><path d="M-28 16Q0 48 28 16M-22 -18v2M22 -18v2"/>',
  reading: '<path d="M0 -34Q-34 -58 -72 -44V40Q-34 26 0 50Q34 26 72 40V-44Q34 -58 0 -34V50M-52 -20Q-34 -24 -20 -14M-52 4Q-34 0 -20 10M52 -20Q34 -24 20 -14M52 4Q34 0 20 10"/>',
  sleep: '<path d="M18 -62A62 62 0 1 0 62 22A50 50 0 0 1 18 -62ZM34 -40h24l-24 26h24"/>',
};
// Five rings, outside in. A habit or book is ticked per day; a mood or night picks one ring.
const RINGS = {
  habit: { head: 'My habits' },
  mood: { head: 'How was the day?', levels: ['Great', 'Good', 'Okay', 'Low', 'Awful'] },
  reading: { head: 'What I am reading' },
  sleep: { head: 'Hours slept', levels: ['9 or more', '8 hours', '7 hours', '6 hours', '5 or less'] },
};
const SHADES = ['#F6E4D7', '#F0D3BF', '#E8BFA5', '#DEA98A', '#D29170'];
const rings = (id, m) => {
  const s = new BookPage({ section: 'wellness', month: m }), { head, levels } = RINGS[id];
  const n = daysIn(m), cx = 475, cy = 640, step = 270 / n;
  s.title(`${WELLNESS.find(([f]) => f === id)[1]} Tracker`, `${MONTHS[m - 1]} ${YEAR}`);
  s.sisters(WELLNESS, id, m);
  s.text(L, 236, head, 25, { weight: 600 });
  for (const r of range(5)) {
    const radius = 365 - (r - 1) * 42, h = 36, w = radius * step * Math.PI / 180 - 5, y = cy - radius;
    if (levels) {
      if (id === 'mood') s.raw(face(L + 290, y, r - 1));
      s.text(L + 390, y + 8, levels[r - 1], 23, { at: 'end' });
      s.rect(L + 400, y - 11, 22, 22, SHADES[r - 1], 'none', 5);
    } else s.write(`name-${r}`, `${id === 'habit' ? 'Habit' : 'Book'} ${r}`, L, y + 16, 420);
    for (const d of range(n)) {
      const rot = (d - 0.5) * step, a = rot * Math.PI / 180, x = cx + radius * Math.sin(a), yy = cy - radius * Math.cos(a);
      s.raw(`<rect x="${x - w / 2}" y="${yy - h / 2}" width="${w}" height="${h}" rx="8" fill="${SHADES[r - 1]}" transform="rotate(${rot} ${x} ${yy})"/>`);
      s.field(levels ? 'pick' : 'tick', `day-${d}-${r}`, levels ? `Day ${d}: ${levels[r - 1]}` : `Day ${d}, ${id === 'habit' ? 'habit' : 'book'} ${r}`,
        x - w / 2, yy - h / 2, w, h, { rot, ...(levels && { group: `day-${d}`, value: r }) });
    }
  }
  for (const d of range(n)) {
    const rot = (d - 0.5) * step, a = rot * Math.PI / 180;
    s.raw(`<g transform="translate(${cx + 404 * Math.sin(a)} ${cy - 404 * Math.cos(a)}) rotate(${rot > 95 && rot < 265 ? rot + 180 : rot})">`);
    s.text(0, 7, d, 20, { at: 'middle' }); s.raw('</g>');
  }
  s.raw(`<circle cx="${cx}" cy="${cy}" r="138" fill="${CLAY}"/><g transform="translate(${cx} ${cy})" fill="none" stroke="${INK}" stroke-width="9" stroke-linecap="round" stroke-linejoin="round">${ICONS[id]}</g>`);
  s.panel(L, 1080, CW, 294, 'Notes'); s.ruled('notes', 'Notes', L + 24, 1128, CW - 48, 5, 44);
  return s;
};
const face = (x, y, mood) => {
  const mouth = ['M-8 3Q0 15 8 3Z', 'M-8 4Q0 12 8 4', 'M-7 6H7', 'M-7 9Q0 2 7 9', 'M-7 11Q0 -2 7 11Z'][mood];
  return `<g transform="translate(${x} ${y})" fill="none" stroke="${INK}" stroke-width="2.2" stroke-linecap="round"><circle r="17"/><path d="${mouth}M-6 -5v1M6 -5v1"/></g>`;
};

const water = (m) => {
  const s = new BookPage({ section: 'wellness', month: m }), top = 200, rh = 73;
  s.title('Water Tracker', `${MONTHS[m - 1]} ${YEAR}`);
  s.sisters(WELLNESS, 'water', m);
  s.labelled('goal', 'Goal', 690, 762, 180, R, { size: 22 });
  for (const d of range(daysIn(m))) {
    const right = d > 16, x = right ? 480 : L, y = top + (right ? d - 17 : d - 1) * rh;
    s.rect(x, y + 3, 430, rh - 6, '#fff', s.line, 12, 1.5);
    s.raw(`<path d="M${x + 1} ${y + 15}a11 11 0 0 1 11 -11h40v${rh - 8}h-40a11 11 0 0 1 -11 -11Z" fill="${BLUSH}"/>`);
    s.text(x + 27, y + 45, d, 23, { weight: 600, at: 'middle' });
    for (const g of range(8)) {
      const gx = x + 64 + (g - 1) * 45;
      s.raw(`<path d="M${gx} ${y + 16}h34l-5 41h-24ZM${gx + 2} ${y + 25}h30" fill="none" stroke="#5C93A8" stroke-width="2" stroke-linejoin="round"/>`);
      s.field('rate', `day-${d}-${g}`, `Day ${d}, glass ${g}`, gx, y + 15, 34, 43, { group: `day-${d}`, value: g });
    }
  }
  s.labelled('best', 'Best day', 490, 605, top + 15 * rh + 52, R - 10);
  return s;
};

const recipes = () => {
  const s = new BookPage({ section: 'recipes' });
  s.title('Recipes', 'Tap a number to open it');
  for (const i of range(24)) {
    const x = i > 12 ? 485 : L, y = 215 + ((i - 1) % 12) * 98;
    s.bar(x, y - 56, 62, 62, i, i % 2 ? CLAY : BLUSH, { r: 31, weight: 600, size: 25 });
    s.link(`recipe-${two(i)}`, `Recipe ${i}`, x, y - 56, 62, 62);
    s.write(`recipe-${i}`, `Recipe ${i} name`, x + 78, y, 347);
  }
  return s;
};
const recipe = () => {
  const s = new BookPage({ section: 'recipes' });
  s.title('Recipe');
  s.bar(760, 88, 150, 42, 'All recipes', BLUSH, { r: 21, size: 21, weight: 400 }); s.link('recipes', 'All recipes', 760, 88, 150, 42);
  s.labelled('name', 'Name', L, 130, 186, 450); s.labelled('servings', 'Serves', 485, 585, 186, R);
  s.labelled('prep', 'Prep time', L, 180, 238, 450); s.labelled('cook', 'Cook time', 485, 630, 238, R);
  s.rect(L, 270, 410, 800, 'none', s.line, 14); s.bar(L, 270, 410, 54, 'Ingredients', CLAY, { r: 14 });
  s.rect(485, 270, 425, 800, 'none', s.line, 14); s.bar(485, 270, 425, 54, 'Directions', CLAY, { r: 14 });
  for (const i of range(15)) { const y = 326 + i * 48; s.tick(`item-${i}-done`, `Ingredient ${i} ready`, L + 14, y - 35, 32, { round: true }); s.write(`item-${i}`, `Ingredient ${i}`, L + 58, y, 336); }
  s.ruled('steps', 'Directions', 501, 326, 393, 15, 48);
  s.panel(L, 1100, CW, 274, 'Notes'); s.area('notes', 'Notes', L + 20, 1150, CW - 290, 210);
  s.text(680, 1206, 'How was it?', 22, { weight: 600 }); s.stars('rating', 'Rating', 680, 1222, 42, 38);
  return s;
};
const watchlist = () => {
  const s = new BookPage({ section: 'watchlist' });
  s.title('Movies & Shows', 'Seen it? Tick and rate it');
  for (const i of range(10)) {
    const y = 160 + (i - 1) * 122;
    s.rect(L, y, CW, 108, '#fff', s.line, 14);
    s.raw(`<path d="M${L + 1} ${y + 15}a14 14 0 0 1 14 -14h55v106h-55a14 14 0 0 1 -14 -14Z" fill="${i % 2 ? CLAY : BLUSH}"/>`);
    s.text(L + 36, y + 63, i, 27, { weight: 600, at: 'middle' });
    s.area(`title-${i}`, `Title ${i}`, L + 84, y + 10, 440, 88);
    s.rule(L + 536, y, L + 536, y + 108);
    s.text(L + 552, y + 40, 'Seen', 22); s.tick(`seen-${i}`, `Seen ${i}`, L + 612, y + 16, 32);
    s.stars(`rating-${i}`, `Rating ${i}`, L + 552, y + 57, 60, 42);
  }
  return s;
};
const contacts = () => {
  const s = new BookPage({ section: 'contacts' });
  s.title('Contacts');
  for (const i of range(5)) {
    const y = 156 + (i - 1) * 246, put = (id, t, x, lx, n, x2) => s.labelled(`${id}-${i}`, t, x, lx, y + 4 + n * 51, x2, { size: 22, weight: 400 });
    s.rect(L, y, CW, 230, i % 2 ? BLUSH : '#fff', i % 2 ? 'none' : s.line, 14);
    put('name', 'Name', 60, 140, 1, 470); put('phone', 'Phone', 490, 575, 1, 890);
    put('email', 'Email', 60, 135, 2, 470); put('birthday', 'Birthday', 490, 595, 2, 890);
    put('address', 'Address', 60, 165, 3, 890); put('notes', 'Notes', 60, 140, 4, 890);
  }
  return s;
};

// Eight papers, each drawn small on the Notes page and full size on its own page.
const dots = (s, x, y, w, h, gap, r) => { for (let j = y + gap; j < y + h - 1; j += gap) for (let i = x + gap; i < x + w - 1; i += gap) s.raw(`<circle cx="${i}" cy="${j}" r="${r}" fill="${s.line}"/>`); };
const PAPERS = {
  blank: ['Blank', (s, x, y, w, h) => s.area('note', 'Note', x + 14, y + 14, w - 28, h - 28)],
  lined: ['Lined', (s, x, y, w, h, g) => s.ruled('note', 'Note', x, y, w, Math.round(h / g) - 1, g)],
  dots: ['Dots', (s, x, y, w, h, g) => { dots(s, x, y, w, h, g * 0.8, g / 18); s.area('note', 'Note', x + 14, y + 14, w - 28, h - 28); }],
  grid: ['Squares', (s, x, y, w, h, g) => {
    for (let i = x + g; i < x + w - 1; i += g) s.rule(i, y, i, y + h, 1.5);
    for (let j = y + g; j < y + h - 1; j += g) s.rule(x, j, x + w, j, 1.5);
    s.area('note', 'Note', x + 4, y + 4, w - 8, h - 8);
  }],
  four: ['Four boxes', (s, x, y, w, h, g) => {
    const p = g / 3, bw = (w - p * 3) / 2, bh = (h - p * 3) / 2;
    for (const i of range(4)) { const bx = x + p + (i % 2 ? 0 : bw + p), by = y + p + (i < 3 ? 0 : bh + p); s.rect(bx, by, bw, bh, 'none', s.line, 6); s.area(`box-${i}`, `Box ${i}`, bx + 6, by + 6, bw - 12, bh - 12); }
  }],
  sketch: ['Sketch & lines', (s, x, y, w, h, g) => {
    const n = Math.floor(h / 2 / g), top = y + h - n * g;
    s.rule(x, top, x + w); s.area('sketch', 'Sketch', x + 6, y + 6, w - 12, top - y - 12); s.ruled('note', 'Note', x, top, w, n - 1, g);
  }],
  columns: ['Two columns', (s, x, y, w, h, g) => {
    const n = Math.round(h / g) - 1;
    s.rule(x + w / 2, y, x + w / 2, y + h); s.ruled('left', 'Left column', x, y, w / 2, n, g); s.ruled('right', 'Right column', x + w / 2, y, w / 2, n, g);
  }],
  cues: ['Cues & notes', (s, x, y, w, h, g) => {
    const n = Math.round(h / g) - 1, c = w * 0.32;
    s.rule(x + c, y, x + c, y + h); s.area('cues', 'Cues', x + 6, y + 6, c - 12, h - 12); s.ruled('note', 'Note', x + c, y, w - c, n, g);
  }],
};
const notes = () => {
  const s = new BookPage({ section: 'notes' }), list = Object.entries(PAPERS);
  s.text(L + CW / 2, 150, 'Notes', 58, { weight: 600, at: 'middle' });
  s.text(L + CW / 2, 194, 'Choose your paper', 25, { at: 'middle', fill: GREEN });
  list.forEach(([id, [name, draw]], i) => {
    const row = Math.floor(i / 3), x = L + (i % 3) * 295 + (row === 2 ? 147 : 0), y = 230 + row * 385;
    s.rect(x, y, 280, 360, i % 2 ? BLUSH : CLAY, 'none', 18);
    s.rect(x + 22, y + 22, 236, 270, '#fff', s.line, 8);
    const kept = s.fields.length;
    draw(s, x + 22, y + 22, 236, 270, 27);
    s.fields.length = kept; // the small ones are pictures only
    s.text(x + 140, y + 334, name, 24, { weight: 600, at: 'middle' });
    s.link(`note-${id}`, name, x, y, 280, 360);
  });
  return s;
};
const note = (id) => {
  const s = new BookPage({ section: 'notes' });
  s.labelled('title', 'Title', L, 110, 124, 590); s.labelled('date', 'Date', 620, 690, 124, R, { type: 'date' });
  s.rect(L, 160, CW, 1210, '#fff', s.line, 12);
  PAPERS[id][1](s, L, 160, CW, 1210, 1210 / 25);
  return s;
};

const plan = [
  ['cover', `My Planner ${YEAR}`, cover], ['home', `${YEAR} at a glance`, home],
  ...range(4).map((q) => [`quarter-${q}`, `Quarter ${q}`, () => quarter(q)]),
  ...range(12).map((m) => [`month-${two(m)}`, `${MONTHS[m - 1]} ${YEAR}`, () => month(m)]),
  ['finance', 'Finance', () => hub('finance', 'Finance', FINANCE)],
  ...FINANCE.flatMap(([id, t]) => range(12).map((m) => [`${id}-${two(m)}`, `${t} Tracker, ${MONTHS[m - 1]}`, () => table(id, m)])),
  ['wellness', 'Wellness', () => hub('wellness', 'Wellness', WELLNESS)],
  ...WELLNESS.flatMap(([id, t]) => range(12).map((m) => [`${id}-${two(m)}`, `${t} Tracker, ${MONTHS[m - 1]}`, () => (id === 'water' ? water(m) : rings(id, m))])),
  ['recipes', 'Recipes', recipes], ...range(24).map((i) => [`recipe-${two(i)}`, `Recipe ${i}`, recipe, 'recipe']),
  ['watchlist', 'Movies & Shows', watchlist], ['contacts', 'Contacts', contacts],
  ['notes', 'Notes', notes], ...Object.entries(PAPERS).map(([id, [t]]) => [`note-${id}`, `${t} note`, () => note(id)]),
];

const folder = `planner/books/${YEAR}`;
mkdirSync(join(ROOT, folder), { recursive: true });
if (preview) mkdirSync(preview, { recursive: true });
const ids = new Set(plan.map(([id]) => id));
const { shot, close } = await openStudio();
const drawn = new Map(), layouts = new Map(); // pages with the same picture or the same fields share them
const outline = (l) => `<rect x="${l.x * W}" y="${l.y * H}" width="${l.w * W}" height="${l.h * H}" fill="none" stroke="#1565FF" stroke-width="3"/>`;

const pages = await Promise.all(plan.map(async ([id, title, draw, art = id]) => {
  const s = draw(), nav = id !== 'cover';
  const taps = [...(nav ? NAV : []), ...s.links];
  check(id, s.fields);
  check(id, [...s.fields, ...taps.map((l, i) => ({ ...l, id: `link ${i} to ${l.to}` }))]);
  for (const l of taps) if (!ids.has(l.to)) throw new Error(`${id} links to ${l.to}, which is not a page`);
  if (!drawn.has(art)) {
    drawn.set(art, shot(s.svg.join('')).then((image) => {
      writeFileSync(join(ROOT, folder, `${art}.webp`), image);
      return { file: `${folder}/${art}.webp`, bytes: image.length, sha256: sha256(image) };
    }));
    if (preview) writeFileSync(join(preview, `${art}.webp`), await shot(s.svg.join('') + s.fields.map((f) => filled(f, s)).join('') + taps.map(outline).join('')));
  }
  const fields = JSON.stringify(s.fields.map(rounded));
  if (!layouts.has(fields)) layouts.set(fields, art);
  return { id, title, ...await drawn.get(art), nav, layout: layouts.get(fields), links: s.links.map(rounded) };
}));
await close();

const row = (x) => JSON.stringify(x);
const info = { id: `planner-${YEAR}`, name: `My Planner ${YEAR}`, year: YEAR, apps: ['discipline360', 'mydiary', 'planning360'] };
const bookFile = `${folder}/book.json`;
const text = `{"version":1,${row(info).slice(1, -1)},"width":${W * SCALE},"height":${H * SCALE},"ink":"${INK}","mark":"${GREEN}","start":"cover",
"nav":${row(NAV.map(rounded))},
"layouts":{
${[...layouts].map(([fields, name]) => `${row(name)}:${fields}`).join(',\n')}
},
"pages":[
${pages.map(row).join(',\n')}
]}
`;
JSON.parse(text);
writeFileSync(join(ROOT, bookFile), text);

const listFile = join(ROOT, 'planner/books.json');
let others = [];
try { others = JSON.parse(readFileSync(listFile, 'utf8')).books.filter((b) => b.id !== info.id); } catch (e) { if (e.code !== 'ENOENT') throw e; }
const books = [...others, { ...info, cover: `${folder}/cover.webp`, file: bookFile, bytes: Buffer.byteLength(text), sha256: sha256(text) }].sort((a, b) => a.year - b.year);
writeFileSync(listFile, `{"version":1,"books":[\n${books.map(row).join(',\n')}\n]}\n`);
console.log(`${pages.length} pages, ${drawn.size} pictures, ${layouts.size} layouts`);
