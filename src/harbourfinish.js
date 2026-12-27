import { Builder } from './builder.js';
import { TILE } from './textures.js';
import { mulberry32, angleDiff } from './util.js';
import { quayOf } from './quaykit.js';
import { fishRack, flowers, barrel, crateBox, ropeCoil } from './worldprops.js';

// The harbour finish every painted harbour gets (owner, 2026-12-22: all the islands to Tama's standard), each water in its own
// materials (docs/proposals/world/PAINT_STYLESHEET.md 6). Tama keeps its own (tamapolish.js). Its own rng: nothing else moves.
// A: always there. B: the bright mood only (flowers, fresh green). D: the dark mood.
const BLOOMS = ['#e8407a', '#f0c030', '#f4f0e8', '#e85a3a', '#c078e0'];
export const HARBOUR_STYLE = {
  home: { path: ['#f0d49c', '#e4c48c'], pt: TILE.sand, yard: 'picket', trim: '#f4f0e4', quay: '#c89060', qt: TILE.planks, under: '#5a3e24', post: '#6b4a2e', rail: '#c8b080', rt: TILE.rope, lamp: '#2a2a30', crown: ['#4a9a40', '#3f8a38'], bloom: ['#f4f0e8', '#e8402e', '#f0a0c0'], tuft: ['#3f8a38', '#5aa844'], palms: 4, pot: '#c8643a', trees: 10, feature: 'garden' },
  free: { path: ['#f6e0b0', '#ecd29c'], pt: TILE.sand, yard: 'drift', trim: '#b8a890', quay: '#b88a5a', qt: TILE.planks, under: '#4a3422', post: '#7a5a3a', rail: '#d8c490', rt: TILE.rope, lamp: '#4a3524', crown: ['#3f9a4a', '#58a840'], bloom: ['#f0c030', '#f07030', '#e8407a'], tuft: ['#5aa844', '#8ac455'], palms: 7, pot: '#8a6a4a', trees: 9, feature: 'hammock' },
  crown: { path: ['#b4aca4', '#9e968e'], pt: TILE.stone, yard: 'rail', trim: '#2a2a30', quay: '#a8a098', qt: TILE.stone, under: '#6a6460', post: '#2e2e34', rail: '#3a3a42', rt: TILE.white, lamp: '#22222a', crown: ['#3a7a48', '#2f6a40'], bloom: ['#d8382e', '#f4f0e8'], tuft: ['#3a7a3c', '#4a8a48'], palms: 2, pot: '#8a8480', trees: 8, feature: 'well' },
  lantern: { path: ['#e8dcc4', '#d8ccb0'], pt: TILE.stone, yard: 'wall', trim: '#f2ece0', quay: '#d0c4ac', qt: TILE.stone, under: '#9a9078', post: '#f2ece0', rail: '#6a5a4a', rt: TILE.rope, lamp: '#3a3036', crown: ['#4a7a58', '#3a6a50'], bloom: ['#f0a0c0', '#e8407a', '#f4f0e8'], tuft: ['#5a8a50', '#7a9a58'], palms: 3, pot: '#b8603a', trees: 8, feature: 'cistern' },
  reef: { path: ['#a08460', '#8c7454'], pt: TILE.planks, yard: 'rope', trim: '#8a7458', quay: '#8a7050', qt: TILE.planks, under: '#3c3024', post: '#5a4a38', rail: '#b8a880', rt: TILE.rope, lamp: '#3c3024', crown: ['#5a8a6a', '#4a7a60'], bloom: [], tuft: ['#7a9a70', '#a8a878'], palms: 3, pot: '#6a7a78', trees: 5, feature: 'racks' },
  drowned: { path: ['#d6cfbd', '#c2bcae'], pt: TILE.white, yard: 'kerb', trim: '#d6cfbd', quay: '#c8c2b2', qt: TILE.stone, under: '#7a7a70', post: '#d6cfbd', rail: '#8a8a7e', rt: TILE.stone, lamp: '#5a5a54', crown: ['#6a7a68', '#586a5c'], bloom: [], tuft: ['#8a9070', '#a8a488'], palms: 1, pot: '#c2bcae', trees: 3, feature: 'columns' },
};

