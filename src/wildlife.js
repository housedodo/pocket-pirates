// More small life for a Caribbean sea (audit 2026-12-15, lane wildlife-events). Four things the sea did not have, all procedural, a few
// dozen triangles each, pooled, nothing solid, nothing to pick up, no sound (splashes are silent by design). Run by fauna.js.
//   frigatebird  one or two, very high, a black "M" on narrow wings that soars straight across and never flaps; over an island if one is near.
//   pelicans     three in a line, low over the swell, wings beating in bursts; one climbs, folds and plunges where a school of fish is milling.
//   manta        a dark wing-spread shape skimming the surface, which now and then leaps clear and comes down flat.
//   school       a dozen small silver fish milling at the surface in a slow ring, hopping now and then; the pelicans' target. (The omens use it.)
// Birds come and go, never appear (CANON 2026-12-10): each flies in from past the haze and out again. All of it is day and low dread:
// the frigatebird and pelicans stop below 0.4, the manta below 0.45, the school below 0.5 (the omens in systems/omens.js take over from there).
import * as THREE from 'three';
import { Builder } from './builder.js';
import { TILE } from './textures.js';
import { psxMaterial } from './psx.js';
import { sunModel } from './painted.js';
import { waveHeight } from './ocean.js';
import { clamp, smoothstep } from './util.js';
import { seaClear } from './seaclear.js';

const TAU = Math.PI * 2;
const rnd = (a, b) => a + Math.random() * (b - a);
const pick = (a) => a[Math.floor(Math.random() * a.length)];

// ---------------------------------------------------------------- shapes (all face +z; a wing is the right one, out along +x from the shoulder)
function mk(setup) { const b = new Builder(); b.doubleSided = true; b.darkSame = true; b.grime = 0; setup(b); return b.geometry(); }
const frigateBody = () => mk((b) => {
  b.blob(0, 0, 0.05, 0.1, 0.09, 0.42, '#15151a', TILE.white, 0.05, 2); b.blob(0, 0.02, 0.45, 0.07, 0.07, 0.09, '#1c1c22', TILE.white, 0.05, 3);
  b.box(0, -0.02, 0.62, 0.025, 0.025, 0.16, '#4a4a50');                                       // the hooked bill
  b.tri([0, 0, -0.3], [-0.16, 0, -1.25], [-0.04, 0, -0.5], '#15151a'); b.tri([0, 0, -0.3], [0.16, 0, -1.25], [0.04, 0, -0.5], '#15151a');   // the forked tail
});
const frigateWing = () => mk((b) => {
  b.quad([0, 0, 0.18], [0, 0, -0.18], [0.95, 0.14, -0.3], [0.9, 0.14, 0.16], '#17171c');       // forward and up, then back: the M
  b.quad([0.9, 0.14, 0.16], [0.95, 0.14, -0.3], [2.3, 0.0, -0.75], [2.1, 0.02, -0.3], '#1d1d23');
  b.tri([2.1, 0.02, -0.3], [2.3, 0.0, -0.75], [3.0, -0.08, -1.0], '#101014');
});
const pelicanBody = () => mk((b) => {
  b.blob(0, 0, 0, 0.3, 0.26, 0.7, '#6a5a48', TILE.white, 0.08, 4); b.blob(0, 0.3, 0.62, 0.1, 0.2, 0.12, '#e6dcc0', TILE.white, 0.05, 5);   // body, the neck drawn back
  b.blob(0, 0.42, 0.85, 0.13, 0.12, 0.17, '#eee4c8', TILE.white, 0.05, 6);
  b.box(0, 0.38, 1.3, 0.07, 0.06, 0.7, '#c8a860'); b.box(0, 0.3, 1.25, 0.1, 0.06, 0.5, '#a8803c');   // the great bill and its pouch
  b.box(0, -0.02, -0.8, 0.2, 0.04, 0.3, '#5a4c3c');
});
const pelicanWing = () => mk((b) => {
  b.quad([0, 0, 0.36], [0, 0, -0.34], [1.0, 0, -0.4], [1.0, 0, 0.3], '#7c6c5a');
  b.quad([1.0, 0, 0.3], [1.0, 0, -0.4], [2.0, -0.04, -0.3], [1.95, -0.04, 0.12], '#8a7a66');
  b.tri([1.95, -0.04, 0.12], [2.0, -0.04, -0.3], [2.5, -0.08, -0.34], '#2a2626');
});
const mantaBody = () => mk((b) => {
  b.blob(0, 0.04, 0, 0.36, 0.14, 0.7, '#26323f', TILE.white, 0.06, 2);
  for (const s of [-1, 1]) b.box(s * 0.24, 0.02, 0.85, 0.1, 0.05, 0.3, '#2e3c4a');          // the head fins
  b.box(0, 0.0, -1.3, 0.05, 0.04, 1.3, '#1f2a36');                                           // the tail
});
const mantaWing = () => mk((b) => { b.tri([0, 0.03, 0.55], [0, 0.03, -0.5], [1.9, 0.0, -0.05], '#2a3846'); b.tri([0, 0.0, 0.55], [0, 0.0, -0.5], [1.9, -0.02, -0.05], '#d8dcde'); });
const fishGeo = () => mk((b) => {
  b.tri([0, 0.02, 0.3], [-0.09, 0, -0.1], [0.09, 0, -0.1], '#a9bdca'); b.tri([-0.09, 0, -0.1], [0.09, 0, -0.1], [0, 0.03, -0.32], '#7f97a8');
  b.tri([0, 0.02, 0.3], [0, 0.1, -0.05], [0, 0, -0.1], '#5d7488');                           // the back fin: it is what shows at the surface
});

