// Signs of life on the islands (idea 9 of the world-life batch, 2026-12-04). A few lonely islands have a castaway for a while:
// one cycle of 14 to 19 days. A cold fire ring on a beach that was empty yesterday; then a camp fire that burns (a thin slow smoke
// by day, a small orange glow at dusk and in the night until it is let burn down), and a hut that is built over several days:
// two posts, a ridge pole, half a thatch, the whole thatch with a drying rack, then (the castaway gone) a fallen frame; then the
// beach is bare again until the next cycle. No icons, no markers: you find it by looking (a thread of smoke, a spark on the sand).
//   Deterministic: which islands, where on the beach, the length and the phase of the cycle all come from the island's place and
//   the day count (state.dayN); the same seed gives the same sign on the same day. Math.random is not used.
//   Where: jungle, rocky and sandbar islands only; never a harbour, a landmark, the hut's isle, a named place, a treasure isle (its
//   arch and digging beach), Haven Hesk, the Halved Isle's fog bank, an island that already has a camp or a tide wreck (secrets.js,
//   passed in as `skip`), a slope (the spot is flat and just above the sand), or an island the dread has darkened. About one eligible
//   island in ten. When the dread is high (0.6) or the island goes dark, everything vanishes: horror by removing.
//   Budget: at most 1 glow blob and 1 flat pool per island; the hut is under 350 triangles; two smokes at a time, six puffs each.
import * as THREE from 'three';
import { Builder } from './builder.js';
import { TILE } from './textures.js';
import { mats } from './psx.js';
import { tod } from './daynight.js';
import { terrainHeight, shoreR } from './world.js';
import { hash2, smoothstep } from './util.js';
import { inBank } from './flora.js';

const h01 = (a, b, s) => (Math.abs(hash2(a, b, s)) % 10000) / 10000;
const KINDS = new Set(['jungle', 'rocky', 'sandbar']);
const ONE_IN = 0.4, DREAD_OFF = 0.6, SMOKE_REACH = 520, SMOKES = 2, PUFFS = 6;

/** the plan of one island: null (never), or { th, x, y, z, ry, P, off } with the cycle length P and the island's phase off */
export function planOf(d, skip) {
  if (d._signs !== undefined) return d._signs;
  d._signs = null;
  if (typeof window !== 'undefined' && window.__BUILD === 'demo') return null;
  if (!KINDS.has(d.type) || d.lm || d.hut || d.nm || d.blight || d.heskLight || d.fogHaven || d.cache && (d.cache.camp || d.cache.tide) || inBank(d) || (d.dread || 0) >= 0.55) return null;
  if (skip && skip(d)) return null;
  if (h01(Math.round(d.ox ?? d.x), Math.round(d.oz ?? d.z), 5511) >= ONE_IN) return null;
  const base = h01(Math.round(d.ox ?? d.x), Math.round(d.oz ?? d.z), 5512) * Math.PI * 2, top = Math.max(1, d.H || 1);
  for (let i = 0; i < 28; i++) {   // the first flat bit of beach found going round the shore from a seeded start
    const th = base + i * 0.2244;
    for (const t of [0.92, 0.86, 0.8, 0.74]) {
      const rr = shoreR(d, th) * t, x = Math.cos(th) * rr, z = Math.sin(th) * rr, y = terrainHeight(d, x, z);
      if (y < 0.28 || y > Math.min(1.6, Math.max(0.7, top * 0.4))) continue;
      let flat = true;   // the fire's ring must sit on dry sand, not on a slope: a small ring above the water and within three quarters of a unit of level (a beach slopes a little)
      for (let k = 0; k < 8 && flat; k++) { const a = k * 0.785, h = terrainHeight(d, x + Math.cos(a) * 1.4, z + Math.sin(a) * 1.4); if (h < 0.05 || Math.abs(h - y) > 0.75) flat = false; }
      const hx = x - Math.cos(th) * 3.2, hz = z - Math.sin(th) * 3.2, hy = terrainHeight(d, hx, hz) - y;   // the hut stands inland of the fire, a little higher; not up a slope
      if (!flat || hy < -0.25 || hy > 1.0) continue;
      const P = 14 + Math.floor(h01(Math.round(d.ox ?? d.x), Math.round(d.oz ?? d.z), 5513) * 6), off = Math.floor(h01(Math.round(d.ox ?? d.x), Math.round(d.oz ?? d.z), 5514) * P);
      return (d._signs = { th, x, y, z, hutDy: hy, ry: Math.PI / 2 - th, P, off, burn: 22.5 + h01(Math.round(d.x), 5, 5515) * 4.5, w0: 7 + h01(Math.round(d.z), 6, 5516) * 4, wl: 4 + h01(Math.round(d.x), 7, 5517) * 5 });   // the hut and the fire face the sea (+z is seaward)
    }
  }
  return null;
}