function tuft(A, x, y, z, col, k, s = 1) {
  if (s !== 1) { A.push(x, y, z, 0, s, s, s); tuft(A, 0, 0, 0, col, k); A.pop(); return; } for (let i = 0; i < 3; i++) { const a = k * 6.28 + i * 2.1; A.tri([x - Math.sin(a) * 0.18, y, z + Math.cos(a) * 0.18], [x + Math.sin(a) * 0.18, y, z - Math.cos(a) * 0.18], [x + Math.cos(a) * 0.3, y + 0.45 + (i % 2) * 0.15, z + Math.sin(a) * 0.3], col, TILE.leaf); A.tri([x + Math.sin(a) * 0.18, y, z - Math.cos(a) * 0.18], [x - Math.sin(a) * 0.18, y, z + Math.cos(a) * 0.18], [x + Math.cos(a) * 0.3, y + 0.45 + (i % 2) * 0.15, z + Math.sin(a) * 0.3], col, TILE.leaf); } }
function yardEdge(A, B, st, x0, x1, gap0, gap1, k) {   // house-local, along x at z = 0, open at the door
  const runs = [[x0, gap0], [gap1, x1]].filter(([a, b]) => b - a > 0.35);
  if (st.yard === 'picket') { for (let x = x0; x <= x1 + 0.01; x += 0.42) if (x < gap0 || x > gap1) A.box(x, 0, 0, 0.14, 0.7, 0.1, st.trim, TILE.white); for (const [a, b] of runs) for (const y of [0.2, 0.5]) A.box((a + b) / 2, y, -0.05, b - a, 0.09, 0.06, st.trim, TILE.white); }
  else for (const [a, b] of runs) {
    const m = (a + b) / 2, len = b - a;
    if (st.yard === 'wall') { A.box(m, 0, 0, len, 0.55, 0.36, st.trim, TILE.stone); A.box(m, 0.55, 0, len + 0.08, 0.1, 0.46, '#ffffff', TILE.white); }
    else if (st.yard === 'kerb') { for (let x = a; x < b - 0.2; x += 0.95) if ((Math.floor(x * 7 + k * 9) & 3) !== 0) A.box(x + 0.42, 0, 0, 0.82, 0.26, 0.36, st.trim, TILE.stone); }
    else {
      const n = Math.max(2, Math.round(len / 0.7));
      for (let i = 0; i <= n; i++) { const x = a + (len * i) / n; if (st.yard === 'rail') A.box(x, 0, 0, 0.08, 0.85, 0.08, st.trim, TILE.white); else A.cyl(x, -0.1, 0, 0.09, 0.07, st.yard === 'drift' ? 0.55 + ((i * 7) % 3) * 0.14 : 0.8, 4, st.trim, TILE.bark); }
      if (st.yard === 'rail') for (const y of [0.3, 0.78]) A.box(m, y, 0, len, 0.06, 0.06, st.trim, TILE.white);
      else if (st.yard === 'rope') A.box(m, 0.62, 0, len, 0.08, 0.08, st.rail, TILE.rope);
    }
  }
  if (st.bloom.length) for (let x = x0 + 0.3, i = 0; x < x1; x += 0.8, i++) if (x < gap0 - 0.2 || x > gap1 + 0.2) { B.blob(x, 0.18, -0.42, 0.3, 0.22, 0.24, st.tuft[i % 2], TILE.leaf, 0.25, i); if (i % 2 === 0) B.blob(x, 0.42, -0.42, 0.13, 0.11, 0.13, st.bloom[(i / 2 + Math.floor(k * 3)) % st.bloom.length | 0], TILE.white, 0.1, i); }
}
function lampPost(A, x, y, z, ry, col) {
  A.push(x, y, z, ry);
  A.box(0, 0, 0, 0.4, 0.3, 0.4, '#5a5a5e', TILE.stone); A.box(0, 0.3, 0, 0.16, 2.7, 0.16, col, TILE.bark);
  A.box(0.32, 2.85, 0, 0.8, 0.12, 0.12, col, TILE.bark); A.box(0.62, 2.3, 0, 0.2, 0.26, 0.2, '#ffd890', TILE.glow); A.box(0.62, 2.5, 0, 0.3, 0.08, 0.3, col, TILE.bark);
  A.pop();
}
function tree(A, B, D, st, x, y, z, s, k) {
  A.cyl(x, y - 0.1, z, 0.3 * s, 0.2 * s, 1.7 * s, 5, '#6b4a2e', TILE.bark, false);
  B.blob(x, y + 2.2 * s, z, 1.55 * s, 0.9 * s, 1.55 * s, st.crown[k % 2], TILE.leaf, 0.25, k);
  B.blob(x + 0.5 * s, y + 2.9 * s, z - 0.3 * s, 0.95 * s, 0.6 * s, 0.95 * s, st.crown[(k + 1) % 2], TILE.leaf, 0.25, k + 3);
  if (st.bloom.length && k % 3 !== 1) for (let i = 0; i < 6; i++) { const a = i * 1.05 + k; B.blob(x + Math.cos(a) * 1.25 * s, y + (2.45 + (i % 2) * 0.5) * s, z + Math.sin(a) * 1.25 * s, 0.34 * s, 0.24 * s, 0.34 * s, st.bloom[k % st.bloom.length], TILE.white, 0.2, i); }
  for (let i = 0; i < 4; i++) { const a = i * 1.57 + x; D.tri([x, y + 1.2 * s, z], [x + Math.cos(a) * 0.3, y + 2.3 * s, z + Math.sin(a) * 0.3], [x + Math.cos(a) * 1.3 * s, y + 2.6 * s, z + Math.sin(a) * 1.3 * s], '#6a6070', TILE.bone, [[0.5, 0], [0, 0.5], [0.5, 1]]); }
}

