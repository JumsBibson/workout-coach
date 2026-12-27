// The power-up before a team attack: two close-up faces on a banner, with speed lines, drawn on a small canvas so they stay pixel art.
import { SKINS, HAIRS } from './sprites.js';
import { BOSSES, INK as PAINT } from './loot.js';

const rgb = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16)), mix = (a, b, t) => rgb(a).map((v, i) => Math.round(v + (rgb(b)[i] - v) * t)), css = c => `rgb(${c})`;
const INK = '#0e1626';
// Fills a shape without soft edges
const fill = (x, pts, col) => {
  const ys = pts.map(p => p[1]), h = x.canvas.height; x.fillStyle = col;
  for (let y = Math.max(0, Math.floor(Math.min(...ys))); y <= Math.min(h - 1, Math.ceil(Math.max(...ys))); y++) {
    const hit = [], m = y + .5; for (let i = 0; i < pts.length; i++) { const [a, b] = pts[i], [c, d] = pts[(i + 1) % pts.length]; if ((b <= m) !== (d <= m)) hit.push(a + (m - b) / (d - b) * (c - a)); }
    hit.sort((a, b) => a - b); for (let i = 0; i + 1 < hit.length; i += 2) { const a = Math.round(hit[i]), b = Math.round(hit[i + 1]); if (b > a) x.fillRect(a, y, b - a, 1); }
  }
};
// Small pictures for the parts of the face. K ink, n slate, d dark skin, W white, g grey, w pale skin, i and I the eye, r and R the mouth, b brow
const EYES = {
  open: [[16, 20, ['KKK......', 'KKKKKK...', '.KnnKKKKK', '.KWWIKIKK', '..WwIIiK.', '...nnnn..']], [29, 20, ['....KK', '..KKKK', 'KKKKnK', 'KWIKIK', '.wIIi.']]],
  her: [[15, 19, ['KKKK......', '.KKKKKK...', 'KKKnnKKKKK', '..KWWIKIKK', 'K.WWWIKIK.', '..wWWIiiK.', '....nnnn..']], [29, 19, ['....KKK', '..KKKK.', 'KKKKnKK', 'KWIKIK.', 'KWIKiKK', '.wIii..']]],
  wide: [[14, 17, ['..KKKKKK..', '.KWWWWWWK.', 'KWWWWWWWWK', 'KWWWWWWWWK', 'KWWWWKKWWK', 'KWWWWKKWWK', '.KWWWWWWK.', '..KKKKKK..', '...nnnn...']], [28, 17, ['..KKKK..', '.KWWWWK.', 'KWWWWWWK', 'KWWWWWWK', 'KWWKKWWK', 'KWWKKWWK', '.KWWWWK.', '..KKKK..', '...nn...']]],
  shut: [[16, 23, ['KK......', '.KKK....', '..KKKKKK', '....nnn.']], [29, 23, ['.....K', '..KKKK', 'KKKK..']]],
  herShut: [[15, 23, ['KKK......', '..KKK....', 'K.KKKKKKK', '.K...nnn.']], [29, 23, ['.....KK', '..KKKK.', 'KKKK.K.']]],
};
const BROW = [[15, 15, ['bbb.......', 'Kbbbbb....', '.KKbbbbbb.', '....KKbbbK', '.......KK.']], [29, 15, ['....bbb', '..bbbbK', 'bbbbKK.', 'KbKK...', '.K.....']]], UP = [[14, 11, ['......bbb', '...bbbbbb', '.bbbbbb..', 'bbbb.....', 'bb.......']], [29, 11, ['bbb....', 'bbbbb..', '..bbbbb', '....bbb', '.....bb']]], THIN = [[15, 16, ['bb.......', '.bbbb....', '...bbbbb.', '......bbb']], [29, 16, ['....bb', '..bbb.', 'bbbb..', 'bb....']]];
const MOUTH = [[27, 34, ['nKKKn']], [25, 33, ['..KKKKK..', '.KWWgWWK.', 'n.KKKKK.n']], [25, 32, ['..KKKKK..', '.KWWWWWK.', '.KrrrrrK.', 'KrrrrrrrK', 'KrRRRRRrK', '.KKKKKKK.']], [26, 33, ['..KKK..', '.KrrrK.', 'KrrrrrK', 'KrrrrrK', 'KrRRRrK', '.KRRRK.', '..KKK..']], [23, 32, ['..KKKKKKK..', '.KWWgWWgWK.', 'KWWWgWWgWWK', 'KrrrrrrrrrK', 'KrrrrrrrrrK', 'KrrRRRRRrrK', 'KrRRRwRRRrK', 'KrRRRRRRRrK', '.KRRRRRRRK.', '.KWgWWgWWK.', '..KKKKKKK..']]];
// Hair is made of locks, each one: root, bend, tip, width. top: the fringe and crown; back: behind the head
const FRINGE = [[25, 4, 14, 8, 8, 20, 7], [25, 5, 16, 10, 12, 25, 7], [26, 4, 20, 9, 17, 19, 6], [27, 4, 24, 10, 22, 20, 6], [28, 4, 28, 10, 27, 18, 6], [28, 4, 34, 8, 33, 18, 6], [28, 4, 38, 9, 37, 20, 5]];
const CUTS = {
  short: { top: FRINGE, back: [[20, 5, 9, 9, 9, 27, 9]] },
  spiky: { top: [[24, 8, 12, 6, 2, 11, 8], [24, 8, 14, 1, 8, -5, 8], [25, 8, 22, 0, 21, -9, 8], [27, 8, 32, 0, 35, -7, 8], [28, 8, 38, 4, 44, 1, 7], [25, 6, 16, 12, 11, 24, 8], [26, 5, 21, 11, 18, 21, 6], [28, 5, 27, 11, 26, 21, 6], [29, 5, 35, 10, 35, 20, 6]], back: [[20, 8, 8, 14, 2, 21, 9], [18, 12, 9, 20, 6, 28, 8]] },
  part: { top: [[20, 4, 12, 9, 9, 24, 8], [20, 4, 14, 10, 13, 22, 6], [20, 4, 30, 5, 37, 17, 9], [20, 5, 28, 10, 33, 18, 7], [20, 5, 24, 11, 28, 17, 5]], back: [[20, 5, 9, 9, 9, 27, 9]] },
  quiff: { top: [[14, 14, 10, 18, 10, 25, 6], [16, 13, 17, 2, 28, -4, 10], [20, 13, 24, 2, 36, -2, 10], [25, 13, 32, 5, 40, 4, 9], [30, 13, 35, 11, 37, 17, 5]], back: [[20, 6, 9, 10, 9, 26, 9]] },
  buzz: { cap: true, top: [], back: [] },
  hawk: { cap: true, top: [[22, 14, 12, 4, 10, -7, 8], [24, 14, 20, 0, 21, -11, 9], [27, 14, 30, 0, 34, -8, 9], [28, 13, 33, 9, 38, 5, 6]], back: [] },
  curly: { top: [[22, 6, 8, 4, 6, 12, 9], [20, 10, 7, 14, 8, 21, 9], [24, 6, 16, -2, 14, 5, 9], [26, 6, 28, -3, 30, 3, 9], [28, 6, 40, 1, 39, 9, 8], [30, 8, 41, 13, 36, 18, 7], [24, 8, 15, 14, 17, 20, 7], [26, 8, 22, 15, 24, 18, 6], [28, 8, 28, 15, 31, 17, 6], [15, 16, 7, 22, 12, 27, 7]], back: [[18, 8, 5, 14, 9, 30, 9]] },
  afro: { top: [[24, 8, 6, 0, 1, 10, 13], [22, 12, 1, 12, 2, 23, 13], [24, 6, 14, -7, 10, -2, 13], [26, 6, 28, -9, 32, -4, 13], [28, 8, 43, -3, 43, 6, 12], [30, 10, 46, 11, 40, 18, 9], [24, 10, 15, 16, 18, 18, 7], [27, 10, 26, 16, 30, 17, 6], [14, 18, 3, 24, 9, 30, 10]], back: [[18, 6, 2, 12, 6, 32, 12]] },
  her: { top: [[25, 4, 12, 6, 7, 22, 9], [16, 10, 9, 24, 13, 38, 6], [26, 4, 17, 9, 13, 24, 7], [27, 4, 21, 11, 18, 21, 6], [28, 4, 26, 10, 25, 20, 6], [28, 4, 33, 8, 32, 19, 6], [29, 4, 40, 9, 37, 24, 5], [36, 12, 40, 22, 37, 33, 4]], back: [[20, 5, 8, 9, 8, 28, 10]] },
};
const BACKS = {
  tail: [[12, 8, -2, 0, -7, 18, 9], [12, 9, 1, 8, -3, 32, 10], [12, 10, 4, 14, 3, 27, 6]], pigtails: [[11, 12, -3, 10, -4, 34, 9], [11, 14, 3, 18, 2, 38, 7], [37, 12, 46, 14, 44, 34, 6]], bun: [[16, 6, 8, -6, 18, -8, 9], [18, 6, 22, -8, 13, -6, 9]],
  long: [[16, 8, 2, 24, 4, 50, 13], [18, 10, 8, 30, 12, 54, 12], [36, 12, 44, 28, 41, 48, 9]], bob: [[16, 8, 3, 18, 8, 39, 13], [37, 12, 43, 24, 38, 36, 7]], mullet: [[14, 20, 4, 32, 1, 46, 9], [16, 22, 9, 36, 8, 50, 9]],
  dreads: [[14, 8, 2, 20, 2, 42, 5], [15, 10, 5, 24, 6, 46, 5], [16, 12, 9, 26, 11, 48, 5], [37, 11, 43, 22, 42, 40, 5]], braids: [[13, 16, 5, 24, 10, 32, 7], [10, 28, 3, 35, 8, 42, 6], [8, 38, 3, 45, 7, 53, 5]],
};
const BASE = { tail: 'her', pigtails: 'her', bun: 'her', long: 'her', bob: 'her', braids: 'her', mullet: 'short', dreads: 'short' };
// One face on a grid 48 wide, turned a little to the right. mood: 0 calm with the eyes shut, 1 eyes open and teeth gritted, 2 shouting
const GW = 64, GH = 76, OX = 10, OY = 14;
export function portrait(look, shirt, mood, sway, rich) {
  const c = document.createElement('canvas'), x = c.getContext('2d'); c.width = GW; c.height = GH;
  const f = (p, col) => fill(x, p.map(([a, b]) => [a + OX, b + OY]), typeof col === 'string' ? col : css(col)), dot = (a, b, col) => { x.fillStyle = typeof col === 'string' ? col : css(col); x.fillRect(a + OX, b + OY, 1, 1); };
  const S0 = look.tint || SKINS[look.skin] || SKINS[1], H0 = look.dye || HAIRS[look.hair] || HAIRS[1], her = look.fem, pale = mix(S0, look.skin > 2 ? '#f8b070' : '#fff0dc', .3), skin = css(pale), warm = css(look.tint ? mix(S0, '#183058', .2) : mix(S0, '#f0604c', .42)), dark = css(mix(S0, look.tint ? '#101c40' : '#58203c', .55));
  const hb = mix(H0, '#ffffff', .06), hs = mix(H0, '#0c1428', .4), hl = rgb(H0)[0] < 60 ? mix(H0, '#90a8e0', .42) : mix(H0, '#fff0a0', .34), SL = '#2c4054', j = [-1, -1, 1, 2, 5][mood];
  const stamp = ([a, b, rows], more) => rows.forEach((r, v) => [...r].forEach((k, u) => { const col = { K: INK, n: SL, d: dark, W: '#ffffff', w: skin, I: '#2058b8', i: '#58b0f0', r: '#701c38', R: '#e86070', g: '#b4bcd0', b: css(hs), ...more }[k]; if (col) dot(a + u, b + v, col); }));
  const lift = mood ? 1.5 : 0, lock = ([x0, y0, x1, y1, x2, y2, w], loose) => { // a tapering clump: slate round it, then shade, colour, and a streak of light
    const tx = x2 + sway * (loose ? 1.6 : .5), ty = y2 - (loose ? lift * 1.6 : y2 < 4 ? lift : 0), at = u => [(1 - u) ** 2 * x0 + 2 * u * (1 - u) * x1 + u * u * tx, (1 - u) ** 2 * y0 + 2 * u * (1 - u) * y1 + u * u * ty];
    const band = (w, dx, dy, a = 0, b = 1) => { const l = [], r = []; for (let i = 0; i <= 8; i++) { const u = a + (b - a) * i / 8, [px, py] = at(u), [qx, qy] = at(Math.min(1, u + .04)), [ox, oy] = at(Math.max(0, u - .04)), n = Math.hypot(qx - ox, qy - oy) || 1, k = w / 2 * (1 - Math.max(0, (u - .35) / .65) ** 1.7); l.push([px - (qy - oy) / n * k + dx, py + (qx - ox) / n * k + dy]); r.unshift([px + (qy - oy) / n * k + dx, py - (qx - ox) / n * k + dy]); } return [...l, ...r]; };
    f(band(w + 1.6, .3, .5), SL); f(band(w, 0, 0), hs); f(band(w * .66, -w * .12, -w * .1, 0, .93), hb); if (rich) f(band(w * .26, -w * .22, -w * .2, .22, .72), hl); };
  const cut = CUTS[BASE[look.style] || look.style] || CUTS.short, k = her && ['short', 'part'].includes(look.style) ? CUTS.her : cut, bald = look.style === 'bald';
  if (!bald) { for (const l of k.back) lock(l); for (const l of BACKS[look.style] || []) lock(l, true); }
  // Neck, shoulders and shirt
  // The neck is short and in shadow, tucked in behind the jaw, and the collar comes up to meet it
  f([[18, 31], [31, 36], [29, 46], [16, 46]], dark); f([[24, 40], [30, 39], [30, 46], [22, 46]], warm);
  f([[16, 40], [21, 44], [27, 45], [31, 42], [38, 44], [45, 49], [48, 64], [-4, 64], [-1, 49], [7, 43]], shirt); f([[16, 40], [21, 44], [27, 45], [31, 42], [32, 44], [28, 47], [20, 46], [14, 42]], mix(shirt, '#200830', .45)); f([[-1, 49], [7, 43], [9, 47], [6, 64], [-4, 64]], mix(shirt, '#200830', .35)); if (rich) f([[34, 44], [39, 46], [43, 50], [36, 48]], mix(shirt, '#ffe0a0', .4));
  // The head: mostly warm shade, with the light on the forehead, nose, far cheek and chin
  const n = her ? 1 : 0; if (!bald) f([[11, 19], [13, 10], [22, 5], [31, 6], [36, 13], [35, 18], [12, 26]], k.cap ? hs : SL);
  f([[12.4, 22], [15, 20.6], [17, 24], [17, 29], [15, 30.6], [13, 28]], warm); dot(14, 24, dark); dot(15, 25, dark); dot(15, 26, dark);
  // The jaw: straight down from the ear to a corner, a straight line to the chin, and a flat chin. Softer corner and narrower chin for her
  const jaw = o => her ? [[16, 27], [17.4 - o * .5, 33.4 + o * .4], [25 - o * .3, 41 + j + o], [30 + o * .2, 41 + j + o], [34.4, 36 + j * .5], [35.4, 28]] : [[15.4 + o * .6, 27 + o], [16.4 - o * .5, 34.4 + o * .4], [24 - o * .3, 41 + j + o], [31 + o * .2, 41 + j + o], [35, 36.4 + j * .5], [36, 28]];
  f(jaw(1.2), INK);
  f([[16, 13], [22, k.cap || bald ? 8 : 12], [30, k.cap || bald ? 8 : 12], [35, 14], [36, 19], [35, 23], [36, 26], ...jaw(0).reverse(), [16, 27]], warm);
  if (!look.beard) f(her ? [[17.4, 31.6], [18.6, 34], [25, 40 + j], [25, 41 + j], [17.4, 34]] : [[16, 30], [18.2, 33.6], [24.6, 39.6 + j], [24.6, 41 + j], [16.4, 34.4]], mix(S0, look.tint ? '#101c40' : '#8c3048', look.tint ? .38 : .5)); // shade along the edge of it
  if (bald) { f([[13, 21], [12, 13], [17, 6], [25, 4], [32, 7], [36, 15], [16, 23]], warm); f([[20, 8], [27, 6], [32, 9], [34, 15], [22, 15]], skin); dot(26, 8, '#fff'); dot(27, 8, '#fff'); }
  if (k.cap && !bald) { f([[14, 21], [12, 14], [16, 7], [25, 4], [32, 6], [35, 13], [27, 12], [19, 14], [17, 20], [16, 25]], hs); f([[15, 14], [18, 8], [26, 6], [31, 8], [24, 10], [18, 13]], hb); }
  f([[23, 14], [34, 14], [34, 18], [30, 19], [29, 23], [30, 26], [31.4, 28], [31, 30], [27, 30], [26, 28], [26, 20]], skin); f([[18, 28], [24, 28], [25, 31], [21, 32]], skin); f([[33, 28], [35, 28], [35, 31], [33, 31]], skin); f([[27, 38 + j], [31, 38 + j], [30, 40 + j], [28, 40 + j]], skin);
  if (rich) { dot(20, 29, '#fff'); dot(21, 29, '#fff'); dot(20, 30, '#fff'); dot(29, 27, '#fff'); }
  if (look.beard) { f([[14, 26], [17, 26], [18, 31], [23, 33], [25, 30], [33, 30], [36, 27], [36, 28], [35, 36.4 + j * .5], [31, 41 + j], [24, 41 + j], [16.4, 34.4], [15.4, 27]], hs); f([[18, 32], [23, 35], [24, 39 + j], [20, 36 + j]], hb); }
  // Nose, mouth, eyes and brows
  // The nose: a soft shadow down the far side, a dark tip, a shadow underneath and one nostril
  for (const [a, b, col] of [[30, 25, warm], [31, 26, warm], [31, 27, dark], [32, 28, dark], [32, 29, INK], [31, 30, SL], [30, 30, warm], [29, 30, INK], [28, 30, dark], [26, 29, dark], [30, 31, warm]]) dot(a, b, col);
  const tools = { f, stamp, dot, mood, j, sway, rich, mix, S0 }; look.under?.(tools); const m = MOUTH[mood]; stamp(her && !mood ? [27, 34, ['nKKKn', '.rrr.']] : m, her ? { r: mood ? '#701c38' : '#d04860' } : { w: skin });
  if (!bald) for (const l of k.top) lock(l); // the fringe
  if (mood > 2) { for (const e of EYES.wide) stamp(e); for (const b of UP) stamp(b); } else for (const e of EYES[mood ? her ? 'her' : 'open' : her ? 'herShut' : 'shut']) stamp(e); if (mood < 3) for (const [a, b, r] of her ? THIN : BROW) stamp([a, b + (mood ? 0 : 3), r]);
  if (look.glasses) { const G = '#141c30'; for (const [a, b] of [[15, 25], [28, 36]]) { for (let u = a; u <= b; u++) { dot(u, 20, G); dot(u, 28, G); } for (let v = 20; v <= 28; v++) { dot(a, v, G); dot(b, v, G); } } dot(26, 23, G); dot(27, 23, G); dot(23, 22, '#fff'); dot(22, 23, '#fff'); dot(34, 22, '#fff'); }
  look.over?.(tools);
  outline(x); return c;
}
// One dark outline round the whole of a picture
function outline(x) {
  const { width: GW, height: GH } = x.canvas, d = x.getImageData(0, 0, GW, GH), on = (a, b) => a >= 0 && b >= 0 && a < GW && b < GH && d.data[(b * GW + a) * 4 + 3] > 0; x.fillStyle = INK; for (let b = 0; b < GH; b++) for (let a = 0; a < GW; a++) if (!on(a, b) && (on(a - 1, b) || on(a + 1, b) || on(a, b - 1) || on(a, b + 1))) x.fillRect(a, b, 1, 1);
}
// A flame round a fighter while the power builds
export const AURA = { me: ['#fff8d0', '#ffcb3d', '#f0503c'], pal: ['#f0ffff', '#60e0f0', '#2878d8'] };
function flame(x, cx, base, w, h, n, cols) {
  cols.slice().reverse().forEach((c, k) => { const q = 1 - k * .24, pts = [[cx - w * .5 * q, base]]; for (let i = 0; i <= 8; i++) { const u = i / 8, tall = Math.sin(u * Math.PI) ** .6, tip = i % 2 ? 1 : .66; pts.push([cx + (u - .5) * w * q * 1.1 + ((n + i) % 3 - 1) * 2, base - h * q * tall * tip * (.86 + ((n * 7 + i * 5) % 5) * .05)]); } pts.push([cx + w * .5 * q, base]); fill(x, pts, c); });
}
// The banner. looks: you, then your partner if you have one: alone, you get the whole of it. Draws itself for a time in seconds; LONG_ENOUGH is when it is over.
export const CHARGE = 2.5;
export function cutin(el, W, H, looks, shirts, style) {
  const px = Math.max(2, Math.round(Math.min(W / 78, H / 46))), rich = style !== '8', c = document.createElement('canvas'), x = c.getContext('2d'), w = c.width = Math.ceil(W / px), h = c.height = Math.ceil(H / px); c.style.cssText = `width:${w * px}px;height:${h * px}px;image-rendering:pixelated;display:block`; el.append(c);
  const faces = new Map(), solo = looks.length < 2, who = solo ? [0] : [0, 1], half = w / 2, slope = h * .16, seen = (i, mood, sway) => { const k = `${i}${mood}${sway}`; if (!faces.has(k)) faces.set(k, portrait(looks[i], shirts[i], mood, sway, rich)); return faces.get(k); };
  for (const i of who) for (const m of [0, 1, 2]) for (const v of m ? [-1, 0, 1] : [0]) seen(i, m, v);
  const lines = Array.from({ length: 52 }, (_, i) => ({ y: (i * 37 % 97) / 97, v: 3 + i * 13 % 5, l: .2 + (i * 29 % 31) / 60, t: i % 4 ? 1 : 2, o: (i * 53 % 89) / 89 })), BG = [['#8c1428', '#d83038', '#ff9040', '#fff0b0'], ['#142c80', '#2868d0', '#50c8f0', '#e8ffff']];
  return t => {
    x.clearRect(0, 0, w, h); const go = Math.min(1, t / .16), out = Math.max(0, (t - CHARGE + .16) / .16), mood = t < .85 ? 0 : t < 1.55 ? 1 : 2, n = Math.floor(t / .06), burst = mood && t - (mood === 1 ? .85 : 1.55) < .1;
    for (const i of who) {
      const d = i ? 1 : -1, sx = Math.round(d * ((1 - go) + out) * (solo ? w + 4 : half + slope + 4)), edge = solo ? [[-2, 0], [w + 2, 0], [w + 2, h], [-2, h]] : i ? [[half + slope + 1, 0], [w + 2, 0], [w + 2, h], [half - slope + 1, h]] : [[-2, 0], [half + slope - 1, 0], [half - slope - 1, h], [-2, h]], [deep, base, hot, pale] = BG[i];
      x.save(); x.translate(sx, 0); x.beginPath(); for (let y = 0; y < h; y++) { const e = solo ? w + 2 : Math.round(half + slope - 2 * slope * (y + .5) / h); if (i) x.rect(e + 1, y, w + 2 - e, 1); else x.rect(-2, y, e + 1, 1); } x.clip();
      fill(x, edge, mood ? base : deep);
      // Lines streak across behind the face, faster and brighter as the power builds
      for (const l of lines) { const len = l.l * w * (mood ? 1.3 : .7), p = (((l.o + t * l.v * (mood ? 1 : .45) * .8) % 1.6) - .4) * w, y = Math.floor(l.y * h); x.fillStyle = l.t > 1 ? pale : mood ? hot : base; const a = i ? w - p : p - len; x.fillRect(Math.round(a), y, Math.round(len), l.t > 1 ? 1 : 1 + (l.v > 5)); x.fillRect(Math.round(a + (i ? -len * .2 : len * .4)), y + (l.v > 5 ? 1 : 0), Math.round(len * .6), 1); }
      const shake = mood === 2 ? (n * 5 + i) % 3 - 1 : 0, f = seen(i, mood, mood ? (n + i) % 3 - 1 : 0), cx = solo ? half : i ? half + (half + slope * .2) / 2 : (half - slope * .2) / 2, drift = Math.round((i ? 1 : -1) * (1 - Math.min(1, t / 1.2)) * 4), fx = Math.round(cx) + drift + shake, fy = Math.max(1, Math.round((h - 50) * .5)) - OY + (mood === 2 ? n % 2 : 0); x.imageSmoothingEnabled = false;
      if (mood) { x.globalAlpha = .9; flame(x, cx, h + 4, half * 1.15, h * (mood === 2 ? 1.25 : 1.05), n + i * 3, [pale, hot, base]); x.globalAlpha = 1; }
      x.save(); x.translate(fx, fy); if (i) x.scale(-1, 1); x.drawImage(f, -OX - 25, 0); x.restore(); // your partner looks back at you
      if (mood === 0 && t > .3) { x.globalAlpha = .35; x.fillStyle = deep; x.fillRect(-2, 0, w + 4, h); x.globalAlpha = 1; } // dim until the eyes open
      // Sparks rising in front
      if (mood) for (let j = 0; j < 9; j++) { const u = (j * .37 + t * (1.4 + j % 3 * .5)) % 1; x.fillStyle = j % 3 ? pale : '#ffffff'; x.fillRect(Math.round((i ? half : 0) + (j * 61 % 97) / 97 * half), Math.round(h - u * h), 1, 1 + (j % 3 > 0)); }
      // A glint as the eyes open
      if (mood === 1 && t < 1.12) { const g = t < .98 ? 8 : 4, gx = fx + (i ? 4 : -4), gy = fy + OY + 23; x.fillStyle = '#fff'; x.fillRect(gx - g, gy, g * 2 + 1, 1); x.fillRect(gx, gy - Math.round(g * .6), 1, Math.round(g * .6) * 2 + 1); x.fillRect(gx - 1, gy - 1, 3, 3); }
      if (burst) { x.globalAlpha = .75; x.fillStyle = '#fff'; x.fillRect(-2, 0, w + 4, h); x.globalAlpha = 1; } x.restore();
    }
    if (go === 1 && !out && !solo) { fill(x, [[half + slope - 1, 0], [half + slope + 1, 0], [half - slope + 1, h], [half - slope - 1, h]], '#ffffff'); }
    const reach = Math.round(w * go * (1 - out)); for (const y of [0, h - 2]) { x.fillStyle = y ? INK : '#ffffff'; x.fillRect(0, y, reach, 1); x.fillStyle = y ? '#ffffff' : INK; x.fillRect(0, y + 1, reach, 1); }
  };
}
// The same flames, round the two fighters up on the stage
export function auras(el, W, H, style) {
  const px = style === '8' ? 4 : style === 'mix' ? 3 : 2, c = document.createElement('canvas'), x = c.getContext('2d'); c.width = Math.ceil(W / px); c.height = Math.ceil(H / px); c.style.cssText = `width:${c.width * px}px;height:${c.height * px}px;image-rendering:pixelated;display:block`; el.append(c);
  return (t, spots) => { x.clearRect(0, 0, c.width, c.height); const n = Math.floor(t / .07), grow = Math.min(1, t / .3) * (t < .85 ? .62 : t < 1.55 ? .85 : 1); spots.forEach(([cx, base, w, h], i) => flame(x, cx / px, base / px, w / px * (.8 + grow * .2), h / px * grow, n + i * 3, i ? AURA.pal : AURA.me)); };
}
// The solo finish: a fireball that grows in your hands, the blast, and what is left of the boss. Everything is drawn on one canvas over the stage.
export function inferno(el, W, H, style) {
  const px = style === '8' ? 4 : style === 'mix' ? 3 : 2, c = document.createElement('canvas'), x = c.getContext('2d'), w = c.width = Math.ceil(W / px), h = c.height = Math.ceil(H / px); c.style.cssText = `width:${w * px}px;height:${h * px}px;image-rendering:pixelated;display:block`; el.append(c);
  const HOT = ['#a01830', '#f0503c', '#ff9030', '#ffdc50', '#fffbe8'], ASH = ['#24222e', '#45434f', '#6c6a76', '#a09ea8'], rnd = (i, k) => (Math.sin(i * 127.1 + k * 311.7) * 43758.5453 % 1 + 1) % 1, dot = (a, b, s, col) => { x.fillStyle = col; x.fillRect(Math.round(a), Math.round(b), s, s); };
  // A burning ball with a jagged edge. tail: how far the flames stream out behind it
  const ball = (cx, cy, r, n, tail = 0) => HOT.forEach((col, k) => {
    const q = r * [1.28, 1.12, .92, .68, .42][k], pts = [], N = 18; if (q < .8) return;
    for (let i = 0; i < N; i++) { const a = i / N * Math.PI * 2 + n * .35, back = Math.max(0, -Math.cos(a)), e = q * (i % 2 ? .84 : 1.06 + rnd(i + n, k) * .14) ; pts.push([cx + Math.cos(a) * e - back * back * tail * (i % 2 ? .45 : 1) * (1 - k * .16), cy + Math.sin(a) * e * (1 - back * Math.min(.5, tail / r * .3))]); }
    fill(x, pts, col); });
  return {
    clear: () => x.clearRect(0, 0, w, h),
    // power 0 to 1: sparks are pulled in while it grows
    charge(cx, cy, r, t, power) { cx /= px; cy /= px; r /= px; const n = Math.floor(t / .06); for (let i = 0; i < 16; i++) { const u = (rnd(i, 1) + t * (.9 + rnd(i, 2))) % 1, a = rnd(i, 3) * 6.283, d = r * 1.2 + (1 - u) * (12 + 26 * power) * 3 / px; dot(cx + Math.cos(a) * d, cy + Math.sin(a) * d * .8, u > .5 ? 2 : 1, HOT[2 + i % 3]); } ball(cx, cy, r, n); },
    fly(cx, cy, r, t, tail) { cx /= px; cy /= px; r /= px; const n = Math.floor(t / .04); ball(cx, cy, r, n, tail / px); for (let i = 0; i < 14; i++) dot(cx - r - rnd(i, n) * tail / px, cy + (rnd(i + 9, n) - .5) * r * 2, 1 + i % 2, HOT[1 + i % 4]); },
    // k 0 to 1: a flash, a wall of fire that swallows the boss, then it burns off upwards
    blast(cx, base, size, k, t) { cx /= px; base /= px; size /= px; const n = Math.floor(t / .05), grow = Math.min(1, k / .16), fade = Math.max(0, (k - .6) / .4);
      if (k < .1) { x.fillStyle = '#fffbe8'; x.fillRect(0, 0, w, h); return; }
      const R = size * .78 * grow * (1 - fade); HOT.forEach((col, j) => { const q = R * [1.25, 1.1, .92, .7, .44][j], pts = [], N = 26; if (q < 1) return; for (let i = 0; i < N; i++) { const a = i / N * Math.PI * 2, e = q * (i % 2 ? .78 : 1.02 + rnd(i + n * 3, j) * .22); pts.push([cx + Math.cos(a) * e, base - size * .46 + Math.sin(a) * e * .95]); } fill(x, pts, col); });
      for (let i = 0; i < 9; i++) { const a = -2.9 + i * .33, d = size * (.35 + k * (1 + rnd(i, 4) * .8)), q = (i % 3 ? 2.2 : 5) * 3 / px * (1 - fade); if (q > .8) rock(x, cx + Math.cos(a) * d, base - size * .3 + Math.sin(a) * d + k * k * size * .7, q, k * 9 + i, i, ['#ffe0b0', '#6c3040']); }
      const sw = size * (.5 + k * 1.5); x.fillStyle = k < .6 ? HOT[3] : HOT[2]; x.fillRect(Math.round(cx - sw), Math.round(base - 2), Math.round(sw * 2), k < .5 ? 2 : 1); // the shock along the ground
      for (let i = 0; i < 26; i++) { const a = rnd(i, 5) * 6.283, d = size * (.3 + k * (.6 + rnd(i, 6) * .9)); dot(cx + Math.cos(a) * d, base - size * .45 + Math.sin(a) * d * .8 + k * k * size * .3, 1 + i % 3, HOT[1 + (i + n) % 4]); } },
    // What is left. k 0 to 1: how much of the boss has come down; t keeps the embers and the steam going
    ash(cx, base, size, k, t, falling) { cx /= px; base /= px; size /= px; const n = Math.floor(t / .12), a = size * .36 * (.35 + .65 * k), b = size * .23 * k, N = 11;
      if (falling > 0 && falling < 1) for (let i = 0; i < 46; i++) { const u = rnd(i, 1), v = falling * 1.5 - u * .7; if (v < 0 || v > .8) continue; const up = i % 3 === 0; dot(cx + (rnd(i, 2) - .5) * size * .8 + Math.sin(t * 5 + i) * 2, up ? base - size * (1 - u) - v * size * .5 : Math.min(base - 1, base - size * (1 - u) * .9 + v * v * size * 1.3), 1 + i % 2, i % 4 ? ASH[1 + i % 3] : HOT[1 + i % 3]); }
      if (k <= 0) return;
      [[1.1, 0, ASH[0]], [1, 0, ASH[1]], [.7, -.05, ASH[2]], [.3, -.1, ASH[3]]].forEach(([q, off, col], j) => { const top = []; for (let i = 0; i <= N; i++) { const u = i / N * 2 - 1, y = (1 - Math.abs(u) ** 1.25) * (.86 + rnd(i, 7) * .3); top.push([cx + (u * q + off) * a, base - b * (j > 1 ? .22 + y * .74 : y * (j ? 1 : 1.12)) - (j ? 0 : .6)]); } fill(x, j > 1 ? [...top, [cx + (off + q * .5) * a, base - b * .34], [cx + (off - q * .5) * a, base - b * .2]] : [...top, [cx + a * q, base], [cx - a * q, base]], col); });
      for (let i = 0; i < 9; i++) if (rnd(i, Math.floor(n / 2)) > .35) { const u = (rnd(i, 8) - .5) * 1.5; dot(cx + u * a, base - 1 - rnd(i, 9) * b * (1 - Math.abs(u)) * .8, 1, HOT[1 + (i + n) % 3]); }
      // Steam curls up off it, thinner the higher it gets
      if (k > .6) for (let i = 0; i < 3; i++) { const root = cx + (i - 1) * a * .5, tall = size * (.95 - (i % 2 ? 0 : .22)), N = Math.round(tall / 1.6);
        for (let j = 0; j < N; j++) { const u = j / N, sway = Math.sin(u * 6 - t * 2.2 + i * 2.1) * size * .06 * (.25 + u), r = size * (.02 + .055 * Math.sin(Math.min(1, u * 1.3) * Math.PI * .8)) * (.75 + .35 * Math.sin(u * 17 - t * 5 + i * 3)); if (r < .35) continue;
          x.globalAlpha = (1 - u) * .5 * Math.min(1, (k - .6) * 4); x.fillStyle = '#c4c8d8'; x.fillRect(Math.round(root + sway - r), Math.round(base - b * .7 - u * tall), Math.max(1, Math.round(r * 2)), 2); x.fillStyle = '#ffffff'; if (r > 1.2) x.fillRect(Math.round(root + sway - r * .5), Math.round(base - b * .7 - u * tall), Math.max(1, Math.round(r * .8)), 1); } } x.globalAlpha = 1; },
  };
}
// Outlines that take a square picture apart from the top, block by block, for clip-path. u: 0 whole, 1 gone
export function crumble(size, block, u) {
  const n = Math.ceil(size / block); let d = ''; for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) { const g = (Math.sin(i * 12.9898 + j * 78.233) * 43758.5453 % 1 + 1) % 1; if (j / n * .72 + g * .28 >= u) d += `M${i * block} ${j * block}h${block + .5}v${block + .5}h-${block + .5}z`; }
  return d ? `path('${d}')` : 'inset(50%)';
}
/* ---------- the boss, caught in the blast ---------- */
// The same boss as on the stage. In 16-bit they are people; in Blend some of them are creatures with a head of their own.
const STEEL = '#98a4c0', cap = col => ({ f, mood }) => { const u = mood > 3 ? 1 : 4; // hats jump off their heads
  f([[7, 4 + u], [14, -9 + u], [34, -11 + u], [42, -4 + u], [38, 4 + u]], '#f4f4fc'); f([[7, 4 + u], [14, -9 + u], [18, -9 + u], [14, 4 + u]], '#b4bcd8'); f([[10, 9 + u], [9, 4 + u], [38, 2 + u], [39, 8 + u]], col); f([[23, 8 + u], [40, 5 + u], [45, 10 + u], [27, 12 + u]], '#1c2038'); f([[24, -4 + u], [29, -6 + u], [33, -3 + u], [30, 1 + u], [26, 1 + u]], '#f8c020'); };
