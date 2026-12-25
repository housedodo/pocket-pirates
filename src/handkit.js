// Pieces shared by the harbours laid by hand (millcay.js, crownhill.js, lanterntown.js): placing, roofs, windows, rails, octagon tiers,
// stairs, and what every one of them does after the harbour places are built. Positions are in the pier's frame (x right as you look
// ashore, z out to sea). A: always there. B: the bright mood only. D: the dark mood only.
import { TILE } from './textures.js';
import { mulberry32 } from './util.js';

export const turnOf = (d) => Math.PI / 2 - d.dockTh;
export const toIsland = (d, px, pz) => { const t = turnOf(d), c = Math.cos(t), s = Math.sin(t); return [px * c + pz * s, -px * s + pz * c]; };
export const toPier = (d, x, z) => { const t = turnOf(d), c = Math.cos(t), s = Math.sin(t); return [x * c - z * s, x * s + z * c]; };

// ---------------------------------------------------------------- pieces
/** run fn inside the same placement on every builder */
export function at(bs, x, y, z, ry, fn) { const set = [...new Set(bs)]; for (const b of set) b.push(x, y, z, ry); fn(); for (const b of set) b.pop(); }
/** a roof of painted strips, ridge along x (ridge 'z' turns it). hole: [side ±1, x, width] torn open in the dark mood */
export function roof(A, D, w, d, y, rise, cols, { ridge = 'x', over = 0.35, tile = TILE.white, hole = null, end = null } = {}) {
  if (ridge === 'z') { at([A, D], 0, 0, 0, Math.PI / 2, () => roof(A, D, d, w, y, rise, cols, { over, tile, hole, end })); return; }
  const hw = w / 2 + over, hd = d / 2 + over, n = Math.max(4, Math.round((hw * 2) / 0.55)), sw = (hw * 2) / n;
  A.orient([0, y - 1, 0]);
  for (let i = 0; i < n; i++) {
    const x0 = -hw + i * sw, x1 = x0 + sw, lift = (i % 3) * 0.035, drop = ((i * 7) % 4) * 0.06;
    for (const s of [-1, 1]) A.quad([x0, y - 0.18 - drop + lift, s * (hd + drop)], [x1, y - 0.18 - drop + lift, s * (hd + drop)], [x1, y + rise + lift, 0], [x0, y + rise + lift, 0], cols[(i + (s > 0 ? 0 : 2)) % cols.length], tile);
  }
  if (end) for (const s of [-1, 1]) A.tri([s * w / 2, y, d / 2], [s * w / 2, y, -d / 2], [s * w / 2, y + rise * (1 - over / hd), 0], end, TILE.white);
  A.orient(null);
  A.box(0, y + rise - 0.02, 0, hw * 2, 0.13, 0.18, '#7a4a2a', TILE.planks);
  if (hole) {
    const [s, hx, hwid] = hole, P = (x, t, up) => [x, y - 0.18 + (rise + 0.18) * t + up, s * hd * (1 - t)];
    D.orient([0, y - 1, 0]);
    D.quad(P(hx - hwid / 2, 0.22, 0.09), P(hx + hwid / 2, 0.3, 0.09), P(hx + hwid / 3, 0.8, 0.09), P(hx - hwid / 2.4, 0.72, 0.09), '#14100e', TILE.white);
    for (const t of [0.4, 0.6]) D.quad(P(hx - hwid / 1.8, t, 0.13), P(hx + hwid / 1.8, t + 0.05, 0.13), P(hx + hwid / 1.8, t + 0.11, 0.13), P(hx - hwid / 1.8, t + 0.06, 0.13), '#7a5a3a', TILE.planks);
    D.orient(null);
  }
}
export function windowAt(A, lit, x, y, z, shutter, w = 0.55, h = 0.65) {
  A.box(x, y - 0.07, z, w + 0.14, h + 0.14, 0.08, '#f4efe0'); A.box(x, y, z + 0.04, w, h, 0.04, '#26303a');
  if (shutter) for (const s of [-1, 1]) A.box(x + s * (w / 2 + 0.2), y, z + 0.02, 0.24, h, 0.07, shutter);
  if (lit) lit.box(x, y + 0.03, z + 0.075, w - 0.08, h - 0.06, 0.01, '#ffc860', TILE.glow);
}
export const rail = (A, x0, z0, x1, z1, y, col = '#f4efe0') => {
  const L = Math.hypot(x1 - x0, z1 - z0), n = Math.max(1, Math.round(L / 0.36)), ry = Math.atan2(x1 - x0, z1 - z0);
  for (let i = 0; i <= n; i++) A.box(x0 + (x1 - x0) * i / n, y, z0 + (z1 - z0) * i / n, 0.08, 0.62, 0.08, col);
  A.push((x0 + x1) / 2, y + 0.6, (z0 + z1) / 2, ry); A.box(0, 0, 0, 0.1, 0.09, L + 0.1, col); A.pop();
};
/** an eight-sided tier, a flat face to the sea: walls from y0 to y1, paving on top */
export function tier(A, cx, cz, rx, rz, y0, y1, side, top, coping) {
  const P = (i, y, k = 1) => { const a = i * Math.PI / 4 + Math.PI / 8; return [cx + Math.cos(a) * rx * k, y, cz + Math.sin(a) * rz * k]; };
  A.orient([cx, y0 - 3, cz]);
  for (let i = 0; i < 8; i++) {
    A.quad(P(i, y0), P(i + 1, y0), P(i + 1, y1), P(i, y1), side, TILE.stone);
    A.tri([cx, y1, cz], P(i, y1), P(i + 1, y1), top, TILE.stone);
    if (coping) { A.quad(P(i, y1 - 0.25, 1.03), P(i + 1, y1 - 0.25, 1.03), P(i + 1, y1 + 0.12, 1.03), P(i, y1 + 0.12, 1.03), coping, TILE.stone); A.quad(P(i, y1 + 0.12, 1.03), P(i + 1, y1 + 0.12, 1.03), P(i + 1, y1 + 0.12, 0.95), P(i, y1 + 0.12, 0.95), coping, TILE.white); }
  }
  A.orient(null);
}
/** stone steps climbing inland from (x, z1, y0) to (x, z0, y1), with cheek walls */
export function steps(A, x, z0, z1, y0, y1, w, col, cheek) {
  const n = Math.max(3, Math.round((y1 - y0) / 0.28)), dz = (z1 - z0) / n;
  for (let i = 0; i < n; i++) A.box(x, y0 - 0.2, z1 - dz * (i + 0.5), w, (y1 - y0) * (i + 1) / n + 0.2, dz + 0.02, i % 2 ? col : cheek, TILE.stone, TILE.stone, col);
  for (const s of [-1, 1]) for (let i = 0; i < 3; i++) A.box(x + s * (w / 2 + 0.22), y0 - 0.2, z1 - (z1 - z0) * (i + 0.5) / 3, 0.42, (y1 - y0) * (i + 1) / 3 + 0.65, (z1 - z0) / 3, cheek, TILE.stone);
}
/** after the harbour places are built: the tavern's smoke, and the quay's broken planks in the dark mood */
export function handFinish(d, extra, D, S) {
  if (S.smoke) extra.smokeAt = S.smoke;
  const r = mulberry32(77);
  for (const p of Object.values(d.places || {})) {
    D.push(p.x, 0, p.z, p.ry);
    for (let i = 0; i < 4; i++) D.box((r() - 0.5) * p.w * 0.85, 0.83, p.d / 2 - 0.2 + r() * 1.0, 0.18 + r() * 0.2, 0.025, 0.7 + r() * 0.8, '#120c08');
    D.push((r() - 0.5) * p.w, 0.9, p.d / 2 + 0.6, r() * 3, 1, 1, 1, 0.12, 0.2); D.box(0, 0, 0, 0.3, 0.1, 1.9, '#8a6a48', TILE.planks); D.pop();
    D.pop();
  }
}
