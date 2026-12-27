// 1. The second Tama (owner, 2026-12-03). Far out in the Dim, a harbour stands on the horizon that is Tama: the same island, the same
// quay and houses, the same lighthouse, built from Tama's own description. Sail at it and, inside HOLD, it goes back along your bearing
// faster than you close (as the Far Isle does, farisle.js); once it has gone into the haze it is gone, and does not come back
// (wonderDone). Turn away before that and it is still there. Never a world cell: no shore, no landfall, no name, no chart.
import { warp } from '../layout.js';
import { Island, describeCell } from '../world.js';
import { NAMED_SEED } from '../namedisles.js';
import { wonderOn, wonderLeft, wonderDone } from './common.js';

export const SECOND_TAMA = {
  AT: warp(750, -1460),   // the widest open water of the Dim on that side (no shore within about 285; 2026-12-03)
  HOLD: 0.5, HOLD_MIN: 120,   // the nearest it lets the ship come: a share of the view (scene.fog.far), never less than this
  FLEE: 1.8,                  // inside HOLD it goes back this much for each unit the ship closes
  BUILD: 900,                 // built when the ship first comes this near
  CLEAR: 20,                  // never over a real island: it sinks out of sight instead
};

export class SecondTama {
  constructor(scene, world) { this.scene = scene; this.world = world; this.isl = null; this.pushed = false; this.gone = false; this.sink = 1; this.dist = Infinity; this.pos = { ...SECOND_TAMA.AT }; }

  build() {
    const d = describeCell(0, -1, NAMED_SEED);   // Tama itself, as rolled: the same houses, the same light
    if (!d) return null;
    d.mirage = true;
    const isl = new Island(d, false);
    isl.setMood(!!this.world.dark); isl.setLit(!!this.world.lit);
    isl.group.visible = false;
    this.scene.add(isl.group);
    return isl;
  }

  hideAll() { if (this.isl) this.isl.group.visible = false; }

  update(dt, { ship, fogFar, hide }) {
    if (this.gone || !wonderOn() || (!wonderLeft('secondtama') && !this.pushed)) { this.gone = this.gone || (wonderOn() && !wonderLeft('secondtama')); this.hideAll(); return; }
    const A = SECOND_TAMA.AT, dx = A.x - ship.pos.x, dz = A.z - ship.pos.z, dA = Math.hypot(dx, dz);
    this.dist = dA;
    if (!this.isl) { if (dA > SECOND_TAMA.BUILD) return; this.isl = this.build(); if (!this.isl) return; }
    const hold = Math.max(SECOND_TAMA.HOLD_MIN, fogFar * SECOND_TAMA.HOLD);
    if (dA < hold) this.pushed = true;
    const show = dA >= hold ? dA : hold + (hold - dA) * SECOND_TAMA.FLEE;
    const ux = dA > 1e-3 ? dx / dA : 0, uz = dA > 1e-3 ? dz / dA : 1;
    this.pos.x = ship.pos.x + ux * show; this.pos.z = ship.pos.z + uz * show; this.dist = show;
    if (this.pushed && show > fogFar * 1.02) {   // it has gone into the haze: gone
      this.gone = true; wonderDone('secondtama'); this.hideAll();
      this.scene.remove(this.isl.group); this.isl.dispose(); this.isl = null;
      return;
    }
    let clear = true;
    for (const o of this.world.islands.values()) { const q = o.desc; if (Math.hypot(q.x - this.pos.x, q.z - this.pos.z) < q.r * 1.4 + 40 + SECOND_TAMA.CLEAR) { clear = false; break; } }
    const want = hide || !clear ? 1 : 0;
    this.sink += Math.sign(want - this.sink) * Math.min(Math.abs(want - this.sink), 0.8 * dt);
    const g = this.isl.group;
    g.visible = this.sink < 0.999 && show < fogFar * 1.05;
    g.position.set(this.pos.x, -(this.world.tide || 0) * 0.32 - this.sink * 9, this.pos.z);
    if (this.isl.isDark !== !!this.world.dark) this.isl.setMood(!!this.world.dark);
    if (this.isl.lit !== !!this.world.lit) this.isl.setLit(!!this.world.lit);
  }
  debug() { return { built: !!this.isl, gone: this.gone, pushed: this.pushed, dist: Math.round(this.dist), shown: !!(this.isl && this.isl.group.visible) }; }
}
