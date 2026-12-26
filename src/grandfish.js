// The great fish of Grander Bay (owner, 2026-12-26, from their six views): a hollow head of grey-blue plate with its mouth wide open, a thick
// lip and fangs, a ringed eye on each cheek, a gill ridge, a middle of timber with strapped bands, a scaled rear that rests on the ground, a
// sail of spines down the back and a fan fin on each side. Inside the mouth: a round sand floor on the lower jaw, wooden tiers rising behind it,
// and doors in the back wall. Her own frame: +x out of the mouth, y from the ground, z to the sides. A: always. D: the dark mood only.
import { TILE } from './textures.js';
import { lite } from './handland.js';

const SKIN = [lite('#7690ac', 1.08), lite('#6b85a2', 1.08), lite('#829bb4', 1.08)], LIP = lite('#8ca6c0', 1.15), RIDGE = lite('#87a2bc', 1.15), DEEP = lite('#566e8a', 1.1);
const PLANK = [lite('#c08a52', 1.6), lite('#ae7a46', 1.6), lite('#cc985e', 1.6)], STRAP = lite('#8a5430', 1.3), WEB = lite('#ccb088', 1.3);
const BONE = lite('#f0e8d0', 1.3), WALL = ['#70402a', '#623624', '#7c4830'], BENCH = [lite('#d0a878', 1.6), lite('#a87c50', 1.35)], SAND = lite('#f4dc9c', 2.0), DARK = '#2a1810';
const N = 16, FLOOR = 1.75;   // the floor of the mouth stands up in the lower jaw, so that it is seen over the lip

const mix = (p, q, t) => [p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t, p[2] + (q[2] - p[2]) * t];
/** a round cross-section at x: middle height cy, half width w, half height h, flat where it meets the ground */
const section = (x, cy, w, h, floor = 0) => Array.from({ length: N }, (_, k) => { const a = k / N * Math.PI * 2; return [x, Math.max(floor, cy + h * Math.cos(a)), w * Math.sin(a)]; });
/** a square timber from p to q */
function beam(A, p, q, t, col, tile = TILE.white) {
  const dx = q[0] - p[0], dy = q[1] - p[1], dz = q[2] - p[2], h = Math.hypot(dx, dz), L = Math.hypot(h, dy);
  A.push(p[0], p[1], p[2], Math.atan2(dx, dz), 1, 1, 1, Math.atan2(h, dy)); A.box(0, -t * 0.3, 0, t, L + t * 0.6, t, col, tile); A.pop();
}
const chain = (A, pts, t, col, closed) => { for (let i = 0; i + (closed ? 0 : 1) < pts.length; i++) beam(A, pts[i], pts[(i + 1) % pts.length], t, col); };
/** the skin between two rings */
function skin(A, a, b, inside, col, tile = TILE.white) {
  A.orient(inside);
  for (let k = 0; k < N; k++) {
    const j = (k + 1) % N;
    A.tri(a[k], b[k], b[j], col(k, 0), tile); A.tri(a[k], b[j], a[j], col(k, 1), tile);
  }
  A.orient(null);
}
/** a spike from its root along d */
function spike(A, p, d, r, col = BONE) {
  const h = Math.hypot(d[0], d[2]), L = Math.hypot(h, d[1]);
  A.push(p[0], p[1], p[2], Math.atan2(d[0], d[2]), 1, 1, 1, Math.atan2(h, d[1])); A.cyl(0, 0, 0, r, 0.02, L, 5, col, TILE.bone); A.pop();
}
// the lip, from the top of the mouth down one side to the front of the lower jaw
const HALF = [[6.8, 10.0, 0], [6.55, 9.55, 2.0], [5.8, 8.35, 3.4], [4.4, 6.5, 4.1], [3.1, 4.3, 4.4], [4.6, 2.5, 4.5], [6.6, 1.2, 3.9], [8.1, 0.8, 2.3], [8.6, 0.75, 0]];
const LIPS = [...HALF, ...HALF.slice(1, 8).reverse().map(([x, y, z]) => [x, y, -z])];

