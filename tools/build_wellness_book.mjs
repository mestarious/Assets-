// Draws the open-book Life & Wellness planner: planner/books/<year>-wellness/.
//
// Usage: node tools/build_wellness_book.mjs [year] [preview folder]
// Needs the same packages as build_planner_pages.mjs. Object pictures come from stickers/.
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { box, DAYS, range, ROOT, setPage, Sheet, writeBook } from './planner_sheet.mjs';

const YEAR = Number(process.argv[2] ?? 2027);
if (!Number.isInteger(YEAR) || YEAR < 2000 || YEAR > 2100) throw new Error('The year must be a whole number, like 2027');
const W = 1414, H = 1000;
setPage(W, H);

const PLUM = '#573648', DEEP = '#452938', PAPER = '#FDFAF5', TAB = '#EBDAD5', PALE = '#F6EAE6', INK = '#35262D', LINE = '#BCA7A9', ROSE = '#D98E96', GOLD = '#DDA95B', SAGE = '#8FA387', MOSS = '#5F7A62';
const SERIF = { font: 'Playfair Display', weight: 700 };
const L = 96, LR = 668, R = 748, RR = 1318; // left page and right page writing edges
const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
const LONG = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];
const SECTIONS = [['index', 'Index'], ['goals', 'Goals'], ['self-care', 'Self-Care'], ['wellness', 'Wellness'], ['notes', 'Notes']];
const two = (n) => String(n).padStart(2, '0');

const DAY = 86400000;
const utc = (m, d) => Date.UTC(YEAR, m - 1, d);
const at = (t) => { const d = new Date(t); return { y: d.getUTCFullYear(), m: d.getUTCMonth() + 1, d: d.getUTCDate(), wd: (d.getUTCDay() + 6) % 7 }; };
const daysIn = (m) => at(utc(m + 1, 0)).d;
const dayId = (t) => { const { m, d } = at(t); return `day-${two(m)}-${two(d)}`; };
const FIRST = utc(1, 1), LAST = utc(12, 31), WEEK1 = FIRST - at(FIRST).wd * DAY; // weeks start on Monday
const weekOf = (t) => Math.floor((t - WEEK1) / DAY / 7) + 1;
const WEEKS = weekOf(LAST);

const MH = 932 / 12, SH = 118;
const NAV = [
  ...MONTHS.map((m, i) => box(`month-${two(i + 1)}`, m, 22, 34 + i * MH, 40, MH)),
  ...SECTIONS.map(([id, t], i) => box(id, t, 1352, 34 + i * SH, 40, SH)),
];

const pictures = new Map();
const picture = (name) => {
  if (!pictures.has(name)) pictures.set(name, `data:image/png;base64,${readFileSync(join(ROOT, `stickers/${name}.png`)).toString('base64')}`);
  return pictures.get(name);
};

