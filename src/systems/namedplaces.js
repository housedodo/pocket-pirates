// What the six named places DO (owner, 2026-12-01; docs/proposals/world/SIX_ISLANDS.md; the islands themselves are src/namedisles.js).
// Each hook is small and uses an existing system; nothing here is a number the player reads (RULES 16).
//   Saltwrack Point     cheaper stores and sail patches (0.8): `localMul`, read where the harbour prices them (ui/harbour.js); two solid stilt huts on the water (namedSolids)
//   Caravan Reef        standing does not move its prices (`rep.flat`, jobs.js discount) and the pier always has a rumour (`namedPier`)
//   Gloomhaven Isle     every price follows the moon, +-15% (`namedFeel`, harbours.js feelOf)
//   The Shimmering Depths  once per voyage (until the next harbour), lying still inside the ring with the bell aboard, a relic comes up:
//                       a look for the ship or a remnant of the ring, never a region's gear clue (RULES 32a). Not at dusk or in the dark.
//   The Corpse Light    exploration only: dread runs a little higher near it (`namedDread`, main.js felt); the dripping is only drawn
//   Dagon's Rest        a Drowned harbour as ever (no coin: trade.js tradeOn); the water cannot be filled here (`noWater`)
// State: state.story.named = { dived, seen: {} } (RULES 31: absent in an old save, made on first use).
import { state } from '../core/state.js';
import { rt, G } from '../core/runtime.js';
import { toast, aside } from '../ui/dom.js';
import { smoothstep } from '../util.js';
import { litAt } from './moon.js';
import { aboard } from './gearplay.js';
import { chestAdd, findLook } from '../chest.js';
import { placeRumour } from './perrin.js';
import { tradeRumour } from './trade.js';
import { bentPierHead } from '../bentpalm.js';
import { NAMED, NAMED_SEED, ringStone, guardianSpots, saltSolids } from '../namedisles.js';

const OFF = () => state.seed !== NAMED_SEED;   // only in the world they take over (namedisles.js)
const S = () => { const n = state.story.named || (state.story.named = {}); if (!n.seen) n.seen = {}; return n; };
const pick = (a) => a[Math.floor(Math.random() * a.length)];
const dist = (id) => Math.hypot(G.ship.pos.x - NAMED[id].x, G.ship.pos.z - NAMED[id].z);

// ---- Saltwrack: what its quay charges for food, water and sailcloth
export const localMul = (d, what) => (!OFF() && d && d.named === 'saltwrack' && (what === 'stores' || what === 'kit') ? 0.8 : 1);

// ---- Gloomhaven: the moon sets the day's prices, buying and selling alike (0.85 at the new moon, 1.15 at the full)
export const moonMul = () => 0.85 + 0.3 * litAt();
export function namedFeel(d, FL) {
  if (OFF() || !d || d.named !== 'gloomhaven' || FL.back) return FL;
  const m = moonMul(); return { ...FL, buy: FL.buy * m, sell: FL.sell * m };
}

// ---- Dagon's Rest: the casks stay as they are
export const noWater = (d) => !OFF() && !!d && d.named === 'dagon';

const heardAt = (t) => { if (rt.quay) rt.quay.heard.push({ text: t, speaker: null }); };   // (systems/quaytalk.js: it waits at the desk)
/** on docking (interact.js): a new voyage for the bell, Caravan Reef's flat prices, one aside from the quay */
export function namedDock(d, rep) {
  if (OFF() || !d) return;
  S().dived = false;   // the voyage ends at any harbour: the bell may go down again at the Depths
  if (!d.named) return;
  if (d.named === 'caravan') rep.flat = true;   // jobs.js discount: standing counts for nothing here
  const N = NAMED[d.named], L = N.lines && N.lines.dock;
  if (L) heardAt(pick(L));
  if (d.named === 'dagon') heardAt(N.lines.water);
}
/** the pier at Caravan Reef always has a rumour (interact.js, when nobody else has spoken) */
export function namedPier(d) {
  if (OFF() || !d || d.named !== 'caravan') return null;
  return placeRumour(state, d, state.time * 24, true) || tradeRumour(d) || { speaker: 'docker', text: pick(NAMED.caravan.lines.pier) };
}

