// Drifting flotsam and bottles (2026-12-04, world life idea 7). Planks, barrels and corked bottles ride the sea's currents and come
// ashore on beaches; a bottle that is thrown lands on a definite beach some days later.
//   A pure field: where a thing is at game day D is COMPUTED from the seed (nothing is stored but what the player took). Every 220-unit
//   cell of sea lets go of one thing on about one day in eight (`P_RELEASE`); each is carried by `flowAt` (a slow wandering current, the
//   named lanes at a tenth of their strength, a pull toward land within 130 units so most things end ashore) in steps of a quarter day,
//   and either comes ashore (and lies on the beach for `BEACH_DAYS`) or is lost after `FLOAT_DAYS`.
//   Drawn: only what is within DRAW of the ship, instanced, at most 120 in all. Picked up by sailing close (6 floating, 16 ashore),
//   no key and no marker; the line is a toast, as for every other find. Nothing is solid.
//   Beach finds: `driftFind(d)` (finds.js) gives a dug chest on an island whatever lies on that island's beach today.
//   A thrown bottle: `throwBottle(x, z, text)` (nothing in the game calls it yet: no wordless way to throw has been chosen).
// State (old saves load as they are): state.story.drift = { got: [ids taken, newest last], thrown: [{ id, x, z, day, text }] }
import * as THREE from 'three';
import { Builder } from '../builder.js';
import { TILE } from '../textures.js';
import { psxMaterial } from '../psx.js';
import { waveHeight } from '../ocean.js';
import { hash2, mulberry32 } from '../util.js';
import { state } from '../core/state.js';
import { SEA_THINGS } from '../seathings.js';
import { rt, G } from '../core/runtime.js';
import { chip, coins, written } from '../ui/tell.js';
import { shoreR, terrainHeight } from '../world.js';
import { currentAt, slackAt } from '../seaplay.js';
import { bottleNote, barrelLoot } from '../lore.js';
import { stageOf, dreadAtDistance } from '../palette.js';

export const M = 220, STEP = 0.25, FLOAT_DAYS = 6, BEACH_DAYS = 3, THROWN_DAYS = 18, P_RELEASE = 0.12, DAY_S = 690;
const DRAW = 230, PICK_SEA = 6, PICK_BEACH = 16, CAP = 40, MAX_LIVE = 300, GOT_MAX = 300;
const FULL = () => typeof window === 'undefined' || window.__BUILD !== 'demo';
const KINDS = ['bottle', 'plank', 'barrel'];
const store = () => { const s = state.story; if (!s.drift) s.drift = { got: [], thrown: [] }; if (!s.drift.thrown) s.drift.thrown = []; return s.drift; };

