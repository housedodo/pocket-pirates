// Harbours built from a redesign the owner drew (docs/islands/harbours/redesigns, 2026-12-25): the ground plan, the houses and the landmark are set by hand
// here, from the pictures, in place of a rolled shape and a village style. The pier, the quay and its places, the people and the hours stay the harbour's own
// (world.js, harbourplaceart.js). Everything is in the pier's frame: x to the right as you look ashore, z out along the pier, the square at the middle.
// By day the roofs are whole; in the dark mood they have holes, the trees are bare and planks lie loose. No text and no light on anything here.
import { Builder } from './builder.js';
import { TILE } from './textures.js';
import { smoothstep, clamp } from './util.js';
import { rowboat } from './rowboat.js';

const W = TILE.white, PL = TILE.planks, BK = TILE.bark, ST = TILE.stone;
const h01 = (a, b, c) => { const v = Math.sin(a * 12.9898 + b * 78.233 + c * 37.719) * 43758.5453; return v - Math.floor(v); };
const mix = (hex, k) => '#' + [1, 3, 5].map((i) => Math.min(255, Math.round(parseInt(hex.slice(i, i + 2), 16) * k)).toString(16).padStart(2, '0')).join('');

// ---------------------------------------------------------------- the plans
const SLATE = '#5a6e80', SHINGLE = '#7a5e48', CREAM = '#ddd2b8', TEAL = '#a4c0b0', TRIM = '#6a4a34', SHUT = '#3f8078';
export const DRAWN = {
  // Whisker Peak (once Conch Haven): a rock with a village square on it, a higher rock behind, and on that a banded standing stone. Nobody says what the stone is
  '3,12': {
    r: 21.4, lobes: [0.03, 0.022, 0.014], H: 5.6, up: 3.2, grass: ['#62a04c', '#46843f'], dead: ['#87825c', '#6c6a4c'], sand: '#e8cc92', wet: '#c8a878', dirt: '#a88c66', rock: ['#827c7c', '#98918a', '#aea69c'],
    low: [[-2.4, 12.6], [-6.5, 11.2], [-10.4, 8.8], [-14, 4.5], [-15, -2], [-14.2, -8.5], [-11.8, -14], [-7, -17.2], [0, -18], [7, -17], [12.2, -14], [15.2, -8], [16, -1], [14.6, 5], [10.8, 9.4], [6, 11.6], [2.4, 12.6]],
    high: [[-11.6, -9.4], [-12.2, -12], [-10.2, -15.2], [-6, -16.6], [0, -17], [5, -16], [7, -13.6], [5.8, -11.4], [2.5, -9.4], [-3, -8.8], [-8, -8.6]], mid: [-3, -13],
    steps: [{ x0: 0, z0: 13.6, x1: 0, z1: 7.6, y0: 0.85, y1: 5.6, w: 3.4 }, { x0: 8.3, z0: -7.4, x1: 4.6, z1: -11.8, y0: 5.6, y1: 8.8, w: 2.4 }],
    stone: [-6.4, -12.6],
    houses: [   // x, z, which way the door looks (0: to the pier), width, depth, wall height, roof height, wall, roof, and what is built on
      { x: -8, z: 5.2, ry: 1.9, w: 4, d: 3, h: 2.1, rh: 1.9, wall: CREAM, roof: SLATE, porch: 1 },
      { x: 7.6, z: 5.6, ry: 3.4, w: 4.6, d: 3, h: 2, rh: 1.9, wall: CREAM, roof: SLATE, shut: 1, shed: -1 },
      { x: -11.4, z: -3.2, ry: 1.35, w: 3.2, d: 3, h: 3.7, rh: 1.9, wall: CREAM, roof: SLATE, frame: 1, shed: 1 },
      { x: -5.2, z: -5.6, ry: 0.1, w: 4.2, d: 3, h: 2.1, rh: 2, wall: CREAM, roof: SLATE, porch: 1, shut: 1, stack: 1 },
      { x: 0.2, z: -6.5, ry: -0.08, w: 2.8, d: 2.6, h: 2, rh: 1.6, wall: TEAL, roof: SHINGLE },
      { x: 4.4, z: -5.4, ry: -0.45, w: 3, d: 2.7, h: 1.9, rh: 1.8, wall: CREAM, roof: SHINGLE, porch: 1 },
      { x: 11.4, z: 0.4, ry: -1.5, w: 3.4, d: 2.8, h: 2, rh: 2.1, wall: CREAM, roof: SHINGLE, porch: 1, shed: 1 },
      { x: 12.3, z: -5.6, ry: -1.3, w: 3.3, d: 3, h: 3.7, rh: 1.9, wall: CREAM, roof: SLATE, frame: 1, shut: 1, shed: -1 },
      { x: 9.4, z: -11.6, ry: -0.7, w: 2.8, d: 2.5, h: 2, rh: 1.6, wall: TEAL, roof: SHINGLE },
      { x: 0.6, z: -14, ry: 0.35, w: 3.6, d: 2.8, h: 2, rh: 1.9, wall: CREAM, roof: SLATE, stack: 1, porch: 1 }],
    palms: [[-4.9, 9.4, 0.85], [4.7, 9.2, 0.8], [-12.8, 1.9, 0.95], [13.4, -9.6, 0.95], [-3, -15.6, 0.9], [14, 3.4, 0.9]],
    bare: [[-6, 9.2, 0.7], [5.4, 8.6, 0.75], [-12, 1.2, 0.8], [13.6, 3, 0.8], [6.3, -14.4, 0.8], [-2.8, -10.2, 0.7]],
    stones: [[-4.2, 13.7, 1.5], [-12.7, 5, 1.1], [-2.4, -4.2, 1.2]],
    boulders: [[2.9, 13.4, 1.1], [-3, 13.2, 1], [12.6, 11, 0.8], [17.2, 4.6, 1.1], [18, 1.2, 0.7], [16.8, -8, 1], [-16.6, 1.4, 1.1], [-16, 5.6, 0.7], [-15.4, -10.4, 1], [13.6, -15.4, 0.9], [-9.4, -11, 1.3], [-8.2, -15, 1.1], [-3.6, -11.4, 0.8], [9.6, 11.6, 0.6]],
    crates: [[13.6, -2.8], [-9.6, 1.2], [9.9, 4.2]],
  },
};
export const drawnOf = (d) => (d && d.drawn ? DRAWN[d.drawn] : null);
/** a harbour far enough out is always met in its dark mood (uncanny.js darkOf), often under a bright sky: its grass is dead */
const grassOf = (d, P) => ((d.dread || 0) > 0.52 && P.dead ? P.dead : P.grass);
/** world.js describeCell: a drawn harbour takes its size and outline from its plan (the world of seed 1337) */
export function shapeDrawn(desc, key, seed) {
  const P = seed === 1337 && desc.type === 'harbour' ? DRAWN[key] : null; if (!P) return;
  desc.drawn = key; desc.sh = null; desc.H = P.H; desc.r = P.r; P.lobes.forEach((v, i) => { desc.lobes[i] = v; });
}

