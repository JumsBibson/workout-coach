// Pixel lifter. Each exercise is two or more poses of a jointed figure, rasterised onto a 32x32 grid.
import { pictureOf } from './program.js';
import { HATS, PETS, DECOR, pix, prop, hd16 } from './loot.js';
// Joints: S shoulder, H hip, K knee, F foot, E elbow, W hand, D head centre. A "2" suffix is the other limb.
// Colours are CSS variables, so the figure follows the person's chosen look and the session colour.
const N = 32;

const HEADS = { over: (u, v) => [u, -v - 1], // u = forwards, v = down towards the neck
  up: (u, v) => [u, v], back: (u, v) => [v, -u], prone: (u, v) => [v, u], curl: (u, v) => [-v, u],
};

function drawFace(at, look, front) {
  const st = look.style, h = 'hair';
  for (let u = -3; u <= 2; u++) for (let v = -3; v <= 2; v++) at(u, v, 'skin');
  at(front ? -1 : -1, 3, 'skin'); at(0, 3, 'skin');
  if (st === 'hawk') { if (front) for (let v = -7; v <= -3; v++) for (const u of [-1, 0]) at(u, v, h); else { for (let u = -3; u <= 1; u++) for (let v = -5; v <= -3; v++) at(u, v, h); for (const u of [-3, -1, 1]) at(u, -6, h); at(-4, -4, h); at(-4, -2, h); } }
  else if (st !== 'bald') {
    for (let u = -3; u <= 2; u++) { at(u, -3, h); if (st !== 'buzz') at(u, -4, h); }
    if (st !== 'buzz') {
      if (front) { at(-3, -2, h); at(2, -2, h); at(-3, -1, h); at(2, -1, h); at(-2, -2, h); }
      else { for (let v = -2; v <= 0; v++) { at(-3, v, h); at(-2, v, h); } at(-1, -2, h); at(0, -2, h); }
    } else if (!front) { at(-3, -2, h); at(-3, -1, h); }
    if (st === 'long') for (let v = -2; v <= 4; v++) { at(front ? -4 : -4, v, h); at(-3, v, h); if (front) { at(3, v, h); at(2, v, h); } }
    if (st === 'tail') { if (front) { at(3, -3, h); at(4, -2, h); at(4, -1, h); at(4, 0, h); } else { at(-4, -2, h); at(-5, -1, h); at(-5, 0, h); at(-5, 1, h); } }
    const col = (us, a, b) => { for (const u of us) for (let v = a; v <= b; v++) at(u, v, h); };
    if (st === 'spiky') { for (const [u, v] of [[-3, -5], [-1, -5], [-1, -6], [1, -5], [front ? 3 : 2, -5], [-4, -3], [-4, -1], ...(front ? [[3, -3], [3, -1]] : [[3, -4], [-5, -4]])]) at(u, v, h); }
    if (st === 'part') { for (let u = -2; u <= 1; u++) at(u, -5, h); if (front) { at(-1, -2, h); at(-3, 0, h); at(1, -2, 'skin'); } else { at(1, -2, h); at(-4, -3, h); } }
    if (st === 'quiff') { for (let u = front ? -3 : -1; u <= 3; u++) at(u, -5, h); for (let u = front ? -2 : 1; u <= (front ? 2 : 3); u++) at(u, -6, h); at(3, -4, h); }
    if (st === 'mullet') { if (front) col([-4, 3], 0, 4); else { col([-4], -2, 4); col([-3], 1, 3); col([-5], 2, 4); } }
    if (st === 'afro') for (let u = -6; u <= 5; u++) for (let v = -8; v <= 1; v++) if (((u + .5) / 5.6) ** 2 + ((v + 3.4) / 4.9) ** 2 <= 1 && (front ? u < -2 || u > 1 || v < -2 : u < -1 || v < -2)) at(u, v, h);
    if (st === 'dreads') { if (front) { col([-4, 3], -3, 4); col([-5, 4], -1, 2); } else { col([-3], 0, 4); col([-5], -2, 4); col([-4], -3, 1); } for (const u of [-3, -1, 1]) at(u, -5, h); }
    if (st === 'bob') { if (front) { col([-4, 3], -3, 2); col([-3, 2], -1, 1); } else { col([-4, -3, -2], -3, 2); at(-1, -1, h); } }
    if (st === 'bun') { const m = front ? -1 : -4; for (let u = m - 1; u <= m + 2; u++) for (let v = -7; v <= -5; v++) if (v > -7 || (u >= m && u <= m + 1)) at(u, v, h); }
    if (st === 'braids') { if (front) { col([-4, 3], -1, 4); at(-4, 5, 'plate'); at(3, 5, 'plate'); at(-4, 6, h); at(3, 6, h); } else { col([-4], -1, 4); at(-4, 5, 'plate'); at(-4, 6, h); } }
    if (st === 'pigtails') { if (front) { col([-5, 4], -4, 0); col([-6, 5], -3, 2); at(-4, -3, 'plate'); at(3, -3, 'plate'); } else { col([-5], -5, 0); col([-6], -4, 2); at(-4, -4, 'plate'); } }
    if (st === 'curly') { [[-4, -3], [-3, -5], [-1, -5], [1, -5], [3, -3], [-4, -1]].forEach(([u, v]) => at(u, v, h)); }
  }
  if (look.beard) { if (front) { for (let u = -3; u <= 2; u++) at(u, 2, h); at(-3, 1, h); at(2, 1, h); at(-1, 3, h); at(0, 3, h); } else { for (let u = -1; u <= 2; u++) at(u, 2, h); at(-1, 1, h); at(2, 1, h); at(0, 3, h); } }
}
// Hats and anything else worn on the head. The 16-bit look uses these too.
export function drawGear(at, look, front, away) {
  if (look.hat === 'ice') { // a hockey helmet: team colour, a white stripe, and down over the ears
    const fill = (v, a, b, c = 'shirt') => { for (let u = a; u <= b; u++) at(u, v, c); }, low = away ? 0 : front ? -3 : -2;
    fill(-6, -2, 1); fill(-5, -3, 2); for (let v = -4; v <= low; v++) fill(v, -4, away || front ? 3 : v < -2 ? 3 : -1);
    if (away) fill(1, -3, 2, 'ink'); else if (front) for (const u of [-4, 3]) { at(u, -2, 'shirt'); at(u, -1, 'shirt'); at(u, 0, 'ink'); at(u, 1, 'ink'); } else { for (let v = -1; v <= 1; v++) fill(v, -4, -2); at(-3, 0, 'ink'); at(-1, 2, 'ink'); at(-2, 2, 'ink'); }
    for (let v = -6; v <= (away ? 0 : -4); v++) if (front) { at(-1, v, 'white'); at(0, v, 'white'); } if (!front) { fill(-5, -2, 1, 'white'); } return;
  }
  const top = look.hat ? '' : look.top, fit = look.hat || top ? '' : look.fit, row = (v, a, b, c) => { for (let u = a; u <= b; u++) at(u, v, c); };
  if (look.fit === 'band') { for (let u = -3; u <= 2; u++) at(u, -2, 'extra'); if (!front) { at(-4, -1, 'extra'); at(-5, 0, 'extra'); } }
  if (look.fit === 'ninja') { for (let u = -3; u <= 2; u++) { at(u, -3, 'extra'); at(u, -2, 'extra'); at(u, 1, 'extra'); at(u, 2, 'extra'); at(u, 3, 'extra'); at(u, -4, 'extra'); } at(-4, -2, 'plate'); at(-5, -1, 'plate'); }
  if (look.fit === 'space') for (let v = -4; v <= 3; v++) for (let u = -4; u <= 3; u++) if (v === -4 || v === 3 || u === -4 || (u === 3 && (v < -1 || v > 1))) at(u, v, 'white');
  if (fit === 'crown') { for (let u = -3; u <= 2; u++) { at(u, -4, 'plate'); at(u, -5, 'plate'); } at(-3, -6, 'plate'); at(-1, -6, 'plate'); at(0, -6, 'plate'); at(2, -6, 'plate'); at(-1, -5, 'santa'); at(0, -5, 'santa'); }
  if (top === 'cap') { row(-3, -3, 2, 'santa'); row(-4, -3, 2, 'santa'); row(-5, -2, 1, 'santa'); if (front) row(-2, -3, 2, 'white'); else row(-3, 3, 5, 'santa'); }
  if (top === 'beanie') { row(-3, -4, 3, 'white'); row(-4, -3, 2, 'water'); row(-5, -3, 2, 'water'); row(-6, -2, 1, 'water'); row(-7, -1, 0, 'white'); }
  if (top === 'phones') { row(-5, -3, 2, 'ink'); if (front) for (const u of [-4, 3]) { at(u, -4, 'ink'); at(u, -3, 'ink'); for (let v = -2; v <= 1; v++) at(u, v, 'lime'); } else { for (let v = -4; v <= -2; v++) at(-1, v, 'ink'); for (let v = -1; v <= 1; v++) row(v, -2, -1, 'lime'); } }
  if (top === 'cowboy') { row(-3, -6, 5, 'bat'); at(-6, -4, 'bat'); at(5, -4, 'bat'); row(-4, -3, 2, 'santa'); row(-5, -3, 2, 'bat'); row(-6, -3, 2, 'bat'); row(-7, -3, -2, 'bat'); row(-7, 1, 2, 'bat'); }
  if (top === 'flower') { row(-3, -4, 3, 'leaf'); row(-4, -4, 3, 'leaf'); for (const [u, c] of [[-4, 'party'], [-1, 'white'], [2, 'plate']]) { at(u, -4, c); at(u + 1, -4, c); at(u, -5, c); at(u + 1, -5, c); } }
  if (top === 'top') { row(-3, -5, 4, 'ink'); row(-4, -3, 2, 'santa'); for (let v = -8; v <= -5; v++) row(v, -3, 2, 'ink'); }
  if (top === 'pirate') { row(-3, -5, 4, 'plate'); row(-4, -5, 4, 'ink'); row(-5, -4, 3, 'ink'); row(-6, -2, 1, 'ink'); row(-5, -1, 0, 'white'); row(-6, -1, 0, 'white'); }
  if (top === 'viking') { row(-3, -4, 3, 'plate'); row(-4, -3, 2, 'metal'); row(-5, -3, 2, 'metal'); row(-6, -1, 0, 'metal'); for (const [a, b] of [[-4, -5], [3, 4]]) { at(a, -4, 'white'); at(b, -5, 'white'); at(b, -6, 'white'); at(b, -7, 'white'); at(b, -4, 'white'); } }
  if (top === 'wizard') { row(-3, -5, 4, 'water'); row(-4, -3, 2, 'plate'); row(-5, -3, 2, 'water'); row(-6, -2, 1, 'water'); row(-7, -2, 0, 'water'); row(-8, -1, 0, 'water'); at(-2, -5, 'white'); at(0, -6, 'white'); }
  if (top === 'halo') { row(-7, -2, 1, 'plate'); at(-3, -6, 'plate'); at(2, -6, 'plate'); row(-5, -2, 1, 'plate'); }
  if (look.hat === 'witch') { for (let u = -5; u <= 4; u++) at(u, -3, 'witch'); for (let u = -3; u <= 2; u++) at(u, -4, 'bball'); for (let u = -3; u <= 1; u++) at(u, -5, 'witch'); for (let u = -3; u <= 0; u++) at(u, -6, 'witch'); at(-4, -7, 'witch'); at(-3, -7, 'witch'); }
  if (look.hat === 'party') { for (let u = -3; u <= 2; u++) at(u, -4, u % 2 ? 'plate' : 'party'); for (let u = -2; u <= 1; u++) at(u, -5, u % 2 ? 'party' : 'plate'); at(-1, -6, 'plate'); at(0, -6, 'party'); at(-1, -7, 'white'); at(0, -7, 'white'); }
  if (look.hat === 'santa') { // brim, cone, then the tip flopping behind with a bobble
    for (let u = -3; u <= 2; u++) { at(u, -4, 'santa'); at(u, -3, 'white'); } at(-4, -3, 'white'); at(3, -3, 'white');
    for (let u = -3; u <= 1; u++) at(u, -5, 'santa'); for (let u = -4; u <= 0; u++) at(u, -6, 'santa');
    at(-5, -5, 'santa'); at(-4, -5, 'santa'); at(-5, -4, 'white'); at(-6, -4, 'white'); at(-5, -3, 'white'); at(-6, -3, 'white');
  }
}
function drawEyes(at, look, front) {
  if (look.glasses) for (let u = front ? -3 : -1; u <= 2; u++) at(u, 0, 'glass');
  if (front) { at(-2, 0, look.glasses ? 'lens' : 'eye'); at(1, 0, look.glasses ? 'lens' : 'eye'); } else at(1, 0, look.glasses ? 'lens' : 'eye');
}

