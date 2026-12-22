// Draws the undated daily reflection journal: planner/books/daily-reflection/.
//
// Usage: node tools/build_daily_reflection_book.mjs [preview folder]
// Needs the same packages as build_planner_pages.mjs.
import { range, Sheet, two, writeBook } from './planner_sheet.mjs';

const INK = '#3A2F5B', LINE = '#A9A3B8', MARK = '#D0688A';
const LILAC = '#E4DAF3', MINT = '#DDEFD9', PINK = '#F4B6C6', GOLD = '#F5CC55', VIOLET = '#B79AE0';
const EDGES = ['#E3A5B4', '#8CC3A6', '#A892D6', '#D9BE6E', '#D7A183'];
const WEEKS = 4;
const PARTS = [['morning', 'Morning intentions'], ['today', "Today's reflection"], ['gratitude', 'Gratitude'], ['mood', 'Mood check'], ['tomorrow', 'Plan for tomorrow']];
const PAGES = range(WEEKS).flatMap((w) => [
  ...range(7).flatMap((d) => { const n = (w - 1) * 7 + d; return PARTS.map(([part, t]) => [`day-${two(n)}-${part}`, `Day ${n}: ${t}`, part]); }),
  [`week-${w}`, `Week ${w}: looking back`, 'week'],
]);
const IDS = ['cover', 'index', ...PAGES.map(([id]) => id)];

const sheet = () => new Sheet({ font: 'Patrick Hand', bg: '#FFFDFC', ink: INK, line: LINE, mark: MARK });
const shape = (s, d, x, y, k, fill, turn = 0) => s.raw(`<path transform="translate(${x} ${y}) rotate(${turn}) scale(${k})" d="${d}" fill="${fill}" stroke="${INK}" stroke-width="${3.4 / k}" stroke-linejoin="round"/>`);
const HEART = 'M0 13C-6 7 -14 3 -13 -4C-12 -12 -3 -12 0 -5C3 -12 12 -12 13 -4C14 3 6 7 0 13Z';
const STAR = 'M0 -14L4 -5L14 -4L6 3L9 13L0 8L-9 13L-6 3L-14 -4L-4 -5Z';
const SPARK = 'M0 -14Q2 -2 11 0Q2 2 0 14Q-2 2 -11 0Q-2 -2 0 -14Z';

function footer(s, id) {
  const at = IDS.indexOf(id);
  const go = (to, label, x, w, t) => { s.text(x + w / 2, 1384, t, 26, { at: 'middle', fill: '#7B7192' }); s.link(to, label, x, 1352, w, 46); };
  go(IDS[at - 1], 'Page before', 50, 70, '←');
  go('index', 'All days', 420, 160, 'All days');
  go(IDS[at + 1] ?? 'cover', at + 1 < IDS.length ? 'Next page' : 'Back to the cover', 880, 70, '→');
}
function page(id, title, dateLabel = 'Date') {
  const s = sheet();
  shape(s, STAR, 128, 78, 2.3, GOLD, -10); shape(s, SPARK, 76, 132, 1.5, VIOLET);
  shape(s, SPARK, 848, 66, 1.6, VIOLET); shape(s, HEART, 896, 104, 1.8, PINK, 8); shape(s, SPARK, 944, 142, 1.3, GOLD);
  s.rect(230, 40, 540, 88, LILAC, 'none', 22);
  s.text(500, 103, title, 58, { at: 'middle' });
  s.rect(270, 148, 460, 52, '#fff', LINE, 10, 2.5);
  s.text(286, 184, `${dateLabel}:`, 28);
  const x = dateLabel === 'Date' ? 356 : 386;
  s.field('date', 'date', dateLabel, x, 156, 718 - x, 36);
  footer(s, id);
  return s;
}
// Boxes down the page: [id, question, lines, kind]. Kinds: numbered lines, or a heart to tick on each line.
function boxes(s, list, y = 222) {
  list.forEach(([id, q, n, kind], i) => {
    const h = 58 + n * 46 + 12;
    s.rect(50, y, 900, h, '#fff', EDGES[i % EDGES.length], 14, 3);
    s.text(74, y + 42, q, 32);
    if (!kind) s.ruled(id, q, 74, y + 52, 852, n, 46);
    else for (const k of range(n)) {
      const line = y + 52 + k * 46;
      if (kind === 'numbers') { s.raw(`<circle cx="93" cy="${line - 21}" r="17" fill="none" stroke="${LINE}" stroke-width="2.4"/>`); s.text(93, line - 13, k, 23, { at: 'middle' }); } else {
        s.raw(`<path transform="translate(93 ${line - 21}) scale(1.25)" d="${HEART}" fill="none" stroke="${LINE}" stroke-width="2"/>`);
        s.field('tick', `${id}-${k}-heart`, `${q} ${k}: heart`, 74, line - 41, 38, 38);
      }
      s.write(`${id}-${k}`, `${q} ${k}`, 124, line, 802);
    }
    y += h + 16;
  });
}
const DRAW = {
  morning(s) { boxes(s, [['focus', 'Today I want to focus on…', 3], ['priority', 'My three priorities', 3, 'numbers'], ['kind', 'One kind thing I will do', 3], ['forward', 'I am looking forward to…', 3], ['words', 'Words to carry with me', 2]]); },
  today(s) { boxes(s, [['well', 'What went well?', 3], ['hard', 'What was hard?', 3], ['learned', 'What did I learn?', 3], ['care', 'How did I look after myself?', 3], ['best', 'The best part of today', 2]]); },
  gratitude(s) { boxes(s, [['thanks', 'I am grateful for…', 22, 'hearts']]); },
  mood(s) {
    s.text(500, 250, 'How do I feel right now?', 34, { at: 'middle' });
    for (const i of range(5)) s.raw(`<circle cx="${140 + (i - 1) * 180}" cy="324" r="50" fill="${['#FBE08A', '#D9ECC9', '#D7E6F5', '#E4DAF3', '#F8C9C0'][i - 1]}"/>`);
    s.faces('mood', 88, 272, 180, 104);
    boxes(s, [['why', 'What is behind this feeling?', 9], ['help', 'What would help me feel better?', 8]], 398);
  },
  tomorrow(s) { boxes(s, [['priority', 'My priorities for tomorrow', 3, 'numbers'], ['intention', 'One intention', 3], ['excited', 'What I am excited about', 4], ['reminder', 'A reminder for myself', 4]]); },
  week(s) { boxes(s, [['well', 'What went well this week?', 3], ['hard', 'What challenged me most?', 3], ['learned', 'What did I learn about myself?', 3], ['proud', 'What am I proud of?', 3], ['better', 'What will I do better next week?', 2]]); },
};

