import { TILE } from './textures.js';
import { buildMillCay } from './millcay.js';
import { buildCrownHill } from './crownhill.js';
import { buildLanternTown } from './lanterntown.js';
import { buildOldCity } from './oldcity.js';
import { buildRockCay } from './rockcay.js';
import { buildThreeCays } from './threecays.js';
import { buildBellIsle } from './bellisle.js';
import { buildTentCay } from './tentcay.js';
import { buildSaltPans } from './saltpans.js';
import { buildShipCove } from './shipcove.js';
import { buildBasaltRing } from './basaltring.js';
import { buildOhair } from './ohair.js';
import { buildGranderBay } from './granderbay.js';
import { buildStickerbrush } from './stickerbrush.js';
import { buildMonchTop } from './monchtop.js';

// VILLAGE STYLES: every harbour (except Tama, which stays the classic) gets one of nine looks, so villages can be told apart at a glance:
// its own island outline, ground, palette, house shapes, street plan, landmark and plants. Picked from the seed (`styleOf`).
// A style's build(S) places the houses and extras; S carries the builders (A always, B bright mood, D dark mood) and the world's helpers.
/** Terrain shapes of a village island: H = height of the village level, te/w = where the ground starts to fall and how long the fall is (cliffs are short),
 *  steps = terraces, rim = a ridge behind the village. Near the pier the ground always ramps down to the water. */
export const SHAPES = {
  flat: { H: [1.15, 1.15], te: 0.9, w: 0.1 },
  dune: { H: [2.4, 3.2], te: 0.5, w: 0.5 },
  hill: { H: [7, 10], te: 0.6, w: 0.4 },
  cliff: { H: [9, 12], te: 0.78, w: 0.14 },
  terraced: { H: [8, 11], te: 0.5, w: 0.5, steps: 3 },
  bowl: { H: [2.4, 3.2], te: 0.6, w: 0.4, rim: [9, 13] },
};
export function shapeOf(style, h, r01) {
  const list = (STYLE_DEF[style] && STYLE_DEF[style].shapes) || ['flat'], id = list[(h >>> 0) % list.length], sh = SHAPES[id];
  const lerp = (a) => a[0] + (a[1] - a[0]) * r01;
  return { id, H: lerp(sh.H), te: sh.te, w: sh.w, steps: sh.steps || 0, rim: sh.rim ? lerp(sh.rim) : 0 };
}
export const STYLE_IDS = ['classic', 'fishing', 'terraced', 'thatch', 'market', 'farm', 'shrine', 'wreckers'];
const WEIGHTS = [['fishing', 2], ['terraced', 2], ['thatch', 2], ['market', 2], ['farm', 2], ['shrine', 1.5], ['wreckers', 1.5], ['classic', 1]];
/** Each faction leans on a few looks, so a region is recognisable at a glance. Every style stays possible (small weight) so no region is uniform. */
const FACTION_WEIGHTS = {
  crown:   { classic: 3, terraced: 3, market: 3, farm: 1.5, fishing: 0.5, thatch: 0.2, shrine: 0.2, wreckers: 0.1 },   // colonial towns, churches, tidy quays
  free:    { thatch: 4, fishing: 3, farm: 1.2, market: 0.6, shrine: 0.3, terraced: 0.3, wreckers: 0.3, classic: 0.1 },   // palm-thatch huts, boats, easy living
  reef:    { wreckers: 4, fishing: 2, thatch: 1, market: 0.4, farm: 0.2, terraced: 0.2, shrine: 0.2, classic: 0.1 },    // coves, rough harbours
  lantern: { shrine: 4, market: 2, terraced: 2, fishing: 0.6, farm: 0.4, thatch: 0.2, wreckers: 0.1, classic: 0.1 },    // lamplit shrine towns, guild markets
  drowned: { wreckers: 2, fishing: 2, shrine: 1.2, thatch: 1, farm: 0.3, market: 0.2, terraced: 0.2, classic: 0.1 },    // low, damp, half-abandoned
};
const rnd = (rng, a, b) => a + rng() * (b - a);
const pick = (rng, arr) => arr[Math.floor(rng() * arr.length) % arr.length];

export function styleOf(h, key, faction) {
  if (key === '0,-1') return 'classic';
  if (key === '-2,-1') return 'fishing';   // the second harbour, seen early: not like Tama
  const fw = FACTION_WEIGHTS[faction], list = fw ? STYLE_IDS.map((id) => [id, fw[id] || 0.1]) : WEIGHTS;
  const tot = list.reduce((a, w) => a + w[1], 0); let k = (((h >>> 0) * 2654435761 >>> 0) / 4294967296) * tot;   // mix the bits: a plain modulo of the hash clumps
  for (const [id, w] of list) { if ((k -= w) < 0) return id; }
  return 'classic';
}

// ---- trees and plants: trunk on A, leaves on B (bright), a bare claw version on D (the dark mood)
function tree(S, x, y, z, s, kind, col, rng) {
  const { A, B, D } = S;
  if (kind === 'cypress') {
    A.cyl(x, y - 0.1, z, 0.28 * s, 0.22 * s, 0.9 * s, 5, '#6b4a2e', TILE.bark, false);
    B.cyl(x, y + 0.7 * s, z, 0.95 * s, 0.05, 4.2 * s, 6, col || '#2f6a3a', TILE.leaf, false);
  } else if (kind === 'bamboo') {
    for (let i = 0; i < 4; i++) { const ox = Math.cos(i * 1.7) * 0.5 * s, oz = Math.sin(i * 1.7) * 0.5 * s; A.cyl(x + ox, y, z + oz, 0.17 * s, 0.14 * s, (3.2 + (i % 2)) * s, 5, '#9ab050', TILE.bark, false); B.blob(x + ox, y + (3.3 + (i % 2)) * s, z + oz, 0.55 * s, 0.4 * s, 0.55 * s, '#6aa84a', TILE.leaf, 0.2, i); }
  } else {   // a round crown: apple, blossom
    A.cyl(x, y - 0.1, z, 0.3 * s, 0.24 * s, 1.5 * s, 5, '#6b4a2e', TILE.bark, false);
    B.blob(x, y + 2.0 * s, z, 1.5 * s, 1.2 * s, 1.5 * s, col || '#4a9a40', TILE.leaf, 0.22, Math.floor(x * 7 + z));
    if (kind === 'apple') for (let i = 0; i < 4; i++) B.blob(x + Math.cos(i * 1.6) * 1.1 * s, y + 1.8 * s + (i % 2) * 0.6, z + Math.sin(i * 1.6) * 1.1 * s, 0.22, 0.22, 0.22, '#d8402e', TILE.white, 0.05, i);
  }
  for (let i = 0; i < 4; i++) { const a = i * 1.57 + rng() * 0.5; D.tri([x, y + 1.2 * s, z], [x + Math.cos(a) * 0.3, y + 2.3 * s, z + Math.sin(a) * 0.3], [x + Math.cos(a) * 1.3 * s, y + 2.6 * s, z + Math.sin(a) * 1.3 * s], '#6a6070', TILE.bone, [[0.5, 0], [0, 0.5], [0.5, 1]]); }
}
const bush = (S, x, y, z, col, s = 1) => S.B.blob(x, y + 0.35 * s, z, 0.8 * s, 0.6 * s, 0.8 * s, col, TILE.white, 0.25, Math.floor(x + z * 3));

