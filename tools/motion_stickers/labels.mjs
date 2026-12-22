import { F, GOLD, at, clip, fx, g, heart, lg, ln, map, max, p, poly, range, rr, seg, show, spark, star, twinkle, tx, w, sin, cos, el, ci, frac, floor } from './lib.mjs';

const sh = () => F.shadow(9, 9, .38), c = (o, ...x) => fx(sh(), at(256, 256, o, x));
const pulse = t => ({ s: 1 + .05 * w(t, 0, 2), r: -5 + 2 * w(t) });
/** A light band that sweeps across a shape once per loop. */
const sweep = (shape, t) => g(`clip-path="${clip(shape)}"`, at(-360 + 720 * seg(t, .1, .7), 0, { r: 20 }, rr(0, 0, 54, 700, 0, '#fff', 'opacity=".45"')));
const burst = (n, a, b) => 'M' + range(n * 2).map(i => { const q = i * Math.PI / n, r = i % 2 ? b : a; return `${(cos(q) * r).toFixed(1)} ${(sin(q) * r).toFixed(1)}`; }).join('L') + 'Z';
const seal = (n, k, ...x) => t => c({}, at(0, 0, { r: 360 / n * t }, fx(F.puff(7, .5, .2), p(burst(n, 216, 186), lg(k)))), ci(0, 0, 164, 'none', 'stroke="#fff" stroke-width="5" stroke-dasharray="4 15" stroke-linecap="round"'), at(0, 0, pulse(t), x));
const pill = (s, size, W, k, ink = '#fff') => t => { const b = (f, e) => rr(0, 0, W, 150, 75, f, e); return c(pulse(t), b(lg(k), 'stroke="#fff" stroke-width="9"'), sweep(b('#000'), t), tx(0, 5, s, size, ink)); };
const ribbon = (s, size, k, dark) => t => { const y = 8 * w(t); return c({ r: -3 + 2 * w(t) }, p(`M-236 ${-20 + y}H-150V${90 + y}H-236L-206 ${35 + y}Z`, dark), p(`M236 ${-20 - y}H150V${90 - y}H236L206 ${35 - y}Z`, dark), rr(0, 0, 370, 124, 6, lg(k)), sweep(rr(0, 0, 370, 124, 6, '#000'), t), ln('M-172 -48H172M-172 48H172', '#fff', 3, 'opacity=".7" stroke-dasharray="10 9"'), tx(0, 4, s, size)); };
const tag = (s, size, k) => t => at(120, 150, { r: 24 + 9 * w(t) }, fx(sh(), p('M-36 0L40 -86H330Q350 -86 350 -66V66Q350 86 330 86H40Z', lg(k)), ci(26, 0, 17, '#2b2d36'), tx(196, 4, s, size)), ln('M26 0C-10 -40 -30 -70 -44 -128', '#e9dfc8', 6));
const sticker = (s, size, fill, line = '#fff') => t => c(pulse(t), tx(0, 0, s, size, fill(), `stroke="${line}" stroke-width="30" stroke-linejoin="round" paint-order="stroke"`));
const two = (a, sa, b, sb, k1, k2) => t => c({ r: -4 }, at(-14 + 10 * w(t), -62, {}, rr(0, 0, 330, 124, 16, lg(k1)), tx(0, 4, a, sa)), at(14 - 10 * w(t), 66, {}, rr(0, 0, 380, 124, 16, lg(k2)), tx(0, 4, b, sb, '#17181f')));

