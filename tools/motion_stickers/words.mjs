import { F, GOLD, PI, abs, at, ci, clamp, clip, ease, floor, frac, fx, g, heart, lg, life, ln, lu, map, max, min, mix, p, pattern, range, rng, rr, seg, show, sin, spring, star, tx, w } from './lib.mjs';
import { confetti } from './objects.mjs';
import { BLUE, GREEN, ORANGE, PINK, PURPLE, RED, TEAL, YELLOW, c, glints, hearts, puff, rays, sh, word } from './parts.mjs';

const css = (font, x = '') => `style="font-family:'${font}',Inter;font-weight:400" ${x}`;
/** Lines of text stacked around 0,0; f draws one line at height y. */
const rows = (s, size, f, gap = 1) => { const a = [s].flat(); return a.map((l, i) => f(l, (i - (a.length - 1) / 2) * size * gap, i)); };
/** dy list that moves each letter by off(i). */
const dy = (s, off) => `dy="${range(s.length).map(i => (off(i) - (i ? off(i - 1) : 0)).toFixed(1)).join(' ')}"`;
const spans = (s, f) => [...s].map((ch, i) => `<tspan ${f(i, ch)}>${ch}</tspan>`).join('');

/** Ways for lettering to move. Each takes the words, size, font and colours, and returns a sticker. */
export const E = {
  wave: (s, size, font, k, { line = '#fff', deep, sw = 22, amp = 16, gap } = {}) => t => c({ r: -4 }, rows(s, size, (l, y, j) => word(0, y, l, size, font, lg(k), { line, sw, deep, x: dy(l, i => amp * w(t, -i / 7 - j * .2)) }), gap)),
  rainbow: (s, size, font, { line = '#fff', sw = 20, gap } = {}) => t => c({ r: 2 * w(t) }, rows(s, size, (l, y, j) => tx(0, y, spans(l, i => `fill="hsl(${floor(i * 38 + j * 90 - 360 * t + 720) % 360},95%,60%)"`), size, '#fff', css(font, `stroke="${line}" stroke-width="${sw}" stroke-linejoin="round" paint-order="stroke" ${dy(l, i => 9 * w(t, -i / 6))}`)), gap)),
  neon: (s, size, font, k, { frame, gap, core = '#fff' } = {}) => t => { const on = [.18, .24, .62].some(a => abs(t - a) < .02) ? .35 : 1; return at(256, 256, { r: -3 }, rows(s, size, (l, y, j) => fx(F.neon(k[j % k.length], 11, j ? 1 : on), tx(0, y, l, size, core, css(font, `opacity="${j ? 1 : .5 + on / 2}"`))), gap), frame ? fx(F.neon(k[1] || k[0], 9), rr(0, 0, frame[0], frame[1], 44, 'none', `stroke="${core}" stroke-width="6"`)) : ''); },
  pop: (s, size, font, k, { line = '#fff', deep, sw = 24, gap, ray = '#ffd23f', r = -6 } = {}) => t => at(256, 256, {}, ray ? rays(t, .08, 150, 14, ray) : '') + c({ r: r + 2 * w(t), s: .35 + .65 * spring(t / .3) - .35 * seg(t, .92, 1) , a: clamp(t * 9 + .2) * (1 - .8 * seg(t, .93, 1)) }, rows(s, size, (l, y) => word(0, y, l, size, font, lg(k), { line, sw, deep, e: 14 }), gap)),
  shine: (s, size, font, k, { line, sw = 14, deep, gap } = {}) => t => c({ r: 1.5 * w(t) }, rows(s, size, (l, y) => word(0, y, l, size, font, lg(k), { line: line || k[k.length - 1], sw, deep }) + tx(0, y, l, size, (x => lu([[0, '#fff', 0], [.42, '#fff', 0], [.5, '#fff', .95], [.58, '#fff', 0], [1, '#fff', 0]], x - 260, -80, x + 260, 80))(-520 + 1040 * seg(t, .1, .8)), css(font)), gap)),
  glitch: (s, size, font, { gap } = {}) => t => { const n = floor(t * 12), R = rng(n * 7 + 3), hot = [2, 3, 7, 8, 9].includes(n), d = hot ? 14 : 4, l = (k, x, o) => at(x, 0, {}, rows(s, size, (q, y) => tx(0, y, q, size, k, css(font, `opacity="${o}"`)), gap)); return fx(F.shadow(6, 8, .4), at(256, 256, {}, l('#00f0ff', -d, .9), l('#ff1f5a', d, .9), map(4, i => { const y = -130 + i * 65; return g(`clip-path="${clip(rr(0, y + 32, 700, 65, 0))}"`, l('#fff', hot ? (R() - .5) * 50 : 0, 1)); }))); },
  type: (s, size, font, k, { paper = '#fff', gap = 1.05, W = 460, H = 180 } = {}) => t => { const a = [s].flat(), n = a.join('').length, on = floor(clamp((t - .06) / .55) * n), alive = 1 - seg(t, .93, 1); let seen = 0; return c({ r: -2 }, rr(0, 0, W, H, 24, paper), rows(a, size, (l, y) => { const o = seen; seen += l.length; return tx(0, y, spans(l, i => `fill-opacity="${o + i < on ? alive : 0}"`), size, k, css(font)); }, gap)); },
  echo: (s, size, font, cols, fill = '#fff', { gap } = {}) => t => c({ r: -5 }, cols.map((k, i) => { const d = (cols.length - i) * (9 + 4 * w(t)); return rows(s, size, (l, y) => tx(-d * .5, y + d, l, size, k, css(font, `stroke="${k}" stroke-width="16" stroke-linejoin="round"`)), gap); }), rows(s, size, (l, y) => word(0, y, l, size, font, fill, { line: '#1b1430', sw: 16 }), gap)),
  puff: (s, size, font, k, { gap, amp = 10 } = {}) => t => c({ r: 3 * w(t) }, rows(s, size, (l, y, j) => fx(F.puff(9, 1, .3), tx(0, y, l, size, [k].flat()[j % [k].flat().length], css(font, `stroke="${[k].flat()[j % [k].flat().length]}" stroke-width="12" stroke-linejoin="round" ${dy(l, i => amp * w(t, i / 5 + j * .3))}`))), gap)),
  boil: (s, size, font, k, { line, sw = 18, gap, under } = {}) => t => { const n = floor(t * 8) % 4; return c({ r: -4 + (n % 2) }, fx(F.rough(n + 1, 9, .025), rows(s, size, (l, y) => word(0, y, l, size, font, k, line ? { line, sw } : { sw: 0, line: 'none' }), gap), under ? ln(`M-170 ${under}C-80 ${under - 18} 40 ${under + 16} 176 ${under - 8}`, k, 11) : '')); },
  write: (s, size, font, k, { line = '#fff', sw = 20, gap = 1.05 } = {}) => t => { const u = seg(t, .04, .6), a = [s].flat(); return at(0, 0, { a: 1 - seg(t, .92, 1) }, c({ r: -5 }, rows(a, size, (l, y, i) => { const v = clamp(u * a.length - i); return v <= 0 ? '' : g(`clip-path="${clip(rr(-300 + 300 * v, y, 600 * v, size * 1.7, 0))}"`, word(0, y, l, size, font, lg(k), { line, sw })); }, gap))) + (u > .02 && u < .98 ? glints(.25, [[60 + 400 * frac(u * a.length), 256 + (floor(u * a.length) - (a.length - 1) / 2) * size - 20, 40]]) : ''); },
  drop: (s, size, font, k, { line = '#fff', sw = 22, deep, gap } = {}) => t => { let o = 0; const n = [s].flat().join('').length; return c({ r: -3, a: 1 - seg(t, .92, 1) }, rows(s, size, (l, y) => { const b = o; o += l.length; const q = i => clamp((t - (b + i) * .4 / n) / .3); return word(0, y, spans(l, i => `opacity="${min(1, q(i) * 4).toFixed(2)}" fill-opacity="${min(1, q(i) * 4).toFixed(2)}" stroke-opacity="${min(1, q(i) * 4).toFixed(2)}"`), size, font, lg(k), { line, sw, deep, x: dy(l, i => -110 * (1 - spring(q(i)))) }); }, gap)); },
  metal: (s, size, font, { tint = '#ffd98a', gap } = {}) => t => c({ r: 2 * w(t) }, rows(s, size, (l, y) => fx(F.metal(7, '.25 .5 .35 .85 .55 1 .65 .95 .6 .9', tint), tx(0, y, l, size, '#c0c0c0', css(font, 'stroke="#c0c0c0" stroke-width="7" stroke-linejoin="round"'))), gap)) + glints(t, [[110, 150, 46], [400, 340, 38], [330, 130, 28]]),
  stripes: (s, size, font, k, { gap } = {}) => t => c({ r: -6 }, at(0, 0, {}, rows(s, size, (l, y) => word(0, y, l, size, font, '#1b1430', { line: '#1b1430', sw: 30, deep: '#1b1430' }) + word(0, y, l, size, font, pattern(48, k.map((q, i) => `<rect width="48" height="${48 / k.length + .5}" y="${i * 48 / k.length}" fill="${q}"/>`).join(''), `patternTransform="translate(0 ${(48 * t).toFixed(1)})"`), { line: '#fff', sw: 10 }), gap))),
};
const Y3 = ['#fff27a', '#ffb81f', '#ff7a1a'], P3 = ['#ffc4e6', '#ff4fa0', '#c01f8a'], B3 = ['#c4f1ff', '#38b6ff', '#1558e0'], V3 = ['#e0c4ff', '#9256ff', '#5a1fd0'], G3 = ['#d9ff8a', '#4fd06a', '#0f9a4a'], S3 = ['#ffe07a', '#ff7a5a', '#e0357f'];

