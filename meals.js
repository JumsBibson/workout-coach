// Weekly meal plan. Reads the training calendar, sets each day's calories, picks meals that suit it,
// then sizes the portions. All weights are raw or dry unless the name says otherwise.
import { PROGRAM, WEEK } from './program.js';
import { parse, planFor, monday, addDays, activitiesOn } from './coach.js';
import { SPORTS, cleanText } from './plan.js';

// name, kcal and protein per 100 g, aisle, contains, [unit name, grams each]
const I = (name, kcal, prot, aisle, has = '', unit) => ({ name, kcal, prot, aisle, has: has.split(' ').filter(Boolean), unit });
const FOOD = {
  chicken: I('chicken breast', 106, 24, 'Meat and fish', 'meat'), turkey: I('turkey mince', 114, 23, 'Meat and fish', 'meat'),
  beef: I('lean beef mince (5%)', 124, 21, 'Meat and fish', 'meat redmeat'), steak: I('lean steak', 135, 22, 'Meat and fish', 'meat redmeat'),
  salmon: I('salmon fillet', 208, 20, 'Meat and fish', 'fish'), cod: I('cod fillet', 78, 18, 'Meat and fish', 'fish'),
  tuna: I('tinned tuna, drained', 109, 25, 'Cupboard', 'fish'), prawns: I('cooked prawns', 75, 16, 'Meat and fish', 'fish'),
  egg: I('eggs', 131, 12.5, 'Dairy and eggs', 'eggs animal', ['egg', 58]),
  yog: I('0% Greek yogurt', 57, 10, 'Dairy and eggs', 'dairy animal'), cottage: I('low-fat cottage cheese', 78, 11, 'Dairy and eggs', 'dairy animal'),
  feta: I('feta', 276, 16, 'Dairy and eggs', 'dairy animal'), cheddar: I('cheddar', 410, 25, 'Dairy and eggs', 'dairy animal'),
  milk: I('semi-skimmed milk', 47, 3.5, 'Dairy and eggs', 'dairy animal'), whey: I('whey protein powder', 390, 78, 'Cupboard', 'dairy animal'),
  pea: I('pea protein powder', 380, 78, 'Cupboard'), soymilk: I('soya milk', 37, 3.4, 'Dairy and eggs', 'soya'),
  tofu: I('firm tofu', 130, 14, 'Fruit and veg', 'soya'), edamame: I('frozen edamame', 125, 11, 'Frozen', 'soya'),
  lentils: I('cooked lentils', 105, 8, 'Cupboard'), chickpeas: I('tinned chickpeas, drained', 120, 7, 'Cupboard'), beans: I('tinned black beans, drained', 110, 7.5, 'Cupboard'),
  oats: I('oats', 370, 11, 'Cupboard', 'gluten'), rice: I('rice', 355, 7.5, 'Cupboard'), pasta: I('pasta', 355, 12.5, 'Cupboard', 'gluten'),
  noodles: I('rice noodles', 360, 7, 'Cupboard'), quinoa: I('quinoa', 368, 14, 'Cupboard'),
  potato: I('potatoes', 77, 2, 'Fruit and veg'), sweet: I('sweet potato', 86, 1.6, 'Fruit and veg'),
  bagel: I('bagels', 270, 10.5, 'Bakery', 'gluten', ['bagel', 85]), wrap: I('wholemeal wraps', 298, 8.5, 'Bakery', 'gluten', ['wrap', 62]), bread: I('wholemeal bread', 235, 10, 'Bakery', 'gluten', ['slice', 44]),
  cakes: I('rice cakes', 385, 8, 'Cupboard', '', ['rice cake', 9]), banana: I('bananas', 89, 1.1, 'Fruit and veg', '', ['banana', 110]), apple: I('apples', 52, .3, 'Fruit and veg', '', ['apple', 150]),
  berries: I('frozen berries', 45, 1, 'Frozen'), spinach: I('spinach', 23, 2.8, 'Fruit and veg'), broccoli: I('broccoli', 34, 3, 'Fruit and veg'), peppers: I('peppers', 28, 1, 'Fruit and veg'),
  veg: I('frozen mixed veg', 45, 2.6, 'Frozen'), salad: I('mixed salad', 18, 1.2, 'Fruit and veg'), tomatoes: I('tinned tomatoes', 22, 1.1, 'Cupboard'), onion: I('onions', 38, 1, 'Fruit and veg'),
  avocado: I('avocado', 170, 2, 'Fruit and veg'), oil: I('olive oil', 884, 0, 'Cupboard'), pb: I('peanut butter', 610, 26, 'Cupboard', 'nuts'), almonds: I('almonds', 610, 21, 'Cupboard', 'nuts'),
};
// p = protein items (sized to hit protein), c = carbs (sized to hit calories), f = fixed.
// fit: h = big carbs for leg days, m = balanced for upper days, l = lighter for rest days.
const M = (id, slot, fit, name, mins, p, c, f, how) => ({ id, slot, fit, name, mins, items: [...Object.entries(p).map(([k, g]) => [k, g, 'p']), ...Object.entries(c).map(([k, g]) => [k, g, 'c']), ...Object.entries(f).map(([k, g]) => [k, g, 'f'])], how });
export const MEALS = [
  M('oats', 'breakfast', 'h', 'Protein oats with banana', 5, { whey: 30 }, { oats: 65, banana: 110 }, { milk: 200 }, 'Cook the oats in the milk, take off the heat, stir in the powder and top with banana.'),
  M('bagel', 'breakfast', 'h', 'Egg and spinach bagel', 10, { egg: 174 }, { bagel: 85 }, { spinach: 50, oil: 5 }, 'Scramble the eggs, wilt in the spinach and pile onto the toasted bagel.'),
  M('yogbowl', 'breakfast', 'l', 'Greek yogurt and berry bowl', 3, { yog: 280 }, { oats: 40 }, { berries: 120, almonds: 12 }, 'Layer everything in a bowl.'),
  M('omelette', 'breakfast', 'l', 'Pepper and spinach omelette', 10, { egg: 174, cottage: 100 }, { potato: 150 }, { peppers: 80, spinach: 40, oil: 5 }, 'Fry the diced potato and peppers, pour over the eggs and finish with cottage cheese.'),
  M('eggtoast', 'breakfast', 'm', 'Eggs on toast with yogurt', 8, { egg: 116, yog: 150 }, { bread: 88 }, { berries: 80 }, 'Poach or boil the eggs. Have the yogurt and berries on the side.'),
  M('soyoats', 'breakfast', 'h', 'Pea protein oats with berries', 5, { pea: 32 }, { oats: 70 }, { soymilk: 220, berries: 80 }, 'Cook the oats in the soya milk, then stir in the powder and berries.'),
  M('tofuscram', 'breakfast', 'm', 'Tofu scramble and potatoes', 12, { tofu: 220 }, { potato: 220 }, { peppers: 80, spinach: 40, oil: 5 }, 'Fry the diced potato, crumble in the tofu with paprika and turmeric, then add the veg.'),
  M('smoothie', 'breakfast', 'l', 'Berry protein smoothie', 3, { pea: 38 }, { banana: 110, cakes: 18 }, { berries: 150, spinach: 30 }, 'Blend with cold water. Have the rice cakes on the side.'),

  M('chickrice', 'lunch', 'h', 'Chicken burrito bowl', 25, { chicken: 160 }, { rice: 65 }, { beans: 80, peppers: 100, salad: 60, oil: 5 }, 'Fry the chicken with cumin and paprika. Serve over the rice and beans. Makes good leftovers.'),
  M('tunapasta', 'lunch', 'h', 'Tuna and tomato pasta', 15, { tuna: 130 }, { pasta: 70 }, { tomatoes: 150, spinach: 50, oil: 5 }, 'Simmer the tomatoes, stir in the tuna and spinach, toss with the pasta.'),
  M('chickwrap', 'lunch', 'm', 'Chicken salad wraps', 10, { chicken: 150 }, { wrap: 124 }, { salad: 80, yog: 40, avocado: 30 }, 'Slice cooked chicken into the wraps with the salad, avocado and yogurt.'),
  M('jacket', 'lunch', 'm', 'Jacket potato with cottage cheese', 10, { cottage: 250 }, { potato: 300 }, { salad: 100, beans: 80 }, 'Microwave the potato for 8-10 minutes, then fill it.'),
  M('chicksalad', 'lunch', 'l', 'Chicken, feta and lentil salad', 10, { chicken: 150 }, { lentils: 130 }, { feta: 25, salad: 120, peppers: 80, oil: 5 }, 'Toss everything with lemon juice.'),
  M('eggsalad', 'lunch', 'l', 'Egg and potato salad', 20, { egg: 174, cottage: 120 }, { potato: 220 }, { salad: 120, oil: 5 }, 'Boil the potatoes and eggs together, cool, then mix with the salad.'),
  M('prawnnood', 'lunch', 'm', 'Prawn noodle salad', 12, { prawns: 200 }, { noodles: 60 }, { peppers: 80, salad: 80, oil: 5 }, 'Soak the noodles, rinse cold, toss with prawns, veg, lime and chilli.'),
  M('tofurice', 'lunch', 'h', 'Crispy tofu rice bowl', 20, { tofu: 230 }, { rice: 60 }, { edamame: 80, broccoli: 100, oil: 5 }, 'Fry the tofu until crisp and serve over rice with the greens.'),
  M('chickpeabowl', 'lunch', 'm', 'Chickpea quinoa bowl', 20, { chickpeas: 180 }, { quinoa: 50 }, { peppers: 100, spinach: 50, salad: 60, oil: 5 }, 'Roast the chickpeas with paprika and serve over the quinoa and veg.'),
  M('lentilsoup', 'lunch', 'l', 'Lentil and tomato soup', 20, { lentils: 280 }, { potato: 150 }, { tomatoes: 200, onion: 60, spinach: 50, oil: 5 }, 'Simmer everything with cumin until the potato is soft, then blend if you like.'),

  M('spagbol', 'dinner', 'h', 'Beef bolognese', 30, { beef: 160 }, { pasta: 80 }, { tomatoes: 200, onion: 60, spinach: 50, oil: 5 }, 'Brown the mince and onion, simmer with the tomatoes for 20 minutes, serve over pasta.'),
  M('chickcurry', 'dinner', 'h', 'Chicken curry and rice', 30, { chicken: 170 }, { rice: 75 }, { tomatoes: 200, onion: 60, spinach: 80, yog: 50, oil: 8 }, 'Fry the onion and curry powder, add chicken and tomatoes, simmer, then stir in the spinach and yogurt.'),
  M('turkeychili', 'dinner', 'h', 'Turkey chilli and rice', 30, { turkey: 160 }, { rice: 70 }, { beans: 100, tomatoes: 200, peppers: 80, oil: 5 }, 'Brown the mince with chilli powder and cumin, add the rest and simmer for 20 minutes.'),
  M('salmonpot', 'dinner', 'm', 'Salmon, potatoes and broccoli', 25, { salmon: 140 }, { potato: 280 }, { broccoli: 150 }, 'Roast the potatoes for 15 minutes, add the salmon for 12 more, steam the broccoli.'),
  M('steakwedge', 'dinner', 'm', 'Steak and sweet potato wedges', 30, { steak: 170 }, { sweet: 280 }, { salad: 100, broccoli: 100, oil: 8 }, 'Roast the wedges for 25 minutes. Fry the steak 2-3 minutes a side and rest it.'),
  M('stirfry', 'dinner', 'm', 'Chicken stir-fry noodles', 15, { chicken: 170 }, { noodles: 65 }, { veg: 200, oil: 8 }, 'Stir-fry the chicken, add the veg, garlic and ginger, then toss in the soaked noodles.'),
  M('codtray', 'dinner', 'l', 'Baked cod traybake', 30, { cod: 220 }, { potato: 200 }, { peppers: 120, onion: 60, tomatoes: 100, oil: 10 }, 'Roast the potatoes and veg for 20 minutes, add the cod for 12 more.'),
  M('turkeystew', 'dinner', 'l', 'Turkey and lentil stew', 30, { turkey: 150 }, { lentils: 120 }, { tomatoes: 200, veg: 150, oil: 5 }, 'Brown the mince, add everything else and simmer for 20 minutes.'),
  M('frittata', 'dinner', 'l', 'Veg and cheddar frittata', 25, { egg: 232 }, { potato: 180 }, { cheddar: 25, peppers: 100, spinach: 60, oil: 5 }, 'Fry the potato and peppers, pour over the eggs and cheese, finish under the grill.'),
  M('pastabake', 'dinner', 'h', 'Lentil bolognese', 25, { lentils: 260 }, { pasta: 70 }, { tomatoes: 200, onion: 60, spinach: 50, oil: 5 }, 'Simmer the lentils in the tomatoes and onion, serve over pasta.'),
  M('dal', 'dinner', 'h', 'Lentil dal and rice', 25, { lentils: 280 }, { rice: 65 }, { tomatoes: 150, spinach: 80, onion: 60, oil: 8 }, 'Fry the onion and spices, add the lentils and tomatoes, simmer, then stir in the spinach.'),
  M('tofustir', 'dinner', 'm', 'Tofu and broccoli noodles', 15, { tofu: 240 }, { noodles: 60 }, { broccoli: 150, peppers: 80, oil: 6 }, 'Fry the tofu until golden, add the veg with garlic and ginger, toss in the noodles.'),
  M('beanchili', 'dinner', 'l', 'Smoky bean chilli', 25, { beans: 260 }, { sweet: 180 }, { tomatoes: 200, peppers: 100, onion: 60, oil: 5 }, 'Simmer it all with smoked paprika and cumin until the sweet potato is soft.'),

  M('shakeban', 'snack', 'h', 'Protein shake and banana', 2, { whey: 32 }, { banana: 110, cakes: 18 }, {}, 'Good within a couple of hours of training.'),
  M('yogsnack', 'snack', 'm', 'Yogurt, berries and rice cakes', 3, { yog: 220 }, { cakes: 27 }, { berries: 80 }, 'Crumble the rice cakes on top for crunch.'),
  M('cottapple', 'snack', 'l', 'Cottage cheese and apple', 3, { cottage: 200 }, { apple: 150 }, {}, 'Add cinnamon if you like it.'),
  M('pbshake', 'snack', 'l', 'Shake with apple and peanut butter', 3, { whey: 30 }, { apple: 150 }, { pb: 15 }, 'Slice the apple and dip it.'),
  M('peaban', 'snack', 'h', 'Pea protein shake and banana', 2, { pea: 34 }, { banana: 110, cakes: 18 }, {}, 'Good within a couple of hours of training.'),
  M('edasnack', 'snack', 'l', 'Edamame and an apple', 4, { edamame: 170 }, { apple: 150 }, {}, 'Microwave the edamame and add chilli flakes and salt.'),
];

