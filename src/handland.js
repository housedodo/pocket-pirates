// The ground of the hand-laid harbours that have their own coastline (owner's pictures, 2026-12-25): the coast is a few ellipses in the pier's
// frame (d.land), so an island can be a cliff, three cays with water between them, or a rock with a stack beside it. world.js asks
// landShore and landHeight; what is seen is built with `isle` (rings of flat facets) and the small props below. Positions are in the
// pier's frame (handkit.js). A: always there. B: the bright mood only. D: the dark mood only.
import * as THREE from 'three';
import { TILE } from './textures.js';
import { mulberry32 } from './util.js';
import { toPier, at, roof, windowAt, rail } from './handkit.js';

/** pale colours are painted over-bright: the light and the baked shade take some back */
export const lite = (c, k = 1.4) => new THREE.Color(c).multiplyScalar(k);
/** how far out the coast is at island angle th: the furthest of the ellipses the ray from the middle crosses */
export function landShore(d, th) {
  const [u, v] = toPier(d, Math.cos(th), Math.sin(th));
  let best = 4;
  for (const { cx, cz, rx, rz, hole } of d.land) {
    if (hole) continue;
    const a = u * u / (rx * rx) + v * v / (rz * rz), b = -2 * (u * cx / (rx * rx) + v * cz / (rz * rz)), c = cx * cx / (rx * rx) + cz * cz / (rz * rz) - 1, q = b * b - 4 * a * c;
    if (q >= 0) best = Math.max(best, (-b + Math.sqrt(q)) / (2 * a));
  }
  return best;
}
/** level over each ellipse (to `edge` of the way out), then down under the sea; between them is water */
export function landHeight(d, lx, lz) {
  const [px, pz] = toPier(d, lx, lz);
  let h = -1.6;
  for (const { cx, cz, rx, rz, hole } of d.land) if (hole && Math.hypot((px - cx) / rx, (pz - cz) / rz) < 1) return h;   // a pool inside the land
  for (const { cx, cz, rx, rz, h: top, edge = 0.82, sink = 0.15, hole } of d.land) {
    if (hole) continue;
    const q = Math.hypot((px - cx) / rx, (pz - cz) / rz), y = top - sink;
    h = Math.max(h, q < edge ? y : y - (q - edge) / (1 - edge) * (top + 1.2));
  }
  return h;
}

