// The diving bell and the ship's boat, played (owner, 2026-11-23: "you can buy them at the harbours and decide to take them with you or
// leave them on the harbour until next time"; "the boat is a third way to access it"; "make one more clue per region only be reached by
// boat or bell, and if you don't have the clue, you cannot proceed"). The design is docs/proposals/DIVE_AND_BOAT.md; the models src/gear.js.
//   Bought at any harbour's shipwright (GEAR). Aboard, each costs a little speed (GEAR_DRAG); left at a harbour it waits there, and only
//   that harbour gives it back (state.story.gearAt).
//   SITES: one per region, each reached only by the bell (down) or the boat (in). Its clue (clues.js, gear: true) is what reads the region
//   (clues.js regionSeen): without it the region does not count, and the sea past 1950 and that region's letter do not open.
//   The bell: E at a site where the water shows something (a ring of bubbles) lowers it, then its own screen: the view out of the port,
//   panned with left and right, the rope on the left the air. E on the glint looks closer; E otherwise, or the air out, brings it up.
//   The boat: E near a boat site (or outside the Glass Lagoon's reef or the Ribs' breakers) puts it in the water and you row it; the Gull
//   waits at anchor. The reef and the breakers let the boat through (passes.js barrierPass). Too far from her, it turns for home.
import * as S from '../tables/scene.js';
import { diveRoom } from '../tables/deeps.js';
import { mara } from '../ui/tell.js';
import * as THREE from 'three';
import { state } from '../core/state.js';
import { rt, G } from '../core/runtime.js';
import { scene } from '../core/engine.js';
import { LM } from '../landmarks.js';
import { buildBoat } from '../gear.js';
import { Builder } from '../builder.js';
import { mats, psxMaterial } from '../psx.js';
import { TILE } from '../textures.js';
import { chestAdd } from '../chest.js';
import { regionAt } from '../regions.js';
import { hasSeen } from '../clues.js';
import { angleDiff, smoothstep, mulberry32 } from '../util.js';
import { hullWater, rideWaves } from '../float.js';
import { waveHeight } from '../ocean.js';
import { tooRough } from './deepseas.js';
import { refuses, eventOf, isNight, stairOf } from './harbours.js';
import { siteShelf, shallowsTick, shallowsInteract, shallowsFind, shallowsState } from './shallows.js';


// ---- buying: the two cards at the shipwright (ui/harbour.js)
export const GEAR = [
  { id: 'bell', name: 'Diving bell', icon: 'divebell', stock: 'Nothing to go down in', cost: [150, 320, 600],
    text: ['Salvage bell: shallow water, a short breath', 'Deep bell, with a pump: deeper, and longer down', 'Lamp bell: a glass port and a lantern, for the dark'] },
  { id: 'boat', name: "Ship's boat", icon: 'boat', stock: 'Nothing small enough', cost: [120, 300],
    text: ['A clinker boat and a pair of oars: over reefs, into lagoons', 'The boat with a lantern: into sea caves, and at night'] },
];
// where each level is sold (owner, 2026-11-23): the first level at any harbour; the deep and lamp bells only in Reef yards (salvage water),
// the lantern boat only in Lantern Guild harbours (they light the dark). The Free Cays sell the plain boat cheaper (they live in small boats).
export const SOLD_IN = { bell: [null, 'reef', 'reef'], boat: [null, 'lantern'] };
export const CHEAP_IN = { boat: ['free', 0.7] };
export const SOLD_ELSEWHERE = { reef: 'The deep bells come from the Reef yards. Nobody else will make one.', lantern: 'A boat with a lamp of its own? The Guild fits those. Nobody else.' };
/** can this harbour (its region) sell level lv+1? */
export const soldHere = (id, lv, region) => { const r = (SOLD_IN[id] || [])[lv]; return !r || r === region; };
export const priceHere = (id, region) => (CHEAP_IN[id] && CHEAP_IN[id][0] === region ? CHEAP_IN[id][1] : 1);
export const GEAR_DRAG = { bell: 0.04, boat: 0 };   // flat speed lost while it is aboard (the bell on its davit); the towed boat's is TOW_DRAG
// the towed boat drags by the point of sail (owner, 2026-11-23, option 2): a little running free, a lot beating into the wind
export const TOW_DRAG = [0.02, 0.15], TOW_FREE = 0.35 * Math.PI, TOW_BEAT = 0.85 * Math.PI;
// a real storm can part the tow line (owner, 2026-11-23, option 1): the boat is gone, and turns up on the quay of the nearest known
// harbour, which says so at the next one the Gull docks at. Never lost for good.
export const STORM_AT = 0.7, LINE_HOLDS = 45;   // storm strength that pulls at the line; mean s of such storm under way before it parts
// Mara's lines for a site go by what the place is (maralines.js look_/short_/find_), the site's id is its region
const LINE = { home: 'bell', reef: 'marigold', drowned: 'street', free: 'lagoon', crown: 'fort', lantern: 'press' };
export const TETHER = 260, BOAT_NEAR = 90, BACK_R = 10, LAND_R = 12, BELL_R = 14;
export const AIR = 40;   // s of air on the first bell; each level more
const gearAt = () => state.story.gearAt || (state.story.gearAt = {});
export const owned = (id) => (state.upgrades[id] || 0) > 0;
/** is it on the Gull now? (bought and not left at a harbour) */
export const aboard = (id) => owned(id) && !gearAt()[id];
export const leftAt = (id) => gearAt()[id] || null;
export const leave = (id, harbourId) => { if (aboard(id)) { gearAt()[id] = harbourId; G.refreshMods(); } };
export const takeBack = (id) => { delete gearAt()[id]; if (id === 'boat') { delete gearAt().boatWashed; delete gearAt().boatTold; } G.refreshMods(); };
export const washedUp = (id) => id === 'boat' && gearAt().boatWashed != null;
/** the speed the gear costs (main.js refreshMods multiplies by it) */
export const gearDrag = () => 1 - (aboard('bell') ? GEAR_DRAG.bell : 0) - (aboard('boat') ? GEAR_DRAG.boat : 0);

