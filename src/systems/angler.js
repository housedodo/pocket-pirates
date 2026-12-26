// The light far out (owner, 2026-12-26: "a rumor of a big anglerfish... in the far outskirts, seen as a light in the night... a specific build
// for the rod... a big feast for Grander Bay and the neighbouring islands, and help to the fishermen it has plagued").
//   stage 0  the light shows on the water at night; neighbouring harbours speak of torn nets
//   stage 1  heard in the Grander Bay tavern: a rumour on the chart; the shipwright will make the heavy rod
//   stage 2  the rod is built (hardwood, iron, coir, brass, left with the shipwright over as many trips as it takes, then the bench)
//   stage 3  landed (its own hard fight, greatfish.js) and in tow. Lose it and it goes down: two days before the light shows again
//   stage 4  brought to Grander Bay: the feast, the pay, the thanks of the water round about
// Only parts of it are ever seen until it is landed. Before the rod is built, coming close at night is paid for in planking.
// State: state.story.angler = { stage, store: { good: n }, day, retry }. Why it is out there is not told.
import * as THREE from 'three';
import { state } from '../core/state.js';
import { rt, G } from '../core/runtime.js';
import { scene } from '../core/engine.js';
import { mats } from '../psx.js';
import { Builder } from '../builder.js';
import { TILE } from '../textures.js';
import { voice, mara, chip } from '../ui/tell.js';
import { pxi } from '../pixelui.js';
import { openBench } from '../ui/bench.js';
import { cargo, GOODS } from './trade.js';
import { repOf, bearingName } from '../jobs.js';
import { gateRadius } from '../objectives.js';
import { buildAngler, LURE } from '../anglerfish.js';
import { greatFish } from '../greatfish.js';

export const BAY = '8,-8';
export const LAIR = { x: 1330, z: -1370 };
export const ROD = { hardwood: 2, iron: 3, coir: 2, brass: 2 }, ROD_FEE = 150, PAY = 600;
const SIZE = 1.6;                    // 24 long as built: about five of the Gull
const NEAR_R = 500, FEAST_DAYS = 3, CAST_R = 58, STRIKE_R = 46, SHOW_R = 220, SEE_R = 1300, GLOW_D = 240;
export const WAIT_DAYS = 2;

const Q = () => state.story.angler || (state.story.angler = { stage: 0, store: {}, day: 0 });
export const anglerStage = () => Q().stage;
const now = () => (state.dayN || 0) + state.time;
/** gone down after a lost fight: no light, no cast, no strike until the days have passed (the rod is kept) */
export const anglerDown = () => now() < (Q().retry || 0);
const bay = () => G.world && G.world.desc(8, -8);
const need = (k) => Math.max(0, ROD[k] - (Q().store[k] || 0));
const complete = () => Object.keys(ROD).every((k) => (Q().store[k] || 0) + (cargo()[k] || 0) >= ROD[k]);
const night = () => state.time > 0.8 || state.time < 0.21;
/** can the captain sail that far yet? (the chapter fog) */
const reach = () => gateRadius(state, true) >= Math.hypot(LAIR.x, LAIR.z) + 40;

