// The Far Isle (owner, 2026-12-03): one small island far out on the outer sea that always seems close, and is never reached.
// From further off it stands where it stands, a little green hump with its palms, a short sail away. Close in on it and it goes
// further off: inside HOLD of where it stands it slides back along your bearing faster than you sail at it, out into the haze,
// and is gone before you would be at its shore. Back off and it comes out of the haze again, just where it was.
// It is not a cell of the world (world.js): no shore to strike, no landfall, no name, no label, never drawn on the chart, never
// in the Ship's book. Nothing points at it and nothing explains it; Mara says nothing. Full game, the world of seed 1337 only
// (it stands in the widest open water of the outer sea there, the Dim; checked 2026-12-03: no shore within about 340).
// A pure function of where the ship is: nothing is saved, and every voyage finds it the same.
import { warp } from './layout.js';
import { Island, describeCell } from './world.js';
import { NAMED_SEED } from './namedisles.js';
import { state } from './core/state.js';

export const FAR_ISLE = {
  AT: warp(-260, 1770),   // where it stands (about 1790 from Tama)
  HOLD: 0.42,      // the nearest it ever lets the ship come, as a share of the view (scene.fog.far): about 120 in the Dim's haze (x2.6 > 1: gone before its spot)
  HOLD_MIN: 110,   // and never nearer than this, however thick the fog (lost in fog: it is simply not seen)
  BUILD: 900,      // built the first time the ship is this near where it stands
  FLEE: 1.6,       // inside HOLD it goes back this much for every unit the ship closes, so the gap grows as you chase
  CLEAR: 20,       // it never stands over a real island: this much water kept between their shores, or it sinks out of sight
  SINK: 0.8,       // how fast it goes under and comes up again (share per second)
};

export class FarIsle {
  constructor(scene, { world }) {
    this.scene = scene; this.world = world;
    this.isl = null; this.sink = 1; this.shown = false;
    this.pos = { x: FAR_ISLE.AT.x, z: FAR_ISLE.AT.z };
    this.dist = Infinity;
  }
  get on() { return typeof window !== 'undefined' && window.__BUILD !== 'demo' && state.seed === NAMED_SEED; }

  /** built the first time the ship is in its water: a small rolled jungle isle, set down here (never in world.islands) */
  build() {
    let d = null;
    for (let i = 0; i < 400 && !d; i++) {
      const c = describeCell(60 + (i % 20), 60 + Math.floor(i / 20), NAMED_SEED);
      if (c && c.type === 'jungle' && !c.forced && !c.named) d = c;
    }
    if (!d) return null;
    Object.assign(d, { id: '60,60', x: 0, z: 0, r: 11, H: 4.2, name: '', dread: 0.3, region: 'free', farIsle: true });   // a bright little isle: the second look is where it stands
    const isl = new Island(d, false);
    isl.group.position.set(this.pos.x, 0, this.pos.z);
    isl.setMood(!!this.world.dark);
    isl.group.visible = false;
    this.scene.add(isl.group);
    return isl;
  }

  /** each frame. fogFar: scene.fog.far (the view). hide: a set piece is running (the Edge, a glimpse) */
  update(dt, { ship, fogFar, hide = false }) {
    if (!this.on) { if (this.isl) this.isl.group.visible = false; return; }
    const A = FAR_ISLE.AT, dx = A.x - ship.pos.x, dz = A.z - ship.pos.z, dA = Math.hypot(dx, dz);
    if (dA > FAR_ISLE.BUILD && !this.isl) { this.dist = dA; return; }   // far from its water: nothing to build yet
    if (!this.isl) { this.isl = this.build(); if (!this.isl) return; }
    const hold = Math.max(FAR_ISLE.HOLD_MIN, fogFar * FAR_ISLE.HOLD);
    // where it shows: where it stands, until the ship is inside HOLD of that; then pushed back along the ship's bearing to it
    const show = dA >= hold ? dA : hold + (hold - dA) * FAR_ISLE.FLEE;
    const ux = dA > 1e-3 ? dx / dA : 0, uz = dA > 1e-3 ? dz / dA : 1;
    this.pos.x = ship.pos.x + ux * show; this.pos.z = ship.pos.z + uz * show;
    this.dist = show;
    // never over a real island's shore (its slide can carry it a few hundred units)
    let clear = true;
    for (const o of this.world.islands.values()) {
      const q = o.desc;
      if (Math.hypot(q.x - this.pos.x, q.z - this.pos.z) < q.r * 1.4 + 11 * 1.4 + FAR_ISLE.CLEAR) { clear = false; break; }
    }
    const want = hide || !clear ? 1 : 0;
    this.sink += Math.sign(want - this.sink) * Math.min(Math.abs(want - this.sink), FAR_ISLE.SINK * dt);
    const g = this.isl.group;
    g.visible = this.sink < 0.999 && show < fogFar * 1.05;   // past the haze it is not drawn at all
    g.position.set(this.pos.x, -(this.world.tide || 0) * 0.32 - this.sink * 7, this.pos.z);
    if (this.isl.isDark !== !!this.world.dark) this.isl.setMood(!!this.world.dark);
    this.shown = g.visible;
  }

  /** for the tests (window.__game.farIsle) */
  debug() { return { on: this.on, built: !!this.isl, shown: this.shown, dist: this.dist, x: this.pos.x, z: this.pos.z, sink: this.sink }; }
}
