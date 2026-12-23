// Renders the moving stickers to looping, transparent WebP files.
//   node tools/motion_stickers/build.mjs <frames folder> [pack or sticker id ...]
// then python3 tools/motion_stickers/encode.py <frames folder>
import { createRequire } from 'node:module';
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { cpus } from 'node:os';
import { begin, svg } from './lib.mjs';
import { packs, trending } from './packs.mjs';

const { chromium } = createRequire(import.meta.url)('playwright');
const FRAMES = 24;
/** Lettering faces from planner/fonts (all SIL Open Font License). */
const FONTS = { Pacifico: 'pacifico-400', Lobster: 'lobster-400', 'Great Vibes': 'great-vibes-400', Creepster: 'creepster-400', Bangers: 'bangers-400', Monoton: 'monoton-400', Limelight: 'limelight-400', Chewy: 'chewy-400', Righteous: 'righteous-400', 'Yeseva One': 'yeseva-one-400', 'Mountains of Christmas': 'mountains-of-christmas-700', Baloo: 'baloo-2-700', 'Press Start 2P': 'press-start-2p-400', 'Bebas Neue': 'bebas-neue-400', 'Permanent Marker': 'permanent-marker-400', Fredoka: 'fredoka-600', Orbitron: 'orbitron-700', 'Bowlby One': 'bowlby-one-400', 'Caveat Brush': 'caveat-brush-400', 'Kaushan Script': 'kaushan-script-400', Audiowide: 'audiowide-400', 'Abril Fatface': 'abril-fatface-400', Satisfy: 'satisfy-400', Rye: 'rye-400', 'Special Elite': 'special-elite-400', 'Cinzel Decorative': 'cinzel-decorative-700' };
const faces = Object.entries(FONTS).map(([name, file]) => `@font-face{font-family:'${name}';src:url(data:font/woff2;base64,${readFileSync(new URL(`../../planner/fonts/${file}.woff2`, import.meta.url), 'base64')})}`).join('');
const [out, ...only] = process.argv.slice(2);
if (!out) throw new Error('usage: build.mjs <frames folder> [ids]');
const jobs = packs.flatMap(([pack, , list]) => list.map(([id, , fn]) => ({ pack, id, fn })))
  .filter(j => !only.length || only.includes(j.pack) || only.includes(j.id));

mkdirSync(out, { recursive: true });
writeFileSync(`${out}/packs.json`, JSON.stringify({ trending, packs: packs.map(([id, label, list]) => ({ id, label, stickers: list.map(([id, label]) => ({ id, label })) })) }));

const browser = await chromium.launch();
await Promise.all(Array.from({ length: cpus().length }, async () => {
  const page = await browser.newPage({ viewport: { width: 512, height: 512 } });
  await page.setContent(`<style>${faces}body{margin:0;background:none}svg{display:block}</style><div id="a"></div>`);
  await page.evaluate(() => Promise.all([...document.fonts].map(f => f.load())));
  for (let job; (job = jobs.shift());) {
    const dir = `${out}/${job.pack}/${job.id}`;
    mkdirSync(dir, { recursive: true });
    for (let f = 0; f < FRAMES; f++) {
      begin();
      const art = [job.fn(f / FRAMES)].flat(9).join('');
      await page.evaluate(async s => { document.getElementById('a').innerHTML = s; await document.fonts.ready; }, svg(art));
      writeFileSync(`${dir}/${String(f).padStart(2, '0')}.png`, await page.screenshot({ omitBackground: true }));
    }
  }
}));
await browser.close();
