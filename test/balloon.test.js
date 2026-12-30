import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
const art = JSON.parse(readFileSync(new URL('../hd/blend.json', import.meta.url)));
test('every balloon fits its picture and hangs above where it is tied', () => {
  let n = 0; for (const set of ['man', 'fem']) for (const s of art.bal[set].split(' ')) { const [, id, x, y] = /^(.+):(\d+),(\d+)$/.exec(s), p = art[set][id]; n++; assert.ok(p, id); assert.ok(+x + 9 <= p.w && +y + 12 < p.f[0].H[1], `${id} ${x},${y}`); }
  assert.ok(n > 100); for (const id of ['skip', 'hooray', 'herolift', 'hero', 'hifive']) assert.match(art.bal.man, new RegExp(`(^| )${id}:`));
});
