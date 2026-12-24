// The 16-bit look is a trial for the owner. These keep it complete and keep it out of everyone else's way.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { sprite, setHd, hd16, foeArt, SPRITES, LOOK, PARTNER, FITS } from '../sprites.js';
import { BOSSES, TEAM, HATS } from '../loot.js';

const file = f => readFileSync(new URL('../' + f, import.meta.url), 'utf8');
globalThis.fetch = async f => ({ ok: true, json: async () => JSON.parse(file(f)) });

test('the 16-bit look is off until it is asked for, and leaves 8-bit exactly as it was', async () => {
  assert.equal(hd16(), null);
  const before = SPRITES.map(id => sprite(id, 'upperA', LOOK)), boss = foeArt(BOSSES[3], 96);
  const { loadHd } = await import('../hd.js'); setHd(await loadHd());
  assert.match(sprite('squat', 'upperA', LOOK), /class="sprite hd"/); assert.match(foeArt(BOSSES[3], 96), /class="sprite hd"/);
  assert.match(foeArt(TEAM[0], 96), /class="pix/);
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
