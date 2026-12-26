// The salt terraces (owner, 2026-12-25, from their picture): pale pink salt shelves with shallow pans on them, red rock standing up round the
// rim, white cube houses with painted doors, wooden stairs, a well, and on the red mesa at the back a timber windmill. It takes over Isle of
// Sli (handlaid.js). Positions are in the pier's frame (handkit.js). The dark mood: torn sails that do not turn, black doorways.
import { Builder } from './builder.js';
import { TILE } from './textures.js';
import { mulberry32 } from './util.js';
import { barrel, crateBox } from './worldprops.js';
import { turnOf, toIsland, at, windowAt, rail, steps } from './handkit.js';
import { lite, isle, patch, path, well } from './handland.js';

const SALT = [lite('#f6e4dc'), lite('#eed4cc'), lite('#fcf0e8')], WALL = [lite('#f0d4cc', 1.3), lite('#e4c0b8', 1.3)], PAN = lite('#eab4b4', 1.3);
const RED = ['#c8603c', '#b04c30', '#d87850'], WOOD = '#8a5c34', WHITE = lite('#f4ecdc', 1.3);
const LOW = 0.9, MAIN = { cx: 0, cz: -7, rx: 21, rz: 18 };
export function shapeSaltPans(d) {
  Object.assign(d, { H: LOW, r: 26, lobes: [0, 0, 0, 0, 0, 0], ring: [0.3, 0.62], spread: 0.6, land: [{ ...MAIN, h: LOW, edge: 0.86, sink: 0.6 }] });
  d.paving = { sand: '#ecd8d0', wet: '#a88880', grass: ['#c8b878', '#b4a468'] };
  d.turf = () => false;
}
/** a salt shelf: a flat top with a white rim down to `foot` */
const shelf = (A, cx, cz, rx, rz, top, foot, seed) => isle(A, cx, cz, rx, rz, [[0.9, top], [1.0, top - 0.25, WALL], [1.04, foot, WALL]], { cap: SALT, seed, n: 16, rag: 0.08 });
/** a shallow pan on a shelf: pink water inside a low crust */
function pan(A, x, y, z, rx, rz, seed) {
  isle(A, x, z, rx, rz, [[0.95, y + 0.22], [1.12, y - 0.05, SALT]], { cap: SALT, seed, n: 12, rag: 0.12 });
  isle(A, x, z, rx, rz, [[0.82, y + 0.25]], { cap: [PAN, lite('#e4a8ac', 1.3)], seed: seed + 1, n: 12, rag: 0.12 });
}
/** a tooth of red rock */
function spire(A, x, y, z, r, h, seed) {
  isle(A, x, z, r, r, [[0.28, y + h], [0.55, y + h * 0.7, RED], [0.75, y + h * 0.45, RED], [1.0, y + h * 0.15, RED], [1.2, y - 0.8, RED]], { cap: RED, seed, n: 7, rag: 0.22 });
}
/** a white cube house with a parapet, its painted door to +z */
function cube(S, x, y, z, ry, door, w = 2.6) {
  const { A, D } = S;
  for (const b of [A, D]) b.push(x, y, z, ry, 1.2, 1.2, 1.2);
  at([A, D], 0, 0, 0, 0, () => {
    A.box(0, -0.2, 0, w, 2.3, 2.3, WHITE);
    for (const [px, pz, pw, pd] of [[0, 1.15, w, 0.18], [0, -1.15, w, 0.18], [w / 2, 0, 0.18, 2.3], [-w / 2, 0, 0.18, 2.3]]) A.box(px, 2.1, pz, pw + 0.04, 0.3, pd + 0.04, WHITE);
    for (const sx of [-w * 0.3, 0, w * 0.3]) A.cyl(sx, 1.85, 1.2, 0.09, 0.09, 0.3, 5, WOOD);
    A.box(-w * 0.18, 0, 1.17, 0.7, 1.3, 0.07, door, TILE.planks); windowAt(A, null, w * 0.27, 0.75, 1.17, null, 0.34, 0.42);
    D.box(-w * 0.18, 0, 1.23, 0.5, 1.2, 0.02, '#14100c');
  });
  for (const b of [A, D]) b.pop();
}
/** the timber windmill; her four narrow sails are built apart so that they turn (world.js extra.vanes) */
function windmill(S, x, y, z) {
  const { A } = S, H = 7;
  for (const [sx, sz] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) { A.push(x + sx * 1.6, y - 0.2, z + sz * 1.6, 0, 1, 1, 1, -sz * 0.13, sx * 0.13); A.box(0, 0, 0, 0.28, H, 0.28, WOOD, TILE.bark); A.pop(); }
  for (const [yy, w] of [[1.6, 2.9], [3.4, 2.4], [5.2, 1.9]]) for (const s of [-1, 1]) { A.box(x, y + yy, z + s * w / 2, w, 0.14, 0.14, WOOD, TILE.planks); A.box(x + s * w / 2, y + yy, z, 0.14, 0.14, w, WOOD, TILE.planks); }
  A.box(x, y + H - 0.3, z, 2.2, 0.2, 2.2, '#a0703e', TILE.planks); A.box(x, y + H - 0.1, z + 0.4, 0.8, 0.8, 1.8, '#5a3a24', TILE.planks);
  rail(A, x - 1.0, z + 1.0, x + 1.0, z + 1.0, y + H - 0.1, WOOD);
  const vanes = (cloth, torn) => {
    const b = new Builder(); b.doubleSided = true;
    for (let k = 0; k < 4; k++) {
      b.push(0, 0, 0, 0, 1, 1, 1, 0, k * Math.PI / 2 + 0.35);
      b.box(0, 0, 0, 0.16, 4.2, 0.12, WOOD, TILE.bark);
      if (!torn || k % 2 === 0) b.quad([0.1, 1.3, 0.08], [torn ? 0.7 : 1.15, 1.3, 0.08], [torn ? 0.6 : 1.15, torn ? 3.0 : 4.1, 0.08], [0.1, 4.1, 0.08], cloth, TILE.sail);
      b.pop();
    }
    b.cyl(0, -0.3, 0, 0.36, 0.36, 0.6, 6, '#4a3020', TILE.bark);
    return b;
  };
  return { vanes, at: [x, y + H + 0.3, z + 1.5] };
}
export function buildSaltPans(V) {
  const { d, A, B, D, extra } = V, S = { d, A, B, D, extra }, all = [A, B, D], turn = turnOf(d), r = mulberry32(7723);
  for (const b of all) b.push(0, 0, 0, turn);
  isle(A, MAIN.cx, MAIN.cz, MAIN.rx, MAIN.rz, [[0.87, LOW], [0.97, 0.5, WALL], [1.02, 0.1, WALL], [1.08, -0.6, WALL]], { cap: SALT, seed: 61, n: 28, rag: 0.09 });
  for (let i = 0; i < 17; i++) {   // the lowest pans, stepping down to the water round the sides and back
    const a = Math.PI * 0.38 + i / 16 * Math.PI * 1.24, x = Math.sin(a) * MAIN.rx * 0.93, z = MAIN.cz + Math.cos(a) * MAIN.rz * 0.93;
    pan(A, x, 0.35 + (i % 3) * 0.3, z, 2.8 + r(), 2.3 + r(), i * 5);
  }
  // shelves stepping up to the mesa
  shelf(A, -8, -10, 9, 8, 2.4, LOW - 0.1, 63); shelf(A, 9, -8, 8, 7, 2.9, LOW - 0.1, 65); shelf(A, 1, -13, 9, 7, 3.8, LOW - 0.1, 67);
  pan(A, -12, 2.4, -6, 2.6, 2.2, 71); pan(A, 12, 2.9, -5, 2.4, 2.1, 73); pan(A, 6, 3.8, -11.5, 2.0, 1.7, 75); pan(A, 12, LOW, 4, 3.2, 2.5, 77); pan(A, -13, LOW, 2, 2.8, 2.3, 79);
  isle(A, -1, -18, 7, 6, [[0.8, 6.6], [0.92, 6.2, WALL], [0.96, 5, RED], [1.05, 2.8, RED], [1.2, 0.2, RED]], { cap: SALT, seed: 81, n: 14, rag: 0.12 });
  for (const [x, z, rr, h, y] of [[-19, -9, 3.4, 8, 0.4], [19, -10, 3.2, 8.5, 0.4], [-14, -19, 3, 6.5, 0.4], [13, -20, 3, 6, 0.4], [-18, 2, 2.2, 3.4, 0.3], [19, 0, 2.0, 2.8, 0.3], [6, -23, 2.6, 4.5, 0.2]]) spire(A, x, y, z, rr, h, Math.round(x * 3 + z));
  const mill = windmill(S, -1, 6.6, -18);
  steps(A, -3, -3.6, -0.6, LOW, 2.4, 2.2, '#b88a54', '#8a5c34');
  steps(A, 3, -8.4, -5.6, LOW, 3.8, 2.0, '#b88a54', '#8a5c34');
  steps(A, -1, -13.4, -10.6, 3.8, 6.6, 1.7, '#b88a54', '#8a5c34');
  path(A, LOW + 0.04, [[0, 11], [0, 3], [-3, -0.5]], 2.0, lite('#ecd0c0', 1.2));
  for (const [x, z] of [[-3, 0.5], [3, -4.5]]) patch(A, x, LOW + 0.05, z, 2.6, 1.4, '#a0703e', 0, TILE.planks);
  cube(S, -10, 2.4, -9, 0.3, '#3a68b0'); cube(S, -5.5, 2.4, -5.5, 0.1, '#2e7ab8', 2.4); cube(S, 9.5, 2.9, -8, -0.3, '#d8a830'); cube(S, 8, LOW, 0.5, -0.35, '#d8a830'); cube(S, -8, 2.4, -14, 0.25, '#3a68b0', 2.2); cube(S, 4.5, 3.8, -14, -0.2, '#3a68b0', 2.4);
  well(A, 0, LOW, -0.5);
  for (let i = 0; i < 24; i++) { const a = r() * 6.28, q = 0.3 + r() * 0.5, x = Math.sin(a) * MAIN.rx * q, z = MAIN.cz + Math.cos(a) * MAIN.rz * q; if (z > 6) continue;
    for (let k = 0; k < 4; k++) { A.push(x, LOW - 0.05, z, k * 1.6, 1, 1, 1, 0, 0.35); A.box(0, 0, 0, 0.06, 0.5 + r() * 0.2, 0.06, k % 2 ? '#a8a058' : '#88884a'); A.pop(); } }
  for (const [x, z] of [[-4, 8], [5, 7], [-7, 3]]) { if (r() < 0.5) barrel(A, x, LOW, z, 0.8); else crateBox(A, x, LOW, z, r() * 3, 0.8); }
  for (const b of all) b.pop();
  const hub = () => { A.push(0, 0, 0, turn); A.push(...mill.at, 0, 1.15, 1.15, 1.15); const m = A.m.clone(); A.pop(); A.pop(); return m; };
  extra.vanes = [
    { b: mill.vanes(lite('#f4f0e4', 1.8), false), m: hub(), turn: true, when: (isl) => !isl.isDark },
    { b: mill.vanes('#9a9284', true), m: hub(), when: (isl) => !!isl.isDark },
  ];
  { const [x, z] = toIsland(d, -9.5, 13); extra.tavern = { x, z, ry: turn }; }
  return S;
}
/** the tavern: a white house under a long plank roof, its porch to the water */
function tavern(S, A, x, y, z, ry) {
  const D = S.D;
  at([A, D], x, y, z, ry, () => {
    A.box(0, 0, -0.3, 5, 2.2, 2.8, WHITE);
    A.push(0, 2.35, 0.2, 0, 1, 1, 1, 0.16); for (let i = 0; i < 10; i++) A.box(-2.7 + i * 0.6, (i % 2) * 0.04, 0, 0.58, 0.13, 4.4, i % 3 ? '#8a5a30' : '#a06c38', TILE.planks); A.pop();
    A.box(-0.6, 0, 1.12, 0.9, 1.6, 0.07, '#3a2618', TILE.planks); windowAt(A, null, 1.3, 0.75, 1.12, null, 0.6, 0.65); windowAt(A, null, -1.9, 0.75, 1.12, null, 0.5, 0.65);
    for (const sx of [-2.4, -0.9, 0.9, 2.4]) A.box(sx, 0, 2.15, 0.13, 1.95, 0.13, '#6a4a30', TILE.bark);
    rail(A, -2.4, 2.15, -0.9, 2.15, 0, '#6a4a30'); rail(A, 0.9, 2.15, 2.4, 2.15, 0, '#6a4a30'); barrel(A, -3, 0, 0.6, 0.8);
    D.box(1.3, 0.75, 1.18, 0.62, 0.67, 0.02, '#100c0a'); D.box(1.4, 2.62, -0.6, 1.4, 0.12, 1.1, '#14100c');
  });
  S.smoke = [x + 1.6 * Math.cos(ry) - 1.2 * Math.sin(ry), y + 3.6, z - 1.6 * Math.sin(ry) - 1.2 * Math.cos(ry)];
}
export function saltPlaces(V) {
  const { A, D } = V, S = { A, D };
  return { S, look: { flatShed: true, boardX: 3.6, spots: { tavern: [-9.5, 13.5, 0.2], market: [9, 13, -0.12], wright: [16.5, 9.5, -0.45] } }, tavern: (a, b, x, y, z, ry) => tavern(S, a || A, x, y, z, ry) };
}
