// Pure coaching logic: no DOM, no storage. Covered by test/coach.test.js.
import { PROGRAM, WEEK, LIB, NAMES, sessionEx, goodPlan, goodProgram, useProgram } from './program.js';
import { SPORTS, poseOf, addOwn, calories, cleanAnswers, cleanText, OWN_NAME, ANY_WEEK, EXP_EACH, MINI_EXP, BOSS_EXP, MOST_SETS } from './plan.js';
import { known } from './side.js';
import { LOOT, PRICE, TEAM, EGGS, EGG, eggChance, stageFor, kitchen, openChest } from './loot.js';
import { cleanLook } from './sprites.js';
import { cleanOnline, newer } from './cycle.js';
import { baseTargets, cleanFood, cleanMate, okLink, MEALS, SLOTS } from './meals.js';

/* ---------- dates (local calendar days as YYYY-MM-DD) ---------- */
export const iso = d => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
export const parse = s => { const [y, m, d] = s.split('-').map(Number); return new Date(y, m - 1, d, 12); };
export const addDays = (s, n) => { const d = parse(s); d.setDate(d.getDate() + n); return iso(d); };
export const monday = s => addDays(s, -((parse(s).getDay() + 6) % 7));
export const daysBetween = (a, b) => Math.round((parse(b) - parse(a)) / 864e5);

// The plan starts on the first logged day: nothing before it counts as missed.
export const startDate = state => [...[...(state.sessions || []), state.active].filter(Boolean).map(s => s.date), state.planFrom].filter(Boolean).sort()[0];
export const beforeStart = (state, date) => { const s = startDate(state); return !!s && date < s; };
export const planFor = (state, date) => {
  const o = state.overrides?.[date];
  if (o === 'rest' || PROGRAM[o]) return o;
  return beforeStart(state, date) || (state.planFrom && date < state.planFrom) ? 'rest' : WEEK[parse(date).getDay()];
};
export const didActivity = (state, id, date) => !!state.act?.[id]?.[date];
export const activityInWeek = (state, id, date) => Object.keys(state.act?.[id] || {}).filter(d => monday(d) === monday(date)).length;
export const activitiesOn = (state, date) => state.sports.filter(id => didActivity(state, id, date) || state.sportDays?.[id]?.includes(parse(date).getDay()));

// What a workout reminder says. Half the week's workouts, picked at random, get something other than the usual line:
// always one from that week's boss, then the rest of NUDGES. The same day always gives the same answer.
const NUDGES = ['Those reps won’t do themselves', 'Your next level awaits', 'Go earn some EXP'];
const mixed = t => { let h = 7; for (const c of t) h = Math.imul(h ^ c.charCodeAt(0), 16777619); h ^= h >>> 15; h = Math.imul(h, 2246822519); return (h ^ h >>> 13) >>> 0; };
export function nudge(state, date, today) {
  const m = monday(date), now = monday(today), gym = [...Array(7)].map((_, i) => addDays(m, i)).filter(d => PROGRAM[planFor(state, d)]).sort((a, b) => mixed(a) - mixed(b)), i = gym.indexOf(date);
  if (i < 0 || i >= Math.max(1, Math.floor(gym.length / 2))) return 'Ready, player one?';
  if (i) return NUDGES[(mixed(m) + i) % NUDGES.length];
  const n = Object.keys(state.games || {}).length + stagesWaiting(state).length - (weekProgress(state, today).full ? 1 : 0) + Math.round(daysBetween(now, m) / 7);
  return `${stageFor(Math.max(0, n)).boss[0]} is hoping you skip this one`;
}
// Training days still to do, with what the reminder says. at is in seconds, in this phone's own time zone.
export function remindersFor(state, now, time, days = 42) {
  const n = state.next; if (!n) return remindList(state, now, time, days);
  // A new week is waiting to start, so reminders after that day come from it.
  const after = { ...state, next: null, program: n.program, planFrom: n.from, overrides: {}, ...(n.sports && { sports: n.sports, sportDays: n.sportDays }) }, first = remindList(state, now, time, days).filter(x => x.date < n.from);
  try { useProgram(n.program); return [...first, ...remindList(after, now, time, days).filter(x => x.date >= n.from)]; } finally { useProgram(state.program); }
}
function remindList(state, now, time, days) {
  const out = [], [h, m] = time.split(':').map(Number), full = {}, left = {}, first = iso(now);
  // Counted by workout, like the week itself: Saturday's session done on Friday needs no reminder on Saturday.
  const still = (date, w) => { const m = monday(date), k = m + w; left[k] ??= [...Array(7)].filter((_, i) => planFor(state, addDays(m, i)) === w).length - state.sessions.filter(s => s.done && s.workout === w && monday(s.date) === m).length; return left[k]-- > 0; };
  for (let i = 0; i < days; i++) {
    const date = addDays(first, i), w = planFor(state, date), at = parse(date); at.setHours(h, m, 0, 0);
    if (at <= now || beforeStart(state, date) || (full[monday(date)] ??= weekProgress(state, date).full) || state.active?.date === date) continue;
    const acts = (state.planFrom && date < state.planFrom ? [] : activitiesOn(state, date)).filter(id => !didActivity(state, id, date)).map(id => SPORTS[id].name), lift = PROGRAM[w] && !state.sessions.some(s => s.done && s.date === date) && still(date, w);
    if (!lift && !acts.length) continue;
    const title = `${[...(lift ? [PROGRAM[w].name] : []), ...acts].join(' and ')} today`;
    out.push({ date, at: Math.floor(at / 1000), title, body: lift ? nudge(state, date, first) : 'Tick it off when you’re done.' });
  }
  return out;
}

/* ---------- exercises ---------- */
export function resolve(state, base, swapId) {
  const swap = swapId && base.swaps?.find(s => s.id === swapId);
  const other = !swap && swapId && LIB[swapId]; // anything else from the library, keeping this slot's sets
  const reps = other && (other.lo ? [other.lo, other.hi] : other.unit === 'reps' ? [8, 15] : base.unit === 'reps' ? [8, 12] : [base.lo, base.hi]);
  const e = other ? { ...other, sets: base.sets, lo: reps[0], hi: reps[1], main: base.main, compound: base.compound, baseId: base.id } : swap ? { ...base, ...swap, baseId: base.id } : { ...base, baseId: base.id };
  const step = state.steps?.[e.id];
  return step > 0 ? { ...e, step } : e;
}
// What a workout really holds: the plan, with any "from now on" changes applied. `always` is { planned id: id used instead }.
export function usual(state, w) {
  const list = PROGRAM[w]?.ex || [], ids = new Set(list.map(b => b.id));
  return list.map(b => { const to = state.always?.[b.id]; return to && LIB[to] && !ids.has(to) && ids.add(to) ? resolve(state, b, to) : resolve(state, b); });
}
export function allExercises(state) {
  const seen = new Map();
  for (const w of Object.values(PROGRAM)) for (const b of w.ex) {
    for (const id of [null, ...(b.swaps || []).map(s => s.id)]) {
      const e = resolve(state, b, id);
      if (!seen.has(e.id)) seen.set(e.id, e);
    }
  }
  return [...seen.values()];
}
// Current plan plus anything else in the log, so old sessions keep their names after a plan change.
export function loggedExercises(state) {
  const m = new Map(allExercises(state).map(e => [e.id, e]));
  for (const w of Object.keys(PROGRAM)) for (const e of usual(state, w)) if (!m.has(e.id)) m.set(e.id, e);
  for (const s of state.sessions) for (const en of s.entries) if (!m.has(en.id) && LIB[en.id]) m.set(en.id, resolve(state, { ...LIB[en.id], sets: 3, lo: 8, hi: 12 }));
  return m;
}
// Which entry fills a slot in the plan. A changed exercise remembers the one it replaced in `sub`.
export const entryFor = (s, base) => s.entries.find(x => x.sub ? x.sub === base.id : x.id === base.id || base.swaps?.some(w => w.id === x.id));
export const isLight = (state, date) => !!state.lightWeeks?.[monday(date)];
// easy: someone took an easier session that day (see cycle.js). One set less, and it still counts in full.
export const setCount = (e, light, easy) => light ? Math.ceil(e.sets / 2) : easy && e.sets > 2 ? e.sets - 1 : e.sets;

/* ---------- progression ---------- */
const round = n => Math.round(n * 100) / 100;

