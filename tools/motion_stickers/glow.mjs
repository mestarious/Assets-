import { F, TAU, at, ci, cos, el, frac, fx, g, lg, map, mask, p, pow, rg, sin, star, twinkle, w } from './lib.mjs';

const soft = (r, ...c) => fx(F.blur(r), ...c);
const cloud = 'M-150 60C-200 60 -210 0 -160 -10C-160 -70 -80 -90 -50 -50C-20 -110 80 -100 84 -36C130 -56 180 -10 150 26C168 58 140 62 110 60Z';
let k = 0;
/** Smoke that drifts in one direction and loops by crossfading two copies. */
const smoke = (t, { c = '#fff', seed = 2, f = '.008 .012', dx = 0, dy = -90, area = el(0, 0, 200, 150), gain = 3.7, cut = -2.2, blur = 46, o = 1 }) => {
  const m = mask(at(256, 256, {}, fx(F.blur(blur), area)));
  return g(`mask="${m}"`, [0, .5].map((q, i) => { const u = frac(t + q), id = `n${k++}`; return `<filter id="${id}" filterUnits="userSpaceOnUse" x="-160" y="-160" width="832" height="832" color-interpolation-filters="sRGB"><feTurbulence type="fractalNoise" baseFrequency="${f}" numOctaves="5" seed="${seed + i * 7}"/><feColorMatrix values="0 0 0 0 1 0 0 0 0 1 0 0 0 0 1 ${gain} ${gain * .4} 0 0 ${cut}"/><feGaussianBlur stdDeviation="3.5" result="n"/><feFlood flood-color="${c}"/><feComposite in2="n" operator="in"/></filter><g opacity="${(pow(sin(Math.PI * u), .8) * o).toFixed(3)}" transform="translate(${(dx * (u - .5)).toFixed(1)} ${(dy * (u - .5)).toFixed(1)}) translate(256 256) scale(${(1 + .18 * u).toFixed(3)}) translate(-256 -256)"><rect x="-160" y="-160" width="832" height="832" filter="url(#${id})"/></g>`; }));
};
const orb = (t, c, r = 150) => at(256, 256, { s: 1 + .07 * w(t) }, ci(0, 0, r * 1.6, rg([[0, '#fff'], [.16, '#fff', .95], [.4, c, .65], [.7, c, .22], [1, c, 0]])));