function raster(f, look, front) {
  const g = new Map();
  const px = (x, y, c) => { x = Math.round(x); y = Math.round(y); if (x >= 0 && y >= 0 && x < N && y < N) g.set(y * N + x, c); };
  const line = (a, b, c, w = 1) => {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1])) * 1.5)), o = (w - 1) / 2;
    for (let i = 0; i <= n; i++) { const x = a[0] + (b[0] - a[0]) * i / n, y = a[1] + (b[1] - a[1]) * i / n; for (let p = 0; p < w; p++) for (let q = 0; q < w; q++) px(x + p - o, y + q - o, c); }
  };
  const rect = (x, y, w, h, c) => { for (let i = 0; i < w; i++) for (let j = 0; j < h; j++) px(x + i, y + j, c); };
  const disc = (x, y, r, c) => { for (let i = -r; i <= r; i++) for (let j = -r; j <= r; j++) if (i * i + j * j <= r * r + r * .6) px(x + i, y + j, c); };
  const kit = list => (list || []).forEach(([k, ...a]) => {
    if (k === 'plate') { disc(a[0], a[1], 4, 'plate'); disc(a[0], a[1], 2, 'plate2'); px(a[0], a[1], 'metal'); }
    else if (k === 'db') { rect(a[0] - 3, a[1] - 1, 7, 1, 'metal'); rect(a[0] - 3, a[1] - 2, 2, 3, 'plate'); rect(a[0] + 2, a[1] - 2, 2, 3, 'plate'); }
    else if (k === 'line') line([a[0], a[1]], [a[2], a[3]], a[4], a[5]);
    else if (k === 'rect') rect(...a);
    else if (k === 'ring') { const [x, y, q, c] = a; for (let t = 0; t < 60; t++) px(x + q * Math.cos(t / 30 * Math.PI), y + q * Math.sin(t / 30 * Math.PI), c); }
    else if (k === 'hat' && look.hat) return;
    else if (k === 'hat') { rect(a[0] - 3, a[1], 6, 3, 'white'); rect(a[0] - 4, a[1] - 3, 8, 3, 'white'); rect(a[0] - 2, a[1] - 4, 5, 1, 'white'); rect(a[0] - 3, a[1] + 2, 6, 1, 'white2'); }
    else if (k === 'disc') disc(...a);
    else if (k === 'arc') { const [x, y, rx, ry, c] = a; for (let t = 0; t <= 60; t++) px(x + rx * Math.cos(Math.PI * t / 60), y + ry * Math.sin(Math.PI * t / 60), c); }
  });
  const leg = (h, k, ft, far) => {
    line(h, k, far ? 'shorts2' : 'shorts', 2); line(k, ft, (look.shorts ? 'skin' : 'shorts') + (far ? '2' : ''), 2); line(h, [(h[0] + k[0]) / 2, (h[1] + k[1]) / 2], far ? 'shorts2' : 'shorts', 3);
    if (f.ice) { line(h, k, far ? 'shorts2' : 'shorts', 3); line([k[0], k[1] + 1], ft, far ? 'shirt2' : 'shirt', 2); const m = Math.round((k[1] + ft[1]) / 2); rect(Math.round((k[0] + ft[0]) / 2 - .5), m, 2, 1, 'white'); rect(Math.round(ft[0] - .5), 29, 3, 2, 'ink'); rect(Math.round(ft[0] - 1.5), 31, 5, 1, 'metal2'); return; }
    const [dx, dy] = f.toe || [1, 0];
    line(ft, [ft[0] + dx * (front ? 0 : 2), ft[1] + dy * 2], 'shoe', 2);
  };
  const arm = (s, e, w, far) => { if (f.ice) { line(s, e, far ? 'shirt2' : 'shirt', 3); line(e, w, far ? 'shirt2' : 'shirt', 2); rect(Math.round(e[0] - 1), Math.round(e[1] - 1), 3, 1, 'white'); rect(Math.round(w[0] - 1), Math.round(w[1] - 1), 3, 3, 'ink'); return; } line(s, e, far ? 'skin2' : 'skin', 2); line(e, w, far ? 'skin2' : 'skin', 2); line(s, [(s[0] * 3 + e[0]) / 4, (s[1] * 3 + e[1]) / 4], look.fem ? far ? 'skin2' : 'skin' : far ? 'shirt2' : 'shirt', 2); };

  kit(f.behind);
  if (f.none) return g;
  if (look.fit === 'cape' && !f.ice) { const a = front ? [f.S[0], f.S[1]] : [f.S[0] - 1, f.S[1]], b = front ? [f.S2[0], f.S2[1]] : a, dx = front ? 0 : -3; line(a, [f.H[0] - 2 + dx, f.H[1] + 5], 'santa', 3); line([(a[0] + b[0]) / 2, a[1]], [(f.H[0] + (f.H2 || f.H)[0]) / 2 + dx, f.H[1] + 5], 'santa', front ? 5 : 3); line(b, [(f.H2 || f.H)[0] + 2 + dx, f.H[1] + 5], 'santa', 3); }
  if (f.K2) leg(f.H2 || f.H, f.K2, f.F2, !front);
  leg(f.H, f.K, f.F);
  if (front) { const y0 = f.S[1] - 1, y1 = f.H[1]; for (let y = y0; y <= y1; y++) { const inset = (y > y0 + 4 ? 1 : 0) + (look.fem && (y === y0 || y > y0 + 3) ? 1 : 0); rect(f.S[0] + inset, y, f.S2[0] - f.S[0] + 1 - inset * 2, 1, 'shirt'); } rect(f.H[0] - 1, y1, f.H2[0] - f.H[0] + 3, 2, 'shorts'); if (look.fem) rect(f.H[0] - 2, y1 + 1, f.H2[0] - f.H[0] + 6, 1, 'shorts'); }
  else line(f.S, f.H, 'shirt', look.fem ? 3 : 4);
  if (f.ice) { const y = f.H[1], x0 = f.S[0], w = f.S2[0] - x0 + 1, m = x0 + w / 2 - 1; rect(x0, f.S[1] - 1, w, y - f.S[1] + 3, 'shirt'); rect(x0, y, w, 1, 'white'); if (f.turned === 'away' && !f.plain) { rect(m, f.S[1] + 1, 2, 4, 'white'); rect(m - 1, f.S[1] + 2, 4, 2, 'white'); } }
  if (look.fit === 'stripe' && !f.ice) { if (front) for (let y = f.S[1] + 1; y < f.H[1]; y += 3) rect(f.S[0] + 2, y, f.S2[0] - f.S[0] - 3, 1, 'extra'); else line([f.S[0], f.S[1] + 1], f.H, 'extra', 1); }
  const turn = HEADS[f.face || 'up'], at = (u, v, c) => { const [x, y] = turn(u, v); px(f.D[0] + x, f.D[1] + y, c); };
  const looks = front || !!f.turned; drawFace(at, look, looks); if (f.turned === 'away') for (let u = -3; u <= 2; u++) for (let v = -3; v <= 1; v++) at(u, v, look.style === 'bald' ? 'skin' : 'hair'); drawGear(at, look, looks, f.turned === 'away'); if (f.turned !== 'away') drawEyes(at, look, looks);
  arm(f.S, f.E, f.W);
  if (f.E2) arm(f.S2 || f.S, f.E2, f.W2);
  kit(f.kit);
  return f.flip ? new Map([...g].map(([k, c]) => [k - k % N + N - 1 - k % N, c])) : g;
}

/* ---------- pose helpers ---------- */
const stand = { S: [14, 12], H: [14, 19], K: [14, 24], F: [13, 29], D: [15, 7] };
const seat = { S: [11, 14], H: [11, 22], K: [17, 22], F: [17, 29], D: [12, 9] };
const front = (o = {}) => { const d = o.dy || 0; return { S: [12, 13 + d], S2: [19, 13 + d], H: [14, 20 + d], H2: [18, 20 + d], K: [13, 25 + d], K2: [19, 25 + d], F: [13, 29 + d], F2: [19, 29 + d], D: [16, 8 + d], ...o }; };
const mirror = ([x, y]) => [31 - x, y];
const both = (E, W) => ({ E, W, E2: mirror(E), W2: mirror(W) });
const floor = ['rect', 0, 31, 32, 1, 'floor'];
const bench = ['rect', 4, 22, 18, 2, 'pad'], bl = ['rect', 6, 24, 1, 7, 'metal2'], br = ['rect', 19, 24, 1, 7, 'metal2'];
const chair = [['rect', 6, 25, 10, 2, 'pad'], ['rect', 10, 27, 2, 4, 'metal2'], ['line', 7, 13, 7, 25, 'pad', 2]];
const tower = (w, top) => [['rect', 27, 1, 1, 30, 'metal2'], ['rect', 30, 1, 1, 30, 'metal2'], ['rect', 28, w, 2, 6, 'plate'], ...(top ? [['rect', 18, 1, 13, 1, 'metal2']] : [])];
const cable = (x, y, W) => ['line', x, y, W[0], W[1], 'metal'];
const P = (base, o) => ({ ...base, ...o });

const benchBody = { S: [10, 20], H: [18, 20], K: [24, 19], F: [24, 29], D: [5, 19], face: 'back' };
const incline = { S: [10, 15], H: [16, 23], K: [22, 21], F: [23, 29], D: [9, 9] };
const inclineKit = [['line', 6, 13, 14, 26, 'pad', 2], ['rect', 13, 26, 8, 2, 'pad'], ['rect', 16, 28, 1, 3, 'metal2']];
const prone = { S: [16, 12], H: [10, 21], K: [8, 26], F: [5, 29], D: [19, 7] };
const proneKit = [['line', 21, 14, 14, 25, 'pad', 2], ['rect', 18, 21, 1, 10, 'metal2'], ['rect', 14, 30, 9, 1, 'metal2']];
const pressFrame = y => [['rect', 1, 3, 1, 28, 'metal2'], ['rect', 4, 3, 1, 28, 'metal2'], ['rect', 2, y, 2, 6, 'plate'], ['rect', 1, 30, 18, 1, 'metal2'], ['line', 1, 3, 18, 1, 'metal2', 1], ['line', 7, 3, 11, 29, 'metal2', 1], ['line', 9, 12, 11, 24, 'pad', 2], ['rect', 10, 25, 9, 2, 'pad'], ['rect', 14, 27, 2, 3, 'metal2']];
const flyFrame = y => [['rect', 7, 1, 18, 2, 'metal2'], ['rect', 15, 3, 2, 5, 'metal2'], ['rect', 24, 3, 1, 27, 'metal2'], ['rect', 28, 3, 1, 27, 'metal2'], ['rect', 24, 2, 5, 1, 'metal2'], ['rect', 25, y, 3, 6, 'plate'], ['rect', 22, 30, 8, 1, 'metal2'], ['rect', 11, 11, 10, 12, 'pad'], ['rect', 10, 24, 12, 2, 'pad'], ['rect', 15, 26, 2, 5, 'metal2']];
const press = [['line', 9, 30, 29, 10, 'metal2'], ['line', 3, 17, 8, 27, 'pad', 2], ['rect', 7, 27, 6, 2, 'pad']];
const barFront = y => [['rect', 3, y, 26, 1, 'metal'], ['rect', 3, y - 3, 2, 7, 'plate'], ['rect', 27, y - 3, 2, 7, 'plate'], ['rect', 1, y - 2, 2, 5, 'plate2'], ['rect', 29, y - 2, 2, 5, 'plate2']];

