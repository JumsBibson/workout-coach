// Music for the bonus games: an original tune for each warm-up and each boss, played live, so there are no sound files.
// Every tune can be played by two bands: an 8-bit one (square, triangle and noise) and a 16-bit one (FM voices, slap bass, big drums and echo).
// Lead: one character per half beat. In the warm-ups 1-9 then a, b, c are steps up the scale. "-" holds the note and "." is silence.
const SCALE = { major: [0, 2, 4, 5, 7, 9, 11], minor: [0, 2, 3, 5, 7, 8, 10], dorian: [0, 2, 3, 5, 7, 9, 10], phrygian: [0, 1, 3, 5, 7, 8, 10], lydian: [0, 2, 4, 6, 7, 9, 11], harmonic: [0, 2, 3, 5, 7, 8, 11] };
const T = (bpm, key, scale, wave, bass, drums, chords, lead) => ({ bpm, key, scale, wave, bass, drums, chords: [...chords].map(Number), lead: lead.split(' ') });
// Boss tunes are built from short riffs, a to h, counted from the chord they are played over (0 is its root). Eight bars, then a bigger eight.
const B = (bpm, key, scale, wave, bass, drums, chords, riffs) => { const r = riffs.split(' '); return { ...T(bpm, key, scale, wave, bass, drums, chords, [...'abacabadefegefgh'].map(c => r['abcdefgh'.indexOf(c)]).join(' ')), boss: true }; };
export const TUNES = {
  catch: T(132, 60, 'major', 'square', 'bounce', 'k.h.s.h.', '15641541', '3.5.8.5. 7.5.9.7. 8.6.a.8. 6.4.8-6. 5.3.8.a. 9.7.5.7. 6.8.6.4. 5.3.1--.'),
  rope: T(120, 55, 'major', 'square', 'half', 'k.hhs.hh', '11415415', '1.35.3.1 5.53.1.. 4.68.6.4 3.53.1.. 2.57.5.2 4.64.6.8 5.35.8.5 7.5.2.5.'),
  // The boxing: a dark warehouse stomp counted in quarter beats, 126 beats a minute in a low, tense scale. club() below plays the band.
  // Here the lead is written as steps up the scale, not counted from the chord. A low riff, the riff pushed harder, a climb, then the riff with everything on.
  box: { ...B(252, 52, 'phrygian', 'sawtooth', 'club', 'k...x...k...x...', '1122117211671122', '5.'), lead: '1--.1.2-1---.... 1--.1.2-4-3-2-.. 2--.2.4-2---.... 5-4-2-1-2.2.2.1. 1--.1.2-1--.5-4- 1--.1.2-4-3-2.1. 7--.7.5-7--.8-7- 9---8---7.7.5.4. 8--.8.9-8--.c--- 8--.8.9-c-b-9-8- a--.a.9-a--.c-b- b--.b.a-b.b.bbbb 1--.1.2-1--.5-4- 1--.1.2-4-3-2-1- 2--.2.4-2--.5-4- 5-4-2-1-2.2.2222'.split(' '), club: true },
  dash: T(138, 55, 'dorian', 'square', 'walk', 'k.hsk.hs', '14147414', '1.3.5.85 6.4.6.8. 5.3.1.35 6-6.4.2. 7.9.7.42 6.8.6.46 5.8.a.85 4.2.1-..'),
  boss0: B(152, 50, 'minor', 'square', 'gallop', 'k.s.kks.', '1167114567116755', '0.04.3.2 4-2.0.2. 4.5.6.7- 7-6.4.2. 7--6.4-- 7.8.9-7. 4.6.7--. 9.8.7.6.'),
  boss1: B(160, 52, 'dorian', 'square', 'octave', 'k.s.k.sk', '1414114747471155', '0.2.4.42 .4.2.0.- 5.4.2.4. 7.7-4.2. 4--4.5.7 7--5.4-- 9--7.5.4 7.6.5.4.'),
  boss2: B(156, 48, 'minor', 'sawtooth', 'drive', 'k.s.k.s.', '1671167567116475', '0-2.4-2. 4-.42-0. 7-6.4-6. 7-.79-7. 7.7.6.4- 4.5.6.7. 9-.97-4. 7.8.9.b.'),
  boss3: B(168, 52, 'phrygian', 'sawtooth', 'gallop', 'kks.kks.', '1212117226271122', '0.01.0.2 4.43.1.0 4.5.4.2. 7.75.4.2 7-5-4-2- 7-8-7-4- 9.8.7.5. 7.7.8.8.'),
  boss4: B(164, 45, 'harmonic', 'square', 'drive', 'k.sxk.s.', '1144115541417755', '0.2.4.7. 9.7.4.2. 6.7.6.4. 9.8.7.4. 7---9-7- 4---7-6- b-9-7-4- 6.7.9.b.'),
  boss5: B(172, 50, 'minor', 'square', 'gallop', 'k.s.kks.', '1176117567671175', '4.42.0.2 4.46.7.4 7.76.4.6 7.9.7.4. 7.77.9.7 6.66.7.4 9.99.b.9 7.6.7.9.'),
  boss6: B(150, 47, 'harmonic', 'sawtooth', 'octave', 'k.skk.s.', '1161145567451655', '0-0.3-2. 0-2.4--. 7-6.4-2. 6-7.9--. 7--.9-7. 4--.7-4. b--.9-7. 9.7.6.7.'),
  boss7: B(166, 53, 'minor', 'square', 'drive', 'kxs.k.sk', '6711671167154475', '4.2.4.7. 7-.46-4. 9.7.6.4. 7-.9b-9. 7.9.b.9. 7.6.4.6. b-.97-9. 7.7.9.b.'),
};
const BASS = { pump: [0, 0, 0, 0, 0, 0, 0, 0], octave: [0, 7, 0, 7, 0, 7, 0, 7], bounce: [0, , 4, , 0, , 4,], half: [0, , , 0, , , 4,], walk: [0, , 2, , 4, , 5,], gallop: [0, [0, 0], 0, [0, 0], 0, [0, 0], 7, [4, 2]], drive: [0, 0, 7, 0, 0, 7, 0, [7, 4]] };
const hz = (t, step, octave = 0) => 440 * 2 ** ((t.key + octave * 12 + SCALE[t.scale][(step % 7 + 7) % 7] + 12 * Math.floor(step / 7) - 69) / 12);