class Spread extends Sheet {
  constructor({ tab, month, leather } = {}) {
    super({ font: 'Nunito', bg: PLUM, ink: INK, line: LINE, mark: '#A94F68' });
    this.links = [];
    this.raw(`<rect x="10" y="10" width="${W - 20}" height="${H - 20}" rx="18" fill="none" stroke="#D9BFC4" stroke-width="2" stroke-dasharray="10 7"/>`);
    MONTHS.forEach((m, i) => this.side(26, 34 + i * MH, MH, m.slice(0, 3), i + 1 === month, -90));
    SECTIONS.forEach(([id, t], i) => this.side(1352, 34 + i * SH, SH, t, id === tab, 90));
    this.rect(62, 34, 640, 932, leather ? DEEP : PAPER);
    this.rect(712, 34, 640, 932, PAPER);
    this.raw(`<defs><linearGradient id="gut"><stop offset="0" stop-color="#6B4B55" stop-opacity="0"/><stop offset=".5" stop-color="#6B4B55" stop-opacity=".28"/><stop offset="1" stop-color="#6B4B55" stop-opacity="0"/></linearGradient></defs><rect x="672" y="34" width="70" height="932" fill="url(#gut)"/>`);
    for (let y = 48; y < 960; y += 19) this.raw(`<path d="M692 ${y}q15 -9 30 0" fill="none" stroke="#B98A5A" stroke-width="4" stroke-linecap="round"/><circle cx="691" cy="${y + 1}" r="3.4" fill="#4A3039"/><circle cx="723" cy="${y + 1}" r="3.4" fill="#4A3039"/>`);
  }
  side(x, y, h, t, on, turn) {
    const left = turn < 0, cy = y + h / 2;
    this.raw(left
      ? `<path d="M${x + 37} ${y + 2}h-25a12 12 0 0 0 -12 12v${h - 28}a12 12 0 0 0 12 12h25Z" fill="${on ? PAPER : TAB}"/>`
      : `<path d="M${x - 1} ${y + 2}h25a12 12 0 0 1 12 12v${h - 28}a12 12 0 0 1 -12 12h-25Z" fill="${on ? PAPER : TAB}"/>`);
    this.raw(`<g transform="translate(${x + 18} ${cy}) rotate(${turn})">`);
    this.text(0, 6, t, 18, { at: 'middle', weight: on ? 700 : 600, fill: on ? '#A94F68' : INK });
    this.raw('</g>');
  }
  h(x, y, t, size = 24, opts = {}) { this.text(x, y, t, size, { ...SERIF, ...opts }); }
  link(to, label, x, y, w, h) { this.links.push(box(to, label, x, y, w, h)); }
  arrow(to, label, x, y, dir = 1) {
    this.raw(`<circle cx="${x + 18}" cy="${y + 18}" r="17" fill="${PALE}" stroke="${LINE}" stroke-width="1.5"/><path d="M${x + 18 - 3 * dir} ${y + 10}l${8 * dir} 8l${-8 * dir} 8" fill="none" stroke="${PLUM}" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>`);
    this.link(to, label, x, y, 36, 36);
  }
  title(t, back) {
    if (back) this.arrow(back[0], back[1], L - 6, 56, -1);
    this.h(back ? L + 42 : L, 86, t, 34);
  }
  pill(to, t, x, y, w) {
    this.rect(x, y, w, 42, '#fff', LINE, 21);
    this.h(x + 18, y + 28, t, 20);
    this.raw(`<circle cx="${x + w - 21}" cy="${y + 21}" r="14" fill="${PLUM}"/><path d="M${x + w - 24} ${y + 14}l7 7l-7 7" fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>`);
    this.link(to, t, x, y, w, 42);
  }
  todo(id, label, x, y, w, s = 28) { // a round tick and its line
    this.tick(`${id}-done`, `${label} done`, x, y - s - 1, s, { round: true });
    this.write(id, label, x + s + 8, y, w - s - 8);
  }
  frame(x, y, w, h, fill = 'none') { // a box with scooped corners
    const c = 14;
    this.raw(`<path d="M${x + c} ${y}h${w - 2 * c}a${c} ${c} 0 0 0 ${c} ${c}v${h - 2 * c}a${c} ${c} 0 0 0 ${-c} ${c}h${2 * c - w}a${c} ${c} 0 0 0 ${-c} ${-c}v${2 * c - h}a${c} ${c} 0 0 0 ${c} ${-c}Z" fill="${fill}" stroke="${LINE}" stroke-width="2"/>`);
  }
  sticker(name, x, y, w, h = w, turn = 0) {
    this.raw(`<image href="${picture(name)}" x="${x}" y="${y}" width="${w}" height="${h}" transform="rotate(${turn} ${x + w / 2} ${y + h / 2})"/>`);
  }
  vine(x, y, w) { // the little leafy rule beside a title
    let d = '';
    for (let i = 8; i < w / 2 - 12; i += 15) for (const k of [-1, 1]) for (const v of [-1, 1]) d += `M${x + w / 2 + k * (i + 8)} ${y}q${k * 5} ${v * 10} ${k * 13} ${v * 7}q${-k * 3} ${-v * 8} ${-k * 13} ${-v * 7}`;
    this.raw(`<path d="${d}" fill="${SAGE}"/><path d="M${x} ${y}H${x + w}" stroke="${SAGE}" stroke-width="1.5"/>`);
    this.heart(x + w / 2, y, 7, ROSE);
  }
  heart(x, y, r, fill) { this.raw(`<path transform="translate(${x} ${y}) scale(${r / 10})" d="M0 9C-16 -2 -9 -13 0 -5C9 -13 16 -2 0 9Z" fill="${fill}"/>`); }
  leaf(x, y, len, deg, fill = SAGE) {
    this.raw(`<g transform="translate(${x} ${y}) rotate(${deg})"><path d="M0 0Q${len * 0.4} ${-len * 0.3} ${len} 0Q${len * 0.4} ${len * 0.3} 0 0Z" fill="${fill}"/><path d="M0 0H${len * 0.86}" stroke="#fff" stroke-opacity=".45" stroke-width="1.6"/></g>`);
  }
  flower(x, y, r, colour, turn = 0) {
    const ring = (n, rx, ry, off, fill, o, t) => range(n).map((i) => `<ellipse cx="0" cy="${-off}" rx="${rx}" ry="${ry}" fill="${fill}" fill-opacity="${o}" stroke="${PLUM}" stroke-opacity=".22" stroke-width="1.2" transform="rotate(${t + i * 360 / n})"/>`).join('');
    this.raw(`<g transform="translate(${x} ${y}) rotate(${turn})">${ring(8, r * 0.3, r * 0.48, r * 0.54, colour, 1, 0)}${ring(8, r * 0.2, r * 0.34, r * 0.38, '#fff', 0.38, 22)}<circle r="${r * 0.23}" fill="${GOLD}"/>${range(9).map((i) => `<circle cx="${r * 0.27 * Math.cos(i * 0.698)}" cy="${r * 0.27 * Math.sin(i * 0.698)}" r="${r * 0.045}" fill="#8A5A34"/>`).join('')}</g>`);
  }
  tulip(x, y, r, colour, turn = 0) {
    this.raw(`<g transform="translate(${x} ${y}) rotate(${turn})" stroke="${PLUM}" stroke-opacity=".25" stroke-width="1.2"><path d="M0 ${r}C${-r * 1.1} ${r * 0.7} ${-r * 0.9} ${-r * 0.5} ${-r * 0.55} ${-r}C${-r * 0.3} ${-r * 0.7} ${-r * 0.1} ${-r * 0.4} 0 0C${r * 0.1} ${-r * 0.4} ${r * 0.3} ${-r * 0.7} ${r * 0.55} ${-r}C${r * 0.9} ${-r * 0.5} ${r * 1.1} ${r * 0.7} 0 ${r}Z" fill="${colour}"/><path d="M0 ${r}C${-r * 0.7} ${r * 0.4} ${-r * 0.45} ${-r * 0.6} 0 ${-r * 1.1}C${r * 0.45} ${-r * 0.6} ${r * 0.7} ${r * 0.4} 0 ${r}Z" fill="${colour}"/><path d="M0 ${r * 0.8}C${-r * 0.35} ${r * 0.3} ${-r * 0.25} ${-r * 0.4} 0 ${-r * 0.8}C${r * 0.25} ${-r * 0.4} ${r * 0.35} ${r * 0.3} 0 ${r * 0.8}Z" fill="#fff" fill-opacity=".28" stroke="none"/></g>`);
  }
  sprig(x, y, len, deg, colour, berries) {
    this.raw(`<g transform="translate(${x} ${y}) rotate(${deg})"><path d="M0 0Q${len / 2} ${-len * 0.08} ${len} 0" fill="none" stroke="${MOSS}" stroke-width="2.5" stroke-linecap="round"/>${range(6).map((i) => {
      const px = len * (0.22 + i * 0.125), k = i % 2 ? 1 : -1, py = -len * 0.03, s = len * 0.19 * (1.2 - i * 0.09);
      return berries
        ? `<path d="M${px} ${py}l${s * 0.6} ${k * s * 0.6}" stroke="${MOSS}" stroke-width="2"/><circle cx="${px + s * 0.7}" cy="${py + k * s * 0.7}" r="${s * 0.3}" fill="${colour}"/><circle cx="${px + s * 0.62}" cy="${py + k * s * 0.76}" r="${s * 0.09}" fill="#fff" opacity=".7"/>`
        : `<path d="M${px} ${py}q${s * 0.5} ${k * s * 0.1} ${s} ${k * s * 0.7}q${-s * 0.9} ${k * s * 0.15} ${-s} ${-k * s * 0.7}Z" fill="${colour}"/>`;
    }).join('')}<circle cx="${len}" cy="0" r="${berries ? len * 0.05 : 2}" fill="${colour}"/></g>`);
  }
  // A full page of flowers. The same numbers every time, so every build matches.
  meadow(x, y, w, h, bg) {
    let seed = 71;
    const rnd = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
    this.raw(`<svg x="${x}" y="${y}" width="${w}" height="${h}">`);
    this.rect(0, 0, w, h, bg);
    const heads = [];
    for (let row = 0; row < 7; row++) for (let col = 0; col < 4; col++) heads.push([(col + (row % 2 ? 0.95 : 0.4)) * w / 4 + (rnd() - 0.5) * 30, row * h / 6.2 + 30 + (rnd() - 0.5) * 34]);
    for (const [fx, fy] of heads) {
      this.raw(`<path d="M${fx} ${fy}q${10 - rnd() * 40} 80 ${20 - rnd() * 40} 170" fill="none" stroke="${MOSS}" stroke-width="3.5"/>`);
      this.leaf(fx - 2, fy + 100, 78 + rnd() * 24, -150 + rnd() * 24, rnd() > 0.5 ? SAGE : MOSS);
      this.leaf(fx, fy + 122, 78 + rnd() * 24, -46 + rnd() * 24, rnd() > 0.5 ? SAGE : MOSS);
      this.sprig(fx + 40, fy + 88, 92, -78 + rnd() * 40, rnd() > 0.5 ? GOLD : ROSE, true);
    }
    const colours = [ROSE, '#F3E3DA', '#B9798F', GOLD, '#EBB9B4'];
    heads.forEach(([fx, fy], i) => (i % 3 === 1 ? this.tulip(fx, fy, 38, colours[i % 5], rnd() * 30 - 15) : this.flower(fx, fy, 48 + rnd() * 10, colours[(i * 2) % 5], rnd() * 90)));
    this.raw('</svg>');
  }
  bouquet(x, y, k = 1) {
    this.raw(`<g transform="translate(${x} ${y}) scale(${k})">`);
    for (const [len, deg, c, b] of [[150, -140, SAGE], [165, -112, GOLD, true], [170, -88, SAGE], [160, -62, ROSE, true], [150, -36, MOSS]]) this.sprig(0, 20, len, deg, c, b);
    this.raw(`<path d="M-8 20L-26 104M0 20V110M8 20L26 104" stroke="${MOSS}" stroke-width="5" stroke-linecap="round"/>`);
    this.tulip(-52, -50, 30, '#B9798F', -22); this.tulip(56, -46, 30, GOLD, 24);
    this.flower(-26, -8, 42, '#F3E3DA', 10); this.flower(32, -2, 40, '#EBB9B4', 40); this.flower(4, -62, 46, ROSE, 0);
    this.raw(`<path d="M0 46C-46 14 -58 62 0 50C58 62 46 14 0 46ZM-3 50l-22 46l16 -5l9 -36l9 36l16 5l-22 -46Z" fill="${PLUM}"/></g>`);
  }
  // 31 days by 12 months of small ticks, with room beside it for what they mean.
  yearGrid() {
    const x = R, y = 60, first = 30, cw = 30, rh = 27.4;
    MONTHS.forEach((m, i) => this.text(x + first + (i + 0.5) * cw, y + 19, m[0], 17, { weight: 700, at: 'middle' }));
    for (const d of range(31)) {
      this.text(x + first / 2, y + d * rh + 19, d, 16, { at: 'middle' });
      MONTHS.forEach((m, i) => {
        const cx = x + first + i * cw, cy = y + d * rh;
        if (d > daysIn(i + 1)) this.rect(cx, cy, cw, rh, TAB);
        else this.field('tick', `${two(i + 1)}-${two(d)}`, `${d} ${m}`, cx + 1, cy + 1, cw - 2, rh - 2);
      });
    }
    for (let r = 0; r <= 32; r++) this.rule(x, y + r * rh, x + first + 12 * cw, y + r * rh, 1.3);
    this.rule(x, y, x, y + 32 * rh, 1.3);
    for (let c = 0; c <= 12; c++) this.rule(x + first + c * cw, y, x + first + c * cw, y + 32 * rh, 1.3);
    this.h(1236, 84, 'I count it when', 19, { at: 'middle' });
    for (const i of range(6)) this.ruled(`count-${i}`, `I count it when ${i}`, 1160, 64 + i * 78, 158, 1, 40);
  }
}