const POSES = {
  bench: [
    P(benchBody, { behind: [bench, bl, br], E: [11, 15], W: [11, 11], kit: [['plate', 11, 9]] }),
    P(benchBody, { behind: [bench, bl, br], E: [14, 19], W: [11, 17], kit: [['plate', 11, 15]] })],
  decline: [
    P(benchBody, { behind: [['line', 4, 26, 21, 20, 'pad', 2], bl, br], S: [10, 21], H: [18, 18], D: [5, 22], K: [24, 19], F: [23, 25], E: [12, 16], W: [12, 12], kit: [['plate', 12, 10]] }),
    P(benchBody, { behind: [['line', 4, 26, 21, 20, 'pad', 2], bl, br], S: [10, 21], H: [18, 18], D: [5, 22], K: [24, 19], F: [23, 25], E: [15, 19], W: [12, 18], kit: [['plate', 12, 16]] })],
  'incline-db': [
    P(incline, { behind: inclineKit, E: [14, 12], W: [16, 7], kit: [['db', 16, 6]] }),
    P(incline, { behind: inclineKit, E: [15, 19], W: [17, 14], kit: [['db', 17, 13]] })],
  'cs-row': [
    P(prone, { behind: proneKit, E: [18, 17], W: [18, 22], kit: [['db', 18, 23]] }),
    P(prone, { behind: proneKit, E: [10, 13], W: [14, 17], kit: [['db', 14, 18]] })],
  pulldown: [
    P(seat, { behind: [...chair.slice(0, 2), ...tower(24, 1), cable(18, 1, [18, 6])], E: [15, 10], W: [17, 7], kit: [['line', 13, 6, 23, 6, 'metal'], ['rect', 15, 19, 5, 2, 'pad']] }),
    P(seat, { behind: [...chair.slice(0, 2), ...tower(13, 1), cable(18, 1, [18, 14])], S: [10, 14], E: [11, 19], W: [16, 15], kit: [['line', 12, 14, 22, 14, 'metal'], ['rect', 15, 19, 5, 2, 'pad']] })],
  lateral: [
    front({ ...both([10, 17], [10, 21]), kit: [['db', 9, 22], ['db', 22, 22]] }),
    front({ ...both([8, 13], [4, 13]), kit: [['db', 4, 13], ['db', 27, 13]] })],
  pushdown: [
    P(stand, { behind: [...tower(24, 1), cable(20, 1, [20, 13])], E: [14, 17], W: [19, 14], kit: [['line', 18, 13, 22, 13, 'metal', 1]] }),
    P(stand, { behind: [...tower(15, 1), cable(20, 1, [19, 21])], E: [14, 17], W: [18, 21], kit: [['line', 17, 21, 21, 21, 'metal', 1]] })],
  squat: [
    P(stand, { E: [17, 16], W: [15, 12], kit: [['plate', 11, 12]], D: [16, 7] }),
    P(stand, { S: [14, 17], H: [8, 23], K: [17, 22], F: [13, 29], D: [17, 12], E: [18, 20], W: [15, 17], kit: [['plate', 11, 16]] })],
  rdl: [
    P(stand, { E: [15, 17], W: [17, 21], kit: [['plate', 18, 21]] }),
    P(stand, { S: [17, 16], H: [8, 18], K: [12, 23], F: [12, 29], D: [22, 14], E: [17, 20], W: [17, 24], kit: [['plate', 17, 25]] })],
  'leg-press': [
    { S: [7, 18], H: [10, 24], D: [7, 13], K: [16, 20], F: [21, 16], toe: [0, -1], E: [8, 23], W: [12, 26], behind: press, kit: [['line', 20, 11, 27, 18, 'metal', 2], ['plate', 26, 12]] },
    { S: [7, 18], H: [10, 24], D: [7, 13], K: [14, 17], F: [17, 20], toe: [0, -1], E: [8, 23], W: [12, 26], behind: press, kit: [['line', 16, 15, 23, 22, 'metal', 2], ['plate', 22, 16]] }],
  'leg-curl': [
    { S: [9, 19], H: [17, 19], D: [4, 18], face: 'prone', K: [22, 20], F: [28, 20], toe: [0, 1], E: [9, 24], W: [6, 26], behind: [bench, bl, br], kit: [['disc', 27, 17, 1, 'pad']] },
    { S: [9, 19], H: [17, 19], D: [4, 18], face: 'prone', K: [23, 20], F: [22, 12], toe: [1, 0], E: [9, 24], W: [6, 26], behind: [bench, bl, br], kit: [['disc', 19, 13, 1, 'pad']] }],
  calf: [
    P(stand, { F: [14, 27], S: [14, 11], H: [14, 18], K: [14, 23], D: [15, 6], toe: [1, -.5], E: [14, 15], W: [14, 19], kit: [['db', 14, 20], ['rect', 15, 28, 8, 3, 'pad']] }),
    P(stand, { F: [14, 23], S: [14, 10], H: [14, 16], K: [14, 20], D: [15, 5], toe: [1, 1.5], E: [14, 12], W: [14, 16], kit: [['db', 14, 17], ['rect', 15, 28, 8, 3, 'pad']] })],
  crunch: [
    { S: [12, 15], H: [11, 22], K: [13, 28], F: [6, 29], toe: [-1, 0], D: [13, 10], E: [17, 13], W: [17, 9], behind: [...tower(24, 1), cable(20, 1, [18, 8])], kit: [['line', 16, 8, 19, 8, 'metal', 1]] },
    { S: [16, 20], H: [10, 21], K: [13, 28], F: [6, 29], toe: [-1, 0], D: [20, 23], face: 'curl', E: [21, 19], W: [20, 17], behind: [...tower(16, 1), cable(20, 1, [20, 16])], kit: [['line', 18, 16, 22, 16, 'metal', 1]] }],
  ohp: [
    front({ ...both([10, 17], [10, 13]), kit: barFront(12) }),
    front({ ...both([10, 9], [10, 5]), kit: barFront(3) })],
  pullup: [
    front({ dy: 0, S: [12, 14], S2: [19, 14], D: [16, 9], ...both([9, 9], [9, 4]), K: [14, 25], K2: [18, 25], F: [14, 29], F2: [18, 29], behind: [['rect', 2, 2, 28, 1, 'metal'], ['rect', 1, 1, 1, 31, 'metal2'], ['rect', 30, 1, 1, 31, 'metal2']] }),
    front({ S: [12, 10], S2: [19, 10], D: [16, 5], H: [14, 16], H2: [18, 16], ...both([8, 10], [9, 4]), K: [14, 21], K2: [18, 21], F: [14, 25], F2: [18, 25], behind: [['rect', 2, 2, 28, 1, 'metal'], ['rect', 1, 1, 1, 31, 'metal2'], ['rect', 30, 1, 1, 31, 'metal2']] })],
  'chest-press': [ // the arm hangs from a pivot above the head, with the frame and weights behind the seat
    { S: [12, 14], H: [14, 22], D: [13, 9], K: [20, 22], F: [21, 29], E: [10, 18.5], W: [17, 17], kit: [['line', 17.5, 14, 17.5, 19, 'metal', 1]], behind: [...pressFrame(24), ['line', 18, 1, 17.5, 15, 'metal', 1]] },
    { S: [12, 14], H: [14, 22], D: [13, 9], K: [20, 22], F: [21, 29], E: [17.5, 15.5], W: [23, 16], kit: [['line', 23.5, 13, 23.5, 18, 'metal', 1]], behind: [...pressFrame(15), ['line', 18, 1, 23.5, 14, 'metal', 1]] }],
  'pec-fly': [ // seen from the front: arms open wide, then the handles meet before the chest
    { S: [12, 14], S2: [19, 14], H: [14, 22], H2: [18, 22], D: [16, 9], K: [11, 24], K2: [21, 24], F: [11, 29], F2: [21, 29], E: [7.5, 16], W: [3.5, 15], E2: [23.5, 16], W2: [27.5, 15], kit: [['line', 3.0, 12, 3.0, 18, 'metal', 1], ['line', 28.0, 12, 28.0, 18, 'metal', 1]], behind: [...flyFrame(24), ['line', 8, 2, 3.0, 12, 'metal', 1], ['line', 23, 2, 28.0, 12, 'metal', 1]] },
    { S: [12, 14], S2: [19, 14], H: [14, 22], H2: [18, 22], D: [16, 9], K: [11, 24], K2: [21, 24], F: [11, 29], F2: [21, 29], E: [9, 18], W: [14, 17], E2: [22, 18], W2: [17, 17], kit: [['line', 13.5, 14, 13.5, 20, 'metal', 1], ['line', 17.5, 14, 17.5, 20, 'metal', 1]], behind: [...flyFrame(17), ['line', 8, 2, 13.5, 14, 'metal', 1], ['line', 23, 2, 17.5, 14, 'metal', 1]] }],
  dips: [
    { S: [14, 11], H: [14, 18], K: [14, 23], F: [9, 26], D: [15, 6], E: [13, 14], W: [13, 17], behind: [['rect', 5, 18, 18, 1, 'metal'], ['rect', 6, 19, 1, 12, 'metal2'], ['rect', 21, 19, 1, 12, 'metal2']], kit: [['disc', 17, 22, 2, 'plate']] },
    { S: [15, 14], H: [14, 21], K: [14, 26], F: [9, 28], D: [17, 9], E: [9, 14], W: [13, 17], behind: [['rect', 5, 18, 18, 1, 'metal'], ['rect', 6, 19, 1, 12, 'metal2'], ['rect', 21, 19, 1, 12, 'metal2']], kit: [['disc', 17, 26, 2, 'plate']] }],
  'cable-row': [
    { S: [11, 16], H: [8, 23], K: [15, 20], F: [20, 24], toe: [0, -1], D: [13, 11], E: [15, 18], W: [19, 17], behind: [['rect', 3, 26, 13, 2, 'pad'], ['rect', 8, 28, 1, 3, 'metal2'], ['line', 23, 20, 23, 28, 'metal', 1], ...tower(24), cable(27, 17, [20, 17])], kit: [['rect', 20, 15, 1, 5, 'metal']] },
    { S: [8, 15], H: [8, 23], K: [15, 20], F: [20, 24], toe: [0, -1], D: [8, 10], E: [4, 19], W: [11, 19], behind: [['rect', 3, 26, 13, 2, 'pad'], ['rect', 8, 28, 1, 3, 'metal2'], ['line', 23, 20, 23, 28, 'metal', 1], ...tower(14), cable(27, 17, [12, 18])], kit: [['rect', 12, 16, 1, 5, 'metal']] }],
  'face-pull': [
    P(stand, { behind: [...tower(24), cable(27, 8, [21, 10])], E: [18, 12], W: [21, 10], D: [14, 7], kit: [['rect', 21, 9, 2, 3, 'metal']] }),
    P(stand, { behind: [...tower(14), cable(27, 8, [18, 8])], S: [13, 12], E: [7, 11], W: [11, 5], D: [14, 7], kit: [['line', 12, 5, 19, 8, 'metal'], ['line', 12, 10, 19, 8, 'metal']] })],
  curl: [
    P(stand, { E: [14, 17], W: [16, 21], kit: [['db', 17, 22]] }),
    P(stand, { E: [14, 17], W: [19, 13], kit: [['db', 20, 12]] })],
  'trap-bar': [
    P(stand, { S: [15, 15], H: [7, 21], K: [16, 22], F: [13, 29], D: [19, 11], E: [15, 20], W: [15, 25], kit: [['line', 8, 25, 23, 25, 'metal'], ['plate', 15, 26]] }),
    P(stand, { E: [14, 17], W: [14, 21], kit: [['line', 7, 21, 22, 21, 'metal'], ['plate', 14, 22]] })],
  'split-squat': [
    { S: [13, 11], H: [13, 18], K: [18, 23], F: [18, 29], K2: [10, 24], F2: [5, 22], D: [14, 6], E: [13, 15], W: [13, 19], behind: [['rect', 1, 24, 8, 2, 'pad'], ['rect', 4, 26, 1, 5, 'metal2']], kit: [['db', 13, 20]] },
    { S: [12, 15], H: [11, 22], K: [19, 23], F: [18, 29], K2: [10, 28], F2: [5, 22], D: [13, 10], E: [12, 19], W: [12, 23], behind: [['rect', 1, 24, 8, 2, 'pad'], ['rect', 4, 26, 1, 5, 'metal2']], kit: [['db', 12, 24]] }],
  'leg-ext': [
    P(seat, { behind: chair, E: [9, 18], W: [12, 23], kit: [['disc', 20, 27, 1, 'pad'], ['line', 17, 23, 21, 27, 'metal2']] }),
    P(seat, { behind: chair, F: [25, 20], toe: [0, -1], E: [9, 18], W: [12, 23], kit: [['disc', 24, 17, 1, 'pad']] })],
  'knee-raise': [
    { S: [13, 11], H: [13, 18], K: [13, 24], F: [12, 28], D: [16, 7], E: [12, 7], W: [12, 3], behind: [['rect', 4, 2, 18, 1, 'metal'], ['rect', 27, 1, 1, 31, 'metal2'], ['line', 21, 2, 27, 2, 'metal2']] },
    { S: [13, 11], H: [13, 18], K: [20, 17], F: [20, 23], D: [16, 7], E: [12, 7], W: [12, 3], behind: [['rect', 4, 2, 18, 1, 'metal'], ['rect', 27, 1, 1, 31, 'metal2'], ['line', 21, 2, 27, 2, 'metal2']] }],
};
const hands = both([9, 17], [7, 20]), handsUp = both([9, 15], [7, 18]);
POSES.skip = [
  front({ ...hands, behind: [['arc', 15.5, 20, 9, -19, 'rope']] }),
  front({ ...hands, kit: [['arc', 15.5, 20, 9, -5, 'rope']] }),
  front({ dy: -3, ...handsUp, F: [14, 25], F2: [18, 25], kit: [['arc', 15.5, 18, 9, 12, 'rope']] }),
  front({ ...hands, behind: [['arc', 15.5, 20, 9, 4, 'rope']] }),
];
// Pilates teaser: balance on the hips, legs and chest lifting into a V
const mat = [['rect', 1, 29, 30, 2, 'mat']];
POSES.teaser = [
  { S: [6, 22], H: [13, 26], K: [20, 24], F: [27, 22], toe: [1, -.3], D: [5, 16], E: [11, 21], W: [17, 20], behind: mat },
  { S: [9, 18], H: [14, 26], K: [20, 20], F: [25, 14], toe: [.7, -.9], D: [9, 12], E: [14, 16], W: [19, 13], behind: mat },
];
// More exercises: home, bodyweight and bands
const down = { S: [14, 17], H: [8, 23], K: [17, 22], F: [13, 29], D: [17, 12] }, bent = { S: [17, 16], H: [8, 18], K: [12, 23], F: [12, 29], D: [22, 14] };
const matK = [['rect', 1, 30, 30, 1, 'mat']], lying = { S: [9, 27], H: [16, 27], K: [21, 22], F: [22, 29], D: [4, 27], face: 'back' };
Object.assign(POSES, {
  goblet: [P(stand, { E: [17, 16], W: [18, 13], kit: [['db', 19, 13]] }), P(down, { E: [18, 20], W: [19, 17], kit: [['db', 20, 17]] })],
  'bw-squat': [P(stand, { E: [16, 16], W: [17, 20] }), P(down, { E: [19, 17], W: [24, 16] })],
  'hip-thrust': [
    { S: [8, 19], H: [14, 25], K: [22, 21], F: [22, 29], D: [5, 14], E: [11, 23], W: [14, 23], behind: [['rect', 1, 21, 8, 3, 'pad'], ['rect', 4, 24, 1, 7, 'metal2']], kit: [['plate', 15, 23]] },
    { S: [8, 19], H: [15, 19], K: [22, 20], F: [22, 29], D: [4, 16], E: [11, 21], W: [15, 18], behind: [['rect', 1, 21, 8, 3, 'pad'], ['rect', 4, 24, 1, 7, 'metal2']], kit: [['plate', 16, 17]] }],
  'glute-bridge': [P(lying, { E: [12, 28], W: [16, 28], behind: matK }), P(lying, { H: [16, 21], E: [12, 28], W: [16, 28], behind: matK })],
  'sl-bridge': [P(lying, { K2: [21, 24], F2: [27, 21], E: [12, 28], W: [16, 28], behind: matK }), P(lying, { H: [16, 21], K2: [22, 18], F2: [28, 14], E: [12, 28], W: [16, 28], behind: matK })],
  'db-rdl': [P(stand, { E: [15, 17], W: [17, 21], kit: [['db', 18, 21]] }), P(bent, { E: [17, 20], W: [17, 24], kit: [['db', 17, 25]] })],
  'db-bench': [P(benchBody, { behind: [bench, bl, br], E: [11, 15], W: [11, 10], kit: [['db', 11, 9]] }), P(benchBody, { behind: [bench, bl, br], E: [14, 19], W: [11, 16], kit: [['db', 11, 15]] })],
  pushup: [
    { S: [20, 20], H: [12, 23], K: [8, 26], F: [4, 28], toe: [0, .5], D: [25, 18], E: [20, 24], W: [20, 29] },
    { S: [20, 26], H: [12, 27], K: [8, 28], F: [4, 28], toe: [0, .5], D: [25, 25], E: [16, 24], W: [20, 29] }],
  'inc-pushup': [
    { S: [18, 15], H: [11, 20], K: [8, 24], F: [4, 28], toe: [0, .5], D: [21, 10], E: [21, 19], W: [23, 22], behind: [['rect', 21, 24, 9, 7, 'pad']] },
    { S: [20, 20], H: [12, 23], K: [8, 26], F: [4, 28], toe: [0, .5], D: [24, 16], E: [17, 21], W: [23, 22], behind: [['rect', 21, 24, 9, 7, 'pad']] }],
  pike: [
    { S: [18, 19], H: [12, 13], K: [9, 21], F: [6, 28], D: [18, 24], E: [21, 23], W: [23, 29] },
    { S: [19, 23], H: [12, 15], K: [9, 22], F: [6, 28], D: [20, 27], E: [17, 27], W: [23, 29] }],
  'db-row': [P(bent, { E: [17, 20], W: [17, 24], kit: [['db', 17, 25]] }), P(bent, { E: [12, 13], W: [15, 18], kit: [['db', 15, 19]] })],
  'band-row': [P(stand, { behind: [['rect', 29, 6, 1, 25, 'metal2'], ['line', 21, 14, 29, 14, 'rope']], E: [18, 14], W: [21, 14] }), P(stand, { behind: [['rect', 29, 6, 1, 25, 'metal2'], ['line', 16, 15, 29, 14, 'rope']], E: [9, 16], W: [15, 15] })],
  'band-pulldown': [P(stand, { behind: [['rect', 16, 1, 12, 1, 'metal2'], ['line', 21, 1, 20, 7, 'rope']], E: [17, 11], W: [20, 7] }), P(stand, { behind: [['rect', 16, 1, 12, 1, 'metal2'], ['line', 21, 1, 19, 17, 'rope']], E: [13, 17], W: [18, 17] })],
  superman: [
    { S: [17, 27], H: [11, 27], K: [7, 28], F: [3, 28], toe: [-.5, 0], D: [21, 25], E: [23, 28], W: [28, 28], behind: matK },
    { S: [17, 25], H: [11, 27], K: [7, 26], F: [3, 23], toe: [-.5, 0], D: [20, 20], E: [23, 23], W: [28, 20], behind: matK }],
  'db-press': [front({ ...both([9, 16], [9, 11]), kit: [['db', 9, 10], ['db', 22, 10]] }), front({ ...both([10, 9], [11, 4]), kit: [['db', 10, 3], ['db', 21, 3]] })],
  lunge: [P(stand, { E: [14, 16], W: [14, 20], kit: [['db', 14, 21]] }), { S: [14, 15], H: [14, 22], K: [20, 23], F: [20, 29], K2: [11, 28], F2: [5, 29], D: [15, 10], E: [14, 19], W: [14, 23], kit: [['db', 14, 24]] }],
  'bw-lunge': [P(stand, { E: [11, 16], W: [14, 19] }), { S: [14, 15], H: [14, 22], K: [20, 23], F: [20, 29], K2: [11, 28], F2: [5, 29], D: [15, 10], E: [11, 19], W: [14, 22] }],
  'step-up': [
    { S: [12, 12], H: [12, 19], K: [18, 19], F: [19, 23], K2: [11, 24], F2: [10, 29], D: [13, 7], E: [10, 16], W: [14, 18], behind: [['rect', 17, 25, 12, 6, 'pad']] },
    { S: [20, 9], H: [20, 16], K: [20, 20], F: [20, 23], K2: [23, 17], F2: [22, 21], D: [21, 4], E: [23, 12], W: [25, 9], behind: [['rect', 17, 25, 12, 6, 'pad']] }],
  'band-lateral': [front({ ...both([10, 17], [10, 21]), kit: [['line', 10, 22, 13, 29, 'rope'], ['line', 21, 22, 19, 29, 'rope']] }), front({ ...both([8, 13], [4, 13]), kit: [['line', 4, 14, 13, 29, 'rope'], ['line', 27, 14, 19, 29, 'rope']] })],
  'db-tri': [P(stand, { E: [12, 7], W: [13, 2], kit: [['db', 13, 2]] }), P(stand, { E: [13, 6], W: [8, 9], kit: [['db', 8, 10]] })],
  'band-curl': [P(stand, { E: [14, 17], W: [16, 21], kit: [['line', 16, 21, 15, 29, 'rope']] }), P(stand, { E: [14, 17], W: [19, 13], kit: [['line', 19, 13, 15, 29, 'rope']] })],
  'rear-fly': [front({ dy: 2, D: [16, 12], ...both([12, 20], [13, 24]), kit: [['db', 12, 25], ['db', 20, 25]] }), front({ dy: 2, D: [16, 12], ...both([8, 15], [4, 16]), kit: [['db', 4, 16], ['db', 27, 16]] })],
  'pull-apart': [front({ ...both([9, 16], [12, 14]), kit: [['line', 12, 14, 19, 14, 'rope']] }), front({ ...both([8, 14], [4, 14]), kit: [['line', 4, 14, 27, 14, 'rope']] })],
  'dead-bug': [P(lying, { K: [17, 21], F: [22, 21], E: [9, 23], W: [9, 19], behind: matK }), P(lying, { K: [21, 25], F: [27, 24], E: [6, 23], W: [3, 20], behind: matK })],
  'floor-crunch': [P(lying, { E: [8, 24], W: [5, 24], behind: matK }), P(lying, { S: [11, 22], D: [9, 17], face: 'up', E: [15, 21], W: [18, 22], behind: matK })],
});
Object.assign(POSES, { 'close-pushup': POSES.pushup, 'db-calf': POSES.calf, 'bw-calf': [P(stand, { E: [16, 15], W: [19, 16] }), P(stand, { S: [14, 10], H: [14, 17], K: [14, 22], F: [14, 26], toe: [1, 1.5], D: [15, 5], E: [16, 13], W: [19, 14] })] });

