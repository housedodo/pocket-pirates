import { RING, paint } from './iconart.js';
import { eerieNow } from './pixelui.js';
import * as THREE from 'three';
import { Builder } from './builder.js';
import { TILE } from './textures.js';
import { mats } from './psx.js';
import { waveHeight } from './ocean.js';
import { clamp, smoothstep } from './util.js';
import { state } from './core/state.js';
import { rt } from './core/runtime.js';
import { MARK_FISH } from './regions.js';
import { GAMES, newFight, stepFight, drawFight } from './fishgames.js';
// how the line forgives (SYSTEMS_FEEL G-05, G-06, G-21; numbers to tune by hand)
export const FISH_START_SPEED = 2.5;   // the power meter starts once she is this slow; C under way drops the anchor first
export const FISH_PENDING_MAX = 8;     // s: C under way gives up if she has not slowed by then
export const STRIKE_TOL = 0.06;        // s: a strike counts if the needle was on a mark this long ago, or will be this soon (never a red snag)
export const EARLY_HOOK = 0.25;        // s: C in the wait holds this long; a bite inside it is hooked, otherwise the line comes in
export const RING_TIP_TIMES = 2;       // a water's tip is shown the first times it is met; after that only its name
const _base = new THREE.Vector3(), _tip = new THREE.Vector3();   // scratch for the rod, every frame a line is out (task R6)