// ---- buildings (local +z is the front; they stand on y)
function cube(S, x, y, z, ry, rng, wall, deck, floors = 1) {
  if (S.kit) return S.houseKind(S.A, S.B, x, y, z, ry, rng, 'cottage');   // in a harbour, its house family's (housefamilies.js)
  const A = S.A; A.push(x, y, z, ry);
  const w = rnd(rng, 3.0, 3.8), dep = rnd(rng, 3.0, 3.6), h = 2.4 * floors;
  A.box(0, 0, 0, w, h, dep, wall, TILE.wall, TILE.white);
  A.box(0, h, 0, w + 0.3, 0.3, dep + 0.3, deck, TILE.stone);                 // a flat roof slab
  A.box(-w * 0.28, 0, dep / 2 + 0.01, 0.95, 1.8, 0.1, '#3c78c8', TILE.planks);   // blue door
  for (let f = 0; f < floors; f++) for (const sx of [-0.9, 0.9]) A.box(w * 0.2 + sx * 0.45, 0.95 + f * 2.5, dep / 2 + 0.01, 0.55, 0.7, 0.08, '#3c78c8', TILE.planks);
  if (floors > 1) A.box(w / 2 + 0.5, 0, 0.2, 0.9, 1.4, 1.8, wall, TILE.stone);   // outside stair
  A.blob(w * 0.3, h + 0.5, -dep * 0.2, 0.55, 0.3, 0.5, '#d83a8a', TILE.white, 0.3, 2);   // bougainvillea on the roof
  A.pop();
}
function dome(S, x, y, z, ry) {
  if (S.kit) return S.houseKind(S.A, S.B, x, y, z, ry, S.rng, 'belltower');
  const A = S.A; A.push(x, y, z, ry);
  A.box(0, 0, 0, 3.8, 3.0, 3.8, '#f6f2ea', TILE.wall, TILE.white);
  A.cyl(0, 3.0, 0, 1.8, 1.7, 0.4, 8, '#f6f2ea', TILE.wall, false);
  A.blob(0, 3.4, 0, 1.8, 1.4, 1.8, '#3c78c8', TILE.roof, 0.08, 4);
  A.box(0, 4.7, 0, 0.3, 0.9, 0.3, '#f4e8c0', TILE.stone); A.box(0, 5.0, 0, 0.8, 0.28, 0.3, '#f4e8c0', TILE.stone);
  A.box(0, 0, 1.91, 1.0, 2.0, 0.1, '#5a3a20', TILE.planks);
  A.pop();
}
function longhouse(S, x, y, z, ry, rng) {
  if (S.kit) return S.houseKind(S.A, S.B, x, y, z, ry, rng, 'warehouse');   // the hall, in the family's long building
  const A = S.A; A.push(x, y, z, ry);
  A.box(0, 0, 0, 3.0, 1.7, 6.4, '#c89868', TILE.wall, TILE.white);
  A.gable(0, 1.7, 0, 3.8, 1.9, 7.0, '#c8a860', TILE.rope, '#c89868');
  A.box(0, 0, 3.21, 0.9, 1.4, 0.1, '#3a2a1c', TILE.planks);
  for (let i = 0; i < 3; i++) A.box(-1.65, 0, -2.2 + i * 2.2, 0.3, 2.2, 0.3, '#5a3e24', TILE.bark);
  A.pop();
}
function windmill(S, x, y, z, ry) {
  const A = S.A; A.push(x, y, z, ry);
  A.cyl(0, 0, 0, 2.2, 1.4, 5.4, 8, '#e8dcc0', TILE.wall, false);
  A.cyl(0, 5.4, 0, 1.7, 0, 1.8, 8, '#8a4a2e', TILE.roof, false);
  A.box(0, 0, 2.0, 0.9, 1.7, 0.1, '#5a3a20', TILE.planks);
  A.push(0, 4.6, 1.6, 0, 1, 1, 1, 0, 0.5);   // the sails, a cross turned a little
  A.box(0, 0, 0, 0.5, 0.5, 0.9, '#5a3a20', TILE.bark);
  for (const [w, h] of [[5.6, 0.5], [0.5, 5.6]]) { A.box(0, 0, 0.5, w, h, 0.2, '#6b4a2e', TILE.bark); }
  for (const [ox, oy] of [[1.9, 1.1], [-1.9, -1.1], [1.1, -1.9], [-1.1, 1.9]]) A.box(ox, oy, 0.62, 1.5, 1.2, 0.1, '#f2ead0', TILE.sail);
  A.pop(); A.pop();
}
function pagoda(S, x, y, z, ry) {
  const A = S.A; A.push(x, y, z, ry);
  for (let i = 0; i < 3; i++) {
    const s = 1 - i * 0.2, y0 = i * 2.5;
    A.box(0, y0, 0, 3.0 * s, 1.7, 3.0 * s, '#8a3a2a', TILE.wall, TILE.white);
    A.cyl(0, y0 + 1.7, 0, 3.4 * s, 0.1, 1.0, 4, '#3a3a4a', TILE.roof, false);
  }
  A.box(0, 7.4, 0, 0.3, 1.6, 0.3, '#c8a040', TILE.glow);
  A.box(0, 0, 1.51, 0.9, 1.5, 0.1, '#3a2a1c', TILE.planks);
  A.pop();
}
function torii(S, x, y, z, ry) {
  const A = S.A; A.push(x, y, z, ry);
  for (const sx of [-1.6, 1.6]) A.cyl(sx, 0, 0, 0.3, 0.26, 3.8, 6, '#c8382a', TILE.planks, false);
  A.box(0, 3.1, 0, 4.4, 0.4, 0.5, '#c8382a', TILE.planks); A.box(0, 3.9, 0, 5.2, 0.35, 0.6, '#2a2a30', TILE.planks);
  A.pop();
}
function stoneLantern(S, x, y, z) { const A = S.A; A.cyl(x, y, z, 0.3, 0.3, 0.7, 6, '#a8a49c', TILE.stone, true); A.box(x, y + 0.7, z, 0.6, 0.5, 0.6, '#ffffff', TILE.glow); A.box(x, y + 1.2, z, 0.9, 0.22, 0.9, '#8a867c', TILE.stone); }
function well(S, x, y, z) { const A = S.A; A.cyl(x, y, z, 0.9, 0.9, 0.8, 8, '#b8b2a6', TILE.stone, false); for (const sx of [-0.8, 0.8]) A.box(x + sx, y, z, 0.18, 2.0, 0.18, '#5a3e24', TILE.bark); A.gable(x, y + 2.0, z, 2.0, 0.6, 1.4, '#8a4a2e', TILE.roof, '#5a3e24', S.kit && S.kit.plainEnds ? TILE.planks : TILE.wall); }
function fountain(S, x, y, z) { const A = S.A; A.cyl(x, y, z, 2.0, 1.9, 0.6, 8, '#a8a49c', TILE.stone, true); A.cyl(x, y + 0.5, z, 1.7, 1.7, 0.2, 8, '#58a8d8', TILE.white, true); A.cyl(x, y, z, 0.4, 0.3, 1.8, 6, '#a8a49c', TILE.stone, true); A.box(x, y + 1.8, z, 0.5, 0.3, 0.5, '#ffffff', TILE.glow); }
function firePit(S, x, y, z) {
  const A = S.A; for (let i = 0; i < 8; i++) A.blob(x + Math.cos(i * 0.785) * 1.1, y + 0.2, z + Math.sin(i * 0.785) * 1.1, 0.4, 0.3, 0.4, '#8f8b84', TILE.stone, 0.25, i);
  A.box(x, y, z, 0.9, 0.5, 0.9, '#ffb050', TILE.glow); A.box(x - 0.5, y, z + 0.3, 1.2, 0.3, 0.3, '#5a3e24', TILE.bark); A.box(x + 0.2, y, z - 0.5, 0.3, 0.3, 1.2, '#5a3e24', TILE.bark);
}
function totem(S, x, y, z, s = 1) { const A = S.A, cols = ['#c8382a', '#e8c060', '#3c78c8', '#2f9a8a']; for (let i = 0; i < 4; i++) A.box(x, y + i * 0.9 * s, z, 0.9 * s, 0.9 * s, 0.9 * s, cols[i], TILE.bone); A.box(x, y + 3.6 * s, z, 1.7 * s, 0.3 * s, 0.4 * s, '#5a3e24', TILE.bark); }
function hayBale(S, x, y, z, ry) { const A = S.A; A.push(x, y, z, ry); A.box(0, 0, 0, 1.2, 0.9, 0.9, '#d8b848', TILE.rope); A.pop(); }
function field(S, x, y, z, ry, w, dep, col) { const A = S.A; A.push(x, y, z, ry); A.box(0, 0, 0, w, 0.12, dep, '#8a6a3a', TILE.white); for (let i = 0; i < Math.floor(w / 1.2); i++) A.box(-w / 2 + 0.7 + i * 1.2, 0.1, 0, 0.55, 0.28, dep - 0.4, col, TILE.leaf); A.pop(); }
function sheep(S, x, y, z, ry) { const A = S.A; A.push(x, y, z, ry); A.blob(0, 0.55, 0, 0.55, 0.42, 0.45, '#f2eee4', TILE.white, 0.25, 3); A.box(0.55, 0.55, 0, 0.3, 0.3, 0.28, '#3a3430', TILE.white); for (const sx of [-0.3, 0.3]) for (const sz of [-0.2, 0.2]) A.box(sx, 0, sz, 0.14, 0.4, 0.14, '#3a3430', TILE.white); A.pop(); }
function hullHall(S, x, y, z, ry) {   // an upturned ship, lived in
  const A = S.A; A.push(x, y, z, ry);
  A.blob(0, 1.1, 0, 2.4, 1.9, 5.6, '#6a4a30', TILE.planks, 0.12, 5);
  for (let i = -2; i <= 2; i++) A.box(0, 0.2, i * 1.8, 4.6, 0.3, 0.35, '#4a3220', TILE.bark);
  A.box(0, 0, 5.2, 1.2, 1.5, 0.12, '#2a1c12', TILE.planks);
  A.box(0, 2.5, -1.0, 0.3, 3.2, 0.3, '#4a3220', TILE.bark); A.box(0, 4.2, -1.0, 1.8, 0.8, 0.12, '#c8b890', TILE.sail);
  A.pop();
}
const ragPole = (S, x, y, z, col) => { S.B.box(x, y, z, 0.2, 4.2, 0.2, '#4a3a2a', TILE.bark); S.B.tri([x, y + 4.2, z], [x, y + 3.2, z], [x + 1.3, y + 3.7, z + 0.4], col, TILE.flag); };

