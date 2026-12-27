import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import * as L from '../loot.js';
import * as C from '../coach.js';
import { cleanLook, sprite, LOOK } from '../sprites.js';

test('art is complete and every row lines up', () => {
  for (const [n, , rows] of L.BOSSES) assert.equal(new Set(rows.map(r => r.length)).size, 1, n);
  for (const [n, , rows] of Object.values(L.PETS)) assert.equal(new Set(rows.map(r => r.length)).size, 1, n);
  for (const f of [...L.FOODS, ...L.BAG, L.POW, L.GLOVE, L.BIN, L.HYDRANT, L.CRATE, L.SIGN, L.BALL, L.BOT, L.DRONE, ...L.DISKS, ...L.HOLDS, ...L.FRUIT, L.CLOCK, L.BBALL, L.BOARD, L.HOOP, L.PUCK, L.PADS, L.TARGET]) assert.equal(new Set(f.map(r => r.length)).size, 1);
  for (const top of Object.keys(L.HATS)) assert.notEqual(sprite('cheer', 'upperA', { ...LOOK, top }), sprite('cheer', 'upperA', LOOK), top);
});
test('a warm-up then a boss every week, with a different boss each time', () => {
  assert.deepEqual([...Array(11).keys()].map(n => L.stageFor(n).id), ['run', 'rope', 'box', 'climb', 'bots', 'slash', 'goal', 'hoop', 'lift', 'hockey', 'run']);
  assert.equal(new Set([...Array(8)].map((_, i) => L.stageFor(i).foe)).size, 8); assert.match(L.stageFor(9).foe, /returns/); assert.equal(L.bossOf(L.stageFor(1)).id, 'boss');
  assert.equal(L.stageFor(3, L.DASH).id, 'dash');
  const w = [...Array(400)].map((_, i) => L.isDash(C.addDays('2026-12-21', i * 7))), k = w.filter(Boolean).length; assert.ok(k > 60 && k < 140, k); assert.ok(!w.some((x, i) => x && w[i + 1]));
});
test('chests always give coins, never repeat, and are never empty three times running', () => {
  const s = C.emptyState(); let gap = 0, week = '2027-01-04';
  for (let i = 0; i < 80; i++, week = C.addDays(week, 7)) {
    const g = C.rollChest(s, i % 2); assert.ok(g.coins >= 50 && g.coins <= 150); const full = C.ownedLoot(s).length === Object.keys(L.LOOT).length;
    if (!full) { gap = g.item ? 0 : gap + 1; assert.ok(gap < 3); } s.games[week] = [g.coins, g.item];
  }
  const all = C.ownedLoot(s); assert.equal(new Set(all).size, all.length); assert.equal(all.length, Object.keys(L.LOOT).length);
  assert.equal(C.progress(s).level, 1); assert.equal(C.progress(s).xp, 0); assert.ok(C.coins(s) > 4000);
  assert.deepEqual(C.validate(JSON.parse(JSON.stringify(s))).games, s.games);
});
test('a full week earns one stage, and an opened chest is kept and survives syncing', () => {
  const s = C.emptyState(); s.banked = ['2027-01-04', '2027-01-11']; assert.equal(C.stagesWaiting(s).length, 2); assert.equal(C.nextStage(s, '2027-01-20').week, '2027-01-04');
  const other = structuredClone(s); s.games['2027-01-04'] = [100, 'pet:cat']; other.games['2027-01-11'] = [50, null]; assert.equal(C.stagesWaiting(s).length, 1);
  assert.equal(Object.keys(C.merge(s, other).games).length, 2); assert.ok(C.loses(s, other));
  s.banked = []; assert.deepEqual(C.ownedLoot(s), ['pet:cat']);
  const bad = C.validate({ ...C.emptyState(), games: { x: [1], '2027-01-04': [9e9, null], '2027-01-11': [50, 'pet:lion'] } }).games; assert.deepEqual(bad, { '2027-01-11': [50, null] });
  assert.equal(cleanLook({ top: 'cap', pet: 'cat' }).pet, 'cat'); assert.equal(cleanLook({ pet: 'lion' }).pet, undefined);
});
test('every game and boss has its own tune, and each one is written correctly', async () => {
  const { TUNES } = await import('../music.js'), ids = [...L.GAMES, L.DASH].map(g => g[0]).concat(L.BOSSES.map((_, i) => `boss${i}`)); assert.deepEqual(Object.keys(TUNES).sort(), ids.sort());
  for (const [id, t] of Object.entries(TUNES)) { const boss = /bo(ss|x|ts)|run|goal|lift|climb|slash|hoop|hockey/.test(id); assert.equal(t.lead.length, boss ? 16 : 8, id); assert.equal(t.chords.length, t.lead.length, id); if (boss) assert.ok(t.bpm >= (t.club ? 130 : 148) && t.key > 40, id); for (const r of t.lead) { assert.equal(r.length, t.drums.length, id + r); assert.match(r, /^[0-9abc.-]+$/); assert.notEqual(r[0], '-'); } }
  assert.equal(new Set(Object.values(TUNES).map(t => t.lead.join())).size, 19);
});
test('exercises done that week become attacks in the right lanes, and new bests are gold', async () => {
  const s = C.emptyState(), ses = (date, id, w, extra) => ({ id: date, date, workout: 'upperA', done: true, entries: [{ id, sets: [{ w, r: 5 }], ...extra }] });
  s.sessions = [ses('2027-01-05', 'bench', 60), ses('2027-01-12', 'bench', 65), ses('2027-01-13', 'pulldown', 50, { sub: 'pullup' })]; s.act = { yoga: { '2027-01-14': true } };
  const { moves } = C.bossPower(s, '2027-01-11'), by = Object.fromEntries(moves.map(m => [m.name, m])); assert.deepEqual([by['Bench press'].lane, by['Lat pulldown']?.lane ?? moves[1].lane, by.Yoga.lane], [0, 1, 3]); assert.equal(by['Bench press'].gold, true); assert.equal(moves[1].pose, 'pulldown'); assert.equal(moves[1].gold, false);
  assert.equal(C.laneOf('squat'), 2); assert.ok(C.bossPower(C.emptyState(), '2027-01-11').moves.length >= 3);
});
test('coins buy things once, and never go below nothing', () => {
  const s = C.emptyState(); s.games = { '2027-01-04': [150, null], '2027-01-11': [150, 'hat:cap'] }; assert.equal(C.coins(s), 300); assert.equal(C.buy(s, 'hat:cap'), false); assert.equal(C.buy(s, 'pet:dragon'), false); assert.equal(C.buy(s, 'pet:cat'), true); assert.equal(C.coins(s), 0); assert.equal(C.buy(s, 'pet:dog'), false);
  const v = C.validate(JSON.parse(JSON.stringify(s))); assert.deepEqual(C.ownedLoot(v).sort(), ['hat:cap', 'pet:cat']); assert.ok(C.loses(s, C.emptyState()));
});
test('both partners wear down the team boss, and each gets one chest for it', () => {
  const t = '2027-01-20', s = C.emptyState(); s.mate = { name: 'Alex', link: 'a'.repeat(22), team: 250 }; s.pair = 'b'.repeat(22); assert.equal(C.teamBoss(s, t), null); assert.ok(C.keepTeam(s, t)); assert.ok(!C.keepTeam(s, t)); s.team.from = '2027-01-04';
  let b = C.teamBoss(s, t); assert.equal(b.left, C.TEAM_HP - 250 - b.mine); assert.equal(b.waiting, false); s.mate.team = 420; b = C.teamBoss(s, t); assert.equal(b.waiting, true); s.team.won++; b = C.teamBoss(s, t); assert.equal(b.waiting, false); assert.equal(b.n, 1); assert.equal(C.validate({ ...s, mate: null }).team.won, 1);
});
test('the fight chart uses every exercise and leaves time to react', async () => {
  const { chart } = await import('../game.js'), mk = n => [...Array(n)].map((_, i) => ({ name: 'm' + i, lane: i % 4 }));
  for (const [n, len, bar] of [[1, .21, 8], [5, .165, 8], [24, .19, 8], [60, .2, 8]]) { const c = chart(mk(n), len, bar, 9); assert.ok(c.length <= 60); assert.ok(c.at(-1).at * len > 16 && c.at(-1).at * len < 36); assert.equal(new Set(c.map(x => x.name)).size, Math.min(n, 60)); assert.ok(c.every((x, i) => !i || (x.at - c[i - 1].at) * len > .3)); assert.ok(c[0].at * len >= 1.55); }
});
test('the companion hatches after one full week and only ever grows', () => { const names = [0, 1, 4, 8, 16].map(w => L.stageOf(w)[1]); assert.equal(new Set(names).size, 5); const w = [...Array(20)].map((_, i) => +L.buddy(i, 1, 48).match(/width="(\d+)"/)[1]); assert.ok(w.slice(1).every((x, i) => i < 1 || x >= w[i])); assert.equal(L.areaOf(4).name, 'Sunny Beach'); });
test('real team damage reaches the partner', async () => {
  const F = await import('../meals.js'), P = await import('../program.js'), s = C.emptyState(); P.useProgram({ ex: {}, week: Array(7).fill('rest') });
  try { s.sports = ['yoga']; s.sportDays = { yoga: [1, 3] }; s.act = { yoga: { '2027-01-04': true, '2027-01-11': true, '2027-01-13': true } }; s.team = { link: 'a'.repeat(22), from: '2027-01-04', won: 0 };
    assert.equal(C.teamDamage(s, '2027-01-14'), 150); const got = F.readShare(F.mateShare(s, '2027-01-14'), 'b'.repeat(22)); assert.equal(got.team, 150); const me = C.emptyState(); me.mate = got; assert.equal(C.validate(JSON.parse(JSON.stringify(me))).mate.team, 150);
  } finally { P.useProgram(null); }
});

