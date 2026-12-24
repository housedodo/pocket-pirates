// Weather fronts (2026-12-04, docs/life/03_weather_fronts.md): storms that travel.
// A front is a long, low wall of storm with a place, a heading and a speed. Where every front stands is a PURE function of
// (seed, world clock W = dayN + time of day, in days): no state, nothing that depends on where the player has been, so a load
// agrees with the run that was saved and the same hour always shows the same sky.
//
// The sea is a repeating tile (TILE units) so there is weather everywhere at the same density. Sixteen slots; each slot, every
// PERIOD days, raises one front at a hashed place, lets it gather, run for LIFE of the period along a hashed heading (mostly
// west, as the trade wind drives it) at a hashed speed, and fade. A slot rests the rest of its period.
import * as THREE from 'three';
import { hash2, smoothstep } from '../util.js';

export const FR = {
  N: 8, TILE: 2200, PERIOD: 0.9, LIFE: 0.4,   // slots, tile size, days between births in a slot, share of that it is alive
  SPEED: [8, 14], R: [120, 220], STR: [0.55, 1],  // units per real second (a day is 690 s), core scale, strength
  KA: 0.8, KB: 1.9,                              // the front is a wall: half-depth KA*R along its heading, half-length KB*R across it
  DAY: 690, AHEAD: 0.2,                          // seconds in a day; how far ahead (days) the red-sky look reads
};
const U32 = 4294967296;

const mk = () => ({ on: false, slot: 0, x: 0, z: 0, dx: 1, dz: 0, speed: 0, R: 1, str: 0, env: 0, age: 0, id: 0 });

export class Fronts {
  constructor(seed) {
    this.seed = seed | 0;
    this.now = Array.from({ length: FR.N }, mk);
    this.ahead = Array.from({ length: FR.N }, mk);
    this.out = { cloud: 0, rain: 0, storm: 0 };
    this.wallK = 0; this.wallDir = null; this.wallDist = 0;   // the far bank, for the sky dome (read by main.js)
    this._w = NaN;
  }

  /** where every front stands at world clock W (days); fills `out` (a preallocated list) and returns it */
  compute(W, out) {
    const T = FR.TILE, life = FR.PERIOD * FR.LIFE * FR.DAY;   // a front's life in real seconds
    for (let i = 0; i < FR.N; i++) {
      const f = out[i], ph = hash2(i, 9, this.seed) / U32, c = W / FR.PERIOD + ph, n = Math.floor(c), u = c - n;
      f.slot = i; f.id = i * 100003 + n;
      if (u >= FR.LIFE) { f.on = false; f.env = 0; continue; }
      const a = u / FR.LIFE, h = (k) => hash2(i * 64 + k, n, this.seed + 17) / U32;
      const hd = Math.PI + (h(3) - 0.5) * 1.6, sp = FR.SPEED[0] + (FR.SPEED[1] - FR.SPEED[0]) * h(4);
      f.dx = Math.cos(hd); f.dz = Math.sin(hd); f.speed = sp; f.age = a;
      f.str = FR.STR[0] + (FR.STR[1] - FR.STR[0]) * h(5);
      f.env = smoothstep(0, 0.25, a) * (1 - smoothstep(0.7, 1, a));   // it gathers, runs, and thins
      f.R = (FR.R[0] + (FR.R[1] - FR.R[0]) * h(6)) * (0.6 + 0.4 * smoothstep(0, 0.3, a));   // and it grows as it gathers
      const run = sp * a * life;
      f.x = (h(1) - 0.5) * T + f.dx * run; f.z = (h(2) - 0.5) * T + f.dz * run;
      f.on = f.env > 0.001;
    }
    return out;
  }

  /** the front list now (cached for the frame) */
  list(W) { if (W !== this._w) { this._w = W; this.compute(W, this.now); } return this.now; }

  /** the weather one front lays on a point: fills o.cloud / rain / storm with the strongest of the fronts. 0..1 each */
  at(list, x, z, o = this.out) {
    const T = FR.TILE; let cl = 0, ra = 0, st = 0;
    for (let i = 0; i < FR.N; i++) {
      const f = list[i]; if (!f.on) continue;
      let dx = x - f.x, dz = z - f.z; dx -= Math.round(dx / T) * T; dz -= Math.round(dz / T) * T;
      const al = (dx * f.dx + dz * f.dz) / (f.R * FR.KA), cr = (-dx * f.dz + dz * f.dx) / (f.R * FR.KB), d = Math.sqrt(al * al + cr * cr);
      if (d > 2.6) continue;
      const k = f.env * f.str;
      cl = Math.max(cl, f.env * (1 - smoothstep(0.8, 2.6, d)));
      ra = Math.max(ra, k * (1 - smoothstep(0.55, 1.5, d)));
      st = Math.max(st, k * (1 - smoothstep(0.35, 1.0, d)));
    }
    o.cloud = cl; o.rain = ra; o.storm = st; return o;
  }

