// The end-of-week bonus stages: bosses, pets, hats and what a chest can drop.
// Art is written as half a picture and mirrored, one letter per pixel.
export const INK = { k: '#191926', w: '#f4f4e8', W: '#b9bccf', r: '#e0344c', R: '#8f1c30', g: '#5cc25a', G: '#2f7d3c', b: '#4f8be8', B: '#2a4d9e', y: '#ffcb3d', Y: '#c98a12', o: '#f08a3c', O: '#b5561c', n: '#a8713f', N: '#6b4224', s: '#f2c29a', S: '#c98d62', e: '#9aa0bd', E: '#5d6383', p: '#8a5bd0', P: '#54358c', i: '#f58ac0', I: '#b84a86', t: '#4fd6c8', T: '#23897f', l: '#d4f04a' };
const mirrored = rows => rows.map(r => r + [...r].reverse().join(''));
export function pix(rows, size, cls = '', ink = null) {
  const by = {}, w = rows[0].length, h = rows.length;
  rows.forEach((r, y) => { for (let x = 0; x < w;) { const c = r[x]; let n = 1; while (r[x + n] === c) n++; if (INK[c]) by[c] = (by[c] || '') + `M${x} ${y}h${n}v1h-${n}z`; x += n; } });
  return `<svg class="pix ${cls}" width="${size}" height="${Math.round(size * h / w)}" viewBox="0 0 ${w} ${h}" shape-rendering="crispEdges" aria-hidden="true">${Object.entries(by).map(([c, d]) => `<path fill="${INK[ink?.[c] || c]}" d="${d}"/>`).join('')}</svg>`;
}
// The 16-bit look, for anyone who has picked it under More. app.js sets it.
let hd = null;
export const setHd = f => { hd = f; }, hd16 = () => hd;
// An object by name, in whichever art style is on
export const prop = (name, rows, size, cls = '', ink = null) => hd?.prop(name, size, cls) || pix(rows, size, cls, ink);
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
// Bosses too big for one person: you and your cooking partner wear them down together.
export const TEAM = [
  ['Burgerzilla', 'I will have you BOTH with fries!', M('....oooooo ..oooooooo .oowooooow .ooookkooo ooookwkooo ooookkkooo glgglggglg rrrrrrrrrr NNNNNNNNNN yyNyyyNNyy .kkkkkkkkk .kwkwkwkwk .kkkkkkkkk oooooooooo .ooooooooo ..NN......')],
  ['The Procrastinator', 'Later. Much, much later.', M('....eeeeee ..eewwwwww .eewwwwwww .ewkkwwwww eewwkkwwww eewwwkkwww eewwkkkwww eewwkkkwwr eewwwwwwwr eewwwwwwww .ewwkkkkkk .ewwkwkwkw ..ewwkkkkk ..eewwwwww ...EEeeeee ..EEE.....')],
  ['Kraken of Cramps', 'Eight arms, eight stitches!', M('....pppppp ..pppppppp .ppppppppp .ppyyypppp .ppykkpppp .ppykkpppp .ppppppppp ..pppkkkkk ..ppkwkwkw .ppppppppp pp.pp.pp.p p..pp.pp.p pi.pi.pp.i .p..p..p.p pp.pp.pp.p i...i..i.i')],
  ['Count Slackula', 'I vant you to skip a veek!', M('R......... RR..kkkkkk RRRkkkkkkk RRRkkwwwwk RRkwwwwwww R.wwkkkwww R.wwwrkwww R.wwwwwwww RRwwwkkkkk RRRwwkwkkk RRRRwwwwww RRRRRwwwww RRRRkkkrrr RRRRkkkwww RRR.kkkwww R...kk....')],
];
// Everyone's own companion. It hatches after the first full week and grows with the weeks after that. It never shrinks.
const GROW = [[0, 'Egg', M('....ww ...www ..wwww ..wggw .wwggw .wwwww .gwwww ggwwww ggwwwg .wwwgg ..wwww ...www')], [1, 'Hatchling', M('...ggg ..gggg .ggggg .gkkgg .gkkgg .ggggk .ggggg w.ww.w wwwwww .wwwww ..wwww ...www')], [4, 'Little one', M('..y... ..yggg ..gggg .ggggg .gkkgg .gkkgg .ggggk ..gggg .ggyyy .ggyyy ..gyyy ..gg..')],
  [8, 'Big one', M('..y.... ..yy.gg ..ggggg .gggggg .gkkggg .gkkggg .ggggGg .gggkkk ..ggkwk gggyyyy .ggyyyy ..gyyyy ..ggggg ..GG...')], [16, 'Great dragon', M('...y..... ...yy..gg ...gggggg ..ggggggg ..gkkgggg G.gkkgggg GGggggGgg GGgggkkkk GGGggkwkw .GGgggggg ..ggyyyyy .gggyyyyy gg.gyyyyy ...gggggg ...ggg... ...GGG...')]];