// Working sets just done -> per-set targets for next time.
// How far the weight goes up. Someone well past the top of the range gets a bigger jump, worked out from the reps they did and never more than 15%.
export function jump(e, w, r) {
  if (e.unit === 'body' || e.unit === 'stack') return r >= e.hi + 4 ? e.step * 2 : e.step;
  const ideal = r < e.hi + 2 ? 0 : Math.min(w * 1.15, w * (1 + r / 30) / (1 + (e.hi + 1) / 30));
  return Math.max(1, Math.floor((ideal - w) / e.step + 1e-9)) * e.step;
}
// Lighter sets done straight after a set, without a rest: { w, r, drops: [{ w, r }] }. They are kept in the log but never change a target, a best or EXP.
export const DROPS = 4;
export function nextDrop(e, set) {
  const last = set.drops?.[set.drops.length - 1] || set, less = e.unit === 'body' ? (last.w > 0 ? 0 : last.w - 2 * e.step) : Math.max(e.bar || 0, Math.floor(last.w * .8 / e.step + 1e-9) * e.step);
  return { w: round(e.unit === 'body' ? less : Math.max(0, Math.min(less, last.w - e.step))), r: last.r };
}
export function nextTarget(e, done) {
  const sets = done.slice(0, e.sets);
  if (!sets.length) return null;
  if (e.unit === 'reps') {
    const out = sets.map(s => ({ w: 0, r: Math.min(50, s.r) }));
    if (sets.length >= e.sets && sets.every(s => s.r >= e.hi)) return { up: true, why: `Every set hit ${e.hi}. Add a rep to each, and slow them down.`, sets: out.map(s => ({ w: 0, r: Math.min(50, s.r + 1) })) };
    const low = out.reduce((x, y) => (y.r < x.r ? y : x)); low.r++;
    const why = `One more rep on set ${out.indexOf(low) + 1}.`;
    while (out.length < e.sets) out.push({ w: 0, r: Math.min(e.lo, low.r) });
    return { up: false, why, sets: out };
  }
  const top = Math.max(...sets.map(s => s.w));
  const atTop = sets.filter(s => s.w === top);
  const need = e.advanceSets || e.sets;
  const complete = sets.length >= e.sets;

  // Every set at the top of the range: add load.
  if (complete && atTop.length >= need && atTop.every(s => s.r >= e.hi)) {
    const add = jump(e, top, Math.min(...atTop.map(s => s.r)));
    return { up: true, why: add > e.step ? `You went well past ${e.hi}, so the weight goes up by more than usual.` : `Every set hit ${e.hi}, so the weight goes up.`, sets: sets.map(() => ({ w: round(top + add), r: e.lo })) };
  }

  let out = sets.map(s => {
    // Missed the range by two or more: take about 5% off that set.
    if (s.r <= e.lo - 2) {
      const drop = Math.max(e.step, Math.round(Math.abs(s.w) * 0.05 / e.step) * e.step);
      const w = e.unit === 'body' ? s.w - e.step : Math.max(0, s.w - drop);
      return { w: round(w), r: e.lo, moved: true };
    }
    if (s.r < e.lo) return { w: s.w, r: e.lo, moved: true };
    // A lighter set that has topped its range moves up towards the top weight.
    if (s.w < top && s.r >= e.hi) return { w: round(Math.min(top, s.w + e.step)), r: e.lo, moved: true };
    return { w: s.w, r: Math.min(s.r, e.hi) };
  });
  // Add one rep to the weakest set that still has room.
  const why = [];
  const eased = out.filter((s, i) => s.w < sets[i].w).length;
  if (eased) why.push(`${eased === 1 ? 'One set' : `${eased} sets`} fell well short of ${e.lo}, so ${eased === 1 ? 'it drops' : 'they drop'} a little.`);
  const room = out.filter(s => !s.moved && s.r < e.hi);
  if (room.length) { const s = room.reduce((a, b) => (b.r < a.r ? b : a)); s.r++; why.push(`One more rep on set ${out.indexOf(s) + 1}.`); }
  if (!why.length) why.push(complete ? `Get every set to ${e.hi} before adding weight.` : `Log all ${e.sets} sets before adding weight.`);
  out = out.map(({ w, r }) => ({ w, r }));
  while (out.length < e.sets) out.push({ w: out[out.length - 1].w, r: e.lo });
  return { up: false, why: why.join(' '), sets: out };
}

const finished = state => state.sessions.filter(s => s.done).sort((a, b) => a.date.localeCompare(b.date));

export function historyFor(state, id) {
  return finished(state).flatMap(s => {
    const en = s.entries.find(x => x.id === id && x.sets.length);
    return en ? [{ date: s.date, light: !!(s.light || s.easy), sets: en.sets }] : [];
  });
}
// Everything done or written down for one exercise, one row per session, oldest first.
export const logFor = (state, id) => finished(state).flatMap(s => s.entries.filter(x => x.id === id && (x.sets.length || x.done || x.note)).slice(0, 1).map(x => ({ date: s.date, light: !!(s.light || s.easy), sets: x.sets, done: !!x.done, note: x.note || '' })));
export const activityNote = (state, id, d) => state.actNotes?.[id]?.[d] || '';
// Which Pilates class it was. state.classes is { date: { kind, light, heavy } }, with the dumbbells used in kg. An empty kg list means none were used, and
// a list with weights in it is from before light and heavy were asked for, so it is shown as it was logged.
export const CLASSES = { reformer: 'Reformer', mat: 'Mat' }, LOADS = { light: 'Light', heavy: 'Heavy' }, HAND = [1, 2, 3, 4, 5, 6];
const loads = c => Object.keys(LOADS).filter(k => c[k]).map(k => `${c[k]} kg ${k}`);
export const handText = c => loads(c).join(' and ') || (!c.kg ? '' : !c.kg.length ? 'no dumbbells' : `${c.kg.length > 1 ? `${c.kg.slice(0, -1).join(', ')} and ${c.kg.at(-1)}` : c.kg[0]} kg`);
export const classText = (state, id, d) => { const c = id === 'pilates' && state.classes?.[d]; return c ? [CLASSES[c.kind], handText(c)].filter(Boolean).join(', ') : ''; };
export function setClass(state, d, kind) { (state.classes ||= {})[d] = { ...state.classes[d], kind }; }
// Pressing the same weight again takes it off. No load means no dumbbells at all.
export function setHand(state, d, load, kg) { const c = state.classes?.[d]; if (!c) return; const on = load && c[load] !== kg, none = !load && c.kg?.length !== 0; delete c.kg; if (!load) { delete c.light; delete c.heavy; if (none) c.kg = []; } else if (on) c[load] = kg; else delete c[load]; }
export const lastHand = (state, d) => { const kind = state.classes?.[d]?.kind, k = Object.keys(state.classes || {}).filter(x => x < d && state.classes[x].kind === kind && handText(state.classes[x])).sort().pop(); return k ? handText(state.classes[k]) : ''; };
// A weight and reps typed in by hand -> a starting target across all sets.
// Uses a one-rep-max estimate, leaves a rep in hand, and rounds down in steps from the weight given.
export function startingTarget(e, k, bodyKg) {
  if (e.unit === 'reps') return { sets: Array.from({ length: e.sets }, () => ({ w: 0, r: Math.max(1, k.r - 2) })), why: `Starting point from your best of ${k.r}.` };
  const add = e.unit === 'body' ? bodyKg ?? 75 : 0;
  const ideal = (k.w + add) * (1 + k.r / 30) / (1 + (e.hi + 1) / 30) - add;
  let w = round(k.w + Math.floor((ideal - k.w) / e.step + 1e-9) * e.step);
  if (e.unit !== 'body') w = Math.max(e.bar || 0, w, 0);
  return { sets: Array.from({ length: e.sets }, () => ({ w, r: e.lo })), hi: e.hi, why: `Starting point from your ${weightText(e, k.w)} x ${k.r}.` };
}
// Targets are always derived from the log, so editing the log corrects them.
export function targetFor(state, e) {
  const last = historyFor(state, e.id).filter(h => !h.light).pop();
  const known = state.known?.[e.id];
  if (known && (!last || known.date >= last.date)) return startingTarget(e, known, latestWeight(state));
  const seed = state.targets?.[e.id];
  if (seed && (!last || seed.after >= last.date)) return { sets: seed.sets, hi: seed.hi, note: seed.note };
  if (!last && e.unit === 'reps') return { sets: Array.from({ length: e.sets }, () => ({ w: 0, r: e.lo })), hi: e.hi, why: 'Start here and stop with 1-2 reps left.' };
  return last ? nextTarget(e, last.sets) : null;
}