// ---------------------------------------------------------------- the land
const frame = (d) => { const a = Math.PI / 2 - d.dockTh; return [Math.cos(a), Math.sin(a)]; };
const toPier = (d, x, z) => { const [c, s] = frame(d); return [x * c - z * s, x * s + z * c]; };
export const toIsle = (d, x, z) => { const [c, s] = frame(d); return [x * c + z * s, -x * s + z * c]; };
/** how far (x, z) is outside the outline; less than nothing is inside */
function off(poly, x, z) {
  let best = 1e9, inside = false;
  for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
    const [ax, az] = poly[j], [bx, bz] = poly[i], dx = bx - ax, dz = bz - az, t = clamp(((x - ax) * dx + (z - az) * dz) / (dx * dx + dz * dz), 0, 1);
    best = Math.min(best, Math.hypot(x - ax - dx * t, z - az - dz * t));
    if ((az > z) !== (bz > z) && x < ((bx - ax) * (z - az)) / (bz - az) + ax) inside = !inside;
  }
  return inside ? -best : best;
}
function onSteps(P, x, z, i) {
  const s = P.steps[i], dx = s.x1 - s.x0, dz = s.z1 - s.z0, L = Math.hypot(dx, dz), t = ((x - s.x0) * dx + (z - s.z0) * dz) / (L * L), o = Math.abs((x - s.x0) * dz - (z - s.z0) * dx) / L;
  return t < 0 || t > 1 || o > s.w / 2 ? null : s.y0 + (s.y1 - s.y0) * t;
}
/** the ground at an island point. t: how far out it is, 1 at the shore. `under`: what the terrain mesh takes, without the higher rock (that is built, below) */
export function drawnHeight(d, lx, lz, t, under = false) {
  const P = drawnOf(d), [x, z] = toPier(d, lx, lz), beach = Math.min(0.95, (1 - t) * 6), o = off(P.low, x, z);
  const s0 = onSteps(P, x, z, 0); if (s0 !== null) return under ? s0 - 0.35 : s0;
  let h = beach + (P.H - beach) * (1 - smoothstep(-0.9, 0.1, o));
  if (under) return h;
  const s1 = onSteps(P, x, z, 1); if (s1 !== null) return s1;
  return h + P.up * (1 - smoothstep(-0.5, 0.2, off(P.high, x, z)));
}
/** the rings of the terrain mesh along one bearing: they close up at the cliff, so that its foot and its lip are where the plan has them */
export function drawnRings(d, th, R) {
  const P = drawnOf(d); let e = 4; for (; e < R - 1; e += 0.25) { const [x, z] = toPier(d, Math.cos(th) * e, Math.sin(th) * e); if (off(P.low, x, z) > 0) break; }
  return [0, e * 0.3, e * 0.55, e * 0.8, e - 1.1, e - 0.4, e + 0.3, (e + 0.3 + R) / 2, R * 0.975, R, R * 1.1, R * 1.3].map((r) => r / R);
}
/** painted.js: this ground's own colours, and the trodden earth of the square */
export const drawnTones = (d) => { const P = drawnOf(d); return { grass: grassOf(d, P), sand: P.sand, wet: P.wet, rock: P.rock, dirt: P.dirt, trodden: (lx, lz, n) => {
  const [x, z] = toPier(d, lx, lz), wob = (n - 0.5) * 2.4;
  return Math.hypot(x / 9.4, (z + 0.4) / 6.2) * 7 + wob < 6.6 || (Math.abs(x) < 2 + wob * 0.4 && z > 4 && z < 17) || (z < -5 && z > -8.5 && x > 5.5 + wob && x < 9.5) || (Math.hypot(x - 3.4, z + 11.6) + wob < 2); } }; };
