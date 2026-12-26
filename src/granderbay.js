// Grander Bay (owner, 2026-12-26, from their picture, their name): a rocky cay with a great fish built of grey plate and timber bands at its
// back (grandfish.js), mouth gaping with a theatre inside it, a fence running on from its jaw; small patched houses on the grass beside it, washing
// out. It takes over Port Pelina (handlaid.js). Who built the fish, and what the ring is for, is not told. Positions are in the pier's frame
// (handkit.js). The dark mood: broken fence, holed roofs.
import { TILE } from './textures.js';
import { mulberry32 } from './util.js';
import { barrel, crateBox } from './worldprops.js';
import { turnOf, toIsland, at, windowAt, rail, steps } from './handkit.js';
import { lite, isle, patch, path, house, bush } from './handland.js';
import { grandFish } from './grandfish.js';

const SAND = [lite('#f0d898'), lite('#e6ca88')], ROCK = [lite('#938c82', 1.2), lite('#807a72', 1.2), lite('#a29a8e', 1.2)], GRASS = [lite('#84ac48', 1.2), lite('#749a40', 1.2)];
const WOOD = '#8a5c34', DARK = '#4a3020';
const LOW = 0.9, TOP = 2.4, MAIN = { cx: 0, cz: -7, rx: 21, rz: 17 };
export function shapeGranderBay(d) {
  Object.assign(d, { H: LOW, r: 25, lobes: [0, 0, 0, 0, 0, 0], ring: [0.5, 0.66], spread: 0.6, land: [{ ...MAIN, h: LOW, edge: 0.86, sink: 0.6 }] });
  d.paving = { sand: '#e8cc90', wet: '#948260', grass: GRASS };
  d.turf = () => false;
  d.view = { y: 12, z: 29, look: -4, ly: 5.5, berth: 25 };   // the harbour view stands back so that the whole fish is in it
}
export function buildGranderBay(V) {
  const { d, A, B, D, extra } = V, S = { d, A, B, D, extra }, all = [A, B, D], turn = turnOf(d), r = mulberry32(5533);
  for (const b of all) b.push(0, 0, 0, turn);
  isle(A, MAIN.cx, MAIN.cz, MAIN.rx, MAIN.rz, [[0.9, LOW], [1.0, 0.2, SAND], [1.1, -0.6, SAND]], { cap: SAND, seed: 71, n: 26, rag: 0.09 });
  isle(A, 0, -9.5, 18, 13, [[0.88, TOP], [0.97, TOP - 0.3, GRASS], [1.02, 1.5, ROCK], [1.08, LOW - 0.3, ROCK]], { cap: GRASS, seed: 73, n: 22, rag: 0.1 });
  for (let i = 0; i < 26; i++) { const a = Math.PI * 0.42 + i / 25 * Math.PI * 1.16, s = 1.0 + r() * 1.1; A.blob(Math.sin(a) * 17.5, 0.9 + r() * 0.5, -10 + Math.cos(a) * 12.5, s, s * 0.85, s, ROCK[i % 3], TILE.stone, 0.3, i); }
  // the fish (grandfish.js), at the back left, her mouth to the front right
  for (const b of all) b.push(-7, TOP - 0.55, -11.5, -0.92, 1.12, 1.12, 1.12);
  grandFish(S);
  for (const b of all) b.pop();
  // the fence that runs on from her jaw, down the right side of the mouth
  const CX = -2.8, CZ = -6.5, R = 8.2;
  for (let i = 0; i <= 14; i++) {
    const a = 0.55 + i / 14 * 1.75, x = CX + Math.sin(a) * R, z = CZ + Math.cos(a) * R, g = (i === 4 || i === 11) ? B : A;
    g.box(x, TOP, z, 0.2, 1.0, 0.2, DARK, TILE.bark);
    if (i < 14) { const q = a + 1.75 / 28; g.push(CX + Math.sin(q) * R, TOP + 0.72, CZ + Math.cos(q) * R, q + Math.PI / 2); g.box(0, 0, 0, 0.1, 0.14, 1.1, WOOD, TILE.planks); g.box(0, -0.35, 0, 0.08, 0.12, 1.1, WOOD, TILE.planks); g.pop(); }
  }
  for (let i = 0; i < 9; i++) { const x = -0.6 + i * 0.75, y = TOP + 2.5 - Math.sin(i / 8 * Math.PI) * 0.45; B.box(x, y, 1.4, 0.42, 0.45, 0.05, ['#c8503a', '#e0b040', '#4a78a8'][i % 3], TILE.sail); }
  for (const x of [-1, 5.8]) A.box(x, TOP - 0.2, 1.4, 0.18, 3.1, 0.18, DARK, TILE.bark);
  // houses on the grass to the right
  const PATCHES = ['#b86a40', '#c8a048', '#7a8a58', '#8a5a34'];
  house(S, 9.5, TOP, -16, -0.2, { s: 1.25, w: 2.6, dp: 2.2, wall: '#4a8a80', roofs: [PATCHES[0], PATCHES[3]], hole: 1 });
  house(S, 14, TOP, -13, -0.45, { s: 1.15, w: 2.4, dp: 2.2, h: 2.5, wall: '#e8d8b0', roofs: [PATCHES[1], lite(PATCHES[1], 1.2)], ridge: 'z', chimney: 1, hole: -1 });
  house(S, 9.5, TOP, -10, -0.15, { s: 1.25, w: 2.5, dp: 2.1, wall: '#e8d8b0', roofs: [PATCHES[1], PATCHES[0]], hole: -1 });
  house(S, 13.5, TOP, -6, -0.55, { s: 1.25, w: 2.6, dp: 2.2, wall: '#4a8a80', roofs: [PATCHES[0], PATCHES[2]], hole: 1 });
  for (const x of [6.0, 8.6]) A.box(x, TOP, -4.0, 0.14, 1.7, 0.14, DARK, TILE.bark);
  A.box(7.3, TOP + 1.6, -4.0, 2.6, 0.06, 0.06, '#c8a870', TILE.rope); for (let i = 0; i < 4; i++) B.box(6.4 + i * 0.6, TOP + 0.9, -4.0, 0.4, 0.68, 0.05, ['#c8503a', '#e8e0c8', '#4a78a8', '#e0b040'][i], TILE.sail);
  rail(A, 11, -2.6, 15.5, -4, TOP, WOOD);
  steps(A, 2, 2.6, 4.6, LOW, TOP, 2.4, '#b88a54', '#8a5c34');
  path(A, LOW + 0.04, [[0, 11], [1, 7], [2, 5]], 2.0, lite('#d8b878', 1.2)); path(A, TOP + 0.03, [[2, 2], [7.5, -4], [9, -13]], 1.6, lite('#d8b878', 1.2));
  patch(A, -4, LOW + 0.04, 5, 3, 2, '#a0703e', 0.3, TILE.planks);
  for (let i = 0; i < 20; i++) { const a = r() * 6.28, x = Math.sin(a) * 14, z = -10 + Math.cos(a) * 9.5; if (Math.hypot(x - CX, z - CZ) > R + 1 && x > 3) bush(S, x, TOP, z, 0.6 + r() * 0.4); }
  for (const [x, z] of [[-6, 3], [-12, 1], [7, 4], [13, 2]]) { if (r() < 0.5) barrel(A, x, LOW, z, 0.8); else crateBox(A, x, LOW, z, r() * 3, 0.8); }
  for (const b of all) b.pop();
  { const [x, z] = toIsland(d, -9.5, 13); extra.tavern = { x, z, ry: turn }; }
  return S;
}
/** the tavern: a low house under a roof of many patches */
function tavern(S, A, x, y, z, ry) {
  const D = S.D, P = ['#b86a40', '#8a5a34', '#c8a048', '#6a7a68', '#a0703e'];
  at([A, D], x, y, z, ry, () => {
    A.box(0, 0, -0.3, 5, 2.1, 2.8, '#d8c298', TILE.planks);
    for (let i = 0; i < 8; i++) for (const s of [-1, 1]) { A.push(-2.45 + i * 0.7, 3.5, -0.3, 0, 1, 1, 1, s * 0.56); A.box(0, -0.06, s * 0.95, 0.68, 0.12 + (i % 3) * 0.02, 1.95, P[(i * 2 + (s > 0 ? 0 : 3)) % P.length], TILE.planks); A.pop(); }
    A.orient([0, 2.4, -0.3]); for (const sx of [-2.5, 2.5]) A.tri([sx, 2.1, -1.7], [sx, 2.1, 1.1], [sx, 3.5, -0.3], '#d8c298', TILE.planks); A.orient(null);
    A.box(-0.5, 0, 1.12, 0.85, 1.55, 0.07, DARK, TILE.planks); for (const sx of [-1.8, 1.3]) windowAt(A, null, sx, 0.75, 1.12, null, 0.55, 0.6);
    for (const sx of [-2.4, -0.9, 0.9, 2.4]) A.box(sx, 0, 2.1, 0.13, 1.9, 0.13, '#6a4a30', TILE.bark);
    rail(A, -2.4, 2.1, -0.9, 2.1, 0, '#6a4a30'); rail(A, 0.9, 2.1, 2.4, 2.1, 0, '#6a4a30'); barrel(A, -3, 0, 0.6, 0.8);
    D.box(1.3, 0.75, 1.18, 0.57, 0.62, 0.02, '#100c0a'); D.box(1.4, 3.0, 0.3, 1.4, 0.15, 1.0, '#120c08');
  });
  S.smoke = [x - 1.0 * Math.sin(ry), y + 4.2, z - 1.0 * Math.cos(ry)];
}
export function granderPlaces(V) {
  const { A, D } = V, S = { A, D };
  return { S, look: { flatShed: true, boardX: 3.6, spots: { tavern: [-9.5, 13.5, 0.2], market: [9, 13, -0.12], wright: [16.5, 9.5, -0.45] } }, tavern: (a, b, x, y, z, ry) => tavern(S, a || A, x, y, z, ry) };
}
