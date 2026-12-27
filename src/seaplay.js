// Things to do while sailing, so a long passage is never just one key held down:
//  - Gusts: dark ruffled patches (cat's paws) come down the wind over the water. Steer into one and the sails fill:
//    a few seconds of extra speed. They come from upwind, so you see them coming and can line up.
//  - Currents: lanes of moving water, marked by foam streaks drifting along them and drawn on the chart. Ride one and it
//    carries you; fight one and it slows you down. The first ones link home waters to the hand-made places.
import { warp, storyR } from './layout.js';
import * as THREE from 'three';
import { mulberry32, clamp, smoothstep } from './util.js';
import { waveHeight, megaCalm } from './ocean.js';
import { U, psxMaterial } from './psx.js';

// three lanes, all well inside the fog: Tama to the Grey Tooth, Velto to Hollowgreen, and the Reef Road out to Glass Lagoon.
// (There were seven, plus a ring round Tama: too many, and one ran into the fog and trapped the ship.) A current fades out
// near any fog (ctx.fogEdge in update), so it can never carry the ship into it.
const at = (x, z) => { const p = warp(x, z); return [p.x, p.z]; };
export const LANES = [
  { id: 'tooth', a: [60, -40], b: [240, 70], w: 22, v: 3.0, name: 'the Tooth Run' },
  { id: 'green', a: [-210, -90], b: [-280, 140], w: 20, v: 2.6, name: 'the Green Drift' },
  { id: 'reef', a: at(450, -260), b: at(520, 300), w: 24, v: 3.0, name: 'the Reef Road' },
];
export const ROUND = null;

/** The Slack and the Dim (r 1150-1950) carry everything outward: the way out is quick, the way home fights it, about 1.6x as long
 *  (docs/WORLD_REDESIGN.md 5.5). A radial current: it fades in over 100 units and out into the Lid. */
export const SLACK_V = 2.0;
export function slackAt(x, z) {
  const rn = Math.hypot(x, z), d = storyR(rn); if (d < 1150 || d > 2050) return { x: 0, z: 0 };
  const k = smoothstep(1150, 1250, d) * (1 - smoothstep(1950, 2050, d));
  return { x: (x / rn) * SLACK_V * k, z: (z / rn) * SLACK_V * k };
}

/** the current at a point: { x, z } velocity in world units/s, plus the lane it belongs to */
export const DRIFT_STILL = 0.5;   // stopped with the sails in: the share of the current that still carries her
export function currentAt(x, z) {
  let vx = 0, vz = 0, lane = null, best = 0;
  for (const L of LANES) {
    const [ax, az] = L.a, [bx, bz] = L.b, dx = bx - ax, dz = bz - az, len = Math.hypot(dx, dz);
    const ux = dx / len, uz = dz / len, s = (x - ax) * ux + (z - az) * uz;
    if (s < -10 || s > len + 10) continue;
    const off = Math.abs((x - ax) * -uz + (z - az) * ux), k = (1 - smoothstep(L.w * 0.5, L.w, off)) * smoothstep(-10, 30, s) * (1 - smoothstep(len - 30, len + 10, s));
    if (k > 0) { vx += ux * L.v * k; vz += uz * L.v * k; if (k > best) { best = k; lane = L; } }
  }
  return { x: vx, z: vz, lane, k: best };
}

