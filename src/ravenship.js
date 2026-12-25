import * as THREE from 'three';
import { Builder } from './builder.js';
import { TILE } from './textures.js';
import { psxMaterial } from './psx.js';
import { SECTIONS as GULL } from './ship.js';

// The Pained Raven (CANON 2026-11-18; built live by ravenhulk.js, and by __game.raven(x, z, ry) for tests).
// An ordinary sailor's ship, ruined and empty: holed planks, torn sails, pale green lanterns still lit, the cabin door open on a desk
// with one page. It sits a hand above the water and never moves (no wake, no wobble). Built to the owner's drawing
// (docs/concept/raven_owner.jpg, 2026-12-25) in a raven's colours: black with a blue-violet sheen. Three masts of square sails, a jib
// and a spanker, a long bowsprit with a hanging lantern, a railed stern. Painted without the atlas (it multiplies the colour). Bow -z.

const S = 2.3;   // the Gull's hull sections, scaled up so a person can walk the deck
const SECTIONS = GULL.map((s) => ({ z: s.z * S, w: s.w * S, deck: s.deck * S, keel: s.keel * S }));   // the Gull's own hull table, scaled

// a raven's feathers: near-black, the sheen blue on one strake and violet on the next
const HULL = ['#363a52', '#2a2938', '#33304a', '#232330', '#1b1b26'];   // strakes, sheer to keel
const TRIM = '#5d6078', SPAR = '#27222e', LINE = '#5a5866', DECK = '#4a4850', SEAM = '#22212a', DARK = '#0b0b12';
const SAILS = ['#35384a', '#2c2e3f', '#3a3650', '#272836'];
const WALL = '#3a394c', WALL2 = '#2d2c3c', ROOF = '#343346', LAMP = '#c9f59a';
const FLOOR_Y = 1.35;   // the deck at the cabin

/** the hull's half-width / deck height at z (between the sections) */
function at(z, k) {
  for (let i = 0; i < SECTIONS.length - 1; i++) { const a = SECTIONS[i], c = SECTIONS[i + 1]; if (z <= a.z && z >= c.z) return a[k] + (c[k] - a[k]) * ((a.z - z) / (a.z - c.z)); }
  return SECTIONS[z > 0 ? 0 : SECTIONS.length - 1][k];
}
/** a repeatable random number, 0..1 */
const rnd = (n) => { const v = Math.sin(n * 127.1 + 311.7) * 43758.5453; return v - Math.floor(v); };
/** a spar or a line from p to q: two crossed strips */
function line(b, p, q, r, col) {
  const d = new THREE.Vector3(q[0] - p[0], q[1] - p[1], q[2] - p[2]).normalize();
  const u = new THREE.Vector3().crossVectors(d, Math.abs(d.y) > 0.9 ? new THREE.Vector3(1, 0, 0) : new THREE.Vector3(0, 1, 0)).normalize();
  for (const v of [u, new THREE.Vector3().crossVectors(d, u)]) {
    const o = (s, at0) => [at0[0] + v.x * r * s, at0[1] + v.y * r * s, at0[2] + v.z * r * s];
    b.quad(o(-1, p), o(1, p), o(1, q), o(-1, q), col, TILE.white);
  }
}

