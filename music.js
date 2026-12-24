// Chiptune for the bonus games: an original tune for each warm-up and each boss, played live, so there are no sound files.
// Lead: one character per half beat. 1-9 then a, b, c are steps up the scale, "-" holds the note and "." is silence.
const SCALE = { major: [0, 2, 4, 5, 7, 9, 11], minor: [0, 2, 3, 5, 7, 8, 10], dorian: [0, 2, 3, 5, 7, 9, 10], phrygian: [0, 1, 3, 5, 7, 8, 10], lydian: [0, 2, 4, 6, 7, 9, 11] };
const T = (bpm, key, scale, wave, bass, drums, chords, lead) => ({ bpm, key, scale, wave, bass, drums, chords: [...chords].map(Number), lead: lead.split(' ') });
export const TUNES = {
  catch: T(132, 60, 'major', 'square', 'bounce', 'k.h.s.h.', '15641541', '3.5.8.5. 7.5.9.7. 8.6.a.8. 6.4.8-6. 5.3.8.a. 9.7.5.7. 6.8.6.4. 5.3.1--.'),
  rope: T(120, 55, 'major', 'square', 'half', 'k.hhs.hh', '11415415', '1.35.3.1 5.53.1.. 4.68.6.4 3.53.1.. 2.57.5.2 4.64.6.8 5.35.8.5 7.5.2.5.'),
  box: T(150, 52, 'minor', 'sawtooth', 'pump', 'k.s.k.s.', '11671145', '1.11.3.1 5.55.4.3 6.66.8.6 7.77.9.7 8.88.a.8 5.55.3.1 4.66.8.6 5.77.9.7'),
  dash: T(138, 55, 'dorian', 'square', 'walk', 'k.hsk.hs', '14147414', '1.3.5.85 6.4.6.8. 5.3.1.35 6-6.4.2. 7.9.7.42 6.8.6.46 5.8.a.85 4.2.1-..'),
  boss0: T(104, 48, 'minor', 'sawtooth', 'half', 'k...s...', '11651145', '1--.3-1. 5--.4-3. 6--.8-6. 5--.7-5. 8--.7-5. 3--.5-1. 4--.6-8. 7--.5-..'),
  boss1: T(96, 62, 'minor', 'triangle', 'bounce', 'k..h..h.', '14156451', '5-.3-.1. 6-.4-.8. 5-.3-.5. 7-.5-.2. 8-.6-.3. 6-.4-.1. 5-.7-.9. 8---....'),
  boss2: T(124, 55, 'dorian', 'square', 'half', 'k.sss.s.', '17671765', '1.155.5. 7.799.7. 6.688.6. 7.79b.9. 8.8a8.5. 9.7.4.2. 8.6.8.a. 9-7-5-..'),
  boss3: T(138, 52, 'phrygian', 'sawtooth', 'octave', 'k.hks.h.', '12121762', '1.3.5.3. 2.4.6.4. 5.8.5.3. 6.4.2.4. 8.a.8.5. 9.7.4.7. 8.6.3.6. 6.4.2...'),
  boss4: T(128, 57, 'minor', 'square', 'octave', 'h.h.s.h.', '11446715', '1.5.1.5. 1.5.3.5. 4.8.4.8. 4.8.6.8. 6.a.6.a. 7.b.7.b. 8.5.3.5. 7.5.2.5.'),
  boss5: T(168, 50, 'minor', 'square', 'half', 'k.hs.h', '11771151', '5.55.3 1.35.3 4.44.2 2.47.4 8.88.5 3.58.5 7.57.9 8--1..'),
  boss6: T(92, 47, 'minor', 'sawtooth', 'pump', 'k..ks...', '11761145', '1---1-3- 1---5--- 7---9-7- 6---8-6- 8---5-3- 5---3-1- 4---6-8- 7-5-2---'),
  boss7: T(156, 57, 'lydian', 'square', 'bounce', 'k.h.s.hh', '12121212', '1.5..3.5 2.6..4.6 8.5..3.5 9.6..4.2 5.8..a.8 6.9..b.9 8.7.5.3. 2.4.6...'),
};
const BASS = { pump: [0, 0, 0, 0, 0, 0, 0, 0], octave: [0, 7, 0, 7, 0, 7, 0, 7], bounce: [0, , 4, , 0, , 4,], half: [0, , , 0, , , 4,], walk: [0, , 2, , 4, , 5,] };
const hz = (t, step, octave = 0) => 440 * 2 ** ((t.key + octave * 12 + SCALE[t.scale][step % 7] + 12 * Math.floor(step / 7) - 69) / 12);