// Sports
const ball = (x, y, q, c) => ['disc', x, y, q, c], water = ['rect', 0, 24, 32, 7, 'water'];
const bike = [['ring', 7, 25, 5, 'metal'], ['ring', 25, 25, 5, 'metal'], ['line', 7, 25, 13, 18, 'plate'], ['line', 13, 18, 22, 17, 'plate'], ['line', 22, 17, 16, 25, 'plate'], ['line', 7, 25, 16, 25, 'plate'], ['line', 21, 14, 25, 25, 'plate'], ['line', 20, 14, 23, 14, 'metal']];
const rider = { S: [16, 9], H: [11, 16], D: [19, 5], E: [19, 13], W: [22, 13], behind: bike };
Object.assign(POSES, {
  football: [
    { S: [13, 12], H: [13, 19], K: [13, 24], F: [12, 29], K2: [9, 23], F2: [4, 25], D: [14, 7], E: [9, 15], W: [7, 18], E2: [17, 15], W2: [19, 12], kit: [ball(20, 28, 2, 'white'), ['rect', 20, 28, 1, 1, 'eye']] },
    { S: [12, 12], H: [13, 19], K: [18, 21], F: [22, 24], toe: [1, -.5], K2: [12, 24], F2: [11, 29], D: [13, 7], E: [15, 16], W: [18, 14], E2: [8, 14], W2: [5, 12], kit: [ball(28, 15, 2, 'white'), ['rect', 28, 15, 1, 1, 'eye']] }],
  cricket: [
    { S: [13, 13], H: [11, 19], K: [14, 24], F: [15, 29], K2: [9, 24], F2: [8, 29], D: [15, 8], E: [10, 15], W: [8, 12], behind: [['rect', 2, 21, 1, 10, 'metal'], ['rect', 4, 21, 1, 10, 'metal']], kit: [['line', 8, 11, 5, 3, 'bat', 2], ball(28, 10, 1, 'shirt')] },
    { S: [13, 13], H: [11, 19], K: [15, 24], F: [18, 29], K2: [9, 24], F2: [7, 29], D: [15, 8], E: [15, 18], W: [18, 19], behind: [['rect', 2, 21, 1, 10, 'metal'], ['rect', 4, 21, 1, 10, 'metal']], kit: [['line', 19, 20, 25, 26, 'bat', 2], ball(29, 22, 1, 'shirt')] }],
  running: [
    { S: [15, 11], H: [14, 18], K: [19, 21], F: [18, 27], K2: [11, 23], F2: [5, 24], D: [17, 6], E: [11, 14], W: [13, 17], E2: [18, 15], W2: [21, 12] },
    { S: [15, 10], H: [14, 17], K: [15, 23], F: [11, 28], K2: [19, 20], F2: [20, 26], D: [17, 5], E: [18, 14], W: [21, 11], E2: [11, 13], W2: [12, 17] }],
  cycling: [P(rider, { K: [17, 20], F: [16, 27], K2: [17, 17], F2: [17, 22] }), P(rider, { K: [18, 17], F: [16, 22], K2: [16, 21], F2: [15, 27] })],
  swimming: [
    { S: [17, 22], H: [10, 23], K: [6, 24], F: [2, 22], toe: [-.5, 0], D: [21, 20], E: [22, 17], W: [27, 20], kit: [water, ['rect', 3, 23, 5, 1, 'white'], ['rect', 22, 23, 6, 1, 'white']] },
    { S: [17, 22], H: [10, 23], K: [6, 22], F: [2, 24], toe: [-.5, 0], D: [21, 20], E: [14, 17], W: [10, 19], kit: [water, ['rect', 1, 23, 4, 1, 'white'], ['rect', 19, 23, 6, 1, 'white']] }],
  tennis: [
    { S: [13, 12], H: [13, 19], K: [16, 24], F: [17, 29], K2: [10, 24], F2: [8, 29], D: [15, 7], E: [9, 14], W: [6, 12], kit: [['line', 6, 12, 5, 8, 'metal'], ['ring', 4, 5, 3, 'plate'], ball(27, 9, 1, 'lime')] },
    { S: [14, 12], H: [13, 19], K: [17, 23], F: [19, 29], K2: [10, 24], F2: [7, 29], D: [16, 7], E: [18, 13], W: [21, 12], kit: [['line', 21, 12, 23, 10, 'metal'], ['ring', 26, 8, 3, 'plate'], ball(30, 3, 1, 'lime')] }],
  basketball: [
    P(stand, { S: [12, 14], H: [11, 20], K: [14, 24], F: [12, 29], D: [14, 9], E: [16, 17], W: [19, 17], behind: [['rect', 29, 3, 1, 28, 'metal2'], ['rect', 24, 8, 5, 1, 'shirt']], kit: [ball(20, 26, 2, 'bball')] }),
    P(stand, { S: [12, 10], H: [12, 17], K: [12, 22], F: [11, 26], toe: [1, 1], D: [14, 5], E: [16, 7], W: [18, 3], behind: [['rect', 29, 3, 1, 28, 'metal2'], ['rect', 24, 8, 5, 1, 'shirt']], kit: [ball(23, 3, 2, 'bball')] })],
  boxing: [
    { S: [12, 12], H: [11, 19], K: [14, 24], F: [15, 29], K2: [9, 24], F2: [7, 29], D: [14, 7], E: [13, 17], W: [16, 12], behind: [['rect', 25, 1, 1, 5, 'metal'], ['rect', 23, 6, 6, 18, 'pad']], kit: [ball(17, 11, 2, 'shirt')] },
    { S: [13, 12], H: [11, 19], K: [15, 24], F: [16, 29], K2: [8, 24], F2: [6, 29], D: [15, 7], E: [17, 12], W: [21, 11], behind: [['line', 25, 1, 27, 6, 'metal'], ['rect', 25, 6, 6, 18, 'pad']], kit: [ball(22, 11, 2, 'shirt'), ['rect', 23, 7, 1, 2, 'white']] }],
  golf: [
    P(stand, { S: [13, 13], D: [15, 8], E: [11, 9], W: [9, 6], kit: [['line', 9, 6, 3, 2, 'metal'], ['rect', 21, 29, 2, 2, 'white']], behind: [['rect', 28, 14, 1, 17, 'metal'], ['rect', 24, 14, 4, 4, 'shirt']] }),
    P(stand, { S: [13, 13], D: [15, 8], E: [15, 17], W: [17, 19], kit: [['line', 17, 19, 21, 29, 'metal'], ['rect', 26, 22, 2, 2, 'white']], behind: [['rect', 28, 14, 1, 17, 'metal'], ['rect', 24, 14, 4, 4, 'shirt']] })],
  hiking: [
    { S: [14, 12], H: [13, 19], K: [17, 23], F: [18, 28], K2: [11, 24], F2: [8, 29], D: [16, 7], E: [17, 16], W: [20, 16], behind: [['line', 20, 30, 31, 20, 'mat', 2], ['rect', 7, 11, 5, 9, 'pad']], kit: [['line', 20, 13, 22, 29, 'bat']] },
    { S: [14, 11], H: [13, 18], K: [13, 24], F: [12, 29], K2: [17, 22], F2: [16, 27], D: [16, 6], E: [18, 14], W: [21, 13], behind: [['line', 20, 30, 31, 20, 'mat', 2], ['rect', 7, 10, 5, 9, 'pad']], kit: [['line', 21, 10, 25, 26, 'bat']] }],
  yoga: [
    front({ ...both([10, 17], [14, 16]), K2: [23, 22], F2: [19, 24], behind: mat }),
    front({ ...both([10, 8], [14, 2]), K2: [23, 22], F2: [19, 24], behind: mat })],
});
// Welcome screen: someone on the sofa, telly on
const sofa = [['rect', 1, 14, 6, 14, 'couch'], ['rect', 1, 24, 19, 5, 'couch'], ['rect', 2, 15, 4, 8, 'couch2'], ['rect', 2, 29, 2, 2, 'metal2'], ['rect', 17, 29, 2, 2, 'metal2']];
const sit = { S: [10, 16], H: [10, 22], K: [18, 22], F: [19, 29], D: [12, 11], bare: true }; // bare: no floor line, so it can sit on top of the sofa and move
const telly = (a, b, x) => ({ none: true, behind: [['rect', 6, 8, 22, 16, 'eye'], ['rect', 7, 9, 20, 13, a], ['rect', 7, 18, 20, 4, b], ['rect', x, 14, 2, 5, 'shirt'], ['rect', x, 12, 2, 2, 'white'], ['rect', 8, 24, 18, 1, 'metal2'], ['rect', 5, 25, 24, 6, 'pad'], ['line', 14, 8, 10, 3, 'metal'], ['line', 18, 8, 22, 3, 'metal']] });
POSES.sofa = [{ none: true, behind: sofa }];
POSES.sit = [P(sit, { E: [12, 20], W: [17, 19], kit: [['rect', 17, 17, 4, 4, 'white'], ['rect', 18, 16, 2, 1, 'plate']] }), P(sit, { E: [15, 18], W: [15, 13], kit: [['rect', 17, 17, 4, 4, 'white'], ['rect', 18, 16, 2, 1, 'plate'], ['rect', 15, 12, 1, 1, 'plate']] })];
POSES.leap = [P(stand, { S: [15, 11], H: [14, 17], K: [18, 20], F: [14, 24], K2: [14, 23], F2: [10, 27], D: [16, 6], E: [18, 8], W: [20, 3], E2: [12, 8], W2: [10, 3], bare: true })];
POSES.dash = POSES.running.map(f => ({ ...f, bare: true }));
POSES.tv = [telly('lens', 'mat', 10), telly('lens', 'mat', 14), telly('lens', 'mat', 19), telly('plate', 'mat', 22)];

