import * as C from '../coach.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import { PROGRAM } from '../program.js';
import * as c from '../coach.js';
import { SPRITES, sprite, LOOK } from '../sprites.js';

const S = (w, ...r) => r.map(x => ({ w, r: x }));
const by = id => Object.values(PROGRAM).flatMap(w => w.ex).find(e => e.id === id);
const sess = (date, id, sets, o = {}) => ({ date, workout: 'upperA', done: true, entries: [{ id, sets }], ...o });

test('normal week and overrides', () => {
  const s = c.emptyState();
  assert.equal(c.planFor(s, '2026-12-28'), 'upperA');
  assert.equal(c.planFor(s, '2026-12-24'), 'upperB');
  s.overrides['2026-12-24'] = 'lowerA';
  assert.equal(c.planFor(s, '2026-12-24'), 'lowerA');
  assert.equal(c.monday('2026-12-27'), '2026-12-21');
  assert.equal(c.monday('2027-01-01'), '2026-12-28');
});
test('adds one rep to the weakest set', () => {
  assert.deepEqual(c.nextTarget(by('pulldown'), S(57.5, 10, 8, 8)).sets, S(57.5, 10, 9, 8));
});
test('adds load only when every set tops the range', () => {
  const t = c.nextTarget(by('squat'), S(100, 8, 8, 8)); assert.equal(t.up, true); assert.deepEqual(t.sets, S(102.5, 6, 6, 6));
  assert.equal(c.nextTarget(by('squat'), S(100, 8, 8)).up, false);
  assert.equal(c.nextTarget(by('squat'), S(100, 8, 8, 7)).up, false);
});
test('bench goes up after 80 x 8 on three sets', () => {
  const t = c.nextTarget(by('bench'), [...S(80, 8, 8, 8), ...S(75, 8)]);
  assert.equal(t.up, true); assert.equal(t.sets[0].w, 82.5);
});
test('far below range drops that set, just below holds it', () => {
  assert.deepEqual(c.nextTarget(by('bench'), S(80, 8, 6, 5, 4)).sets, [...S(80, 8, 7, 6), ...S(75, 6)]);
});
test('a fourth set is ignored', () => {
  assert.equal(c.nextTarget(by('incline-db'), S(25, 10, 10, 10, 6)).sets.length, 3);
});
test('assisted pull-ups progress towards bodyweight', () => {
  assert.equal(c.nextTarget(by('pullup'), S(-20, 10, 10, 10, 10)).sets[0].w, -17.5);
  assert.equal(c.nextTarget(by('pullup'), S(-20, 8, 8, 8, 3)).sets[3].w, -22.5);
});
test('seed target holds until a later session; light sessions never set targets', () => {
  const s = c.emptyState();
  s.targets.squat = { after: '2026-12-23', sets: S(90, 6, 6, 6) };
  s.sessions = [sess('2026-12-23', 'squat', S(50, 8, 8, 8))];
  assert.equal(c.targetFor(s, by('squat')).sets[0].w, 90);
  s.sessions.push(sess('2026-12-30', 'squat', S(95, 7, 7, 7)));
  assert.equal(c.targetFor(s, by('squat')).sets[0].w, 95);
  s.sessions.push(sess('2027-01-06', 'squat', S(60, 7, 7), { light: true }));
  assert.equal(c.targetFor(s, by('squat')).sets[0].w, 95);
});
test('lighter week counter and falling lifts', () => {
  const s = c.emptyState();
  for (let i = 0; i < 5; i++) s.sessions.push(sess(c.addDays('2026-12-28', 7 * i), 'bench', S(80 - 2.5 * i, 8, 8, 8, 8)));
  assert.equal(c.trainedWeeksSinceLight(s, '2027-02-01'), 5);
  assert.deepEqual(c.fallingLifts(s, '2027-01-26').map(e => e.id), ['bench']);
  s.lightWeeks['2027-02-01'] = true;
  assert.equal(c.trainedWeeksSinceLight(s, '2027-02-08'), 0);
  assert.equal(c.fallingLifts(s, '2027-02-08').length, 0);
});
test('weight advice', () => {
  const mk = kgs => ({ ...c.emptyState(), plan: { deficitStart: '2027-01-01', goalLow: 73, goalHigh: 75 }, body: kgs.map((kg, i) => ({ date: c.addDays('2027-01-04', 7 * i), kg })) });
  assert.match(c.weightAdvice(mk([79, 78.5, 78]), '2027-01-25').text, /On target/);
  assert.match(c.weightAdvice(mk([79, 79, 79]), '2027-01-25').text, /Cut 150-200/);
  assert.match(c.weightAdvice(mk([79, 77, 76]), '2027-01-25').text, /faster/);
  assert.match(c.weightAdvice(mk([79]), '2027-01-25').text, /three full weeks/);
  assert.match(c.weightAdvice(mk([]), '2026-12-25').text, /not started/);
});
test('plates', () => {
  assert.deepEqual(c.plates(80, 20), [25, 5]);
  assert.deepEqual(c.plates(82.5, 20), [25, 5, 1.25]);
  assert.equal(c.plates(81, 20), null);
});
test('backup round trip and rejection', () => {
  const s = c.emptyState(); s.sessions = [sess('2026-12-23', 'bench', S(80, 8))];
  assert.deepEqual(c.validate(JSON.parse(JSON.stringify(s))).sessions, s.sessions);
  assert.throws(() => c.validate({}));
  assert.throws(() => c.validate({ ...s, sessions: [{ date: 'x' }] }));
  assert.match(c.toMarkdown(s, '2026-12-24'), /Bench press \| 80 kg x 8 \|/);
});
test('typed-in lifts give a starting target until a newer session', () => {
  const s = c.emptyState();
  s.known.squat = { date: '2026-12-23', w: 100, r: 8 };
  assert.deepEqual(c.targetFor(s, by('squat')).sets, S(95, 6, 6, 6));
  s.known.squat = { date: '2026-12-23', w: 120, r: 1 };
  assert.deepEqual(c.targetFor(s, by('squat')).sets, S(95, 6, 6, 6));
  s.sessions = [sess('2026-12-24', 'squat', S(90, 7, 7, 7))];
  assert.equal(c.targetFor(s, by('squat')).sets[0].w, 90);
  assert.equal(c.startingTarget(by('pushdown'), { w: 95, r: 12 }).sets[0].w, 80);
  assert.equal(c.startingTarget(by('pullup'), { w: 0, r: 5 }, 79).sets[0].w, -12.5);
});
test('recommendations explain themselves', () => {
  assert.match(c.nextTarget(by('squat'), S(100, 8, 8, 8)).why, /goes up/);
  assert.match(c.nextTarget(by('squat'), S(100, 8, 7, 7)).why, /One more rep on set 2/);
  assert.match(c.nextTarget(by('bench'), S(80, 8, 8, 8, 4)).why, /drops/);
});
test('nothing is planned before the first session; later weeks are normal', () => {
  const s = c.emptyState();
  s.sessions = [sess('2026-12-23', 'bench', S(80, 8))];
  s.overrides = { '2026-12-24': 'lowerA', '2026-12-25': 'rest', '2026-12-26': 'upperB', '2026-12-27': 'lowerB' };
  const from = (d, n) => Array.from({ length: n }, (_, i) => c.planFor(s, c.addDays(d, i)));
  assert.deepEqual(from('2026-12-21', 7), ['rest', 'rest', 'upperA', 'lowerA', 'rest', 'upperB', 'lowerB'].map((x, i) => i === 2 ? 'rest' : x));
  const normal = ['upperA', 'lowerA', 'rest', 'upperB', 'lowerB', 'rest', 'rest'];
  assert.deepEqual(from('2026-12-28', 14), [...normal, ...normal]);
});
test('pilates can be ticked on any number of days', () => {
  const s = c.emptyState(); s.act.pilates = { '2026-12-23': true, '2026-12-24': true, '2026-12-28': true };
  assert.equal(c.activityInWeek(s, 'pilates', '2026-12-25'), 2);
  assert.deepEqual(c.validate(JSON.parse(JSON.stringify(s))).act, s.act);
  assert.deepEqual(c.validate({ app: 'workout-coach', version: 1, sessions: [], body: [], pilates: { '2026-12-23': true } }).act.pilates, { '2026-12-23': true });
  assert.match(c.toMarkdown(s, '2026-12-28'), /## Pilates/);
});
test('every exercise has its own figure', () => {
  for (const e of c.allExercises(c.emptyState())) { assert.ok(SPRITES.includes(e.id), e.id); assert.match(sprite(e.id, 'upperA', LOOK), /f1/); }
});
test('EXP and levels come from the log', () => {
  const s = c.emptyState(), full = (w, date) => ({ date, workout: w, done: true, entries: PROGRAM[w].ex.map(e => ({ id: e.id, sets: S(50, ...Array(e.sets).fill(8)) })) });
  s.sessions = [full('upperA', '2026-12-28'), full('lowerA', '2026-12-29'), full('upperB', '2026-12-31')];
  assert.deepEqual(c.weekProgress(s, '2026-12-30'), { done: 18, total: 23, full: false });
  assert.equal(c.progress(s).level, 1);
  const before = c.progress(s).xp;
  s.active = { ...full('lowerB', '2027-01-03'), done: false }; // moved from Friday to Sunday
  s.active.entries[4] = { id: 'knee-raise', sets: [], done: true };
  assert.equal(c.weekProgress(s, '2026-12-30').full, true);
  assert.deepEqual(c.progress(s), { level: 2, xp: before + 150 + c.XP.week });
  s.active.entries[0].sets.pop();
  assert.equal(c.progress(s).level, 1);
});
test('two phones that changed apart keep everything either one logged', async () => {
  const M = await import('../coach.js'), a = M.emptyState(), b = M.emptyState(), s = (id, date) => ({ id, date, workout: 'upperA', done: true, note: '', entries: [] });
  a.name = 'Mine'; b.name = 'Theirs'; a.sessions = [s('1', '2027-01-04'), s('2', '2027-01-05')]; b.sessions = [s('1', '2027-01-04'), s('3', '2027-01-05'), s('4', '2027-01-07')];
  a.body = [{ date: '2027-01-04', kg: 70 }]; b.body = [{ date: '2027-01-04', kg: 71 }, { date: '2027-01-06', kg: 72 }]; a.act = { pilates: { '2027-01-04': true } }; b.act = { pilates: { '2027-01-05': true }, yoga: { '2027-01-06': true } };
  const m = M.validate(JSON.parse(JSON.stringify(M.merge(a, b))));
  assert.equal(m.name, 'Mine'); assert.deepEqual(m.sessions.map(x => x.id), ['1', '2', '4']); assert.deepEqual(m.body.map(x => x.kg), [70, 72]);
  assert.deepEqual(m.act, { pilates: { '2027-01-05': true, '2027-01-04': true }, yoga: { '2027-01-06': true } }); assert.equal(a.sessions.length, 2);
  a.active = { ...s('4', '2027-01-07'), done: false, cur: 0 }; assert.equal(M.merge(a, b).sessions.length, 2); // reopened here: don't also bring back the finished one
});
test('knows when swapping logs would lose something', async () => {
  const M = await import('../coach.js'), a = M.emptyState(), b = M.emptyState(), s = (id, date, n) => ({ id, date, workout: 'upperA', done: true, note: '', entries: [{ id: 'bench', sets: Array(n).fill({ w: 60, r: 8 }) }] });
  assert.equal(M.loses(a, b), false); a.sessions = [s('1', '2027-01-04', 3)]; assert.equal(M.loses(a, b), true);
  b.sessions = [s('1', '2027-01-04', 4), s('2', '2027-01-05', 1)]; assert.equal(M.loses(a, b), false); assert.equal(M.loses(b, a), true);
  a.act = { pilates: { '2027-01-05': true } }; assert.equal(M.loses(a, b), true); b.act = a.act; a.body = [{ date: '2027-01-05', kg: 70 }]; assert.equal(M.loses(a, b), true);
});
test('warm-up sets climb to the working weight and can be loaded', async () => {
  const { LIB } = await import('../program.js'), w = (id, kg, first) => C.warmups(LIB[id], kg, first).map(s => s.w);
  assert.deepEqual(w('bench', 80), [20, 30, 47.5, 62.5]); assert.deepEqual(w('bench', 20), []); assert.deepEqual(w('db-bench', 30), [12, 18, 24]); assert.deepEqual(w('squat', 60, false), [35, 47.5]);
  for (const e of Object.values(LIB)) for (let kg = 5; kg <= 200; kg += 2.5) { const l = C.warmups(e, kg); for (const [i, s] of l.entries()) { assert.ok(s.w < kg && (!i || s.w > l[i - 1].w), `${e.id} ${kg}`); if (e.bar) assert.ok(C.plates(s.w, e.bar)); } }
});
test('personal bests need something to beat, and count once per lift per session', () => {
  const s = C.emptyState(), e = C.allExercises(s).find(x => x.id === 'bench'), ses = (id, date, sets) => ({ id, date, workout: 'upperA', done: true, entries: [{ id: 'bench', sets }] });
  assert.equal(C.isBest(s, e, { w: 80, r: 8 }), false);
  s.sessions = [ses('1', '2026-12-01', [{ w: 80, r: 6 }, { w: 80, r: 5 }])];
  assert.equal(C.isBest(s, e, { w: 80, r: 7 }), true); assert.equal(C.isBest(s, e, { w: 80, r: 6 }), false); assert.equal(C.isBest(s, e, { w: 80, r: 7 }, '1'), false);
  assert.equal(C.countBests(s), 0);
  s.sessions.push(ses('2', '2026-12-04', [{ w: 80, r: 7 }, { w: 82.5, r: 7 }]), ses('3', '2026-12-08', [{ w: 70, r: 5 }]));
  assert.equal(C.countBests(s), 1); assert.equal(C.bestSet(s, e).w, 82.5);
  s.known.bench = { date: '2026-12-09', w: 100, r: 5 }; assert.equal(C.isBest(s, e, { w: 90, r: 5 }), false);
});
test('every exercise has two or three form tips', async () => {
  const { TIPS } = await import('../tips.js'), { LIB } = await import('../program.js');
  const { GRIP } = await import('../tips.js'), handsFree = 'superman leg-press iso-leg-press bw-squat glute-bridge sl-bridge bw-lunge step-up leg-ext leg-curl calf bw-calf dead-bug floor-crunch seated-curl db-leg-curl slide-curl nordic hack-squat seated-calf leg-raise'.split(' ');
  assert.deepEqual([...Object.keys(GRIP), ...handsFree].sort(), Object.keys(LIB).sort()); assert.ok(Object.values(GRIP).every(g => /palm|hand|thumb/i.test(g) && !g.endsWith('.')));
  assert.deepEqual(Object.keys(TIPS).sort(), Object.keys(LIB).sort()); assert.ok(Object.values(TIPS).every(t => t.length > 1 && t.length < 4));
});
test('streaks, badges and special days', () => {
  const s = C.emptyState(); s.banked = ['2026-11-30', '2026-12-07', '2026-12-14', '2026-11-09'];
  assert.deepEqual(C.streak(s, '2026-12-23'), { now: 3, best: 3 }); assert.deepEqual(C.streak(s, '2026-12-30'), { now: 0, best: 3 });
  const got = C.badges(s, '2026-12-23').filter(b => b.got).map(b => b.id); assert.deepEqual(got, ['run2']);
  assert.equal(C.hatFor(s, '2026-12-25'), 'santa'); assert.equal(C.hatFor(s, '2026-10-31'), 'witch'); assert.equal(C.hatFor(s, '2027-01-01'), 'party'); assert.equal(C.hatFor(s, '2027-03-03'), null);
  s.birthday = '02-29'; assert.equal(C.hatFor(s, '2027-02-28'), 'birthday'); assert.equal(C.hatFor(s, '2028-02-28'), null); assert.equal(C.hatFor(s, '2028-02-29'), 'birthday');
});
test('one-tap calories: offered once, then left alone for two weeks, and never too low', () => {
  const s = C.emptyState(); s.food.kcal = 2000; for (let i = 0; i < 28; i++) s.body.push({ date: C.addDays('2026-11-23', i), kg: 80, waist: null });
  const a = C.weightAdvice(s, '2026-12-22'); assert.equal(a.kcal, 1850);
  s.food.tuned = { date: '2026-12-22', from: 2000 }; s.food.kcal = 1850; assert.equal(C.weightAdvice(s, '2026-12-28').kcal, undefined); assert.equal(C.weightAdvice(s, '2026-12-28').wait, true);
  delete s.food.tuned; s.food.kcal = 1500; assert.equal(C.weightAdvice(s, '2026-12-22').kcal, undefined);
});
test('new details survive a backup, and rubbish in them is dropped', () => {
  const s = C.emptyState(); Object.assign(s, { notes: { bench: 'Pins at 4' }, birthday: '02-29', badges: ['first'], pair: 'A'.repeat(22) }); s.look.fit = 'cape'; s.look.room = 'moon'; s.food.favs = { oats: '2026-12-01' }; s.food.tuned = { date: '2026-12-01', from: null };
  const v = C.validate(JSON.parse(JSON.stringify(s))); for (const k of ['notes', 'birthday', 'badges', 'pair', 'look', 'food']) assert.deepEqual(v[k], s[k], k);
  const b = C.validate({ ...s, notes: { nope: 'x', bench: 5 }, birthday: '13-40', badges: 'x', pair: '../users/x', look: { fit: '<b>', room: 'constructor' }, food: { favs: { oats: '<i>', zzz: '2026-12-01' }, tuned: 4 } });
  assert.deepEqual([b.notes, b.birthday, b.badges, b.pair, b.look.fit, b.look.room, b.food.favs, b.food.tuned], [{}, null, null, null, 'none', 'none', {}, undefined]);
  const old = JSON.parse(JSON.stringify(C.emptyState())); for (const k of ['notes', 'birthday', 'badges', 'pair']) delete old[k]; delete old.food.favs; delete old.look.fit; assert.equal(C.validate(old).look.fit, 'none');
  assert.equal(C.loses(s, C.emptyState()), true);
});

test('notes on exercises and activities are kept, listed, exported, merged and cleaned', () => {
  const mk = (id, date, en) => ({ id, date, workout: 'upperA', done: true, entries: [{ id: 'bench', sets: [], ...en }] });
  const a = c.emptyState(); a.sessions = [mk('2', '2027-01-06', { note: 'Shoulder sore,\nstopped | early' }), mk('1', '2027-01-04', { sets: S(80, 8), note: 'Felt easy' })];
  a.act = { pilates: { '2027-01-05': true, '2027-01-06': true } }; a.actNotes = { pilates: { '2027-01-05': '40 minutes' } };
  assert.deepEqual(c.logFor(a, 'bench').map(x => [x.date, x.sets.length, x.note]), [['2027-01-04', 1, 'Felt easy'], ['2027-01-06', 0, 'Shoulder sore,\nstopped | early']]);
  assert.equal(c.historyFor(a, 'bench').length, 1, 'a note on its own never moves a target'); assert.equal(c.exercisesDone(a, a.sessions[0]), 0);
  const back = c.validate(JSON.parse(JSON.stringify(a))); assert.deepEqual(back.sessions, a.sessions); assert.deepEqual(back.actNotes, a.actNotes);
  const old = JSON.parse(JSON.stringify(a)); delete old.actNotes; assert.deepEqual(c.validate(old).actNotes, {}, 'older backups still load');
  const bad = JSON.parse(JSON.stringify(a)); bad.sessions[0].entries[0].note = { x: 1 }; bad.sessions[1].entries[0].note = 'y'.repeat(999); bad.actNotes = { nope: {}, pilates: { '2027-01-05': 5, x: 'y' } };
  const v = c.validate(bad); assert.equal(v.sessions[0].entries[0].note, undefined); assert.equal(v.sessions[1].entries[0].note.length, c.NOTE); assert.deepEqual(v.actNotes, { pilates: {} });
  const b = c.emptyState(); b.act = { pilates: { '2027-01-06': true } }; b.actNotes = { pilates: { '2027-01-06': 'Other phone' } };
  assert.deepEqual(c.merge(b, a).actNotes.pilates, { '2027-01-05': '40 minutes', '2027-01-06': 'Other phone' });
  const less = structuredClone(a); delete less.sessions[1].entries[0].note; assert.equal(c.loses(a, less), true); assert.equal(c.loses(less, a), false); assert.equal(c.loses(a, a), false);
  const no = structuredClone(a); no.actNotes = {}; assert.equal(c.loses(a, no), true);
  const md = c.toMarkdown(a, '2027-01-07'); assert.match(md, /Not completed \| Shoulder sore, stopped \/ early \|/); assert.match(md, /Felt easy/); assert.match(md, /: 40 minutes/);
});

test('reminders come on training days that still have something to do', () => {
  const s = c.emptyState(); s.sports = ['pilates']; s.sportDays = { pilates: [3] }; // the built-in week: Mon, Tue, Thu, Fri
  const now = new Date(2027, 1, 1, 6, 0), go = (at = '07:00', from = now) => c.remindersFor(s, from, at, 7), days = l => l.map(x => x.date.slice(-2)).join();
  assert.equal(days(go()), '01,02,03,04,05'); const l = go(); assert.match(l[0].title, /today$/); assert.match(l[2].body, /^Tick it off/); assert.equal(l[2].title, 'Pilates today'); assert.equal(l[0].at, new Date(2027, 1, 1, 7) / 1000);
  assert.equal(days(go('05:30')), '02,03,04,05', 'a time that has passed waits for the next day');
  const w = c.planFor(s, '2027-02-01'), w2 = c.planFor(s, '2027-02-02'), done = (date, workout) => ({ id: date, date, workout, done: true, entries: [] });
  s.sessions = [done('2027-02-01', w)]; assert.equal(days(go()), '02,03,04,05');
  s.sessions.push(done('2027-02-01', w2)); assert.equal(days(go()), '03,04,05', 'done early');
  s.act = { pilates: { '2027-02-03': true } }; assert.equal(days(go()), '04,05'); s.overrides['2027-02-04'] = 'rest'; assert.equal(days(go()), '05');
  assert(c.remindersFor(s, now, '07:00').length > 20); assert(c.remindersFor(s, now, '07:00').length <= 42);
});

test('the reminder sender is allowed by the page and only answers this app', async () => {
  const { readFileSync } = await import('node:fs'), { REMINDERS } = await import('../config.js'), file = f => readFileSync(new URL(`../${f}`, import.meta.url), 'utf8');
  assert.match(REMINDERS, /^https:\/\/[a-z0-9.-]+$/); assert(file('index.html').match(/connect-src [^;]*/)[0].includes(REMINDERS)); assert(file('sw.js').includes("'remind.js'"));
});

test('workout reminders mix it up, with a line from the boss of that week', () => {
  const s = c.emptyState(); s.sports = []; const now = new Date(2027, 1, 1, 6), l = c.remindersFor(s, now, '07:00'), weeks = {};
  for (const x of l) (weeks[c.monday(x.date)] ||= []).push(x.body);
  const foes = Object.values(weeks).map(w => { assert.equal(w.length, 4); assert.equal(w.filter(b => b === 'Ready, player one?').length, 2); assert.equal(new Set(w).size, 3); return w.find(b => b.endsWith('is hoping you skip this one')).split(' is ')[0]; });
  assert.equal(foes[0], c.nextStage(s, '2027-02-01').boss[0]); assert.equal(new Set(foes).size, foes.length, 'a new boss each week');
  assert(new Set(Object.values(weeks).map(w => w.map(b => b === 'Ready, player one?').join())).size > 1, 'not the same days every week');
  s.games = { '2027-01-25': [100, null] }; assert.equal(c.remindersFor(s, now, '07:00').find(x => /hoping/.test(x.body)).body.split(' is ')[0], c.nextStage(s, '2027-02-01').boss[0]);
  assert.deepEqual(c.remindersFor(s, new Date(2027, 1, 2, 6), '07:00').slice(0, 5), c.remindersFor(s, now, '07:00').slice(1, 6), 'the same from one day to the next');
});

test('a finished session adds up its weight', () => {
  const s = [{ w: 50, r: 10 }, { w: 60, r: 5 }];
  assert.deepEqual(C.lifted([[{ unit: 'kg' }, s], [{ unit: 'hand' }, [{ w: 20, r: 10 }]], [{ unit: 'stack' }, s], [{ unit: 'body' }, [{ w: 0, r: 8 }]], [{ unit: 'reps' }, [{ w: 0, r: 12 }]]]), 1200);
  assert.deepEqual(C.lifted([]), 0);
});
test('the links in emails use a code once and never leave it in the address', async () => {
  const { readFileSync } = await import('node:fs'), app = readFileSync(new URL('../app.js', import.meta.url), 'utf8'), take = app.slice(app.indexOf('function takeMail()'), app.indexOf('function takeCode()'));
  assert.ok(take.indexOf('history.replaceState') > 0 && take.indexOf('history.replaceState') < take.indexOf('Cloud.linkFor')); assert.ok(!take.includes('confirmEmail'), 'confirming waits for a press, so mail scanners cannot use the link up');
  assert.ok(app.indexOf('\ntakeMove(); takeMail(); takeCode(); takeLink();\n') > 0);
});

test('Pilates remembers the class and the light and heavy dumbbells', () => {
  const s = c.emptyState(), D = '2027-01-05', E = '2027-01-07', say = (d = D) => c.classText(s, 'pilates', d); s.act = { pilates: { [D]: true, [E]: true } }; assert.equal(say(), '');
  c.setHand(s, D, 'light', 2); assert.deepEqual(s.classes, {}); c.setClass(s, D, 'reformer'); assert.equal(say(), 'Reformer'); c.setHand(s, D, 'heavy', 4); assert.equal(say(), 'Reformer, 4 kg heavy'); c.setHand(s, D, 'light', 2); assert.equal(say(), 'Reformer, 2 kg light and 4 kg heavy');
  assert.equal(c.classText(s, 'yoga', D), ''); c.setClass(s, E, 'reformer'); assert.equal(c.lastHand(s, E), '2 kg light and 4 kg heavy'); c.setClass(s, E, 'mat'); assert.equal(c.lastHand(s, E), '', 'only from the same kind of class');
  assert.deepEqual(c.validate(JSON.parse(JSON.stringify(s))).classes, s.classes); const no = structuredClone(s); no.classes = {}; assert.equal(c.loses(s, no), true); assert.deepEqual(c.merge(no, s).classes, s.classes);
  c.setClass(s, D, 'mat'); assert.equal(say(), 'Mat, 2 kg light and 4 kg heavy', 'fixing the class keeps the weights'); c.setHand(s, D, 'light', 2); assert.equal(say(), 'Mat, 4 kg heavy'); c.setHand(s, D); assert.equal(say(), 'Mat, no dumbbells'); c.setHand(s, D, 'light', 1); assert.equal(say(), 'Mat, 1 kg light');
  s.classes = { [D]: { kind: 'mat', kg: [1, 2, 99] }, x: { kind: 'mat' }, '2027-01-06': { kind: 'pool' }, [E]: { kind: 'mat', light: 9, heavy: 3 } }; s.classes = c.validate(s).classes; assert.deepEqual(s.classes, { [D]: { kind: 'mat', kg: [1, 2] }, [E]: { kind: 'mat', heavy: 3 } });
  assert.equal(say(), 'Mat, 1 and 2 kg', 'logged before light and heavy'); c.setHand(s, D, 'heavy', 2); assert.deepEqual(s.classes[D], { kind: 'mat', heavy: 2 });
});
