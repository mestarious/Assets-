// Drawing helpers for the moving stickers. Every sticker is a function of
// t (0..1, looping) that returns SVG on a 512 x 512 transparent canvas.
let defs = [], uid = 0;
export const begin = () => { defs = []; uid = 0; };
export const svg = body => `<svg xmlns="http://www.w3.org/2000/svg" width="512" height="512" viewBox="0 0 512 512"><defs>${defs.join('')}</defs>${body}</svg>`;
const def = make => { const id = 'd' + uid++; defs.push(make(id)); return `url(#${id})`; };

export const TAU = Math.PI * 2;
export const { sin, cos, PI, abs, max, min, floor, sqrt, pow } = Math;
export const range = n => [...Array(n).keys()];
export const map = (n, f) => range(n).map(f).join('');
export const frac = v => v - floor(v);
export const clamp = (v, a = 0, b = 1) => min(b, max(a, v));
export const mix = (a, b, u) => a + (b - a) * u;
export const ease = u => { u = clamp(u); return u * u * (3 - 2 * u); };
/** Progress of t from a to b, eased. */
export const seg = (t, a, b) => ease((t - a) / (b - a));
export const w = (t, ph = 0, n = 1) => sin(TAU * (t * n + ph));
/** Fades in at the start and out at the end of a 0..1 life. */
export const life = u => sin(PI * clamp(u));
/** Two quick beats, then a rest. */
export const beat = t => { const p = (c, k) => Math.exp(-pow((frac(t) - c) / k, 2)); return p(.18, .07) + .65 * p(.4, .07); };
/** Springs from 0 to 1 with overshoot. */
export const spring = u => u <= 0 ? 0 : u >= 1 ? 1 : 1 - Math.exp(-6 * u) * cos(u * 11) * (1 - u);
/** Appears with a spring, holds, then leaves, so the loop has no jump. */
export const show = (t, a = 0, b = .9) => spring((t - a) / .28) * (1 - seg(t, b, min(1, b + .1)));
export const rng = seed => () => { seed |= 0; seed = seed + 0x6D2B79F5 | 0; let x = Math.imul(seed ^ seed >>> 15, 1 | seed); x = x + Math.imul(x ^ x >>> 7, 61 | x) ^ x; return ((x ^ x >>> 14) >>> 0) / 4294967296; };
const n2 = v => typeof v === 'number' ? +v.toFixed(2) : v;

const stop = list => list.map((s, i) => { const [o, c, a = 1] = Array.isArray(s) ? s : [i / (list.length - 1), s]; return `<stop offset="${o}" stop-color="${c}" stop-opacity="${n2(a)}"/>`; }).join('');
export const lg = (stops, x1 = 0, y1 = 0, x2 = 0, y2 = 1) => def(id => `<linearGradient id="${id}" x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}">${stop(stops)}</linearGradient>`);
/** Linear gradient in canvas units, for strokes. */
export const lu = (stops, x1, y1, x2, y2) => def(id => `<linearGradient id="${id}" gradientUnits="userSpaceOnUse" x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}">${stop(stops)}</linearGradient>`);
export const rg = (stops, cx = .5, cy = .5, r = .5, fx = cx, fy = cy) => def(id => `<radialGradient id="${id}" cx="${cx}" cy="${cy}" r="${r}" fx="${fx}" fy="${fy}">${stop(stops)}</radialGradient>`);
export const ru = (stops, cx, cy, r) => def(id => `<radialGradient id="${id}" gradientUnits="userSpaceOnUse" cx="${cx}" cy="${cy}" r="${r}">${stop(stops)}</radialGradient>`);
export const pattern = (size, body, extra = '') => def(id => `<pattern id="${id}" width="${size}" height="${size}" patternUnits="userSpaceOnUse" ${extra}>${body}</pattern>`);
export const clip = body => def(id => `<clipPath id="${id}">${body}</clipPath>`);
export const mask = body => def(id => `<mask id="${id}" maskUnits="userSpaceOnUse" x="-600" y="-600" width="1700" height="1700">${body}</mask>`);

