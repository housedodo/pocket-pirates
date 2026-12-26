// Shipwreck Cove (owner, 2026-12-25, from their picture, their name): a great old ship sitting upright on a sand cay, her torn red and yellow
// sails still up, shacks built on to her and ladders up her side, the tavern under patchwork awnings, palms, and pink and green coral rock
// round the shore. It takes over Harbour Anvil (handlaid.js, isle_names.js). Positions are in the pier's frame (handkit.js). How she came to
// lie there is not told. The dark mood: holes in her planking, the sails in strips, no flags.
import { TILE } from './textures.js';
import { mulberry32 } from './util.js';
import { barrel, crateBox } from './worldprops.js';
import { turnOf, toIsland, at, windowAt, rail } from './handkit.js';
import { lite, isle, palm, bush, house } from './handland.js';

const SAND = [lite('#f0dc9e'), lite('#e8d090'), lite('#f6e4ac')], HULL = [lite('#8a5832', 1.35), lite('#764a2c', 1.35), lite('#9c6a3e', 1.35)], DECK = lite('#a87848', 1.3), TRIM = lite('#d0a264', 1.3), DARK = '#56361f';
const PINK = ['#e8808c', '#d86c80'], TEAL = ['#5cb0aa', '#4a9a96'], PATCH = ['#d8584a', '#e8b848', '#4aa0a8', '#e8884a', '#8aa860'];
const LOW = 0.9, MAIN = { cx: 0, cz: -6, rx: 21, rz: 17 };
export function shapeShipCove(d) {
  Object.assign(d, { H: LOW, r: 24, lobes: [0, 0, 0, 0, 0, 0], ring: [0.5, 0.66], spread: 0.6, land: [{ ...MAIN, h: LOW, edge: 0.86, sink: 0.6 }] });
  d.paving = { sand: '#e6cc90', wet: '#94825c', grass: ['#80ac4a', '#70983e'] };
  d.turf = () => false;
}
// her lines, from the bow (left) to the stern: [x, half beam, keel y, deck y]
const LINES = [[-13.5, 0.15, 3.4, 5.4], [-11, 1.7, 1.4, 4.7], [-7, 3.0, 0.5, 4.0], [-1, 3.5, 0.3, 3.6], [5, 3.4, 0.4, 3.8], [8.5, 3.1, 0.8, 4.4], [12.5, 2.4, 1.8, 5.0]];
/** the hull: three strakes a side, a deck, bulwarks and a flat stern */
function hull(S, z) {
  const { A, D } = S;
  const sec = ([x, b, k, t]) => [[x, k, 0.35], [x, k + (t - k) * 0.3, b * 0.86], [x, k + (t - k) * 0.68, b * 1.04], [x, t, b * 0.94], [x, t + 0.8, b * 0.94]];
  for (let i = 0; i + 1 < LINES.length; i++) {
    const a = sec(LINES[i]), b = sec(LINES[i + 1]), mx = (LINES[i][0] + LINES[i + 1][0]) / 2;
    A.orient([mx, 3, z]);
    for (const s of [-1, 1]) for (let k = 0; k < 4; k++) A.quad([a[k][0], a[k][1], z + s * a[k][2]], [b[k][0], b[k][1], z + s * b[k][2]], [b[k + 1][0], b[k + 1][1], z + s * b[k + 1][2]], [a[k + 1][0], a[k + 1][1], z + s * a[k + 1][2]], k === 3 ? HULL[2] : HULL[(k + i) % 2], TILE.planks);
    A.orient([mx, 0, z]); A.quad([a[3][0], a[3][1], z - a[3][2]], [b[3][0], b[3][1], z - b[3][2]], [b[3][0], b[3][1], z + b[3][2]], [a[3][0], a[3][1], z + a[3][2]], DECK, TILE.planks);
    A.orient(null);
    for (const s of [-1, 1]) for (const [k, col] of [[2, DARK], [4, TRIM]]) {   // the wales along her side and the rail on top
      const p = a[k], q = b[k], dx = q[0] - p[0], dy = q[1] - p[1], dz = s * (q[2] - p[2]), L = Math.hypot(dx, dz);
      A.push((p[0] + q[0]) / 2, (p[1] + q[1]) / 2 - 0.1, z + s * (p[2] + q[2]) / 2 + s * 0.04, Math.atan2(dx, dz), 1, 1, 1, -Math.atan2(dy, L)); A.box(0, 0, 0, 0.22, 0.24, L + 0.1, col, TILE.planks); A.pop();
    }
    if (i >= 1 && i <= 4) { const p = a[2], q = b[2]; for (const t of [0.3, 0.75]) { const px = p[0] + (q[0] - p[0]) * t, py = p[1] + (q[1] - p[1]) * t - 0.9, pz = z + p[2] + (q[2] - p[2]) * t; A.box(px, py, pz - 0.05, 0.66, 0.6, 0.14, TRIM, TILE.planks); A.box(px, py + 0.08, pz + 0.04, 0.46, 0.44, 0.04, '#1a120c'); } }   // the gun ports
  }
  { const [x, b, k, t] = LINES[LINES.length - 1]; A.orient([x - 2, 3, z]); A.quad([x, k, z - 0.4], [x, k, z + 0.4], [x, t + 0.8, z + b * 0.94], [x, t + 0.8, z - b * 0.94], HULL[0], TILE.planks); A.orient(null); }
  // holes in her side, in the dark mood
  for (const [hx, hy, w, h] of [[-6, 1.4, 1.6, 1.2], [1.5, 1.6, 2.2, 1.4], [7, 2.2, 1.2, 1.1]]) D.box(hx, hy, z + 3.55, w, h, 0.06, '#100a08');
}
/** a mast with its yards and torn sails */
function mast(S, x, y, z, h, yards) {
  const { A, B, D } = S;
  A.cyl(x, y - 1, z, 0.34, 0.16, h + 1, 6, '#5a3a22', TILE.bark, true);
  yards.forEach(([yy, w, drop, col], n) => {
    A.box(x, y + yy, z + 0.1, w, 0.2, 0.2, DARK, TILE.bark);
    B.doubleSided = true; D.doubleSided = true;
    for (let i = 0; i < 6; i++) {
      const x0 = x - w / 2 + 0.2 + i * (w - 0.4) / 6, x1 = x0 + (w - 0.4) / 6, len = drop * (0.7 + ((i * 3 + n) % 4) * 0.1);
      B.quad([x0, y + yy - len, z + 0.45], [x1, y + yy - len * 0.86, z + 0.45], [x1, y + yy, z + 0.22], [x0, y + yy, z + 0.22], lite(i % 3 === 1 ? '#d8503a' : col), TILE.sail);
      if (i % 2) D.quad([x0, y + yy - len * 0.8, z + 0.4], [x0 + 0.25, y + yy - len * 0.7, z + 0.4], [x0 + 0.35, y + yy, z + 0.22], [x0, y + yy, z + 0.22], '#8a8070', TILE.sail);
    }
    B.doubleSided = false; D.doubleSided = false;
  });
}
/** a rope from a to b, with little flags along it in the bright mood */
function line(S, a, b, flags) {
  const { A, B } = S, dx = b[0] - a[0], dy = b[1] - a[1], dz = b[2] - a[2], h = Math.hypot(dx, dz), L = Math.hypot(h, dy);
  A.push(a[0], a[1], a[2], Math.atan2(dx, dz), 1, 1, 1, Math.atan2(h, dy)); A.box(0, 0, 0, 0.06, L, 0.06, '#b89a68', TILE.rope); A.pop();
  if (flags) for (let i = 1; i < flags; i++) { const t = i / flags; B.push(a[0] + dx * t, a[1] + dy * t, a[2] + dz * t, Math.atan2(dx, dz)); B.box(0, -0.5, 0, 0.05, 0.48, 0.4, PATCH[i % PATCH.length], TILE.sail); B.pop(); }
}
function ladder(A, x, y0, z0, y1, z1, w = 0.8) {
  const n = Math.max(4, Math.round((y1 - y0) / 0.4));
  for (let i = 0; i <= n; i++) { const t = i / n; A.box(x, y0 + (y1 - y0) * t, z0 + (z1 - z0) * t, w, 0.09, 0.14, TRIM, TILE.planks); }
  for (const s of [-1, 1]) { const L = Math.hypot(y1 - y0, z1 - z0); A.push(x + s * w / 2, y0, z0, 0, 1, 1, 1, Math.atan2(z1 - z0, y1 - y0)); A.box(0, 0, 0, 0.1, L + 0.3, 0.1, DARK, TILE.bark); A.pop(); }
}
/** a clump of coral: a boulder with branches standing on it */
function coral(A, x, z, s, cols, seed, branches) {
  A.blob(x, 0.35 * s, z, s, s * 0.8, s, cols[seed % 2], TILE.white, 0.3, seed);
  if (branches) for (let i = 0; i < 7; i++) { A.push(x, s * 0.9, z, i * 0.9 + seed, 1, 1, 1, 0, 0.25 + (i % 3) * 0.2); A.box(0, 0, 0, 0.17, 0.8 + (i % 3) * 0.3, 0.17, cols[i % 2]); A.box(0.18, 0.5, 0, 0.12, 0.5, 0.12, cols[0]); A.pop(); }
}
export function buildShipCove(V) {
  const { d, A, B, D, extra } = V, S = { d, A, B, D, extra }, all = [A, B, D], turn = turnOf(d), r = mulberry32(8837), Z = -7;
  for (const b of all) b.push(0, 0, 0, turn);
  isle(A, MAIN.cx, MAIN.cz, MAIN.rx, MAIN.rz, [[0.87, LOW], [0.99, 0.2, SAND], [1.08, -0.6, SAND]], { cap: SAND, seed: 91, n: 26, rag: 0.09 });
  const K = 1.14;   // she is the island's size
  for (const b of all) b.push(0, LOW * (1 - K), Z * (1 - K), 0, K, K, K);
  hull(S, Z);
  A.push(-12.8, 4.9, Z, 0, 1, 1, 1, 0, 1.25); A.cyl(0, 0, 0, 0.28, 0.12, 6.5, 6, '#5a3a22', TILE.bark); A.pop();   // the bowsprit
  // the stern castle: two storeys with windows, lanterns, and a patched awning
  A.box(10, 4.6, Z, 5, 2.2, 5.2, HULL[2], TILE.planks); A.box(11, 6.8, Z, 3.2, 1.6, 4.4, HULL[1], TILE.planks);
  A.box(10, 6.75, Z, 5.4, 0.2, 5.6, TRIM, TILE.planks); A.box(11, 8.35, Z, 3.6, 0.2, 4.8, TRIM, TILE.planks);
  for (const x of [8.4, 10, 11.6]) windowAt(A, null, x, 5.3, Z + 2.62, null, 0.7, 0.8);
  for (const x of [10.2, 11.8]) windowAt(A, null, x, 7.2, Z + 2.22, null, 0.6, 0.65);
  rail(A, 9.4, Z + 2.4, 12.6, Z + 2.4, 8.55, DARK); rail(A, 7.5, Z + 2.7, 9.4, Z + 2.7, 6.95, DARK);
  for (let i = 0; i < 5; i++) A.box(7.9 + i * 0.95, 8.6 + 0.0, Z - 0.6, 0.95, 0.12, 2.4, PATCH[i]);
  A.box(13, 8.55, Z, 0.18, 1.3, 0.18, DARK); A.box(13, 9.85, Z, 0.45, 0.55, 0.45, '#d8c890');
  mast(S, -5, 4.0, Z, 9, [[6.8, 4.6, 2.6, '#e8b848']]);
  mast(S, 2, 3.6, Z, 15, [[8.2, 8.0, 3.8, '#e8b848'], [13.0, 4.4, 2.2, '#e8b848']]);
  A.cyl(2, 14.6, Z, 0.8, 1.15, 0.9, 8, TRIM, TILE.planks); A.box(2, 15.6, Z, 0.7, 0.8, 0.7, '#d8c890'); A.cyl(2, 16.4, Z, 0.75, 0.05, 0.6, 6, DARK, TILE.roof);   // the crow's nest and its lamp
  mast(S, 7.5, 4.3, Z, 8, []);
  line(S, [-18.6, 7.0, Z], [-5, 12.6, Z], 8); line(S, [-5, 12.6, Z], [2, 18, Z], 8); line(S, [2, 16.5, Z], [11, 9, Z], 9); line(S, [2, 14, Z + 0.2], [-3, 4.6, Z + 3], 0); line(S, [2, 14, Z + 0.2], [6, 4.8, Z + 3], 0);
  ladder(A, -2.5, LOW, Z + 5.6, 4.3, Z + 3.4, 1.0); ladder(A, 6, LOW, Z + 5.4, 4.6, Z + 3.3); ladder(A, -9, LOW, Z + 4.4, 4.6, Z + 2.6);
  // a shack on stilts against her side
  for (const sx of [8.2, 10.6]) for (const sz of [2.9, 4.7]) A.box(sx, LOW - 0.3, Z + sz, 0.2, 2.2, 0.2, DARK, TILE.bark);
  A.box(9.4, 2.7, Z + 3.8, 3.2, 0.2, 2.4, DECK, TILE.planks);
  house(S, 9.4, 2.9, Z + 3.8, 0, { w: 2.2, dp: 1.7, h: 1.5, wall: '#5a9ab0', roofs: PATCH, hole: 1, rise: 0.8, ridge: 'z' });
  ladder(A, 7.4, LOW, Z + 6.6, 2.8, Z + 5, 0.7);
  for (const b of all) b.pop();
  // palms, coral, greenery
  for (const [x, z, h, l] of [[-17, -2, 4.4, 0.2], [-14, -14, 4.0, 0.12], [15, -13, 4.6, -0.18], [17.5, -3, 3.8, -0.2], [-8, -18, 3.6, 0.1], [6, -19, 4.2, -0.1], [-11.5, 3, 3.2, 0.16], [15.5, 3, 3.0, -0.14]]) palm(S, x, LOW, z, h, l);
  for (let i = 0; i < 17; i++) {
    const a = Math.PI * 0.34 + i / 16 * Math.PI * 1.32, x = Math.sin(a) * MAIN.rx * 0.95, z = MAIN.cz + Math.cos(a) * MAIN.rz * 0.95;
    coral(A, x, z, 1.1 + r() * 1.1, i % 3 === 1 ? TEAL : PINK, i, i % 3 === 0);
    coral(A, x * 1.08 + r() - 0.5, MAIN.cz + (z - MAIN.cz) * 1.08, 0.5 + r() * 0.6, i % 3 === 1 ? PINK : TEAL, i + 40, false);
  }
  for (let i = 0; i < 34; i++) { const a = r() * 6.28, q = 0.45 + r() * 0.38; bush(S, Math.sin(a) * MAIN.rx * q, LOW, MAIN.cz + Math.cos(a) * MAIN.rz * q, 0.4 + r() * 0.5); }
  for (const [x, z] of [[-4, 3], [-3, 3.6], [4, 2], [12, 2], [-13, -1], [5, 8]]) { if (r() < 0.6) barrel(A, x, LOW, z, 0.8); else crateBox(A, x, LOW, z, r() * 3, 0.8); }
  for (const b of all) b.pop();
  { const [x, z] = toIsland(d, -9.5, 13); extra.tavern = { x, z, ry: turn }; }
  return S;
}
/** the tavern: two storeys of boards, a patchwork roof and awnings */
function tavern(S, A, x, y, z, ry) {
  const D = S.D;
  at([A, D], x, y, z, ry, () => {
    A.box(0, 0, -0.3, 4.6, 2.1, 2.8, '#c8b890', TILE.planks); A.box(0, 2.1, -0.5, 3.6, 1.6, 2.4, '#c8b890', TILE.planks);
    for (let i = 0; i < 6; i++) { A.push(-2.15 + i * 0.86, 2.1, 1.5, 0, 1, 1, 1, 0.34); A.box(0, 0, 0, 0.84, 0.09, 1.4, PATCH[i % PATCH.length]); A.pop(); }
    for (let i = 0; i < 6; i++) for (const s of [-1, 1]) { A.push(-1.9 + i * 0.76, 4.3, -0.5, 0, 1, 1, 1, s * 0.52); A.box(0, -0.06, s * 0.75, 0.74, 0.12, 1.55, PATCH[(i + (s > 0 ? 0 : 2)) % PATCH.length]); A.pop(); }
    A.tri([-1.8, 3.7, 0.7], [1.8, 3.7, 0.7], [0, 4.35, 0.7], '#c8b890', TILE.planks);
    for (const sx of [-1, 1]) windowAt(A, null, sx, 2.6, 0.72, null, 0.55, 0.65);
    A.box(-0.5, 0, 1.12, 0.85, 1.55, 0.07, DARK, TILE.planks); windowAt(A, null, 1.2, 0.7, 1.12, null, 0.65, 0.65);
    for (const sx of [-2.2, -0.8, 0.8, 2.2]) A.box(sx, 0, 2.1, 0.13, 1.85, 0.13, '#6a4a30', TILE.bark);
    rail(A, -2.2, 2.1, -0.8, 2.1, 0, '#6a4a30'); rail(A, 0.8, 2.1, 2.2, 2.1, 0, '#6a4a30'); barrel(A, -2.9, 0, 0.6, 0.8);
    D.box(1.2, 0.7, 1.18, 0.67, 0.67, 0.02, '#100c0a'); D.box(0.9, 4.1, 0.1, 1.2, 0.1, 0.8, '#120c08');
  });
  S.smoke = [x - 1.4 * Math.sin(ry), y + 4.8, z - 1.4 * Math.cos(ry)];
}
export function shipPlaces(V) {
  const { A, D } = V, S = { A, D };
  return { S, look: { flatShed: true, boardX: 3.6, spots: { tavern: [-9.5, 13.5, 0.2], market: [9, 13, -0.12], wright: [16.5, 9.5, -0.45] } }, tavern: (a, b, x, y, z, ry) => tavern(S, a || A, x, y, z, ry) };
}
