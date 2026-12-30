// The 16-bit look, and the blend of 8-bit and 16-bit. Bodies were drawn ahead of time (hd/art.json and hd/blend.json); heads, hats and colours are put on here, so every look still works.
import { drawGear, season, ICE } from './sprites.js';

let art = null, mix2 = false; // mix2: the blend is showing
const ARTS = {};
const BACK = ['alley', 'beach', 'temple', 'castle', 'desert', 'woods', 'ice', 'moon']; // one for each area of the map
const ROOM = { city: 'city', beach: 'beach', dojo: 'temple', castle: 'castle', moon: 'moon' };
export async function loadHd(kind = '16') {
  const name = kind === 'mix' ? 'blend' : 'art';
  if (!ARTS[name]) { const r = await fetch(`hd/${name}.json`); if (!r.ok) throw new Error('no art'); ARTS[name] = await r.json(); }
  art = ARTS[name]; mix2 = kind === 'mix'; cache.clear(); FIXED = mix2 ? FIXED2 ||= things() : FIXED16;
  if (globalThis.document) for (const f of [...BACK, 'gym', 'city', 'kitchen', ...BACK.map((_, i) => `map${i}`), 'run-far', 'run-near', 'run-road', 'wall']) fetch(`hd/${mix2 ? 'mix-' : ''}${f}.png`).catch(() => {}); // so they are there offline too
  return { kind, sprite: hdSprite, foe, hasFoe, prop, back: BACK, hands, wide: (id, fem) => (fem ? art.fem : art.man)[id].w };
}
// Where both hands are in one picture of a pose, as parts of its width.
const hands = (id, i, fem) => { const p = (fem ? art.fem : art.man)[id]; return p.f[i].W.map(([x, y]) => [x / p.w, y / p.w]); };

/* ---------- colours: an outline, a line, then shade, base, light and shine ---------- */
const rgb = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16)), hex = c => '#' + c.map(v => Math.round(v).toString(16).padStart(2, '0')).join('');
const mix = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t);
const DARK = [18, 6, 16];
const ramp = base => { if (mix2) return flat(base); const c = rgb(base); return [DARK, mix(c, [30, 0, 50], .72), mix(c, [70, 0, 70], .42), c, mix(c, c[2] > c[0] + 60 ? [130, 225, 255] : [255, 236, 150], .42), mix(c, [255, 255, 255], .7)]; };
// The blend has four flat colours for each thing: a line, shade, base and light
const flat = base => { const c = rgb(base), sh = mix(c, [40, 4, 56], .38), li = mix(c, c[2] > c[0] + 40 ? [214, 232, 255] : [255, 236, 196], .38); return [[20, 8, 12], mix(c, [30, 0, 40], .55), sh, c, li, li]; };
const list = s => s.split(' ').map(rgb);
const SKIN = ['#120610 #6c2c2c #d08468 #f8c8a0 #ffe8cc #ffffff', '#120610 #682420 #c46c40 #f4b078 #ffdcac #fff4d8', '#120610 #58201c #a85830 #dc9458 #f8c488 #ffe8bc', '#120610 #401818 #7c3c24 #b4703c #dc9c60 #f4c890', '#120610 #2c1014 #54281c #84502c #ac7444 #d0a070', '#120610 #200c10 #381c18 #5c3824 #805438 #a87c58'].map(list);
const HAIR = ['#0c0610 #181020 #1c1828 #302c44 #5c5c80 #9094b8', '#120610 #200c14 #38181c #643020 #a05c30 #d89858', '#120610 #34140c #683018 #a45c24 #dc9840 #fcd078', '#120610 #58300c #b07018 #f0bc30 #ffec78 #fffcd0', '#120610 #440c0c #8c2010 #d84c20 #fc8c40 #ffc888', '#120610 #282840 #60647c #9ca0b4 #d4d8e4 #ffffff'].map(list);
const SKIN2 = ['#14080c #a86850 #d89078 #ffd8bc #fff0dc #fff0dc', '#14080c #b46c4c #cc8660 #f4bc94 #ffdcb8 #ffdcb8', '#14080c #8c4c30 #a8643c #dc9c68 #f8c890 #f8c890', '#14080c #5c2c20 #7c4428 #b47848 #d8a06c #d8a06c', '#14080c #3c1c18 #542c1c #845230 #ac7848 #ac7848', '#14080c #28100f #3c2018 #5c3a26 #805a3c #805a3c'].map(list);
const HAIR2 = ['#14080c #18141e #201c2c #38344c #5c5878 #5c5878', '#14080c #341a18 #3c201a #6c3e28 #9c6238 #9c6238', '#14080c #4c2414 #683418 #a06430 #d09448 #d09448', '#14080c #8c5418 #b07828 #e8b848 #ffe488 #ffe488', '#14080c #701c10 #8c2c18 #d05428 #f88c4c #f88c4c', '#14080c #50546c #6c7088 #a8acbc #dcdfe8 #dcdfe8'].map(list);
const things = () => Object.fromEntries(Object.entries({ wrap: '#e8e8f8', shoe: '#e8e8f4', sole: '#d82838', belt: '#f0f0fc', boot: '#8c5028', gold: '#f8c020', yellow: '#fcc828', steel: '#a0b0c8', iron: '#4c5470', pad: '#b84c30', teal: '#30a898', wood: '#b87838', ball: '#f08028', blue: '#3088e8', green: '#38a850', lime: '#c0e838', lens: '#98dcfc', purple: '#8048c0', white: '#ececf8', dark: '#383850', rope: '#fcc828', glove: '#e03038', pink: '#f050a8', suit: '#3c4c94', shirt: '#f0f0fc', cargo: '#8c8450', grey: '#b0b4c8', mohk: '#f850a8', print: '#fcc828', print2: '#8c4820', eyew: '#ffffff' }).map(([k, v]) => [k, ramp(v)]));
const FIXED16 = things(); let FIXED = FIXED16, FIXED2 = null;
const SHIRT = { upperA: '#e42c34', fullA: '#e42c34', push: '#e42c34', lowerA: '#2c80f0', fullB: '#2c80f0', pull: '#2c80f0', him: '#2c80f0', upperB: '#f88c1c', fullC: '#f88c1c', lowerB: '#30b058', legs: '#30b058', her: '#e868d8', chef: '#f0f0fc', act: '#a848c8' };
const SHIRT2 = { '#e42c34': '#f04450', '#2c80f0': '#4c98f0', '#f88c1c': '#fc9c3c', '#30b058': '#48b868', '#a848c8': '#a868dc', '#3454c8': '#5474cc', '#50547c': '#5c6494', '#d82838': '#f04450' }; // the same colours, a little softer
const FIT = { neon: ['#30f890', '#f830a0', '#fff040'], stripe: ['#f0f0fc', '#d82038'], gold: ['#282838', '#f8c020', '#f8c020'], cape: ['#2c68e8', '#2c68e8', '#f8c020'], ninja: ['#383c60', '#383c60', '#787ca0'], space: ['#f0f0fc', '#d0d4ec', '#f08028'], crown: ['#8030c0', '#f0f0fc', '#f8c020'] };
// The names the 8-bit hats use
const GEAR = { santa: 'glove', white: 'white', white2: 'grey', plate: 'yellow', plate2: 'gold', water: 'blue', ink: 'dark', lime: 'lime', bat: 'wood', leaf: 'green', party: 'pink', metal: 'steel', witch: 'purple', bball: 'ball', shirt: 'tank' };