const filt = body => def(id => `<filter id="${id}" filterUnits="userSpaceOnUse" x="-512" y="-512" width="1536" height="1536" color-interpolation-filters="sRGB">${body}</filter>`);
export const F = {
  blur: r => filt(`<feGaussianBlur stdDeviation="${r}"/>`),
  shadow: (dy = 8, r = 8, o = .35, c = '#000') => filt(`<feDropShadow dx="0" dy="${dy}" stdDeviation="${r}" flood-color="${c}" flood-opacity="${o}"/>`),
  /** Bright core with a coloured halo. */
  neon: (c, r = 12, o = 1) => filt(`<feGaussianBlur in="SourceAlpha" stdDeviation="${r * 1.6}" result="a"/><feFlood flood-color="${c}" flood-opacity="${n2(clamp(o))}"/><feComposite in2="a" operator="in" result="A"/><feGaussianBlur in="SourceAlpha" stdDeviation="${r * .5}" result="b"/><feFlood flood-color="${c}" flood-opacity="${n2(clamp(o))}"/><feComposite in2="b" operator="in" result="B"/><feMerge><feMergeNode in="A"/><feMergeNode in="A"/><feMergeNode in="B"/><feMergeNode in="SourceGraphic"/></feMerge>`),
  /** White die-cut sticker edge with a soft shadow. */
  cut: (r = 9, c = '#fff') => filt(`<feMorphology in="SourceAlpha" operator="dilate" radius="${r}" result="m"/><feGaussianBlur in="m" stdDeviation="2.2"/><feComponentTransfer result="s"><feFuncA type="linear" slope="6" intercept="-2.5"/></feComponentTransfer><feFlood flood-color="${c}"/><feComposite in2="s" operator="in" result="e"/><feGaussianBlur in="s" stdDeviation="7"/><feOffset dy="7"/><feComponentTransfer result="sh"><feFuncA type="linear" slope=".38"/></feComponentTransfer><feMerge><feMergeNode in="sh"/><feMergeNode in="e"/><feMergeNode in="SourceGraphic"/></feMerge>`),
  /** Lights any flat shape as an inflated, glossy one. */
  puff: (d = 14, shine = .9, dark = .45) => filt(`<feGaussianBlur in="SourceAlpha" stdDeviation="${d}" result="b"/><feDiffuseLighting in="b" surfaceScale="${d * .8}" diffuseConstant="1.15" lighting-color="#fff" result="df"><feDistantLight azimuth="240" elevation="52"/></feDiffuseLighting><feGaussianBlur in="df" stdDeviation="3" result="df"/><feBlend in="SourceGraphic" in2="df" mode="multiply" result="lit"/><feComposite in="lit" in2="SourceGraphic" operator="arithmetic" k1="0" k2="${dark * 1.6}" k3="${1 - dark * 1.6}" k4="0" result="body"/><feSpecularLighting in="b" surfaceScale="${d * .8}" specularConstant="${shine}" specularExponent="34" lighting-color="#fff" result="sp"><feDistantLight azimuth="236" elevation="56"/></feSpecularLighting><feGaussianBlur in="sp" stdDeviation="${d > 9 ? 2.5 : .5}" result="sp"/><feComposite in="sp" in2="SourceAlpha" operator="in" result="sp2"/><feMerge result="m"><feMergeNode in="body"/><feMergeNode in="sp2"/></feMerge><feComposite in="m" in2="SourceAlpha" operator="in"/>`),
  /** Banded metal look; feed it a mid-grey or tinted shape. */
  metal: (d = 9, table = '.2 .45 .3 .8 .5 1 .6 .95 .5 .9', c = '#ffffff') => filt(`<feGaussianBlur in="SourceAlpha" stdDeviation="${d}" result="b"/><feDiffuseLighting in="b" surfaceScale="${d}" diffuseConstant="1" lighting-color="#fff" result="df"><feDistantLight azimuth="250" elevation="45"/></feDiffuseLighting><feComponentTransfer result="band"><feFuncR type="table" tableValues="${table}"/><feFuncG type="table" tableValues="${table}"/><feFuncB type="table" tableValues="${table}"/></feComponentTransfer><feGaussianBlur in="band" stdDeviation="1.2" result="bb"/><feFlood flood-color="${c}"/><feBlend in2="bb" mode="multiply" result="t"/><feSpecularLighting in="b" surfaceScale="${d}" specularConstant="1" specularExponent="40" lighting-color="#fff" result="sp"><feDistantLight azimuth="236" elevation="58"/></feSpecularLighting><feComposite in="t" in2="sp" operator="arithmetic" k2="1" k3=".8"/><feComposite in2="SourceAlpha" operator="in"/>`),
  /** Rough, hand-made edge. */
  rough: (seed = 1, amt = 10, f = .03) => filt(`<feTurbulence type="fractalNoise" baseFrequency="${f}" numOctaves="3" seed="${seed}" result="n"/><feDisplacementMap in="SourceGraphic" in2="n" scale="${amt}" xChannelSelector="R" yChannelSelector="G"/>`),
  /** Bristle streaks along x, eaten out of the shape. */
  dry: (seed = 1, cut = 2.6, fx = .004, fy = .16) => filt(`<feTurbulence type="fractalNoise" baseFrequency="${fx} ${fy}" numOctaves="3" seed="${seed}" result="n"/><feColorMatrix in="n" values="0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 ${8} 0 0 0 ${-cut}" result="k"/><feDisplacementMap in="SourceGraphic" in2="n" scale="22" xChannelSelector="R" yChannelSelector="G" result="d"/><feComposite in="d" in2="k" operator="in"/>`),
  /** Sparkling grain, as in glitter. */
  glitter: (seed = 1, k = 9) => filt(`<feTurbulence type="fractalNoise" baseFrequency=".42" numOctaves="2" seed="${seed}" result="n"/><feColorMatrix in="n" values="2.4 0 0 0 -.6 2.4 0 0 0 -.6 2.4 0 0 0 -.6 0 0 0 0 1" result="g"/><feBlend in="SourceGraphic" in2="g" mode="soft-light" result="s"/><feColorMatrix in="n" values="0 0 0 0 1 0 0 0 0 1 0 0 0 0 1 0 ${k * 2} 0 0 ${-k * 1.34}" result="hi"/><feMerge result="m"><feMergeNode in="s"/><feMergeNode in="hi"/></feMerge><feComposite in="m" in2="SourceAlpha" operator="in"/>`),
};