const DROP = 'M0 -14C9 -3 12 2 12 7A12 11 0 0 1 -12 7C-12 2 -9 -3 0 -14Z';
const icon = (s, x, y, d, k = 1, fill = PLUM) => s.raw(`<path transform="translate(${x} ${y}) scale(${k})" d="${d}" fill="${fill}" fill-rule="evenodd"/>`);
const DUMBBELL = 'M-16 -8h6v5h20v-5h6v16h-6v-5h-20v5h-6ZM-20 -5h3v10h-3ZM17 -5h3v10h-3Z';
const APPLE = 'M0 -6C-4 -10 -14 -8 -13 2C-12 11 -5 15 0 12C5 15 12 11 13 2C14 -8 4 -10 0 -6ZM0 -8C0 -13 3 -16 8 -16C8 -11 5 -8 0 -8Z';
const SUN = range(8).map((i) => { const a = i * Math.PI / 4, p = (r, o) => `${(r * Math.cos(a + o)).toFixed(1)} ${(r * Math.sin(a + o)).toFixed(1)}`; return `M${p(10, -0.25)}L${p(16, 0)}L${p(10, 0.25)}Z`; }).join('') + 'M-8 0a8 8 0 1 0 16 0a8 8 0 1 0 -16 0Z';
const CLOUD = 'M-12 9a7 7 0 0 1 1 -14a10 10 0 0 1 18 -1a8 8 0 0 1 4 15Z';
const RAIN = 'M-11 2a6 6 0 0 1 1 -12a9 9 0 0 1 16 -1a7 7 0 0 1 4 13ZM-8 5h3l-3 9h-3ZM1 5h3l-3 9h-3ZM10 5h3l-3 9h-3Z';
const SNOW = range(3).map((i) => { const a = i * Math.PI / 3, c = Math.cos(a), s = Math.sin(a), p = (u, v) => `${(u * c - v * s).toFixed(1)} ${(u * s + v * c).toFixed(1)}`; return `M${p(-14, -1.5)}L${p(14, -1.5)}L${p(14, 1.5)}L${p(-14, 1.5)}ZM${p(7, -7)}L${p(10, -5)}L${p(7, 0)}ZM${p(7, 7)}L${p(10, 5)}L${p(7, 0)}ZM${p(-7, -7)}L${p(-10, -5)}L${p(-7, 0)}ZM${p(-7, 7)}L${p(-10, 5)}L${p(-7, 0)}Z`; }).join('');
const BUBBLES = 'M-12 4a7 7 0 1 0 14 0a7 7 0 1 0 -14 0ZM0 -8a5 5 0 1 0 10 0a5 5 0 1 0 -10 0ZM5 6a4 4 0 1 0 8 0a4 4 0 1 0 -8 0Z';
const JAR = 'M-9 -13H9V-6H-9ZM-13 -4H13V9Q13 13 9 13H-9Q-13 13 -13 9ZM-8 2V7H8V2Z';
const LIPS = 'M-17 0C-10 -6 -6 -11 0 -7C6 -11 10 -6 17 0C9 11 -9 11 -17 0ZM-10 0Q0 3 10 0Q0 -3 -10 0Z';
const LEAF = 'M0 15C-15 5 -10 -8 0 -15C10 -8 15 5 0 15ZM-1 12h2v-20h-2Z';