  /** each frame: the weather at the camera (now, and a little ahead), and the far bank for the dome. Returns the local weather (o) */
  update(W, x, z) {
    const list = this.list(W);
    this.at(list, x, z);
    if (this._wa !== W) { this._wa = W; this.compute(W + FR.AHEAD, this.ahead); }
    const o = this.out; o.aheadStorm = this.at(this.ahead, x, z, this._ao || (this._ao = { cloud: 0, rain: 0, storm: 0 })).storm;
    // the bank on the horizon: the front that matters most, by strength and nearness; shown by the dome only when it is far
    let best = 0, bd = 0, bx = 0, bz = 0, T = FR.TILE;
    for (let i = 0; i < FR.N; i++) {
      const f = list[i]; if (!f.on) continue;
      let dx = f.x - x, dz = f.z - z; dx -= Math.round(dx / T) * T; dz -= Math.round(dz / T) * T;
      const dist = Math.hypot(dx, dz), s = f.env * f.str * (1 - smoothstep(300, 2600, dist));
      if (s > best) { best = s; bd = dist; bx = dx / (dist || 1); bz = dz / (dist || 1); }
    }
    this.wallK = best * smoothstep(900, 1700, bd); this.wallDist = bd;
    this.wallDir = best > 0.05 ? Math.atan2(bx, -bz) : null;   // an angle as the dome reads it: (sin a, -cos a) points at the front
    return o;
  }

  /** the speed a ship at (x, z) keeps, 1 in clear water down to 0.55 in the heart of a front (traffic reefs down; uses the cached list) */
  reef(x, z) { if (this._w !== this._w) return 1; return 1 - 0.45 * this.at(this.now, x, z, this._ro || (this._ro = { cloud: 0, rain: 0, storm: 0 })).storm; }

  /** the fronts, as plain data (window.__game.fronts()) */
  debug(W) {
    const list = W == null ? this.now : this.compute(W, Array.from({ length: FR.N }, mk));
    return list.filter((f) => f.on).map((f) => ({ id: f.id, slot: f.slot, x: Math.round(f.x), z: Math.round(f.z), heading: Math.round(Math.atan2(f.dz, f.dx) * 180 / Math.PI), speed: +f.speed.toFixed(1), R: Math.round(f.R), str: +f.str.toFixed(2), env: +f.env.toFixed(2) }));
  }
}

// ---- the walls you see: a dark curtain on the front's leading edge, drawn past the fog (fog:false), moving as it moves ----
const SEG = 26, NW = 3;   // arc segments; walls drawn (the nearest few)
const WALL_V = `varying float vU; varying float vH; varying float vD; uniform float uT;
void main(){ vU = uv.x; vH = uv.y; vec3 p = position;
  // a loose, wandering base and a bulging body: nothing straight (owner, 2026-12-06)
  p.z += (sin(uv.x * 7.0 + uT * 0.004) * 0.22 + sin(uv.x * 17.0 - uT * 0.006) * 0.1) * (0.4 + 0.6 * uv.y);
  p.x += sin(uv.x * 11.0 + uv.y * 3.0 + uT * 0.003) * 0.08;
  vec4 w = modelMatrix * vec4(p, 1.0); vD = distance(w.xyz, cameraPosition); gl_Position = projectionMatrix * viewMatrix * w; }`;