/** what the island shows on a day: hut = 0 nothing .. 4 the finished hut, 5 the fallen frame; ring = a fire ring on the sand; lit = the fire burns */
export function stageOf(p, dayN) {
  const c = (((dayN + p.off) % p.P) + p.P) % p.P;
  if (c === 0 || c === p.P - 1) return { c, hut: 0, ring: false, lit: false };
  const hut = c === p.P - 2 ? 5 : c < 2 ? 0 : c < 4 ? 1 : c < 6 ? 2 : c < 8 ? 3 : 4;
  return { c, hut, ring: true, lit: c <= p.P - 3 && h01(dayN, Math.round(p.x * 10), 5518) > 0.2 };   // the fire goes out some days
}

// ---- the models (local frame: +z seaward, y 0 on the sand)
const POLE = '#6b4a2e', POLE2 = '#5a3e24', THATCH = ['#b89850', '#c8a860', '#a88a48'];
function ringModel(b, lit) {
  b.blob(0, -0.12, 0, 1.7, 0.34, 1.7, '#d8c48c', TILE.sand, 0.15, 11);   // a trodden mound of sand under the fire, so the ring sits level on a slope
  for (let k = 0; k < 7; k++) { const a = (k / 7) * 6.283 + 0.2; b.blob(Math.cos(a) * 0.75, 0.12, Math.sin(a) * 0.75, 0.24, 0.17, 0.22, k % 2 ? '#7a7872' : '#5e5c58', TILE.stone, 0.2, k); }
  b.blob(0, 0.04, 0, 0.62, 0.05, 0.62, '#2a2420', TILE.white, 0.3, 3);   // the ash
  for (let k = 0; k < 3; k++) { b.push(0, 0.08, 0, k * 1.05 + 0.3, 1, 1, 1, 0, 0.12); b.box(0, 0, 0.0, 0.1, 0.1, 0.9, lit ? '#4a3626' : '#3a2e26', TILE.bark); b.pop(); }
}
function hutModel(b, st, dy = 0) {
  const z = -3.2;   // the hut stands inland of the fire, its open side to it
  b.push(0, dy, z, 0);
  if (st === 5) {   // the castaway gone: a fallen frame, a heap of thatch
    b.push(0.2, 0.1, 0, 0.5, 1, 1, 1, 0, 1.25); b.box(0, 0, 0, 0.12, 2.0, 0.12, POLE, TILE.bark); b.pop();
    b.push(-1.0, 0, 0.3, 0.3, 1, 1, 1, 0.35, 0.2); b.box(0, 0, 0, 0.12, 1.5, 0.12, POLE2, TILE.bark); b.pop();
    b.box(1.0, 0, -0.1, 0.12, 0.7, 0.12, POLE2, TILE.bark);
    b.blob(0.2, 0.2, -0.4, 1.0, 0.22, 0.7, '#9a8648', TILE.rope, 0.3, 8);
    b.pop(); return;
  }
  const g = (x, h) => b.box(x, -0.35, 0, 0.14, h + 0.35, 0.14, POLE, TILE.bark);   // posts go a little into the ground
  if (st >= 1) { g(-1.1, 1.7); g(1.1, 1.7); for (let k = 0; k < 4; k++) { b.push(-0.8 + k * 0.5, 0.08, 1.4 + (k % 2) * 0.4, 0.3 + k, 1, 1, 1, 0, 0); b.box(0, 0, 0, 0.1, 0.1, 1.3, POLE2, TILE.bark); b.pop(); } }   // two posts, poles lying ready
  if (st >= 2) { b.box(0, 1.65, 0, 2.5, 0.12, 0.12, POLE, TILE.bark); b.box(-1.1, -0.35, -1.3, 0.12, 1.35, 0.12, POLE, TILE.bark); b.box(1.1, -0.35, -1.3, 0.12, 1.35, 0.12, POLE, TILE.bark);
    for (const sx of [-1.1, 1.1]) { b.push(sx, 1.0, -0.65, 0, 1, 1, 1, 0.6, 0); b.box(0, 0, 0, 0.1, 0.1, 1.55, POLE2, TILE.bark); b.pop(); } }   // the ridge and two rafters back to the low posts
  if (st >= 3) { b.push(0, 1.65, 0, 0, 1, 1, 1, 0.82, 0); b.box(-0.55, 0, -0.78, 1.1, 0.07, 1.65, THATCH[0], TILE.rope); b.pop(); }   // the first half of the roof
  if (st >= 4) {
    b.push(0, 1.65, 0, 0, 1, 1, 1, 0.82, 0); b.box(0.55, 0, -0.78, 1.1, 0.07, 1.65, THATCH[1], TILE.rope); b.pop();   // the rest of the roof
    b.box(0, 0.05, -1.45, 2.4, 0.95, 0.1, THATCH[2], TILE.rope);   // a thatch back wall
    b.box(0, 0.0, -0.6, 1.2, 0.12, 0.6, '#c8b078', TILE.rope);     // a bed of dry fronds
    // a fish rack beside it: two forks, a pole across, three split fish
    b.box(2.0, 0, 1.0, 0.1, 1.2, 0.1, POLE, TILE.bark); b.box(3.1, 0, 1.0, 0.1, 1.2, 0.1, POLE, TILE.bark); b.box(2.55, 1.15, 1.0, 1.2, 0.08, 0.08, POLE2, TILE.bark);
    for (let k = 0; k < 3; k++) b.box(2.2 + k * 0.3, 0.55, 1.0, 0.12, 0.6, 0.04, '#c8c0a0', TILE.white);
    b.blob(-1.9, 0.18, 1.2, 0.35, 0.18, 0.28, '#7a5a38', TILE.planks, 0.2, 9);   // an upturned bowl, a shell
  }
  b.pop();
}

