// The Edge (owner's sequence, 2026-11-12; played, not watched, since 2026-11-16; a hole since 2026-12-10): once, the first time
// the ship reaches the deepest dread (stage 5) on open water, white mist comes down, and when it lifts there is a hole in the sea
// ahead, round and far wider than any harbour (800 across): the sea pours over its rim on every side into nothing, and out of it
// and over it stand things far too big, none of them the right way up, in which red points open now and then. The helm answers.
// The sea pulls: a current in towards the rim, weak far out and very strong at it, that can be worked against. Going round the
// rim brings each thing out of the dark in turn; a second look is never quite the first. Two ways out: over the rim (white mist,
// then you wake off Tama as after the waking: owner 2026-11-18, "Over the Edge"; Mara says one thing, once, and never speaks of
// it again) or out against the current (the hole goes back into the mist behind you, and the Edge is gone for the voyage:
// `state.story.edge` is set when it starts and never cleared). The waking clock holds while it runs (abyss.js). Nothing explains
// it, nothing marks it. Full game only. The look is systems/edgeworld.js.
import * as THREE from 'three';
import { rt } from '../core/runtime.js';
import { EDGE_ON } from '../core/config.js';
import { state } from '../core/state.js';
import { renderer, ocean, scene, camera, post } from '../core/engine.js';
import { buildEdgeWorld, disposeEdgeWorld, eyesTick } from './edgeworld.js';
import { fixedWrecks } from './wrecks.js';
import { groupSpots } from './shallows.js';
import { MEGA } from './megaliths.js';
import { DEEP } from './deepforms.js';
import { HAVEN_AT, HESK_LIGHT } from '../landmarks.js';
import { CELL } from '../world.js';
import { waveHeight, WATER } from '../ocean.js';
import { U, psxMaterial } from '../psx.js';

// ---- tuning (game seconds and world units; the ship makes about 9 on a beam reach in a fair wind, 11 at best, 2.6 under oars).
// These need the owner's hands: the headless browser cannot judge how hard the pull feels.
export const EDGE = {
  AHEAD: 240,        // how far ahead the rim is met (about 20 s to it under full sail)
  HOLE_R: 400,       // the hole's radius (owner 2026-12-10: at least a minute from one side to the other; 800 across is 73 s at
                     // the Gull's best speed). It is round and has a far side: going round the rim is 2500, about four minutes
  SWALLOW: 120,      // an island whose shore comes this close to the rim is gone while the Edge runs (and solid to nothing)
  PULL_R: 340,       // how far out from the rim the sea pulls at all
  EXIT_D: 390,       // past this the hole has gone back into the mist: out
  C_FAR: 1.3,        // the broad part of the pull: (1 - d/PULL_R)^1.5 of this (softer since 2026-11-18, owner: it was too strong)
  C_EDGE: 3.6,       // the steep part: (1 - d/PULL_R)^3 of this. About 2 at 100 out, 3 at 50, 4 at 20: close-hauled away from the rim
                     // gets out from almost anywhere until the last stretch; oars get out from where the rim is met. With no sail and
                     // no oars the drift in takes about four minutes. (Was 2.5 and 8: every voyage went over.)
  HUNGER: 0.35,      // the steep part grows by this much...
  T_HUNGER: [200, 360],   // ...between these times: the longer it is played, the closer it draws
  MIST_IN: 3.5,      // white mist comes down first; the hole is there when it lifts (the islands it swallows go behind the mist)
  RAMP: 16,          // the pull comes up slowly over the first seconds (smoother: owner 2026-11-18)
  FADE_IN: 14,       // the dark and what stands in it come out of the mist
  REVEAL: [0.95, 1.7],// a thing is clear while it is within the first angle (radians, seen from the middle) of straight across
                     // from the ship, gone past the second: going round the rim brings each thing out of the dark in turn
  OVER_D: 4,         // this close, the ship is over
  LOOK_T: 4,         // seconds a thing must be looked at before it can be different the next time
  AWAY_T: 2,         // and seconds it must be out of sight before it is
  PILLAR_REF: 420,   // a pillar this far from the ship has the size it was built at; each is scaled with its distance
  HUSH: 0.85,        // how far the sound goes at the rim (none at PULL_R)
  REWIND: 180,       // after the mist, the ship is this far back from where the rim was
};

