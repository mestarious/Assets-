// The design studio behind build_studio.mjs: themes, textures, box styles and page sections.
// A page is a theme plus rows of sections; everything on it is placed and sized here.
import { code, DAYS, emoji, GOLD, H, range, Sheet, W, WATER } from './planner_sheet.mjs';

const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;');
const slug = (s) => s.toLowerCase().normalize('NFD').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
const nums = (n) => range(n).map(String);
// The same "random" numbers on every build.
const dice = (seed) => { let a = seed * 7919 + 13; return () => { a = (a * 1103515245 + 12345) % 2147483648; return a / 2147483648; }; };
const wave = (y, up, len, phase = 0) => { let d = `M${-len + phase} ${y}`; for (let x = -len + phase; x < W + len; x += len) d += `q${len / 4} ${-up} ${len / 2} 0t${len / 2} 0`; return d; };

// ── Textures ─────────────────────────────────────────────────────────────
const fill = (c) => `<rect width="${W}" height="${H}" fill="${c}"/>`;
const noise = (id, freq, oct, matrix, seed = 3) => `<filter id="${id}" x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency="${freq}" numOctaves="${oct}" seed="${seed}"/><feColorMatrix values="${matrix}"/></filter>`;
const rough = (id, scale, freq = 0.012) => `<filter id="${id}" x="-20%" y="-20%" width="140%" height="140%"><feTurbulence type="fractalNoise" baseFrequency="${freq}" numOctaves="4" seed="8"/><feDisplacementMap in="SourceGraphic" scale="${scale}"/></filter>`;
export const BACK = {
  plain: (t) => fill(t.bg),
  marble: (t) => {
    const r = dice(4), vein = () => { let x = r() * W, y = -40, d = `M${x} ${y}`; while (y < H + 40) { x += (r() - 0.38) * 190; y += 60 + r() * 110; d += `L${x.toFixed(0)} ${y.toFixed(0)}`; } return d; };
    return `${rough('veins', 90)}${noise('cloudy', '0.004 0.007', 5, `0 0 0 0 ${t.dark ? 0.35 : 0.55}  0 0 0 0 ${t.dark ? 0.35 : 0.55}  0 0 0 0 ${t.dark ? 0.4 : 0.6}  0 0 0 1.6 -.62`)}${fill(t.bg)}<rect width="${W}" height="${H}" filter="url(#cloudy)"/><g fill="none" filter="url(#veins)" stroke-linecap="round">${range(7).map((i) => `<path d="${vein()}" stroke="${i % 3 ? t.b : 'url(#foil)'}" stroke-width="${i % 3 ? 2 : 5}" opacity="${i % 3 ? 0.5 : 0.95}"/>`).join('')}</g>`;
  },
  wash: (t) => { const r = dice(9), C = [t.a, t.b, t.c]; return `${rough('wet', 120, 0.008)}<filter id="soft"><feGaussianBlur stdDeviation="16"/></filter>${fill(t.bg)}<g filter="url(#wet)"><g filter="url(#soft)">${range(15).map((i) => { const side = i % 4, x = side === 0 ? r() * W : side === 1 ? W - r() * 90 : side === 2 ? r() * W : r() * 90, y = side === 0 ? r() * 130 : side === 2 ? H - r() * 130 : r() * H; return `<ellipse cx="${x.toFixed(0)}" cy="${y.toFixed(0)}" rx="${(110 + r() * 130).toFixed(0)}" ry="${(80 + r() * 90).toFixed(0)}" fill="${C[i % 3]}" opacity=".62"/>`; }).join('')}</g></g>`; },
  stars: (t) => { const r = dice(5); return `<linearGradient id="night" x2="0" y2="1"><stop stop-color="${t.bg}"/><stop offset="1" stop-color="${t.b}"/></linearGradient>${noise('mist', '0.003 0.006', 4, '0 0 0 0 .75  0 0 0 0 .6  0 0 0 0 1  0 0 0 1.5 -.68')}${fill('url(#night)')}<rect width="${W}" height="${H}" filter="url(#mist)" opacity=".5"/>${range(170).map(() => { const s = r(), x = (r() * W).toFixed(0), y = (r() * H).toFixed(0), k = 5 + s * 9; return s > 0.86 ? `<path d="M${x} ${y - k}q${k * 0.15} ${k * 0.85} ${k} ${k}q${-k * 0.85} ${k * 0.15} ${-k} ${k}q${-k * 0.15} ${-k * 0.85} ${-k} ${-k}q${k * 0.85} ${-k * 0.15} ${k} ${-k}Z" fill="${t.line}"/>` : `<circle cx="${x}" cy="${y}" r="${(0.8 + s * 2).toFixed(1)}" fill="#fff" opacity="${(0.35 + s * 0.6).toFixed(2)}"/>`; }).join('')}`; },
  waves: (t) => `${fill(t.bg)}${range(9).map((i) => `<path d="${wave(i * 26, 26, 200, i * 37)}V-60H-200Z" fill="${[t.a, t.b, t.c][i % 3]}" opacity=".5" transform="translate(0 ${-i * 14})"/><path d="${wave(H - 150 + i * 24, 26, 220, i * 53)}V${H + 40}H-220Z" fill="${[t.a, t.b, t.c][i % 3]}" opacity=".62"/>`).join('')}`,
  burst: (t) => `${fill(t.bg)}<g>${range(28).map((i) => { const a = i * Math.PI / 14, b = a + Math.PI / 28; return `<path d="M500 560L${500 + 1500 * Math.cos(a)} ${560 + 1500 * Math.sin(a)}L${500 + 1500 * Math.cos(b)} ${560 + 1500 * Math.sin(b)}Z" fill="${[t.a, t.b, t.c][i % 3]}" opacity=".8"/>`; }).join('')}</g>`,
  checker: (t) => `<pattern id="chk" width="100" height="100" patternUnits="userSpaceOnUse"><rect width="100" height="100" fill="${t.bg}"/><path d="M0 0h50v100h50v-50H0Z" fill="${t.a}"/></pattern>${fill('url(#chk)')}`,
  gingham: (t) => `<pattern id="ging" width="56" height="56" patternUnits="userSpaceOnUse"><rect width="56" height="56" fill="${t.bg}"/><path d="M0 0h28v56H0Z M0 0h56v28H0Z" fill="${t.a}" opacity=".55"/><path d="M0 0h28v28H0Z" fill="${t.a}"/></pattern>${fill('url(#ging)')}`,
  stripes: (t) => `<pattern id="str" width="72" height="72" patternUnits="userSpaceOnUse"><rect width="72" height="72" fill="${t.bg}"/><path d="M0 0h24v72H0Z" fill="${t.a}"/><path d="M36 0h12v72H36Z" fill="${t.b}" opacity=".6"/></pattern>${fill('url(#str)')}`,
  dots: (t) => `<pattern id="dot" width="60" height="60" patternUnits="userSpaceOnUse"><rect width="60" height="60" fill="${t.bg}"/><circle cx="15" cy="15" r="9" fill="${t.a}"/><circle cx="45" cy="45" r="9" fill="${t.b}"/></pattern>${fill('url(#dot)')}`,
  grid: (t) => `<pattern id="sq" width="36" height="36" patternUnits="userSpaceOnUse"><rect width="36" height="36" fill="${t.bg}"/><path d="M0 0H36M0 0V36" stroke="${t.b}" stroke-width="1.600" opacity=".75"/></pattern>${fill('url(#sq)')}`,
  pixel: (t) => { const r = dice(12); let s = fill(t.bg); for (let x = 0; x < W; x += 40) for (let y = 0; y < H; y += 40) { const edge = Math.min(x, W - 40 - x, y, H - 40 - y); if (r() < 0.75 - edge / 160) s += `<rect x="${x}" y="${y}" width="40" height="40" fill="${[t.a, t.b, t.c][Math.floor(r() * 3)]}"/>`; } return s; },
  neon: (t) => `<linearGradient id="dusk" x2="0" y2="1"><stop stop-color="#1A0B3B"/><stop offset=".55" stop-color="#5B1A78"/><stop offset=".7" stop-color="#E8477F"/><stop offset=".71" stop-color="#1A0B3B"/></linearGradient>${fill('url(#dusk)')}<g stroke="${t.line}" stroke-width="2.500" opacity=".7">${range(11).map((i) => `<path d="M0 ${1004 + i * i * 3.6}H${W}"/>`).join('')}${range(21).map((i) => `<path d="M${500 + (i - 11) * 46} 1004L${500 + (i - 11) * 210} ${H}"/>`).join('')}</g>`,
  kraft: (t) => `${noise('fibre', '0.9 0.5', 3, '0 0 0 0 .35  0 0 0 0 .22  0 0 0 0 .1  0 0 0 .55 -.2')}${fill(t.bg)}<rect width="${W}" height="${H}" filter="url(#fibre)"/>`,
  chalk: (t) => `${noise('dust', '0.006 0.02', 4, '0 0 0 0 1  0 0 0 0 1  0 0 0 0 1  0 0 0 .55 -.24')}${fill(t.bg)}<rect width="${W}" height="${H}" filter="url(#dust)"/><rect x="9" y="9" width="${W - 18}" height="${H - 18}" fill="none" stroke="#B98A5A" stroke-width="18"/>`,
  geo: (t) => `<pattern id="tile" width="120" height="120" patternUnits="userSpaceOnUse"><rect width="120" height="120" fill="${t.bg}"/><g fill="none" stroke="url(#foil)" stroke-width="2.200"><path d="M60 8L75 45L112 60L75 75L60 112L45 75L8 60L45 45Z"/><rect x="30" y="30" width="60" height="60"/><rect x="30" y="30" width="60" height="60" transform="rotate(45 60 60)"/><path d="M0 0L30 30M120 0L90 30M0 120L30 90M120 120L90 90M60 0V8M60 112V120M0 60H8M112 60H120"/></g></pattern>${fill('url(#tile)')}`,
  fans: (t) => `<pattern id="fan" width="120" height="60" patternUnits="userSpaceOnUse"><rect width="120" height="60" fill="${t.bg}"/><g fill="none" stroke="url(#foil)" stroke-width="2">${[58, 44, 30, 16].map((r) => `<circle cx="60" cy="60" r="${r}"/><circle cx="0" cy="30" r="${r}" fill="${t.bg}"/><circle cx="120" cy="30" r="${r}" fill="${t.bg}"/>`).join('')}</g></pattern>${fill('url(#fan)')}`,
  topo: (t) => `${rough('hills', 260, 0.0035)}${fill(t.bg)}<g fill="none" stroke="${t.b}" stroke-width="2.600" opacity=".75" filter="url(#hills)">${range(34).map((i) => `<ellipse cx="500" cy="700" rx="${i * 34}" ry="${i * 40}"/>`).join('')}</g>`,
  confetti: (t) => { const r = dice(21), C = [t.a, t.b, t.c, t.mark]; return `${fill(t.bg)}${range(230).map((i) => { const x = (r() * W).toFixed(0), y = (r() * H).toFixed(0), k = 10 + r() * 16, c = C[i % 4], a = (r() * 360).toFixed(0); return [`<rect x="${x}" y="${y}" width="${k}" height="${k / 2.4}" fill="${c}" transform="rotate(${a} ${x} ${y})"/>`, `<circle cx="${x}" cy="${y}" r="${k / 2.6}" fill="${c}"/>`, `<path d="M${x} ${y}l${k} 4l-6 ${k}Z" fill="${c}" transform="rotate(${a} ${x} ${y})"/>`, `<path d="M${x} ${y}q${k / 2} ${-k} ${k} 0t${k} 0" fill="none" stroke="${c}" stroke-width="4" transform="rotate(${a} ${x} ${y})"/>`][i % 4]; }).join('')}`; },
  arches: (t) => `${fill(t.bg)}${[[0, H, 330], [W, 60, 300], [W, H - 60, 210]].map(([x, y, k], n) => range(6).map((i) => `<circle cx="${x}" cy="${y}" r="${k - i * 42}" fill="${[t.a, t.b, t.c][(i + n) % 3]}"/>`).join('')).join('')}`,
  leaves: (t) => { const r = dice(17), leaf = 'M0 0C-14 -16 -14 -40 0 -58C14 -40 14 -16 0 0Z'; return `${fill(t.bg)}${range(26).map((i) => { const side = i % 2, x = side ? W - r() * 60 : r() * 60, y = i * 56 - 20, a = side ? -60 - r() * 60 : 60 + r() * 60, c = [t.a, t.b, t.c][i % 3], k = 1.3 + r(); return `<g transform="translate(${x.toFixed(0)} ${y}) rotate(${a.toFixed(0)}) scale(${k.toFixed(2)})"><path d="M0 30V-120" stroke="${c}" stroke-width="3" fill="none"/>${range(4).map((j) => `<path d="${leaf}" transform="translate(0 ${20 - j * 30}) rotate(48) scale(${1 - j * 0.12})" fill="${c}"/><path d="${leaf}" transform="translate(0 ${20 - j * 30}) rotate(-48) scale(${1 - j * 0.12})" fill="${c}"/>`).join('')}<path d="${leaf}" transform="translate(0 -104) scale(.7)" fill="${c}"/></g>`; }).join('')}`; },
  petals: (t) => { const r = dice(31); return `<linearGradient id="blush" x2="1" y2="1"><stop stop-color="${t.bg}"/><stop offset="1" stop-color="${t.b}"/></linearGradient>${fill('url(#blush)')}${range(90).map(() => `<path transform="translate(${(r() * W).toFixed(0)} ${(r() * H).toFixed(0)}) rotate(${(r() * 360).toFixed(0)}) scale(${(0.5 + r() * 0.9).toFixed(2)})" d="M0 0C-16 -10 -14 -30 -4 -36L0 -30L4 -36C14 -30 16 -10 0 0Z" fill="${r() > 0.5 ? t.a : t.c}" opacity="${(0.45 + r() * 0.5).toFixed(2)}"/>`).join('')}`; },
  dawn: (t) => `<linearGradient id="sun" x2="0" y2="1"><stop stop-color="${t.a}"/><stop offset=".5" stop-color="${t.b}"/><stop offset="1" stop-color="${t.c}"/></linearGradient>${fill('url(#sun)')}<g fill="none" stroke="#fff" opacity=".4" stroke-width="3">${range(9).map((i) => `<circle cx="500" cy="0" r="${70 + i * 58}"/>`).join('')}</g>`,
  clouds: (t) => { const r = dice(8); return `<linearGradient id="sky" x2="0" y2="1"><stop stop-color="${t.b}"/><stop offset="1" stop-color="${t.bg}"/></linearGradient>${fill('url(#sky)')}<g fill="#fff">${range(17).map((i) => `<path transform="translate(${(i % 2 ? r() * 90 - 60 : W - 130 + r() * 90).toFixed(0)} ${(i * 82 + r() * 30).toFixed(0)}) scale(${(1.2 + r()).toFixed(2)})" opacity="${(0.6 + r() * 0.4).toFixed(2)}" d="M14 50a22 22 0 0 1 4 -44a30 30 0 0 1 56 6a20 20 0 0 1 8 38Z"/>`).join('')}</g>`; },
  velvet: (t) => `<linearGradient id="fold" x2="${72 / W}" spreadMethod="repeat"><stop stop-color="${t.bg}"/><stop offset=".5" stop-color="${t.a}"/><stop offset="1" stop-color="${t.bg}"/></linearGradient>${fill('url(#fold)')}`,
  slash: (t) => `${fill(t.bg)}<g fill="${t.mark}"><path d="M0 0H330L0 330Z"/><path d="M${W} ${H}H${W - 330}L${W} ${H - 330}Z"/></g><g stroke="${t.mark}" stroke-width="9">${range(9).map((i) => `<path d="M${330 + i * 26} 0L0 ${330 + i * 26}M${W - 330 - i * 26} ${H}L${W} ${H - 330 - i * 26}" opacity="${(0.8 - i * 0.08).toFixed(2)}"/>`).join('')}</g>`,
  hearts: (t) => `<pattern id="hrt" width="110" height="100" patternUnits="userSpaceOnUse"><rect width="110" height="100" fill="${t.bg}"/><g fill="${t.a}"><path d="M28 44C10 30 12 14 21 14C26 14 28 19 28 21C28 19 30 14 35 14C44 14 46 30 28 44Z"/><path d="M83 94C65 80 67 64 76 64C81 64 83 69 83 71C83 69 85 64 90 64C99 64 101 80 83 94Z" fill="${t.b}"/></g></pattern>${fill('url(#hrt)')}`,
  halftone: (t) => `${fill(t.bg)}<path d="M0 0H560L0 620Z" fill="${t.a}"/><path d="M${W} ${H}H440L${W} 800Z" fill="${t.b}"/><g fill="${t.mark}" opacity=".55">${range(29).flatMap((i) => range(40).map((j) => { const x = (i - 1) * 36, y = (j - 1) * 36 + (i % 2) * 18, r = 17 * Math.abs(x / W + y / H - 1) - 1; return r > 1.5 ? `<circle cx="${x}" cy="${y}" r="${r.toFixed(1)}"/>` : ''; })).join('')}</g>`,
  shapes: (t) => { const r = dice(14), C = [t.a, t.b, t.c, t.ink], k = 125; let s = fill(t.bg); for (let x = 0; x < W; x += k) for (let y = 0; y < H; y += k) { const c = C[Math.floor(r() * 4)], d = C[Math.floor(r() * 3)], n = Math.floor(r() * 6), g = `<g transform="translate(${x + k / 2} ${y + k / 2}) rotate(${Math.floor(r() * 4) * 90})">`; s += g + [`<rect x="-63" y="-63" width="126" height="126" fill="${c}"/><circle r="38" fill="${t.bg}"/>`, `<path d="M-63 -63H63A126 126 0 0 1 -63 63Z" fill="${c}"/>`, `<path d="M-63 63L63 -63V63Z" fill="${c}"/><circle cx="-20" cy="-20" r="20" fill="${d}"/>`, `<circle r="56" fill="${c}"/><circle r="26" fill="${d === c ? t.bg : d}"/>`, `<path d="M-63 -63H0V63H-63Z" fill="${c}"/><path d="M0 -40H63M0 0H63M0 40H63" stroke="${t.ink}" stroke-width="10"/>`, `<path d="M-63 0A63 63 0 0 1 63 0Z" fill="${c}"/><path d="M-63 63A63 63 0 0 1 63 63Z" fill="${d}"/>`][n] + '</g>'; } return s; },
  tiles: (t) => `<pattern id="delft" width="140" height="140" patternUnits="userSpaceOnUse"><rect width="140" height="140" fill="${t.bg}"/><g fill="none" stroke="${t.mark}" stroke-width="3"><rect x="1" y="1" width="138" height="138" stroke-width="2" opacity=".5"/><circle cx="70" cy="70" r="34"/><circle cx="70" cy="70" r="25" stroke-dasharray="4 5"/>${range(4).map((i) => `<path transform="rotate(${i * 90} 70 70)" d="M0 36Q34 34 36 0M8 22Q22 20 22 8M70 36C60 24 60 14 70 4C80 14 80 24 70 36"/>`).join('')}</g><g fill="${t.mark}">${range(8).map((i) => `<ellipse transform="rotate(${i * 45} 70 70)" cx="70" cy="56" rx="4.500" ry="11"/>`).join('')}<circle cx="70" cy="70" r="4"/></g></pattern>${fill('url(#delft)')}`,
  terrazzo: (t) => { const r = dice(41), C = [t.a, t.b, t.c, t.mark, t.line]; return fill(t.bg) + range(420).map((i) => { const x = r() * W, y = r() * H, k = 9 + r() * 24, n = 5 + Math.floor(r() * 3), a0 = r() * 6; return `<path d="M${range(n).map((j) => { const a = a0 + j * 2 * Math.PI / n, q = k * (0.6 + r() * 0.5); return `${(x + q * Math.cos(a)).toFixed(0)} ${(y + q * Math.sin(a)).toFixed(0)}`; }).join('L')}Z" fill="${C[i % 5]}" opacity=".8"/>`; }).join(''); },
  blueprint: (t) => `<pattern id="bp" width="100" height="100" patternUnits="userSpaceOnUse"><rect width="100" height="100" fill="${t.bg}"/><path d="M20 0V100M40 0V100M60 0V100M80 0V100M0 20H100M0 40H100M0 60H100M0 80H100" stroke="${t.line}" stroke-width=".8" opacity=".3"/><path d="M0 0H100M0 0V100" stroke="${t.line}" stroke-width="2" opacity=".45"/></pattern>${fill('url(#bp)')}<g fill="none" stroke="${t.line}" stroke-width="2.500" opacity=".6"><circle cx="140" cy="170" r="150"/><circle cx="140" cy="170" r="110" stroke-dasharray="16 9"/><path d="M-20 170H320M140 -20V340"/><path d="M640 1230H980V1400M640 1230V1414M700 1230A70 70 0 0 1 770 1300V1230"/><circle cx="880" cy="1290" r="44" stroke-dasharray="9 7"/></g>`,
  tropic: (t) => { const C = [t.a, t.b, t.c], frond = (x, y, a, k, c) => `<g transform="translate(${x} ${y}) rotate(${a}) scale(${k})" fill="${c}"><path d="M-4 0Q0 -200 0 -420Q6 -200 4 0Z"/>${range(11).map((i) => { const h = -20 - i * 34, l = 190 - Math.abs(i - 4) * 16; return [1, -1].map((d) => `<path d="M0 ${h}Q${d * l * 0.5} ${h - 70} ${d * l} ${h - 24}Q${d * l * 0.55} ${h - 14} 0 ${h + 22}Z"/>`).join(''); }).join('')}</g>`; return `${fill(t.bg)}${[[-20, 60, 130, 1.1, 0], [1010, 40, 230, 1.1, 1], [-30, 520, 80, 0.8, 2], [1030, 560, 280, 0.8, 0], [-30, 980, 100, 0.8, 1], [1030, 1000, 262, 0.8, 2], [-10, 1430, 40, 1.15, 0], [1010, 1430, 320, 1.15, 1], [500, 1460, 4, 0.7, 2], [500, -50, 176, 0.7, 2]].map(([x, y, a, k, c]) => frond(x, y, a, k, C[c])).join('')}`; },
  snow: (t) => { const r = dice(6), flake = (x, y, k, a) => `<g transform="translate(${x.toFixed(0)} ${y.toFixed(0)}) rotate(${a.toFixed(0)}) scale(${k.toFixed(2)})">${range(6).map((i) => `<path transform="rotate(${i * 60})" d="M0 0V-46M0 -18L-11 -29M0 -18L11 -29M0 -32L-8 -41M0 -32L8 -41"/>`).join('')}</g>`; return `<linearGradient id="frost" x2="0" y2="1"><stop stop-color="${t.b}"/><stop offset="1" stop-color="${t.bg}"/></linearGradient>${fill('url(#frost)')}<g fill="none" stroke="#fff" stroke-width="5" stroke-linecap="round">${range(60).map((i) => flake(i % 2 ? r() * W : (i % 4 ? r() * 90 : W - r() * 90), r() * H, 0.4 + r() * 0.8, r() * 60)).join('')}</g><path d="M0 1290Q260 1200 520 1300T1000 1270V1414H0Z" fill="#fff"/><path d="M0 1350Q300 1270 600 1350T1000 1340V1414H0Z" fill="${t.a}" opacity=".5"/>`; },
  spooky: (t) => { const bat = (x, y, k) => `<path transform="translate(${x} ${y}) scale(${k})" d="M0 -8L6 -18L10 -8Q30 -34 70 -22Q52 -14 52 6Q36 -4 26 12Q14 4 5 18Q-4 4 -16 12Q-26 -4 -42 6Q-42 -14 -60 -22Q-20 -34 0 -8Z" fill="#120A1C"/>`; return `<linearGradient id="dread" x2="0" y2="1"><stop stop-color="${t.bg}"/><stop offset=".6" stop-color="${t.b}"/><stop offset="1" stop-color="${t.mark}"/></linearGradient>${fill('url(#dread)')}<circle cx="820" cy="190" r="130" fill="#FFE9A8"/><circle cx="780" cy="160" r="22" fill="#F1D487"/><circle cx="860" cy="230" r="32" fill="#F1D487"/>${[[150, 130, 1.5], [330, 60, 0.8], [700, 250, 1.1], [60, 420, 0.9], [940, 520, 1], [70, 900, 1.1], [930, 960, 0.8]].map((b) => bat(...b)).join('')}<path d="M0 1300Q200 1220 420 1300T1000 1280V1414H0Z" fill="#120A1C"/>${range(12).map((i) => `<path d="M${i * 84 - 60} 1330v-70q18 -30 36 0v70Z" fill="${i % 2 ? '#2A1B3D' : '#1E1230'}"/>`).join('')}`; },
  news: (t) => `${noise('ink', '0.8', 2, '0 0 0 0 .2  0 0 0 0 .17  0 0 0 0 .12  0 0 0 .35 -.16')}${fill(t.bg)}<g stroke="${t.line}" stroke-width="7" opacity=".3">${range(5).flatMap((c) => range(74).map((i) => `<path d="M${(c - 1) * 200 + 14} ${i * 19}h${i % 9 === 0 ? 96 : 172}"/>`)).join('')}</g><rect width="${W}" height="${H}" filter="url(#ink)"/>`,
  poly: (t) => { const r = dice(23), C = [t.a, t.b, t.c, t.bg], nx = 8, ny = 11, P = Array.from({ length: ny + 1 }, (_, j) => Array.from({ length: nx + 1 }, (_, i) => [(i + (i && i < nx ? (r() - 0.5) * 0.7 : 0)) * W / nx, (j + (j && j < ny ? (r() - 0.5) * 0.7 : 0)) * H / ny])); let s = fill(t.bg); for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) for (const q of [[P[j][i], P[j][i + 1], P[j + 1][i]], [P[j][i + 1], P[j + 1][i + 1], P[j + 1][i]]]) { const c = C[Math.floor(r() * 4)]; s += `<path d="M${q.map((p) => p.map((v) => v.toFixed(0)).join(' ')).join('L')}Z" fill="${c}" stroke="${c}"/><path d="M${q.map((p) => p.map((v) => v.toFixed(0)).join(' ')).join('L')}Z" fill="${r() > 0.5 ? '#fff' : t.ink}" opacity="${(r() * 0.16).toFixed(2)}"/>`; } return s; },
  henna: (t) => { const rose = (x, y, k) => `<g transform="translate(${x} ${y}) scale(${k})" fill="none" stroke="url(#foil)" stroke-width="3">${[[16, 150, 34], [16, 104, 24], [8, 66, 24]].map(([n, r, w]) => range(n).map((i) => `<path transform="rotate(${i * 360 / n})" d="M0 ${-r + w}C${-w} ${-r + 6} ${-w * 0.5} ${-r - w * 0.6} 0 ${-r - w}C${w * 0.5} ${-r - w * 0.6} ${w} ${-r + 6} 0 ${-r + w}Z"/>`).join('') + `<circle r="${r - w + 6}"/>`).join('')}<circle r="190" stroke-dasharray="1 13" stroke-width="7" stroke-linecap="round"/><circle r="204"/>${range(24).map((i) => `<circle transform="rotate(${i * 15})" cy="-222" r="7"/>`).join('')}<circle r="14" fill="url(#foil)"/></g>`; return `${fill(t.bg)}${[[0, 0, 1.5], [W, 0, 1.5], [0, H, 1.5], [W, H, 1.5], [0, 700, 0.9], [W, 700, 0.9], [500, 0, 0.8], [500, H, 0.8]].map((p) => rose(...p)).join('')}`; },
  aurora: (t) => { const r = dice(5); return `<linearGradient id="polar" x2="0" y2="1"><stop stop-color="#06122B"/><stop offset="1" stop-color="${t.bg}"/></linearGradient><filter id="glow" x="-30%" y="-30%" width="160%" height="160%"><feGaussianBlur stdDeviation="38"/></filter>${fill('url(#polar)')}${range(130).map(() => `<circle cx="${(r() * W).toFixed(0)}" cy="${(r() * H * 0.8).toFixed(0)}" r="${(0.7 + r() * 1.8).toFixed(1)}" fill="#fff" opacity="${(0.3 + r() * 0.7).toFixed(2)}"/>`).join('')}<g filter="url(#glow)" opacity=".8" fill="none" stroke-linecap="round">${[[t.a, 130, 90], [t.b, 330, 80], [t.c, 540, 100], [t.a, 1010, 90], [t.c, 1200, 70]].map(([c, y, w]) => `<path d="M-60 ${y + 120}C200 ${y - 160} 400 ${y + 230} 640 ${y}S920 ${y + 60} 1080 ${y - 120}" stroke="${c}" stroke-width="${w}"/>`).join('')}</g><path d="M0 1414V1290L140 1190L260 1290L430 1130L600 1300L760 1200L900 1290L1000 1220V1414Z" fill="#040B1A"/>`; },
  paper: (t) => `${fill(t.bg)}<g fill="none" stroke="${t.line}" stroke-width="1.400" opacity=".7">${range(16).map((i) => `<circle cx="1000" cy="0" r="${i * 34}"/><circle cx="0" cy="1414" r="${i * 34}"/>`).join('')}</g>`,
  crayon: (t) => { const r = dice(33), C = ['#F2605D', '#F79A3E', '#F8CF3F', '#79C267', '#4AA8DE', '#9A73C9']; return `${rough('wax', 14, 0.05)}${fill(t.bg)}<g filter="url(#wax)" fill="none" stroke-linecap="round" stroke-width="13" opacity=".85">${range(34).map((i) => { const side = i % 4, along = r(), x = side < 2 ? along * W : side === 2 ? 14 : W - 74, y = side === 0 ? 12 : side === 1 ? H - 60 : along * H; return `<path d="M${x.toFixed(0)} ${y.toFixed(0)}l18 44l12 -40l18 42l12 -40l18 40" stroke="${C[i % 6]}"/>`; }).join('')}${C.map((c, i) => `<path d="M${-30} ${330 - i * 26}A${330 - i * 26} ${330 - i * 26} 0 0 0 ${330 - i * 26} -30" stroke="${c}" stroke-width="22"/>`).join('')}</g>`; },
  wood: (t) => { const r = dice(19); return `${noise('grain', '0.004 0.13', 4, '0 0 0 0 .2  0 0 0 0 .1  0 0 0 0 .03  0 0 0 1.1 -.42')}${range(9).map((i) => `<rect y="${(i - 1) * 158}" width="${W}" height="156" fill="${[t.bg, t.a, t.b][i % 3]}"/>`).join('')}<rect width="${W}" height="${H}" filter="url(#grain)"/><g fill="#3A2414" opacity=".75">${range(9).map((i) => `<rect y="${i * 158 - 3}" width="${W}" height="4"/><circle cx="22" cy="${i * 158 - 80}" r="5"/><circle cx="${W - 22}" cy="${i * 158 - 80}" r="5"/><ellipse cx="${(r() * W).toFixed(0)}" cy="${i * 158 - 76}" rx="26" ry="10" opacity=".35"/>`).join('')}</g>`; },
  stitch: (t) => { const x = (i, j, c) => `<path d="M${i * 12 + 2} ${j * 12 + 2}l8 8m0 -8l-8 8" stroke="${c}"/>`, art = ['.aa.aa.', 'aaaaaaa', 'aaaaaaa', '.aaaaa.', '..aaa..', '...a...'], tree = ['...b...', '..bbb..', '.bbbbb.', '...b...', '..bbb..', 'bbbbbbb', '...c...']; const put = (g, ox, oy) => g.flatMap((l, j) => [...l].map((q, i) => (q === '.' ? '' : x(ox + i, oy + j, { a: t.mark, b: t.b, c: t.line }[q])))).join(''); return `<pattern id="lin" width="12" height="12" patternUnits="userSpaceOnUse"><rect width="12" height="12" fill="${t.bg}"/><path d="M0 6H12M6 0V12" stroke="${t.line}" stroke-width="1" opacity=".25"/></pattern>${fill('url(#lin)')}<g stroke-width="4" stroke-linecap="round">${range(9).map((j) => range(8).map((i) => put((i + j) % 2 ? art : tree, (i - 1) * 11 + 1, (j - 1) * 13 + 2)).join('')).join('')}</g>`; },
};

