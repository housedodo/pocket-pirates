// What four of the strange places do (owner, 2026-12-24: "All four together, that works perfectly how you described it"). The places
// themselves are systems/deepforms.js (the tower in the water, the "cistern") and systems/megaliths.js (Still Water, the Lintel, the
// Colonnade). Each does one thing, shows it, and nothing says why. No chart mark, no goal, no line from Mara.
//   the tower      a pontoon with one lamp and a small boat tied to it, nobody there, her oars wet. One thing lies on it each visit. You take
//                  it and leave something of yours: a crate, a good fish, a remnant from the chest. Never gold. What the sea took from you
//                  (a hold that went down, the towed boat) is there before anything else. What you leave stays, the pontoon is a plank
//                  longer and lies further in each time. After the last thing the boat is gone, and there is only the lamp to take.
//   Still Water    a line let down there does not find the bottom, and brings up fish from other seas (fishEnv `still`, fishing.js pick)
//   the Lintel     sail through it and it is really half a day later: the hour, the day and half a day's stores
//   the Colonnade  with the ship's lamp out, the white at the far end is thin, and there is a small light behind it. Sail through and you
//                  are off Tama. With the lamp lit it is a wall, as it was.
// The other strange things (the lattice, the Edge, the gulls over the Mark, the Averted) do nothing, on purpose (owner, same day).
import * as THREE from 'three';
import { Builder } from '../builder.js';
import { TILE } from '../textures.js';
import { mats, psxMaterial, getAtlas } from '../psx.js';
import { scene } from '../core/engine.js';
import { state } from '../core/state.js';
import { rt, G } from '../core/runtime.js';
import { toast, $ } from '../ui/dom.js';
import { buildBoat } from '../gear.js';
import { chestAdd, chestHas, findLook, CHEST, LOOK_IDS } from '../chest.js';
import { GOODS, cargo } from './trade.js';

const S = () => state.story.tower || (state.story.tower = { step: 0, trades: 0, left: [], lost: {}, visit: -1 });
const cap = (t) => t.charAt(0).toUpperCase() + t.slice(1);
const crates = (n, id) => (n === 1 ? `a crate of ${GOODS[id].one}` : `${n} crates of ${GOODS[id].one}`);

// ---------------------------------------------------------------- what the sea took (storybeats.js sinkPlayer, deepseas.js)
/** the hold and the towed boat, when she goes under or the boat swamps: kept, only the newest of each */
export function lostAtSea(hold, boat = 0) {
  const L = S().lost, h = Object.fromEntries(Object.entries(hold || {}).filter(([id, n]) => n > 0 && GOODS[id]));
  if (Object.keys(h).length) L.hold = h;
  if (boat > 0) L.boat = boat;
}