// ---- the sites: one per region (the clue rows are in clues.js, `gear: true`). Placed off a landmark of that region's water.
export const SITES = [
  { id: 'home', region: 'home', gear: 'bell', lv: 1, lm: 'bell', dx: 6, dz: 30, clue: 'CL-G-home', view: 'street', chest: 'lampglass',
    find: 'On a doorstep under the tower, set down neatly, the bell\'s clapper. Beside it a lamp glass, still warm to the hand through the water.' },
  { id: 'reef', region: 'reef', gear: 'bell', lv: 2, lm: 'wreck', dx: -26, dz: 18, clue: 'CL-G-reef', view: 'hold', chest: 'grounddie',
    find: 'In the hold, a plank with dice set out in a row. Every one has the same face ground smooth. Somebody did it carefully, one evening after another.' },
  { id: 'drowned', region: 'drowned', gear: 'bell', lv: 3, lm: 'street', dx: 24, dz: -22, clue: 'CL-G-drowned', view: 'door',
    find: 'Behind the blue door, a kitchen. The table is laid. The chair is pushed in, the way you leave a chair for someone who is told to wait.' },
  { id: 'free', region: 'free', gear: 'boat', lv: 1, lm: 'lagoon', dx: -4.5, dz: -4.5, clue: 'CL-G-free', near: 70,
    find: 'A stair cut into the inner shore of the lagoon, going down into the water. The steps are worn in the middle. None of the wear goes up.' },
  { id: 'crown', region: 'crown', gear: 'boat', lv: 1, lm: 'archive', dx: 0, dz: 24, clue: 'CL-G-crown', chest: 'tomorrowkey',
    find: 'Under the fort, a boat-shed. The oldest ledgers are kept dry in it, wrapped in oilcloth. The newest bundle is tied with a string, and on the label is tomorrow.' },
  { id: 'lantern', region: 'lantern', gear: 'boat', lv: 2, lm: 'press', dx: -21, dz: -6, clue: 'CL-G-lantern',
    find: 'In the cave under the press the water is warm, and the oil comes up in rings. Something below turns over, slowly, the way you turn over in bed.' },
];
export const siteAt = (s) => ({ x: LM[s.lm].x + s.dx, z: LM[s.lm].z + s.dz });
export const siteDone = (s) => hasSeen(state, s.clue);
export const siteFor = (region) => SITES.find((s) => s.region === region);

// ---- in the world: bubbles over a bell site, a mooring post at a boat site; the bell and the boat on the Gull
let marks = null;
function buildMarks() {
  marks = [];
  for (const s of SITES) {
    const p = siteAt(s), g = new THREE.Group(); g.position.set(p.x, 0, p.z);
    const b = new Builder();
    if (s.gear === 'bell') { bellWater(g, s); g.userData.site = s; scene.add(g); marks.push(g); continue; }
    {   // no sign: what is there, and a bar of rock in front of it the Gull cannot cross (owner, 2026-11-23: natural obstruction only)
      boatScene(b, s);
      const o = outward(s); g.rotation.y = Math.atan2(o.x, o.z);   // local +z faces the open water
      if (s.id !== 'free') siteShelf(s.id, p.x, p.z, g.rotation.y);   // the shallows in front of it (systems/shallows.js): the Gull grounds there
    }
    const m = new THREE.Mesh(b.geometry(), mats.props); g.add(m);
    g.userData.site = s; g.userData.bob = Math.random() * 6;
    scene.add(g); marks.push(g);
  }
}

/** what shows over a bell site: something breathing below. Bubbles that come up here and there, grow and burst, over a pale ragged
 *  slick. No ring, no square, no marker (no game signs) */
function bellWater(g, s) {
  const r = mulberry32(s.id.length * 977 + Math.round(LM[s.lm].x));
  const b = new Builder(); b.grime = 0; b.box(0, 0, 0, 0.42, 0.3, 0.42, '#f4fffc', TILE.white);
  const geo = b.geometry();
  const bubbles = Array.from({ length: 16 }, () => {
    const m = new THREE.Mesh(geo, mats.props), a = r() * Math.PI * 2, d = Math.sqrt(r()) * 2.6;
    m.position.set(Math.cos(a) * d, 0, Math.sin(a) * d); g.add(m);
    return { m, rate: 0.22 + r() * 0.4, off: r(), size: 0.5 + r() * 0.9 };
  });
  const rim = Array.from({ length: 13 }, (_, i) => { const a = (i + r() * 0.6) / 13 * Math.PI * 2, d = 1.6 + r() * 2.4; return [Math.cos(a) * d * 1.3, Math.sin(a) * d * 0.8]; });
  const pos = new Float32Array(rim.length * 9), flat = new THREE.BufferGeometry(); flat.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  const slick = new THREE.Mesh(flat, psxMaterial({ color: '#d8f4ee', transparent: true, opacity: 0.22, depthWrite: false, side: THREE.DoubleSide }));
  slick.frustumCulled = false; g.add(slick);
  g.userData.bell = { bubbles, rim, pos, attr: flat.attributes.position };
}
/** on the swell: every bubble and every corner of the slick rides the wave under it */
function bellTick(g, t, wave) {
  const { bubbles, rim, pos, attr } = g.userData.bell, high = (x, z) => waveHeight(g.position.x + x, g.position.z + z, t, wave);
  for (const q of bubbles) { const p = (t * q.rate + q.off) % 1, k = Math.sin(p * Math.PI) * q.size; q.m.scale.setScalar(Math.max(0.01, k)); q.m.position.y = high(q.m.position.x, q.m.position.z) + 0.03; }
  const mid = high(0, 0) + 0.07;
  rim.forEach(([x, z], i) => { const [x2, z2] = rim[(i + 1) % rim.length]; pos.set([0, mid, 0, x2, high(x2, z2) + 0.07, z2, x, high(x, z) + 0.07, z], i * 9); });
  attr.needsUpdate = true;
}

