import { warp } from './layout.js';
// Where the four great ones live (systems/leviathans.js), and the open water kept round them (owner, 2026-12-26: "out in the open sea
// far from islands"). One in each bright region. world.js leaves out every small wild island that would stand within OPEN_R of a lair,
// so there is no land on the horizon out there; harbours and hand-made places were never that close (node scripts/lair_checks.mjs).
const SPOTS = {
  angler: { x: -1680, z: 260 },     // Lantern, west of Port Galia (swapped with the crab, owner 2026-12-27: "a light in the lantern guild water makes more sense")
  kraken: { x: -160, z: 1820 },     // Reef, south of The Sai
  shark: { x: 920, z: 1340 },       // Free Cays, south of Haven Calell
  crab: { x: 700, z: -1500 },       // Crown, out from Little Fen
};
export const OPEN_R = 480;
/** is (x, z), on the OLD map, in the water kept round a lair? (world.js leaves small isles out of it) */
export const inOpenSea = (x, z) => Object.values(SPOTS).some((l) => Math.hypot(x - l.x, z - l.z) < OPEN_R);
/** where they are now (layout.js) */
// the western one is drawn a little south of its spot: carried over, an isle came within sight of it (the kept water stays as it was)
const DRAWN = { angler: { x: -1680, z: 360 } };
export const LAIRS = Object.fromEntries(Object.entries(SPOTS).map(([k, p]) => { const q = DRAWN[k] || p; return [k, warp(q.x, q.z)]; }));