test('the kitchen game comes round on the same weeks for both partners', () => {
  const w = [...Array(300)].map((_, i) => C.addDays('2026-12-21', i * 7)); for (const x of w) assert.equal(!!L.kitchen(x), L.isDash(x));
  assert.equal(L.stageFor(2, L.DASH).name, 'Dinner dash');
  const s = { ...C.emptyState(), games: {} }, x = w.find(L.kitchen); assert.notEqual(C.nextStage(s, x).id, L.kitchen(x)[0]); assert.equal(C.nextStage({ ...s, mate: { name: 'Alex' } }, x).id, L.kitchen(x)[0]);
});
test('every hair style is its own picture, and an unknown one falls back', async () => {
  const { STYLES } = await import('../sprites.js'); for (const id of ['cheer', 'squat']) assert.equal(new Set(Object.keys(STYLES).map(style => sprite(id, 'upperA', { ...LOOK, style }))).size, 17);
  for (const style of Object.keys(STYLES)) assert.equal(cleanLook({ style }).style, style); assert.equal(cleanLook({ style: 'nope' }).style, 'short');
});

test('the dragon egg is earned from a weekly chest, and only grows from then on', () => {
  const s = C.emptyState(); s.egg = 1; s.banked = ['2027-01-04', '2027-01-11']; assert.equal(C.palWeeks(s), null); assert.ok(!C.ownedLoot(s).includes(L.EGG)); assert.equal(L.PRICE[L.LOOT[L.EGG][1]], undefined);
  s.games = { '2027-01-04': [100, L.EGG] }; assert.equal(C.palWeeks(s), 1); assert.ok(C.ownedLoot(s).includes(L.EGG)); assert.equal(C.palWeeks(C.validate(JSON.parse(JSON.stringify(s)))), 1); s.banked.pop(); assert.equal(C.palWeeks(s), 0);
  assert.equal(C.palWeeks({ ...C.emptyState(), banked: ['2026-12-14'] }), 1); // hatched before the change
  let got = 0, weeks = 0; for (let k = 0; k < 600; k++) { const x = C.emptyState(); for (let i = 0, w = '2027-01-04'; i < 60; i++, w = C.addDays(w, 7)) { const g = C.rollChest(x, 1); x.games[w] = [g.coins, g.item]; if (g.item === L.EGG) { got++; weeks += i + 1; break; } } }
  assert.equal(got, 600); assert.ok(weeks / got > 4.5 && weeks / got < 9, weeks / got); assert.notEqual(C.rollChest(C.emptyState(), 1, () => 0, true).item, L.EGG);
});
test('the app and the games import every piece of shared art they use', async () => {
  const { readFileSync } = await import('node:fs');
  for (const f of ['app.js', 'game.js']) {
    const src = readFileSync(new URL(`../${f}`, import.meta.url), 'utf8'), names = src.match(/import \{([^}]+)\} from '\.\/loot\.js'/)[1].split(',').map(s => s.trim());
    const code = src.replace(/^import .*$/gm, '').replace(/\/\/ .*$/gm, '');
    for (const n of Object.keys(L).filter(n => /^[A-Z]{3,}$/.test(n))) if (new RegExp(`(?<![\\w.'"$-])${n}(?![\\w'":-])`).test(code) && !new RegExp(`(const|let) [^;]*\\b${n} =`).test(code)) assert.ok(names.includes(n), `${f} uses ${n} without importing it`);
  }
});

test('every game ends with the victory music', () => {
  const end = readFileSync(new URL('../game.js', import.meta.url), 'utf8').match(/const finish = [\s\S]*?\n    \/\//)[0];
  assert.match(end, /if \(win\)/); assert.match(end, /\n\s*cheer\(/);
});
