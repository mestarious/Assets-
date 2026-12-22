// Draws the designed planner pages: planner/pages/<id>.webp + planner/pages.json.
//
// Usage: node tools/build_planner_pages.mjs [preview folder]
// Needs playwright, and these OFL fonts installed where node can find them:
//   npm i --no-save playwright @fontsource/{poppins,patrick-hand,oswald,nunito,playfair-display}
// The preview folder gets each page filled in from its own fields, to check them by eye.
import { createHash } from 'node:crypto';
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const require = createRequire(join(process.cwd(), 'x.js'));
const { chromium } = require('playwright');

const W = 1000, H = 1414, SCALE = 1.5; // drawn in these units, saved at 1500 x 2121
const DAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
const range = (n) => Array.from({ length: n }, (_, i) => i + 1);
const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;');

class Sheet {
  constructor({ font, bg = '#fff', ink, line, mark }) {
    Object.assign(this, { font, ink, line, mark, svg: [], fields: [] });
    this.rect(0, 0, W, H, bg);
  }
  raw(s) { this.svg.push(s); }
  rect(x, y, w, h, fill = 'none', stroke = 'none', r = 0, sw = 2) {
    this.raw(`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${fill}" stroke="${stroke}" stroke-width="${sw}"/>`);
  }
  rule(x1, y1, x2, y2 = y1, sw = 2, color = this.line) {
    this.raw(`<path d="M${x1} ${y1}L${x2} ${y2}" stroke="${color}" stroke-width="${sw}"/>`);
  }
  text(x, y, s, size = 24, { font = this.font, weight = 400, fill = this.ink, at = 'start', gap = 0, style = 'normal' } = {}) {
    this.raw(`<text x="${x}" y="${y}" font-family="${font}" font-size="${size}" font-weight="${weight}" fill="${fill}" text-anchor="${at}" letter-spacing="${gap}" font-style="${style}">${esc(s)}</text>`);
  }
  // A bar with its title centred.
  bar(x, y, w, h, s, fill, opts = {}) {
    this.rect(x, y, w, h, fill, opts.stroke, opts.r);
    this.text(x + w / 2, y + h / 2 + (opts.size ?? 24) * 0.35, s, opts.size ?? 24, { weight: 600, at: 'middle', ...opts });
  }
  field(type, id, label, x, y, w, h, extra = {}) {
    this.fields.push({ id, type, label, x: x / W, y: y / H, w: w / W, h: h / H, ...extra });
  }
  // One written line resting on a rule at y.
  write(id, label, x, y, w, type = 'text') {
    this.rule(x, y, x + w);
    this.field(type, id, label, x, y - 34, w, 33);
  }
  // "Label: ______", the rule starting at lx.
  labelled(id, label, x, lx, y, x2, { type, size = 24, weight = 600 } = {}) {
    this.text(x, y - 4, `${label}:`, size, { weight });
    this.write(id, label, lx, y, x2 - lx, type);
  }
  // n ruled lines that are one field; lineHeight keeps the writing on the rules.
  ruled(id, label, x, y, w, n, gap = 40) {
    for (const i of range(n)) this.rule(x, y + i * gap, x + w);
    this.field('area', id, label, x, y, w, n * gap, { lineHeight: gap / H });
  }
  area(id, label, x, y, w, h) { this.field('area', id, label, x, y, w, h); }
  tick(id, label, x, y, s = 34, { round, type = 'tick', group, value, fill = 'none' } = {}) {
    this.rect(x, y, s, s, fill, this.line, round ? s / 2 : 5);
    this.field(type, id, label, x, y, s, s, group ? { group, value } : {});
  }
  face(id, x, y, mood, s = 54) {
    const c = s / 2, X = x + c, Y = y + c, k = s / 54;
    const mouth = [
      `M${X - 13 * k} ${Y + 4 * k}Q${X} ${Y + 24 * k} ${X + 13 * k} ${Y + 4 * k}Z`,
      `M${X - 12 * k} ${Y + 7 * k}Q${X} ${Y + 18 * k} ${X + 12 * k} ${Y + 7 * k}`,
      `M${X - 11 * k} ${Y + 10 * k}H${X + 11 * k}`,
      `M${X - 11 * k} ${Y + 14 * k}Q${X} ${Y + 3 * k} ${X + 11 * k} ${Y + 14 * k}`,
      `M${X - 11 * k} ${Y + 17 * k}Q${X} ${Y - 3 * k} ${X + 11 * k} ${Y + 17 * k}Z`,
    ][mood];
    this.raw(`<g fill="none" stroke="${this.ink}" stroke-width="${2.4 * k}" stroke-linecap="round" stroke-linejoin="round"><circle cx="${X}" cy="${Y}" r="${c - 2}"/><path d="${mouth}"/></g><g fill="${this.ink}"><circle cx="${X - 9 * k}" cy="${Y - 6 * k}" r="${3 * k}"/><circle cx="${X + 9 * k}" cy="${Y - 6 * k}" r="${3 * k}"/></g>`);
    const label = ['Great', 'Good', 'Okay', 'Low', 'Awful'][mood];
    this.field('pick', `${id}-${mood + 1}`, label, x, y, s, s, { group: id, value: mood + 1 });
  }
  faces(id, x, y, step = 68, s = 54) { for (const m of range(5)) this.face(id, x + (m - 1) * step, y, m - 1, s); }
  stars(id, label, x, y, step = 64, s = 50) {
    for (const n of range(5)) {
      const cx = x + (n - 1) * step + s / 2, cy = y + s / 2;
      const pts = range(10).map((i) => {
        const a = (i - 1) * Math.PI / 5 - Math.PI / 2, r = i % 2 ? s / 2 : s / 4.6;
        return `${(cx + r * Math.cos(a)).toFixed(1)},${(cy + r * Math.sin(a)).toFixed(1)}`;
      });
      this.raw(`<polygon points="${pts.join(' ')}" fill="none" stroke="${this.line}" stroke-width="2" stroke-linejoin="round"/>`);
      this.field('rate', `${id}-${n}`, `${label} ${n}`, x + (n - 1) * step, y, s, s, { group: id, value: n });
    }
  }
  numbers(id, label, x, y, n, step, s) {
    for (const i of range(n)) {
      this.tick(`${id}-${i}`, `${label} ${i}`, x + (i - 1) * step, y, s, { round: true, type: 'pick', group: id, value: i });
      this.text(x + (i - 1) * step + s / 2, y + s / 2 + s * 0.17, i, s * 0.46, { at: 'middle' });
    }
  }
  target(x, y, r, color) {
    this.raw(`<g fill="none" stroke="${color}" stroke-width="${r / 9}" stroke-linecap="round"><circle cx="${x}" cy="${y}" r="${r}"/><circle cx="${x}" cy="${y}" r="${r * 0.6}"/><circle cx="${x}" cy="${y}" r="${r * 0.2}" fill="${color}"/><path d="M${x} ${y}L${x + r * 1.15} ${y - r * 1.15}m0 0v${-r * 0.35}m0 ${r * 0.35}h${r * 0.35}"/></g>`);
  }
}

