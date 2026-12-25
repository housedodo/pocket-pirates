// The green village (owner, 2026-12-25, from their picture): a low round island with a sand rim, sandy lanes between blue-roofed houses round
// a well garden, tilled plots behind fences, a belt of trees and a white bell tower under a green spire at the back. It takes over Little
// Belll (handlaid.js). Positions are in the pier's frame (handkit.js). The dark mood: bare trees, holed roofs, an empty belfry.
import { TILE } from './textures.js';
import { mulberry32 } from './util.js';
import { barrel, crateBox } from './worldprops.js';
import { turnOf, toIsland, at, windowAt, rail, steps } from './handkit.js';
import { lite, isle, patch, path, palm, tree, bush, house, well, fence, rock } from './handland.js';

const GRASS = ['#8cc050', '#7eb046', '#9ccc5c'], SAND = [lite('#f0dc9e'), lite('#e8d090'), lite('#f6e4ac')], LANE = lite('#e4c888', 1.3);
const LOW = 1.0, MID = { cx: 0, cz: -10, rx: 25, rz: 22 };
export function shapeBellIsle(d) {
  Object.assign(d, { H: LOW, r: 32, lobes: [0, 0, 0, 0, 0, 0], ring: [0.3, 0.7], spread: 0.6, land: [{ ...MID, h: LOW, edge: 0.86 }] });
  d.paving = { sand: '#d8c28a', wet: '#8a7c5c', grass: GRASS };
  d.turf = () => false;
}
function bellTower(S, x, y, z) {
  const { A, B, D } = S, W = '#e4dcc4', T = '#6a4424';
  isle(A, x, z, 5, 4.5, [[0.8, y + 1.2], [1.1, y - 0.2, ['#8a9a50', '#7e8e48']]], { cap: ['#8a9a50', '#7e8e48'], seed: 31, n: 14 });
  steps(A, x, z + 3.4, z + 6.6, y, y + 1.2, 2.0, '#c8b488', '#9a8e74');
  at([A, D], x, y + 1.2, z, 0, () => {
    A.box(0, 0, 0, 3.8, 0.6, 3.8, '#8a8478', TILE.stone); A.box(0, 0.5, 0, 3.3, 5.4, 3.3, W, TILE.stone);
    for (const sx of [-1.66, 1.66]) for (const sz of [-1.66, 1.66]) A.box(sx, 0.5, sz, 0.22, 5.4, 0.22, T, TILE.bark);
    A.box(0, 0.6, 1.68, 1.0, 1.7, 0.08, '#7a4a2a', TILE.planks); A.cyl(0, 2.25, 1.64, 0.52, 0.02, 0.45, 8, '#7a4a2a', TILE.planks); windowAt(A, null, 0, 3.9, 1.68, null, 0.5, 0.8);
    A.box(0, 5.9, 0, 4.1, 0.3, 4.1, T, TILE.planks);
    for (const sx of [-1.45, 1.45]) for (const sz of [-1.45, 1.45]) A.box(sx, 6.2, sz, 0.32, 2.4, 0.32, W, TILE.stone);
    for (const s of [-1, 1]) { rail(A, -1.6, s * 1.75, 1.6, s * 1.75, 6.2, T); rail(A, s * 1.75, -1.6, s * 1.75, 1.6, 6.2, T); }
    A.box(0, 8.6, 0, 3.7, 0.25, 3.7, T, TILE.planks);
    for (let i = 0; i < 6; i++) A.cyl(0, 8.85 + i * 0.55, 0, 2.7 - i * 0.43, 2.25 - i * 0.43, 0.6, 4, i % 2 ? '#4a8a72' : '#569a80', TILE.roof);
    A.box(0, 12.1, 0, 0.1, 1.1, 0.1, '#3a3a3a'); A.box(0.25, 12.8, 0, 0.7, 0.3, 0.06, '#3a3a3a');
  });
  B.cyl(x, y + 8.0, z, 0.75, 0.35, 0.9, 8, '#c8962c');   // the bell
}
/** a tilled plot inside a fence */
function plot(S, x, z, w, d, ry) {
  const { A, B, D } = S;
  at([A, B, D], x, LOW, z, ry, () => {
    patch(A, 0, 0.03, 0, w, d, '#8a6238');
    for (let i = 0; i < 4; i++) { const px = -w / 2 + 0.6 + i * (w - 1.2) / 3; A.box(px, 0.06, 0, 0.5, 0.16, d - 0.6, '#6e4a2a'); for (let k = 0; k < 6; k++) B.blob(px, 0.34, -d / 2 + 0.6 + k * (d - 1.2) / 5, 0.22, 0.2, 0.22, '#7cac40', TILE.leaf, 0.3, i * 9 + k); }
    for (const s of [-1, 1]) { fence(A, -w / 2, s * d / 2, w / 2, s * d / 2, 0.1); fence(A, s * w / 2, -d / 2, s * w / 2, d / 2, 0.1); }
  });
}
export function buildBellIsle(V) {
  const { d, A, B, D, extra } = V, S = { d, A, B, D, extra }, all = [A, B, D], turn = turnOf(d), r = mulberry32(5519);
  for (const b of all) b.push(0, 0, 0, turn);
  isle(A, MID.cx, MID.cz, MID.rx, MID.rz, [[0.88, LOW], [0.99, 0.2, SAND], [1.08, -0.6, SAND]], { cap: SAND, seed: 17, n: 34, rag: 0.06 });
  isle(A, MID.cx, MID.cz - 0.5, MID.rx, MID.rz, [[0.76, LOW + 0.04]], { cap: ['#86a050', '#7a9448'], seed: 23, n: 30, rag: 0.09 });
  isle(B, MID.cx, MID.cz - 0.5, MID.rx, MID.rz, [[0.75, LOW + 0.07]], { cap: GRASS, seed: 23, n: 30, rag: 0.09 });
  const y = LOW + 0.09;
  path(A, y, [[0, 12], [0, 3], [0, -8], [0, -18]], 2.2, LANE);
  { const ring = []; for (let i = 0; i <= 16; i++) { const a = i / 16 * Math.PI * 2; ring.push([Math.sin(a) * 9.5, -8 + Math.cos(a) * 8]); } path(A, y + 0.01, ring, 1.8, LANE); }
  path(A, y + 0.02, [[-9.5, -8], [0, -8], [9.5, -8]], 1.8, LANE);
  // the garden round the well
  A.cyl(0, LOW, -8, 3.2, 3.1, 0.22, 10, '#a8a090', TILE.stone); patch(A, 0, LOW + 0.22, -8, 3.8, 3.8, '#6e8a40', Math.PI / 4); well(A, 0, LOW + 0.2, -8);
  for (let i = 0; i < 10; i++) { const a = i * 0.63; bush(S, Math.sin(a) * 2.3, LOW + 0.2, -8 + Math.cos(a) * 2.3, 0.6, i % 2 ? '#8ab448' : '#d8a0b0'); }
  const BLUE = ['#4a78a8', '#5a88b8', '#3e6894'], BROWN = ['#8a5a3a', '#7a4a30'];
  const homes = [[-7, 2, 0.5, BLUE, '#e8e0cc'], [7.5, 2.5, -0.5, BLUE, '#d8ccb0'], [-14, -5, 1.2, BLUE, '#e8e0cc'], [14, -4, -1.2, BLUE, '#c8b090'], [-12.5, -15, 0.8, BROWN, '#c8b494'], [-5, -17.5, 0.25, BLUE, '#f0ece0'],
    [5.5, -17.5, -0.3, BROWN, '#b89870'], [12.5, -14, -0.9, BLUE, '#e8e0cc'], [-4.5, -1.5, 0.3, BROWN, '#c8b494']];
  homes.forEach(([x, z, ry, roofs, wall], i) => { house(S, x, LOW, z, ry, { s: 1.3, wall, roofs, ridge: i % 3 === 1 ? 'z' : 'x', w: 3.2 + (i % 3) * 0.3, hole: i % 2 ? (i % 4 === 1 ? 1 : -1) : 0, chimney: i % 3 === 0 }); path(A, y + 0.03, [[x * 0.86, -8 + (z + 8) * 0.86], [x + Math.sin(ry) * 1.7, z + Math.cos(ry) * 1.7]], 1.0, LANE); });
  bellTower(S, 1, LOW, -25);
  plot(S, 14, 5, 6.5, 5, -0.45); plot(S, -16, 2.5, 5, 4.5, 0.5); plot(S, -17, -13, 4.5, 5, 0.9);
  for (const [x0, z0, x1, z1] of [[-10, 5, -5, 7], [3, -12.5, 8, -12], [-9, -12, -5, -13]]) { const n = 6; for (let i = 0; i <= n; i++) bush(S, x0 + (x1 - x0) * i / n, LOW, z0 + (z1 - z0) * i / n, 1.1, '#4f7a34'); }   // hedges
  for (let i = 0; i < 44; i++) {   // the belt of trees, open at the front for the quay
    const a = i / 44 * Math.PI * 2 + (r() - 0.5) * 0.1, f = Math.cos(a); if (f > 0.55) continue;
    const q = 0.66 + (i % 3) * 0.045, x = Math.sin(a) * MID.rx * q, z = MID.cz + f * MID.rz * q;
    if (Math.hypot(x - 1, z + 25) < 5.5) continue;
    tree(S, x, LOW, z, 1.0 + r() * 0.5, ['#4f8a3a', '#5a9440', '#6aa048'][i % 3]);
  }
  for (const [x, z, h, l] of [[-21, -2, 4.2, 0.2], [-20, -17, 3.8, 0.14], [21, -7, 4.4, -0.2], [19, -19, 3.6, -0.12], [-10, -25, 3.4, 0.1], [12, -24.5, 3.8, -0.15], [9, -3, 3.0, 0.1]]) palm(S, x, LOW, z, h, l);
  for (let i = 0; i < 60; i++) { const a = r() * 6.28, q = 0.3 + r() * 0.45; bush(S, Math.sin(a) * MID.rx * q, LOW, MID.cz + Math.cos(a) * MID.rz * q, 0.35 + r() * 0.35); }
  for (const [x, z, s] of [[22, 0, 1.3], [23.5, -3, 0.8], [-23, -9, 1.0], [13, -30, 1.2], [-16, -28, 0.9]]) rock(A, x, 0.3, z, s, '#a49c90', Math.round(x));
  for (const [x, z] of [[-3.5, 8.5], [4, 9], [-11, 9]]) { if (r() < 0.5) barrel(A, x, LOW, z, 0.8); else crateBox(A, x, LOW, z, r() * 3, 0.8); }
  for (const b of all) b.pop();
  { const [x, z] = toIsland(d, -8.5, 13); extra.tavern = { x, z, ry: turn }; }
  return S;
}
/** the tavern: a long timber house under blue slate, with a porch to the water */
function tavern(S, A, x, y, z, ry) {
  const D = S.D;
  house({ A, D }, x, y, z, ry, { w: 6, dp: 3.2, h: 2.2, wall: '#9a6a3c', roofs: ['#4a78a8', '#5a88b8', '#3e6894'], rise: 1.6, hole: 1, chimney: 1 });
  at([A], x, y, z, ry, () => { A.push(0, 1.95, 2.3, 0, 1, 1, 1, 0.2); A.box(0, 0, 0, 6.2, 0.09, 1.4, '#4a78a8', TILE.roof); A.pop(); for (const sx of [-2.9, -1, 1, 2.9]) A.box(sx, 0, 2.9, 0.13, 1.8, 0.13, '#6a4a30', TILE.bark); rail(A, -2.9, 2.9, -1, 2.9, 0, '#6a4a30'); rail(A, 1, 2.9, 2.9, 2.9, 0, '#6a4a30'); });
  S.smoke = [x + 1.7 * Math.cos(ry) - 0.5 * Math.sin(ry), y + 4.3, z - 1.7 * Math.sin(ry) - 0.5 * Math.cos(ry)];
}
export function bellPlaces(V) {
  const { A, D } = V, S = { A, D };
  return { S, look: { flatShed: true, boardX: 3.6, spots: { tavern: [-9, 14, 0.12], market: [9, 13, -0.12], wright: [16.5, 10.5, -0.42] } }, tavern: (a, b, x, y, z, ry) => tavern(S, a || A, x, y, z, ry) };
}
