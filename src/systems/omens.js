// Omens (audit 2026-12-15, lane wildlife-events). Six small wrong things for the empty parts of the sea, all seen and none said:
// no caption, no Mara line, no log entry, no sound (RULES 1, 8, 25). Each is a thing the player can read the bright way first.
//   school   a school of fish at the surface (the one pelicans dive on) all turns to face the ship, stops, and goes down in the same instant.
//   horizon  a stretch of the sea's edge stands a hair too high for ten seconds: a dim low band lifts above the true line, then settles.
//   glitter  at night, with the moon down, a long path of moon-glints lies on the water leading to a bare sky.
//   hung     four or five gulls (crows past 0.5) come in out of the haze, stop dead in the air with their wings set, all one way, and wait.
//   gull     far off, a ship that is the Gull (her hull, her rig) lies still with her bow to you; it is gone if you come on or look away.
//   still    for six seconds every bird, fish and beast in view keeps the pose it had (fauna.stillT), and then all go on.
// The Averted, the holding and mirror sails, the ghost wake and the follower are other things: no omen starts while any of them is up.
// Rarity: none before dread 0.25 and none in home water below 0.45; only on open sea (90 from a shore); a quiet of 7 minutes at 0.25
// shrinking to 3 at 0.9 between two of them, and then about one chance in fifty each second; the same one never twice running.
// Never in the demo (main.js gates the call). Nothing is saved: they are ambient, not story (the first of each is not a flag).
// Dev: __game.omen('school' | 'horizon' | 'glitter' | 'hung' | 'gull' | 'still') forces one now; no argument lists them and what is up.
import * as THREE from 'three';
import { rt, G } from '../core/runtime.js';
import { scene, camera } from '../core/engine.js';
import { psxMaterial, U } from '../psx.js';
import { tod } from '../daynight.js';
import { waveHeight } from '../ocean.js';
import { clamp, smoothstep, lerp } from '../util.js';
import { birdModel } from '../fauna.js';
import { winged, flap } from '../wildlife.js';
import { uncannyInfo } from './uncanny.js';
import { avertedState } from './averted.js';

const TAU = Math.PI * 2;
const rnd = (a, b) => a + Math.random() * (b - a);
export const OMEN_NAMES = ['school', 'horizon', 'glitter', 'hung', 'gull', 'still'];
const BAND = { school: [0.3, 0.9], horizon: [0.25, 1], glitter: [0.35, 1], hung: [0.3, 0.9], gull: [0.45, 1], still: [0.3, 1] };

let cur = null;            // the one that is up: { name, t, ... , tick(dt, c) -> false when over }
let cool = 150;            // s until the next may roll
let last = '';
let acc = 0;               // for the roll
const ctxOf = () => ({ ship: G.ship });
const fogFar = () => clamp((scene.fog && scene.fog.far) || 250, 120, 320);
const openAt = (x, z, r = 90) => !(G.world && G.world.nearest(x, z, r));
const awayFromHome = (d) => { const t0 = G.world && G.world.desc && G.world.desc(0, -1); return !t0 || Math.hypot(G.ship.pos.x - t0.x, G.ship.pos.z - t0.z) > 420 || d >= 0.45; };

// ---------------------------------------------------------------- horizon: a low dim wall just beyond the haze, on one arc
let HZ = null;
function horizon() {
  if (HZ) return HZ;
  const geo = new THREE.CylinderGeometry(1, 1, 1, 18, 1, true, -0.55, 1.1);
  const mat = new THREE.MeshBasicMaterial({ color: 0x405868, transparent: true, opacity: 0, depthWrite: false, side: THREE.DoubleSide, fog: false });
  HZ = new THREE.Mesh(geo, mat); HZ.visible = false; HZ.frustumCulled = false; HZ.renderOrder = 1; scene.add(HZ);
  return HZ;
}
function startHorizon() {
  const s = G.ship, m = horizon(), R = fogFar() * 0.94;
  const off = rnd(-0.7, 0.7), a = s.heading + off;
  cur = { name: 'horizon', t: 0, dur: 17, R, yaw: Math.atan2(Math.sin(a), -Math.cos(a)), h: rnd(5, 8) };
  m.scale.set(R, cur.h, R); m.visible = true;
  if (scene.fog) m.material.color.copy(scene.fog.color).multiplyScalar(0.5).lerp(new THREE.Color(0x24384a), 0.3);
  return true;
}
function tickHorizon(dt, c) {
  const m = HZ, s = G.ship, k = Math.min(c.t / 5, (c.dur - c.t) / 5, 1);
  if (k <= 0 && c.t > 1) { m.visible = false; return false; }
  m.position.set(s.pos.x, -0.5 + c.h * 0.5, s.pos.z); m.rotation.y = c.yaw;
  m.material.opacity = 0.42 * smoothstep(0, 1, Math.max(0, k)) * (0.9 + 0.1 * Math.sin(c.t * 1.7));
  return true;
}

