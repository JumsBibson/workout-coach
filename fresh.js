// A fresh plan after 12 weeks: the main lifts stay, about half of the smaller exercises change, and bodyweight moves someone has outgrown get harder.
// It only ever fills state.always ("use this from now on"), so the plan, the log and the bests are untouched and any swap can be undone.
import { LIB, PROGRAM } from './program.js';
import { usual, historyFor, monday, noLifts } from './coach.js';
import { kitOf, sparing } from './plan.js';

export const FRESH = 12;
// True like for like: the same muscles, done another way.
const GROUPS = [
  'calf seated-calf db-calf bw-calf', 'leg-curl seated-curl db-leg-curl slide-curl', 'lateral cable-lateral band-lateral', 'face-pull rev-fly rear-fly pull-apart',
  'pushdown cable-tri skull db-tri close-pushup', 'curl hammer cable-curl bar-curl band-curl', 'crunch knee-raise leg-raise floor-crunch dead-bug', 'incline-db incline-bar', 'pec-fly db-fly',
  'chest-press db-bench decline', 'cs-row cable-row machine-row db-row bar-row band-row', 'pulldown close-pulldown chinup pullup band-pulldown', 'db-press machine-press', 'leg-press hack-squat goblet',
  'split-squat lunge', 'bw-lunge step-up', 'db-rdl sl-rdl', 'pushup close-pushup',
].map(l => l.split(' '));
const HARDER = { 'inc-pushup': 'pushup', pushup: 'feet-pushup', 'bw-squat': 'bw-lunge', 'glute-bridge': 'sl-bridge', 'floor-crunch': 'leg-raise', 'dead-bug': 'leg-raise', 'slide-curl': 'nordic' };

const since = state => [state.fresh, state.planFrom].filter(Boolean).sort().pop() || '';
// Weeks with a workout in them, so time off doesn't count. The week that is still going doesn't either.
export function freshWeeks(state, today) {
  const from = since(state), now = monday(today);
  return new Set(state.sessions.filter(s => s.done && s.date >= from).map(s => monday(s.date)).filter(w => w < now)).size;
}
export const freshDue = (state, today) => !noLifts() && freshWeeks(state, today) >= FRESH && freshSwaps(state).length > 0;

function outgrown(state, e) {
  const last = historyFor(state, e.id).filter(h => !h.light).pop();
  return e.unit === 'reps' && !!last && last.sets.length >= e.sets && last.sets.every(s => s.r >= e.hi);
}
// [{ w, base, from, to, harder }], one for each planned exercise that would change.
export function freshSwaps(state) {
  const me = state.me?.place ? state.me : null, kit = me && kitOf(me), sore = me ? sparing(me) : [], plan = Object.keys(PROGRAM).map(w => [w, PROGRAM[w].ex.map((b, i) => ({ w, base: b.id, e: usual(state, w)[i] }))]);
  const taken = new Set(plan.flatMap(([, l]) => l.flatMap(x => [x.base, x.e.id]))), seen = new Set(), out = [];
  const can = (id, x) => (id === x.base || !taken.has(id)) && id !== x.e.id && (!kit || LIB[id].needs.every(k => kit.has(k))) && ![...LIB[id].avoid].some(t => sore.includes(t)) && !(me?.level === 'fresh' && LIB[id].adv);
  const last = id => historyFor(state, id).pop()?.date || '';
  const other = x => {
    const g = GROUPS.find(l => l.includes(x.e.id)); if (!g) return null; const at = g.indexOf(x.e.id);
    // Never from weights down to bodyweight. Something new first, then whatever was done longest ago.
    return [...g.slice(at + 1), ...g.slice(0, at)].filter(id => can(id, x) && (x.e.unit === 'reps' || LIB[id].unit !== 'reps')).sort((a, b) => last(a).localeCompare(last(b)))[0] || null;
  };
  const put = (x, to, harder) => { taken.add(to); out.push({ w: x.w, base: x.base, from: x.e.id, to, harder }); };
  for (const [, l] of plan) {
    const list = l.filter(x => !seen.has(x.base) && seen.add(x.base)), rest = list.filter(x => !x.e.main); let left = Math.ceil(rest.length / 2);
    for (const x of list) { const to = HARDER[x.e.id]; if (to && outgrown(state, x.e) && can(to, x)) { put(x, to, true); x.set = true; if (!x.e.main) left--; } }
    // Smaller lifts first, and the ones done most often.
    const often = x => historyFor(state, x.e.id).length;
    for (const x of rest.filter(y => !y.set).sort((a, b) => a.e.compound - b.e.compound || often(b) - often(a))) { if (left <= 0) break; const to = other(x); if (to) { put(x, to, false); left--; } }
  }
  return out;
}
// What stays the same, for the page.
export const freshKept = (state, swaps) => { const gone = new Set(swaps.map(s => s.from)); return [...new Map(Object.keys(PROGRAM).flatMap(w => usual(state, w)).filter(e => e.main && !gone.has(e.id)).map(e => [e.id, e])).values()]; };
// The best improvements since the last fresh plan: [{ e, from, to }], main lifts first.
export function gains(state) {
  const start = since(state), seen = new Map(Object.keys(PROGRAM).flatMap(w => usual(state, w)).map(e => [e.id, e]));
  return [...seen.values()].map(e => {
    const h = historyFor(state, e.id).filter(x => !x.light && x.date >= start), top = x => Math.max(...x.sets.map(s => e.unit === 'reps' ? s.r : s.w));
    return h.length > 1 && { e, from: top(h[0]), to: Math.max(...h.map(top)) };
  }).filter(g => g && g.to > g.from && g.from >= 0).sort((a, b) => b.e.main - a.e.main || (b.to - b.from) / (b.from || 1) - (a.to - a.from) / (a.from || 1)).slice(0, 3);
}
export function useFresh(state, swaps, today) {
  for (const s of swaps) if (s.to === s.base) delete state.always[s.base]; else state.always[s.base] = s.to;
  state.fresh = today;
}