const TINT = [null, { g: 'b', G: 'B' }, { g: 'i', G: 'I' }, { g: 'o', G: 'O' }];
export const EGGS = TINT.length;
export const stageOf = weeks => GROW.filter(s => weeks >= s[0]).pop();
export const nextGrow = weeks => GROW.find(s => s[0] > weeks);
export const buddy = (weeks, egg, size = 48) => { const s = stageOf(weeks), k = s[0] === 0 ? .8 : Math.min(1.25, .8 + weeks * .025); return prop(`buddy:${GROW.indexOf(s)}:${egg % EGGS}`, s[2], Math.round(size * k * s[2][0].length / 12), 'pet', TINT[egg % EGGS]); };
// Name, how rare, picture, and where it goes in the room
export const DECOR = {
  plant: ['Lucky plant', 'Rare', M('...g.. .g.ggg gggggg .ggGgg ..gGGg ...GGG .nnnnn .NNNNN ..nnnn ..nnnn'), 'left'], bells: ['Kettlebells', 'Rare', M('..eee ..e.. .EEEE EEEEE EErrr EEEEE .EEEE'), 'left'], tank: ['Fish tank', 'Epic', M('eeeeeeee ebbbbbbb ebbobbbb eboobbbb ebbobbbb ebbbbgbb ebbbbggb eyyyyyyy eeeeeeee .NN.....'), 'left'],
  lamp: ['Gold lamp', 'Rare', M('...y ..yy .yyy yyyy yyyy ...e ...e ...e ...e ...e ...e .eee'), 'right'], arcade: ['Arcade machine', 'Legendary', M('.rrrrr .rrrrr .ryyyy .rkkkk .rktkk .rkkkt .rkkkk rrrrrr rreyey rrrrrr .bbbbb .bbbbb .bbbbb .bbbbb'), 'right'],
  poster: ['Gym poster', 'Rare', M('wwwww wbbbb wbbss wbbss wrrrr wbrrr wbbrr wwwww'), 'wall'], trophy: ['Trophy shelf', 'Epic', M('.yyyyy y.yyyw y.yyyy .yyyyy ...yyy ....yy ....yy ..YYYY NNNNNN'), 'wall'], disco: ['Disco ball', 'Epic', M('...e ...e ..ew .ewt eptw etwi .ewp ..et'), 'sky'],
};
// The world map: one area every four weeks, then round again.
const PROP = { tree: M('...g ..gg .ggG .ggg gggG gggg ...N ...N'), palm: M('gg.. .ggg g.gN ...N ...N ...N'), rock: M('..ee .eee eeeE eeEE'), peak: M('....w ...ww ..eeW .eeeE eeeEE eeEEE'), tower: M('.e.e .eee .eke .eee .eee .ekk'), cactus: M('...g g..g g..g gggg ...g ...g'), shroom: M('..rr .rwr rrrr rwrr ..ww ..ww'), ice: M('...t ..tt ..tw .ttt .tTT ..TT'), pine: M('...w ..ww ..Gg .wwg .GGg ...N'), star: M('...y yyyy .yyy .yyy .y..'), moon: M('.eee eeEe eeee eEee .eee') };
export const AREAS = [['Gym Town', '#3f7f4c', '#4f9a5c', 'tree tree rock tree'], ['Sunny Beach', '#d3ab62', '#e6c784', 'palm rock palm palm'], ['Misty Mountains', '#66748a', '#7b8aa1', 'peak peak pine peak'], ['Iron Castle', '#463c5e', '#584c74', 'tower rock tower tower'], ['Dusty Desert', '#bd7f42', '#d39a5c', 'cactus rock cactus cactus'], ['Mushroom Woods', '#2c5747', '#3a6f5b', 'shroom tree shroom shroom'], ['Frozen Lake', '#8db6d2', '#b3d3e6', 'pine ice ice pine'], ['Outer Space', '#17172f', '#2d2d55', 'star moon star star']];
export const STOPS = [[13, 66], [37, 36], [62, 68], [86, 38]]; // per cent across and down
export const areaOf = week => { const i = Math.floor(week / 4); return { i, name: AREAS[i % AREAS.length][0] + (i >= AREAS.length ? ` ${Math.floor(i / AREAS.length) + 1}` : '') }; };
export const decor = (id, size, cls = '') => prop(`room:${id}`, DECOR[id][2], size, cls);
export function land(i) {
  if (hd) return `<img class="land" src="hd/${hd.kind === 'mix' ? 'mix-' : ''}map${i % AREAS.length}.png" alt="">`;
  const [, a, b, props] = AREAS[i % AREAS.length], spots = [[12, 6], [60, 4], [30, 44], [76, 46]];
  const bits = [...Array(16)].map((_, k) => `<path fill="${b}" d="M${(k * 37 + i * 11) % 98} ${(k * 23 + i * 7) % 58}h3v1h-3z"/>`).join(''), dots = STOPS.slice(1).map(([x, y], k) => { const [u, v] = STOPS[k]; return [...Array(7)].map((_, d) => `<path fill="#f4f4e8" d="M${Math.round(u + (x - u) * (d + .5) / 7)} ${Math.round((v + (y - v) * (d + .5) / 7) * .6)}h2v2h-2z"/>`).join(''); }).join('');
  return `<svg class="land" viewBox="0 0 100 60" shape-rendering="crispEdges" aria-hidden="true"><path fill="${a}" d="M0 0h100v60H0z"/>${bits}${dots}${props.split(' ').map((p, k) => pix(PROP[p], 12).replace('<svg ', `<svg x="${spots[k][0]}" y="${spots[k][1]}" `)).join('')}</svg>`;
}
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
  cap: ['Red cap', 'Rare'], beanie: ['Bobble hat', 'Rare'], phones: ['Headset', 'Rare'], cowboy: ['Cowboy hat', 'Rare'], flower: ['Flower crown', 'Rare'],
  top: ['Top hat', 'Epic'], pirate: ['Pirate hat', 'Epic'], viking: ['Viking helmet', 'Epic'], wizard: ['Wizard hat', 'Legendary'], halo: ['Halo', 'Legendary'],
};
export const LOOT = { ...Object.fromEntries(Object.entries(HATS).map(([k, v]) => ['hat:' + k, v])), ...Object.fromEntries(Object.entries(PETS).map(([k, v]) => ['pet:' + k, v])), ...Object.fromEntries(Object.entries(DECOR).map(([k, v]) => ['room:' + k, v])), 'pet:buddy': ['Dragon egg', 'Very rare'] };
export const EGG = 'pet:buddy';
export const PRICE = { Rare: 300, Epic: 500, Legendary: 900 };
export const pet = (id, size = 48) => Object.hasOwn(PETS, id) ? prop(`pet:${id}`, PETS[id][2], size, 'pet') : '';
const CHEST = [M('........ ........ ..nnnnnn .nNNNNNN nNnnnnnn nNnnnnnn yyyyyyyy nNnnnnyy nNnnnnyk nNnnnnyy nNnnnnnn nNnnnnnn yyyyyyyy'), M('.nnnnnnn nNNNNNNN nNnnnnnn yyyyyyyy kkkkkyyy kkkyywww kyywwwww yyyyyyyy nNnnnnyy nNnnnnyy nNnnnnnn nNnnnnnn yyyyyyyy')];
export const chest = (open, size = 176) => prop(`chest:${open ? 1 : 0}`, CHEST[open ? 1 : 0], size, open ? '' : 'shut');

