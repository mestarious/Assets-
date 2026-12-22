import { F, PI, TAU, at, ci, clip, cos, draw, el, ease, frac, fx, g, lg, life, ln, map, min, mix, p, range, rng, rr, seg, sin, smooth, w } from './lib.mjs';

/** Brush life: painted on, held, then faded. */
const on = (t, a = 0, b = .4) => seg(t, a, b), off = t => 1 - seg(t, .9, 1);
/** Bristles following pts; u is how much of the stroke has been painted. */
const bristles = (pts, W, c, u, seed = 1, n = 46, dry = .5) => { const R = rng(seed), out = []; for (let i = 0; i < n; i++) { const q = (i + .5) / n * 2 - 1, edge = Math.abs(q), a = R() * .05 + edge * edge * .05 * R(), b = 1 - R() * .1 * (1 + edge * dry * 2), o = q * W / 2, gap = R() < .16 * dry * (1 + edge * 2) ? .4 + R() * .45 : 2;
  const line = pts.map(([x, y], j) => { const [x0, y0] = pts[Math.max(0, j - 1)], [x1, y1] = pts[min(pts.length - 1, j + 1)], L = Math.hypot(x1 - x0, y1 - y0) || 1; return [x - (y1 - y0) / L * o, y + (x1 - x0) / L * o]; });
  const cutTo = min(b, gap), s = min(u, cutTo); if (s > a) out.push(ln(smooth(line), c, W / n * (1.25 + R() * 1.3), `pathLength="1" stroke-dasharray="${(s - a).toFixed(3)} 3" stroke-dashoffset="${(-a).toFixed(3)}" opacity="${(.72 + R() * .28).toFixed(2)}"`)); }
  return out; };
const bar = (x0, x1, y, r = 0) => range(6).map(i => [mix(x0, x1, i / 5), y + (i / 5 - .5) * r + 3 * sin(i * 2)]);
const one = (pts, W, c, seed, o = {}) => t => at(0, 0, { a: off(t) }, fx(F.rough(seed, 7, .06), bristles(pts, W, c, on(t, 0, o.d || .35), seed, o.n || 46, o.dry ?? .5)));
const many = (list, W, c, seed, o = {}) => t => at(0, 0, { a: off(t) }, fx(F.rough(seed, 8, .05), list.map((pts, i) => bristles(pts, W, c, on(t, i / list.length * .55, (i + 1.15) / list.length * .55), seed + i * 13, o.n || 18, o.dry ?? 1))));
const zig = (n, x0, x1, y0, y1, lean) => range(n).map(i => { const y = mix(y0, y1, i / (n - 1)); return i % 2 ? [x1 - i * lean, y] : [x0 + i * lean, y]; });
const splat = (seed, c) => t => { const R = rng(seed), u = 1 - Math.pow(1 - seg(t, 0, .22), 3); return at(256, 250, { a: off(t) }, fx(F.puff(5, .6, .25), p(smooth(range(26).map(i => { const a = i * TAU / 26, r = (i % 2 ? 78 : 105 + R() * 105) * u; return [cos(a) * r, sin(a) * r]; }), true), c), map(24, i => { const a = R() * TAU, r = (150 + R() * 90) * u; return ci(cos(a) * r, sin(a) * r, 4 + R() * 13, c); }), map(3, i => { const x = -60 + i * 58, d = (70 + R() * 90) * seg(t, .15, .7); return rr(x, 60 + d / 2, 17, d + 40, 8, c) + ci(x, 78 + d, 12, c); }))); };
const smear = (c, dark) => t => { const u = on(t, 0, .4), m = clip(`<rect x="0" y="0" width="${40 + 450 * u}" height="512"/>`); return g(`clip-path="${m}" opacity="${off(t)}"`, fx(F.shadow(8, 8, .35), fx(F.puff(8, .75, .4), fx(F.rough(4, 24, .02), p('M60 250C60 170 190 160 280 176C360 188 430 170 480 200L430 214L486 232L420 246L470 268L410 280C340 320 210 340 130 326C80 316 60 290 60 250Z', c)))), fx(F.rough(4, 18, .02), map(9, i => ln(`M${96 + i % 3 * 14} ${200 + i * 13}C200 ${184 + i * 13} 300 ${204 + i * 11} ${440 - i % 4 * 18} ${206 + i * 9}`, i % 2 ? dark : '#fff', 3.5, `opacity="${i % 2 ? .3 : .4}"`)))); };

