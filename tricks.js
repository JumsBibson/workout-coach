// What makes each boss its own fight: how it arrives, and one trick only it can do. None of it can lose the fight; falling for a trick only means less damage.
import { foeArt } from './sprites.js';
import { prop, CUSHION, TREAT, ROCK, GOO, CLOCK } from './loot.js';

const rand = (a, b) => a + Math.random() * (b - a), pick = l => l[Math.floor(Math.random() * l.length)], clamp = v => Math.max(0, Math.min(1, v)), part = (t, a, b) => clamp((t - a) / (b - a)), arc = u => Math.sin(clamp(u) * Math.PI), out = u => 1 - (1 - u) ** 3;
export const TIPS = {
  'The Couch King': 'It throws cushions over your lanes. Tap a cushion to knock it back.',
  'Snooze Goblin': 'When it nods off, everything slows down and you hit twice as hard. Then the alarm goes off!',
  'Sir Skips-a-Lot': 'It fakes attacks. If a button has a question mark, leave it alone. Its exercises switch lanes too.',
  'Doughnut Dragon': 'Hold Duck until its fire has passed. Leave the doughnuts alone!',
  'Monday Monster': 'It never stays down the first time. Get ready for round two.',
  'Captain Excuse': 'It hides behind excuses. Tap them to pop them, then hit it.',
  'Soreness Golem': 'It wears rock armour. Every hit in a row knocks a piece off. Then you hit twice as hard.',
  'Sugar Slime': 'It splits up. Tap the little ones! Exercises move slower through its goo.',
};
export const EXCUSES = ['It looks like rain!', 'My shoes are wet!', 'I’m too busy!', 'Tomorrow, promise!', 'Lost my socks!', 'It’s too hot!', 'It’s too cold!', 'My phone is flat!', 'I just ate!', 'I’ll start Monday!'];
const GAP = { 'The Couch King': 2, 'Captain Excuse': 4, 'Sugar Slime': 4 }, FAKE = 4, BURN = 6, NAP = 12; // half beats left free for the player's hands
export const ARRIVE = 1.7; // seconds an entrance takes

// Lays the attacks and tricks out between the exercises. Tricks come twice as often in the last third, when the boss is in a rage.
export function plan(name, notes, kindOf) {
  const raids = [], tricks = [], N = notes.length, angry = Math.ceil(N * .64), mine = name in TIPS; let shift = mine ? 8 : 0, trick = false, late = 0, fell = false;
  notes.forEach((n, i) => {
    if (mine && i > 3 && i % 7 === 1 && i < N - 4) {
      const mad = i >= angry; if (mad && !late) late = i;
      if (name === 'Monday Monster') { if (mad && !fell) { fell = true; tricks.push({ i, at: n.at + shift, mad }); shift += NAP; } }
      else if (mad || i % 14 === 8) { trick = true; tricks.push({ i, at: n.at + shift, mad }); shift += GAP[name] || 0; }
    }
    if (i > 3 && i % 7 === 5 && i < N - 3) {
      const hold = trick && name === 'Doughnut Dragon', fake = trick && name === 'Sir Skips-a-Lot'; trick = false; if (fake) shift += FAKE;
      raids.push({ kind: kindOf(raids.length, hold && 'duck'), at: n.at + shift + 2, i, hold, fake }); shift += 4 + (hold ? BURN : 0);
    }
    n.at += shift;
  });
  return { raids, tricks, rage: late ? notes[late].at - 1 : Infinity };
}

