// The three endings that are played, not shown (owner, 2026-12-20; the painted cards stay for the other endings, endcards.js):
//   - The Tune Is Kept: first the hum (humGame: eight flames, answered one by one; nobody can fail it), then a live shot of the Gull at
//     anchor off the Table on a still night while the violin answers (tuneShot); the ending's line comes up over the live view
//   - The Unseen Throw: no card. You go back to the boat and the ship takes you away by herself while the Table shrinks in the stern
//     and the sea goes quiet (walkBack); the helm is yours again when it is a speck, and the world turns a few minutes later (endgame.js)
//   - Your Seat is seatroom.js (run from endgame.js startSeat)
// No words of its own: the lines are the endings' own (table.js). The HUD stays off while any of these runs (RULES 16).
import { rt, G } from '../core/runtime.js';
import { state } from '../core/state.js';
import { LM } from '../landmarks.js';
import { shoreR } from '../world.js';
import { $ } from '../ui/dom.js';

const smooth = (a, b, v) => { const k = Math.max(0, Math.min(1, (v - a) / (b - a))); return k * k * (3 - 2 * k); };

// ---------------------------------------------------------------- a caption over any live scene
let capEl = null, capGen = 0;
/** one line, faded in and out over the live view; `after` runs when it has gone */
function caption(text, ms = 4200, after = null) {
  if (!capEl) { capEl = document.createElement('div'); capEl.id = 'endCap'; document.body.appendChild(capEl); }
  const gen = ++capGen; capEl.textContent = text; capEl.classList.add('on');
  setTimeout(() => { if (gen !== capGen) return; capEl.classList.remove('on'); setTimeout(() => { if (gen === capGen && after) after(); }, 900); }, ms);
}
export function clearCaption() { capGen++; if (capEl) capEl.classList.remove('on'); }

// ---------------------------------------------------------------- the lock: helm, HUD, Mara
/** the view is scripted: no helm, no HUD, no remarks, until release() */
function hold() { rt.endLock = true; const h = $('hud'); if (h) h.classList.add('hidden'); }
export function releaseLive(ease = 0) {
  rt.endLock = false; rt.endTick = null; rt.endSail = null;
  const h = $('hud'); if (h) h.classList.remove('hidden');
  const o = rt.camOverride; rt.camOverride = null;
  if (ease > 0 && o) rt.camLeave = { pos: o.pos, look: o.look, t: 0, dur: ease };   // the camera eases back behind the ship (ui/camera.js)
  clearCaption();
}
/** each frame, real time, before the simulation step (main.js): what a scripted scene wants this frame */
export function endScenesTick(rawDt) { if (rt.endTick) rt.endTick(rawDt); }

// ---------------------------------------------------------------- the hum (The Tune Is Kept)
// Eight flames in a bow. The next one breathes and is hummed softly; hum it back (a click, a tap, or Space) and it stays lit and the
// following one breathes. There is no clock and no wrong answer: the flame waits as long as you do, and after a long while it
// is answered by itself, so the only gentle ending can never be failed or stuck (owner, 2026-12-20: click, tap or one key; RULES 20a).
const TUNE = [349.2, 415.3, 523.3, 466.2, 415.3, 392.0, 415.3, 349.2];   // F Ab C Bb Ab G Ab F (a draft: the Two Players' own recordings answer next)
const HUM_WAIT = 16;
export function humGame(audio, done) {
  const el = document.createElement('div'); el.id = 'humGame';
  const flames = TUNE.map((_, i) => { const f = document.createElement('i'); const a = (i / (TUNE.length - 1) - 0.5) * 1.5; f.style.left = `calc(50% + ${Math.sin(a) * 34}vmin)`; f.style.top = `calc(46% - ${Math.cos(a) * 12}vmin + ${Math.abs(a) * 6}vmin)`; el.appendChild(f); return f; });
  document.body.appendChild(el); requestAnimationFrame(() => el.classList.add('on'));
  hold();
  let i = 0, wait = 0, cue = 0, gone = false, hum = 0;
  const ctx = () => audio && audio.ctx, out = () => audio && (audio.master || audio.ctx.destination);
  const voice = (f, vol, len = 1.5) => {   // a hum: a soft sine and its octave below, a slow breath on it
    const c = ctx(); if (!c || c.state === 'suspended') return;
    const t = c.currentTime, g = c.createGain(), o = c.createOscillator(), o2 = c.createOscillator(), v = c.createOscillator(), vg = c.createGain();
    o.type = 'sine'; o.frequency.value = f; o2.type = 'triangle'; o2.frequency.value = f / 2; v.frequency.value = 5; vg.gain.value = f * 0.004; v.connect(vg); vg.connect(o.frequency);
    g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol, t + 0.25); g.gain.exponentialRampToValueAtTime(0.0008, t + len);
    o.connect(g); o2.connect(g); g.connect(out()); o.start(t); o2.start(t); v.start(t); o.stop(t + len + 0.1); o2.stop(t + len + 0.1); v.stop(t + len + 0.1);
  };
  const mark = () => flames.forEach((f, k) => { f.className = k < i ? 'lit' : k === i ? 'next' : ''; });
  const finish = () => {
    if (gone) return; gone = true; clearInterval(timer);
    removeEventListener('keydown', onKey, true); removeEventListener('keyup', swallow, true); el.removeEventListener('pointerdown', onTap);
    el.classList.add('end'); setTimeout(() => { el.remove(); rt.endLock = false; done(); }, 1700);
  };
  const answer = () => {
    if (gone || i >= TUNE.length) return;
    voice(TUNE[i], 0.5, 1.8); i++; wait = 0; cue = 1.1; mark();
    if (i >= TUNE.length) setTimeout(finish, 1400);
  };
  const onTap = (e) => { e.preventDefault(); e.stopPropagation(); if (hum > 0.4) answer(); };
  const swallow = (e) => { e.stopImmediatePropagation(); e.preventDefault(); };
  const onKey = (e) => { e.stopImmediatePropagation(); e.preventDefault(); if (e.type === 'keydown' && e.code === 'Space' && !e.repeat && hum > 0.4) answer(); };   // the one key
  el.addEventListener('pointerdown', onTap); addEventListener('keydown', onKey, true); addEventListener('keyup', swallow, true);
  let pad = false;   // the pad's A answers too (RULES 20a's exception covers one button)
  const timer = setInterval(() => {
    if (gone) return; hum += 0.1; wait += 0.1; cue -= 0.1;
    if (cue <= 0 && i < TUNE.length) { voice(TUNE[i], 0.16, 1.4); cue = 3.4; }   // the next flame is hummed to you, softly, again and again
    if (wait > HUM_WAIT) answer();                                                // nobody answered for a long while: it answers itself
    const gp = navigator.getGamepads ? [...navigator.getGamepads()].find((g) => g && g.connected) : null;
    const down = !!(gp && gp.buttons[0] && gp.buttons[0].pressed); if (down && !pad && hum > 0.4) answer(); pad = down;
  }, 100);
  mark(); cue = 1.6;
  return { stop() { finish(); } };
}