/** which way is open water from a boat site's landing (the lagoon's stair faces in, toward the middle of the lagoon) */
function outward(s) { const k = s.id === 'free' ? -1 : 1, d = Math.hypot(s.dx, s.dz) || 1; return { x: k * s.dx / d, z: k * s.dz / d }; }
/** the scenery at a boat site, local +z toward open water, the landing at the origin:
 *  free: a stair cut in the inner shore, going down into the water; crown: a low water gate in the fort's sea wall, its grille raised
 *  part way; lantern: a low cave mouth in the rock. In front of each, a bar of rock just breaking the water (the Gull's keel would
 *  find it; a rowing boat goes over) */
function boatScene(b, s) {
  const ROCK = '#6a6258', ROCK2 = '#7e766a', STONE = '#b8b0a0', DARK = '#060504';
  let seed = s.id.length * 13;
  const rock = (x, y, z, r, h, col = ROCK) => b.blob(x, y, z, r, h, r * (0.8 + ((seed = (seed * 16807) % 2147483647) % 100) / 250), col, TILE.stone, 0.3, seed);
  if (s.id === 'free') {
    const CORAL = '#d8ccb0', CORAL2 = '#c4b494';   // cut in the pale coral stone of the ring
    for (let i = 0; i < 7; i++) b.box(0, -0.7, -1.2 - i * 0.6, 3.0, 0.22 + i * 0.22, 0.64, i % 2 ? CORAL : CORAL2, TILE.stone);   // the steps, down into the lagoon
    for (const sx of [-1, 1]) { rock(sx * 2.1, 0, -3, 0.8, 0.7, CORAL2); rock(sx * 2.3, 0.2, -5, 0.9, 1.0, CORAL); }   // the cut's two cheeks
  } else if (s.id === 'crown') {
    b.box(0, -0.6, -7, 12, 4.6, 1.4, '#8a8478', TILE.stone);                 // the sea wall under the fort
    b.box(0, -0.6, -6.25, 2.8, 2.4, 0.1, DARK, TILE.white);                  // the opening: dark inside
    for (const sx of [-1, 1]) b.box(sx * 1.7, -0.6, -6.2, 0.6, 3.0, 0.7, '#a09a8c', TILE.stone);   // its two piers
    b.box(0, 2.0, -6.2, 4.0, 0.5, 0.7, '#a09a8c', TILE.stone);               // the lintel, low: a mast would never go under it
    for (let i = -2; i <= 2; i++) b.box(i * 0.5, 1.2, -6.05, 0.08, 0.8, 0.08, '#2a2622');   // the grille, raised part way
    b.box(0, 1.15, -6.05, 2.4, 0.08, 0.08, '#2a2622');
  } else {
    // (owner, 2026-11-26: "remove the cave entrance"): no mouth drawn; only the rockfall below, and the way in is found from the boat
  }
  if (s.id === 'crown') {   // two old hulks sunk across the way in, ribs and a broken mast showing; a gap between them for a small boat
    for (const sx of [-1, 1]) {
      b.push(sx * 5.2, -0.9, 4.5, sx * 0.35, 1, 1, 1, 0.12 * sx, sx * 0.28);
      b.box(0, 0, 0, 2.6, 1.3, 7.5, '#3a2a1a', TILE.planks);                                        // the hull, half under
      for (let k = -3; k <= 3; k++) b.box(sx * -1.1, 0.9, k * 1.05, 0.16, 1.4 - Math.abs(k) * 0.12, 0.16, '#2a1e12', TILE.planks);   // ribs, the planking gone
      b.push(0, 1.1, -1.5, 0, 1, 1, 1, 0.6, -sx * 0.4); b.box(0, 0, 0, 0.22, 3.4, 0.22, '#4a3420', TILE.planks); b.pop();   // a mast, broken and leaning
      b.pop();
    }
  } else if (s.id === 'lantern') {   // a rockfall from the cliff: slabs lying in the water at their own angles, a gap at the middle
    const CL = '#8a8478', CL2 = '#9a9488';
    for (const [x, z, w, h, d, ry, rx, rz] of [[-6, 3, 3.2, 1.6, 2.4, 0.4, 0.3, 0.2], [-3.4, 5, 2.4, 1.2, 2.0, -0.6, -0.2, 0.4], [4, 3.6, 3.6, 1.8, 2.6, 0.9, 0.25, -0.3], [6.8, 5.5, 2.2, 1.0, 1.8, -0.2, 0.4, 0.1], [-8.5, 1.5, 2.8, 2.2, 2.2, 0.2, -0.3, 0.2], [8.6, 1.6, 2.6, 2.0, 2.4, 1.2, 0.2, 0.3]])
      { b.push(x, -0.7, z, ry, 1, 1, 1, rx, rz); b.box(0, 0, 0, w, h, d, Math.abs(x) > 7 ? CL2 : CL, TILE.stone); b.pop(); }
  }
}
// ---- the boat out (rt.boat): the Gull is a copy left at anchor; the ship the player steers is the boat
let boatMesh = null;
export const inBoat = () => !!rt.boat;
function takeBoat() {
  const S = G.ship, ghost = S.root.clone(true);
  if (S.gear) { const gg = ghost.children.find((c) => c.userData && c.userData.gearGroup); if (gg) for (const c of gg.children) if (c.userData && c.userData.towed) c.visible = false; }
  scene.add(ghost);
  rt.boat = { ax: S.pos.x, az: S.pos.z, ah: S.heading, ghost, far: false };
  S.root.visible = false;
  if (!boatMesh) { boatMesh = new THREE.Mesh(buildBoat().geometry(), mats.gullGear);  scene.add(boatMesh); }
  boatMesh.visible = true;
  const bx = Math.sin(S.heading), bz = -Math.cos(S.heading);
  S.pos.x -= bx * 9; S.pos.z -= bz * 9; S.speed = 0; S.vel = null; S.heading += Math.PI;   // she lies astern; the boat faces away
  S.rowing = true; S.oarOut = 1; S.rowBoost = 1.55; S.anchored = false; rt.anchorAt = null;
  G.audio.play('ui');
  if (!state.story.boatOnce && G.objectives && G.objectives.mate && !G.objectives.mate.busy) { state.story.boatOnce = 1; G.objectives.mate.say('I will mind her, Captain. Do not row out of sight.'); }
}
function boardGull() {
  const S = G.ship, B = rt.boat; if (!B) return;
  scene.remove(B.ghost);
  S.pos.x = B.ax; S.pos.z = B.az; S.heading = B.ah; S.speed = 0; S.vel = null;
  S.root.visible = true; S.rowing = false; S.rowBoost = 1;
  if (boatMesh) boatMesh.visible = false;
  rt.boat = null;
  G.audio.play('ui');
}
/** the position a save keeps: the Gull's, never the boat's */
export const savePos = () => (rt.boat ? { x: rt.boat.ax, z: rt.boat.az, h: rt.boat.ah } : { x: G.ship.pos.x, z: G.ship.pos.z, h: G.ship.heading });
/** passes.js barrierPass: the boat goes over the reef and through the breakers (the third way in) */
export const boatPass = (lm) => !!rt.boat && (lm === 'lagoon' || lm === 'ribs');