export default ['brush', 'Brush & paint', [
  ['brush_bar', 'White brush bar', one(bar(26, 486, 256), 92, '#fff', 3)],
  ['brush_bar_wide', 'Wide brush block', one(bar(34, 480, 256), 210, '#fff', 9, { n: 90 })],
  ['brush_slant', 'Slanted brush', one(bar(30, 484, 256, -90), 130, '#fff', 17, { n: 60 })],
  ['brush_thin', 'Thin brush line', one(bar(26, 486, 256, 10), 42, '#fff', 23, { n: 24 })],
  ['brush_scribble', 'Brush scribble', many(range(8).map(i => [[40 + i * 40, 440 - i * 4], [120 + i * 36, 250], [190 + i * 40, 60 + i * 8]]), 44, '#fff', 5)],
  ['brush_scribble_block', 'Scribble block', many(range(9).map(i => [[60 + (i * 23) % 40, 110 + i * 40], [250, 82 + i * 40], [440 - (i * 31) % 50, 52 + i * 40]]), 60, '#fff', 31, { n: 22 })],
  ['brush_zigzag', 'Zigzag stroke', one(zig(9, 60, 450, 70, 440, 4), 40, '#fff', 8, { d: .6, n: 26 })],
  ['brush_cross', 'Brush cross', many([[[90, 90], [250, 256], [430, 430]], [[430, 84], [256, 250], [84, 436]]], 66, '#ff2b3d', 12, { n: 34 })],
  ['brush_tick', 'Brush tick', one([[70, 270], [130, 330], [190, 400], [280, 250], [450, 90]], 60, '#2fe07b', 15, { n: 34 })],
  ['brush_circle', 'Ink circle', one(range(26).map(i => [256 + cos(-2 + i * .262) * (176 - i * .7), 256 + sin(-2 + i * .262) * (170 - i * .5)]), 54, '#fff', 19, { d: .55, n: 34, dry: 1 })],
  ['brush_circle_black', 'Black ink circle', one(range(26).map(i => [256 + cos(1 + i * .262) * (176 - i * .7), 256 + sin(1 + i * .262) * (170 - i * .5)]), 58, '#0b0b0d', 29, { d: .55, n: 34, dry: 1 })],
  ['brush_black_bar', 'Black brush bar', one(bar(26, 486, 256), 110, '#0b0b0d', 41, { n: 54 })],
  ['brush_red_line', 'Red underline', many([bar(40, 470, 230, -16), bar(80, 440, 290, -10)], 34, '#ff2436', 6, { n: 20 })],
  ['brush_marker', 'Yellow highlighter', t => at(0, 0, { a: off(t) * .82 }, fx(F.rough(2, 7, .03), [200, 256, 312].map((y, i) => { const u = on(t, i * .15, i * .15 + .18); return u > 0 ? rr(40 + 216 * u, y, 432 * u, 62, 6, '#ffee2e') : ''; })))],
  ['brush_marker_pink', 'Pink highlighter', t => at(256, 256, { r: -3, a: off(t) * .85 }, fx(F.rough(7, 8, .03), p(`M-216 -40H${-216 + 432 * on(t)}V44H-210Z`, '#ff62b8')))],
  ['brush_splash_red', 'Red paint splash', splat(4, '#e8142f')],
  ['brush_splash_blue', 'Blue paint splash', splat(13, '#1689ff')],
  ['brush_splash_gold', 'Yellow paint splash', splat(22, '#ffc21a')],
  ['brush_smear_nude', 'Nude cream smear', smear('#c9b3ac', '#6d544d')],
  ['brush_smear_rose', 'Rose cream smear', smear('#e58aa6', '#8c2f4e')],
  ['brush_spray', 'Spray paint', t => { const R = rng(3), u = seg(t, 0, .4); return at(0, 0, { a: off(t) }, fx(F.blur(17), ci(256, 256, 130 * u, '#ff3fa0', 'opacity=".9"')), map(260, i => { const a = R() * TAU, r = (60 + Math.pow(R(), 1.6) * 185); return R() < u ? ci(256 + cos(a) * r, 256 + sin(a) * r, 1 + R() * 3.4, '#ff3fa0') : ''; }), map(2, i => { const x = 220 + i * 62, d = 120 * seg(t, .3, .8); return rr(x, 330 + d / 2, 9, d, 4, '#ff3fa0') + ci(x, 330 + d, 7, '#ff3fa0'); })); }],
  ['brush_chalk', 'Chalk scribble', t => { const f = Math.floor(t * 6) % 3; return at(0, 0, { a: off(t) }, fx(F.dry(5 + f, 2.7, .09, .09), ln(smooth(zig(13, 70, 440, 90, 420, 3)), '#fff', 24, `pathLength="1" stroke-dasharray="${on(t, 0, .5).toFixed(3)} 2"`))); }],
]];
