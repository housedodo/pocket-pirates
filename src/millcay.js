// The windmill harbour of the Free Cays (owner, 2026-12-25, from their four pictures): a sandy cay with a patchwork windmill on a rise at
// the back, a ring of painted houses, round thatch huts, a house on stilts, one in an upturned boat and a striped gazebo round a well, and
// the tavern, desk, market and boat shed along the water. It takes over one harbour of the world of seed 1337 (world.js). Every position is
// written in the pier's frame: x to the right as you look ashore, z out along the pier (towards the sea).
// A: always there (greyed by the dark mood). B: the bright mood only. D: the dark mood only (holes in the roofs, broken planks, torn sails).
import { Builder } from './builder.js';
import { TILE } from './textures.js';
import { mulberry32, smoothstep } from './util.js';
import { turnOf, toIsland, toPier, at, roof, windowAt, rail } from './handkit.js';
import { barrel, crateBox, ropeCoil, flagLine } from './worldprops.js';

const MILL = { x: 7.8, z: -18.5 };

// ---------------------------------------------------------------- the ground
const PATCHES = [   // the grass: [x, z, rx, rz]; the rest is sand
  [8, -20, 11, 8], [15, -11, 9, 8], [1, -14, 8, 6], [-8, -10, 8, 5], [-16, -4, 7, 5], [-13, 7, 8, 5.5], [-21, 5, 5, 6],
  [5, -6, 5, 4], [13, -2, 6, 4.5], [17, 6, 7, 6], [9, 12, 7, 5], [23, -2, 5, 7],
];
const PATHS = [[[8, -16], [2, -9], [0, 2]], [[0, 2], [0, 16], [0, 30]]];
const segDist = (x, z, [ax, az], [bx, bz]) => { const dx = bx - ax, dz = bz - az, k = Math.max(0, Math.min(1, ((x - ax) * dx + (z - az) * dz) / (dx * dx + dz * dz))); return Math.hypot(x - ax - dx * k, z - az - dz * k); };
/** grass here? (island-local x, z; n a fine noise 0..1 that rags the edge) */
function turf(d, x, z, n) {
  const [px, pz] = toPier(d, x, z), j = 1 + (n - 0.5) * 0.7;
  if (Math.hypot(px, pz - 2) < 7.5 * j) return false;   // the square round the well stays sand
  if (PATHS.some((p) => p.some((q, i) => i && segDist(px, pz, p[i - 1], q) < 1.5 * j))) return false;
  return PATCHES.some(([cx, cz, rx, rz]) => Math.hypot((px - cx) / rx, (pz - cz) / rz) < j);
}
/** how much higher the ground stands under and behind the windmill */
export function millMound(d, x, z) { const [px, pz] = toPier(d, x, z); return 1.5 * (1 - smoothstep(4, 11, Math.hypot(px - MILL.x, pz - MILL.z))); }
/** describeCell calls this last: the island's own size, outline and ground */
export function shapeMillCay(d) {
  Object.assign(d, { H: 1.15, r: 30, lobes: [0.035, 0.05, 0.02, 1.2, 4.4, 0.7], mound: true });
  d.turf = (x, z, n) => turf(d, x, z, n);
}

