// Fishing grounds (owner, 2026-12-25: "fishes to be at specific spots or areas so when you for example want 2 of the same species, you fish
// at the same place or close to it if nothing bites, which should also be an option"). The sea is laid out in uneven patches about GROUND
// across. Each has two species of its own, a usual one and a now-and-then one, always the same two for the same water: they are drawn from
// the seed, the patch and the kind of water, never from the clock. A cast can come up empty: more often at the wrong hour for the fish, and
// more often right where you have just caught some. Those spots rest; a ship's length or two away, on the same ground, is fresh water.
// Nothing in the game marks a ground. The Ship's book says where each fish was last caught (logbook.js).
import { hash2 } from './util.js';

export const GROUND = 125;           // units across, about
export const USUAL = 0.78;           // the share of bites that are the usual fish of the ground
export const BITE = 0.85;            // the chance that anything bites, on rested water at the right hour
export const OFF_HOUR = 0.6;         // times this when the fish of the ground feed at another hour
export const TIRED = 0.6, TIRED_R = 16, REST_DAYS = 0.5;   // times this for each fish caught within TIRED_R in the last half day
export const SMALL = ['wreck', 'lagoon', 'mangrove', 'pit'], SMALL_K = 14, OWN_K = 3;   // small waters are grounds in themselves: the fish that belong there come first; so, less, do those of one region
const RARE = 0.7;                    // the rarity weights are flattened a little: a rare fish has few grounds, not none

const h01 = (a, b, s) => (hash2(a, b, s) >>> 0) / 4294967296;
const idHash = (id) => { let h = 7; for (let i = 0; i < id.length; i++) h = (h * 31 + id.charCodeAt(i)) | 0; return h; };

/** which patch of sea (x, z) lies in: the nearest of the points strewn one to a square */
export function groundAt(x, z, seed) {
  const cx = Math.floor(x / GROUND), cz = Math.floor(z / GROUND); let best = null, bd = Infinity;
  for (let j = -1; j <= 1; j++) for (let i = -1; i <= 1; i++) {
    const a = cx + i, b = cz + j, px = (a + 0.15 + 0.7 * h01(a, b, seed + 2611)) * GROUND, pz = (b + 0.15 + 0.7 * h01(a, b, seed + 2612)) * GROUND, d = (px - x) ** 2 + (pz - z) ** 2;
    if (d < bd) { bd = d; best = [a, b]; }
  }
  return best;
}
/** the species of a ground, usual first. list: [{ f, w }], what can live in this water and how gladly. A weighted draw in which every species
 *  keeps its own number, so a species more or less in the list (night, the dread) leaves the others in their order */
export function residents(x, z, seed, list) {
  const [a, b] = groundAt(x, z, seed), n = hash2(a, b, seed + 2613);
  return list.filter((q) => q.w > 0).map(({ f, w }) => ({ f, s: Math.log(Math.max(1e-9, h01(n, idHash(f.id), 2614))) / Math.pow(w, RARE) })).sort((p, q) => q.s - p.s).slice(0, 2).map((q) => q.f);
}

// where fish were caught lately; not saved, a new day at sea starts rested
const caught = [];
export const noteCatch = (x, z, day) => { caught.push([x, z, day]); if (caught.length > 40) caught.shift(); };
export const tiredAt = (x, z, day) => Math.pow(TIRED, caught.filter((c) => Math.abs(day - c[2]) < REST_DAYS && Math.hypot(c[0] - x, c[1] - z) < TIRED_R).length);
