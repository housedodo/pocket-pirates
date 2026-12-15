import { TILE } from './textures.js';

// Small builder props split out of world.js (2026-12-15, pure move): the clutter of a lived-in place, bunting, and the harbour's sea props.
export const pickCol = (rng, arr) => arr[Math.floor(rng() * arr.length) % arr.length];
export const SHIRTS = ['#d24a3e', '#3c78c8', '#e8c040', '#2f9a8a', '#c86a2a', '#9a6ad0', '#f0f0e8'];


// ---- grubby little clutter: the stuff that makes a place look lived-in (and a bit dirty)
export function barrel(b, x, y, z, s = 1, col = '#8a5a30') {
  b.cyl(x, y, z, 0.42 * s, 0.34 * s, 0.9 * s, 6, col, TILE.planks, true);
  b.cyl(x, y + 0.2 * s, z, 0.45 * s, 0.45 * s, 0.07 * s, 6, '#3a2a1c', TILE.stone, false);
  b.cyl(x, y + 0.62 * s, z, 0.44 * s, 0.44 * s, 0.07 * s, 6, '#3a2a1c', TILE.stone, false);
}
export function crateBox(b, x, y, z, ry, s = 1, col = '#a07040') {
  b.push(x, y, z, ry);
  b.box(0, 0, 0, 0.9 * s, 0.8 * s, 0.9 * s, col, TILE.planks);
  b.box(0, 0.8 * s, 0, 0.96 * s, 0.07 * s, 0.96 * s, '#5a3a20', TILE.planks);
  b.pop();
}
export function ropeCoil(b, x, y, z, s = 1) {
  b.cyl(x, y, z, 0.5 * s, 0.46 * s, 0.14 * s, 7, '#b8955a', TILE.rope, true);
  b.cyl(x, y + 0.14 * s, z, 0.38 * s, 0.34 * s, 0.14 * s, 7, '#a88548', TILE.rope, true);
}
export function fishRack(b, x, y, z, ry) {
  b.push(x, y, z, ry);
  for (const sx of [-1.1, 1.1]) b.box(sx, 0, 0, 0.12, 1.6, 0.12, '#5a3e24', TILE.bark);
  b.box(0, 1.5, 0, 2.5, 0.08, 0.1, '#6b4a2e', TILE.bark);
  for (let i = 0; i < 4; i++) b.box(-0.8 + i * 0.52, 0.85, 0, 0.14, 0.62, 0.05, i % 2 ? '#8a9aa8' : '#a8b4bc', TILE.bone);
  b.pop();
}
export function washing(b, x, y, z, ry, rng) {
  b.push(x, y, z, ry);
  for (const sx of [-1.5, 1.5]) b.box(sx, 0, 0, 0.1, 1.9, 0.1, '#5a3e24', TILE.bark);
  b.box(0, 1.75, 0, 3.1, 0.04, 0.04, '#d8d0b0', TILE.rope);
  for (let i = 0; i < 3; i++) b.quad([-1.1 + i, 1.74, 0], [-0.6 + i, 1.74, 0], [-0.6 + i, 1.05, 0.02], [-1.1 + i, 1.05 - rng() * 0.15, 0.02], pickCol(rng, SHIRTS), TILE.flag);
  b.pop();
}
export function fence(b, x, y, z, ry, n = 4) {
  b.push(x, y, z, ry);
  for (let i = 0; i < n; i++) b.box(i * 0.9, 0, 0, 0.14, 0.8 - (i % 2) * 0.12, 0.14, '#7a5a3a', TILE.planks);
  b.box((n - 1) * 0.45, 0.5, 0, (n - 1) * 0.9 + 0.2, 0.08, 0.06, '#6a4a2c', TILE.planks);
  b.pop();
}
export function beachedBoat(b, x, y, z, ry) {
  b.push(x, y, z, ry, 1, 1, 1, 0, 0.18);
  b.box(0, 0, 0, 1.5, 0.5, 3.6, '#c8d0c4', TILE.planks);
  b.box(0, 0.45, 0, 1.15, 0.05, 3.1, '#4a3a2a', TILE.planks);
  b.box(0.2, 0.2, 0.6, 0.1, 0.5, 1.2, '#c8c0a0', TILE.bone);
  b.pop();
}
export function driftwood(b, x, y, z, ry, len = 2.2) {
  b.push(x, y + 0.15, z, ry, 1, 1, 1, 0, Math.PI / 2);
  b.cyl(0, -len / 2, 0, 0.16, 0.12, len, 4, '#c8b894', TILE.bark, true);
  b.pop();
}
export function shell(b, x, y, z, rng) {
  b.blob(x, y + 0.08, z, 0.17, 0.1, 0.17, rng() > 0.5 ? '#ffd8c4' : '#f4ecd8', TILE.white, 0.15, x);
}
export function fern(b, x, y, z, rng) {
  for (let i = 0; i < 4; i++) {
    const a = i * 1.57 + rng() * 0.5;
    b.tri([x, y + 0.05, z], [x + Math.cos(a + 0.35) * 0.9, y + 0.5, z + Math.sin(a + 0.35) * 0.9], [x + Math.cos(a - 0.35) * 0.9, y + 0.5, z + Math.sin(a - 0.35) * 0.9], '#4a8a38', TILE.white);
  }
}
export function flowers(b, x, y, z, rng) {
  const col = pickCol(rng, ['#f0d040', '#e85a8a', '#f4f0e0', '#c078e0']);
  for (let i = 0; i < 4; i++) {
    const px = x + (rng() - 0.5) * 1.3, pz = z + (rng() - 0.5) * 1.3;
    b.cyl(px, y, pz, 0.025, 0.025, 0.3, 3, '#3a7a2c', TILE.white, false);
    b.blob(px, y + 0.34, pz, 0.1, 0.07, 0.1, col, TILE.white, 0.1, i);
  }
}
export function stump(b, x, y, z) {
  b.cyl(x, y - 0.05, z, 0.38, 0.32, 0.5, 5, '#6a4a30', TILE.bark, true, '#c8a070');
}
export function fallenLog(b, x, y, z, ry) {
  b.push(x, y + 0.28, z, ry, 1, 1, 1, 0, Math.PI / 2);
  b.cyl(0, -1.4, 0, 0.3, 0.26, 2.8, 5, '#6a4a30', TILE.bark, true, '#c8a070');
  b.pop();
  b.blob(x + Math.cos(ry) * 0.2, y + 0.42, z + 0.3, 0.45, 0.14, 0.3, '#5a8a3a', TILE.white, 0.2, 2); // moss
}
export function mossRock(b, x, y, z, r, rng) {
  b.blob(x, y + 0.2, z, r, r * 0.7, r, '#cfc9bf', TILE.stone, 0.25, x + z);
  b.blob(x, y + r * 0.62, z, r * 0.65, r * 0.2, r * 0.65, '#6a9a4a', TILE.white, 0.3, 4);
}

