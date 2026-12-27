// The Bent Palm Cay (owner's concept sheets and brief, 2026-12-20): an event-scale island, one footprint in two looks. A rolled jungle isle of seed 1337 near
// home (cell 5,5) takes it over, like the other named places (namedisles.js, which imports this file; this file imports nothing of the game's).
//   Cosy (stage 0): a sand crescent and a bright cove, a cliff amphitheatre under upright palms, a ring of planks round a stone drum, and a door frame
//   standing on it with no house behind. Two braziers burn at night.
//   Dark (stages 1 and 2): the same ground. The cove goes to black from its edge in, the doorway fills with flat black, the drum splits in two and slides, a few
//   cliff wedges tip every which way, the palms lean in towards the door, every brazier is cold.
// The geometry is built once, in three poses (stage 0, 1, 2); which one shows follows the player's dread (world.gctx.dread, main.js), and at least stage 2 when
// the island has turned dark. `setDreadLevel(level)` (also `window.__bentDread`) overrides it for testing: 0..1, or null to hand it back to the game.
// What the door is, and when the island is meant to turn, is the owner's (CANON); this file only draws it.
import { placed } from './layout.js';
import { TILE } from './textures.js';
import { smoothstep as sm, hash2, angleDiff } from './util.js';

export const BENT = { id: 'bentpalm', key: '5,5', name: 'The Bent Palm Cay', x: 553.0913492315449, z: 528.9425491471775, r: 22, H: 7.5 };
placed(BENT);
/** the way the cove opens: towards home (Tama) */
export const FRONT = Math.atan2(-BENT.z, -BENT.x), BACK = FRONT + Math.PI;
let override = null;
export const setDreadLevel = (level) => { override = level == null ? null : Math.max(0, Math.min(1, level)); };
if (typeof window !== 'undefined') window.__bentDread = setDreadLevel;
const lvlStage = (v) => (v < 0.34 ? 0 : v < 0.67 ? 1 : 2);
/** which pose shows: the override, else the player's dread, never lighter than 2 once the island itself has turned dark */
export const bentStage = (i) => (override != null ? lvlStage(override) : Math.max(lvlStage((i.gctx && i.gctx.dread) || 0), i.isDark ? 2 : 0));

/** height at polar t (0 centre, 1 shore) and angle th; n = noise 0..1: sand crescent in front, a cove cut into its mouth, a plateau on the back arc */
/** the shore line: the cove is open water, so in front the shore falls back to the cove's inner edge (the ship can sail in; the foam outlines the sand) */
export function bentShore(d, th, R) { return R * (1 - 0.53 * (1 - sm(0.55, 0.8, Math.abs(angleDiff(th, FRONT))))); }
export function bentHeight(d, tIgnored, th, n, lx, lz) {
  const t = Math.hypot(lx, lz) / d.r;   // (the shore dips at the cove, so the shape is measured against the island's own radius)
  const u = Math.abs(angleDiff(th, FRONT)), back = sm(0.9, 1.9, u);
  const land = 0.7 * (1 - sm(0.5, 0.93, t)) - 0.55 * sm(0.9, 1.0, t);
  const plateau = (4.4 + 2.4 * n) * back * sm(0.4, 0.47, t) * (1 - sm(0.9, 0.97, t));
  const cove = (1 - sm(0.55, 0.8, u)) * sm(0.42, 0.5, t);
  const base = land * (1 - cove) - 0.6 * cove;
  return plateau > 0.05 ? Math.max(base, plateau - 0.55 * sm(0.96, 1.0, t)) : base;
}
const C = {};
const col = (hex) => C[hex] || (C[hex] = hex);
/** ground colour (a hex string; null = the kind's own): sand, grey cliff, jungle floor on the plateau, seabed in the shallows */
export function bentColor(d, hc, slope, noise) {
  if (hc < 0.0) return col('#6f8078');
  if (slope > 0.5) return noise > 0.6 ? col('#6a6280') : noise > 0.3 ? col('#5a5268') : col('#4a4458');
  if (hc > 2.6) return noise > 0.6 ? col('#6aa456') : noise > 0.3 ? col('#4a9a40') : col('#3f7a38');
  if (hc > 1.3) return noise > 0.5 ? col('#5a5268') : col('#4a8a3a');   // the foot of the cliff
  return noise > 0.62 ? col('#c8a878') : noise > 0.2 ? col('#ecd69c') : col('#e2c88a');
}

