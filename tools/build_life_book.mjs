// Draws the landscape Life Planner, with two pages for every day: planner/books/<year>-life/.
//
// Usage: node tools/build_life_book.mjs [year] [preview folder]
// Needs the same packages as build_planner_pages.mjs.
import { box, calendar, DAY, DAYS, LONG, MONTHS, range, setPage, Sheet, two, writeBook } from './planner_sheet.mjs';

const YEAR = Number(process.argv[2] ?? 2027);
if (!Number.isInteger(YEAR) || YEAR < 2000 || YEAR > 2100) throw new Error('The year must be a whole number, like 2027');
const W = 1414, H = 1000;
setPage(W, H);
const { utc, at, FIRST, LAST, WEEKS, weekOf, weekStart, weekMonth, weekName, short, daysIn, dayId, dates } = calendar(YEAR);

const INK = '#27304A', LINE = '#98A1B5', MARK = '#2C7A86', SOFT = '#6B7489', PLAIN = '#DCE9EC';
// One pastel for each month, and for the note section with the same number.
const HUES = ['#BFDDF2', '#F6C9D4', '#C9E6C3', '#FBE3A6', '#F9CDB0', '#BFE8DF', '#FFD9A0', '#F7BFB4', '#DDE3A4', '#F3C9A0', '#D9C7E8', '#C5CDEF'];
const L = 78, R = 1336, T = 132, B = 968; // the writing part of every page
const TH = 936 / 12;
const NAV = [
  box('index', 'Index', L, 14, 116, 36), box('year-plan', 'Year', L + 124, 14, 116, 36),
  ...range(12).map((n) => box(`note-${two(n)}`, `Notes ${n}`, 0, 32 + (n - 1) * TH, 58, TH)),
  ...MONTHS.map((m, i) => box(`month-${two(i + 1)}`, m, 1356, 32 + i * TH, 58, TH)),
];
const todoId = (t) => dayId(t).replace('day', 'todo');

const DROP = 'M0 -17C10 -4 13 2 13 7A13 12 0 0 1 -13 7C-13 2 -10 -4 0 -17Z';
const MOON = 'M4 -16A16 16 0 1 0 15 9A14 14 0 0 1 4 -16Z';