const RED = ['#ff6a72', '#e01235'], PINK = ['#ff8fc0', '#f0317f'], BLUE = ['#5cc0ff', '#1b6fe0'], GREEN = ['#5fe093', '#14a352'], GOLDS = ['#ffe45c', '#ff9f1a'], VIOLET = ['#a98bff', '#5b2fe0'];
export default ['labels', 'Labels', [
  ['label_new', 'New', seal(18, RED, tx(0, 6, 'NEW', 106))],
  ['label_sale', 'Sale', tag('SALE', 108, RED)],
  ['label_half_off', '50% off', seal(16, GOLDS, tx(0, -30, '50%', 126, '#3a1a00'), tx(0, 72, 'OFF', 76, '#3a1a00'))],
  ['label_best_seller', 'Best seller', t => c({}, at(0, 0, { r: 20 * t }, p(burst(18, 220, 194), lg(GOLD, 0, 0, 1, 1))), ci(0, 0, 166, lg(['#3a3d4a', '#121319'])), at(0, 0, { s: 1 + .03 * w(t, 0, 2) }, [-70, 0, 70].map((x, i) => p(star(5, i === 1 ? 30 : 22, i === 1 ? 13 : 10), GOLD[1], `transform="translate(${x} ${i === 1 ? -104 : -90})"`)), tx(0, -22, 'BEST', 92, GOLD[0]), tx(0, 60, 'SELLER', 66, GOLD[1])))],
  ['label_free', 'Free', pill('FREE', 104, 380, GREEN)],
  ['label_hot', 'Hot', pill('HOT', 110, 350, ['#ffb12e', '#f2331a'])],
  ['label_limited', 'Limited offer', two('LIMITED', 78, 'TIME OFFER', 60, RED, ['#fff', '#e9ecf5'])],
  ['label_wait_for_it', 'Wait for it', t => { const n = floor(frac(t) * 4); return c({ r: -4 + 1.5 * w(t) }, rr(0, 0, 470, 150, 28, lg(['#30323e', '#101117']), 'stroke="#fff" stroke-width="7"'), tx(-24, 5, 'Wait for it', 74), map(3, i => i < n ? ci(184 + i * 17, 26, 6) : '')); }],
  ['label_part_1', 'Part 1', ribbon('PART 1', 82, BLUE, '#0d3f8c')],
  ['label_part_2', 'Part 2', ribbon('PART 2', 82, PINK, '#93104a')],
  ['label_before', 'Before', ribbon('BEFORE', 76, ['#8d94a8', '#4a5064'], '#272b38')],
  ['label_after', 'After', ribbon('AFTER', 82, GREEN, '#0a5a2e')],
  ['label_top_5', 'Top 5', t => c(pulse(t), tx(-80, 0, 'TOP', 140, lg(GOLDS), 'stroke="#1b1206" stroke-width="28" stroke-linejoin="round" paint-order="stroke"'), at(144, -4, { r: 8 + 5 * w(t, .2, 2) }, tx(0, 0, '5', 250, lg(RED), 'stroke="#fff" stroke-width="28" stroke-linejoin="round" paint-order="stroke"')))],
  ['label_tips', 'Tips', sticker('TIPS', 172, () => lg(VIOLET))],
  ['label_vlog', 'Vlog', t => c({ r: -3 }, rr(0, 0, 430, 186, 30, '#101117', 'stroke="#fff" stroke-width="9"'), ci(-150, 0, 26, '#ff2438', `opacity="${t % .5 < .28 ? 1 : .25}"`), tx(38, 6, 'VLOG', 98))],
  ['label_tutorial', 'Tutorial', pill('TUTORIAL', 74, 450, BLUE)],
  ['label_must_try', 'Must try', two('MUST', 98, 'TRY THIS', 78, VIOLET, GOLDS)],
  ['label_favourite', 'Favourite', t => c(pulse(t), rr(0, 0, 460, 140, 70, lg(PINK), 'stroke="#fff" stroke-width="9"'), at(-174, 4, { s: .36 * (1 + .14 * w(t, 0, 2)) }, p(heart(100), '#fff')), tx(34, 4, 'Favourite', 68))],
  ['label_link_in_bio', 'Link in bio', t => c({}, rr(0, -40, 460, 136, 68, lg(['#30323e', '#101117']), 'stroke="#fff" stroke-width="7"'), tx(0, -36, 'Link in bio', 72), map(2, i => ln(`M-44 ${76 + i * 44}L0 ${110 + i * 44}L44 ${76 + i * 44}`, '#fff', 17, `opacity="${(.25 + .75 * max(0, w(t, -i * .2, 2))).toFixed(2)}"`)))],
  ['label_thank_you', 'Thank you', sticker('Thanks!', 122, () => lg(PINK))],
  ['label_trending', 'Trending', t => c({ r: -3 + 1.5 * w(t) }, rr(0, 0, 470, 136, 30, lg(['#ff8a3d', '#ff2f6d', '#8f35ff'], 0, 0, 1, 1), 'stroke="#fff" stroke-width="8"'), ln('M-204 32L-176 2L-160 18L-130 -26M-152 -28H-128V-4', '#fff', 11), tx(42, 5, 'Trending', 72))],
  ['label_swipe', 'Swipe', t => c({}, rr(0, 0, 450, 146, 73, '#fff'), tx(-50, 5, 'Swipe', 88, '#17181f'), map(3, i => ln(`M${94 + i * 32} -26L${120 + i * 32} 0L${94 + i * 32} 26`, '#f0317f', 13, `opacity="${(.2 + .8 * max(0, w(t, -i * .13, 2))).toFixed(2)}"`)))],
]];
