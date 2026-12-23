import { F, GOLD, PI, TAU, abs, at, ci, cos, el, frac, fx, heart, lg, life, ln, map, max, mix, p, poly, range, rg, rr, seg, sin, spark, star, twinkle, w, beat } from './lib.mjs';

const SKIN = { yellow: [['#fff3a1', '#ffd53d', '#ffae12', '#e27d00'], '#5a2c00'], blue: [['#8fdcff', '#1f8dff', '#0b4fe0', '#04218f'], '#061a5c'], red: [['#ffb08a', '#ff4b33', '#d31212', '#7c0008'], '#3d0004'], pink: [['#ffe3f1', '#ff9fce', '#f25ba4', '#b32a70'], '#5c0f38'], green: [['#dcffa1', '#8fdc3c', '#4aa81c', '#1d6a0a'], '#143d05'], purple: [['#e6cfff', '#a567ff', '#6d2de0', '#3a0f91'], '#1f0657'] };
const blink = (t, at0 = .5) => max(.08, 1 - Math.exp(-Math.pow((t - at0) / .03, 2)));
const eyes = {
  dot: (c, t) => [-62, 62].map(x => at(x, -30, { sy: blink(t) }, el(0, 0, 19, 27, c), ci(-6, -10, 7))),
  big: (c, t) => [-66, 66].map(x => at(x, -26, { sy: blink(t) }, ci(0, 0, 46, '#fff'), ci(0, 4, 38, '#1c1014'), ci(-12, -10, 14), ci(12, 16, 7), el(0, 26, 20, 7, '#7a4a3a', 'opacity=".7"'))),
  happy: c => [-64, 64].map(x => ln(`M${x - 32} -18Q${x} -62 ${x + 32} -18`, c, 14)),
  shut: c => [-64, 64].map(x => ln(`M${x - 32} -34Q${x} -4 ${x + 32} -34`, c, 13)),
  heart: (c, t) => [-68, 68].map(x => at(x, -30, { s: .56 * (1 + .16 * beat(t)) }, fx(F.puff(8, .8, .3), p(heart(100), '#ff1f45')))),
  star: (c, t) => [-68, 68].map(x => at(x, -30, { r: 12 * w(t), s: 1 + .1 * w(t, 0, 2) }, p(star(5, 56, 25), lg(['#fff7b8', '#ff9d00']), 'stroke="#d96c00" stroke-width="5" stroke-linejoin="round"'))),
  wink: (c, t) => [el(-62, -30, 19, 27, c), ci(-68, -40, 7), t > .3 && t < .7 ? ln('M30 -30Q62 -56 94 -30', c, 14) : el(62, -30, 19, 27, c) + ci(56, -40, 7)],
  half: (c, t) => [-64, 64].map(x => [el(x, -26, 38, 30, '#fff'), ci(x + 12 * w(t), -20, 15, c), p(`M${x - 39} -29A39 31 0 0 1 ${x + 39} -29Z`, 'var(--skin)'), ln(`M${x - 40} -30H${x + 40}`, c, 9)]),
  angry: (c, t) => [-60, 60].map(x => [el(x, -14, 18, 24, c), ln(`M${x - Math.sign(x) * 38} -36L${x + Math.sign(x) * 32} -66`, c, 15)]),
  cross: c => [-62, 62].map(x => ln(`M${x - 24} -54L${x + 24} -6M${x + 24} -54L${x - 24} -6`, c, 14)),
  swirl: (c, t) => [-64, 64].map(x => at(x, -28, { r: 360 * t }, ln('M' + range(28).map(i => { const a = i * .5, r = 3 + i * 1.35; return `${cos(a) * r} ${sin(a) * r}`; }).join('L'), c, 7))),
  wide: (c, t) => [-62, 62].map(x => ci(x, -34, 38 + 4 * w(t, 0, 3), '#fff') + ci(x, -34, 13, c)),
};
const mouths = {
  smile: c => ln('M-66 44Q0 108 66 44', c, 14),
  grin: c => p('M-86 30H86C86 104 40 128 0 128C-40 128 -86 104 -86 30Z', c) + p('M-76 34H76V54H-76Z', '#fff') + el(0, 108, 42, 22, '#ff5a6e'),
  sad: c => ln('M-54 92Q0 42 54 92', c, 14), flat: c => ln('M-46 70H46', c, 14), smirk: c => ln('M-44 76Q20 88 62 46', c, 14),
  o: (c, t) => el(0, 82, 30 + 4 * w(t, 0, 3), 40 + 5 * w(t, 0, 3), c), tongue: (c, t) => ln('M-66 44Q0 100 66 44', c, 14) + p(`M-6 76H54V${104 + 8 * w(t, 0, 2)}A30 30 0 0 1 -6 ${104 + 8 * w(t, 0, 2)}Z`, '#ff5a7a') + ln('M24 80V108', '#c92a4e', 5),
  kiss: c => ln('M-8 50C34 52 24 76 0 76C28 78 32 104 -8 104', c, 12), tiny: c => ln('M-20 72Q0 88 20 72', c, 12), teeth: c => rr(0, 74, 130, 52, 22, '#fff', `stroke="${c}" stroke-width="9"`) + ln('M-62 74H62M-32 50V98M0 50V98M32 50V98', c, 6), none: () => '',
};
/** A shaded ball face. */
export const face = (skin, eye, mouth, t, extra = '', o = {}) => { const [c, ink] = SKIN[skin]; return at(256 + (o.dx || 0), (o.y || 262) + (o.dy || 0), { r: o.r || 0, s: o.s || 1 }, fx(F.shadow(12, 12, .38), ci(0, 0, 178, rg(c, .38, .28, .78))), el(-62, -122, 66, 28, '#fff', 'opacity=".5" transform="rotate(-22 -62 -122)"'), el(0, 150, 92, 16, '#fff', 'opacity=".16"'), at(0, 0, {}, [eyes[eye](ink, t)].flat(9).join('').replaceAll('var(--skin)', c[1]), mouths[mouth](ink, t)), extra); };
const blush = (c = '#ff5f4a') => [-112, 112].map(x => el(x, 34, 32, 20, c, 'opacity=".42"')).join('');
const crown = t => at(0, -196, { r: 3 * w(t) }, fx(F.puff(5, .9, .3), p('M-104 60L-124 -44L-62 10L0 -74L62 10L124 -44L104 60Z', lg(GOLD, 0, 0, 1, 1), 'stroke="#c98a1b" stroke-width="5" stroke-linejoin="round"')), rr(0, 52, 214, 26, 8, lg(['#ffe89a', '#d18f1c'])), [[-124, -48], [0, -78], [124, -48]].map(([x, y]) => ci(x, y, 13, rg(['#ff9aa8', '#d0103a']))), [-60, 0, 60].map((x, i) => ci(x, 52, 9, ['#2fa8ff', '#e8123f', '#2fa8ff'][i])));
const tear = (x, t, q = 0) => { const u = frac(t + q); return at(x, 4 + 120 * u, { a: 1 - seg(u, .8, 1), s: .6 + .5 * u }, p('M0 -34C20 -6 26 8 22 20A24 24 0 0 1 -22 20C-26 8 -20 -6 0 -34Z', lg(['#d9f5ff', '#3fa9ff']))); };
const hand = (x, y, r, s = 1, c = ['#ffe07a', '#f7a51b']) => at(x, y, { r, s }, p('M-14 58L-46 14C-54 2 -40 -8 -30 2L-18 14V-46C-18 -60 4 -60 4 -46V-6C10 -14 22 -12 23 -4C30 -10 41 -6 41 2C49 -2 57 4 57 12V34C57 46 50 52 48 58Z', lg(c), 'stroke="#c97700" stroke-width="4" stroke-linejoin="round"'));
const zs = t => map(3, i => { const u = frac(t + i / 3); return at(360 + u * 90, 170 - u * 130, { s: .5 + u * .7, a: life(u) * 1.4 }, ln('M-24 -26H24L-24 26H24', '#fff', 13)); });
const steam = (x, s, t) => map(3, i => { const u = frac(t * 2 + i / 3); return ci(x + s * 80 * u, 170 - 40 * u, 14 + 24 * u, '#fff', `opacity="${(.8 * (1 - u)).toFixed(2)}"`); });