export const SLOTS = { breakfast: 'Breakfast', lunch: 'Lunch', snack: 'Snack', dinner: 'Dinner' };
export const DIETS = { any: 'I eat everything', fish: 'Pescatarian', veggie: 'Vegetarian', vegan: 'Vegan' };
export const AVOID = { dairy: 'Dairy', gluten: 'Gluten', nuts: 'Nuts', eggs: 'Eggs', fish: 'Fish', soya: 'Soya', redmeat: 'Red meat' };
const BANNED = { any: [], fish: ['meat'], veggie: ['meat', 'fish'], vegan: ['meat', 'fish', 'animal'] };

export function cleanFood(o) {
  const f = o && typeof o === 'object' ? o : {}, num = (v, a, b) => typeof v === 'number' && v >= a && v <= b;
  return {
    kcal: num(f.kcal, 1200, 6000) ? f.kcal : null, protein: num(f.protein, 40, 400) ? f.protein : null,
    diet: Object.hasOwn(DIETS, f.diet) ? f.diet : 'any', avoid: Array.isArray(f.avoid) ? f.avoid.filter(a => Object.hasOwn(AVOID, a)) : [],
    swaps: Object.fromEntries(Object.entries(f.swaps || {}).filter(([k, v]) => /^\d{4}-\d\d-\d\d:\w+$/.test(k) && Number.isInteger(v) && v > 0)),
    shop: Object.fromEntries(Object.entries(f.shop || {}).filter(([k, v]) => /^\d{4}-\d\d-\d\d:\w+$/.test(k) && v === true)),
  };
}
export const allowed = food => { const no = new Set([...BANNED[food.diet], ...food.avoid]); return MEALS.filter(m => m.items.every(([k]) => !FOOD[k].has.some(h => no.has(h)))); };