// ── Themes ───────────────────────────────────────────────────────────────
// bg: behind the page; card: the paper; a, b, c: tints; box: how sections look; head: how the title sits.
const T = (o) => ({ body: 'Nunito', ink: '#2E2A33', line: '#8D8691', card: '#FFFFFF', head: 'center', box: 'soft', plate: 'label', ...o });
export const THEMES = {
  gold: T({ bg: '#F7F5F2', back: 'marble', card: '#FFFEFB', a: '#F4EBDA', b: '#CFC8BE', c: '#EFE7E0', ink: '#3A3128', line: '#B99A5B', mark: '#B8862B', foil: true, title: 'Cinzel', heavy: 700, body: 'Cormorant Garamond', script: 'Great Vibes', box: 'deco', plate: 'frame', stickers: '👑 ✨ 💎 🕯️' }),
  noir: T({ dark: true, bg: '#14141A', back: 'fans', card: '#1B1B23', a: '#2A2932', b: '#33313C', c: '#262530', ink: '#F4E7C6', line: '#C9A55A', mark: '#E3B85C', foil: true, title: 'Limelight', body: 'Josefin Sans', script: 'Playfair Display', box: 'deco', plate: 'frame', stickers: '🥇 ✨ 🎹 🕰️' }),
  midnight: T({ dark: true, bg: '#0F1438', back: 'stars', card: '#171D48', a: '#28306B', b: '#3A2A6B', c: '#1F3A66', ink: '#EEF0FF', line: '#C7C2EE', mark: '#F6C95F', title: 'Cinzel Decorative', heavy: 700, body: 'Quicksand', script: 'Dancing Script', box: 'glow', plate: 'circle', stickers: '🌙 ⭐ 🪐 ✨' }),
  rose: T({ bg: '#FFF6F4', back: 'wash', a: '#F6C9CC', b: '#F9DDD2', c: '#EFC4D6', ink: '#5A2F3B', line: '#C08F98', mark: '#C84B6B', title: 'Great Vibes', body: 'Cormorant Garamond', script: 'Great Vibes', box: 'soft', plate: 'arch', stickers: '🌹 🌸 💕 🦢' }),
  sakura: T({ bg: '#FFEFF4', back: 'petals', a: '#FBC4D6', b: '#FFDCE8', c: '#F7A8C2', ink: '#5B3344', line: '#CE94A9', mark: '#E0557F', title: 'Sacramento', body: 'Quicksand', script: 'Sacramento', box: 'pill', plate: 'circle', stickers: '🌸 🍡 🎀 🦋'.replace(' 🍡', ' 🍵') }),
  botanic: T({ bg: '#F3F5EA', back: 'leaves', card: '#FFFEF8', a: '#A9C3A0', b: '#93B79B', c: '#CFDCB8', ink: '#2F4034', line: '#8DA08B', mark: '#4F8A5B', title: 'DM Serif Display', body: 'Nunito', script: 'Marck Script', box: 'under', plate: 'arch', stickers: '🌿 🪴 🐝 🍃'.replace(' 🍃', ' 🌱') }),
  boho: T({ bg: '#F6EBDD', back: 'arches', card: '#FFFAF2', a: '#E2A17A', b: '#EBC79E', c: '#D9A184', ink: '#4A2F22', line: '#B79376', mark: '#BF5F3C', title: 'Abril Fatface', body: 'Josefin Sans', script: 'Satisfy', box: 'soft', plate: 'arch', stickers: '🌾 🌵 🌞 🪶'.replace('🌞', '☀️').replace(' 🪶', ' 🦋') }),
  ocean: T({ bg: '#E9F7FA', back: 'waves', a: '#7CC7D9', b: '#86C5E0', c: '#B7E3E4', ink: '#123F56', line: '#7AAFC0', mark: '#1F87AE', title: 'Pacifico', body: 'Nunito', script: 'Pacifico', box: 'pill', plate: 'circle', stickers: '🌊 🐬 🐚 🐳' }),
  retro: T({ bg: '#F9E3B4', back: 'burst', card: '#FFF6DF', a: '#F2A541', b: '#F0885C', c: '#F6C667', ink: '#5A2A1B', line: '#B5714A', mark: '#D9532C', title: 'Righteous', body: 'Quicksand', script: 'Lobster', box: 'pop', plate: 'circle', head: 'banner', stickers: '🌼 ✌️ 🪩 🎸' }),
  y2k: T({ bg: '#FFE3F6', back: 'checker', a: '#F7A6DC', b: '#B9A7F5', c: '#A6E4F2', ink: '#45235F', line: '#B07BC4', mark: '#D63FB0', title: 'Chewy', body: 'Fredoka', script: 'Chewy', box: 'pop', plate: 'label', stickers: '🦋 💿 💖 🎀' }),
  pixel: T({ dark: true, bg: '#1B1035', back: 'pixel', card: '#231746', a: '#4B2E83', b: '#2F6DB5', c: '#8A2F7E', ink: '#EFFFF4', line: '#7DE3B4', mark: '#5CF2A5', title: 'Press Start 2P', body: 'Orbitron', bodyWeight: 500, script: 'Press Start 2P', small: 0.62, box: 'pop', plate: 'label', head: 'banner', stickers: '👾 🕹️ 🎮 🏆' }),
  neon: T({ dark: true, bg: '#1A0B3B', back: 'neon', card: '#1D0F40', a: '#3B1C6E', b: '#5B1A78', c: '#2A2F7A', ink: '#F9E9FF', line: '#FF7AC6', mark: '#37E6F2', title: 'Monoton', body: 'Orbitron', bodyWeight: 500, script: 'Sacramento', small: 0.8, box: 'glow', plate: 'label', stickers: '🌴 🌃 🎧 ⚡' }),
  kraft: T({ bg: '#C9A47A', back: 'kraft', card: '#FFF9EC', a: '#F3D9A4', b: '#BFD8C6', c: '#F0B9A6', ink: '#3B2A1E', line: '#A08667', mark: '#C4512D', title: 'Permanent Marker', body: 'Patrick Hand', script: 'Caveat', box: 'tape', plate: 'polaroid', stickers: '📸 📌 ✂️ 📎' }),
  type: T({ bg: '#E9DFC8', back: 'kraft', card: '#FBF5E6', a: '#E3D3B0', b: '#D6C3A0', c: '#EADFC6', ink: '#33291F', line: '#8C7A62', mark: '#8E3B2C', title: 'Special Elite', body: 'Special Elite', script: 'Marck Script', box: 'ticket', plate: 'label', head: 'left', stickers: '🖋️ ✉️ 🕰️ 🕯️' }),
  chalk: T({ dark: true, bg: '#2B3B36', back: 'chalk', card: '#2F413B', a: '#3E564E', b: '#486359', c: '#3A5060', ink: '#F7F6EC', line: '#CFD9CE', mark: '#FFD66B', title: 'Amatic SC', heavy: 700, body: 'Architects Daughter', script: 'Amatic SC', box: 'under', plate: 'none', stickers: '🍎 ✏️ 📚 🎓' }),
  notebook: T({ bg: '#FCFCF6', back: 'grid', a: '#FFE48A', b: '#BFD9F2', c: '#FFC2C2', ink: '#27406B', line: '#8FA6C4', mark: '#E4572E', title: 'Gochi Hand', body: 'Patrick Hand', script: 'Indie Flower', box: 'marker', plate: 'label', head: 'left', stickers: '📓 ✏️ 💡 📎' }),
  candy: T({ bg: '#FFF7FB', back: 'stripes', a: '#FFC7DF', b: '#BDE8E4', c: '#FFE9A8', ink: '#5E2B4B', line: '#D290B2', mark: '#E64C8D', title: 'Lobster', body: 'Baloo 2', bodyWeight: 500, script: 'Lobster', box: 'scallop', plate: 'circle', stickers: '🍭 🧁 🍩 🦄' }),
  lemon: T({ bg: '#FFFDEB', back: 'gingham', a: '#FFE066', b: '#CFE59A', c: '#FFD29B', ink: '#4A4117', line: '#BFA94C', mark: '#E3A008', title: 'Pacifico', body: 'Quicksand', script: 'Pacifico', box: 'soft', plate: 'label', stickers: '🍋 🍯 🐝 🌻' }),
  berry: T({ bg: '#FFF5F3', back: 'gingham', a: '#F28B8B', b: '#F9C6BE', c: '#BFDDA9', ink: '#5E1F24', line: '#CC8B86', mark: '#D3383F', title: 'Lobster', body: 'Fredoka', script: 'Lobster', box: 'scallop', plate: 'label', stickers: '🍓 🍒 🌼 🐞' }),
  lavender: T({ bg: '#F8F4FF', back: 'wash', a: '#CDBBF0', b: '#E4D3F7', c: '#B9C6F2', ink: '#3F2F63', line: '#A090C6', mark: '#7C56C9', title: 'Dancing Script', heavy: 700, body: 'Comfortaa', script: 'Dancing Script', box: 'pill', plate: 'arch', stickers: '🪻 💜 🦋 🔮' }),
  sport: T({ dark: true, bg: '#121417', back: 'slash', card: '#1B1F24', a: '#2B3138', b: '#3A424B', c: '#262B31', ink: '#F5FAE8', line: '#A9B8A0', mark: '#C6F135', title: 'Bebas Neue', body: 'Oswald', script: 'Permanent Marker', box: 'tab', plate: 'none', head: 'left', stickers: '💪 🔥 🏆 ⚡' }),
  emerald: T({ dark: true, bg: '#0E3B33', back: 'geo', card: '#12473D', a: '#1B5A4D', b: '#246B5B', c: '#174F52', ink: '#FBF3DC', line: '#D3B468', mark: '#F0C75E', foil: true, title: 'Cinzel', heavy: 700, body: 'Cormorant Garamond', script: 'Marck Script', box: 'deco', plate: 'arch', stickers: '🌙 🕌 📿 ⭐' }),
  dawn: T({ bg: '#FFE9D6', back: 'dawn', card: '#FFFBF6', a: '#FFC59E', b: '#FFDDB8', c: '#F9B4B0', ink: '#5B3426', line: '#CF9B80', mark: '#E8743B', title: 'Marck Script', body: 'Nunito', script: 'Marck Script', box: 'soft', plate: 'circle', stickers: '🌅 ☀️ 🌻 🦢' }),
  forest: T({ bg: '#E6EAD5', back: 'leaves', card: '#FCF9EC', a: '#A9BF8F', b: '#DDA67A', c: '#93B08A', ink: '#33382A', line: '#98946F', mark: '#B4532A', title: 'Shadows Into Light', body: 'Patrick Hand', script: 'Shadows Into Light', box: 'tape', plate: 'label', stickers: '🍄 🦊 🌲 🦔' }),
  cafe: T({ bg: '#EADBC8', back: 'dots', card: '#FFFAF1', a: '#D9BE9C', b: '#C7A47C', c: '#EFDCC2', ink: '#3E2716', line: '#A98863', mark: '#9A5B2B', title: 'Satisfy', body: 'Josefin Sans', script: 'Satisfy', box: 'ticket', plate: 'circle', stickers: '☕ 🥐 🍪 📖' }),
  cloud: T({ bg: '#EAF6FF', back: 'clouds', a: '#BFE0FA', b: '#A6D2F7', c: '#FFE3A6', ink: '#26456B', line: '#8DB3D3', mark: '#3C8DD9', title: 'Baloo 2', heavy: 700, body: 'Baloo 2', bodyWeight: 500, script: 'Pacifico', box: 'pill', plate: 'label', stickers: '☁️ 🌈 🎈 🪁' }),
  baby: T({ bg: '#FFF9EF', back: 'dots', a: '#FAD4DE', b: '#C9E6F5', c: '#FCEBB6', ink: '#5A4A5E', line: '#BFA9C4', mark: '#E58BA6', title: 'Fredoka', heavy: 600, body: 'Fredoka', script: 'Pacifico', box: 'scallop', plate: 'circle', stickers: '🧸 🍼 🐣 🐰' }),
  wine: T({ dark: true, bg: '#4A1024', back: 'velvet', card: '#561A2F', a: '#6E2540', b: '#7D3350', c: '#632139', ink: '#FCEBDD', line: '#D9A87C', mark: '#F0B46A', foil: true, title: 'Playfair Display', heavy: 700, italic: true, body: 'Cormorant Garamond', script: 'Great Vibes', box: 'deco', plate: 'frame', stickers: '🌹 💌 💍 🕯️' }),
  atlas: T({ bg: '#F1E8D3', back: 'topo', card: '#FFFBF0', a: '#A9D0C6', b: '#D2B98C', c: '#F0C987', ink: '#2F3F43', line: '#A3947A', mark: '#C8553D', title: 'Rye', body: 'Josefin Sans', script: 'Satisfy', box: 'ticket', plate: 'label', head: 'banner', stickers: '✈️ 🧭 🗺️ 🧳' }),
  cinema: T({ dark: true, bg: '#5B0D12', back: 'velvet', card: '#1E1416', a: '#8E1B22', b: '#3A2024', c: '#4A2A20', ink: '#FFF3DC', line: '#E0B25A', mark: '#FFC94D', title: 'Limelight', body: 'Oswald', script: 'Lobster', box: 'glow', plate: 'frame', stickers: '🎬 🍿 🎟️ ⭐' }),
  office: T({ bg: '#EEF2F6', back: 'plain', a: '#CFE0F2', b: '#D7EBE4', c: '#F3E3C8', ink: '#16324F', line: '#93A6B8', mark: '#1D6FB8', title: 'Poppins', heavy: 700, body: 'Poppins', script: 'Satisfy', box: 'tab', plate: 'label', head: 'left', stickers: '📈 💼 🎯 💡' }),
  autumn: T({ bg: '#F7E7CF', back: 'leaves', card: '#FFF9EE', a: '#D98E4A', b: '#E89B62', c: '#E7B96A', ink: '#4B2A1A', line: '#B98F68', mark: '#C4521F', title: 'Lobster', body: 'Josefin Sans', script: 'Satisfy', box: 'scallop', plate: 'arch', stickers: '🍁 🎃 🍂 🦔' }),
  party: T({ bg: '#FFFDF7', back: 'confetti', a: '#FFD166', b: '#7BD3EA', c: '#F6A6C1', ink: '#3A2A55', line: '#A99BC4', mark: '#EF476F', title: 'Chewy', body: 'Baloo 2', bodyWeight: 500, script: 'Pacifico', box: 'pop', plate: 'label', head: 'banner', stickers: '🎉 🎈 🎂 🎁' }),
  love: T({ bg: '#FFF0F2', back: 'hearts', a: '#F9B4C0', b: '#FBD0D6', c: '#F7C9A9', ink: '#5E2231', line: '#D08C99', mark: '#D93A5B', title: 'Pacifico', body: 'Quicksand', script: 'Dancing Script', box: 'soft', plate: 'circle', stickers: '💕 💌 🌹 💍' }),
  comic: T({ bg: '#FFD93B', back: 'halftone', a: '#5CC4F2', b: '#FF7A6B', c: '#FFE066', ink: '#1C1B2E', line: '#55536B', mark: '#E8323C', title: 'Bangers', body: 'Comic Neue', script: 'Bangers', box: 'pop', plate: 'label', head: 'bubble', stickers: '🔥 ⚡ 🚀 😎' }),
  bauhaus: T({ bg: '#F4EBDC', back: 'shapes', card: '#FFFBF3', a: '#F2B632', b: '#5B8FD0', c: '#EE7A5F', ink: '#1D1D22', line: '#6F6A63', mark: '#D5372B', title: 'Bowlby One', small: 0.86, body: 'Work Sans', script: 'Bowlby One', box: 'block', plate: 'label', head: 'block', stickers: '🎨 📐 🖌️ 💡' }),
  delft: T({ bg: '#F7FAFF', back: 'tiles', card: '#FFFFFF', a: '#C9DAF3', b: '#DDE8F8', c: '#B5CBEC', ink: '#17305F', line: '#7E99C8', mark: '#2A56A8', title: 'Yeseva One', body: 'Lora', script: 'Yeseva One', box: 'tile', plate: 'arch', stickers: '💙 🕊️ 🐚 🪻' }),
  terrazzo: T({ bg: '#FBF5EF', back: 'terrazzo', a: '#F3C6B4', b: '#BFD8CB', c: '#F4DDA6', ink: '#3E3A44', line: '#A79C97', mark: '#D77A61', title: 'Poiret One', body: 'Raleway', script: 'Kaushan Script', box: 'soft', plate: 'circle', stickers: '🌷 🍑 🪴 🤍' }),
  blueprint: T({ dark: true, bg: '#123A6B', back: 'blueprint', card: '#153F73', a: '#235791', b: '#2D659F', c: '#1D4E86', ink: '#F1F8FF', line: '#A9CDF0', mark: '#FFD166', title: 'Share Tech Mono', body: 'Share Tech Mono', script: 'Share Tech Mono', box: 'corner', plate: 'label', head: 'left', stickers: '📐 🔨 💡 🧱' }),
  tropic: T({ bg: '#FFF3E2', back: 'tropic', a: '#7FC8A9', b: '#5FB3A1', c: '#FF9F80', ink: '#17463F', line: '#7FAF9F', mark: '#F0644B', title: 'Kaushan Script', body: 'Raleway', script: 'Kaushan Script', box: 'pill', plate: 'arch', stickers: '🌺 🍍 🦜 🥥' }),
  winter: T({ bg: '#E8F3FB', back: 'snow', a: '#F2B8B5', b: '#A9CFEA', c: '#BFDCC4', ink: '#1F3B57', line: '#8FAEC6', mark: '#C8373F', title: 'Mountains of Christmas', heavy: 700, body: 'Sniglet', script: 'Mountains of Christmas', box: 'scallop', plate: 'circle', stickers: '⛄ 🎄 🧦 🎁' }),
  spooky: T({ dark: true, bg: '#2B1746', back: 'spooky', card: '#23133A', a: '#4A2A6E', b: '#5B2E63', c: '#6B3A1E', ink: '#FFF1DC', line: '#C49BE8', mark: '#FF8A2B', title: 'Creepster', body: 'Karla', script: 'Creepster', box: 'glow', plate: 'none', stickers: '🎃 👻 🦇 🕯️' }),
  news: T({ bg: '#EFE8D8', back: 'news', card: '#FAF6EA', a: '#E2D9C3', b: '#D9CFB8', c: '#ECE4D0', ink: '#221F1A', line: '#6F675A', mark: '#A3281E', title: 'UnifrakturCook', heavy: 700, body: 'Old Standard TT', script: 'Old Standard TT', box: 'column', plate: 'label', head: 'mast', stickers: '📰 🖋️ ☕ 👓' }),
  poly: T({ bg: '#F4F0FA', back: 'poly', a: '#A5D8DD', b: '#F7C6A3', c: '#C9B6E4', ink: '#33364F', line: '#8F93AF', mark: '#E0607E', title: 'Caveat Brush', body: 'Karla', script: 'Caveat Brush', box: 'tab', plate: 'label', head: 'left', stickers: '🦊 🐘 🦢 🐳' }),
  henna: T({ bg: '#6B1F2A', dark: true, back: 'henna', card: '#732733', a: '#8D3A45', b: '#9A4A3B', c: '#83323F', ink: '#FFF2DC', line: '#E7B877', mark: '#F6C05E', foil: true, title: 'Berkshire Swash', body: 'Philosopher', script: 'Berkshire Swash', box: 'deco', plate: 'circle', stickers: '🤲 🌙 🕌 🌺' }),
  aurora: T({ dark: true, bg: '#0D2444', back: 'aurora', card: '#0F2747', a: '#2BA98B', b: '#5C6BD6', c: '#B455B8', ink: '#EDFBFF', line: '#9FD8DF', mark: '#7CF5C4', title: 'Audiowide', small: 0.84, body: 'Exo 2', script: 'Audiowide', box: 'glass', plate: 'circle', stickers: '🔭 🪐 💫 🛸' }),
  minimal: T({ bg: '#FFFFFF', back: 'paper', a: '#EDE7E1', b: '#E3E8E4', c: '#F1E4DF', ink: '#26262A', line: '#B4AEA8', mark: '#8A6F5C', title: 'Italiana', body: 'Raleway', script: 'Italiana', box: 'column', plate: 'arch', stickers: '🤍 🪴 ☕ 🕯️' }),
  crayon: T({ bg: '#FFFDF6', back: 'crayon', a: '#FFD0C2', b: '#C5E6F7', c: '#D4EDB8', ink: '#3B3A5A', line: '#8F8DB0', mark: '#EF5D4C', title: 'Bubblegum Sans', body: 'Sniglet', script: 'Bubblegum Sans', box: 'crayon', plate: 'none', stickers: '🖍️ 🦕 ☀️ 🐸' }),
  cabin: T({ bg: '#B5804F', back: 'wood', card: '#FFF8E8', a: '#C48F5C', b: '#A97444', c: '#DDB07A', ink: '#3A2615', line: '#A07A52', mark: '#2F7A54', title: 'Cabin Sketch', heavy: 700, body: 'Patrick Hand', script: 'Cabin Sketch', box: 'ticket', plate: 'label', head: 'banner', stickers: '🏕️ 🔥 🌲 🪵' }),
  stitch: T({ bg: '#FBF6EC', back: 'stitch', a: '#F6C7C0', b: '#8FBF9A', c: '#F4DCA2', ink: '#4B3240', line: '#B89A9A', mark: '#CF4A5E', title: 'Emilys Candy', body: 'Karla', script: 'Emilys Candy', box: 'stitch', plate: 'circle', stickers: '🧵 🪡 🌷 🏡' }),
};