// ------------------------------------------------------------ the harbour: the tavern's talk and the shipwright's rod
export function anglerRows(d, tab) {
  if (!d || d.id !== BAY) return '';
  const q = Q();
  if (tab === 'tavern') {
    if (q.stage === 0 && reach()) return `<div class="sec">A LIGHT OUT THERE</div><div class="qrow letter"><div><b>${pxi('talk')} A fisherman with a torn net wants a word.</b></div><button id="anglerHear">Listen</button></div>`;
    if (q.stage === 2 && anglerDown()) return `<div class="sec">A LIGHT OUT THERE</div><small>"Gone down. No light out there. Give it ${Math.ceil(q.retry - now()) > 1 ? 'two days' : 'another day'}."</small>`;
    if (q.stage === 1 || q.stage === 2) return `<div class="sec">A LIGHT OUT THERE</div><small>"Out ${bearingName(LAIR.x - d.x, LAIR.z - d.z)}, past the last islands. Go after dark."</small>`;
    return '';
  }
  if (tab !== 'wright' || q.stage !== 1) return '';
  const list = Object.keys(ROD).map((k) => `${q.store[k] || 0}/${ROD[k]} ${GOODS[k].name.toLowerCase()}`).join(' · ');
  const toLeave = Object.keys(ROD).some((k) => need(k) && cargo()[k]);
  return `<div class="sec">THE HEAVY ROD</div><div class="qrow"><div><b>${pxi('rod')} A rod that will hold it</b><br><small>${list} · ${ROD_FEE} g</small></div><button id="anglerLeave" ${toLeave ? '' : 'disabled'}>Leave what you carry</button></div>`
    + `<div class="qrow"><div><b>${pxi('paint')} At the bench</b></div><button id="anglerBuild" ${complete() && state.gold >= ROD_FEE ? '' : 'disabled'}>Build it</button></div>`;
}
export function anglerBind(pane, d, redraw) {
  if (!d || d.id !== BAY) return;
  const q = Q(), on = (id, fn) => { const b = pane.querySelector('#' + id); if (b) b.addEventListener('click', () => { fn(); redraw(); }); };
  on('anglerHear', () => {
    q.stage = 1;
    state.rumoured.angler = { name: 'A light at night', x: LAIR.x - 40, z: LAIR.z + 50, source: 'Grander Bay', found: false };
    G.audio.play('chapter');
    voice('fisher', `A light far out ${bearingName(LAIR.x - d.x, LAIR.z - d.z)}, low on the water. Two boats rowed to it. One came back, with half a stern.`);
    setTimeout(() => voice('The shipwright', 'No line of yours will hold that. Bring me the makings and I will build one that does.'), 5200);
  });
  on('anglerLeave', () => {
    const C = cargo();
    for (const k of Object.keys(ROD)) { const n = Math.min(C[k] || 0, need(k)); if (n) { q.store[k] = (q.store[k] || 0) + n; C[k] -= n; if (C[k] <= 0) delete C[k]; } }
    G.audio.play('buy');
  });
  on('anglerBuild', () => {
    if (!complete() || state.gold < ROD_FEE) return;
    openBench('rod', 0, () => {
      const C = cargo();
      for (const k of Object.keys(ROD)) { const n = need(k); if (n) { C[k] -= n; if (C[k] <= 0) delete C[k]; } }
      q.store = {}; state.gold -= ROD_FEE; q.stage = 2; G.audio.play('treasure'); chip('rod', 'The heavy rod');
      voice('The shipwright', 'There. Hardwood butt, iron where it counts. Cast at the light, and hold on.');
      redraw();
    });
  });
}
/** the tavern talk of the water round about (systems/quaytalk.js) */
export function anglerTalk(d) {
  const b = bay(); if (!b || d.id === BAY || Math.hypot(d.x - b.x, d.z - b.z) > NEAR_R) return null;
  const q = Q(), told = q.told || (q.told = {}), after = q.stage === 4;
  if (told[d.id] === (after ? 2 : 1)) return null;
  told[d.id] = after ? 2 : 1;
  const L = after ? ['Nets came up whole. Whole! That is your doing, Captain.', 'The boats are out past dark again.', 'We ate like lords. My children still talk of it.']
    : ['Nets torn clean through. Third time this month.', 'We do not fish after sundown now. Not with that light out there.', 'Something took the whole stern off my cousin\'s boat.'];
  return { speaker: 'fisher', text: L[Math.abs(d.seed || 0) % L.length] };
}
/** the water round Grander Bay fishes better once it is gone */
export function anglerWait(p) { const b = bay(); return Q().stage === 4 && b && Math.hypot(p.x - b.x, p.z - b.z) < NEAR_R + 200 ? 0.7 : 1; }

// ------------------------------------------------------------ on the water
let mesh = null, glow = null, feast = null, feastDay = null;
let show = null, nextShow = 8, hitAt = -99, dark = 0, fight = 0;
const at = { x: LAIR.x, z: LAIR.z, h: 0 };

