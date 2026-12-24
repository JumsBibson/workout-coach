// The end-of-week bonus games. None of them can be lost: a better score only means more bonus EXP.
import { sprite, SKINS, HAIRS } from './sprites.js';
import { pix, pet, SHAKE, FOODS } from './loot.js';
import { startTune, musicOn, setMusic } from './music.js';

const $ = s => document.querySelector('#game ' + s);
const rand = (a, b) => a + Math.random() * (b - a), pick = l => l[Math.floor(Math.random() * l.length)];
const esc = s => String(s).replace(/[&<>"]/g, c => `&#${c.charCodeAt(0)};`);
const put = (el, x, y, more = '') => { el.style.transform = `translate(${Math.round(x)}px, ${Math.round(y)}px) ${more}`; };
const node = (html, cls) => { const d = document.createElement('div'); d.className = cls; d.innerHTML = html; $('.stage').append(d); return d; };
const NOTE = pix(['....yyyyy.', '....yyyyy.', '....y...y.', '....y...y.', '....y...y.', '....y...y.', '..yyy.yyy.', '.yyyyyyyy.', '..yy...yy.'], 26);
const buzz = n => navigator.vibrate?.(n);

// o: { stage, look, partner: [look, name] or null, moves, boost, power, sound, audio }. Gives a score from 0 to 1, or null if it was skipped.
export function play(o) {
  const root = document.querySelector('#game'), s = o.stage, boss = s.id === 'boss';
  root.hidden = false; root.className = 'g-' + s.id; document.body.classList.add('gaming');
  root.innerHTML = `<div class="g-top"><h2>${esc(s.title)}</h2><button id="gmusic" aria-label="Music">${NOTE}</button><button class="link" id="gskip" aria-label="${boss ? 'Skip to the chest' : 'Skip to the boss'}">Skip</button></div><div class="g-bar" id="gbar"><i></i></div><p class="g-say" aria-live="polite"></p><div class="stage"></div>
    <div class="g-intro"><div class="panel">${boss ? pix(s.boss[2], 160, 'bob') : ''}<h1>${boss ? 'BOSS FIGHT!' : esc(s.title)}</h1>${boss ? `<h2>${esc(s.title)}</h2>` : ''}${boss ? `<p>"${esc(s.boss[1])}"</p><p>This week’s training gave you <b>${o.power} power</b>.</p>` : ''}<p>${esc(s.how.replace('your partner', o.partner[1]))}</p><button class="btn main" id="gstart">Start</button></div></div>`;
  $('#gstart').focus({ preventScroll: true });
  const tune = startTune(o.audio, boss ? `boss${s.n % 8}` : s.id, 1 + Math.min(.2, s.round * .02)), mb = $('#gmusic'), show = () => mb.setAttribute('aria-pressed', musicOn()); show();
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

const PLAY = {
  catch({ st, W, H, on, look, say, bar, finish, stage, sound }) {
    const size = 112, me = node(sprite('hooray', 'upperA', look, size) + pet(look.pet, 40), 'me'), time = 20, falls = [], speed = H / Math.max(1.5, 2.6 - stage.round * .15);
    let x = W / 2, to = x, t = 0, next = .2, got = 0, out = 0; const keys = {};
    const move = e => { e.preventDefault(); to = e.clientX - st.getBoundingClientRect().left; };
    on(st, 'pointerdown', move); on(st, 'pointermove', move); on(document, 'keydown', e => { keys[e.key] = 1; }); on(document, 'keyup', e => { keys[e.key] = 0; });
    say('Slide to catch them');
    return dt => {
      t += dt; next -= dt; to += ((keys.ArrowRight || 0) - (keys.ArrowLeft || 0)) * W * dt; to = Math.max(30, Math.min(W - 30, to)); x += Math.max(-W * 2.4 * dt, Math.min(W * 2.4 * dt, to - x)); put(me, x - size / 2, H - size);
      if (next <= 0 && t < time - 1.5) { const gold = Math.random() < .14; falls.push({ el: node(pix(SHAKE[gold ? 1 : 0], 32), 'fall'), x: rand(24, W - 24), y: -44, n: gold ? 3 : 1 }); out += gold ? 3 : 1; next = Math.max(.42, .75 - stage.round * .04); }
      for (const f of falls) { f.y += speed * dt; put(f.el, f.x - 16, f.y); if (f.y > H - size - 22 && f.y < H - 40 && Math.abs(f.x - x) < 44) { f.y = H * 2; f.el.remove(); got += f.n; sound([f.n > 1 ? 1319 : 988], .06); say(f.n > 1 ? `Gold! ${got} caught` : `${got} caught`); } else if (f.y > H && f.y < H * 1.9) { f.y = H * 2; f.el.remove(); } }
      bar(1 - t / time); if (t >= time) finish(got / Math.max(1, out * .85), `${got} shakes caught!`);
    };
  },
  rope({ W, H, look, tap, say, bar, finish, stage, sound }) {
    const size = Math.min(224, W * .6), rope = i => { const e = node('<svg width="100%" height="100%"><path fill="none" stroke="#ffcb3d" stroke-width="6"/></svg>', `rope ${i ? 'front' : ''}`); return e.querySelector('path'); };
    const back = rope(0), me = node(sprite('jacks', 'upperA', look, size), 'me still'), front = rope(1), friend = look.pet ? node(pet(look.pet, 48), 'me') : null; let ph = -Math.PI * 1.7, air = 9, n = 0, hits = 0, passed = false; const all = 16;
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
  smash({ W, H, look, tap, say, bar, finish, stage, sound }) {
    const size = Math.min(150, W * .42), all = 10, each = 4 + Math.min(3, Math.floor(stage.round / 2)), ph = Math.min(26, (H - 40) / all), me = node(sprite('punch', 'upperA', look, size), 'me still punch'), cols = ['#e0344c', '#4f8be8', '#ffcb3d', '#5cc25a'];
    const pile = [...Array(all)].map((_, i) => { const e = node('', 'plate'); e.style.cssText = `width:${W * .4}px;height:${ph - 3}px;background:${cols[i % 4]}`; return e; }), time = 15; let left = all, hit = 0, t = 0, shake = 0, blow = 0;
    if (look.pet) put(node(pet(look.pet, 40), 'me'), 4, H - 50);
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
  boss({ W, H, look, tap, say, bar, finish, stage, sound, moves, boost, tune }) {
    const big = Math.min(200, W * .52), size = Math.min(150, W * .42), foe = node(pix(stage.boss[2], big, 'bob'), 'foe'), me = node(sprite('punch', 'upperA', look, size), 'me still punch'), meter = node('<i></i><b></b><u></u>', 'meter'), mark = meter.querySelector('u'); document.querySelector('#gbar').classList.add('hp');
    if (look.pet) put(node(pet(look.pet, 44), 'me'), 6, H - 118);
    let hp = 100, t = 0, wait = .6, turns = 0, good = 0, fly = 0, blow = 0, p = 0; const speed = .75 + Math.min(.6, stage.round * .07);
    const strike = (n, text, best) => {
      hp = Math.max(0, hp - n); fly = .35; blow = .25; wait = .75; buzz(best ? 60 : 25); sound(best ? [784, 1175] : [494], .07); say(text);
      const e = node(best ? `CRITICAL ${n}` : String(n), `dmg ${best ? 'best' : ''}`); put(e, best ? W * .3 : W * .62, H - big - 130); setTimeout(() => e.remove(), 800);
      if (hp < 35) tune.speed(1.18); // nearly there
      if (!hp) { foe.classList.add('gone'); finish(good / turns, `${stage.boss[0]} is beaten!`); }
    };
    tap(() => {
      if (wait > 0) return; const off = Math.abs(p - .5), best = off < .07, ok = off < .21, move = moves[turns % moves.length]; turns++; good += best ? 1 : ok ? .8 : .4;
      if (turns >= 9) return strike(100, 'SUPER MOVE!', true); // always enough to win
      strike(best ? 20 : ok ? 14 : 7, `${move}${best ? '! Critical!' : ok ? '!' : '. A light hit'}`, best);
    });
    bar(1); wait = 1.6; hp -= boost; say(`You strike first for ${boost}!`); fly = .35; blow = .3;
    return dt => {
      wait -= dt; fly -= dt; blow -= dt; if (wait <= 0) { t += dt * speed; } p = Math.abs((t % 2) - 1);
      me.classList.toggle('hit', blow > 0); put(me, W * .02 + (blow > 0 ? W * .16 : 0), H - size - 64); put(foe, W - big - 4 + (fly > 0 ? rand(-6, 10) : 0), H - big - 70); mark.style.left = `${p * 100}%`; bar(hp / 100);
    };
  },
  rush({ st, W, H, look, partner, say, bar, finish, stage, sound, on }) {
    const size = Math.min(104, W * .3), cook = Math.min(92, W * .26), cols = 3, rows = H > 430 ? 3 : 2, rowH = Math.min(size + 34, (H - cook - 16) / rows), spots = [], time = 22, poses = ['jacks', 'cheer', 'hooray']; let t = 0, next = .3, n = 0, out = 0;
    for (let i = 0; i < cols * rows; i++) { const b = document.createElement('button'); b.className = 'spot'; b.setAttribute('aria-label', 'Empty table'); b.style.cssText = `left:${W / cols * (i % cols)}px;top:${rowH * Math.floor(i / cols)}px;width:${W / cols}px;height:${rowH}px`; b.innerHTML = '<div class="guest"></div><i></i>'; st.append(b); const s = { b, g: b.firstChild, left: 0, busy: false }; spots.push(s);
      const serve = e => { e.preventDefault(); if (!s.busy || s.fed) return; s.fed = true; n++; s.left = .45; b.classList.add('fed'); b.querySelector('.want')?.remove(); sound([784 + (n % 5) * 80], .06); buzz(15); say(`${pick(['Yum!', 'Order up!', 'Thank you!', 'Delicious!'])} ${n} served`); }; on(b, 'pointerdown', serve); on(b, 'click', serve); }
    const team = node(sprite('chef', 'chef', look, cook) + sprite('chef', 'chef', partner[0], cook, true) + pet(look.pet, 36), 'team'); put(team, 0, H - cook); say(`You and ${partner[1]} are open!`);
    return dt => {
      t += dt; next -= dt;
      for (const s of spots) if (s.busy && (s.left -= dt) <= 0) { s.busy = false; s.b.classList.remove('up', 'fed'); s.b.setAttribute('aria-label', 'Empty table'); next = Math.min(next, .5); }
      const free = spots.filter(s => !s.busy && s.left < -.25); spots.forEach(s => { if (!s.busy) s.left -= dt; });
      if (next <= 0 && t < time - 2 && (free.length || !out)) {
        const s = pick(free.length ? free : spots), fem = Math.random() < .5, l = { skin: Math.floor(rand(0, SKINS.length)), hair: Math.floor(rand(0, HAIRS.length)), style: pick(fem ? ['long', 'tail', 'curly'] : ['short', 'buzz', 'curly', 'bald']), fem, beard: !fem && Math.random() < .3, glasses: Math.random() < .25 };
        s.g.innerHTML = sprite(pick(poses), pick(['upperA', 'lowerA', 'upperB', 'lowerB']), l, size, true) + `<div class="want">${pix(pick(FOODS), 32)}</div>`; s.busy = true; s.fed = false; s.left = Math.max(1.5, 2.5 - stage.round * .1); out++; s.b.classList.add('up'); s.b.setAttribute('aria-label', 'Customer waiting'); next = Math.max(.5, .95 - t * .015 - stage.round * .04);
      }
      bar(1 - t / time); if (t >= time) finish(n / Math.max(1, out * .9), `${n} happy customers!`);
    };
  },
};