/* ---------- EXP and levels: always worked out from the log, so unticking takes them back ---------- */
export const XP = { set: 10, activity: EXP_EACH, week: 200 };
const everySession = state => [...state.sessions.filter(s => s.done), ...(state.active ? [state.active] : [])];
export function setsDone(state, s, base) {
  const en = entryFor(s, base), need = setCount(base, s.light, s.easy), got = !en ? 0 : en.done ? need : Math.min(en.sets.length, need);
  return got >= need ? setCount(base, s.light) : got;
}
export const exercisesDone = (state, s) => sessionEx(s).filter(b => setsDone(state, s, b) >= setCount(b, s.light, s.easy)).length;
// Counts by workout, not by day, so doing Saturday's session on Friday still counts.
export const noLifts = () => !Object.keys(PROGRAM).length;
// Activities only, with no usual days picked: any few in the week will do.
// How many activities someone with no set days is aiming for. state.goals is { Monday it starts: how many }, so changing it never touches a week gone by.
export const goalFor = (state, date) => { const m = monday(date), k = Object.keys(state.goals || {}).filter(d => d <= m).sort().pop(); return k ? state.goals[k] : ANY_WEEK; };
// It starts next Monday, as this week's menu and shopping are already set. On a Monday with nothing logged yet it can start straight away.
export const goalStart = (state, today) => { const m = monday(today); return today === m && !Object.values(state.act || {}).some(d => d[m]) ? m : addDays(m, 7); };
export function setGoal(state, n, from) { state.goals ||= {}; for (const k of Object.keys(state.goals)) if (k >= from) delete state.goals[k]; state.goals[from] = n; }
// A week won on activities stays won if the days or the goal change afterwards. state.won is { Monday: how many activities it took }, and taking one back off undoes it.
const ticksIn = (state, m) => Object.values(state.act || {}).reduce((n, d) => n + Object.keys(d).filter(x => d[x] && monday(x) === m).length, 0);
export function keepWeek(state, date) {
  if (!noLifts()) return false; const m = monday(date), n = ticksIn(state, m), was = state.won?.[m];
  if (was && n < was) delete state.won[m]; if (state.won?.[m] || !liftWeek(state, m).full) return was !== state.won?.[m]; (state.won ||= {})[m] = n; return true;
}
export const anyDay = state => noLifts() && !state.sports.some(id => state.sportDays?.[id]?.length);
// From this Monday a week is full only when everything the plan asks for is done. Moving a workout is fine, resting instead of it is not.
// Weeks before it keep the old rule, so nobody loses a level.
export const WHOLE_WEEKS = '2027-01-04';
const exs = w => PROGRAM[w].ex.length;
// The workouts the plan asks for in a week, each with how much of it is done. A session on any day counts for its own workout.
// One that was put on that day by hand can stand in for a workout that wasn't done.
export function slots(state, date) {
  const m = monday(date), from = state.planFrom || '', out = [...Array(7)].map((_, i) => addDays(m, i)).filter(d => PROGRAM[WEEK[parse(d).getDay()]] && d >= from && !beforeStart(state, d)).map(d => { const w = WEEK[parse(d).getDay()]; return { date: d, w, of: exs(w), n: 0 }; });
  const left = everySession(state).filter(s => monday(s.date) === m && s.date >= from).map(s => ({ s, w: s.workout, n: exercisesDone(state, s), own: state.overrides?.[s.date] === s.workout })).sort((a, b) => b.n - a.n || a.own - b.own);
  const fill = ok => { for (const x of out) if (!x.by) { const j = left.findIndex(l => ok(l, x)); if (j < 0) continue; const [l] = left.splice(j, 1); x.by = l.s; x.n = l.w === x.w ? Math.min(l.n, x.of) : Math.floor(x.of * Math.min(1, l.n / (sessionEx(l.s).length || 1))); } };
  fill((l, x) => l.w === x.w); fill(l => l.own); return out;
}
// This week's workouts whose day has gone by, with no other day set for them. The date is the last day each was planned for.
export function missed(state, today) {
  if (noLifts() || bossless(state, today)) return []; const m = monday(today), week = [...Array(7)].map((_, i) => addDays(m, i)), idle = d => !everySession(state).some(s => s.date === d);
  const ahead = week.filter(d => d >= today && idle(d)).map(d => planFor(state, d)).filter(w => PROGRAM[w]), open = slots(state, today).filter(x => !x.by && (m >= WHOLE_WEEKS || planFor(state, x.date) !== 'rest'));
  for (const x of [...open].reverse()) { const j = ahead.indexOf(x.w); if (j >= 0) { ahead.splice(j, 1); open.splice(open.indexOf(x), 1); } }
  return open.map(x => ({ w: x.w, date: week.filter(d => d < today && idle(d) && planFor(state, d) === x.w).at(-1) || x.date })).filter(x => x.date < today);
}
// Days left this week with nothing on them
export const freeDays = (state, today) => [...Array(7)].map((_, i) => addDays(monday(today), i)).filter(d => d >= today && !PROGRAM[planFor(state, d)] && !everySession(state).some(s => s.date === d));
export function setDay(state, d, w) { if (w === WEEK[parse(d).getDay()]) delete state.overrides[d]; else state.overrides[d] = w; }
// Puts a missed workout on another day. A workout already on that day moves to the next free one: its new day is returned, or false if there is no room.
export function moveTo(state, x, to, today, really = true) {
  const there = planFor(state, to), next = PROGRAM[there] ? freeDays(state, today).find(d => d > to) : null; if (next === undefined) return false;
  if (really) { if (next) setDay(state, next, there); if (planFor(state, x.date) === x.w) setDay(state, x.date, 'rest'); setDay(state, to, x.w); }
  return next;
}
// EXP still on offer this week from workouts that have a day to come
export const expLeft = (state, today) => [...Array(7)].map((_, i) => addDays(monday(today), i)).filter(d => d >= today && !everySession(state).some(s => s.date === d) && PROGRAM[planFor(state, d)]).reduce((n, d) => n + PROGRAM[planFor(state, d)].ex.reduce((k, e) => k + setCount(e, isLight(state, d)), 0), 0) * XP.set;
// Trained in each of the last two weeks but finished neither: the plan may have too many days.
export function tooMany(state, today) {
  const m = monday(today), two = [addDays(m, -14), addDays(m, -7)]; if (noLifts() || (startDate(state) || today) > two[0] || (state.planFrom || '') > two[0]) return null;
  const p = two.map(w => slots(state, w)), days = p[0].length; return days > 2 && p.every((l, i) => l.some(x => x.by) && !weekProgress(state, two[i]).full) ? days : null;
}
// Cardio chosen in place of a workout (state.program.moves is { weekday: activity }) is part of the week, on whichever day it gets done.
export function moveWeek(state, date) {
  const m = monday(date), ds = [...Array(7)].map((_, i) => addDays(m, i)).filter(d => !beforeStart(state, d) && !(state.planFrom && d < state.planFrom)), want = {}; let done = 0, total = 0;
  for (const d of ds) { const id = state.program?.moves?.[parse(d).getDay()]; if (id) want[id] = (want[id] || 0) + 1; }
  for (const [id, n] of Object.entries(want)) { total += n; done += Math.min(n, ds.filter(d => didActivity(state, id, d)).length); }
  return { done, total };
}
// A boss needs a week with at least this many days planned. state.skip is the Monday of a week someone cut short on purpose.
export const LEAST = 2;
export const planDays = (week, moves) => week.filter((w, i) => w !== 'rest' || moves?.[i]).length;
export const bossless = (state, date) => !noLifts() && (state.skip === monday(date) || (monday(date) >= WHOLE_WEEKS && planDays(WEEK, state.program?.moves) < LEAST));
export function weekProgress(state, date) {
  const p = liftWeek(state, date); if (noLifts()) return p;
  const v = moveWeek(state, date), done = p.done + v.done, total = p.total + v.total; return { done, total, full: total > 0 && done >= total && !bossless(state, date) };
}
function liftWeek(state, date) {
  if (noLifts()) { // no workouts: the week is done when each activity has been done as often as planned
    const m = monday(date), days = [...Array(7)].map((_, i) => addDays(m, i)).filter(d => !state.planFrom || d >= state.planFrom), won = state.won?.[m]; let done = 0, total = 0;
    if (won && ticksIn(state, m) >= won) return { done: won, total: won, full: true };
    for (const id of state.sports) { const plan = days.filter(d => state.sportDays?.[id]?.includes(parse(d).getDay())).length; total += plan; done += Math.min(plan, days.filter(d => didActivity(state, id, d)).length); }
    if (anyDay(state)) { total = Math.min(goalFor(state, date), days.length); done = Math.min(total, days.reduce((n, d) => n + Object.keys(state.act || {}).filter(id => didActivity(state, id, d)).length, 0)); }
    return { done, total, full: total > 0 && done >= total };
  }
  if (monday(date) >= WHOLE_WEEKS) { const l = slots(state, date), total = l.reduce((n, x) => n + x.of, 0), done = l.reduce((n, x) => n + x.n, 0); return { done, total, full: total > 0 && done >= total }; }
  const m = monday(date), left = everySession(state).filter(s => monday(s.date) === m && !(state.planFrom && s.date < state.planFrom)).map(s => ({ w: s.workout, n: exercisesDone(state, s) })).sort((a, b) => b.n - a.n);
  let done = 0, total = 0;
  for (let i = 0; i < 7; i++) {
    const d = addDays(m, i), w = planFor(state, d); if (!PROGRAM[w] || beforeStart(state, d)) continue;
    total += PROGRAM[w].ex.length;
    const j = left.findIndex(x => x.w === w); if (j >= 0) done += left.splice(j, 1)[0].n;
  }
  return { done: Math.min(done, total), total, full: total > 0 && done >= total };
}
export function progress(state) {
  const all = everySession(state);
  // Weeks finished under an earlier plan are banked, so changing plan never costs a level.
  const full = fullWeeks(state).length;
  const sets = all.reduce((n, s) => n + sessionEx(s).reduce((k, b) => k + setsDone(state, s, b), 0), 0);
  return { level: 1 + full, xp: sets * XP.set + Object.values(state.act || {}).reduce((n, d) => n + Object.keys(d).length, 0) * XP.activity + full * XP.week };
}