/** a painted cottage on short posts, its porch to the front */
function cottage(S, x, z, ry, o) {
  const { A, D, lit } = S, w = o.w || 3.8, dp = o.d || 3, y0 = 0.45, h = 2.1;
  at([A, D, ...lit], x, S.gy(x, z), z, ry, () => {
    const L = lit[S.n++ % lit.length];
    for (const px of [-w / 2 + 0.2, 0, w / 2 - 0.2]) for (const pz of [-dp / 2 + 0.2, dp / 2 - 0.2]) A.box(px, -0.3, pz, 0.18, y0 + 0.3, 0.18, '#5a3a22', TILE.bark);
    A.box(0, y0, 0, w, h, dp, o.wall);
    for (let i = 1; i < 6; i++) A.box(0, y0 + i * 0.34, 0, w + 0.03, 0.035, dp + 0.03, o.line || '#8a6a4a');   // weatherboards
    for (const px of [-w / 2, w / 2]) for (const pz of [-dp / 2, dp / 2]) A.box(px, y0, pz, 0.13, h, 0.13, '#f4efe0');   // corner boards
    roof(A, D, w, dp, y0 + h, o.rise || 1.35, o.roof, { ridge: o.ridge, hole: o.hole, end: o.wall, tile: o.tile });
    if (o.porch === false) {
      A.box(0, y0, dp / 2 + 0.03, 0.75, 1.5, 0.08, o.door || '#7a4a2a', TILE.planks); A.box(0, -0.1, dp / 2 + 0.45, 1.1, 0.4, 0.8, '#8a6238', TILE.planks);
      for (const s of [-1, 1]) windowAt(A, L, s * w * 0.3, y0 + 0.8, dp / 2 + 0.03, o.shutter);
    } else {
      A.box(0, y0 - 0.14, dp / 2 + 0.6, w, 0.14, 1.2, '#a8743e', TILE.planks);
      for (const s of [-1, -0.33, 0.33, 1]) A.box(s * (w / 2 - 0.1), y0, dp / 2 + 1.12, 0.11, h - 0.1, 0.11, '#f4efe0');
      rail(A, -w / 2 + 0.1, dp / 2 + 1.12, -0.6, dp / 2 + 1.12, y0); rail(A, 0.6, dp / 2 + 1.12, w / 2 - 0.1, dp / 2 + 1.12, y0);
      for (const s of [-1, 1]) rail(A, s * (w / 2 - 0.1), dp / 2 + 0.1, s * (w / 2 - 0.1), dp / 2 + 1.12, y0);
      A.push(0, y0 + h - 0.08, dp / 2 + 0.62, 0, 1, 1, 1, 0.2); A.box(0, 0, 0, w + 0.4, 0.09, 1.45, o.roof[0]); A.pop();
      A.box(0, y0, dp / 2 + 0.02, 0.7, 1.45, 0.07, o.door || '#7a4a2a', TILE.planks);
      for (let i = 0; i < 3; i++) A.box(0, -0.15 + i * 0.18, dp / 2 + 1.75 - i * 0.22, 0.95, 0.14, 0.3, '#8a6238', TILE.planks);
      for (const s of [-1, 1]) windowAt(A, L, s * w * 0.31, y0 + 0.75, dp / 2 + 0.03, o.shutter, 0.48);
    }
    for (const s of [-1, 1]) at([A, ...(L ? [L] : [])], s * w / 2, 0, 0, s * Math.PI / 2, () => windowAt(A, L, 0, y0 + 0.8, 0.03, o.shutter, 0.45, 0.55));
    if (o.chimney) { A.box(w * 0.25, y0 + h + 0.4, -dp * 0.12, 0.26, 1.3, 0.26, '#4a5a70', TILE.stone); A.box(w * 0.25, y0 + h + 1.7, -dp * 0.12, 0.36, 0.1, 0.36, '#3a3a44', TILE.stone); }
  });
}
function roundHut(S, x, z, ry, r = 1.6) {
  const { A, lit } = S;
  at([A, ...lit], x, S.gy(x, z), z, ry, () => {
    A.cyl(0, -0.1, 0, r, r * 0.96, 1.75, 10, '#c89458', TILE.planks, false);
    A.cyl(0, 0.35, 0, r * 1.02, r * 1.02, 0.1, 10, '#7a5230', TILE.rope, false); A.cyl(0, 1.2, 0, r * 1.02, r * 1.02, 0.1, 10, '#7a5230', TILE.rope, false);
    A.cyl(0, 1.5, 0, r * 1.38, r * 1.1, 0.3, 10, '#d8a840', TILE.rope, false);   // the fringe
    A.cyl(0, 1.78, 0, r * 1.36, 0.16, 1.5, 10, '#ecc456', TILE.rope, false);
    A.cyl(0, 3.2, 0, 0.24, 0.3, 0.28, 6, '#b88a30', TILE.rope);
    A.box(0, -0.1, r * 0.93, 0.8, 1.45, 0.16, '#1e1612'); for (const s of [-1, 1]) A.box(s * 0.46, -0.1, r * 0.96, 0.12, 1.5, 0.12, '#6a4424', TILE.planks);
  });
}
function stiltHouse(S, x, z, ry) {
  const { A, D, lit } = S;
  at([A, D, ...lit], x, S.gy(x, z), z, ry, () => {
    const y = 2.2, w = 2.5, dp = 2.3, L = lit[S.n++ % lit.length];
    for (const sx of [-w / 2 + 0.1, w / 2 - 0.1]) for (const sz of [-dp / 2 + 0.1, dp / 2 - 0.1]) A.box(sx, -0.3, sz, 0.2, y + 0.3, 0.2, '#6a4424', TILE.bark);
    for (const s of [-1, 1]) { A.push(0, 1.1, s * (dp / 2 - 0.1), 0, 1, 1, 1, 0, 0.72); A.box(0, -1.2, 0, 0.09, 2.6, 0.09, '#5a3a20', TILE.bark); A.pop(); }   // braces
    A.box(0, y, 0, w + 0.3, 0.18, dp + 0.9, '#8a5a30', TILE.planks);
    const planks = ['#e8b840', '#4aa098', '#d8d0a8', '#e8a038', '#5a90c0'];
    for (let i = 0; i < 6; i++) A.box(-w / 2 + (i + 0.5) * w / 6, y + 0.18, 0, w / 6 + 0.005, 2.0, dp - (i % 2) * 0.04, planks[i % planks.length]);
    for (const px of [-w / 2, w / 2]) for (const pz of [-dp / 2, dp / 2]) A.box(px, y + 0.18, pz, 0.12, 2.0, 0.12, '#f4efe0');
    roof(A, D, w, dp, y + 2.18, 1.3, ['#c8542e', '#d8683a', '#b84828'], { ridge: 'z', hole: [1, 0.1, 0.9], end: '#e8b840' });
    A.box(0.1, y + 0.18, dp / 2 + 0.02, 0.72, 1.4, 0.07, '#3c78b8', TILE.white); windowAt(A, L, 0, y + 2.3, dp / 2 + 0.05, null, 0.34, 0.34);
    at([A, ...(L ? [L] : [])], -w / 2, 0, 0, -Math.PI / 2, () => windowAt(A, L, 0, y + 0.9, 0.03, null, 0.5, 0.6));
    A.push(0.1, 0, dp / 2 + 1.1, 0, 1, 1, 1, -0.32);
    for (const s of [-0.36, 0.36]) A.box(s, -0.1, 0, 0.09, y + 0.5, 0.09, '#a8743e', TILE.planks);
    for (let i = 0; i < 6; i++) A.box(0, 0.15 + i * 0.36, 0, 0.75, 0.08, 0.1, '#a8743e', TILE.planks);
    A.pop();
  });
}
/** a ship's boat turned over for a house: keel up, two windows in her side */
function boatHouse(S, x, z, ry) {
  const { A, D, lit } = S;
  at([A, D, ...lit], x, S.gy(x, z), z, ry, () => {
    const st = [[-3.3, 0.5, 1.15], [-2.2, 1.35, 1.75], [-0.6, 1.75, 2.05], [1.2, 1.6, 1.95], [2.6, 1.0, 1.55], [3.5, 0.12, 1.0]];   // x along, half-beam, keel height
    const sec = (w, h) => [[w, -0.1], [w * 0.97, h * 0.35], [w * 0.8, h * 0.68], [w * 0.45, h * 0.92], [0, h]];
    const cols = ['#a8622e', '#c07a3c', '#96542a', '#b86e34'];
    A.orient([0, 0.3, 0]);
    for (let i = 0; i < st.length - 1; i++) {
      const [x0, w0, h0] = st[i], [x1, w1, h1] = st[i + 1], a = sec(w0, h0), b = sec(w1, h1);
      for (let k = 0; k < 4; k++) for (const s of [-1, 1]) A.quad([x0, a[k][1], s * a[k][0]], [x1, b[k][1], s * b[k][0]], [x1, b[k + 1][1], s * b[k + 1][0]], [x0, a[k + 1][1], s * a[k + 1][0]], cols[k], TILE.white);
    }
    const [tx, tw, th] = st[0], t = sec(tw, th);
    for (let k = 0; k < 4; k++) { A.tri([tx, 0, 0], [tx, t[k][1], t[k][0]], [tx, t[k + 1][1], t[k + 1][0]], '#7a4422', TILE.planks); A.tri([tx, 0, 0], [tx, t[k + 1][1], -t[k + 1][0]], [tx, t[k][1], -t[k][0]], '#7a4422', TILE.planks); }
    A.orient(null);
    for (let i = 0; i < st.length - 1; i++) { const [x0, , h0] = st[i], [x1, , h1] = st[i + 1]; A.push((x0 + x1) / 2, (h0 + h1) / 2 - 0.04, 0, 0, 1, 1, 1, 0, Math.atan2(h1 - h0, x1 - x0)); A.box(0, 0, 0, Math.hypot(x1 - x0, h1 - h0) + 0.05, 0.14, 0.16, '#5a3018', TILE.bark); A.pop(); }   // the keel
    const L = lit[S.n++ % lit.length];
    for (const wx of [-1.2, 1.1]) windowAt(A, L, wx, 0.6, 1.66, null, 0.45, 0.45);
    A.box(2.3, -0.1, 1.15, 0.65, 1.0, 0.2, '#1e1612');
    for (let i = 0; i < 3; i++) A.box(1.9 + i * 0.35, 0.02, 1.9 + (i % 2) * 0.2, 0.3, 0.08, 0.9, '#b88a52', TILE.planks);
    D.box(-0.2, 1.0, 1.55, 1.1, 0.55, 0.2, '#14100e');
  });
}
function gazebo(S, x, z, ry) {
  const { A, D, lit } = S, R = 2.1, cols = ['#d8503c', '#ecc048', '#3ca098', '#e8dcb8'];
  at([A, D, ...lit], x, S.gy(x, z), z, ry, () => {
    A.cyl(0, -0.2, 0, R, R, 0.6, 8, '#a8743e', TILE.planks);
    const P = (i, r = R - 0.15) => [Math.cos(i * Math.PI / 4 + Math.PI / 8) * r, Math.sin(i * Math.PI / 4 + Math.PI / 8) * r];
    for (let i = 0; i < 8; i++) { const [px, pz] = P(i), [qx, qz] = P(i + 1); A.box(px, 0.4, pz, 0.14, 2.0, 0.14, '#f4efe0'); if (i !== 1) rail(A, px, pz, qx, qz, 0.4); }
    A.orient([0, 1.6, 0]);
    for (let i = 0; i < 8; i++) { const [px, pz] = P(i, R + 0.35), [qx, qz] = P(i + 1, R + 0.35), c = cols[i % 4]; A.tri([px, 2.4, pz], [qx, 2.4, qz], [0, 3.8, 0], c, TILE.white); A.quad([px, 2.18, pz], [qx, 2.18, qz], [qx, 2.4, qz], [px, 2.4, pz], cols[(i + 1) % 4], TILE.white); }
    A.orient(null);
    A.cyl(0, 3.75, 0, 0.3, 0.22, 0.3, 8, '#f4efe0'); A.cyl(0, 4.05, 0, 0.3, 0, 0.45, 8, '#c84a38');
    D.orient([0, 1.6, 0]); const [ax, az] = P(1, R + 0.4), [bx, bz] = P(2, R + 0.4); D.tri([ax * 0.85, 2.66, az * 0.85], [bx * 0.85, 2.66, bz * 0.85], [(ax + bx) * 0.12, 3.5, (az + bz) * 0.12], '#14100e'); D.orient(null);
    for (let i = 0; i < 3; i++) A.box(0.02, -0.12 + i * 0.17, R + 0.75 - i * 0.24, 1.2, 0.14, 0.28, '#8a6238', TILE.planks);
  });
}
function well(S, x, z) {
  const A = S.A; A.push(x, S.gy(x, z), z, 0.2);
  A.cyl(0, -0.1, 0, 0.95, 0.88, 0.85, 8, '#b0aca4', TILE.stone, false); A.cyl(0, 0.75, 0, 1.02, 1.02, 0.14, 8, '#c8c4bc', TILE.stone, false);
  A.cyl(0, 0.45, 0, 0.82, 0.82, 0.02, 8, '#16324a');
  for (const s of [-1, 1]) A.box(s * 0.82, 0, 0, 0.16, 2.3, 0.16, '#6a4424', TILE.bark);
  A.box(0, 1.65, 0, 1.7, 0.1, 0.1, '#5a3a20', TILE.bark); A.box(0.1, 1.2, 0, 0.24, 0.26, 0.24, '#8a5a30', TILE.planks);
  A.gable(0, 2.15, 0, 1.5, 0.55, 2.2, '#8a5030', TILE.planks, '#6a4424', TILE.white);
  A.pop();
}
const PATCH = ['#e8705a', '#f0c45c', '#a4c070', '#7ea8d0', '#d09454', '#e0a866'];
/** the windmill: eight patched walls in a dark timber frame on a stone foot, a lookout and a thatch cap. Her sails are built apart
 *  (extra.vanes) so that they can turn; in the dark mood they stand still, in rags. */