let hiss = null;
function voice(ctx, out, type, freq, at, len, vol) {
  const o = ctx.createOscillator(), g = ctx.createGain(); o.type = type; o.frequency.value = freq;
  g.gain.setValueAtTime(0, at); g.gain.linearRampToValueAtTime(vol, at + .008); g.gain.setValueAtTime(vol, Math.max(at + .009, at + len * .6)); g.gain.linearRampToValueAtTime(0, at + len);
  o.connect(g).connect(out); o.start(at); o.stop(at + len + .01); return o;
}
function drum(ctx, out, k, at) {
  if (k === 'k') { voice(ctx, out, 'triangle', 130, at, .13, .3).frequency.exponentialRampToValueAtTime(42, at + .11); return; }
  if (hiss?.sampleRate !== ctx.sampleRate) { hiss = ctx.createBuffer(1, ctx.sampleRate / 4, ctx.sampleRate); const d = hiss.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = i % 3 ? d[i - 1] : Math.random() * 2 - 1; }
  const s = ctx.createBufferSource(), g = ctx.createGain(), len = k === 's' ? .12 : .035; s.buffer = hiss; g.gain.setValueAtTime(k === 's' ? .13 : .05, at); g.gain.linearRampToValueAtTime(0, at + len); s.connect(g).connect(out); s.start(at); s.stop(at + len);
}
// One half beat of a tune. n counts up for ever and the tune loops.
export function step(ctx, out, t, n, at, len) {
  const bar = t.lead[0].length, b = Math.floor(n / bar) % t.lead.length, i = n % bar, row = t.lead[b], c = row[i], chord = t.chords[b] - 1;
  if (c !== '.' && c !== '-') { let hold = 1; while (row[i + hold] === '-') hold++; voice(ctx, out, t.wave, hz(t, parseInt(c, 16) - 1, t.key < 54 ? 1 : 0), at, len * hold * .92, t.wave === 'triangle' ? .2 : .07); }
  const low = BASS[t.bass][i]; if (low !== undefined) voice(ctx, out, 'triangle', hz(t, chord + low, t.key > 54 ? -2 : -1), at, len * .9, .2);
  voice(ctx, out, 'square', hz(t, chord + [0, 2, 4, 2][n % 4], 1), at + len / 2, len * .4, .014); // a quiet echo of the chord
  if (t.drums[i] && t.drums[i] !== '.') drum(ctx, out, t.drums[i], at);
}

const MUTE = 'workout-coach:music';
export const musicOn = () => { try { return localStorage.getItem(MUTE) !== '0'; } catch { return true; } };
export const setMusic = on => { try { localStorage.setItem(MUTE, on ? '1' : '0'); } catch { /* just for now then */ } };
// Starts a tune and returns { stop, speed, on }. It goes quiet while the app is in the background.
export function startTune(ctx, id, quick = 1) {
  const t = TUNES[id]; if (!ctx || !t) return { stop() {}, speed() {}, on() {}, pos: () => null };
  const out = ctx.createGain(); out.gain.value = 0; out.connect(ctx.destination);
  let n = 0, next = ctx.currentTime + .08, rate = quick, on = musicOn(), done = false, last = null;
  const live = () => document.visibilityState === 'visible', fade = v => { out.gain.cancelScheduledValues(ctx.currentTime); out.gain.setTargetAtTime(v, ctx.currentTime, .05); };
  const tick = () => { if (!live()) return; if (next < ctx.currentTime) next = ctx.currentTime + .05; while (next < ctx.currentTime + .25) { const len = 30 / t.bpm / rate; last = { n, at: next, len }; step(ctx, out, t, n++, next, len); next += len; } };
  const change = () => fade(live() && on ? .8 : 0), timer = setInterval(tick, 60); document.addEventListener('visibilitychange', change); change(); tick();
  // Where the music has got to, in half beats as heard, so the boss fight can stay in time with it.
  const pos = () => ctx.state !== 'running' || !last ? null : Math.min(last.n + 1, last.n + (ctx.currentTime - (ctx.outputLatency || 0) - last.at) / last.len);
  return { pos, speed: v => { rate = quick * v; }, on: v => { on = v; change(); tick(); }, stop: () => { if (done) return; done = true; clearInterval(timer); document.removeEventListener('visibilitychange', change); fade(0); setTimeout(() => out.disconnect(), 500); } };
}

// The noise of a glove on the bag: a low thump, a slap of leather, and the chain when it is a big one. A duck is a swish.
export function thump(ctx, kind = 'hit') {
  if (!ctx) return; const at = ctx.currentTime, noise = (type, from, to, len, vol) => {
    const b = ctx.createBuffer(1, Math.ceil(ctx.sampleRate * len), ctx.sampleRate), d = b.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    const s = ctx.createBufferSource(), f = ctx.createBiquadFilter(), g = ctx.createGain(); s.buffer = b; f.type = type; f.frequency.setValueAtTime(from, at); f.frequency.exponentialRampToValueAtTime(to, at + len); g.gain.setValueAtTime(vol, at); g.gain.exponentialRampToValueAtTime(.001, at + len); s.connect(f).connect(g).connect(ctx.destination); s.start(at); };
  if (kind === 'duck') return noise('bandpass', 500, 1800, .22, .35);
  const big = kind === 'big', o = ctx.createOscillator(), g = ctx.createGain(); o.type = 'sine'; o.frequency.setValueAtTime(big ? 170 : 210, at); o.frequency.exponentialRampToValueAtTime(big ? 38 : 52, at + .16); g.gain.setValueAtTime(big ? .75 : .55, at); g.gain.exponentialRampToValueAtTime(.001, at + (big ? .3 : .2)); o.connect(g).connect(ctx.destination); o.start(at); o.stop(at + .32);
  noise('lowpass', 2600, 300, big ? .13 : .09, big ? .6 : .45);
  if (big) [2093, 2489, 1976].forEach((f, i) => voice(ctx, ctx.destination, 'square', f, at + .06 + i * .05, .03, .018));
}