// ---- what E does (systems/interact.js getInteract asks first while the boat is out, and before landmarks otherwise)
const dist = (p) => Math.hypot(G.ship.pos.x - p.x, G.ship.pos.z - p.z);
const STAIR_R = 9;
/** a harbour near by that will not take your line, or is blockaded (the back door is for these) */
function shutHarbour(range) {
  const h = G.world.nearest(G.ship.pos.x, G.ship.pos.z, range, ['harbour']); if (!h) return null;
  const d = h.desc; return refuses(d, state.rep[d.id] || { visits: 0, deliveries: 0, region: d.region }) || eventOf(d) === 'blockade' ? h : null;
}
export function gearInteract(inBoatMode) {
  if (inBoatMode) {
    const B = rt.boat;
    if (Math.hypot(G.ship.pos.x - B.ax, G.ship.pos.z - B.az) < BACK_R) return { kind: 'gear', key: 'gear:back', act: 'back', prompt: '[E] Climb back aboard the Gull' };
    const lb = G.world.nearest(G.ship.pos.x, G.ship.pos.z, 16), onLm = lb && lb.desc.lm;   // ashore at the site's own island: its landing first, until it is found
    { const sh = shallowsInteract(); if (sh) return sh; }   // the middle of an island group (systems/shallows.js)
    { const h = shutHarbour(30); if (h) { const p = stairOf(h.desc); if (p && dist(p) < STAIR_R) return { kind: 'gear', key: 'gear:stair', act: 'stair', isl: h, prompt: '[E] Go up the stair' }; } }   // the back door (harbours.js)
    for (const s of SITES) if (s.gear === 'boat' && (dist(siteAt(s)) < LAND_R || (onLm === s.lm && !siteDone(s)))) return { kind: 'gear', key: 'gear:' + s.id, act: 'land', site: s, prompt: siteDone(s) ? '[E] Go ashore again' : '[E] Go ashore' };
    return null;
  }
  for (const s of SITES) {
    const p = siteAt(s), d = dist(p);
    if (s.gear === 'bell' && d < BELL_R) {
      if (!aboard('bell')) return { kind: 'gear', key: 'gear:' + s.id, act: 'look', site: s, prompt: '[E] Look down into the water' };
      return { kind: 'gear', key: 'gear:' + s.id, act: 'bell', site: s, prompt: '[E] Lower the bell' };
    }
    if (s.gear === 'boat' && d < (s.near || BOAT_NEAR)) {
      if (!aboard('boat')) return d < (s.near || BOAT_NEAR) * 0.6 ? { kind: 'gear', key: 'gear:' + s.id, act: 'look', site: s, prompt: '[E] Look at the shore' } : null;
      return { kind: 'gear', key: 'gear:boat', act: 'boat', prompt: '[E] Take the boat' };
    }
  }
  if (aboard('boat') && shutHarbour(40) && G.world.lastEdge > 6) return { kind: 'gear', key: 'gear:boat', act: 'boat', prompt: '[E] Take the boat' };   // off a harbour that will not have you
  if (aboard('boat')) for (const g of shallowsState().groups) { const d = Math.hypot(G.ship.pos.x - g.x, G.ship.pos.z - g.z); if (d < 75 && d > 30) return { kind: 'gear', key: 'gear:boat', act: 'boat', prompt: '[E] Take the boat' }; }   // the island groups in their shallows
  if (aboard('boat')) for (const lm of ['lagoon', 'ribs']) if (LM[lm] && dist(LM[lm]) < 110 && dist(LM[lm]) > 40) return { kind: 'gear', key: 'gear:boat', act: 'boat', prompt: '[E] Take the boat' };
  return null;
}
export function gearAct(tg) {
  const s = tg.site;
  if (tg.act === 'back') { boardGull(); return; }
  if (tg.act === 'shallows') { if (!rt.dig) rt.dig = { key: tg.key, t: 0, label: 'Going over...', need: 2.4, done: () => shallowsFind(tg.g) }; return; }
  if (tg.act === 'boat') { if (tooRough()) { mara('rough'); return; } takeBoat(); return; }   // big seas (deepseas.js)
  if (tg.act === 'stair') {
    if (!isNight()) { mara('daylight'); return; }
    if (!rt.dig) rt.dig = { key: tg.key, t: 0, label: 'Up the stair, quietly...', need: 2.2, done: () => G.openBackDoor(tg.isl) };
    return;
  }
  if (tg.act === 'look') { mara('look_' + LINE[s.id]); (state.story.gearLook = state.story.gearLook || {})[s.id] = state.dayN; return; }
  if (tg.act === 'land') {
    if ((state.upgrades.boat || 0) < s.lv) { mara('short_' + LINE[s.id]); return; }
    if (!rt.dig) rt.dig = { key: tg.key, t: 0, label: 'Going ashore...', need: 2.6, done: () => found(s) };
    return;
  }
  if (tg.act === 'bell') {
    if ((state.upgrades.bell || 0) < s.lv) { mara('short_' + LINE[s.id]); return; }
    if (!rt.dig) rt.dig = { key: tg.key, t: 0, label: 'Lowering the bell...', need: 3, done: () => openDive(s) };
  }
}
/** the find: the clue, a note, a thing for the sea chest (once); again only its view */
function found(s) {
  if (siteDone(s)) { return; }
  G.seeClue(s.clue);
  state.notes.push({ text: s.find, dark: false });
  if (rt.modal !== 'dive') mara('find_' + LINE[s.id]);   // in the bell the line is under the view
  if (s.chest) setTimeout(() => chestAdd(s.chest, regionAt(G.ship.pos.x, G.ship.pos.z, state.seed)), 1200);
  if (s.id === 'drowned') state.story.maraQuiet = state.dayN;   // Mara says nothing at all this time (the storyboard, 5)
  G.audio.play('discover', { vol: 0.5 });
}