const _tmp = new THREE.Object3D();

// ---------------------------------------------------------------- a flier: a body and two wings, built once
export function winged(scene, bodyGeo, wingGeo, mat, scale) {
  const g = new THREE.Group(); g.rotation.order = 'YXZ'; g.scale.setScalar(scale); g.visible = false;
  const body = new THREE.Mesh(bodyGeo, mat), wR = new THREE.Mesh(wingGeo, mat), wL = new THREE.Mesh(wingGeo, mat);
  wL.scale.x = -1; g.add(body, wR, wL); scene.add(g);
  body.frustumCulled = wR.frustumCulled = wL.frustumCulled = false;
  return { g, wR, wL, body };
}
export const flap = (m, a) => { m.wR.rotation.z = a; m.wL.rotation.z = -a; };

// ---------------------------------------------------------------- the school
const NF = 18;
export class School {
  constructor(scene, mat) {
    this.mesh = new THREE.InstancedMesh(fishGeo(), mat, NF); this.mesh.frustumCulled = false; this.mesh.visible = false;
    this.mesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage); scene.add(this.mesh);
    this.f = Array.from({ length: NF }, (_, i) => ({ a: (i / NF) * TAU, r: rnd(1, 4.6), w: rnd(0.35, 0.7) * (i % 5 ? 1 : -0.6), ph: rnd(0, 6), hop: 0, yaw: 0, x: 0, z: 0 }));
    this.on = false; this.mode = 'mill'; this.cx = 0; this.cz = 0; this.vx = 0; this.vz = 0; this.age = 0; this.life = 0; this.sink = 1; this.hold = 0; this.faceK = 0;
  }
  /** a school milling at (x, z) for `life` seconds, then it swims off and goes down */
  start(x, z, life = 70) {
    this.on = true; this.mode = 'mill'; this.cx = x; this.cz = z; this.age = 0; this.life = life; this.sink = 1; this.faceK = 0;
    const a = rnd(0, TAU); this.vx = Math.sin(a) * 0.7; this.vz = Math.cos(a) * 0.7; this.mesh.visible = true;
  }
  /** all at once: every fish stops, turns to the ship and holds for `s` seconds; then all go down together (the omen) */
  face(s) { if (this.on && this.mode === 'mill') { this.mode = 'face'; this.hold = s; this.faceK = 0; } }
  stop() { this.on = false; this.mesh.visible = false; }
  update(dt, t, wave, ship) {
    if (!this.on) return;
    this.age += dt;
    const sx = ship.pos.x, sz = ship.pos.z, d0 = Math.hypot(this.cx - sx, this.cz - sz);
    if (this.mode === 'mill') {
      this.cx += this.vx * dt; this.cz += this.vz * dt;
      this.sink = Math.max(0, this.sink - dt / 1.5);
      if (this.age > this.life || d0 < 14) this.mode = 'leave';
    } else if (this.mode === 'leave') {   // it bolts away from the ship, spreading, and goes down
      const ux = (this.cx - sx) / (d0 || 1), uz = (this.cz - sz) / (d0 || 1);
      this.cx += ux * 6 * dt; this.cz += uz * 6 * dt; this.sink += dt / 5; if (this.sink >= 1) return this.stop();
    } else if (this.mode === 'face') {
      this.faceK = Math.min(1, this.faceK + dt / 0.25); this.hold -= dt;
      if (this.hold <= 0) this.mode = 'dive';
    } else if (this.mode === 'dive') {   // all of them, in the same instant
      this.sink = 1; this.mode = 'gone'; this.mesh.visible = false; return;
    }
    const sp = this.mode === 'leave' ? 3 : 1, still = this.mode === 'face';
    for (let i = 0; i < NF; i++) {
      const f = this.f[i];
      if (!still) {
        f.a += f.w * sp * dt; f.ph += dt;
        const br = 1 + 0.25 * Math.sin(this.age * 0.4 + f.ph * 0.3) + (this.mode === 'leave' ? (this.age % 9) * 0.1 : 0);
        f.x = this.cx + Math.cos(f.a) * f.r * br; f.z = this.cz + Math.sin(f.a) * f.r * br * 0.8;
        const tx = -Math.sin(f.a) * Math.sign(f.w), tz = Math.cos(f.a) * 0.8 * Math.sign(f.w); f.yaw = Math.atan2(tx, tz);
        f.hop = Math.max(0, f.hop - dt * 2.4); if (f.hop === 0 && this.mode === 'mill' && Math.random() < dt * 0.05) f.hop = 1;
      } else { const want = Math.atan2(sx - f.x, sz - f.z); let dy = want - f.yaw; dy -= TAU * Math.round(dy / TAU); f.yaw += dy * this.faceK; }
      const hop = Math.sin(f.hop * Math.PI) * 0.45;
      _tmp.position.set(f.x, waveHeight(f.x, f.z, t, wave) + 0.08 + hop - this.sink * 1.6, f.z);
      _tmp.rotation.set(still ? 0 : (f.hop > 0 ? -0.5 + f.hop : 0), f.yaw, 0, 'YXZ');
      _tmp.scale.setScalar(this.sink >= 0.98 ? 0.0001 : 1.4); _tmp.updateMatrix();
      this.mesh.setMatrixAt(i, _tmp.matrix);
    }
    this.mesh.instanceMatrix.needsUpdate = true;
  }
}

