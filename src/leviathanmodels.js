// The other three leviathans (owner, 2026-12-26; systems/leviathans.js): the kraken, the great shark and the colossal crab, in the manner of
// the great anglerfish (anglerfish.js): +x out of the head, y from the water the body is built round, z to the sides. Each comes as a group of
// meshes so it can move: move(group, t, k) sways arms, tail or claws, k 0..1 how roused it is. The trophy of each is what hangs at its
// harbour for good.
import * as THREE from 'three';
import { Builder } from './builder.js';
import { TILE } from './textures.js';
import { mats } from './psx.js';

const beam = (A, p, q, r0, r1, col, segs = 5, tile = TILE.white) => {
  const dx = q[0] - p[0], dy = q[1] - p[1], dz = q[2] - p[2], h = Math.hypot(dx, dz), L = Math.hypot(h, dy);
  A.push(p[0], p[1], p[2], Math.atan2(dx, dz), 1, 1, 1, Math.atan2(h, dy)); A.cyl(0, -r0 * 0.2, 0, r0, r1, L + r0 * 0.4, segs, col, tile); A.pop();
};
const mesh = (A) => new THREE.Mesh(A.geometry(), mats.props);
const clean = () => { const A = new Builder(); A.grime = 0.05; return A; };
/** rings of points round the x axis: [x, centre height, half height, half width] */
const ring = ([x, cy, h, w], n = 10) => Array.from({ length: n }, (_, k) => { const a = k / n * Math.PI * 2; return [x, cy + h * Math.cos(a), w * Math.sin(a)]; });
function loft(A, secs, col, n = 10) {
  for (let i = 0; i + 1 < secs.length; i++) {
    const a = ring(secs[i], n), b = ring(secs[i + 1], n);
    A.orient([(secs[i][0] + secs[i + 1][0]) / 2, secs[i][1], 0]);
    for (let k = 0; k < n; k++) { const j = (k + 1) % n; A.tri(a[k], b[k], b[j], col(k, i, n)); A.tri(a[k], b[j], a[j], col(k, i, n)); }
  }
  A.orient(null);
}

