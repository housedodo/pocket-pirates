// The uncanny layer (owner, 2026-12-10: "do everything but the ship's bell"; the report "slow-burn dread and 10 free-roam improvements").
// It never replaces the dread. It reads rt.dread (already eased, floored at sea, held down by the lullaby and zero after Good Dreams) and
// adds two things on top, both shown and never explained (RULES 1, 2):
//
//   drift     continuous, follows the dread up and down like the light in a fishing game at night (owner: "the change in light and
//             colour depends on the dread and does not only happen once; think of it like Dredge"): warm colours drain first (the
//             Gull's own red and the roofs before the sea and the sky), the middle distance goes milky, and now and then the light
//             dims for a few seconds under no cloud. Early it is below what anyone would name; deep it is plain.
//   pursuit   rare and deniable, each time a little closer: a stroke of an oar that answers yours (once), foam on your own track with no
//             hull (the ghost wake), a sail at the edge of the haze that keeps your pace (the holding sail), then one that copies you
//             across the wind (the mirror sail). From 0.68 the follower (systems/danger.js) takes over and these stand down.
//             What follows is still while you look at it, and gains a little while you look away (look astern).
//
// rt.unc (0..1) is the eased scalar: ((dread - 0.10) / 0.90) ^ 2.6, slewed over about 25 s. ?unc=0..1 forces it (a test flag, RULES 35).
// Never in the demo (RULES 29). Wrong moments that happen once keep their flag in state.story.unc (RULES 8, 31).
import * as THREE from 'three';
import { rt, G } from '../core/runtime.js';
import { state } from '../core/state.js';
import { params, DEMO } from '../core/config.js';
import { scene, camera, post } from '../core/engine.js';
import { U } from '../psx.js';
import { tod } from '../daynight.js';
import { Wake } from '../wake.js';
import { buildIslandShip } from '../islandships.js';
import { waveHeight } from '../ocean.js';
import { clamp, smoothstep, angleDiff, hash2 } from '../util.js';
import { setTamaGate } from '../world.js';

const TAU = Math.PI * 2;
const FORCED = params.has('unc') ? clamp(parseFloat(params.get('unc')) || 0, 0, 1) : null;
const U_TAU = 25;                         // s: how slowly the uncanny follows the dread
export const WAKE_AT = 0.33, SAIL_AT = 0.47, MIRROR_AT = 0.62, HAND_OFF = 0.3;   // dread for the ghost wake, the holding sail, the mirror; rt.follow above HAND_OFF hides them
const CUE_GAP = [240, 200, 150, 100, 70];   // s between pursuit cues, by stage (the deeper, the sooner)
const story = () => state.story.unc || (state.story.unc = {});
const day = () => Math.floor(state.dayN || 0);
rt.unc = 0; rt.drain = 0; rt.uncT = 60; rt.followGain = 0; rt.followBack = 0;

/** the eased target for a dread value (exported for tests) */
export const uncOf = (dread) => Math.pow(clamp(((dread || 0) - 0.1) / 0.9, 0, 1), 2.6);