function mill(S, x, z, ry) {
  const { A, D, extra, lit } = S, y = S.gy(x, z), r = mulberry32(912);
  at([A, D, ...lit], x, y, z, ry, () => {
    const R = (h) => 3.0 - (h - 1.2) * 0.15, P = (i, h, k = 1) => [Math.cos(i * Math.PI / 4 + Math.PI / 8) * R(h) * k, h, Math.sin(i * Math.PI / 4 + Math.PI / 8) * R(h) * k];
    A.cyl(0, -0.4, 0, 3.35, 3.15, 1.6, 8, '#b8b2a8', TILE.stone);
    const rows = [1.2, 3.1, 5.0, 6.9, 8.4];
    A.orient([0, 4.5, 0]);
    for (let i = 0; i < 8; i++) for (let k = 0; k < rows.length - 1; k++) {
      const h0 = rows[k], h1 = rows[k + 1], mid = (a, b) => [(a[0] + b[0]) / 2, a[1], (a[2] + b[2]) / 2];
      const a = P(i, h0), b = P(i + 1, h0), c = P(i + 1, h1), e = P(i, h1), m0 = mid(a, b), m1 = mid(e, c);
      A.quad(a, m0, m1, e, PATCH[Math.floor(r() * PATCH.length)], r() < 0.5 ? TILE.white : TILE.planks); A.quad(m0, b, c, m1, PATCH[Math.floor(r() * PATCH.length)], TILE.white);
    }
    A.orient(null);
    const beam = (a, b, t = 0.16) => { const dx = b[0] - a[0], dy = b[1] - a[1], dz = b[2] - a[2], L = Math.hypot(dx, dy, dz), flat = Math.hypot(dx, dz);
      A.push((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2, Math.atan2(dx, dz), 1, 1, 1, -Math.atan2(dy, flat)); A.box(0, -t / 2, 0, t, t, L, '#5a3418', TILE.bark); A.pop(); };
    for (let i = 0; i < 8; i++) { beam(P(i, 1.2, 1.02), P(i, 8.4, 1.02), 0.2); for (const h of rows) beam(P(i, h, 1.02), P(i + 1, h, 1.02)); if (i % 2 === 0) beam(P(i, 3.1, 1.03), P(i + 1, 5.0, 1.03), 0.12); }
    A.box(0, 1.2, R(1.2) - 0.12, 1.25, 1.9, 0.25, '#7a4a26', TILE.planks); A.box(0, 3.1, R(3.1) - 0.02, 1.55, 0.18, 0.3, '#f0e0b8');
    for (let i = 0; i < 3; i++) A.box(0, -0.1 + i * 0.42, 4.0 - i * 0.32, 1.5, 0.4, 0.4, '#a8a29a', TILE.stone);
    A.cyl(0, 8.4, 0, 2.25, 2.25, 0.2, 8, '#6a4424', TILE.planks);                    // the lookout's floor
    A.cyl(0, 8.6, 0, 1.55, 1.5, 1.7, 8, '#b8884e', TILE.planks, false);
    A.cyl(0, 10.15, 0, 2.4, 1.9, 0.35, 10, '#d8a840', TILE.rope, false); A.cyl(0, 10.45, 0, 2.3, 0.2, 2.1, 10, '#ecc456', TILE.rope, false); A.cyl(0, 12.45, 0, 0.26, 0.34, 0.4, 6, '#b88a30', TILE.rope);
    windowAt(A, lit[0], 0, 9.0, 1.5, null, 0.55, 0.6);
    A.push(-3.7, 0, 0.6, 0, 1, 1, 1, 0, -0.27);   // a ladder against her side
    for (const s of [-0.34, 0.34]) A.box(0, -0.2, s, 0.11, 8.9, 0.11, '#8a5a30', TILE.bark);
    for (let i = 0; i < 17; i++) A.box(0, 0.25 + i * 0.49, 0, 0.09, 0.09, 0.75, '#8a5a30', TILE.bark);
    A.pop();
    A.box(0, 8.55, 2.2, 0.55, 0.55, 1.5, '#4a2c14', TILE.bark);   // the windshaft
  });
  const vanes = (cloth, torn) => {
    const b = new Builder(); b.doubleSided = true; if (torn) b.darkSame = true;
    for (let k = 0; k < 4; k++) {
      b.push(0, 0, 0, 0, 1, 1, 1, 0, k * Math.PI / 2 + Math.PI / 4);
      b.box(0, 0, 0, 0.18, 6.4, 0.14, '#6a4020', TILE.bark); b.box(1.35, 2.0, 0, 0.09, 4.4, 0.09, '#6a4020', TILE.bark);
      for (let i = 0; i < 5; i++) b.box(0.68, 2.0 + i * 1.08, 0, 1.45, 0.09, 0.09, '#6a4020', TILE.bark);
      for (let i = 0; i < 4; i++) if (!torn || (i + k) % 3 === 0) b.box(0.68, 2.1 + i * 1.08, 0.05, torn ? 0.9 : 1.3, torn ? 0.55 : 0.92, 0.03, cloth[(i + k) % cloth.length], TILE.sail);
      b.pop();
    }
    b.box(0, -0.35, 0.1, 0.7, 0.7, 0.3, '#4a2c14', TILE.planks);
    return b;
  };
  const hub = (b) => { b.push(x, y, z, ry); b.push(0, 8.8, 3.0, 0); const m = b.m.clone(); b.pop(); b.pop(); return m; };
  extra.vanes = [
    { b: vanes(['#d8483a', '#ecc040', '#e87040', '#4aa0b0'], false), m: hub(A), turn: true, when: (isl) => !isl.isDark },
    { b: vanes(['#8a8078', '#a09478'], true), m: hub(A), when: (isl) => !!isl.isDark },
  ];
}
/** the tavern on the quay: every board a different paint, a gable to the water and a lean-to at her side */
function tavern(S, a, x, y, z, ry) {
  const { D, lit } = S, A = a || S.A, L = lit[0];
  at([A, D, ...lit], x, y, z, ry, () => {
    const w = 4.8, dp = 3.6, h = 2.35, boards = ['#e8c048', '#4aa89c', '#e8dcb0', '#d87838', '#5a92c0', '#c85a48'];
    for (let i = 0; i < 7; i++) A.box(0, i * h / 7, 0, w - (i % 2) * 0.05, h / 7 + 0.005, dp, boards[(i * 5 + 1) % boards.length]);
    for (const px of [-w / 2, w / 2]) for (const pz of [-dp / 2, dp / 2]) A.box(px, 0, pz, 0.16, h, 0.16, '#f4efe0');
    roof(A, D, w, dp, h, 2.0, ['#c8542e', '#e8a040', '#3c8a98', '#a8542a', '#d8c060', '#5a78a8'], { ridge: 'z', over: 0.5, hole: [1, -0.5, 1.2], end: '#4aa89c' });
    windowAt(A, L, 0.1, h + 0.45, dp / 2 + 0.06, null, 0.5, 0.5);
    A.box(0.85, 0, dp / 2 + 0.02, 1.05, 1.8, 0.06, '#140e0a'); A.push(1.45, 0, dp / 2 + 0.08, 0.7); A.box(0.4, 0, 0, 0.8, 1.75, 0.08, '#a86a34', TILE.planks); A.pop();
    windowAt(A, L, -1.2, 0.85, dp / 2 + 0.04, '#c84a40', 0.75, 0.8);
    at([A, ...(L ? [L] : [])], -w / 2, 0, 0, -Math.PI / 2, () => windowAt(A, L, 0, 0.9, 0.04, '#c84a40', 0.6, 0.7));
    for (const px of [2.6, 3.35]) for (const pz of [-1.4, 1.5]) if (px > 3) A.box(px, 0, pz, 0.14, 1.85, 0.14, '#6a4424', TILE.bark);   // the lean-to
    A.push(2.95, 2.0, 0.05, 0, 1, 1, 1, 0, -0.28); for (let i = 0; i < 6; i++) A.box(0, 0, -1.4 + i * 0.58, 1.55, 0.09, 0.56, ['#c8542e', '#d8a048', '#a8542a'][i % 3]); A.pop();
    A.box(-1.3, h + 0.9, -0.7, 0.3, 1.5, 0.3, '#4a5a70', TILE.stone); A.box(-1.3, h + 2.4, -0.7, 0.42, 0.1, 0.42, '#3a3a44', TILE.stone);
    for (const px of [-3.35, 3.55]) { A.cyl(px, 0, 3.3, 0.09, 0.07, 3.0, 5, '#3a4050', TILE.stone); A.box(px, 3.0, 3.3, 0.36, 0.42, 0.36, '#e8c878'); A.cyl(px, 3.42, 3.3, 0.34, 0.02, 0.26, 4, '#2a2e3a'); }   // the two posts (their heads are dark glass: the door's own lamps are the lit ones)
    barrel(A, -3.0, 0, -1.0, 0.9);
  });
  S.smoke = [x + (-1.3) * Math.cos(ry) + (-0.7) * Math.sin(ry), y + 4.9, z - (-1.3) * Math.sin(ry) + (-0.7) * Math.cos(ry)];
}
function rocks(S, x, z, k) {
  const A = S.A, y = S.gy(x, z);
  for (const [ox, oz, s, t] of [[0, 0, 1.6, '#a8a49c'], [1.9, 0.5, 1.0, '#948e86'], [-1.6, 0.9, 0.8, '#bcb6ac'], [0.6, 1.8, 0.55, '#a8a49c']]) A.blob(x + ox, y + s * 0.35, z + oz, s * 1.15, s * 0.8, s, t, TILE.stone, 0.35, k + Math.round(ox * 7));
}
function pole(S, x, z) { S.B.box(x, S.gy(x, z), z, 0.16, 2.7, 0.16, '#6a4424', TILE.bark); return [x, S.gy(x, z) + 2.6, z]; }

// ---------------------------------------------------------------- the village
/** villagestyles.js calls this with the village builders (island-local). Everything below is in the pier's frame. */
export function buildMillCay(V) {
  const { d, A, B, D, extra, kit } = V, lit = kit && kit.lit ? [kit.lit.early, kit.lit.late] : [];
  const gy = (px, pz) => { const [x, z] = toIsland(d, px, pz); return Math.max(0.5, V.terrainHeight(d, x || 0.001, z)) - 0.08; };
  const S = { A, B, D, extra, lit, gy, n: 0 };
  const all = [...new Set([A, B, D, ...lit])], turn = turnOf(d);
  for (const b of all) b.push(0, 0, 0, turn);
  mill(S, MILL.x, MILL.z, -0.12);
  cottage(S, -18.6, -3, 0.45, { wall: '#ecb83c', roof: ['#3c6ea8', '#4a80b8', '#34609a'], shutter: '#3c8a98', porch: false, hole: [1, -0.6, 1.0], line: '#c89030', chimney: true });
  stiltHouse(S, -13.4, -8, 0.25);
  cottage(S, -4, -8.5, 0.05, { wall: '#57b0a4', roof: ['#d8603a', '#c84e30', '#e87844'], shutter: '#e8dcc0', hole: [1, 0.7, 1.1], line: '#3c8a82', w: 4.2 });
  cottage(S, 6.2, -6.5, -0.2, { wall: '#e88aa0', roof: ['#e0b450', '#d0a040', '#ecc468'], tile: TILE.rope, porch: false, line: '#c86a84', door: '#8a4a30', shutter: '#7a4a5a' });
  roundHut(S, 12.6, -3.4, -0.45);
  cottage(S, 16.2, 5, -0.55, { wall: '#4aa0a8', roof: ['#3c7a98', '#4a8ea8', '#2f6a88'], shutter: '#c84a5a', hole: [1, 0.3, 1.2], line: '#38808a' });
  cottage(S, 8.6, 11.5, -0.3, { wall: '#eeb63a', roof: ['#d8682e', '#c85424', '#e8803a'], shutter: '#3c7a98', porch: false, hole: [1, 0.5, 1.0], line: '#c88a28', chimney: true, ridge: 'z' });
  roundHut(S, -6.8, 8.5, 0.5, 1.75);
  boatHouse(S, -13.2, 6.5, 0.62);
  gazebo(S, -20.6, 7, 0.4);
  well(S, 0.3, 2.4);
  rocks(S, -8.5, -20, 3); rocks(S, 17.5, -13.5, 8);
  for (const [a, b, k] of [[[-18.8, 6.4], [-14.8, 1], 0], [[-8.4, 14], [-2.6, 10.6], 2], [[10, 0.5], [13.5, 4.5], 4], [[-11.5, -7], [-6.5, -8], 1]]) flagLine(B, pole(S, ...a), pole(S, ...b), k);
  for (const [x, z, k] of [[-24, 1.5, 1.25], [-9.2, 4.4, 1.0], [1.4, -10.5, 1.2], [4.4, 12.6, 1.15], [21.5, 0.5, 1.25], [-22, -8, 0.9]]) V.palm(A, B, D, x, gy(x, z) + 0.1, z, mulberry32(Math.round(x * 31 + z * 7 + 999)), k);
  const r = mulberry32(5150);
  for (let i = 0, n = 0; i < 400 && n < 90; i++) {   // grass tufts and pebbles
    const px = (r() - 0.5) * 50, pz = (r() - 0.62) * 46, [x, z] = toIsland(d, px, pz);
    if (Math.hypot(px, pz) > 25 || !turf(d, x, z, 0.5)) continue; n++;
    const y = gy(px, pz) + 0.05;
    for (let j = 0; j < 3; j++) { const a = r() * 6.28; B.tri([px - 0.1, y, pz], [px + 0.1, y, pz], [px + Math.cos(a) * 0.25, y + 0.38 + r() * 0.2, pz + Math.sin(a) * 0.25], '#4f9a3c', TILE.leaf); }
  }
  for (let i = 0; i < 16; i++) { const px = (r() - 0.5) * 46, pz = (r() - 0.5) * 36; if (Math.hypot(px, pz) < 25) A.blob(px, gy(px, pz) + 0.1, pz, 0.28, 0.16, 0.24, '#b8b0a0', TILE.stone, 0.3, i); }
  for (const [x, z] of [[-2.6, -5.2], [-15.6, -1], [11, 9.6], [18.6, 7.4], [4.2, -5]]) { const y = gy(x, z) + 0.05; if (r() < 0.5) barrel(A, x, y, z, 0.8); else crateBox(A, x, y, z, r() * 3, 0.85); }
  ropeCoil(A, -10.4, gy(-10.4, 12), 12, 0.9);
  for (const b of all) b.pop();

  { const [x, z] = toIsland(d, -9.6, 17); extra.tavern = { x, z, ry: turn }; }   // where the evening crowd gathers: on the sand behind the quay's tavern
  return S;
}
/** the harbour places' own choices here (harbourplaceart.js): the tavern, the desk right of the pier, a plank roof on the boat shed */
export function millPlaces(V) {
  const { A, D, kit } = V, S = { A, D, lit: kit && kit.lit ? [kit.lit.early] : [] };
  return { S, look: { boardX: 3.6, flatShed: true }, tavern: (a, b, x, y, z, ry) => tavern(S, a, x, y, z, ry) };
}
