import test from 'node:test';
import assert from 'node:assert/strict';
import { LIB, NAMES, PROGRAM, useProgram, goodProgram } from '../program.js';
import * as P from '../plan.js';
import * as C from '../coach.js';
import * as F from '../meals.js';
import { SPRITES } from '../sprites.js';

const A = o => P.cleanAnswers({ sex: 'm', age: 30, cm: 178, kg: 80, goal: 'build', level: 'some', place: 'gym', kit: [], sore: [], days: [1, 2, 4, 5], mins: 60, sports: [], sportDays: {}, ...o });
const subsets = l => l.reduce((a, x) => a.concat(a.map(s => [...s, x])), [[]]);
const DAYSETS = { 2: [1, 4], 3: [1, 3, 5], 4: [1, 2, 4, 5], 5: [1, 2, 3, 5, 6], 6: [1, 2, 3, 4, 5, 6] };

test('every mix of kit, injuries, days and experience gives a plan the person can actually do', () => {
  let n = 0;
  for (const kit of [null, ...subsets(Object.keys(P.KIT))]) for (const sore of subsets(['k', 'b', 's'])) for (const [c, days] of Object.entries(DAYSETS)) for (const level of ['fresh', 'exp']) {
    if (level === 'fresh' && c > 4) continue;
    const a = A({ place: kit === null ? 'gym' : kit.length ? 'home' : 'none', kit: kit || [], sore, days, level, mins: 60 }), p = P.buildPlan(a), has = P.kitOf(a); n++;
    assert.ok(goodProgram(p)); assert.equal(p.week.filter(w => w !== 'rest').length, days.length);
    for (const [w, list] of Object.entries(p.ex)) {
      const ids = list.map(e => e.id); assert.equal(new Set(ids).size, ids.length);
      assert.ok(list.length >= 4, `${kit} ${sore} ${w}: ${ids}`);
      for (const id of [...ids, ...list.flatMap(e => e.swaps)]) { assert.ok(LIB[id].needs.every(k => has.has(k)), id); assert.ok(![...LIB[id].avoid].some(t => sore.includes(t)), id); assert.ok(SPRITES.includes(id), id); }
    }
  }
  assert.ok(n > 3000);
});
test('answers change the plan', () => {
  const main = o => { const p = P.buildPlan(A(o)); return Object.values(p.ex)[0][0]; };
  assert.deepEqual([main({ goal: 'strong' }).lo, main({ goal: 'strong' }).hi], [4, 6]);
  assert.equal(main({ level: 'fresh' }).lo, 8); assert.notEqual(main({ level: 'fresh' }).id, 'bench');
  assert.equal(Object.values(P.buildPlan(A({ mins: 30 })).ex)[0].length, 4);
  assert.ok(Object.keys(P.buildPlan(A({ days: [1, 3, 5] })).ex).every(w => w.startsWith('full')));
  for (const s of Object.keys(P.SPORTS)) assert.ok(SPRITES.includes(s === 'pilates' ? 'teaser' : s), s);
});
test('leg day keeps clear of the day before football', () => {
  const w = P.buildPlan(A({ days: [1, 2, 4, 5], sports: ['football'], sportDays: { football: [6, 3] } })).week;
  assert.ok(!w[5].startsWith('lower') && !w[2].startsWith('lower'), w.join());
});
test('calories stay sensible', () => {
  const lose = P.calories(A({ goal: 'lose' })), fit = P.calories(A({ goal: 'fit' })), build = P.calories(A({}));
  assert.ok(lose.kcal < fit.kcal && fit.kcal < build.kcal);
  assert.equal(P.calories(A({ goal: 'lose', age: 16 })).cut, false);
  assert.equal(P.calories(A({ goal: 'lose', kg: 52 })).cut, false);
  assert.ok(P.calories(A({ goal: 'lose', sex: 'f', kg: 50, cm: 160, age: 60 })).kcal >= 1300);
});
test('a new plan works all the way through: logging, levels, meals, backup and changing plan', () => {
  const a = A({ days: [1, 3, 5], place: 'none', sports: ['cricket'], sportDays: { cricket: [6] } }), s = C.emptyState();
  Object.assign(s, { me: a, program: P.buildPlan(a), planFrom: '2027-01-04', sports: ['cricket'], sportDays: a.sportDays, onboarded: true, body: [{ date: '2027-01-04', kg: 80, waist: null }] });
  useProgram(s.program);
  assert.equal(C.planFor(s, '2027-01-01'), 'rest'); assert.equal(C.planFor(s, '2027-01-04'), 'fullA'); assert.equal(F.dayTarget(s, '2027-01-09').title, 'Cricket day');
  for (const d of ['2027-01-04', '2027-01-06', '2027-01-08']) { const w = C.planFor(s, d); s.sessions.push({ id: d, date: d, workout: w, plan: s.program.ex[w], done: true, entries: s.program.ex[w].map(e => ({ id: e.id, sets: Array(e.sets).fill({ w: 0, r: 10 }) })) }); }
  assert.equal(C.progress(s).level, 2);
  const e = C.allExercises(s)[0]; assert.equal(e.unit, 'reps'); assert.equal(C.targetFor(s, e).sets[0].r, 11); assert.match(C.setsText(e, [{ w: 0, r: 10 }]), /^10 reps$/);
  const back = C.validate(JSON.parse(JSON.stringify(s))); assert.deepEqual(back.program, s.program); assert.deepEqual(back.me, s.me); assert.equal(back.sessions.length, 3);
  s.banked = C.fullWeeks(s); s.program = P.buildPlan(A({ days: [1, 2, 4, 5] })); s.planFrom = '2027-01-11'; useProgram(s.program);
  assert.equal(C.progress(s).level, 2); assert.match(C.toMarkdown(s, '2027-01-11'), /Full Body A[\s\S]*reps \|/);
  useProgram(null); assert.ok(PROGRAM.upperA && Object.keys(NAMES).length === 10);
});
test('meals fit small and large appetites', () => {
  for (const kcal of [1400, 1700, 2100, 2600, 3100, 3600]) {
    const s = C.emptyState(); s.food.kcal = kcal; s.food.protein = Math.round(Math.min(170, kcal * .07));
    for (let i = 0; i < 14; i++) { const p = F.dayPlan(s, C.addDays('2027-01-04', i)); assert.ok(Math.abs(p.kcal - p.target.kcal) / p.target.kcal < .12, `${kcal}: ${p.kcal | 0} vs ${p.target.kcal}`); }
  }
});
