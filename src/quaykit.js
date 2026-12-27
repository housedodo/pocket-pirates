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
  crown: { pier: '#e0dacb', pierTile: TILE.stone, pile: '#c8c0b0', deck: '#d8d2c2', deckTile: TILE.stone, edge: '#2c4c9c', post: '#2e2e34', counter: '#c8c0b0', counterTile: TILE.stone, awn: [['#2c4c9c', '#2c4c9c'], ['#2c4c9c', '#2c4c9c']], trim: '#e8b83a', desk: '#2c4c9c', shed: 'slate', lamp: '#ffd890' },
  free: { pier: '#ffe6c4', pierTile: TILE.planks, pile: '#ffffff', deck: '#d8a868', deckTile: TILE.planks, post: '#8a5a34', counter: '#c8844a', counterTile: TILE.planks, awn: [['#e85a3a', '#f0c030'], ['#2a9a9a', '#e8507a']], trim: null, desk: '#f0c030', shed: 'thatch', lamp: '#ffb040' },
  reef: { pier: '#8c745c', pierTile: TILE.planks, pile: '#7a6a5a', deck: '#6e5640', deckTile: TILE.planks, post: '#4a3a2a', counter: '#6a523a', counterTile: TILE.planks, awn: [['#6e7048', '#5a5c3c'], ['#7a5c40', '#6e7048']], trim: null, desk: '#6e7048', shed: 'thatch', lamp: '#c87830', hood: true },
  lantern: { pier: '#eeeade', pierTile: TILE.stone, pile: '#d8d4c8', deck: '#e8e4d8', deckTile: TILE.stone, edge: '#d8702a', post: '#d8702a', counter: '#f2ece0', counterTile: TILE.white, awn: [['#f6f2e8', '#e0912a'], ['#f6f2e8', '#e0912a']], trim: null, desk: '#f6f2e8', shed: 'white', lamp: '#ffc060' },
  drowned: { pier: '#cfccc0', pierTile: TILE.stone, pile: '#b8b6ac', deck: '#b8b4a8', deckTile: TILE.stone, post: '#c8c6ba', counter: '#c8c4b8', counterTile: TILE.stone, awn: [['#8a8890', '#a8a6ac'], ['#a8a6ac', '#8a8890']], trim: null, desk: '#8a8890', shed: 'columns', lamp: '#d8c890' },
};
export const quayOf = (d) => (d && !d.fogHaven ? QUAY[d.region] || null : null);

/** the roof of the shipwright's shed, in the water's own way; false: the caller draws its plain one */
export function shedRoof(b, k) {
  if (!k) return false;
  if (k.shed === 'slate') { b.gable(0, 3.1, -0.3, 6.0, 1.2, 4.8, '#4a5a78', TILE.white, '#d8d2c2'); b.box(0, 4.26, -0.3, 0.14, 0.1, 4.9, '#e8b83a'); for (const x of [-2.6, 2.6]) for (const z of [-2.2, 1.6]) b.box(x, -0.1, z, 0.5, 3.2, 0.5, '#d8d2c2', TILE.stone); }
  else if (k.shed === 'thatch') { b.gable(0, 3.1, -0.3, 6.2, 1.5, 4.9, k.hood ? '#8a7a4a' : '#d8b060', TILE.leaf, k.hood ? '#6a5a3a' : '#c89a50'); b.box(0, 4.55, -0.3, 0.3, 0.2, 5.0, '#7a5a3a', TILE.bark); }
  else if (k.shed === 'white') { for (let i = 0; i < 4; i++) b.box(0, 3.15 + i * 0.28, -0.3, 6.0 - i * 1.3, 0.3, 4.9 - i * 0.35, i % 2 ? '#e8e4da' : '#f8f6f0', TILE.white); b.box(2.5, 3.2, -1.8, 0.6, 1.8, 0.6, '#f2ece0', TILE.stone); }   // the stepped limestone roof and its chimney
  else { for (const x of [-2.6, 2.6]) for (const z of [-2.2, 1.6]) { b.cyl(x, -0.1, z, 0.34, 0.28, 3.4, 8, '#c8c4b8', TILE.stone, false); b.box(x, 3.3, z, 0.8, 0.22, 0.8, '#d6d2c4', TILE.stone); } b.box(0, 3.55, -2.2, 6.0, 0.4, 0.55, '#c2beb2', TILE.stone); b.box(-1.4, 3.55, 1.6, 3.2, 0.4, 0.55, '#c2beb2', TILE.stone); b.push(0, 3.35, -0.5, 0, 1, 1, 1, 0.16, 0.05); b.box(-0.4, 0, 0, 4.6, 0.08, 3.6, '#8a8890', TILE.sail); b.pop(); }
  return true;
}

