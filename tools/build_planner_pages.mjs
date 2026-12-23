// Draws the designed planner pages: planner/pages/<id>.webp + planner/pages.json.
//
// Usage: node tools/build_planner_pages.mjs [preview folder]
// Needs playwright, and these OFL fonts installed where node can find them:
//   npm i --no-save playwright @fontsource/{poppins,patrick-hand,oswald,nunito,playfair-display,great-vibes}
// The preview folder gets each page filled in from its own fields, to check them by eye.
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { Page, THEMES, toBlocks } from './studio.mjs';
import { PAGES as PREMIUM } from './studio_pages.mjs';
import { MORE } from './studio_pages_more.mjs';
import { check, DAYS, filled, GOLD, H, LONG, LOVE, openStudio, range, ROOT, rounded, saveFonts, SCALE, sha256, Sheet, two, W, WATER } from './planner_sheet.mjs';

const ALL = ['discipline360', 'mydiary', 'planning360'];
// A leafy stem growing up from (x, y).
const sprig = (s, x, y, turn, k, color) => s.raw(`<g transform="translate(${x} ${y}) rotate(${turn}) scale(${k})" fill="${color}"><path d="M0 0V-88" stroke="${color}" stroke-width="3" fill="none"/>${[10, 32, 54].map((d) => `<path d="M0 ${-d}q-10 -26 -30 -28q2 24 30 28q10 -26 30 -28q-2 24 -30 28"/>`).join('')}<path d="M0 -76q-14 -20 0 -38q14 18 0 38"/></g>`);
const flower = (s, x, y, k, color, petals = 12, petal = 'M0 0C-17 -26 -14 -52 0 -60C14 -52 17 -26 0 0Z') => s.raw(`<g transform="translate(${x} ${y}) scale(${k})">${range(petals).map((i) => `<path d="${petal}" fill="${color}" stroke="#fff" stroke-width="1.5" transform="rotate(${i * 360 / petals})"/>`).join('')}<circle r="15" fill="#3D3A44"/>${range(8).map((i) => `<circle cx="${(9 * Math.cos(i * Math.PI / 4)).toFixed(1)}" cy="${(9 * Math.sin(i * Math.PI / 4)).toFixed(1)}" r="1.8" fill="#F4C79B"/>`).join('')}</g>`);
// A water drop in a 42-unit box.
const drop = (s, x, y, k = 1) => s.raw(`<path transform="translate(${x} ${y}) scale(${k})" d="M21 3C27 14 34 19 34 27a13 13 0 0 1 -26 0C8 19 15 14 21 3Z" fill="#fff" stroke="#6F94B8" stroke-width="2"/>`);
// Pick the day of the week from seven circles.
const weekdays = (s, x, y, step, size) => DAYS.forEach((d, i) => {
  s.tick(`weekday-${i + 1}`, d, x + i * step, y, size, { round: true, type: 'pick', group: 'weekday', value: i + 1, fill: '#fff' });
  s.text(x + i * step + size / 2, y + size * 0.67, d[0], size * 0.47, { at: 'middle' });
});

const nums = (n) => range(n).map(String);
// One written line on a dashed rule at y.
const dashed = (s, id, label, x, y, w) => {
  s.raw(`<path d="M${x} ${y}H${x + w}" stroke="${s.line}" stroke-width="2" stroke-dasharray="7 5"/>`);
  s.field('text', id, label, x, y - 38, w, 37);
};

