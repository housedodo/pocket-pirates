// The walled hill harbour of the Crown (owner, 2026-12-25, from their pictures): white stone in two tiers behind a sea wall, stairs up from a
// stone pier, tall gabled houses in blues and creams under slate, and a square tower with the Crown's flag at the top. It takes over one
// harbour of the world of seed 1337 (handlaid.js). Positions are in the pier's frame (handkit.js). The dark mood: holes and bare trees.
import * as THREE from 'three';
import { TILE } from './textures.js';
import { mulberry32 } from './util.js';
import { turnOf, toIsland, toPier, at, roof, windowAt, tier, steps } from './handkit.js';

const lite = (h, k = 1.4) => new THREE.Color(h).multiplyScalar(k);   // the stone tile is mid-grey: white stone is painted over-bright
const STONE = lite('#dcd8cc'), PAVE = lite('#c4bfb2', 1.25), COPE = lite('#efebe0', 1.2), SHADE = lite('#b4afa2', 1.25), SLATE = ['#4a5a88', '#55679a', '#404f7a'];
const LOW = 1.15, MID = 3.5, TOP = 6.1;
// the Crown's chief harbour is kept like no other (owner, 2026-12-27): its blue and gold hung out, gilt on the gables, clipped trees
const GOLD = '#e8b83a', GOLD_D = '#a87a20', ROYAL = '#2c4c9c', ROYAL_D = '#20386e';
/** a clipped tree in a stone urn; bare sticks in the dark mood */
function topiary({ A, B, D }, x, y, z, s = 1) {
  A.cyl(x, y, z, 0.2 * s, 0.34 * s, 0.45 * s, 6, COPE, TILE.stone); A.box(x, y + 0.45 * s, z, 0.74 * s, 0.09 * s, 0.74 * s, COPE, TILE.stone);
  A.cyl(x, y + 0.5 * s, z, 0.05 * s, 0.05 * s, 0.4 * s, 4, '#6b4a2e', TILE.bark, false);
  B.blob(x, y + 1.05 * s, z, 0.38 * s, 0.34 * s, 0.38 * s, '#2f7a3a', TILE.leaf, 0.08, 5); B.blob(x, y + 1.55 * s, z, 0.24 * s, 0.24 * s, 0.24 * s, '#3a8a42', TILE.leaf, 0.08, 9);
  D.box(x, y + 0.6 * s, z, 0.06, 0.9 * s, 0.06, '#2a2224', TILE.bark);
}
/** a long blue hanging with a gold hem and a gold lozenge, on a rod; torn and grey in the dark mood */
function banner({ A, B, D }, x, y, z, ry) {
  at([A, B, D], x, y, z, ry, () => {
    A.box(0, 0, 0.04, 1.5, 0.09, 0.09, GOLD_D); for (const s of [-1, 1]) A.box(s * 0.78, -0.03, 0.04, 0.14, 0.15, 0.15, GOLD);
    B.box(0, -1.85, 0, 1.2, 1.85, 0.06, ROYAL); for (const s of [-1, 1]) { B.box(s * 0.52, -1.85, 0.035, 0.08, 1.85, 0.02, GOLD); B.box(s * 0.32, -2.15, 0, 0.5, 0.32, 0.06, ROYAL); }
    B.box(0, -1.85, 0.035, 1.2, 0.09, 0.02, GOLD);
    B.push(0, -0.85, 0.05, 0, 1, 1, 1, 0, Math.PI / 4); B.box(0, -0.24, 0, 0.48, 0.48, 0.02, GOLD); B.box(0, -0.11, 0.015, 0.22, 0.22, 0.02, ROYAL_D); B.pop();
    D.box(-0.25, -1.3, 0, 0.55, 1.3, 0.05, '#2a3048'); D.box(0.32, -0.8, 0, 0.3, 0.8, 0.05, '#242a3c');
  });
}
/** the runner up a flight (the same steps as handkit.js lays), blue between gold edges */
function runner({ B, D }, z0, z1, y0, y1, w) {
  const n = Math.max(3, Math.round((y1 - y0) / 0.28)), dz = (z1 - z0) / n;
  for (let i = 0; i < n; i++) {
    const z = z1 - dz * (i + 0.5), top = y0 + (y1 - y0) * (i + 1) / n, rise = (y1 - y0) / n;
    B.box(0, top, z, w, 0.035, dz + 0.03, ROYAL); B.box(0, top - rise, z + dz / 2 + 0.025, w, rise + 0.03, 0.03, ROYAL_D);
    for (const s of [-1, 1]) B.box(s * (w / 2 - 0.1), top + 0.012, z, 0.14, 0.035, dz + 0.035, GOLD);
    if (i % 3 !== 1) D.box((i % 2 - 0.5) * 0.5, top, z, w * 0.55, 0.025, dz, '#2e3048');
  }
}
/** the harbour's finery: balustrades and banners on the slanted walls, the runner, the urns, two lamps at the foot of the steps */
function finery(S) {
  const { A } = S, L = S.lit[0];
  for (const s of [-1, 1]) {
    const P = (t) => [s * (19.4 - 11.4 * t), 2.5 + 9.2 * t], ry = s * 0.68, out = [s * 0.63, 0.78];
    for (let i = 1; i < 20; i++) { const [x, z] = P(i / 20); A.cyl(x, MID + 0.1, z, 0.1, 0.07, 0.55, 5, COPE, TILE.white); }
    { const [x, z] = P(0.5); A.push(x, MID + 0.65, z, ry); A.box(0, 0, 0, 14.4, 0.14, 0.3, COPE, TILE.white); A.pop(); }
    for (const t of [0.05, 0.5, 0.95]) { const [x, z] = P(t); A.box(x, MID + 0.1, z, 0.36, 0.72, 0.36, COPE, TILE.stone); A.blob(x, MID + 0.98, z, 0.17, 0.17, 0.17, GOLD, TILE.white, 0, 1); }
    for (const t of [0.28, 0.72]) { const [x, z] = P(t); banner(S, x + out[0] * 0.55, MID - 0.3, z + out[1] * 0.55, ry); }
    for (let i = 0; i < 3; i++) topiary(S, s * 8.32, LOW - 0.2 + (MID - LOW) * (i + 1) / 3 + 0.65, 16.2 - 4.6 * (i + 0.5) / 3, 0.85);
    // a gilt lamp post
    const x = s * 9.5, z = 16.2;
    A.cyl(x, LOW - 0.2, z, 0.22, 0.16, 0.45, 6, '#2a2a34', TILE.white); A.box(x, LOW + 0.2, z, 0.12, 2.3, 0.12, '#2a2a34');
    A.box(x, LOW + 2.45, z, 0.5, 0.08, 0.5, GOLD); A.box(x, LOW + 2.53, z, 0.32, 0.4, 0.32, '#8aa0b0'); A.cyl(x, LOW + 2.93, z, 0.34, 0.02, 0.32, 4, GOLD, TILE.white); A.blob(x, LOW + 3.3, z, 0.09, 0.09, 0.09, GOLD, TILE.white, 0, 1);
    if (L) L.box(x, LOW + 2.56, z, 0.36, 0.34, 0.36, '#ffc860', TILE.glow);
  }
  runner(S, 11.6, 16.2, LOW, MID, 3.4); runner(S, -1.7, 2.2, MID, TOP, 1.4);
}
export function shapeCrownHill(d) {
  Object.assign(d, { H: LOW, r: 28, lobes: [0.03, 0.025, 0.01, 1.4, 4.4, 0.7], stonePier: true, fine: true, ring: [0.72, 0.84], spread: 2.1 });
  d.paving = { sand: '#c2bdb0', wet: '#8e897e', grass: ['#8ab460', '#6c9a4c'] };
  d.turf = (x, z, n) => { const [px, pz] = toPier(d, x, z); return pz < 2 && Math.hypot(px / 1.15, pz + 4) > 21.5 + (n - 0.5) * 3 && Math.hypot(px, pz) < 25; };
}
/** one tall house, its gable to the front. gable 0 stepped, 1 bell-shaped */
function townhouse(S, x, y, z, ry, wall, gable, hole) {
  const { A, D, lit } = S, w = 3.1, dp = 3.3, h = 4.3;
  at([A, D, ...lit], x, y, z, ry, () => {
    const L = lit[S.n++ % lit.length];
    A.box(0, -0.1, 0, w, h + 0.1, dp, wall); A.box(0, -0.1, 0, w + 0.08, 0.5, dp + 0.08, SHADE, TILE.stone);
    for (const fh of [1.55, 2.95]) A.box(0, fh - 0.1, dp / 2, w + 0.04, 0.09, 0.08, '#f6f3ea');
    roof(A, D, w - 0.3, dp - 0.35, h, 1.7, SLATE, { ridge: 'z', over: 0.14, hole: hole ? [hole, 0.1, 1.1] : null, end: wall });
    const tiers = gable ? [[1.0, 0.45], [0.74, 0.45], [0.62, 0.4], [0.32, 0.35]] : [[1.0, 0.42], [0.74, 0.42], [0.5, 0.42], [0.26, 0.42]];
    let gy = h;
    for (const [k, th] of tiers) { A.box(0, gy, dp / 2 - 0.1, w * k, th, 0.28, wall); A.box(0, gy + th, dp / 2 - 0.1, w * k + 0.1, 0.09, 0.34, COPE); gy += th; }
    A.box(0, gy + 0.05, dp / 2 - 0.1, 0.08, 0.3, 0.08, GOLD_D); A.blob(0, gy + 0.45, dp / 2 - 0.1, 0.16, 0.16, 0.16, GOLD, TILE.white, 0, 1);
    windowAt(A, L, 0, h + 0.3, dp / 2 + 0.05, null, 0.36, 0.45);
    for (const fy of [1.85, 3.25]) for (const sx of [-0.75, 0.75]) windowAt(A, L, sx, fy, dp / 2 + 0.03, null, 0.5, 0.75);
    windowAt(A, L, 0.7, 0.5, dp / 2 + 0.03, null, 0.55, 0.7);
    A.box(-0.55, 0, dp / 2 + 0.02, 0.85, 1.35, 0.07, '#2a3a5a', TILE.planks); A.box(-0.55, 1.35, dp / 2 + 0.04, 1.0, 0.12, 0.12, COPE);
    for (const s of [-1, 1]) at([A, ...(L ? [L] : [])], s * w / 2, 0, 0, s * Math.PI / 2, () => windowAt(A, L, -0.4, 1.9, 0.02, null, 0.4, 0.6));
    if (hole) for (const sx of [-0.75, 0.75]) D.box(sx, 1.85, dp / 2 + 0.08, 0.52, 0.77, 0.03, '#0e0c0c');
  });
}
function tree(S, x, y, z, s) {
  const { A, B, D } = S;
  A.cyl(x, y - 0.1, z, 0.17 * s, 0.13 * s, 1.2 * s, 5, '#6b4a2e', TILE.bark, false);
  B.blob(x, y + 1.85 * s, z, 0.95 * s, 1.05 * s, 0.95 * s, '#4e9a40', TILE.leaf, 0.2, Math.round(x * 3));
  for (let i = 0; i < 4; i++) { const a = i * 1.6 + x; D.push(x, y + (0.9 + i * 0.22) * s, z, a, 1, 1, 1, 0, 0.75); D.box(0, 0, 0, 0.08 * s, (1.3 - i * 0.15) * s, 0.08 * s, '#2a2224', TILE.bark); D.pop(); }
}
function fortTower(S, x, y, z) {
  const { A, B, D, lit } = S, w = 4.2, h = 8.6;
  at([A, B, D, ...lit], x, y, z, 0, () => {
    A.cyl(0, -0.1, 0, w * 0.8, w * 0.74, 0.7, 4, SHADE, TILE.stone);
    A.box(0, 0, 0, w, h, w, lite('#e2ded2', 1.8), TILE.stone);
    A.box(0, h - 0.5, 0, w + 0.5, 0.35, w + 0.5, COPE, TILE.stone); A.box(0, h - 0.15, 0, w + 0.35, 0.5, w + 0.35, lite('#e2ded2', 1.8), TILE.stone);
    for (let i = -2; i <= 2; i++) for (const [mx, mz] of [[i, -2], [i, 2], [-2, i], [2, i]]) if (Math.abs(i) !== 2 || mz === -2 || mz === 2) A.box(mx * (w + 0.1) / 4.3, h + 0.35, mz * (w + 0.1) / 4.3, 0.55, 0.6, 0.55, COPE, TILE.stone);
    for (const s of [-1, 1]) { for (const b of [A, B, D]) b.push(s * 1.32, h - 0.72, w / 2 + 0.08, 0, 1, 1.75, 1); banner(S, 0, 0, 0, 0); for (const b of [A, B, D]) b.pop(); }   // long Crown banners, seen from the water
    A.box(0, 0, w / 2 + 0.02, 1.2, 1.7, 0.1, '#6a3e24', TILE.planks); A.cyl(0, 1.55, w / 2 - 0.02, 0.6, 0.02, 0.55, 8, '#6a3e24', TILE.planks); A.box(0, 2.1, w / 2 + 0.04, 0.9, 0.12, 0.14, COPE);
    for (const [wy, L] of [[5.6, lit[0]], [3.4, null]]) { A.box(0, wy - 0.08, w / 2 + 0.01, 0.62, 1.05, 0.08, SHADE); A.box(0, wy, w / 2 + 0.06, 0.42, 0.85, 0.03, '#1e2430'); if (L) L.box(0, wy + 0.03, w / 2 + 0.085, 0.36, 0.78, 0.01, '#ffc860', TILE.glow); }
    A.box(0, h + 0.3, 0, 0.16, 3.7, 0.16, '#5a3e24', TILE.bark);
    A.blob(0, h + 4.2, 0, 0.3, 0.3, 0.3, GOLD, TILE.white, 0, 1); A.box(0, h - 0.2, 0, w + 0.56, 0.1, w + 0.56, GOLD_D);
    for (let i = 0; i < 4; i++) B.box(0.4 + i * 0.55, h + 2.75 - i * 0.04, Math.sin(i * 1.2) * 0.18, 0.56, 1.15 - i * 0.07, 0.07, i % 2 ? '#2e4a8a' : '#3a5a9c');
    D.box(0.45, h + 2.6, 0, 0.7, 0.8, 0.06, '#2a3048'); D.box(0.9, h + 2.3, 0.05, 0.35, 0.7, 0.05, '#242a3c');
  });
}
/** the pier of a fine harbour (world.js): a blue runner down the stone, clipped trees in urns where other harbours leave their casks */
export function finePier(A, B, D, ry, z0, z1) {
  const all = [...new Set([A, B, D])];
  for (const b of all) b.push(0, 0, 0, ry);
  const L = z1 - z0 - 3, zc = z0 + L / 2;
  B.box(0, 0.84, zc, 1.1, 0.03, L, ROYAL); for (const s of [-1, 1]) B.box(s * 0.62, 0.84, zc, 0.12, 0.04, L, GOLD);
  for (let z = z0 + 6; z < z1 - 3; z += 7) for (const s of [-1, 1]) topiary({ A, B, D }, s * 1.12, 0.84, z, 0.62);
  for (const b of all) b.pop();
}
export function buildCrownHill(V) {
  const { d, A, B, D, extra, kit } = V, lit = kit && kit.lit ? [kit.lit.early, kit.lit.late] : [null];
  const all = [...new Set([A, B, D, ...lit.filter(Boolean)])];
  const S = { A, B, D, extra, lit: lit.filter(Boolean), n: 0 };
  if (!S.lit.length) S.lit = [];
  const turn = turnOf(d);
  for (const b of all) { b.push(0, 0, 0, turn); b.push(0, -0.09, 2, 0, 1.08, 1.08, 1.08); }   // the town itself, a little large and near the water
  tier(A, 0, -4, 21, 17, 0.6, MID, STONE, PAVE, COPE);
  tier(A, 0, -9, 8.8, 8, MID - 0.2, TOP, lite('#e0dccf'), PAVE, COPE);
  steps(A, 0, 11.6, 16.2, LOW, MID, 4, lite('#d0ccc0', 1.3), SHADE);
  steps(A, 0, -1.7, 2.2, MID, TOP, 3, lite('#d0ccc0', 1.3), SHADE);
  for (let i = 0; i < 8; i++) {   // the green inside the middle wall, and low rails on the top
    const a = i * Math.PI / 4 + Math.PI / 4;
    if (Math.abs(Math.cos(a)) > 0.3 || Math.sin(a) < 0) A.blob(Math.cos(a) * 11, MID + 0.03, -9 + Math.sin(a) * 10, 2.4, 0.08, 1.8, '#7cab54', TILE.leaf, 0.2, i);
  }
  for (let i = 0; i < 18; i++) { const a = i / 18 * Math.PI * 2; if (Math.sin(a) > 0.8) continue; A.box(Math.cos(a) * 7.7, TOP, -9 + Math.sin(a) * 7, 0.14, 0.7, 0.14, '#5a4a34', TILE.bark); A.box(Math.cos(a) * 7.7, TOP + 0.62, -9 + Math.sin(a) * 7, 0.6, 0.1, 0.6, '#6a543a', TILE.planks); }
  fortTower(S, 0, TOP, -9.6);
  const BLUE = '#5a82c4', PALE = '#aac4e4', CREAM = '#ece2c8', WHITE = '#e8e6de', SAGE = '#b4c4bc';
  for (const [x, z, ry, col, g, hole] of [
    [-3.9, 7.4, 0, BLUE, 0, 0], [-7.3, 7.1, -0.06, WHITE, 1, 1], [-10.9, 6, -0.3, PALE, 0, 0], [-14.3, 2.9, -0.55, CREAM, 1, -1], [-17, -3, -1.0, PALE, 0, 0],
    [3.9, 7.4, 0, BLUE, 1, 1], [7.3, 7.1, 0.06, CREAM, 0, 0], [10.9, 6, 0.3, WHITE, 1, -1], [14.3, 2.9, 0.55, SAGE, 0, 0], [17, -3, 1.0, PALE, 1, 1],
    [-12.8, -10.5, -0.45, BLUE, 1, -1], [12.8, -10.5, 0.45, CREAM, 0, 1], [-10, -16.2, -0.2, WHITE, 0, 0], [10, -16.2, 0.2, BLUE, 1, 0],
  ]) townhouse(S, x, MID, z, ry, col, g, hole);
  for (const [x, y, z, s] of [[-2.6, MID, 10.6, 0.7], [-18.5, LOW, 8, 1.2], [18, LOW, 9, 1.2], [-21, LOW, -7, 1.0], [21, LOW, -8, 1.0], [13, LOW, 14, 0.9], [-6, TOP, -12, 1.15], [6, TOP, -12.5, 1.15], [-6.5, TOP, -5, 0.9], [6.5, TOP, -5, 0.9], [-17.5, MID, -9, 1.0], [17.5, MID, -9, 1.0]]) tree(S, x, y - 0.05, z, s);
  finery(S);   // nothing is left lying on this quay
  for (const b of all) b.pop();   // the sea wall stands on the island's own shore
  const r = mulberry32(4411);
  for (let i = 0; i < 34; i++) {   // the sea wall and the rocks under it, open at the front for the quay
    const a = i / 34 * Math.PI * 2; if (Math.sin(a) > 0.55) continue;
    const [x, z] = [Math.cos(a) * 25, Math.sin(a) * 25];
    A.push(x, 0, z, Math.PI / 2 - a); A.box(0, -0.6, 0, 4.8, 2.6, 1.3, STONE, TILE.stone); A.box(0, 2.0, 0, 4.9, 0.22, 1.55, COPE, TILE.stone); A.pop();
    if (i % 2) A.blob(Math.cos(a) * 27, 0.2, Math.sin(a) * 28.8, 1.6 + r(), 1.1 + r() * 0.8, 1.6 + r(), '#9a968c', TILE.stone, 0.35, i);
  }
  for (const b of all) b.pop();
  { const [x, z] = toIsland(d, -9, 16); extra.tavern = { x, z, ry: turn }; }
  return S;
}
/** the tavern on the quay: one long white house under slate, a stepped dormer over the door, a porch */
function tavern(S, A, x, y, z, ry) {
  const { D } = S, L = S.lit[0];
  at([A, D, ...(L ? [L] : [])], x, y, z, ry, () => {
    const w = 5.6, dp = 3.2, h = 2.4;
    A.box(0, 0, -0.2, w, h, dp, '#e8e4d8'); A.box(0, 0, -0.2, w + 0.08, 0.4, dp + 0.08, SHADE, TILE.stone);
    roof(A, D, w, dp, h, 1.6, SLATE, { over: 0.25, hole: [1, -1.7, 1.2], end: '#e8e4d8' });
    let gy = h; for (const k of [0.46, 0.33, 0.2, 0.09]) { A.box(0, gy, 1.42, w * k, 0.42, 0.3, '#e8e4d8'); A.box(0, gy + 0.42, 1.42, w * k + 0.1, 0.09, 0.36, COPE); gy += 0.42; }
    windowAt(A, L, 0, h + 0.2, 1.62, null, 0.42, 0.45);
    A.box(0, 0, 1.42, 1.12, 1.86, 0.06, COPE); A.box(0, 0, 1.45, 0.9, 1.7, 0.07, ROYAL_D); A.box(0, 0, 1.49, 0.03, 1.7, 0.02, GOLD_D);
    for (const s of [-1, 1]) A.box(s * 0.12, 0.85, 1.5, 0.08, 0.08, 0.04, GOLD);
    A.blob(0, gy + 0.2, 1.42, 0.18, 0.18, 0.18, GOLD, TILE.white, 0, 1); for (const s of [-1, 1]) windowAt(A, L, s * 1.75, 0.8, 1.42, '#3a4a78', 0.6, 0.85);
    for (const sx of [-2.7, -0.9, 0.9, 2.7]) { A.box(sx, 0, 2.6, 0.14, 2.05, 0.14, '#f4f0e4'); A.box(sx, 1.9, 2.6, 0.22, 0.14, 0.22, GOLD); }
    A.push(0, 2.05, 2.15, 0, 1, 1, 1, 0.2);   // a striped awning with a gold fringe
    const sw = (w + 0.3) / 12; for (let i = 0; i < 12; i++) { const x = -(w + 0.3) / 2 + sw * (i + 0.5); A.box(x, 0, 0, sw + 0.01, 0.1, 1.5, i % 2 ? '#f4f0e4' : ROYAL); A.box(x, -0.2, 0.74, sw * 0.8, 0.22, 0.05, i % 2 ? '#f4f0e4' : ROYAL); A.box(x, -0.24, 0.75, sw * 0.8, 0.05, 0.05, GOLD); }
    A.pop();
    for (const s of [-1, 1]) { A.box(s * 2.55, h + 0.6, -0.2, 0.42, 1.5, 0.42, '#d8d4c8', TILE.stone); A.box(s * 2.55, h + 2.1, -0.2, 0.54, 0.12, 0.54, SHADE, TILE.stone); }
    for (const s of [-1, 1]) topiary(S, s * 0.95, 0, 2.0, 0.8);
  });
  S.smoke = [x + 2.55 * Math.cos(ry) - 0.2 * Math.sin(ry), y + 4.7, z - 2.55 * Math.sin(ry) - 0.2 * Math.cos(ry)];
}
export function crownPlaces(V) {
  const { A, B, D, kit } = V, S = { A, B: B || A, D, lit: kit && kit.lit ? [kit.lit.early] : [] };
  return { S, look: { boardX: 4.2, flatShed: true, fine: true }, tavern: (a, b, x, y, z, ry) => tavern(S, a || A, x, y, z, ry) };
}