// ---------------------------------------------------------------- drift (once a frame, after the palette, the regions and the ship's own fog bonus)
/** a slow, uneven dimming that comes every minute or two and lasts a few seconds: no cloud makes it */
function breath(t) {
  const n = 0.5 + 0.5 * (Math.sin(t * 0.071) * 0.6 + Math.sin(t * 0.0313 + 1.7) * 0.4);
  return smoothstep(0.62, 0.95, n);
}
export function uncannyLook(stage, dt) {
  const pu = post.material.uniforms;
  if (DEMO) { rt.unc = 0; rt.drain = 0; if (pu.uDrain) pu.uDrain.value = 0; return; }
  const target = FORCED !== null ? FORCED : uncOf(rt.dread);
  rt.unc += (target - rt.unc) * (params.get('shot') || FORCED !== null ? 1 : Math.min(1, dt / U_TAU));
  const u = rt.unc, d = rt.dread || 0, b = breath(rt.tNow || 0), a = 0.03 + 0.25 * u;
  stage.light *= 1 - a * b * 0.5;
  stage.sat *= 1 - a * b * 0.6;
  stage.fogFar *= 1 - a * b * 0.8;
  stage.fogNear *= 1 - 0.4 * u - a * b * 0.3;   // the middle distance goes milky before the horizon does
  if (rt.glass > 0) { const k = 1 + (0.35 + 0.15 * ((state.upgrades && state.upgrades.spyglass) || 0)) * rt.glass; stage.fogFar *= k; stage.fogNear *= k; }   // the glass sees through the haze (the bank still closes it: main.js BANK_FAR)
  // warm colours drain first; a little more at night, as the dark takes colour anyway
  rt.drain = clamp(0.6 * smoothstep(0.12, 0.95, FORCED !== null ? 0.1 + 0.9 * Math.pow(FORCED, 1 / 2.6) : d) + 0.2 * u * (tod.night || 0), 0, 0.85);
  if (pu.uDrain) pu.uDrain.value = rt.drain;
  if (pu.uGlass) pu.uGlass.value = rt.glass || 0;   // the spyglass's round mask (systems/seacraft.js)
}

// ---------------------------------------------------------------- pursuit
const lag = [];                              // the ship's own track: { x, z, h, s, t } every 0.1 s, the last 20 s
let lagAcc = 0;
let ghostWake = null;                        // a second wake (wake.js), fed from the track behind you
let wk = null;                               // the ghost wake's run: { t, dur, lagS, peak }
let sail = null;                             // the holding or mirror sail's run
let sailG = null, sailMat = null;
let ring = null, ringT = -1;                 // the answered oar's ripple, off the quarter
let rollT = 20;                              // s until the next roll for a pursuit cue

const frustum = new THREE.Frustum(), _m = new THREE.Matrix4(), _v = new THREE.Vector3();
/** is a point in the camera's view (and not behind a hill: no test for that, the sea is open where these run) */
export function inView(x, y, z) {
  _m.multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse); frustum.setFromProjectionMatrix(_m);
  return frustum.containsPoint(_v.set(x, y, z));
}
function lagAt(sec) {   // where the Gull was sec seconds ago
  const want = (rt.tNow || 0) - sec;
  for (let i = lag.length - 1; i >= 0; i--) if (lag[i].t <= want) return lag[i];
  return null;
}
function quietNow(ctx) {
  const ship = G.ship;
  return !!rt.modal || (G.eventQuiet && G.eventQuiet()) || !!rt.edge || (G.sighting && G.sighting.active) || rt.lostK > 0.01 || !!rt.boat
    || (G.world && G.world.nearest(ship.pos.x, ship.pos.z, 70)) || (ctx && ctx.quiet);
}
function sailMesh() {
  if (sailG) return sailG;
  sailG = buildIslandShip('tidewarden');
  sailMat = new THREE.MeshBasicMaterial({ color: 0x1a1f24, transparent: true, opacity: 0, depthWrite: false, fog: true });
  sailG.traverse((o) => { if (o.isMesh) o.material = sailMat; });
  sailG.visible = false; scene.add(sailG);
  return sailG;
}
function ringMesh() {
  if (ring) return ring;
  ring = new THREE.Mesh(new THREE.RingGeometry(0.9, 1.15, 20, 1), new THREE.MeshBasicMaterial({ color: 0xeef4f6, transparent: true, opacity: 0, depthWrite: false, side: THREE.DoubleSide }));
  ring.rotation.x = -Math.PI / 2; ring.visible = false; ring.renderOrder = 3; scene.add(ring);
  return ring;
}

