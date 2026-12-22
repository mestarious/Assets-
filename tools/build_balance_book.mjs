// Draws the balance journal, which suits any year: planner/books/balance/.
//
// Usage: node tools/build_balance_book.mjs [preview folder]
// Needs the same packages as build_planner_pages.mjs.
import { box, H, LOVE, MONTHS, range, setPage, Sheet, two, W, writeBook } from './planner_sheet.mjs';

setPage(1414, 1000); // an open book, two pages side by side

const INK = '#2F2B3A', LINE = '#A8A5AE', MARK = '#C2566B';
const GREEN = '#DDEBC8', MINT = '#D6EBE2', LILAC = '#E3D6EE', PEACH = '#F8D6C4', SAND = '#EFE3C8', LEMON = '#F6EDB0', SKY = '#D3E4F1';
const STONES = ['#54BFC4', '#EBC98C', '#A6C945', '#B7A0D2', '#E8AFA6']; // from the bottom up
const L = 40, R = 730, PW = 620, SIDE = 1370; // left page, right page, their width, and the tabs
const DAYS_IN = [31, 29, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31]; // 29 February is there for leap years
const month = (m) => `month-${two(m)}`, day = (m, d) => `day-${two(m)}-${two(d)}`;
const TAB = H / 13;
const NAV = [box('contents', 'Contents', SIDE, 0, W - SIDE, TAB), ...MONTHS.map((t, i) => box(month(i + 1), t, SIDE, (i + 1) * TAB, W - SIDE, TAB))];

const stone = (x, y, rx, ry, fill, turn = 0) => `<path transform="translate(${x} ${y}) rotate(${turn}) scale(${rx} ${ry})" d="M-1 .12C-1 -.6 -.35 -1 .15 -1C.7 -1 1 -.35 1 .1C1 .7 .5 1 0 1C-.6 1 -1 .75 -1 .12Z" fill="${fill}"/>`;
// Five stones standing on (x, y); k = 1 is about 330 high.
const STACK = [[0, -62, 122, 62, 0], [-14, -162, 98, 39, 2], [18, -228, 62, 28, 4], [-6, -278, 38, 23, -14], [4, -322, 19, 23, 28]];
const stack = (x, y, k, colors = STONES) => STACK.map(([dx, dy, rx, ry, t], i) => stone(x + dx * k, y + dy * k, rx * k, ry * k, colors[i], t)).join('');

class Page extends Sheet {
  constructor() {
    super({ font: 'Playfair Display', bg: '#FFFEFC', ink: INK, line: LINE, mark: MARK });
    this.values = {};
    for (const i of range(13)) {
      const y = (i - 1) * TAB;
      this.rect(SIDE, y, W - SIDE, TAB, [MINT, LILAC, PEACH, GREEN][i % 4]);
      if (i === 1) this.raw(`<path transform="translate(1379 26)" d="M1 13L13 2L25 13M5 11V25H21V11" fill="none" stroke="${INK}" stroke-width="2.4" stroke-linejoin="round" stroke-linecap="round"/>`);
      else { this.raw(`<g transform="translate(1386 ${y + TAB / 2}) rotate(90)">`); this.text(0, 0, MONTHS[i - 2].slice(0, 3).toUpperCase(), 17, { font: 'Poppins', at: 'middle', weight: 600, gap: 1 }); this.raw('</g>'); }
    }
    this.rule(705, 30, 705, 970, 1.5, '#E6E3E0');
  }
  title(x, y, t, size = 50) { this.text(x, y, t, size, { font: 'Great Vibes', at: 'middle' }); }
  tag(x, y, w, t, tint, h = 60, size = 46) { this.rect(x, y, w, h, tint); this.title(x + w / 2, y + h * 0.7, t, size); }
  head(x, y, t, at = 'start', size = 22) { this.text(x, y, t, size, { style: 'italic', at }); }
  // Writing that is there from the start and can be changed, with no rule under it.
  ready(id, label, x, y, w, value, type = 'text') { this.field(type, id, label, x, y, w, 33); if (value) this.values[id] = value; }
  button(to, label, x, w, tint) { this.bar(x, 12, w, 36, label, tint, { font: 'Poppins', size: 18, r: 18 }); this.link(to, label, x, 12, w, 36); }
  buttons(m) { this.button(month(m), 'Month', 1008, 104, GREEN); this.button(`track-${two(m)}`, 'Trackers', 1120, 116, PEACH); this.button(`money-${two(m)}`, 'Money', 1244, 104, LILAC); }
  round(id, label, x, y, s, extra) { this.tick(id, label, x, y, s, { round: true, ...extra }); }
}

