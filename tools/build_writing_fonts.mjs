// Builds planner/writing-fonts.json: the fonts people can pick for what they type in a planner.
// Every font may be shipped and shared (SIL OFL or Apache 2.0); its licence is kept beside it.
//   npm i --no-save $(node tools/build_writing_fonts.mjs --list)
//   node tools/build_writing_fonts.mjs
// Files already in planner/fonts are used as they are, never replaced: live apps check their hashes.
import { copyFileSync, existsSync, readFileSync, writeFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { createRequire } from 'node:module';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
// name, Arabic name, fonts. The Arabic group is checked for Arabic and Urdu letters; ps also has every Pashto letter.
const GROUPS = [
  ['Handwriting', 'خط اليد', 'caveat patrick-hand kalam indie-flower shadows-into-light architects-daughter gochi-hand schoolbell handlee reenie-beanie homemade-apple covered-by-your-grace gaegu nothing-you-could-do'],
  ['Elegant script', 'خط أنيق', 'dancing-script great-vibes allura parisienne alex-brush sacramento satisfy cookie kaushan-script pacifico lobster'],
  ['Arabic, Urdu & Pashto', 'العربية والأردية والبشتو', 'noto-nastaliq-urdu gulzar amiri noto-naskh-arabic scheherazade-new lateef vazirmatn cairo markazi-text aref-ruqaa reem-kufi'],
  ['Clean', 'بسيط', 'poppins inter montserrat open-sans nunito quicksand raleway'],
  ['Book', 'كتب', 'lora merriweather playfair-display eb-garamond cormorant-garamond libre-baskerville crimson-pro cardo im-fell-english josefin-slab'],
  ['Typewriter & fun', 'آلة كاتبة ومرح', 'special-elite courier-prime cutive-mono space-mono fredoka baloo-2 comic-neue amatic-sc permanent-marker'],
];
const PASHTO = new Set(['noto-nastaliq-urdu', 'amiri', 'noto-naskh-arabic', 'scheherazade-new', 'lateef', 'vazirmatn']);

// Nastaliq letters hang down in steps, so they are written smaller to stay on their line.
const SCALE = { 'noto-nastaliq-urdu': 0.6, gulzar: 0.7 };

if (process.argv.includes('--list')) {
  console.log(GROUPS.flatMap(([, , names]) => names.split(' ').map((n) => `@fontsource/${n}`)).join(' '));
  process.exit();
}

const require = createRequire(join(process.cwd(), 'x.js'));
const groups = GROUPS.map(([name, ar, names]) => ({ name, ar, fonts: names.split(' ').map((pkg) => {
  const home = dirname(require.resolve(`@fontsource/${pkg}/package.json`));
  const read = (file) => JSON.parse(readFileSync(join(home, file), 'utf8'));
  const { family, weights, subsets, license } = read('metadata.json'), ranges = read('unicode.json');
  if (!['OFL-1.1', 'Apache-2.0'].includes(license.type ?? license)) throw new Error(`${family}: check its licence`);
  if (!existsSync(join(ROOT, `planner/fonts/${pkg}-LICENSE`))) copyFileSync(join(home, 'LICENSE'), join(ROOT, `planner/fonts/${pkg}-LICENSE`));
  const bold = [700, 600].find((w) => weights.includes(w));
  const files = [400, bold].filter(Boolean).flatMap((weight) => ['latin-ext', 'latin', 'arabic'].filter((s) => subsets.includes(s)).map((subset) => {
    const file = `planner/fonts/${pkg}-${subset === 'latin' ? '' : `${subset}-`}${weight}.woff2`;
    if (!existsSync(join(ROOT, file))) copyFileSync(join(home, `files/${pkg}-${subset}-${weight}-normal.woff2`), join(ROOT, file));
    const bytes = readFileSync(join(ROOT, file));
    return { weight, range: ranges[subset], file, bytes: bytes.length, sha256: createHash('sha256').update(bytes).digest('hex') };
  }));
  return { family, ...(subsets.includes('arabic') && { arabic: true }), ...(PASHTO.has(pkg) && { pashto: true }), ...(SCALE[pkg] && { scale: SCALE[pkg] }), files };
}) }));
writeFileSync(join(ROOT, 'planner/writing-fonts.json'), `{"version":1,"groups":[\n${groups.map((g) =>
  `{"name":${JSON.stringify(g.name)},"ar":${JSON.stringify(g.ar)},"fonts":[\n${g.fonts.map((f) => JSON.stringify(f)).join(',\n')}\n]}`).join(',\n')}\n]}\n`);