const PAGES = [
  {
    id: 'adhd-habit-tracker', name: 'ADHD Habit Tracker', category: 'Health & Wellness', apps: ALL,
    blurb: 'Small habits, energy, and a plan for missed days',
    draw() {
      const s = new Sheet({ font: 'Nunito', ink: '#2F3E46', line: '#8FA39B', mark: '#4F9D7C' });
      const green = '#CBE5D6';
      s.text(500, 118, 'ADHD HABIT TRACKER', 74, { font: 'Poppins', weight: 700, at: 'middle' });
      s.labelled('date', 'Date', 60, 130, 185, 940, { type: 'date' });
      s.labelled('focus', 'Focus of the week', 60, 278, 235, 940);
      s.labelled('priority', "Today's priority", 60, 250, 285, 940);
      s.rect(60, 315, 880, 62, green, 'none', 10);
      s.text(210, 355, 'Tiny habit', 26, { weight: 700, at: 'middle' });
      s.text(456, 355, 'Goal', 26, { weight: 700, at: 'middle' });
      DAYS.forEach((d, i) => s.text(577 + i * 57, 355, d[0], 26, { weight: 700, at: 'middle' }));
      for (const r of range(9)) {
        const y = 375 + r * 50;
        s.write(`habit-${r}`, `Habit ${r}`, 60, y, 310);
        s.write(`goal-${r}`, `Goal ${r}`, 386, y, 145);
        DAYS.forEach((d, i) => s.tick(`habit-${r}-${d.toLowerCase()}`, `Habit ${r}, ${d}`, 559 + i * 57, y - 34, 36));
      }
      s.bar(60, 860, 880, 48, 'Mood & Energy Check', green, { size: 26, weight: 700, r: 10 });
      s.text(60, 966, 'Mood:', 25, { weight: 700 });
      s.faces('mood', 150, 930);
      s.text(60, 1038, 'Energy:', 25, { weight: 700 });
      ['Low', 'Medium', 'High'].forEach((e, i) => {
        const x = [160, 270, 425][i];
        s.tick(`energy-${i + 1}`, `Energy: ${e}`, x, 1011, 36, { type: 'pick', group: 'energy', value: i + 1 });
        s.text(x + 46, 1038, e, 24);
      });
      s.text(60, 1110, 'Focus:', 25, { weight: 700 });
      s.stars('focus-level', 'Focus level', 150, 1074);
      s.text(760, 958, 'Wins this week', 26, { weight: 700, at: 'middle' });
      s.ruled('wins', 'Wins this week', 580, 968, 360, 4, 40);
      s.bar(60, 1158, 880, 48, 'If I miss a day, I will…', green, { size: 26, weight: 700, r: 10 });
      for (const i of range(4)) {
        const x = i % 2 ? 60 : 510, y = i < 3 ? 1258 : 1310;
        s.tick(`miss-${i}-done`, `Backup plan ${i} done`, x, y - 34, 36);
        s.write(`miss-${i}`, `Backup plan ${i}`, x + 50, y, 380);
      }
      s.labelled('reward', 'Weekly reward', 60, 240, 1368, 940);
      return s;
    },
    blocks: [
      ['h', 'Focus of the week'], ['t'], ['h', "Today's priority"], ['c'],
      ['tick', 'Tiny habits', 'Habit', ['1', '2', '3', '4', '5', '6', '7', '8', '9'], ['M', 'T', 'W', 'Th', 'F', 'Sa', 'Su']],
      ['tick', 'Mood', '', ['Today'], ['😄', '🙂', '😐', '😔', '😣']],
      ['tick', 'Energy', '', ['Today'], ['Low', 'Medium', 'High']],
      ['h', 'Wins this week'], ['t'], ['h', 'If I miss a day, I will…'], ['c'], ['c'], ['h', 'Weekly reward'], ['t'],
    ],
  },
  {
    id: 'goal-staircase', name: 'Goal Staircase', category: 'Planning & Organization', apps: ALL,
    blurb: 'Five goals and five steps up to them',
    draw() {
      const s = new Sheet({ font: 'Patrick Hand', bg: '#33476B', ink: '#33415C', line: '#7D89A3', mark: '#E08A4F' });
      s.rect(32, 32, 936, 1350, '#fff', 'none', 6);
      s.target(118, 128, 44, '#7D89A3');
      s.target(842, 128, 44, '#7D89A3');
      s.text(490, 154, 'GOALS TRACKER', 82, { font: 'Oswald', weight: 700, at: 'middle' });
      s.labelled('month', 'Month', 620, 700, 236, 930, { size: 30, weight: 400 });
      s.bar(70, 262, 480, 54, 'My Top Five Goals', '#CFE3D4', { size: 30, weight: 400, stroke: s.line });
      s.bar(580, 262, 350, 54, 'To-Do List', '#F7D9C0', { size: 30, weight: 400, stroke: s.line });
      for (const i of range(5)) {
        const y = 316 + (i - 1) * 54;
        s.rect(70, y, 480, 54, 'none', s.line); s.rule(130, y, 130, y + 54);
        s.text(100, y + 37, i, 30, { at: 'middle' });
        s.field('text', `goal-${i}`, `Goal ${i}`, 140, y + 8, 402, 40);
        s.rect(580, y, 350, 54, 'none', s.line);
        s.tick(`todo-${i}-done`, `To-do ${i} done`, 589, y + 9, 36);
        s.field('text', `todo-${i}`, `To-do ${i}`, 637, y + 8, 286, 40);
      }
      s.bar(70, 622, 200, 54, 'Action Plan', '#F6D3DA', { size: 30, weight: 400, stroke: s.line });
      let path = '';
      for (const i of range(5)) {
        const x = 70 + (i - 1) * 172, y = 1000 - (i - 1) * 78;
        path += `${i === 1 ? 'M' : 'L'}${x} ${y}H${x + 172}`;
        s.text(x + 86, y - 14, `STEP ${i}`, 29, { at: 'middle' });
        s.ruled(`step-${i}`, `Step ${i}`, x + 8, y + 8, 156, 6 + (i - 1) * 2, 39);
      }
      s.raw(`<path d="${path}" fill="none" stroke="${s.ink}" stroke-width="3.5"/>`);
      s.bar(70, 1290, 172, 58, 'Rewards', '#BBD6E8', { size: 30, weight: 400, stroke: s.line });
      for (const i of range(4)) {
        const x = 70 + i * 172;
        s.rect(x, 1290, 172, 58, 'none', s.line);
        s.text(x + 10, 1328, i, 26);
        s.field('text', `reward-${i}`, `Reward ${i}`, x + 30, 1300, 136, 40);
      }
      return s;
    },
    blocks: [
      ['text', 'My top five goals', '#', ['1', '2', '3', '4', '5'], ['Goal']],
      ['h', 'To-do list'], ['c'], ['c'], ['c'], ['c'], ['c'],
      ['text', 'Action plan', 'Step', ['Step 1', 'Step 2', 'Step 3', 'Step 4', 'Step 5'], ['What I will do', 'Reward']],
    ],
  },
  {
    id: 'entrepreneur-goal', name: 'Entrepreneur Goal Tracker', category: 'Planning & Organization', apps: ['discipline360', 'planning360'],
    blurb: 'One business goal, its action plan and how far you got',
    draw() {
      const s = new Sheet({ font: 'Poppins', ink: '#2B2D33', line: '#B4B7BF', mark: '#F0A93B' });
      const h = (x, y, t) => s.text(x, y, t, 27, { weight: 600 });
      s.text(60, 100, 'ENTREPRENEUR', 44, { gap: 1 });
      s.text(60, 158, 'GOAL TRACKER', 62, { weight: 700 });
      s.target(575, 128, 30, '#F0A93B');
      s.labelled('year', 'Year', 700, 775, 156, 940);
      s.rect(60, 190, 425, 190, 'none', s.line, 8); h(78, 226, 'GOAL'); s.area('goal', 'Goal', 78, 236, 390, 136);
      h(515, 216, 'DATES');
      [['start', 'Start'], ['deadline', 'Deadline'], ['actual', 'Finished']].forEach(([id, l], i) => {
        const y = 272 + i * 52;
        s.text(515, y - 10, `${l}:`, 23);
        s.rule(515, y, 940);
        s.field('date', id, l, 645, y - 38, 295, 36);
      });
      [['why', 'WHY IT MATTERS', 60], ['reward', 'REWARD', 515]].forEach(([id, l, x]) => {
        h(x, 426, l); s.rect(x, 440, 425, 150, 'none', s.line, 8); s.area(id, l, x + 14, 450, 397, 130);
      });
      h(60, 640, 'ACTION PLAN');
      s.text(668, 640, 'Due', 23, { at: 'middle' }); s.text(850, 640, 'Completed', 23, { at: 'middle' });
      s.rule(60, 654, 940); s.rule(760, 654, 760, 1094);
      for (const i of range(10)) {
        const y = 654 + i * 44;
        s.rule(60, y, 940);
        s.tick(`action-${i}-done`, `Action ${i} done`, 62, y - 34, 24, { round: true });
        s.field('text', `action-${i}`, `Action ${i}`, 100, y - 39, 465, 36);
        s.field('date', `action-${i}-due`, `Action ${i} due`, 580, y - 39, 172, 36);
        s.field('date', `action-${i}-completed`, `Action ${i} completed`, 770, y - 39, 170, 36);
      }
      h(60, 1144, 'ACHIEVEMENT RATE');
      for (const i of range(5)) {
        const x = 60 + (i - 1) * 176;
        s.rect(x, 1158, 176, 46, 'none', s.line);
        s.text(x + 88, 1190, `${i * 20}%`, 23, { at: 'middle' });
        s.field('rate', `rate-${i}`, `Achieved ${i * 20}%`, x, 1158, 176, 46, { group: 'rate', value: i });
      }
      h(60, 1250, 'REVIEW'); s.ruled('review', 'Review', 60, 1254, 425, 3, 38);
      h(515, 1250, 'NOTES'); s.ruled('notes', 'Notes', 515, 1254, 425, 3, 38);
      return s;
    },
    blocks: [
      ['h', 'Goal'], ['t'], ['text', 'Dates', '', ['Start', 'Deadline', 'Finished'], ['Date']],
      ['h', 'Why it matters'], ['t'], ['h', 'Reward'], ['t'],
      ['text', 'Action plan', '#', ['1', '2', '3', '4', '5', '6', '7', '8', '9', '10'], ['Action', 'Due', 'Completed']],
      ['tick', 'Achievement rate', '', ['Reached'], ['20%', '40%', '60%', '80%', '100%']],
      ['h', 'Review'], ['t'], ['h', 'Notes'], ['t'],
    ],
  },
  {
    id: 'discipline-30', name: '30-Day Discipline Challenge', category: 'Well-Being', apps: ['discipline360', 'planning360'],
    blurb: 'One rule, thirty days, no zero days',
    draw() {
      const s = new Sheet({ font: 'Oswald', bg: '#15171C', ink: '#F4F1EA', line: '#5A5F6B', mark: '#FF7A2F' });
      const orange = '#FF7A2F', h = (x, y, t) => s.text(x, y, t, 28, { weight: 600, fill: orange, gap: 1 });
      s.text(60, 190, '30', 176, { weight: 700, fill: orange });
      s.text(262, 116, 'DAY DISCIPLINE', 76, { weight: 700 });
      s.text(262, 190, 'CHALLENGE', 76, { weight: 700 });
      s.rect(60, 222, 880, 6, orange);
      s.labelled('start', 'START', 60, 145, 290, 470, { type: 'date' });
      s.labelled('finish', 'FINISH', 520, 612, 290, 940, { type: 'date' });
      h(60, 346, 'MY ONE RULE'); s.ruled('rule', 'My one rule', 60, 350, 880, 2, 44);
      h(60, 490, 'WHY I WILL NOT QUIT'); s.ruled('why', 'Why I will not quit', 60, 494, 880, 2, 44);
      for (const d of range(30)) {
        const x = 60 + ((d - 1) % 6) * 149, y = 620 + Math.floor((d - 1) / 6) * 98, big = [7, 14, 21, 30].includes(d);
        s.rect(x, y, 135, 84, big ? '#3A2419' : '#20232B', big ? orange : s.line, 10);
        s.text(x + 14, y + 53, d, 32, { weight: 600, fill: big ? orange : s.ink });
        s.tick(`day-${d}`, `Day ${d}`, x + 82, y + 22, 40);
      }
      h(60, 1150, 'MILESTONE REWARDS');
      [7, 14, 21, 30].forEach((d, i) => s.labelled(`reward-${d}`, `DAY ${d}`, i % 2 ? 520 : 60, i % 2 ? 620 : 160, i < 2 ? 1200 : 1250, i % 2 ? 940 : 470));
      h(60, 1306, 'IF I SLIP, I RESTART BY'); s.ruled('slip', 'If I slip, I restart by', 60, 1310, 880, 1, 46);
      return s;
    },
    blocks: [
      ['h', 'My one rule'], ['t'], ['h', 'Why I will not quit'], ['t'],
      ['tick', 'Thirty days', 'Days', ['1–6', '7–12', '13–18', '19–24', '25–30'], ['1', '2', '3', '4', '5', '6']],
      ['text', 'Milestone rewards', 'Day', ['7', '14', '21', '30'], ['Reward']], ['h', 'If I slip, I restart by'], ['t'],
    ],
  },
  {
    id: 'discipline-scorecard', name: 'Daily Discipline Scorecard', category: 'Well-Being', apps: ['discipline360', 'planning360'],
    blurb: 'Non-negotiables, focus blocks and an honest score',
    draw() {
      const s = new Sheet({ font: 'Poppins', bg: '#FAF8F4', ink: '#1F2933', line: '#A9AFB6', mark: '#C8372D' });
      const bar = (x, y, w, t) => s.bar(x, y, w, 46, t, '#1F2933', { fill: '#fff', size: 23, r: 6 });
      s.rect(0, 0, W, 24, '#C8372D');
      s.text(60, 112, 'DAILY DISCIPLINE', 60, { weight: 700 });
      s.text(60, 166, 'SCORECARD', 44, { fill: '#C8372D', weight: 600, gap: 8 });
      s.labelled('date', 'Date', 560, 635, 160, 940, { type: 'date' });
      bar(60, 200, 880, 'NON-NEGOTIABLES');
      s.text(500, 284, 'Do these before anything else', 21, { at: 'middle', fill: '#6B7580' });
      for (const i of range(6)) {
        const y = 290 + i * 50;
        s.tick(`must-${i}-done`, `Non-negotiable ${i} done`, 60, y - 36, 36);
        s.write(`must-${i}`, `Non-negotiable ${i}`, 112, y, 640);
        s.text(772, y - 6, 'by', 21); s.write(`must-${i}-time`, `Non-negotiable ${i} time`, 805, y, 135);
      }
      bar(60, 626, 520, 'FOCUS BLOCKS');
      s.text(400, 704, 'Start', 20, { at: 'middle' }); s.text(500, 704, 'Min', 20, { at: 'middle' });
      for (const i of range(4)) {
        const y = 708 + i * 48;
        s.write(`block-${i}`, `Focus block ${i}`, 60, y, 280);
        s.write(`block-${i}-start`, `Focus block ${i} start`, 354, y, 92);
        s.write(`block-${i}-min`, `Focus block ${i} minutes`, 460, y, 80);
        s.tick(`block-${i}-done`, `Focus block ${i} done`, 550, y - 32, 30);
      }
      bar(610, 626, 330, 'RESISTED TODAY');
      ['Phone scrolling', 'Junk food', 'Snooze button', 'Excuses'].forEach((t, i) => {
        s.tick(`resist-${i + 1}`, `Resisted: ${t}`, 616, 718 + i * 50, 34); s.text(666, 743 + i * 50, t, 23);
      });
      bar(60, 946, 880, 'MY DISCIPLINE SCORE');
      s.numbers('score', 'Score', 72, 1010, 10, 88.5, 60);
      bar(60, 1096, 425, 'WIN OF THE DAY'); s.ruled('win', 'Win of the day', 60, 1146, 425, 3, 42);
      bar(515, 1096, 425, 'LESSON OF THE DAY'); s.ruled('lesson', 'Lesson of the day', 515, 1146, 425, 3, 42);
      s.labelled('tomorrow', "Tomorrow's first move", 60, 355, 1346, 940);
      return s;
    },
    blocks: [
      ['h', 'Non-negotiables'], ['c'], ['c'], ['c'], ['c'], ['c'], ['c'],
      ['text', 'Focus blocks', '#', ['1', '2', '3', '4'], ['Task', 'Start', 'Minutes']],
      ['tick', 'Resisted today', '', ['Phone scrolling', 'Junk food', 'Snooze button', 'Excuses'], ['Yes']],
      ['tick', 'My discipline score', '', ['Score'], ['1', '2', '3', '4', '5', '6', '7', '8', '9', '10']],
      ['h', 'Win of the day'], ['t'], ['h', 'Lesson of the day'], ['t'], ['h', "Tomorrow's first move"], ['c'],
    ],
  },
  {
    id: 'urge-log', name: 'Urge & Trigger Log', category: 'Well-Being', apps: ['discipline360', 'mydiary'],
    blurb: 'Spot what sets you off and plan your answer',
    draw() {
      const s = new Sheet({ font: 'Nunito', bg: '#F5F8FB', ink: '#22354A', line: '#94A7BA', mark: '#2F7DB8' });
      const blue = '#CFE2F1';
      s.text(60, 122, 'Urge & Trigger Log', 68, { font: 'Poppins', weight: 700 });
      s.text(60, 166, 'An urge is a wave. Write it down and let it pass.', 25, { fill: '#5B7086' });
      s.labelled('week', 'Week of', 60, 170, 224, 470, { type: 'date' });
      s.labelled('habit', 'Habit I am breaking', 500, 735, 224, 940);
      s.rect(60, 254, 880, 56, blue, 'none', 10);
      [['When', 125], ['What set it off', 300], ['How strong', 530], ['What I did instead', 742], ['Beat it', 899]].forEach(([t, x]) =>
        s.text(x, 291, t, 21, { weight: 700, at: 'middle' }));
      for (const i of range(9)) {
        const y = 316 + (i - 1) * 74;
        s.rect(60, y, 880, 66, '#fff', s.line, 8, 1.5);
        s.field('text', `urge-${i}-when`, `Urge ${i}: when`, 68, y + 8, 114, 50);
        s.field('area', `urge-${i}-trigger`, `Urge ${i}: what set it off`, 194, y + 4, 212, 58);
        for (const x of [188, 412, 646, 858]) s.rule(x, y, x, y + 66, 1.5);
        s.numbers(`urge-${i}-strength`, `Urge ${i} strength`, 420, y + 14, 5, 44, 38);
        s.field('area', `urge-${i}-instead`, `Urge ${i}: what I did instead`, 652, y + 4, 200, 58);
        s.tick(`urge-${i}-beat`, `Urge ${i} beaten`, 881, y + 15, 36);
      }
      s.bar(60, 1000, 880, 48, 'My if-then plan', blue, { size: 25, weight: 700, r: 10 });
      for (const i of range(3)) {
        const y = 1056 + i * 48;
        s.text(60, y - 6, 'If', 24, { weight: 700 }); s.write(`if-${i}`, `If ${i}`, 90, y, 380);
        s.text(486, y - 6, 'then I will', 24, { weight: 700 }); s.write(`then-${i}`, `Then ${i}`, 610, y, 330);
      }
      s.text(60, 1262, 'Pattern I noticed', 25, { weight: 700 }); s.ruled('pattern', 'Pattern I noticed', 60, 1266, 425, 2, 44);
      s.text(515, 1262, 'Who I can call', 25, { weight: 700 }); s.ruled('call', 'Who I can call', 515, 1266, 425, 2, 44);
      return s;
    },
    blocks: [
      ['h', 'Habit I am breaking'], ['t'],
      ['text', 'Urges', '#', ['1', '2', '3', '4', '5', '6', '7'], ['When', 'What set it off', 'What I did instead']],
      ['tick', 'Beat it', '#', ['1', '2', '3', '4', '5', '6', '7'], ['Yes']],
      ['text', 'My if-then plan', '#', ['1', '2', '3'], ['If', 'Then I will']], ['h', 'Pattern I noticed'], ['t'], ['h', 'Who I can call'], ['t'],
    ],
  },
  {
    id: 'dear-diary', name: 'Dear Diary', category: 'Diary & Journaling', apps: ['mydiary', 'planning360'],
    blurb: 'A soft page for the story of your day',
    draw() {
      const s = new Sheet({ font: 'Patrick Hand', bg: '#F6E3E0', ink: '#5C3D46', line: '#D3B1B4', mark: '#D9798B' });
      s.rect(36, 36, 928, 1342, '#FFFCFA', '#D9A5A9', 26, 3);
      const flower = (x, y, k, c) => s.raw(`<g transform="translate(${x} ${y}) scale(${k})">${range(5).map((i) => `<ellipse cy="-17" rx="11" ry="17" fill="${c}" transform="rotate(${i * 72})"/>`).join('')}<circle r="8" fill="#F3C96B"/></g>`);
      const leaf = (x, y, a) => s.raw(`<path d="M0 0Q18 -18 44 0Q18 18 0 0Z" fill="#A9C3A0" transform="translate(${x} ${y}) rotate(${a})"/>`);
      leaf(118, 120, 15); leaf(98, 138, 80); flower(100, 112, 1.2, '#EBA8B1'); flower(152, 84, 0.7, '#F4CBB8');
      leaf(882, 120, 165); leaf(902, 138, 100); flower(900, 112, 1.2, '#EBA8B1'); flower(848, 84, 0.7, '#F4CBB8');
      s.text(500, 146, 'Dear Diary', 92, { font: 'Playfair Display', style: 'italic', at: 'middle' });
      s.labelled('date', 'Date', 80, 142, 226, 480, { size: 30, weight: 400, type: 'date' });
      s.labelled('place', 'Place', 520, 592, 226, 920, { size: 30, weight: 400 });
      s.text(80, 292, 'I feel', 30); s.faces('mood', 160, 255, 62, 52);
      s.text(520, 292, 'Sky', 30);
      ['Sun', 'Cloud', 'Rain', 'Snow'].forEach((w, i) => {
        const x = 575 + i * 88;
        s.bar(x, 258, 80, 46, w, 'none', { stroke: s.line, r: 23, size: 25, weight: 400 });
        s.field('pick', `sky-${i + 1}`, `Sky: ${w}`, x, 258, 80, 46, { group: 'sky', value: i + 1 });
      });
      s.text(80, 366, 'Today…', 38, { font: 'Playfair Display', style: 'italic' });
      s.ruled('entry', 'Today', 80, 376, 840, 15, 46);
      [['moment', 'A moment to keep', 80, '#FBEDEA'], ['thanks', 'Thankful for', 515, '#EEF4EA']].forEach(([id, t, x, c]) => {
        s.rect(x, 1100, 405, 180, c, 'none', 18);
        s.text(x + 202, 1138, t, 31, { at: 'middle', font: 'Playfair Display', style: 'italic' });
        s.area(id, t, x + 18, 1150, 369, 120);
      });
      s.labelled('tomorrow', 'Tomorrow I hope', 80, 270, 1338, 920, { size: 30, weight: 400 });
      return s;
    },
    blocks: [
      ['tick', 'I feel', '', ['Today'], ['😄', '🙂', '😐', '😔', '😣']], ['tick', 'Sky', '', ['Today'], ['☀️', '☁️', '🌧️', '❄️']],
      ['h', 'Dear Diary'], ['t'], ['h', 'A moment to keep'], ['t'], ['h', 'Thankful for'], ['t'], ['h', 'Tomorrow I hope'], ['t'],
    ],
  },
  {
    id: 'month-in-moods', name: 'Month in Moods', category: 'Well-Being', apps: ALL,
    blurb: 'One face a day, then look for the pattern',
    draw() {
      const s = new Sheet({ font: 'Nunito', bg: '#F4F0FA', ink: '#463A63', line: '#B3A6CC', mark: '#8E6CC7' });
      s.text(60, 124, 'Month in Moods', 76, { font: 'Playfair Display', weight: 700 });
      s.labelled('month', 'Month', 660, 750, 120, 940);
      s.text(60, 172, 'Pick one face each day and add a word about why.', 25, { fill: '#7A6D96' });
      for (const d of range(31)) {
        const right = d > 16, x = right ? 510 : 60, y = 200 + (right ? d - 17 : d - 1) * 57;
        s.rect(x, y, 430, 50, '#fff', 'none', 12);
        s.text(x + 28, y + 34, d, 25, { weight: 700, at: 'middle' });
        s.faces(`day-${d}`, x + 56, y + 7, 41, 36);
        s.field('text', `day-${d}-why`, `Day ${d}: why`, x + 266, y + 7, 156, 36);
      }
      s.rect(510, 1055, 430, 50, '#E2D8F1', 'none', 12);
      s.labelled('word', 'Month in a word', 526, 706, 1094, 926, { size: 22 });
      s.bar(60, 1136, 430, 46, 'What lifted me', '#E2D8F1', { r: 12, weight: 700 }); s.ruled('lifted', 'What lifted me', 60, 1184, 430, 4, 44);
      s.bar(510, 1136, 430, 46, 'What drained me', '#E2D8F1', { r: 12, weight: 700 }); s.ruled('drained', 'What drained me', 510, 1184, 430, 4, 44);
      return s;
    },
    blocks: [
      ['tick', 'One face a day', 'Day', range(31).map(String), ['😄', '🙂', '😐', '😔', '😣']],
      ['h', 'What lifted me'], ['t'], ['h', 'What drained me'], ['t'], ['h', 'The month in a word'], ['t'],
    ],
  },
  {
    id: 'gratitude-page', name: 'Gratitude Journal', category: 'Diary & Journaling', apps: ALL,
    blurb: 'Morning thanks, evening look back',
    draw() {
      const s = new Sheet({ font: 'Nunito', bg: '#FFF9EC', ink: '#5A4632', line: '#D8BE94', mark: '#E3A02F' });
      const rays = range(9).map((i) => { const a = Math.PI * (i / 10); return `M${500 - 92 * Math.cos(a)} ${156 - 92 * Math.sin(a)}L${500 - 122 * Math.cos(a)} ${156 - 122 * Math.sin(a)}`; }).join('');
      s.raw(`<path d="M426 156a74 74 0 0 1 148 0Z" fill="#F6C75E"/><path d="${rays}" stroke="#F6C75E" stroke-width="7" stroke-linecap="round"/>`);
      s.rule(300, 158, 700, 158, 3, '#E3B45A');
      s.text(500, 236, 'Gratitude Journal', 72, { font: 'Playfair Display', weight: 700, at: 'middle' });
      s.labelled('date', 'Date', 300, 370, 292, 700, { type: 'date' });
      const head = (y, t) => s.bar(60, y, 880, 50, t, '#FBE3B0', { r: 25, weight: 700, size: 26 });
      const sub = (x, y, t) => s.text(x, y, t, 25, { weight: 700 });
      head(326, 'Morning');
      sub(60, 420, 'Three things I am grateful for');
      for (const i of range(3)) { const y = 428 + i * 48; s.text(72, y - 7, i, 26, { weight: 700, fill: '#D9962B' }); s.write(`grateful-${i}`, `Grateful for ${i}`, 100, y, 840); }
      sub(60, 624, 'Someone who made life better'); s.ruled('someone', 'Someone who made life better', 60, 628, 425, 3, 44);
      sub(515, 624, 'What would make today good'); s.ruled('today', 'What would make today good', 515, 628, 425, 3, 44);
      sub(60, 812, 'Today I am'); s.write('iam', 'Today I am', 200, 816, 740);
      head(856, 'Evening');
      sub(60, 950, 'Three good moments');
      for (const i of range(3)) { const y = 958 + i * 48; s.text(72, y - 7, i, 26, { weight: 700, fill: '#D9962B' }); s.write(`moment-${i}`, `Good moment ${i}`, 100, y, 840); }
      sub(60, 1154, 'What I learned'); s.ruled('learned', 'What I learned', 60, 1158, 425, 3, 44);
      sub(515, 1154, 'A kind act I did or saw'); s.ruled('kind', 'A kind act I did or saw', 515, 1158, 425, 3, 44);
      sub(270, 1356, 'My day was'); s.stars('day', 'My day', 420, 1322);
      return s;
    },
    blocks: [
      ['h', 'Three things I am grateful for'], ['c'], ['c'], ['c'], ['h', 'Someone who made life better'], ['t'],
      ['h', 'What would make today good'], ['t'], ['h', 'Three good moments'], ['c'], ['c'], ['c'],
      ['h', 'What I learned'], ['t'], ['tick', 'My day was', '', ['Stars'], ['1', '2', '3', '4', '5']],
    ],
  },
  {
    id: 'day-planner', name: 'My Day', category: 'Planner Essentials', apps: ALL,
    blurb: 'Schedule, top three, meals and water on one page',
    draw() {
      const s = new Sheet({ font: 'Poppins', ink: '#2D3A3A', line: '#B9C4C2', mark: '#2F8F83' });
      const teal = '#D5ECE8', bar = (y, t) => s.bar(515, y, 425, 44, t, teal, { size: 22, r: 8 });
      s.rect(0, 0, W, 170, '#2F8F83');
      s.text(60, 112, 'My Day', 78, { weight: 700, fill: '#fff' });
      s.text(480, 106, 'Date', 25, { fill: '#fff' });
      s.rect(550, 68, 390, 56, '#fff', 'none', 10); s.field('date', 'date', 'Date', 566, 76, 358, 40);
      s.bar(60, 200, 425, 44, 'SCHEDULE', teal, { size: 22, r: 8 });
      for (const i of range(17)) {
        const y = 244 + i * 54, t = `${String(i + 5).padStart(2, '0')}:00`;
        s.text(60, y - 10, t, 21, { weight: 600, fill: '#2F8F83' });
        s.rule(60, y, 485); s.field('text', `hour-${i + 5}`, t, 135, y - 46, 350, 44);
      }
      bar(200, 'TOP THREE');
      for (const i of range(3)) { const y = 248 + i * 52; s.tick(`top-${i}-done`, `Priority ${i} done`, 515, y - 36, 34); s.write(`top-${i}`, `Priority ${i}`, 562, y, 378); }
      bar(430, 'TO DO');
      for (const i of range(8)) { const y = 478 + i * 46; s.tick(`todo-${i}-done`, `To-do ${i} done`, 518, y - 32, 28); s.write(`todo-${i}`, `To-do ${i}`, 562, y, 378); }
      bar(872, 'MEALS');
      ['Breakfast', 'Lunch', 'Dinner', 'Snacks'].forEach((m, i) => s.labelled(m.toLowerCase(), m, 515, 645, 962 + i * 46, 940, { size: 21, weight: 400 }));
      s.text(60, 1230, 'WATER', 22, { weight: 600 });
      for (const i of range(8)) {
        const x = 155 + (i - 1) * 42;
        s.raw(`<path d="M${x} 1200h32l-5 38h-22Z" fill="none" stroke="#2F8F83" stroke-width="2.5" stroke-linejoin="round"/>`);
        s.field('rate', `water-${i}`, `Glass ${i}`, x, 1198, 34, 42, { group: 'water', value: i, tint: WATER });
      }
      bar(1140, 'NOTES'); s.ruled('notes', 'Notes', 515, 1190, 425, 4, 42);
      s.text(60, 1300, 'One line about today', 22, { weight: 600 }); s.write('line', 'One line about today', 60, 1358, 425);
      return s;
    },
    blocks: [
      ['h', 'Top three'], ['c'], ['c'], ['c'],
      ['text', 'Schedule', 'Time', range(17).map((i) => `${String(i + 5).padStart(2, '0')}:00`), ['Plan']],
      ['h', 'To do'], ['c'], ['c'], ['c'], ['c'], ['c'], ['text', 'Meals', '', ['Breakfast', 'Lunch', 'Dinner', 'Snacks'], ['Menu']],
      ['tick', 'Water', '', ['Glasses'], ['1', '2', '3', '4', '5', '6', '7', '8']], ['h', 'Notes'], ['t'],
    ],
  },
  {
    id: 'week-planner', name: 'My Week', category: 'Planner Essentials', apps: ALL,
    blurb: 'Seven colour-coded days with room to tick off',
    draw() {
      const s = new Sheet({ font: 'Patrick Hand', bg: '#FBFAF7', ink: '#3B3F4A', line: '#B7BAC4', mark: '#5B7FA3' });
      const colors = ['#F7D4D0', '#F9E0BF', '#F6EDB8', '#D3E8CC', '#C9E3EA', '#D3D7F0', '#EAD3EA'];
      s.text(60, 124, 'My Week', 96, { font: 'Playfair Display', weight: 700 });
      s.labelled('week', 'Week of', 560, 660, 84, 940, { size: 30, weight: 400, type: 'date' });
      s.labelled('focus', 'Focus', 560, 640, 138, 940, { size: 30, weight: 400 });
      ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'].forEach((d, i) => {
        const x = i % 2 ? 510 : 60, y = 176 + Math.floor(i / 2) * 300, id = d.slice(0, 3).toLowerCase();
        s.rect(x, y, 430, 284, '#fff', s.line, 14);
        s.raw(`<path d="M${x} ${y + 48}v-34a14 14 0 0 1 14 -14h402a14 14 0 0 1 14 14v34Z" fill="${colors[i]}"/>`);
        s.text(x + 20, y + 35, d, 31);
        for (const n of range(5)) {
          const ly = y + 50 + n * 44;
          s.tick(`${id}-${n}-done`, `${d} ${n} done`, x + 16, ly - 30, 28);
          s.write(`${id}-${n}`, `${d} ${n}`, x + 56, ly, 356);
        }
      });
      s.rect(510, 1076, 430, 284, '#fff', s.line, 14);
      s.text(530, 1111, 'Notes & next week', 31); s.ruled('notes', 'Notes and next week', 526, 1118, 398, 5, 45);
      return s;
    },
    blocks: [
      ['h', 'Focus'], ['t'],
      ...['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'].flatMap((d) => [['h', d], ['c'], ['c'], ['c']]),
      ['h', 'Notes & next week'], ['t'],
    ],
  },
  {
    id: 'meal-planner', name: 'Meals & Groceries', category: 'Health & Wellness', apps: ['discipline360', 'planning360'],
    blurb: 'A week of meals with the shopping list beneath',
    draw() {
      const s = new Sheet({ font: 'Nunito', bg: '#FBFBF3', ink: '#3D4A2E', line: '#B5C09C', mark: '#D9682F' });
      s.text(500, 118, 'Meals & Groceries', 74, { font: 'Poppins', weight: 700, at: 'middle' });
      s.labelled('week', 'Week of', 60, 165, 184, 470, { type: 'date' });
      s.labelled('budget', 'Budget', 520, 615, 184, 940);
      s.rect(60, 214, 880, 52, '#DCE8C3', 'none', 10);
      const cols = ['Breakfast', 'Lunch', 'Dinner', 'Snack'];
      cols.forEach((c, i) => s.text(248 + i * 197.5, 249, c, 24, { weight: 700, at: 'middle' }));
      DAYS.forEach((d, r) => {
        const y = 274 + r * 88;
        s.bar(60, y, 80, 80, d, '#F9DCC6', { r: 10, weight: 700 });
        cols.forEach((c, i) => {
          const x = 150 + i * 197.5;
          s.rect(x, y, 190, 80, '#fff', s.line, 10, 1.5);
          s.area(`${d.toLowerCase()}-${c.toLowerCase()}`, `${d} ${c}`, x + 8, y + 6, 174, 68);
        });
      });
      s.bar(60, 910, 880, 50, 'Shopping list', '#DCE8C3', { r: 10, weight: 700, size: 26 });
      ['Fruit & veg', 'Protein & dairy', 'Pantry & other'].forEach((t, c) => {
        const x = 60 + c * 303;
        s.text(x + 137, 994, t, 24, { weight: 700, at: 'middle' });
        for (const i of range(6)) {
          const y = 998 + i * 44, n = c * 6 + i;
          s.tick(`item-${n}-done`, `Item ${n} bought`, x, y - 32, 28); s.write(`item-${n}`, `${t} ${i}`, x + 38, y, 236);
        }
      });
      s.labelled('prep', 'Prep ahead', 60, 200, 1322, 940); s.labelled('treat', 'Treat of the week', 60, 270, 1370, 940);
      return s;
    },
    blocks: [
      ['text', 'Meals', 'Day', DAYS, ['Breakfast', 'Lunch', 'Dinner', 'Snack']],
      ['h', 'Fruit & veg'], ['c'], ['c'], ['c'], ['h', 'Protein & dairy'], ['c'], ['c'], ['c'], ['h', 'Pantry & other'], ['c'], ['c'], ['c'],
      ['h', 'Prep ahead'], ['t'],
    ],
  },
  {
    id: 'daily-sales-goals', name: 'Daily Sales Goals', category: 'Planning & Organization', apps: ['discipline360', 'planning360'],
    blurb: "Today's sales goals, action steps and deadlines",
    draw() {
      const s = new Sheet({ font: 'Poppins', bg: '#1F3A63', ink: '#1F3A63', line: '#7C8CA6', mark: '#E08A3C' });
      const navy = '#1F3A63', tan = '#EBC49C', bar = (x, y, w, t) => s.bar(x, y, w, 50, t, navy, { fill: '#fff', size: 24 });
      s.rect(30, 30, 940, 1354, '#fff');
      s.raw(`<g fill="${tan}"><rect x="78" y="130" width="24" height="40"/><rect x="110" y="108" width="24" height="62"/><rect x="142" y="84" width="24" height="86"/><rect x="66" y="176" width="112" height="7"/></g>`);
      s.target(860, 134, 42, '#E3A66B');
      s.text(500, 118, 'DAILY SALES GOALS', 58, { weight: 700, at: 'middle' });
      s.bar(325, 136, 350, 62, 'PLANNER', navy, { fill: '#fff', size: 42, weight: 700, gap: 4 });
      s.labelled('date', 'Date', 60, 135, 250, 470, { type: 'date' });
      s.labelled('target', 'Sales target', 510, 675, 250, 940);
      s.rect(60, 276, 880, 316, 'none', s.line); s.rule(490, 326, 490, 592);
      bar(60, 276, 430, 'Goals for the Day'); bar(490, 276, 450, 'Action Steps');
      s.area('goals', 'Goals for the day', 74, 336, 402, 246);
      for (const i of range(5)) {
        const y = 326 + i * 50;
        s.tick(`step-${i}-done`, `Action step ${i} done`, 506, y - 35, 34); s.write(`step-${i}`, `Action step ${i}`, 554, y, 370);
      }
      s.rect(60, 616, 880, 210, 'none', s.line); bar(60, 616, 880, "Today's Priorities");
      s.area('priorities', "Today's priorities", 74, 676, 852, 140);
      s.rect(60, 850, 880, 434, 'none', s.line); bar(60, 850, 880, '');
      [['Deadlines', 230], ['Due Date', 500], ['Notes', 770]].forEach(([t, x]) => s.text(x, 884, t, 24, { weight: 600, at: 'middle', fill: '#fff' }));
      s.rule(400, 900, 400, 1284); s.rule(600, 900, 600, 1284);
      for (const i of range(8)) {
        const y = 852 + i * 48;
        if (i > 1) s.rule(60, y, 940);
        s.field('text', `deadline-${i}`, `Deadline ${i}`, 70, y + 5, 320, 38);
        s.field('date', `deadline-${i}-due`, `Deadline ${i} due`, 410, y + 5, 180, 38);
        s.field('text', `deadline-${i}-notes`, `Deadline ${i} notes`, 610, y + 5, 320, 38);
      }
      s.labelled('sold', 'Sold today', 60, 200, 1344, 470); s.labelled('follow', 'Follow up with', 510, 700, 1344, 940);
      return s;
    },
    blocks: [
      ['h', 'Goals for the day'], ['t'], ['h', 'Action steps'], ['c'], ['c'], ['c'], ['c'], ['c'], ['h', "Today's priorities"], ['t'],
      ['text', 'Deadlines', '#', ['1', '2', '3', '4', '5', '6', '7', '8'], ['Deadline', 'Due date', 'Notes']],
      ['text', 'Sales', '', ['Target', 'Sold today'], ['Amount']],
    ],
  },
  {
    id: 'two-goal-tracker', name: 'Colourful Goal Tracker', category: 'Planning & Organization', apps: ALL,
    blurb: 'Two goals, each with steps, a strategy and dates',
    draw() {
      const s = new Sheet({ font: 'Patrick Hand', ink: '#3A4055', line: '#7F8698', mark: '#E0568A' });
      const brush = (d, c, w) => s.raw(`<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`);
      brush('M-10 34L210 14', '#F7BE4B', 46); brush('M64 118a10 10 0 1 1 14 8a24 24 0 1 1 8 -38a38 38 0 0 1 -10 60', '#58BFCB', 9);
      brush('M900 60L1010 36M890 100L1010 70M930 134L1010 112', '#F08BAB', 26);
      brush('M-10 1330L70 1420M-10 1385L30 1424', '#F08BAB', 24); brush('M330 1408H620', '#A9D25B', 22); brush('M800 1406q50 -40 60 -8t70 -14t80 -20', '#4BA8CF', 12);
      brush('M722 62l10 -26M744 72l24 -22M756 92l28 -8', s.ink, 5);
      s.text(500, 122, 'Goal Tracker', 96, { at: 'middle' });
      const tag = (x, y, w, t, c) => { s.raw(`<path d="M${x} ${y}h${w - 22}l22 22l-22 22h-${w - 22}Z" fill="${c}" stroke="${s.ink}" stroke-width="2" stroke-linejoin="round"/>`); s.text(x + 16, y + 31, t, 27); };
      const card = (x, y, w, h, c) => { s.rect(x + 5, y + 5, w, h, s.ink, 'none', 12); s.rect(x, y, w, h, c, 'none', 12); };
      for (const g of [1, 2]) {
        const y = 150 + (g - 1) * 616;
        card(60, y + 22, 880, 118, '#D3E97A'); tag(60, y, 150, `GOAL ${g}`, '#F7B3CB');
        s.area(`goal-${g}`, `Goal ${g}`, 78, y + 50, 844, 84);
        card(60, y + 190, 410, 306, '#FCF3CF'); tag(60, y + 164, 330, 'ACTION STEPS (the to-dos)', '#A5DDE4');
        for (const i of range(5)) {
          const ly = y + 214 + i * 52;
          s.tick(`goal-${g}-step-${i}-done`, `Goal ${g} step ${i} done`, 74, ly - 34, 36, { round: true, fill: '#fff' });
          s.write(`goal-${g}-step-${i}`, `Goal ${g} step ${i}`, 122, ly, 332);
        }
        tag(510, y + 164, 350, 'STRATEGY (how I get there)', '#D3E97A');
        s.ruled(`goal-${g}-strategy`, `Goal ${g} strategy`, 510, y + 214, 430, 6, 47);
        card(60, y + 520, 880, 64, '#A5DDE4');
        s.text(78, y + 561, 'Created:', 28); s.field('date', `goal-${g}-created`, `Goal ${g} created`, 176, y + 532, 200, 40);
        s.text(390, y + 561, 'Achieve by:', 28); s.field('date', `goal-${g}-by`, `Goal ${g}: achieve by`, 520, y + 532, 220, 40);
        s.text(764, y + 561, 'Achieved:', 28); s.tick(`goal-${g}-achieved`, `Goal ${g} achieved`, 884, y + 533, 38, { fill: '#fff' });
      }
      return s;
    },
    blocks: ['Goal 1', 'Goal 2'].flatMap((g) => [
      ['h', g], ['t'], ['h', 'Action steps'], ['c'], ['c'], ['c'], ['c'], ['c'], ['h', 'Strategy'], ['t'],
      ['text', `${g} dates`, '', ['Created', 'Achieve by', 'Achieved'], ['Date']],
    ]),
  },
  {
    id: 'profit-tracker', name: 'Profit Tracker', category: 'Finance & Budget', apps: ['planning360'],
    blurb: 'What each sale really earned after costs',
    draw() {
      const s = new Sheet({ font: 'Poppins', ink: '#27413C', line: '#9DB5AE', mark: '#2E8B6F' });
      s.raw(`<g fill="none" stroke="${s.ink}" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"><circle cx="112" cy="84" r="30"/><path d="M60 122q0 44 52 44t52 -44"/></g>`);
      s.text(112, 98, '$', 38, { weight: 700, at: 'middle' });
      s.text(190, 146, 'PROFIT TRACKER', 80, { weight: 700 });
      s.labelled('month', 'Month', 60, 160, 226, 470); s.labelled('shop', 'Shop', 510, 590, 226, 940);
      const cols = [['product', 'Product', 270], ['price', 'Sale price', 130], ['cost', 'Cost', 115], ['fees', 'Fees', 115], ['shipping', 'Shipping', 125], ['profit', 'Profit', 125]];
      s.rect(60, 256, 880, 58, '#BFE0D4'); s.rect(815, 314, 125, 864, '#EEF7F3'); s.rect(60, 1130, 880, 48, '#DCEFE7');
      let x = 60;
      for (const [id, t, w] of cols) {
        s.text(x + w / 2, 293, t, 22, { weight: 600, at: 'middle' });
        for (const i of range(17)) s.field('text', `sale-${i}-${id}`, `Sale ${i}: ${t.toLowerCase()}`, x + 6, 271 + i * 48, w - 12, 38);
        if (id !== 'product') s.field('text', `total-${id}`, `Total ${t.toLowerCase()}`, x + 6, 1135, w - 12, 38);
        if (x > 60) s.rule(x, 256, x, 1178);
        x += w;
      }
      for (const i of range(18)) s.rule(60, 266 + i * 48, 940);
      s.rect(60, 256, 880, 922, 'none', s.line);
      s.text(76, 1163, 'TOTAL', 24, { weight: 700 });
      s.labelled('best', 'Best seller', 60, 205, 1240, 470); s.labelled('goal', 'Profit goal', 510, 655, 1240, 940);
      s.text(60, 1286, 'What to change next month', 24, { weight: 600 }); s.ruled('change', 'What to change next month', 60, 1290, 880, 2, 42);
      return s;
    },
    blocks: [
      ['sum', 'Sales', '#', range(15).map(String), ['Sale price', 'Cost', 'Fees', 'Shipping', 'Profit']],
      ['h', 'Best seller'], ['t'], ['h', 'Profit goal'], ['t'], ['h', 'What to change next month'], ['t'],
    ],
  },
  {
    id: 'balanced-day', name: 'Balanced Day Planner', category: 'Planner Essentials', apps: ALL,
    blurb: 'Schedule, tasks, meals, water, spending and how the day went',
    draw() {
      const s = new Sheet({ font: 'Poppins', ink: '#33373D', line: '#A9AEB6', mark: '#5B7FA6' });
      const [peach, sage, sky, butter] = ['#F8DCCB', '#D3E6D3', '#D2E3F1', '#F8EBC2'];
      const panel = (tint, ...rest) => { s.tint = tint; s.panel(...rest); };
      s.text(60, 126, 'DAILY PLANNER', 84, { font: 'Patrick Hand' });
      s.labelled('date', 'Date', 580, 650, 74, 940, { type: 'date', size: 22 });
      DAYS.forEach((d, i) => {
        s.tick(`weekday-${i + 1}`, d, 580 + i * 54, 88, 36, { round: true, type: 'pick', group: 'weekday', value: i + 1 });
        s.text(598 + i * 54, 113, d[0], 19, { at: 'middle', fill: '#6B717A' });
      });
      panel(sky, 60, 160, 880, 360, 'Daily schedule');
      range(18).forEach((n, i) => {
        const h = n + 4, x = i < 9 ? 74 : 514, y = 230 + (i % 9) * 35, name = `${h > 12 ? h - 12 : h} ${h < 12 ? 'AM' : 'PM'}`;
        s.text(x, y - 6, name, 18, { weight: 600 });
        s.write(`hour-${h}`, name, x + 72, y, 300);
        s.tick(`hour-${h}-done`, `${name} done`, x + 382, y - 30, 28, { round: true });
      });
      panel(peach, 60, 532, 280, 175, 'Top priorities');
      for (const i of range(3)) { const y = 568 + i * 43; s.text(76, y - 6, `${i}.`, 20, { weight: 600 }); s.write(`priority-${i}`, `Priority ${i}`, 104, y, 222); }
      panel(peach, 60, 719, 280, 175, 'Appointments');
      for (const i of range(3)) s.todo(`appointment-${i}`, `Appointment ${i}`, 74, 755 + i * 43, 252, 28, { round: true });
      panel(sage, 360, 532, 280, 362, 'To-do list');
      for (const i of range(9)) s.todo(`todo-${i}`, `To-do ${i}`, 374, 568 + i * 35, 252, 28, { round: true });
      panel(butter, 660, 532, 280, 256, 'Personal to-do list');
      for (const i of range(6)) s.todo(`personal-${i}`, `Personal to-do ${i}`, 674, 568 + i * 35, 252, 28, { round: true });
      s.tint = butter; s.note('calls', 'Calls, emails, texts', 660, 800, 280, 94);
      s.rect(60, 906, 880, 52, sky, 'none', 8);
      s.text(80, 940, 'Water', 21, { weight: 600 });
      for (const n of range(10)) {
        const x = 176 + (n - 1) * 76, y = 911;
        drop(s, x, y);
        s.field('rate', `water-${n}`, `Water ${n}`, x, y, 42, 42, { group: 'water', value: n, tint: WATER });
      }
      const x4 = (i) => 60 + i * 224, w4 = 208;
      ['Breakfast', 'Lunch', 'Dinner', 'Snacks'].forEach((t, i) => { s.tint = [peach, sage, sky, butter][i]; s.note(t.toLowerCase(), t, x4(i), 970, w4, 94); });
      ['Health & fitness', 'Family & friends', 'Fun & creating', 'Spiritual'].forEach((t, i) => { s.tint = '#E9EBEE'; s.note(`balance-${i + 1}`, t, x4(i), 1076, w4, 106); });
      s.tint = butter; s.note('notes', 'Notes', x4(0), 1194, w4, 196);
      s.tint = sky; s.note('tomorrow', 'For tomorrow', x4(1), 1194, w4, 196);
      panel(sage, x4(2), 1194, w4, 196, 'Money spent');
      for (const i of range(3)) { s.write(`spent-${i}`, `Spent on ${i}`, x4(2) + 10, 1230 + i * 37, 118); s.write(`spent-${i}-amount`, `Amount ${i}`, x4(2) + 138, 1230 + i * 37, 60); }
      s.text(x4(2) + 10, 1374, 'Total', 19, { weight: 600 }); s.write('spent-total', 'Total spent', x4(2) + 78, 1379, 120);
      panel(peach, x4(3), 1194, w4, 196, 'Rate your day');
      ['Productivity', 'Mood', 'Health'].forEach((t, i) => s.text(x4(3) + w4 / 2, 1246 + i * 52, t, 14, { at: 'middle' }));
      s.stars('productivity', 'Productivity', x4(3) + 9, 1249, 39, 32);
      s.faces('mood', x4(3) + 9, 1301, 39, 32);
      for (const n of range(5)) {
        const x = x4(3) + 9 + (n - 1) * 39, y = 1353;
        s.raw(`<path d="M${x + 16} ${y + 28}C${x - 8} ${y + 11} ${x + 7} ${y - 3} ${x + 16} ${y + 9}C${x + 25} ${y - 3} ${x + 40} ${y + 11} ${x + 16} ${y + 28}Z" fill="none" stroke="${s.line}" stroke-width="2"/>`);
        s.field('rate', `health-${n}`, `Health ${n}`, x, y, 32, 32, { group: 'health', value: n, tint: LOVE });
      }
      return s;
    },
    blocks: [
      ['h', 'Top priorities'], ['c'], ['c'], ['c'],
      ['text', 'Daily schedule', 'Time', range(18).map((n) => `${n + 4 > 12 ? n - 8 : n + 4} ${n + 4 < 12 ? 'AM' : 'PM'}`), ['Task']],
      ['h', 'Appointments'], ['c'], ['c'], ['c'], ['h', 'To-do list'], ['c'], ['c'], ['c'], ['c'], ['c'],
      ['h', 'Personal to-do list'], ['c'], ['c'], ['c'], ['h', 'Calls, emails, texts'], ['t'],
      ['tick', 'Water', '', ['Today'], range(10).map(String)],
      ['text', 'Meals', '', ['Breakfast', 'Lunch', 'Dinner', 'Snacks'], ['What I ate']],
      ['text', 'Life balance', '', ['Health & fitness', 'Family & friends', 'Fun & creating', 'Spiritual'], ['To do']],
      ['sum', 'Money spent', '#', ['1', '2', '3', '4', '5'], ['Amount']],
      ['tick', 'Rate your day', '', ['Productivity', 'Mood', 'Health'], ['1', '2', '3', '4', '5']],
      ['h', 'Notes'], ['t'], ['h', 'For tomorrow'], ['t'],
    ],
  },
  {
    id: 'productive-week', name: 'Productive Week Planner', category: 'Planner Essentials', apps: ALL,
    blurb: 'Seven days beside your main tasks, self-care and habits',
    draw() {
      const s = new Sheet({ font: 'Nunito', ink: '#3A3340', line: '#A79FAE', mark: '#8A5A9E' });
      const [lilac, sage, sand, rose] = ['#E6D9EF', '#D3E6D3', '#F6E3C0', '#F6D9D6'];
      s.text(60, 122, 'Weekly Productivity Planner', 82, { font: 'Great Vibes' });
      s.labelled('week-of', 'Week of', 560, 660, 176, 940, { type: 'date' });
      s.tint = sage; s.note('intention', 'Weekly intention', 60, 200, 280, 120);
      s.tint = sand; s.panel(60, 332, 280, 276, 'Most important tasks');
      for (const i of range(6)) s.todo(`task-${i}`, `Important task ${i}`, 74, 368 + i * 38, 252, 28, { round: true });
      s.tint = rose; s.note('self-care', 'Self-care commitment', 60, 620, 280, 130);
      s.tint = sage; s.panel(60, 762, 280, 622, 'Habit tracker');
      for (const h of range(5)) {
        const y = 726 + h * 116;
        s.write(`habit-${h}`, `Habit ${h}`, 74, y, 252);
        DAYS.forEach((d, i) => {
          s.tick(`habit-${h}-${d.toLowerCase()}`, `Habit ${h}, ${d}`, 74 + i * 37, y + 12, 30, { round: true });
          s.text(89 + i * 37, y + 33, d[0], 16, { at: 'middle', fill: '#746C7C' });
        });
      }
      s.tint = lilac;
      [...LONG, 'Weekly overview'].forEach((t, i) => {
        const x = 360 + (i % 2) * 300, y = 200 + Math.floor(i / 2) * 299;
        if (i === 7) s.tint = sand;
        s.panel(x, y, 280, 287, t);
        s.ruled(i < 7 ? t.toLowerCase() : 'overview', t, x + 14, y + 36, 252, 7, 34);
      });
      return s;
    },
    blocks: [
      ['h', 'Weekly intention'], ['t'], ['h', 'Most important tasks'], ['c'], ['c'], ['c'], ['c'], ['c'], ['c'],
      ['text', 'My week', '', LONG, ['Plan']],
      ['h', 'Self-care commitment'], ['t'],
      ['tick', 'Habit tracker', 'Habit', ['1', '2', '3', '4', '5'], ['M', 'T', 'W', 'Th', 'F', 'Sa', 'Su']],
      ['h', 'Weekly overview'], ['t'],
    ],
  },
  {
    id: 'task-sorter', name: 'Daily Task Sorter', category: 'Planning & Organization', apps: ALL,
    blurb: 'Do first, plan, hand over or drop: every task in its place',
    draw() {
      const s = new Sheet({ font: 'Poppins', ink: '#2F3A3D', line: '#8C9A9C', mark: '#2F8580' });
      sprig(s, 22, 150, -20, 1.3, '#E9897B'); sprig(s, 978, 160, 20, 1.3, '#2F8580');
      sprig(s, 24, 1408, 0, 0.9, '#2F8580'); sprig(s, 976, 1408, 0, 0.9, '#E9897B');
      s.text(500, 112, 'Daily Task Sorter', 72, { font: 'Nunito', weight: 700, at: 'middle', fill: '#2F8580' });
      s.bar(60, 160, 320, 46, 'Most important tasks', '#BFE3DC', { r: 8 });
      s.labelled('date', 'Date', 540, 616, 204, 940, { type: 'date', weight: 400 });
      for (const i of range(3)) s.write(`important-${i}`, `Most important task ${i}`, 60, 206 + i * 46, 880);
      [['first', 'Do first', 'Urgent and important', '#F9DFA6'], ['plan', 'Plan', 'Important, can wait', '#BDDCF2'],
        ['delegate', 'Hand over', 'Who else can do it?', '#F5C3BC'], ['drop', 'Drop', 'Not urgent, not important', '#CBE5D6']].forEach(([id, t, hint, tint], i) => {
        const x = i % 2 ? 515 : 60, y = i < 2 ? 368 : 868;
        s.rect(x, y, 425, 46, tint, 'none', 8);
        s.text(x + 16, y + 32, t, 25, { weight: 600 });
        s.text(x + 411, y + 30, hint, 17, { at: 'end' });
        for (const n of range(10)) s.todo(`${id}-${n}`, `${t} ${n}`, x, y + 48 + n * 42, 425, 28);
      });
      return s;
    },
    blocks: [
      ['h', 'Most important tasks'], ['c'], ['c'], ['c'],
      ...['Do first: urgent and important', 'Plan: important, can wait', 'Hand over: who else can do it?', 'Drop: not urgent, not important'].flatMap((t) => [['h', t], ['c'], ['c'], ['c'], ['c'], ['c']]),
    ],
  },
  {
    id: 'full-day-hours', name: 'Full-Day Hourly Planner', category: 'Planner Essentials', apps: ALL,
    blurb: 'All 24 hours, from 5 in the morning round to 4 at night',
    draw() {
      const s = new Sheet({ font: 'Poppins', ink: '#33302E', line: '#A8A09A', mark: '#B5694E' });
      s.raw('<path d="M770 0H1000V190C930 200 925 130 880 118C820 102 850 40 770 0Z" fill="#F3CFC2"/><g fill="none" stroke="#E3B9A8" stroke-width="3"><circle cx="165" cy="20" r="42"/><circle cx="172" cy="16" r="34"/></g>');
      sprig(s, 62, 168, 12, 1.4, '#A9A28F'); sprig(s, 910, 158, 22, 1.2, '#5C5550');
      s.text(500, 92, 'FULL-DAY HOURLY', 60, { weight: 700, at: 'middle' });
      s.text(500, 148, 'PLANNER', 50, { at: 'middle' });
      s.labelled('date', 'Date', 320, 396, 204, 680, { type: 'date' });
      range(24).forEach((n, i) => {
        const h = (n + 4) % 24, x = i < 12 ? 60 : 515, y = 232 + (i % 12) * 96, name = `${h % 12 || 12} ${h < 12 ? 'AM' : 'PM'}`;
        s.rule(x, y, x + 425);
        s.text(x + 84, y + 56, name, 22, { weight: 600, at: 'end' });
        s.ruled(`hour-${two(h)}`, name, x + 104, y, 321, 2, 48);
      });
      for (const x of [60, 515]) { s.rule(x, 1384, x + 425); s.rule(x + 96, 232, x + 96, 1384); }
      return s;
    },
    blocks: [['text', 'My day, hour by hour', 'Time', range(24).map((n) => `${(n + 4) % 12 || 12} ${(n + 4) % 24 < 12 ? 'AM' : 'PM'}`), ['Plan']]],
  },
  {
    id: 'week-hours', name: 'Weekly Hourly Schedule', category: 'Planner Essentials', apps: ALL,
    blurb: 'Every hour of all seven days on one page, with notes',
    draw() {
      const s = new Sheet({ font: 'Poppins', ink: '#302C28', line: '#A79E92', mark: '#8A7350' });
      s.raw('<path d="M700 0H1000V130C960 150 950 90 890 84C810 76 780 40 700 0Z" fill="#E9DFCE"/><path d="M0 1414V1300C40 1310 50 1370 110 1380C170 1390 200 1400 210 1414Z" fill="#E9DFCE"/>');
      sprig(s, 908, 120, 24, 1.05, '#A08D6C');
      s.text(40, 92, 'WEEKLY SCHEDULE', 58, { weight: 700 });
      s.labelled('week-of', 'Week of', 40, 150, 150, 560, { type: 'date', weight: 400 });
      const X = 106, Y = 214, w = 122, h = 44;
      s.raw(`<g fill="none" stroke="${s.ink}" stroke-width="2.4" stroke-linecap="round"><circle cx="70" cy="192" r="15"/><path d="M70 183V192L77 196"/></g>`);
      s.rect(X, Y - 42, w * 7, 42, '#E9DFCE');
      LONG.forEach((d, i) => s.text(X + i * w + w / 2, Y - 14, d, 18, { weight: 600, at: 'middle' }));
      range(24).forEach((n, r) => {
        const hour = (n + 4) % 24, y = Y + r * h, name = `${hour % 12 || 12} ${hour < 12 ? 'AM' : 'PM'}`;
        if (r % 2) s.rect(X, y, w * 7, h, '#FAF7F1');
        s.text(X - 10, y + 29, name, 18, { weight: 600, at: 'end' });
        LONG.forEach((d, i) => s.field('text', `${d.toLowerCase()}-${two(hour)}`, `${d} ${name}`, X + i * w + 3, y + 3, w - 6, h - 6));
      });
      for (const r of range(25)) s.rule(X, Y + (r - 1) * h, X + w * 7);
      for (const i of range(8)) s.rule(X + (i - 1) * w, Y - 42, X + (i - 1) * w, Y + 24 * h);
      s.rect(40, 1284, 920, 104, '#fff', s.line, 8);
      s.text(56, 1318, 'Notes', 22, { weight: 600 });
      s.area('notes', 'Notes', 136, 1290, 816, 92);
      return s;
    },
    blocks: [
      ['text', 'My week, hour by hour', 'Time', range(24).map((n) => `${(n + 4) % 12 || 12} ${(n + 4) % 24 < 12 ? 'AM' : 'PM'}`), DAYS],
      ['h', 'Notes'], ['t'],
    ],
  },
  {
    id: 'time-blocks', name: 'Floral Time Blocks', category: 'Planner Essentials', apps: ALL,
    blurb: 'Six blocks of time, today’s priorities and notes',
    draw() {
      const s = new Sheet({ font: 'Nunito', bg: '#FFFCF9', ink: '#2F3136', line: '#A3AFA6', mark: '#D07A4E' });
      sprig(s, 40, 60, 150, 1, '#6E8F7D'); sprig(s, 60, 34, 78, 0.9, '#9DB8A6'); flower(s, 26, 34, 1.35, '#F6BE9A');
      sprig(s, 975, 70, -70, 0.9, '#9DB8A6'); flower(s, 972, 78, 0.6, '#F3CFA2');
      s.text(505, 104, 'TIME BLOCKING PLANNER', 62, { font: 'Oswald', weight: 600, at: 'middle' });
      s.labelled('date', 'Date', 534, 600, 172, 940, { type: 'date' });
      const clock = (x, y) => s.raw(`<g fill="none" stroke="${s.ink}" stroke-width="2.2" stroke-linecap="round"><circle cx="${x}" cy="${y}" r="12"/><path d="M${x} ${y - 7}V${y}L${x + 5} ${y + 3}"/></g>`);
      for (const i of range(6)) {
        const y = 190 + (i - 1) * 200;
        s.rect(60, y, 450, 186, i % 2 ? '#E5F0E4' : '#FBEBDD', s.line, 8);
        s.text(76, y + 34, `Block ${i}`, 24, { weight: 700 });
        clock(290, y + 26);
        s.write(`block-${i}-time`, `Block ${i} time`, 312, y + 40, 184);
        s.area(`block-${i}`, `Block ${i}`, 72, y + 48, 426, 130);
      }
      s.tint = '#FBEBDD'; s.panel(534, 190, 406, 244, "Today's priorities");
      for (const i of range(4)) s.todo(`priority-${i}`, `Priority ${i}`, 550, 226 + i * 48, 374, 32);
      s.tint = '#E5F0E4'; s.panel(534, 448, 406, 244, 'Other tasks');
      for (const i of range(4)) s.todo(`other-${i}`, `Other task ${i}`, 550, 484 + i * 48, 374, 32);
      s.tint = '#FBEBDD'; s.note('notes', 'Notes', 534, 706, 406, 290);
      const cx = 737, cy = 1200, turn = (a, r) => [cx + r * Math.sin(a * Math.PI / 180), cy - r * Math.cos(a * Math.PI / 180)];
      s.raw(`<circle cx="${cx}" cy="${cy}" r="172" fill="#E5F0E4"/>`);
      for (const i of range(60)) { const [x1, y1] = turn(i * 6, i % 5 ? 164 : 158), [x2, y2] = turn(i * 6, 170); s.rule(x1, y1, x2, y2, i % 5 ? 2 : 5, s.ink); }
      ['I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI', 'XII'].forEach((n, i) => { const [x, y] = turn((i + 1) * 30, 128); s.text(x, y + 12, n, 34, { font: 'Playfair Display', weight: 700, at: 'middle' }); });
      for (const [a, r, sw] of [[305, 72, 8], [60, 104, 5]]) { const [x, y] = turn(a, r); s.raw(`<path d="M${cx} ${cy}L${x} ${y}" stroke="${s.ink}" stroke-width="${sw}" stroke-linecap="round"/>`); }
      s.raw(`<circle cx="${cx}" cy="${cy}" r="9" fill="#D07A4E"/>`);
      sprig(s, 920, 1370, -62, 1, '#9DB8A6'); sprig(s, 948, 1350, 8, 1, '#6E8F7D'); flower(s, 945, 1366, 0.95, '#F6BE9A');
      return s;
    },
    blocks: [
      ['text', 'Time blocks', '', range(6).map((n) => `Block ${n}`), ['Time', 'Plan']],
      ['h', "Today's priorities"], ['c'], ['c'], ['c'], ['c'], ['h', 'Other tasks'], ['c'], ['c'], ['c'], ['c'], ['h', 'Notes'], ['t'],
    ],
  },
  {
    id: 'colour-week', name: 'Colour-Coded Week', category: 'Planner Essentials', apps: ALL,
    blurb: 'A colour for each day, with times you can change',
    draw() {
      const s = new Sheet({ font: 'Nunito', bg: '#D9E7EC', ink: '#2B3238', line: '#B9C4CA', mark: '#3C7D94' });
      const colors = ['#1F7FAE', '#D9534A', '#C47A1E', '#CC3366', '#6B4FC4', '#23906B', '#35587E'];
      s.values = {};
      s.rect(40, 30, 450, 323, '#fff');
      s.raw('<rect x="85" y="62" width="360" height="196" rx="46" fill="#BFDDD8"/><path d="M426 236l5 15 15 5 -15 5 -5 15 -5 -15 -15 -5 15 -5ZM92 52l4 11 11 4 -11 4 -4 11 -4 -11 -11 -4 11 -4Z" fill="#E3A544"/>');
      ['Weekly', 'Schedule', 'Planner'].forEach((t, i) => s.text(265, 118 + i * 58, t, 56, { font: 'Patrick Hand', at: 'middle' }));
      s.labelled('week-of', 'Week of', 62, 164, 326, 468, { type: 'date' });
      LONG.forEach((day, i) => {
        const x = i % 2 ? 40 : 510, y = 30 + Math.floor((i + 1) / 2) * 337, id = day.toLowerCase(), c = colors[i];
        s.rect(x, y, 450, 323, '#fff');
        s.rect(x, y, 450, 62, c);
        s.text(x + 225, y + 28, day, 26, { weight: 700, at: 'middle', fill: '#fff' });
        s.rule(x, y + 36, x + 450, y + 36, 1.5, '#fff');
        for (const [t, at] of [['Time', 45], ['Activity', 242], ['Done', 421]]) s.text(x + at, y + 55, t, 17, { weight: 600, at: 'middle', fill: '#fff' });
        for (const r of range(9)) {
          const top = y + 62 + (r - 1) * 29, h = r + 4;
          if (r > 1) s.rule(x, top, x + 450, top, 1.5);
          s.field('text', `${id}-${r}-time`, `${day} ${r}: time`, x + 4, top + 2, 84, 26);
          s.values[`${id}-${r}-time`] = `${h > 12 ? h - 12 : h} ${h < 12 ? 'AM' : 'PM'}`;
          s.field('text', `${id}-${r}`, `${day} ${r}: activity`, x + 96, top + 2, 292, 26);
          s.rect(x + 410, top + 4, 22, 22, 'none', c, 4);
          s.field('tick', `${id}-${r}-done`, `${day} ${r}: done`, x + 410, top + 4, 22, 22);
        }
        s.rule(x + 92, y + 36, x + 92, y + 323, 1.5); s.rule(x + 392, y + 36, x + 392, y + 323, 1.5);
      });
      return s;
    },
    blocks: LONG.map((d) => ['text', d, 'Time', range(9).map((r) => `${r + 4 > 12 ? r - 8 : r + 4} ${r + 4 < 12 ? 'AM' : 'PM'}`), ['Activity', 'Done']]),
  },
  {
    id: 'top-three', name: 'Top 3 Planner', category: 'Planner Essentials', apps: ALL,
    blurb: 'The three things that matter today, then tasks and notes',
    draw() {
      const s = new Sheet({ font: 'Poppins', ink: '#2E3134', line: '#8E979B', mark: '#5F8F86' });
      s.raw(`<text x="500" y="106" text-anchor="middle" font-family="Oswald" font-size="74" fill="${s.ink}"><tspan font-weight="700">TOP 3</tspan> PLANNER</text>`);
      s.rect(285, 134, 430, 50, '#EFF3DC', s.line, 12);
      s.text(303, 167, 'Date:', 23, { weight: 600 }); s.field('date', 'date', 'Date', 372, 142, 330, 34);
      ['#D8EBDD', '#F6DCE3', '#F6EFC9'].forEach((c, i) => {
        const y = 206 + i * 190;
        s.rect(96, y, 844, 174, '#fff', s.line, 18);
        s.raw(`<circle cx="99" cy="${y + 90}" r="43" fill="${s.ink}"/><circle cx="96" cy="${y + 87}" r="42" fill="${c}" stroke="${s.ink}" stroke-width="2"/>`);
        s.text(96, y + 101, i + 1, 40, { weight: 700, at: 'middle' });
        s.area(`top-${i + 1}`, `Top ${i + 1}`, 152, y + 12, 776, 150);
      });
      let wave = 'M70 806';
      for (const [n, dx, dy, bx, by] of [[8, 50, 0, 0, -20], [11, 0, 51, 20, 0], [8, -50, 0, 0, 20], [11, 0, -51, -20, 0]]) wave += `q${dx / 2 + bx} ${dy / 2 + by} ${dx} ${dy}`.repeat(n);
      s.raw(`<path d="${wave}Z" fill="#DCEDE6" stroke="${s.line}" stroke-width="2"/>`);
      s.text(270, 838, 'Tasks', 26, { weight: 600, at: 'middle' });
      for (const i of range(10)) s.todo(`task-${i}`, `Task ${i}`, 84, 852 + i * 50, 372, 32, { round: true, fill: '#fff' });
      s.rect(520, 806, 420, 561, '#F8E4E6', s.line, 10);
      for (const i of range(8)) { const x = 497 + i * 52; s.raw(`<circle cx="${x}" cy="826" r="7" fill="#fff" stroke="${s.line}" stroke-width="2"/><path d="M${x} 826C${x - 26} 822 ${x - 22} 784 ${x} 786C${x + 12} 787 ${x + 14} 798 ${x + 12} 806" fill="none" stroke="${s.ink}" stroke-width="2.6"/>`); }
      s.text(730, 872, 'Notes', 26, { weight: 600, at: 'middle' });
      s.ruled('notes', 'Notes', 540, 880, 380, 10, 47);
      return s;
    },
    blocks: [
      ['h', 'Top 3'], ['c'], ['c'], ['c'], ['h', 'Tasks'], ['c'], ['c'], ['c'], ['c'], ['c'], ['c'], ['c'], ['c'], ['h', 'Notes'], ['t'],
    ],
  },
  {
    id: 'productive-day', name: 'Daily Productivity Planner', category: 'Planner Essentials', apps: ALL,
    blurb: 'One goal, timed tasks with progress, priorities and notes',
    draw() {
      const s = new Sheet({ font: 'Nunito', ink: '#2C2A33', line: '#8D8896', mark: '#B8325E' });
      s.raw('<path d="M0 0H150C190 60 150 90 160 130C170 190 60 200 0 170Z" fill="#FBE3E6"/><path d="M790 0H1000V190C900 210 900 130 860 110C820 90 830 40 790 0Z" fill="#DDF0F3"/><path d="M0 1414V1190C70 1200 60 1290 100 1330C130 1370 90 1400 100 1414Z" fill="#FBF3CF"/><path d="M1000 1414H810C800 1350 900 1360 930 1300C950 1260 960 1250 1000 1250Z" fill="#E8E2F5"/>');
      s.text(500, 74, 'DAILY', 48, { font: 'Oswald', weight: 700, at: 'middle', fill: '#4A3C8C' });
      s.text(500, 140, 'PRODUCTIVITY PLANNER', 62, { font: 'Oswald', weight: 700, at: 'middle', fill: '#B8325E' });
      s.rect(280, 164, 440, 48, '#F9E27A', s.ink, 4);
      s.text(296, 196, 'Date:', 24, { weight: 700 }); s.field('date', 'date', 'Date', 364, 171, 348, 34);
      const card = (x, y, w, h, shade) => { s.rect(x - 6, y + 6, w, h, shade, s.line); s.rect(x, y, w, h, '#fff', s.line); };
      const tab = (x, y, w, t, tint) => { s.raw(`<path d="M${x - 16} ${y}L${x} ${y - 20}V${y}Z" fill="${s.ink}"/>`); s.bar(x, y - 22, w, 44, t, tint, { stroke: s.ink, weight: 700, size: 22 }); };
      card(60, 256, 880, 150, '#C9BCEB'); tab(100, 256, 250, 'Goal for the day', '#C9BCEB');
      s.area('goal', 'Goal for the day', 72, 284, 856, 114);
      card(60, 450, 880, 438, '#EBA9BD');
      tab(92, 450, 100, 'Time', '#9FDFE4'); tab(290, 450, 110, 'Task', '#FAD3A5'); tab(502, 450, 150, 'How long', '#A5E0B0'); tab(730, 450, 150, 'Progress', '#F3AFCB');
      s.values = {};
      ['9:00 AM', '10:00 AM', '11:00 AM', '1:00 PM', '3:30 PM', '5:00 PM', '6:00 PM', '7:30 PM'].forEach((t, i) => {
        const n = i + 1, y = 526 + i * 49;
        s.write(`task-${n}-time`, `Task ${n}: time`, 76, y, 122); s.values[`task-${n}-time`] = t;
        s.write(`task-${n}`, `Task ${n}`, 212, y, 290);
        s.write(`task-${n}-long`, `Task ${n}: how long`, 516, y, 156);
        for (const p of range(5)) s.tick(`task-${n}-progress-${p}`, `Task ${n}: progress ${p}`, 690 + (p - 1) * 48, y - 37, 38, { round: true, type: 'rate', group: `task-${n}-progress`, value: p });
      });
      card(60, 940, 430, 436, '#A5E0B0'); tab(150, 940, 220, 'Top priorities', '#A5E0B0');
      for (const i of range(7)) {
        const y = 1012 + (i - 1) * 56, pts = range(10).map((k) => { const a = (k - 1) * Math.PI / 5 - Math.PI / 2, r = k % 2 ? 19 : 8.5; return `${(95 + r * Math.cos(a)).toFixed(1)},${(y - 18 + r * Math.sin(a)).toFixed(1)}`; });
        s.raw(`<polygon points="${pts.join(' ')}" fill="none" stroke="${s.line}" stroke-width="2" stroke-linejoin="round"/>`);
        s.field('tick', `priority-${i}-done`, `Priority ${i} done`, 76, y - 37, 38, 38);
        s.write(`priority-${i}`, `Priority ${i}`, 126, y, 350);
      }
      card(516, 940, 424, 436, '#FAD3A5'); tab(604, 940, 240, 'Notes & reminders', '#FAD3A5');
      s.ruled('notes', 'Notes and reminders', 532, 964, 392, 8, 49);
      return s;
    },
    blocks: [
      ['h', 'Goal for the day'], ['t'],
      ['text', 'Tasks', 'Time', ['9:00 AM', '10:00 AM', '11:00 AM', '1:00 PM', '3:30 PM', '5:00 PM', '6:00 PM', '7:30 PM'], ['Task', 'How long', 'Progress']],
      ['h', 'Top priorities'], ['c'], ['c'], ['c'], ['c'], ['c'], ['c'], ['c'], ['h', 'Notes & reminders'], ['t'],
    ],
  },
  {
    id: 'personal-organizer', name: 'Floral Personal Organizer', category: 'Planner Essentials', apps: ALL,
    blurb: 'To-dos, goals, contacts, meals, water, cleaning and shopping',
    draw() {
      const s = new Sheet({ font: 'Nunito', bg: '#FFFDFA', ink: '#22384A', line: '#8FA0A8', mark: '#3F7391' });
      const [blue, rose, lilac, butter] = ['#DCECEF', '#FAE6E0', '#ECE5F5', '#FBF4D9'];
      const WIDE = 'M0 0C-34 -22 -32 -58 -10 -62Q0 -56 10 -62C32 -58 34 -22 0 0Z';
      const bloom = (x, y, k, color) => flower(s, x, y, k, color, 7, WIDE);
      for (const [x, y, turn, k, c] of [
        [150, 60, 72, 1.3, '#3E6C84'], [120, 120, 118, 1, '#9DB9C3'], [850, 50, -78, 1.3, '#9DB9C3'], [945, 130, 172, 1.2, '#3E6C84'], [890, 90, -128, 0.9, '#6E93A5'],
        [90, 300, 62, 0.9, '#3E6C84'], [40, 480, 20, 0.9, '#9DB9C3'], [60, 720, 14, 1, '#6E93A5'], [70, 900, 32, 1, '#3E6C84'], [30, 1080, 24, 1.1, '#9DB9C3'], [110, 1230, 10, 1.1, '#3E6C84'],
        [180, 1350, 84, 1.4, '#3E6C84'], [330, 1385, 78, 1.2, '#9DB9C3'], [960, 1290, 6, 1.2, '#3E6C84'], [850, 1385, -70, 1.1, '#9DB9C3'], [905, 1330, -14, 0.8, '#6E93A5'],
      ]) sprig(s, x, y, turn, k, c);
      for (const [x, y, k, c] of [[82, 72, 1.35, '#BFD8DE'], [935, 62, 1.15, '#7FA8BF'], [30, 215, 0.9, '#F7DDD0'], [44, 390, 1.35, '#F6CDB9'], [36, 610, 1.05, '#C9DFE2'], [38, 810, 1.15, '#CFC6E2'], [34, 1010, 0.95, '#F7DDD0'], [40, 1170, 0.9, '#F6CDB9'], [82, 1330, 1.45, '#BFD8DE'], [928, 1362, 0.9, '#F7DDD0'], [845, 1392, 0.8, '#7FA8BF']]) bloom(x, y, k, c);
      for (const [x, y, r] of [[420, 40, 5], [470, 66, 3], [540, 34, 4], [600, 58, 7], [650, 30, 3], [500, 1370, 6], [560, 1392, 3], [620, 1356, 4], [680, 1384, 7], [735, 1362, 3]]) s.raw(`<circle cx="${x}" cy="${y}" r="${r}" fill="#B9AFA6"/>`);
      s.text(520, 170, 'Personal', 90, { font: 'Great Vibes', at: 'middle' });
      s.text(540, 240, 'ORGANIZER PLANNER', 62, { font: 'Oswald', weight: 700, at: 'middle' });
      s.labelled('date', 'Date', 190, 256, 312, 570, { type: 'date' });
      DAYS.forEach((d, i) => {
        s.tick(`weekday-${i + 1}`, d, 606 + i * 49, 274, 40, { round: true, type: 'pick', group: 'weekday', value: i + 1 });
        s.text(626 + i * 49, 301, d[0], 19, { at: 'middle' });
      });
      const [a, b, c] = [190, 444, 698], w = 242;
      const list = (id, t, x, y, n, tint) => {
        s.rect(x, y, w, n * 46 + 48, tint);
        s.text(x + w / 2, y + 28, t, 22, { weight: 700, at: 'middle' });
        for (const i of range(n)) s.todo(`${id}-${i}`, `${t} ${i}`, x + 8, y + 38 + i * 46, w - 16, 32, { round: true, fill: '#fff' });
      };
      list('todo', 'To do', a, 330, 10, blue); list('goal', "Today's goals", b, 330, 4, rose); list('contact', 'Contact', c, 330, 4, lilac);
      s.rect(b, 574, 496, 264, butter);
      ['Breakfast', 'Lunch', 'Dinner'].forEach((t, i) => {
        s.text(b + 83 + i * 165, 602, t, 21, { weight: 700, at: 'middle' });
        s.area(t.toLowerCase(), t, b + 6 + i * 165, 610, 154, 112);
        if (i) s.rule(b + i * 165, 584, b + i * 165, 722);
      });
      s.rule(b + 10, 728, b + 486);
      s.text(b + 14, 756, 'Snacks', 21, { weight: 700 }); s.area('snacks', 'Snacks', b + 8, 762, 226, 70);
      s.text(c + 6, 756, 'Water', 21, { weight: 700 });
      for (const n of range(7)) { const x = c + 2 + (n - 1) * 34; drop(s, x, 776, 0.78); s.field('rate', `water-${n}`, `Water ${n}`, x, 776, 33, 33, { group: 'water', value: n, tint: WATER }); }
      list('schedule', 'Schedule', a, 850, 8, lilac); list('clean', 'Clean', b, 850, 4, blue); list('buy', 'Buy', c, 850, 4, rose);
      s.rect(b, 1094, 496, 172, butter);
      s.text(b + 14, 1122, 'Notes', 21, { weight: 700 }); s.ruled('notes', 'Notes', b + 14, 1126, 468, 3, 44);
      return s;
    },
    blocks: [
      ['h', 'To do'], ['c'], ['c'], ['c'], ['c'], ['c'], ['h', "Today's goals"], ['c'], ['c'], ['c'], ['h', 'Contact'], ['c'], ['c'],
      ['text', 'Meals', '', ['Breakfast', 'Lunch', 'Dinner', 'Snacks'], ['What I ate']], ['tick', 'Water', '', ['Today'], range(7).map(String)],
      ['h', 'Schedule'], ['c'], ['c'], ['c'], ['c'], ['h', 'Clean'], ['c'], ['c'], ['h', 'Buy'], ['c'], ['c'], ['c'], ['h', 'Notes'], ['t'],
    ],
  },
  {
    id: 'self-care-day', name: 'Self-Care Day', category: 'Health & Wellness', apps: ALL,
    blurb: 'A self-care checklist with workout, sleep, water and mood',
    draw() {
      const s = new Sheet({ font: 'Nunito', bg: '#FFFDFB', ink: '#3B3A46', line: '#A6A2A8', mark: '#2F9C95' });
      s.rect(0, 0, 1000, 190, '#C9BFE6');
      s.raw(`<circle cx="905" cy="40" r="120" fill="#F2B65A"/><path d="M0 0H520C590 40 560 130 650 140C730 148 770 160 800 190H0Z" fill="#EE8157"/><path d="M520 -4C590 40 560 130 650 140C730 148 770 160 804 194" fill="none" stroke="#fff" stroke-width="6"/>`);
      for (const [x, y, turn, k, c] of [[830, 204, -16, 1.5, '#2F9C95'], [905, 204, 24, 1.7, '#1F7F7A'], [975, 200, 4, 1.2, '#2F9C95']]) sprig(s, x, y, turn, k, c);
      s.text(60, 100, 'SELF-CARE', 72, { font: 'Poppins', weight: 700, fill: '#fff' }); s.text(60, 156, 'DAY PLANNER', 44, { font: 'Poppins', weight: 600, fill: '#fff' });
      s.labelled('date', 'Date', 60, 126, 246, 540, { type: 'date' }); weekdays(s, 590, 210, 51, 40);
      s.rule(60, 270, 940); s.text(500, 311, 'CHECKLIST', 32, { weight: 700, at: 'middle', gap: 6 }); s.rule(60, 326, 940);
      s.values = {};
      const item = (id, label, x, y, w, t) => { s.todo(id, label, x, y, w, 32, { round: true }); if (t) s.values[id] = t; };
      ['Make my bed', 'Skincare', 'Eat a healthy meal', 'Go for a walk', 'Listen to music', 'Social media break', '', '', '',
        'Long shower or bath', 'Face mask', 'Quiet time', 'Watch something fun', 'Read a few pages', 'No phone before bed', '', '', '']
        .forEach((t, i) => item(`care-${i + 1}`, `Checklist ${i + 1}`, i < 9 ? 60 : 515, 376 + (i % 9) * 48, 425, t));
      s.rule(60, 784, 940); s.rule(500, 784, 500, 1376);
      const head = (x, y, t) => s.text(x, y, t, 25, { weight: 700 });
      head(60, 822, 'Workout');
      ['Cardio', 'Stretch', 'Yoga', 'Weights', 'Rest day', 'Other'].forEach((t, i) => item(`workout-${i + 1}`, `Workout ${i + 1}`, i < 3 ? 60 : 280, 874 + (i % 3) * 48, 200, t));
      s.rule(60, 994, 500); head(60, 1030, 'What made me happy today'); s.ruled('happy', 'What made me happy today', 60, 1040, 420, 8, 42);
      const row = (id, t, y, d) => {
        head(520, y, t);
        for (const n of range(8)) {
          const x = 520 + (n - 1) * 53;
          s.raw(`<path transform="translate(${x} ${y + 14})" d="${d}" fill="#fff" stroke="${s.line}" stroke-width="2.4" stroke-linejoin="round"/>`);
          s.field('rate', `${id}-${n}`, `${t} ${n}`, x, y + 14, 46, 46, { group: id, value: n, tint: id === 'water' ? WATER : GOLD });
          s.text(x + 23, y + 82, n, 19, { at: 'middle' });
        }
      };
      row('sleep', 'Hours of sleep', 822, 'M27 5A18 18 0 1 0 41 31A15 15 0 0 1 27 5Z'); s.rule(500, 920, 940);
      row('water', 'Glasses of water', 956, 'M8 5H38L34 42H12ZM10 17H36'); s.rule(500, 1054, 940);
      head(520, 1090, 'Mood'); s.faces('mood', 520, 1104, 88, 66);
      ['Great', 'Good', 'Okay', 'Low', 'Awful'].forEach((t, i) => s.text(553 + i * 88, 1194, t, 19, { at: 'middle' })); s.rule(500, 1212, 940);
      head(520, 1248, 'A kind note to myself'); s.ruled('note', 'A kind note to myself', 520, 1250, 420, 3, 42);
      return s;
    },
    blocks: [
      ['tick', 'Self-care checklist', '', ['Make my bed', 'Skincare', 'Eat a healthy meal', 'Go for a walk', 'Listen to music', 'Social media break', 'Quiet time', 'Read a few pages', 'No phone before bed'], ['Done']],
      ['tick', 'Workout', '', ['Cardio', 'Stretch', 'Yoga', 'Weights', 'Rest day', 'Other'], ['Done']],
      ['tick', 'Sleep and water', '', ['Hours of sleep', 'Glasses of water'], range(8).map(String)], ['tick', 'Mood', '', ['Today'], ['😄', '🙂', '😐', '😔', '😣']],
      ['h', 'What made me happy today'], ['t'], ['h', 'A kind note to myself'], ['t'],
    ],
  },
  {
    id: 'reflect-affirm', name: 'Reflection & Affirmation', category: 'Diary & Journaling', apps: ALL,
    blurb: 'How today felt, what I achieved and words to hold on to',
    draw() {
      const s = new Sheet({ font: 'Poppins', bg: '#FBF9F4', ink: '#35332F', line: '#A9A396', mark: '#A5835A' });
      const spark = (x, y, k) => s.raw(`<path transform="translate(${x} ${y}) scale(${k})" d="M0 -30Q3 -3 24 0Q3 3 0 30Q-3 3 -24 0Q-3 -3 0 -30Z" fill="#DDD3BF"/>`);
      spark(105, 88, 1.2); spark(895, 88, 1.2); spark(150, 50, 0.5); spark(850, 126, 0.5);
      s.text(500, 112, 'Reflect & Affirm', 82, { font: 'Playfair Display', weight: 700, at: 'middle' });
      s.labelled('date', 'Date', 60, 130, 196, 530, { type: 'date' }); weekdays(s, 575, 158, 54, 42);
      const head = (x, y, t, at) => s.text(x, y, t, 25, { weight: 600, at });
      head(60, 250, 'How did I feel today?'); s.ruled('feel', 'How did I feel today?', 60, 260, 880, 6, 48);
      head(60, 602, 'Today I achieved'); for (const i of range(7)) s.todo(`achieved-${i}`, `Achieved ${i}`, 60, 656 + (i - 1) * 50, 420, 34, { round: true });
      s.rect(60, 996, 420, 370, '#fff', s.line, 20); head(270, 1040, 'Things that made me happy', 'middle'); s.area('happy', 'Things that made me happy', 78, 1056, 384, 296);
      s.raw(`<path d="M520 1066V800A210 210 0 0 1 940 800V1066Z" fill="#fff" stroke="${s.line}" stroke-width="2.4"/>`);
      head(730, 672, "Today's affirmation", 'middle'); s.area('affirmation', "Today's affirmation", 556, 704, 348, 346);
      head(520, 1126, 'Notes to myself'); for (const i of range(4)) s.todo(`note-${i}`, `Note to myself ${i}`, 520, 1180 + (i - 1) * 56, 420, 34, { round: true });
      s.rect(0, 1390, 1000, 24, '#E4DBC9');
      return s;
    },
    blocks: [['h', 'How did I feel today?'], ['t'], ['h', 'Today I achieved'], ['c'], ['c'], ['c'], ['c'], ['h', "Today's affirmation"], ['t'], ['h', 'Things that made me happy'], ['t'], ['h', 'Notes to myself'], ['c'], ['c'], ['c']],
  },
  {
    id: 'adhd-day', name: 'ADHD Focus Day', category: 'Planner Essentials', apps: ALL,
    blurb: 'One focus, small routines, self-care reminders and a timed list',
    draw() {
      const s = new Sheet({ font: 'Patrick Hand', bg: '#FFFEFC', ink: '#2F2B3A', line: '#7E7889', mark: '#7A4FB5' });
      const [lilac, green, lemon, peach, pink, sand, blue] = ['#DCC8F0', '#C9EBC4', '#FAEDA6', '#F9CDB8', '#FADDDD', '#FBE3B0', '#BFE0EA'];
      const card = (x, y, w, h, c, r = 0) => s.rect(x, y, w, h, c, s.ink, r, 2.4);
      s.text(500, 92, 'ADHD FOCUS DAY', 70, { font: 'Poppins', weight: 700, at: 'middle' });
      s.raw(`<path d="M50 120H950V192${range(30).map((i) => `l-15 ${i % 2 ? 14 : -14}l-15 ${i % 2 ? -14 : 14}`).join('')}Z" fill="${lilac}" stroke="${s.ink}" stroke-width="2.4" stroke-linejoin="round"/>`);
      s.labelled('date', 'Date', 72, 134, 172, 560, { type: 'date', size: 30 }); weekdays(s, 596, 134, 50, 40);
      s.raw(`<path d="M96 232H480V424H50V278Z" fill="${green}" stroke="${s.ink}" stroke-width="2.4" stroke-linejoin="round"/><path d="M96 232L92 274L50 278" fill="#fff" stroke="${s.ink}" stroke-width="2.4" stroke-linejoin="round"/>`);
      const head = (x, y, t) => s.text(x, y, t, 31, { at: 'middle' });
      head(275, 270, "Today's focus"); s.ruled('focus', "Today's focus", 74, 282, 384, 3, 44);
      s.raw(`<path d="M532 232H928L950 328L928 424H532L510 328Z" fill="${lemon}" stroke="${s.ink}" stroke-width="2.4" stroke-linejoin="round"/>`);
      head(730, 266, 'Self-care reminders');
      [['Call', 'M14 11l6 -2l4 8l-4 4q3 6 8 8l4 -4l8 4l-2 7q-3 3 -8 1Q16 32 12 18Q11 13 14 11Z'], ['Drink', 'M15 11H33L30 38H18ZM16 20H32'], ['Wash', 'M9 25H39V28Q38 37 30 37H18Q10 37 9 28ZM14 25V13Q15 9 19 11'], ['Teeth', 'M14 12Q19 9 24 13Q29 9 34 12Q38 19 33 27L31 38Q27 38 26 29Q24 26 22 29Q21 38 17 38L15 27Q10 19 14 12Z'], ['Sun', 'M24 17a7 7 0 1 0 .1 0M24 8V12M24 36V40M8 24H12M36 24H40M13 13L16 16M32 32L35 35M35 13L32 16M16 32L13 35'],
        ['Breathe', 'M9 19H29Q35 18 33 13Q30 9 27 13M9 25H36Q42 27 38 32Q34 34 33 30M9 31H24Q29 33 26 37'], ['Pills', 'M16 10H32V15H16ZM18 15V38H30V15M24 21V31M19 26H29'], ['Move', 'M9 25H16L20 14L27 35L31 25H39'], ['Pet', 'M24 25q-10 7 -8 11q3 3 8 0q5 3 8 0q2 -4 -8 -11M13 20v3M20 13v4M28 13v4M35 20v3'], ['Tidy', 'M32 9L23 25M17 24L29 30L26 39L10 34Z']]
        .forEach(([t, d], i) => {
          const x = 550 + (i % 5) * 78, y = 276 + Math.floor(i / 5) * 71;
          s.tick(`care-${i + 1}`, `Self-care: ${t}`, x, y, 48, { round: true, fill: '#fff' });
          s.raw(`<path transform="translate(${x} ${y})" d="${d}" fill="none" stroke="${s.ink}" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/>`);
          s.text(x + 24, y + 65, t, 19, { at: 'middle' });
        });
      card(50, 446, 900, 160, '#fff'); s.rect(50, 446, 900, 42, peach, s.ink, 0, 2.4);
      ['Do now', 'Do later', 'Ask for help'].forEach((t, i) => { head(200 + i * 300, 477, t); if (i) s.rule(50 + i * 300, 446, 50 + i * 300, 606, 2.4, s.ink); s.area(['now', 'later', 'help'][i], t, 60 + i * 300, 494, 280, 106); });
      const routine = (id, t, y, c) => { card(50, y, 420, 252, c, 14); head(260, y + 38, t); for (const i of range(4)) s.todo(`${id}-${i}`, `${t} ${i}`, 66, y + 92 + (i - 1) * 47, 386, 32, { round: true, fill: '#fff' }); };
      routine('morning', 'Morning routine', 630, pink); routine('evening', 'Evening routine', 904, sand);
      s.rect(58, 1186, 420, 196, '#fff', s.ink, 0, 2); card(50, 1178, 420, 196, blue); head(260, 1212, 'Empty my head'); s.area('thoughts', 'Empty my head', 62, 1222, 396, 144);
      card(496, 630, 454, 744, lemon); head(568, 668, 'Time'); head(800, 668, 'To do');
      s.values = {};
      ['6:00 AM', '7:30 AM', '9:00 AM', '10:30 AM', '11:30 AM', '12:30 PM', '2:00 PM', '3:00 PM', '3:30 PM', '5:00 PM', '6:30 PM', '7:00 PM', '9:00 PM', '10:30 PM'].forEach((t, i) => {
        const y = 716 + i * 49, id = `task-${i + 1}`;
        s.write(`${id}-time`, `Task ${i + 1}: time`, 512, y, 116); s.values[`${id}-time`] = t;
        s.todo(id, `Task ${i + 1}`, 640, y, 296, 32, { round: true, fill: '#fff' });
      });
      return s;
    },
    blocks: [
      ['h', "Today's focus"], ['t'], ['tick', 'Self-care reminders', '', ['Call someone', 'Drink water', 'Wash', 'Brush teeth', 'Get some sun', 'Breathe', 'Take pills', 'Move', 'Feed the pet', 'Tidy up'], ['Done']],
      ['text', 'Sort it', '', ['Do now', 'Do later', 'Ask for help'], ['What']], ['h', 'Morning routine'], ['c'], ['c'], ['c'], ['c'],
      ['text', 'Timed list', 'Time', ['6:00 AM', '7:30 AM', '9:00 AM', '10:30 AM', '11:30 AM', '12:30 PM', '2:00 PM', '3:00 PM', '5:00 PM', '6:30 PM', '9:00 PM'], ['To do']],
      ['h', 'Evening routine'], ['c'], ['c'], ['c'], ['c'], ['h', 'Empty my head'], ['t'],
    ],
  },
  {
    id: 'morning-night', name: 'Morning & Night Routine', category: 'Health & Wellness', apps: ALL,
    blurb: 'A timed routine to start the day and one to end it',
    draw() {
      const s = new Sheet({ font: 'Nunito', bg: '#1C9A98', ink: '#23424A', line: '#B4C4C6', mark: '#E08B3E' });
      s.raw('<g fill="none" stroke="#8FD6CF" stroke-width="4"><circle cx="1000" cy="0" r="90"/><circle cx="1000" cy="0" r="115"/><circle cx="1000" cy="0" r="140"/><circle cx="0" cy="700" r="52"/><circle cx="0" cy="700" r="74"/></g><path d="M20 24L88 14L34 82L104 66L52 134" fill="none" stroke="#F6E07A" stroke-width="13" stroke-linecap="round" stroke-linejoin="round"/>');
      s.raw('<path d="M130 52Q500 26 868 48Q884 92 860 142Q500 160 142 140Q112 96 130 52Z" fill="#127674"/>');
      s.text(500, 120, 'Morning & Night Routine', 55, { font: 'Poppins', weight: 700, at: 'middle', fill: '#fff' });
      s.values = {};
      const part = (id, t, y, rows) => {
        s.rect(56, y, 888, 570, '#fff', 'none', 28); s.text(530, y + 78, t, 68, { font: 'Great Vibes', at: 'middle' });
        rows.forEach(([time, what], i) => {
          const n = i + 1, at = y + 146 + i * 62;
          s.write(`${id}-${n}-time`, `${t} ${n}: time`, 104, at, 150); s.values[`${id}-${n}-time`] = time;
          s.write(`${id}-${n}`, `${t} ${n}`, 284, at, 612); s.values[`${id}-${n}`] = what;
        });
      };
      part('morning', 'Morning Routine', 196, [['6:00 AM', 'Wake up'], ['6:15 AM', 'Water and skincare'], ['6:30 AM', 'Short workout'], ['7:00 AM', 'Shower and get ready'], ['7:30 AM', 'Healthy breakfast'], ['8:00 AM', 'Plan the day'], ['8:30 AM', 'Start work']]);
      part('night', 'Night Routine', 800, [['8:00 PM', 'Slow down'], ['8:15 PM', 'Light stretching'], ['8:30 PM', 'Skincare'], ['9:00 PM', 'Write in my diary'], ['9:30 PM', 'Get ready for tomorrow'], ['9:45 PM', 'Read or listen to something calm'], ['10:00 PM', 'Go to sleep']]);
      s.raw(`<g fill="none" stroke="${s.ink}" stroke-width="3.4" stroke-linecap="round"><circle cx="262" cy="252" r="16"/>${range(8).map((i) => { const a = i * Math.PI / 4; return `<path d="M${(262 + 24 * Math.cos(a)).toFixed(1)} ${(252 + 24 * Math.sin(a)).toFixed(1)}L${(262 + 34 * Math.cos(a)).toFixed(1)} ${(252 + 34 * Math.sin(a)).toFixed(1)}"/>`; }).join('')}<path d="M286 830A28 28 0 1 0 310 872A24 24 0 0 1 286 830Z" stroke-linejoin="round"/></g>`);
      const smile = (x, y) => s.raw(`<g fill="${s.ink}"><circle cx="${x - 14}" cy="${y}" r="3.6"/><circle cx="${x + 14}" cy="${y}" r="3.6"/><path d="M${x - 7} ${y + 6}Q${x} ${y + 14} ${x + 7} ${y + 6}" fill="none" stroke="${s.ink}" stroke-width="3" stroke-linecap="round"/></g>`);
      s.raw(`<polygon points="${range(28).map((i) => { const a = i * Math.PI / 14, r = i % 2 ? 62 : 48; return `${(84 + r * Math.cos(a)).toFixed(1)},${(212 + r * Math.sin(a)).toFixed(1)}`; }).join(' ')}" fill="#F7CF4B"/><circle cx="84" cy="212" r="42" fill="#FBE08A"/>`); smile(84, 208);
      const cloud = (x, y, k) => s.raw(`<g transform="translate(${x} ${y}) scale(${k})" fill="#F3F8FA" stroke="#C6DDE2" stroke-width="3"><path d="M-62 34a28 28 0 0 1 4 -56a38 38 0 0 1 70 -14a30 30 0 0 1 48 28a22 22 0 0 1 -4 42Z"/></g>`);
      cloud(900, 210, 1); smile(898, 214);
      for (const [x, y, k] of [[62, 812, 0.42], [100, 796, 0.3], [44, 856, 0.28]]) flower(s, x, y, k, '#F4DFB4', 6, 'M0 0C-34 -22 -32 -58 -10 -62Q0 -56 10 -62C32 -58 34 -22 0 0Z');
      ['#F2A7A0', '#F8CF7E', '#A6D8A8', '#A9C9EE'].forEach((c, i) => s.raw(`<path d="M${824 + i * 11} 1392A${66 - i * 11} ${66 - i * 11} 0 0 1 ${956 - i * 11} 1392" fill="none" stroke="${c}" stroke-width="11"/>`));
      cloud(836, 1394, 0.42); cloud(952, 1394, 0.42);
      return s;
    },
    blocks: [
      ['text', 'Morning routine', 'Time', ['6:00 AM', '6:15 AM', '6:30 AM', '7:00 AM', '7:30 AM', '8:00 AM', '8:30 AM'], ['What I do']],
      ['text', 'Night routine', 'Time', ['8:00 PM', '8:15 PM', '8:30 PM', '9:00 PM', '9:30 PM', '9:45 PM', '10:00 PM'], ['What I do']],
    ],
  },
  {
    id: 'mindful-day', name: 'Mindful Day Journal', category: 'Diary & Journaling', apps: ALL,
    blurb: 'Morning intentions, evening wins and a score for the day',
    draw() {
      const s = new Sheet({ font: 'Poppins', bg: '#DDA06A', ink: '#5B2F1E', line: '#B79A88', mark: '#B4562F' });
      s.raw('<path d="M0 0H190Q150 80 80 100Q50 170 0 190Z" fill="#F4E0C4"/><path d="M0 1414V1250Q70 1260 100 1330Q170 1350 190 1414Z" fill="#F4E0C4"/><g fill="none" stroke="#B9763F" stroke-width="3"><circle cx="1000" cy="0" r="70"/><circle cx="1000" cy="0" r="95"/><circle cx="1000" cy="0" r="120"/></g>');
      s.rect(44, 44, 912, 1326, '#FFFDFA', 'none', 30);
      s.text(78, 136, 'mindful', 92, { font: 'Great Vibes' }); s.text(338, 130, 'DAY JOURNAL', 60, { weight: 700 });
      for (const [x, y, k] of [[862, 84, 1], [900, 112, 0.7], [896, 66, 0.5]]) s.raw(`<path transform="translate(${x} ${y}) scale(${k})" d="M0 -22Q3 -3 18 0Q3 3 0 22Q-3 3 -18 0Q-3 -3 0 -22Z" fill="#8A4327"/>`);
      s.labelled('date', 'Date', 80, 150, 204, 520, { type: 'date' }); weekdays(s, 560, 168, 53, 40);
      const head = (x, y, t) => s.text(x, y, t, 23, { weight: 600, at: 'middle' });
      const list = (id, t, x, y) => { head(x + 202, y, t); for (const i of range(4)) s.todo(`${id}-${i}`, `${t} ${i}`, x, y + 48 + (i - 1) * 45, 405, 28, { round: true }); };
      s.text(80, 264, 'in the morning', 50, { font: 'Great Vibes' }); s.text(360, 260, 'Start with a kind thought', 25);
      head(500, 304, 'Today I am grateful for'); s.rect(80, 316, 840, 124, 'none', s.line); s.area('grateful', 'Today I am grateful for', 88, 322, 824, 112);
      list('feel', 'How I want to feel', 80, 480); list('do', 'What I want to get done', 515, 480);
      s.text(80, 728, 'before bed', 50, { font: 'Great Vibes' }); s.text(300, 724, 'Look back on the day', 25);
      s.raw('<path transform="translate(584 692)" d="M22 4A17 17 0 1 0 36 28A14 14 0 0 1 22 4Z" fill="none" stroke="#8A4327" stroke-width="2.6" stroke-linejoin="round"/>');
      head(282, 772, 'Wins, big or small'); head(718, 772, 'What made me smile');
      for (const i of range(3)) { const y = 820 + (i - 1) * 45; s.text(84, y - 6, i, 23, { weight: 600 }); s.write(`win-${i}`, `Win ${i}`, 112, y, 373); }
      s.ruled('smile', 'What made me smile', 515, 775, 405, 3, 45);
      list('tomorrow', 'Tomorrow I look forward to', 80, 954); head(718, 954, 'How I feel going to bed'); s.rect(515, 968, 405, 170, 'none', s.line); s.area('bed', 'How I feel going to bed', 523, 974, 389, 158);
      head(282, 1192, 'My score for the day'); s.numbers('score', 'Score for the day', 80, 1210, 10, 41, 38);
      s.text(718, 1196, 'notes & thoughts', 48, { font: 'Great Vibes', at: 'middle' }); s.ruled('notes', 'Notes and thoughts', 515, 1208, 405, 3, 46);
      for (const [x, y, turn, k, c] of [[110, 1366, -18, 0.9, '#C98A55'], [150, 1368, 6, 1, '#8A4327'], [190, 1368, 30, 0.8, '#C98A55']]) sprig(s, x, y, turn, k, c);
      return s;
    },
    blocks: [
      ['h', 'Today I am grateful for'], ['t'], ['h', 'How I want to feel'], ['c'], ['c'], ['h', 'What I want to get done'], ['c'], ['c'], ['c'],
      ['h', 'Wins, big or small'], ['c'], ['c'], ['c'], ['h', 'What made me smile'], ['t'], ['h', 'Tomorrow I look forward to'], ['c'], ['c'], ['h', 'How I feel going to bed'], ['t'],
      ['tick', 'My score for the day', '', ['Today'], range(10).map(String)], ['h', 'Notes & thoughts'], ['t'],
    ],
  },
  {
    id: 'goal-planning', name: 'Goal Planning', category: 'Planning & Organization', apps: ALL,
    blurb: 'Five goals, what gets in the way and how I will celebrate',
    draw() {
      const s = new Sheet({ font: 'Patrick Hand', bg: '#FFFEFB', ink: '#2B2A2E', line: '#9C9AA0', mark: '#D09A12' });
      s.raw('<g fill="none" stroke-linecap="round"><g stroke="#2B2A2E" stroke-width="8"><path d="M4 86A62 62 0 0 0 92 4"/><path d="M936 60A56 56 0 1 1 966 156"/><path d="M4 700A44 44 0 0 1 4 790"/><path d="M996 980A50 50 0 0 0 996 1080"/></g><g stroke="#F7E48C" stroke-width="12"><path d="M4 330A60 60 0 0 1 4 450"/><path d="M996 560A50 50 0 0 0 996 660"/><path d="M4 1350A60 60 0 0 1 70 1410"/></g></g>');
      s.raw('<path d="M212 48Q500 26 790 44Q808 90 786 136Q500 152 218 138Q196 92 212 48Z" fill="#FBEA8E"/>');
      s.text(500, 122, 'GOAL PLANNING', 84, { font: 'Oswald', weight: 700, at: 'middle' });
      s.rect(56, 166, 888, 1210, '#FFFEFB', s.ink, 0, 3);
      [['goal', 'My top 5 goals', 'why', 'Why it matters'], ['distraction', 'What distracts me', 'fix', 'How I will deal with it'], ['fear', 'What scares me', 'truth', 'What I tell myself instead'], ['done', 'Goals reached', 'reward', 'How I celebrate']].forEach(([a, A, b, B], k) => {
        const y = 210 + k * 298;
        s.text(84, y, A, 31); s.text(520, y, B, 31); s.rule(84, y + 12, 490, y + 12, 3); s.rule(520, y + 12, 916, y + 12, 3);
        for (const i of range(5)) {
          const at = y + 12 + i * 47;
          if (k) { s.text(86, at - 8, `${i}.`, 27); s.write(`${a}-${i}`, `${A} ${i}`, 118, at, 372); } else s.todo(`${a}-${i}`, `${A} ${i}`, 84, at, 406, 34);
          s.write(`${b}-${i}`, `${B} ${i}`, 520, at, 396);
        }
      });
      return s;
    },
    blocks: [
      ['text', 'My top 5 goals', '', ['1', '2', '3', '4', '5'], ['Goal', 'Why it matters']], ['text', 'What distracts me', '', ['1', '2', '3', '4', '5'], ['Distraction', 'How I will deal with it']],
      ['text', 'What scares me', '', ['1', '2', '3', '4', '5'], ['Fear', 'What I tell myself instead']], ['text', 'Goals reached', '', ['1', '2', '3', '4', '5'], ['Goal', 'How I celebrate']],
    ],
  },
  {
    id: 'habit-stars', name: 'Daily Habit Tracker', category: 'Health & Wellness', apps: ALL,
    blurb: 'Eighteen habits with a tick, stars, time spent and streak',
    draw() {
      const s = new Sheet({ font: 'Poppins', bg: '#FDFEFC', ink: '#22302A', line: '#83958A', mark: '#4F9D6B' });
      const green = '#CFE3D0', X = [48, 112, 452, 526, 744, 848, 952]; // number, habit, done, stars, time, streak
      s.text(48, 112, 'MY DAILY HABITS', 66, { weight: 700 });
      s.rect(660, 62, 292, 54, green, s.line, 27); s.text(684, 98, 'Date:', 24, { weight: 600 }); s.field('date', 'date', 'Date', 762, 68, 176, 42);
      s.rect(48, 146, 904, 52, green, s.line, 26);
      ['#', 'Habit', 'Done', 'How well?', 'Time', 'Streak'].forEach((t, i) => s.text((X[i] + X[i + 1]) / 2, 180, t, 22, { weight: 600, at: 'middle' }));
      for (const r of range(18)) {
        const y = 206 + (r - 1) * 65;
        s.rect(48, y, 904, 57, '#fff', s.line, 28); for (const x of X.slice(1, -1)) s.rule(x, y, x, y + 57, 2);
        s.text(83, y + 37, r, 23, { weight: 600, at: 'middle' });
        s.field('text', `habit-${r}`, `Habit ${r}`, 118, y + 5, 328, 47);
        s.tick(`habit-${r}-done`, `Habit ${r}: done`, 468, y + 8, 41, { round: true });
        s.stars(`habit-${r}-stars`, `Habit ${r} stars`, 531, y + 9, 42, 39);
        s.field('text', `habit-${r}-time`, `Habit ${r}: time`, 749, y + 5, 94, 47); s.field('text', `habit-${r}-streak`, `Habit ${r}: streak`, 853, y + 5, 80, 47);
      }
      return s;
    },
    blocks: [
      ['tick', 'My daily habits', 'Habit', range(18).map(String), ['Done', '★1', '★2', '★3', '★4', '★5']],
      ['text', 'Habit details', '', range(18).map(String), ['Habit', 'Time', 'Streak']],
    ],
  },
  {
    id: 'priority-day', name: 'Daily Priority Planner', category: 'Planner Essentials', apps: ALL,
    blurb: 'Ten jobs with time and priority, mood, energy and tomorrow',
    draw() {
      const s = new Sheet({ font: 'Patrick Hand', bg: '#FFFEFB', ink: '#2E2A33', line: '#8D8691', mark: '#D9825B' });
      const [PEACH, LILAC, CREAM, SAND] = ['#FBE6DA', '#ECE8F6', '#FCF4DA', '#F3EDE4'];
      const head = (x, y, t) => s.text(x, y, t, 32, { at: 'middle' });
      s.raw('<path d="M90 58Q480 22 912 52Q936 92 908 128Q500 150 98 132Q66 92 90 58Z" fill="#FBEDB5"/>'); s.text(500, 116, 'DAILY PRIORITY PLANNER', 80, { at: 'middle' });
      s.text(310, 190, 'Date', 32); s.rect(380, 156, 320, 46, LILAC, 'none', 10); s.field('date', 'date', 'Date', 388, 160, 304, 38);
      for (const [x, w, t, c] of [[40, 460, 'To do', PEACH], [514, 226, 'Time to finish', LILAC], [754, 206, 'Priority (1–10)', PEACH]]) { s.rect(x, 218, w, 548, c, 'none', 14); head(x + w / 2, 256, t); }
      for (const i of range(10)) {
        const y = 308 + (i - 1) * 49;
        s.text(58, y - 6, `${i}.`, 28); s.write(`todo-${i}`, `To do ${i}`, 98, y, 384); s.write(`time-${i}`, `To do ${i}: time`, 530, y, 194); s.write(`priority-${i}`, `To do ${i}: priority`, 770, y, 174);
      }
      s.rect(40, 782, 920, 218, SAND, 'none', 14); head(500, 818, 'Notes'); s.ruled('notes', 'Notes', 60, 826, 880, 4, 41);
      s.rect(40, 1016, 446, 156, CREAM, 'none', 14); head(263, 1052, "Today's mood"); s.faces('mood', 66, 1078, 82, 66);
      s.rect(40, 1188, 446, 190, PEACH, 'none', 14); head(263, 1226, 'How much energy I had');
      for (const i of range(10)) { const x = 58 + (i - 1) * 41.5; s.raw(`<path transform="translate(${x} 1248)" d="M24 2L6 32H18L11 60L34 25H21L30 2Z" fill="#FFFEFB" stroke="${s.ink}" stroke-width="2" stroke-linejoin="round"/>`); s.field('rate', `energy-${i}`, `Energy ${i * 10}%`, x, 1246, 39, 64, { group: 'energy', value: i, tint: GOLD }); }
      ['0%', '25%', '50%', '75%', '100%'].forEach((t, i) => s.text(76 + i * 93, 1350, t, 24, { at: 'middle' }));
      s.rect(502, 1016, 458, 236, CREAM, 'none', 14); head(731, 1052, 'For tomorrow'); for (const i of range(4)) { s.text(520, 1096 + (i - 1) * 46, `${i}.`, 28); s.write(`tomorrow-${i}`, `For tomorrow ${i}`, 558, 1102 + (i - 1) * 46, 384); }
      s.rect(502, 1268, 458, 110, LILAC, 'none', 14); s.field('area', 'words', 'My words for today', 530, 1276, 410, 96, { lineHeight: 48 / H }); s.values = { words: 'One thing at a time.\nSmall steps count.' };
      return s;
    },
    blocks: [
      ['text', 'To do', '', nums(10), ['Job', 'Time', 'Priority 1–10']], ['h', 'Notes'], ['t'], ['tick', "Today's mood", '', ['Today'], ['😄', '🙂', '😐', '😔', '😣']],
      ['tick', 'Energy', '', ['Today'], ['0%', '25%', '50%', '75%', '100%']], ['h', 'For tomorrow'], ['c'], ['c'], ['c'], ['c'],
    ],
  },
  {
    id: 'task-steps', name: 'Break It Down', category: 'Planning & Organization', apps: ALL,
    blurb: 'One big task split into three steps, with progress',
    draw() {
      const s = new Sheet({ font: 'Poppins', ink: '#26222A', line: '#8C8490', mark: '#C2558F' });
      const pink = '#F1BEDD', pale = '#FAE3F0';
      const tag = (x, y, w, t) => s.bar(x, y, w, 40, t, pink, { size: 21 });
      s.text(40, 108, 'BREAK IT DOWN', 74, { weight: 700 }); s.text(40, 168, 'One big task, three small steps', 25); s.labelled('date', 'Date', 600, 676, 172, 960, { type: 'date' });
      s.rect(40, 214, 920, 150, 'none', s.line); tag(280, 194, 440, 'THE TASK'); s.field('area', 'task', 'The task', 52, 240, 896, 118, { lineHeight: 56 / H });
      for (const c of range(3)) {
        const x = 40 + (c - 1) * 313;
        s.rect(x, 388, 294, 488, 'none', s.line); s.rect(x, 388, 294, 48, pink, s.line); s.text(x + 170, 420, `STEP ${c}`, 22, { weight: 600, at: 'middle' }); s.raw(`<path d="M${x + 14} 412l7 8l13 -16" fill="none" stroke="${s.ink}" stroke-width="3.500"/>`); s.rule(x + 48, 388, x + 48, 876);
        for (const i of range(10)) { const y = 436 + (i - 1) * 44; if (i > 1) s.rule(x, y, x + 294, y, 1.6); s.field('tick', `step-${c}-${i}-done`, `Step ${c}, part ${i} done`, x + 6, y + 4, 36, 36); s.field('text', `step-${c}-${i}`, `Step ${c}, part ${i}`, x + 52, y + 3, 238, 38); }
      }
      for (const [x, id, t] of [[40, 'priority', 'WHY IT MATTERS'], [510, 'needs', 'WHAT I NEED TO FINISH']]) { s.rect(x, 922, 450, 184, 'none', s.line); tag(x + 65, 902, 320, t); s.area(id, t[0] + t.slice(1).toLowerCase(), x + 10, 948, 430, 152); }
      s.bar(40, 1130, 260, 56, 'PROGRESS', '#fff', { size: 22, stroke: s.line });
      for (const i of range(10)) { const x = 324 + (i - 1) * 64.5; s.tick(`progress-${i}`, `Progress ${i * 10}%`, x, 1131, 54, { round: true, type: 'rate', group: 'progress', value: i, fill: pale }); s.text(x + 27, 1165, i * 10, 18, { at: 'middle' }); }
      s.rect(40, 1210, 920, 164, pale, s.line); s.rect(40, 1210, 130, 164, pink, s.line); s.text(105, 1300, 'NOTES', 22, { weight: 600, at: 'middle' }); s.area('notes', 'Notes', 182, 1216, 770, 152);
      return s;
    },
    blocks: [['h', 'The task'], ['t'], ...[1, 2, 3].flatMap((n) => [['h', `Step ${n}`], ['c'], ['c'], ['c'], ['c'], ['c']]), ['h', 'Why it matters'], ['t'], ['h', 'What I need to finish'], ['t'], ['tick', 'Progress', '', ['Done'], ['20%', '40%', '60%', '80%', '100%']], ['h', 'Notes'], ['t']],
  },
  {
    id: 'mom-tasks', name: 'Priority Tasks for Moms', category: 'Planning & Organization', apps: ALL,
    blurb: 'Nineteen tasks with a due date, for busy moms',
    draw() {
      const s = new Sheet({ font: 'Poppins', ink: '#3A2A2C', line: '#A08A88', mark: '#D9705F' });
      s.rect(0, 0, 1000, 206, '#F8C3B8'); s.rect(0, 1390, 1000, 24, '#F8C3B8');
      s.text(48, 94, 'Priority Tasks', 60, { weight: 600 }); s.bar(48, 120, 220, 54, 'For Moms', '#FFF9F6', { size: 30, r: 6 });
      sprig(s, 560, 188, -20, 0.8, '#E58F80'); sprig(s, 566, 188, 24, 0.7, '#EFA99B'); flower(s, 556, 178, 0.5, '#FFF1EC', 7);
      s.text(800, 112, 'Dear Mom,', 74, { font: 'Great Vibes', at: 'middle' }); s.text(800, 158, "you're doing great", 26, { font: 'Playfair Display', at: 'middle' });
      s.rect(48, 230, 904, 54, '#FDE9E4', s.line); s.text(82, 266, '✓', 28, { weight: 600, at: 'middle' }); s.text(440, 266, 'Task', 25, { weight: 600, at: 'middle' }); s.text(858, 266, 'Due', 25, { weight: 600, at: 'middle' });
      s.rect(48, 296, 904, 1064, 'none', s.line); s.rule(116, 296, 116, 1360); s.rule(764, 296, 764, 1360);
      for (const i of range(19)) { const y = 296 + (i - 1) * 56; if (i > 1) s.rule(48, y, 952, y); s.tick(`task-${i}-done`, `Task ${i} done`, 62, y + 8, 40, { round: true }); s.field('text', `task-${i}`, `Task ${i}`, 122, y + 6, 636, 45); s.field('text', `task-${i}-due`, `Task ${i}: due`, 770, y + 6, 176, 45); }
      return s;
    },
    blocks: [['h', 'Priority tasks'], ...range(8).map(() => ['c']), ['text', 'Due dates', '', nums(10), ['Task', 'Due']]],
  },
  {
    id: 'priority-matrix', name: 'Priority Matrix', category: 'Planning & Organization', apps: ALL,
    blurb: 'Urgent or not, important or not: four lists of eight',
    draw() {
      const s = new Sheet({ font: 'Poppins', ink: '#25302A', line: '#7F8F85', mark: '#4F9D6B' }), green = '#D8E9D9';
      s.text(500, 104, 'Priority Matrix', 78, { weight: 600, at: 'middle' });
      s.labelled('date', 'Date', 40, 118, 176, 500, { type: 'date' }); weekdays(s, 560, 134, 58, 50);
      s.rect(40, 206, 920, 1170, 'none', s.line, 0, 2.5); s.text(312, 240, 'Urgent', 27, { weight: 600, at: 'middle' }); s.text(740, 240, 'Can wait', 27, { weight: 600, at: 'middle' });
      const LISTS = [['now', 'Important and urgent', 'Do it today'], ['plan', 'Important, not urgent', 'Pick a day for it'], ['share', 'Urgent, not important', 'Ask for help'], ['treat', 'Neither one', 'Only as a treat']];
      LISTS.forEach(([id, sub, t], q) => {
        const x = q % 2 ? 530 : 100, y = q < 2 ? 256 : 816;
        s.rect(x, y, 430, 86, green); s.text(x + 215, y + 32, sub, 21, { at: 'middle' }); s.text(x + 215, y + 70, t, 26, { weight: 700, at: 'middle' });
        for (const i of range(8)) s.todo(`${id}-${i}`, `${t} ${i}`, x + 16, y + 140 + (i - 1) * 57, 396, 40, { round: true });
      });
      for (const y of [256, 342, 816, 902]) s.rule(y === 256 || y === 816 ? 40 : 100, y, 960, y); s.rule(100, 206, 100, 1376); s.rule(530, 206, 530, 1376);
      for (const [t, y] of [['Important', 536], ['Not important', 1096]]) { s.raw(`<g transform="translate(80 ${y}) rotate(-90)">`); s.text(0, 0, t, 28, { weight: 600, at: 'middle' }); s.raw('</g>'); }
      return s;
    },
    blocks: [['h', 'Do it today (important, urgent)'], ['c'], ['c'], ['c'], ['c'], ['h', 'Pick a day for it (important, not urgent)'], ['c'], ['c'], ['c'], ['c'], ['h', 'Ask for help (urgent, not important)'], ['c'], ['c'], ['c'], ['h', 'Only as a treat (neither one)'], ['c'], ['c'], ['c']],
  },
  {
    id: 'boho-week', name: 'Plan for My Week', category: 'Planner Essentials', apps: ALL,
    blurb: 'The week, priorities, a checklist and three habits, in earthy colours',
    draw() {
      const s = new Sheet({ font: 'Poppins', bg: '#E9E2D3', ink: '#3E2E22', line: '#94836F', mark: '#A8673B' }), brown = '#8A5A3C';
      s.raw(`<g fill="${brown}"><path d="M770 0H1000V250C950 240 968 176 916 160C850 142 772 150 782 78C786 44 776 20 770 0Z"/><path d="M0 1120C40 1140 36 1200 32 1260C30 1330 70 1392 300 1414H0Z"/></g><circle cx="30" cy="120" r="130" fill="#F2EDE1"/><circle cx="960" cy="1390" r="120" fill="#D8CDB8"/>`);
      const cross = (x, y, c) => s.raw(`<path transform="translate(${x} ${y})" d="M-13 -13Q0 -2 13 -13Q2 0 13 13Q0 2 -13 13Q-2 0 -13 -13Z" fill="none" stroke="${c}" stroke-width="3" stroke-linejoin="round"/>`);
      for (const i of range(9)) cross(34 + ((i - 1) % 3) * 38, 34 + Math.floor((i - 1) / 3) * 38, brown); cross(866, 76, '#F2EDE1'); for (const i of range(10)) s.raw(`<circle cx="${936 + (i % 2) * 24}" cy="${60 + Math.floor((i - 1) / 2) * 24}" r="5" fill="#F2EDE1"/>`);
      s.text(460, 130, 'Plan for my week', 92, { font: 'Great Vibes', at: 'middle' }); s.rect(44, 186, 912, 1194, '#FFFDF8', 'none', 28);
      s.labelled('week', 'Week of', 180, 296, 244, 820, { type: 'date' });
      ['MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT\nSUN'].forEach((t, i) => {
        const right = i % 2, x = right ? 512 : 100, y = 268 + Math.floor(i / 2) * 178, cx = right ? 900 : 100, id = t.slice(0, 3).toLowerCase(), label = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Weekend'][i];
        s.rect(x, y, 388, 162, 'none', s.line); s.raw(`<circle cx="${cx}" cy="${y + 81}" r="38" fill="#EADFCB"/>`); t.split('\n').forEach((p, k, all) => s.text(cx, y + 88 + (k - (all.length - 1) / 2) * 24, p, 20, { weight: 600, at: 'middle' }));
        s.ruled(id, label, right ? 528 : 150, y + 12, 322, 3, 45);
      });
      s.rect(80, 812, 410, 280, 'none', s.line); s.text(285, 850, 'PRIORITIES', 23, { weight: 600, at: 'middle' }); for (const i of range(5)) s.write(`priority-${i}`, `Priority ${i}`, 98, 896 + (i - 1) * 44, 374);
      s.rect(510, 812, 410, 280, 'none', s.line); s.text(715, 850, 'CHECKLIST', 23, { weight: 600, at: 'middle' }); for (const i of range(5)) s.todo(`check-${i}`, `Checklist ${i}`, 528, 896 + (i - 1) * 44, 374, 32);
      s.rect(80, 1112, 840, 46, '#EADFCB', s.line); s.text(265, 1143, 'HABITS', 23, { weight: 600, at: 'middle' }); DAYS.forEach((d, i) => s.text(500 + i * 66, 1143, d[0], 22, { weight: 600, at: 'middle' }));
      for (const r of range(3)) { const y = 1172 + (r - 1) * 64; s.rect(80, y, 374, 50, 'none', s.line); s.field('text', `habit-${r}`, `Habit ${r}`, 86, y + 4, 362, 42); DAYS.forEach((d, i) => s.tick(`habit-${r}-${d.toLowerCase()}`, `Habit ${r}, ${d}`, 477 + i * 66, y + 2, 46)); }
      return s;
    },
    blocks: [['text', 'My week', '', ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Weekend'], ['Plans']], ['h', 'Priorities'], ['t'], ['h', 'Checklist'], ['c'], ['c'], ['c'], ['c'], ['c'], ['tick', 'Habits', 'Habit', ['1', '2', '3'], ['M', 'T', 'W', 'Th', 'F', 'Sa', 'Su']]],
  },
  {
    id: 'routine-day', name: 'Daily Routine Planner', category: 'Planner Essentials', apps: ALL,
    blurb: 'Morning, afternoon and evening by the hour, with priorities',
    draw() {
      const s = new Sheet({ font: 'Patrick Hand', ink: '#2A2A33', line: '#8A8A94', mark: '#D98A3A' }); s.values = {};
      s.raw(`<g transform="translate(92 96)" fill="none" stroke="#C98A55" stroke-width="5" stroke-linecap="round"><circle r="36" fill="#FDF3E6"/><path d="M0 -20V0L14 8M-34 -34L-22 -44M34 -34L22 -44M-24 28L-32 40M24 28L32 40"/></g>`);
      s.text(150, 104, 'MY ROUTINE', 78); s.text(152, 146, 'morning to night', 34, { fill: '#7A7480' });
      s.rect(560, 40, 400, 52, '#fff', s.line, 12); s.text(578, 76, 'Date:', 28); s.field('date', 'date', 'Date', 642, 46, 308, 40); weekdays(s, 560, 104, 58, 50);
      for (const [x, id, t] of [[40, 'priority', 'Top priorities'], [510, 'todo', 'Other to-dos']]) { s.rect(x, 172, 450, 296, '#fff', s.line, 16); s.text(x + 225, 212, t, 34, { at: 'middle' }); for (const i of range(5)) s.todo(`${id}-${i}`, `${t} ${i}`, x + 20, 262 + (i - 1) * 47, 410, 32, { round: true }); }
      [['morning', 'Good morning', '#FCF0C4', 6, 'My words for today'], ['afternoon', 'Good afternoon', '#FADDE2', 12, 'Notes'], ['evening', 'Good evening', '#DCE7F6', 18, 'How was my day?']].forEach(([id, t, tint, from, ask], k) => {
        const y = 486 + k * 302;
        s.rect(40, y, 920, 286, tint, 'none', 18); s.text(64, y + 48, t, 42);
        if (k === 0) s.raw(`<g transform="translate(436 ${y + 38})"><circle r="17" fill="#F5B83D"/><path d="M0 -24V-31M0 24V31M-24 0H-31M24 0H31M-17 -17L-22 -22M17 -17L22 -22M-17 17L-22 22M17 17L22 22" stroke="#F5B83D" stroke-width="4" stroke-linecap="round"/></g>`);
        if (k === 1) s.raw(`<g transform="translate(436 ${y + 38})"><circle cx="-8" cy="-6" r="16" fill="#F5B83D"/><path d="M-20 18a11 11 0 0 1 2 -22a15 15 0 0 1 28 2a10 10 0 0 1 6 20Z" fill="#fff" stroke="${s.line}" stroke-width="2"/></g>`);
        if (k === 2) s.raw(`<path transform="translate(436 ${y + 36})" d="M4 -22A22 22 0 1 0 22 8A18 18 0 0 1 4 -22Z" fill="#8FA6CF"/>`);
        s.text(66, y + 86, ask, 27);
        if (k === 0) s.ruled('words', ask, 64, y + 92, 412, 4, 44);
        if (k === 1) { s.rect(64, y + 98, 412, 172, '#FFF7F8', s.line, 12); s.area('notes', ask, 72, y + 104, 396, 160); }
        if (k === 2) { s.faces('mood', 64, y + 100, 82, 60); s.ruled('day', 'More about my day', 64, y + 172, 412, 2, 48); }
        for (const i of range(6)) { const h = from + i - 1, at = y + 50 + (i - 1) * 43; s.field('text', `${id}-time-${i}`, `${t} ${i}: time`, 500, at - 34, 112, 33); s.values[`${id}-time-${i}`] = `${(h + 11) % 12 + 1}:00 ${h < 12 ? 'AM' : 'PM'}`; s.write(`${id}-${i}`, `${t} ${i}`, 616, at, 324); s.rule(500, at, 612, at); }
      });
      return s;
    },
    blocks: [['h', 'Top priorities'], ['c'], ['c'], ['c'], ['h', 'Other to-dos'], ['c'], ['c'], ['c'], ['text', 'Good morning', '', ['6 AM', '7 AM', '8 AM', '9 AM', '10 AM', '11 AM'], ['Plan']], ['text', 'Good afternoon', '', ['12 PM', '1 PM', '2 PM', '3 PM', '4 PM', '5 PM'], ['Plan']], ['text', 'Good evening', '', ['6 PM', '7 PM', '8 PM', '9 PM', '10 PM', '11 PM'], ['Plan']], ['tick', 'How was my day?', '', ['Today'], ['😄', '🙂', '😐', '😔', '😣']]],
  },
  {
    id: 'accountability-day', name: 'Accountability Planner', category: 'Planning & Organization', apps: ALL,
    blurb: 'What I promise to do, what got in the way and one promise for tomorrow',
    draw() {
      const s = new Sheet({ font: 'Nunito', bg: '#FBFDFC', ink: '#1D4A52', line: '#7FA09F', mark: '#2F9C6E' });
      const head = (x, y, w, t, sub) => { s.text(x, y - (sub ? 42 : 12), t, 28, { weight: 700 }); if (sub) s.text(x, y - 11, sub, 24); s.rule(x, y, x + w, y, 3, s.ink); };
      s.text(500, 108, 'ACCOUNTABILITY PLANNER', 82, { font: 'Oswald', weight: 700, at: 'middle' }); s.labelled('date', 'DATE', 520, 610, 168, 950, { type: 'date', size: 27, weight: 700 });
      head(50, 226, 900, "TODAY'S MAIN FOCUS"); for (const i of range(2)) dashed(s, `focus-${i}`, `Main focus ${i}`, 50, 270 + (i - 1) * 44, 900);
      head(50, 420, 496, "TODAY'S TOP PRIORITIES", 'What I promise to do today'); for (const [x, w, t] of [[564, 150, 'START'], [732, 150, 'FINISH'], [900, 50, '✓']]) { s.text(x + w / 2, 409, t, 26, { weight: 700, at: 'middle' }); s.rule(x, 420, x + w, 420, 3, s.ink); }
      for (const i of range(4)) { const y = 468 + (i - 1) * 46; dashed(s, `top-${i}`, `Priority ${i}`, 50, y, 496); dashed(s, `top-${i}-start`, `Priority ${i}: start`, 564, y, 150); dashed(s, `top-${i}-finish`, `Priority ${i}: finish`, 732, y, 150); s.tick(`top-${i}-done`, `Priority ${i} done`, 907, y - 37, 36); }
      head(50, 672, 664, 'WHERE MY TIME GOES'); head(732, 672, 218, 'HOW LONG'); for (const i of range(4)) { const y = 716 + (i - 1) * 44; dashed(s, `focus-time-${i}`, `Where my time goes ${i}`, 50, y, 664); dashed(s, `focus-time-${i}-long`, `Where my time goes ${i}: how long`, 732, y, 218); }
      head(50, 916, 436, 'NOT FINISHED'); head(514, 916, 436, 'WHY'); for (const i of range(2)) { const y = 960 + (i - 1) * 44; dashed(s, `left-${i}`, `Not finished ${i}`, 50, y, 436); dashed(s, `why-${i}`, `Why ${i}`, 514, y, 436); }
      head(50, 1108, 900, 'MY PROMISE FOR TOMORROW', 'The one thing I will not skip'); for (const i of range(2)) dashed(s, `promise-${i}`, `My promise ${i}`, 50, 1152 + (i - 1) * 44, 900);
      ['Finished', 'Not finished', 'Move to tomorrow'].forEach((t, i) => { const y = 1226 + i * 54; s.tick(`result-${i + 1}`, t, 50, y, 40, { type: 'pick', group: 'result', value: i + 1 }); s.text(106, y + 30, t.toUpperCase(), 26, { weight: 700 }); });
      s.raw(`<g transform="translate(640 1376)"><rect x="-70" y="-136" width="230" height="132" rx="10" fill="#DCE9E8" stroke="${s.line}" stroke-width="4"/><path d="M-106 -4H196L176 14H-86Z" fill="#BFD6D4"/><path d="M-36 -98H84M-36 -70H124M-36 -42H54" stroke="${s.line}" stroke-width="6" stroke-linecap="round"/></g><g transform="translate(880 1352)"><ellipse cy="24" rx="60" ry="11" fill="#E7EFEE"/><path d="M-34 -34H34V4C34 18 22 24 10 24H-10C-22 24 -34 18 -34 4Z" fill="#fff" stroke="${s.line}" stroke-width="4"/><path d="M34 -22C62 -26 62 12 32 8" fill="none" stroke="${s.line}" stroke-width="6"/><ellipse cy="-34" rx="34" ry="7" fill="#7A4A32"/><path d="M-10 -54q-8 -10 0 -20t0 -20M12 -54q-8 -10 0 -20t0 -20" fill="none" stroke="#B9CBC9" stroke-width="4" stroke-linecap="round"/></g>`);
      sprig(s, 486, 1384, -14, 0.95, '#6EA58A'); sprig(s, 500, 1386, 20, 0.75, '#A3C8AE');
      return s;
    },
    blocks: [['h', "Today's main focus"], ['t'], ['text', "Today's top priorities", '', nums(4), ['What I promise to do', 'Start', 'Finish', 'Done']], ['text', 'Where my time goes', '', nums(4), ['What', 'How long']], ['text', 'Not finished', '', ['1', '2'], ['What', 'Why']], ['h', 'My promise for tomorrow'], ['c'], ['tick', 'How it went', '', ['Today'], ['Finished', 'Not finished', 'Move on']]],
  },
  {
    id: 'must-do', name: 'Must Do Checklist', category: 'Planning & Organization', apps: ALL,
    blurb: 'Must do, should do, calls to make and notes',
    draw() {
      const s = new Sheet({ font: 'Poppins', ink: '#24291C', line: '#87907A', mark: '#6C9A1F' }), lime = '#CFE48A';
      const bar = (x, y, w, t) => { s.rect(x, y, w, 48, lime, s.line); s.text(x + (w - 50) / 2, y + 33, t, 23, { weight: 600, at: 'middle' }); s.raw(`<path d="M${x + w - 39} ${y + 24}l8 9l15 -18" fill="none" stroke="${s.ink}" stroke-width="3.500"/>`); };
      const row = (id, label, x, y, w) => { s.write(id, label, x, y, w - 62); s.tick(`${id}-done`, `${label} done`, x + w - 45, y - 38, 40); };
      s.raw(`<text x="500" y="118" font-family="Nunito" font-size="84" fill="${s.ink}" text-anchor="middle"><tspan font-weight="700">MUST DO</tspan> <tspan font-weight="400">CHECKLIST</tspan></text>`);
      s.rect(250, 146, 500, 52, lime, s.line); s.text(268, 181, 'DATE:', 23, { weight: 600 }); s.field('date', 'date', 'Date', 350, 152, 392, 40);
      for (const [x, id, t] of [[40, 'must', 'MUST DO'], [510, 'should', 'SHOULD DO']]) { bar(x, 222, 450, t); for (const i of range(9)) row(`${id}-${i}`, `${t[0]}${t.slice(1).toLowerCase()} ${i}`, x, 318 + (i - 1) * 50, 450); }
      s.rect(40, 744, 920, 48, lime, s.line); s.text(270, 777, 'CALLS TO MAKE', 23, { weight: 600, at: 'middle' }); s.text(690, 777, 'PHONE NUMBER', 23, { weight: 600, at: 'middle' }); s.raw(`<path d="M921 768l8 9l15 -18" fill="none" stroke="${s.ink}" stroke-width="3.500"/>`);
      for (const i of range(5)) { const y = 840 + (i - 1) * 50; s.write(`call-${i}`, `Call ${i}`, 40, y, 450); row(`phone-${i}`, `Phone number ${i}`, 510, y, 450); }
      s.rect(40, 1072, 920, 302, '#E6F1BF', s.line); s.text(500, 1112, 'NOTES', 24, { weight: 600, at: 'middle' }); s.area('notes', 'Notes', 54, 1122, 892, 244);
      return s;
    },
    blocks: [['h', 'Must do'], ['c'], ['c'], ['c'], ['c'], ['c'], ['h', 'Should do'], ['c'], ['c'], ['c'], ['c'], ['c'], ['text', 'Calls to make', '', nums(5), ['Who', 'Phone number', 'Done']], ['h', 'Notes'], ['t']],
  },
  {
    id: 'doodle-day', name: 'Doodle Daily Planner', category: 'Planner Essentials', apps: ALL,
    blurb: 'A long task list, urgent things, priorities, spending and notes',
    draw() {
      const s = new Sheet({ font: 'Nunito', ink: '#26262B', line: '#8B8B93', mark: '#6E6AA8' }), pen = `fill="none" stroke="${s.ink}" stroke-width="3" stroke-linejoin="round" stroke-linecap="round"`;
      const label = (x, y, w, t) => { s.rect(x, y, w, 42, '#ECECF0', 'none', 21); s.text(x + 22, y + 30, t, 25, { weight: 700 }); };
      const smile = (x, y) => `<g transform="translate(${x} ${y})" fill="${s.ink}"><circle cx="-7" cy="-2" r="2.600"/><circle cx="7" cy="-2" r="2.600"/><path d="M-5 5Q0 10 5 5" ${pen}/></g>`;
      const cloud = (x, y, k) => `<path transform="translate(${x} ${y}) scale(${k})" d="${range(6).map((i) => { const a = (i * 60 - 90) * Math.PI / 180, b = a - Math.PI / 3; return `${i === 1 ? `M${(24 * Math.cos(b)).toFixed(1)} ${(24 * Math.sin(b)).toFixed(1)}` : ''}A15 15 0 0 1 ${(24 * Math.cos(a)).toFixed(1)} ${(24 * Math.sin(a)).toFixed(1)}`; }).join('')}Z" ${pen}/>`;
      const burst = (x, y, r) => `<path d="M${range(20).map((i) => { const a = i * Math.PI / 10, q = i % 2 ? r : r * 0.55; return `${(x + q * Math.cos(a)).toFixed(1)} ${(y + q * Math.sin(a)).toFixed(1)}`; }).join('L')}Z" ${pen}/>`;
      s.raw([22, 38, 54, 70].map((r) => `<circle r="${r}" ${pen}/><circle cx="1000" cy="1414" r="${r}" ${pen}/>`).join(''));
      s.text(60, 124, 'My Daily Planner', 66, { weight: 700 }); s.labelled('date', 'Date', 620, 690, 126, 870, { type: 'date', size: 26 }); s.raw(cloud(914, 74, 1.1) + smile(914, 74) + cloud(962, 120, 0.5));
      s.rule(50, 156, 500, 156, 3, s.ink); s.rule(500, 156, 500, 1374, 3, s.ink); label(50, 172, 300, 'Task list');
      for (const i of range(25)) s.todo(`task-${i}`, `Task ${i}`, 50, 262 + (i - 1) * 46, 430, 30);
      label(524, 172, 260, 'Urgent'); s.rect(524, 228, 426, 190, 'none', s.ink); s.area('urgent', 'Urgent', 532, 234, 410, 178);
      label(524, 440, 260, 'Top priorities'); s.raw(`<path d="M914 432L923 453L946 455L928 470L934 493L914 480L894 493L900 470L882 455L905 453Z" ${pen}/>` + smile(914, 466)); for (const i of range(5)) s.todo(`priority-${i}`, `Top priority ${i}`, 524, 536 + (i - 1) * 52, 426, 38, { round: true });
      label(524, 776, 260, 'Spending'); s.raw(burst(876, 798, 28) + burst(930, 790, 16)); for (const i of range(5)) { const y = 866 + (i - 1) * 46; s.write(`spent-${i}`, `Spending ${i}`, 524, y, 290); s.write(`spent-${i}-cost`, `Spending ${i}: cost`, 830, y, 120); }
      label(524, 1080, 260, 'Notes'); s.raw(cloud(900, 1100, 1) + smile(900, 1100) + cloud(946, 1122, 0.4)); s.ruled('notes', 'Notes', 524, 1130, 426, 5, 46);
      return s;
    },
    blocks: [['h', 'Task list'], ...range(8).map(() => ['c']), ['h', 'Urgent'], ['t'], ['h', 'Top priorities'], ['c'], ['c'], ['c'], ['c'], ['c'], ['sum', 'Spending', 'What', nums(5), ['Cost']], ['h', 'Notes'], ['t']],
  },
  {
    id: 'get-it-done', name: 'Get It Done', category: 'Planning & Organization', apps: ALL,
    blurb: 'Six priorities, things to remember and a list for tomorrow',
    draw() {
      const s = new Sheet({ font: 'Nunito', ink: '#1F1F24', line: '#77777F', mark: '#E0633A' });
      const box = (x, y, w, h) => s.raw(`<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="none" stroke="${s.line}" stroke-width="2.500" stroke-dasharray="8 6"/>`);
      s.text(500, 128, 'GET IT DONE', 124, { weight: 700, at: 'middle', gap: 2 });
      s.text(330, 198, 'DATE', 27, { weight: 700, at: 'end' }); box(346, 164, 400, 50); s.field('date', 'date', 'Date', 352, 169, 388, 40);
      s.text(500, 266, "TODAY'S BIG SIX", 30, { weight: 700, at: 'middle' });
      for (const i of range(6)) { const x = i < 4 ? 50 : 514, y = 324 + ((i - 1) % 3) * 54; s.tick(`big-${i}-done`, `Big six ${i} done`, x, y - 38, 34); s.text(x + 44, y - 9, `${i}.`, 27, { weight: 700 }); dashed(s, `big-${i}`, `Big six ${i}`, x + 76, y, 360); }
      for (const [x, id, t] of [[50, 'remember', "DON'T FORGET"], [514, 'tomorrow', 'SAVE IT FOR TOMORROW']]) { s.text(x, 506, t, 28, { weight: 700 }); for (const i of range(11)) dashed(s, `${id}-${i}`, `${t[0]}${t.slice(1).toLowerCase()} ${i}`, x, 562 + (i - 1) * 50, 436); }
      box(50, 1096, 900, 278); s.text(500, 1138, 'NOTES', 28, { weight: 700, at: 'middle' }); s.area('notes', 'Notes', 62, 1150, 876, 216);
      return s;
    },
    blocks: [['h', "Today's big six"], ['c'], ['c'], ['c'], ['c'], ['c'], ['c'], ['h', "Don't forget"], ['c'], ['c'], ['c'], ['c'], ['h', 'Save it for tomorrow'], ['c'], ['c'], ['c'], ['c'], ['h', 'Notes'], ['t']],
  },
  {
    id: 'social-work-day', name: 'Social Work Planner', category: 'Planner Essentials', apps: ALL,
    blurb: 'Appointments, priorities, to-dos, follow-ups and looking after myself',
    draw() {
      const s = new Sheet({ font: 'Playfair Display', bg: '#FFFDFB', ink: '#33262B', line: '#9C8A8E', mark: '#C05E7A' });
      const brush = (x, y, w, t, c) => { s.raw(`<path d="M${x + 14} ${y + 6}L${x + w - 26} ${y}L${x + w} ${y + 9}L${x + w - 14} ${y + 20}L${x + w - 4} ${y + 34}L${x + w - 30} ${y + 48}L${x + 22} ${y + 50}L${x} ${y + 40}L${x + 14} ${y + 28}L${x + 2} ${y + 16}Z" fill="${c}"/>`); s.text(x + w / 2, y + 35, t, 27, { weight: 700, at: 'middle' }); };
      s.text(500, 108, 'SOCIAL WORK PLANNER', 74, { font: 'Oswald', weight: 600, at: 'middle' });
      for (const [x, id, t] of [[40, 'date', 'DATE:'], [510, 'day', 'DAY:']]) { s.text(x, 176, t, 26); s.rect(x + 92, 144, 358, 46, '#F9E6E6'); s.field(id === 'date' ? 'date' : 'text', id, t === 'DAY:' ? 'Day' : 'Date', x + 96, 148, 350, 38); }
      brush(80, 212, 370, 'APPOINTMENTS', '#E79AAE');
      for (const i of range(18)) { const y = 282 + (i - 1) * 60.7; s.rect(40, y, 128, 54, i % 2 ? '#F0D3D6' : '#F9E6E6'); s.rect(174, y, 316, 54, i % 2 ? '#FBF0EF' : '#F6E0E1'); s.field('text', `visit-${i}-time`, `Appointment ${i}: time`, 44, y + 5, 120, 44); s.field('text', `visit-${i}`, `Appointment ${i}`, 180, y + 5, 304, 44); }
      const panel = (y, h, t, c = '#F2C27E') => { s.rect(510, y + 24, 450, h - 24, '#FCF1E4'); brush(550, y, 370, t, c); };
      panel(212, 284, 'PRIORITY'); for (const i of range(4)) { const y = 312 + (i - 1) * 52; s.raw(`<polygon transform="translate(544 ${y - 18})" points="0,-16 4.700,-5 16,-5 7,3 10,14 0,7.500 -10,14 -7,3 -16,-5 -4.700,-5" fill="none" stroke="${s.ink}" stroke-width="2.200"/>`); s.field('tick', `priority-${i}-star`, `Priority ${i}: star`, 525, y - 37, 38, 38); s.write(`priority-${i}`, `Priority ${i}`, 572, y, 374); }
      panel(512, 398, 'TO DO'); for (const i of range(6)) s.todo(`todo-${i}`, `To do ${i}`, 526, 616 + (i - 1) * 54, 420, 38);
      panel(926, 252, 'FOLLOW UP WITH', '#E79AAE'); for (const i of range(3)) s.todo(`follow-${i}`, `Follow up with ${i}`, 526, 1030 + (i - 1) * 56, 420, 38, { round: true });
      panel(1194, 180, 'CARE FOR ME TOO', '#B9CFA8'); s.area('care', 'Care for me too', 520, 1250, 430, 118);
      return s;
    },
    blocks: [['text', 'Appointments', '', nums(8), ['Time', 'Who and where']], ['h', 'Priority'], ['c'], ['c'], ['c'], ['c'], ['h', 'To do'], ['c'], ['c'], ['c'], ['c'], ['c'], ['h', 'Follow up with'], ['c'], ['c'], ['c'], ['h', 'Care for me too'], ['t']],
  },
  {
    id: 'garden-week', name: 'Flower Garden Week', category: 'Planner Essentials', apps: ALL,
    blurb: 'Seven days, goals, a to-do list and notes in a flower frame',
    draw() {
      const s = new Sheet({ font: 'Patrick Hand', bg: '#1D2440', ink: '#2B2A3A', line: '#B08A6A', mark: '#C8433F' });
      const WIDE = 'M0 0C-26 -14 -28 -50 -8 -60Q0 -54 8 -60C28 -50 26 -14 0 0Z', C = ['#E9963A', '#D8453F', '#3FA98C', '#F0B84A', '#E2697A'];
      const spots = [...range(9).flatMap((i) => [[(i - 1) * 125, 26], [(i - 1) * 125 + 40, 1390]]), ...range(9).flatMap((i) => [[24, 60 + i * 135], [978, 10 + i * 140]])];
      spots.forEach(([x, y], i) => { sprig(s, x, y, i * 67, 0.85, i % 2 ? '#4FB393' : '#7DBB72'); sprig(s, x, y, i * 67 + 150, 0.7, '#2F8A70'); });
      spots.forEach(([x, y], i) => { flower(s, x, y, i % 3 ? 0.62 : 0.95, C[i % 5], i % 2 ? 8 : 10, i % 2 ? WIDE : undefined); });
      s.rect(66, 66, 868, 1282, '#FFF8E4', 'none', 14);
      s.text(500, 146, 'My Week in Bloom', 72, { font: 'Playfair Display', weight: 700, fill: '#C0392F', at: 'middle' }); s.text(100, 200, 'Week of:', 32); s.write('week', 'Week of', 206, 204, 694, 'date');
      const cell = (id, t, x, y, h) => { s.text(x + 4, y + 26, t, 31, { fill: '#8E3B2C' }); s.rect(x, y + 34, 392, h - 34, '#FBE7B0', 'none', 6); return [x + 8, y + 40, 376, h - 46]; };
      LONG.slice(0, 5).forEach((t, i) => s.area(t.slice(0, 3).toLowerCase(), t, ...cell(t, t, 96, 220 + i * 222, 208)));
      LONG.slice(5).forEach((t, i) => s.area(t.slice(0, 3).toLowerCase(), t, ...cell(t, t, 512, 220 + i * 222, 208)));
      cell('goals', 'Goals for the week', 512, 664, 208); for (const i of range(3)) s.todo(`goal-${i}`, `Goal ${i}`, 524, 746 + (i - 1) * 52, 368, 36, { round: true });
      cell('todo', 'To do', 512, 886, 254); for (const i of range(4)) s.todo(`todo-${i}`, `To do ${i}`, 524, 968 + (i - 1) * 52, 368, 36);
      s.area('notes', 'Notes', ...cell('notes', 'Notes', 512, 1154, 162));
      return s;
    },
    blocks: [['text', 'My week', '', DAYS, ['Plans']], ['h', 'Goals for the week'], ['c'], ['c'], ['c'], ['h', 'To do'], ['c'], ['c'], ['c'], ['c'], ['h', 'Notes'], ['t']],
  },
  // The premium pages, drawn by the studio.
  ...[...PREMIUM, ...MORE].map((p) => ({
    id: p.id, name: p.name ?? p.title.replace(/[a-z]?[A-Z]{2,}/g, (w) => (/[a-z]/.test(p.title) ? w : w[0] + w.slice(1).toLowerCase())), category: p.category, apps: ALL, blurb: p.blurb, premium: true, vip: THEMES[p.theme].foil || THEMES[p.theme].dark,
    draw() { const s = new Page(p.theme, p.few); s.backdrop(); s.fill(p.rows, s.header({ title: p.title, sub: p.sub, ...p.head })); return s; }, blocks: toBlocks(p.rows),
  })),
];

// The same page in the block format of templates.json, for Planning 360.
const BLOCK = {
  h: (text) => ({ kind: 'heading', text }),
  t: () => ({ kind: 'text', text: '' }),
  c: () => ({ kind: 'check', text: '', done: false }),
};
const toBlock = ([k, text, corner, rows, cols]) => BLOCK[k]?.(text) ?? { kind: 'grid', text, grid: { type: k, cols, rows, corner } };

const preview = process.argv[2];
mkdirSync(join(ROOT, 'planner/pages'), { recursive: true });
if (preview) mkdirSync(preview, { recursive: true });
saveFonts();
const { shot, printed, close } = await openStudio();
const pages = await Promise.all(PAGES.map(async ({ id, name, category, blurb, apps, draw, premium, vip }) => {
  const s = draw(), svg = s.svg.join('');
  check(id, s.fields);
  const quality = premium ? 0.82 : 0.9;
  const file = `planner/pages/${id}.webp`;
  const [image, print, look] = await Promise.all([shot(svg, { quality, thumb: `planner/pages/${id}-thumb.webp` }), printed(svg, s.fields, `planner/pages/${id}-blank.webp`, quality), preview && shot(svg + s.fields.map((f) => filled(f, s)).join(''))]);
  writeFileSync(join(ROOT, file), image);
  if (preview) writeFileSync(join(preview, `${id}.webp`), look);
  return { id, name, category, blurb, apps, ...(vip && { vip: true }), file, thumb: `planner/pages/${id}-thumb.webp`, bytes: image.length, sha256: sha256(image), ink: s.ink, mark: s.mark, ...(s.values && { values: s.values }), fields: s.fields.map(rounded), ...print };
}));
await close();
const one = (list) => list.map((x) => JSON.stringify(x)).join(',\n');
writeFileSync(join(ROOT, 'planner/pages.json'), `{"version":1,"width":${W * SCALE},"height":${H * SCALE},"pages":[\n${one(pages)}\n]}\n`);

// Refresh this script's own entries in templates.json and leave every other line alone.
const listFile = join(ROOT, 'planner/templates.json');
const mine = PAGES.filter((p) => p.apps.includes('planning360'))
  .map(({ id, name, category, blurb, blocks }) => ({ id: `x-${id}`, name, category, blurb, blocks: blocks.map((b) => (Array.isArray(b) ? toBlock(b) : b)) }));
const ids = new Set(mine.map((t) => t.id));
const [head, ...rest] = readFileSync(listFile, 'utf8').trimEnd().split('\n');
const others = rest.slice(0, -1).map((l) => l.replace(/,$/, '')).filter((l) => !ids.has(JSON.parse(l).id));
const text = `${head}\n${[...others, one(mine)].join(',\n')}\n]}\n`;
JSON.parse(text);
writeFileSync(listFile, text);
console.log(`${pages.length} pages, ${others.length} + ${mine.length} block templates`);