// Average day. Starts from the first weigh-in so the target doesn't drift as weight drops.
export function baseTargets(state) {
  const kg = [...state.body].filter(b => b.kg).sort((a, b) => a.date.localeCompare(b.date))[0]?.kg;
  return { kcal: state.food.kcal ?? (kg ? Math.round(kg * 27.2 / 50) * 50 : 2150), protein: state.food.protein ?? (kg ? Math.round(kg * 1.9 / 5) * 5 : 150), guessed: !kg && !state.food.kcal };
}
const KIND = {
  lower: { fit: 'h', mult: 1.07, title: 'Leg day', why: 'Extra carbs to fuel the squats, hinges and presses.' },
  upper: { fit: 'm', mult: 1.023, title: 'Upper body day', why: 'Balanced carbs, with protein spread across the day.' },
  full: { fit: 'm', mult: 1.04, title: 'Full body day', why: 'Balanced carbs to fuel the whole session, plus protein to recover.' },
  sport: { fit: 'm', mult: 1.03, title: '', why: 'Extra carbs so you have energy to play and recover.' },
  easy: { fit: 'l', mult: .977, title: '', why: 'A little more than a rest day, still on the lighter side.' },
  rest: { fit: 'l', mult: .93, title: 'Rest day', why: 'Fewer carbs, same protein so you recover.' },
};
const liftKind = w => !PROGRAM[w] && !/^(upper|lower|full|push|pull|legs)/.test(w) ? null : /^(lower|legs)/.test(w) ? 'lower' : w.startsWith('full') ? 'full' : 'upper';
export function dayKind(state, date) {
  const w = state.sessions.find(s => s.done && s.date === date)?.workout || planFor(state, date), acts = activitiesOn(state, date);
  return (w !== 'rest' && liftKind(w)) || (acts.some(a => SPORTS[a].hard) ? 'sport' : acts.length ? 'easy' : 'rest');
}
// What each weekday usually is, Sunday first. Different weeks have different numbers of training days, so targets are scaled to keep the average right.
export const weekKinds = state => WEEK.map((w, i) => { const a = state.sports.filter(s => state.sportDays[s]?.includes(i)); return (w !== 'rest' && liftKind(w)) || (a.some(s => SPORTS[s].hard) ? 'sport' : a.length ? 'easy' : 'rest'); });
const average = kinds => kinds.reduce((n, k) => n + KIND[k].mult, 0) / 7;
const balance = state => state.program ? average(weekKinds(state)) : 1;