export class IslandSigns {
  /** @param skip (d) => true to leave an island alone (secrets.js: islands that already have a camp or a tide wreck) */
  constructor(scene, world, { skip } = {}) {
    this.scene = scene; this.world = world; this.skip = skip; this.items = new Map();
    this.puffGeo = (() => { const b = new Builder(); b.grime = 0; b.blob(0, 0, 0, 1, 0.9, 1, '#cfcac4', TILE.white, 0.3, 5); return b.geometry(); })();
    this.puffs = Array.from({ length: SMOKES * PUFFS }, (_, i) => { const m = new THREE.Mesh(this.puffGeo, new THREE.MeshBasicMaterial({ color: 0xcfcac4, transparent: true, opacity: 0, depthWrite: false, fog: true })); m.visible = false; m.renderOrder = 3; scene.add(m); return { m, age: (i % PUFFS) / PUFFS }; });
    this.flameGeo = (() => { const b = new Builder(); b.grime = 0; b.blob(0, 0.3, 0, 0.3, 0.42, 0.3, '#ffa040', TILE.glow, 0.2, 4); b.blob(0, 0.06, 0, 1.1, 0.05, 1.1, '#ff7a28', TILE.glow, 0.3, 6); return b.geometry(); })();
  }

  /** each frame. c: { ship, dayN, dread, windX, windZ, light } */
  update(dt, t, c) {
    const seen = new Set(), hour = tod.t * 24, nightish = Math.max(tod.night, tod.twilight * 0.8), hh = hour < 12 ? hour + 24 : hour, smokers = [];
    const gone = (c.dread || 0) >= DREAD_OFF;
    for (const isl of this.world.islands.values()) {
      const d = isl.desc, p = planOf(d, this.skip); if (!p) continue;
      seen.add(d.id);
      let it = this.items.get(d.id);
      if (!it || it.isl !== isl) {
        if (it) this.drop(it);
        it = { isl, hut: -1, ring: null, lit: null, dayKey: -1, st: null, mesh: null, flame: null }; this.items.set(d.id, it);
        it.group = new THREE.Group(); it.group.position.set(p.x, p.y - 0.06, p.z); it.group.rotation.y = p.ry; isl.group.add(it.group);
        it.flame = new THREE.Mesh(this.flameGeo, mats.glow); it.flame.visible = false; it.flame.renderOrder = 1; it.group.add(it.flame);
      }
      if (it.dayKey !== c.dayN) { it.dayKey = c.dayN; it.st = stageOf(p, c.dayN); }
      const st = it.st, show = !isl.isDark && !gone && st.ring;
      it.group.visible = show;
      if (!show) { it.flame.visible = false; continue; }
      if (it.hut !== st.hut || it.ring !== st.lit) {   // the day's geometry: ring and hut, rebuilt only when the stage changes
        if (it.mesh) { it.group.remove(it.mesh); it.mesh.geometry.dispose(); }
        const b = new Builder(); ringModel(b, st.lit); if (st.hut) hutModel(b, st.hut, p.hutDy);
        it.mesh = new THREE.Mesh(b.geometry(), mats.props); it.group.add(it.mesh); it.hut = st.hut; it.ring = st.lit;
      }
      // the fire's glow: dusk and night only, until the castaway lets it burn down (hours, per island); a small flicker, never a big flame
      const burnK = st.lit ? (hh < p.burn ? 1 : 0) : 0;   // hh: 17..30 (the hours past midnight count on); the fire dies at p.burn (22.5 to 27)
      const k = burnK * smoothstep(0.12, 0.5, nightish);
      it.flame.visible = k > 0.02;
      if (it.flame.visible) it.flame.scale.set(k * (0.85 + Math.sin(t * 9 + p.x) * 0.1), k * (0.8 + Math.sin(t * 13 + p.z) * 0.2 + Math.sin(t * 5.3) * 0.1), k * (0.85 + Math.cos(t * 7) * 0.1));
      // smoke: a thin thread on the fire's days, in a window of the day (it comes and goes), never at night
      const s0 = 7 + h01(c.dayN, Math.round(p.z), 5519) * 4, on = st.lit && hour > s0 && hour < s0 + 3.5 + h01(c.dayN, 3, 5520) * 5;
      if (on) { const dist = Math.hypot(isl.desc.x + p.x - c.ship.pos.x, isl.desc.z + p.z - c.ship.pos.z); if (dist < SMOKE_REACH) smokers.push({ x: d.x + p.x, y: p.y, z: d.z + p.z, dist }); }
    }
    for (const [id, it] of this.items) if (!seen.has(id) || !this.world.islands.has(id) || this.world.islands.get(id) !== it.isl) { this.drop(it); this.items.delete(id); }
    smokers.sort((a, b) => a.dist - b.dist);
    this.puffs.forEach((p, i) => {
      const s = smokers[Math.floor(i / PUFFS)];
      if (!s) { p.m.visible = false; return; }
      p.age = (p.age + dt * 0.04) % 1;   // slow: about 25 s a puff
      const a = p.age, lean = a * 12, rise = 1.4 + a * 15;
      p.m.visible = true;
      p.m.position.set(s.x + c.windX * lean + Math.sin(t * 0.5 + a * 7 + i) * 0.35, s.y + rise, s.z + c.windZ * lean);
      p.m.scale.setScalar(0.3 + a * 1.2);
      p.m.material.opacity = 0.5 * Math.sin(Math.min(1, a * 1.1) * Math.PI) * (0.35 + 0.65 * (c.light == null ? 1 : c.light)) * (1 - smoothstep(SMOKE_REACH * 0.7, SMOKE_REACH, s.dist));
    });
  }
  drop(it) { if (it.group && it.group.parent) it.group.parent.remove(it.group); if (it.mesh) it.mesh.geometry.dispose(); it.mesh = null; }
}
