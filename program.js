// The original program, still used by logs made before plans were personal. Edit here to change exercises, sets or rep ranges.
// unit: kg | hand (kg per dumbbell) | stack (machine number) | body (added kg, minus = assistance)
const ex = (id, name, sets, lo, hi, step, o = {}) => ({ id, name, sets, lo, hi, step, unit: 'kg', ...o });

const ORIGINAL = {
  upperA: { name: 'Upper A', ex: [
    ex('bench', 'Bench press', 4, 6, 8, 2.5, { main: true, compound: true, bar: 20, advanceSets: 3 }),
    ex('cs-row', 'Chest-supported row', 4, 8, 10, 2.5, { main: true, compound: true, unit: 'hand' }),
    ex('incline-db', 'Incline dumbbell press', 3, 8, 12, 2.5, { compound: true, unit: 'hand' }),
    ex('pulldown', 'Lat pulldown', 3, 8, 12, 2.5, { compound: true }),
    ex('lateral', 'Lateral raise', 4, 12, 15, 2.5, { unit: 'hand' }),
    ex('pushdown', 'Triceps pushdown', 2, 10, 15, 15, { unit: 'stack' }),
  ] },
  lowerA: { name: 'Lower A', ex: [
    ex('squat', 'Squat', 3, 6, 8, 2.5, { main: true, compound: true, bar: 20 }),
    ex('rdl', 'Romanian deadlift', 3, 8, 10, 2.5, { main: true, compound: true, bar: 20 }),
    ex('leg-press', 'Leg press', 3, 10, 12, 10, { compound: true }),
    ex('leg-curl', 'Lying leg curl', 3, 10, 15, 5),
    ex('calf', 'Calf raise', 3, 10, 15, 5),
    ex('crunch', 'Cable crunch', 3, 10, 15, 5),
  ] },
  upperB: { name: 'Upper B', ex: [
    ex('ohp', 'Overhead press', 4, 6, 8, 2.5, { main: true, compound: true, bar: 20 }),
    ex('pullup', 'Pull-up or assisted pull-up', 4, 6, 10, 2.5, { main: true, compound: true, unit: 'body' }),
    ex('chest-press', 'Machine chest press', 3, 8, 12, 5, { compound: true, swaps: [
      { id: 'decline', name: 'Decline press', step: 2.5 },
      { id: 'dips', name: 'Weighted dips', step: 2.5, unit: 'body' },
    ] }),
    ex('cable-row', 'Seated cable row', 3, 8, 12, 5, { compound: true }),
    ex('face-pull', 'Face pull', 3, 12, 15, 2.5),
    ex('curl', 'Dumbbell curl', 3, 10, 15, 2.5, { unit: 'hand' }),
  ] },
  lowerB: { name: 'Lower B', ex: [
    ex('trap-bar', 'Trap bar deadlift', 3, 5, 6, 5, { main: true, compound: true }),
    ex('split-squat', 'Bulgarian split squat', 3, 8, 10, 2.5, { main: true, compound: true, unit: 'hand', each: true }),
    ex('leg-ext', 'Leg extension', 3, 12, 15, 5),
    ex('leg-curl', 'Lying leg curl', 3, 10, 15, 5),
    ex('knee-raise', 'Hanging knee raise', 3, 10, 15, 2.5, { unit: 'body' }),
  ] },
};

// Index 0 = Sunday
const ORIGINAL_WEEK = ['rest', 'upperA', 'lowerA', 'rest', 'upperB', 'lowerB', 'rest'];
export const REST_LONG = 150;  // first two lifts, seconds
export const REST_SHORT = 75;  // everything else

