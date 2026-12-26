// Mönch Top (owner, 2026-12-26, from their picture, their name): one tall grey crag with grass on its ledges, a stone stair zigzagging up it,
// tall painted houses hung on the rock, a small domed chapel, pines, and a bell tower on the very top; the quay and the timbered tavern at its
// foot. It takes over Harbour Pelia (handlaid.js). Positions are in the pier's frame (handkit.js). The dark mood: no bell, holed roofs.
import { TILE } from './textures.js';
import { mulberry32 } from './util.js';
import { barrel, crateBox } from './worldprops.js';
import { turnOf, toIsland, at, windowAt, rail } from './handkit.js';
import { lite, isle, house, bush, rock } from './handland.js';

const CRAG = [lite('#989288', 1.25), lite('#847e76', 1.25), lite('#aaa498', 1.25)], SAND = [lite('#e8d098'), lite('#dcc48c')], GRASS = [lite('#7ea848', 1.2), lite('#6e9640', 1.2)];
const STONE = lite('#c0b8a8', 1.3), WOOD = '#8a5c34', DARK = '#4a3020';
const LOW = 0.9, PEAK = 17, MAIN = { cx: 0, cz: -7, rx: 19, rz: 17 };
export function shapeMonchTop(d) {
  Object.assign(d, { H: LOW, r: 24, lobes: [0, 0, 0, 0, 0, 0], ring: [0.5, 0.66], spread: 0.6, land: [{ ...MAIN, h: LOW, edge: 0.9, sink: 0.6 }] });
  d.paving = { sand: '#d8c090', wet: '#847458', grass: GRASS };
  d.turf = () => false;
  d.view = { y: 13, z: 34, look: -6, ly: 7, berth: 25 };   // she is tall: the harbour view stands back and looks up, so the bell is seen
}
/** a flight of stone steps from a to b ([x, y, z]) over the rock, with a wall under it */
function flight(A, a, b) {
  const dx = b[0] - a[0], dy = b[1] - a[1], dz = b[2] - a[2], h = Math.hypot(dx, dz), ry = Math.atan2(dx, dz), n = Math.max(5, Math.round(Math.abs(dy) / 0.34));
  for (let i = 0; i < n; i++) { const t = (i + 0.5) / n; A.push(a[0] + dx * t, a[1] + dy * t - 0.7, a[2] + dz * t, ry); A.box(0, 0, 0, 1.5, 0.78, h / n + 0.12, i % 2 ? STONE : lite('#b0a898', 1.3), TILE.stone); A.pop(); }
}
/** a ledge standing out of the crag: grass on top, rock under */
function ledge(S, x, y, z, rx, rz, seed) {
  isle(S.A, x, z, rx, rz, [[0.86, y], [1.0, y - 0.25, GRASS], [0.92, y - 1.2, CRAG], [0.4, y - 4, CRAG]], { cap: GRASS, seed, n: 11, rag: 0.16 });
  bush(S, x - rx * 0.7, y, z + rz * 0.2, 0.7);
}
/** a small windswept pine */
function pine(S, x, y, z, s) {
  const { A, B, D } = S;
  for (const b of [A, D]) { b.push(x, y - 0.2, z, 0, 1, 1, 1, 0, 0.1); b.cyl(0, 0, 0, 0.18 * s, 0.1 * s, 2.6 * s, 5, '#6a4a30', TILE.bark, false); b.pop(); }
  for (const [ox, yy, k] of [[-0.2, 1.5, 1.0], [-0.45, 2.15, 0.8], [-0.3, 2.75, 0.55]]) B.blob(x + ox * s, y + yy * s, z, k * s, k * 0.42 * s, k * s, '#3e7a48', TILE.leaf, 0.25, Math.round(x * 5 + yy * 7));
}
/** the bell tower on the top */
function belfry(S, x, y, z) {
  const { A, B, D } = S;
  A.box(x, y - 0.6, z, 2.6, 3.8, 2.6, STONE, TILE.stone); A.box(x, y + 3.2, z, 3.0, 0.3, 3.0, '#a8a090', TILE.stone);
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) A.box(x + sx * 1.0, y + 3.5, z + sz * 1.0, 0.55, 2.1, 0.55, STONE, TILE.stone);
  A.box(x, y + 5.6, z, 2.9, 0.35, 2.9, '#a8a090', TILE.stone); A.cyl(x, y + 5.95, z, 2.1, 0.06, 1.7, 4, lite('#b8b0a0', 1.2), TILE.stone);
  B.cyl(x, y + 4.0, z, 0.62, 0.3, 0.9, 8, '#c8983a'); B.box(x, y + 4.9, z, 0.14, 0.7, 0.14, DARK);
  A.box(x, y - 0.4, z + 1.33, 0.8, 1.5, 0.08, DARK, TILE.planks); windowAt(A, null, x, y + 1.8, z + 1.33, null, 0.45, 0.6);
  D.box(x, y + 3.5, z, 1.2, 1.6, 1.2, '#121016');
}
/** a little eight-sided chapel under a dome */
function shrine(S, x, y, z) {
  const { A, D } = S;
  A.cyl(x, y - 0.2, z, 1.4, 1.35, 2.3, 8, STONE, TILE.stone); A.cyl(x, y + 2.1, z, 1.6, 1.6, 0.25, 8, '#a8a090', TILE.stone);
  A.cyl(x, y + 2.35, z, 1.4, 0.9, 0.7, 8, lite('#a8a498', 1.2), TILE.stone); A.cyl(x, y + 3.05, z, 0.9, 0.1, 0.55, 8, lite('#a8a498', 1.2), TILE.stone); A.box(x, y + 3.55, z, 0.12, 0.6, 0.12, DARK);
  for (const a of [-0.8, 0, 0.8]) at([A], x + Math.sin(a) * 1.34, y, z + Math.cos(a) * 1.34, a, () => A.box(0, 0.3, 0, 0.5, 1.2, 0.1, '#2a2420'));
  D.box(x, y + 2.9, z + 0.9, 0.7, 0.5, 0.4, '#121016');
}
export function buildMonchTop(V) {
  const { d, A, B, D, extra } = V, S = { d, A, B, D, extra }, all = [A, B, D], turn = turnOf(d), r = mulberry32(7717);
  for (const b of all) b.push(0, 0, 0, turn);
  isle(A, MAIN.cx, MAIN.cz, MAIN.rx, MAIN.rz, [[0.92, LOW], [1.0, 0.2, SAND], [1.1, -0.6, SAND]], { cap: SAND, seed: 93, n: 24, rag: 0.09 });
  // the crag
  isle(A, 0, -10, 15, 13, [[0.09, PEAK], [0.2, 15.2, CRAG], [0.27, 13, CRAG], [0.4, 11, CRAG], [0.48, 8.6, CRAG], [0.64, 6.4, CRAG], [0.72, 4.2, CRAG], [0.9, 2.6, CRAG], [1.0, LOW, CRAG], [1.06, -0.8, CRAG]], { cap: CRAG, seed: 95, n: 15, rag: 0.15 });
  isle(A, 4, -13, 7, 7, [[0.14, 12.4], [0.45, 9, CRAG], [0.75, 5, CRAG], [1.1, 0.5, CRAG]], { cap: CRAG, seed: 97, n: 11, rag: 0.18 });
  for (let i = 0; i < 24; i++) { const a = r() * 6.28; rock(A, Math.sin(a) * 15.5, LOW + 0.2, -10 + Math.min(10.5, Math.cos(a) * 13.5), 0.7 + r() * 1.4, CRAG[i % 3], i + 3); }
  isle(A, 0, -10, 3.4, 3.2, [[0.9, PEAK], [1.02, PEAK - 0.3, GRASS], [0.7, PEAK - 2.4, CRAG]], { cap: GRASS, seed: 99, n: 11, rag: 0.12 });
  belfry(S, 0, PEAK + 0.5, -10);
  const PIECES = ['#7a5030', '#8a5c34'];
  // houses on their ledges
  ledge(S, -9, 7.8, -4.5, 3.6, 3.0, 101);
  house(S, -9.8, 7.9, -4.8, 0.45, { s: 1.3, w: 2.2, dp: 2.0, h: 3.0, wall: '#7a88a8', roofs: PIECES, hole: 1, ridge: 'z', chimney: 1 });
  house(S, -7.0, 7.9, -3.4, 0.2, { s: 1.3, w: 2.0, dp: 1.8, h: 1.8, wall: '#e0d0ac', roofs: PIECES, hole: -1 });
  ledge(S, 7.5, 5.2, -1.2, 3.2, 2.6, 103);
  house(S, 6.6, 5.3, -1.6, -0.25, { s: 1.3, w: 2.3, dp: 2.0, h: 3.4, wall: '#c86848', roofs: PIECES, hole: 1, ridge: 'z' });
  ledge(S, 12, 4.0, -4.5, 3.0, 2.8, 105); shrine(S, 11.8, 4.1, -4.4);
  // a yellow house hung out over the drop on two struts
  A.box(8, 9.9, -5.6, 3.0, 0.24, 2.6, WOOD, TILE.planks);
  for (const s of [-1, 1]) { A.push(8 + s * 1.2, 7.4, -6.6, 0, 1, 1, 1, 0.55); A.box(0, 0, 0, 0.2, 3.1, 0.2, DARK, TILE.bark); A.pop(); }
  house(S, 8, 10.4, -5.6, -0.4, { s: 1.3, w: 2.2, dp: 1.9, h: 1.7, wall: '#e0b048', roofs: PIECES, hole: -1 });
  // the stair, back and forth up the face
  flight(A, [-1, LOW + 1.0, 4.2], [6, 5.3, 0.4]); flight(A, [5, 5.4, -0.4], [-6.5, 8.0, -2.6]); flight(A, [-6.5, 8.1, -3.4], [3.5, 11.6, -4.4]); flight(A, [3.5, 11.7, -5.0], [-3, 14.4, -7]); flight(A, [-3, 14.5, -7.4], [0.4, PEAK + 0.1, -7.4]);
  for (const [x, y, z, s] of [[-14, 3.0, -6, 1.2], [-11.5, 4.6, -12, 1.0], [14.5, 4.4, -6.5, 1.1], [-5, 11.2, -8, 0.8], [6, 8.8, -12, 1.0], [-7, 5.6, -17, 1.1]]) { ledge(S, x, y - 0.2, z, 1.9, 1.8, Math.round(x * 3 + 200)); pine(S, x, y - 0.1, z, s); }
  for (let i = 0; i < 30; i++) { const a = r() * 6.28; bush(S, Math.sin(a) * 14, LOW + 0.3, -10 + Math.cos(a) * 12, 0.6 + r() * 0.6); }
  rail(A, -3, 7.6, -7, 6.6, LOW, WOOD);
  for (const [x, z] of [[-4, 8], [4.5, 8], [-13, 4], [12, 4]]) { if (r() < 0.5) barrel(A, x, LOW, z, 0.8); else crateBox(A, x, LOW, z, r() * 3, 0.8); }
  for (const b of all) b.pop();
  { const [x, z] = toIsland(d, -9.5, 13); extra.tavern = { x, z, ry: turn }; }
  return S;
}
/** the tavern: two timbered storeys under a brown roof */
function tavern(S, A, x, y, z, ry) {
  const D = S.D;
  house({ A, D }, x, y, z, ry, { w: 5, dp: 3.0, h: 3.4, wall: '#e0d0ac', roofs: ['#7a5030', '#8a5c34', '#6a4428'], rise: 1.7, hole: 1, chimney: 1 });
  at([A], x, y, z, ry, () => {
    A.box(0, 1.9, 1.55, 5.1, 0.16, 0.14, DARK, TILE.bark); for (const sx of [-1.55, 0, 1.55]) windowAt(A, null, sx, 2.35, 1.53, null, 0.55, 0.65); for (const sx of [-2.0, -0.75, 0.75, 2.0]) A.box(sx, 2.05, 1.54, 0.1, 1.45, 0.07, DARK, TILE.bark);
    A.push(0, 1.75, 2.2, 0, 1, 1, 1, 0.24); A.box(0, 0, 0, 5.2, 0.09, 1.3, '#8a5a30', TILE.planks); A.pop();
    for (const sx of [-2.4, -0.8, 0.8, 2.4]) A.box(sx, 0, 2.75, 0.13, 1.6, 0.13, '#6a4a30', TILE.bark); barrel(A, -3, 0, 0.6, 0.8);
  });
  S.smoke = [x + 1.4 * Math.cos(ry), y + 5.6, z - 1.4 * Math.sin(ry)];
}
export function monchPlaces(V) {
  const { A, D } = V, S = { A, D };
  return { S, look: { flatShed: true, boardX: 3.6, spots: { tavern: [-9.5, 13.5, 0.2], market: [9, 13, -0.12], wright: [16.5, 9.5, -0.45] } }, tavern: (a, b, x, y, z, ry) => tavern(S, a || A, x, y, z, ry) };
}