// ---- the dive screen (its own modal, 'dive'): the view out of the port, a room in the tables' style (tables/deeps.js)
const W = 320, PW = 640;   // the view is panned across PW, W of it seen at a time
const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
const hash = (x, y, s = 1) => { let h = Math.imul(x * 374761393 + y * 668265263 + s * 2147483647, 1274126177); h = (h ^ (h >>> 13)) >>> 0; return (Math.imul(h, 1103515245) >>> 8) / 16777216; };
const VIEWS = { street: { glint: 430 }, hold: { glint: 300 }, door: { glint: 360 } };   // where the thing worth a look lies
let port = null;   // the brass rim and the dark round it, painted once
function paintPort() {
  const c = document.createElement('canvas'); c.width = S.W; c.height = S.H;
  const g = c.getContext('2d'), img = g.createImageData(S.W, S.H), d = img.data;
  const put = (k, r, gg, b) => { d[k] = r; d[k + 1] = gg; d[k + 2] = b; d[k + 3] = 255; };
  for (let y = 0; y < S.H; y++) for (let x = 0; x < S.W; x++) {
    const e = Math.hypot((x - S.W / 2) / (S.H * 0.7), (y - S.H / 2) / (S.H * 0.448)), k = (y * S.W + x) * 4, b = BAYER[(y & 3) * 4 + (x & 3)] / 16;
    if (e > 1.1) put(k, 10, 8, 6);
    else if (e > 1) { const lit = 0.55 - (y - S.H / 2) / S.H - (x - S.W / 2) / S.W * 0.5 + (b - 0.5) * 0.35; const col = lit > 0.75 ? [226, 190, 96] : lit > 0.45 ? [168, 128, 50] : [98, 70, 26]; put(k, ...col); }
    else if (e > 0.93 && b < (e - 0.93) * 12) put(k, 6, 10, 12);
  }
  g.putImageData(img, 0, 0);
  g.fillStyle = '#3a2a10';
  for (let i = 0; i < 16; i++) { const a = (i / 16) * Math.PI * 2; g.fillRect(Math.round(S.W / 2 + Math.cos(a) * S.H * 0.7 * 1.05) - 2, Math.round(S.H / 2 + Math.sin(a) * S.H * 0.448 * 1.05) - 2, 4, 4); }
  return c;
}
let diveEl = null, cv = null, cx = null, room = null, D = null, keysDown = new Set();
export function initDive() {
  diveEl = document.getElementById('dive'); if (!diveEl) return;
  cv = document.getElementById('diveCv'); cv.width = S.W; cv.height = S.H; cx = cv.getContext('2d');
  window.addEventListener('keydown', (e) => { if (rt.modal !== 'dive') return; keysDown.add(e.code); if (e.code === 'KeyE' || e.code === 'Space' || e.code === 'Enter') { e.preventDefault(); diveE(); } });
  window.addEventListener('keyup', (e) => keysDown.delete(e.code));
  diveEl.addEventListener('pointerdown', (e) => { if (rt.modal !== 'dive') return; const r = diveEl.getBoundingClientRect(), fx = (e.clientX - r.left) / r.width; if (fx < 0.25) D.pan -= 40; else if (fx > 0.75) D.pan += 40; else diveE(); });
}
export const diveElement = () => diveEl;
export function openDive(s) {
  if (!diveEl) return;
  const lv = state.upgrades.bell || 1;
  state.stats.dives = (state.stats.dives || 0) + 1;
  const airK = (1 + 0.5 * (lv - 1)) * (state.story.bellRefit ? 1.5 : 1);   // Teodor's refit at Hesk (systems/hands.js)
  D = { s, pan: 80 + (hash(s.id.length, 3, 7) * 140 | 0), air: AIR * airK, max: AIR * airK, looked: false, last: performance.now(), line: '' };
  if (room) S.dropRoom(room);
  room = S.buildRoom(diveRoom(s.view), rt.dread || 0); room.camera = room.parts.camera; if (!port) port = paintPort();
  document.getElementById('diveSay').textContent = '';
  G.openModal('dive');
  G.audio.play('ui', { vol: 0.4 });
  requestAnimationFrame(frame);
}
function diveE() {
  if (!D) return;
  const V = VIEWS[D.s.view], near = Math.abs(D.pan + W / 2 - V.glint) < 34;
  if (near && !D.looked) {
    D.looked = true;
    if (siteDone(D.s)) document.getElementById('diveSay').textContent = 'It is as you left it.';
    else { document.getElementById('diveSay').textContent = D.s.find; found(D.s); }
    return;
  }
  G.closeModal();
}
export function diveClosed() { D = null; keysDown.clear(); }
function frame(now) {
  if (!D || rt.modal !== 'dive') return;
  const dt = Math.min(0.1, (now - D.last) / 1000); D.last = now;
  const turn = (keysDown.has('ArrowLeft') || keysDown.has('KeyA') ? -1 : 0) + (keysDown.has('ArrowRight') || keysDown.has('KeyD') ? 1 : 0);
  D.pan = Math.max(0, Math.min(PW - W, D.pan + turn * 60 * dt));
  D.air -= dt;
  if (D.air <= 0) { G.closeModal(); return; }
  const P = room.parts;
  P.tick(now / 1000, D.pan);
  S.draw(room, 0, (rt.dread || 0) > 0.55);
  cx.drawImage(S.canvas(), 0, 0);
  if (!D.looked && Math.floor(now / 380) % 3 !== 0) {   // the glint: a small pale blink
    P.camera.updateMatrixWorld();
    const p = P.glint.clone().project(P.camera), gx = Math.round((p.x + 1) / 2 * S.W), gy = Math.round((1 - p.y) / 2 * S.H);
    cx.fillStyle = '#f0f4e8'; cx.fillRect(gx - 4, gy, 9, 1); cx.fillRect(gx, gy - 4, 1, 9); cx.fillRect(gx - 1, gy - 1, 3, 3);
  }
  cx.drawImage(port, 0, 0);
  // the air: a rope on the left, paying out from a coil; shorter as the air goes
  const ropeH = Math.round(210 * D.air / D.max);
  cx.fillStyle = '#5a4a2a'; cx.fillRect(30, 24, 8, 222);
  cx.fillStyle = '#c8b890'; for (let y = 0; y < ropeH; y += 6) { cx.fillRect(31, 246 - ropeH + y, 6, 3); cx.fillRect(33, 249 - ropeH + y, 4, 2); }
  requestAnimationFrame(frame);
}

