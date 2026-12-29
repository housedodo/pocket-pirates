// The inside of a cave as its own full screen: a 320x180 pixel picture, ordered-dithered like the rest of the game, scaled up.
// Two looks (see docs/concept/cave-screen.html): 'lantern' = a black screen with one circle of lamplight (the Hermit's Larder, the Tally Niche)
// and 'passage' = a first-person tunnel with a lit chamber and rising water (the Rising Grotto).
import * as S from './tables/scene.js';   // the four caves are rooms in the tables' style (owner, 2026-12-29)
import { caveRoom } from './tables/deeps.js';
import { rt } from './core/runtime.js';

export const W = 320, H = 180;
const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
const hx = (c) => [parseInt(c.slice(1, 3), 16), parseInt(c.slice(3, 5), 16), parseInt(c.slice(5, 7), 16)];
const hash = (x, y, s = 1) => { let h = Math.imul(x * 374761393 + y * 668265263 + s * 2147483647, 1274126177); h = (h ^ (h >>> 13)) >>> 0; return (Math.imul(h, 1103515245) >>> 8) / 16777216; };
const vnoise = (x, y, s) => { const xi = Math.floor(x), yi = Math.floor(y), xf = x - xi, yf = y - yi, u = xf * xf * (3 - 2 * xf), v = yf * yf * (3 - 2 * yf); const a = hash(xi, yi, s), b = hash(xi + 1, yi, s), c = hash(xi, yi + 1, s), d = hash(xi + 1, yi + 1, s); return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v; };
const fbm = (x, y, s) => vnoise(x, y, s) * 0.55 + vnoise(x * 2.1, y * 2.1, s + 3) * 0.3 + vnoise(x * 4.3, y * 4.3, s + 7) * 0.15;
function ramp(ctx, f, colours) {   // f(x, y) -> brightness 0..1, dithered onto a colour ramp
  const img = ctx.getImageData(0, 0, W, H), d = img.data, n = colours.length - 1, rgb = colours.map(hx);
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const v = f(x, y); if (v == null) continue;
    const t = Math.max(0, Math.min(1, v)) * n, i = Math.min(n - 1, Math.floor(t)), frac = t - i;
    const c = rgb[frac > BAYER[(y & 3) * 4 + (x & 3)] / 16 ? i + 1 : i], k = (y * W + x) * 4;
    d[k] = c[0]; d[k + 1] = c[1]; d[k + 2] = c[2]; d[k + 3] = 255;
  }
  ctx.putImageData(img, 0, 0);
}
const R = (ctx, c, x, y, w, h) => { ctx.fillStyle = c; ctx.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h)); };
// a twenty-sided die in pixels (owner, 2026-11-19: "the die is not 20 sided"): a hexagon's outline, a pale triangular face on top,
// the side faces in shade, a mark on the face
const D20 = ['..MLM..', '.MLLLM.', 'MLLKLLM', 'DMLLLMD', 'DDMLMDD', '.DDMDD.', '..DDD..'];
const D20C = { L: '#f0e8d8', M: '#c8bca4', D: '#8a7e6a', K: '#3a2210' };
const die20 = (ctx, x, y, k = 1) => D20.forEach((row, j) => { for (let i = 0; i < 7; i++) if (row[i] !== '.') R(ctx, D20C[row[i]], x + i * k, y + j * k, k, k); });
function glow(ctx, cx, cy, r, col, a) {
  const x0 = Math.max(0, cx - r | 0), y0 = Math.max(0, cy - r | 0), x1 = Math.min(W, cx + r | 0), y1 = Math.min(H, cy + r | 0);
  if (x1 <= x0 || y1 <= y0) return;
  const img = ctx.getImageData(x0, y0, x1 - x0, y1 - y0), d = img.data, c = hx(col), w = x1 - x0;
  for (let y = y0; y < y1; y++) for (let x = x0; x < x1; x++) {
    const t = 1 - Math.hypot(x - cx, (y - cy) * 1.2) / r; if (t <= 0) continue;
    const k = ((y - y0) * w + (x - x0)) * 4, m = t * t * a * (t > BAYER[(y & 3) * 4 + (x & 3)] / 16 ? 1 : 0.5);
    d[k] += (c[0] - d[k]) * m; d[k + 1] += (c[1] - d[k + 1]) * m; d[k + 2] += (c[2] - d[k + 2]) * m;
  }
  ctx.putImageData(img, x0, y0);
}
const stal = (ctx, seed, col, n, maxH) => { for (let i = 0; i < n; i++) { const x = Math.floor(hash(i, 5, seed) * W), h = 3 + Math.floor(hash(i, 9, seed) * maxH), w = 2 + Math.floor(hash(i, 11, seed) * 3); for (let k = 0; k < h; k++) R(ctx, col, x - Math.floor((w * (h - k)) / h / 2), k, Math.max(1, Math.round((w * (h - k)) / h)), 1); } };
const chest = (ctx, x, y, s = 1) => { R(ctx, '#5a3418', x, y + 6 * s, 20 * s, 10 * s); R(ctx, '#7a4a22', x, y, 20 * s, 7 * s); R(ctx, '#3a2210', x, y + 6 * s, 20 * s, s); R(ctx, '#c9a85c', x + 8 * s, y + 4 * s, 4 * s, 5 * s); R(ctx, '#ffd23a', x + 3 * s, y + 5 * s, 3 * s, s); R(ctx, '#ffd23a', x + 14 * s, y + 4 * s, 2 * s, s); R(ctx, '#ffe88a', x + 5 * s, y + 3 * s, 2 * s, s); };