// ---------------------------------------------------------------- the pier itself: each sea builds its own, two ways
/** which of its sea's two piers this harbour has */
export const pierKind = (d) => Math.abs(hash2(d.seed, 29, 11)) % 2;
/** the pier in the pier's frame, deck top at 0.84 and never wider than 2.9 (the pier's own solid). false: the caller builds its plain one */
export function pierDeck(A, d, z0, z1) {
  if (!quayOf(d) || d.fine) return false;
  const v = pierKind(d), r = mulberry32((d.seed || 1) ^ 0x517), L = z1 - z0, zc = (z0 + z1) / 2, W = 2.8;
  const each = (step, fn) => { for (let z = z0, i = 0; z < z1 - 0.05; z += step, i++) fn(z, Math.min(step, z1 - z), i); };
  const piles = (col, tile, rad, step = 3.6, lean = 0) => { for (let z = z0 + 3; z < z1; z += step) for (const sx of [-1.25, 1.25]) { A.push(sx, -1.8, z, 0, 1, 1, 1, lean * (r() - 0.5), lean * (r() - 0.5)); A.cyl(0, 0, 0, rad, rad * 0.85, 2.45, 6, col, tile); A.pop(); } };
  const rail = (s, col, tile, h, step, post = 0.14) => { for (let z = z0 + 2; z < z1 - 0.5; z += step) { A.box(s * 1.36, 0.84, z, post, h, post, col, tile); if (z + step < z1 - 0.5) A.box(s * 1.36, 0.84 + h - 0.1, z + step / 2, 0.08, 0.08, step, col, tile); } };
  if (d.region === 'crown') {
    if (v === 0) {   // a stone causeway on piers and arches, coped
      A.box(0, 0.5, zc, W, 0.34, L, '#cfc8b8', TILE.stone);
      each(1.4, (z, l, i) => { for (const s of [-1, 1]) A.box(s * 1.33, 0.84, z + l / 2, 0.24, 0.16, l - 0.08, i % 2 ? '#ece6d6' : '#d8d2c2', TILE.stone); });
      each(4.2, (z) => { if (z + 1.4 > z1) return; A.box(0, -1.8, z + 0.7, 2.7, 2.3, 1.3, '#aaa498', TILE.stone); if (z + 4.3 > z1) return; for (const s of [-1, 1]) { A.box(s * 1.0, 0.1, z + 1.75, 0.55, 0.4, 0.8, '#bcb6a8', TILE.stone); A.box(s * 1.0, 0.1, z + 3.85, 0.55, 0.4, 0.8, '#bcb6a8', TILE.stone); } });
    } else {   // dressed flags on round stone columns, an iron chain along it
      each(1.6, (z, l, i) => A.box(0, 0.62, z + l / 2, W, 0.22, l - 0.06, i % 2 ? '#b8b4ac' : '#d4d0c6', TILE.stone));
      piles('#c8c0b0', TILE.stone, 0.34, 4);
      for (const s of [-1, 1]) for (let z = z0 + 3; z < z1 - 0.5; z += 3) { A.cyl(s * 1.3, 0.84, z, 0.16, 0.12, 0.62, 6, '#24242a', TILE.white, true); A.blob(s * 1.3, 1.5, z, 0.15, 0.13, 0.15, '#e8b83a', TILE.white, 0, 1); if (z + 3 < z1 - 0.5) for (let k = 0; k < 5; k++) A.box(s * 1.3, 1.34 - Math.sin((k + 0.5) / 5 * Math.PI) * 0.2, z + 0.3 + k * 0.6, 0.07, 0.07, 0.56, '#2e2e34'); }
    }
  } else if (d.region === 'free') {
    const paints = ['#e87a58', '#f4d060', '#56b8a8', '#e88aa8', '#8ac870', '#f4ead0'];
    if (v === 0) {   // every plank off a different boat
      each(0.62, (z, l, i) => A.box((r() - 0.5) * 0.14, 0.64, z + l / 2, W - 0.15 - r() * 0.12, 0.2, l - 0.07, paints[(i + Math.floor(r() * 2)) % paints.length], TILE.white));
      for (const s of [-1, 1]) A.box(s * 1.1, 0.46, zc, 0.24, 0.2, L, '#8a5a34', TILE.bark);
      piles('#c8844a', TILE.bark, 0.18);
      for (const s of [-1, 1]) for (let z = z0 + 3; z < z1; z += 3.6) A.cyl(s * 1.25, 0.6, z, 0.2, 0.18, 0.62, 6, paints[Math.floor(r() * 5)], TILE.white, true);
    } else {   // bamboo, lashed
      for (let i = 0; i < 9; i++) A.box(-1.24 + i * 0.31, 0.62 + (i % 2) * 0.02, zc, 0.27, 0.2, L - (i % 3) * 0.12, i % 3 ? '#e8c870' : '#d0a850', TILE.white);
      each(2.4, (z) => A.box(0, 0.84, z + 1.2, W, 0.04, 0.16, '#6a4a2a', TILE.rope));
      piles('#d8b058', TILE.white, 0.16, 2.8);
      for (const s of [-1, 1]) rail(s, '#c89a48', TILE.white, 0.85, 3.2, 0.16);
    }
  } else if (d.region === 'reef') {
    if (v === 0) {   // crooked planks with gaps between, on stilts that lean
      each(0.82, (z, l, i) => { if (i % 9 === 6) return; A.push((r() - 0.5) * 0.34, 0.62 + (r() - 0.5) * 0.05, z + l / 2, (r() - 0.5) * 0.16); A.box(0, 0, 0, W - 0.2 - r() * 0.7, 0.19, l - 0.2, ['#8c745c', '#6e5a46', '#a0866a', '#5c4a3a'][Math.floor(r() * 4)], TILE.planks); A.pop(); });
      for (const s of [-1, 1]) A.box(s * 0.7, 0.44, zc, 0.22, 0.2, L, '#4a3a2a', TILE.bark);
      piles('#6a5a48', TILE.bark, 0.14, 2.6, 0.36);
      for (let z = z0 + 4; z < z1 - 1; z += 5.5) { const s = r() > 0.5 ? 1 : -1; A.cyl(s * 1.3, -0.4, z, 0.1, 0.07, 2.2 + r(), 5, '#4a3a2a', TILE.bark); A.box(s * 1.3, 1.5, z, 0.3, 0.16, 0.3, '#c8b070', TILE.rope); }
    } else {   // whole logs lashed into a raft road
      each(0.56, (z, l, i) => A.box((r() - 0.5) * 0.3, 0.56 + (i % 2) * 0.05, z + l / 2, W - 0.1 - r() * 0.3, 0.25, l - 0.09, i % 3 ? '#7a5c3c' : '#9a7a52', TILE.bark));
      for (const s of [-1, 1]) A.box(s * 0.95, 0.83, zc, 0.12, 0.05, L, '#c8b070', TILE.rope);
      piles('#4a3a2a', TILE.bark, 0.2, 3.2, 0.18);
      for (let z = z0 + 3; z < z1; z += 4.8) for (const s of [-1, 1]) A.cyl(s * 1.38, 0.2, z, 0.3, 0.3, 0.55, 7, '#6a5036', TILE.planks);
    }
  } else if (d.region === 'lantern') {
    if (v === 0) {   // white stone, an orange kerb
      A.box(0, 0.6, zc, W, 0.24, L, '#f0ece0', TILE.stone); for (const s of [-1, 1]) A.box(s * 1.33, 0.84, zc, 0.22, 0.14, L, '#d8702a', TILE.white);
      each(4, (z) => { if (z + 2.5 <= z1) A.box(0, -1.8, z + 2, 2.4, 2.4, 0.9, '#d8d4c8', TILE.stone); });
      each(2, (z) => A.box(0, 0.84, z + 1, W - 0.5, 0.012, 0.08, '#b8b4a8', TILE.white));
    } else {   // a white slatted boardwalk with a rail, orange
      each(0.5, (z, l, i) => A.box(0, 0.64, z + l / 2, W, 0.2, l - 0.09, i % 5 === 4 ? '#e0912a' : '#f6f2e8', TILE.white));
      for (const s of [-1, 1]) A.box(s * 1.1, 0.46, zc, 0.22, 0.2, L, '#c8c0b0', TILE.white);
      piles('#f2ece0', TILE.white, 0.17, 3.2);
      for (const s of [-1, 1]) rail(s, '#d8702a', TILE.white, 1.0, 2.6);
    }
  } else if (d.region === 'drowned') {
    const M = ['#cfccc0', '#b4b1a6', '#c2bfb4'];
    if (v === 0) {   // great slabs, some of them sunk at one side
      each(2.2, (z, l, i) => { const tip = i % 4 === 2 ? 0.07 : (r() - 0.5) * 0.025; A.push((r() - 0.5) * 0.1, 0.6 - (i % 4 === 2 ? 0.06 : 0), z + l / 2, (r() - 0.5) * 0.04, 1, 1, 1, 0, tip); A.box(0, 0, 0, W - r() * 0.3, 0.24, l - 0.14, M[i % 3], TILE.stone); A.pop(); });
      piles('#a8a498', TILE.stone, 0.36, 4.4);
    } else {   // a paved way of small stones, a fluted column lying along its edge
      each(0.7, (z, l, i) => { for (let k = 0; k < 4; k++) A.box(-1.02 + k * 0.68 + (i % 2) * 0.12, 0.62, z + l / 2, 0.6, 0.2 + r() * 0.03, l - 0.07, M[Math.floor(r() * 3)], TILE.stone); });
      A.box(0, 0.4, zc, W - 0.3, 0.22, L, '#8a877e', TILE.stone);
      piles('#c8c4b8', TILE.stone, 0.3, 3.4);
      for (let z = z0 + 3; z < z1 - 2; z += 5) { A.box(1.34, 0.84, z, 0.26, 0.26, 2.2 + r(), '#d6d2c4', TILE.stone); }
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
      b.box(-m * 2.5, -1.8, R - 0.4, 2.0, 2.62, 1.8, '#d8d2c2', TILE.stone);   // the guard's plinth and box
      b.box(-m * 2.5, 0.82, R - 1.1, 1.3, 2.3, 0.15, '#2c4c9c', TILE.planks); for (const s of [-0.62, 0.62]) b.box(-m * 2.5 + s, 0.82, R - 0.7, 0.14, 2.3, 0.75, '#2c4c9c', TILE.planks); b.gable(-m * 2.5, 3.12, -0.7 + R, 1.6, 0.6, 1.2, '#4a5a78', TILE.white, '#2c4c9c');
    });
    make((i) => !i.isDark, undefined, (b) => { person(b, 'harbourmaster', -m * 2.5, 0.82, R - 0.2, 0, rng); b.cyl(-m * 1.85, 0.82, R - 0.1, 0.05, 0.05, 2.6, 5, '#4a3524', TILE.bark); b.box(-m * 1.85, 3.42, R - 0.1, 0.24, 0.42, 0.05, '#c8ccd4'); });
  } else if (d.region === 'free') {
    all((b) => {
      const cols = ['#e85a3a', '#f0c030', '#2a9a9a', '#e8507a', '#5ec45a', '#f8f0dc'];
      for (const z of [R + 2.2, R + 6.8]) {
        for (const s of [-1, 1]) b.cyl(s * 1.66, -1.6, z, 0.11, 0.09, 5.4, 5, '#8a5a34', TILE.bark);
        b.box(0, 3.72, z, 3.3, 0.04, 0.04, '#6a4a2a', TILE.rope); for (let i = 0; i < 9; i++) flag(b, -1.66, 3.76, 1.66, 3.76, z, i, cols[(i + (z > R + 4 ? 3 : 0)) % cols.length]);
      }
      for (const s of [-1, 1]) b.blob(s * 1.66, 3.5, R + 2.2, 0.22, 0.28, 0.22, s > 0 ? '#f0c030' : '#e8507a', TILE.white, 0, 1);
      b.cyl(m * 1.9, 0.6, R - 0.5, 0.36, 0.44, 0.8, 8, '#c8402e', TILE.planks); b.cyl(m * 1.9, 1.4, R - 0.5, 0.38, 0.36, 0.08, 8, '#f4ead0', TILE.sail);   // a drum left out
    });
  } else if (d.region === 'reef') {
    all((b) => {
      // reed matting behind the places, so that what is traded there is not seen from the water
      for (const [id, half, h] of [['market', 3.3, 3.5], ['tavern', 3.9, 2.6], ['wright', 3.4, 3.9]]) { const p = P[id]; if (!p) continue; b.push(p.x, 0, p.z, p.yaw); matting(b, -half, half, 0.6, id === 'tavern' ? -2.7 : id === 'wright' ? -2.6 : -1.15, h, (d.seed || 1) + half * 10); b.pop(); }
      // and nets drying: across the pier on tall poles, and on a frame behind the market and behind the tavern
      for (const z of [R + 2.4, R + 7.2]) { for (const s of [-1, 1]) b.cyl(s * 1.66, -1.6, z, 0.11, 0.08, 7.4, 5, '#4a3a2a', TILE.bark); net(b, -1.66, 1.66, 5.7, z, 1.5, 0.35); }
      for (const [id, s] of [['market', m], ['tavern', -m]]) {
        const p = P[id]; if (!p) continue; const z = p.z - 3.4, x0 = p.x - 3.2, x1 = p.x + 3.2;
        for (const x of [x0, p.x, x1]) b.cyl(x, -0.6, z, 0.14, 0.09, 7.2 + (x === p.x ? 0.7 : 0), 5, '#4a3a2a', TILE.bark);
        net(b, x0, p.x, 6.3, z + 0.05, 2.9, 0.5); net(b, p.x, x1, 6.3, z + 0.05, 2.3, 0.8, '#d8c890');
      }
      const s = -m;   // the landing under the pier, on the side away from the market (kept in close: none of it is solid)
      b.box(s * 1.35, 0.1, R + 4.6, 1.0, 0.14, 5.0, '#4a3a2a', TILE.planks); for (const z of [R + 2.4, R + 6.8]) b.cyl(s * 1.7, -1.8, z, 0.12, 0.11, 2.0, 5, '#3a2e22', TILE.bark);
      for (const z of [R + 6.0, R + 6.4]) b.box(s * 1.68, 0.18, z, 0.06, 1.0, 0.06, '#c8b070', TILE.rope); for (let y = 0.34; y < 1.1; y += 0.2) b.box(s * 1.7, y, R + 6.2, 0.05, 0.04, 0.46, '#c8b070', TILE.rope);   // a rope ladder
      for (const [z, w, h] of [[R + 3.2, 0.7, 0.55], [R + 4.5, 0.6, 0.42]]) { b.box(s * 1.45, 0.24, z, w, h, 0.9, '#5a4430', TILE.planks); b.box(s * 1.45, 0.24 + h, z, w + 0.12, 0.1, 1.04, '#6e7048', TILE.sail); }   // what was landed, covered
      for (const [x, z] of [[m * 1.9, R - 0.6], [m * 2.6, R - 1.4]]) { b.box(x, 0.6, z, 0.9, 0.75, 0.9, '#6a5036', TILE.planks); b.box(x, 1.35, z, 1.0, 0.14, 1.0, '#7a5c40', TILE.sail); }
      b.cyl(-m * 1.7, -1.6, R + 1.2, 0.1, 0.08, 5.6, 5, '#4a3a2a', TILE.bark); b.quad([-m * 1.7, 3.95, R + 1.2], [-m * 2.35, 3.45, R + 1.2], [-m * 1.7, 2.95, R + 1.2], [-m * 1.05, 3.45, R + 1.2], '#c8402a', TILE.sail);   // the Brotherhood's red kite
    });
  } else if (d.region === 'lantern') {
    const posts = [[-1.62, R + 2.4], [1.62, R + 7]];
    all((b) => {
      for (const [x, z] of posts) { b.cyl(x, -1.6, z, 0.13, 0.11, 5.4, 6, '#d8702a', TILE.white); b.box(x, 3.8, z, 0.5, 0.08, 0.5, '#2a2622'); b.box(x, 4.32, z, 0.56, 0.1, 0.56, '#d8702a'); b.box(x, 3.88, z, 0.34, 0.44, 0.34, '#ffe0a0', TILE.glow); }
      for (const s of [-1, 1]) for (let z = R - 2.4; z < R; z += 1.25) b.box(s * 2.0, -0.4, z, 0.5, 1.5, 1.15, '#f6f2e8', TILE.stone);   // white walls at the landing
      if (!d.handLaid) {   // a small light of the harbour's own, on its own footing
        const x = -m * 3.4, z = R + 5.2;
        b.cyl(x, -2.2, z, 1.4, 1.25, 3.1, 8, '#d8d4c8', TILE.stone); b.cyl(x, 0.9, z, 0.85, 0.6, 4.4, 8, '#f8f6f0', TILE.white); b.cyl(x, 2.6, z, 0.76, 0.72, 0.7, 8, '#d8702a', TILE.white, false);
        b.box(x, 5.3, z, 1.5, 0.14, 1.5, '#2a2622'); b.box(x, 5.44, z, 0.8, 0.8, 0.8, '#ffe0a0', TILE.glow); b.cyl(x, 6.24, z, 0.75, 0.05, 0.7, 8, '#d8702a', TILE.white);
      }
    });
    if (!d.handLaid) night((b) => b.box(-m * 3.4, 5.36, R + 5.2, 1.2, 1.0, 1.2, '#ffc060', TILE.glow));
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
