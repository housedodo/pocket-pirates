// The three cays (owner, 2026-12-25, from their picture): three sand-rimmed islets with water between them and arched plank bridges across,
// painted houses under rust and blue roofs, palms, and on the high one a timber lookout hung with coloured cloth beside a small white
// light tower. It takes over Port Velay (handlaid.js). Positions are in the pier's frame (handkit.js). The dark mood: holed roofs, no cloth.
import { TILE } from './textures.js';
import { mulberry32 } from './util.js';
import { barrel, crateBox } from './worldprops.js';
import { turnOf, toIsland, at, windowAt, rail, steps } from './handkit.js';
import { lite, isle, path, palm, bush, house, hut, well, fence, bridge, rock } from './handland.js';

const ROCK = ['#948a78', '#847a6a', '#a29882'], GRASS = ['#80ac4a', '#70983e', '#90ba56'], SAND = [lite('#f0dc9e'), lite('#e8d090'), lite('#f6e4ac')], WOOD = '#8a5c34';
const LOW = 0.9, HI = 3.6, TOP = 5.6;
const CAYS = [{ cx: -6, cz: 6.5, rx: 10.5, rz: 9 }, { cx: 12.5, cz: -1, rx: 9, rz: 9.5 }, { cx: -3, cz: -14, rx: 13.5, rz: 10.5 }];
export function shapeThreeCays(d) {
  Object.assign(d, { H: LOW, r: 25, lobes: [0, 0, 0, 0, 0, 0], ring: [0.62, 0.8], spread: 0.7, land: CAYS.map((c) => ({ ...c, h: LOW })) });
  d.paving = { sand: '#d8c28a', wet: '#8a7c5c', grass: GRASS };
  d.turf = () => false;
}
/** a small painted house with a porch roof */
function cabin(S, x, y, z, ry, wall, roofs, hole) {
  house(S, x, y, z, ry, { s: 1.15, w: 2.6, dp: 2.2, h: 1.6, wall, roofs, hole, ridge: 'z', rise: 1.0, trim: '#f0e8d8' });
  at([S.A], x, y, z, ry, () => { S.A.push(0, 1.45, 1.5, 0, 1, 1, 1, 0.25); S.A.box(0, 0, 0, 2.7, 0.08, 0.95, roofs[0]); S.A.pop(); for (const sx of [-1.2, 1.2]) S.A.box(sx, 0, 1.85, 0.11, 1.35, 0.11, '#f0e8d8'); });
}
function lookout(S, x, y, z) {
  const { A, B, D } = S, H = 7.6;
  for (const [sx, sz] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) { A.push(x + sx * 1.7, y - 0.2, z + sz * 1.7, 0, 1, 1, 1, -sz * 0.11, sx * 0.11); A.box(0, 0, 0, 0.3, H, 0.3, WOOD, TILE.bark); A.pop(); }
  for (const [yy, w] of [[1.8, 3.0], [3.9, 2.5], [5.9, 2.1]]) for (const s of [-1, 1]) { A.box(x, y + yy, z + s * w / 2, w, 0.16, 0.16, '#6a4424', TILE.planks); A.box(x + s * w / 2, y + yy, z, 0.16, 0.16, w, '#6a4424', TILE.planks); }
  A.box(x, y + H - 0.2, z, 3.0, 0.2, 3.0, '#a0703e', TILE.planks);
  for (const s of [-1, 1]) { rail(A, x - 1.4, z + s * 1.4, x + 1.4, z + s * 1.4, y + H, WOOD); for (const sz of [-1, 1]) A.box(x + s * 1.1, y + H, z + sz * 1.1, 0.14, 1.7, 0.14, WOOD, TILE.bark); }
  A.cyl(x, y + H + 1.7, z, 2.3, 1.1, 0.8, 8, '#c8a050', TILE.rope); A.cyl(x, y + H + 2.45, z, 1.25, 0.1, 0.9, 8, '#d8b460', TILE.rope);
  const cloth = ['#d8483a', '#ecc040', '#4aa0b0', '#e87ca0'];   // the strings of cloth, down to three stakes
  [[6.5, 2.0], [-6, 3.5], [3.5, -6]].forEach(([dx, dz], k) => {
    for (let i = 1; i < 9; i++) { const t = i / 9; B.push(x + dx * t, y + (H - 0.6) * (1 - t) + 1.2 * t - Math.sin(t * Math.PI) * 0.5, z + dz * t, Math.atan2(dx, dz), 1, 1, 1, 0.5); B.box(0, -0.45, 0, 0.06, 0.8, 0.85, cloth[(i + k) % 4], TILE.sail); B.pop(); }
    A.box(x + dx, y - 1, z + dz, 0.14, 2.3, 0.14, WOOD, TILE.bark);
  });
  for (let i = 0; i < 3; i++) D.box(x + (i - 1) * 1.1, y + H - 1.3, z + 1.55, 0.12, 1.1, 0.04, '#6a625a', TILE.sail);
}
export function buildThreeCays(V) {
  const { d, A, B, D, extra } = V, S = { d, A, B, D, extra }, all = [A, B, D], turn = turnOf(d), r = mulberry32(4471);
  for (const b of all) b.push(0, 0, 0, turn);
  CAYS.forEach((c, i) => {   // each cay: a sand beach into the sea, grass in the middle
    isle(A, c.cx, c.cz, c.rx, c.rz, [[0.86, LOW], [1.0, 0.15, SAND], [1.08, -0.6, SAND]], { cap: SAND, seed: i + 3, n: 24, rag: 0.07 });
    isle(B, c.cx, c.cz, c.rx, c.rz, [[0.7, LOW + 0.04]], { cap: GRASS, seed: i + 9, n: 20, rag: 0.14 });
    for (let k = 0; k < 6; k++) { const a = Math.PI * (0.55 + k * 0.18) + i; rock(A, c.cx + Math.sin(a) * c.rx * 1.02, 0, c.cz + Math.cos(a) * c.rz * 1.02, 0.5 + r() * 0.6, ROCK[k % 3], i * 7 + k); }
  });
  // the high one: a rocky hill in two steps
  isle(A, -5, -15, 9.5, 7.5, [[0.84, HI], [0.95, HI - 0.4, ROCK], [1.04, 2, ROCK], [1.12, LOW - 0.1, ROCK]], { cap: ['#a8a060', '#98925a'], seed: 21, n: 20 });
  isle(B, -5, -15, 9.5, 7.5, [[0.82, HI + 0.03]], { cap: GRASS, seed: 21, n: 20 });
  isle(A, -7, -17, 5, 4.2, [[0.85, TOP], [1.0, TOP - 0.5, ROCK], [1.15, HI - 0.1, ROCK]], { cap: ['#a8a060', '#98925a'], seed: 25, n: 14 });
  isle(B, -7, -17, 5, 4.2, [[0.83, TOP + 0.03]], { cap: GRASS, seed: 25, n: 14 });
  lookout(S, -7, TOP, -17);
  { const x = -13, z = -13;   // the small white light tower (it is not one of the game's lights)
    at([A, D], x, HI - 0.2, z, 0, () => { A.cyl(0, 0, 0, 1.15, 0.85, 3.6, 8, '#e8e0cc', TILE.stone, false); A.cyl(0, 3.6, 0, 1.15, 1.15, 0.2, 8, WOOD, TILE.planks); A.box(0, 3.8, 0, 1.0, 0.9, 1.0, '#3a3640'); A.cyl(0, 4.7, 0, 1.0, 0.08, 0.8, 8, '#b85838', TILE.roof); windowAt(A, null, 0, 1.8, 1.02, null, 0.3, 0.5); }); }
  steps(A, -2, -9, -5.6, LOW, HI, 2.0, '#d0bc90', '#948a78');
  steps(A, -6, -15, -12.6, HI, TOP, 1.6, '#d0bc90', '#948a78');
  bridge(A, [-6, LOW + 0.1, -0.6], [-4, LOW + 0.1, -6.8], 1.8, 0.8);   // front cay to the high one
  bridge(A, [2.4, LOW + 0.1, 3], [6.2, LOW + 0.1, 2], 1.7, 0.7);       // front cay to the right one
  bridge(A, [8.6, LOW + 0.1, -7], [3.6, 2.6, -13], 1.8, 0.7);          // right cay up to the high one
  path(A, LOW + 0.08, [[-1, 12], [-4, 5], [-6, 0]], 2.0, lite('#ecd898', 1.3)); path(A, LOW + 0.09, [[-4, 5], [2.4, 3]], 1.6, lite('#ecd898', 1.3)); path(A, LOW + 0.08, [[6.2, 2], [11, -1], [8.6, -7]], 1.8, lite('#ecd898', 1.3));
  const BLUE = ['#5a8ab0', '#6a9ac0'], RUST = ['#c8603a', '#b85432', '#d87848'];
  cabin(S, -12, LOW, 6, 0.4, '#e0b850', RUST, 1); cabin(S, -5, LOW, 2.5, 0.1, '#e8c458', RUST);
  house(S, 2, LOW, -0.5, -0.3, { w: 2.8, dp: 2.2, wall: '#8a6440', roofs: ['#6a4a34', '#7a5640'], hole: 1 });
  cabin(S, 9.5, LOW, 4, -0.2, '#e8c458', RUST, -1); cabin(S, 16, LOW, 1, -0.5, '#7ab0b8', BLUE); cabin(S, 11, LOW, -4, -0.1, '#d8d0c0', BLUE, 1); cabin(S, 16.5, LOW, -5.5, -0.6, '#8a5c38', RUST);
  house(S, 14, LOW, -8.5, -0.4, { w: 2.2, dp: 2.8, wall: '#f0ece0', roofs: RUST, ridge: 'z' });   // the chapel
  A.box(13.6, LOW + 2.6, -7.6, 0.7, 1.2, 0.7, '#f0ece0'); A.cyl(13.6, LOW + 3.8, -7.6, 0.6, 0.02, 0.8, 4, '#b85432', TILE.roof);
  hut(S, 9, LOW, -1.5, -0.4, 0.62); hut(S, 18.5, LOW, -1.5, -0.8, 0.6);
  cabin(S, 2.5, HI, -14, -0.3, '#c87ca0', BLUE, -1); cabin(S, -10, HI, -10.5, 0.4, '#a8c0d0', BLUE);
  house(S, 1, HI, -18, -0.2, { w: 2.6, dp: 2.2, wall: '#7a5434', roofs: ['#5a3e2c', '#6a4a34'], hole: 1 });
  hut(S, -1, HI, -11.5, 0.2, 0.55);
  A.cyl(2.5, HI, -20.5, 0.9, 0.9, 0.2, 8, WOOD, TILE.planks); for (const sx of [-0.6, 0.6]) A.box(2.5 + sx, HI, -20.5, 0.14, 2, 0.14, WOOD, TILE.bark); A.cyl(2.5, HI + 2, -20.5, 0.9, 0.9, 1.3, 8, '#8a5a34', TILE.planks);   // the water butt on legs
  well(A, -8, LOW, 3);
  fence(A, -15, 9, -11, 12, LOW); fence(A, 14, 5.5, 19, 3, LOW); fence(A, -12, -8.5, -8, -8, HI);
  for (const [x, y, z, h, l] of [[-15, LOW, 3, 4.2, 0.18], [-13, LOW, 11, 3.6, 0.15], [-9.5, LOW, -1, 3.8, -0.12], [7, LOW, 6.5, 3.6, 0.1], [20, LOW, -3, 4.4, -0.2], [19, LOW, 4, 3.4, -0.16], [13, LOW, -10, 4.0, 0.1], [8, LOW, -8.5, 3.2, 0.15],
    [-15.5, LOW, -18, 4.2, 0.18], [-13, HI, -18, 3.4, 0.14], [-1, HI, -21, 4.0, -0.1], [6, LOW, -20, 3.8, -0.18], [5, HI, -16, 3.0, -0.12], [-10, TOP, -19, 3.0, 0.1], [-14, LOW, -7, 3.6, 0.2]]) palm(S, x, y, z, h, l);
  for (let i = 0; i < 46; i++) { const c = CAYS[i % 3], a = r() * 6.28, q = 0.35 + r() * 0.35; bush(S, c.cx + Math.sin(a) * c.rx * q, LOW, c.cz + Math.cos(a) * c.rz * q, 0.6 + r() * 0.5); }
  for (const [x, z] of [[-3, 12], [-13, 8], [3, 8]]) { if (r() < 0.5) barrel(A, x, LOW, z, 0.8); else crateBox(A, x, LOW, z, r() * 3, 0.8); }
  for (const b of all) b.pop();
  { const [x, z] = toIsland(d, -10, 15.5); extra.tavern = { x, z, ry: turn }; }
  return S;
}
/** the tavern: brown boards under a roof patched in many colours */
function tavern(S, A, x, y, z, ry) {
  const D = S.D;
  house({ A, D }, x, y, z, ry, { w: 5, dp: 3.2, h: 2.2, wall: '#9a6a3c', roofs: ['#d8684a', '#5a9a9a', '#d8b04a', '#b8583a', '#7a8aa8'], rise: 1.7, hole: -1, chimney: 1, ridge: 'z' });
  at([A], x, y, z, ry, () => { A.push(0, 1.9, 2.3, 0, 1, 1, 1, 0.22); A.box(0, 0, 0, 5.2, 0.08, 1.4, '#a07040', TILE.planks); A.pop(); for (const sx of [-2.4, -0.8, 0.8, 2.4]) A.box(sx, 0, 2.9, 0.13, 1.75, 0.13, '#6a4a30', TILE.bark); rail(A, -2.4, 2.9, -0.8, 2.9, 0, '#6a4a30'); rail(A, 0.8, 2.9, 2.4, 2.9, 0, '#6a4a30'); barrel(A, -3, 0, 0.6, 0.8); });
  S.smoke = [x + 1.4 * Math.cos(ry) - 0.5 * Math.sin(ry), y + 4.3, z - 1.4 * Math.sin(ry) - 0.5 * Math.cos(ry)];
}
export function threeCaysPlaces(V) {
  const { A, D } = V, S = { A, D };
  return { S, look: { flatShed: true, boardX: 3.6, spots: { tavern: [-10.5, 14.5, 0.25], market: [8.5, 12, -0.1], wright: [16, 9.5, -0.45] } }, tavern: (a, b, x, y, z, ry) => tavern(S, a || A, x, y, z, ry) };
}
