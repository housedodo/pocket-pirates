// The masonry of the Arch: one old building the rock has come to rest in. Stepped plinths, buttresses, broken walls and stair
// stubs climb both faces of both piers, and run on down under the water into the vaults and flights beneath.
import * as THREE from 'three';
import { ARCH_LOOK as A } from './params.js';
import { mesh, rand } from './mesh.js';
import { stone } from './rock.js';

const STONE = ['#73785f', '#616753', '#82836b', '#545c4f'].map((c) => new THREE.Color(c));
const GLOW = new THREE.Color('#d8b868');
function box(M, x, y, z, w, h, d, col = STONE[0], kind = 1) {
  M.geo(new THREE.BoxGeometry(w, h, d), new THREE.Matrix4().makeTranslation(x, y, z), col, kind);
}
/** a block given by its top and bottom */
const pillar = (M, x, y0, y1, z, w, d, col) => box(M, x, (y0 + y1) / 2, z, w, y1 - y0, d, col);
/** a flight of steps from a top edge, going down as it goes (dx, dz), with the wall under it */
function stairs(M, x, y, z, dx, dz, n, width, rise = 0.9, go = 1.5) {
  for (let i = 0; i < n; i++) {
    const cx = x + dx * go * i, cz = z + dz * go * i, top = y - rise * i, w = dx ? go : width, d = dz ? go : width;
    box(M, cx, top - 1.1, cz, w, 2.2, d, STONE[(i * 3 + 1) % 4]);
    box(M, cx - dx * 0.12, top + 0.06, cz - dz * 0.12, w + Math.abs(dx) * 0.24, 0.18, d + Math.abs(dz) * 0.24, STONE[2]);   // the worn nosing
  }
}
/** an arch of dressed stones in the plane across z, springing at y, half span r */
function vault(M, x, y, z, r, depth) {
  const N = 19;
  for (let i = 0; i < N; i++) {
    const a = Math.PI * (i + 0.5) / N, m = new THREE.Matrix4().compose(
      new THREE.Vector3(x + Math.cos(a) * (r + 1.2), y + Math.sin(a) * (r + 1.2), z),
      new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 0, 1), a), new THREE.Vector3(1, 1, 1));
    M.geo(new THREE.BoxGeometry(2.4, (Math.PI * (r + 1.2)) / N - 0.08, depth), m, STONE[i % 4], 1);
  }
}
function deeps(M, glowDim) {
  // square piers standing up to just under the surface, in two rows in line with the arch's own feet
  const px = A.span / 2 + 2;
  for (const [z, top] of [[-84, -1.1], [-56, -0.7], [-31, -1], [31, -1], [62, -2]]) for (const sd of [-1, 1]) {
    box(M, sd * px, top - 34, z, 6.5, 68, 6.5, STONE[1]);
    box(M, sd * px, top - 0.35, z, 8, 0.7, 8, STONE[2]);
    for (const dy of [-12, -27]) box(M, sd * px, top + dy, z, 7.4, 0.9, 7.4, STONE[2]);
  }
  // the near stairs: down from each side into the middle, landing, then on down and away
  for (const sd of [-1, 1]) {
    stairs(M, sd * 31, -0.8, -76, -sd, 0, 15, 12, 0.66, 1.45);
    box(M, sd * 8, -11.6, -76, 8, 2, 14, STONE[3]);
    stairs(M, sd * 8, -11.2, -68, 0, 1, 16, 6.5, 0.8);
    stairs(M, sd * 27, -5, -40, 0, -1, 11, 6);
  }
  // the long flight that crosses over on nothing
  for (let i = 0; i < 30; i++) { const x = -22 + i * 1.5, y = -12 + i * 0.34; box(M, x, y, -46, 1.56, 0.8, 7, STONE[(i + 2) % 4]); box(M, x, y - 1.1 - Math.sin((i / 29) * Math.PI) * 0.3, -46, 1.56, 1.6, 5.6, STONE[1]); }
  // arches, one behind another, each lower, with a gallery on each
  for (const [z, y, r] of [[-22, -30, 13], [8, -42, 11], [38, -52, 9]]) {
    vault(M, 0, y, z, r, 4);
    for (const sd of [-1, 1]) box(M, sd * (r + 2.4), y - 12, z, 4.8, 24, 4.4, STONE[3]);
    box(M, 0, y + r + 3.2, z, (r + 5) * 2, 1.6, 6, STONE[0]);
    stairs(M, -r - 4, y + r + 2.4, z + 5, 1, 0, (r * 1.3) | 0, 3, 0.7, 1.4);
  }
  // the light at the bottom of it, seen through the arches: there is no lamp there to see
  const DIM = glowDim;
  for (const [z, y, r] of [[-20, -30, 12], [10, -42, 10], [40, -52, 8]]) {
    for (let i = 0; i < 24; i++) for (const [r0, r1, c0, c1] of [[0, r * 0.45, GLOW, GLOW.clone().lerp(DIM, 0.35)], [r * 0.45, r, GLOW.clone().lerp(DIM, 0.35), DIM]]) {
      const at = (a, q) => new THREE.Vector3(Math.cos(a) * q, y + Math.sin(a) * q * (Math.sin(a) < 0 ? 0.5 : 1), z + 3);
      const a0 = Math.PI * 2 * i / 24, a1 = Math.PI * 2 * (i + 1) / 24;
      M.shade(at(a0, r0), at(a0, r1), at(a1, r1), c0, c1, c1, 3); M.shade(at(a0, r0), at(a1, r1), at(a1, r0), c0, c1, c0, 3); }
  }
}