function cover() {
  const s = new Sheet({ font: 'Playfair Display', bg: '#14161D', ink: INK, line: LINE, mark: MARK });
  let seed = 7;
  const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647; // the same picture on every run
  s.raw('<defs><linearGradient id="gold" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#F6DFA0"/><stop offset=".5" stop-color="#C08A3A"/><stop offset="1" stop-color="#F0D08A"/></linearGradient><radialGradient id="glow"><stop offset="0" stop-color="#F2CB6B" stop-opacity=".55"/><stop offset="1" stop-color="#F2CB6B" stop-opacity="0"/></radialGradient><radialGradient id="mist"><stop offset="0" stop-color="#3A4358" stop-opacity=".55"/><stop offset="1" stop-color="#3A4358" stop-opacity="0"/></radialGradient></defs>');
  for (const [x, y, r] of [[200, 250, 330], [560, 800, 300], [1250, 420, 320], [820, 120, 260]]) s.raw(`<circle cx="${x}" cy="${y}" r="${r}" fill="url(#mist)"/>`);
  const vein = (x, y, angle, steps, w) => {
    let d = `M${x.toFixed(1)} ${y.toFixed(1)}`;
    for (const i of range(steps)) {
      const a = angle + (rnd() - 0.5) * 1.7, r = 14 + rnd() * 26;
      x += r * Math.cos(a); y += r * Math.sin(a); d += `L${x.toFixed(1)} ${y.toFixed(1)}`;
      if (w > 1.2 && rnd() < 0.2) vein(x, y, angle + (rnd() < 0.5 ? 1 : -1), 4 + Math.floor(rnd() * 7), w * 0.5);
    }
    s.raw(`<path d="${d}" fill="none" stroke="url(#gold)" stroke-width="${w}" stroke-linejoin="round" opacity=".85"/>`);
  };
  for (const [x, y, a, n, w] of [[0, 180, 0.35, 26, 3], [120, 1000, -1.1, 24, 2.4], [520, 0, 1.7, 22, 2.4], [1414, 300, 2.7, 13, 3], [1414, 760, 3.5, 10, 2.2], [735, 420, 0.7, 9, 2.2], [760, 0, 0.9, 7, 1.8], [380, 600, 0.3, 11, 2]]) vein(x, y, a, n, w);
  s.rect(690, 0, 34, 1000, '#0C0D12'); s.rule(690, 0, 690, 1000, 1.5, '#343946'); s.rule(724, 0, 724, 1000, 1.5, '#343946');
  s.raw('<ellipse cx="1068" cy="842" rx="260" ry="58" fill="url(#glow)"/>');
  for (const i of range(520)) { const a = rnd() * 2 * Math.PI, r = Math.sqrt(-Math.log(1 - rnd() * 0.98)); s.raw(`<circle cx="${(1068 + Math.cos(a) * r * 130).toFixed(1)}" cy="${(846 + Math.sin(a) * r * 24).toFixed(1)}" r="${(0.7 + rnd() * 1.5).toFixed(1)}" fill="#F0CF85"/>`); }
  for (const i of range(110)) s.raw(`<circle cx="${(900 + rnd() * 336).toFixed(1)}" cy="${(370 + rnd() * 420).toFixed(1)}" r="${(0.6 + rnd() * 1.3).toFixed(1)}" fill="#E9D3A0" opacity=".8"/>`);
  s.raw(stack(1068, 842, 1.38, ['#BFE0C0', '#F1C87C', '#F2DC4E', '#E6CFE6', '#F6D9C6']));
  s.text(1068, 170, 'Finding My', 92, { at: 'middle', fill: '#F6E3CC' }); s.text(1068, 280, 'Balance', 116, { at: 'middle', fill: '#F6E3CC' });
  s.text(1068, 950, 'PLAN  ·  WRITE  ·  REST', 26, { font: 'Poppins', at: 'middle', fill: '#EFE6DA', gap: 3 });
  s.link('contents', 'Open the journal', 0, 0, W, H);
  return s;
}

