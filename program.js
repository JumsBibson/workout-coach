// The training program. Edit here to change exercises, sets or rep ranges.
// unit: kg | hand (kg per dumbbell) | stack (machine number) | body (added kg, minus = assistance)
const ex = (id, name, sets, lo, hi, step, o = {}) => ({ id, name, sets, lo, hi, step, unit: 'kg', ...o });

export const PROGRAM = {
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
    ex('leg-curl', 'Leg curl', 3, 10, 15, 5),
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
    ex('leg-curl', 'Leg curl', 3, 10, 15, 5),
    ex('knee-raise', 'Hanging knee raise', 3, 10, 15, 2.5, { unit: 'body' }),
  ] },
};

// Index 0 = Sunday
export const WEEK = ['rest', 'upperA', 'lowerA', 'rest', 'upperB', 'lowerB', 'rest'];
export const WEEK_NOTES = { 3: 'Rest or Pilates' };
export const REST_LONG = 150;  // first two lifts, seconds
export const REST_SHORT = 75;  // everything else
