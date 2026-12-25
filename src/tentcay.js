// The tent camp (owner, 2026-12-25, from their picture): a bare sand island rising to a dune at the back, a mud-brick windmill with canvas
// sails held by guy ropes, open tents and flat-roofed mud houses round a well with rugs before them, dry grass and grey rock. It takes over
// The Sai (handlaid.js). Positions are in the pier's frame (handkit.js). The dark mood: torn canvas and torn sails that do not turn.
import { Builder } from './builder.js';
import { TILE } from './textures.js';
import { mulberry32 } from './util.js';
import { barrel, crateBox } from './worldprops.js';
import { turnOf, toIsland, at, windowAt } from './handkit.js';
import { lite, isle, patch, well, rock } from './handland.js';

const SAND = [lite('#f2d894'), lite('#e8ce88'), lite('#f8e0a0')], CANVAS = [lite('#f4e8c8'), lite('#e4d4ac')], TAN = [lite('#e0a070', 1.25), lite('#d08a58', 1.25)], MUD = lite('#d09c68', 1.25), WOOD = '#7a5030';
const FLAT = [lite('#f2d894', 1.8), lite('#e8ce88', 1.8), lite('#f8e0a0', 1.8)];   // the level ground takes more shade than the dune
const LOW = 0.9, MAIN = { cx: 0, cz: -8, rx: 22, rz: 20 }, MILL = { x: -5, z: -21, y: 3.6 };
export function shapeTentCay(d) {
  Object.assign(d, { H: LOW, r: 28, lobes: [0, 0, 0, 0, 0, 0], ring: [0.35, 0.7], spread: 0.6, land: [{ ...MAIN, h: LOW, edge: 0.86, sink: 0.6 }] });
  d.paving = { sand: '#e6cc90', wet: '#94825c', grass: ['#c8b878', '#b4a468'] };
  d.turf = () => false;
}
/** a rope from a to b */
function rope(A, a, b, col = '#8a7450') {
  const dx = b[0] - a[0], dy = b[1] - a[1], dz = b[2] - a[2], h = Math.hypot(dx, dz), L = Math.hypot(h, dy);
  A.push(a[0], a[1], a[2], Math.atan2(dx, dz), 1, 1, 1, Math.atan2(h, dy)); A.box(0, 0, 0, 0.07, L, 0.07, col, TILE.rope); A.pop();
}
/** an open tent: four poles, a canvas roof rising to a middle, cloth down the back. In the dark mood the roof is in rags */
function tent(S, x, y, z, ry, w, dp, cloth, peak = 0.9, size = 1.4) {
  const { A, B, D } = S, hw = w / 2, hd = dp / 2;
  for (const b of [A, B, D]) b.push(x, y, z, ry, size, size, size);
  at([A, B, D], 0, 0, 0, 0, () => {
    for (const sx of [-hw, hw]) for (const sz of [-hd, hd]) A.box(sx, -0.2, sz, 0.14, 2.1, 0.14, WOOD, TILE.bark);
    const c = [[-hw - 0.2, 1.8, -hd - 0.2], [hw + 0.2, 1.8, -hd - 0.2], [hw + 0.2, 1.65, hd + 0.3], [-hw - 0.2, 1.65, hd + 0.3]], top = [0, 1.85 + peak, 0];
    for (const b of [B, D]) { b.orient([0, 0, 0]); b.doubleSided = true; }
    for (let i = 0; i < 4; i++) {
      B.tri(c[i], c[(i + 1) % 4], top, cloth[i % cloth.length], TILE.sail);
      if (i % 2) D.tri(c[i], c[(i + 1) % 4], top, '#9a8e76', TILE.sail); else D.tri(c[i], [(c[i][0] + c[(i + 1) % 4][0]) / 2, 1.5, (c[i][2] + c[(i + 1) % 4][2]) / 2], top, '#8a7e68', TILE.sail);
    }
    for (const b of [B, D]) { b.doubleSided = false; b.orient(null); }
    for (let i = 0; i < 4; i++) { const a = c[i], b = c[(i + 1) % 4]; A.push((a[0] + b[0]) / 2, a[1] - 0.22, (a[2] + b[2]) / 2, Math.atan2(b[0] - a[0], b[2] - a[2])); A.box(0, 0, 0, 0.06, 0.24, Math.hypot(b[0] - a[0], b[2] - a[2]), cloth[1] || cloth[0], TILE.sail); A.pop(); }
    A.box(0, 0.1, -hd, w, 1.5, 0.06, cloth[0], TILE.sail);
    A.box(-hw * 0.4, 0, -hd * 0.3, 0.9, 0.45, 0.6, WOOD, TILE.planks);
  });
  for (const b of [A, B, D]) b.pop();
}
/** a flat-roofed mud house with a parapet */
function mudHouse(S, x, y, z, ry, w = 2.8) {
  const { A, D } = S;
  for (const b of [A, D]) b.push(x, y, z, ry, 1.35, 1.35, 1.35);
  at([A, D], 0, 0, 0, 0, () => {
    A.box(0, -0.3, 0, w, 2.0, 2.4, MUD, TILE.sand);
    for (const [px, pz, pw, pd] of [[0, 1.2, w, 0.2], [0, -1.2, w, 0.2], [w / 2, 0, 0.2, 2.4], [-w / 2, 0, 0.2, 2.4]]) A.box(px, 1.7, pz, pw + 0.05, 0.35, pd + 0.05, '#d8a878', TILE.sand);
    A.box(0, 0, 1.22, 0.75, 1.25, 0.07, '#5a3a24', TILE.planks); windowAt(A, null, w * 0.3, 0.7, 1.22, null, 0.36, 0.4);
    A.push(0, 1.5, 1.6, 0, 1, 1, 1, 0.28); A.box(0, 0, 0, w * 0.75, 0.07, 0.9, TAN[0], TILE.sail); A.pop();
    D.box(w * 0.2, 1.4, 1.26, 0.5, 0.5, 0.03, '#1a120c');
  });
  for (const b of [A, D]) b.pop();
}
const rug = (A, x, y, z, ry) => { patch(A, x, y + 0.02, z, 2.2, 1.4, '#b0483a', ry); patch(A, x, y + 0.05, z, 1.6, 0.9, '#d8a060', ry); patch(A, x, y + 0.08, z, 0.7, 0.45, '#7a2e30', ry); };
/** the windmill's tower, and her four canvas sails built apart so that they turn (world.js extra.vanes) */
function windmill(S, x, y, z) {
  const { A, D, extra } = S;
  for (const b of [A, D]) b.push(x, y, z, 0, 1.3, 1.3, 1.3);
  at([A, D], 0, 0, 0, 0, () => {
    A.box(0, -0.4, 0, 3.4, 0.9, 3.4, '#a88058', TILE.sand); A.cyl(0, 0.4, 0, 2.25, 1.7, 6.2, 4, MUD, TILE.sand);
    A.box(0, 6.5, 0, 3.2, 0.25, 3.2, WOOD, TILE.planks);
    for (const sx of [-1.1, 1.1]) for (const sz of [-1.1, 1.1]) A.box(sx, 6.7, sz, 0.2, 1.3, 0.2, WOOD, TILE.bark);
    A.box(0, 6.75, 0, 1.9, 1.2, 1.9, '#3a2a1c'); A.box(0, 8.0, 0, 3.0, 0.22, 3.0, WOOD, TILE.planks);
    A.box(0, 0.5, 1.6, 0.9, 1.6, 0.12, '#5a3a24', TILE.planks); windowAt(A, null, 0, 3.6, 1.42, null, 0.42, 0.55);
  });
  for (const b of [A, D]) b.pop();
  for (const [gx, gz] of [[-6, 2], [6, 1.5], [-3.5, -4]]) { rope(A, [x + gx, y - 0.6, z + gz], [x, y + 7.5, z]); A.box(x + gx, y - 1.2, z + gz, 0.2, 1.0, 0.2, WOOD, TILE.bark); }
  const vanes = (cloth, torn) => {
    const b = new Builder(); b.doubleSided = true;
    for (let k = 0; k < 4; k++) {
      b.push(0, 0, 0, 0, 1, 1, 1, 0, k * Math.PI / 2 + Math.PI / 4);
      b.box(0, 0, 0, 0.18, 4.6, 0.14, WOOD, TILE.bark);
      if (!torn || k % 2 === 0) { b.tri([0.05, 0.8, 0.06], [torn ? 1.1 : 2.3, torn ? 3.4 : 4.3, 0.06], [0.05, 4.5, 0.06], cloth[k % 2], TILE.sail); b.tri([0.05, 1.8, 0.07], [0.95, 3.0, 0.07], [0.05, 3.1, 0.07], cloth[2], TILE.sail); }
      b.pop();
    }
    b.cyl(0, -0.3, 0, 0.35, 0.35, 0.6, 6, '#4a3020', TILE.bark);
    return b;
  };
  return { vanes, at: [x, y + 9, z + 2.75] };
}
export function buildTentCay(V) {
  const { d, A, B, D, extra } = V, S = { d, A, B, D, extra }, all = [A, B, D], turn = turnOf(d), r = mulberry32(6607);
  for (const b of all) b.push(0, 0, 0, turn);
  isle(A, MAIN.cx, MAIN.cz, MAIN.rx, MAIN.rz, [[0.86, LOW], [0.99, 0.2, SAND], [1.08, -0.6, SAND]], { cap: FLAT, seed: 41, n: 30, rag: 0.07 });
  isle(A, -3, -18, 14, 9, [[0.28, MILL.y], [0.58, 2.8, SAND], [0.85, 1.6, SAND], [1.1, LOW - 0.15, SAND]], { cap: SAND, seed: 43, n: 18, rag: 0.1 });
  isle(A, 13, -15, 6, 6, [[0.25, 2.1], [0.7, 1.6, SAND], [1.1, LOW - 0.1, SAND]], { cap: SAND, seed: 47, n: 12, rag: 0.1 });
  isle(A, -15, -6, 5, 7, [[0.25, 1.9], [0.7, 1.45, SAND], [1.1, LOW - 0.1, SAND]], { cap: SAND, seed: 53, n: 12, rag: 0.1 });
  const mill = windmill(S, MILL.x, MILL.y, MILL.z);
  tent(S, -9, LOW, 4, 0.5, 3.6, 3.0, CANVAS, 1.1); tent(S, -7.5, LOW, -7, 0.35, 3.0, 2.4, CANVAS); tent(S, -1.5, LOW, -11, 0.1, 2.8, 2.2, TAN);
  tent(S, 8, LOW, -10, -0.35, 3.0, 2.4, TAN, 0.7); tent(S, -13.5, LOW, -1, 0.9, 2.6, 2.2, TAN, 0.7);
  mudHouse(S, 12, LOW, -4, -0.7, 3.2); mudHouse(S, 11, LOW, 3, -0.45, 2.6); mudHouse(S, 3.5, LOW, -13, -0.15, 2.4);
  well(A, 0, LOW, -2);
  A.cyl(0, LOW - 0.05, -2, 1.3, 1.25, 0.14, 10, '#b09a74', TILE.stone);
  for (const [x, z, ry] of [[-6.5, -4.5, 0.4], [-1, -8.5, 0.05], [7, -7, -0.4], [9, 0.5, -0.5], [-10, 1, 0.6]]) rug(A, x, LOW + 0.02, z, ry);
  for (const [x, z] of [[-4, 1], [-3.2, 1.8], [-11, 6.5], [6, -1], [14, 0], [-5.5, -9], [2, 6], [-12.5, 3]]) { if (r() < 0.6) barrel(A, x, LOW, z, 0.6 + r() * 0.3); else crateBox(A, x, LOW, z, r() * 3, 0.7); }
  for (let i = 0; i < 34; i++) {   // tufts of dry grass
    const a = r() * 6.28, q = 0.45 + r() * 0.38, x = Math.sin(a) * MAIN.rx * q, z = MAIN.cz + Math.cos(a) * MAIN.rz * q;
    if (z > 6) continue;
    for (let k = 0; k < 5; k++) { A.push(x, LOW - 0.05, z, k * 1.3, 1, 1, 1, 0, 0.35); A.box(0, 0, 0, 0.06, 0.55 + r() * 0.2, 0.06, k % 2 ? '#a8a058' : '#8a8a48'); A.pop(); }
  }
  for (const [x, z, s] of [[-20, -12, 1.6], [-19, -10, 0.9], [18, -13, 1.3], [19.5, -11, 0.8], [8, -26, 1.2], [20, -2, 0.7]]) rock(A, x, 0.6, z, s, '#8a8688', Math.round(x + z));
  for (const b of all) b.pop();
  // the sails on their hub, island-local
  const hub = () => { A.push(0, 0, 0, turn); A.push(...mill.at, 0, 1.35, 1.35, 1.35); const m = A.m.clone(); A.pop(); A.pop(); return m; };
  extra.vanes = [
    { b: mill.vanes([lite('#f4e8c8', 2), lite('#e8c8a0', 2), lite('#c89c74', 2)], false), m: hub(), turn: true, when: (isl) => !isl.isDark },
    { b: mill.vanes(['#8a8070', '#9a8e76', '#6a6258'], true), m: hub(), when: (isl) => !!isl.isDark },
  ];
  { const [x, z] = toIsland(d, -9, 13); extra.tavern = { x, z, ry: turn }; }
  return S;
}
/** the tavern: a wide pale tent on a deck, with a lantern pole */
function tavern(S, A, x, y, z, ry) {
  const { D } = S, B = S.B;
  tent({ A, B, D }, x, y, z, ry, 5, 3.4, CANVAS, 1.5, 1);
  at([A], x, y, z, ry, () => { A.box(0, 0, 0.2, 2.6, 0.75, 0.7, WOOD, TILE.planks); barrel(A, -3, 0, 1.4, 0.8); A.box(3, 0, 1.8, 0.14, 2.6, 0.14, WOOD, TILE.bark); A.box(3, 2.3, 1.8, 0.34, 0.4, 0.34, '#d8c890'); });
  S.smoke = [x, y + 3.6, z];
}
export function tentPlaces(V) {
  const { A, B, D } = V, S = { A, B, D };
  return { S, look: { flatShed: true, boardX: 3.6, spots: { tavern: [-9.5, 13.5, 0.2], market: [9, 13, -0.12], wright: [16.5, 9.5, -0.45] } }, tavern: (a, b, x, y, z, ry) => tavern({ ...S, B: b || B }, a || A, x, y, z, ry) };
}