// ---- the market street, filled (owner, 2026-11-28: the looks review found "a huge empty flat grey cobble plateau"): a row of stalls down
// each side of the street under striped awnings, stacks of goods between them, iron lamps, orange trees in tubs, a statue of some governor
// on the square, benches, a handcart, and two guns on the sea wall facing the pier. Placed only where the ground is free.
function awningStall(S, x, z, ry, k) {
  const A = S.A, y = y0(S, x, z), cols = [['#c8402e', '#f4efe2'], ['#3c78c8', '#f4efe2'], ['#2f8a5a', '#f2e6c8'], ['#e8a830', '#f4efe2']][k % 4];
  A.push(x, y, z, ry);
  for (const [sx, sz] of [[-1.1, -0.6], [1.1, -0.6], [-1.1, 0.6], [1.1, 0.6]]) A.box(sx, 0, sz, 0.1, 2.0, 0.1, '#5a3e24', TILE.bark);
  A.box(0, 0, 0.5, 2.3, 0.8, 0.55, '#8a6238', TILE.planks);   // the counter
  for (let i = 0; i < 6; i++) { A.push(-1.05 + i * 0.42, 2.0, 0, 0, 1, 1, 1, 0.22, 0); A.box(0, 0, 0, 0.42, 0.07, 1.6, cols[i % 2], TILE.flag); A.pop(); }   // striped awning
  const goods = [['#f0c030', '#e85a3a', '#5ec45a'], ['#8a5a30', '#c8a060', '#a07040'], ['#e8e0d0', '#c8d0e0', '#d0b0a0'], ['#f4a040', '#e8d040', '#9ac050']][(k + 1) % 4];
  for (let i = 0; i < 6; i++) A.blob(-0.85 + i * 0.34, 0.92, 0.45 + (i % 2) * 0.12, 0.15, 0.12, 0.15, goods[i % 3], TILE.white, 0.05, i);
  A.box(0.7, 0, -0.9, 0.6, 0.55, 0.6, '#a07040', TILE.planks); A.box(-0.6, 0, -0.95, 0.5, 0.5, 0.5, '#8a6238', TILE.planks);   // crates behind
  A.pop();
}
function fillMarket(S, ax, az, lx, lz, R) {
  const { d, rng, A } = S, at = (s, lat) => [ax * s + lx * lat, az * s + lz * lat];
  const ok = (x, z, r = 0.82) => Math.hypot(x, z) < S.shoreR(d, Math.atan2(z, x)) * r && S.terrainHeight(d, x, z) > d.H - 0.6;
  let k = 0;
  for (let s = -R * 0.5; s <= R * 0.42; s += 5.4) {   // stalls on the street's edge, between the house fronts
    if (Math.abs(s - R * 0.05) < 4.5) continue;
    for (const side of [-1, 1]) { const [x, z] = at(s + 2.7, side * 2.5); if (!ok(x, z)) continue; awningStall(S, x, z, Math.atan2(-lx * side, -lz * side), k++); }
  }
  const kinds = ['townhouse', 'cottage', 'planter', 'warehouse', 'colonial'];
  for (const lat of [11.5, 17.5]) for (let s = -R * 0.55; s <= R * 0.5; s += 5.6) for (const side of [-1, 1]) {   // back streets: more of the town behind the market houses, so the plateau is not bare
    const [x, z] = at(s, side * lat); if (!ok(x, z, 0.8)) continue;
    if (Math.hypot(x - ax * R * 0.05, z - az * R * 0.05) < 7) continue;
    if (rng() < 0.18) { awningStall(S, x, z, Math.atan2(-lx * side, -lz * side), k++); continue; }   // now and then a stall instead of a house
    S.houseKind(S.A, S.B, x, y0(S, x, z), z, Math.atan2(-lx * side, -lz * side), rng, kinds[Math.floor(rng() * kinds.length)]);
  }
  for (let s = -R * 0.5; s <= R * 0.42; s += 10.8) for (const side of [-1, 1]) {   // iron lamps along the street
    const [x, z] = at(s, side * 3.6); if (!ok(x, z)) continue; const y = y0(S, x, z);
    A.box(x, y, z, 0.16, 2.9, 0.16, '#2a2a30', TILE.bark); A.box(x, y + 2.8, z, 0.34, 0.36, 0.34, '#ffd890', TILE.glow); A.box(x, y + 3.16, z, 0.44, 0.08, 0.44, '#2a2a30', TILE.bark);
  }
  { const [cx, cz] = at(R * 0.05, 0);   // the square: a statue on a plinth, orange trees in tubs, benches
    const [px, pz] = at(R * 0.05 + 3.2, -3.0), py = y0(S, px, pz);
    A.box(px, py, pz, 1.3, 1.2, 1.3, '#d8d0c0', TILE.stone); A.box(px, py + 1.2, pz, 1.5, 0.15, 1.5, '#c8c0b0', TILE.stone);
    A.box(px, py + 1.35, pz, 0.45, 0.9, 0.3, '#6a8a7a', TILE.stone); A.box(px, py + 2.25, pz, 0.6, 0.55, 0.36, '#6a8a7a', TILE.stone); A.box(px, py + 2.8, pz, 0.24, 0.26, 0.24, '#6a8a7a', TILE.stone); A.box(px + 0.38, py + 2.4, pz, 0.12, 0.6, 0.12, '#6a8a7a', TILE.stone);   // a bronze governor, green with age
    for (let i = 0; i < 4; i++) { const a = i * Math.PI / 2 + 0.785, x = cx + Math.cos(a) * 4.6, z = cz + Math.sin(a) * 4.6; if (!ok(x, z)) continue; const y = y0(S, x, z);
      A.box(x, y, z, 0.8, 0.6, 0.8, '#8a5a34', TILE.planks); A.cyl(x, y + 0.6, z, 0.1, 0.08, 0.7, 4, '#5a3e24', TILE.bark, false);
      A.blob(x, y + 1.6, z, 0.7, 0.6, 0.7, '#3f8a38', TILE.leaf, 0.2, i); for (let j = 0; j < 3; j++) A.blob(x + Math.cos(j * 2) * 0.45, y + 1.5 + (j % 2) * 0.3, z + Math.sin(j * 2) * 0.45, 0.11, 0.11, 0.11, '#f09020', TILE.white, 0.05, j); }
    for (const side of [-1, 1]) { const [x, z] = at(R * 0.05 - 3.4, side * 3.3); if (!ok(x, z)) continue; const y = y0(S, x, z); A.push(x, y, z, Math.atan2(ax, az)); A.box(0, 0.4, 0, 1.6, 0.1, 0.45, '#8a6238', TILE.planks); for (const o of [-0.65, 0.65]) A.box(o, 0, 0, 0.12, 0.4, 0.4, '#3a3030', TILE.bark); A.pop(); }
  }
  for (let i = 0; i < 7; i++) {   // stacks of goods and a handcart in the open ground off the street
    const s = -R * 0.45 + rng() * R * 0.85, lat = (rng() < 0.5 ? -1 : 1) * (6.6 + rng() * 2.5), [x, z] = at(s, lat); if (!ok(x, z, 0.78)) continue; const y = y0(S, x, z);
    if (i === 3) { A.push(x, y, z, rng() * 6); A.box(0, 0.45, 0, 1.0, 0.4, 1.6, '#8a6238', TILE.planks); for (const sx of [-0.6, 0.6]) A.cyl(sx, 0.4, 0.2, 0.4, 0.4, 0.08, 8, '#4a3424', TILE.bark, true); A.box(0, 0.5, -1.1, 0.08, 0.08, 0.9, '#5a3e24', TILE.bark); A.pop(); continue; }
    S.crateBox(A, x, y, z, rng() * 3, 0.9); if (rng() < 0.6) S.crateBox(A, x + 0.1, y + 0.75, z, rng() * 3, 0.75); if (rng() < 0.6) S.barrel(A, x + 1.0, y, z + 0.3, 0.9);
  }
  if (d.region === 'crown') {   // two guns on the sea wall either side of the pier, facing out
    for (const side of [-1, 1]) { const th = S.dockTh + side * 0.35, r = S.shoreR(d, th) * 0.86, x = Math.cos(th) * r, z = Math.sin(th) * r; if (S.terrainHeight(d, x, z) < 0.5) continue; const y = y0(S, x, z);
      A.push(x, y, z, Math.PI / 2 - th); A.box(0, 0, 0, 1.4, 0.5, 1.8, '#9a9488', TILE.stone); A.box(0, 0.5, -0.1, 0.8, 0.35, 1.0, '#5a3e24', TILE.planks); A.push(0, 0.95, 0.2, 0, 1, 1, 1, Math.PI / 2 - 0.1, 0); A.cyl(0, 0, 0, 0.2, 0.15, 1.6, 8, '#2a2622', TILE.stone, true); A.pop(); A.pop(); }
  }
}

