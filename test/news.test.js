// What people read when the app updates.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
const file = f => readFileSync(new URL('../' + f, import.meta.url), 'utf8'), list = JSON.parse(file('news.json'));

test('every release says what is new, in words that fit', () => {
  assert.equal(String(list[0].v), file('sw.js').match(/VERSION = '(\d+)'/)[1], 'add this version to the top of news.json'); assert(file('sw.js').includes("'news.json'"));
  list.forEach((x, i) => { assert(!i || x.v < list[i - 1].v, 'newest first'); assert(x.new.length > 0 && x.new.length <= 3); for (const l of x.new) assert(typeof l === 'string' && l.length <= 100 && !l.endsWith('.'), l); });
});