function makeGlow() {
  const c = document.createElement('canvas'); c.width = c.height = 32;
  const g = c.getContext('2d');
  for (const [r, col] of [[15, 'rgba(255,190,70,0.16)'], [10, 'rgba(255,200,80,0.3)'], [6, 'rgba(255,214,100,0.8)'], [3, '#fff4c0']]) { g.fillStyle = col; g.beginPath(); g.arc(16, 16, r, 0, Math.PI * 2); g.fill(); }
  const tex = new THREE.CanvasTexture(c); tex.magFilter = THREE.NearestFilter; tex.minFilter = THREE.NearestFilter;
  const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, transparent: true, depthWrite: false, fog: false, blending: THREE.AdditiveBlending }));
  s.visible = false; s.renderOrder = 5; scene.add(s); return s;
}
function body() { if (!mesh) { mesh = new THREE.Mesh(buildAngler(), mats.props); mesh.scale.setScalar(SIZE); mesh.visible = false; mesh.frustumCulled = false; mesh.rotation.order = 'YZX'; scene.add(mesh); } return mesh; }
/** put it at (x, z), heading h (sailing heading), its middle at y, nose up by pitch */
function place(x, z, h, y, pitch = 0) { const m = body(); m.visible = true; m.position.set(x, y, z); m.rotation.set(0, Math.PI / 2 - h, pitch); at.h = h; }
const lurePoint = () => { const c = Math.cos(mesh.rotation.y), s = Math.sin(mesh.rotation.y); return [mesh.position.x + LURE[0] * SIZE * c, mesh.position.y + LURE[1] * SIZE, mesh.position.z - LURE[0] * SIZE * s]; };

// the parts that break the surface: how high its middle comes, and the tip of its nose
const PARTS = [
  { y: -9.6, pitch: -0.05, len: 7 },    // the sails on its back
  { y: -8.4, pitch: 0.22, len: 6 },     // the brow and the stalk
  { y: -9.4, pitch: -0.34, len: 4.5 },  // the tail
];