/** may somebody stand here? Not in a house, not on a slope, not in the air (world.js, the people and stalls of the hours) */
export function drawnClear(d, lx, y, lz, ground) {
  const P = drawnOf(d), [x, z] = toPier(d, lx, lz); if (z > 13) return Math.abs(y - 0.84) < 0.4;
  if (Math.abs(ground - y) > 0.5 || onSteps(P, x, z, 1) !== null || Math.hypot(x - P.stone[0], z - P.stone[1]) < 3) return false;
  return P.houses.every((h) => Math.hypot(h.x - x, h.z - z) > Math.hypot(h.w, h.d) / 2 + 0.7);
}

/** the layers a harbour wears as its days go by (world.js harbourState, harbourtime.js) are laid out for flat ground: whole houses that come and go have no
 *  plot in a drawn plan and are left out, and of the rest nothing hangs in the air over the beach */
const NO_PLOT = ['pl_marketFull', 'pl_marketBare', 'pl_build', 'pl_newhouse', 'pl_shut', 'pl_ruin', 'bg_char', 'bg_smoke', 'bg_wisp', 'bg_rebuild', 'bg_done', 'bg_works', 'bg_fest'];
export function trimLayers(d, layers, ground, shore) {
  const yy = drawnOf(d).H; for (const k of NO_PLOT) delete layers[k];
  for (const b of Object.values(layers)) {
    const keep = []; for (let f = 0; f < b.p.length; f += 9) { const x = (b.p[f] + b.p[f + 3] + b.p[f + 6]) / 3, z = (b.p[f + 2] + b.p[f + 5] + b.p[f + 8]) / 3; if (Math.min(b.p[f + 1], b.p[f + 4], b.p[f + 7]) < yy - 0.6 || Math.hypot(x, z) > shore(x, z) || ground(x, z) > yy - 1) keep.push(f / 9); }
    if (keep.length * 9 === b.p.length) continue;
    for (const [k, n] of [['p', 9], ['c', 9], ['cb', 9], ['uv', 6], ['sw', 3]]) b[k] = keep.flatMap((i) => b[k].slice(i * n, i * n + n));
  }
}

