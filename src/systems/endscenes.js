// The endings that are played, not shown (owner, 2026-12-20; the painted cards stay only where a card is still the better picture):
//   - The Tune Is Kept: first the hum (humGame: eight flames, answered one by one; nobody can fail it), then a live shot of the Gull at
//     anchor off the Table on a still night while the violin answers (tuneShot); the ending's line comes up over the live view
//   - The Unseen Throw: no card. You go back to the boat and the ship takes you away by herself while the Table shrinks in the stern
//     and the sea goes quiet (walkBack); the helm is yours again when it is a speck, and the world turns a few minutes later (endgame.js)
//   - Your Seat is seatroom.js (run from endgame.js startSeat)
// No words of its own: the lines are the endings' own (table.js). The HUD stays off while any of these runs (RULES 16).
import { createEclipseRift } from '../eclipserift.js';
import { rt, G } from '../core/runtime.js';
import { state } from '../core/state.js';
import { LM } from '../landmarks.js';
import { shoreR } from '../world.js';
import { $ } from '../ui/dom.js';

const smooth = (a, b, v) => { const k = Math.max(0, Math.min(1, (v - a) / (b - a))); return k * k * (3 - 2 * k); };

// ---------------------------------------------------------------- a caption over any live scene
let capEl = null, capGen = 0;
/** one line, faded in and out over the live view; `after` runs when it has gone */
export function caption(text, ms = 4200, after = null) {
  if (!capEl) { capEl = document.createElement('div'); capEl.id = 'endCap'; document.body.appendChild(capEl); }
  const gen = ++capGen; capEl.textContent = text; capEl.classList.add('on');
  setTimeout(() => { if (gen !== capGen) return; capEl.classList.remove('on'); setTimeout(() => { if (gen === capGen && after) after(); }, 900); }, ms);
}
export function clearCaption() { capGen++; if (capEl) capEl.classList.remove('on'); }

// ---------------------------------------------------------------- the lock: helm, HUD, Mara
/** the view is scripted: no helm, no HUD, no remarks, until release() */
export function hold() { rt.endLock = true; document.body.classList.add('endlock'); const h = $('hud'); if (h) h.classList.add('hidden'); }
export function releaseLive(ease = 0) {
  rt.endLock = false; rt.endTick = null; rt.endSail = null; document.body.classList.remove('endlock');
  if (rt.endCleanup) { rt.endCleanup(); rt.endCleanup = null; }
  const h = $('hud'); if (h) h.classList.remove('hidden');
  const o = rt.camOverride; rt.camOverride = null;
  if (ease > 0 && o) rt.camLeave = { pos: o.pos, look: o.look, t: 0, dur: ease };   // the camera eases back behind the ship (ui/camera.js)
  clearCaption();
}
/** each frame, real time, before the simulation step (main.js): what a scripted scene wants this frame */
export function endScenesTick(rawDt) { if (rt.endTick) rt.endTick(rawDt); }

