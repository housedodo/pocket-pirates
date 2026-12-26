// The other three leviathans (owner, 2026-12-26, from their three design sheets; systems/leviathans.js): the kraken, the great shark and the
// colossal crab, in the manner of the great anglerfish (anglerfish.js): +x out of the head, y from the water the body is built round, z to the
// sides. Each comes as a group of meshes so it can move: move(group, t, k) sways arms, works jaws and tail or lifts claws, k 0..1 how roused it
// is (the kraken also takes how far it is up and whether it lies dead). The trophy of each is what hangs at its harbour for good.
import * as THREE from 'three';
import { Builder } from './builder.js';
import { TILE } from './textures.js';
import { mats } from './psx.js';

const mesh = (A) => new THREE.Mesh(A.geometry(), mats.props);
const clean = () => { const A = new Builder(); A.grime = 0.05; return A; };
const add = (p, q, k = 1) => [p[0] + q[0] * k, p[1] + q[1] * k, p[2] + q[2] * k];
const sub = (p, q) => [p[0] - q[0], p[1] - q[1], p[2] - q[2]];
const mid = (p, q) => [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2, (p[2] + q[2]) / 2];
const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const unit = (a) => { const l = Math.hypot(a[0], a[1], a[2]) || 1; return [a[0] / l, a[1] / l, a[2] / l]; };

/** a straight tapering piece from p to q */
const beam = (A, p, q, r0, r1, col, segs = 5, tile = TILE.white) => {
  const dx = q[0] - p[0], dy = q[1] - p[1], dz = q[2] - p[2], h = Math.hypot(dx, dz), L = Math.hypot(h, dy);
  A.push(p[0], p[1], p[2], Math.atan2(dx, dz), 1, 1, 1, Math.atan2(h, dy)); A.cyl(0, -r0 * 0.15, 0, r0, r1, L + r0 * 0.3, segs, col, tile); A.pop();
};
/** one skin along a path, its thickness at each point from `radii`. col(side, segment, up): `up` is 1 on the path's upper side, -1 under it.
 *  Returns the rings' frames, for what grows on it */
function tube(A, pts, radii, n, col, ref = [0, 0, 1]) {
  const frames = pts.map((p, i) => {
    const t = unit(sub(pts[Math.min(pts.length - 1, i + 1)], pts[Math.max(0, i - 1)]));
    const u = unit(cross(ref, t)), v = cross(t, u);
    return { p, u, v, r: radii[i], ring: Array.from({ length: n }, (_, k) => { const a = (k + 0.5) / n * Math.PI * 2; return add(add(p, u, Math.cos(a) * radii[i]), v, Math.sin(a) * radii[i]); }) };
  });
  for (let i = 0; i + 1 < frames.length; i++) {
    const a = frames[i].ring, b = frames[i + 1].ring;
    A.orient(mid(pts[i], pts[i + 1]));
    for (let k = 0; k < n; k++) { const j = (k + 1) % n, c = col(k, i, Math.cos((k + 1) / n * Math.PI * 2)); A.tri(a[k], b[k], b[j], c); A.tri(a[k], b[j], a[j], c); }
  }
  for (const [f, q] of [[frames[0], pts[1]], [frames[frames.length - 1], pts[pts.length - 2]]]) {   // closed at both ends
    A.orient(q);
    for (let k = 0; k < n; k++) A.tri(f.ring[k], f.ring[(k + 1) % n], f.p, col(k, 0, 0));
  }
  A.orient(null);
  return frames;
}
/** a fin or a blade: an outline, swollen by `t` in the middle */
function plate(A, pts, t, col) {
  const c = pts.reduce((s, p) => add(s, p, 1 / pts.length), [0, 0, 0]);
  const nrm = unit(cross(sub(pts[1], pts[0]), sub(pts[pts.length - 1], pts[0])));
  A.orient(c);
  for (const s of [-1, 1]) { const top = add(c, nrm, s * t); for (let i = 0; i < pts.length; i++) A.tri(top, pts[i], pts[(i + 1) % pts.length], col); }
  A.orient(null);
}