// ── The page ─────────────────────────────────────────────────────────────
export class Page extends Sheet {
  constructor(theme) {
    const t = THEMES[theme];
    if (!t) throw new Error(`no theme ${theme}`);
    super({ font: t.body, bg: t.card, ink: t.ink, line: t.line, mark: t.mark });
    Object.assign(this, { t, used: new Set(), turn: 0, C: [t.a, t.b, t.c], look: t.stickers.split(' ') });
    this.raw('<defs><linearGradient id="foil" x2="1" y2="1"><stop stop-color="#8C6420"/><stop offset=".22" stop-color="#E9C878"/><stop offset=".42" stop-color="#B8862B"/><stop offset=".6" stop-color="#FBE7AE"/><stop offset=".8" stop-color="#B07A22"/><stop offset="1" stop-color="#E6C16C"/></linearGradient><filter id="shade" x="-20%" y="-20%" width="140%" height="150%"><feDropShadow dx="0" dy="5" stdDeviation="7" flood-opacity=".22"/></filter><filter id="shine" x="-30%" y="-60%" width="160%" height="220%"><feGaussianBlur stdDeviation="6" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter></defs>');
  }
  bg(s) { this.raw(`<g class="bg">${s}</g>`); }
  id(label) { const base = slug(label) || 'item'; let id = base; for (let n = 2; this.used.has(id); n++) id = `${base}-${n}`; this.used.add(id); return id; }
  say(x, y, s, size, { max, font = this.t.body, weight, fill: ink = this.ink, at = 'start', gap = 0, italic, turn, glow, hint } = {}) {
    const w = weight ?? (font === this.t.body ? this.t.bodyWeight ?? (font === 'Cormorant Garamond' || font === 'Quicksand' ? 500 : 400) : font === this.t.title ? this.t.heavy ?? 400 : font === 'Dancing Script' || font === 'Amatic SC' ? 700 : font === 'Caveat' ? 600 : 400);
    this.raw(`<text x="${x}" y="${y}" font-family="'${font}'" font-size="${size}" font-weight="${w}" fill="${ink}" text-anchor="${at}" letter-spacing="${gap}"${italic ? ' font-style="italic"' : ''}${max ? ` data-fit="${max}"` : ''}${ink.startsWith('url') ? ' data-color="#C9973A"' : ''}${turn ? ` transform="rotate(${turn} ${x} ${y})"` : ''}${glow ? ' filter="url(#shine)"' : ''}${hint ? ' data-hint="1"' : ''}>${esc(s)}</text>`);
  }
  emo(c, x, y, s, look) { this.raw(emoji(c, x, y, s, look)); }
  get bold() { return { Oswald: 600, 'Josefin Sans': 600, Quicksand: 700, Comfortaa: 700, 'Cormorant Garamond': 700, 'Baloo 2': 700, Fredoka: 600, Orbitron: 700, Nunito: 700, Poppins: 600, 'Comic Neue': 700, 'Work Sans': 600, Lora: 700, Raleway: 700, 'Old Standard TT': 700, Karla: 700, Philosopher: 700, 'Exo 2': 700 }[this.t.body] ?? 400; }
  // A written line resting on a rule at y, in a row g high.
  rowLine(id, label, x, y, w, g, type = 'text') { this.rule(x, y, x + w, y, 1.6); this.field(type, id, label, x, y - Math.min(g - 4, 42), w, Math.min(g - 5, 41)); }
  // An emoji that is grey until it is tapped.
  tap(type, id, label, c, x, y, s, extra = {}) { this.emo(c, x, y, s, { dim: true }); this.field(type, id, label, x, y, s, s, { ...extra, emoji: code(c) }); }
  backdrop(inset = 38, bottom = inset) {
    const { t } = this;
    this.bg(BACK[t.back](t) + (inset ? `<rect x="${inset}" y="${inset}" width="${W - 2 * inset}" height="${H - inset - bottom}" rx="${t.foil ? 4 : 26}" fill="${t.card}" opacity="${t.dark ? 0.94 : 0.965}"/>${t.foil ? `<rect x="${inset + 9}" y="${inset + 9}" width="${W - 2 * inset - 18}" height="${H - inset - bottom - 18}" fill="none" stroke="url(#foil)" stroke-width="3"/>` : ''}` : ''));
  }