/** U1: one oar stroke answered a beat late and softer, once, with a ripple off the quarter (its silent twin, RULES 28). main.js calls this on each stroke. */
export function oarStroke() {
  if (DEMO || story().oar) return;
  const d = rt.dread || 0;
  if (d < 0.12 || d > 0.45 || quietNow()) return;
  if (hash2(Math.floor((rt.tNow || 0) / 7), day(), 61) % 9) return;   // not every stroke: about one stretch of rowing in nine
  story().oar = day() + 1;
  setTimeout(() => {
    if (!G.audio) return; G.audio.play('oar', { vol: 0.22, rate: 0.93 });
    const s = G.ship, side = s.heading + Math.PI * 0.75, r = ringMesh();
    r.position.set(s.pos.x + Math.sin(side) * 9, 0.4, s.pos.z - Math.cos(side) * 9); r.visible = true; ringT = 0;
  }, 450);
}

function startWake() {
  ghostWake = ghostWake || new Wake(scene, { len: 5.2, beam: 1.5 });
  ghostWake.pts.length = 0; ghostWake.mesh.visible = true;
  const d = rt.dread;
  wk = { t: 0, dur: 12 + Math.random() * 4, lagS: 9 - 5 * smoothstep(0.45, 0.8, d), peak: 0.25 + 0.35 * smoothstep(0.5, 0.8, d) };
  story().wakeDay = day();
}
function startSail(mirror) {
  const ship = G.ship, g = sailMesh(), far = clamp((scene.fog && scene.fog.far) || 250, 140, 300);
  const rel = Math.PI + (Math.random() < 0.5 ? -1 : 1) * (0.5 + Math.random() * 0.5);   // astern, on a quarter
  const D = far * 0.72, x = ship.pos.x + Math.sin(ship.heading + rel) * D, z = ship.pos.z - Math.cos(ship.heading + rel) * D;
  if (G.world && G.world.nearest(x, z, 40)) return false;
  sail = { mirror, rel, D, D0: D, x, z, h: ship.heading, speed: ship.speed, fade: 0, mode: 'in', t: 0, dur: 70 + Math.random() * 50, chase: 0, side: Math.random() < 0.5 ? -1 : 1, roll: 0 };
  g.visible = true;
  story()[mirror ? 'mirrorDay' : 'sailDay'] = day();
  if (!story()[mirror ? 'mirror' : 'sail']) story()[mirror ? 'mirror' : 'sail'] = day() + 1;   // the first one, kept (RULES 8)
  return true;
}

function tickWake(dt) {
  if (!wk) { if (ghostWake) ghostWake.mesh.visible = false; return; }
  wk.t += dt;
  const p = lagAt(wk.lagS), k = Math.min(1, wk.t / 3, (wk.dur - wk.t) / 3);
  if (wk.t > wk.dur || (rt.follow || 0) > HAND_OFF) { wk = null; ghostWake.mesh.visible = false; return; }
  const light = Math.min(1, 0.25 + 0.9 * (U.uLight.value || 1)) * wk.peak * Math.max(0, k);
  if (p) ghostWake.update(dt, U.uTime.value, U.uWave.value, { pos: { x: p.x, z: p.z }, heading: p.h, speed: p.s, max: 11 }, light);
}

