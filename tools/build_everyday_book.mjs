// Draws the simple portrait Everyday Planner: planner/books/<year>-everyday/.
//
// Usage: node tools/build_everyday_book.mjs [year] [preview folder]
// Needs the same packages as build_planner_pages.mjs.
import { box, calendar, DAY, DAYS, H, LONG, MONTHS, range, Sheet, two, W, writeBook } from './planner_sheet.mjs';

const YEAR = Number(process.argv[2] ?? 2027);
if (!Number.isInteger(YEAR) || YEAR < 2000 || YEAR > 2100) throw new Error('The year must be a whole number, like 2027');
const { utc, at, FIRST, LAST, WEEKS, weekOf, weekStart, weekMonth, weekName, short, daysIn, dayId, dates } = calendar(YEAR);

const INK = '#3B322C', LINE = '#B3A394', MARK = '#B2533A', SAND = '#F1E2D0', CLAY = '#E9B99F', PALE = '#FAF4EC', SOFT = '#8A7A6C';
const L = 44, R = 912, T = 112, B = 1374; // the writing part of every page
const TH = 111, NOTES = 10;
const ICONS = [['index', 'Index', 656], ['year', 'Year', 720], ['note-blank-01', 'Blank notes', 784], ['note-lined-01', 'Lined notes', 848]];
const NAV = [
  ...ICONS.map(([id, t, x]) => box(id, t, x, 28, 64, 60)),
  ...MONTHS.map((m, i) => box(`month-${two(i + 1)}`, m, 930, 41 + i * TH, 70, TH)),
];
const DRAWN = [
  'M6 20L22 6L38 20M10 17V38H34V17M18 38V27H26V38',
  'M7 10H37V38H7ZM7 18H37M15 5V13M29 5V13M14 25H18M21 25H25M28 25H32M14 31H18M21 31H25',
  'M10 5H27L35 13V39H10ZM27 5V13H35',
  'M10 5H27L35 13V39H10ZM27 5V13H35M15 20H30M15 26H30M15 32H30',
];
const DOT = { round: true, fill: SAND };

class Page extends Sheet {
  constructor({ on, month } = {}) {
    super({ font: 'Poppins', ink: INK, line: LINE, mark: MARK });
    this.tint = SAND;
    this.rect(944, 0, 56, H, SAND);
    MONTHS.forEach((m, i) => {
      const y = 41 + i * TH, open = i + 1 === month;
      if (open) this.raw(`<path d="M1000 ${y + 4}H942a12 12 0 0 0 -12 12v${TH - 32}a12 12 0 0 0 12 12H1000Z" fill="${CLAY}"/>`);
      this.raw(`<g transform="translate(${open ? 965 : 972} ${y + TH / 2}) rotate(90)">`);
      this.text(0, 8, m.slice(0, 3).toUpperCase(), 22, { at: 'middle', weight: open ? 700 : 600 });
      this.raw('</g>');
    });
    ICONS.forEach(([id, , x], i) => this.icon(i, x + 10, 36, on === id));
  }
  icon(i, x, y, open) { this.raw(`<path transform="translate(${x} ${y})" d="${DRAWN[i]}" fill="${open ? CLAY : 'none'}" fill-rule="evenodd" stroke="${open ? INK : SOFT}" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/>`); }
  title(t) { this.text(L, 76, t, 42, { weight: 700 }); }
  // Arrows are on every picture; only those with a page behind them can be tapped.
  arrows(before, after) {
    [[before, 'Page before', 550, -1], [after, 'Page after', 598, 1]].forEach(([to, label, x, dir]) => {
      this.raw(`<circle cx="${x + 20}" cy="58" r="19" fill="${SAND}"/><path d="M${x + 20 - 4 * dir} 49l${9 * dir} 9l${-9 * dir} 9" fill="none" stroke="${INK}" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>`);
      if (to) this.link(to, label, x, 38, 40, 40);
    });
  }
  shown(id, label, text, x, y, w, h) { this.field('text', id, label, x, y, w, h); this.values = { ...this.values, [id]: text }; }
  tasks(n, x, y, w, h) {
    this.panel(x, y, w, h, 'Tasks');
    for (const i of range(n)) this.todo(`task-${two(i)}`, `Task ${i}`, x + 14, y + 38 + i * 44, w - 28, 30, DOT);
  }
}