  // Title, small line and date; returns where the sections may start.
  // tag is a small label people can change, such as Day 1.
  header({ title, sub, date = 'Date', days, icon, tag, stickers }) {
    const { t } = this, look = stickers?.split(' ') ?? this.look, k = t.small ?? 1, x1 = 68, x2 = W - 68, foil = t.foil ? 'url(#foil)' : this.ink, one = icon ?? look[0];
    const script = ['Great Vibes', 'Sacramento', 'Dancing Script', 'Amatic SC', 'Shadows Into Light', 'Satisfy', 'Marck Script'].includes(t.title) ? 1.22 : 1;
    let y = 130;
    if (t.head === 'banner') {
      this.bg(`<path d="M${x1 - 14} 70H${x2 + 14}L${x2 - 12} 113L${x2 + 14} 156H${x1 - 14}L${x1 + 12} 113Z" fill="${t.dark ? t.a : t.mark}" stroke="${t.dark ? t.line : 'none'}" stroke-width="3"/>`);
      this.emo(one, 104, 74, 78); this.emo(look[1], 818, 74, 78);
      this.say(500, 113 + 22 * k, title, 62 * k, { font: t.title, at: 'middle', max: 610, fill: t.dark ? this.ink : '#FFF9EC' });
      y = 172;
    } else if (t.head === 'mast') { // a newspaper's front page
      for (const [ry, sw] of [[62, 7], [72, 2], [154, 2]]) this.rule(x1 - 6, ry, x2 + 6, ry, sw, this.ink);
      this.emo(one, x1 + 2, 82, 62); this.emo(look[1], x2 - 64, 82, 62);
      this.say(500, 136, title, 70, { font: t.title, weight: t.heavy, at: 'middle', max: 690 });
      y = 158;
    } else if (t.head === 'block') {
      this.bg(`<rect x="${x1 - 8}" y="62" width="100" height="100" fill="${t.a}"/><path d="M${x1 + 92} 62h100a100 100 0 0 1 -100 100Z" fill="${t.b}"/><path d="M${x2 + 8} 162h-90a90 90 0 0 1 90 -90Z" fill="${t.mark}"/>`);
      this.emo(one, x1 + 6, 76, 72); this.say(268, 126, title, 62 * k, { font: t.title, max: 570 });
      y = 134;
    } else if (t.head === 'bubble') {
      this.bg(`<path d="M${x1 + 90} 66H${x2 - 20}q26 0 26 26v44q0 26 -26 26H${x1 + 128}L${x1 + 62} 186L${x1 + 94} 158q-20 -4 -20 -24V92q0 -26 26 -26Z" fill="#fff" stroke="${this.ink}" stroke-width="5" stroke-linejoin="round"/>`);
      this.emo(one, x1 - 12, 84, 84); this.say((x1 + 80 + x2) / 2, 137, title, 64, { font: t.title, at: 'middle', max: 700, gap: 2, fill: t.mark });
      y = 164;
    } else if (t.head === 'left') {
      this.emo(one, x1, 64, 92);
      this.say(178, 128, title, 70 * k, { font: t.title, weight: t.heavy, max: 740 });
      y = 142;
    } else {
      this.emo(one, x1 + 4, 62, 84); this.emo(look[1], x2 - 88, 62, 84);
      this.say(500, 132, title, 72 * k * script, { font: t.title, at: 'middle', max: 640, fill: foil, italic: t.italic, glow: t.body === 'Orbitron' && t.back === 'neon' });
      y = 146;
    }
    if (['Pacifico', 'Satisfy', 'Great Vibes', 'Dancing Script', 'Sacramento', 'Lobster', 'Kaushan Script', 'Berkshire Swash', 'Mountains of Christmas'].includes(t.title)) y += 13;
    if (sub) { this.say(t.head === 'left' ? 178 : t.head === 'block' ? 268 : 500, y + 26, sub, 25 * (t.body === 'Orbitron' ? 0.78 : 1), { at: ['left', 'block'].includes(t.head) ? 'start' : 'middle', max: 720, font: t.body, italic: t.body === 'Cormorant Garamond' }); y += 34; }
    if (date) {
      const lx = x1 + 6, w = days ? 330 : 400;
      this.say(lx, y + 42, date, 25, { weight: this.bold, max: 120 }); this.rowLine(this.id(date), date, lx + 128, y + 48, w, 46, 'date');
      if (days) DAYS.forEach((d, i) => { const s = 46, x = x2 - 7 * 54 + i * 54 + 4; this.raw(`<circle cx="${x + s / 2}" cy="${y + 30}" r="${s / 2}" fill="${this.C[i % 3]}" stroke="${this.line}" stroke-width="1.600"/>`); this.say(x + s / 2, y + 38, d[0], 21, { at: 'middle', weight: this.bold }); this.field('pick', `weekday-${i + 1}`, d, x, y + 30 - s / 2, s, s, { group: 'weekday', value: i + 1 }); });
      else if (tag) { this.bg(`<rect x="${x2 - 208}" y="${y + 6}" width="204" height="48" rx="24" fill="${t.a}" stroke="${this.line}" stroke-width="1.600"/>`); this.emo(look[2], x2 - 200, y + 10, 40); this.field('text', 'tag', 'Page name', x2 - 154, y + 9, 140, 42); (this.values ??= {}).tag = tag; } else { const [p, q] = [look[2], look[3]]; if (q) { this.emo(p, x2 - 130, y + 2, 54); this.emo(q, x2 - 62, y + 2, 54); } }
      y += 60;
    }
    return y + 12;
  }

