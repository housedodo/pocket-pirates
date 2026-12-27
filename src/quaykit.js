// Each sea's own quayside (owner, 2026-12-27: "yes, do all of them"): the pier, the four places by the landing (harbourplaceart.js) and
// what stands round them, so that the quay says where you are before the town behind it does. The towns are not touched, hand-made or
// not. Home keeps the plain quay it has. Crown: dressed stone, one blue, a guard on the pier. Free Cays: warm wood, many colours,
// bunting. Reef: dark weathered planks, covered cargo, shaded lamps, a landing under the pier. Lantern: white stone, orange lamp posts,
// a light. Drowned: pale stone, grey cloth, broken columns, and one of three great ruins behind the town.
import { Builder } from './builder.js';
import { TILE } from './textures.js';
import { mats } from './psx.js';
import { hash2, mulberry32 } from './util.js';

export const QUAY = {
  crown: { pier: '#e0dacb', pierTile: TILE.stone, pile: '#c8c0b0', deck: '#d8d2c2', deckTile: TILE.stone, edge: '#2c4c9c', post: '#2e2e34', counter: '#c8c0b0', counterTile: TILE.stone, wall: '#d8d0bc', awn: [['#2c4c9c', '#2c4c9c'], ['#2c4c9c', '#2c4c9c']], trim: '#e8b83a', desk: '#2c4c9c', shed: 'slate', lamp: '#ffd890' },
  free: { pier: '#ffe6c4', pierTile: TILE.planks, pile: '#ffffff', deck: '#d8a868', deckTile: TILE.planks, post: '#8a5a34', counter: '#c8844a', counterTile: TILE.planks, awn: [['#e85a3a', '#f0c030'], ['#2a9a9a', '#e8507a']], trim: null, desk: '#f0c030', shed: 'patch', lamp: '#ffb040' },
  reef: { pier: '#8c745c', pierTile: TILE.planks, pile: '#7a6a5a', deck: '#6e5640', deckTile: TILE.planks, post: '#4a3a2a', counter: '#6a523a', counterTile: TILE.planks, awn: [['#6e7048', '#5a5c3c'], ['#7a5c40', '#6e7048']], trim: null, desk: '#6e7048', shed: 'planks', lamp: '#c87830', hood: true },
  lantern: { pier: '#eeeade', pierTile: TILE.stone, pile: '#d8d4c8', deck: '#e8e4d8', deckTile: TILE.stone, edge: '#d8702a', post: '#d8702a', counter: '#f2ece0', counterTile: TILE.white, wall: '#eeeadc', awn: [['#f6f2e8', '#ece6d6'], ['#f6f2e8', '#ece6d6']], trim: null, desk: '#f6f2e8', shed: 'white', lamp: '#ffc060' },
  drowned: { pier: '#cfccc0', pierTile: TILE.stone, pile: '#b8b6ac', deck: '#b8b4a8', deckTile: TILE.stone, post: '#c8c6ba', counter: '#c8c4b8', counterTile: TILE.stone, awn: [['#8a8890', '#a8a6ac'], ['#a8a6ac', '#8a8890']], trim: null, desk: '#8a8890', shed: 'columns', lamp: '#d8c890' },
};
export const quayOf = (d) => (d && !d.fogHaven ? QUAY[d.region] || null : null);