export function grandFish(S) {
  const { A, B, D } = S;
  // ---------------------------------------------------------- the rear (scales) and the timber middle
  const rings = [section(-8.3, 1.3, 1.2, 1.3), section(-7.4, 2.4, 2.8, 2.5), section(-5.6, 3.5, 4.1, 3.8), section(-3.4, 4.5, 4.9, 4.8), section(-1.4, 5.0, 5.3, 5.3), section(1.0, 5.4, 5.4, 5.5)];
  A.orient([-7, 2, 0]); for (let k = 0; k < N; k++) A.tri([-8.8, 1.0, 0], rings[0][k], rings[0][(k + 1) % N], SKIN[k % 3]); A.orient(null);
  for (let i = 0; i < 3; i++) skin(A, rings[i], rings[i + 1], [(rings[i][0][0] + rings[i + 1][0][0]) / 2, 3, 0], (k, t) => SKIN[(i + k + t) % 3]);
  const wooden = (k) => k <= 5 || k >= 10;
  for (let i = 3; i < 5; i++) skin(A, rings[i], rings[i + 1], [(rings[i][0][0] + rings[i + 1][0][0]) / 2, 4, 0], (k) => (wooden(k) ? PLANK[k % 3] : SKIN[k % 3]), TILE.planks);
  for (const i of [3, 4, 5]) { const band = rings[i].map(([x, y, z]) => [x, y + (y - 4.5) * 0.035, z * 1.035]); for (let k = 0; k < N; k++) if (wooden(k) && wooden((k + 1) % N)) beam(A, band[k], band[(k + 1) % N], 0.45, STRAP, TILE.planks); }
  // the scales: low six-sided plates standing on the rear faces
  for (let i = 0; i < 3; i++) for (let k = 0; k < N; k++) for (const t of [0.28, 0.74]) {
    const p = mix(mix(rings[i][k], rings[i + 1][k], t), mix(rings[i][(k + 1) % N], rings[i + 1][(k + 1) % N], t), t < 0.5 ? 0.3 : 0.75);
    if (p[1] < 0.9) continue;
    const ny = p[1] - (2.2 + i), nz = p[2], L = Math.hypot(ny, nz) || 1;
    A.push(p[0], p[1] - ny / L * 0.12, p[2] - nz / L * 0.12, nz < 0 ? Math.PI : 0, 1, 1, 1, Math.acos(Math.max(-1, Math.min(1, ny / L))));
    A.cyl(0, 0, 0, 0.62 + i * 0.1, 0.42 + i * 0.07, 0.22, 6, SKIN[(i + k) % 2 ? 2 : 1]); A.pop();
  }
  // ---------------------------------------------------------- the head: from the middle out to the lip, swelling on the way
  const back = rings[5];
  const half = back.map((p, k) => { const m = mix(p, LIPS[k], 0.52); return [m[0], Math.max(0, 5.4 + (m[1] - 5.4) * 1.12), m[2] * 1.13]; });
  skin(A, back, half, [1.5, 5.2, 0], (k, t) => SKIN[(k + t) % 3]);
  skin(A, half, LIPS, [3.0, 5.0, 0], (k, t) => SKIN[(k * 2 + t + 1) % 3]);
  // the lip: a thick pale rim, and a second ledge inside it
  chain(A, LIPS, 0.95, LIP, true);
  const inner = LIPS.map(([x, y, z]) => [x - 0.35, 4.8 + (y - 4.8) * 0.88, z * 0.86]);
  chain(A, inner, 0.4, DEEP, true);
  // ---------------------------------------------------------- inside: timber walls, doors, tiers and the sand floor
  const throat = section(-0.6, 5.0, 3.7, 4.2, FLOOR);
  A.doubleSided = true;
  for (let k = 0; k < N; k++) {
    const j = (k + 1) % N;
    A.quad(inner[k], inner[j], throat[j], throat[k], WALL[k % 3], TILE.planks);
    A.tri([-0.65, 4.4, 0], throat[k], throat[j], WALL[(k + 1) % 3], TILE.planks);
  }
  for (let k = 4; k < 12; k++) A.tri([3.2, FLOOR, 0], [inner[k][0], FLOOR, inner[k][2]], [inner[k + 1][0], FLOOR, inner[k + 1][2]], BENCH[k % 2], TILE.planks);
  A.tri([3.2, FLOOR, 0], [-0.6, FLOOR, 3.4], [-0.6, FLOOR, -3.4], BENCH[1], TILE.planks); for (const s of [-1, 1]) A.tri([3.2, FLOOR, 0], [-0.6, FLOOR, s * 3.4], [inner[4][0], FLOOR, inner[4][2] * (s > 0 ? 1 : -1)], BENCH[0], TILE.planks);
  A.doubleSided = false;
  for (const k of [2, 4, 12, 14]) beam(A, inner[k], throat[k], 0.3, STRAP);
  chain(A, throat.map(([x, y, z]) => [x + 0.1, y, z]), 0.3, STRAP, true);
  A.box(-0.45, 1.1, 0, 0.2, 4.0, 2.3, STRAP, TILE.planks); A.box(-0.32, 1.1, 0, 0.1, 3.6, 1.8, DARK); A.box(-0.25, 1.1, 0, 0.08, 3.6, 0.1, STRAP);
  A.tri([-0.4, 5.1, 1.15], [-0.4, 6.1, 0], [-0.4, 5.1, -1.15], STRAP);
  for (const s of [-1, 1]) { A.box(-0.45, 2.6, s * 2.5, 0.2, 1.7, 1.0, STRAP, TILE.planks); A.box(-0.32, 2.7, s * 2.5, 0.1, 1.3, 0.62, DARK); A.tri([-0.3, 4.3, s * 2.5 + 0.5], [-0.3, 4.8, s * 2.5], [-0.3, 4.3, s * 2.5 - 0.5], STRAP); }
  A.cyl(5.5, FLOOR - 0.1, 0, 3.0, 3.0, 0.22, 14, SAND, TILE.sand);
  for (let row = 0; row < 4; row++) {   // the tiers, curved round the floor
    const r = 3.3 + row * 0.8, max = Math.asin(Math.min(0.96, (3.9 - row * 0.12) / r)), n = 7;
    for (let i = 0; i < n; i++) {
      const th = -max + (i + 0.5) / n * max * 2;
      A.push(5.5 - Math.cos(th) * r, FLOOR, Math.sin(th) * r, th + Math.PI / 2);
      A.box(0, 0, 0, 2 * max * r / n + 0.06, 0.34 + row * 0.5, 0.72, BENCH[1], TILE.planks); A.box(0, 0.34 + row * 0.5, 0, 2 * max * r / n + 0.08, 0.12, 0.82, BENCH[0], TILE.planks);
      A.pop();
    }
  }
  // ---------------------------------------------------------- the fangs: long ones hung from the upper lip, short ones round the lower
  for (const s of [-1, 1]) {
    spike(A, [6.55, 9.3, s * 1.35], [0.15, -2.3, -s * 0.05], 0.45);
    spike(A, [6.05, 8.55, s * 2.85], [0.12, -1.65, -s * 0.15], 0.34);
    spike(A, [5.0, 7.1, s * 3.55], [0.25, -0.7, -s * 0.15], 0.2);
    for (const [p, h] of [[[8.55, 1.15, 0.95], 1.25], [[8.0, 1.2, 2.35], 0.95], [[7.0, 1.45, 3.5], 1.15], [[5.7, 2.1, 4.1], 0.8], [[4.4, 2.85, 4.25], 0.65]]) spike(A, [p[0], p[1], s * p[2]], [0.05, h, -s * 0.12], h * 0.26);
  }
  // ---------------------------------------------------------- face: ringed eyes, nostrils, the gill ridge
  for (const s of [-1, 1]) {
    A.push(3.9, 8.9, s * 4.45, 0, 1, 1, 1, s * (Math.PI / 2 - 0.34));
    A.cyl(0, -0.2, 0, 1.3, 1.15, 0.6, 9, RIDGE, TILE.stone); A.cyl(0, 0.4, 0, 0.95, 0.85, 0.25, 9, DEEP); A.cyl(0, 0.65, 0, 0.68, 0.42, 0.34, 7, SKIN[2], TILE.stone); A.pop();
    A.push(5.9, 10.55, s * 0.9, s * 0.4); A.box(0, 0, 0, 0.42, 0.14, 0.22, '#34404c'); A.pop();
    chain(A, [[1.7, 10.75, s * 1.7], [2.3, 9.6, s * 4.1], [1.9, 7.6, s * 5.6], [1.7, 5.6, s * 6.0], [2.3, 3.8, s * 5.85], [3.7, 2.4, s * 5.35], [5.6, 1.2, s * 4.6], [7.7, 0.65, s * 3.0]], 0.72, RIDGE);
  }
  // ---------------------------------------------------------- the sail on her back and the fan on each side
  const fan = (roots, tips, rib) => {
    A.doubleSided = true;
    for (let i = 0; i + 1 < tips.length; i++) {
      const m = mix(mix(tips[i], tips[i + 1], 0.5), mix(roots[i], roots[i + 1], 0.5), 0.16);   // the web dips between the spines
      A.tri(roots[i], tips[i], m, WEB, TILE.sail); A.tri(roots[i], m, roots[i + 1], WEB, TILE.sail); A.tri(roots[i + 1], m, tips[i + 1], WEB, TILE.sail);
    }
    A.doubleSided = false;
    for (let i = 0; i < tips.length; i++) { beam(A, roots[i], tips[i], rib, SKIN[1]); spike(A, tips[i], [(tips[i][0] - roots[i][0]) * 0.18, (tips[i][1] - roots[i][1]) * 0.18, (tips[i][2] - roots[i][2]) * 0.18], rib * 0.7, RIDGE); }
  };
  fan([[2.6, 10.6, 0], [0.4, 10.6, 0], [-1.6, 10.0, 0], [-3.6, 9.1, 0], [-5.4, 7.6, 0], [-7.0, 5.4, 0]],
    [[1.6, 13.2, 0], [-1.4, 14.2, 0], [-4.0, 13.6, 0], [-6.4, 12.2, 0], [-8.2, 10.0, 0], [-9.4, 7.2, 0]], 0.34);
  for (const s of [-1, 1]) {
    const root = (y) => [0.9, y, s * 5.5];
    fan([root(4.6), root(4.1), root(3.5), root(2.9), root(2.3)], [[-2.6, 6.3, s * 7.0], [-4.0, 5.0, s * 7.5], [-4.3, 3.5, s * 7.6], [-3.8, 2.0, s * 7.4], [-2.4, 0.8, s * 6.9]], 0.3);
    beam(A, [0.9, 2.0, s * 5.5], [0.9, 4.9, s * 5.5], 0.6, RIDGE);
  }
  // ---------------------------------------------------------- the boulders she rests on
  for (const [x, z, k] of [[-7.4, 3.2, 1.3], [-5.2, 4.6, 1.5], [-2.6, 5.5, 1.3], [-0.2, 5.8, 1.6], [2.4, 5.8, 1.1], [-8.6, 0.8, 1.2]]) for (const s of [-1, 1]) B.blob(x, k * 0.45, s * z, k, k * 0.75, k * 0.95, [lite('#bcb4a4', 1.35), lite('#a8a094', 1.35)][Math.round(k * 10) % 2], TILE.stone, 0.3, Math.round(x * 9 + s * 40 + 90));
  // the dark mood: planks gone from her middle, the doors standing open
  for (const s of [-1, 1]) { D.box(-2.2, 5.6, s * 5.25, 1.4, 1.1, 0.12, '#100a08'); D.box(-0.5, 7.4, s * 4.75, 1.0, 0.7, 0.12, '#100a08'); }
  D.box(-0.18, 1.1, 0, 0.06, 3.7, 2.0, '#050302');
}
