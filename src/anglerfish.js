// The great anglerfish (owner, 2026-12-26, from their six views; systems/leviathans.js): a deep slate body with a huge head, a jaw of needle
// teeth, pale eyes, a gill ridge, rows of studs down the back, ragged fins, and the lit lure on its stalk. Her own frame: +x out of the mouth,
// y from the middle of the body, z to the sides; about 24 long here, and drawn larger by the caller.
import { Builder } from './builder.js';
import { TILE } from './textures.js';
import { lite } from './handland.js';

const SKIN = [lite('#4e6072', 1.15), lite('#455668', 1.15), lite('#586a7c', 1.15)], BELLY = [lite('#8c9ca8', 1.2), lite('#7e8e9a', 1.2)];
const LIP = lite('#8494a0', 1.2), RIDGE = lite('#66788a', 1.2), MOUTH = ['#5a242a', '#481c22'], BONE = lite('#ece6d2', 1.35), WEB = lite('#5c6456', 1.2), RAY = lite('#3c4248', 1.2), STALK = lite('#8a6054', 1.2);
const N = 16;
const mix = (p, q, t) => [p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t, p[2] + (q[2] - p[2]) * t];
const section = (x, cy, h, w) => Array.from({ length: N }, (_, k) => { const a = k / N * Math.PI * 2; return [x, cy + h * Math.cos(a), w * Math.sin(a)]; });
function beam(A, p, q, t, col, tile = TILE.white) {
  const dx = q[0] - p[0], dy = q[1] - p[1], dz = q[2] - p[2], h = Math.hypot(dx, dz), L = Math.hypot(h, dy);
  A.push(p[0], p[1], p[2], Math.atan2(dx, dz), 1, 1, 1, Math.atan2(h, dy)); A.box(0, -t * 0.3, 0, t, L + t * 0.6, t, col, tile); A.pop();
}
function spike(A, p, d, r, col) {
  const h = Math.hypot(d[0], d[2]), L = Math.hypot(h, d[1]);
  A.push(p[0], p[1], p[2], Math.atan2(d[0], d[2]), 1, 1, 1, Math.atan2(h, d[1])); A.cyl(0, 0, 0, r, 0.02, L, 5, col, TILE.bone); A.pop();
}
function skin(A, a, b, inside, col) {
  A.orient(inside);
  for (let k = 0; k < N; k++) { const j = (k + 1) % N; A.tri(a[k], b[k], b[j], col(k, 0), TILE.white); A.tri(a[k], b[j], a[j], col(k, 1), TILE.white); }
  A.orient(null);
}
/** a ragged fin: rays from the roots out to the tips, webbed between */
function fin(A, roots, tips, t = 0.22) {
  A.doubleSided = true;
  for (let i = 0; i + 1 < tips.length; i++) {
    const m = mix(mix(tips[i], tips[i + 1], 0.5), mix(roots[i], roots[i + 1], 0.5), 0.24);
    A.tri(roots[i], tips[i], m, WEB, TILE.sail); A.tri(roots[i], m, roots[i + 1], WEB, TILE.sail); A.tri(roots[i + 1], m, tips[i + 1], WEB, TILE.sail);
  }
  A.doubleSided = false;
  for (let i = 0; i < tips.length; i++) { beam(A, roots[i], tips[i], t, RAY); spike(A, tips[i], mix([0, 0, 0], [tips[i][0] - roots[i][0], tips[i][1] - roots[i][1], tips[i][2] - roots[i][2]], 0.22), t * 0.6, RAY); }
}
const HALF = [[7.6, 1.4, 0], [7.2, 1.2, 1.8], [6.0, 0.6, 3.2], [4.6, -0.35, 4.0], [3.7, -1.2, 4.4], [5.1, -2.1, 4.2], [6.9, -2.8, 3.4], [8.4, -2.8, 2.0], [9.0, -2.7, 0]];
const LIPS = [...HALF, ...HALF.slice(1, 8).reverse().map(([x, y, z]) => [x, y, -z])];
/** where the lure hangs, in her own frame */
export const LURE = [10.4, 5.6, 0];

