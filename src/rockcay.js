// The rock village (owner, 2026-12-25, from their picture): a grey crag in three green steps with round thatched houses, stairs and standing
// stones, a lighthouse on its own stack behind, a rope bridge across to it, and the quay at the water below. It takes over Isle of Tamia
// (handlaid.js). Positions are in the pier's frame (handkit.js). The dark mood: holed thatch, bare trees.
import { TILE } from './textures.js';
import { mulberry32 } from './util.js';
import { barrel, crateBox } from './worldprops.js';
import { turnOf, toIsland, at, roof, windowAt, rail, steps } from './handkit.js';
import { lite, isle, path, tree, bush, house, hut, well, fence, bridge, rock } from './handland.js';

const ROCK = ['#a29a8e', '#928a80', '#b0a89c'], GRASS = ['#86a84a', '#78983e', '#94b456'], SAND = '#d0b478', WOOD = '#8a5c34';
const LOW = 0.9, M = 3.4, U = 6, T = 8;
export function shapeRockCay(d) {
  Object.assign(d, { H: LOW, r: 26, lobes: [0, 0, 0, 0, 0, 0], ring: [0.86, 0.94], spread: 0.35, stonePier: false,
    land: [{ cx: -2, cz: -4, rx: 18, rz: 15, h: LOW, edge: 0.9 }, { cx: 0, cz: 9, rx: 8, rz: 5, h: LOW }, { cx: 16, cz: -17, rx: 6, rz: 6, h: LOW, edge: 0.9 }] });
  d.paving = { sand: '#8c867c', wet: '#56524e', grass: GRASS };
  d.turf = () => false;
}
/** a step of the crag: grass on top, ragged rock down to `foot` */
const step = (A, B, D, cx, cz, rx, rz, top, foot, seed) => {
  isle(A, cx, cz, rx, rz, [[0.9, top], [0.98, top - 0.35, ROCK], [1.02, (top + foot) / 2, ROCK], [1.07, foot, ROCK]], { cap: ['#8a9a58', '#7e8e50'], seed, n: 22, rag: 0.08 });
  isle(B, cx, cz, rx, rz, [[0.89, top + 0.03]], { cap: GRASS, seed, n: 22, rag: 0.08 });
};
function lighthouse(S, x, y, z) {
  const { A, D, extra, d } = S, STONE = lite('#a49caa', 1.35);
  at([A, D], x, y, z, 0, () => {
    A.cyl(0, -0.3, 0, 2.5, 2.3, 0.9, 8, '#8a8478', TILE.stone);
    let h = 0.6;
    for (const [r0, r1, hh] of [[1.9, 1.65, 3.4], [1.65, 1.45, 3.2], [1.45, 1.3, 2.6]]) { A.cyl(0, h, 0, r0, r1, hh, 8, STONE, TILE.stone, false); A.cyl(0, h + hh, 0, r1 + 0.18, r1 + 0.18, 0.2, 8, '#6a5a50', TILE.stone); windowAt(A, null, 0, h + 1.2, r0 * 0.9, null, 0.34, 0.6); h += hh + 0.18; }
    A.cyl(0, h, 0, 1.85, 1.9, 0.18, 8, WOOD, TILE.planks);
    for (let i = 0; i < 10; i++) { const a = i / 10 * Math.PI * 2; A.box(Math.cos(a) * 1.75, h + 0.18, Math.sin(a) * 1.75, 0.09, 0.62, 0.09, WOOD); }
    A.cyl(0, h + 0.75, 0, 1.8, 1.8, 0.08, 10, WOOD, TILE.planks, false);
    for (let i = 0; i < 8; i++) { const a = i / 8 * Math.PI * 2; A.box(Math.cos(a) * 0.95, h + 0.18, Math.sin(a) * 0.95, 0.12, 1.4, 0.12, '#3a3238'); }
    D.box(0, h + 0.2, 0, 1.3, 1.3, 1.3, '#15151a');
    A.cyl(0, h + 1.55, 0, 1.5, 0.2, 1.1, 8, '#9a5a3a', TILE.roof); A.box(0, h + 2.6, 0, 0.1, 0.7, 0.1, '#6a4a30');
    S.lampY = y + h + 0.3;
  });
  const [ix, iz] = toIsland(d, x, z);
  extra.lamp = { x: ix, y: S.lampY + 0.2, z: iz }; extra.beam = { x: ix, y: S.lampY + 0.8, z: iz }; d.lhPos = { x: ix, z: iz };
}
export function buildRockCay(V) {
  const { d, A, B, D, extra } = V, S = { d, A, B, D, extra }, all = [A, B, D], turn = turnOf(d), r = mulberry32(3113);
  for (const b of all) b.push(0, 0, 0, turn);
  isle(A, 0, 9, 8, 5, [[0.9, LOW], [1.05, -0.6, ROCK]], { cap: ['#a49a84', '#98907c'], seed: 4 });
  step(A, B, D, -2, -4, 17, 14, M, -0.7, 2);
  step(A, B, D, -4, -9, 11, 8, U, M - 0.2, 5);
  step(A, B, D, -8, -12, 5.5, 4.5, T, U - 0.2, 8);
  step(A, B, D, 16, -17, 5.2, 5.2, T + 0.6, -0.7, 11);
  for (let i = 0; i < 24; i++) {   // boulders at the foot, open at the front for the quay
    const a = i / 24 * Math.PI * 2, f = Math.cos(a); if (f > 0.5) continue;
    rock(A, -2 + Math.sin(a) * 18, 0.2, -4 + f * 15, 1.3 + r() * 1.2, ROCK[i % 3], i);
  }
  path(A, M + 0.04, [[-2, 9], [-1, 3], [0, -1], [8, -2]], 2.4, SAND); path(A, M + 0.05, [[-10, 3], [0, -1], [-2, -2.5]], 2.0, SAND);
  path(A, U + 0.04, [[-3, -3], [-5, -9], [-8, -10]], 1.8, SAND);
  steps(A, -1, 8.6, 14.2, LOW, M, 2.6, '#b0a48c', '#8c867c');
  steps(A, -3, -2.4, 0.6, M, U, 2.0, '#b0a48c', '#8c867c');
  steps(A, -8, -9, -6.6, U, T, 1.7, '#b0a48c', '#8c867c');
  // round houses and timber ones
  hut(S, -12, M, 3, 0.3, 1.05); hut(S, 6.5, M, 4.5, -0.2, 1.15, ['#8a5a3c', '#744a32']); hut(S, 10, M, -5, -0.5, 0.9); hut(S, -12.5, M, -6, 0.6, 0.85, ['#8a5a3c', '#744a32']); hut(S, -1, U, -13, 0.1, 0.95);
  house(S, -6.5, M, 6, 0.25, { wall: '#c8b494', roofs: ['#8a5a3a', '#7a4a30'], ridge: 'z', hole: 1 });
  house(S, 10.5, M, 1.5, -0.45, { wall: '#d4c4a4', roofs: ['#8a5a3a', '#7a4a30'], w: 2.8, ridge: 'z' });
  house(S, 4, M, -6, -0.1, { wall: '#c4a884', roofs: ['#7a4e34', '#8a5a3a'], hole: -1, chimney: 1 });
  well(A, 1.5, M, 1.5);
  // the lookout frame on the top step, and standing stones
  for (const [sx, sz] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) A.box(-9.5 + sx * 0.8, T, -13 + sz * 0.8, 0.2, 2.6, 0.2, WOOD, TILE.bark);
  A.box(-9.5, T + 2.3, -13, 2.3, 0.16, 2.3, '#a0703e', TILE.planks); rail(A, -10.6, -11.9, -8.4, -11.9, T + 2.45, WOOD);
  for (const [x, y, z, h] of [[-12, T - 2, -8, 2.2], [2, U, -5, 2.6], [5, U, -10, 1.9], [-14, M, 0, 1.7], [3.5, M, -12, 2.3]]) { A.push(x, y - 0.2, z, x, 1, 1, 1, 0.05, 0.08); A.box(0, 0, 0, 0.8, h, 0.5, '#847e8a', TILE.stone); A.pop(); }
  fence(A, -14, 7.5, -9, 9, M); fence(A, 2, 9, 9, 7.6, M); fence(A, 12.5, 4.5, 14, -2, M); fence(A, -11, -4, -7, -3, M);
  for (const [x, y, z, s] of [[-15, M, -2, 1.2], [13, M, -1, 1.0], [12, M, 4, 0.8], [-10, U, -6, 1.0], [-5, T, -13, 1.1], [5.5, U, -8, 0.8], [-13, M, -10, 1.0], [18.5, T + 0.6, -19, 0.7]]) tree(S, x, y, z, s);
  for (let i = 0; i < 34; i++) { const a = r() * Math.PI * 2, q = 0.55 + r() * 0.28; bush(S, -2 + Math.sin(a) * 17 * q, M, -4 + Math.cos(a) * 14 * q, 0.5 + r() * 0.6); }
  // the lighthouse on its stack and the bridge to it
  lighthouse(S, 16, T + 0.6, -17);
  bridge(A, [5, U + 0.05, -11], [12.4, T + 0.65, -15.4], 1.4, -0.5);
  for (const [x, z] of [[-4, 12], [4.5, 11], [6, 9]]) { if (r() < 0.5) barrel(A, x, LOW, z, 0.8); else crateBox(A, x, LOW, z, r() * 3, 0.8); }
  for (let i = 0; i < 26; i++) { const sx = r() < 0.5 ? -1 : 1, x = sx * (18 + r() * 5), z = 2 + r() * 14; B.blob(x, 0.12, z, 0.28 + r() * 0.2, 0.04, 0.28 + r() * 0.2, i % 4 ? '#6e9c50' : '#f0ead0', TILE.leaf, 0.2, i); }   // water lilies
  for (const b of all) b.pop();
  { const [x, z] = toIsland(d, -9.5, 14); extra.tavern = { x, z, ry: turn }; }
  return S;
}
function tavern(S, A, x, y, z, ry) {
  const D = S.D;
  house({ A, D }, x, y, z, ry, { w: 5.2, dp: 3.2, h: 2.2, wall: '#c8b494', roofs: ['#8a5a3a', '#7a4a30', '#946440'], rise: 1.7, hole: 1, chimney: 1 });
  at([A], x, y, z, ry, () => { A.cyl(0, 2.45, 1.75, 0.42, 0.42, 0.1, 8, '#5a3a22', TILE.bark); windowAt(A, null, 0, 2.3, 1.82, null, 0.4, 0.4); rail(A, -2.9, 2.7, -0.8, 2.7, 0, '#6a4a30'); rail(A, 0.8, 2.7, 2.9, 2.7, 0, '#6a4a30'); barrel(A, -2.9, 0, 1.0, 0.8); });
  S.smoke = [x + 1.45 * Math.cos(ry) - 0.5 * Math.sin(ry), y + 4.3, z - 1.45 * Math.sin(ry) - 0.5 * Math.cos(ry)];
}
export function rockPlaces(V) {
  const { A, D } = V, S = { A, D };
  return { S, look: { flatShed: true, boardX: -3.6, spots: { tavern: [-10, 13.5, 0.2], market: [9, 12.5, -0.12], wright: [16.5, 9.5, -0.45] } }, tavern: (a, b, x, y, z, ry) => tavern(S, a || A, x, y, z, ry) };
}
