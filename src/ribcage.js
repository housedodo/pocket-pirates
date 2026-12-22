// The Ribcage Atoll (owner's concept images and part list, 2026-12-22): a sand ring 30 across round a black pit 14.5 across, twelve pale bone ribs arching in over it
// (the tallest 14.5), moss on them, a small purple-roofed hut at the front, a crate at the back, and a notch in the sand where the sea runs in to the pit. A rolled
// jungle isle of seed 1337 in the south (cell -1,4, 446 from home) takes it over, like the other named places (namedisles.js, which imports this file; this file imports
// nothing of the game's). The island, the ribs and the hut never move. What the pit is, is the owner's (CANON); this file only draws it.
import { TILE } from './textures.js';
import { smoothstep as sm, angleDiff } from './util.js';

// (the bone and sand values are set bright: the baked light takes them down to about the owner's colour key)
export const RIB = { id: 'ribcage', key: '-1,4', name: 'The Ribcage Atoll', x: -103.90275350306183, z: 433.67120777023956, r: 15, H: 1.2 };
/** towards home (Tama): the notch, the hut and the open side face this way */
export const RIB_FRONT = Math.atan2(-RIB.z, -RIB.x);
const NOTCH = RIB_FRONT + 0.1, HUT = RIB_FRONT - 0.42;

/** how far inside the notch a point is (0..1): a straight channel, the same width all the way, from the pit out to the sea */
function notch(lx, lz) {
  const along = lx * Math.cos(NOTCH) + lz * Math.sin(NOTCH), lat = Math.abs(-lx * Math.sin(NOTCH) + lz * Math.cos(NOTCH));
  return along > 0 ? 1 - sm(1.5, 2.3, lat) : 0;
}

/** a flat sand ring round a pit that falls to -3 at once; the notch cut through its front */
export function ribHeight(d, t, th, n, lx, lz) {
  const base = 0.95 * (1 - sm(0.68, 0.97, t)) - 0.55 * sm(0.93, 1.0, t) + 0.1 * (n - 0.5);
  const wall = sm(0.46, 0.57, t);
  const h = base * wall - 3.0 * (1 - wall), c = notch(lx, lz);
  return h * (1 - c) + Math.min(h, -0.8) * c;
}
export function ribColor(d, hc, slope, noise) {
  if (hc < -1.2) return '#07050c';
  if (hc < -0.15) return slope > 0.5 ? '#3c3848' : '#8a9a80';
  if (slope > 0.6) return '#c8a878';
  return noise > 0.3 ? '#fff0b4' : '#f8e4a8';
}