// ---------------------------------------------------------------- what lies on the pontoon, in order. Nothing a harbour sells
const LIST = [{ good: 'bluesalt', n: 2 }, { chest: 'seabottle' }, { look: true }, { chest: 'wetrope' }, { good: 'saffron', n: 2 }, { chest: 'backcompass' }, { look: true }];
const looksLeft = () => LOOK_IDS.some((id) => !(state.story.chest || []).some((x) => x.id === id));
const inChest = (id) => (state.story.chest || []).some((x) => x.id === id);
/** the thing there now: { kind, name } or null (the boat has gone) */
function offer() {
  const T = S();
  if (T.step >= LIST.length) return null;
  if (T.lost.boat && !(state.upgrades.boat > 0)) return { kind: 'boat', name: 'your own boat' };
  if (T.lost.hold) return { kind: 'hold', name: 'the crates you lost', hold: T.lost.hold };
  while (T.step < LIST.length && ((LIST[T.step].look && !looksLeft()) || (LIST[T.step].chest && inChest(LIST[T.step].chest)))) T.step++;
  const o = LIST[T.step]; if (!o) return null;
  if (o.good) return { kind: 'good', name: crates(o.n, o.good), good: o.good, n: o.n };
  if (o.chest) return { kind: 'chest', name: CHEST[o.chest].name.replace(/^A /, 'a '), id: o.chest };
  return { kind: 'look', name: 'the bundle in oilskin' };
}
export const FISH_WORTH = 30;
/** what the captain would leave: the cheapest crate, else the best fish (if it is worth anything), else a remnant that did not come from here */
function giving() {
  const c = Object.entries(cargo()).filter(([id, n]) => n > 0 && GOODS[id]).sort((a, b) => GOODS[a[0]].base - GOODS[b[0]].base)[0];
  if (c) return { k: 'crate', name: crates(1, c[0]), id: c[0] };
  const f = state.catch.filter((x) => !x.dark && (x.value || 0) >= FISH_WORTH).sort((a, b) => b.value - a.value)[0];
  if (f) return { k: 'fish', name: `the ${f.name.toLowerCase()}`, f };
  const own = LIST.map((o) => o.chest), r = (state.story.chest || []).find((e) => !e.sold && CHEST[e.id] && CHEST[e.id].kind === 'remnant' && !own.includes(e.id));
  return r ? { k: 'thing', name: CHEST[r.id].name.replace(/^An? /, 'the ').replace(/^([A-Z])/, (m) => m.toLowerCase()), e: r } : null;
}
function handOver(g) {
  if (g.k === 'crate') { const C = cargo(); C[g.id]--; if (C[g.id] <= 0) delete C[g.id]; }
  else if (g.k === 'fish') state.catch.splice(state.catch.indexOf(g.f), 1);
  else g.e.sold = state.dayN || 0;   // out of the chest, and never found twice
  S().left.push(g.k);
}
function take(o) {
  const T = S(), C = cargo(), put = (id, n) => { C[id] = (C[id] || 0) + n; };   // all of it, lashed on deck if the hold is full
  if (o.kind === 'boat') { state.upgrades.boat = T.lost.boat; delete T.lost.boat; if (state.story.gearAt) delete state.story.gearAt.boat; toast('Your own boat, dry inside. The line is made fast the way you make it.', false, 7000); return; }
  if (o.kind === 'hold') { for (const [id, n] of Object.entries(o.hold)) put(id, n); delete T.lost.hold; toast('Your own crates, with your own chalk on them. The sacking is dry.', false, 7000); return; }
  T.step++;
  if (o.kind === 'good') { put(o.good, o.n); toast(`${cap(o.name)}. No mark on ${o.n > 1 ? 'them' : 'it'}.`, false, 5000); }
  else if (o.kind === 'chest') chestAdd(o.id, 'the tower in the water');
  else findLook(1, 'the tower in the water');
}