function hull(b) {
  // the side of a section, sheer to keel: [half-width, height]
  const side = (s) => { const mid = (s.deck + s.keel) / 2; return [[s.w, s.deck], [s.w * 0.98, s.deck - (s.deck - mid) / 3], [s.w * 0.955, s.deck - (s.deck - mid) * 2 / 3], [s.w * 0.92, mid], [s.w * 0.66, (mid + s.keel) / 2 - 0.12], [s.w * 0.35, s.keel]]; };
  for (let i = 0; i < SECTIONS.length - 1; i++) {
    const a = SECTIONS[i], c = SECTIONS[i + 1], pa = side(a), pc = side(c);
    for (const s of [1, -1]) {
      for (let k = 0; k < 5; k++) {
        const A = [s * pa[k][0], pa[k][1], a.z], B = [s * pa[k + 1][0], pa[k + 1][1], a.z], C = [s * pc[k + 1][0], pc[k + 1][1], c.z], D = [s * pc[k][0], pc[k][1], c.z];
        b.quad(A, B, C, D, HULL[k], TILE.white);
        if (k < 4) line(b, [s * (pa[k + 1][0] + 0.02), pa[k + 1][1], a.z], [s * (pc[k + 1][0] + 0.02), pc[k + 1][1], c.z], 0.025, SEAM);   // the seam
      }
      // the bone cap rail and, a little under it, a second pale line
      line(b, [s * (a.w + 0.03), a.deck + 0.06, a.z], [s * (c.w + 0.03), c.deck + 0.06, c.z], 0.11, TRIM);
      line(b, [s * (pa[2][0] + 0.05), pa[2][1], a.z], [s * (pc[2][0] + 0.05), pc[2][1], c.z], 0.07, TRIM);
      // the bulwark's inside and the deck
      b.quad([s * a.w, a.deck, a.z], [s * c.w, c.deck, c.z], [s * c.w * 0.84, c.deck - 0.38 * S, c.z], [s * a.w * 0.84, a.deck - 0.38 * S, a.z], WALL2, TILE.white);
    }
    b.quad([-pa[5][0], a.keel, a.z], [-pc[5][0], c.keel, c.z], [pc[5][0], c.keel, c.z], [pa[5][0], a.keel, a.z], HULL[4], TILE.white);
    const fa = a.deck - 0.38 * S, fc = c.deck - 0.38 * S;
    b.quad([-a.w * 0.84, fa, a.z], [a.w * 0.84, fa, a.z], [c.w * 0.84, fc, c.z], [-c.w * 0.84, fc, c.z], DECK, TILE.white);
    for (const k of [-0.66, -0.33, 0, 0.33, 0.66]) line(b, [a.w * k, fa + 0.015, a.z], [c.w * k, fc + 0.015, c.z], 0.02, SEAM);
  }
  // the transom
  const t = SECTIONS[0], p = side(t);
  for (let k = 0; k < 5; k++) b.quad([-p[k][0], p[k][1], t.z], [p[k][0], p[k][1], t.z], [p[k + 1][0], p[k + 1][1], t.z], [-p[k + 1][0], p[k + 1][1], t.z], HULL[k], TILE.white);
  // the pale stem, and the rudder on its post
  const bow = SECTIONS[SECTIONS.length - 1];
  line(b, [0, bow.keel, bow.z - 0.05], [0, bow.deck + 0.15, bow.z - 0.15], 0.14, TRIM);
  line(b, [0, bow.keel, bow.z - 0.05], [0, SECTIONS[5].keel, SECTIONS[5].z], 0.12, TRIM);
  b.box(0, -0.35, t.z + 0.3, 0.2, 2.0, 0.55, HULL[3], TILE.white);
  b.box(0, 1.6, t.z + 0.16, 0.2, 1.3, 0.28, HULL[2], TILE.white);
  // the stern railing
  const zs = [t.z, 5.75, 4.6, 3.45];
  for (const s of [1, -1]) for (let i = 0; i < zs.length; i++) {
    const z = zs[i], x = s * (at(z, 'w') - 0.08), y = at(z, 'deck');
    b.box(x, y, z, 0.12, 0.62, 0.12, TRIM, TILE.white);
    if (i) line(b, [s * (at(zs[i - 1], 'w') - 0.08), at(zs[i - 1], 'deck') + 0.62, zs[i - 1]], [x, y + 0.62, z], 0.07, TRIM);
  }
  line(b, [-t.w + 0.08, t.deck + 0.62, t.z], [t.w - 0.08, t.deck + 0.62, t.z], 0.07, TRIM);
  for (const k of [-0.5, 0.5]) b.box(t.w * k, t.deck, t.z, 0.1, 0.6, 0.1, TRIM, TILE.white);
}

/** a point on the hull's skin: side s, z along her, v strakes down from the sheer (0..5) */
function skin(s, z, v, out = 0.05) {
  const deck = at(z, 'deck'), keel = at(z, 'keel'), w = at(z, 'w'), mid = (deck + keel) / 2;
  const P = [[w, deck], [w * 0.98, deck - (deck - mid) / 3], [w * 0.955, deck - (deck - mid) * 2 / 3], [w * 0.92, mid], [w * 0.66, (mid + keel) / 2 - 0.12], [w * 0.35, keel]];
  const i = Math.max(0, Math.min(4, Math.floor(v))), f = v - i;
  return [s * (P[i][0] + (P[i + 1][0] - P[i][0]) * f + out), P[i][1] + (P[i + 1][1] - P[i][1]) * f, z];
}

