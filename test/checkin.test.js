// The questions after someone's first week of using the app.
import test from 'node:test';
import assert from 'node:assert/strict';
import * as C from '../coach.js';
import * as A from '../checkin.js';
import { buildPlan } from '../plan.js';
import { useProgram } from '../program.js';

const me = { mode: 'full', sex: 'f', age: 30, cm: 170, kg: 70, goal: 'build', level: 'some', place: 'gym', kit: [], days: [1, 3, 5], mins: 60, sports: [], sportDays: {}, sore: [], hurt: [], split: 'mix', focus: [] };
const start = () => { const s = { ...C.emptyState(), me, program: buildPlan(me), planFrom: '2027-03-01', onboarded: true }; useProgram(s.program); return s; };
const trained = (s, ...dates) => { for (const date of dates) { const workout = C.planFor(s, date), w = workout === 'rest' ? 'fullA' : workout; s.sessions.push({ id: date, date, workout: w, done: true, note: '', plan: s.program.ex[w], entries: (s.program.ex[w] || []).map(e => ({ id: e.id, note: '', sets: Array.from({ length: e.sets }, () => ({ w: 20, r: 8 })) })) }); } return s; };

test('they are asked when the first week is over, not before', () => {
  assert.equal(A.checkDue(start(), '2027-03-20'), false, 'nothing done yet');
  const s = trained(start(), '2027-03-01', '2027-03-03'); assert.equal(A.checkDue(s, '2027-03-07'), false); assert.equal(A.checkDue(s, '2027-03-08'), true);
  trained(s, '2027-03-05'); assert(C.weekProgress(s, '2027-03-05').full); assert.equal(A.checkDue(s, '2027-03-05'), false, 'the boss comes first'); s.games['2027-03-01'] = [5, null]; assert.equal(A.checkDue(s, '2027-03-05'), true);
  assert.equal(A.checkDue({ ...s, active: {} }, '2027-03-08'), false, 'never in the middle of a session');
  const late = trained(start(), '2027-03-06'); assert.equal(A.checkDue(late, '2027-03-08'), false, 'started on a Saturday'); assert.equal(A.checkDue(late, '2027-03-09'), true);
});

test('saying not now asks once more, a week later', () => {
  const s = trained(start(), '2027-03-01'); A.putOff(s, '2027-03-08'); assert.deepEqual(s.asked, { later: '2027-03-15' }); assert.equal(A.checkDue(s, '2027-03-14'), false); assert.equal(A.checkDue(s, '2027-03-15'), true);
  A.putOff(s, '2027-03-15'); assert.equal(A.checkDue(s, '2027-06-01'), false);
  const other = { ...structuredClone(s), asked: { later: '2027-03-15' } }; assert(C.merge(other, s).asked.done && C.merge(s, other).asked.done, 'an answer on one phone counts on the other');
  assert.deepEqual(C.validate(JSON.parse(JSON.stringify(s))).asked, { done: true }); assert.equal(C.validate({ ...s, asked: { later: 'x' } }).asked, null);
});

test('scores survive the trip to the inbox and are averaged', () => {
  const all = Object.fromEntries(A.questions().map(q => [q[0], 5])), text = A.report(all, 'x'.repeat(2000)); assert(text.length <= 1000, 'the online rules allow 1000 letters');
  const r = A.readReport(A.report({ 'Easy to use': 4, Motivation: 2 }, ' More machines\n\nEasy to use: 1/5 ')); assert.deepEqual(r, { scores: { 'Easy to use': 4, Motivation: 2 }, say: 'More machines\n\nEasy to use: 1/5' });
  assert.equal(A.readReport('Love it'), null); assert.equal(A.readReport('First week scores\nBad: 9/5'), null);
  const a = A.averages([A.report({ 'Easy to use': 4 }, ''), A.report({ 'Easy to use': 3, Motivation: 5 }, 'hi'), 'Love it']); assert.equal(a.people, 2); assert.deepEqual(a.list, [['Easy to use', 3.5, 2], ['Motivation', 5, 1]]);
});