// ------------------------------------------------------------ the kraken
const HIDE = ['#8a3448', '#7a2c42', '#96404e'], SUCKER = '#e8c0a8', DARK = '#3a1420';
/** one arm, rooted at the origin, rising and curling out along +x */
function arm(seed, len) {
  const A = clean(); let p = [0, -5, 0], a = 1.45;
  const n = 11, seg = len / n;
  for (let i = 0; i < n; i++) {
    const r = 1.5 - i * 0.12, q = [p[0] + Math.cos(a) * seg, p[1] + Math.sin(a) * seg, Math.sin(i * 0.8 + seed) * 0.35 * (i / n) * 2];
    beam(A, p, q, r, r - 0.12, HIDE[(i + seed) % 3], 6);
    if (i > 1) for (const t of [0.3, 0.75]) A.blob(p[0] + (q[0] - p[0]) * t + Math.sin(a) * r * 0.85, p[1] + (q[1] - p[1]) * t - Math.cos(a) * r * 0.85, p[2] + (q[2] - p[2]) * t, r * 0.32, r * 0.32, r * 0.32, SUCKER, TILE.white, 0.1, i);
    p = q; a -= 0.08 + Math.max(0, i - 5) * 0.11;
  }
  return mesh(A);
}
function krakenHead() {
  const A = clean();
  // the mantle: a tall, leaning hood with two fins at its peak, warts and old scars
  const sec = [[0, -4, 7.2, 6.4], [-0.6, -1, 6.6, 6], [-1.8, 2.2, 5.8, 5.2], [-3.4, 5.2, 4.4, 4], [-5.2, 7.8, 2.8, 2.6], [-6.6, 9.6, 0.8, 0.8]];
  const rows = sec.map(([x, y, w, d]) => Array.from({ length: 10 }, (_, k) => { const a = k / 10 * Math.PI * 2; return [x + Math.cos(a) * w * 0.9, y, Math.sin(a) * d]; }));
  for (let i = 0; i + 1 < rows.length; i++) {
    A.orient([(sec[i][0] + sec[i + 1][0]) / 2, (sec[i][1] + sec[i + 1][1]) / 2, 0]);
    for (let k = 0; k < 10; k++) { const j = (k + 1) % 10; A.quad(rows[i][k], rows[i][j], rows[i + 1][j], rows[i + 1][k], HIDE[(i + k) % 3]); }
  }
  A.orient(null); A.doubleSided = true;
  for (const s of [-1, 1]) { A.tri([-4, 6.4, s * 3], [-7.6, 9.2, s * 6], [-6.4, 9.4, s * 0.8], HIDE[1]); A.tri([-4, 6.4, s * 3], [-4.2, 8.6, s * 5.4], [-7.6, 9.2, s * 6], HIDE[2]); }
  A.doubleSided = false;
  for (let i = 0; i < 16; i++) { const a = i * 2.4, y = -1 + (i % 6) * 1.6; A.blob(Math.cos(a) * (5.4 - y * 0.45) - 1 - y * 0.35, y, Math.sin(a) * (4.8 - y * 0.4), 0.5, 0.35, 0.5, i % 3 ? DARK : '#c87868', TILE.white, 0.3, i); }
  // a small dark eye under a heavy ridge on each side, and the beak low in front
  for (const s of [-1, 1]) {
    A.blob(3.6, 0.6, s * 4.9, 1.3, 1.1, 0.9, DARK, TILE.white, 0.1, 3); A.blob(4.2, 0.6, s * 5.5, 0.5, 0.6, 0.35, '#d8a850', TILE.white, 0.05, 4);
    beam(A, [5.4, 1.6, s * 4.4], [1.6, 2.6, s * 5.6], 0.7, 0.5, HIDE[2]);
  }
  beam(A, [6.2, -2.4, 0], [8.6, -3.2, 0], 1.2, 0.15, '#2a1c14', 4); beam(A, [6.2, -4, 0], [8, -3.4, 0], 0.9, 0.12, '#3a2a1c', 4);
  return mesh(A);
}
export function makeKraken() {
  const g = new THREE.Group(); g.add(krakenHead());
  const arms = [];
  for (let i = 0; i < 8; i++) {
    const a = (i + 0.5) / 8 * Math.PI * 2, m = arm(i, i % 2 ? 17 : 21);
    m.position.set(Math.cos(a) * 9, -1.5, Math.sin(a) * 9); m.rotation.y = -a; g.add(m); arms.push(m);
  }
  g.userData.move = (t, k = 0.3) => arms.forEach((m, i) => { m.rotation.set(Math.sin(t * (0.9 + k * 2) + i * 2.1) * (0.08 + k * 0.14), m.rotation.y, Math.sin(t * (0.7 + k * 1.6) + i * 1.3) * (0.12 + k * 0.2), 'YXZ'); m.position.y = -1.5 + Math.sin(t * 0.6 + i * 1.7) * (1 + k * 2); });
  return g;
}