/* ---------- exercise library ---------- */
// needs: equipment, all required. avoid: k knees, b lower back, s shoulders. adv: not a first choice for beginners.
// unit 'reps' = bodyweight or bands: progress by reps, no weight to enter.
const lib = {};
const add = (id, name, unit, step, needs, avoid = '', o = {}) => { lib[id] = { id, name, unit, step, needs: needs.split(' ').filter(Boolean), avoid, ...o }; };
add('bench', 'Bench press', 'kg', 2.5, 'barbell rack bench', 's', { bar: 20, adv: true });
add('db-bench', 'Dumbbell bench press', 'hand', 2, 'dumbbells bench', 's');
add('chest-press', 'Machine chest press', 'kg', 5, 'machines');
add('decline', 'Decline press', 'kg', 2.5, 'gym', 's', { adv: true });
add('dips', 'Weighted dips', 'body', 2.5, 'gym', 's', { adv: true });
add('incline-db', 'Incline dumbbell press', 'hand', 2.5, 'dumbbells bench', 's');
add('pushup', 'Push-up', 'reps', 1, '', 's');
add('inc-pushup', 'Hands-raised push-up', 'reps', 1, '');
add('close-pushup', 'Close-grip push-up', 'reps', 1, '', 's');
add('cs-row', 'Chest-supported row', 'hand', 2.5, 'dumbbells bench');
add('cable-row', 'Seated cable row', 'kg', 5, 'machines');
add('db-row', 'Dumbbell row', 'hand', 2, 'dumbbells', 'b', { each: true });
add('band-row', 'Band row', 'reps', 1, 'bands');
add('superman', 'Superman', 'reps', 1, '', 'b');
add('ohp', 'Overhead press', 'kg', 2.5, 'barbell rack', 's', { bar: 20, adv: true });
add('db-press', 'Dumbbell shoulder press', 'hand', 2, 'dumbbells', 's');
add('pike', 'Pike push-up', 'reps', 1, '', 's');
add('pullup', 'Pull-up or assisted pull-up', 'body', 2.5, 'pullbar', 's', { adv: true });
add('pulldown', 'Lat pulldown', 'kg', 2.5, 'machines');
add('band-pulldown', 'Band pulldown', 'reps', 1, 'bands');
add('squat', 'Squat', 'kg', 2.5, 'barbell rack', 'kb', { bar: 20, adv: true });
add('goblet', 'Goblet squat', 'kg', 2, 'dumbbells', 'k');
add('leg-press', 'Leg press', 'kg', 10, 'machines', 'k');
add('bw-squat', 'Bodyweight squat', 'reps', 1, '', 'k');
add('hip-thrust', 'Hip thrust', 'kg', 5, 'barbell bench', '', { bar: 20, adv: true });
add('glute-bridge', 'Glute bridge', 'reps', 1, '');
add('sl-bridge', 'Single-leg glute bridge', 'reps', 1, '', '', { each: true });
add('rdl', 'Romanian deadlift', 'kg', 2.5, 'barbell', 'b', { bar: 20, adv: true });
add('db-rdl', 'Dumbbell Romanian deadlift', 'hand', 2, 'dumbbells', 'b');
add('trap-bar', 'Trap bar deadlift', 'kg', 5, 'gym', 'b', { adv: true });
add('split-squat', 'Bulgarian split squat', 'hand', 2.5, 'dumbbells bench', 'k', { each: true, adv: true });
add('lunge', 'Dumbbell lunge', 'hand', 2, 'dumbbells', 'k', { each: true });
add('bw-lunge', 'Bodyweight lunge', 'reps', 1, '', 'k', { each: true });
add('step-up', 'Step-up', 'reps', 1, '', 'k', { each: true });
add('leg-ext', 'Leg extension', 'kg', 5, 'machines', 'k');
add('leg-curl', 'Lying leg curl', 'kg', 5, 'machines');
add('calf', 'Calf raise', 'kg', 5, 'machines');
add('db-calf', 'Dumbbell calf raise', 'hand', 2, 'dumbbells');
add('bw-calf', 'Single-leg calf raise', 'reps', 1, '', '', { each: true });
add('lateral', 'Lateral raise', 'hand', 1, 'dumbbells', 's');
add('band-lateral', 'Band lateral raise', 'reps', 1, 'bands', 's');
add('pushdown', 'Triceps pushdown', 'stack', 5, 'machines');
add('db-tri', 'Overhead triceps extension', 'kg', 2, 'dumbbells', 's');
add('curl', 'Dumbbell curl', 'hand', 1, 'dumbbells');
add('band-curl', 'Band curl', 'reps', 1, 'bands');
add('face-pull', 'Face pull', 'kg', 2.5, 'machines');
add('rear-fly', 'Rear delt fly', 'hand', 1, 'dumbbells', 'b');
add('pull-apart', 'Band pull-apart', 'reps', 1, 'bands');
add('crunch', 'Cable crunch', 'kg', 5, 'machines', 'b');
add('knee-raise', 'Hanging knee raise', 'body', 2.5, 'pullbar', 's');
add('dead-bug', 'Dead bug', 'reps', 1, '', '', { each: true });
add('floor-crunch', 'Crunch', 'reps', 1, '', 'b');
// Only offered when changing an exercise mid-session. like: whose picture to use.
add('seated-curl', 'Seated leg curl', 'kg', 5, 'machines', '', { like: 'leg-ext' });
add('db-leg-curl', 'Dumbbell leg curl', 'kg', 2, 'dumbbells bench', '', { like: 'leg-curl' });
add('slide-curl', 'Sliding leg curl', 'reps', 1, '', '', { like: 'glute-bridge' });
add('nordic', 'Nordic curl', 'reps', 1, '', 'k', { lo: 3, hi: 8 });
add('front-squat', 'Front squat', 'kg', 2.5, 'barbell rack', 'kb', { bar: 20, like: 'squat' });
add('smith-squat', 'Smith machine squat', 'kg', 2.5, 'gym', 'k', { like: 'squat' });
add('hack-squat', 'Hack squat', 'kg', 5, 'gym', 'k', { like: 'leg-press' });
add('deadlift', 'Barbell deadlift', 'kg', 5, 'barbell', 'b', { bar: 20, like: 'trap-bar' });
add('sl-rdl', 'Single-leg dumbbell deadlift', 'hand', 2, 'dumbbells', 'b', { each: true, like: 'db-rdl' });
add('seated-calf', 'Seated calf raise', 'kg', 5, 'machines', '', { like: 'calf' });
add('incline-bar', 'Incline barbell press', 'kg', 2.5, 'barbell rack bench', 's', { bar: 20 });
add('pec-fly', 'Chest fly machine', 'kg', 5, 'machines', 's');
add('db-fly', 'Dumbbell fly', 'hand', 1, 'dumbbells bench', 's', { like: 'db-bench' });
add('bar-row', 'Barbell row', 'kg', 2.5, 'barbell', 'b', { bar: 20 });
add('machine-row', 'Machine row', 'kg', 5, 'machines', '', { like: 'cable-row' });
add('chinup', 'Chin-up or assisted chin-up', 'body', 2.5, 'pullbar', 's', { like: 'pullup' });
add('close-pulldown', 'Close-grip pulldown', 'kg', 2.5, 'machines', '', { like: 'pulldown' });
add('machine-press', 'Machine shoulder press', 'kg', 5, 'machines', 's', { like: 'ohp' });
add('cable-lateral', 'Cable or machine lateral raise', 'kg', 2.5, 'machines', 's', { like: 'lateral' });
add('rev-fly', 'Reverse fly machine', 'kg', 5, 'machines', '', { like: 'face-pull' });
add('cable-tri', 'Overhead cable extension', 'kg', 2.5, 'machines', 's', { like: 'db-tri' });
add('skull', 'Lying triceps extension', 'hand', 1, 'dumbbells bench', '', { like: 'db-bench' });
add('hammer', 'Hammer curl', 'hand', 1, 'dumbbells', '', { like: 'curl' });
add('bar-curl', 'Barbell curl', 'kg', 2.5, 'barbell', '');
add('cable-curl', 'Cable curl', 'kg', 2.5, 'machines', '', { like: 'curl' });
add('feet-pushup', 'Feet-raised push-up', 'reps', 1, '', 's', { like: 'pushup' });
add('leg-raise', 'Lying leg raise', 'reps', 1, '', 'b', { like: 'dead-bug' });
// Plate-loaded machines where each arm or leg moves its own side. side: the weight is the plates on one side.
add('iso-press', 'Iso-lateral chest press', 'hand', 2.5, 'gym', '', { side: true, like: 'chest-press' });
add('iso-incline', 'Iso-lateral incline press', 'hand', 2.5, 'gym', 's', { side: true, like: 'chest-press' });
add('iso-decline', 'Iso-lateral decline press', 'hand', 2.5, 'gym', '', { side: true, like: 'chest-press' });
add('iso-row', 'Iso-lateral row', 'hand', 2.5, 'gym', '', { side: true, like: 'cable-row' });
add('iso-high-row', 'Iso-lateral high row', 'hand', 2.5, 'gym', '', { side: true, like: 'pulldown' });
add('iso-pulldown', 'Iso-lateral pulldown', 'hand', 2.5, 'gym', '', { side: true, like: 'pulldown' });
add('iso-shoulder', 'Iso-lateral shoulder press', 'hand', 2.5, 'gym', 's', { side: true, like: 'ohp' });
add('iso-leg-press', 'Iso-lateral leg press', 'hand', 5, 'gym', 'k', { side: true, like: 'leg-press' });
// More areas to protect: e elbows, w wrists and hands, n neck, h hips and hamstrings, a ankles and feet, c stomach and ribs.
for (const [area, ids] of Object.entries({
  e: 'bench decline dips close-pushup pike pullup pushdown db-tri curl band-curl', w: 'bench decline dips pushup inc-pushup close-pushup pike ohp db-press pullup knee-raise rdl db-rdl trap-bar curl db-tri',
  n: 'squat ohp db-press pike pullup superman lateral band-lateral crunch floor-crunch', h: 'squat leg-press hip-thrust rdl db-rdl trap-bar split-squat lunge bw-lunge step-up sl-bridge leg-curl knee-raise',
  a: 'squat trap-bar split-squat lunge bw-lunge step-up calf db-calf bw-calf', c: 'squat leg-press hip-thrust rdl trap-bar ohp dips pullup superman crunch knee-raise floor-crunch',
})) for (const id of ids.split(' ')) lib[id].avoid += area;
for (const [area, ids] of Object.entries({
  e: 'incline-bar chinup cable-tri skull hammer bar-curl cable-curl', w: 'feet-pushup front-squat deadlift sl-rdl incline-bar bar-row chinup machine-press skull hammer bar-curl iso-shoulder', n: 'front-squat smith-squat deadlift machine-press chinup cable-lateral iso-shoulder',
  h: 'seated-curl db-leg-curl slide-curl nordic front-squat smith-squat hack-squat deadlift sl-rdl leg-raise iso-leg-press', a: 'front-squat smith-squat hack-squat deadlift sl-rdl seated-calf', c: 'front-squat smith-squat hack-squat deadlift chinup machine-press leg-raise nordic iso-shoulder iso-leg-press',
})) for (const id of ids.split(' ')) lib[id].avoid += area;
export const LIB = lib;
export const pictureOf = id => lib[id]?.like || id;
// Exercises that train the same thing, closest first.
const MOVES = [
  'squat front-squat smith-squat hack-squat leg-press iso-leg-press goblet bw-squat', 'split-squat lunge bw-lunge step-up goblet leg-press', 'leg-ext hack-squat leg-press goblet step-up bw-squat',
  'rdl db-rdl sl-rdl deadlift trap-bar hip-thrust glute-bridge sl-bridge', 'leg-curl seated-curl db-leg-curl slide-curl nordic rdl db-rdl sl-bridge', 'calf seated-calf db-calf bw-calf',
  'bench db-bench chest-press iso-press incline-bar incline-db iso-incline decline iso-decline dips pec-fly db-fly feet-pushup pushup inc-pushup close-pushup', 'cs-row cable-row machine-row iso-row iso-high-row db-row bar-row band-row superman',
  'pullup chinup pulldown close-pulldown iso-pulldown iso-high-row band-pulldown', 'ohp db-press machine-press iso-shoulder pike', 'lateral cable-lateral band-lateral', 'face-pull rev-fly rear-fly pull-apart',
  'pushdown cable-tri db-tri skull close-pushup dips', 'curl hammer bar-curl cable-curl band-curl', 'crunch floor-crunch knee-raise leg-raise dead-bug',
].map(l => l.split(' '));
// The same lists by body part, for people picking their own exercises. An exercise shows once, under the first part it belongs to.
export const PARTS = Object.entries({ Legs: [0, 1, 2, 3, 4, 5], Chest: [6], Back: [7, 8], Shoulders: [9, 10, 11], Arms: [12, 13], Core: [14] })
  .reduce((out, [name, at]) => { const seen = new Set(Object.values(out).flat()); out[name] = [...new Set(at.flatMap(i => MOVES[i]))].filter(x => !seen.has(x)); return out; }, {});
