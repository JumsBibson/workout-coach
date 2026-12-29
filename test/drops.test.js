// Drop sets, and how far the weight goes up.
import test from 'node:test';
import assert from 'node:assert/strict';
import * as C from '../coach.js';
import { buildPlan, ownPlan, ownProblem, FOCUS } from '../plan.js';
import { PROGRAM, LIB, useProgram } from '../program.js';

const S = (w, ...r) => r.map(x => ({ w, r: x })), kg = { unit: 'kg', bar: 20, step: 2.5, sets: 3, lo: 4, hi: 6 };
test('someone well past the range gets a bigger jump', () => {
  const up = (e, ...s) => C.nextTarget(e, S(...s)).sets[0].w;
  assert.equal(up(kg, 80, 6, 6, 6), 82.5); assert.equal(up(kg, 80, 7, 7, 7), 82.5); assert.equal(up(kg, 80, 12, 12, 12), 90); assert.equal(up(kg, 80, 12, 12, 6), 82.5, 'the weakest set decides');
  assert.equal(up(kg, 80, 30, 30, 30), 90, 'never more than 15%'); assert.match(C.nextTarget(kg, S(80, 12, 12, 12)).why, /well past 6/); assert.equal(C.nextTarget(kg, S(80, 12, 12, 3)).up, false);
  assert.equal(up({ ...kg, bar: 0, unit: 'hand', step: 2, lo: 8, hi: 12 }, 8, 20, 20, 20), 10, 'light dumbbells still go up a step'); assert.equal(up({ ...kg, unit: 'body' }, 0, 12, 12, 12), 5); assert.equal(up({ ...kg, unit: 'stack', step: 1 }, 8, 7, 7, 7), 9);
  // The new weight should be one they can do for the bottom of the range
  for (const w of [30, 60, 100, 180]) for (let r = 6; r < 25; r++) { const n = up(kg, w, r, r, r); assert(n > w && (n <= w * 1.15 + 1e-6 || n === w + 2.5)); if (n > w + 2.5) assert(n * (1 + 6 / 30) <= w * (1 + r / 30)); }
});
test('a drop set is kept, and changes nothing else', () => {
  const me = { mode: 'full', sex: 'm', age: 30, cm: 180, kg: 80, goal: 'strong', level: 'exp', place: 'gym', kit: [], days: [1, 2, 4, 5], mins: 60, sports: [], sportDays: {}, sore: [], hurt: [], split: 'mix', focus: [] }, s = C.emptyState(); Object.assign(s, { me, program: buildPlan(me), planFrom: '2027-02-01', sports: [] }); useProgram(s.program);
  const e = PROGRAM.upperA.ex[0], sets = Array.from({ length: e.sets }, () => ({ w: 80, r: 6 })), mk = l => ({ ...structuredClone(s), sessions: [{ id: 'a', date: '2027-02-01', workout: 'upperA', done: true, note: '', entries: [{ id: e.id, note: '', sets: l }] }] });
  const plain = mk(sets), drop = mk(sets.map((x, i) => i === e.sets - 1 ? { ...x, drops: [{ w: 62.5, r: 10 }, { w: 50, r: 12 }] } : x));
  assert.deepEqual(C.targetFor(drop, C.resolve(drop, e)), C.targetFor(plain, C.resolve(plain, e))); assert.deepEqual(C.progress(drop), C.progress(plain)); assert.deepEqual(C.bestSet(drop, e).w, 80);
  assert.match(C.setsText(e, drop.sessions[0].entries[0].sets), /x 6, 6, 6, 6 \+ drop 62\.5 kg x 10, 50 kg x 12$/); assert(!C.setsText(e, C.targetFor(drop, C.resolve(drop, e)).sets).includes('drop'));
  assert.deepEqual(C.validate(JSON.parse(JSON.stringify(drop))).sessions[0].entries[0].sets, drop.sessions[0].entries[0].sets, 'kept in a backup'); const bad = mk([{ w: 80, r: 6, drops: 'x' }]); assert.throws(() => C.validate(bad));
});
test('the next drop is about a fifth lighter, never above the last one', () => {
  assert.deepEqual(C.nextDrop(kg, { w: 80, r: 10 }), { w: 62.5, r: 10 }); assert.deepEqual(C.nextDrop(kg, { w: 80, r: 10, drops: [{ w: 62.5, r: 8 }] }), { w: 50, r: 8 });
  for (const e of Object.values(LIB)) if (e.unit !== 'reps') for (const w of [30, 60]) assert(C.nextDrop(e, { w, r: 8 }).w < w, e.id); assert.equal(C.nextDrop({ ...kg, unit: 'body' }, { w: 10, r: 8 }).w, 0);
});
test('10-12 can be picked when building a workout', () => {
  const b = [{ name: 'A', days: [1], ex: [{ id: 'bench', sets: 3, lo: 10, hi: 12 }] }]; assert(!ownProblem(b)); assert.equal(Object.values(ownPlan(b).ex)[0][0].lo, 10);
});
test('a suggested plan never asks for more than 4 sets, and an older one is brought down', () => {
  const me = { mode: 'full', sex: 'm', age: 30, cm: 180, kg: 80, goal: 'strong', level: 'exp', place: 'gym', kit: [], days: [1, 2, 4, 5], mins: 60, sports: [], sportDays: {}, sore: [], hurt: [], split: 'mix', focus: [] }, sum = p => Object.values(p.ex).flat().reduce((n, e) => n + e.sets, 0), none = buildPlan(me);
  for (const split of ['mix', 'parts']) for (const days of [[1, 3, 5], [1, 2, 4, 5], [1, 2, 3, 4, 5]]) for (const a of Object.keys(FOCUS)) for (const b of Object.keys(FOCUS)) { const p = buildPlan({ ...me, split, days, focus: [...new Set([a, b])] }); assert(Object.values(p.ex).flat().every(e => e.sets <= 4)); }
  const p = buildPlan({ ...me, focus: ['chest', 'back'] }); assert(sum(p) > sum(none), 'a focus still adds sets');
  const s = C.emptyState(), old = structuredClone(p); old.ex.upperA[0].sets = 5; Object.assign(s, { me, program: old, sports: [] }); assert.equal(C.validate(structuredClone(s)).program.ex.upperA[0].sets, 4);
  assert.equal(C.validate(structuredClone({ ...s, me: { ...me, mode: 'own' } })).program.ex.upperA[0].sets, 5, 'their own choice stays');
});
test('iso-lateral machines can be swapped to in a full gym, and only there', async () => {
  const { similar, pictureOf, PARTS } = await import('../program.js'), { kitOf, buildPlan: plan } = await import('../plan.js'), { SPRITES } = await import('../sprites.js'), iso = Object.keys(LIB).filter(k => k.startsWith('iso-')); assert.equal(iso.length, 8);
  assert(['iso-press', 'iso-incline', 'iso-decline'].every(k => similar('incline-db').includes(k))); assert(similar('cs-row').includes('iso-row')); const listed = Object.values(PARTS).flat();
  for (const k of iso) { assert(listed.includes(k) && pictureOf(k) === ({ 'iso-leg-press': 'leg-press', 'iso-incline': 'iso-decline' }[k] || k) && SPRITES.includes(pictureOf(k)), k); assert(LIB[k].needs.includes('gym')); assert.equal(C.weightText(LIB[k], 40), '40 kg per side'); }
  assert.deepEqual(iso.map(C.laneOf), [0, 0, 0, 1, 1, 1, 0, 2]); assert.equal(C.weightText(LIB['db-bench'], 20), '20 kg per hand');
  assert(!kitOf({ place: 'home', kit: ['dumbbells', 'bench'] }).has('gym'));
});