// ------------------------------------------------------------ the great shark
const BACK = ['#4e626e', '#465864', '#586c78'], BELLY = ['#d8dcd4', '#c8ccc8'];
function fin(A, root0, root1, tip, col, t = 0.45) {
  for (const s of [-1, 1]) {
    const m = [(root0[0] + root1[0]) / 2, (root0[1] + root1[1]) / 2, (root0[2] + root1[2]) / 2 + s * t];
    A.orient([m[0], m[1], m[2] - s * 2]); A.tri(root0, m, tip, col); A.tri(m, root1, tip, col); A.tri(root0, root1, m, col);
  }
  A.orient(null);
}
export function makeShark() {
  const g = new THREE.Group(), A = clean();
  loft(A, [[-9, 0, 1.0, 0.8], [-5.5, 0, 2.4, 2.0], [0, 0.1, 3.9, 3.4], [5, 0.1, 3.7, 3.2], [9.5, -0.1, 2.7, 2.4], [13, -0.3, 1.5, 1.4], [15.4, -0.5, 0.2, 0.2]], (k, i, n) => (k >= 3 && k <= 6 ? BELLY[(i + k) % 2] : BACK[(i + k) % 3]));
  fin(A, [3.6, 3.4, 0], [-3, 3.0, 0], [-3.4, 10.4, 0], '#35444e', 0.6);   // the fin they see
  fin(A, [-5.4, 2.2, 0], [-7.6, 1.5, 0], [-8.4, 3.8, 0], '#35444e', 0.25);
  for (const s of [-1, 1]) {
    fin(A, [4.6, -2, s * 2.8], [1.4, -2, s * 3], [-1.4, -4.2, s * 8], '#465864', 0.2);
    for (let i = 0; i < 4; i++) beam(A, [6.6 - i * 0.8, 1.4, s * (2.9 + i * 0.12)], [6.2 - i * 0.8, -1.2, s * (3.0 + i * 0.12)], 0.14, 0.14, '#1c282e');
    A.blob(11.4, 0.5, s * 1.9, 0.42, 0.42, 0.3, '#14181c', TILE.white, 0.05, 2);
    for (let i = 0; i < 6; i++) { const x = 9.6 + i * 0.85, w = 2.2 - i * 0.3; beam(A, [x, -1.3, s * w], [x + 0.1, -2.5, s * w * 0.9], 0.3, 0.02, '#ece6d2', 4, TILE.bone); beam(A, [x + 0.4, -2.9, s * w * 0.85], [x + 0.45, -1.9, s * w * 0.8], 0.24, 0.02, '#ece6d2', 4, TILE.bone); }
  }
  beam(A, [9, -1.9, 0], [13.6, -2.6, 0], 1.5, 0.35, '#8a9498');   // the lower jaw, a little open
  A.blob(10.6, -1.7, 0, 2.2, 0.6, 1.7, '#5a2028', TILE.white, 0.1, 7);
  // old scars, and somebody else's harpoon still in it
  for (const [x, z] of [[2, 2.6], [-1, 3], [6, -2.6]]) beam(A, [x, 1.8, z * 1.04], [x + 2.2, 0.2, z * 1.08], 0.13, 0.08, '#c8c4bc');
  beam(A, [-1.5, 2.8, -2.2], [-4.2, 6.6, -3.6], 0.2, 0.18, '#7a5430', 4, TILE.bark); beam(A, [-4.2, 6.6, -3.6], [-7.6, 3.4, -4.4], 0.08, 0.08, '#b8a478', 3, TILE.rope);
  g.add(mesh(A));
  const T = clean();
  loft(T, [[0, 0, 1.0, 0.8], [-3, 0, 0.6, 0.45], [-5, 0, 0.35, 0.25]], (k, i) => BACK[(i + k) % 3]);
  fin(T, [-3.8, 0.3, 0], [-5.4, 0.2, 0], [-8.4, 6.8, 0], '#35444e', 0.35); fin(T, [-4, -0.2, 0], [-5.4, -0.1, 0], [-7.4, -4, 0], '#35444e', 0.3);
  const tail = mesh(T); tail.position.x = -9; g.add(tail);
  g.userData.move = (t, k = 0.3) => { tail.rotation.y = Math.sin(t * (2.4 + k * 6)) * (0.22 + k * 0.2); };
  return g;
}