const crown = ({ f, dot, mood }) => { const u = mood > 3 ? -5 : mood > 2 ? -2 : 0; f([[11, 10 + u], [9, -5 + u], [16, 1 + u], [20, -8 + u], [25, 0 + u], [31, -9 + u], [33, 0 + u], [40, -6 + u], [37, 8 + u]], '#ffcb3d'); f([[11, 10 + u], [9, -5 + u], [14, 0 + u], [16, 9 + u]], '#c07818'); f([[11, 10 + u], [11, 7 + u], [37, 5 + u], [37, 8 + u]], '#c07818'); f([[23, 2 + u], [26, 2 + u], [27, 5 + u], [25, 7 + u], [22, 5 + u]], '#e0344c'); dot(24, 3 + u, '#fff'); };
const nightcap = ({ f, mood }) => { const u = mood > 3 ? -4 : mood > 2 ? -1 : 0, w = mood > 2 ? -8 : 0; f([[10, 11 + u], [12, -2 + u], [22, -10 + u], [33, -5 + u], [38, 8 + u]], '#4f8be8'); f([[22, -10 + u], [8, -11 + u + w * .4], [-3, 2 + u + w], [-1, 12 + u + w], [5, 4 + u + w * .6], [13, 2 + u]], '#3464b8'); f([[18, 0 + u], [24, -7 + u], [30, -4 + u], [26, 0 + u]], '#88b8ff'); f([[9, 13 + u], [9, 7 + u], [38, 4 + u], [39, 10 + u]], '#f4f4fc'); f([[9, 13 + u], [9, 11 + u], [39, 8 + u], [39, 10 + u]], '#b4bcd8'); f([[-6, 10 + u + w], [-2, 7 + u + w], [2, 10 + u + w], [2, 15 + u + w], [-3, 17 + u + w], [-6, 14 + u + w]], '#f4f4fc'); };
const goblin = ({ f, dot, stamp }) => { f([[16, 21], [3, 11], [0, 17], [7, 26], [16, 31]], '#5cb04c'); f([[14, 23], [5, 16], [8, 24], [14, 28]], '#2f6d3c'); f([[29, 23], [33, 25], [41, 30], [39, 33], [33, 33], [29, 31]], '#5cb04c'); f([[31, 24], [40, 30], [35, 29]], '#a0e070'); dot(34, 32, INK); dot(35, 32, INK); };
const shades = ({ f, dot, mood }) => { const u = mood > 3 ? -9 : -5; f([[12, 15 + u], [24, 12 + u], [25, 18 + u], [21, 21 + u], [14, 20 + u]], '#141c30'); f([[27, 11 + u], [38, 8 + u], [38, 14 + u], [34, 17 + u], [28, 17 + u]], '#141c30'); f([[23, 13 + u], [28, 12 + u], [28, 14 + u], [23, 15 + u]], '#141c30'); f([[15, 16 + u], [18, 15 + u], [16, 19 + u]], '#7890c8'); f([[30, 12 + u], [33, 11 + u], [31, 15 + u]], '#7890c8'); };
const tie = ({ f, j }) => { f([[23, 48 + j * .4], [31, 47 + j * .4], [30, 64], [25, 64]], '#e0344c'); };
const horns = col => ({ f }) => { f([[14, 9], [6, 0], [8, -11], [13, -3], [21, 5]], col); f([[29, 5], [35, -3], [41, -10], [42, 0], [36, 9]], col); f([[14, 9], [6, 0], [8, -6], [15, 6]], '#a07850'); };
const slabs = ({ f, mix, S0, dot }) => { const lo = mix(S0, '#202840', .45), hi = mix(S0, '#ffffff', .35); f([[8, 26], [5, 12], [10, 1], [20, -3], [27, 0], [37, -2], [42, 8], [39, 15], [28, 11], [17, 13], [15, 26]], S0); f([[8, 26], [5, 12], [10, 1], [15, 0], [11, 12], [14, 26]], lo); f([[20, -1], [26, 2], [24, 7], [16, 5]], hi); f([[29, 2], [36, 0], [40, 8], [32, 6]], hi); f([[26, 0], [28, 0], [28, 11], [26, 11]], lo); f([[9, 27], [16, 27], [19, 37], [23, 42], [19, 45], [11, 39]], S0); f([[9, 27], [12, 27], [14, 38], [19, 45], [11, 39]], lo); f([[15, 29], [17, 30], [19, 35], [16, 34]], hi); for (const [a, b] of [[20, 5], [21, 6], [22, 6], [23, 7], [23, 8], [24, 9], [32, 7], [32, 8], [33, 9], [18, 32], [19, 33], [19, 34], [20, 35], [34, 29], [33, 30], [33, 31]]) dot(a, b, INK); };
const drip = ({ f, mix, S0 }) => { const lo = mix(S0, '#083850', .45), hi = mix(S0, '#ffffff', .5); f([[12, 24], [9, 12], [15, 0], [24, -14], [33, 0], [38, 11], [37, 19], [33, 13], [30, 18], [26, 12], [22, 17], [18, 13], [16, 25]], S0); f([[12, 24], [9, 12], [15, 0], [24, -14], [19, 2], [15, 14]], lo); f([[25, -6], [30, 3], [32, 9], [27, 4]], hi); };
// Heads that are nothing like a person's
const slime = ({ f, stamp, mood, sway, mix }) => { const S = '#50d8b8', u = mood > 3 ? -3 : 0, o = sway; f([[24 + o, -14 + u], [32, 2], [42, 20], [48, 44], [58, 64], [-12, 64], [-2, 44], [6, 20], [16, 2]], S); f([[24 + o, -14 + u], [16, 2], [6, 20], [-2, 44], [-12, 64], [6, 64], [10, 40], [14, 20]], '#209080'); f([[27, -4], [32, 8], [38, 22], [34, 18], [28, 6]], '#c0fff0'); f([[40, 34], [44, 44], [46, 54], [41, 46]], '#a0f4e0'); f([[-6, 30], [-12, 20], [-8, 14], [0, 24], [2, 34]], S); f([[46, 30], [54, 18], [58, 24], [50, 38]], S); };
const dragon = ({ f, dot, stamp, mood, j }) => { const S = '#f060a0', lo = '#a02c70', hi = '#ffa8d0', cream = '#f0dcb0';
  f([[10, 26], [-1, 18], [-7, 26], [1, 31], [-5, 38], [8, 40]], '#8a5bd0'); horns(cream)({ f }); f([[16, 34], [32, 40], [36, 64], [-4, 64], [6, 44]], lo); f([[24, 44], [34, 44], [38, 64], [20, 64]], cream);
  f([[10, 20], [14, 6], [24, 2], [34, 6], [38, 16], [46, 24], [48, 30], [44, 34], [36, 40 + j], [22, 42 + j], [13, 34]], S); f([[10, 20], [14, 6], [18, 5], [15, 20], [18, 34], [24, 42 + j], [22, 42 + j], [13, 34]], lo); f([[24, 5], [32, 8], [35, 14], [27, 11]], hi); f([[38, 19], [46, 25], [40, 25]], hi); f([[22, 38 + j], [36, 36 + j], [36, 40 + j], [23, 42 + j]], cream); dot(44, 26, INK); dot(45, 26, INK); dot(41, 25, INK); for (const [a, b] of [[17, 28], [19, 31], [16, 32]]) { dot(a, b, hi); dot(a + 1, b, hi); } };