class Page extends Sheet {
  constructor({ top, month, note } = {}) {
    super({ font: 'Poppins', ink: INK, line: LINE, mark: MARK });
    this.links = [];
    this.tint = month ? HUES[month - 1] : note ? HUES[note - 1] : PLAIN;
    [['index', 'INDEX', L], ['year', 'YEAR', L + 124]].forEach(([id, t, x]) => this.chip(x, 14, 116, t, top === id));
    range(12).forEach((n) => {
      const y = 32 + (n - 1) * TH;
      for (const [on, x, r] of [[n === note, 0, '0 12 12 0'], [n === month, 1356, '12 0 0 12']]) {
        const w = on ? 58 : 46, X = x ? W - w : 0, [a, b] = r.startsWith('0') ? [0, 12] : [12, 0];
        this.raw(`<path d="M${X + a} ${y + 4}H${X + w - b}${b ? 'q12 0 12 12' : ''}V${y + TH - (b ? 16 : 4)}${b ? 'q0 12 -12 12' : ''}H${X + a}${a ? 'q-12 0 -12 -12' : ''}V${y + (a ? 16 : 4)}${a ? 'q0 -12 12 -12' : ''}Z" fill="${HUES[n - 1]}"/>`);
      }
      this.text(24, y + TH / 2 + 7, n, 20, { at: 'middle', weight: n === note ? 700 : 600 });
      this.raw(`<g transform="translate(${n === month ? 1384 : 1391} ${y + TH / 2}) rotate(90)">`);
      this.text(0, 7, MONTHS[n - 1].slice(0, 3).toUpperCase(), 18, { at: 'middle', weight: n === month ? 700 : 600 });
      this.raw('</g>');
    });
  }
  link(to, label, x, y, w, h) { this.links.push(box(to, label, x, y, w, h)); }
  chip(x, y, w, t, on) { this.rect(x, y, w, 36, on ? this.tint : '#fff', on ? INK : LINE, 18, 1.5); this.text(x + w / 2, y + 25, t, 17, { at: 'middle', weight: 600 }); }
  go(to, x, w, t) { this.chip(x, 14, w, t); this.link(to, t, x, 14, w, 36); }
  // Arrows are on every picture; only those with a page behind them can be tapped.
  arrow(to, label, x, dir) {
    this.raw(`<circle cx="${x + 18}" cy="32" r="17" fill="${this.tint}"/><path d="M${x + 18 - 3 * dir} 24l${8 * dir} 8l${-8 * dir} 8" fill="none" stroke="${INK}" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>`);
    if (to) this.link(to, label, x, 14, 36, 36);
  }
  // The title, and the pair of pages it belongs to: [id, name], the open one first in `open`.
  head(t, pair, open) {
    this.text(L, 108, t, 46, { weight: 700 });
    pair.forEach(([id, name], i) => {
      const x = R - (2 - i) * 176, on = i === open;
      this.rect(x, 72, 176, 40, on ? this.tint : '#fff', LINE, 0, 1.5);
      this.text(x + 88, 99, name, 18, { at: 'middle', weight: on ? 700 : 400, fill: on ? INK : SOFT });
      if (!on) this.link(id, name, x, 72, 176, 40);
    });
  }
  when(id, label, text, x = 1010) { this.field('text', id, label, x, 14, R - x, 36); this.values = { ...this.values, [id]: text }; }
  panel(x, y, w, h, t, { at: side = 'middle', size = 19 } = {}) {
    this.raw(`<path d="M${x} ${y + 36}V${y + 8}q0 -8 8 -8H${x + w - 8}q8 0 8 8V${y + 36}Z" fill="${this.tint}"/>`);
    this.rect(x, y, w, h, 'none', LINE, 8, 1.8);
    this.rule(x, y + 36, x + w, y + 36, 1.8);
    this.text(side === 'middle' ? x + w / 2 : x + 14, y + 25, t, size, { at: side, weight: 600 });
  }
  note(id, t, x, y, w, h) { this.panel(x, y, w, h, t); this.area(id, t, x + 8, y + 40, w - 16, h - 46); }
  todo(id, label, x, y, w, s = 26) { this.tick(`${id}-done`, `${label} done`, x, y - s - 3, s); this.write(id, label, x + s + 8, y, w - s - 8); }
  // Eight or so little shapes to colour in.
  row(id, label, d, n, x, y, step) {
    for (const i of range(n)) {
      const cx = x + (i - 1) * step + 19;
      this.raw(`<path transform="translate(${cx} ${y + 19})" d="${d}" fill="none" stroke="${LINE}" stroke-width="2" stroke-linejoin="round"/>`);
      this.field('rate', `${id}-${i}`, `${label} ${i}`, cx - 19, y, 38, 38, { group: id, value: i });
    }
  }
  // A money table: cols [id, name, width]; the last row adds up the columns marked with sum.
  table(id, x, y, cols, rows) {
    const w = cols.reduce((n, c) => n + c[2], 0), h = 34, last = y + (rows + 1) * h;
    this.rect(x, y, w, h, this.tint); this.rect(x, last, w, h, '#F3F6F8');
    this.rect(x, y, w, (rows + 2) * h, 'none', LINE, 0, 1.8);
    for (const i of range(rows + 1)) this.rule(x, y + i * h, x + w, y + i * h, 1.3);
    let cx = x;
    cols.forEach(([key, name, cw, kind], c) => {
      if (c) this.rule(cx, y, cx, y + (rows + 2) * h, 1.3);
      if (kind === 'tick') this.raw(`<path d="M${cx + cw / 2 - 8} ${y + 17}l6 6l11 -13" fill="none" stroke="${INK}" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>`);
      else this.text(cx + cw / 2, y + 24, name, 17, { at: 'middle', weight: 600 });
      for (const i of range(rows)) {
        const label = `${name} ${i}`, cy = y + i * h;
        if (kind === 'tick') this.tick(`${id}-${key}-${i}`, label, cx + (cw - 24) / 2, cy + 5, 24);
        else this.field(kind === 'date' ? 'date' : 'text', `${id}-${key}-${i}`, label, cx + 4, cy + 2, cw - 8, 30);
      }
      if (!c) this.text(cx + cw / 2, last + 24, 'Total', 17, { at: 'middle', weight: 600 });
      if (kind === 'sum') this.field('text', `${id}-${key}-total`, `${name} total`, cx + 4, last + 2, cw - 8, 30);
      cx += cw;
    });
  }
}