/** stove-in planking (jagged black, a few splintered ends across it) and pale growth low on the hull */
function ruin(b) {
  [[1, -5.6, 1.3, 1.7, 1.2], [1, -1.2, 2.3, 1.1, 1.0], [1, 2.6, 2.0, 2.0, 1.3], [1, 4.6, 0.9, 0.9, 0.8],
    [-1, -4.4, 2.1, 1.4, 1.1], [-1, 0.4, 1.4, 1.9, 1.2], [-1, 4.0, 2.4, 1.3, 1.0]].forEach(([s, z, v, rz, rv], h) => {
    const N = 9, P = [];
    for (let i = 0; i < N; i++) { const a = i / N * Math.PI * 2, k = 0.45 + 0.75 * rnd(h * 17 + i); P.push([z + Math.cos(a) * rz * k, v + Math.sin(a) * rv * k]); }
    for (let i = 0; i < N; i++) { const p = P[i], q = P[(i + 1) % N]; b.tri(skin(s, z, v, 0.09), skin(s, p[0], p[1], 0.09), skin(s, q[0], q[1], 0.09), DARK, TILE.white); }
    for (let i = 0; i < N; i++) { const p = P[i], q = P[(i + 1) % N]; if (rnd(h * 41 + i) < 0.6) line(b, skin(s, p[0], p[1], 0.11), skin(s, q[0], q[1], 0.11), 0.045, TRIM); }
    for (let i = 0; i < 3; i++) { const vv = v - rv * 0.5 + rv * 0.5 * i, zz = z + (i % 2 ? rz * 0.7 : -rz * 0.7);
      line(b, skin(s, zz, vv, 0.12), skin(s, zz + (i % 2 ? -1 : 1) * rz * (0.4 + 0.5 * rnd(h + i)), vv + 0.3 * rnd(h * 3 + i), 0.22), 0.07, HULL[i]); }
  });
  for (let i = 0; i < 70; i++) {
    const s = i % 2 ? 1 : -1, z = -7.6 + rnd(i) * 14, v = 3.0 + rnd(i + 91) * 1.3, r = 0.06 + rnd(i + 7) * 0.13;
    b.quad(skin(s, z - r, v - r, 0.07), skin(s, z + r, v - r, 0.07), skin(s, z + r * 0.6, v + r, 0.07), skin(s, z - r * 0.6, v + r, 0.07), i % 3 ? '#4e5654' : '#6b7068', TILE.white);
  }
  // the deck stove in, forward of the cabin, and the planks left across the gaps
  [[1.1, -3.9, 0.7, 0.9], [-1.4, -0.4, 0.6, 1.1], [1.2, 1.8, 0.7, 0.6]].forEach(([x, z, rx, rz], h) => {
    const y = at(z, 'deck') - 0.38 * S + 0.04, N = 8, P = [];
    for (let i = 0; i < N; i++) { const a = i / N * Math.PI * 2, k = 0.5 + 0.7 * rnd(h * 29 + i); P.push([x + Math.cos(a) * rx * k, y, z + Math.sin(a) * rz * k]); }
    for (let i = 0; i < N; i++) b.tri([x, y, z], P[i], P[(i + 1) % N], DARK, TILE.white);
    line(b, [x - rx * 0.8, y + 0.06, z - rz * 0.2], [x + rx * 0.5, y + 0.14, z + rz * 0.5], 0.08, DECK);
  });
}

