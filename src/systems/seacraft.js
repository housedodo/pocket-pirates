// Seacraft: things to do at sea that need no story (owner, 2026-12-10: "do everything but the ship's bell"; the report "slow-burn dread and
// 10 free-roam improvements", improvements 2, 3, 4, 7, 8, 9 and 10; the cat's-paw runs, 1, live in seaplay.js). Each gives a choice that comes
// back again and again, none points at a goal (RULES 11), none puts a word or a number on the HUD (RULES 16). Full game only.
//
//   the glass     hold K: the spyglass up to the eye from the masthead, a narrow round view that sees further through the haze (better with
//                 the spyglass upgrade), and the far shapes' names come up as they do through a glass (places.js labelsTick). E with the
//                 glass up takes a bearing: a pencil line on the chart from where you stood (chartstyles.js). Two of your own lines may
//                 cross on something; the game never says so (RULES 23a). While it is up the mouse or the right stick aims it, no button
//                 held. Once in a game, a long look at one island is answered (systems/stare.js).
//   working water at dawn and dusk in the bright water, gulls gather and dive over fish: fish under them and the bites come fast and big.
//   the wrack     after a blow, wrack floats downwind for a while (barrels in seafeatures.js).
//   running dark  the lamp out at night: raiders and the Toll find you later and lose you sooner (traffic.js, raiders.js); the follower
//                 strikes a dark ship all the same (danger.js).
//   salvage       the drifting derelicts of the middle waters (traffic.js mode 'derelict') can be searched, a round at a time with the anchor
//                 down. Each round finds more and lists her further; she may settle and go down with it. In deep water, lying still draws
//                 the follower sooner (danger.js).
//   one more crate two crates past the hold, lashed on deck (trade.js DECK): she sits lower and sails slower, and a heavy sea can take one
//                 over the side, where it floats a while.
import * as THREE from 'three';
import { rt, G } from '../core/runtime.js';
import { state } from '../core/state.js';
import { DEMO } from '../core/config.js';
import { scene } from '../core/engine.js';
import { tod } from '../daynight.js';
import { waveHeight } from '../ocean.js';
import { U } from '../psx.js';
import { clamp, smoothstep, mulberry32, hash2 } from '../util.js';
import { lootFor } from '../lore.js';
import { rollFind } from '../finds.js';
import { regionAt } from '../regions.js';
import { cargo, onDeck, DECK } from './trade.js';
import { toast } from '../ui/dom.js';
import { stareTick } from './stare.js';
import { device } from '../input.js';

const on = () => !DEMO && rt.started && !rt.titleScene;

