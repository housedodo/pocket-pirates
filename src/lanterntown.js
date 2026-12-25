// The white town of the Lantern Guild (owner, 2026-12-25, from their pictures): whitewashed Bermuda cottages with stepped white roofs on a
// cobbled cay, and in the middle a tiered white lighthouse with a gilded lantern on a two-step stone mound, inside a rim of grey rock. It takes
// over one harbour of the world of seed 1337 (handlaid.js). Positions are in the pier's frame (handkit.js). The dark mood: holed roofs.
import { TILE } from './textures.js';
import { mulberry32 } from './util.js';
import { barrel, crateBox } from './worldprops.js';
import { turnOf, toIsland, toPier, at, windowAt, rail, tier, steps } from './handkit.js';

const WHITE = '#f0ece0', ROOF = ['#f6f4ec', '#e4e0d4'], ROCK = '#807c76', WOOD = '#9a6030';
const LOW = 1.15, T1 = 2.9, T2 = 4.8, C = -8;   // the mound's two steps, and where its middle is (z)
export function shapeLanternTown(d) {
  Object.assign(d, { H: LOW, r: 27, lobes: [0.03, 0.02, 0.01, 0.6, 2.4, 1.7], ring: [0.55, 0.74], spread: 2.2 });
  d.paving = { sand: '#a8a296', wet: '#74706a', grass: ['#98a858', '#788a44'] };
  d.turf = (x, z, n) => { const [px, pz] = toPier(d, x, z); return pz < 2 && Math.hypot(px, pz - 4) > 15 + (n - 0.5) * 5 && Math.hypot(px, pz) < 25; };
}
/** a white cottage, its gable to the side and its door to the front; the roof laid in white stone steps */
function cottage(S, x, z, ry, o = {}) {
  const { A, D, lit } = S, w = o.w || 4.6, dp = 3.2, h = 2.15, rise = 1.7;
  at([A, D, ...lit], x, o.y ?? LOW, z, ry, () => {
    const L = lit[S.n++ % (lit.length || 1)], n = 6;
    A.box(0, -0.1, 0, w, h + 0.1, dp, WHITE);
    for (let i = 0; i < n; i++) { const t = i / n, half = (dp / 2 + 0.25) * (1 - t); A.box(0, h - 0.05 + i * rise / n, 0, w - 0.25, rise / n + 0.02, half * 2, ROOF[i % 2]); }
    for (const s of [-1, 1]) {   // the raised gable ends
      for (let i = 0; i < n; i++) A.box(s * (w / 2 - 0.1), h + i * rise / n, 0, 0.26, rise / n + 0.14, (dp + 0.35) * (1 - i / n), WHITE);
      A.box(s * (w / 2 - 0.1), h + rise, 0, 0.34, 0.3, 0.34, WHITE);
      at([A, ...(L ? [L] : [])], s * w / 2, 0, 0, s * Math.PI / 2, () => windowAt(A, L, 0, 0.75, 0.03, null, 0.42, 0.65));
    }
    A.box(o.door || 0, 0, dp / 2 + 0.02, 0.8, 1.35, 0.07, WOOD, TILE.planks); A.cyl(o.door || 0, 1.3, dp / 2, 0.4, 0.02, 0.36, 8, WOOD, TILE.planks);
    for (const sx of [-w * 0.3, w * 0.3]) windowAt(A, L, sx, 0.75, dp / 2 + 0.03, null, 0.45, 0.65);
    A.box(o.door || 0, -0.1, dp / 2 + 0.4, 1.2, 0.3, 0.7, '#b0aca0', TILE.stone);
    if (o.chimney) { A.box(o.chimney * (w / 2 - 0.45), 0, dp / 2 - 0.1, 0.75, h + 1.7, 0.6, WHITE); A.box(o.chimney * (w / 2 - 0.45), h + 1.7, dp / 2 - 0.1, 0.9, 0.16, 0.75, ROOF[1]); }
    if (o.hole) { const s = o.hole, P = (hx, t, up) => [hx, h - 0.05 + rise * t + up, (dp / 2 + 0.25) * (1 - t)];
      D.orient([0, h - 1, 0]); D.quad(P(s * 0.3 - 0.7, 0.2, 0.3), P(s * 0.3 + 0.6, 0.3, 0.3), P(s * 0.3 + 0.35, 0.72, 0.3), P(s * 0.3 - 0.55, 0.64, 0.3), '#141210', TILE.white);
      D.quad(P(s * 0.3 - 0.8, 0.45, 0.36), P(s * 0.3 + 0.7, 0.5, 0.36), P(s * 0.3 + 0.7, 0.56, 0.36), P(s * 0.3 - 0.8, 0.51, 0.36), '#6a5038', TILE.planks); D.orient(null);
      for (const sx of [-w * 0.3, w * 0.3]) D.box(sx, 0.75, dp / 2 + 0.08, 0.47, 0.67, 0.03, '#0e0c0c'); }
  });
}
function deadTree(A, x, y, z, s) {
  A.cyl(x, y - 0.1, z, 0.22 * s, 0.1 * s, 2.0 * s, 5, '#4a3428', TILE.bark, false);
  for (let i = 0; i < 5; i++) { A.push(x, y + (0.9 + i * 0.25) * s, z, i * 2.3 + x, 1, 1, 1, 0, 0.8); A.box(0, 0, 0, 0.08 * s, (1.2 - i * 0.12) * s, 0.08 * s, '#4a3428', TILE.bark); A.pop(); }
}
/** the Guild's light: three white drums, each with a timber gallery, and a gilded lantern under a dome */
function light(S, x, y, z) {
  const { A, D, extra, lit, d } = S;
  at([A, D, ...lit], x, y, z, 0, () => {
    let h = 0;
    for (const [r0, r1, hh] of [[2.55, 2.3, 3.4], [1.95, 1.75, 3.0], [1.5, 1.35, 2.7]]) {
      A.cyl(0, h, 0, r0, r1, hh, 8, WHITE, TILE.white, false);
      A.cyl(0, h + hh, 0, r1 + 0.55, r1 + 0.6, 0.16, 8, '#8a5a30', TILE.planks); A.cyl(0, h + hh + 0.16, 0, r1 + 0.5, r1 + 0.15, 0.28, 8, '#b87c3c', TILE.planks);
      const zf = (r0 + r1) / 2 * Math.cos(Math.PI / 8);
      if (h > 0) { A.box(0, h + 0.85, zf - 0.02, 0.55, 0.9, 0.16, '#6a4424', TILE.planks); A.box(0, h + 0.95, zf + 0.06, 0.34, 0.68, 0.06, '#1e2430'); if (lit[0]) lit[0].box(0, h + 0.98, zf + 0.1, 0.28, 0.6, 0.01, '#ffc860', TILE.glow); }
      h += hh + 0.3;
    }
    A.box(0, 0, 2.35, 1.05, 1.7, 0.2, WOOD, TILE.planks); A.cyl(0, 1.65, 2.28, 0.52, 0.02, 0.45, 8, WOOD, TILE.planks);
    for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4 + Math.PI / 8; A.box(Math.cos(a) * 1.05, h, Math.sin(a) * 1.05, 0.14, 1.45, 0.14, '#c8962c'); }
    A.cyl(0, h + 1.45, 0, 1.45, 1.3, 0.22, 8, '#b8842a'); A.cyl(0, h + 1.67, 0, 1.25, 0.75, 0.6, 8, '#d8a838'); A.cyl(0, h + 2.27, 0, 0.75, 0.15, 0.45, 8, '#d8a838'); A.box(0, h + 2.7, 0, 0.1, 0.7, 0.1, '#8a6420');
    D.box(0, h, 0, 1.5, 1.35, 1.5, '#15151a');
    S.lampH = h;
  });
  const { K, Z, Y } = S.fit, [ix, iz] = toIsland(d, x * K, z * K + Z);   // the game's own lamp and beam, island-local, after the town's scale
  const top = Y + (y + S.lampH) * K;
  extra.lamp = { x: ix, y: top + 0.1, z: iz }; extra.beam = { x: ix, y: top + 0.75, z: iz };
  d.lhPos = { x: ix, z: iz };
}
export function buildLanternTown(V) {
  const { d, A, B, D, extra, kit } = V, lit = [...new Set(kit && kit.lit ? [kit.lit.early, kit.lit.late] : [])];
  const S = { d, A, B, D, extra, lit, n: 0, fit: { K: 1.18, Z: 3, Y: -0.2 } }, all = [...new Set([A, B, D, ...lit])], turn = turnOf(d);
  const K = 1.18, Z = 3;   // the town itself, a little large and near the water
  for (const b of all) { b.push(0, 0, 0, turn); b.push(0, -0.2, Z, 0, K, K, K); }
  tier(A, 0, C, 9.4, 8.2, 0.6, T1, '#98948c', '#b8b2a4', '#c8c4b8');
  tier(A, 0, C, 5.6, 5, T1 - 0.2, T2, '#a4a098', '#c0baac', '#d4d0c4');
  steps(A, 0, C + 7.5, C + 11, LOW, T1, 2.4, '#c4c0b4', '#8e8a82');
  steps(A, 0, C + 4.5, C + 7.2, T1, T2, 2.2, '#c4c0b4', '#8e8a82');
  for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4; if (Math.sin(a) > 0.8) continue; A.blob(Math.cos(a) * 7.1, T1 + 0.03, C + Math.sin(a) * 6.2, 1.9, 0.09, 1.3, '#8a9a4a', TILE.leaf, 0.25, i); }
  light(S, 0, T2, C - 0.4);
  cottage(S, -10.5, -15, 0.5, { hole: 1 });
  cottage(S, 11, -14.5, -0.5, { hole: -1 });
  cottage(S, -16, -3.5, 0.75, { hole: -1, w: 4.4 });
  cottage(S, 16.5, -2.5, -0.75, { hole: 1, w: 4.4 });
  cottage(S, -9, 7, 0.28, { chimney: 1, door: -0.3, w: 5.2, hole: 1 });
  cottage(S, 9.6, 7.6, -0.26, { chimney: -1, door: 0.3, w: 5.2, hole: -1 });
  for (const [x, z, s] of [[-17, -12, 1.2], [17.5, -10.5, 1.2], [-5, -20, 1.0], [6, -19.5, 1.1]]) deadTree(A, x, LOW, z, s);
  for (const b of all) b.pop();   // the rim stands on the island's own shore
  const r = mulberry32(2231);
  for (let i = 0; i < 40; i++) {   // the rim of grey rock, open at the front for the quay
    const a = i / 40 * Math.PI * 2; if (Math.sin(a) > 0.5) continue;
    A.blob(Math.cos(a) * 25.6, 0.5, Math.sin(a) * 25.6, 2.5 + r() * 0.6, 1.5 + r() * 0.7, 1.9, i % 3 ? ROCK : '#94908a', TILE.stone, 0.22, i);
  }
  for (const [x, z] of [[-6, 12.5], [14, 12], [-17, 5], [18, 6], [6, 8]]) { if (r() < 0.5) barrel(A, x, LOW, z, 0.8); else crateBox(A, x, LOW, z, r() * 3, 0.8); }
  for (let i = 0; i < 26; i++) { const x = (r() - 0.5) * 38, z = -2 - r() * 17; if (Math.hypot(x, z - C - Z) > 13 && Math.hypot(x, z) < 23) B.blob(x, LOW + 0.1, z, 0.35, 0.22, 0.35, i % 2 ? '#7a9a3a' : '#a0a850', TILE.leaf, 0.35, i); }
  for (const b of all) b.pop();
  { const [x, z] = toIsland(d, -9, 16); extra.tavern = { x, z, ry: turn }; }
  return S;
}
/** the harbour places' own choices: the tavern (a long white cottage with a timber porch to the water), the desk left of the pier */
export function lanternPlaces(V) {
  const { A, D, kit } = V, lit = kit && kit.lit ? [kit.lit.early] : [], S = { A, D, lit, n: 0 };
  return { S, look: { boardX: -3.6, flatShed: true }, tavern: (a, b, x, y, z, ry) => {
    const T = { A: a || A, D, lit, n: 0 };
    at([T.A, D, ...lit], x, y, z, ry, () => {
      cottage(T, 0, -0.5, 0, { y: 0, w: 5.4, hole: -1, chimney: 1, door: -0.4 });
      for (const sx of [-2.6, -0.9, 0.9, 2.6]) T.A.box(sx, 0, 2.55, 0.13, 1.95, 0.13, '#6a4a30', TILE.bark);
      T.A.push(0, 1.95, 1.9, 0, 1, 1, 1, 0.22); T.A.box(0, 0, 0, 5.6, 0.1, 1.55, '#8a5a30', TILE.planks); T.A.pop();
      rail(T.A, -2.6, 2.55, -1.0, 2.55, 0); rail(T.A, 1.0, 2.55, 2.6, 2.55, 0);
      barrel(T.A, 3.1, 0, 0.8, 0.8);
    });
    S.smoke = [x + 2.25 * Math.cos(ry) + 1.0 * Math.sin(ry), y + 4.1, z - 2.25 * Math.sin(ry) + 1.0 * Math.cos(ry)];
  } };
}
