// Music for the bonus games: an original tune for each warm-up and each boss, played live, so there are no sound files.
// Every tune can be played by two bands: an 8-bit one (square, triangle and noise) and a 16-bit one (FM voices, slap bass, big drums and echo).
// Lead: one character per half beat. In the warm-ups 1-9 then a, b, c are steps up the scale. "-" holds the note and "." is silence.
const SCALE = { major: [0, 2, 4, 5, 7, 9, 11], minor: [0, 2, 3, 5, 7, 8, 10], dorian: [0, 2, 3, 5, 7, 9, 10], phrygian: [0, 1, 3, 5, 7, 8, 10], lydian: [0, 2, 4, 6, 7, 9, 11], harmonic: [0, 2, 3, 5, 7, 8, 11] };
const T = (bpm, key, scale, wave, bass, drums, chords, lead) => ({ bpm, key, scale, wave, bass, drums, chords: [...chords].map(Number), lead: lead.split(' ') });
// Boss tunes are built from short riffs, a to h, counted from the chord they are played over (0 is its root). Eight bars, then a bigger eight.
const B = (bpm, key, scale, wave, bass, drums, chords, riffs) => { const r = riffs.split(' '); return { ...T(bpm, key, scale, wave, bass, drums, chords, [...'abacabadefegefgh'].map(c => r['abcdefgh'.indexOf(c)]).join(' ')), boss: true }; };
const K = (bpm, key, scale, band, chords, riffs) => ({ ...B(bpm, key, scale, 'square', 'drive', '........', chords, riffs), band });
export const TUNES = {
  // Street run: the boxing band again, faster and in A minor, with an octave bass that never stops running.
  run: { ...B(268, 57, 'minor', 'square', 'club', 'k...x...k...x...', '1167136767171167', '5.'), lead: '5.5.8..7.5..3.4. 5-----..3.4.5.3. 6.6.8..6.5..3.1. 2-----..2.3.4.5. 5.5.8..7.5..8.9. a-----..9.8.7.5. 8.8.a..8.6..8.a. 7-----..4.5.7.9. a..8..6-..8.a.8. b..9..7-..9.b.9. c--.a-8.c--.a-8. b-9-7-4-7.7.9.b. 5.5.8..7.5..3.4. 5-----..8.9.a.c. a.a.8..6.8..a.8. 9-----..7.9.b.9.'.split(' '), club: true, slap: [0, null, 7, 0, 0, null, 7, null, 0, null, 7, 0, 0, 7, 7, 4] },
  rope: T(120, 55, 'major', 'square', 'half', 'k.hhs.hh', '11415415', '1.35.3.1 5.53.1.. 4.68.6.4 3.53.1.. 2.57.5.2 4.64.6.8 5.35.8.5 7.5.2.5.'),
  // The boxing: first level of an early 90s street brawler. House and techno counted in quarter beats, 128 beats a minute in G minor. club() below plays the band.
  // Here the lead is written as steps up the scale (0 is the one below the root), not counted from the chord. A hook, the hook answered, a climb, then the hook with everything on.
  box: { ...B(256, 55, 'minor', 'square', 'club', 'k...x...k...x...', '1167114767131167', '5.'), lead: '1..3..5-----4.3. 4..3..1-----0.1. 3..5..6-----5.3. 5..4..2---4.4... 1..3..5-----7.5. 8..7..5-----4.3. 4..6..8-----6.4. 7..6..4---2.0.0. 8--.6.8.a-----8. 9--.7.9.b-----9. c-----b.a.8.7.5. 7-5.3-5.7.7.7.7. 1..3..5-----7.5. 4..3..1---3.5.8. 6..8..a-----8.6. 7..9..b-----9.7.'.split(' '), club: true },
  // Robot rumble: the boxing band in E minor, with a busier bass and a stop-start hook, like machines falling down stairs.
  bots: { ...B(262, 52, 'minor', 'square', 'club', 'k...x...k...x...', '1166117516671457', '5.'), lead: '1.1.3.1.5--.4.3. 1.1.3.1.7--.5.4. 6.6.8.6.5--.3.1. 2--.3.4.5-----.. 1.1.3.1.5--.8.7. 5--.4.3.1-----.. 6.8.a.8.6--.5.3. 5-4-3-2-1-----.. 8-----7.5.7.8.a. 9-----8.7-----5. 6.7.8.a.c-----a. b---9---7---5... 8.8.a.8.c--.b.a. 8.8.a.8.7--.5.4. 6.8.a.c.b.9.7.5. 7.8.9.b.9---7...'.split(' '), club: true, slap: [0, 0, 7, 0, null, 0, 7, null, 0, 0, 7, null, 4, null, 5, 6] },
  // Penalty saves: a bright stadium tune in F that never sits still.
  goal: B(158, 53, 'major', 'square', 'octave', 'k.s.kks.', '1155664414554455', '0.2.4.4- 5.4.2.4. 7-.75.4. 4.5.7-9- 9.7.5.7- 4.4.5.7. b-9-7-9- 7.9.b.c.'),
  // Big lift: low, slow and heavy. D minor with a flat second, and the bass stamps on every beat.
  lift: { ...B(246, 50, 'phrygian', 'sawtooth', 'club', 'k...x...k...x...', '1121112167121672', '5.'), lead: '1-----..1.1.2.1. 5-----4.2-----.. 1-----..1.1.2.4. 5---4---2---1... 1.1.8.1.1.7.1.5. 4.4.2.4.5-----.. 1.1.8.1.1.9.1.8. 7---5---4---2... 8-------9---8... 7-------5---4... 6-------7---8... 9---b---9---7... 8.8..8.9.8.7.5.. 4.4..4.5.4.2.1.. 6.6..6.7.6.8.9.. b--.9--.8--.7--.'.split(' '), club: true, slap: [0, null, 0, null, 0, 0, null, 7, 0, null, 0, null, 0, 7, 1, null] },
  // Wall climb: an adventure that keeps stepping upwards, in D dorian.
  climb: B(152, 50, 'dorian', 'square', 'gallop', 'k.s.k.sk', '1144771144557755', '0.2.4.5. 7-5.4-2. 4.5.7.9. 8-7.5.4. 9-.79-b. 7.5.7.9- b-9.b.c. 9.8.7.9.'),
  // Smoothie slash: a happy hands-in-the-air dance tune in C major at 140 beats a minute, played by rave() on top of the club drums.
  slash: { ...B(280, 60, 'major', 'square', 'club', 'k...x...k...x...', '6415641545164455', '5.'), lead: 'a--a..a-9.8.9... 8--8..8-6.5.6... 5--5..8-9.a.9.8. 9-----7-5-..5.7. a--a..a-9.8.9.a. c--c..a-8.6.8... a--a..9-8.5.8.9. b--b..9-7-..7.9. 6.8.b-..6.8.b-.. 7.9.b-..7.9.b-a. a.8.5-..a.8.a-.. a.8.6-..8.a.c-b. b--b..a-8.6.8.a. b.a.8.a.b-..c-.. b--b..9-7.9.b.9. 9-b-9-b-c---....'.split(' '), club: true, rave: true, slap: [null, null, 0, 7, null, null, 0, 7, null, null, 0, 7, null, 0, 7, 4] },
  // Hoop shots: early 90s street court swing in F, slower, with a bass that struts.
  hoop: { ...B(212, 53, 'dorian', 'square', 'club', 'k...x...k...x...', '1144114411447755', '5.'), lead: '1--.1-3.4--.3-1. ....1-3.5-4-3-1. 6--.6-5.4--.5-3. ....1-3.4-3-1--. 1--.1-3.4--.5-8. ....8-7.5-4-5--. 6--.6-8.a--.8-6. 9-7-5-4-5-----.. 8--.8-a.8--.5-3. 7--.7-9.7--.5-4. 6--.6-8.6--.5-3. 5--.7-9.b-----.. 8-5-8-a.8--.5-3. 4-5-4-3.1--.3-4. 6-8-a-8.6--.5-3. 9--.7--.5--.4--.'.split(' '), club: true, slap: [0, null, null, 7, null, 0, null, 4, 0, null, 5, null, 7, null, 6, 5] },
  // Hockey shoot-out: stomping arena rock in A minor, with a call and an answer.
  hockey: B(162, 57, 'minor', 'sawtooth', 'drive', 'k.s.kks.', '1167116755671167', '0.0.2.4- 4.2.0.-. 7-7.9.7. 6-4.2--- 4.4.7.9- 9-7.4.7. b.b.9.7- 7-9-b---'),
  dash: T(138, 55, 'dorian', 'square', 'walk', 'k.hsk.hs', '14147414', '1.3.5.85 6.4.6.8. 5.3.1.35 6-6.4.2. 7.9.7.42 6.8.6.46 5.8.a.85 4.2.1-..'),
  // Every boss has a band of its own: see BANDS below for who plays what.
  boss0: K(152, 50, 'minor', 'couch', '1167114567116755', '4--2.0.. 0.2.4-2. 4--2.5-4 2.0.0--- 7--5.4-2 4.5.7-5. 7-9-b--- 9.7.5.4.'), // a lazy king's funk
  boss1: K(160, 52, 'major', 'snooze', '1415641515641455', '0-4-2-4- 5-4-2--- 4-2-1--- 0---4.5. 7-75.4.5 4.5.7-9- b-9-7-5- 4.4.5.7.'), // a lullaby, an alarm clock, then a party
  boss2: K(156, 48, 'major', 'knight', '1141154141564155', '0-.024-- 4-.420-- 4-.457-- 5-.431-- 7-.754-2 4.4.4-5. 7-.97-b- 9.7.5.4.'), // skipping royal trumpets
  boss3: K(168, 52, 'phrygian', 'metal', '1212117226271122', '0---1-0. 4---3-1. 4-5-4-1- 0.1.3.4. 7---8-7. 7.5.4.3. 9-8-7-5- 7.8.7.8.'), // heavy guitars and a crunch
  boss4: K(164, 45, 'harmonic', 'office', '1144115541417755', '0.2.4.3. 4.6.7... 4.3.2.1. 0...0... 7.9.7.6. 4.6.7.9. b-9-7-6- 7.6.4.2.'), // a ticking clock and a phone that will not stop
  boss5: K(172, 50, 'minor', 'shanty', '1176117567671175', '4.5.4.2. 0.2.4-4. 5.4.2.0. 1.2.0--- 7-7.9.7. 5-5.7.5. 4.5.7.9. b.9.7.6.'), // a squeezebox at sea
  boss6: K(150, 47, 'harmonic', 'stone', '1161145567451655', '0---0-1. 0---4-3. 4-3-1-0- 0------- 7---6-4. 5---4-2. 7-9-b--- 9-7-6---'), // war drums, an anvil and very low horns
  boss7: K(166, 53, 'minor', 'acid', '6711671167154475', '0..4..2. 0..5..4. 7..4..2. 1..2..0. 7.7..9.7 5.5..7.5 9-7-b-9- 7.5.4.2.'), // squelchy, wobbly and full of bubbles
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
// The boxing band: FM slap bass, short house chords, a brass lead and square-wave runs over crushed drum samples. No echo, and parts sit hard left or hard right.
const SLAP = [0, null, null, 0, 7, null, 0, null, null, 0, 7, null, 0, 0, 7, 6], STAB = { 2: -1, 5: 1, 8: -1, 11: 1, 14: -1 }, ARP = [0, 2, 4, 7, 4, 2, 7, 9];
// Drum samples, made once and then roughed up: held for several steps and rounded to a few levels, like an old console's sample channel
const HITS = {
  kick: [11000, .22, t => Math.sin(2 * Math.PI * (48 * t + 5.2 * (1 - Math.exp(-t * 34)))) * Math.exp(-t * 13) * 1.5 + (t < .004 ? .5 : 0)],
  snare: [8000, .2, (t, r) => r() * Math.exp(-t * 19) * 1.1 + Math.sin(2 * Math.PI * (185 * t + 1.4 * (1 - Math.exp(-t * 60)))) * Math.exp(-t * 26) * .9],
  clap: [9000, .2, (t, r) => r() * (t < .033 ? Math.exp(-(t % .011) * 260) : Math.exp(-(t - .033) * 24)) * 1.1],
  hat: [16000, .05, (t, r) => r() * Math.exp(-t * 95)], open: [16000, .16, (t, r) => r() * Math.exp(-t * 17)], crash: [13000, 1.1, (t, r) => r() * Math.exp(-t * 4.2)],
  tom: [9000, .22, t => Math.sin(2 * Math.PI * (92 * t + 2.2 * (1 - Math.exp(-t * 26)))) * Math.exp(-t * 12) * 1.4],
};
const crushed = new Map();
function hit(ctx, out, name, at, vol, cut = 0, rate = 1) {
  const key = name + ctx.sampleRate; let b = crushed.get(key);
  if (!b) { const [hz, secs, f] = HITS[name], n = Math.ceil(secs * ctx.sampleRate), hold = Math.max(1, Math.round(ctx.sampleRate / hz)), r = () => Math.random() * 2 - 1; b = ctx.createBuffer(1, n, ctx.sampleRate); const d = b.getChannelData(0); let v = 0; for (let i = 0; i < n; i++) { if (i % hold === 0) v = Math.round(Math.max(-1, Math.min(1, f(i / ctx.sampleRate, r))) * 40) / 40; d[i] = v; } crushed.set(key, b); }
  const s = ctx.createBufferSource(), g = ctx.createGain(); s.buffer = b; s.playbackRate.value = rate; g.gain.value = vol; let end = s; if (cut) { end = ctx.createBiquadFilter(); end.type = 'highpass'; end.frequency.value = cut; s.connect(end); } end.connect(g).connect(out); s.start(at);
}
// Where the band stands: middle, hard left and hard right, under a soft ceiling so the loud hits don't crackle
const desks = new WeakMap();
function desk(ctx, out, big, level = 1) {
  let d = desks.get(out); if (d) return d;
  const mid = ctx.createGain(), roof = ctx.createWaveShaper(); mid.gain.value = (big ? .72 : .46) * level; roof.curve = Float32Array.from({ length: 1025 }, (_, i) => Math.tanh((i / 512 - 1) * 1.7) * 1.02); mid.connect(roof).connect(out);
  const side = v => { const p = ctx.createStereoPanner(); p.pan.value = v; p.connect(mid); return p; }; d = { mid, left: side(-1), right: side(1) }; desks.set(out, d); return d;
}
// FM brass: the brightness swells in just after the note starts, and long notes begin to shake only once they have been held a moment
function brass(ctx, out, freq, at, len, vol, bend = 0) {
  const c = ctx.createOscillator(), m = ctx.createOscillator(), d = ctx.createGain(), g = ctx.createGain(); c.frequency.value = m.frequency.value = freq; c.detune.value = m.detune.value = bend;
  d.gain.setValueAtTime(freq * .6, at); d.gain.linearRampToValueAtTime(freq * 3.4, at + .035); d.gain.exponentialRampToValueAtTime(freq * 1.9, at + .16);
  g.gain.setValueAtTime(0, at); g.gain.linearRampToValueAtTime(vol, at + .012); g.gain.setValueAtTime(vol * .85, at + len * .8); g.gain.linearRampToValueAtTime(0, at + len);
  shake(ctx, [c, m], at, len); m.connect(d).connect(c.frequency); c.connect(g).connect(out); for (const o of [m, c]) { o.start(at); o.stop(at + len + .01); }
}
function shake(ctx, notes, at, len) {
  if (len < .4) return; const l = ctx.createOscillator(), w = ctx.createGain(); l.frequency.value = 6; w.gain.setValueAtTime(0, at); w.gain.setValueAtTime(0, at + .2); w.gain.linearRampToValueAtTime(38, at + .42); l.connect(w); for (const o of notes) w.connect(o.detune); l.start(at); l.stop(at + len);
}
// The dance band's extras: a wide lead from three saw waves a hair apart, and a piano that bounces against the beat
const PIANO = [1, 0, 0, 1, 0, 0, 1, 0, 0, 0, 1, 0, 1, 0, 0, 1];
function saws(ctx, [mid, left, right], f, at, len, vol) { for (const [o, d] of [[left, -13], [mid, 0], [right, 13]]) voice(ctx, o, 'sawtooth', f, at, len, vol).detune.value = d; }
function piano(ctx, out, f, at, len, vol) { fm(ctx, out, f, at, len, vol, 1, 2.2, .15); fm(ctx, out, f, at, len * .35, vol * .4, 7, 1.1, .05); }
function club(ctx, dry, t, n, at, len, big) {
  const { mid, left, right } = desk(ctx, dry, big), i = n % 16, b = Math.floor(n / 16) % 16, row = t.lead[b], c = row[i], chord = t.chords[b] - 1, root = chord > 3 ? chord - 7 : chord, busy = b >= 4, high = b >= 8 && b < 12, full = b >= 12, last = b % 4 === 3, end = b % 8 === 7;
  if (c !== '.' && c !== '-') { let hold = 1; while (row[i + hold] === '-') hold++; const s = parseInt(c, 16) - 1, long = len * hold * .96, f = hz(t, s, 1);
    if (t.rave) { if (big) { saws(ctx, [mid, left, right], f, at, long, .15); saws(ctx, [mid, left, right], f / 2, at, long, .07); } else { voice(ctx, mid, 'square', f, at, long, .17); voice(ctx, right, 'square', f, at + len * .75, long, .05); } if (high || full) voice(ctx, left, big ? 'sawtooth' : 'square', hz(t, s - 2, 1), at, long, .08); }
    else if (big) { brass(ctx, mid, f, at, long, .36); brass(ctx, mid, f, at, long, .16, 9); if (high || full) brass(ctx, right, hz(t, s - 2, 1), at, long, .2, -6); }
    else { shake(ctx, [voice(ctx, mid, 'square', f, at, long, .2), voice(ctx, mid, 'sawtooth', f, at, long, .1)], at, long); if (high || full) voice(ctx, right, 'square', hz(t, s - 2, 1), at, long, .08); } }
  const low = (t.slap || SLAP)[i]; if (low !== null) { const up = low === 7, f = hz(t, root + low, -1), l = len * (up ? .55 : .9); if (big) { fm(ctx, mid, f, at, l, .36, 1, up ? 7.5 : 5.4, .2); fm(ctx, mid, f, at, .045, .16, 3, 6, .2); voice(ctx, mid, 'sine', f, at, l, .07); } else { voice(ctx, mid, 'triangle', f, at, l, .34); voice(ctx, mid, 'square', f, at, l * .5, .11); } }
  // House chords, thrown from one side to the other
  if (t.rave) { if (PIANO[i]) for (const [k, x] of [0, 2, 4, 7].entries()) { const f = hz(t, root + x, 0), o = k % 2 ? right : left; if (big) piano(ctx, o, f, at, len * 1.6, .2); else voice(ctx, o, 'square', f, at + k * len * .2, len * .3, .13); } }
  else if (STAB[i] && !(end && i > 8)) for (const [k, x] of [0, 2, 4, 6].entries()) { const f = hz(t, root + x, big ? 0 : 1), o = STAB[i] < 0 ? left : right; if (big) { fm(ctx, o, f, at, len * .75, .24, 1, 3.4, .25, k * 6 - 9); fm(ctx, o, f, at, len * .6, .12, 2, 2.6, .2, 9 - k * 6); } else voice(ctx, o, 'square', f, at + k * len * .2, len * .3, .15); }
  // Square-wave runs, one note left and the next right
  if (busy) voice(ctx, i % 2 ? right : left, 'square', hz(t, root + ARP[n % 8], high || full ? 2 : 1), at, len * .7, high || full ? .12 : .085);
  if (i % 4 === 0) hit(ctx, mid, 'kick', at, big ? .95 : .8);
  if (i === 4 || i === 12) { hit(ctx, mid, 'snare', at, .66); hit(ctx, left, 'clap', at, .55, 700); hit(ctx, right, 'clap', at + .007, .55, 700); }
  if (b % 2 && (i === 7 || i === 9)) hit(ctx, mid, 'snare', at, .2, 0, 1.15);
  if (t.rave && end && i >= 8) hit(ctx, mid, 'snare', at, .2 + (i - 8) * .06, 0, 1 + (i - 8) * .04); // a roll that builds back into the tune
  if (i % 4 === 2) hit(ctx, right, 'open', at, .75, 5000); else hit(ctx, left, 'hat', at, i % 2 ? .32 : .5, 5500);
  if (last && i >= 13 && !end) hit(ctx, mid, 'snare', at, .3 + (i - 13) * .1);
  if (end && !t.rave && i >= 10) hit(ctx, [left, mid, right][i % 3], 'tom', at, .75, 0, [1.9, 1.9, 1.5, 1.5, 1.15, .95][i - 10]);
  if (i === 0 && b % 8 === 0) { hit(ctx, left, 'crash', at, .4, 3500); hit(ctx, right, 'crash', at + .01, .4, 3500); }
}
// The bosses' bands. Each beat pattern has sixteen steps to a bar: x is loud, o is soft. The bass counts steps up the scale from the chord. From the ninth bar on the drums can change (then).
const FLOOR = 'x...x...x...x...', TWOFOUR = '....x.......x...', OFF = '..x...x...x...x.';
const BANDS = {
  couch: { lead: 'horn', low: 'slap', bass: '0.....0.7.5.4.2.', chop: '..x..x....x..x..', keys: 'organ', kick: 'x.....x...x.....', snare: '........x.....o.', hat: 'x.o.x.o.x.xox.o.', then: { kick: 'x..x..x.x..x..x.', snare: '....x..o.o..x..o' }, loud: 1.25, level: .72 },
  snooze: { lead: 'saws', low: 'slap', bass: '..0...0...0..07.', chop: 'x..x..x...x.x..x', keys: 'piano', kick: FLOOR, snare: TWOFOUR, hat: 'o.o.o.o.o.o.o.o.', open: OFF, loud: 2, level: .8 },
  knight: { swing: .66, lead: 'trumpet', low: 'tuba', bass: '0...4...0...4...', chop: OFF, keys: 'reeds', kick: 'x.......x.......', snare: 'o.ooo.x.o.ooo.xx', hat: '', then: { kick: FLOOR }, loud: 1.6, level: .78 },
  metal: { lead: 'guitar', low: 'chug', bass: '0.0.000.0.0.0010', kick: 'x.xxx.x.x.xxx.x.', snare: TWOFOUR, hat: '', open: FLOOR, then: { kick: 'xxxxx.xxxxxxx.xx' }, loud: 1.45, level: .47 },
  office: { lead: 'pluck', low: 'tuba', bass: '0...2...4...6...', chop: '......x.......x.', keys: 'strings', kick: 'x.....x.x.....x.', snare: TWOFOUR, hat: 'x.oox.x.oox.x.oo', then: { kick: FLOOR, bass: '0.0.2.2.4.4.6.7.' }, loud: 2, level: .82 },
  shanty: { lead: 'squeeze', low: 'tuba', bass: '0...4...0...4...', chop: OFF, keys: 'squeeze', kick: FLOOR, snare: TWOFOUR, hat: 'x.oox.oox.oox.oo', loud: 2.5, level: .82 },
  stone: { lead: 'giant', low: 'sub', bass: '0.......0..0....', chop: 'x...............', keys: 'choir', kick: 'x.......x..x....', snare: '........x.......', hat: '', tom: 'x...x.x.x...x.xx', then: { kick: 'x...x...x..xx...', snare: '....x.......x...' }, loud: 1.2, level: .5 },
  acid: { lead: 'wobble', low: 'squelch', bass: '0.07.0500.0734.0', kick: FLOOR, snare: TWOFOUR, hat: 'o.o.o.o.o.o.o.o.', open: OFF, loud: 1.3, level: .74 },
};
export const BAND_NAMES = Object.keys(BANDS);
// A guitar amp: whatever goes in comes out fuzzy, with the fizz taken off the top
const amps = new WeakMap();
function amp(ctx, to) { let a = amps.get(to); if (a) return a; a = ctx.createWaveShaper(); a.curve = Float32Array.from({ length: 1025 }, (_, i) => Math.tanh((i / 512 - 1) * 9) * .5); const f = ctx.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = 3400; a.connect(f).connect(to); amps.set(to, a); return a; }
// A note through a filter that opens and shuts: from, peak and end are how bright it is along the way
function filtered(ctx, to, type, freq, at, len, vol, [from, peak, end], q = 1) { const f = ctx.createBiquadFilter(); f.type = 'lowpass'; f.Q.value = q; f.frequency.setValueAtTime(from, at); f.frequency.exponentialRampToValueAtTime(peak, at + Math.min(.05, len * .3)); f.frequency.exponentialRampToValueAtTime(end, at + len); f.connect(to); return voice(ctx, f, type, freq, at, len, vol); }
const bell = (ctx, to, f, at, len, vol, big) => { if (big) fm(ctx, to, f, at, len, vol, 3.5, 1.3, .06); else { voice(ctx, to, 'triangle', f, at, len, vol * 1.5); voice(ctx, to, 'square', f * 2, at, len * .25, vol * .3); } };
const LEADS = {
  horn: (c, o, f, at, l, big) => { if (big) { brass(c, o.mid, f, at, l, .34); brass(c, o.right, f / 2, at, l, .16, 8); } else shake(c, [voice(c, o.mid, 'square', f, at, l, .26)], at, l); },
  saws: (c, o, f, at, l, big) => { if (big) saws(c, [o.mid, o.left, o.right], f, at, l, .15); else { voice(c, o.mid, 'square', f, at, l, .22); voice(c, o.right, 'square', f, at + .08, l, .06); } },
  trumpet: (c, o, f, at, l, big) => { if (big) { brass(c, o.left, f, at, l, .32); brass(c, o.right, f * 2 ** (l > .3 ? 7 / 12 : 0), at, l, .13, 5); fm(c, o.mid, f, at, l, .16, 1, 3.2, .7); } else { voice(c, o.mid, 'square', f, at, l, .2); voice(c, o.left, 'square', f * 2, at, l * .5, .06); } },
  guitar: (c, o, f, at, l, big) => { if (big) { const a = amp(c, o.mid), n = [voice(c, a, 'sawtooth', f, at, l, .3), voice(c, a, 'sawtooth', f, at, l, .2)]; n[1].detune.value = 11; n.forEach(x => { x.frequency.setValueAtTime(f * .94, at); x.frequency.linearRampToValueAtTime(f, at + .05); }); shake(c, n, at, l); } else { const n = voice(c, o.mid, 'sawtooth', f * .94, at, l, .26); n.frequency.linearRampToValueAtTime(f, at + .05); shake(c, [n], at, l); } },
  pluck: (c, o, f, at, l, big) => { const s = Math.min(l, .17); if (big) { filtered(c, o.left, 'sawtooth', f, at, s, .42, [900, 3600, 400]); filtered(c, o.right, 'sawtooth', f * 2, at, s, .2, [900, 4200, 500]); fm(c, o.mid, f, at, s, .2, 2, 1.8, .1); } else { voice(c, o.mid, 'square', f, at, s, .24); voice(c, o.right, 'triangle', f * 2, at, s, .14); } },
  squeeze: (c, o, f, at, l, big) => { for (const [to, d] of [[o.left, -16], [o.mid, 0], [o.right, 16]]) (big ? filtered(c, to, 'square', f, at, l, .16, [900, 2400, 1900]) : voice(c, to, 'square', f, at, l, .1)).detune.value = d; if (big) voice(c, o.mid, 'sawtooth', f / 2, at, l, .06); },
  giant: (c, o, f, at, l, big) => { if (big) { for (const [to, d] of [[o.left, -9], [o.right, 9]]) brass(c, to, f / 2, at, l, .36, d); brass(c, o.mid, f, at, l, .2); } else { shake(c, [voice(c, o.mid, 'sawtooth', f / 2, at, l, .24)], at, l); voice(c, o.mid, 'square', f / 2, at, l, .1); } },
  wobble: (c, o, f, at, l, big, was) => { const n = big ? filtered(c, o.mid, 'sawtooth', was, at, l, .4, [500, 2600, 700], 9) : voice(c, o.mid, 'square', was, at, l, .22); n.frequency.exponentialRampToValueAtTime(f, at + .06); const w = c.createOscillator(), g = c.createGain(); w.frequency.value = 9; g.gain.value = 55; w.connect(g).connect(n.detune); w.start(at); w.stop(at + l); },
};
const LOWS = {
  slap: (c, o, f, at, l, big, up) => { if (big) { fm(c, o.mid, f, at, l, .38, 1, up ? 7.5 : 5, .2); voice(c, o.mid, 'sine', f, at, l, .1); } else { voice(c, o.mid, 'triangle', f, at, l, .38); voice(c, o.mid, 'square', f, at, l * .4, .1); } },
  tuba: (c, o, f, at, l, big) => { if (big) { fm(c, o.mid, f, at, l * .85, .42, 1, 1.9, .5); voice(c, o.mid, 'sine', f, at, l, .16); } else voice(c, o.mid, 'triangle', f, at, l * .8, .46); },
  chug: (c, o, f, at, l, big) => { const s = l * .8; for (const [to, d] of [[o.left, -8], [o.right, 8]]) for (const k of [1, 1.498]) { if (big) voice(c, amp(c, to), 'sawtooth', f * k, at, s, .14).detune.value = d; else if (k === 1 || d > 0) voice(c, to, 'sawtooth', f * k, at, s, .15); } voice(c, o.mid, 'triangle', f, at, s, .3); },
  sub: (c, o, f, at, l, big) => { voice(c, o.mid, big ? 'sine' : 'triangle', f, at, l * 1.7, .34); if (big) voice(c, amp(c, o.mid), 'sawtooth', f * 2, at, l * 1.5, .16); },
  squelch: (c, o, f, at, l, big, up, n) => { const wet = 700 + 1500 * (.5 + .5 * Math.sin(n / 21)); if (big) filtered(c, o.mid, 'sawtooth', f * 2, at, l, .5, [240, wet, 200], 13); else { const v = voice(c, o.mid, 'square', f * 4, at, l, .16); v.frequency.exponentialRampToValueAtTime(f * 2, at + l * .5); } voice(c, o.mid, 'triangle', f, at, l, .26); },
};
const KEYS = {
  organ: (c, to, f, at, l, big) => { for (const [k, v] of [[1, .1], [2, .06], [3, .035]]) voice(c, to, big ? 'sine' : 'square', f * k, at, l * 1.1, big ? v * 1.5 : v * .5); },
  piano: (c, to, f, at, l, big) => (big ? piano(c, to, f, at, l * 1.8, .17) : voice(c, to, 'square', f, at, l * .5, .06)),
  reeds: (c, to, f, at, l, big) => (big ? fm(c, to, f * 2, at, l * .8, .12, 2, .9, .5) : voice(c, to, 'square', f * 2, at, l * .6, .045)),
  strings: (c, to, f, at, l, big) => (big ? filtered(c, to, 'sawtooth', f * 2, at, l * 1.4, .14, [700, 3200, 900]) : voice(c, to, 'sawtooth', f * 2, at, l, .05)),
  squeeze: (c, to, f, at, l, big) => (big ? filtered(c, to, 'square', f * 2, at, l * .7, .1, [900, 2200, 1500]) : voice(c, to, 'square', f * 2, at, l * .6, .045)),
  choir: (c, to, f, at, l, big) => { const long = l * 13; if (big) fm(c, to, f, at, long, .11, 1, .8, .8); else voice(c, to, 'triangle', f, at, long, .09); },
};
const tick = (c, to, at, high) => { voice(c, to, 'square', high ? 2300 : 1650, at, .014, .3); noise(c, to, at, .012, .3, 'highpass', 5000); };
const ring = (c, to, at, secs, a, b, vol) => { const n = Math.round(secs / .045); for (let k = 0; k < n; k++) voice(c, to, 'square', k % 2 ? a : b, at + k * .045, .04, vol); };
const slide = (c, to, type, a, b, at, len, vol) => voice(c, to, type, a, at, len, vol).frequency.exponentialRampToValueAtTime(b, at + len);
// The sound only that boss's music makes. i is the half beat in the bar and b the bar
const SIGNS = {
  couch: (c, o, b, i, at, len) => { if (b % 4 === 3 && i === 6) { noise(c, o.right, at, .09, .3, 'bandpass', 2600); noise(c, o.left, at + .11, .06, .3, 'bandpass', 1400); } }, // changing the channel
  snooze: (c, o, b, i, at, len) => { if (b < 3 && i % 2 === 0) tick(c, i % 4 ? o.left : o.right, at, i % 4 === 0); if (b < 3 && i === 0) { noise(c, o.mid, at + len, len * 3, .2, 'lowpass', 240); slide(c, o.mid, 'triangle', 95, 60, at + len, len * 2.6, .14); } if (b === 3 && (i === 0 || i === 4)) { ring(c, o.left, at, len * 2.6, 1568, 1976, .1); ring(c, o.right, at, len * 2.6, 1568, 1976, .1); } }, // tick, tock, snore... BRRRING
  knight: (c, o, b, i, at, len) => { for (const [k, p] of [[0, 900], [.66, 1250]]) if (i % 2 === 0 || k) voice(c, k ? o.left : o.right, 'triangle', p, at + len * k, .035, .26).frequency.exponentialRampToValueAtTime(p * .7, at + len * k + .035); }, // hooves
  metal: (c, o, b, i, at) => { if (b % 4 === 3 && (i === 5 || i === 7)) for (const k of [0, .03, .055]) noise(c, k === .03 ? o.left : o.right, at + k, .05, .5, 'bandpass', 900 + k * 14000); }, // crunch, crunch
  office: (c, o, b, i, at, len) => { if (i % 2 === 0) tick(c, i % 4 ? o.left : o.right, at, i % 4 === 0); if (b % 8 === 3 && (i === 0 || i === 4)) ring(c, o.right, at, len * 2.4, 1319, 1661, .13); if (b % 8 === 7 && i === 7) bell(c, o.left, 2637, at, .5, .2, true); }, // the clock, the phone and the typewriter's bell
  shanty: (c, o, b, i, at, len) => { if (b % 8 === 0 && i < 2) bell(c, o.right, 1175, at, 1.1, .24, true); if (b % 8 === 5 && (i === 2 || i === 4)) slide(c, o.left, 'square', 1500, 950, at, .16, .07); }, // the ship's bell and a gull
  stone: (c, o, b, i, at) => { if (i % 4 === 2) { fm(c, i === 2 ? o.left : o.right, 830, at, .3, .16, 1.41, 2.6, .1); fm(c, o.mid, 1240, at, .12, .08, 1.73, 2, .1); } if (b % 4 === 0 && i === 0) noise(c, o.mid, at, 1.2, .3, 'lowpass', 160); }, // hammer on anvil, and the ground shaking
  acid: (c, o, b, i, at, len) => { const r = (b * 37 + i * 53) % 16; if (r < 5) slide(c, r % 2 ? o.left : o.right, 'sine', 260 + r * 90, 800 + r * 190, at + len * (r % 3) / 3, .07, .24); }, // bubbles
};
function band(ctx, dry, wetIn, t, n, at, len, big) {
  const g = BANDS[t.band], o = desk(ctx, dry, big, g.level), i = n % 8, b = Math.floor(n / 8) % 16, row = t.lead[b], c = row[i], chord = t.chords[b] - 1, root = chord > 3 ? chord - 7 : chord, late = b >= 8, now = late ? { ...g, ...g.then } : g, lull = t.band === 'snooze' && b < 4, end = b % 8 === 7;
  if (c !== '.' && c !== '-') { let hold = 1; while (row[i + hold] === '-') hold++; const s = root + parseInt(c, 16), long = len * hold * .94, up = t.key < 54 ? 1 : 0, f = hz(t, s, up);
    if (lull) { if (big) bell(ctx, wetIn, f * 2, at, long * 1.4, .2, true); bell(ctx, o.mid, f * 2, at, long * 1.4, .24, big); }
    else { const front = (o.front ||= Object.fromEntries(['mid', 'left', 'right'].map(k => { const v = ctx.createGain(); v.gain.value = g.loud; v.connect(o[k]); return [k, v]; }))); let was = f; // the melody stands in front of the band
       if (g.lead === 'wobble') { let k = i - 1; while (k >= 0 && /[.-]/.test(row[k])) k--; if (k >= 0) was = hz(t, root + parseInt(row[k], 16), up); } LEADS[g.lead](ctx, front, f, at, long, big, was); if (late && g.lead !== 'giant') voice(ctx, o.left, big ? 'sawtooth' : 'square', hz(t, s - 2, up), at, long, big ? .07 : .06); } }
  for (const k of [0, 1]) { const j = i * 2 + k, when = at + len * (k ? g.swing || .5 : 0), sub = len * (g.swing ? k ? 1 - g.swing : g.swing : .5), x = now.bass[j];
    if (x !== '.' && !lull) { let gap = 1; while (j + gap < 16 && now.bass[j + gap] === '.' && gap < 4) gap++; LOWS[g.low](ctx, o, hz(t, root + parseInt(x, 16), t.key > 52 ? -2 : -1), when, Math.max(.06, sub * gap * .85), big, x === '7', n); }
    if (lull) { if (b === 3 && i >= 4) hit(ctx, o.mid, 'snare', when, .15 + (j - 8) * .05, 0, 1 + (j - 8) * .04); continue; }
    if (g.chop?.[j] === 'x') [0, 2, 4].forEach((y, z) => KEYS[g.keys](ctx, z % 2 ? o.right : o.left, hz(t, root + y, t.key > 54 ? 0 : 1) / (g.keys === 'choir' || g.keys === 'organ' ? 1 : 2), when, sub, big));
    const loud = p => (p?.[j] === 'x' ? 1 : p?.[j] === 'o' ? .4 : 0), fill = end && j >= 10; let v;
    if ((v = loud(now.kick))) hit(ctx, o.mid, 'kick', when, v * (big ? .92 : .78)); if ((v = loud(now.snare)) && !fill) { hit(ctx, o.mid, 'snare', when, v * .64); if (v === 1) { hit(ctx, o.left, 'clap', when, .45, 700); hit(ctx, o.right, 'clap', when + .007, .45, 700); } }
    if ((v = loud(now.hat))) hit(ctx, o.left, 'hat', when, v * .6, 5500); if ((v = loud(now.open))) hit(ctx, o.right, 'open', when, v * .6, 5000); if ((v = loud(now.tom))) hit(ctx, j % 4 ? o.left : o.right, 'tom', when, v * .85, 0, j % 8 ? .85 : .62);
    if (fill) hit(ctx, [o.left, o.mid, o.right][j % 3], g.tom ? 'tom' : 'snare', when, .35 + (j - 10) * .06, 0, g.tom ? .7 : 1); }
  if (i === 0 && b % 8 === (t.band === 'snooze' ? 4 : 0)) { hit(ctx, o.left, 'crash', at, .4, 3500); hit(ctx, o.right, 'crash', at + .01, .4, 3500); }
  SIGNS[t.band](ctx, o, b, i, at, len);
}
// One half beat of a tune. n counts up for ever and the tune loops. style is 8 or 16, and echo is where 16-bit voices go to be repeated.
export function step(ctx, out, t, n, at, len, style = 8, echo = out) {
  if (t.band) return band(ctx, out, echo, t, n, at, len, style === 16);
  if (t.club) return club(ctx, out, t, n, at, len, style === 16);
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

// The victory fanfare, slower after a boss fight and quicker after the other games: horns run up to a high note, march down, and climb again to a big last chord. Plays once.
// Each line is [beat, length in beats, step up the C major scale].
const T3 = 1 / 3, WIN = [[0, T3, -3], [T3, T3, 0], [2 * T3, T3, 2], [1, 1.5, 4], [2.5, .5, 2], [3, 1, 5], [4, .5, 4], [4.5, .5, 3], [5, .5, 2], [5.5, .5, 4], [6, T3, 3], [6 + T3, T3, 5], [6 + 2 * T3, T3, 6], [7, 3.2, 7]];
const UNDER = [[1, 2, 0], [3, 2, 3], [5, 1, 0], [6, 1, 4], [7, 3.2, 0]], ROLL = [0, T3, 2 * T3, 1, 2, 2.5, 3, 4, 4.5, 5, 5.5, 6, 6 + T3, 6 + 2 * T3, 7];
export function fanfare(ctx, style = 8, beat = .43) {
  if (!ctx) return { stop() {}, on() {} };
  const out = ctx.createGain(), big = style === 16, start = ctx.currentTime + .06; out.gain.value = musicOn() ? .85 : 0; out.connect(ctx.destination); playFanfare(ctx, stand(ctx, out, style)[0], big, start, beat);
  const fade = v => out.gain.setTargetAtTime(v, ctx.currentTime, .06); return { on: v => fade(v ? .85 : 0), stop: () => { fade(0); setTimeout(() => out.disconnect(), 600); } };
}
export function playFanfare(ctx, out, big, start, beat) {
  const { mid, left, right } = desk(ctx, out, big), k = { key: 60, scale: 'major' }, horn = (o, s, at, len, vol, bend = 0) => big ? brass(ctx, o, hz(k, s, 0), at, len, vol, bend) : shake(ctx, [voice(ctx, o, 'square', hz(k, s, 0), at, len, vol * .62)], at, len);
  for (const [b, l, s] of WIN) { const at = start + b * beat, len = l * beat * .94; horn(mid, s, at, len, .34); if (big) horn(mid, s, at, len, .16, 8); horn(left, s - 2, at, len, .2, -5); if (b >= 1) horn(right, s - 4, at, len, .18, 5); }
  for (const [b, l, s] of UNDER) { const at = start + b * beat, len = l * beat * .9; for (const o of [-2, -1]) { if (big) fm(ctx, mid, hz(k, s, o), at, len, .2, 1, 2.6, .3); else if (o === -2) voice(ctx, mid, 'triangle', hz(k, s, -1), at, len, .4); } hit(ctx, mid, 'tom', at, .7, 0, .8); }
  for (const b of ROLL) hit(ctx, mid, 'snare', start + b * beat, b % 1 ? .24 : .42);
  for (const b of [1, 7]) { hit(ctx, left, 'crash', start + b * beat, .5, 3000); hit(ctx, right, 'crash', start + b * beat + .01, .5, 3000); hit(ctx, mid, 'kick', start + b * beat, .8); }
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
export function thump(ctx, kind = 'hit', loud = 1) {
  if (!ctx) return; const at = ctx.currentTime, air = (type, from, to, len, vol) => {
    const b = ctx.createBuffer(1, Math.ceil(ctx.sampleRate * len), ctx.sampleRate), d = b.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    const s = ctx.createBufferSource(), f = ctx.createBiquadFilter(), g = ctx.createGain(); s.buffer = b; f.type = type; f.frequency.setValueAtTime(from, at); f.frequency.exponentialRampToValueAtTime(to, at + len); g.gain.setValueAtTime(vol, at); g.gain.exponentialRampToValueAtTime(.001, at + len); s.connect(f).connect(g).connect(ctx.destination); s.start(at); };
  if (kind === 'duck') return air('bandpass', 500, 1800, .22, .35 * loud);
  const big = kind === 'big', o = ctx.createOscillator(), g = ctx.createGain(); o.type = 'sine'; o.frequency.setValueAtTime(big ? 170 : 210, at); o.frequency.exponentialRampToValueAtTime(big ? 38 : 52, at + .16); g.gain.setValueAtTime(big ? .75 : .55, at); g.gain.exponentialRampToValueAtTime(.001, at + (big ? .3 : .2)); o.connect(g).connect(ctx.destination); o.start(at); o.stop(at + .32);
  air('lowpass', 2600, 300, big ? .13 : .09, big ? .6 : .45);
  if (big) [2093, 2489, 1976].forEach((f, i) => voice(ctx, ctx.destination, 'square', f, at + .06 + i * .05, .03, .018));
}

// The fireball. charge: a growl that climbs and shakes faster until it lets go. fly: the launch, then a roar that swells as it closes in. blast: the hit, a long boom with rubble in it.
// Returns { stop }, for when someone skips. 8-bit gets square waves and a rougher noise.
export function beam(ctx, kind, secs, style = 8) {
  if (!ctx) return { stop() {} };
  const at = ctx.currentTime + .01, big = style !== 8, out = ctx.createGain(), roof = ctx.createWaveShaper(); roof.curve = Float32Array.from({ length: 1025 }, (_, i) => Math.tanh((i / 512 - 1) * 1.6) * { charge: .52, fly: big ? .66 : .48, blast: .78 }[kind]); out.connect(roof).connect(ctx.destination);
  const glide = (p, l) => l.forEach(([t, v], i) => (i ? p.exponentialRampToValueAtTime(Math.max(.0001, v), at + t) : p.setValueAtTime(Math.max(.0001, v), at + t)));
  const tone = (type, pitch, vol, to = out, bend = 0) => { const o = ctx.createOscillator(), g = ctx.createGain(), end = vol.at(-1)[0]; o.type = type; o.detune.value = bend; glide(o.frequency, pitch); glide(g.gain, vol); o.connect(g).connect(to); o.start(at + vol[0][0]); o.stop(at + end + .02); return g; };
  const air = (type, cut, vol, q = .8) => { const from = vol[0][0], len = vol.at(-1)[0] - from, n = Math.ceil(ctx.sampleRate * len), b = ctx.createBuffer(1, n, ctx.sampleRate), d = b.getChannelData(0), hold = big ? 1 : 5; let v = 0; for (let i = 0; i < n; i++) { if (i % hold === 0) v = Math.random() * 2 - 1; d[i] = v; }
    const s = ctx.createBufferSource(), f = ctx.createBiquadFilter(), g = ctx.createGain(); s.buffer = b; f.type = type; f.Q.value = q; glide(f.frequency, cut); glide(g.gain, vol); s.connect(f).connect(g).connect(out); s.start(at + from); };
  const pulse = (rates, deep) => { const g = ctx.createGain(), l = ctx.createOscillator(), w = ctx.createGain(); g.gain.value = 1 - deep; w.gain.value = deep; glide(l.frequency, rates); l.connect(w).connect(g.gain); g.connect(out); l.start(at); l.stop(at + rates.at(-1)[0] + .05); return g; };
  const wave = big ? 'sawtooth' : 'square', T = secs;
  if (kind === 'charge') {
    const p = pulse([[0, 6], [T, 26]], .35), rise = [[0, .01], [.15, .07], [T * .92, .26], [T, .0001]];
    for (const d of big ? [-11, 0, 11] : [0]) tone(wave, [[0, 55], [T, 330]], rise.map(([t, v]) => [t, v * (big ? .7 : .8)]), p, d);
    tone('sine', [[0, 48], [T, 110]], [[0, .02], [.3, .3], [T * .92, .42], [T, .0001]], p); tone(big ? 'triangle' : 'square', [[0, 330], [T, 1980]], [[0, .001], [T * .5, .03], [T * .92, big ? .13 : .05], [T, .0001]], p);
    air('bandpass', [[0, 300], [T, 4200]], [[0, .005], [T * .5, .09], [T * .92, .3], [T, .0001]], 1.4);
  } else if (kind === 'fly') {
    tone(wave, [[0, 1100], [.5, 110]], [[0, .4], [.5, .0001]]); air('bandpass', [[0, 4500], [.55, 350]], [[0, .8], [.55, .0001]], .9);
    const p = pulse([[0, 14], [T, 32]], .3); for (const d of [-14, 14]) tone(wave, [[0, 82], [T * .85, 92], [T, 190]], [[0, .02], [.3, .1], [T * .8, .12], [T, .3]], p, d); air('lowpass', [[0, 500], [T * .8, 900], [T, 5000]], [[0, .02], [.3, .3], [T * .8, .4], [T, .85]]);
  } else {
    tone('sine', [[0, 150], [.25, 52], [T, 27]], [[0, 1.1], [.5, .8], [1.3, .3], [T, .0001]]); tone(big ? 'triangle' : 'square', [[0, 240], [.4, 40]], [[0, big ? .7 : .4], [.4, .0001]]);
    air('lowpass', [[0, 9000], [.3, 2400], [T, 110]], [[0, 1.2], [.35, .7], [T, .0001]]); air('highpass', [[0, 2500], [.18, 5000]], [[0, .5], [.18, .0001]]);
    for (let i = 0; i < 9; i++) { const t = .3 + i * T * .075 + Math.random() * .05; air('bandpass', [[0, 300 + Math.random() * 900], [T, 200]], [[t, .55 * (1 - i / 11)], [t + .07 + Math.random() * .06, .0001]], 1.2); } // rubble coming down
  }
  return { stop: () => { out.gain.cancelScheduledValues(ctx.currentTime); out.gain.setTargetAtTime(0, ctx.currentTime, .03); setTimeout(() => out.disconnect(), 300); } };
}