// Punch bag: at rest, dented by a straight, and dented low by an uppercut
const bag = dent => ['.......kk.......', '......k..k......', '.....k....k.....', '....k......k....', '.kkkkkkkkkkkkkk.', ...Array.from({ length: 28 }, (_, y) => { const n = dent === 1 ? [0, 0, 0, 1, 2, 4, 5, 4, 2, 1][y] || 0 : dent === 2 ? [1, 2, 4, 5, 4, 2, 1][y - 17] || 0 : 0; const star = { 12: 'y', 13: 'yyy', 14: 'yyyyyyy', 15: 'yyyyy', 16: 'yy.yy' }[y]; let row = 'b'.repeat(11 - n) + 'BBB'; if (star) { const at = Math.floor(row.length / 2 - star.length / 2); row = row.slice(0, at) + star.replace('.', 'b') + row.slice(at + star.length); } return '.'.repeat(1 + n) + row + '.'; }), '.kkkkkkkkkkkkkk.', '..BBBBBBBBBBBB..'];
export const BAG = [bag(0), bag(1), bag(2)];
export const BELL = ['...wwww...', '..w....w..', '..w....w..', '..wwwwww..', '.wwwwwwww.', 'wwwrrrrwww', 'wwwrwwrwww', 'wwwrrrrwww', '.wwwwwwww.', '..wwwwww..'];
export const DISC = ['...rrrr...', '.rrrrrrrr.', '.rrwwwwrr.', 'rrw....wrr', 'rrw.ww.wrr', 'rrw.ww.wrr', 'rrw....wrr', '.rrwwwwrr.', '.rrrrrrrr.', '...rrrr...'];
export const COIN = ['..yyyy..', '.yyyyyy.', 'yywyyyYy', 'yywyyyYy', 'yywyyyYy', 'yywyyyYy', '.yyyyyy.', '..YYYY..'];
// Street run: things to jump over, slide under and smash
export const BIN = ['...EEEE...', '.eeeeeeee.', 'eeeeeeeeee', '.WWWWWWWW.', '.WEWEEWEW.', '.WEWEEWEW.', '.WEWEEWEW.', '.WEWEEWEW.', '.WEWEEWEW.', '..WWWWWW..'];
export const HYDRANT = ['...yy...', '..rrrr..', '.rrrrrr.', '.RRRRRR.', '..rrrr..', 'yyryyryy', 'yyryyryy', '..rrrr..', '..rrrr..', '.RRRRRR.'];
export const CRATE = [...Array(2)].flatMap(() => ['nnnnnnnnnn', 'nNNNNNNNNn', 'nnnNNNNNNn', 'nNnnNNNNNn', 'nNNNnnNNNn', 'nNNNNNnnNn', 'nnnnnnnnnn']);
export const SIGN = ['EEEEEEEEEEEEEEEEEE', 'EkkkkkkkkkkkkkkkkE', 'EkttttktktktkkktkE', 'EktkkkktktkttkttkE', 'EktkttktttktktktkE', 'EktkktkktkktkkktkE', 'EkttttkktkktkkktkE', 'EkkkkkkkkkkkkkkkkE', 'EEEEEEEEEEEEEEEEEE'];
export const SHOE = ['wwww.......', 'rrrw.......', 'rrrrw......', 'rrrrrww....', 'rrrrrrrwww.', 'rrrrrrrrrrr', 'wwwwwwwwwww', '.kk..kk..k.'];
export const CROSSED = ['ww.......ww', '.rr.....rr.', '..rr...rr..', '...rr.rr...', '....rrr....', '...rr.rr...', '..rr...rr..', '.rr.....rr.', 'ww.......ww'];
export const DOUBLE = ['...w...', '..www..', '.wwwww.', 'wwwwwww', '...w...', '..www..', '.wwwww.', 'wwwwwww', '..www..', '..www..'];
export const SHIELD = ['wwwwwwwwwww', 'wbbbbwbbbbw', 'wbbbbwbbbbw', 'wbbbbwbbbbw', 'wwwwwwwwwww', 'wbbbbwbbbbw', '.wbbbwbbbw.', '..wbbwbbw..', '...wbwbw...', '....www....'];
export const POW = ['.....o......', '.o..oo..oo..', '..ooyyoooo..', '..oyyyyyo...', 'ooyywwyyyoo.', '.oyywwwyyooo', '..oyywwyyo..', '.ooyyyyyyoo.', '.o.ooyyoo.o.', '....oo.oo...', '....o...o...'];
export const GLOVE = ['....rrrrrr..', '...rrrrwwrr.', 'ww.rrrrrrwrr', 'wwrrrrrrrrrr', 'wwrRRRRrrrrr', 'wwrRrrrRrrrr', 'wwrrRRRrrrr.', '...rrrrrrr..'];
// Robot rumble, penalty saves and the big lift
export const BALL = ['...kkkk...', '.kkwwwwkk.', '.kwwwwwwk.', 'kkwwkkwwkk', 'kwwkkkkwwk', 'kwwkkkkwwk', 'kwwwkkwwwk', '.kwwwwwwk.', '.kkwwwwkk.', '...kkkk...'];
export const BOT = ['.........rr..', '.........E...', '..eeeeeeeee..', '..ekkkkkkee..', '..ekrkrkkee..', '..ekkkkkkee..', 'EEooooooooo..', '..eeeeeeeee..', '.EEEEEEEEEEE.', '.EkEEkEEkEEE.', '.EEEEEEEEEEE.', '..E.EE.EE.E..'];
export const DRONE = ['wwwww..wwwww', '..E......E..', '.eeyyyyyyee.', 'eeeeeeeeeeee', 'ekkkkkeeeeee', 'ekttkkeeeeEe', '.eeeeeeeeEe.', '..eeeeeeee..', '...E....E...'];
export const DISKS = ['r', 'b', 'y', 'g'].map(c => ['.' + c, ...Array(6).fill(c + c), '.' + c]);
// Wall climb, smoothie slash and hoop shots
export const HOLDS = ['r', 'y', 'g', 'p'].map((c, i) => [['..cccccc..', '.cccccccc.', 'cccckkcccc', 'cccckkcccc', '.cccccccc.', '...cccc...'], ['....ccccc.', '..cccccccc', 'cccckkcccc', 'cccckkccc.', '.cccccc...', '..ccc.....'], ['.ccccccc..', 'ccccccccc.', 'cccckkcccc', '.ccckkcccc', '.cc...cccc', '........c.'], ['...ccccc..', '.cccccccc.', 'cccckkcccc', '.ccckkcccc', '..ccccccc.', '....ccc...']][i].map(r => r.replaceAll('c', c)));
export const FRUIT = [['.....n.gg.', '.....ngg..', '.rrrrrrrr.', 'rrwrrrrrrr', 'rwrrrrrrrr', 'rrrrrrrrrR', 'rrrrrrrrRR', '.rrrrrrRR.', '..rrr.RR..'], ['n.........', 'yy........', 'yyy.......', 'yyyy.....n', '.yyyyyyyyy', '.YyyyyyyyY', '..YYyyyYY.', '....YYY...'], ['....gggg..', '..ooooog..', '.oooooooo.', 'oowooooooo', 'ooooooooOo', 'oooooooooO', 'ooOoooooOO', '.ooooooOO.', '..ooOOO...'], ['GgwrrrrrrwgG', 'GgwrkrrkrwgG', '.GgwrrrrwgG.', '.GggwrrwggG.', '..GggwwggG..', '....GGGG....'], ['.g..gg..g.', '..gggggg..', '...gggg...', '..yyYyyY..', '.yYyyYyyy.', '.YyyYyyYy.', '.yyYyyYyy.', '.yYyyYyyY.', '.YyyYyyYy.', '..yYyyYy..']];
export const CLOCK = ['yy...e...yy', 'yy.rrrrr.yy', '..rwwwwwr..', '.rwwwkwwwr.', '.rwwwkwwwr.', '.rwwwkkkwr.', '.rwwwwwwwr.', '..rwwwwwr..', '..errrrre..', '.e.......e.'];
export const BBALL = ['...oook...', '.koookook.', '.okookooo.', 'ookookooko', 'kkkkkkkkkk', 'ookookooko', 'ookookooko', '.okookooo.', '.koookook.', '...oook...'];
export const BOARD = ['www..', 'wwwE.', 'wwwE.', 'wwwE.', 'wrwE.', 'wrwE.', 'wrwE.', 'wwwE.', 'wwwE.', '...E.', '...E.', '...E.', '...E.', '...E.', '...E.', '...E.'];
export const HOOP = ['oooooooooooo', 'w.w.w..w.w.w', '.w.w.ww.w.w.', '.ww.w..w.ww.', '..w.w..w.w..', '..ww.ww.ww..'];
// Hockey shoot-out
// What the bosses throw about
export const CUSHION = ['yy........yy', 'yrrrrrrrrrry', '.riiiiiiiRR.', '.ryyyyyyyRR.', '.rrrrrrrrRR.', '.rrrryyrrRR.', '.rrrryyrrRR.', '.rrrrrrrrRR.', '.ryyyyyyyRR.', '.rRRRRRRRRR.', 'yRRRRRRRRRRy', 'yy........yy'];
export const TREAT = ['...iiiiii...', '..iiiyiiii..', '.iitiiiiwii.', 'iiiiikkiiyii', 'iyiikkkkiiiI', 'iiiikkkkitiI', 'iiwiikkiiiII', 'nIiiiiiyiIIn', '.nnIiInIInO.', '..nnnnnnnO..', '...nnnOOO...'];
export const ROCK = ['...eeeee...', '..eWWeeeee.', '.eWWeeeeEEe', 'eeeeekeEEEE', 'eeeeekkEEEE', 'eeeeeekEEEE', '.eeeEEkkEEE', '..EEEEEEEE.', '...EEEEEE..'];
export const GOO = ['..tttttttt..', '.twwttttttt.', 'ttwttttttTtt', 'tttttttttTTt', 'tTttTTttTTTt', 'tT.tT..tT.TT', 'T..tT..tT..T', '....T...T...'];
export const PUCK = ['..kkkkkk..', '.kEEEEEEk.', 'kkkkkkkkkk', 'kkkkkkkkkk', '.kkkkkkkk.', '..kkkkkk..'];
export const PADS = ['..nnnn.........wwwwww.', '.nnnnnn........wrrrrw.', '.nnNnnnwwww.wwwwwwwww.', '.nnnnnwwwwwwwwwwwwwwn.', '..nnn.wbbbwwbbbwwwwnn.', '......wwwwwwwwww...nn.', '......wrrrwwrrrw...nn.', '......wwwwwwwwww..nn..', '......wbbbwwbbbw..nn..', '......wwwwwwwwwwnnnn..', '......wwww..wwwwnnn...'];
export const TARGET = ['...rrrr...', '.rrwwwwrr.', '.rwwyywwr.', 'rwwwyywwwr', 'rwyyyyyywr', 'rwwyyyywwr', 'rwwyyyywwr', '.rwywwywr.', '.rrwwwwrr.', '...rrrr...'];
export const FOODS = ['.oooo oowoo ooooo ggggg rrrrr NNNNN ooooo .oooo', '..... wwwww wwwww wwwyy wwyyy wwwyy wwwww .wwww', '...gg .gglg gglgg grggg wwwww Wwwww .wwww ..www', '..... ..W.W ...W. wwwww wNNNN wwwww wwwww .wwww', '.OOOO OyyyO yyryy yyyyy .yyry .yyyy ..yyy ....y'].map(M);