// The fishing minigame: C starts a swinging power meter and C again casts: a short cast lands by the boat (small, easy
// fish), a long one far out (bigger, rarer, harder fish, a longer wait). Wait for a bite and hook it in time (C / Space),
// then the bite ring (after Dredge): a needle sweeps round the ring; strike (C / Space) on a green mark, better on its gold
// heart. Each hit pulls the catch meter up and flips the needle; dawdle and the fish drags the meter back down. Bigger fish
// turn the needle faster and give smaller, fewer marks; dark fish (and dread) make the marks drift and the needle stall.
// It can go wrong three ways: too slow on the bite, three strikes on empty water, or the meter runs dry.
// That ring is Home Sound's (and the still water's, and the bright fish's). Every other sea has its own fight: fishgames.js.
// Fish are sold at harbours.
// Species drift from cheerful to wrong with dread.
export const FISH = [
  // id, name, weight(rarity), difficulty, price/kg, kg range, dread range, night only, dark?
  { id: 'sardine', name: 'Sardine', w: 10, diff: 0.2, price: 5, kg: [0.1, 0.4], min: 0, max: 0.75 },
  { id: 'snapper', name: 'Red snapper', w: 8, diff: 0.35, price: 7, kg: [0.8, 3], min: 0, max: 0.7 },
  { id: 'mahi', name: 'Mahi-mahi', w: 4, diff: 0.5, price: 7, kg: [2, 9], min: 0, max: 0.65 },
  { id: 'tuna', name: 'Bluefin tuna', w: 2.5, diff: 0.68, price: 3, kg: [8, 40], min: 0, max: 0.6 },
  { id: 'sword', name: 'Swordfish', w: 1, diff: 0.85, price: 4, kg: [20, 80], min: 0, max: 0.6 },
  { id: 'grouper', name: 'Golden grouper', w: 0.5, diff: 0.6, price: 14, kg: [3, 12], min: 0, max: 0.5 },
  { id: 'lantern', name: 'Pale lanternfish', w: 5, diff: 0.4, price: 14, kg: [0.2, 1], min: 0.3, max: 1, night: true, dark: true },
  { id: 'eel', name: 'Glass eel that remembers', w: 4, diff: 0.55, price: 20, kg: [1, 4], min: 0.35, max: 1, dark: true },
  { id: 'pike', name: 'Many-eyed pike', w: 3, diff: 0.7, price: 12, kg: [3, 10], min: 0.5, max: 1, dark: true },
  { id: 'key', name: 'A fish shaped like a key', w: 1, diff: 0.75, price: 60, kg: [0.5, 2], min: 0.55, max: 1, dark: true },
  // (owner, 2026-12-22: "design a skull fish that could be caught in the middle of the atoll"): only in the Ribcage Atoll's black pool
  { id: 'skullfish', name: 'Skull fish', w: 16, diff: 0.65, price: 18, kg: [1, 4], min: 0, max: 1, dark: true, only: 'pit' },
  { id: 'angler', name: 'Drowned angler', w: 1.5, diff: 0.9, price: 6, kg: [10, 50], min: 0.7, max: 1, night: true, dark: true },
  // (owner, 2026-11-26: "fish that only bite then"): two that come up only while an eclipse is on (systems/moon.js), near or whole
  { id: 'copperjack', name: 'Copper moonjack', w: 9, diff: 0.55, price: 30, kg: [1, 5], min: 0, max: 1, eclipse: 'lunar' },
  { id: 'noonray', name: 'Black-noon ray', w: 9, diff: 0.7, price: 26, kg: [4, 18], min: 0, max: 1, eclipse: 'solar' },
  { id: 'cuttle', name: 'Cuttlefish', w: 3, diff: 0.45, price: 9, kg: [0.3, 2], min: 0, max: 0.7 },
  { id: 'barracuda', name: 'Barracuda', w: 3, diff: 0.7, price: 6, kg: [3, 15], min: 0, max: 0.7 },
  { id: 'bream', name: 'Sea bream', w: 6, diff: 0.3, price: 6, kg: [0.5, 2.5], min: 0, max: 0.7 },
  { id: 'moonfish', name: 'Moonfish', w: 2, diff: 0.5, price: 10, kg: [1, 6], min: 0, max: 0.7 },
  // (owner, 2026-12-23: "10 new fishes or sea creatures that are found in specific zones"): `at` is a must, not a liking: they bite in that
  // water and nowhere else (livesHere). regions: whose sea; zones: what kind of water (main.js fishEnv). Hours are in HABITAT, a liking as ever.
  { id: 'puffer', name: 'Pufferfish', w: 5, diff: 0.3, price: 12, kg: [0.3, 1.5], min: 0, max: 0.7, at: { regions: ['home'], zones: ['shallows', 'harbour'] } },
  { id: 'flyfish', name: 'Flying fish', w: 1.6, diff: 0.5, price: 16, kg: [0.2, 0.9], min: 0, max: 0.7, at: { regions: ['free', 'reef'], zones: ['open', 'mid'] } },
  { id: 'crab', name: 'Blue crab', w: 5, diff: 0.35, price: 14, kg: [0.3, 1.2], min: 0, max: 0.8, at: { zones: ['mangrove'] } },
  { id: 'seahorse', name: 'Seahorse', w: 3, diff: 0.4, price: 180, kg: [0.1, 0.3], min: 0, max: 0.75, at: { zones: ['lagoon'] } },
  { id: 'lobster', name: 'Spiny lobster', w: 3.5, diff: 0.55, price: 18, kg: [0.6, 3], min: 0, max: 0.7, at: { regions: ['crown'], zones: ['reef'] } },
  { id: 'parrot', name: 'Parrotfish', w: 6, diff: 0.45, price: 9, kg: [1, 5], min: 0, max: 0.75, at: { regions: ['reef'], zones: ['reef', 'shallows'] } },
  { id: 'octopus', name: 'Octopus', w: 1.6, diff: 0.65, price: 10, kg: [1, 6], min: 0, max: 0.8, at: { zones: ['wreck'] } },
  { id: 'squid', name: 'Lamp squid', w: 1.4, diff: 0.55, price: 15, kg: [0.4, 2.5], min: 0, max: 0.85, night: true, at: { regions: ['lantern'], zones: ['open', 'mid', 'deep'] } },
  { id: 'thimble', name: 'Hermit crab in a thimble', w: 12, diff: 0.4, price: 220, kg: [0.1, 0.2], min: 0, max: 1, at: { regions: ['drowned'], zones: ['shallows', 'harbour'] } },
  { id: 'oarfish', name: 'Oarfish', w: 1.6, diff: 0.88, price: 3, kg: [25, 90], min: 0, max: 0.9, at: { zones: ['deep'] } },
  { id: 'bonefish', name: 'Bonefish', w: 3, diff: 0.62, price: 9, kg: [1, 4], min: 0, max: 0.65 },
  { id: 'angel', name: 'Queen angelfish', w: 1.5, diff: 0.45, price: 13, kg: [0.4, 1.6], min: 0, max: 0.6 },
  { id: 'tarpon', name: 'Tarpon', w: 1.5, diff: 0.82, price: 3, kg: [15, 70], min: 0, max: 0.65 },
];
/** a species with an `at` bites only there; everything else may bite anywhere (habitatFit says how gladly) */
export const livesHere = (f, env) => !f.at || !!env && (!f.at.regions || f.at.regions.includes(env.region)) && f.at.zones.some((z) => env.zones.includes(z));
/** where and when each bright species bites. Nothing in the game points at these: the player learns them by fishing and by asking the fishers. */
export const HABITAT = {
  copperjack: { zones: ['open', 'deep', 'shallows', 'reef', 'harbour'], text: 'The copper moonjack bites only while the moon is being eaten, and anywhere.', say: 'My grandfather caught a copper moonjack once. You only get them when the moon goes red. He ate it, and he never slept well again.' },
  noonray: { zones: ['open', 'deep', 'shallows', 'reef', 'harbour'], text: 'The black-noon ray comes up only while the sun is out at noon.', say: 'There is a ray that only rises when the sun goes black at noon. I have not seen one. Nobody I trust has.' },
  sardine: { zones: ['shallows', 'harbour'], text: 'Sardines run in the shallows, near any island and in the harbours, all day.', say: 'Sardines? Anywhere close to land. Right off the beach, the harbours. Any hour.' },
  snapper: { zones: ['reef'], hours: [5, 11], text: 'Red snapper keep to rocky edges and reefs, mornings mostly.', say: 'Snapper hug the rocky shores and the reefs. Early. Before the sun is high.' },
  mahi: { zones: ['open', 'deep'], hours: [5, 12], text: 'Mahi-mahi run in open water, away from land, in the morning.', say: 'Mahi-mahi like the open blue, well off the land, and the morning.' },
  tuna: { zones: ['deep'], hours: [13, 19], text: 'Bluefin tuna hold in the deep water, far from any island, in the afternoon.', say: 'Tuna are out in the deep stretches, far from land. Afternoons.' },
  sword: { zones: ['deep'], hours: [17, 22], text: 'Swordfish come up in the deep water around dusk.', say: 'Swordfish, out in the deep, round dusk. Strong back, strong line.' },
  grouper: { zones: ['wreck'], hours: [5, 12], text: 'Golden grouper sulk under wrecks, mornings.', say: 'Golden groupers? Under the wrecks. Mornings. Tell nobody.' },
  cuttle: { zones: ['lagoon'], hours: [17, 22], text: 'Cuttlefish drift in the lagoon of a ring island at dusk.', say: 'Cuttlefish like the still water inside a ring of sand. Dusk.' },
  barracuda: { zones: ['reef'], hours: [10, 16], text: 'Barracuda patrol reef edges at midday.', say: 'Barracuda off the rocky edges, midday, when the light is hard.' },
  bream: { zones: ['harbour'], hours: [16, 21], text: 'Sea bream gather by harbour piers in the evening.', say: 'Bream like the pilings of a pier, evenings, with the cooking smoke on the water.' },
  moonfish: { zones: ['open', 'deep'], hours: [21, 4], text: 'Moonfish rise in open water on dark nights.', say: 'Moonfish? Open water, deep night. They come up for the moon.' },
  puffer: { zones: ['shallows', 'harbour'], hours: [7, 17], text: 'Pufferfish live in the shallows of Home Sound, by day.', say: 'Pufferfish? Only in our own shallows, by day. My girl names every one.' },
  flyfish: { zones: ['open', 'mid'], hours: [6, 17], text: 'Flying fish keep to the open water of the Free Cays and the Reef, by day.', say: 'Flying fish? Watch where they jump, off the Free Cays or the Reef. Put your line there.' },
  crab: { zones: ['mangrove'], hours: [15, 21], text: 'Blue crabs hold on among mangrove roots, late in the day.', say: 'Blue crab? Drop a line by the mangroves, late in the day. It will not let go. That is how you get it.' },
  seahorse: { zones: ['lagoon'], hours: [6, 12], text: 'Seahorses keep to the lagoon of a ring island, mornings.', say: 'Seahorses, inside the ring islands. Mornings, when the water is glass.' },
  lobster: { zones: ['reef'], hours: [20, 5], text: 'Spiny lobsters walk the rocky edges of Crown waters at night.', say: 'Lobster? The rocky shores in Crown water. After dark they go walking, all in a line.' },
  parrot: { zones: ['reef', 'shallows'], hours: [9, 16], text: 'Parrotfish feed along the shores of the Reef around midday.', say: 'Parrotfish, along the shores of the Reef, midday. Listen. You can hear them bite the stone.' },
  octopus: { zones: ['wreck'], hours: [17, 24], text: 'Octopus live in wrecks and come out in the evening.', say: 'There is an octopus in every wreck. Evenings. Ours had a spoon.' },
  squid: { zones: ['open', 'mid', 'deep'], hours: [20, 5], text: 'Lamp squid rise off the Lantern Guild\'s islands at night.', say: 'Lamp squid come up at night, out in Guild water. From the deck you would think it was a town.' },
  thimble: { zones: ['shallows', 'harbour'], text: 'In the Drowned, close to land, the hermit crabs live in thimbles.', say: 'Hermit crabs, out in the Drowned, close in. They have run out of shells there. They use what they find.' },
  oarfish: { zones: ['deep'], hours: [21, 5], text: 'Oarfish come up from the deep water, far from land, at night.', say: 'Saw an oarfish once. Deep water, middle of the night. Longer than the boat. It was looking straight up.' },
};
const CAYS_DUSK = ['sword', 'cuttle', 'moonfish'];   // regions.js: the Free Cays' fishing grounds
const inHours = (h, [a, b]) => (a <= b ? h >= a && h < b : h >= a || h < b);
/** how well a species fits the water the line is in (1 = ideal); a poor fit is never zero, so luck still counts */
export function habitatFit(id, env) {
  const hb = HABITAT[id]; if (!hb || !env) return 1;
  if (env.mark && MARK_FISH.includes(id)) env = { ...env, zones: hb.zones, hour: hb.hours ? hb.hours[0] : env.hour, low: true };   // a fishers' mark (systems/homemarks.js): their water, at their hour
  const cays = env.region === 'free' && CAYS_DUSK.includes(id);   // the Cays' calm water: the dusk and night fish come into open water, and bite better
  let k = hb.zones.some((z) => env.zones.includes(z)) || (cays && env.zones.includes('open')) ? 1 : 0.1;
  if (hb.hours) k *= inHours(env.hour, hb.hours) ? 1.5 * (cays ? 2 : 1) : 0.45;
  return k;
}