const BASALT = new THREE.Color('#34383a');
/** one broken stone: a box with every corner knocked out of true, set a little askew. Where the rock is close it takes the rock's
 *  colour and shade, so there is no line between what was built and what was not; deep inside the rock it is not made at all */
function chunk(M, R, x, y, z, w, h, d, tilt = 0.08) {
  const rock = stone(x, y, z);
  if (rock < -1.6) return;
  const g = new THREE.BoxGeometry(1, 1, 1), p = g.attributes.position, moved = new Map();
  for (let i = 0; i < p.count; i++) {
    const k = `${p.getX(i)},${p.getY(i)},${p.getZ(i)}`;
    if (!moved.has(k)) moved.set(k, [p.getX(i) * (1 - R() * 0.34), p.getY(i) * (1 - R() * 0.34), p.getZ(i) * (1 - R() * 0.34)]);
    p.setXYZ(i, ...moved.get(k));
  }
  const near = 1 - Math.max(0, Math.min(1, (rock + 0.3) / 2.4));
  const col = STONE[(R() * 4) | 0].clone().multiplyScalar(0.82 + R() * 0.3).lerp(BASALT, near * 0.65);
  const turn = new THREE.Quaternion().setFromEuler(new THREE.Euler((R() - 0.5) * tilt, (R() - 0.5) * tilt * 2, (R() - 0.5) * tilt));
  M.geo(g, new THREE.Matrix4().compose(new THREE.Vector3(x, y, z), turn, new THREE.Vector3(w, h, d)), col, 5, near * 0.3);
  g.dispose();
}

/** what climbs the two piers, on both faces: walls come down to stumps, stairs with steps gone, their blocks lying where they fell */
function footings(M) {
  const R = rand(4099), H = A.baseHeight, half = A.span / 2, zf = A.depthFoot + 5.5;
  for (const sd of [-1, 1]) for (const f of [-1, 1]) {
    const x = (u) => sd * (half + u), z = (v) => f * (zf + v);
    // how high the wall still stands along its length: two stumps of buttresses, ragged between, nothing level
    const phase = R() * 6;
    const top = (u) => H * Math.max(0.1, 0.42 + 0.2 * Math.sin(u * 0.9 + phase) + 0.14 * Math.sin(u * 2.3 + phase * 2)
      + 0.8 * Math.exp(-((u - 2) ** 2) / 3) + 0.55 * Math.exp(-((u - 10) ** 2) / 4) - u * 0.012);
    for (let c = 0, y = -3; y < H * 1.3; c++, y += 1.25) {
      for (let u = -0.5 + (c % 2) * 1.1; u < 19;) {
        const len = 1.5 + R() * 1.6, mid = u + len / 2, over = y - top(mid);
        u += len;
        if (over > 0.6 || (over > -1.4 && R() < 0.42) || (y > 1 && R() < 0.09)) continue;   // gone
        const front = 1.6 - Math.max(0, y) * 0.34 + (R() - 0.5) * 0.9;                      // stepping back, and shifted
        for (const back of [0, 2.3, 4.6, 6.9]) if (back === 0 || R() < 0.85) chunk(M, R, x(mid), y + (R() - 0.5) * 0.2, z(front - back - 1.2), len * 1.08, 1.36, 2.5, y > top(mid) - 2 ? 0.2 : 0.06);
      }
    }
    // a stair out of the water into the rock, some of it missing
    const su = sd * f > 0 ? 5.6 : 13;
    for (let i = 0, y = H * 0.55; y > -4; i++, y -= 0.62) {
      if (i > 2 && R() < 0.14) continue;
      for (const side of [-1, 1]) if (R() < 0.86) chunk(M, R, x(su + side * 1.25), y - 0.75, f * (zf - 1 + i * 1.02), 2.6, 1.5, 1.3, 0.09);
    }
    // what has fallen: tumbled about the waterline, and a few big pieces
    for (let i = 0; i < 26; i++) {
      const big = i < 4, size = big ? 2.2 + R() * 1.6 : 0.6 + R() * 1.3;
      chunk(M, R, x(R() * 20), -0.5 + R() * (big ? 1 : 1.3), z(0.5 + R() * R() * 7), size * 1.5, size * 0.8, size, 1.4);
    }
    // and under the water the footing runs on out to the standing piers
    pillar(M, x(2), -9, -2.4, f * (zf + 31) / 2, 4, 31 - zf, STONE[3]);
  }
}

/** everything of masonry that stands above the water, and everything under it */
export function ruinGeometry(glowDim) {
  const above = mesh(), below = mesh();
  footings(above);
  deeps(below, glowDim);
  return { above: above.done(), below: below.done() };
}
