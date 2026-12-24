// The end-of-week bonus stages: bosses, pets, hats and what a chest can drop.
// Art is written as half a picture and mirrored, one letter per pixel.
const INK = { k: '#191926', w: '#f4f4e8', W: '#b9bccf', r: '#e0344c', R: '#8f1c30', g: '#5cc25a', G: '#2f7d3c', b: '#4f8be8', B: '#2a4d9e', y: '#ffcb3d', Y: '#c98a12', o: '#f08a3c', O: '#b5561c', n: '#a8713f', N: '#6b4224', s: '#f2c29a', S: '#c98d62', e: '#9aa0bd', E: '#5d6383', p: '#8a5bd0', P: '#54358c', i: '#f58ac0', I: '#b84a86', t: '#4fd6c8', T: '#23897f', l: '#d4f04a' };
const mirrored = rows => rows.map(r => r + [...r].reverse().join(''));
export function pix(rows, size, cls = '') {
  const by = {}, w = rows[0].length, h = rows.length;
  rows.forEach((r, y) => { for (let x = 0; x < w;) { const c = r[x]; let n = 1; while (r[x + n] === c) n++; if (INK[c]) by[c] = (by[c] || '') + `M${x} ${y}h${n}v1h-${n}z`; x += n; } });
  return `<svg class="pix ${cls}" width="${size}" height="${Math.round(size * h / w)}" viewBox="0 0 ${w} ${h}" shape-rendering="crispEdges" aria-hidden="true">${Object.entries(by).map(([c, d]) => `<path fill="${INK[c]}" d="${d}"/>`).join('')}</svg>`;
}
const M = s => mirrored(s.trim().split(/\s+/));
// Name, what it says when it turns up, and its picture. One per boss week, in this order, then round again.
export const BOSSES = [
  ['The Couch King', 'Stay a while. Sit down. Forever.', M('........ ....y..y ....yyyy ....yryy ..pppppp .ppppppp .pwwwppp .pwkkppp .pwkkppp PPpppppp PpPppkkk PpPpkwkw PpPppkkk PpPPPPPP PPPPPPPP .NN.....')],
  ['Snooze Goblin', 'Just five more minutes...', M('......bb .....bbb ....bbbb ...wwwww ...ggggg g..ggggg gggkkkgg .gGggggG ...ggggg ...ggkkk ....gkwk ....gggg ..gbbbbb .ggbbybb .g.bbbbb ...GG...')],
  ['Sir Skips-a-Lot', 'Leg day? Never heard of it.', M('......rr .....rrr ....eeee ...eeeee ...eEEEE ...ekkkk ...ekyyk ...ekkkk ...eEeEe ....eeee .EEeeeee eEEebbbb e.Eebbyy e..ebbyy ...EE... ...EE...')],
  ['Doughnut Dragon', 'One bite will not hurt!', M('.o....ii .oo.iiii ..oiiyii G.iiiiii GGiwwiii GGiwkiti GGiwwiii .GiiiNNN ..iyiNkw ..itiNkk ..nniiii ..nnnnin ...nnnnn ....nnnn ...oo... ...oo...')],
  ['Monday Monster', 'It is always my turn again.', M('...e...e .rreerre .rrrrrrr .rrrrrrr .wwwwwww .wkkwwww .wwkkwww .wwkkwww .wwwwwww .wwkkkkk .wkwkwkw .wwkkkkk .wwwwwww .WWWWWWW ...kk... ..kkk...')],
  ['Captain Excuse', 'It looks like rain. Better not.', M('....BBBB ..BBBBBB .BBBBwkw BBBBBBww yyyyyyyy ..ssssss ..swwsss ..swkssS ..ssssss ..NNNNNN ..NNNkkk ...NNNNN .rrryNNN rrrryrrr s.rryrrr ..NN....')],
  ['Soreness Golem', 'You will feel me tomorrow.', M('....eeee ...eeeee ...eEeee ...eooee ...eeeee ...eekkk EE.eeeee eeeeeeEe eeeEeeer eEe.eerr ee..eEer ee..eeee EE..EEEE ...eee.. ...eEe.. ..EEEE..')],
  ['Sugar Slime', 'Sticky sticky sticky!', M('.......y ......yy .......t .....ttt ....tttt ...ttwwt ..tttttt ..twwwtt .ttwkktt .ttwkktt .ttttttt tttttkkk ttttttkr ttttttkk ttTTtttt TTTTTTTT')],
];
// Name, how rare, picture
export const PETS = {
  cat: ['Gym cat', 'Rare', M('.oo... .oio.. .ooooo .okkoo .okkoo .ooooi .wwooo ..oooo ..oooo ..owww ..owww ..oo.o')],
  dog: ['Good dog', 'Rare', M('..nnnn .Nnnnn NNnnnn NNkknn NNkknn .Nwwwk ..nwwi ..nnnn ..rrrr ..nwww ..nwww ..nn.n')],
  duck: ['Lucky duck', 'Rare', M('...... ...yyy ..yyyy ..ykyy ..yyoo ...yoo ..yyyy .yyyyy .yYyyy .yYyyy ..yyyy ...o..')],
  penguin: ['Cool penguin', 'Rare', M('...BBB ..BBBB ..BwwB ..Bkww ..Bwoo ..BBww .BBwww .BBwww .B.www .B.www ..Bwww ..oo..')],
  ghost: ['Tiny ghost', 'Epic', M('...www ..wwww .wwwww .wkkww .wkkww .iwwww .wwwwk .wwwww .wwwww .wwwww .wwwww .w.ww.')],
  robot: ['Spotter bot', 'Epic', M('.....r .....e ..eeee .eeeee .ettee .ettee .eeeee .eekkk ..eeee .EeeEy .E.eee ..EE..')],
  dragon: ['Baby dragon', 'Legendary', M('..y... ..gy.. ..gggg .ggggg .gkkgg .gkkgg .ggggG P.gggg PPgggg PPgyyy .Pgyyy ..gg..')],
};
export const HATS = {
  cap: ['Red cap', 'Rare'], beanie: ['Bobble hat', 'Rare'], phones: ['Headphones', 'Rare'], cowboy: ['Cowboy hat', 'Rare'], flower: ['Flower crown', 'Rare'],
  top: ['Top hat', 'Epic'], pirate: ['Pirate hat', 'Epic'], viking: ['Viking helmet', 'Epic'], wizard: ['Wizard hat', 'Legendary'], halo: ['Halo', 'Legendary'],
};
export const LOOT = { ...Object.fromEntries(Object.entries(HATS).map(([k, v]) => ['hat:' + k, v])), ...Object.fromEntries(Object.entries(PETS).map(([k, v]) => ['pet:' + k, v])) };
export const pet = (id, size = 48) => Object.hasOwn(PETS, id) ? pix(PETS[id][2], size, 'pet') : '';
const CHEST = [M('........ ........ ..nnnnnn .nNNNNNN nNnnnnnn nNnnnnnn yyyyyyyy nNnnnnyy nNnnnnyk nNnnnnyy nNnnnnnn nNnnnnnn yyyyyyyy'), M('.nnnnnnn nNNNNNNN nNnnnnnn yyyyyyyy kkkkkyyy kkkyywww kyywwwww yyyyyyyy nNnnnnyy nNnnnnyy nNnnnnnn nNnnnnnn yyyyyyyy')];
export const chest = (open, size = 176) => pix(CHEST[open ? 1 : 0], size, open ? '' : 'shut');
export const SHAKE = [M('..kk .rrr rrrr .www .wii .wii .iii .iii .iii ..ii'.replace(/\S+/g, r => r.padEnd(4, '.'))), M('..kk .YYY YYYY .www .wyy .wyy .yyy .yyy .yyy ..yy'.replace(/\S+/g, r => r.padEnd(4, '.')))];