// the Colour thread's catch (threads.js): not in the species list, so nobody can ask the fishers about it
export const BRIGHT_FISH = { id: 'bright', name: 'a bright fish', kg: [8, 20], price: 10, diff: 0.25, w: 0, min: 0, max: 1, bright: true };
export const fishById = (id) => FISH.find((f) => f.id === id);

// The water changes the fight (the ring plays differently by where and when you fish). Picked when the fish is hooked:
//   snag  by a wreck:        red snag marks among the green; strike one and the line catches (two misses)
//   night after dark:        the marks fade; they glow only as the needle comes near, and in a slow pulse
//   swell in rain or storm:  the needle surges and slows with the waves
//   deep  far from land:     long marks, a slow heavy needle: HOLD C / Space while it is on green, let go off it
//   reef  by rocks or reefs: the marks dart to a new place every second or so (they flicker just before)
//   calm  anywhere else:     the plain ring
export const RING_KINDS = {
  snag: { name: 'Wreck water', tip: 'Strike on green, never on red: red is the wreck.', ring: '#3a2a1a' },
  night: { name: 'Night water', tip: 'The marks only show near the needle. Strike on green.', ring: '#0a0e1c' },
  swell: { name: 'Heavy swell', tip: 'The needle surges with the waves. Strike on green.', ring: '#2a3a4a' },
  deep: { name: 'Deep water', tip: 'HOLD C / Space while the needle is on green; let go off it.', ring: '#0a2448' },
  reef: { name: 'Reef water', tip: 'The marks dart about. Strike on green before they move.', ring: '#0e4a4a' },
  calm: { name: '', tip: 'Strike (C / Space) when the needle is on a green mark. Gold is better.', ring: '#123a5a' },
};
export function ringKind(env, c) {
  const z = (env && env.zones) || [];
  if (env && env.still) return 'calm';
  if (z.includes('wreck')) return 'snag';
  if ((c.night || 0) > 0.5) return 'night';
  if (env && env.rough) return 'swell';
  if (z.includes('deep')) return 'deep';
  if (z.includes('reef') || z.includes('lagoon')) return 'reef';
  return 'calm';
}

const rnd = (a, b) => a + Math.random() * (b - a);
const TAU = Math.PI * 2;
const angDiff = (a, b) => { let d = (a - b) % TAU; if (d > Math.PI) d -= TAU; if (d < -Math.PI) d += TAU; return d; };

