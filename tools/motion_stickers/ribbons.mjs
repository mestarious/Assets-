import { F, GOLD, abs, at, ci, el, frac, fx, g, lg, ln, map, mix, p, pattern, range, rg, rr, sin, twinkle, w, TAU, clip } from './lib.mjs';

const LOOP = 'M0 -10C-40 -70 -120 -112 -178 -92C-214 -78 -214 58 -178 74C-118 94 -40 46 0 12Z', TAIL = 'M-8 6C-30 70 -66 130 -118 190L-72 184L-52 226C-14 160 14 80 16 8Z';
/** A satin bow; fill may be a gradient, pattern or colour. */
const bow = (t, fill, dark, o = {}) => { const f = w(t), wrap = o.fx ? s => fx(o.fx, s) : s => s, side = s => at(0, 0, { sx: s }, at(0, 0, { r: 5 * w(t, .1) }, wrap(p(TAIL, fill)), p(TAIL, lg([[0, dark, .75], [.4, dark, 0], [1, dark, .3]])), ln('M0 20C-14 90 -44 140 -84 186', '#fff', 4, 'opacity=".35"')), at(0, 0, { r: 4 * f, sx: 1 + .03 * f }, wrap(p(LOOP, fill)), p(LOOP, lg([[0, dark, .1], [.45, dark, 0], [1, dark, .7]], 0, 0, 1, 0)), p('M-14 0C-60 -34 -120 -56 -168 -48C-182 -20 -182 14 -168 34C-120 40 -60 24 -14 4Z', dark, 'opacity=".32"'), ln('M-176 -78C-120 -94 -60 -62 -22 -22', '#fff', 6, 'opacity=".55"'), ln('M-20 8C-60 34 -110 58 -160 56', dark, 4, 'opacity=".5"'))); return [side(1), side(-1), wrap(rr(0, 0, 62, 72, 22, fill)), rr(0, 0, 62, 72, 22, lg([[0, '#fff', .45], [.4, '#fff', 0], [1, dark, .6]])), ln('M-10 -28C-16 -8 -16 10 -10 28M12 -28C8 -8 8 10 12 28', dark, 3, 'opacity=".45"')]; };
const set = (t, ...c) => fx(F.shadow(10, 10, .35), at(256, 226, { r: 4 * w(t, .25), s: 1.1 }, c));
const satin = (a, b, c) => lg([a, b, c, b, a, c], 0, 0, 1, 1);

const UP = 'M4 -6C30 -110 110 -196 196 -190C232 -186 226 -110 190 -58C150 -8 60 6 4 4Z', LOW = 'M4 2C70 6 150 24 158 84C162 140 108 186 78 168C44 146 16 60 4 2Z';
const wings = (t, up, low, detail, o = {}) => { const k = mix(o.min ?? .35, 1, (1 + w(t, 0, o.n || 2)) / 2), half = s => at(0, 0, { sx: s * k, r: 0 }, p(LOW, low), p(UP, up), detail); return [half(1), half(-1)]; };
const body = (c = '#1b130e') => ln('M0 -52C-10 -90 -30 -112 -50 -122M0 -52C10 -90 30 -112 50 -122', c, 4) + ci(-50, -122, 5, c) + ci(50, -122, 5, c) + el(0, -44, 10, 13, c) + el(0, 20, 9, 62, c);
const veins = (c, sw = 3, a = .8) => ln('M4 -4C60 -60 120 -120 194 -186M4 -4C50 -90 90 -150 140 -178M4 -4C80 -50 150 -70 206 -90M4 -4C70 -20 130 -30 168 -40M4 2C60 40 100 60 154 90M4 2C50 60 80 110 126 158M4 2C30 60 50 120 84 166', c, sw, `opacity="${a}"`);
const spots = c => map(8, i => ci(200 - i * 5, -178 + i * 17, 5 - i * .2, c)) + map(6, i => ci(148 - i * 11, 98 + i * 12, 4.5, c));
const edge = (c, sw) => ln(UP, c, sw) + ln(LOW, c, sw);
const fly = (t, s, art, r = 8) => at(256 + 10 * w(t), 270 + 16 * w(t, .25), { s, r: r * w(t, .1) }, art);
const monarch = t => [...wings(t, lg(['#ffbf3f', '#f77f00', '#c84b00'], 0, 0, 1, 1), lg(['#ffa31f', '#d65200']), edge('#17100c', 16) + veins('#17100c', 5, 1) + spots('#fff')), body()];