// ---- layout helpers
function Pn(S, th, rho) { const R = S.shoreR(S.d, th) * rho; return [Math.cos(th) * R, Math.sin(th) * R]; }
const faceIn = (x, z) => Math.atan2(-x, -z);
const outsideDock = (S, th, gap = 0.55) => Math.abs(S.angleDiff(th, S.dockTh)) >= gap;
/** n points with at least `gap` between them, in the ring t0..t1, never across the pier */
function scatter(S, n, t0, t1, gap, tries = 400) {
  const out = [];
  for (let i = 0; i < tries && out.length < n; i++) {
    const th = S.rng() * Math.PI * 2; if (!outsideDock(S, th)) continue;
    const [x, z] = Pn(S, th, t0 + S.rng() * (t1 - t0));
    if (out.some((o) => Math.hypot(o[0] - x, o[1] - z) < gap)) continue;
    out.push([x, z, th]);
  }
  return out;
}
const y0 = (S, x, z) => (x == null ? S.d.H - 0.1 : Math.min(S.d.H - 0.1, S.terrainHeight(S.d, x, z) - 0.1));
function tavernAt(S, x, z, ry) { S.houseKind(S.A, S.B, x, y0(S, x, z), z, ry, S.rng, 'tavern'); S.extra.tavern = { x, z, ry }; }
function palms(S, n, t0, t1, s0 = 0.9) { for (let i = 0; i < n; i++) { const p = S.spot(S.d, S.rng, t0, t1, 0.8); if (p) S.palm(S.A, S.B, S.D, p[0], p[1], p[2], S.rng, s0 + S.rng() * 0.5); } }
function ring(S, kinds, n, t0, t1, gap = 5.2, out = false) {
  const pts = scatter(S, n, t0, t1, gap);
  pts.forEach(([x, z], i) => { const ry = faceIn(x, z) + (out ? Math.PI : 0); if (i === 0) tavernAt(S, x, z, ry); else S.houseKind(S.A, S.B, x, y0(S, x, z), z, ry, S.rng, pick(S.rng, kinds)); });
  return pts;
}

