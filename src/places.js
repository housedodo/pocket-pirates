// The hand-made places at play time (the look is in landmarks.js): what keeps you out until the ship is fitted for it,
// the fog bank you can see from far off, what you find when you go ashore, and the labels on far shapes that a spyglass
// can read. main.js calls tick() each frame, visit() on E, and reads fog for the scene fog.
import { rt } from './core/runtime.js';
import { FogBank, FogWall } from './fogbank.js';
import * as THREE from 'three';
import { LANDMARKS, LM, BARRIERS } from './landmarks.js';
const _lv = new THREE.Vector3();   // made once: these run every frame (task R6)
import { clamp, smoothstep } from './util.js';
import { tableOpen } from './clues.js';

// what is said to you ashore (only what a person says or a paper holds is here: the rest is seen, or is Mara's, maralines.js; owner, 2026-12-24).
// once: the first visit; again: later visits (null = nothing more to take); every: days between repeat gifts
const VISITS = {
  crag: {
    once: { note: 'The Grey Tooth: a tin box, a list of ships; KESTREL crossed out. Inside the box a drawing: a white rock exactly in front of the Tooth.', chart: ['ribs', 'bell'] },
    again: '',
  },
  bell: {
    clue: 'CL-BELL-a',
    once: { note: 'The Drowned Bell: a street under the water. The bell has no clapper.', chart: ['keeper'] },
    again: '', againDark: true,
  },
  grove: {
    once: { note: 'Hollowgreen: a spring, a clearing, a stone table. Good timber for the hull.', heal: true, fruit: 3 },
    again: '', every: 1, heal: true, fruit: 2,
  },
  keeper: {
    once: { note: "Wick's Rock: Wick keeps the light. From the gallery you can see half the sea.", chart: ['crag', 'bell', 'grove', 'ribs', 'lagoon', 'broken'], around: true },
    again: '',
  },
  ribs: {
    clue: 'CL-RIBS-a',
    once: { note: 'The Ribs: a graveyard of ships behind the breakers.', gold: [40, 70], ammo: 4 },
    again: '', every: 3, gold: [25, 50], ammo: 2,
  },
  lagoon: {
    clue: 'CL-LAG-a',
    once: { note: 'Glass Lagoon: water like glass, coral, and a chest on the bottom.', gold: [150, 150] },
    again: '',
  },
  broken: {
    clue: 'CL-HALF-a',
    once: { note: 'The Halved Isle: half a house on a clean cliff. Half a strongbox.', gold: [60, 60] },
    again: '',
  },

  // ---- the places of the exploration story (docs/WORLD_REDESIGN.md 5.6). Bright reading first; nothing is explained.
  // need(ctx): what the sea must be doing for the clue to be there (ctx: night, calm, tide, mara)
  customs: {
    clue: 'CL-C1-a',
    once: { text: '"Always blank. It has always been blank."', note: 'Customs Pier: the ledger has the Merry Gull on it, and a blank line for the master.', chart: ['archive'] },
    again: '',
  },
  teo: {
    clue: 'CL-F1-a', when: 'night', need: (c) => c.night && c.still,
    once: { text: '"She answers. We have never met. Forty years. It is manners."', note: 'Teo and Ilse: two players on two islands, forty years, never met.' },
    again: '"Never sat at her table. Never will. We play instead."',
    second: '"Who began it? The violin did, long before me. I only answer."',   // L-38 C: each says the other began (a draft)
  },
  ilse: {
    clue: 'CL-F1-a', when: 'night', need: (c) => c.night && c.still,
    once: { text: '"He starts it. I finish it. If one of us goes quiet, the other waits."', note: 'Ilse finishes what Teo starts.' },
    again: '',
    second: '"Who began it? The guitar did. I only answer it."',   // L-38 C
  },
  cup: {
    clue: 'CL-F3-a', when: 'high', need: () => true,   /* no tides: always across (owner, 2026-11-26) */
    once: { note: 'A table for two. One cup says Merry Gull. The other had a name; the first letter was a K.' },
    again: '',
  },
  hammock: {
    clue: 'CL-F2-a',
    once: { text: '"What is today?"', note: 'The Hammock Isle: everyone sleeps by day. One of them murmurs numbers.' },
    again: '',
  },
  namewall: {
    clue: 'CL-R1-a',
    once: { note: 'The Name Wall: every ship that went down. The paint at the top is wet.' },
    again: '',
  },
  archive: {
    clue: 'CL-C2-a',
    once: { text: '"Every bad day of the sea, as far back as we have it. We never worked out why we keep it."', note: "The Governor's Fort: every bad day of the sea, with a small number beside it." },
    again: '',
    second: '"The black pages are in order. The small numbers beside them are not ours. I have checked every hand in the building. None of them is above nine. I tried to add one. I wrote a ten beside a bad day in the spring before last. In the morning it was a one, and the ink was dry. Do not try to add one."',   // lore connection A (2026-11-19): every ledger is a copy; a draft
  },
  press: {
    clue: 'CL-L1-a',
    once: { text: '"From the deep. We do not go down for it. It comes up."', note: 'The Oil Press: lamps that burn blue. Oil that comes up by itself.', oil: true },
    again: '',
  },
  wreck: {
    clue: 'CL-R2-a', when: 'low', need: (c) => c.tide < -0.3,
    once: { text: '"Day 31. A 1 at the hut. Nothing happened. I was relieved and ashamed."', note: 'The Marigold: a die with no seven. The log is in a captain\'s hand.' },
    again: '',
  },
  ledger: {
    clue: 'CL-L2-a',
    once: { text: '"Come up, if you want to see your own."', note: 'The Keepers\' Ledger: a date, in a hand that is not ours.' },
    again: '',
  },
  tower: {
    clue: 'CL-L3-a', when: 'night', need: (c) => c.night && c.calm,
    once: { note: 'The Dark Tower: a window at the bottom of the stair, looking up through the water.' },
    again: '',
  },
  street: {
    clue: 'CL-D1-a', when: 'low', need: (c) => c.tide < -0.5 && c.mara,
    once: { note: 'The Sunken Street: a blue door. Mara did not say why.' },
    again: '',
  },
  table: {
    once: { note: 'The Table by the Water.' },
    again: '',
  },
};

