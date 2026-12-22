import { F, at, ci, el, fx, lg, map, p, rg, w, TAU, max, seg, twinkle } from './lib.mjs';
import { glyph } from './glyphs.mjs';

const C = { blue: ['#8cc8ff', '#3b93fb', '#1d62d8', '#123f94'], red: ['#ff9d9d', '#ff4757', '#cf1230', '#7d0619'], green: ['#a5f3b4', '#34c76a', '#128a44', '#07532a'], yellow: ['#fff0a0', '#ffc928', '#e08f00', '#8a5200'], purple: ['#d9bcff', '#9a5cff', '#6325cf', '#381080'], pink: ['#ffc4e0', '#ff66ad', '#d42a7c', '#80104a'], dark: ['#7d8494', '#3a3f4d', '#1e2129', '#08090c'] };
/** A round 3D push button, pressed once per loop. move animates the glyph. */
const button = (name, colour, move) => t => { const c = C[colour], press = max(0, Math.exp(-Math.pow((t - .5) / .06, 2))), d = 20 * press; return fx(F.shadow(12, 12, .4), at(256, 246, {}, ci(0, 34, 182, c[3]), ci(0, 26, 182, c[2]), at(0, d, {}, ci(0, 0, 182, lg([c[0], c[1], c[2]])), ci(0, 0, 160, rg([c[0], c[1], c[1]], .4, .25, .85)), p('M-128 -52A138 138 0 0 1 -30 -134', 'none', 'stroke="#fff" stroke-width="13" stroke-linecap="round" opacity=".85"'), ci(6, -138, 6.5, '#fff', 'opacity=".85"'), fx(F.shadow(7, 3, .4, c[3]), at(0, 6, { s: 1.42, ...(move ? move(t) : { s: 1.42 * (1 + .05 * w(t)) }) }, glyph(name, '#fff', c[1])))))); };
const S = 1.42, ring = t => ({ r: 16 * w(t, 0, 4) * (t < .45 ? 1 : 0) }), hop = t => ({ y: 0, s: S * (1 + .1 * Math.abs(w(t))) }), spin = t => ({ r: 45 * seg(t, 0, .4) }), turn = t => ({ r: 72 * seg(t, 0, .45) }), wob = t => ({ r: 9 * w(t) });
export { C, button };

export default ['buttons', '3D buttons', [
  ['button_plus', 'Plus', button('plus', 'blue', t => ({ r: 90 * seg(t, 0, .4) }))], ['button_star', 'Star', button('star', 'yellow', turn)], ['button_home', 'Home', button('home', 'blue', hop)],
  ['button_music', 'Music', button('music', 'purple', wob)], ['button_menu', 'Menu', button('menu', 'blue')], ['button_lock', 'Lock', button('lock', 'blue', t => ({ r: 7 * w(t, 0, 4) * (t < .4 ? 1 : 0) }))],
  ['button_heart', 'Heart', button('heart', 'red', hop)], ['button_play', 'Play', button('play', 'red')], ['button_pause', 'Pause', button('pause', 'dark')],
  ['button_camera', 'Camera', button('camera', 'pink')], ['button_mic', 'Microphone', button('mic', 'red')], ['button_search', 'Search', button('search', 'blue', wob)],
  ['button_gear', 'Settings', button('gear', 'dark', spin)], ['button_bell', 'Bell', button('bell', 'yellow', ring)], ['button_check', 'Tick', button('check', 'green')],
  ['button_cross', 'Cross', button('cross', 'red')], ['button_user', 'Profile', button('user', 'purple')], ['button_mail', 'Mail', button('mail', 'blue', wob)],
  ['button_phone', 'Phone', button('phone', 'green', ring)], ['button_download', 'Download', button('down', 'green', hop)], ['button_upload', 'Upload', button('up', 'purple', hop)],
  ['button_share', 'Share', button('share', 'blue')], ['button_pin', 'Location', button('pin', 'red', hop)], ['button_cart', 'Cart', button('cart', 'yellow', wob)],
  ['button_clock', 'Clock', button('clock', 'dark')], ['button_wifi', 'Wi-Fi', button('wifi', 'blue')], ['button_send', 'Send', button('send', 'pink', wob)],
]];
