// Draws the bullet journal: planner/books/<year>-bullet/.
//
// Usage: node tools/build_bullet_book.mjs [year] [preview folder]
// Needs the same packages as build_planner_pages.mjs.
import { ART, bloom, sprig } from './bullet_art.mjs';
import { box, calendar, DAY, H, LONG, MONTHS, range, setPage, Sheet, two, W, writeBook } from './planner_sheet.mjs';

setPage(1414, 1000); // an open book, two pages side by side
const YEAR = Number(process.argv[2] ?? 2027);
if (!(YEAR >= 2000 && YEAR <= 2100)) throw new Error('give a year, such as 2027');
const { utc, at, WEEKS, weekOf, weekStart, weekMonth, weekName, short, daysIn } = calendar(YEAR);

const INK = '#2F2D38', LINE = '#8E8B95', MARK = '#B4475F', BLUE = '#2F3F9E';
const L = 40, R = 730, PW = 620, SIDE = 1370, TAB = H / 13; // left page, right page, their width, and the tabs
const opener = (m) => `open-${two(m)}`, month = (m) => `month-${two(m)}`, week = (n) => `week-${two(n)}`;
const NAV = [box('year', 'The year', SIDE, 0, W - SIDE, TAB), ...MONTHS.map((t, i) => box(opener(i + 1), t, SIDE, (i + 1) * TAB, W - SIDE, TAB))];
// [strong colour, pale colour, tape pattern, my words for the month]
const LOOKS = [
  ['#5B63A8', '#D9DCF0', 'plaid', 'A new year is\na clean page.\nI will fill it\none day at a time.'],
  ['#B83A4B', '#F4D3D3', 'hearts', 'Small kind things,\ndone often,\nbecome\na good life.'],
  ['#3F7D4C', '#D8E6CF', 'dots', 'I water\nwhat I want\nto see grow.'],
  ['#A9782B', '#EBDDC6', 'petals', 'Slow and gentle\nstill gets me\nwhere I am going.'],
  ['#B65A8C', '#F5D9E6', 'stripes', 'I make room\nfor colour,\nfor friends\nand for rest.'],
  ['#C8434D', '#F9D9D4', 'check', 'The sweetest things\ntake their time.\nSo can I.'],
  ['#2F7E9E', '#CFE7EF', 'waves', 'When the wind\nchanges, I move\nmy sail\nand carry on.'],
  ['#D9604F', '#FBDCC6', 'dots', 'Today has enough\nsunshine for me.\nI will enjoy it.'],
  ['#8E4B52', '#EAD6C4', 'plaid', 'I am still learning,\nand that\nis a lovely\nthing to be.'],
  ['#C4662B', '#F6DDBF', 'stripes', 'I let go\nof what is finished\nand keep\nwhat is good.'],
  ['#7C5A45', '#E8D8C6', 'petals', 'Look how much\nI have already.\nThank you\nfor all of it.'],
  ['#3E7463', '#D5E5E0', 'check', 'I rest,\nI look back,\nand I am proud\nof how far I came.'],
];
const PATTERNS = {
  plaid: (c) => `<path d="M8 0V40M0 8H40" stroke="${c}" stroke-width="9" opacity=".55"/><path d="M26 0V40M0 26H40" stroke="${c}" stroke-width="3"/>`,
  hearts: (c) => `<path transform="translate(20 21)" d="M0 13C-6 7 -14 3 -13 -4C-12 -12 -3 -12 0 -5C3 -12 12 -12 13 -4C14 3 6 7 0 13Z" fill="${c}"/>`,
  dots: (c) => `<g fill="${c}"><circle cx="10" cy="10" r="5"/><circle cx="30" cy="30" r="5"/></g>`,
  petals: (c) => `<g fill="${c}" transform="translate(20 20)">${[0, 72, 144, 216, 288].map((a) => `<ellipse cy="-8" rx="5" ry="8" transform="rotate(${a})"/>`).join('')}</g>`,
  stripes: (c) => `<path d="M-10 30L30 -10M10 50L50 10" stroke="${c}" stroke-width="9"/>`,
  check: (c) => `<path d="M0 0H20V40H0ZM0 0H40V20H0Z" fill="${c}" opacity=".45"/>`,
  waves: (c) => `<path d="M0 12q10 -12 20 0t20 0M0 32q10 -12 20 0t20 0" fill="none" stroke="${c}" stroke-width="4"/>`,
};