const smooth = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
const MIST = new THREE.Color('#e8eef0');
rt.edge = null;          // the running sequence (see start)
rt.edgeHush = 0;         // 0..1: how far the sound goes away (main.js hands it to audio.hush)

/** which way a voyage left the Edge: 'over', 'out', or null if it has not met it. Saves from before 2026-11-16 met only the
 *  watched sequence, which always went over. The Table reads it for its drawing (CANON 2026-11-18). */
export const edgeWay = (st = state) => st.story.edgeWay || (st.story.edge !== undefined ? 'over' : null);

/** Mara, once, when you wake off Tama after going over (a draft for the writer, WRITER_TODO 4.6); null after the first time */
export function edgeWokeLine(st = state) {
  if (st.story.edgeWoke) return null;
  st.story.edgeWoke = 1;
  return 'You slept the whole way home, Captain. Kicked like someone falling.';
}

/** the current at local distance d out from the rim: how fast it runs towards the middle */
export function edgePull(e, d) {
  const u = clamp(d / EDGE.PULL_R, 0, 1), h = 1 + EDGE.HUNGER * smooth(EDGE.T_HUNGER[0], EDGE.T_HUNGER[1], e.t);
  const v = d <= 0 ? EDGE.C_EDGE * h + EDGE.C_FAR : (EDGE.C_FAR * (1 - u) ** 1.5 + EDGE.C_EDGE * h * (1 - u) ** 3);
  return v * smooth(0, EDGE.RAMP, e.t);
}

/** start it now (dev: __game.edge()); the trigger below calls this once a voyage. run: a saved run to pick up again.
 *  The hole's middle is AHEAD + HOLE_R straight ahead of the ship (or at: [x, z], the place clearFor chose) */
export function startEdge(ship, fadeEl, run = null, at = null) {
  if (rt.edge) return false;
  const R = EDGE.HOLE_R, h = run ? run.h : ship.heading, f = [Math.sin(h), -Math.cos(h)], r = [Math.cos(h), Math.sin(h)];
  let c = run ? run.c : at;
  if (!c && run && run.lip) c = [run.lip[0] + f[0] * R, run.lip[1] + f[1] * R];   // a run saved before the hole (2026-12-10): its lip becomes the rim
  if (!c) c = [ship.pos.x + f[0] * (EDGE.AHEAD + R), ship.pos.z + f[1] * (EDGE.AHEAD + R)];
  const w = buildEdgeWorld(scene, c[0], c[1], -h, R); w.g.visible = false;
  const looks = {}; for (const k of Object.keys(w.things)) looks[k] = { seen: 0, away: 0, done: false };
  rt.edge = { t: run ? run.t : -EDGE.MIST_IN, c, R, h, f, r, w, fadeEl, looks, over: -1, clear: 0, mist: 0, windTo: h, hidden: new Set(), open: false, dashes: makeDashes() };
  if (run && run.ch) for (const k of Object.keys(run.ch)) if (w.things[k]) secondLook(rt.edge, k, run.ch[k]);
  state.story.edge = state.story.edge ?? state.dayN;
  state.story.edgeRun = { c, h, t: rt.edge.t, ch: run?.ch || {} };   // picked up again if the voyage is saved and loaded mid-way
  return true;
}
/** the hole opens (behind the mist): the sea inside the rim is cut away, the far plane pushed out, the things shown */
function openHole(e) {
  e.open = true; e.w.g.visible = true;
  camera.userData.edgeFar = camera.userData.edgeFar || camera.far; camera.far = 3200; camera.updateProjectionMatrix();   // the floor lies 1100 down
  // the sea is cut away inside a polygon just inside the rim: a point is cut only when it is inside every plane (clipIntersection)
  const n = 64, ap = e.R - 2, planes = [];
  for (let i = 0; i < n; i++) { const a = (i / n) * 2 * Math.PI, u = toWorldDir(e, Math.sin(a), Math.cos(a)), nv = new THREE.Vector3(u[0], 0, u[1]); planes.push(new THREE.Plane(nv, -(nv.x * e.c[0] + nv.z * e.c[1]) - ap)); }
  WATER.hole = { x: e.c[0], z: e.c[1], r: e.R, k: 0 }; U.uHole.value.set(e.c[0], e.c[1], e.R, 0);   // the swell lies down round the rim (ocean.js holeCalm)
  renderer.localClippingEnabled = true; ocean.material.clippingPlanes = planes; ocean.material.clipIntersection = true; ocean.material.needsUpdate = true;
}
/** a direction in the hole's frame (x, z) as a world direction */
const toWorldDir = (e, x, z) => [e.r[0] * x - e.f[0] * z, e.r[1] * x - e.f[1] * z];
/** is a world point (with radius rad) inside the hole or on its rim while the Edge runs? (main.js hides ships and islands there) */
export function inEdgeHole(x, z, rad = 0) { const e = rt.edge; return !!(e && e.open && Math.hypot(x - e.c[0], z - e.c[1]) < e.R + rad + EDGE.SWALLOW); }

