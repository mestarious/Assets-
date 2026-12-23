// Draws the undated reflection journal: planner/books/reflection/.
//
// Usage: node tools/build_reflection_book.mjs [preview folder]
// Needs the same packages as build_planner_pages.mjs.
import { range, setPage, Sheet, two, writeBook } from './planner_sheet.mjs';

setPage(1414, 1000); // an open book, two pages side by side

const INK = '#27314F', LINE = '#A9ADBA', MARK = '#C65B78';
const NAVY = '#27477F', SKY = '#8DBBDD', ROSE = '#E8A0AB', BLUSH = '#F7DAD9', GOLD = '#E6B84C', TEAL = '#3E9FA8', SAND = '#F4E6D6';
// Each spread: left top, left bottom, right top, right bottom.
const PROMPTS = [
  ['Three things I am thankful for…', 'Three things on my worry list…', 'I am learning to let go of…', 'I feel fulfilled when…'],
  ['What would I tell my younger self?', 'What would I tell my future self?', 'Success, in my own words…', 'Loving myself looks like…'],
  ['Who or what do I admire, and why?', 'Which qualities do I value in others?', 'I feel most loved when…', 'I feel most hurt when…'],
  ['When am I at my happiest?', 'What helps me feel heard?', 'What is going well in my life?', 'What is not working, and what could change?'],
  ['My long-term goals…', 'My short-term goals…', 'The best advice anyone gave me…', 'The kindest thing anyone said to me…'],
  ['What do I like most about my life?', 'One gift I would give myself…', 'How can I use today well?', 'What did yesterday teach me?'],
  ['Which feeling do I avoid, and why?', 'Which feeling do I welcome, and why?', 'How would I like strangers to describe me?', 'How would I like to be remembered?'],
  ['My perfect morning begins with…', 'My perfect evening begins with…', 'Where could I be more honest with myself?', 'On my mind right now…'],
  ['How can I look after myself?', 'What can I forgive myself for?', 'My proudest achievement, and its lesson…', 'My biggest failure, and its lesson…'],
  ['Three habits I want to drop…', 'Three habits I want to build…', 'A challenge I got through…', 'A challenge I want to beat next…'],
  ['What do I need to say out loud?', 'What should I tell someone close to me?', 'The values I live by…', 'What pulls me away from my goals?'],
  ['What do I need to make peace with?', 'Who or what do I want to forgive?', 'Something I find hard…', 'My greatest strength…'],
];
const FREE = 12;
const IDS = ['cover', ...range(PROMPTS.length).map((n) => `reflect-${two(n)}`), ...range(FREE).map((n) => `free-${two(n)}`)];

const sheet = (bg) => new Sheet({ font: 'Poppins', bg, ink: INK, line: LINE, mark: MARK });
const fade = (id, a, b) => `<linearGradient id="${id}" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${a}"/><stop offset="1" stop-color="${b}"/></linearGradient>`;

function cover() {
  const s = sheet('#FDFAF6'), S = 200;
  s.raw(`<defs>${[fade('navy', '#1D3768', '#4B79B5'), fade('sky', '#C4DEF0', '#5E9CCB'), fade('rose', '#F2BDC2', '#DE8794'), fade('blush', '#FBEAE6', '#F3CBCB'), fade('gold', '#F0CC70', '#D9A233'), fade('sand', '#FBF3E8', '#F0DCC5')].join('')}</defs>`);
  // A quarter circle (or rainbow lines) in a tile, its centre in one of the four corners.
  const corner = (c, r, q) => [(c + q % 2) * S, (r + (q > 1 ? 1 : 0)) * S];
  const quarter = (c, r, q, fill, k = 1) => {
    const [x, y] = corner(c, r, q), dx = q % 2 ? -1 : 1, dy = q > 1 ? -1 : 1, R = S * k;
    s.raw(`<path d="M${x} ${y}h${dx * R}A${R} ${R} 0 0 ${dx * dy > 0 ? 1 : 0} ${x} ${y + dy * R}Z" fill="${fill}"/>`);
  };
  const lines = (c, r, q) => {
    const [x, y] = corner(c, r, q), dx = q % 2 ? -1 : 1, dy = q > 1 ? -1 : 1;
    for (const n of range(5)) { const R = S * (0.48 + n * 0.1); s.raw(`<path d="M${x + dx * R} ${y}A${R} ${R} 0 0 ${dx * dy > 0 ? 1 : 0} ${x} ${y + dy * R}" fill="none" stroke="#D8C4A0" stroke-width="2.5"/>`); }
  };
  const tile = (c, r, fill) => s.rect(c * S, r * S, S, S, fill);
  [
    [0, 0, 'blush', 0, 'lines', 'rose'], [1, 0, null, 2, 'navy'], [2, 0, 'sand', 1, 'lines', 'gold'], [3, 0, null, 0, 'sky'],
    [0, 1, 'navy', 3, '#FDFAF6'], [1, 1, null, 2, 'blush'], [2, 1, 'rose', 1, 'sand'], [3, 1, null, 2, 'lines', 'rose'],
    [0, 2, 'rose', 3, 'blush'], [1, 2, 'gold', 2, 'navy'], [2, 2, null, 0, 'rose'],
    [0, 3, null, 2, 'sky'], [1, 3, null, 0, 'lines', 'gold'],
    [0, 4, null, 2, 'lines', 'rose'],
  ].forEach(([c, r, bg, q, kind, inner]) => {
    const paint = (f) => (f.startsWith('#') ? f : `url(#${f})`);
    if (bg) tile(c, r, paint(bg));
    if (kind === 'lines') { lines(c, r, q); quarter(c, r, q, paint(inner), 0.4); } else quarter(c, r, q, paint(kind));
  });
  s.text(1340, 640, 'WELLBEING', 104, { font: 'Playfair Display', at: 'end', fill: NAVY });
  s.text(1340, 750, 'REFLECTION', 100, { font: 'Playfair Display', at: 'end', fill: '#CF7F8B' });
  s.text(1092, 822, 'JOURNAL', 32, { at: 'middle', gap: 14 });
  s.rule(845, 811, 950, 811, 2.5, '#D8C4A0'); s.rule(1230, 811, 1340, 811, 2.5, '#D8C4A0');
  s.text(1340, 930, 'Open the journal  →', 26, { at: 'end', weight: 600 });
  s.link(IDS[1], 'Open the journal', 1050, 890, 310, 64);
  return s;
}

