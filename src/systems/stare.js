// The stare (owner, 2026-12-11: "one effect that happens randomly once in the game, super rare: looking through the spyglass and staring
// at an object longer than 3 seconds, the boat teleports in front of that object... only a one time event"). Full game only.
//
// Hold the glass on one island (or a hand-made place) far off, near the middle of the view, for STARE_HOLD seconds. Each such look rolls
// STARE_P once, at most once per island a day, and only once the slow burn has begun (STARE_DREAD) and not before STARE_DAY. When it
// takes: the eye blinks, the sea goes quiet, and the Gull lies off that shore, bow on to it, her sails in. The clock has not moved. Nobody
// says anything, nothing goes in the log, there is no second time (RULES 8: one flag, state.story.stared).
//
// Never across what the ship is not yet fitted for: not past the reach of the sea (objectives.js gateRadius), not into a barrier still
// closed (landmarks.js BARRIERS: the reef, the breakers, the fog bank), not in or near the Halved Isle's bank, not while the Edge runs.
import * as THREE from 'three';
import { rt, G } from '../core/runtime.js';
import { state } from '../core/state.js';
import { DEMO } from '../core/config.js';
import { camera, scene } from '../core/engine.js';
import { shoreR } from '../world.js';
import { LM, BARRIERS } from '../landmarks.js';
import { gateRadius } from '../objectives.js';
import { $ } from '../ui/dom.js';

export const STARE_HOLD = 3, STARE_P = 0.04, STARE_DAY = 3, STARE_DREAD = 0.15;
export const STARE_MIN = 170, STARE_OFF = 32, STARE_AIM = 0.22;   // at least this far; she lies this far off its shore; how near the middle of the view (screen halves)
const BLINK_IN = 0.18, BLINK_HOLD = 900, BLINK_OUT = 1.6;          // the eye closes (s), stays shut (ms), opens slowly (s)

let cur = null, held = 0, armed = false, busy = false;
const tried = new Set();   // islands already rolled for today: `${day}:${id}` (never saved: a reload is a new look, but the flag is)
const _v = new THREE.Vector3();

/** the island the glass is held on now: { isl, d } or null */
function inGlass() {
  const S = G.ship, far = scene.fog ? scene.fog.far * 0.85 : 600;
  let best = null, bk = Infinity;
  for (const isl of G.world.islands.values()) {
    if (isl.gone) continue;
    const D = isl.desc, d = Math.hypot(D.x - S.pos.x, D.z - S.pos.z);
    if (d < STARE_MIN || d > far) continue;
    _v.set(D.x, Math.max(2, (D.H || 4) * 0.5), D.z).project(camera);
    if (_v.z > 1) continue;
    const k = Math.hypot(_v.x, _v.y * camera.aspect);   // round, not stretched with the screen
    if (k < STARE_AIM && k < bk) { bk = k; best = { isl, d }; }
  }
  return best;
}

/** where the Gull would lie off this island's shore, toward where she is now; null where she may not go */
export function stareSpot(D, from) {
  const th = Math.atan2(from.z - D.z, from.x - D.x), r = shoreR(D, th) + STARE_OFF;
  const x = D.x + Math.cos(th) * r, z = D.z + Math.sin(th) * r;
  if (Math.hypot(x, z) > gateRadius(state, true) - 40) return null;
  for (const [lm, B] of Object.entries(BARRIERS)) {
    const l = LM[lm]; if (!l || (G.places && G.places.open(lm, state.upgrades || {}))) continue;
    if (Math.hypot(x - l.x, z - l.z) < B.R + 40) return null;
  }
  if (LM.broken && Math.hypot(x - LM.broken.x, z - LM.broken.z) < BARRIERS.broken.R + 240) return null;   // never into the bank's haze
  for (const o of G.world.islands.values()) {
    if (o === D || o.desc === D) continue;
    const od = o.desc, dx = x - od.x, dz = z - od.z;
    if (Math.hypot(dx, dz) < shoreR(od, Math.atan2(dz, dx)) + 18) return null;
  }
  return { x, z, h: Math.atan2(D.x - x, -(D.z - z)) };   // bow on to it (ship.js: forward is (sin h, -cos h))
}

