// The end-of-week bonus games. None of them can be lost: a better score only means more bonus EXP.
import { sprite, foeArt, SKINS, HAIRS } from './sprites.js';
import { pix, prop, hd16, SHAKE, FOODS } from './loot.js';
import { TUNES, startTune, musicOn, setMusic } from './music.js';

const $ = s => document.querySelector('#game ' + s);
const rand = (a, b) => a + Math.random() * (b - a), pick = l => l[Math.floor(Math.random() * l.length)];
const esc = s => String(s).replace(/[&<>"]/g, c => `&#${c.charCodeAt(0)};`);
const put = (el, x, y, more = '') => { el.style.transform = `translate(${Math.round(x)}px, ${Math.round(y)}px) ${more}`; };
const node = (html, cls) => { const d = document.createElement('div'); d.className = cls; d.innerHTML = html; $('.stage').append(d); return d; };
const NOTE = pix(['....yyyyy.', '....yyyyy.', '....y...y.', '....y...y.', '....y...y.', '....y...y.', '..yyy.yyy.', '.yyyyyyyy.', '..yy...yy.'], 26);
const DISH = ['Burger', 'Eggs', 'Salad', 'Noodles', 'Pizza'];
const food = () => { const i = Math.floor(Math.random() * FOODS.length); return prop(`food:${i}`, FOODS[i], 32); };
const buzz = n => navigator.vibrate?.(n);

// o: { stage, look, partner: [look, name], pet: size => picture, moves, boost, power, sound, audio }. Gives a score from 0 to 1, or null if it was skipped.
export function play(o) {
  const root = document.querySelector('#game'), s = o.stage, boss = s.id === 'boss';
  root.hidden = false; root.className = `g-${s.id}${hd16() ? ' hd16' : ''}`; document.body.classList.add('gaming');
  root.innerHTML = `<div class="g-top"><h2>${esc(s.title)}</h2><button id="gmusic" aria-label="Music">${NOTE}</button><button class="link" id="gskip" aria-label="${boss ? 'Skip to the chest' : 'Skip to the boss'}">Skip</button></div><div class="g-bar" id="gbar"><i></i></div><p class="g-say" aria-live="polite"></p><div class="stage"></div>
    <div class="g-intro"><div class="panel">${boss ? foeArt(s.boss, 160, 'bob') : ''}<h1>${boss ? 'BOSS FIGHT!' : esc(s.title)}</h1>${boss ? `<h2>${esc(s.title)}</h2>` : ''}${boss ? `<p>"${esc(s.boss[1])}"</p><p>${s.team ? `You and ${esc(o.partner[1])} wore it down together. Land the final blow!` : `This week’s training gave you <b>${o.power} power</b>.`}</p>` : ''}<p>${esc(s.how.replace('your partner', o.partner[1]))}</p><button class="btn main" id="gstart">Start</button></div></div>`;
  $('#gstart').focus({ preventScroll: true });
  const tune = startTune(o.audio, boss ? s.tune || `boss${s.n % 8}` : s.id, 1 + Math.min(.2, s.round * .02)), mb = $('#gmusic'), show = () => mb.setAttribute('aria-pressed', musicOn()); show();
  mb.addEventListener('click', () => { setMusic(!musicOn()); tune.on(musicOn()); show(); });
  return new Promise(done => {
    const off = new AbortController(), on = (el, ev, f) => el.addEventListener(ev, f, { signal: off.signal, passive: false });
    let ended = false, step = null, last = 0;
    const close = v => { if (off.signal.aborted) return; off.abort(); tune.stop(); ended = true; root.hidden = true; root.innerHTML = ''; document.body.classList.remove('gaming'); done(v); };
    const say = t => { const e = $('.g-say'); if (e) e.textContent = t; }, bar = v => { $('#gbar i').style.width = `${Math.max(0, Math.min(1, v)) * 100}%`; };
    const finish = (score, text) => { if (ended) return; ended = true; say(text); tune.stop(); o.sound([523, 659, 784, 1047], .1); setTimeout(() => close(score), 1500); };
    // Time only passes while the app is on screen, so a phone call doesn't cost anything.
    const loop = now => { if (ended) return; const dt = Math.min(50, now - (last || now)) / 1000; last = now; step(dt); requestAnimationFrame(loop); };
    on($('#gskip'), 'click', () => close(null));
    on($('#gstart'), 'click', () => {
      $('.g-intro').remove(); const st = $('.stage'), ctx = { ...o, tune, st, W: st.clientWidth, H: st.clientHeight, on, say, bar, finish, over: () => ended, tap: f => { on(st, 'pointerdown', e => { e.preventDefault(); if (!ended) f(e); }); on(document, 'keydown', e => { if ((e.key === ' ' || e.key === 'Enter') && !e.target.closest?.('button') && !e.repeat) { e.preventDefault(); if (!ended) f(null); } }); } };
      step = PLAY[s.id](ctx); requestAnimationFrame(loop);
    });
  });
}

// Lanes, left to right. Each exercise belongs to one of them.
const LANES = [['Push', '#e0344c', 'ArrowLeft'], ['Pull', '#4f8be8', 'ArrowDown'], ['Legs', '#3f9a55', 'ArrowUp'], ['Move', '#c98a12', 'ArrowRight']];
const ARROW = pix(['...w...', '..www..', '.wwwww.', 'wwwwwww', '..www..', '..www..', '..www..'], 24);
const TURN = [-90, 180, 0, 90];
// Which exercise comes when: they take turns, without the same lane twice in a row if that can be helped.
export function chart(moves, len, bar, round) {
  const unit = bar === 6 ? 3 : 2, gap = s => { let g = unit; while (g * len < s) g += unit; return g; }, slow = gap(Math.max(.62, .85 - round * .02)), fast = gap(Math.max(.42, .52 - round * .01)), out = [], few = new Set(moves.map(m => m.lane)).size < 3;
  let at = Math.ceil(2.4 / len / bar) * bar, left = [], prev = -1; const total = Math.max(22, Math.min(30, moves.length + 6));
  for (let k = 0; k < total; k++) {
    if (!left.length) left = [...moves]; let i = left.findIndex(m => m.lane !== prev); const m = left.splice(Math.max(0, i), 1)[0], lane = few ? [0, 2, 1, 3, 1, 0, 3, 2][k % 8] : m.lane;
    out.push({ ...m, lane, at }); prev = lane; at += k < total * .45 ? slow : fast;
  }
  return out;
}

const PLAY = {
  catch({ pet, st, W, H, on, look, say, bar, finish, stage, sound }) {
    const size = 112, me = node(sprite('hooray', 'upperA', look, size) + pet(40), 'me'), time = 20, falls = [], speed = H / Math.max(1.5, 2.6 - stage.round * .15);
    let x = W / 2, to = x, t = 0, next = .2, got = 0, out = 0; const keys = {};
    const move = e => { e.preventDefault(); to = e.clientX - st.getBoundingClientRect().left; };
    on(st, 'pointerdown', move); on(st, 'pointermove', move); on(document, 'keydown', e => { keys[e.key] = 1; }); on(document, 'keyup', e => { keys[e.key] = 0; });
    say('Slide to catch them');
    return dt => {
      t += dt; next -= dt; to += ((keys.ArrowRight || 0) - (keys.ArrowLeft || 0)) * W * dt; to = Math.max(30, Math.min(W - 30, to)); x += Math.max(-W * 2.4 * dt, Math.min(W * 2.4 * dt, to - x)); put(me, x - size / 2, H - size);
      if (next <= 0 && t < time - 1.5) { const gold = Math.random() < .14; falls.push({ el: node(prop(`shake:${gold ? 1 : 0}`, SHAKE[gold ? 1 : 0], 32), 'fall'), x: rand(24, W - 24), y: -44, n: gold ? 3 : 1 }); out += gold ? 3 : 1; next = Math.max(.42, .75 - stage.round * .04); }
      for (const f of falls) { f.y += speed * dt; put(f.el, f.x - 16, f.y); if (f.y > H - size - 22 && f.y < H - 40 && Math.abs(f.x - x) < 44) { f.y = H * 2; f.el.remove(); got += f.n; sound([f.n > 1 ? 1319 : 988], .06); say(f.n > 1 ? `Gold! ${got} caught` : `${got} caught`); } else if (f.y > H && f.y < H * 1.9) { f.y = H * 2; f.el.remove(); } }
      bar(1 - t / time); if (t >= time) finish(got / Math.max(1, out * .85), `${got} shakes caught!`);
    };
  },
  rope({ pet, W, H, look, tap, say, bar, finish, stage, sound }) {
    const size = Math.min(224, W * .6), rope = i => { const e = node('<svg width="100%" height="100%"><path fill="none" stroke="#ffcb3d" stroke-width="6"/></svg>', `rope ${i ? 'front' : ''}`); return e.querySelector('path'); };
    const back = rope(0), me = node(sprite('jacks', 'upperA', look, size), 'me still'), front = rope(1), friend = pet(40) ? node(pet(48), 'me') : null; let ph = -Math.PI * 1.7, air = 9, n = 0, hits = 0, passed = false; const all = 16;
    if (friend) put(friend, 8, H - 60);
    tap(() => { if (air > .5) { air = 0; } }); say('Jump as the rope reaches your feet');
    return dt => {
      const lap = Math.max(.8, 1.35 - stage.round * .06 - n * .015); ph += dt / lap * Math.PI * 2; air += dt;
      const up = air < .5 ? Math.sin(air / .5 * Math.PI) * 58 : 0; put(me, W / 2 - size / 2, H - size - 18 - up);
      const hand = H - size * .42 - 18, y = hand + Math.cos(ph) * (size * .42 + 12), wide = size * .46, near = Math.sin(ph) < 0; // near = coming down in front
      const d = `M${W / 2 - size * .24} ${hand}C${W / 2 - wide} ${hand + (y - hand) * 1.3} ${W / 2 + wide} ${hand + (y - hand) * 1.3} ${W / 2 + size * .24} ${hand}`; front.setAttribute('d', near ? d : ''); back.setAttribute('d', near ? '' : d);
      if (ph > .35 && !passed) { passed = true; n++; const ok = up > 8 || air < .62; if (ok) { hits++; sound([660 + hits * 30], .06); } say(ok ? pick(['Nice!', 'Great jump!', 'Yes!', 'Smooth!']) + ` ${hits}` : 'Nearly! Next one'); }
      if (ph > Math.PI) { ph -= Math.PI * 2; passed = false; }
      bar(1 - n / all); if (n >= all && ph < 0) finish(hits / (all * .9), `${hits} jumps!`);
    };
  },
  smash({ pet, W, H, look, tap, say, bar, finish, stage, sound }) {
    const size = Math.min(150, W * .42), all = 10, each = 4 + Math.min(3, Math.floor(stage.round / 2)), ph = Math.min(26, (H - 40) / all), me = node(sprite('punch', 'upperA', look, size), 'me still punch'), cols = ['#e0344c', '#4f8be8', '#ffcb3d', '#5cc25a'];
    const pile = [...Array(all)].map((_, i) => { const e = node('', 'plate'); e.style.cssText = `width:${W * .4}px;height:${ph - 3}px;background:${cols[i % 4]}`; return e; }), time = 15; let left = all, hit = 0, t = 0, shake = 0, blow = 0;
    if (pet(40)) put(node(pet(40), 'me'), 4, H - 50);
    tap(() => {
      hit++; blow = .1; shake = .12; buzz(12);
      if (hit % each === 0) { const e = pile[--left]; e.classList.add('gone'); setTimeout(() => e.remove(), 400); sound([392 + (all - left) * 50], .07); say(left ? `Smash! ${left} to go` : 'SMASH!'); if (!left) finish(1 - Math.max(0, t - 9) / 15, 'The whole stack!'); }
    }); say('Tap tap tap!');
    return dt => {
      t += dt; shake -= dt; blow -= dt; me.classList.toggle('hit', blow > 0); put(me, W * .5 - size + (blow > 0 ? 12 : 0), H - size);
      pile.slice(0, left).forEach((e, i) => put(e, W * .54 + (shake > 0 && i === left - 1 ? rand(-4, 4) : 0), H - (i + 1) * ph));
      bar(1 - t / time); if (t >= time) finish((all - left) / all, `${all - left} plates smashed!`);
    };
  },
  boss({ st, W, H, on, look, partner, pet, say, bar, finish, over, stage, sound, moves, boost, tune }) {
    const t = TUNES[stage.tune || `boss${stage.n % 8}`], len = 30 / t.bpm / (1 + Math.min(.2, stage.round * .02)), row = t.lead[0].length, notes = chart(moves, len, row, stage.round);
    const top = Math.round(Math.max(120, Math.min(210, H * .37))), big = Math.min(top - 14, W * .46), size = Math.min(top - 20, 150), lw = W / 4, hit = H - 38, face = Math.min(56, lw - 14); document.querySelector('#gbar').classList.add('hp');
    const lanes = node(LANES.map(([l, c], i) => `<button class="lane" style="--l:${c}" aria-label="${l}"><span class="pad"><span style="rotate:${TURN[i]}deg">${ARROW}</span>${l}</span></button>`).join(''), 'lanes'); lanes.style.cssText = `top:${top}px;height:${H - top}px`;
    const H16 = hd16(), back = H16 && node('', `back hd-${H16.back[Math.floor(stage.n / 4) % H16.back.length]}`); if (back) back.style.height = `${top}px`;
    const fighter = (id, l, s) => (H16 ? H16.sprite(id, s, l, size) : sprite('punch', s, l, size, l !== look));
    const reel = H16?.hasFoe(stage.boss[0]) ? H16.foe(stage.boss[0], big, 'hurt') : '';
    const foe = node(foeArt(stage.boss, big, 'bob') + reel, `foe ${reel ? 'reels' : ''}`), me = node('', 'me'), ally = stage.team ? node('', 'me') : null, bolt = node('', 'bolt'), idle = fighter('guard', look, 'upperA'), pal = ally && fighter('guard', partner[0], 'upperB');
    if (!ally) { const p = pet(36); if (p) put(node(p, 'me'), 2, top - 46); }
    const mx = ally ? W * .16 : W * .1, tap = lanes.querySelectorAll('.lane'); let hp = 100 - boost, pos = 0, base = null, done = 0, good = 0, run = 0, pose = 0, fly = 0, zap = 0, end = 0, shown = null;
    const REP = .8; // long enough for one whole rep, the same as --t on .me in style.css
    const stand = m => { const k = m ? m.at : ''; // every hit starts a fresh rep
      if (k === shown) return; shown = k; me.innerHTML = m ? sprite(m.pose, 'upperA', look, size) : idle; if (ally) ally.innerHTML = m ? sprite(m.pose, 'upperB', partner[0], size, true) : pal; };
    const worth = (100 - boost) / notes.length; stand(null); bar(hp / 100); say(`You start with a ${boost} point hit!`); fly = .4;
    const judge = (n, q) => { // q: 2 perfect, 1 good, 0 missed
      n.over = true; done++; n.el?.classList.add(q ? 'hit' : 'miss'); setTimeout(() => n.el?.remove(), 260);
      if (!q) { run = 0; say(pick(['Shake it off!', 'Next one!', 'Keep going!'])); return; }
      run++; good += q === 2 ? 1 : .75; hp = Math.max(3, hp - worth * (q === 2 ? 1.2 : .9) * (n.gold ? 2 : 1)); bar(hp / 100); stand(n); pose = REP; fly = .28; zap = .22; bolt.style.background = LANES[n.lane][1]; buzz(n.gold ? 50 : 15); sound(n.gold ? [784, 1175] : [q === 2 ? 660 : 523], .06);
      say(`${n.name}! ${n.gold ? 'CRITICAL!' : q === 2 ? 'Perfect!' : 'Good!'}${run > 3 ? ` x${run}` : ''}`);
    };
    const press = i => { if (over()) return; const b = tap[i]; b.classList.add('on'); setTimeout(() => b.classList.remove('on'), 110); const n = notes.find(x => !x.over && x.lane === i && Math.abs(x.at - pos) * len < .24); if (n) judge(n, Math.abs(n.at - pos) * len < .11 ? 2 : 1); };
    tap.forEach((b, i) => { on(b, 'pointerdown', e => { e.preventDefault(); press(i); }); on(b, 'click', e => { if (!e.detail) press(i); }); });
    on(document, 'keydown', e => { const i = LANES.findIndex(l => l[2] === e.key); if (i >= 0 && !e.repeat) { e.preventDefault(); press(i); } });
    return dt => {
      pos += dt / len; const heard = tune.pos();
      if (heard !== null) { base ??= Math.ceil((heard - pos) / row) * row; const off = heard - base - pos; if (Math.abs(off) < 4 * row) pos += off * Math.min(1, dt * (pos < row ? 20 : 5)); }
      for (const n of notes) {
        if (n.over) continue; const away = (n.at - pos) * len; if (away > 2) break;
        n.el ||= Object.assign(node(sprite(n.pose, 'upperA', look, face), `note ${n.gold ? 'gold' : ''}`), { }); n.el.style.setProperty('--l', LANES[n.lane][1]); n.el.dataset.lane = n.lane; n.el.dataset.away = away.toFixed(3); put(n.el, lw * n.lane + (lw - face) / 2 - 3, top - 30 + (hit - top + 30) * (1 - away / 2) - face / 2 - 3);
        if (away < -.24) judge(n, 0);
      }
      pose -= dt; fly -= dt; zap -= dt; if (pose <= 0) stand(null);
      put(me, mx - (ally ? W * .14 : 0), top - size - 6); if (ally) put(ally, mx + W * .06, top - size - 2); if (reel) foe.classList.toggle('ouch', fly > 0 || pose > 1); put(foe, W - big - 4 + (fly > 0 ? rand(-6, 8) : 0), top - big - 6); bolt.hidden = zap <= 0; put(bolt, mx + size * .7 + (W - big - mx - size * .7) * (1 - zap / .22), top - size * .55);
      if (done === notes.length) { end += dt; if (end > .5 && !over()) { const m = notes.find(n => n.gold) || notes[0]; stand(m); pose = 9; hp = 0; bar(0); fly = 1; zap = .22; foe.classList.add('gone'); finish(good / (notes.length * .9), `FINAL BLOW! ${stage.boss[0]} is beaten!`); } }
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
  rush({ pet, st, W, H, look, partner, say, bar, finish, stage, sound, on }) {
    const size = Math.min(104, W * .3), cook = Math.min(92, W * .26), cols = 3, rows = H > 430 ? 3 : 2, rowH = Math.min(size + 34, (H - cook - 16) / rows), spots = [], time = 22, poses = ['jacks', 'cheer', 'hooray']; let t = 0, next = .3, n = 0, out = 0;
    for (let i = 0; i < cols * rows; i++) { const b = document.createElement('button'); b.className = 'spot'; b.setAttribute('aria-label', 'Empty table'); b.style.cssText = `left:${W / cols * (i % cols)}px;top:${rowH * Math.floor(i / cols)}px;width:${W / cols}px;height:${rowH}px`; b.innerHTML = '<div class="guest"></div><i></i>'; st.append(b); const s = { b, g: b.firstChild, left: 0, busy: false }; spots.push(s);
      const serve = e => { e.preventDefault(); if (!s.busy || s.fed) return; s.fed = true; n++; s.left = .45; b.classList.add('fed'); b.querySelector('.want')?.remove(); sound([784 + (n % 5) * 80], .06); buzz(15); say(`${pick(['Yum!', 'Order up!', 'Thank you!', 'Delicious!'])} ${n} served`); }; on(b, 'pointerdown', serve); on(b, 'click', serve); }
    const team = node(sprite('chef', 'chef', look, cook) + sprite('chef', 'chef', partner[0], cook, true) + pet(36), 'team'); put(team, 0, H - cook); say(`You and ${partner[1]} are open!`);
    return dt => {
      t += dt; next -= dt;
      for (const s of spots) if (s.busy && (s.left -= dt) <= 0) { s.busy = false; s.b.classList.remove('up', 'fed'); s.b.setAttribute('aria-label', 'Empty table'); next = Math.min(next, .5); }
      const free = spots.filter(s => !s.busy && s.left < -.25); spots.forEach(s => { if (!s.busy) s.left -= dt; });
      if (next <= 0 && t < time - 2 && (free.length || !out)) {
        const s = pick(free.length ? free : spots), fem = Math.random() < .5, l = { skin: Math.floor(rand(0, SKINS.length)), hair: Math.floor(rand(0, HAIRS.length)), style: pick(fem ? ['long', 'tail', 'curly'] : ['short', 'buzz', 'curly', 'bald']), fem, beard: !fem && Math.random() < .3, glasses: Math.random() < .25 };
        s.g.innerHTML = sprite(pick(poses), pick(['upperA', 'lowerA', 'upperB', 'lowerB']), l, size, true) + `<div class="want">${food()}</div>`; s.busy = true; s.fed = false; s.left = Math.max(1.5, 2.5 - stage.round * .1); out++; s.b.classList.add('up'); s.b.setAttribute('aria-label', 'Customer waiting'); next = Math.max(.5, .95 - t * .015 - stage.round * .04);
      }
      bar(1 - t / time); if (t >= time) finish(n / Math.max(1, out * .9), `${n} happy customers!`);
    };
  },
};