const knight = ({ f, dot, mood, j }) => { const u = mood > 3 ? -5 : -1, hi = '#e0e8fc', lo = '#586480';
  f([[20, 0], [8, -12], [-6, -8], [-12, 6], [-8, 18], [-3, 8], [6, 0], [14, 6]], '#e0344c'); f([[8, -12], [-6, -8], [-12, 6], [-5, 0], [4, -5]], '#ff8878'); f([[10, 44], [36, 44], [48, 52], [52, 64], [-6, 64], [-2, 52]], '#687898'); f([[14, 42], [35, 42], [37, 47], [12, 47]], lo);
  f([[10, 22], [12, 8], [22, 1], [32, 3], [38, 12], [39, 28], [36, 40 + j], [30, 46 + j], [22, 46 + j], [13, 38]], STEEL); f([[10, 22], [12, 8], [17, 4], [15, 22], [17, 38], [24, 46 + j], [22, 46 + j], [13, 38]], lo); f([[22, 3], [31, 5], [34, 10], [25, 8]], hi);
  f([[13, 17], [37, 15], [37, 29], [35, 38 + j], [30, 43 + j], [22, 43 + j], [15, 32]], '#1c2038'); // the face hole: only eyes and a mouth in the dark
  f([[10, 14 + u], [38, 9 + u], [43, 5 + u], [40, 1 + u], [30, 0 + u], [13, 6 + u]], STEEL); f([[13, 6 + u], [30, 0 + u], [40, 1 + u], [30, 3 + u], [14, 9 + u]], hi); for (const a of [20, 24, 28, 32]) f([[a, 6 + u], [a + 2, 5.6 + u], [a + 2, 9 + u], [a, 9.4 + u]], INK); };