export class Fishing {
  constructor(scene, ship, cbs) {
    this.scene = scene; this.ship = ship; this.cb = cbs;
    this.mode = 'idle';
    this.hold = false;
    this.t = 0;
    // bobber + line
    const b = new Builder(); b.doubleSided = true;
    b.blob(0, 0, 0, 0.28, 0.28, 0.28, '#f4f0e6', TILE.white, 0.04, 1);
    b.blob(0, 0.22, 0, 0.22, 0.2, 0.22, '#d63a30', TILE.white, 0.04, 2);
    this.bobber = new THREE.Mesh(b.geometry(), mats.props);
    this.bobber.visible = false; scene.add(this.bobber);
    this.rod = new THREE.Group(); this.rod.visible = false; scene.add(this.rod);
    this.castT = 0;
    this.buildRod();
    const lg = new THREE.BufferGeometry();
    lg.setAttribute('position', new THREE.Float32BufferAttribute(new Float32Array(9), 3));
    this.line = new THREE.Line(lg, new THREE.LineBasicMaterial({ color: 0xece4cc, fog: false }));
    this.line.visible = false; this.line.frustumCulled = false; scene.add(this.line);
    // UI
    this.ui = document.getElementById('fishui');
    this.msg = document.getElementById('fishmsg');
    this.bar = document.getElementById('fishbar');
    this.zoneEl = document.getElementById('fishzone');
    this.markEl = document.getElementById('fishmark');
    this.ringCv = document.getElementById('fishring'); this.rg = this.ringCv.getContext('2d'); this.rg.imageSmoothingEnabled = false;
    this.ui.addEventListener('pointerdown', (e) => { this.press(true); e.preventDefault(); });
  }

  /** the rod: a slim bamboo cane with a cord-wrapped grip and darker nodes, built along +z from the butt (the hull is ~5 long) */
  buildRod() {
    const r = new Builder();
    r.box(0, 0, 0.2, 0.12, 0.12, 0.4, '#7a4a26', TILE.white); r.box(0, 0, 1.05, 0.08, 0.08, 1.3, '#e8cc88', TILE.white);
    for (const z of [0.7, 1.1, 1.5]) r.box(0, 0, z, 0.1, 0.1, 0.05, '#a88850', TILE.white);
    this.rodLen = 1.75;
    this.rod.add(new THREE.Mesh(r.geometry(), mats.props));
  }

  get active() { return this.mode !== 'idle'; }

