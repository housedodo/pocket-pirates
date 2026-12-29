// The rock of the Arch: one mass of basalt, a heavy half circle on two spreading piers. It is a distance field, skinned into big
// facets. The rule of its shape is gravity: it is widest at the water and every mass thins upward, ridges and cracks run down it,
// nothing is shelved or hung out. Crevice shade is baked per vertex from the same field.
import * as THREE from 'three';
import { smoothstep } from '../../util.js';
import { ARCH_LOOK as A } from './params.js';
import { mesh, rand } from './mesh.js';

const hash = (x, y, z) => { let h = Math.imul(x, 374761393) ^ Math.imul(y, 668265263) ^ Math.imul(z, 1274126177); h = Math.imul(h ^ (h >>> 13), 1103515245); return ((h ^ (h >>> 16)) >>> 0) / 4294967295; };
function noise(x, y, z) {
  const i = Math.floor(x), j = Math.floor(y), k = Math.floor(z), e = (t) => t * t * (3 - 2 * t), a = e(x - i), b = e(y - j), c = e(z - k), l = (p, q, t) => p + (q - p) * t;
  return l(l(l(hash(i, j, k), hash(i + 1, j, k), a), l(hash(i, j + 1, k), hash(i + 1, j + 1, k), a), b),
    l(l(hash(i, j, k + 1), hash(i + 1, j, k + 1), a), l(hash(i, j + 1, k + 1), hash(i + 1, j + 1, k + 1), a), b), c);
}
const smin = (a, b, k) => { const h = Math.max(0, Math.min(1, 0.5 + 0.5 * (b - a) / k)); return b + (a - b) * h - k * h * (1 - h); };

/** boulders in the sea, sunk to their middles: [x, z, radius]. x is local (+ is the great pier's side) */
export const SEA_ROCKS = [[A.widthLeft + 9, 3, 4.2], [A.widthLeft + 17, -5, 2.4], [-(A.widthRight + 9), -4, 3.2]];

/** negative inside the stone */
export function stone(x, y, z) {
  const h = Math.max(y, 0), great = x > 0;
  // the outer dome, spreading into the sea at its foot
  const wide = (great ? A.widthLeft : A.widthRight) + 6 * Math.exp(-h / 6), n = 2 + (1 - A.roundness) * 2.5;
  const outer = (Math.pow(Math.pow(Math.abs(x) / wide, n) + Math.pow(h / A.crownHeight, n), 1 / n) - 1) * Math.min(wide, A.crownHeight);
  // the opening: upright to the springing, a half circle over it
  const half = A.span / 2 - 1.5 * Math.exp(-h / 4), up = Math.max(0, y - A.springHeight) / A.openRise;
  const open = Math.hypot(x, up) - half;
  const face = Math.max(outer, -open);
  const depth = A.depthFoot + (A.depthCrown - A.depthFoot) * smoothstep(0, A.crownHeight * 0.8, y) + 3 * Math.exp(-h / 5);
  const r = 3.5, p = face + r, q = Math.abs(z) - depth + r;
  let d = Math.min(Math.max(p, q), 0) + Math.hypot(Math.max(p, 0), Math.max(q, 0)) - r;
  // talus: what has slid off stays against the foot it fell from
  for (const [tx, tz, tr] of [[wide - 3, 6, 7], [wide - 6, -9, 6], [wide + 1, -2, 4.5]]) d = smin(d, Math.hypot(Math.abs(x) - tx, (y + 1) * 1.3, z - tz) - tr * (great ? 1 : 0.8), 2.5);
  // basalt spurs come down over the outer ends of the masonry, and a knuckle of it breaks through the plinths: one formation
  for (const [u, v, r] of [[19, 1, 5], [13, -1.5, 3], [5, -2.5, 2.8]]) d = smin(d, Math.hypot(Math.abs(x) - (A.span / 2 + u), (y + 1) / 1.9, Math.abs(z) - (A.depthFoot + v)) - r, 2);
  for (const [bx, bz, br] of SEA_ROCKS) d = Math.min(d, Math.hypot(x - bx, (y + 0.3) * 1.35, z - bz) - br);
  if (d > 7 || d < -7) return d;
  d += (noise(x * 0.075, y * 0.06, z * 0.075) - 0.5) * 5;                                    // the great swells
  const rib = 1 - Math.abs(noise(x * 0.17 + noise(0, y * 0.05, 0), y * 0.028, z * 0.17) * 2 - 1);
  d -= (rib * rib - 0.45) * 2.6;                                                             // rounded ribs running down it
  d += Math.pow(Math.max(0, 1 - Math.abs(noise(x * 0.13 + 9, y * 0.035, z * 0.13) * 2 - 1) * 7), 2) * 1.8;   // and the cracks between
  d += (noise(x * 0.42, y * 0.3, z * 0.42) - 0.5) * 1.5;
  return d;
}