function contents() {
  const s = new Page();
  s.tag(L, 40, 640, "What's inside", MINT, 76, 56);
  [['balance', 'Life in balance', SAND], ['goals', 'Goals and timeline', PEACH], ['lists', 'Books, wishes, skills, places', LEMON], ['me', 'Knowing myself', GREEN], ['happy', 'Little happy things', LILAC], ['people', 'My people', SKY]].forEach(([to, t, tint], i) => {
    const x = L + (i % 2) * 325, y = 150 + Math.floor(i / 2) * 96;
    s.bar(x, y, 315, 80, t, tint, { size: 22, r: 14, weight: 400 }); s.link(to, t, x, y, 315, 80);
  });
  s.title(360, 494, 'My months');
  MONTHS.forEach((t, i) => {
    const x = L + (i % 3) * 217, y = 522 + Math.floor(i / 3) * 108;
    s.bar(x, y, 206, 92, t, [MINT, LILAC, PEACH, GREEN][i % 4], { size: 26, r: 14, weight: 400 }); s.link(month(i + 1), `Open ${t}`, x, y, 206, 92);
  });
  s.raw(stack(1180, 400, 0.88));
  s.text(R + 14, 500, 'FINDING', 92, { font: 'Poppins', gap: 2 }); s.text(1190, 500, 'MY', 60, { font: 'Poppins', gap: 10 }); s.text(R + 14, 606, 'BALANCE', 112, { font: 'Poppins', gap: 4 });
  s.head(1040, 730, 'This journal belongs to…', 'middle', 26); s.write('owner', 'This journal belongs to', 800, 798, 480);
  s.text(1040, 930, 'PLAN  ·  WRITE  ·  REST', 22, { font: 'Poppins', at: 'middle', gap: 2 });
  return s;
}

function balance() {
  const s = new Page();
  s.tag(L, 50, 640, 'Life in balance', MINT, 84, 60);
  s.ready('quote', 'A line to remember', 60, 162, 600, 'Even small stones help the big ones stand.');
  s.raw(stack(350, 950, 2));
  [[0, 'Family', 1], [1, 'Work', -1], [2, 'Health', 1], [3, 'Growth', -1], [4, 'Friends', 1]].forEach(([i, t, side]) => {
    const [dx, dy, rx] = STACK[i], y = 950 + dy * 2, edge = 350 + dx * 2 + side * (rx * 2 + 8), x = side > 0 ? 584 : 116;
    if (Math.abs(x - edge) > 24) s.raw(`<path d="M${edge} ${y}H${x}m${-side * 9} -7l${side * 9} 7l${-side * 9} 7" fill="none" stroke="${INK}" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/>`);
    s.ready(`stone-${i + 1}`, `Stone ${i + 1}`, side > 0 ? 594 : 8, y - 17, 102, t);
  });
  s.head(R, 84, 'How I use this journal', 'start', 28); s.area('how', 'How I use this journal', R, 100, PW, 330);
  s.values.how = 'Every day has two sides. In the morning I plan on the left: what matters at work, with my family and for myself. At night I write on the right: what I am grateful for, the best part of the day and how I feel.\n\nEach month has its own page, with trackers for my mood and habits and a page for my money.\n\nWhen one part of life gets too heavy, I come back here and see which stone needs care.';
  s.head(R, 480, 'What balance means to me', 'start', 28); s.ruled('meaning', 'What balance means to me', R, 494, PW, 11, 42);
  return s;
}

function goals() {
  const s = new Page();
  s.title(360, 76, 'My goals this year', 60);
  [['work', 'Work', PEACH], ['family', 'Family', MINT], ['self', 'Myself', LILAC], ['friends', 'Friends', LEMON]].forEach(([id, t, tint], i) => {
    const x = L + (i % 2) * 325, y = i < 2 ? 104 : 540;
    s.rect(x, y, 315, 420, 'none', '#DDDAD6'); s.rect(x, y, 315, 40, tint); s.ready(`${id}-name`, `Goal area ${i + 1}`, x + 8, y + 4, 299, t); s.area(`${id}-goals`, `${t} goals`, x + 8, y + 46, 299, 366);
  });
  s.tag(880, 24, 320, 'My timeline', PEACH); s.head(R, 122, 'Where I see myself…');
  s.rule(912, 172, 912, 662, 2, '#C9D7B4');
  ['In 10 years', 'In 5 years', 'In 1 year', 'In 6 months', 'In 1 month'].forEach((t, i) => {
    const y = 142 + i * 122, id = `time-${i + 1}`;
    s.ready(`${id}-when`, `Time ${i + 1}`, R, y + 13, 158, t); s.round(`${id}-done`, `${t}: reached`, 897, y + 15, 30, { fill: '#FFFEFC' });
    s.rect(944, y, 406, 110, '#F7F6F1'); s.area(id, t, 950, y + 4, 394, 102);
  });
  s.rect(R, 790, PW, 172, 'none', LINE); s.tag(860, 764, 360, 'What I can do now', GREEN, 50, 36); s.area('now', 'What I can do now', R + 10, 820, PW - 20, 136);
  return s;
}

