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
export const SPLITS = { mix: 'Balanced', parts: 'A muscle group each day' };
export const FOCUS = { chest: 'Chest', back: 'Back', shoulders: 'Shoulders', arms: 'Arms', legs: 'Legs', glutes: 'Glutes', core: 'Core' };
export const FOCUS_MAX = 2;
export const PLACES = { gym: 'Full gym', home: 'Some equipment', none: 'No equipment' };
export const KIT = { dumbbells: 'Dumbbells', bench: 'Bench', barbell: 'Barbell and plates', rack: 'Squat rack', pullbar: 'Pull-up bar', bands: 'Resistance bands', machines: 'Cables and machines' };
export const SORE = { k: 'Knees', b: 'Lower back', s: 'Shoulders', n: 'Neck', e: 'Elbows', w: 'Wrists or hands', h: 'Hips or hamstrings', a: 'Ankles or feet', c: 'Stomach or ribs' };
// hard: counts as real training for food. legs: tiring for the legs, so keep leg day away from it.
export const SPORTS = {
  pilates: { name: 'Pilates', pose: 'teaser' }, gym: { name: 'Gym', hard: true }, yoga: { name: 'Yoga' }, football: { name: 'Football', hard: true, legs: true }, cricket: { name: 'Cricket', hard: true },
  running: { name: 'Running', hard: true, legs: true }, cycling: { name: 'Cycling', hard: true, legs: true }, swimming: { name: 'Swimming', hard: true }, tennis: { name: 'Tennis', hard: true, legs: true },
  basketball: { name: 'Basketball', hard: true, legs: true }, boxing: { name: 'Boxing', hard: true }, golf: { name: 'Golf' }, hiking: { name: 'Hiking', legs: true },
};
export const EXP_EACH = 50, MINI_EXP = 200, BOSS_EXP = 500; // for someone with no workouts: what an activity earns, and how much of that opens a mini game and a boss fight
export const ANY_WEEK = 3; // activities that fill a week for someone with no workouts who picked no days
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
  fly: 'pec-fly db-fly inc-pushup close-pushup', pull2: 'close-pulldown chinup band-row superman', press2: 'machine-press db-press pike', glute: 'hip-thrust glute-bridge sl-bridge',
  tri2: 'cable-tri skull db-tri close-pushup', bi2: 'hammer cable-curl bar-curl band-curl', core3: 'leg-raise floor-crunch dead-bug',
  delt: 'lateral band-lateral', rear: 'face-pull rear-fly pull-apart', tri: 'pushdown db-tri close-pushup', bi: 'curl band-curl', core: 'crunch knee-raise dead-bug floor-crunch', core2: 'knee-raise dead-bug floor-crunch',
};
const COMPOUND = new Set(['squat', 'squat2', 'hinge', 'hinge2', 'lunge', 'chest', 'chest2', 'incline', 'row', 'row2', 'vpush', 'vpull', 'pull2', 'press2', 'glute']);
const DAY = { // most important first, because shorter sessions cut from the end
  fullA: 'squat chest row delt core bi', fullB: 'hinge vpush vpull lunge core2 tri', fullC: 'squat2 incline row2 ham rear core',
  upperA: 'chest row incline vpull delt tri', lowerA: 'squat hinge quad ham core calf', upperB: 'vpush vpull chest2 row2 rear bi', lowerB: 'hinge2 lunge ham quad core2 calf',
  push: 'chest vpush incline delt tri', pull: 'vpull row rear bi core', legs: 'squat hinge lunge ham calf core2',
};
const SPLIT = { 2: ['fullA', 'fullB'], 3: ['fullA', 'fullB', 'fullC'], 4: ['upperA', 'lowerA', 'upperB', 'lowerB'], 5: ['upperA', 'lowerA', 'push', 'pull', 'legs'], 6: ['push', 'pull', 'legs', 'push', 'pull', 'legs'] };
// One or two muscle groups a day. Each one borrows a workout id that trains the same area, so its colour, meals and warm-up fit.
// Listed by what matters most, so a short or crowded session still trains everything in its name.
const DAYPARTS = {
  3: { push: ['Chest and triceps', 'chest tri incline fly tri2 core'], pull: ['Back and biceps', 'vpull bi row pull2 bi2 rear'], legs: ['Legs and shoulders', 'squat vpush hinge delt ham calf'] },
  4: { push: ['Chest and triceps', 'chest tri incline fly tri2 core2'], pull: ['Back and biceps', 'vpull bi row pull2 bi2 rear'], legs: ['Legs', 'squat hinge lunge quad ham calf'], upperA: ['Shoulders and core', 'vpush core delt rear core2 press2'] },
  5: { push: ['Chest', 'chest incline fly chest2 core core2'], pull: ['Back', 'vpull row pull2 rear row2 core3'], legs: ['Legs', 'squat hinge lunge quad ham calf'], upperA: ['Shoulders', 'vpush delt rear press2 core2 core'], upperB: ['Arms and core', 'bi core tri bi2 tri2 core2'] },
  6: { lowerB: ['Glutes and hams', 'glute ham hinge2 lunge calf core'] },
};
DAYPARTS[6] = { ...DAYPARTS[5], ...DAYPARTS[6] };
const TRAINS = { // the slots that work each muscle group
  chest: 'chest chest2 incline fly', back: 'vpull row row2 pull2', shoulders: 'vpush press2 delt rear', arms: 'bi tri bi2 tri2', legs: 'squat squat2 lunge quad ham', glutes: 'glute hinge hinge2 lunge', core: 'core core2 core3',
};
// What a focus adds to a balanced workout: the first ones it doesn't have already.
const ADDS = { chest: 'chest incline fly', back: 'row vpull pull2', shoulders: 'vpush delt rear', arms: 'bi tri bi2 tri2', legs: 'squat lunge quad ham', glutes: 'hinge glute lunge', core: 'core core2 core3' };
const SUITS = { full: 'chest back shoulders arms legs glutes core', upper: 'chest back shoulders arms core', lower: 'legs glutes core', push: 'chest shoulders arms', pull: 'back arms core', legs: 'legs glutes core' };
// With a muscle group a day, a focus also gets a second go later in the week: [the workout it joins, what it adds].
const AGAIN = { chest: ['legs', 'upperA', 'upperB', 'chest2'], back: ['legs', 'upperA', 'upperB', 'row2'], shoulders: ['push', 'push', 'push', 'delt'], arms: ['legs', 'upperA', 'upperA', 'bi tri'], legs: ['pull', 'upperA', 'upperB', 'squat2'], glutes: ['pull', 'upperA', 'upperB', 'glute'], core: ['push legs', 'pull', 'legs', 'core2'] };
const HOME = { chest: 'push', back: 'pull', shoulders: 'upperA', arms: 'upperB', legs: 'lowerB', glutes: 'lowerB', core: 'upperB' }; // the day a six-day week repeats
// Everything to protect: ticked areas plus whatever the typed injuries mention.
export const sparing = a => [...new Set([...a.sore, ...(a.hurt || []).flatMap(h => matchInjury(h).areas)])];
const FILL = ['inc-pushup', 'glute-bridge', 'dead-bug', 'bw-calf', 'sl-bridge', 'superman', 'bw-squat', 'band-row', 'pull-apart', 'cable-row', 'pulldown', 'chest-press', 'leg-ext', 'cs-row'];
export const maxDays = a => a.level === 'fresh' ? 4 : 6;
const usesLegs = w => /^(lower|legs|full)/.test(w), usesUpper = w => /^(upper|full|push|pull)/.test(w);