const cover = () => {
  const s = new Sheet({ font: 'Nunito', bg: PLUM, ink: INK, line: LINE, mark: '#A94F68' });
  Object.setPrototypeOf(s, Spread.prototype);
  s.links = [box('index', 'Open the planner', 0, 0, W, H)];
  s.meadow(0, 0, W / 2, H, '#4B2D3D');
  s.rect(W / 2, 0, 12, H, '#3B2230');
  s.raw(`<rect x="742" y="26" width="646" height="948" rx="18" fill="none" stroke="#D9BFC4" stroke-width="2.5" stroke-dasharray="11 8"/>`);
  s.frame(812, 190, 506, 620, PAPER);
  s.frame(828, 206, 474, 588);
  s.text(1065, 372, 'Life & Wellness', 82, { font: 'Great Vibes', at: 'middle' });
  s.h(1065, 470, YEAR, 74, { at: 'middle', gap: 10, fill: '#A94F68' });
  s.vine(925, 510, 280);
  s.text(1065, 562, 'A PAGE FOR EVERY DAY', 22, { at: 'middle', gap: 5, weight: 600 });
  s.bouquet(1065, 690, 0.72);
  return s;
};

const index = () => {
  const s = new Spread({ tab: 'index' }), mid = (R + RR) / 2;
  s.meadow(62, 34, 618, 932, '#FBF3EC');
  s.raw(`<g transform="rotate(8 1130 210)">`); s.frame(1070, 140, 150, 140, PALE); s.heart(1160, 205, 15, ROSE); s.raw('</g>');
  s.bouquet(1010, 214, 1.05);
  s.frame(903, 372, 260, 52, PLUM); s.h(mid, 406, 'Monthly Planner', 25, { at: 'middle', fill: '#fff' });
  MONTHS.forEach((m, i) => {
    const x = R + (i % 4) * 143, y = 442 + Math.floor(i / 4) * 54;
    s.text(x + 70, y + 31, m, 22, { at: 'middle', weight: 600 });
    s.link(`month-${two(i + 1)}`, m, x, y, 141, 48);
  });
  s.rule(R, 616, RR); s.rule(R, 694, RR);
  [['goals', 'Goals'], ['self-care', 'Self-Care'], ['wellness', 'Wellness']].forEach(([id, t], i) => {
    s.h(R + 95 + i * 190, 664, t, 23, { at: 'middle' }); s.link(id, t, R + i * 190, 620, 190, 70);
    if (i) s.rule(R + i * 190, 636, R + i * 190, 676);
  });
  Object.entries(PAPERS).forEach(([id, [t, draw]], i) => {
    const x = R + i * 148, kept = s.fields.length;
    s.frame(x, 726, 126, 150, '#fff'); draw(s, x + 14, 740, 98, 122, 17); s.fields.length = kept;
    s.text(x + 63, 906, t, 20, { at: 'middle', weight: 600 });
    s.link(`note-${id}-01`, `${t} notes`, x, 726, 126, 186);
  });
  return s;
};

const goals = () => {
  const s = new Spread({ tab: 'goals', leather: true });
  const stitch = (d) => s.raw(`<path d="${d}" fill="none" stroke="#D9BFC4" stroke-width="2.2" stroke-dasharray="9 6"/>`);
  s.sprig(120, 560, 330, -82, '#B7C2A8'); s.sprig(170, 520, 230, -58, '#EBD3C8', true); s.sprig(560, 420, 260, -100, '#B7C2A8');
  s.raw(`<g transform="rotate(-11 260 470)"><rect x="140" y="300" width="250" height="360" rx="6" fill="#FBF3EC"/></g><g transform="rotate(9 460 470)"><rect x="345" y="320" width="240" height="340" rx="6" fill="#EBDAC9"/></g>`);
  s.raw('<g transform="rotate(-11 260 470)">'); s.text(265, 380, 'Dream', 62, { font: 'Great Vibes', at: 'middle' }); s.vine(185, 410, 160); s.raw('</g>');
  s.raw('<g transform="rotate(9 460 470)">'); s.text(465, 400, 'Begin', 62, { font: 'Great Vibes', at: 'middle' }); s.heart(465, 438, 13, ROSE); s.raw('</g>');
  s.raw(`<path d="M92 500C220 520 300 640 420 640S600 610 660 620V930H92Z" fill="#6A4457"/>`);
  stitch('M104 516C222 536 300 654 420 654S596 624 648 634V918H104Z');
  s.sprig(150, 880, 250, -48, '#D9BFC4'); s.sprig(210, 890, 200, -20, '#B7C2A8', true);
  s.sticker('real_objects/compass', 430, 690, 200);
  s.raw(`<path d="M150 80H590V210L370 292L150 210Z" fill="#6A4457"/>`); stitch('M162 92H578V202L370 279L162 202Z');
  s.flower(370, 262, 30, ROSE);
  for (const i of range(4)) {
    const y = 62 + (i - 1) * 222;
    s.pill(`goal-${i}`, `Goal ${i}`, R, y, 170);
    s.ruled(`goal-${i}`, `Goal ${i}`, R, y + 48, RR - R, 4, 38);
  }
  s.text(R, 950, 'Tap a goal to plan it on its own page.', 19, { fill: '#7D666E' });
  return s;
};

const goal = (i) => {
  const s = new Spread({ tab: 'goals' });
  s.values = { number: `Goal ${i}` };
  s.title('My Goal', ['goals', 'All goals']);
  s.field('text', 'number', 'Goal number', 320, 56, 150, 34);
  s.h(L, 140, 'What I want', 22); s.ruled('what', 'What I want', L, 144, 400, 3, 38);
  s.h(L, 306, 'Why it matters to me', 22); s.ruled('why', 'Why it matters to me', L, 310, 400, 5, 38);
  s.h(L, 548, 'What keeps me going', 22); s.ruled('going', 'What keeps me going', L, 552, 400, 4, 38);
  s.frame(L, 746, 400, 184); s.h(L + 200, 782, 'My reward', 22, { at: 'middle' }); s.area('reward', 'My reward', L + 20, 796, 360, 118);
  s.h(590, 146, 'Step by step', 21, { at: 'middle' });
  s.raw(`<path d="M590 166V920" stroke="${GOLD}" stroke-width="3" stroke-dasharray="2 9" stroke-linecap="round"/>`);
  s.flower(590, 220, 50, ROSE); s.leaf(590, 312, 46, -150); s.leaf(590, 312, 46, -30); s.heart(590, 390, 26, '#B9798F'); s.tulip(590, 478, 32, GOLD);
  s.leaf(590, 568, 46, -150, MOSS); s.leaf(590, 568, 46, -30, MOSS); s.flower(590, 650, 38, '#EBB9B4', 20); s.heart(590, 734, 26, ROSE); s.flower(590, 850, 56, GOLD, 10);
  s.h(R, 86, 'How far I have come', 28);
  const gx = R + 66, cw = 42, ch = 52;
  for (const v of range(5)) s.text(gx - 10, 112 + (5 - v) * ch + 32, `${v * 20}%`, 18, { at: 'end' });
  MONTHS.forEach((m, k) => {
    s.text(gx + (k + 0.5) * cw, 112 + 5 * ch + 24, m[0], 18, { at: 'middle', weight: 700 });
    for (const v of range(5)) {
      const y = 112 + (5 - v) * ch;
      s.rect(gx + k * cw, y, cw, ch, 'none', LINE, 0, 1.5);
      s.field('rate', `progress-${two(k + 1)}-${v}`, `${m} ${v * 20}%`, gx + k * cw + 1, y + 1, cw - 2, ch - 2, { group: `progress-${two(k + 1)}`, value: v });
    }
  });
  s.rect(R, 428, 230, 40, PLUM); s.h(R + 14, 456, 'Month', 20, { fill: '#fff' }); s.h(R + 216, 456, 'Done', 20, { fill: '#fff', at: 'end' });
  MONTHS.forEach((m, k) => { const y = 474 + k * 38; s.text(R + 14, y + 24, m, 20); s.tick(`done-${two(k + 1)}`, `${m} done`, R + 180, y + 3, 28, { round: true }); });
  s.h(1010, 456, 'What worked', 22); s.ruled('worked', 'What worked', 1010, 462, 308, 5, 38);
  s.h(1010, 696, 'What I would change', 22); s.ruled('change', 'What I would change', 1010, 702, 308, 6, 38);
  return s;
};