// ---------------------------------------------------------------- the kit
/** a square timber from p to q */
function beam(b, p, q, w, col, tile = BK, h = w) {
  const dx = q[0] - p[0], dy = q[1] - p[1], dz = q[2] - p[2], L = Math.hypot(dx, dy, dz);
  b.push(p[0], p[1], p[2], Math.atan2(dx, dz), 1, 1, 1, -Math.asin(dy / L)); b.box(0, -h / 2, L / 2, w, h, L, col, tile); b.pop();
}
const RAG = '#171210';
/** a pitched roof with a sagging ridge along x, eaves at y, in cells of a few shingles each. Whole in B; in D cells are gone and the loft under them is black */
function roof(A, B, D, w, d, y, rh, col, seed, o = 0.38) {
  const n = Math.max(4, Math.round(w)), m = 3, hw = w / 2 + o, hd = d / 2 + o, drop = (o * rh) / (d / 2);
  const at = (i, j, s, up = 0) => { const u = (i / n) * 2 - 1, v = j / m, lift = 0.1 * rh * u * u; return [u * hw, y + 0.16 - drop + (rh + drop) * v + lift * (0.4 + 0.6 * v) + up, s * hd * (1 - v)]; };
  for (const [b, holed] of [[B, false], [D, true]]) {
    b.orient([0, y - 1.5, 0]);
    for (const s of [-1, 1]) for (let i = 0; i < n; i++) for (let j = 0; j < m; j++) {
      const k = h01(i + seed * 3.1, j + s, seed); if (holed && j > 0 && h01(i * 1.7 + seed, j * 2.3, s + 4) < 0.27) continue;
      b.quad(at(i, j, s), at(i + 1, j, s), at(i + 1, j + 1, s), at(i, j + 1, s), mix(holed ? mix(col, 0.72) : col, 0.84 + k * 0.3), W);
    }
    b.orient(null);
  }
  D.push(0, 0, 0, Math.PI / 2); D.gable(0, y - 0.02, 0, d * 0.96, rh * 0.84, w * 0.98, RAG, W, RAG, W); D.pop();
  for (let k = 0; k < 3; k++) { const x = (k - 1) * w * 0.28; for (const s of [-1, 1]) beam(D, [x, y, s * d * 0.5], [x, y + rh * 0.95, 0], 0.11, '#5a4636'); }   // rafters in the gaps
  for (const e of [-1, 1]) for (const s of [-1, 1]) { const i = e < 0 ? 0 : n; beam(A, at(i, 0, s), at(i, m, s), 0.15, TRIM); }                        // the boards at the gables
  { const g = at(0, m, 1), h = at(n / 2, m, 1), q = at(n, m, 1); beam(A, g, h, 0.17, mix(col, 0.7), W); beam(A, h, q, 0.17, mix(col, 0.7), W); }
}
/** the walls up to the ridge */
function walls(A, w, d, h, rh, col, base = true) {
  A.box(0, 0, 0, w, h, d, col, W); A.orient([0, h, 0]); for (const s of [-1, 1]) A.tri([s * w / 2, h, -d / 2], [s * w / 2, h, d / 2], [s * w / 2, h + rh * 0.97, 0], col, W); A.orient(null);   // only the ends: the loft is open, or no hole in the roof would show
  if (base) A.box(0, -0.7, 0, w + 0.14, 0.98, d + 0.14, '#9a948a', ST);
  for (const x of [-1, 1]) for (const z of [-1, 1]) A.box(x * w / 2, 0.2, z * d / 2, 0.2, h - 0.2, 0.2, TRIM, BK);
  for (const z of [-1, 1]) A.box(0, h - 0.14, z * (d / 2 + 0.02), w, 0.18, 0.1, TRIM, BK);
}
function windowAt(A, x, y, z, s, shut, w = 0.62, h = 0.72) {   // on a wall that looks along z
  A.box(x, y - 0.08, z, w + 0.2, h + 0.16, 0.1, TRIM, BK); A.box(x, y, z + s * 0.045, w, h, 0.08, '#201c20', W); A.box(x, y, z + s * 0.07, 0.06, h, 0.07, TRIM, W);
  if (shut) for (const q of [-1, 1]) A.box(x + q * (w / 2 + 0.24), y - 0.04, z + s * 0.05, 0.32, h + 0.08, 0.08, SHUT, PL);
}
function porch(A, B, D, w, z, h, deep, seed, x0 = 0) {   // a plank roof on two posts, a floor and a rail
  A.box(x0, -0.5, z + deep / 2, w, 0.66, deep, '#8a6a4a', PL); for (const s of [-1, 1]) A.box(x0 + s * (w / 2 - 0.12), 0.1, z + deep - 0.14, 0.16, h - 0.35, 0.16, TRIM, BK);
  const n = Math.max(4, Math.round(w * 1.4));
  for (let i = 0; i < n; i++) { const x = x0 - w / 2 - 0.15 + ((i + 0.5) / n) * (w + 0.3), lean = (h01(i, seed, 2) - 0.5) * 0.05;
    for (const [b, k] of [[B, 1], [D, 0.7]]) { if (b === D && h01(i, seed, 7) < 0.3) continue; b.push(x, h + 0.14, z, 0, 1, 1, 1, 0.26 + lean); b.box(0, 0, deep / 2 + 0.12, (w + 0.3) / n - 0.02, 0.09, deep + 0.34, mix('#8a6848', k * (0.85 + h01(i, seed, 1) * 0.3)), PL); b.pop(); } }
  for (const s of [-1, 1]) A.box(x0 + s * (w / 2 - 0.12), 0.62, z + deep / 2, 0.09, 0.09, deep, TRIM, BK);
}
function stack(A, x, y, z, h) { A.box(x, y, z, 0.55, h, 0.55, '#9a948a', ST); A.box(x, y + h, z, 0.7, 0.16, 0.7, '#847e76', ST); }
function shed(A, B, D, h, side, seed) {   // a lean-to on the gable end
  const w = 1.7, d = h.d * 0.8, x = side * (h.w / 2 + w / 2), t = Math.min(2, h.h * 0.75); A.box(x, 0, 0, w, t - 0.45, d, mix(h.wall, 0.94), W); A.box(x, -0.7, 0, w + 0.1, 0.95, d + 0.1, '#9a948a', ST);
  for (const [b, k] of [[B, 1], [D, 0.72]]) { b.push(x, t - 0.05, 0, 0, 1, 1, 1, 0, -side * 0.42); for (let i = 0; i < 4; i++) { if (b === D && h01(i, seed, 5) < 0.3) continue; b.box(0, 0, (i - 1.5) * (d + 0.4) / 4, w + 0.6, 0.1, (d + 0.4) / 4 - 0.02, mix(h.roof, k * (0.86 + h01(i, seed, 3) * 0.26)), W); } b.pop(); }
}
function house(A, B, D, h, seed) {
  const zf = h.d / 2, tall = h.h > 3; walls(A, h.w, h.d, h.h, h.rh, h.wall); roof(A, B, D, h.w, h.d, h.h, h.rh, h.roof, seed);
  A.box(0.1 * h.w, 0.1, zf, 0.95, 1.6, 0.14, TRIM, BK); A.box(0.1 * h.w, 0.1, zf + 0.04, 0.74, 1.48, 0.12, '#4e3a2a', PL);
  const wins = [[-0.3 * h.w, 0.85, zf + 0.12, 0.6, 0.7]]; if (h.w > 3.5) wins.push([0.36 * h.w, 0.85, zf + 0.12, 0.6, 0.7]); if (tall) wins.push([-0.25 * h.w, 2.45, zf + 0.12, 0.6, 0.7], [0.25 * h.w, 2.45, zf + 0.12, 0.6, 0.7]);
  for (const [x, y] of wins) windowAt(A, x, y, zf, 1, h.shut); windowAt(A, 0, 0.9, -zf, -1, h.shut);
  A.push(0, 0, 0, Math.PI / 2); for (const s of [-1, 1]) { windowAt(A, 0, h.h + 0.25, s * h.w / 2, s, false, 0.42, 0.55); if (tall) windowAt(A, 0, 2.4, s * h.w / 2, s, h.shut); } A.pop();
  if (h.frame) for (const z of [-1, 1]) { A.box(0, 1.95, z * (zf + 0.02), h.w, 0.16, 0.1, TRIM, BK); for (const x of [-1, 1]) beam(A, [x * h.w * 0.48, 2.05, z * (zf + 0.02)], [x * h.w * 0.4, 3.5, z * (zf + 0.02)], 0.11, TRIM); }
  if (h.porch) porch(A, B, D, h.w * 0.86, zf, 1.95, 1.2, seed); if (h.stack) stack(A, -h.w * 0.36, h.h + 0.4, -zf * 0.4, h.rh + 0.35); if (h.shed) shed(A, B, D, h, h.shed, seed);
  return wins;
}
/** the standing stone: an eight-sided foot in two courses, a leaning six-sided shaft in worn faces, three bands */
function standingStone(A) {
  const C = ['#7e7690', '#6e677f', '#8c849c', '#767088'], ring = (y, r, n, tw, k) => Array.from({ length: n }, (_, i) => { const a = (i / n) * 6.283 + tw, q = r * (1 + (h01(i, k, 3) - 0.5) * 0.07); return [Math.cos(a) * q + y * 0.012, y, Math.sin(a) * q]; });
  const loft = (rows, n) => { A.orient([0, 5, 0]); for (let j = 0; j < rows.length - 1; j++) for (let i = 0; i < n; i++) { const a = rows[j][i], b = rows[j][(i + 1) % n], c = rows[j + 1][(i + 1) % n], e = rows[j + 1][i]; A.tri(a, b, c, C[(i + j) % 4], W); A.tri(a, c, e, C[(i * 2 + j) % 4], W); } A.orient(null); };
  A.cyl(0, -0.8, 0, 2.5, 2.4, 1.6, 8, '#8a8494', ST, true); A.cyl(0, 0.8, 0, 2.15, 1.9, 1.5, 8, '#7a7486', ST, true); A.cyl(0, 2.3, 0, 2.05, 2.0, 0.55, 8, '#a09ca4', ST, true);
  loft([ring(2.8, 1.62, 6, 0.2, 1), ring(5.2, 1.46, 6, 0.24, 2), ring(7.6, 1.3, 6, 0.18, 3), ring(10.2, 1.12, 6, 0.22, 4), ring(11.9, 0.98, 6, 0.2, 5)], 6);
  const top = ring(11.9, 0.98, 6, 0.2, 5), tip = [0.32, 13.3, -0.1]; A.orient([0, 11, 0]); for (let i = 0; i < 6; i++) A.tri(top[i], top[(i + 1) % 6], tip, C[(i + 1) % 4], W); A.orient(null);
  for (const [y, r] of [[3.7, 1.66], [8.5, 1.36], [9.6, 1.28]]) { A.cyl(y * 0.012, y, 0, r + 0.06, r + 0.02, 0.44, 6, '#b08250', W, true); for (let i = 0; i < 6; i++) { const a = i * 1.047 + 0.52; A.box(Math.cos(a) * (r * 0.9 + 0.06) + y * 0.012, y + 0.13, Math.sin(a) * (r * 0.9 + 0.06), 0.2, 0.18, 0.2, '#c09a62', W); } }
}
function smallStone(A, x, y, z, h, k) { A.push(x, y - 0.2, z, k * 1.3, 1, 1, 1, 0.06, 0.05); A.box(0, 0, 0, 0.7, h, 0.36, '#8c8880', ST); A.blob(0, h, 0, 0.36, 0.28, 0.19, '#8c8880', ST, 0.08, k); A.pop(); }