/** the roof of the shipwright's shed, in the water's own way; false: the caller draws its plain one */
export function shedRoof(b, k) {
  if (!k) return false;
  const stone = () => { for (const x of [-2.6, 2.6]) for (const z of [-2.2, 1.6]) b.box(x, -0.1, z, 0.5, 3.2, 0.5, '#d8d0bc', TILE.stone); };
  const slopes = (cols, seed) => { const r = mulberry32(seed); for (const s of [-1, 1]) { b.push(s * 1.6, 3.55, -0.3, 0, 1, 1, 1, 0, -s * 0.36); for (let i = 0; i < 9; i++) b.box(0, (i % 2) * 0.05, -2.14 + i * 0.535, 3.45, 0.13, 0.5, cols[Math.floor(r() * cols.length)], TILE.planks); b.pop(); } b.box(0, 4.12, -0.3, 0.26, 0.2, 5.0, '#5a4430', TILE.bark); };
  if (k.shed === 'slate') { b.gable(0, 3.1, -0.3, 6.0, 1.3, 4.8, '#2c4c9c', TILE.white, '#d8d0bc'); b.box(0, 4.36, -0.3, 0.14, 0.1, 4.9, '#e8b83a'); stone(); }
  else if (k.shed === 'patch') slopes(['#e87a58', '#f4d060', '#56b8a8', '#c85a4a', '#8ac870', '#7a9ac0'], 41);   // patched out of many boats
  else if (k.shed === 'planks') slopes(['#8c745c', '#6e5a46', '#a0866a', '#5c4a3a'], 43);                          // grey weathered boards
  else if (k.shed === 'white') { for (let i = 0; i < 4; i++) b.box(0, 3.15 + i * 0.28, -0.3, 6.0 - i * 1.3, 0.3, 4.9 - i * 0.35, i % 2 ? '#e8e4da' : '#f8f6f0', TILE.white); b.box(2.5, 3.2, -1.8, 0.6, 1.8, 0.6, '#f2ece0', TILE.stone); }   // the stepped limestone roof and its chimney
  else { for (const x of [-2.6, 2.6]) for (const z of [-2.2, 1.6]) { b.cyl(x, -0.1, z, 0.34, 0.28, 3.4, 8, '#c8c4b8', TILE.stone, false); b.box(x, 3.3, z, 0.8, 0.22, 0.8, '#d6d2c4', TILE.stone); } b.box(0, 3.55, -2.2, 6.0, 0.4, 0.55, '#c2beb2', TILE.stone); b.box(-1.4, 3.55, 1.6, 3.2, 0.4, 0.55, '#c2beb2', TILE.stone); b.push(0, 3.35, -0.5, 0, 1, 1, 1, 0.16, 0.05); b.box(-0.4, 0, 0, 4.6, 0.08, 3.6, '#8a8890', TILE.sail); b.pop(); }
  return true;
}

// ---------------------------------------------------------------- the pier itself: each sea builds its own, two ways
/** a small difference between two harbours of one sea */
export const pierKind = (d) => Math.abs(hash2(d.seed, 29, 11)) % 2;
/** the side of the pier the harbour's own jetty is on (as world.js lays it), in the pier's frame */
const jettySide = (d) => ((d.handLaid || hash2(d.seed, 31, 7) & 1) ? -1 : 1);
/** a stone causeway: a coped deck on piers, stepped into arches between them */
function causeway(A, z0, z1, face, pier, cope) {
  const span = 3.4;
  for (let z = z0; z < z1 - 0.05; z += span) {
    const l = Math.min(span, z1 - z), c = z + 0.5;
    A.box(0, -1.8, c, 2.86, 2.4, 1.0, pier, TILE.stone); A.box(0, 0.1, c, 2.9, 0.12, 1.14, cope, TILE.stone);   // the pier and its footing course
    if (l < span) continue;
    for (const [at, h, w] of [[1.2, 0.36, 0.4], [1.55, 0.18, 0.34]]) for (const t of [z + at, z + span + 1 - at]) if (t < z1) A.box(0, 0.6 - h, t, 2.86, h, w, face, TILE.stone);   // the arch's haunches
  }
  A.box(0, 0.58, (z0 + z1) / 2, 2.86, 0.14, z1 - z0, face, TILE.white);
}
/** the pier in the pier's frame, deck top at 0.84. All of it is in the island's own meshes, so what reaches past the pier's width is solid
 *  (decosolid.js). After the owner's concept sheet (2026-12-27). false: the caller builds its plain one */