/** S: { d, dockTh, A, B, D, R, z0, z1, terrainHeight, shoreR, palm }; houses: [{ x, z, ry, hw, front, r }] measured as they were built */
export function finishHarbour(S, houses) {
  const { d, dockTh, A, B, D, R, z0, z1, terrainHeight, shoreR, palm } = S;
  const st = HARBOUR_STYLE[d.region] || HARBOUR_STYLE.home, r = mulberry32((d.seed * 13 + 4243) >>> 0);
  if (d.fogHaven) return;   // Haven Hesk is rebuilt by the captain: it stays bare
  const ax = Math.cos(dockTh), az = Math.sin(dockTh), at = (s, o) => [ax * s - az * o, az * s + ax * o];
  // the pier: dark stringers, bollards, posts and a rail (the seas with their own pier finish it themselves: quaykit.js)
  if (!quayOf(d) || d.fine || d.id === '0,-1') {
  A.push(0, 0, 0, Math.PI / 2 - dockTh);
  for (const sx of [-1.45, 1.45]) A.box(sx, 0.4, (R * 0.85 + z1) / 2, 0.2, 0.3, z1 - R * 0.85, st.under, TILE.bark);
  for (let z = R * 0.95 + 2, i = 0; z < z1 - 1; z += 4.4, i++) { const sx = i % 2 ? 1.2 : -1.2; A.cyl(sx, 0.84, z, 0.17, 0.14, 0.42, 6, '#2e2e34', TILE.stone, true); A.cyl(sx, 1.26, z, 0.23, 0.23, 0.09, 6, '#2e2e34', TILE.stone, true); }
  for (const sx of [-1.38, 1.38]) for (let z = R * 1.02; z < z1 - 1; z += 2.6) { A.box(sx, 0.84, z, 0.14, 1.0, 0.14, st.post, TILE.bark); if (z + 2.6 < z1 - 1) A.box(sx, 1.66, z + 1.3, 0.09, 0.09, 2.6, st.rail, st.rt); }
  A.pop();
  }
  if (d.nm || d.handLaid) return;   // a named place or a hand-laid harbour is hand-made (namedisles.js): only its pier is finished

  const H = d.H, g = (x, z) => Math.min(H, terrainHeight(d, x || 0.001, z));
  const slopeAt = (x, z) => Math.max(Math.abs(g(x + 0.8, z) - g(x, z)), Math.abs(g(x, z + 0.8) - g(x, z)));
  const nearHouse = (x, z, pad, skip) => houses.some((h) => h !== skip && Math.hypot(h.x - x, h.z - z) < h.r + pad);
  const onLand = (x, z) => Math.hypot(x, z) < shoreR(d, Math.atan2(z, x)) * 0.84 && g(x, z) > 0.45;
  const slab = (x, z, w, l, ry, col) => { if (!onLand(x, z)) return; A.push(x, g(x, z) - 0.07, z, ry); A.box(0, 0, 0, w, 0.11, l, col, st.pt); A.pop(); };
  const rP = 6;
  // the square, the paths from the doors, the street to the landing
  for (let i = 0; i < 26; i++) { const a = i / 26 * 6.283, x = Math.cos(a) * rP, z = Math.sin(a) * rP; if (!nearHouse(x, z, 0.2) && slopeAt(x, z) < 0.5) slab(x, z, 1.6, 1.3, -a, st.path[i % 2]); }
  for (const h of houses) {
    const fx = Math.sin(h.ry), fz = Math.cos(h.ry), sx = h.x + fx * (h.front + 0.3), sz = h.z + fz * (h.front + 0.3), far = Math.hypot(sx, sz), L = far - rP + 0.2;
    if (L < 0.6 || far < 0.1) continue;
    const ux = -sx / far, uz = -sz / far;
    for (let t = 0; t < L; t += 0.9) { const x = sx + ux * t + (r() - 0.5) * 0.2, z = sz + uz * t + (r() - 0.5) * 0.2; if (nearHouse(x, z, 0.1, h)) break; slab(x, z, 1.3, 0.75, Math.atan2(ux, uz) + (r() - 0.5) * 0.25, st.path[Math.floor(r() * 2)]); }
  }
  for (let s = rP + 0.3; s < R * 0.88; s += 0.9) for (const o of [-0.75, 0.75]) { const [x, z] = at(s + (r() - 0.5) * 0.15, o); if (!nearHouse(x, z, -0.2)) slab(x, z, 1.5, 0.8, Math.PI / 2 - dockTh + (r() - 0.5) * 0.2, st.path[Math.floor(r() * 2)]); }
  // the landing either side of the pier, where the shore is low enough for one
  const span = 0.3, yQ = 0.86, steps = 10, step = span * 2 / steps;
  const P = (th, f, y) => { const rr = shoreR(d, th) * f; return [Math.cos(th) * rr, y, Math.sin(th) * rr]; };
  for (let i = 0; i < steps; i++) {
    const t0 = dockTh - span + i * step, t1 = t0 + step, tm = (t0 + t1) / 2, m = P(tm, 0.82, 0);
    if (g(m[0], m[2]) > 1.25) continue;
    A.orient([0, -100, 0]); A.quad(P(t0, 0.82, yQ), P(t1, 0.82, yQ), P(t1, 0.93, yQ), P(t0, 0.93, yQ), st.quay, st.qt);
    A.orient([0, yQ, 0]); A.quad(P(t0, 0.93, -0.6), P(t1, 0.93, -0.6), P(t1, 0.93, yQ), P(t0, 0.93, yQ), st.under, st.qt);
    A.orient(null);
    const rm = shoreR(d, tm) * 0.93;
    if (Math.abs(angleDiff(tm, dockTh)) * rm < 2.0) continue;
    A.push(Math.cos(tm) * rm, yQ, Math.sin(tm) * rm, Math.PI / 2 - tm); A.cyl(0, -1.7, -0.1, 0.18, 0.16, 2.8, 5, st.under, TILE.bark); if (i % 3 === 0) A.box(0, 0, -0.35, 0.16, 0.9, 0.16, st.post, TILE.bark); A.pop();
  }
  // lamps along the street (two: the glow budget)
  if (!d.noLamps) for (const [s, side] of [[rP + 2, 1], [rP + 8, -1]]) { const [x, z] = at(s, 1.9 * side); if (s < R * 0.84 && onLand(x, z) && !nearHouse(x, z, 0.3)) lampPost(A, x, g(x, z) - 0.05, z, Math.atan2(-az * side, ax * side) - Math.PI / 2, st.lamp); }
  // front yards
  for (const h of houses) {
    if (h.kind === 'belltower' || h.kind === 'warehouse' || h.kind === 'stilt') continue;
    const fz = h.front + 1.0, fx = Math.sin(h.ry), czz = Math.cos(h.ry), px = h.x + fx * fz, pz = h.z + czz * fz, w = Math.min(3.0, h.hw + 0.5);
    if (Math.hypot(px, pz) < rP + 0.6 || !onLand(px, pz) || slopeAt(px, pz) > 0.3 || nearHouse(px, pz, -0.3, h)) continue;
    A.push(h.x, g(px, pz) - 0.06, h.z, h.ry); B.push(h.x, g(px, pz) - 0.06, h.z, h.ry); A.push(0, 0, fz); B.push(0, 0, fz);
    yardEdge(A, B, st, -w, w, -0.75, 0.75, r());
    for (const s of [-1, 1]) { A.cyl(s * 0.95, 0, -0.55, 0.22, 0.17, 0.36, 6, st.pot, TILE.stone, true); B.blob(s * 0.95, 0.55, -0.55, 0.28, 0.24, 0.28, st.tuft[0], TILE.leaf, 0.3, 2); }
    A.pop(); A.pop(); B.pop(); B.pop();
  }
  // the open ground: trees, palms by the shore, grass, and the water's own feature
  const used = [];
  const free = (x, z, pad) => onLand(x, z) && slopeAt(x, z) < 0.45 && Math.hypot(x, z) > rP + 1.3 && !nearHouse(x, z, pad) && Math.abs(angleDiff(Math.atan2(z, x), dockTh)) * Math.hypot(x, z) > 3.2;
  const pick = (n, t0, t1, rr) => { const out = []; for (let i = 0; i < 260 && out.length < n; i++) { const th = r() * 6.283, t = t0 + r() * (t1 - t0); if (Math.abs(angleDiff(th, dockTh + Math.PI)) < 0.45 && t > 0.55) continue; const q = P(th, t, 0), x = q[0], z = q[2]; if (!free(x, z, rr * 0.6) || used.some((u) => Math.hypot(u[0] - x, u[1] - z) < u[2] + rr)) continue; used.push([x, z, rr]); out.push([x, z, th]); } return out; };
  const [f] = pick(1, 0.4, 0.72, 3);
  if (f) {
    const [x, z, th] = f, y = g(x, z) - 0.08;
    if (st.feature === 'well') { A.cyl(x, y, z, 1.0, 1.0, 0.8, 8, '#b8b2a6', TILE.stone, false); A.cyl(x, y + 0.45, z, 0.8, 0.8, 0.1, 8, '#2a4a5a', TILE.white, true); for (const s of [-0.9, 0.9]) A.box(x + s, y, z, 0.18, 2.1, 0.18, '#3a3430', TILE.bark); A.gable(x, y + 2.1, z, 2.2, 0.65, 1.5, '#8a3a2e', TILE.roof, '#3a3430', ['free', 'reef', 'drowned'].includes(d.region) ? TILE.planks : TILE.wall); }
    else if (st.feature === 'cistern') { A.cyl(x, y, z, 1.6, 1.5, 0.7, 8, '#f2ece0', TILE.stone, false); for (let i = 0; i < 3; i++) A.cyl(x, y + 0.7 + i * 0.24, z, 1.5 - i * 0.42, 1.2 - i * 0.42, 0.24, 8, '#f8f4ea', TILE.white, true); }
    else if (st.feature === 'hammock') { A.push(x, y, z, -th); for (const s of [-1.7, 1.7]) A.cyl(s, 0, 0, 0.16, 0.12, 1.9, 5, '#7a5a3a', TILE.bark, true); for (let i = 0; i < 6; i++) { const t = (i + 0.5) / 6, u = -1.6 + t * 3.2; A.box(u, 1.5 - Math.sin(t * Math.PI) * 0.75, 0, 0.56, 0.08, 0.9, i % 2 ? '#e8c060' : '#d85a3a', TILE.sail); } A.pop(); }
    else if (st.feature === 'racks') { for (const o of [-1.5, 1.5]) fishRack(A, x + o, y, z + o * 0.4, Math.PI / 2 - th); barrel(A, x, y, z + 1.6, 0.9); ropeCoil(A, x + 1, y, z + 1.8, 1); }
    else if (st.feature === 'columns') { [[-1.4, 0, 3.4], [0.2, -0.9, 2.1], [1.6, 0.5, 0.9]].forEach(([ox, oz, h]) => { A.box(x + ox, y, z + oz, 0.9, 0.24, 0.9, '#c2bcae', TILE.stone); A.cyl(x + ox, y + 0.24, z + oz, 0.34, 0.28, h, 8, '#d6cfbd', TILE.white, true); }); A.push(x + 0.3, y + 0.3, z + 1.5, 0.4, 1, 1, 1, 0, Math.PI / 2); A.cyl(0, -0.9, 0, 0.3, 0.3, 1.8, 8, '#cac4b4', TILE.white, true); A.pop(); }
    else { A.push(x, y, z, Math.PI / 2 - th); for (let j = 0; j < 3; j++) { A.box(0, 0, -0.9 + j * 0.9, 3.4, 0.18, 0.5, '#7a5a3a', TILE.white); B.push(x, y, z, Math.PI / 2 - th); B.box(0, 0.18, -0.9 + j * 0.9, 3.2, 0.26, 0.32, j % 2 ? '#d8b848' : '#5aa844', TILE.leaf); B.pop(); } A.pop(); crateBox(A, x + 2.4, y, z, th, 0.8); }
  }
  pick(st.trees, 0.34, 0.8, 2.3).forEach(([x, z], i) => tree(A, B, D, st, x, g(x, z) - 0.1, z, 0.95 + r() * 0.4, i));
  pick(st.palms, 0.66, 0.84, 1.8).forEach(([x, z]) => palm(A, B, D, x, g(x, z), z, r, 0.9 + r() * 0.4));
  // the banks and dune rims, too steep to build on: long grass and a few stones, so no slope is left bare
  for (let i = 0; i < 260; i++) { const q = P(r() * 6.283, 0.4 + r() * 0.57, 0), x = q[0], z = q[2], y = terrainHeight(d, x, z); if (y < 0.5 || y < H + 0.25 && slopeAt(x, z) < 0.45 || nearHouse(x, z, 0.5) || Math.abs(angleDiff(Math.atan2(z, x), dockTh)) < 0.3) continue; if (i % 11 === 0) A.blob(x, y + 0.1, z, 0.5, 0.35, 0.45, st.path[1], TILE.stone, 0.35, i); else tuft(B, x, y - 0.1, z, st.tuft[i % 2], r(), 1.8); }
  if (d.region === 'drowned') pick(7, 0.3, 0.82, 1.4).forEach(([x, z], i) => { A.push(x, g(x, z) - 0.15, z, r() * 3.1, 1, 1, 1, (r() - 0.5) * 0.3, (r() - 0.5) * 0.3); A.box(0, 0, 0, 0.7 + r(), 0.3 + r() * 0.3, 0.5 + r() * 0.4, i % 2 ? '#d6cfbd' : '#bcb6a8', TILE.stone); A.pop(); });   // fallen marble
  for (let i = 0; i < 90; i++) { const q = P(r() * 6.283, 0.2 + r() * 0.62, 0), x = q[0], z = q[2]; if (!free(x, z, 0.4) || d.region === 'drowned' && i % 2) continue; tuft(B, x, g(x, z) - 0.05, z, st.tuft[i % 2], r()); if (i % 9 === 0 && st.bloom.length) flowers(B, x + 0.6, g(x, z), z, r); }
}