function tickSail(dt) {
  if (!sail) return;
  const ship = G.ship, c = sail, g = sailG;
  c.t += dt;
  const dx = c.x - ship.pos.x, dz = c.z - ship.pos.z, dist = Math.hypot(dx, dz);
  const watched = inView(c.x, 3, c.z);
  // look astern: unwatched it closes a little (2% of its gap in 10 s), never nearer than about half its first distance
  if (!watched && ship.speed > 1.5) c.D = Math.max(c.D0 * 0.55, c.D * (1 - 0.002 * dt));
  // station: the holding sail keeps its bearing off your quarter; the mirror keeps abeam across the wind and sails your course mirrored in it
  let tx, tz, want;
  const wd = G.wind ? G.wind.dir : 0;
  if (c.mirror) {
    const px = Math.cos(wd), pz = Math.sin(wd);   // across the wind line
    tx = ship.pos.x + px * c.D * c.side; tz = ship.pos.z + pz * c.D * c.side;
    want = 2 * wd - ship.heading;
  } else {
    tx = ship.pos.x + Math.sin(ship.heading + c.rel) * c.D; tz = ship.pos.z - Math.cos(ship.heading + c.rel) * c.D;
    want = Math.atan2(tx - c.x, -(tz - c.z));
    const off = Math.hypot(tx - c.x, tz - c.z); if (off < 12) want = ship.heading;
  }
  const off = Math.hypot(tx - c.x, tz - c.z);
  if (c.mirror && off > 14) want = Math.atan2(tx - c.x, -(tz - c.z));
  c.h += clamp(angleDiff(c.h, want), -0.5 * dt, 0.5 * dt);
  const sp = clamp(ship.speed + off * 0.08, 0, 14);   // never more than the Gull's pace and a little to catch up
  c.speed += (sp - c.speed) * Math.min(1, dt * 0.6);
  c.x += Math.sin(c.h) * c.speed * dt; c.z -= Math.cos(c.h) * c.speed * dt;
  // steered straight at, it is not there any more; an anchor, a shore, the follower or its time ends it too
  const toward = Math.abs(angleDiff(ship.heading, Math.atan2(dx, -dz)));
  if (ship.speed > 2 && toward < 0.45) c.chase += dt; else c.chase = Math.max(0, c.chase - dt * 0.5);
  if (c.mode !== 'out' && (c.chase > 5 || c.t > c.dur || ship.anchored || (rt.follow || 0) > HAND_OFF || dist < 60 || (G.world && G.world.nearest(c.x, c.z, 30)))) c.mode = 'out';
  if (c.mode === 'in') { c.fade += dt / 6; if (c.fade >= 1) { c.fade = 1; c.mode = 'on'; } } else if (c.mode === 'out') c.fade -= dt / 4;
  if (c.fade <= 0 && c.mode === 'out') { g.visible = false; sail = null; return; }
  // still while you look at it: no roll, no pitch
  c.roll = watched ? c.roll * Math.max(0, 1 - dt * 6) : Math.sin((rt.tNow || 0) * 0.9 + c.x * 0.01) * 0.05;
  const y = waveHeight(c.x, c.z, U.uTime.value, U.uWave.value) - 0.3;
  g.position.set(c.x, y, c.z); g.rotation.set(watched ? 0 : Math.sin((rt.tNow || 0) * 0.6) * 0.02, -c.h, c.roll);
  for (const sl of g.userData.sails) sl.pivot.rotation.y = watched ? sl.pivot.rotation.y : 0.45 + Math.sin((rt.tNow || 0) * 0.3) * 0.05;
  sailMat.opacity = 0.55 * clamp(c.fade, 0, 1) * (1 + 0.5 * (rt.glass || 0));   // plainer through the glass
}

/** look astern: the follower (systems/danger.js) keeps further back while it is watched and gains up to four units while it is not */
function tickFollowerWatch(dt) {
  const f = rt.follow || 0;
  if (f < 0.02) { rt.followGain = 0; rt.followBack = 0; return; }
  const s = G.ship, back = 18, x = s.pos.x - Math.sin(s.heading) * back, z = s.pos.z + Math.cos(s.heading) * back;
  const watched = inView(x, -1, z);
  rt.followGain = clamp(rt.followGain + (watched ? -dt / 6 : dt / 10), 0, 1);
  rt.followBack = -4 * rt.followGain;
}

/** the Tama quay (owner, 2026-12-10: "change something in the Tama quay that could be spotted but is not too obvious"): once the captain has
 *  been out past the Trade Belt, the gate at the top of Tama's water stair, always shut, stands open. It is changed while Tama is out of
 *  sight and stays so. Nobody remarks on it. */