/* ---------- cooking for two ---------- */
// The partner is stored as { name, kcal, protein, diet, avoid, week: kinds by weekday, slots: meals eaten together }.
export function cleanMate(o) {
  const num = (v, a, b) => Number.isFinite(v) && v >= a && v <= b;
  if (!o || typeof o !== 'object' || !num(o.kcal, 1200, 6000) || !num(o.protein, 40, 400) || !Array.isArray(o.week) || o.week.length !== 7 || !o.week.every(k => Object.hasOwn(KIND, k))) return null;
  const { diet, avoid } = cleanFood(o), slots = Object.keys(SLOTS).filter(s => !Array.isArray(o.slots) || o.slots.includes(s));
  return { name: cleanText(o.name, 12) || 'Partner', kcal: Math.round(o.kcal), protein: Math.round(o.protein), diet, avoid, week: [...o.week], slots: slots.length ? slots : ['dinner'] };
}
// Everything the other phone needs, and nothing else. It goes after the # so it is never sent to the web server.
export function mateLink(state, base) {
  const b = baseTargets(state), data = [state.name, b.kcal, b.protein, state.food.diet, state.food.avoid, weekKinds(state), state.mate?.slots || Object.keys(SLOTS)];
  return `${base}#mate=${btoa(String.fromCharCode(...new TextEncoder().encode(JSON.stringify(data)))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '')}`;
}
export function readMate(text) {
  const m = /#mate=([\w-]+)/.exec(String(text ?? '')); if (!m || m[1].length > 2000) return null;
  try { const [name, kcal, protein, diet, avoid, week, slots] = JSON.parse(new TextDecoder().decode(Uint8Array.from(atob(m[1].replace(/-/g, '+').replace(/_/g, '/')), c => c.charCodeAt(0)))); return cleanMate({ name, kcal, protein, diet, avoid, week, slots }); } catch { return null; }
}
const STRICT = ['any', 'fish', 'veggie', 'vegan'], FIT = 'lmh';
const together = (a, b) => ({ diet: STRICT[Math.max(STRICT.indexOf(a.diet), STRICT.indexOf(b.diet))], avoid: [...new Set([...a.avoid, ...b.avoid])] });
export const mateTarget = (mate, date) => { const k = KIND[mate.week[parse(date).getDay()]]; return { title: k.title || 'Activity day', kcal: Math.round(mate.kcal * k.mult / average(mate.week) / 10) * 10, protein: mate.protein }; };

