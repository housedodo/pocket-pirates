// What is seen of the six (src/seats.js). They are never drawn, anywhere (owner, 2026-12-23: "never show them on screen"): not on a card, not at the
// Table, not in the ending. What tells their stories is where they were: the painted cards show their places with nobody in them, a small
// place of their own stands by the pier on their island and changes with every errand (seatSpot), a taken chair at the Table is a chair
// pulled out with a thing on the wood before it, and in The Last Errand only footprints walk away (systems/lasterrand.js). The ones who
// waited are not drawn either, only their doors. No shadow, no hand, no hint of a shape: somebody has just been here, or is about to be.
// The cards are small stage sets built with Builder, drawn once at 320x180 by a renderer of their own and dithered down like every other
// picture in the game. No image files; tools/seatart/export.cjs writes them out as PNGs for repainting.
import * as THREE from 'three';
import { Builder } from './builder.js';
import { TILE } from './textures.js';
import { mats } from './psx.js';
import { addScene, W, H } from './cavescene.js';

const WHITE = TILE.white;
/** the thing each of them left behind, small, on the wood at x, y, z (chest.js has the words) */
export function keepsake(b, id, x, y, z, ry = 0) {
  b.push(x, y, z, ry);
  if (id === 'hollis') { b.cyl(0, 0, 0, 0.17, 0.17, 0.11, 9, '#a8b0b0'); b.cyl(0, 0.11, 0, 0.18, 0.17, 0.045, 9, '#c8574a'); b.box(0, 0.155, 0, 0.07, 0.03, 0.03, '#e0d8c0'); }
  if (id === 'ivo') { b.cyl(0, 0, 0, 0.1, 0.1, 0.055, 7, '#c8b080', TILE.rope); b.box(0.05, 0.03, 0.02, 0.2, 0.05, 0.05, '#d8c498', TILE.rope); b.box(-0.02, 0.05, 0, 0.055, 0.05, 0.2, '#b89a68', TILE.rope); b.box(0.2, 0, 0.09, 0.22, 0.03, 0.03, '#c8b080', TILE.rope); }
  if (id === 'esme') { b.cyl(0, 0, 0, 0.13, 0.14, 0.02, 8, '#ece4d4'); b.cyl(0, 0.02, 0, 0.055, 0.09, 0.11, 8, '#ece4d4', WHITE, true, '#8a4a20'); b.cyl(0, 0.09, 0, 0.088, 0.093, 0.02, 8, '#3a5a9a', WHITE, false); b.box(0.105, 0.05, 0, 0.04, 0.05, 0.02, '#ece4d4'); }
  if (id === 'greta') { b.box(0, 0, 0, 0.36, 0.012, 0.27, '#e8dec2'); fish(b, 0, 0.013, 0, 0.1, '#3a5068'); }
  if (id === 'bastien') { b.box(0, 0, 0, 0.25, 0.012, 0.34, '#e8dec2'); for (let i = 0; i < 4; i++) b.box(0, 0.012, -0.12 + i * 0.075, 0.18, 0.006, 0.012, '#4a3a30'); b.box(-0.06, 0.014, 0.03, 0.1, 0.006, 0.03, '#8a8a90'); }
  if (id === 'dorin') { b.box(0, 0, 0, 0.5, 0.085, 0.1, '#8a5a2c'); b.box(0, 0.085, 0, 0.15, 0.008, 0.06, '#c8e0a0'); b.box(0, 0.093, 0, 0.035, 0.006, 0.05, '#f4f8e0'); for (const s of [-0.24, 0.24]) b.box(s, 0, 0, 0.03, 0.09, 0.105, '#c8a040'); }
  b.pop();
}
function fish(b, x, y, z, s, col) { b.box(x - s * 0.2, y, z, s * 1.5, 0.006, s * 0.5, col); b.box(x - s * 0.2, y, z, s * 0.9, 0.007, s * 0.85, col); b.box(x + s * 0.85, y, z, s * 0.35, 0.006, s * 0.9, col); }
/** the drawing Greta leaves: everybody at the table, seen from above */
export function lastDrawing(b, x, y, z) { b.box(x, y, z, 0.42, 0.012, 0.3, '#e8dec2'); b.box(x, y + 0.012, z, 0.2, 0.006, 0.08, '#4a3a30'); for (let i = 0; i < 3; i++) for (const s of [-1, 1]) b.box(x - 0.07 + i * 0.07, y + 0.012, z + s * 0.085, 0.035, 0.006, 0.035, '#4a3a30'); b.box(x - 0.15, y + 0.012, z, 0.035, 0.006, 0.035, '#a03028'); }

// ---------------------------------------------------------------- the chairs at the Table: three a side, facing the wood
/** place i (0..5, in the order of seats.js PEOPLE): the chair, the way it faces, and where their thing lies on the wood */
export const PLACES = [0, 1, 2, 3, 4, 5].map((i) => { const side = i < 3 ? -1 : 1, n = i % 3; return { x: -1.1 + n * 1.1, z: side * 1.32, ry: side < 0 ? 0 : Math.PI, side, tx: (side < 0 ? [-1.12, 0.08, 1.36] : [-1.24, 0.08, 1.02])[n], tz: side * 0.62 }; });
/** a plain chair like the other two. how: 'in' (pushed in under the table: nobody has come, or they have gone) or 'out' (drawn back and turned
 *  a little, as somebody sits in it) */
export function sideChair(b, i, gy, how = 'in') {
  const p = PLACES[i], out = how === 'out'; b.push(p.x, gy(p.x, p.z), p.z - (out ? 0 : p.side * 0.42), p.ry + (out ? [0.2, -0.14, 0.1, -0.22, 0.16, -0.1][i] : 0));
  b.box(0, 0.48, 0, 0.62, 0.07, 0.6, '#d8d0be'); b.box(0, 0.5, -0.28, 0.62, 0.86, 0.07, '#cfc6b2');
  for (const [x, z] of [[-0.26, -0.26], [0.26, -0.26], [-0.26, 0.26], [0.26, 0.26]]) b.box(x, -0.3, z, 0.07, 0.8, 0.07, '#4a3a2a');
  b.pop();
}

