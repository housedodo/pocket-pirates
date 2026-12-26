// Stickerbrush Haven (owner, 2026-12-26, from their picture, their name): a village in a ring of huge old trees, a lookout tower wound round
// with a stair, a house up in a tree, round thatched huts, flags strung between the trunks, the tavern under brown shingles. It takes over
// Haven Monar (handlaid.js). The trees stand at the back and sides, so the quay is seen. Positions are in the pier's frame (handkit.js).
// The dark mood: the crowns gone, bare limbs, no flags.
import { TILE } from './textures.js';
import { mulberry32 } from './util.js';
import { barrel, crateBox } from './worldprops.js';
import { turnOf, toIsland, at, windowAt, rail } from './handkit.js';
import { lite, isle, patch, path, house, hut, bush, rock } from './handland.js';

const SAND = [lite('#f0d898'), lite('#e6ca88')], GRASS = [lite('#7ea846', 1.15), lite('#6e963e', 1.15), lite('#8ab250', 1.15)];
const TRUNK = lite('#7a4e30', 1.25), LEAF = [lite('#558c46', 1.15), lite('#4a7e40', 1.15), lite('#649a4c', 1.15)], WOOD = '#8a5c34', DARK = '#4a3020', SHINGLE = ['#8a5434', '#9a6440'];
const LOW = 0.9, MAIN = { cx: 0, cz: -7, rx: 21, rz: 18 };
export function shapeStickerbrush(d) {
  Object.assign(d, { H: LOW, r: 26, lobes: [0, 0, 0, 0, 0, 0], ring: [0.5, 0.66], spread: 0.6, land: [{ ...MAIN, h: LOW, edge: 0.88, sink: 0.6 }] });
  d.paving = { sand: '#dcc084', wet: '#8a7a58', grass: GRASS };
  d.turf = () => false;
}
/** one of the great trees: trunk, roots, limbs and a crown of round clumps */
function giant(S, x, z, h, s, seed) {
  const { A, B, D } = S, r = mulberry32(seed);
  A.cyl(x, LOW - 0.3, z, 1.0 * s, 0.55 * s, h, 7, TRUNK, TILE.bark, false);
  for (let i = 0; i < 6; i++) { const a = i * 1.05 + seed; A.push(x + Math.sin(a) * 1.5 * s, LOW - 0.15, z + Math.cos(a) * 1.5 * s, a, 1, 1, 1, -1.05); A.cyl(0, 0, 0, 0.34 * s, 0.12 * s, 2.1 * s, 5, TRUNK, TILE.bark, false); A.pop(); }
  for (let i = 0; i < 3; i++) { const a = i * 2.1 + seed; for (const b of [A, D]) { b.push(x, LOW + h * (0.66 + i * 0.08), z, a, 1, 1, 1, 0.85); b.cyl(0, 0, 0, 0.26 * s, 0.1 * s, 2.8 * s, 5, TRUNK, TILE.bark, false); b.pop(); } }
  for (let i = 0; i < 2; i++) { const a = i * 3 + seed; D.push(x, LOW + h - 0.6, z, a, 1, 1, 1, 0.5); D.cyl(0, 0, 0, 0.2 * s, 0.04, 2.6 * s, 5, '#3a2c24', TILE.bark, false); D.pop(); }
  const clump = (cx, cy, cz, k, i) => B.blob(cx, cy, cz, k, k * 0.82, k, LEAF[i % 3], TILE.leaf, 0.14, seed + i);
  clump(x, LOW + h + 0.6 * s, z, 3.6 * s, 0);
  for (let i = 0; i < 5; i++) { const a = i * 1.26 + seed; clump(x + Math.sin(a) * 2.7 * s, LOW + h - 0.4 + r() * 1.2, z + Math.cos(a) * 2.7 * s, (2.0 + r() * 0.7) * s, i + 1); }
}
/** flags on a sagging line between two points */
function bunting(S, a, b, n) {
  const { A, B } = S, dx = b[0] - a[0], dz = b[2] - a[2], h = Math.hypot(dx, dz);
  const p = (t) => [a[0] + dx * t, a[1] + (b[1] - a[1]) * t - Math.sin(t * Math.PI) * 0.8, a[2] + dz * t];
  for (let i = 0; i < n; i++) {
    const q = p(i / n), e = p((i + 1) / n), ex = e[0] - q[0], ey = e[1] - q[1], ez = e[2] - q[2], eh = Math.hypot(ex, ez);
    A.push(q[0], q[1], q[2], Math.atan2(dx, dz), 1, 1, 1, Math.atan2(eh, ey)); A.box(0, 0, 0, 0.06, Math.hypot(eh, ey), 0.06, '#b89a68', TILE.rope); A.pop();
    if (i) { B.push(q[0], q[1], q[2], Math.atan2(dx, dz)); B.box(0, -0.45, 0, 0.05, 0.42, 0.34, ['#7a9a50', '#a8b868'][i % 2], TILE.sail); B.pop(); }
  }
  return h;
}
/** the lookout: a tall trunk-tower with a stair wound round it and a shingle cap */
function tower(S, x, z) {
  const { A, B, D } = S, H = 10.5;
  A.cyl(x, LOW - 0.3, z, 1.8, 1.25, H, 8, lite('#8a5a36', 1.25), TILE.bark, false);
  A.box(x, LOW, z + 1.66, 0.9, 1.6, 0.14, '#1c120c');
  for (let i = 0; i < 30; i++) {
    const a = 0.7 + i * 0.3, t = i / 30, y = LOW + 0.3 + t * (H - 1.5), rr = 2.05 - t * 0.5;
    A.push(x + Math.sin(a) * rr, y, z + Math.cos(a) * rr, a); A.box(0, 0, 0, 0.66, 0.16, 0.9, '#b8844c', TILE.planks); A.box(0, 0.1, 0.42, 0.1, 0.8, 0.1, DARK, TILE.bark); A.pop();
  }
  for (const yy of [LOW + 6.0, LOW + H - 0.5]) { A.cyl(x, yy, z, 2.3, 2.35, 0.2, 9, WOOD, TILE.planks); A.cyl(x, yy + 0.75, z, 2.3, 2.3, 0.09, 9, '#a87844', TILE.planks, false); for (let i = 0; i < 9; i++) { const a = i / 9 * Math.PI * 2; A.box(x + Math.sin(a) * 2.25, yy + 0.2, z + Math.cos(a) * 2.25, 0.1, 0.62, 0.1, DARK); } }
  for (let i = 0; i < 6; i++) { const a = i / 6 * Math.PI * 2 + 0.4; A.box(x + Math.sin(a) * 1.3, LOW + H - 0.3, z + Math.cos(a) * 1.3, 0.14, 2.0, 0.14, DARK, TILE.bark); }
  A.cyl(x, LOW + H + 1.7, z, 2.5, 0.1, 2.2, 8, SHINGLE[0], TILE.roof);
  A.box(x, LOW + H + 3.8, z, 0.1, 1.2, 0.1, DARK); B.box(x + 0.45, LOW + H + 4.5, z, 0.8, 0.45, 0.04, '#e8d8a8', TILE.sail);
  D.box(x, LOW + H + 0.1, z, 1.1, 1.2, 1.1, '#120c08');
}
export function buildStickerbrush(V) {
  const { d, A, B, D, extra } = V, S = { d, A, B, D, extra }, all = [A, B, D], turn = turnOf(d), r = mulberry32(6677);
  for (const b of all) b.push(0, 0, 0, turn);
  isle(A, MAIN.cx, MAIN.cz, MAIN.rx, MAIN.rz, [[0.9, LOW], [1.0, 0.2, SAND], [1.1, -0.6, SAND]], { cap: SAND, seed: 81, n: 28, rag: 0.09 });
  isle(A, 0, -8.5, 18.5, 15, [[0.9, LOW + 0.1], [1.0, LOW - 0.2, GRASS]], { cap: GRASS, seed: 83, n: 24, rag: 0.14 });
  patch(A, -1, LOW + 0.1, -6, 9, 7, lite('#d8b878', 1.2), 0.3); path(A, LOW + 0.14, [[0, 11], [0, 2], [-1, -6]], 2.2, lite('#d8b878', 1.2)); path(A, LOW + 0.13, [[-1, -6], [8, -8]], 1.6, lite('#d8b878', 1.2));
  // the great trees: back, then down the sides
  for (const [x, z, h, s, k] of [[-14.5, -15, 10, 1.15, 1], [-7.5, -20.5, 11.5, 1.1, 2], [0.5, -21.5, 10.5, 1.0, 3], [9, -20, 12, 1.15, 4], [15.5, -13, 10.5, 1.2, 5], [-17, -5, 9, 1.0, 6], [17, -3.5, 8.5, 0.9, 7]]) giant(S, x, z, h, s, k);
  tower(S, 3, -13.5);
  // the house in the right-hand tree
  A.box(14.6, LOW + 5.0, -11.4, 3.8, 0.24, 3.0, WOOD, TILE.planks);
  for (const sx of [13.0, 16.2]) A.box(sx, LOW + 2.8, -10.4, 0.18, 2.3, 0.18, DARK, TILE.bark);
  house(S, 14.6, LOW + 5.5, -11.6, -0.25, { w: 2.6, dp: 2.0, h: 1.6, wall: '#a07848', roofs: SHINGLE, hole: 1, rise: 1.3, ridge: 'z' });
  rail(A, 12.8, -10.0, 16.4, -10.0, LOW + 5.24, DARK);
  for (let i = 0; i < 12; i++) A.box(13.6, LOW + 0.2 + i * 0.42, -8.4 - i * 0.14, 0.8, 0.1, 0.14, '#b8884e', TILE.planks);
  for (const sx of [13.18, 14.02]) { A.push(sx, LOW, -8.35, 0, 1, 1, 1, -0.32); A.box(0, 0, 0, 0.1, 5.4, 0.1, DARK, TILE.bark); A.pop(); }
  // huts and a house
  hut(S, -9.5, LOW, -12, 0.3, 1.45); hut(S, -3.5, LOW, -16, 0.12, 1.45); hut(S, -13, LOW, -7, 0.6, 1.45);
  house(S, 9.5, LOW, -7.5, -0.35, { s: 1.3, w: 2.6, dp: 2.3, wall: '#e8d8b0', roofs: SHINGLE, hole: -1, rise: 1.6, ridge: 'z', chimney: 1 });
  bunting(S, [-14.5, LOW + 8.5, -15], [3, LOW + 10.6, -13.5], 16); bunting(S, [3, LOW + 10.6, -13.5], [15.5, LOW + 8.5, -13], 12);
  for (let i = 0; i < 46; i++) {
    const a = r() * 6.28, q = 0.55 + r() * 0.33, x = Math.sin(a) * MAIN.rx * q, z = MAIN.cz + Math.cos(a) * MAIN.rz * q;
    if (z > 2 && Math.abs(x) < 8) continue;
    bush(S, x, LOW + 0.1, z, 0.6 + r() * 0.7, LEAF[i % 3]);
  }
  for (const [x, z, s] of [[-18, 0, 0.9], [-15, 3, 0.6], [17, -10, 1.0], [-10, -21, 0.8], [13, 2, 0.6]]) rock(A, x, LOW + 0.2, z, s, '#8a847c', Math.round(x + 30));
  for (const [x, z] of [[-4, 3], [4, 1], [-6, -4], [6, -3]]) { if (r() < 0.5) barrel(A, x, LOW, z, 0.8); else crateBox(A, x, LOW, z, r() * 3, 0.8); }
  for (const b of all) b.pop();
  { const [x, z] = toIsland(d, -9.5, 13); extra.tavern = { x, z, ry: turn }; }
  return S;
}
/** the tavern: a timbered house under brown shingles, with a dormer and a deep porch */
function tavern(S, A, x, y, z, ry) {
  const D = S.D;
  house({ A, D }, x, y, z, ry, { w: 4.8, dp: 3.0, h: 2.2, wall: '#e0cca0', roofs: SHINGLE, rise: 2.0, hole: 1, chimney: 1 });
  at([A], x, y, z, ry, () => {
    A.box(0, 2.6, 1.1, 1.3, 1.1, 0.9, '#e0cca0'); A.tri([-0.85, 3.7, 1.6], [0.85, 3.7, 1.6], [0, 4.5, 1.6], SHINGLE[0], TILE.roof); windowAt(A, null, 0, 2.8, 1.57, null, 0.55, 0.55);
    A.push(0, 1.95, 2.2, 0, 1, 1, 1, 0.22); A.box(0, 0, 0, 5.2, 0.09, 1.5, SHINGLE[1], TILE.roof); A.pop();
    for (const sx of [-2.4, -0.8, 0.8, 2.4]) A.box(sx, 0, 2.85, 0.14, 1.75, 0.14, '#6a4a30', TILE.bark);
    rail(A, -2.4, 2.85, -0.8, 2.85, 0, '#6a4a30'); rail(A, 0.8, 2.85, 2.4, 2.85, 0, '#6a4a30'); barrel(A, -3, 0, 0.6, 0.8);
  });
  S.smoke = [x + 1.35 * Math.cos(ry), y + 4.6, z - 1.35 * Math.sin(ry)];
}
export function stickerbrushPlaces(V) {
  const { A, D } = V, S = { A, D };
  return { S, look: { flatShed: true, boardX: 3.6, spots: { tavern: [-9.5, 13.5, 0.2], market: [9, 13, -0.12], wright: [16.5, 9.5, -0.45] } }, tavern: (a, b, x, y, z, ry) => tavern(S, a || A, x, y, z, ry) };
}