/* ---------- heads ---------- */
const K = { k: ['skin', 0], r: ['skin', 1], t: ['skin', 2], u: ['skin', 3], v: ['skin', 4], w: ['skin', 5], W: ['eyew', 5], G: ['grey', 3], q: ['dark', 0], i: ['iris', 2], I: ['iris', 4], h: ['hair', 1], H: ['hair', 2], R: ['glove', 2] };
const face = (x, y, s) => ({ x, y, rows: s.trim().split(/\s+/) });
// Turned slightly towards you, looking right
const SIDE = face(-7, -6, `
..uuuuuuuuuu..
.tuuvvvvvvvvu.
.tuuvvvvvvvvvu
ttuuvvvvvvvvvu
tutuhhvvvvvvhh
uttuuhhhhvvhhk
utruuuqqqqvqqk
.tuuuWWiqvWiqu
..tuuuWiqvWiqu
..tuuuuuuvvuuu
..ttuuuuuvvtuu
...ttuuuuuuuu.
....ttuuqqqu..
.....ttuuuu...
.......tuu....`);
const FRONT = face(-7, -6, `
..uuuuuuuuuu..
.tuuvvvvvvuut.
.tuvvvvvvvvut.
.tuvvvvvvvvut.
tuhhvvvvvvhhut
uuuhhhvvhhhuut
tuuqqqvvqqquut
.uuWiqvvqiWuu.
.tuuiqvvqiuut.
.ttuuuvvuuutt.
.ttuuuttuuutt.
..ttuuuuuutt..
...ttuqquut...
....ttuuut....
......tt......`);
const FEM = { // rounder eyes with lashes, a finer brow
  side: face(-7, -6, `
..uuuuuuuuuu..
.tuuvvvvvvvvu.
.tuuvvvvvvvvvu
ttuuvvvvvvvvvu
tutuhhhhvvhhhu
uttuuuuuvvuuuu
utrqqqqqvvqqqk
.tuqWWiqvvWiqu
..tuWWiqvvWiqu
..tuWWiIvvWiIu
..ttuuuuvvuuu.
...ttuuuuuuuu.
....ttuuRRuu..
.....ttuuuu...
.......tuu....`),
  front: face(-7, -6, `
..uuuuuuuuuu..
.tuuvvvvvvuut.
.tuvvvvvvvvut.
.tuvvvvvvvvut.
tuhhhvvvvhhhut
uuuuuvvvvuuuut
tqqqqqvvqqqqqt
.uqiWWvvWWiqu.
.tqiWWvvWWiqt.
.tuIiWvvWiIut.
.ttuuuuuuuutt.
..ttuuuuuutt..
...ttuRRuut...
....ttuuut....
......tt......`) };
const BOSS = face(-8, -7, `
...uuuuuuuuuu...
..tuuvvvvvvvvu..
.ttuuvvvvvvvvvu.
.ttuuvvvvvvvvvu.
.tuuqqquuvvvqqu.
uttuuqqqquuqqqu.
utruuqWWqqqqWqk.
utruutWqqvvqWqk.
.ttuutttuvvutuu.
.ttuuuuuvvwvuuu.
.tttuuuuuuuttuu.
..ttuqqqqqqqqqu.
..ttuqWWWWWWWq..
..tttuqqqqqqqu..
...tttuuuuuuuu..
....tttuuuuu....
......ttuu......`);
// Hair is cut from shapes: an outline of spikes, then a light patch along the top of each
const P = s => s.trim().split(/\s+/).map(p => p.split(',').map(Number));
// Locks: base, bend, tip, bend, base. Drawn back to front, each with its own light and shade, so the hair reads as big swept clumps.
const LOCKS = {
  side: ['-8,-3 -11,4 -12,8 -6,6 -4,-2', '-7,-7 -14,-3 -18,3 -9,3 -4,-3', '-6,-11 -14,-11 -21,-6 -12,-3 -5,-4', '-2,-12 -11,-18 -18,-15 -13,-9 -5,-5', '3,-10 -4,-20 -11,-22 -9,-14 -5,-7', '7,-8 5,-18 -1,-23 -3,-15 -2,-7', '8,-5 13,-12 11,-18 4,-14 2,-6', '-7,-8 -9,-1 -6,5 -4,1 -2,-7', '-3,-10 -4,-3 0,1 2,-4 2,-9', '1,-10 2,-4 7,0 8,-5 7,-9'],
  front: ['-7,-3 -10,3 -11,7 -6,4 -4,-3', '6,-3 9,3 10,7 5,4 3,-3', '-6,-9 -13,-7 -18,0 -10,0 -4,-4', '5,-9 12,-7 17,0 9,0 3,-4', '-3,-12 -11,-16 -17,-11 -11,-6 -5,-5', '3,-12 10,-17 17,-13 11,-6 4,-5', '1,-10 -5,-20 -12,-20 -9,-12 -5,-7', '6,-9 6,-19 0,-24 -3,-15 -3,-7', '-7,-8 -9,-2 -6,4 -5,-1 -3,-8', '-4,-10 -6,-3 -2,1 0,-4 1,-9', '0,-10 0,-4 4,1 5,-4 5,-9', '4,-9 7,-4 6,4 8,-2 7,-7'],
};
const CUT = {
  short: { side: ['7,-4 9,-8 7,-11 3,-13 -3,-13 -8,-10 -10,-5 -9,0 -7,3 -6,1 -5,-3 -3,-5 1,-6 4,-5', ['5,-10 1,-12 -5,-10 -1,-9 4,-8', '-8,-6 -6,-8 -6,-4 -8,-2']], front: ['8,0 8,-7 6,-11 2,-13 -3,-13 -7,-11 -9,-7 -9,0 -7,0 -6,-4 -3,-6 0,-5 3,-6 6,-4 7,0', ['-5,-10 -1,-12 5,-10 1,-8 -4,-8']] },
  spiky: { side: ['8,-3 13,-8 8,-9 12,-15 5,-12 4,-20 -1,-13 -8,-19 -7,-12 -15,-14 -10,-8 -17,-5 -10,-3 -14,2 -8,1 -8,5 -5,1 -4,-2 -2,0 -1,-4 2,0 3,-4 6,-1 6,-4', ['4,-18 1,-12 4,-9 5,-12', '11,-14 6,-11 7,-8', '-7,-17 -5,-11 -1,-9 -2,-12', '-13,-13 -9,-8 -5,-7 -7,-11', '-15,-5 -10,-4 -7,-5 -10,-7']], front: ['8,-3 14,-6 9,-8 13,-14 6,-12 5,-20 0,-13 -6,-18 -6,-12 -14,-13 -9,-8 -15,-4 -8,-3 -9,2 -6,-1 -5,-4 -3,-1 -1,-5 1,-1 3,-5 5,-2 6,-4 7,1', ['4,-18 1,-12 3,-9 5,-12', '11,-13 6,-11 7,-8', '-5,-16 -4,-11 -1,-9 -2,-12', '-12,-12 -8,-8 -5,-7 -6,-11']] },
  long: { side: ['8,-3 10,-8 6,-13 -1,-16 -8,-13 -12,-7 -12,1 -15,8 -11,8 -13,14 -8,11 -6,14 -5,7 -5,0 -3,-2 -1,0 0,-4 3,-1 4,-5 7,-1', ['-6,-12 0,-14 5,-11 1,-9 -5,-8', '-10,-5 -8,-6 -9,2 -11,6']], front: ['8,-3 11,-8 6,-14 0,-16 -6,-14 -11,-8 -11,2 -13,11 -9,9 -7,13 -6,4 -6,-2 -4,-4 -2,-1 0,-5 2,-2 5,-5 6,-1 6,4 7,13 9,9 13,11 11,2', ['-6,-12 0,-14 6,-12 2,-9 -4,-9', '-10,-5 -8,-6 -8,3 -10,7']] },
  tail: { side: ['8,-3 10,-8 6,-13 -1,-15 -7,-13 -13,-16 -19,-12 -22,-4 -20,3 -22,8 -16,5 -14,-1 -14,-6 -9,-7 -8,1 -6,3 -5,-1 -3,-3 -1,0 0,-4 3,-1 4,-5 7,-1', ['-6,-11 0,-13 5,-11 1,-9 -5,-8', '-14,-14 -18,-10 -19,-3 -16,-6 -13,-11']], front: ['8,-3 10,-8 6,-13 9,-18 15,-14 17,-6 15,2 12,-2 11,-9 7,-13 0,-15 -6,-13 -10,-8 -9,1 -7,3 -6,-2 -4,-4 -2,-1 0,-5 2,-2 5,-5 6,-1 7,2', ['-6,-11 0,-13 6,-11 2,-9 -4,-8']] },
  curly: { side: ['7,-3 11,-5 11,-9 8,-11 8,-15 4,-15 2,-18 -2,-16 -6,-18 -8,-14 -12,-14 -12,-10 -15,-7 -12,-4 -13,0 -9,1 -8,4 -5,1 -5,-3 -2,-2 0,-4 3,-3 5,-5', ['1,-16 4,-13 0,-11 -2,-14', '-6,-15 -4,-12 -8,-10 -10,-12', '8,-10 6,-7 4,-10', '-12,-7 -9,-8 -9,-4 -12,-4']], front: ['7,-3 11,-3 12,-7 9,-10 9,-14 5,-15 2,-18 -2,-16 -6,-17 -8,-13 -12,-12 -11,-8 -13,-4 -9,-2 -7,1 -6,-3 -3,-3 -1,-5 2,-3 5,-4', ['1,-16 4,-13 0,-11 -2,-14', '-5,-15 -4,-12 -7,-10 -9,-12', '8,-12 7,-8 4,-10']] },
  buzz: { side: ['6,-5 5,-8 1,-10 -4,-9 -8,-6 -8,-1 -6,0 -6,-3 -3,-5', []], front: ['7,-4 6,-8 2,-10 -3,-10 -7,-7 -7,-2 -6,-4 0,-6 6,-4', []] },
  bald: { side: ['', []], front: ['', []] },
  part: { side: ['8,-2 10,-7 8,-12 2,-15 -5,-14 -10,-9 -10,-2 -8,3 -6,2 -5,-2 -2,-5 3,-4', ['7,-11 1,-14 -5,-12 1,-11 8,-8', '-8,-8 -6,-10 -5,-5 -8,-2']], front: ['8,0 9,-7 6,-12 1,-14 -5,-14 -10,-9 -9,0 -7,0 -6,-4 -4,-7 1,-3 6,-4 7,0', ['-3,-13 3,-12 7,-8 1,-8 -3,-10', '-8,-8 -6,-11 -6,-7 -8,-3']] },
  quiff: { side: ['8,-4 13,-9 14,-15 10,-19 4,-18 -3,-14 -9,-10 -10,-3 -8,3 -6,1 -5,-3 -2,-5 4,-5', ['12,-15 9,-18 3,-16 5,-12 10,-12', '-3,-12 -8,-8 -7,-5 -1,-9']], front: ['8,0 8,-7 11,-13 8,-19 1,-21 -6,-17 -9,-10 -9,0 -7,0 -6,-5 -2,-7 3,-6 6,-4 7,0', ['8,-16 1,-19 -5,-15 1,-13 8,-12', '-7,-9 -4,-11 -5,-7 -8,-4']] },
  mullet: { side: ['8,-3 10,-8 6,-13 -1,-15 -8,-12 -11,-5 -12,2 -16,7 -13,8 -15,12 -10,11 -9,14 -6,9 -6,3 -5,-2 -2,0 0,-4 3,-1 5,-5', ['-6,-12 0,-14 5,-11 1,-9 -5,-8', '-9,-4 -8,-6 -8,3 -11,7']], front: ['8,-3 10,-8 6,-14 0,-15 -6,-14 -10,-8 -9,0 -13,6 -11,12 -8,9 -7,3 -6,-3 -3,-1 -1,-5 1,-1 4,-5 6,-2 7,3 8,9 11,12 13,6 9,0', ['-6,-12 0,-14 6,-12 2,-9 -4,-9']] },
  bob: { side: ['8,-2 10,-8 6,-14 -1,-16 -8,-14 -12,-7 -12,2 -10,8 -4,8 -3,4 -5,0 -4,-4 0,-5 5,-4', ['-7,-12 0,-15 6,-12 1,-10 -6,-9', '-10,-6 -8,-7 -8,3 -10,5']], front: ['8,-4 11,-8 7,-14 0,-16 -7,-14 -12,-8 -12,3 -10,8 -7,7 -7,-2 -5,-5 5,-5 6,-2 6,7 9,8 11,3', ['-7,-12 0,-15 6,-12 1,-10 -6,-9', '-10,-6 -8,-7 -9,3 -10,5']] },
  bun: { side: ['8,-4 8,-9 4,-13 -2,-14 -8,-11 -10,-5 -8,1 -6,1 -5,-3 -1,-6 4,-5', ['-6,-10 -1,-13 4,-11 0,-10']], front: ['8,-1 8,-7 5,-12 0,-14 -6,-12 -9,-7 -9,-1 -7,-1 -6,-5 0,-7 5,-5 6,-1', ['-5,-10 0,-13 4,-11 0,-10']], balls: f => [[f ? 0 : -8, -18, 5.4]] },
  braids: { side: ['8,-3 9,-9 5,-13 -2,-15 -8,-12 -11,-5 -10,2 -7,3 -5,-1 -3,-4 2,-3 5,-6', ['-7,-11 -1,-14 4,-11 0,-10']], front: ['8,0 9,-8 5,-13 0,-15 -6,-13 -10,-8 -9,0 -7,0 -5,-5 0,-8 4,-5 6,0', ['-6,-11 -1,-14 -1,-10 -6,-7', '1,-14 5,-11 5,-8 1,-10']], balls: f => (f ? [-10, 9] : [-9]).flatMap(x => [4, 8, 12, 16, 19].map((y, i) => [x + (x < 0 ? -1 : 1) * Math.min(i, 2) * .6, y, i === 4 ? 2 : 2.8 - i * .1, i === 3 ? 'glove' : 0])) },
  pigtails: { side: ['8,-3 9,-9 5,-13 -2,-15 -8,-12 -11,-5 -9,1 -7,2 -5,-1 -3,-4 -1,-1 2,-4 5,-2 6,-6', ['-7,-11 -1,-14 4,-11 0,-10'], '-9,-12 -16,-15 -21,-9 -20,0 -16,6 -15,-1 -12,-6'], front: ['8,0 9,-8 5,-13 0,-15 -6,-13 -10,-8 -9,0 -7,0 -5,-4 -2,-1 0,-5 3,-1 5,-4 6,0', ['-6,-11 0,-14 5,-11 0,-10'], '-8,-10 -15,-14 -19,-8 -18,0 -14,6 -13,-1 -9,-5', '7,-10 14,-14 18,-8 17,0 13,6 12,-1 8,-5'], balls: f => (f ? [-10, 9] : [-11]).map(x => [x, -9, 2.4, 'glove']) },
  dreads: { side: ['8,-3 9,-9 5,-14 -2,-16 -8,-13 -11,-5 -9,1 -6,2 -5,-2 -3,-4 3,-4', ['-7,-11 -1,-14 4,-11 0,-10']], front: ['8,0 9,-8 5,-14 0,-16 -6,-14 -10,-8 -9,0 -7,0 -5,-5 5,-5 6,0', ['-6,-11 0,-14 5,-11 0,-10']], balls: f => (f ? [[-13, -4, 9], [-9, -1, 14], [12, -4, 9], [9, -1, 14]] : [[-14, -5, 9], [-11, -2, 14], [-7, 1, 13], [-2, -8, -4], [4, -8, -4]]).flatMap(([x, a, b]) => Array.from({ length: Math.ceil((b - a) / 3) }, (_, i) => [x + (i % 2 ? .6 : -.4), a + i * 3, 2.3])) },
  afro: { side: ['8,-5 12,-10 11,-16 6,-21 -1,-23 -9,-21 -15,-15 -16,-7 -14,1 -9,5 -6,3 -5,-3 -1,-5', []], front: ['8,3 13,-1 15,-8 13,-16 7,-21 0,-23 -7,-21 -13,-16 -15,-8 -13,-1 -9,3 -7,0 -6,-5 0,-6 5,-5 6,0', []], balls: f => (f ? [[-13, -3], [-13, -10], [-9, -17], [-3, -20], [4, -20], [10, -16], [13, -9], [12, -2], [-5, -12], [2, -14], [7, -10], [-9, -7], [0, -9]] : [[-12, 0], [-14, -7], [-11, -15], [-5, -20], [2, -20], [8, -16], [9, -10], [-6, -12], [1, -13], [-9, -5], [4, -9]]).map(([x, y]) => [x, y, 3.6]) },
  hawk: { side: ['7,-6 12,-12 8,-13 9,-20 3,-17 0,-24 -3,-17 -9,-21 -8,-14 -14,-14 -10,-8 -13,-3 -8,-4 -7,-6 0,-8', ['7,-18 3,-15 4,-10 7,-13', '-1,-21 -3,-15 0,-10 2,-15', '-7,-19 -7,-13 -4,-9 -4,-14']], front: ['3,-6 5,-14 2,-24 0,-18 -3,-23 -5,-14 -4,-6 0,-4', ['-3,-20 -4,-13 -2,-8 -1,-14', '1,-21 1,-15 2,-9 3,-15']], under: 1 },
  // Bosses
  mohawk: { side: ['7,-7 11,-12 7,-13 8,-19 3,-17 0,-22 -3,-17 -8,-20 -8,-14 -13,-14 -9,-8 -12,-4 -6,-5 0,-7', ['6,-17 3,-15 4,-10 7,-12', '-1,-20 -3,-15 0,-10 2,-15', '-7,-18 -7,-13 -4,-9 -4,-14']] },
  slick: { side: ['8,-6 8,-11 3,-14 -4,-14 -9,-10 -10,-3 -8,1 -6,0 -6,-4 -2,-6 3,-9', ['2,-12 -4,-12 -7,-8 -1,-9']] },
  drip: { side: ['8,-5 9,-11 4,-16 0,-24 -3,-16 -9,-12 -10,-4 -9,4 -7,6 -6,-1 -4,-4 -2,1 0,-5 3,-2 4,-6', ['0,-20 -2,-14 -6,-10 -4,-8 1,-11']] },
  rock: { side: ['8,-5 10,-10 5,-11 6,-15 0,-14 -3,-17 -6,-13 -11,-13 -10,-7 -12,-2 -8,-1 -6,-5', ['4,-13 0,-12 1,-9 5,-9', '-4,-15 -7,-11 -3,-9']] },
};
function fill(poly, f) {
  const ys = poly.map(p => p[1]), n = poly.length;
  for (let y = Math.min(...ys); y <= Math.max(...ys); y++) { // both rules together keep the tips of the spikes
    const xs = []; for (let i = 0; i < n; i++) { const [x1, y1] = poly[i], [x2, y2] = poly[(i + 1) % n], c = y + .01; if ((y1 <= c) !== (y2 <= c)) xs.push(x1 + (c - y1) / (y2 - y1) * (x2 - x1)); }
    xs.sort((a, b) => a - b); for (let i = 0; i + 1 < xs.length; i += 2) for (let x = Math.round(xs[i]); x <= Math.round(xs[i + 1]); x++) f(x, y);
  }
}
const at = (x, y) => (y + 64) * 128 + x + 64, xy = k => [k % 128 - 64, Math.floor(k / 128) - 64];
const bend = (a, b, c) => [0, .2, .4, .6, .8, 1].map(t => [0, 1].map(i => a[i] * (1 - t) ** 2 + 2 * b[i] * t * (1 - t) + c[i] * t * t));
function lock(s, put) {
  const [a, b, tip, c, d] = P(s), one = bend(a, b, tip), two = bend(tip, c, d).reverse(), up = one[2][1] + one[3][1] < two[2][1] + two[3][1], [top, low] = up ? [one, two] : [two, one], own = new Set();
  const part = (f, g) => [...top.map((p, i) => p.map((v, k) => v + (low[i][k] - v) * f)), ...low.map((p, i) => p.map((v, k) => v + (top[i][k] - v) * (1 - g))).reverse()];
  fill(part(0, 1), (x, y) => own.add(at(Math.round(x), Math.round(y))));
  for (const k of own) for (const [i, j] of NEAR) { const [x, y] = xy(k); if (!own.has(at(x + i, y + j))) put(x + i, y + j, 1, true); }
  for (const k of own) put(...xy(k), b[1] > a[1] ? 3 : 2);
  fill(part(0, .8), (x, y) => own.has(at(x, y)) && put(x, y, 3)); fill(part(.16, .5).filter((_, i) => i !== 0 && i !== 11), (x, y) => own.has(at(x, y)) && put(x, y, 4));
}
const NEAR = [[1, 0], [-1, 0], [0, 1], [0, -1]];
// Doubles the 8-bit hats in size and rounds off the steps
function hats(look, front, put, chef, away) {
  const g = new Map(), set = (u, v, c) => g.set(at(u, v), c);
  drawGear(set, look, front, away);
  if (chef && !look.hat) { for (let u = -3; u <= 2; u++) for (let v = -5; v <= -3; v++) set(u, v, 'white'); for (let u = -4; u <= 3; u++) for (let v = -8; v <= -6; v++) set(u, v, 'white'); for (let u = -2; u <= 2; u++) set(u, -9, 'white'); }
  for (const [k, c] of g) {
    const [u, v] = xy(k), n = (a, b) => g.get(at(u + a, v + b)), [U, D, L, R] = [n(0, -1), n(0, 1), n(-1, 0), n(1, 0)], out = [c, c, c, c];
    if (U !== D && L !== R) { if (L === U) out[0] = L; if (U === R) out[1] = R; if (L === D) out[2] = L; if (D === R) out[3] = R; }
    out.forEach((q, i) => { if (q) put(u * 2 + i % 2 + 1, v * 2 + (i >> 1), GEAR[q] || q, !U && i < 2 ? 4 : !D || !R ? 2 : 3); });
  }
  return g.size;
}
// A big head for the blend. The face and every hair style are small pictures in the art file.
const cells = p => { const g = []; if (p) for (let i = 0; i < p[3].length; i += 2) if (p[3][i] !== '.') { const n = i / 2; g.push([p[0] + n % p[2], p[1] + Math.floor(n / p[2]), [art.mats[p[3].charCodeAt(i) - 65], +p[3][i + 1]]]); } return g; };
function bigHead(o, front, away) {
  const g = new Map(), put = (x, y, m, t) => g.set(at(x, y), [m, t]), v = (o.fem ? 'fem ' : '') + (front ? 'front' : 'side'), way = front ? 'front' : 'side';
  for (const [x, y, c] of cells(art.heads.face[v + (['bald', 'buzz', 'hawk'].includes(o.style) ? ' bald' : '')])) g.set(at(x, y), c);
  if (o.beard) for (const [k] of g) { const [x, y] = xy(k); if (y > 1 || (y >= 0 && (front ? x < -4 || x > 3 : x < 0 && x > -4))) g.set(k, ['hair', y > 3 ? 2 : 3]); }
  if (away) for (const [k] of g) { const [, y] = xy(k); g.set(k, y > 3 || o.style === 'bald' ? ['skin', 2] : ['hair', o.style === 'buzz' ? 2 : 3]); }
  const covered = o.hat || (o.top && !['phones', 'flower', 'halo'].includes(o.top)) || ['crown', 'ninja', 'space'].includes(o.fit) || o.chef, wide = ['tail', 'long', 'pigtails', 'dreads', 'mullet', 'braids', 'bob'].includes(o.style) ? 16 : 8, top = o.hat || o.top || o.chef || o.fit === 'ninja' ? -4 : -8;
  for (const [x, y, c] of cells((art.heads.hair[o.style] || art.heads.hair.short)[way])) if (!(covered && (y < top || Math.abs(x) > wide)) && !(c[0] === 'skin' && (away || g.get(at(x, y))?.[0] !== 'skin'))) put(x + (y < -5 ? o.sway || 0 : 0), y, ...c);
  if (away) for (const [k, c] of g) { const [x, y] = xy(k); if (c[0] === 'skin' && y < 3 && o.style !== 'bald') g.set(k, ['hair', x > 2 ? 2 : 3]); }
  else for (const [x, y, c] of cells(art.heads.face[`${v} eyes`])) if (!(o.beard && c[0] === 'skin')) put(x, y, ...c);
  if (o.beard && !away) { const x = front ? -1 : 1; put(x, 3, 'skin', 2); put(x + 1, 3, 'skin', 2); }
  if (o.glasses && !away) { for (const [a, b] of front ? [[-5, -2], [1, 4]] : [[-1, 2], [3, 5]]) for (let x = a; x <= b; x++) for (let y = -2; y <= 2; y++) if ((x === a || x === b || y === -2 || y === 2) && !(x === 5 && !front)) put(x, y, 'dark', 0); if (front) { put(-1, -1, 'dark', 0); put(0, -1, 'dark', 0); } else for (let x = -5; x < -1; x++) put(x, -1, 'dark', 0); }
  const shift = front ? 1 : 2; hats(o, front, (x, y, m, t) => put(x - shift, y, m, t === 2 ? 2 : 3), o.chef, away); o.extra?.(put);
  for (const k of [...g.keys()]) { const [x, y] = xy(k); for (const [a, b] of NEAR) if (!g.has(at(x + a, y + b))) g.set(at(x + a, y + b), ['dark', 0]); }
  return g;
}
function headOf(o, front, away) {
  if (mix2) return bigHead(o, front, away);
  const g = new Map(), put = (x, y, m, t) => g.set(at(x, y), [m, t]);
  const f = o.boss ? BOSS : o.fem ? FEM[front ? 'front' : 'side'] : front ? FRONT : SIDE;
  f.rows.forEach((r, j) => [...r].forEach((c, i) => { if (c !== '.') put(f.x + i, f.y + j, ...K[c]); }));
  if (o.beard) for (const [k, [m]] of g) { const [x, y] = xy(k); if (m === 'skin' && (y > 4 || (y > 1 && (front ? Math.abs(x + .5) > 4 : x < -2 && x > -6)))) g.set(k, ['hair', y > 6 ? 1 : 2]); }
  if (away) for (const [k] of g) { const [, y] = xy(k); g.set(k, y > 6 || o.style === 'bald' ? ['skin', 2] : ['hair', o.style === 'buzz' ? 2 : 3]); } // the back of the head
  const covered = o.hat || (o.top && !['phones', 'flower', 'halo'].includes(o.top)) || ['crown', 'ninja', 'space'].includes(o.fit) || o.chef, cut = CUT[o.style] || (o.boss ? CUT.spiky : CUT.short), [shape, lights] = cut[front ? 'front' : 'side'] || cut.side;
  const hair = o.hairAs || 'hair', wave = (x, y) => x + (y < -10 ? o.sway || 0 : 0), hairAt = t => (x, y) => { if (covered && (y < -5 || Math.abs(x) > (['tail', 'long', 'pigtails', 'dreads', 'mullet', 'braids', 'bob'].includes(o.style) ? 22 : 10))) return; const k = at(wave(x, y), y); if (t < 4 || g.get(k)?.[0] === hair) g.set(k, [hair, Math.floor(t)]); };
  if (o.style === 'spiky' && !o.boss) {
    const base = hairAt(3); fill(P('7,-5 7,-10 0,-13 -7,-10 -8,-4 -7,1 -5,1 -4,-5'), base);
    for (const s of LOCKS[front ? 'front' : 'side']) lock(s, (x, y, t, edge) => { if (edge && g.get(at(wave(x, y), y))?.[0] !== hair) return; hairAt(t === 4 ? 3.9 : t)(x, y); if (t === 4 && g.get(at(wave(x, y), y))?.[0] === hair) g.set(at(wave(x, y), y), [hair, 4]); });
  } else if (shape) { if (cut.under) fill(P(CUT.buzz[front ? 'front' : 'side'][0]), hairAt(1)); for (const more of (cut[front ? 'front' : 'side'] || cut.side).slice(2)) fill(P(more), hairAt(3)); fill(P(shape), hairAt(o.style === 'buzz' ? 2 : 3)); for (const l of lights) fill(P(l), hairAt(4));
    const own = [...g].filter(([, c]) => c[0] === hair); for (const [k] of own) { const [x, y] = xy(k); if (o.style !== 'buzz' && g.get(at(x, y + 1))?.[0] !== hair && g.get(k)[1] === 3) g.set(k, [hair, 2]); }
    for (const [X, Y, r, tie] of cut.balls?.(front) || []) for (let x = Math.floor(X - r); x <= X + r; x++) for (let y = Math.floor(Y - r); y <= Y + r; y++) { // a curl, bead or knot
      const d = Math.hypot(x - X, y - Y); if (d > r) continue; const t = d > r - 1 ? (x - X + y - Y > 0 ? 1 : 2) : x - X + y - Y < -r * .35 ? 4 : 3; if (tie) put(x, y, tie, t); else hairAt(Math.min(t, 3.9))(x, y), t === 4 && g.get(at(wave(x, y), y))?.[0] === hair && g.set(at(wave(x, y), y), [hair, 4]); } }
  if (o.glasses && !away) { const row = o.fem ? 2 : 1; for (const [a, b] of front ? [[-6, -2], [1, 5]] : [[-4, 1], [3, 6]]) for (let x = a; x <= b; x++) for (let y = row - 1; y <= row + 3; y++) if (x === a || x === b || y === row - 1 || y === row + 3) put(x, y, 'dark', 1); if (front) { put(-1, row, 'dark', 1); put(0, row, 'dark', 1); } else { put(2, row, 'dark', 1); for (let x = -7; x < -4; x++) put(x, row, 'dark', 1); } }
  hats(o, front, put, o.chef, away); o.extra?.(put);
  for (const k of [...g.keys()]) { const [x, y] = xy(k); for (const [a, b] of NEAR) if (!g.has(at(x + a, y + b))) g.set(at(x + a, y + b), ['dark', 0]); }
  return g;
}
const TURN = { up: (x, y) => [x, y], back: (x, y) => [y, -x], curl: (x, y) => [-y, x], prone: (x, y) => [y, x], over: (x, y) => [x, -y] };

