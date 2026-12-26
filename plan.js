// Turns someone's answers into a training week, calories and protein.
import { LIB, NAMES, focus, bigLift } from './program.js';
import { matchActivity, matchInjury } from './match.js';

export const GOALS = { lose: 'Lose fat', build: 'Build muscle', strong: 'Get stronger', fit: 'Keep fit' };
// Date of birth is YYYY-MM-DD. Returns whole years, or null if it isn't a real date.
export function ageOn(dob, today) {
  const m = /^(\d{4})-(\d\d)-(\d\d)$/.exec(dob || ''), d = m && new Date(Date.UTC(+m[1], m[2] - 1, +m[3]));
  if (!m || d.toISOString().slice(0, 10) !== dob || dob > today) return null;
  return today.slice(0, 4) - m[1] - (today.slice(5) < dob.slice(5) ? 1 : 0);
}
export const LEVELS = { fresh: 'New to it', some: '6 months to 2 years', exp: 'More than 2 years' };
export const MODES = { full: 'Full workout plan', own: 'Build my own workouts', moves: 'Just my activities and meals' };
export const PLACES = { gym: 'Full gym', home: 'Some equipment', none: 'No equipment' };
export const KIT = { dumbbells: 'Dumbbells', bench: 'Bench', barbell: 'Barbell and plates', rack: 'Squat rack', pullbar: 'Pull-up bar', bands: 'Resistance bands', machines: 'Cables and machines' };
export const SORE = { k: 'Knees', b: 'Lower back', s: 'Shoulders', n: 'Neck', e: 'Elbows', w: 'Wrists or hands', h: 'Hips or hamstrings', a: 'Ankles or feet', c: 'Stomach or ribs' };
// hard: counts as real training for food. legs: tiring for the legs, so keep leg day away from it.
export const SPORTS = {
  pilates: { name: 'Pilates', pose: 'teaser' }, yoga: { name: 'Yoga' }, football: { name: 'Football', hard: true, legs: true }, cricket: { name: 'Cricket', hard: true },
  running: { name: 'Running', hard: true, legs: true }, cycling: { name: 'Cycling', hard: true, legs: true }, swimming: { name: 'Swimming', hard: true }, tennis: { name: 'Tennis', hard: true, legs: true },
  basketball: { name: 'Basketball', hard: true, legs: true }, boxing: { name: 'Boxing', hard: true }, golf: { name: 'Golf' }, hiking: { name: 'Hiking', legs: true },
};
export const poseOf = id => SPORTS[id].pose || id;
export const cleanText = (v, max) => typeof v === 'string' ? v.replace(/'/g, '’').replace(/&/g, ' and ').replace(/[<>"`\p{C}]/gu, '').replace(/\s+/g, ' ').trim().slice(0, max).trim() : '';
// Typed activities join the list above. Returns the id, or null if there is nothing usable.
export function addOwn(text) {
  const name = cleanText(text, 24), key = name.toLowerCase(), same = Object.entries(SPORTS).find(([, s]) => s.name.toLowerCase() === key);
  if (!/[\p{L}\p{N}]/u.test(name)) return null;
  if (same) return same[0];
  const id = 'own-' + key.replace(/[^\p{L}\p{N}]+/gu, '-'), m = matchActivity(name);
  SPORTS[id] ||= { name: name[0].toUpperCase() + name.slice(1), own: true, ...(m || { pose: 'jacks' }) };
  return id;
}
export const DAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];

