import test from 'node:test';
import assert from 'node:assert/strict';
import * as P from '../plan.js';
import * as C from '../coach.js';
import * as Q from '../setup.js';
import { LIB, PARTS, goodProgram, useProgram, PROGRAM } from '../program.js';
import { warmupFor } from '../warm.js';

const DAYS = { 2: [1, 4], 3: [1, 3, 5], 4: [1, 2, 4, 5], 5: [1, 2, 3, 5, 6], 6: [1, 2, 3, 4, 5, 6] };
const A = o => P.cleanAnswers({ sex: 'm', age: 30, cm: 178, kg: 80, goal: 'build', level: 'some', place: 'gym', kit: [], sore: [], days: DAYS[4], mins: 60, sports: [], sportDays: {}, ...o });
const GROUP = { chest: PARTS.Chest, back: PARTS.Back, shoulders: PARTS.Shoulders, arms: PARTS.Arms, legs: PARTS.Legs, core: PARTS.Core, glutes: 'hip-thrust glute-bridge sl-bridge rdl db-rdl trap-bar split-squat lunge bw-lunge'.split(' ') };
const work = (p, m) => p.week.filter(w => w !== 'rest').reduce((n, w) => n + p.ex[w].filter(e => GROUP[m].includes(e.id)).reduce((k, e) => k + e.sets, 0), 0);
const times = (p, m) => p.week.filter(w => w !== 'rest' && p.ex[w].some(e => GROUP[m].includes(e.id))).length;
const FOCI = [[], ...Object.keys(P.FOCUS).map(m => [m]), ...Object.keys(P.FOCUS).flatMap((m, i, l) => l.slice(i + 1).map(x => [m, x]))];

test('a focus means more work for that muscle, at least twice a week, at every length', () => {
  for (const split of ['mix', 'parts']) for (const n of [2, 3, 4, 5, 6]) for (const mins of [30, 45, 60]) for (const m of Object.keys(P.FOCUS)) {
    const base = P.buildPlan(A({ split, days: DAYS[n], mins })), p = P.buildPlan(A({ split, days: DAYS[n], mins, focus: [m] })), at = `${split} ${n} days ${mins} min ${m}`;
    assert.ok(work(p, m) > work(base, m), `${at}: ${work(base, m)} to ${work(p, m)}`); assert.ok(times(p, m) >= 2, `${at}: ${times(p, m)} times`);
  }
});
test('every mix of focus, split, days, kit and sore spots gives a plan that can be done', () => {
  let n = 0;
  for (const [place, kit] of [['gym', []], ['none', []], ['home', ['dumbbells', 'bench', 'bands']], ['home', ['bands']]]) for (const sore of [[], ['s'], ['k', 'b'], ['e', 'w', 'n', 'h', 'a', 'c']]) for (const split of ['mix', 'parts']) for (const c of [2, 3, 4, 5, 6]) for (const mins of [30, 60]) for (const focus of FOCI) {
    const a = A({ place, kit, sore, split, focus, mins, days: DAYS[c] }), p = P.buildPlan(a), has = P.kitOf(a); n++;
    assert.ok(goodProgram(p)); assert.equal(p.week.filter(w => w !== 'rest').length, c); assert.ok(P.reasons(a, p).every(r => !/undefined|null/.test(r)));
    for (const [w, l] of Object.entries(p.ex)) {
      const ids = l.map(e => e.id); assert.equal(new Set(ids).size, ids.length); assert.ok(l.length <= { 30: 4, 60: 6 }[mins] && l.reduce((k, e) => k + e.sets, 0) <= 24); assert.ok(l.filter(e => e.main).length <= 2);
      for (const id of [...ids, ...l.flatMap(e => e.swaps)]) { assert.ok(LIB[id].needs.every(k => has.has(k)), id); assert.ok(![...LIB[id].avoid].some(t => sore.includes(t)), id); }
      assert.ok(warmupFor(w, has, sore).length);
    }
  }
  assert.ok(n > 9000);
});
test('a muscle group each day has its own names, and is only offered when it works', () => {
  const p = P.buildPlan(A({ split: 'parts', days: DAYS[5] })); assert.deepEqual(Object.values(p.names), ['Chest', 'Back', 'Legs', 'Shoulders', 'Arms and core']);
  for (const n of [3, 4, 5, 6]) for (const x of Object.values(P.buildPlan(A({ split: 'parts', days: DAYS[n] })).names)) assert.ok(x.length <= P.OWN_NAME, x);
  assert.ok(!P.partsFit(A({ days: DAYS[2] })) && !P.partsFit(A({ place: 'none' })) && P.partsFit(A({})));
  const no = A({ split: 'parts', place: 'none' }), q = P.buildPlan(no); assert.equal(q.names, undefined); assert.ok(P.reasons(no, q).some(r => /balanced instead/.test(r)));
});
test('each day trains everything in its name', () => {
  const words = { chest: 'chest', back: 'back', triceps: 'arms', biceps: 'arms', legs: 'legs', shoulders: 'shoulders', arms: 'arms', core: 'core', glutes: 'glutes', hams: 'legs' };
  for (const n of [3, 4, 5, 6]) for (const mins of [30, 45, 60]) for (const focus of FOCI) { const p = P.buildPlan(A({ split: 'parts', days: DAYS[n], mins, focus }));
    for (const [w, name] of Object.entries(p.names)) for (const x of name.toLowerCase().split(' and ')) assert.ok(p.ex[w].some(e => GROUP[words[x]].includes(e.id)), `${n} days ${mins} min ${focus}: ${name}`); }
});
test('answers are cleaned, saved and shown', () => {
  assert.deepEqual(A({ focus: ['chest', 'nope', 'chest', 'back', 'arms'], split: 'x' }).focus, ['chest', 'back']); assert.equal(A({ split: 'x' }).split, 'mix'); assert.deepEqual(P.cleanAnswers({}).focus, []);
  const a = A({ split: 'parts', focus: ['chest'] }), s = { ...C.emptyState(), me: a, program: P.buildPlan(a) }, v = C.validate(JSON.parse(JSON.stringify(s)));
  assert.deepEqual(v.me, a); assert.deepEqual(v.program, s.program); useProgram(v.program); assert.equal(PROGRAM.push.name, 'Chest and triceps'); useProgram(null);
  assert.match(P.reasons(a, s.program).join(' '), /Extra work for your chest/);
  const d = Q.newSetup({ ...a, only: 'focus', step: 1 }), html = Q.setupView(d, {}); assert.match(html, /Muscle focus/); assert.doesNotMatch(html, /undefined|NaN/);
});