  // The box around a section; returns the room inside it.
  frame(x, y, w, h, title, c) {
    const { t } = this, i = this.turn++, tint = this.C[i % 3], deep = this.mark, size = Math.min(27, 27 * (t.body === 'Orbitron' ? 0.74 : ['Cormorant Garamond', 'Patrick Hand'].includes(t.body) ? 1.14 : 1));
    const shape = (s) => this.bg(s);
    const head = (tx, ty, { at = 'start', max = w - 40, ink = this.ink, font = t.body, k = 1 } = {}) => {
      if (!title) return;
      const s = size * k, room = max - (c ? 46 : 0);
      if (c) this.emo(c, at === 'middle' ? tx + w / 2 - 60 : w + x - 54, ty - 31, 38);
      this.say(tx, ty, title, s, { at, max: Math.max(60, room), fill: ink, font, weight: font === t.body ? this.bold : undefined });
    };
    const top = title ? 52 : 14, pad = 16;
    switch (t.box) {
      case 'deco': shape(`<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${t.dark ? t.a : t.card}" fill-opacity="${t.dark ? 0.55 : 1}" stroke="url(#foil)" stroke-width="2.600"/><rect x="${x + 6}" y="${y + 6}" width="${w - 12}" height="${h - 12}" fill="none" stroke="${this.line}" stroke-width="1"/>`); head(x + 22, y + 40); return [x + 20, y + top, w - 40, h - top - 16];
      case 'glow': shape(`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="18" fill="${tint}" fill-opacity=".5" stroke="${i % 2 ? this.line : deep}" stroke-width="2.400" filter="url(#shine)"/>`); head(x + 20, y + 38, { ink: i % 2 ? this.line : deep }); break;
      case 'pill': shape(`<rect x="${x}" y="${y + (title ? 20 : 0)}" width="${w}" height="${h - (title ? 20 : 0)}" rx="22" fill="${t.dark ? t.a : '#fff'}" fill-opacity=".8" stroke="${tint}" stroke-width="4"/>${title ? `<rect x="${x + 14}" y="${y}" width="${w - 28}" height="44" rx="22" fill="${tint}"/>` : ''}`); head(x + 34, y + 31, { max: w - 74 }); return [x + pad, y + (title ? 56 : 14), w - 2 * pad, h - (title ? 70 : 26)];
      case 'under': if (title) shape(`<path d="M${x + 4} ${y + 48}q${w / 8} -9 ${w / 4} 0t${w / 4} 0t${w / 4} 0t${w / 4 - 8} 0" fill="none" stroke="${t.dark ? t.mark : tint}" stroke-width="6" stroke-linecap="round"/>`); head(x + 6, y + 36, { font: t.dark ? t.body : t.title, k: t.dark ? 1 : 1.12 }); return [x + 6, y + (title ? 62 : 8), w - 12, h - (title ? 68 : 12)];
      case 'pop': shape(`<rect x="${x + 7}" y="${y + 7}" width="${w - 7}" height="${h - 7}" rx="${t.back === 'pixel' ? 0 : 18}" fill="${t.dark ? this.line : this.ink}"/><rect x="${x}" y="${y}" width="${w - 7}" height="${h - 7}" rx="${t.back === 'pixel' ? 0 : 18}" fill="${t.dark ? t.card : '#FFFDF8'}" stroke="${t.dark ? this.line : this.ink}" stroke-width="3.500"/>${title ? `<path d="M${x + 2} ${y + 46}H${x + w - 9}V${y + 20}q0 -18 -18 -18H${x + 20}q-18 0 -18 18Z" fill="${tint}"/><path d="M${x} ${y + 46}H${x + w - 7}" stroke="${t.dark ? this.line : this.ink}" stroke-width="3"/>` : ''}`); head(x + 20, y + 34, { max: w - 50 }); return [x + pad, y + (title ? 58 : 14), w - 2 * pad - 7, h - (title ? 76 : 32)];
      case 'tape': shape(`<rect x="${x}" y="${y + 12}" width="${w}" height="${h - 12}" fill="${i % 2 ? '#FFFDF5' : tint}" fill-opacity="${i % 2 ? 1 : 0.42}" filter="url(#shade)"/>${title ? `<path transform="rotate(${i % 2 ? -1.4 : 1.2} ${x + w / 2} ${y + 24})" d="M${x + 12} ${y + 4}l6 7l-6 7l6 7l-6 7l6 7l-6 6H${x + w - 12}l-6 -6l6 -7l-6 -7l6 -7l-6 -7l6 -7Z" fill="${this.C[(i + 1) % 3]}" opacity=".9"/>` : ''}`); head(x + 32, y + 34, { max: w - 74 }); return [x + pad, y + (title ? 60 : 24), w - 2 * pad, h - (title ? 72 : 34)];
      case 'ticket': shape(`<path d="M${x} ${y}H${x + w}V${y + 34}a12 12 0 0 0 0 24V${y + h}H${x}V${y + 58}a12 12 0 0 0 0 -24Z" fill="${tint}" fill-opacity=".36" stroke="${this.line}" stroke-width="2"/>${title ? `<path d="M${x + 18} ${y + 46}H${x + w - 18}" stroke="${this.line}" stroke-width="2" stroke-dasharray="7 6"/>` : ''}`); head(x + 24, y + 36, { max: w - 50 }); return [x + 20, y + (title ? 60 : 14), w - 40, h - (title ? 74 : 26)];
      case 'marker': shape(`${title ? `<path d="M${x + 2} ${y + 14}L${x + Math.min(w - 60, 60 + title.length * 14)} ${y + 8}L${x + Math.min(w - 56, 66 + title.length * 14)} ${y + 40}L${x + 6} ${y + 46}Z" fill="${tint}"/>` : ''}<rect x="${x}" y="${y + (title ? 52 : 2)}" width="${w}" height="${h - (title ? 54 : 4)}" rx="8" fill="#fff" stroke="${this.line}" stroke-width="2.200"/>`); head(x + 14, y + 37, { font: t.title, k: 1.12 }); return [x + 14, y + (title ? 60 : 12), w - 28, h - (title ? 72 : 24)];
      case 'scallop': { const n = Math.max(3, Math.round(w / 42)), s = w / n; shape(`<rect x="${x}" y="${y + 14}" width="${w}" height="${h - 14}" rx="16" fill="${t.dark ? t.a : '#fff'}" stroke="${tint}" stroke-width="3.500"/>${title ? `<path d="M${x} ${y + 12}q0 -12 12 -12H${x + w - 12}q12 0 12 12V${y + 34}${range(n).map(() => `a${s / 2} 13 0 0 1 ${-s} 0`).join('')}Z" fill="${tint}"/>` : ''}`); head(x + 20, y + 33, { max: w - 44 }); return [x + pad, y + (title ? 60 : 24), w - 2 * pad, h - (title ? 72 : 36)]; }
      case 'tab': shape(`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="6" fill="${t.dark ? t.c : '#fff'}" stroke="${t.dark ? t.b : this.line}" stroke-width="2"/>${title ? `<path d="M${x} ${y + 6}q0 -6 6 -6H${x + w - 6}q6 0 6 6V${y + 44}H${x}Z" fill="${t.dark ? t.b : tint}"/><rect x="${x}" y="${y}" width="10" height="44" fill="${deep}"/>` : ''}`); head(x + 26, y + 32, { max: w - 50 }); return [x + pad, y + (title ? 54 : 14), w - 2 * pad, h - (title ? 66 : 26)];
      case 'block': shape(`<rect x="${x + 2}" y="${y + 2}" width="${w - 4}" height="${h - 4}" fill="#fff" stroke="${this.ink}" stroke-width="4"/>${title ? `<rect x="${x + 2}" y="${y + 2}" width="${w - 4}" height="46" fill="${tint}" stroke="${this.ink}" stroke-width="4"/>` : ''}`); head(x + 20, y + 34, { max: w - 44 }); return [x + pad, y + (title ? 58 : 14), w - 2 * pad, h - (title ? 72 : 26)];
      case 'tile': shape(`<rect x="${x + 1}" y="${y + 1}" width="${w - 2}" height="${h - 2}" rx="4" fill="#fff" stroke="${deep}" stroke-width="3"/><rect x="${x + 7}" y="${y + 7}" width="${w - 14}" height="${h - 14}" fill="none" stroke="${this.line}" stroke-width="1.400"/>${[[x + 7, y + 7, 0], [x + w - 7, y + 7, 90], [x + w - 7, y + h - 7, 180], [x + 7, y + h - 7, 270]].map(([a, b, r]) => `<path transform="translate(${a} ${b}) rotate(${r})" d="M0 0H26A26 26 0 0 1 0 26Z" fill="${tint}"/>`).join('')}`); head(x + (c ? 38 : w / 2), y + 41, { at: c ? 'start' : 'middle', max: w - 84, ink: deep }); return [x + 20, y + (title ? 56 : 18), w - 40, h - (title ? 74 : 36)];
      case 'corner': shape(`<rect x="${x + 4}" y="${y + 4}" width="${w - 8}" height="${h - 8}" fill="${t.a}" fill-opacity=".35" stroke="${this.line}" stroke-width="1.400" stroke-dasharray="8 6"/><path d="M${x} ${y + 26}V${y}H${x + 26}M${x + w - 26} ${y}H${x + w}V${y + 26}M${x + w} ${y + h - 26}V${y + h}H${x + w - 26}M${x + 26} ${y + h}H${x}V${y + h - 26}" fill="none" stroke="${deep}" stroke-width="4"/>`); head(x + 20, y + 38, { ink: deep }); break;
      case 'column': shape(`<path d="M${x} ${y + 2}H${x + w}" stroke="${this.ink}" stroke-width="${t.head === 'mast' ? 5 : 1.6}"/>${t.head === 'mast' ? `<path d="M${x} ${y + 9}H${x + w}" stroke="${this.ink}" stroke-width="1.400"/>` : `<rect x="${x}" y="${y + 3}" width="${w}" height="${h - 3}" fill="${tint}" fill-opacity=".3"/>`}`); head(x + (t.head === 'mast' ? 2 : 14), y + 42, { font: t.head === 'mast' ? t.body : t.title, k: 1.12, max: w - (c ? 72 : 20) }); return [x + (t.head === 'mast' ? 2 : 14), y + (title ? 56 : 14), w - (t.head === 'mast' ? 4 : 28), h - (title ? 66 : 24)];
      case 'glass': shape(`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="26" fill="${tint}" fill-opacity=".22" stroke="#fff" stroke-opacity=".38" stroke-width="2"/><path d="M${x + 26} ${y + 1}H${x + w - 26}" stroke="#fff" stroke-opacity=".8" stroke-width="2.500" stroke-linecap="round"/>`); head(x + 24, y + 39, { ink: deep }); return [x + 20, y + top, w - 40, h - top - 18];
      case 'stitch': shape(`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="18" fill="${tint}" fill-opacity=".38"/><rect x="${x + 7}" y="${y + 7}" width="${w - 14}" height="${h - 14}" rx="13" fill="none" stroke="${deep}" stroke-width="2.600" stroke-dasharray="11 7" stroke-linecap="round"/>`); head(x + 24, y + 42, { max: w - 54 }); return [x + 22, y + (title ? 58 : 18), w - 44, h - (title ? 76 : 36)];
      case 'crayon': shape(`<path d="M${x + 14} ${y + 6}Q${x + w / 2} ${y - 5} ${x + w - 12} ${y + 5}Q${x + w + 5} ${y + h / 2} ${x + w - 7} ${y + h - 9}Q${x + w / 2} ${y + h + 4} ${x + 9} ${y + h - 6}Q${x - 4} ${y + h / 2} ${x + 14} ${y + 6}Z" fill="${tint}" fill-opacity=".33" stroke="${['#F2605D', '#4AA8DE', '#79C267', '#F79A3E', '#9A73C9'][i % 5]}" stroke-width="6" stroke-linejoin="round"/>`); head(x + 24, y + 42, { font: t.title, k: 1.12, max: w - 54 }); return [x + 20, y + top + 4, w - 40, h - top - 22];
      default: shape(`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="22" fill="${tint}" fill-opacity=".34"/>`); head(x + 20, y + 38, { font: ['Great Vibes', 'Marck Script'].includes(t.title) ? t.title : t.body, k: t.title === 'Great Vibes' ? 1.3 : 1.05 });
    }
    return [x + pad, y + top, w - 2 * pad, h - top - 14];
  }

  // rows: [[height share, [width share, kind, title, options], …], …]
  fill(rows, top, bottom = H - 62, x1 = 62, x2 = W - 62) {
    const gap = 16, total = rows.reduce((n, [h]) => n + h, 0), room = bottom - top - gap * (rows.length - 1);
    let y = top;
    for (const [h, ...cells] of rows) {
      const high = room * h / total, wide = x2 - x1 - gap * (cells.length - 1), sum = cells.reduce((n, [w]) => n + w, 0);
      let x = x1;
      for (const [w, kind, title, o = {}] of cells) {
        const cw = wide * w / sum;
        if (!KIND[kind]) throw new Error(`no section ${kind}`);
        const inner = o.bare || (kind === 'quote' && !title) ? [x, y, cw, high] : this.frame(x, y, cw, high, title, o.icon);
        if (inner[3] < 28) throw new Error(`${title}: no room (${Math.round(inner[3])})`);
        KIND[kind](this, title || kind, inner.map((v) => Math.round(v * 10) / 10), o);
        x += cw + gap;
      }
      y += high + gap;
    }
  }
}

