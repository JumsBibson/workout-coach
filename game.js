// The end-of-week bonus games. None of them can be lost: a better score only means more bonus EXP.
import { sprite, foeArt, SKINS, HAIRS } from './sprites.js';
import { pix, prop, hd16, FOODS, BAG, POW, GLOVE, BELL, DISC, COIN, BIN, HYDRANT, CRATE, SIGN, SHOE, CROSSED, DOUBLE, SHIELD, BALL, BOT, DRONE, DISKS, HOLDS, FRUIT, CLOCK, BBALL, BOARD, HOOP, PUCK, PADS, TARGET } from './loot.js';
import { TIPS, plan, trickster, ARRIVE } from './tricks.js';
import { cutin, auras, inferno, crumble, panic, nextFinish, CHARGE, PANIC } from './cutin.js';
import { TUNES, startTune, fanfare, thump, beam, musicOn, setMusic } from './music.js';

const $ = s => document.querySelector('#game ' + s);
const rand = (a, b) => a + Math.random() * (b - a), pick = l => l[Math.floor(Math.random() * l.length)];
const esc = s => String(s).replace(/[&<>"]/g, c => `&#${c.charCodeAt(0)};`);
const put = (el, x, y, more = '') => { el.style.transform = `translate(${Math.round(x)}px, ${Math.round(y)}px) ${more}`; };
const node = (html, cls) => { const d = document.createElement('div'); d.className = cls; d.innerHTML = html; $('.stage').append(d); return d; };
const NOTE = pix(['....yyyyy.', '....yyyyy.', '....y...y.', '....y...y.', '....y...y.', '....y...y.', '..yyy.yyy.', '.yyyyyyyy.', '..yy...yy.'], 26);
const ENDING = 'workout-coach:finish'; // the last two endings, so the same one never comes three times running
const DISH = ['Burger', 'Eggs', 'Salad', 'Noodles', 'Pizza'];
const food = () => { const i = Math.floor(Math.random() * FOODS.length); return prop(`food:${i}`, FOODS[i], 32); };
// Shows one picture of a pose at a time, for games that decide when the character moves.
const flick = el => { const l = [...el.querySelectorAll('.fr, .hf')]; let now = -1; return i => { if (i !== now) { now = i; l.forEach((f, j) => { f.style.visibility = i === j ? 'visible' : 'hidden'; }); } }; };
// The victory pose: standing still, one fist thrown in the air and held there. Call it with the seconds since the win.
const wide16 = (id, from, look, size) => hd16() ? Math.round(size * hd16().wide(id, look.fem) / hd16().wide(from, look.fem)) : size;
export const victor = (el, shirt, look, size, flip, id = 'win') => { el.classList.add('still'); el.innerHTML = sprite(id, shirt, look, size, flip); const show = flick(el); show(0); return t => show(t < .28 ? 0 : t < .4 ? 1 : 2 + Math.floor((t - .4) / .5) % 2); };
const buzz = n => navigator.vibrate?.(n);
// The winner's pose at the end of a warm-up. It stays the same size as the picture it takes over from.
const bow = (me, from, look, size, x, floor) => { const id = from === 'hockey' ? 'icewin' : 'win', w = wide16(id, from, look, size), pose = victor(me, 'upperA', look, w, false, id); put(me, x + (size - w) / 2, floor - w); let s = 0; const tick = setInterval(() => { s += .1; pose(s); if (!me.isConnected) clearInterval(tick); }, 100); };
// The buttons under a warm-up. list: [name, picture, label]. They light up when it is time to press them.
const buttons = (on, top, H, list, go, cls = '') => { const p = node('', `pads ${cls}`); p.style.cssText = `top:${top + 8}px;height:${H - top - 16}px`; return Object.fromEntries(list.map(([id, icon, label]) => {
  const b = document.createElement('button'); b.className = `zone z-${id}`; b.dataset.move = id; b.innerHTML = `${icon}<b>${label}</b><i></i>`; p.append(b);
  on(b, 'pointerdown', e => { e.preventDefault(); e.stopPropagation(); go(id); }); on(b, 'click', e => { if (!e.detail) go(id); }); return [id, b]; })); };
const lit = (b, yes) => { b.classList.toggle('on', yes); if (yes) b.setAttribute('aria-current', 'true'); else b.removeAttribute('aria-current'); };
const light = b => { b.classList.add('hit'); setTimeout(() => b.classList.remove('hit'), 180); };
// The 8-bit street: a skyline, a row of shops and the road
const street8 = (n, w, h) => {
  const c = document.createElement('canvas'), x = c.getContext('2d'), box = (col, ...r) => { x.fillStyle = col; x.fillRect(...r); }; c.width = w; c.height = h;
  if (n === 'far') { box('#1b1c3c', 0, 0, w, h); for (let i = 0; i < 26; i++) box('#a9adc6', i * 37 % w, i * 23 % 60, 1, 1); box('#f4f4e8', 66, 14, 8, 8); box('#1b1c3c', 66, 14, 3, 4); [[0, 14, 60], [14, 12, 74], [26, 16, 50], [42, 13, 68], [55, 17, 58], [72, 18, 72]].forEach(([a, b, y]) => { box('#2c2e5c', a, y, b, h - y); for (let j = y + 4; j < h; j += 5) for (let i = a + 2; i < a + b - 2; i += 4) if ((i * 7 + j * 3) % 5 < 2) box('#ffcb3d', i, j, 1, 2); }); }
  else if (n === 'near') [[0, 28, 8, '#7a3350', '#ff5268'], [28, 24, 16, '#34508c', '#4fd6c8'], [60, 30, 4, '#54358c', '#f58ac0'], [90, 22, 14, '#2f6d4c', '#d4f04a']].forEach(([a, b, y, col, neon]) => { box(col, a, y, b, h - y); box('#12121f', a + b - 1, y, 1, h - y); box(neon, a + 3, y + 4, b - 7, 3); for (let i = 0; i < b - 2; i += 4) { box('#f4f4e8', a + i, 24, 2, 4); box(neon, a + i + 2, 24, 2, 4); } box('#ffe08a', a + 2, 30, b - 10, 12); box('#12121f', a + b - 7, 30, 5, 20); }), box('#6f7599', 55, 8, 1, 42), box('#ffcb3d', 53, 6, 5, 3), box('#6f7599', 115, 8, 1, 42), box('#ffcb3d', 113, 6, 5, 3);
  else { box('#3d4170', 0, 0, w, 4); box('#6f7599', 0, 0, w, 1); box('#5b62a0', 0, 3, w, 1); box('#23243f', 0, 4, w, h - 4); box('#ffcb3d', 3, 8, 11, 1); }
  return c.toDataURL();
};
const floorMat = (top, H) => { const m = node('', 'mat'); m.style.cssText = `top:${top - 12}px;height:${H - top + 12}px`; return m; };

// The city behind a game, standing still
const skyline = (names, floor, st) => { const hd = hd16(), px = hd ? 2 : 4; for (const n of names) { const el = node('', `strip s-${n}`), h = n === 'far' ? floor : hd ? 260 : 200, [w, full] = hd ? { far: [640, 480], near: [960, 260] }[n] : { far: [360, 480], near: [480, 200] }[n]; el.style.cssText = `top:${floor - h}px;height:${h}px`; el.style.backgroundImage = `url(${hd ? `hd/${hd.kind === 'mix' ? 'mix-' : ''}run-${n}.png` : street8(n, w / px, full / px)})`; el.style.backgroundSize = `${w}px ${full}px`; } };
// Words and bits that fly off and are gone in a moment
const pop = (x, y, text, cls = '') => { const p = node(text, `pop ${cls}`); p.style.left = `${Math.round(x - 40)}px`; p.style.top = `${Math.round(y)}px`; setTimeout(() => p.remove(), 600); };
const bits = (x, y, col, n = 9) => { for (let i = 0; i < n; i++) { const d = node('', 'dust'); d.style.cssText = `left:${x}px;top:${y}px;background:${pick([].concat(col))};box-shadow:none;--x:${rand(-80, 80)}px;--y:${rand(-90, 40)}px`; setTimeout(() => d.remove(), 600); } };
const keys = (on, map, go) => on(document, 'keydown', e => { const id = map[e.key]; if (id && !e.repeat && !(e.key === ' ' && e.target.closest?.('button'))) { e.preventDefault(); go(id); } });

// o: { stage, look, partner: [look, name], pet: size => picture, moves, boost, power, sound, audio }. Gives a score from 0 to 1, or null if it was skipped.
export function play(o) {
  const root = document.querySelector('#game'), s = o.stage, boss = s.id === 'boss';
  root.hidden = false; root.className = `g-${s.id}${hd16() ? ' hd16' : ''}`; document.body.classList.add('gaming');
  root.innerHTML = `<div class="g-top"><h2>${esc(s.title)}</h2><button id="gmusic" aria-label="Music">${NOTE}</button><button class="link" id="gskip" aria-label="${boss ? 'Skip to the chest' : 'Leave the game'}">Skip</button></div><div class="g-bar" id="gbar"><i></i></div><p class="g-say" aria-live="polite"></p><div class="stage"></div>
    <div class="g-intro"><div class="panel">${boss ? foeArt(s.boss, 160, 'bob') : ''}<h1>${boss ? 'BOSS FIGHT!' : esc(s.title)}</h1>${boss ? `<h2>${esc(s.title)}</h2>` : ''}${boss ? `<p>"${esc(s.boss[1])}"</p><p>${s.team ? `You and ${esc(o.partner[1])} wore it down together. Land the final blow!` : `${s.quest ? 'Your activities' : 'This week’s training'} gave you <b>${o.power} power</b>.`}</p>` : ''}<p>${esc(s.how.replace('your partner', o.partner[1]))}</p>${boss && !s.team ? `<p class="tip"><b>Watch out!</b> ${esc(TIPS[s.boss[0]])}</p>` : ''}<button class="btn main" id="gstart">Start</button></div></div>`;
  $('#gstart').focus({ preventScroll: true });
  const tune = startTune(o.audio, boss ? s.tune || `boss${s.n % 8}` : s.id, pace(s), hd16() ? 16 : 8), mb = $('#gmusic'); let win = null, fx = null; const show = () => mb.setAttribute('aria-pressed', musicOn()); show();
  mb.addEventListener('click', () => { setMusic(!musicOn()); tune.on(musicOn()); win?.on(musicOn()); show(); });
  return new Promise(done => {
    const off = new AbortController(), on = (el, ev, f) => el.addEventListener(ev, f, { signal: off.signal, passive: false });
    let ended = false, step = null, last = 0, won = null; const cheer = beat => { tune.stop(); win = fanfare(o.audio, hd16() ? 16 : 8, beat); };
    const close = v => { if (off.signal.aborted) return; off.abort(); tune.stop(); win?.stop(); fx?.stop(); ended = true; root.hidden = true; root.innerHTML = ''; document.body.classList.remove('gaming'); done(v); };
    const say = t => { const e = $('.g-say'); if (e) e.textContent = t; }, bar = v => { $('#gbar i').style.width = `${Math.max(0, Math.min(1, v)) * 100}%`; };
    const finish = (score, text) => { if (ended) return; ended = true; say(text); 
      if (win) { setTimeout(() => close(score), 1500); return; } // the boss fight has already played its fanfare
      cheer(.35); if (!musicOn()) o.sound([523, 659, 784, 1047], .1); won = score; setTimeout(() => close(score), 3900); setTimeout(() => on(root, 'pointerup', e => { if (!e.target.closest('#gmusic, #gskip')) close(score); }), 1600); }; // the victory music, or a tap to move on
    // Time only passes while the app is on screen, so a phone call doesn't cost anything.
    const loop = now => { if (ended) return; const dt = Math.min(50, now - (last || now)) / 1000; last = now; step(dt); requestAnimationFrame(loop); };
    on($('#gskip'), 'click', () => close(won));
    on($('#gstart'), 'click', () => {
      $('.g-intro').remove(); const st = $('.stage'), ctx = { ...o, tune, st, cheer: () => cheer(), roar: (kind, secs) => { fx?.stop(); fx = beam(o.audio, kind, secs, hd16() ? 16 : 8); }, W: st.clientWidth, H: st.clientHeight, on, say, bar, finish, over: () => ended };
      step = PLAY[s.id](ctx); requestAnimationFrame(loop);
    });
  });
}

// Lanes, left to right. Each exercise belongs to one of them.
const LANES = [['Push', '#e0344c', 'ArrowLeft'], ['Pull', '#4f8be8', 'ArrowDown'], ['Legs', '#3f9a55', 'ArrowUp'], ['Move', '#c98a12', 'ArrowRight']];
const ARROW = pix(['...w...', '..www..', '.wwwww.', 'wwwwwww', '..www..', '..www..', '..www..'], 24);
const TURN = [-90, 180, 0, 90];
// How much quicker the music and the fight get as the weeks go by
const pace = s => 1 + (['boss', 'box', 'bots', 'goal', 'lift', 'climb', 'slash', 'hoop', 'hockey'].includes(s.id) ? Math.min(.08, s.round * .01) : Math.min(.2, s.round * .02));
// Which exercise comes when: they take turns, without the same lane twice in a row if that can be helped.
export function chart(moves, len, bar, round) {
  const fast = len * 2 < .31 ? 3 : 2, late = Math.max(.2, .4 - round * .03), // a gallop to start with, then every beat
     out = [], few = new Set(moves.map(m => m.lane)).size < 3;
  let at = Math.ceil(1.6 / len / 4) * 4, left = [], prev = -1; const total = Math.max(22, Math.min(30, moves.length + 6)) * 2;
  for (let k = 0; k < total; k++) {
    if (!left.length) left = [...moves]; let i = left.findIndex(m => m.lane !== prev); const m = left.splice(Math.max(0, i), 1)[0], lane = few ? [0, 2, 1, 3, 1, 0, 3, 2][k % 8] : m.lane;
    out.push({ ...m, lane, at }); prev = lane; at += k < total * late && k % 3 === 0 ? fast * 2 : fast;
  }
  return out;
}

const PLAY = {
  // A sprint through the city at night. Things come at you: jump over them, slide under them or punch through them. It never stops speeding up.
  run({ pet, st, W, H, look, on, say, bar, finish, stage, sound, audio, tune }) {
    const ring = H - 112, size = Math.min(190, W * .5, ring * .46), hd = hd16(), time = 30, meX = W * .06, cx = meX + size * .5;
    // Three strips slide past at different speeds. In 8-bit they are drawn here, in 16-bit they are pictures.
    const strips = [['far', .1], ['near', .42], ['road', 1]].map(([n, pace]) => { const el = node('', `strip s-${n}`), px = hd ? 2 : 4, [w, h] = hd ? { far: [320, 240], near: [480, 130], road: [96, 60] }[n] : { far: [90, 120], near: [120, 50], road: [24, 12] }[n]; el.style.cssText = n === 'far' ? `top:0;height:${ring}px` : n === 'near' ? `top:${ring - 14 - h * px}px;height:${h * px}px` : `top:${ring - 14}px;height:${H - ring + 14}px`; el.style.backgroundImage = `url(${hd ? `hd/${hd.kind === 'mix' ? 'mix-' : ''}run-${n}.png` : street8(n, w, h)})`; el.style.backgroundSize = `${w * px}px ${h * px}px`; return { el, pace, px }; });
    const me = node(sprite('sprint', 'upperA', look, size), 'me still'), show = flick(me), steps = new Set(me.querySelectorAll('.fr, .hf')).size - 5, buddy = pet(38) ? node(pet(38), 'me') : null; if (buddy) st.insertBefore(buddy, me);
    const MOVES = { jump: ['Jump', ARROW], slide: ['Slide', `<span class="pad-art">${ARROW}</span>`], punch: ['Punch', prop('glove', GLOVE, 36)] }, things = [], coins = [], line = ['jump', 'jump', 'slide', 'slide', 'punch', 'punch', 'jump', 'slide', 'punch'], seen = {};
    let t = 0, gone = 0, stride = 0, next = .5, n = 0, cleared = 0, run = 0, best = 0, got = 0, out = 0, act = null, stun = 0, turbo = 0, drip = 0, jolt = 0, target = null, last = ['', ''], ups = [];
    const pop = (x, y, text, cls = '') => { const p = node(text, `pop ${cls}`); p.style.left = `${Math.round(x - 40)}px`; p.style.top = `${Math.round(y)}px`; setTimeout(() => p.remove(), 600); };
    const bits = (x, y, col) => { for (let i = 0; i < 9; i++) { const d = node('', 'dust'); d.style.cssText = `left:${x}px;top:${y}px;background:${col};box-shadow:none;--x:${rand(-20, 110)}px;--y:${rand(-90, 50)}px`; setTimeout(() => d.remove(), 600); } };
    const eta = (o, v) => (o.x + o.w / 2 - (o.kind === 'punch' ? cx + size * .42 : cx)) / v; let speed = W * .6;
    const start = (kind, long) => { act = { kind, t: 0, long }; light(zone[kind]); buzz(12); thump(audio, 'duck'); };
    const go = k => { if (t >= time || stun > 0) return; if (target?.kind === k) { const e = Math.max(0, eta(target, speed)); target.ok = true; lit(zone[k], false); start(k, k === 'punch' ? e + .16 : Math.max(.6, e + .28)); target = null; } else if (!act) start(k, { jump: .6, slide: .5, punch: .3 }[k]); };
    const zone = buttons(on, ring + 2, H, Object.entries(MOVES).map(([id, [label, icon]]) => [id, icon, label]), go, 'three tall');
    // A flick up or down on the street works too
    let from = null; on(st, 'pointerdown', e => { e.preventDefault(); from = e.clientY; }); on(st, 'pointermove', e => { if (from === null) return; const d = e.clientY - from; if (Math.abs(d) > 32) { from = null; go(d < 0 ? 'jump' : 'slide'); } }); on(document, 'pointerup', () => { from = null; });
    on(document, 'keydown', e => { const id = { ArrowUp: 'jump', ArrowDown: 'slide', ArrowRight: 'punch', ' ': 'jump' }[e.key]; if (id && !e.repeat && !(e.key === ' ' && e.target.closest?.('button'))) { e.preventDefault(); go(id); } });
    const coin = (x, y, free) => { const el = node(prop('coin', COIN, 22), 'grab'); st.insertBefore(el, me); coins.push({ el, x, y, free }); if (!free) out++; };
    const add = kind => {
      const pic = kind === 'jump' ? pick([['bin', BIN, .36], ['hydrant', HYDRANT, .3]]) : kind === 'slide' ? ['sign', SIGN, .82] : ['crate', CRATE, .4], w = Math.round(size * pic[2]), el = node(prop(pic[0], pic[1], w), `thing t-${kind}`); st.insertBefore(el, me); const x = W + 10; n++;
      if (kind === 'slide') { const h = Math.round(ring - size * .6); el.style.height = `${h}px`; for (const i of [-1, 0, 1]) coin(x + w / 2 + i * 26 - 11, ring - 34); } else if (kind === 'jump') for (const [i, y] of [[-1, 1.02], [0, 1.16], [1, 1.02]]) coin(x + w / 2 + i * 30 - 11, ring - size * y);
      things.push({ kind, el, x, w, pic: pic[0] }); if (!seen[kind]) { seen[kind] = 1; say({ jump: 'Jump over it!', slide: 'Slide under the sign!', punch: 'Punch through the crates!' }[kind]); }
    };
    say('Go, go, go!');
    return dt => {
      const k = Math.min(1, t / time); t += dt; stun -= dt; jolt -= dt; turbo -= dt; speed = W * (.62 + k * .44 + Math.min(.06, stage.round * .008)) * (turbo > 0 ? 1.7 : 1) * (stun > 0 ? .35 : 1); gone += speed * dt; tune.speed(1 + Math.round(k * 9) / 50);
      for (const s of strips) s.el.style.backgroundPositionX = `${-Math.round(gone * s.pace / s.px) * s.px}px`;
      next -= dt; if (next <= 0 && t < time - 1.9 && turbo <= 0) { let kind = line.shift(); if (!kind) do kind = pick(['jump', 'slide', 'punch']); while (kind === last[0] && kind === last[1]); last = [last[1], kind]; add(kind); next = Math.max(.74, 1.5 - k * .85); }
      if (turbo > 0 && (drip -= dt) <= 0) { drip = .09; coin(W + 10, ring - size * (.45 + .3 * Math.sin(t * 5)), true); }
      // One button at a time: the nearest thing that still needs dealing with
      const busy = things.some(o => o.ok && !o.done), near = !busy && stun <= 0 && things.find(o => !o.ok && !o.done && eta(o, speed) < .82) || null; if (near !== target) { for (const id in zone) lit(zone[id], near?.kind === id); target = near; } if (target) zone[target.kind].style.setProperty('--left', Math.max(0, eta(target, speed) / .82));
      if (act && (act.t += dt) >= act.long) { if (act.kind === 'jump') thump(audio); act = null; }
      const up = act?.kind === 'jump' ? Math.sin(act.t / act.long * Math.PI) * Math.min(118, 66 + act.long * 52) : 0, rest = act ? act.long - act.t : 0;
      for (const o of things) {
        o.x -= speed * dt; put(o.el, o.x, o.kind === 'slide' ? 0 : ring - o.el.offsetHeight); if (o.x < -o.w - 20) { o.el.remove(); o.off = true; }
        if (o.done || eta(o, speed) > 0) continue; o.done = true;
        if (o.ok || act?.kind === o.kind) {
          cleared++; run++; best = Math.max(best, run); sound([523 * 2 ** (Math.min(run, 14) / 12)], .06); say(run % 5 === 0 ? `${run} in a row!` : { jump: pick(['Up and over!', 'Nice jump!']), slide: pick(['Smooth!', 'Low and fast!']), punch: pick(['SMASH!', 'KA-POW!']) }[o.kind]);
          if (o.kind === 'punch') { o.el.remove(); o.off = true; bits(o.x + 10, ring - size * .4, '#a8713f'); thump(audio, 'big'); buzz(35); jolt = .12; got += 2; out += 2; pop(o.x + o.w / 2, ring - size * .75, '+2', 'gold'); }
          if (run % 10 === 0) { turbo = 2.6; next = .5; act = null; say('TURBO!'); sound([784, 988, 1175, 1568], .06); for (const x of things) if (!x.done) { n--; x.done = x.off = true; x.el.remove(); bits(x.x, ring - 40, '#ffcb3d'); } for (const id in zone) lit(zone[id], false); target = null; }
        } else { run = 0; stun = .5; act = null; jolt = .2; buzz(40); thump(audio, 'big'); o.el.classList.add('knock'); if (o.kind === 'punch') { o.el.remove(); o.off = true; bits(o.x, ring - size * .4, '#a8713f'); } say(pick(['Whoops! Keep running', 'Ouch! On you go', 'Bump! Back up to speed'])); pop(cx, ring - size, 'BONK!', 'bad'); }
      }
      const mid = act?.kind === 'slide' ? ring - size * .22 : ring - up - size * .55, tall = act?.kind === 'slide' ? size * .26 : size * .62;
      for (const c of coins) { c.x -= speed * dt; put(c.el, c.x, c.y + Math.round(Math.sin(t * 6 + c.x * .02) * 2)); if (Math.abs(c.x + 11 - cx) < size * .28 && Math.abs(c.y + 11 - mid) < tall) { got++; if (c.free) out++; c.off = true; sound([1319 + (got % 4) * 110], .03); } else if (c.x < -30) c.off = true; if (c.off) c.el.remove(); }
      for (const l of [things, coins]) for (let i = l.length; i--;) if (l[i].off) l.splice(i, 1);
      stride += dt * (2.1 + k * .9) * (turbo > 0 ? 1.4 : 1); const pose = stun > 0 ? steps + 4 : up ? steps : act?.kind === 'slide' ? steps + 1 : act?.kind === 'punch' && rest < .4 ? rest < .2 ? steps + 3 : steps + 2 : Math.floor(stride * steps) % steps; show(pose); put(me, meX, ring - size - up);
      if (buddy) { ups.push([t, up]); while (ups.length > 1 && ups[0][0] < t - .14) ups.shift(); put(buddy, Math.max(0, meX - 26), ring - 40 - ups[0][1] * .8 - (ups[0][1] ? 0 : Math.abs(Math.sin(t * 11)) * 6)); }
      st.classList.toggle('rush', turbo > 0); st.style.translate = jolt > 0 ? `${Math.round(rand(-3, 3))}px ${Math.round(rand(-3, 3))}px` : '';
      bar(1 - t / time); if (t >= time && !act) { for (const o of [...things, ...coins]) o.el.remove(); for (const id in zone) lit(zone[id], false); st.style.translate = ''; st.classList.remove('rush'); bow(me, 'sprint', look, size, meX, ring); finish((cleared * 3 + got) / Math.max(1, (n * 3 + out) * .86), `${cleared} cleared! Best run: ${best}`); }
    };
  },
  // The coach calls a move for every turn of the rope. Tap it before the rope comes round. The rope keeps getting quicker.
  rope({ pet, st, W, H, look, on, say, bar, finish, stage, sound, audio, tune }) {
    const ring = Math.round(Math.min(H * .6, H - 186)), size = Math.min(230, W * .6, ring - 78), hd = hd16(), px = size / (hd ? 88 : 32), floor = ring, time = 30; floorMat(ring, H);
    const layer = () => { const c = document.createElement('canvas'); c.width = Math.ceil(W / px); c.height = Math.ceil((ring + 10) / px); const d = node('', 'rope'); d.style.height = `${ring + 10}px`; d.append(c); return c.getContext('2d'); };
    const back = layer(), me = node(sprite('skipping', 'upperA', look, size), 'me still'), front = layer(), show = flick(me), friend = pet(40) ? node(pet(44), 'me') : null;
    // Each move: its name, how high, how long in the air, and its picture
    const MOVES = { left: ['Left foot', 36, .46, 6], jump: ['Jump', 56, .5, 3], right: ['Right foot', 36, .46, 5], cross: ['Cross', 56, .5, 7], twice: ['Double', 78, .86, 3] }, ids = Object.keys(MOVES);
    const icon = { left: prop('shoe', SHOE, 40), right: prop('shoe', SHOE, 40), jump: ARROW, cross: prop('crossed', CROSSED, 40), twice: `<span class="pad-art">${pix(DOUBLE, 24)}</span>` };
    let t = 0, ph = -Math.PI * 1.6, air = 9, move = 'jump', n = 0, hits = 0, run = 0, best = 0, passed = false, fast = false, trip = 0, cur = null, soon = null, done = false, up4 = false, since = 9, line = ['jump', 'jump', 'jump', 'jump']; const seen = {};
    const hands = i => hd ? hd.hands('skipping', i, look.fem) : i === 7 ? [[20.5 / 32, 20 / 32], [12.5 / 32, 20 / 32]] : (y => [[7.5 / 32, y / 32], [24.5 / 32, y / 32]])(i === 1 || i === 4 ? 18 : 20);
    // Moves come in short patterns, so there is a rhythm to get into. Harder ones join in later.
    const sets = () => [['left', 'right', 'left', 'right'], ['jump', 'jump', 'left', 'right'], ['left', 'left', 'right', 'right'], ...(t > 9 ? [['jump', 'cross', 'jump', 'cross'], ['left', 'right', 'cross']] : []), ...(t > 16 ? [['jump', 'jump', 'twice'], ['cross', 'twice'], ['left', 'right', 'twice']] : [])];
    const deal = () => { if (!line.length) line = t > 9 && !seen.cross ? ['cross', 'jump', 'cross'] : t > 16 && !seen.twice ? ['twice', 'jump', 'twice'] : [...pick(sets())]; return line.shift(); };
    const call = () => { cur = soon || deal(); seen[cur] = 1; soon = deal(); done = up4 = false; for (const id of ids) { lit(zone[id], id === cur); zone[id].classList.toggle('soon', id === soon && id !== cur); } };
    const go = id => { if (id !== cur || done || trip > 0 || t >= time) return; done = true; since = 0; lit(zone[id], false); light(zone[id]); buzz(12); thump(audio, 'duck'); };
    const zone = buttons(on, ring, H, ids.map(id => [id, icon[id], MOVES[id][0]]), go, 'skip');
    on(document, 'keydown', e => { const id = { ArrowLeft: 'left', ArrowRight: 'right', ArrowUp: 'jump', ' ': 'jump', ArrowDown: 'cross', d: 'twice' }[e.key]; if (id && !e.repeat && !(e.key === ' ' && e.target.closest?.('button'))) { e.preventDefault(); go(id); } });
    if (friend) put(friend, 6, ring - 52); call(); say('Tap the move that lights up');
    // The rope is drawn pixel by pixel, the same size as the character's. In 16-bit it is a twisted red and cream cord with an outline.
    const draw = (c, [x1, y1], [x2, y2], y, wide) => {
      const pts = [], seen = new Set(), mid = (x1 + x2) / 2; for (let i = 0; i <= 160; i++) { const t = i / 160, a = (1 - t) ** 3, b = 3 * t * (1 - t) ** 2, d = 3 * t * t * (1 - t), e = t ** 3, X = Math.round(a * x1 + b * (mid - wide) + d * (mid + wide) + e * x2), Y = Math.round(a * y1 + (b + d) * (y1 + (y - y1) * 1.33) + e * y2); if (!seen.has(X + ',' + Y)) { seen.add(X + ',' + Y); pts.push([X, Y]); } }
      const dot = (x, y, w, h, col) => { c.fillStyle = col; c.fillRect(x, y, w, h); };
      if (!hd) return pts.forEach(([X, Y]) => dot(X, Y, 1, 1, '#ffcb3d'));
      for (const [X, Y] of pts) dot(X - 1, Y - 1, 4, 4, '#1c0c28');
      pts.forEach(([X, Y], i) => { const red = i % 6 < 3; dot(X, Y, 2, 2, red ? '#a81838' : '#c8a878'); dot(X, Y, i % 3 ? 2 : 1, 1, red ? '#f04858' : '#fff0c8'); });
      for (const [X, Y] of [[x1, y1], [x2, y2]].map(p => p.map(Math.round))) { dot(X - 2, Y - 3, 5, 8, '#1c0c28'); dot(X - 1, Y - 2, 3, 6, '#2848b0'); dot(X - 1, Y - 2, 1, 6, '#68a0f8'); }
    };
    return dt => {
      const k = Math.min(1, t / time), lap = Math.max(.7, 1.45 - k * .7 - Math.min(.1, stage.round * .012)), spin = Math.PI * 2 / (fast ? .34 : lap); t += dt; since += dt; air += dt; trip -= dt; if (trip <= 0) ph += spin * dt; tune.speed(1 + Math.round(k * 12) / 48);
      // Take off just before the rope arrives, however early the tap was
      const wait = -(ph > .35 ? ph - Math.PI * 2 : ph) / spin; if (done && !up4 && !fast && trip <= 0 && (wait <= .22)) { up4 = true; move = cur; air = 0; }
      const [, tall, long, pose] = MOVES[move], up = air < long ? Math.sin(air / long * Math.PI) * tall : 0, high = Math.cos(ph) < 0, dip = trip > 0 || (done && !up4 && (since < .1 || wait < .3)) || (air > long && air < long + .1), i = dip ? 2 : up ? (pose === 3 && high ? 4 : pose) : high ? 1 : 0, shake = trip > 0 ? Math.round(Math.sin(trip * 50) * 3) : 0; show(i); put(me, W / 2 - size / 2 + shake, floor - size - up); if (friend) put(friend, 6, ring - 52 - Math.max(0, up - 20) * .4);
      const [a, b] = hands(i).map(([x, y]) => [(W / 2 - size / 2 + shake + x * size) / px, (floor - size - up + y * size) / px]), hand = floor - size * .42, y = hand + Math.cos(ph) * (size * .42 + (Math.cos(ph) > 0 ? 4 : 26)), near = Math.sin(ph) < 0; // near = coming down in front
      for (const c of [back, front]) c.clearRect(0, 0, c.canvas.width, c.canvas.height);
      const w = Math.max(6, (size * .3 - up * .5) / px), X = Math.round(W / 2 / px); for (const [q, h] of [[1, 3], [.8, 5]]) { back.fillStyle = 'rgb(10 4 24 / .4)'; back.fillRect(Math.round(X - w * q), Math.round(floor / px - 1 - h / 2), Math.round(w * 2 * q), h > 3 && !hd ? 2 : h > 3 ? h : hd ? h : 1); }
      draw(near ? front : back, a, b, y / px, size * .62 / px); if (fast) { back.globalAlpha = .45; draw(back, a, b, (hand - Math.cos(ph) * size * .5) / px, size * .62 / px); back.globalAlpha = 1; }
      const slap = Math.abs(ph); if (slap < .5) { front.fillStyle = hd ? '#d8c8b0' : '#a9adc6'; for (const s of [-1, 1]) for (let j = 0; j < 3; j++) front.fillRect(Math.round(X + s * (w * .7 + slap * 14 + j * 4)), Math.round(floor / px - 1 - slap * (4 + j * 5)), j ? 1 : hd ? 2 : 1, j ? 1 : hd ? 2 : 1); }
      if (cur && !done) zone[cur].style.setProperty('--left', Math.max(0, wait / lap));
      if (ph > .2 && !passed) {
        passed = true;
        if (fast) { fast = false; sound([1175, 1568], .05); say('Double! Wow!'); call(); }
        else { n++; if (done) { hits++; run++; best = Math.max(best, run); sound([523 * 2 ** (Math.min(run, 14) / 12)], .06); if (cur === 'twice') { fast = true; lit(zone[cur], false); } else { say(run % 5 === 0 ? `${run} in a row!` : cur === 'cross' ? pick(['Slick!', 'Fancy!']) : pick(['Nice!', 'Yes!', 'Smooth!', 'Light feet!'])); call(); } }
          else { run = 0; trip = .5; ph = .05; buzz(30); thump(audio); say(pick(['Caught your toes! Go again', 'Tangled! Off we go', 'Nearly! Keep turning'])); call(); passed = true; } }
      }
      if (ph > Math.PI) { ph -= Math.PI * 2; passed = false; }
      bar(1 - t / time); if (t >= time && !fast && (air > long)) { for (const id of ids) { lit(zone[id], false); zone[id].classList.remove('soon'); } for (const c of [back, front]) c.clearRect(0, 0, c.canvas.width, c.canvas.height); bow(me, 'skipping', look, size, W / 2 - size / 2, floor); finish(hits / Math.max(1, n * .88), `${hits} skips! Best run: ${best}`); }
    };
  },
  // Up a wall with no buttons: the next hold lights up on the wall itself. Tap it and the character jumps to it.
  climb({ pet, st, W, H, look, on, say, bar, finish, stage, sound, audio, tune }) {
    const size = Math.min(170, W * .44), hd = hd16(), time = 30, unit = size / 32, grip = H * .5, holdW = Math.round(Math.max(44, unit * 11)), near = Math.max(52, W * .15);
    const wall = node('', 'wall'), px = hd ? 2 : 4, tile = hd ? 240 : 160; wall.style.cssText = `width:100%;height:100%;background-size:${tile}px`; if (hd) wall.style.backgroundImage = `url(hd/${hd.kind === 'mix' ? 'mix-' : ''}wall.png)`; else { const c = document.createElement('canvas'), x = c.getContext('2d'); c.width = c.height = tile / px; x.fillStyle = '#3d3a5e'; x.fillRect(0, 0, 40, 40); [[0, 0, 20, 20, '#474470'], [20, 20, 20, 20, '#474470'], [0, 19, 40, 1, '#2c2a48'], [0, 39, 40, 1, '#2c2a48'], [19, 0, 1, 40, '#2c2a48'], [39, 0, 1, 40, '#2c2a48'], [9, 9, 2, 2, '#23213c'], [29, 9, 2, 2, '#23213c'], [9, 29, 2, 2, '#23213c'], [29, 29, 2, 2, '#23213c']].forEach(([a, b, w, h, col]) => { x.fillStyle = col; x.fillRect(a, b, w, h); }); wall.style.backgroundImage = `url(${c.toDataURL()})`; }
    const tag = node('', 'kilos'), friend = pet(34) ? node(pet(34), 'me') : null, me = node(`<div class="turn">${sprite('climber', 'upperA', look, size)}</div>`, 'me still'), turn = me.firstChild, show = flick(me); me.style.zIndex = 2;
    // Holds are placed by how high up the wall they are. The first is the one being held.
    const holds = [], old = []; let t = 0, cam = 0, hits = 0, out = 0, run = 0, best = 0, n = 0, slip = 0, jump = 1, left = 0, all = 1, from = [0, 0], pos = [0, 0], side = 1, jolt = 0;
    const add = first => { const o = holds.at(-1), i = n++ % HOLDS.length, el = node(`${prop(`hold:${i}`, HOLDS[i], holdW)}<i></i>`, 'hold'); let x = W * .62; if (!first) { do x = rand(W * .14, W * .86); while (Math.abs(x - o.home) < W * .2); } const h = { el, home: x, x, up: first ? 0 : o.up + rand(H * .17, H * .25), move: !first && t > 13 && n % 3 === 0 ? rand(.6, 1) * (n % 2 ? 1 : -1) : 0, i }; holds.push(h); return h; };
    const spots = Array.from({ length: 7 }, (_, i) => { const el = node(prop(`hold:${i % 4}`, HOLDS[i % 4], Math.round(holdW * .6)), 'hold dud'); return { el, x: rand(0, W - 40), up: i * H * .19 - H * .4 }; });
    // Where the body hangs so that the raised hand is on the hold
    const hang = h => { const s = Math.abs(h.x - W / 2) < W * .1 ? side : h.x > W / 2 ? 1 : -1; return [h.x - (s > 0 ? .77 : .23) * size, h.up + size * .06, s]; };
    const clock = () => { left = all = Math.max(.85, 1.95 - t * .034 - stage.round * .04); out++; };
    const reach = () => { const h = holds[1], quick = left > all * .5; if (slip > 0 || t >= time) return; from = pos; const was = holds.shift(); was.el.classList.add('used'); old.push(was); h.el.classList.remove('on'); h.el.classList.add('hit'); jump = 0; hits++; run++; best = Math.max(best, run); buzz(18); thump(audio, 'duck', .35); sound([262 * 2 ** (Math.min(run, 12) / 12)], .05, .025); add(); // quiet: it plays on every hold
      holds[1].el.classList.add('on'); side = hang(h)[2]; say(run % 5 === 0 ? `${run} in a row!` : quick ? pick(['Quick hands!', 'Flying up!', 'Too easy!']) : pick(['Got it!', 'Keep going!', 'Up you go!'])); if (holds[1].move) say('That one is moving!'); clock(); };
    add(true); for (let i = 0; i < 3; i++) add(); holds[1].el.classList.add('on'); clock(); left = all = 2.4; side = hang(holds[0])[2]; pos = hang(holds[0]).slice(0, 2); from = pos;
    on(st, 'pointerdown', e => { e.preventDefault(); const r = st.getBoundingClientRect(), h = holds[1], dx = e.clientX - r.left - h.x, dy = e.clientY - r.top - (grip + cam - h.up); if (Math.hypot(dx, dy) < near) reach(); }); // tapping anywhere else does nothing
    on(document, 'keydown', e => { if (e.key === ' ' && !e.repeat && !e.target.closest?.('button')) { e.preventDefault(); reach(); } }); say('Tap the hold that lights up');
    return dt => {
      t += dt; jump = Math.min(1, jump + dt / .16); slip -= dt; jolt -= dt; const k = Math.min(1, t / time), cur = holds[0], next = holds[1]; tune.speed(1 + Math.round(k * 8) / 50);
      for (const h of [...holds, ...old]) if (h.move) h.x = h.home + Math.sin(t * 2.2 * h.move) * W * .1;
      const to = hang(cur); pos = [from[0] + (to[0] - from[0]) * jump, from[1] + (to[1] - from[1]) * jump + Math.sin(jump * Math.PI) * 10]; if (jump === 1) from = pos;
      cam += (cur.up - cam) * Math.min(1, dt * 7); const y0 = grip + cam;
      if (slip <= 0 && t < time) { left -= dt; if (left <= 0) { run = 0; slip = .55; jolt = .12; buzz(35); thump(audio); say(pick(['Slipped! You held on', 'Whoa! One hand. Go again', 'Shake it out and reach'])); clock(); } }
      next.el.style.setProperty('--ring', slip > 0 ? 1 : Math.max(0, left / all).toFixed(3));
      for (const l of [holds, old]) for (let i = l.length; i--;) { const h = l[i], y = y0 - h.up; put(h.el, h.x - holdW / 2, y - holdW * .38); if (y > H + 60 && l === old) { h.el.remove(); l.splice(i, 1); } }
      for (const s of spots) { let y = y0 - s.up; if (y > H + 40) { s.up += H * 1.33; s.x = rand(0, W - 40); y = y0 - s.up; } put(s.el, s.x, y); }
      wall.style.backgroundPosition = `50% ${Math.round(cam / px) * px}px`; tag.textContent = `${Math.max(0, Math.round(cam / 32))} m`;
      turn.classList.toggle('flip', side < 0); show(slip > 0 ? 3 : jump < .5 ? 2 : 1); const sway = slip > 0 ? Math.sin(slip * 22) * 5 : 0, mx = pos[0] + sway, my = y0 - pos[1] + (slip > 0 ? 8 : 0); put(me, mx, my); if (friend) put(friend, mx + (side > 0 ? -.02 : .72) * size, my + size * .72);
      st.style.translate = jolt > 0 ? `${Math.round(rand(-2, 2))}px ${Math.round(rand(-2, 2))}px` : ''; st.classList.toggle('rush', run >= 10);
      bar(1 - t / time); if (t >= time && jump === 1 && slip <= 0) { next.el.classList.remove('on'); st.style.translate = ''; st.classList.remove('rush'); turn.classList.remove('flip'); const x = Math.max(4, Math.min(W - size - 4, mx)), f = Math.min(H - 20, my + size), l = node('', 'ledge'); l.style.cssText = `left:${x - 14}px;top:${f - 2}px;width:${size + 28}px`; if (friend) put(friend, x - 12, f - 34); bow(me, 'climber', look, size, x, f); finish(hits / Math.max(1, out * .9), `${Math.round(cam / 32)} metres up! Best run: ${best}`); }
    };
  },
  // Fruit flies up and a swipe cuts it. No buttons: the whole screen is the chopping board.
  slash({ pet, st, W, H, look, on, say, bar, finish, stage, sound, audio, tune }) {
    const hd = hd16(), size = Math.min(170, W * .44, H * .36), floor = H - 14, time = 30, homeX = (W - size) / 2, big = Math.round(Math.min(74, W * .18)), fall = H * 1.9;
    st.classList.add('dojo'); if (!hd) { const c = node('', 'paper'); c.style.height = `${floor - 22}px`; } const mat = floorMat(floor, H); mat.style.top = `${floor - 22}px`; mat.style.height = '60px';
    const me = node(`<div class="turn">${sprite('katana', 'upperA', look, size)}</div>`, 'me still front'), turn = me.firstChild, show = flick(me), tag = node('', 'kilos'); put(me, homeX, floor - size); if (pet(40)) put(node(pet(40), 'me'), 8, floor - 40);
    const q = 3, ink = document.createElement('canvas'); ink.width = Math.ceil(W / q); ink.height = Math.ceil(H / q); const top = node('', 'blade'); top.append(ink); const c = ink.getContext('2d');
    const JUICE = [['#e0344c', '#f4f4e8'], ['#ffcb3d', '#f4f4e8'], ['#f08a3c', '#ffcb3d'], ['#e0344c', '#5cc25a'], ['#ffcb3d', '#c98a12']], NAMES = ['Apple', 'Banana', 'Orange', 'Melon', 'Pineapple'], flying = [], halves = []; let t = 0, next = .4, out = 0, cut = 0, run = 0, best = 0, at = 9, side = 1, up = false, homeAt = homeX, jolt = 0, trail = [], held = null, sweep = 0, sweepAt = 0, waves = 0, stuck = 0;
    const cups = () => { tag.textContent = `${Math.floor(cut / 6)} smoothie${Math.floor(cut / 6) === 1 ? '' : 's'}`; }; cups();
    const toss = (i, x) => { const bad = i < 0, w = bad ? big * .84 : big * [1, 1.15, .95, 1.3, .95][i], art = () => bad ? prop('clock', CLOCK, Math.round(w)) : prop(`fruit:${i}`, FRUIT[i], Math.round(w)), el = node(art(), 'fruit'), h = el.offsetHeight || w, rise = rand(.62, .84) * H; el.style.height = `${h}px`; el.dataset.kind = bad ? 'clock' : 'fruit'; flying.push({ el, i, bad, art, w, h, x, y: H + h / 2, vx: (W / 2 - x) * rand(.15, .5), vy: -Math.sqrt(2 * fall * rise), r: 0, vr: rand(-260, 260) }); if (!bad) out++; };
    const slice = (o, ang) => {
      o.gone = true; side = o.x < W / 2 ? -1 : 1; if (at > .09) up = !up; at = 0; o.el.remove();
      if (o.bad) { run = 0; sweep = 0; stuck = .35; jolt = .25; buzz(60); sound([880, 660, 880, 660], .05); say(pick(['BRRRING! Mind the alarm clocks', 'That was an alarm clock!'])); pop(o.x, o.y - 40, 'BRRRING!', 'bad'); bits(o.x, o.y, ['#9aa0bd', '#e0344c'], 8); return; }
      cut++; run++; best = Math.max(best, run); sweep = t - sweepAt < .3 ? sweep + 1 : 1; sweepAt = t; buzz(15); thump(audio, sweep > 1 ? 'big' : 'hit'); sound([523 * 2 ** (Math.min(run, 14) / 12)], .05); bits(o.x, o.y, JUICE[o.i], 10); cups();
      for (const s of [-1, 1]) { const el = node(`<div class="${s < 0 ? 'half-a' : 'half-b'}">${o.art()}</div>`, 'fruit'); halves.push({ el, x: o.x, y: o.y, w: o.w, h: o.h, vx: s * rand(80, 150), vy: Math.min(o.vy, 0) * .4 - 90, r: o.r, vr: s * 260, a: ang, t: 0 }); }
      if (sweep > 1) { pop(Math.max(66, Math.min(W - 66, o.x)), o.y - 44, sweep === 2 ? 'DOUBLE!' : sweep === 3 ? 'TRIPLE!' : `${sweep} IN ONE!`, 'gold'); jolt = .1; } say(cut % 6 === 0 ? pick(['Smoothie up!', 'Another one blended!']) : run % 10 === 0 ? `${run} in a row!` : `${NAMES[o.i]}! ${pick(['Sliced!', 'Clean cut!', 'Swish!'])}`);
    };
    const where = e => { const r = st.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; };
    // Everything the finger passed through between two points
    const swipe = (a, b) => { if (stuck > 0 || t >= time) return; const dx = b[0] - a[0], dy = b[1] - a[1], l = dx * dx + dy * dy; for (const o of [...flying]) { if (o.gone) continue; const u = l ? Math.max(0, Math.min(1, ((o.x - a[0]) * dx + (o.y - a[1]) * dy) / l)) : 0, d = Math.hypot(a[0] + dx * u - o.x, a[1] + dy * u - o.y); if (d < Math.max(o.w, o.h) * (o.bad ? .4 : .62)) slice(o); } };
    on(st, 'pointerdown', e => { e.preventDefault(); if (held) return; held = { id: e.pointerId, p: where(e) }; trail = [[...held.p, t]]; }); on(st, 'pointermove', e => { if (held?.id !== e.pointerId) return; e.preventDefault(); const p = where(e); swipe(held.p, p); held.p = p; trail.push([...p, t]); });
    for (const n of ['pointerup', 'pointercancel']) on(document, n, e => { if (held?.id === e.pointerId) held = null; });
    // Without a finger to swipe with, the space bar cuts the nearest piece of fruit
    on(document, 'keydown', e => { if (e.key !== ' ' || e.repeat || stuck > 0 || t >= time || e.target.closest?.('button')) return; e.preventDefault(); const o = flying.filter(o => !o.bad && !o.gone && o.y < H * .8).sort((a, b) => b.y - a.y)[0]; if (o) { trail = [[o.x - 60, o.y + 40, t], [o.x + 60, o.y - 40, t]]; slice(o); } }); say('Swipe through the fruit!');
    return dt => {
      t += dt; next -= dt; at += dt; jolt -= dt; stuck -= dt; const k = Math.min(1, t / time); tune.speed(1 + Math.round(k * 8) / 50);
      if (next <= 0 && t < time - 1.6) { waves++; const n = t < 5 ? 1 : t < 13 ? pick([1, 2, 2]) : pick([2, 2, 3, 3]), mid = rand(W * .25, W * .75); for (let i = 0; i < n; i++) toss(Math.floor(Math.random() * FRUIT.length), Math.max(big * .6, Math.min(W - big * .6, n > 1 ? mid + (i - (n - 1) / 2) * big * 1.25 : rand(W * .15, W * .85)))); if (t > 9 && waves % 4 === 0) toss(-1, rand(W * .15, W * .85)); if (waves === 1) say('Swipe through the fruit!'); next = Math.max(.72, 1.25 - t * .018 - stage.round * .02) * (n === 3 ? 1.2 : 1); }
      for (let i = flying.length; i--;) { const o = flying[i]; if (!o.gone) { o.vy += fall * dt; o.x += o.vx * dt; o.y += o.vy * dt; o.r += o.vr * dt; put(o.el, o.x - o.w / 2, o.y - o.h / 2, `rotate(${Math.round(o.r / 15) * 15}deg)`); if (o.y > H + o.h && o.vy > 0) { o.gone = true; o.el.remove(); if (!o.bad) run = 0; } } if (o.gone) flying.splice(i, 1); }
      for (let i = halves.length; i--;) { const o = halves[i]; o.vy += fall * dt; o.x += o.vx * dt; o.y += o.vy * dt; o.r += o.vr * dt; put(o.el, o.x - o.w / 2, o.y - o.h / 2, `rotate(${Math.round(o.r / 15) * 15}deg)`); if (o.y > H + o.h) { o.el.remove(); halves.splice(i, 1); } }
      // The mark the blade leaves: thick where the finger is, thin where it has been
      trail = trail.filter(p => t - p[2] < .16); c.clearRect(0, 0, ink.width, ink.height); for (let i = 1; i < trail.length; i++) { const [x1, y1] = trail[i - 1], [x2, y2] = trail[i], n = Math.ceil(Math.hypot(x2 - x1, y2 - y1) / q) + 1, w = 1 + Math.round(i / trail.length * 3); for (const [f, col] of [[w + 2, '#4fd6c8'], [w, '#ffffff']]) { c.fillStyle = col; for (let j = 0; j <= n; j++) c.fillRect(Math.round((x1 + (x2 - x1) * j / n) / q - f / 2), Math.round((y1 + (y2 - y1) * j / n) / q - f / 2), f, f); } }
      // Each cut starts where the last one ended: down, then up. A step towards the fruit goes with it.
      show(at < .3 ? (i => up ? 4 - i : 2 + i)(at < .05 ? 0 : at < .11 ? 1 : 2) : Math.floor(t / .4) % 2); homeAt += (homeX + (at < .3 ? side * size * .14 : 0) - homeAt) * Math.min(1, dt * 16); put(me, homeAt, floor - size); turn.classList.toggle('flip', side < 0); st.style.translate = jolt > 0 ? `${Math.round(rand(-3, 3))}px ${Math.round(rand(-3, 3))}px` : ''; st.classList.toggle('rush', run >= 10);
      bar(1 - t / time); if (t >= time) { for (const o of [...flying, ...halves]) o.el.remove(); top.remove(); st.style.translate = ''; st.classList.remove('rush'); turn.classList.remove('flip'); bow(me, 'katana', look, size, homeX, floor); finish(cut / Math.max(1, out * .85), `${cut} sliced, ${Math.floor(cut / 6)} smoothies made!`); }
    };
  },
  // One finger, held down and let go. The green part is where the hoop is, so it moves and shrinks as the shots get harder.
  hoop({ pet, st, W, H, look, on, say, bar, finish, stage, sound, audio, tune }) {
    const ring = H - 104, size = Math.min(180, W * .46, ring * .5), floor = ring - 8, hd = hd16(), unit = size / 32, time = 32, ball = Math.round(unit * 6), rimW = Math.round(unit * 9.5), homeX = 4;
    skyline(['far', 'near'], ring - 12, st); const court = node('', 'court'); court.style.cssText = `top:${ring - 26}px;height:${H - ring + 26}px`;
    const pole = node('', 'pole'), backW = Math.round(rimW * .62), back = node(prop('board', BOARD, backW), 'thing'), backH = back.offsetHeight, me = node(sprite('hoops', 'upperA', look, size), 'me still'), show = flick(me), shot = node(prop('bball', BBALL, ball), 'thing'), net = node(prop('hoop', HOOP, rimW), 'thing net-front'); if (pet(38)) put(node(pet(38), 'me'), homeX, floor - 34);
    const gauge = node('<i class="g-green"><i></i></i><b></b><span>Hold</span>', 'gauge'), green = gauge.children[0], pin = gauge.children[1], word = gauge.children[2], tag = node('0 points', 'kilos left'); gauge.style.top = `${H - 66}px`;
    // Where the ball sits in the hands, picture by picture
    const HAND = [[23, 15.5], [23, 15.5], [21, 1], [24, 5]], hand = [0, 1, 2, 3].map(i => { if (!hd) return HAND[i].map(v => v / 32); const h = hd.hands('hoops', i, look.fem); return [(h[0][0] + h[1][0]) / 2 + .02, (h[0][1] + h[1][1]) / 2 - .07]; });
    let t = 0, state = 'ready', held = false, power = 0, wait = .5, clock = 0, out = 0, made = 0, score = 0, pts = 0, run = 0, best = 0, fly = null, rim = [W * .8, ring * .4], goal = rim, mid = .6, wide = .22, jolt = 0, wag = 0, since = 9, n = 0, drip = 0;
    const setUp = () => { const far = n++ ? Math.random() : .5; goal = [W * (.68 + far * .15), ring * rand(.3, .46)]; mid = .42 + far * .38 + rand(-.05, .05); wide = Math.max(.14, .25 - t * .0035 - stage.round * .004); green.style.left = `${(mid - wide / 2) * 100}%`; green.style.width = `${wide * 100}%`; state = 'ready'; clock = 3.4; power = 0; if (held) held = 'late'; };
    const press = () => { if (state !== 'ready' || held || t >= time) return; held = true; state = 'aim'; power = 0; since = 0; buzz(10); say('Let go in the green!'); };
    const letGo = () => { const was = held; held = false; if (state !== 'aim' || was !== true) return; if (since < .08) { state = 'ready'; say('Hold it down, then let go'); return; } const off = power - mid, inside = Math.abs(off) <= wide / 2, gold = Math.abs(off) <= wide / 6; out++; state = 'fly'; since = 0; buzz(15); thump(audio, 'duck');
      fly = { t: 0, x0: homeX + hand[2][0] * size, y0: floor - size * 1.14 + hand[2][1] * size, x1: rim[0] + (inside ? 0 : off > 0 ? rimW * .75 : -rimW * .62), y1: rim[1] - ball * .2, inside, gold, long: off > 0 }; };
    on(st, 'pointerdown', e => { e.preventDefault(); press(); }); on(document, 'pointerup', letGo); on(document, 'pointercancel', () => { if (state === 'aim') state = 'ready'; held = false; }); on(document, 'visibilitychange', () => { if (state === 'aim') state = 'ready'; held = false; });
    on(document, 'keydown', e => { if (e.key === ' ' && !e.target.closest?.('button')) { e.preventDefault(); if (!e.repeat) press(); } }); on(document, 'keyup', e => { if (e.key === ' ') letGo(); }); setUp(); rim = goal; say('Press and hold anywhere');
    const spinArt = shot.firstElementChild;
    return dt => {
      t += dt; since += dt; jolt -= dt; wag -= dt; const k = Math.min(1, t / time); tune.speed(1 + Math.round(k * 6) / 50); rim = rim.map((v, i) => v + (goal[i] - v) * Math.min(1, dt * 9));
      const bx0 = rim[0] + rimW * .3, by0 = rim[1] - backH * .42; put(back, bx0, by0); pole.style.width = `${Math.round(backW * .2)}px`; pole.style.height = `${Math.max(0, Math.round(floor - by0 - backH + 8))}px`; put(pole, bx0 + backW * (hd ? .765 : .6), by0 + backH - 4); put(net, rim[0] - rimW / 2, rim[1] - 2, wag > 0 ? `scaleY(${(1 + Math.sin(wag * 30) * .14).toFixed(2)})` : '');
      let pose = 0, lift = 0, bx, by;
      if (state === 'aim') { const secs = Math.max(.62, 1.15 - t * .015), p = since / secs % 2; power = p < 1 ? p : 2 - p; pose = 1; }
      else if (state === 'ready' && t < time && (clock -= dt) <= 0) { out++; run = 0; say(pick(['Too slow! Press and hold', 'Shot clock! Hold anywhere to shoot'])); setUp(); }
      if (fly) { const f = fly; f.t += dt; pose = since < .32 ? 2 : 3; lift = Math.sin(Math.min(1, since / .5) * Math.PI) * size * .16;
        if (!f.loose) { const q = Math.min(1, f.t / .6), top = Math.min(f.y0, f.y1) - H * .16, u = 1 - q, cy = 2 * top - (f.y0 + f.y1) / 2; bx = f.x0 + (f.x1 - f.x0) * q; by = u * u * f.y0 + 2 * u * q * cy + q * q * f.y1;
          if (q >= 1) { f.loose = true; f.vx = f.inside ? 0 : f.long ? -150 : -190; f.vy = f.inside ? 140 : -190; f.x = bx; f.y = by;
            if (f.inside) { made++; run++; best = Math.max(best, run); const p = f.gold ? 3 : 2; pts += p; score += f.gold ? 1 : .92; wag = .35; jolt = f.gold ? .16 : 0; buzz(f.gold ? 40 : 20); thump(audio, f.gold ? 'big' : 'hit'); sound(f.gold ? [784, 988, 1175] : [659, 784], .06); pop(Math.max(44, Math.min(W - 44, rim[0])), rim[1] - 50, `+${p}`, 'gold'); if (f.gold) bits(rim[0], rim[1] + 10, ['#ffcb3d', '#f4f4e8'], 9); say(run === 3 ? 'You are ON FIRE!' : run > 3 && run % 5 === 0 ? `${run} in a row!` : f.gold ? pick(['SWISH! Three points', 'Nothing but net!']) : pick(['Good shot!', 'In it goes!', 'Two points!'])); tag.textContent = `${pts} points`; }
            else { run = 0; thump(audio); buzz(20); say(f.long ? pick(['Off the board! Let go sooner', 'Too long. Next one']) : pick(['Just short! Hold a bit longer', 'Front of the rim. Again'])); } } }
        else { f.vy += 1100 * dt; f.x += f.vx * dt; f.y += f.vy * dt; if (f.y > floor - ball / 2 && f.vy > 0) { f.y = floor - ball / 2; f.vy *= -.55; } bx = f.x; by = f.y; if (f.t > (f.inside ? 1 : 1.05)) { fly = null; if (t < time) setUp(); else state = 'end'; } }
        spinArt.style.transform = `rotate(${Math.floor(f.t * 12) * 45}deg)`; if (run >= 3 && !f.loose && (drip -= dt) <= 0) { drip = .03; bits(bx, by, ['#ffcb3d', '#f08a3c', '#e0344c'], 1); } }
      else { bx = homeX + hand[pose][0] * size; by = floor - size + hand[pose][1] * size; }
      show(pose); put(me, homeX, floor - size - lift); put(shot, bx - ball / 2, by - ball / 2); shot.style.zIndex = fly && !fly.loose ? 4 : 1; gauge.classList.toggle('on', state === 'aim'); word.textContent = state === 'ready' ? 'Hold' : ''; pin.style.left = `${power * 100}%`;
      st.style.translate = jolt > 0 ? `${Math.round(rand(-3, 3))}px ${Math.round(rand(-3, 3))}px` : ''; st.classList.toggle('rush', run >= 3);
      bar(1 - t / time); if (t >= time && !fly) { st.style.translate = ''; st.classList.remove('rush'); shot.remove(); word.textContent = ''; bow(me, 'hoops', look, size, homeX, floor); finish(score / Math.max(1, out * .85), `${pts} points! Best run: ${best}`); }
    };
  },
  // A shoot-out on ice against this week's boss. Flick towards the goal and the puck goes the way the finger went.
  hockey({ pet, st, W, H, look, on, say, bar, finish, stage, sound, audio, tune }) {
    const hd = hd16(), time = 32, line = Math.round(H * .43), gw = Math.round(W * .66), gx = (W - gw) / 2, gh = Math.round(Math.min(H * .24, gw * .5)), floor = H - 12, size = Math.min(170, W * .44, H * .34), padW = Math.round(gw * .4), foeS = Math.round(gw * (hd?.kind === '16' ? .56 : .42)), puckW = Math.round(W * .1), sweet = Math.round(gw * .19), spot = floor - puckW * .35;
    const px = hd ? hd.kind === 'mix' ? 3 : 2 : 4, fans = document.createElement('canvas'), top = line - gh - 6; fans.width = Math.ceil(W / px); fans.height = Math.ceil((line - 34) / px); const c = fans.getContext('2d'), dot = (x, y, w, h, col) => { c.fillStyle = col; c.fillRect(x, y, w, h); }; dot(0, 0, fans.width, fans.height, '#171730');
    // The crowd, row by row, each one a head and a shirt
    const u = hd ? 9 : 6; for (let y = 2, r = 0; y < fans.height + u; y += u, r++) for (let x = -(r % 2) * u / 2; x < fans.width; x += u) { const col = pick(['#e0344c', '#4f8be8', '#ffcb3d', '#5cc25a', '#f4f4e8', '#8a5bd0']), skin = pick(['#f2c29a', '#c98d62', '#8d5b3c']), h = Math.round(u * .45), w = Math.round(u * .5), X = Math.round(x + u * .25), Y = y + Math.floor(Math.random() * 2); if (hd) dot(X - 1, Y - 1, w + 2, h + 2, '#120610'); dot(X, Y, w, h, skin); dot(X, Y, w, Math.max(1, Math.round(h * .4)), pick(['#6b4224', '#2a2030', '#e0a050'])); dot(X - 1, Y + h, w + 2, u - h, col); }
    c.fillStyle = 'rgb(10 10 34 / .45)'; c.fillRect(0, 0, fans.width, fans.height); const crowd = node('', 'crowd'); crowd.append(fans); crowd.style.cssText = `width:100%;height:${line - 34}px`;
    const ad = node(`<b>${'+EXP &nbsp; LEVEL UP &nbsp; '.repeat(5)}</b>`, 'board'); ad.style.top = `${line - 44}px`; const ice = node('<i></i><u></u>', 'ice'); ice.style.cssText = `top:${line - 16}px;height:${H - line + 16}px`; const lamp = node('', 'lamp'); lamp.style.cssText = `left:${W / 2 - 12}px;top:${top - 18}px`;
    const net = node('', 'net red'); net.style.cssText = `left:${gx}px;top:${line - gh}px;width:${gw}px;height:${gh}px`; const gold = node(prop('target', TARGET, sweet), 'thing');
    const foe = node(`<div class="goalie">${foeArt(stage.boss, foeS)}</div>`, 'thing'), foeH = foe.offsetHeight, pads = node(prop('pads', PADS, padW), 'thing'), padH = pads.offsetHeight, bot = node(prop('bot', BOT, Math.round(W * .15)), 'thing'), botH = bot.offsetHeight, puck = node(prop('puck', PUCK, puckW), 'thing'), me = node(sprite('hockey', 'upperA', look, size), 'me still'), show = flick(me), tag = node('0 goals', 'kilos left'); bot.hidden = true; if (pet(36)) put(node(pet(36), 'me'), W - 42, floor - 34);
    let t = 0, goals = 0, pts = 0, out = 0, run = 0, best = 0, clock = 4, state = 'ready', shot = null, from = null, since = 9, jolt = 0, cheer = 0, blocked = 0, ph = 0, gX = W / 2, px0 = W / 2, goal = null, n = 0, botX = -80, botOn = false;
    const place = () => { n++; px0 = W * (n === 1 ? .5 : rand(.36, .62)); goal = n % 3 === 0 ? gx + gw * pick([.13, .87]) : null; clock = 3.6; state = 'ready'; if (!botOn && t > 15) { botOn = true; bot.hidden = false; say('A robot is on the ice. Shoot around it!'); } };
    const shoot = (dx, dy) => { if (state !== 'ready' || t >= time) return; if (dy > -12) { say('Flick up, towards the goal'); return; } const y0 = spot, x1 = Math.max(gx - 34, Math.min(gx + gw + 34, px0 + dx / -dy * (y0 - line))); state = 'shot'; since = 0; out++; buzz(18); thump(audio, 'hit'); shot = { t: 0, x0: px0, y0, x1, y1: line - gh * .28, x: px0, y: y0 }; };
    on(st, 'pointerdown', e => { e.preventDefault(); if (!from) from = [e.clientX, e.clientY, e.pointerId]; });
    on(st, 'pointermove', e => { if (from?.[2] !== e.pointerId) return; e.preventDefault(); const dx = e.clientX - from[0], dy = e.clientY - from[1]; if (dy < -Math.min(90, H * .17)) { from = null; shoot(dx, dy); } });
    on(document, 'pointerup', e => { if (from?.[2] !== e.pointerId) return; const dx = e.clientX - from[0], dy = e.clientY - from[1]; from = null; if (Math.hypot(dx, dy) > 16) shoot(dx, dy); else if (state === 'ready') say('Flick the puck at the goal'); }); on(document, 'pointercancel', () => { from = null; });
    // With a keyboard: an arrow for each side of the net, and up or space for the middle
    on(document, 'keydown', e => { const to = { ArrowLeft: .14, ArrowUp: .5, ' ': .5, ArrowRight: .86 }[e.key]; if (to && !e.repeat && !(e.key === ' ' && e.target.closest?.('button'))) { e.preventDefault(); shoot(gx + gw * to - px0, line - spot); } }); place(); say('Flick it past the goalie!');
    return dt => {
      t += dt; since += dt; jolt -= dt; cheer -= dt; blocked -= dt; const k = Math.min(1, t / time), span = (gw - padW) / 2; tune.speed(1 + Math.round(k * 8) / 50);
      // The goalie slides from post to post, a little unevenly, and once a shot is on its way leans towards it
      ph += dt * (1.25 + k * 1.15 + stage.round * .05); let to = W / 2 + Math.sin(ph + Math.sin(ph * .7) * .8) * span; if (shot && !shot.done) to = gX + Math.max(-1, Math.min(1, (shot.x1 - gX) / 20)) * dt * W * (.12 + k * .2); gX = Math.max(W / 2 - span, Math.min(W / 2 + span, shot && !shot.done ? to : gX + (to - gX) * Math.min(1, dt * 7)));
      const hop = blocked > 0 ? Math.sin(blocked / .4 * Math.PI) * 12 : Math.floor(t * 6) % 2 * 2; put(foe, gX - foeS / 2, line - foeH - padH * .25 - hop); put(pads, gX - padW / 2, line - padH + 6 - hop); put(gold, (goal ?? -200) - sweet / 2, line - gh * .5 - sweet / 2);
      const lane = line + (spot - line) * .42; if (botOn) { botX = W / 2 + Math.sin(t * 1.3) * W * .36; put(bot, botX - W * .075, lane - botH + 6, Math.cos(t * 1.3) > 0 ? 'scaleX(-1)' : ''); }
      if (state === 'ready' && t < time && (clock -= dt) <= 0) { out++; run = 0; say(pick(['Take the shot! Flick up', 'The goalie is laughing. Flick the puck!'])); clock = 3; }
      let X = px0, Y = spot, S = 1; if (shot) { const s = shot; s.t += dt;
        if (!s.done) { const q = Math.min(1, s.t / .4), was = s.y; s.x = s.x0 + (s.x1 - s.x0) * q; s.y = s.y0 + (s.y1 - s.y0) * q; s.k = 1 - q * .35;
          const end = (vx, vy) => { s.done = true; s.t = 0; s.vx = vx; s.vy = vy; }, miss = (words, vx, vy) => { run = 0; end(vx, vy); buzz(30); thump(audio); say(pick(words)); };
          if (botOn && was > lane && s.y <= lane && Math.abs(s.x - botX) < W * .075 + puckW * .2) { miss(['Clang! Off the robot', 'The robot got in the way'], rand(-160, 160), 260); jolt = .1; }
          else if (q >= 1) { const off = Math.abs(s.x - gX);
            if (s.x < gx + 4 || s.x > gx + gw - 4) { const post = s.x > gx - 12 && s.x < gx + gw + 12; miss(post ? ['PING! Off the post'] : ['Just wide! Next one', 'Wide of the net. Again'], (s.x < W / 2 ? -1 : 1) * 160, post ? 220 : -30); }
            else if (off < padW / 2) { blocked = .4; miss(['What a block! Aim for the gap', 'Saved! Wait for the goalie to move', 'Off the pads! Go again'], (s.x < gX ? -1 : 1) * 200, 240); pop(gX, line - gh - 34, 'SAVED!', 'bad'); }
            else { const g = goal !== null && Math.abs(s.x - goal) < sweet * .62, p = g ? 2 : 1; goals++; pts += p; run++; best = Math.max(best, run); end(0, 0); cheer = .9; jolt = g ? .25 : .14; buzz(g ? 60 : 35); thump(audio, 'big'); sound(g ? [784, 988, 1175, 1568] : [523 * 2 ** (Math.min(run, 14) / 12), 784], .07); pop(Math.max(66, Math.min(W - 66, s.x)), line - gh - 34, g ? 'STAR!' : 'GOAL!', 'gold'); bits(s.x, s.y, g ? ['#ffcb3d', '#e0344c'] : ['#f4f4e8', '#4fd6c8'], g ? 12 : 8); if (g) goal = null; tag.textContent = `${pts} goal${pts === 1 ? '' : 's'}`; say(g ? 'Right on the star! Counts as two' : run % 5 === 0 ? `${run} in a row!` : pick(['GOAL!', 'Top shelf!', 'Past the goalie!', 'Shoots and scores!'])); } } }
        else { s.x += s.vx * dt; s.y += s.vy * dt; if (s.t > (s.vy || s.vx ? .55 : .45)) { shot = null; if (t < time) place(); else state = 'end'; } }
        X = s.x; Y = s.y; S = s.k; if (!s.done && Math.floor(s.t * 40) % 2) bits(X, Y + 6, '#ffffff', 1); }
      show(since < .1 ? 2 : since < .42 ? 3 : Math.floor(t / .35) % 2); const bodyX = px0 - size * .86; put(me, Math.max(-size * .1, bodyX), floor - size); puck.hidden = t >= time && !shot; put(puck, X - puckW / 2, Y - puckW * .35, `scale(${S.toFixed(2)})`);
      net.classList.toggle('bulge', cheer > .6); lamp.classList.toggle('on', cheer > 0 && Math.floor(cheer * 10) % 2 === 0); crowd.style.transform = `translateY(${cheer > 0 ? Math.floor(cheer * 12) % 2 * -px * 2 : 0}px)`;
      st.style.translate = jolt > 0 ? `${Math.round(rand(-3, 3))}px ${Math.round(rand(-3, 3))}px` : ''; st.classList.toggle('rush', run >= 5);
      bar(1 - t / time); if (t >= time && !shot) { st.style.translate = ''; st.classList.remove('rush'); puck.remove(); bow(me, 'hockey', look, size, Math.max(4, bodyX), floor); finish(goals / Math.max(1, out * .8), `${pts} goal${pts === 1 ? '' : 's'}! Best run: ${best}`); }
    };
  },
  // Robots roll in along the ground and fly in at head height, from both sides. Punch the high ones, kick the low ones, and hit both ways when two arrive together.
  bots({ pet, st, W, H, look, on, say, bar, finish, stage, sound, audio, tune }) {
    const ring = Math.round(Math.min(H * .58, H - 190)), size = Math.min(230, W * .56, ring * .74), unit = size / 32, floor = ring - 6, time = 30, homeX = (W - size) / 2;
    skyline(['far', 'near'], ring - 14, st); floorMat(ring + 4, H).classList.add('street');
    const friend = pet(40) ? node(pet(40), 'me') : null; if (friend) put(friend, 4, floor - 38);
    const me = node(`<div class="turn">${sprite('rumble', 'upperA', look, size)}</div>`, 'me still'), turn = me.firstChild, show = flick(me), pow = node(prop('pow', POW, Math.round(unit * 9)), 'pow');
    const MOVES = { pl: ['Punch', -1, 'high'], pr: ['Punch', 1, 'high'], kl: ['Kick', -1, 'low'], both: ['Both!', 0, 'high'], kr: ['Kick', 1, 'low'] }, ids = Object.keys(MOVES), KIND = { high: ['drone', DRONE, 10.5, 8.5], low: ['bot', BOT, 9.5, 25.5] };
    const glove = prop('glove', GLOVE, 36), icon = { pl: `<span class="pad-art flip">${glove}</span>`, pr: glove, kl: `<span class="pad-art flip">${prop('shoe', SHOE, 38)}</span>`, kr: prop('shoe', SHOE, 38), both: `<span class="pad-art"><span class="pad-art flip">${prop('glove', GLOVE, 28)}</span>${prop('glove', GLOVE, 28)}</span>` };
    let t = 0, next = .6, hits = 0, out = 0, run = 0, best = 0, act = null, at = 0, side = 1, jolt = 0, last = '', count = 0; const live = {}, all = [];
    const zone = buttons(on, ring + 4, H, ids.map(id => [id, icon[id], MOVES[id][0]]), id => go(id), 'five'); for (const id of ids) zone[id].setAttribute('aria-label', { pl: 'Punch left', pr: 'Punch right', kl: 'Kick left', kr: 'Kick right', both: 'Hit both sides' }[id]);
    const off = id => { delete live[id]; lit(zone[id], false); };
    // Where a robot has to be for the hit to land
    const reach = (s, w) => W / 2 + s * size * .36 - w / 2 + s * w * .3;
    const make = (s, h, secs, id) => { const [n, rows, w, y] = KIND[h], px = Math.round(w * unit), el = node(`<div class="${s < 0 ? 'flip' : ''}">${prop(n, rows, px)}</div>`, 'thing'), high = px * rows.length / rows[0].length, o = { el, id, s, h, w: px, from: s > 0 ? W + 6 : -px - 6, y: h === 'low' ? floor - high : floor - size + y * unit - high / 2, secs, t: 0 }; all.push(o); return o; };
    const go = id => {
      const z = live[id]; if (!z || t >= time) return; const quick = z.left > z.all * .45; off(id); hits++; run++; best = Math.max(best, run); act = id; at = 0; side = MOVES[id][1] || side; light(zone[id]); buzz(id === 'both' ? 45 : 25); thump(audio, id === 'both' || MOVES[id][2] === 'low' ? 'big' : 'hit'); sound([523 * 2 ** (Math.min(run, 14) / 12)], .05); jolt = id === 'both' ? .24 : .12;
      for (const o of z.bots) { o.hit = 0; o.x = reach(o.s, o.w); o.vx = o.s * rand(300, 420); o.vy = o.h === 'low' ? -430 : -260; o.spin = 0; bits(o.x + o.w / 2, o.y + o.w * .3, ['#ffcb3d', '#9aa0bd', '#5d6383', '#4fd6c8'], 7); }
      const o = z.bots[0], s = unit * 9; put(pow, reach(o.s, o.w) + o.w / 2 - s / 2 - o.s * o.w * .3, o.y + o.w * .35 - s / 2); pow.classList.remove('on'); void pow.offsetWidth; pow.classList.add('on');
      say(run % 5 === 0 ? `${run} in a row!` : id === 'both' ? pick(['Double trouble!', 'Two at once!']) : quick ? pick(['POW!', 'CRUNCH!', 'KA-BOOM!']) : pick(['Scrap metal!', 'Nice hit!', 'Down it goes!']));
    };
    keys(on, { ArrowLeft: 'pl', ArrowRight: 'pr', a: 'kl', d: 'kr', ' ': 'both', ArrowUp: 'both' }, go); say('Here come the robots!');
    return dt => {
      t += dt; next -= dt; at += dt; jolt -= dt; const k = Math.min(1, t / time), open = Object.keys(live), most = t > 9 ? 2 : 1; tune.speed(1 + Math.round(k * 8) / 50);
      if (next <= 0 && t < time - 1.5 && open.length < most && !live.both) {
        const two = t > 7 && !open.length && ++count % 5 === 0, id = two ? 'both' : pick(ids.filter(i => i !== 'both' && !live[i] && (i !== last || open.length)));
        const all = Math.max(.95, 1.85 - t * .026 - stage.round * .04) * (two ? 1.12 : 1), [name, s, h] = MOVES[id]; last = id; out++; live[id] = { left: all, all, bots: two ? [make(-1, 'high', all, id), make(1, 'high', all, id)] : [make(s, h, all, id)] }; lit(zone[id], true); say(two ? 'Both sides!' : `${name} ${s < 0 ? 'left' : 'right'}!`); next = two ? .5 : Math.max(.34, .75 - t * .013);
      }
      for (const id of Object.keys(live)) { const z = live[id]; z.left -= dt; zone[id].style.setProperty('--left', Math.max(0, z.left / z.all)); if (z.left > 0) continue; off(id); run = 0; act = 'ouch'; at = 0; side = -(MOVES[id][1] || 1) * -1; jolt = .14; buzz(30); thump(audio, 'big'); say(pick(['Bonk! No harm done', 'Oof! Shake it off', 'Cheeky robot! Keep going'])); pop(W / 2, floor - size, 'BONK!', 'bad'); for (const o of z.bots) { o.hit = 0; o.x = reach(o.s, o.w); o.vx = o.s * 220; o.vy = -160; o.spin = 0; } next = Math.min(next, .45); }
      for (let i = all.length; i--;) { const o = all[i], to = reach(o.s, o.w);
        if (o.hit === undefined) { o.t += dt; const q = Math.min(1, o.t / o.secs); o.x = o.from + (to - o.from) * q; put(o.el, o.x, o.y + (o.h === 'high' ? Math.sin(t * 9 + i) * 4 : Math.floor(t * 12) % 2)); }
        else { o.hit += dt; o.vy += 900 * dt; o.x += o.vx * dt; o.y += o.vy * dt; o.spin += o.s * 620 * dt; put(o.el, o.x, o.y, `rotate(${Math.round(o.spin / 45) * 45}deg)`); if (o.hit > .8) { o.el.remove(); all.splice(i, 1); } } }
      const low = act && MOVES[act]?.[2] === 'low', step = act && act !== 'ouch' ? at < .04 ? 0 : at < .24 ? 1 : 0 : 0;
      show(act === 'ouch' ? 7 : act === 'both' ? 6 : act ? (low ? 4 : 2) + step : Math.floor(t / .3) % 2); if (act && at > (act === 'ouch' ? .4 : act === 'both' ? .36 : .28)) act = null;
      const face = act ? side : open.length ? MOVES[open[0]][1] || side : side; side = face; turn.classList.toggle('flip', side < 0); put(me, homeX + (act && act !== 'both' ? side * (act === 'ouch' ? -8 : 8) : 0), floor - size);
      st.style.translate = jolt > 0 ? `${Math.round(rand(-3, 3))}px ${Math.round(rand(-3, 3))}px` : ''; st.classList.toggle('rush', run >= 10);
      bar(1 - t / time); if (t >= time) { ids.forEach(off); all.forEach(o => o.el.remove()); st.style.translate = ''; st.classList.remove('rush'); turn.classList.remove('flip'); bow(me, 'rumble', look, size, homeX, floor); finish(hits / Math.max(1, out * .88), `${hits} smashed! Best run: ${best}`); }
    };
  },
  // Penalties. Each shot heads for one of five spots: tap it, on the buttons or on the goal, before the ball gets there. Later on some shots swerve.
  goal({ pet, st, W, H, look, on, say, bar, finish, stage, sound, audio, tune }) {
    const ring = Math.round(Math.min(H * .6, H - 186)), line = ring - 34, gx = Math.round(W * .05), gw = W - gx * 2, gh = Math.round(Math.min(line - 46, gw * .72)), size = Math.min(gh * .82, gw * .46, 190), time = 30, big = Math.round(size * .3), homeX = (W - size) / 2, homeY = line - size;
    skyline(['far'], line, st); const ad = node(`<b>${'+EXP &nbsp; LEVEL UP &nbsp; '.repeat(5)}</b>`, 'board'); ad.style.top = `${line - 46}px`; const grass = node('', 'grass'); grass.style.cssText = `top:${line - 20}px;height:${H - line + 20}px`;
    const net = node('', 'net'); net.style.cssText = `left:${gx}px;top:${line - gh}px;width:${gw}px;height:${gh}px`; const chalk = node('', 'chalk'); chalk.style.cssText = `top:${line - 2}px`; if (pet(36)) put(node(pet(36), 'me'), 2, ring - 36);
    const me = node(`<div class="turn">${sprite('keeper', 'upperA', look, size)}</div>`, 'me still'), turn = me.firstChild, show = flick(me); put(me, homeX, homeY);
    // Each spot: its name, which side, the pose, and where the ball ends up
    const hiY = line - gh + big * .75, loY = line - size * .18, SPOT = { hl: ['High left', -1, 3, gx + gw * .17, hiY], hr: ['High right', 1, 3, gx + gw * .83, hiY], ll: ['Low left', -1, 4, gx + gw * .12, loY], mid: ['Middle', 0, 5, W / 2, homeY + size * .52], lr: ['Low right', 1, 4, gx + gw * .88, loY] }, ids = Object.keys(SPOT);
    const aim = d => `<span class="pad-art" style="rotate:${d}deg">${ARROW}</span>`, icon = { hl: aim(-45), hr: aim(45), ll: aim(-90), lr: aim(90), mid: prop('ball', BALL, 34) };
    let t = 0, next = .7, hits = 0, out = 0, run = 0, best = 0, n = 0, ball = null, dive = null, jolt = 0, last = '', bulge = 0; const loose = [];
    const go = id => { if (!ball || ball.saved || ball.id !== id || ball.turnTo || t >= time) return; const b = ball; b.saved = true; b.zip = b.t; b.x0 = b.x; b.y0 = b.y; b.k0 = b.k; lit(zone[id], false); light(zone[id]); buzz(20); thump(audio, 'duck'); dive = { id, t: 0 }; };
    const zone = buttons(on, ring, H, ids.map(id => [id, icon[id], SPOT[id][0]]), go, 'five');
    // Tapping the goal itself counts as the nearest spot
    on(st, 'pointerdown', e => { const r = st.getBoundingClientRect(), x = e.clientX - r.left, y = e.clientY - r.top; if (y > ring) return; e.preventDefault(); go(ids.map(id => [Math.hypot(SPOT[id][3] - x, SPOT[id][4] - y), id]).sort((a, b) => a[0] - b[0])[0][1]); });
    keys(on, { ArrowLeft: 'll', ArrowRight: 'lr', ArrowUp: 'mid', ' ': 'mid', q: 'hl', e: 'hr' }, go); say('Get ready to save!');
    const shoot = () => { const id = pick(ids.filter(i => i !== last)), all = Math.max(.86, 1.75 - t * .028 - stage.round * .04), swerve = t > 14 && ++n % 4 === 0; last = id; out++; const el = node(prop('ball', BALL, big), 'thing shot'); let to = null; if (swerve) { to = id; last = to; } const first = swerve ? pick(ids.filter(i => i !== id && SPOT[i][1] !== SPOT[id][1])) : id;
      ball = { el, id: first, turnTo: to, t: 0, all: all * (swerve ? 1.35 : 1), x: W / 2, y: ring + 6, k: 1.7 }; if (!swerve) { lit(zone[id], true); say(`${SPOT[id][0]}!`); } else say('Watch it swerve...'); thump(audio, 'hit'); bits(W / 2, ring - 4, '#5cc25a', 4); };
    return dt => {
      t += dt; jolt -= dt; bulge -= dt; const k = Math.min(1, t / time); tune.speed(1 + Math.round(k * 8) / 50);
      if (!ball && (next -= dt) <= 0 && t < time - 1.5) shoot();
      if (ball) { const b = ball; b.t += dt;
        if (b.turnTo && b.t > b.all * .36) { b.id = b.turnTo; b.turnTo = null; b.x0 = b.x; b.y0 = b.y; b.from = b.t; b.k0 = b.k; lit(zone[b.id], true); say(`${SPOT[b.id][0]}!`); }
        const [, side, , tx, ty] = SPOT[b.id], start = b.saved ? b.zip : b.from || 0, end = b.saved ? b.zip + Math.min(.17, b.all - b.zip) : b.all, q = Math.min(1, (b.t - start) / Math.max(.01, end - start)), x0 = b.x0 ?? W / 2, y0 = b.y0 ?? ring + 6, k0 = b.k0 ?? 1.7, far = b.turnTo ? .55 : 1; b.x = x0 + (tx - x0) * q * far; b.y = y0 + (ty - y0) * q * far - Math.sin(q * Math.PI) * (b.saved || b.from ? 0 : 26); b.k = k0 + (1 - k0) * q; put(b.el, b.x - big / 2, b.y - big / 2, `scale(${b.k.toFixed(2)}) rotate(${Math.floor(b.t * 14) * 45}deg)`);
        if (!b.saved && !b.turnTo) zone[b.id].style.setProperty('--left', Math.max(0, 1 - q));
        if (q >= 1 && !b.turnTo) { ball = null; next = Math.max(.24, .6 - t * .011); lit(zone[b.id], false);
          if (b.saved) { hits++; run++; best = Math.max(best, run); jolt = .12; thump(audio, side ? 'big' : 'hit'); sound([523 * 2 ** (Math.min(run, 14) / 12)], .06); bits(b.x, b.y, '#f4f4e8', 6); pop(Math.max(44, Math.min(W - 44, b.x)), b.y - 46, 'SAVE!', 'gold'); say(run % 5 === 0 ? `${run} saves in a row!` : side ? pick(['What a save!', 'Fingertips!', 'Flying!']) : pick(['Safe hands!', 'Got it!'])); if (side) loose.push({ el: b.el, x: b.x, y: b.y, vx: side * rand(120, 220), vy: -300, t: 0 }); else { b.el.remove(); } }
          else { run = 0; bulge = .3; buzz(30); thump(audio); say(pick(['Goal! Next one is yours', 'It slipped past. Go again', 'In it goes. Shake it off'])); loose.push({ el: b.el, x: b.x, y: b.y, vx: 0, vy: 0, t: .3 }); next = Math.max(next, .45); } } }
      for (let i = loose.length; i--;) { const o = loose[i]; o.t += dt; o.vy += 900 * dt; o.x += o.vx * dt; o.y = Math.min(line - big / 2, o.y + o.vy * dt); put(o.el, o.x - big / 2, o.y - big / 2, `rotate(${Math.floor(o.t * 12) * 45}deg)`); if (o.t > .75) { o.el.remove(); loose.splice(i, 1); } }
      net.classList.toggle('bulge', bulge > 0);
      // Fly to the spot, hold it, then hurry back to the middle
      let x = homeX, y = homeY, pose = ball && !ball.saved ? 2 * (ball.t < .12) : Math.floor(t / .3) % 2, spin = '';
      if (dive) { dive.t += dt; const [, side, p, tx, ty] = SPOT[dive.id], hx = p === 3 ? .8 : .94, hy = p === 3 ? .1 : .5, X = side ? side > 0 ? tx - hx * size : tx - (1 - hx) * size : homeX, Y = side ? ty - hy * size : homeY, q = dive.t < .15 ? dive.t / .15 : dive.t < .42 ? 1 : Math.max(0, 1 - (dive.t - .42) / .16); x += (X - x) * q; y += (Y - y) * q - (p === 4 ? Math.sin(q * Math.PI) * 14 : 0); pose = q < .3 ? 2 : p; if (pose === 4) spin = `rotate(${side * 90}deg)`; turn.classList.toggle('flip', side < 0 && pose !== 4); if (dive.t > .58) { dive = null; turn.classList.remove('flip'); } }
      show(pose); put(me, x, y, spin); st.style.translate = jolt > 0 ? `${Math.round(rand(-2, 2))}px ${Math.round(rand(-2, 2))}px` : ''; st.classList.toggle('rush', run >= 10);
      bar(1 - t / time); if (t >= time && !ball && !dive) { for (const id of ids) lit(zone[id], false); loose.forEach(o => o.el.remove()); st.style.translate = ''; st.classList.remove('rush'); bow(me, 'keeper', look, size, homeX, line); finish(hits / Math.max(1, out * .88), `${hits} saves! Best run: ${best}`); }
    };
  },
  // Lifting a loaded bar over your head, one move at a time, then keeping it level. Every lift goes up in weight and asks for quicker hands.
  lift({ pet, st, W, H, look, on, say, bar, finish, stage, sound, audio, tune }) {
    const ring = Math.round(Math.min(H * .6, H - 186)), size = Math.min(230, W * .62, ring - 40), hd = hd16(), floor = ring - 4, time = 32, homeX = (W - size) / 2; floorMat(ring, H);
    const MOVES = { left: ['Left'], press: ['Press'], right: ['Right'], pull: ['Pull'], dip: ['Dip'] }, ids = Object.keys(MOVES), art = d => `<span class="pad-art" style="rotate:${d}deg">${ARROW}</span>`;
    const me = node(`<div class="lean">${sprite('barbell', 'upperA', look, size)}${[0, 1, 2, 3].flatMap(i => [-1, 1].map(s => `<div class="disk" data-i="${i}" data-s="${s}">${prop(`disk:${i}`, DISKS[i], Math.round(size * .066))}</div>`)).join('')}</div>`, 'me still'), lean = me.firstChild, show = flick(me), disks = [...lean.querySelectorAll('.disk')], tag = node('', 'kilos'); put(me, homeX, floor - size); if (pet(40)) put(node(pet(40), 'me'), 4, floor - 38);
    // How high the bar is in each picture, and where the plates go on it
    const HIGH = [26.5, 21.5, 17.5, 13.5, 3.5, 5.5], level = [0, 1, 2, 3, 4, 5].map(i => hd ? (h => (h[0][1] + h[1][1]) / 2)(hd.hands('barbell', i, look.fem)) : HIGH[i] / 32), half = !hd ? 15 / 32 : (hd.kind === 'mix' ? 20 : 39) / hd.wide('barbell', look.fem), wide = .066, tall = wide * 4;
    let t = 0, pose = 0, todo = [], cur = null, wait = .5, hits = 0, out = 0, run = 0, lifts = 0, kg = 40, top = 0, tip = 0, want = 0, jolt = 0, fall = 0, since = 0, busy = 0;
    const seen = {}, plates = () => Math.min(4, 1 + lifts), dress = () => { tag.textContent = `${kg} kg`; for (const d of disks) d.hidden = +d.dataset.i >= plates(); }, rack = p => { for (const d of disks) { const i = +d.dataset.i, s = +d.dataset.s, x = .5 + s * (half - (plates() - i - .5) * wide * .82) - wide / 2; d.style.left = `${x * 100}%`; d.style.top = `${(level[p] - tall / 2) * 100}%`; } };
    // Three kinds of lift, then a wobble or two at the top
    const plan = () => { const kind = lifts < 1 ? 0 : lifts < 2 ? 1 : pick([0, 1, 2]), wob = Array.from({ length: Math.min(4, 1 + Math.floor((lifts + 1) / 2)) }, (_, i) => pick(['left', 'right'])); todo = [...[['pull', 'dip', 'press'], ['pull', 'press'], ['pull', 'dip', 'press', 'dip', 'press']][kind], ...wob]; say(`${kg} kilos. ${['Clean and press', 'Straight up', 'Press it twice'][kind]}!`); dress(); rack(0); };
    const go = id => { if (!cur || cur.id !== id || t >= time + 4) return; const steady = id === 'left' || id === 'right', quick = cur.left > cur.all * .5; cur = null; lit(zone[id], false); light(zone[id]); hits++; run++; buzz(steady ? 12 : 25); thump(audio, steady ? 'duck' : id === 'press' ? 'big' : 'hit'); sound([523 * 2 ** (Math.min(run, 14) / 12)], .05); since = 0;
      if (steady) { want = 0; say(pick(['Steady!', 'Level!', 'Hold it!'])); } else { pose = { pull: 1, dip: 2, press: 4 }[id]; if (id === 'press') jolt = .1; say(run % 5 === 0 ? `${run} in a row!` : quick ? pick(['Power!', 'Easy!', 'Strong!']) : pick(['Nice!', 'Good!', 'Up it goes!'])); }
      wait = Math.max(.14, .34 - t * .005); if (!todo.length) { wait = .55; busy = 1; } };
    const zone = buttons(on, ring, H, ids.map(id => [id, { left: art(-90), right: art(90), press: art(0), pull: `<span class="pad-art">${pix(DOUBLE, 24)}</span>`, dip: art(180) }[id], MOVES[id][0]]), go, 'heavy');
    keys(on, { ArrowLeft: 'left', ArrowRight: 'right', ArrowUp: 'press', ArrowDown: 'dip', ' ': 'pull' }, go); plan();
    return dt => {
      t += dt; since += dt; jolt -= dt; const k = Math.min(1, t / time); tune.speed(1 + Math.round(k * 6) / 50);
      if (fall > 0) { fall -= dt; if (fall <= 0) { if (t < time) { plan(); wait = .3; } } }
      else if (busy) { wait -= dt; if (wait <= 0) { busy = 0; top = kg; lifts++; pose = 0; tip = want = 0; fall = .55; jolt = .22; buzz(50); thump(audio, 'big'); sound([784, 1047, 1319], .06); bits(homeX + size * .1, floor - 10, ['#c9b89a', '#8f8068'], 5); bits(homeX + size * .9, floor - 10, ['#c9b89a', '#8f8068'], 5); pop(W / 2, floor - size * .95, `${kg} KG!`, 'gold'); say(pick(['Good lift!', 'Three white lights!', 'Boom!'])); kg += 20; } }
      else if (cur) { cur.left -= dt; zone[cur.id].style.setProperty('--left', Math.max(0, cur.left / cur.all)); if (cur.left <= 0) { const id = cur.id; cur = null; lit(zone[id], false); run = 0; buzz(25); jolt = .1; thump(audio); if (id === 'left' || id === 'right') { want = 0; say(pick(['Wobbly! You kept it up', 'Phew! That was close'])); if (!todo.length) { busy = 1; wait = .5; } } else { todo.unshift(id); say(pick(['Heavy! Go again', 'Deep breath. Once more', 'Nearly! Same again'])); } wait = Math.max(wait, .4); } }
      else if ((wait -= dt) <= 0 && t < time) { const id = todo.shift(), all = Math.max(.72, 1.7 - t * .026 - stage.round * .04), steady = id === 'left' || id === 'right'; out++; cur = { id, left: all, all }; if (id === 'dip' && pose === 4) pose = 3; if (steady) want = id === 'left' ? 9 : -9; lit(zone[id], true); say(steady ? `It is tipping! ${MOVES[id][0]}!` : `${MOVES[id][0]}!`); }
      // Tips to the right when it needs pulling left, and the other way round
      tip += (want - tip) * Math.min(1, dt * (want ? 4 : 14)); const shake = pose === 4 && !want ? Math.sin(t * 34) * .5 : 0, p = pose === 4 && (since > .5 || want) ? 4 + Math.floor(t / .22) % 2 : pose; show(p); rack(p); lean.style.transform = `rotate(${(Math.round((tip + shake) * 2) / 2).toFixed(1)}deg)`;
      st.style.translate = jolt > 0 ? `${Math.round(rand(-3, 3))}px ${Math.round(rand(-3, 3))}px` : ''; st.classList.toggle('rush', run >= 10);
      bar(1 - t / time); if (t >= time && !busy && fall <= 0) { for (const id of ids) lit(zone[id], false); st.style.translate = lean.style.transform = ''; st.classList.remove('rush'); tag.remove(); bow(me, 'barbell', look, size, homeX, floor); finish(hits / Math.max(1, out * .88), top ? `${top} kilos over your head!` : 'Great effort!'); }
    };
  },
  box({ pet, st, W, H, look, say, bar, finish, stage, audio, on }) {
    const ring = Math.round(Math.min(H * .58, H - 190)), size = Math.min(250, W * .66, ring * .86), hd = hd16(), unit = size / (hd ? 96 : 32), time = 30;
    const MOVES = { left: ['Left', 2], up: ['Uppercut', 8], right: ['Right', 4], duck: ['Duck', 10], hook: ['Hook', 6] }, ids = Object.keys(MOVES);
    // The bag hangs where a straight left lands. It swings like a pendulum and dents where it is hit.
    const reach = hd ? Math.max(...hd.hands('box', 3, look.fem).map(h => h[0])) : 28.5 / 32, bagW = hd ? unit * 40 : unit * 16, bagX = 2 + reach * size - (hd ? 1 : 2) * unit, bagTop = Math.max(8, ring - size * (hd ? 1.08 : 1.04) - 22);
    const swing = node(`<div class="chain" style="height:${bagTop + 4}px"></div><div class="bags">${BAG.map((b, i) => prop(`bag:${i}`, b, Math.round(bagW))).join('')}</div>`, 'swing'), bags = [...swing.querySelector('.bags').children], shade = floorMat(ring, H); st.insertBefore(shade, swing);
    swing.style.width = `${bagW}px`; swing.style.left = `${bagX}px`;
    const me = node(sprite('box', 'upperA', look, size), 'me still'), show = flick(me), pow = node(prop('pow', POW, Math.round(unit * (hd ? 25 : 9))), 'pow'); put(me, 2, ring - size); if (pet(40)) put(node(pet(40), 'me'), W - 46, ring - 46);
    let t = 0, next = .7, hits = 0, out = 0, run = 0, act = null, at = 0, ang = 0, vel = 0, hop = 0, dent = 0, last = '', jolt = 0; const live = {};
    const zone = buttons(on, ring, H, ids.map(id => [id, id === 'duck' ? ARROW : prop('glove', GLOVE, 40), MOVES[id][0]]), id => go(id)), off = id => { delete live[id]; lit(zone[id], false); };
    const go = id => {
      if (!live[id] || t >= time) return; const quick = live[id].left > live[id].all * .45; off(id); hits++; run++; act = id; at = 0; buzz(id === 'duck' ? 10 : 25);
      light(zone[id]);
      if (id === 'duck') { thump(audio, 'duck'); vel += 2.6; } else { const big = id !== 'left'; thump(audio, id === 'left' || id === 'right' ? 'hit' : 'big'); vel -= { left: 1.7, right: 2.6, hook: 3.6, up: 1.4 }[id]; dent = .24; if (id === 'up') hop = 1; if (big) jolt = .16;
        const h = hd ? hd.hands('box', MOVES[id][1] + 1, look.fem).sort((a, b) => b[0] - a[0])[0] : { left: [.88, .36], right: [.88, .36], hook: [.88, .39], up: [.76, .2] }[id], s = unit * (hd ? 25 : 9); put(pow, 2 + h[0] * size - s * .45, ring - size + h[1] * size - s / 2); pow.classList.remove('on'); void pow.offsetWidth; pow.classList.add('on'); }
      say(run > 0 && run % 5 === 0 ? `${run} in a row!` : id === 'duck' ? pick(['Missed you!', 'Nice duck!', 'Too slow, bag!']) : quick ? pick(['POW!', 'BAM!', 'WHAM!']) : pick(['Good hit!', 'Nice!', 'Solid!']));
    };
    on(document, 'keydown', e => { const id = { ArrowLeft: 'left', ArrowRight: 'right', ArrowUp: 'up', ArrowDown: 'duck', h: 'hook' }[e.key]; if (id && !e.repeat) { e.preventDefault(); go(id); } }); say('Gloves up!');
    return dt => {
      t += dt; next -= dt; at += dt; dent -= dt; jolt -= dt;
      const open = Object.keys(live), most = t > 9 ? 2 : 1;
      if (next <= 0 && t < time - 1.6 && open.length < most) { const id = pick(ids.filter(k => !live[k] && k !== last && !(open.length && (k === 'duck' || live.duck)))); if (id) { last = id; const all = Math.max(1.05, 1.9 - t * .02 - stage.round * .05); live[id] = { left: all, all }; out++; lit(zone[id], true); say(`${MOVES[id][0]}!`); if (id === 'duck') vel -= 3; next = Math.max(.32, .7 - t * .012); } }
      for (const id of Object.keys(live)) { const z = live[id]; z.left -= dt; zone[id].style.setProperty('--left', Math.max(0, z.left / z.all)); if (z.left <= 0) { off(id); run = 0; say(id === 'duck' ? 'Bonk! No harm done' : 'Here comes another'); next = Math.min(next, .35); } }
      vel += (-34 * ang - 2.6 * vel) * dt; ang = Math.max(-.6, Math.min(.5, ang + vel * dt)); hop = Math.max(0, hop - dt * 5);
      swing.style.transform = `translateY(${Math.round(-Math.sin(hop * Math.PI) * 16)}px) rotate(${(Math.round(ang * 57.3 * 2) / 2).toFixed(1)}deg)`; const face = dent > 0 ? act === 'up' ? 2 : 1 : 0; bags.forEach((b, i) => { b.style.opacity = i === face ? 1 : 0; });
      st.style.translate = jolt > 0 ? `${Math.round(rand(-3, 3))}px ${Math.round(rand(-3, 3))}px` : '';
      const f = act && MOVES[act][1]; if (act === 'duck') { show(at < .05 || (at > .42 && at < .5) ? f : at < .5 ? f + 1 : 0); if (at > .5) act = null; } else if (act) { show(at < .03 ? f : at < .19 ? f + 1 : f); if (at > .25) act = null; } else show(Math.floor(t / .32) % 2);
      bar(1 - t / time); if (t >= time) { ids.forEach(off); st.style.translate = ''; bow(me, 'box', look, size, 2, ring); finish(hits / Math.max(1, out * .88), `${hits} clean moves!`); }
    };
  },
  boss({ st, W, H, on, look, partner, pet, say, bar, finish, over, stage, sound, audio, moves, boost, tune, cheer, roar }) {
    const t = TUNES[stage.tune || `boss${stage.n % 8}`], len = 30 / t.bpm / pace(stage), row = t.lead[0].length, notes = chart(moves, len, row, stage.round);
    const top = Math.round(Math.max(120, Math.min(210, H * .37))), big = Math.min(top - 14, W * .46), size = Math.min(top - 20, 150), lw = W / 4, floor = H - 78, hit = floor - 38, face = Math.min(56, lw - 14); document.querySelector('#gbar').classList.add('hp');
    const lanes = node(LANES.map(([l, c], i) => `<button class="lane" style="--l:${c}" aria-label="${l}"><span class="pad"><span style="rotate:${TURN[i]}deg">${ARROW}</span>${l}</span></button>`).join(''), 'lanes'); lanes.style.cssText = `top:${top}px;height:${floor - top}px`;
    // The boss hits back. Every few exercises the lanes leave a gap, and one of the three buttons underneath lights up.
    const DEFEND = { block: ['Block', '#3f7be0'], duck: ['Duck', '#2f8a4a'], counter: ['Counter', '#b8780a'] }, kinds = Object.keys(DEFEND), WARN = 1; let prevKind = '';
    const name = stage.boss[0], { raids, tricks, rage } = plan(name, notes, (k, only) => (prevKind = only || (k < 3 && kinds[k] !== prevKind ? kinds[k] : pick(kinds.filter(x => x !== prevKind)))));
    const H16 = hd16(), back = H16 && node('', `back hd-${H16.back[Math.floor(stage.n / 4) % H16.back.length]}`); if (back) back.style.height = `${top}px`;
    const fighter = (id, l, s) => (H16 ? H16.sprite(id, s, l, size) : sprite('guard', s, l, size, l !== look));
    const reel = H16?.hasFoe(stage.boss[0]) ? H16.foe(stage.boss[0], big, 'hurt') : '';
    const foe = node(foeArt(stage.boss, big, 'bob') + reel, `foe ${reel ? 'reels' : ''}`), me = node('', 'me'), ally = stage.team ? node('', 'me') : null, bolt = H16 ? node([0, 1, 2, 3].map(i => prop(`fire:${i}`, null, Math.round(size * .56))).join(''), 'bolt fire') : node('', 'bolt'), pow = node(prop('pow', POW, H16 ? 54 : 44), 'pow'), idle = fighter('guard', look, 'upperA'), pal = ally && fighter('guard', partner[0], 'upperB');
    if (!ally) { const p = pet(36); if (p) put(node(p, 'me'), 2, top - 46); }
    const mx = ally ? W * .16 : W * .1, tap = lanes.querySelectorAll('.lane'); let hp = 100, bonus = boost, pos = 0, base = null, done = 0, good = 0, run = 0, pose = 0, fly = 0, zap = 0, end = 0, shown = null;
    const REP = .5, SEE = 1.4, FLY = H16 ? .3 : .22, flash = (x, y) => { put(pow, x - 26, y - 26); pow.classList.remove('on'); void pow.offsetWidth; pow.classList.add('on'); }; // long enough for one whole rep, the same as --t on .me in style.css
    const stand = m => { const k = m ? m.at : ''; // every hit starts a fresh rep
      if (k === shown) return; shown = k; me.classList.remove('still'); defend = null; me.innerHTML = m ? sprite(m.pose, 'upperA', look, size) : idle; if (ally) ally.innerHTML = m ? sprite(m.pose, 'upperB', partner[0], size, true) : pal; };
    let worth = (100 - boost) / (notes.length + raids.length * 1.5); const hurt = n => { hp = Math.max(3, hp - n - bonus); bonus = 0; bar(hp / 100); }, W2 = wide16('box', 'guard', look, size), tell = node('', 'tell'), missile = node('', 'missile'); tell.hidden = missile.hidden = true; let defend = null, raid = null, charge = 0, jolt = 0, knock = 0, sent = null;
    // Holding a guard, ducking under, or coming back with an uppercut
    const cover = (kind, left) => { if (!defend) { shown = 'defend'; me.innerHTML = sprite('box', 'upperA', look, W2); me.classList.add('still'); defend = { show: flick(me) }; } Object.assign(defend, { kind, left, t: 0 }); pose = 0; };
    const guard = buttons(on, floor, H, [['block', prop('shield', SHIELD, 26), 'Block'], ['duck', ARROW, 'Duck'], ['counter', prop('glove', GLOVE, 24), 'Counter']], k => answer(k), 'three');
    const answer = k => { if (over() || ko || T?.guard(k)) return; if (!raid || raid.ok || raid.kind !== k) return; raid.ok = true; lit(guard[k], false); light(guard[k]); buzz(15); tell.hidden = true; cover(k === 'counter' ? 'ready' : k, Math.max(.1, (raid.at - pos) * len) + .3); if (!raid.hold && (raid.at - pos) * len <= 0) land(); };
    // The moment it lands
    const land = () => { const r = raid; raid = null; r.over = true; lit(guard[r.kind], false); tell.hidden = true; const fx = mx + size * .8, fy = top - size * .55;
      if (!r.ok) { run = 0; jolt = .22; buzz(50); thump(audio, 'big'); flash(fx - 14, fy); cover('hurt', .4); say(pick(['Oof! You can take it', 'Ouch! Shake it off', 'It got one in!'])); sent = null; missile.hidden = true; return; }
      good++; run++; if (r.kind === 'block') { hurt(worth); thump(audio, 'big'); sound([1319, 988], .04); flash(fx, fy); cover('block', .3); sent = { vx: W * .9, vy: -W * .9 }; say(pick(['Blocked!', 'Solid guard!'])); }
      else if (r.kind === 'duck') { hurt(worth); thump(audio, 'duck'); cover('duck', .34); sent = { vx: -W * 1.5, vy: 0 }; say(pick(['Missed you!', 'Way over your head!'])); }
      else { hurt(worth * 2.5); thump(audio, 'big'); sound([784, 1175, 1568], .05); cover('counter', .4); knock = .4; jolt = .12; flash(mx + size, top - size * .7); say('COUNTER! Big hit!'); } };
    // Winding up, letting go, and what happens to the thing it threw
    const attack = dt => {
      raid ??= raids.find(r => !r.over && (r.at - pos) * len < WARN) || null; charge = 0; jolt -= dt; knock -= dt; let lean = 0;
      if (raid) { const away = (raid.at - pos) * len, [name, col] = DEFEND[raid.kind];
        if (!raid.on) { raid.on = true; lit(guard[raid.kind], true); tell.hidden = false; tell.textContent = raid.hold ? 'HOLD DUCK!' : `${name}!`; tell.style.background = col; sound([330, 247], .05); sent = null; missile.innerHTML = raid.kind === 'block' ? prop('bell', BELL, 36) : prop('disc', DISC, 34); }
        guard[raid.kind].style.setProperty('--left', Math.max(0, away / WARN)); const FLIGHT = .45, u = Math.max(0, Math.min(1, 1 - away / FLIGHT)); lean = away > FLIGHT ? 8 + Math.floor(pos * 4) % 2 * 3 : 0;
        if (raid.kind === 'counter') charge = u * u; else if (!raid.hold) { missile.hidden = away > FLIGHT; const x = W - big + (mx + size * .72 - W + big) * u, y = raid.kind === 'duck' ? top - size * .98 : top - size * .62 - Math.sin(u * Math.PI) * 14; missile.at = [x, y]; put(missile, x - 18, y - 18, `rotate(${-Math.round(u * 540 / 30) * 30}deg)`); }
        if (raid.hold) { if (away <= 0) { tell.hidden = true; if (T.burn(raid, dt, pos)) { lit(guard.duck, false); raid.over = true; raid = null; } } } else if (away <= (raid.ok ? 0 : -.1)) land(); }
      else if (sent && !missile.hidden) { sent.vy += 1600 * dt * (sent.vy ? 1 : 0); const m = missile.at; m[0] += sent.vx * dt; m[1] += sent.vy * dt; put(missile, m[0] - 18, m[1] - 18, `rotate(${Math.round(m[0] / 20) * 30}deg)`); if (m[0] < -40 || m[0] > W + 40 || m[1] > top - 20) missile.hidden = true; }
      else missile.hidden = true;
      if (defend) { const d = defend; d.t += dt; d.show({ block: 0, ready: 8, hurt: 10, duck: d.t < .05 ? 10 : 11, counter: d.t < .05 ? 8 : 9 }[d.kind]); if ((d.left -= dt) <= 0) { shown = ''; defend = null; } }
      st.style.translate = jolt > 0 ? `${Math.round(rand(-3, 3))}px ${Math.round(rand(-3, 3))}px` : ''; return lean - charge * (W - big - mx - size * .55) + Math.max(0, knock) * 40;
    };
    // This boss's own trick, and how it turns up. The team bosses keep to the plain fight.
    let slip = 0, quake = 0; const T = ally ? null : trickster({ name, boss: stage.boss, W, top, floor, hit, lw, big, size, len, notes, raids, tricks, node, put, on, st, foe, lanes, say, sound, buzz, bits, pop, flash, guard, H16, cover: (k, s) => cover(k, s), thump: k => thump(audio, k),
      hurt: n => hurt(worth * n), good: n => { good += n; }, miss: () => { run = 0; }, reel: (s = .28) => { slip = s; }, shake: s => { quake = Math.max(quake, s); }, rage: () => T.rage(), tell: (text, col) => { tell.hidden = !text; tell.textContent = text; tell.style.background = col || ''; },
      empty: () => { hp = 0; bar(0); }, refill: () => { hp = 42; bar(.42); worth = 40 / (notes.filter(n => !n.over).length + raids.filter(r => !r.over).length * 1.5); } });
    if (T) { if (name === 'Monday Monster' && tricks[0]) worth = (100 - boost) / (tricks[0].i + raids.filter(r => r.at < tricks[0].at).length * 1.5); else worth = (100 - boost) / (notes.length + raids.length * 1.5 + T.extra);
      let finger = null; on(guard.duck, 'pointerdown', e => { finger = e.pointerId; T.held = true; }); for (const ev of ['pointerup', 'pointercancel']) on(document, ev, e => { if (e.pointerId === finger) { finger = null; T.held = false; } }); on(guard.duck, 'click', e => { if (!e.detail && raid?.hold) raid.keys = true; }); }
    stand(null); bar(1); if (!T) say('Your first hit does extra damage!'); // the bonus for the warm-up. Nothing comes off the boss until you land something
    const judge = (n, q) => { // q: 2 perfect, 1 good, 0 missed
      n.over = true; done++; n.el?.classList.add(q ? 'hit' : 'miss'); setTimeout(() => n.el?.remove(), 260);
      if (!q) { run = 0; T?.hit(0); say(pick(['Shake it off!', 'Next one!', 'Keep going!'])); return; }
      const first = bonus > 0, extra = T?.note || ''; run++; good += q === 2 ? 1 : .75; hurt(worth * (q === 2 ? 1.2 : .9) * (n.gold ? 2 : 1) * (T?.power ?? 1)); stand(n); pose = REP; zap = FLY; if (H16) bolt.classList.toggle('gold', !!n.gold); else bolt.style.background = LANES[n.lane][1]; buzz(n.gold ? 50 : 15); sound(n.gold ? [784, 1175] : [q === 2 ? 660 : 523], .06);
      say(first ? `${n.name}! BONUS HIT!` : `${n.name}! ${extra || `${n.gold ? 'CRITICAL!' : q === 2 ? 'Perfect!' : 'Good!'}${run > 3 ? ` x${run}` : ''}`}`); T?.hit(q);
    };
    // The final blow. Alone: power up, then by surprise either one huge fireball that leaves a pile of ash, or a spinning uppercut. As a team: see further down.
    let ko = 0, spin = null, hitIt = false, down = 0, real = 0, won = null, stood = 0; const wide = wide16('spin', 'guard', look, size), tall = wide16('win', 'guard', look, size), SLOW = .36, flat = H16?.hasFoe(stage.boss[0]) ? big * .24 : 0, from = mx - (ally ? W * .14 : 0), to = W - big - 4 - wide * .3, AIR = 1.15;
    const lift = Math.max(24, Math.min(top * .36, top - wide - 2)), toss = Math.min(top * .72, top - big * .7), blaze = H16 ? node([0, 1, 2, 3].map(i => prop(`blaze:${i}`, null, Math.round(wide * .44))).join(''), 'bolt fire') : null; if (blaze) { blaze.hidden = true; st.insertBefore(blaze, me); }
    const dust = () => { for (let i = 0; i < 8; i++) { const d = node('', 'dust'); d.style.cssText = `left:${W - big / 2 - 8}px;top:${top - 16}px;--x:${(i - 3.5) * big * .16}px;--y:${-10 - (i % 3) * 12}px`; setTimeout(() => d.remove(), 600); } };
    // The team's final blow: the partner launches the boss and lands behind it, you hit it again in the air, then both of you uppercut it at once from either side.
    const TOGETHER = 1.6, wideP = ally && wide16('spin', 'guard', partner[0], size), homeP = mx + W * .06, far = W - wideP * .72, blazeP = ally && blaze && node(blaze.innerHTML, 'bolt fire gold'), rally = node(ally ? 'TEAM ATTACK!' : 'FULL POWER!', 'rally'); let spinP = null, struck = 0;
    rally.hidden = true; if (blazeP) { blazeP.hidden = true; st.insertBefore(blazeP, me); }
    const part = (k, a, b) => Math.max(0, Math.min(1, (k - a) / (b - a))), hop = (k, a, b) => Math.sin(part(k, a, b) * Math.PI) * lift, turnAt = (k, a, b) => (k < a ? 0 : k < a + .08 ? 1 : k < b - .1 ? 2 + Math.floor((k - a - .08) / .065) % 6 : k < b ? 8 : 0);
    const trail = (el, k, a, b, x, y, w, flip) => { if (!el) return; el.hidden = k < a || k > b - .1; const back = Math.floor((k - a - .08) / .065) % 6, left = (back === 2 || back === 3) !== flip; put(el, x + w * (left ? .16 : .44), Math.max(0, y + w * .02), left ? 'scaleX(-1)' : ''); };
    // First they power up, with their faces on a banner over the lanes
    let power = 0, banner = null, glow = null, bannerEl = null, glowEl = null, stageOf = 0; const SHIRTS = ['#f04450', '#fc9c3c'], ready = Math.min(size * .27, 38), BALL = [from + wide * .84 + ready * .55, top - size * .42]; let fire = null, fireEl = null;
    const charging = dt => { power += dt;
      if (!banner) { const st8 = H16 ? H16.kind : '8', bh = Math.min(floor - top - 8, Math.round(W * .66)); bannerEl = node('', 'cutin'); banner = cutin(bannerEl, W, bh, ally ? [look, partner[0]] : [look], SHIRTS, st8); put(bannerEl, 0, top + (floor - top - bh) / 2); glowEl = node('', 'aura'); st.insertBefore(glowEl, blaze || me); glow = auras(glowEl, W, top, st8); if (!ally) { roar('charge', CHARGE + .3); fireEl = node('', 'aura blaze'); fire = inferno(fireEl, W, top - 4, st8); } tap.forEach(b => { b.style.visibility = 'hidden'; }); say('Powering up...'); sound([131, 165, 196, 247], .16, .05); }
      const at = power < .85 ? 0 : power < 1.55 ? 1 : 2; if (at > stageOf) { stageOf = at; thump(audio, 'big'); buzz(40); sound(at === 1 ? [392, 494, 587] : [523, 659, 784, 1047], .05); if (at === 1) { rally.hidden = false; say(rally.textContent); } }
      banner(power); const j = Math.floor(power / .05) % 2 * (at ? 2 : 1); put(me, from + j, top - wide - 6); if (ally) put(ally, homeP - j, top - wideP - 6); glow(power, [[from + wide * .5, top - 4, wide * .95, size * 1.12], ...ally ? [[homeP + wideP * .5, top - 4, wideP * .95, size * 1.12]] : []]);
      if (fire) { const g = Math.min(1, power / 2.2); fire.clear(); fire.charge(BALL[0] - ready * .5 * (1 - g), BALL[1], ready * (.15 + .85 * g) * (1 + .06 * (Math.floor(power / .08) % 2)), power, g); }
      foe.classList.toggle('ouch', at > 1); st.style.translate = at > 1 ? `${Math.round(rand(-2, 2))}px ${Math.round(rand(-2, 2))}px` : '';
      if (power >= CHARGE) { bannerEl.remove(); glowEl.remove(); tap.forEach(b => { b.style.visibility = ''; }); st.style.translate = ''; } };
    const duo = dt => {
      if (power < CHARGE) return charging(dt);
      ko += dt * (hitIt && !down ? SLOW : 1); if (hitIt) real += dt; const k = ko, T = TOGETHER, half = W - big / 2; let shake = 0;
      const smack = (y, notes) => { thump(audio, 'big'); buzz(50); flash(half, y); sound(notes, .05); jolt = .14; };
      if (struck === 0) { struck = 1; }
      if (k >= .62 && struck === 1) { struck = 2; hp = 2; bar(.02); smack(top - big * .45, [523, 659]); say(`${partner[1]} launches it!`); }
      if (k >= .95 && struck === 2) { struck = 3; hp = 1; bar(.01); smack(top - big * .75, [659, 880]); say('You hit it again!'); }
      if (k >= T && !hitIt) { hitIt = true; hp = 0; bar(0); smack(top - big * .45, [784, 1047, 1319]); buzz(90); say('TOGETHER!'); st.classList.add('slow'); tune.speed(.5); }
      const mine = k < T ? from + (to - from) * part(k, .8, .95) + (k < .5 ? Math.floor(k / .05) % 2 * 2 : 0) : to + (from - to) * .7 * part(k, T + .48, T + .96), yM = top - wide - 6 - hop(k, .95, 1.35) * .8 - hop(k, T + .08, T + .96);
      const small = wide16('win', 'guard', partner[0], size), rest = Math.max(-small * .2, from + (to - from) * .3 + (wide - tall) / 2 - small * .52), end = rest + (small - wideP) / 2;
      const theirs = k < T ? homeP + (to - homeP) * part(k, .5, .62) + (far - to) * part(k, .62, 1.05) + (k < .5 ? Math.floor(k / .05) % 2 * -2 : 0) : far + (end - far) * part(k, T + .3, T + .96), yP = top - wideP - 6 - hop(k, .62, 1.05) - hop(k, T + .08, T + .96), flip = k > .95 && k < T + .7;
      if (k < T + 1.23) { spin(k < T ? turnAt(k, .95, 1.35) : turnAt(k, T, T + .96)); spinP(k < T ? turnAt(k, .62, 1.05) : turnAt(k, T, T + .96)); ally.firstChild.classList.toggle('flip', flip); put(me, mine, yM); put(ally, theirs, yP); }
      else { if (!won) { cheer(); rally.hidden = true; const a = victor(me, 'upperA', look, tall), b = victor(ally, 'upperB', partner[0], small, true); won = s => { a(s); b(s); }; put(me, mine + (wide - tall) / 2, top - tall - 6); put(ally, rest, top - small - 6); } won(stood += dt); }
      trail(blaze, k, k < T ? .95 : T + .08, k < T ? 1.35 : T + .8, mine, yM, wide, false); trail(blazeP, k, k < T ? .62 : T + .08, k < T ? 1.05 : T + .8, theirs, yP, wideP, flip);
      // The boss: knocked up, knocked up again, down between the two, and then right over
      const u = part(k, T, T + AIR), v = part(k, T + AIR, T + AIR + .3), low = toss * .4, w = part(k, .95, T), h = k < .95 ? low * Math.sin(part(k, .62, .95) * Math.PI / 2) : k < T ? low * (1 - w) + 4 * w * (1 - w) * toss * .55 : 4 * u * (1 - u) * toss + 4 * v * (1 - v) * 18, turn = Math.round((k < T ? -24 * part(k, .62, .8) - 336 * w : u * 450) / 15) * 15;
      foe.classList.toggle('ouch', k >= .62); if (hitIt && u >= 1 && !down) { down = 1; st.classList.remove('slow'); tune.speed(1); thump(audio, 'big'); buzz([60, 30, 60]); dust(); } put(foe, W - big - 4, top - big - 6 + (hitIt ? flat * u : 0) - h, `rotate(${turn}deg)`);
      jolt -= dt; if (jolt > 0 || (hitIt && real < .25)) shake = 3; if (hitIt && u >= 1 && v < 1) shake = 4; st.style.translate = shake ? `${Math.round(rand(-shake, shake))}px ${Math.round(rand(-shake, shake))}px` : '';
      if (k > T + 4.38) { st.style.translate = ''; finish(good / ((notes.length + raids.length) * .9), `${stage.boss[0]} is beaten!`); }
    };
    // Or: the power goes into the fist. Dash in, and a spinning uppercut throws the boss up. It turns over and comes down flat on its back.
    const uppercut = dt => {
      ko += dt * (hitIt && !down ? SLOW : 1); if (hitIt) real += dt; const ground = top - wide - 6; let x = from, y = 0, shake = 0;
      fire.clear(); if (ko < .35) fire.charge(BALL[0] - ready * 1.1 * ko / .35, BALL[1], ready * (1 - ko / .35 * .7), CHARGE + ko, 1); else rally.hidden = true;
      if (ko < .35) x += Math.floor(ko / .05) % 2 * 2; else if (ko < .52) x = from + (to - from) * (ko - .35) / .17; else x = to + (from - to) * .7 * Math.max(0, Math.min(1, (ko - 1) / .48));
      if (ko >= .52 && !hitIt) { hitIt = true; hp = 0; bar(0); thump(audio, 'big'); buzz(90); flash(to + wide * .62, top - wide * .55); say('FINAL BLOW!'); st.classList.add('slow'); tune.speed(.5); }
      if (ko < .52) spin(0); else if (ko < .6) spin(1); else if (ko < 1.3) { spin(2 + Math.floor((ko - .6) / .065) % 6); } else if (ko < 1.48) spin(8); else if (ko < 1.75) spin(0);
      if (ko >= .6 && ko < 1.48) y = Math.sin((ko - .6) / .88 * Math.PI) * lift;
      if (ko >= 1.75) { if (!won) { cheer(); won = victor(me, 'upperA', look, tall); } won(stood += dt); } put(me, won ? x + (wide - tall) / 2 : x, won ? top - tall - 6 : ground - y);
      if (blaze) { blaze.hidden = ko < .52 || ko > 1.25; const back = Math.floor((ko - .6) / .065) % 6; const left = back === 2 || back === 3; put(blaze, x + wide * (left ? .16 : .44), Math.max(0, ground - y + wide * .02), left ? 'scaleX(-1)' : ''); }
      if (hitIt) { // up, over and down, then one small bounce
        const u = Math.min(1, (ko - .52) / AIR), v = Math.max(0, Math.min(1, (ko - .52 - AIR) / .3)), h = 4 * u * (1 - u) * toss + 4 * v * (1 - v) * 18, turn = Math.round(u * 450 / 15) * 15; foe.classList.toggle('ouch', true);
        if (u >= 1 && !down) { down = 1; st.classList.remove('slow'); tune.speed(1); thump(audio, 'big'); buzz([60, 30, 60]); dust(); } put(foe, W - big - 4, top - big - 6 + flat * u - h, `rotate(${turn}deg)`); if (u >= 1 && v < 1) shake = 4;
      }
      if (hitIt && real < .25) shake = 3; st.style.translate = shake ? `${Math.round(rand(-shake, shake))}px ${Math.round(rand(-shake, shake))}px` : '';
      if (ko > 4.9) { st.style.translate = ''; finish(good / ((notes.length + raids.length) * .9), `${stage.boss[0]} is beaten!`); }
    };
    const THROW = .3, HIT = THROW + PANIC, wideT = H16 ? wide16('jab', 'guard', look, size) : size, mid = W - big / 2 - 4, block = H16 ? H16.kind === 'mix' ? 6 : 5 : 8; let thrown = false, gone = false, scare = null, scareEl = null, screamed = false, ending = '';
    const finale = dt => {
      if (ally) return duo(dt);
      if (power < CHARGE) return charging(dt);
      if (!ending) { let last = ''; try { last = localStorage.getItem(ENDING) || ''; } catch { /* then it is just a coin toss */ } ending = nextFinish(last, Math.random()); try { localStorage.setItem(ENDING, (last + ending).slice(-2)); } catch { /* same */ } }
      if (ending === 'u') return uppercut(dt);
      ko += dt; const k = ko, h = k - HIT; let shake = 0; fire.clear();
      if (k < THROW) { fire.charge(BALL[0], BALL[1], ready * (1.06 + .1 * (Math.floor(k / .06) % 2)), CHARGE + k, 1); put(me, from - k / THROW * 8, top - wide - 6); shake = 2; }
      else if (!won) {
        if (!thrown) { thrown = true; rally.hidden = true; me.innerHTML = sprite('jab', 'upperA', look, wideT); spin = flick(me); spin(H16 ? 2 : 0); thump(audio, 'big'); roar('fly', PANIC); buzz(60); sound([196, 294, 440, 659], .05); say('FIRE!'); }
        put(me, from + (h < 0 ? 10 : Math.max(-6, 10 - h * 40)), top - wideT - 6);
      }
      if (k >= THROW && h < 0) { // it leaves fast, seems to hang there while the boss sees it coming, then slams home
        const p = (k - THROW) / PANIC, u = p < .08 ? p / .08 * .3 : p < .92 ? .3 + (p - .08) / .84 * .3 : .6 + (p - .92) / .08 * .4, r = ready + (big * .5 - ready) * Math.min(1, u * 1.1); fire.fly(BALL[0] + (mid - BALL[0]) * u, BALL[1] + (top - big * .5 - BALL[1]) * u, r, k, r * (.8 + u)); shake = p > .37 ? 3 : 1; foe.classList.add('ouch');
        if (!scare) { const bh = Math.min(floor - top - 8, Math.round(W * .66)); scareEl = node('', 'cutin'); scare = panic(scareEl, W, bh, stage.boss[0], H16 ? H16.kind : '8'); put(scareEl, 0, top + (floor - top - bh) / 2); tap.forEach(b => { b.style.visibility = 'hidden'; }); tune.speed(.5); }
        if (p > .06 && p < .37) say('Oh no...'); if (p >= .37 && !screamed) { screamed = true; say('AAAAARGH!'); thump(audio, 'big'); buzz(80); sound([988, 880, 784, 659, 523, 392], .11, .05); }
        scare(k - THROW); }
      if (h >= 0) {
        if (!hitIt) { hitIt = true; hp = 0; bar(0); roar('blast', 2.4); buzz([90, 40, 160]); say('DIRECT HIT!'); tune.speed(.5); }
        if (scareEl) { scareEl.style.opacity = Math.max(0, 1 - Math.floor(h / .07) / 6); if (h > .42) { scareEl.remove(); scareEl = null; tap.forEach(b => { b.style.visibility = ''; }); } }
        if (!down && h > .34) { down = 1; thump(audio, 'big'); }
        // Under the fire the boss is burnt black. It stands there for a moment, then comes apart from the top down
        const u = Math.max(0, Math.min(1, (h - 1.3) / .95)); foe.style.filter = h < .3 ? 'brightness(0) invert(1)' : `brightness(.2) sepia(.6) drop-shadow(1px 0 0 ${h < .9 ? '#ffdc50' : '#f0503c'}) drop-shadow(-1px 0 0 #c03028)`; foe.style.clipPath = u ? crumble(big + 12, block, u) : ''; if (u >= 1) foe.style.visibility = 'hidden';
        if (u > 0 && !gone) { gone = true; tune.speed(1); say(`${stage.boss[0]} is toast!`); thump(audio, 'duck'); }
        put(foe, W - big - 4 + (h < 1 ? rand(-2, 2) : 0), top - big - 6 + (flat ? 2 : 0));
        if (h > 1.3) fire.ash(mid, top - 6, big, Math.max(0, Math.min(1, (h - 1.5) / .8)), k, u); if (h < 1.05) fire.blast(mid, top - 6, big, h / 1.05, k);
        if (h < .7) shake = 5 - h * 5; if (h > 2.35) { if (!won) { cheer(); won = victor(me, 'upperA', look, tall); put(me, from + (wide - tall) / 2, top - tall - 6); } won(stood += dt); }
      } else put(foe, W - big - 4, top - big - 6);
      st.style.translate = shake > .5 ? `${Math.round(rand(-shake, shake))}px ${Math.round(rand(-shake, shake))}px` : '';
      if (h > 5) { st.style.translate = ''; finish(good / ((notes.length + raids.length) * .9), `${stage.boss[0]} is beaten!`); }
    };
    const press = i => { if (over()) return; const b = tap[i]; b.classList.add('on'); setTimeout(() => b.classList.remove('on'), 110); const n = notes.find(x => !x.over && x.lane === i && Math.abs(x.at - pos) * len < .24); if (n) judge(n, Math.abs(n.at - pos) * len < .11 ? 2 : 1); else T?.lane(i, pos); };
    tap.forEach((b, i) => { on(b, 'pointerdown', e => { e.preventDefault(); press(i); }); on(b, 'click', e => { if (!e.detail) press(i); }); });
    on(document, 'keydown', e => { const i = LANES.findIndex(l => l[2] === e.key); if (i >= 0 && !e.repeat) { e.preventDefault(); press(i); } });
    let secs = 0, wasRate = 1; return dt => {
      secs += dt; if (T && !ko) { T.step(dt, pos, secs); if (secs > ARRIVE && (pos >= rage || (hp <= 35 && !T.busy && name !== 'Monday Monster'))) if (name !== 'Monday Monster') T.rage(); if (T.rate !== wasRate) tune.speed(wasRate = T.rate); }
      pos += dt / len * (T?.rate ?? 1); const heard = tune.pos();
      if (heard !== null) { base ??= Math.ceil((heard - pos) / row) * row; const off = heard - base - pos; if (Math.abs(off) < 4 * row) pos += off * Math.min(1, dt * (pos < row ? 20 : 5)); }
      for (const n of notes) {
        if (n.over) continue; const away = (n.at - pos) * len; if (away > SEE * 1.7) break; const see = SEE * (n.slow = Math.max(n.slow || 1, T?.slow[n.lane] ?? 1)); if (away > see) { n.slow = 1; continue; }
        n.el ||= Object.assign(node(sprite(n.pose, 'upperA', look, face), `note ${n.gold ? 'gold' : ''}`), { }); n.el.style.setProperty('--l', LANES[n.lane][1]); n.el.dataset.lane = n.lane; n.el.dataset.away = away.toFixed(3); const side = T ? T.lanePos(n, away) : n.lane; put(n.el, lw * side + (lw - face) / 2 - 3, top - 30 + (hit - top + 30) * (1 - away / see) - face / 2 - 3 - Math.sin(Math.abs(side % 1) * Math.PI) * 22);
        if (away < -.24) judge(n, 0);
      }
      if (ko > 0) return finale(dt);
      pose -= dt; fly -= dt; if (zap > 0 && (zap -= dt) <= 0) { fly = .28; flash(W - big + big * .2, top - size * .5); } if (pose <= 0 && !defend) stand(null);
      const step = attack(dt), my = defend ? W2 : size, back = defend?.kind === 'hurt'; put(me, mx - (ally ? W * .14 : 0) + (size - my) / 2 - (back ? 12 : 0), top - my - 6 - (defend?.kind === 'counter' ? 10 : 0), back ? 'rotate(-12deg)' : ''); if (ally) put(ally, mx + W * .06, top - size - 2); if (reel) foe.classList.toggle('ouch', fly > 0 || pose > 1 || knock > 0 || slip > 0); slip -= dt; put(foe, W - big - 4 + step + (T?.x ?? 0) + (fly > 0 || slip > 0 ? rand(-6, 8) : 0), top - big - 6 + (T?.y ?? 0), T?.more); if (quake > 0) { quake -= dt; st.style.translate = `${Math.round(rand(-3, 3))}px ${Math.round(rand(-3, 3))}px`; } bolt.hidden = zap <= 0; put(bolt, mx + size * (H16 ? .45 : .7) + (W - big - mx - size * .7) * (1 - zap / FLY), top - size * (H16 ? .72 : .55));
      if (done === notes.length && !raid && !defend && !over()) { end += dt; if (end > .35) { ko = .001; T?.end(); tune.speed(1); st.style.translate = ''; bolt.hidden = missile.hidden = true; say(ally ? 'Get ready, together...' : 'Now for the final blow...'); me.innerHTML = sprite('spin', 'upperA', look, wide); me.classList.add('still'); spin = flick(me); spin(0); if (ally) { ally.innerHTML = `<div class="turn">${sprite('spin', 'upperB', partner[0], wideP)}</div>`; ally.classList.add('still'); spinP = flick(ally); spinP(0); } foe.classList.add('ko'); } }
    };
  },
  dash({ pet, st, W, H, look, partner, say, bar, finish, stage, sound, on }) {
    const trayH = 96, size = Math.min(150, W * .4, H * .3), cook = Math.min(132, W * .35, H * .26), line = H - trayH - cook * .82 - 18, time = 30, goal = 14, wide = W / 3, blip = [392, 494, 587, 698, 880];
    const crowd = [...Array(7)].map((_, i) => { const fem = i % 2 > 0, l = { skin: (i * 2 + 1) % SKINS.length, hair: Math.floor(rand(0, HAIRS.length)), style: pick(fem ? ['long', 'tail', 'bob', 'bun', 'braids', 'pigtails', 'afro'] : ['short', 'buzz', 'quiff', 'part', 'mullet', 'hawk', 'dreads', 'bald']), fem, beard: !fem && Math.random() < .35, glasses: Math.random() < .25 }, c = ['upperA', 'lowerA', 'upperB', 'lowerB'][i % 4];
      return { walk: hd16() ? hd16().sprite('stroll', c, l, size) : sprite('walk', c, l, size, true), wait: sprite('cheer', c, l, size, true), yell: sprite('hooray', c, l, size, true) }; });
    const deck = node('', 'deck'); deck.style.cssText = `top:${line - 8}px;height:${H - line + 8}px`;
    const team = node(sprite('chef', 'chef', look, cook) + sprite('chef', 'chef', partner[0], cook, true) + pet(44), 'team'); put(team, 0, H - trayH - cook - 2);
    const tray = node('', 'tray'); tray.style.height = `${trayH}px`; const menu = DISH.map((_, i) => i).sort(() => Math.random() - .5), guests = [], flying = []; let t = 0, next = .2, n = 0, lock = 0, prev = null, last = -1;
    const serve = i => {
      if (lock > 0) return; const g = guests.find(g => g.state === 'wait' && g.want === i), b = tray.children[menu.indexOf(i)];
      if (!g) { lock = .3; b.classList.add('no'); setTimeout(() => b.classList.remove('no'), 250); sound([196], .08); say(`Nobody ordered ${DISH[i].toLowerCase()}. Look again!`); return; }
      g.state = 'fed'; g.left = .75; n++; g.bub.remove(); g.el.firstChild.innerHTML = g.who.yell; sound([784, 988 + (n % 4) * 60], .06); buzz(15); say(`${pick(['Yum!', 'Order up!', 'Thank you!', 'Delicious!'])} ${n} served`);
      const e = node(prop(`food:${i}`, FOODS[i], 44), 'dishup'); flying.push({ e, t: 0, x: b.offsetLeft + b.offsetWidth / 2 - 22, y: H - trayH, g });
    };
    menu.forEach((i, k) => { const b = document.createElement('button'); b.dataset.dish = i; b.innerHTML = prop(`food:${i}`, FOODS[i], 46) + `<span>${DISH[i]}</span>`; tray.append(b); on(b, 'pointerdown', e => { e.preventDefault(); serve(i); }); on(b, 'click', e => { if (!e.detail) serve(i); }); });
    on(document, 'keydown', e => { const k = +e.key - 1; if (menu[k] !== undefined && !e.repeat) serve(menu[k]); }); say(`You and ${partner[1]} are open!`);
    return dt => {
      t += dt; next -= dt; lock -= dt;
      if (next <= 0 && t < time - 2) { const free = [0, 1, 2].filter(s => !guests.some(g => g.slot === s && g.state !== 'out'));
        if (free.length) { const slot = pick(free), left = slot === 1 ? Math.random() < .5 : !slot, who = pick(crowd.filter(c => !guests.some(g => g.who === c) && c !== prev)); let want; do want = Math.floor(rand(0, DISH.length)); while (want === last); last = want; prev = who;
          const el = node(`<div>${who.walk}</div>`, `guest-in${left ? '' : ' flip'}`); st.insertBefore(el, deck); guests.push({ el, who, slot, want, state: 'in', x: left ? -size : W, to: wide * (slot + .5) - size / 2, left }); next = Math.max(.75, 1.5 - t * .03 - stage.round * .05); } }
      for (const g of [...guests]) {
        if (g.state === 'in') { const d = g.to - g.x, go = W * .95 * dt; if (Math.abs(d) > go) g.x += Math.sign(d) * go; else { g.x = g.to; g.state = 'wait'; g.calm = .8; g.el.classList.remove('flip'); g.el.firstChild.innerHTML = g.who.yell;
          g.bub = node(`<b>${DISH[g.want]}!</b>${prop(`food:${g.want}`, FOODS[g.want], 36)}`, 'yell'); g.bub.dataset.want = g.want; g.bub.style.width = `${wide - 8}px`; g.bub.style.left = `${wide * g.slot + 4}px`; g.bub.style.top = `${Math.max(2, line - size - 78)}px`; sound([blip[g.want], blip[g.want] * 1.25], .05); say(`${DISH[g.want]}!`); } }
        else if (g.state === 'wait') { if (g.calm > 0 && (g.calm -= dt) <= 0) g.el.firstChild.innerHTML = g.who.wait; }
        else if (g.state === 'fed') { if ((g.left -= dt) <= 0) { g.state = 'out'; g.right = g.slot === 1 ? Math.random() < .5 : g.slot > 1; g.el.firstChild.innerHTML = g.who.walk; g.el.classList.toggle('flip', !g.right); } }
        else { g.x += (g.right ? 1 : -1) * W * 1.1 * dt; if (g.x < -size || g.x > W) { g.el.remove(); guests.splice(guests.indexOf(g), 1); continue; } }
        put(g.el, g.x, line - size);
      }
      for (const f of [...flying]) { f.t += dt / .28; if (f.t >= 1) { f.e.remove(); flying.splice(flying.indexOf(f), 1); } else put(f.e, f.x + (f.g.x + size / 2 - 22 - f.x) * f.t, f.y + (line - size * .6 - f.y) * f.t - Math.sin(f.t * Math.PI) * 40); }
      bar(1 - t / time); if (t >= time) finish(n / goal, `${n} happy customers!`);
    };
  },
};
