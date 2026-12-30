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
  s.act.pilates = { '2027-01-06': true }; assert.equal(F.dayKind(s, '2027-01-06'), 'rest', 'logging never changes the menu'); s.act.pilates = { '2026-12-30': true }; assert.equal(F.dayKind(s, '2026-12-30'), 'easy', 'earlier weeks stay as they were');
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
test('favourites come up more, start tomorrow, and never change the menu already on show', () => {
  const s = base(), wk = days('2027-01-04', 28), count = id => wk.filter(d => F.dayPlan(s, d).meals.some(m => m.id === id)).length, before = count('steakwedge'), wed = '2027-01-06', shown = days('2027-01-04', 3).map(d => F.dayPlan(s, d));
  F.setFav(s.food, 'steakwedge', true, wed); assert.ok(count('steakwedge') > before, `${before} ${count('steakwedge')}`); assert.ok(count('steakwedge') <= 14);
  assert.deepEqual(days('2027-01-04', 3).map(d => F.dayPlan(s, d)), shown);
  const later = F.dayPlan(s, '2027-01-13'); F.setFav(s.food, 'steakwedge', false, '2027-01-13'); assert.equal(F.isFav(s.food, 'steakwedge'), false); assert.deepEqual(F.dayPlan(s, '2027-01-13'), later);
  F.setFav(s.food, 'steakwedge', true, '2027-01-13'); assert.equal(F.isFav(s.food, 'steakwedge'), true);
});
test('two linked phones agree on shared meals through swaps, favourites and new diets', () => {
  const a = base(), b = base(); a.name = 'Ann'; b.name = 'Bo'; b.body = [{ date: '2026-12-23', kg: 62, waist: null }]; b.food.avoid = ['nuts'];
  const ia = 'a'.repeat(22), ib = 'b'.repeat(22), t = '2027-01-04', sync = () => { a.mate = F.readShare(F.mateShare(b, t), ib); b.mate = F.readShare(F.mateShare(a, t), ia); };
  a.mate = F.readMate(F.mateLink(b, 'https://x/', ib)); b.mate = F.readMate(F.mateLink(a, 'https://x/', ia)); assert.equal(a.mate.link, ib);
  sync(); const same = () => { for (const d of days(t, 14)) assert.deepEqual(F.dayPlan(a, d).meals.map(m => m.id), F.dayPlan(b, d).meals.map(m => m.id), d); }; same();
  const was = F.dayPlan(a, '2027-01-05').meals.find(m => m.slot === 'dinner').id;
  a.food.swaps['2027-01-05:dinner'] = 1; b.food.swaps['2027-01-05:dinner'] = 1; b.food.swaps['2027-01-07:lunch'] = 2; F.setFav(b.food, 'codtray', true, t); F.setFav(a.food, 'dal', true, t); sync(); same();
  assert.notEqual(F.dayPlan(a, '2027-01-05').meals.find(m => m.slot === 'dinner').id, was);
  b.food.diet = 'veggie'; b.food.swaps = {}; sync(); same();
  assert.equal(F.readShare('{bad', ia), null); assert.ok(F.mateShare(a, t).length < 8000);
});
test('each phone shows the partner the same portions the partner sees', () => {
  const a = base(), b = base(), t = '2026-12-25', ia = 'a'.repeat(22), ib = 'b'.repeat(22); a.name = 'Ann'; b.name = 'Bo'; b.plan = {}; b.body = [{ date: '2026-12-23', kg: 62, waist: null }]; b.food.kcal = 1900; b.food.protein = 125;
  a.act.football = { '2026-12-24': true }; a.sports = ['football']; a.overrides = { '2026-12-26': 'rest' };
  const grams = l => l.map(m => [m.slot, m.id, ...m.items.map(x => x.g), Math.round(m.kcal)]), same = what => { for (const d of days(C.monday(t), 14)) { const x = F.dayPlan(a, d), y = F.dayPlan(b, d), on = m => a.mate.slots.includes(m.slot);
    assert.deepEqual(grams(x.mate.meals), grams(y.meals.filter(on)), `${what} ${d}`); assert.deepEqual(grams(y.mate.meals), grams(x.meals.filter(on)), `${what} ${d}`); assert.equal(y.mate.target.kcal, x.target.kcal); } };
  a.mate = F.readMate(F.mateLink(b, 'https://x/', null, t)); b.mate = F.readMate(F.mateLink(a, 'https://x/', null, t)); same('link only');
  a.mate.slots = b.mate.slots = ['lunch', 'dinner']; b.food.diet = 'fish';
  for (let i = 0; i < 2; i++) { const s = [F.mateShare(a, t), F.mateShare(b, t)]; assert.ok(s[0].length < 7000, s[0].length); b.mate = F.readShare(s[0], ia); a.mate = F.readShare(s[1], ib); } same('live, two meals');
  assert.equal(F.cleanMate({ ...a.mate, days: ['x', [[1]]] }).days, null); assert.ok(F.mateLink(a, 'https://x/', ia, t).length < 1500);
});

