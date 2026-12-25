// The old city of the Drowned (owner, 2026-12-25, from their picture: "an Ancient city"): a crag of grey-violet rock in two steps, a round
// stepped floor at the top inside broken colonnades and two tall arch stumps, four slate-roofed stone houses that later people built against
// it, a timber tavern whose roof has already given way, and a stone pier. It takes over one harbour of the world of seed 1337 (handlaid.js).
// Positions are in the pier's frame (handkit.js). Nothing is explained: who raised the columns is not told.
import * as THREE from 'three';
import { TILE } from './textures.js';
import { mulberry32 } from './util.js';
import { barrel, crateBox } from './worldprops.js';
import { turnOf, toIsland, toPier, at, roof, windowAt, rail, tier, steps } from './handkit.js';

const lite = (h, k = 1.4) => new THREE.Color(h).multiplyScalar(k);   // the stone tile is mid-grey: pale stone is painted over-bright
const ROCK = lite('#8c8896', 1.15), ROCK2 = lite('#9c98a6', 1.15), PAVE = lite('#bab6a8', 1.45), MARBLE = lite('#e8e4d4', 1.9), WALL = lite('#d6d2c6', 1.7), SLATE = ['#565c84', '#626892', '#4a5074'], WOOD = '#7a5030';
const LOW = 1.15, MID = 3.4, TOP = 5.9, C = -8;
export function shapeOldCity(d) {
  Object.assign(d, { H: LOW, r: 28, lobes: [0.05, 0.05, 0.03, 2.1, 0.7, 3.9], stonePier: true, ring: [0.74, 0.84], spread: 1.9 });
  d.paving = { sand: '#98968e', wet: '#66646a', grass: ['#809c58', '#667e48'] };
  d.turf = (x, z, n) => { const [px, pz] = toPier(d, x, z); return pz < 6 && Math.hypot(px, pz - 1) > 19 + (n - 0.5) * 7 && Math.hypot(px, pz) < 26; };
}
/** a column: foot, shaft, head */
function column(A, x, y, z, h, r = 0.42) {
  A.box(x, y, z, r * 2.7, 0.22, r * 2.7, MARBLE, TILE.stone); A.cyl(x, y + 0.2, z, r, r * 0.84, h - 0.45, 8, MARBLE, TILE.stone, false); A.box(x, y + h - 0.27, z, r * 2.6, 0.27, r * 2.6, MARBLE, TILE.stone);
}
/** columns on an arc round (0, C), a from the front (+z) towards the right; the lintel lies on them, with one length missing */
function colonnade(S, radius, y, h, a0, a1, n, gone = -1) {
  const { A, B } = S, P = (a) => [Math.sin(a) * radius, C + Math.cos(a) * radius];
  for (let i = 0; i <= n; i++) {
    const a = a0 + (a1 - a0) * i / n, [x, z] = P(a); column(A, x, y, z, h);
    if (i % 3 === 1) for (let k = 0; k < 5; k++) B.blob(x + Math.sin(k * 2.1) * 0.3, y + h - 0.4 - k * 0.45, z + 0.34, 0.2, 0.26, 0.14, k % 2 ? '#5a8a44' : '#6e9c50', TILE.leaf, 0.35, i + k);   // a creeper
    if (i === n || i === gone) continue;
    const [x1, z1] = P(a0 + (a1 - a0) * (i + 1) / n), L = Math.hypot(x1 - x, z1 - z);
    A.push((x + x1) / 2, y + h, (z + z1) / 2, Math.atan2(x1 - x, z1 - z)); A.box(0, 0, 0, 0.82, 0.42, L + 0.34, MARBLE, TILE.stone); A.box(0, 0.42, 0, 0.96, 0.14, L + 0.2, WALL, TILE.stone); A.pop();
  }
}
/** one of the two great stumps: a tall pier with the springing of an arch that no longer meets. side -1 or 1 */
function greatArch(S, x, z, h, side, reach) {
  const { A, B } = S;
  A.box(x, TOP, z, 1.5, 0.5, 1.5, WALL, TILE.stone); A.cyl(x, TOP + 0.45, z, 0.62, 0.52, h, 8, MARBLE, TILE.stone, false); A.box(x, TOP + h + 0.4, z, 1.35, 0.4, 1.35, WALL, TILE.stone);
  const R = 2.6, cy = TOP + h + 0.8;
  for (let i = 0; i < reach; i++) {   // the arch's stones, curving towards the other
    const a = (i + 0.5) * 0.27, px = x - side * R * (1 - Math.cos(a)), py = cy + R * Math.sin(a);
    A.push(px, py, z, 0, 1, 1, 1, 0, side * a); A.box(0, -0.4, 0, 0.72, 0.8, 0.8, i % 2 ? MARBLE : WALL, TILE.stone); A.pop();
  }
  for (let k = 0; k < 9; k++) B.blob(x + Math.sin(k * 1.3) * 0.6, TOP + h * 0.85 - k * 0.55, z + 0.55, 0.22, 0.34, 0.16, k % 2 ? '#5a8a44' : '#6e9c50', TILE.leaf, 0.35, k);
}
/** a later house of the old stones: slate gable to the front, a timber balcony, sometimes a turret */
function house(S, x, z, ry, turret, hole) {
  const { A, D } = S, w = 3.6, dp = 3.4, h = 3.2;
  for (const b of [A, D]) b.push(x, MID, z, ry, 1.2, 1.2, 1.2);
  at([A, D], 0, 0, 0, 0, () => {
    A.box(0, -0.2, 0, w, h + 0.2, dp, WALL, TILE.stone); A.box(0, -0.2, 0, w + 0.14, 0.55, dp + 0.14, ROCK2, TILE.stone);
    roof(A, D, w - 0.2, dp - 0.25, h, 1.9, SLATE, { ridge: 'z', over: 0.2, hole: hole ? [hole, 0.1, 1.2] : null, end: WALL });
    for (let i = 0; i < 4; i++) A.box(0, h + i * 0.46, dp / 2 - 0.1, w * (1 - i * 0.26), 0.46, 0.26, WALL, TILE.stone);
    windowAt(A, null, 0, h + 0.35, dp / 2 + 0.05, null, 0.36, 0.46);
    A.box(-0.8, 0, dp / 2 + 0.02, 0.8, 1.3, 0.07, WOOD, TILE.planks); A.cyl(-0.8, 1.26, dp / 2 - 0.02, 0.42, 0.02, 0.36, 8, WOOD, TILE.planks);
    windowAt(A, null, 0.85, 0.6, dp / 2 + 0.03, null, 0.5, 0.65); windowAt(A, null, 0.5, 2.05, dp / 2 + 0.03, null, 0.55, 0.8);
    A.box(0.55, 1.75, dp / 2 + 0.55, 2.5, 0.16, 1.1, '#8a5c36', TILE.planks); for (const sx of [-0.6, 1.7]) A.box(sx, -0.1, dp / 2 + 1.0, 0.14, 1.9, 0.14, WOOD, TILE.bark);
    rail(A, -0.65, dp / 2 + 1.05, 1.75, dp / 2 + 1.05, 1.9, '#8a5c36'); for (const sx of [-0.65, 1.75]) rail(A, sx, dp / 2 + 0.1, sx, dp / 2 + 1.05, 1.9, '#8a5c36');
    for (const s of [-1, 1]) at([A], s * w / 2, 0, 0, s * Math.PI / 2, () => windowAt(A, null, 0, 1.6, 0.02, null, 0.42, 0.62));
    if (turret) { const tx = turret * (w / 2 + 0.15), tz = dp / 2 - 0.5;
      A.cyl(tx, -0.2, tz, 0.9, 0.82, 5.2, 8, WALL, TILE.stone, false); A.cyl(tx, 4.95, tz, 1.02, 1.02, 0.24, 8, ROCK2, TILE.stone);
      A.cyl(tx, 5.19, tz, 1.12, 0.03, 1.9, 8, SLATE[1], TILE.roof, false); for (const wy of [1.8, 3.6]) windowAt(A, null, tx, wy, tz + 0.82, null, 0.24, 0.55); }
    if (hole) D.box(0.5, 2.05, dp / 2 + 0.08, 0.57, 0.82, 0.03, '#0e0c10');
  });
  for (const b of [A, D]) b.pop();
}
/** a wind-bent pine: flat dark heads in the bright mood, bare limbs in the dark */
function pine(S, x, y, z, s, lean) {
  const { A, B, D } = S;
  A.push(x, y - 0.15, z, x, 1, 1, 1, 0, lean); A.cyl(0, 0, 0, 0.24 * s, 0.17 * s, 1.5 * s, 5, '#5a4030', TILE.bark, false);
  A.push(0, 1.4 * s, 0, 0, 1, 1, 1, 0, -lean * 2.4); A.cyl(0, 0, 0, 0.17 * s, 0.09 * s, 1.2 * s, 5, '#5a4030', TILE.bark, false); A.pop(); A.pop();
  const hx = x - Math.cos(x) * lean * s, hz = z + Math.sin(x) * lean * s;
  B.blob(hx, y + 2.6 * s, hz, 1.35 * s, 0.45 * s, 1.15 * s, '#4f7a40', TILE.leaf, 0.3, Math.round(x)); B.blob(hx + 0.6 * s, y + 2.05 * s, hz + 0.3 * s, 0.8 * s, 0.3 * s, 0.7 * s, '#5e8a4a', TILE.leaf, 0.3, Math.round(z));
  for (let i = 0; i < 5; i++) { D.push(x, y + (1.5 + i * 0.2) * s, z, i * 2.2, 1, 1, 1, 0, 0.9 - i * 0.08); D.box(0, 0, 0, 0.09 * s, (1.4 - i * 0.14) * s, 0.09 * s, '#2a2224', TILE.bark); D.pop(); }
}
export function buildOldCity(V) {
  const { d, A, B, D, extra } = V, S = { A, B, D }, all = [A, B, D], turn = turnOf(d), r = mulberry32(9117);
  for (const b of all) b.push(0, 0, 0, turn);
  tier(A, 0, -4, 20, 16, 0.3, MID, ROCK, PAVE);
  tier(A, 0, C, 11.2, 10.4, MID - 0.2, TOP, ROCK2, PAVE);
  for (const [cx, cz, rx, rz, y0, y1, n] of [[0, -4, 20, 16, LOW, MID, 34], [0, C, 11.2, 10.4, MID, TOP, 18]]) {   // broken rock against each step, so that it is a crag and no wall
    for (let i = 0; i < n; i++) {
      const a = (i + r() * 0.5) / n * Math.PI * 2, x = Math.sin(a) * rx * 0.97, z = cz + Math.cos(a) * rz * 0.97;
      if (Math.cos(a) > 0.6 && Math.abs(x) < 3.6) continue;   // the stair
      const hh = y1 - y0;
      A.blob(x, y0 + hh * (0.2 + r() * 0.25), z, 1.3 + r() * 1.1, hh * (0.55 + r() * 0.2), 1.3 + r(), r() < 0.5 ? ROCK : ROCK2, TILE.stone, 0.35, i + n);
    }
    A.box(cx, y0 - 0.3, cz, 0.1, 0.1, 0.1, ROCK, TILE.stone);
  }
  steps(A, 0, 10.6, 15.4, LOW, MID, 3.6, PAVE, WALL);
  steps(A, 0, 0.6, 4.8, MID, TOP, 3, PAVE, WALL);
  for (let i = 0; i < 3; i++) A.cyl(0, TOP + i * 0.3, C, 5.6 - i * 1.0, 5.45 - i * 1.0, 0.3, 14, i % 2 ? WALL : MARBLE, TILE.stone);   // the round floor
  A.cyl(0, TOP + 0.9, C, 1.4, 1.4, 0.05, 14, ROCK2, TILE.stone);
  for (const s of [-1, 1]) colonnade(S, 8.6, TOP, 2.7, s * 0.42, s * 1.55, 4, s > 0 ? 2 : -1);   // the front pair, either side of the stair
  colonnade(S, 8.2, TOP, 4.2, Math.PI - 1.3, Math.PI - 0.5, 3); colonnade(S, 8.2, TOP, 4.2, Math.PI + 0.5, Math.PI + 1.3, 3, 1);   // the taller pair behind
  greatArch(S, -2.3, C - 7.2, 7.6, -1, 5); greatArch(S, 2.3, C - 7.2, 8.6, 1, 3);
  for (const s of [-1, 1]) for (let i = 0; i < 3; i++) column(A, s * (4.2 + i * 2.1), MID, 8.2 - i * 0.9, 2.2 - (i === 2 && s > 0 ? 1.2 : 0), 0.3);   // stumps of a lower row
  A.push(-6, MID + 0.3, 6.6, 0.7, 1, 1, 1, 0, Math.PI / 2); A.cyl(0, -1.4, 0, 0.32, 0.3, 2.8, 8, MARBLE, TILE.stone); A.pop();   // one that fell
  house(S, -14.5, -9.5, 0.3, -1, 0); house(S, -14.8, 0.2, 0.45, 0, -1); house(S, 14.5, -9.5, -0.3, -1, 1); house(S, 14.8, 0.2, -0.45, 1, 0);
  for (const [x, y, z, s, lean] of [[-18, MID, -4, 1.3, 0.25], [18, MID, -3.5, 1.2, -0.25], [8.6, MID, 3.5, 1.15, -0.3], [-10, MID, 5.5, 0.9, 0.2], [-8, MID, -16, 1.0, 0.2], [9, MID, -16.5, 1.0, -0.2]]) pine(S, x, y, z, s, lean);
  for (const [x, z] of [[-3, 17], [5.5, 17], [-20, 8]]) { if (r() < 0.5) barrel(A, x, LOW, z, 0.8); else crateBox(A, x, LOW, z, r() * 3, 0.8); }
  for (const b of all) b.pop();
  for (let i = 0; i < 26; i++) {   // rocks at the water, open at the front for the quay
    const a = turn + i / 26 * Math.PI * 2, f = Math.cos(a - turn); if (f > 0.45) continue;
    A.blob(Math.sin(a) * (25.5 + r() * 2), 0.3, Math.cos(a) * (25.5 + r() * 2), 1.7 + r(), 1.2 + r() * 1.3, 1.6 + r(), r() < 0.5 ? ROCK : ROCK2, TILE.stone, 0.38, i);
  }
  { const [x, z] = toIsland(d, -9, 17); extra.tavern = { x, z, ry: turn }; }
  return S;
}
/** the tavern on the quay: timber framing under slate, two gables, and a hole in the roof that nobody has mended */
function tavern(S, A, x, y, z, ry) {
  const { D } = S;
  at([A, D], x, y, z, ry, () => {
    const w = 5.4, dp = 3.6, h = 2.3, PL = '#c8c0ae', BEAM = '#4a3020';
    A.box(0, 0, -0.2, w, h, dp, PL);
    for (const sx of [-2.66, -0.9, 0.9, 2.66]) A.box(sx, 0, 1.61, 0.16, h, 0.1, BEAM, TILE.bark);
    for (const by of [0.05, h - 0.12]) A.box(0, by, 1.61, w, 0.14, 0.1, BEAM, TILE.bark);
    roof(A, A, w, dp, h, 1.8, SLATE, { over: 0.3, hole: [1, 1.3, 1.4], end: PL });
    at([A], -0.9, 0, 1.0, 0, () => { roof(A, A, 2.6, 1.8, h, 1.45, SLATE, { ridge: 'z', over: 0.2, end: PL }); A.tri([-1.3, h, 0.9], [1.3, h, 0.9], [0, h + 1.35, 0.9], PL); A.box(0, h, 0.93, 0.13, 1.2, 0.05, BEAM, TILE.bark); windowAt(A, null, 0.5, h + 0.2, 0.93, null, 0.3, 0.36); });
    A.box(0, 0, 1.63, 0.95, 1.7, 0.05, '#140e0a'); for (const sx of [-1.8, 1.8]) windowAt(A, null, sx, 0.8, 1.65, null, 0.65, 0.75);
    A.box(2.2, h + 0.5, -1.2, 0.4, 1.7, 0.4, ROCK2, TILE.stone);
    rail(A, -3.2, 3.2, -0.9, 3.2, 0, '#6a4a30'); rail(A, 0.9, 3.2, 3.2, 3.2, 0, '#6a4a30');
    barrel(A, -3.0, 0, 1.2, 0.8);
  });
  S.smoke = [x + 2.2 * Math.cos(ry) - 1.2 * Math.sin(ry), y + 4.6, z - 2.2 * Math.sin(ry) - 1.2 * Math.cos(ry)];
}
export function oldCityPlaces(V) {
  const { A, D } = V, S = { A, D };
  return { S, look: { boardX: 3.8, flatShed: true }, tavern: (a, b, x, y, z, ry) => tavern(S, a || A, x, y, z, ry) };
}