export function pierDeck(A, d, z0, z1) {
  if (!quayOf(d) || d.fine) return false;
  const v = pierKind(d), r = mulberry32((d.seed || 1) ^ 0x517), L = z1 - z0, zc = (z0 + z1) / 2, W = 2.8;
  const each = (step, fn) => { for (let z = z0, i = 0; z < z1 - 0.05; z += step, i++) fn(z, Math.min(step, z1 - z), i); };
  if (d.region === 'crown') {   // pale dressed stone, iron bollards capped in brass, heavy chain
    causeway(A, z0, z1, '#d8d0bc', '#c4bcA8', '#ece6d4');
    each(1.15, (z, l, i) => { for (const x of [-0.7, 0.1 + (i % 2) * 0.35]) A.box(x + (i % 2) * 0.18, 0.72, z + l / 2, x < 0 ? 1.15 : 1.3, 0.12, l - 0.06, (i + (x < 0)) % 3 ? '#e4ddc8' : '#cfc7b2', TILE.white); });
    for (const s of [-1, 1]) A.box(s * 1.34, 0.72, zc, 0.2, 0.16, L, '#f2ecdc', TILE.white);
    for (const s of [-1, 1]) for (let z = z0 + 2.2; z < z1 - 0.3; z += 3.4) {
      A.cyl(s * 1.3, 0.86, z, 0.2, 0.17, 0.66, 8, '#22242c', TILE.white, true); A.cyl(s * 1.3, 1.52, z, 0.21, 0.12, 0.2, 8, '#e8b83a', TILE.white, true);
      if (z + 3.4 < z1 - 0.3) for (let k = 0; k < 6; k++) { const t = (k + 0.5) / 6; A.box(s * 1.3, 1.36 - Math.sin(t * Math.PI) * 0.3, z + 0.2 + t * 3.0, 0.1, 0.1, 0.48, k % 2 ? '#2e3038' : '#484a54'); }
    }
  } else if (d.region === 'lantern') {   // the same stone, whitewashed, with white slats laid across
    causeway(A, z0, z1, '#e8e4d8', '#d8d4c6', '#f8f6ee');
    each(0.62, (z, l, i) => A.box(0, 0.72, z + l / 2, W + (i % 2 ? 0.08 : 0), 0.12, l - 0.1, i % 4 === 3 ? '#e4dfd0' : '#faf7ee', TILE.white));
    for (const s of [-1, 1]) A.box(s * 0.95, 0.8, zc, 0.12, 0.045, L, '#cfc8b8', TILE.white);
  } else if (d.region === 'free') {   // planks off many boats, every colour, on crooked poles lashed with rope
    const paints = v ? ['#e8c870', '#d0a850', '#f0d890', '#c89a48', '#56b8a8', '#e87a58'] : ['#d86048', '#f0c040', '#48a898', '#c89058', '#8ab860', '#e8805a', '#f0dcb0'];
    each(0.58, (z, l, i) => { const w = W + (r() - 0.5) * 0.5; A.push((r() - 0.5) * 0.16, 0.64 + (r() - 0.5) * 0.03, z + l / 2, (r() - 0.5) * 0.08); A.box(0, 0, 0, w, 0.19, l - 0.09, paints[(i * 3 + Math.floor(r() * 3)) % paints.length], TILE.white); A.pop(); });
    for (const s of [-1, 1]) A.box(s * 1.05, 0.44, zc, 0.24, 0.22, L, '#8a5a34', TILE.bark);
    for (let z = z0 + 2.4; z < z1; z += 3.1) for (const s of [-1, 1]) {
      A.push(s * 1.36, -1.8, z, 0, 1, 1, 1, (r() - 0.5) * 0.1, (r() - 0.5) * 0.12); A.cyl(0, 0, 0, 0.19, 0.15, 3.3 + r() * 0.6, 6, '#a8703c', TILE.bark, true);
      for (const y of [2.72, 2.88]) A.cyl(0, y, 0, 0.21, 0.21, 0.09, 6, '#e8d098', TILE.rope, false); A.pop();
      A.push(s * 1.1, 0.2, z, 0, 1, 1, 1, 0, s * 0.75); A.box(0, -0.6, 0, 0.14, 1.1, 0.14, '#8a5a34', TILE.bark); A.pop();   // a brace
    }
  } else if (d.region === 'reef') {   // dark crooked boards on square timbers, a low landing under it with a ladder
    each(0.62, (z, l, i) => { A.push((r() - 0.5) * 0.18, 0.63 + (r() - 0.5) * 0.04, z + l / 2, (r() - 0.5) * 0.1); A.box(0, 0, 0, W - r() * 0.45, 0.18, l - 0.13, ['#8c745c', '#6e5a46', '#9a8268', '#5c4a3a'][Math.floor(r() * 4)], TILE.planks); A.pop(); });
    for (const s of [-1, 1]) A.box(s * 1.0, 0.44, zc, 0.22, 0.2, L, '#3e3024', TILE.bark);
    for (let z = z0 + 2.6; z < z1; z += 3.2) for (const s of [-1, 1]) { const h = 2.9 + r() * 0.9; A.box(s * 1.36, -1.8, z, 0.26, h, 0.26, '#4a3a2a', TILE.bark); A.box(s * 1.36, -1.8 + h, z, 0.34, 0.08, 0.34, '#8c745c', TILE.planks); }
    const s = -jettySide(d), a = z0 + 3.4;
    for (let z = a, i = 0; z < a + 4.2; z += 0.55, i++) A.box(s * 2.55, 0.16, z, 2.1, 0.13, 0.47, i % 3 ? '#6e5a46' : '#8c745c', TILE.planks);
    for (const x of [1.75, 3.45]) for (const z of [a, a + 3.9]) A.box(s * x, -1.8, z, 0.22, 2.35, 0.22, '#4a3a2a', TILE.bark);
    for (const x of [2.15, 2.65]) A.box(s * x, 0.2, a - 0.3, 0.09, 1.05, 0.09, '#a08458', TILE.bark); for (let y = 0.42; y < 1.1; y += 0.22) A.box(s * 2.4, y, a - 0.3, 0.55, 0.06, 0.07, '#a08458', TILE.bark);   // the ladder
  } else if (d.region === 'drowned') {
    const M = ['#cfccc0', '#b4b1a6', '#c2bfb4'];
    if (v === 0) {   // great slabs, some of them sunk at one side
      each(2.2, (z, l, i) => { const tip = i % 4 === 2 ? 0.07 : (r() - 0.5) * 0.025; A.push((r() - 0.5) * 0.1, 0.6 - (i % 4 === 2 ? 0.06 : 0), z + l / 2, (r() - 0.5) * 0.04, 1, 1, 1, 0, tip); A.box(0, 0, 0, W - r() * 0.3, 0.24, l - 0.14, M[i % 3], TILE.stone); A.pop(); });
      for (let z = z0 + 3; z < z1; z += 4.4) for (const s of [-1, 1]) A.cyl(s * 1.25, -1.8, z, 0.36, 0.3, 2.45, 6, '#a8a498', TILE.stone);
    } else {   // a paved way of small stones, a fluted column lying along its edge
      each(0.7, (z, l, i) => { for (let k = 0; k < 4; k++) A.box(-1.02 + k * 0.68 + (i % 2) * 0.12, 0.62, z + l / 2, 0.6, 0.2 + r() * 0.03, l - 0.07, M[Math.floor(r() * 3)], TILE.stone); });
      A.box(0, 0.4, zc, W - 0.3, 0.22, L, '#8a877e', TILE.stone);
      for (let z = z0 + 3; z < z1; z += 3.4) for (const s of [-1, 1]) A.cyl(s * 1.25, -1.8, z, 0.3, 0.26, 2.45, 6, '#c8c4b8', TILE.stone);
      for (let z = z0 + 3; z < z1 - 2; z += 5) A.box(1.34, 0.84, z, 0.26, 0.26, 2.2 + r(), '#d6d2c4', TILE.stone);
    }
  }
  return true;
}