/** a piece of land: rings [q, y, colours?] from the flat top outwards and down (q: share of rx and rz), each face flat, the outline ragged */
export function isle(A, cx, cz, rx, rz, rings, { cap, seed = 1, n = 18, rag = 0.1, tile = TILE.white, capTile = tile } = {}) {
  const r = mulberry32(seed * 911 + 7);
  const jag = Array.from({ length: n }, () => 1 + (r() - 0.5) * 2 * rag);
  const P = rings.map(([q, y], k) => jag.map((j, i) => {
    const a = i / n * Math.PI * 2, w = k ? 1 + (r() - 0.5) * rag : 1;
    return [cx + Math.sin(a) * rx * q * j * w, y + (k && k < rings.length - 1 ? (r() - 0.5) * 0.5 : 0), cz + Math.cos(a) * rz * q * j * w];
  }));
  A.orient([cx, rings[rings.length - 1][1] - 4, cz]);
  for (let i = 0; i < n; i++) A.tri([cx, rings[0][1], cz], P[0][i], P[0][(i + 1) % n], cap[i % cap.length], capTile);
  for (let k = 1; k < rings.length; k++) for (let i = 0; i < n; i++) {
    const cols = rings[k][2] || cap, j = (i + 1) % n;
    A.tri(P[k - 1][i], P[k][i], P[k][j], cols[(i + k) % cols.length], tile);
    A.tri(P[k - 1][i], P[k][j], P[k - 1][j], cols[(i + k + 1) % cols.length], tile);
  }
  A.orient(null);
}
/** a flat patch lying on the ground: sand path, tilled soil, rug */
export const patch = (A, x, y, z, w, d, col, ry = 0, tile = TILE.white) => { A.push(x, y, z, ry); A.box(0, 0, 0, w, 0.06, d, col, tile); A.pop(); };
/** a path of overlapping patches through the points */
export function path(A, y, pts, w, col) {
  for (let i = 1; i < pts.length; i++) {
    const [x0, z0] = pts[i - 1], [x1, z1] = pts[i], L = Math.hypot(x1 - x0, z1 - z0);
    patch(A, (x0 + x1) / 2, y + (i % 3) * 0.008, (z0 + z1) / 2, w, L + w * 0.7, col, Math.atan2(x1 - x0, z1 - z0));
  }
}
const WOOD = '#8a5c34', DARKWOOD = '#5a3a22';
/** a leaning palm; in the dark mood the fronds hang brown */
export function palm(S, x, y, z, h = 4, lean = 0.12) {
  const { A, B, D } = S, tx = x - lean * h * 0.8;
  A.push(x, y - 0.2, z, 0, 1, 1, 1, 0, lean); A.cyl(0, 0, 0, 0.26, 0.14, h, 5, '#8a6a44', TILE.bark, false); A.pop();
  for (let i = 0; i < 6; i++) {
    const a = i * 1.05 + x;
    B.push(tx, y + h - 0.3, z, a, 1, 1, 1, 0.35); B.box(0, 0, 0.95, 0.5, 0.08, 1.9, i % 2 ? '#4f9a3c' : '#66b04a', TILE.leaf); B.pop();
    if (i % 2) { D.push(tx, y + h - 0.3, z, a, 1, 1, 1, 1.25); D.box(0, 0, 0.7, 0.24, 0.07, 1.4, '#5a4a2a', TILE.leaf); D.pop(); }
  }
}
/** a round-headed tree */
export function tree(S, x, y, z, s = 1, col = '#5a9440') {
  const { A, B, D } = S;
  A.cyl(x, y - 0.15, z, 0.22 * s, 0.15 * s, 1.3 * s, 5, '#6a4a30', TILE.bark, false);
  B.blob(x, y + 1.9 * s, z, 1.05 * s, 0.95 * s, 1.05 * s, col, TILE.leaf, 0.2, Math.round(x * 3 + z)); B.blob(x + 0.5 * s, y + 1.45 * s, z + 0.3 * s, 0.65 * s, 0.55 * s, 0.65 * s, '#6ea84a', TILE.leaf, 0.2, Math.round(z * 3));
  for (let i = 0; i < 4; i++) { D.push(x, y + (0.9 + i * 0.2) * s, z, i * 2.1 + x, 1, 1, 1, 0, 0.75); D.box(0, 0, 0, 0.09 * s, (1.1 - i * 0.12) * s, 0.09 * s, '#3a2c24', TILE.bark); D.pop(); }
}
export const bush = (S, x, y, z, s, col = '#6e9c44') => S.B.blob(x, y + 0.15 * s, z, 0.5 * s, 0.32 * s, 0.5 * s, col, TILE.leaf, 0.35, Math.round(x * 7 + z));
/** a small house, gable to the sides, door to +z. o: w, dp, h, wall, roofs, hole, door, rise, ridge, posts */
export function house(S, x, y, z, ry, o = {}) {
  const { A, D } = S, w = o.w || 3.2, dp = o.dp || 2.6, h = o.h || 1.9, wall = o.wall || '#e8dcc4';
  const s = o.s || 1;
  for (const b of [A, D]) b.push(x, y, z, ry, s, s, s);
  at([A, D], 0, 0, 0, 0, () => {
    A.box(0, -0.3, 0, w + 0.14, 0.45, dp + 0.14, '#8a8478', TILE.stone); A.box(0, 0.15, 0, w, h, dp, wall);
    for (const sx of [-w / 2, w / 2]) for (const sz of [-dp / 2, dp / 2]) A.box(sx, 0.15, sz, 0.13, h, 0.13, o.trim || DARKWOOD, TILE.bark);
    roof(A, D, w, dp, h + 0.15, o.rise || 1.2, o.roofs || ['#4a78a8', '#5a88b8'], { ridge: o.ridge, over: 0.25, hole: o.hole ? [o.hole, 0, 1.1] : null, end: wall });
    A.box(o.door || 0, 0.15, dp / 2 + 0.03, 0.66, 1.25, 0.07, WOOD, TILE.planks);
    for (const s of [-1, 1]) { windowAt(A, null, s * w * 0.31, 0.85, dp / 2 + 0.03, null, 0.42, 0.52); at([A], s * w / 2, 0, 0, s * Math.PI / 2, () => windowAt(A, null, 0, 0.85, 0.03, null, 0.4, 0.5)); }
    if (o.chimney) A.box(w * 0.28, h + 0.5, -dp * 0.15, 0.34, 1.2, 0.34, '#7a7470', TILE.stone);
    if (o.hole) D.box(-w * 0.31, 0.85, dp / 2 + 0.09, 0.44, 0.54, 0.02, '#100c0a');
  });
  for (const b of [A, D]) b.pop();
}
/** a round hut under a tiered thatch cap */
export function hut(S, x, y, z, ry, s = 1, thatch = ['#c8a050', '#b08a40'], wall = '#d8c8a8') {
  const { A, D } = S;
  at([A, D], x, y, z, ry, () => {
    A.cyl(0, -0.3, 0, 1.55 * s, 1.55 * s, 0.45, 9, '#8a8478', TILE.stone); A.cyl(0, 0.1, 0, 1.4 * s, 1.35 * s, 1.5 * s, 9, wall, TILE.white, false);
    for (const [r0, yy, hh] of [[2.0, 1.45, 0.62], [1.55, 1.9, 0.62], [1.05, 2.35, 0.75]]) A.cyl(0, yy * s, 0, r0 * s, r0 * s * 0.45, hh * s, 9, thatch[yy > 1.7 && yy < 2.1 ? 1 : 0], TILE.rope);
    A.box(0, 0.1, 1.33 * s, 0.7, 1.15 * s, 0.12, WOOD, TILE.planks);
    for (const a of [-0.9, 0.9]) at([A], Math.sin(a) * 1.36 * s, 0, Math.cos(a) * 1.36 * s, a, () => { A.cyl(0, 0.75 * s, 0, 0.26, 0.26, 0.1, 8, DARKWOOD, TILE.bark); A.box(0, 0.75 * s + 0.02, 0.05, 0.26, 0.26, 0.04, '#26303a'); });
    D.box(0.5 * s, 2.0 * s, 1.0 * s, 0.7 * s, 0.5 * s, 0.5 * s, '#14100c');
  });
}
export function well(A, x, y, z) {
  A.cyl(x, y - 0.1, z, 0.8, 0.75, 0.75, 8, '#9a948a', TILE.stone); A.cyl(x, y + 0.66, z, 0.56, 0.56, 0.02, 8, '#141a1e');
  for (const s of [-1, 1]) A.box(x + s * 0.72, y, z, 0.14, 1.9, 0.14, DARKWOOD, TILE.bark);
  A.box(x, y + 1.75, z, 1.7, 0.14, 0.18, WOOD, TILE.planks); A.box(x, y + 1.25, z, 0.3, 0.3, 0.3, WOOD, TILE.planks);
}
export function fence(A, x0, z0, x1, z1, y, col = '#8a6440') { rail(A, x0, z0, x1, z1, y - 0.1, col); }
/** a plank walk from a to b ([x, y, z]), with posts and a rope; bow: how much it arches (negative: sags) */
export function bridge(A, a, b, w = 1.5, bow = 0.6, col = '#8a5c34') {
  const dx = b[0] - a[0], dz = b[2] - a[2], L = Math.hypot(dx, dz), ry = Math.atan2(dx, dz), n = Math.max(5, Math.round(L / 0.6));
  const y = (t) => a[1] + (b[1] - a[1]) * t + Math.sin(t * Math.PI) * bow;
  for (let i = 0; i < n; i++) {
    const t = (i + 0.5) / n, x = a[0] + dx * t, z = a[2] + dz * t;
    A.push(x, y(t) - 0.1, z, ry); A.box(0, 0, 0, w, 0.12, L / n - 0.05, i % 2 ? col : '#a0703e', TILE.planks);
    for (const s of [-1, 1]) { if (i % 2 === 0) A.box(s * w / 2, 0, 0, 0.12, 0.85, 0.12, DARKWOOD, TILE.bark); A.box(s * w / 2, 0.75, 0, 0.09, 0.09, L / n + 0.08, '#c8a870', TILE.rope); }
    A.pop();
  }
  if (bow > 0.3) for (const t of [0.3, 0.7]) for (const s of [-1, 1]) A.box(a[0] + dx * t + Math.cos(ry) * s * w * 0.4, -1, a[2] + dz * t - Math.sin(ry) * s * w * 0.4, 0.22, y(t) + 0.9, 0.22, DARKWOOD, TILE.bark);
}
export const rock = (A, x, y, z, s, col = '#8a847c', seed = 1) => A.blob(x, y, z, s, s * 0.7, s * 0.9, col, TILE.stone, 0.35, seed);
