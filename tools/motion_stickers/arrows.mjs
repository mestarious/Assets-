import { F, GOLD, TAU, at, ci, cos, draw, el, frac, fx, lg, life, ln, map, max, min, p, poly, range, rr, seg, sin, smooth, tx, w, floor } from './lib.mjs';

const off = t => 1 - seg(t, .9, 1), R = '#ff1f2e';
/** Hand-drawn marker: rough line that is drawn, wobbles, then fades. parts = [path, from, to]. */
const hand = (parts, c = R, sw = 20) => t => at(0, 0, { a: off(t) }, fx(F.rough(2 + floor(t * 6) % 3, 9, .022), parts.map(([d, a, b]) => draw(d, c, sw, seg(t, a, b)))));
const spiral = (n, r0, r1, sy = 1, a0 = -2) => smooth(range(40).map(i => { const u = i / 39, a = a0 + u * n * TAU, r = r0 + (r1 - r0) * u; return [256 + cos(a) * r, 256 + sin(a) * r * sy]; }));
const block = 'M-190 -44H30V-120L200 0L30 120V44H-190Z';
const solid = (fill, dark, o = {}) => t => fx(F.shadow(10, 10, .35), at(256 + (o.v ? 0 : 26 * w(t, 0, 2)), 256 + (o.v ? 26 * w(t, 0, 2) : 0), { r: o.r || 0 }, at(0, 0, {}, map(14, i => p(block, dark, `transform="translate(${o.v ? 14 - i : 0} ${o.v ? 0 : 14 - i})" stroke="${dark}" stroke-width="16" stroke-linejoin="round"`))), p(block, fill(), `stroke="${fill()}" stroke-width="16" stroke-linejoin="round"`), ln('M-182 -40H34V-104L60 -84', '#fff', 7, 'opacity=".55"')));
const stamp = (t, a = .06) => { const u = seg(t, 0, a * 3); return { s: 2.2 - 1.2 * u, a: min(u * 2, off(t)) }; };