// ---------------------------------------------------------------- the pontoon itself
const PZ = 18, GOT = 20;   // how much further in each trade puts it; how near to lie
let P = null, seen = -1, sway = 0;
const litMat = () => psxMaterial({ map: getAtlas(), vertexColors: true, alphaTest: 0.5, fog: false, key: 'PoL', haze: false, side: THREE.DoubleSide, fragmentColor: { head: '', body: 'diffuseColor.rgb = diffuseColor.rgb / max(uLight, 0.05) * vec3(1.5, 1.12, 0.68);' } });
const rows = () => 8 + S().trades;
function crate(b, x, z, ry, c = '#c0935a') { b.push(x, 0.62, z, ry); b.box(0, 0, 0, 1.0, 0.9, 1.0, c, TILE.white); for (const sx of [-0.42, 0.42]) b.box(sx, -0.01, 0, 0.14, 0.94, 1.06, '#6a4524', TILE.white); b.pop(); }
function leftThing(b, k, x, z, i) {
  if (k === 'crate') { crate(b, x, z, 0.3 * Math.sin(i * 5.1), i % 2 ? '#a87c48' : '#c0935a'); return; }
  b.push(x, 0.62, z, 0.9 * Math.sin(i * 3.7), 1.5, 1.5, 1.5);
  if (k === 'fish') { b.box(0, 0, 0, 0.86, 0.14, 0.26, '#a8b4b8', TILE.white); b.box(0.52, 0.02, 0, 0.2, 0.08, 0.4, '#8a989e', TILE.white); }
  else { b.box(0, 0, 0, 0.5, 0.12, 0.42, '#8a7a5c', TILE.sail); b.box(0.02, 0.1, 0, 0.24, 0.2, 0.2, '#6a6e72', TILE.white); }
  b.pop();
}
function buildPontoon() {
  const T = S(), o = offer(), n = rows(), g = new THREE.Group(), b = new Builder(), L = n * 0.85; b.ambient = 0.6;
  for (let i = 0; i < n; i++) {   // planks on casks; the newest (the far end) are paler
    const z = -i * 0.85, fresh = i >= 8;
    b.push((((i * 7) % 5) - 2) * 0.05, 0.5, z, (((i * 11) % 7) - 3) * 0.008); b.box(0, 0, 0, 3.4, 0.12, 0.76, fresh ? '#a08a64' : ['#5c4630', '#665036', '#52402c'][i % 3], TILE.white); b.pop();
    if (i % 3 === 1) for (const sx of [-1.1, 1.1]) { b.push(sx, 0.12, z, 0, 1, 1, 1, Math.PI / 2, 0); b.cyl(0, -0.7, 0, 0.42, 0.42, 1.4, 6, '#5a4630', TILE.planks); b.pop(); }
  }
  for (const sx of [-1.45, 1.45]) b.box(sx, 0.36, -L / 2 + 0.4, 0.16, 0.16, L, '#4a3826', TILE.planks);
  if (!T.lamp) { b.box(1.3, 0.4, 0, 0.22, 4.6, 0.22, '#6a5236', TILE.planks); b.box(0.9, 4.8, 0, 1.0, 0.16, 0.16, '#6a5236', TILE.planks); b.push(0, 1.6, 0);
    for (const [dx, dz] of [[-0.2, -0.2], [0.2, -0.2], [-0.2, 0.2], [0.2, 0.2]]) b.box(0.7 + dx, 2.3, dz, 0.06, 0.6, 0.06, '#2a2622', TILE.white);
    b.box(0.7, 2.24, 0, 0.52, 0.08, 0.52, '#2a2622', TILE.white); b.box(0.7, 2.88, 0, 0.66, 0.14, 0.66, '#2a2622', TILE.white); b.pop(); }
  T.left.forEach((k, i) => leftThing(b, k, i % 2 ? 0.5 : -0.9, -2.0 - i * 0.85, i));   // everything left here, in the order it came
  if (o) {   // the thing there now, by itself in the light
    if (o.kind === 'hold') { crate(b, -0.1, -0.2, 0.2); crate(b, -1.2, -0.35, -0.1, '#a87c48'); }
    else if (o.kind === 'good') { crate(b, -0.1, -0.2, 0.15, '#9ab0c0'); crate(b, -1.2, -0.3, -0.12, '#a8bccc'); }
    else if (o.kind === 'look') { b.box(-0.4, 0.62, -0.3, 1.8, 0.5, 0.7, '#8a9a80', TILE.white); for (const x of [-0.95, 0.15]) b.box(x, 0.61, -0.3, 0.12, 0.54, 0.76, '#e0d0a8', TILE.white); }
    else if (o.kind === 'chest') { b.box(-0.4, 0.62, -0.3, 1.2, 0.06, 1.0, '#e0d0a8', TILE.white); b.box(-0.4, 0.68, -0.3, 0.5, 0.5, 0.4, '#a8c0b0', TILE.white); }
  }
  const mat = T.lamp ? mats.props : (P && P.mat) || litMat(), deck = new THREE.Mesh(b.geometry(), mat); g.add(deck);
  const boat = (x, z, ry) => { const m = new THREE.Mesh(buildBoat().geometry(), mat); m.position.set(x, -0.1, z); m.rotation.y = ry; g.add(m); return m; };
  const boats = []; if (o) boats.push(boat(-2.9, -2.4, 0.06)); if (o && o.kind === 'boat') boats.push(boat(3.0, -4.6, -0.05));
  let glow = null;
  if (!T.lamp) {
    const f = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.56, 0.5), new THREE.MeshBasicMaterial({ color: 0xffd890, fog: false })); f.position.set(0.7, 4.2, 0); g.add(f);
    const q = new Builder(); q.ambient = 1; for (let k = 0; k < 7; k++) { const a = k * 0.9, r = 5.5 + (k % 3) * 1.6; q.tri([0.7, 0.95, 0], [0.7 + Math.cos(a) * r, 0.95, Math.sin(a) * r], [0.7 + Math.cos(a + 0.9) * (r + 0.5), 0.95, Math.sin(a + 0.9) * (r + 0.5)], '#6a4a20', TILE.white); }
    glow = new THREE.Mesh(q.geometry(), new THREE.MeshBasicMaterial({ color: 0x5a3a14, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, fog: false, side: THREE.DoubleSide })); g.add(glow);   // its light on the water
  }
  return { g, mat, boats, glow };
}
function place() {   // set as you come in, never seen to move
  const T = S(), C = T.at; if (P) { scene.remove(P.g); P.g.traverse((m) => { if (m.geometry) m.geometry.dispose(); }); }
  P = buildPontoon(); P.g.position.set(C.x, 0, C.z); P.g.rotation.y = 0.12; scene.add(P.g);
}
/** deepforms.js, every frame: C the tower (x, z), IN its radius now, visit how many times she has come in */
export function towerTick(dt, inside, C, IN, visit) {
  if (!inside) { if (P) P.g.visible = false; seen = -1; return; }
  const T = S();
  if (seen !== visit) { seen = visit; T.at = { x: C.x + 8, z: Math.max(C.z - IN + 45, C.z + 70 - T.trades * PZ) }; place(); }
  P.g.visible = true; sway += dt; P.g.position.y = Math.sin(sway * 0.9) * 0.05;
  P.boats.forEach((m, i) => { m.rotation.z = Math.sin(sway * 1.1 + i) * 0.05; m.position.y = 0.15 + Math.sin(sway * 1.3 + i * 2) * 0.05; });
}
/** deepforms.js: she cannot sail over it */
export function towerSolids(list) { const T = S(); if (!P || !P.g.visible || !T.at) return; const L = rows() * 0.85; list.push({ x: T.at.x - Math.sin(0.12) * L / 2, z: T.at.z - Math.cos(0.12) * L / 2, ax: Math.sin(0.12), az: Math.cos(0.12), hl: L / 2, r: 2.6 }); }
export function towerInteract() {
  const T = S(); if (!P || !P.g.visible || !T.at || T.lamp) return null;
  const L = rows() * 0.85, dz = Math.max(0, Math.abs(G.ship.pos.z - (T.at.z - L / 2)) - L / 2); if (Math.hypot(G.ship.pos.x - T.at.x, dz) > GOT) return null;
  const o = offer(), base = { kind: 'gear', key: 'gear:tower', act: 'tower' };
  if (!o) return { ...base, prompt: '[E] Take the lamp' };
  if (T.visit === seen) return null;   // one thing a visit
  const g = giving();
  return g ? { ...base, prompt: `[E] Take ${o.name}. Leave ${g.name}` } : { ...base, key: 'gear:towernone', none: true, prompt: `${cap(o.name)}. Nothing aboard worth leaving for it` };
}
export function towerAct(tg) {
  const T = S(), o = offer(); if (tg.none || rt.dig || (o && T.visit === seen)) return;
  rt.dig = { key: tg.key, t: 0, label: o ? 'Over the side...' : 'Taking it down...', need: 1.6, done: () => {
    if (!o) { T.lamp = 1; chestAdd('towerlamp', 'the tower in the water'); }
    else { const g = giving(); if (!g) return; handOver(g); take(o); T.trades++; T.visit = seen; }
    if (G.audio) G.audio.play('find', { vol: 0.5 });
    rt.tgLast = null; if (G.refreshMods) G.refreshMods(); place();
  } };
}
/** storybeats.js oilTick: the pontoon's lamp takes no oil; with the ship's own dry it still burns */
export const lampNeedsNoOil = () => chestHas('towerlamp');