const WARM = ['#05040a', '#120a06', '#2a1a0e', '#4a2c16', '#7a4a22', '#b8793a'];
const GREY = ['#07070c', '#15151f', '#2a2a38', '#4a4a5a', '#7a7a88', '#b8b8c0'];
const TEAL = ['#05040a', '#0b1020', '#14263a', '#1f4a56', '#3a8890', '#9fe0d8'];

function lantern(ctx, ramp0, cx, cy, rx, ry, seed) {
  ramp(ctx, (x, y) => Math.max(0, 1 - Math.hypot((x - cx) / rx, (y - cy) / ry) * 1.15) * (0.75 + 0.5 * fbm(x / 6, y / 6, seed)), ramp0);
}
function shelves(ctx, jars, glint) {
  R(ctx, '#2a1a0e', 70, 52, 4, 80); R(ctx, '#2a1a0e', 250, 52, 4, 80);
  for (const y of [70, 100]) { R(ctx, '#5a3418', 62, y, 196, 3); for (let i = 0; i < 9; i++) { const x = 70 + i * 21 + (i % 2) * 3, h = 8 + (i * 7) % 6; R(ctx, ['#a07a3a', '#6a8a5a', '#8a5a3a', '#c8b878'][i % 4], x, y - h, 10, h); R(ctx, '#e8dcc0', x + 2, y - h - 2, 6, 2); } }
  if (glint) { R(ctx, '#ffd23a', 197, 86, 4, 4); R(ctx, '#fff4b0', 198, 87, 2, 2); }
}
function hermit(ctx, x, y) { R(ctx, '#e8e0d0', x, y, 18, 30); R(ctx, '#e8b890', x + 4, y - 6, 10, 10); R(ctx, '#7a3a2a', x - 2, y - 12, 22, 7); R(ctx, '#e8e0d0', x + 2, y + 4, 14, 14); R(ctx, '#1a1a2a', x + 6, y - 4, 2, 2); R(ctx, '#1a1a2a', x + 12, y - 4, 2, 2); }

// the drawing on the Table (CANON 2026-11-18): crude, red, as if done in a hurry. A ship falling down a hole if the Edge was gone over;
// otherwise the Edge alone
function tableDrawing(ctx, way, x, y) {   // a sheet laid on the wood, hanging over the near edge (112 x 24: inside the card's crop)
  R(ctx, '#c8bc9a', x, y, 112, 24); R(ctx, '#a89a78', x, y + 23, 112, 1); R(ctx, '#e0d4b0', x + 2, y + 1, 108, 1);
  const red = '#b01414';
  if (way === 'over') {   // a hole, and a ship going down it
    for (let a = 0; a < 6.28; a += 0.1) R(ctx, red, x + 56 + Math.cos(a) * 20 + (hash(a * 9 | 0, 1, 79) < 0.3 ? 1 : 0), y + 12 + Math.sin(a) * 7, 1, 1);
    for (let yy = -5; yy <= 5; yy++) { const w = Math.sqrt(1 - (yy / 6) ** 2) * 17; R(ctx, '#140806', x + 56 - w, y + 12 + yy, w * 2, 1); }
    R(ctx, red, x + 50, y + 5, 3, 9); R(ctx, red, x + 53, y + 7, 2, 6); R(ctx, red, x + 47, y + 7, 3, 1); R(ctx, red, x + 46, y + 5, 2, 3);   // the ship, bow down, mast out sideways
    for (let i = 0; i < 4; i++) R(ctx, red, x + 40 - i * 3, y + 2 + i, 2, 1);   // how it fell
  } else {   // the Edge alone: the sea running to a straight lip, then down, and nothing under it. The three questions are said, not
    // written (owner 2026-11-18: the letters looked wrong): Mara reads them out at the Table (table.js EDGE_ASK)
    R(ctx, red, x + 22, y + 8, 50, 1); for (let i = 0; i < 9; i++) R(ctx, red, x + 24 + i * 5 + (hash(i, 2, 78) * 2 | 0), y + 6 - (i % 2), 2, 1);   // the sea, waves on it
    R(ctx, red, x + 72, y + 8, 1, 14); R(ctx, red, x + 71, y + 9, 1, 2);   // the lip, and straight down
    for (let i = 0; i < 6; i++) R(ctx, red, x + 75 + (i % 2) * 2, y + 10 + i * 2, 1, 2);   // what pours over
    for (let i = 0; i < 4; i++) R(ctx, '#7a1010', x + 80 + i * 4, y + 15 + (i % 2), 2, 1);   // and nothing under it
  }
}
function seatedOne(ctx, lit) {   // the one in the far chair: darker than the dark, hunched over the book; the candles catch an edge of it
  R(ctx, '#05040a', 150, 70, 20, 40); R(ctx, '#05040a', 153, 62, 14, 10); R(ctx, '#05040a', 156, 58, 8, 5); R(ctx, '#0b0a12', 146, 96, 6, 14); R(ctx, '#0b0a12', 168, 96, 6, 14);
  R(ctx, '#05040a', 147, 76, 4, 20); R(ctx, '#05040a', 169, 76, 4, 20);   // shoulders, arms
  if (lit) { for (let y = 60; y < 108; y += 2) if (hash(y, 4, 80) < 0.6) R(ctx, '#4a2c16', y < 72 ? 166 : 172, y, 1, 2); R(ctx, '#6a6070', 150, 98, 4, 2); R(ctx, '#6a6070', 167, 98, 4, 2); }   // an edge, two hands on the wood
}
function candles(ctx, xs, y) { const out = []; for (const x of xs) { R(ctx, '#e8e0c8', x, y, 2, 6); R(ctx, '#ffe88a', x, y - 3, 2, 3); out.push([x + 1, y - 2, 22, '#ffd070']); } return out; }
const PARCH = ['#2a1a0e', '#6a5a40', '#a8926a', '#cdb88e', '#e4d4ae', '#efe4c8'];