// The mini games, played halfway through the week. They come round in this order. A boss ends the week.
export const GAMES = [
  ['run', 'Street run', 'Run the city streets. Tap Jump, Slide or Punch when it lights up, to clear what is in the way. Grab coins as you go. It gets faster!'],
  ['rope', 'Skipping rope', 'Tap each move as it lights up, before the rope comes round: jump, left foot, right foot, cross and double. It gets faster as you go.'],
  ['box', 'Boxing', 'Your coach calls the moves. Tap each spot when it lights up: left, right, hook, uppercut and duck.'],
  ['climb', 'Wall climb', 'Climb as high as you can. Tap the hold that lights up, right there on the wall, before you lose your grip. Later on, some of them move!'],
  ['bots', 'Robot rumble', 'The gym robots have gone haywire! Punch the ones in the air, kick the ones on the ground, and hit both sides when two come at once.'],
  ['slash', 'Smoothie slash', 'Swipe through the fruit to slice it for smoothies. Catch two or three in one swipe if you can, and leave the alarm clocks alone!'],
  ['goal', 'Penalty saves', 'You are in goal. Tap the spot the ball is heading for, on the buttons or on the goal itself. Watch out for the ones that swerve!'],
  ['hoop', 'Hoop shots', 'Press and hold anywhere to wind up your shot, then let go in the green. The gold in the middle is worth three!'],
  ['lift', 'Big lift', 'Get the bar over your head: tap Pull, Dip and Press as they light up. If it tips, tap Left or Right to level it. Every lift gets heavier.'],
  ['hockey', 'Ice hockey', 'A shoot-out on ice, and this week’s boss is in goal! Flick the puck up at the net, aim for the gap, and hit the star to score double.'],
];
// People who cook with someone sometimes get this as the warm-up instead.
export const DASH = ['dash', 'Dinner dash', 'You and your partner are in the kitchen. Customers walk in and yell what they want. Tap that dish to serve it.'];
// Picked from the date, so it doesn't change if the app is closed, and both partners get it the same week.
// Never two weeks running.
const coin = week => { let h = 2166136261; for (const c of week) h = Math.imul(h ^ c.charCodeAt(0), 16777619); h = Math.imul(h ^ h >>> 16, 2246822507); h = Math.imul(h ^ h >>> 13, 3266489909); return ((h ^ h >>> 16) >>> 0) / 2 ** 32 < .55; };
export const isDash = week => coin(week) && !coin(new Date(Date.parse(week) - 6048e5).toISOString().slice(0, 10));
export const kitchen = week => isDash(week) ? DASH : null;
// n = weeks already won. Each week has the next boss in the list, and it all gets a little quicker over time.
export function stageFor(n, meal) {
  const [id, name, how] = meal || GAMES[n % GAMES.length], b = BOSSES[n % BOSSES.length];
  return { n, id, name, title: name, how, round: Math.floor(n / 4), boss: b, foe: `${b[0]}${n >= BOSSES.length ? ' returns' : ''}` };
}
export const bossOf = s => ({ ...s, id: 'boss', title: s.foe, how: 'Tap each lane as its exercise lands. Gold ones are your new bests and hit twice as hard. When the boss attacks, tap Block, Duck or Counter!' });
// Coins always, and sometimes something to wear or a pet. Never a repeat, and never a third empty chest in a row.
export const CHANCE = .4;
const WEIGHT = { Rare: 6, Epic: 3, Legendary: 1 };
// The dragon egg only comes from a weekly chest. It starts out rare, and every chest without it makes the next one a little likelier.
export const eggChance = opened => Math.min(.5, .08 + opened * .02);
export function openChest(score, owned, empties, rnd = Math.random, egg = 0) {
  const left = Object.keys(LOOT).filter(k => !owned.includes(k) && k !== EGG), coins = 50 + Math.round(Math.max(0, Math.min(1, score)) * 10) * 10;
  if (egg && !owned.includes(EGG) && rnd() < egg) return { coins, item: EGG };
  if (!left.length || !(empties >= 2 || rnd() < CHANCE)) return { coins, item: null };
  const w = left.map(k => WEIGHT[LOOT[k][1]]); let r = rnd() * w.reduce((a, b) => a + b, 0);
  return { coins, item: left[Math.max(0, w.findIndex(x => (r -= x) < 0))] };
}