// ---------------------------------------------------------------- glitter: a moon path with no moon
const NG = 22;
let GL = null;
function glitter() {
  if (GL) return GL;
  const geo = new THREE.PlaneGeometry(1, 1).rotateX(-Math.PI / 2);
  const mat = new THREE.MeshBasicMaterial({ color: 0xcfe0ea, transparent: true, opacity: 0, depthWrite: false, fog: true, side: THREE.DoubleSide });
  const im = new THREE.InstancedMesh(geo, mat, NG); im.frustumCulled = false; im.visible = false; im.renderOrder = 1; im.instanceMatrix.setUsage(THREE.DynamicDrawUsage); scene.add(im);
  GL = { im, mat, ph: Array.from({ length: NG }, () => rnd(0, 20)), o: new THREE.Object3D() };
  return GL;
}
const moonDown = () => tod.night > 0.7 && tod.moonElev < 0.02;
function startGlitter() {
  const g = glitter(); g.im.visible = true;
  cur = { name: 'glitter', t: 0, dur: 36, yaw: G.ship.heading + rnd(-0.7, 0.7) };
  return true;
}
function tickGlitter(dt, c) {
  const g = GL, s = G.ship, k = Math.min(c.t / 6, (c.dur - c.t) / 7, 1);
  if (k <= 0 && c.t > 1) { g.im.visible = false; return false; }
  g.mat.opacity = 0.62 * smoothstep(0, 1, Math.max(0, k));
  const ux = Math.sin(c.yaw), uz = -Math.cos(c.yaw), far = fogFar(), t = U.uTime.value, wv = U.uWave.value;
  for (let i = 0; i < NG; i++) {
    const f = i / (NG - 1), d = 45 + f * (far * 0.85), lat = Math.sin(c.t * 0.5 + g.ph[i]) * (1 + f * 5);
    const x = s.pos.x + ux * d - uz * lat, z = s.pos.z + uz * d + ux * lat;
    const on = 0.5 + 0.5 * Math.sin(c.t * 2.1 + g.ph[i] * 3.7); const sc = on > 0.35 ? on : 0.0001;   // each glint comes and goes
    g.o.position.set(x, waveHeight(x, z, t, wv) + 0.35, z); g.o.rotation.set(0, c.yaw, 0);
    g.o.scale.set((0.8 + f * 2.2) * sc, 1, (2 + f * 9) * sc); g.o.updateMatrix(); g.im.setMatrixAt(i, g.o.matrix);
  }
  g.im.instanceMatrix.needsUpdate = true;
  return true;
}

