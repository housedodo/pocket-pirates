// Layout C (owner, 2026-12-27: "I want to go with C and the seas in between are neutral"): the islands are rolled where they always
// were (the "old" map) and then carried outward and apart, so that the four seas lie as separate archipelagos with plain open water
// between them. Home keeps its place. One smooth map from old to new; island ids do not change.
//   radius  up to HOME_OLD nothing moves; from HOME_OLD + RAMP on, everything lies GAP further out
//   angle   each sea's arc is drawn narrower round its own middle, which leaves the channels between them
// The dread, the chapter walls and every "how far out" rule are read on the OLD radius (storyR), so the story's pacing holds.
export const HOME_OLD = 360, RAMP = 100, GAP = 500;
export const HOME_SEA_R = 430;                 // Tama's water (new radius)
export const SEA_END_OLD = 1850;               // past this (old radius) the water is the Drowned's
const FADE = [1900, 2600];                     // old radius over which the angles go back to what they were, out in the Drowned
const DEG = Math.PI / 180;
// isles the owner gave to another sea (2026-12-27): where each lies instead, on the old map. Their ids stay, so saves and errands hold.
export const MOVED = { '8,-8': { x: -957, z: 832 }, '6,-5': { x: -751, z: 215 } };   // Grander Bay to the Reef, Gloomhaven to the Lantern Guild
// id, the arc it takes of the old map, the arc it is drawn in now (degrees, atan2(z, x); north is -90)
export const SEAS = [
  { id: 'free',    old: [-32, 83],  now: [-15, 65] },
  { id: 'reef',    old: [83, 158],  now: [93, 148] },
  { id: 'lantern', old: [158, 220], now: [176, 215] },
  { id: 'crown',   old: [220, 328], now: [243, 317] },
];
const START = SEAS[0].old[0];
const wrap = (a) => ((a - START) % 360 + 360) % 360 + START;   // into [START, START + 360)
const smooth = (a, b, v) => { const t = Math.max(0, Math.min(1, (v - a) / (b - a))); return t * t * (3 - 2 * t); };
const weight = (r) => smooth(HOME_OLD, HOME_OLD + RAMP, r) * (1 - smooth(FADE[0], FADE[1], r));

/** new radius of an old radius */
export const farR = (r) => r + GAP * smooth(HOME_OLD, HOME_OLD + RAMP, r);
/** the old radius of a new one: what "how far out" means to the story */
export function storyR(rn) {
  if (rn <= HOME_OLD) return rn;
  if (rn >= HOME_OLD + RAMP + GAP) return rn - GAP;
  let lo = HOME_OLD, hi = HOME_OLD + RAMP;
  for (let i = 0; i < 30; i++) { const m = (lo + hi) / 2; if (farR(m) < rn) lo = m; else hi = m; }
  return (lo + hi) / 2;
}
/** the sea an angle of the old map belongs to */
export const oldSea = (x, z) => { const a = wrap(Math.atan2(z, x) / DEG); return SEAS.find((s) => a < s.old[1]) || SEAS[0]; };

/** old map -> new */
export function warp(x, z) {
  const r = Math.hypot(x, z);
  if (r <= HOME_OLD) return { x, z };
  const a = wrap(Math.atan2(z, x) / DEG), s = SEAS.find((q) => a < q.old[1]) || SEAS[0];
  const to = s.now[0] + (a - s.old[0]) / (s.old[1] - s.old[0]) * (s.now[1] - s.now[0]);
  const an = (a + (to - a) * weight(r)) * DEG, rn = farR(r);
  return { x: Math.cos(an) * rn, z: Math.sin(an) * rn };
}
/** new -> old. In a channel (no old point lies there) the nearest sea's edge is given. */
export function unwarp(x, z) {
  const rn = Math.hypot(x, z);
  if (rn <= HOME_OLD) return { x, z };
  const r = storyR(rn), w = weight(r), an = wrap(Math.atan2(z, x) / DEG);
  let best = an, miss = Infinity;
  for (const s of SEAS) {
    const at = (a) => a + (s.now[0] + (a - s.old[0]) / (s.old[1] - s.old[0]) * (s.now[1] - s.now[0]) - a) * w;
    const lo = at(s.old[0]), hi = at(s.old[1]);
    for (const t of [an - 360, an, an + 360]) {
      const c = Math.max(lo, Math.min(hi, t)), m = Math.abs(t - c);
      if (m < miss) { miss = m; best = s.old[0] + (c - lo) / (hi - lo || 1) * (s.old[1] - s.old[0]); }
    }
  }
  return { x: Math.cos(best * DEG) * r, z: Math.sin(best * DEG) * r };
}

/** where something with a place (an island, a point) lay on the old map */
export const oldPos = (p) => (p.ox !== undefined ? { x: p.ox, z: p.oz } : unwarp(p.x, p.z));
/** how far apart two things are for the story's rules: errands, partners, what is heard of. The channels do not count */
export const oldDist = (a, b) => { const p = oldPos(a), q = oldPos(b); return Math.hypot(p.x - q.x, p.z - q.z); };
/** a place written on the old map, set where it is drawn now; ox, oz keep the written spot */
export const placed = (p) => Object.assign(p, { ox: p.x, oz: p.z }, warp(p.x, p.z));

// two places that keep their own sea: the Sunken Street is the Drowned's although it stands a little inside the Drowned's ring,
const OUTPOSTS = [{ ...warp(1450, 1030), r: 150, id: 'drowned' }, { ...warp(-1225, 337), r: 130, id: 'reef' }];   // and the Shimmering Depths are the Reef's

// ---- whose water a spot is (new map): 'home' | one of the four | 'drowned' | 'open' (the neutral channels between)
const INNER = farR(HOME_OLD + RAMP) - 110;   // where the four seas begin (new radius): a channel of about 400 lies round home
const EDGE_DEG = 4;                           // a sea's water reaches this far past its outermost isles
export function waterAtPos(x, z) {
  const rn = Math.hypot(x, z);
  if (rn < HOME_SEA_R) return 'home';
  for (const o of OUTPOSTS) if (Math.hypot(x - o.x, z - o.z) < o.r) return o.id;
  if (storyR(rn) > SEA_END_OLD) return 'drowned';
  if (rn < INNER) return 'open';
  const a = Math.atan2(z, x) / DEG;
  for (const s of SEAS) for (const t of [a - 360, a, a + 360]) if (t >= s.now[0] - EDGE_DEG && t <= s.now[1] + EDGE_DEG) return s.id;
  return 'open';
}
/** whose an island is (new map position): never 'open', an isle in a channel belongs to the sea it was carried from */
export function isleSea(x, z) {
  const o = unwarp(x, z);
  if (Math.abs(o.x) < 275 && Math.abs(o.z) < 275) return 'home';   // Tama's own square of the old map, as ever
  if (Math.hypot(o.x, o.z) > SEA_END_OLD) return 'drowned';
  const w = waterAtPos(x, z);
  return w === 'open' || w === 'home' ? oldSea(o.x, o.z).id : w;
}