const GUST_GONE = 4;   // seconds a caught gust lives on: it stays a moment as you sail through, then thins out over the last 2.5 s
export const CHAIN_MAX = 4, CHAIN_STEP = 0.04, CHAIN_GAP = 6;   // a run of paws: +4% for each after the first, up to +12%; lost 6 s after the last one's lift ends
const NG = 4, GD = 60;            // gust patches alive at once, dashes per patch
const NC = 46;                    // current foam dashes (few and faint: a hint on the water, not a road)
export class SeaPlay {
  constructor(scene) {
    this.r = mulberry32(31);
    this.gusts = Array.from({ length: NG }, () => ({ life: 0, ttl: 0 }));
    this.gustT = 3; this.boost = 0; this.caught = 0;
    this.chain = 0; this.chainT = 0;   // cat's paws caught one after another (owner, 2026-12-10, improvement 1): a growing bonus while the run lasts
    // the patches: dark flat flecks with a few bright crests (one quad per fleck)
    this.gp = new Float32Array(NG * GD * 4 * 3); this.gc = new Float32Array(NG * GD * 4 * 4);
    this.gmesh = this.makeMesh(this.gp, this.gc, NG * GD, THREE.NormalBlending);
    this.goff = Array.from({ length: NG * GD }, () => [this.r() * 2 - 1, this.r() * 2 - 1, 0.5 + this.r() * 1.2, this.r()]);
    // the currents: foam streaks drifting along the lanes near the ship
    this.cp = new Float32Array(NC * 4 * 3); this.cc = new Float32Array(NC * 4 * 4);
    this.cmesh = this.makeMesh(this.cp, this.cc, NC, THREE.NormalBlending);
    this.cd = Array.from({ length: NC }, () => ({ life: 0, x: 0, z: 0 }));
    scene.add(this.cmesh);   // the gusts are drawn by the water shader itself (uGust), not as a mesh
  }
  makeMesh(pos, col, n, blending) {
    const idx = []; for (let i = 0; i < n; i++) { const b = i * 4; idx.push(b, b + 1, b + 2, b, b + 2, b + 3); }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setAttribute('color', new THREE.BufferAttribute(col, 4)); g.setIndex(idx);
    const m = new THREE.Mesh(g, psxMaterial({ vertexColors: true, transparent: true, depthWrite: false, blending, side: THREE.DoubleSide, key: 'Gf' }));   // snaps and darkens at night (G2)
    m.frustumCulled = false; m.renderOrder = 3;
    return m;
  }
  quad(P, C, i, x, z, y, ux, uz, len, wid, rgba) {
    const sx = -uz * wid, sz = ux * wid, lx = ux * len, lz = uz * len, b = i * 12, c = i * 16;
    const v = [[x - lx - sx, z - lz - sz], [x + lx - sx, z + lz - sz], [x + lx + sx, z + lz + sz], [x - lx + sx, z - lz + sz]];
    for (let k = 0; k < 4; k++) { P[b + k * 3] = v[k][0]; P[b + k * 3 + 1] = y; P[b + k * 3 + 2] = v[k][1]; C[c + k * 4] = rgba[0]; C[c + k * 4 + 1] = rgba[1]; C[c + k * 4 + 2] = rgba[2]; C[c + k * 4 + 3] = rgba[3]; }
  }

