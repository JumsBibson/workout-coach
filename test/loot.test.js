import test from 'node:test';
import assert from 'node:assert/strict';
import * as L from '../loot.js';
import * as C from '../coach.js';
import { cleanLook, sprite, LOOK } from '../sprites.js';

test('art is complete and every row lines up', () => {
  for (const [n, , rows] of L.BOSSES) assert.equal(new Set(rows.map(r => r.length)).size, 1, n);
  for (const [n, , rows] of Object.values(L.PETS)) assert.equal(new Set(rows.map(r => r.length)).size, 1, n);
  for (const f of [...L.FOODS, ...L.SHAKE]) assert.equal(new Set(f.map(r => r.length)).size, 1);
  for (const top of Object.keys(L.HATS)) assert.notEqual(sprite('cheer', 'upperA', { ...LOOK, top }), sprite('cheer', 'upperA', LOOK), top);
});
test('a warm-up then a boss every week, with a different boss each time', () => {
  assert.deepEqual([0, 1, 2, 3].map(n => L.stageFor(n).id), ['catch', 'rope', 'smash', 'catch']);
  assert.equal(new Set([...Array(8)].map((_, i) => L.stageFor(i).foe)).size, 8); assert.match(L.stageFor(9).foe, /returns/); assert.equal(L.bossOf(L.stageFor(1)).id, 'boss');
  assert.equal(L.stageFor(3, true).id, 'rush');
  const w = [...Array(400)].map((_, i) => L.isRush(C.addDays('2026-12-21', i * 7))), k = w.filter(Boolean).length; assert.ok(k > 60 && k < 140, k); assert.ok(!w.some((x, i) => x && w[i + 1]));
});
test('chests always give EXP, never repeat, and are never empty three times running', () => {
  const s = C.emptyState(); let gap = 0, week = '2027-01-04';
  for (let i = 0; i < 80; i++, week = C.addDays(week, 7)) {
    const g = C.rollChest(s, i % 2); assert.ok(g.xp >= 50 && g.xp <= 150); const full = C.ownedLoot(s).length === Object.keys(L.LOOT).length;
    if (!full) { gap = g.item ? 0 : gap + 1; assert.ok(gap < 3); } s.games[week] = [g.xp, g.item];
  }
  const all = C.ownedLoot(s); assert.equal(new Set(all).size, all.length); assert.equal(all.length, Object.keys(L.LOOT).length);
  assert.equal(C.progress(s).level, 1); assert.ok(C.progress(s).xp > 4000);
  assert.deepEqual(C.validate(JSON.parse(JSON.stringify(s))).games, s.games);
});
test('a full week earns one stage, and an opened chest is kept and survives syncing', () => {
  const s = C.emptyState(); s.banked = ['2027-01-04', '2027-01-11']; assert.equal(C.stagesWaiting(s).length, 2); assert.equal(C.nextStage(s, '2027-01-20').week, '2027-01-04');
  const other = structuredClone(s); s.games['2027-01-04'] = [100, 'pet:cat']; other.games['2027-01-11'] = [50, null]; assert.equal(C.stagesWaiting(s).length, 1);
  assert.equal(Object.keys(C.merge(s, other).games).length, 2); assert.ok(C.loses(s, other));
  s.banked = []; assert.deepEqual(C.ownedLoot(s), ['pet:cat']);
  const bad = C.validate({ ...C.emptyState(), games: { x: [1], '2027-01-04': [9e9, null], '2027-01-11': [50, 'pet:lion'] } }).games; assert.deepEqual(bad, { '2027-01-11': [50, null] });
  assert.equal(cleanLook({ top: 'cap', pet: 'cat' }).pet, 'cat'); assert.equal(cleanLook({ pet: 'lion' }).pet, undefined);
});
test('every game and boss has its own tune, and each one is written correctly', async () => {
  const { TUNES } = await import('../music.js'), ids = [...L.GAMES, L.RUSH].map(g => g[0]).concat(L.BOSSES.map((_, i) => `boss${i}`)); assert.deepEqual(Object.keys(TUNES).sort(), ids.sort());
  for (const [id, t] of Object.entries(TUNES)) { assert.equal(t.lead.length, 8, id); assert.equal(t.chords.length, 8, id); for (const r of t.lead) { assert.equal(r.length, t.drums.length, id + r); assert.match(r, /^[1-9abc.-]+$/); } }
  assert.equal(new Set(Object.values(TUNES).map(t => t.lead.join())).size, 12);
});