let hiss = null;
function voice(ctx, out, type, freq, at, len, vol) {
  const o = ctx.createOscillator(), g = ctx.createGain(); o.type = type; o.frequency.value = freq;
  g.gain.setValueAtTime(0, at); g.gain.linearRampToValueAtTime(vol, at + .008); g.gain.setValueAtTime(vol, Math.max(at + .009, at + len * .6)); g.gain.linearRampToValueAtTime(0, at + len);
  o.connect(g).connect(out); o.start(at); o.stop(at + len + .01); return o;
}
function noise(ctx, out, at, len, vol, type, freq) {
  if (hiss?.sampleRate !== ctx.sampleRate) { hiss = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate); const d = hiss.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; }
  const s = ctx.createBufferSource(), g = ctx.createGain(); let end = s; s.buffer = hiss; g.gain.setValueAtTime(vol, at); g.gain.exponentialRampToValueAtTime(.001, at + len);
  if (type) { end = ctx.createBiquadFilter(); end.type = type; end.frequency.value = freq; s.connect(end); } end.connect(g).connect(out); s.start(at, Math.random() * .5); s.stop(at + len);
}
// One FM voice: a second oscillator bends the first, bright at the start of the note and mellower after.
function fm(ctx, out, freq, at, len, vol, ratio, bright, rest = .3, bend = 0) {
  const c = ctx.createOscillator(), m = ctx.createOscillator(), d = ctx.createGain(), g = ctx.createGain(); c.frequency.value = freq; m.frequency.value = freq * ratio; if (bend) c.detune.value = bend;
  d.gain.setValueAtTime(freq * bright, at); d.gain.exponentialRampToValueAtTime(Math.max(1, freq * bright * rest), at + Math.min(len, .18));
  g.gain.setValueAtTime(0, at); g.gain.linearRampToValueAtTime(vol, at + .006); g.gain.setValueAtTime(vol, at + Math.max(.007, len * .55)); g.gain.linearRampToValueAtTime(0, at + len + .03);
  m.connect(d).connect(c.frequency); c.connect(g).connect(out); m.start(at); c.start(at); m.stop(at + len + .04); c.stop(at + len + .04); return c;
}
const kick = (ctx, out, at, big) => voice(ctx, out, big ? 'sine' : 'triangle', big ? 190 : 130, at, big ? .19 : .13, big ? .62 : .3).frequency.exponentialRampToValueAtTime(big ? 44 : 42, at + (big ? .09 : .11));
function drum(ctx, out, k, at, len, big) {
  if (k === 'k' || k === 'x') { kick(ctx, out, at, big); if (big) noise(ctx, out, at, .012, .25, 'highpass', 3000); }
  if (k === 's' || k === 'x') { noise(ctx, out, at, big ? .17 : .12, big ? .42 : .15, big ? 'bandpass' : 'lowpass', big ? 1900 : 7000); if (big) voice(ctx, out, 'triangle', 235, at, .09, .3).frequency.exponentialRampToValueAtTime(130, at + .08); }
  if (k === 'h') noise(ctx, out, at, .035, big ? .12 : .06, 'highpass', 7000);
  if (k === 'f') for (const i of [0, .5]) noise(ctx, out, at + i * len, .08, big ? .34 : .12, big ? 'bandpass' : 'lowpass', big ? 1700 + i * 900 : 6000);
}
const FILL = 'k.s.ffff';
// The boxing band. A distorted bass that grinds on one note, muted power chords, a stomping kick, steel on steel for the snare
// and a grunt of effort every other bar. Everything but the drums dips out of the way of each kick.
const GRIND = [0, null, 0, 0, null, 0, 1, 0, 0, null, 0, 0, null, 3, 1, 0], CHUG = { 0: 2.4, 3: 1, 6: 1.6, 8: 1, 11: 1, 14: 1.6 }, ducks = new WeakMap(), dirt = new WeakMap();
const duck = (ctx, out) => { let g = ducks.get(out); if (!g) { g = ctx.createGain(); g.connect(out); ducks.set(out, g); } return g; };
// Overdrive: whatever goes in is pushed until it breaks up, then the fizz is taken off the top
const grit = (ctx, out) => { let g = dirt.get(out); if (!g) { g = ctx.createGain(); const w = ctx.createWaveShaper(), f = ctx.createBiquadFilter(), h = ctx.createBiquadFilter(), v = ctx.createGain(); g.gain.value = 6; w.curve = Float32Array.from({ length: 1025 }, (_, i) => { const x = i / 512 - 1; return Math.tanh(x * 3 + .35) - Math.tanh(.35); }); w.oversample = '2x'; f.type = 'lowpass'; f.frequency.value = 4200; h.type = 'highpass'; h.frequency.value = 170; v.gain.value = .46; g.connect(w).connect(h).connect(f).connect(v).connect(out); dirt.set(out, g); } return g; };
// Saws a hair out of tune with each other, through a filter that opens and shuts on every note
function saws(ctx, outs, freq, at, len, vol, open, shut, spread = [-11, 0, 11], ring = 3) {
  const f = ctx.createBiquadFilter(), g = ctx.createGain(); f.type = 'lowpass'; f.Q.value = ring; f.frequency.setValueAtTime(open, at); f.frequency.exponentialRampToValueAtTime(shut, at + Math.min(len, .22));
  g.gain.setValueAtTime(0, at); g.gain.linearRampToValueAtTime(vol, at + .005); g.gain.setValueAtTime(vol, at + len * .7); g.gain.linearRampToValueAtTime(0, at + len + .02); f.connect(g); for (const o of outs) g.connect(o);
  for (const s of spread) { const o = ctx.createOscillator(); o.type = 'sawtooth'; o.frequency.value = freq; o.detune.value = s; o.connect(f); o.start(at); o.stop(at + len + .03); }
}
// A soft ceiling for the boxing drums and bass, so the only thing that breaks up is what is meant to
const roof = new WeakMap(), ceiling = (ctx, out) => { let g = roof.get(out); if (!g) { g = ctx.createGain(); const w = ctx.createWaveShaper(); g.gain.value = .5; w.curve = Float32Array.from({ length: 1025 }, (_, i) => Math.tanh((i / 512 - 1) * 1.7) * 1.02); g.connect(w).connect(out); roof.set(out, g); } return g; };
// Steel on steel: two voices that don't agree with each other
const clank = (ctx, outs, at, vol, f = 410) => { for (const o of outs) { fm(ctx, o, f, at, .16, vol, 2.76, 5, .25); fm(ctx, o, f * 1.51, at, .09, vol * .7, 3.43, 4, .2); } };
// A short, low "huh"
function grunt(ctx, out, at, vol) {
  for (const [f, v] of [[620, 1], [1080, .55]]) { const o = ctx.createOscillator(), b = ctx.createBiquadFilter(), g = ctx.createGain(); o.type = 'sawtooth'; o.frequency.setValueAtTime(135, at); o.frequency.exponentialRampToValueAtTime(78, at + .2); b.type = 'bandpass'; b.Q.value = 5; b.frequency.setValueAtTime(f, at); b.frequency.exponentialRampToValueAtTime(f * .7, at + .2);
    g.gain.setValueAtTime(0, at); g.gain.linearRampToValueAtTime(vol * v, at + .015); g.gain.exponentialRampToValueAtTime(.001, at + .22); o.connect(b).connect(g).connect(out); o.start(at); o.stop(at + .23); }
  noise(ctx, out, at, .16, vol * .35, 'bandpass', 1300);
}
function club(ctx, dry, t, n, time, len, big, wet) {
  if (big) dry = ceiling(ctx, dry);
  const i = n % 16, b = Math.floor(n / 16) % 16, at = time + (i % 2 ? len * .05 : 0), row = t.lead[b], c = row[i], chord = t.chords[b] - 1, root = chord > 3 ? chord - 7 : chord, high = b >= 8 && b < 12, full = b >= 12, kick = i % 4 === 0, out = duck(ctx, dry), echo = duck(ctx, wet), dirty = big ? grit(ctx, out) : out, last = b % 8 === 7;
  if (kick) for (const d of big ? [out, echo] : [out]) { d.gain.setValueAtTime(big ? .35 : .6, time); d.gain.linearRampToValueAtTime(1, time + len * 2.2); }
  if (c !== '.' && c !== '-') { let hold = 1; while (row[i + hold] === '-') hold++; const s = parseInt(c, 16) - 1, long = len * hold * .95, f = hz(t, s);
    if (big) { saws(ctx, [out, echo], f, at, long, .2, 4400, 1200, [-16, 0, 16], 5); saws(ctx, [dirty], f, at, long, .035, 3000, 1200, [-7, 7]); if (high || full) saws(ctx, [out, echo], hz(t, s, 1), at, long, .07, 4600, 1500, [-12, 12]); }
    else { voice(ctx, out, 'square', f, at, long, .15); voice(ctx, out, 'sawtooth', f * 1.008, at, long, .1); if (high || full) voice(ctx, out, 'square', hz(t, s, 1), at, long, .06); } }
  if (GRIND[i] !== null) { const f = hz(t, root + GRIND[i], -1); if (big) { saws(ctx, [dirty], f, at, len * .85, .2, high ? 2600 : 2000, 420, [-6, 6], 7); voice(ctx, out, 'sine', f, at, len * .9, .1); } else { voice(ctx, out, 'triangle', f, at, len * .9, .1); voice(ctx, out, 'sawtooth', f, at, len * .75, .12); voice(ctx, out, 'square', f * 2.01, at, len * .6, .08); } }
  if (CHUG[i]) for (const x of big ? [0, 4, 7] : [0, 4]) { const f = hz(t, root + x), l = len * CHUG[i] * .6; if (big) saws(ctx, [dirty], f, at, l, .06, full ? 3400 : 2400, 500, [-9, 9]); else voice(ctx, out, 'square', f, at, l, .075); }
  // A low drone that never lets go, with a half step rubbing against it in the climb
  if (big && i === 0) for (const [k, x] of (high ? [0, 4, 8] : [0, 4]).entries()) saws(ctx, [out], hz(t, root + x), at, len * 15.5, .022, 500, high ? 1800 : 900, [k * 4 - 14, k * 4 + 10], 2);
  // Drums go straight out, so they never dip
  if (kick && !(last && i === 12) || i === 14 && b % 2) { drum(ctx, dry, 'k', time, len, big); if (big) { voice(ctx, dry, 'sine', 58, time, .24, .06).frequency.exponentialRampToValueAtTime(41, time + .2); noise(ctx, dry, time, .07, .5, 'bandpass', 480); } }
  if (i === 4 || i === 12) { noise(ctx, dry, time, big ? .2 : .13, big ? .5 : .16, 'bandpass', 1100); if (big) { voice(ctx, dry, 'triangle', 180, time, .12, .3).frequency.exponentialRampToValueAtTime(95, time + .1); clank(ctx, [dry, wet], time, .1); } else voice(ctx, dry, 'square', 1240, time, .04, .04); }
  if (i === 7 || i === 10 && full) { if (big) clank(ctx, [wet], at, .06, 620); else voice(ctx, dry, 'square', 1660, at, .03, .022); }
  // Sandpaper instead of cymbals
  noise(ctx, dry, at, i % 4 === 2 ? len * 1.1 : .035, (big ? .4 : .1) * (i % 4 === 2 ? 1 : i % 2 ? .45 : .65), 'bandpass', i % 4 === 2 ? 4800 : 6200);
  if (b % 2 && i === 12) grunt(ctx, dry, time, big ? .75 : .3);
  if (last && i >= 8) { noise(ctx, dry, at, .09, (big ? .4 : .13) * (i - 5) / 10, 'bandpass', 600 + i * 60); if (big && i % 2 === 0) voice(ctx, dry, 'sine', 150 - i * 4, at, .14, .3).frequency.exponentialRampToValueAtTime(55, at + .12); }
  // Each half opens with the whole weight of the band
  if (i === 0 && b % 8 === 0) { noise(ctx, dry, time, .9, big ? .26 : .1, 'bandpass', 2600); if (big) { clank(ctx, [wet], time, .12, 205); for (const o of [-1, 0]) saws(ctx, [dirty], hz(t, root, o), time, .4, .1, 3200, 300, [-12, 12]); } else voice(ctx, dry, 'square', hz(t, root, -1), time, .25, .06); }
}
// One half beat of a tune. n counts up for ever and the tune loops. style is 8 or 16, and echo is where 16-bit voices go to be repeated.
export function step(ctx, out, t, n, at, len, style = 8, echo = out) {
  if (t.club) return club(ctx, out, t, n, at, len, style === 16, echo);
  const big = style === 16, bar = t.lead[0].length, b = Math.floor(n / bar) % t.lead.length, i = n % bar, row = t.lead[b], c = row[i], chord = t.chords[b] - 1, late = b >= t.lead.length / 2;
  const root = t.boss ? (chord > 3 ? chord - 7 : chord) : -1, up = t.key < 54 ? 1 : 0, low = [BASS[t.bass][i]].flat(), beat = len / low.length;
  if (c !== '.' && c !== '-') {
    let hold = 1; while (row[i + hold] === '-') hold++; const s = root + parseInt(c, 16), long = len * hold * .92, f = hz(t, s, up);
    if (big) { const l = [fm(ctx, echo, f, at, long, .15, 1, 2.6, .45), fm(ctx, out, f, at, long, .07, 2, 1.6, .4, 9)]; if (hold > 2) l.forEach(o => { for (let k = 0; k < 6; k++) o.frequency.setValueAtTime(f * (k % 2 ? 1.006 : .995), at + long * (.35 + k * .1)); }); if (t.boss && late) fm(ctx, out, hz(t, s - 2, up), at, long, .06, 1, 2, .4, -7); }
    else { voice(ctx, out, t.wave, f, at, long, t.wave === 'triangle' ? .2 : t.boss ? .085 : .07); if (t.boss && late) voice(ctx, out, 'square', hz(t, s - 2, up), at, long, .03); }
  }
  low.forEach((x, k) => { if (x == null) return; const f = hz(t, chord + x, t.key > 54 ? -2 : -1), when = at + k * beat; if (big) { fm(ctx, out, f, when, beat * .82, .3, 1, 3.4, .12); voice(ctx, out, 'sine', f, when, beat * .9, .14); } else voice(ctx, out, 'triangle', f, when, beat * .9, .24); });
  // The chord: a quick run of notes in 8-bit, and in 16-bit a held brass chord with a bell pattern over it.
  if (!t.boss && !big) voice(ctx, out, 'square', hz(t, chord + [0, 2, 4, 2][n % 4], 1), at + len / 2, len * .4, .014);
  else if (!big) for (const k of [0, 1]) voice(ctx, out, 'square', hz(t, chord + [0, 2, 4, 7][(n * 2 + k) % 4], 1), at + k * len / 2, len * .42, .024);
  else { if (i === 0 || (t.boss && i === 3)) for (const [k, x] of [0, 2, 4].entries()) fm(ctx, echo, hz(t, chord + x, 0), at, len * (i ? bar - 3 : t.boss ? 2 : bar) * .9, .036, 1, 1.5, .5, k * 6 - 6); for (const k of t.boss ? [0, 1] : [1]) fm(ctx, echo, hz(t, chord + [0, 4, 2, 7][(n * 2 + k) % 4], 1), at + k * len / 2, len * .3, .022, 3, 1.2, .2); }
  const fill = t.boss && b % 8 === 7 && bar === 8, d = (fill ? FILL : t.drums)[i]; if (d && d !== '.') drum(ctx, out, d, at, len, big);
  if (t.boss) { noise(ctx, out, at, i % 2 ? .07 : .03, big ? .075 : .035, 'highpass', 7500); if (big) noise(ctx, out, at + len / 2, .025, .04, 'highpass', 8500); if (i === 0 && b % 8 === 0) noise(ctx, out, at, big ? 1 : .5, big ? .26 : .1, 'highpass', 4500); }
}
// Somewhere for the band to play: a limiter so nothing distorts, and for 16-bit an echo as well.
export function stand(ctx, out, style) {
  const lim = ctx.createDynamicsCompressor(); lim.threshold.value = -10; lim.ratio.value = 8; lim.attack.value = .003; lim.release.value = .12; const main = ctx.createGain(); main.gain.value = style === 16 ? .62 : .95; main.connect(lim).connect(out); if (style !== 16) return [main, main];
  const echo = ctx.createGain(), wait = ctx.createDelay(1), back = ctx.createGain(), wet = ctx.createGain(); wait.delayTime.value = .27; back.gain.value = .32; wet.gain.value = .3; echo.connect(main); echo.connect(wait); wait.connect(back).connect(wait); wait.connect(wet).connect(main); return [main, echo];
}