export const fullWeeks = state => [...new Set([...(state.banked || []), ...[...new Set([...everySession(state).map(s => s.date), ...(noLifts() ? Object.values(state.act || {}).flatMap(Object.keys) : [])].map(monday))].filter(w => weekProgress(state, w).full)])];

/* ---------- bonus stages: one for each full week, played whenever you like ---------- */
// state.games is { Monday: [coins, thing found or null] }, state.prizes is the same for team bosses, and state.bought is { thing: price }. A chest that has been opened is never taken back.
const chests = state => [...Object.values(state.games || {}), ...(state.prizes || [])];
export const ownedLoot = state => [...new Set([...chests(state).map(g => g[1]).filter(Boolean), ...Object.keys(state.bought || {}), ...(palWeeks(state) === null ? [] : [EGG])])];
// How many full weeks the dragon has had since its egg was found, or null without one. Anyone whose egg had hatched before eggs moved into chests keeps it.
const EGG_MOVED = '2026-12-21';
export function palWeeks(state) {
  const full = fullWeeks(state), found = Object.keys(state.games || {}).filter(w => state.games[w][1] === EGG).sort()[0];
  if (full.some(w => w < EGG_MOVED)) return full.length; return found ? full.filter(w => w > found).length : null;
}
const questPay = state => Object.values(state.side || {}).flatMap(w => Object.values(w)).reduce((n, c) => n + c, 0);
export const coins = state => Math.max(0, chests(state).reduce((n, g) => n + g[0], 0) + questPay(state) - Object.values(state.bought || {}).reduce((n, p) => n + p, 0));
export function buy(state, item) {
  const price = PRICE[LOOT[item]?.[1]]; if (!price || ownedLoot(state).includes(item) || coins(state) < price) return false;
  state.bought[item] = price; return true;
}
// With workouts, a full week is a boss and half of one is a mini game, both kept under that Monday.
// Without any, activity EXP opens them instead. state.quests is { first day: last day, or '' while it is still going }, and what it opens is kept under the day it was played, never a Monday, so the two can't be mixed up.
const runs = state => Object.entries(state.quests || {});
export function keepQuest(state, today) { // starts when there are no workouts to follow, and stops when there are
  const open = runs(state).filter(([, to]) => !to).map(([from]) => from), m = monday(today); state.quests ||= {};
  if (!noLifts()) { for (const from of open) state.quests[from] = today; return open.length > 0; }
  if (open.length) return false; const own = state.games?.[m] || state.banked?.includes(m); // this week already has a boss of its own
  state.quests[!own ? m : today > m ? today : addDays(m, 1)] = ''; return true;
}
const played = o => Object.keys(o || {}).filter(d => monday(d) !== d).sort(), freeDay = (o, today) => { let d = today; while (monday(d) === d || o?.[d]) d = addDays(d, 1); return d; };
const questActs = state => Object.entries(state.act || {}).flatMap(([id, days]) => Object.keys(days).filter(d => runs(state).some(([from, to]) => d >= from && (!to || d <= to))).map(d => [d, id])).sort();
export function quest(state) {
  const xp = questActs(state).length * XP.activity, left = (each, done) => Math.max(0, Math.floor(xp / each) - played(done).length);
  const next = (each, done) => (Math.max(Math.floor(xp / each), played(done).length) + 1) * each - xp; // counts from what has been played, in case it opened earlier than it would now
  return { on: noLifts() && runs(state).some(([, to]) => !to), xp, minis: left(MINI_EXP, state.minis), bosses: left(BOSS_EXP, state.games), toMini: next(MINI_EXP, state.minis), toBoss: next(BOSS_EXP, state.games) };
}
export const stagesWaiting = state => fullWeeks(state).filter(w => !state.games?.[w] && !runs(state).some(([from, to]) => w >= from && (!to || w < monday(to)))).sort();
export const bossesWaiting = state => stagesWaiting(state).length + quest(state).bosses;
export function nextStage(state, today) {
  const n = Object.keys(state.games || {}).length, week = stagesWaiting(state)[0], q = quest(state);
  if (!week && (q.on || q.bosses)) return { ...stageFor(n), week: freeDay(state.games, today), quest: true };
  return { ...stageFor(n, state.mate && kitchen(week || monday(today))), week: week || monday(today) };
}
// The next mini game that can be played, or null. A week's one stays open until its boss is beaten.
export function nextMini(state, today) {
  const wait = stagesWaiting(state), n = Object.keys(state.games || {}).length, m = monday(today), q = quest(state);
  const half = !q.on && !wait.includes(m) && !state.games?.[m] && (p => p.total > 0 && p.done * 2 >= p.total)(weekProgress(state, m)), weeks = [...wait, ...(half ? [m] : [])], i = weeks.findIndex(w => state.minis?.[w] === undefined);
  if (i >= 0) return { ...stageFor(n + i, state.mate && kitchen(weeks[i])), week: weeks[i] };
  if (!q.minis) return null; const past = played(state.minis), dash = state.mate && !past.some(d => monday(d) === m) && kitchen(m);
  return { ...stageFor(past.length, dash), week: freeDay(state.minis, today), quest: true };
}
// How well the mini games before this boss went, from 0 to 1. It makes the first hit harder and the chest better.
export function miniScore(state, s) {
  if (!s.quest) return state.minis?.[s.week] ?? 0;
  const per = BOSS_EXP / MINI_EXP, i = played(state.games).length * per, l = played(state.minis).slice(i, i + per).map(d => state.minis[d]); return l.length ? l.reduce((a, b) => a + b) / l.length : 0;
}
export function rollChest(state, score, rnd, sure) {
  let empties = sure ? 2 : 0; for (const w of Object.keys(state.games).sort().reverse()) { if (state.games[w][1]) break; empties++; }
  return openChest(score, ownedLoot(state), empties, rnd, sure ? 0 : eggChance(Object.keys(state.games).length));
}
// A boss is fought with what you actually trained that week. Each exercise is an attack in one of four lanes: push, pull, legs, or core and activities. New bests are critical hits.
const LANE = [new Set('bench db-bench chest-press decline dips incline-db pushup feet-pushup inc-pushup close-pushup ohp db-press pike lateral band-lateral pushdown db-tri incline-bar pec-fly db-fly machine-press cable-lateral cable-tri skull iso-press iso-incline iso-decline iso-shoulder'.split(' ')), new Set('cs-row cable-row db-row band-row superman pullup pulldown band-pulldown curl band-curl face-pull rear-fly pull-apart bar-row machine-row chinup close-pulldown rev-fly hammer bar-curl cable-curl iso-row iso-high-row iso-pulldown'.split(' ')), null, new Set('crunch knee-raise dead-bug floor-crunch leg-raise'.split(' '))];
export const laneOf = id => { const i = LANE.findIndex(l => l?.has(id)); return i < 0 ? 2 : i; };
export function bossPower(state, week, forQuest) {
  const lately = forQuest && questActs(state).slice(-BOSS_EXP / XP.activity), on = d => !lately && monday(d) === week, real = [...finished(state), ...(state.active ? [state.active] : [])], mine = real.filter(s => on(s.date)), acts = (lately ? lately.map(x => x[1]) : Object.entries(state.act).flatMap(([id, d]) => Object.keys(d).filter(on).map(() => id))).filter(id => SPORTS[id]);
  const bw = latestWeight(state) ?? 75, moves = new Map(), top = (list, id) => { const e = LIB[id], sets = list.flatMap(s => s.entries.filter(x => x.id === id).flatMap(x => x.sets.filter(y => y.r > 0))); return sets.length ? strength(e, sets, bw) : null; };
  for (const s of mine) for (const en of s.entries) { const id = en.id; if (!LIB[id] || !(en.sets.length || en.done) || moves.has(id)) continue; const was = top(real.filter(x => x.date < week), id), now = top(mine, id); moves.set(id, { pose: id, name: LIB[id].name, lane: laneOf(id), gold: was !== null && now > was + 1e-6 }); }
  for (const id of new Set(acts)) moves.set('act:' + id, { pose: poseOf(id), name: SPORTS[id].name, lane: 3, gold: false });
  const l = [...moves.values()], sets = mine.reduce((n, s) => n + (s.easy ? sessionEx(s).reduce((k, b) => k + setsDone(state, s, b), 0) : 0) + (s.easy ? [] : s.entries).reduce((k, e) => k + (e.sets.length || (e.done ? 3 : 0)), 0), 0);
  return { real: l.length > 0, moves: l.length ? l : [{ pose: 'jacks', name: 'Star jump', lane: 3 }, { pose: 'kick', name: 'High kick', lane: 2 }, { pose: 'boxing', name: 'Uppercut', lane: 0 }].map(m => ({ ...m, gold: false })), power: sets * 10 + acts.length * 50, boost: 10 };
}

