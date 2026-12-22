// Checks docs/apps.js: unique ids, and an icon and three screens for every app.
import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import { createRequire } from 'node:module';
const docs = new URL('../docs/', import.meta.url);
const chapters = createRequire(import.meta.url)('../docs/apps.js');
const apps = chapters.flatMap(c => c.apps);
const ids = [...chapters, ...apps].map(x => x.id);
assert.equal(new Set(ids).size, ids.length, 'ids must be unique');
for (const { id } of apps)
  for (const f of [`icons/${id}.webp`, `img/${id}-1.webp`, `img/${id}-2.webp`, `img/${id}-3.webp`]) assert.ok(existsSync(new URL(f, docs)), `missing docs/${f}`);
console.log(`${apps.length} apps, all images present`);