// ---------------------------------------------------------------- the painted cards
const IDS = ['hollis', 'ivo', 'esme', 'greta', 'bastien', 'dorin'];
const cup = (b, x, y, z) => { b.cyl(x, y, z, 0.05, 0.08, 0.1, 7, '#ece4d4'); b.cyl(x, y + 0.07, z, 0.081, 0.084, 0.02, 7, '#3a5a9a', WHITE, false); };
const room = (b, wall, tile, floor) => { b.box(0, -0.1, 0, 12, 0.1, 7, floor, TILE.planks); for (let i = -5; i < 5; i++) b.box(i * 1.2 + 0.6, 0, -1.7, 1.2, 3.6, 0.1, wall, tile); b.box(0, 0, -1.6, 12, 0.18, 0.08, '#3a2618'); };
const table = (b, x, z, w = 1.6, col = '#8a5a34') => { b.box(x, 0.76, z, w, 0.08, 0.72, col, TILE.planks); for (const s of [-1, 1]) for (const q of [-0.28, 0.28]) b.box(x + s * (w / 2 - 0.1), 0, z + q, 0.09, 0.76, 0.09, '#5a3a22'); };
const windowOn = (b, x, y, col = '#ffd070') => { b.box(x, y, -1.64, 0.9, 1.0, 0.06, '#5a3a22'); b.box(x, y + 0.08, -1.62, 0.74, 0.84, 0.06, col); b.box(x, y + 0.08, -1.58, 0.06, 0.84, 0.05, '#5a3a22'); b.box(x, y + 0.48, -1.58, 0.74, 0.06, 0.05, '#5a3a22'); };
const sea = (b, y = -0.6, col = '#2f9ab0') => { for (let i = 0; i < 9; i++) b.box((i % 2) * 0.6, y - 0.02 * i, -3 - i * 2, 44, 0.06, 2, i % 2 ? col : '#3aa8b8'); };
const quay = (b, col = '#a07a50') => { b.box(0, -0.16, 0.6, 12, 0.16, 3.6, col, TILE.planks); for (const x of [-3, 0.2, 3]) b.cyl(x, -1, -1.2, 0.14, 0.14, 1.5, 6, '#5a4632', TILE.bark); };
const stone = (b, x, y, z, w, h, d, k, base = '#a8a496') => { const c = new THREE.Color(base).multiplyScalar(0.86 + ((k * 37) % 11) / 36); b.box(x, y, z, w - 0.04, h - 0.03, d, c, TILE.stone); };
const lampOn = (b, x, y, z, lit = true) => { b.cyl(x, y, z, 0.14, 0.1, 0.1, 7, '#b08a3a'); b.box(x, y + 0.1, z, 0.14, 0.22, 0.14, lit ? '#ffd860' : '#4a4a48', lit ? TILE.glow : WHITE); b.cyl(x, y + 0.32, z, 0.13, 0.05, 0.08, 7, '#b08a3a'); };
const steam = (b, x, y, z) => { for (let i = 0; i < 4; i++) b.blob(x + Math.sin(i * 1.9) * 0.05, y + i * 0.13, z, 0.05 + i * 0.012, 0.05, 0.04, '#d8dcd8', WHITE, 0.3, i); };
const stool = (b, x, z, ry = 0, y = 0) => { b.push(x, y, z, ry); b.cyl(0, 0.5, 0, 0.24, 0.24, 0.07, 8, '#8a5a34', TILE.planks); for (const [q, r] of [[-0.14, -0.14], [0.14, -0.14], [-0.14, 0.14], [0.14, 0.14]]) b.box(q, 0, r, 0.06, 0.5, 0.06, '#5a3a22'); b.pop(); };
const apron = (b, x, y, z) => { b.box(x, y, z, 0.05, 0.05, 0.12, '#3a3034'); b.box(x, y - 0.86, z + 0.05, 0.42, 0.62, 0.05, '#e8dcc0'); b.box(x, y - 0.24, z + 0.05, 0.24, 0.22, 0.05, '#e8dcc0'); b.box(x - 0.1, y - 0.04, z + 0.05, 0.03, 0.1, 0.03, '#d8ccb0'); b.box(x + 0.1, y - 0.04, z + 0.05, 0.03, 0.1, 0.03, '#d8ccb0'); };
const netOn = (b, x0, x1, y0, y1, z, torn) => { const n = Math.round((x1 - x0) / 0.2), m = Math.round((y1 - y0) / 0.2); for (let i = 0; i <= n; i++) { const x = x0 + i * (x1 - x0) / n, hole = torn && i > n * 0.35 && i < n * 0.72; b.box(x, hole ? y0 + (y1 - y0) * 0.6 : y0, z, 0.022, hole ? (y1 - y0) * 0.4 : y1 - y0, 0.022, '#d0c098', TILE.rope); } for (let j = 0; j <= m; j++) { const y = y0 + j * (y1 - y0) / m; if (torn && j < m * 0.6) { b.box((x0 + x0 + (x1 - x0) * 0.35) / 2, y, z, (x1 - x0) * 0.35, 0.022, 0.022, '#d0c098', TILE.rope); b.box((x1 + x0 + (x1 - x0) * 0.72) / 2, y, z, (x1 - x0) * 0.28, 0.022, 0.022, '#d0c098', TILE.rope); } else b.box((x0 + x1) / 2, y, z, x1 - x0, 0.022, 0.022, '#d0c098', TILE.rope); } };
const paperFish = (b, x, y, z, i, big = false) => { const w = big ? 1.5 : 0.56, h = big ? 0.8 : 0.4, c = ['#3a5068', '#6a4a3a', '#4a6a5a'][i % 3]; b.box(x, y, z, w, h, 0.03, i % 2 ? '#ece2c8' : '#e0d4b4'); b.box(x - w * 0.06, y + h * 0.36, z + 0.02, w * 0.5, h * 0.28, 0.02, c); b.box(x + w * 0.27, y + h * 0.3, z + 0.02, w * 0.1, h * 0.4, 0.02, c); };
/** Greta's whale, side on, drawn in steps: a long head, the back falling to a thin tail, two flukes, a fin, a pale jaw */
const paperWhale = (b, x, y, z) => {
  const c = '#3a5068', q = 0.075, X = x - 0.66, Y = y + 0.42; b.box(x, y, z, 1.6, 0.86, 0.03, '#e8dcbc');
  const COL = [[-2, 2], [-3, 3], [-3, 3], [-3, 3], [-3, 3], [-3, 3], [-2, 3], [-2, 2], [-1, 2], [-1, 1], [0, 1], [0, 1], [0, 1], [0, 1], [0, 2], [1, 4], [2, 4]];   // each column of the body: from, to
  COL.forEach(([lo, hi], i) => b.box(X + i * q, Y + lo * q, z + 0.02, q, (hi - lo) * q, 0.02, c));
  b.box(X + 1.5 * q, Y - 3 * q, z + 0.03, q * 4, q, 0.02, '#8a9aa0'); b.box(X + 6 * q, Y - 4 * q, z + 0.02, q * 2, q * 2, 0.02, c); b.box(X + 5 * q, Y + 0.2 * q, z + 0.03, q * 0.6, q * 0.6, 0.02, '#e8dcbc');
};
const cake = (b, x, y, z, cut) => { b.cyl(x, y, z, 0.44, 0.44, 0.03, 10, '#d8d4c8'); b.push(x, y + 0.03, z, 0, 1, 1, 1, 0, 0.05); b.cyl(0, 0, 0, 0.34, 0.33, 0.22, 10, '#f0e4cc'); b.cyl(0.02, 0.22, 0, 0.22, 0.21, 0.18, 9, '#f0e4cc'); for (let i = 0; i < 5; i++) b.blob(Math.cos(i * 1.26) * 0.13, 0.43, Math.sin(i * 1.26) * 0.13, 0.055, 0.055, 0.055, ['#e8a030', '#d84a30', '#8ab040'][i % 3], WHITE, 0.05, i); if (cut) b.box(0.24, 0, 0.24, 0.24, 0.24, 0.24, '#a8683a'); b.pop(); };
const twoPlates = (b, x, y, z) => { for (const s of [0, 1]) { b.cyl(x + s * 0.5, y, z, 0.17, 0.19, 0.03, 9, '#e8e4d8'); b.box(x + s * 0.5, y + 0.03, z, 0.16, 0.11, 0.1, '#e8b878'); b.box(x + s * 0.5, y + 0.14, z, 0.16, 0.03, 0.1, '#f0e4cc'); } };
const fishOnBoard = (b, x, y, z) => { b.box(x, y, z, 0.95, 0.04, 0.42, '#b88a58', TILE.planks); for (let i = 0; i < 2; i++) { b.blob(x - 0.06 + i * 0.05, y + 0.11, z - 0.09 + i * 0.19, 0.3, 0.07, 0.09, i ? '#88a4b0' : '#7a98a8', WHITE, 0.06, i); b.box(x + 0.28 + i * 0.05, y + 0.05, z - 0.09 + i * 0.19, 0.08, 0.11, 0.13, '#5a7888'); } b.box(x - 0.42, y + 0.04, z + 0.27, 0.34, 0.02, 0.05, '#c8ccd0'); b.box(x - 0.2, y + 0.04, z + 0.27, 0.15, 0.04, 0.05, '#4a3020'); };
/** each: build(b, k) draws the set. For a home k is how many errands are done (0..3), for a far door which of its lines is on (0..2).
 *  bg: the colour behind it; tint: multiplies the whole picture; lamps: [x, y, r, colour] on the 320x180 */