const CHOICES = { // best first; the first one the person can do wins, the rest become swaps
  squat: 'squat leg-press goblet bw-squat hip-thrust glute-bridge', squat2: 'leg-press goblet squat bw-squat hip-thrust glute-bridge',
  hinge: 'rdl db-rdl hip-thrust glute-bridge', hinge2: 'trap-bar hip-thrust db-rdl rdl sl-bridge', lunge: 'split-squat lunge bw-lunge',
  quad: 'leg-ext leg-press step-up', ham: 'leg-curl sl-bridge', calf: 'calf db-calf bw-calf',
  chest: 'bench db-bench chest-press pushup inc-pushup', chest2: 'chest-press db-bench pushup inc-pushup', incline: 'incline-db chest-press inc-pushup',
  row: 'cs-row cable-row db-row band-row superman', row2: 'cable-row db-row cs-row band-row superman', vpush: 'ohp db-press pike', vpull: 'pullup pulldown band-pulldown band-row superman',
  delt: 'lateral band-lateral', rear: 'face-pull rear-fly pull-apart', tri: 'pushdown db-tri close-pushup', bi: 'curl band-curl', core: 'crunch knee-raise dead-bug floor-crunch', core2: 'knee-raise dead-bug floor-crunch',
};
const COMPOUND = new Set(['squat', 'squat2', 'hinge', 'hinge2', 'lunge', 'chest', 'chest2', 'incline', 'row', 'row2', 'vpush', 'vpull']);
const DAY = { // most important first, because shorter sessions cut from the end
  fullA: 'squat chest row delt core bi', fullB: 'hinge vpush vpull lunge core2 tri', fullC: 'squat2 incline row2 ham rear core',
  upperA: 'chest row incline vpull delt tri', lowerA: 'squat hinge quad ham core calf', upperB: 'vpush vpull chest2 row2 rear bi', lowerB: 'hinge2 lunge ham quad core2 calf',
  push: 'chest vpush incline delt tri', pull: 'vpull row rear bi core', legs: 'squat hinge lunge ham calf core2',
};
const SPLIT = { 2: ['fullA', 'fullB'], 3: ['fullA', 'fullB', 'fullC'], 4: ['upperA', 'lowerA', 'upperB', 'lowerB'], 5: ['upperA', 'lowerA', 'push', 'pull', 'legs'], 6: ['push', 'pull', 'legs', 'push', 'pull', 'legs'] };
// Everything to protect: ticked areas plus whatever the typed injuries mention.
export const sparing = a => [...new Set([...a.sore, ...(a.hurt || []).flatMap(h => matchInjury(h).areas)])];
const FILL = ['inc-pushup', 'glute-bridge', 'dead-bug', 'bw-calf', 'sl-bridge', 'superman', 'bw-squat', 'band-row', 'pull-apart', 'cable-row', 'pulldown', 'chest-press', 'leg-ext', 'cs-row'];
export const maxDays = a => a.level === 'fresh' ? 4 : 6;
const usesLegs = w => /^(lower|legs|full)/.test(w), usesUpper = w => /^(upper|full|push|pull)/.test(w);

export const kitOf = a => new Set(a.place === 'gym' ? [...Object.keys(KIT), 'gym'] : a.place === 'home' ? a.kit : []);

function exercises(w, a) {
  const kit = kitOf(a), sore = sparing(a), fresh = a.level === 'fresh' || a.age < 18, used = new Set(), out = [];
  const can = id => LIB[id].needs.every(k => kit.has(k)) && ![...LIB[id].avoid].some(t => sore.includes(t));
  const rank = id => LIB[id].unit === 'reps' ? 2 : fresh && LIB[id].adv ? 1 : 0;
  const main = fresh ? [8, 12] : { strong: [4, 6], build: [6, 10], lose: [6, 10], fit: [8, 12] }[a.goal];
  const lots = { fresh: [3, 2, 2], some: [3, 3, 2], exp: [4, 3, 3] }[a.level];
  const legSport = Object.entries(a.sportDays).filter(([s]) => a.sports.includes(s) && SPORTS[s]?.legs).reduce((n, [, d]) => n + d.length, 0);
  for (const slot of DAY[w].split(' ')) {
    const list = CHOICES[slot].split(' ').filter(id => can(id) && !used.has(id)).sort((x, y) => rank(x) - rank(y));
    if (!list.length) continue;
    const id = list[0], big = COMPOUND.has(slot), first = big && out.length < 2; used.add(id);
    let sets = first ? lots[0] : big ? lots[1] : lots[2];
    if (['quad', 'ham', 'calf'].includes(slot) && legSport >= 2) sets = Math.max(2, sets - 1);
    const [lo, hi] = LIB[id].unit === 'reps' ? [8, 15] : first ? main : big ? [8, 12] : [10, 15];
    out.push({ id, sets, lo, hi, main: first, compound: big, swaps: list.slice(1, 4) });
  }
  // Little equipment plus an injury can leave a short list, so top it up with moves that suit almost anyone.
  for (const id of FILL) if (out.length < 4 && !used.has(id) && can(id)) { used.add(id); out.push({ id, sets: lots[1], lo: 8, hi: 15, main: false, compound: false, swaps: [] }); }
  const chosen = out.slice(0, { 30: 4, 45: 5, 60: 6 }[a.mins]), ids = new Set(chosen.map(e => e.id));
  return chosen.map(e => ({ ...e, swaps: e.swaps.filter(s => !ids.has(s)) }));
}

