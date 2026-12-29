// The questions about the app after someone's first week. Answers go to the owner's feedback inbox as plain text. Covered by test/checkin.test.js.
import { addDays, daysBetween, monday, weekProgress, noLifts } from './coach.js';

// short name for the inbox, question, what 1 means, what 5 means, only for people with workouts
const ASK = [
  ['Easy to use', 'How easy is the app to use?', 'Confusing', 'Very easy'],
  ['Plan fits', 'How well does your plan suit you?', 'Not at all', 'Perfectly'],
  ['Weights and reps', 'How do the suggested weights and reps feel?', 'Way off', 'Spot on', true],
  ['Games and bosses', 'How much fun are the EXP, games and bosses?', 'Not much', 'Loads'],
  ['Motivation', 'Does the app make you want to train?', 'Not really', 'Definitely'],
  ['Tell a friend', 'Would you tell a friend to use it?', 'No way', 'For sure'],
];
export const SAY = 700, TITLE = 'First week scores';
export const questions = () => ASK.filter(q => !q[4] || !noLifts());

// Due once the first week is over: its boss is beaten, or a new week has begun. Someone who only started late in a week gets the next one too.
// state.asked is { done: true } once sent or turned down twice, or { later: the day to ask again }.
export function checkDue(state, today) {
  if (!state.onboarded || state.active || state.asked?.done || (state.asked?.later || '') > today) return false;
  const first = [...state.sessions.filter(s => s.done).map(s => s.date), ...Object.values(state.act || {}).flatMap(d => Object.keys(d))].sort()[0];
  if (!first || daysBetween(first, today) < 3) return false;
  const m = monday(first); return monday(today) > m || (weekProgress(state, today).full && !!state.games?.[m]);
}
export const putOff = (state, today) => { state.asked = state.asked?.later ? { done: true } : { later: addDays(monday(today), 7) }; };

// scores is { short name: 1 to 5 }
export const report = (scores, say) => `${TITLE}\n${ASK.filter(q => scores[q[0]]).map(q => `${q[0]}: ${scores[q[0]]}/5`).join('\n')}${say.trim() ? `\n\n${say.trim().slice(0, SAY)}` : ''}`;
export function readReport(text) {
  const [top, ...rest] = text.split('\n\n'), [title, ...lines] = top.split('\n'); if (title !== TITLE) return null;
  const scores = Object.fromEntries(lines.map(l => /^(.+): ([1-5])\/5$/.exec(l)).filter(m => m && ASK.some(q => q[0] === m[1])).map(m => [m[1], +m[2]]));
  return Object.keys(scores).length ? { scores, say: rest.join('\n\n') } : null;
}
// The average for each question over everyone who answered: [name, average, how many]
export function averages(texts) {
  const all = texts.map(readReport).filter(Boolean);
  return { people: all.length, list: ASK.map(([k]) => { const l = all.map(r => r.scores[k]).filter(Boolean); return [k, l.length ? Math.round(l.reduce((a, b) => a + b) / l.length * 10) / 10 : null, l.length]; }).filter(x => x[2]) };
}
