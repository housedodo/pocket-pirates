// 13. The bell with no tower (owner, 2026-12-03). In open water in the Shoals, far past hearing Tama, at noon when Tama's bell rings,
// a bell answers from straight under the ship: two slow strokes of Tama's own bell, lower. Its silent twin (RULES 28): with each
// stroke, rings spread on the water from the hull. Once (wonderDone).
import { warp } from '../layout.js';
import * as THREE from 'three';
import { G } from '../core/runtime.js';
import { scene } from '../core/engine.js';
import { psxMaterial } from '../psx.js';
import { waveHeight } from '../ocean.js';
import { wonderOn, wonderLeft, wonderDone } from './common.js';

export const ANSWER = {
  AT: warp(225, 600), R: 260,   // open water north of the home sound (no shore within about 175 of the middle; 2026-12-03)
  FROM_TAMA: 450,                   // never where Tama's own bell is heard (main.js noonBells hears it within 260)
  STROKES: [2.8, 7.2],              // seconds after noon (game clock running) for each stroke
  RATE: 0.8, VOL: 0.75,             // lower than Tama's
  RINGS: 3, RING_GAP: 0.45, RING_LIFE: 4.5, RING_R: 34,   // per stroke: rings, seconds between them, how long each lives, how far it spreads
};

const ringGeo = new THREE.RingGeometry(0.93, 1, 40).rotateX(-Math.PI / 2);

export class Answer {
  constructor() { this.left = []; this.rings = []; this.t = 0; }

  /** main.js noonBells: noon has struck */
  noon(ship) {
    if (!wonderOn() || !wonderLeft('answer')) return;
    if (Math.hypot(ship.pos.x - ANSWER.AT.x, ship.pos.z - ANSWER.AT.z) > ANSWER.R || Math.hypot(ship.pos.x, ship.pos.z) < ANSWER.FROM_TAMA) return;
    wonderDone('answer');
    this.t = 0; this.left = ANSWER.STROKES.slice();
  }

  update(dt, { ship, waveT = 0, wave = 1 }) {
    if (this.left.length) {
      this.t += dt;
      while (this.left.length && this.t >= this.left[0]) {
        this.left.shift();
        if (G.audio) G.audio.play('bell', { vol: ANSWER.VOL, rate: ANSWER.RATE });
        for (let k = 0; k < ANSWER.RINGS; k++) this.rings.push({ t: -k * ANSWER.RING_GAP, x: ship.pos.x, z: ship.pos.z, m: null });
      }
    }
    for (let i = 0; i < this.rings.length; i++) {
      const r = this.rings[i]; r.t += dt;
      if (r.t < 0) continue;
      if (!r.m) { r.m = new THREE.Mesh(ringGeo, psxMaterial({ color: '#e4ece8', transparent: true, opacity: 0.6, depthWrite: false })); r.m.renderOrder = 3; scene.add(r.m); }
      const k = r.t / ANSWER.RING_LIFE, R = 2 + (ANSWER.RING_R - 2) * Math.sqrt(k);
      r.m.scale.set(R, 1, R);
      r.m.position.set(r.x, waveHeight(r.x, r.z, waveT, wave) + 0.35, r.z);
      r.m.material.opacity = 0.6 * (1 - k);
      if (k >= 1) { scene.remove(r.m); r.m.material.dispose(); this.rings.splice(i--, 1); }
    }
  }
  debug() { return { pending: this.left.length, rings: this.rings.length }; }
}