export const STYLE_DEF = {
  millcay: { name: 'Windmill cay', shapes: ['flat'], ground: ['#ecd48f', '#e6cc86'], rMul: 1, lobeMul: 1, build: buildMillCay },   // one harbour only, laid by hand (millcay.js); never rolled
  crownhill: { name: 'Walled hill', shapes: ['flat'], ground: ['#c4bfb2', '#b4afa2'], rMul: 1, lobeMul: 1, build: buildCrownHill },
  lanterntown: { name: 'Light town', shapes: ['flat'], ground: ['#a8a296', '#969084'], rMul: 1, lobeMul: 1, build: buildLanternTown },
  oldcity: { name: 'Old city', shapes: ['flat'], ground: ['#98968e', '#86847e'], rMul: 1, lobeMul: 1, build: buildOldCity },
  rockcay: { name: 'Rock village', shapes: ['flat'], ground: ['#8c867c', '#7c766e'], rMul: 1, lobeMul: 1, build: buildRockCay },
  threecays: { name: 'Three cays', shapes: ['flat'], ground: ['#d8c28a', '#c8b27a'], rMul: 1, lobeMul: 1, build: buildThreeCays },
  bellisle: { name: 'Bell village', shapes: ['flat'], ground: ['#d8c28a', '#c8b27a'], rMul: 1, lobeMul: 1, build: buildBellIsle },
  tentcay: { name: 'Tent camp', shapes: ['flat'], ground: ['#e6cc90', '#d8be82'], rMul: 1, lobeMul: 1, build: buildTentCay },
  saltpans: { name: 'Salt terraces', shapes: ['flat'], ground: ['#ecd8d0', '#d8c0b8'], rMul: 1, lobeMul: 1, build: buildSaltPans },
  shipcove: { name: 'Wreck town', shapes: ['flat'], ground: ['#e6cc90', '#d8be82'], rMul: 1, lobeMul: 1, build: buildShipCove },
  basaltring: { name: 'Stone ring', shapes: ['flat'], ground: ['#6e6c78', '#585662'], rMul: 1, lobeMul: 1, build: buildBasaltRing },
  ohair: { name: 'Thatch cays', shapes: ['flat'], ground: ['#e8ce90', '#dcc082'], rMul: 1, lobeMul: 1, build: buildOhair },
  granderbay: { name: 'Fish town', shapes: ['flat'], ground: ['#e8cc90', '#d8bc82'], rMul: 1, lobeMul: 1, build: buildGranderBay },
  stickerbrush: { name: 'Tree village', shapes: ['flat'], ground: ['#dcc084', '#7ea846'], rMul: 1, lobeMul: 1, build: buildStickerbrush },
  monchtop: { name: 'Crag town', shapes: ['flat'], ground: ['#d8c090', '#989288'], rMul: 1, lobeMul: 1, build: buildMonchTop },
  classic: { name: 'Painted town', shapes: ['flat'], ground: null, rMul: 1, lobeMul: 1 },

  fishing: {
    name: 'Fishing village', shapes: ['dune', 'dune', 'bowl'], ground: ['#e2cc8c', '#d2b676'], rMul: 0.85, lobeMul: 1.8, paint: { walls: ['#9aa8a0', '#8a98a0', '#b8a890', '#a89878'], roofs: ['#5a6a70', '#6a5a4a', '#3c6a78'] },
    build(S) {
      const { A, rng, d } = S;
      ring(S, ['stilt', 'stilt', 'thatch', 'thatch', 'stilt'], 9, 0.5, 0.82, 5.6, true);
      for (let i = 0; i < 3; i++) { const th = S.dockTh + 1.2 + i * 1.7 + rng() * 0.3, R = S.shoreR(d, th); A.push(Math.cos(th) * R * 0.8, 0, Math.sin(th) * R * 0.8, Math.PI / 2 - th); A.box(0, 0.62, 5, 1.4, 0.2, 10, '#6b4a2e', TILE.planks); A.pop(); }   // little side jetties
      for (let i = 0; i < 6; i++) { const th = rng() * 6.28; if (!outsideDock(S, th, 0.4)) continue; const [x, z] = Pn(S, th, 0.7 + rng() * 0.2); S.fishRack(A, x, y0(S), z, rng() * 3); }
      for (let i = 0; i < 4; i++) { const th = rng() * 6.28; const [x, z] = Pn(S, th, 0.9); const h = S.terrainHeight(d, x, z); if (h > 0.1) S.beachedBoat(A, x, y0(S, x, z), z, th + 1.57); }
      for (let i = 0; i < 5; i++) { const [x, z] = Pn(S, rng() * 6.28, 0.35 + rng() * 0.3); A.box(x, y0(S), z, 0.3, 2.6, 0.3, '#5a3e24', TILE.bark); A.box(x + 1.4, y0(S), z, 0.3, 2.6, 0.3, '#5a3e24', TILE.bark); A.quad([x, y0(S) + 2.5, z], [x + 1.4, y0(S) + 2.5, z], [x + 1.4, y0(S) + 0.9, z], [x, y0(S) + 0.9, z], '#c8c0a0', TILE.rope); }   // nets hung out
      palms(S, 3, 0.55, 0.85);
    },
  },

  terraced: {
    name: 'White town', shapes: ['terraced', 'terraced', 'hill'], ground: ['#e8e0cc', '#d6ccb4'], rMul: 0.95, lobeMul: 0.8, paint: { walls: ['#f6f2ea', '#f2e0b0', '#f0b8a0', '#b8dcd0', '#f6f2ea'], roofs: ['#c8643a', '#b8503a', '#d27a3a'] },
    build(S) {
      const { rng, d } = S, h = y0(S);
      const pts = scatter(S, 13, 0.1, 0.72, 4.6);
      pts.forEach(([x, z], i) => {
        const ry = Math.round(faceIn(x, z) / (Math.PI / 2)) * (Math.PI / 2);
        const y = y0(S, x, z);
        if (i === 0) { S.houseKind(S.A, S.B, x, y, z, ry, rng, 'tavern'); S.extra.tavern = { x, z, ry }; }
        else if (i === 1) S.houseKind(S.A, S.B, x, y, z, ry, rng, 'church');
        else if (i === 2) dome(S, x, y, z, ry);
        else { const k = rng(); if (k < 0.3) cube(S, x, y, z, ry, rng, pick(rng, S.paint.walls), pick(rng, ['#f2ead8', '#d8c8a8']), 1); else S.houseKind(S.A, S.B, x, y, z, ry, rng, k < 0.55 ? 'colonial' : k < 0.8 ? 'planter' : 'thatch'); }
      });
      palms(S, 8, 0.2, 0.85, 0.9);
      for (let i = 0; i < 8; i++) { const p = S.spot(d, rng, 0.15, 0.8, 0.8); if (p) bush(S, p[0], p[1], p[2], i % 2 ? '#d83a8a' : '#e8509a', 0.8); }
      well(S, 0, h, 0);
    },
  },

  thatch: {
    name: 'Hut village', shapes: ['dune', 'hill', 'bowl'], ground: ['#c9a46a', '#b08a52'], rMul: 1, lobeMul: 1.1, paint: { walls: ['#d8b888', '#c89868', '#e0c898'], roofs: ['#c8a860', '#b89850'] },
    build(S) {
      const { rng, d } = S, h = y0(S);
      firePit(S, 0, h, 0); totem(S, 2.6, h, -1.6); totem(S, -2.4, h, 1.8, 0.8);
      const pts = scatter(S, 9, 0.42, 0.7, 5.2);
      pts.forEach(([x, z], i) => { const ry = faceIn(x, z); if (i === 0) tavernAt(S, x, z, ry); else if (i === 1) longhouse(S, x, y0(S, x, z), z, ry, rng); else S.houseKind(S.A, S.B, x, y0(S, x, z), z, ry, rng, 'round'); });
      for (let i = 0; i < 3; i++) { const th = rng() * 6.28; if (!outsideDock(S, th, 0.5)) continue; const [x, z] = Pn(S, th, 0.78); S.fishRack(S.A, x, y0(S, x, z), z, rng() * 3); }
      for (let i = 0; i < 5; i++) { const [x, z] = Pn(S, rng() * 6.28, 0.2 + rng() * 0.25); S.A.blob(x, h + 0.25, z, 0.45, 0.3, 0.45, '#b8955a', TILE.rope, 0.2, i); }   // baskets
      palms(S, 9, 0.3, 0.88, 1.0);
    },
  },

  market: {
    name: 'Market town', shapes: ['hill', 'dune', 'terraced'], ground: ['#a8a49c', '#8f8b84'], rMul: 1.12, lobeMul: 0.7, paint: { walls: ['#f0b3a0', '#f4dfb0', '#a9d6ee', '#e8c0e0'], roofs: ['#d2483c', '#8a3a2a', '#3c78c8'] },
    build(S) {
      const { rng, d, dockTh } = S, h = y0(S), ax = Math.cos(dockTh), az = Math.sin(dockTh), lx = -az, lz = ax;   // the street runs from the pier to the far side
      const R = S.shoreR(d, dockTh);
      let first = true;
      for (let s = -R * 0.55; s <= R * 0.48; s += 5.4) {
        if (Math.abs(s - R * 0.05) < 4.5) continue;   // the square
        for (const side of [-1, 1]) {
          const lat = side * 5.3, x = ax * s + lx * lat, z = az * s + lz * lat;
          if (Math.hypot(x, z) > S.shoreR(d, Math.atan2(z, x)) * 0.82) continue;
          const ry = Math.atan2(-lx * side, -lz * side);   // front to the street
          if (first) { tavernAt(S, x, z, ry); first = false; continue; }
          const k = rng(); S.houseKind(S.A, S.B, x, y0(S, x, z), z, ry, rng, k < 0.4 ? 'planter' : k < 0.55 ? 'townhouse' : k < 0.75 ? 'warehouse' : 'colonial');
        }
      }
      { const bx = ax * -R * 0.62, bz = az * -R * 0.62; S.houseKind(S.A, S.B, bx, y0(S, bx, bz), bz, Math.atan2(-ax, -az), rng, 'belltower'); }
      fountain(S, ax * R * 0.05, h, az * R * 0.05);
      fillMarket(S, ax, az, lx, lz, R);   // (owner, 2026-11-28: "fill the Crown marketplace") stalls, goods, lamps, trees in tubs, a statue, guns
      for (let i = -2; i <= 2; i++) if (i) { const x = ax * (R * 0.05 + i * 2.8) + lx * 0, z = az * (R * 0.05 + i * 2.8); S.B.box(x + lx * 3.2, h, z + lz * 3.2, 0.2, 4.6, 0.2, '#6b4a2e', TILE.bark); S.B.tri([x + lx * 3.2, h + 4.6, z + lz * 3.2], [x + lx * 3.2, h + 3.7, z + lz * 3.2], [x + lx * 3.2 + ax * 1.3, h + 4.1, z + lz * 3.2 + az * 1.3], pick(rng, ['#d24a3e', '#e8c060', '#3c78c8']), TILE.flag); }
      palms(S, 2, 0.8, 0.9);
    },
  },

  farm: {
    name: 'Farm village', shapes: ['hill', 'dune', 'terraced'], ground: ['#62b64f', '#8ac455'], rMul: 1.15, lobeMul: 1.2, paint: { walls: ['#e8d4a8', '#d8b888', '#c8a070', '#f0e0b8'], roofs: ['#c8a860', '#b89850', '#8a5a3a'] },
    build(S) {
      const { rng, d } = S, h = y0(S);
      const [wx, wz] = Pn(S, S.dockTh + Math.PI * 0.8, 0.5); windmill(S, wx, y0(S, wx, wz), wz, faceIn(wx, wz));
      const pts = scatter(S, 6, 0.3, 0.55, 6);
      pts.filter(([x, z]) => Math.hypot(x - wx, z - wz) > 6).forEach(([x, z], i) => { const ry = faceIn(x, z); if (i === 0) tavernAt(S, x, z, ry); else S.houseKind(S.A, S.B, x, y0(S, x, z), z, ry, rng, pick(rng, ['thatch', 'thatch', 'colonial', 'warehouse'])); });
      if (!S.extra.tavern) { const [x, z] = Pn(S, S.dockTh + 1.4, 0.42); tavernAt(S, x, z, faceIn(x, z)); }
      for (let i = 0; i < 4; i++) { const th = S.dockTh + 0.9 + i * 1.3, [x, z] = Pn(S, th, 0.7); if (!outsideDock(S, th, 0.5) || Math.hypot(x - wx, z - wz) < 7) continue; field(S, x, y0(S, x, z), z, faceIn(x, z), 6.4, 4.2, pick(rng, ['#8ac455', '#d8b848', '#6aa84a', '#c8782a'])); }
      for (let i = 0; i < 6; i++) { const [x, z] = Pn(S, rng() * 6.28, 0.2 + rng() * 0.5); hayBale(S, x, y0(S, x, z), z, rng() * 3); }
      for (let i = 0; i < 6; i++) { const p = S.spot(d, rng, 0.2, 0.85, 0.8); if (p) tree(S, p[0], p[1], p[2], 0.9 + rng() * 0.3, 'apple', '#4a9a40', rng); }
      for (let i = 0; i < 5; i++) { const [x, z] = Pn(S, S.dockTh - 1.0 + rng() * 0.5, 0.55 + rng() * 0.2); sheep(S, x, y0(S, x, z), z, rng() * 6.28); }
      { const th = S.dockTh - 1.7, [x, z] = Pn(S, th, 0.7); S.fence(S.A, x, y0(S, x, z), z, th + 1.57, 6); }
    },
  },

  shrine: {
    name: 'Shrine village', shapes: ['hill', 'terraced', 'cliff'], ground: ['#7aa860', '#a8a48c'], rMul: 1, lobeMul: 0.9, paint: { walls: ['#b89868', '#a88858', '#c8a878'], roofs: ['#3a3a4a', '#4a4a5a', '#2a2a38'] },
    build(S) {
      const { rng, d, dockTh } = S, h = y0(S), ax = Math.cos(dockTh), az = Math.sin(dockTh), R = S.shoreR(d, dockTh);
      torii(S, ax * R * 0.5, h, az * R * 0.5, Math.PI / 2 - dockTh + Math.PI);
      for (let i = 0; i < 4; i++) { const t = R * (0.12 + i * 0.1); stoneLantern(S, ax * t - az * 1.9, h, az * t + ax * 1.9); stoneLantern(S, ax * t + az * 1.9, h, az * t - ax * 1.9); }
      { const [x, z] = Pn(S, dockTh + Math.PI, 0.32); pagoda(S, x, y0(S, x, z), z, faceIn(x, z)); }
      const pts = scatter(S, 7, 0.4, 0.72, 5.4).filter(([x, z]) => Math.abs(S.angleDiff(Math.atan2(z, x), dockTh)) > 0.45);
      pts.forEach(([x, z], i) => { const ry = faceIn(x, z); if (i === 0) tavernAt(S, x, z, ry); else S.houseKind(S.A, S.B, x, y0(S, x, z), z, ry, rng, pick(rng, ['cottage', 'cottage', 'townhouse', 'thatch'])); });
      for (let i = 0; i < 6; i++) { const p = S.spot(d, rng, 0.2, 0.85, 0.8); if (p) tree(S, p[0], p[1], p[2], 0.9 + rng() * 0.4, 'round', pick(rng, ['#f0a0c0', '#f4b8d0', '#e888b0']), rng); }
      for (let i = 0; i < 4; i++) { const p = S.spot(d, rng, 0.25, 0.9, 0.8); if (p) tree(S, p[0], p[1], p[2], 0.9, 'bamboo', null, rng); }
    },
  },

  wreckers: {
    name: 'Wreckers\' cove', shapes: ['bowl', 'cliff', 'dune'], ground: ['#8a7a58', '#6a5a3a'], rMul: 0.95, lobeMul: 1.5, paint: { walls: ['#7a6a58', '#6a5a4a', '#8a7860', '#5a5a58'], roofs: ['#8a4a3a', '#c8b890', '#5a6a6a', '#7a5a3a'] },
    build(S) {
      const { rng, d, dockTh } = S, h = y0(S);
      { const [x, z] = Pn(S, dockTh + Math.PI * 0.9, 0.42); hullHall(S, x, y0(S, x, z), z, faceIn(x, z)); }
      const pts = scatter(S, 10, 0.25, 0.75, 4.2);
      pts.forEach(([x, z, th], i) => { const ry = faceIn(x, z) + (rng() - 0.5) * 0.9; if (i === 0) tavernAt(S, x, z, ry); else S.houseKind(S.A, S.B, x, y0(S, x, z), z, ry, rng, pick(rng, ['thatch', 'cottage', 'stilt', 'warehouse'])); });
      for (let i = 0; i < 9; i++) { const [x, z] = Pn(S, rng() * 6.28, 0.2 + rng() * 0.65); ragPole(S, x, y0(S, x, z), z, pick(rng, ['#8a2a2a', '#c8b890', '#3a3a48', '#6a4a7a'])); }
      for (let i = 0; i < 6; i++) { const [x, z] = Pn(S, rng() * 6.28, 0.3 + rng() * 0.5); if (i % 2) S.barrel(S.A, x, y0(S, x, z), z, 1); else S.crateBox(S.A, x, y0(S, x, z), z, rng() * 3); S.ropeCoil(S.A, x + 1, h, z + 0.6, 1); }
      for (let i = 0; i < 4; i++) { const th = rng() * 6.28; if (!outsideDock(S, th, 0.4)) continue; const [x, z] = Pn(S, th, 0.92), hh = S.terrainHeight(d, x, z); if (hh > 0.1) S.beachedBoat(S.A, x, hh, z, th + 1.57); }
      for (let i = 0; i < 3; i++) { const p = S.spot(d, rng, 0.3, 0.9, 0.6); if (p) S.A.blob(p[0], p[1] + 0.3, p[2], 1.2, 0.6, 0.8, '#6a5a4a', TILE.planks, 0.3, i); }   // wreck timbers
    },
  },
};