// ------------------------------------------------------------ the kraken: eight arms standing out of the sea, and no more of it to be seen
// (owner, 2026-12-26, their picture and rig): KrakenRoot (at the waterline) > ArmPivot_0..7 (yaw round the middle) > Seg_0 > .. > Seg_4,
// each segment the child of the one below, so a bend carries on to the tip. An arm bends in its own x/y plane; a positive bend curls it
// toward the middle, the side its suckers are on.
const HIDE = ['#8c2c3e', '#7c2536', '#9a3547'], PALE = '#d4747a', SUCK = '#f2b8b0', PIT = '#c25a68', FOAM = ['#eef4f4', '#d8e8ea'];
/** [length, radius at the root, radius at the far end] */
const SEGS = [[2, 0.9, 0.75], [2, 0.75, 0.6], [1.8, 0.6, 0.42], [1.6, 0.42, 0.25], [1.2, 0.25, 0.08]];
const SIZE = 2.2;   // the whole rig, against the ship: an arm stands about 19 long
/** the shapes of the owner's picture: the bend at each of the five joints, and how far under the water the root is */
const POSE = {
  rear: { bend: [-0.12, -0.3, 0.4, 0.85, 1.35], sink: 0.8 },    // tall, its end hooked over
  curl: { bend: [-0.2, 0.5, 0.95, 1.3, 1.5], sink: 2.6 },       // a tight coil, low on the water
  arch: { bend: [-0.45, 0.75, 1.0, 0.95, 0.7], sink: 1.2 },     // up and over, back into the sea
  snake: { bend: [-1.45, -0.22, 0.12, 0.3, 0.75], sink: 0.15 },  // lying along the top, the tip lifted
};
/** [pose, distance from the middle, turn off the even eighth, size]: no two alike, so it is never a ring */
const ARMS = [['rear', 5.4, 0.1, 1.15], ['snake', 4.6, -0.2, 1], ['arch', 6.2, 0.15, 0.95], ['curl', 7, -0.05, 1], ['rear', 4.4, -0.18, 0.9], ['arch', 5, 0.22, 1.05], ['curl', 6.4, -0.12, 0.9], ['snake', 5.6, 0.08, 1.1]];
/** one segment, standing on its own origin along +y: six flat sides, the inner two pale, two staggered rows of suckers */
function segment(i) {
  const A = clean(), [len, r0, r1] = SEGS[i], N = 6, lap = r0 * 0.28;   // it runs a little past both joints, so a bend never gapes
  const at = (k, y, r) => { const a = (k + 0.5) / N * Math.PI * 2 + Math.PI / 6; return [Math.cos(a) * r, y, Math.sin(a) * r]; };
  const rows = [[-lap, r0 * 0.92], [len * 0.45, (r0 + r1) / 2 * 1.08], [len + lap * 0.6, r1 * 0.95]];
  for (let j = 0; j < 2; j++) {
    A.orient([0, (rows[j][0] + rows[j + 1][0]) / 2, 0]);
    for (let k = 0; k < N; k++) {
      const p = at(k, rows[j][0], rows[j][1]), q = at(k + 1, rows[j][0], rows[j][1]), u = at(k, rows[j + 1][0], rows[j + 1][1]), v = at(k + 1, rows[j + 1][0], rows[j + 1][1]);
      const inner = (p[0] + q[0]) / 2 < -rows[j][1] * 0.6;
      A.tri(p, q, v, inner ? PALE : HIDE[(i + j + k) % 3]); A.tri(p, v, u, inner ? PALE : HIDE[(i + k + 2) % 3]);
    }
  }
  A.orient([0, len / 2, 0]);
  for (let k = 0; k < N; k++) { A.tri(at(k, -lap, r0 * 0.92), at(k + 1, -lap, r0 * 0.92), [0, -lap, 0], HIDE[1]); A.tri(at(k, rows[2][0], rows[2][1]), at(k + 1, rows[2][0], rows[2][1]), [0, rows[2][0], 0], i === 4 ? HIDE[2] : HIDE[0]); }
  A.orient(null);
  const n = i === 4 ? 2 : 3;
  for (let j = 0; j < n; j++) for (const side of [-1, 1]) {
    const f = (j + (side > 0 ? 0.3 : 0.72)) / n, y = f * len, r = r0 + (r1 - r0) * f, c = [-r * 0.82, y, side * r * 0.36], o = unit([-1, 0, side * 0.3]);
    beam(A, c, add(c, o, r * 0.3), r * 0.34, r * 0.28, SUCK, 6); beam(A, add(c, o, r * 0.28), add(c, o, r * 0.34), r * 0.13, r * 0.1, PIT, 4);
  }
  return A.geometry();
}
/** broken water where an arm goes through the top: a few uneven lumps */
function foam(seed, r) {
  const A = clean();
  for (let i = 0; i < 16; i++) {   // low froth close in, and a few drops thrown higher
    const a = i * 2.4 + seed, d = r * (1.0 + ((i * 7 + seed) % 5) * 0.26), w = r * (0.45 + ((i * 3 + seed) % 4) * 0.22);
    A.box(Math.cos(a) * d, -0.15, Math.sin(a) * d * 0.8, w, 0.3 + ((i + seed) % 3) * 0.16, w * 0.7, FOAM[i % 2], TILE.white);
    if (i % 4 === 1) A.box(Math.cos(a) * d * 1.1, 0.55 + ((i + seed) % 3) * 0.25, Math.sin(a) * d, r * 0.2, r * 0.2, r * 0.2, FOAM[0], TILE.white);
  }
  return mesh(A);
}
export function makeKraken() {
  const root = new THREE.Group(); root.name = 'KrakenRoot'; root.scale.setScalar(SIZE);
  const geo = SEGS.map((_, i) => segment(i));
  const arms = ARMS.map(([kind, dist, off, size], i) => {
    const a = i / 8 * Math.PI * 2 + off, pivot = new THREE.Group(); pivot.name = `ArmPivot_${i}`;
    pivot.position.set(Math.cos(a) * dist, 0, Math.sin(a) * dist); pivot.rotation.y = -a; pivot.scale.setScalar(size); root.add(pivot);
    let at = pivot;
    const segs = SEGS.map((_, j) => { const m = new THREE.Mesh(geo[j], mats.props); m.name = `Seg_${j}`; m.position.y = j ? SEGS[j - 1][0] : 0; at.add(m); at = m; return m; });
    // where this shape goes through the water, walked out from the root: foam there
    let x = 0, y = -POSE[kind].sink * size, turn = 0; const splashes = [];
    SEGS.forEach(([len, r0, r1], j) => {
      turn += POSE[kind].bend[j];
      const nx = x - Math.sin(turn) * len * size, ny = y + Math.cos(turn) * len * size;
      if ((y < 0) !== (ny < 0)) { const f = y / (y - ny), m = foam(i * 3 + splashes.length, (r0 + r1) / 2 * size), px = x + (nx - x) * f;
        m.position.set(pivot.position.x + Math.cos(a) * px, 0, pivot.position.z + Math.sin(a) * px); m.rotation.y = -a; root.add(m); splashes.push(m); }
      x = nx; y = ny;
    });
    return { kind, size, pivot, segs, splashes, yaw: -a };
  });
  const mix = (a, b, f) => a + (b - a) * f;
  const spot = new THREE.Vector3();
  /** k: how roused it is (the arms stand up and thrash); rise: 0 all of it under, 1 up; flat: 1 dead, lying on the water;
   *  sea(x, z): how high the water stands there, so the splashes ride on it */
  root.userData.move = (t, k = 0.3, rise = 1, flat = 0, sea = null) => {
    root.updateMatrixWorld();
    const up = Math.max(0, Math.min(1, (k - 0.3) / 0.7));
    arms.forEach((m, i) => {
      const P = POSE[m.kind], lift = up * (i % 2 ? 0.75 : 0.45), F = POSE.snake;
      m.segs.forEach((s, j) => {
        const bend = mix(mix(P.bend[j], POSE.rear.bend[j], lift), F.bend[j], flat);
        const sway = Math.sin(t * (0.9 + k * 1.8) - j * 0.75 + i * 1.7) * (0.04 + k * 0.1) * (0.4 + j * 0.3) * (1 - flat * 0.7);
        s.rotation.z = bend + sway;
        s.rotation.x = Math.sin(t * (0.6 + k) - j * 0.6 + i * 2.3) * (0.03 + k * 0.05) * (1 - flat);
      });
      m.pivot.rotation.y = m.yaw + Math.sin(t * 0.35 + i * 1.3) * 0.12 * (1 - flat);
      m.pivot.position.y = -mix(mix(P.sink, POSE.rear.sink, lift), F.sink, flat) * m.size + Math.sin(t * 0.6 + i * 1.7) * 0.18 - (1 - rise) * 7;
      for (const w of m.splashes) {
        w.visible = rise > 0.6 && !flat; w.scale.setScalar(1 + Math.sin(t * 3 + i) * 0.07 + up * 0.25);
        if (sea) { w.getWorldPosition(spot); w.position.y = (sea(spot.x, spot.z) + 0.1 - root.position.y) / SIZE; }
      }
    });
  };
  root.userData.move(0, 0, 1, 1);
  return root;
}