const selfCare = () => {
  const s = new Spread({ tab: 'self-care' });
  s.title('A Year of Self-Care', ['index', 'Index']);
  s.pill('hair', 'Hair Routine', L, 108, 200);
  s.write('promise', 'A promise to myself', 320, 146, LR - 320);
  [['Mind', 'Body', 'Soul'], ['Time', 'Beauty', 'Home'], ['Food', 'Making', 'Moving']].forEach((names, r) => names.forEach((t, c) => {
    const x = L + c * 194, y = 200 + r * 256;
    s.h(x + 92, y, t, 23, { at: 'middle' });
    for (const i of range(5)) s.todo(`${t.toLowerCase()}-${i}`, `${t} ${i}`, x, y + 6 + i * 38, 184);
  }));
  s.yearGrid();
  s.sticker('real_nature/succulent', 1166, 640, 150, 170); s.sticker('real_food/teapot', 1150, 800, 170, 140);
  return s;
};

const hair = () => {
  const s = new Spread({ tab: 'self-care' });
  s.title('Hair Routine', ['self-care', 'Self-Care']);
  s.h(L, 146, 'My hair goals', 22); s.ruled('goals', 'My hair goals', L, 150, LR - L, 4, 38);
  s.h(L, 352, 'Salon visits', 22); s.ruled('salon', 'Salon visits', L, 356, LR - L, 4, 38);
  s.h(L, 558, 'Products I love', 22);
  for (const i of range(5)) s.todo(`product-${i}`, `Product ${i}`, L, 566 + i * 38, LR - L);
  s.frame(L, 780, LR - L, 156); s.h((L + LR) / 2, 814, 'Dream hair', 22, { at: 'middle' }); s.area('dream', 'Dream hair', L + 20, 824, LR - L - 40, 100);
  s.yearGrid();
  s.sticker('real_decor/mirror', 1160, 590, 160, 240); s.sticker('real_nature/green_leaves', 1160, 820, 160, 120);
  return s;
};

const wellness = () => {
  const s = new Spread({ tab: 'wellness' });
  s.title('A Year of Wellness', ['index', 'Index']);
  s.raw(`<defs><linearGradient id="steel"><stop offset="0" stop-color="#3F2433"/><stop offset=".22" stop-color="#8D5C74"/><stop offset=".6" stop-color="#6A4056"/><stop offset="1" stop-color="#351D2A"/></linearGradient><linearGradient id="cap"><stop offset="0" stop-color="#2A2226"/><stop offset=".3" stop-color="#5B4F55"/><stop offset="1" stop-color="#1E181B"/></linearGradient></defs>
    <ellipse cx="205" cy="925" rx="105" ry="13" fill="#000" opacity=".15"/><path d="M146 168H116a14 14 0 0 0 -14 14v34a14 14 0 0 0 14 14h30" fill="none" stroke="#2F272B" stroke-width="13"/><rect x="142" y="140" width="126" height="86" rx="12" fill="url(#cap)"/><rect x="146" y="226" width="118" height="12" fill="#CFC5C8"/><path d="M146 238H264Q302 262 302 312V894Q302 924 272 924H138Q108 924 108 894V312Q108 262 146 238Z" fill="url(#steel)"/>`);
  s.text(205, 520, 'Drink', 66, { font: 'Great Vibes', fill: '#fff', at: 'middle' }); s.text(205, 588, 'more', 66, { font: 'Great Vibes', fill: '#fff', at: 'middle' }); s.text(205, 656, 'water', 66, { font: 'Great Vibes', fill: '#fff', at: 'middle' }); s.heart(205, 706, 16, '#fff');
  s.frame(346, 130, 322, 610);
  const mid = 507;
  s.h(mid, 172, 'Start date', 22, { at: 'middle' }); s.write('start', 'Start date', 376, 218, 262, 'date');
  s.h(mid, 266, 'Gym pass', 22, { at: 'middle' });
  MONTHS.forEach((m, k) => { const x = k < 6 ? 380 : 526, y = 284 + (k % 6) * 42; s.text(x, y + 23, m.slice(0, 3), 21); s.tick(`gym-${two(k + 1)}`, `Gym pass ${m}`, x + 62, y, 32, { round: true }); });
  s.h(mid, 576, 'Monthly fee', 22, { at: 'middle' }); s.write('fee', 'Monthly fee', 376, 622, 262);
  s.h(mid, 666, 'Cost for the year', 22, { at: 'middle' }); s.write('cost', 'Cost for the year', 376, 712, 262);
  s.sticker('real_fun/football', 350, 780, 150); s.sticker('real_food/apple', 480, 830, 105); s.sticker('real_food/bananas', 560, 790, 125, 140);
  s.h(R, 84, 'Move every month', 28);
  MONTHS.forEach((m, k) => {
    const x = R + (k % 3) * 192, y = 108 + Math.floor(k / 3) * 152;
    s.rect(x, y, 184, 142, k % 2 ? '#fff' : PALE, LINE, 10, 1.5); s.h(x + 12, y + 28, m.slice(0, 3), 20); s.area(`move-${two(k + 1)}`, m, x + 8, y + 36, 168, 98);
  });
  const pts = range(48).map((i) => { const a = i * Math.PI / 24, r = i % 2 ? 1 : 0.93; return `${(900 + 142 * r * Math.cos(a)).toFixed(1)},${(840 + 92 * r * Math.sin(a)).toFixed(1)}`; });
  s.raw(`<polygon points="${pts.join(' ')}" fill="${PLUM}"/><ellipse cx="900" cy="840" rx="118" ry="72" fill="none" stroke="#D9BFC4" stroke-width="2" stroke-dasharray="7 5"/>`);
  s.h(900, 834, '75-Day', 32, { at: 'middle', fill: '#fff' }); s.h(900, 868, 'Challenge', 26, { at: 'middle', fill: '#fff' });
  s.link('challenge', '75-Day Challenge', 758, 748, 284, 184);
  s.sticker('real_food/lemon', 1070, 838, 90); s.sticker('real_nature/leafy_pot_plant', 1150, 740, 165, 200);
  return s;
};