// ---- shaped islands: steps up the ramp from the pier, and houses on the slope (several levels)
const STONE_STYLES = ['terraced', 'market', 'shrine'];
export function stairs(S) {
  const { A, d, dockTh } = S, R = S.shoreR(d, dockTh), ax = Math.cos(dockTh), az = Math.sin(dockTh), stone = STONE_STYLES.includes(d.style);
  const col = stone ? '#a8a49c' : '#8a6238', tile = stone ? TILE.stone : TILE.planks, dstep = 1.5;
  const H = (t) => S.terrainHeight(d, ax * R * t, az * R * t);
  let n = 0;
  for (let t = 0.3; t < 0.98; t += dstep / R) {
    const hA = H(t), hB = H(t + dstep / R), top = Math.max(hA, hB);
    if (hA - hB < 0.12 || top < 0.9) continue;   // only where the ground really falls
    const x = ax * R * (t + dstep / (2 * R)), z = az * R * (t + dstep / (2 * R));
    A.push(x, 0, z, Math.PI / 2 - dockTh);
    A.box(0, top - 1.4, 0, 3.4, 1.4, dstep + 0.1, col, tile, tile);
    for (const sx of [-1.9, 1.9]) A.box(sx, top - 1.4, 0, 0.4, 1.9, dstep + 0.1, stone ? '#8a867c' : '#5a3e24', stone ? TILE.stone : TILE.bark);   // low cheek walls
    if (n % 4 === 2 || (n % 4 === 0 && (Math.sin(n * 12.9898 + d.seed) * 43758.5453 % 1 + 1) % 1 < 0.35)) for (const sx of (n % 3 ? [-1.9, 1.9] : [n % 2 ? 1.9 : -1.9])) { /* not a perfect row (the looks review: "evenly spaced, mechanical") */ A.box(sx, top + 0.4, 0, 0.18, 1.5, 0.18, '#3a3036', TILE.bark); A.box(sx, top + 1.9, 0, 0.34, 0.38, 0.34, '#ffffff', TILE.glow); }   // lanterns on the way up
    A.pop(); n++;
  }
}
export function slopeHouses(S, n) {
  const { d, rng } = S, sh = d.sh, kinds = ['colonial', 'colonial', 'planter', 'thatch', 'thatch'];
  const pts = [];
  for (let i = 0; i < 160 && pts.length < n; i++) {
    const th = rng() * Math.PI * 2; if (Math.abs(S.angleDiff(th, S.dockTh)) < 0.8) continue;
    const t = sh.te + (0.08 + rng() * 0.6) * sh.w, R = S.shoreR(d, th) * t, x = Math.cos(th) * R, z = Math.sin(th) * R, y = S.terrainHeight(d, x, z);
    if (y < 1.2 || pts.some((o) => Math.hypot(o[0] - x, o[1] - z) < 5.4)) continue;
    pts.push([x, z, y, th]);
  }
  for (const [x, z, y, th] of pts) {
    const ry = Math.atan2(Math.cos(th), Math.sin(th)) ;   // front to the sea
    S.A.push(x, y - 0.1, z, ry); S.A.box(0, -2.2, 0, 4.6, 2.3, 4.2, '#9a968c', TILE.stone, TILE.stone); S.A.pop();   // a stone footing that hides the slope
    S.houseKind(S.A, S.B, x, y - 0.1, z, ry, rng, pick(rng, kinds));
  }
}

