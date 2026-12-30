// Weekly meal plan. Reads the training calendar, sets each day's calories, picks meals that suit it,
// then sizes the portions. All weights are raw or dry unless the name says otherwise.
import { PROGRAM, WEEK } from './program.js';
import { parse, planFor, monday, addDays, activitiesOn, daysBetween, teamDamage, anyDay, didActivity, goalFor, WHOLE_WEEKS } from './coach.js';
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
  pork: I('pork tenderloin', 120, 22, 'Meat and fish', 'meat redmeat'), mackerel: I('smoked mackerel', 300, 20, 'Meat and fish', 'fish'), quorn: I('Quorn mince', 100, 14, 'Frozen', 'eggs animal'),
  halloumi: I('light halloumi', 250, 24, 'Dairy and eggs', 'dairy animal'), quark: I('quark', 66, 12, 'Dairy and eggs', 'dairy animal'), soyog: I('plain soya yogurt', 50, 4, 'Dairy and eggs', 'soya'),
  tempeh: I('tempeh', 180, 19, 'Fruit and veg', 'soya'), soymince: I('dried soya mince', 340, 50, 'Cupboard', 'soya'), seitan: I('seitan', 140, 24, 'Fruit and veg', 'gluten'), kidney: I('tinned kidney beans, drained', 105, 8, 'Cupboard'), butterb: I('tinned butter beans, drained', 95, 6.5, 'Cupboard'), redlent: I('dried red lentils', 350, 24, 'Cupboard'), peas: I('frozen peas', 75, 5.5, 'Frozen'),
  couscous: I('couscous', 365, 12.5, 'Cupboard', 'gluten'), gnocchi: I('gnocchi', 165, 4, 'Cupboard', 'gluten'), pitta: I('wholemeal pittas', 250, 9.5, 'Bakery', 'gluten', ['pitta', 60]), tortilla: I('corn tortillas', 220, 5.5, 'Bakery', '', ['corn tortilla', 25]), polenta: I('polenta', 355, 7.5, 'Cupboard'),
  mushroom: I('mushrooms', 22, 3, 'Fruit and veg'), courgette: I('courgettes', 18, 1.5, 'Fruit and veg'), carrot: I('carrots', 41, .8, 'Fruit and veg'), sweetcorn: I('tinned sweetcorn, drained', 85, 2.9, 'Cupboard'), coconut: I('light coconut milk', 70, .8, 'Cupboard'),
  pear: I('pears', 57, .4, 'Fruit and veg', '', ['pear', 150]), orange: I('oranges', 47, .9, 'Fruit and veg', '', ['orange', 140]), mango: I('frozen mango', 62, .8, 'Frozen'), seeds: I('pumpkin seeds', 565, 29, 'Cupboard'),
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
  M('overnight', 'breakfast', 'h', 'Overnight oats with mango', 5, { quark: 180 }, { oats: 60 }, { milk: 120, mango: 100, seeds: 8 }, 'Mix everything the night before and leave it in the fridge.'),
  M('pancakes', 'breakfast', 'h', 'Banana protein pancakes', 12, { egg: 116, whey: 20 }, { oats: 50, banana: 110 }, { berries: 80, oil: 4 }, 'Blend the eggs, powder, oats and banana, then fry small pancakes and top with the berries.'),
  M('mushtoast', 'breakfast', 'm', 'Mushroom and cottage cheese toast', 10, { cottage: 220 }, { bread: 88 }, { mushroom: 120, spinach: 40, oil: 5 }, 'Fry the mushrooms and spinach, then pile onto the toast with the cottage cheese.'),
  M('salmoneggs', 'breakfast', 'm', 'Mackerel, eggs and potatoes', 15, { egg: 116, mackerel: 50 }, { potato: 200 }, { spinach: 60 }, 'Boil the potatoes, wilt the spinach, and serve with poached eggs and flaked mackerel.'),
  M('shakshuka', 'breakfast', 'l', 'Shakshuka', 20, { egg: 116, cottage: 150 }, { chickpeas: 70 }, { tomatoes: 200, peppers: 80, onion: 40, oil: 3 }, 'Simmer the veg and chickpeas with paprika and cumin, poach the eggs in the sauce and serve with the cottage cheese.'),
  M('quarkbowl', 'breakfast', 'l', 'Quark with pear and seeds', 3, { quark: 280 }, { pear: 150 }, { seeds: 15 }, 'Slice the pear over the quark and finish with cinnamon and the seeds.'),
  M('mangopea', 'breakfast', 'm', 'Mango and oat smoothie', 4, { pea: 34 }, { oats: 45 }, { soymilk: 250, mango: 120 }, 'Blend until smooth. Add cold water if it is too thick.'),
  M('beantoast', 'breakfast', 'h', 'Smoky beans on toast', 10, { beans: 180, pea: 15 }, { bread: 88 }, { tomatoes: 150, onion: 40, oil: 4 }, 'Simmer the beans, tomatoes and onion with smoked paprika. Take off the heat, stir in the powder and spoon over the toast.'),
  M('tempehhash', 'breakfast', 'm', 'Tempeh and sweet potato hash', 20, { tempeh: 140 }, { sweet: 200 }, { peppers: 80, onion: 50, spinach: 40, oil: 5 }, 'Fry the diced sweet potato until soft, add the tempeh and veg, and season with paprika.'),
  M('quinoapor', 'breakfast', 'h', 'Quinoa porridge with banana', 18, { pea: 32 }, { quinoa: 50, banana: 110 }, { berries: 80 }, 'Simmer the quinoa in plenty of water until soft, take off the heat, then stir in the powder and top with fruit.'),
  M('soyogbowl', 'breakfast', 'l', 'Soya yogurt, berries and seeds', 3, { soyog: 180, pea: 30 }, { apple: 150 }, { berries: 100, seeds: 6 }, 'Stir the powder into the yogurt until smooth, then add the fruit and seeds.'),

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
  M('turkeypitta', 'lunch', 'm', 'Turkey pittas with yogurt', 15, { turkey: 150 }, { pitta: 120 }, { yog: 50, salad: 100, onion: 40, oil: 4 }, 'Fry the mince with cumin and garlic, then stuff the pittas with salad and yogurt.'),
  M('chickcous', 'lunch', 'h', 'Chicken and roast veg couscous', 25, { chicken: 155 }, { couscous: 70 }, { courgette: 100, peppers: 100, onion: 50, oil: 6 }, 'Roast the veg, soak the couscous in stock, and top with sliced chicken and lemon.'),
  M('tunajacket', 'lunch', 'h', 'Tuna and sweetcorn jacket', 12, { tuna: 120, quark: 60 }, { potato: 350 }, { sweetcorn: 60, salad: 80 }, 'Microwave the potato, then fill it with the tuna, quark and sweetcorn mixed together.'),
  M('mackrice', 'lunch', 'm', 'Mackerel rice salad', 15, { mackerel: 90, quark: 60 }, { rice: 50 }, { peas: 80, salad: 80, carrot: 60 }, 'Cook and cool the rice quickly, then toss with the veg and flaked mackerel. Eat it the same day.'),
  M('beeftaco', 'lunch', 'm', 'Beef tacos', 15, { beef: 140 }, { tortilla: 75 }, { kidney: 60, salad: 80, tomatoes: 100, oil: 3 }, 'Brown the mince with chilli and cumin, add the tomatoes and beans, and pile into warm tortillas.'),
  M('hallwrap', 'lunch', 'm', 'Halloumi and pepper wraps', 12, { halloumi: 90, quark: 60 }, { wrap: 124 }, { peppers: 120, salad: 60 }, 'Fry the halloumi and peppers in a dry pan, then wrap with the salad and quark.'),
  M('kidneybowl', 'lunch', 'h', 'Kidney bean rice bowl', 20, { kidney: 180, pea: 12 }, { rice: 55 }, { sweetcorn: 60, peppers: 80, avocado: 40, salad: 60 }, 'Warm the beans with cumin and lime, stir in the powder with a splash of water, and serve over the rice.'),
  M('redlentsoup', 'lunch', 'l', 'Spiced red lentil and carrot soup', 25, { redlent: 65, pea: 14 }, { potato: 100 }, { carrot: 120, onion: 60, coconut: 60, spinach: 40 }, 'Simmer everything but the protein powder with curry powder for 20 minutes, then blend in the powder off the heat.'),
  M('butterstew', 'lunch', 'l', 'Butter bean and tomato stew', 20, { butterb: 180, pea: 18 }, { sweet: 120 }, { tomatoes: 200, courgette: 100, onion: 60, oil: 4 }, 'Simmer the lot with garlic and rosemary until soft, then stir in the powder off the heat.'),
  M('tempnood', 'lunch', 'm', 'Peanut tempeh noodles', 15, { tempeh: 150 }, { noodles: 55 }, { broccoli: 100, carrot: 60, pb: 12 }, 'Fry the tempeh and veg, then toss with the soaked noodles, peanut butter, lime and chilli.'),
  M('seitanpitta', 'lunch', 'h', 'Seitan kebab pittas', 12, { seitan: 140 }, { pitta: 120 }, { salad: 120, onion: 40, soyog: 50, oil: 5 }, 'Fry the seitan with kebab spices and fill the pittas with salad and yogurt.'),
  M('quinoaeda', 'lunch', 'l', 'Quinoa, tofu and edamame salad', 18, { edamame: 130, tofu: 100 }, { quinoa: 40 }, { peas: 60, salad: 80, carrot: 60 }, 'Cook the quinoa, add the peas and edamame for the last 4 minutes, drain, and top with cubed tofu and lemon.'),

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
  M('porkrice', 'dinner', 'h', 'Pork and pepper stir-fried rice', 20, { pork: 165 }, { rice: 75 }, { peppers: 100, peas: 60, carrot: 60, oil: 7 }, 'Stir-fry the pork until cooked through, add the veg, then the freshly cooked rice with garlic and ginger.'),
  M('chickgnoc', 'dinner', 'h', 'Chicken and tomato gnocchi', 20, { chicken: 165 }, { gnocchi: 190 }, { tomatoes: 200, spinach: 80, cheddar: 12, oil: 5 }, 'Fry the chicken, add the tomatoes and gnocchi for 5 minutes, then stir in the spinach and cheese.'),
  M('prawncurry', 'dinner', 'm', 'Coconut prawn curry', 20, { prawns: 220 }, { rice: 60 }, { coconut: 120, peppers: 100, spinach: 60, onion: 50, oil: 4 }, 'Fry the onion and curry paste, simmer with the coconut milk and veg, and warm the prawns through.'),
  M('salmoncous', 'dinner', 'h', 'Salmon with lemon couscous', 20, { salmon: 135 }, { couscous: 65 }, { courgette: 120, peas: 80 }, 'Bake the salmon for 12-15 minutes. Soak the couscous and stir in the veg and lemon.'),
  M('fajitas', 'dinner', 'm', 'Chicken fajitas', 20, { chicken: 160 }, { wrap: 124 }, { peppers: 150, onion: 80, yog: 40, oil: 6 }, 'Fry the chicken, peppers and onion with fajita spices, then wrap with the yogurt.'),
  M('chilitaco', 'dinner', 'm', 'Turkey and bean tacos', 20, { turkey: 160 }, { tortilla: 100 }, { kidney: 80, tomatoes: 150, salad: 80, avocado: 30 }, 'Brown the mince with chilli and cumin, add the beans and tomatoes, and serve in warm tortillas.'),
  M('quornbol', 'dinner', 'm', 'Quorn cottage pie', 35, { quorn: 230 }, { potato: 280 }, { carrot: 80, onion: 60, peas: 80, tomatoes: 100, cheddar: 15, oil: 5 }, 'Simmer the mince and veg in stock, top with mashed potato and cheese, and grill until golden.'),
  M('hallveg', 'dinner', 'l', 'Halloumi and roast veg tray', 30, { halloumi: 110, quark: 60 }, { sweet: 150 }, { courgette: 120, peppers: 100, onion: 60 }, 'Roast the veg for 20 minutes, add the halloumi for 8 more, and serve with the quark.'),
  M('porkslaw', 'dinner', 'l', 'Pork with butter bean mash', 25, { pork: 170 }, { butterb: 180 }, { broccoli: 150, carrot: 80, oil: 7 }, 'Roast or fry the pork until cooked through. Mash the warm beans with garlic and serve with the veg.'),
  M('soybol', 'dinner', 'h', 'Soya mince bolognese', 25, { soymince: 55 }, { pasta: 75 }, { tomatoes: 200, mushroom: 100, onion: 60, oil: 7 }, 'Fry the onion and mushrooms, add the mince, tomatoes and a splash of stock, simmer and serve over pasta.'),
  M('seitanfry', 'dinner', 'm', 'Seitan and mushroom stir-fry', 15, { seitan: 160 }, { rice: 60 }, { mushroom: 120, broccoli: 120, carrot: 60, oil: 8 }, 'Fry the seitan until browned, add the veg with garlic and ginger, and serve with rice.'),
  M('tofucoco', 'dinner', 'h', 'Tofu coconut curry', 20, { tofu: 230 }, { rice: 65 }, { coconut: 120, spinach: 80, peppers: 80, onion: 50 }, 'Brown the tofu, add the onion and curry paste, then simmer with the coconut milk and veg.'),
  M('lentpie', 'dinner', 'l', 'Lentil shepherd\'s pie', 35, { lentils: 150, soymince: 28 }, { sweet: 180 }, { carrot: 80, onion: 60, peas: 50, tomatoes: 100, oil: 4 }, 'Simmer the lentils, soya mince and veg in stock, top with mashed sweet potato and bake until golden.'),
  M('chickcurryv', 'dinner', 'm', 'Chickpea and spinach curry', 20, { chickpeas: 200, pea: 12 }, { rice: 50 }, { tomatoes: 200, spinach: 100, onion: 60, oil: 6 }, 'Fry the onion and spices, simmer with the chickpeas and tomatoes, then stir in the spinach and powder off the heat.'),
  M('polentab', 'dinner', 'h', 'Polenta with bean ragu', 25, { kidney: 200, pea: 12 }, { polenta: 65 }, { tomatoes: 200, mushroom: 120, onion: 60, oil: 6 }, 'Simmer the beans, mushrooms and tomatoes, stir in the powder off the heat, and spoon over the cooked polenta.'),
  M('tempehtray', 'dinner', 'l', 'Tempeh traybake', 30, { tempeh: 160 }, { potato: 180 }, { courgette: 120, peppers: 100, onion: 60, oil: 5 }, 'Roast the potatoes and veg for 20 minutes, add the marinated tempeh for 12 more.'),

  M('shakeban', 'snack', 'h', 'Protein shake and banana', 2, { whey: 32 }, { banana: 110, cakes: 18 }, {}, 'Good within a couple of hours of training.'),
  M('yogsnack', 'snack', 'm', 'Yogurt, berries and rice cakes', 3, { yog: 220 }, { cakes: 27 }, { berries: 80 }, 'Crumble the rice cakes on top for crunch.'),
  M('cottapple', 'snack', 'l', 'Cottage cheese and apple', 3, { cottage: 200 }, { apple: 150 }, {}, 'Add cinnamon if you like it.'),
  M('pbshake', 'snack', 'l', 'Shake with apple and peanut butter', 3, { whey: 30 }, { apple: 150 }, { pb: 15 }, 'Slice the apple and dip it.'),
  M('peaban', 'snack', 'h', 'Pea protein shake and banana', 2, { pea: 34 }, { banana: 110, cakes: 18 }, {}, 'Good within a couple of hours of training.'),
  M('edasnack', 'snack', 'l', 'Edamame and an apple', 4, { edamame: 170 }, { apple: 150 }, {}, 'Microwave the edamame and add chilli flakes and salt.'),
  M('quarkmango', 'snack', 'm', 'Mango quark', 3, { quark: 230 }, { cakes: 27 }, { mango: 100 }, 'Blend half the mango into the quark and crumble the rice cakes on top.'),
  M('cottoast', 'snack', 'h', 'Cottage cheese on a bagel', 5, { cottage: 200 }, { bagel: 85 }, { salad: 30 }, 'Toast the bagel and top with the cottage cheese and black pepper.'),
  M('eggcakes', 'snack', 'l', 'Boiled eggs and rice cakes', 10, { egg: 116 }, { cakes: 18 }, { carrot: 80 }, 'Boil the eggs for 8 minutes. Have the carrot as sticks.'),
  M('tunacakes', 'snack', 'm', 'Tuna rice cakes', 4, { tuna: 100 }, { cakes: 27 }, { quark: 30, salad: 30 }, 'Mix the tuna and quark with lemon and spread it on.'),
  M('orangeshake', 'snack', 'm', 'Shake and an orange', 2, { whey: 30 }, { orange: 140, cakes: 9 }, {}, 'Good on the way home from the gym.'),
  M('peapear', 'snack', 'l', 'Pea shake, pear and seeds', 3, { pea: 28 }, { pear: 150 }, { seeds: 10 }, 'Shake the powder with cold water and have the rest on the side.'),
  M('beandip', 'snack', 'm', 'Butter bean dip and carrots', 5, { butterb: 130, pea: 12 }, { cakes: 27 }, { carrot: 100, oil: 4 }, 'Blend the beans, powder, oil, lemon and garlic. Scoop up with the carrots and rice cakes.'),
  M('soyoggo', 'snack', 'l', 'Soya yogurt with berries', 3, { soyog: 180, pea: 20 }, { pear: 150 }, { berries: 80 }, 'Stir the powder in until smooth and top with the fruit.'),
  M('peabite', 'snack', 'h', 'Mango and pea protein smoothie', 3, { pea: 32 }, { banana: 110 }, { mango: 100, soymilk: 150 }, 'Blend and drink it cold.'),
];