export default ['emojis', 'Emojis', [
  ['emoji_laugh', 'Laughing', t => face('yellow', 'happy', 'grin', t, tear(-150, t) + tear(150, t, .5), { r: 9 * w(t, 0, 2), dy: 7 * w(t, 0, 4) })],
  ['emoji_heart_eyes', 'Heart eyes', t => face('yellow', 'heart', 'grin', t, '', { s: 1 + .03 * w(t, 0, 2) })],
  ['emoji_star_eyes', 'Star struck', t => face('yellow', 'star', 'grin', t, blush(), { r: 5 * w(t) })],
  ['emoji_pleading', 'Pleading eyes', t => face('yellow', 'big', 'tiny', t, ln('M-104 -96Q-70 -118 -40 -96M104 -96Q70 -118 40 -96', '#8a4a00', 11) + blush(), { dy: 5 * w(t) })],
  ['emoji_shush', 'Shy secret', t => face('yellow', 'big', 'none', t, hand(8, 104, -8 + 4 * w(t, 0, 2), 1.5), { r: 3 * w(t) })],
  ['emoji_wink', 'Wink', t => face('yellow', 'wink', 'smirk', t, blush(), { r: -7 + 5 * w(t) })],
  ['emoji_kiss', 'Blowing a kiss', t => { const u = seg(t, .3, .9); return face('yellow', 'wink', 'kiss', t, blush()) + at(mix(300, 440, u), mix(330, 170, u), { s: .2 + .36 * u, a: life((t - .28) / .64) * 1.5 }, fx(F.puff(9, .8, .3), p(heart(100), '#ff1f45'))); }],
  ['emoji_hug_heart', 'Hugging a heart', t => face('yellow', 'happy', 'smile', t, blush() + at(10, 122, { s: .98 * (1 + .07 * beat(t)) }, fx(F.puff(12, .8, .3), p(heart(100), '#ff5c93'))) + hand(-94, 128, 62, 1.05) + hand(118, 128, -46, 1.05)) + map(4, i => { const u = frac(t + i / 4); return at(80 + i * 118, mix(230, 40, u), { s: .2, a: life(u) }, p(heart(100), '#ff5c93')); })],
  ['emoji_crying', 'Crying', t => face('yellow', 'shut', 'sad', t, [0, .5].map(q => tear(-70, t * 1, q) + tear(70, t, q + .25)).join(''), { dy: 4 * w(t, 0, 4) })],
  ['emoji_angry', 'Angry', t => steam(110, -1, t) + steam(402, 1, t) + face('red', 'angry', 'teeth', t, '', { dx: 5 * w(t, 0, 6) })],
  ['emoji_shocked', 'Shocked', t => face('yellow', 'wide', 'o', t, ln('M-94 -104Q-62 -124 -32 -106M94 -104Q62 -124 32 -106', '#8a4a00', 11), { s: 1 + .05 * max(0, w(t, 0, 2)) })],
  ['emoji_dizzy', 'Dizzy', t => face('yellow', 'swirl', 'o', t, '', { r: 8 * w(t) }) + map(5, i => { const a = TAU * (t + i / 5); return at(256 + cos(a) * 170, 66 + sin(a) * 30, { s: .8 + .3 * sin(a) }, p(star(5, 24, 11), '#ffe04a')); })],
  ['emoji_cool', 'Cool shades', t => { const d = -150 * (1 - seg(t, .05, .3) + seg(t, .84, 1)); return face('yellow', 'dot', 'smirk', t, at(0, d, {}, fx(F.shadow(4, 4, .3), p('M-150 -66H150V-46H138C136 10 112 34 72 34C34 34 16 8 12 -34H-12C-16 8 -34 34 -72 34C-112 34 -136 10 -138 -46H-150Z', lg(['#3b3e4a', '#08080b']))), ln('M-112 -40L-76 14M36 -40L72 14', '#fff', 11, 'opacity=".45"')), { r: 4 * w(t) }); }],
  ['emoji_sleepy', 'Sleeping', t => face('yellow', 'shut', 'o', t, blush(), { r: 9, s: 1 + .025 * w(t) }) + zs(t).toString()],
  ['emoji_tongue', 'Cheeky tongue', t => face('yellow', 'wink', 'tongue', t, blush(), { r: 8 * w(t) })],
  ['emoji_salute', 'Calm salute', t => face('yellow', 'shut', 'smile', t, blush() + at(150, -108, { r: 20 }, bowTie()) + hand(-150, -52, 38 + 7 * w(t), 1.25))],
  ['emoji_blue_king_shush', 'Blue king, quiet', t => face('blue', 'half', 'smirk', t, crown(t) + hand(10, 108, -6 + 4 * w(t, 0, 2), 1.35, ['#fff', '#c9dcff']), { y: 292, s: .88 })],
  ['emoji_blue_king_ok', 'Blue king, perfect', t => face('blue', 'half', 'kiss', t, crown(t) + at(-136, 86, { r: 10 * w(t), s: 1.25 }, ci(-8, 18, 32, 'none', 'stroke="#e9f1ff" stroke-width="17"'), ln('M18 -2L30 -44M34 8L58 -30M42 24L76 0', '#e9f1ff', 17)), { y: 292, s: .88 }) + twinkle(150, 246, 40, t, .1) + twinkle(382, 246, 32, t, .5)],
  ['emoji_pink_love', 'Pink in love', t => face('pink', 'heart', 'smile', t, blush('#e0246e'), { r: 6 * w(t), s: 1 + .03 * w(t, .2, 2) })],
  ['emoji_green_sick', 'Feeling sick', t => face('green', 'half', 'sad', t, '', { r: 5 * w(t), s: 1 + .02 * w(t, 0, 2) })],
  ['emoji_devil', 'Little devil', t => at(256, 262, { r: 5 * w(t) }, [-1, 1].map(s => at(0, 0, { sx: s }, p('M70 -150C120 -160 150 -200 146 -244C180 -200 180 -140 138 -96Z', lg(['#d6a8ff', '#5a1fc4']))))) + face('purple', 'angry', 'grin', t, '', { r: 5 * w(t) })],
  ['emoji_mind_blown', 'Mind blown', t => { const k = .8 + .2 * w(t, 0, 2); return at(256, 200, { s: k }, map(12, i => { const a = -PI + i * PI / 11; return at(cos(a) * 60, sin(a) * 50 - 20, { r: a * 180 / PI + 90 }, p('M-24 0L0 -120L24 0Z', i % 2 ? '#ffcf3a' : '#ff6a1f')); }), fx(F.puff(12, .4, .3), ci(-70, -96, 48, '#ffb86b'), ci(0, -124, 60, '#ffd39a'), ci(74, -96, 48, '#ffb86b'))) + face('yellow', 'wide', 'o', t, '', { y: 312, s: .86 }); }],
]];
function bowTie() { return fx(F.puff(5, .7, .3), p('M0 0C-22 -50 -84 -56 -82 -6C-80 44 -22 40 0 6C22 40 80 44 82 -6C84 -56 22 -50 0 0Z', '#ff5fb0'), ci(0, 0, 17, '#ff3d9a')); }