const cover = () => {
  const s = new Sheet({ font: 'Poppins', bg: '#F8EBDC', ink: INK, line: LINE, mark: MARK });
  s.link('index', 'Open the planner', 0, 0, W, H);
  s.raw(`<circle cx="500" cy="800" r="250" fill="#E2946F"/><g fill="none" stroke="#E2946F" stroke-width="3">${range(3).map((i) => `<circle cx="500" cy="800" r="${250 + i * 30}" opacity="${0.75 - i * 0.14}"/>`).join('')}</g>
    <path d="M0 900C180 770 330 800 520 900S850 960 1000 840V1414H0Z" fill="#EBC4A2"/><path d="M0 1010C220 930 380 1060 560 1040S860 900 1000 980V1414H0Z" fill="#B9C0A0"/><path d="M0 1150C160 1060 380 1090 560 1170S880 1190 1000 1100V1414H0Z" fill="#8C9B7C"/><path d="M0 1290C240 1200 420 1290 620 1280S900 1230 1000 1250V1414H0Z" fill="#5E6E58"/>`);
  for (const [x, y, k, turn, c] of [[130, 1240, 1, -10, '#F3E3CF'], [205, 1262, 0.72, 14, '#EBC4A2'], [868, 1206, 0.95, 9, '#F3E3CF'], [800, 1246, 0.66, -14, '#EBC4A2']]) {
    s.raw(`<g transform="translate(${x} ${y}) rotate(${turn}) scale(${k})"><path d="M0 60V-190" stroke="${c}" stroke-width="5" stroke-linecap="round"/>${range(6).map((i) => [-1, 1].map((d) => `<path d="M0 ${30 - i * 34}q${d * 18} ${-34} ${d * 54} ${-38}q${-d * 8} 34 ${-d * 54} 38Z" fill="${c}"/>`).join('')).join('')}<path d="M0 -168q-16 -26 0 -56q16 30 0 56Z" fill="${c}"/></g>`);
  }
  s.text(500, 236, 'Everyday', 128, { weight: 700, at: 'middle' });
  s.text(500, 330, 'PLANNER', 56, { weight: 600, at: 'middle', gap: 18 });
  s.text(500, 420, YEAR, 52, { weight: 600, at: 'middle', gap: 10, fill: MARK });
  return s;
};

const index = () => {
  const s = new Page({ on: 'index' }), mid = (L + R) / 2;
  s.title('Index');
  s.panel(178, 112, 600, 218, 'This planner belongs to'); s.ruled('owner', 'This planner belongs to', 202, 148, 552, 4, 42);
  s.panel(L, 354, R - L, 836, 'Quick links');
  s.bar(L + 254, 408, 360, 54, `${YEAR} overview`, CLAY, { r: 27, size: 24 }); s.link('year', `${YEAR} overview`, L + 254, 408, 360, 54);
  MONTHS.forEach((m, i) => {
    const x = L + 24 + (i % 3) * 276, y = 482 + Math.floor(i / 3) * 62;
    s.bar(x, y, 268, 54, m, PALE, { r: 10, size: 23, weight: 400 }); s.link(`month-${two(i + 1)}`, m, x, y, 268, 54);
  });
  s.text(mid, 768, 'Weeks', 24, { at: 'middle', weight: 600 });
  for (const n of range(WEEKS)) {
    const x = L + 24 + ((n - 1) % 9) * 92, y = 788 + Math.floor((n - 1) / 9) * 64;
    s.bar(x, y, 84, 56, n, weekMonth(n) % 2 ? SAND : PALE, { r: 10, size: 23, stroke: LINE }); s.link(`week-${two(n)}`, `Week ${n}`, x, y, 84, 56);
  }
  s.panel(L, 1214, R - L, 160, 'Key');
  ICONS.forEach(([id, t], i) => {
    const x = L + 110 + (i % 2) * 380, y = 1260 + Math.floor(i / 2) * 54;
    s.icon(i, x, y); s.text(x + 62, y + 31, t, 24); s.link(id, t, x, y - 2, 270, 50);
  });
  return s;
};