export default ['arrows', 'Arrows & marks', [
  ['arrow_red_hand', 'Red hand arrow', hand([['M430 90C330 100 200 190 130 350', 0, .28], ['M110 220C108 290 112 340 122 384C166 372 214 352 262 330', .3, .48]], R, 24)],
  ['arrow_red_down', 'Red down arrow', hand([['M262 60C240 180 280 290 256 430', 0, .28], ['M150 330C196 360 230 396 256 440C286 396 322 360 372 336', .3, .48]], R, 24)],
  ['arrow_white_curve', 'White curved arrow', hand([['M60 390C110 170 290 100 440 210', 0, .3], ['M352 246L446 214L424 116', .32, .48]], '#fff', 18)],
  ['arrow_white_loop', 'Looping arrow', hand([['M40 300C120 420 270 380 262 260C254 160 140 180 176 276C214 372 360 330 446 180', 0, .42], ['M356 196L450 172L470 268', .44, .58]], '#fff', 16)],
  ['arrow_black_curve', 'Black curved arrow', hand([['M70 120C250 80 400 180 400 390', 0, .3], ['M320 316L402 402L462 300', .32, .48]], '#111114', 20)],
  ['arrow_yellow_squiggle', 'Squiggle arrow', hand([['M40 256C90 150 130 150 170 256S250 362 290 256S370 170 440 250', 0, .4], ['M372 330L450 256L390 170', .42, .56]], '#ffd91f', 20)],
  ['arrow_double_hand', 'Two arrows', hand([['M60 180H400', 0, .2], ['M330 110L410 180L330 250', .2, .32], ['M450 350H110', .34, .54], ['M180 280L100 350L180 420', .54, .66]], '#fff', 20)],
  ['arrow_3d_red', '3D red arrow', solid(() => lg(['#ff7a7f', '#ff2436', '#d40a22']), '#8d0014')],
  ['arrow_3d_yellow_down', '3D down arrow', solid(() => lg(['#ffd01f', '#ffe66b'], 0, 0, 0, 1), '#b06f00', { r: 90, v: true })],
  ['arrow_3d_green_up', '3D up arrow', solid(() => lg(['#7df3a4', '#1fc463']), '#0a6b33', { r: -90, v: true })],
  ['arrow_neon', 'Neon arrows', t => fx(F.neon('#00f0ff', 12), map(4, i => at(96 + i * 106, 256, { a: .18 + .82 * max(0, w(t, -i * .15)) }, ln('M-34 -92L44 0L-34 92', '#eaffff', 17))))],
  ['arrow_neon_sign', 'Neon arrow sign', t => fx(F.neon('#ff2fa8', 12, .7 + .3 * w(t, 0, 2)), at(256, 256, {}, p(block, 'none', 'stroke="#ffe6f5" stroke-width="10" stroke-linejoin="round"'))) + map(9, i => fx(F.neon('#ffd21f', 7, .3 + .7 * max(0, w(t, -i / 9, 2))), ci(96 + i * 34, 256, 8, '#fffbe0')))],
  ['mark_circle_red', 'Red circle', hand([[spiral(1.12, 186, 214, .82), 0, .42]], R, 18)],
  ['mark_circle_white', 'Sketched circle', hand([[spiral(2.1, 176, 212, .74, -1), 0, .55]], '#fff', 11)],
  ['mark_underline', 'Double underline', hand([['M50 220C180 196 330 192 462 214', 0, .24], ['M96 300C210 276 310 278 420 296', .28, .48]], R, 22)],
  ['mark_cross', 'Red cross', hand([['M96 100C190 210 310 320 420 410', 0, .2], ['M416 96C310 210 210 310 92 416', .24, .44]], R, 40)],
  ['mark_tick', 'Green tick', hand([['M80 280C120 310 160 360 190 410C240 280 330 160 440 90', 0, .36]], '#21d366', 42)],
  ['mark_exclaim', 'Red exclamations', t => fx(F.shadow(10, 10, .4), [-86, 86].map((x, i) => at(256 + x, 256, { r: 8 + 6 * w(t, i * .1, 3), s: 1 + .08 * w(t, i / 2, 2) }, p('M-46 -190H46L26 66H-26Z', lg(['#ff6b70', '#e80f26']), 'stroke="#fff" stroke-width="14" stroke-linejoin="round"'), ci(0, 140, 42, '#e80f26', 'stroke="#fff" stroke-width="14"'))))],
  ['mark_question', 'Question mark', t => fx(F.shadow(12, 10, .4), at(256, 256, { r: 13 * w(t) }, tx(0, 10, '?', 440, lg(['#ffe45c', '#ffab00', '#f07800']), 'stroke="#fff" stroke-width="30" stroke-linejoin="round" paint-order="stroke"')))],
  ['mark_burst', 'Attention lines', t => fx(F.rough(3 + floor(t * 6) % 3, 8, .03), map(9, i => { const a = (-162 + i * 18) * Math.PI / 180, u = frac(t * 2), r0 = 130 + 70 * u, r1 = r0 + 90 * life(u) + 4; return ln(`M${256 + cos(a) * r0} ${390 + sin(a) * r0}L${256 + cos(a) * r1} ${390 + sin(a) * r1}`, '#fff', 17); }))],
  ['mark_focus', 'Focus brackets', t => at(256, 256, { s: 1 + .07 * w(t, 0, 2) }, fx(F.shadow(3, 4, .4), ln('M-190 -110V-190H-110M110 -190H190V-110M190 110V190H110M-110 190H-190V110', '#fff', 15), t % .5 < .3 ? ci(0, 0, 9, '#ff2438') : ''))],
  ['mark_box_red', 'Red box', hand([['M70 130C200 116 330 118 446 128C452 220 450 310 440 392C310 402 190 400 74 388C64 300 62 210 72 116', 0, .5]], R, 16)],
  ['mark_target', 'Target lock', t => at(256, 256, { s: 1.35 - .35 * seg(t, 0, .35), a: min(1, t * 8 + .2) * off(t) }, fx(F.neon('#ff2438', 8), at(0, 0, { r: 90 * t }, ci(0, 0, 160, 'none', 'stroke="#ffd9dc" stroke-width="9" stroke-dasharray="190 61"')), ci(0, 0, 90, 'none', 'stroke="#ffd9dc" stroke-width="7"'), ln('M0 -215V-110M0 215V110M-215 0H-110M215 0H110', '#ffd9dc', 9), ci(0, 0, 11, '#ffd9dc')))],
]];
