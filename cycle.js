// Workouts that fit around a menstrual cycle. Pure logic, covered by test/cycle.test.js.
// Research finds lifting works about as well at any point in the cycle, so the phase only makes a suggestion and how the person feels always wins.
// It never predicts fertility, and never counts on a period arriving: past the usual length it asks.
import { LIB } from './program.js';

export const KINDS = { regular: 'Fairly regular', irregular: 'Irregular', hormonal: 'On hormonal birth control', none: 'No periods at the moment' };
export const LEN = [20, 45], USUAL = 28, BLEED = 5, LATE = 14;
export const PHASES = { period: 'Your period', after: 'After your period', mid: 'Middle of your cycle', before: 'Before your next period' };
export const FEELS = { good: 'Good', okay: 'Okay', rough: 'Rough' };
// How a session changes. rest is extra seconds between sets.
export const HOWS = {
  easy: { name: 'Easier session', rest: 60, text: 'One set less on most lifts, longer rests, and gentler versions of the hardest ones. You still earn full EXP.' },
  steady: { name: 'Steady session', rest: 30, text: 'Your normal sets and weights, with longer rests.' },
  normal: { name: 'Normal session', rest: 0, text: 'Your plan as it is.' },
  plus: { name: 'One extra set', rest: 0, text: 'Your normal session, with an extra set on the first lift.' },
  push: { name: 'Room to go heavier', rest: 0, text: 'Your normal session. If the first lift feels strong, go a step heavier on its last set.' },
};
const day = s => { const [y, m, d] = s.split('-').map(Number); return Date.UTC(y, m - 1, d) / 864e5; };
export const isDay = s => typeof s === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(s) && new Date(day(s) * 864e5 || NaN).toJSON()?.slice(0, 10) === s;
const stamp = v => typeof v === 'number' && v > 0 && v < 1e14;

// The answers themselves, or null. Only a regular cycle needs a date.
export function clean(c) {
  if (!c || !Object.hasOwn(KINDS, c.kind) || !stamp(c.at)) return null;
  if (c.kind !== 'regular') return { kind: c.kind, at: c.at };
  return isDay(c.start) && Number.isInteger(c.len) && c.len >= LEN[0] && c.len <= LEN[1] ? { kind: c.kind, start: c.start, len: c.len, at: c.at } : null;
}
// What the account holds: the answers, or a note that they were taken offline ({ off }) or deleted ({ gone }) so other phones follow.
export const cleanOnline = c => clean(c) || (stamp(c?.gone) ? { gone: c.gone } : stamp(c?.off) ? { off: c.off } : null);
const when = c => c?.at || c?.off || c?.gone || 0;
export const newer = (a, b) => when(b) > when(a) ? b : a ?? b ?? null;
// What this phone should hold after hearing from the account. mine also has online: whether the person ticked saving it there.
export function follow(mine, there) {
  if (there?.gone) return mine && mine.at > there.gone ? mine : null;
  if (there?.off) return mine?.online && mine.at <= there.off ? { ...mine, online: false } : mine;
  if (!there?.kind) return mine;
  return !mine || mine.at <= there.at ? { ...mine, ...clean(there), online: true } : mine;
}
// What is wrong with the form, or ''.
export function problem(f, today) {
  if (!KINDS[f.kind]) return 'Pick what fits you best.';
  if (f.kind !== 'regular') return '';
  if (!isDay(f.start)) return 'Pick the day your last period started.';
  if (f.start > today) return 'That day hasn’t happened yet.';
  if (day(today) - day(f.start) > 60) return 'That was over 60 days ago. Pick a later day, or choose Irregular.';
  const n = Number(f.len); return Number.isInteger(n) && n >= LEN[0] && n <= LEN[1] ? '' : `Enter a cycle length from ${LEN[0]} to ${LEN[1]} days, or choose Irregular.`;
}
// Which day and phase, or null when there is nothing useful to say.
export function phase(c, today) {
  if (c?.kind !== 'regular') return null;
  const n = day(today) - day(c.start) + 1, mid = c.len - 14;
  if (n < 1 || n > c.len + LATE) return null;
  return { n, id: n <= BLEED ? 'period' : n < mid - 1 ? 'after' : n <= mid + 1 ? 'mid' : 'before', late: n > c.len, due: n > c.len - 5 };
}
// c.day is { date, feel, plain }: today's answer, kept on this phone only.
export function plan(c, today) {
  const p = phase(c, today), d = c?.day?.date === today ? c.day : {}, id = p?.id;
  const how = d.feel === 'rough' ? 'easy' : d.feel === 'good' ? { after: 'plus', mid: 'push' }[id] || 'normal' : id === 'period' ? 'easy' : id === 'before' ? 'steady' : 'normal';
  return { phase: p, feel: d.feel || null, plain: !!d.plain, idea: how, how: d.plain ? 'normal' : how };
}
// Gentler versions of the hardest lifts, and core work that doesn't squeeze the stomach. First one that fits the person wins.
const GENTLE = Object.fromEntries(Object.entries({
  'squat front-squat smith-squat hack-squat': 'leg-press goblet bw-squat', 'rdl deadlift trap-bar sl-rdl': 'leg-curl seated-curl db-rdl glute-bridge', 'hip-thrust': 'glute-bridge',
  'bar-row': 'cs-row cable-row machine-row db-row', 'split-squat': 'leg-press goblet step-up', 'crunch floor-crunch knee-raise leg-raise': 'dead-bug',
}).flatMap(([a, b]) => a.split(' ').map(id => [id, b.split(' ')])));
// ids: the session's exercises. fits(id): whether the person has the equipment and nothing sore. Gives the same list with swaps made.
export function gentler(ids, fits) {
  const used = new Set(ids);
  return ids.map(id => { const to = GENTLE[id]?.find(x => LIB[x] && !used.has(x) && fits(x)); if (to) used.add(to); return to || id; });
}