// ---------------------------------------------------------------- the glass (improvements 2 and 10)
export const GLASS_FOV = (spy) => 26 - 4 * (spy || 0);   // degrees: the eye's 62 narrows to this
export const BEARING_DAYS = 7, BEARING_MAX = 8, BEARING_LEN = 520;
rt.glass = 0; rt.glassHeld = false;
const canGlass = () => on() && !rt.modal && !rt.boat && !rt.dig && !(G.digGame && G.digGame.active) && !rt.edge && !rt.ashoreCam;
window.addEventListener('keydown', (e) => { if (e.code === 'KeyK' && !e.repeat) rt.glassHeld = true; });
window.addEventListener('keyup', (e) => { if (e.code === 'KeyK') rt.glassHeld = false; });
window.addEventListener('blur', () => { rt.glassHeld = false; });
// the glass is aimed by the mouse or the pad's right stick while it is up, no button held (owner, 2026-12-11: "the spyglass should move with
// the mouse or the joystick then, without needing to press extra"). Sideways turns the view itself (rt.yawT), so the bearing and the view
// agree when the glass comes down; up and down is the glass's own (rt.glassPitch), and it settles back level when the glass comes down.
export const GLASS_AIM = { mouse: 1.15, stick: 1.0, edge: 0.7, edgeBand: 0.035, pitchMin: -0.28, pitchMax: 0.32 };   // in glass views (its field of view): per screen height of mouse; a second at full stick; a second with the cursor at the edge
rt.glassPitch = 0; rt.glassPitchT = 0; rt.padGlass = null; rt.glassCursor = null;
const glassRad = () => THREE.MathUtils.degToRad(GLASS_FOV((state.upgrades && state.upgrades.spyglass) || 0));
/** move the glass by a mouse or finger movement in pixels (ui/camera.js) */
export function glassAim(dx, dy) {
  if (rt.glass < 0.5) return;
  const k = GLASS_AIM.mouse * glassRad() / Math.max(200, window.innerHeight);
  rt.yawT += dx * k; rt.lastCamInput = rt.tNow;
  rt.glassPitchT = clamp(rt.glassPitchT - dy * k, GLASS_AIM.pitchMin, GLASS_AIM.pitchMax);
}
function tickGlass(rawDt) {
  const want = rt.glassHeld && canGlass() ? 1 : 0;
  rt.glass += (want - rt.glass) * Math.min(1, rawDt * (want ? 4 : 6));
  if (rt.glass < 0.002) rt.glass = 0;
  document.body.classList.toggle('glassup', rt.glass > 0.5);
  if (rt.glass > 0.5) {
    const r = glassRad(), P = rt.padGlass, C = rt.glassCursor;   // the narrower the glass, the slower it swings
    let sx = P ? P.x * GLASS_AIM.stick : 0, sy = P ? -P.y * GLASS_AIM.stick : 0;
    if (C && !P && device !== 'pad') {   // the cursor against the window's edge keeps the glass turning that way (the mouse cannot go further)
      const W = window.innerWidth, H = window.innerHeight, b = GLASS_AIM.edgeBand;
      if (C.x < W * b) sx -= GLASS_AIM.edge; else if (C.x > W * (1 - b)) sx += GLASS_AIM.edge;
      if (C.y < H * b) sy += GLASS_AIM.edge * 0.6; else if (C.y > H * (1 - b)) sy -= GLASS_AIM.edge * 0.6;
    }
    if (sx || sy) { rt.yawT += sx * r * rawDt; rt.glassPitchT = clamp(rt.glassPitchT + sy * r * rawDt, GLASS_AIM.pitchMin, GLASS_AIM.pitchMax); rt.lastCamInput = rt.tNow; }
  } else if (!want) rt.glassPitchT = 0;
  rt.glassPitch += (rt.glassPitchT - rt.glassPitch) * Math.min(1, rawDt * 9);
}
/** E with the glass up: a bearing, not an interaction. true when E was taken */
export function glassE() {
  if (rt.glass < 0.6) return false;
  const st = state.story, b = st.bearings || (st.bearings = []), a = (rt.camHeading || 0) + (rt.camYaw || 0);
  b.push({ x: Math.round(G.ship.pos.x), z: Math.round(G.ship.pos.z), a: +a.toFixed(3), d: Math.floor(state.dayN) });
  while (b.length > BEARING_MAX) b.shift();
  if (G.audio) G.audio.play('ui', { vol: 0.4 });
  toast('A bearing, in pencil on the chart.', false, 2500);
  return true;
}
/** the chart's pencil lines: the ones not yet rubbed out (a week) */
export function bearings() { const b = state.story.bearings || []; return b.filter((q) => Math.floor(state.dayN) - q.d < BEARING_DAYS); }