// ---------------------------------------------------------------- hung: gulls that stop in the wind
let HG = null;
const NH = 5;
function hung(kind) {
  HG = HG || {};
  if (HG[kind]) return HG[kind];
  const bm = birdModel(kind), mat = psxMaterial({ vertexColors: true, side: THREE.DoubleSide, key: 'Om' + kind });
  return (HG[kind] = Array.from({ length: NH }, () => winged(scene, bm.bodyGeo, bm.wingGeo, mat, 1.5)));
}
function startHung() {
  const s = G.ship, kind = rt.dread > 0.5 ? 'crow' : 'gull', pool = hung(kind);
  const a = s.heading + rnd(-0.5, 0.5), dist = rnd(42, 62), cx = s.pos.x + Math.sin(a) * dist, cz = s.pos.z - Math.cos(a) * dist;
  if (!openAt(cx, cz, 50)) return false;
  const inA = rnd(0, TAU), ux = Math.sin(inA), uz = Math.cos(inA), face = rnd(0, TAU);
  cur = { name: 'hung', t: 0, kind, pool, st: 'in', hold: rnd(10, 14), face, ux, uz,
    b: pool.map((m, i) => { const tx = cx + (i - 2) * rnd(5, 8) + rnd(-3, 3), tz = cz + rnd(-8, 8), ty = rnd(9, 13);
      return { tx, ty, tz, x: tx + ux * (170 + i * 9), y: ty + 6, z: tz + uz * (170 + i * 9), v: rnd(13, 16), ph: rnd(0, 6) }; }) };
  return true;
}
function tickHung(dt, c, t) {
  const s = G.ship; let allHung = true, allGone = true;
  c.pool.forEach((m, i) => {
    const b = c.b[i];
    if (c.st === 'in') {
      const dx = b.tx - b.x, dy = b.ty - b.y, dz = b.tz - b.z, d = Math.hypot(dx, dy, dz), sp = b.v * clamp(d / 40, 0, 1);
      if (d > 0.4) { const k = Math.min(1, sp * dt / d); b.x += dx * k; b.y += dy * k; b.z += dz * k; }
      m.g.rotation.set(0, Math.atan2(dx, dz), 0);
      flap(m, Math.sin(t * 9 + b.ph) * 0.55 * clamp(sp / b.v, 0, 1) + 0.0);
      if (d > 0.6) allHung = false;
    } else if (c.st === 'hang') { m.g.rotation.set(0, c.face, 0); flap(m, 0.06); }   // wings set and level, no bob, no beat
    else { b.x += Math.sin(c.out[i]) * 15 * dt; b.z += Math.cos(c.out[i]) * 15 * dt; b.y += 2.5 * dt; m.g.rotation.set(0, c.out[i], 0); flap(m, Math.sin(t * 9 + b.ph) * 0.55); }
    m.g.visible = true; m.g.position.set(b.x, b.y, b.z);
    if (Math.hypot(b.x - s.pos.x, b.z - s.pos.z) < 170) allGone = false;
  });
  if (c.st === 'in' && allHung) { c.st = 'hang'; c.t0 = c.t; }
  else if (c.st === 'hang' && (c.t - c.t0 > c.hold || c.b.some((b) => Math.hypot(b.x - s.pos.x, b.z - s.pos.z) < 14))) {
    c.st = 'out'; c.out = c.b.map((b) => Math.atan2(b.x - s.pos.x, b.z - s.pos.z) + rnd(-0.3, 0.3));
  }
  if ((c.st === 'out' && allGone) || c.t > 150) { for (const m of c.pool) m.g.visible = false; return false; }
  return true;
}

// ---------------------------------------------------------------- gull: the Gull, far off, bow to you
let GS = null;
function startGull() {
  const s = G.ship, far = fogFar(), D = clamp(far * 0.7, 130, 210), a = s.heading + (Math.random() < 0.5 ? -1 : 1) * rnd(0.25, 0.6);
  const x = s.pos.x + Math.sin(a) * D, z = s.pos.z - Math.cos(a) * D;
  if (!openAt(x, z, 60) || !s.root) return false;
  const g = s.root.clone(true), kill = [];
  const mat = new THREE.MeshBasicMaterial({ color: 0x1a1f24, transparent: true, opacity: 0, depthWrite: false, fog: true });
  g.traverse((o) => { if (o.isLight || o.isSprite || o.isPoints || o.isLine) kill.push(o); else if (o.isMesh) { o.material = mat; o.castShadow = false; } });
  for (const o of kill) o.parent && o.parent.remove(o);
  g.rotation.set(0, -Math.atan2(s.pos.x - x, -(s.pos.z - z)), 0); g.visible = true; scene.add(g);
  GS = { g, mat };
  cur = { name: 'gull', t: 0, dur: 38, x, z, D, away: 0 };
  return true;
}
function tickGull(dt, c) {
  const s = G.ship, d = Math.hypot(c.x - s.pos.x, c.z - s.pos.z), vis = inViewXZ(c.x, c.z);
  c.away = vis ? Math.max(0, c.away - dt) : c.away + dt;
  const out = c.t > c.dur || d < c.D * 0.62 || c.away > 2.5;
  c.f = clamp((c.f || 0) + (out ? -dt / 2 : dt / 9), 0, 1);
  if (out && c.f <= 0) { scene.remove(GS.g); GS.mat.dispose(); GS = null; return false; }
  GS.g.position.set(c.x, waveHeight(c.x, c.z, U.uTime.value, U.uWave.value) - 0.25, c.z);
  GS.mat.opacity = 0.55 * c.f;   // she lies as the haze lets her; still, never rolling
  return true;
}
const _v = new THREE.Vector3();
function inViewXZ(x, z) { _v.set(x, 4, z).project(camera); return _v.z < 1 && Math.abs(_v.x) < 1.1; }

