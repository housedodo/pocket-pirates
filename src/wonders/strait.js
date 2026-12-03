// 7. The strait that bends (owner, 2026-12-03). Between the Isle of Belia and the Isle of Dis (the Slack) a channel about 58 wide.
// Sail through it and, at the narrowest point, the ship comes out on the side it went in, sailing back the way it came: position,
// heading, momentum and the camera are mirrored across the line between the two islands. Both shores stay where they were, so the
// view ahead is the strait seen from the other side. Once (wonderDone); the next time the strait lets you through.
import { rt } from '../core/runtime.js';
import { shoreR } from '../world.js';
import { wonderOn, wonderLeft, wonderDone, fwd, headingOf } from './common.js';

export const STRAIT = { A: [9, 6], B: [9, 7], SIDE: 4, NEAR: 40 };   // the two islands (cells); how far past the shores it still counts; how far either side it watches

/** mirror a vector across the line along L (keep the L part, turn the other round) */
const mirror = (v, L) => { const k = 2 * (v.x * L.x + v.z * L.z); return { x: k * L.x - v.x, z: k * L.z - v.z }; };

export class Strait {
  constructor(world) { this.world = world; this.geo = null; this.prevN = null; this.flips = 0; }

  /** the gate: the middle of the gap between the two shores, the axis between the islands (L), its normal (N) and half its width */
  geometry() {
    const a = this.world.desc(...STRAIT.A), b = this.world.desc(...STRAIT.B);
    if (!a || !b) return null;
    const d = Math.hypot(b.x - a.x, b.z - a.z), L = { x: (b.x - a.x) / d, z: (b.z - a.z) / d };
    const ra = shoreR(a, Math.atan2(L.z, L.x)), rb = shoreR(b, Math.atan2(-L.z, -L.x)), along = (ra + d - rb) / 2;
    return { m: { x: a.x + L.x * along, z: a.z + L.z * along }, L, N: { x: -L.z, z: L.x }, half: (d - ra - rb) / 2 };
  }

  update(dt, { ship }) {
    if (!wonderOn() || !wonderLeft('strait')) { this.prevN = null; return; }
    if (!this.geo) { this.geo = this.geometry(); if (!this.geo) return; }
    const { m, L, N, half } = this.geo, rx = ship.pos.x - m.x, rz = ship.pos.z - m.z;
    const a = rx * L.x + rz * L.z, n = rx * N.x + rz * N.z;
    const inGap = Math.abs(a) < half + STRAIT.SIDE;
    if (inGap && this.prevN !== null && Math.abs(n) < 12 && Math.sign(n) !== Math.sign(this.prevN) && n !== 0) { this.turn(ship, a, n); return; }
    this.prevN = inGap && Math.abs(n) < STRAIT.NEAR ? n : null;
  }

  turn(ship, a, n) {
    const { m, L, N } = this.geo;
    ship.pos.x = m.x + L.x * a - N.x * n; ship.pos.z = m.z + L.z * a - N.z * n;   // back on the side it came from
    ship.heading = headingOf(mirror(fwd(ship.heading), L));
    if (ship.vel) { const v = mirror(ship.vel, L); ship.vel.x = v.x; ship.vel.z = v.z; }
    if (typeof rt.camHeading === 'number') rt.camHeading = headingOf(mirror(fwd(rt.camHeading), L));
    ship._px = ship.pos.x; ship._pz = ship.pos.z;   // not a jump: keep her momentum (ship.js drops it after a move of more than 20)
    this.prevN = null; this.flips++;
    wonderDone('strait');
  }
  debug() { return { geo: this.geo, flips: this.flips, prevN: this.prevN }; }
}
