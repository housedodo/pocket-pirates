// The harbours laid by hand (owner, 2026-12-25): each takes over one rolled harbour of the world of seed 1337 and keeps its name and its
// part in the game (broken places, trade, customs). world.js asks here; the islands themselves are in millcay.js, crownhill.js,
// lanterntown.js and oldcity.js. Their villagestyles.js entries are the style ids below, and no seed ever rolls them.
import { shapeMillCay, millMound, millPlaces } from './millcay.js';
import { shapeCrownHill, crownPlaces } from './crownhill.js';
import { shapeLanternTown, lanternPlaces } from './lanterntown.js';
import { shapeOldCity, oldCityPlaces } from './oldcity.js';

export const HANDLAID = {
  '10,8': { style: 'millcay', shape: shapeMillCay, places: millPlaces },   // Haven Calell (Free Cays)
  '1,-10': { style: 'crownhill', shape: shapeCrownHill, places: crownPlaces },   // Port Monay (Crown)
  '-5,-2': { style: 'lanterntown', shape: shapeLanternTown, places: lanternPlaces },   // Port Monia (Lantern)
  '9,17': { style: 'oldcity', shape: shapeOldCity, places: oldCityPlaces },   // Isle of Velo (Drowned)
};
export { millMound };
export { cragShore, cragHeight } from './oldcity.js';
/** describeCell calls this last: the island's own size, outline and ground */
export function shapeHandLaid(d, key) {
  Object.assign(d, { style: HANDLAID[key].style, sh: null, handLaid: key, darkStyle: 'abandoned', hue: 0, satK: 0, lumK: 0, form: null });
  HANDLAID[key].shape(d);
}
/** harbour growth and decline layers that would set buildings down on top of a hand-laid town */
export const HAND_SKIP = ['pl_build', 'pl_newhouse', 'pl_shut', 'pl_ruin', 'pl_marketFull', 'pl_marketBare', 'bg_char', 'bg_smoke', 'bg_wisp', 'bg_rebuild', 'bg_done', 'bg_works'];