/* ---------- pictures: the stored part of each PNG is joined to a palette for this person ---------- */
const CRC = Uint32Array.from({ length: 256 }, (_, n) => { for (let k = 0; k < 8; k++) n = n & 1 ? 0xedb88320 ^ (n >>> 1) : n >>> 1; return n >>> 0; });
function chunk(type, data) {
  const b = new Uint8Array(data.length + 12), v = new DataView(b.buffer); v.setUint32(0, data.length); for (let i = 0; i < 4; i++) b[4 + i] = type.charCodeAt(i); b.set(data, 8);
  let c = ~0; for (let i = 4; i < data.length + 8; i++) c = CRC[(c ^ b[i]) & 255] ^ (c >>> 8); v.setUint32(data.length + 8, ~c >>> 0); return b;
}
const text = b => { let s = ''; for (const v of b) s += String.fromCharCode(v); return s; };
function paint(pal) { // gives a function that turns stored pixels into a picture
  const colours = art.mats.flatMap(m => pal[m] || FIXED[m] || FIXED.steel), plte = text(chunk('PLTE', Uint8Array.from([[0, 0, 0], ...colours].flat().map(Math.round)))) + text(chunk('tRNS', Uint8Array.of(0)));
  return (w, h, data) => { const d = new DataView(new ArrayBuffer(13)); d.setUint32(0, w); d.setUint32(4, h); d.setUint8(8, 8); d.setUint8(9, 3); return 'data:image/png;base64,' + btoa('\x89PNG\r\n\x1a\n' + text(chunk('IHDR', new Uint8Array(d.buffer))) + plte + atob(data) + text(chunk('IEND', new Uint8Array(0)))); };
}
const runs = (cells, colour) => { // cells: Map of position to [material, shade]
  const by = new Map(); for (const k of [...cells.keys()].sort((a, b) => a - b)) { const c = colour(cells.get(k)), l = by.get(c) || by.set(c, []).get(c), last = l[l.length - 1]; if (last && last[0] + last[1] === k) last[1]++; else l.push([k, 1]); }
  return [...by].map(([c, l]) => `<path fill="${c}" d="${l.map(([k, n]) => { const [x, y] = xy(k); return `M${x} ${y}h${n}v1h-${n}z`; }).join('')}"/>`).join('');
};
const img = (p, src) => `<image width="${p.w}" height="${p.h}" href="${src}"/>`;
function cape(f, i, front) { // hangs from the shoulders and swings a little
  if (mix2) { const g = new Map(), [sx, sy] = f.S, [hx, hy] = f.H, w = i % 2, d = [hx - sx, hy - sy + 1], L = Math.hypot(...d), [dx, dy] = d.map(v => v / L), side = front ? 0 : 1, q = (a, b, o) => [o[0] + a * dy + b * dx, o[1] - a * dx + b * dy].map(Math.round); // follows the back, whichever way it leans
    fill(side ? [q(1, -2, f.S), q(-5, 0, f.S), q(-12 - w, 9, f.H), q(-8 - w, 10, f.H), q(-3, 9, f.H), q(0, 7, f.H)] : [[sx - 6, sy - 1], [sx + 6, sy - 1], [hx + 10, hy + 8], [hx + 4, hy + 9 - w], [hx - 3, hy + 8 + w], [hx - 10, hy + 8]].map(p => p.map(Math.round)), (x, y) => g.set(at(x - 60, y - 60), ['glove', (x + Math.round(y / 4)) % 5 < 2 ? 2 : 3]));
    for (const k of [...g.keys()]) { const [x, y] = xy(k); for (const [a, c] of NEAR) if (!g.has(at(x + a, y + c))) g.set(at(x + a, y + c), ['dark', 0]); } return g; }
  const g = new Map(), [sx, sy] = f.S, [hx, hy] = f.H, b = front ? 0 : -9, w = i % 2 ? 2 : 0, R = Math.round;
  fill([[sx + (front ? 11 : 4), sy - 4], [sx - (front ? 11 : 7), sy - 4], [hx + b - 9 - w, hy + 15], [hx + b - 2, hy + 18], [hx + (front ? 11 : 1) - w, hy + 15]].map(p => p.map(R)), (x, y) => g.set(at(x - 60, y - 60), ['glove', (x + R(y / 6)) % 6 < 2 ? 2 : 3]));
  for (const k of [...g.keys()]) { const [x, y] = xy(k); for (const [a, c] of NEAR) if (!g.has(at(x + a, y + c))) g.set(at(x + a, y + c), ['dark', 0]); }
  return g;
}
function frames(id, p, pal, head, opt = {}) {
  const pic = paint(pal), colour = ([m, t]) => hex((pal[m] || FIXED[m] || FIXED.dark)[t]), order = p.pp ? [0, 1, 2, 1] : p.f.map((_, i) => i), n = order.length, body = f => head.shorts && f.s || f.d, over = f => head.shorts && f.so || f.o; // every body is stored twice: in pants and in shorts
  const heads = new Map(), draw = f => { const key = `${f.r}${f.m}${f.b || 0}`; if (!heads.has(key)) { const g = headOf({ ...head, sway: f.b }, f.r === 1 || f.r === 2, f.r === 2), t = new Map(), turn = TURN[f.m], flip = p.flip ? f.r !== 3 : f.r === 3; // 0 looks right, 1 at us, 2 away and 3 left
    for (const [k, c] of g) { const [x, y] = xy(k), [a, b] = turn(x, y); t.set(at(flip ? -a : a, b), c); } heads.set(key, runs(t, colour)); } return `<g transform="translate(${f.h[0]} ${f.h[1]})">${heads.get(key)}</g>`; };
  return p.f.map((f, i) => { const back = opt.cape ? `<g transform="translate(60 60)">${runs(cape(f, i, f.r), colour)}</g>` : ''; return order.map((o, j) => o === i ? j : -1).filter(j => j >= 0).map((j, copy) => copy ? `<g class="hf h${n}" style="--i:${j}"><use href="#${opt.uid}-${i}"/></g>` : `<g class="hf h${n} ${j ? '' : 'first'}" style="--i:${j}"><g id="${opt.uid}-${i}">${back}${img(p, pic(p.w, p.h, body(f)))}${draw(f)}${over(f) ? img(p, pic(p.w, p.h, over(f))) : ''}</g></g>`).join(''); }).join('');
}
let uid = 0; const cache = new Map();
function prop(name, size, cls) {
  const p = art.props[name]; if (!p) return '';
  return `<svg class="pix hdp ${cls}" width="${size}" height="${Math.round(size * p[1] / p[0])}" viewBox="0 0 ${p[0]} ${p[1]}" aria-hidden="true"><image width="${p[0]}" height="${p[1]}" href="data:image/png;base64,${p[2]}"/></svg>`;
}
function wrap(id, key, p, size, attrs, make, room = '', near = false) {
  if (cache.size > 160) cache.clear(); if (!cache.has(key)) cache.set(key, make());
  const u = `hd${++uid}`; return `<svg class="sprite hd${room && ` room-${room}`}" ${attrs} width="${size}" height="${size}" viewBox="${near ? mix2 ? `${p.f[0].h[0] - 14} ${p.f[0].h[1] - 18} 28 28` : `${p.f[0].h[0] - 24} ${p.f[0].h[1] - 28} 48 48` : `0 0 ${p.w} ${p.h || p.w}`}" shape-rendering="crispEdges" aria-hidden="true">${cache.get(key).replaceAll('@@', u)}</svg>`;
}
const palette = (look, session) => {
  const [skins, hairs] = mix2 ? [SKIN2, HAIR2] : [SKIN, HAIR], c = FIT[look.fit] || [], shirt = c[0] || SHIRT[session] || '#7c84b0';
  const tint = h => ramp(mix2 ? SHIRT2[h] || h : h); return { skin: skins[look.skin] || skins[1], hair: hairs[look.hair] || hairs[1], tank: tint(shirt), jean: tint(c[1] || (session === 'her' ? '#30a898' : shirt === '#2c80f0' ? '#50547c' : '#3454c8')), sole: tint(c[2] || '#d82838'), iris: ramp('#2c60d0'), extra: ramp(look.fit === 'ninja' ? '#383c60' : look.fit === 'band' ? '#f8c020' : '#e42c34') };
};
// The sofa and the telly in the living room. The telly plays four pictures in turn.
function home(id, size) {
  const at = (n, x, y) => { const [w, h, d] = art.props[`home:${n}`]; return `<image x="${x}" y="${y}" width="${w}" height="${h}" href="data:image/png;base64,${d}"/>`; };
  return `<svg class="sprite hd home" width="${size}" height="${size}" viewBox="0 0 88 88" aria-hidden="true">${at(id, 0, 0)}${id === 'tv' ? [0, 1, 2, 3].map(i => `<g class="fr n4 f${i}">${at(`show${i}`, 17, 26)}</g>`).join('') : ''}</svg>`;
}
const STAGE = new Set(['skip', 'hero', 'herolift']);
// A balloon on party days, tied on behind them. Each pose has its own clear spot, so it never covers a face or a bar. Poses with no room for one go without.
const BALLOON = '..kkkkk.. .kcccccdk kcwwcccdk kcwccccdk kcccccddk kcccccddk kccccdddk .kcccddk. ..kdddk.. ...kdk... ....k.... ...kkk...'.split(' '), PARTY = [['#f05098', '#b02868'], ['#f8c020', '#c07810'], ['#3890f0', '#2058b0'], ['#40c070', '#208048']];
function balloon(id, p, look, session) {
  const own = look.fem && art.fem[id] ? new RegExp(`(?:^| )${id}:(\\d+),(\\d+)`).exec(art.bal?.fem || '') : null, at = own || new RegExp(`(?:^| )${id}:(\\d+),(\\d+)`).exec(art.bal?.man || ''); if (!at) return '';
  const x = +at[1], y = +at[2], [hx, hy] = p.f[0].H.map(Math.round), pair = session === 'her' || session === 'him' ? 1 : 0, [c, d] = PARTY[(look.hair + look.skin + pair) % PARTY.length], ink = { k: '#181828', c, d, w: '#fcfcfc' };
  const top = y + BALLOON.length, end = Math.max(top + 1, hy - 2), line = Array.from({ length: end - top + 1 }, (_, i) => { const t = i / (end - top); return `M${Math.round(x + 4 + (hx - x - 4) * t * t)} ${top + i}h1v1h-1z`; }).join('');
  const by = {}; BALLOON.forEach((r, j) => [...r].forEach((k, i) => { if (ink[k]) by[k] = (by[k] || '') + `M${x + i} ${y + j}h1v1h-1z`; }));
  return `<path fill="#d8dcec" d="${line}"/><g class="balloon">${Object.entries(by).map(([k, l]) => `<path fill="${ink[k]}" d="${l}"/>`).join('')}</g>`;
}
function hdSprite(id, session, look, size = 64) {
  if (id === 'sofa' || id === 'tv') return home(id, size);
  const set = look.fem && art.fem[id] ? art.fem : art.man, p = set[id]; if (!p) return '';
  const chef = session === 'chef', l = { ...look, hat: look.trying ? '' : ICE.has(id) ? 'ice' : season.hat, fit: chef || look.fit === 'none' ? undefined : look.fit, top: chef || look.top === 'none' ? undefined : look.top, chef };
  const { room, pet, den, trying, ...rest } = l, fly = mix2 && season.balloon && l.hat === 'party' && !trying && size >= 48, key = `${id}|${session}|${fly}|${JSON.stringify(rest)}`, place = STAGE.has(id) && ROOM[room] || '';
  return wrap(id, key, p, size, `data-s="${session}"`, () => (fly ? balloon(id, p, look, session) : '') + frames(id, p, palette(l, session), rest, { cape: l.fit === 'cape' && l.hat !== 'ice', uid: '@@' }), place, trying && size < 64); // small hat pictures show just the head
}