export class Places {
  constructor(scene) {
    this.scene = scene;
    this.fog = 0;            // 0..1 how deep in a fog bank the ship is (main.js thickens the scene fog)
    this.toastT = {};
    // the fog bank: a ragged wall of fog standing round the Halved Isle (fogbank.js; owner, 2026-11-26: look a)
    this.bank = new FogBank(scene);   // the low mist round the ship inside it (fogbank.js); the rest is the scene's haze closing in
    this.wall = LM.broken ? new FogWall(scene, LM.broken.x, LM.broken.z, BARRIERS.broken.R) : null;   // the bank on the horizon, seen from outside (fogbank.js FogWall)
    // labels for far shapes
    this.labels = new Map();
    this.layer = document.createElement('div'); this.layer.id = 'farlabels';
    document.body.appendChild(this.layer);
  }

  /** is this upgrade enough to get past the barrier round landmark lm */
  open(lm, upgrades) { const B = BARRIERS[lm]; return !B || (upgrades[B.up] || 0) >= B.lv || (lm === 'broken' && !!(rt.haven && rt.haven.lifted)); }   // the fog harbour come back: the bank is gone (systems/foghaven.js)

  /** each frame: keep the ship out of places it is not fitted for, thicken the fog in the bank. Returns a message to show, or null. */
  tick(dt, ship, upgrades, fogColor, freeze, pass) {   // pass(lm, ship): another way through a fog bank (systems/leadlight.js, trial)
    let msg = null;
    this.fog = 0; this.lost = null;
    for (const [lm, B] of Object.entries(BARRIERS)) {
      const l = LM[lm], dx = ship.pos.x - l.x, dz = ship.pos.z - l.z, d = Math.hypot(dx, dz);
      const by = !this.open(lm, upgrades) && d < B.R + 70 && !!pass && pass(lm, ship);   // another way in (systems/passes.js): the leading light, high water, the lull
      // (owner, 2026-11-26: "the fog slowly dissipates when entering with a lantern, so the Halved Isle is actually visible"): with the
      // lens lantern lit it is a wall at the edge and thins as you go in, until the isle stands in a clear pocket; the bank's own walls
      // go thin round you. With the lamp out it stays thick.
      const lit = this.open(lm, upgrades) && !rt.lampOut, clear = lit ? smoothstep(B.R * 0.3, B.R * 0.85, d) : 1;
      const hk = lm === 'broken' && rt.haven ? rt.haven.fogDensity : 1;   // the fog harbour's people back: the bank thins with them (systems/foghaven.js)
      // it comes on slowly over a long way (owner: "the player feels like he is slowly getting surrounded"), nothing to see from afar
      if (B.kind === 'fog') { const f = hk * smoothstep(B.R + 220, B.R * 0.6, d) * (lm === 'broken' ? (lit ? 0.9 : 1) : lit ? 0.45 * clear : this.open(lm, upgrades) ? 0.7 : by ? 0.7 : 1);   /* the Halved Isle's bank stays thick with the lantern too (owner, 2026-11-27: "it should seem there is no way out"); the lamp keeps only your deck clear */ this.fog = Math.max(this.fog, f); if (lm === 'broken') { this.bankFog = f; this.bankClear = lit ? 14 : 6; } }
      if (d > B.R + 4 || freeze || by) continue;
      const k = `${lm}`;
      if (this.open(lm, upgrades)) {
        if (!this.toastT[k + 'ok'] && d < B.R) { this.toastT[k + 'ok'] = 1; }
        continue;
      }
      // not fitted for it: the reef stops you dead, the breakers throw you back, the fog turns you round
      if (d < B.R && B.kind === 'fog') {   // lost in the fog: main.js takes the helm and the ship drifts out the way it came
        this.lost = { x: dx / Math.max(d, 0.01), z: dz / Math.max(d, 0.01) };
        if ((this.toastT[k] || 0) <= 0) { this.toastT[k] = 25; msg = { mara: B.no }; }
        continue;
      }
      if (d < B.R) {
        const push = B.R - d;
        ship.pos.x += dx / Math.max(d, 0.01) * push; ship.pos.z += dz / Math.max(d, 0.01) * push;
        ship.speed *= B.kind === 'fog' ? 1 - Math.min(0.9, dt * 1.6) : 0.4;
        if (B.kind === 'fog') ship.heading += dt * 0.6;   // the bow swings round in the fog
        if ((this.toastT[k] || 0) <= 0) { this.toastT[k] = 20; msg = { mara: B.no }; }
      }
    }
    for (const k of Object.keys(this.toastT)) if (!k.endsWith('ok')) this.toastT[k] -= dt;
    if (this.extraFog > 0) { this.bankFog = Math.max(this.bankFog || 0, this.extraFog); this.fog = Math.max(this.fog, this.extraFog); this.bankClear = Math.max(this.bankClear || 6, 14); }   // Haven Hesk's fog where there is none (systems/sights.js)
    // the mist round the ship takes the scene's fog colour, so it is grey at dusk and dark at night
    { const col = this._bc || (this._bc = new THREE.Color()); col.copy(fogColor); this.bank.update(dt, ship, col, Math.min(1, (this.bankFog || 0) * 1.8), this.bankClear || 6); if (this.wall) this.wall.update(dt, ship, col, rt.haven ? (rt.haven.glass ? 0 : Math.max(0.15, rt.haven.fogDensity)) : 1); }
    return msg;
  }

