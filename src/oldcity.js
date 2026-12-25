// The old city of the Drowned (owner, 2026-12-25, from their picture: "an Ancient city"): a crag of grey-violet rock rising straight out of
// the sea, no beach (owner: "only what i sent you without the sandbank"), a round stepped floor at the top inside broken colonnades and two
// tall arch stumps, four slate-roofed stone houses that later people built against it, a timber tavern on the quay whose roof has already
// given way, and one long stair from a stone pier to the top. It takes over one harbour of the world of seed 1337 (handlaid.js).
// Positions are in the pier's frame (handkit.js). Nothing is explained: who raised the columns is not told.
import * as THREE from 'three';
import { TILE } from './textures.js';
import { mulberry32 } from './util.js';
import { barrel, crateBox } from './worldprops.js';
import { turnOf, toIsland, toPier, at, roof, windowAt, rail, tier, steps } from './handkit.js';

const lite = (h, k = 1.4) => new THREE.Color(h).multiplyScalar(k);   // the stone tile is mid-grey: pale stone is painted over-bright
const ROCK = lite('#948ea4', 1.5), ROCK2 = lite('#a8a2b6', 1.55), PAVE = lite('#bab6a8', 1.45), MARBLE = lite('#e8e4d4', 1.65), WALL = lite('#d6d2c6', 1.5), SLATE = ['#565c84', '#626892', '#4a5074'], WOOD = '#7a5030';
const LOW = 1.15, MID = 4.6, TOP = 8, C = -5;
const CRAG = { cz: -3, rx: 18.5, rz: 15.5 };   // the rock's foot, which is the coast: an ellipse in the pier's frame
/** the coast of a crag island: how far out the rock's foot is at angle th (world.js shoreR) */
export function cragShore(d, th) {
  const { cz, rx, rz } = d.crag, [u, v] = toPier(d, Math.cos(th), Math.sin(th));
  const a = u * u / (rx * rx) + v * v / (rz * rz), b = -2 * v * cz / (rz * rz), c = cz * cz / (rz * rz) - 1;
  return (-b + Math.sqrt(b * b - 4 * a * c)) / (2 * a);
}
/** level up to the rock's foot, then straight down under the sea: no beach (world.js terrainHeight) */
export function cragHeight(d, lx, lz) {
  const { cz, rx, rz } = d.crag, [px, pz] = toPier(d, lx, lz), q = Math.hypot(px / rx, (pz - cz) / rz);
  return q < 0.93 ? d.H : d.H - (q - 0.93) * 18;
}
export function shapeOldCity(d) {
  Object.assign(d, { H: LOW, r: 18.5, lobes: [0, 0, 0, 0, 0, 0], crag: CRAG, stonePier: true, ring: [0.82, 0.9], spread: 0.5 });
  d.paving = { sand: '#76727e', wet: '#4a4854', grass: ['#6e9048', '#587838'] };
  d.turf = (x, z, n) => { const [px, pz] = toPier(d, x, z); return pz < 2 && Math.hypot(px, pz) > 13 + (n - 0.5) * 8; };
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
function house(S, x, y, z, ry, turret, hole) {
  const { A, D } = S, w = 3.6, dp = 3.4, h = 3.2;
  for (const b of [A, D]) b.push(x, y, z, ry, 1.25, 1.25, 1.25);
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
/** a flat patch of grass on a ledge */
const grass = (A, x, y, z, rx, rz, i) => A.blob(x, y + 0.02, z, rx, 0.12, rz, i % 2 ? '#6e9048' : '#5c803c', TILE.leaf, 0.35, i);
export function buildOldCity(V) {
  const { d, A, B, D, extra } = V, S = { A, B, D }, all = [A, B, D], turn = turnOf(d), r = mulberry32(9117);
  for (const b of all) b.push(0, 0, 0, turn);
  tier(A, 0, CRAG.cz, 17.4, 14.6, -0.6, MID, ROCK, PAVE);
  tier(A, 0, C, 11.4, 10.2, MID - 0.2, TOP, ROCK2, PAVE);
  // broken rock against each step, so that it is a crag and no wall; the lowest ring stands in the water
  for (const [cz, rx, rz, y0, y1, n, size] of [[CRAG.cz, 17.6, 14.8, -0.3, 2.3, 40, 1.5], [CRAG.cz, 16.6, 13.8, 1.6, MID, 30, 1.1], [C, 11.4, 10.2, MID, TOP, 22, 1.1]]) {
    for (let i = 0; i < n; i++) {
      const a = (i + r() * 0.5) / n * Math.PI * 2, x = Math.sin(a) * rx * 0.96, z = cz + Math.cos(a) * rz * 0.96;
      if (Math.cos(a) > 0.6 && Math.abs(x) < 3.8) continue;   // the stair
      const hh = y1 - y0;
      A.blob(x, y0 + hh * (0.25 + r() * 0.3), z, size + r() * size * 0.6, hh * (0.5 + r() * 0.2), size + r() * size * 0.6, r() < 0.5 ? ROCK : ROCK2, TILE.stone, 0.35, i + n);
      if (y1 === TOP && i % 3 === 0) grass(A, x * 1.08, MID, cz + (z - cz) * 1.08, 1.5, 1.2, i);
    }
  }
  for (let i = 0; i < 14; i++) {   // grass along the outer ledge, behind and beside
    const a = Math.PI * 0.45 + i / 13 * Math.PI * 1.1;
    grass(A, Math.sin(a) * 14.6, MID, CRAG.cz + Math.cos(a) * 12.2, 1.8 + r(), 1.3 + r(), i);
  }
  steps(A, 0, 9.4, 17, LOW, MID, 3.4, PAVE, WALL);   // one long stair from the pier to the round floor
  steps(A, 0, 3.6, 9.4, MID, TOP, 3, PAVE, WALL);
  A.box(0, -1, 16.4, 4.4, LOW + 0.9, 3, WALL, TILE.stone); A.box(0, -1, 13.6, 4.2, LOW + 0.9, 3, ROCK2, TILE.stone);   // the landing at its foot
  for (let z = 17.8; z < 26.4; z += 1.25) A.box(0, 0.83, z, 2.5, 0.06, 1.15, z % 2.5 < 1.25 ? PAVE : WALL, TILE.stone);   // the causeway's flags, on the pier (world.js)
  for (const s of [-1, 1]) { A.cyl(s * 1.9, LOW - 0.1, 17.5, 0.09, 0.09, 2.3, 6, '#2e2a30'); A.box(s * 1.9, LOW + 2.2, 17.5, 0.34, 0.4, 0.34, '#d8c890'); }   // two lamp posts, unlit
  for (let i = 0; i < 3; i++) A.cyl(0, TOP + i * 0.32, C, 5.4 - i * 1.0, 5.25 - i * 1.0, 0.32, 14, i % 2 ? WALL : MARBLE, TILE.stone);   // the round floor
  A.cyl(0, TOP + 0.96, C, 1.4, 1.4, 0.05, 14, ROCK2, TILE.stone);
  for (const s of [-1, 1]) colonnade(S, 8.4, TOP, 3, s * 0.38, s * 1.6, 4, s > 0 ? 2 : -1);   // the front pair, either side of the stair
  colonnade(S, 7.8, TOP, 5, Math.PI - 1.35, Math.PI - 0.5, 3); colonnade(S, 7.8, TOP, 5, Math.PI + 0.5, Math.PI + 1.35, 3, 1);   // the taller pair behind
  greatArch(S, -2.3, C - 7, 8.8, -1, 6); greatArch(S, 2.3, C - 7, 10.2, 1, 3);
  for (const s of [-1, 1]) for (let i = 0; i < 3; i++) column(A, s * (3.6 + i * 2.2), MID, 9.4 - i * 1.0, 2.8 - (i === 2 && s > 0 ? 1.4 : 0), 0.34);   // a lower row on the ledge
  // the houses: the two behind stand higher, on footings of their own
  for (const [x, y, z, ry, turret, hole] of [[-13, MID + 1.9, -9, 0.3, -1, 0], [-13.4, MID, 1, 0.45, 0, -1], [13, MID + 1.9, -9, -0.3, -1, 1], [13.4, MID, 1, -0.45, 1, 0]]) {
    if (y > MID) A.cyl(x, MID - 0.2, z, 3.7, 3.2, y - MID + 0.2, 8, ROCK2, TILE.stone);
    house(S, x, y, z, ry, turret, hole);
  }
  for (const [x, y, z, s, lean] of [[-17, MID, -5, 1.4, 0.25], [17, MID, -4, 1.3, -0.25], [8.6, MID, 4.5, 1.25, -0.3], [-9.4, MID, 5, 0.9, 0.2], [-7, TOP, -12.5, 0.8, 0.2], [8, MID, -15, 1.1, -0.2]]) pine(S, x, y, z, s, lean);
  for (const b of all) b.pop();
  for (let i = 0; i < 9; i++) {   // a few rocks standing off in the water, behind and beside
    const [x, z] = toIsland(d, Math.sin(Math.PI * (0.42 + i * 0.145)) * (21 + r() * 2.5), CRAG.cz + Math.cos(Math.PI * (0.42 + i * 0.145)) * (18 + r() * 2.5));
    A.blob(x, 0.1, z, 0.6 + r() * 0.8, 0.5 + r() * 0.7, 0.6 + r() * 0.8, r() < 0.5 ? ROCK : ROCK2, TILE.stone, 0.38, i);
  }
  { const [x, z] = toIsland(d, -9, 12); extra.tavern = { x, z, ry: turn }; }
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
  return { S, look: { boardX: 4.4, flatShed: true }, tavern: (a, b, x, y, z, ry) => tavern(S, a || A, x, y, z, ry) };
}