export const BUNT = ['#d24a3e', '#ffd23a', '#3c78c8', '#5ec45a', '#f4f0e6', '#c86a2a'];
export function flagLine(b, a, c, k0 = 0) {   // a hanging line of little triangle flags from a to c (no thin rope: the flags are the line)
  const n = Math.max(3, Math.round(Math.hypot(c[0] - a[0], c[2] - a[2]) / 0.9));
  for (let i = 0; i < n; i++) {
    const t = (i + 0.5) / n, sag = Math.sin(t * Math.PI) * 0.7;
    const x = a[0] + (c[0] - a[0]) * t, y = a[1] + (c[1] - a[1]) * t - sag, z = a[2] + (c[2] - a[2]) * t;
    const dx = (c[0] - a[0]) / n * 0.45, dz = (c[2] - a[2]) / n * 0.45, col = BUNT[(i + k0) % BUNT.length];
    b.tri([x - dx, y, z - dz], [x + dx, y, z + dz], [x, y - 0.6, z], col, TILE.flag); b.tri([x + dx, y, z + dz], [x - dx, y, z - dz], [x, y - 0.6, z], col, TILE.flag);
  }
}

export function floatLantern(b, x, z) { b.box(x, 0.2, z, 0.7, 0.18, 0.7, '#8a5a30', TILE.planks); b.box(x, 0.36, z, 0.22, 0.26, 0.22, '#ffd890', TILE.glow); }
export function boatAt(b, x, z, ry, lantern) {
  b.push(x, 0, z, ry); b.box(0, -0.1, 0, 1.4, 0.5, 3.2, '#a06a3a', TILE.planks); b.box(0, 0.4, 0, 1.0, 0.05, 2.6, '#6b4a2e', TILE.planks);
  if (lantern) { b.box(0, 0.4, 1.1, 0.08, 1.6, 0.08, '#3a3036', TILE.bark); b.box(0, 2.0, 1.1, 0.18, 0.22, 0.18, '#ffd890', TILE.glow); }
  b.pop();
}
// ---- the harbour's state (owner, 2026-11-25: "harbours show how they're doing" and "events seen from the sea"; systems/harbours.js).
// Layers shown by LAYER_RULES from isl.plenty (-2..3) and isl.event. Its own random stream: nothing of the village moves.
// Plenty shows three ways at once (owner, 2026-11-25: "all looks"): the quay, the waterfront market, the houses.
// The events, one look each (the owner took the lead's picks): a house burning, fever flags with boats kept out and chalk crosses,
// a log boom with one dark ship behind it, a maypole with bunting.
export function bigSmoke(b, x, y, z, n, dark) {   // a column of smoke you see from the sea: puffs growing as they rise, drifting off with height
  for (let i = 0; i < n; i++) { const s = 0.7 + i * 0.32; b.blob(x + i * i * 0.05, y + i * 1.6, z + Math.sin(i * 0.9) * 0.6, s, s * 0.8, s, i < 3 && dark ? '#4a4446' : i < 6 ? '#8a8486' : '#bcb8ba', TILE.white, 0.35, i + Math.round(x)); }
}
export function shipSil(b, x, z, ry, s, sail, hull = '#3a2a1c') {   // a ship at anchor, plain: a hull, a mast, a furled or a set sail
  b.push(x, 0, z, ry, s, s, s);
  b.box(0, -0.3, 0, 2.2, 1.1, 6, hull, TILE.planks); b.box(0, -0.2, -3.4, 1.4, 0.9, 1.2, hull, TILE.planks); b.box(0, 0.8, 0, 2.3, 0.14, 6.1, '#5a3a22', TILE.planks);
  b.cyl(0, 0.8, -0.4, 0.14, 0.1, 6.5, 5, '#4a3424', TILE.bark); b.box(0, 5.6, -0.4, 3.2, 0.14, 0.14, '#4a3424', TILE.bark);
  if (sail) b.quad([-1.5, 5.5, -0.35], [1.5, 5.5, -0.35], [1.7, 2.2, -0.45], [-1.7, 2.2, -0.45], sail, TILE.sail); else b.box(0, 5.4, -0.4, 3.0, 0.4, 0.4, '#c8bca0', TILE.sail);
  b.pop();
}
