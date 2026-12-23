// Draws the undated end-of-day question journal: planner/books/evening/.
//
// Usage: node tools/build_evening_book.mjs [preview folder]
// Needs the same packages as build_planner_pages.mjs.
import { range, Sheet, two, writeBook } from './planner_sheet.mjs';

const INK = '#2B2833', LINE = '#BDB9C4', MARK = '#B4607F', SOFT = '#7A7585', PALE = '#F3F0F6';
const EVENINGS = 30;
// [name in the list, the question on the page, one or two lines]
const QUESTIONS = [
  ['How today felt', 'How do I feel about today?'],
  ['Three thank yous', 'Which three people, places or moments', 'am I thankful for today?'],
  ['Someone I valued', 'Who did I value today, and why?'],
  ['What made me happy', 'What made me happy today?'],
  ['What I got done', 'What did I get done today?'],
  ['Proud of myself', 'What am I proud of myself for today?'],
  ['Celebrating it', 'How can I notice and celebrate', 'that in myself?'],
  ['What I would change', 'What would I do differently', 'if I could?'],
  ['What I learned', 'What did I learn today?'],
  ['Intention for tomorrow', 'What intention do I want', 'to carry into tomorrow?'],
  ['Goal for tomorrow', 'What is my goal for tomorrow?'],
  ['What bothered me', 'What bothered me today?'],
  ['My future self', 'What would the person I am becoming', 'do about it?'],
  ['Making peace', 'How can I make peace with it?'],
  ['How peace would feel', 'How would it feel to accept it?'],
  ['To remember', 'What must I remember for tomorrow?', 'Things to do, places to go, people to call'],
  ['So I can rest', 'How will I remind myself,', 'so I can sleep without worrying?'],
  ['Letting it all out', 'What is weighing on my mind or body?', 'I write it all down and let it go'],
];
const list = (n) => `evening-${two(n)}`, ask = (n, q) => `${list(n)}-${two(q)}`;
const PAGES = range(EVENINGS).flatMap((n) => [
  [list(n), `Evening ${n}`, () => evening(n), 'evening'],
  ...QUESTIONS.map(([name], i) => [ask(n, i + 1), `Evening ${n}: ${name}`, () => question(n, i + 1), `question-${two(i + 1)}`]),
]);
const IDS = ['cover', 'index', ...PAGES.map(([id]) => id)];

const sheet = () => new Sheet({ font: 'Playfair Display', bg: '#FFFEFD', ink: INK, line: LINE, mark: MARK });
const italic = (s, x, y, t, size, at = 'middle', fill = INK) => s.text(x, y, t, size, { style: 'italic', at, fill });
const moon = (s, x, y, k) => s.raw(`<path transform="translate(${x} ${y}) scale(${k})" d="M6 -20A20 20 0 1 0 20 8A16 16 0 0 1 6 -20Z" fill="none" stroke="${INK}" stroke-width="${2.6 / k}" stroke-linejoin="round"/>`);
const star = (s, x, y, k) => s.raw(`<path transform="translate(${x} ${y}) scale(${k})" d="M0 -10Q1.5 -1.5 10 0Q1.5 1.5 0 10Q-1.5 1.5 -10 0Q-1.5 -1.5 0 -10Z" fill="${INK}"/>`);

function footer(s, id, up, label) {
  const at = IDS.indexOf(id);
  const go = (to, name, x, w, t) => { italic(s, x + w / 2, 1384, t, 26, 'middle', SOFT); s.link(to, name, x, 1350, w, 50); };
  go(IDS[at - 1], 'Page before', 70, 80, '←');
  go(up, label, 380, 240, label);
  go(IDS[at + 1] ?? 'cover', at + 1 < IDS.length ? 'Next page' : 'Back to the cover', 850, 80, '→');
}
function cover() {
  const s = sheet();
  moon(s, 500, 230, 2.6); star(s, 590, 180, 1.5); star(s, 420, 160, 1); star(s, 604, 282, 0.8);
  italic(s, 500, 430, 'Questions for the', 62);
  s.text(500, 590, 'End of the Day', 150, { font: 'Great Vibes', at: 'middle' });
  italic(s, 500, 680, 'thirty quiet evenings with myself', 34, 'middle', SOFT);
  italic(s, 500, 950, 'This journal belongs to…', 36);
  s.write('name', 'This journal belongs to', 200, 1050, 600);
  s.rect(330, 1190, 340, 76, 'none', INK, 38, 2.5); italic(s, 500, 1239, 'Open the journal', 32);
  s.link('index', 'Open the journal', 330, 1190, 340, 76);
  return s;
}
function index() {
  const s = sheet();
  moon(s, 500, 82, 1.2); star(s, 548, 58, 0.8);
  s.text(500, 200, 'My evenings', 92, { font: 'Great Vibes', at: 'middle' });
  s.rule(80, 240, 920, 240, 3, INK);
  for (const n of range(EVENINGS)) {
    const x = 80 + ((n - 1) % 5) * 172, y = 280 + Math.floor((n - 1) / 5) * 172;
    s.rect(x, y, 152, 152, PALE, 'none', 18);
    italic(s, x + 76, y + 50, 'Evening', 26, 'middle', SOFT); s.text(x + 76, y + 112, n, 52, { at: 'middle' });
    s.link(list(n), `Evening ${n}`, x, y, 152, 152);
  }
  s.rule(80, 1330, 920, 1330, 3, INK);
  italic(s, 110, 1384, '←', 26, 'middle', SOFT); s.link('cover', 'Cover', 70, 1350, 80, 50);
  return s;
}
function evening(n) {
  const s = sheet();
  moon(s, 890, 92, 1.2); star(s, 846, 66, 0.8);
  s.text(80, 130, 'Tonight', 92, { font: 'Great Vibes' });
  s.write('evening', 'Evening', 400, 122, 360);
  s.values = { evening: `Evening ${n}` };
  italic(s, 80, 196, 'Tap a question to answer it, then tick it off', 28, 'start', SOFT);
  s.rule(80, 226, 920, 226, 3, INK);
  QUESTIONS.forEach(([name], i) => {
    const y = 240 + i * 60;
    s.tick(`done-${i + 1}`, `${name}: done`, 84, y + 11, 38, { round: true });
    s.text(150, y + 41, name, 31);
    italic(s, 900, y + 41, '→', 28, 'end', SOFT);
    s.link(ask(n, i + 1), name, 140, y + 2, 780, 56);
    s.rule(80, y + 60, 920, y + 60, 1.5);
  });
  footer(s, list(n), 'index', 'All evenings');
  return s;
}
function question(n, q) {
  const s = sheet(), [, ...lines] = QUESTIONS[q - 1];
  lines.forEach((t, i) => italic(s, 500, (lines.length > 1 ? 82 : 106) + i * 52, t, 40));
  italic(s, 590, 200, 'Date:', 30, 'end');
  s.write('date', 'Date', 604, 204, 316, 'date');
  s.rule(80, 226, 920, 226, 3, INK);
  s.ruled('answer', lines.join(' '), 80, 230, 840, 23, 47);
  s.rule(80, 1330, 920, 1330, 3, INK);
  footer(s, ask(n, q), list(n), "Tonight's list");
  return s;
}

await writeBook({
  folder: 'evening', nav: [], ink: INK, mark: MARK, preview: process.argv[2],
  info: { id: 'evening', name: 'Questions for the End of the Day', category: 'Diary & Journaling', apps: ['discipline360', 'mydiary', 'planning360'] },
  plan: [['cover', 'Questions for the End of the Day', cover], ['index', 'My evenings', index], ...PAGES],
});
