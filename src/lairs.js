// Where the four great ones live (systems/leviathans.js), and the open water kept round them (owner, 2026-12-26: "out in the open sea
// far from islands"). One in each bright region. world.js leaves out every small wild island that would stand within OPEN_R of a lair,
// so there is no land on the horizon out there; harbours and hand-made places were never that close (node scripts/lair_checks.mjs).
export const LAIRS = {
  angler: { x: 700, z: -1500 },     // Crown, north of Grander Bay
  kraken: { x: -160, z: 1820 },     // Reef, south of The Sai
  shark: { x: 920, z: 1340 },       // Free Cays, south of Haven Calell
  crab: { x: -1680, z: 260 },       // Lantern, west of Port Galia
};
export const OPEN_R = 480;
// The two places drawn unlike the rest stand alone (owner, 2026-12-29: "I want both to be lonely"): no land within LONELY_R of
// either, so nothing is on the horizon. Each spot is also that far from every harbour and hand-made place, which are never removed.
export const LONELY = { arch: { x: -2752, z: 275 }, picture: { x: 2175, z: -1049 } };
export const LONELY_R = 700;
export const inOpenSea = (x, z) => Object.values(LAIRS).some((l) => Math.hypot(x - l.x, z - l.z) < OPEN_R)
  || Object.values(LONELY).some((l) => Math.hypot(x - l.x, z - l.z) < LONELY_R);