// ------------------------------------------------------------ the colossal crab
const SHELL = ['#a85a38', '#96503a', '#b86840'], UNDER = '#d8b890';
function claw(s) {
  const A = clean();
  beam(A, [0, 0, 0], [3.6, 1.6, s * 2.6], 1.3, 1.6, SHELL[0], 6);
  A.blob(5.4, 2.2, s * 3, 3.0, 2.0, 1.9, '#c06a40', TILE.white, 0.16, 5);
  beam(A, [6.6, 3.0, s * 2.8], [11.4, 3.2, s * 2.0], 1.2, 0.12, '#c87848'); beam(A, [6.6, 0.9, s * 2.8], [10.8, 0.9, s * 2.0], 0.9, 0.1, '#e0c8a0');
  for (let i = 0; i < 3; i++) beam(A, [8 + i, 2.5, s * 2.4], [8.1 + i, 1.7, s * 2.4], 0.24, 0.02, '#f0e4c8', 4);
  return mesh(A);
}
export function makeCrab() {
  const g = new THREE.Group(), A = clean();
  // the shell: a broad low dome with a spiked rim, the isle people take it for
  const rows = [[10.5, -1.5], [11.4, 0.3], [9, 2.6], [5.8, 4.2], [2.6, 5.0]].map(([r, y], j) => Array.from({ length: 14 }, (_, k) => { const a = k / 14 * Math.PI * 2, q = 1 + ((k * 7 + j * 3) % 5 - 2) * 0.025; return [Math.cos(a) * r * 0.82 * q, y, Math.sin(a) * r * 1.12 * q]; }));
  for (let j = 0; j + 1 < rows.length; j++) { A.orient([0, 0, 0]); for (let k = 0; k < 14; k++) { const m = (k + 1) % 14; A.quad(rows[j][k], rows[j][m], rows[j + 1][m], rows[j + 1][k], SHELL[(j + k) % 3]); } }
  A.orient([0, 0, 0]); for (let k = 0; k < 14; k++) A.tri(rows[4][k], rows[4][(k + 1) % 14], [0, 5.4, 0], SHELL[k % 3]);
  A.orient([0, 4, 0]); for (let k = 0; k < 14; k++) A.tri(rows[0][k], rows[0][(k + 1) % 14], [0, -3.2, 0], UNDER);
  A.orient(null);
  for (let k = 0; k < 14; k++) { const p = rows[1][k]; beam(A, p, [p[0] * 1.17, p[1] + 0.7, p[2] * 1.14], 0.55, 0.04, '#c87848', 4); }
  // what has grown on it: moss, weed, barnacles, loose stone, a dead bush and a forgotten oar
  for (let i = 0; i < 22; i++) { const a = i * 2.39, r = 1.4 + (i % 7) * 1.2, y = 5.3 - (r / 9) * (r / 9) * 3.4; A.blob(Math.cos(a) * r * 0.8, y, Math.sin(a) * r * 1.05, 0.5 + (i % 3) * 0.45, 0.25 + (i % 4) * 0.12, 0.6 + (i % 2) * 0.5, ['#5a7a40', '#6a8a48', '#7a7268', '#d8d0c0'][i % 4], i % 4 === 2 ? TILE.stone : TILE.white, 0.35, i); }
  for (const [x, z, h] of [[-1.5, 1.8, 3], [1.2, -2.4, 2.2], [-3, -1, 1.8]]) { beam(A, [x, 4.6, z], [x + 0.4, 4.6 + h, z - 0.3], 0.25, 0.12, '#7a6048', 4, TILE.bark); for (const s of [-1, 1]) beam(A, [x + 0.2, 4.6 + h * 0.6, z], [x + s * 1.1, 4.6 + h * 0.95, z + s * 0.6], 0.12, 0.05, '#7a6048', 3, TILE.bark); }
  beam(A, [1.5, 5.2, 2], [5.2, 5.6, 4.6], 0.14, 0.14, '#8a5a30', 4, TILE.bark); A.box(5.4, 5.45, 4.75, 0.9, 0.1, 0.5, '#8a5a30', TILE.planks);
  // eyes on short stalks, and the mouth
  for (const s of [-1, 1]) { beam(A, [8.4, 1.2, s * 1.8], [10.2, 3.2, s * 2.4], 0.45, 0.3, SHELL[1], 5); A.blob(10.3, 3.4, s * 2.4, 0.6, 0.6, 0.6, '#181014', TILE.white, 0.05, 3); }
  beam(A, [8.6, -1, -1.4], [9.4, -1.6, 1.4], 0.5, 0.5, DARK, 4);
  g.add(mesh(A));
  const legs = [];
  for (const s of [-1, 1]) for (let i = 0; i < 3; i++) {
    const L = clean(); beam(L, [0, 0, 0], [0.6 - i * 0.6, 3.2, s * 5.4], 1.1, 0.8, SHELL[2], 5); beam(L, [0.6 - i * 0.6, 3.2, s * 5.4], [0.8 - i * 1.4, -5.5, s * 9], 0.8, 0.1, SHELL[0], 5);
    const m = mesh(L); m.position.set(3 - i * 4.4, -1, s * 10); g.add(m); legs.push(m);
  }
  const claws = [-1, 1].map((s) => { const m = claw(s); m.position.set(7.4, -0.8, s * 7); g.add(m); return m; });
  g.userData.move = (t, k = 0.2) => {
    legs.forEach((m, i) => { m.rotation.x = Math.sin(t * (1 + k * 4) + i * 1.9) * (0.03 + k * 0.16); });
    claws.forEach((m, i) => { m.rotation.z = Math.max(0, Math.sin(t * (1.1 + k * 3) + i * 3)) * (0.1 + k * 0.55); });
  };
  return g;
}