/** surface nets: a vertex in every cell the surface passes through, a quad across every edge it cuts */
function skin(field, lo, hi, cell) {
  const nx = Math.ceil((hi[0] - lo[0]) / cell) + 1, ny = Math.ceil((hi[1] - lo[1]) / cell) + 1, nz = Math.ceil((hi[2] - lo[2]) / cell) + 1;
  const V = new Float32Array(nx * ny * nz), at = (i, j, k) => i + nx * (j + ny * k);
  for (let k = 0; k < nz; k++) for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) V[at(i, j, k)] = field(lo[0] + i * cell, lo[1] + j * cell, lo[2] + k * cell);
  const id = new Int32Array(nx * ny * nz).fill(-1), P = [], I = [];
  const C = [[0, 0, 0], [1, 0, 0], [0, 1, 0], [1, 1, 0], [0, 0, 1], [1, 0, 1], [0, 1, 1], [1, 1, 1]];
  const E = [[0, 1], [2, 3], [4, 5], [6, 7], [0, 2], [1, 3], [4, 6], [5, 7], [0, 4], [1, 5], [2, 6], [3, 7]];
  for (let k = 0; k < nz - 1; k++) for (let j = 0; j < ny - 1; j++) for (let i = 0; i < nx - 1; i++) {
    const v = C.map(([a, b, c]) => V[at(i + a, j + b, k + c)]);
    let sx = 0, sy = 0, sz = 0, n = 0;
    for (const [a, b] of E) if ((v[a] < 0) !== (v[b] < 0)) { const t = v[a] / (v[a] - v[b]); sx += C[a][0] + (C[b][0] - C[a][0]) * t; sy += C[a][1] + (C[b][1] - C[a][1]) * t; sz += C[a][2] + (C[b][2] - C[a][2]) * t; n++; }
    if (!n) continue;
    id[at(i, j, k)] = P.length / 3; P.push(lo[0] + (i + sx / n) * cell, lo[1] + (j + sy / n) * cell, lo[2] + (k + sz / n) * cell);
  }
  const quad = (a, b, c, d, flip) => { if (a < 0 || b < 0 || c < 0 || d < 0) return; if (flip) I.push(a, b, c, a, c, d); else I.push(a, c, b, a, d, c); };
  for (let k = 1; k < nz - 1; k++) for (let j = 1; j < ny - 1; j++) for (let i = 1; i < nx - 1; i++) {
    const s0 = V[at(i, j, k)] < 0;
    if ((V[at(i + 1, j, k)] < 0) !== s0) quad(id[at(i, j - 1, k - 1)], id[at(i, j, k - 1)], id[at(i, j, k)], id[at(i, j - 1, k)], s0);
    if ((V[at(i, j + 1, k)] < 0) !== s0) quad(id[at(i - 1, j, k - 1)], id[at(i - 1, j, k)], id[at(i, j, k)], id[at(i, j, k - 1)], s0);
    if ((V[at(i, j, k + 1)] < 0) !== s0) quad(id[at(i - 1, j - 1, k)], id[at(i, j - 1, k)], id[at(i, j, k)], id[at(i - 1, j, k)], s0);
  }
  return { P, I };
}

/** only what stands in the sea: any scrap the noise has left in the air is dropped */
function grounded(P, I) {
  const up = Array.from({ length: P.length / 3 }, (_, i) => i), find = (a) => { while (up[a] !== a) a = up[a] = up[up[a]]; return a; };
  for (let i = 0; i < I.length; i += 3) { up[find(I[i])] = find(I[i + 1]); up[find(I[i + 1])] = find(I[i + 2]); }
  const wet = new Set();
  for (let i = 0; i < up.length; i++) if (P[i * 3 + 1] < 0) wet.add(find(i));
  return I.filter((i) => wet.has(find(i)));
}

/** the outward way out of the stone at a point */
function outward(x, y, z, n) {
  const e = 0.6;
  return n.set(stone(x + e, y, z) - stone(x - e, y, z), stone(x, y + e, z) - stone(x, y - e, z), stone(x, y, z + e) - stone(x, y, z - e)).normalize();
}