function cabin(b, lit) {
  const x0 = -1.9, x1 = 1.9, zf = 2.7, zb = 6.1, h = 2.7, t = 0.25;   // zf: the door side, toward the bow
  lit.box(0, FLOOR_Y, (zf + zb) / 2, x1 - x0, 0.08, zb - zf, '#55604a', TILE.white);   // lit rooms read at night: the inside is self-lit, dim amber
  b.box(0, FLOOR_Y, zb - t / 2, x1 - x0, h, t, WALL, TILE.white);           // back wall
  b.box(x0 + t / 2, FLOOR_Y, (zf + zb) / 2, t, h, zb - zf, WALL, TILE.white);   // sides
  b.box(x1 - t / 2, FLOOR_Y, (zf + zb) / 2, t, h, zb - zf, WALL, TILE.white);
  // front wall: a doorway 1.5 wide, 2.1 high
  const dw = 0.75, pw = (x1 - x0) / 2 - dw;
  for (const s of [-1, 1]) b.box(s * (dw + pw / 2), FLOOR_Y, zf + t / 2, pw, h, t, WALL, TILE.white);
  b.box(0, FLOOR_Y + 2.1, zf + t / 2, dw * 2, h - 2.1, t, WALL, TILE.white);
  for (const s of [-1, 1]) b.box(s * (dw + 0.06), FLOOR_Y, zf - 0.02, 0.12, 2.16, 0.06, TRIM, TILE.white);   // the door frame
  b.box(0, FLOOR_Y + 2.1, zf - 0.02, dw * 2 + 0.24, 0.12, 0.06, TRIM, TILE.white);
  b.box(-dw - 0.05, FLOOR_Y, zf - 0.72, 0.1, 2.04, 1.36, '#3b3440', TILE.white);   // the door, standing open
  // the roof and its pale edge; corner boards; plank seams
  b.box(0, FLOOR_Y + h, (zf + zb) / 2, x1 - x0 + 0.5, 0.22, zb - zf + 0.5, TRIM, TILE.white);
  b.box(0, FLOOR_Y + h + 0.22, (zf + zb) / 2, x1 - x0 + 0.3, 0.1, zb - zf + 0.3, ROOF, TILE.white);
  for (const x of [x0, x1]) for (const z of [zf, zb]) b.box(x, FLOOR_Y, z, 0.14, h, 0.14, TRIM, TILE.white);
  for (let y = FLOOR_Y + 0.45; y < FLOOR_Y + h; y += 0.45) {
    for (const x of [x0 - 0.02, x1 + 0.02]) line(b, [x, y, zf], [x, y, zb], 0.02, WALL2);
    line(b, [x0, y, zb + 0.02], [x1, y, zb + 0.02], 0.02, WALL2);
  }
  lit.box(0, FLOOR_Y + 2.3, zf - 0.02, 2.4, 0.28, 0.06, LAMP, TILE.white);   // one long transom light over the door (two windows and a door read as a face)
  lit.box(0.9, FLOOR_Y + 1.35, zb + 0.02, 0.6, 0.75, 0.06, LAMP, TILE.white);   // and one window aft
  b.box(0.9, FLOOR_Y + 1.35, zb + 0.06, 0.06, 0.75, 0.04, WALL2, TILE.white);
  // the roof broken through, and a hole in the near wall
  const ry = FLOOR_Y + h + 0.33;
  b.quad([0.2, ry, 3.4], [1.5, ry, 3.8], [1.1, ry, 5.0], [0.4, ry, 4.5], DARK, TILE.white);
  line(b, [0.1, ry + 0.02, 4.0], [1.7, ry + 0.25, 4.5], 0.08, TRIM);
  for (const x of [x0 - 0.04, x1 + 0.04]) b.quad([x, 2.7, 3.5], [x, 2.45, 4.6], [x, 3.25, 5.0], [x, 3.05, 3.9], DARK, TILE.white);
  lit.quad([x0 + t, FLOOR_Y, zb - t - 0.01], [x1 - t, FLOOR_Y, zb - t - 0.01], [x1 - t, FLOOR_Y + h, zb - t - 0.01], [x0 + t, FLOOR_Y + h, zb - t - 0.01], '#4c5642', TILE.white);
  lit.quad([x0 + t + 0.01, FLOOR_Y, zf + t], [x0 + t + 0.01, FLOOR_Y, zb - t], [x0 + t + 0.01, FLOOR_Y + h, zb - t], [x0 + t + 0.01, FLOOR_Y + h, zf + t], '#38402f', TILE.white);
  lit.quad([x1 - t - 0.01, FLOOR_Y, zb - t], [x1 - t - 0.01, FLOOR_Y, zf + t], [x1 - t - 0.01, FLOOR_Y + h, zf + t], [x1 - t - 0.01, FLOOR_Y + h, zb - t], '#38402f', TILE.white);
  // inside: a desk under the back wall, one page on it, a lamp from the beam
  lit.box(0, FLOOR_Y, zb - 0.9, 2.2, 0.95, 0.9, '#4a3c30', TILE.white);
  lit.box(-0.45, FLOOR_Y + 0.95, zb - 0.9, 0.86, 0.02, 0.62, '#f6eed0', TILE.white);   // the page
  b.box(0.7, FLOOR_Y + 0.95, zb - 0.9, 0.12, 0.2, 0.12, '#3a2a1a', TILE.white);    // an ink pot, lid on
  b.cyl(0, FLOOR_Y + h - 0.7, (zf + zb) / 2 + 0.6, 0.02, 0.02, 0.7, 4, '#1a1410', TILE.white);
  lit.box(0, FLOOR_Y + h - 1.1, (zf + zb) / 2 + 0.6, 0.36, 0.4, 0.36, '#d8f8b0', TILE.white);
  lit.box(-1.2, FLOOR_Y, zb - 0.9, 0.7, 0.7, 0.7, '#453830', TILE.white);       // a sea chest, shut
}

