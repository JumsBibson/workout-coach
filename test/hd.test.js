// The 16-bit look is a trial for the owner. These keep it complete and keep it out of everyone else's way.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { sprite, foeArt, SPRITES, LOOK, PARTNER, FITS } from '../sprites.js';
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
test('every exercise is drawn in 16-bit for every look', async () => {
  const { loadHd } = await import('../hd.js'), h = await loadHd();
  for (const id of [...SPRITES.filter(id => !['sofa', 'tv'].includes(id)), 'guard', 'jab', 'upper']) for (const l of [LOOK, PARTNER]) assert(h.sprite(id, 'upperA', l), `${id} is missing`);
  for (const top of Object.keys(HATS)) for (const id of ['squat', 'ohp', 'bench']) assert.doesNotMatch(h.sprite(id, 'legs', { ...LOOK, top }), /undefined|NaN/);
  for (const fit of Object.keys(FITS)) assert.doesNotMatch(h.sprite('ohp', 'pull', { ...LOOK, fit, beard: true, glasses: true }), /undefined|NaN/);
  for (const b of BOSSES) for (const p of ['', 'hurt']) assert.doesNotMatch(h.foe(b[0], 96, p), /undefined|NaN/);
});
test('phones that never turn it on never download it', () => {
  assert.doesNotMatch(file('sw.js').match(/const FILES = .*/)[0], /hd/); assert.doesNotMatch(file('app.js').split('\n').filter(l => /^import/.test(l)).join(), /hd\.js/);
});
test('the boss is hit with your exercises in both styles, one whole rep at a time', () => {
  const g = file('game.js'), stand = g.split('\n').filter(l => /me\.innerHTML = m \?/.test(l)).join();
  assert.match(stand, /sprite\(m\.pose/); assert.doesNotMatch(g, /'jab'|'upper'/);
  assert.equal(+g.match(/REP = ([\d.]+)/)[1], +file('style.css').match(/g-boss \.me \.sprite \{ --t: ([\d.]+)s/)[1]);
});
test('nothing is left in 8-bit when 16-bit is on', async () => {
  const { loadHd } = await import('../hd.js'); setHd(await loadHd()); const hdp = s => assert.match(s, /class="pix hdp|class="sprite hd/);
  Object.keys(PETS).forEach(id => hdp(pet(id))); Object.keys(DECOR).forEach(id => hdp(decor(id, 40))); [...BOSSES, ...TEAM].forEach(b => hdp(foeArt(b, 96)));
  for (const w of [0, 1, 4, 8, 16]) for (let e = 0; e < EGGS; e++) hdp(buddy(w, e));
  for (const n of ['chest:0', 'chest:1', 'coin', 'bag:0', 'bag:1', 'bag:2', 'pow', 'glove', 'bell', 'disc', 'bin', 'hydrant', 'crate', 'sign', 'shoe', 'shield', 'crossed', 'fire:0', 'fire:1', 'fire:2', 'fire:3', 'blaze:0', 'blaze:1', 'blaze:2', 'blaze:3', ...FOODS.map((_, i) => `food:${i}`)]) hdp(prop(n, ['k'], 30)); hdp(chest(true));
  AREAS.forEach((_, i) => { assert.match(land(i), /hd\/map/); assert(readFileSync(new URL(`../hd/map${i}.png`, import.meta.url)).length > 500); });
  setHd(null); assert.match(land(0), /<svg/); assert.doesNotMatch(pet('cat'), /hdp/);
});
test('trying a hat on shows that hat, even on a day with a seasonal one', async () => {
  const { season } = await import('../sprites.js'); season.hat = 'santa'; const a = sprite('cheer', 'upperA', { ...LOOK, top: 'cowboy', trying: true }), b = sprite('cheer', 'upperA', { ...LOOK, top: 'cowboy' });
  season.hat = ''; assert.notEqual(a, b); assert.equal(a, sprite('cheer', 'upperA', { ...LOOK, top: 'cowboy' }));
});

test('the game poses have the same pictures in the same order in both styles', async () => {
  const { loadHd } = await import('../hd.js'), h = await loadHd(), count = s => new Set(s.match(/class="(?:fr n\d+ f\d+|hf h\d+[^"]*" style="--i:\d+)"/g)).size;
  for (const [id, n] of [['box', 12], ['skipping', 8], ['spin', 9], ['win', 4], ['flex', 4]]) for (const l of [LOOK, PARTNER]) { assert.equal(count(sprite(id, 'upperA', l)), n); assert.equal(count(h.sprite(id, 'upperA', l)), n); if (id !== 'spin' && id !== 'win' && id !== 'flex') for (let i = 0; i < n; i++) for (const p of h.hands(id, i, l.fem)) assert(p.every(v => v > 0 && v < 1)); }
});
test('every picture the games ask for exists in both styles', async () => {
  const { loadHd } = await import('../hd.js'), h = await loadHd(), ids = [...new Set([...file('game.js').matchAll(/sprite\('([\w-]+)'/g)].map(m => m[1]))]; assert.ok(ids.length > 7);
  for (const id of ids) { if (id !== 'stroll') assert.notEqual(sprite(id, 'upperA', LOOK), '', id); assert.notEqual(h.sprite(id, 'upperA', LOOK), '', id); }
});