/* ---------- team boss: both partners' weeks wear it down, with no time limit ---------- */
export const TEAM_HP = 400; // a full week each is 100, so two full weeks each
const weekDamage = (state, w) => { const p = weekProgress(state, w); return p.total ? Math.round(100 * p.done / p.total) : 0; };
export function teamDamage(state, today) { let n = 0; if (state.team) for (let w = state.team.from; w <= monday(today); w = addDays(w, 7)) n += weekDamage(state, w); return n; }
export function keepTeam(state, today) { // starts when two phones are matched, and starts again with a new partner
  const link = state.mate?.link; if (!link || !state.pair || state.team?.link === link) return false;
  state.team = { link, from: monday(today), won: 0 }; return true;
}
export function teamBoss(state, today) {
  if (!state.team || state.team.link !== state.mate?.link) return null;
  const mine = teamDamage(state, today), theirs = state.mate.team ?? 0, total = mine + theirs, beaten = Math.floor(total / TEAM_HP), n = state.team.won, waiting = beaten > n;
  return { n, boss: TEAM[n % TEAM.length], mine, theirs, waiting, left: waiting ? 0 : TEAM_HP * (n + 1) - total, synced: state.mate.team !== undefined && state.mate.team !== null };
}

/* ---------- streaks and badges: also worked out from the log ---------- */
// Full weeks in a row. This week counts once it is full, and doesn't break the run before then.
export function streak(state, today) {
  const weeks = new Set(fullWeeks(state)), now = monday(today), run = w => { let n = 0; while (weeks.has(w)) { n++; w = addDays(w, -7); } return n; };
  return { now: run(weeks.has(now) ? now : addDays(now, -7)), best: Math.max(0, ...[...weeks].map(run)) };
}
export function badges(state, today) {
  const done = finished(state), acts = Object.values(state.act || {}).reduce((n, d) => n + Object.keys(d).length, 0), run = streak(state, today).best, lifts = !noLifts() || done.length > 0;
  const sets = done.reduce((n, s) => n + s.entries.reduce((k, e) => k + e.sets.length, 0), 0), bests = lifts ? countBests(state) : 0, weighed = weeklyAverages(state).length;
  return [
    ['first', 'First step', lifts ? 'Finish a session' : 'Tick off an activity', lifts ? done.length : acts, 1],
    ['run2', 'On a roll', '2 full weeks in a row', run, 2], ['run4', 'Four in a row', '4 full weeks in a row', run, 4], ['run8', 'Unstoppable', '8 full weeks in a row', run, 8], ['run12', 'Legend', '12 full weeks in a row', run, 12],
    ...(lifts ? [['ses10', 'Regular', '10 sessions', done.length, 10], ['ses50', 'Gym hero', '50 sessions', done.length, 50], ['ses100', 'Centurion', '100 sessions', done.length, 100],
      ['pb1', 'New best', 'Beat a personal best', bests, 1], ['pb10', 'Record breaker', 'Beat 10 personal bests', bests, 10], ['pb50', 'Hall of fame', 'Beat 50 personal bests', bests, 50],
      ['set1000', 'Thousand club', 'Log 1,000 sets', sets, 1000], ['light', 'Smart rest', 'Train through a lighter week', done.some(s => s.light) ? 1 : 0, 1]] : []),
    ['act10', 'All-rounder', '10 activities', acts, 10], ['act50', 'Always moving', '50 activities', acts, 50], ['weigh4', 'Checking in', 'Weigh in during 4 different weeks', weighed, 4],
  ].map(([id, name, what, n, of]) => ({ id, name, what, n: Math.min(n, of), of, got: n >= of }));
}
// Hats for the day. A birthday is stored as MM-DD, with 29 February moved to the 28th in other years.
export function hatFor(state, today) {
  const md = today.slice(5), y = +today.slice(0, 4), leap = y % 4 === 0 && (y % 100 !== 0 || y % 400 === 0), b = state.birthday === '02-29' && !leap ? '02-28' : state.birthday;
  return b === md ? 'birthday' : { '12-25': 'santa', '10-31': 'witch', '12-31': 'party', '01-01': 'party' }[md] || null;
}

/* ---------- lighter week and lift trends ---------- */
export const est1RM = (sets, add = 0) => Math.max(...sets.map(s => (s.w + add) * (1 + s.r / 30)));

// Bodyweight and band work is judged on reps, everything else on estimated one-rep max.
// Kilos moved in a session, from [exercise, sets] pairs. Stack numbers aren't kilos and body weight is left out, so neither counts.
export const lifted = list => list.reduce((kg, [e, sets]) => kg + (e.unit === 'kg' ? 1 : e.unit === 'hand' ? 2 : 0) * sets.reduce((n, s) => n + s.w * s.r, 0), 0);
export const strength = (e, sets, bw) => e.unit === 'reps' ? Math.max(...sets.map(s => s.r)) : est1RM(sets, e.unit === 'body' ? bw : 0);

/* ---------- warm-up sets and personal bests ---------- */
// Lighter sets before one of the first two heavy lifts. They are only a suggestion: never logged, no EXP.
export function warmups(e, w, first = true) {
  if (!['kg', 'hand', 'body'].includes(e.unit) || !(w > 0)) return [];
  if (e.unit === 'body') return [{ w: 0, r: 5 }];
  const bar = e.bar || 0, step = bar ? 2.5 : e.step, out = [];
  if (bar && w <= bar) return [];
  if (bar && first && w >= bar * 1.5) out.push({ w: bar, r: 10 });
  for (const [f, r] of first ? [[.4, 8], [.6, 5], [.8, 3]] : [[.6, 5], [.8, 3]]) {
    // Bars are loaded up from the empty bar; dumbbells and stacks go down in the steps the gym has.
    const x = round(bar ? bar + Math.max(0, Math.floor((w * f - bar) / step + 1e-9)) * step : w - Math.ceil((w - w * f) / step - 1e-9) * step);
    if (x > 0 && x <= w * .9 && x > (out[out.length - 1]?.w ?? 0)) out.push({ w: x, r });
  }
  return out;
}
// Best set ever logged for a lift, before the given session. Null when there is nothing to beat.
export function bestSet(state, e, skip) {
  const bw = latestWeight(state) ?? 75; let best = null;
  for (const s of finished(state)) if (s.id !== skip) for (const en of s.entries) if (en.id === e.id) for (const x of en.sets) {
    const v = strength(e, [x], bw); if (x.r > 0 && (!best || v > best.v + 1e-9)) best = { ...x, v, date: s.date };
  }
  const k = state.known?.[e.id], v = k && strength(e, [k], bw);
  return k && (!best || v > best.v) ? { w: k.w, r: k.r, v, date: k.date } : best;
}
export function isBest(state, e, set, skip) {
  const best = bestSet(state, e, skip);
  return !!best && set.r > 0 && strength(e, [set], latestWeight(state) ?? 75) > best.v + 1e-6;
}
// How many times a lift has beaten everything before it, once per lift per session.
export function countBests(state) {
  const bw = latestWeight(state) ?? 75, list = loggedExercises(state), top = {}; let n = 0;
  for (const s of [...finished(state), ...(state.active ? [state.active] : [])]) for (const en of s.entries) {
    const e = list.get(en.id) || (LIB[en.id] && resolve(state, { ...LIB[en.id], sets: 3, lo: 8, hi: 12 })), real = en.sets.filter(x => x.r > 0); if (!e || !real.length) continue;
    const v = strength(e, real, bw); if (top[en.id] !== undefined && v > top[en.id] + 1e-6) n++; top[en.id] = Math.max(top[en.id] ?? v, v);
  }
  return n;
}

export function trainedWeeksSinceLight(state, today) {
  const now = monday(today);
  const lastLight = Object.keys(state.lightWeeks || {}).filter(w => state.lightWeeks[w] && w <= now).sort().pop() || '';
  return new Set(finished(state).map(s => monday(s.date)).filter(w => w > lastLight && w < now)).size;
}
export function fallingLifts(state, today) {
  const bw = latestWeight(state) ?? 75;
  const lastLight = Object.keys(state.lightWeeks || {}).filter(w => state.lightWeeks[w] && w <= today).sort().pop() || '';
  return [...loggedExercises(state).values()].filter(e => e.main).filter(e => {
    const h = historyFor(state, e.id).filter(x => !x.light && x.date > lastLight).slice(-3);
    if (h.length < 3 || daysBetween(h[2].date, today) > 21) return false;
    const v = h.map(x => strength(e, x.sets, bw));
    return v[1] < v[0] && v[2] < v[1];
  });
}