// ------------------------------------------------------------ the great shark: a deep slate body, white belly, a tall ragged fin, somebody's harpoon
const BACK = ['#55697b', '#4e6173', '#5c7082'], BELLY = ['#e2e5e6', '#d4d8da'], FIN = '#4a5d6e', GUM = '#b86468', MAW = '#57202a', TOOTH = '#f4f0e2', SCAR = '#c8bcb4';
/** [x, centre height, half height, half width] from the root of the tail to the snout */
const BODY = [[-9, 0, 0.95, 0.75], [-6.5, 0, 1.9, 1.5], [-3, 0.1, 3.2, 2.6], [1, 0.2, 4.2, 3.4], [4.5, 0.25, 4.35, 3.6], [8, 0.3, 3.7, 3.3], [11, 0.55, 2.75, 2.6], [13.6, 0.35, 1.75, 1.7], [15.8, 0.05, 0.3, 0.35]];
const bodyAt = (x) => {
  let i = 0; while (i < BODY.length - 2 && BODY[i + 1][0] < x) i++;
  const a = BODY[i], b = BODY[i + 1], f = (x - a[0]) / (b[0] - a[0]);
  return [1, 2, 3].map((j) => a[j] + (b[j] - a[j]) * f);
};
/** a point on the flank: x along, height y (held within the body there), side s */
const flank = (x, y, s, out = 0.06) => { const [cy, h, w] = bodyAt(x), c = Math.max(-0.98, Math.min(0.98, (y - cy) / h)); return [x, y, s * (w * Math.sqrt(1 - c * c) + out)]; };
/** where the white of the belly ends: low at the tail, up to the jaw at the head */
const belly = (x) => (x < -3 ? 0.1 : x < 5 ? 0.1 - (x + 3) * 0.14 : -1.02 + (x - 5) * 0.2);
const MOUTH_FROM = 7.6, ROOF = -0.55;   // ahead of here the head is flat underneath: the roof of the mouth
function sharkBody(A) {
  const N = 16, xs = [-9, -7.5, -6, -4.5, -3, -1, 1, 2.8, 4.5, 6.2, MOUTH_FROM, 9.2, 11, 12.4, 13.6, 14.8, 15.8];
  const ring = (x) => { const [cy, h, w] = bodyAt(x); return Array.from({ length: N }, (_, k) => { const a = k / N * Math.PI * 2, y = cy + h * Math.cos(a); return [x, x >= MOUTH_FROM ? Math.max(ROOF - (x - MOUTH_FROM) * 0.015, y) : y, w * Math.sin(a)]; }); };
  for (let i = 0; i + 1 < xs.length; i++) {
    const a = ring(xs[i]), b = ring(xs[i + 1]), x = (xs[i] + xs[i + 1]) / 2;
    A.orient([x, bodyAt(x)[0] + 0.4, 0]);
    for (let k = 0; k < N; k++) {
      const j = (k + 1) % N;
      for (const [p, q, r, h] of [[a[k], b[k], b[j], 0], [a[k], b[j], a[j], 1]]) {
        const y = (p[1] + q[1] + r[1]) / 3, roof = xs[i] >= MOUTH_FROM && y < ROOF + 0.12;   // the torn edge of the white comes of the facets
        A.tri(p, q, r, roof ? MAW : y < belly(x) + ((i + k + h) % 3 - 1) * 0.08 ? BELLY[(i + k) % 2] : BACK[(i + (k >> 1) + h) % 3]);
      }
    }
  }
  A.orient([0, 0, 0]); const end = ring(-9); for (let k = 0; k < N; k++) A.tri(end[k], end[(k + 1) % N], [-9, 0, 0], BACK[0]);
  A.orient(null);
}
const tooth = (A, p, dir, len, r) => beam(A, p, add(p, dir, len), r, 0.02, TOOTH, 3, TILE.bone);
/** the lower jaw, a mesh of its own so it can gape: the hinge at its origin, +x to the chin */
function sharkJaw() {
  const A = clean();
  const secs = [[-0.6, -1.3, 1.9, 2.9], [2.2, -1.15, 1.35, 2.35], [4.8, -0.85, 0.85, 1.5], [6.6, -0.5, 0.3, 0.45]], N = 12;
  const ring = ([x, cy, h, w]) => Array.from({ length: N }, (_, k) => { const a = k / N * Math.PI * 2; return [x, Math.min(-0.12, cy + h * Math.cos(a)), w * Math.sin(a)]; });
  for (let i = 0; i + 1 < secs.length; i++) {
    const a = ring(secs[i]), b = ring(secs[i + 1]);
    A.orient([(secs[i][0] + secs[i + 1][0]) / 2, -0.8, 0]);
    for (let k = 0; k < N; k++) { const j = (k + 1) % N, top = a[k][1] > -0.2 && a[j][1] > -0.2; A.quad(a[k], b[k], b[j], a[j], top ? MAW : BELLY[(i + k) % 2]); }
  }
  A.orient([3, -0.8, 0]); const tip = ring(secs[3]); for (let k = 0; k < N; k++) A.tri(tip[k], tip[(k + 1) % N], [6.9, -0.4, 0], BELLY[0]);
  A.orient(null);
  for (const s of [-1, 1]) {
    tube(A, [[0.2, -0.2, s * 2.55], [2.4, -0.15, s * 2.05], [4.8, -0.12, s * 1.25], [6.4, -0.15, s * 0.3]], [0.24, 0.22, 0.2, 0.16], 5, () => GUM);
    for (let i = 0; i < 7; i++) { const x = 1 + i * 0.83; tooth(A, [x, -0.1, s * (2.45 - i * 0.31)], [0.08, 1, -s * 0.12], 0.95 - i * 0.04, 0.3); }
  }
  for (const z of [-0.3, 0.3]) tooth(A, [6.45, -0.15, z], [0.2, 1, 0], 0.7, 0.24);
  return mesh(A);
}
export function makeShark() {
  const g = new THREE.Group(), A = clean();
  sharkBody(A);
  // the fin they see: tall, swept back, its trailing edge torn
  plate(A, [[5, 4.1, 0], [1.6, 7.6, 0], [-1.4, 10.4, 0], [-2.6, 11, 0], [-2.1, 9.2, 0], [-1.3, 8.4, 0], [-2.5, 7.8, 0], [-1.9, 6, 0], [-2.7, 5.2, 0], [-2.4, 3.2, 0]], 0.6, FIN);
  plate(A, [[-5, 2.2, 0], [-7.4, 4, 0], [-7.6, 2.6, 0], [-8.2, 1.2, 0]], 0.25, FIN);
  plate(A, [[-5.6, -1.9, 0], [-8, -3.4, 0], [-7.8, -1.4, 0]], 0.2, FIN);
  for (const s of [-1, 1]) {
    plate(A, [[6.8, -1.9, s * 2.7], [3.2, -3.9, s * 6.6], [-1.6, -5.6, s * 11], [-0.8, -4.2, s * 7.8], [1.4, -2.4, s * 3.6], [2.2, -1.5, s * 2.8]], 0.35, FIN);
    // five gill slits
    for (let i = 0; i < 5; i++) { const x = 7 - i * 0.75; beam(A, flank(x + 0.2, 1.7, s), flank(x + 0.05, 0.2, s), 0.11, 0.11, '#202c36'); beam(A, flank(x + 0.05, 0.2, s), flank(x - 0.3, -1.1, s), 0.11, 0.06, '#202c36'); }
    // a small black eye with a light in it
    const e = flank(11.8, 1.45, s, 0.02); A.blob(e[0], e[1], e[2], 0.5, 0.46, 0.28, '#101418', TILE.white, 0.04, 2); A.box(e[0] + 0.14, e[1] + 0.08, e[2] + s * 0.26, 0.15, 0.15, 0.08, '#f0f4f8', TILE.white);
    // the upper jaw: a line of gum and its big uneven teeth
    tube(A, [[8, -0.6, s * 3], [11, -0.65, s * 2.4], [13.6, -0.7, s * 1.55], [15.4, -0.45, s * 0.35]], [0.26, 0.24, 0.2, 0.16], 5, () => GUM);
    for (let i = 0; i < 8; i++) { const x = 8.7 + i * 0.85, w = bodyAt(x)[2]; tooth(A, [x, -0.62, s * (w * 0.9 - 0.12)], [0.05, -1, -s * 0.08], 1.25 - (i % 3) * 0.28, 0.34); }
  }
  for (const z of [-0.35, 0.35]) tooth(A, [15.2, -0.55, z], [0.15, -1, 0], 0.8, 0.26);
  A.box(MOUTH_FROM + 0.1, -2.2, 0, 0.3, 1.7, 5.2, MAW, TILE.white);   // the back of the throat
  // old pale scars
  for (const [x, y, s, dx, dy] of [[2.4, 2.9, 1, 2.1, -1.3], [3.4, 2.8, 1, -1, -1.4], [-2.6, 1.6, 1, 1.8, 0.9], [-0.8, 2.2, -1, 2, -1.2], [8, 2.4, -1, 1.6, -0.8], [-4.6, 0.9, -1, 1.4, 0.8], [0.4, 3.4, 1, 1.5, 0.4]]) beam(A, flank(x, y, s), flank(x + dx, y + dy, s), 0.14, 0.05, SCAR);
  // somebody's broken harpoon, still in its back, the line trailing from it
  const root = [-1.2, 3.2, -1.6], end = [-3.9, 8.2, -4.6], along = (k) => add(root, sub(end, root), k);
  beam(A, root, end, 0.27, 0.27, '#7a5430', 5, TILE.bark); beam(A, along(0.7), along(0.86), 0.42, 0.42, '#b89c6c', 6, TILE.rope);
  tube(A, [along(0.78), [-4.7, 6.6, -4.6], [-5.6, 4.4, -4.1], [-7.8, 3, -3.2]], [0.11, 0.11, 0.11, 0.08], 4, () => '#b89c6c', [1, 0, 0]);
  g.add(mesh(A));
  const jaw = sharkJaw(); jaw.position.set(8.3, -0.75, 0); g.add(jaw);
  const T = clean();
  tube(T, [[0.3, 0, 0], [-2.4, 0.1, 0], [-4.4, 0.25, 0]], [0.95, 0.6, 0.35], 8, (k, i, up) => (up < -0.4 ? BELLY[i % 2] : BACK[(i + k) % 3]));
  plate(T, [[-2.8, 0.4, 0], [-5.6, 4.2, 0], [-8.8, 7.6, 0], [-7.2, 3.6, 0], [-5.4, 0.3, 0]], 0.4, FIN);
  plate(T, [[-3, 0, 0], [-5.4, 0.2, 0], [-6.2, -2, 0], [-7.6, -4.4, 0], [-4.8, -2.4, 0]], 0.3, FIN);
  const tail = mesh(T); tail.position.x = -9; g.add(tail);
  g.userData.move = (t, k = 0.3) => {
    tail.rotation.y = Math.sin(t * (2.4 + k * 6)) * (0.22 + k * 0.2);
    jaw.rotation.z = -(0.04 + Math.max(0, k - 0.5) * 1.1 + Math.max(0, Math.sin(t * 2.2)) * 0.1 * k);   // shut while it cruises, gaping when it charges
  };
  return g;
}