// ---------------------------------------------------------------- the field
let W = null, SEED = 1, PH = [0, 0, 0, 0];
function bind(world) { if (W === world) return; W = world; SEED = world.seed || 1; PH = [0, 1, 2, 3].map((i) => (hash2(SEED, i, 4242) % 6283) / 1000); }
/** the drift of the water at a point and day, in units per second */
export function flowAt(x, z, day, out) {
  const a = 1.9 * Math.sin(x * 0.0021 + PH[0]) + 1.5 * Math.cos(z * 0.0017 + PH[1]) + 1.2 * Math.sin((x + z) * 0.0013 + PH[2] + day * 0.35);
  const sp = 0.13 + 0.05 * Math.sin(x * 0.004 + z * 0.003 + PH[3]);
  const c = currentAt(x, z), s = slackAt(x, z);
  out.x = Math.cos(a) * sp + c.x * 0.1 + s.x * 0.1; out.z = Math.sin(a) * sp + c.z * 0.1 + s.z * 0.1;
  return out;
}
const _f = { x: 0, z: 0 };
function nearIslands(x, z, list) {
  list.length = 0; const cx = Math.round(x / 110), cz = Math.round(z / 110);
  for (let dz = -2; dz <= 2; dz++) for (let dx = -2; dx <= 2; dx++) { const d = W.desc(cx + dx, cz + dz); if (d) list.push(d); }
  return list;
}
const _isl = [];
/** carry a thing from (x0, z0) released at day t0: { x0, z0, t0, pts (a pair per step), n (steps floating), beach: {x, z, id, y} | null } */
function carry(x0, z0, t0, days) {
  const steps = Math.round(days / STEP), pts = new Float32Array(steps * 2 + 2);
  let x = x0, z = z0, beach = null, n = 0, cell = '';
  pts[0] = x; pts[1] = z;
  for (let i = 1; i <= steps && !beach; i++) {
    const day = t0 + i * STEP;
    for (let s = 0; s < 4 && !beach; s++) {
      const ck = Math.round(x / 110) + ',' + Math.round(z / 110); if (ck !== cell) { cell = ck; nearIslands(x, z, _isl); }
      flowAt(x, z, day, _f); let vx = _f.x, vz = _f.z;
      for (const d of _isl) {   // the pull toward land inside 130 units of a shore; ashore when the shore is reached
        const dx = d.x - x, dz = d.z - z, rho = Math.hypot(dx, dz), th = Math.atan2(-dz, -dx), sr = shoreR(d, th), edge = rho - sr;
        if (edge < 130) { const k = 0.07 * (1 - Math.max(0, edge) / 130); vx += (dx / rho) * k; vz += (dz / rho) * k; }
        if (edge < 1.5) { const r2 = sr * 0.97, bx = d.x + Math.cos(th) * r2, bz = d.z + Math.sin(th) * r2; beach = { x: bx, z: bz, id: d.id, y: Math.max(0.12, terrainHeight(d, bx - d.x, bz - d.z) + 0.06) }; x = bx; z = bz; break; }
      }
      if (!beach) { x += vx * STEP * DAY_S / 4; z += vz * STEP * DAY_S / 4; }
    }
    pts[i * 2] = x; pts[i * 2 + 1] = z; n = i;
  }
  return { x0, z0, t0, pts, n, steps, beach, days };
}
/** a path's place at day D, or null (not released yet, lost, or the beach is cleared). `end`: how long it lies ashore (days). */
function placeAt(P, D, end, out) {
  const u = (D - P.t0) / STEP; if (u < 0) return null;
  if (P.beach) {
    if (u >= P.n) { if (D - (P.t0 + P.n * STEP) > end) return null; out.x = P.beach.x; out.z = P.beach.z; out.ashore = true; out.y = P.beach.y; return out; }
  } else if (u > P.n) return null;
  const i = Math.min(P.n - 1, Math.floor(u)), f = u - i, j = i * 2;
  if (P.n < 1) { out.x = P.x0; out.z = P.z0; } else { out.x = P.pts[j] + (P.pts[j + 2] - P.pts[j]) * f; out.z = P.pts[j + 1] + (P.pts[j + 3] - P.pts[j + 1]) * f; }
  out.ashore = false; out.y = 0; return out;
}

const cache = new Map();
let budget = 0;
/** the path of what mx, mz let go on day rd, or null (nothing that day, or no open water for it) */
function pathOf(mx, mz, rd) {
  const key = (mx + 512) * 1048576 + (mz + 512) * 1024 + (((rd % 1024) + 1024) % 1024);
  if (cache.has(key)) return cache.get(key);
  const h = hash2(mx * 31 + rd, mz, SEED + 9901), r = mulberry32(h);
  let P = null;
  if (r() < P_RELEASE) {
    if (budget <= 0) return undefined;   // later (only what is let go costs anything)
    budget--;
    const x = mx * M + (r() - 0.5) * M * 0.9, z = mz * M + (r() - 0.5) * M * 0.9, t0 = rd + r() * 0.99;
    const kr = r(), kind = kr < 0.3 ? 'bottle' : kr < 0.75 ? 'plank' : 'barrel';
    let open = true; const cx = Math.round(x / 110), cz = Math.round(z / 110);
    for (let dz = -1; dz <= 1 && open; dz++) for (let dx = -1; dx <= 1; dx++) { const d = W.desc(cx + dx, cz + dz); if (d && Math.hypot(d.x - x, d.z - z) < d.r * 1.6 + 30) { open = false; break; } }
    if (open) { P = carry(x, z, t0, FLOAT_DAYS); P.kind = kind; P.id = `d:${mx},${mz},${rd}`; P.end = BEACH_DAYS; }
  }
  cache.set(key, P);
  if (cache.size > 2400) for (const k of cache.keys()) { cache.delete(k); if (cache.size < 1800) break; }
  return P;
}
const thrownPaths = new Map();
function thrownPath(t) {
  let P = thrownPaths.get(t.id);
  if (!P) { P = carry(t.x, t.z, t.day, THROWN_DAYS); P.kind = 'bottle'; P.id = t.id; P.end = 1e9; P.text = t.text; P.thrown = true; thrownPaths.set(t.id, P); }
  return P;
}