const ALL = ['discipline360', 'mydiary', 'planning360'];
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
        s.field('rate', `water-${i}`, `Glass ${i}`, x, 1198, 34, 42, { group: 'water', value: i });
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
];

function check(id, fields) {
  const bad = (m) => { throw new Error(`${id}: ${m}`); };
  if (new Set(fields.map((f) => f.id)).size !== fields.length) bad('repeated field id');
  fields.forEach((a, i) => {
    if (a.x < 0 || a.y < 0 || a.w <= 0 || a.h <= 0 || a.x + a.w > 1 || a.y + a.h > 1) bad(`${a.id} is off the page`);
    for (const b of fields.slice(i + 1)) {
      const dx = Math.min(a.x + a.w, b.x + b.w) - Math.max(a.x, b.x), dy = Math.min(a.y + a.h, b.y + b.h) - Math.max(a.y, b.y);
      if (dx > 1e-6 && dy > 1e-6) bad(`${a.id} overlaps ${b.id}`);
    }
  });
}

// The same page in the block format of templates.json, for Planning 360.
const BLOCK = {
  h: (text) => ({ kind: 'heading', text }),
  t: () => ({ kind: 'text', text: '' }),
  c: () => ({ kind: 'check', text: '', done: false }),
};
const toBlock = ([k, text, corner, rows, cols]) => BLOCK[k]?.(text) ?? { kind: 'grid', text, grid: { type: k, cols, rows, corner } };