// muddy and loose like the fog: soft value-noise puffs, no bands, a ragged soft top, a pale smear of rain at the foot
const WALL_F = `uniform vec3 uCol; uniform vec3 uHi; uniform float uOp; uniform float uT; uniform float uFl; varying float vU; varying float vH; varying float vD;
float h(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
float n(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f);
  return mix(mix(h(i), h(i + vec2(1.0, 0.0)), f.x), mix(h(i + vec2(0.0, 1.0)), h(i + vec2(1.0, 1.0)), f.x), f.y); }
void main(){
  vec2 q = vec2(vU * 9.0 + uT * 0.0015, vH * 3.0 - uT * 0.001);
  float cloud = n(q) * 0.55 + n(q * 2.3 + 7.0) * 0.3 + n(q * 5.1 - 3.0) * 0.15;
  float top = 0.78 + (cloud - 0.5) * 0.45;
  float body = smoothstep(top, top - 0.55, vH);
  float edge = smoothstep(0.0, 0.45, vU) * smoothstep(1.0, 0.55, vU);
  float rain = smoothstep(0.5, 0.0, vH) * (0.5 + 0.5 * n(vec2(vU * 40.0, vH * 3.0 - uT * 0.02)));
  vec3 c = mix(uCol, uHi, 0.15 + 0.35 * vH + 0.2 * (1.0 - cloud) + rain * 0.15);
  c += vec3(uFl * 0.5);
  float a = body * (0.35 + 0.65 * cloud) * edge * uOp * (0.75 + 0.25 * rain);
  gl_FragColor = vec4(c, a); }`;

export class FrontWalls {
  constructor(scene) {
    // an open arc, bulging forward: x across the front, z along it; unit size, scaled per front
    const pos = [], uvs = [], idx = [];
    for (let i = 0; i <= SEG; i++) { const th = -1.25 + 2.5 * (i / SEG), x = FR.KB * Math.sin(th), z = FR.KA * Math.cos(th); pos.push(x, -0.03, z, x, 1, z); uvs.push(i / SEG, 0, i / SEG, 1); if (i < SEG) { const a = i * 2; idx.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); } }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2)); g.setIndex(idx);
    this.walls = [];
    for (let i = 0; i < NW; i++) {
      const m = new THREE.Mesh(g, new THREE.ShaderMaterial({ transparent: true, fog: false, depthWrite: false, side: THREE.DoubleSide,
        uniforms: { uCol: { value: new THREE.Color('#2a323c') }, uHi: { value: new THREE.Color('#6a7580') }, uOp: { value: 0 }, uT: { value: 0 }, uFl: { value: 0 } }, vertexShader: WALL_V, fragmentShader: WALL_F }));
      m.frustumCulled = false; m.renderOrder = -2; m.visible = false; scene.add(m); this.walls.push(m);
    }
    this._best = new Array(NW).fill(null); this._bs = new Float32Array(NW);
  }

  /** place the nearest fronts' walls; stage supplies the haze colour; fl the lightning flash */
  draw(fronts, cam, stage, night, flash, t) {
    const list = fronts.now, T = FR.TILE, cx = cam.position.x, cz = cam.position.z, best = this._best, bs = this._bs;
    best.fill(null); bs.fill(1e9);
    for (let i = 0; i < FR.N; i++) {   // the NW nearest by distance (insertion into a tiny sorted list; nothing allocated)
      const f = list[i]; if (!f.on || f.env * f.str < 0.12) continue;
      let dx = f.x - cx, dz = f.z - cz; dx -= Math.round(dx / T) * T; dz -= Math.round(dz / T) * T;
      const d = Math.hypot(dx, dz); if (d > 1900) continue;
      for (let k = 0; k < NW; k++) if (d < bs[k]) { for (let j = NW - 1; j > k; j--) { bs[j] = bs[j - 1]; best[j] = best[j - 1]; } bs[k] = d; best[k] = f; break; }
    }
    for (let k = 0; k < NW; k++) {
      const m = this.walls[k], f = best[k];
      if (!f) { m.visible = false; continue; }
      let dx = f.x - cx, dz = f.z - cz; dx -= Math.round(dx / T) * T; dz -= Math.round(dz / T) * T;
      const al = -(dx * f.dx + dz * f.dz) / (f.R * FR.KA), cr = (dx * f.dz - dz * f.dx) / (f.R * FR.KB), d = Math.sqrt(al * al + cr * cr);   // the camera, in the front's own frame
      const op = f.env * Math.min(1, f.str * 1.3) * smoothstep(0.8, 2.2, d) * smoothstep(1800, 1000, bs[k]);   // gone once you are in it; faint at the far end
      m.visible = op > 0.02; if (!m.visible) continue;
      m.position.set(cx + dx, 0, cz + dz); m.rotation.y = Math.atan2(f.dx, f.dz);
      m.scale.set(f.R, 120 + 90 * f.str, f.R);
      const u = m.material.uniforms; u.uOp.value = Math.min(0.8, op); u.uT.value = t; u.uFl.value = flash * 0.5;
      u.uCol.value.copy(stage.skyHorizon).multiplyScalar(0.2 + 0.08 * (1 - night)).lerp(stage.fog, 0.35); u.uHi.value.copy(stage.fog);
    }
  }
}