const SETS = {
  hollis: { bg: '#3a2418', tint: [1.04, 0.92, 0.78], lamps: [[62, 112, 70, '#ff9a3a'], [262, 50, 46, '#ffd070']], build(b, k) {   // a kitchen, everything still warm
    room(b, '#b0835a', TILE.planks, '#8a6242'); windowOn(b, 2.5, 1.35);
    b.box(-2.0, 0, -0.8, 1.5, 0.95, 0.9, '#5a5452', TILE.stone); b.box(-2.0, 0.25, -0.34, 0.6, 0.4, 0.05, k > 2 ? '#2a2020' : '#ff9a30', k > 2 ? WHITE : TILE.glow); b.cyl(-2.0, 1.6, -1.1, 0.26, 0.2, 2.2, 6, '#4a4442'); b.cyl(-2.1, 0.95, -0.7, 0.3, 0.34, 0.36, 8, '#3a3a40'); if (k < 3) { b.cyl(-2.1, 1.27, -0.7, 0.3, 0.3, 0.05, 8, '#c8904a'); steam(b, -2.1, 1.42, -0.7); b.box(-1.95, 1.2, -0.6, 0.05, 0.42, 0.05, '#8a5a34'); }
    b.box(-0.4, 2.25, -1.55, 1.7, 0.06, 0.08, '#4a3020'); for (let i = 0; i < 4; i++) { b.cyl(-1.0 + i * 0.4, 1.86 - (i % 2) * 0.08, -1.5, 0.14, 0.15, 0.1, 7, ['#b0703a', '#6a6a70', '#c08040', '#5a5a60'][i]); b.box(-1.0 + i * 0.4, 1.96, -1.5, 0.03, 0.3, 0.03, '#3a3034'); }
    if (k > 2) apron(b, 1.35, 1.85, -1.55); table(b, 0.7, 0.35, 2.6); stool(b, k > 2 ? 0.7 : 1.05, k > 2 ? -0.3 : -0.35, 0.3);
    if (k === 0) { b.box(0.1, 0.84, 0.35, 0.95, 0.04, 0.42, '#b88a58', TILE.planks); b.box(-0.3, 0.88, 0.5, 0.34, 0.02, 0.05, '#c8ccd0'); b.box(-0.08, 0.88, 0.5, 0.15, 0.04, 0.05, '#4a3020'); b.blob(0.95, 0.92, 0.35, 0.12, 0.09, 0.1, '#e8e0d0', WHITE, 0.2, 2); }
    if (k === 1) fishOnBoard(b, 0.15, 0.84, 0.35);
    if (k === 2) { cake(b, 0.3, 0.84, 0.3, true); twoPlates(b, 1.0, 0.84, 0.45); }
    if (k > 2) b.box(0.7, 0.84, 0.35, 0.5, 0.02, 0.3, '#c8ccc0'); else b.cyl(-0.35, 0.84, 0.2, 0.12, 0.14, 0.2, 7, '#7a98a0');
  } },
  ivo: { bg: '#a8dce0', tint: [1, 0.98, 0.94], lamps: [], build(b, k) {   // the end of a quay: a net half done, the needle where it was put down
    sea(b); quay(b); for (const x of [-2.5, 1.9]) b.box(x, 0, -0.8, 0.13, 1.75, 0.13, '#5a4632', TILE.bark); b.box(-0.3, 1.66, -0.8, 4.7, 0.1, 0.11, '#6a5038', TILE.planks); netOn(b, -2.3, 1.7, 0.35, 1.66, -0.74, k < 2);
    b.box(0.75, 0, 0.1, 0.8, 0.5, 0.6, '#a07040', TILE.planks); if (k < 3) b.box(0.7, 0.5, 0.15, 0.3, 0.02, 0.05, '#e8dcc0'); else b.box(1.2, 1.2, -0.7, 0.3, 0.025, 0.05, '#e8dcc0');
    if (k < 2) b.blob(-0.05, 0.12, 0.35, 0.6, 0.16, 0.34, '#b8a478', TILE.rope, 0.3, 4); if (k === 1) { b.box(-1.9, 0, 0.9, 0.36, 0.02, 0.5, '#5a7a9a'); b.box(-1.35, 0, 0.95, 0.1, 0.03, 0.75, '#8a5a34'); b.cyl(-0.9, 0, 0.95, 0.2, 0.22, 0.24, 8, '#c8a878', TILE.rope); b.box(-0.45, 0, 1.0, 0.3, 0.07, 0.14, '#3a2a22'); b.box(-0.45, 0, 0.8, 0.3, 0.07, 0.14, '#3a2a22'); }   // her things, laid out
    if (k === 2) { b.box(0.62, 0.53, 0.05, 0.26, 0.02, 0.18, '#f0e8d0'); b.box(0.62, 0.55, 0.05, 0.27, 0.01, 0.03, '#c8b080', TILE.rope); }
    for (let i = 0; i < 4; i++) b.blob(-2.2 + i * 0.26, 0.09, 0.2 + (i % 2) * 0.14, 0.11, 0.1, 0.11, i % 2 ? '#c85a3a' : '#e8dcc0', WHITE, 0.05, i); b.cyl(2.45, 0, 0.3, 0.3, 0.34, 0.7, 8, '#7a5434', TILE.planks);
  } },
  esme: { bg: '#241a1c', tint: [1.02, 0.9, 0.8], lamps: [[30, 40, 90, '#ffe8b0']], build(b, k) {   // the chandlery, the ledger open; daylight only (Caravan Reef has no lit lamp of any kind)
    room(b, '#7a5a48', TILE.planks, '#5a4234'); const lit = k < 3;
    for (const y of [1.25, 1.85, 2.45]) b.box(0, y, -1.45, 6.4, 0.07, 0.4, '#4a3020', TILE.planks);
    for (let i = 0; i < 6; i++) { b.cyl(-2.6 + i * 1.02, 1.32, -1.4, 0.22, 0.22, 0.18, 8, i % 2 ? '#c8b080' : '#b89a68', TILE.rope); b.cyl(-2.5 + i * 0.98, 1.92, -1.4, 0.12, 0.14, 0.28, 6, ['#8a3a2a', '#3a5a4a', '#c8a050', '#4a4a5a'][i % 4]); b.box(-2.6 + i * 1.05, 2.52, -1.4, 0.4, 0.28, 0.3, i % 2 ? '#a07a50' : '#8a6440', TILE.planks); }
    b.box(0, 0, 0.35, 5.4, 0.82, 0.6, '#6e4a30', TILE.planks); b.box(0, 0.82, 0.35, 5.6, 0.07, 0.74, '#9a6a42', TILE.planks);
    if (lit) { b.box(-0.2, 0.89, 0.34, 0.76, 0.05, 0.46, '#e8dec2'); b.box(-0.2, 0.895, 0.34, 0.03, 0.055, 0.46, '#7a2a20'); for (let i = 0; i < 4; i++) b.box(-0.39, 0.94, 0.18 + i * 0.09, 0.24, 0.004, 0.015, '#4a3a30'); b.box(0.05, 0.945, 0.3, 0.03, 0.02, 0.3, '#2a2420'); } else { b.box(-0.2, 0.89, 0.34, 0.42, 0.09, 0.46, '#7a2a20'); b.cyl(0.9, 0.89, 0.34, 0.27, 0.27, 0.17, 8, '#d8c498', TILE.rope); b.box(0.9, 0.98, 0.62, 0.2, 0.1, 0.02, '#e8dec2'); }
    for (const x of [-1.85, -1.5, 1.8]) lampOn(b, x, 0.89, 0.3, false);
    if (k === 1) { for (let i = 0; i < 2; i++) b.box(0.6 + i * 0.44, 0.89, 0.3, 0.4, 0.3, 0.36, '#8a6440', TILE.planks); b.box(0.82, 1.18, 0.3, 1.0, 0.05, 0.5, '#6a7a88'); b.box(0.82, 0.96, 0.54, 1.0, 0.24, 0.03, '#6a7a88'); }   // what crates?
    if (k === 2) { b.box(0.8, 0.89, 0.32, 0.46, 0.26, 0.36, '#9a6a3a', TILE.planks); b.box(0.8, 0.89, 0.32, 0.09, 0.275, 0.375, '#c8b080', TILE.rope); b.box(0.8, 0.98, 0.32, 0.47, 0.06, 0.375, '#c8b080', TILE.rope); }
  } },
  greta: { bg: '#1e2430', tint: [0.96, 0.9, 0.84], lamps: [[218, 72, 74, '#ffd070']], build(b, k) {   // a desk in good light; the pencil still rolls
    room(b, '#8a8a88', TILE.planks, '#5a5048'); if (k > 0) paperWhale(b, -0.2, 1.5, -1.6);
    for (let i = 0; i < 6; i++) paperFish(b, [-2.6, -1.9, -1.3, 1.0, 1.7, 2.4][i], 1.55 + (i % 3) * 0.26, -1.6, i); if (k > 0) { b.box(0.38, 1.66, -1.57, 0.14, 0.05, 0.02, '#7a4a2a'); b.box(0.38, 1.7, -1.57, 0.02, 0.12, 0.02, '#7a4a2a'); b.box(0.43, 1.72, -1.57, 0.08, 0.08, 0.02, '#c84a3a'); }   // the whale, a small ship beside it for scale
    table(b, 0.2, 0.3, 3.0, '#7a5a40'); stool(b, k > 2 ? 0.2 : -0.15, k > 2 ? -0.35 : -0.5, 0.4); lampOn(b, 1.35, 0.84, 0.2);
    if (k < 3) { b.box(0.1, 0.84, 0.3, 0.7, 0.02, 0.46, '#f0e8d0'); b.box(0.34, 0.86, 0.42, 0.26, 0.02, 0.025, '#c8904a'); b.box(-0.75, 0.84, 0.3, 0.44, 0.03, 0.34, '#e0d6bc'); b.box(-0.77, 0.87, 0.32, 0.44, 0.02, 0.34, '#ece2c8'); }
    if (k === 0) { b.box(0.02, 0.86, 0.22, 0.24, 0.005, 0.015, '#4a5a68'); b.box(-0.04, 0.86, 0.28, 0.015, 0.005, 0.12, '#4a5a68'); } if (k === 1) { b.box(0.06, 0.86, 0.26, 0.4, 0.005, 0.12, '#3a5068'); b.box(0.32, 0.86, 0.26, 0.07, 0.005, 0.18, '#3a5068'); } if (k === 2) { b.cyl(0.72, 0.84, 0.24, 0.15, 0.15, 0.36, 8, '#a8e0b0'); b.cyl(0.72, 1.2, 0.24, 0.16, 0.16, 0.05, 8, '#3a2a20'); b.box(0.72, 0.98, 0.4, 0.17, 0.1, 0.01, '#e8dec2'); }
    for (let i = 0; i < 2; i++) { b.cyl(-1.12 - i * 0.02, 0.84, 0.02 + i * 0.36, 0.1, 0.1, 0.26, 7, ['#8ab8a8', '#a8b8a0'][i]); b.cyl(-1.12 - i * 0.02, 1.1, 0.02 + i * 0.36, 0.11, 0.11, 0.05, 7, '#6a4a30'); }
  } },
  bastien: { bg: '#9ccfd8', tint: [1, 0.97, 0.92], lamps: [], build(b, k) {   // church steps: a stand, and boxes for the singers to stand on
    b.box(0, -0.7, 0, 14, 0.1, 7, '#a89a74', TILE.sand); for (let i = 0; i < 3; i++) b.box(0, -0.6 + i * 0.2, 0.9 - i * 0.5, 5.6 - i * 0.5, 0.2, 2.4 - i * 0.5, ['#b0a894', '#bcb4a0', '#c8c0ac'][i], TILE.stone); b.box(0, -0.6, -1.72, 14, 6, 0.1, '#a89c86', TILE.stone);
    for (let r = 0; r < 7; r++) for (let c = 0; c < 9; c++) { const x = -4.4 + c * 1.1 + (r % 2) * 0.5, y = -0.6 + r * 0.6; if (Math.abs(x) < 1.3 && y < 2.0) continue; stone(b, x, y, -1.5, 1.1, 0.6, 0.4, r * 9 + c, '#d8cdb4'); }
    b.box(0, 0, -1.6, 1.7, 2.3, 0.2, '#1e1618'); for (const s of [-1, 1]) b.box(s * 0.92, 0, -1.3, 0.24, 2.3, 0.34, '#c0b498', TILE.stone); b.box(0, 2.25, -1.3, 2.2, 0.26, 0.36, '#c0b498', TILE.stone); b.box(-0.5, 0, -1.2, 0.7, 2.1, 0.09, '#6a4428', TILE.planks);
    b.box(0.35, 0, 0.1, 0.07, 0.95, 0.07, '#4a3020'); b.box(0.35, 0, 0.1, 0.42, 0.05, 0.42, '#4a3020'); b.push(0.35, 0.95, 0.1, 0, 1, 1, 1, 0.85); b.box(0, 0, 0, 0.6, 0.04, 0.44, '#6a4428', TILE.planks); if (k < 3) { b.box(-0.05, 0.04, 0, 0.42, 0.02, 0.34, '#f0e8d0'); for (let i = 0; i < 4; i++) b.box(-0.05, 0.06, -0.12 + i * 0.075, 0.32, 0.006, 0.014, '#4a3a30'); } b.pop();
    for (let i = 0; i < 4; i++) b.box([-1.7, -1.05, 1.2, 1.85][i], -0.2 + (i % 2) * 0, 0.65, 0.5, 0.26, 0.4, i % 2 ? '#a07040' : '#8a6038', TILE.planks);
    if (k > 0 && k < 3) for (let i = 0; i < 4; i++) { b.blob([-1.7, -1.05, 1.2, 1.85][i], 0.14, 0.65, 0.1, 0.09, 0.1, i % 2 ? '#e8a030' : '#d8c040', WHITE, 0.15, i); b.box([-1.7, -1.05, 1.2, 1.85][i] + 0.13, 0.06, 0.7, 0.12, 0.03, 0.05, '#e8d8a0'); }   // half eaten
    if (k === 2) { for (let i = 0; i < 4; i++) b.box(-0.55 + i * 0.012, i * 0.05, 0.45, 0.34, 0.045, 0.44, i % 2 ? '#ece2c8' : '#e0d4b4'); b.box(-0.55, 0.0, 0.45, 0.05, 0.215, 0.46, '#8a3a2a'); }
  } },
  dorin: { bg: '#8fa4ac', tint: [0.9, 0.95, 1], lamps: [], build(b, k) {   // the sea wall, a course higher each time
    sea(b, -0.7, '#4a7480'); b.box(0, -0.5, 1.4, 14, 0.3, 4, '#8a8474', TILE.stone); const N = [2, 3, 4, 4][k];
    for (let r = 0; r < N; r++) for (let c = 0; c < 10; c++) { if (k < 3 && r === N - 1 && c > 5) continue; stone(b, -4.6 + c * 1.02 + (r % 2) * 0.4, -0.3 + r * 0.32, -0.75, 1.07, 0.32, 0.8, r * 9 + c); }
    b.box(0, -0.3, -0.85, 9.4, (N - (k < 3 ? 1 : 0)) * 0.32 - 0.02, 0.5, '#6e6a60', TILE.stone); const top = -0.3 + N * 0.32; if (k < 3) { b.box(-0.35, top - 0.02, -0.55, 0.62, 0.1, 0.13, '#8a5a2c'); b.box(-0.35, top + 0.08, -0.55, 0.18, 0.01, 0.08, '#c8e0a0'); b.box(-0.35, top + 0.09, -0.55, 0.04, 0.008, 0.06, '#f4f8e0'); b.push(0.5, top - 0.02, -0.5, 0.5); b.box(0, 0, 0, 0.5, 0.05, 0.05, '#8a5a34'); b.box(0.26, -0.02, 0, 0.14, 0.13, 0.24, '#4a4a52'); b.pop(); }
    if (k < 3) { b.box(1.75, -0.2, 0.3, 0.8, 0.36, 0.55, '#9a9688', TILE.stone); b.cyl(-1.9, -0.2, 0.5, 0.28, 0.34, 0.4, 8, '#6a6258', TILE.planks); b.cyl(-1.9, 0.2, 0.5, 0.3, 0.3, 0.03, 8, '#c8c4b4'); b.box(-1.75, 0.2, 0.5, 0.04, 0.4, 0.04, '#8a5a34'); }
    if (k === 1 || k === 2) for (let i = 0; i < 4; i++) b.box(0.0 + i * 0.16, -0.2, 0.75, 0.06, 0.05, 0.42, i % 2 ? '#8a8e98' : '#6a6e78'); if (k === 2) { for (let i = 0; i < 3; i++) b.box(2.6, -0.2 + i * 0.12, 0.7, 0.9, 0.11, 0.24, '#8a6240', TILE.planks); b.box(-0.35, top - 0.03, -0.55, 0.8, 0.02, 0.36, '#d8ccb0'); }
  } },
  // the doors the last errands went to; k: which of its lines is on
  'hollis|door': { bg: '#b8d8d0', tint: [1, 0.96, 0.88], lamps: [], build(b, k) {
    b.box(0, -0.1, 0, 14, 0.1, 7, '#c8b890', TILE.sand); for (let i = -5; i < 6; i++) b.box(i * 1.2, 0, -1.6, 1.2, 4, 0.2, '#ece2cc', TILE.planks); b.box(0.1, 0, -1.48, 1.3, 2.3, 0.1, '#5a3a22'); b.box(0.1, 0, -1.44, 1.06, 2.16, 0.1, '#2a1c16'); b.push(-0.44, 0, -1.36, k === 0 ? -0.55 : -1.25); b.box(0.5, 0, 0, 1.0, 2.14, 0.07, '#3f7a58', TILE.planks); b.pop();
    b.box(0.1, 0, -1.0, 1.7, 0.12, 0.8, '#a89a80', TILE.stone); keepsake(b, 'hollis', 0.2, 0.12, -0.75); if (k === 2) { b.box(0.62, 0.12, -0.7, 0.24, 0.02, 0.2, '#c8ccc0'); for (let i = 0; i < 4; i++) b.box(0.45 + i * 0.07, 0.12, -0.55 + (i % 2) * 0.05, 0.03, 0.02, 0.03, '#d8a868'); }
    b.box(-0.05, 1.5, -1.36, 0.02, 0.02, 0.02, '#fff'); for (const x of [-1.7, 1.8]) { b.cyl(x, 0, -1.0, 0.22, 0.3, 0.4, 7, '#b0603a'); b.blob(x, 0.62, -1.0, 0.34, 0.32, 0.32, '#4f8a48', TILE.leaf, 0.3, x * 3); } for (let i = 0; i < 7; i++) b.box(-1.4 + i * 0.5, 2.55 - Math.sin(i / 6 * 3.14) * 0.16, -1.4, 0.2, 0.22, 0.03, ['#d8c8b0', '#c8b8a8', '#d0c0b8'][i % 3], TILE.flag);   // wedding bunting, faded nearly white
  } },
  'ivo|door': { bg: '#2a2020', tint: [1, 0.92, 0.82], lamps: [[250, 56, 60, '#ffd890']], build(b, k) {
    room(b, '#a89478', TILE.planks, '#7a5a40'); windowOn(b, 2.0, 1.3, '#f8e0a0'); table(b, 0.3, 0.3, 2.6); stool(b, -0.25, -0.45, 0.2); stool(b, 0.95, -0.45, 0.6); b.cyl(1.25, 0.84, 0.25, 0.14, 0.18, 0.2, 8, '#5a7a8a'); b.box(1.43, 0.96, 0.25, 0.16, 0.05, 0.05, '#5a7a8a');
    if (k === 0) { b.box(0.05, 0.84, 0.35, 0.4, 0.03, 0.27, '#f0e8d0'); b.box(0.05, 0.86, 0.35, 0.41, 0.02, 0.03, '#c8b080', TILE.rope); b.box(0.05, 0.86, 0.35, 0.03, 0.02, 0.28, '#c8b080', TILE.rope); } else { b.box(-0.15, 0.84, 0.35, 0.42, 0.015, 0.34, '#f0e8d0'); for (let i = 0; i < 3; i++) b.box(-0.17, 0.855, 0.26 + i * 0.07, 0.28, 0.004, 0.015, '#4a3a30'); keepsake(b, 'ivo', 0.32, 0.84, 0.4); }
    b.box(-1.7, 1.25, -1.45, 1.5, 0.06, 0.36, '#5a3a22'); b.cyl(-1.2, 1.31, -1.4, 0.1, 0.13, 0.2, 7, '#c8904a'); if (k < 2) { cup(b, 0.55, 0.84, 0.15); cup(b, 0.9, 0.84, 0.45); } else { cup(b, -2.1, 1.31, -1.4); cup(b, -1.7, 1.31, -1.4); }
  } },
  'esme|door': { bg: '#26201c', tint: [1.02, 0.94, 0.84], lamps: [[66, 54, 60, '#ffd890']], build(b, k) {
    room(b, '#8a9088', TILE.planks, '#6a5040'); windowOn(b, -2.1, 1.3, '#f8e0a0'); table(b, 0.2, 0.3, 2.8); stool(b, -0.1, -0.45, 0.3); stool(b, 0.85, -0.45, 0);
    b.box(-0.7, 0.84, 0.28, 0.46, 0.26, 0.36, '#9a6a3a', TILE.planks); if (k === 0) b.box(-0.7, 0.84, 0.28, 0.1, 0.275, 0.375, '#c8b080', TILE.rope); b.push(-0.7, 1.1, 0.11, 0, 1, 1, 1, -1.1); b.box(0, 0, 0.18, 0.46, 0.04, 0.36, '#9a6a3a', TILE.planks); b.pop();
    cup(b, 0.1, 0.84, 0.35); if (k < 2) cup(b, 0.85, 0.84, 0.35); else keepsake(b, 'esme', 0.85, 0.84, 0.4); b.cyl(0.48, 0.84, 0.15, 0.15, 0.17, 0.2, 8, '#ece4d4'); b.box(0.69, 0.96, 0.15, 0.18, 0.05, 0.05, '#ece4d4'); b.cyl(0.48, 1.04, 0.15, 0.08, 0.04, 0.06, 6, '#3a5a9a'); if (k > 0) steam(b, 0.1, 1.0, 0.35);
    for (let i = 0; i < 4; i++) b.box(1.7 + i * 0.36, 0, -1.2, 0.34, 0.9 + (i % 2) * 0.3, 0.5, i % 2 ? '#7a5434' : '#8a6240', TILE.planks);
  } },
  'greta|door': { bg: '#20242c', tint: [0.98, 0.92, 0.82], lamps: [[34, 66, 60, '#ffd070'], [288, 66, 60, '#ffd070']], build(b, k) {
    room(b, '#5a4638', TILE.planks, '#4a3a30'); let q = 0; for (const y of [0.45, 1.15, 1.85]) { b.box(0, y, -1.0, 7.4, 0.07, 0.5, '#3a281c', TILE.planks); for (let i = 0; i < 13; i++) { q++; const gap = y === 1.15 && i === 6, x = -2.9 + i * 0.5; if (y === 1.15) b.box(x, y - 0.1, -0.73, 0.22, 0.12, 0.02, gap ? '#f4ecd4' : '#d0c4a4'); if (gap && k < 2) { b.box(x, y + 0.075, -0.95, 0.34, 0.01, 0.24, '#e8dec2'); continue; } const c = gap ? '#a8e0b0' : ['#7a9a90', '#8a9478', '#6e8898', '#9a8a70'][q % 4], h = gap ? 0.42 : 0.3 + (q % 3) * 0.06; b.cyl(x, y + 0.07, -0.95, 0.15, 0.15, h, 7, c); b.cyl(x, y + 0.07 + h, -0.95, 0.16, 0.16, 0.05, 7, '#3a2a20'); } }
    b.box(1.5, 0, 0.5, 1.7, 0.75, 0.5, '#6a4a30', TILE.planks); b.box(1.2, 0.75, 0.5, 0.5, 0.08, 0.36, '#7a2a20'); if (k === 2) keepsake(b, 'greta', 1.85, 0.75, 0.5, 0.2); else { b.box(1.85, 0.75, 0.5, 0.05, 0.05, 0.3, '#8a5a34'); b.box(1.85, 0.75, 0.72, 0.18, 0.09, 0.12, '#d8c8a0'); }   // a duster
  } },
  'bastien|door': { bg: '#241c20', tint: [1, 0.9, 0.78], lamps: [[38, 56, 60, '#ffd070'], [282, 56, 60, '#ffd070']], build(b, k) {
    b.box(0, -0.1, 0, 14, 0.1, 8, '#8a7e6a', TILE.stone); b.box(0, 0, -1.95, 14, 5, 0.1, '#8a7c68', TILE.stone); for (let r = 0; r < 7; r++) for (let c = 0; c < 9; c++) stone(b, -4.4 + c * 1.1 + (r % 2) * 0.5, r * 0.56, -1.8, 1.1, 0.56, 0.3, r * 9 + c, '#b8a88c');
    b.box(0.1, 1.25, -1.6, 1.0, 1.15, 0.07, '#4a3020', TILE.planks); for (let i = 0; i < 3; i++) { b.box(0.1, 1.4 + i * 0.32, -1.55, 0.72, 0.22, 0.05, '#a89470'); b.box(-0.02 + i * 0.05, 1.43 + i * 0.32, -1.52, 0.34, 0.16, 0.04, '#d8c8a0'); }   // the hymn board: pale cards, nothing to read
    for (const z of [-0.6, 0.45]) { b.box(0.1, 0, z, 4.6, 0.42, 0.1, '#6e4a2c', TILE.planks); b.box(0.1, 0.42, z + 0.12, 4.7, 0.06, 0.42, '#8a6038', TILE.planks); b.box(0.1, 0.42, z - 0.1, 4.7, 0.5, 0.07, '#7a5432', TILE.planks); }
    if (k > 0) for (const x of [-1.6, -0.8, 1.0, 1.8]) { b.box(x, 0.48, 0.58, 0.28, 0.02, 0.36, '#f0e8d0'); for (let i = 0; i < 3; i++) b.box(x, 0.5, 0.48 + i * 0.08, 0.2, 0.004, 0.014, '#4a3a30'); } else { b.box(0.1, 0.48, 0.58, 0.36, 0.2, 0.42, '#ece2c8'); b.box(0.1, 0.48, 0.58, 0.05, 0.21, 0.43, '#8a3a2a'); }   // in the second row, a space
    for (const x of [-2.75, 2.95]) { b.cyl(x, 0, -0.9, 0.12, 0.05, 1.5, 6, '#b08a3a'); b.box(x, 1.5, -0.9, 0.09, 0.24, 0.09, '#f0e8d0'); b.box(x, 1.74, -0.9, 0.08, 0.12, 0.08, '#ffd860', TILE.glow); }
  } },
  'dorin|door': { bg: '#a8c4c8', tint: [0.97, 0.98, 0.94], lamps: [], build(b, k) {
    sea(b, -0.8, '#4a8090'); b.box(0, -0.4, 1.2, 14, 0.4, 4.4, '#7a9858'); for (let r = 0; r < 4; r++) for (let c = 0; c < 10; c++) { if (r === 3 && c === 6) continue; stone(b, -4.4 + c * 1.02 + (r === 3 ? 0 : (r % 2) * 0.4), -0.2 + r * 0.32, -0.9, 1.07, 0.32, 0.7, r * 9 + c, '#b0ac9c'); } b.box(0, -0.2, -1.0, 9.4, 0.94, 0.5, '#76725f', TILE.stone);   // all but one stone
    b.blob(-1.3, 0.0, 0.35, 0.95, 0.17, 0.42, '#6e8c4e', WHITE, 0.15, 3); b.box(-2.25, 0, 0.3, 0.16, 0.8, 0.55, '#c0bcac', TILE.stone); for (let i = 0; i < 5; i++) b.blob(-1.8 + i * 0.28, 0.2, 0.5 + (i % 2) * 0.14, 0.05, 0.06, 0.05, i % 2 ? '#e8d860' : '#e8e4dc', WHITE, 0.05, i);
    if (k === 0) { b.box(0.8, 0, 0.5, 0.66, 0.12, 0.2, '#c8bca0'); b.box(0.8, 0.12, 0.5, 0.08, 0.02, 0.22, '#8a7a5a', TILE.rope); } else { b.box(0.8, 0, 0.5, 0.6, 0.02, 0.4, '#c8bca0'); b.push(0.75, 1.06, -0.7, 0, 1.3, 1.3, 1.3); keepsake(b, 'dorin', 0, 0, 0); b.pop(); }
    for (let i = 0; i < 3; i++) b.box(2.4 + i * 0.12, 0, 0.1, 0.05, 1.0 + i * 0.08, 0.05, '#8a6240', TILE.bark);
  } },
  // the seventh: your own chair, one candle, one empty line
  yours: { bg: '#0e1a2c', tint: [0.86, 0.76, 0.74], lamps: [[136, 78, 76, '#ffc060']], cam: [[-4.4, 2.35, 1.5], [-1.2, 0.95, 0.05], 30], build(b) {
    b.box(0, -0.1, 0, 12, 0.1, 9, '#8a785a', TILE.sand); for (let i = 0; i < 12; i++) b.box(6.5 + i * 3, -0.12, 0, 3, 0.1, 90, i % 2 ? '#1f3a56' : '#22405e'); b.box(-2, -0.14, 0, 18, 0.1, 90, '#7a6a50', TILE.sand);
    b.box(0, 0.9, 0, 3.5, 0.1, 1.6, '#d8d0c0'); for (const [x, z] of [[-1.55, -0.65], [1.55, -0.65], [-1.55, 0.65], [1.55, 0.65]]) b.box(x, 0, z, 0.12, 0.9, 0.12, '#4a3a2a');
    b.push(-2.35, 0, 0.12, Math.PI / 2 + 0.3); b.box(0, 0.48, 0, 0.62, 0.07, 0.6, '#e0d8c8'); b.box(0, 0.5, -0.28, 0.62, 0.86, 0.07, '#d8cfba'); for (const [x, z] of [[-0.26, -0.26], [0.26, -0.26], [-0.26, 0.26], [0.26, 0.26]]) b.box(x, 0, z, 0.07, 0.5, 0.07, '#4a3a2a'); b.pop();
    for (const [z, c] of [[0.17, '#e8dec2'], [-0.17, '#e0d4b4']]) { b.box(-1.2, 1, z, 0.46, 0.03, 0.33, c); for (let i = 0; i < 6; i++) if (z > 0 || i < 3) b.box(-1.38 + i * 0.06, 1.03, z, 0.014, 0.004, 0.22, '#4a3a30'); } b.box(-1.0, 1.03, -0.17, 0.014, 0.004, 0.22, '#a89a78');
    b.box(-0.8, 1, -0.45, 0.08, 0.2, 0.08, '#e8e0c8'); b.box(-0.8, 1.2, -0.45, 0.07, 0.12, 0.07, '#ffd860', TILE.glow); b.blob(-1.25, 1.09, 0.52, 0.09, 0.09, 0.09, '#e4d4ae', WHITE, 0, 3);
  } },
};
/** the Table from your own chair: a chair drawn out and a thing on the wood for each who has come (mask: six 0/1), the one across, the candles */
const tableSet = (mask) => ({ bg: '#0e1a2c', tint: [0.86, 0.76, 0.74], lamps: [[114, 96, 46, '#ffc060'], [160, 84, 60, '#ffc060'], [206, 96, 46, '#ffc060']], cam: [[-5.6, 3.1, 0], [0.5, 0.95, 0], 34], build(b) {
  const gy = () => 0; b.box(0, -0.1, 0, 12, 0.1, 9, '#8a785a', TILE.sand); for (let i = 0; i < 12; i++) b.box(6.5 + i * 3, -0.12, 0, 3, 0.1, 90, i % 2 ? '#1f3a56' : '#22405e'); b.box(-2, -0.14, 0, 18, 0.1, 90, '#7a6a50', TILE.sand);
  b.box(0, 0.9, 0, 3.5, 0.1, 1.6, '#d8d0c0'); for (const [x, z] of [[-1.55, -0.65], [1.55, -0.65], [-1.55, 0.65], [1.55, 0.65]]) b.box(x, 0, z, 0.12, 0.9, 0.12, '#4a3a2a');
  b.box(2.1, 0.5, 0, 0.7, 0.08, 0.7, '#1c1214'); b.box(2.42, 0, 0, 0.08, 1.4, 0.7, '#6a6460'); b.box(2.2, 0.58, 0, 0.5, 1.0, 0.62, '#06050a'); b.box(2.12, 1.58, 0, 0.34, 0.38, 0.32, '#06050a');
  IDS.forEach((id, i) => { sideChair(b, i, gy, mask[i] === '1' ? 'out' : 'in'); if (mask[i] === '1') { keepsake(b, id, PLACES[i].tx, 1, PLACES[i].tz, PLACES[i].ry); } });
  b.box(-1.25, 1, 0.13, 0.36, 0.03, 0.26, '#e8dec2'); b.box(-1.25, 1, -0.14, 0.36, 0.03, 0.26, '#e0d4b4');
  for (const [x, z] of [[-0.9, 0.05], [-0.2, -0.1], [0.5, 0.12], [1.05, -0.05]]) { b.box(x, 1, z, 0.08, 0.24, 0.08, '#e8e0c8'); b.box(x, 1.24, z, 0.07, 0.12, 0.07, '#ffd860', TILE.glow); }
} });