const BASALT = new THREE.Color('#35393c'), SLATE = new THREE.Color('#4b5054'), DEEP = new THREE.Color('#1f2326'), UMBER = new THREE.Color('#463c31');
export function rockGeometry() {
  const top = A.crownHeight + 7, side = Math.max(A.widthLeft, A.widthRight) + 24, back = A.depthFoot + 12;
  const { P, I } = skin(stone, [-side, -7, -back], [side, top, back], A.cell);
  const col = [], occ = [], c = new THREE.Color(), n = new THREE.Vector3();
  for (let i = 0; i < P.length; i += 3) {
    const x = P[i], y = P[i + 1], z = P[i + 2];
    c.copy(BASALT).lerp(SLATE, smoothstep(0.42, 0.72, noise(x * 0.08, y * 0.03, z * 0.08)))
      .lerp(DEEP, smoothstep(0.5, 0.75, noise(x * 0.05 + 3, y * 0.05, z * 0.05)))
      .lerp(UMBER, smoothstep(0.6, 0.8, noise(x * 0.11 + 7, y * 0.09, z * 0.11)) * 0.6);
    col.push(c.r, c.g, c.b);
    outward(x, y, z, n);
    let o = 0;
    for (const [d, w] of [[1.2, 0.45], [2.8, 0.35], [5.5, 0.2]]) o += w * Math.max(0, Math.min(1, (d - stone(x + n.x * d, y + n.y * d, z + n.z * d)) / d));
    occ.push(o);
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3));
  g.setAttribute('tint', new THREE.Float32BufferAttribute(col, 3));
  g.setAttribute('occ', new THREE.Float32BufferAttribute(occ, 1));
  g.setAttribute('kind', new THREE.Float32BufferAttribute(new Float32Array(P.length / 3), 1));
  g.setIndex(grounded(P, I));
  const flat = g.toNonIndexed(); g.dispose();
  flat.computeVertexNormals();   // every face flat: the facets are the point
  return flat;
}

/** what grows and clings on it: shells where the sea stands, tufts of coarse grass where soil can lie */
export function growthGeometry(rock) {
  const M = mesh(), R = rand(1337), P = rock.attributes.position.array, faces = P.length / 9;
  const a = new THREE.Vector3(), b = new THREE.Vector3(), c = new THREE.Vector3(), n = new THREE.Vector3(), at = new THREE.Vector3(), t = new THREE.Vector3(), tip = new THREE.Vector3(), l = new THREE.Vector3(), r = new THREE.Vector3();
  const cone = new THREE.ConeGeometry(1, 0.9, 5, 1, true), up = new THREE.Vector3(0, 1, 0), m = new THREE.Matrix4(), q = new THREE.Quaternion(), s = new THREE.Vector3();
  const shell = ['#8d8a7c', '#6d6a60', '#a5a293'].map((v) => new THREE.Color(v)), blade = ['#3a4020', '#2c351a', '#4a4626', '#222b16'].map((v) => new THREE.Color(v));
  const onFace = () => { let u = R(), v = R(); if (u + v > 1) { u = 1 - u; v = 1 - v; } return at.copy(a).addScaledVector(t.subVectors(b, a), u).addScaledVector(t.subVectors(c, a), v); };
  for (let i = 0; i < faces; i++) {
    a.fromArray(P, i * 9); b.fromArray(P, i * 9 + 3); c.fromArray(P, i * 9 + 6);
    n.subVectors(b, a).cross(t.subVectors(c, a)).normalize();
    outward((a.x + b.x + c.x) / 3, (a.y + b.y + c.y) / 3, (a.z + b.z + c.z) / 3, l); if (n.dot(l) < 0) n.negate();
    if (a.y > -0.4 && a.y < A.wetHeight && R() < 0.11) for (let k = 0; k < 3; k++) {
      const w = 0.08 + R() * R() * 0.2; onFace().addScaledVector(n, 0.05);
      M.geo(cone, m.compose(at, q.setFromUnitVectors(up, n), s.set(w, w, w)), shell[(R() * 3) | 0], 2);
    }
    // grass keeps to the top, in patches, and thinly to the flats lower down
    if (n.y > A.mossSlope + 0.18 && a.y > A.wetHeight + 1 && noise(a.x * 0.13, 2, a.z * 0.13) > 0.42 && R() < (a.y > A.crownHeight * 0.7 ? 0.85 : 0.2)) {
      for (let tuft = 0; tuft < 2; tuft++) {
        onFace();
        const col = blade[(R() * 4) | 0], h = 0.45 + R() * R() * 1.2;
        for (let k = 0; k < 4; k++) {
          const turn = R() * 6.28, lean = 0.2 + R() * 0.7;
          tip.copy(at).add(t.set(Math.cos(turn) * lean * h, h * (1 - lean * 0.4), Math.sin(turn) * lean * h));
          l.copy(at).add(t.set(-Math.sin(turn) * 0.16, -0.1, Math.cos(turn) * 0.16)); r.copy(at).add(t.set(Math.sin(turn) * 0.16, -0.1, -Math.cos(turn) * 0.16));
          M.shade(l, r, tip, col, col, col.clone().multiplyScalar(1.6), 4);
        }
      }
    }
  }
  cone.dispose();
  return M.done();
}
