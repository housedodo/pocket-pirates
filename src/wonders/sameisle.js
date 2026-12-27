// 10. The same island (owner, 2026-12-03). Spire Rosow, a rock in the Trade Belt. Sail away from it and the next islands you meet
// ahead are Spire Rosow again: the same outline, the same rock and growth (its whole description is copied over theirs, all but
// where they stand, their cell and their names), up to COPIES of them, or until you turn back toward it. Each is changed only while
// it is out of sight past the haze, and each goes back to what it was once it is out of sight again. Once (wonderDone at the first
// copy). Nothing is saved: a reload puts every island back.
import { state } from '../core/state.js';
import { CELL } from '../world.js';
import { wonderOn, wonderLeft, wonderDone, fwd } from './common.js';

export const SAME = {
  SRC: [8, -4],          // Spire Rosow
  NEAR: 90,              // the ship must have come this near its shore first
  LEAVE: 200,            // and then gone this far from it: the hunt starts
  COPIES: 2,             // how many islands ahead become it (three sightings with the first)
  AHEAD: 0.55,           // an island counts as ahead inside this cosine of the bow (about 57 degrees each side)
  OUT: [40, 330],        // how far past the edge of the view it may be when it is changed
  GIVE_UP: 1500,         // further than this from Spire Rosow, the hunt ends
  BACK: 0.75,            // sailing back toward it (this cosine) ends the hunt
};
const KEEP = ['id', 'x', 'z', 'name'];
const plain = (d) => d && !d.forced && !d.named && !d.lm && !d.hut && !d.fogHaven && !d.heskLight && !d.blight && !d.landmark && d.type !== 'harbour' && d.type !== 'treasure';

export class SameIsle {
  constructor(world) { this.world = world; this.phase = 'wait'; this.copies = []; this.scanT = 0; }

  src() { return this.world.desc(...SAME.SRC); }

  /** make island d into Spire Rosow (all but where it stands and what it is called) */
  copyInto(d, src) {
    const orig = { ...d };
    for (const k of Object.keys(d)) if (!KEEP.includes(k)) delete d[k];
    for (const [k, v] of Object.entries(src)) if (!KEEP.includes(k) && k !== 'lampAt') d[k] = Array.isArray(v) ? v.slice() : v;
    this.world.refresh((q) => q === d);
    this.copies.push({ d, orig, back: false });
  }
  restore(c) {
    const d = c.d;
    for (const k of Object.keys(d)) delete d[k];
    Object.assign(d, c.orig);
    const seen = state.discovered[d.id]; if (seen) seen.type = d.type;   // charted while it was the other: the chart's record goes back too
    this.world.refresh((q) => q === d);
    c.back = true;
  }

  update(dt, { ship, fogFar }) {
    if (!wonderOn()) return;
    const src = this.src(); if (!src) return;
    const dS = Math.hypot(src.x - ship.pos.x, src.z - ship.pos.z);
    if (this.phase === 'wait') { if (wonderLeft('sameisle') && dS < src.r * 1.3 + SAME.NEAR) this.phase = 'near'; return; }
    if (this.phase === 'near') { if (dS > SAME.LEAVE + src.r) this.phase = 'hunt'; return; }
    if (this.phase === 'hunt') {
      const f = fwd(ship.heading), toS = { x: (src.x - ship.pos.x) / dS, z: (src.z - ship.pos.z) / dS };
      if (dS > SAME.GIVE_UP || (f.x * toS.x + f.z * toS.z) > SAME.BACK || this.copies.length >= SAME.COPIES) this.phase = 'spent';
      else if ((this.scanT -= dt) <= 0) {
        this.scanT = 0.5;
        const c = this.pick(ship, fogFar, src);
        if (c) { if (!this.copies.length) wonderDone('sameisle'); this.copyInto(c, src); }
      }
    }
    // the copies go back once they are out of sight (and the hunt is over, or they are far behind)
    for (const c of this.copies) {
      if (c.back) continue;
      const dd = Math.hypot(c.d.x - ship.pos.x, c.d.z - ship.pos.z);
      if (dd > fogFar + 30 && (this.phase === 'spent' || dd > fogFar + 200)) this.restore(c);
    }
    if (this.phase === 'spent' && this.copies.every((c) => c.back)) this.phase = 'done';
  }

  /** the nearest plain island ahead, just past the haze, not yet charted and not already one of them */
  pick(ship, fogFar, src) {
    const f = fwd(ship.heading), cx = Math.round(ship.pos.x / CELL), cz = Math.round(ship.pos.z / CELL), n = Math.ceil((fogFar + SAME.OUT[1]) / CELL) + 1;
    let best = null, bd = Infinity;
    for (let dz = -n; dz <= n; dz++) for (let dx = -n; dx <= n; dx++) {
      for (const d of this.world.nearAll(cx + dx, cz + dz)) {
      if (!plain(d) || d === src || state.discovered[d.id] || this.copies.some((c) => c.d === d)) continue;
      const vx = d.x - ship.pos.x, vz = d.z - ship.pos.z, dd = Math.hypot(vx, vz);
      if (dd < fogFar + SAME.OUT[0] + d.r || dd > fogFar + SAME.OUT[1]) continue;
      if ((vx * f.x + vz * f.z) / dd < SAME.AHEAD) continue;
      if (dd < bd) { bd = dd; best = d; }
      }
    }
    return best;
  }
  debug() { return { phase: this.phase, copies: this.copies.map((c) => ({ id: c.d.id, back: c.back })) }; }
}
