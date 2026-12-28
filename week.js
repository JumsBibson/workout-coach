// Change what happens on each day of the week, for good. Pure logic, covered by test/days.test.js.
// It works on a copy, so nothing changes until it is saved. Workouts keep to the ids everything else knows (see NAMES), with their own name on top.
import { LIB, NAMES, PROGRAM, WEEK, PARTS, focus } from './program.js';
import { oneWorkout, SPORTS } from './plan.js';
import { addDays, fullWeeks, startDate, monday, parse, noLifts, slots, moveWeek, bossless, weekProgress, planDays, LEAST, didActivity } from './coach.js';

export const MOST = 6;
// name, what it trains, the slots it fills (see plan.js), ids to borrow first, and whether it is counted with letters.
export const KINDS = {
  upper: ['Upper', 'Chest, back, shoulders and arms', 'incline vpull vpush row2 delt bi', 'upperA upperB push pull', 'ABCDEFG'],
  lower: ['Lower', 'Legs, glutes and calves', 'squat2 hinge2 lunge ham quad calf', 'lowerA lowerB legs', 'ABCDEFG'],
  full: ['Full Body', 'A bit of everything', 'squat2 incline row2 ham rear core', 'fullA fullB fullC', 'ABCDEFG'],
  push: ['Push', 'Chest, shoulders and triceps', 'chest2 vpush incline delt tri tri2', 'push upperA upperB'],
  pull: ['Pull', 'Back and biceps', 'vpull row2 pull2 rear bi bi2', 'pull upperB upperA'],
  arms: ['Arms', 'Biceps, triceps and shoulders', 'vpush bi tri delt bi2 tri2', 'upperB upperA push'],
  glutes: ['Glutes and core', 'Glutes, hamstrings and stomach', 'glute hinge2 ham lunge core core2', 'lowerB legs lowerA'],
};
export const CARDIO = ['running', 'cycling', 'swimming', 'hiking', 'boxing', 'tennis', 'football', 'basketball', 'yoga', 'pilates'];
const stored = () => Object.fromEntries(Object.entries(PROGRAM).map(([k, w]) => [k, w.ex.map(e => ({ id: e.id, sets: e.sets, lo: e.lo, hi: e.hi, main: !!e.main, compound: !!e.compound, swaps: (e.swaps || []).map(s => s.id) }))]));

// A copy of the week to play with. acts holds any activity picked here, by weekday.
export const draftWeek = state => ({ ex: structuredClone(state.program?.ex || stored()), names: Object.fromEntries(Object.keys(PROGRAM).map(k => [k, PROGRAM[k].name])), week: [...WEEK], was: [...WEEK], made: {}, moves: { ...state.program?.moves }, had: { ...state.program?.moves }, acts: {}, off: {} });
export const usedKeys = q => [...new Set(q.week.filter(w => w !== 'rest'))];
// Whatever was on the day makes way, including cardio that was picked here before.
function clear(q, day) {
  const id = q.had[day]; if (id && !q.off[day]?.includes(id)) q.off[day] = [...(q.off[day] || []), id];
  q.week[day] = 'rest'; delete q.acts[day]; delete q.moves[day];
}
const tidy = q => { for (const k of Object.keys(q.made)) if (!q.week.includes(k)) { delete q.made[k]; delete q.ex[k]; delete q.names[k]; } };