// ------------------------------------------------------------ the colossal crab: an isle of a shell, two great claws, eight legs
const SHELL = ['#b35a32', '#a4502e', '#c0683a'], SAND = ['#d9c79c', '#ccb78a'], MOSS = ['#5f7a45', '#6b8a4c'], ROCK = ['#8b909a', '#a0a4ae'], TIP = '#55301f';
/** the shell's rings, from the underside's edge to the crown: [spread, height] */
const DOME = [[0.9, -0.7], [1, 0.5], [0.86, 2.3], [0.62, 3.9], [0.34, 4.9]];
const RIM = [[1, 0], [0.93, 0.34], [0.7, 0.72], [0.3, 0.98], [-0.14, 1], [-0.62, 0.82], [-0.94, 0.42], [-1, 0], [-0.94, -0.42], [-0.62, -0.82], [-0.14, -1], [0.3, -0.98], [0.7, -0.72], [0.93, -0.34]];   // a broad six-sided back
const AX = 8.6, AZ = 11.6, CROWN = 5.4;
const domeY = (x, z) => { const r = Math.min(1, Math.hypot(x / AX, z / AZ)); return r > 0.86 ? 2.3 - (r - 0.86) * 12 : r > 0.62 ? 3.9 - (r - 0.62) * 6.7 : r > 0.34 ? 4.9 - (r - 0.34) * 3.6 : CROWN - r * 1.5; };
function crabShell(A) {
  const rows = DOME.map(([r, y]) => RIM.map(([x, z]) => [x * AX * r, y, z * AZ * r]));
  const patch = (j, k) => ((k * 5 + j * 3) % 7 < 2 && j > 0 ? MOSS[(j + k) % 2] : SHELL[(j + k) % 3]);
  for (let j = 0; j + 1 < rows.length; j++) {
    A.orient([0, -1, 0]);
    for (let k = 0; k < RIM.length; k++) { const m = (k + 1) % RIM.length; A.tri(rows[j][k], rows[j][m], rows[j + 1][m], patch(j, k)); A.tri(rows[j][k], rows[j + 1][m], rows[j + 1][k], patch(j, k + 3)); }
  }
  const top = rows[rows.length - 1];
  A.orient([0, -1, 0]); for (let k = 0; k < RIM.length; k++) A.tri(top[k], top[(k + 1) % RIM.length], [0, CROWN, 0], patch(4, k + 1));
  // the pale underside, in plates
  const low = RIM.map(([x, z]) => [x * AX * 0.55, -3.4, z * AZ * 0.55]);
  A.orient([0, 1, 0]);
  for (let k = 0; k < RIM.length; k++) { const m = (k + 1) % RIM.length; A.quad(rows[0][k], rows[0][m], low[m], low[k], SAND[k % 2]); A.tri(low[k], low[m], [1, -4.2, 0], SAND[(k + 1) % 2]); }
  A.orient(null);
  // the spiked rim: two teeth to each side of the back
  for (let k = 0; k < RIM.length; k++) {
    const p = rows[1][k], q = rows[1][(k + 1) % RIM.length];
    for (const f of [0.02, 0.52]) {
      const a = add(p, sub(q, p), f), b = add(p, sub(q, p), f + 0.4), m = mid(a, b), o = unit([m[0] / AX, 0, m[2] / AZ]);
      plate(A, [a, add(add(m, o, 1.5), [0, 0.45, 0]), b, add(m, [0, -0.5, 0])], 0.2, SHELL[2]);
    }
  }
}
function crabGrowth(A) {
  // grey boulders
  for (const [x, z, r] of [[-3.6, -3.2, 2.1], [-1.2, 4.8, 1.8], [2.8, -6.2, 1.4], [-5.2, 3, 1.3], [1.6, 7.6, 1.1], [3.6, 1.8, 0.9]]) A.blob(x, domeY(x, z) + r * 0.35, z, r, r * 0.8, r * 0.92, ROCK[r > 1.5 ? 0 : 1], TILE.white, 0.22, Math.round(x * 7 + z));
  // moss, and clusters of barnacles
  for (let i = 0; i < 18; i++) { const a = i * 2.39, r = 0.18 + (i % 7) * 0.1, x = Math.cos(a) * r * AX, z = Math.sin(a) * r * AZ; A.blob(x, domeY(x, z) - 0.05, z, 1.1 + (i % 3) * 0.4, 0.28, 1.2 + (i % 2) * 0.6, MOSS[i % 2], TILE.white, 0.35, i); }
  for (const [cx, cz] of [[3.6, -2.6], [-2, 1.2], [4.6, 4.6], [-4.6, -6.4]]) for (let i = 0; i < 5; i++) {
    const x = cx + Math.cos(i * 1.9) * (i ? 0.9 : 0), z = cz + Math.sin(i * 1.9) * (i ? 1 : 0), y = domeY(x, z), r = i ? 0.42 : 0.6;
    A.cyl(x, y - 0.1, z, r, r * 0.6, 0.55, 6, '#e4dabc', TILE.white); A.cyl(x, y + 0.4, z, r * 0.3, r * 0.26, 0.1, 5, '#57463a', TILE.white);
  }
  // a dead bush at the back
  const b = [-4.4, domeY(-4.4, -0.6), -0.6], t = add(b, [-0.3, 2.6, 0.2]);
  beam(A, b, t, 0.36, 0.2, '#6a4a34', 5, TILE.bark);
  for (const [dx, dy, dz] of [[-1.5, 1.7, -0.4], [1.2, 1.9, 0.5], [0.1, 2.5, -1], [-0.5, 1.6, 1.5]]) { const m = add(t, [dx * 0.6, dy * 0.6, dz * 0.6]); beam(A, t, m, 0.18, 0.12, '#6a4a34', 4, TILE.bark); beam(A, m, add(t, [dx, dy, dz]), 0.12, 0.04, '#7a583c', 3, TILE.bark); beam(A, m, add(m, [dz * 0.4, 0.8, -dx * 0.4]), 0.08, 0.03, '#7a583c', 3, TILE.bark); }
  // a lost oar lying across the top
  const h = [-2.4, CROWN + 0.9, -1.4], e = [4.4, domeY(4.4, 3.6) + 0.7, 3.6], at = (k) => add(h, sub(e, h), k);
  beam(A, h, at(0.74), 0.32, 0.32, '#c8945a', 5, TILE.bark); beam(A, at(-0.04), at(0.03), 0.34, 0.34, '#6a4a34', 5, TILE.bark);
  const side = unit(cross(sub(e, h), [0, 1, 0]));
  plate(A, [add(at(0.7), side, 0.22), add(at(0.86), side, 0.9), add(at(1.08), side, 0.75), add(at(1.08), side, -0.75), add(at(0.86), side, -0.9), add(at(0.7), side, -0.22)], 0.2, '#c8945a');
}
function crabFace(A) {
  // eyes on short stalks
  for (const s of [-1, 1]) {
    tube(A, [[7.4, 1, s * 2], [8.5, 2.3, s * 2.3], [8.9, 3.4, s * 2.5]], [0.62, 0.45, 0.42], 6, () => SHELL[1]);
    A.blob(9.05, 3.8, s * 2.55, 0.62, 0.66, 0.62, '#1c1214', TILE.white, 0.05, 3); A.box(9.6, 3.9, s * 2.6, 0.1, 0.2, 0.2, '#f0e8e0', TILE.white);
  }
  // the mouth: two upright pale plates, and the little arms before it
  for (const s of [-1, 1]) {
    plate(A, [[7.9, 0.2, s * 0.15], [7.9, 0.2, s * 2.1], [7.5, -1.4, s * 2.3], [7.6, -3, s * 1.2], [8.1, -2.6, s * 0.15]], 0.45, SAND[0]);
    tube(A, [[7.6, -0.4, s * 3], [8.8, -1.5, s * 2.1], [8.7, -3, s * 0.9]], [0.6, 0.45, 0.14], 5, () => SAND[1]);
  }
  tube(A, [[7.9, 0.45, -3], [8.4, 0.2, 0], [7.9, 0.45, 3]], [0.3, 0.45, 0.3], 5, () => SHELL[1], [1, 0, 0]);
}
/** one claw, rooted at the origin: the arm out to the side, then the great hand bending in across the front */
function claw(s) {
  const A = clean();
  const p = (x, y, z) => [x, y, z * s];
  tube(A, [p(0, 0, 0), p(2.4, 0.5, 2.6), p(4.4, 0.9, 3.8)], [1.3, 1.5, 1.2], 6, (k, i) => SHELL[(i + k) % 3]);
  A.blob(4.5, 0.9, s * 3.8, 1.5, 1.5, 1.5, SHELL[1], TILE.white, 0.12, 4);
  tube(A, [p(4.4, 0.9, 3.8), p(6.8, 1.1, 3.6), p(9.2, 1.2, 2.6), p(10.8, 1.2, 1.4)], [1.4, 2.7, 2.6, 1.9], 8, (k, i, up) => (up < -0.5 ? SAND[i % 2] : SHELL[(i + (k >> 1)) % 3]));
  // the two fingers, curving to meet, dark at the tips, blunt teeth between
  tube(A, [p(10.2, 1.3, 2.6), p(12.8, 1.4, 2.6), p(14.6, 1.5, 1), p(15.2, 1.5, -1.2)], [1.5, 1.1, 0.7, 0.08], 6, (k, i) => (i > 1 ? TIP : SHELL[(i + k) % 3]));
  tube(A, [p(10.4, 0.8, 0.4), p(11.6, 0.7, -1), p(13.2, 0.8, -1.9)], [1.2, 0.8, 0.08], 6, (k, i) => (i > 0 ? TIP : '#c98a58'));
  for (let i = 0; i < 3; i++) { beam(A, p(11.8 + i * 0.85, 1.4, 1.6 - i * 0.5), p(11.9 + i * 0.85, 1.3, 0.7 - i * 0.6), 0.36, 0.08, '#ecdcb8', 4); beam(A, p(11.1 + i * 0.7, 0.8, -0.2 - i * 0.55), p(11.4 + i * 0.7, 1, 0.5 - i * 0.55), 0.3, 0.06, '#ecdcb8', 4); }
  for (let i = 0; i < 4; i++) A.blob(6.2 + i * 1.2, 2.9 + Math.sin(i) * 0.4, s * (3.9 - i * 0.5), 0.36, 0.3, 0.36, '#dca070', TILE.white, 0.2, i);
  return mesh(A);
}
/** one walking leg: up to a high knee, out, and down to a dark point */
function leg(s, sweep) {
  const L = clean(), p = [[0, 0, 0], [sweep * 0.7, 2.7, s * 3.8], [sweep * 1.3, -0.9, s * 6.6], [sweep * 1.7, -6.6, s * 7.4]];
  tube(L, [p[0], mid(p[0], p[1]), p[1]], [0.8, 1.15, 0.85], 6, (k, i) => SHELL[(i + k) % 3], [1, 0, 0]);
  tube(L, [p[1], mid(p[1], p[2]), p[2]], [0.85, 1, 0.65], 6, (k, i) => SHELL[(i + k + 1) % 3], [1, 0, 0]);
  tube(L, [p[2], mid(p[2], p[3]), p[3]], [0.72, 0.55, 0.06], 6, (k, i) => (i ? TIP : SHELL[0]), [1, 0, 0]);
  for (const j of [1, 2]) L.blob(p[j][0], p[j][1], p[j][2], 0.95 - j * 0.12, 0.95 - j * 0.12, 0.95 - j * 0.12, SAND[1], TILE.white, 0.12, j);
  return mesh(L);
}
export function makeCrab() {
  const g = new THREE.Group(), A = clean();
  crabShell(A); crabGrowth(A); crabFace(A);
  g.add(mesh(A));
  const legs = [];
  for (const s of [-1, 1]) for (let i = 0; i < 4; i++) {
    const m = leg(s, 2.6 - i * 2); m.position.set(3.4 - i * 2.7, -0.9, s * (9 - Math.abs(1.5 - i) * 0.7)); g.add(m); legs.push(m);
  }
  const claws = [-1, 1].map((s) => { const m = claw(s); m.position.set(5.6, -1.2, s * 7); g.add(m); return m; });
  g.userData.move = (t, k = 0.2) => {
    legs.forEach((m, i) => { m.rotation.x = Math.sin(t * (1 + k * 4) + i * 1.9) * (0.03 + k * 0.13); });
    const up = Math.max(0, k - 0.45) * 1.7;   // roused, it rears both claws
    claws.forEach((m, i) => { m.rotation.z = up + Math.max(0, Math.sin(t * (1.1 + k * 3) + i * 3)) * (0.06 + k * 0.2); });
  };
  return g;
}