const MUTE = 'workout-coach:music';
export const musicOn = () => { try { return localStorage.getItem(MUTE) !== '0'; } catch { return true; } };
export const setMusic = on => { try { localStorage.setItem(MUTE, on ? '1' : '0'); } catch { /* just for now then */ } };
// Starts a tune and returns { stop, speed, on }. It goes quiet while the app is in the background.
export function startTune(ctx, id, quick = 1, style = 8) {
  const t = TUNES[id]; if (!ctx || !t) return { stop() {}, speed() {}, on() {}, pos: () => null };
  const out = ctx.createGain(); out.gain.value = 0; out.connect(ctx.destination); const [main, echo] = stand(ctx, out, style);
  let n = 0, next = ctx.currentTime + .08, rate = quick, on = musicOn(), done = false, last = null;
  const live = () => document.visibilityState === 'visible', fade = v => { out.gain.cancelScheduledValues(ctx.currentTime); out.gain.setTargetAtTime(v, ctx.currentTime, .05); };
  const tick = () => { if (!live()) return; if (next < ctx.currentTime) next = ctx.currentTime + .05; while (next < ctx.currentTime + .25) { const len = 30 / t.bpm / rate; last = { n, at: next, len }; step(ctx, main, t, n++, next, len, style, echo); next += len; } };
  const change = () => fade(live() && on ? .8 : 0), timer = setInterval(tick, 60); document.addEventListener('visibilitychange', change); change(); tick();
  // Where the music has got to, in half beats as heard, so the boss fight can stay in time with it.
  const pos = () => ctx.state !== 'running' || !last ? null : Math.min(last.n + 1, last.n + (ctx.currentTime - (ctx.outputLatency || 0) - last.at) / last.len);
  return { pos, speed: v => { rate = quick * v; }, on: v => { on = v; change(); tick(); }, stop: () => { if (done) return; done = true; clearInterval(timer); document.removeEventListener('visibilitychange', change); fade(0); setTimeout(() => out.disconnect(), 500); } };
}