export const kitOf = a => new Set(a.place === 'gym' ? [...Object.keys(KIT), 'gym'] : a.place === 'home' ? a.kit : []);

const safe = a => { const kit = kitOf(a), sore = sparing(a); return id => LIB[id].needs.every(k => kit.has(k)) && ![...LIB[id].avoid].some(t => sore.includes(t)); };
const same = s => s.replace(/^(chest|row|squat|hinge)2$/, '$1');
// slots: what the workout trains, most important first. first: the slots a focus puts ahead of the rest.
// seen: lifts the week already has, so a new workout reaches for different ones when it can.
// Nobody has time for more. People can still pick more when they build their own.
export const MOST_SETS = 4;
function exercises(slots, a, first = [], sort = first.length > 0, seen = new Set()) {
  const can = safe(a), fresh = a.level === 'fresh' || a.age < 18, used = new Set(), size = { 30: 4, 45: 5, 60: 6 }[a.mins]; let out = [];
  const rank = id => (LIB[id].unit === 'reps' ? 2 : fresh && LIB[id].adv ? 1 : 0) + (seen.has(id) ? .5 : 0);
  const main = fresh ? [8, 12] : { strong: [4, 6], build: [6, 10], lose: [6, 10], fit: [8, 12] }[a.goal];
  const lots = { fresh: [3, 2, 2], some: [3, 3, 2], exp: [4, 3, 3] }[a.level];
  const legSport = Object.entries(a.sportDays).filter(([s]) => a.sports.includes(s) && SPORTS[s]?.legs).reduce((n, [, d]) => n + d.length, 0);
  const take = slot => {
    const list = CHOICES[slot].split(' ').filter(id => can(id) && !used.has(id)).sort((x, y) => rank(x) - rank(y));
    if (list.length) { used.add(list[0]); out.push({ slot, list }); }
  };
  if (sort) {
    // Room is always left for two other lifts, so nothing else is dropped altogether.
    for (const s of first) if (out.length < size - 2) take(s);
    const kept = new Set(out.map(x => x.slot)); for (const s of slots) if (!kept.has(s)) take(s);
    out = out.slice(0, size); const at = x => kept.has(x.slot) ? (COMPOUND.has(x.slot) ? 0 : 2) : COMPOUND.has(x.slot) ? 1 : x.slot.startsWith('core') ? 4 : 3; out.sort((x, y) => at(x) - at(y));
  } else slots.forEach(take);
  let extra = 2; const lifts = [];
  for (const { slot, list } of out) {
    const id = list[0], big = COMPOUND.has(slot), lead = big && lifts.length < 2;
    let sets = lead ? lots[0] : big ? lots[1] : lots[2];
    if (['quad', 'ham', 'calf'].includes(slot) && legSport >= 2) sets = Math.max(2, sets - 1);
    if (extra && first.includes(slot) && sets < MOST_SETS) { sets++; extra--; } // a lift already at the most passes it on to the next one
    const [lo, hi] = LIB[id].unit === 'reps' ? [8, 15] : lead ? main : big ? [8, 12] : [10, 15];
    lifts.push({ id, sets, lo, hi, main: lead, compound: big, swaps: list.slice(1, 4) });
  }
  // Little equipment plus an injury can leave a short list, so top it up with moves that suit almost anyone.
  for (const id of FILL) if (lifts.length < 4 && !used.has(id) && can(id)) { used.add(id); lifts.push({ id, sets: lots[1], lo: 8, hi: 15, main: false, compound: false, swaps: [] }); }
  const chosen = lifts.slice(0, size), ids = new Set(chosen.map(e => e.id));
  return chosen.map(e => ({ ...e, swaps: e.swaps.filter(s => !ids.has(s)) }));
}