function lists() {
  const s = new Page();
  [['book', 'Books to read', L, 70, MINT, 'M2 6H14V34H2ZM14 4H25V34H14ZM27 8L37 5L44 32L34 35ZM5 13H11M17 11H22'], ['wish', 'Wish list', R, 70, PEACH, 'M22 34C6 24 2 16 6 9C10 3 19 4 22 12C25 4 34 3 38 9C42 16 38 24 22 34Z'], ['skill', 'Skills to learn', L, 540, LILAC, 'M22 3L27.5 15L41 16.500L31 25.500L34 38L22 31L10 38L13 25.500L3 16.500L16.500 15Z'], ['place', 'Places to visit', R, 540, SKY, 'M22 38C11 25 8 20 8 14A14 14 0 0 1 36 14C36 20 33 25 22 38ZM22 9a5 5 0 1 0 .1 0']].forEach(([id, t, x, y, tint, icon]) => {
    const w = x === L ? 640 : PW;
    s.rect(x, y, w, 420, 'none', LINE); s.tag(x + 130, y - 34, 380, '', tint, 66); s.title(x + 298, y + 14, t, 46);
    s.raw(`<path transform="translate(${x + 448} ${y - 20})" d="${icon}" fill="#fff" stroke="${INK}" stroke-width="2.2" stroke-linejoin="round"/>`);
    for (const i of range(8)) s.todo(`${id}-${i}`, `${t} ${i}`, x + 20, y + 84 + (i - 1) * 45, w - 40, 30, { round: true });
  });
  return s;
}

function me() {
  const s = new Page();
  const framed = (id, t, y, h) => { s.rect(L, y, 640, h, 'none', LINE); s.rect(58, y - 16, 22 + t.length * 11.5, 30, '#FFFEFC'); s.head(68, y + 7, t, 'start', 24); if (id) s.area(id, t, L + 12, y + 22, 616, h - 32); };
  framed('best', 'What I like about myself', 46, 236); framed('grow', 'What I want to work on', 322, 236); framed('', 'This year I want…', 598, 364);
  s.head(200, 648, 'More of', 'middle'); s.head(520, 648, 'Less of', 'middle'); s.rule(360, 630, 360, 948); s.area('more', 'More of', 52, 660, 298, 292); s.area('less', 'Less of', 370, 660, 298, 292);
  const pinned = (id, t, x, y, h, tint) => { s.rect(x, y, 300, h, tint); s.raw(`<path transform="translate(${x + 14} ${y - 2}) rotate(-38)" d="M-34 -13L34 -13L30 -5L34 4L30 13L-34 13L-30 5L-34 -4Z" fill="#D9A441"/>`); s.head(x + 162, y + 38, t, 'middle'); s.area(id, t, x + 10, y + 52, 280, h - 60); };
  pinned('live-for', 'What I live for', R, 46, 320, GREEN); pinned('nice', 'Nice to have', R, 392, 320, LEMON); pinned('least', 'Matters least', 1050, 392, 320, MINT);
  s.title(1200, 100, 'Pin what matters', 50);
  s.area('pin-how', 'How to use the boards', 1050, 124, 300, 236); s.values['pin-how'] = 'Tick the words that speak to me, then write each one on the board where it belongs. I can change any word to my own.';
  s.rect(R, 732, PW, 232, 'none', '#DDDAD6');
  ['Health', 'Peace', 'Love', 'Faith', 'Friends', 'Travel', 'Kindness', 'Nature', 'Sleep', 'Adventure', 'Success', 'Food', 'Money', 'Learning', 'Play', 'Music', 'Pets', 'Home', 'Giving', 'Fun'].forEach((t, i) => {
    const id = `word-${i + 1}`; s.todo(id, `Word ${i + 1}`, R + 12 + (i % 4) * 152, 776 + Math.floor(i / 4) * 43, 142, 26, { round: true }); s.values[id] = t;
  });
  return s;
}