  /** C or tap: cast / hook / pull the line in */
  press(fromReel = false) {
    if (this.pending) return null;   // the anchor is already going down for it
    if (this.mode === 'idle') return this.start();
    if (this.mode === 'aim') return this.cast();
    if (this.mode === 'reel') return this.strike();
    if (this.mode === 'bite') return this.hook();
    if (this.mode === 'wait' && !fromReel) { if (this.early == null) this.early = EARLY_HOOK; return null; }   // a bite inside EARLY_HOOK is hooked

    return null;
  }
  start() {
    const s = this.ship;
    if (s.speed > FISH_START_SPEED) { this.pending = { t: 0 }; return; }   // under way: the anchor goes down (interact.js anchorTick) and the meter starts when she has slowed
    // first the power meter: it swings until C is pressed again
    this.mode = 'aim'; this.aimT = Math.random() * 0.5; this.power = 0;
    this.rod.visible = true; this.bobber.visible = false; this.line.visible = false;
  }
  /** C again: cast at the power the meter shows */
  cast() {
    const s = this.ship, pw = this.power;
    const rx = Math.cos(s.heading), rz = Math.sin(s.heading), fx = Math.sin(s.heading), fz = -Math.cos(s.heading), dist = 3.2 + 7.5 * pw;
    this.pos = { x: s.pos.x + rx * dist + fx * 1.5, z: s.pos.z + rz * dist + fz * 1.5 };
    // swing back, flick forward, the bobber flies out on an arc; then the wait begins (far out the fish take longer to find it)
    this.mode = 'cast'; this.castT = 0; this.timer = 0; this.wait = (rnd(2.5, 7) * (1 - 0.25 * this.cb.getCtx().bonus) + pw * 2.5) * (this.cb.getCtx().waitMul || 1);   // waitMul: a fishers' mark (systems/homemarks.js)
    this.cb.onStart();
  }
  /** one great thing on the heavy rod (systems/angler.js): no cast and no bite, a round on each of these seas' instruments in turn */
  boss(fish, games, cbs) {
    this.fish = fish; this.bossRun = { games, i: 0, cbs }; this.pending = null; this.early = null; this.power = 0.5; this.suspended = false;
    this.rod.visible = true; this.bobber.visible = this.line.visible = true; this.pos = { x: this.ship.pos.x, z: this.ship.pos.z };
    this.cb.onStart(); this.bossRound();
  }
  bossRound() {
    const B = this.bossRun, region = B.games[B.i];
    this.mode = 'reel'; this.hold = false; this.env = { region }; this.diff = this.fish.diff + B.i * 0.08; this.wrong = false; this.game = GAMES[region];
    this.startGame(this.diff); B.cbs.stage(B.i);
  }
  cancel(text) {
    if (this.bossRun) { const B = this.bossRun; this.bossRun = null; B.cbs.done(false); }
    this.mode = 'idle'; this.game = this.fight = null; this.pending = null; this.early = null; this.suspended = false; this.bobber.visible = false; this.line.visible = false; this.rod.visible = false; this.ui.style.display = 'none';
  }
  pick(ctx) {
    if (ctx.env && ctx.env.colour && Math.random() < 0.7) { this.env = ctx.env; return BRIGHT_FISH; }   // in the wrong water most bites are the wrong fish
    if (ctx.env && ctx.env.still) {   // Still Water (systems/deepuse.js): fish from other seas, whatever the hour; those the captain has never caught a little gladder
      this.env = ctx.env; const L = FISH.filter((f) => !f.dark && !f.eclipse && !f.only), w = L.map((f) => ((state.fishLog || {})[f.id] ? 1 : 2));
      let q = Math.random() * w.reduce((a, b) => a + b, 0); for (let i = 0; i < L.length; i++) { q -= w[i]; if (q <= 0) return L[i]; } return L[0];
    }
    const ecl = rt.eclipse && rt.eclipse.k > 0.25 ? rt.eclipse.kind : null;   // while an eclipse is on, its fish bite (systems/moon.js)
    const list = FISH.filter((f) => ctx.dread >= f.min && ctx.dread <= f.max && (!f.night || ctx.night > 0.5) && (!f.eclipse || f.eclipse === ecl) && (!f.only || !!(ctx.env && ctx.env.zones.includes(f.only))) && livesHere(f, ctx.env));
    this.env = ctx.env || null;
    const far = (this.power || 0.5) - 0.5;   // a long cast favours the big, hard fish; a short one the small, easy ones
    const ws = list.map((f) => f.w * Math.exp(far * 3.2 * (f.diff - 0.45)) * (f.dark ? 0.4 + ctx.dread : (1.25 - ctx.dread * 0.9) * habitatFit(f.id, ctx.env)));
    let r = Math.random() * ws.reduce((a, b) => a + b, 0);
    for (let i = 0; i < list.length; i++) { r -= ws[i]; if (r <= 0) return list[i]; }
    return list[0];
  }
  /** a menu opened: the line waits under it (G-01); the clock is stopped, so only the panel is hidden */
  suspend() { if (this.fight) this.release(); if (this.active || this.pending) { this.suspended = true; this.ui.style.display = 'none'; } }
  resume() { this.suspended = false; }
  hook() {
    this.mode = 'reel'; this.early = null;
    const f = this.fish, df = this.diff = Math.min(0.97, f.diff + (this.power || 0) * 0.12);
    this.a = -Math.PI / 2; this.dir = 1; this.speed = 2.0 + df * 2.3; this.meter = 0.35; this.miss = 0; this.flash = 0; this.stall = 0;
    this.drain = 0.02 + df * 0.02; this.wrong = !!f.dark || (this.cb.getCtx().dread || 0) > 0.5;
    this.hold = false; this.game = (!f.bright && this.env && !this.env.still && GAMES[this.env.region]) || null;
    if (this.game) { this.startGame(df); return; }
    this.kind = this.fish.bright ? 'calm' : ringKind(this.env, this.lastCtx || {});
    this.zones = []; this.snags = []; this.strain = 0; this.pulse = 0; this.hold = false;
    if (this.kind === 'deep') { this.speed *= 0.6; this.drain *= 0.8; }
    for (let i = 0; i < (this.kind === 'deep' ? 2 : df > 0.75 ? 2 : 3); i++) this.addZone();
    if (this.kind === 'snag') for (let i = 0; i < (df > 0.5 ? 2 : 1); i++) this.addSnag();
    const R = RING_KINDS[this.kind], tk = `tip:ring:${this.kind}`, tell = (state.hints[tk] || 0) < RING_TIP_TIMES;
    if (tell) state.hints[tk] = (state.hints[tk] || 0) + 1;
    this.say = tell ? (R.name ? `${R.name}. ${R.tip}` : R.tip) : R.name;
  }
  /** another sea, another fight (fishgames.js): its tip the first times, after that only its name */
  startGame(df) {
    const G = this.game, tk = `tip:dial:${this.env.region}`, tell = (state.hints[tk] || 0) < RING_TIP_TIMES;
    if (tell) state.hints[tk] = (state.hints[tk] || 0) + 1;
    this.fight = newFight({ df, wrong: this.wrong, rough: !!this.env.rough, note: (k) => { if (this.cb.onStrike) this.cb.onStrike(k); } });
    G.init(this.fight);
    this.say = this.fight.say = tell ? `${G.name}. ${G.tip}` : G.name;
  }
  /** C / Space / the finger came up */
  release() {
    this.hold = false;
    const S = this.fight;
    if (!S) return;
    if (this.mode !== 'reel' || !this.game || !S.held) { S.held = false; return; }
    S.held = false;
    if (this.suspended) return;   // let go behind a menu: nothing happens
    this.game.up(S); this.say = S.say;
  }
  /** a free place on the ring for an arc of this length, away from the other marks (and the needle) */
  freeSpot(len) {
    const all = [...this.zones, ...(this.snags || [])];
    let a0 = 0;
    for (let k = 0; k < 40; k++) { a0 = rnd(0, TAU); if (all.every((z) => Math.abs(angDiff(a0 + len / 2, z.a0 + z.len / 2)) > (len + z.len) / 2 + 0.25) && Math.abs(angDiff(a0 + len / 2, this.a || 0)) > len / 2 + 0.5) break; }
    return a0;
  }
  addZone() {
    const len = (this.kind === 'deep' ? 1.35 - this.diff * 0.4 : 0.85 - this.diff * 0.45) * rnd(0.85, 1.15);
    this.zones.push({ a0: this.freeSpot(len), len, drift: rnd(-0.45, 0.45), jump: rnd(1.0, 1.6) });
  }
  addSnag() { const len = rnd(0.45, 0.7); this.snags.push({ a0: this.freeSpot(len), len }); }
  /** C / Space while the ring turns */
  strike() {
    if (this.game) { const S = this.fight; S.held = this.hold = true; this.game.down(S); this.say = S.say; return; }
    if (this.kind === 'deep') { this.hold = true; return; }   // deep water: the fight is a hold, not a tap (reel handles it)
    const snag = (this.snags || []).find((z) => Math.abs(angDiff(this.a, z.a0 + z.len / 2)) < z.len / 2);   // red is never forgiven
    const tol = (this.stall > 0 ? 0 : this.speed * (this.surge || 1)) * STRIKE_TOL;   // the needle's travel in STRIKE_TOL, either way
    if (snag) {   // the hook catches on the wreck
      this.miss = Math.min(3, this.miss + 2); this.flash = 0.4; this.flashCol = '#c83a20';
      this.say = this.miss >= 3 ? '' : 'Snagged on the wreck! One strike left.';
      if (this.cb.onStrike) this.cb.onStrike('miss');
      if (this.miss >= 3) this.finish(false, 'snag');
      return;
    }
    const off = (z) => Math.abs(angDiff(this.a, z.a0 + z.len / 2));
    const hit = this.zones.find((z) => off(z) < z.len / 2) || this.zones.find((z) => off(z) < z.len / 2 + tol);
    if (hit) {
      const gold = off(hit) < hit.len * 0.18 + tol;
      this.meter = Math.min(1, this.meter + (gold ? 0.3 : 0.18)); this.flash = 0.25; this.flashCol = gold ? '#ffd23a' : '#5ec45a';
      this.zones.splice(this.zones.indexOf(hit), 1); this.addZone(); this.dir *= -1;
      if (this.snags && this.snags.length) { const n = this.snags.length; this.snags = []; for (let i = 0; i < n; i++) this.addSnag(); }   // the wreck shifts under you
      this.say = gold ? 'Gold! It turns, tired.' : 'A good pull.';
      if (this.cb.onStrike) this.cb.onStrike(gold ? 'gold' : 'good');
      if (this.meter >= 1) this.finish(true);
    } else {
      this.miss++; this.flash = 0.3; this.flashCol = '#ff6a4a';   // a miss costs a miss, not the meter (three and it is gone)
      this.say = this.miss >= 3 ? '' : `Empty water. ${3 - this.miss} left.`;
      if (this.cb.onStrike) this.cb.onStrike('miss');
      if (this.miss >= 3) this.finish(false, 'miss');
    }
  }
  finish(won, why = '') {
    const f = this.fish, B = this.bossRun;
    if (B) {
      if (won && ++B.i < B.games.length) { this.bossRound(); return; }
      this.bossRun = null; this.cancel(); B.cbs.done(won); return;
    }
    this.cancel();
    if (won) {
      const kg = +(f.kg[0] + Math.pow(Math.random(), 1.6 - 0.9 * (this.power || 0)) * (f.kg[1] - f.kg[0])).toFixed(1);   // far out, the big ones
      this.cb.onCatch({ id: f.id, name: f.name, kg, value: Math.max(1, Math.round(kg * f.price)), dark: !!f.dark, still: !!(this.env && this.env.still), zone: this.env ? this.env.label : '', hour: this.env ? this.env.hour : 12 });
    } else this.cb.lost(why);   // the fish and nothing more: what you did wrong is in your hands
  }