// ── What goes in a box ───────────────────────────────────────────────────
export const RAINBOW = ['#F58A8A', '#FFB469', '#FFDA5C', '#A3DB82', '#76CCE0', '#93A9F2', '#CBA1EA', '#F795C3'];
// Shapes to colour in by tapping, drawn in a box of 100.
const SHAPE = {
  circle: 'M50 3A47 47 0 0 1 50 97A47 47 0 0 1 50 3Z', square: 'M4 4H96V96H4Z', gem: 'M22 8H78L97 38L50 95L3 38Z', house: 'M50 5L97 46H85V95H15V46H3Z',
  heart: 'M50 92C8 62 0 40 10 22C22 2 44 8 50 26C56 8 78 2 90 22C100 40 92 62 50 92Z', drop: 'M50 3C72 34 87 50 87 66A37 32 0 0 1 13 66C13 50 28 34 50 3Z',
  leaf: 'M8 92C-2 36 36 4 94 6C96 64 64 102 8 92Z', cloud: 'M24 82A22 22 0 0 1 20 40A30 28 0 0 1 74 32A25 25 0 0 1 78 82Z',
  star: `M${range(10).map((i) => { const a = (i - 1) * Math.PI / 5 - Math.PI / 2, r = i % 2 ? 48 : 23; return `${(50 + r * Math.cos(a)).toFixed(1)} ${(53 + r * Math.sin(a)).toFixed(1)}`; }).join('L')}Z`,
  flower: `${range(6).map((i) => { const p = (k) => { const a = k * Math.PI / 3; return `${(50 + 31 * Math.cos(a)).toFixed(1)} ${(50 + 31 * Math.sin(a)).toFixed(1)}`; }; return `${i === 1 ? `M${p(0)}` : ''}A17 17 0 0 1 ${p(i)}`; }).join('')}Z`,
  butterfly: 'M50 30C40 4 4 2 5 32C8 52 24 56 34 54C16 62 18 94 34 94C46 94 50 74 50 64C50 74 54 94 66 94C82 94 84 62 66 54C76 56 92 52 95 32C96 2 60 4 50 30Z',
  fish: 'M4 50C26 12 64 12 76 42L97 20V80L76 58C64 88 26 88 4 50Z', balloon: 'M50 4C88 4 96 56 58 86L66 97H34L42 86C4 56 12 4 50 4Z', bulb: 'M50 3C92 3 96 48 70 68V92H30V68C4 48 8 3 50 3Z',
};
const small = (s) => (s.t.body === 'Orbitron' ? 0.74 : s.t.body === 'Cormorant Garamond' ? 1.18 : s.t.body === 'Share Tech Mono' ? 0.94 : 1);
const fitN = (h, g, n) => n ?? Math.max(1, Math.round(h / g));
export const FACES = [['😄', 'Great'], ['🙂', 'Good'], ['😐', 'Okay'], ['😔', 'Low'], ['😭', 'Awful']];
const KIND = {
  lines(s, t, [x, y, w, h], { n: k, gap = 46 }) { const n = fitN(h, gap, k), g = h / n; for (const i of range(n)) s.rule(x, y + i * g - 2, x + w, y + i * g - 2, 1.6); s.field('area', s.id(t), t, x, y - 2, w, h, { lineHeight: g / H }); },
  box(s, t, [x, y, w, h]) { s.field('area', s.id(t), t, x, y, w, h); },
  // A checklist; items are written in from the start and can be changed.
  todo(s, t, [x, y, w, h], { n: k, cols = 1, items, icon2, round }) {
    const n = items ? Math.ceil(items.length / cols) : fitN(h, 50, k), g = h / n, size = Math.min(34, g * 0.72), cw = (w - (cols - 1) * 22) / cols;
    for (let i = 0; i < n * cols; i++) {
      if (items && i >= items.length) break;
      const cx = x + (i % n === i ? 0 : Math.floor(i / n)) * (cw + 22), cy = y + (i % n + 1) * g - 4, id = s.id(`${t} ${i + 1}`), mid = cy - g / 2 + 2 - size / 2;
      if (icon2) s.tap('tick', `${id}-done`, `${t} ${i + 1} done`, icon2, cx, mid, size); else s.tick(`${id}-done`, `${t} ${i + 1} done`, cx + 1, mid, size, { round });
      s.rowLine(id, `${t} ${i + 1}`, cx + size + 12, cy, cw - size - 12, g);
      if (items) (s.values ??= {})[id] = items[i];
    }
  },
  num(s, t, [x, y, w, h], { n: k, icons }) { const n = icons?.length ?? fitN(h, 52, k), g = h / n; for (const i of range(n)) { const cy = y + i * g - 4, z = Math.min(36, g * 0.74), id = s.id(`${t} ${i}`); if (icons) s.emo(icons[i - 1], x, cy - g / 2 - z / 2 + 2, z); else { s.raw(`<circle class="bg" cx="${x + z / 2}" cy="${cy - g / 2 + 2}" r="${z / 2}" fill="${s.C[i % 3]}"/>`); s.say(x + z / 2, cy - g / 2 + 2 + z * 0.24, i, z * 0.62 * small(s), { at: 'middle', weight: s.bold }); } s.rowLine(id, `${t} ${i}`, x + z + 12, cy, w - z - 12, g); } },
  // One question or label per line, with room to answer.
  ask(s, t, [x, y, w, h], { q, side }) {
    const g = h / q.length;
    q.forEach((a, i) => {
      const [c, label] = Array.isArray(a) ? a : [null, a], cy = y + i * g, id = s.id(label), ix = c ? 42 : 0, size = 23 * small(s);
      if (side) { if (c) s.emo(c, x, cy + g / 2 - 17, 34); s.say(x + ix, cy + g / 2 + 9, label, size, { max: w * side - ix - 12, weight: s.bold }); s.rowLine(id, label, x + w * side, cy + g - 6, w * (1 - side), g); return; }
      if (c) s.emo(c, x, cy + 2, 34); s.say(x + ix, cy + 28, label, size, { max: w - ix, weight: s.bold });
      const top = 38, n = Math.max(1, Math.round((g - top - 6) / 44)), l = (g - top - 6) / n; for (const k of range(n)) s.rule(x, cy + top + k * l, x + w, cy + top + k * l, 1.6); s.field('area', id, label, x, cy + top, w, n * l, { lineHeight: l / H });
    });
  },
  hours(s, t, [x, y, w, h], { from = 6, to = 21, step = 1, cols = 1 }) {
    const all = []; for (let v = from; v <= to; v += step) all.push(v); const n = Math.ceil(all.length / cols), g = h / n, cw = (w - (cols - 1) * 22) / cols, tw = 104; s.values ??= {};
    all.forEach((v, i) => { const cx = x + Math.floor(i / n) * (cw + 22), cy = y + (i % n + 1) * g - 4, id = s.id(`${t} ${v}`), H12 = `${(Math.floor(v) + 11) % 12 + 1}:${v % 1 ? '30' : '00'} ${v % 24 < 12 ? 'AM' : 'PM'}`; s.bg(`<rect x="${cx}" y="${cy - g + 6}" width="${tw}" height="${g - 6}" rx="8" fill="${s.C[i % 3]}" opacity=".6"/>`); s.field('text', `${id}-time`, `${t}: time ${i + 1}`, cx + 2, cy - g + 7, tw - 4, g - 8); s.values[`${id}-time`] = H12; s.rowLine(id, `${t}: ${H12}`, cx + tw + 8, cy, cw - tw - 8, g); });
  },
  // cols: names, or [name, width]; a name that is only an emoji makes a column to tap.
  table(s, t, [x, y, w, h], { cols, n: k, rows }) {
    const C = cols.map((c) => (Array.isArray(c) ? c : [c, 1])), sum = C.reduce((n, [, v]) => n + v, 0), top = 40, n = rows?.length ?? fitN(h - top, 46, k), g = (h - top) / n; s.values ??= {};
    s.bg(`<rect x="${x}" y="${y}" width="${w}" height="${top - 4}" rx="8" fill="${s.C[(s.turn + 1) % 3]}" opacity=".8"/>`);
    let cx = x;
    C.forEach(([name, v], c) => {
      const cw = w * v / sum, only = /^\p{Extended_Pictographic}/u.test(name);
      if (only) s.emo(name, cx + cw / 2 - 16, y + 1, 32); else s.say(cx + cw / 2, y + 26, name, 21 * small(s), { at: 'middle', max: cw - 10, weight: s.bold });
      if (c) s.rule(cx, y + top, cx, y + h, 1.4);
      for (const r of range(n)) { const cy = y + top + (r - 1) * g, id = s.id(`${t} ${only ? 'done' : name} ${r}`), z = Math.min(36, g - 6, cw - 6); if (only) s.tap('tick', id, `${t} ${r}: done`, name, cx + (cw - z) / 2, cy + (g - z) / 2, z); else { s.field('text', id, `${name} ${r}`, cx + 3, cy + 3, cw - 6, g - 6); if (!c && rows) s.values[id] = rows[r - 1]; } }
      cx += cw;
    });
    for (const r of range(n)) s.rule(x, y + top + r * g, x + w, y + top + r * g, 1.4);
  },
  // Pick one emoji; labels can be retyped.
  mood(s, t, [x, y, w, h], { set = FACES, type = 'pick', rows = 1 }) {
    const group = s.id(t), per = Math.ceil(set.length / rows), rh = h / rows, label = Array.isArray(set[0]), z = Math.min(74, w / per - 8, rh - (label ? 30 : 4));
    set.forEach((a, i) => { const [c, name] = label ? a : [a, `${t} ${i + 1}`], cx = x + w / per * (i % per + 0.5), cy = y + Math.floor(i / per) * rh + (rh - z - (label ? 26 : 0)) / 2; s.tap(type, `${group}-${i + 1}`, name, c, cx - z / 2, cy, z, type === 'tick' ? {} : { group, value: i + 1 }); if (label) s.say(cx, cy + z + 22, name, 19 * small(s), { at: 'middle', max: w / per - 6 }); });
  },
  chips(s, t, b, o) { KIND.mood(s, t, b, { type: 'tick', ...o }); },
  // Fill up a row: water, stars, energy.
  rate(s, t, [x, y, w, h], { c = '⭐', n = 5, rows = 1 }) { const group = s.id(t), per = Math.ceil(n / rows), rh = h / rows, z = Math.min(66, w / per - 6, rh - 4); for (const i of range(n)) s.tap('rate', `${group}-${i}`, `${t} ${i}`, c, x + w / per * ((i - 1) % per + 0.5) - z / 2, y + Math.floor((i - 1) / per) * rh + (rh - z) / 2, z, { group, value: i }); },
  // Several things rated one under another.
  rates(s, t, [x, y, w, h], { items, c = '⭐', n = 5 }) { const g = h / items.length, lw = w * 0.42, z = Math.min(44, g - 6, (w - lw) / n - 4); items.forEach((a, r) => { const [e, name] = Array.isArray(a) ? a : [c, a], group = s.id(`${t} ${name}`); s.say(x, y + r * g + g / 2 + 8, name, 23 * small(s), { max: lw - 10, weight: s.bold }); for (const i of range(n)) s.tap('rate', `${group}-${i}`, `${name} ${i}`, e, x + lw + (w - lw) / n * (i - 0.5) - z / 2, y + r * g + (g - z) / 2, z, { group, value: i }); }); },
  // Habits down, days across.
  track(s, t, [x, y, w, h], { items, n: k, c = '⭐', days = DAYS }) {
    const n = items?.length ?? fitN(h - 34, 48, k), g = (h - 34) / n, lw = w * (days.length > 7 ? 0.2 : 0.4), cw = (w - lw) / days.length, z = Math.min(42, cw - 4, g - 6); s.values ??= {};
    days.forEach((d, i) => s.say(x + lw + cw * (i + 0.5), y + 22, d.slice(0, days.length > 7 ? 2 : 3), (days.length > 7 ? 15 : 20) * small(s), { at: 'middle', weight: s.bold, max: cw - 2 }));
    for (const r of range(n)) { const it = items?.[r - 1], e = Array.isArray(it) ? it[0] : c, cy = y + 34 + r * g - 4, id = s.id(`${t} ${r}`); s.rowLine(id, `${t} ${r}`, x, cy, lw - 12, g); if (it) s.values[id] = Array.isArray(it) ? it[1] : it; days.forEach((d, i) => s.tap('tick', `${id}-${i + 1}`, `${t} ${r}, ${d}`, e, x + lw + cw * (i + 0.5) - z / 2, cy - g / 2 + 2 - z / 2, z)); }
  },
  // Numbered days (or steps) to light up.
  month(s, t, [x, y, w, h], { n = 31, per, c = '⭐', every, prize }) {
    const p = per ?? Math.max(5, Math.round(Math.sqrt(n * w / h))), rh = h / Math.ceil(n / p), cw = w / p, z = Math.min(cw - 8, rh - 24, 74), group = s.id(t);
    for (const i of range(n)) { const cx = x + cw * ((i - 1) % p + 0.5), cy = y + Math.floor((i - 1) / p) * rh, win = every && i % every === 0; s.tap('tick', `${group}-${i}`, `${t} ${i}`, win ? prize : c, cx - z / 2, cy + (rh - z - 20) / 2, z); s.say(cx, cy + (rh - z - 20) / 2 + z + 17, i, 17 * small(s), { at: 'middle', weight: s.bold }); }
  },
  scale(s, t, [x, y, w, h], { n = 10, ends }) { const group = s.id(t), z = Math.min(56, w / n - 8, h - (ends ? 26 : 2)); for (const i of range(n)) { const cx = x + w / n * (i - 0.5), cy = y + (h - (ends ? 24 : 0)) / 2; s.raw(`<circle cx="${cx}" cy="${cy}" r="${z / 2}" fill="${s.C[i % 3]}" fill-opacity=".7" stroke="${s.line}" stroke-width="1.800"/>`); s.say(cx, cy + z * 0.17, i, z * 0.44, { at: 'middle', weight: s.bold }); s.field('pick', `${group}-${i}`, `${t} ${i}`, cx - z / 2, cy - z / 2, z, z, { group, value: i }); } if (ends) { s.say(x + 4, y + h - 2, ends[0], 19 * small(s), { max: w / 2 }); s.say(x + w - 4, y + h - 2, ends[1], 19 * small(s), { at: 'end', max: w / 2 }); } },
  // A frame for people's own picture.
  photo(s, t, [x, y, w, h], { c = '📷', say = 'Tap to add a picture' }) {
    const z = Math.min(90, h * 0.4, w * 0.4), text = h > 130 && w > 180;
    s.raw(`<g data-picture="1"><rect x="${x + 3}" y="${y + 3}" width="${w - 6}" height="${h - 6}" rx="10" fill="${s.t.dark ? s.t.a : '#FFFFFF'}" stroke="${s.line}" stroke-width="3" stroke-dasharray="11 8"/>${emoji(c, x + w / 2 - z / 2, y + h / 2 - z / 2 - (text ? 14 : 0), z)}</g>`);
    if (text) s.say(x + w / 2, y + h / 2 + z / 2 + 18, say, 21 * small(s), { at: 'middle', max: w - 30, hint: true });
  },
  quote(s, t, [x, y, w, h], { say, c }) {
    const all = say.split('\n'), size = Math.min(54, h / (all.length + 0.35) * 0.72) * (s.t.small ?? 1), g = h / all.length, foil = s.t.dark ? (s.t.foil ? 'url(#foil)' : s.mark) : s.t.foil ? '#8F6419' : s.ink, pad = c ? Math.min(70, h - 4) + 12 : 0;
    if (c) { const z = pad - 12; s.emo(c, x + 2, y + (h - z) / 2, z); s.emo(c, x + w - z - 2, y + (h - z) / 2, z); }
    all.forEach((l, i) => s.say(x + w / 2, y + g * (i + 0.5) + size * 0.32, l, size, { font: s.t.script, at: 'middle', max: w - 2 * pad - 10, fill: foil }));
  },
  week(s, t, [x, y, w, h], { days = DAYS, cols = 7 }) { const r = Math.ceil(days.length / cols), cw = (w - (cols - 1) * 10) / cols, rh = (h - (r - 1) * 10) / r; days.forEach((d, i) => { const cx = x + (i % cols) * (cw + 10), cy = y + Math.floor(i / cols) * (rh + 10); s.bg(`<rect x="${cx}" y="${cy}" width="${cw}" height="${rh}" rx="12" fill="${s.t.dark ? s.t.card : '#fff'}" stroke="${s.line}" stroke-width="1.600"/><path d="M${cx} ${cy + 34}V${cy + 12}q0 -12 12 -12H${cx + cw - 12}q12 0 12 12V${cy + 34}Z" fill="${s.C[i % 3]}"/>`); s.say(cx + cw / 2, cy + 25, d, 20 * small(s), { at: 'middle', weight: s.bold, max: cw - 8 }); s.field('area', s.id(`${t} ${d}`), `${t}: ${d}`, cx + 5, cy + 38, cw - 10, rh - 42); }); },
  // A pot that fills up from the bottom.
  jar(s, t, [x, y, w, h], { n = 10, step = 10, unit = '%', c = '🪙' }) { const g = h / n, jw = w * 0.62, group = s.id(t), z = Math.min(g - 4, 44); s.bg(`<rect x="${x}" y="${y - 4}" width="${jw}" height="${h + 6}" rx="26" fill="${s.t.dark ? s.t.card : '#fff'}" stroke="${s.line}" stroke-width="3"/>`); for (const i of range(n)) { const cy = y + h - i * g, k = Math.max(1, Math.floor((jw - 24) / (z + 8))); s.emo(c, x + jw / 2 - z / 2, cy + (g - z) / 2, z, { dim: true }); s.field('rate', `${group}-${i}`, `${t} ${i * step}${unit}`, x + jw / 2 - z / 2, cy + (g - z) / 2, z, z, { group, value: i, emoji: code(c) }); s.say(x + jw + 14, cy + g / 2 + 8, `${i * step}${unit}`, 21 * small(s), { weight: s.bold, max: w - jw - 16 }); if (i > 1) s.rule(x + 10, cy + g, x + jw - 10, cy + g, 1.2); } },
  // Thought bubbles around one idea.
  mind(s, t, [x, y, w, h], { mid = 'Main idea', n = 6 }) { const cx = x + w / 2, cy = y + h / 2, rx = w * 0.345, ry = h * 0.35, bw = w * 0.285, bh = h * 0.24; for (const i of range(n)) { const a = (i - 1) * 2 * Math.PI / n - Math.PI / 2 + (n === 6 ? Math.PI / 6 : 0), px = cx + rx * Math.cos(a), py = cy + ry * Math.sin(a) * 1.05; s.bg(`<path d="M${cx} ${cy}L${px} ${py}" stroke="${s.line}" stroke-width="4" stroke-dasharray="2 9" stroke-linecap="round"/><rect x="${px - bw / 2}" y="${py - bh / 2}" width="${bw}" height="${bh}" rx="${bh / 2.4}" fill="${s.t.dark ? s.t.a : '#fff'}" stroke="${s.t.dark ? s.line : s.C[i % 3]}" stroke-width="6"/>`); s.field('area', s.id(`${t} ${i}`), `${t} ${i}`, px - bw / 2 + 16, py - bh / 2 + 12, bw - 32, bh - 24); } s.bg(`<rect x="${cx - bw * 0.6}" y="${cy - bh * 0.42}" width="${bw * 1.2}" height="${bh * 0.84}" rx="${bh * 0.42}" fill="${s.C[0]}" stroke="${s.ink}" stroke-width="3"/>`); s.say(cx, cy - bh * 0.42 + 30, mid, 22 * small(s), { at: 'middle', weight: s.bold, max: bw }); s.field('area', s.id(mid), mid, cx - bw * 0.55, cy - bh * 0.42 + 36, bw * 1.1, bh * 0.84 - 46); },
  // Steps going up to a goal.
  climb(s, t, [x, y, w, h], { n = 5, c = '🏆' }) { const sw = w / n, up = (h - 110) / n; for (const i of range(n)) { const top = y + h - 74 - (i - 1) * up - 20, id = s.id(`${t} ${i}`); s.bg(`<rect x="${x + (i - 1) * sw}" y="${top}" width="${sw - 6}" height="${y + h - top}" rx="10" fill="${s.C[i % 3]}" fill-opacity=".55"${s.t.dark ? ` stroke="${s.line}" stroke-width="2.500"` : ''}/>`); s.say(x + (i - 0.5) * sw - 3, top + 28, `Step ${i}`, 21 * small(s), { at: 'middle', weight: s.bold, max: sw - 14 }); s.field('area', id, `${t} ${i}`, x + (i - 1) * sw + 5, top + 34, sw - 16, 54); } s.emo(c, x + w - sw / 2 - 40, y + h - 94 - (n - 1) * up - 84, 78); },
  // Shapes that take their colour when tapped; names puts words under them.
  colour(s, t, [x, y, w, h], { shape = 'heart', n = 30, per, names, tints = RAINBOW }) {
    const N = names?.length ?? n, p = per ?? Math.max(3, Math.round(Math.sqrt(N * w / h))), rh = h / Math.ceil(N / p), cw = w / p, lab = names ? 26 : 0, z = Math.min(cw - 8, rh - 8 - lab, 120), kinds = [shape].flat(), group = s.id(t);
    for (const i of range(N)) {
      const c = (i - 1) % p, r = Math.floor((i - 1) / p), X = x + cw * (c + 0.5) - z / 2, Y = y + r * rh + (rh - z - lab) / 2, k = kinds[(c + r) % kinds.length];
      s.raw(`<path transform="translate(${X} ${Y}) scale(${z / 100})" d="${SHAPE[k]}" fill="${s.t.dark ? s.t.card : '#fff'}" stroke="${s.t.dark ? s.line : s.ink}" stroke-width="${Math.min(4.5, 260 / z)}" stroke-linejoin="round"/>`);
      s.field('tick', `${group}-${i}`, names?.[i - 1] ?? `${t} ${i}`, X, Y, z, z, { group: `${group}-${k}`, tint: tints[(c + r) % tints.length] });
      if (names) s.say(x + cw * (c + 0.5), Y + z + 22, names[i - 1], 20 * small(s), { at: 'middle', max: cw - 8, weight: s.bold });
    }
  },
  // Spokes of a wheel, each filled from the middle out.
  wheel(s, t, [x, y, w, h], { items, n = 5 }) {
    const cx = x + w / 2, cy = y + h / 2, R = Math.min(w / 2 - 120, h / 2 - 30), r0 = R * 0.2, step = (R - r0) / n, z = Math.min(44, step * 0.7), at = (a, r) => [cx + r * Math.cos(a), cy + r * Math.sin(a)];
    s.bg(range(n).map((i) => `<circle cx="${cx}" cy="${cy}" r="${r0 + step * i}" fill="none" stroke="${s.line}" stroke-width="1.200" opacity=".6"/>`).join('') + items.map((_, i) => { const a = (i + 0.5) * 2 * Math.PI / items.length - Math.PI / 2, [p, q] = at(a, R); return `<path d="M${cx} ${cy}L${p} ${q}" stroke="${s.line}" stroke-width="1.400" opacity=".7"/>`; }).join(''));
    items.forEach((it, i) => {
      const [e, name] = Array.isArray(it) ? it : [null, it], a = i * 2 * Math.PI / items.length - Math.PI / 2, group = s.id(name);
      for (const k of range(n)) { const [p, q] = at(a, r0 + step * (k - 0.5)); s.raw(`<circle cx="${p}" cy="${q}" r="${z / 2}" fill="${s.t.dark ? s.t.card : '#fff'}" stroke="${s.line}" stroke-width="2"/>`); s.field('rate', `${group}-${k}`, `${name} ${k}`, p - z / 2, q - z / 2, z, z, { group, value: k, tint: RAINBOW[i % 8] }); }
      const side = Math.abs(Math.cos(a)) < 0.2 ? 0 : Math.sign(Math.cos(a)), [p, q] = at(a, R + (side ? 14 : 8));
      if (e) s.emo(e, side ? p + (side > 0 ? 0 : -34) : p - 100, q - 17 + (side ? 0 : Math.sin(a) * 8), 34);
      s.say(side ? p + side * (e ? 40 : 0) : p - (e ? 58 : 0), q + 8 + (side ? 0 : Math.sin(a) * 8), name, 22 * small(s), { at: side > 0 ? 'start' : side < 0 ? 'end' : e ? 'start' : 'middle', weight: s.bold, max: side ? 98 + w / 2 - R - 120 : 170 });
    });
  },
  // Columns that fill from the bottom, like a chart you colour in.
  bars(s, t, [x, y, w, h], { cols, n = 8, ends }) {
    const lx = ends ? 92 : 0, cw = (w - lx) / cols.length, g = (h - 32) / n, bw = Math.min(cw - 10, 92);
    if (ends) { s.say(x, y + 20, ends[1], 19 * small(s), { max: lx - 8 }); s.say(x, y + h - 38, ends[0], 19 * small(s), { max: lx - 8 }); }
    cols.forEach((name, i) => { const group = s.id(`${t} ${name}`), X = x + lx + cw * i + (cw - bw) / 2; for (const k of range(n)) { const Y = y + h - 32 - k * g; s.raw(`<rect class="bg" x="${X}" y="${Y + 2}" width="${bw}" height="${g - 4}" rx="6" fill="${s.t.dark ? s.t.card : '#fff'}" stroke="${s.line}" stroke-width="1.800"/>`); s.field('rate', `${group}-${k}`, `${name} ${k}`, X, Y + 2, bw, g - 4, { group, value: k, tint: RAINBOW[i % 8] }); } s.say(X + bw / 2, y + h - 6, name, 20 * small(s), { at: 'middle', weight: s.bold, max: cw - 4 }); });
  },
  // Named bars that fill from left to right.
  progress(s, t, [x, y, w, h], { items, n: k, cells = 10 }) {
    const n = items?.length ?? fitN(h, 60, k), g = h / n, lw = w * 0.4, cw = (w - lw) / cells, z = Math.min(34, g - 14); s.values ??= {};
    for (const r of range(n)) { const cy = y + r * g - 4, group = s.id(`${t} ${r}`); s.rowLine(group, `${t} ${r}`, x, cy, lw - 16, g); if (items) s.values[group] = items[r - 1]; for (const i of range(cells)) { const X = x + lw + (i - 1) * cw, Y = cy - g / 2 + 4 - z / 2; s.raw(`<rect class="bg" x="${X + 1.5}" y="${Y}" width="${cw - 3}" height="${z}" rx="5" fill="${s.t.dark ? s.t.card : '#fff'}" stroke="${s.line}" stroke-width="1.600"/>`); s.field('rate', `${group}-${i}`, `${t} ${r}: ${i * 100 / cells}%`, X + 1.5, Y, cw - 3, z, { group: `${group}-done`, value: i, tint: RAINBOW[(r - 1) % 8] }); } }
  },
  // An empty month; the numbers can be typed so it fits any month.
  dates(s, t, [x, y, w, h], { rows = 6 }) {
    const cw = w / 7, g = (h - 38) / rows;
    s.bg(`<rect x="${x}" y="${y}" width="${w}" height="34" rx="8" fill="${s.C[1]}" opacity=".85"/>`); DAYS.forEach((d, i) => s.say(x + cw * (i + 0.5), y + 25, d, 21 * small(s), { at: 'middle', weight: s.bold }));
    for (const i of range(rows * 7)) { const X = x + (i - 1) % 7 * cw, Y = y + 38 + Math.floor((i - 1) / 7) * g; s.bg(`<rect x="${X + 2}" y="${Y + 2}" width="${cw - 4}" height="${g - 4}" rx="7" fill="${s.t.dark ? s.t.card : '#fff'}" stroke="${s.line}" stroke-width="1.600"/><rect x="${X + 6}" y="${Y + 6}" width="40" height="30" rx="7" fill="${s.C[(i - 1) % 7 > 4 ? 2 : 0]}" opacity=".8"/>`); s.field('text', `day-${i}`, `Date in box ${i}`, X + 7, Y + 6, 38, 29); s.field('area', `day-${i}-plan`, `Plans in box ${i}`, X + 6, Y + 38, cw - 12, g - 44); }
  },
  // A winding road of steps to tap.
  path(s, t, [x, y, w, h], { n = 20, per = 5, c = '⭐', ends = ['Start', 'Finish'], every, prize = '🏆' }) {
    const rows = Math.ceil(n / per), rh = h / rows, cw = w / per, z = Math.min(68, rh - 30, cw - 30), group = s.id(t);
    const spot = (i) => { const r = Math.floor((i - 1) / per), k = (i - 1) % per; return [x + cw * ((r % 2 ? per - 1 - k : k) + 0.5), y + rh * (r + 0.5) + (k % 2 ? 7 : -7)]; };
    const road = range(n).map((i) => { const [px, py] = spot(i); if (i === 1) return `M${px} ${py}`; const [ox, oy] = spot(i - 1); return (i - 1) % per ? `L${px} ${py}` : `C${ox + (ox > x + w / 2 ? cw * 0.62 : -cw * 0.62)} ${oy} ${px + (px > x + w / 2 ? cw * 0.62 : -cw * 0.62)} ${py} ${px} ${py}`; }).join('');
    s.bg(`<path d="${road}" fill="none" stroke="${s.t.dark ? s.t.b : s.C[0]}" stroke-width="${z * 0.62}" stroke-linecap="round" stroke-linejoin="round"/><path d="${road}" fill="none" stroke="${s.t.dark ? s.line : '#fff'}" stroke-width="4" stroke-dasharray="12 12"/>`);
    for (const i of range(n)) { const [px, py] = spot(i), win = i === n || (every && i % every === 0); s.bg(`<circle cx="${px}" cy="${py}" r="${z / 2 + 5}" fill="${s.t.dark ? s.t.card : '#fff'}" stroke="${win ? s.mark : s.line}" stroke-width="${win ? 5 : 2.5}"/>`); s.tap('tick', `${group}-${i}`, `${t} ${i}`, win ? prize : c, px - z / 2 + 5, py - z / 2 + 5, z - 10); const end = i === 1 ? ends[0] : i === n && ends[1]; s.say(px + (end ? 0 : z / 2 + 3), py + z / 2 + (end ? 24 : 10), end || i, 18 * small(s), { at: 'middle', weight: s.bold }); }
  },
  // Pictures with a speech bubble or a caption under each: rows of how many panels.
  comic(s, t, [x, y, w, h], { panels = [2, 1, 2], c = ['⭐', '💬', '😎', '⚡', '🎉', '💡'] }) {
    const rh = (h - (panels.length - 1) * 14) / panels.length; let k = 0;
    panels.forEach((n, r) => { const cw = (w - (n - 1) * 14) / n; for (const i of range(n)) { const X = x + (i - 1) * (cw + 14), Y = y + r * (rh + 14), bub = Math.max(64, rh * 0.3), id = ++k; s.bg(`<rect x="${X}" y="${Y}" width="${cw}" height="${rh}" fill="${s.C[k % 3]}" stroke="${s.ink}" stroke-width="5"/>`); KIND.photo(s, t, [X + 8, Y + 8, cw - 16, rh - bub - 24], { c: c[(k - 1) % c.length], say: 'Draw it or add a photo' }); s.bg(`<path d="M${X + 14} ${Y + rh - bub - 4}h30l14 -18l6 18H${X + cw - 14}q8 0 8 8V${Y + rh - 14}q0 8 -8 8H${X + 14}q-8 0 -8 -8V${Y + rh - bub + 4}q0 -8 8 -8Z" fill="#fff" stroke="${s.ink}" stroke-width="3.500" stroke-linejoin="round"/>`); s.field('area', s.id(`${t} says ${id}`), `Panel ${id}: words`, X + 14, Y + rh - bub + 2, cw - 28, bub - 14); } });
  },
  // Generations from the oldest at the top; every person has a picture and a name.
  tree(s, t, [x, y, w, h], { rows = [['Grandma', 'Grandpa', 'Grandma', 'Grandpa'], ['Mum', 'Dad'], ['Me']], c = ['👵', '👴', '👩', '👨', '👧'] }) {
    const rh = h / rows.length, z = Math.min(rh - 66, 170, w / Math.max(...rows.map((r) => r.length)) - 26), at = (r, i) => [x + w * (i + 0.5) / rows[r].length, y + rh * r]; s.values ??= {};
    rows.slice(1).forEach((row, r) => row.forEach((_, i) => { const [cx, cy] = at(r + 1, i), share = rows[r].length / row.length; for (let k = Math.floor(i * share); k < Math.max(Math.ceil((i + 1) * share), Math.floor(i * share) + 1); k++) { const [px, py] = at(r, Math.min(k, rows[r].length - 1)); s.bg(`<path d="M${px} ${py + z + 40}V${cy - 8}H${cx}V${cy + 4}" fill="none" stroke="${s.mark}" stroke-width="4" stroke-linejoin="round"/>`); } }));
    rows.forEach((row, r) => row.forEach((name, i) => { const [cx, cy] = at(r, i), id = s.id(`${t} ${name}`), face = { Grandma: '👵', Grandpa: '👴', Mum: '👩', Dad: '👨', Me: '⭐' }[name] ?? c[(r + i) % c.length], lw = Math.min(200, w / row.length - 14); s.raw(`<g data-picture="1"><rect x="${cx - z / 2}" y="${cy + 4}" width="${z}" height="${z}" rx="${z * 0.22}" fill="${s.t.dark ? s.t.a : '#fff'}" stroke="${s.C[i % 3]}" stroke-width="6"/>${emoji(face, cx - z * 0.3, cy + 4 + z * 0.2, z * 0.6)}</g>`); s.bg(`<rect x="${cx - lw / 2}" y="${cy + z + 10}" width="${lw}" height="38" rx="19" fill="${s.t.dark ? s.t.b : s.C[i % 3]}"/>`); s.field('text', id, `${name}`, cx - lw / 2 + 14, cy + z + 11, lw - 28, 36); s.values[id] = name; }));
  },
  // A pyramid: the thing at the top matters most.
  pyramid(s, t, [x, y, w, h], { items }) { const n = items.length, g = h / n, off = items.some(Array.isArray) ? 26 : 0, half = (k) => (w - off * 2) * (0.14 + 0.36 * k / n); items.forEach((it, i) => { const [e, name] = Array.isArray(it) ? it : [null, it], cx = x + w / 2 + off, a = half(i), b = half(i + 1), Y = y + i * g; s.bg(`<path d="M${cx - a} ${Y + 3}H${cx + a}L${cx + b} ${Y + g - 3}H${cx - b}Z" fill="${s.C[i % 3]}" fill-opacity="${s.t.dark ? 1 : 0.7}" stroke="${s.t.dark ? s.line : s.ink}" stroke-width="2.500" stroke-linejoin="round"/>`); if (e) s.emo(e, x + 6, Y + g / 2 - 26, 52); s.say(cx, Y + 32, name, 22 * small(s), { at: 'middle', weight: s.bold, max: 2 * a - 10 }); s.field('area', s.id(name), name, cx - a + 8, Y + 38, 2 * a - 16, g - 46); }); },
  // Circles that share a middle: 2 (what is mine, yours and ours) or 4 (a reason to get up).
  venn(s, t, [x, y, w, h], { items, mid }) {
    const cx = x + w / 2, cy = y + h / 2, four = items.length === 4, r = four ? Math.min(w * 0.32, h * 0.31) : Math.min(w * 0.31, h / 2 - 4), off = four ? r * 0.66 : r * 0.62;
    const pos = four ? [[0, -off], [off, 0], [0, off], [-off, 0]] : [[-off, 0], [off, 0]], write = (name, X, Y, W1, H1) => { s.say(X, Y - H1 / 2 + 20, name, 21 * small(s), { at: 'middle', weight: s.bold, max: W1 }); s.field('area', s.id(name), name, X - W1 / 2, Y - H1 / 2 + 30, W1, H1 - 30); };
    pos.forEach(([a, b], i) => s.bg(`<circle cx="${cx + a}" cy="${cy + b}" r="${r}" fill="${[s.t.a, s.t.b, s.t.c, s.mark][i]}" fill-opacity="${i === 3 ? 0.25 : 0.5}" stroke="${s.t.dark ? s.line : s.ink}" stroke-width="2.500"/>`));
    items.forEach((name, i) => { const [a, b] = pos[i]; if (four) write(name, cx + a * 1.94, cy + b * 1.83, a ? r * 0.56 : r * 0.95, a ? r * 0.8 : r * 0.54); else write(name, cx + a * 1.5, cy, r * 0.96, r * 1.1); });
    write(mid, cx, cy, r * 0.6, four ? r * 0.6 : r);
  },
  // Round tables with a name at every seat.
  seats(s, t, [x, y, w, h], { n = 6, per = 2, seats = 6 }) { const cw = w / per, rh = h / Math.ceil(n / per), r = Math.min(rh / 2 - 14, cw * 0.17); for (const i of range(n)) { const cx = x + cw * ((i - 1) % per + 0.5), cy = y + rh * (Math.floor((i - 1) / per) + 0.5), half = seats / 2, lw = cw / 2 - r - 24; s.bg(`<circle cx="${cx}" cy="${cy}" r="${r + 11}" fill="none" stroke="${s.line}" stroke-width="2" stroke-dasharray="3 9" stroke-linecap="round"/><circle cx="${cx}" cy="${cy}" r="${r}" fill="${s.C[i % 3]}" stroke="${s.ink}" stroke-width="2.500"/>`); s.say(cx, cy - 6, `Table ${i}`, 21 * small(s), { at: 'middle', weight: s.bold, max: r * 1.8 }); s.field('text', `table-${i}-name`, `Table ${i}: who sits here`, cx - r * 0.75, cy + 2, r * 1.5, 34); for (const k of range(seats)) { const left = k <= half, g = (rh - 16) / half, Y = cy - rh / 2 + 8 + ((k - 1) % half + 1) * g - 6; s.rowLine(`table-${i}-seat-${k}`, `Table ${i}, seat ${k}`, left ? cx - r - 20 - lw : cx + r + 20, Y, lw, g); } } },
  // Sticky notes in columns.
  notes(s, t, [x, y, w, h], { cols, n = 4 }) { const cw = w / cols.length, g = (h - 44) / n; cols.forEach((a, i) => { const [e, name] = Array.isArray(a) ? a : [null, a], X = x + i * cw; s.bg(`<rect x="${X + 6}" y="${y}" width="${cw - 12}" height="38" rx="10" fill="${s.C[i % 3]}"/>`); if (e) s.emo(e, X + 12, y + 3, 32); s.say(X + cw / 2 + (e ? 14 : 0), y + 27, name, 22 * small(s), { at: 'middle', weight: s.bold, max: cw - (e ? 70 : 24) }); for (const k of range(n)) { const Y = y + 48 + (k - 1) * g, tilt = ((i * 3 + k * 5) % 5 - 2) * 0.5; s.bg(`<rect transform="rotate(${tilt} ${X + cw / 2} ${Y + g / 2})" x="${X + 9}" y="${Y}" width="${cw - 18}" height="${g - 12}" fill="${s.t.dark ? s.t.b : ['#FFF3A6', '#CFEFFF', '#FFD9E4', '#DDF5C8'][(i + k) % 4]}" filter="url(#shade)"/>`); s.field('area', s.id(`${name} ${k}`), `${name} ${k}`, X + 18, Y + 8, cw - 36, g - 28); } }); },
  // Cards with two sides and a tick for the ones that are known.
  cards(s, t, [x, y, w, h], { n = 8, cols = 2, sides = ['Question', 'Answer'], c = '✅' }) { const cw = (w - (cols - 1) * 14) / cols, rh = h / Math.ceil(n / cols); for (const i of range(n)) { const X = x + (i - 1) % cols * (cw + 14), Y = y + Math.floor((i - 1) / cols) * rh, H1 = rh - 12, mid = X + (cw - 48) * 0.46; s.bg(`<rect x="${X}" y="${Y}" width="${cw}" height="${H1}" rx="12" fill="${s.t.dark ? s.t.b : '#fff'}" stroke="${s.t.dark ? s.line : s.C[i % 3]}" stroke-width="4"/><path d="M${mid} ${Y + 8}V${Y + H1 - 8}" stroke="${s.line}" stroke-width="2" stroke-dasharray="6 6"/>`); s.say(X + 12, Y + 24, sides[0], 17 * small(s), { max: mid - X - 20 }); s.say(mid + 10, Y + 24, sides[1], 17 * small(s), { max: X + cw - 60 - mid }); s.field('area', s.id(`${t} front ${i}`), `${sides[0]} ${i}`, X + 8, Y + 30, mid - X - 14, H1 - 36); s.field('area', s.id(`${t} back ${i}`), `${sides[1]} ${i}`, mid + 6, Y + 30, X + cw - 54 - mid, H1 - 36); s.tap('tick', s.id(`${t} known ${i}`), `${t} ${i}: known`, c, X + cw - 44, Y + H1 / 2 - 18, 36); } },
  // A line through time with boxes left and right of it.
  timeline(s, t, [x, y, w, h], { n = 7, items, when = 'When' }) { const N = items?.length ?? n, g = h / N, cx = x + w / 2, bw = w / 2 - 78; s.values ??= {}; s.bg(`<path d="M${cx} ${y}V${y + h}" stroke="${s.mark}" stroke-width="6" stroke-linecap="round"/>`); for (const i of range(N)) { const Y = y + (i - 1) * g + 6, H1 = g - 12, left = i % 2, X = left ? x : cx + 78, id = s.id(`${t} ${i}`); s.bg(`<path d="M${left ? x + bw : cx + 78} ${Y + H1 / 2}H${cx}" stroke="${s.mark}" stroke-width="3" stroke-dasharray="5 6"/><rect x="${X}" y="${Y}" width="${bw}" height="${H1}" rx="14" fill="${s.t.dark ? s.t.b : '#fff'}" stroke="${s.t.dark ? s.line : s.C[i % 3]}" stroke-width="4"/><rect x="${cx - 62}" y="${Y + H1 / 2 - 21}" width="124" height="42" rx="21" fill="${s.C[i % 3]}" stroke="${s.mark}" stroke-width="3"/>`); s.field('text', `${id}-when`, `${when} ${i}`, cx - 50, Y + H1 / 2 - 18, 100, 36); s.field('area', id, `${t} ${i}`, X + 12, Y + 6, bw - 24, H1 - 12); if (items) s.values[id] = items[i - 1]; } },
  // Stamps for a passport of places or things done.
  stamps(s, t, [x, y, w, h], { n = 6, per = 3, c = ['✈️', '🚆', '🚢', '🚗', '🚲', '⛵'], items }) { const N = items?.length ?? n, cw = w / per, rh = h / Math.ceil(N / per); s.values ??= {}; for (const i of range(N)) { const it = items?.[i - 1], e = it ? it[0] : c[(i - 1) % c.length], cx = x + cw * ((i - 1) % per + 0.5), cy = y + rh * (Math.floor((i - 1) / per) + 0.5), bw = cw - 26, bh = rh - 22, z = Math.min(76, bh - 96), id = s.id(`${t} ${i}`), col = s.t.dark ? s.line : [s.mark, s.ink, s.line][i % 3], tilt = [-2.2, 1.6, -1, 2.4][i % 4]; s.bg(`<g transform="rotate(${tilt} ${cx} ${cy})" fill="none" stroke="${col}">${i % 2 ? `<rect x="${cx - bw / 2}" y="${cy - bh / 2}" width="${bw}" height="${bh}" rx="16" stroke-width="5" stroke-dasharray="13 6"/><rect x="${cx - bw / 2 + 9}" y="${cy - bh / 2 + 9}" width="${bw - 18}" height="${bh - 18}" rx="10" stroke-width="2"/>` : `<rect x="${cx - bw / 2}" y="${cy - bh / 2}" width="${bw}" height="${bh}" rx="${Math.min(bw, bh) / 2.6}" stroke-width="5"/><rect x="${cx - bw / 2 + 9}" y="${cy - bh / 2 + 9}" width="${bw - 18}" height="${bh - 18}" rx="${Math.min(bw, bh) / 3}" stroke-width="2" stroke-dasharray="4 6"/>`}</g>`); s.tap('tick', `${id}-done`, `${t} ${i}: stamped`, e, cx - z / 2, cy - bh / 2 + 14, z); s.rowLine(id, `${t} ${i}`, cx - bw / 2 + 32, cy + bh / 2 - 52, bw - 64, 44); s.field('text', `${id}-date`, `${t} ${i}: date`, cx - bw / 4, cy + bh / 2 - 48, bw / 2, 34); if (it) s.values[id] = it[1]; } },
  // Little tickets to give away or tear off.
  coupons(s, t, [x, y, w, h], { items, cols = 2, c = '🎟️' }) { const cw = (w - (cols - 1) * 16) / cols, rh = h / Math.ceil(items.length / cols); s.values ??= {}; items.forEach((a, i) => { const [e, name] = Array.isArray(a) ? a : [c, a], X = x + i % cols * (cw + 16), Y = y + Math.floor(i / cols) * rh, H1 = rh - 14, id = s.id(`${t} ${i + 1}`), z = Math.min(58, H1 - 16); s.bg(`<path d="M${X + 14} ${Y}H${X + cw - 14}a14 14 0 0 0 14 14V${Y + H1 - 14}a14 14 0 0 0 -14 14H${X + 14}a14 14 0 0 0 -14 -14V${Y + 14}a14 14 0 0 0 14 -14Z" fill="${s.C[i % 3]}" fill-opacity="${s.t.dark ? 1 : 0.55}" stroke="${s.t.dark ? s.line : s.mark}" stroke-width="3"/><path d="M${X + z + 40} ${Y + 10}V${Y + H1 - 10}" stroke="${s.t.dark ? s.line : s.mark}" stroke-width="3" stroke-dasharray="3 9" stroke-linecap="round"/>`); s.tap('tick', `${id}-used`, `${name}: used`, e, X + 22, Y + (H1 - z) / 2, z); s.field('area', id, name, X + z + 52, Y + 10, cw - z - 72, H1 - 20); s.values[id] = name; }); },
  // Envelopes that hold money: what for, how much goes in, how much is left.
  envelopes(s, t, [x, y, w, h], { items, cols = 2, say = ['In', 'Left'] }) { const cw = (w - (cols - 1) * 18) / cols, rh = h / Math.ceil(items.length / cols); s.values ??= {}; items.forEach(([e, name], i) => { const X = x + i % cols * (cw + 18), Y = y + Math.floor(i / cols) * rh, H1 = rh - 16, id = s.id(name), fl = H1 * 0.42; s.bg(`<rect x="${X}" y="${Y}" width="${cw}" height="${H1}" rx="10" fill="${s.t.dark ? s.t.b : s.C[i % 3]}" stroke="${s.ink}" stroke-width="2.500"/><path d="M${X + 2} ${Y + 4}L${X + cw / 2} ${Y + fl}L${X + cw - 2} ${Y + 4}" fill="#fff" fill-opacity="${s.t.dark ? 0.1 : 0.55}" stroke="${s.ink}" stroke-width="2.500" stroke-linejoin="round"/>`); s.emo(e, X + cw / 2 - 25, Y + 3, 50); s.field('text', id, name, X + 14, Y + fl + 6, cw - 28, 38); s.values[id] = name; say.forEach((q, k) => { const qx = X + 14 + k * (cw - 28) / 2, qw = (cw - 28) / 2 - 8; s.say(qx, Y + H1 - 16, q, 19 * small(s), { max: 58 }); s.rowLine(`${id}-${slug(q)}`, `${name}: ${q}`, qx + 62, Y + H1 - 12, qw - 62, 42); }); }); },
  // Book spines to colour when they are finished.
  shelf(s, t, [x, y, w, h], { n = 24, rows = 2 }) { const r = dice(n), per = Math.ceil(n / rows), rh = h / rows, bw = w / per, group = s.id(t); for (const i of range(n)) { const row = Math.floor((i - 1) / per), X = x + (i - 1) % per * bw + 3, H1 = (rh - 34) * (0.72 + r() * 0.28), Y = y + (row + 1) * rh - 16 - H1; s.raw(`<rect class="bg" x="${X}" y="${Y}" width="${bw - 6}" height="${H1}" rx="4" fill="${s.t.dark ? s.t.card : '#fff'}" stroke="${s.ink}" stroke-width="2.500"/><path class="bg" d="M${X} ${Y + 14}h${bw - 6}M${X} ${Y + H1 - 40}h${bw - 6}" stroke="${s.ink}" stroke-width="2"/>`); s.say(X + bw / 2 - 3, Y + H1 - 13, i, 19 * small(s), { at: 'middle', weight: s.bold }); s.field('tick', `${group}-${i}`, `${t} ${i}`, X, Y, bw - 6, H1, { tint: RAINBOW[Math.floor(r() * 8)] }); if (i % per === 1) s.bg(`<rect x="${x - 4}" y="${y + (row + 1) * rh - 16}" width="${w + 8}" height="11" rx="4" fill="${s.t.dark ? s.line : s.mark}"/>`); } },
  // Five-line music staves with room to write words under them.
  staves(s, t, [x, y, w, h], { n = 4 }) { const g = h / n, l = Math.min(13, (g - 54) / 5); for (const i of range(n)) { const Y = y + (i - 1) * g + 10; for (const k of range(5)) s.rule(x, Y + (k - 1) * l, x + w, Y + (k - 1) * l, 1.6, s.ink); for (const k of range(5)) s.rule(x + w * (k - 1) / 4, Y, x + w * (k - 1) / 4, Y + 4 * l, 1.8, s.ink); s.field('area', s.id(`${t} notes ${i}`), `${t}: line ${i}`, x, Y - 8, w, 4 * l + 16); s.rowLine(s.id(`${t} words ${i}`), `${t}: words ${i}`, x, y + i * g - 6, w, 42); } },
  // A clock with a box for every hour around it.
  clock(s, t, [x, y, w, h], { c = '⏰', hours = 12 }) {
    const cx = x + w / 2, cy = y + h / 2, r = Math.min(h / 2 - 30, w * 0.17), g = h / 6, bw = w / 2 - r - 66;
    s.bg(`<circle cx="${cx}" cy="${cy}" r="${r + 16}" fill="${s.C[0]}" stroke="${s.t.dark ? s.line : s.ink}" stroke-width="3"/><circle cx="${cx}" cy="${cy}" r="${r}" fill="${s.t.dark ? s.t.card : '#fff'}" stroke="${s.t.dark ? s.line : s.ink}" stroke-width="3"/><path d="M${cx} ${cy}L${cx - r * 0.34} ${cy - r * 0.34}M${cx} ${cy}L${cx + r * 0.42} ${cy - r * 0.3}" stroke="${s.mark}" stroke-width="7" stroke-linecap="round"/>`);
    s.emo(c, cx - 26, cy + r * 0.24, 52);
    for (const i of range(12)) { const a = i * Math.PI / 6 - Math.PI / 2, right = i <= 6, k = right ? i - 1 : 12 - i, Y = y + k * g, X = right ? cx + r + 66 : x, ex = right ? X : X + bw; s.bg(`<path d="M${cx + (r + 16) * Math.cos(a)} ${cy + (r + 16) * Math.sin(a)}L${right ? ex - 14 : ex + 14} ${Y + g / 2}H${ex}" fill="none" stroke="${s.line}" stroke-width="2.500"/><rect x="${X}" y="${Y + 5}" width="${bw}" height="${g - 10}" rx="12" fill="${s.t.dark ? s.t.b : '#fff'}" stroke="${s.t.dark ? s.line : s.C[i % 3]}" stroke-width="4"/>`); s.say(cx + (r - 26) * Math.cos(a), cy + (r - 26) * Math.sin(a) + 9, i, 25 * small(s), { at: 'middle', weight: s.bold }); s.say(X + 12, Y + g / 2 + 8, i, 24 * small(s), { weight: s.bold }); s.field('area', s.id(`${t} ${i}`), `${t} at ${i}`, X + 46, Y + 10, bw - 56, g - 20); }
  },
  // Dotted paper for drawing, plans and anything else.
  dotted(s, t, [x, y, w, h], {}) { let d = ''; for (let i = x + 12; i < x + w - 4; i += 26) for (let j = y + 12; j < y + h - 4; j += 26) d += `M${i.toFixed(0)} ${j.toFixed(0)}h.1`; s.bg(`<path d="${d}" stroke="${s.line}" stroke-width="4" stroke-linecap="round"/>`); s.field('area', s.id(t), t, x, y, w, h); },
};