// ---------------------------------------------------------------- working water (improvement 3)
export const WORK_LIFE = 150, WORK_NEAR = 35, WORK_WAIT = 0.15, WORK_BONUS = 0.6;
let work = null, workKey = -1;
const birdGeo = (() => { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute([-0.9, 0.15, 0, 0, 0, 0.15, 0, 0, -0.2, 0.9, 0.15, 0, 0, 0, 0.15, 0, 0, -0.2], 3)); return g; })();
const birdMat = new THREE.MeshBasicMaterial({ color: 0xf2f0ea, side: THREE.DoubleSide, fog: true });
const splashMat = new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0, depthWrite: false, side: THREE.DoubleSide });
function workWindow() { const h = state.time * 24; return h > 5.5 && h < 8.5 ? 0 : h > 16.5 && h < 19.5 ? 1 : -1; }
function startWork(ship) {
  for (let i = 0; i < 12; i++) {
    const a = Math.random() * Math.PI * 2, dist = 140 + Math.random() * 120, x = ship.pos.x + Math.sin(a) * dist, z = ship.pos.z - Math.cos(a) * dist;
    if (G.world.nearest(x, z, 45) || (G.places && G.places.bankFog > 0.05)) continue;
    const birds = [];
    for (let k = 0; k < 7; k++) { const m = new THREE.Mesh(birdGeo, birdMat); m.scale.setScalar(1.3); scene.add(m); birds.push({ m, ph: Math.random() * 6.28, r: 5 + Math.random() * 7, h: 6 + Math.random() * 6, dive: -1 - Math.random() * 6, sp: new THREE.Mesh(new THREE.RingGeometry(0.4, 0.7, 10), splashMat.clone()), st: -1 }); }
    for (const b of birds) { b.sp.rotation.x = -Math.PI / 2; b.sp.visible = false; scene.add(b.sp); }
    work = { x, z, t: 0, birds };
    return;
  }
}
function endWork() { if (!work) return; for (const b of work.birds) { scene.remove(b.m); scene.remove(b.sp); b.sp.geometry.dispose(); b.sp.material.dispose(); } work = null; }
function tickWork(dt) {
  const ship = G.ship, w = workWindow();
  rt.workWait = 1; rt.workBonus = 0;
  if (!work) {
    const key = Math.floor(state.dayN) * 2 + w;
    if (w >= 0 && key !== workKey && (rt.dread || 0) < 0.3 && on() && !rt.modal && !G.world.nearest(ship.pos.x, ship.pos.z, 60)) { workKey = key; if (Math.random() < 0.8) startWork(ship); }
    return;
  }
  work.t += dt;
  const wd = G.wind ? G.wind.dir : 0, life = work.t / WORK_LIFE, leave = smoothstep(0.85, 1, life);
  work.x += Math.sin(wd) * 1.2 * dt; work.z -= Math.cos(wd) * 1.2 * dt;   // the fish move downwind
  const t = rt.tNow || 0;
  for (const b of work.birds) {
    b.ph += dt * (0.9 + 0.4 * Math.sin(b.r)); b.dive -= dt;
    let y = b.h + leave * 30, r = b.r;
    if (b.dive < 0 && b.dive > -1.4 && !leave) { const k = -b.dive / 1.4; y = b.h * (1 - Math.sin(k * Math.PI) * 0.95); r *= 0.6; if (k > 0.45 && b.st < 0) { b.st = 0; b.sp.position.set(work.x + Math.cos(b.ph) * r, waveHeight(work.x, work.z, U.uTime.value, U.uWave.value) + 0.15, work.z + Math.sin(b.ph) * r); b.sp.visible = true; } }
    else if (b.dive <= -1.4) b.dive = 2 + Math.random() * 6;
    const bx = work.x + Math.cos(b.ph) * r, bz = work.z + Math.sin(b.ph) * r;
    b.m.position.set(bx, y, bz); b.m.rotation.set(0, -b.ph, Math.sin(t * 9 + b.r) * 0.5);
    if (b.st >= 0) { b.st += dt; b.sp.scale.setScalar(1 + b.st * 3); b.sp.material.opacity = 0.7 * Math.max(0, 1 - b.st / 0.9); if (b.st > 0.9) { b.st = -1; b.sp.visible = false; } }
  }
  if (Math.hypot(ship.pos.x - work.x, ship.pos.z - work.z) < WORK_NEAR && !leave) { rt.workWait = WORK_WAIT; rt.workBonus = WORK_BONUS; }
  if (work.t > WORK_LIFE || (rt.dread || 0) > 0.35) endWork();
}