// ---------------------------------------------------------------- the lot
const FAC = { home: 1, free: 1, reef: 1, lantern: 0.8, crown: 0.5, drowned: 0.25 };

export class Wildlife {
  constructor(scene, world, fauna) {
    this.world = world; this.fauna = fauna;
    this.mat = psxMaterial({ vertexColors: true, side: THREE.DoubleSide, key: 'Wl' });   // the fish: as they were, dark shapes
    const sunMat = sunModel(psxMaterial({ vertexColors: true, side: THREE.DoubleSide, key: 'Wl' }));   // the birds and the manta: lit by the sun
    this.frig = Array.from({ length: 2 }, () => winged(scene, frigateBody(), frigateWing(), sunMat, 2.3));
    this.pel = Array.from({ length: 3 }, () => winged(scene, pelicanBody(), pelicanWing(), sunMat, 1.5));
    this.manta = winged(scene, mantaBody(), mantaWing(), sunMat, 2.3);
    this.school = new School(scene, this.mat);
    this.fRun = null; this.pRun = null; this.mRun = null;
    this.fT = rnd(40, 90); this.pT = rnd(60, 120); this.mT = rnd(80, 150);
  }

  /** is a line of open water: nothing within the margin of the ship's side, and nothing solid there (RULES 24c) */
  clear(x, z, r) { return seaClear(this.world, x, z, r); }

  /** dev and tests: 'frigate' | 'pelican' | 'manta' | 'school' now, wherever the ship is (the open-water checks are kept) */
  force(kind, ctx) {
    if (!ctx) return false;
    if (kind === 'frigate') return this.startFrigate(ctx, true);
    if (kind === 'pelican') return this.startPelicans(ctx, true);
    if (kind === 'manta') return this.startManta(ctx, true);
    if (kind === 'school') { const s = this.spotNear(ctx, 24, 40, 12); if (s) { this.school.start(s[0], s[1], 90); return true; } return false; }
    return false;
  }
  spotNear(ctx, a, b, r) {
    const { ship } = ctx;
    for (let k = 0; k < 10; k++) {
      const th = ship.heading + rnd(-1.3, 1.3) + (k % 2 ? Math.PI : 0) * 0, d = rnd(a, b);
      const x = ship.pos.x + Math.sin(th) * d, z = ship.pos.z - Math.cos(th) * d;
      if (this.clear(x, z, r)) return [x, z];
    }
    return null;
  }