/** a torn cloth over a grid of points P(i, j) (j = 0 the foot): holes through it, a ragged foot, patches of darker and lighter black */
function cloth(sails, P, NU, NV, seed) {
  const V = [];
  for (let i = 0; i <= NU; i++) { V.push([]); for (let j = 0; j <= NV; j++) {
    const p = P(i, j);
    if (j === 0) p[1] += rnd(seed + i * 3) * (P(i, 1)[1] - p[1]) * 1.3;   // the foot torn to tatters
    else if (j < NV && i > 0 && i < NU) p[1] += (rnd(seed + i * 11 + j) - 0.5) * 0.3;
    V[i].push(p);
  } }
  for (let i = 0; i < NU; i++) for (let j = 0; j < NV; j++) {
    const k = seed * 7 + i * 13 + j * 31, col = SAILS[Math.floor(rnd(k + 5) * SAILS.length)];
    const a = V[i][j], c = V[i + 1][j], d = V[i + 1][j + 1], e = V[i][j + 1], r = rnd(k);
    if (j < NV - 1 && r < 0.09) continue;                                   // a hole
    if (j < NV - 1 && r < 0.2) sails.tri(a, e, r < 0.145 ? c : d, col, TILE.white);   // a rip: half the patch gone
    else sails.quad(a, c, d, e, col, TILE.white);
  }
}
/** a square sail, bellied toward the bow */
function square(sails, z, y0, y1, w) {
  const NU = 8, NV = 5;
  cloth(sails, (i, j) => { const u = i / NU, v = j / NV, k = 1 - 0.07 * v;
    return [(u - 0.5) * 2 * w * k, y0 + (y1 - y0) * v, z - 0.25 - Math.sin(Math.PI * (0.12 + 0.76 * u)) * Math.sin(Math.PI * (0.1 + 0.8 * v)) * 0.95]; }, NU, NV, Math.round(y0 * 10 + z * 3));
}

// [z, top, sails: [foot, head, half-width]]
const MASTS = [
  [-5.4, 12.4, [[4.5, 7.3, 3.8], [7.6, 10.6, 3.3]]],
  [-2.8, 16.2, [[4.7, 8.0, 4.2], [8.4, 11.2, 3.7], [11.6, 14.6, 3.6]]],
  [-0.2, 14.2, [[5.4, 8.3, 3.6], [8.7, 12.0, 3.2]]],
];
const SPRIT = [0, 4.75, -11.8];   // the bowsprit's end

