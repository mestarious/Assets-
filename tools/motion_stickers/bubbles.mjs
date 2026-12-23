import { F, GOLD, abs, at, ci, el, frac, fx, heart, lg, ln, map, max, p, pattern, rr, seg, show, spring, star, tx, w, floor, cos, sin, TAU, smooth, range, beat } from './lib.mjs';
import { bubble } from './social.mjs';

const sh = () => F.shadow(9, 9, .35);
/** Springs in, wobbles, then leaves. */
const pop = (t, ...x) => at(256, 246, { s: (.5 + .5 * show(t)) * (1 + .03 * w(t, 0, 2)), r: 3 * w(t) }, x);
const burst = (n, a, b, k = 1) => 'M' + range(n * 2).map(i => { const q = i * Math.PI / n - 1.57, r = i % 2 ? b : a * (1 + .1 * sin(i * 2.4)); return `${(cos(q) * r).toFixed(1)} ${(sin(q) * r * k).toFixed(1)}`; }).join('L') + 'Z';
const dots = (a, b) => pattern(24, rr(12, 12, 24, 24, 0, a) + ci(6, 6, 4.5, b) + ci(18, 18, 4.5, b));
const word = (s, size, fill, line, sw = 20) => tx(0, 6, s, size, fill, `stroke="${line}" stroke-width="${sw}" stroke-linejoin="round" paint-order="stroke"`);
const comic = (s, size, a, b, fill, n = 13) => t => fx(sh(), pop(t, p(burst(n, 236, 158, .84), '#111'), at(0, 0, { s: .93 }, p(burst(n, 236, 158, .84), a)), at(0, 0, { s: .8 }, p(burst(n, 236, 158, .84), dots(b, a))), at(0, 0, { r: -7 }, word(s, size, fill, '#111'))));
const say = (s, size, bg, ink, side = -1, W = 400, H = 210) => t => fx(sh(), pop(t, p(bubble(W, H, 60, side), bg()), tx(0, 5, s, size, ink)));
const cloud = 'M-150 74C-224 74 -232 -10 -170 -30C-176 -110 -80 -140 -40 -98C0 -160 110 -140 118 -72C196 -84 226 4 170 40C160 92 90 100 60 76C20 112 -60 110 -84 76C-104 90 -130 88 -150 74Z';
const typed = (s, t) => s.slice(0, Math.ceil(s.length * seg(t, .04, .55)));

