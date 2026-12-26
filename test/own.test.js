import test from 'node:test';
import assert from 'node:assert/strict';
import * as P from '../plan.js';
import * as C from '../coach.js';
import * as Q from '../setup.js';
import { PARTS, LIB, focus, bigLift, goodProgram, useProgram, PROGRAM } from '../program.js';
import { warmupFor } from '../warm.js';
const ex = (...ids) => ids.map(id => Q.ownEx(id, 'build')), W = (name, days, ...ids) => ({ name, days, ex: ex(...ids) });

test('every exercise can be picked, once', () => { assert.deepEqual(Object.values(PARTS).flat().sort(), Object.keys(LIB).sort()); });
test('a home-made week becomes a normal plan', () => {
  const p = P.ownPlan([W('Leg day', [1], 'squat', 'rdl', 'calf'), W('Arms', [3], 'curl', 'pushdown'), W('', [5], 'bench', 'pushup'), W('Rows <b>', [6, 0], 'bar-row', 'pullup')]);
  assert(goodProgram(p)); assert.deepEqual(p.week, ['pull', 'legs', 'rest', 'upperA', 'rest', 'push', 'pull']);
  assert.deepEqual(p.names, { legs: 'Leg day', upperA: 'Arms', push: 'Workout 3', pull: 'Rows b' }); assert.deepEqual(p.ex.legs.map(e => e.main), [true, true, false]);
});
test('any mix of six workouts fits, each with a warm-up', () => {
  for (const id of Object.keys(LIB)) { const p = P.ownPlan([...Array(6)].map((_, i) => W(`W${i}`, [i], id))); assert(goodProgram(p), id); assert.equal(Object.keys(p.ex).length, 6); for (const k of Object.keys(p.ex)) assert(warmupFor(k, new Set()).length > 2); }
  assert.equal(focus(['squat', 'bench']), 'full'); assert.equal(focus(['crunch']), 'full'); assert(bigLift('bench') && !bigLift('curl') && !bigLift('leg-ext'));
});
test('problems are caught before saving', () => {
  assert.match(P.ownProblem([W('', [1])]), /Add an exercise to Workout 1/); assert.match(P.ownProblem([W('Arms', [], 'curl')]), /Pick a day for Arms/);
  assert.match(P.ownProblem([W('Arms', [1], 'curl'), W('arms', [2], 'curl')]), /Rename/); assert.equal(P.ownProblem([W('A', [1], 'curl'), W('B', [2], 'curl')]), '');
});
test('names survive a backup, stay on old sessions, and are cleaned', () => {
  const p = P.ownPlan([W('Leg day', [1], 'squat')]), s = { ...C.emptyState(), program: p, me: { mode: 'own', sex: 'm', age: 30, cm: 180, kg: 80, goal: 'fit', place: 'gym', days: [1] }, sessions: [{ id: '1', date: '2027-01-04', workout: 'legs', name: 'Old legs', plan: p.ex.legs, done: true, entries: [{ id: 'squat', sets: [{ w: 60, r: 8 }] }] }] };
  const v = C.validate(JSON.parse(JSON.stringify(s))); assert.equal(v.program.names.legs, 'Leg day'); assert.equal(v.sessions[0].name, 'Old legs'); assert.equal(v.me.mode, 'own');
  useProgram(v.program); assert.equal(PROGRAM.legs.name, 'Leg day'); assert.match(C.toMarkdown(v, '2027-01-05'), /: Old legs/); useProgram(null);
  const bad = C.validate({ ...JSON.parse(JSON.stringify(s)), program: { ...p, names: { legs: '<img src=x>', nope: 'x', push: 4 } }, sessions: [{ ...s.sessions[0], name: '<i>' + 'x'.repeat(50) }] });
  assert.doesNotMatch(JSON.stringify([bad.program.names, bad.sessions[0].name]), /[<>]|nope/); assert(bad.sessions[0].name.length <= P.OWN_NAME);
});