export const g = (attr, ...c) => `<g ${attr}>${c.flat(9).join('')}</g>`;
export const fx = (filter, ...c) => g(`filter="${filter}"`, ...c);
/** Moves, turns, then scales its children. */
export const at = (x, y, o, ...c) => { const { r = 0, s = 1, sx = 1, sy = 1, a = 1 } = o || {}; return `<g transform="translate(${n2(x)} ${n2(y)}) rotate(${n2(r)}) scale(${+(s * sx).toFixed(4) || .0001} ${+(s * sy).toFixed(4) || .0001})"${a < 1 ? ` opacity="${n2(clamp(a))}"` : ''}>${c.flat(9).join('')}</g>`; };
export const p = (d, fill = '#fff', x = '') => `<path d="${d}" fill="${fill}" ${x}/>`;
export const ln = (d, c = '#fff', sw = 6, x = '') => `<path d="${d}" fill="none" stroke="${c}" stroke-width="${n2(sw)}" stroke-linecap="round" stroke-linejoin="round" ${x}/>`;
/** A stroke that is drawn from start (u=0) to end (u=1). */
export const draw = (d, c, sw, u, x = '') => u <= .001 ? '' : ln(d, c, sw, `pathLength="1" stroke-dasharray="${n2(clamp(u) * 100) / 100} 2" ${x}`);
export const ci = (x, y, r, fill = '#fff', e = '') => `<circle cx="${n2(x)}" cy="${n2(y)}" r="${n2(max(0, r))}" fill="${fill}" ${e}/>`;
export const el = (x, y, a, b, fill = '#fff', e = '') => `<ellipse cx="${n2(x)}" cy="${n2(y)}" rx="${n2(max(0, a))}" ry="${n2(max(0, b))}" fill="${fill}" ${e}/>`;
/** Rounded rectangle around a centre. */
export const rr = (x, y, W, H, r, fill = '#fff', e = '') => `<rect x="${n2(x - W / 2)}" y="${n2(y - H / 2)}" width="${n2(max(0, W))}" height="${n2(max(0, H))}" rx="${r}" fill="${fill}" ${e}/>`;
export const tx = (x, y, s, size, fill = '#fff', e = '') => `<text x="${x}" y="${y}" font-family="Inter Display, Inter" font-weight="800" font-size="${size}" text-anchor="middle" dominant-baseline="central" fill="${fill}" ${e}>${s}</text>`;