export default ['glow', 'Glow & smoke', [
  ['glow_soft_round', 'Soft white spot', t => at(256, 256, { s: 1 + .06 * w(t) }, ci(0, 0, 215, rg([[0, '#fff'], [.2, '#fff', .98], [.4, '#fff', .84], [.6, '#fff', .5], [.8, '#fff', .16], [1, '#fff', 0]])))],
  ['glow_soft_oval', 'Soft oval', t => at(256, 256, { sx: 1 + .05 * w(t), sy: 1 - .05 * w(t) }, soft(20, el(0, 0, 205, 95)))],
  ['glow_grain', 'Grainy glow', t => fx(F.rough(3 + Math.floor(t * 12), 60, .5), at(256, 256, {}, soft(24, el(0, 0, 200, 145))))],
  ['glow_soft_cloud', 'Soft cloud', t => at(256 + 16 * w(t), 262, { s: 1.18 }, soft(11, p(cloud)))],
  ['glow_cloud_puffy', 'Puffy cloud', t => fx(F.shadow(12, 12, .25), at(256 + 12 * w(t), 270 + 6 * w(t, .25), { s: 1.25 }, fx(F.puff(20, .25, .25), p(cloud, lg(['#fff', '#eaf3ff', '#b9d2f2'])))))],
  ['glow_smoke_white', 'White smoke', t => smoke(t, {})],
  ['glow_smoke_rising', 'Rising smoke', t => smoke(t, { seed: 11, f: '.012 .005', dy: -170, area: p('M-30 190C-110 60 -120 -60 -70 -160H70C120 -60 110 60 30 190Z'), blur: 30 })],
  ['glow_mist', 'Drifting mist', t => smoke(t, { seed: 21, f: '.004 .014', dx: 150, dy: 0, area: el(0, 30, 240, 92), blur: 34 })],
  ['glow_smoke_black', 'Dark smoke', t => smoke(t, { c: '#0a0a0c', seed: 5 })],
  ['glow_smoke_pink', 'Pink smoke', t => smoke(t, { c: '#ff5fae', seed: 8, dx: 60 }) + smoke(t, { c: '#ffd0ea', seed: 40, dx: -40, o: .7 })],
  ['glow_smoke_blue', 'Blue smoke', t => smoke(t, { c: '#2f8bff', seed: 14, dx: -70 }) + smoke(t, { c: '#a6f0ff', seed: 52, dx: 40, o: .7 })],
  ['glow_smoke_purple', 'Purple haze', t => smoke(t, { c: '#8a3dff', seed: 18, dx: 60 }) + smoke(t, { c: '#ff6ad5', seed: 61, dx: -60, o: .8 })],
  ['glow_fire_smoke', 'Fire glow', t => smoke(t, { c: '#ff4a00', seed: 25, f: '.013 .007', dy: -190 }) + smoke(t, { c: '#ffd23a', seed: 33, f: '.016 .009', dy: -220, area: el(0, 50, 120, 110) })],
  ['glow_orb_blue', 'Blue orb', t => orb(t, '#1f8bff') + map(5, i => { const a = TAU * (t + i / 5); return ci(256 + cos(a) * 168, 256 + sin(a) * 60, 5 + 3 * sin(a), '#dff0ff'); })],
  ['glow_orb_gold', 'Golden orb', t => orb(t, '#ffab1f') + twinkle(150, 180, 32, t, .1) + twinkle(360, 330, 26, t, .6)],
  ['glow_orb_pink', 'Pink orb', t => orb(t, '#ff3fa4')],
  ['glow_ring', 'Light ring', t => at(256, 256, {}, fx(F.neon('#46b4ff', 14), ci(0, 0, 165, 'none', 'stroke="#fff" stroke-width="9"')), at(0, 0, { r: 360 * t }, soft(5, p('M165 0A165 165 0 0 1 0 165A190 165 0 0 0 165 0Z')), fx(F.neon('#bfe6ff', 12), ci(165, 0, 9))))],
  ['glow_beam', 'Spotlight beam', t => at(256, 20, { r: 9 * w(t) }, soft(12, p('M-24 0L-170 470H170L24 0Z', lg([[0, '#fff', .95], [.5, '#fff', .45], [1, '#fff', 0]]))))],
  ['glow_shadow_oval', 'Soft shadow', t => at(256, 256, { sx: 1 + .05 * w(t) }, soft(28, el(0, 0, 200, 110, '#000', 'opacity=".85"')))],
  ['glow_star_soft', 'Soft star', t => at(256, 262, { s: 1 + .06 * w(t), r: 4 * w(t, .2) }, soft(26, p(star(5, 215, 100), '#fff', 'opacity=".8"')), soft(9, p(star(5, 170, 82))))],
  ['glow_aurora', 'Aurora', t => [['#2effa8', 0, 0], ['#38c6ff', .3, 46], ['#a05bff', .6, 92]].map(([c, q, y]) => soft(16, p('M' + Array.from({ length: 13 }, (_, i) => `${20 + i * 39} ${150 + y + 40 * sin(i * .7 + TAU * (t + q))}`).join('L') + 'L' + Array.from({ length: 13 }, (_, i) => `${488 - i * 39} ${330 + y * .6 + 30 * sin((12 - i) * .7 + 1 + TAU * (t + q))}`).join('L') + 'Z', lg([[0, c, .0], [.5, c, .75], [1, c, 0]]))))],
  ['glow_rainbow', 'Rainbow glow', t => at(256, 370, { s: 1 + .03 * w(t) }, soft(4, ['#ff4d5e', '#ff9f2e', '#ffe24a', '#4fd872', '#3fa9ff', '#9b6bff'].map((c, i) => p(`M${-225 + i * 20} 0A${225 - i * 20} ${225 - i * 20} 0 0 1 ${225 - i * 20} 0`, 'none', `stroke="${c}" stroke-width="21" opacity="${(.75 + .25 * w(t, i / 6)).toFixed(2)}"`))), soft(7, [-172, 172].map(x => at(x, 12, { s: .42 }, p(cloud)))))],
]];
