// The twelve month pictures of the bullet journal. Each is drawn around (0, 0), about 440 wide and high.
const el = (x, y, rx, ry, fill, turn = 0, extra = '') => `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="${fill}" transform="rotate(${turn} ${x} ${y})" ${extra}/>`;
const path = (d, fill = 'none', stroke = 'none', w = 3) => `<path d="${d}" fill="${fill}" stroke="${stroke}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`;
const put = (x, y, k, turn, body) => `<g transform="translate(${x} ${y}) rotate(${turn}) scale(${k})">${body}</g>`;
const many = (list, f) => list.map(f).join('');
const flip = (body) => `<g transform="scale(-1 1)">${body}</g>`;

// A stem of leaves growing up from (x, y).
export const sprig = (x, y, turn, k, color, n = 5) => put(x, y, k, turn, path(`M0 0Q6 ${-n * 14} 0 ${-n * 28}`, 'none', color, 3)
  + many([...Array(n).keys()], (i) => many([-1, 1], (d) => put(1, -14 - i * 27, 1 - i * 0.09, d * 48, path('M0 0Q-13 -20 0 -42Q13 -20 0 0Z', color))))
  + put(0, -n * 28, 0.7, 0, path('M0 0Q-13 -20 0 -42Q13 -20 0 0Z', color)));
export const bloom = (x, y, k, color, heart = '#F2C14E') => put(x, y, k, 0, many([0, 72, 144, 216, 288], (a) => put(0, 0, 1, a, el(0, -17, 12, 17, color))) + el(0, 0, 8, 8, heart));
const star = (x, y, k, color) => put(x, y, k, 0, path('M0 -14Q2 -2 14 0Q2 2 0 14Q-2 2 -14 0Q-2 -2 0 -14Z', color));
const heart = (x, y, k, color, turn = 0) => put(x, y, k, turn, path('M0 13C-6 7 -14 3 -13 -4C-12 -12 -3 -12 0 -5C3 -12 12 -12 13 -4C14 3 6 7 0 13Z', color));
const maple = (x, y, k, turn, color) => put(x, y, k, turn, path('M0 34V12M0 14L-8 16L-6 9L-26 0L-20 -5L-24 -17L-13 -14L-9 -20L-5 -13L-7 -31L0 -26L7 -31L5 -13L9 -20L13 -14L24 -17L20 -5L26 0L6 9L8 16Z', color, color, 2.5));
const INK = '#3B3642';