const challenge = () => {
  const s = new Spread({ tab: 'wellness' });
  s.title('75-Day Challenge', ['wellness', 'Wellness']);
  s.text(R, 82, 'Every day: drink water, move, eat well.', 21, { fill: '#7D666E' });
  const cols = [[1, 12, L], [13, 24, L + 196], [25, 36, L + 392], [37, 49, R], [50, 62, R + 196], [63, 75, R + 392]];
  for (const [from, to, x] of cols) {
    [DROP, DUMBBELL, APPLE].forEach((d, k) => icon(s, x + 62 + k * 44, 130, d, k === 1 ? 0.8 : 0.95));
    for (let d = from; d <= to; d++) {
      const y = 156 + (d - from) * 52;
      s.text(x + 34, y + 25, two(d), 20, { at: 'end', weight: 700 });
      ['water', 'move', 'food'].forEach((w, k) => s.tick(`day-${two(d)}-${w}`, `Day ${d}: ${w}`, x + 45 + k * 44, y, 34, { round: true }));
    }
  }
  s.h(L, 822, 'My rules', 21); s.ruled('rules', 'My rules', L, 826, LR - L, 3, 38);
  s.h(R, 860, 'How I feel now', 21); s.ruled('feel', 'How I feel now', R, 864, RR - R, 2, 38);
  return s;
};

const month = (m) => {
  const s = new Spread({ month: m }), first = utc(m, 1), start = first - at(first).wd * DAY;
  const weeks = Math.ceil((at(first).wd + daysIn(m)) / 7);
  s.h(L, 88, MONTHS[m - 1], 38); s.h(LR, 88, YEAR, 30, { at: 'end', fill: '#A94F68' });
  for (const w of range(weeks)) {
    const n = weekOf(start) + w - 1, x = L + (w - 1) * 96;
    s.bar(x, 106, 90, 36, `Week ${n}`, PALE, { r: 18, size: 18, weight: 700, stroke: LINE });
    s.link(`week-${two(n)}`, `Week ${n}`, x, 106, 90, 36);
  }
  const cw = (LR - L) / 7, ch = 426 / weeks, top = 184;
  DAYS.forEach((d, i) => s.h(L + (i + 0.5) * cw, 174, d, 19, { at: 'middle' }));
  for (let c = 0; c < weeks * 7; c++) {
    const t = start + c * DAY, { m: mm, d } = at(t), x = L + (c % 7) * cw, y = top + Math.floor(c / 7) * ch, own = mm === m;
    s.rect(x, y, cw, ch, own ? '#fff' : PALE, LINE, 0, 1.5);
    s.text(x + 7, y + 20, d, 18, { weight: 700, fill: own ? (c % 7 > 4 ? '#A94F68' : INK) : '#BCA7A9' });
    if (!own) continue;
    s.link(dayId(t), `Open ${d} ${MONTHS[m - 1]}`, x, y, cw, 25);
    s.area(`day-${two(d)}`, `${d} ${MONTHS[m - 1]}`, x + 3, y + 26, cw - 6, ch - 29);
  }
  s.h(L, 652, 'Do not forget', 22); s.ruled('remember', 'Do not forget', L, 656, 390, 3, 38);
  s.sticker('real_objects/light_bulb', 520, 632, 130, 140);
  s.h(L, 812, 'This month so far', 22);
  ['Habits', 'Exercise', 'Reading'].forEach((t, i) => {
    const cx = L + 74 + i * 208, cy = 880, id = t.toLowerCase();
    for (const k of range(12)) {
      const a = (k - 0.5) * 30, rad = a * Math.PI / 180, x = cx + 43 * Math.sin(rad), y = cy - 43 * Math.cos(rad);
      s.raw(`<rect x="${x - 9.5}" y="${y - 10}" width="19" height="20" rx="4" fill="#fff" stroke="${LINE}" stroke-width="1.8" transform="rotate(${a} ${x} ${y})"/>`);
      s.field('rate', `${id}-${k}`, `${t} ${k} of 12`, x - 9.5, y - 10, 19, 20, { rot: a, group: id, value: k });
    }
    icon(s, cx, cy, [LEAF, DUMBBELL, 'M0 -8Q-8 -13 -17 -10V9Q-8 6 0 11Q8 6 17 9V-10Q8 -13 0 -8ZM-1 -6h2v14h-2Z'][i], 0.95, '#A94F68');
    s.text(cx, 954, t, 19, { at: 'middle', weight: 600 });
  });
  s.h((R + RR) / 2, 86, 'What matters this month', 25, { at: 'middle' });
  for (const i of range(7)) s.todo(`priority-${i}`, `Priority ${i}`, R, 98 + i * 40, RR - R);
  const edge = [...range(7).flatMap((k) => [[762 + (k - 0.5) * 220 / 7, 428], [762 + (k - 0.5) * 220 / 7, 684]]), ...range(8).flatMap((k) => [[762, 428 + (k - 0.5) * 32], [982, 428 + (k - 0.5) * 32]])];
  const lace = edge.map(([x, y]) => `<circle cx="${x}" cy="${y}" r="17" fill="${TAB}"/>`).join('') + edge.map(([x, y]) => `<circle cx="${x + (x === 762 ? -5 : x === 982 ? 5 : 0)}" cy="${y + (y === 428 ? -5 : y === 684 ? 5 : 0)}" r="5" fill="${PAPER}"/>`).join('');
  s.raw(`${lace}<rect x="762" y="428" width="220" height="256" rx="26" fill="${TAB}"/><rect x="774" y="440" width="196" height="232" rx="18" fill="${PALE}" stroke="#fff" stroke-width="3"/>`);
  s.h(872, 474, 'My focus', 22, { at: 'middle' }); s.area('focus', 'My focus', 786, 484, 172, 176);
  [['grateful', 'Grateful for', 410], ['learned', 'What I learned', 562]].forEach(([id, t, y]) => { s.bar(1036, y, 282, 36, t, '#fff', { ...SERIF, stroke: LINE, r: 18, size: 20 }); s.ruled(id, t, 1036, y + 38, 282, 3, 34); });
  s.h((R + RR) / 2, 748, 'Wins of the month', 25, { at: 'middle' }); s.ruled('wins', 'Wins of the month', R, 756, RR - R, 5, 38);
  return s;
};