// ------------------------------------------------------------ what hangs at the harbour, at (x, y, z) in the builder
export const TROPHY = {
  kraken(B, x, y, z) {   // the end of one arm, hung on a frame to dry
    for (const s of [-1.3, 1.3]) B.box(x + s, y, z, 0.22, 4, 0.22, '#5a3a22', TILE.bark); B.box(x, y + 4, z, 3.2, 0.22, 0.22, '#5a3a22', TILE.bark);
    let p = [x - 0.9, y + 3.9, z], a = -0.2; for (let i = 0; i < 9; i++) { const q = [p[0] + Math.cos(a) * 0.55, p[1] + Math.sin(a) * 0.55, z + 0.1]; beam(B, p, q, 0.42 - i * 0.042, 0.38 - i * 0.042, HIDE[i % 3], 6); if (i < 7) B.blob((p[0] + q[0]) / 2, (p[1] + q[1]) / 2, z + 0.5 - i * 0.04, 0.12, 0.12, 0.1, SUCKER, TILE.white, 0.1, i); p = q; a -= 0.32 + (i > 4 ? 0.3 : 0); }
  },
  shark(B, x, y, z) {   // the jaws, on a post
    B.box(x, y, z, 0.25, 1.9, 0.25, '#5a3a22', TILE.bark);
    for (let i = 0; i < 16; i++) {
      const a = i / 16 * Math.PI * 2, b = (i + 1) / 16 * Math.PI * 2, at = (q) => [x + Math.cos(q) * 1.5, y + 3.3 + Math.sin(q) * 1.3, z];
      beam(B, at(a), at(b), 0.22, 0.22, '#c8c0a8', 5, TILE.bone);
      const m = at((a + b) / 2); beam(B, m, [m[0] + (x - m[0]) * 0.32, m[1] + (y + 3.3 - m[1]) * 0.32, z], 0.14, 0.01, '#f4efe0', 4, TILE.bone);
    }
  },
  crab(B, x, y, z) {   // one claw, on a block
    B.box(x, y, z, 2, 0.8, 1.4, '#7a7268', TILE.stone);
    beam(B, [x - 0.4, y + 0.8, z], [x, y + 2.2, z], 0.55, 0.7, SHELL[0], 6); B.blob(x + 0.2, y + 2.9, z, 1.2, 1.1, 0.8, '#c06a40', TILE.white, 0.16, 5);
    beam(B, [x - 0.4, y + 3.5, z], [x + 0.3, y + 5.4, z], 0.55, 0.06, '#c87848'); beam(B, [x + 1, y + 3.2, z], [x + 1.4, y + 4.9, z], 0.42, 0.05, '#e0c8a0');
  },
};