// The noise of a glove on the bag: a low thump, a slap of leather, and the chain when it is a big one. A duck is a swish.
export function thump(ctx, kind = 'hit') {
  if (!ctx) return; const at = ctx.currentTime, air = (type, from, to, len, vol) => {
    const b = ctx.createBuffer(1, Math.ceil(ctx.sampleRate * len), ctx.sampleRate), d = b.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    const s = ctx.createBufferSource(), f = ctx.createBiquadFilter(), g = ctx.createGain(); s.buffer = b; f.type = type; f.frequency.setValueAtTime(from, at); f.frequency.exponentialRampToValueAtTime(to, at + len); g.gain.setValueAtTime(vol, at); g.gain.exponentialRampToValueAtTime(.001, at + len); s.connect(f).connect(g).connect(ctx.destination); s.start(at); };
  if (kind === 'duck') return air('bandpass', 500, 1800, .22, .35);
  const big = kind === 'big', o = ctx.createOscillator(), g = ctx.createGain(); o.type = 'sine'; o.frequency.setValueAtTime(big ? 170 : 210, at); o.frequency.exponentialRampToValueAtTime(big ? 38 : 52, at + .16); g.gain.setValueAtTime(big ? .75 : .55, at); g.gain.exponentialRampToValueAtTime(.001, at + (big ? .3 : .2)); o.connect(g).connect(ctx.destination); o.start(at); o.stop(at + .32);
  air('lowpass', 2600, 300, big ? .13 : .09, big ? .6 : .45);
  if (big) [2093, 2489, 1976].forEach((f, i) => voice(ctx, ctx.destination, 'square', f, at + .06 + i * .05, .03, .018));
}