  /** go ashore on a landmark. Returns what happened, for main.js to apply */
  visit(lm, state, ctx = {}) {
    const v = VISITS[lm]; if (!v) return null;
    if (lm === 'table' && !tableOpen(state)) return { nothing: true, unmet: 'bare' };   // the table stands once you have thrown at the hut (or understood three questions)
    if (v.need && !v.need(ctx)) { if (v.when) (state.story.notyet = state.story.notyet || {})[lm] = v.when; return { nothing: true, unmet: v.when || 'low' }; }   // K6: the chart keeps a pencil sign of what the sea must be doing               // the sea must be doing the right thing for the clue to be there
    const seen = (state.story.lm = state.story.lm || {});
    const first = seen[lm] === undefined;
    if (first) { seen[lm] = state.dayN; return { ...v.once, first: true, clue: v.clue }; }
    if (v.second && !(state.story.lm2 = state.story.lm2 || {})[lm]) { state.story.lm2[lm] = 1; return { text: v.second, nothing: true, second: true, clue: v.clue }; }   // a second visit hears one more thing, once
    if (v.every && state.dayN - seen[lm] >= v.every) { seen[lm] = state.dayN; return { text: v.again, heal: v.heal, fruit: v.fruit, gold: v.gold, ammo: v.ammo, clue: v.clue }; }
    return { text: v.again, dark: !!v.againDark, nothing: true, clue: v.clue };
  }

  /** labels over far landmarks: '?' by eye, what it looks like through a spyglass, its name once you have been */
  labelsTick(camera, ship, spy, discovered, W, H, show, ctx = {}) {   // ctx: { fogFar, table } (docs/ART_SPEC.md R14, 8.2)
    const range = 170 + 110 * spy, v = _lv;
    for (const l of LANDMARKS) {
      if (l.lm === 'table' && !ctx.table) { const e = this.labels.get(l.lm); if (e) e.style.display = 'none'; continue; }   // the table has no label until it stands (tableOpen, as going ashore: G-26)
      let el = this.labels.get(l.lm);
      const d = Math.hypot(l.x - ship.pos.x, l.z - ship.pos.z);
      const known = discovered[l.key];
      const on = show && d > 70 && d < range;
      if (!on) { if (el) el.style.display = 'none'; continue; }
      v.set(l.x, l.H + 6, l.z).project(camera);
      if (v.z > 1 || Math.abs(v.x) > 1.05 || Math.abs(v.y) > 1.05) { if (el) el.style.display = 'none'; continue; }
      if (!el) { el = document.createElement('div'); el.className = 'farlabel'; this.layer.appendChild(el); this.labels.set(l.lm, el); }
      el.textContent = known ? known.name : spy > 0 ? l.sight : '?';
      el.style.display = 'block';
      el.style.left = `${((v.x + 1) / 2) * W}px`; el.style.top = `${((1 - v.y) / 2) * H}px`;
      el.style.opacity = String(clamp((range - d) / 60, 0, 1) * 0.85 * (ctx.fogFar ? 1 - smoothstep(ctx.fogFar * 0.6, ctx.fogFar * 0.85, d) : 1));   // labels fade with the fog
    }
  }
}

/** each clue seen ashore at a hand-made place, with where that place stands (for clueLint's region check, clues.js, G-30) */
export const CLUE_PLACES = () => Object.entries(VISITS).filter(([lm, v]) => v.clue && LM[lm]).map(([lm, v]) => ({ lm, clue: v.clue, name: LM[lm].name, x: LM[lm].x, z: LM[lm].z }));