const cover = () => {
  const s = new Sheet({ font: 'Poppins', bg: '#FFFCF6', ink: INK, line: LINE, mark: MARK });
  s.links = [box('index', 'Open the planner', 0, 0, W, H)];
  HUES.forEach((c, i) => s.raw(`<circle cx="707" cy="1010" r="${580 - i * 37}" fill="none" stroke="${c}" stroke-width="35"/>`));
  s.raw(`<circle cx="707" cy="1010" r="150" fill="#FBE3A6"/>`);
  for (const [x, y, r] of [[150, 180, 9], [250, 330, 6], [110, 470, 7], [1264, 190, 8], [1180, 330, 6], [1310, 460, 9], [330, 120, 5], [1090, 110, 5]]) s.raw(`<path transform="translate(${x} ${y}) scale(${r / 5})" d="M0 -10Q1 -1 10 0Q1 1 0 10Q-1 1 -10 0Q-1 -1 0 -10Z" fill="${HUES[(x + y) % 12]}"/>`);
  s.text(707, 210, 'Life Planner', 112, { weight: 700, at: 'middle' });
  s.text(707, 296, YEAR, 62, { weight: 600, at: 'middle', gap: 14, fill: MARK });
  s.text(707, 356, 'YEAR  ·  MONTH  ·  WEEK  ·  DAY', 24, { at: 'middle', gap: 4, fill: SOFT });
  return s;
};

const index = () => {
  const s = new Page({ top: 'index' }), x = 712, w = R - x;
  s.text(L, 108, 'Index', 46, { weight: 700 });
  s.text(L + 612, 106, 'Name your 12 note sections', 19, { at: 'end', fill: SOFT });
  for (const n of range(12)) {
    const y = T + (n - 1) * 70;
    s.rect(L, y, 612, 58, HUES[n - 1], 'none', 12);
    s.rect(L + 8, y + 8, 60, 42, '#fff', 'none', 10); s.text(L + 38, y + 37, n, 22, { at: 'middle', weight: 700 });
    s.link(`note-${two(n)}`, `Notes ${n}`, L, y, 72, 58);
    s.field('text', `section-${two(n)}`, `Section ${n}`, L + 84, y + 12, 516, 36);
  }
  s.panel(x, T, w, 84, 'Year');
  [['year-plan', 'Yearly plan'], ['year-goals', 'Yearly goals']].forEach(([id, t], i) => { s.text(x + w * (0.25 + i * 0.5), T + 67, t, 20, { at: 'middle' }); s.link(id, t, x + i * w / 2, T + 37, w / 2, 46); });
  [['month', 'Monthly plan', 228], ['budget', 'Monthly budget', 426]].forEach(([id, t, y]) => {
    s.panel(x, y, w, 186, t);
    MONTHS.forEach((m, i) => { const mx = x + (i % 3) * w / 3, my = y + 37 + Math.floor(i / 3) * 37; s.text(mx + w / 6, my + 26, m, 20, { at: 'middle' }); s.link(`${id}-${two(i + 1)}`, `${t}, ${m}`, mx, my, w / 3, 37); });
  });
  s.panel(x, 624, w, B - 624, 'Weekly plan');
  for (const n of range(WEEKS)) {
    const wx = x + 12 + ((n - 1) % 9) * 67, wy = 670 + Math.floor((n - 1) / 9) * 49;
    s.bar(wx, wy, 60, 42, n, HUES[weekMonth(n) - 1], { r: 10, size: 19 });
    s.link(`week-${two(n)}`, `Week ${n}`, wx, wy, 60, 42);
  }
  return s;
};

const YEARLY = [['year-plan', 'Yearly plan'], ['year-goals', 'Yearly goals']];
const yearPlan = () => {
  const s = new Page({ top: 'year' });
  s.head(`${YEAR} Plan`, YEARLY, 0);
  MONTHS.forEach((m, i) => {
    const x = L + (i % 3) * 424, y = T + Math.floor(i / 3) * 213;
    s.tint = HUES[i];
    s.note(`plan-${two(i + 1)}`, m, x, y, 410, 199);
    s.link(`month-${two(i + 1)}`, m, x, y, 410, 36);
  });
  return s;
};
const yearGoals = () => {
  const s = new Page({ top: 'year' });
  s.tint = PLAIN; s.head(`${YEAR} Goals`, YEARLY, 1);
  ['Personal', 'Health', 'Career', 'Money', 'Faith', 'Other'].forEach((t, i) => {
    const x = L + (i % 2) * 636, y = T + Math.floor(i / 2) * 283;
    s.tint = HUES[[0, 2, 3, 5, 10, 1][i]];
    s.panel(x, y, 622, 270, `${t} goals`);
    for (const k of range(5)) s.todo(`${t.toLowerCase()}-${k}`, `${t} goal ${k}`, x + 14, y + 36 + k * 44, 594);
  });
  return s;
};