// ---------------------------------------------------------------- the wrack after a blow (improvement 4; the barometer dial was removed, owner 2026-12-10)
let blow = 0;
function tickWrack(dt) {
  const w = G.weather; if (!w) return;
  // the wrack after a blow: barrels downwind of the ship for three minutes
  if ((w.storm || 0) > 0.55) blow = 1;
  if (blow && (w.storm || 0) < 0.2) { blow = 0; wrack(); }
}
function wrack() {
  const ship = G.ship, wd = G.wind ? G.wind.dir : 0, n = 4 + Math.floor(Math.random() * 3), key = `wr:${Math.floor(state.dayN)}:${Math.floor(state.time * 100)}`;
  for (let i = 0; i < n; i++) {
    const along = 60 + Math.random() * 90, side = (Math.random() - 0.5) * 70, x = ship.pos.x + Math.sin(wd) * along + Math.cos(wd) * side, z = ship.pos.z - Math.cos(wd) * along + Math.sin(wd) * side;
    if (G.world.nearest(x, z, 20)) continue;
    G.sea.addFloat(x, z, `${key}:${i}`, rt.dread || 0, { ttl: 180 + Math.random() * 60, crate: Math.random() < 0.3 });
  }
}

// ---------------------------------------------------------------- running dark (improvement 7)
rt.darkSight = 1;
function tickDark(dt) {
  const want = rt.lampOut && (tod.night || 0) > 0.5 ? 0.4 : 1;
  rt.darkSight += (want - rt.darkSight) * Math.min(1, dt * 0.5);
}

// ---------------------------------------------------------------- salvage (improvement 8)
export const SALVAGE_ROUND = 8, SALVAGE_ROUNDS = 4, SETTLE_P = 0.1, SALVAGE_DAY = 4;
/** getInteract (interact.js): a derelict in reach */
export function derelictNear() {
  if (DEMO || !G.traffic) return null;
  const S = G.ship;
  for (const s of G.traffic.ships) if (s.mode === 'derelict' && !s.sinking && (s.searched || 0) < SALVAGE_ROUNDS && Math.hypot(s.x - S.pos.x, s.z - S.pos.z) - 2 * ((s.root && s.root.scale.x) || 1) < 24)   // the old one-press boarding (ui/shiptrade.js) is this now
    return { kind: 'derelict', key: 'der' + s.id, s, prompt: s.searched ? '[E] Search her deeper' : '[E] Search her' };
  return null;
}
export function startSalvage(s) {
  const st = state.story, today = Math.floor(state.dayN);
  if (rt.dig) return;
  if (st.salvDay !== today) { st.salvDay = today; st.salvN = 0; }
  if (!s.searched && (st.salvN || 0) >= SALVAGE_DAY) { toast('Enough wrecks for one day. The crew will not go aboard another.', false, 4000); return; }
  if (!s.searched) st.salvN = (st.salvN || 0) + 1;
  s.speed = 0; s.state = 'done';   // no hail to her any more (ui/shiptrade.js)   // she lies to the Gull's anchor while they are aboard
  rt.dig = { key: 'der' + s.id, t: 0, label: s.searched ? 'Searching deeper...' : 'Searching her...', need: SALVAGE_ROUND, done: () => salvageRound(s) };   // the prompt's bar (main.js)
}
function salvageRound(s) {
  const S = G.ship, round = s.searched = (s.searched || 0) + 1, d = rt.dread || 0;
  s.salvList = (s.salvList || 0) + 0.06 * (s.circle || 1);   // she lists further each time: the risk shown, not told
  if (Math.random() < SETTLE_P * round) {
    s.sinking = true; s.sinkT = 0;
    toast('She settles under them. The crew scrambles back with nothing.', d > 0.5, 5000);
    return;
  }
  const raw = lootFor(mulberry32(hash2(Math.round(s.x), Math.round(s.z), 7 + round)), d), loot = G.abyss ? G.abyss.wrongLoot(raw, state) : raw;   // in the deep, as the old boarding did
  const val = Math.round(loot.value * (0.5 + 0.35 * round) * (1 + d) * ((S.mods && S.mods.lootMul) || 1));
  state.gold += val; state.loot.push({ name: loot.name, value: val, dark: loot.dark });
  let more = '';
  if (round >= 2) { const f = rollFind({ world: G.world, d: { x: S.pos.x, z: S.pos.z }, region: regionAt(S.pos.x, S.pos.z, state.seed), dark: d > 0.55 }); if (f) { const said = f.apply(); more = said ? ' ' + said : ` ${f.name}.`; } }
  if (G.audio) G.audio.play('find');
  toast(`${round >= SALVAGE_ROUNDS ? 'Picked bare. ' : ''}${loot.name} (+${val} gold).${more}`, loot.dark, 6000);
}