const FONTS = { Poppins: ['poppins', 400, 600, 700], 'Patrick Hand': ['patrick-hand', 400], Oswald: ['oswald', 400, 600, 700], Nunito: ['nunito', 400, 600, 700], 'Playfair Display': ['playfair-display', 400, 700, '400i'] };
const css = Object.entries(FONTS).flatMap(([name, [pkg, ...weights]]) => weights.map((w) => {
  const italic = String(w).endsWith('i'), n = parseInt(w, 10);
  const file = require.resolve(`@fontsource/${pkg}/files/${pkg}-latin-${n}-${italic ? 'italic' : 'normal'}.woff2`);
  return `@font-face{font-family:"${name}";font-weight:${n};font-style:${italic ? 'italic' : 'normal'};src:url(data:font/woff2;base64,${readFileSync(file).toString('base64')})}`;
})).join('');

// What a filled-in page looks like, drawn only from its fields.
const filled = (f, s) => {
  const x = f.x * W, y = f.y * H, w = f.w * W, h = f.h * H;
  const box = `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${s.mark}" fill-opacity=".13"/>`;
  if (f.type === 'text' || f.type === 'date') return `${box}<text x="${x + 4}" y="${y + h - 9}" font-family="Patrick Hand" font-size="22" fill="${s.mark}">${f.type === 'date' ? '22 Dec' : 'abc'}</text>`;
  if (f.type === 'area') return box;
  return f.type === 'tick' || f.value <= 2 ? `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="6" fill="${s.mark}" fill-opacity=".45"/>` : '';
};

const preview = process.argv[2];
mkdirSync(join(ROOT, 'planner/pages'), { recursive: true });
if (preview) mkdirSync(preview, { recursive: true });
const browser = await chromium.launch();
const tab = await browser.newPage({ viewport: { width: W, height: H }, deviceScaleFactor: SCALE });
const shot = async (body) => {
  await tab.setContent(`<style>${css}body{margin:0}svg{display:block}</style><svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">${body}</svg>`);
  await tab.evaluate(() => document.fonts.ready);
  const png = (await tab.screenshot()).toString('base64');
  const url = await tab.evaluate(async (data) => {
    const img = new Image();
    img.src = `data:image/png;base64,${data}`;
    await img.decode();
    const c = Object.assign(document.createElement('canvas'), { width: img.width, height: img.height });
    c.getContext('2d').drawImage(img, 0, 0);
    return c.toDataURL('image/webp', 0.9);
  }, png);
  return Buffer.from(url.split(',')[1], 'base64');
};

const pages = [];
for (const { id, name, category, blurb, apps, draw } of PAGES) {
  const s = draw();
  check(id, s.fields);
  const image = await shot(s.svg.join(''));
  const file = `planner/pages/${id}.webp`;
  writeFileSync(join(ROOT, file), image);
  if (preview) writeFileSync(join(preview, `${id}.webp`), await shot(s.svg.join('') + s.fields.map((f) => filled(f, s)).join('')));
  const fields = s.fields.map((f) => Object.fromEntries(Object.entries(f).map(([k, v]) => [k, typeof v === 'number' ? +v.toFixed(5) : v])));
  pages.push({ id, name, category, blurb, apps, file, bytes: image.length, sha256: createHash('sha256').update(image).digest('hex'), ink: s.ink, mark: s.mark, fields });
}
await browser.close();
const one = (list) => list.map((x) => JSON.stringify(x)).join(',\n');
writeFileSync(join(ROOT, 'planner/pages.json'), `{"version":1,"width":${W * SCALE},"height":${H * SCALE},"pages":[\n${one(pages)}\n]}\n`);

// Refresh this script's own entries in templates.json and leave every other line alone.
const listFile = join(ROOT, 'planner/templates.json');
const mine = PAGES.filter((p) => p.apps.includes('planning360'))
  .map(({ id, name, category, blurb, blocks }) => ({ id: `x-${id}`, name, category, blurb, blocks: blocks.map(toBlock) }));
const ids = new Set(mine.map((t) => t.id));
const [head, ...rest] = readFileSync(listFile, 'utf8').trimEnd().split('\n');
const others = rest.slice(0, -1).map((l) => l.replace(/,$/, '')).filter((l) => !ids.has(JSON.parse(l).id));
const text = `${head}\n${[...others, one(mine)].join(',\n')}\n]}\n`;
JSON.parse(text);
writeFileSync(listFile, text);
console.log(`${pages.length} pages, ${others.length} + ${mine.length} block templates`);