export default ['bubbles', 'Speech bubbles', [
  ['bubble_wow', 'WOW burst', comic('WOW!', 128, '#ffd21f', '#ffb000', '#ff2f4d')],
  ['bubble_boom', 'BOOM burst', comic('BOOM!', 112, '#ff5a2e', '#e8301a', '#ffe14a')],
  ['bubble_pow', 'POW burst', comic('POW!', 128, '#38c8ff', '#1a93ec', '#fff')],
  ['bubble_omg', 'OMG burst', comic('OMG!', 122, '#ff7ac0', '#ff4aa2', '#fff', 16)],
  ['bubble_bam', 'BAM burst', comic('BAM!', 128, '#8f5bff', '#6a2fe8', '#ffe14a', 11)],
  ['bubble_haha', 'Haha', say('HAHA', 116, () => lg(['#ffe45c', '#ffb81f']), '#3a2200')],
  ['bubble_hello', 'Hello', say('Hello!', 112, () => '#fff', '#1a1a22')],
  ['bubble_yes', 'Yes', say('YES!', 126, () => lg(['#5be08c', '#1fae5a']), '#fff', 1, 380)],
  ['bubble_no', 'No', t => fx(sh(), at(256 + 9 * w(t, 0, 5) * (1 - seg(t, .5, .7)), 246, {}, p(bubble(340, 210, 60, 1), lg(['#ff7a7f', '#e8172f'])), tx(0, 5, 'NO!', 130)))],
  ['bubble_love_you', 'Love you', t => fx(sh(), pop(t, p(bubble(440, 210, 80), lg(['#ffc4da', '#ff7fae'])), tx(-34, 5, 'Love u', 98), at(168, 4, { s: .42 * (1 + .18 * beat(t)) }, p(heart(100), '#ff1f45'))))],
  ['bubble_lol', 'LOL', say('LOL', 140, () => lg(['#9d7bff', '#6438e8']), '#fff', 1, 370)],
  ['bubble_why', 'Why', say('Why??', 112, () => lg(['#ffb35c', '#f57c1f']), '#fff')],
  ['bubble_think', 'Thought cloud', t => fx(sh(), at(256, 210 + 6 * w(t), { s: 1.05 }, fx(F.puff(14, .2, .15), p(cloud, '#fff')), map(3, i => ci(-64 + i * 64, -16 * max(0, w(t, -i * .14)), 17, '#6b7280'))), ci(150, 376 + 4 * w(t, .2), 27, '#fff'), ci(106, 430 + 4 * w(t, .35), 16, '#fff'))],
  ['bubble_idea', 'Idea cloud', t => fx(sh(), at(256, 210 + 6 * w(t), { s: 1.05 }, fx(F.puff(14, .2, .15), p(cloud, '#fff')), at(0, -14, {}, t % .5 < .32 ? fx(F.neon('#ffc21a', 11), bulb('#fff1a0')) : bulb('#d8dbe3'))), ci(150, 376 + 4 * w(t, .2), 27, '#fff'), ci(106, 430 + 4 * w(t, .35), 16, '#fff'))],
  ['bubble_heart_talk', 'Heart bubble', t => fx(sh(), at(256, 240, { r: 4 * w(t) }, p(bubble(320, 230, 80), '#fff'), at(0, 4, { s: .84 * (1 + .12 * beat(t)) }, fx(F.puff(11, .8, .3), p(heart(100), '#ff2d50')))))],
  ['bubble_shout', 'Shout bubble', t => fx(sh(), at(256, 246, { r: 2 * w(t, 0, 6), s: 1 + .03 * w(t, 0, 4) }, p(burst(18, 240, 184, .74), '#fff', 'stroke="#111" stroke-width="9" stroke-linejoin="round"'), tx(0, 6, 'HEY!!', 116, '#111')))],
  ['bubble_outline', 'Line bubble', t => { const k = floor(t * 6) % 3; return fx(F.rough(2 + k, 8, .02), at(256, 240, {}, ln(bubble(420, 240, 100), '#fff', 11), map(3, i => ci(-80 + i * 80, -18 * max(0, w(t, -i * .14)), 16)))); }],
  ['bubble_neon', 'Neon bubble', t => fx(F.neon('#00e5ff', 12, .75 + .25 * w(t, 0, 2)), at(256, 240, {}, ln(bubble(420, 230, 70), '#e8feff', 9), tx(0, 5, 'Hello', 108, 'none', 'stroke="#e8feff" stroke-width="5"')))],
  ['bubble_message_in', 'Chat message', t => fx(sh(), at(0, 0, { a: 1 - seg(t, .93, 1) }, at(200, 180, { s: spring(t / .2) }, p(bubble(330, 116, 44), '#e9eaf0'), tx(0, 3, 'You there?', 50, '#17181f')), at(320, 350, { s: spring((t - .36) / .2) }, p(bubble(300, 116, 44, 1), lg(['#4fb0ff', '#1b7df2'])), tx(0, 3, 'Always!', 54))))],
  ['bubble_typing_text', 'Typed message', t => fx(sh(), at(256, 240, { a: 1 - seg(t, .94, 1) }, p(bubble(460, 180, 50), '#fff'), `<text x="-196" y="4" font-family="Inter Display, Inter" font-weight="800" font-size="66" dominant-baseline="central" fill="#17181f">${typed('Good vibes', t)}${frac(t * 4) < .5 ? '|' : ''}</text>`))],
  ['bubble_quote', 'Quote marks', t => fx(sh(), [0, 1].map(i => at(256 + (i ? 104 : -104), 256, { s: 1.15 + .08 * w(t, i / 2), r: 5 * w(t, i / 2) }, p('M-70 70V-10C-70 -70 -30 -100 24 -110L34 -76C4 -66 -12 -50 -12 -26H40V70Z', lg(['#fff', '#d9deea'])))))],
  ['bubble_thanks', 'Thank you', t => fx(sh(), pop(t, p(bubble(470, 210, 70), lg(['#ff9b3d', '#ff3d77', '#9b3dff'], 0, 0, 1, 1)), tx(0, 5, 'Thank you!', 82)))],
]];
function bulb(k) { return p('M0 -86C44 -86 66 -52 62 -20C58 8 34 20 32 44H-32C-34 20 -58 8 -62 -20C-66 -52 -44 -86 0 -86Z', k, 'stroke="#8a6a1a" stroke-width="6"') + rr(0, 56, 58, 14, 6, '#8d93a5') + rr(0, 74, 44, 12, 6, '#6b7080'); }