// ---- the pull on the water: pale dashes racing towards the lip, sparse and slow far out, thick and fast close in
const ND = 70;
function makeDashes() {
  const P = new Float32Array(ND * 12), C = new Float32Array(ND * 16), idx = [];
  for (let i = 0; i < ND; i++) { const b = i * 4; idx.push(b, b + 1, b + 2, b, b + 2, b + 3); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(P, 3)); g.setAttribute('color', new THREE.BufferAttribute(C, 4)); g.setIndex(idx);
  const m = new THREE.Mesh(g, psxMaterial({ vertexColors: true, transparent: true, depthWrite: false, side: THREE.DoubleSide, key: 'Gf' }));
  m.frustumCulled = false; m.renderOrder = 3; scene.add(m);
  return { m, P, C, q: Array.from({ length: ND }, () => ({ life: 0 })), seed: 1 };
}
function dashTick(e, dt, ship) {
  const waveY = (x, z) => waveHeight(x, z, U.uTime.value, rt.seaWave || 1);   // last frame's sea: close enough for foam
  const D = e.dashes, rnd = () => (D.seed = (D.seed * 16807) % 2147483647) / 2147483647;
  for (let i = 0; i < ND; i++) {
    const q = D.q[i];
    if (q.life <= 0) { const ang = rnd() * 6.283, rr = 6 + rnd() * 120; q.x = ship.pos.x + Math.cos(ang) * rr; q.z = ship.pos.z + Math.sin(ang) * rr; q.ttl = q.life = 1.6 + rnd() * 2; q.len = 0.5 + rnd(); }
    const L = local(e, q.x, q.z), sp = edgePull(e, L.d);
    if (L.d < 1 || L.d > EDGE.PULL_R) q.life = 0;
    const ux = -L.ux, uz = -L.uz;   // in, towards the middle
    q.life -= dt; q.x += ux * sp * 1.8 * dt; q.z += uz * sp * 1.8 * dt;
    const a = q.life > 0 ? clamp(Math.min(q.ttl - q.life, q.life) / 0.6, 0, 1) * clamp(sp / 4, 0.15, 1) * (1 - e.mist) : 0;
    const len = q.len * (0.8 + sp * 0.45), wid = 0.09, sx = -uz * wid, sz = ux * wid, lx = ux * len, lz = uz * len, y = waveY(q.x, q.z) + 0.16;
    const v = [[q.x - lx - sx, q.z - lz - sz], [q.x + lx - sx, q.z + lz - sz], [q.x + lx + sx, q.z + lz + sz], [q.x - lx + sx, q.z - lz + sz]];
    for (let k = 0; k < 4; k++) { D.P.set([v[k][0], a > 0 ? y : -50, v[k][1]], i * 12 + k * 3); D.C.set([0.92, 0.98, 1, 0.42 * a], i * 16 + k * 4); }
  }
  D.m.geometry.attributes.position.needsUpdate = true; D.m.geometry.attributes.color.needsUpdate = true;
}

/** a world point in the hole's frame: x, z (the rim was met at +z), rho from the middle, d out from the rim (positive on the sea's
 *  side), th its angle from +z, and (ux, uz) the world direction straight out from the middle through it */
function local(e, x, z) {
  const dx = x - e.c[0], dz = z - e.c[1], lx = dx * e.r[0] + dz * e.r[1], lz = -(dx * e.f[0] + dz * e.f[1]), rho = Math.hypot(lx, lz) || 1e-6;
  return { x: lx, z: lz, rho, d: rho - e.R, th: Math.atan2(lx, lz), ux: dx / rho, uz: dz / rho };
}
const angDiff = (a, b) => { let d = (a - b) % (2 * Math.PI); if (d > Math.PI) d -= 2 * Math.PI; if (d < -Math.PI) d += 2 * Math.PI; return Math.abs(d); };
/** how clear something at angle phi is from a ship at angle th: clear straight across the hole, gone towards the ship's own side */
const revealAt = (phi, th) => 1 - smooth(EDGE.REVEAL[0], EDGE.REVEAL[1], angDiff(phi, th + Math.PI));