export const FOODS = ['.oooo oowoo ooooo ggggg rrrrr NNNNN ooooo .oooo', '..... wwwww wwwww wwwyy wwyyy wwwyy wwwww .wwww', '...gg .gglg gglgg grggg wwwww Wwwww .wwww ..www', '..... ..W.W ...W. wwwww wNNNN wwwww wwwww .wwww', '.OOOO OyyyO yyryy yyyyy .yyry .yyyy ..yyy ....y'].map(M);

// Every week ends the same way: a quick warm-up game, then a boss. The warm-ups come round in this order.
export const GAMES = [
  ['catch', 'Catch the shakes', 'Slide your character to catch the falling shakes. Gold ones count for three.'],
  ['rope', 'Skipping rope', 'Tap to jump as the rope reaches your feet.'],
  ['smash', 'Plate smash', 'Tap as fast as you can to break the stack.'],
];
// People who cook with someone sometimes get this as the warm-up instead.
export const RUSH = ['rush', 'Dinner rush', 'You and your partner run the kitchen. Tap each customer as they pop up to serve their order.'];
// Picked from the date, so it doesn't change if the app is closed, and both partners get it the same week.
// Never two weeks running.
const coin = week => { let h = 2166136261; for (const c of week) h = Math.imul(h ^ c.charCodeAt(0), 16777619); h = Math.imul(h ^ h >>> 16, 2246822507); h = Math.imul(h ^ h >>> 13, 3266489909); return ((h ^ h >>> 16) >>> 0) / 2 ** 32 < .55; };
export const isRush = week => coin(week) && !coin(new Date(Date.parse(week) - 6048e5).toISOString().slice(0, 10));
// n = weeks already won. Each week has the next boss in the list, and it all gets a little quicker over time.
export function stageFor(n, rush) {
  const [id, name, how] = rush ? RUSH : GAMES[n % GAMES.length], b = BOSSES[n % BOSSES.length];
  return { n, id, name, title: name, how, round: Math.floor(n / 4), boss: b, foe: `${b[0]}${n >= BOSSES.length ? ' returns' : ''}` };
}
export const bossOf = s => ({ ...s, id: 'boss', title: s.foe, how: 'Tap when the marker is in the green. Gold is a critical hit.' });
// Bonus EXP always, and sometimes something to wear or a pet. Never a repeat, and never a third empty chest in a row.
export const CHANCE = .4;
const WEIGHT = { Rare: 6, Epic: 3, Legendary: 1 };
export function openChest(score, owned, empties, rnd = Math.random) {
  const left = Object.keys(LOOT).filter(k => !owned.includes(k)), xp = 50 + Math.round(Math.max(0, Math.min(1, score)) * 10) * 10;
  if (!left.length || !(empties >= 2 || rnd() < CHANCE)) return { xp, item: null };
  const w = left.map(k => WEIGHT[LOOT[k][1]]); let r = rnd() * w.reduce((a, b) => a + b, 0);
  return { xp, item: left[Math.max(0, w.findIndex(x => (r -= x) < 0))] };
}