const monthly = (m) => [[`month-${two(m)}`, 'Monthly plan'], [`budget-${two(m)}`, 'Monthly budget']];
const around = (s, id, n, last, label) => { // the pages before and after
  s.arrow(n > 1 && `${id}-${two(n - 1)}`, `${label} before`, 918, -1);
  s.arrow(n < last && `${id}-${two(n + 1)}`, `${label} after`, 960, 1);
};
const month = (m) => {
  const s = new Page({ month: m }), first = utc(m, 1), start = first - at(first).wd * DAY;
  const weeks = Math.ceil((at(first).wd + daysIn(m)) / 7), x0 = L + 50, cw = 136, rh = (B - T - 36) / weeks;
  s.head(`${MONTHS[m - 1]} ${YEAR}`, monthly(m), 0);
  around(s, 'month', m, 12, 'Month');
  s.rect(L, T, 50 + 7 * cw, 36, s.tint);
  DAYS.forEach((d, i) => s.text(x0 + (i + 0.5) * cw, T + 25, d, 19, { at: 'middle', weight: 600 }));
  for (let w = 0; w < weeks; w++) {
    const y = T + 36 + w * rh, n = weekOf(start) + w;
    s.rect(L, y, 50, rh, '#F3F6F8');
    s.raw(`<g transform="translate(${L + 25} ${y + rh / 2}) rotate(-90)">`); s.text(0, 7, `Week ${n}`, 19, { at: 'middle', weight: 600 }); s.raw('</g>');
    s.link(`week-${two(n)}`, `Week ${n}`, L, y, 50, rh);
    for (let c = 0; c < 7; c++) {
      const t = start + (w * 7 + c) * DAY, { m: mm, d } = at(t), x = x0 + c * cw, own = mm === m;
      if (!own) s.rect(x, y, cw, rh, '#F3F6F8');
      s.text(x + 9, y + 24, d, 19, { weight: 600, fill: own ? (c > 4 ? MARK : INK) : '#A9B1C2' });
      if (!own) continue;
      s.link(dayId(t), `Open ${d} ${MONTHS[m - 1]}`, x, y, cw, 30);
      s.area(`day-${two(d)}`, `${d} ${MONTHS[m - 1]}`, x + 4, y + 31, cw - 8, rh - 35);
    }
    s.rule(L, y, x0 + 7 * cw, y, 1.5);
  }
  for (let c = 0; c < 7; c++) s.rule(x0 + c * cw, T, x0 + c * cw, B, 1.5);
  s.rect(L, T, 50 + 7 * cw, B - T, 'none', LINE, 0, 1.8);
  s.bar(1100, T, 236, 36, 'Notes', s.tint, { r: 8, size: 19 }); s.ruled('notes', 'Notes', 1100, T + 36, 236, 20, 40);
  return s;
};

const budget = (m) => {
  const s = new Page({ month: m });
  s.head(`${MONTHS[m - 1]} Budget`, monthly(m), 1);
  around(s, 'budget', m, 12, 'Month');
  MONTHS.forEach((name, i) => {
    const x = L + i * 105.5;
    s.bar(x, 124, 97.5, 36, name.slice(0, 3), i + 1 === m ? s.tint : '#fff', { stroke: LINE, r: 8, size: 18, weight: i + 1 === m ? 700 : 400 });
    if (i + 1 !== m) s.link(`budget-${two(i + 1)}`, `${name} budget`, x, 124, 97.5, 36);
  });
  s.table('income', L, 174, [['date', 'Date', 84, 'date'], ['amount', 'Amount', 90, 'sum'], ['source', 'Source', 134]], 4);
  ['Income', 'Bills (–)', 'Savings (–)', 'Debts (–)', 'Other (–)', 'Left over'].forEach((t, i) => {
    const y = 174 + i * 34, edge = i % 5 === 0;
    s.rect(400, y, 122, 34, edge ? s.tint : '#F3F6F8', LINE, 0, 1.3); s.rect(522, y, 98, 34, 'none', LINE, 0, 1.3);
    s.text(410, y + 24, t, 17, { weight: 600 });
    s.field('text', `sum-${i + 1}`, t.replace(' (–)', ''), 526, y + 2, 90, 30);
  });
  s.table('bills', L, 392, [['name', 'Bills', 236], ['due', 'Due', 112, 'date'], ['amount', 'Amount', 140, 'sum'], ['paid', 'Paid', 54, 'tick']], 6);
  const plan = (a) => [['name', a, a === 'Savings' ? 270 : 390], ['budget', 'Budget', a === 'Savings' ? 136 : 153, 'sum'], ['actual', 'Actual', a === 'Savings' ? 136 : 153, 'sum']];
  s.table('savings', L, 678, plan('Savings'), 6);
  s.table('debts', 640, 174, plan('Debts'), 6);
  s.table('other', 640, 460, plan('Other spending'), 5);
  s.table('more', 640, 712, plan('Anything else'), 5);
  return s;
};