// ---- shapes around 0,0 -----------------------------------------------------
export const heart = (r = 100) => { const k = r / 100, q = a => a.map(v => n2(v * k)).join(' '); return `M${q([0, 88])}C${q([-34, 60])} ${q([-104, 14])} ${q([-104, -36])}C${q([-104, -72])} ${q([-78, -92])} ${q([-50, -92])}C${q([-26, -92])} ${q([-8, -78])} ${q([0, -58])}C${q([8, -78])} ${q([26, -92])} ${q([50, -92])}C${q([78, -92])} ${q([104, -72])} ${q([104, -36])}C${q([104, 14])} ${q([34, 60])} ${q([0, 88])}Z`; };
export const poly = pts => 'M' + pts.map(q => q.map(n2).join(' ')).join('L') + 'Z';
export const star = (n, a, b, rot = -90) => poly(range(n * 2).map(i => { const r = i % 2 ? b : a, q = (rot + i * 180 / n) * PI / 180; return [cos(q) * r, sin(q) * r]; }));
/** Four-point sparkle with curved sides. */
export const spark = (r, k = .1) => `M0 ${-r}Q${r * k} ${-r * k} ${r} 0Q${r * k} ${r * k} 0 ${r}Q${-r * k} ${r * k} ${-r} 0Q${-r * k} ${-r * k} 0 ${-r}Z`;
export const twinkle = (x, y, r, t, ph = 0, c = '#fff') => { const k = pow(max(0, w(t, ph)), 1.2); return k < .02 ? '' : at(x, y, { s: k, r: k * 25 }, p(spark(r), c)); };
export const smooth = (pts, closed = false) => { const n = pts.length, P = i => closed ? pts[(i + n) % n] : pts[clamp(i, 0, n - 1)]; let d = `M${P(0).map(n2).join(' ')}`; for (let i = 0; i < (closed ? n : n - 1); i++) { const [a, b, c, e] = [P(i - 1), P(i), P(i + 1), P(i + 2)]; d += `C${n2(b[0] + (c[0] - a[0]) / 6)} ${n2(b[1] + (c[1] - a[1]) / 6)} ${n2(c[0] - (e[0] - b[0]) / 6)} ${n2(c[1] - (e[1] - b[1]) / 6)} ${n2(c[0])} ${n2(c[1])}`; } return d + (closed ? 'Z' : ''); };
export const shine = (x, y, a, b, r = -30, o = .75) => at(x, y, { r, a: o }, el(0, 0, a, b, lg([[0, '#fff', 1], [1, '#fff', .15]])));
export const GOLD = ['#fff6c9', '#f7cf5b', '#c98a1b', '#ffe89a', '#a86a10'];