export function dayTarget(state, date) {
  const b = baseTargets(state), kind = dayKind(state, date), k = KIND[kind], early = !!state.plan.deficitStart && date < state.plan.deficitStart;
  const acts = activitiesOn(state, date), hard = acts.find(a => SPORTS[a].hard), name = SPORTS[hard || acts[0]]?.name, extra = hard && kind !== 'sport' ? .04 : 0;
  return { ...k, title: k.title || `${name} day`, why: extra ? `${k.why} A bit more for ${name.toLowerCase()} too.` : k.why, fit: early && k.fit === 'l' ? 'm' : k.fit, kcal: Math.round((b.kcal * (k.mult / balance(state) + extra) + (early ? 500 : 0)) / 10) * 10, protein: b.protein, early };
}

function pick(state, date) { // a week's choices: suit the day, then least used, rotating week to week
  const mate = state.mate, both = mate && together(state.food, mate), own = weekKinds(state);
  // Shared meals use only what both phones know (usual week, both diets), so each partner's app lands on the same menu.
  const pools = [allowed(state.food), both && allowed(both)], start = monday(date), wk = Math.round(Date.parse(start) / 6048e5), used = {}, out = {};
  for (let i = 0; i < 7; i++) {
    const d = addDays(start, i), mine = dayTarget(state, d).fit, day = parse(d).getDay(); out[d] = {};
    const joint = mate && FIT[Math.ceil((FIT.indexOf(KIND[own[day]].fit) + FIT.indexOf(KIND[mate.week[day]].fit)) / 2)];
    for (const slot of Object.keys(SLOTS)) {
      const share = !!mate?.slots.includes(slot), fit = share ? joint : mine, diet = share ? both.diet : state.food.diet, list = pools[+share].filter(m => m.slot === slot);
      // Plant swaps stay available, but don't put pea powder on the list of someone who can use whey, or tofu on every meat eater's.
      const uses = (m, k) => m.items.some(x => x[0] === k), whey = list.some(m => uses(m, 'whey'));
      const niche = m => (uses(m, 'pea') && whey ? 20 : 0) + (diet === 'any' && uses(m, 'tofu') ? 5 : 0);
      const score = (m, j) => niche(m) + (used[m.id] || 0) * 3 + (m.fit === fit ? 0 : m.fit === 'm' || fit === 'm' ? 2 : 4) + ((j + wk) % list.length) / 100;
      const ranked = list.map((m, j) => [score(m, j), m]).sort((a, b) => a[0] - b[0]).map(x => x[1]);
      used[ranked[0].id] = (used[ranked[0].id] || 0) + 1;
      out[d][slot] = ranked[(state.food.swaps[`${d}:${slot}`] || 0) % ranked.length];
    }
  }
  return out[date];
}
const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
export function dayPlan(state, date) {
  const chosen = pick(state, date), plan = portions(chosen, dayTarget(state, date));
  if (state.mate) { const p = portions(chosen, mateTarget(state.mate, date)); plan.mate = { target: p.target, meals: p.meals.filter(m => state.mate.slots.includes(m.slot)) }; }
  return plan;
}
function portions(menu, target) {
  const chosen = { ...menu };
  // Small and large appetites: resize the veg, oil and extras too, not just the protein and carbs.
  const size = target.kcal < 1900 ? target.kcal / 1900 : target.kcal > 2700 ? target.kcal / 2300 : 1;
  for (const k of Object.keys(chosen)) if (size !== 1) chosen[k] = { ...chosen[k], items: chosen[k].items.map(([f, g, r]) => [f, g * size, r]) };
  const sum = { p: [0, 0], c: [0, 0], f: [0, 0] };
  for (const m of Object.values(chosen)) for (const [k, g, r] of m.items) { sum[r][0] += FOOD[k].kcal * g / 100; sum[r][1] += FOOD[k].prot * g / 100; }
  // Size protein to the protein target and carbs to the calorie target; repeat because each affects the other.
  let p = 1, c = 1;
  for (let i = 0; i < 12; i++) {
    p = clamp((target.protein - sum.f[1] - c * sum.c[1]) / sum.p[1], .6, 1.7);
    c = clamp((target.kcal - sum.f[0] - p * sum.p[0]) / sum.c[0], .4, 2.6);
  }
  // Bagels, bananas and eggs only come whole: fix those first, then let weighed carbs absorb the difference.
  const whole = (k, g) => Math.max(1, Math.round(g / FOOD[k].unit[1])) * FOOD[k].unit[1];
  let set = sum.f[0], loose = 0;
  for (const m of Object.values(chosen)) for (const [k, g, r] of m.items) {
    const e = FOOD[k].kcal / 100, s = r === 'p' ? p : c;
    if (r === 'f') continue;
    if (FOOD[k].unit) set += whole(k, g * s) * e; else if (r === 'p') set += g * s * e; else loose += g * e;
  }
  const cu = c; if (loose) c = clamp((target.kcal - set) / loose, .35, 2.8);
  const meals = Object.entries(chosen).map(([slot, m]) => {
    const items = m.items.map(([k, g, r]) => {
      const F = FOOD[k], want = g * (r === 'p' ? p : r === 'c' ? (F.unit ? cu : c) : 1), step = F.unit ? F.unit[1] : want < 20 ? 1 : 5;
      return { k, g: Math.max(step, Math.round(want / step) * step) };
    });
    const tot = f => items.reduce((n, x) => n + FOOD[x.k][f] * x.g / 100, 0);
    return { slot, id: m.id, name: m.name, mins: m.mins, how: m.how, items, kcal: tot('kcal'), prot: tot('prot') };
  });
  return { target, meals, kcal: meals.reduce((n, m) => n + m.kcal, 0), prot: meals.reduce((n, m) => n + m.prot, 0) };
}
export const serve = (k, g) => FOOD[k].unit ? `${Math.round(g / FOOD[k].unit[1])}` : `${g} g`;
export function amount(k, g) {
  const F = FOOD[k];
  if (!F.unit) return `${g >= 1000 ? `${+(g / 1000).toFixed(2)} kg` : `${g} g`} ${F.name}`;
  const n = Math.round(g / F.unit[1]);
  return k === 'bread' ? `${n} slice${n > 1 ? 's' : ''} ${F.name}` : `${n} ${n === 1 ? F.unit[0] : F.name}`;
}
export function shopping(state, from) { // from the given day to the end of its week
  const need = {}, aisles = {};
  for (let d = from; monday(d) === monday(from); d = addDays(d, 1)) { const p = dayPlan(state, d); for (const m of [...p.meals, ...(p.mate?.meals || [])]) for (const x of m.items) need[x.k] = (need[x.k] || 0) + x.g; }
  for (const [k, g] of Object.entries(need)) (aisles[FOOD[k].aisle] ||= []).push({ k, text: amount(k, FOOD[k].unit ? g : g < 100 ? g : Math.ceil(g / 10) * 10) });
  return ['Fruit and veg', 'Meat and fish', 'Dairy and eggs', 'Bakery', 'Frozen', 'Cupboard'].filter(a => aisles[a]).map(a => [a, aisles[a]]);
}