const weekly = (n) => [[`week-${two(n)}`, 'Weekly plan'], [`meals-${two(n)}`, 'Weekly meals']];
const weekPage = (n, title, open) => {
  const s = new Page({ month: weekMonth(n) });
  s.head(title, weekly(n), open);
  s.go(`month-${two(weekMonth(n))}`, L + 264, 116, 'MONTH');
  around(s, open ? 'meals' : 'week', n, WEEKS, 'Week');
  s.when('week', 'Week', weekName(n));
  return s;
};
const week = (n) => {
  const s = weekPage(n, 'Weekly Plan', 0);
  LONG.forEach((d, i) => {
    const x = L + (i % 4) * 318, y = T + Math.floor(i / 4) * 424, t = weekStart(n) + i * DAY, id = d.slice(0, 3).toLowerCase();
    s.panel(x, y, 304, 412, d, { at: 'start' });
    s.field('text', `${id}-date`, `${d} date`, x + 210, y + 3, 88, 31); s.values[`${id}-date`] = short(t);
    if (t >= FIRST && t <= LAST) s.link(dayId(t), `Open ${d}`, x, y, 204, 36);
    s.ruled(id, d, x + 10, y + 38, 284, 9, 40);
  });
  s.note('notes', 'Notes', L + 954, T + 424, 304, 412);
  return s;
};
const meals = (n) => {
  const s = weekPage(n, 'Weekly Meals', 1), cw = 196, rh = 114, x0 = L + 84;
  s.rect(L, T, 84 + 4 * cw, 36, s.tint);
  const names = ['Breakfast', 'Lunch', 'Snacks', 'Dinner'];
  names.forEach((m, c) => s.text(x0 + (c + 0.5) * cw, T + 25, m, 19, { at: 'middle', weight: 600 }));
  DAYS.forEach((d, i) => {
    const y = T + 36 + i * rh, t = weekStart(n) + i * DAY;
    s.rect(L, y, 84, rh, '#F3F6F8'); s.text(L + 42, y + rh / 2 + 7, d, 20, { at: 'middle', weight: 600 });
    if (t >= FIRST && t <= LAST) s.link(dayId(t), `Open ${LONG[i]}`, L, y, 84, rh);
    s.rule(L, y, x0 + 4 * cw, y, 1.5);
    names.forEach((m, c) => s.area(`${d.toLowerCase()}-${m.toLowerCase()}`, `${LONG[i]} ${m.toLowerCase()}`, x0 + c * cw + 5, y + 5, cw - 10, rh - 10));
  });
  names.forEach((_, c) => s.rule(x0 + c * cw, T, x0 + c * cw, T + 36 + 7 * rh, 1.5));
  s.rect(L, T, 84 + 4 * cw, 36 + 7 * rh, 'none', LINE, 0, 1.8);
  s.bar(966, T, R - 966, 36, 'Grocery list', s.tint, { r: 8, size: 19 });
  for (const i of range(20)) s.todo(`grocery-${two(i)}`, `Grocery ${i}`, 966, T + 36 + i * 40, R - 966);
  return s;
};

