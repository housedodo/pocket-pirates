// The harbours laid by hand (owner, 2026-12-25): each takes over one rolled harbour of the world of seed 1337 and keeps its name and its
// part in the game (broken places, trade, customs). world.js asks here; the islands themselves are in their own
// files (millcay.js and on). Their villagestyles.js entries are the style ids below, and no seed ever rolls them.
import { shapeMillCay, millMound, millPlaces } from './millcay.js';
import { shapeCrownHill, crownPlaces } from './crownhill.js';
import { shapeLanternTown, lanternPlaces } from './lanterntown.js';
import { shapeOldCity, oldCityPlaces } from './oldcity.js';
import { shapeRockCay, rockPlaces } from './rockcay.js';
import { shapeThreeCays, threeCaysPlaces } from './threecays.js';
import { shapeBellIsle, bellPlaces } from './bellisle.js';
import { shapeTentCay, tentPlaces } from './tentcay.js';
import { shapeSaltPans, saltPlaces } from './saltpans.js';
import { shapeShipCove, shipPlaces } from './shipcove.js';
import { shapeBasaltRing, basaltPlaces } from './basaltring.js';
import { shapeOhair, ohairPlaces } from './ohair.js';
import { shapeGranderBay, granderPlaces } from './granderbay.js';
import { shapeStickerbrush, stickerbrushPlaces } from './stickerbrush.js';
import { shapeMonchTop, monchPlaces } from './monchtop.js';

export const HANDLAID = {
  '10,8': { style: 'millcay', shape: shapeMillCay, places: millPlaces },   // Haven Calell (Free Cays)
  '1,-10': { style: 'crownhill', shape: shapeCrownHill, places: crownPlaces },   // Port Monay (Crown)
  '-5,-2': { style: 'lanterntown', shape: shapeLanternTown, places: lanternPlaces },   // Port Monia (Lantern)
  '9,17': { style: 'oldcity', shape: shapeOldCity, places: oldCityPlaces },   // Isle of Velo (Drowned)
  '13,-6': { style: 'rockcay', shape: shapeRockCay, places: rockPlaces },   // Isle of Tamia (Free Cays)
  '-3,5': { style: 'threecays', shape: shapeThreeCays, places: threeCaysPlaces },   // Port Velay (Reef)
  '16,-1': { style: 'bellisle', shape: shapeBellIsle, places: bellPlaces },   // Little Belll (Free Cays)
  '-7,12': { style: 'tentcay', shape: shapeTentCay, places: tentPlaces },   // The Sai (Reef)
  '13,-3': { style: 'saltpans', shape: shapeSaltPans, places: saltPlaces },   // Isle of Sli (Free Cays)
  '13,7': { style: 'shipcove', shape: shapeShipCove, places: shipPlaces },   // Shipwreck Cove (Free Cays)
  '0,-15': { style: 'basaltring', shape: shapeBasaltRing, places: basaltPlaces },   // Little Fen (Crown)
  '-11,5': { style: 'ohair', shape: shapeOhair, places: ohairPlaces },   // Ohair Archipelago (Reef)
  '8,-8': { style: 'granderbay', shape: shapeGranderBay, places: granderPlaces },   // Grander Bay (Crown)
  '3,4': { style: 'stickerbrush', shape: shapeStickerbrush, places: stickerbrushPlaces },   // Stickerbrush Haven (Free Cays)
  '-8,-12': { style: 'monchtop', shape: shapeMonchTop, places: monchPlaces },   // Mönch Top (Crown)
};
export { millMound };
export { landShore, landHeight } from './handland.js';
/** describeCell calls this last: the island's own size, outline and ground */
export function shapeHandLaid(d, key) {
  Object.assign(d, { style: HANDLAID[key].style, sh: null, handLaid: key, darkStyle: 'abandoned', hue: 0, satK: 0, lumK: 0, form: null });
  HANDLAID[key].shape(d);
}
/** harbour growth and decline layers that would set buildings down on top of a hand-laid town */
export const HAND_SKIP = ['pl_build', 'pl_newhouse', 'pl_shut', 'pl_ruin', 'pl_marketFull', 'pl_marketBare', 'bg_char', 'bg_smoke', 'bg_wisp', 'bg_rebuild', 'bg_done', 'bg_works'];