  update(dt, t, ctx) {
    this.lastCtx = ctx; this.t = t;
    if (this.suspended) return;
    if (this.pending) {   // C under way: wait for the anchor to slow her
      this.pending.t += dt;
      if (this.ship.speed <= FISH_START_SPEED) { this.pending = null; this.start(); }
      else if (this.pending.t > FISH_PENDING_MAX) this.pending = null;
    }
    if (this.mode === 'idle') return;
    const s = this.ship;
    if (s.speed > 3.2) { this.cancel('You pull the line in: the ship is moving too fast.'); return; }
    this.timer += dt;
    const p = this.pos || s.pos, w = waveHeight(p.x, p.z, t, ctx.wave);   // (no bobber yet while aiming)
    let dip = 0;
    // the rod: butt at the starboard rail, pointing out over the water
    const rx = Math.cos(s.heading), rz = Math.sin(s.heading), base = _base.set(s.pos.x + rx * 1.1, 1.9, s.pos.z + rz * 1.1);
    let pitch = 0.55;
    if (this.mode === 'aim') {   // the power meter: a needle swinging from "by the boat" to "far out"
      this.aimT += dt; const ph = (this.aimT / 1.15) % 2; this.power = ph < 1 ? ph : 2 - ph;
      pitch = 0.9 + this.power * 0.9;
      const out0 = Math.cos(pitch) * this.rodLen; this.rod.position.copy(base); this.rod.lookAt(_tip.set(base.x + rx * out0, base.y + Math.sin(pitch) * this.rodLen, base.z + rz * out0));
      this.ui.style.display = 'block'; this.bar.style.display = 'block'; this.msg.className = '';
      this.msg.textContent = 'Press C to cast: short = small fish, far = big fish (harder)';
      this.zoneEl.style.left = '0%'; this.zoneEl.style.width = `${this.power * 100}%`;
      this.markEl.style.left = `${this.power * 100}%`; if (this.tenEl) this.tenEl.parentNode.style.display = 'none';
      return;
    }
    if (this.mode === 'cast') {
      this.castT += dt; const c = this.castT;
      pitch = c < 0.3 ? 0.55 + (1.9 - 0.55) * smoothstep(0, 0.3, c) : c < 0.5 ? 1.9 - 1.7 * smoothstep(0.3, 0.5, c) : 0.2 + 0.35 * smoothstep(0.5, 1.0, c);
    } else if (this.mode === 'bite' || this.mode === 'reel') pitch = 0.75 + Math.sin(t * 14) * 0.08;   // bent by the fish
    const out = Math.cos(pitch) * this.rodLen, tip = _tip.set(base.x + rx * out, base.y + Math.sin(pitch) * this.rodLen, base.z + rz * out);
    this.rod.position.copy(base); this.rod.lookAt(tip);
    if (this.mode === 'cast') {
      const k = smoothstep(0.42, 0.95, this.castT);
      this.bobber.visible = this.line.visible = this.castT > 0.42;
      if (this.castT >= 1.0) { this.mode = 'wait'; this.timer = 0; if (this.cb.onSplash) this.cb.onSplash(); }
      const bx = tip.x + (p.x - tip.x) * k, bz = tip.z + (p.z - tip.z) * k, by = tip.y + (w + 0.15 - tip.y) * k + Math.sin(k * Math.PI) * 2.6;
      this.bobber.position.set(bx, by, bz);
      const a = this.line.geometry.attributes.position;
      a.setXYZ(0, tip.x, tip.y, tip.z); a.setXYZ(1, (tip.x + bx) / 2, (tip.y + by) / 2 + 0.3, (tip.z + bz) / 2); a.setXYZ(2, bx, by, bz); a.needsUpdate = true;
      this.ui.style.display = 'none';
      return;
    }
    if (this.mode === 'wait') {
      if (this.timer >= this.wait) { this.mode = 'bite'; this.timer = 0; this.fish = this.pick(ctx); this.cb.onBite(this.fish); if (this.early != null) this.hook(); }   // pressed just before: hooked
      else if (this.early != null && (this.early -= dt) <= 0) { this.cancel('You reel in the empty line.'); return; }
    } else if (this.mode === 'bite') {
      dip = -0.45 + Math.sin(t * 40) * 0.1;
      if (this.timer > 1.3) { this.cancel(this.fish.dark ? 'Whatever bit has lost interest.' : 'The fish spat the hook.'); return; }
    } else if (this.mode === 'reel') {
      this.reel(dt);
      if (this.mode === 'idle') return;
      dip = Math.sin(t * 18) * 0.12;
    }
    this.bobber.position.set(p.x, w + 0.15 + dip + Math.sin(t * 2.2) * 0.04, p.z);
    const a = this.line.geometry.attributes.position;
    const rail = [tip.x, tip.y, tip.z];
    a.setXYZ(0, rail[0], rail[1], rail[2]);
    a.setXYZ(1, (rail[0] + p.x) / 2, Math.max(w + 0.4, (rail[1] + w) / 2 - 0.6), (rail[2] + p.z) / 2);
    a.setXYZ(2, p.x, this.bobber.position.y, p.z);
    a.needsUpdate = true;

    // UI
    this.ui.style.display = 'block';
    this.bar.style.display = 'none';
    this.ringCv.style.display = this.mode === 'reel' ? 'block' : 'none';
    this.msg.className = this.mode === 'bite' ? 'blink' : '';
    this.msg.textContent = this.mode === 'wait' ? 'Line in the water... (C pulls it in)' : this.mode === 'bite' ? (this.fish.dark ? 'SOMETHING PULLS BACK! Press C / Space!' : 'BITE! Press C / Space!')
      : this.say ?? RING_KINDS[this.kind || 'calm'].tip;
    if (this.mode === 'reel') { if (this.game) drawFight(this.game, this.fight, this.rg, this.brassFrame()); else this.drawRing(); }
  }