// ---- the landmarks of a colonial port: the faction's flag, a stone fort on the shore, and washing lines between the houses
/** a tall pole with a big flag in the sector's colours and a pale cross (the faction flag of the old pirate games) */
export function flagCloth(A, x, y, z, ry, col, s = 1) {
  A.push(x, y, z, ry, s);
  A.box(0, 0, 0, 0.24, 5.2, 0.24, '#6b4a2e', TILE.bark);
  for (let i = 0; i < 4; i++) {   // the cloth in four bending strips, so it reads as blown by the wind
    const bx = 0.12 + i * 0.7, bz = Math.sin(i * 1.1) * 0.25, h = 2.0 - i * 0.12;
    A.box(bx + 0.35, 3.1 - i * 0.04, bz, 0.7, h, 0.1, col, TILE.white);
  }
  A.box(1.5, 3.95, 0.04, 2.6, 0.32, 0.14, '#f4f0e4', TILE.white); A.box(1.0, 3.2, 0.05, 0.34, 1.7, 0.14, '#f4f0e4', TILE.white);   // the cross
  A.box(0, 5.2, 0, 0.5, 0.4, 0.5, '#c8a040', TILE.glow);
  A.pop();
}
/** broken colonial walls on the shore: sun-bleached coral stone, crumbled tops, rubble, moss, an old arch stump and a rusted cannon lying in the sand.
 *  Low and weathered, nothing medieval: what is left of a Spanish landing. Faces +z (the sea). */
