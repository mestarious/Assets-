// Renders the moving stickers to looping, transparent WebP files.
//   node tools/motion_stickers/build.mjs <frames folder> [pack or sticker id ...]
// then python3 tools/motion_stickers/encode.py <frames folder>
import { createRequire } from 'node:module';
import { mkdirSync, writeFileSync } from 'node:fs';
import { cpus } from 'node:os';
import { begin, svg } from './lib.mjs';
import { packs, trending } from './packs.mjs';

const { chromium } = createRequire(import.meta.url)('playwright');
const FRAMES = 24;
const [out, ...only] = process.argv.slice(2);
if (!out) throw new Error('usage: build.mjs <frames folder> [ids]');
const jobs = packs.flatMap(([pack, , list]) => list.map(([id, , fn]) => ({ pack, id, fn })))
  .filter(j => !only.length || only.includes(j.pack) || only.includes(j.id));

mkdirSync(out, { recursive: true });
writeFileSync(`${out}/packs.json`, JSON.stringify({ trending, packs: packs.map(([id, label, list]) => ({ id, label, stickers: list.map(([id, label]) => ({ id, label })) })) }));

const browser = await chromium.launch();
await Promise.all(Array.from({ length: cpus().length }, async () => {
  const page = await browser.newPage({ viewport: { width: 512, height: 512 } });
  await page.setContent('<style>body{margin:0;background:none}svg{display:block}</style><div id="a"></div>');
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