// Celebrations
const spark = (...at) => at.flatMap(([x, y]) => [['rect', x, y - 1, 1, 3, 'white'], ['rect', x - 1, y, 3, 1, 'white']]);
POSES.cheer = [
  front({ ...both([8, 15], [9, 19]) }),
  front({ dy: -2, ...both([9, 8], [8, 3]), F: [12, 26], F2: [20, 26] }),
];
POSES.herolift = [
  front({ dy: 1, ...both([9, 18], [10, 22]), kit: barFront(22) }),
  front({ dy: 1, ...both([10, 18], [10, 14]), kit: barFront(13) }),
];
POSES.hero = [
  front({ dy: 1, ...both([10, 10], [10, 5]), behind: spark([4, 14], [27, 20]), kit: barFront(3) }),
  front({ dy: 1, ...both([10, 10], [10, 5]), behind: spark([27, 13], [4, 21]), kit: barFront(3) }),
];
const jump = { S: [21, 12], H: [19, 19], K: [21, 23], F: [16, 26], K2: [17, 23], F2: [12, 25], D: [21, 7], E: [26, 9], W: [30, 3] };
POSES.highfive = [
  { S: [15, 12], H: [14, 19], K: [15, 24], F: [14, 29], D: [16, 7], E: [15, 16], W: [18, 19] },
  { S: [16, 16], H: [12, 22], K: [18, 24], F: [14, 29], D: [18, 11], E: [12, 19], W: [9, 22] },
  { ...jump, kit: spark([27, 2]) },
  { ...jump, kit: [['rect', 27, 0, 1, 2, 'white'], ['rect', 24, 2, 2, 1, 'white']] },
];
// Chef flipping a pancake
const chefKit = (y, x = 24) => [['hat', 16, 5], ['rect', 14, 15, 4, 8, 'white'], ['rect', 15, 16, 1, 1, 'metal2'], ['rect', 15, 19, 1, 1, 'metal2'], ['rect', 3, 25, 26, 2, 'pad'], ['rect', 4, 27, 24, 5, 'metal2'], ['rect', 6, 28, 8, 3, 'floor'], ['rect', 18, 28, 8, 3, 'floor'], ['rect', 21, 21, 7, 2, 'metal'], ['line', 18, 21, 21, 21, 'metal', 1], ['rect', x - 2, y, 5, 1, 'plate'], ['rect', x - 2, y + 1, 5, 1, 'plate2']];
const chef = (hy, y) => front({ D: [16, 10], S: [12, 15], S2: [19, 15], E: [9, 18], W: [10, 22], E2: [21, 18], W2: [19, hy], kit: chefKit(y) });
POSES.chef = [chef(21, 19), chef(20, 13), chef(20, 7), chef(20, 13)];
// Typed activities
const horse = (a, b) => [['rect', 6, 17, 17, 6, 'pad'], ['line', 22, 18, 26, 10, 'pad', 3], ['rect', 25, 9, 5, 3, 'pad'], ['line', 21, 16, 24, 8, 'eye'], ['line', 6, 17, 3, 23, 'eye'], ['line', 8, 22, a, 30, 'pad', 2], ['line', 20, 22, b, 30, 'pad', 2], ['line', 10, 22, 18 - a, 30, 'pad'], ['line', 21, 22, 42 - b, 30, 'pad']];
const wall = [['rect', 20, 0, 12, 31, 'metal2'], ['rect', 19, 6, 2, 2, 'shirt'], ['rect', 19, 13, 2, 2, 'plate'], ['rect', 19, 20, 2, 2, 'lime'], ['rect', 19, 26, 2, 2, 'shirt'], ['rect', 25, 10, 2, 2, 'plate'], ['rect', 26, 22, 2, 2, 'mat']];
const sea = [['rect', 0, 27, 32, 4, 'water'], ['rect', 3, 27, 5, 1, 'white'], ['rect', 20, 28, 6, 1, 'white']], lunge2 = { S: [13, 13], H: [12, 19], K: [17, 23], F: [19, 29], K2: [9, 24], F2: [6, 29], D: [15, 8] };
Object.assign(POSES, {
  dance: [front({ E: [8, 10], W: [6, 5], E2: [23, 17], W2: [27, 20], K2: [22, 24], F2: [23, 29], behind: [['rect', 4, 14, 1, 4, 'plate'], ['rect', 3, 17, 2, 2, 'plate']] }), front({ E: [8, 17], W: [4, 20], E2: [23, 10], W2: [25, 5], K: [9, 24], F: [8, 29], behind: [['rect', 27, 10, 1, 4, 'plate'], ['rect', 26, 13, 2, 2, 'plate']] })],
  kick: [{ ...lunge2, E: [17, 15], W: [19, 11], E2: [15, 17], W2: [18, 15] }, { S: [10, 13], H: [12, 19], K: [18, 16], F: [25, 11], toe: [.5, -1], K2: [12, 24], F2: [11, 29], D: [10, 8], E: [13, 15], W: [15, 11], E2: [6, 15], W2: [4, 18] }],
  climb: [{ S: [13, 13], H: [12, 19], K: [16, 21], F: [17, 25], K2: [14, 24], F2: [17, 29], D: [13, 8], E: [16, 11], W: [18, 6], E2: [16, 16], W2: [18, 14], behind: wall }, { S: [13, 11], H: [12, 17], K: [16, 18], F: [17, 21], K2: [14, 22], F2: [17, 27], D: [13, 6], E: [16, 14], W: [18, 14], E2: [16, 8], W2: [18, 3], behind: wall }],
  skateboard: [{ ...lunge2, S: [14, 14], H: [13, 19], K: [18, 22], F: [20, 26], F2: [8, 26], D: [15, 9], E: [18, 15], W: [22, 14], E2: [10, 15], W2: [6, 14], kit: [['rect', 5, 28, 20, 1, 'plate'], ['rect', 8, 29, 2, 2, 'metal'], ['rect', 20, 29, 2, 2, 'metal']] }, { S: [14, 9], H: [13, 14], K: [18, 16], F: [20, 20], K2: [9, 17], F2: [8, 21], D: [15, 4], E: [18, 8], W: [22, 6], E2: [10, 9], W2: [6, 7], kit: [['line', 6, 24, 24, 22, 'plate'], ['rect', 9, 25, 2, 2, 'metal'], ['rect', 20, 24, 2, 2, 'metal']] }],
  glide: [{ S: [16, 12], H: [13, 18], K: [16, 23], F: [15, 28], K2: [8, 22], F2: [3, 24], toe: [1, 0], D: [18, 7], E: [12, 14], W: [8, 15], E2: [19, 15], W2: [22, 13], kit: [['rect', 14, 30, 6, 1, 'metal'], ['rect', 2, 26, 5, 1, 'metal']], behind: [['rect', 0, 30, 32, 1, 'lens']] }, { S: [16, 11], H: [14, 17], K: [15, 23], F: [14, 28], K2: [18, 21], F2: [19, 26], D: [18, 6], E: [19, 14], W: [22, 15], E2: [12, 13], W2: [9, 11], kit: [['rect', 13, 30, 6, 1, 'metal'], ['rect', 18, 28, 5, 1, 'metal']], behind: [['rect', 0, 30, 32, 1, 'lens']] }],
  ski: [{ S: [16, 13], H: [12, 18], K: [17, 21], F: [15, 25], D: [18, 8], E: [18, 17], W: [20, 15], behind: [['line', 0, 24, 31, 34, 'white', 5]], kit: [['line', 8, 25, 23, 30, 'shirt'], ['line', 20, 15, 11, 21, 'metal']] }, { S: [15, 11], H: [12, 17], K: [16, 20], F: [15, 25], D: [17, 6], E: [18, 14], W: [21, 13], behind: [['line', 0, 24, 31, 34, 'white', 5]], kit: [['line', 8, 25, 23, 30, 'shirt'], ['line', 21, 13, 22, 26, 'metal']] }],
  row: [{ S: [15, 15], H: [11, 21], K: [16, 19], F: [20, 23], D: [18, 10], E: [18, 17], W: [22, 17], kit: [...sea, ['line', 2, 23, 29, 23, 'bat', 1], ['rect', 4, 24, 23, 3, 'bat'], ['line', 22, 17, 12, 29, 'plate']] }, { S: [9, 15], H: [11, 21], K: [17, 21], F: [21, 23], D: [8, 10], E: [9, 19], W: [14, 18], kit: [...sea, ['line', 2, 23, 29, 23, 'bat', 1], ['rect', 4, 24, 23, 3, 'bat'], ['line', 14, 18, 25, 29, 'plate']] }],
  ride: [{ S: [13, 9], H: [13, 15], K: [17, 18], F: [15, 23], D: [14, 4], E: [16, 12], W: [20, 12], behind: horse(5, 25), kit: [['line', 20, 12, 26, 11, 'eye']] }, { S: [13, 7], H: [13, 13], K: [17, 17], F: [15, 22], D: [14, 3], E: [16, 10], W: [20, 11], behind: horse(11, 19), kit: [['line', 20, 11, 26, 11, 'eye']] }],
  volley: [{ S: [13, 14], H: [12, 20], K: [15, 24], F: [13, 29], D: [14, 9], E: [16, 12], W: [18, 8], behind: [['rect', 28, 6, 1, 25, 'metal2'], ['rect', 26, 7, 5, 7, 'metal']], kit: [ball(20, 4, 2, 'white')] }, { S: [13, 11], H: [12, 17], K: [12, 22], F: [9, 25], D: [15, 6], E: [15, 7], W: [19, 4], behind: [['rect', 28, 6, 1, 25, 'metal2'], ['rect', 26, 7, 5, 7, 'metal']], kit: [ball(24, 3, 2, 'white')] }],
  stick: [{ ...lunge2, E: [11, 16], W: [9, 14], kit: [['line', 9, 14, 3, 21, 'bat'], ['line', 3, 21, 2, 18, 'bat'], ['rect', 24, 29, 2, 2, 'white']] }, { ...lunge2, E: [15, 18], W: [18, 20], kit: [['line', 16, 17, 23, 29, 'bat'], ['line', 23, 29, 26, 29, 'bat'], ['rect', 29, 28, 2, 2, 'white']] }],
  surf: [{ S: [14, 12], H: [13, 17], K: [18, 20], F: [19, 24], K2: [9, 20], F2: [8, 25], D: [15, 7], E: [18, 12], W: [22, 11], E2: [10, 12], W2: [6, 13], kit: [...sea, ['line', 3, 27, 26, 25, 'plate', 2]] }, { S: [14, 14], H: [13, 19], K: [18, 21], F: [19, 25], K2: [9, 21], F2: [8, 24], D: [16, 9], E: [18, 15], W: [22, 16], E2: [10, 13], W2: [6, 11], kit: [...sea, ['line', 3, 25, 26, 27, 'plate', 2]] }],
  bowl: [{ ...lunge2, S: [13, 13], E: [9, 16], W: [6, 19], kit: [ball(5, 20, 2, 'couch2')], behind: [['rect', 27, 24, 2, 7, 'white'], ['rect', 30, 24, 1, 7, 'white']] }, { ...lunge2, S: [15, 15], D: [18, 10], E: [18, 19], W: [21, 21], kit: [ball(25, 28, 2, 'couch2')], behind: [['line', 27, 24, 31, 20, 'white', 2], ['rect', 30, 24, 1, 7, 'white']] }],
  toss: [{ ...lunge2, E: [9, 12], W: [8, 7], E2: [17, 15], W2: [20, 13], kit: [['rect', 5, 5, 5, 3, 'bat'], ['rect', 7, 5, 1, 1, 'white']] }, { ...lunge2, S: [14, 13], E: [18, 11], W: [22, 10], E2: [10, 15], W2: [8, 18], kit: [['rect', 25, 5, 5, 3, 'bat'], ['rect', 27, 5, 1, 1, 'white']] }],
  fish: [{ ...seat, S: [10, 15], D: [11, 10], E: [13, 18], W: [16, 17], K2: [17, 23], F2: [16, 28], behind: chair, kit: [['line', 15, 18, 25, 6, 'bat'], ['line', 25, 6, 27, 25, 'metal'], ['rect', 23, 27, 9, 4, 'water']] }, { ...seat, S: [9, 15], D: [9, 10], E: [12, 17], W: [14, 14], behind: chair, kit: [['line', 13, 15, 20, 3, 'bat'], ['line', 20, 3, 26, 16, 'metal'], ['rect', 25, 16, 3, 4, 'bball'], ['rect', 24, 17, 1, 2, 'bball'], ['rect', 23, 27, 9, 4, 'water']] }],
  dig: [P(stand, { S: [14, 13], D: [16, 8], E: [16, 17], W: [19, 16], behind: [['rect', 21, 28, 9, 3, 'pad'], ['rect', 27, 22, 1, 6, 'lime'], ['rect', 25, 20, 5, 3, 'shirt']], kit: [['line', 18, 13, 22, 28, 'bat'], ['rect', 21, 26, 3, 3, 'metal']] }), P(stand, { S: [15, 14], D: [18, 9], E: [17, 19], W: [20, 20], behind: [['rect', 21, 28, 9, 3, 'pad'], ['rect', 27, 22, 1, 6, 'lime'], ['rect', 25, 20, 5, 3, 'shirt']], kit: [['line', 15, 18, 24, 23, 'bat'], ['rect', 23, 21, 3, 3, 'metal'], ['rect', 23, 19, 3, 2, 'pad']] })],
  walk: [{ S: [14, 11], H: [13, 18], K: [16, 23], F: [18, 29], K2: [11, 23], F2: [8, 28], D: [15, 6], E: [11, 15], W: [12, 18], E2: [17, 15], W2: [20, 16], kit: [['line', 20, 16, 25, 24, 'shirt'], ['rect', 23, 25, 6, 3, 'bat'], ['rect', 28, 22, 3, 3, 'bat'], ['rect', 23, 28, 1, 3, 'bat'], ['rect', 28, 28, 1, 3, 'bat'], ['rect', 22, 23, 1, 2, 'bat']] }, { S: [14, 10], H: [13, 17], K: [14, 23], F: [13, 29], K2: [15, 22], F2: [12, 26], D: [15, 5], E: [15, 14], W: [18, 16], E2: [12, 14], W2: [11, 18], kit: [['line', 18, 16, 25, 24, 'shirt'], ['rect', 23, 25, 6, 3, 'bat'], ['rect', 28, 22, 3, 3, 'bat'], ['rect', 24, 28, 1, 3, 'bat'], ['rect', 27, 28, 1, 3, 'bat'], ['rect', 21, 24, 2, 1, 'bat']] }],
  handstand: [P(lunge2, { E: [16, 10], W: [17, 5], E2: [12, 9], W2: [13, 4], behind: mat }), { S: [15, 20], H: [15, 13], K: [16, 8], F: [16, 3], toe: [0, -1], K2: [12, 9], F2: [8, 6], D: [16, 26], E: [13, 24], W: [13, 28], E2: [19, 23], W2: [20, 28], face: 'over', behind: mat }],
  hula: [front({ ...both([9, 11], [7, 7]), H: [13, 20], H2: [17, 20], kit: [['line', 6, 19, 25, 22, 'plate']] }), front({ ...both([9, 11], [7, 7]), H: [15, 20], H2: [19, 20], kit: [['line', 6, 22, 25, 19, 'plate']] })],
  archery: [P(stand, { E: [17, 13], W: [21, 12], E2: [16, 14], W2: [19, 13], kit: [['line', 21, 5, 24, 12, 'bat'], ['line', 24, 12, 21, 19, 'bat'], ['line', 21, 5, 21, 19, 'metal'], ['line', 18, 12, 28, 12, 'plate']] }), P(stand, { E: [18, 13], W: [22, 12], E2: [10, 11], W2: [15, 12], kit: [['line', 21, 5, 24, 12, 'bat'], ['line', 24, 12, 21, 19, 'bat'], ['line', 21, 5, 15, 12, 'metal'], ['line', 15, 12, 21, 19, 'metal'], ['line', 15, 12, 28, 12, 'plate']] })],
  sword: [{ ...lunge2, E: [16, 15], W: [18, 12], E2: [9, 12], W2: [6, 9], kit: [['line', 18, 12, 25, 4, 'metal'], ['rect', 17, 11, 3, 1, 'plate']] }, { S: [15, 14], H: [12, 20], K: [20, 23], F: [22, 29], K2: [8, 25], F2: [3, 29], D: [17, 9], E: [19, 14], W: [22, 14], E2: [10, 13], W2: [6, 11], kit: [['line', 22, 14, 31, 13, 'metal'], ['rect', 22, 12, 1, 4, 'plate']] }],
  tramp: [front({ dy: -1, ...both([9, 17], [8, 21]), behind: [['rect', 3, 28, 26, 1, 'plate'], ['rect', 4, 29, 1, 2, 'metal'], ['rect', 27, 29, 1, 2, 'metal']] }), front({ dy: -5, ...both([9, 6], [6, 3]), K: [10, 20], F: [8, 23], K2: [22, 20], F2: [24, 23], behind: [['rect', 3, 28, 26, 1, 'plate'], ['rect', 4, 29, 1, 2, 'metal'], ['rect', 27, 29, 1, 2, 'metal']] })],
  jacks: [front({ ...both([9, 17], [9, 21]) }), front({ dy: -1, ...both([8, 9], [6, 4]), K: [10, 24], F: [8, 28], K2: [22, 24], F2: [24, 28] })],
  hooray: [front({ bare: true, ...both([9, 11], [8, 6]), K: [11, 24], F: [9, 27], K2: [21, 24], F2: [23, 27] }), front({ bare: true, ...both([10, 9], [11, 4]), K: [11, 23], F: [13, 27], K2: [21, 23], F2: [19, 27] })],
});
// For the bonus games. Boxing: guard twice, then wind up and hit for left, right, hook and uppercut, then two for ducking.
const boxer = (o = {}) => { const f = { S: [12, 12], H: [11, 19], K: [14, 24], F: [15, 29], K2: [9, 24], F2: [7, 29], D: [14, 7], E: [13, 17], W: [16, 12], E2: [16, 16], W2: [19, 10], bare: true, ...o }; return { ...f, behind: [ball(...f.W2, 2, 'glove2')], kit: [ball(...f.W2, 2, 'glove2'), ball(...f.W, 2, 'glove')] }; };
POSES.box = [boxer(), boxer({ S: [12, 13], D: [14, 8], E: [13, 18], W: [16, 13], E2: [16, 17], W2: [19, 11] }),
  boxer({ S: [11, 12], D: [13, 7], W2: [16, 11] }), boxer({ S: [14, 12], D: [16, 7], E2: [20, 12], W2: [27, 11], K: [15, 24], F: [16, 29] }),
  boxer({ S: [11, 12], D: [13, 7], E: [8, 15], W: [11, 13] }), boxer({ S: [15, 12], D: [17, 7], H: [12, 19], E: [21, 12], W: [27, 11], E2: [18, 16], W2: [20, 12], K: [16, 24], F: [17, 29] }),
  boxer({ S: [11, 12], D: [13, 7], E: [6, 12], W: [8, 9] }), boxer({ S: [15, 12], D: [16, 7], H: [12, 19], E: [21, 9], W: [27, 12], E2: [18, 16], W2: [20, 13], K: [16, 24], F: [17, 29] }),
  boxer({ S: [13, 15], D: [16, 10], H: [11, 21], K: [15, 25], E: [12, 20], W: [16, 22], W2: [20, 13] }), boxer({ S: [14, 11], D: [15, 6], H: [12, 18], E: [20, 14], W: [23, 6], W2: [18, 11] }),
  boxer({ S: [13, 15], D: [15, 10], H: [11, 21], K: [16, 25], E: [13, 20], W: [17, 15], E2: [17, 19], W2: [20, 14] }), boxer({ S: [13, 20], D: [15, 15], H: [10, 24], K: [17, 26], F: [17, 29], K2: [8, 27], F2: [5, 29], E: [13, 24], W: [17, 20], E2: [17, 24], W2: [20, 19] })];