  /** once: the still parts of the ring, and where each pixel lies on the dial */
  ringParts() {
    if (this.ringArt) return this.ringArt;
    const S = 128, C = 63.5, g = this.rg;
    const cv = document.createElement('canvas'); cv.width = cv.height = S; const c = cv.getContext('2d', { willReadFrequently: true }); paint(c, RING, 12, 12);
    const px = c.getImageData(0, 0, S, S), n = S * S, R = new Float32Array(n), A = new Float32Array(n), curl = [], track = [], brass = [];
    for (let i = 0; i < n; i++) {
      const x = i % S - C, y = Math.floor(i / S) - C, r = R[i] = Math.hypot(x, y), a = A[i] = Math.atan2(y, x), [pr, pg, pb] = px.data.subarray(i * 4, i * 4 + 3);
      const pink = pr > pg * 1.35 && pb > pg * 1.12 && pr > 34, inside = r < 30.4 && r > 9 && pr > 34;   // the curls, and the pink on the brass
      if (pink || inside) curl.push([i, 1 + Math.floor(((a + 6.5) * 2.6) % 4)]);
      else if (r > 34 && r < 44 && pr < 34) track.push(i);
      else if (r > 31 && r < 34.4 && pr > 90) brass.push(i);
    }
    // under each curl pixel: the brass beside it, or the dark of the dial
    const odd = new Set(curl.map((q) => q[0])), under = curl.map(([i, at]) => {
      let j = -1; if (R[i] > 44.5 || R[i] < 9) for (const o of [1, -1, S, -S, 2, -2, 2 * S, -2 * S, S + 1, -S - 1, 3, -3, 3 * S, -3 * S]) if (!odd.has(i + o) && px.data[(i + o) * 4 + 3] && px.data[(i + o) * 4] > 70) { j = i + o; break; }
      return j < 0 ? 0x120c1c : px.data[j * 4] << 16 | px.data[j * 4 + 1] << 8 | px.data[j * 4 + 2];
    });
    return (this.ringArt = { under, px, R, A, curl, track, brass, out: g.createImageData(S, S) });
  }

  /** the ring's brass alone, the dial cut out of it, for the other seas' instruments (fishgames.js). Its curls gather as on the ring */
  brassFrame() {
    const dark = this.wrong, step = dark ? 4 : eerieNow(), key = `${step}${dark ? 'd' : ''}`;
    if (this.brass && this.brass.key === key) return this.brass.cv;
    const { px, R, curl, under } = this.ringParts(), d = new Uint8ClampedArray(px.data);
    const put = (i, h, v = 1) => { i *= 4; d[i] += ((h >> 16) - d[i]) * v; d[i + 1] += ((h >> 8 & 255) - d[i + 1]) * v; d[i + 2] += ((h & 255) - d[i + 2]) * v; };
    curl.forEach(([i, at], n) => { if (at > step) put(i, under[n]); else if (dark) put(i, 0xff30c8, 0.7); });
    for (let i = 0; i < R.length; i++) if (R[i] < 43.5) d[i * 4 + 3] = 0;
    const cv = document.createElement('canvas'); cv.width = cv.height = 128; cv.getContext('2d').putImageData(new ImageData(d, 128, 128), 0, 0);
    this.brass = { key, cv };
    return cv;
  }