function rig(b, sails, lit) {
  for (const [z, top, set] of MASTS) {
    b.cyl(0, 1.2, z, 0.2, 0.12, top - 1.2, 6, SPAR, TILE.white);
    for (const [y0, y1, w] of set) {
      b.box(0, y1 - 0.02, z - 0.2, w * 2 + 0.5, 0.18, 0.18, SPAR, TILE.white);   // the yard
      square(sails, z, y0, y1, w);
    }
    // shrouds down to the channels on each side
    for (const s of [1, -1]) {
      const x = (zz) => s * (at(zz, 'w') + 0.18);
      line(b, [x(z + 0.1), at(z + 0.1, 'deck') - 0.12, z + 0.1], [x(z + 1.1), at(z + 1.1, 'deck') - 0.12, z + 1.1], 0.09, TRIM);
      for (const dz of [0.25, 0.65, 1.05]) {
        const zz = z + dz; line(b, [0, top * 0.74, z], [x(zz), at(zz, 'deck') + 0.1, zz], 0.028, LINE);
        b.box(x(zz), at(zz, 'deck') - 0.05, zz, 0.14, 0.22, 0.14, SPAR, TILE.white);
      }
    }
  }
  // bowsprit, the jib, and the stays
  line(b, [0, 3.0, -8.2], SPRIT, 0.16, SPAR);
  line(b, [0, 3.35, -9.3], [0, 3.55, -9.7], 0.22, TRIM);
  { const A = [0, 5.0, -11.2], B = [0, 5.0, -7.6], C = [0, 10.0, -6.6], mix = (p, q, k) => [0, p[1] + (q[1] - p[1]) * k, p[2] + (q[2] - p[2]) * k];
    cloth(sails, (i, j) => mix(mix(A, B, i / 6), mix(A, C, 0.06).map((v, n) => (n === 1 ? C[1] : n === 2 ? C[2] : v)), j / 6 * 0.98), 6, 6, 41); }
  line(b, SPRIT, [0, 12.4, -5.4], 0.028, LINE);
  line(b, SPRIT, [0, 16.2, -2.8], 0.028, LINE);
  line(b, [0, 12.4, -5.4], [0, 16.2, -2.8], 0.028, LINE);
  line(b, [0, 16.2, -2.8], [0, 14.2, -0.2], 0.028, LINE);
  // the spanker, behind the after mast: boom low (clear of the cabin roof), gaff high
  const G0 = [0, 8.2, 0.05], G1 = [0, 9.7, 3.0], B1 = [0, 5.2, 3.3], B0 = [0, 4.7, 0.05];
  { const mix = (p, q, k) => [0.05, p[1] + (q[1] - p[1]) * k, p[2] + (q[2] - p[2]) * k]; cloth(sails, (i, j) => mix(mix(B0, B1, i / 5), mix(G0, G1, i / 5), j / 5), 5, 5, 77); }
  line(b, B0, [0, B1[1], B1[2] + 0.3], 0.09, SPAR); line(b, G0, [0, G1[1] + 0.1, G1[2] + 0.3], 0.09, SPAR);
  line(b, [0, 14.2, -0.2], G1, 0.028, LINE);
  line(b, G1, [0, 4.75, 6.9], 0.028, LINE);
  // ends of line that have parted, hanging
  [[2.6, 11.2, -3.0, 2.4], [-3.0, 8.0, -3.1, 1.7], [-2.4, 10.6, -5.6, 2.0], [2.2, 8.3, -0.5, 1.5], [-2.9, 12.0, -0.4, 2.6], [1.5, 14.6, -3.0, 1.9]].forEach(([x, y, z, l], i) => {
    line(b, [x, y, z], [x + (rnd(i) - 0.5) * 0.5, y - l, z - 0.15], 0.035, LINE);
  });
  // the lanterns: one on a post at the stern, one hung under the bowsprit
  b.box(0, 2.3, 6.9, 0.18, 1.9, 0.18, SPAR, TILE.white);
  lantern(b, lit, 0, 4.2, 6.9, 0.55);
  line(b, [0, 3.75, -10.9], [0, 4.45, -10.9], 0.04, SPAR);
  lantern(b, lit, 0, 3.15, -10.9, 0.5);
}

function lantern(b, lit, x, y, z, s) {
  b.box(x, y - 0.1, z, s + 0.12, 0.12, s + 0.12, SPAR, TILE.white);
  lit.box(x, y, z, s, s * 1.15, s, LAMP, TILE.white);
  b.box(x, y + s * 1.15, z, s + 0.16, 0.14, s + 0.16, SPAR, TILE.white);
}