POSES.guard = POSES.box.slice(0, 2);
// The final blow: coil down, launch, turn all the way round on the way up, and come back down.
const rise = { S: [14, 13], H: [14, 20], D: [15, 8], K: [13, 25], F: [12, 29], K2: [18, 22], F2: [16, 26], E: [18, 9], W: [18, 3], E2: [12, 17], W2: [16, 18], bare: true };
POSES.jab = [{ ...rise, S: [14, 14], H: [11, 21], D: [16, 9], K: [17, 24], F: [18, 29], K2: [8, 25], F2: [4, 29], E: [18, 15], W: [22, 14], E2: [18, 13], W2: [22, 12] }]; // both hands thrust out
POSES.spin = [{ ...rise, S: [14, 20], H: [11, 24], D: [16, 15], K: [17, 26], F: [18, 29], K2: [8, 26], F2: [5, 29], E: [10, 23], W: [8, 27], E2: [18, 23], W2: [21, 19] }, { ...rise, S: [14, 15], H: [12, 21], D: [16, 10], K: [16, 25], F: [18, 29], K2: [9, 24], F2: [6, 29], E: [17, 19], W: [21, 15], E2: [16, 20], W2: [19, 17] },
  rise, { ...rise, turned: 'us' }, { ...rise, flip: true }, { ...rise, flip: true, E2: [11, 16], W2: [13, 19] }, { ...rise, turned: 'away' }, { ...rise, E2: [11, 16], W2: [13, 19] }, { ...rise, K: [12, 24], F: [10, 28], F2: [18, 28], E: [12, 17], W: [15, 13], E2: [19, 16], W2: [22, 13] }];
// Winning: stand tall, then throw one fist in the air and hold it there.
// Smoothie slash: a sword in both hands. Ready (two), raised, half way through the cut, and low at the end of it
POSES.katana = [
  { S: [14, 13], H: [12, 20], K: [17, 23], F: [19, 29], K2: [9, 24], F2: [6, 29], D: [15, 8], E: [15, 18], W: [20, 18], E2: [17, 18], W2: [19, 19], kit: [['line', 19, 20, 20, 18, 'bat', 1], ['line', 21, 17, 28, 10, 'metal', 1], ['line', 22, 18, 20, 16, 'plate', 1]], bare: true },
  { S: [14, 14], H: [12, 20], K: [17, 23], F: [19, 29], K2: [9, 24], F2: [6, 29], D: [15, 9], E: [15, 19], W: [20, 19], E2: [17, 18], W2: [19, 20], kit: [['line', 19, 20, 20, 19, 'bat', 1], ['line', 21, 18, 28, 11, 'metal', 1], ['line', 22, 19, 20, 17, 'plate', 1]], bare: true },
  { S: [14, 13], H: [13, 19], K: [17, 23], F: [19, 29], K2: [10, 24], F2: [6, 29], D: [15, 8], E: [19, 12], W: [22, 7], E2: [20, 11], W2: [21, 9], kit: [['line', 21, 9, 22, 7, 'bat', 1], ['line', 23, 6, 26, 0, 'metal', 1], ['line', 24, 7, 22, 5, 'plate', 1]], bare: true },
  { S: [15, 14], H: [12, 20], K: [20, 23], F: [22, 29], K2: [8, 25], F2: [3, 29], D: [17, 9], E: [19, 17], W: [23, 16], E2: [20, 16], W2: [21, 16], kit: [['line', 21, 16, 23, 16, 'bat', 1], ['line', 24, 15, 31, 13, 'metal', 1], ['line', 25, 16, 24, 14, 'plate', 1]], bare: true },
  { S: [16, 15], H: [12, 21], K: [20, 24], F: [22, 29], K2: [8, 25], F2: [3, 29], D: [18, 10], E: [18, 20], W: [22, 21], E2: [19, 19], W2: [21, 20], kit: [['line', 20, 20, 22, 21, 'bat', 1], ['line', 23, 21, 31, 23, 'metal', 1], ['line', 23, 22, 24, 20, 'plate', 1]], bare: true }];
// Plate-loaded machines: a lever for each arm, with a plate that lifts at the other end.
Object.assign(POSES, {
  'iso-press': [
    { S: [12, 14], H: [14, 22], D: [13, 9], K: [20, 22], F: [21, 29], E: [10, 19], W: [17, 17], kit: [['line', 16, 27, 17, 19, 'metal', 2], ['line', 17, 14, 17, 20, 'metal', 1], ['disc', 16, 27, 1, 'metal2']], behind: [['line', 16, 27, 2, 24, 'metal', 2], ['plate', 2, 24], ['line', 9, 12, 11, 24, 'pad', 2], ['rect', 10, 25, 9, 2, 'pad'], ['rect', 14, 27, 2, 4, 'metal2'], ['rect', 7, 30, 17, 1, 'metal2']] },
    { S: [12, 14], H: [14, 22], D: [13, 9], K: [20, 22], F: [21, 29], E: [18, 16], W: [23, 16], kit: [['line', 16, 27, 24, 18, 'metal', 2], ['line', 24, 13, 24, 19, 'metal', 1], ['disc', 16, 27, 1, 'metal2']], behind: [['line', 16, 27, 3, 18, 'metal', 2], ['plate', 3, 18], ['line', 9, 12, 11, 24, 'pad', 2], ['rect', 10, 25, 9, 2, 'pad'], ['rect', 14, 27, 2, 4, 'metal2'], ['rect', 7, 30, 17, 1, 'metal2']] }],
  'iso-decline': [
    { S: [9, 17], H: [15, 23], D: [8, 12], K: [21, 20], F: [21, 29], E: [8, 21], W: [16, 18], kit: [['line', 17, 5, 17, 18, 'metal', 2], ['line', 14, 17, 18, 19, 'metal', 1]], behind: [['line', 2, 3, 2, 30, 'metal', 2], ['line', 2, 3, 17, 5, 'metal', 2], ['rect', 1, 30, 24, 1, 'metal2'], ['plate', 17, 5], ['disc', 2, 3, 1, 'metal2'], ['line', 5, 13, 12, 24, 'pad', 2], ['rect', 11, 25, 9, 2, 'pad'], ['line', 15, 27, 15, 30, 'metal', 2]] },
    { S: [9, 17], H: [15, 23], D: [8, 12], K: [21, 20], F: [21, 29], E: [16, 19], W: [22, 21], kit: [['line', 20, 1, 23, 20, 'metal', 2], ['line', 20, 20, 24, 21, 'metal', 1]], behind: [['line', 2, 3, 2, 30, 'metal', 2], ['line', 2, 3, 20, 1, 'metal', 2], ['rect', 1, 30, 24, 1, 'metal2'], ['plate', 20, 1], ['disc', 2, 3, 1, 'metal2'], ['line', 5, 13, 12, 24, 'pad', 2], ['rect', 11, 25, 9, 2, 'pad'], ['line', 15, 27, 15, 30, 'metal', 2]] }],
  'iso-row': [
    { S: [12, 15], H: [9, 22], D: [13, 10], K: [16, 23], F: [15, 29], E: [17, 18], W: [22, 17], kit: [['line', 22, 15, 22, 19, 'metal', 1]], behind: [['rect', 4, 25, 9, 2, 'pad'], ['rect', 8, 27, 2, 4, 'metal2'], ['rect', 5, 30, 22, 1, 'metal2'], ['line', 18, 13, 17, 20, 'pad', 2], ['line', 17, 19, 20, 30, 'metal', 2], ['line', 20, 24, 29, 25, 'metal', 2], ['line', 20, 24, 22, 19, 'metal', 2], ['plate', 29, 25], ['disc', 20, 24, 1, 'metal2']] },
    { S: [11, 15], H: [9, 22], D: [12, 10], K: [16, 23], F: [15, 29], E: [4, 19], W: [11, 17], kit: [['line', 12, 15, 12, 20, 'metal', 1]], behind: [['rect', 4, 25, 9, 2, 'pad'], ['rect', 8, 27, 2, 4, 'metal2'], ['rect', 5, 30, 22, 1, 'metal2'], ['line', 18, 13, 17, 20, 'pad', 2], ['line', 17, 19, 20, 30, 'metal', 2], ['line', 20, 24, 29, 19, 'metal', 2], ['line', 20, 24, 12, 20, 'metal', 2], ['plate', 29, 19], ['disc', 20, 24, 1, 'metal2']] }],
  'iso-high-row': [
    { S: [12, 15], H: [9, 22], D: [13, 10], K: [16, 23], F: [15, 29], E: [17, 13], W: [22, 9], kit: [['line', 23, 6, 23, 11, 'metal', 1]], behind: [['rect', 4, 25, 9, 2, 'pad'], ['rect', 8, 27, 2, 4, 'metal2'], ['rect', 5, 30, 22, 1, 'metal2'], ['line', 18, 13, 17, 20, 'pad', 2], ['line', 17, 20, 25, 16, 'metal', 2], ['line', 25, 15, 25, 30, 'metal', 2], ['line', 25, 15, 30, 21, 'metal', 2], ['line', 25, 15, 23, 11, 'metal', 2], ['plate', 30, 21], ['disc', 25, 15, 1, 'metal2']] },
    { S: [11, 15], H: [9, 22], D: [12, 10], K: [16, 23], F: [15, 29], E: [5, 18], W: [12, 17], kit: [['line', 13, 14, 13, 19, 'metal', 1]], behind: [['rect', 4, 25, 9, 2, 'pad'], ['rect', 8, 27, 2, 4, 'metal2'], ['rect', 5, 30, 22, 1, 'metal2'], ['line', 18, 13, 17, 20, 'pad', 2], ['line', 17, 20, 25, 16, 'metal', 2], ['line', 25, 15, 25, 30, 'metal', 2], ['line', 25, 15, 30, 15, 'metal', 2], ['line', 25, 15, 13, 19, 'metal', 2], ['plate', 30, 15], ['disc', 25, 15, 1, 'metal2']] }],
  'iso-pulldown': [
    { S: [11, 14], H: [11, 22], D: [12, 9], K: [17, 22], F: [17, 29], E: [16, 11], W: [20, 6], kit: [['line', 20, 4, 20, 8, 'metal', 1]], behind: [['rect', 6, 25, 9, 2, 'pad'], ['rect', 10, 27, 2, 4, 'metal2'], ['rect', 3, 30, 17, 1, 'metal2'], ['rect', 16, 19, 5, 2, 'pad'], ['line', 24, 9, 24, 30, 'metal', 2], ['line', 20, 20, 24, 20, 'metal', 1], ['line', 24, 9, 30, 15, 'metal', 2], ['line', 24, 9, 20, 8, 'metal', 2], ['plate', 30, 15], ['disc', 24, 9, 1, 'metal2']] },
    { S: [10, 15], H: [11, 22], D: [11, 10], K: [17, 22], F: [17, 29], E: [10, 20], W: [17, 16], kit: [['line', 18, 14, 18, 18, 'metal', 1]], behind: [['rect', 6, 25, 9, 2, 'pad'], ['rect', 10, 27, 2, 4, 'metal2'], ['rect', 3, 30, 17, 1, 'metal2'], ['rect', 16, 19, 5, 2, 'pad'], ['line', 24, 9, 24, 30, 'metal', 2], ['line', 20, 20, 24, 20, 'metal', 1], ['line', 24, 9, 30, 10, 'metal', 2], ['line', 24, 9, 18, 18, 'metal', 2], ['plate', 30, 10], ['disc', 24, 9, 1, 'metal2']] }],
  'iso-shoulder': [
    { S: [12, 14], H: [14, 22], D: [13, 9], K: [20, 22], F: [21, 29], E: [13, 19], W: [20, 14], kit: [['line', 18, 14, 22, 14, 'metal', 1]], behind: [['line', 1, 30, 1, 18, 'metal', 2], ['line', 1, 18, 5, 18, 'metal', 2], ['line', 5, 18, 20, 15, 'metal', 2], ['plate', 5, 18], ['line', 9, 12, 11, 24, 'pad', 2], ['rect', 10, 25, 9, 2, 'pad'], ['rect', 14, 27, 2, 4, 'metal2'], ['rect', 7, 30, 17, 1, 'metal2'], ['rect', 0, 30, 12, 1, 'metal2']] },
    { S: [12, 14], H: [14, 22], D: [13, 9], K: [20, 22], F: [21, 29], E: [17, 11], W: [20, 5], kit: [['line', 19, 5, 23, 5, 'metal', 1]], behind: [['line', 1, 30, 1, 18, 'metal', 2], ['line', 1, 18, 5, 13, 'metal', 2], ['line', 5, 13, 20, 6, 'metal', 2], ['plate', 5, 13], ['line', 9, 12, 11, 24, 'pad', 2], ['rect', 10, 25, 9, 2, 'pad'], ['rect', 14, 27, 2, 4, 'metal2'], ['rect', 7, 30, 17, 1, 'metal2'], ['rect', 0, 30, 12, 1, 'metal2']] }] });