const FACES = { // look, shirt; more: how Blend differs
  'The Couch King': [{ skin: 1, dye: '#4c2c1c', style: 'long', beard: true, over: crown }, '#8038c0'],
  'Snooze Goblin': [{ tint: '#6cc050', style: 'bald', under: goblin, over: nightcap }, '#4878d8'],
  'Sir Skips-a-Lot': [{ body: knight }, STEEL],
  'Doughnut Dragon': [{ skin: 2, dye: '#f050a8', style: 'hawk', beard: true }, '#f050a8', { body: dragon }],
  'Monday Monster': [{ skin: 1, dye: '#b8bcd0', style: 'quiff', over: t => { shades(t); tie(t); } }, '#3c4c94', { tint: '#8c88b8', dye: '#b8bcd0', style: 'quiff', over: t => { horns('#d8b078')(t); shades(t); tie(t); } }],
  'Captain Excuse': [{ skin: 1, dye: '#c8ccdc', style: 'spiky', beard: true, over: cap('#2c3460') }, '#f8c020'],
  'Soreness Golem': [{ tint: '#9098a8', style: 'bald', over: slabs }, '#e05828'],
  'Sugar Slime': [{ tint: '#50d8b8', style: 'bald', over: drip }, '#38b898', { body: slime }],
};
// 8-bit: their own picture, three times the size, with the eyes and mouth redrawn. Where the eyes are, how big, and the middle of the mouth
const SPOTS = { 'The Couch King': [10.5, 22, 5, 36], 'Snooze Goblin': [14, 19, 5, 32], 'Sir Skips-a-Lot': [16, 19, 4, 31], 'Doughnut Dragon': [12, 16, 5, 28], 'Monday Monster': [11, 20, 6, 33], 'Captain Excuse': [13, 21, 4, 33], 'Soreness Golem': [16, 10, 4, 22], 'Sugar Slime': [14, 26, 5, 38] };
export function villain(name, mood, sway, style) {
  const [look, shirt, blend] = FACES[name], own = style === 'mix' && blend ? { ...blend } : look; if (style !== '8' && !own.body) return portrait(own, shirt, mood, sway, true);
  const c = document.createElement('canvas'), x = c.getContext('2d'); c.width = GW; c.height = GH; const f = (p, col) => fill(x, p.map(([a, b]) => [a + OX, b + OY]), typeof col === 'string' ? col : css(col)), dot = (a, b, col) => { x.fillStyle = typeof col === 'string' ? col : css(col); x.fillRect(a + OX, b + OY, 1, 1); };
  const stamp = ([a, b, rows]) => rows.forEach((r, v) => [...r].forEach((k, u) => { const col = { K: INK, n: '#2c4054', W: '#ffffff', w: '#ffc0c8', g: '#b4bcd0', r: '#701c38', R: '#e86070' }[k]; if (col) dot(a + u, b + v, col); }));
  if (style !== '8') { own.body({ f, dot, stamp, mood, sway, mix, j: mood > 3 ? 5 : 2 }); stamp(MOUTH[mood]); for (const e of EYES.wide) stamp(e); outline(x); return c; }
  const rows = BOSSES.find(b => b[0] === name)[2], [ex, ey, r, my] = SPOTS[name], ox = 8, oy = 12, put = (a, b, w, h, col) => { x.fillStyle = col; x.fillRect(ox + a, oy + b, w, h); };
  rows.forEach((row, v) => [...row].forEach((k, u) => { if (PAINT[k]) put(u * 3, v * 3, 3, 3, PAINT[k]); }));
  const R = r + (mood > 3 ? 1 : 0); for (const e of [ex, 48 - ex]) { put(e - R - 1, ey - R, R * 2 + 2, R * 2, PAINT.k); put(e - R, ey - R - 1, R * 2, R * 2 + 2, PAINT.k); put(e - R, ey - R, R * 2, R * 2, '#ffffff'); put(e - 1, ey - 1 + sway * 0, 2, 2, PAINT.k); }
  const w = mood > 3 ? 20 : 8, h = mood > 3 ? 13 : 8, y = my - 3; put(24 - w / 2 - 1, y, w + 2, h, PAINT.k); put(24 - w / 2, y - 1, w, h + 2, PAINT.k); put(24 - w / 2 + 1, y + 1, w - 2, h - 2, '#701c38'); if (mood > 3) { put(24 - w / 2 + 1, y, w - 2, 3, '#fff'); put(24 - w / 2 + 4, y + 7, w - 8, 5, '#e86070'); }
  return c;
}
// One picture in five shades of the light that is washing over it
const wash = (c, cols) => { const o = document.createElement('canvas'), y = o.getContext('2d'); o.width = c.width; o.height = c.height; y.drawImage(c, 0, 0); const d = y.getImageData(0, 0, o.width, o.height), p = cols.map(rgb); for (let i = 0; i < d.data.length; i += 4) if (d.data[i + 3]) { const l = (d.data[i] * .4 + d.data[i + 1] * .45 + d.data[i + 2] * .15) / 256, q = p[Math.min(p.length - 1, Math.floor(l * p.length * 1.08))]; d.data[i] = q[0]; d.data[i + 1] = q[1]; d.data[i + 2] = q[2]; } y.putImageData(d, 0, 0); return o; };
// A broken lump of rock: a lit side and a dark side
const rock = (x, cx, cy, r, a, i, [lit, dim]) => { const pts = []; for (let k = 0; k < 6; k++) { const u = a + k / 6 * 6.283, e = r * (.72 + ((i * 7 + k * 5) % 6) * .07); pts.push([cx + Math.cos(u) * e, cy + Math.sin(u) * e]); } fill(x, pts.map(([a, b]) => [cx + (a - cx) * 1.25, cy + (b - cy) * 1.25]), INK); fill(x, pts, lit); fill(x, [pts[0], pts[1], pts[2], pts[3], [cx - r * .15, cy + r * .1]], dim); };
// The banner. The blast comes from the left, where you are. First the shock, then the scream, and by the end there is only white
export const PANIC = 2.3;
export function panic(el, W, H, name, style) {
  const px = Math.max(2, Math.round(Math.min(W / 78, H / 46))), c = document.createElement('canvas'), x = c.getContext('2d'), w = c.width = Math.ceil(W / px), h = c.height = Math.ceil(H / px), SCREAM = .85; c.style.cssText = `width:${w * px}px;height:${h * px}px;image-rendering:pixelated;display:block`; el.append(c);
  const HEAT = ['#38081c', '#a01830', '#f0503c', '#ff9c8c', '#ffd4cc', '#fffaf4'], faces = {}; for (const v of [-1, 0, 1]) { faces[`3${v}`] = villain(name, 3, v, style); const f = villain(name, 4, v, style); faces[`4${v}`] = f; faces[`h${v}`] = wash(f, HEAT); }
  const r = (i, k) => (Math.sin(i * 91.7 + k * 47.3) * 9631.7 % 1 + 1) % 1;
  return t => {
    x.clearRect(0, 0, w, h); x.imageSmoothingEnabled = false; const go = Math.min(1, t / .16), n = Math.floor(t / .06), yell = t >= SCREAM, hot = t >= SCREAM + .4, s = Math.max(0, (t - SCREAM) / (PANIC - SCREAM)), cx = Math.round(w * .55), cy = Math.round(h * .5);
    x.save(); x.translate(Math.round((1 - go) * (w + 4)), 0); x.beginPath(); x.rect(0, 0, w, h); x.clip();
    x.fillStyle = hot ? '#a01830' : yell ? '#d83038' : '#101c48'; x.fillRect(0, 0, w, h);
    // Lines rushing in at the face, then light streaming past it
    for (let i = 0; i < 40; i++) { const a = i / 40 * 6.283 + r(i, n >> 1) * .1, near = (yell ? .62 : .72) + r(i, n >> 1) * .3, k = w * .9, far = [cx + Math.cos(a) * k, cy + Math.sin(a) * k * .8], tip = [cx + Math.cos(a) * w * .5 * near, cy + Math.sin(a) * w * .42 * near], q = 1 + r(i, 4) * 2.4; fill(x, [tip, [far[0] - Math.sin(a) * q, far[1] + Math.cos(a) * q], [far[0] + Math.sin(a) * q, far[1] - Math.cos(a) * q]], hot ? i % 3 ? '#ff9c8c' : '#fff4ec' : yell ? i % 3 ? '#ff9040' : '#fff0b0' : i % 3 ? '#2c50a8' : '#88b8f0'); }
    // The edge of the blast, creeping over from the left
    if (yell) HEAT.slice(2).forEach((col, k) => { const reach = w * (.1 + s * .75) - k * (3 + s * 5), pts = [[-2, -2]]; for (let i = 0; i <= 14; i++) pts.push([reach * (i % 2 ? .62 : 1 + r(i, n) * .25), i / 14 * h]); pts.push([-2, h + 2]); if (reach > 0) fill(x, pts, col); });
    const rocks = front => { if (yell) for (let i = 0; i < 15; i++) { if ((i % 4 === 0) !== front) continue; const v = .7 + r(i, 1) * .9, u = (r(i, 2) + (t - SCREAM) * v) % 1.2, big = i % 4 === 0, y = r(i, 3) * h, off = Math.abs(y / h - .5) < .3 && big ? h * .4 * (y < h / 2 ? -1 : 1) : 0; if ((t - SCREAM) * v < r(i, 5) * .35) continue; rock(x, u * w * 1.15 - 6, y + off - u * 8, big ? 6 : 1.6 + r(i, 6) * 1.8, t * 4 * (i % 2 ? 1 : -1) + i, i, hot ? ['#fff4ec', '#701028'] : ['#ffd8a0', '#8c2430']); } };
    rocks(false);
    const jit = yell ? 2 : 1, face = faces[`${hot ? 'h' : yell ? 4 : 3}${yell ? n % 3 - 1 : 0}`], push = yell ? Math.round(s * 5) : 0, fx = cx + push + (n * 5 % 3 - 1) * jit * (t > .16), fy = Math.max(-9, Math.round((h - 76) * .62)) + (yell ? n % 2 : 0);
    x.save(); x.translate(fx, fy); if (style !== '8') x.scale(-1, 1); x.drawImage(face, style === '8' ? -32 : -OX - 25, 0); x.restore();
    // Sweat first, rough shading over the face once the light hits it
    if (!yell && t > .3) for (const [a, b, i] of [[-17, 14, 0], [15, 20, 1], [-13, 30, 2]]) { const u = Math.round((t - .3) * 14 + i * 2) % 9; x.fillStyle = '#e8ffff'; x.fillRect(fx + a, fy + b + u, 2, 3); x.fillStyle = '#60c0f0'; x.fillRect(fx + a, fy + b + u + 2, 2, 1); }
    if (hot) { x.fillStyle = '#701028'; for (let i = 0; i < 16; i++) { const a = fx - 16 + r(i, n >> 1) * 34, b = fy + 16 + r(i, 7 + (n >> 1)) * 42, l = 3 + r(i, 9) * 5; for (let k = 0; k < l; k++) if (x.getImageData(Math.max(0, Math.min(w - 1, Math.round(a + k * .6))), Math.max(0, Math.min(h - 1, Math.round(b - k))), 1, 1).data[1] % 236 > 120) x.fillRect(Math.round(a + k * .6), Math.round(b - k), 1, 1); } }
    // The ground breaking up and flying past
    rocks(true);
    // White out
    const fade = Math.max(0, Math.min(1, (t - SCREAM - .55) / .8)), flash = t >= SCREAM && t < SCREAM + .07 ? .7 : 0; if (fade || flash) { x.globalAlpha = Math.max(flash, Math.round(fade * 8) / 8); x.fillStyle = '#fffdf8'; x.fillRect(0, 0, w, h); x.globalAlpha = 1; }
    x.restore(); const reach = Math.round(w * go); for (const y of [0, h - 2]) { x.fillStyle = y ? INK : '#ffffff'; x.fillRect(w - reach, y, reach, 1); x.fillStyle = y ? '#ffffff' : INK; x.fillRect(w - reach, y + 1, reach, 1); }
  };
}
// Which ending the boss gets: f the fireball, u the uppercut. last: the two before it
export const nextFinish = (last, roll) => (last === 'ff' ? 'u' : last === 'uu' ? 'f' : roll < .5 ? 'f' : 'u');