  /** the bite ring (the owner's art, 2026-12-23): the brass and the curls from iconart.js, the marks, the meter and the needle drawn live, pixel by pixel */
  drawRing() {
    const S = 128, C = 63.5, g = this.rg, dark = this.wrong, K = this.kind || 'calm';
    this.ringParts();
    const { under, px, R, A, curl, track, brass, out } = this.ringArt, d = out.data; d.set(px.data);
    const put = (i, h, v = 1) => { i *= 4; d[i] += ((h >> 16) - d[i]) * v; d[i + 1] += ((h >> 8 & 255) - d[i + 1]) * v; d[i + 2] += ((h & 255) - d[i + 2]) * v; d[i + 3] = 255; };
    if (K !== 'calm') { const h = parseInt(RING_KINDS[K].ring.slice(1), 16); for (const i of track) put(i, h, 0.75); }   // the water this fish is in
    const step = dark ? 4 : eerieNow();   // the curls come with the dread, a quarter of the dial at a time; all at once when something else is on the line
    curl.forEach(([i, at], n) => { if (at > step) put(i, under[n]); else if (dark) put(i, 0xff30c8, 0.7); });
    const marks = [];
    for (const z of this.zones) {
      const m = z.a0 + z.len / 2;
      let vis = 1;
      if (K === 'night') vis = Math.max(1 - smoothstep(0.35, 1.0, Math.abs(angDiff(this.a, m)) - z.len / 2), this.pulse > 0 ? 1 : 0);   // only near the needle, or in the pulse
      if (K === 'reef' && z.jump < 0.3 && Math.floor(z.jump * 20) % 2) vis = 0.25;   // flickers before it darts
      if (vis >= 0.05) marks.push([m, z.len / 2, vis, dark ? 0xff30c8 : 0x4a9a40, K === 'deep' ? 0 : z.len * 0.18, 0xf0c030]);
    }
    for (const z of this.snags || []) marks.push([z.a0 + z.len / 2, z.len / 2, 1, 0xc83a20, 0, 0]);
    const strain = K === 'deep' ? Math.min(1, this.strain / 0.7) : 0, nx = Math.cos(this.a), ny = Math.sin(this.a), hand = this.flash > 0 ? parseInt(this.flashCol.slice(1), 16) : 0;
    for (let i = 0; i < R.length; i++) {
      const r = R[i], a = A[i]; if (r > 45) continue;
      if (r > 34.6 && r < 43.6) for (const [m, half, vis, col, core, gold] of marks) { const o = Math.abs(angDiff(a, m)); if (o < half) put(i, o < core ? gold : col, vis); }
      if (r > 26.4 && r < 30.6) {   // the meter: how much of the line is in
        const f = ((a + Math.PI / 2 + TAU) % TAU) / TAU;
        if (f < this.meter) {
          const x = i % S, y = Math.floor(i / S), glint = f > this.meter - 0.16 && (x + y) % 2 === 0 && r > 27.5 && r < 29.6;
          put(i, dark ? (r > 29.8 ? 0x8a1a78 : 0xff30c8) : f > this.meter - 0.012 ? 0xe8f0ff : r > 29.8 ? 0x3c78c8 : f < 0.12 ? 0x5ec45a : glint ? 0xe8f0ff : 0x5cc0dc);
        }
      }
      const x = i % S - C, y = Math.floor(i / S) - C, along = x * nx + y * ny, off = x * ny - y * nx;
      if (Math.abs(off) < 1.5 && (along > 7.4 && along < 43.5 || along < -7.4 && along > -13.5)) put(i, along > 14.5 ? hand || (off > 0.2 ? 0xffffff : 0xfff0d0) : off > 0.2 ? 0xc08428 : 0x8a5420);
    }
    if (strain > 0) for (const i of brass) put(i, 0xff6a4a, strain);   // the line strains
    g.putImageData(out, 0, 0);
    for (let i = 0; i < 3; i++) { g.fillStyle = '#2a1608'; g.fillRect(4 + i * 9, 4, 7, 7); g.fillStyle = i < this.miss ? '#ff6a4a' : '#4a3a6a'; g.fillRect(5 + i * 9, 5, 5, 5); }
  }

  reel(dt) {
    if (this.game) {
      const end = stepFight(this.game, this.fight, dt); this.say = this.fight.say;
      if (end) this.finish(end === 'won', end);
      return;
    }
    this.flash = Math.max(0, this.flash - dt);
    const K = this.kind || 'calm';
    if (this.wrong && this.stall <= 0 && Math.random() < dt * 0.25) this.stall = 0.6;   // the needle stops, and looks back
    const surge = this.surge = K === 'swell' ? 0.45 + 1.1 * (0.5 + 0.5 * Math.sin((this.t || 0) * 1.9)) : 1;   // the swell: the needle surges and slows
    if (this.stall > 0) this.stall -= dt; else this.a += this.dir * this.speed * surge * dt;
    if (K === 'night') { this.pulse -= dt; if (this.pulse < -1.4) this.pulse = 0.28; }
    if (K === 'reef') for (const z of this.zones) { z.jump -= dt; if (z.jump <= 0) { const i = this.zones.indexOf(z); this.zones.splice(i, 1); z.a0 = this.freeSpot(z.len); z.jump = rnd(1.0, 1.6); this.zones.splice(i, 0, z); } }
    if (K === 'deep') {   // hold on the mark to pull it in; hold off the mark and the line strains
      const on = this.zones.some((z) => Math.abs(angDiff(this.a, z.a0 + z.len / 2)) < z.len / 2);
      if (this.hold && on) { this.meter = Math.min(1, this.meter + (0.2 - this.diff * 0.06) * dt); this.flash = 0.05; this.flashCol = '#5ec45a'; this.strain = Math.max(0, this.strain - dt); if (this.meter >= 1) { this.finish(true); return; } }
      else if (this.hold) { this.strain += dt; if (this.strain > 0.7) { this.strain = 0; this.miss++; this.hold = false; this.say = this.miss >= 3 ? '' : `The line screams. Let go off the mark! ${3 - this.miss} left.`; if (this.cb.onStrike) this.cb.onStrike('miss'); if (this.miss >= 3) { this.finish(false, 'strain'); return; } } }
      else this.strain = Math.max(0, this.strain - dt * 2);
      if (this.a > TAU * 4 || this.a < -TAU * 4) this.a %= TAU;
    }
    if (this.wrong) for (const z of this.zones) z.a0 += z.drift * dt;
    this.meter = Math.max(0, this.meter - this.drain * dt);
    if (this.meter <= 0) this.finish(false, 'slow');
  }
}