const BONE = ['#fff2c4', '#fae9b8', '#e8d49c'], SHADE = '#a89468', BASE = '#4a4458', WET = '#3c3848', MOSS = '#4f7a3a';
// the twelve ribs: angle from the front (degrees), height, how far the tip leans in (radians), moss patches
const RIBS = [
  [46, 11, 0.45, 1], [-46, 11.5, 0.5, 2],
  [72, 13.5, 0.95, 2], [-72, 13, 0.9, 1],
  [98, 14.5, 1.0, 1], [-98, 14.5, 1.02, 3],
  [124, 14, 0.95, 2], [-124, 14.2, 0.98, 1],
  [149, 12.5, 0.85, 1], [-149, 13, 0.85, 2],
  [172, 6, 0.2, 0], [-170, 9.5, 0.6, 1],
];
/** the props (world.js decorate via namedisles.js nmDecor; h = { terrainHeight, shoreR, Builder }) */
export function ribDecor(d, rng, A, B, D, extra, h) {
  const T = (x, z) => h.terrainHeight(d, x, z);
  const P = (th, f) => { const r = d.r * f, x = Math.cos(th) * r, z = Math.sin(th) * r; return [x, T(x, z), z]; };
  // the pit: one flat black disc, 14.5 across, a dim ring at its edge
  A.cyl(0, 0.3, 0, 7.25, 7.25, 0.06, 16, '#14111c', TILE.white, true, '#14111c');
  A.cyl(0, 0.33, 0, 6.5, 6.5, 0.06, 16, '#07050c', TILE.white, true, '#07050c');
  // its lip of dark stone, broken where the notch runs in
  for (let k = 0; k < 28; k++) {
    const th = (k / 28) * Math.PI * 2, x = Math.cos(th) * 7.6, z = Math.sin(th) * 7.6;
    if (notch(x, z) > 0.3) continue;
    A.push(x, -0.25, z, -th + Math.PI / 2);
    A.box(-0.88, 0, -0.45, 1.76, 0.65 + rng() * 0.35, 0.9, WET, TILE.white, k % 2 ? BASE : WET);
    A.pop();
  }

  /** a rib: a dark foot (2.4 across), four tapered six-sided segments arching inward to a broken tip (0.7 across), moss decals */
  const rib = (th, H, bend, moss, seed) => {
    const [x, y, z] = P(th, 0.77), foot = 2.0, N = 4;
    const ang = [0.03, 0.3, 0.72, 1.25].map((v) => v * bend);
    const seg = (H - foot) / ang.reduce((s, a) => s + Math.cos(a), 0), rad = [0.95, 0.82, 0.68, 0.52, 0.35];
    A.push(x, y - 0.5, z, Math.PI - th + (rng() - 0.5) * 0.2, 1, 1, 1, (rng() - 0.5) * 0.05, 0);   // local +x points at the middle of the island
    A.cyl(0, 0, 0, 1.3, 1.2, 0.7, 6, WET, TILE.white, false);                                       // the damp waterline
    A.cyl(0, 0.7, 0, 1.2, 0.97, foot - 0.2, 6, BASE, TILE.white, true, BASE);
    for (let k = 0; k < 4; k++) { const a = k * 1.7 + seed; A.box(Math.cos(a) * 0.9 - 0.2, foot + 0.2 + rng() * 0.7, Math.sin(a) * 0.9 - 0.2, 0.4, 0.4 + rng() * 0.4, 0.4, k % 2 ? BASE : SHADE, TILE.white); }
    let px = 0, py = foot + 0.3;
    for (let i = 0; i < N; i++) {
      const a = ang[i];
      A.push(px, py, 0, 0, 1, 1, 1, 0, -a);
      A.cyl(0, -0.12, 0, rad[i], rad[i + 1], seg + 0.24, 6, BONE[(i === 0 ? 2 : (i + seed) % 2)], TILE.white, i === N - 1, BONE[0]);
      A.pop();
      px += Math.sin(a) * seg; py += Math.cos(a) * seg;
    }
    for (let m = 0; m < moss; m++) {   // flat ragged patches on the inner curve, 0.6 to 1.4 long
      const i = 1 + ((m + seed) % 2), a = ang[i], u = 0.15 + 0.3 * m;
      let qx = 0, qy = foot + 0.3; for (let j = 0; j < i; j++) { qx += Math.sin(ang[j]) * seg; qy += Math.cos(ang[j]) * seg; }
      A.push(qx + Math.sin(a) * seg * u, qy + Math.cos(a) * seg * u, 0, 0, 1, 1, 1, 0, -a);
      const w = rad[i] * 0.88, len = 0.6 + rng() * 0.8;
      A.box(w - 0.08, 0, -0.34, 0.16, len, 0.68, MOSS, TILE.white);
      A.box(w - 0.08, len * 0.3, 0.2, 0.15, len * 0.9, 0.3, '#436c32', TILE.white);
      A.pop();
    }
    A.push(px, py, 0, 0, 1, 1, 1, 0, -ang[N - 1] - 0.35);   // the broken tip: a knuckle and a splinter
    A.cyl(0, -0.2, 0, 0.47, 0.42, 0.6, 6, BONE[2], TILE.white, true, SHADE);
    A.cyl(0.14, 0.3, 0.05, 0.2, 0.05, 0.75, 4, BONE[1], TILE.white, true, SHADE);
    A.pop();
    A.pop();
  };
  RIBS.forEach(([deg, H, bend, moss], k) => rib(RIB_FRONT + (deg * Math.PI) / 180, H, bend, moss, k));

  // the hut: walls 2.6 x 1.8 x 2.2, a pitched purple roof 3.1 x 1.1 x 2.7, a door and two dark windows
  const [hx, hy, hz] = P(HUT, 0.78);
  A.push(hx, hy - 0.1, hz, Math.PI / 2 - RIB_FRONT + 0.3);
  A.box(-1.3, 0, -1.1, 2.6, 1.8, 2.2, '#8a5a2a', TILE.planks);
  for (const sx of [-1.3, 1.16]) A.box(sx, 0, 1.04, 0.14, 1.8, 0.1, '#5a3a1a', TILE.planks);   // corner trim
  A.box(-0.35, 0, 1.09, 0.7, 1.2, 0.06, '#5a3a1a', TILE.planks);
  for (const sx of [-1.02, 0.52]) A.box(sx, 0.7, 1.09, 0.5, 0.5, 0.06, '#07050c', TILE.white);
  for (const sg of [-1, 1]) { A.push(0, 2.3, sg * 0.67, 0, 1, 1, 1, sg * 0.68, 0); A.box(-1.55, -0.09, -0.88, 3.1, 0.18, 1.76, '#6a3a8a', TILE.roof); A.pop(); }
  for (const sx of [-1.3, 1.14]) { A.box(sx, 1.8, -0.72, 0.16, 0.38, 1.44, '#5a3a1a', TILE.planks); A.box(sx, 2.18, -0.34, 0.16, 0.36, 0.68, '#5a3a1a', TILE.planks); }
  A.pop();
  const [sx, sy, sz] = P(RIB_FRONT + 2.75, 0.68);
  A.push(sx, sy - 0.1, sz, 0.6); A.box(-0.7, 0, -0.5, 1.4, 0.8, 1.0, '#5a3a1a', TILE.planks); A.box(-0.6, 0.8, -0.4, 0.7, 0.4, 0.8, '#8a5a2a', TILE.planks); A.pop();
}