const IDEAS = [
  ['Listen to music', 'M17 35V11L37 7V31M17 17L37 13M17 35a5 4 0 1 1 -.1 -1M37 31a5 4 0 1 1 -.1 -1'], ['Watch a funny film', 'M6 12H42V36H6ZM13 12V36M35 12V36M6 20H13M6 28H13M35 20H42M35 28H42M21 19L29 24L21 29Z'], ['See the big picture', 'M24 7L29 19L42 20L32 28L35 41L24 34L13 41L16 28L6 20L19 19Z'],
  ['Take a nap', 'M8 12H20L8 27H20M25 22H34L25 33H34M36 8H42L36 16H42'], ['Write it down', 'M10 7H32V41H10ZM15 15H27M15 21H27M15 27H22M40 14L27 34L25 40L31 37L43 17Z'], ['Tidy my room', 'M36 6L25 24M18 23L31 31L27 42L9 35Z'],
  ['Take a warm shower', 'M12 42V14Q13 6 21 7Q28 8 28 16M20 16H36M22 22L20 27M28 22V28M34 22L36 27M21 32L19 37M28 33V39M35 32L37 37'], ['Call a friend', 'M13 9l6 -2l5 9l-5 5q3 7 9 9l5 -5l9 5l-2 7q-4 4 -10 1Q14 34 10 18Q10 11 13 9Z'], ['Read a book', 'M24 13Q15 7 5 10V37Q15 34 24 40Q33 34 43 37V10Q33 7 24 13ZM24 13V40'],
  ['Read my happy notes', 'M15 7H33V13H15ZM17 13V17Q10 19 10 26V42H38V26Q38 19 31 17V13M17 27L24 31M27 26L31 33M18 36L25 35'], ['Enjoy a hobby', 'M24 8C12 8 5 16 6 26C7 36 17 42 24 40C28 38 24 33 28 30C33 28 42 32 42 23C42 14 34 8 24 8ZM15 20a2.500 2.500 0 1 0 .1 0M24 15a2.500 2.500 0 1 0 .1 0M33 19a2.500 2.500 0 1 0 .1 0M14 29a2.500 2.500 0 1 0 .1 0'], ['Go for a walk', 'M27 6a4 4 0 1 0 .1 0M26 16L22 28L29 34L31 43M22 28L15 42M26 16L17 20L15 27M26 17L33 24L39 22'],
];
function happy() {
  const s = new Page();
  s.raw(`<path d="M90 40H630L608 74L630 108H90L112 74Z" fill="${LILAC}"/>`); s.title(360, 92, 'Little things that make me happy', 48);
  s.rect(L, 130, 640, 832, 'none', LINE, 18); s.ruled('happy', 'Little things that make me happy', L + 20, 146, 600, 19, 42);
  s.raw(`<ellipse cx="1040" cy="74" rx="190" ry="50" fill="${PEACH}"/>`); s.title(1040, 90, 'Feeling low?', 56);
  IDEAS.forEach(([t, d], i) => {
    const cx = 830 + (i % 3) * 210, y = 146 + Math.floor(i / 3) * 206, id = `idea-${i + 1}`;
    s.round(`${id}-done`, `Idea ${i + 1} tried`, cx - 55, y, 110, { fill: [MINT, LEMON, LILAC, SKY, PEACH][i % 5] });
    s.raw(`<path transform="translate(${cx - 38} ${y + 17}) scale(1.58)" d="${d}" fill="none" stroke="${INK}" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/>`);
    s.ready(id, `Idea ${i + 1}`, cx - 98, y + 122, 196, t);
  });
  return s;
}

