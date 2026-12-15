// Bow spray (owner, 2026-12-15: "make the water and waves interact with the front of the boat ... just like real life boats do"; picked
// "spray burst plus living bow wave"). When the bow drives into a wave (float.js bowSea: the water climbing the stem fast), a burst of white
// flecks is thrown up and out from both sides of the stem, arcs, and falls back to the sea. A harder hit or more way throws more and higher;
// the flecks keep some of the ship's way and lose it to the air, so they fall back past the bow, and the wind leans them downwind.
// PS1: hard-edged diamonds that face the camera and snap with the rest (psxMaterial), no soft particles. One pooled mesh, the player's ship only.
import * as THREE from 'three';
import { waveHeight } from './ocean.js';
import { psxMaterial } from './psx.js';

const MAX = 128, G = 9;   // flecks in the pool; gravity, units/s^2 (a unit is about 1.3 m)
const _r = new THREE.Vector3(), _u = new THREE.Vector3();

export class Spray {
  constructor(scene) {
    this.f = Array.from({ length: MAX }, () => ({ life: 0, max: 1, x: 0, y: 0, z: 0, vx: 0, vy: 0, vz: 0, s: 0.2 }));
    this.pos = new Float32Array(MAX * 4 * 3); this.col = new Float32Array(MAX * 4 * 4);
    const idx = []; for (let i = 0; i < MAX; i++) { const b = i * 4; idx.push(b, b + 1, b + 2, b, b + 2, b + 3); }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.BufferAttribute(this.pos, 3));
    g.setAttribute('color', new THREE.BufferAttribute(this.col, 4));
    g.setIndex(idx);
    this.mesh = new THREE.Mesh(g, psxMaterial({ vertexColors: true, transparent: true, depthWrite: false, side: THREE.DoubleSide, key: 'Wv' }));   // the wake's own look
    this.mesh.frustumCulled = false; this.mesh.renderOrder = 4;
    scene.add(this.mesh);
    this.next = 0; this.live = 0;
  }

  /** throw a burst from the stem. hit 0..1 (float.js bowSea), B: the bow state (B.x, B.z, B.sea), ship: heading and speed */
  burst(hit, B, heading, speed) {
    const fx = Math.sin(heading), fz = -Math.cos(heading), rx = -fz, rz = fx;
    const n = Math.round(12 + 34 * hit), way = Math.max(0, speed);
    for (let i = 0; i < n; i++) {
      const p = this.f[this.next]; this.next = (this.next + 1) % MAX;
      const sd = i % 2 ? 1 : -1, out = 1.2 + Math.random() * 3.2 * (0.5 + hit), up = (3 + Math.random() * 4) * (0.5 + 0.7 * hit), back = Math.random() * 0.4;
      p.x = B.x + rx * sd * (0.15 + Math.random() * 0.3) - fx * back; p.z = B.z + rz * sd * (0.15 + Math.random() * 0.3) - fz * back; p.y = B.sea + 0.1 + Math.random() * 0.25;
      p.vx = fx * way * 0.92 + rx * sd * out; p.vz = fz * way * 0.92 + rz * sd * out; p.vy = up;
      p.s = (0.08 + Math.random() * 0.16) * (i < 4 ? 1.7 : 1);   // the first few are clumps: the body of the burst
      p.life = p.max = 0.9 + Math.random() * 0.6 + 0.4 * hit;
    }
  }

  /** ship: the Gull (ship.bow from float.js bowSea, heading, speed); light 0..1 as the wake; wind {x, z} the way it blows, 0..1 strength */
  update(dt, t, wave, ship, camera, light = 1, wind = null) {
    const B = ship.bow;
    if (B && B.hit > 0 && !ship.rowing) this.burst(B.hit, B, ship.heading, ship.speed);
    _r.setFromMatrixColumn(camera.matrixWorld, 0); _u.setFromMatrixColumn(camera.matrixWorld, 1);
    const P = this.pos, C = this.col, drag = Math.exp(-dt * 0.9), wx = wind ? wind.x * 2.5 : 0, wz = wind ? wind.z * 2.5 : 0;
    let live = 0;
    for (let i = 0; i < MAX; i++) {
      const p = this.f[i], o = i * 12, k = i * 16;
      if (p.life > 0) {
        p.life -= dt;
        p.vx = (p.vx - wx) * drag + wx; p.vz = (p.vz - wz) * drag + wz; p.vy -= G * dt;
        p.x += p.vx * dt; p.y += p.vy * dt; p.z += p.vz * dt;
        if (p.vy < 0 && p.y < waveHeight(p.x, p.z, t, wave)) p.life = 0;   // back in the sea
      }
      if (p.life <= 0) { for (let j = 0; j < 4; j++) C[k + j * 4 + 3] = 0; continue; }
      live++;
      const a = p.life / p.max, s = p.s * (1.5 - 0.5 * a), al = Math.min(1, a * 2.2) * 0.9 * light;
      // a diamond facing the camera: right, up, left, down
      const pts = [[_r.x * s, _r.y * s, _r.z * s], [_u.x * s, _u.y * s, _u.z * s], [-_r.x * s, -_r.y * s, -_r.z * s], [-_u.x * s, -_u.y * s, -_u.z * s]];
      for (let j = 0; j < 4; j++) {
        P[o + j * 3] = p.x + pts[j][0]; P[o + j * 3 + 1] = p.y + pts[j][1]; P[o + j * 3 + 2] = p.z + pts[j][2];
        C[k + j * 4] = 0.93; C[k + j * 4 + 1] = 0.97; C[k + j * 4 + 2] = 1; C[k + j * 4 + 3] = al;
      }
    }
    this.live = live;
    this.mesh.visible = live > 0;
    this.mesh.geometry.attributes.position.needsUpdate = true; this.mesh.geometry.attributes.color.needsUpdate = true;
  }
}