export const SLOTS = { breakfast: 'Breakfast', lunch: 'Lunch', snack: 'Snack', dinner: 'Dinner' };
export const DIETS = { any: 'I eat everything', fish: 'Pescatarian', veggie: 'Vegetarian', vegan: 'Vegan' };
export const AVOID = { dairy: 'Dairy', gluten: 'Gluten', nuts: 'Nuts', eggs: 'Eggs', fish: 'Fish', soya: 'Soya', redmeat: 'Red meat' };
const BANNED = { any: [], fish: ['meat'], veggie: ['meat', 'fish'], vegan: ['meat', 'fish', 'animal'] };

const cleanSwaps = o => Object.fromEntries(Object.entries(o && typeof o === 'object' ? o : {}).filter(([k, v]) => /^\d{4}-\d\d-\d\d:\w+$/.test(k) && Number.isInteger(v) && v > 0 && v < 1e4));
// Favourites are { recipe: 'since' } or { recipe: 'since/until' }. They count from the day after, so today's menu never changes under you.
const cleanFavs = o => Object.fromEntries(Object.entries(o && typeof o === 'object' ? o : {}).filter(([id, v]) => MEALS.some(m => m.id === id) && /^\d{4}-\d\d-\d\d(\/\d{4}-\d\d-\d\d)?$/.test(v)));
export const isFav = (food, id) => !!food.favs[id] && !food.favs[id].includes('/');
// The menu is set for the whole week, so one shop covers it: logging something, moving a workout or starring a recipe never changes it.
// Weeks before this began stay as people saw them.
export const settled = d => monday(d) >= WHOLE_WEEKS;
const likedOn = (favs, id, day) => { const d = settled(day) ? monday(day) : day, [from, to] = favs?.[id]?.split('/') || []; return !!from && from < d && (!to || d <= to); };
export function setFav(food, id, on, today) {
  const was = food.favs[id]?.split('/');
  if (on) food.favs[id] = was?.[1] === today ? was[0] : today; // changed their mind the same day
  else if (was[0] >= today) delete food.favs[id]; else food.favs[id] = `${was[0]}/${today}`;
}
export function cleanFood(o) {
  const f = o && typeof o === 'object' ? o : {}, num = (v, a, b) => typeof v === 'number' && v >= a && v <= b;
  return {
    kcal: num(f.kcal, 1200, 6000) ? f.kcal : null, protein: num(f.protein, 40, 400) ? f.protein : null,
    diet: Object.hasOwn(DIETS, f.diet) ? f.diet : 'any', avoid: Array.isArray(f.avoid) ? f.avoid.filter(a => Object.hasOwn(AVOID, a)) : [],
    swaps: cleanSwaps(f.swaps),
    favs: cleanFavs(f.favs), ...(f.tuned && /^\d{4}-\d\d-\d\d$/.test(f.tuned.date) && { tuned: { date: f.tuned.date, from: num(f.tuned.from, 1200, 6000) ? f.tuned.from : null } }),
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
const planned = (state, date) => state.sports.filter(a => state.sportDays?.[a]?.includes(parse(date).getDay()));
export function dayKind(state, date) {
  if (settled(date)) { const lift = !(state.planFrom && date < state.planFrom) && liftKind(WEEK[parse(date).getDay()]), acts = planned(state, date); return lift || (acts.some(a => SPORTS[a].hard) ? 'sport' : acts.length ? 'easy' : 'rest'); }
  const w = state.sessions.find(s => s.done && s.date === date)?.workout || planFor(state, date), acts = activitiesOn(state, date);
  return (w !== 'rest' && liftKind(w)) || (acts.some(a => SPORTS[a].hard) ? 'sport' : acts.length ? 'easy' : 'rest');
}
// What each weekday usually is, Sunday first. Different weeks have different numbers of training days, so targets are scaled to keep the average right.
export const weekKinds = state => WEEK.map((w, i) => { const a = state.sports.filter(s => state.sportDays[s]?.includes(i)); return (w !== 'rest' && liftKind(w)) || (a.some(s => SPORTS[s].hard) ? 'sport' : a.length ? 'easy' : 'rest'); });
const average = kinds => kinds.reduce((n, k) => n + KIND[k].mult, 0) / 7;
// With no usual days, count on a normal week of activities, so ticked days don't push the week over.
const usual = (state, date) => anyDay(state) ? weekKinds(state).map((k, i) => i < goalFor(state, date) && state.sports.length ? (state.sports.some(s => SPORTS[s].hard) ? 'sport' : 'easy') : k) : weekKinds(state);
const balance = (state, date) => state.program ? average(usual(state, date)) : 1;

/* ---------- cooking for two ---------- */
// The partner is stored as { name, kcal, protein, diet, avoid, week: kinds by weekday, slots: meals eaten together }.
// Two weeks of what their own phone worked out: [Monday, [[calories, kind of day, { slot: [recipe, grams, ...] }], ...]].
// Their real numbers depend on things we don't have, like a ticked activity or when their deficit starts.
const KINDS = ['lower', 'upper', 'full', 'sport', 'easy', 'rest'];
function cleanDays(o) {
  const num = (v, a, b) => Number.isFinite(v) && v >= a && v <= b;
  if (!Array.isArray(o) || !/^\d{4}-\d\d-\d\d$/.test(o[0]) || !Array.isArray(o[1]) || !o[1].every(d => Array.isArray(d) && num(d[0], 500, 9000) && num(d[1], 0, 5))) return null;
  return [o[0], o[1].slice(0, 14).map(([kcal, kind, eat]) => [kcal, Math.round(kind), ...(eat && typeof eat === 'object' ? [Object.fromEntries(Object.entries(eat).filter(([s, v]) => Object.hasOwn(SLOTS, s) && Array.isArray(v) && MEALS.some(m => m.id === v[0]) && v.length < 12 && v.slice(1).every(g => num(g, 0, 5000))))] : [])])];
}
const mateDay = (mate, date) => mate.days?.[1][daysBetween(mate.days[0], date)];
const myDays = (state, today, eat) => [monday(today), [...Array(14)].map((_, i) => {
  const d = addDays(monday(today), i), kind = KINDS.indexOf(dayKind(state, d)); if (!eat) return [dayTarget(state, d).kcal, kind];
  const p = dayPlan(state, d); return [p.target.kcal, kind, Object.fromEntries(p.meals.filter(m => !state.mate || state.mate.slots.includes(m.slot)).map(m => [m.slot, [m.id, ...m.items.map(x => x.g)]]))];
})];
// `link` is where their phone keeps these details up to date online, when both people have accounts.
export const okLink = id => typeof id === 'string' && /^[\w-]{22}$/.test(id);
export function cleanMate(o) {
  const num = (v, a, b) => Number.isFinite(v) && v >= a && v <= b;
  if (!o || typeof o !== 'object' || !num(o.kcal, 1200, 6000) || !num(o.protein, 40, 400) || !Array.isArray(o.week) || o.week.length !== 7 || !o.week.every(k => Object.hasOwn(KIND, k))) return null;
  const { diet, avoid } = cleanFood(o), slots = Object.keys(SLOTS).filter(s => !Array.isArray(o.slots) || o.slots.includes(s));
  return { name: cleanText(o.name, 12) || 'Partner', kcal: Math.round(o.kcal), protein: Math.round(o.protein), diet, avoid, week: [...o.week], slots: slots.length ? slots : ['dinner'],
    favs: cleanFavs(o.favs), swaps: cleanSwaps(o.swaps), slotsAt: num(o.slotsAt, 0, 1e14) ? o.slotsAt : 0, link: okLink(o.link) ? o.link : null, days: cleanDays(o.days), ...(num(o.team, 0, 1e6) && { team: o.team }) };
}
// Everything the other phone needs, and nothing else. It goes after the # so it is never sent to the web server.
const mateData = state => { const b = baseTargets(state); return [state.name, b.kcal, b.protein, state.food.diet, state.food.avoid, weekKinds(state), state.mate?.slots || Object.keys(SLOTS), state.food.favs]; };
// The same details kept online for a linked partner, plus this week's swaps so both menus move together.
export const mateShare = (state, today) => JSON.stringify([...mateData(state), Object.fromEntries(Object.entries(state.food.swaps).filter(([k]) => k.slice(0, 10) >= monday(today) && state.mate?.slots.includes(k.slice(11))).sort()), state.mate?.slotsAt || 0, myDays(state, today, true), teamDamage(state, today)]);
export function readShare(text, link) {
  try { const [name, kcal, protein, diet, avoid, week, slots, favs, swaps, slotsAt, days, team] = JSON.parse(text); return cleanMate({ team, name, kcal, protein, diet, avoid, week, slots, favs, swaps, slotsAt, days, link }); } catch { return null; }
}
export function mateLink(state, base, link, today) {
  const data = [...mateData(state), link || null, ...(today ? [myDays(state, today)] : [])];
  return `${base}#mate=${btoa(String.fromCharCode(...new TextEncoder().encode(JSON.stringify(data)))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '')}`;
}
export function readMate(text) {
  const m = /#mate=([\w-]+)/.exec(String(text ?? '')); if (!m || m[1].length > 6000) return null;
  try { const [name, kcal, protein, diet, avoid, week, slots, favs, link, days] = JSON.parse(new TextDecoder().decode(Uint8Array.from(atob(m[1].replace(/-/g, '+').replace(/_/g, '/')), c => c.charCodeAt(0)))); return cleanMate({ name, kcal, protein, diet, avoid, week, slots, favs, link, days }); } catch { return null; }
}
const STRICT = ['any', 'fish', 'veggie', 'vegan'], FIT = 'lmh';
const together = (a, b) => ({ diet: STRICT[Math.max(STRICT.indexOf(a.diet), STRICT.indexOf(b.diet))], avoid: [...new Set([...a.avoid, ...b.avoid])] });
export const mateTarget = (mate, date) => { const told = mateDay(mate, date); if (told) return { title: KIND[KINDS[told[1]]].title || 'Activity day', kcal: told[0], protein: mate.protein }; const k = KIND[mate.week[parse(date).getDay()]]; return { title: k.title || 'Activity day', kcal: Math.round(mate.kcal * k.mult / average(mate.week) / 10) * 10, protein: mate.protein }; };

export function dayTarget(state, date) {
  const b = baseTargets(state), kind = dayKind(state, date), k = KIND[kind], early = !!state.plan.deficitStart && date < state.plan.deficitStart;
  const acts = settled(date) ? planned(state, date) : activitiesOn(state, date), hard = acts.find(a => SPORTS[a].hard), name = SPORTS[hard || acts[0]]?.name, extra = hard && kind !== 'sport' ? .04 : 0;
  if (settled(date) && anyDay(state)) return { ...k, fit: 'm', title: 'Your everyday menu', why: 'The same whether you train or not. Log an activity to get a training snack.', kcal: Math.round((b.kcal * k.mult / balance(state, date) + (early ? 500 : 0)) / 10) * 10, protein: b.protein, early };
  return { ...k, title: k.title || `${name} day`, why: extra ? `${k.why} A bit more for ${name.toLowerCase()} too.` : k.why, fit: early && k.fit === 'l' ? 'm' : k.fit, kcal: Math.round((b.kcal * (k.mult / balance(state, date) + extra) + (early ? 500 : 0)) / 10) * 10, protein: b.protein, early };
}

/* ---------- training snacks ---------- */
// The week's meals already cover the usual days. Anything more than that earns a snack instead of a different menu.
// They are things that keep, and the first item makes up the calories.
const SNACKS = [['Rice cakes with peanut butter', 'cakes', { pb: 18 }, 'Spread it on.'], ['Oat protein shake', 'oats', { whey: 25 }, 'Blend with cold water.'], ['Apple and almonds', 'almonds', { apple: 150 }, 'Nothing to make.'], ['Rice cakes and an apple', 'cakes', { apple: 150 }, 'Nothing to make.']];
function snackOf(state, date, hard) {
  const no = new Set([...BANNED[state.food.diet], ...state.food.avoid]), list = SNACKS.filter(([, k, o]) => [k, ...Object.keys(o)].every(x => !FOOD[x].has.some(h => no.has(h))));
  const [name, main, others, how] = list[Math.round(Date.parse(monday(date)) / 6048e5) % list.length], aim = baseTargets(state).kcal * (hard ? .1 : .05);
  const size = (k, g) => { const step = FOOD[k].unit?.[1] || 5; return { k, g: Math.max(step, Math.round(g / step) * step) }; }, rest = Object.entries(others).map(([k, g]) => size(k, g * aim / 250)), sum = (l, f) => l.reduce((n, x) => n + FOOD[x.k][f] * x.g / 100, 0);
  const items = [size(main, (aim - sum(rest, 'kcal')) / FOOD[main].kcal * 100), ...rest]; return { name, how, items, kcal: sum(items, 'kcal'), prot: sum(items, 'prot') };
}
// What was done on this day beyond the week's plan: the names, and whether any of it was hard. Something moved from another day is not extra.
function beyond(state, date) {
  const m = monday(date), so = [...Array(7)].map((_, i) => addDays(m, i)).filter(d => d <= date), out = [];
  for (const id of Object.keys(state.act || {})) if (SPORTS[id] && didActivity(state, id, date) && so.filter(d => didActivity(state, id, d)).length > (state.sports.includes(id) && state.sportDays?.[id]?.length || 0)) out.push(id);
  const lifts = state.sessions.filter(s => s.done && so.includes(s.date)).length, lift = state.sessions.some(s => s.done && s.date === date) && lifts > WEEK.filter(w => liftKind(w)).length;
  return { names: [...(lift ? ['an extra workout'] : []), ...out.map(id => SPORTS[id].name.toLowerCase())], hard: lift || out.some(id => SPORTS[id].hard) };
}
export function snackFor(state, date) {
  if (!settled(date)) return null; const x = beyond(state, date); return x.names.length ? { ...snackOf(state, date, x.hard), after: x.names.join(' and ') } : null;
}
// With no usual days, a normal week's worth goes on the shopping list from the start.
export function snacksToBuy(state, from) {
  if (!settled(from) || !anyDay(state) || !state.sports.length) return null;
  const m = monday(from), had = [...Array(7)].map((_, i) => addDays(m, i)).filter(d => d < from && beyond(state, d).names.length).length, n = goalFor(state, from) - had;
  return n > 0 ? { n, ...snackOf(state, from, state.sports.some(a => SPORTS[a].hard)) } : null;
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
      const uses = (m, k) => m.items.some(x => x[0] === k), whey = pools[+share].some(m => uses(m, 'whey'));
      const niche = m => (uses(m, 'pea') && whey ? 20 : 0) + (diet === 'any' && ['tofu', 'tempeh', 'seitan', 'soymince'].some(k => uses(m, k)) ? 5 : 0);
      // A favourite is worth about one extra turn a week. For shared meals both people's favourites count.
      const liked = m => (likedOn(state.food.favs, m.id, d) ? 3 : 0) + (share && likedOn(mate.favs, m.id, d) ? 3 : 0);
      const score = (m, j) => (liked(m) ? -Math.min(4, liked(m)) : niche(m)) + (used[m.id] || 0) * 3 + (m.fit === fit ? 0 : m.fit === 'm' || fit === 'm' ? 2 : 4) + ((j + wk) % list.length) / 100;
      const ranked = list.map((m, j) => [score(m, j), m]).sort((a, b) => a[0] - b[0]).map(x => x[1]);
      used[ranked[0].id] = (used[ranked[0].id] || 0) + 1;
      const key = `${d}:${slot}`; out[d][slot] = ranked[((state.food.swaps[key] || 0) + (share && mate.link ? mate.swaps?.[key] || 0 : 0)) % ranked.length];
    }
  }
  return out[date];
}
const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
export function dayPlan(state, date) {
  const chosen = pick(state, date), plan = portions(chosen, dayTarget(state, date));
  if (state.mate) { const p = portions(chosen, mateTarget(state.mate, date)); const eat = mateDay(state.mate, date)?.[2]; let meals = p.meals.filter(m => state.mate.slots.includes(m.slot));
    // Same recipes as their phone shows: use exactly what it says. Otherwise the estimate stands until it catches up.
    if (eat && meals.every(m => eat[m.slot]?.[0] === m.id && eat[m.slot].length === m.items.length + 1)) meals = meals.map(m => dish(m.slot, m, m.items.map((x, i) => ({ k: x.k, g: eat[m.slot][i + 1] }))));
    plan.mate = { target: p.target, meals }; }
  return plan;
}
const dish = (slot, m, items) => { const tot = f => items.reduce((n, x) => n + FOOD[x.k][f] * x.g / 100, 0); return { slot, id: m.id, name: m.name, mins: m.mins, how: m.how, items, kcal: tot('kcal'), prot: tot('prot') }; };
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
    return dish(slot, m, items);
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
  const extra = snacksToBuy(state, from); for (const x of extra?.items || []) need[x.k] = (need[x.k] || 0) + x.g * extra.n;
  for (const [k, g] of Object.entries(need)) (aisles[FOOD[k].aisle] ||= []).push({ k, text: amount(k, FOOD[k].unit ? g : g < 100 ? g : Math.ceil(g / 10) * 10) });
  return ['Fruit and veg', 'Meat and fish', 'Dairy and eggs', 'Bakery', 'Frozen', 'Cupboard'].filter(a => aisles[a]).map(a => [a, aisles[a]]);
}
