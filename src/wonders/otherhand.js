// 12. The chart's other hand (owner, 2026-12-03; RULES 23 keeps the bare sheet "for a drawing in another hand"). Once the sea is open
// past the Shoals, a route is on the chart that the captain never drew: a dashed line in a faded rust ink, not the chart's own, from
// Tama's southern water out over bare sheet to a small cross. At the cross a buoy rides in open water, a little red rag on it. When
// the ship comes to it the route is no longer on the chart, as if it never was (wonderDone). The buoy stays.
import { warp } from '../layout.js';
import * as THREE from 'three';
import { state } from '../core/state.js';
import { Builder } from '../builder.js';
import { TILE } from '../textures.js';
import { mats } from '../psx.js';
import { waveHeight } from '../ocean.js';
import { gateRadius } from '../objectives.js';
import { wonderOn, wonderLeft, wonderDone } from './common.js';

export const HAND = {
  ROUTE: [[-120, -380], [-176, -446], [-214, -489], [-281, -546], [-322, -597], [-371, -628], [-400, -660]].map(([x, z]) => { const p = warp(x, z); return [p.x, p.z]; }),   // the Shoals' widest open water (no shore within about 390 of its end)
  REACH: 450,    // it is drawn once the ship has been this far from Tama...
  GATE: 820,     // ...and the fog wall is past its end (never a route into the wall)
  ARRIVE: 28,    // this near the cross, it is reached
  INK: [104, 28, 52],   // a wine-dark ink, none of the chart's own (ink, red, gold, pencil, slate): someone else's
};
const END = HAND.ROUTE[HAND.ROUTE.length - 1];

/** the route is on the chart now */
export function handShown(st = state) {
  return wonderOn() && !!st.story.otherHand && wonderLeft('otherhand') && gateRadius(st, false) >= HAND.GATE;
}

/** chartstyles.js: draw the route in the other ink. X, Z world -> chart pixels; line(ax, ay, bx, by, col, on, off); dot(x, y, col) */
export function drawOtherHand(st, { X, Z, line, dot }) {
  if (!handShown(st)) return;
  const col = `rgb(${HAND.INK.join(',')})`;
  for (let i = 1; i < HAND.ROUTE.length; i++) {   // two pixels wide, long dashes: a pen, not the chart's ruled lines
    const [ax, az] = HAND.ROUTE[i - 1], [bx, bz] = HAND.ROUTE[i];
    line(X(ax), Z(az), X(bx), Z(bz), col, 5, 3); line(X(ax) + 1, Z(az), X(bx) + 1, Z(bz), col, 5, 3);
  }
  const x = Math.round(X(END[0])), y = Math.round(Z(END[1]));
  for (let k = -4; k <= 4; k++) for (const o of [0, 1]) { dot(x + k + o, y + k, col); dot(x + k + o, y - k, col); }
}

export class OtherHand {
  constructor(scene) { this.scene = scene; this.buoy = null; }

  buildBuoy() {
    const B = new Builder();
    B.cyl(0, -0.6, 0, 0.55, 0.55, 1.0, 6, '#3c3a36', TILE.planks);   // a squat tarred float
    B.cyl(0, 0.4, 0, 0.42, 0.06, 0.7, 6, '#5a544c', TILE.planks);    // its cone
    B.cyl(0, 1.1, 0, 0.05, 0.05, 1.5, 3, '#4a3a2a', TILE.bark);      // a stick
    B.box(0.22, 2.3, 0, 0.42, 0.24, 0.04, '#8a2a1c', TILE.flag);     // and a rag
    const m = new THREE.Mesh(B.geometry(), mats.props);
    m.position.set(END[0], 0, END[1]);
    this.scene.add(m);
    return m;
  }

  update(dt, { ship, waveT = 0, wave = 1 }) {
    if (!wonderOn()) return;
    const st = state.story;
    if (!st.otherHand && wonderLeft('otherhand') && (st.reach || 0) >= HAND.REACH && gateRadius(state, false) >= HAND.GATE) st.otherHand = 1;
    const d = Math.hypot(ship.pos.x - END[0], ship.pos.z - END[1]);
    if (d < 700 && !this.buoy) this.buoy = this.buildBuoy();
    if (this.buoy) {
      this.buoy.visible = d < 700;
      const t = waveT;
      this.buoy.position.y = waveHeight(END[0], END[1], t, wave) - 0.15;
      this.buoy.rotation.z = Math.sin(t * 1.3) * 0.12; this.buoy.rotation.x = Math.cos(t * 1.1) * 0.1;
    }
    if (handShown() && d < HAND.ARRIVE) wonderDone('otherhand');   // the route is gone from the chart
  }
  debug() { return { shown: handShown(), buoy: !!this.buoy }; }
}