// ---------------------------------------------------------------- what stands round the pier
const flag = (b, x0, y0, x1, y1, z, i, col) => { const t = (i + 0.5) / 9, x = x0 + (x1 - x0) * t, y = y0 + (y1 - y0) * t - Math.sin(t * Math.PI) * 0.35; b.tri([x - 0.14, y, z], [x + 0.14, y, z], [x, y - 0.38, z], col, TILE.sail); };

/** a thin cord from a to c (lies in the plane it is seen in) */
const cord = (b, a, c, col = '#f4e4b0', w = 0.065) => { const dx = c[0] - a[0], dy = c[1] - a[1], l = Math.hypot(dx, dy) || 1, ox = -dy / l * w, oy = dx / l * w; b.quad([a[0] - ox, a[1] - oy, a[2]], [c[0] - ox, c[1] - oy, c[2]], [c[0] + ox, c[1] + oy, c[2]], [a[0] + ox, a[1] + oy, a[2]], col, TILE.white); };
/** a net hung between two points, sagging, with cork floats on its head rope */
function net(b, x0, x1, y, z, drop, sag, col = '#efe0ae') {
  const n = Math.max(4, Math.round(Math.abs(x1 - x0) / 0.55)), top = (t) => [x0 + (x1 - x0) * t, y - Math.sin(t * Math.PI) * sag, z], low = (t) => [x0 + (x1 - x0) * t, y - drop * (0.55 + 0.45 * Math.sin(t * Math.PI)) - Math.sin(t * Math.PI) * sag, z];
  const mix = (t, k) => { const p = top(t), r = low(t); return [p[0], p[1] + (r[1] - p[1]) * k, z]; };
  for (let i = 0; i < n; i++) {
    cord(b, top(i / n), top((i + 1) / n), '#b89a68', 0.09);
    for (const k of [0.5, 1]) cord(b, mix(i / n, k), mix((i + 1) / n, k), col);
    cord(b, mix(i / n, 0), mix((i + 1) / n, 1), col, 0.035); cord(b, mix((i + 1) / n, 0), mix(i / n, 1), col, 0.035);
    if (i % 2) { const p = top(i / n); b.blob(p[0], p[1], z, 0.14, 0.11, 0.11, i % 4 === 1 ? '#c8402a' : '#c89a62', TILE.white, 0, i); }
  }
}
/** a screen of reed matting: bundles of uneven height, lashed twice */
function matting(b, x0, x1, y, z, h, seed) {
  const cols = ['#f0d488', '#d8b866', '#fae4a0', '#c4a258'], r = mulberry32(seed);
  for (let x = x0, i = 0; x < x1; x += 0.24, i++) b.box(x, y, z + (i % 3) * 0.03, 0.22, h * (0.86 + r() * 0.2), 0.09, cols[(i + Math.floor(r() * 2)) % 4], TILE.white);
  for (const k of [0.25, 0.7]) b.box((x0 + x1) / 2, y + h * k, z + 0.09, x1 - x0 + 0.2, 0.09, 0.06, '#5a4430', TILE.rope);
  for (const x of [x0 - 0.15, x1 + 0.05]) b.cyl(x, y - 0.6, z, 0.11, 0.09, h + 1.1, 5, '#4a3a2a', TILE.bark);
}