function people() {
  const s = new Page();
  s.tag(L, 40, 640, 'People who inspire me', LILAC, 80, 56); s.head(360, 156, 'Who they are, and what I admire in them', 'middle');
  s.rect(L, 180, 640, 782, 'none', LINE); s.ruled('inspire', 'People who inspire me', L + 20, 194, 600, 18, 42);
  s.rect(R, 40, PW, 200, GREEN); s.raw('<circle cx="850" cy="140" r="90" fill="#FFFEFC"/>'); s.title(850, 134, 'My inner', 44); s.title(850, 180, 'circle', 44);
  ['The people I trust, who understand', 'me and would pick up the phone', 'even in the middle of the night.'].forEach((t, i) => s.head(960, 118 + i * 34, t));
  s.head(R, 286, 'Name'); s.head(1010, 286, 'How to reach them');
  for (const i of range(15)) { const y = 334 + (i - 1) * 44.5; s.write(`friend-${i}`, `Person ${i}: name`, R, y, 260); s.write(`friend-${i}-reach`, `Person ${i}: how to reach them`, 1010, y, 340); }
  return s;
}

function monthPage(m) {
  const s = new Page(), days = DAYS_IN[m - 1];
  s.buttons(m);
  s.rect(L, 40, 640, 84, MINT); s.title(190, 100, 'Month of', 58); s.write('month', 'Month', 330, 104, 320); s.values.month = MONTHS[m - 1];
  s.head(L, 164, 'My words for this month'); s.write('motto', 'My words for this month', 280, 166, 400);
  s.bar(L, 194, 300, 42, 'Goals', LILAC, { size: 24, weight: 400 }); s.rect(L, 236, 300, 726, 'none', '#DDDAD6'); s.area('goals', 'Goals', L + 8, 244, 284, 710);
  s.bar(360, 194, 320, 42, 'To do', MINT, { size: 24, weight: 400 }); for (const i of range(17)) s.todo(`todo-${i}`, `To do ${i}`, 360, 276 + (i - 1) * 42.8, 320, 30, { round: true });
  s.bar(R, 64, 400, 42, 'Important dates', LILAC, { size: 24, weight: 400 }); s.rect(R, 106, 400, 350, 'none', '#DDDAD6'); s.area('dates', 'Important dates', R + 8, 112, 384, 336);
  s.rect(1144, 64, 206, 392, GREEN, 'none', 16); s.head(1247, 94, 'Birthdays', 'middle', 24); s.area('birthdays', 'Birthdays', 1152, 106, 190, 270);
  s.raw(`<g transform="translate(1247 446)" stroke="${INK}" stroke-width="2.200" stroke-linejoin="round"><path d="M-44 0H44V-26H-44Z" fill="${LILAC}"/><path d="M-44 -18Q-33 -6 -22 -18Q-11 -6 0 -18Q11 -6 22 -18Q33 -6 44 -18" fill="none"/><path d="M-22 -26V-42M0 -26V-42M22 -26V-42" fill="none"/></g><g fill="#E9A23B"><circle cx="1225" cy="398" r="4.500"/><circle cx="1247" cy="398" r="4.500"/><circle cx="1269" cy="398" r="4.500"/></g>`);
  s.bar(R, 476, PW, 42, 'Shopping', PEACH, { size: 24, weight: 400 }); for (const i of range(12)) s.todo(`shop-${i}`, `Shopping ${i}`, i < 7 ? R : 1050, 558 + ((i - 1) % 6) * 43, 300, 30, { round: true });
  s.head(R, 816, 'Open a day', 'start', 24);
  for (const d of range(days)) {
    const x = R + ((d - 1) % 11) * 56.8, y = 830 + Math.floor((d - 1) / 11) * 46;
    s.rect(x, y, 51, 40, [MINT, LEMON, LILAC][Math.floor((d - 1) / 11)], 'none', 9); s.text(x + 25.5, y + 27, d, 20, { font: 'Poppins', at: 'middle' }); s.link(day(m, d), `Open ${d} ${MONTHS[m - 1]}`, x, y, 51, 40);
  }
  return s;
}

