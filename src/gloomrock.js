import { TILE } from './textures.js';
import { mulberry32 } from './util.js';

// Gloomhaven's rock, redesigned (owner, 2026-12-22: "redesign gloomhaven isle aswell"): one arched vault over the cave in place
// of the stacked lumps, two curved horns of rock over the mouth, banded buttresses round the back, lanterns hung in the arch.
// Its own rng, so nothing in the village moves. Drawn in the cave's frame (x across, z out towards the pier).
const BANDS = ['#454552', '#5c5a66', '#3c3c48', '#6a6670', '#50505c'];
const band = (y) => BANDS[((Math.floor(y * 0.42) % BANDS.length) + BANDS.length) % BANDS.length];
const DEEP = ['#0e0e12', '#141419', '#1b1b22', '#24242c', '#2e2e38'];
const MOSS = ['#4a6a3e', '#3a5a3c', '#5a7a44'];
const lerp = (a, b, t) => a + (b - a) * t;

/** a curved, tapering spur of rock along the points, ringed in bands */
function spur(A, pts, r0, r1, rng, cols = BANDS) {
  const sides = 6, rings = pts.map((p, i) => {
    const r = lerp(r0, r1, i / (pts.length - 1)) * (0.85 + rng() * 0.3);
    return Array.from({ length: sides }, (_, k) => { const a = (k / sides) * Math.PI * 2 + i * 0.35; return [p[0] + Math.cos(a) * r, p[1] + Math.sin(a) * r * 0.45, p[2] + Math.sin(a) * r]; });
  });
  for (let i = 0; i < pts.length - 1; i++) {
    A.orient([(pts[i][0] + pts[i + 1][0]) / 2, (pts[i][1] + pts[i + 1][1]) / 2, (pts[i][2] + pts[i + 1][2]) / 2]);
    for (let k = 0; k < sides; k++) { const j = (k + 1) % sides; A.quad(rings[i][k], rings[i][j], rings[i + 1][j], rings[i + 1][k], cols[(i + (k % 2)) % cols.length], TILE.white); }
  }
  A.orient(null);
  const tip = pts[pts.length - 1];
  A.blob(tip[0], tip[1], tip[2], r1 * 1.1, r1 * 0.9, r1 * 1.1, cols[1], TILE.white, 0.35, 9);
}