const dayPage = (t, title, open) => {
  const { m, d, wd } = at(t), s = new Page({ month: m }), id = open ? todoId : dayId;
  s.head(title, [[dayId(t), 'Daily plan'], [todoId(t), 'To-do list']], open);
  s.go(`month-${two(m)}`, L + 264, 116, 'MONTH'); s.go(`week-${two(weekOf(t))}`, L + 388, 116, 'WEEK');
  s.arrow(t > FIRST && id(t - DAY), 'Day before', 918, -1); s.arrow(t < LAST && id(t + DAY), 'Day after', 960, 1);
  s.when('date', 'Date', `${LONG[wd]}, ${d} ${MONTHS[m - 1]} ${YEAR}`);
  return s;
};
const day = (t) => {
  const s = dayPage(t, 'Daily Plan', 0), M = 622, mw = 340, N = 978, nw = R - N;
  s.panel(L, T, 528, 836, 'Schedule');
  for (const i of range(20)) {
    const hour = i + 4, y = T + 36 + (i - 1) * 40, label = `${hour % 12 || 12}:00 ${hour < 12 || hour === 24 ? 'AM' : 'PM'}`;
    if (i > 1) s.rule(L, y, L + 528, y, 1.3);
    s.text(L + 102, y + 27, label, 18, { at: 'end' });
    s.field('text', `hour-${two(hour)}`, label, L + 122, y + 3, 400, 34);
  }
  s.rule(L + 114, T + 36, L + 114, B, 1.5);
  s.note('focus', "Today's focus", M, T, mw, 160);
  s.panel(M, 304, mw, 166, 'Kind words to myself'); s.ruled('words', 'Kind words to myself', M + 10, 341, mw - 20, 3, 40);
  const say = (y, label) => s.text(M, y - 5, label, 18, { weight: 600 });
  say(497, 'Water'); s.row('water', 'Glass', DROP, 8, M, 502, 43);
  say(571, 'Mood'); s.faces('mood', M, 576, 43, 38);
  say(645, 'Hours of sleep'); s.row('sleep', 'Hours of sleep', MOON, 8, M, 650, 43);
  say(719, 'My day was'); s.stars('rating', 'Day rating', M, 724, 43, 38);
  s.note('notes', 'Notes', M, 790, mw, B - 790);
  s.panel(N, T, nw, 238, 'Self-care today'); for (const i of range(5)) s.todo(`care-${i}`, `Self-care ${i}`, N + 12, T + 38 + i * 38, nw - 24);
  s.note('grateful', 'Grateful for', N, 382, nw, 140);
  s.note('well', 'What went well', N, 534, nw, 116);
  s.note('better', 'What could be better', N, 662, nw, 116);
  s.note('tomorrow', 'For tomorrow', N, 790, nw, B - 790);
  return s;
};
const todo = (t) => {
  const s = dayPage(t, 'To-Do List', 1);
  for (const i of range(40)) s.todo(`task-${two(i)}`, `Task ${i}`, L + (i > 20 ? 636 : 0), T + ((i - 1) % 20 + 1) * 41.5, 622, 28);
  return s;
};

const note = (n) => {
  const s = new Page({ note: n });
  s.text(L, 104, n, 46, { weight: 700 });
  s.write('title', 'Title', L + 70, 108, R - L - 70);
  s.ruled('left', 'Notes', L, T - 12, 610, 21, 40); s.ruled('right', 'Notes, second column', L + 648, T - 12, 610, 21, 40);
  return s;
};

await writeBook({
  folder: `${YEAR}-life`, nav: NAV, ink: INK, mark: MARK, preview: process.argv[3],
  info: { id: `life-${YEAR}`, name: `Life Planner ${YEAR}`, year: YEAR, apps: ['discipline360', 'mydiary', 'planning360'] },
  plan: [
    ['cover', `Life Planner ${YEAR}`, cover], ['index', 'Index', index], ['year-plan', 'Yearly plan', yearPlan], ['year-goals', 'Yearly goals', yearGoals],
    ...range(12).flatMap((m) => [[`month-${two(m)}`, `${MONTHS[m - 1]} ${YEAR}`, () => month(m)], [`budget-${two(m)}`, `${MONTHS[m - 1]} budget`, () => budget(m)]]),
    ...range(WEEKS).flatMap((n) => [[`week-${two(n)}`, `Week ${n}`, () => week(n), `week-in-${two(weekMonth(n))}`], [`meals-${two(n)}`, `Meals, week ${n}`, () => meals(n), `meals-in-${two(weekMonth(n))}`]]),
    ...dates.flatMap((t) => [[dayId(t), short(t), () => day(t), `day-in-${two(at(t).m)}`], [todoId(t), `To-do, ${short(t)}`, () => todo(t), `todo-in-${two(at(t).m)}`]]),
    ...range(12).map((n) => [`note-${two(n)}`, `Notes ${n}`, () => note(n)]),
  ],
});