// g is what the fight lets a trick touch. Gives back what the fight has to ask about on every frame.
export function trickster(g) {
  const { name, boss, W, top, floor, hit, lw, big, size, len, notes, tricks, node, put, on, st, foe, say, sound, thump, buzz, bits, pop, flash, hurt, guard, H16 } = g;
  const T = { rate: 1, power: 1, x: 0, y: 0, more: '', mad: false, slow: [1, 1, 1, 1], held: false, note: '' }, things = new Set(), foeX = W - big / 2 - 4; let clock = 0, next = 0, live = null, shoutEl = null, shoutT = 0, want = 1;
  const at = i => notes[Math.min(i, notes.length - 1)].at, laneX = l => lw * (l + .5);
  const shout = (text, secs = 1.1) => { shoutEl?.remove(); shoutEl = node(text, 'rally shout'); shoutT = secs; };
  // Something to tap. go(thing) runs once, however it is tapped
  const thing = (html, label, w, h, go, cls = '') => {
    const el = document.createElement('button'), o = { el, w, h, t: 0, gone: false }; el.className = `gag ${cls}`; el.setAttribute('aria-label', label); el.innerHTML = html; el.style.width = `${w}px`; el.style.height = `${h}px`; st.append(el); things.add(o);
    o.tap = () => { if (o.gone) return; o.gone = true; o.g = 0; el.style.pointerEvents = 'none'; g.good(.5); buzz(15); go(o); };
    o.end = () => { el.remove(); things.delete(o); }; on(el, 'pointerdown', e => { e.preventDefault(); e.stopPropagation(); o.tap(); }); on(el, 'click', e => { if (!e.detail) o.tap(); }); return o;
  };
  on(document, 'keydown', e => { if (e.key !== ' ' || e.repeat || e.target.closest?.('button')) return; const o = [...things].find(x => !x.gone); if (o) { e.preventDefault(); o.tap(); } }); // the space bar taps whatever is up
  const free = i => { const busy = notes.slice(i, i + 4).map(n => n.lane); return [...new Set(busy)]; }; // lanes about to be used
  // Something the boss says, in a bubble beside it, and things that are only there while it arrives
  const talk = (words, secs = 1.3) => { T.hush?.(); const b = node(`<b>${words}</b>`, 'gag talk'), w = Math.min(W * .56, words.length * 8.4 + 18); b.style.cssText = `width:${w}px;height:34px;pointer-events:none`; put(b, Math.max(4, W - big * .8 - w), 30); const bye = setTimeout(() => T.hush?.(), secs * 1000); T.hush = () => { clearTimeout(bye); b.remove(); T.hush = null; }; };
  const cast = {}, extra = (k, art) => cast[k] ||= Object.assign(node(art(), 'treat'), { hidden: false });
  const thud = y => { thump('big'); buzz(40); g.shake(.25); for (let i = 0; i < 2; i++) bits(foeX + (i ? 1 : -1) * big * .3, y ?? top - 14, ['#c9b89a', '#8f8068'], 5); };

  const KIT = {
    'The Couch King': {
      extra: 1, enter(u) { const k = out(part(u, 0, .7)); T.x = (1 - k) * (big + 20); T.more = u < .7 ? `rotate(${Math.round((1 - k) * 4) * 4}deg)` : `scale(${1 + .12 * arc(part(u, .7, .9))}, ${1 - .16 * arc(part(u, .7, .9))})`; if (once('sit', u > .72)) { thud(); sound([165, 131], .1); } },
      start(e) { const l = free(e.i + 1).slice(0, e.mad ? 2 : 1), w = Math.min(104, lw - 2), h = Math.round(w * 38 / 44); say('Cushion! Knock it away!'); sound([392, 294], .06);
        l.forEach((lane, k) => { const o = thing(prop('cushion', CUSHION, w), 'Knock the cushion away', w, h, o => { sound([523, 784], .05); thump('hit'); say(pick(['Right back at you!', 'Cushion returned!'])); }); o.step = dt => {
          const y = top + 34, x = laneX(lane) - w / 2; if (o.gone) { o.g += dt; const u = o.g / .3; put(o.el, x + (foeX - w / 2 - x) * u, y + (top - big * .6 - y) * u, `rotate(${Math.round(u * 12) * 30}deg) scale(${1 - u * .4})`); if (u >= 1) { hurt(1); flash(foeX, top - big * .5); g.reel(); o.end(); } return; }
          const u = clamp((o.t - k * .15) / .35), end = part(o.t, 5, 5.4); put(o.el, foeX - w / 2 + (x - foeX + w / 2) * u, top - big * .6 + (y - top + big * .6) * u - arc(u) * 30 + end * 60, `rotate(${Math.round((1 - u) * 8) * 45}deg)`); o.el.style.opacity = 1 - end; if (end >= 1) o.end(); }; }); },
    },
    'Snooze Goblin': {
      extra: 2.5, enter(u) { const nap = u < .62, j = part(u, .62, .95); T.more = nap ? `rotate(${-10 + Math.round(Math.sin(u * 14) * 2) * 2}deg)` : ''; T.y = nap ? 4 : -arc(j) * big * .35; if (nap && every(.32)) zed(); if (once('ring', u > .55)) ring(); },
      start(e) { live = { wake: at(e.i + 3) - 1.2, up: at(e.i + 6) }; T.note = 'SNEAK ATTACK!'; T.power = 2; want = .62; say('Shh, it’s asleep. Hit it!'); sound([392, 330, 262], .16, .04); },
      step(dt, pos) { if (!live) return; if (!live.rung) { T.more = `rotate(${-10 + Math.round(Math.sin(clock * 3) * 2) * 2}deg)`; T.y = 4; if (every(.45)) zed(); if (pos >= live.wake) { live.rung = clock; T.more = ''; T.power = 1; T.note = ''; want = 1.22; ring(); say('BRRRING! It’s awake! Keep up!'); } }
        else { T.y = -arc((clock - live.rung) / .4) * big * .3; if (pos >= live.up) { live = null; want = 1; T.y = 0; } } },
    },
    'Sir Skips-a-Lot': {
      extra: 1, enter(u) { const h = u * 3; T.x = (1 - clamp(u * 1.02)) * (big + 20) * 1.1; T.y = -arc(h % 1) * big * .32; if (once(`hop${Math.floor(h)}`, u < 1)) sound([523 + Math.floor(h) * 131], .05); if (once('land', u >= .99)) thump('hit'); },
      start(e) { live = { t: 0 }; notes.slice(e.i, e.i + (e.mad ? 5 : 4)).forEach(n => { if (!n.over) n.from = n.lane === 0 ? 1 : n.lane === 3 ? 2 : n.lane + pick([-1, 1]); }); say('It’s skipping about! Watch the lanes!'); sound([659, 784, 659], .06); },
      step(dt, pos) { if (live) { live.t += dt; T.y = -arc(live.t * 2.4 % 1) * big * .22; T.x = -Math.abs(Math.sin(live.t * 2.4 * Math.PI / 2)) * big * .15; if (live.t > 1.6) { live = null; T.x = T.y = 0; } }
        const r = g.raids.find(r => r.fake && !r.shown && (r.at - pos) * len < 1.85); if (r) { r.shown = true; T.fake = { kind: pick(['block', 'duck', 'counter'].filter(k => k !== r.kind)), t: 0 }; const b = guard[T.fake.kind]; b.classList.add('fake'); g.tell(`${b.dataset.move}?`, '#4d5080'); sound([440, 554], .05); }
        if (T.fake && (T.fake.t += dt) > .72) { unfake(); hurt(1); g.good(.5); say('You saw through it!'); pop(foeX, top - big * .8, 'Hmph!'); } },
    },
    'Doughnut Dragon': {
      extra: 1, enter(u) { // caught in the middle of a snack: three doughnuts, tossed up and swallowed whole, then a fiery burp
        const s = Math.round(big * .3), mx = foeX - big * .16, my = top - big * .62; let bite = 0;
        for (let k = 0; k < 3; k++) { const a = .04 + k * .22, v = part(u, a, a + .2), el = extra(k, () => prop('treat', TREAT, s)); el.hidden = v >= 1; const x0 = foeX - big * [.6, .5, .7][k], y0 = top - s * [1.2, .55, .55][k]; put(el, x0 + (mx - x0) * v - s / 2, y0 + (my - y0) * v - arc(v) * big * .42 - s / 2, `rotate(${Math.round(v * 8) * 45}deg) scale(${1 - .35 * part(v, .75, 1)})`); if (once(`nom${k}`, v >= 1)) { thump('duck'); sound([220 - k * 20, 165], .05); bits(mx, my, ['#f58ac0', '#a8713f', '#ffcb3d'], 7); pop(mx - 26, my - 34, 'NOM!', 'gold'); } bite = Math.max(bite, arc(part(u, a + .2, a + .3))); }
        const full = part(u, .7, .8), burp = arc(part(u, .8, 1)); T.more = `scale(${1 + bite * .07 + full * .1 * (1 - part(u, .82, .95))}, ${1 - bite * .1 + burp * .06})`; if (once('burp', u > .8)) { T.puff = .5; thump('big'); g.shake(.3); pop(foeX - big * .75, top - big * .4, 'BURP!', 'gold'); sound([98, 87, 78], .13, .08); } },
      start(e) { say('Doughnuts! Don’t touch!'); sound([587, 698], .06); const n = e.mad ? 3 : 4; for (let k = e.i; k < e.i + n && k + 1 < notes.length; k++) { if (g.raids.some(r => r.i === k + 1)) break; const lanes = [0, 1, 2, 3].filter(l => l !== notes[k].lane && l !== notes[k + 1].lane); T.treats.push({ at: (notes[k].at + notes[k + 1].at) / 2, lane: pick(lanes) }); } },
      step(dt) { if (T.puff > 0) { T.puff -= dt; flames(1 - T.puff, .45); if (T.puff <= 0) { flames(0, 0); talk('Oh. Hello.', 1.2); } } },
    },
    'Monday Monster': {
      extra: 0, enter(u) { const k = out(part(u, .15, .6)); T.y = (1 - k) * (big + 10); foe.style.clipPath = k < 1 ? `inset(-40px -40px ${Math.max(0, Math.round(T.y) - 6)}px)` : ''; if (once('mon', u > .02)) { sound([98, 92], .2, .06); } if (u < .6) g.shake(.1); if (once('up', u > .6)) { thud(); talk('Every day is Monday!', 2); sound([196, 196, 147], .13); } T.more = u > .6 ? `scale(${1 + .1 * arc(part(u, .6, .85))})` : ''; },
      start() { live = { t: 0 }; T.busy = true; g.empty(); g.reel(.5); thump('big'); say('Is that it? Did you win?'); sound([392, 330, 262, 196], .1); },
      step(dt) { if (!live) return; live.t += dt; const t = live.t, d = out(part(t, 0, .35)), r = out(part(t, 1.35, 1.75)); T.more = `rotate(${Math.round(-90 * (d - r) / 15) * 15}deg)`; T.y = -(d - r) * big * .16 - arc(part(t, 0, .35)) * big * .3; T.x = (d - r) * big * .3; if (once('flop', t > .33)) thud(); if (t > .4 && t < 1.2 && every(.3)) pop(foeX - big * .3 + rand(-20, 20), top - big * .4, '*', 'gold');
        if (once('again', t > 1.3)) { say('It got back up!'); talk('Guess what? Monday again!', 1.8); shout('ROUND 2!', 1.4); g.refill(); sound([196, 262, 330, 392], .09); } if (t > 1.9) { live = null; T.busy = false; T.x = T.y = 0; T.more = ''; want = 1.15; g.rage(); } },
    },
    'Captain Excuse': {
      extra: 2.4, enter(u) { const k = out(part(u, 0, .85)); T.x = (1 - k) * (big + 24); T.y = -Math.abs(Math.sin(u * 9)) * 7 * (1 - part(u, .85, 1)); T.more = `rotate(${Math.round(Math.sin(u * 9) * 2 * (1 - part(u, .8, 1))) * 4}deg)`; if (once('late', u > .3)) { talk('Sorry I’m late!'); sound([220, 220], .12); } },
      start(e) { const n = e.mad ? 4 : 3, w = Math.min(172, W * .47), h = 44, words = [...EXCUSES].sort(() => Math.random() - .5), gap = Math.min(50, Math.max(45, (top + 30 - h) / (n - 1))); say('Excuses! Pop them!'); sound([330, 349, 330], .07);
        for (let k = 0; k < n; k++) { const o = thing(`<b>${words[k]}</b>`, `Pop: ${words[k]}`, w, h, o => { bits(o.x + w / 2, o.y + h / 2, ['#fff', '#c9cde0'], 7); sound([784 + k * 98, 1175], .04); hurt(.8); g.reel(); say(pick(['Popped!', 'No excuses!', 'Not today!'])); o.end(); }, 'talk'); o.step = () => { const s = clamp((o.t - k * .12) / .15); o.x = W - w - 5 - k % 2 * W * .1; o.y = 5 + k * gap; put(o.el, o.x, o.y + Math.round(Math.sin(o.t * 4 + k) * 2), `scale(${s})`); if (o.t > 5.5) o.end(); }; } },
      step() { const up = things.size > 0; T.power = up ? .3 : 1; T.note = up ? 'It’s not listening!' : ''; },
    },
    'Soreness Golem': {
      extra: 0, enter(u) { const k = part(u, .25, .5); T.y = -(1 - k * k) * (top + big * .2); if (once('drop', u >= .5)) { thud(); g.shake(.5); } T.more = u > .5 ? `scale(${1 + .16 * arc(part(u, .5, .75))}, ${1 - .2 * arc(part(u, .5, .75))})` : ''; if (once('rocks', u > .7)) grow(6); },
      hit(q) { if (soft > 0) { if (q && !--soft) { grow(T.mad ? 4 : 6); say('The rocks grow back!'); sound([131, 165], .1); } return; } if (!q) { if (rocks.length < (T.mad ? 4 : 6)) grow(1); return; } const r = rocks.pop(); if (!r) return; r.remove(); bits(foeX, top - big * .5, ['#7c84a8', '#4a4f78'], 7); thump('hit'); T.power = rocks.length ? .7 : 2; if (!rocks.length) { soft = T.mad ? 5 : 6; T.note = 'DOUBLE!'; shout('ARMOUR OFF!'); sound([523, 659, 988], .06); g.shake(.25); } },
    },
    'Sugar Slime': {
      extra: 2.4, enter(u) { // little slimes bounce in from both sides and pile up into the big one
        const n = 6, w = Math.min(54, Math.round(big * .4)); let grown = 0, wob = 0;
        for (let k = 0; k < n; k++) { const a = k * .095, v = part(u, a, a + .34), el = extra(k, () => foeArt(boss, w)), left = k % 2 === 0, x0 = left ? -w : W + 4, h = v * 3 % 1; el.hidden = v >= 1 || v <= 0; put(el, x0 + (foeX - w / 2 - x0) * v, top - w - 4 - arc(h) * big * (.3 + v * .3), `scale(${1 + .2 * (1 - arc(h))}, ${1 - .2 * (1 - arc(h))})`); if (v >= 1) grown++; if (once(`gulp${k}`, v >= 1)) { thump('duck'); sound([262 + k * 65], .05); bits(foeX, top - 14, '#4fd6c8', 5); } wob = Math.max(wob, arc(part(u, a + .34, a + .46))); }
        const boom = part(u, .84, .92), size = grown ? .3 + grown * .08 + boom * .22 : 0; foe.style.visibility = grown ? '' : 'hidden'; const z = arc(part(u, .86, 1)) * .14; T.more = `scale(${size * (1 + wob * .22 - z)}, ${size * (1 - wob * .2 + z * 1.6)})`; if (once('whole', u > .84)) { thump('big'); g.shake(.3); bits(foeX, top - big * .5, ['#4fd6c8', '#ffcb3d'], 14); talk('Stick together!', 1.5); sound([294, 370, 440, 587], .06); } },
      start(e) { const l = free(e.i + 1).slice(0, e.mad ? 2 : 1); live = { until: at(e.i + 6), lanes: l }; l.forEach(k => { const el = node(prop('goo', GOO, Math.round(lw)), 'goo'); el.style.cssText = `left:${lw * k}px;top:${top}px;width:${lw}px;height:${hit - top - 34}px`; st.insertBefore(el, g.lanes.nextSibling); (live.els ||= []).push(el); }); say('It split up! Get the little ones!'); sound([294, 370, 294], .06); bits(foeX, top - big * .3, '#4fd6c8', 9);
        const w = Math.min(64, lw - 8); for (let k = 0; k < 3; k++) { const spot = (k + .7) * W / 3.4 - w / 2, o = thing(foeArt(boss, w), 'Splat the little slime', w, w, o => { bits(o.x + w / 2, o.y + w / 2, '#4fd6c8', 8); thump('duck'); sound([659 + k * 120], .05); hurt(.8); g.reel(); say(pick(['Splat!', 'Got one!', 'Squish!'])); o.end(); }, 'mini'); o.step = () => { const u = part(o.t, k * .12, k * .12 + .45), b = part(o.t, 4.2, 4.7), v = u - b, bob = u >= 1 && !b ? Math.abs(Math.sin(o.t * 5 + k)) * 12 : 0; o.x = foeX - w / 2 + (spot - foeX + w / 2) * v; o.y = top - w + (w + 26) * v - arc(v) * 40 - bob; put(o.el, o.x, o.y); if (b >= 1) o.end(); }; } },
      step(dt, pos) { const n = things.size; if (did.has('ready')) T.more = n ? `scale(${1 - n * .09})` : ''; if (live && pos >= live.until) { live.els.forEach(e => e.remove()); live = null; } for (let l = 0; l < 4; l++) { const to = live?.lanes.includes(l) ? 1.7 : 1; T.slow[l] += Math.max(-dt * 2, Math.min(dt * 2, to - T.slow[l])); } },
    },
  }[name];

  // Small helpers the tricks share
  const did = new Set(), once = (k, yes) => yes && !did.has(k) && !!did.add(k); let beat = 0; const every = s => clock - beat > s && (beat = clock, true);
  const zed = () => pop(foeX - big * .2 + rand(-10, 10), top - big * .95, 'Z', 'zed');
  const ring = () => { const c = node(prop('clock', CLOCK, 44), 'alarm'), t0 = clock; T.ring = () => { const t = clock - t0; put(c, foeX - big * .62 + rand(-3, 3), Math.max(2, top - big * .95), `rotate(${Math.round(rand(-2, 2)) * 8}deg)`); if (t > .8) { c.remove(); T.ring = null; } }; sound([1568, 1319, 1568, 1319, 1568, 1319], .06, .05); buzz([40, 30, 40]); g.shake(.3); };
  const rocks = [], SPOT = [[.12, .4], [.62, .4], [.36, .46], [.2, .68], [.54, .7], [.37, .64]]; let soft = 0;
  const grow = n => { const s = Math.round(big * .27); while (n-- > 0 && rocks.length < 6) { const el = document.createElement('span'), [x, y] = SPOT[rocks.length]; el.className = 'plate'; el.innerHTML = prop('rock', ROCK, s); el.style.cssText = `left:${x * 100}%;top:${y * 100}%`; foe.append(el); rocks.push(el); } T.power = .7; T.note = ''; };
  const fires = name === 'Doughnut Dragon' ? [0, 1, 2, 3, 4].map(i => { const el = node(H16 ? [0, 1, 2, 3].map(k => prop(`fire:${k}`, null, Math.round(size * .42))).join('') : '', `bolt flame ${H16 ? 'fire' : ''}`); el.hidden = true; return el; }) : [];
  const flames = (u, reach) => { const x0 = W - big * .8, x1 = x0 + (4 - x0) * reach, y = Math.max(4, top - size * .98); fires.forEach((el, i) => { el.hidden = !reach; const v = (i + (clock * 5) % 1) / 5; put(el, x0 + (x1 - x0) * v * clamp(u * 3) - size * .2, y + Math.round(Math.sin(clock * 20 + i) * 3), `scale(-${.7 + v * .5}, ${.7 + v * .5})`); }); };
  const unfake = () => { if (!T.fake) return; guard[T.fake.kind].classList.remove('fake'); T.fake = null; g.tell(''); };
  T.treats = []; T.extra = (name === 'Soreness Golem' ? notes.length * .2 : 0) + tricks.reduce((s, e) => s + KIT.extra * (e.mad && name === 'The Couch King' ? 2 : 1), 0);

  // The dragon's long breath: true once it has passed
  T.burn = (r, dt, pos) => {
    const u = (pos - r.at) * len / (BURN * len), safe = T.held || r.keys; if (once(r, true)) { r.cool = r.all = 0; thump('big'); sound([110, 104, 98, 92], .16, .06); }
    r.all += dt; if (safe) r.cool += dt; g.cover(safe ? 'duck' : 'hurt', .12); if (!safe && every(.45)) { buzz(30); say('Hot! Hold Duck!'); } else if (safe) say('Stay down...'); flames(u, 1); if (u < 1) return false;
    flames(0, 0); const share = r.cool / r.all; hurt(share * 2); g.good(share); say(share > .8 ? 'Not even singed!' : share > .3 ? 'Phew! Just toasty' : 'A bit crispy! Shake it off'); if (share > .5) sound([784, 1047], .05); return true;
  };
  // A guard button was pressed. True means it was a fake and nothing else should happen
  T.guard = () => { if (!T.fake) return false; unfake(); thump('duck'); buzz(40); g.miss(); say(pick(['Ha! Fooled you!', 'Tricked you!'])); g.reel(0); return true; };
  // A lane was tapped with no exercise there. True means there was a doughnut
  T.lane = (l, pos) => { const x = T.treats.find(t => !t.over && t.lane === l && Math.abs(t.at - pos) * len < .16); if (!x) return false; x.over = true; x.el?.classList.add('miss'); setTimeout(() => x.el?.remove(), 200); g.miss(); buzz(30); sound([262, 233], .08); say('Nom! Too sweet!'); return true; };
  T.hit = q => KIT.hit?.(q);
  // Where an exercise is drawn sideways, for the ones that switch lanes on the way down
  T.lanePos = (n, away) => { if (n.from === undefined) return n.lane; const u = part(-away, T.mad ? -.62 : -.8, T.mad ? -.42 : -.55); return n.from + (n.lane - n.from) * u; };
  T.step = (dt, pos, secs) => {
    clock += dt; if (shoutEl && (shoutT -= dt) <= 0) { shoutEl.remove(); shoutEl = null; }
    if (secs < ARRIVE) { if (once('name', true)) { shout(name, ARRIVE); foe.style.visibility = ''; } KIT.enter(secs / ARRIVE); }
    else { if (once('ready', true)) { Object.values(cast).forEach(e => e.remove()); foe.style.visibility = ''; T.x = T.y = 0; T.more = ''; if (name === 'Soreness Golem' && !rocks.length) grow(6); say('Your first hit does extra damage!'); }
      if (next < tricks.length && pos >= tricks[next].at - 1) KIT.start?.(tricks[next++]); }
    KIT.step?.(dt, pos); T.ring?.(); for (const o of [...things]) { o.t += dt; o.step(dt); }
    for (const x of T.treats) { if (x.over) continue; const away = (x.at - pos) * len; if (away > 1.4) continue; const s = Math.min(48, lw - 18); x.el ||= node(prop('treat', TREAT, s), 'treat'); put(x.el, laneX(x.lane) - s / 2, top - 30 + (hit - top + 30) * (1 - away / 1.4) - s / 2); if (away < -.2) { x.over = true; x.el.remove(); hurt(.3); pop(laneX(x.lane), hit - 40, 'Nice!', 'gold'); } }
    T.rate += Math.max(-dt * 3, Math.min(dt * 3, want - T.rate));
  };
  T.rage = () => { if (T.mad) return; T.mad = true; foe.classList.add('rage'); st.classList.add('fury'); if (name !== 'Monday Monster') { shout('RAGE!'); say(`${name} is getting angry!`); } sound([110, 117, 110, 104], .09, .07); buzz([50, 40, 80]); g.shake(.4); };
  T.end = () => { T.hush?.(); for (const o of [...things]) o.end(); shoutEl?.remove(); live?.els?.forEach(e => e.remove()); live = null; rocks.splice(0).forEach(r => r.remove()); fires.forEach(f => f.remove()); T.treats.forEach(t => t.el?.remove()); T.treats = []; unfake(); st.querySelectorAll('.alarm').forEach(e => e.remove()); foe.classList.remove('rage'); foe.style.clipPath = ''; st.classList.remove('fury'); T.rate = T.power = 1; };
  foe.style.visibility = 'hidden'; return T;
}
