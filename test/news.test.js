// What people read when the app updates.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
const file = f => readFileSync(new URL('../' + f, import.meta.url), 'utf8'), list = JSON.parse(file('news.json'));

test('every release says what is new, in words that fit', () => {
  assert.equal(String(list[0].v), file('sw.js').match(/VERSION = '(\d+)'/)[1], 'add this version to the top of news.json'); assert(file('sw.js').includes("'news.json'"));
  list.forEach((x, i) => { assert(!i || x.v < list[i - 1].v, 'newest first'); assert(x.new.length > 0 && x.new.length <= 3); for (const l of x.new) assert(typeof l === 'string' && l.length <= 100 && !l.endsWith('.'), l); });
});

test('every file the app installs is one the site hands out', () => {
  const ok = file('.assetsignore').split('\n').filter(l => l.startsWith('!/')).map(l => l.slice(2)), sw = file('sw.js');
  const want = [...sw.match(/const FILES = \[(.*)\]/)[1].matchAll(/'([^']+)'/g), ...sw.match(/const ART = \[(.*)\]/)[1].matchAll(/'([^']+)'/g)].map(m => m[1]).filter(f => f !== './');
  assert(want.length > 40); for (const f of want) assert(ok.some(p => p === f || (p === '*.js' && /^[^/]+\.js$/.test(f)) || (p.endsWith('/**') && f.startsWith(p.slice(0, -2)))), `${f} is not in .assetsignore, so no phone could install the update`);
});