  startFrigate(ctx, force) {
    const { ship } = ctx; let tx = ship.pos.x, tz = ship.pos.z, bd = 260;
    for (const isl of this.world.islands.values()) { const q = Math.hypot(isl.desc.x - tx, isl.desc.z - tz); if (q < bd) { bd = q; tx = isl.desc.x; tz = isl.desc.z; } }   // over the nearest island if one is by
    if (bd >= 260) { const a = ship.heading + rnd(-1, 1); tx += Math.sin(a) * 60; tz -= Math.cos(a) * 60; }
    const th = rnd(0, TAU), ux = Math.sin(th), uz = -Math.cos(th), L = 190;
    this.fRun = { x0: tx - ux * L, z0: tz - uz * L, ux, uz, s: 0, len: L * 2, v: rnd(8, 11), n: force || Math.random() < 0.4 ? 2 : 1, y: rnd(30, 40), ph: rnd(0, 6) };
    return true;
  }
  startPelicans(ctx, force) {
    const { ship } = ctx;
    const sp = this.spotNear(ctx, 40, 90, 22); if (!sp) return false;
    const th = rnd(0, TAU), ux = Math.sin(th), uz = -Math.cos(th), L = 170;
    this.school.start(sp[0], sp[1], 95);
    // the line runs through the school's place, from out of sight to out of sight
    this.pRun = { x0: sp[0] - ux * L, z0: sp[1] - uz * L, ux, uz, s: 0, len: L * 2, v: rnd(8, 10), plunge: L - 4, t: 0, tgx: sp[0], tgz: sp[1],
      b: this.pel.map((_, i) => ({ d: i * 9, lat: i === 0 ? 0 : (i % 2 ? 1 : -1) * 2.5 * i, st: 'fly', st0: 0, ph: rnd(0, 6) })) };
    return true;
  }
  startManta(ctx, force) {
    const sp = this.spotNear(ctx, 24, 48, 16); if (!sp) return false;
    const th = rnd(0, TAU);
    this.mRun = { x: sp[0], z: sp[1], yaw: th, t: 0, leap: -1, glide: rnd(7, 11), v: rnd(2.5, 3.5), did: 0 };
    return true;
  }

  update(dt, t, ctx) {
    const { ship, dread, wave } = ctx, hour = ctx.sched ? ctx.sched.hour : 12, day = hour > 7 && hour < 18;
    const fac = FAC[ctx.faction] != null ? FAC[ctx.faction] : 1;
    this.school.update(dt, t, wave, ship);
    if (!this.fauna.quiet && day && dt > 0) {
      if (dread < 0.4) {
        if (!this.fRun) { this.fT -= dt * fac; if (this.fT <= 0) { this.fT = rnd(110, 220); if (Math.random() < 0.7) this.startFrigate(ctx); } }
        if (!this.pRun) { this.pT -= dt * fac; if (this.pT <= 0) { this.pT = rnd(150, 300); if (Math.random() < 0.6 && !this.school.on) this.startPelicans(ctx); else this.pT = 30; } }
      }
      if (dread < 0.45 && !this.mRun) { this.mT -= dt * fac; if (this.mT <= 0) { this.mT = rnd(160, 320); if (Math.random() < 0.6) this.startManta(ctx); } }
      if (dread < 0.5 && !this.school.on && !this.pRun) { this.sT = (this.sT == null ? rnd(60, 140) : this.sT) - dt * fac; if (this.sT <= 0) { this.sT = rnd(140, 280); if (Math.random() < 0.5) this.force('school', ctx); } }
    }
    this.tickFrigate(dt, t, ctx); this.tickPelicans(dt, t, ctx); this.tickManta(dt, t, ctx);
  }

  tickFrigate(dt, t, ctx) {
    const R = this.fRun; if (!R) { for (const m of this.frig) m.g.visible = false; return; }
    R.s += R.v * dt;
    const { ship, dread } = ctx;
    const off = (R.s * 0.9) % 1e9;
    if (R.s > R.len || (dread >= 0.5)) { this.fRun = null; for (const m of this.frig) m.g.visible = false; return; }   // gone past the haze; a rising dread sends it off at once
    this.frig.forEach((m, i) => {
      if (i >= R.n) { m.g.visible = false; return; }
      const s = R.s - i * 22, x = R.x0 + R.ux * s + -R.uz * i * 14, z = R.z0 + R.uz * s + R.ux * i * 14;
      m.g.visible = s > 0;
      const y = R.y + Math.sin(t * 0.21 + R.ph + i) * 1.6 + i * 3;
      m.g.position.set(x, y, z); m.g.rotation.set(0.04 * Math.sin(t * 0.4 + i), Math.atan2(R.ux, R.uz) + 0.06 * Math.sin(t * 0.17 + i), 0.16 * Math.sin(t * 0.23 + R.ph + i));   // it banks a little and never flaps
      const k = 0.1 * Math.sin(t * 0.5 + i); flap(m, k);
    });
  }