function spread(id) {
  const s = sheet('#FFFDFB'), at = IDS.indexOf(id);
  s.raw(`<defs>${['#FBE6B8', '#D9E0F3', '#F9DCE0', '#D6EEEC'].map((c, i) => `<radialGradient id="glow${i}"><stop offset="0" stop-color="${c}" stop-opacity=".75"/><stop offset="1" stop-color="${c}" stop-opacity="0"/></radialGradient>`).join('')}</defs>`);
  [[930, 130, 240], [1340, 330, 260], [560, 860, 280], [60, 700, 220]].forEach(([x, y, r], i) => s.raw(`<circle cx="${x}" cy="${y}" r="${r}" fill="url(#glow${i})"/>`));
  // Torn paint strips along the edges.
  s.raw(`<path d="M860 0H1414V16L1100 14L850 18Z" fill="${GOLD}"/><path d="M1080 0H1414V12L1110 13Z" fill="${BLUSH}"/>
    <path d="M1414 60V440L1398 430L1402 200L1396 70Z" fill="${NAVY}"/><path d="M1414 430V560L1402 566L1398 428Z" fill="${SKY}"/>
    <path d="M0 560H12L16 720L10 780H0Z" fill="${TEAL}"/><path d="M0 800L14 792V800L0 809ZM0 826L14 818V824L0 833Z" fill="${GOLD}"/>
    <path d="M20 1000L30 986L390 984L360 1000Z" fill="${TEAL}"/><path d="M380 1000L410 984L1010 986L1000 1000Z" fill="${ROSE}"/><path d="M990 1000L1012 986L1100 984L1076 1000Z" fill="${GOLD}"/>`);
  for (const n of range(37)) {
    const y = n * 26 + 5;
    s.raw(`<circle cx="690" cy="${y}" r="4.5" fill="#D5D7DE"/><circle cx="724" cy="${y}" r="4.5" fill="#D5D7DE"/><path d="M690 ${y}C694 ${y - 13} 720 ${y - 13} 724 ${y}" fill="none" stroke="#6E7487" stroke-width="3.4" stroke-linecap="round"/>`);
  }
  const turn = (to, label, x, arrow) => { s.text(x + 24, 973, arrow, 26, { at: 'middle', fill: '#7D8296' }); s.link(to, label, x, 944, 48, 38); };
  turn(IDS[at - 1], 'Page before', 28, '←');
  turn(IDS[at + 1] ?? 'cover', at + 1 < IDS.length ? 'Next page' : 'Back to the cover', 1338, '→');
  return s;
}

const SPOTS = [[52, 56], [52, 520], [752, 56], [752, 520]];
function reflect(n) {
  const s = spread(`reflect-${two(n)}`);
  PROMPTS[n - 1].forEach((prompt, i) => {
    const [x, y] = SPOTS[i];
    s.text(x, y, prompt, 25, { weight: 600 });
    s.ruled(`answer-${i + 1}`, prompt, x, y + 12, 612, 11, 37);
  });
  return s;
}
function free(n) {
  const s = spread(`free-${two(n)}`);
  [52, 752].forEach((x, i) => {
    const side = i ? 'Right' : 'Left';
    s.write(`title-${i + 1}`, `${side} page: title`, x, 66, 612);
    s.ruled(`writing-${i + 1}`, `${side} page: writing`, x, 82, 612, 23, 37);
  });
  return s;
}

await writeBook({
  folder: 'reflection', nav: [], ink: INK, mark: MARK, preview: process.argv[2],
  info: { id: 'reflection', name: 'Wellbeing Reflection Journal', category: 'Well-Being', apps: ['discipline360', 'mydiary', 'planning360'] },
  plan: [
    ['cover', 'Wellbeing Reflection Journal', cover],
    ...range(PROMPTS.length).map((n) => [`reflect-${two(n)}`, `Reflection ${n}`, () => reflect(n)]),
    ...range(FREE).map((n) => [`free-${two(n)}`, `Free page ${n}`, () => free(n), 'free']),
  ],
});