const _p = { x: 0, z: 0, y: 0, ashore: false };
/** everything within `range` of (x, z) at day D that is afloat or ashore and not yet taken: [{ P, x, z, y, ashore }]. `fill`: how many new paths to work out now. */
export function driftNear(world, x, z, range, D, fill = 14, out = []) {
  bind(world); out.length = 0; budget = fill;
  const got = new Set(store().got), reach = range + FLOAT_DAYS * 4 * 30, n = Math.ceil(reach / M), c0x = Math.round(x / M), c0z = Math.round(z / M);
  const r0 = Math.floor(D - FLOAT_DAYS - BEACH_DAYS), r1 = Math.floor(D);
  for (const t of store().thrown) { const P = thrownPath(t); if (!got.has(P.id) && placeAt(P, D, P.end, _p) && Math.hypot(_p.x - x, _p.z - z) < range) out.push({ P, x: _p.x, z: _p.z, y: _p.y, ashore: _p.ashore }); }
  for (let rd = r0; rd <= r1 && out.length < MAX_LIVE; rd++) for (let mz = c0z - n; mz <= c0z + n; mz++) for (let mx = c0x - n; mx <= c0x + n; mx++) {
    const P = pathOf(mx, mz, rd); if (!P) continue;
    if (got.has(P.id) || !placeAt(P, D, P.end, _p)) continue;
    if (Math.hypot(_p.x - x, _p.z - z) < range) out.push({ P, x: _p.x, z: _p.z, y: _p.y, ashore: _p.ashore });
  }
  return out;
}

// ---------------------------------------------------------------- what a thing is worth when it is taken
const take = (P) => { const s = store(); s.got.push(P.id); if (s.got.length > GOT_MAX) s.got.splice(0, s.got.length - GOT_MAX); };
/** the find for a path: { name, say, icon, apply() -> line } (the same shape as finds.js) */
function findOf(P, x, z) {
  const r = mulberry32(hash2(P.x0 | 0, P.z0 | 0, SEED + 3)), dread = dreadAtDistance(Math.hypot(P.x0, P.z0));
  if (P.kind === 'bottle') {
    const text = P.text || bottleNote(r, stageOf(dread)), dark = stageOf(dread) >= 2;
    return { name: 'A bottle, corked', say: 'It came a long way, by the look of it.', icon: 'page', dark, apply: () => { state.notes.push({ text, dark }); return `Message in a bottle: "${text}"`; } };
  }
  if (P.kind === 'plank') return { name: 'A seasoned plank', say: 'Sea-bleached, and sound.', icon: 'plank', apply: () => { state.hp = Math.min(100, state.hp + 8); return 'A sound plank, still pale. The crew fits it.'; } };
  const loot = barrelLoot(r, dread);
  return { name: `A ${loot.name}`, say: 'Rolled in on the surf.', icon: 'goods', dark: loot.dark, apply: () => { state.gold += loot.value; return `Salvaged a ${loot.name} (+${loot.value} gold)`; } };
}
/** the things lying on island d's beach now, as finds for a dug chest (finds.js), or null. Taking one marks it taken. */
export function driftFind(world, d) {
  world = world || W; if (!FULL() || !SEA_THINGS.flotsam || !d || !world) return null;
  const list = driftNear(world, d.x, d.z, d.r * 1.3 + 20, (state.dayN || 0) + (state.time || 0), 60).filter((o) => o.ashore && o.P.beach && o.P.beach.id === d.id);
  if (!list.length) return null;
  const o = list[0], f = findOf(o.P, o.x, o.z);
  return { kind: 'drift', icon: f.icon, name: f.name, say: f.say, dark: f.dark, apply: () => { take(o.P); return f.apply(); } };
}
/** the captain throws a bottle (text: a line of their own) from (x, z): it lands on a definite beach some days on. Returns its id. */
export function throwBottle(x, z, text) {
  const s = store(), id = `t:${s.thrown.length}:${Math.floor(x)},${Math.floor(z)}`;
  s.thrown.push({ id, x, z, day: (state.dayN || 0) + (state.time || 0), text: String(text || '').slice(0, 80) }); if (s.thrown.length > 12) s.thrown.shift();
  return id;
}
/** where a thrown bottle will lie, and when (days from the throw): for tests */
export function thrownFate(world, id) { bind(world); const t = store().thrown.find((q) => q.id === id); if (!t) return null; const P = thrownPath(t); return P.beach ? { ...P.beach, days: P.n * STEP } : null; }

// ---------------------------------------------------------------- drawn
function bottleGeo() {
  const b = new Builder(); b.grime = 0;
  b.push(0, 0, 0, 0, 1, 1, 1, Math.PI / 2); b.cyl(0, -0.3, 0, 0.17, 0.17, 0.6, 5, '#4f8f5e', TILE.white, true); b.cyl(0, 0.3, 0, 0.07, 0.06, 0.34, 5, '#5a9a68', TILE.white, true); b.cyl(0, 0.62, 0, 0.08, 0.08, 0.1, 5, '#a8804a', TILE.white, true); b.pop();
  return b.geometry();
}
function plankGeo() {
  const b = new Builder();
  b.box(0, 0, 0, 0.34, 0.09, 1.9, '#a98a5e', TILE.planks); b.box(0.12, 0.09, 0.2, 0.2, 0.05, 0.8, '#8a6c46', TILE.planks); b.box(-0.05, 0.02, -0.95, 0.12, 0.06, 0.1, '#3a2a1c');   // a nail head
  return b.geometry();
}
function barrelGeo() {
  const b = new Builder();
  b.cyl(0, -0.1, 0, 0.42, 0.42, 0.8, 6, '#8a5a2c', TILE.planks, true); b.cyl(0, 0.05, 0, 0.46, 0.46, 0.08, 6, '#2a2622', TILE.white, false); b.cyl(0, 0.42, 0, 0.46, 0.46, 0.08, 6, '#2a2622', TILE.white, false);
  return b.geometry();
}