// Cool-down stretches: each eases in and out of the hold.
Object.assign(POSES, {
  'st-quad': [
    { S: [13, 12], H: [13, 19], D: [14, 7], K: [12, 24], F: [3, 25], toe: [-1, -1], K2: [14, 24], F2: [14, 29], E: [9, 18], W: [3, 23], E2: [18, 14], W2: [22, 12], behind: [['rect', 23, 2, 1, 28, 'metal'], ['rect', 24, 2, 3, 28, 'metal2']] },
    { S: [13, 12], H: [13, 19], D: [14, 7], K: [12, 24], F: [4, 20], toe: [-1, -1], K2: [14, 24], F2: [14, 29], E: [7, 15], W: [5, 18], E2: [18, 14], W2: [22, 12], behind: [['rect', 23, 2, 1, 28, 'metal'], ['rect', 24, 2, 3, 28, 'metal2']] }],
  'st-ham': [
    { S: [7, 19], H: [7, 27], D: [9, 15], K: [16, 27], F: [25, 27], toe: [0, -1], E: [11, 22], W: [15, 24], behind: [['rect', 1, 30, 30, 1, 'mat']] },
    { S: [11, 21], H: [7, 27], D: [15, 17], K: [16, 27], F: [25, 27], toe: [0, -1], E: [16, 23], W: [22, 24], behind: [['rect', 1, 30, 30, 1, 'mat']] }],
  'st-hip': [
    { S: [13, 15], H: [13, 22], D: [14, 10], K: [19, 23], F: [20, 29], K2: [11, 28], F2: [5, 29], E: [15, 20], W: [19, 22], behind: [['rect', 1, 30, 30, 1, 'mat']] },
    { S: [17, 16], H: [17, 23], D: [18, 11], K: [22, 24], F: [20, 29], K2: [11, 28], F2: [5, 29], E: [18, 21], W: [22, 22], behind: [['rect', 1, 30, 30, 1, 'mat']] }],
  'st-calf': [
    { S: [15, 13], H: [13, 19], D: [16, 8], K: [17, 24], F: [17, 29], K2: [9, 24], F2: [5, 29], E: [19, 14], W: [24, 13], behind: [['rect', 26, 2, 3, 28, 'metal2'], ['rect', 25, 2, 1, 28, 'metal']] },
    { S: [18, 13], H: [14, 20], D: [20, 9], K: [19, 24], F: [17, 29], K2: [9, 25], F2: [5, 29], E: [20, 17], W: [24, 14], behind: [['rect', 26, 2, 3, 28, 'metal2'], ['rect', 25, 2, 1, 28, 'metal']] }],
  'st-child': [
    { S: [17, 22], H: [11, 22], D: [21, 22], face: 'prone', K: [15, 28], F: [7, 29], toe: [-1, 0], E: [23, 25], W: [28, 29], behind: [['rect', 1, 30, 30, 1, 'mat']] },
    { S: [16, 25], H: [9, 24], D: [21, 27], face: 'prone', K: [15, 28], F: [7, 29], toe: [-1, 0], E: [22, 27], W: [28, 29], behind: [['rect', 1, 30, 30, 1, 'mat']] }],
  'st-knees': [
    { S: [9, 27], H: [16, 27], D: [4, 27], face: 'back', behind: [['rect', 1, 30, 30, 1, 'mat']], K: [18, 22], F: [23, 23], E: [12, 24], W: [17, 22] },
    { S: [9, 27], H: [16, 26], D: [4, 27], face: 'back', behind: [['rect', 1, 30, 30, 1, 'mat']], K: [14, 21], F: [19, 20], E: [11, 23], W: [15, 21] }],
  'st-chest': [
    { S: [13, 12], H: [13, 19], D: [14, 7], K: [15, 24], F: [16, 29], K2: [12, 24], F2: [11, 29], E: [10, 15], W: [8, 13], E2: [14, 16], W2: [16, 20], behind: [['rect', 3, 2, 3, 28, 'metal2'], ['rect', 6, 2, 1, 28, 'metal']] },
    { S: [16, 12], H: [16, 19], D: [18, 7], K: [18, 24], F: [19, 29], K2: [13, 24], F2: [11, 29], E: [12, 13], W: [8, 13], E2: [18, 17], W2: [20, 21], behind: [['rect', 3, 2, 3, 28, 'metal2'], ['rect', 6, 2, 1, 28, 'metal']] }],
  'st-breathe': [
    { S: [9, 27], H: [16, 27], D: [4, 27], face: 'back', behind: [['rect', 1, 30, 30, 1, 'mat']], K: [21, 22], F: [22, 29], E: [11, 25], W: [14, 25] },
    { S: [9, 27], H: [16, 27], D: [4, 27], face: 'back', behind: [['rect', 1, 30, 30, 1, 'mat']], K: [21, 22], F: [22, 29], E: [11, 25], W: [14, 24] }],
  'st-cross': [
    { S: [12, 13], S2: [19, 13], H: [14, 20], H2: [18, 20], D: [16, 8], K: [13, 25], K2: [19, 25], F: [13, 29], F2: [19, 29], E: [15, 17], W: [20, 17], E2: [23, 17], W2: [19, 19] },
    { S: [12, 13], S2: [19, 13], H: [14, 20], H2: [18, 20], D: [16, 8], K: [13, 25], K2: [19, 25], F: [13, 29], F2: [19, 29], E: [16, 15], W: [22, 14], E2: [22, 18], W2: [17, 15] }],
  'st-side': [
    { S: [12, 13], S2: [19, 13], H: [14, 20], H2: [18, 20], D: [16, 8], K: [13, 25], K2: [19, 25], F: [13, 29], F2: [19, 29], E: [10, 9], W: [12, 4], E2: [23, 17], W2: [19, 20] },
    { S: [15, 12], S2: [21, 16], H: [14, 20], H2: [18, 20], D: [22, 10], K: [13, 25], K2: [19, 25], F: [13, 29], F2: [19, 29], E: [16, 6], W: [22, 2], E2: [25, 19], W2: [20, 21] }] });
POSES.raise = [front(both([9, 17], [9, 21])), front(both([10, 8], [11, 3]))]; // a slow arm raise, for warming up
const proud = { E2: [23, 16], W2: [20, 19], bare: true };
POSES.win = [front({ ...proud, E: [8, 17], W: [8, 21] }), front({ ...proud, E: [7, 15], W: [9, 10] }), front({ ...proud, E: [9, 8], W: [10, 2] }), front({ ...proud, E: [9, 9], W: [10, 3] })];
POSES.icewin = POSES.win.map(f => ({ ...f, bare: true, ice: true })); // the same in hockey kit
// Standing and flexing both arms: open, curl in, squeeze.
const flexed = front({ bare: true, ...both([6, 13], [8, 8]) });
POSES.flex = [front({ bare: true, ...both([6, 13], [4, 8]) }), flexed, front({ bare: true, ...both([6, 12], [9, 7]) }), flexed];
// Street run: four for the sprint, then a hurdle, a slide, winding up, a punch and a stumble
const dashing = { S: [16, 12], H: [14, 19], D: [18, 7], bare: true }, armUp = { E: [18, 16], W: [21, 13], E2: [13, 14], W2: [11, 18] }, armBack = { E: [13, 14], W: [11, 18], E2: [18, 16], W2: [21, 13] };
POSES.sprint = [{ ...dashing, ...armBack, K: [19, 22], F: [21, 28], K2: [11, 23], F2: [6, 24] }, { ...dashing, ...armBack, S: [16, 11], H: [14, 18], D: [18, 6], E: [14, 15], W: [14, 19], K: [14, 24], F: [13, 29], K2: [17, 22], F2: [12, 25] },
  { ...dashing, ...armUp, K: [11, 23], F: [6, 24], K2: [19, 22], F2: [21, 28] }, { ...dashing, ...armUp, S: [16, 11], H: [14, 18], D: [18, 6], W: [19, 14], K: [17, 22], F: [12, 25], K2: [14, 24], F2: [13, 29] },
  { ...dashing, E: [19, 15], W: [23, 13], E2: [13, 14], W2: [10, 17], K: [19, 19], F: [23, 22], K2: [11, 22], F2: [6, 22] }, { bare: true, S: [9, 22], H: [13, 27], D: [8, 17], K: [18, 25], F: [24, 28], K2: [17, 28], F2: [22, 29], E: [5, 25], W: [5, 29], E2: [13, 23], W2: [16, 20] },
  { ...dashing, S: [15, 12], D: [17, 7], E: [10, 14], W: [13, 10], E2: [18, 16], W2: [21, 12], K: [18, 23], F: [20, 29], K2: [10, 24], F2: [6, 28] }, { ...dashing, S: [17, 12], D: [19, 7], E: [22, 12], W: [27, 12], E2: [15, 16], W2: [18, 13], K: [19, 23], F: [21, 29], K2: [10, 24], F2: [5, 28] },
  { bare: true, S: [17, 15], H: [13, 21], D: [20, 11], E: [21, 18], W: [25, 20], E2: [19, 12], W2: [23, 10], K: [17, 25], F: [16, 29], K2: [9, 24], F2: [5, 27] }];
// Robot rumble: two for the guard, then winding up and punching high, lifting the knee and kicking low, both arms at once, and a stumble
const brawler = (o = {}) => ({ S: [12, 12], H: [11, 19], K: [14, 24], F: [15, 29], K2: [9, 24], F2: [7, 29], D: [14, 7], E: [13, 17], W: [17, 12], E2: [16, 16], W2: [20, 11], bare: true, ...o });
POSES.rumble = [brawler(), brawler({ S: [12, 13], D: [14, 8], E: [13, 18], W: [17, 13], E2: [16, 17], W2: [20, 12] }), brawler({ S: [11, 12], D: [13, 7], E: [8, 15], W: [11, 12] }), brawler({ S: [15, 12], D: [16, 7], H: [12, 19], E: [21, 11], W: [27, 8], K: [16, 24], F: [17, 29] }),
  brawler({ D: [13, 7], K: [18, 18], F: [16, 23], K2: [11, 24], F2: [10, 29], E: [9, 16], W: [13, 14] }), brawler({ S: [10, 13], D: [11, 8], H: [12, 19], K: [18, 21], F: [25, 23], K2: [11, 24], F2: [10, 29], E: [7, 16], W: [11, 15], E2: [14, 17], W2: [18, 14] }),
  brawler({ S: [14, 13], D: [15, 8], H: [14, 19], E: [8, 13], W: [2, 12], E2: [20, 13], W2: [27, 12], K: [18, 24], F: [21, 29], K2: [10, 24], F2: [7, 29] }), brawler({ S: [12, 14], D: [10, 9], H: [14, 20], K: [18, 24], F: [22, 28], K2: [11, 25], F2: [8, 29], E: [8, 17], W: [5, 13], E2: [17, 16], W2: [21, 18] })];
// Penalty saves, facing the ball: two for waiting, a crouch, the high save, stretched out for a dive (the game lays it flat), and a catch
const keeper = (o = {}) => front({ bare: true, K: [12, 25], F: [11, 29], K2: [20, 25], F2: [21, 29], ...both([8, 17], [6, 14]), ...o });
POSES.keeper = [keeper(), keeper({ dy: 1, ...both([8, 18], [6, 15]), K: [12, 25], F: [11, 29], K2: [20, 25], F2: [21, 29] }), keeper({ dy: 3, ...both([8, 20], [6, 18]), K: [11, 26], F: [11, 29], K2: [21, 26], F2: [21, 29] }),
  keeper({ K: [11, 23], F: [8, 26], K2: [17, 24], F2: [14, 28], E: [8, 15], W: [6, 19], E2: [23, 9], W2: [26, 3] }), keeper({ K: [13, 25], F: [13, 29], K2: [19, 25], F2: [19, 29], ...both([10, 8], [12, 2]) }), keeper({ dy: 1, ...both([9, 18], [13, 16]), K: [12, 25], F: [11, 29], K2: [20, 25], F2: [21, 29] })];
// Big lift: gripping the bar, pulled to the thighs, caught in a squat, standing with it, overhead, and holding it there
const lifter = (y, o) => front({ bare: true, kit: [['rect', 1, y, 30, 1, 'metal']], ...o });
POSES.barbell = [lifter(26, { dy: 5, ...both([9, 22], [9, 26]), K: [10, 26], F: [12, 29], K2: [22, 26], F2: [20, 29] }), lifter(21, both([9, 17], [9, 21])), lifter(17, { dy: 4, ...both([9, 21], [9, 17]), K: [10, 26], F: [12, 29], K2: [22, 26], F2: [20, 29] }),
  lifter(13, both([9, 17], [9, 13])), lifter(3, both([9, 8], [9, 3])), lifter(4, { dy: 1, ...both([8, 9], [9, 4]) })];