/* ---------- body weight ---------- */
export const latestWeight = state => state.body.filter(b => b.kg).sort((a, b) => a.date.localeCompare(b.date)).pop()?.kg;

export function weeklyAverages(state) {
  const m = new Map();
  for (const b of state.body) if (b.kg) { const k = monday(b.date); m.set(k, [...(m.get(k) || []), b.kg]); }
  return [...m].sort((a, b) => a[0].localeCompare(b[0])).map(([week, v]) => ({ week, avg: v.reduce((x, y) => x + y) / v.length, n: v.length }));
}
// Weight advice, plus a one-tap calorie change when there is one to make. A change needs two weeks before it can be judged.
export const TUNE = 150;
export function weightAdvice(state, today) {
  const a = advice(state, today), t = state.food?.tuned;
  if (!a.change) return a;
  if (t && t.date <= today && daysBetween(t.date, today) < 14) return { tone: 'info', text: `You changed your calories on ${longDate(t.date).slice(4)}. Give it two weeks before changing them again.`, wait: true };
  const kcal = baseTargets(state).kcal + a.change;
  if (a.change < 0 && kcal < ({ m: 1500, f: 1300 }[state.me?.sex] || 1400)) return { tone: 'info', text: `${a.text.split('. ')[0]}. Your calories are already as low as this app will go, so speak to a doctor or dietitian before eating less.` };
  return { ...a, kcal };
}
function advice(state, today) {
  const p = state.plan || {}, me = state.me, food = me && calories(me);
  const full = weeklyAverages(state).filter(w => w.week < monday(today));
  const last = full[full.length - 1];
  if (!(me && !food.cut) && last && p.goalHigh && last.avg <= p.goalHigh) return { tone: 'good', text: `Weekly average is ${last.avg.toFixed(1)} kg, at your target. Time to reassess.` };
  if (p.deficitStart && today < p.deficitStart) return { tone: 'info', text: 'Deficit has not started yet. Weigh in a few mornings now so you have a baseline.' };
  const start = p.deficitStart ? monday(p.deficitStart) : '';
  const inDef = full.filter(w => w.week >= start);
  const a = inDef[inDef.length - 3], b = inDef[inDef.length - 1];
  if (!a || daysBetween(b.week, today) > 14 || daysBetween(a.week, b.week) > 28) return { tone: 'info', text: 'Needs three full weeks of weigh-ins before it can judge your trend.' };
  const rate = (a.avg - b.avg) / (daysBetween(a.week, b.week) / 7);
  const r = `${Math.abs(rate).toFixed(2)} kg a week`;
  if (me && !food.cut) {
    if (me.age < 18) return { tone: 'info', text: `Weekly average is ${b.avg.toFixed(1)} kg. No need to chase a number. Eat well and train.` };
    if (me.goal === 'build') return rate > -0.02 ? { tone: 'warn', text: 'Average is not going up. Add 150-200 calories a day to build muscle.', change: TUNE } : rate > -0.4 ? { tone: 'good', text: `Gaining ${r}. On target.` } : { tone: 'info', text: `Gaining ${r}, which is quick. Trim 150 calories a day.`, change: -TUNE };
    return Math.abs(rate) <= 0.25 ? { tone: 'good', text: 'Weight is steady. On target.' } : { tone: 'info', text: `${rate > 0 ? 'Losing' : 'Gaining'} ${r}. Fine if you meant to, otherwise adjust your calories.` };
  }
  const lo = me ? Math.round(me.kg * .04) / 10 : 0.4, hi = me ? Math.round(me.kg * .075) / 10 : 0.6;
  if (rate < 0.1) return { tone: 'warn', text: `${rate < -0.1 ? `Average is up ${r}` : 'Average has not really moved'} over the last three weeks. Cut 150-200 calories a day.`, change: -TUNE };
  if (rate < lo) return { tone: 'info', text: `Losing ${r}, a bit under the ${lo}-${hi} target. Hold steady and check again next week.` };
  if (rate <= hi) return { tone: 'good', text: `Losing ${r}. On target.` };
  return { tone: 'warn', text: `Losing ${r}, faster than the ${lo}-${hi} target. Watch your lifts and check you are eating enough.`, change: TUNE };
}

/* ---------- formatting ---------- */
export const num = n => String(round(n));
export function weightText(e, w) {
  if (e.unit === 'hand') return `${num(w)} kg per ${e.side ? 'side' : 'hand'}`;
  if (e.unit === 'stack') return `${num(w)} (stack number)`;
  if (e.unit === 'body') return w === 0 ? 'Bodyweight' : w > 0 ? `Bodyweight +${num(w)} kg` : `${num(-w)} kg assistance`;
  return `${num(w)} kg`;
}
// Groups runs of equal weight: "80 kg x 7, 7, 6, then 75 kg x 8"
export function setsText(e, sets, hi) {
  const g = [], plain = e.unit === 'reps';
  for (const s of sets) { const l = g[g.length - 1]; (l && l.w === s.w ? l.r.push(s.r) : g.push({ w: s.w, r: [s.r], d: [] })); if (s.drops) g[g.length - 1].d.push(...s.drops); }
  return g.map(x => {
    const same = x.r.every(r => r === x.r[0]);
    const reps = hi && same && x.r[0] < hi ? `${x.r.length} sets of ${x.r[0]}-${hi}` : x.r.join(', ');
    return plain ? `${reps} reps` : `${weightText(e, x.w)} x ${reps}${x.d.length ? ` + drop ${x.d.map(d => `${weightText(e, d.w)} x ${d.r}`).join(', ')}` : ''}`;
  }).join(', then ');
}
// Plates per side for a barbell lift; null when the weight can't be loaded exactly.
export function plates(total, bar) {
  let left = (total - bar) / 2; const out = [];
  if (left < 0) return null;
  for (const p of [25, 20, 15, 10, 5, 2.5, 1.25]) while (left >= p - 1e-9) { out.push(p); left -= p; }
  return left > 1e-6 ? null : out;
}

/* ---------- Markdown export ---------- */
const longDate = s => parse(s).toLocaleDateString('en-GB', { weekday: 'short', day: 'numeric', month: 'short', year: 'numeric' }).replace(',', '');
export { longDate };

export function toMarkdown(state, today) {
  const L = [];
  if (state.mdHead) L.push(state.mdHead.trim().replace('Wed rest or Pilates', 'Wed rest'), '');
  else {
    L.push('# +EXP training plan', '', '## Program', '');
    if (noLifts()) L.push('No workouts. Activities and meals only.', '');
    for (const w of Object.values(PROGRAM)) { L.push(`### ${w.name}`); w.ex.forEach((e, i) => L.push(`${i + 1}. ${e.name} ${e.sets}x${e.lo}-${e.hi}${e.each ? ' each side' : ''}`)); L.push(''); }
  }
  const pl = state.plan || {}, kg = latestWeight(state), me = [kg && `- Weight: ${kg} kg`, pl.heightCm && `- Height: ${pl.heightCm} cm`, pl.goalHigh && `- Goal: ${pl.goalLow}-${pl.goalHigh} kg`, pl.deficitStart && `- Deficit starts: ${longDate(pl.deficitStart)}`].filter(Boolean);
  if (me.length) L.push('## Current details', '', ...me, '');
  const moved = Object.keys(state.overrides || {}).filter(d => d >= today).sort();
  if (moved.length) L.push('## Schedule changes', '', ...moved.map(d => `- ${longDate(d)}: ${PROGRAM[state.overrides[d]]?.name || 'Rest'}`), '');
  if (!noLifts()) L.push('## Next targets', '');
  for (const w of Object.values(PROGRAM)) {
    L.push(`### ${w.name}`, '', '| Exercise | Target |', '|---|---|');
    const now = usual(state, Object.keys(PROGRAM).find(k => PROGRAM[k] === w));
    for (const [i, b] of w.ex.entries()) for (const id of new Set([now[i].id, b.id, ...(b.swaps || []).map(s => s.id)])) {
      const e = resolve(state, b, id === b.id ? null : id), t = targetFor(state, e);
      if (id !== now[i].id && !t) continue;
      L.push(`| ${e.name} | ${t ? setsText(e, t.sets, t.hi) + (t.note ? `. ${t.note}` : '') : 'No weight logged yet'} |`);
    }
    L.push('');
  }
  const flat = t => t.replace(/\s*\n\s*/g, ' ').replace(/\|/g, '/');
  L.push('## Log', '');
  const byId = loggedExercises(state);
  for (const s of finished(state).reverse()) {
    L.push(`### ${longDate(s.date)}: ${s.name || NAMES[s.workout]}${s.light ? ' (lighter week)' : ''}`, '', '| Exercise | Sets | Note |', '|---|---|---|');
    for (const en of s.entries) { const e = byId.get(en.id); if (e && (en.sets.length || en.done || en.note)) L.push(`| ${e.name} | ${en.sets.length ? setsText(e, en.sets) : en.done ? 'Done, no weight logged' : 'Not completed'} | ${flat(en.note || '')} |`); }
    if (s.note) L.push('', s.note.replace(/\n/g, ' '));
    L.push('');
  }
  for (const [id, days] of Object.entries(state.act || {})) if (Object.keys(days).length) L.push(`## ${SPORTS[id].name}`, '', ...Object.keys(days).sort().reverse().map(d => { const t = [classText(state, id, d), flat(activityNote(state, id, d))].filter(Boolean).join('. '); return `- ${longDate(d)}${t ? `: ${t}` : ''}`; }), '');
  if (state.body.length) {
    L.push('## Body', '', '| Date | Weight (kg) | Waist (cm) |', '|---|---|---|');
    for (const b of [...state.body].sort((x, y) => y.date.localeCompare(x.date))) L.push(`| ${longDate(b.date)} | ${b.kg ?? ''} | ${b.waist ?? ''} |`);
    L.push('');
  }
  return L.join('\n');
}