/** the rock faces: big flat facets from the foot of a cliff to its lip, `gaps` left out where steps go through */
function cliff(A, P, poly, mid, y0, y1, seg, gaps) {
  const N = seg, C = P.rock, edge = (i, o) => { const a = (i / N) * Math.PI * 2, c = Math.cos(a), s = Math.sin(a); let r = 0.5; for (; r < 30; r += 0.15) if (off(poly, mid[0] + c * r, mid[1] + s * r) > 0) break; return [mid[0] + c * (r + o), mid[1] + s * (r + o)]; };
  const J = (i, k) => h01(((i % N) + N) % N, k, y1), row = (k, o, y, jo, jy) => Array.from({ length: N }, (_, i) => { const [x, z] = edge(i, o + (J(i, k) - 0.5) * jo); return [x, y + (J(i, k + 5) - 0.5) * jy, z]; });
  const rows = [row(1, 1.15, y0, 1.1, 0), row(2, 0.7, y0 + (y1 - y0) * 0.45, 1.3, 1.9), row(3, 0.12, y1 + 0.06, 0.4, 0.16), row(4, -1.15, y1 - 0.12, 0.3, 0)];
  const free = (p) => gaps.every((g) => { const dx = g.x1 - g.x0, dz = g.z1 - g.z0, L = Math.hypot(dx, dz), t = ((p[0] - g.x0) * dx + (p[2] - g.z0) * dz) / L, o = Math.abs((p[0] - g.x0) * dz - (p[2] - g.z0) * dx) / L; return o > g.w / 2 - 0.15 || t < -1.5 || t > L + 0.6; });
  A.orient([mid[0], y0 - 2, mid[1]]);
  for (let j = 0; j < 3; j++) for (let i = 0; i < N; i++) {
    const a = rows[j][i], b = rows[j][(i + 1) % N], c = rows[j + 1][(i + 1) % N], e = rows[j + 1][i]; if (![a, b, c, e].every(free)) continue;
    const col = (k) => (j === 2 ? P.grass[k % 2] : C[Math.floor(J(i, j * 3 + k + 9) * 3) % 3]); A.tri(a, b, c, col(0), W); A.tri(a, c, e, col(1), W);
  }
  A.orient(null); return rows[3];
}
function flight(A, P, s, n) {   // stone steps between two cheeks of rock
  const dx = s.x1 - s.x0, dz = s.z1 - s.z0, L = Math.hypot(dx, dz), ry = Math.atan2(dx, dz);
  A.push(s.x0, 0, s.z0, ry);
  for (let i = 0; i < n; i++) { const y = s.y0 + (s.y1 - s.y0) * ((i + 1) / n), z = (i + 0.5) * L / n; A.box((h01(i, n, 1) - 0.5) * 0.12, y - 1.3, z, s.w, 1.3, L / n + 0.1, i % 2 ? '#a09c94' : '#8e8a84', ST); }
  for (const q of [-1, 1]) for (let i = 0; i < 3; i++) { const t = (i + 0.4) / 3, y = s.y0 + (s.y1 - s.y0) * t; A.blob(q * (s.w / 2 + 0.55), y - 0.2, t * L, 0.8, 1.3, 1.25, P.rock[i], W, 0.25, i + q * 3 + n); }
  A.pop();
}
/** the tavern: two storeys of plaster and timber, a steep roof with a cross gable and a dormer, a porch on two sides */
export function drawnTavern(A, B, D, x, y, z, ry) {
  for (const b of [A, B, D]) b.push(x, y, z, ry);
  const w = 5, d = 3.9, h = 3, rh = 2.9; walls(A, w, d, h, rh, CREAM, false); A.box(0, 0, 0, w + 0.12, 0.8, d + 0.12, '#9a948a', ST); roof(A, B, D, w, d, h, rh, SHINGLE, 11, 0.45);
  for (const b of [A, B, D]) b.push(1.15, 0, 0.75, -Math.PI / 2);   // the cross gable, to the front
  walls(A, 2.9, 2.7, h, 2.2, CREAM, false); roof(A, B, D, 2.9, 2.7, h, 2.2, SHINGLE, 12, 0.35); for (const b of [A, B, D]) b.pop();
  const zf = 2.2; windowAt(A, 1.15, h + 0.35, zf, 1, false, 0.6, 0.75); for (const q of [-1, 1]) beam(A, [1.15 + q * 1.25, h + 0.1, zf + 0.04], [1.15 + q * 0.5, h + 1.1, zf + 0.04], 0.13, TRIM); A.box(1.15, h - 0.05, zf + 0.03, 2.8, 0.2, 0.12, TRIM, BK);
  for (const b of [A, B, D]) b.push(-1.35, h + 0.75, 1.15, -Math.PI / 2); A.box(0, 0, 0, 1.2, 0.75, 1, CREAM, W); roof(A, B, D, 1.2, 1, 0.75, 0.6, SHINGLE, 13, 0.2); for (const b of [A, B, D]) b.pop(); windowAt(A, -1.35, h + 0.88, 1.76, 1, false, 0.4, 0.45);
  A.push(0, 0, 0, Math.PI / 2); for (const s of [-1, 1]) { windowAt(A, 0, h + 0.4, s * w / 2, s, false, 0.55, 0.7); for (const q of [-1, 1]) beam(A, [q * 1.7, h + 0.05, s * (w / 2 + 0.03)], [q * 0.4, h + 1.6, s * (w / 2 + 0.03)], 0.12, TRIM); } A.pop();
  A.box(0.9, 0.05, zf, 1.4, 1.95, 0.14, TRIM, BK); A.box(0.9, 0.05, zf + 0.05, 1.16, 1.8, 0.12, '#4e3a2a', PL); windowAt(A, 2.05, 0.95, zf, 1, false, 0.5, 0.6); windowAt(A, -1.5, 0.95, d / 2, 1, false, 0.8, 0.7);
  porch(A, B, D, 3.2, zf, 2.25, 1.1, 5, 1.0); porch(A, B, D, 2.3, d / 2, 2.25, 1.35, 6, -1.75); stack(A, -1.7, h + 1.2, -0.7, 2.6);
  A.cyl(-2.9, 0, 0.4, 0.34, 0.3, 0.8, 7, '#7a5638', PL, true); A.box(2.95, 0, -0.6, 0.7, 0.65, 0.7, '#9a7448', PL);
  for (const b of [A, B, D]) b.pop();
  return [[-1.5, 0.95, d / 2 + 0.12, 0.8, 0.7], [2.05, 0.95, zf + 0.12, 0.5, 0.6], [1.15, h + 0.35, zf + 0.12, 0.6, 0.75]];
}
/** harbourplaceart.js: the shipwright's here is a flat roof of planks on four posts, and a boat nearly done under it */
export function drawnSlip(on, lit) {
  on('all', (b) => {
    for (const x of [-2.6, 2.6]) for (const z of [-2, 1.7]) { b.box(x, -0.5, z, 0.3, 3.75, 0.3, POST, BK); beam(b, [x, 2.4, z], [x - Math.sign(x) * 0.8, 3.15, z], 0.16, POST); }
    for (const z of [-2, 1.7]) b.box(0, 3.1, z, 5.8, 0.24, 0.24, POST, BK); for (let i = 0; i < 9; i++) b.box(-2.88 + i * 0.72, 3.34 + (i % 3) * 0.02, -0.15, 0.68, 0.12, 4.7 + (i % 2) * 0.24, i % 2 ? '#8a6848' : '#7a5a3e', PL);
    for (const z of [-1.3, 0.1, 1.4]) { b.box(0, -0.1, z, 2.3, 0.4, 0.26, POST, BK); for (const s of [-1, 1]) beam(b, [s * 1.1, 0.1, z], [s * 0.8, 1, z], 0.16, POST); }
    b.push(0, 0.75, 0.1, 0.04, 1.15); rowboat(b, '#8a6848', 312); b.pop();
  });
  on('open', (b) => { b.box(2.0, 0.75, 2.4, 1.4, 0.08, 0.5, '#c89a62', PL); for (const x of [1.5, 2.5]) b.box(x, 0, 2.4, 0.1, 0.75, 0.5, POST); for (let i = 0; i < 3; i++) b.box(-2, i * 0.12, 0.6, 0.7, 0.11, 2.4, i % 2 ? '#c89a62' : '#b8885a', PL); });
  on('shut', (b) => b.box(0, 0.5, 1.95, 5, 2.4, 0.08, '#a89a80', TILE.sail)); lit(-2.45, 2.2, 1.95);
}
const POST = '#6b4a34';