export function anglerTick(dt, t) {
  if (!G.ship || !G.world) return;
  const q = Q(), S = G.ship.pos;
  if (!glow) glow = makeGlow();
  dark = Math.max(0, dark - dt);
  feastTick(q, t);
  if (q.stage >= 3) { glow.visible = false; towTick(q, t); return; }
  const lx = LAIR.x + Math.sin(t * 0.05) * 26, lz = LAIR.z + Math.cos(t * 0.037) * 22, d = Math.hypot(lx - S.x, lz - S.z);
  const fishing = G.fishing && G.fishing.bossRun;
  if (fishing) {   // on the line: more of it each round, off the starboard side
    fight += dt;
    const F = G.fishing.fight, h = G.ship.heading, rx = Math.cos(h), rz = Math.sin(h), k = F ? F.meter : 0, hard = F && F.phase === 'pull' ? 2.6 : 1;   // more of it as the line comes in
    const y = -8.4 + 6.2 * k + Math.sin(fight * 2.3 * hard) * 1.3, x = S.x + rx * 30 + Math.sin(fight * 0.7 * hard) * 5, z = S.z + rz * 30 + Math.cos(fight * 0.9 * hard) * 5;
    place(x, z, h - Math.PI / 2 + Math.sin(fight * 0.6 * hard) * 0.5, y, Math.sin(fight * 1.7 * hard) * 0.18 + k * 0.16);
    G.fishing.pos = { x: lurePoint()[0], z: lurePoint()[2] };
  } else if (d < SHOW_R && !anglerDown()) {
    if (!show && (nextShow -= dt) <= 0) { show = { kind: Math.floor(Math.random() * PARTS.length), t: 0 }; nextShow = 12 + Math.random() * 14; }
    if (show) {
      const P = PARTS[show.kind]; if (!show.hold) show.t += dt;
      const k = Math.sin(Math.min(1, show.t / P.len) * Math.PI);
      const hd = Math.atan2(S.x - lx, -(S.z - lz)) + 1.35;
      place(lx - Math.sin(hd) * LURE[0] * SIZE, lz + Math.cos(hd) * LURE[0] * SIZE, hd, -20 + (P.y + 20) * k, P.pitch);
      if (show.t >= P.len) { show = null; mesh.visible = false; }
    } else if (mesh) mesh.visible = false;
  } else { show = null; if (mesh) mesh.visible = false; }
  // the light: at night, seen from far off; far ones are drawn nearer and smaller, on the same bearing
  const lit = night() && d < SEE_R && !dark && !rt.gateOnly && (!anglerDown() || !!fishing);
  glow.visible = lit;
  if (lit) {
    let gx = lx, gy = 2.6 + Math.sin(t * 1.1) * 0.5, gz = lz, s = 6;
    if ((show || fishing) && mesh.visible) { const p = lurePoint(); if (p[1] > 0.6) [gx, gy, gz] = p; }
    if (d > GLOW_D) { const k = GLOW_D / d; gx = S.x + (gx - S.x) * k; gz = S.z + (gz - S.z) * k; gy = 2.2; s = Math.max(2.6, 6 * k * 1.6); }
    glow.position.set(gx, gy, gz); glow.scale.setScalar(s * (1 + Math.sin(t * 2.6) * 0.08));
    if (d < GLOW_D && q.stage < 3 && !q.saw) { q.saw = 1; mara('angler_light'); }
  }
  // without the rod, close at night, it strikes
  if (!fishing && q.stage < 2 && night() && !dark && !anglerDown() && d < STRIKE_R && !rt.boat && t - hitAt > 40) {
    hitAt = t; dark = 30; state.hp = Math.max(1, state.hp - Math.round(G.ship.mods.maxHp * 0.18)); rt.lastHit = rt.tNow;
    show = { kind: 1, t: 0 }; G.audio.play('thunder'); mara('angler_strike');
  }
}
/** interact.js: with the rod, at night, close to the light */
export function anglerInteract() {
  if (Q().stage !== 2 || rt.boat || (G.fishing && (G.fishing.active || G.fishing.pending))) return null;
  if (!night() || dark || anglerDown() || Math.hypot(LAIR.x - G.ship.pos.x, LAIR.z - G.ship.pos.z) > CAST_R + 30) return null;
  return { kind: 'angler', key: 'angler', prompt: '[E] Cast for the light' };
}
export function anglerCast() {
  fight = 0; show = null; G.audio.play('cast');
  Q().retry = now() + WAIT_DAYS;   // set as the line goes out, so leaving mid-fight is losing it too
  G.fishing.boss({ id: 'greatangler', name: 'the light', diff: 0.9, dark: true }, greatFish, {
    done: (won) => {
      if (won) { const q = Q(); q.stage = 3; delete q.retry; if (state.rumoured.angler) state.rumoured.angler.found = true; G.audio.play('success'); mara('angler_land'); }
      else { if (mesh) mesh.visible = false; G.audio.play('fail'); mara('angler_lost'); }
    },
  });
}
/** in tow: it lies in the water astern until she is in Grander Bay */
function towTick(q, t) {
  const b = bay(); if (!b) return;
  if (q.stage === 3) {
    const h = G.ship.heading, fx = Math.sin(h), fz = -Math.cos(h);
    place(G.ship.pos.x - fx * 9 - fz * 15, G.ship.pos.z - fz * 9 + fx * 15, h, -5.6 + Math.sin(t * 1.3) * 0.3, 0.02);
    if (Math.hypot(G.ship.pos.x - b.x, G.ship.pos.z - b.z) < 120) arrive(q, b);
  } else if (mesh && !(feast && feast.visible)) mesh.visible = false;
}
function arrive(q, b) {
  q.stage = 4; q.day = state.dayN || 0; q.told = {};
  state.gold += PAY; chip('coin', `+${PAY}`);
  repOf(state, BAY).deliveries += 3;
  const cx = Math.round(b.x / 110), cz = Math.round(b.z / 110);
  for (let i = -5; i <= 5; i++) for (let j = -5; j <= 5; j++) { const o = G.world.desc(cx + i, cz + j); if (o && o.type === 'harbour' && o.id !== BAY && Math.hypot(o.x - b.x, o.z - b.z) < NEAR_R) repOf(state, o.id).deliveries += 2; }
  G.audio.play('treasure');
  voice('harbourmaster', 'Lay the tables. All of them. Send the boats round: every harbour eats tonight.');
  setTimeout(() => mara('angler_feast'), 6000);
}
/** the feast at Grander Bay, for some days: the fish drawn up by the shore, long tables, fires and flags. Afterwards its lure hangs by the pier */
function feastTick(q, t) {
  const b = bay();
  if (q.stage !== 4 || !b || Math.hypot(b.x - G.ship.pos.x, b.z - G.ship.pos.z) > 420) { if (feast) feast.visible = false; return; }
  const on = (state.dayN || 0) - q.day < FEAST_DAYS;
  if (!feast || feastDay !== on) { if (feast) { scene.remove(feast); feast.geometry.dispose(); } feast = buildFeast(b, on); feastDay = on; scene.add(feast); }
  feast.visible = true;
  if (on) {   // on its side off the shore to the right of the pier, part of it out of the water
    const th = b.dockTh, c = Math.cos(th), s = Math.sin(th), x = 4, z = 30;   // beyond the harbour, on the far side of the island
    place(b.x - z * c + x * s, b.z - z * s - x * c, th - Math.PI / 2 + 1.57, -3.4, 0);
    mesh.rotation.x = 0.55;
  } else if (mesh) mesh.visible = false;
}
function buildFeast(d, on) {
  const B = new Builder(), turn = Math.PI / 2 - d.dockTh, y = 0.9;
  B.push(0, 0, 0, turn);
  if (on) {
    for (const [x, z] of [[-12, 4], [-5, 5.5], [8, 4.5], [13.5, 1.5]]) {   // long tables with what there is to eat, and benches
      B.box(x, y + 0.55, z, 3.4, 0.14, 1.1, '#a8743c', TILE.planks); for (const sx of [-1.4, 1.4]) B.box(x + sx, y, z, 0.18, 0.55, 0.8, '#6a4424', TILE.bark);
      for (const sz of [-0.85, 0.85]) B.box(x, y + 0.25, z + sz, 3.2, 0.12, 0.34, '#8a5a30', TILE.planks);
      for (let i = 0; i < 4; i++) { B.cyl(x - 1.2 + i * 0.8, y + 0.69, z, 0.3, 0.22, 0.1, 7, '#e8dcc0'); B.blob(x - 1.2 + i * 0.8, y + 0.9, z, 0.24, 0.16, 0.18, i % 2 ? '#c8804a' : '#d8b068', TILE.white, 0.3, i + Math.round(x)); }
    }
    for (const [x, z] of [[-8.5, 2], [11, 6.5]]) { for (let i = 0; i < 5; i++) B.box(x + Math.cos(i * 1.26) * 0.55, y, z + Math.sin(i * 1.26) * 0.55, 0.35, 0.25, 0.35, '#7a7268', TILE.stone); for (let i = 0; i < 3; i++) B.cyl(x + (i - 1) * 0.2, y + 0.1, z, 0.28 - i * 0.04, 0.02, 0.8 + (i % 2) * 0.35, 5, ['#ff8a30', '#ffc040', '#ffd860'][i], TILE.glow); }
    for (const x of [-15, -6, 6, 15]) { B.box(x, y, 7.5, 0.16, 3.4, 0.16, '#5a3a22', TILE.bark); B.box(x, y + 3.4, 7.5, 0.42, 0.5, 0.42, '#ffd070', TILE.glow); }
    for (const [x0, x1] of [[-15, -6], [6, 15]]) for (let i = 1; i < 10; i++) { const x = x0 + (x1 - x0) * i / 10; B.box(x, y + 3.0 - Math.sin(i / 10 * Math.PI) * 0.6, 7.5, 0.5, 0.45, 0.06, ['#c8503a', '#e0b040', '#4a78a8'][i % 3], TILE.sail); }
  }
  // its lure, on a post by the pier, for good
  B.box(-4.2, y, 9, 0.22, 3.6, 0.22, '#5a3a22', TILE.bark); B.box(-3.6, y + 3.4, 9, 1.4, 0.16, 0.16, '#8a6054', TILE.bark); B.blob(-3.0, y + 2.7, 9, 0.45, 0.58, 0.45, '#ffd860', TILE.glow, 0.12, 5);
  B.pop();
  const m = new THREE.Mesh(B.geometry(), mats.props); m.position.set(d.x, 0, d.z); return m;
}
export const anglerDebug = { stage: (n) => { const q = Q(); q.stage = n; delete q.retry; if (n === 4) q.day = state.dayN || 0; return q; }, lair: LAIR, get q() { return Q(); }, cast: () => anglerCast(), get mesh() { return mesh; }, get glow() { return glow; }, surface: (k) => { show = { kind: k, t: PARTS[k].len / 2, hold: true }; } };