  /** dev/test: drop a gust patch at a point */
  spawnAt(x, z) { const g = this.gusts.find((q) => q.life <= 0) || this.gusts[0]; Object.assign(g, { x, z, ttl: 16, life: 16, R: 9, taken: false }); }
  /**
   * ctx: { ship, wind: {dir, strength}, t (wave time), wave, night, calm, on (gusts allowed), curMul (the lanes' strength, 1 by default) }
   * returns events: { gust: true } the moment a gust is caught, { lane } the lane the ship is in (or null)
   */
  update(dt, ctx) {
    const { ship, wind, t, wave, night } = ctx, r = this.r, ev = {};
    const wx = Math.sin(wind.dir), wz = -Math.cos(wind.dir);   // where the wind blows to
    const strong = wind.strength > 0.35 && !ctx.calm;
    // ---- gusts
    this.gustT -= dt;
    if (this.gustT <= 0 && strong && ctx.on) {
      this.gustT = this.chain > 0 ? 3 + r() * 3 : 5 + r() * 6;   // on a run the next paw comes sooner: a chain is possible, never given
      const g = this.gusts.find((q) => q.life <= 0);
      if (g) {   // upwind of the ship and a little to one side: drifting down towards where the ship will be
        const side = (r() - 0.5) * 70, up = 55 + r() * 40, sx = -wz, sz = wx;
        g.x = ship.pos.x - wx * up + sx * side + Math.sin(ship.heading) * ship.speed * 4;
        g.z = ship.pos.z - wz * up + sz * side - Math.cos(ship.heading) * ship.speed * 4;
        g.ttl = g.life = 14 + r() * 5; g.R = 7 + r() * 4; g.taken = false;
        if (megaCalm(g.x, g.z) < 0.5) g.life = 0;   // never in the still water (systems/megaliths.js)
      }
    }
    const nightK = 1 - 0.55 * night;
    for (let gi = 0; gi < NG; gi++) {
      const g = this.gusts[gi];
      if (g.life > 0) {
        g.life -= dt; g.x += wx * 6.5 * dt; g.z += wz * 6.5 * dt;
        if (!g.taken && Math.hypot(ship.pos.x - g.x, ship.pos.z - g.z) < g.R + 2 && ship.trim > 0.3) { g.taken = true; g.life = Math.min(g.life, GUST_GONE); this.boost = ctx.gustLong ? 7.5 : 4.5; ev.gust = true; this.caught++; this.chain = this.chainT > 0 ? Math.min(CHAIN_MAX, this.chain + 1) : 1; this.chainT = this.boost + CHAIN_GAP; ev.chain = this.chain; }
      }
      const fade = g.life > 0 ? clamp(Math.min(g.ttl - g.life, g.life) / 2.5, 0, 1) : 0;   // a caught gust thins out over GUST_GONE s, never in one frame (owner, 2026-12-02)
      for (let k = 0; k < GD; k++) {
        const o = this.goff[gi * GD + k], i = gi * GD + k;
        if (fade <= 0) { this.quad(this.gp, this.gc, i, 0, 0, -50, 1, 0, 0, 0, [0, 0, 0, 0]); continue; }
        const x = g.x + (o[0] * 1.6 * wx + o[1] * -wz) * g.R * 0.75, z = g.z + (o[0] * 1.6 * wz + o[1] * wx) * g.R * 0.75;
        // ruffled water: short dark scratches across the wind, with bright flecks that wink on and off
        const y = waveHeight(x, z, t, wave) + 0.12, crest = o[3] > 0.72, flick = Math.max(0, Math.sin(t * 9 + o[3] * 40));
        if (crest) this.quad(this.gp, this.gc, i, x, z, y + 0.32, wx, wz, 0.7 * o[2], 0.2, [0.95, 0.99, 1, fade * (0.3 + 0.7 * flick) * nightK]);
        else this.quad(this.gp, this.gc, i, x, z, y + 0.3, -wz, wx, 1.5 * o[2], 0.5, [0.01, 0.07, 0.16, 0.7 * fade * nightK]);
      }
    }
    for (let gi = 0; gi < NG; gi++) { const g = this.gusts[gi], f = g.life > 0 ? clamp(Math.min(g.ttl - g.life, g.life) / 2.5, 0, 1) * nightK : 0; U.uGust.value[gi].set(g.x || 1e6, g.z || 1e6, (g.R || 8) * 1.3, f); }
    this.boost = Math.max(0, this.boost - dt);
    this.chainT = Math.max(0, this.chainT - dt); if (this.chainT <= 0 || !strong) this.chain = 0;
    ship.gust = 1 + 0.32 * clamp(this.boost / 1.5, 0, 1) + CHAIN_STEP * Math.max(0, this.chain - 1);   // the run's bonus holds between paws (the sails stay full: ship.js fill)

    // ---- currents: drift the ship, show the foam
    const cur = currentAt(ship.pos.x, ship.pos.z), curK = ctx.curMul ?? 1, cutK = ctx.fogEdge ? ctx.fogEdge(ship.pos.x, ship.pos.z) : 1;   // no current near fog; curMul: the noon slack (systems/home.js)
    // (owner, 2026-11-26: "she drifts sideways without sails"): stopped with the sails in, the water carries her at half the rate, and
    // the drift is shown (main.js: a faint wake the way she goes, a creak, Mara once)
    const still = ship.trim < 0.15 && ship.speed < 1.2, dk = still ? DRIFT_STILL : 1;
    let dx = cur.x * cutK * curK * dk, dz = cur.z * cutK * curK * dk;
    { const sl = slackAt(ship.pos.x, ship.pos.z); dx += sl.x * dk; dz += sl.z * dk; }   // the Slack's outward drift
    ship.pos.x += dx * dt; ship.pos.z += dz * dt;
    ship.drift = still ? { x: dx, z: dz } : null;
    if (cutK < 0.5) cur.k = 0;
    ev.lane = cur.k > 0.5 ? cur.lane : null;
    for (let i = 0; i < NC; i++) {
      const q = this.cd[i];
      if (q.life <= 0) {   // try a spot near the ship that is in a current
        const a = r() * 6.28, d = 8 + r() * 110, x = ship.pos.x + Math.cos(a) * d, z = ship.pos.z + Math.sin(a) * d, c = currentAt(x, z);
        if (c.k > 0.4) { q.x = x; q.z = z; q.ttl = q.life = 2 + r() * 2.5; q.len = 0.6 + r() * 1.1; } else q.life = 0;
      }
      if (q.life > 0) {
        const c = currentAt(q.x, q.z), sp = Math.hypot(c.x, c.z) || 1;
        q.x += c.x * 2.2 * dt; q.z += c.z * 2.2 * dt; q.life -= dt;
        const a = clamp(Math.min(q.ttl - q.life, q.life) / 0.8, 0, 1) * clamp(c.k * 1.5, 0, 1) * nightK * curK;
        this.quad(this.cp, this.cc, i, q.x, q.z, waveHeight(q.x, q.z, t, wave) + 0.16, c.x / sp, c.z / sp, q.len, 0.08, [0.9, 0.97, 1, 0.32 * a * (ctx.fogEdge ? ctx.fogEdge(q.x, q.z) : 1)]);
      } else this.quad(this.cp, this.cc, i, 0, 0, -50, 1, 0, 0, 0, [0, 0, 0, 0]);
    }
    this.cmesh.geometry.attributes.position.needsUpdate = true; this.cmesh.geometry.attributes.color.needsUpdate = true;
    return ev;
  }
}