// Push and pull days need a cable, bar or bands and healthy shoulders to be worth a session of their own.
function splitFor(a) {
  const n = a.days.length, kit = kitOf(a), sore = sparing(a), can = slot => CHOICES[slot].split(' ').some(id => LIB[id].needs.every(k => kit.has(k)) && ![...LIB[id].avoid].some(t => sore.includes(t)));
  if (n < 5 || ['vpull', 'row', 'rear', 'bi', 'chest', 'vpush', 'delt', 'tri'].every(can)) return SPLIT[n];
  return ['upperA', 'lowerA', 'upperB', 'lowerB', ...(n === 5 ? ['fullA'] : ['upperA', 'lowerA'])];
}
const orders = l => l.length < 2 ? [l] : l.flatMap((x, i) => orders([...l.slice(0, i), ...l.slice(i + 1)]).map(r => [x, ...r]));
function layout(a) { // put workouts on the chosen days, keeping leg work off the day before a leg-heavy sport
  const days = [...a.days].sort((x, y) => (x + 6) % 7 - (y + 6) % 7), split = splitFor(a);
  const sport = new Set(a.sports.filter(s => SPORTS[s].legs).flatMap(s => a.sportDays[s] || []));
  let best, low = Infinity;
  for (const o of orders(split)) {
    const at = Object.fromEntries(o.map((w, i) => [days[i], w])); let c = 0;
    o.forEach((w, i) => {
      const next = at[(days[i] + 1) % 7];
      if (usesLegs(w)) { if (sport.has((days[i] + 1) % 7)) c += 10; if (sport.has(days[i])) c += 6; if (next && usesLegs(next)) c += 5; }
      if (next && usesUpper(w) && usesUpper(next) && !(/^pu/.test(w) && /^pu/.test(next) && w !== next)) c += 4;
      c += Math.abs(i - split.indexOf(w)) * .1;
    });
    if (c < low - 1e-9) { low = c; best = at; }
  }
  return DAYS.map((_, i) => best[i] || 'rest');
}

export function calories(a) {
  const bmr = 10 * a.kg + 6.25 * a.cm - 5 * a.age + { m: 5, f: -161, x: -78 }[a.sex], bmi = a.kg / (a.cm / 100) ** 2;
  const hard = new Set(a.sports.filter(s => SPORTS[s].hard).flatMap(s => a.sportDays[s] || [])).size;
  const light = new Set(a.sports.flatMap(s => a.sportDays[s] || [])).size - hard;
  const keep = bmr * Math.min(1.8, 1.4 + .035 * a.days.length + .03 * hard + .015 * light);
  const cut = a.goal === 'lose' && a.age >= 18 && bmi >= 18.5;
  const kcal = cut ? Math.max(keep * .82, bmr, { m: 1500, f: 1300, x: 1400 }[a.sex]) : keep * (a.age < 18 ? 1 : { build: 1.08, strong: 1.03 }[a.goal] || 1);
  const ref = Math.min(a.kg, 27 * (a.cm / 100) ** 2); // very high weights don't need more protein in proportion
  return { kcal: Math.round(kcal / 50) * 50, protein: Math.round(ref * (cut ? 1.9 : a.goal === 'fit' ? 1.5 : 1.8) / 5) * 5, cut, bmi };
}