// ---- a second look is never quite the first: once each, while it is out of sight
function secondLook(e, k, v) {
  const T = e.w.things[k]; e.looks[k].done = true;
  if (k === 'hood') { T.meshes[0].rotation.y = v; T.meshes[0].rotation.z = -0.2; }   // turned so its hood looks where the ship was; leaning the other way
  if (k === 'head') { T.eyes[0].visible = false; T.eyes[1].visible = true; }     // the other eye is the open one
  if (k === 'tower') { T.spire.visible = false; T.more.visible = true; }         // one storey more
  if (k === 'pillars') T.more.visible = true;                                     // one more in the row
  if (k === 'arches') T.last.visible = false;                                     // one fewer
  if (k === 'ring') T.meshes[0].rotation.x += 0.5;                               // turned on itself; nobody saw it move
  if (k === 'stair') T.meshes[0].rotation.z -= 0.4;
  if (k === 'steps') T.meshes[0].rotation.y += 0.785;                             // turned an eighth: the door is somewhere else
}
const _fr = new THREE.Frustum(), _pm = new THREE.Matrix4(), _sp = new THREE.Sphere(), _v = new THREE.Vector3();
function looksTick(e, dt, L) {
  _pm.multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse); _fr.setFromProjectionMatrix(_pm);
  for (const [k, T] of Object.entries(e.w.things)) {
    const s = e.looks[k]; if (s.done) continue;
    _v.set(T.at[0], 100, T.at[1]); e.w.g.localToWorld(_v); _sp.set(_v, 160);   // they are big (edgeworld.js THINGS)
    const framed = _fr.intersectsSphere(_sp);
    if (s.seen < EDGE.LOOK_T) { if (framed && T.reveal > 0.5) s.seen += dt; continue; }
    s.away = framed && T.reveal > 0.08 ? 0 : s.away + dt;   // truly out of sight: out of frame, or gone into the dark
    if (s.away > EDGE.AWAY_T) {
      let v = 1;
      if (k === 'hood') v = Math.atan2(L.x - T.at[0], L.z - T.at[1]) + Math.PI;   // its back to where the ship is; the hood is turned round
      secondLook(e, k, v); state.story.edgeRun.ch[k] = v;
    }
  }
}

/** the fog while it runs: the ship's water stays clear enough to see the rim; white mist as it comes and goes */
export function edgeFog(fog) {
  const e = rt.edge; if (!e) return;
  if (e.clear > 0) { fog.near += (Math.max(fog.near, 90) - fog.near) * e.clear; fog.far += (Math.max(fog.far, 460) - fog.far) * e.clear; }
  if (e.mist > 0) { fog.color.lerp(MIST, e.mist); fog.near *= 1 - 0.9 * e.mist; fog.far = Math.max(45, fog.far * (1 - 0.82 * e.mist)); }
}

let tryT = 0;
/** where the hole's middle would be if it opened now, or null. It swallows the plain islands round it (they are gone while it
 *  runs), but never a harbour, a hand-made place, the hut or anything in the ship's way to it. Tried straight ahead, then a little
 *  to either side. */
export function clearFor(ship, world) {
  const R = EDGE.HOLE_R, h = ship.heading, f = [Math.sin(h), -Math.cos(h)], r = [Math.cos(h), Math.sin(h)], span = R + EDGE.SWALLOW + 80;
  const keep = [...fixedWrecks(world), ...groupSpots(), ...Object.values(MEGA), ...Object.values(DEEP), HAVEN_AT, HESK_LIGHT].map((p) => [p.x, p.z]);
  for (const side of [0, -160, 160]) {
    const c = [ship.pos.x + f[0] * (EDGE.AHEAD + R) + r[0] * side, ship.pos.z + f[1] * (EDGE.AHEAD + R) + r[1] * side];
    let ok = !keep.some(([x, z]) => Math.hypot(x - c[0], z - c[1]) < R + EDGE.SWALLOW + 60);
    for (let cx = Math.round((c[0] - span) / CELL); ok && cx <= Math.round((c[0] + span) / CELL); cx++) for (let cz = Math.round((c[1] - span) / CELL); cz <= Math.round((c[1] + span) / CELL); cz++) {
      const d = world.desc(cx, cz); if (!d) continue;
      const IR = d.r || 30, dist = Math.hypot(d.x - c[0], d.z - c[1]);
      if (dist < R + IR + EDGE.SWALLOW + 30 && (d.type === 'harbour' || d.forced || d.id === world.hutId)) { ok = false; break; }   // never a harbour or a place
      const dx = d.x - ship.pos.x, dz = d.z - ship.pos.z, along = dx * f[0] + dz * f[1], across = Math.abs(dx * r[0] + dz * r[1] - side * along / (EDGE.AHEAD + R));
      if (along > -IR && along < EDGE.AHEAD + 20 && across < IR + 30) { ok = false; break; }   // in the ship's way to the rim
    }
    if (ok) return c;
  }
  return null;
}

