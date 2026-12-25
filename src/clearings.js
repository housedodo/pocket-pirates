// The eight clearings (owner, 2026-12-25: "clear the eight areas"): 38 rolled islands taken out of the world of seed 1337 so that the
// outer sea has open water between its archipelagos. Only plain rolled isles: no harbour, treasure isle, hand-made or named place, and
// none that holds a cave, a camp or a wreck. The cells still roll as before (world.js, islesize.js), so no other island moves or
// changes size, and the cleared cells hold no flotsam either (seafeatures.js). One line per clearing, with its middle.
const AREAS = [
  '-3,12 -1,10 -1,11 0,13 0,14 1,12 1,13',        // -150, 1350
  '12,-10 13,-11 13,-7 14,-8 15,-7 16,-8',        // 1550, -950
  '5,15 6,16 7,15 7,16 8,12',                     // 800, 1600
  '9,11 10,12 10,13 11,10 13,12',                 // 1200, 1200
  '-10,9 -10,11 -9,12 -8,11',                     // -1150, 1150
  '-7,13 -6,15 -6,17 -5,14',                      // -800, 1650
  '2,-15 3,-13 3,-11 5,-11',                      // 300, -1400
  '-18,6 -16,7 -15,8',                            // -1700, 600
];
// Eleven harbours of the outer sea (owner, 2026-12-25: "Remove them"): seven of the Drowned, four of the far Free Cays. None had a story, a seat or a hand
// in it. Where they lay is open water too; the harbours that are left: harbourlooks.js.
export const CLEARED_HARBOURS = new Set('19,4 -10,-17 -19,5 -20,-11 10,-20 -16,-17 13,-3 13,-6 14,4 13,7 -5,-21'.split(' '));
export const CLEARED = new Set([...AREAS.flatMap((a) => a.split(' ')), ...CLEARED_HARBOURS]);
const CLEAR_SEED = 1337;
const kept = new Set();
/** an older save can have its own yard, or the Colour's spring, on one of them: that island stays for that save (main.js, before the World) */
export const keepIsles = (ids) => { for (const id of ids) if (id) kept.add(id); };
export const isKept = (id) => kept.has(id);
export const isCleared = (id, seed) => seed === CLEAR_SEED && CLEARED.has(id) && !kept.has(id);
