import test from 'node:test';
import assert from 'node:assert/strict';
import { LIB, similar, pictureOf, NAMES, PROGRAM, useProgram, goodProgram } from '../program.js';
import * as P from '../plan.js';
import * as C from '../coach.js';
import * as F from '../meals.js';
import { matchInjury } from '../match.js';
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

test('typed activities get a character, survive a backup and cannot inject markup', () => {
  const words = { Rugby: 'toss', vollyball: 'volley', 'ice hockey': 'stick', 'horse riding': 'ride', 'dog walking': 'walk', 'American football': 'toss', 'Kick boxing': 'kick', 'Brazilian jiu-jitsu': 'kick', quidditch: 'jacks' };
  for (const [w, pose] of Object.entries(words)) { const id = P.addOwn(w); assert.equal(P.poseOf(id), pose, w); assert.ok(SPRITES.includes(pose), pose); }
  assert.equal(P.addOwn('football'), 'football'); assert.equal(P.addOwn('  !! '), null); assert.equal(P.addOwn(5), null); assert.equal(P.addOwn('__proto__') in Object.prototype, false);
  assert.ok(!/[<>&"']/.test(P.SPORTS[P.addOwn(`<b>Kids' "tag" & run`)].name));
  const s = C.emptyState(), id = P.addOwn('Underwater hockey'); s.own = ['Underwater hockey']; s.sports = [id]; s.act = { [id]: { '2027-01-04': true } };
  const raw = JSON.parse(JSON.stringify(s)); delete P.SPORTS[id];
  const back = C.validate(raw); assert.deepEqual(back.sports, [id]); assert.ok(back.act[id]['2027-01-04']); assert.match(C.toMarkdown(back, '2027-01-05'), /## Underwater hockey/);
});
test('typed injuries change the plan', () => {
  for (const [t, areas, doctor] of [['tennis elbow', 'e', false], ['Torn ACL', 'k', true], ['sore left hip and knee', 'hk', false], ['heart condition', '', true], ['rotater cuff', 's', false], ['feeling tired', '', false], ['broken hand', 'w', true]]) { const m = matchInjury(t); assert.equal(m.areas.sort().join(''), areas, t); assert.equal(m.doctor, doctor, t); }
  const ids = a => Object.values(P.buildPlan(a).ex).flat().flatMap(e => [e.id, ...e.swaps]);
  assert.ok(ids(A()).includes('squat')); assert.ok(ids(A({ hurt: ['torn acl'] })).every(i => !LIB[i].avoid.includes('k')));
  assert.match(P.reasons(A({ hurt: ['torn acl'] })).join(' '), /knees hardest.*torn acl.*doctor/);
  assert.deepEqual(P.sparing(A({ sore: ['k'], hurt: ['bad knee', 'neck pain'] })), ['k', 'n']);
});
test('any mix of sore areas still gives a safe plan', () => {
  let few = 0;
  for (const sore of subsets(Object.keys(P.SORE))) for (const [place, kit] of [['gym', []], ['home', ['dumbbells', 'bands']], ['none', []]]) for (const days of [DAYSETS[3], DAYSETS[4], DAYSETS[6]]) {
    const p = P.buildPlan(A({ sore, place, kit, days })); assert.ok(goodProgram(p), sore + place);
    for (const l of Object.values(p.ex)) { if (l.length < 4) few++; if (sore.length < 2) assert.ok(l.length >= 4, `${sore} ${place} ${l.map(e => e.id)}`); for (const e of l) assert.ok(![...LIB[e.id].avoid].some(t => sore.includes(t))); }
  }
  assert.ok(few > 0);
});
test('activities and meals only: no workouts, levels from ticks, and changing plan keeps the level', () => {
  const a = A({ mode: 'moves', level: null, place: null, days: [1, 2], sports: ['pilates', 'cricket'], sportDays: { pilates: [1, 3], cricket: [6] } }), s = C.emptyState();
  assert.deepEqual(a.days, []); assert.ok(goodProgram(P.buildPlan(a))); assert.ok(P.calories(a).kcal > 1500); assert.match(P.reasons(a).join(' '), /No workouts/);
  Object.assign(s, { me: a, program: P.buildPlan(a), planFrom: '2027-01-04', sports: a.sports, sportDays: a.sportDays, onboarded: true }); useProgram(s.program);
  assert.deepEqual(C.weekProgress(s, '2027-01-04'), { done: 0, total: 3, full: false });
  s.act = { pilates: { '2027-01-05': true, '2027-01-06': true }, cricket: {} }; assert.equal(C.weekProgress(s, '2027-01-04').done, 2); assert.equal(C.progress(s).level, 1);
  s.act.cricket['2027-01-09'] = true; assert.equal(C.progress(s).level, 2); assert.equal(C.progress(s).xp, 350);
  const back = C.validate(JSON.parse(JSON.stringify(s))); assert.equal(back.me.mode, 'moves'); assert.deepEqual(back.program, s.program); assert.match(C.toMarkdown(s, '2027-01-10'), /No workouts/);
  assert.equal(F.dayPlan(s, '2027-01-09').target.title, 'Cricket day');
  s.banked = C.fullWeeks(s); s.program = P.buildPlan(A()); s.planFrom = '2027-01-11'; useProgram(s.program); assert.equal(C.progress(s).level, 2); useProgram(null);
});
test('changing an exercise mid-session: lists, targets, credit for the week and backups', () => {
  for (const id of Object.keys(LIB)) { assert.ok(similar(id).length >= 2, id); assert.ok(similar(id).every(x => LIB[x] && x !== id)); assert.ok(SPRITES.includes(pictureOf(id)), id); }
  assert.deepEqual(similar('leg-curl').slice(0, 2), ['seated-curl', 'db-leg-curl']);
  useProgram(null); const s = C.emptyState(), low = PROGRAM.lowerA.ex, curl = low.find(e => e.id === 'leg-curl'), squat = low[0];
  assert.deepEqual([C.resolve(s, curl, 'nordic').hi, C.resolve(s, squat, 'goblet').bar, C.resolve(s, squat, 'goblet').sets], [8, undefined, 3]);
  s.sessions.push({ id: '1', date: '2027-01-05', workout: 'lowerA', done: true, entries: low.map(e => ({ ...(e.id === 'leg-curl' ? { id: 'seated-curl', sub: 'leg-curl' } : e.id === 'squat' ? { id: 'hack-squat', sub: 'squat' } : { id: e.id }), sets: Array(e.sets).fill({ w: 40, r: 15 }) })) });
  assert.equal(C.exercisesDone(s, s.sessions[0]), low.length); assert.equal(C.targetFor(s, C.resolve(s, curl, 'seated-curl')).sets[0].w, 45); assert.equal(C.historyFor(s, 'leg-curl').length, 0);
  const back = C.validate(JSON.parse(JSON.stringify(s))); assert.equal(back.sessions[0].entries[3].sub, 'leg-curl'); assert.match(C.toMarkdown(back, '2027-01-06'), /Seated leg curl \| 40 kg/);
});
test('an exercise can be replaced from now on', () => {
  useProgram(null); const s = C.emptyState(); s.always = { 'leg-curl': 'seated-curl', squat: 'leg-press', rdl: 'nope' };
  const ids = C.usual(s, 'lowerA').map(e => e.id);
  assert.ok(ids.includes('seated-curl') && !ids.includes('leg-curl') && ids.includes('squat') && ids.includes('rdl')); // never doubles up, ignores unknown ids
  assert.ok(C.usual(s, 'lowerB').some(e => e.id === 'seated-curl' && e.baseId === 'leg-curl')); assert.equal(new Set(ids).size, ids.length);
  assert.deepEqual(C.validate(JSON.parse(JSON.stringify(s))).always, { 'leg-curl': 'seated-curl', squat: 'leg-press' });
  assert.match(C.toMarkdown(s, '2027-01-06'), /Seated leg curl \| No weight/); assert.doesNotMatch(C.toMarkdown(s, '2027-01-06'), /Lying leg curl \| No weight/);
});

test('date of birth gives the right age, and sets the birthday', async () => {
  const { ageOn } = await import('../plan.js'), Q = await import('../setup.js'), C = await import('../coach.js');
  assert.equal(ageOn('1990-06-15', '2026-06-14'), 35); assert.equal(ageOn('1990-06-15', '2026-06-15'), 36); assert.equal(ageOn('2004-02-29', '2027-02-28'), 22);
  for (const bad of ['1990-02-30', '1990-13-01', '', null, '2999-01-01']) assert.equal(ageOn(bad, '2026-06-15'), null);
  assert.match(Q.dobProblem({ bd: '31', bm: '02', by: '1990' }), /not a real date/); assert.match(Q.dobProblem({ bd: '01', bm: '', by: '1990' }), /Pick/); assert.match(Q.dobProblem({ bd: '01', bm: '01', by: String(new Date().getFullYear() - 10) }), /18/); assert.equal(Q.dobProblem({ bd: '29', bm: '02', by: '1996' }), '');
  const v = C.validate({ ...C.emptyState(), dob: '1990-06-15' }); assert.equal(v.birthday, '06-15'); assert.equal(C.hatFor(v, '2027-06-15'), 'birthday');
  assert.equal(C.validate({ ...C.emptyState(), dob: '1990-06-45' }).dob, null); assert.equal(C.validate({ ...C.emptyState(), birthday: '03-04' }).birthday, '03-04');
});
test('new people pick an art style first, and people redoing their plan skip it', async () => {
  const Q = await import('../setup.js'), h = { bar: (a, b) => `${a}/${b}`, look: () => '', art: '16', other: {} };
  const d = Q.newSetup(); Q.move(d, 1); const v = Q.setupView(d, h); assert.match(v, /Pick your art style/); assert.match(v, /data-v="16" aria-pressed="true"/); assert.match(v, /data-v="8" aria-pressed="false"/); assert.match(v, />1\/\d+</); assert.equal(Q.problem(d), false);
  Q.move(d, 1); assert.match(Q.setupView(d, h), /Who are you/); Q.move(d, -1); assert.match(Q.setupView(d, h), /Pick your art style/);
  const r = Q.newSetup({ redo: true }); Q.move(r, 1); const w = Q.setupView(r, { ...h, redo: true }); assert.match(w, /Who are you/); assert.match(w, />1\/\d+</); Q.move(r, -1); assert.equal(r.step, 0);
});
test('activities with no days: any three fill the week, and a plan with days works as before', () => {
  const a = A({ mode: 'moves', level: null, place: null, days: [], sports: ['gym', 'pilates'], sportDays: {} }), s = C.emptyState();
  Object.assign(s, { me: a, program: P.buildPlan(a), planFrom: '2027-01-04', sports: a.sports, sportDays: a.sportDays, onboarded: true }); useProgram(s.program);
  assert.ok(C.anyDay(s)); assert.match(P.reasons(a).join(' '), /any 3 activities/i); assert.deepEqual(C.weekProgress(s, '2027-01-04'), { done: 0, total: 3, full: false });
  const rest = F.dayTarget(s, '2027-01-05').kcal; s.act = { gym: { '2027-01-05': true, '2027-01-10': true }, pilates: {} }; assert.ok(F.dayTarget(s, '2027-01-05').kcal > rest); assert.equal(C.progress(s).level, 1);
  s.act.pilates['2027-01-05'] = true; assert.equal(C.progress(s).level, 2); assert.equal(C.nextStage(s, '2027-01-10').week, '2027-01-04');
  assert.equal(C.weekProgress({ ...s, planFrom: '2027-01-10' }, '2027-01-10').total, 1); // joined on a Sunday
  assert.equal(C.remindersFor(s, new Date(2027, 0, 11), '07:00').length, 0);
  s.sportDays = { gym: [1, 3, 5, 6] }; assert.ok(!C.anyDay(s)); assert.equal(C.weekProgress(s, '2027-01-04').total, 4); useProgram(null); assert.ok(!C.anyDay(s));
});
test('a typed-in Gym becomes the one on the list with nothing lost', () => {
  const s = C.emptyState(); Object.assign(s, { own: ['Gym', 'Darts'], sports: ['own-gym', 'pilates'], sportDays: { 'own-gym': [2] }, act: { 'own-gym': { '2027-01-05': true }, gym: { '2027-01-06': true } }, actNotes: { 'own-gym': { '2027-01-05': 'Legs' } }, me: A({ mode: 'moves', sports: ['pilates'] }) });
  s.me.sports = ['own-gym']; s.me.sportDays = { 'own-gym': [2] };
  const b = C.validate(JSON.parse(JSON.stringify(s))); assert.deepEqual(b.sports, ['gym', 'pilates']); assert.deepEqual(b.sportDays.gym, [2]); assert.deepEqual(Object.keys(b.act.gym).sort(), ['2027-01-05', '2027-01-06']); assert.equal(b.actNotes.gym['2027-01-05'], 'Legs'); assert.deepEqual(b.me.sports, ['gym']); assert.deepEqual(b.me.sportDays.gym, [2]);
  for (const w of ['gym session', 'Weights', 'workout']) assert.equal(P.SPORTS[P.addOwn(w)].pose, 'gym');
});