// ---------------------------------------------------------------- The Tune Is Kept: the shot
/** the Table's island, if it is near (the same search as endcards.js, which does not export its own) */
function tableDesc() {
  const L = LM.table; if (!L || !G.world) return null;
  for (let dz = -1; dz <= 1; dz++) for (let dx = -1; dx <= 1; dx++) { const d = G.world.desc(Math.round(L.x / 110) + dx, Math.round(L.z / 110) + dz); if (d && d.lm === 'table') return d; }
  return null;
}
/** the Gull at anchor off the Table on a still, clear night (like Good Dreams, later and quieter); the camera crosses the water toward her,
 *  low, and rises a little as the violin answers; the lines come over it */
export function tuneShot(lines, onDone) {
  const d = tableDesc(), ship = G.ship;
  hold();
  if (d && ship) {
    const R = shoreR(d, 0) + 26;
    ship.pos.set(d.x + R, 0, d.z + 8); ship.heading = Math.PI; ship.speed = 0; ship.trim = 0; ship.vel = null; ship.yaw = 0;
    state.time = 0.8;   // the first of the night: stars, the lanterns lit at both ends, light enough still to see her by
    const w = G.weather; w.calmHold = 240; w.cloud = 0; w.rain = 0; w.storm = 0; w.fog = 0;
    rt.camHeading = Math.PI; rt.yawT = 0; rt.camYaw = 0;
    const P = ship.pos, T = { t: 0 };
    rt.endTick = (dt) => {
      T.t += dt; const k = smooth(0, 26, T.t);
      rt.camOverride = { pos: [P.x - 22 + 8 * k, 2.2 + 1.6 * k, P.z - 3.5 + 2.5 * k], look: [P.x, 3.4 + 0.5 * k, P.z - 0.5 * k] };   // the Gull side on, drawn in slowly
    };
    rt.endTick(0);
  }
  let i = 0;
  const next = () => { if (i < lines.length) caption(lines[i++], 5200, next); else onDone(); };
  setTimeout(next, 3000);
}

// ---------------------------------------------------------------- The Unseen Throw: going back to the boat
/** the ship takes herself away from the Table, slowly; the camera stands on her aft deck looking back over the stern, and the Table shrinks
 *  in the dark behind her; then the helm is yours (the world turns a few minutes on: endgame.js) */
export function walkBack(line, onDone) {
  const L = LM.table, ship = G.ship; if (!L || !ship) { onDone && onDone(); return; }
  hold();
  const ax = ship.pos.x - L.x, az = ship.pos.z - L.z, dl = Math.hypot(ax, az) || 1, ux = ax / dl, uz = az / dl;   // away from the Table
  ship.heading = Math.atan2(ux, -uz); ship.vel = null; rt.camHeading = ship.heading; rt.yawT = 0; rt.camYaw = 0;
  const w = G.weather; if (w) { w.calmHold = 120; w.storm = 0; w.rain = 0; }
  const T = { t: 0, v: 0, back: false };
  const D = 24;   // seconds under her own sail, then hers no more
  rt.endTick = (dt) => {
    T.t += dt; T.v = 4.6 * smooth(0, 5, T.t) * (1 - 0.35 * smooth(D - 4, D, T.t));
    ship.speed = T.v; ship.heading = Math.atan2(ux, -uz);
    const P = ship.pos;   // the aft deck, looking back past the stern at the Table
    rt.camOverride = { pos: [P.x - ux * 5.2, 5.6, P.z - uz * 5.2], look: [L.x, 5.5, L.z] };   // up on the aft deck, over the stern rail, the Table beyond
    if (T.t > D && !T.back) { T.back = true; releaseLive(3.5); onDone && onDone(); }
  };
  if (line) setTimeout(() => caption(line, 5600), 2200);
}
