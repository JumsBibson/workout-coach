import test from 'node:test';
import assert from 'node:assert/strict';
import * as C from '../coach.js';
import * as F from '../meals.js';
const base = () => { const s = C.emptyState(); s.plan = { deficitStart: '2027-01-01' }; s.body = [{ date: '2026-12-23', kg: 79, waist: null }]; return s; };
const days = (from, n) => Array.from({ length: n }, (_, i) => C.addDays(from, i));

test('calories follow the workout and average out to the plan', () => {
  const s = base(), k = d => F.dayTarget(s, d).kcal;
  assert.deepEqual(F.baseTargets(s), { kcal: 2150, protein: 150, guessed: false });
  assert.ok(k('2027-01-05') > k('2027-01-04') && k('2027-01-04') > k('2027-01-06'));
  const avg = days('2027-01-04', 7).reduce((n, d) => n + k(d), 0) / 7;
  assert.ok(avg >= 2100 && avg <= 2200, avg);
  assert.equal(F.dayTarget(s, '2026-12-28').early, true);
  s.act.pilates = { '2027-01-06': true }; assert.equal(F.dayKind(s, '2027-01-06'), 'easy'); assert.equal(F.dayTarget(s, '2027-01-06').title, 'Pilates day');
});
test('eight weeks of plans land close to target', () => {
  const s = base();
  for (const d of days('2026-12-21', 56)) { const p = F.dayPlan(s, d); assert.ok(Math.abs(p.kcal - p.target.kcal) < 130, `${d} ${p.kcal | 0} vs ${p.target.kcal}`); assert.ok(p.prot >= 138 && p.prot < 185, `${d} ${p.prot | 0}`); }
});
test('every diet and allergy mix still fills every slot, with nothing excluded in it', () => {
  const keys = Object.keys(F.AVOID);
  for (const diet of Object.keys(F.DIETS)) for (let i = 0; i < 2 ** keys.length; i++) {
    const avoid = keys.filter((_, j) => i >> j & 1), pool = F.allowed({ diet, avoid });
    for (const slot of Object.keys(F.SLOTS)) assert.ok(pool.some(m => m.slot === slot), `${diet} ${avoid} ${slot}`);
  }
  const names = f => F.allowed({ avoid: [], diet: 'any', ...f }).map(m => m.id);
  assert.ok(!names({ diet: 'vegan' }).some(i => ['oats', 'chickrice', 'omelette', 'jacket'].includes(i)));
  assert.ok(!names({ avoid: ['gluten'] }).some(i => ['oats', 'bagel', 'spagbol', 'yogbowl'].includes(i)));
  assert.ok(!names({ avoid: ['nuts'] }).some(i => ['yogbowl', 'pbshake'].includes(i)));
});
test('an ordinary diet is never sent to buy two protein powders', () => {
  const s = base(), k = F.shopping(s, '2027-01-04').flatMap(a => a[1]).map(x => x.k);
  assert.ok(k.includes('whey') && !k.includes('pea'));
});
test('swapping changes only that meal; shopping covers the rest of the week', () => {
  const s = base(), ids = d => F.dayPlan(s, d).meals.map(m => m.id), a = ids('2027-01-05'), b = ids('2027-01-06');
  s.food.swaps['2027-01-05:dinner'] = 1;
  const a2 = ids('2027-01-05'); assert.equal(a.filter((x, i) => x !== a2[i]).length, 1); assert.deepEqual(ids('2027-01-06'), b);
  assert.ok(F.shopping(s, '2027-01-04').length >= 4);
  assert.deepEqual(C.validate(JSON.parse(JSON.stringify(s))).food, s.food);
  assert.equal(C.validate({ app: 'workout-coach', version: 1, sessions: [], body: [] }).food.diet, 'any');
});

test('cooking for two: both phones show the same shared meals, each with their own portions', () => {
  const mk = o => Object.assign(C.emptyState(), { body: [{ date: '2026-12-01', kg: 80 }], ...o }), base = 'https://x.test/app/';
  const DIETS = Object.keys(F.DIETS), AV = Object.keys(F.AVOID);
  for (let n = 0; n < 60; n++) {
    const a = mk({ name: 'Ana & Zoë' }), b = mk({ name: 'Ben' });
    a.food = F.cleanFood({ kcal: 1500 + n * 10, protein: 110, diet: DIETS[n % 4], avoid: AV.filter((_, i) => n >> i & 1) }); b.food = F.cleanFood({ kcal: 2900, protein: 170, diet: DIETS[(n >> 2) % 4], avoid: [AV[n % 7]] });
    b.sports = ['pilates', 'football']; b.sportDays = { pilates: [1, 3], football: [6, n % 7] };
    b.mate = F.readMate(`look: ${F.mateLink(a, base)}`); b.mate.slots = ['lunch', 'dinner']; a.mate = F.readMate(F.mateLink(b, base)); assert.deepEqual(a.mate.slots, ['lunch', 'dinner']);
    for (let i = 0; i < 7; i++) {
      const d = C.addDays('2027-01-04', i), p = F.dayPlan(a, d), q = F.dayPlan(b, d);
      assert.deepEqual(p.mate.meals.map(m => m.id), q.mate.meals.map(m => m.id)); assert.deepEqual(p.meals.filter(m => a.mate.slots.includes(m.slot)).map(m => m.id), q.mate.meals.map(m => m.id));
      for (const m of p.mate.meals) { assert.ok(F.allowed(a.food).some(x => x.id === m.id) && F.allowed(b.food).some(x => x.id === m.id)); const mine = p.meals.find(x => x.slot === m.slot); assert.deepEqual(mine.items.map(x => x.k), m.items.map(x => x.k)); }
    }
  }
  const s = mk({}), one = F.shopping(s, '2027-01-04'); s.mate = F.cleanMate({ name: '<b>', kcal: 1700, protein: 100, week: Array(7).fill('rest') }); assert.equal(s.mate.name, 'b');
  assert.notDeepEqual(F.shopping(s, '2027-01-04'), one); assert.deepEqual(C.validate(JSON.parse(JSON.stringify(s))).mate, s.mate);
  for (const bad of ['', null, '#mate=', '#mate=abc', '#mate=' + btoa('[1,2]'), '#mate=' + btoa('["x",99999,1,"any",[],[]]'), 'https://x.test']) assert.equal(F.readMate(bad), null);
  assert.ok(!decodeURIComponent(atob(F.mateLink(mk({ name: 'A' }), '').slice(6).replace(/-/g, '+').replace(/_/g, '/'))).includes('80'), 'weight stays private');
});