/** S: { d, R, m (the market's side), P (where the places stand), states, turn, g (ground at island x, z), person } : all drawn in the pier's frame, none of it solid */
export function quayExtras(S) {
  const { d, R, m, P, states, turn, g, person } = S, k = quayOf(d); if (!k) return;
  const make = (when, mat, fn) => { const b = new Builder(); b.doubleSided = true; b.push(0, 0, 0, turn); fn(b); b.pop(); states.push({ b, when, mat }); };
  const all = (fn) => make(() => true, undefined, fn), night = (fn) => make((i) => i.isDark || !!(i.tod && i.tod.night > 0.35), mats.glow, fn);
  const rng = mulberry32((d.seed || 1) ^ 0x9a7);
  if (d.region === 'crown') {
    all((b) => {
      for (const z of [R + 2.6, R + 7.4]) for (const s of [-1, 1]) {   // the one banner, both sides
        b.cyl(s * 1.62, -1.6, z, 0.13, 0.1, 6.2, 6, k.post, TILE.white); b.blob(s * 1.62, 4.75, z, 0.16, 0.16, 0.16, '#e8b83a', TILE.white, 0, 1);
        b.box(s * 2.05, 2.5, z, 0.8, 1.9, 0.06, '#2c4c9c', TILE.sail); b.box(s * 2.05, 2.5, z, 0.82, 0.16, 0.08, '#e8b83a'); b.box(s * 2.05, 3.35, z + 0.01, 0.34, 0.34, 0.08, '#e8b83a');
      }
      b.box(-m * 2.5, -1.8, R - 0.4, 2.0, 2.62, 1.8, '#d8d0bc', TILE.stone);   // the guard's plinth and box
      b.box(-m * 2.5, 0.82, R - 1.1, 1.4, 2.3, 0.22, '#e4ddc8', TILE.stone); for (const s of [-0.66, 0.66]) b.box(-m * 2.5 + s, 0.82, R - 0.7, 0.2, 2.3, 0.8, '#e4ddc8', TILE.stone);
      b.cyl(-m * 2.5, 3.1, R - 0.75, 1.05, 0.02, 1.25, 6, '#2c4c9c', TILE.white, true); b.blob(-m * 2.5, 4.4, R - 0.75, 0.12, 0.12, 0.12, '#e8b83a', TILE.white, 0, 1);
      b.cyl(m * 3.2, -1.6, R - 0.6, 0.12, 0.09, 6.0, 6, '#1e2028', TILE.white); b.box(m * 3.2, 4.4, R - 0.6, 0.5, 0.6, 0.5, '#ffe0a0', TILE.glow); b.cyl(m * 3.2, 5.0, R - 0.6, 0.45, 0.02, 0.4, 4, '#1e2028', TILE.white, true);
    });
    make((i) => !i.isDark, undefined, (b) => { person(b, 'harbourmaster', -m * 2.5, 0.82, R - 0.2, 0, rng); b.cyl(-m * 1.85, 0.82, R - 0.1, 0.05, 0.05, 2.6, 5, '#4a3524', TILE.bark); b.box(-m * 1.85, 3.42, R - 0.1, 0.24, 0.42, 0.05, '#c8ccd4'); });
  } else if (d.region === 'free') {
    all((b) => {
      const cols = ['#e85a3a', '#f0c030', '#2a9a9a', '#e8507a', '#5ec45a', '#f8f0dc'], zs = [R + 0.6, R + 5.4, R + 10.2];
      for (const z of zs) for (const s of [-1, 1]) b.cyl(s * 1.66, -1.6, z, 0.11, 0.08, 6.0 + (s > 0 ? 0.3 : 0), 6, '#a8703c', TILE.bark);
      const hang = (x0, z0, x1, z1, k) => { for (let i = 0; i < 8; i++) { const t = i / 8, u = (i + 1) / 8, at = (q) => [x0 + (x1 - x0) * q, 4.2 - Math.sin(q * Math.PI) * 0.55, z0 + (z1 - z0) * q], a = at(t), c = at(u);
        b.quad(a, c, [c[0], c[1] + 0.05, c[2]], [a[0], a[1] + 0.05, a[2]], '#6a4a2a', TILE.rope); if (i) b.blob(a[0], a[1] - 0.24, a[2], 0.17, 0.21, 0.17, cols[(i + k) % cols.length], TILE.white, 0, i); } };
      for (const s of [-1, 1]) for (let j = 0; j < 2; j++) hang(s * 1.66, zs[j], s * 1.66, zs[j + 1], j * 3 + (s > 0 ? 1 : 0));
      b.box(0, 4.3, zs[0], 3.3, 0.04, 0.04, '#6a4a2a', TILE.rope); for (let i = 0; i < 9; i++) flag(b, -1.66, 4.34, 1.66, 4.34, zs[0], i, cols[i % cols.length]);
      b.box(m * 2.6, 0.2, R - 0.8, 1.5, 0.7, 1.0, '#a8703c', TILE.planks); b.box(m * 2.6, 0.9, R - 0.8, 1.6, 0.06, 1.1, '#c8402e', TILE.sail); b.box(m * 2.6, 0.5, R - 0.27, 1.0, 0.4, 0.06, '#c8402e', TILE.sail);   // a crate with a cloth over it
      b.cyl(m * 2.2, 0.96, R - 0.8, 0.3, 0.36, 0.62, 8, '#c8402e', TILE.planks); b.cyl(m * 2.2, 1.58, R - 0.8, 0.32, 0.3, 0.07, 8, '#f4ead0', TILE.sail);   // the drum
      b.push(m * 3.0, 1.0, R - 0.75, 0.6, 1, 1, 1, 0, 0.3); b.blob(0, 0.2, 0, 0.24, 0.3, 0.1, '#a8602c', TILE.planks, 0, 2); b.blob(0, 0.58, 0, 0.18, 0.2, 0.09, '#a8602c', TILE.planks, 0, 3); b.box(0, 0.68, 0, 0.09, 0.5, 0.07, '#3a2618'); b.pop();   // and the fiddle
    });
  } else if (d.region === 'reef') {
    all((b) => {
      // reed matting behind the places, so that what is traded there is not seen from the water
      for (const [id, half, h] of [['market', 3.3, 3.5], ['tavern', 3.9, 2.6], ['wright', 3.4, 3.9]]) { const p = P[id]; if (!p) continue; b.push(p.x, 0, p.z, p.yaw); matting(b, -half, half, 0.6, id === 'tavern' ? -2.7 : id === 'wright' ? -2.6 : -1.15, h, (d.seed || 1) + half * 10); b.pop(); }
      // and nets drying: across the pier on tall poles, and on a frame behind the market and behind the tavern
      for (const s of [-1, 1]) { const x0 = s * 1.7, x1 = s * 4.6; for (const x of [x0, x1]) b.cyl(x, -1.6, R - 0.2, 0.12, 0.09, 4.0, 5, '#4a3a2a', TILE.bark); net(b, Math.min(x0, x1), Math.max(x0, x1), 2.3, R - 0.15, 1.4, 0.25); }   // nets over the rails at the pier's foot
      for (const [id, s] of [['market', m], ['tavern', -m]]) {
        const p = P[id]; if (!p) continue; const z = p.z - 3.4, x0 = p.x - 3.2, x1 = p.x + 3.2;
        for (const x of [x0, p.x, x1]) b.cyl(x, -0.6, z, 0.14, 0.09, 7.2 + (x === p.x ? 0.7 : 0), 5, '#4a3a2a', TILE.bark);
        net(b, x0, p.x, 6.3, z + 0.05, 2.9, 0.5); net(b, p.x, x1, 6.3, z + 0.05, 2.3, 0.8, '#d8c890');
      }
      for (const [x, z] of [[m * 1.9, R - 0.6], [m * 2.6, R - 1.4]]) { b.box(x, 0.6, z, 0.9, 0.75, 0.9, '#6a5036', TILE.planks); b.box(x, 1.35, z, 1.0, 0.14, 1.0, '#7a5c40', TILE.sail); }
      const kx = -m * 6.5, kz = R - 4;   // the Brotherhood's red kite, up on its line
      cord(b, [-m * 3.0, 2.2, R - 0.2], [kx, 9.6, kz], '#d8ccb0', 0.03);
      b.quad([kx, 11.4, kz], [kx - 0.95, 10.2, kz], [kx, 8.7, kz], [kx + 0.95, 10.2, kz], '#d8402c', TILE.white);
      for (let i = 0; i < 5; i++) { const x = kx + m * (0.35 + i * 0.3), y = 8.6 - i * 0.45; b.tri([x - 0.2, y + 0.1, kz], [x + 0.2, y - 0.1, kz], [x, y - 0.3, kz], i % 2 ? '#d8402c' : '#f0dcb0', TILE.white); }
    });
  } else if (d.region === 'lantern') {
    all((b) => {
      for (const s of [-1, 1]) for (let j = 0; j < 3; j++) {   // lamps at even steps; two of them truly shine
        const x = s * 1.62, z = R + 1 + j * 4.3 + (s > 0 ? 0.6 : 0), lit = j === 1;
        b.cyl(x, -1.6, z, 0.12, 0.1, 5.0, 6, '#2a2622', TILE.white); b.box(x - s * 0.22, 3.34, z, 0.55, 0.08, 0.08, '#2a2622');
        b.box(x - s * 0.45, 2.72, z, 0.34, 0.46, 0.34, '#ffd070', lit ? TILE.glow : TILE.white); b.box(x - s * 0.45, 3.18, z, 0.44, 0.1, 0.44, '#2a2622'); b.box(x - s * 0.45, 2.66, z, 0.4, 0.07, 0.4, '#2a2622');
      }
      for (const s of [-1, 1]) for (let z = R - 2.6; z < R - 0.2; z += 1.25) b.box(s * 2.05, -0.4, z, 0.55, 1.5, 1.15, '#f6f2e8', TILE.stone);   // white walls at the landing
      b.cyl(m * 2.7, -0.4, R - 0.4, 0.1, 0.1, 3.1, 5, '#e8e4da', TILE.white); b.box(m * 2.45, 2.6, R - 0.4, 0.6, 0.08, 0.08, '#2a2622'); b.cyl(m * 2.25, 2.1, R - 0.4, 0.28, 0.1, 0.42, 8, '#d8a83a', TILE.white, true);   // the bell
      if (!d.handLaid) {   // the signal tower, on its own white footing
        const x = -m * 3.8, z = R + 0.6;
        b.box(x, -2.2, z, 3.0, 3.1, 3.0, '#e4e0d2', TILE.stone); b.box(x, 0.9, z, 3.2, 0.18, 3.2, '#f8f6ee', TILE.stone);
        b.cyl(x, 1.08, z, 1.2, 0.9, 4.3, 8, '#f8f6f0', TILE.white); b.box(x, 1.1, z + 1.14, 0.6, 1.0, 0.1, '#5a4430', TILE.planks); b.box(x, 3.3, z + 1.0, 0.36, 0.5, 0.1, '#2e3a44');
        b.cyl(x, 5.38, z, 1.35, 1.35, 0.22, 8, '#e4e0d2', TILE.stone, true); for (let i = 0; i < 8; i++) { const a = i / 8 * Math.PI * 2; b.box(x + Math.cos(a) * 1.25, 5.6, z + Math.sin(a) * 1.25, 0.09, 0.55, 0.09, '#2a2622'); } b.cyl(x, 6.1, z, 1.3, 1.3, 0.07, 8, '#2a2622', TILE.white, false);
        b.box(x, 5.6, z, 0.9, 1.0, 0.9, '#ffd070', TILE.glow); for (const dx of [-0.5, 0.5]) for (const dz of [-0.5, 0.5]) b.box(x + dx, 5.6, z + dz, 0.12, 1.05, 0.12, '#2a2622');
        b.cyl(x, 6.65, z, 0.95, 0.05, 0.9, 8, '#4a4a52', TILE.white, true); b.blob(x, 7.6, z, 0.12, 0.16, 0.12, '#d8a83a', TILE.white, 0, 1);
      }
    });
    if (!d.handLaid) night((b) => b.box(-m * 3.8, 5.56, R + 0.6, 1.3, 1.1, 1.3, '#ffc060', TILE.glow));
  } else if (d.region === 'drowned') {
    all((b) => {
      for (let i = 0; i < 6; i++) {   // columns that stood along the old causeway, broken at all heights
        const s = i % 2 ? 1 : -1, z = R + 1 + Math.floor(i / 2) * 3.1, h = 1.6 + rng() * 2.6;
        b.cyl(s * 1.62, -1.8, z, 0.3, 0.26, 1.8 + h, 8, '#c8c4b8', TILE.stone, true); if (h > 3) b.box(s * 1.62, h, z, 0.72, 0.22, 0.72, '#d6d2c4', TILE.stone);
      }
    });
    if (!d.handLaid) drownedRuin(all, d, R, turn, g);
  }
}