/** each frame at sea (full game), after the ship has moved. ctx: { dt, dread, ship, quiet, world, fadeEl, onDone(way) } */
export function edgeTick({ dt, dread, ship, quiet, world, fadeEl, onDone }) {
  if (rt.edgeAfter) rt.edgeAfter(dt);   // the mist lifting after 'over'
  if (!rt.edge) {
    if (!EDGE_ON) { delete state.story.edgeRun; return; }   // out of the game (core/config.js): a voyage saved inside it sails on
    if (state.story.edgeRun) { startEdge(ship, fadeEl, state.story.edgeRun); if (state.story.edgeRun.over) { finish(ship, world, 'over', true); onDone('over'); return; } }
    else {
      if (state.story.edge !== undefined || dread < 0.9 || quiet) return;
      if ((tryT -= dt) > 0) return; tryT = 2;
      const c = clearFor(ship, world); if (!c) return;
      startEdge(ship, fadeEl, null, c);
    }
  }
  const e = rt.edge; e.t += dt; const t = e.t;
  state.story.edgeRun.t = t;
  if (t < 0) { e.mist = smooth(-EDGE.MIST_IN, -0.6, t); return; }   // the mist comes down first
  if (!e.open) openHole(e);
  const L = local(e, ship.pos.x, ship.pos.z);

  if (e.over < 0) {
    // the sea does the pulling: in, towards the middle
    const v = edgePull(e, L.d);
    ship.pos.x -= L.ux * v * dt; ship.pos.z -= L.uz * v * dt;
    const out = smooth(EDGE.PULL_R, EDGE.EXIT_D, L.d);                  // leaving: the hole goes back into the mist behind
    e.mist = (1 - smooth(0.5, 8, t)) + out * 0.6;
    e.clear = smooth(0, 4, t) * (1 - out);
    const fade = smooth(0, EDGE.FADE_IN, t) * (1 - out);
    WATER.hole.k = U.uHole.value.w = smooth(0, 6, t) * (1 - out);
    if (post.material.uniforms.uKeepRed) post.material.uniforms.uKeepRed.value = fade;
    e.w.dark.material.opacity = Math.min(1, smooth(0, 3, t) * (1 - out) * 1.2); e.w.dark.visible = e.w.dark.material.opacity > 0.005;
    for (const [k, T] of Object.entries(e.w.things)) {   // a thing's meshes share one material: it comes out of the dark as the ship goes round to face it
      T.reveal = revealAt(T.phi, L.th);
      const m = T.meshes[0].material; m.opacity = fade * T.reveal; m.visible = m.opacity > 0.005;
      if (k === 'ring' && !e.looks.ring.done) T.meshes[0].rotation.y += dt * 0.004;   // so slowly that it is never seen to move
    }
    for (const m of e.w.things.pillars.meshes) { const at = m.userData.at; m.scale.setScalar(m.userData.size * Math.max(0.6, Math.hypot(at[0] - L.x, at[1] - L.z) / EDGE.PILLAR_REF)); }   // none ever gets smaller
    eyesTick(e.w, dt, (p) => fade * (p.thing ? e.w.things[p.thing].reveal : revealAt(p.phi, L.th)));
    looksTick(e, dt, L);
    rt.edgeHush = EDGE.HUSH * (1 - smooth(0, EDGE.PULL_R, L.d)) * smooth(0, 6, t);
    // the lamp's flame leans to the rim, more the closer it is (the sound's twin: RULES 28)
    if (ship.flame) { const side = -L.ux * Math.cos(ship.heading) - L.uz * Math.sin(ship.heading), k = 1 - smooth(0, EDGE.PULL_R, L.d); ship.flame = { h: ship.flame.h, lean: ship.flame.lean * (1 - k) - side * 0.9 * k }; }
    dashTick(e, dt, ship);
    hideIslands(e, world);
    e.windTo = Math.atan2(-L.ux, L.uz) + 0.7;   // the air goes into the hole too, slanting: getting out is a close reach on one tack (main.js turns the wind)
    if (L.d < EDGE.OVER_D) { e.over = 0; state.story.edgeWay = 'over'; state.story.edgeRun.over = true; fadeEl.style.background = '#e8eef0'; fadeEl.style.transition = 'opacity 1.6s steps(8)'; fadeEl.classList.add('on'); }   // the white mist, stepped like the demo's end card
    else if (L.d >= EDGE.EXIT_D) { finish(ship, world, 'out'); onDone('out'); }
    return;
  }
  // over: the ship goes on with the water while the mist comes in; behind it the hole is gone and the ship drifts away, pointing home
  e.over += dt;
  ship.pos.x -= L.ux * 4 * dt; ship.pos.z -= L.uz * 4 * dt;
  rt.edgeHush = Math.max(rt.edgeHush, 0.95 * smooth(0, 1.5, e.over));
  if (e.over > 2.2) { finish(ship, world, 'over', true); onDone('over'); }   // main.js then wakes you off Tama (abyss.wake)
}