function tickTama() {
  const st = state.story;
  if (story().gate || (st.peakDread || 0) < 0.45) return;
  const t0 = G.world && G.world.desc(0, -1); if (!t0) return;
  if (Math.hypot(G.ship.pos.x - t0.x, G.ship.pos.z - t0.z) < 420) return;
  story().gate = day() + 1; setTamaGate(true); G.world.refresh((d) => d.id === '0,-1');
}
if (!DEMO && state.story && state.story.unc && state.story.unc.gate) setTamaGate(true);   // an old voyage that has seen it: open from the start

/** once a frame: ctx { dt, live, quiet } */
export function uncannyTick(dt, ctx = {}) {
  if (DEMO || !G.ship || !(dt > 0)) return;
  const ship = G.ship, d = rt.dread || 0, now = rt.tNow || 0;
  lagAcc += dt;
  if (lagAcc >= 0.1) { lagAcc = 0; lag.push({ x: ship.pos.x, z: ship.pos.z, h: ship.heading, s: ship.speed, t: now }); while (lag.length > 220) lag.shift(); }
  if (ring && ringT >= 0) { ringT += dt; const k = ringT / 2.2; ring.scale.setScalar(1 + k * 5); ring.material.opacity = 0.5 * Math.max(0, 1 - k); if (k >= 1) { ring.visible = false; ringT = -1; } }
  tickWake(dt); tickSail(dt); tickFollowerWatch(dt);
  if (ctx.live) tickTama();
  if (!ctx.live) return;
  // a new pursuit cue: rare, never two at once, never in company, never near land, never once the follower is up
  rt.uncT = Math.max(0, (rt.uncT || 0) - dt);
  if (wk || sail || rt.uncT > 0 || d < WAKE_AT || (rt.follow || 0) > 0.05 || ship.speed < 2 || quietNow(ctx)) return;
  rollT -= dt; if (rollT > 0) return; rollT = 20;
  if (Math.random() > 0.1 + 0.35 * rt.unc) return;
  const stg = d < 0.45 ? 1 : d < 0.62 ? 2 : d < 0.82 ? 3 : 4, S = story(), today = day();
  const opts = [];
  if (S.wakeDay !== today) opts.push('wake');
  if (d >= SAIL_AT && d < MIRROR_AT + 0.06 && S.sailDay !== today) opts.push('sail');
  if (d >= MIRROR_AT && S.mirrorDay !== today) opts.push('mirror');
  if (!opts.length) return;
  const pick = opts[Math.floor(Math.random() * opts.length)];
  const ok = pick === 'wake' ? (startWake(), true) : startSail(pick === 'mirror');
  if (ok) rt.uncT = CUE_GAP[stg] * (0.8 + Math.random() * 0.4);
}

/** for tests and the dev panel */
export function uncannyInfo() {
  return { unc: +rt.unc.toFixed(3), drain: +rt.drain.toFixed(3), wake: wk ? +wk.t.toFixed(1) : null, sail: sail ? { mirror: sail.mirror, mode: sail.mode, fade: +sail.fade.toFixed(2), D: Math.round(sail.D) } : null, gate: !!story().gate, followBack: +rt.followBack.toFixed(2) };
}
/** dev and tests: start a cue now */
export function uncannyCue(kind) {
  if (kind === 'wake') { startWake(); return true; }
  if (kind === 'sail' || kind === 'mirror') return startSail(kind === 'mirror');
  if (kind === 'gate') { story().gate = day() + 1; setTamaGate(true); G.world.refresh((dd) => dd.id === '0,-1'); return true; }
  return false;
}


/** the dark islands come one at a time (the 0.5 cliff spread out): each island turns at its own dread, within 0.07 of DARK_THRESHOLD */
export const DARK_JITTER = 0.07;
export function darkOf(d, dark, threshold = 0.5) {
  if (DEMO) return dark;
  const j = ((hash2(Math.round(d.x), Math.round(d.z), 913) % 1000) / 1000 - 0.5) * 2 * DARK_JITTER;
  return (rt.dread || 0) > threshold + j;
}