// One more workout for a week that already exists. Someone who built their own week has fewer answers, so the rest are filled in.
const PLAIN = { level: 'some', goal: 'fit', place: 'gym', kit: [], mins: 60, age: 30, sore: [], hurt: [], sports: [], sportDays: {}, focus: [] };
export const oneWorkout = (slots, me, seen) => exercises(slots.split(' '), { ...PLAIN, ...Object.fromEntries(Object.entries(me || {}).filter(([, v]) => v !== null && v !== undefined)) }, [], false, seen);

// A muscle group a day needs three days or more, and enough different lifts for each one to fill a session.
export function partsFit(a) {
  const can = safe(a), n = a.days.length; if (n < 3) return false;
  return Object.values(DAYPARTS[Math.min(n, 6)]).every(([, s]) => { const used = new Set(); for (const x of s.split(' ')) { const id = CHOICES[x].split(' ').find(i => can(i) && !used.has(i)); if (id) used.add(id); } return used.size >= 4; });
}
const byParts = a => a.split === 'parts' && partsFit(a);
const has = (m, s) => TRAINS[m].split(' ').includes(s);
// Which slots a workout trains, and which of them a focus puts first.
function slotsFor(w, a) {
  if (byParts(a)) {
    const n = a.days.length, slots = DAYPARTS[n][w][1].split(' '), first = [];
    for (const m of a.focus) {
      const again = AGAIN[m], add = again[Math.min(n, 5) - 3].split(' ').includes(w) ? again[3].split(' ') : [];
      const own = slots.filter(s => has(m, s)); first.push(...(own.length >= 2 ? own.slice(0, 3) : []), ...add);
    }
    // A day that is all one muscle already has it first.
    return [slots, [...new Set(first)]];
  }
  const slots = DAY[w].split(' '), kind = w.replace(/[A-C]$/, ''), lists = a.focus.filter(m => SUITS[kind].split(' ').includes(m)).map(m => {
    const got = slots.map(same), extra = ADDS[m].split(' ').filter(s => !got.includes(s) && !(kind === 'push' && s.startsWith('bi')) && !(kind === 'pull' && s.startsWith('tri'))).slice(0, 1);
    return [...slots.filter(s => has(m, s)), ...extra];
  });
  // Two focuses take turns, so a short session fits some of each.
  const first = []; for (let i = 0; i < 6; i++) for (const l of lists) if (l[i]) first.push(l[i]);
  return [slots, [...new Set(first)]];
}