export class Drift {
  constructor(scene, world) {
    this.scene = scene; this.world = world; bind(world); this.t = 0; this.scanT = 0; this.live = []; this.shown = [];
    this.mat = psxMaterial({ vertexColors: true, key: 'Dft' });
    this.meshes = {};
    for (const [k, g] of [['bottle', bottleGeo()], ['plank', plankGeo()], ['barrel', barrelGeo()]]) {
      const m = new THREE.InstancedMesh(g, this.mat, CAP); m.frustumCulled = false; m.count = 0; m.instanceMatrix.setUsage(THREE.DynamicDrawUsage); scene.add(m); this.meshes[k] = m;
    }
    this.dummy = new THREE.Object3D(); this.dummy.rotation.order = 'YXZ';
    G.drift = { throwBottle, thrownFate: (id) => thrownFate(world, id), near: (x, z, r) => driftNear(world, x, z, r, (state.dayN || 0) + (state.time || 0), 400, []).map((o) => ({ id: o.P.id, kind: o.P.kind, x: o.x, z: o.z, ashore: o.ashore })), live: () => this.live.length };
  }
  update(dt, t, ctx) {
    if (!FULL() || !SEA_THINGS.flotsam) return;   // nothing adrift, nothing on the beaches
    this.t += dt; this.scanT -= dt;
    const { ship, wave } = ctx, D = (state.dayN || 0) + (state.time || 0), hide = !!rt.edge;
    if (this.scanT <= 0) { this.scanT = 1; this.live = driftNear(this.world, ship.pos.x, ship.pos.z, DRAW, D, this.first ? 24 : 80, []); this.first = true; }   // what is near, now
    const n = { bottle: 0, plank: 0, barrel: 0 }, dm = this.dummy;
    const live = this.live;
    for (let i = live.length - 1; i >= 0; i--) {
      const o = live[i], P = o.P;
      if (!placeAt(P, D, P.end, _p)) { live.splice(i, 1); continue; }   // lost, or the beach is cleared
      o.x = _p.x; o.z = _p.z; o.ashore = _p.ashore; o.y = _p.y;
      const d = Math.hypot(o.x - ship.pos.x, o.z - ship.pos.z);
      if (d > DRAW + 20) { live.splice(i, 1); continue; }
      if (d < (o.ashore ? PICK_BEACH : PICK_SEA) && !hide) {
        const f = findOf(P, o.x, o.z); take(P); live.splice(i, 1);
        const g0 = state.gold, line = f.apply();   // no boxes (RULES 9b): a note is read, anything else is an icon
        if (P.kind === 'bottle') written(line, !!f.dark); else if (state.gold !== g0) coins(state.gold - g0); else chip(f.icon);
        if (G.audio) G.audio.play(P.kind === 'bottle' ? 'bottle' : 'splash', P.kind === 'bottle' ? undefined : { vol: 0.5 });
        continue;
      }
      if (hide || n[P.kind] >= CAP) continue;
      const h = hash2(P.x0 | 0, P.z0 | 0, 77) / 4294967296 * 6.28, k = n[P.kind]++;
      if (o.ashore) { dm.position.set(o.x, o.y + (P.kind === 'barrel' ? 0.3 : 0.08), o.z); dm.rotation.set(0, h, P.kind === 'barrel' ? 1.45 : 0.1); }
      else { dm.position.set(o.x, waveHeight(o.x, o.z, t, wave) + 0.05, o.z); dm.rotation.set(Math.sin(t * 1.1 + h) * 0.15, h + t * 0.03, Math.cos(t * 0.9 + h * 2) * 0.2 + (P.kind === 'barrel' ? 0.5 : 0)); }
      dm.scale.setScalar(P.kind === 'bottle' ? 1.7 : 1.4); dm.updateMatrix(); this.meshes[P.kind].setMatrixAt(k, dm.matrix);
    }
    for (const kd of KINDS) { const m = this.meshes[kd]; m.count = n[kd]; m.instanceMatrix.needsUpdate = true; }
  }
}