// ------------------------------------------------------------ what hangs at the harbour, at (x, y, z) in the builder
export const TROPHY = {
  kraken(B, x, y, z) {   // the end of one arm over a drying frame, its suckers to the quay
    const wood = '#6a4a2e';
    for (const s of [-1.9, 1.9]) { for (const f of [-0.8, 0.8]) beam(B, [x + s, y, z + f], [x + s, y + 2.6, z], 0.14, 0.14, wood, 4, TILE.bark); beam(B, [x + s, y + 2.3, z], [x + s, y + 4.8, z], 0.16, 0.16, wood, 4, TILE.bark); }
    beam(B, [x - 2.3, y + 4.5, z], [x + 2.3, y + 4.5, z], 0.16, 0.16, wood, 4, TILE.bark);
    const pts = [[x + 0.9, y + 3.2, z - 0.7], [x + 0.5, y + 4.9, z - 0.2], [x, y + 4.9, z + 0.45], [x - 0.3, y + 3.6, z + 0.6], [x - 0.1, y + 2.2, z + 0.6], [x - 0.4, y + 1.2, z + 0.6], [x - 1.1, y + 0.9, z + 0.6]];
    const rad = [0.32, 0.55, 0.62, 0.66, 0.6, 0.48, 0.12];
    tube(B, pts, rad, 8, (k, i) => (i < 2 ? HIDE[i % 3] : PALE));
    for (let i = 2; i < 6; i++) for (const f of [0, 0.5]) { const c = add(pts[i], sub(pts[i + 1], pts[i]), f), r = rad[i] + (rad[i + 1] - rad[i]) * f; beam(B, [c[0], c[1], c[2] + r * 0.8], [c[0], c[1], c[2] + r * 1.15], r * 0.38, r * 0.3, SUCK, 6); beam(B, [c[0], c[1], c[2] + r * 1.13], [c[0], c[1], c[2] + r * 1.2], r * 0.14, r * 0.1, '#8a3a44', 4); }
  },
  shark(B, x, y, z) {   // its head on a round board on a post, the jaws open
    const wood = '#7a5430';
    beam(B, [x + 0.9, y, z - 0.35], [x + 0.9, y + 5.4, z - 0.35], 0.3, 0.3, wood, 6, TILE.bark);
    beam(B, [x + 0.55, y + 3.6, z], [x + 1.05, y + 3.6, z], 1.75, 1.75, '#6a4626', 10, TILE.planks);
    tube(B, [[x + 0.7, y + 3.4, z], [x - 0.3, y + 3.7, z], [x - 1.4, y + 4.4, z], [x - 2.4, y + 4.9, z]], [1.35, 1.25, 0.8, 0.12], 8, (k, i, up) => (up < -0.3 ? BELLY[i % 2] : BACK[(i + k) % 3]));
    tube(B, [[x + 0.4, y + 2.7, z], [x - 0.5, y + 1.7, z], [x - 1.5, y + 1.3, z]], [1, 0.62, 0.12], 8, (k, i) => BELLY[(i + k) % 2]);
    B.blob(x - 0.3, y + 3.1, z, 0.9, 0.8, 0.85, MAW, TILE.white, 0.05, 2);
    for (const s of [-1, 1]) {
      B.blob(x - 1.05, y + 4.55, z + s * 0.9, 0.18, 0.18, 0.12, '#101418', TILE.white, 0.02, 1);
      for (let i = 0; i < 5; i++) { const k = i / 5; tooth(B, [x - 0.5 - k * 1.7, y + 3.3 + k * 1.1, z + s * (0.95 - k * 0.6)], [0.2, -1, 0], 0.5, 0.16); tooth(B, [x - 0.5 - k * 1.3, y + 2.05 + (0.8 - k) * -0.9 + 0.35, z + s * (0.75 - k * 0.5)], [-0.1, 1, 0], 0.45, 0.14); }
    }
  },
  crab(B, x, y, z) {   // one claw standing on a stone block
    B.box(x, y, z, 2.6, 0.8, 1.9, ROCK[0], TILE.white);
    tube(B, [[x, y + 0.8, z], [x, y + 1.7, z]], [0.75, 0.9], 8, (k) => SHELL[k % 3]);
    B.blob(x, y + 1.9, z, 0.85, 0.45, 0.8, SAND[1], TILE.white, 0.1, 3);
    tube(B, [[x, y + 2, z], [x - 0.15, y + 3, z], [x, y + 4.1, z]], [0.8, 1.35, 1.1], 8, (k, i) => SHELL[(i + (k >> 1)) % 3]);
    tube(B, [[x - 0.7, y + 3.8, z], [x - 1.2, y + 5.1, z], [x - 0.6, y + 6.3, z]], [0.75, 0.55, 0.05], 6, (k, i) => (i ? TIP : SHELL[2]));
    tube(B, [[x + 0.7, y + 3.9, z], [x + 0.9, y + 5, z], [x + 0.35, y + 6, z]], [0.6, 0.42, 0.05], 6, (k, i) => (i ? TIP : SHELL[0]));
    for (let i = 0; i < 3; i++) { beam(B, [x - 0.75 - 0.05 * i, y + 4.3 + i * 0.55, z], [x - 0.2, y + 4.4 + i * 0.55, z], 0.17, 0.04, '#ecdcb8', 4); beam(B, [x + 0.65, y + 4.45 + i * 0.45, z], [x + 0.2, y + 4.5 + i * 0.45, z], 0.14, 0.03, '#ecdcb8', 4); }
  },
};