export function setRest(q, day) { clear(q, day); tidy(q); }
export function setWorkout(q, day, key) { if (!q.ex[key]) return; clear(q, day); q.week[day] = key; tidy(q); }
export function setActivity(q, day, id) { clear(q, day); q.acts[day] = q.moves[day] = id; q.off[day] = (q.off[day] || []).filter(x => x !== id); tidy(q); }
// Makes a new workout of a kind for that day. False when there is no room for another.
export function setNew(q, day, kind, me) {
  const [name, , slots, ids, letters] = KINDS[kind], old = q.week[day]; clear(q, day); tidy(q);
  const key = [...ids.split(' '), ...Object.keys(NAMES)].find(k => !q.ex[k]); if (!key) { q.week[day] = q.ex[old] ? old : 'rest'; return false; }
  const list = oneWorkout(slots, me, new Set(usedKeys(q).flatMap(k => q.ex[k].map(e => e.id)))), taken = new Set(Object.values(q.names).map(n => n.toLowerCase()));
  const labels = letters ? [...letters].map(l => `${name} ${l}`) : [name, ...[2, 3, 4, 5, 6, 7].map(n => `${name} ${n}`)];
  // With letters, carry on from the last one: after Upper A and Upper B comes Upper C.
  q.ex[key] = list; q.names[key] = labels.find(l => !taken.has(l.toLowerCase())) || name; q.made[key] = kind; q.week[day] = key; return true;
}
// Whether a kind gives a proper workout with their equipment and sore spots, and one that still trains what it says.
export function works(kind, me) {
  const l = oneWorkout(KINDS[kind][2], me).map(e => e.id), legs = l.filter(id => PARTS.Legs.includes(id)).length, arms = l.filter(id => PARTS.Arms.includes(id)).length;
  return l.length >= 4 && ({ lower: legs >= 3, glutes: legs >= 2, upper: legs < 2, push: focus(l) === 'push', pull: focus(l) === 'pull', arms: arms >= 2 && !legs }[kind] ?? true);
}
export const changed = q => q.week.some((w, i) => w !== q.was[i]) || Object.entries(q.acts).some(([d, id]) => q.had[d] !== id) || Object.values(q.off).some(l => l.length);
// Takes an activity that was already planned off a day, or puts it back.
export function toggleOff(q, day, id) { const l = q.off[day] || []; const back = l.includes(id); q.off[day] = back ? l.filter(x => x !== id) : [...l, id]; if (q.had[day] === id) { if (back) q.moves[day] = id; else delete q.moves[day]; } }
export const weekProblem = q => { const n = q.week.filter(w => w !== 'rest').length; return !n ? 'Keep at least one workout. To stop lifting altogether, use Start the questions under More.' : n > MOST ? 'Keep at least one day without a workout.' : ''; };
const trains = (q, k) => focus(q.ex[k].map(e => e.id));
// Friendly things to know, never a reason to stop.
export function hints(q) {
  const out = [], days = [1, 2, 3, 4, 5, 6, 0], kind = i => q.week[i] === 'rest' ? '' : trains(q, q.week[i]), all = usedKeys(q).map(k => trains(q, k)), legs = k => k === 'lower' || k === 'full', top = k => k && k !== 'lower';
  const row = f => days.some(i => f(kind(i)) && f(kind((i + 1) % 7)) && !(kind(i) === 'push' && kind((i + 1) % 7) === 'pull') && !(kind(i) === 'pull' && kind((i + 1) % 7) === 'push'));
  if (row(legs)) out.push('You have leg work two days in a row. A day between them helps you recover.'); if (row(top)) out.push('You have upper body work two days in a row. A day between them helps you recover.');
  if (all.length && !all.some(legs)) out.push('Nothing in this week trains your legs.'); if (all.length && !all.some(top)) out.push('Nothing in this week trains your upper body.');
  if (planDays(q.week, q.moves) < LEAST) out.push(`The boss only turns up for weeks with ${LEAST} or more days planned.`);
  return out;
}
// The new plan as it will be stored, with the activities to put on or take off.
export function planOf(q) {
  const keep = usedKeys(q), names = Object.fromEntries(keep.filter(k => q.names[k] !== NAMES[k]).map(k => [k, q.names[k]]));
  return { program: { ex: Object.fromEntries(keep.map(k => [k, q.ex[k]])), week: [...q.week], ...(Object.keys(names).length && { names }), ...(Object.keys(q.moves).length && { moves: { ...q.moves } }) }, acts: { ...q.acts }, off: structuredClone(q.off) };
}
const nextFrom = (state, today) => state.sessions.some(s => s.done && s.date === today) || didActivity(state, state.program?.moves?.[parse(today).getDay()], today) ? addDays(today, 1) : today;
// How many days this week would lose if this plan started now. Cutting a week short is never a shortcut to the boss.
export function shortBy(state, n, today) {
  if (noLifts() || !Object.keys(n.program.ex).length || !state.sessions.some(s => s.done) || bossless(state, today) || weekProgress(state, today).full) return 0;
  const m = monday(today), from = nextFrom(state, today), old = slots(state, today), v = moveWeek(state, today);
  const left = [...Array(7)].map((_, i) => addDays(m, i)).filter(d => d >= from).filter(d => { const i = parse(d).getDay(); return n.program.week[i] !== 'rest' || n.program.moves?.[i]; }).length;
  return Math.max(0, old.length + v.total - old.filter(x => x.by).length - v.done - left);
}
// n: { program, clear, acts, off, sports, sportDays }. clear is for a plan made from scratch, where old swaps no longer apply. Weeks already won are banked first.
export function startPlan(state, n, today, from = nextFrom(state, today)) {
  state.banked = fullWeeks(state);
  if (n.clear) { state.always = {}; state.fresh = from; } else state.fresh ??= state.planFrom || startDate(state) || from;
  // The first plan had its own weight jumps, which would be lost with it.
  if (!state.program) for (const w of Object.values(PROGRAM)) for (const e of w.ex) if (LIB[e.id] && LIB[e.id].step !== e.step) state.steps[e.id] ??= e.step;
  state.program = n.program; state.planFrom = from; state.next = null; state.overrides = Object.fromEntries(Object.entries(state.overrides).filter(([d]) => d < from));
  if (n.sports) { state.sports = [...n.sports]; state.sportDays = structuredClone(n.sportDays); }
  for (const [day, ids] of Object.entries(n.off || {})) for (const id of ids) state.sportDays[id] = (state.sportDays[id] || []).filter(d => d !== +day);
  for (const [day, id] of Object.entries(n.acts || {})) if (SPORTS[id]) { if (!state.sports.includes(id)) state.sports.push(id); state.sportDays[id] = [...new Set([...(state.sportDays[id] || []), +day])]; }
  if (state.me) { state.me.sports = [...state.sports]; state.me.sportDays = structuredClone(state.sportDays); }
  delete state.mdHead;
}
export const waitPlan = (state, n, today) => { state.next = { ...n, from: addDays(monday(today), 7) }; };
export const startToday = (state, n, today) => { startPlan(state, n, today); state.skip = monday(today); };
// The waiting plan's day has come.
export function startNext(state, today) { const n = state.next; if (!n || today < n.from) return false; startPlan(state, n, today, n.from); return true; }