export const NOTE = 300; // longest note for one exercise or activity on one day
/* ---------- backup validation ---------- */
const isDate = s => typeof s === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(s) && !isNaN(parse(s)) && iso(parse(s)) === s;
const n = (v, lo, hi) => typeof v === 'number' && isFinite(v) && v >= lo && v <= hi;
const okSets = a => Array.isArray(a) && a.every(s => s && n(s.w, -500, 2000) && n(s.r, 0, 200) && (s.drops === undefined || (Array.isArray(s.drops) && s.drops.length <= 20 && s.drops.every(d => d && n(d.w, -500, 2000) && n(d.r, 0, 200)))));
const obj = o => (o && typeof o === 'object' && !Array.isArray(o) ? o : {});
const goodSession = s => s && isDate(s.date) && Object.hasOwn(NAMES, s.workout) && (s.plan === undefined || goodPlan(s.plan)) && Array.isArray(s.entries) && s.entries.every(e => e && typeof e.id === 'string' && (e.sub === undefined || typeof e.sub === 'string') && okSets(e.sets));

export const emptyState = () => ({ app: 'workout-coach', version: 1, overrides: {}, targets: {}, steps: {}, always: {}, fresh: null, next: null, skip: null, asked: null, known: {}, notes: {}, act: {}, actNotes: {}, classes: {}, sports: ['pilates'], sportDays: {}, own: [], program: null, planFrom: null, banked: [], me: null, onboarded: false, name: '', look: cleanLook(), food: cleanFood(), mate: null, pair: null, birthday: null, dob: null, badges: null, games: {}, minis: {}, quests: {}, goals: {}, side: {}, cooked: {}, prizes: [], bought: {}, team: null, egg: null, lightWeeks: {}, cycle: null, sessions: [], body: [], plan: {}, active: null, lastBackup: null });

// Would swapping one log for another lose anything that was logged?
export function loses(old, next) {
  const sets = s => s.entries.reduce((n, e) => n + e.sets.length + (e.done ? 1 : 0), 0), all = x => [...x.sessions, ...(x.active ? [x.active] : [])];
  return all(old).some(s => sets(s) && !all(next).some(t => (t.id === s.id || t.date === s.date) && sets(t) >= sets(s))) || old.body.some(b => !next.body.some(c => c.date === b.date))
    || all(old).some(s => s.entries.some(e => e.note && !all(next).some(t => (t.id === s.id || t.date === s.date) && t.entries.some(x => x.id === e.id && x.note)))) || Object.entries(old.actNotes || {}).some(([id, d]) => Object.keys(d).some(x => !next.actNotes?.[id]?.[x]))
    || Object.keys(old.classes || {}).some(d => !next.classes?.[d]) || Object.entries(old.act).some(([id, d]) => Object.keys(d).some(x => !next.act[id]?.[x])) || Object.keys(old.notes || {}).some(k => !next.notes?.[k]) || Object.keys(old.games || {}).some(w => !next.games?.[w]) || Object.keys(old.bought || {}).some(k => !next.bought?.[k]) || Object.keys(old.cooked || {}).some(k => !next.cooked?.[k]) || Object.entries(old.side || {}).some(([w, q]) => Object.keys(q).some(id => q[id] > (next.side?.[w]?.[id] || 0))) || (old.prizes?.length || 0) > (next.prizes?.length || 0) || Object.keys(old.known).some(k => !next.known[k] && !historyFor(next, k).length);
}

// Two phones changed the same log while apart. Keep this phone's settings and everything either one logged.
export function merge(mine, theirs) {
  const out = structuredClone(mine), busy = mine.active;
  out.sessions.push(...theirs.sessions.filter(t => !mine.sessions.some(s => s.id === t.id || s.date === t.date) && !(busy && (busy.id === t.id || busy.date === t.date))));
  out.body.push(...theirs.body.filter(t => !mine.body.some(b => b.date === t.date)));
  for (const [id, d] of Object.entries(theirs.act)) out.act[id] = { ...d, ...out.act[id] };
  out.actNotes ||= {}; for (const [id, d] of Object.entries(theirs.actNotes || {})) out.actNotes[id] = { ...d, ...out.actNotes[id] };
  for (const k of ['known', 'notes', 'targets', 'steps', 'lightWeeks', 'overrides', 'games', 'minis', 'quests', 'goals', 'won', 'classes', 'cooked', 'bought']) out[k] = { ...theirs[k], ...out[k] };
  for (const [from, to] of runs(theirs)) out.quests[from] ||= to;
  out.side ||= {}; for (const [w, q] of Object.entries(theirs.side || {})) for (const id of Object.keys(q)) { const mineW = out.side[w] ||= {}; mineW[id] = Math.max(mineW[id] || 0, q[id]); }
  if ((theirs.prizes?.length || 0) > (out.prizes?.length || 0)) { out.prizes = theirs.prizes; if (theirs.team?.link === out.team?.link) out.team = theirs.team; } out.egg ??= theirs.egg; out.team ??= theirs.team;
  if ((theirs.fresh || '') > (out.fresh || '')) { out.fresh = theirs.fresh; out.always = { ...theirs.always }; }
  if ((theirs.skip || '') > (out.skip || '')) out.skip = theirs.skip; if (theirs.next && (out.planFrom || '') < theirs.next.from) out.next ??= theirs.next;
  if (theirs.asked?.done || !out.asked) out.asked = theirs.asked || null;
  out.cycle = newer(mine.cycle, theirs.cycle);
  if (theirs.badges) out.badges = [...new Set([...(out.badges || []), ...theirs.badges])];
  out.pair ??= theirs.pair; if (!out.dob && theirs.dob) { out.dob = theirs.dob; out.birthday = theirs.birthday; } out.birthday ??= theirs.birthday;
  for (const k of ['banked', 'own']) out[k] = [...new Set([...out[k], ...theirs[k]])];
  if (!busy && theirs.active && !mine.sessions.some(s => s.id === theirs.active.id || s.date === theirs.active.date)) out.active = structuredClone(theirs.active);
  return out;
}