// Push and pull days need a cable, bar or bands and healthy shoulders to be worth a session of their own.
function splitFor(a) {
  const n = a.days.length, can = safe(a), ok = slot => CHOICES[slot].split(' ').some(can);
  if (byParts(a)) { const l = Object.keys(DAYPARTS[Math.min(n, 5)]); return n < 6 ? l : [...l, HOME[a.focus[0]] || 'lowerB']; }
  if (n < 5 || ['vpull', 'row', 'rear', 'bi', 'chest', 'vpush', 'delt', 'tri'].every(ok)) return SPLIT[n];
  return ['upperA', 'lowerA', 'upperB', 'lowerB', ...(n === 5 ? ['fullA'] : ['upperA', 'lowerA'])];
}
const orders = l => l.length < 2 ? [l] : l.flatMap((x, i) => orders([...l.slice(0, i), ...l.slice(i + 1)]).map(r => [x, ...r]));
function layout(a) { // put workouts on the chosen days, keeping leg work off the day before a leg-heavy sport
  const days = [...a.days].sort((x, y) => (x + 6) % 7 - (y + 6) % 7), split = splitFor(a), parts = byParts(a);
  const sport = new Set(a.sports.filter(s => SPORTS[s].legs).flatMap(s => a.sportDays[s] || []));
  let best, low = Infinity;
  for (const o of orders(split)) {
    const at = Object.fromEntries(o.map((w, i) => [days[i], w])); let c = 0;
    o.forEach((w, i) => {
      const next = at[(days[i] + 1) % 7];
      if (usesLegs(w)) { if (sport.has((days[i] + 1) % 7)) c += 10; if (sport.has(days[i])) c += 6; if (next && usesLegs(next)) c += 5; }
      if (parts ? next === w : next && usesUpper(w) && usesUpper(next) && !(/^pu/.test(w) && /^pu/.test(next) && w !== next)) c += 4;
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
  const week = layout(a), ex = {}, parts = byParts(a);
  for (const w of splitFor(a)) ex[w] ||= exercises(slotsFor(w, a)[0], a, slotsFor(w, a)[1], parts || undefined);
  return { ex, week, ...(parts && { names: Object.fromEntries(Object.keys(ex).map(w => [w, DAYPARTS[a.days.length][w][0]])) }) };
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
  if (a.mode === 'moves') return ['No workouts to follow. Just tick off what you do.', Object.values(a.sportDays).some(d => d.length) ? 'Do everything you planned for the week to level up.' : `Do any ${a.times || ANY_WEEK} activit${a.times === 1 ? 'y' : 'ies'} in a week, on any days, to level up.`, Object.values(a.sportDays).some(d => d.length) ? 'Meals follow your week, with more food on harder days.' : 'Your menu is set for the week. Tick something off and you get a training snack to add.', `Every activity is ${EXP_EACH} EXP. Each ${MINI_EXP} opens a mini game, and each ${BOSS_EXP} opens a boss fight and a chest.`, food];
  if (a.mode === 'own') {
    const areas = sparing(a), hit = [...new Set(Object.values(plan.ex).flat().map(e => e.id))].filter(id => [...LIB[id].avoid].some(t => areas.includes(t))), doc = (a.hurt || []).filter(h => matchInjury(h).doctor);
    if (n < 2) r.push('The boss only turns up for weeks with 2 or more days planned.');
    r.push(`${n} training day${n > 1 ? 's' : ''} a week, set up your way.`, 'Hit the top of your reps on every set and the weight goes up next time.', 'Every workout starts with a warm-up to match.');
    if (hit.length) r.push(`These load your ${listOf(areas)}: ${hit.map(id => LIB[id].name.toLowerCase()).join(', ')}. Go light, or go back and swap them.`);
    if (doc.length) r.push(`You mentioned ${doc.join(', ')}. Check with a doctor or physio before you start.`);
    return [...r, food];
  }
  const parts = byParts(a), able = safe(a), works = m => TRAINS[m].split(' ').some(s => CHOICES[s].split(' ').some(able)), on = a.focus.filter(works), off = a.focus.filter(m => !works(m)), say = l => l.map(m => FOCUS[m].toLowerCase()).join(' and ');
  r.push(parts ? `${n} days a week, with ${n < 5 ? 'one or two muscle groups' : 'its own muscle group'} each day.` : n <= 3 ? `${n} days a week, so every session trains your whole body.` : n === 4 ? '4 days a week, split into upper and lower body.' : `${n} days a week, split so each muscle rests before it works again.`);
  if (a.split === 'parts' && !parts) r.push(n < 3 ? 'A muscle group each day needs at least 3 days, so this week is balanced instead.' : 'A muscle group each day needs more equipment or fewer sore spots, so this week is balanced instead.');
  if (on.length) r.push(`Extra work for your ${say(on)}: more sets, and earlier in the session while you are fresh. The rest of your body still gets trained.`);
  if (off.length) r.push(`No safe ${say(off)} lifts fit your equipment and sore spots, so that focus is left out.`);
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
    goal: pick(o?.goal, GOALS, null), mode: pick(o?.mode, MODES, 'full'), split: pick(o?.split, SPLITS, 'mix'), focus: many(o?.focus, FOCUS).slice(0, FOCUS_MAX), level: pick(o?.level, LEVELS, null), place: pick(o?.place, PLACES, null), kit: many(o?.kit, KIT), sore: many(o?.sore, SORE), hurt: Array.isArray(o?.hurt) ? [...new Set(o.hurt.map(h => cleanText(h, 40)).filter(Boolean))].slice(0, 8) : [],
    days: o?.mode === 'moves' ? [] : dayList(o?.days), mins: [30, 45, 60].includes(o?.mins) ? o.mins : 60, ...(o?.mode === 'moves' && Number.isInteger(num(o?.times, 1, 7)) && { times: o.times }), sports, sportDays: Object.fromEntries(sports.map(s => [s, dayList(o?.sportDays?.[s])])) };
}