function deck(b) {
  // everything squared away: hatches shut, a rope coiled flat, a barrel lashed
  b.box(0.0, 1.06, -1.5, 1.7, 0.28, 1.3, WALL, TILE.white);   // the grating hatch
  for (let x = -0.6; x <= 0.61; x += 0.3) line(b, [x, 1.36, -2.05], [x, 1.36, -0.95], 0.04, DARK);
  b.box(0.0, 1.06, 1.3, 1.2, 0.2, 1.1, WALL2, TILE.white);
  b.box(0.0, 1.26, 1.3, 0.9, 0.04, 0.8, DARK, TILE.white);
  for (let i = 0; i < 4; i++) b.cyl(1.9, 1.1 + i * 0.1, -0.8, 0.7 - i * 0.05, 0.7 - i * 0.05, 0.1, 8, '#6a604e', TILE.white);
  b.cyl(-1.9, 1.1, 0.9, 0.45, 0.45, 0.9, 8, '#38303a', TILE.white);
}

let own = null;
/** the Raven's two own materials: paint keeps a little of its pale at night; lit things (lamps, the lit room) stay bright */
function materials() {
  if (own) return own;
  const mk = (key, body, extra) => psxMaterial({ vertexColors: true, side: THREE.DoubleSide, key, fragmentColor: { head: '', body }, ...extra });
  // the dark paint is lifted at night so her shape still reads; the halo is its own (the world's glow material is amber and would turn it muddy)
  own = { paint: mk('RavP', 'diffuseColor.rgb /= mix(1.0, max(uLight, 0.05), 0.75);'), lit: mk('RavL', 'diffuseColor.rgb /= max(uLight, 0.05);'),
    halo: psxMaterial({ vertexColors: true, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide, fog: false, key: 'RavH',
      fragmentColor: { head: '', body: 'diffuseColor.rgb *= 1.0 + 9.0 * (1.0 - clamp(uLight, 0.0, 1.0));' } }) };   // stronger as the light goes
  return own;
}

/** build the Raven at (x, z), heading ry; the hull's keel clears the sea by `lift`; returns the group so a test can remove it */
export function buildRaven(scene, x, z, ry = 0, lift = 0.55) {
  const hb = new Builder(), sb = new Builder(), lb = new Builder();
  for (const b of [hb, sb, lb]) { b.doubleSided = true; b.grime = 0; }
  sb.ambient = 0.75;   // cloth keeps its sheen on the side away from the sun
  hull(hb); ruin(hb); cabin(hb, lb); deck(hb); rig(hb, sb, lb);
  const g = new THREE.Group(); g.position.set(x, -SECTIONS[2].keel + lift, z); g.rotation.y = ry;
  const M = materials();
  for (const m of [new THREE.Mesh(hb.geometry(), M.paint), new THREE.Mesh(sb.geometry(), M.paint), new THREE.Mesh(lb.geometry(), M.lit)]) { m.frustumCulled = false; g.add(m); }
  // the cabin's light on the deck in front of the door: a pale pool, no flicker
  const pb = new Builder(); pb.quad([-1.6, 1.2, 2.65], [1.6, 1.2, 2.65], [1.0, 1.08, -0.6], [-1.0, 1.08, -0.6], '#2c3a1c', TILE.white);
  const pool = new THREE.Mesh(pb.geometry(), M.halo); pool.renderOrder = 2; g.add(pool);
  // soft pale-green halos round the two lanterns (half-clear, so they read through fog)
  const hb2 = new Builder(); hb2.ambient = 1;
  for (const [x, y, z, r] of [[0, 4.5, 6.9, 0.8], [0, 3.45, -10.9, 0.7]]) hb2.blob(x, y, z, r * 0.7, r * 0.7, r * 0.7, '#26401c', TILE.white, 0.05, 3);
  for (const [x, y, z] of [[0, 4.5, 6.9], [0, 3.45, -10.9]]) hb2.blob(x, y, z, 1.1, 1.1, 1.1, '#0c1608', TILE.white, 0.08, 5);
  const halo = new THREE.Mesh(hb2.geometry(), M.halo); halo.renderOrder = 3; g.add(halo);
  scene.add(g); return g;
}
