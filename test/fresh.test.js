import test from 'node:test';
import assert from 'node:assert/strict';
import * as C from '../coach.js';
import { LIB, PROGRAM, useProgram } from '../program.js';
import { buildPlan, kitOf, sparing, KIT, SORE } from '../plan.js';
import { FRESH, freshWeeks, freshDue, freshSwaps, freshKept, gains, useFresh } from '../fresh.js';

const me = o => ({ mode: 'full', sex: 'f', age: 30, cm: 170, kg: 70, goal: 'build', level: 'some', place: 'gym', kit: [], days: [1, 2, 4, 5], mins: 60, sports: [], sportDays: {}, sore: [], hurt: [], split: 'mix', focus: [], ...o });
const start = '2026-01-05';
function trained(a, weeks, r = e => e.hi) {
  const s = C.emptyState(); s.me = a; s.program = buildPlan(a); s.planFrom = start; useProgram(s.program);
  for (let i = 0; i < weeks; i++) s.program.week.forEach((w, d) => { if (w === 'rest') return; const date = C.addDays(C.addDays(start, i * 7), (d + 6) % 7); s.sessions.push({ id: date, date, workout: w, done: true, entries: PROGRAM[w].ex.map(e => ({ id: e.id, sets: Array.from({ length: e.sets }, () => ({ w: e.unit === 'reps' ? 0 : 20 + i, r: r(e) })) })) }); });
  return [s, C.addDays(start, weeks * 7)];
}
test('the offer comes after 12 weeks with training in them, and not before', () => {
  let [s, t] = trained(me(), 11); assert.equal(freshWeeks(s, t), 11); assert.equal(freshDue(s, t), false);
  [s, t] = trained(me(), 12); assert.equal(freshDue(s, t), true); assert.equal(freshDue(s, C.addDays(t, -1)), false, 'not until the 12th week is over');
  s.sessions = s.sessions.filter(x => x.date >= C.addDays(start, 14)); assert.equal(freshDue(s, t), false, 'weeks off do not count');
});
test('main lifts stay, about half of the rest change, and nothing is doubled up', () => {
  const [s] = trained(me(), 12), swaps = freshSwaps(s); assert.ok(swaps.length > 4);
  for (const [w, p] of Object.entries(PROGRAM)) { const rest = p.ex.filter(e => !e.main).length, n = swaps.filter(x => x.w === w).length; assert.ok(n <= Math.ceil(rest / 2), w); }
  for (const x of swaps) assert.ok(!PROGRAM[x.w].ex.find(e => e.id === x.base).main);
  const before = structuredClone(s.sessions), was = structuredClone(s.program); useFresh(s, swaps, '2026-03-30'); assert.deepEqual(s.sessions, before); assert.deepEqual(s.program, was);
  for (const w of Object.keys(PROGRAM)) { const ids = C.usual(s, w).map(e => e.id); assert.equal(new Set(ids).size, ids.length); for (const x of swaps.filter(y => y.w === w)) assert.ok(ids.includes(x.to) && !ids.includes(x.from)); }
  assert.ok(freshKept(s, swaps).length); assert.equal(freshWeeks(s, '2026-04-06'), 0);
});
test('every swap suits their equipment, sore spots and level', () => {
  for (const place of ['gym', 'home', 'none']) for (const kit of place === 'home' ? [['dumbbells'], ['bands'], ['dumbbells', 'bench', 'pullbar'], Object.keys(KIT)] : [[]]) for (const sore of [[], ...Object.keys(SORE).map(k => [k])]) for (const level of ['fresh', 'some']) for (const days of [[1, 3, 5], [1, 2, 4, 5]]) {
    const a = me({ place, kit, sore, level, days }), [s] = trained(a, 1), have = kitOf(a), bad = sparing(a), swaps = freshSwaps(s);
    for (const x of swaps) { const e = LIB[x.to]; assert.ok(e.needs.every(k => have.has(k)) && ![...e.avoid].some(k => bad.includes(k)), `${x.to} ${place} ${kit} ${sore}`); if (level === 'fresh') assert.ok(!e.adv); if (LIB[x.from].unit !== 'reps') assert.notEqual(e.unit, 'reps'); }
    assert.equal(new Set(swaps.map(x => x.to)).size, swaps.length);
  }
});
test('someone who has outgrown push-ups gets a harder one, and only then', () => {
  const a = me({ place: 'none', days: [1, 3, 5] }), [s] = trained(a, 12), up = freshSwaps(s).find(x => x.from === 'pushup'); assert.deepEqual([up.to, up.harder], ['feet-pushup', true]);
  const [y] = trained(a, 12, e => e.lo); assert.ok(!freshSwaps(y).some(x => x.harder));
});
test('the next one moves on again, and can bring an old exercise back at its old weight', () => {
  const [s] = trained(me(), 12); for (let i = 0; i < 5; i++) { const l = freshSwaps(s); assert.ok(l.length); useFresh(s, l, '2026-04-01'); for (const [a, b] of Object.entries(s.always)) assert.notEqual(a, b); }
  const [z] = trained(me(), 12), e = { ...PROGRAM.upperA.ex.at(-1) }; assert.ok(C.targetFor(z, e).sets[0].w > 20);
});
test('gains are real, and the choice is saved and follows the newest phone', () => {
  const [s] = trained(me(), 12), g = gains(s); assert.equal(g.length, 3); assert.ok(g[0].e.main && g[0].from === 20 && g[0].to === 31);
  useFresh(s, freshSwaps(s), '2026-03-30'); const back = C.validate(JSON.parse(JSON.stringify(s))); assert.equal(back.fresh, '2026-03-30'); assert.deepEqual(back.always, s.always);
  const old = { ...structuredClone(back), fresh: null, always: {} }; assert.deepEqual(C.merge(old, back).always, back.always); assert.deepEqual(C.merge(back, old).always, back.always);
  assert.equal(C.validate({ ...back, fresh: 'soon' }).fresh, null); useProgram(null);
});