  tickPelicans(dt, t, ctx) {
    const R = this.pRun; if (!R) { for (const m of this.pel) m.g.visible = false; return; }
    R.s += R.v * dt; R.t += dt;
    const { ship, wave, dread } = ctx;
    if (R.s - 30 > R.len || dread >= 0.5) { this.pRun = null; for (const m of this.pel) m.g.visible = false; return; }
    const yaw = Math.atan2(R.ux, R.uz);
    this.pel.forEach((m, i) => {
      const B = R.b[i], s = R.s - B.d;
      m.g.visible = s > 0 && B.st !== 'under';
      const x = R.x0 + R.ux * s + -R.uz * B.lat, z = R.z0 + R.uz * s + R.ux * B.lat, w = waveHeight(x, z, t, wave);
      let y = w + 2.4 + Math.sin(t * 0.8 + B.ph) * 0.35, pitch = 0, fold = 0, fl = Math.sin(t * 2.4 + B.ph) * 0.1;
      // the lead one dives where the school is (the other two glide on); a second one follows it down later
      const dive = (i === 0 || (i === 2 && R.t > 12)) && B.st === 'fly' && s > R.plunge - 6 && s < R.plunge + 40 && Math.hypot(x - R.tgx, z - R.tgz) < 24 && !B.done;
      if (dive) { B.st = 'climb'; B.st0 = R.t; B.done = true; }
      const u = R.t - B.st0;
      if (B.st === 'climb') { y = w + 2.4 + 6 * smoothstep(0, 1.3, u); pitch = -0.25; fl = Math.sin(t * 7 + B.ph) * 0.5; if (u > 1.5) { B.st = 'fall'; B.st0 = R.t; } }
      else if (B.st === 'fall') { const k = u / 0.55; y = w + 8.4 - 9.6 * k * k; pitch = 1.1; fold = 1; if (y <= w + 0.1) { B.st = 'under'; B.st0 = R.t; this.fauna.splash(x, z, wave, t, 1.3); } }
      else if (B.st === 'under') { m.g.visible = false; if (u > 1.7) { B.st = 'rise'; B.st0 = R.t; this.fauna.splash(x, z, wave, t, 0.8); } }
      else if (B.st === 'rise') { y = w + 0.3 + 2.1 * smoothstep(0, 2.2, u); pitch = -0.2; fl = Math.sin(t * 8 + B.ph) * 0.55; m.g.visible = s > 0; if (u > 2.4) B.st = 'fly'; }
      else if ((R.s * 0.37 + i * 2.1) % 6 < 1.3) fl = Math.sin(t * 6.5 + B.ph) * 0.45;   // a burst of beats, then a long glide
      m.g.position.set(x, y, z); m.g.rotation.set(pitch, yaw, Math.sin(t * 0.6 + B.ph) * 0.06);
      flap(m, fold ? -1.35 : fl);
    });
  }

  tickManta(dt, t, ctx) {
    const R = this.mRun, M = this.manta; if (!R) { M.g.visible = false; return; }
    const { wave, ship, dread } = ctx;
    R.t += dt; R.x += Math.sin(R.yaw) * R.v * dt; R.z -= Math.cos(R.yaw) * R.v * dt;
    if (R.t > R.glide + 5 || dread >= 0.5 || Math.hypot(R.x - ship.pos.x, R.z - ship.pos.z) > 160) { this.mRun = null; M.g.visible = false; return; }
    if (R.leap < 0 && R.t > R.glide) { R.leap = 0; R.v = 4.5; }
    const w = waveHeight(R.x, R.z, t, wave);
    let y = w - 0.05, roll = Math.sin(t * 0.9) * 0.06, pitch = 0, fl = Math.sin(t * 2.2) * 0.12;
    if (R.leap >= 0) {
      R.leap += dt; const k = R.leap / 1.9;
      if (k < 1) { y = w + 4.2 * 4 * k * (1 - k) - 0.05; pitch = -0.5 + k * 0.9; roll = k * 1.6 * (R.dir || (R.dir = Math.random() < 0.5 ? 1 : -1)); fl = Math.sin(R.leap * 11) * 0.55; }
      else if (!R.did) { R.did = 1; this.fauna.splash(R.x, R.z, wave, t, 1.6); this.fauna.splash(R.x + 2.5, R.z, wave, t, 1.0); }
    }
    M.g.visible = true; M.g.position.set(R.x, y, R.z); M.g.rotation.set(pitch, R.yaw, roll); flap(M, fl);
  }
}