/** world.js decorate: the whole island but the pier, the quay and the people. S: { d, dockTh, A, B, D, extra, terrainHeight, palm, deadTree, rng, feet, recordSpot } */
export function buildDrawn(S) {
  const { d, dockTh, A, B, D, extra, palm, deadTree, rng, feet, recordSpot } = S, P = { ...drawnOf(d), grass: grassOf(d, drawnOf(d)) }, turn = Math.PI / 2 - dockTh, all = [A, B, D], g = (x, z) => S.terrainHeight(d, ...toIsle(d, x || 0.001, z));
  const amb = A.ambient; for (const b of all) { b.push(0, 0, 0, turn); b.ambient = 0.66; }   // its faces are big and flat: a little more light on the turned ones
  cliff(A, P, P.low, [0, -1], 0.35, P.H, 34, [P.steps[0]]);
  const lip = cliff(A, P, P.high, P.mid, P.H - 0.3, P.H + P.up, 20, [P.steps[1]]), cy = P.H + P.up - 0.04;
  A.orient([P.mid[0], 0, P.mid[1]]); lip.forEach((p, i) => { const q = lip[(i + 1) % lip.length]; A.tri([p[0], cy, p[2]], [q[0], cy, q[2]], [P.mid[0], cy, P.mid[1]], i % 3 ? P.grass[i % 2] : mix(P.grass[0], 1.08), W); }); A.orient(null);
  A.push(3.2, cy + 0.03, -11.9, 0.7); A.box(0, -0.05, 0, 3.4, 0.08, 2.6, P.dirt, W); A.pop();
  P.steps.forEach((s, i) => flight(A, P, s, i ? 9 : 13));
  P.houses.forEach((h, i) => {
    const y = g(h.x, h.z) + 0.02, ry = h.ry; for (const b of all) b.push(h.x, y, h.z, ry); const wins = house(A, B, D, h, i + 1); for (const b of all) b.pop();
    const [x, z] = toIsle(d, h.x, h.z); feet.push({ x, z, ry: ry + turn, kind: 'cottage', hw: h.w / 2, front: h.d / 2, r: Math.hypot(h.w, h.d) / 2 }); recordSpot(extra, x, y, z, ry + turn, 'cottage', wins);
    if (i === 3) { extra.tavern = { x, z, ry: ry + turn }; const [sx, sz] = toIsle(d, h.x - 1.4, h.z - 0.5); extra.hearth = [sx, y + 4.9, sz]; }   // the evening gathers before the long house on the square
  });
  { const [x, z] = P.stone, y = g(x, z); A.push(x, y, z, 0.3); standingStone(A); A.pop(); const [ix, iz] = toIsle(d, x, z); feet.push({ x: ix, z: iz, ry: 0, kind: 'warehouse', hw: 2.5, front: 2.5, r: 2.6 }); d.markAt = { x: ix, z: iz, y, near: 5, mark: 'stone' }; }
  P.stones.forEach(([x, z, h], i) => smallStone(A, x, g(x, z), z, h, i + 1));
  P.boulders.forEach(([x, z, s], i) => A.blob(x, Math.max(0, g(x, z)) + s * 0.15, z, s, s * 0.75, s * 0.9, P.rock[i % 3], W, 0.3, i + 3));
  P.crates.forEach(([x, z], i) => { const y = g(x, z); A.push(x, y, z, i * 0.7); A.box(0, 0, 0, 0.7, 0.6, 0.7, '#9a7448', PL); if (i % 2 === 0) A.box(0.1, 0.6, 0, 0.55, 0.45, 0.55, '#8a6440', PL); A.pop(); });
  for (let i = 0; i < 70; i++) {   // grass at the edges of the square and under the cliffs, by the plan's own hash
    const a = h01(i, 1, 2) * 6.283, r = 7 + h01(i, 3, 4) * 9, x = Math.cos(a) * r, z = Math.sin(a) * r * 1.05 - 1; if (off(P.low, x, z) > -0.9 || !drawnClear(d, ...((q) => [q[0], g(x, z), q[1]])(toIsle(d, x, z)), g(x, z))) continue;
    for (const [b, c] of [[B, i % 2 ? '#4a8a3c' : '#6aa850'], [D, '#6a6248']]) for (let k = 0; k < 3; k++) { const t = a * 3 + k * 2.1, y = g(x, z) - 0.05; b.tri([x - Math.sin(t) * 0.2, y, z + Math.cos(t) * 0.2], [x + Math.sin(t) * 0.2, y, z - Math.cos(t) * 0.2], [x + Math.cos(t) * 0.35, y + 0.55, z + Math.sin(t) * 0.35], c, W); }
  }
  // the dark mood: loose planks at the landing, two things left in the middle of the work
  for (let i = 0; i < 7; i++) { D.push((h01(i, 5, 5) - 0.5) * 2, 0.87, 15.5 + i * 2.4, h01(i, 6, 6) * 3, 1, 1, 1, 0.03, 0.05); D.box(0, 0, 0, 0.3, 0.07, 1.7, '#5a4a3c', PL); D.pop(); }
  D.push(1.2, P.H, 1.6, 0.4); D.box(0, 0.7, 0, 1.9, 0.1, 1, '#5e4a38', PL); for (const x of [-0.8, 0.8]) D.box(x, 0, 0, 0.12, 0.7, 0.8, '#4a3a2c', BK); for (const [x, z] of [[-0.5, 0.2], [0.1, -0.2], [0.6, 0.15]]) D.cyl(x, 0.8, z, 0.17, 0.2, 0.06, 7, '#b0a898', W, true); D.box(-0.3, 0, 1, 1.4, 0.4, 0.34, '#54422f', PL); D.pop();   // a table laid in the square
  D.push(-3.6, P.H, 2.6, 1); D.blob(0, 0.05, 0, 0.8, 0.16, 0.8, '#1c1612', BK, 0.3, 7); for (const s of [-0.75, 0.75]) D.box(s, 0, 0, 0.1, 1.35, 0.1, '#4a3a2a', BK); D.box(0, 1.28, 0, 1.7, 0.08, 0.08, '#4a3a2a', BK); D.cyl(0, 0.55, 0, 0.32, 0.36, 0.45, 6, '#2e2a28', W, true); D.pop();   // the pot still over a cold fire
  for (const b of all) { b.pop(); b.ambient = amb; }
  for (const [x, z, s] of P.palms) { const [ix, iz] = toIsle(d, x, z); palm(A, B, D, ix, g(x, z), iz, rng, s); }
  for (const [x, z, s] of P.bare) { const [ix, iz] = toIsle(d, x, z); deadTree(D, ix, g(x, z), iz, rng, s); }
}