const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5], LEVELS = 17;
let R = null;
const cache = new Map();
/** draws the set for a node onto the 320x180 picture; kept, so a card opens at once the second time */
function paint(ctx, node) {
  const [id, kind, n] = String(node).split('|'), S = id === 'table' ? tableSet(kind) : SETS[kind === 'door' ? `${id}|door` : id];   // 'hollis|1' (home, one errand done), 'hollis|door|0', 'table|101000', 'yours'
  if (!S) return { lamps: [] };
  let img = cache.get(node);
  if (!img) {
    if (!R) { R = new THREE.WebGLRenderer({ antialias: false, preserveDrawingBuffer: true }); R.setPixelRatio(1); R.setSize(W, H, false); }
    const b = new Builder(); b.ambient = 0.62; S.build(b, +(kind === 'door' ? n : kind) || 0);
    const g = b.geometry(), m = new THREE.MeshBasicMaterial({ map: mats.props.map, vertexColors: true, alphaTest: 0.5, side: THREE.DoubleSide }), sc = new THREE.Scene(); sc.background = new THREE.Color(S.bg); sc.add(new THREE.Mesh(g, m));
    const [pos, look, fov] = S.cam || [[0.1, 1.95, 5.6], [0.1, 0.94, 0], 26], cam = new THREE.PerspectiveCamera(fov, W / H, 0.1, 80); cam.position.set(...pos); cam.lookAt(...look);
    R.render(sc, cam); g.dispose(); m.dispose();
    ctx.drawImage(R.domElement, 0, 0); img = ctx.getImageData(0, 0, W, H); const d = img.data;
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {   // the light of the place, darker to the corners, then few levels with an ordered dither between them
      const k = (y * W + x) * 4, t = BAYER[(y & 3) * 4 + (x & 3)] / 16 - 0.47, v = 1 - 0.34 * Math.min(1, Math.hypot((x - 160) / 200, (y - 92) / 130) ** 2);
      for (let c = 0; c < 3; c++) d[k + c] = Math.max(0, Math.min(255, Math.round(d[k + c] / 255 * S.tint[c] * v * LEVELS + t * 1.05) / LEVELS * 255));
    }
    cache.set(node, img);
  }
  ctx.putImageData(img, 0, 0);
  return { lamps: S.lamps };
}
addScene('seats', paint);

