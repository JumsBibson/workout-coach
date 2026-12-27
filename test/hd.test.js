// The 16-bit look and the blend. These keep both complete and keep 8-bit exactly as it was.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { sprite, foeArt, SPRITES, LOOK, PARTNER, FITS, STYLES } from '../sprites.js';
import { BOSSES, TEAM, HATS, PETS, DECOR, FOODS, EGGS, AREAS, setHd, hd16, pet, decor, buddy, chest, land, prop } from '../loot.js';

const file = f => readFileSync(new URL('../' + f, import.meta.url), 'utf8');
globalThis.fetch = async f => ({ ok: true, json: async () => JSON.parse(file(f)) });

test('the 16-bit look is off until it is asked for, and leaves 8-bit exactly as it was', async () => {
  assert.equal(hd16(), null);
  const before = SPRITES.map(id => sprite(id, 'upperA', LOOK)), boss = foeArt(BOSSES[3], 96);
  const { loadHd } = await import('../hd.js'); setHd(await loadHd());
  assert.match(sprite('squat', 'upperA', LOOK), /class="sprite hd"/); assert.match(foeArt(BOSSES[3], 96), /class="sprite hd"/);
  setHd(null); assert.deepEqual(SPRITES.map(id => sprite(id, 'upperA', LOOK)), before); assert.equal(foeArt(BOSSES[3], 96), boss);
});
for (const kind of ['16', 'mix']) test(`every exercise is drawn in ${kind} for every look`, async () => {
  const { loadHd } = await import('../hd.js'), h = await loadHd(kind); assert.equal(h.kind, kind);
  const fine = s => assert.doesNotMatch(s.replace(/base64,[^"]*/g, ''), /undefined|NaN/); // picture data can spell anything
  for (const style of Object.keys(STYLES)) for (const id of ['stroll', 'cheer', 'spin']) for (const fem of [true, false]) fine(h.sprite(id, 'upperA', { ...LOOK, style, fem, beard: !fem }));
  if (kind === 'mix') { const seen = Object.keys(STYLES).map(style => h.sprite('stroll', 'upperA', { ...LOOK, style })); assert.equal(new Set(seen.map(s => s.replace(/hd\d+/g, ''))).size, seen.length, 'two hair styles look the same'); }
  for (const id of [...SPRITES.filter(id => !['sofa', 'tv'].includes(id)), 'guard', 'jab', 'upper']) for (const l of [LOOK, PARTNER]) assert(h.sprite(id, 'upperA', l), `${id} is missing`);
  for (const top of Object.keys(HATS)) for (const id of ['squat', 'ohp', 'bench']) fine(h.sprite(id, 'legs', { ...LOOK, top }));
  for (const fit of Object.keys(FITS)) fine(h.sprite('ohp', 'pull', { ...LOOK, fit, beard: true, glasses: true }));
  for (const b of BOSSES) for (const p of ['', 'hurt']) fine(h.foe(b[0], 96, p));
});
test('everyone gets the blend, installed with the app, and nobody is asked to choose', () => {
  const sw = file('sw.js'), app = file('app.js'), art = sw.match(/const ART = .*/)[0];
  for (const f of ['hd.js', 'hd/blend.json', ...readdirSync(new URL('../hd', import.meta.url)).filter(f => f.startsWith('mix-')).map(f => 'hd/' + f)]) assert(art.includes(`'${f}'`), `${f} is not installed`);
  assert.doesNotMatch(sw, /hd\/(art\.json|(?!mix-)[\w-]+\.png)|icons\/style/); assert.match(app, /loadHd\('mix'\)/);
  assert.doesNotMatch(app + file('setup.js'), /data-act="art"|artWanted|Art style|art style/); assert(app.indexOf('await Promise.race([pickArt()') < app.indexOf('drawn = true; render();'));
});
test('the boss is hit with your exercises in both styles, one whole rep at a time', () => {
  const g = file('game.js'), stand = g.split('\n').filter(l => /me\.innerHTML = m \?/.test(l)).join();
  assert.match(stand, /sprite\(m\.pose/); assert.doesNotMatch(g.split('\n').filter(l => !/thrown = true|const THROW/.test(l)).join(), /'jab'|'upper'/); // only the last fireball is thrown by hand
  assert.equal(+g.match(/REP = ([\d.]+)/)[1], +file('style.css').match(/g-boss \.me \.sprite \{ --t: ([\d.]+)s/)[1]);
});
for (const kind of ['16', 'mix']) test(`nothing is left in 8-bit when ${kind} is on`, async () => {
  const { loadHd } = await import('../hd.js'); setHd(await loadHd(kind)); const hdp = s => assert.match(s, /class="pix hdp|class="sprite hd/);
  Object.keys(PETS).forEach(id => hdp(pet(id))); Object.keys(DECOR).forEach(id => hdp(decor(id, 40))); [...BOSSES, ...TEAM].forEach(b => hdp(foeArt(b, 96)));
  for (const w of [0, 1, 4, 8, 16]) for (let e = 0; e < EGGS; e++) hdp(buddy(w, e));
  for (const n of ['chest:0', 'chest:1', 'coin', 'bag:0', 'bag:1', 'bag:2', 'pow', 'glove', 'bell', 'disc', 'bin', 'hydrant', 'crate', 'sign', 'shoe', 'shield', 'crossed', 'ball', 'bot', 'drone', 'disk:0', 'disk:1', 'disk:2', 'disk:3', 'hold:0', 'hold:1', 'hold:2', 'hold:3', 'fruit:0', 'fruit:1', 'fruit:2', 'fruit:3', 'fruit:4', 'clock', 'bball', 'board', 'hoop', 'puck', 'pads', 'target', 'cushion', 'treat', 'rock', 'goo', 'fire:0', 'fire:1', 'fire:2', 'fire:3', 'blaze:0', 'blaze:1', 'blaze:2', 'blaze:3', ...FOODS.map((_, i) => `food:${i}`)]) hdp(prop(n, ['k'], 30)); hdp(chest(true));
  AREAS.forEach((_, i) => { assert.match(land(i), kind === 'mix' ? /hd\/mix-map/ : /hd\/map/); assert(readFileSync(new URL(`../hd/${kind === 'mix' ? 'mix-' : ''}map${i}.png`, import.meta.url)).length > 500); });
  setHd(null); assert.match(land(0), /<svg/); assert.doesNotMatch(pet('cat'), /hdp/);
});
test('trying a hat on shows that hat, even on a day with a seasonal one', async () => {
  const { season } = await import('../sprites.js'); season.hat = 'santa'; const a = sprite('cheer', 'upperA', { ...LOOK, top: 'cowboy', trying: true }), b = sprite('cheer', 'upperA', { ...LOOK, top: 'cowboy' });
  season.hat = ''; assert.notEqual(a, b); assert.equal(a, sprite('cheer', 'upperA', { ...LOOK, top: 'cowboy' }));
});

for (const kind of ['16', 'mix']) test(`the game poses have the same pictures in the same order in 8-bit and ${kind}`, async () => {
  const { loadHd } = await import('../hd.js'), h = await loadHd(kind), count = s => new Set(s.match(/class="(?:fr n\d+ f\d+|hf h\d+[^"]*" style="--i:\d+)"/g)).size;
  for (const [id, n] of [['box', 12], ['skipping', 8], ['spin', 9], ['win', 4], ['flex', 4], ['rumble', 8], ['keeper', 6], ['barbell', 6], ['climber', 4], ['hoops', 4], ['hockey', 4], ['icewin', 4], ['katana', 5]]) for (const l of [LOOK, PARTNER]) { assert.equal(count(sprite(id, 'upperA', l)), n); assert.equal(count(h.sprite(id, 'upperA', l)), n); if (['box', 'skipping', 'barbell', 'hoops'].includes(id)) for (let i = 0; i < n; i++) for (const p of h.hands(id, i, l.fem)) assert(p.every(v => v > 0 && v < 1)); }
});
for (const kind of ['16', 'mix']) test(`every picture the games ask for exists in 8-bit and ${kind}`, async () => {
  const { loadHd } = await import('../hd.js'), h = await loadHd(kind), ids = [...new Set([...file('game.js').matchAll(/sprite\('([\w-]+)'/g)].map(m => m[1]))]; assert.ok(ids.length > 7);
  for (const id of ids) { if (id !== 'stroll') assert.notEqual(sprite(id, 'upperA', LOOK), '', id); assert.notEqual(h.sprite(id, 'upperA', LOOK), '', id); }
});

test('both newer styles have the same exercises, items and backdrops', () => {
  const a = JSON.parse(file('hd/art.json')), b = JSON.parse(file('hd/blend.json')), css = file('style.css');
  for (const k of ['man', 'fem', 'props']) assert.deepEqual(Object.keys(b[k]).sort(), Object.keys(a[k]).sort()); assert.deepEqual(Object.keys(b.foe).sort(), BOSSES.map(x => x[0]).sort());
  const all = readdirSync(new URL('../hd', import.meta.url)).filter(f => f.endsWith('.png')), plain = all.filter(f => !f.startsWith('mix-')); assert.deepEqual(all.filter(f => f.startsWith('mix-')).sort(), plain.map(f => 'mix-' + f).sort());
  for (const [, n] of css.matchAll(/var\(--p-(\w+)\)/g)) if (n !== 'shirt' && n !== 'skin') for (const p of ['', 'mix-']) assert(css.includes(`--p-${n}: url(hd/${p}${n}.png)`), n);
});

test('a beard can be seen in both newer styles', async () => {
  const { loadHd } = await import('../hd.js');
  for (const kind of ['16', 'mix']) { const h = await loadHd(kind), pic = beard => h.sprite('stroll', 'upperA', { ...LOOK, fem: false, beard }).replace(/hd\d+/g, ''); assert.notEqual(pic(true), pic(false), kind); }
});

test('pants or shorts: every pose has both, in every style, and pants is the usual', async () => {
  const { loadHd } = await import('../hd.js'), { cleanLook, ICE } = await import('../sprites.js'), clean = s => s.replace(/hd\d+/g, '');
  assert.equal(cleanLook({}).shorts, false); assert.equal(cleanLook({ shorts: true }).shorts, true); assert.equal(cleanLook({ shorts: 'yes' }).shorts, true);
  for (const f of ['art', 'blend']) { const a = JSON.parse(file(`hd/${f}.json`)); for (const who of ['man', 'fem']) for (const [id, p] of Object.entries(a[who])) for (const x of p.f) if (ICE.has(id)) assert.ok(!x.s, `${id}: hockey kit is the same for everyone`); else assert.ok(x.s && x.s !== x.d, `${f} ${who} ${id}`); }
  for (const fem of [false, true]) { setHd(null); const l = { ...LOOK, fem }; assert.notEqual(sprite('squat', 'upperA', l), sprite('squat', 'upperA', { ...l, shorts: true }));
    for (const kind of ['16', 'mix']) { const h = await loadHd(kind); assert.notEqual(clean(h.sprite('squat', 'upperA', l)), clean(h.sprite('squat', 'upperA', { ...l, shorts: true }))); } }
});

test('an update never pairs new pictures with old drawing code', () => {
  assert.match(file('sw.js'), /hd\(\\\.js\|\\\/\)\/\.test\(e\.request\.url\) \? fetch\(e\.request, \{ cache: 'no-cache' \}\)/);
});

test('hockey kit: a helmet in every style, whatever else is worn on the head', async () => {
  const { loadHd } = await import('../hd.js'), clean = s => s.replace(/hd\d+/g, ''), of = (draw, o) => clean(draw('hockey', 'upperA', { ...LOOK, ...o }));
  setHd(null); assert.equal(of(sprite, { top: 'wizard' }).replace(/<svg[^>]*>/, ''), of(sprite, {}).replace(/<svg[^>]*>/, '')); assert.match(of(sprite, {}), /--p-shirt/);
  for (const kind of ['16', 'mix']) { const h = await loadHd(kind); assert.equal(of(h.sprite, { top: 'wizard' }), of(h.sprite, {})); assert.notEqual(clean(h.sprite('icewin', 'upperA', LOOK)), clean(h.sprite('win', 'upperA', LOOK))); }
});
test('the boss ending is a surprise, but never the same one three times running', async () => {
  const { nextFinish } = await import('../cutin.js'); let last = '', all = ''; for (let i = 0; i < 2000; i++) { const f = nextFinish(last, Math.random()); all += f; last = (last + f).slice(-2); }
  assert.doesNotMatch(all, /fff|uuu/); const n = all.split('f').length - 1; assert(n > 850 && n < 1150, n); assert.equal(nextFinish('fu', .2), 'f'); assert.equal(nextFinish('fu', .8), 'u');
});
test('the boss starts on full health, and the warm-up bonus lands with your first hit', () => {
  const g = file('game.js'); assert.match(g, /let hp = 100, bonus = boost/); assert.match(g, /hp - n - bonus\); bonus = 0/);
});
test('the fireball is heard: charging, flying and landing, and Skip stops it', () => {
  const g = file('game.js'); for (const k of ['charge', 'fly', 'blast']) assert.match(g, new RegExp(`roar\\('${k}'`)); assert.match(g, /fx\?\.stop\(\); ended = true/); assert.match(g, /if \(!ally\) \{ roar\('charge'/); // the team attack keeps its own sounds
});
test('every boss has its own trick, laid out so it never lands on top of an exercise or an attack', async () => {
  const { TIPS, plan } = await import('../tricks.js'), { chart } = await import('../game.js'), L = await import('../loot.js'); assert.deepEqual(Object.keys(TIPS).sort(), BOSSES.map(b => b[0]).sort());
  for (const art of [L.CUSHION, L.TREAT, L.ROCK, L.GOO]) assert.equal(new Set(art.map(r => r.length)).size, 1);
  const kindOf = (k, only) => only || ['block', 'duck', 'counter'][k % 3];
  for (const [name] of BOSSES) for (const n of [3, 12, 30]) for (const len of [.17, .2]) {
    const notes = chart([...Array(n)].map((_, i) => ({ name: `m${i}`, pose: 'squat', lane: i % 4 })), len, 8, 0), { raids, tricks, rage } = plan(name, notes, kindOf); assert.ok(raids.length >= 3 && tricks.length >= (name === 'Monday Monster' ? 1 : 3), name); assert.ok(rage > notes[0].at && rage < notes.at(-1).at);
    notes.forEach((x, i) => i && assert.ok(x.at - notes[i - 1].at >= 2)); assert.ok(notes[0].at * len > 1.7 + .5, 'the entrance is over first');
    for (const r of raids) { assert.ok(notes.every(x => Math.abs(x.at - r.at) >= 1.9), name); if (r.hold) assert.ok(!notes.some(x => x.at > r.at && x.at < r.at + 6), 'both hands are free while the fire passes'); }
    if (name === 'Doughnut Dragon') assert.ok(raids.some(r => r.hold) && raids.some(r => !r.hold)); if (name === 'Sir Skips-a-Lot') assert.ok(raids.some(r => r.fake) && raids.some(r => !r.fake));
    const early = tricks.filter(t => !t.mad), mad = tricks.filter(t => t.mad); if (name !== 'Monday Monster' && mad.length > 1) assert.ok(mad[1].i - mad[0].i < (early[1]?.i ?? 99) - early[0].i, 'more often in a rage');
  }
  const plain = chart([{ name: 'a', pose: 'squat', lane: 0 }], .2, 8, 0), at = plain[0].at, t = plan('Burgerzilla', plain, kindOf); assert.equal(t.tricks.length, 0); assert.equal(plain[0].at, at, 'team bosses are left as they were');
  assert.match(file('sw.js'), /'tricks\.js'/);
});
