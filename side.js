// Side quests: small extras for the week that pay coins, on top of the training itself. Nothing here is about eating less, losing weight or skipping rest,
// and nothing is lost by leaving one unfinished. state.side is { Monday: { quest: 0 once taken on, or the coins it paid } }.
import { SPORTS } from './plan.js';
import { addDays, monday, daysBetween, noLifts, anyDay, didActivity, bossPower, weekProgress, goalFor, isLight, beforeStart, exercisesDone } from './coach.js';
import { sessionEx } from './program.js';

export const OFFERED = 3, TAKE = 2;
const week = m => [...Array(7)].map((_, i) => addDays(m, i)), doneIn = (state, ds) => state.sessions.filter(s => s.done && ds.includes(s.date));
const ticks = (state, id, ds) => ds.filter(d => didActivity(state, id, d)).length;
const trained = (state, d) => state.sessions.some(s => s.done && s.date === d) || Object.keys(state.act || {}).some(id => didActivity(state, id, d));
const before = (state, m) => Object.keys(state.act || {}).filter(id => Object.keys(state.act[id]).some(d => d < m));
const wrote = (state, d) => state.sessions.some(s => s.done && s.date === d && (s.note?.trim() || s.entries.some(e => e.note))) || Object.values(state.actNotes || {}).some(o => o[d]);
// Meal quests are only for people who use the Meals page: they have starred, swapped, shopped or cooked something.
const cooks = (s, m) => ['favs', 'swaps', 'shop'].some(k => Object.keys(s.food?.[k] || {}).length) || Object.keys(s.cooked || {}).some(k => k < m);
// goals: whose goal it helps with.
// what: how it reads. pay: coins. of: how many it takes. suits: who gets offered it, worked out only from before this week so the choice doesn't shift. count: how far along it is. by: how many days of the week it runs for, if not all seven.
const QUESTS = {
  mix: { what: 'Do two different activities', pay: 30, of: 2, goals: ['lose', 'fit'], suits: s => s.sports.length > 1, count: (s, m) => Object.keys(s.act).filter(id => SPORTS[id] && ticks(s, id, week(m))).length },
  early: { what: 'Train twice by Wednesday', pay: 30, of: 2, by: 3, suits: (s, m) => week(addDays(m, -7)).slice(0, 3).filter(d => trained(s, d)).length < 2, count: (s, m) => week(m).slice(0, 3).filter(d => trained(s, d)).length },
  fresh: { what: 'Try an activity you haven’t logged before', tip: 'Add it to My activities on the You page first.', pay: 40, of: 1, goals: ['fit'], suits: (s, m) => before(s, m).length > 0 && before(s, m).length < Object.values(SPORTS).filter(x => !x.own).length, count: (s, m) => { const old = before(s, m); return Object.keys(s.act).some(id => SPORTS[id] && !old.includes(id) && ticks(s, id, week(m))) ? 1 : 0; } },
  beat: { what: 'Beat your best on any lift', tip: 'One more rep counts.', pay: 40, of: 1, goals: ['build', 'strong'], suits: (s, m) => !noLifts() && !isLight(s, m) && s.sessions.some(x => x.done && x.date < m), count: (s, m) => bossPower(s, m).moves.some(x => x.gold) ? 1 : 0 },
  cool: { what: 'Finish the cool-down after two workouts', tip: 'Tick off every stretch.', pay: 30, of: 2, suits: () => !noLifts(), count: (s, m) => doneIn(s, week(m)).filter(x => x.cooled).length },
  sets: { what: 'Finish every set in two workouts', pay: 40, of: 2, goals: ['build', 'strong'], suits: () => !noLifts(), count: (s, m) => doneIn(s, week(m)).filter(x => exercisesDone(s, x) >= sessionEx(x).length).length },
  dinners: { what: 'Cook three dinners from the menu', tip: 'Press “I made this” on the Meals page.', pay: 40, of: 3, meal: true, goals: ['lose'], suits: cooks, count: (s, m) => week(m).filter(d => s.cooked?.[`${d}:dinner`]).length },
  recipe: { what: 'Make a recipe that’s new to you', tip: 'Press “I made this” on the Meals page.', pay: 40, of: 1, meal: true, goals: ['lose'], suits: cooks, count: (s, m) => { const l = Object.entries(s.cooked || {}), old = new Set(l.filter(([k]) => k < m).map(x => x[1])), ds = week(m); return l.some(([k, id]) => ds.includes(k.slice(0, 10)) && !old.has(id)) ? 1 : 0; } },
  jot: { what: 'Write a note about two sessions', tip: 'How it felt, or what you changed.', pay: 20, of: 2, suits: () => true, count: (s, m) => week(m).filter(d => wrote(s, d)).length },
};
// Doing an activity twice, for anything without set days: people can commit to it without saying when.
const find = id => { const a = id.startsWith('twice:') && SPORTS[id.slice(6)]; return a ? { what: `${a.name} twice this week`, tip: 'Any days you like.', pay: 30, of: 2, goals: ['lose', 'fit', ...(id === 'twice:gym' ? ['build', 'strong'] : [])], count: (s, m) => ticks(s, id.slice(6), week(m)) } : Object.hasOwn(QUESTS, id) ? QUESTS[id] : null; };
const forGoal = (state, id) => !!find(id).goals?.includes(state.me?.goal);
export const known = id => id === 'goal' || !!find(id);
const see = (state, m, id, today) => {
  const q = find(id), paid = state.side?.[m]?.[id], n = Math.min(q.of, q.count(state, m)), end = addDays(m, (q.by || 7) - 1);
  return { id, goal: forGoal(state, id), meal: !!q.meal, week: m, what: q.what, tip: q.tip || '', pay: paid || q.pay, of: q.of, n, taken: paid !== undefined, paid: paid > 0, done: n >= q.of, left: Math.max(0, daysBetween(today, end) + 1) };
};
export function sideQuests(state, today) {
  const m = monday(today), taken = Object.keys(state.side?.[m] || {}).filter(id => find(id)).map(id => see(state, m, id, today)); if (beforeStart(state, today)) return { taken, open: [], more: 0 };
  const on = id => state.side?.[m]?.[id] !== undefined, twice = id => id.startsWith('twice:'), n = Math.round(Date.parse(m) / 6048e5), turn = l => l.map((_, i) => l[(i + n) % l.length]);
  const ids = [...(anyDay(state) && state.sports.length < 2 ? [] : state.sports).filter(id => SPORTS[id] && !state.sportDays?.[id]?.length).map(id => `twice:${id}`), ...Object.keys(QUESTS).filter(id => QUESTS[id].suits(state, m))];
  // Nothing that is done already or can't be done in the days left. What has been taken on keeps its place, so the others don't move about.
  const fits = turn(ids).filter(id => { if (on(id)) return true; const q = see(state, m, id, today); return !q.done && q.of - q.n <= q.left; });
  // One for their goal, one from the menu if they cook from it, then whatever is next. Only one "twice" and one meal quest at a time.
  const list = [], add = l => { const id = l.find(x => !list.includes(x) && !(twice(x) && list.some(twice)) && !(find(x).meal && list.some(y => find(y).meal))); if (id && list.length < OFFERED) list.push(id); };
  taken.forEach(t => add([t.id])); if (!list.some(id => forGoal(state, id))) add(fits.filter(id => forGoal(state, id))); add(fits.filter(id => find(id).meal)); for (let i = 0; i < OFFERED; i++) add(fits.filter(id => !find(id).meal));
  const open = list.filter(id => !on(id)).map(id => see(state, m, id, today));
  return { taken, open: open.slice(0, Math.max(0, OFFERED - taken.length)), more: Math.max(0, TAKE - taken.length) };
}
export function take(state, id, today) {
  const s = sideQuests(state, today); if (!s.more || !s.open.some(q => q.id === id)) return false;
  ((state.side ||= {})[monday(today)] ||= {})[id] = 0; return true;
}
/* ---------- the weekly goal, for people with no set days ---------- */
export const goalPay = n => n * 10;
export function weekGoal(state, date, today = date) {
  if (!anyDay(state) || !state.sports.length || beforeStart(state, date)) return null; const m = monday(date), p = weekProgress(state, m);
  return { week: m, n: p.done, of: p.total, done: p.full, pay: state.side?.[m]?.goal || goalPay(p.total), paid: state.side?.[m]?.goal > 0, left: Math.max(0, daysBetween(today, addDays(m, 6)) + 1) };
}
// Everything finished but not collected, from this week or the last one, so a Sunday night finish isn't missed.
export function toCollect(state, today) {
  return [monday(today), addDays(monday(today), -7)].flatMap(m => {
    const g = weekGoal(state, m, today), l = Object.keys(state.side?.[m] || {}).filter(id => find(id)).map(id => see(state, m, id, today)).filter(q => q.done && !q.paid);
    return [...(g?.done && !g.paid && m >= GOALS_FROM ? [{ id: 'goal', week: m, what: `${m === monday(today) ? 'Weekly goal' : 'Last week’s goal'}: ${g.of} activit${g.of === 1 ? 'y' : 'ies'}`, pay: g.pay }] : []), ...l];
  });
}
export const GOALS_FROM = '2027-01-04'; // weeks before the goal existed don't pay out
export function collect(state, m, id, today) {
  const q = toCollect(state, today).find(x => x.week === m && x.id === id); if (!q) return 0;
  ((state.side ||= {})[m] ||= {})[id] = q.pay; return q.pay;
}
