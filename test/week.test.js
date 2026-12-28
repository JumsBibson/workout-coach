import test from 'node:test';
import assert from 'node:assert/strict';
import * as C from '../coach.js';
import { PROGRAM, useProgram } from '../program.js';
import { buildPlan, cleanAnswers, LEVELS } from '../plan.js';

const M = '2027-02-08', day = n => C.addDays(M, n);
const setup = (days = [1, 3, 5]) => { useProgram(buildPlan(cleanAnswers({ sex: 'f', age: 30, cm: 168, kg: 65, goal: 'build', mode: 'full', level: Object.keys(LEVELS)[2], place: 'gym', days, mins: 60, split: 'mix' }))); };
const does = (d, w, part = 1) => ({ id: d + w, date: d, workout: w, light: false, note: '', done: true, entries: PROGRAM[w].ex.slice(0, Math.ceil(PROGRAM[w].ex.length * part)).map(e => ({ id: e.id, done: true, sets: [] })) });
const log = (sessions, overrides = {}) => ({ ...C.emptyState(), sports: [], planFrom: '2027-01-04', sessions, overrides });
const full = s => C.weekProgress(s, M).full;

test('a full week needs every planned workout, on any day', () => {
  setup(); const [a, b, c] = [0, 2, 4].map(n => C.planFor(log([]), day(n))), rest = [does(day(2), b), does(day(4), c)];
  assert(full(log([does(day(0), a), ...rest]))); assert(!full(log(rest)));
  assert(full(log([does(day(1), a), ...rest], { [day(1)]: a }))); // moved by hand, without setting Monday to rest
  assert(full(log([does(day(0), a), does(day(2), b), does(day(3), c)]))); // done early
  assert(!full(log(rest, { [day(0)]: 'rest' }))); assert(!full(log([does(day(2), b)], { [day(0)]: 'rest', [day(4)]: 'rest' })));
  assert(full(log([does(day(0), b), ...rest], { [day(0)]: b }))); // chose a different workout that day
  assert(!full(log([does(day(0), a, .5), ...rest])));
  assert(!full(log([does(day(0), a), does(day(2), b), does(day(7), c)]))); // next week is next week
  const old = '2026-12-21', o = { ...log([does(C.addDays(old, 2), b), does(C.addDays(old, 4), c)], { [old]: 'rest' }), planFrom: '2026-12-01' }; assert(C.weekProgress(o, old).full); // earlier weeks keep the old rule
  useProgram(null);
});
test('a missed workout can be done today, moved or let go', () => {
  setup(); const [a, b, c] = [0, 2, 4].map(n => C.planFor(log([]), day(n)));
  let s = log([]); assert.deepEqual(C.missed(s, day(0)), []); assert.deepEqual(C.missed(s, day(1)), [{ w: a, date: day(0) }]);
  assert.equal(C.moveTo(s, C.missed(s, day(1))[0], day(1), day(1)), null); assert.equal(C.planFor(s, day(1)), a); assert.equal(C.planFor(s, day(0)), 'rest'); assert.deepEqual(C.missed(s, day(1)), []);
  assert.deepEqual(C.missed(s, day(2)), [{ w: a, date: day(1) }]); // missed again, so it asks again
  assert.equal(C.moveTo(s, C.missed(s, day(2))[0], day(2), day(2)), day(3)); assert.deepEqual([2, 3, 4].map(n => C.planFor(s, day(n))), [a, b, c]);
  s.sessions = [does(day(2), a), does(day(3), b), does(day(4), c)]; assert(full(s)); assert.deepEqual(C.missed(s, day(6)), []);
  s = log([]); assert.equal(C.missed(s, day(6)).length, 3); assert.equal(C.moveTo(s, C.missed(s, day(6))[0], day(6), day(6)), null); assert.deepEqual(C.freeDays(s, day(6)), []);
  assert.equal(C.moveTo(s, C.missed(s, day(6))[0], day(6), day(6)), false); // no room left
  assert.deepEqual(C.missed(log([]), day(7)), []); useProgram(null);
});
test('moving never loses or doubles a workout, whatever the plan', () => {
  for (const days of [[1, 2], [1, 3, 5], [1, 2, 4, 5], [1, 2, 3, 5, 6], [0, 3, 6]]) { setup(days); const want = [0, 1, 2, 3, 4, 5, 6].map(n => C.planFor(log([]), day(n))).filter(w => w !== 'rest').sort();
    for (let t = 1; t < 7; t++) { const s = log([]); for (let k = 0; k < 7; k++) { const x = C.missed(s, day(t))[0]; if (!x || C.moveTo(s, x, day(t), day(t)) === false) break; assert.deepEqual([0, 1, 2, 3, 4, 5, 6].map(n => C.planFor(s, day(n))).filter(w => w !== 'rest').sort(), want); } } }
  useProgram(null);
});
test('a workout can be moved before its day comes', () => {
  setup(); const [a, b, c] = [0, 2, 4].map(n => C.planFor(log([]), day(n))), s = log([does(day(0), a)]);
  assert.equal(C.moveTo(s, { w: c, date: day(4) }, day(5), day(1)), null); assert.equal(C.planFor(s, day(4)), 'rest'); assert.equal(C.planFor(s, day(5)), c); assert.deepEqual(C.missed(s, day(5)).map(x => x.w), [b]);
  s.sessions.push(does(day(2), b), does(day(5), c)); assert(full(s)); assert.deepEqual(C.missed(s, day(6)), []); useProgram(null);
});
test('fewer days are suggested only after two weeks trained but unfinished', () => {
  setup(); const [a, b, c] = [0, 2, 4].map(n => C.planFor(log([]), day(n))), w = (n, ...l) => l.map(([d, x]) => does(day(n + d), x));
  assert.equal(C.tooMany(log([...w(0, [0, a]), ...w(7, [0, a], [2, b])]), day(14)), 3); assert.equal(C.tooMany(log([...w(0, [0, a], [2, b], [4, c]), ...w(7, [0, a])]), day(14)), null);
  assert.equal(C.tooMany(log(w(0, [0, a])), day(14)), null); assert.equal(C.tooMany({ ...log([...w(0, [0, a]), ...w(7, [0, a])]), planFrom: day(2) }, day(14)), null); useProgram(null);
});
