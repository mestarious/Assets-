// Pieces shared by the social, icon, party and festival packs.
import { F, GOLD, at, ci, ease, el, frac, fx, heart, lg, life, ln, map, p, rng, rr, seg, tx, w, cos, sin, max, min } from './lib.mjs';

export const sh = (o = .38) => F.shadow(11, 12, o);
/** Centred art with a soft shadow. */
export const c = (o, ...x) => fx(sh(), at(256, 256, o, x));
export const RED = ['#ff8088', '#f0203c', '#b00424'], BLUE = ['#8ccbff', '#2f8bfa', '#1558cf'], PINK = ['#ffb0d6', '#ff4fa0', '#cf1c74'], GREEN = ['#8df0ac', '#27c065', '#0c8a41'], YELLOW = ['#fff0a0', '#ffc928', '#ee9500'], PURPLE = ['#d6b8ff', '#9256ff', '#5a1fd0'], ORANGE = ['#ffcf8a', '#ff8a2b', '#e0540a'], TEAL = ['#9af5ea', '#1cc7c0', '#078a92'], DARK = ['#6b7080', '#30333f', '#14151b'], WHITE = ['#ffffff', '#f2f4fa', '#cfd5e4'];
/** Lettering with an outline; deep adds a solid 3D side. */
export const word = (x, y, s, size, font, fill, { line = '#fff', sw = 22, deep, e = 12, x: extra = '' } = {}) => { const o = (f, k) => tx(x, y, s, size, f, `style="font-family:'${font}',Inter;font-weight:400" stroke="${k}" stroke-width="${sw}" stroke-linejoin="round" paint-order="stroke" ${extra}`); return (deep ? map(e / 2, i => at(0, e - i * 2, {}, o(deep, deep))) : '') + o(fill, line); };
/** Glossy, thick rounded tile that turns a little from side to side. */
export const tile = (t, k, ...x) => { const q = sin(6.2832 * t); return fx(sh(), at(256, 250, { r: 3 * q }, map(8, i => at(q * (8 - i) * 2.2, (8 - i) * 3.4, {}, rr(0, 0, 340, 340, 92, k[2]))), rr(0, 0, 340, 340, 92, lg(k, .2, 0, .8, 1)), rr(0, 0, 322, 322, 84, 'none', 'stroke="#fff" stroke-opacity=".38" stroke-width="5"'), p('M-140 -40C-140 -118 -118 -140 -40 -140H40C118 -140 140 -118 140 -40C80 -86 -80 -86 -140 -40Z', lg([[0, '#fff', .55], [1, '#fff', .04]])), fx(F.shadow(8, 5, .32, k[2]), at(0, 0, {}, x)))); };
/** Short lines that shoot out of a point at time a. */
export const rays = (t, a, R, n, col = '#fff', sw = 11) => { const u = (t - a) / .24; return u <= 0 || u >= 1 ? '' : map(n, i => { const q = i * 6.2832 / n, r0 = R + 70 * ease(u), r1 = r0 + 34 * (1 - u); return ln(`M${cos(q) * r0} ${sin(q) * r0}L${cos(q) * r1} ${sin(q) * r1}`, col, sw * (1 - u) + 1); }); };
/** Puffy hearts drifting up from y0 to y1. */
export const hearts = (t, x, y0, y1, spread, n = 6, cols = ['#ff3f6e', '#ff8fb8', '#ff2f55'], s = .3) => map(n, i => { const R = rng(i * 7 + 3), u = frac(t + i / n), dx = (R() - .5) * spread; return at(x + dx * ease(u) + 16 * w(u, R()), y0 + (y1 - y0) * u, { s: s * (.7 + .6 * R()) * (.5 + .5 * ease(u * 4)), r: 16 * w(u, R()), a: life(u) * 1.7 }, fx(F.puff(9, .8, .3), p(heart(100), cols[i % cols.length]))); });
/** Press amount of a click at time a. */
export const click = (t, a, k = .045) => Math.exp(-(((t - a) / k) ** 2));
export const hop = (t, n = 2) => Math.abs(sin(Math.PI * n * t));
export const cursor = (x, y, s = 1) => at(x, y, { s }, fx(F.shadow(4, 4, .4), p('M0 0V62L16 47L28 74L42 68L30 42H52Z', '#fff', 'stroke="#1a1a20" stroke-width="5" stroke-linejoin="round"')));
export const finger = (x, y, s, r = -12) => at(x, y, { s, r }, p('M-14 58L-46 14C-54 2 -40 -8 -30 2L-18 14V-46C-18 -60 4 -60 4 -46V-6C10 -14 22 -12 23 -4C30 -10 41 -6 41 2C49 -2 57 4 57 12V34C57 46 50 52 48 58Z', lg(['#fff', '#dfe5f2']), 'stroke="#1d2030" stroke-width="4.5" stroke-linejoin="round"'));
/** A small satin bow. */
export const bow = (k, dark) => p('M0 0C-34 -70 -130 -70 -126 -8C-122 62 -34 52 0 8C34 52 122 62 126 -8C130 -70 34 -70 0 0Z', lg(k)) + p('M-20 0C-50 -20 -80 -24 -104 -10M20 0C50 -20 80 -24 104 -10', 'none', `stroke="${dark}" stroke-width="5" stroke-linecap="round" opacity=".5"`) + rr(0, 2, 44, 46, 18, dark);
export const avatar = (r, bg, skin, hair, top) => ci(0, 0, r, lg(bg)) + el(0, r * .74, r * .58, r * .3, top) + ci(0, -r * .1, r * .36, skin) + p(`M${-r * .4} ${-r * .08}C${-r * .5} ${-r * .66} ${r * .5} ${-r * .66} ${r * .4} ${-r * .08}C${r * .2} ${-r * .32} ${-r * .1} ${-r * .28} ${-r * .4} ${-r * .08}Z`, hair);
export { GOLD, max, seg };
/** Soft 3D look for flat shapes, and a diagonal gradient. */
export const puff = (d, ...x) => fx(F.puff(d, .8, .3), ...x), D = (k, a = 0, b = 0, e = 1, f = 1) => lg(k, a, b, e, f);
export const STEEL = ['#ffffff', '#c9cfdd', '#7d869c', '#dfe4ef', '#8a92a8'], WOOD = ['#e3ab6e', '#b0703a', '#7a4520'];
/** Eyelids closing once per loop: 1 open, .08 shut. */
export const blink = (t, a = .6) => max(.08, 1 - click(t, a, .03));
/** Small happy face. */
export const kawaii = (t, x, y, s = 1, k = '#3a1c1c', gap = 34) => at(x, y, { s }, [-gap, gap].map(e => at(e, 0, { sy: blink(t) }, ci(0, 0, 11, k), ci(-3, -4, 4))), ln('M-12 9Q0 23 12 9', k, 5.5), [-gap - 20, gap + 20].map(e => el(e, 13, 12, 8, '#ff6f8d', 'opacity=".55"')));
/** Twinkles at [x, y, size] points, spread over the loop. */
export const glints = (t, pts, k = '#fff') => pts.map(([x, y, r], i) => { const q = max(0, w(t, i / pts.length)) ** 1.2; return q < .02 ? '' : at(x, y, { s: q, r: q * 25 }, p(`M0 ${-r}Q${r * .1} ${-r * .1} ${r} 0Q${r * .1} ${r * .1} 0 ${r}Q${-r * .1} ${r * .1} ${-r} 0Q${-r * .1} ${-r * .1} 0 ${-r}Z`, k)); }).join('');