export function buildAngler() {
  const A = new Builder(); A.grime = 0;
  const rings = [section(-10.4, 0.5, 1.0, 0.45), section(-8.4, 0.5, 1.5, 0.9), section(-5.6, 0.4, 3.0, 2.5), section(-2.4, 0.2, 4.4, 4.0), section(0.8, 0.2, 5.2, 4.8), section(3.4, 0.2, 5.0, 4.8)];
  const tone = (i, k, t) => (k >= 6 && k <= 9 ? BELLY[(i + k + t) % 2] : SKIN[(i + k + t) % 3]);
  A.orient([-9, 0.5, 0]); for (let k = 0; k < N; k++) A.tri([-10.9, 0.5, 0], rings[0][k], rings[0][(k + 1) % N], SKIN[k % 3]); A.orient(null);
  for (let i = 0; i + 1 < rings.length; i++) skin(A, rings[i], rings[i + 1], [(rings[i][0][0] + rings[i + 1][0][0]) / 2, 0.2, 0], (k, t) => tone(i, k, t));
  const back = rings[5];
  const half = back.map((p, k) => { const m = mix(p, LIPS[k], 0.5); return [m[0], m[1] * 1.14, m[2] * 1.12]; });
  skin(A, back, half, [3.4, 0, 0], (k, t) => tone(6, k, t));
  skin(A, half, LIPS, [4.6, -0.6, 0], (k, t) => tone(7, k, t));
  for (let i = 0; i < N; i++) beam(A, LIPS[i], LIPS[(i + 1) % N], 0.8, LIP);
  // inside the mouth
  const inner = LIPS.map(([x, y, z]) => [x - 0.35, -0.9 + (y + 0.9) * 0.86, z * 0.86]), throat = section(2.6, -0.8, 2.2, 2.6);
  A.doubleSided = true;
  for (let k = 0; k < N; k++) { const j = (k + 1) % N; A.quad(inner[k], inner[j], throat[j], throat[k], MOUTH[k % 2]); A.tri([2.3, -0.8, 0], throat[k], throat[j], '#2a0e12'); }
  A.doubleSided = false;
  // needle teeth, long and short by turns
  for (const s of [-1, 1]) {
    for (const [p, len] of [[[7.55, 1.1, 0.45], 1.5], [[7.3, 1.0, 1.35], 2.3], [[6.7, 0.75, 2.4], 1.4], [[6.0, 0.3, 3.1], 1.9], [[5.1, -0.2, 3.65], 1.0], [[4.5, -0.7, 3.95], 1.2]]) spike(A, [p[0], p[1], s * p[2]], [0.18, -len, -s * 0.12], 0.17 + len * 0.05, BONE);
    for (const [p, len] of [[[8.95, -2.45, 0.6], 2.6], [[8.6, -2.5, 1.6], 1.6], [[7.9, -2.45, 2.55], 2.4], [[7.0, -2.45, 3.25], 1.4], [[5.9, -2.0, 3.8], 1.7], [[4.8, -1.55, 4.1], 0.9]]) spike(A, [p[0], p[1], s * p[2]], [0.12, len, -s * 0.14], 0.17 + len * 0.05, BONE);
  }
  // pale eyes under a heavy brow, nostrils, the gill ridge, the studs down the back
  for (const s of [-1, 1]) {
    A.push(5.7, 2.9, s * 3.45, 0, 1, 1, 1, s * (Math.PI / 2 - 0.45));
    A.cyl(0, -0.25, 0, 1.0, 0.9, 0.55, 8, RAY); A.cyl(0, 0.3, 0, 0.62, 0.45, 0.28, 8, lite('#dfe6e4', 1.6)); A.cyl(0, 0.56, 0, 0.16, 0.12, 0.08, 6, '#1c242a'); A.pop();
    beam(A, [7.0, 3.3, s * 2.2], [4.8, 4.3, s * 3.6], 0.7, RIDGE); beam(A, [4.8, 4.3, s * 3.6], [3.6, 3.4, s * 4.6], 0.7, RIDGE);
    A.box(7.35, 2.35, s * 0.7, 0.3, 0.2, 0.3, '#1c242a');
    const gill = [[2.6, 4.9, s * 2.2], [2.9, 3.0, s * 4.6], [2.2, 0.6, s * 5.45], [2.4, -1.8, s * 5.0], [3.6, -3.4, s * 4.0], [6.0, -3.6, s * 3.2]];
    for (let i = 0; i + 1 < gill.length; i++) beam(A, gill[i], gill[i + 1], 0.62, RIDGE);
    for (const [x, y, w, a] of [[1.6, 5.2, 4.8, 0.45], [-0.4, 4.9, 4.5, 0.45], [-2.6, 4.45, 3.9, 0.45], [-4.6, 3.5, 3.0, 0.5], [-6.6, 2.55, 2.0, 0.55], [0.4, 5.2, 4.7, 0.9], [-1.8, 4.6, 4.1, 0.9]]) {
      const p = [x, 0.2 + y * Math.cos(a) * 0.96, s * w * Math.sin(a)];
      spike(A, p, [-0.45, Math.cos(a) * 0.6, s * Math.sin(a) * 0.6], 0.24, RIDGE);
    }
  }
  // the fins: two sails on the back, the tail, one each side, two beneath
  fin(A, [[0.6, 5.2, 0], [-0.9, 5.0, 0], [-2.4, 4.5, 0], [-3.9, 3.8, 0]], [[-0.2, 8.0, 0], [-2.4, 7.9, 0], [-4.2, 7.0, 0], [-5.6, 5.4, 0]]);
  fin(A, [[-5.0, 3.2, 0], [-6.3, 2.7, 0], [-7.6, 2.1, 0]], [[-6.4, 5.0, 0], [-8.2, 4.5, 0], [-9.4, 3.2, 0]]);
  fin(A, [[-10.2, 1.4, 0], [-10.5, 0.9, 0], [-10.6, 0.5, 0], [-10.5, 0.1, 0], [-10.2, -0.4, 0]], [[-13.6, 4.0, 0], [-14.6, 2.2, 0], [-14.2, 0.5, 0], [-14.6, -1.2, 0], [-13.4, -3.0, 0]]);
  for (const s of [-1, 1]) {
    const root = (y) => [0.4, y, s * 4.95];
    fin(A, [root(0.7), root(0.1), root(-0.6), root(-1.3), root(-1.9)], [[-2.4, 2.6, s * 7.4], [-3.7, 1.1, s * 7.8], [-3.6, -0.7, s * 7.8], [-3.4, -2.4, s * 7.2], [-1.6, -3.6, s * 6.4]], 0.24);
    fin(A, [[2.0, -4.3, s * 2.3], [1.0, -4.45, s * 2.3], [0, -4.4, s * 2.3]], [[0.8, -7.2, s * 4.0], [-0.9, -7.0, s * 3.8], [-2.2, -6.0, s * 3.4]], 0.24);
  }
  // the lure: a stalk off the brow, arching forward, and the light
  const stalk = [[5.4, 4.3, 0], [5.3, 6.4, 0], [6.2, 8.0, 0], [8.0, 8.8, 0], [9.6, 8.3, 0], [10.35, 7.0, 0], [LURE[0], LURE[1] + 0.7, 0]];
  for (let i = 0; i + 1 < stalk.length; i++) beam(A, stalk[i], stalk[i + 1], 0.75 - i * 0.09, STALK, TILE.bark);
  A.blob(LURE[0], LURE[1], 0, 0.75, 0.95, 0.75, '#ffd860', TILE.glow, 0.12, 3);
  return A.geometry();
}