export default ['words', 'Word art', [
  ['word_slay', 'Slay', E.shine('Slay', 200, 'Lobster', P3, { line: '#fff', sw: 26, deep: '#7a0f5a' })],
  ['word_vibes', 'Vibes', E.neon('Vibes', 180, 'Pacifico', ['#ff2fa0'])],
  ['word_good_vibes', 'Good vibes only', E.stripes(['GOOD', 'VIBES', 'ONLY'], 128, 'Righteous', ['#ffd23f', '#ff8a2b', '#ff4f6e', '#9256ff'], { gap: 1.02 })],
  ['word_mood', 'Mood', E.puff('MOOD', 124, 'Bowlby One', '#ff8fc4')],
  ['word_lets_go', "Let's go", E.pop(["LET'S", 'GO!'], 168, 'Bangers', Y3, { line: '#1b1430', deep: '#e0357f', gap: .95 })],
  ['word_no_way', 'No way', E.echo(['NO', 'WAY!'], 136, 'Bowlby One', ['#ff3f6e', '#ff9f1f', '#ffe45c'], '#fff', { gap: .95 })],
  ['word_nope', 'Nope', E.boil('NOPE', 168, 'Permanent Marker', '#ff2f45', { line: '#fff' })],
  ['word_yasss', 'Yasss', E.rainbow('Yasss!', 158, 'Chewy')],
  ['word_so_cute', 'So cute', t => E.wave(['So', 'cute!'], 146, 'Pacifico', ['#ffe0ef', '#ff7fb8'], { line: '#c01f6a', gap: 1.05 })(t) + hearts(t, 400, 230, 40, 120, 4)],
  ['word_love_it', 'Love it', t => E.write(['Love', 'it!'], 158, 'Kaushan Script', RED)(t)],
  ['word_iconic', 'Iconic', E.metal('ICONIC', 116, 'Abril Fatface')],
  ['word_oops', 'Oops', E.drop('OOPS!', 160, 'Chewy', B3, { deep: '#0b2f8f' })],
  ['word_epic', 'Epic', E.shine('EPIC', 200, 'Bangers', ['#fff6c0', '#ffb81f', '#e04a00'], { line: '#1b1430', sw: 24, deep: '#a01f00' })],
  ['word_chill', 'Chill', E.wave('chill', 190, 'Fredoka', ['#e0fbff', '#5ad0ff', '#2f8bfa'], { line: '#0f2f7a', amp: 22 })],
  ['word_good_morning', 'Good morning', t => at(256, 150, { r: 22.5 * t }, fx(F.neon('#ffb81f', 12, .6), p(star(16, 104, 78), '#ffc928'))) + fx(F.puff(11, .8, .2), ci(256, 150, 66, '#ffdf5a')) + at(0, 66, {}, E.wave(['Good', 'morning'], 112, 'Pacifico', ['#fff3a8', '#ff9f1f'], { line: '#a8380a', amp: 7, gap: .98 })(t))],
  ['word_good_night', 'Good night', t => at(352, 116, { r: -18 + 6 * w(t) }, fx(F.neon('#ffe07a', 9, .6), p('M26 -78A82 82 0 1 0 78 50A66 66 0 1 1 26 -78Z', '#ffe89a'))) + E.neon(['Good', 'night'], 138, 'Satisfy', ['#8f7bff', '#5ab4ff'], { gap: 1.02 })(t) + glints(t, [[90, 120, 34], [450, 300, 28], [80, 390, 24], [240, 80, 20]], '#fff3c0')],
  ['word_weekend', 'Weekend', E.stripes('Weekend', 118, 'Lobster', ['#ff5ba6', '#ffd23f', '#3fd2ff'])],
  ['word_happy_days', 'Happy days', E.rainbow(['HAPPY', 'DAYS'], 150, 'Baloo', { line: '#1b1430', gap: .86 })],
  ['word_dream_big', 'Dream big', t => E.write(['Dream', 'big'], 142, 'Satisfy', V3)(t) + glints(t, [[90, 110, 36], [430, 380, 32]], '#ffe07a')],
  ['word_girl_power', 'Girl power', E.echo(['GIRL', 'POWER'], 134, 'Righteous', ['#ff2f8e', '#ff8fc4', '#ffd0e6'], '#fff', { gap: .95 })],
  ['word_boss_mode', 'Boss mode', E.metal(['BOSS', 'MODE'], 146, 'Bowlby One', { gap: .95 })],
  ['word_relax', 'Relax', E.wave('relax...', 140, 'Caveat Brush', G3, { line: '#0b4f2a', amp: 24 })],
  ['word_glow_up', 'Glow up', t => E.neon(['GLOW', 'UP'], 146, 'Righteous', ['#ffb81f', '#ff4fa0'], { gap: .95 })(t) + glints(t, [[80, 110, 50], [430, 150, 40], [390, 420, 46], [90, 380, 30]])],
  ['word_main_character', 'Main character', E.shine(['main', 'character'], 98, 'Abril Fatface', ['#fff', '#ffe9f3', '#ffb8d6'], { line: '#c01f6a', sw: 22, gap: .95 })],
  ['word_no_cap', 'No cap', t => E.pop(['NO', 'CAP'], 150, 'Bowlby One', B3, { deep: '#0b2f8f', ray: '', gap: .98 })(t)],
  ['word_real_talk', 'Real talk', E.type(['REAL', 'TALK.'], 104, 'Special Elite', '#1b1430', { W: 400, H: 270, paper: '#fff6e0' })],
  ['word_plot_twist', 'Plot twist', E.glitch(['PLOT', 'TWIST'], 158, 'Bebas Neue', { gap: .92 })],
  ['word_miss_you', 'Miss you', t => hearts(t, 256, 420, 60, 420, 7) + E.wave(['miss', 'you'], 148, 'Pacifico', RED, { amp: 8 })(t)],
  ['word_sorry', 'Sorry', t => E.boil('sorry...', 128, 'Caveat Brush', '#5ab4ff', { line: '#0f2f7a' })(t) + map(3, i => { const u = frac(t + i / 3); return at(130 + i * 120, 320 + 130 * u, { s: 1.2, a: life(u) * 1.4 }, puff(5, p('M0 -24C14 -4 18 4 18 12A18 18 0 0 1 -18 12C-18 4 -14 -4 0 -24Z', '#5ab4ff'))); })],
  ['word_be_happy', 'Be happy', t => c({ r: 4 * w(t) }, puff(16, ci(0, -92, 116, '#ffd23f')), [-40, 40].map(x => at(x, -112, { sy: max(.1, 1 - Math.exp(-(((t - .5) / .03) ** 2))) }, ci(0, 0, 15, '#5a2f00'))), ln('M-56 -66Q0 -4 56 -66', '#5a2f00', 13), word(0, 112, 'be happy', 100, 'Chewy', '#fff', { line: '#1b1430', sw: 24 }))],
  ['word_bestie', 'Bestie', E.drop('Bestie', 158, 'Pacifico', P3, { deep: '#7a0f5a' })],
  ['word_you_got_this', 'You got this', E.drop(['You got', 'this!'], 128, 'Baloo', Y3, { line: '#1b1430', deep: '#1b1430', gap: .92 })],
  ['word_self_love', 'Self love', t => c({ s: 1 + .04 * w(t, 0, 2), r: -5 }, at(0, 4, { s: 2.25 }, fx(F.puff(10, .8, .25), p(heart(100), '#ff5c93'))), word(0, -48, 'self', 104, 'Satisfy', '#fff', { sw: 0, line: 'none' }), word(0, 40, 'love', 116, 'Satisfy', '#fff', { sw: 0, line: 'none' }))],
  ['word_never_give_up', 'Never give up', E.echo(['NEVER', 'GIVE UP'], 132, 'Bebas Neue', ['#1558e0', '#38b6ff', '#a8ecff'], '#fff', { gap: .95 })],
  ['word_stay_wild', 'Stay wild', E.boil(['STAY', 'WILD'], 146, 'Permanent Marker', '#ffd23f', { line: '#1b1430', sw: 26, gap: .95 })],
  ['word_on_fire', 'On fire', t => c({ r: -3 }, fx(F.rough(3, 26, .02), map(9, i => at(-180 + i * 45, 40, { sy: 1 + .3 * w(t, i * .37, 2) }, p('M-46 60C-56 0 -20 -40 0 -150C20 -40 56 0 46 60Z', lg(['#ffd23f', '#ff7a1a', '#f0203c']), 'opacity=".92"')))), word(0, 60, 'ON FIRE', 134, 'Bangers', lg(['#fffbe0', '#ffd23f']), { line: '#8f0a1e', sw: 24 }))],
  ['word_wait_what', 'Wait, what', t => E.pop(['wait,', 'WHAT?!'], 138, 'Bangers', V3, { deep: '#2a0b7a', ray: '#c78bff', gap: 1 })(t)],
  ['word_big_news', 'Big news', t => confetti(t, 22, 71) + E.shine(['BIG', 'NEWS'], 130, 'Bowlby One', RED, { line: '#fff', sw: 22, deep: '#7a0a1e', gap: .92 })(t)],
  ['word_dont_care', "Don't care", E.puff(["DON'T", 'CARE'], 122, 'Bowlby One', ['#8df0ac', '#5ab4ff'], { gap: 1, amp: 6 })],
  ['word_so_good', 'So good', E.rainbow(['SO', 'GOOD'], 134, 'Bowlby One', { gap: .92 })],
]];