/** R: the shore radius at the pier; back: the cave's back wall (z / R); width(f): the channel's half width in shore radii */
export function gloomRock(A, d, R, back, width, shoreAt, dockTh) {
  const rng = mulberry32(d.seed + 8181), jit = (k) => (rng() - 0.5) * k;
  // the vault: stations from the back wall out to the lip; each has an arched underside and a craggy top
  const NZ = 9, NX = 10, z0 = R * back, z1 = R * 0.9;
  const under = [], over = [];
  for (let i = 0; i <= NZ; i++) {
    const t = i / NZ, z = lerp(z0, z1, t), hw = R * (width(z / R) + 0.1) + 1.4, lip = i === NZ;
    under.push([]); over.push([]);
    for (let k = 0; k <= NX; k++) {
      const u = (k / NX) * 2 - 1, edge = k === 0 || k === NX;
      under[i].push([u * hw, 6.6 + 5.2 * (1 - u * u) * (0.55 + 0.45 * t) + (edge ? 0 : jit(0.9)), z + (lip && !edge ? jit(2.4) : 0)]);
      const crag = 14.5 + 3.5 * (1 - t) + 3.2 * Math.max(0, 1 - Math.abs(u + 0.25) * 1.6) + jit(3.2);
      over[i].push([u * (hw + 2.2), edge ? 9 + jit(1) : crag - 2.2 * t * t, z - (lip ? 0.6 + Math.abs(jit(1.6)) : 0)]);
    }
  }
  for (let i = 0; i < NZ; i++) for (let k = 0; k < NX; k++) {
    const zc = (under[i][k][2] + under[i + 1][k][2]) / 2, dark = DEEP[Math.min(DEEP.length - 1, Math.floor((i / NZ) * DEEP.length))];
    A.orient([0, 40, zc]); A.quad(under[i][k], under[i][k + 1], under[i + 1][k + 1], under[i + 1][k], k % 2 ? dark : DEEP[Math.max(0, Math.floor((i / NZ) * DEEP.length) - 1)], TILE.white);
    A.orient([0, -20, zc]);
    const y = (over[i][k][1] + over[i + 1][k + 1][1]) / 2, mossy = y > 14.5 && rng() < 0.55;
    A.quad(over[i][k], over[i][k + 1], over[i + 1][k + 1], over[i + 1][k], mossy ? MOSS[Math.floor(rng() * 3)] : band(y + jit(1.5)), TILE.white);
  }
  // the face over the mouth: banded courses between the arch and the crags
  A.orient([0, 10, z0]);
  const C = 4, f = (k, j) => { const a = under[NZ][k], b = over[NZ][k], t = j / C; return [lerp(a[0], b[0], t), lerp(a[1], b[1], t), lerp(a[2], b[2], t) + (j && j < C ? ((k * 7 + j * 5) % 5) * 0.28 - 0.3 : 0)]; };
  for (let k = 0; k < NX; k++) for (let j = 0; j < C; j++) A.quad(f(k, j), f(k + 1, j), f(k + 1, j + 1), f(k, j + 1), j === 0 ? '#2e2e38' : BANDS[(j + (k % 3 === 0 ? 1 : 0)) % BANDS.length], TILE.white);
  A.orient(null);
  // teeth of rock hanging from the lip
  for (let k = 1; k < NX; k++) { const p = under[NZ][k], len = 0.6 + rng() * (k % 3 === 1 ? 2.2 : 1.0); A.cyl(p[0], p[1] - len, p[2] - 0.5, 0.04, 0.3 + rng() * 0.3, len + 0.3, 5, '#3c3c48', TILE.white, false); }
  // two horns of rock curving out and in over the basin: one whole, one broken short
  const jx = R * 0.96 * Math.sin(0.3) + 3.4, PALE = ['#8e8890', '#a29ca0', '#767080'];
  const tip = [-jx + 4.6, 24.2, R * 1.13];
  spur(A, [[-jx - 1.0, -0.8, R * 0.85], [-jx - 4.4, 9, R * 0.93], [-jx - 5.2, 18, R * 1.02], [-jx - 3.8, 24.4, R * 1.09], [-jx + 0.6, 26.6, R * 1.12], tip], 3.0, 0.45, rng, PALE);
  spur(A, [[jx + 1.0, -0.8, R * 0.85], [jx + 4.0, 8, R * 0.92], [jx + 4.2, 15, R * 0.99], [jx + 2.8, 19.5, R * 1.04]], 2.8, 1.3, rng, PALE);
  A.box(tip[0], tip[1] - 4.6, tip[2], 0.16, 4.6, 0.16, '#2a2a30', TILE.white);   // one lantern on a long chain from the whole horn
  A.box(tip[0], tip[1] - 5.6, tip[2], 0.9, 1.0, 0.9, '#ffc870', TILE.glow); A.box(tip[0], tip[1] - 4.6, tip[2], 1.2, 0.24, 1.2, '#2a2a30', TILE.white);
  // three leaning peaks on the back of the crown, unequal
  for (const [x, z, h, r] of [[-R * 0.5, -R * 0.55, 34, 4.2], [R * 0.12, -R * 0.72, 27, 3.6], [R * 0.6, -R * 0.3, 23, 3.0]])
    spur(A, [[x, 10, z], [x * 1.05, h * 0.62, z * 1.03], [x * 1.14 + 1.2, h * 0.86, z * 1.08], [x * 1.22 + 2.6, h, z * 1.1]], r, 0.3, rng);
  // lanterns hung in the arch on chains
  for (const [x, drop] of [[-3.6, 2.6], [0.4, 1.7], [3.9, 3.2]]) {
    const y = 6.6 + 5.2 * (1 - (x / (R * (width(0.85) + 0.1) + 1.4)) ** 2) * 0.95;
    A.box(x, y - drop, R * 0.86, 0.14, drop, 0.14, '#2a2a30', TILE.white);
    A.box(x, y - drop - 0.7, R * 0.86, 0.62, 0.7, 0.62, '#ffc870', TILE.glow); A.box(x, y - drop, R * 0.86, 0.86, 0.18, 0.86, '#2a2a30', TILE.white);
  }
  // buttresses round the sides and back, leaning a little, so no side is a flat wall
  for (let i = 0; i < 15; i++) {
    const th = dockTh + 0.78 + (i / 14) * (Math.PI * 2 - 1.56) + jit(0.14), r = shoreAt(th) * (0.91 + rng() * 0.05), a = th - dockTh;
    const x = Math.sin(-a) * r, z = Math.cos(a) * r, tall = [19, 6, 11, 16, 8][i % 5] + rng() * 3, lean = 0.16 + rng() * 0.08;
    let y = -0.8, w = 2.6 + rng() * 1.2;
    for (let s = 0; y < tall; s++) {
      const h = 2.2 + rng() * 1.2, w1 = w * 0.83, pull = y * lean;
      A.cyl(x - (x / r) * pull, y, z - (z / r) * pull, w, w1, h, 6, BANDS[(s + i) % BANDS.length], TILE.white, true, s % 2 ? MOSS[i % 3] : BANDS[3]);
      y += h - 0.15; w = w1;
    }
  }
}