function cover() {
  const s = sheet();
  s.rect(60, 60, 880, 1294, 'none', INK, 26, 4);
  const rays = (x, y, r, color, angles = [200, 230, 310, 340]) => { for (const a of angles) { const t = a * Math.PI / 180, p = (k) => `${(x + r * k * Math.cos(t)).toFixed(1)} ${(y + r * k * Math.sin(t)).toFixed(1)}`; s.raw(`<path d="M${p(1)}L${p(1.35)}" stroke="${color}" stroke-width="8" stroke-linecap="round"/>`); } };
  shape(s, HEART, 500, 430, 3, PINK); rays(500, 430, 66, INK);
  s.rect(330, 510, 340, 130, LILAC, 'none', 34); s.text(500, 606, 'Daily', 98, { at: 'middle' });
  s.rect(140, 660, 720, 130, MINT, 'none', 34); s.text(500, 754, 'Reflection Journal', 92, { at: 'middle' });
  shape(s, HEART, 500, 930, 5, PINK); rays(500, 930, 104, INK); rays(500, 930, 100, GOLD, [185, 215, 325, 355]);
  shape(s, STAR, 170, 190, 2.6, GOLD, -12); shape(s, SPARK, 238, 250, 1.7, VIOLET); shape(s, SPARK, 830, 1180, 2.2, VIOLET); shape(s, STAR, 770, 1250, 2, GOLD, 10);
  s.text(500, 1200, 'Open the journal  →', 36, { at: 'middle' });
  s.link('index', 'Open the journal', 330, 1150, 340, 80);
  return s;
}
function index() {
  const s = sheet();
  shape(s, STAR, 128, 78, 2.3, GOLD, -10); shape(s, HEART, 880, 88, 2, PINK, 8);
  s.rect(230, 40, 540, 88, LILAC, 'none', 22); s.text(500, 103, 'All days', 58, { at: 'middle' });
  for (const w of range(WEEKS)) {
    const y = 170 + (w - 1) * 290;
    s.rect(50, y, 900, 270, '#fff', EDGES[w - 1], 14, 3);
    s.text(76, y + 46, `Week ${w}`, 36);
    for (const d of range(7)) {
      const n = (w - 1) * 7 + d, x = 76 + (d - 1) * 123;
      s.rect(x, y + 66, 110, 100, [LILAC, MINT, '#FBE9DF'][d % 3], 'none', 14);
      s.text(x + 55, y + 104, 'Day', 24, { at: 'middle' }); s.text(x + 55, y + 148, n, 42, { at: 'middle' });
      s.link(`day-${two(n)}-morning`, `Day ${n}`, x, y + 66, 110, 100);
    }
    s.bar(76, y + 184, 848, 62, 'Looking back on the week', '#FBF1CF', { size: 30, weight: 400, r: 14 });
    s.link(`week-${w}`, `Week ${w}: looking back`, 76, y + 184, 848, 62);
  }
  s.text(85, 1384, '←', 26, { at: 'middle', fill: '#7B7192' }); s.link('cover', 'Cover', 50, 1352, 70, 46);
  return s;
}

await writeBook({
  folder: 'daily-reflection', nav: [], ink: INK, mark: MARK, preview: process.argv[2],
  info: { id: 'daily-reflection', name: 'Daily Reflection Journal', category: 'Diary & Journaling', apps: ['discipline360', 'mydiary', 'planning360'] },
  plan: [
    ['cover', 'Daily Reflection Journal', cover], ['index', 'All days', index],
    ...PAGES.map(([id, title, part]) => [id, title, () => {
      const s = page(id, part === 'week' ? 'Looking back' : PARTS.find(([p]) => p === part)[1], part === 'week' ? 'Week of' : 'Date');
      DRAW[part](s);
      return s;
    }, part]),
  ],
});