const PULL = new Set([7, 8, 11, 13].flatMap(i => MOVES[i])), ISOLATED = new Set('leg-ext seated-curl leg-curl db-leg-curl slide-curl nordic pec-fly db-fly'.split(' '));
export const bigLift = id => (PARTS.Legs.includes(id) && !MOVES[5].includes(id) || PARTS.Chest.includes(id) || PARTS.Back.includes(id) || MOVES[9].includes(id)) && !ISOLATED.has(id);
// What a list of exercises mostly trains: lower, push, pull, upper or full.
export function focus(ids) {
  const l = ids.filter(id => !PARTS.Core.includes(id)), legs = l.filter(id => PARTS.Legs.includes(id)).length, pull = l.filter(id => PULL.has(id)).length;
  if (!l.length) return 'full';
  if (legs / l.length > 2 / 3) return 'lower';
  if (legs / l.length >= 1 / 3) return 'full';
  return !legs && pull === l.length ? 'pull' : !legs && !pull ? 'push' : 'upper';
}
export const similar = id => [...new Set(MOVES.filter(l => l.includes(id)).sort((a, b) => a.indexOf(id) - b.indexOf(id)).flat())].filter(x => x !== id);
export const NAMES = { upperA: 'Upper A', lowerA: 'Lower A', upperB: 'Upper B', lowerB: 'Lower B', fullA: 'Full Body A', fullB: 'Full Body B', fullC: 'Full Body C', push: 'Push', pull: 'Pull', legs: 'Legs' };

