import test from 'node:test';
import assert from 'node:assert/strict';
import * as Y from '../cycle.js';
import * as C from '../coach.js';
import { LIB, PROGRAM, useProgram } from '../program.js';
import { buildPlan, cleanAnswers, kitOf, LEVELS } from '../plan.js';

const at = 1e12, reg = { kind: 'regular', start: '2027-01-01', len: 28, at }, on = n => C.addDays('2027-01-01', n - 1);
test('phases follow the days, and stop rather than guess when a period is long overdue', () => {
  const id = n => Y.phase(reg, on(n))?.id;
  assert.deepEqual([1, 5, 6, 12, 13, 15, 16, 28].map(id), ['period', 'period', 'after', 'after', 'mid', 'mid', 'before', 'before']);
  assert(!Y.phase(reg, on(28)).late && Y.phase(reg, on(29)).late); assert.equal(id(29), 'before'); assert.equal(id(43), undefined); assert.equal(id(0), undefined);
  for (let len = Y.LEN[0]; len <= Y.LEN[1]; len++) for (let n = 1; n <= len; n++) assert(Y.PHASES[Y.phase({ ...reg, len }, on(n)).id]);
  for (const kind of ['irregular', 'hormonal', 'none']) assert.equal(Y.phase({ kind, at }, on(3)), null);
  assert.equal(Y.phase({ ...reg, start: '2027-04-01' }, '2027-04-10').n, 10); // clocks change in between
});
test('how someone feels always beats the phase', () => {
  const how = (n, feel, plain) => Y.plan({ ...reg, day: { date: on(n), feel, plain } }, on(n)).how;
  for (const n of [2, 8, 14, 20, 60]) { assert.equal(how(n, 'rough'), 'easy'); assert.equal(how(n, 'rough', true), 'normal'); }
  assert.deepEqual([2, 8, 14, 20].map(n => how(n, 'good')), ['normal', 'plus', 'push', 'normal']); assert.deepEqual([2, 8, 14, 20].map(n => how(n)), ['easy', 'normal', 'normal', 'steady']);
  assert.equal(Y.plan({ ...reg, day: { date: on(1), feel: 'rough' } }, on(8)).how, 'normal'); // yesterday's answer is not today's
  assert.equal(Y.plan({ kind: 'none', at, day: { date: on(1), feel: 'rough' } }, on(1)).how, 'easy');
});
test('answers are checked', () => {
  const t = '2027-02-01', p = f => Y.problem({ kind: 'regular', start: '2027-01-20', len: '28', ...f }, t);
  assert.equal(p({}), ''); assert(p({ kind: null }) && p({ start: '' }) && p({ start: '2027-02-02' }) && p({ start: '2026-11-01' }) && p({ len: '19' }) && p({ len: '28.5' }) && p({ len: '' })); assert.equal(p({ kind: 'none', start: '' }), '');
  assert.equal(Y.clean({ ...reg, start: '2027-02-31' }), null); assert.equal(Y.clean({ ...reg, len: 90 }), null); assert.equal(Y.clean({ kind: 'toString', at }), null);
  assert.deepEqual(Y.clean({ ...reg, day: { feel: 'rough' }, online: true, extra: 1 }), reg); // today's answer never goes online
});
test('phones follow the account: saved, taken offline and deleted', () => {
  assert.deepEqual(Y.follow(null, reg), { ...reg, online: true }); assert.equal(Y.follow(null, { off: at }), null); assert.equal(Y.follow({ ...reg, online: true }, { gone: at + 1 }), null);
  assert.deepEqual(Y.follow({ ...reg, online: true }, { off: at + 1 }), { ...reg, online: false }); assert.deepEqual(Y.follow({ ...reg, online: false }, null), { ...reg, online: false });
  const later = { ...reg, len: 30, at: at + 5 }; assert.equal(Y.follow({ ...later, online: true }, { gone: at }).len, 30); assert.equal(Y.follow({ ...later, online: false }, reg).online, false);
  const s = x => ({ ...C.emptyState(), cycle: x }); assert.deepEqual(C.merge(s(reg), s({ gone: at + 1 })).cycle, { gone: at + 1 }); assert.deepEqual(C.merge(s(later), s({ off: at })).cycle, later); assert.deepEqual(C.merge(s(null), s(reg)).cycle, reg);
  assert.equal(C.validate({ ...C.emptyState(), cycle: { kind: 'regular', at } }).cycle, null); assert.equal(C.validate(C.emptyState()).cycle, null);
});
test('gentler swaps suit the person and never repeat an exercise', () => {
  const kit = kitOf({ place: 'gym' }), all = id => LIB[id].needs.every(k => kit.has(k)), ids = Object.keys(LIB);
  for (const a of ids) for (const b of ids) if (a !== b) { const l = Y.gentler([a, b, 'leg-press'].filter((x, i, m) => m.indexOf(x) === i), all); assert.equal(new Set(l).size, l.length); }
  assert.deepEqual(Y.gentler(['squat', 'rdl', 'crunch'], all), ['leg-press', 'leg-curl', 'dead-bug']); assert.deepEqual(Y.gentler(['squat', 'rdl'], () => false), ['squat', 'rdl']);
  assert.deepEqual(Y.gentler(['squat'], id => !LIB[id].needs.length), ['bw-squat']);
});
test('an easier session earns the same EXP, finishes the week and leaves targets alone', () => {
  const me = { goal: 'build', level: Object.keys(LEVELS)[1], place: 'gym', days: [1, 4], mins: 60, sports: [], sportDays: {}, sore: [], hurt: [], kit: [], split: 'mix', focus: [], mode: 'full' };
  useProgram(buildPlan(cleanAnswers(me)));
  const run = easy => {
    const s = { ...C.emptyState(), sports: [], sessions: [] };
    ['2027-01-04', '2027-01-07'].forEach((date, i) => { const w = C.planFor(s, date), ex = PROGRAM[w].ex; s.sessions.push({ id: String(i), date, workout: w, light: false, ...(easy && { easy: true }), note: '', done: true, entries: ex.map(e => ({ id: e.id, sets: Array.from({ length: C.setCount(e, false, easy) }, () => ({ w: 40, r: e.lo })) })) }); });
    return C.validate(structuredClone(s));
  };
  const a = run(false), b = run(true); assert(b.sessions[0].easy); assert(b.sessions[0].entries.reduce((n, e) => n + e.sets.length, 0) < a.sessions[0].entries.reduce((n, e) => n + e.sets.length, 0));
  assert.deepEqual(C.progress(b), C.progress(a)); assert(C.weekProgress(b, '2027-01-04').full); assert.equal(C.bossPower(b, '2027-01-04').power, C.bossPower(a, '2027-01-04').power);
  const e = PROGRAM[C.planFor(b, '2027-01-04')].ex[0]; assert.equal(C.targetFor(b, e), null); assert(C.targetFor(a, e));
  b.sessions[0].entries[0].sets.pop(); assert(C.progress(b).xp < C.progress(a).xp); // a set skipped is still a set skipped
  useProgram(null);
});
