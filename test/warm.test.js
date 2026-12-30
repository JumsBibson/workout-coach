import test from 'node:test';
import assert from 'node:assert/strict';
import { COOL, WARM, cooldownFor, warmupFor } from '../warm.js';
import { KIT, SORE } from '../plan.js';
import { LIB, NAMES } from '../program.js';
import { SPRITES } from '../sprites.js';

test('every workout has a warm-up that suits the person, whatever hurts', () => {
  const areas = Object.keys(SORE), kits = [new Set(), new Set(['bands']), new Set(['dumbbells']), new Set([...Object.keys(KIT), 'gym'])];
  for (const w of Object.keys(NAMES)) for (const kit of kits) for (let bits = 0; bits < 1 << areas.length; bits++) {
    const sore = areas.filter((_, i) => bits >> i & 1), l = warmupFor(w, kit, sore), ids = l.map(m => m.id);
    assert(l.length >= 3 && l.length <= 6, `${w} ${sore}`); assert.equal(new Set(ids).size, l.length); assert.equal(ids[0], 'walk');
    for (const m of l) { assert(![...m.avoid].some(a => sore.includes(a)), `${m.id} with sore ${sore}`); assert(m.needs.every(k => kit.has(k))); }
  }
});
test('warm-up moves have pictures and are at least as careful as the same exercise in a plan', () => {
  for (const [id, m] of Object.entries(WARM)) {
    assert(SPRITES.includes(m.pose), id); assert(m.name && m.amount && m.tip); assert([...m.avoid].every(a => SORE[a]));
    if (LIB[m.pose]) { assert([...LIB[m.pose].avoid].every(a => m.avoid.includes(a)), id); assert(LIB[m.pose].needs.every(k => m.needs.includes(k)), id); }
  }
});
test('leg days warm up the legs and upper days the shoulders', () => {
  const ids = w => warmupFor(w, new Set(['bands'])).map(m => m.id);
  for (const w of ['lowerA', 'lowerB', 'legs']) assert(ids(w).includes('squats') && ids(w).includes('swings') && !ids(w).includes('arms'));
  for (const w of ['upperA', 'upperB', 'push', 'pull']) assert(ids(w).includes('arms') && ids(w).includes('blades') && !ids(w).includes('squats'));
});
test('every workout ends with stretches for what it trained, and none for anywhere sore', () => {
  const areas = Object.keys(SORE), ids = (w, sore) => cooldownFor(w, sore).map(m => m.id);
  for (const w of Object.keys(NAMES)) for (let bits = 0; bits < 1 << areas.length; bits++) {
    const sore = areas.filter((_, i) => bits >> i & 1), l = ids(w, sore); assert.equal(l[0], 'walk'); assert.equal(l.at(-1), 'breathe'); assert(l.length <= 6 && new Set(l).size === l.length);
    for (const id of l) assert(![...COOL[id].avoid].some(a => sore.includes(a)), `${id} with sore ${sore}`); if (sore.length < 2) assert(l.length >= 4, `${w} ${sore}`);
  }
  for (const w of ['lowerA', 'lowerB', 'legs']) assert(ids(w).includes('quad') && ids(w).includes('ham')); for (const w of ['upperA', 'upperB', 'push', 'pull']) assert(ids(w).includes('chest') && !ids(w).includes('quad'));
  for (const [id, m] of Object.entries(COOL)) assert(SPRITES.includes(m.pose) && m.name && m.amount && m.tip && [...m.avoid].every(a => SORE[a]), id);
});