export function ruins(S, th) {
  const { A, B, d, rng } = S, R = S.shoreR(d, th) * 0.88, x = Math.cos(th) * R, z = Math.sin(th) * R, g = Math.max(0.5, S.terrainHeight(d, x, z)), ry = Math.atan2(x, z);
  const col = () => pick(rng, ['#d8c8a8', '#cdbd9c', '#e0d2b4', '#c8b894']);
  A.push(x, g - 0.1, z, ry);
  A.box(0, -2.0, 0, 10.5, 2.1, 6.6, '#b8aa8a', TILE.stone, TILE.stone);                      // a footing that hides the slope
  const wall = (cx, cz, len, rot, h) => {
    A.push(cx, 0, cz, rot);
    A.box(0, 0, 0, len, h, 0.9, col(), TILE.stone, TILE.stone);
    if (h > 1.4) A.box(-len * 0.18, h, 0, len * 0.5, 0.5 + rng() * 0.5, 0.9, col(), TILE.stone);                         // a ragged top course, never a level battlement
    A.blob(len * 0.46, 0.35, 0.6, 0.8, 0.45, 0.7, col(), TILE.stone, 0.4, Math.floor(cx * 7 + cz));                       // fallen stones at the broken end
    A.blob(-len * 0.1, h + 0.25, 0.1, len * 0.22, 0.2, 0.45, '#4f8a3a', TILE.white, 0.4, 5);                              // moss and creeper
    A.pop();
  };
  wall(-1.2, -2.2, 6.4, 0, 1.9 + rng() * 0.6);
  wall(-4.4, 0.2, 4.6, Math.PI / 2, 1.2 + rng() * 0.6);
  wall(2.8, 0.9, 2.6, 0.12, 0.8 + rng() * 0.4);                                                // a stub
  if (rng() < 0.7) {   // the stump of an arched doorway
    A.box(3.2, 0, -2.0, 0.9, 2.6, 0.9, col(), TILE.stone, TILE.stone); A.box(4.9, 0, -2.0, 0.9, 1.5, 0.9, col(), TILE.stone, TILE.stone);
    A.box(3.7, 2.6, -2.0, 1.4, 0.55, 0.9, col(), TILE.stone);
  }
  A.box(-0.4, 0.1, 1.9, 1.7, 0.5, 0.55, '#4a3a34', TILE.stone); A.cyl(0.9, 0.25, 1.95, 0.3, 0.26, 0.5, 6, '#3a3a40', TILE.stone, true);   // a rusted cannon in the sand
  B.blob(-3.2, 0.5, 2.4, 0.9, 0.7, 0.9, '#3f8a38', TILE.white, 0.3, 6); B.blob(4.2, 0.5, 1.2, 0.8, 0.6, 0.8, '#4f9a3a', TILE.white, 0.3, 7);   // scrub grown through it
  A.pop();
}
/** the faction's flag on a tall pole beside the landing */
export function landingFlag(S) {
  const { A, d, dockTh } = S, R = S.shoreR(d, dockTh), th = dockTh + 0.16, r = R * 0.9, x = Math.cos(th) * r, z = Math.sin(th) * r, g = Math.max(0.5, S.terrainHeight(d, x, z));
  flagCloth(A, x, g - 0.1, z, dockTh + 0.3, S.flag || '#c83a2a', 0.9);
}
/** washing between two poles: a row of cloths in bright colours, on a stretch of ground beside a house */
export function laundry(S, x, z, ry) {
  const { A, rng } = S, len = 4.4, y = Math.min(S.d.H - 0.1, S.terrainHeight(S.d, x, z) - 0.05);
  A.push(x, y, z, ry);
  for (const sx of [-1, 1]) A.box(sx * len / 2, 0, 0, 0.22, 2.7, 0.22, '#5a3e24', TILE.bark);
  for (let i = 0; i < 4; i++) A.box(-len / 2 + 0.9 + i * (len - 1.8) / 3, 1.0 + (i % 2) * 0.15, 0, 0.75, 1.1 - (i % 2) * 0.2, 0.1, pick(rng, ['#f4f0e4', '#d83a3a', '#3c78c8', '#e8c060', '#f0a0c0', '#5ec45a']), TILE.white);
  A.box(0, 2.55, 0, len, 0.16, 0.16, '#8a6a4a', TILE.rope);
  A.pop();
}