const short = (t) => { const { d, m } = at(t); return `${d} ${MONTHS[m - 1].slice(0, 3)}`; };
const weekStart = (n) => WEEK1 + (n - 1) * 7 * DAY;
const weekMonth = (n) => at(Math.min(Math.max(weekStart(n) + 3 * DAY, FIRST), LAST)).m; // the month most of the week is in
const week = (n) => {
  const m = weekMonth(n), s = new Spread({ month: m }), t0 = weekStart(n);
  s.values = { week: `Week ${n}: ${short(t0)} – ${short(t0 + 6 * DAY)}` };
  s.title('My Week', [`month-${two(m)}`, 'Month']);
  s.field('text', 'week', 'Week', 310, 56, 270, 34);
  if (n > 1) s.link(`week-${two(n - 1)}`, 'Week before', 588, 56, 36, 36);
  if (n < WEEKS) s.link(`week-${two(n + 1)}`, 'Week after', 632, 56, 36, 36);
  const drawn = s.links.length; // the arrows are on every picture; only real pages get a tap area
  s.arrow('', '', 588, 56, -1); s.arrow('', '', 632, 56, 1); s.links.length = drawn;
  s.vine(L, 122, 330); s.pill(`skin-${two(n)}`, 'Skin Routine', 468, 102, 200);
  LONG.forEach((d, i) => {
    const left = i < 4, x = left ? L : R, y = left ? 176 + i * 198 : 84 + (i - 4) * 198, w = (left ? LR : RR) - x, t = t0 + i * DAY, id = d.slice(0, 3).toLowerCase();
    s.h(x, y, d, 24);
    s.values[`${id}-date`] = short(t);
    s.field('text', `${id}-date`, `${d} date`, x + w - 110, y - 26, 110, 32);
    if (t >= FIRST && t <= LAST) s.link(dayId(t), `Open ${d}`, x, y - 26, w - 120, 32);
    s.ruled(id, d, x, y + 8, w, 4, 38);
  });
  s.h(R, 678, 'Notes', 24); s.ruled('notes', 'Notes', R, 686, RR - R, 6, 40);
  return s;
};

const skin = (n) => {
  const s = new Spread({ month: weekMonth(n) }), t0 = weekStart(n);
  s.values = { week: `Week ${n}: ${short(t0)} – ${short(t0 + 6 * DAY)}` };
  s.title('Skin Routine', [`week-${two(n)}`, 'My week']);
  s.field('text', 'week', 'Week', 398, 56, 270, 34);
  [['Morning', [['Cleanser', BUBBLES], ['Serum', DROP], ['Moisturiser', JAR], ['Sunscreen', SUN]]],
    ['Afternoon', [['Sunscreen', SUN], ['Water', DROP], ['Lip care', LIPS], ['Face mist', LEAF]]],
    ['Night', [['Cleanser', BUBBLES], ['Treatment', DROP], ['Moisturiser', JAR], ['Lip care', LIPS]]]].forEach(([part, items], r) => {
    const y = 146 + r * 276, id = part.toLowerCase();
    s.h(L, y, part, 24);
    items.forEach(([t, d], i) => {
      const x = L + i * 145;
      s.rect(x, y + 14, 137, 138, r % 2 ? '#fff' : PALE, LINE, 10, 1.5);
      icon(s, x + 68, y + 46, d, 1.25); s.text(x + 68, y + 92, t, 19, { at: 'middle', weight: 600 });
      s.tick(`${id}-${i + 1}`, `${part}: ${t}`, x + 52, y + 106, 34, { round: true, fill: '#fff' });
    });
    s.ruled(`${id}-notes`, `${part} notes`, L, y + 156, LR - L, 2, 38);
  });
  s.text(R, 92, 'Dear me,', 42, { font: 'Great Vibes' }); s.ruled('dear', 'Dear me', R, 100, RR - R, 3, 38);
  s.h((R + RR) / 2, 262, 'Little rituals this week', 24, { at: 'middle' });
  DAYS.forEach((d, i) => {
    const y = 282 + i * 56;
    s.rect(R, y, 80, 56, i % 2 ? '#fff' : PALE, LINE, 0, 1.5); s.rect(R + 80, y, RR - R - 80, 56, 'none', LINE, 0, 1.5);
    s.h(R + 40, y + 36, d, 20, { at: 'middle' }); s.field('text', `ritual-${d.toLowerCase()}`, `Ritual ${d}`, R + 90, y + 11, RR - R - 100, 36);
  });
  s.h(R, 720, 'Products I love', 24);
  for (const i of range(5)) s.todo(`product-${i}`, `Product ${i}`, R, 730 + i * 41, 400);
  s.sticker('real_objects/oil_lamp', 1170, 690, 150, 250);
  return s;
};

const day = (t) => {
  const { m, d, wd } = at(t), s = new Spread({ month: m }), n = weekOf(t);
  s.values = { date: `${LONG[wd]}, ${d} ${MONTHS[m - 1]} ${YEAR}` };
  s.title('My Day', [`month-${two(m)}`, 'Month']);
  s.field('text', 'date', 'Date', L, 100, 330, 34);
  if (t > FIRST) s.link(dayId(t - DAY), 'Day before', 270, 56, 36, 36);
  if (t < LAST) s.link(dayId(t + DAY), 'Day after', 312, 56, 36, 36);
  const drawn = s.links.length;
  s.arrow('', '', 270, 56, -1); s.arrow('', '', 312, 56, 1); s.links.length = drawn;
  s.bar(358, 56, 78, 36, 'Week', PALE, { r: 18, size: 18, weight: 700, stroke: LINE }); s.link(`week-${two(n)}`, 'My week', 358, 56, 78, 36);
  s.vine(L, 150, 330);
  [['Sun', SUN], ['Cloud', CLOUD], ['Rain', RAIN], ['Snow', SNOW]].forEach(([w, p], i) => {
    const x = 462 + i * 53;
    s.raw(`<circle cx="${x + 22}" cy="80" r="22" fill="${PALE}"/>`); icon(s, x + 22, 80, p, 0.95);
    s.tick(`weather-${i + 1}`, `Weather: ${w}`, x + 7, 110, 30, { round: true, type: 'pick', group: 'weather', value: i + 1 });
  });
  s.h((L + LR) / 2, 196, 'Top three', 25, { at: 'middle' });
  for (const i of range(3)) s.todo(`top-${i}`, `Priority ${i}`, L, 200 + i * 42, LR - L);
  s.h(L, 378, 'My mood', 23); s.faces('mood', L, 392, 49, 44);
  s.h(L, 484, 'Water', 23);
  for (const g of range(8)) {
    const x = L + 28 + ((g - 1) % 4) * 60, y = 526 + Math.floor((g - 1) / 4) * 62;
    s.raw(`<path transform="translate(${x} ${y}) scale(1.7)" d="${DROP}" fill="#fff" stroke="#6C9DB5" stroke-width="1.4"/>`);
    s.field('rate', `water-${g}`, `Glass ${g}`, x - 23, y - 27, 46, 58, { group: 'water', value: g });
  }
  s.frame(372, 350, 296, 276); s.h(520, 388, "Today's goal", 23, { at: 'middle' }); s.area('goal', "Today's goal", 390, 400, 260, 208);
  s.bar(L, 650, LR - L, 42, 'Notes', '#fff', { ...SERIF, stroke: LINE, r: 21, size: 22 });
  s.ruled('notes', 'Notes', L, 694, LR - L, 5, 40);
  s.sprig(L, 948, 110, -14, SAGE); s.labelled('proud', 'Proud of', 230, 330, 944, LR, { size: 21 });
  s.h(R, 86, 'Schedule', 30);
  s.rect(R, 112, RR - R, 832, '#fff', LINE);
  for (const i of range(20)) {
    const hour = i + 4, y = 112 + (i - 1) * 41.6, label = `${hour % 12 || 12} ${hour < 12 || hour === 24 ? 'AM' : 'PM'}`;
    if (i % 2) s.rect(R + 1, y, 91, 41.6, PALE);
    if (i > 1) s.rule(R, y, RR, y, 1.3);
    s.text(R + 80, y + 28, label, 20, { at: 'end', weight: 600 });
    s.field('text', `hour-${two(hour)}`, label, R + 100, y + 4, i === 1 ? 380 : RR - R - 108, 34);
  }
  s.rule(R + 92, 112, R + 92, 944, 1.5);
  s.sticker('real_objects/alarm_clock', 1234, 44, 96, 108, 8);
  return s;
};