// ---------------------------------------------------------------- the hum (The Tune Is Kept)
// Eight flames in a bow, and under each the arrow that hums it. The arrows are four notes (left F, up Ab, right C, down Bb): press the one
// under the breathing flame and it is hummed back and stays lit. The next flame is hummed to you softly, again and again, so it can be
// played by ear. There is no clock and no way to fail: a wrong arrow only sounds its own note and the flame waits; after a long while the
// flame answers itself. The arrow keys, the pad's d-pad, or a tap on the arrows drawn below (owner, 2026-12-20; RULES 20a's one exception).
const NOTE = { L: 349.2, U: 415.3, R: 523.3, D: 466.2 };           // F4 Ab4 C5 Bb4: the four arrows
const TUNE = ['L', 'U', 'R', 'D', 'R', 'U', 'D', 'L'];             // F Ab C Bb C Ab Bb F (a draft: the Two Players' own recordings answer next)
const CODE = { ArrowLeft: 'L', ArrowUp: 'U', ArrowRight: 'R', ArrowDown: 'D' };
const HUM_WAIT = 22;
/** a 7x7 pixel arrow, drawn small and shown pixelated (STYLE.md 2) */
function paintArrow(cv, dir, col) {
  const up = ['...#...', '..###..', '.#####.', '...#...', '...#...', '...#...', '...#...'];
  cv.width = cv.height = 7; const c = cv.getContext('2d'); c.clearRect(0, 0, 7, 7); c.fillStyle = col;
  for (let y = 0; y < 7; y++) for (let x = 0; x < 7; x++) if (up[y][x] === '#') {
    const [px, py] = dir === 'U' ? [x, y] : dir === 'D' ? [x, 6 - y] : dir === 'L' ? [y, x] : [6 - y, x];   // rotated: the same shape every way
    c.fillRect(px, py, 1, 1);
  }
  return cv;
}
const arrowIcon = (dir, col) => paintArrow(document.createElement('canvas'), dir, col);
export function humGame(audio, done) {
  const el = document.createElement('div'); el.id = 'humGame';
  const flames = [], marks = [];
  TUNE.forEach((d, i) => {
    const a = (i / (TUNE.length - 1) - 0.5) * 1.6, x = `calc(50% + ${Math.sin(a) * 36}vmin)`, y = 33 + Math.abs(a) * 7;
    const f = document.createElement('i'); f.style.left = x; f.style.top = `${y}vmin`; el.appendChild(f); flames.push(f);
    const m = arrowIcon(d, '#8a7e9a'); m.className = 'hmark'; m.style.left = x; m.style.top = `${y + 6}vmin`; el.appendChild(m); marks.push(m);
  });
  const pad4 = document.createElement('div'); pad4.className = 'hpad';   // the four notes, to tap: a cross at the bottom
  const keys = {}; for (const d of ['U', 'L', 'D', 'R']) { const b = document.createElement('b'); b.className = `k${d}`; b.appendChild(arrowIcon(d, '#fff4d8')); b.addEventListener('pointerdown', (e) => { e.preventDefault(); e.stopPropagation(); press(d); }); pad4.appendChild(b); keys[d] = b; }
  el.appendChild(pad4);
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
  const mark = () => flames.forEach((f, k) => { f.className = k < i ? 'lit' : k === i ? 'next' : ''; marks[k].className = `hmark${k === i ? ' next' : ''}`; paintArrow(marks[k], TUNE[k], k < i ? '#ffe08a' : k === i ? '#ffb050' : '#6a5e80'); });
  const finish = () => {
    if (gone) return; gone = true; clearInterval(timer);
    removeEventListener('keydown', onKey, true); removeEventListener('keyup', swallow, true);
    el.classList.add('end'); setTimeout(() => { el.remove(); rt.endLock = false; done(); }, 1700);
  };
  const bump = (d) => { const k = keys[d]; if (k) { k.classList.add('hit'); setTimeout(() => k.classList.remove('hit'), 160); } };
  function press(d) {
    if (gone || i >= TUNE.length || hum < 0.4) return;
    bump(d);
    if (d === TUNE[i]) { voice(NOTE[d], 0.5, 1.8); i++; wait = 0; cue = 1.1; mark(); if (i >= TUNE.length) setTimeout(finish, 1400); }
    else { voice(NOTE[d], 0.1, 0.7); const f = flames[i]; f.classList.add('no'); setTimeout(() => f.classList.remove('no'), 220); }   // its own note, quietly: the flame waits
  }
  const swallow = (e) => { e.stopImmediatePropagation(); e.preventDefault(); };
  const onKey = (e) => { e.stopImmediatePropagation(); e.preventDefault(); if (e.type === 'keydown' && !e.repeat && CODE[e.code]) press(CODE[e.code]); };
  addEventListener('keydown', onKey, true); addEventListener('keyup', swallow, true);
  const held = {};   // the pad's d-pad: 12 up, 13 down, 14 left, 15 right
  const timer = setInterval(() => {
    if (gone) return; hum += 0.1; wait += 0.1; cue -= 0.1;
    if (cue <= 0 && i < TUNE.length) { voice(NOTE[TUNE[i]], 0.16, 1.4); cue = 3.4; }   // the next flame is hummed to you, softly, again and again
    if (wait > HUM_WAIT && i < TUNE.length) { voice(NOTE[TUNE[i]], 0.5, 1.8); i++; wait = 0; cue = 1.1; mark(); if (i >= TUNE.length) setTimeout(finish, 1400); }   // nobody answered for a long while
    const gp = navigator.getGamepads ? [...navigator.getGamepads()].find((g) => g && g.connected) : null;
    if (gp) for (const [b, d] of [[12, 'U'], [13, 'D'], [14, 'L'], [15, 'R']]) { const dn = !!(gp.buttons[b] && gp.buttons[b].pressed); if (dn && !held[d]) press(d); held[d] = dn; }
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
const mix = (a, b, k) => a + (b - a) * k;
/** each ending's scene, from the game's own world at the Table's island (owner, 2026-12-20: "a scene for all endings"). `a`: the ship's place
 *  off the island (P), `d`: the island. time/sky/dread set the light; cam(k, P, d) gives the camera along k = 0..1 over `len` seconds; the
 *  ending's line comes over it, then the card's buttons over the live view. The painted cards (endcards.js) are no longer shown. */
const SHOTS = {
  tune: { time: 0.7, ship: true, len: 26, dread: 0, force: { cloud: 0.06, rain: 0, storm: 0, fog: 0, calm: 1 }, warm: true,   // safe and warm, no dread at all: the golden hour, the Gull at anchor on a kind sea, the lanterns lit, the violin far off; the camera crosses the water to her and rises a little
    cam: (k, P) => ({ pos: [P.x - 20 + 7 * k, 2.4 + 1.6 * k, P.z - 3.5 + 2.5 * k], look: [P.x, 3.6 + 0.5 * k, P.z - 0.5 * k] }) },
  dreams: { time: 0.775, ship: true, len: 24,   // the old card's picture, alive: the Gull side on at anchor, the moon's road, nothing happens
    cam: (k, P) => ({ pos: [P.x - 21 + 3 * k, 2.6 + 0.5 * k, P.z - 0.8], look: [P.x, 3.6, P.z] }) },
  sleep: { time: 0.275, ship: true, len: 26, sky: { cloud: 0.15 },   // first light: the sea has breathed out; the island's table, the Gull off the shore; the camera drifts in
    cam: (k, P, d) => ({ pos: [P.x + 12 - 5 * k, 3.4 + 0.8 * k, P.z + 6], look: [d.x + 8, 5.5, d.z - 2] }) },
  clean: { time: 0.3, ship: false, len: 24,   // the morning after: only a table, and nobody can say who set it; nothing moves but the light
    cam: (k, P, d) => ({ pos: [P.x - 34 + 7 * k, 3.0, d.z + 14], look: [d.x + 6, 4.6, d.z] }) },
  rises: { time: 0.97, ship: false, len: 24, dread: 0.78, sky: { cloud: 0.3 },   // the sea goes very flat, all the way out; the camera looks out and down onto it
    cam: (k, P) => ({ pos: [P.x - 30, 2.4, P.z + 6], look: [P.x + 80, mix(5, 0.2, k), P.z - 12] }) },
  heavy: { time: 0.72, ship: false, len: 26, sky: { cloud: 0.85 }, ships: true,   // dusk, close cloud; two hulls, one at anchor off the table, one running down on her
    cam: (k, P, d) => ({ pos: [P.x - 18, 3.2, P.z + 20], look: [d.x + 36, 3.4 + k, d.z - 14] }) },
};
/** play the scene for an ending, then call onDone (main.js puts the card's buttons over the live view) */
/** She Rises: the Eclipse Rift pixel picture over the live view (eclipserift.js); opening, then loop, then locked when the lines end */
function riftOverlay() {
  const wrap = document.createElement('div');
  wrap.style.cssText = 'position:fixed;inset:0;background:#07050c;display:flex;align-items:center;justify-content:center;z-index:28';
  const cv = document.createElement('canvas'); cv.style.cssText = 'width:min(100vw,calc(100vh*16/9));aspect-ratio:16/9;image-rendering:pixelated';
  wrap.appendChild(cv); document.body.appendChild(wrap);
  const rift = createEclipseRift(cv), t0 = performance.now(); let locked = false, raf = 0;
  const frame = () => {
    const t = (performance.now() - t0) / 1000;
    if (locked) rift.setEndingPhase('ending_lock', t); else if (t < 2) rift.setEndingPhase('opening', t); else rift.setEndingPhase('loop', t - 2);
    raf = requestAnimationFrame(frame);
  };
  frame(); window.__rift = rift;
  return { lock: () => { locked = true; }, stop: () => { cancelAnimationFrame(raf); wrap.remove(); } };
}
export function playShot(id, lines, onDone) {
  const c = SHOTS[id], d = tableDesc(), ship = G.ship;
  hold();
  if (!c || !d || !ship) { setTimeout(onDone, 1500); return; }
  const R = shoreR(d, 0) + 26;
  ship.pos.set(d.x + R, 0, d.z + 8); ship.heading = Math.PI; ship.speed = 0; ship.trim = 0; ship.vel = null; ship.yaw = 0;
  ship.root.visible = !!c.ship; rt.endShip = ship;
  state.time = c.time;
  const w = G.weather; w.calmHold = 240; w.cloud = 0; w.rain = 0; w.storm = 0; w.fog = 0; if (c.sky) Object.assign(w, c.sky);
  if (c.dread != null) rt.forced = c.dread;
  if (c.force) w.force = { ...c.force };               // the weather is held (the Seat's skies do the same)
  if (c.warm) document.body.classList.add('endwarm');   // a warm grade over the whole picture: the one ending that is safe
  rt.camHeading = Math.PI; rt.yawT = 0; rt.camYaw = 0;
  const P = ship.pos, T = { t: 0, ships: [], struck: false };
  if (c.ships && G.traffic) {   // hers at anchor off the table; the other comes in from the open water on her, and runs on past
    const T2 = G.traffic, hx = d.x + R - 26, hz = d.z - 20;
    const her = T2.spawnAt('galleon', 'free', hx, hz, Math.PI, 'live', 0.3); her.special = 'seat'; her.state = 'race'; T.ships.push(her);
    const sx = hx + 70, sz = hz + 120, hh = Math.atan2(hx - sx, -(hz - sz)), sch = T2.spawnAt('schooner', 'free', sx, sz, hh, 'live', 9); sch.special = 'seat'; sch.state = 'race'; T.ships.push(sch);
    her.speed = 0;
  }
  rt.endTick = (dt) => {
    T.t += dt; const k = Math.min(1, T.t / c.len);
    rt.camOverride = c.cam(k * k * (3 - 2 * k), P, d);
    if (c.ships && !T.struck && T.t > 9) { T.struck = true; rt.shake = 0.5; if (G.audio) G.audio.play('bump', { vol: 1 }); }   // the strike, and the run
  };
  const rv = id === 'rises' ? riftOverlay() : null;
  rt.endTick(0);
  rt.endCleanup = () => { if (rv) rv.stop(); document.body.classList.remove('endwarm'); if (c.force) w.force = null; if (c.dread === 0) { rt.forced = null; rt.dread = 0.02; } for (const s of T.ships) { const T2 = G.traffic, i = T2 ? T2.ships.indexOf(s) : -1; if (i >= 0) { T2.scene.remove(s.root); if (s.wake) s.wake.dispose(T2.scene); T2.ships.splice(i, 1); } } T.ships = []; ship.root.visible = true; };
  let i = 0;
  const next = () => { if (i < lines.length) caption(lines[i++], 5600, next); else { if (rv) rv.lock(); onDone(); } };
  setTimeout(next, 3000);
}
/** the Tune's shot (kept by its old name) */
export const tuneShot = (lines, onDone) => playShot('tune', lines, onDone);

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
