// Where the sea's animals are, from the calendar and the seed (2026-12-04, world life: "animals leave first as dread rises; whale and
// dolphin routes follow the calendar, gulls trail fishing boats, birds roost on wrecks at night"). Pure reads: no state of its own, no
// Math.random, so a pod is somewhere definite at any time of any day and the same on every run of a seed.
//   dolphin pods  a cell of 160 units holds one (60 in a hundred); it runs a loop of 70 units once a day and rests on two weekdays
//                 (per pod); the loop's start is the pod's own, so two pods are never in step.
//   whale pods    a cell of 420 holds one (70 in a hundred); it goes once round a loop of 260 units in a lunar month (moon.js MONTH),
//                 so where it is follows the moon: the same place at every new moon.
//   fade          animals leave first: from dread 0.25 each animal has its own stay-until mark and goes when the dread passes it;
//                 all are gone by 0.6 (before the dread starts to change anything else: gulls turn to crows at 0.3 to 0.55, the
//                 dolphins' circle comes at 0.3, the ghosts at 0.6).
// What the callers do with it: fauna.js asks for a pod near the ship before a dolphin jumps or a whale surfaces; gulls take a boat or
// a wreck as the middle of their circle (`boatAnchors`, `roostAnchors`); sealife.js lets the bird on the log go by the same fade.
import { hash2, smoothstep } from '../util.js';
import { MONTH } from './moon.js';

export const FADE_FROM = 0.25, FADE_TO = 0.6;
/** 1 while the world is as it was, 0 once the animals have gone */
export const animalFade = (dread) => 1 - smoothstep(FADE_FROM, FADE_TO, dread || 0);
/** an animal with its own stable mark u (0..1) stays while the fade is above it */
export const stays = (u, dread) => u < animalFade(dread);
/** a stable 0..1 mark for a thing, from numbers */
export const markOf = (a, b = 0, seed = 0) => hash2(a, b, seed + 5521) / 4294967296;

const TAU = Math.PI * 2;
const KIND = {
  dolphin: { cell: 160, chance: 0.6, loop: 70, period: 1, rest: 2 },
  whale: { cell: 420, chance: 0.7, loop: 260, period: MONTH, rest: 0 },
};
/** the day as a number with its fraction, from the game clock (state.dayN + state.time) */
export const dayNow = (state) => (state.dayN || 0) + (state.time || 0);

/** the pods of one kind within `range` of (x, z) at game day `day`: [{ id, x, z, hx, hz, mark }]; hx, hz the heading */
export function podsNear(kind, x, z, range, day, seed, dread = 0, out = []) {
  out.length = 0;
  const K = KIND[kind]; if (!K) return out;
  const n = Math.ceil((range + K.loop) / K.cell), c0x = Math.round(x / K.cell), c0z = Math.round(z / K.cell), wd = Math.floor(day) % 7;
  for (let cz = c0z - n; cz <= c0z + n; cz++) for (let cx = c0x - n; cx <= c0x + n; cx++) {
    const h = hash2(cx, cz, seed + (kind === 'whale' ? 6131 : 4177));
    if ((h & 1023) / 1024 >= K.chance) continue;
    const mark = ((h >>> 10) & 1023) / 1024;
    if (!stays(mark, dread)) continue;   // this one has left (the fade)
    if (K.rest) { const r1 = (h >>> 20) % 7, r2 = (r1 + 3 + ((h >>> 3) & 1)) % 7; if (wd === r1 || wd === r2) continue; }   // a rest day: the pod is somewhere else
    const hx = cx * K.cell + (((h >>> 4) & 255) / 255 - 0.5) * K.cell * 0.5, hz = cz * K.cell + (((h >>> 12) & 255) / 255 - 0.5) * K.cell * 0.5;
    const a = TAU * (day / K.period + ((h >>> 16) & 255) / 255), px = hx + Math.cos(a) * K.loop, pz = hz + Math.sin(a) * K.loop;
    if (Math.hypot(px - x, pz - z) > range) continue;
    out.push({ id: `${kind}:${cx},${cz}`, x: px, z: pz, hx: -Math.sin(a), hz: Math.cos(a), mark });   // the heading along the loop
  }
  return out;
}

const _tmp = [];
/** the pod nearest the ship, or null */
export function nearestPod(kind, ship, range, day, seed, dread) {
  const l = podsNear(kind, ship.pos.x, ship.pos.z, range, day, seed, dread, _tmp);
  let best = null, bd = 1e9;
  for (const p of l) { const d = Math.hypot(p.x - ship.pos.x, p.z - ship.pos.z); if (d < bd) { bd = d; best = p; } }
  return best ? { ...best, dist: bd } : null;
}

/** a fishing boat that is out on the water (traffic.js rboats) within `range` of the ship, as a circling centre for gulls: the
 *  centre follows the boat. null when none is out. `pick` (0..1) chooses among several. */
export function boatAnchor(traffic, ship, range, pick) {
  if (!traffic || !traffic.rboats) return null;
  const out = [];
  for (const [id, b] of traffic.rboats) {
    if (!(b.k > 0.35) || !b.root) continue;
    const p = b.root.position;
    if (Math.hypot(p.x - ship.pos.x, p.z - ship.pos.z) < range) out.push([id, b]);
  }
  if (!out.length) return null;
  const [id, b] = out[Math.floor(pick * out.length) % out.length], p = b.root.position;
  return { id: 'boat:' + id, pseudo: true, boat: true, r: 6, get x() { return p.x; }, get z() { return p.z; }, dead: () => !traffic.rboats.has(id) || !(b.k > 0.2) };
}

/** a wreck (the named ones, systems/wrecks.js) within `range` of the ship as a roost for the night: birds circle it and settle on it */
export function roostAnchor(world, fixedWrecks, ship, range, pick) {
  let list; try { list = fixedWrecks(world); } catch (e) { return null; }
  const near = list.filter((w) => Math.hypot(w.x - ship.pos.x, w.z - ship.pos.z) < range);
  if (!near.length) return null;
  const w = near[Math.floor(pick * near.length) % near.length];
  return { id: 'roost:' + w.id, pseudo: true, roost: true, x: w.x, z: w.z, r: 4 };
}
