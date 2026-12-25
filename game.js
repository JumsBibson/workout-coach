// The end-of-week bonus games. None of them can be lost: a better score only means more bonus EXP.
import { sprite, foeArt, SKINS, HAIRS } from './sprites.js';
import { pix, prop, hd16, SHAKE, FOODS, BAG, POW, GLOVE, BELL, DISC, BALLOON, SHOE, CROSSED, DOUBLE, SHIELD } from './loot.js';
import { TUNES, startTune, fanfare, thump, musicOn, setMusic } from './music.js';

const $ = s => document.querySelector('#game ' + s);
const rand = (a, b) => a + Math.random() * (b - a), pick = l => l[Math.floor(Math.random() * l.length)];
const esc = s => String(s).replace(/[&<>"]/g, c => `&#${c.charCodeAt(0)};`);
const put = (el, x, y, more = '') => { el.style.transform = `translate(${Math.round(x)}px, ${Math.round(y)}px) ${more}`; };
const node = (html, cls) => { const d = document.createElement('div'); d.className = cls; d.innerHTML = html; $('.stage').append(d); return d; };
const NOTE = pix(['....yyyyy.', '....yyyyy.', '....y...y.', '....y...y.', '....y...y.', '....y...y.', '..yyy.yyy.', '.yyyyyyyy.', '..yy...yy.'], 26);
const DISH = ['Burger', 'Eggs', 'Salad', 'Noodles', 'Pizza'];
const food = () => { const i = Math.floor(Math.random() * FOODS.length); return prop(`food:${i}`, FOODS[i], 32); };
// Shows one picture of a pose at a time, for games that decide when the character moves.
const flick = el => { const l = [...el.querySelectorAll('.fr, .hf')]; let now = -1; return i => { if (i !== now) { now = i; l.forEach((f, j) => { f.style.visibility = i === j ? 'visible' : 'hidden'; }); } }; };
// The victory pose: standing still, one fist thrown in the air and held there. Call it with the seconds since the win.
const wide16 = (id, from, look, size) => hd16() ? Math.round(size * hd16().wide(id, look.fem) / hd16().wide(from, look.fem)) : size;
const victor = (el, shirt, look, size, flip) => { el.classList.add('still'); el.innerHTML = sprite('win', shirt, look, size, flip); const show = flick(el); show(0); return t => show(t < .28 ? 0 : t < .4 ? 1 : 2 + Math.floor((t - .4) / .5) % 2); };
const buzz = n => navigator.vibrate?.(n);
// The winner's pose at the end of a warm-up. It stays the same size as the picture it takes over from.
const bow = (me, from, look, size, x, floor) => { const w = wide16('win', from, look, size), pose = victor(me, 'upperA', look, w); put(me, x + (size - w) / 2, floor - w); let s = 0; const id = setInterval(() => { s += .1; pose(s); if (s > 2 || !me.isConnected) clearInterval(id); }, 100); };
// The buttons under a warm-up. list: [name, picture, label]. They light up when it is time to press them.
const buttons = (on, top, H, list, go, cls = '') => { const p = node('', `pads ${cls}`); p.style.cssText = `top:${top + 8}px;height:${H - top - 16}px`; return Object.fromEntries(list.map(([id, icon, label]) => {
  const b = document.createElement('button'); b.className = `zone z-${id}`; b.dataset.move = id; b.innerHTML = `${icon}<b>${label}</b><i></i>`; p.append(b);
  on(b, 'pointerdown', e => { e.preventDefault(); e.stopPropagation(); go(id); }); on(b, 'click', e => { if (!e.detail) go(id); }); return [id, b]; })); };
const lit = (b, yes) => { b.classList.toggle('on', yes); if (yes) b.setAttribute('aria-current', 'true'); else b.removeAttribute('aria-current'); };
const light = b => { b.classList.add('hit'); setTimeout(() => b.classList.remove('hit'), 180); };
const floorMat = (top, H) => { const m = node('', 'mat'); m.style.cssText = `top:${top - 12}px;height:${H - top + 12}px`; return m; };

// o: { stage, look, partner: [look, name], pet: size => picture, moves, boost, power, sound, audio }. Gives a score from 0 to 1, or null if it was skipped.
export function play(o) {
  const root = document.querySelector('#game'), s = o.stage, boss = s.id === 'boss';
  root.hidden = false; root.className = `g-${s.id}${hd16() ? ' hd16' : ''}`; document.body.classList.add('gaming');
  root.innerHTML = `<div class="g-top"><h2>${esc(s.title)}</h2><button id="gmusic" aria-label="Music">${NOTE}</button><button class="link" id="gskip" aria-label="${boss ? 'Skip to the chest' : 'Skip to the boss'}">Skip</button></div><div class="g-bar" id="gbar"><i></i></div><p class="g-say" aria-live="polite"></p><div class="stage"></div>
    <div class="g-intro"><div class="panel">${boss ? foeArt(s.boss, 160, 'bob') : ''}<h1>${boss ? 'BOSS FIGHT!' : esc(s.title)}</h1>${boss ? `<h2>${esc(s.title)}</h2>` : ''}${boss ? `<p>"${esc(s.boss[1])}"</p><p>${s.team ? `You and ${esc(o.partner[1])} wore it down together. Land the final blow!` : `This week’s training gave you <b>${o.power} power</b>.`}</p>` : ''}<p>${esc(s.how.replace('your partner', o.partner[1]))}</p><button class="btn main" id="gstart">Start</button></div></div>`;
  $('#gstart').focus({ preventScroll: true });
  const tune = startTune(o.audio, boss ? s.tune || `boss${s.n % 8}` : s.id, pace(s), hd16() ? 16 : 8), mb = $('#gmusic'); let win = null; const show = () => mb.setAttribute('aria-pressed', musicOn()); show();
  mb.addEventListener('click', () => { setMusic(!musicOn()); tune.on(musicOn()); win?.on(musicOn()); show(); });
  return new Promise(done => {
    const off = new AbortController(), on = (el, ev, f) => el.addEventListener(ev, f, { signal: off.signal, passive: false });
    let ended = false, step = null, last = 0;
    const close = v => { if (off.signal.aborted) return; off.abort(); tune.stop(); win?.stop(); ended = true; root.hidden = true; root.innerHTML = ''; document.body.classList.remove('gaming'); done(v); };
    const say = t => { const e = $('.g-say'); if (e) e.textContent = t; }, bar = v => { $('#gbar i').style.width = `${Math.max(0, Math.min(1, v)) * 100}%`; };
    const finish = (score, text) => { if (ended) return; ended = true; say(text); tune.stop(); if (!win) o.sound([523, 659, 784, 1047], .1); setTimeout(() => close(score), 1500); };
    // Time only passes while the app is on screen, so a phone call doesn't cost anything.
    const loop = now => { if (ended) return; const dt = Math.min(50, now - (last || now)) / 1000; last = now; step(dt); requestAnimationFrame(loop); };
    on($('#gskip'), 'click', () => close(null));
    on($('#gstart'), 'click', () => {
      $('.g-intro').remove(); const st = $('.stage'), ctx = { ...o, tune, st, cheer: () => { tune.stop(); win = fanfare(o.audio, hd16() ? 16 : 8); }, W: st.clientWidth, H: st.clientHeight, on, say, bar, finish, over: () => ended };
      step = PLAY[s.id](ctx); requestAnimationFrame(loop);
    });
  });
}

// Lanes, left to right. Each exercise belongs to one of them.
const LANES = [['Push', '#e0344c', 'ArrowLeft'], ['Pull', '#4f8be8', 'ArrowDown'], ['Legs', '#3f9a55', 'ArrowUp'], ['Move', '#c98a12', 'ArrowRight']];
const ARROW = pix(['...w...', '..www..', '.wwwww.', 'wwwwwww', '..www..', '..www..', '..www..'], 24);
const TURN = [-90, 180, 0, 90];
// How much quicker the music and the fight get as the weeks go by
const pace = s => 1 + (s.id === 'boss' || s.id === 'box' ? Math.min(.08, s.round * .01) : Math.min(.2, s.round * .02));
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
  // Slide to run, jump for balloons and rolling plates, dodge the weights. New things join in as it goes, and it all gets quicker.
  catch({ pet, st, W, H, on, look, say, bar, finish, stage, sound, audio, tune }) {
    const floor = H - 92, size = hd16() ? Math.min(200, W * .54, floor * .46) : Math.min(150, W * .4), time = 30; floorMat(floor, H);
    const me = node(`<div class="runner">${sprite('catch', 'upperA', look, size)}${pet(40)}</div>`, 'me still'), runner = me.firstChild, show = flick(runner.querySelector('.sprite')), steps = new Set([...runner.querySelectorAll('.sprite .fr, .sprite .hf')]).size - 4, reach = floor - size - 34;
    let x = W / 2, to = x, t = 0, next = .4, got = 0, out = 0, run = 0, best = 0, left = false, stride = 0, still = 1, air = 9, dizzy = 0, jolt = 0, rush = 0, lastX = x, danger = 3, seen = {}, from = null; const things = [], keys = {};
    const jump = () => { if (t < time && air > .62 && dizzy <= 0) { air = 0; light(zone.hop); thump(audio, 'duck'); } };
    const zone = buttons(on, floor, H, [['hop', ARROW, 'Jump']], jump, 'one'); zone.hop.classList.add('on');
    // The thumb leads the character. A quick flick up is a jump as well.
    const at = e => e.clientX - st.getBoundingClientRect().left, move = e => { e.preventDefault(); if (e.pointerType === 'mouse' || from) to = at(e); if (from && e.timeStamp - from.t > 180) from = { ...from, y: e.clientY, t: e.timeStamp }; if (from && from.y - e.clientY > 38) { from = { ...from, y: -1e4 }; jump(); } };
    on(st, 'pointerdown', e => { from = { y: e.clientY, t: e.timeStamp }; move(e); }); on(st, 'pointermove', move); for (const ev of ['pointerup', 'pointercancel']) on(document, ev, () => { from = null; });
    on(document, 'keydown', e => { keys[e.key] = 1; if ((e.key === 'ArrowUp' || e.key === ' ') && !e.repeat && !e.target.closest?.('button')) { e.preventDefault(); jump(); } }); on(document, 'keyup', e => { keys[e.key] = 0; });
    const add = (kind, o) => { const pic = { shake: () => prop('shake:0', SHAKE[0], 32), gold: () => prop('shake:1', SHAKE[1], 32), bell: () => prop('bell', BELL, 38), disc: () => prop('disc', DISC, 40), float: () => prop('balloon', BALLOON, 34) + prop('shake:1', SHAKE[1], 28) }[kind]; const f = { kind, el: node(pic(), `fall f-${kind}`), y: -48, ...o }; if (kind !== 'disc' && kind !== 'float') { f.mark = node('', `mark${kind === 'bell' ? ' bad' : ''}`); put(f.mark, f.x - 20, floor - 6); } things.push(f); return f; };
    const drop = f => { f.gone = true; f.el.remove(); f.mark?.remove(); }, pop = (x, y, text, cls = '') => { const p = node(text, `pop ${cls}`); p.style.left = `${Math.round(x - 40)}px`; p.style.top = `${Math.round(y)}px`; setTimeout(() => p.remove(), 600); };
    const first = (kind, text) => { if (!seen[kind]) { seen[kind] = 1; say(text); } };
    const good = (f, n) => { drop(f); got += n; run++; best = Math.max(best, run); buzz(n > 1 ? 25 : 10); sound([Math.min(1568, 784 * 2 ** (Math.min(run, 12) / 12)) * (n > 1 ? 1.26 : 1)], .06); pop(f.x, f.y - 8, `+${n}`, n > 1 ? 'gold' : '');
      if (run % 10 === 0) { rush = 3; next = 0; say('SHAKE RUSH!'); sound([784, 988, 1175, 1568], .06); for (const h of things) if (h.kind === 'bell' || h.kind === 'disc') drop(h); } else if (rush <= 0) say(run % 5 === 0 ? `${run} in a row!` : n > 1 ? 'Gold!' : pick(['Got it!', 'Nice!', 'Yes!', 'Gulp!'])); };
    const bonk = f => { drop(f); run = 0; dizzy = .55; jolt = .2; air = 9; buzz(40); thump(audio, 'big'); say(pick(['Bonk! Shake it off', 'Oof! Keep going', 'Clang! Back at it'])); pop(x, floor - size, 'BONK!', 'bad'); };
    say('Slide to catch them');
    return dt => {
      const k = Math.min(1, t / time), fall = floor / Math.max(1.35, 2.3 - stage.round * .06) * (1 + k * .75); t += dt; next -= dt; danger -= dt; air += dt; dizzy -= dt; jolt -= dt; rush -= dt; tune.speed(1 + Math.round(k * 9) / 50);
      // Running. The legs only go when the ground is moving under them, and they keep pace with it.
      to += ((keys.ArrowRight || 0) - (keys.ArrowLeft || 0)) * W * 1.5 * dt; to = Math.max(30, Math.min(W - 30, to)); const most = dizzy > 0 ? 0 : W * 2.4 * dt, go = Math.abs(to - x) < 2 ? 0 : Math.max(-most, Math.min(most, to - x)); x += go; still = go ? 0 : still + dt; stride += Math.min(Math.abs(go) / (size * .8), dt * 2.8);
      if (Math.abs(go) > .6 && go < 0 !== left) { left = go < 0; runner.classList.toggle('left', left); }
      const up = air < .62 ? Math.sin(air / .62 * Math.PI) * 88 : 0; show(dizzy > 0 ? steps + 3 : up ? steps + 2 : still < .07 ? Math.floor(stride * steps) % steps : steps + Math.floor(t / .4) % 2); put(me, x - size / 2, floor - size - up);
      // What comes next: shakes all the way through, then weights, rolling plates and balloons
      if (next <= 0 && t < time - 1.4) {
        if (rush > 0) { add('shake', { x: rand(24, W - 24), free: true }); next = .2; }
        else { const gold = Math.random() < .12, X = Math.max(24, Math.min(W - 24, lastX + rand(-.55, .55) * W)); lastX = X; add(gold ? 'gold' : 'shake', { x: X }); out += gold ? 3 : 1; next = .95 - k * .45 - Math.min(.1, stage.round * .01); }
      }
      if (danger <= 0 && rush <= 0 && t < time - 2.5) {
        const kind = !seen.bell ? 'bell' : t > 8 && !seen.disc ? 'disc' : t > 13 && !seen.float ? 'float' : pick(['bell', 'bell', ...(t > 8 ? ['disc', 'disc'] : []), ...(t > 13 ? ['float', 'float'] : [])]); danger = 2.7 - k * 1.2;
        if (kind === 'bell') { let X = x + rand(-50, 50); if (Math.abs(X - lastX) < 72) X = lastX + (lastX > W / 2 ? -96 : 96); add('bell', { x: Math.max(24, Math.min(W - 24, X)) }); first('bell', 'Dodge the weights!'); }
        else { const d = x > W / 2 ? 1 : -1; add(kind, { x: d > 0 ? -30 : W + 30, d, y: kind === 'disc' ? floor - 40 : reach - 40 }); if (kind === 'float') out += 3; first(kind, kind === 'disc' ? 'Jump the plate!' : 'Jump for the balloon!'); }
      }
      for (const f of things) {
        if (f.gone) continue; const near = Math.abs(f.x - x);
        if (f.kind === 'disc') { f.x += f.d * W * (.42 + k * .22) * dt; put(f.el, f.x - 20, f.y, `rotate(${Math.round(f.x * 2.9 / 15) * 15}deg)`); if (near < 24 && up < 24) bonk(f); else if (!f.over && (f.x - x) * f.d > 24 && near < 90) { f.over = true; run++; got++; out++; pop(f.x, f.y - 30, '+1'); say('Over it!'); sound([880], .06); } if (f.x < -50 || f.x > W + 50) drop(f); continue; }
        if (f.kind === 'float') { f.x += f.d * W * (.3 + k * .12) * dt; put(f.el, f.x - 17, f.y + Math.round(Math.sin(t * 5) * 4)); if (near < 46 && up > 34) good(f, 3); else if (f.x < -50 || f.x > W + 50) { drop(f); } continue; }
        f.y += fall * (f.kind === 'bell' ? 1.12 : 1) * dt; put(f.el, f.x - 16, f.y); f.mark.style.opacity = Math.max(.25, Math.min(1, f.y / floor)); const top = floor - size - up;
        if (f.kind === 'bell') { if (f.y > top + 6 && f.y < floor - 40 && near < 30 && dizzy <= 0) bonk(f); else if (f.y > floor - 36) { drop(f); jolt = .1; thump(audio); } }
        else if (f.y > top - 14 && f.y < floor - 30 && near < 46 && dizzy <= 0) good(f, f.kind === 'gold' ? 3 : 1); else if (f.y > floor - 34) { drop(f); if (!f.free) run = 0; pop(f.x, floor - 30, 'Splat', 'dim'); }
      }
      for (let i = things.length; i--;) if (things[i].gone) things.splice(i, 1);
      st.classList.toggle('rush', rush > 0); st.style.translate = jolt > 0 ? `${Math.round(rand(-3, 3))}px ${Math.round(rand(-3, 3))}px` : '';
      bar(1 - t / time); if (t >= time) { things.forEach(drop); st.style.translate = ''; st.classList.remove('rush'); zone.hop.classList.remove('on'); runner.classList.remove('left'); bow(me, 'catch', look, size, Math.max(0, Math.min(W - size, x - size / 2)), floor); finish(got / Math.max(1, out * .85), `${got} shakes! Best run: ${best}`); }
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
  boss({ st, W, H, on, look, partner, pet, say, bar, finish, over, stage, sound, audio, moves, boost, tune, cheer }) {
    const t = TUNES[stage.tune || `boss${stage.n % 8}`], len = 30 / t.bpm / pace(stage), row = t.lead[0].length, notes = chart(moves, len, row, stage.round);
    const top = Math.round(Math.max(120, Math.min(210, H * .37))), big = Math.min(top - 14, W * .46), size = Math.min(top - 20, 150), lw = W / 4, floor = H - 78, hit = floor - 38, face = Math.min(56, lw - 14); document.querySelector('#gbar').classList.add('hp');
    const lanes = node(LANES.map(([l, c], i) => `<button class="lane" style="--l:${c}" aria-label="${l}"><span class="pad"><span style="rotate:${TURN[i]}deg">${ARROW}</span>${l}</span></button>`).join(''), 'lanes'); lanes.style.cssText = `top:${top}px;height:${floor - top}px`;
    // The boss hits back. Every few exercises the lanes leave a gap, and one of the three buttons underneath lights up.
    const DEFEND = { block: ['Block', '#3f7be0'], duck: ['Duck', '#2f8a4a'], counter: ['Counter', '#b8780a'] }, kinds = Object.keys(DEFEND), raids = [], WARN = 1; let shift = 0, prevKind = '';
    notes.forEach((n, i) => { if (i > 3 && i % 7 === 5 && i < notes.length - 3) { const kind = raids.length < 3 ? kinds[raids.length] : pick(kinds.filter(k => k !== prevKind)); prevKind = kind; raids.push({ kind, at: n.at + shift + 2 }); shift += 4; } n.at += shift; });
    const H16 = hd16(), back = H16 && node('', `back hd-${H16.back[Math.floor(stage.n / 4) % H16.back.length]}`); if (back) back.style.height = `${top}px`;
    const fighter = (id, l, s) => (H16 ? H16.sprite(id, s, l, size) : sprite('guard', s, l, size, l !== look));
    const reel = H16?.hasFoe(stage.boss[0]) ? H16.foe(stage.boss[0], big, 'hurt') : '';
    const foe = node(foeArt(stage.boss, big, 'bob') + reel, `foe ${reel ? 'reels' : ''}`), me = node('', 'me'), ally = stage.team ? node('', 'me') : null, bolt = H16 ? node([0, 1, 2, 3].map(i => prop(`fire:${i}`, null, Math.round(size * .56))).join(''), 'bolt fire') : node('', 'bolt'), pow = node(prop('pow', POW, H16 ? 54 : 44), 'pow'), idle = fighter('guard', look, 'upperA'), pal = ally && fighter('guard', partner[0], 'upperB');
    if (!ally) { const p = pet(36); if (p) put(node(p, 'me'), 2, top - 46); }
    const mx = ally ? W * .16 : W * .1, tap = lanes.querySelectorAll('.lane'); let hp = 100 - boost, pos = 0, base = null, done = 0, good = 0, run = 0, pose = 0, fly = 0, zap = 0, end = 0, shown = null;
    const REP = .5, SEE = 1.4, FLY = H16 ? .3 : .22, flash = (x, y) => { put(pow, x - 26, y - 26); pow.classList.remove('on'); void pow.offsetWidth; pow.classList.add('on'); }; // long enough for one whole rep, the same as --t on .me in style.css
    const stand = m => { const k = m ? m.at : ''; // every hit starts a fresh rep
      if (k === shown) return; shown = k; me.classList.remove('still'); defend = null; me.innerHTML = m ? sprite(m.pose, 'upperA', look, size) : idle; if (ally) ally.innerHTML = m ? sprite(m.pose, 'upperB', partner[0], size, true) : pal; };
    const worth = (100 - boost) / (notes.length + raids.length * 1.5), hurt = n => { hp = Math.max(3, hp - n); bar(hp / 100); }, W2 = wide16('box', 'guard', look, size), tell = node('', 'tell'), missile = node('', 'missile'); tell.hidden = missile.hidden = true; let defend = null, raid = null, charge = 0, jolt = 0, knock = 0, sent = null;
    // Holding a guard, ducking under, or coming back with an uppercut
    const cover = (kind, left) => { if (!defend) { shown = 'defend'; me.innerHTML = sprite('box', 'upperA', look, W2); me.classList.add('still'); defend = { show: flick(me) }; } Object.assign(defend, { kind, left, t: 0 }); pose = 0; };
    const guard = buttons(on, floor, H, [['block', prop('shield', SHIELD, 26), 'Block'], ['duck', ARROW, 'Duck'], ['counter', prop('glove', GLOVE, 24), 'Counter']], k => answer(k), 'three');
    const answer = k => { if (over() || ko || !raid || raid.ok || raid.kind !== k) return; raid.ok = true; lit(guard[k], false); light(guard[k]); buzz(15); tell.hidden = true; cover(k === 'counter' ? 'ready' : k, Math.max(.1, (raid.at - pos) * len) + .3); if ((raid.at - pos) * len <= 0) land(); };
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
        if (!raid.on) { raid.on = true; lit(guard[raid.kind], true); tell.hidden = false; tell.textContent = `${name}!`; tell.style.background = col; sound([330, 247], .05); sent = null; missile.innerHTML = raid.kind === 'block' ? prop('bell', BELL, 36) : prop('disc', DISC, 34); }
        guard[raid.kind].style.setProperty('--left', Math.max(0, away / WARN)); const FLIGHT = .45, u = Math.max(0, Math.min(1, 1 - away / FLIGHT)); lean = away > FLIGHT ? 8 + Math.floor(pos * 4) % 2 * 3 : 0;
        if (raid.kind === 'counter') charge = u * u; else { missile.hidden = away > FLIGHT; const x = W - big + (mx + size * .72 - W + big) * u, y = raid.kind === 'duck' ? top - size * .98 : top - size * .62 - Math.sin(u * Math.PI) * 14; missile.at = [x, y]; put(missile, x - 18, y - 18, `rotate(${-Math.round(u * 540 / 30) * 30}deg)`); }
        if (away <= (raid.ok ? 0 : -.1)) land(); }
      else if (sent && !missile.hidden) { sent.vy += 1600 * dt * (sent.vy ? 1 : 0); const m = missile.at; m[0] += sent.vx * dt; m[1] += sent.vy * dt; put(missile, m[0] - 18, m[1] - 18, `rotate(${Math.round(m[0] / 20) * 30}deg)`); if (m[0] < -40 || m[0] > W + 40 || m[1] > top - 20) missile.hidden = true; }
      else missile.hidden = true;
      if (defend) { const d = defend; d.t += dt; d.show({ block: 0, ready: 8, hurt: 10, duck: d.t < .05 ? 10 : 11, counter: d.t < .05 ? 8 : 9 }[d.kind]); if ((d.left -= dt) <= 0) { shown = ''; defend = null; } }
      st.style.translate = jolt > 0 ? `${Math.round(rand(-3, 3))}px ${Math.round(rand(-3, 3))}px` : ''; return lean - charge * (W - big - mx - size * .55) + Math.max(0, knock) * 40;
    };
    stand(null); bar(hp / 100); say(`You start with a ${boost} point hit!`); fly = .4;
    const judge = (n, q) => { // q: 2 perfect, 1 good, 0 missed
      n.over = true; done++; n.el?.classList.add(q ? 'hit' : 'miss'); setTimeout(() => n.el?.remove(), 260);
      if (!q) { run = 0; say(pick(['Shake it off!', 'Next one!', 'Keep going!'])); return; }
      run++; good += q === 2 ? 1 : .75; hurt(worth * (q === 2 ? 1.2 : .9) * (n.gold ? 2 : 1)); stand(n); pose = REP; zap = FLY; if (H16) bolt.classList.toggle('gold', !!n.gold); else bolt.style.background = LANES[n.lane][1]; buzz(n.gold ? 50 : 15); sound(n.gold ? [784, 1175] : [q === 2 ? 660 : 523], .06);
      say(`${n.name}! ${n.gold ? 'CRITICAL!' : q === 2 ? 'Perfect!' : 'Good!'}${run > 3 ? ` x${run}` : ''}`);
    };
    // The final blow: coil, dash in, and a spinning uppercut. The boss is thrown up, turns over, and comes down flat on its back.
    let ko = 0, spin = null, hitIt = false, down = 0, real = 0, won = null, stood = 0; const wide = wide16('spin', 'guard', look, size), tall = wide16('win', 'guard', look, size), SLOW = .36, flat = H16?.hasFoe(stage.boss[0]) ? big * .24 : 0, from = mx - (ally ? W * .14 : 0), to = W - big - 4 - wide * .3, AIR = 1.15;
    const lift = Math.max(24, Math.min(top * .36, top - wide - 2)), toss = Math.min(top * .72, top - big * .7), blaze = H16 ? node([0, 1, 2, 3].map(i => prop(`blaze:${i}`, null, Math.round(wide * .44))).join(''), 'bolt fire') : null; if (blaze) { blaze.hidden = true; st.insertBefore(blaze, me); }
    const dust = () => { for (let i = 0; i < 8; i++) { const d = node('', 'dust'); d.style.cssText = `left:${W - big / 2 - 8}px;top:${top - 16}px;--x:${(i - 3.5) * big * .16}px;--y:${-10 - (i % 3) * 12}px`; setTimeout(() => d.remove(), 600); } };
    const finale = dt => {
      ko += dt * (hitIt && !down ? SLOW : 1); if (hitIt) real += dt; const ground = top - wide - 6; let x = from, y = 0, shake = 0;
      if (ko < .35) x += Math.floor(ko / .05) % 2 * 2; else if (ko < .52) x = from + (to - from) * (ko - .35) / .17; else x = to + (from - to) * .7 * Math.max(0, Math.min(1, (ko - 1) / .48));
      if (ko >= .52 && !hitIt) { hitIt = true; hp = 0; bar(0); thump(audio, 'big'); buzz(90); flash(to + wide * .62, top - wide * .55); say('FINAL BLOW!'); st.classList.add('slow'); tune.speed(.5); }
      if (ko < .52) spin(0); else if (ko < .6) spin(1); else if (ko < 1.3) { spin(2 + Math.floor((ko - .6) / .065) % 6); } else if (ko < 1.48) spin(8); else if (ko < 1.75) spin(0);
      if (ko >= .6 && ko < 1.48) y = Math.sin((ko - .6) / .88 * Math.PI) * lift;
      if (ko >= 1.75) { if (!won) { cheer(); const a = victor(me, 'upperA', look, tall), p = ally && wide16('win', 'guard', partner[0], size), b = ally && victor(ally, 'upperB', partner[0], p, true); won = s => { a(s); b?.(s); }; if (ally) put(ally, Math.max(-p * .2, x + (wide - tall) / 2 - p * .52), top - p - 6); } won(stood += dt); } put(me, won ? x + (wide - tall) / 2 : x, won ? top - tall - 6 : ground - y);
      if (blaze) { blaze.hidden = ko < .52 || ko > 1.25; const back = Math.floor((ko - .6) / .065) % 6; const left = back === 2 || back === 3; put(blaze, x + wide * (left ? .16 : .44), Math.max(0, ground - y + wide * .02), left ? 'scaleX(-1)' : ''); }
      if (hitIt) { // up, over and down, then one small bounce
        const u = Math.min(1, (ko - .52) / AIR), v = Math.max(0, Math.min(1, (ko - .52 - AIR) / .3)), h = 4 * u * (1 - u) * toss + 4 * v * (1 - v) * 18, turn = Math.round(u * 450 / 15) * 15; foe.classList.toggle('ouch', true);
        if (u >= 1 && !down) { down = 1; st.classList.remove('slow'); tune.speed(1); thump(audio, 'big'); buzz([60, 30, 60]); dust(); } put(foe, W - big - 4, top - big - 6 + flat * u - h, `rotate(${turn}deg)`); if (u >= 1 && v < 1) shake = 4;
      }
      if (hitIt && real < .25) shake = 3; st.style.translate = shake ? `${Math.round(rand(-shake, shake))}px ${Math.round(rand(-shake, shake))}px` : '';
      if (ko > 4.9) { st.style.translate = ''; finish(good / ((notes.length + raids.length) * .9), `FINAL BLOW! ${stage.boss[0]} is beaten!`); }
    };
    const press = i => { if (over()) return; const b = tap[i]; b.classList.add('on'); setTimeout(() => b.classList.remove('on'), 110); const n = notes.find(x => !x.over && x.lane === i && Math.abs(x.at - pos) * len < .24); if (n) judge(n, Math.abs(n.at - pos) * len < .11 ? 2 : 1); };
    tap.forEach((b, i) => { on(b, 'pointerdown', e => { e.preventDefault(); press(i); }); on(b, 'click', e => { if (!e.detail) press(i); }); });
    on(document, 'keydown', e => { const i = LANES.findIndex(l => l[2] === e.key); if (i >= 0 && !e.repeat) { e.preventDefault(); press(i); } });
    return dt => {
      pos += dt / len; const heard = tune.pos();
      if (heard !== null) { base ??= Math.ceil((heard - pos) / row) * row; const off = heard - base - pos; if (Math.abs(off) < 4 * row) pos += off * Math.min(1, dt * (pos < row ? 20 : 5)); }
      for (const n of notes) {
        if (n.over) continue; const away = (n.at - pos) * len; if (away > SEE) break;
        n.el ||= Object.assign(node(sprite(n.pose, 'upperA', look, face), `note ${n.gold ? 'gold' : ''}`), { }); n.el.style.setProperty('--l', LANES[n.lane][1]); n.el.dataset.lane = n.lane; n.el.dataset.away = away.toFixed(3); put(n.el, lw * n.lane + (lw - face) / 2 - 3, top - 30 + (hit - top + 30) * (1 - away / SEE) - face / 2 - 3);
        if (away < -.24) judge(n, 0);
      }
      if (ko > 0) return finale(dt);
      pose -= dt; fly -= dt; if (zap > 0 && (zap -= dt) <= 0) { fly = .28; flash(W - big + big * .2, top - size * .5); } if (pose <= 0 && !defend) stand(null);
      const step = attack(dt), my = defend ? W2 : size, back = defend?.kind === 'hurt'; put(me, mx - (ally ? W * .14 : 0) + (size - my) / 2 - (back ? 12 : 0), top - my - 6 - (defend?.kind === 'counter' ? 10 : 0), back ? 'rotate(-12deg)' : ''); if (ally) put(ally, mx + W * .06, top - size - 2); if (reel) foe.classList.toggle('ouch', fly > 0 || pose > 1 || knock > 0); put(foe, W - big - 4 + step + (fly > 0 ? rand(-6, 8) : 0), top - big - 6); bolt.hidden = zap <= 0; put(bolt, mx + size * (H16 ? .45 : .7) + (W - big - mx - size * .7) * (1 - zap / FLY), top - size * (H16 ? .72 : .55));
      if (done === notes.length && !raid && !defend && !over()) { end += dt; if (end > .35) { ko = .001; bolt.hidden = missile.hidden = true; say('Now for the final blow...'); me.innerHTML = sprite('spin', 'upperA', look, wide); me.classList.add('still'); spin = flick(me); spin(0); foe.classList.add('ko'); } }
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