// ---------------------------------------------------------------- one more crate (improvement 9)
export const DECK_SLOW = 0.06, DECK_SINK = 0.12, SWEEP_EVERY = 30, SWEEP_P = 0.2;
let sweepT = SWEEP_EVERY;
function tickDeck(dt) {
  const S = G.ship, k = onDeck();
  S.loadMul = 1 - DECK_SLOW * k; S.loadSink = DECK_SINK * k;
  if (!k) { sweepT = SWEEP_EVERY; return; }
  const heavy = (rt.seaWave || 1) > 1.35 || ((G.weather && G.weather.storm) || 0) > 0.5;
  if (!heavy || S.anchored) return;
  if ((sweepT -= dt) > 0) return;
  sweepT = SWEEP_EVERY;
  if (Math.random() > SWEEP_P) return;
  const c = cargo(), goods = Object.keys(c).filter((g) => c[g] > 0); if (!goods.length) return;
  const g = goods[Math.floor(Math.random() * goods.length)]; c[g]--; if (c[g] <= 0) delete c[g];
  const x = S.pos.x - Math.sin(S.heading) * 12 + Math.cos(S.heading) * 4, z = S.pos.z + Math.cos(S.heading) * 12 + Math.sin(S.heading) * 4;
  G.sea.addFloat(x, z, `deck:${rt.tNow.toFixed(2)}`, rt.dread || 0, { ttl: 40, crate: true, onPick: () => { const cc = cargo(); cc[g] = (cc[g] || 0) + 1; toast('The crate comes back aboard, wet through.', false, 3000); } });
  toast('A sea comes over and a crate goes with it. It floats, for now.', false, 4500);
}

// ---------------------------------------------------------------- once a frame (main.js)
export function seacraftTick(dt, rawDt, live) {
  tickGlass(rawDt);
  stareTick(dt, live);
  if (DEMO || !G.ship) return;
  tickWrack(dt);
  if (!live || !(dt > 0)) return;
  rt.salvage = !!(rt.dig && /^der/.test(rt.dig.key || ''));   // aboard a derelict: lying still draws the follower sooner (danger.js)
  tickDark(dt); tickWork(dt); tickDeck(dt);
}
/** for tests and the dev panel */
export function seacraftInfo() {
  return { glass: +rt.glass.toFixed(2), darkSight: +rt.darkSight.toFixed(2), work: work ? { x: Math.round(work.x), z: Math.round(work.z), t: Math.round(work.t) } : null,
    salvage: !!rt.salvage, deck: onDeck(), bearings: bearings().length, chain: G.seaplay ? G.seaplay.chain : 0 };
}
/** dev and tests: working water near the ship now; a blow's wrack now */
export function seacraftCue(kind) {
  if (kind === 'work') { endWork(); startWork(G.ship); return !!work; }
  if (kind === 'wrack') { wrack(); return true; }
  return false;
}
export { DECK };