// Gym used to be something people typed in themselves. Now it is on the list, so their ticks, notes and days move over.
function moveGym(raw) {
  const own = 'own-gym', name = l => Array.isArray(l) ? [...new Set(l.map(x => x === own ? 'gym' : x))] : l;
  const keys = (o, join) => { if (!o || typeof o !== 'object' || !Object.hasOwn(o, own)) return o; const { [own]: was, ...rest } = o; return { ...rest, gym: rest.gym ? join(was, rest.gym) : was }; };
  const both = (a, b) => ({ ...obj(a), ...obj(b) }), days = (a, b) => [...new Set([a, b].flat())], fix = o => ({ ...o, sports: name(o.sports), sportDays: keys(o.sportDays, days) });
  return { ...fix(raw), act: keys(raw.act, both), actNotes: keys(raw.actNotes, both), ...(raw.me && typeof raw.me === 'object' && { me: fix(raw.me) }) };
}
function cleanPlan(p) {
  if (!goodProgram(p)) return null; const { names, moves, ...rest } = p;
  return { ...rest, ...(names !== undefined && { names: Object.fromEntries(Object.entries(obj(names)).filter(([k]) => Object.hasOwn(NAMES, k)).map(([k, v]) => [k, cleanText(v, OWN_NAME)]).filter(([, v]) => v)) }),
    ...(moves !== undefined && { moves: Object.fromEntries(Object.entries(obj(moves)).filter(([d, id]) => /^[0-6]$/.test(d) && typeof id === 'string' && Object.hasOwn(SPORTS, id))) }) };
}
export function validate(raw) {
  if (!raw || raw.app !== 'workout-coach') throw new Error('That is not a +EXP backup file.');
  if (raw.version !== 1) throw new Error('That backup is from a different version of the app.');
  if (!Array.isArray(raw.sessions) || !raw.sessions.every(goodSession)) throw new Error('The training log in that file is damaged.');
  if (!Array.isArray(raw.body) || !raw.body.every(b => b && isDate(b.date) && (b.kg == null || n(b.kg, 20, 400)) && (b.waist == null || n(b.waist, 30, 300)))) throw new Error('The body measurements in that file are damaged.');
  raw = moveGym(raw); const s = { ...emptyState(), ...raw };
  s.overrides = Object.fromEntries(Object.entries(obj(raw.overrides)).filter(([d, w]) => isDate(d) && (w === 'rest' || Object.hasOwn(NAMES, w))));
  s.targets = Object.fromEntries(Object.entries(obj(raw.targets)).filter(([, t]) => t && isDate(t.after) && okSets(t.sets) && t.sets.length));
  s.steps = Object.fromEntries(Object.entries(obj(raw.steps)).filter(([, v]) => n(v, 0.1, 100)));
  s.always = Object.fromEntries(Object.entries(obj(raw.always)).filter(([a, b]) => a !== b && Object.hasOwn(LIB, a) && typeof b === 'string' && Object.hasOwn(LIB, b)));
  s.notes = Object.fromEntries(Object.entries(obj(raw.notes)).filter(([k, v]) => Object.hasOwn(LIB, k) && typeof v === 'string' && v.trim()).map(([k, v]) => [k, v.slice(0, 200)]));
  s.known = Object.fromEntries(Object.entries(obj(raw.known)).filter(([, k]) => k && isDate(k.date) && n(k.w, -500, 2000) && n(k.r, 1, 30)));
const days = o => Object.fromEntries(Object.entries(obj(o)).filter(([d, v]) => isDate(d) && v === true));
  s.own = Array.isArray(raw.own) ? raw.own.slice(0, 40).filter(addOwn) : [];
  s.act = Object.fromEntries(Object.entries({ ...(raw.pilates && { pilates: raw.pilates }), ...obj(raw.act) }).filter(([k]) => Object.hasOwn(SPORTS, k)).map(([k, v]) => [k, days(v)]));
  s.actNotes = Object.fromEntries(Object.entries(obj(raw.actNotes)).filter(([k]) => Object.hasOwn(SPORTS, k)).map(([k, v]) => [k, Object.fromEntries(Object.entries(obj(v)).filter(([d, t]) => isDate(d) && typeof t === 'string' && t.trim()).map(([d, t]) => [d, t.slice(0, NOTE)]))]));
  s.classes = Object.fromEntries(Object.entries(obj(raw.classes)).filter(([d, c]) => isDate(d) && c && Object.hasOwn(CLASSES, c.kind)).map(([d, c]) => [d, { kind: c.kind, ...Object.fromEntries(Object.keys(LOADS).filter(k => HAND.includes(c[k])).map(k => [k, c[k]])), ...(Array.isArray(c.kg) && { kg: HAND.filter(x => c.kg.includes(x)) }) }]));
  delete s.pilates;
  s.sports = Array.isArray(raw.sports) ? [...new Set(raw.sports)].filter(k => Object.hasOwn(SPORTS, k)) : ['pilates'];
  s.sportDays = Object.fromEntries(Object.entries(obj(raw.sportDays)).filter(([k, v]) => Object.hasOwn(SPORTS, k) && Array.isArray(v)).map(([k, v]) => [k, v.filter(d => n(d, 0, 6))]));
  s.program = cleanPlan(raw.program); const nx = raw.next && isDate(raw.next.from) && cleanPlan(raw.next.program); s.next = nx ? { ...raw.next, program: nx } : null; s.skip = isDate(raw.skip) ? raw.skip : null; s.asked = raw.asked?.done === true ? { done: true } : isDate(raw.asked?.later) ? { later: raw.asked.later } : null;
  s.planFrom = isDate(raw.planFrom) ? raw.planFrom : null; s.fresh = isDate(raw.fresh) ? raw.fresh : null;
  s.banked = Array.isArray(raw.banked) ? raw.banked.filter(isDate) : [];
  const me = raw.me ? cleanAnswers(raw.me) : null;
  s.me = me && me.sex && me.age && me.cm && me.kg && me.goal && (me.mode === 'moves' || (me.mode === 'own' && me.place && me.days.length) || (me.level && me.place && me.days.length > 1)) ? me : null;
  s.onboarded = raw.onboarded === true;
  s.look = cleanLook(raw.look);
  s.food = cleanFood(raw.food); s.mate = cleanMate(raw.mate); s.pair = okLink(raw.pair) ? raw.pair : null;
  s.birthday = typeof raw.birthday === 'string' && isDate(`2024-${raw.birthday}`) ? raw.birthday : null;
  s.dob = isDate(raw.dob) && raw.dob > '1900' ? raw.dob : null; if (s.dob) s.birthday = s.dob.slice(5);
  s.badges = Array.isArray(raw.badges) ? raw.badges.filter(b => typeof b === 'string').slice(0, 60) : null;
  s.games = Object.fromEntries(Object.entries(obj(raw.games)).filter(([w, g]) => isDate(w) && Array.isArray(g) && n(g[0], 0, 1000)).map(([w, g]) => [w, [g[0], Object.hasOwn(LOOT, g[1]) ? g[1] : null]]));
  s.minis = Object.fromEntries(Object.entries(obj(raw.minis)).filter(([w, v]) => isDate(w) && n(v, 0, 1))); s.quests = Object.fromEntries(Object.entries(obj(raw.quests)).filter(([a, b]) => isDate(a) && (b === '' || isDate(b))));
  s.cooked = Object.fromEntries(Object.entries(obj(raw.cooked)).filter(([k, id]) => isDate(k.slice(0, 10)) && /^:\w+$/.test(k.slice(10)) && Object.hasOwn(SLOTS, k.slice(11)) && MEALS.some(x => x.id === id)));
  s.goals = Object.fromEntries(Object.entries(obj(raw.goals)).filter(([d, v]) => isDate(d) && monday(d) === d && Number.isInteger(v) && n(v, 1, 7)));
  s.won = Object.fromEntries(Object.entries(obj(raw.won)).filter(([d, v]) => isDate(d) && monday(d) === d && Number.isInteger(v) && n(v, 1, 500)));
  s.side = Object.fromEntries(Object.entries(obj(raw.side)).filter(([d]) => isDate(d) && monday(d) === d).map(([d, q]) => [d, Object.fromEntries(Object.entries(obj(q)).filter(([id, v]) => known(id) && Number.isInteger(v) && n(v, 0, 100)).slice(0, 8))]));
  s.prizes = Array.isArray(raw.prizes) ? raw.prizes.filter(g => Array.isArray(g) && n(g[0], 0, 1000)).slice(0, 500).map(g => [g[0], Object.hasOwn(LOOT, g[1]) ? g[1] : null]) : [];
  s.bought = Object.fromEntries(Object.entries(obj(raw.bought)).filter(([k, p]) => Object.hasOwn(LOOT, k) && n(p, 0, 5000)));
  s.team = raw.team && okLink(raw.team.link) && isDate(raw.team.from) && n(raw.team.won, 0, 1e4) ? { link: raw.team.link, from: monday(raw.team.from), won: Math.floor(raw.team.won) } : null; s.egg = n(raw.egg, 0, EGGS - 1) ? Math.floor(raw.egg) : null;
  s.name = typeof raw.name === 'string' ? raw.name.trim().slice(0, 12) : '';
  s.lightWeeks = obj(raw.lightWeeks); s.cycle = cleanOnline(raw.cycle);
  const p = obj(raw.plan); s.plan = {};
  if (n(p.heightCm, 100, 250)) s.plan.heightCm = p.heightCm;
  if (n(p.goalLow, 20, 400) && n(p.goalHigh, 20, 400)) Object.assign(s.plan, { goalLow: p.goalLow, goalHigh: p.goalHigh });
  if (isDate(p.deficitStart)) s.plan.deficitStart = p.deficitStart;
  if (Array.isArray(p.daily)) s.plan.daily = p.daily.filter(x => Array.isArray(x) && x.length === 2);
  if (!goodSession(raw.active)) s.active = null;
  else if (s.active.cool && !Array.isArray(s.active.cool)) delete s.active.cool;
  if (s.active && s.active.warm !== true) { if (Array.isArray(s.active.warm)) s.active.warm = s.active.warm.filter(x => typeof x === 'string').slice(0, 20); else delete s.active.warm; }
  for (const x of [...s.sessions, ...(s.active ? [s.active] : [])]) { const own = cleanText(x.name, OWN_NAME); if (own) x.name = own; else delete x.name; }
  for (const x of [...s.sessions, ...(s.active ? [s.active] : [])]) for (const e of x.entries) if (typeof e.note === 'string' && e.note.trim()) e.note = e.note.slice(0, NOTE); else delete e.note;
  // Plans the app suggested before the cap could hold a fifth set.
  if (s.me && s.me.mode !== 'own') for (const p of [s.program, s.next?.program]) if (p) p.ex = Object.fromEntries(Object.entries(p.ex).map(([k, l]) => [k, l.map(e => e.sets > MOST_SETS ? { ...e, sets: MOST_SETS } : e)]));
  return s;
}