const HEART = 'M0 13C-6 7 -14 3 -13 -4C-12 -12 -3 -12 0 -5C3 -12 12 -12 13 -4C14 3 6 7 0 13Z';
function track(m) {
  const s = new Page(), days = DAYS_IN[m - 1];
  s.buttons(m);
  s.tag(L, 40, 640, 'My mood', PEACH, 66, 50); s.tag(R, 60, PW, 'My habits', LILAC, 60, 46);
  for (const c of [0, 1]) ['Great', 'Good', 'Okay', 'Low', 'Awful'].forEach((t, i) => s.text(L + 77 + c * 330 + i * 52, 142, t, 16, { font: 'Poppins', at: 'middle' }));
  for (const d of range(days)) {
    const x = L + (d > 16 ? 330 : 0), y = 156 + ((d - 1) % 16) * 50.5;
    s.text(x + 22, y + 27, d, 20, { font: 'Poppins', at: 'middle' }); s.link(day(m, d), `Open ${d} ${MONTHS[m - 1]}`, x, y, 44, 38);
    for (const n of range(5)) s.round(`mood-${d}-${n}`, `Day ${d}: ${['great', 'good', 'okay', 'low', 'awful'][n - 1]}`, x + 58 + (n - 1) * 52, y, 38, { type: 'pick', group: `mood-${d}`, value: n, fill: ['#FBE8A6', '#DDEFC6', '#D8E8F2', '#E3D6EE', '#F6CFC6'][n - 1] });
  }
  for (const h of range(3)) {
    const x = R + (h - 1) * 210;
    s.rect(x, 136, 200, 826, 'none', '#DDDAD6', 12); s.write(`habit-${h}`, `Habit ${h}`, x + 12, 180, 176);
    for (const d of range(days)) { const cx = x + 14 + ((d - 1) % 3) * 63, y = 196 + Math.floor((d - 1) / 3) * 69; s.round(`habit-${h}-${d}`, `Habit ${h}, day ${d}`, cx, y, 48); s.text(cx + 24, y + 31, d, 19, { font: 'Poppins', at: 'middle', fill: '#77727F' }); }
  }
  return s;
}

function money(m) {
  const s = new Page();
  s.buttons(m);
  s.tag(180, 20, 360, 'My money', MINT);
  const cols = [['what', 'Spent on', 256], ['plan', 'Plan', 112], ['real', 'Real', 112], ['note', 'Note', 160]], rh = 34;
  let y = 96;
  s.rect(L, y, 640, rh, MINT); let x = L;
  for (const [, t, w] of cols) { s.head(x + 8, y + 24, t, 'start', 20); x += w; }
  y += rh; let n = 0;
  [['Fixed costs', PEACH, 4], ['Home', LILAC, 4], ['Family and me', GREEN, 4], ['Other', SAND, 3], ['Savings', LEMON, 2]].forEach(([t, tint, rows], g) => {
    s.rect(L, y, 640, rh, tint); s.ready(`group-${g + 1}`, `Group ${g + 1}`, L + 4, y + 0.5, 630, t); y += rh;
    for (const i of range(rows)) { n++; let at = L; for (const [id, label, w] of cols) { s.field('text', `row-${n}-${id}`, `Row ${n}: ${label.toLowerCase()}`, at + 4, y + 0.5, w - 8, 33); at += w; } y += rh; s.rule(L, y, 680, y, 1.4); }
  });
  s.rect(L, 96, 640, y - 96, 'none', LINE); x = L; for (const [, , w] of cols.slice(0, 3)) { x += w; s.rule(x, 96, x, y, 1.4); }
  s.head(L, 912, 'Money in'); s.write('in', 'Money in', 136, 914, 200); s.head(360, 912, 'Money out'); s.write('out', 'Money out', 474, 914, 206);
  s.head(L, 958, 'Where I can spend less'); s.write('less', 'Where I can spend less', 274, 960, 406);
  s.tag(R, 60, PW, 'Notes', LILAC, 60, 46); s.rect(R, 136, PW, 826, 'none', '#DDDAD6'); s.ruled('notes', 'Notes', R + 16, 146, PW - 32, 19, 42);
  return s;
}