/** one of three great ruins behind a Drowned town, by the harbour's own seed, so that no two neighbours read the same */
export const ruinOf = (d) => Math.abs(hash2(d.seed, 71, 5)) % 3;
function drownedRuin(all, d, R, turn, g) {
  const c = Math.cos(turn), s = Math.sin(turn), f = Math.min(1, R / 18), at = (x, z) => Math.max(0.2, g((x * c + z * s) * f, (-x * s + z * c) * f)), M = '#c8c4b8', L = '#d6d2c4', D = '#a8a498';
  const col = (b, x, z, h, r = 0.55) => { const y = at(x, z) - 0.3; b.box(x, y, z, r * 2.6, 0.4, r * 2.6, D, TILE.stone); b.cyl(x, y + 0.4, z, r, r * 0.82, h, 8, M, TILE.stone, true); return y + 0.4 + h; };
  all((b) => {
    const kind = ruinOf(d), Z = -R * 0.42;
    b.push(0, 0, 0, 0, f, 1, f);   // a small island carries a smaller ruin
    if (kind === 0) {   // a temple front: tall columns, half the lintel still up
      for (let i = 0; i < 6; i++) { const x = -7.5 + i * 3, top = col(b, x, Z, i === 4 ? 3.4 : 8.6, 0.62); if (i < 3) b.box(x + (i === 2 ? 0 : 1.5), top, Z, i === 2 ? 1.6 : 3.2, 0.8, 1.6, L, TILE.stone); }
      b.gable(-4.5, at(-4.5, Z) + 9.5, Z, 7.4, 2.0, 1.4, L, TILE.stone, M);
    } else if (kind === 1) {   // an aqueduct that once went somewhere: arches across the back of the town
      for (let i = 0; i < 5; i++) {
        const x = -9 + i * 4.5, y = at(x, Z) - 0.3, h = i === 4 ? 3.2 : 6.6;
        b.box(x, y, Z, 1.2, h, 1.5, M, TILE.stone);
        if (i < 3) { b.box(x + 2.25, y + h - 0.5, Z, 3.4, 0.5, 1.4, M, TILE.stone); for (const e of [0.95, 3.55]) b.box(x + e, y + h - 1.2, Z, 0.7, 0.75, 1.3, D, TILE.stone); b.box(x + 2.25, y + h, Z, 4.6, 0.8, 1.6, L, TILE.stone); }
      }
    } else {   // a round hall: a ring of columns and what is left of its dome
      for (let i = 0; i < 9; i++) { const a = i / 9 * Math.PI * 2, x = Math.cos(a) * 5, z = Z + Math.sin(a) * 3.4, top = col(b, x, z, i % 4 === 3 ? 2.6 : 5.4, 0.45); if (i % 4 !== 3 && Math.sin(a) < 0.5) b.box(x, top, z, 2.4, 0.6, 1.0, L, TILE.stone); }
      const y = at(0, Z) + 6.2;
      for (let r = 0; r < 4; r++) for (let i = 0; i < 8; i++) {   // the dome, the front of it fallen
        const a = Math.PI + i / 8 * Math.PI, w = Math.cos(r / 4 * Math.PI / 2), x = Math.cos(a) * 5 * w, z = Z + Math.sin(a) * 3.4 * w;
        b.push(x, y + Math.sin(r / 4 * Math.PI / 2) * 3.4, z, Math.atan2(x, z - Z)); b.box(0, 0, 0, 2.1 * w + 0.4, 1.15, 0.5, r % 2 ? M : L, TILE.stone); b.pop();
      }
    }
    b.pop();
  });
}