const PAPERS = {
  lined: ['Lined', (s, x, y, w, h, g, id = 'note') => s.ruled(id, 'Note', x, y, w, Math.floor(h / g), g)],
  squares: ['Squares', (s, x, y, w, h, g, id = 'note') => {
    const n = Math.floor(w / g), k = Math.floor(h / g);
    for (let i = 0; i <= n; i++) s.rule(x + i * g, y, x + i * g, y + k * g, 1.3);
    for (let j = 0; j <= k; j++) s.rule(x, y + j * g, x + n * g, y + j * g, 1.3);
    s.area(id, 'Note', x, y, n * g, k * g);
  }],
  dots: ['Dots', (s, x, y, w, h, g, id = 'note') => {
    for (let j = y; j <= y + h; j += g) for (let i = x; i <= x + w; i += g) s.raw(`<circle cx="${i}" cy="${j}" r="2" fill="${LINE}"/>`);
    s.area(id, 'Note', x, y, w, h);
  }],
  blank: ['Blank', (s, x, y, w, h, g, id = 'note') => s.area(id, 'Note', x, y, w, h)],
};
const NOTES = 10; // pages of each paper
const notes = () => {
  const s = new Spread({ tab: 'notes' });
  s.title('My Notes', ['index', 'Index']);
  s.text(R, 82, 'Tap a number to open that page.', 21, { fill: '#7D666E' });
  Object.entries(PAPERS).forEach(([id, [t, draw]], i) => {
    const x = i % 2 ? R : L, y = i < 2 ? 116 : 536, kept = s.fields.length;
    s.rect(x, y, 570, 396, i === 0 || i === 3 ? PALE : '#fff', LINE, 16);
    s.h(x + 24, y + 44, t, 26);
    s.frame(x + 24, y + 64, 190, 308, '#fff'); draw(s, x + 39, y + 79, 160, 278, 23); s.fields.length = kept;
    for (const n of range(NOTES)) {
      const cx = x + 238 + ((n - 1) % 3) * 106, cy = y + 60 + Math.floor((n - 1) / 3) * 80;
      s.bar(cx, cy, 92, 66, n, i === 0 || i === 3 ? '#fff' : PALE, { ...SERIF, stroke: LINE, r: 14, size: 26 });
      s.link(`note-${id}-${two(n)}`, `${t} page ${n}`, cx, cy, 92, 66);
    }
  });
  return s;
};
const note = (id, n) => {
  const s = new Spread({ tab: 'notes' }), go = (k) => `note-${id}-${two((k + NOTES - 1) % NOTES + 1)}`;
  s.values = { page: `${n} of ${NOTES}` };
  s.arrow('notes', 'My notes', L - 6, 56, -1);
  s.labelled('title', 'Title', L + 44, 200, 90, LR); s.labelled('date', 'Date', R, 810, 90, 1080, { type: 'date' });
  s.field('text', 'page', 'Page', 1130, 56, 90, 34);
  s.arrow(go(n - 1), 'Page before', 1234, 56, -1); s.arrow(go(n + 1), 'Page after', 1280, 56, 1);
  PAPERS[id][1](s, L, 116, LR - L, 820, 38, 'left'); PAPERS[id][1](s, R, 116, RR - R, 820, 38, 'right');
  return s;
};

const dates = Array.from({ length: (LAST - FIRST) / DAY + 1 }, (_, i) => FIRST + i * DAY);
await writeBook({
  folder: `${YEAR}-wellness`, nav: NAV, ink: INK, mark: '#A94F68', preview: process.argv[3],
  info: { id: `wellness-${YEAR}`, name: `Life & Wellness ${YEAR}`, year: YEAR, apps: ['discipline360', 'mydiary', 'planning360'] },
  plan: [
    ['cover', `Life & Wellness ${YEAR}`, cover], ['index', 'Index', index],
    ['goals', 'My goals', goals], ...range(4).map((i) => [`goal-${i}`, `Goal ${i}`, () => goal(i), 'goal']),
    ['self-care', 'A Year of Self-Care', selfCare], ['hair', 'Hair Routine', hair],
    ['wellness', 'A Year of Wellness', wellness], ['challenge', '75-Day Challenge', challenge],
    ...range(12).map((m) => [`month-${two(m)}`, `${MONTHS[m - 1]} ${YEAR}`, () => month(m)]),
    ...range(WEEKS).map((n) => [`week-${two(n)}`, `Week ${n}`, () => week(n), `week-in-${two(weekMonth(n))}`]),
    ...range(WEEKS).map((n) => [`skin-${two(n)}`, `Skin Routine, week ${n}`, () => skin(n), `skin-in-${two(weekMonth(n))}`]),
    ...dates.map((t) => [dayId(t), `${at(t).d} ${MONTHS[at(t).m - 1]}`, () => day(t), `day-in-${two(at(t).m)}`]),
    ['notes', 'My Notes', notes],
    ...Object.entries(PAPERS).flatMap(([id, [t]]) => range(NOTES).map((n) => [`note-${id}-${two(n)}`, `${t} note ${n}`, () => note(id, n), `note-${id}`])),
  ],
});
