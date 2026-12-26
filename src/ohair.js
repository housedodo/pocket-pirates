// The Ohair Archipelago (owner, 2026-12-26, from their picture, their name): a ring of little sand cays with grass on top and grey rock at the
// waterline, one thatched house on each (round huts, painted cabins, a tall A-frame), rowing boats lying in the channels, and the quay on a
// sand strip in front. It takes over Port Perto (handlaid.js). Positions are in the pier's frame (handkit.js).
import { TILE } from './textures.js';
import { mulberry32 } from './util.js';
import { turnOf, toIsland, at, windowAt, rail } from './handkit.js';
import { lite, isle, patch, house, hut } from './handland.js';

const SAND = [lite('#f0da98'), lite('#e6cc88'), lite('#f6e2a8')], ROCK = [lite('#8a8a8c', 1.2), lite('#76767a', 1.2)], GRASS = [lite('#86b048', 1.2), lite('#769e40', 1.2)];
const THATCH = [lite('#d0a850', 1.2), lite('#b89044', 1.2)], WOOD = '#8a5c34', DARK = '#5a3a22';
const LOW = 0.9;
const STRIP = { cx: 1.5, cz: 5.5, rx: 17, rz: 6 };
// the cays: [x, z, radius]
const CAYS = [[-15, -4, 5.4], [-13.5, -17, 5.6], [-1, -22, 5.6], [12, -18, 5.4], [17, -6, 5.6], [0.5, -9.5, 5.2]];
export function shapeOhair(d) {
  Object.assign(d, { H: LOW, r: 24, lobes: [0, 0, 0, 0, 0, 0], ring: [0.3, 0.5], spread: 0.6,
    land: [STRIP, ...CAYS.map(([cx, cz, r]) => ({ cx, cz, rx: r, rz: r }))].map((e) => ({ ...e, h: LOW, edge: 0.86, sink: 0.6 })) });
  d.paving = { sand: '#e8ce90', wet: '#9a8660', grass: GRASS };
  d.turf = () => false;
}
/** a tall thatched A-frame, its gable to +z */
function aframe(S, x, y, z, ry, thatch, wall) {
  const { A, D } = S, w = 2.3, h = 3.4, dp = 3.2;
  for (const b of [A, D]) b.push(x * -0.2, y * -0.2, z * -0.2, 0, 1.2, 1.2, 1.2);
  at([A, D], x, y, z, ry, () => {
    A.box(0, -0.2, 0, w * 2, 0.5, dp, DARK, TILE.planks);
    for (const s of [-1, 1]) {
      A.orient([0, 1.4, 0]);
      for (let i = 0; i < 5; i++) { const t0 = i / 5, t1 = (i + 1) / 5, o = (i % 2) * 0.07; A.quad([s * (w * (1 - t0) + o), 0.3 + h * t0, -dp / 2 - 0.2], [s * (w * (1 - t0) + o), 0.3 + h * t0, dp / 2 + 0.2], [s * w * (1 - t1), 0.3 + h * t1, dp / 2 + 0.2], [s * w * (1 - t1), 0.3 + h * t1, -dp / 2 - 0.2], thatch[i % 2], TILE.rope); }
      A.orient(null);
      A.push(s * w * 0.5, 0.3 + h * 0.5 - 0.05, dp / 2 + 0.2, 0, 1, 1, 1, 0, s * Math.atan2(w, h)); A.box(0, -Math.hypot(w, h) / 2, 0, 0.16, Math.hypot(w, h) + 0.5, 0.16, DARK, TILE.bark); A.pop();
    }
    for (const sz of [-1, 1]) { A.orient([0, 1.4, 0]); A.tri([-w * 0.92, 0.3, sz * dp / 2 * 0.9], [w * 0.92, 0.3, sz * dp / 2 * 0.9], [0, 0.3 + h * 0.92, sz * dp / 2 * 0.9], wall, TILE.planks); A.orient(null); }
    A.box(0, 0.3, dp / 2 * 0.9 + 0.04, 0.7, 1.25, 0.06, DARK, TILE.planks); windowAt(A, null, 0, 1.95, dp / 2 * 0.9 + 0.04, null, 0.45, 0.45);
    D.box(0.8, 1.9, 0.9, 0.8, 0.6, 0.6, '#14100c');
  });
  for (const b of [A, D]) b.pop();
}
/** a little boat lying in a channel */
function skiff(A, x, z, ry) {
  A.push(x, 0.15, z, ry);
  A.box(0, 0, 0, 0.9, 0.18, 2.2, DARK, TILE.planks); for (const s of [-1, 1]) A.box(s * 0.5, 0.1, 0, 0.14, 0.42, 2.2, WOOD, TILE.planks);
  A.box(0, 0.1, -1.1, 1.05, 0.42, 0.14, WOOD, TILE.planks); A.box(0, 0.1, 1.2, 0.5, 0.42, 0.3, WOOD, TILE.planks); A.box(0, 0.36, 0, 1.0, 0.08, 0.3, '#a8784a', TILE.planks);
  A.pop();
}
export function buildOhair(V) {
  const { d, A, B, D, extra } = V, S = { d, A, B, D, extra }, all = [A, B, D], turn = turnOf(d), r = mulberry32(4411);
  for (const b of all) b.push(0, 0, 0, turn);
  isle(A, STRIP.cx, STRIP.cz, STRIP.rx, STRIP.rz, [[0.88, LOW], [1.0, 0.35, SAND], [1.1, -0.6, SAND]], { cap: SAND, seed: 31, n: 22, rag: 0.1 });
  CAYS.forEach(([x, z, rr], i) => {
    isle(A, x, z, rr, rr, [[0.84, LOW], [0.98, 0.5, SAND], [1.02, 0.15, ROCK], [1.1, -0.7, ROCK]], { cap: SAND, seed: 33 + i, n: 13, rag: 0.1 });
    isle(A, x, z, rr * 0.7, rr * 0.7, [[0.88, LOW + 0.16], [1.0, LOW - 0.1, GRASS]], { cap: GRASS, seed: 51 + i, n: 11, rag: 0.14 });
    for (let k = 0; k < 7; k++) { const a = r() * 6.28; B.blob(x + Math.sin(a) * rr * 0.62, LOW + 0.3, z + Math.cos(a) * rr * 0.62, 0.3, 0.28, 0.3, GRASS[k % 2], TILE.leaf, 0.4, k + i); }
  });
  const y = LOW + 0.1;
  hut(S, -15, y, -4, 0.35, 1.45, THATCH, '#3a78b8');
  house(S, -13.5, y, -17, 0.3, { s: 1.45, w: 2.8, dp: 2.3, wall: '#48b0a8', roofs: THATCH, hole: 1, ridge: 'x', rise: 1.5 });
  aframe(S, -1, y, -22, 0.05, THATCH, '#c8604a');
  house(S, 12, y, -18, -0.3, { s: 1.45, w: 2.8, dp: 2.3, wall: '#e0b040', roofs: THATCH, hole: -1, rise: 1.5 });
  aframe(S, 17, y, -6, -0.45, [lite('#d8705a', 1.25), lite('#c05a48', 1.25)], '#8a6440');
  hut(S, 0.5, y, -9.5, 0.05, 1.45, THATCH, '#d8604a');
  for (const [x, z, ry] of [[-7.5, -12, 0.7], [7, -12, -0.6], [8.5, -3, 0.1], [-7, -20, 1.4]]) skiff(A, x, z, ry);
  patch(A, 1.5, LOW + 0.03, 5.5, 6, 4, '#a0703e', 0, TILE.planks); rail(A, -10, 1.6, -4, 1.0, LOW - 0.1, DARK);
  for (const b of all) b.pop();
  { const [x, z] = toIsland(d, -9.5, 13); extra.tavern = { x, z, ry: turn }; }
  return S;
}
/** the tavern: a yellow cabin under thatch, with a yellow sailcloth awning */
function tavern(S, A, x, y, z, ry) {
  house({ A, D: S.D }, x, y, z, ry, { w: 4.6, dp: 3.0, h: 2.2, wall: '#e0b040', roofs: THATCH, rise: 1.9, hole: 1, ridge: 'z', trim: '#3a6888' });
  at([A], x, y, z, ry, () => { A.push(0, 1.9, 2.2, 0, 1, 1, 1, 0.22); A.box(0, 0, 0, 4.8, 0.08, 1.4, '#e8c850', TILE.sail); A.pop(); for (const sx of [-2.2, 2.2]) A.box(sx, 0, 2.8, 0.13, 1.75, 0.13, '#6a4a30', TILE.bark); });
  S.smoke = [x, y + 4.4, z];
}
export function ohairPlaces(V) {
  const { A, D } = V, S = { A, D };
  return { S, look: { flatShed: true, boardX: 3.6, spots: { tavern: [-9.5, 13.5, 0.2], market: [9, 13, -0.12], wright: [16.5, 9.5, -0.45] } }, tavern: (a, b, x, y, z, ry) => tavern(S, a || A, x, y, z, ry) };
}