// ---- each frame (main.js, after ship.place): the gear on the Gull, the boat on the water, the marks, the tether
let tick0 = false;
function towTick(dt) {
  const S = G.ship;
  const towing = aboard('boat') && !rt.boat;
  const k = towing ? smoothstep(TOW_FREE, TOW_BEAT, Math.abs(S.rel || 0)) : 0;
  S.towDrag = towing ? 1 - (TOW_DRAG[0] + (TOW_DRAG[1] - TOW_DRAG[0]) * k) : 1;
  if (!towing || !G.weather || G.weather.storm < STORM_AT || S.speed < 2 || rt.modal) return;
  if (Math.random() < dt / LINE_HOLDS) partLine();
}
export function partLine() {   // exported for tests
  const S = G.ship; let best = null;
  for (const [id, e] of Object.entries(state.discovered || {})) { if (!e || e.type !== 'harbour') continue; const d = Math.hypot(e.x - S.pos.x, e.z - S.pos.z); if (!best || d < best.d) best = { id, d }; }
  const at = best ? best.id : '0,-1';
  gearAt().boat = at; gearAt().boatWashed = state.dayN; gearAt().boatTold = false;
  G.refreshMods();
  mara('towParted');
  G.audio.play('ui');
  if (G.objectives && G.objectives.mate && !G.objectives.mate.busy) setTimeout(() => G.objectives.mate.say('It will come ashore somewhere, Captain. Boats do.'), 2500);
}
/** docking (systems/interact.js): the first harbour after the line parted says where the boat came in. Returns a line or null */
export function gearDock(d) {
  const A = gearAt(); if (A.boatWashed == null || A.boatTold) return null;
  A.boatTold = true;
  if (A.boat === d.id) return 'Your boat came in on the tide this morning, Captain. We pulled it up the slip for you.';
  const e = state.discovered[A.boat];
  return `A boat in the Gull's paint came ashore at ${e ? e.name : 'Tama'}, Captain. They have pulled it up for you.`;
}
// ---- the towed boat (owner, 2026-11-23: "the towline is very stiff and straight... make the rope act realistic, loosening when you
// stop, the boat more responsive to manoeuvres and water"). The boat is its own thing on the water: it glides on, slows by drag, drifts
// a little down the wind, rides its own waves, and yaws after its way through the water. The line is a rope of TOW_LEN from the Gull's
// taffrail to the boat's stem: slack, it sags and lies on the water; taut, it pulls the boat after her with a small jerk.
export const TOW_LEN = 10, TOW_SEGS = 16, TOW_DRAG_K = 0.32, TOW_DRIFT = 0.04;   // the boat carries its way longer than the Gull, so it runs up slack when she slows (owner, 2026-11-24: it was never relaxed)
export const TOW_REST = 0.65, TOW_SETTLE = 0.35;   // nearly stopped, it settles this far down the line astern, this gently
const T = { on: false, x: 0, z: 0, vx: 0, vz: 0, h: 0, F: {}, taut: 0, mesh: null, rope: [] };
const _a = new THREE.Vector3(), _b = new THREE.Vector3();
function floatBoat(F, x, z, h, t, wave, dt, roll = 0, pitch = 0) {
  const w = hullWater(x, z, h, t, wave, 3.4, 1.5);
  rideWaves(F, w, dt, { lift: 0.18, roll, pitch });
  return F;
}
function towMake() {
  T.mesh = new THREE.Mesh(buildBoat().geometry(), mats.gullGear); scene.add(T.mesh);
  const geo = new THREE.BoxGeometry(0.07, 0.07, 1), mat = new THREE.MeshBasicMaterial({ color: 0xb8a878 });
  for (let i = 0; i < TOW_SEGS; i++) { const m = new THREE.Mesh(geo, mat); scene.add(m); T.rope.push(m); }
}
function towPlace(S) {   // behind her, at the end of the line, pointing after her
  const bx = -Math.sin(S.heading), bz = Math.cos(S.heading);
  T.x = S.pos.x + bx * (3.6 + TOW_LEN * 0.9); T.z = S.pos.z + bz * (3.6 + TOW_LEN * 0.9); T.vx = T.vz = 0; T.h = S.heading; T.F = {};
}
function towBoat(dt, t, wave) {
  const S = G.ship, want = aboard('boat') && !rt.boat;
  if (!want) { if (T.mesh) { T.mesh.visible = false; for (const r of T.rope) r.visible = false; } T.on = false; return; }
  if (!T.mesh) towMake();
  if (!T.on || Math.hypot(T.x - S.pos.x, T.z - S.pos.z) > TOW_LEN + 30) { towPlace(S); T.on = true; }
  T.mesh.visible = true;
  const dtc = Math.min(dt, 0.05);
  // the taffrail (the Gull's stern rail) and the boat's stem
  const sh = S.heading, sx = -Math.sin(sh), sz = Math.cos(sh), Fy = S.float ? S.float.y : 0;
  const px = S.pos.x + sx * 3.5, pz = S.pos.z + sz * 3.5, py = Fy + 1.25;
  // the water: drag, a little drift down the wind
  const k = Math.exp(-dtc * TOW_DRAG_K); T.vx *= k; T.vz *= k;
  const wd = G.wind ? G.wind.dir : 0; T.vx += Math.sin(wd) * TOW_DRIFT * dtc; T.vz += -Math.cos(wd) * TOW_DRIFT * dtc;
  if (S.speed < 1.2 && T.taut < 0.5) {   // she has (nearly) stopped: the boat settles astern of her with the line hanging slack
    const rx = px + sx * TOW_LEN * TOW_REST, rz = pz + sz * TOW_LEN * TOW_REST;
    T.vx += (rx - T.x) * TOW_SETTLE * dtc; T.vz += (rz - T.z) * TOW_SETTLE * dtc;
    T.vx *= Math.exp(-dtc * 0.6); T.vz *= Math.exp(-dtc * 0.6);
  }
  T.x += T.vx * dtc; T.z += T.vz * dtc;
  // the line: the stem may not be further than TOW_LEN from the taffrail
  const fx = Math.sin(T.h), fz = -Math.cos(T.h), stemX = T.x + fx * 1.9, stemZ = T.z + fz * 1.9;
  let dx = px - stemX, dz = pz - stemZ, d = Math.hypot(dx, dz) || 0.001;
  const was = T.taut;
  if (d > TOW_LEN) {   // taut: pulled after her; the boat takes the Gull's way along the line
    const ex = d - TOW_LEN, ux = dx / d, uz = dz / d;
    T.x += ux * ex; T.z += uz * ex;
    const along = T.vx * ux + T.vz * uz, pull = ex / Math.max(dtc, 0.001);
    const shipV = Math.max(0, S.speed);   // it takes her speed along the line, never more (a jerk, not a catapult)
    if (along < Math.min(pull, shipV)) { const add = Math.min(pull, shipV) - along; T.vx += ux * add; T.vz += uz * add; }
    T.taut = Math.min(1, T.taut + dtc * 4);
    if (was < 0.3 && ex > 0.15 && T.F.init) T.F.vp = (T.F.vp || 0) - Math.min(0.6, ex * 1.5);   // the line comes up short: the bow jerks
  } else T.taut = Math.max(0, T.taut - dtc * 2);
  if (d < 3.2) { const ux = dx / d, uz = dz / d; T.x -= ux * (3.2 - d); T.z -= uz * (3.2 - d); T.vx -= ux * 1.2; T.vz -= uz * 1.2; }   // it bumps her stern, never through it
  // yaw: under way the boat follows its way through the water; taut it points down the line; idle it swings slowly with the drift
  const sp = Math.hypot(T.vx, T.vz), lineA = Math.atan2(dx, -dz), wayA = Math.atan2(T.vx, -T.vz);
  const target = T.taut > 0.5 ? lineA : sp > 0.4 ? wayA : T.h + Math.sin(t * 0.13) * 0.002;
  const yawRate = angleDiff(T.h, target) * Math.min(1, dtc * (T.taut > 0.5 ? 2.2 : 0.6 + sp * 0.3));
  T.h += yawRate;
  floatBoat(T.F, T.x, T.z, T.h, t, wave, dtc, -yawRate / Math.max(dtc, 0.001) * 0.25, -0.04 * T.taut);
  T.mesh.position.set(T.x, T.F.y - 0.12, T.z); T.mesh.rotation.order = 'YXZ'; T.mesh.rotation.set(T.F.p, -T.h, T.F.r);
  // the rope: from the taffrail to the stem; slack, it sags (a catenary, near enough) and lies on the water where it reaches it
  const ex = stemX + 0, ey = T.F.y + 0.35, slack = Math.max(0, TOW_LEN - d), sag = Math.min(2.6, Math.sqrt(slack * TOW_LEN) * 0.55 + 0.08 * (1 - T.taut));
  const sway = Math.sin(t * 1.7) * 0.25 * (1 - T.taut);
  let prev = null;
  for (let i = 0; i <= TOW_SEGS; i++) {
    const u = i / TOW_SEGS, x = px + (stemX - px) * u + Math.cos(sh) * sway * Math.sin(u * Math.PI), z = pz + (stemZ - pz) * u + Math.sin(sh) * sway * Math.sin(u * Math.PI);
    let y = py + (ey - py) * u - sag * 4 * u * (1 - u);
    const wy = waveHeight(x, z, t, wave) + 0.04; if (y < wy) y = wy;   // it floats on the water, never through it
    const cur = _b.set(x, y, z);
    if (prev) { const m = T.rope[i - 1], L = prev.distanceTo(cur); m.position.copy(prev).add(cur).multiplyScalar(0.5); m.scale.set(1, 1, L); m.lookAt(cur); m.visible = true; }
    prev = (prev || _a).copy(cur); if (prev !== _a) _a.copy(prev);
  }
}
/** tests: where the towed boat and its line are */
export const towState = () => ({ x: T.x, z: T.z, h: T.h, taut: T.taut, on: T.on });