// ---- the Shimmering Depths
const IN_R = 26, REMNANTS = ['ringstone', 'ringchain', 'ringbowl'];
/** E inside the ring: the bell goes down (an `act: 'depths'` gear target, interact.js) */
export function depthsInteract() {
  if (OFF() || dist('depths') > IN_R) return null;
  return { kind: 'gear', key: 'gear:depths', act: 'depths', prompt: aboard('bell') ? '[E] Lower the bell' : '[E] Look down into the water' };
}
/** the Bent Palm Cay's pier: lie beside its head and go ashore (a short walk, one line; what the door is, is not said) */
export function bentInteract() {
  if (OFF()) return null;
  const h = bentPierHead();
  return Math.hypot(G.ship.pos.x - h.x, G.ship.pos.z - h.z) < 15 ? { kind: 'gear', key: 'gear:bentpier', act: 'bentpier', prompt: '[E] Tie up at the pier' } : null;
}
export function bentAshore() {
  if (rt.dig) return;
  rt.dig = { key: 'bentpier', t: 0, label: 'Going ashore...', need: 2.6, done: () => { toast(NAMED.bentpalm.lines.ashore, false, 7000); } };
}
export function namedDive() {
  const N = NAMED.depths.lines, hr = state.time * 24;
  if (!aboard('bell')) { toast(N.nobell, false, 4000); return; }
  if (hr >= 17 || hr < 6) { toast(N.dusk, false, 4500); return; }   // the crew will not go down near dusk or in the dark
  if (S().dived) { toast('The bell has been down once this voyage. The crew will not lower it twice.', false, 4500); return; }
  if (rt.dig) return;
  rt.dig = { key: 'depths', t: 0, label: N.down, need: 5, done: () => {
    S().dived = true;
    if (findLook(0.5, 'the Shimmering Depths')) return;
    const next = REMNANTS.find((id) => !(state.story.chest || []).some((x) => x.id === id));
    if (next) chestAdd(next, 'the Shimmering Depths'); else toast('Silt, and a cold line. Nothing else comes up.', false, 4500);
  } };
}

// ---- the Corpse Light: dread runs a little higher near it (main.js felt), and nothing says why
export function namedDread(x, z) {
  if (OFF()) return 0;
  const c = NAMED.corpse, dd = Math.hypot(x - c.x, z - c.z);
  return dd > 190 ? 0 : 0.06 * (1 - smoothstep(60, 190, dd));
}

/** what the ship bumps into: the Depths' stones, Saltwrack's huts and Dagon's two guardians (main.js, with the other solids) */
export function namedSolids(out, px, pz) {
  if (OFF()) return;
  const D = NAMED.depths;
  if (Math.hypot(px - D.x, pz - D.z) < D.ringR + 24) for (let k = 0; k < D.stones; k++) { const q = ringStone(k); out.push({ x: D.x + q.x, z: D.z + q.z, r: 2.4 }); }
  const sw = NAMED.saltwrack;   // Saltwrack's two stilt huts, the walk between them and the rowing boat (namedisles.js saltSolids)
  if (Math.hypot(px - sw.x, pz - sw.z) < 90 && G.world) { const [cx, cz] = sw.key.split(',').map(Number), d = G.world.desc(cx, cz); if (d) for (const o of saltSolids(d)) out.push(o); }
  const g = NAMED.dagon;
  if (Math.hypot(px - g.x, pz - g.z) < 70 && G.world) { const [cx, cz] = g.key.split(',').map(Number), d = G.world.desc(cx, cz); if (d) for (const s of guardianSpots(d)) out.push(s); }
}

/** once a frame: a line the first time you come near the Depths or the Corpse Light (flavour: on the quota, so it waits for a gap) */
export function namedTick() {
  if (OFF() || !G.ship) return;
  const sn = S().seen;
  for (const id of ['depths', 'corpse', 'canopy', 'mere', 'bentpalm']) if (!sn[id] && dist(id) < 85 && NAMED[id].lines.near && aside(NAMED[id].lines.near[0], true, 6500)) sn[id] = 1;
}