test('the week is set: nothing logged, moved or starred changes the menu, and the first shop covers it', async () => {
  const P = await import('../program.js'), W = days('2027-01-04', 7), menu = s => W.map(d => F.dayPlan(s, d).meals.map(m => [m.id, m.items])), list = (s, d = W[0]) => new Map(F.shopping(s, d).flatMap(a => a[1]).map(x => [x.k, x.text]));
  const s = base(), was = structuredClone(menu(s)); s.sports = ['football', 'pilates']; s.overrides = { [W[2]]: 'upperA', [W[0]]: 'rest' }; s.act = { football: { [W[2]]: true } }; s.sessions = [{ id: 'a', date: W[2], workout: 'upperA', done: true, entries: [] }]; F.setFav(s.food, 'steakwedge', true, W[1]); assert.deepEqual(menu(s), was);
  assert.ok(F.snackFor(s, W[2]).kcal > 150, 'football was extra'); assert.match(F.snackFor(s, W[2]).after, /^football$/, 'the moved workout was not'); assert.equal(F.snacksToBuy(s, W[0]), null);
  s.sportDays = { football: [6] }; assert.equal(F.snackFor(s, W[2]), null, 'Saturday’s football done early is already in the menu'); s.act.football[W[5]] = true; assert.ok(F.snackFor(s, W[5])); assert.equal(F.snackFor(s, '2026-12-30'), null);
  P.useProgram({ ex: {}, week: Array(7).fill('rest') }); try {
    const a = Object.assign(base(), { program: { ex: {}, week: Array(7).fill('rest') }, sports: ['gym', 'yoga'], sportDays: {}, act: {} }), m = structuredClone(menu(a)), bought = list(a), b = F.snacksToBuy(a, W[0]); assert.equal(b.n, 3); assert.ok(b.items.every(i => bought.has(i.k)));
    a.act = { gym: { [W[1]]: true, [W[3]]: true }, yoga: { [W[5]]: true } }; assert.deepEqual(menu(a), m); assert.deepEqual(list(a), bought); assert.equal(F.snacksToBuy(a, W[2]).n, 2); assert.equal(F.snacksToBuy(a, W[6]), null);
    assert.ok(F.snackFor(a, W[1]).kcal > F.snackFor(a, W[5]).kcal * 1.4, 'more after the gym than yoga'); const kcal = W.reduce((n, d) => n + F.dayTarget(a, d).kcal + (F.snackFor(a, d)?.kcal || 0), 0) / 7; assert.ok(Math.abs(kcal - 2150) < 60, `${kcal}`);
  } finally { P.useProgram(null); }
});
test('training snacks suit every diet and stay close to their size', async () => {
  const P = await import('../program.js'); P.useProgram({ ex: {}, week: Array(7).fill('rest') });
  try { for (const diet of Object.keys(F.DIETS)) for (const avoid of [[], ['nuts'], ['gluten', 'dairy'], Object.keys(F.AVOID)]) for (const kcal of [1500, 2400, 3600]) for (const w of [0, 7, 14, 21]) for (const id of ['gym', 'yoga']) {
    const d = C.addDays('2027-01-05', w), s = Object.assign(base(), { sports: [id], sportDays: {}, act: { [id]: { [d]: true } }, food: F.cleanFood({ diet, avoid, kcal }) }), x = F.snackFor(s, d), aim = kcal * (id === 'gym' ? .1 : .05); assert.ok(Math.abs(x.kcal - aim) < 45, `${x.name} ${x.kcal | 0} for ${aim}`);
    const ks = x.items.map(i => i.k); if (avoid.includes('nuts')) assert.ok(!ks.includes('pb') && !ks.includes('almonds')); if (diet === 'vegan' || avoid.includes('dairy')) assert.ok(!ks.includes('whey')); if (avoid.includes('gluten')) assert.ok(!ks.includes('oats'));
  } } finally { P.useProgram(null); }
});
