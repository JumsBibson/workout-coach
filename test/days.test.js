import test from 'node:test';
import assert from 'node:assert/strict';
import * as C from '../coach.js';
import * as K from '../week.js';
import { LIB, PROGRAM, WEEK, useProgram, goodProgram } from '../program.js';
import { buildPlan, kitOf, sparing, KIT, SORE } from '../plan.js';
import { freshWeeks } from '../fresh.js';

const me = o => ({ mode: 'full', sex: 'f', age: 30, cm: 170, kg: 70, goal: 'build', level: 'some', place: 'gym', kit: [], days: [1, 2, 4, 5], mins: 60, sports: [], sportDays: {}, sore: [], hurt: [], split: 'mix', focus: [], ...o });
const start = '2027-02-01';
const log = (s, date, w) => s.sessions.push({ id: date, date, workout: w, done: true, note: '', ...(s.program && { plan: s.program.ex[w] }), entries: PROGRAM[w].ex.map(e => ({ id: e.id, note: '', sets: Array.from({ length: e.sets }, () => ({ w: e.unit === 'reps' ? 0 : 20, r: e.lo })) })) });
function make(a = me(), weeks = 2) {
  const s = C.emptyState(); Object.assign(s, { me: a, program: buildPlan(a), planFrom: start, sports: [], onboarded: true }); useProgram(s.program);
  for (let i = 0; i < weeks; i++) s.program.week.forEach((w, d) => { if (w !== 'rest') log(s, C.addDays(start, i * 7 + (d + 6) % 7), w); });
  return [s, C.addDays(start, weeks * 7)];
}
test('Lower B can become Upper C, with different lifts, and the rest is untouched', () => {
  const [s, t] = make(), q = K.draftWeek(s), before = structuredClone(s); assert.equal(K.changed(q), false);
  assert.ok(K.setNew(q, 5, 'upper', s.me)); assert.deepEqual(s, before, 'nothing changes before saving'); const k = q.week[5]; assert.equal(q.names[k], 'Upper C');
  assert.ok(q.ex[k].filter(e => ![...q.ex.upperA, ...q.ex.upperB].some(x => x.id === e.id)).length >= 3);
  const weeks = C.fullWeeks(s).length, xp = C.xp?.(s); K.startPlan(s, K.planOf(q), t); useProgram(s.program); assert.ok(goodProgram(s.program)); assert.equal(weeks, 2);
  assert.deepEqual(Object.values(PROGRAM).map(w => w.name).sort(), ['Lower A', 'Upper A', 'Upper B', 'Upper C']); assert.equal(PROGRAM[WEEK[5]].name, 'Upper C'); assert.deepEqual(s.program.ex.upperA, before.program.ex.upperA);
  assert.equal(C.fullWeeks(s).length, 2, 'weeks already won stay won'); assert.deepEqual(s.sessions, before.sessions); if (xp !== undefined) assert.equal(C.xp(s), xp);
  assert.equal(freshWeeks(s, t), 2, 'the 12 weeks carry on'); const back = C.validate(JSON.parse(JSON.stringify(s))); assert.deepEqual(back.program, s.program);
});
test('cardio leaves a tick box on that day, and the boss needs what is left', () => {
  const [s, t] = make(), q = K.draftWeek(s); K.setActivity(q, 5, 'running'); K.startPlan(s, K.planOf(q), t); useProgram(s.program); assert.equal(WEEK[5], 'rest'); assert.ok(!PROGRAM.lowerB); assert.deepEqual(s.sportDays.running, [5]); assert.deepEqual(C.activitiesOn(s, C.addDays(t, 4)), ['running']);
  log(s, t, 'upperA'); log(s, C.addDays(t, 1), 'lowerA'); assert.equal(C.weekProgress(s, t).full, false); log(s, C.addDays(t, 3), 'upperB'); assert.equal(C.weekProgress(s, t).full, false, 'the run counts'); s.act.running = { [C.addDays(t, 5)]: true }; assert.equal(C.weekProgress(s, t).full, true, 'on any day that week');
  const z = K.draftWeek(s); K.toggleOff(z, 5, 'running'); K.setNew(z, 5, 'lower', s.me); assert.equal(z.names[z.week[5]], 'Lower B'); K.startPlan(s, K.planOf(z), C.addDays(t, 7)); assert.deepEqual(s.sportDays.running, []);
});
test('changing it halfway through a week keeps the boss within reach', () => {
  const [s, t] = make(); log(s, t, 'upperA'); log(s, C.addDays(t, 1), 'lowerA'); const thu = C.addDays(t, 3), q = K.draftWeek(s); log(s, thu, 'upperB'); K.setNew(q, 5, 'upper', s.me); K.startPlan(s, K.planOf(q), thu); useProgram(s.program);
  assert.equal(s.planFrom, C.addDays(thu, 1)); log(s, C.addDays(thu, 1), WEEK[5]); assert.equal(C.weekProgress(s, t).full, true); assert.equal(C.fullWeeks(s).length, 3);
});
test('every new workout suits the person, for any equipment and sore spot', () => {
  for (const place of ['gym', 'home', 'none']) for (const kit of place === 'home' ? [['dumbbells'], ['bands'], Object.keys(KIT)] : [[]]) for (const sore of [[], ...Object.keys(SORE).map(k => [k])]) for (const level of ['fresh', 'exp']) {
    const a = me({ place, kit, sore, level, days: [1, 3, 5] }), [s] = make(a, 0), can = Object.keys(K.KINDS).filter(k => K.works(k, a)); assert.ok(can.includes('full'), `${place} ${sore}`);
    for (const k of can) { const q = K.draftWeek(s); assert.ok(K.setNew(q, 2, k, a)); const l = q.ex[q.week[2]]; assert.ok(l.length >= 4 && l.length <= 6); assert.equal(new Set(l.map(e => e.id)).size, l.length);
      for (const e of l) assert.ok(LIB[e.id].needs.every(x => kitOf(a).has(x)) && ![...LIB[e.id].avoid].some(x => sparing(a).includes(x)), `${e.id} ${place} ${sore}`); }
  }
});
test('changing your mind leaves nothing behind, and silly weeks are stopped', () => {
  const [s] = make(), q = K.draftWeek(s), keys = Object.keys(q.ex); for (const k of Object.keys(K.KINDS)) assert.ok(K.setNew(q, 5, k, s.me)); K.setWorkout(q, 5, 'lowerB'); assert.deepEqual(Object.keys(q.ex), keys); assert.equal(K.changed(q), false);
  for (const d of [1, 2, 4, 5]) K.setRest(q, d); assert.match(K.weekProblem(q), /at least one/); for (let d = 0; d < 7; d++) K.setWorkout(q, d, 'upperA'); assert.match(K.weekProblem(q), /without a workout/);
  const z = K.draftWeek(s); assert.deepEqual(K.hints(z), K.hints(K.draftWeek(s))); K.setNew(z, 2, 'upper', s.me); K.setNew(z, 5, 'upper', s.me); assert.ok(K.hints(z).some(h => h.includes('legs'))); assert.ok(K.hints(z).some(h => h.includes('upper body work two days')));
});
const cut = (s, days) => { const q = K.draftWeek(s); for (const d of days) K.setRest(q, d); return K.planOf(q); };
test('cutting the week short is no shortcut to the boss', () => {
  let [s, t] = make(); const n = cut(s, [2, 4, 5]); assert.equal(K.shortBy(s, n, t), 3); assert.equal(K.shortBy(s, cut(s, [5]), t), 1);
  const q = K.draftWeek(s); K.setNew(q, 5, 'upper', s.me); assert.equal(K.shortBy(s, K.planOf(q), t), 0, 'a straight swap is fine'); K.setActivity(q, 2, 'cycling'); assert.equal(K.shortBy(s, K.planOf(q), t), 0, 'so is cardio');
  // Moving the days about, or changing after missing one, doesn't lose any either
  const wed = C.addDays(t, 2), z = K.draftWeek(s); K.setRest(z, 5); K.setWorkout(z, 1, 'lowerB'); log(s, t, 'upperA'); log(s, C.addDays(t, 1), 'lowerA'); assert.equal(K.shortBy(s, K.planOf(z), wed), 1);
  const [m, u] = make(), y = K.draftWeek(m); K.setNew(y, 5, 'upper', m.me); assert.equal(K.shortBy(m, K.planOf(y), C.addDays(u, 1)), 1, 'Monday was missed');
  // Waiting: this week is as it was, and the new one starts on Monday
  const c = cut(s, [5]), before = structuredClone(s.program); K.waitPlan(s, c, wed); const mon = C.addDays(t, 7); assert.equal(s.next.from, mon); assert.deepEqual(s.program, before); assert.equal(K.startNext(s, C.addDays(mon, -1)), false);
  const back = C.validate(JSON.parse(JSON.stringify(s))); assert.deepEqual(back.next, s.next); assert.deepEqual(C.merge({ ...structuredClone(s), next: null }, s).next, s.next);
  log(s, C.addDays(t, 3), 'upperB'); assert.equal(C.weekProgress(s, t).full, false); log(s, C.addDays(t, 4), 'lowerB'); assert.equal(C.weekProgress(s, t).full, true); const won = C.fullWeeks(s).length;
  const list = C.remindersFor(s, new Date(2027, 1, 20, 6), '07:00', 9).map(x => x.date); assert.deepEqual(list, ['2027-02-22', '2027-02-23', '2027-02-25']); assert.equal(PROGRAM.lowerB.name, 'Lower B', 'the plan in use is put back');
  assert.equal(K.startNext(s, C.addDays(mon, 1)), true); useProgram(s.program); assert.equal(s.next, null); assert.equal(s.planFrom, mon); assert.equal(C.fullWeeks(s).length, won); assert.ok(!PROGRAM.lowerB); assert.equal(C.merge(s, back).next, null, 'a phone that was behind does not bring it back');
});
test('starting a shorter week today means no boss, for this week only', () => {
  const [s, t] = make(), won = C.fullWeeks(s).length; K.startToday(s, cut(s, [4, 5]), t); useProgram(s.program); assert.equal(C.bossless(s, t), true); assert.deepEqual(C.missed(s, C.addDays(t, 3)), []);
  log(s, t, 'upperA'); log(s, C.addDays(t, 1), 'lowerA'); assert.equal(C.weekProgress(s, t).full, false); assert.equal(C.fullWeeks(s).length, won); const n = C.addDays(t, 7); log(s, n, 'upperA'); log(s, C.addDays(n, 1), 'lowerA'); assert.equal(C.weekProgress(s, n).full, true); assert.equal(C.fullWeeks(s).length, won + 1);
});
test('a boss needs at least two days planned, and cardio can be one of them', () => {
  const [s, t] = make(), q = K.draftWeek(s); for (const d of [2, 4, 5]) K.setRest(q, d); assert.ok(K.hints(q).some(h => h.includes('2 or more days'))); K.startPlan(s, K.planOf(q), t); useProgram(s.program); log(s, t, 'upperA'); assert.equal(C.weekProgress(s, t).full, false); assert.equal(C.fullWeeks(s).length, 2);
  const z = K.draftWeek(s); K.setActivity(z, 3, 'yoga'); const n = C.addDays(t, 7); K.startPlan(s, K.planOf(z), n); log(s, n, 'upperA'); assert.equal(C.weekProgress(s, n).full, false); s.act.yoga = { [C.addDays(n, 2)]: true }; assert.equal(C.weekProgress(s, n).full, true);
  const y = K.draftWeek(s); K.setNew(y, 3, 'lower', s.me); assert.deepEqual(K.planOf(y).off, { 3: ['yoga'] }, 'the workout takes its place');
});
test('the very first plan can be changed too, and keeps its weight jumps', () => {
  const s = C.emptyState(); useProgram(null); s.sports = ['pilates']; for (const [i, w] of ['upperA', 'lowerA', 'upperB', 'lowerB'].entries()) log(s, C.addDays(start, [0, 1, 3, 4][i]), w); const was = PROGRAM.upperA.ex.map(e => [e.id, e.step, e.sets, e.unit]), t = C.addDays(start, 7);
  const q = K.draftWeek(s); K.setNew(q, 5, 'upper', null); K.startPlan(s, K.planOf(q), t); useProgram(s.program); assert.equal(PROGRAM[WEEK[5]].name, 'Upper C');
  assert.deepEqual(C.usual(s, 'upperA').map(e => [e.id, e.step, e.sets, e.unit]), was); assert.equal(C.fullWeeks(s).length, 1); assert.ok(C.validate(JSON.parse(JSON.stringify(s))).program); useProgram(null);
});