/** the islands round the hole are gone while it runs: not drawn (main.js reads isl.gone) and solid to nothing (world.collide) */
function hideIslands(e, world) {
  for (const isl of world.islands.values()) {
    if (isl.gone || !inEdgeHole(isl.desc.x, isl.desc.z, isl.desc.r || 30)) continue;
    isl.gone = true; isl.group.visible = false; e.hidden.add(isl);
  }
}

/** dev (ui/devstudio.js): leave the Edge at once, quietly, as if sailed out against the current */
export function leaveEdge(ship, world) { if (!rt.edge) { delete state.story.edgeRun; return false; } finish(ship, world, 'out'); return true; }
/** end it: 'out' quietly; 'over' behind the white (the mist then lifts by itself) */
function finish(ship, world, way, behindMist = false) {
  const e = rt.edge; state.story.edgeWay = way;
  disposeEdgeWorld(scene, e.w); scene.remove(e.dashes.m); e.dashes.m.geometry.dispose(); e.dashes.m.material.dispose();
  ocean.material.clippingPlanes = null; ocean.material.clipIntersection = false; ocean.material.needsUpdate = true;
  WATER.hole = null; U.uHole.value.set(1e6, 1e6, 0, 0); if (post.material.uniforms.uKeepRed) post.material.uniforms.uKeepRed.value = 0;
  if (camera.userData.edgeFar) { camera.far = camera.userData.edgeFar; camera.userData.edgeFar = 0; camera.updateProjectionMatrix(); }
  for (const isl of e.hidden) { isl.gone = false; isl.group.visible = true; }
  delete state.story.edgeRun;
  if (way === 'over') {
    const L = local(e, ship.pos.x, ship.pos.z), back = e.R + EDGE.REWIND;   // straight back out from the middle, the way the ship went in
    ship.pos.x = e.c[0] + L.ux * back; ship.pos.z = e.c[1] + L.uz * back;
    const home = world.desc(0, -1) || { x: 0, z: 0 };   // Tama
    ship.heading = Math.atan2(home.x - ship.pos.x, -(home.z - ship.pos.z)); ship.speed = 1.5; ship.vel = null; ship.trim = 0; ship.yaw = 0;
    rt.camHeading = ship.heading; rt.yawT = 0; rt.camYaw = 0;
  }
  rt.edge = null;
  if (behindMist) {   // the mist lifts on the game's clock; nothing waits on it
    const fadeEl = e.fadeEl, hush = { t: 0 };
    rt.edgeAfter = (dt) => {
      hush.t += dt; rt.edgeHush = 0.95 * (1 - smooth(1.5, 9, hush.t));
      if (hush.t > 1.2 && fadeEl.classList.contains('on')) fadeEl.classList.remove('on');
      if (hush.t > 3.2 && fadeEl.style.background) { fadeEl.style.background = ''; fadeEl.style.transition = ''; }
      if (hush.t > 9) { rt.edgeHush = 0; rt.edgeAfter = null; }
    };
  } else rt.edgeHush = 0;
}