export function gearTick(dt, t, wave = 1) {
  towTick(dt);
  if (!tick0) { tick0 = true; buildMarks(); }
  const S = G.ship, H = S.gear;
  if (H) {
    H.davit.visible = H.bell.visible = H.chain.visible = aboard('bell');   // the davit too: no empty iron arm without the bell (owner, 2026-12-02)
    H.boat.visible = H.line.visible = false;   // the towed boat is its own thing on the water now (towBoat)
    const want = (rt.dig && /bell/.test(rt.dig.label || '')) || rt.modal === 'dive' ? 2.4 : 0;
    H.drop += (want - H.drop) * Math.min(1, dt * 1.2); H.place();
  }
  towBoat(dt, t, wave);
  shallowsTick(dt, t);   // shelves, the three island groups (systems/shallows.js)
  for (const g of marks) {
    g.visible = Math.hypot(g.position.x - S.pos.x, g.position.z - S.pos.z) < 500;
    if (g.userData.bell) { if (g.visible) bellTick(g, t, wave); } else g.position.y = Math.sin(t * 0.9 + g.userData.bob) * 0.12;
  }
  const B = rt.boat; if (!B) return;
  S.rowing = true; S.oarOut = 1;
  if (boatMesh) {   // rowed: the same hull on its own water, leaning into the turns
    const yr = (B.lastH == null ? 0 : angleDiff(B.lastH, S.heading) / Math.max(dt, 0.001)); B.lastH = S.heading;
    floatBoat(B.F || (B.F = {}), S.pos.x, S.pos.z, S.heading, t, wave, dt, -yr * 0.3, 0.03 * Math.min(1, S.speed / 4));
    boatMesh.rotation.order = 'YXZ'; boatMesh.position.set(S.pos.x, B.F.y - 0.12, S.pos.z); boatMesh.rotation.set(B.F.p, -S.heading, B.F.r);
  }
  B.ghost.position.y = Math.sin(t * 0.8) * 0.15;
  const d = Math.hypot(S.pos.x - B.ax, S.pos.z - B.az);
  if (d > TETHER) {   // too far from her: the boat turns for home by itself (never a fail state)
    const want = Math.atan2(B.ax - S.pos.x, -(B.az - S.pos.z));
    S.heading += angleDiff(S.heading, want) * Math.min(1, dt * 1.5);
    if (!B.far) { B.far = true; }
  } else if (d < TETHER - 40) B.far = false;
}
export const diveState = () => D;   // tests only
export const siteOut = (s) => outward(s);   // tests only