class Page extends Sheet {
  constructor() {
    super({ font: 'Poppins', bg: '#FFFEFC', ink: INK, line: LINE, mark: MARK });
    this.values = {};
    this.raw(`<defs><pattern id="dots" width="24" height="24" patternUnits="userSpaceOnUse"><circle cx="12" cy="12" r="1.300" fill="#D3D0D6"/></pattern><linearGradient id="fold"><stop offset="0" stop-color="#8A8590" stop-opacity="0"/><stop offset=".5" stop-color="#8A8590" stop-opacity=".22"/><stop offset="1" stop-color="#8A8590" stop-opacity="0"/></linearGradient></defs>`);
    this.rect(0, 0, SIDE, H, 'url(#dots)'); this.rect(675, 0, 60, H, 'url(#fold)');
    for (const i of range(13)) {
      const y = (i - 1) * TAB;
      this.rect(SIDE, y, W - SIDE, TAB, i === 1 ? '#E4E4EA' : LOOKS[i - 2][1]);
      this.raw(`<g transform="translate(1386 ${y + TAB / 2}) rotate(90)">`); this.text(0, 0, i === 1 ? YEAR : MONTHS[i - 2].slice(0, 3).toUpperCase(), 17, { at: 'middle', weight: 600, gap: 1 }); this.raw('</g>');
    }
  }
  script(x, y, t, size, fill = INK) { this.text(x, y, t, size, { font: 'Great Vibes', at: 'middle', fill }); }
  // Free writing on the dots; line is the height of one written line.
  free(id, label, x, y, w, h, line = 48, value) { this.field('area', id, label, x, y, w, h, { lineHeight: line / H }); if (value) this.values[id] = value; }
  ready(id, label, x, y, w, value, h = 36, type = 'text') { this.field(type, id, label, x, y, w, h); this.values[id] = value; }
  art(m, x, y, k, turn = 0) { this.raw(`<g transform="translate(${x} ${y}) rotate(${turn}) scale(${k})">${ART[m - 1]()}</g>`); }
  // A strip of patterned tape with torn ends, centred on (x, y).
  tape(m, x, y, w, turn, h = 52) {
    const [c, pale, name] = LOOKS[m - 1], a = -w / 2, b = w / 2, t = -h / 2, q = h / 4;
    const d = `M${a} ${t}H${b}l-7 ${q}l7 ${q}l-7 ${q}l7 ${q}H${a}l7 ${-q}l-7 ${-q}l7 ${-q}Z`;
    this.raw(`<defs><pattern id="tape" width="40" height="40" patternUnits="userSpaceOnUse">${PATTERNS[name](c)}</pattern></defs><g transform="translate(${x} ${y}) rotate(${turn})" opacity=".92"><path d="${d}" fill="${pale}"/><path d="${d}" fill="url(#tape)" opacity=".7"/></g>`);
  }
  // A month with every date a link to its week. big: the size of the year page.
  mini(m, x, y, w, rh, size) {
    const cw = w / 7, off = at(utc(m, 1)).wd, top = rh * 1.3;
    this.raw(`<path d="M${x} ${y + top}V${y + 10}q0 -10 10 -10H${x + w - 10}q10 0 10 10V${y + top}Z" fill="${LOOKS[m - 1][0]}"/>`);
    this.text(x + w / 2, y + top * 0.7, MONTHS[m - 1].toUpperCase(), size, { at: 'middle', weight: 600, fill: '#fff', gap: 1 }); this.link(month(m), `${MONTHS[m - 1]} calendar`, x, y, w, top);
    LONG.forEach((t, i) => this.text(x + (i + 0.5) * cw, y + top + rh * 0.75, t[0], size * 0.82, { at: 'middle', weight: 600, fill: LINE }));
    for (const d of range(daysIn(m))) {
      const i = off + d - 1, cx = x + (i % 7) * cw, cy = y + top + rh * (1 + Math.floor(i / 7));
      this.text(cx + cw / 2, cy + rh * 0.75, d, size * 0.92, { at: 'middle' }); this.link(week(weekOf(utc(m, d))), `Open ${d} ${MONTHS[m - 1]}`, cx, cy, cw, rh);
    }
  }
}