function dayPage(m, d) {
  const s = new Page();
  s.buttons(m);
  s.title(330, 62, 'Plan the day, then look back', 52);
  s.rect(0, 84, SIDE, 44, GREEN); s.head(360, 114, 'Plan my day', 'middle', 25); s.head(1040, 114, 'Write my thoughts', 'middle', 25);
  s.raw(`<g fill="none" stroke="${INK}" stroke-width="2.400" stroke-linecap="round"><circle cx="262" cy="106" r="8"/>${range(8).map((i) => { const a = i * Math.PI / 4; return `<path d="M${(262 + 12 * Math.cos(a)).toFixed(1)} ${(106 + 12 * Math.sin(a)).toFixed(1)}L${(262 + 17 * Math.cos(a)).toFixed(1)} ${(106 + 17 * Math.sin(a)).toFixed(1)}"/>`; }).join('')}<path d="M1172 92A15 15 0 1 0 1186 114A12 12 0 0 1 1172 92Z" stroke-linejoin="round"/></g>`);
  s.rect(L, 144, 640, 826, 'none', LINE); s.rect(R, 144, PW, 826, 'none', LINE);
  s.head(60, 182, 'Words for today'); s.head(382, 182, 'Date:'); s.write('date', 'Date', 440, 184, 220, 'date'); s.values.date = `${d} ${MONTHS[m - 1]}`;
  s.write('words', 'Words for today', 60, 226, 600); s.head(60, 260, 'What matters most today');
  const part = (id, t, x, y, h, tint) => { s.rect(x, y, 295, h, tint); s.head(x + 147, y + 28, t, 'middle'); if (id) s.area(id, t, x + 8, y + 38, 279, h - 46); };
  part('work', 'Work', 60, 272, 336, SAND); part('family', 'Family', 365, 272, 176, LILAC); part('', 'Myself', 365, 456, 152, MINT);
  for (const i of range(3)) s.todo(`self-${i}`, `Myself ${i}`, 375, 522 + (i - 1) * 38, 275, 28, { round: true });
  s.head(60, 640, 'What could have made today better?'); s.ruled('better', 'What could have made today better?', 60, 646, 600, 2, 38);
  s.head(60, 758, 'Notes'); s.rect(60, 770, 285, 186, '#F7F6F1'); s.area('notes', 'Notes', 66, 774, 273, 178);
  s.head(375, 758, 'How the day went');
  ['Work', 'Family', 'Myself'].forEach((t, r) => s.head(375, 800 + r * 62, t, 'start', 20));
  for (const n of range(5)) {
    const x = 456 + (n - 1) * 42;
    s.round(`rate-work-${n}`, `Work ${n}`, x, 776, 36, { type: 'rate', group: 'rate-work', value: n });
    s.raw(`<path transform="translate(${x + 18} 856) scale(1.300)" d="${HEART}" fill="none" stroke="${LINE}" stroke-width="1.600"/>`); s.field('rate', `rate-family-${n}`, `Family ${n}`, x, 838, 36, 36, { group: 'rate-family', value: n, tint: LOVE });
  }
  s.stars('rate-self', 'Myself', 456, 900, 42, 36);
  s.rect(750, 164, 580, 180, MINT); s.head(766, 194, 'I am grateful for'); s.area('grateful', 'I am grateful for', 760, 204, 560, 134);
  s.head(766, 382, 'The best part of today'); s.rect(750, 394, 580, 196, '#F7F6F1'); s.area('best', 'The best part of today', 760, 400, 560, 184);
  s.head(766, 628, 'Thoughts and feelings'); s.rect(750, 640, 580, 314, '#F7F6F1'); s.area('thoughts', 'Thoughts and feelings', 760, 646, 560, 302);
  return s;
}

const months = range(12);
await writeBook({
  folder: 'balance', nav: NAV, ink: INK, mark: MARK, preview: process.argv[2],
  info: { id: 'balance', name: 'Finding My Balance', category: 'Well-Being', apps: ['discipline360', 'mydiary', 'planning360'] },
  plan: [
    ['cover', 'Finding My Balance', cover], ['contents', 'Contents', contents], ['balance', 'Life in balance', balance], ['goals', 'Goals and timeline', goals],
    ['lists', 'My lists', lists], ['me', 'Knowing myself', me], ['happy', 'Little happy things', happy], ['people', 'My people', people],
    ...months.flatMap((m) => [
      [month(m), MONTHS[m - 1], () => monthPage(m), `month-of-${DAYS_IN[m - 1]}`],
      [`track-${two(m)}`, `${MONTHS[m - 1]}: mood and habits`, () => track(m), `track-of-${DAYS_IN[m - 1]}`],
      [`money-${two(m)}`, `${MONTHS[m - 1]}: money`, () => money(m), 'money'],
      ...range(DAYS_IN[m - 1]).map((d) => [day(m, d), `${d} ${MONTHS[m - 1]}`, () => dayPage(m, d), 'day']),
    ]),
  ],
});