const year = () => {
  const s = new Page({ on: 'year' });
  s.title(`${YEAR} Overview`);
  MONTHS.forEach((m, i) => {
    const x = L + (i % 3) * 295, y = T + Math.floor(i / 3) * 319;
    s.note(`plan-${two(i + 1)}`, m, x, y, 278, 305); s.link(`month-${two(i + 1)}`, m, x, y, 278, 36);
  });
  return s;
};

const month = (m) => {
  const s = new Page({ month: m }), first = utc(m, 1), start = first - at(first).wd * DAY;
  const weeks = Math.ceil((at(first).wd + daysIn(m)) / 7), x0 = L + 50, cw = (R - x0) / 7, y0 = T + 40, end = 956, rh = (end - y0) / weeks;
  s.title(`${MONTHS[m - 1]} ${YEAR}`);
  s.arrows(m > 1 && `month-${two(m - 1)}`, m < 12 && `month-${two(m + 1)}`);
  s.rect(L, T, R - L, 40, SAND); s.rect(L, y0, 50, end - y0, SAND);
  DAYS.forEach((d, i) => s.text(x0 + (i + 0.5) * cw, T + 28, d, 21, { at: 'middle', weight: 600 }));
  for (let w = 0; w < weeks; w++) {
    const y = y0 + w * rh, n = weekOf(start) + w;
    s.raw(`<g transform="translate(${L + 25} ${y + rh / 2}) rotate(-90)">`); s.text(0, 7, `Week ${n}`, 20, { at: 'middle', weight: 600 }); s.raw('</g>');
    s.link(`week-${two(n)}`, `Week ${n}`, L, y, 50, rh);
    for (let c = 0; c < 7; c++) {
      const t = start + (w * 7 + c) * DAY, { m: mm, d } = at(t), x = x0 + c * cw, own = mm === m;
      if (!own) s.rect(x, y, cw, rh, PALE);
      s.text(x + 9, y + 26, d, 20, { weight: 600, fill: own ? (c > 4 ? MARK : INK) : '#C2B4A6' });
      if (!own) continue;
      s.link(dayId(t), `Open ${d} ${MONTHS[m - 1]}`, x, y, cw, 32);
      s.area(`day-${two(d)}`, `${d} ${MONTHS[m - 1]}`, x + 4, y + 33, cw - 8, rh - 37);
    }
    s.rule(L, y, R, y, 1.5);
  }
  for (let c = 0; c < 7; c++) s.rule(x0 + c * cw, T, x0 + c * cw, end, 1.5);
  s.rect(L, T, R - L, end - T, 'none', LINE, 0, 1.8);
  s.tasks(8, L, 980, 424, B - 980);
  s.note('notes', 'Notes', 488, 980, 424, B - 980);
  return s;
};

const RIGHT = 544, RW = R - RIGHT, LW = 476; // week and day pages have two columns
const week = (n) => {
  const s = new Page({ month: weekMonth(n) }), rh = (B - T) / 7;
  s.shown('week', 'Week', weekName(n), L, 36, 400, 44);
  s.arrows(n > 1 && `week-${two(n - 1)}`, n < WEEKS && `week-${two(n + 1)}`);
  s.rect(L, T, 96, B - T, SAND);
  LONG.forEach((d, i) => {
    const y = T + i * rh, t = weekStart(n) + i * DAY, id = DAYS[i].toLowerCase();
    s.text(L + 48, y + 80, DAYS[i], 25, { at: 'middle', weight: 600 });
    s.shown(`${id}-date`, `${d} date`, short(t), L + 8, y + 96, 80, 36);
    if (t >= FIRST && t <= LAST) s.link(dayId(t), `Open ${d}`, L, y + 40, 96, 54);
    s.area(id, d, L + 102, y + 6, LW - 108, rh - 12);
    if (i) s.rule(L, y, L + LW, y, 1.5);
  });
  s.rule(L + 96, T, L + 96, B, 1.5); s.rect(L, T, LW, B - T, 'none', LINE, 0, 1.8);
  s.tasks(15, RIGHT, T, RW, 712);
  s.note('notes', 'Notes', RIGHT, 848, RW, B - 848);
  return s;
};