// ---------------------------------------------------------------------------------------------------------------- the props
const WOOD = ['#a0662e', '#8a5428', '#c8a878'], WOOD_D = ['#5a3418', '#3c3848', '#4a3a40'];
const STAGES = [0, 1, 2];
/** the pier: lateral offset from the cove's axis, and its start and end along it (local units); `bentPierHead` is its end in world units */
export const PIER = { lat: 4.6, r0: 8.6, r1: 19.2 };
export const bentPierHead = () => ({ x: BENT.x + Math.cos(FRONT) * PIER.r1 - Math.sin(FRONT) * PIER.lat, z: BENT.z + Math.sin(FRONT) * PIER.r1 + Math.cos(FRONT) * PIER.lat });
/** the props (world.js decorate via namedisles.js nmDecor; h = { terrainHeight, shoreR, Builder, glow }) */
export function bentDecor(d, rng, A, B, D, extra, h) {
  const st = (b, when, mat) => (extra.states = extra.states || []).push({ b, when, mat });
  const T = (x, z) => h.terrainHeight(d, x, z);
  const P = (th, t) => { const r = d.r * t, x = Math.cos(th) * r, z = Math.sin(th) * r; return [x, T(x, z), z]; };
  const night = (i) => !!(i.tod && (i.tod.night || 0) + (i.tod.twilight || 0) * 0.8 > 0.22);
  const mk = (flat) => { const b = new h.Builder(); if (flat) b.darkSame = true; return b; };
  const sets = STAGES.map((s) => mk(s > 0));   // one builder per pose, the dark ones keep their own colours in either mood
  const pose = (s, fn) => fn(sets[s], s);
  const ry0 = Math.PI / 2 - FRONT;             // turns local +z to point out of the cove (the door's face)

  // ---- always: the drum's base, the plank ring, the braziers' pedestals, the cliff's vines and loose wedges, the pier
  for (let k = 0; k < 22; k++) {   // the plank ring: flat weathered boards laid radially round an eleven-wide circle
    const a = (k / 22) * 6.283 + 0.07 * (k % 3), x = Math.cos(a) * 5.5, z = Math.sin(a) * 5.5, y = Math.max(0.2, T(x, z)) + 0.02;
    A.push(x, y, z, -a + (k % 4 - 1.5) * 0.03); A.box(-0.7, 0, -0.22, 1.4, 0.15, 0.45, WOOD[k % 3], TILE.planks); A.pop();
  }
  const bra = [0, 1, 2, 3].map((k) => { const a = FRONT + Math.PI / 4 + k * Math.PI / 2, x = Math.cos(a) * 8.2, z = Math.sin(a) * 8.2; return [x, Math.max(0.3, T(x, z)), z]; });
  for (const [x, y, z] of bra) {
    A.cyl(x, y, z, 0.3, 0.2, 1.5, 6, '#b08a3a', TILE.planks, false); A.cyl(x, y + 1.5, z, 0.45, 0.32, 0.22, 6, '#8a6a2a', TILE.planks, true, '#2a2018');
  }
  for (let k = 0; k < 12; k++) {   // the cliff amphitheatre: faceted wedges along the foot of the back arc (four of them are tipped in the dark poses, below)
    if ([2, 5, 8, 10].includes(k)) continue;
    const th = BACK + (k - 5.5) / 5.5 * 1.9, [x, y, z] = P(th, 0.45);
    A.blob(x, y + 0.2, z, 1.5 + (k % 3) * 0.35, 1.9 + (k % 4) * 0.4, 1.4 + (k % 2) * 0.4, k % 2 ? '#8a8298' : '#7a7290', TILE.stone, 0.3, k + 3);
  }
  for (let k = 0; k < 14; k++) {   // vines hanging down the cliff
    const th = BACK + (k - 6.5) / 6.5 * 1.8 + rng() * 0.1, [x, y, z] = P(th, 0.455), len = 2 + rng() * 2.2;
    A.box(x - 0.07, Math.max(0.6, y - len), z, 0.15, len, 0.05, k % 2 ? '#4a9a40' : '#6aa456', TILE.leaf);
  }
  // the pier: along the cove's left side, from the sand out over the water, so a boat lies beside it with the cove's middle left open
  { const ax = Math.cos(FRONT), az = Math.sin(FRONT), tx = -az, tz = ax, L = PIER.lat;
    const at = (r, l) => [ax * r + tx * l, az * r + tz * l];
    for (let k = 0; k < 11; k++) { const [x, z] = at(PIER.r0 + 0.5 + k, L); A.push(x, 0.9, z, ry0); A.box(-1.0, 0, -0.52, 2.0, 0.14, 1.04, WOOD[k % 3], TILE.planks); A.pop(); }   // the deck
    for (let k = 0; k <= 5; k++) for (const sg of [-1, 1]) { const [x, z] = at(PIER.r0 + k * 2.2, L + sg * 0.95); A.cyl(x, -1.4, z, 0.16, 0.16, 2.45, 5, WOOD_D[0], TILE.bark, false); }   // the piles
    { const [x, z] = at(PIER.r1 + 0.2, L + 0.95); A.cyl(x, 0.9, z, 0.2, 0.2, 0.7, 5, '#5a3418', TILE.bark, true); }   // a bollard at the head
  }

  // ---- by pose
  const palms = [];   // [x, y, z, ht, seed]
  for (let i = 0, k = 0; k < 120 && i < 32; k++) {
    const onArc = i < 22, th = onArc ? BACK + (rng() - 0.5) * 2.9 : FRONT + (rng() < 0.5 ? -1 : 1) * (0.7 + rng() * 0.6), t = onArc ? 0.5 + rng() * 0.38 : 0.5 + rng() * 0.2;
    const [x, y, z] = P(th, t); if (y < (onArc ? 3 : 0.3) || (!onArc && Math.hypot(x, z) < 9.5)) continue;
    palms.push([x, y, z, (onArc ? 3.4 : 3.0) + rng() * (onArc ? 2.2 : 2.4), rng() * 6.283]); i++;
  }
  const PALM = [
    { trunk: '#8a5428', fr: ['#6aa456', '#4a9a40'], lean: 0 },
    { trunk: '#5a4a3a', fr: ['#3f6a40', '#34503a'], lean: 0.22 },
    { trunk: '#3c3848', fr: ['#3c3848', '#2a2838', '#6a3a5a'], lean: 0.42 },   // (the plum fronds come only at the last pose)
  ];
  const palm = (G, p, s) => {
    const [x, y, z, ht, sd] = p, q = PALM[s], toDoor = Math.atan2(-x, -z), jitter = (hash2(Math.floor(x * 10), Math.floor(z * 10), 5) % 100) / 100 - 0.5;
    G.push(x, y - 0.25, z, s ? toDoor : sd, 1, 1, 1, s ? q.lean * (0.8 + 0.4 * (jitter + 0.5)) : jitter * 0.24, 0);
    G.cyl(0, 0, 0, 0.4, 0.22, ht, 6, q.trunk, TILE.bark, false);
    G.blob(0, ht + 0.1, 0, 0.5, 0.4, 0.5, q.fr[0], TILE.white, 0.2, 4);
    for (let f = 0; f < 6; f++) {
      G.push(0, ht, 0, (f / 6) * 6.283 + sd, 1, 1, 1, 0.38 + 0.12 * (f % 2), 0);
      G.box(-0.4, -0.04, 0, 0.8, 0.08, 4.1 - 0.5 * (f % 2), q.fr[f % q.fr.length], TILE.leaf);
      G.pop();
    }
    G.pop();
  };
  for (const s of STAGES) for (const p of palms) pose(s, (G) => palm(G, p, s));

  // the door and its drum
  const SPLIT = [0, 0.14, 0.34];
  for (const s of STAGES) pose(s, (G) => {
    const w = s ? WOOD_D : WOOD;
    if (!s) G.cyl(0, 0.05, 0, 2.6, 2.6, 0.8, 8, '#8a8298', TILE.stone, true, '#9a92a8');   // the drum, whole
    else for (const sg of [-1, 1]) {   // the drum, in two, slid apart and turned a little
      G.push(0, 0.05, sg * SPLIT[s] * 0.5, sg * 0.05 * s); G.box(-2.55, 0, sg > 0 ? 0.02 : -2.5, 5.1, 0.8, 2.48, s === 2 ? '#4a4458' : '#6a6280', TILE.stone, TILE.stone, s === 2 ? '#5a5266' : '#8a8298'); G.pop();
    }
    G.push(0, 0.85, 0, ry0);
    for (const sx of [-1.15, 1.15]) G.box(sx - 0.175, 0, -0.175, 0.35, 3.4, 0.35, w[0], TILE.planks);
    G.box(-1.3, 3.05, -0.175, 2.6, 0.35, 0.35, w[1], TILE.planks);
    if (s) G.box(-0.97, 0, -0.01, 1.94, 3.05, 0.02, '#07050c', TILE.white);   // nothing behind it: a flat black, seen from both sides
    G.pop();
    G.push(0, 0.05, 0, ry0 + SPLIT[s] * 0.3); G.box(-1.1 + SPLIT[s] * 0.7, 0, 2.4, 2.2, 0.3, 0.9, s ? '#5a5266' : '#8a8298', TILE.stone); G.pop();   // the step, square to the drum or not
  });

  // the cliff wedges that tip
  const TIP = [[2, 0.5, -0.6], [5, -0.6, 0.5], [8, 0.4, 0.7], [10, -0.5, -0.4]];
  for (const s of STAGES) pose(s, (G) => TIP.forEach(([k, a, b]) => {
    const th = BACK + (k - 5.5) / 5.5 * 1.9, [x, y, z] = P(th, 0.45);
    G.push(x, y + 0.2, z, k, 1, 1, 1, a * s * 0.55, b * s * 0.55);
    G.blob(0, 0, 0, 1.5 + (k % 3) * 0.35, 1.9 + (k % 4) * 0.4, 1.4 + (k % 2) * 0.4, s ? (k % 2 ? '#4a4458' : '#5a5266') : (k % 2 ? '#8a8298' : '#7a7290'), TILE.stone, 0.3, k + 3);
    G.pop();
  }));

  // the cove: bright; then black from the middle out, with only a thin turquoise at the edge
  const [cx, , cz] = P(FRONT, 0.76), BANDS = [
    [],
    [[1.0, '#2a8a90'], [0.82, '#17546a'], [0.6, '#0b2638'], [0.38, '#08141f']],
    [[1.0, '#4fe0d0'], [0.93, '#103c54'], [0.8, '#08141f'], [0.5, '#07050c']],
  ];
  for (const s of [1, 2]) pose(s, (G) => BANDS[s].forEach(([f, c], i) => {
    G.push(cx, 0, cz, ry0, 1, 1, 0.78); G.cyl(0, 0.3 + i * 0.02, 0, 8.5 * f, 8.5 * f, 0.06, 10, c, TILE.white, true, c); G.pop();
  }));

  // braziers: lit at night in the cosy pose (two of them), cold after
  const fire = mk(false);
  bra.forEach(([x, y, z], k) => { if (k % 2 === 0) fire.box(x - 0.25, y + 1.62, z - 0.25, 0.5, 0.5, 0.5, '#ffd23a', TILE.glow); });
  st(fire, (i) => bentStage(i) === 0 && night(i), h.glow);

  for (const s of STAGES) st(sets[s], (i) => bentStage(i) === s);
}