// Wall climb, seen from behind: hanging on, reaching up, pulling up, and a slip. Hoop shots: holding the ball, bending, letting go, and the follow-through
const climber = (o = {}) => front({ bare: true, turned: 'away', ...both([8, 12], [9, 7]), K: [10, 24], K2: [22, 24], F: [11, 28], F2: [21, 28], ...o });
POSES.climber = [climber(), climber({ E: [8, 15], W: [8, 10], E2: [23, 8], W2: [24, 2], K: [10, 22], F: [11, 26], K2: [19, 25], F2: [20, 29] }), climber({ dy: -1, ...both([8, 14], [9, 9]), K: [9, 21], K2: [23, 21], F: [11, 25], F2: [21, 25] }), climber({ E: [8, 16], W: [6, 19], E2: [22, 8], W2: [22, 2], K: [12, 25], F: [10, 29], K2: [19, 25], F2: [21, 29] })];
const shooter = (o = {}) => ({ S: [13, 13], H: [13, 20], K: [12, 24], F: [10, 29], K2: [17, 24], F2: [17, 29], D: [15, 8], E: [15, 18], W: [20, 17], E2: [17, 18], W2: [22, 17], bare: true, ...o });
POSES.hoops = [shooter(), shooter({ S: [13, 16], H: [12, 22], D: [15, 11], K: [11, 26], K2: [18, 25], E: [15, 20], W: [20, 17], E2: [17, 20], W2: [22, 17] }), shooter({ S: [14, 11], H: [14, 18], D: [15, 6], K: [13, 23], F: [10, 26], K2: [17, 22], F2: [15, 27], E: [18, 8], W: [20, 3], E2: [20, 9], W2: [22, 3] }), shooter({ S: [14, 12], D: [15, 7], E: [19, 9], W: [23, 6], E2: [20, 11], W2: [24, 8] })];
// Hockey, seen from behind: gliding (two), the stick drawn back, and the follow-through
const hockey = (a, b, c, o = {}) => front({ bare: true, ice: true, turned: 'away', K: [11, 25], K2: [21, 25], F: [10, 29], F2: [22, 29], behind: [['line', ...a, ...b, 'bat', 1], ['line', ...b, ...c, 'bat', 2]], ...o });
POSES.hockey = [hockey([13, 18], [25, 28], [29, 28], { E: [9, 18], W: [13, 20], E2: [23, 18], W2: [22, 21] }), hockey([13, 19], [25, 28], [29, 28], { dy: 1, E: [9, 19], W: [13, 21], E2: [23, 19], W2: [22, 22] }), hockey([19, 17], [28, 5], [30, 7], { plain: true, E: [15, 17], W: [20, 17], E2: [24, 14], W2: [25, 11] }), hockey([11, 14], [5, 4], [2, 5], { plain: true, E: [9, 13], W: [8, 9], E2: [16, 17], W2: [11, 13], K2: [21, 24], F2: [24, 27] })];
// Skipping: two for turning the rope, landing, two in the air, then a hop on each foot and arms crossed. The game draws the rope.
const turnRope = y => both([9, 17], [7, y]);
POSES.skipping = [front({ bare: true, ...turnRope(20) }), front({ bare: true, ...turnRope(18) }), front({ bare: true, ...turnRope(20), S: [12, 15], S2: [19, 15], D: [16, 10], H: [14, 22], H2: [18, 22], K: [11, 26], K2: [21, 26] }),
  front({ bare: true, ...turnRope(20), K: [12, 24], K2: [20, 24], F: [14, 27], F2: [18, 27] }), front({ bare: true, ...turnRope(18), K: [12, 24], K2: [20, 24], F: [14, 27], F2: [18, 27] }),
  front({ bare: true, ...turnRope(20), K: [12, 24], F: [13, 28], K2: [22, 22], F2: [20, 26] }), front({ bare: true, ...turnRope(20), K: [10, 22], F: [12, 26], K2: [20, 24], F2: [19, 28] }), front({ bare: true, ...turnRope(20), W: [20, 20], W2: [12, 20], K: [12, 24], K2: [20, 24], F: [14, 27], F2: [18, 27] })];
POSES.hifive = POSES.highfive.map(f => ({ ...f, bare: true }));

const FRONT = new Set(['gym', 'pec-fly', 'dance', 'hula', 'tramp', 'jacks', 'hooray', 'raise', 'db-press', 'band-lateral', 'rear-fly', 'pull-apart', 'yoga', 'cheer', 'win', 'flex', 'hero', 'herolift', 'chef', 'lateral', 'ohp', 'pullup', 'skip', 'skipping', 'keeper', 'barbell', 'climber', 'hockey', 'icewin', 'st-cross', 'st-side']);
export const ICE = new Set(['hockey', 'icewin']); // these wear the hockey kit
const barbell = frames => frames.map(f => ({ ...f, kit: f.kit.map(k => k[0] === 'db' ? ['plate', k[1], k[2]] : k) }));
Object.assign(POSES, { 'incline-bar': barbell(POSES['incline-db']), 'bar-row': barbell(POSES['db-row']), 'bar-curl': barbell(POSES.curl), nordic: [
  { S: [12, 13], H: [12, 20], K: [13, 28], F: [6, 29], toe: [-.5, 0], D: [13, 8], E: [15, 16], W: [16, 13], behind: matK },
  { S: [20, 18], H: [16, 23], K: [13, 28], F: [6, 29], toe: [-.5, 0], D: [23, 14], E: [22, 21], W: [24, 18], behind: matK }] });
POSES.stroll = POSES.walk.map(({ kit, ...p }) => ({ ...p, E2: [10, 15], W2: [9, 19] })); // the same walk without the dog
// The gym: dumbbell curls, one arm then the other, with the dumbbell rack behind
const rack = [['rect', 1, 20, 1, 11, 'metal2'], ['rect', 30, 20, 1, 11, 'metal2'], ['rect', 1, 24, 30, 1, 'metal2'], ['rect', 1, 29, 30, 1, 'metal2'], ...[22, 27].flatMap(y => [3, 6, 24, 27].map(x => ['rect', x, y, 2, 2, 'plate']))];
const curlUp = { E: [9, 17], W: [8, 12], E2: [21, 17], W2: [23, 21], behind: rack, kit: [['db', 8, 11], ['db', 23, 22]] };
POSES.gym = [front(curlUp), front({ E: [10, 17], W: [8, 21], E2: [22, 17], W2: [23, 12], behind: rack, kit: [['db', 8, 22], ['db', 23, 11]] })];
export const SPRITES = Object.keys(POSES);

export const season = { hat: null, balloon: false }; // everyone wears this hat while it is set: santa, witch or party
// Things earned by levelling up: name and the level that unlocks each.
export const FITS = { none: ['Session colours', 1], band: ['Headband', 2], neon: ['Neon kit', 3], stripe: ['Retro stripes', 5], gold: ['Black and gold', 7], cape: ['Hero cape', 9], ninja: ['Ninja', 12], space: ['Space suit', 16], crown: ['Golden crown', 20] };
export const ROOMS = { none: ['Plain', 1], city: ['City at night', 4], beach: ['Beach', 6], dojo: ['Dojo', 8], castle: ['Castle', 11], moon: ['Moon base', 15] };
export const unlockedAt = level => [...Object.values(FITS), ...Object.values(ROOMS)].filter(x => x[1] === level && level > 1).map(x => x[0]);
export const nextUnlock = level => [...Object.values(FITS), ...Object.values(ROOMS)].filter(x => x[1] > level).sort((a, b) => a[1] - b[1])[0];
const R = (c, ...l) => `<path fill="${c}" d="${l.map(([x, y, w, h]) => `M${x} ${y}h${w}v${h}h-${w}z`).join('')}"/>`;
export const SCENERY = {
  city: R('#1a1c3c', [0, 0, 32, 32]) + R('#f4f4e8', [4, 3, 1, 1], [11, 5, 1, 1], [27, 8, 1, 1]) + R('#ffe9a0', [24, 2, 4, 4]) + R('#343a73', [0, 14, 6, 17], [7, 18, 5, 13], [20, 16, 5, 15], [26, 11, 6, 20]) + R('#ffcb3d', [1, 16, 1, 1], [3, 19, 1, 1], [8, 21, 1, 1], [10, 24, 1, 1], [21, 19, 1, 1], [23, 23, 1, 1], [28, 14, 1, 1], [30, 18, 1, 1], [28, 22, 1, 1]),
  beach: R('#4f8fc9', [0, 0, 32, 18]) + R('#ffe27a', [3, 3, 5, 5]) + R('#2b69a8', [0, 18, 32, 6]) + R('#8fc4ea', [2, 20, 5, 1], [24, 19, 5, 1], [21, 22, 4, 1]) + R('#c9a262', [0, 24, 32, 8]) + R('#8a5a34', [28, 11, 2, 14]) + R('#3f9a55', [23, 9, 9, 2], [25, 7, 7, 2], [23, 11, 2, 2]),
  dojo: R('#5a3a2e', [0, 0, 32, 32]) + R('#d9cdb4', [1, 3, 8, 20], [23, 3, 8, 20]) + R('#5a3a2e', [1, 9, 8, 1], [1, 16, 8, 1], [5, 3, 1, 20], [23, 9, 8, 1], [23, 16, 8, 1], [27, 3, 1, 20]) + R('#8c6a45', [0, 25, 32, 7]),
  castle: R('#3c3f5c', [0, 0, 32, 32]) + R('#4e5274', [0, 4, 9, 3], [12, 4, 9, 3], [24, 4, 8, 3], [5, 10, 9, 3], [18, 10, 9, 3], [0, 16, 9, 3], [23, 16, 9, 3]) + R('#a52a44', [1, 7, 5, 11], [26, 7, 5, 11]) + R('#ffcb3d', [3, 10, 1, 4], [28, 10, 1, 4]) + R('#7a2036', [0, 27, 32, 5]),
  moon: R('#0d0f24', [0, 0, 32, 32]) + R('#f4f4e8', [2, 4, 1, 1], [9, 2, 1, 1], [22, 5, 1, 1], [29, 12, 1, 1], [4, 15, 1, 1], [27, 18, 1, 1]) + R('#3f7fd0', [23, 2, 6, 6]) + R('#4fb070', [24, 3, 3, 2], [26, 6, 2, 1]) + R('#7d82a0', [0, 25, 32, 7]) + R('#62678a', [3, 27, 5, 1], [23, 28, 6, 1]),
};
const STAGE = new Set(['skip', 'hero', 'herolift']);
const cache = new Map();
// A boss in whichever art style is on
export const foeArt = (boss, size, cls = '') => hd16()?.hasFoe(boss[0]) ? hd16().foe(boss[0], size) : prop(`team:${boss[0]}`, boss[2], size, cls);
export function sprite(id, session, look, size = 64, own = false) {
  id = pictureOf(id); if (!POSES[id]) return '';
  const alt = hd16()?.sprite(id, session, look, size); if (alt) return alt;
  look = { ...look, hat: look.trying ? '' : ICE.has(id) ? 'ice' : season.hat, fit: session === 'chef' || look.fit === 'none' ? undefined : look.fit, top: session === 'chef' || look.top === 'none' ? undefined : look.top };
  const near = look.trying && size < 64 && POSES[id][0].D, view = near ? `${Math.round(near[0]) - 9} ${Math.max(0, Math.round(near[1]) - 9)} 17 17` : `0 0 ${N} ${N}`; // small pictures of hats and hair show just the head
  const room = STAGE.has(id) && SCENERY[look.room] || ''; delete look.room; delete look.trying; delete look.pet; delete look.den;
  const key = id + JSON.stringify(look);
  if (!cache.has(key)) cache.set(key, POSES[id].map((f, i) => {
    const by = new Map();
    for (const [k, c] of raster({ ...f, behind: [...(f.bare ? [] : [floor]), ...(f.behind || [])] }, look, FRONT.has(id))) by.set(c, (by.get(c) || '') + `M${k % N} ${k / N | 0}h1v1h-1z`);
    return `<g class="fr n${POSES[id].length} f${i}">${[...by].map(([c, d]) => `<path fill="var(--p-${c})" d="${d}"/>`).join('')}</g>`;
  }).join(''));
  return `<svg class="sprite" ${own ? `style="--skin:${SKINS[look.skin]};--hair:${HAIRS[look.hair]}"` : ''} data-s="${session}" ${look.fit ? `data-fit="${look.fit}"` : ''} width="${size}" height="${size}" viewBox="${view}" shape-rendering="crispEdges" aria-hidden="true">${room}${cache.get(key)}</svg>`;
}

export const SKINS = ['#ffe0c4', '#f2c29a', '#d99e6c', '#b0743f', '#7d4c28', '#55321c'];
export const HAIRS = ['#1d1a22', '#4b2e1e', '#87552b', '#d8a84a', '#c4532a', '#a9adb8'];
export const STYLES = { short: 'Short', spiky: 'Spiky', buzz: 'Buzz cut', part: 'Side part', quiff: 'Quiff', curly: 'Curly', afro: 'Afro', dreads: 'Dreads', mullet: 'Mullet', hawk: 'Mohawk', bob: 'Bob', long: 'Long', tail: 'Ponytail', bun: 'Bun', braids: 'Braids', pigtails: 'Pigtails', bald: 'Bald' };
export const PARTNER = { skin: 1, hair: 2, style: 'tail', beard: false, glasses: false, fem: true };
export const LOOK = { skin: 1, hair: 1, style: 'short', beard: false, glasses: false, fem: false, shorts: false };
export const PARTNER_M = { ...LOOK, hair: 0 };
export function cleanLook(o) {
  const l = { ...LOOK, ...(o && typeof o === 'object' ? o : {}) };
  return { skin: SKINS[l.skin] ? +l.skin : LOOK.skin, hair: HAIRS[l.hair] ? +l.hair : LOOK.hair, style: Object.hasOwn(STYLES, l.style) ? l.style : LOOK.style, beard: !!l.beard, glasses: !!l.glasses, fem: !!l.fem, shorts: !!l.shorts, fit: Object.hasOwn(FITS, l.fit) ? l.fit : 'none', room: Object.hasOwn(ROOMS, l.room) ? l.room : 'none', ...(Object.hasOwn(HATS, l.top) && { top: l.top }), ...((l.pet === 'none' || Object.hasOwn(PETS, l.pet)) && { pet: l.pet }), ...(l.den && typeof l.den === 'object' && { den: Object.fromEntries(Object.entries(l.den).filter(([k, v]) => Object.hasOwn(DECOR, v) && DECOR[v][3] === k)) }) };
}