// ---------------------------------------------------------------- Still Water
let toldLine = false;
export const stillReset = () => { toldLine = false; };
/** main.js onSplash: what is said when the line goes down there (once each time she comes in) */
export function stillLine() { if (toldLine) return null; toldLine = true; return 'The line runs out, and out. It does not find the bottom.'; }

// ---------------------------------------------------------------- the Lintel
let side = 0;
/** megaliths.js: in the slot or not, and which side of the stones she is on (lz). Out on the far side, half a day has gone */
export function lintelPass(slot, was, lz) {
  if (slot && !was) side = Math.sign(lz) || 1;
  if (slot || !was || !side) return;
  const through = Math.sign(lz) !== side; side = 0;
  if (!through) return;   // backed out the way she came: it was only the sky
  rt.megaHour = (rt.megaHour || 0) - 0.5; state.time += 0.5;   // the sky is already there: nothing jumps
  if (state.time >= 1) { state.time -= 1; if (G.noteSkip) G.noteSkip(); state.dayN++; if (G.crewLeave) G.crewLeave(); }
  const st = state.story.stores; if (st) { st.food = Math.max(0, st.food - 0.5); st.water = Math.max(0, st.water - 0.5); }
}

// ---------------------------------------------------------------- the Colonnade
export const HOME = { x: 0, z: 35 };   // off Tama, where a voyage begins
let thin = 0, going = false, ember = null;
/** put out by hand, or dry: the white at the end is only the ship's own light coming back */
const dark = () => !!state.story.lampOff || (!!rt.lampOut && state.oil <= 0);
/** megaliths.js: depth into the rows (0 at the mouth, end at the last pair), the white sheet, and where the end is */
export function rowsTick(dt, inside, depth, end, wall, x, z) {
  const open = inside && dark();
  thin += ((open ? 1 : 0) - thin) * Math.min(1, dt * 0.7);
  wall.material.opacity = 0.88 - 0.62 * thin;
  if (!ember) { ember = new THREE.Mesh(new THREE.BoxGeometry(1.6, 2, 1.6), new THREE.MeshBasicMaterial({ color: 0xffb860, fog: false, transparent: true, opacity: 0 })); scene.add(ember); }
  ember.visible = thin > 0.05 && !going; ember.material.opacity = thin; ember.position.set(x - 60, 4, z);
  if (open && depth > end && !going) goHome();
}
/** is the end open to her now? (megaliths.js leaves the stone out) */
export const rowsOpen = () => going || thin > 0.5;
function goHome() {
  going = true; const f = $('fade'); f.style.background = '#e8eef0'; f.style.transition = 'opacity 1.2s steps(8)'; f.classList.add('on');
  setTimeout(() => {
    const s = G.ship; s.pos.set(HOME.x, 0, HOME.z); s.heading = 0; s.speed = Math.min(s.speed || 0, 3); s.vel = null; rt.camHeading = 0; rt.follow = 0; rt.dread = Math.min(rt.dread || 0, 0.3);
    f.classList.remove('on'); going = false; thin = 0;
    setTimeout(() => { f.style.background = ''; f.style.transition = ''; }, 1400);
  }, 1500);
}
export const deepUseState = () => ({ tower: S(), offer: offer(), giving: giving(), thin, going, shown: !!(P && P.g.visible) });   // tests