export function buildPlan(a) {
  if (a.mode === 'moves') return { ex: {}, week: Array(7).fill('rest') };
  const week = layout(a), ex = {};
  for (const w of splitFor(a)) ex[w] ||= exercises(w, a);
  return { ex, week };
}
// Workouts someone put together themselves: [{ name, days, ex: [{ id, sets, lo, hi }] }].
export const OWN_MAX = 6, OWN_EX = 12, OWN_NAME = 18;
const SLOTS = { lower: 'legs lowerA lowerB', push: 'push upperA upperB', pull: 'pull upperA upperB', upper: 'upperA upperB push pull', full: 'fullA fullB fullC' };
export function ownPlan(build) {
  const ex = {}, names = {}, week = Array(7).fill('rest'), all = Object.keys(NAMES);
  build.forEach((w, i) => {
    const k = [...SLOTS[focus(w.ex.map(e => e.id))].split(' '), ...all].find(x => !ex[x]); let big = 0;
    ex[k] = w.ex.map(e => { const compound = bigLift(e.id); return { id: e.id, sets: e.sets, lo: e.lo, hi: e.hi, main: compound && ++big <= 2, compound, swaps: [] }; });
    names[k] = cleanText(w.name, OWN_NAME) || `Workout ${i + 1}`;
    for (const d of w.days) week[d] = k;
  });
  return { ex, week, names };
}
export function ownProblem(build) {
  const name = (w, i) => cleanText(w.name, OWN_NAME) || `Workout ${i + 1}`, seen = new Set();
  for (const [i, w] of build.entries()) {
    if (!w.ex.length) return `Add an exercise to ${name(w, i)}.`;
    if (!w.days.length) return `Pick a day for ${name(w, i)}.`;
    if (seen.has(name(w, i).toLowerCase())) return `Two workouts are called ${name(w, i)}. Rename one.`; seen.add(name(w, i).toLowerCase());
  }
  return '';
}
export const listOf = areas => areas.map(s => SORE[s].toLowerCase()).join(', ').replace(/, ([^,]*)$/, ' and $1');
export function reasons(a, plan) {
  const r = [], c = calories(a), n = a.days.length;
  const food = a.goal === 'lose' && !c.cut ? 'Food is set to keep your weight steady rather than lose, which is the safer choice for your age or weight.' : `About ${c.kcal} calories and ${c.protein} g protein a day.`;
  if (a.mode === 'moves') return ['No workouts to follow. Just tick off what you do.', 'Do everything you planned for the week to level up.', 'Meals follow your week, with more food on harder days.', food];
  if (a.mode === 'own') {
    const areas = sparing(a), hit = [...new Set(Object.values(plan.ex).flat().map(e => e.id))].filter(id => [...LIB[id].avoid].some(t => areas.includes(t))), doc = (a.hurt || []).filter(h => matchInjury(h).doctor);
    r.push(`${n} training day${n > 1 ? 's' : ''} a week, set up your way.`, 'Hit the top of your reps on every set and the weight goes up next time.', 'Every workout starts with a warm-up to match.');
    if (hit.length) r.push(`These load your ${listOf(areas)}: ${hit.map(id => LIB[id].name.toLowerCase()).join(', ')}. Go light, or go back and swap them.`);
    if (doc.length) r.push(`You mentioned ${doc.join(', ')}. Check with a doctor or physio before you start.`);
    return [...r, food];
  }
  r.push(n <= 3 ? `${n} days a week, so every session trains your whole body.` : n === 4 ? '4 days a week, split into upper and lower body.' : `${n} days a week, split so each muscle rests before it works again.`);
  r.push({ gym: 'Uses the full gym.', home: 'Only uses the equipment you have.', none: 'No equipment needed. You progress by adding reps.' }[a.place]);
  if (a.level === 'fresh') r.push('Starts with simpler lifts and fewer sets while you learn the movements.');
  else if (a.place !== 'none') r.push({ strong: 'Heavier sets of 4-6 on the main lifts for strength.', build: 'Sets of 6-10 on the main lifts to build muscle.', lose: 'Lifting stays heavy enough to hold on to muscle while you lose fat.', fit: 'Sets of 8-12 for all-round fitness.' }[a.goal]);
  const spare = sparing(a), risky = (a.hurt || []).filter(h => matchInjury(h).doctor);
  if (spare.length) r.push(`Avoids lifts that load your ${listOf(spare)} hardest.`);
  if (Object.values(buildPlan(a).ex).some(l => l.length < 4)) r.push('That leaves only a few lifts. A physio can suggest more that are safe for you.');
  if (risky.length) r.push(`You mentioned ${risky.join(', ')}. Check with a doctor or physio before you start.`);
  if (a.sports.some(s => SPORTS[s].legs && a.sportDays[s]?.length)) r.push('Leg work is kept away from your sport days where your week allows it.');
  r.push(food);
  return r;
}

const pick = (v, o, d) => Object.hasOwn(o, v) ? v : d, many = (v, o) => Array.isArray(v) ? [...new Set(v)].filter(x => Object.hasOwn(o, x)) : [];
const dayList = v => Array.isArray(v) ? [...new Set(v)].filter(d => Number.isInteger(d) && d >= 0 && d < 7) : [];
export function cleanAnswers(o = {}) {
  const num = (v, a, b) => typeof v === 'number' && v >= a && v <= b ? v : null, sports = many(o?.sports, SPORTS);
  return { sex: ['m', 'f', 'x'].includes(o?.sex) ? o.sex : null, age: num(o?.age, 13, 100), cm: num(o?.cm, 120, 230), kg: num(o?.kg, 30, 300), target: num(o?.target, 30, 300),
    goal: pick(o?.goal, GOALS, null), mode: pick(o?.mode, MODES, 'full'), level: pick(o?.level, LEVELS, null), place: pick(o?.place, PLACES, null), kit: many(o?.kit, KIT), sore: many(o?.sore, SORE), hurt: Array.isArray(o?.hurt) ? [...new Set(o.hurt.map(h => cleanText(h, 40)).filter(Boolean))].slice(0, 8) : [],
    days: o?.mode === 'moves' ? [] : dayList(o?.days), mins: [30, 45, 60].includes(o?.mins) ? o.mins : 60, sports, sportDays: Object.fromEntries(sports.map(s => [s, dayList(o?.sportDays?.[s])])) };
}