// ---------------------------------------------------------------- still: every animal keeps its pose
function startStill() {
  const f = G.fauna; if (!f || f.stillT > 0) return false;
  if (!(f.nearBird < 110 || f.wild.school.on || f.wild.mRun || f.wild.pRun || f.wild.fRun)) return false;
  f.stillT = rnd(5, 8); cur = { name: 'still', t: 0, dur: 9 }; return true;
}

// ---------------------------------------------------------------- scheduler
const STARTS = {
  school: () => { const f = G.fauna; if (!f || f.wild.school.on || tod.night > 0.5) return false; if (!f.wild.force('school', ctxOf())) return false; cur = { name: 'school', t: 0, face: false }; return true; },
  horizon: startHorizon, glitter: startGlitter, hung: startHung, gull: startGull, still: startStill,
};
const eligible = (n) => {
  const d = rt.dread || 0, B = BAND[n];
  if (d < B[0] || d > B[1]) return false;
  if (n === 'glitter') return moonDown();
  if (n === 'horizon' || n === 'gull') return tod.night < 0.6;
  if (n === 'hung') return tod.night < 0.5;
  return true;
};
function quiet(ctx) {
  const s = G.ship;
  return !!rt.modal || (G.eventQuiet && G.eventQuiet()) || !!rt.edge || (G.sighting && G.sighting.active) || rt.lostK > 0.01 || !!rt.boat || (rt.glass || 0) > 0.2
    || (rt.follow || 0) > 0.05 || !!avertedState() || !!(uncannyInfo().sail || uncannyInfo().wake != null) || (ctx && ctx.quiet) || !s;
}
function end() {
  const d = rt.dread || 0; last = cur ? cur.name : last; cur = null;
  cool = lerp(420, 180, smoothstep(0.25, 0.9, d)) * rnd(0.8, 1.3);
}

/** main.js, once a frame (full game, live): ctx { dt, quiet } */
export function omenTick(ctx) {
  const dt = ctx.dt, t = (rt.tNow || 0);
  if (window.__game && !window.__game.omen) window.__game.omen = omenDev;
  if (!G.ship || !G.world || !(dt > 0)) return;
  if (cur) {
    cur.t += dt;
    let on = true;
    if (cur.name === 'school') {
      const sc = G.fauna.wild.school;
      if (!cur.face && cur.t > 6) { sc.face(rnd(7, 10)); cur.face = true; }
      on = sc.on && cur.t < 120;
    } else if (cur.name === 'horizon') on = tickHorizon(dt, cur);
    else if (cur.name === 'glitter') on = tickGlitter(dt, cur);
    else if (cur.name === 'hung') on = tickHung(dt, cur, t);
    else if (cur.name === 'gull') on = tickGull(dt, cur);
    else if (cur.name === 'still') on = cur.t < cur.dur && G.fauna.stillT > 0;
    if (!on || rt.edge) { if (rt.edge) abort(); end(); }
    return;
  }
  cool -= dt; if (cool > 0 || quiet(ctx)) return;
  acc += dt; if (acc < 1) return; acc = 0;
  if (Math.random() > 0.02 || !awayFromHome(rt.dread || 0) || !openAt(G.ship.pos.x, G.ship.pos.z)) return;
  const opts = OMEN_NAMES.filter((n) => n !== last && eligible(n));
  while (opts.length) { const n = opts.splice(Math.floor(Math.random() * opts.length), 1)[0]; if (STARTS[n]()) return; }
}
function abort() {   // the Edge begins: put everything away
  if (HZ) HZ.visible = false; if (GL) GL.im.visible = false; if (GS) { scene.remove(GS.g); GS.mat.dispose(); GS = null; }
  if (HG) for (const k of Object.keys(HG)) for (const m of HG[k]) m.g.visible = false;
  if (G.fauna) { G.fauna.stillT = 0; G.fauna.wild.school.stop(); }
}
function omenDev(name) {
  if (!name) return { names: OMEN_NAMES, up: cur ? cur.name : null, cool: Math.round(cool) };
  if (name === 'off') { abort(); cur = null; return true; }
  if (!G.ship || !STARTS[name]) return false;
  if (cur) { abort(); cur = null; }
  return !!STARTS[name]();
}