function cover() {
  const s = new Sheet({ font: 'Playfair Display', bg: BLUE, ink: INK, line: LINE, mark: MARK });
  s.raw('<defs><pattern id="cloth" width="6" height="6" patternUnits="userSpaceOnUse"><path d="M0 1.500H6M1.500 0V6" stroke="#fff" stroke-width=".7" opacity=".09"/></pattern><linearGradient id="spine"><stop offset="0" stop-color="#000" stop-opacity=".32"/><stop offset=".5" stop-color="#fff" stop-opacity=".12"/><stop offset="1" stop-color="#000" stop-opacity=".32"/></linearGradient></defs>');
  s.rect(0, 0, W, H, 'url(#cloth)'); s.rect(675, 0, 64, H, 'url(#spine)');
  const say = (y, t, size, o) => s.text(1076, y, t, size, { at: 'middle', fill: '#fff', ...o });
  say(270, 'A Tidy Life', 104); say(352, 'in my own', 42, { style: 'italic' }); s.rule(800, 340, 950, 340, 2, '#C9CFF2'); s.rule(1202, 340, 1352, 340, 2, '#C9CFF2'); say(456, 'Bullet Journal', 88);
  say(880, YEAR, 64, { gap: 6 }); s.raw(`<g opacity=".9">${sprig(1076, 760, -42, 0.9, '#C9CFF2', 5)}${sprig(1076, 760, 42, 0.9, '#C9CFF2', 5)}${sprig(1076, 760, 0, 1, '#fff', 6)}</g>`);
  s.link('owner', 'Open the journal', 0, 0, W, H);
  return s;
}
function owner() {
  const s = new Page();
  s.free('free', 'Free page', L, 40, 620, 912);
  s.text(1040, 380, 'THIS JOURNAL BELONGS TO', 28, { at: 'middle', gap: 1 }); s.rect(810, 402, 460, 210, '#FFFEFC', LINE); s.free('name', 'This journal belongs to', 822, 414, 436, 186, 62);
  s.raw(sprig(1040, 800, -40, 0.8, BLUE, 5) + sprig(1040, 800, 40, 0.8, BLUE, 5) + bloom(1040, 800, 1.3, '#C9CFF2'));
  s.bar(945, 860, 190, 52, 'Begin  →', '#E1E5F8', { size: 24, r: 26 }); s.link('start', `Begin ${YEAR}`, 945, 860, 190, 52);
  return s;
}
function start() {
  const s = new Page();
  s.free('free', 'Free page', L, 40, 620, 720);
  s.rect(790, 80, 500, 640, '#FFFEFC', '#B79A5B', 0, 2.5); s.raw(sprig(1262, 176, 30, 1, INK, 6) + sprig(1290, 200, 78, 0.6, INK, 4) + sprig(818, 640, 210, 1, INK, 6) + sprig(790, 610, 258, 0.6, INK, 4));
  s.script(1040, 220, 'Begin', 120); s.text(1040, 390, YEAR, 150, { at: 'middle', gap: 8 });
  s.free('words', 'My words for the year', 860, 440, 380, 240, 72, 'with a clear mind\nand small,\nbrave steps.');
  // A band of ink flowers along the bottom.
  const petal = 'M0 0C-30 -26 -30 -74 0 -96C30 -74 30 -26 0 0Z', turns = (n, f) => range(n).map((i) => f((i - 1) * 360 / n)).join('');
  const big = (x, y, k) => `<g transform="translate(${x} ${y}) scale(${k})" stroke="${INK}" stroke-width="3" fill="#FFFEFC">${turns(8, (a) => `<g transform="rotate(${a})"><path d="${petal}"/><path d="M0 -22V-70M0 -26L-10 -58M0 -26L10 -58" fill="none" stroke-width="2"/></g>`)}<circle r="17" fill="${INK}"/>${turns(8, (a) => `<circle transform="rotate(${a + 22})" cy="-27" r="3" fill="${INK}"/>`)}</g>`;
  s.raw(`<defs><clipPath id="band"><path d="M0 790H${SIDE}V${H}H0Z"/></clipPath></defs><g clip-path="url(#band)">${range(9).map((i) => sprig(i * 156 - 90, 1020, i % 2 ? -24 : 24, 1.35, INK, 6)).join('')}${range(5).map((i) => big(i * 312 - 250, 930, 1.18)).join('')}${range(4).map((i) => big(i * 312 - 94, 990, 0.85)).join('')}</g>`);
  return s;
}
function year() {
  const s = new Page();
  for (const m of range(12)) { const c = (m - 1) % 4, r = Math.floor((m - 1) / 4); s.mini(m, [L, L + 325, R, R + 320][c], 50 + r * 305, 295, 31, 18); }
  return s;
}
function opening(m) {
  const s = new Page(), [c, , , words] = LOOKS[m - 1];
  s.free('words', 'My words for the month', 130, 270, 500, 460, 88, words);
  s.rect(790, 90, 500, 800, '#FFFEFC', c, 34, 2.5); s.tape(m, 806, 112, 170, -34); s.tape(m, 1274, 868, 170, -34);
  s.art(m, 1040, 410, 0.9); s.script(1040, 790, MONTHS[m - 1], 130);
  s.link(month(m), `Open the ${MONTHS[m - 1]} calendar`, 900, 160, 280, 680);
  return s;
}
function monthPage(m) {
  const s = new Page(), days = daysIn(m), off = at(utc(m, 1)).wd, rows = Math.ceil((off + days) / 7), top = 196, rh = (956 - top) / rows;
  const x = (i) => (i < 4 ? L + i * 160 : R + (i - 4) * 150), w = (i) => (i < 4 ? 160 : 150);
  s.text(L, 116, MONTHS[m - 1], 96, { font: 'Patrick Hand', fill: LOOKS[m - 1][0] }); s.link(opener(m), `${MONTHS[m - 1]} picture`, L, 30, 480, 110);
  s.art(m, 610, 88, 0.33); s.tape(m, 930, 92, 330, -3, 60);
  LONG.forEach((t, i) => s.text(x(i) + w(i) / 2, top - 10, t.slice(0, 3).toUpperCase(), 21, { at: 'middle', weight: 600 }));
  for (const r of range(rows + 1)) { const y = top + (r - 1) * rh; s.rule(L, y, 680, y, 2); s.rule(R, y, 1180, y, 2); }
  for (const d of range(days)) {
    const i = (off + d - 1) % 7, y = top + Math.floor((off + d - 1) / 7) * rh;
    s.text(x(i) + w(i) - 12, y + 27, d, 22, { at: 'end', weight: 600, fill: LOOKS[m - 1][0] }); s.link(week(weekOf(utc(m, d))), `Open ${d} ${MONTHS[m - 1]}`, x(i) + w(i) - 62, y + 2, 60, 34);
    s.free(`day-${d}`, `${d} ${MONTHS[m - 1]}`, x(i) + 4, y + 37, w(i) - 8, rh - 40, 30);
  }
  [['goals', 'Goals', 60, 500], ['notes', 'Notes', 540, 956]].forEach(([id, t, y, end]) => { s.text(1275, y + 18, t.toUpperCase(), 21, { at: 'middle', weight: 600 }); s.rule(1206, y + 28, 1344, y + 28, 2); s.free(id, t, 1204, y + 34, 142, end - y - 40, 32); s.rule(1206, end, 1344, end, 2); });
  return s;
}
function weekPage(n) {
  const s = new Page(), m = weekMonth(n), t0 = weekStart(n);
  s.ready('week', 'Week', L - 4, 34, 126, `Week ${n}`, 42);
  s.mini(m, 166, 40, 266, 24, 15);
  s.text(680, 58, "This week's goals", 21, { at: 'end' }); s.rect(450, 70, 230, 158, '#FFFEFC', LINE); for (const i of range(4)) { s.raw(`<circle cx="465" cy="${94 + (i - 1) * 37}" r="4" fill="${LOOKS[m - 1][0]}"/>`); s.field('text', `goal-${i}`, `Goal ${i}`, 476, 76 + (i - 1) * 37, 200, 36); }
  s.tape(m, 830, 130, 190, -4, 66); s.tape(m, 1250, 136, 190, 5, 66);
  s.raw(`<g transform="translate(1040 134) rotate(-3)"><rect x="-96" y="-98" width="192" height="196" rx="4" fill="#fff" stroke="#D8D4DC" stroke-width="2"/><rect x="-84" y="-86" width="168" height="168" fill="${LOOKS[m - 1][1]}" opacity=".45"/></g>`); s.art(m, 1040, 132, 0.36, -3); s.link(opener(m), `${MONTHS[m - 1]} picture`, 944, 40, 192, 190);
  LONG.forEach((name, i) => {
    const id = name.slice(0, 3).toLowerCase(), [x, y, w] = i < 3 ? [L, 254 + i * 242, 640] : i < 5 ? [R, 254 + (i - 3) * 242, PW] : [i === 5 ? R : 1050, 738, 300];
    s.rule(x, y, x + w, y, 2.2); s.text(x, y + 30, name, 25, { weight: 600 });
    s.ready(`${id}-date`, `${name}: date`, x + w - 100, y + 3, 100, short(t0 + i * DAY), 34, 'date');
    for (const k of range(4)) { const ty = y + 44 + (k - 1) * 47; s.tick(`${id}-${k}-done`, `${name} ${k} done`, x + 4, ty + 5, 32); s.field('text', `${id}-${k}`, `${name} ${k}`, x + 46, ty, w - 48, 43); }
  });
  return s;
}

await writeBook({
  folder: `${YEAR}-bullet`, nav: NAV, ink: INK, mark: MARK, preview: process.argv[3],
  info: { id: `bullet-${YEAR}`, name: `Bullet Journal ${YEAR}`, year: YEAR, apps: ['discipline360', 'mydiary', 'planning360'] },
  plan: [
    ['cover', `Bullet Journal ${YEAR}`, cover], ['owner', 'This journal belongs to', owner], ['start', `Begin ${YEAR}`, start], ['year', `The year ${YEAR}`, year],
    ...range(12).flatMap((m) => [
      [opener(m), `${MONTHS[m - 1]}: picture`, () => opening(m)], [month(m), MONTHS[m - 1], () => monthPage(m)],
      ...range(WEEKS).filter((n) => weekMonth(n) === m).map((n) => [week(n), weekName(n), () => weekPage(n), `week-in-${two(m)}`]),
    ]),
  ],
});