// Short ways to write a section in a page's rows; w is its share of the width.
export const L = (title, icon, w = 1) => [w, 'lines', title, icon ? { icon } : {}];
export const todo = (title, items, icon2, w = 1) => [w, 'todo', title, Array.isArray(items) ? { items, icon2 } : { n: items, icon2 }];
export const pic = (title, c = '📷', w = 1) => [w, 'photo', title, { c }];
export const rate = (title, c, n = 5, w = 1) => [w, 'rate', title, { c, n }];
export const mood = (title, set, w = 1) => [w, 'mood', title, set ? { set } : {}];
export const say = (text, c) => [0.9, [1, 'quote', '', { say: text, c }]];
export const table = (title, cols, n, w = 1) => [w, 'table', title, Array.isArray(n) ? { cols, rows: n } : { cols, n }];
export const ask = (title, q, side, w = 1) => [w, 'ask', title, { q, side }];
export const track = (title, items, w = 1) => [w, 'track', title, { items }];
export const month = (title, c, o = {}, w = 1) => [w, 'month', title, { c, ...o }];

// The same sections for apps that only show blocks (templates.json).
export const toBlocks = (rows) => rows.flatMap(([, ...cells]) => cells).flatMap(([, kind, title, o = {}]) => {
  const h = { kind: 'heading', text: title }, text = { kind: 'text', text: '' }, check = (s = '') => ({ kind: 'check', text: s, done: false });
  const grid = (type, corner, r, c) => [{ kind: 'grid', text: title, grid: { type, cols: c, rows: r, corner } }];
  const names = (list) => list.map((a) => (Array.isArray(a) ? a.join(' ') : a));
  switch (kind) {
    case 'todo': return [h, ...(o.items ?? nums(4).map(() => '')).slice(0, 10).map(check)];
    case 'num': return [h, check(), check(), check()];
    case 'ask': return [h, ...o.q.flatMap((q) => [{ kind: 'heading', text: Array.isArray(q) ? q.join(' ') : q }, text])];
    case 'hours': { const { from = 6, to = 21, step = 1 } = o, r = []; for (let v = from; v <= to; v += step) r.push(`${(v + 11) % 12 + 1} ${v % 24 < 12 ? 'AM' : 'PM'}`); return grid('text', 'Time', r, ['Plan']); }
    case 'table': return grid('text', '', o.rows ?? nums(6), o.cols.map((c) => (Array.isArray(c) ? c[0] : c)));
    case 'mood': return grid('tick', '', ['Now'], names(o.set ?? FACES));
    case 'chips': return grid('tick', '', names(o.set), ['Done']);
    case 'rate': return grid('tick', '', [o.c ?? '⭐'], nums(o.n ?? 5));
    case 'rates': return grid('tick', '', names(o.items), nums(o.n ?? 5));
    case 'track': return grid('tick', '', o.items ? names(o.items) : nums(5), o.days?.length > 7 ? DAYS : DAYS);
    case 'month': return grid('tick', '', nums(Math.ceil((o.n ?? 31) / 7)).map((n) => `Row ${n}`), nums(7));
    case 'scale': return grid('tick', '', ['Score'], nums(o.n ?? 10));
    case 'jar': return grid('tick', '', nums(5).map((n) => `${n * 20}%`), ['Done']);
    case 'week': return grid('text', '', o.days ?? DAYS, ['Plan']);
    case 'climb': return grid('text', '', nums(o.n ?? 5).map((n) => `Step ${n}`), ['What']);
    case 'quote': return [{ kind: 'heading', text: o.say.replace(/\n/g, ' ') }];
    case 'photo': case 'comic': return [];
    case 'colour': return grid('tick', '', o.names ?? nums(Math.min(o.n ?? 30, 12)), ['Done']);
    case 'wheel': return grid('tick', '', names(o.items), nums(o.n ?? 5));
    case 'bars': return grid('tick', '', o.cols, nums(o.n ?? 8));
    case 'progress': return grid('tick', '', o.items ?? nums(o.n ?? 5), nums(o.cells ?? 10).map((v) => `${v * 100 / (o.cells ?? 10)}%`));
    case 'dates': return grid('text', '', nums(o.rows ?? 6).map((v) => `Week ${v}`), DAYS);
    case 'path': return grid('tick', '', nums(o.n ?? 20), ['Done']);
    case 'tree': return grid('text', '', (o.rows ?? [['Grandparents'], ['Parents'], ['Me']]).map((r) => [...new Set(r)].join(', ')), ['Names']);
    case 'pyramid': return grid('text', '', names(o.items), ['What']);
    case 'venn': return grid('text', '', [...o.items, o.mid], ['What']);
    case 'seats': return grid('text', '', nums(o.n ?? 6).map((v) => `Table ${v}`), ['Who']);
    case 'notes': return grid('text', '', nums(o.n ?? 4), names(o.cols));
    case 'cards': return grid('text', '', nums(o.n ?? 8), o.sides ?? ['Question', 'Answer']);
    case 'timeline': return grid('text', '', o.items ?? nums(o.n ?? 7), ['When', 'What']);
    case 'stamps': return grid('tick', '', o.items ? names(o.items) : nums(o.n ?? 6), ['Done']);
    case 'coupons': return [h, ...names(o.items).map(check)];
    case 'envelopes': return grid('sum', 'For', names(o.items), o.say ?? ['In', 'Left']);
    case 'shelf': return grid('tick', '', nums(12), ['Done']);
    case 'clock': return grid('text', 'Hour', nums(12), ['Plan']);
    default: return [h, text];
  }
});

export { GOLD, slug, WATER };