/* ---------- the bosses, as street fighters ---------- */
const box = (put, x, y, w, h, m, t = 3) => { for (let i = 0; i < w; i++) for (let j = 0; j < h; j++) put(x + i, y + j, m, j ? t : Math.min(5, t + 1)); };
const FOES = {
  'The Couch King': ['thug', { style: 'long', hairAs: 'hair', beard: true, extra: put => { box(put, -7, -13, 14, 4, 'yellow'); for (const x of [-7, -2, 5]) box(put, x, -17, 2, 4, 'yellow'); put(-1, -11, 'glove', 3); put(0, -11, 'glove', 3); } }, { pink: '#8038c0', cargo: '#5c4890', boot: '#f8c020' }, 1, 1, true],
  'Snooze Goblin': ['suit', { style: 'bald', extra: put => { fill(P('8,-6 7,-12 1,-15 -6,-17 -14,-14 -17,-6 -13,-9 -8,-9 -8,-5'), (x, y) => put(x, y, 'blue', y < -11 ? 4 : 3)); box(put, -8, -7, 16, 3, 'white'); box(put, -19, -7, 4, 4, 'white'); fill(P('-7,0 -15,-4 -11,2 -7,3'), (x, y) => put(x, y, 'skin', 3)); } }, { skin: '#68b848', suit: '#4878d8', shirt: '#f0f0fc', tank: '#fcc828', boot: '#4878d8' }, 1, 1],
  'Sir Skips-a-Lot': ['thug', { style: 'bald', extra: put => { box(put, -8, -9, 17, 8, 'steel'); box(put, -8, -1, 5, 9, 'steel', 2); box(put, -3, 1, 12, 2, 'dark', 1); box(put, 7, 3, 2, 5, 'steel'); fill(P('1,-9 4,-15 -1,-20 -10,-18 -16,-10 -14,-3 -10,-10 -5,-13 -3,-9'), (x, y) => put(x, y, 'glove', y < -14 ? 4 : 3)); } }, { pink: '#8898b8', cargo: '#687898', boot: '#485070', skin: '#a8b4cc' }, 1, 1],
  'Doughnut Dragon': ['thug', { style: 'mohawk', hairAs: 'mohk' }, { pink: '#f050a8', cargo: '#8c8450' }, 2, 1],
  'Monday Monster': ['suit', { style: 'slick', hairAs: 'grey', extra: put => { box(put, -4, -1, 6, 4, 'dark', 1); box(put, 4, -1, 5, 4, 'dark', 1); box(put, -7, -1, 16, 1, 'dark', 1); put(-3, 0, 'lens', 4); put(5, 0, 'lens', 4); } }, { suit: '#3c4c94', tank: '#e42c34' }, 1, 5],
  'Captain Excuse': ['suit', { style: 'spiky', beard: true, extra: put => { box(put, -9, -12, 18, 6, 'white'); box(put, -8, -14, 15, 2, 'white'); box(put, -8, -7, 18, 2, 'dark', 2); box(put, 0, -11, 3, 3, 'yellow'); } }, { suit: '#f8c020', tank: '#2c60d0', shirt: '#2c60d0', boot: '#38405c' }, 1, 5],
  'Soreness Golem': ['thug', { style: 'rock', hairAs: 'grey' }, { skin: '#9098a8', pink: '#e05828', cargo: '#5c6070', boot: '#484c60', belt: '#5c6070' }, 0, 1],
  'Sugar Slime': ['thug', { style: 'drip', hairAs: 'teal' }, { skin: '#50d8b8', pink: '#38b898', cargo: '#2c9080', boot: '#207068', belt: '#38b898', teal: '#50d8b8' }, 0, 1],
};
const hasFoe = name => !!art && Object.hasOwn(FOES, name);
function foe(name, size, pose = '') {
  if (mix2) { const p = art.foe[name], pics = pose ? [p.hurt] : p.f, n = pics.length; return wrap(name, name + pose, p, size, 'data-foe', () => pics.map((d, i) => `<g class="hf h${n} ${i ? '' : 'first'}" style="--i:${i}"><image width="${p.w}" height="${p.w}" href="data:image/png;base64,${d}"/></g>`).join('')); }
  const [body, head, pal, skin, hair, robe] = FOES[name], p = art.foe[body + pose], full = { skin: SKIN[skin], hair: HAIR[hair], iris: ramp('#e03038'), belt: ramp('#5c3020') };
  for (const [k, v] of Object.entries(pal)) full[k] = ramp(v);
  if (name !== 'Doughnut Dragon') full.print = full.print2 = full.pink || full.suit;
  return wrap(name, name + pose, p, size, 'data-foe', () => frames(name, p, full, { ...head, boss: true, fit: undefined }, { cape: robe, uid: '@@' }));
}