/** the blink, and the Gull off that shore */
function answer(isl, force) {
  const D = isl.desc, spot = stareSpot(D, G.ship.pos);
  if (!spot) return false;
  busy = true;
  if (!force) state.story.stared = { d: Math.floor(state.dayN), id: D.id };
  const fade = $('fade'), was = fade.style.transition;
  fade.style.transition = `opacity ${BLINK_IN}s`; fade.classList.add('on');
  const muted = G.audio && G.audio.muted; if (G.audio && !muted) G.audio.setMuted(true);
  setTimeout(() => {
    const S = G.ship;
    S.pos.set(spot.x, 0, spot.z); S.heading = spot.h; S.speed = 0; S.vel = null; S.trim = 0;   // her sails in, a hand not yours
    rt.camHeading = spot.h; rt.yawT = 0; rt.camYaw = 0; rt.glassPitchT = 0; rt.glassPitch = 0;
    rt.glassHeld = false; rt.glass = 0; document.body.classList.remove('glassup');   // the glass comes down from the eye
    state.pos = { x: S.pos.x, z: S.pos.z, h: S.heading };
    if (G.saveNow && !force) G.saveNow();
    fade.style.transition = `opacity ${BLINK_OUT}s`; fade.classList.remove('on');
    setTimeout(() => { if (G.audio && !muted) G.audio.setMuted(false); }, 700);
    setTimeout(() => { fade.style.transition = was; busy = false; }, BLINK_OUT * 1000 + 50);
  }, BLINK_IN * 1000 + BLINK_HOLD);
  return true;
}

/** once a frame from seacraftTick: the look held on one island, and the roll */
export function stareTick(dt, live) {
  if (DEMO || busy || !live || !(dt > 0) || !G.ship || !G.world) return;
  if (rt.glass < 0.85 || rt.edge || rt.founding || rt.modal || (state.story.stared && !armed)) { cur = null; held = 0; return; }
  const seen = inGlass();
  if (!seen || !cur || seen.isl !== cur) { cur = seen ? seen.isl : null; held = 0; return; }
  held += dt;
  if (held < STARE_HOLD) return;
  const key = `${Math.floor(state.dayN)}:${cur.desc.id}`;
  if (tried.has(key) && !armed) return;
  tried.add(key);
  const ripe = armed || (Math.floor(state.dayN) >= STARE_DAY && (rt.dread || 0) >= STARE_DREAD && Math.random() < STARE_P);
  if (ripe && answer(cur, armed)) armed = false;
  cur = null; held = 0;
}

/** dev and tests (__game.stare): 'arm' makes the next three-second look answer for sure (no flag set, so it can be tried again);
 *  'now' answers at once for the island nearest the middle of the glass, or the nearest island ahead; 'reset' clears the flag; no
 *  argument reports */
export function stareDev(kind) {
  if (kind === 'arm') { armed = true; return true; }
  if (kind === 'reset') { delete state.story.stared; tried.clear(); armed = false; return true; }
  if (kind === 'now') {
    let pick = rt.glass > 0.5 ? inGlass() : null;
    if (!pick) {
      const S = G.ship, fx = Math.sin(S.heading), fz = -Math.cos(S.heading); let bd = Infinity;
      for (const isl of G.world.islands.values()) { const D = isl.desc, dx = D.x - S.pos.x, dz = D.z - S.pos.z, d = Math.hypot(dx, dz); if (d > STARE_MIN && (dx * fx + dz * fz) / d > 0.5 && d < bd && stareSpot(D, S.pos)) { bd = d; pick = { isl, d }; } }
    }
    return pick ? answer(pick.isl, true) && { id: pick.isl.desc.id, x: Math.round(pick.isl.desc.x), z: Math.round(pick.isl.desc.z) } : false;
  }
  return { stared: state.story.stared || null, armed, looking: cur ? cur.desc.id : null, held: +held.toFixed(2) };
}
