import { hash2, mulberry32, clamp } from './util.js';
import { dreadAtDistance, strataDread } from './palette.js';
import { waterAtPos, isleSea } from './layout.js';
import { makeSectorName } from './lore.js';

// The sea is split into 550-unit sectors. Each has a name and belongs to a faction;
// ships spawned in a sector sail under that faction's colours.
export const SECTOR = 550;

export const FACTIONS = {
  crown:   { id: 'crown',   name: 'Crown Traders',    color: '#4a7fd8', tint: [0.72, 0.84, 1.0], mood: 0.0,  weights: { fisher: 0.2, merchant: 0.4, schooner: 0.1, galleon: 0.2, canoe: 0.1 } },
  free:    { id: 'free',    name: 'Free Cays',        color: '#4eb86a', tint: [0.75, 1.0, 0.8],  mood: 0.06, weights: { fisher: 0.35, merchant: 0.15, schooner: 0.15, galleon: 0.05, canoe: 0.3 } },
  reef:    { id: 'reef',    name: 'Reef Brotherhood', color: '#d8484a', tint: [1.0, 0.7, 0.66],  mood: -0.12, weights: { fisher: 0.1, merchant: 0.1, schooner: 0.55, galleon: 0.15, canoe: 0.1 } },
  lantern: { id: 'lantern', name: 'Lantern Guild',    color: '#e8b838', tint: [1.0, 0.92, 0.65], mood: 0.04, weights: { fisher: 0.25, merchant: 0.35, schooner: 0.1, galleon: 0.2, canoe: 0.1 } },
  drowned: { id: 'drowned', name: 'The Drowned',      color: '#a050d0', tint: [0.8, 0.7, 1.0],   mood: 0.0,  weights: { fisher: 0.3, merchant: 0.2, schooner: 0.2, galleon: 0.2, canoe: 0.1 } },
  // the neutral water between the seas (layout.js): nobody's colours, no tint, no rule of its own
  open:    { id: 'open',    name: 'Open water',       color: '#c9d0d8', tint: [1.0, 1.0, 1.0],   mood: 0.0,  weights: { fisher: 0.35, merchant: 0.3, schooner: 0.15, galleon: 0.1, canoe: 0.1 } },
};
const ORDER = ['crown', 'free', 'reef', 'lantern'];
// The regions are real wedges round Tama (docs/WORLD_REDESIGN.md 5.4), angle = atan2(z, x) in degrees (north is -90):
// Crown north, Free Cays east, Reef south-west, Lantern west. Between two wedges the water is mixed: a seeded pick of the two nearest.
export const WEDGES = [
  { id: 'crown',   a: -80, half: 20 },
  { id: 'free',    a: 12,  half: 33 },
  { id: 'reef',    a: 120, half: 20 },
  { id: 'lantern', a: 188, half: 28 },
];
const angDiff = (a, b) => { let d = (a - b) % 360; if (d > 180) d -= 360; if (d < -180) d += 360; return Math.abs(d); };
export function wedgeFaction(cx, cz, rng) {
  const ang = Math.atan2(cz, cx) * 180 / Math.PI;
  const ranked = WEDGES.map((w) => ({ id: w.id, d: angDiff(ang, w.a) - w.half })).sort((p, q) => p.d - q.d);
  if (ranked[0].d <= 0) return ranked[0].id;                                                  // inside a wedge
  return rng() < 0.5 ? ranked[0].id : ranked[1].id;                                           // mixed water between two
}

export const sectorCoord = (x, z) => [Math.floor((x + SECTOR / 2) / SECTOR), Math.floor((z + SECTOR / 2) / SECTOR)];
export const sectorCenter = (sx, sz) => [sx * SECTOR, sz * SECTOR];

const cache = new Map();
/** each time the captain comes home from the deep sea, the deep sectors are named again (", again"): the sea does not keep its names */
let epoch = 0;
export function bumpSectors(n) { if (n === epoch) return; epoch = n; cache.clear(); }
export function sectorInfo(sx, sz, seed) {
  const key = `${sx},${sz},${seed}`;
  if (cache.has(key)) return cache.get(key);
  const rng = mulberry32(hash2(sx, sz, seed + 4242));
  const [cx, cz] = sectorCenter(sx, sz);
  const dread = dreadAtDistance(Math.hypot(cx, cz));
  const home = sx === 0 && sz === 0;
  if (!home && dread <= 0.72) wedgeFaction(cx, cz, rng);   // (rolled as before: the name is drawn from the same rng)
  const w = waterAtPos(cx, cz), faction = w === 'home' ? FACTIONS.crown : FACTIONS[w];
  const info = { sx, sz, id: `${sx},${sz}`, name: home ? 'Tama Sound' : makeSectorName(rng, dread) + (epoch > 0 && dread >= 0.45 ? ', again' : ''), faction, dread, cx, cz };
  cache.set(key, info);
  return info;
}
const spot = new Map();
/** the sector at (x, z); whose water it is comes from the exact spot (layout.js), not from the square */
export function sectorAt(x, z, seed) {
  const [sx, sz] = sectorCoord(x, z), info = sectorInfo(sx, sz, seed), w = waterAtPos(x, z);
  const f = w === 'home' ? FACTIONS.crown : FACTIONS[w];   // home water flies the Crown's colours, as before
  if (f === info.faction) return info;
  const k = `${info.id},${seed},${w},${epoch}`;
  if (!spot.has(k)) spot.set(k, { ...info, faction: f });
  return spot.get(k);
}
/** whose a square of the OLD map was (the rolls that placed the villages still read it) */
export function oldFaction(x, z, seed) {
  const [sx, sz] = sectorCoord(x, z), [cx, cz] = sectorCenter(sx, sz);
  if (sx === 0 && sz === 0) return 'crown';
  return strataDread(Math.hypot(cx, cz)) > 0.72 ? 'drowned' : wedgeFaction(cx, cz, mulberry32(hash2(sx, sz, seed + 4242)));
}

/** The faction whose look a village at (x, z) wears: its own sea's (the seas lie apart, so nothing needs blending). */
export function lookFactionAt(x, z) { const w = isleSea(x, z); return w === 'home' ? 'crown' : w; }
