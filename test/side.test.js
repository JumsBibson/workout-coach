import test from 'node:test';
import assert from 'node:assert/strict';
import * as C from '../coach.js';
import * as S from '../side.js';
import * as F from '../meals.js';
import * as P from '../plan.js';
import { useProgram } from '../program.js';
const MON = '2027-01-11', day = i => C.addDays(MON, i), none = { ex: {}, week: Array(7).fill('rest') };
const free = o => { useProgram(none); return Object.assign(C.emptyState(), { program: none, planFrom: '2027-01-04', body: [{ date: '2027-01-01', kg: 80 }], sports: ['gym', 'yoga'], act: { gym: { '2027-01-05': true } }, ...o }); };
const reset = t => t.after(() => useProgram(null));

test('a weekly goal: any days, starts on a Monday, and never touches a week gone by', t => {
  reset(t); const s = free(); assert.equal(C.goalFor(s, MON), 3); assert.equal(C.goalStart(s, day(2)), day(7)); assert.equal(C.goalStart(s, MON), MON);
  C.setGoal(s, 5, MON); s.act.gym = { '2027-01-05': true, '2027-01-06': true, '2027-01-08': true, [day(0)]: true, [day(1)]: true, [day(3)]: true }; assert.equal(C.goalStart(s, MON), day(7), 'set once something is logged');
  assert.ok(C.weekProgress(s, '2027-01-04').full, 'three was enough last week'); assert.deepEqual(C.weekProgress(s, day(4)), { done: 3, total: 5, full: false });
  s.act.yoga = { [day(4)]: true, [day(6)]: true }; assert.ok(C.weekProgress(s, MON).full); C.setGoal(s, 7, day(7)); C.setGoal(s, 2, day(7)); assert.deepEqual(s.goals, { [MON]: 5, [day(7)]: 2 }); assert.ok(C.weekProgress(s, MON).full);
  assert.equal(S.weekGoal(s, MON).pay, 50); const had = C.coins(s); assert.equal(S.collect(s, MON, 'goal', day(6)), 50); assert.equal(S.collect(s, MON, 'goal', day(6)), 0, 'once only'); assert.equal(C.coins(s), had + 50);
  s.sportDays = { gym: [1] }; assert.equal(S.weekGoal(s, MON), null, 'set days are the goal instead');
});
test('the menu and shopping list match the goal', t => {
  reset(t); const s = free({ act: {} }), W = [...Array(7)].map((_, i) => day(i)); for (const g of [1, 3, 5, 7]) {
    C.setGoal(s, g, MON); s.act = {}; assert.equal(F.snacksToBuy(s, MON).n, g); const menu = W.map(d => F.dayTarget(s, d).kcal);
    s.act = { gym: Object.fromEntries(W.slice(0, g).map(d => [d, true])) }; assert.deepEqual(W.map(d => F.dayTarget(s, d).kcal), menu);
    const avg = W.reduce((n, d) => n + F.dayTarget(s, d).kcal + (F.snackFor(s, d)?.kcal || 0), 0) / 7; assert.ok(Math.abs(avg - F.baseTargets(s).kcal) < 60, `${g}: ${avg}`);
  }
});
test('side quests: take up to two, get paid once, lose nothing', t => {
  reset(t); const s = free(), q = S.sideQuests(s, MON); assert.equal(q.open.length, 3); assert.equal(q.more, 2); assert.equal(new Set(q.open.map(x => x.id)).size, 3);
  assert.equal(S.take(s, 'nope', MON), false); assert.ok(S.take(s, q.open[0].id, MON)); assert.ok(S.take(s, q.open[1].id, MON)); assert.equal(S.take(s, q.open[2].id, MON), false, 'two is the most'); assert.equal(C.coins(s), 0);
  const b = free({ side: { [MON]: { mix: 0, early: 0 } } }); b.act = { gym: { '2027-01-05': true, [day(0)]: true }, yoga: { [day(3)]: true } };
  assert.deepEqual(S.sideQuests(b, day(3)).taken.map(x => [x.id, x.n, x.done, x.left]), [['mix', 2, true, 4], ['early', 1, false, 0]]);
  assert.deepEqual(S.toCollect(b, day(8)).map(x => x.id), ['mix'], 'a Sunday finish can be collected the week after'); assert.equal(S.collect(b, MON, 'mix', day(8)), 30); assert.equal(S.collect(b, MON, 'early', day(3)), 0);
  delete b.act.yoga; assert.equal(C.coins(b), 30); assert.deepEqual(C.validate(JSON.parse(JSON.stringify(b))).side, b.side);
});
test('only quests that can still be done are offered, for every kind of plan and day', t => {
  reset(t); for (const plan of [null, none]) for (const sports of [[], ['gym'], ['pilates', 'football'], ['yoga', 'gym', 'swimming'].filter(x => P.SPORTS[x])]) for (const set of [false, true]) for (let i = 0; i < 35; i++) {
    useProgram(plan); const d = C.addDays(MON, i), s = Object.assign(C.emptyState(), { program: plan, sports, sportDays: set ? Object.fromEntries(sports.map(x => [x, [1]])) : {}, act: { yoga: { '2027-01-05': true } }, sessions: [{ id: 'a', date: '2027-01-06', workout: 'upperA', done: true, note: '', entries: [] }] });
    for (const q of S.sideQuests(s, d).open) { assert.ok(!q.done && q.of - q.n <= q.left, q.id); assert.ok(S.known(q.id)); assert.ok(!/undefined/.test(q.what + q.tip)); if (plan) assert.ok(!['beat', 'cool'].includes(q.id)); if (set) assert.ok(!q.id.startsWith('twice:')); }
  }
});
test('beating a lift and doing the cool-down both count, and two phones keep the best of each', t => {
  reset(t); useProgram(null); const ses = (date, r, o) => ({ id: date, date, workout: 'upperA', done: true, note: '', entries: [{ id: 'bench', sets: [{ w: 60, r }] }], ...o });
  const s = Object.assign(C.emptyState(), { sessions: [ses('2027-01-05', 8), ses(day(0), 8, { cooled: true })], side: { [MON]: { beat: 0, cool: 0 } } }), n = () => S.sideQuests(s, day(3)).taken.map(x => x.n); assert.deepEqual(n(), [0, 1]); s.sessions.push(ses(day(3), 9, { cooled: true })); assert.deepEqual(n(), [1, 2]);
  const other = structuredClone(s); S.collect(other, MON, 'beat', day(3)); s.goals = { [MON]: 4 }; const m = C.merge(s, other); assert.deepEqual(m.side[MON], { beat: 40, cool: 0 }); assert.equal(C.coins(m), 40); assert.ok(C.loses(other, s));
  assert.deepEqual(C.validate({ ...JSON.parse(JSON.stringify(s)), goals: { [MON]: 9, '2027-01-12': 2, [day(7)]: 4 }, side: { [MON]: { '<b>': 5, mix: 5000, jot: 20, 'twice:nope': 1 }, x: 4 } }).side, { [MON]: { jot: 20 } });
});
test('sign-up asks for a number only when there are no days', () => {
  const a = { mode: 'moves', sports: ['gym'], sportDays: {}, times: 5 }; assert.equal(P.cleanAnswers(a).times, 5); assert.equal(P.cleanAnswers({ ...a, times: 12 }).times, undefined); assert.equal(P.cleanAnswers({ ...a, mode: 'full' }).times, undefined);
});
test('quests fit the goal, with one from the menu for people who cook from it', t => {
  reset(t); const goalOf = { lose: 1, build: 1, strong: 1, fit: 1 }; for (const goal of Object.keys(goalOf)) for (let w = 0; w < 12; w++) for (const cook of [false, true]) {
    useProgram(null); const m = C.addDays(MON, w * 7), s = Object.assign(C.emptyState(), { me: { goal }, sports: ['pilates', 'football'], act: { pilates: { '2027-01-05': true } }, sessions: [{ id: 'a', date: '2027-01-06', workout: 'upperA', done: true, note: '', entries: [] }], cooked: cook ? { '2027-01-05:dinner': 'dal' } : {} }), q = S.sideQuests(s, m).open;
    assert.equal(q.length, 3); assert.ok(q[0].goal, `${goal} ${w}: ${q.map(x => x.id)}`); assert.equal(q.filter(x => x.meal).length, cook ? 1 : 0, `${goal} ${w} ${cook}`); assert.ok(q.filter(x => x.id.startsWith('twice:')).length < 2);
    const was = q.map(x => x.id).sort(); S.take(s, q[1].id, m); const now = S.sideQuests(s, m); assert.deepEqual([...now.taken, ...now.open].map(x => x.id).sort(), was, 'taking one leaves the others alone');
  }
});
test('meals ticked as made count towards the menu quests', t => {
  reset(t); const s = free({ cooked: { '2027-01-05:dinner': 'dal' }, side: { [MON]: { dinners: 0, recipe: 0 } } }), n = () => S.sideQuests(s, day(4)).taken.map(x => x.n); Object.assign(s.cooked, { [`${day(0)}:dinner`]: 'dal', [`${day(1)}:lunch`]: 'dal' }); assert.deepEqual(n(), [1, 0]);
  Object.assign(s.cooked, { [`${day(2)}:dinner`]: 'steakwedge', [`${day(3)}:dinner`]: 'dal' }); assert.deepEqual(n(), [3, 1]); assert.deepEqual(C.validate({ ...JSON.parse(JSON.stringify(s)), cooked: { ...s.cooked, x: 'dal', [`${day(4)}:tea`]: 'dal', [`${day(4)}:lunch`]: 'nope' } }).cooked, s.cooked);
  const b = structuredClone(s); b.cooked = {}; assert.ok(C.loses(s, b)); assert.deepEqual(C.merge(b, s).cooked, s.cooked);
});

test('a week that is won stays won when the usual days change, and only taking an activity off undoes it', t => {
  reset(t); const s = free({ act: { gym: { [day(0)]: true, [day(2)]: true, [day(3)]: true } } }), lvl = () => C.progress(s).level, before = lvl();
  assert.ok(C.keepWeek(s, day(3))); assert.equal(C.keepWeek(s, day(3)), false); s.sportDays = { gym: [1, 2, 3, 4, 5] }; assert.equal(lvl(), before); assert.ok(C.weekProgress(s, day(3)).full);
  assert.deepEqual(C.validate(structuredClone(s)).won, { [MON]: 3 });
  s.act.yoga = { [day(4)]: true }; C.keepWeek(s, day(4)); delete s.act.yoga[day(4)]; C.keepWeek(s, day(4)); assert.equal(lvl(), before, 'an extra one coming off changes nothing');
  delete s.act.gym[day(3)]; C.keepWeek(s, day(3)); assert.equal(lvl(), before - 1); assert.deepEqual(s.won, {});
  s.act.gym[day(3)] = true; C.keepWeek(s, day(3)); assert.equal(lvl(), before - 1, 'five days are asked for now');
});
