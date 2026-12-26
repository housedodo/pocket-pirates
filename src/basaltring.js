// The stone ring (owner, 2026-12-25, from their picture): a ring of dark many-sided stone columns, grass on their heads, standing round a
// still pool with its own small whirl; timber houses on the taller heads, ladders and rope bridges between them, and a lighthouse on the
// highest at the back. It takes over Little Fen (handlaid.js). Positions are in the pier's frame (handkit.js). The dark mood: holed roofs.
import { TILE } from './textures.js';
import { mulberry32, smoothstep } from './util.js';
import { barrel, crateBox } from './worldprops.js';
import { turnOf, toIsland, at, windowAt, rail } from './handkit.js';
import { lite, house, bridge, bush } from './handland.js';

const STONE = [lite('#7c7a8c', 1.65), lite('#6e6c7e', 1.65), lite('#8a8899', 1.65)], GRASS = ['#7ea044', '#6c9038', '#8cae50'], WOOD = '#8a5c34';
const WATER = 0.85;   // the pool stands above the sea, held by the steps in its mouth
const LOW = 0.9, POOL = { x: 0, z: -7, r: 6.8 }, RIM = { cx: 0, cz: -7, rx: 19, rz: 17 };
export function shapeBasaltRing(d) {
  Object.assign(d, { H: LOW, r: 24, lobes: [0, 0, 0, 0, 0, 0], ring: [0.3, 0.5], spread: 0.3,
    land: [{ ...RIM, h: LOW, edge: 0.92, sink: 1.0 }, { cx: POOL.x, cz: POOL.z, rx: POOL.r, rz: POOL.r, hole: true }] });
  d.paving = { sand: '#6e6c78', wet: '#46444e', grass: GRASS };
  d.turf = () => false;
}
// where the houses and the light stand: [x, z, height]
const SITES = { light: [0, -20, 9], houses: [[-10.5, -14, 6.6, 0.5, '#d89038'], [10, -15, 7.2, -0.5, '#c8503a'], [-12, -3, 4.4, 0.8, '#d89038'], [11.5, -4, 4.8, -0.8, '#c8503a']] };
/** one column: six sides, a cap of grass or bare earth */
function column(S, x, z, h, r, i) {
  const { A, B } = S;
  A.cyl(x, -1.4, z, r * 1.04, r, h + 1.4, 6, STONE[i % 3], TILE.stone, false);
  A.cyl(x, h, z, r * 1.01, r * 0.97, 0.22, 6, i % 5 ? '#6c8a3c' : '#8a7450', TILE.white);
  if (i % 3 === 0) for (let k = 0; k < 4; k++) B.blob(x + Math.sin(k * 1.7 + i) * r * 0.55, h + 0.28, z + Math.cos(k * 1.7 + i) * r * 0.55, 0.36, 0.2, 0.36, GRASS[k % 3], TILE.leaf, 0.4, i + k);
}
function lighthouse(S, x, y, z) {
  const { A, D, extra, d } = S, STN = lite('#a8a2b2', 1.55);
  for (const b of [A, D]) b.push(x * -0.18, y * -0.18, z * -0.18, 0, 1.18, 1.18, 1.18);
  at([A, D], x, y, z, 0, () => {
    A.cyl(0, 0, 0, 2.0, 1.9, 0.6, 8, STN, TILE.stone);
    let h = 0.6;
    for (const [r0, r1, hh] of [[1.55, 1.35, 3.0], [1.35, 1.2, 2.8]]) { A.cyl(0, h, 0, r0, r1, hh, 8, STN, TILE.stone, false); A.cyl(0, h + hh, 0, r1 + 0.2, r1 + 0.2, 0.2, 8, WOOD, TILE.planks); windowAt(A, null, 0, h + 1.0, r0 * 0.9, null, 0.34, 0.6); h += hh + 0.18; }
    A.cyl(0, h, 0, 1.7, 1.75, 0.16, 8, WOOD, TILE.planks);
    for (let i = 0; i < 10; i++) { const a = i / 10 * Math.PI * 2; A.box(Math.cos(a) * 1.6, h + 0.16, Math.sin(a) * 1.6, 0.09, 0.62, 0.09, WOOD); }
    A.cyl(0, h + 0.72, 0, 1.65, 1.65, 0.08, 10, WOOD, TILE.planks, false);
    for (let i = 0; i < 8; i++) { const a = i / 8 * Math.PI * 2; A.box(Math.cos(a) * 0.85, h + 0.16, Math.sin(a) * 0.85, 0.11, 1.3, 0.11, '#2e2a34'); }
    D.box(0, h + 0.2, 0, 1.15, 1.2, 1.15, '#15151a');
    A.cyl(0, h + 1.45, 0, 1.4, 0.15, 1.3, 8, '#5a5e84', TILE.roof); A.box(0, h + 2.7, 0, 0.09, 0.8, 0.09, '#2e2a34'); A.box(0.3, h + 3.2, 0, 0.6, 0.24, 0.06, '#2e2a34');
    S.lampY = y + (h + 0.3) * 1.18;
  });
  for (const b of [A, D]) b.pop();
  const [ix, iz] = toIsland(d, x, z);
  extra.lamp = { x: ix, y: S.lampY + 0.2, z: iz }; extra.beam = { x: ix, y: S.lampY + 0.8, z: iz }; d.lhPos = { x: ix, z: iz };
}
function ladder(A, a, b) {
  const dx = b[0] - a[0], dy = b[1] - a[1], dz = b[2] - a[2], h = Math.hypot(dx, dz), L = Math.hypot(h, dy), ry = Math.atan2(dx, dz), n = Math.max(3, Math.round(L / 0.42));
  for (let i = 0; i <= n; i++) { const t = i / n; A.push(a[0] + dx * t, a[1] + dy * t, a[2] + dz * t, ry); A.box(0, 0, 0, 0.9, 0.1, 0.18, '#b8885a', TILE.planks); A.pop(); }
  for (const s of [-1, 1]) { A.push(a[0] + Math.cos(ry) * s * 0.45, a[1], a[2] - Math.sin(ry) * s * 0.45, ry, 1, 1, 1, Math.atan2(h, dy)); A.box(0, 0, 0, 0.1, L + 0.2, 0.1, WOOD, TILE.bark); A.pop(); }
}
export function buildBasaltRing(V) {
  const { d, A, B, D, extra } = V, S = { d, A, B, D, extra }, all = [A, B, D], turn = turnOf(d), r = mulberry32(9929);
  for (const b of all) b.push(0, 0, 0, turn);
  const sites = [SITES.light, ...SITES.houses], R = 1.75, STEP = 3.0;
  let i = 0;
  for (let row = -10; row <= 10; row++) for (let col = -9; col <= 9; col++, i++) {   // the columns, on a six-sided grid
    const x = col * STEP + (row & 1) * STEP / 2 + (r() - 0.5) * 0.4, z = RIM.cz + row * STEP * 0.866 + (r() - 0.5) * 0.4;
    const q = Math.hypot(x / RIM.rx, (z - RIM.cz) / RIM.rz), dp = Math.hypot(x - POOL.x, z - POOL.z);
    if (q > 1.02 || dp < POOL.r + 0.9) continue;
    if (z > POOL.z && Math.abs(x) < 2.6) continue;                       // the mouth of the pool, at the front
    const back = smoothstep(-2, -20, z), inner = 1 - smoothstep(0.55, 1.0, q);
    let h = 1.0 + inner * (1.4 + back * 5.2) + back * 0.8 + r() * 0.9;
    if (z > 3) h = Math.min(h, 0.8 + r() * 0.7);                          // low by the quay
    const s = sites.find(([sx, sz]) => Math.hypot(sx - x, sz - z) < 2.4);
    if (s) h = s[2]; else for (const [sx, sz, sh] of sites) if (Math.hypot(sx - x, sz - z) < 4.6) h = Math.min(h, sh - 1.2);
    column(S, x, z, h, R * (0.95 + r() * 0.14), i);
  }
  for (const [x, z, h] of sites) column(S, x, z, h, 2.5, 1);
  // the pool: dark water a little over the sea's, with rings turning in to the middle
  A.cyl(POOL.x, -0.2, POOL.z, POOL.r + 0.8, POOL.r + 0.8, WATER + 0.2, 16, lite('#46a8ae', 1.9), TILE.white);
  for (let k = 0; k < 3; k++) for (let j = 0; j < 8; j++) { const a = j * 0.5 + k * 2.1, rr = POOL.r * (0.75 - k * 0.22) - j * 0.14; A.push(POOL.x + Math.sin(a) * rr, WATER + 0.01, POOL.z + Math.cos(a) * rr, a + Math.PI / 2); A.box(0, 0, 0, 0.14, 0.03, rr * 0.5, lite('#a0e0d8', 1.5)); A.pop(); }
  A.cyl(POOL.x, WATER, POOL.z, 0.9, 0.9, 0.02, 10, '#0e2830', TILE.white);
  for (let k = 0; k < 4; k++) A.box(0, 0.1 + k * 0.22, 3.0 - k * 0.9, 4.6 - k * 0.3, 0.26, 0.9, STONE[k % 3], TILE.stone);   // the broad step in the mouth
  lighthouse(S, ...[SITES.light[0], SITES.light[2] + 0.2, SITES.light[1]]);
  SITES.houses.forEach(([x, z, h, ry, roof], k) => house(S, x, h + 0.2, z, ry, { s: 1.45, w: 2.8, dp: 2.4, wall: '#e0c898', roofs: [roof, lite(roof, 1.15)], ridge: k % 2 ? 'z' : 'x', hole: k % 2 ? 1 : -1, chimney: k % 2 === 0 }));
  bridge(A, [-2.0, 7.4, -19.5], [-8.6, 6.9, -15], 1.2, -0.5); bridge(A, [2.0, 7.8, -19.5], [8.4, 7.5, -16], 1.2, -0.5);
  bridge(A, [-4.4, 1.6, 0.6], [4.4, 1.6, 0.6], 1.4, 0.25);   // across the mouth of the pool
  ladder(A, [-11.5, 4.6, -5.6], [-11, 6.7, -11.6]); ladder(A, [11, 5.0, -6.4], [10.4, 7.3, -12.6]); ladder(A, [-10, 1.8, 2], [-11.6, 4.4, -0.8]); ladder(A, [10, 1.8, 2], [11.2, 4.8, -1.8]); ladder(A, [-5, 6.4, -15.5], [-2.4, 9.0, -18.6]);
  for (let k = 0; k < 16; k++) { const a = r() * 6.28; bush(S, Math.sin(a) * 9.5, 2.2 + r(), POOL.z + Math.cos(a) * 9, 0.6 + r() * 0.4); }
  for (const [x, z] of [[-4, 8], [4.5, 8]]) { if (r() < 0.5) barrel(A, x, 1.6, z, 0.8); else crateBox(A, x, 1.6, z, r() * 3, 0.8); }
  rail(A, -2.4, 9.6, -6, 8.8, 1.4, WOOD);
  for (const b of all) b.pop();
  { const [x, z] = toIsland(d, -9.5, 13); extra.tavern = { x, z, ry: turn }; }
  return S;
}
/** the tavern: a timbered house under brown boards */
function tavern(S, A, x, y, z, ry) {
  const D = S.D;
  house({ A, D }, x, y, z, ry, { w: 5, dp: 3.2, h: 2.2, wall: '#c8a878', roofs: ['#7a5030', '#8a5c34', '#6a4428'], rise: 1.8, hole: 1, chimney: 1, ridge: 'z' });
  at([A], x, y, z, ry, () => { A.push(0, 1.95, 2.3, 0, 1, 1, 1, 0.22); A.box(0, 0, 0, 5.2, 0.09, 1.4, '#8a5a30', TILE.planks); A.pop(); for (const sx of [-2.4, -0.8, 0.8, 2.4]) A.box(sx, 0, 2.9, 0.13, 1.75, 0.13, '#6a4a30', TILE.bark); rail(A, -2.4, 2.9, -0.8, 2.9, 0, '#6a4a30'); rail(A, 0.8, 2.9, 2.4, 2.9, 0, '#6a4a30'); barrel(A, -3, 0, 0.6, 0.8); });
  S.smoke = [x + 1.4 * Math.cos(ry) - 0.5 * Math.sin(ry), y + 4.4, z - 1.4 * Math.sin(ry) - 0.5 * Math.cos(ry)];
}
export function basaltPlaces(V) {
  const { A, D } = V, S = { A, D };
  return { S, look: { flatShed: true, boardX: 3.6, spots: { tavern: [-9.5, 13.5, 0.2], market: [9, 13, -0.12], wright: [16.5, 9.5, -0.45] } }, tavern: (a, b, x, y, z, ry) => tavern(S, a || A, x, y, z, ry) };
}