const day = (t) => {
  const { m, d, wd } = at(t), s = new Page({ month: m }), rh = (B - T - 36) / 20;
  s.shown('date', 'Date', `${LONG[wd]}, ${d} ${MONTHS[m - 1]} ${YEAR}`, L, 36, 390, 44);
  s.bar(442, 38, 96, 40, 'Week', '#fff', { stroke: LINE, r: 20, size: 20 }); s.link(`week-${two(weekOf(t))}`, 'My week', 442, 38, 96, 40);
  s.arrows(t > FIRST && dayId(t - DAY), t < LAST && dayId(t + DAY));
  s.panel(L, T, LW, B - T, 'Schedule');
  for (const i of range(20)) {
    const hour = i + 4, y = T + 36 + (i - 1) * rh, label = `${hour % 12 || 12} ${hour < 12 || hour === 24 ? 'AM' : 'PM'}`;
    if (i > 1) s.rule(L, y, L + LW, y, 1.5);
    s.text(L + 48, y + rh / 2 + 8, label, 22, { at: 'middle' });
    s.area(`hour-${two(hour)}`, label, L + 102, y + 4, LW - 108, rh - 8);
  }
  s.rule(L + 96, T + 36, L + 96, B, 1.5);
  s.tasks(10, RIGHT, T, RW, 492);
  s.note('focus', 'Focus', RIGHT, 628, RW, 300);
  s.note('notes', 'Notes', RIGHT, 952, RW, B - 952);
  return s;
};

const note = (kind, n) => {
  const s = new Page({ on: `note-${kind}-01` }), go = (k) => `note-${kind}-${two((k + NOTES - 1) % NOTES + 1)}`;
  s.write('title', 'Title', L, 80, 380);
  s.shown('page', 'Page', `${n} of ${NOTES}`, 440, 44, 96, 36);
  s.arrows(go(n - 1), go(n + 1));
  if (kind === 'lined') s.ruled('note', 'Note', L, T - 8, R - L, 30, 42);
  else { s.rect(L, T, R - L, B - T, 'none', LINE, 14); s.area('note', 'Note', L + 10, T + 10, R - L - 20, B - T - 20); }
  return s;
};

await writeBook({
  folder: `${YEAR}-everyday`, nav: NAV, ink: INK, mark: MARK, preview: process.argv[3],
  info: { id: `everyday-${YEAR}`, name: `Everyday Planner ${YEAR}`, category: 'Planner Essentials', year: YEAR, apps: ['discipline360', 'mydiary', 'planning360'] },
  plan: [
    ['cover', `Everyday Planner ${YEAR}`, cover], ['index', 'Index', index], ['year', `${YEAR} overview`, year],
    ...range(12).map((m) => [`month-${two(m)}`, `${MONTHS[m - 1]} ${YEAR}`, () => month(m)]),
    ...range(WEEKS).map((n) => [`week-${two(n)}`, `Week ${n}`, () => week(n), `week-in-${two(weekMonth(n))}`]),
    ...dates.map((t) => [dayId(t), short(t), () => day(t), `day-in-${two(at(t).m)}`]),
    ...['blank', 'lined'].flatMap((k) => range(NOTES).map((n) => [`note-${k}-${two(n)}`, `${k === 'blank' ? 'Blank' : 'Lined'} note ${n}`, () => note(k, n), `note-${k}`])),
  ],
});