/** draws the picture for this room; returns { lamps: [[x, y, r, colour]], water: top row of the water or null } */
const VIOLET = ['#05040a', '#150a22', '#2a1245', '#52208a', '#a050e0', '#f0c8ff'];
const SCENES = {
  // the Table by the Water (2026-11-13): night sand, a still sea, one table, two chairs, the book, the die, a candle. Across the table a
  // shape in the chair, darker than the dark, never more than that. node: 'table' (arriving) or an ending id, which sets the sky
  // (sleep: first light; dreams: blue night; tune: blue night, two lights far off; rises: the sea lit from below; leave: the table far
  // behind you; sit: the chair across is empty, seen from the other side)
  table(ctx, nodeArg) {
    const [node, way] = String(nodeArg).split('|');
    if (node === 'seat') return SCENES.seat(ctx);
    const sky = { sleep: ['#05040a', '#1a1430', '#4a3a5a', '#a0708a', '#e8b890', '#ffe0b0'], rises: ['#05040a', '#100618', '#2a0a2a', '#4a0a3a', '#7a1a4a', '#c04a6a'] }[node === 'gone' ? 'rises' : node]
      || ['#05040a', '#0b1020', '#14263a', '#1f3a56', '#3a5a88', '#9fb8e0'];
    ramp(ctx, (x, y) => (y < 78 ? 0.25 + 0.6 * (y / 78) * (node === 'sleep' ? 1.2 : 0.8) + 0.06 * fbm(x / 14, y / 10, 7) : 0.18 + 0.22 * fbm(x / 5, y / 2, 13) * (1 - (y - 78) / 60)), sky);
    if (node !== 'sleep') for (let i = 0; i < 40; i++) R(ctx, '#e8f0ff', hash(i, 1, 3) * W, hash(i, 2, 3) * 60, 1, 1);   // stars
    if (node === 'rises' || node === 'gone') for (let y = 84; y < 128; y++) for (let x = 0; x < W; x++) if (hash(x, y, 9) < 0.05 * (y - 84) / 44) R(ctx, '#ff70d0', x, y, 1, 1);   // the sea lit from below
    if (node === 'tune' || node === 'dreams') { R(ctx, '#ffd070', 34, 80, 2, 2); R(ctx, '#ffd070', 290, 81, 2, 2); }   // two lights far off: his, hers
    for (let x = 0; x < W; x += 9) R(ctx, '#3a5a88', x + (hash(x, 4, 2) * 6 | 0), 80 + (hash(x, 5, 2) * 40 | 0), 4, 1);   // glints
    if (node !== 'pulled') ramp(ctx, (x, y) => (y < 124 + Math.sin(x / 30) * 3 ? null : 0.35 + 0.35 * fbm(x / 7, y / 5, 21) + (y - 124) / 120), ['#120a06', '#2a1a0e', '#4a3a28', '#6a5a40', '#8a7a5a', '#b8a880']);
    if (node === 'gone') {   // She Rises, after: the sand and the lit sea, and nothing on the sand but the die
      die20(ctx, 157, 144);
      return { lamps: [] };
    }
    if (node === 'pulled') {   // the Unseen Throw, after: the table stands on the water, a candle lit; your chair pulled out and turned to you
      for (let y = 84; y < H; y += 3) for (let x = (y * 7) % 11; x < W; x += 11 + (y % 5)) R(ctx, '#1f3a56', x, y, 3 + (y - 84) / 20, 1);
      R(ctx, '#1a0f08', 146, 72, 28, 36); R(ctx, '#2a1a0e', 148, 74, 24, 4); seatedOne(ctx, true);
      R(ctx, '#3a2210', 96, 104, 128, 10); R(ctx, '#5a3418', 92, 100, 136, 6); R(ctx, '#7a4a22', 92, 100, 136, 2);
      R(ctx, '#2a1a0e', 100, 114, 6, 22); R(ctx, '#2a1a0e', 214, 114, 6, 22);
      for (const lx of [100, 214]) for (let i = 0; i < 3; i++) R(ctx, '#3a5a88', lx - 4 - i * 3, 137 + i * 2, 14 + i * 6, 1);   // where the legs stand in the water
      R(ctx, '#e8dcc0', 128, 94, 30, 7); R(ctx, '#d8ccb0', 158, 94, 30, 7); R(ctx, '#8a7a5a', 157, 94, 2, 7);
      R(ctx, '#e8e0c8', 204, 90, 4, 10); R(ctx, '#ffe88a', 205, 86, 2, 4);
      R(ctx, '#2a1a0e', 196, 128, 34, 5); R(ctx, '#2a1a0e', 200, 133, 3, 22); R(ctx, '#2a1a0e', 224, 133, 3, 18); R(ctx, '#3a2210', 226, 104, 4, 26);   // the near chair, out from the table
      for (let i = 0; i < 3; i++) R(ctx, '#3a5a88', 192 - i * 3, 157 + i * 2, 16 + i * 6, 1);
      return { lamps: [[206, 86, 70, '#ffd070']] };
    }
    if (node === 'leave') {   // far behind you: a small table and a light on the sand
      R(ctx, '#2a1a0e', 150, 122, 22, 3); R(ctx, '#1a0f08', 152, 125, 2, 6); R(ctx, '#1a0f08', 168, 125, 2, 6); R(ctx, '#ffe88a', 160, 119, 1, 2);
      for (let i = 0; i < 9; i++) R(ctx, '#2a1a0e', 158 + i * 3 + (i % 2) * 2, 140 + i * 4, 3, 2);   // your steps
      return { lamps: [[160, 119, 18, '#ffd070']] };
    }
    const far = node !== 'sit';
    // the far chair, and in it (not when you sit there) the shape
    R(ctx, '#1a0f08', 146, 72, 28, 36); R(ctx, '#2a1a0e', 148, 74, 24, 4);
    if (far && node !== 'sleep') seatedOne(ctx, node === 'table');   // seen at last (CANON 2026-11-18): only ever this much
    if (node === 'sleep') { R(ctx, '#3a3040', 152, 76, 16, 32); R(ctx, '#8a8090', 155, 66, 10, 10); R(ctx, '#c8c0c8', 154, 64, 12, 4); }   // only an old woman, very tired
    // the table
    R(ctx, '#3a2210', 96, 104, 128, 10); R(ctx, '#5a3418', 92, 100, 136, 6); R(ctx, '#7a4a22', 92, 100, 136, 2);
    R(ctx, '#2a1a0e', 100, 114, 6, 34); R(ctx, '#2a1a0e', 214, 114, 6, 34);
    // the book, open, and the pen
    R(ctx, '#e8dcc0', 128, 94, 30, 7); R(ctx, '#d8ccb0', 158, 94, 30, 7); R(ctx, '#8a7a5a', 157, 94, 2, 7);
    for (let i = 0; i < 3; i++) { R(ctx, '#5a4a3a', 131, 95 + i * 2, 22 - i * 5, 1); R(ctx, '#5a4a3a', 161, 95 + i * 2, 20 - i * 3, 1); }
    if (node !== 'rises') R(ctx, '#1a0f08', 184, 90, 1, 8);
    // the die (none on the table once the tune is kept)
    if (node !== 'tune') die20(ctx, 112, 94);
    // the candle (arriving: every candle on the table is lit)
    R(ctx, '#e8e0c8', 204, 90, 4, 10); R(ctx, '#ffe88a', 205, 86, 2, 4);
    const more = node === 'table' ? candles(ctx, [98, 122, 194, 218], 94) : [];
    if (way && way !== 'none') tableDrawing(ctx, way, 94, 101);
    // the near chair: its back to you (or, when you sit, the far one is empty and you look across at Mara's)
    const nx = way ? 70 : 0;   // your chair has been pulled out for you (and it leaves the drawing in sight)
    R(ctx, '#2a1a0e', 140 + nx, 132, 40, 6); R(ctx, '#2a1a0e', 142 + nx, 138, 4, 30); R(ctx, '#2a1a0e', 174 + nx, 138, 4, 30); R(ctx, '#3a2210', 140 + nx, 120, 40, 4);
    return { lamps: [[206, 86, node === 'rises' ? 40 : 64, '#ffd070'], ...more] };
  },
  // Your Seat, after: from the far chair, inside the hut. The table, the book, the candle; the door open on the evening and a ship you do
  // not know at the water; someone in the doorway
  seat(ctx) {
    ramp(ctx, (x, y) => 0.12 + 0.18 * fbm(x / 9, y / 9, 31) * (1 - Math.hypot((x - 160) / 260, (y - 120) / 160)), WARM);
    R(ctx, '#3a5a88', 138, 40, 44, 74); ramp(ctx, (x, y) => (x < 140 || x >= 180 || y < 42 || y >= 112 ? null : y < 86 ? 0.5 + 0.4 * (y - 42) / 44 : 0.3 + 0.1 * fbm(x / 4, y / 2, 33)), ['#05040a', '#1a1030', '#3a1a50', '#7a2a60', '#d0603a', '#ffc070']);
    R(ctx, '#2a1a0e', 136, 38, 48, 3); R(ctx, '#2a1a0e', 136, 38, 3, 78); R(ctx, '#2a1a0e', 181, 38, 3, 78);
    R(ctx, '#e8e8f0', 147, 84, 12, 1); R(ctx, '#7a4a22', 145, 86, 18, 3); R(ctx, '#2a1a0e', 153, 70, 1, 16); R(ctx, '#4a9a5a', 150, 72, 8, 10); R(ctx, '#5ab06a', 154, 74, 6, 6);   // green sails, new paint
    R(ctx, '#0b0a12', 164, 70, 10, 42); R(ctx, '#0b0a12', 165, 62, 8, 9); R(ctx, '#0b0a12', 161, 74, 3, 18); R(ctx, '#0b0a12', 174, 74, 3, 16);   // someone in the door, not yet in
    R(ctx, '#3a2210', 20, 128, 280, 52); R(ctx, '#5a3418', 16, 122, 288, 8); R(ctx, '#7a4a22', 16, 122, 288, 2);
    R(ctx, '#e8dcc0', 104, 132, 54, 30); R(ctx, '#d8ccb0', 158, 132, 54, 30); R(ctx, '#8a7a5a', 157, 132, 2, 30);   // the book, open, its pages full
    for (let i = 0; i < 13; i++) { R(ctx, '#5a4a3a', 108, 134 + i * 2, 44 - (hash(i, 1, 34) * 14 | 0), 1); R(ctx, '#5a4a3a', 162, 134 + i * 2, 44 - (hash(i, 2, 34) * 14 | 0), 1); }
    R(ctx, '#1a0f08', 214, 128, 1, 14);   // the pen
    die20(ctx, 76, 118);   // the die, pushed across
    R(ctx, '#e8e0c8', 240, 104, 4, 18); R(ctx, '#ffe88a', 241, 98, 2, 6);
    return { lamps: [[242, 98, 90, '#ffd070'], [160, 80, 34, '#d0603a']] };
  },
  // Her book, open, once (Your Seat): every voyage before, far too dense to read. Lines, tallies, little ships; a page wet through now and
  // then; nothing that can be read. node: the page number (each page its own)
  book(ctx, node) {
    const pg = parseInt(node, 10) || 0;
    ramp(ctx, (x, y) => 0.08 + 0.06 * fbm(x / 9, y / 9, 51), WARM);
    for (const [px, side] of [[18, 0], [162, 1]]) {
      const s = pg * 2 + side, wet = hash(s, 1, 52) < 0.12;
      ramp(ctx, (x, y) => (x < px || x >= px + 140 || y < 14 || y >= 168 ? null : 0.62 + 0.18 * fbm(x / 11, y / 11, 53 + s) - (wet ? 0.25 * fbm(x / 5, y / 5, 54 + s) : 0) - (side ? (x - px < 6 ? 0.2 : 0) : (px + 140 - x < 6 ? 0.2 : 0))), PARCH);
      for (let y = 20; y < 162; y += 3) {   // rows in many hands, too small to read
        let x = px + 6 + (hash(y, s, 55) * 4 | 0);
        const hand = hash(y >> 4, s, 56), ink = hand < 0.15 ? '#7a1a1a' : hand < 0.3 ? '#3a3a5a' : '#3a2a1a';
        while (x < px + 132) {
          const r = hash(x, y + s * 999, 57);
          if (r < 0.06) { R(ctx, ink, x, y - 2, 1, 3); R(ctx, ink, x + 2, y - 2, 1, 3); R(ctx, ink, x + 4, y - 2, 1, 3); R(ctx, ink, x + 6, y - 2, 1, 3); R(ctx, ink, x - 1, y - 1, 9, 1); x += 11; continue; }   // a tally
          if (r < 0.085) { R(ctx, ink, x, y, 6, 1); R(ctx, ink, x + 1, y + 1, 4, 1); R(ctx, ink, x + 3, y - 3, 1, 3); R(ctx, ink, x + 4, y - 3, 2, 2); x += 9; continue; }   // a little ship
          const w = 2 + (hash(x, y, 58 + s) * 9 | 0); R(ctx, ink, x, y, w, 1); if (hash(x, y, 59) < 0.3) R(ctx, ink, x + (w >> 1), y - 1, 1, 1); x += w + 2;
        }
      }
    }
    return { lamps: [] };
  },
  house(ctx, node) {   // the lamp room: a huge steady lamp, a round desk, a ledger, an hourglass that has stopped
    lantern(ctx, WARM, 160, 70, 150, 105, 12);
    R(ctx, '#ffd23a', 146, 30, 28, 26); R(ctx, '#fff4b0', 150, 34, 20, 18); R(ctx, '#3a2210', 138, 56, 44, 6);
    R(ctx, '#5a3418', 60, 112, 200, 8); R(ctx, '#3a2210', 70, 120, 10, 40); R(ctx, '#3a2210', 240, 120, 10, 40);
    R(ctx, '#e8dcc0', 120, 100, 44, 12); R(ctx, '#b8a880', 120, 108, 44, 4); R(ctx, '#6a3a1a', 128, 94, 28, 6);
    R(ctx, '#e8c050', 192, 98, 10, 14); R(ctx, '#ffe88a', 194, 100, 6, 4);
    if (node !== 'door') { R(ctx, '#2a1a0e', 180, 74, 6, 24); R(ctx, '#e8e0d0', 178, 62, 10, 14); R(ctx, '#e8b890', 180, 66, 6, 6); }   // the keeper
    return { lamps: [[160, 44, 90, '#ffd070']] };
  },
  bellreef(ctx, node) {   // green water over a reef, a belfry roof, a bell
    ramp(ctx, (x, y) => { const r = Math.hypot((x - 160) / 160, (y - 90) / 90), n = fbm(x / 9, y / 9, 55); return (1.05 - r * 0.8) * (0.55 + 0.6 * n) + 0.08; }, TEAL);
    for (let i = 0; i < 30; i++) R(ctx, '#9fe0d8', hash(i, 1, 9) * W, 20 + hash(i, 2, 9) * 130, 1, 1);
    R(ctx, '#3a2f30', 100, 112, 120, 30); R(ctx, '#2a2024', 112, 100, 96, 16);
    R(ctx, '#5a3418', 128, 68, 64, 40); R(ctx, '#3a2210', 124, 62, 72, 8); R(ctx, '#7a4a22', 136, 54, 48, 10); R(ctx, '#3a2210', 132, 48, 56, 8);
    R(ctx, '#c9a85c', 148, 78, 24, 22); R(ctx, '#ffd23a', 152, 82, 16, 8); R(ctx, '#8a6a30', 156, 98, 8, 6);
    if (node === 'town') { for (let i = 0; i < 6; i++) { R(ctx, '#2a1a0e', 20 + i * 52, 118, 36, 26); R(ctx, '#7a3a2a', 16 + i * 52, 108, 44, 12); R(ctx, '#ffd23a', 30 + i * 52, 128, 6, 8); } }
    return { lamps: [[160, 84, 80, '#58f0e0']] };
  },
  ferry(ctx, node) {   // a grey pier and a grey lantern in fog
    ramp(ctx, (x, y) => (0.3 + 0.4 * (1 - y / H) + 0.2 * fbm(x / 12, y / 12, 61)) * (1 - 0.3 * Math.hypot((x - 160) / 200, (y - 90) / 110)), GREY);
    R(ctx, '#2a2a38', 40, 118, 240, 10); for (let i = 0; i < 9; i++) R(ctx, '#15151f', 50 + i * 28, 128, 6, 22);
    R(ctx, '#4a4a5a', 148, 80, 4, 40); R(ctx, '#b8b8c0', 142, 70, 16, 14); R(ctx, '#e8e8f0', 146, 74, 8, 6);
    R(ctx, '#15151f', 200, 92, 14, 26); R(ctx, '#2a2a38', 202, 84, 10, 10);   // the passenger
    return { lamps: [[150, 76, 70, '#c8c8d8']] };
  },
  hollow(ctx, node) {   // a lamp-lit pier at dusk, a figure with wet hands
    lantern(ctx, TEAL, 160, 78, 150, 100, 71);
    R(ctx, '#2a3a48', 30, 118, 260, 10); for (let i = 0; i < 10; i++) R(ctx, '#0b1020', 36 + i * 26, 128, 6, 22);
    R(ctx, '#1a2a3a', 150, 80, 22, 40); R(ctx, '#e8e0d0', 154, 66, 14, 16); R(ctx, '#1a1a2a', 157, 71, 2, 2); R(ctx, '#1a1a2a', 163, 71, 2, 2);
    R(ctx, '#9fe0d8', 150, 112, 6, 8); R(ctx, '#9fe0d8', 166, 112, 6, 8);
    return { lamps: [[160, 70, 90, '#9fe0d8']] };
  },
  musichouse(ctx, node) {   // a house on four legs in black water, one window, three notes drifting
    ramp(ctx, (x, y) => (0.25 + 0.3 * (y / H) + 0.2 * fbm(x / 10, y / 10, 81)) * (1 - 0.4 * Math.hypot((x - 160) / 190, (y - 90) / 100)), ['#05040a', '#0b1020', '#14263a', '#1f3a56', '#3a5a88', '#9fb8e0']);
    for (const lx of [118, 132, 188, 202]) { R(ctx, '#0b0a12', lx, 100, 4, 50); }
    R(ctx, '#15151f', 112, 70, 96, 34); R(ctx, '#0b0a12', 108, 62, 104, 10); R(ctx, '#2a2a38', 128, 50, 64, 14);
    R(ctx, '#ffd23a', 152, 78, 16, 14); R(ctx, '#fff4b0', 156, 82, 8, 6);
    for (let i = 0; i < 3; i++) { R(ctx, '#e8f0ff', 220 + i * 18, 60 - i * 12, 5, 5); R(ctx, '#e8f0ff', 224 + i * 18, 52 - i * 12, 1, 8); }
    return { lamps: [[160, 84, 70, '#ffd070']] };
  },
  raven(ctx, node) {   // two ships, the same, at dusk
    ramp(ctx, (x, y) => (y < 100 ? 0.15 + 0.5 * (1 - y / 100) : 0.12 + 0.1 * fbm(x / 8, y / 8, 91)), ['#05040a', '#1a1030', '#3a1a50', '#7a2a60', '#d0603a', '#ffc070']);
    const ship = (x, y, col, sail) => { R(ctx, col, x, y + 26, 70, 12); R(ctx, '#2a1a0e', x + 6, y + 38, 58, 4); R(ctx, '#3a2210', x + 34, y - 6, 3, 34); R(ctx, sail, x + 8, y, 26, 28); R(ctx, '#ffd23a', x + 50, y + 22, 6, 4); };
    ship(70, 62, '#7a4a22', '#e8dcc0'); ship(180, 66, '#2a2438', '#6a6a80');
    return { lamps: [[160, 70, 100, '#ff9a50']] };
  },
  colourspring(ctx, node) {   // the Colour's spring: a ring of pale stones on a dark sea and a hum of violet coming up through it
    ramp(ctx, (x, y) => { const r = Math.hypot((x - 160) / 150, (y - 92) / 78), n = fbm(x / 8, y / 8, 41); return Math.max(0, 1.05 - r * 0.95) * (0.55 + 0.7 * n); }, VIOLET);
    const cx = 160, cy = 96;
    for (let i = 0; i < 12; i++) { const a = (i / 12) * Math.PI * 2, x = cx + Math.cos(a) * 46, y = cy + Math.sin(a) * 18; R(ctx, '#c8c4d8', x - 6, y - 5, 12, 8); R(ctx, '#7a7690', x - 6, y + 1, 12, 3); }
    if (node === 'stones' || node === 'seal') { R(ctx, '#07040e', cx - 14, cy - 5, 28, 10); R(ctx, '#e8b0ff', cx - 9, cy - 2, 18, 4); }
    if (node === 'seal') { R(ctx, '#d8d4e8', cx - 22, cy + 22, 44, 22); R(ctx, '#8a86a4', cx - 22, cy + 38, 44, 6); }
    for (let i = 0; i < 40; i++) { const a = hash(i, 3, 6) * 6.28, d = 8 + hash(i, 4, 6) * 70; R(ctx, '#f0c8ff', cx + Math.cos(a) * d, cy - 10 - hash(i, 5, 6) * 50 + Math.sin(a) * 8, 1, 1); }
    return { lamps: [[cx, cy, 82, '#d070ff']] };
  },
  larder(ctx, node) {
    lantern(ctx, WARM, 160, 74, 130, 95, 8);
    const lamps = [[157, 40, 34, '#ffb050']];
    if (node === 'door' || node === 'washing') {
      R(ctx, '#2a1a0e', 40, 52, 240, 2);   // the line
      for (let i = 0; i < 9; i++) R(ctx, ['#e8dcc0', '#b8c8d8', '#c87a5a'][i % 3], 60 + i * 24, 54, 10 + (i % 2) * 2, 16 + (i * 5) % 10);
      R(ctx, '#2a1a0e', 150, 90, 20, 50); R(ctx, '#4a2c16', 146, 86, 28, 4);   // the narrow way on
      R(ctx, '#5a5a66', 176, 120, 10, 12); R(ctx, '#9a9aa6', 178, 118, 6, 3);
    } else {
      shelves(ctx, true, node === 'pantry');
      R(ctx, '#3a2210', 112, 124, 14, 22); R(ctx, '#7a4a22', 112, 124, 14, 3);
      R(ctx, '#6a3a1a', 192, 126, 30, 20); R(ctx, '#3a2210', 192, 134, 30, 2);
      if (node !== 'pantry') { hermit(ctx, 150, 100); R(ctx, '#5a5a66', 176, 120, 10, 12); R(ctx, '#9a9aa6', 178, 118, 6, 3); }
      for (let i = 0; i < 6; i++) R(ctx, '#e8dcc0', 214 + i * 6, 40, 3, 11 + (i * 5) % 7);
      R(ctx, '#2a1a0e', 210, 38, 38, 2);
    }
    R(ctx, '#ffd23a', 154, 38, 6, 8);
    return { lamps };
  },
  niche(ctx, node) {
    lantern(ctx, GREY, 160, 70, 170, 110, 33);
    const near = node === 'door' ? 40 : 110;
    for (let col = 0; col < 16; col++) for (let row = 0; row < 8; row++) {   // tally marks in groups of five
      const bx = 36 + col * 16, by = 40 + row * 13; if (Math.hypot(bx - 160, by - 70) > near) continue;   // (the top stays clear for the title)
      for (let k = 0; k < 4; k++) R(ctx, '#e8e4c8', bx + k * 3, by, 1, 8); R(ctx, '#e8e4c8', bx - 1, by + 3, 13, 1);
    }
    const lamps = [[160, 92, 44, '#e8e4c0']];
    if (node === 'shelf') {
      R(ctx, '#0b0a12', 110, 104, 100, 6); R(ctx, '#3a3a48', 102, 100, 116, 6);
      R(ctx, '#7a4a22', 126, 84, 22, 16); R(ctx, '#3a2210', 126, 91, 22, 1); R(ctx, '#c9a85c', 134, 90, 4, 3);
      R(ctx, '#c9a85c', 168, 90, 16, 10); R(ctx, '#ffd23a', 170, 92, 12, 6); R(ctx, '#3a2210', 175, 94, 2, 2);
    } else R(ctx, '#e8e4c8', 120, 146, 80, 2), R(ctx, '#e8e4c8', 128, 150, 64, 1);   // the writing at the bottom
    return { lamps };
  },
  grotto(ctx, node, tide) {
    const k = node === 'door' ? 0.22 : node === 'ledge' ? 0.34 : 0.5, cx = 160, cy = 84;
    ramp(ctx, (x, y) => {
      const dx = (x - cx) / 150, dy = (y - cy) / 84, r = Math.hypot(dx, dy), n = fbm(x / 9, y / 9, 3), rin = k;
      if (r < rin) return 0.78 + 0.2 * (1 - r / rin) + n * 0.1;
      return (0.55 - (r - rin) * 0.75 + (n - 0.5) * 0.35) * (0.6 + 0.4 * Math.sin(r * 22 + n * 5) * 0.5 + 0.2);
    }, TEAL);
    stal(ctx, 4, '#0b1020', 26, 14);
    const lamps = [[cx, cy + 10, 62 + k * 80, '#58f0e0']];
    if (node !== 'door') {
      const s = node === 'chest' ? 1.7 : 1;
      R(ctx, '#0b1c2a', 126 - 10 * (s - 1), 100 + 6 * (s - 1), 68 * s, 6); R(ctx, '#2a4a52', 128 - 10 * (s - 1), 98 + 6 * (s - 1), 64 * s, 3);
      chest(ctx, 150 - 10 * (s - 1), 86 + 8 * (s - 1), s);
    }
    return { lamps, water: Math.round(134 - tide * 36) };
  },
};