export default ['ribbons', 'Bows & butterflies', [
  ['bow_pink_satin', 'Pink satin bow', t => set(t, bow(t, satin('#ffd3e2', '#f79cbc', '#e0709a'), '#a12c5d'))],
  ['bow_red_satin', 'Red satin bow', t => set(t, bow(t, satin('#ff6b74', '#e01530', '#a10019'), '#4a000c'))],
  ['bow_black_satin', 'Black satin bow', t => set(t, bow(t, satin('#6b6b76', '#26262c', '#0c0c10'), '#000'))],
  ['bow_white_satin', 'White satin bow', t => set(t, bow(t, satin('#ffffff', '#eef1f7', '#cdd4e2'), '#7f8aa3'))],
  ['bow_blue_satin', 'Blue satin bow', t => set(t, bow(t, satin('#d4ecff', '#8cc3f5', '#5794d6'), '#1f4f91'))],
  ['bow_pink_cut', 'Pink bow sticker', t => fx(F.cut(9), at(256, 226, { r: 7 * w(t), s: 1 }, bow(t, satin('#ffdbe7', '#ffaec8', '#f083a8'), '#b04270')))],
  ['bow_glitter', 'Glitter bow', t => set(t, bow(t, lg(['#ffc4dc', '#e779a8', '#b84c80']), '#7c1f4c', { fx: F.glitter(1 + Math.floor(t * 8)) })) + twinkle(120, 130, 40, t, .1) + twinkle(400, 160, 32, t, .5) + twinkle(256, 400, 28, t, .8)],
  ['bow_gold', 'Gold bow', t => set(t, bow(t, lg(GOLD, 0, 0, 1, 1), '#6b3f00')) + twinkle(130, 140, 38, t, .2) + twinkle(390, 210, 30, t, .7)],
  ['bow_gingham', 'Gingham bow', t => set(t, bow(t, pattern(34, rr(17, 17, 34, 34, 0, '#fff') + rr(8.5, 17, 17, 34, 0, '#f0476c', 'opacity=".55"') + rr(17, 8.5, 34, 17, 0, '#f0476c', 'opacity=".55"')), '#8c1535'))],
  ['bow_polka', 'Polka-dot bow', t => set(t, bow(t, pattern(40, rr(20, 20, 40, 40, 0, '#7c4dff') + ci(10, 10, 7) + ci(30, 30, 7)), '#2b0f7a'))],
  ['bow_neon', 'Neon bow', t => at(256, 230, { r: 4 * w(t) }, fx(F.neon('#ff4fc3', 12, .8 + .2 * w(t, 0, 2)), [1, -1].map(s => at(0, 0, { sx: s }, ln(LOOP, '#fff', 7), ln(TAIL, '#fff', 7))), rr(0, 0, 56, 60, 18, 'none', 'stroke="#fff" stroke-width="7"')))],
  ['bow_line', 'Drawn bow', t => { const j = Math.floor(t * 6) % 3; return at(256, 230, { r: 3 * w(t) }, fx(F.rough(j + 2, 9, .03), [1, -1].map(s => at(0, 0, { sx: s }, ln(LOOP, '#fff', 6), ln(TAIL, '#fff', 6), ln('M-14 0C-60 -20 -90 -26 -130 -20M-14 6C-60 16 -90 24 -124 22', '#fff', 4))), rr(0, 0, 56, 60, 18, 'none', 'stroke="#fff" stroke-width="6"'))); }],
  ['butterfly_monarch', 'Monarch butterfly', t => fx(F.shadow(14, 10, .3), fly(t, 1.08, monarch(t)))],
  ['butterfly_blue', 'Blue morpho', t => fx(F.shadow(14, 10, .3), fly(t, 1.08, [...wings(t, lg(['#c5f3ff', '#28a8ff', '#0b3fc4'], 0, 1, 1, 0), lg(['#7fdcff', '#0f5fe0', '#08227d']), edge('#070d25', 13) + veins('#08227d', 2.5, .6) + spots('#dff6ff')), body('#0a1024')]))],
  ['butterfly_neon_pink', 'Neon pink butterfly', t => fx(F.neon('#ff5cc8', 10), fly(t, 1, [...wings(t, '#ff8fd826', '#ff8fd826', edge('#ffe6f7', 7) + veins('#ffc4ec', 4, .9)), body('#ffe6f7')], 14))],
  ['butterfly_neon_blue', 'Neon blue butterfly', t => fx(F.neon('#22b8ff', 10), fly(t, 1, [...wings(t, '#5fd0ff22', '#5fd0ff22', edge('#e3f8ff', 7) + veins('#a8e8ff', 4, .9)), body('#e3f8ff')], 14))],
  ['butterfly_vintage', 'Vintage butterflies', t => fx(F.cut(6, '#e8cda8'), [[170, 150, .5, -16, 0], [350, 260, .62, 12, .3], [160, 380, .46, -6, .6]].map(([x, y, s, r, q]) => at(x, y, { s, r }, wings(t + q, lg(['#b98a5b', '#6b4327'], 0, 0, 1, 1), lg(['#a87a4d', '#583318']), edge('#24140a', 14) + veins('#24140a', 5, .9) + spots('#f2dcb6'), { min: .6 }), body('#24140a'))))],
  ['butterfly_gold', 'Gold butterfly', t => fx(F.shadow(12, 10, .35), fly(t, 1.06, [...wings(t, lg(GOLD, 0, 0, 1, 1), lg(GOLD, 1, 0, 0, 1), edge('#fff1b8', 6) + veins('#8a5200', 3, .7)), body('#7a4a00')])) + twinkle(110, 120, 36, t, .1) + twinkle(400, 380, 30, t, .5) + twinkle(420, 130, 24, t, .75)],
  ['butterfly_purple', 'Purple butterfly', t => fx(F.shadow(14, 10, .3), fly(t, 1.08, [...wings(t, lg(['#ffd6ff', '#c77dff', '#5a189a'], 0, 1, 1, 0), lg(['#e0aaff', '#7b2cbf', '#3c096c']), edge('#240046', 11) + veins('#3c096c', 2.5, .6) + spots('#fff')), body('#240046')]))],
  ['butterfly_white', 'White butterfly', t => fx(F.shadow(12, 10, .3), fly(t, 1.08, [...wings(t, lg(['#fff', '#eef3ff', '#c9d5f0'], 0, 0, 1, 1), lg(['#fff', '#d3dcf2']), edge('#fff', 6) + veins('#8f9fc4', 2.5, .6) + ci(122, -96, 13, '#525c78') + ci(98, 100, 9, '#525c78')), body('#525c78')]))],
  ['butterfly_flock', 'Butterfly flock', t => map(7, i => { const u = frac(t + i / 7), c = [['#ff9ecb', '#d63384'], ['#9ad7ff', '#2f7fe0'], ['#ffd27a', '#f08a00']][i % 3]; return at(mix(60, 450, u) , 420 - u * 330 + 50 * w(u, i / 7) + (i % 3 - 1) * 60, { s: .26 + (i % 3) * .07, r: 24 + 14 * w(u, i / 5), a: 1.6 * sin(Math.PI * u) }, wings(t, lg(c), lg(c), edge('#fff', 9) + veins('#fff', 4, .6), { n: 4 }), body('#4a2036')); })],
]];