function penguin() {
  const dark = '#4C5470', wool = '#8FB3C7', pale = '#DCEAF1';
  return el(0, 204, 130, 12, '#E3E8F2')
    + el(-46, 194, 34, 14, '#F0A04B', -8) + el(46, 194, 34, 14, '#F0A04B', 8)
    + el(-128, 74, 24, 78, dark, 24) + el(128, 74, 24, 78, dark, -24)
    + el(0, 76, 122, 124, dark) + el(0, 92, 88, 102, '#FDF7EE')
    + el(0, -62, 100, 90, dark) + el(-36, -48, 47, 50, '#FDF7EE') + el(36, -48, 47, 50, '#FDF7EE') + el(0, -26, 60, 34, '#FDF7EE')
    + el(-60, -26, 15, 10, '#F6B9B5') + el(60, -26, 15, 10, '#F6B9B5')
    + path('M-50 -52q12 -13 24 0M26 -52q12 -13 24 0', 'none', INK, 5) + path('M-15 -38Q0 -46 15 -38Q8 -20 0 -18Q-8 -20 -15 -38Z', '#F0A04B')
    + path('M-104 -84C-100 -176 -44 -196 0 -196C44 -196 100 -176 104 -84Z', wool)
    + many([-62, -31, 0, 31, 62], (x) => path(`M${x} -100Q${x * 0.9} -150 ${x * 0.5} -188`, 'none', pale, 5))
    + `<rect x="-112" y="-112" width="224" height="38" rx="19" fill="${pale}"/>` + el(0, -204, 26, 24, '#fff', 0, `stroke="${pale}" stroke-width="4"`)
    + path('M-92 14Q0 52 92 14L98 48Q0 90 -98 48Z', wool) + path('M36 60L80 50L92 142L52 150Z', wool)
    + path('M-94 30Q0 70 95 30M44 84L84 76M48 112L88 104', 'none', pale, 6) + path('M54 150l-2 14M66 148l0 14M80 145l2 14', 'none', wool, 5);
}
function swans() {
  const swan = put(0, 0, 1, 0,
    path('M34 132C60 176 150 184 196 120C214 92 214 62 206 44C184 62 164 62 140 58C96 52 40 74 34 132Z', '#FBF8F6', INK, 3.5)
    + path('M70 122C96 82 146 78 190 82C170 128 120 152 70 122Z', '#EFE6E4', INK, 2.5)
    + path('M52 128C10 90 112 40 112 -34C112 -92 66 -116 34 -92', 'none', INK, 41) + path('M52 128C10 90 112 40 112 -34C112 -92 66 -116 34 -92', 'none', '#FBF8F6', 34)
    + path('M46 108L78 92L84 140L50 146Z', '#FBF8F6')
    + path('M34 -110Q16 -96 6 -62Q26 -64 42 -78Z', '#E9843F', INK, 2.5) + path('M34 -111L24 -92L44 -78Z', INK) + el(50, -98, 4, 4, INK)
    + sprig(108, 126, 62, 0.42, '#D3A54A', 4));
  const side = sprig(20, 214, 74, 1.15, '#A63A50', 5) + sprig(196, 168, 14, 1.1, '#8E2F45', 6) + sprig(206, 20, -16, 0.85, '#D98B95', 5);
  return side + flip(side) + swan + flip(swan) + heart(0, -148, 2, '#C2434F') + heart(-62, -166, 0.9, '#E3A0A6', -14) + heart(62, -166, 0.9, '#E3A0A6', 14)
    + star(-150, -130, 0.9, '#D3A54A') + star(150, -130, 0.9, '#D3A54A') + bloom(0, 204, 0.9, '#EFC9C9');
}
function plants() {
  const leaf = (x, y, k, turn, c = '#3F8A55') => put(x, y, k, turn, path('M0 0C-52 -6 -62 -62 0 -100C62 -62 52 -6 0 0Z', c) + path('M0 0V-84M0 -24L-28 -44M0 -24L28 -44M0 -48L-24 -66M0 -48L24 -66', 'none', '#CFE4CB', 3)
    + path('M-50 -40L-30 -36L-48 -26ZM50 -40L30 -36L48 -26Z', '#FFFEFC'));
  const vine = (x, n, sway) => path(`M${x} -34Q${x + sway} ${-34 + n * 13} ${x + sway / 2} ${-34 + n * 25}`, 'none', '#6FA36B', 3)
    + many([...Array(n).keys()], (i) => heart(x + sway * Math.sin((i + 1) / n * 2.4) * 0.8 + (i % 2 ? 9 : -9), -22 + i * 25, 0.95, i % 3 ? '#6FA36B' : '#97BF86', i % 2 ? -30 : 30));
  return `<rect x="-215" y="118" width="430" height="24" rx="5" fill="#D9A066"/><rect x="-215" y="134" width="430" height="8" rx="4" fill="#BD8149"/>`
    + path('M-112 20Q-116 -60 -160 -92M-108 20Q-104 -80 -112 -120M-104 20Q-90 -50 -52 -82M-112 20Q-130 0 -166 -12M-104 20Q-80 0 -56 -14', 'none', '#3F8A55', 5)
    + leaf(-156, -84, 0.95, -38) + leaf(-112, -106, 1.05, 2, '#4C9A62') + leaf(-56, -78, 0.95, 40) + leaf(-160, -8, 0.7, -72, '#5FA972') + leaf(-60, -10, 0.7, 70, '#5FA972')
    + path('M-164 10H-52L-66 118H-150Z', '#F7F1EA', '#CFC4B8', 3) + path('M-170 2H-46V26H-170Z', '#EFE5DA', '#CFC4B8', 3)
    + path('M52 -20H164L152 118H64Z', '#DCE9E4', '#A9C3BA', 3)
    + many([[70, -34], [96, -48], [124, -50], [148, -34], [108, -28], [84, -20], [134, -22]], ([x, y], i) => heart(x, y, 1.7, i % 2 ? '#6FA36B' : '#4C9A62', i * 40))
    + vine(58, 9, -26) + vine(84, 5, -10) + vine(134, 6, 14) + vine(162, 8, 26)
    + bloom(0, -160, 0.9, '#F3D27A', '#C98A2B') + star(14, -84, 0.8, '#D9C28A') + star(200, -110, 0.9, '#D9C28A');
}
function bunny() {
  const line = '#5B4B42', fur = '#FFFDFA';
  const stem = (x, y, k, turn) => sprig(x, y, turn, k, '#8C9A78', 6);
  return stem(-176, 170, 1, -8) + stem(-146, 176, 0.7, 12) + stem(178, 170, 1, 8) + stem(152, 176, 0.75, -12)
    + bloom(-198, -36, 1.2, '#E9C7B0', '#B98A3C') + bloom(-128, 48, 1, '#F1DBC6', '#B98A3C') + bloom(200, -36, 1.2, '#E9C7B0', '#B98A3C') + bloom(130, 40, 1, '#F1DBC6', '#B98A3C')
    + path('M44 -178A40 40 0 1 0 74 -122A34 34 0 0 1 44 -178Z', '#C79A3E') + star(-34, -172, 1, '#C79A3E') + star(112, -170, 0.7, '#C79A3E')
    + el(118, 128, 26, 24, fur, 0, `stroke="${line}" stroke-width="3.5"`)
    + path('M-60 172C-70 90 -20 40 40 40C104 40 128 100 116 172Z', fur, line, 3.5)
    + path('M30 172C18 130 50 96 92 116', 'none', line, 3)
    + el(-28, -44, 18, 62, fur, 4, `stroke="${line}" stroke-width="3.5"`) + el(-28, -40, 9, 44, '#EFC9BF', 4) + el(20, -36, 18, 62, fur, 30, `stroke="${line}" stroke-width="3.5"`) + el(18, -32, 9, 44, '#EFC9BF', 30)
    + el(-34, 52, 64, 54, fur, -6, `stroke="${line}" stroke-width="3.5"`)
    + path('M-62 46q9 -10 18 0M-22 44q9 -10 18 0', 'none', line, 4.5) + path('M-44 60h14l-7 8zM-37 68q-8 12 -17 5M-37 68q8 12 17 5', '#E39C93', line, 3) + el(-70, 66, 10, 7, '#F6CFC6') + el(2, 62, 10, 7, '#F6CFC6')
    + el(-52, 170, 34, 14, fur, 0, `stroke="${line}" stroke-width="3.5"`) + el(66, 172, 44, 15, fur, 0, `stroke="${line}" stroke-width="3.5"`)
    + path('M-210 186H210', 'none', '#B9BE9F', 4);
}
function tulips() {
  const tulip = (x, y, turn, c, d) => path(`M${x} ${y}Q${x * 0.6} 20 ${x * 0.16} 90`, 'none', '#6C9A5E', 6)
    + put(x, y, 1.15, turn, path('M-32 -52C-44 -4 -20 12 0 12C20 12 44 -4 32 -52L16 -34L0 -60L-16 -34Z', c) + path('M0 -60C-22 -34 -18 0 0 12C18 0 22 -34 0 -60Z', d));
  const blade = (turn, h) => put(0, 90, 1, turn, path(`M0 0C-26 ${-h * 0.4} -16 ${-h * 0.8} 0 ${-h}C16 ${-h * 0.8} 20 ${-h * 0.4} 0 0Z`, '#8DB67B'));
  return blade(-48, 170) + blade(46, 180) + blade(-18, 150) + blade(20, 140)
    + tulip(-150, -50, -28, '#E98AA6', '#F4AFC2') + tulip(150, -50, 28, '#F2A65A', '#F8C688') + tulip(-78, -120, -14, '#F5C95C', '#FADF97') + tulip(80, -120, 14, '#D672A0', '#EA9CBF') + tulip(0, -72, 0, '#C98BD6', '#DFB3E8')
    + path('M-66 50C-96 90 -96 190 -62 206H62C96 190 96 90 66 50Z', '#DDEFF4', '#9CC4D1', 4) + path('M-86 128Q0 112 86 128C90 170 80 196 62 206H-62C-80 196 -90 170 -86 128Z', '#BFE0EA')
    + path('M-24 60L-14 200M10 60L6 200M34 60L22 200', 'none', '#7FAE72', 5) + `<rect x="-74" y="40" width="148" height="20" rx="10" fill="#C9E4EC" stroke="#9CC4D1" stroke-width="4"/>`
    + path('M-80 80Q0 100 80 80', 'none', '#D672A0', 9) + heart(0, 96, 1.5, '#D672A0')
    + put(-190, -160, 0.9, 10, el(-14, -14, 16, 22, '#D9ECF5', -30) + el(10, -16, 16, 22, '#D9ECF5', 24) + el(0, 6, 26, 17, '#F5C95C') + path('M-8 -9V21M6 -9V21', 'none', INK, 7) + el(24, 2, 3, 3, INK));
}
function berries() {
  const berry = (x, y, k, turn) => put(x, y, k, turn, path('M0 96C-46 78 -84 26 -72 -16C-62 -50 -24 -52 0 -42C24 -52 62 -50 72 -16C84 26 46 78 0 96Z', '#E2505A') + path('M-56 -20C-50 -36 -32 -40 -20 -36', 'none', '#F28B8F', 8)
    + many([[-40, 0], [-10, -8], [22, -6], [46, 4], [-28, 28], [4, 22], [34, 30], [-12, 54], [16, 58], [0, 78]], ([a, b]) => el(a, b, 3.6, 6, '#FBE3A6'))
    + many([-64, -32, 0, 32, 64], (a) => put(0, -40, 1, a, path('M0 4Q-16 -18 0 -44Q16 -18 0 4Z', '#5E9A50'))) + path('M0 -44Q4 -72 18 -84', 'none', '#5E9A50', 7));
  return sprig(-130, 40, -52, 1.1, '#8DB67B', 5) + sprig(130, 40, 52, 1.1, '#8DB67B', 5)
    + berry(-104, -10, 1, 14) + berry(108, -14, 1, -14) + berry(0, 74, 1.28, 0)
    + bloom(-172, 130, 1.5, '#fff', '#F2C14E') + bloom(176, 126, 1.5, '#fff', '#F2C14E') + bloom(0, -112, 1.4, '#fff', '#F2C14E')
    + many([[-172, 130], [176, 126], [0, -112]], ([x, y]) => many([0, 72, 144, 216, 288], (a) => put(x, y, 1.5, a, el(0, -17, 12, 17, 'none', 0, 'stroke="#E9B8BE" stroke-width="1.6"'))));
}
function boat() {
  const wave = (y, c) => path(`M-210 ${y}${'q17.500 -18 35 0t35 0'.repeat(6)}V${y + 60}H-210Z`, c);
  const ray = many([...Array(12).keys()], (i) => put(100, -110, 1, i * 30, path('M0 -62V-80', 'none', '#F5B84B', 8)));
  return ray + el(100, -110, 48, 48, '#F8CB5C') + el(-140, -130, 44, 16, '#E4F0F7') + el(-110, -144, 34, 20, '#E4F0F7') + path('M160 -10q10 -12 20 0q10 -12 20 0M-200 -40q9 -10 18 0q9 -10 18 0', 'none', INK, 3.5)
    + wave(96, '#A9D8E6') + path('M-12 -170V92', 'none', '#8A5A3B', 8) + path('M-22 -160V66H-140C-110 0 -60 -60 -22 -160Z', '#FFFDF9', '#C9B9A6', 3) + path('M0 -150V66H108C84 0 46 -60 0 -150Z', '#EE7B6C')
    + path('M0 -76H46M0 -40H70M0 -4H86M0 32H98', 'none', '#FFFDF9', 8) + path('M-12 -170L30 -184L-12 -198Z', '#3E8FB0')
    + path('M-150 84H146C132 136 104 150 80 150H-90C-120 150 -140 124 -150 84Z', '#3E6E9E') + path('M-146 100H141', 'none', '#FFFDF9', 7)
    + wave(136, '#6FBAD2') + path(`M-210 172${'q17.500 -14 35 0t35 0'.repeat(6)}V204Q0 222 -210 204Z`, '#3E8FB0') + el(-150, 190, 14, 8, '#F5A58F') + star(150, 186, 0.9, '#FFFDF9');
}
function melon() {
  const pop = (x, y, turn, a, b, c) => put(x, y, 1, turn, `<rect x="-9" y="70" width="18" height="70" rx="9" fill="#E2BC8B"/>` + path('M-44 84V-40C-44 -98 44 -98 44 -40V84Z', a) + path('M-44 0H44V42H-44Z', b) + path('M-44 42H44V84H-44Z', c) + path('M-24 -44V50', 'none', '#FFFFFF88', 9));
  return sprig(-60, -60, -36, 0.8, '#7CB08A', 5) + sprig(70, -60, 36, 0.8, '#7CB08A', 5) + pop(-96, -70, -16, '#F7B267', '#F4845F', '#F27059') + pop(100, -70, 16, '#8ED1C6', '#F8E08E', '#F49AB0')
    + path('M-196 40H196C186 150 100 206 0 206C-100 206 -186 150 -196 40Z', '#4E9A5B') + path('M-178 40H178C168 138 90 186 0 186C-90 186 -168 138 -178 40Z', '#F3F6D8') + path('M-162 40H162C152 126 82 170 0 170C-82 170 -152 126 -162 40Z', '#EE5D67')
    + many([[-110, 70], [-60, 84], [-10, 70], [44, 86], [100, 70], [-78, 118], [-26, 124], [24, 130], [76, 118], [0, 158 - 6]], ([x, y]) => el(x, y, 6, 10, INK)) + star(-196, -30, 1, '#F2C14E') + star(196, -30, 1, '#F2C14E') + star(0, -170, 1.2, '#F2C14E');
}
function books() {
  const book = (y, w, x, c, d) => `<rect x="${x - w / 2}" y="${y}" width="${w}" height="52" rx="8" fill="${c}"/><rect x="${x - w / 2 + 22}" y="${y + 9}" width="${w - 14}" height="34" rx="4" fill="#FBF4E6"/><rect x="${x - w / 2}" y="${y}" width="30" height="52" rx="8" fill="${d}"/>` + path(`M${x - w / 2 + 40} ${y + 20}H${x + w / 2 - 4}M${x - w / 2 + 40} ${y + 32}H${x + w / 2 - 4}`, 'none', '#E2D6C0', 2.5);
  return sprig(-120, -20, -24, 1.05, '#C9963E', 5) + sprig(134, 0, 26, 0.95, '#B56A3A', 5)
    + book(142, 340, 0, '#3F6C7A', '#325662') + book(88, 290, 14, '#D98A4B', '#BF7236') + book(34, 310, -10, '#8E4B52', '#753B42')
    + path('M-104 -66H-8V-2C-8 22 -24 34 -40 34H-72C-88 34 -104 22 -104 -2Z', '#F3E3CC', '#C9AE88', 3) + path('M-104 -50C-142 -56 -142 8 -100 6', 'none', '#C9AE88', 9) + el(-56, -66, 48, 9, '#7A4A32') + path('M-76 -92q-12 -16 0 -30t0 -30M-44 -92q-12 -16 0 -30t0 -30', 'none', '#CDBFAE', 5)
    + path('M74 34C34 34 28 -12 40 -32C52 -48 70 -40 76 -34C84 -42 104 -48 114 -30C126 -8 112 34 74 34Z', '#CF4A45') + path('M76 -34Q76 -52 86 -62', 'none', '#6B4630', 6) + path('M84 -50Q104 -72 124 -58Q108 -40 84 -50Z', '#7BA05B') + path('M52 -14Q50 -26 60 -28', 'none', '#EE928D', 6)
    + maple(-180, 90, 0.9, -24, '#D9773F') + maple(190, 70, 0.8, 20, '#C9963E') + star(20, -150, 1, '#D9A441');
}
function pumpkins() {
  const pumpkin = (x, y, k, c, d) => put(x, y, k, 0, path('M-6 -84Q-10 -118 14 -128L24 -120Q10 -110 14 -84Z', '#6E7F4A') + el(-66, 0, 52, 80, d) + el(66, 0, 52, 80, d) + el(-34, 4, 50, 86, c) + el(34, 4, 50, 86, c) + el(0, 6, 40, 90, '#F3A65A') + path('M-46 -62Q-66 0 -46 68M46 -62Q66 0 46 68', 'none', d, 4)
    + path('M12 -90Q50 -120 80 -96Q58 -70 12 -90Z', '#8A9B5C') + path('M80 -92q22 -4 18 14t14 10', 'none', '#6E7F4A', 4));
  return sprig(-150, 60, -30, 1.2, '#B5653A', 6) + sprig(158, 60, 30, 1.2, '#8A9B5C', 6)
    + pumpkin(0, -6, 1.3, '#E98B3A', '#D3722A') + pumpkin(-124, 112, 0.86, '#E8A251', '#CF8436') + pumpkin(124, 116, 0.8, '#D96C3B', '#BD562A')
    + maple(-6, 180, 1.1, 12, '#B5432F') + maple(-196, -60, 0.9, -30, '#D9A441') + maple(190, -90, 1, 24, '#C7542F') + maple(-110, -160, 0.7, 16, '#E08A3C') + path('M-215 204H215', 'none', '#D9C2A0', 5);
}
function hedgehog() {
  const spikes = many([...Array(17).keys()], (i) => put(20, 78, 1, -100 + i * 13.5, path('M-22 -108L0 -160L22 -108Z', i % 2 ? '#7C5A45' : '#6A4B39')));
  return maple(-150, -90, 1.3, -18, '#D9773F') + maple(20, -156, 1.2, 10, '#C9963E') + maple(170, -80, 1.2, 26, '#B5432F')
    + spikes + el(20, 84, 132, 112, '#6A4B39') + many([...Array(13).keys()], (i) => put(20, 88, 1, -90 + i * 15, path('M-18 -78L0 -122L18 -78Z', i % 2 ? '#94705A' : '#866450')))
    + el(20, 92, 118, 92, '#7C5A45') + many([[-20, 50], [20, 30], [64, 46], [100, 80], [54, 84], [10, 78], [88, 120], [44, 124]], ([x, y], i) => put(x, y, 1, -30 + i * 9, path('M0 0L-6 -20M0 0L6 -20', 'none', '#B8957D', 4)))
    + path('M-30 60C-90 50 -140 90 -172 122C-150 172 -60 188 0 184C30 150 10 80 -30 60Z', '#F1DCC4') + el(-172, 122, 13, 11, INK) + el(-90, 106, 8, 9, INK) + el(-87, 103, 2.500, 3, '#fff') + el(-66, 138, 16, 10, '#F0B7A4') + path('M-150 144Q-134 156 -118 148', 'none', INK, 4)
    + el(-26, 64, 24, 26, '#D9B99B') + el(-26, 66, 13, 15, '#F0B7A4') + el(-50, 186, 28, 12, '#D9B99B') + el(70, 188, 30, 12, '#D9B99B')
    + put(170, 150, 1, 0, path('M-14 40C-18 10 -12 0 -14 -10H14C12 0 18 10 14 40Z', '#F8EEDD') + path('M-50 -8C-46 -64 46 -64 50 -8Q0 8 -50 -8Z', '#C2493D') + el(-20, -30, 8, 6, '#F8EEDD') + el(14, -38, 9, 7, '#F8EEDD') + el(28, -16, 6, 5, '#F8EEDD'))
    + maple(-120, 200, 0.7, 60, '#C9963E') + path('M-210 200H215', 'none', '#CDB08E', 5);
}
function cabin() {
  const pine = (x, y, k) => put(x, y, k, 0, `<rect x="-9" y="0" width="18" height="34" fill="#7A5740"/>` + many([[0, 74], [-46, 60], [-88, 44]], ([b, w]) => path(`M${-w} ${b + 6}L0 ${b - 78}L${w} ${b + 6}Q${w / 2} ${b - 6} 0 ${b + 6}Q${-w / 2} ${b - 6} ${-w} ${b + 6}Z`, '#3E7463') + path(`M${-w * 0.36} ${b - 46}L0 ${b - 82}L${w * 0.36} ${b - 46}Q${w * 0.16} ${b - 38} 0 ${b - 48}Q${-w * 0.16} ${b - 38} ${-w * 0.36} ${b - 46}Z`, '#fff')));
  return el(0, -10, 212, 200, '#DCE8F2') + el(110, -134, 26, 26, '#FFF6D8')
    + many([[-150, -80], [-90, -150], [-30, -120], [40, -170], [160, -60], [-180, -10], [70, -100], [-120, -30], [180, 10], [0, -178]], ([x, y], i) => el(x, y, 4 + i % 3, 4 + i % 3, '#fff'))
    + pine(-150, 112, 1.1) + pine(152, 112, 1.2) + pine(-92, 130, 0.8)
    + path('M52 -86H80V-20H52Z', '#9C5B45') + path('M46 -96H86V-82H46Z', '#fff') + path('M-74 0H92V130H-74Z', '#A8674B') + path('M-74 26H92M-74 52H92M-74 78H92M-74 104H92', 'none', '#8D5239', 3)
    + path('M-104 14L9 -88L122 14L104 26L9 -56L-86 26Z', '#fff', '#C8D8E6', 3) + path('M-60 4L9 -56L78 4Z', '#A8674B') + `<rect x="-52" y="40" width="50" height="48" rx="4" fill="#FBDD8A" stroke="#6E3F2D" stroke-width="5"/>` + path('M-27 40V88M-52 64H-2', 'none', '#6E3F2D', 4) + path('M24 130V60Q46 34 68 60V130Z', '#5C7F93', '#6E3F2D', 5) + el(60, 98, 3.500, 3.500, '#FBDD8A') + el(9, -18, 13, 13, '#FBDD8A', 0, 'stroke="#6E3F2D" stroke-width="4"')
    + path('M-212 136Q-120 108 -20 130T212 128Q180 196 0 196T-212 136Z', '#fff', '#C8D8E6', 3)
    + el(-140, 158, 32, 30, '#fff', 0, 'stroke="#C8D8E6" stroke-width="3"') + el(-140, 114, 22, 21, '#fff', 0, 'stroke="#C8D8E6" stroke-width="3"') + path('M-160 131Q-140 142 -120 131L-118 140Q-140 152 -162 140Z', '#C24B4B') + el(-147, 111, 2.600, 2.600, INK) + el(-133, 111, 2.600, 2.600, INK) + path('M-140 117L-122 121L-140 123Z', '#F0A04B') + path('M-158 98H-122M-152 98V76H-128V98Z', '#4C5470', '#4C5470', 5);
}
export const ART = [penguin, swans, plants, bunny, tulips, berries, boat, melon, books, pumpkins, hedgehog, cabin];