export class CaveScene {
  constructor(canvas) { this.cv = canvas; this.ctx = canvas.getContext('2d', { willReadFrequently: true }); this.bg = document.createElement('canvas'); this.bg.width = W; this.bg.height = H; this.t = 0; this.raf = 0; this.info = null; }
  /** kind: 'larder' | 'niche' | 'grotto'; node: the room id; tide: 0..1 (the grotto's rising water) */
  show(kind, node, tide = 0.25) {
    const build = caveRoom(kind, node, tide);
    if (this.room) { S.dropRoom(this.room); this.room = null; }
    const w = build ? S.W : W, hh = build ? S.H : H;
    this.cv.parentElement?.classList.toggle('solid', !!build);
    if (this.cv.width !== w) { this.cv.width = w; this.cv.height = hh; }
    if (build) { this.room = S.buildRoom(build, rt.dread || 0); this.room.camera = this.room.parts.camera; this.info = null; this.kind = kind; this.frame(); return; }
    const b = this.bg.getContext('2d', { willReadFrequently: true });
    b.clearRect(0, 0, W, H); R(b, '#05040a', 0, 0, W, H);
    this.kind = kind; this.tide = tide; this.info = (SCENES[kind] || SCENES.larder)(b, node, tide);
    this.frame();
  }
  frame() {
    if (this.room) { this.room.parts.tick(this.t); S.draw(this.room, 0, (rt.dread || 0) > 0.55); this.ctx.drawImage(S.canvas(), 0, 0); return; }
    if (!this.info) return;
    const c = this.ctx; c.drawImage(this.bg, 0, 0);
    const t = this.t, wob = (i) => 0.82 + 0.18 * Math.sin(t * 7 + i * 2) + 0.06 * Math.sin(t * 13 + i);
    this.info.lamps.forEach(([x, y, r, col], i) => glow(c, x, y, r, col, 0.4 * wob(i)));
    if (this.info.water != null) {   // rising water at the bottom, shimmering
      const top = this.info.water;
      for (let y = top; y < H; y++) for (let x = 0; x < W; x++) {
        const w = 0.35 + 0.4 * Math.sin(x / 6 + y / 3 + t * 1.6) * 0.5 + (y - top) / 90 * 0.3;
        R(c, w > BAYER[(y & 3) * 4 + (x & 3)] / 16 * 0.9 + 0.2 ? '#2a8890' : '#123a48', x, y, 1, 1);
      }
      for (let x = 20; x < 300; x += 17) R(c, '#9fe0d8', x + ((hash(x, 1, 5) * 8 + t * 6) % 24 | 0), top + 4 + (hash(x, 2, 5) * 26 | 0), 5, 1);
    }
  }
  start() { if (this.raf) return; let last = 0; const loop = (ts) => { this.raf = requestAnimationFrame(loop); if (ts - last < 110) return; this.t += (ts - last) / 1000 * (last ? 1 : 0); last = ts; this.frame(); }; this.raf = requestAnimationFrame(loop); }
  stop() { cancelAnimationFrame(this.raf); this.raf = 0; }
}
export const caveLook = (kind) => (kind === 'grotto' ? 'passage' : 'lantern');   // the Colour's spring uses the lantern look
/** a scene painted elsewhere (seatart.js: the six): fn(ctx, node) draws the picture and returns { lamps } */
export const addScene = (kind, fn) => { SCENES[kind] = fn; };
/** a still of a scene (the Table, its endings): painted once, lamps and all, as a data URL for an <img> */
export function paintStill(kind, node) {
  const cv = document.createElement('canvas'); cv.width = W; cv.height = H;
  const sc = new CaveScene(cv); sc.show(kind, node); return cv.toDataURL();
}