// ---------------------------------------------------------------- a small place of their own by the pier, on their island
/** built into the island's state props: st(builder, when, mat). push: sets the frame at the pier's side (x along the shore, +z out to sea, deck top at
 *  y 0, about 3.4 x 3); `step(i)` how many errands are done. Everything there changes when an errand is done, and nobody is ever seen to do it. */
export function seatSpot(id, mk, st, step, push, night, glowMat) {
  const on = (test, fn, mat) => { const b = mk(); push(b); fn(b); b.pop(); b.pop(); st(b, (i) => { const k = step(i); return k >= 0 && test(k, i); }, mat); };   // -1: another map, where nobody lives here
  const all = () => true, glow = (test, x, y, z, w = 0.24, h = 0.3) => on((k, i) => test(k) && night(i), (b) => { b.ambient = 1; b.grime = 0; b.box(x, y, z, w, h, w, '#ffb040'); }, glowMat);
  const rock = id === 'dorin';
  on(all, (b) => { b.box(0, -0.2, 0, 3.6, 0.2, 3.2, rock ? '#a8a496' : '#b08a5c', rock ? TILE.stone : TILE.planks); for (const x of [-1.6, 1.6]) for (const z of [-1.4, 1.4]) if (rock) b.box(x, -2.6, z, 0.5, 2.45, 0.5, '#8a8678', TILE.stone); else b.cyl(x, -2.6, z, 0.15, 0.13, 2.6, 5, '#6b4a2e', TILE.bark); });
  if (id === 'hollis') {   // the kitchen's back door: the stove outside in the heat, a table, a hook
    on(all, (b) => { b.box(-0.9, 0, -1.2, 1.7, 2.1, 0.14, '#ece2cc', TILE.planks); b.push(0, 2.3, -0.7, 0, 1, 1, 1, 0.28); b.box(0, 0, 0, 3.6, 0.09, 1.7, '#c8584a', TILE.flag); b.pop(); for (const x of [-1.65, 1.65]) b.box(x, 0, 0.05, 0.11, 2.15, 0.11, '#5a4632', TILE.bark); b.box(-1.0, 0, -0.65, 1.0, 0.8, 0.7, '#5a5452', TILE.stone); b.cyl(-1.35, 0.8, -0.85, 0.12, 0.1, 2.0, 6, '#4a4442'); b.cyl(-0.85, 0.8, -0.6, 0.24, 0.27, 0.28, 8, '#3a3a40'); b.box(0.95, 0.72, -0.4, 1.3, 0.08, 0.8, '#9a6a42', TILE.planks); for (const x of [0.4, 1.5]) b.box(x, 0, -0.4, 0.1, 0.72, 0.6, '#5a3a22'); });
    on((k) => k < 3, (b) => { b.box(-1.0, 0.2, -0.28, 0.42, 0.3, 0.05, '#ff9a30', TILE.glow); b.cyl(-0.85, 1.05, -0.6, 0.23, 0.23, 0.05, 8, '#c8904a'); b.box(-0.72, 1.0, -0.55, 0.05, 0.4, 0.05, '#8a5a34'); steam(b, -0.85, 1.3, -0.6); }); on((k) => k === 1, (b) => fishOnBoard(b, 0.95, 0.8, -0.4)); on((k) => k === 2, (b) => { cake(b, 0.7, 0.8, -0.4, true); twoPlates(b, 1.15, 0.8, -0.3); }); on((k) => k > 2, (b) => apron(b, -0.4, 1.75, -1.1)); glow((k) => k < 3, -1.0, 0.18, -0.24, 0.4, 0.3);
  } else if (id === 'ivo') {
    on(all, (b) => { for (const x of [-1.6, 1.6]) b.box(x, 0, 1.2, 0.13, 1.8, 0.13, '#5a4632', TILE.bark); b.box(0, 1.7, 1.2, 3.4, 0.1, 0.11, '#6a5038', TILE.planks); b.box(0.7, 0, 0.3, 0.75, 0.48, 0.55, '#a07040', TILE.planks); for (let i = 0; i < 4; i++) b.blob(-1.4 + i * 0.26, 0.09, -0.7 + (i % 2) * 0.16, 0.12, 0.11, 0.12, i % 2 ? '#c85a3a' : '#e8dcc0', WHITE, 0.05, i); });
    on((k) => k < 2, (b) => { netOn(b, -1.5, 1.5, 0.3, 1.7, 1.2, true); b.blob(-0.1, 0.1, 0.5, 0.55, 0.15, 0.34, '#b8a478', TILE.rope, 0.3, 4); b.box(0.7, 0.48, 0.3, 0.3, 0.03, 0.06, '#e8dcc0'); }); on((k) => k >= 2, (b) => netOn(b, -1.5, 1.5, 0.3, 1.7, 1.2, false));
    on((k) => k === 1, (b) => { b.box(-1.2, 0, 0.1, 0.36, 0.03, 0.5, '#5a7a9a'); b.box(-0.8, 0, 0.1, 0.1, 0.04, 0.8, '#8a5a34'); b.cyl(-0.45, 0, -0.3, 0.2, 0.22, 0.24, 8, '#c8a878', TILE.rope); }); on((k) => k > 2, (b) => b.box(0.9, 1.15, 1.26, 0.32, 0.04, 0.06, '#f0e8d0'));
  } else if (id === 'esme') {
    on(all, (b) => { b.box(0, 0, -1.0, 3.3, 2.2, 0.12, '#7a5a48', TILE.planks); for (const x of [-1.6, 1.6]) b.box(x, 0, -0.3, 0.1, 2.2, 1.5, '#6e4a38', TILE.planks); b.push(0, 2.3, -0.2, 0, 1, 1, 1, 0.16); b.box(0, 0, 0, 3.7, 0.1, 2.0, '#3a4a6a', TILE.roof); b.pop(); b.box(0, 0, 0.35, 3.2, 0.85, 0.5, '#8a6240', TILE.planks); });
    on((k) => k < 3, (b) => { b.box(0, 1.3, -0.85, 3.0, 0.06, 0.3, '#4a3020'); for (let i = 0; i < 4; i++) b.cyl(-1.1 + i * 0.72, 1.36, -0.85, 0.2, 0.2, 0.18, 7, '#c8b080', TILE.rope); b.box(-0.2, 0.85, 0.35, 0.6, 0.06, 0.4, '#e8dec2'); lampOn(b, -1.1, 0.85, 0.3, false); }); on((k) => k === 1, (b) => { b.box(0.8, 0.85, 0.35, 0.9, 0.36, 0.45, '#6a7a88'); }); on((k) => k === 2, (b) => { b.box(0.8, 0.85, 0.35, 0.5, 0.28, 0.38, '#9a6a3a', TILE.planks); b.box(0.8, 0.85, 0.35, 0.1, 0.3, 0.4, '#c8b080', TILE.rope); });
    on((k) => k > 2, (b) => { for (let i = 0; i < 4; i++) b.box(-1.2 + i * 0.8, 0.85, 0.42, 0.78, 1.35, 0.08, i % 2 ? '#5a7a6a' : '#54725f', TILE.planks); b.cyl(0.3, 0, 1.0, 0.36, 0.36, 0.24, 9, '#d8c498', TILE.rope); b.box(0.3, 0.12, 1.37, 0.26, 0.14, 0.02, '#f0e8d0'); });   // no lit lamp: Caravan Reef has none of any kind (the lamps are for sale)
  } else if (id === 'greta') {
    on(all, (b) => { b.box(0, 0, -1.2, 3.2, 2.2, 0.1, '#8a8a88', TILE.planks); table(b, 0.1, -0.35, 2.4, '#7a5a40'); lampOn(b, 1.05, 0.84, -0.4); for (let i = 0; i < 3; i++) paperFish(b, -1.2 + i * 0.62, 1.35 + (i % 2) * 0.3, -1.13, i); }); on((k) => k < 3, (b) => { b.box(0.1, 0.84, -0.3, 0.66, 0.03, 0.44, '#f0e8d0'); b.box(0.3, 0.87, -0.2, 0.26, 0.03, 0.03, '#c8904a'); stool(b, -0.1, 0.45, 0.4); }); on((k) => k > 2, (b) => stool(b, 0.1, 0.2, 0)); on((k) => k > 0, (b) => paperFish(b, 0.85, 1.4, -1.12, 0, true)); on((k) => k === 2, (b) => { b.cyl(-0.65, 0.84, -0.35, 0.16, 0.16, 0.4, 8, '#a8e0b0'); b.cyl(-0.65, 1.24, -0.35, 0.17, 0.17, 0.06, 8, '#3a2a20'); }); glow(all, 1.05, 0.94, -0.4);
  } else if (id === 'bastien') {
    on(all, (b) => { b.box(0, 0, -1.1, 3.4, 0.24, 0.9, '#c8c0ac', TILE.stone); b.box(0, 0, 0.7, 0.42, 0.05, 0.42, '#4a3020'); b.box(0, 0, 0.7, 0.08, 1.0, 0.08, '#4a3020'); b.push(0, 1.0, 0.7, 0, 1, 1, 1, 0.8); b.box(0, 0, 0, 0.62, 0.05, 0.46, '#6a4428', TILE.planks); b.pop(); for (let i = 0; i < 4; i++) b.box(-1.25 + i * 0.83, 0.24, -1.1, 0.5, 0.26, 0.42, i % 2 ? '#a07040' : '#8a6038', TILE.planks); });
    on((k) => k < 3, (b) => { b.push(0, 1.05, 0.73, 0, 1, 1, 1, 0.8); b.box(0, 0, 0, 0.46, 0.03, 0.36, '#f0e8d0'); b.pop(); }); on((k) => k === 1 || k === 2, (b) => { for (let i = 0; i < 4; i++) b.blob(-1.25 + i * 0.83, 0.58, -1.1, 0.11, 0.1, 0.11, i % 2 ? '#e8a030' : '#d8c040', WHITE, 0.15, i); }); on((k) => k === 2, (b) => { b.box(-0.95, 0, 0.6, 0.4, 0.26, 0.5, '#ece2c8'); b.box(-0.95, 0, 0.6, 0.07, 0.27, 0.51, '#8a3a2a'); }); on((k) => k > 2, (b) => { for (let i = 0; i < 4; i++) if (i !== 2) b.box(-1.25 + i * 0.83, 0.5, -1.1, 0.3, 0.02, 0.34, '#f0e8d0'); });
  } else if (rock) {   // the wall itself: a course higher each time, and at the end it runs on past the place with no gap in it
    const course = (b, r, n) => { for (let c = 0; c < n; c++) stone(b, -1.5 + c * 0.76 + (r % 2) * 0.12, r * 0.34, 1.2, 0.76, 0.34, 0.6, r * 7 + c); }; on(all, (b) => { course(b, 0, 5); course(b, 1, 5); }); on((k) => k === 0, (b) => course(b, 2, 2)); on((k) => k >= 1, (b) => course(b, 2, 5)); on((k) => k === 1, (b) => course(b, 3, 2)); on((k) => k >= 2, (b) => course(b, 3, 5)); on((k) => k === 2, (b) => course(b, 4, 3)); on((k) => k > 2, (b) => { course(b, 4, 5); for (let c = 0; c < 5; c++) stone(b, -1.5 + c * 0.76, 1.7, 1.2, 0.76, 0.16, 0.74, c, '#c0bcae'); });
    on((k) => k < 3, (b) => { b.box(-1.1, 0, -0.5, 0.8, 0.4, 0.6, '#9a9688', TILE.stone); b.push(-1.1, 0.4, -0.5, 0.4); b.box(0, 0, 0, 0.5, 0.06, 0.06, '#8a5a34'); b.box(0.26, -0.02, 0, 0.15, 0.15, 0.26, '#4a4a52'); b.pop(); b.cyl(0.9, 0, -0.4, 0.28, 0.34, 0.4, 8, '#6a6258', TILE.planks); b.cyl(0.9, 0.38, -0.4, 0.3, 0.3, 0.04, 8, '#c8c4b4'); });
  }
}