/* ---------- the program in use ---------- */
// An empty ex means no lifting: just activities and meals.
// A stored plan is { ex: { workoutId: [{ id, sets, lo, hi, main, compound, swaps: [id] }] }, week: [Sunday..Saturday] }.
// Workouts people build themselves use the ids above too, picked by what they train, so colours, meals and warm-ups fit. names holds what they called them.
export const PROGRAM = {}, WEEK = [];
export const fullEx = p => ({ bar: undefined, each: undefined, ...LIB[p.id], sets: p.sets, lo: p.lo, hi: p.hi, main: !!p.main, compound: !!p.compound, swaps: p.swaps?.length ? p.swaps.map(id => ({ bar: undefined, each: undefined, ...LIB[id] })) : undefined });
export function useProgram(p) {
  for (const k of Object.keys(PROGRAM)) delete PROGRAM[k];
  if (p) for (const [k, list] of Object.entries(p.ex)) PROGRAM[k] = { name: p.names?.[k] || NAMES[k], ex: list.map(fullEx) };
  else Object.assign(PROGRAM, ORIGINAL);
  WEEK.splice(0, 7, ...(p ? p.week : ORIGINAL_WEEK));
}
// The exercises a session was made of, even if the plan has changed since.
export const sessionEx = s => s.plan ? s.plan.map(fullEx) : ORIGINAL[s.workout]?.ex || PROGRAM[s.workout]?.ex || [];
const n = (v, a, b) => Number.isInteger(v) && v >= a && v <= b;
export const goodPlan = l => Array.isArray(l) && l.length > 0 && l.every(p => p && Object.hasOwn(LIB, p.id) && n(p.sets, 1, 10) && n(p.lo, 1, 50) && n(p.hi, p.lo, 50) && (!p.swaps || (Array.isArray(p.swaps) && p.swaps.every(i => Object.hasOwn(LIB, i)))));
export const goodProgram = p => !!p && !!p.ex && typeof p.ex === 'object' && Object.entries(p.ex).every(([k, l]) => Object.hasOwn(NAMES, k) && goodPlan(l)) && Array.isArray(p.week) && p.week.length === 7 && p.week.every(w => w === 'rest' || Object.hasOwn(p.ex, w));
useProgram(null);
