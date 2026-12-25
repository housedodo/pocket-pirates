// Harbours that change while you are away (owner, 2026-12-04, world-life batch, idea 1). Each harbour has a slow life of its own:
// it prospers or thins, a festival comes and goes, scaffolding goes up on a house, a warehouse burns and is rebuilt. None of it is
// simulated: harbourCondition(desc, dayN) is a PURE function of the harbour's seed and the day, so it is worked out when you sight or
// reach the harbour (world.js layers, systems/harbours.js plentyLevel, trade.js price) and is the same every time you look.
// What the chart says of a harbour stays what you last knew (systems/news.js: never updated by itself); the real harbour has moved on.
//
//   mood      -1 | 0 | 1   slow (20-day seasons, eased between them, leaning with the region's own mood): nudges plentyLevel by one at most
//                          and never across the lines that matter: a lift never reaches 2 (nobody turns you away sooner), a dip never
//                          reaches -2 (the yard stays open), and a harbour with a patron's step in hand never dips.
//   works     bool         scaffolding up on a house (a 16-day season, about one harbour in three)
//   fest      bool         bunting and lanterns round the landing, three days in a nine-day season, about one in four
//   burn      null | 'smoke' (3 days) | 'ruin' (11) | 'rebuild' (8) | 'done' (a fresh warehouse; stays until the next fire); one harbour in six
//             per 26-day season. A burnt warehouse is scenery only: nothing at the harbour depends on it.
// Gentle places: Tama, Velto, the named isles and Haven Hesk (its own rebuild, systems/foghaven.js) have no mood and no fire; Haven
// has nothing at all. Deep water (dread 0.55+) keeps its own backwards growth: no mood there.
import { state } from '../core/state.js';
import { hash2 } from '../util.js';
import { goalReached } from '../objectives.js';
import { GOODS, pressure } from './trade.js';

const DEMO = () => typeof window !== 'undefined' && window.__BUILD === 'demo';
export const MOOD_EP = 20, WORKS_EP = 16, FEST_EP = 9, FEST_LEN = 3, BURN_EP = 26;
export const BURN_SMOKE = 3, BURN_RUIN = 14, BURN_REBUILD = 22;   // ages (days since the fire) at which each phase ends
export const MOOD_AT = 0.42, PRICE_LEAN = 0.05;                   // |score| above this is a lift or a dip; a water's goods lean at most this much
const TAMA = '0,-1', VELTO = '-2,-1';
const idHash = (id) => { let h = 7; for (const c of String(id)) h = (h * 31 + c.charCodeAt(0)) | 0; return h; };
const unit = (a, b, c) => hash2(a, b, c) / 4294967296;   // 0..1
const sgn = (a, b, c) => unit(a, b, c) * 2 - 1;          // -1..1
const ease = (t) => (1 - Math.cos(t * Math.PI)) / 2;
const NONE = Object.freeze({ mood: 0, works: false, fest: false, burn: null, key: null });

/** a smooth -1..1 wander over days, one value per `ep` days, eased between them */
function wander(a, b, ep, dayN) {
  const e = Math.floor(dayN / ep), t = (dayN - e * ep) / ep;
  const v0 = sgn(a, b, e), v1 = sgn(a, b, e + 1);
  return v0 + (v1 - v0) * ease(t);
}
const regionKey = (region) => idHash(region || 'x') + 5003;
/** a water's own mood, -1..1 (the whole region thrives or thins together, a little) */
export const regionMood = (region, dayN) => wander(regionKey(region), 17, MOOD_EP * 2, dayN);
/** how far this water's goods lean today (trade.js price): a fraction, within +-PRICE_LEAN, eased so it never jumps; per good */
export function priceLean(region, good, dayN) {
  if (DEMO() || region === 'home') return 0;   // Tama's water stays gentle
  const g = idHash(good);
  return PRICE_LEAN * (0.6 * regionMood(region, dayN) + 0.4 * wander(regionKey(region) ^ g, 29, MOOD_EP, dayN));
}

const gentleMood = (d) => d.id === TAMA || d.id === VELTO || !!d.named || !!d.fogHaven || d.region === 'drowned';
const isHavenDesc = (d) => !!d.fogHaven || d.id === '-12,-3';

/** the most recent fire at or before dayN: { age } or null; looks back a few seasons so a fresh warehouse can stand for a long while */
function burnAt(d, dayN) {
  const h = idHash(d.id) ^ (d.seed | 0);
  for (let e = Math.floor(dayN / BURN_EP), k = 0; e >= 0 && k < 8; e--, k++) {
    if (unit(h, e, 4411) >= 0.16) continue;
    const start = e * BURN_EP + Math.floor(unit(h, e, 4412) * 6), age = dayN - start;
    if (age >= 0) return age;
  }
  return null;
}
const phaseOf = (age) => (age == null ? null : age < BURN_SMOKE ? 'smoke' : age < BURN_RUIN ? 'ruin' : age < BURN_REBUILD ? 'rebuild' : 'done');

const memo = new Map();
/** how harbour d is, as it is on day dayN (whole days; pure of d.id, d.seed, d.region, dayN) */
export function harbourCondition(d, dayN) {
  if (!d || d.type !== 'harbour' || isHavenDesc(d)) return NONE;
  dayN = Math.floor(dayN);
  const m = memo.get(d.id); if (m && m.day === dayN && m.seed === d.seed) return m.c;
  const h = idHash(d.id) ^ (d.seed | 0), gentle = gentleMood(d);
  let mood = 0;
  if (!gentle) { const s = 0.65 * wander(h, 3, MOOD_EP, dayN) + 0.5 * regionMood(d.region, dayN); mood = s > MOOD_AT ? 1 : s < -MOOD_AT ? -1 : 0; }
  const we = Math.floor(dayN / WORKS_EP), works = unit(h, we, 6101) < 0.33;
  const fe = Math.floor(dayN / FEST_EP), fo = Math.floor(unit(h, fe, 6203) * (FEST_EP - FEST_LEN)), fest = unit(h, fe, 6202) < 0.26 && dayN - fe * FEST_EP >= fo && dayN - fe * FEST_EP < fo + FEST_LEN;
  const burn = gentle ? null : phaseOf(burnAt(d, dayN));
  const c = Object.freeze({ mood, works, fest, burn, key: burn === 'smoke' ? 'smoke' : burn === 'ruin' ? 'ruin' : burn === 'rebuild' || works ? 'works' : fest ? 'fest' : null });
  memo.set(d.id, { day: dayN, seed: d.seed, c });
  return c;
}
/** today's (state.dayN) */
export const conditionNow = (d) => (DEMO() ? NONE : harbourCondition(d, state.dayN || 0));

// ---- plenty (systems/harbours.js plentyLevel, one line): the nudge, bounded as the header says
const patronActive = (d) => { const p = state.story.patrons && state.story.patrons[d.id]; return !!(p && p.step >= 1 && p.step < 3); };
const GLUT = -0.25;   // trade.js pressure at which a market counts as glutted
export function nudgePlenty(d, lv) {
  if (DEMO() || (d.dread || 0) >= 0.55 || !goalReached(state, 'harbour')) return lv;
  const mood = harbourCondition(d, state.dayN || 0).mood;
  // a glut: a good that has sold cheap in this water for days (a merchant unloading, crates sold) is a market doing badly (owner, 2026-12-04)
  if (!patronActive(d) && Object.keys(GOODS).some((g) => !GOODS[g].luxury && !GOODS[g].found && pressure(d.region, g) <= GLUT)) return Math.max(lv - 1, Math.min(lv, -1));
  if (mood > 0) return Math.min(lv + 1, Math.max(lv, 1));
  if (mood < 0 && !patronActive(d)) return Math.max(lv - 1, Math.min(lv, -1));
  return lv;
}

// ---- what the chart can say (systems/news.js): the key is what is seen from the sea; it is stored with what you knew
export const BG_WORDS = { smoke: 'smoke over the roofs', ruin: 'a burnt warehouse', works: 'scaffolding up', fest: 'bunting out' };
export const bgKey = (d) => (DEMO() ? null : harbourCondition(d, state.dayN || 0).key);

/** what you last saw of harbour d (state.story.htime[id] = { day, key, mood }): written when it is seen or docked at (news.js learn) */
export function sighted(d) {
  if (DEMO() || !d || d.type !== 'harbour') return;
  const T = state.story.htime || (state.story.htime = {}), c = harbourCondition(d, state.dayN || 0), t = T[d.id];
  if (t && t.day === Math.floor(state.dayN || 0)) return;
  T[d.id] = { day: Math.floor(state.dayN || 0), key: c.key, mood: c.mood, prev: t ? { day: t.day, key: t.key, mood: t.mood } : null };
}
/** days since you last saw harbour d, and whether it looks different now (for others to read); null if never seen */
export function sinceSeen(d) {
  const t = state.story.htime && state.story.htime[d.id]; if (!t) return null;
  const c = harbourCondition(d, state.dayN || 0);
  return { days: Math.floor(state.dayN || 0) - t.day, changed: t.key !== c.key || t.mood !== c.mood };
}

// ---- layers (world.js LAYER_RULES, one spread): all read the day lazily, memoised per harbour
export const BG_RULES = {
  bg_works: (i, ph, d) => { const c = conditionNow(d); return c.works && c.burn !== 'rebuild'; },
  bg_char: (i, ph, d) => { const b = conditionNow(d).burn; return b === 'smoke' || b === 'ruin'; },
  bg_smoke: (i, ph, d) => conditionNow(d).burn === 'smoke',
  bg_wisp: (i, ph, d) => conditionNow(d).burn === 'ruin',
  bg_rebuild: (i, ph, d) => conditionNow(d).burn === 'rebuild',
  bg_done: (i, ph, d) => conditionNow(d).burn === 'done',
  bg_fest: (i, ph, d) => conditionNow(d).fest && i.event !== 'feast',
};

/** builds the layers (world.js harbourState, one line): L(key) gives a Builder; H = { TILE, bigSmoke, flagLine, kit, familyHouse, ground(x, z) } */
/** draw (x, z) in toward the island's middle until the ground under all of a lot (3.4 round it) reaches its floor, yy */
export function onGround(ground, yy, x, z) {
  const flat = (cx, cz) => [0, 1, 2, 3, 4, 5, 6, 7].every((i) => ground(cx + Math.cos(i * Math.PI / 4) * 3.4, cz + Math.sin(i * Math.PI / 4) * 3.4) >= yy - 0.5);
  let k = 1; while (k > 0.2 && !flat(x * k, z * k)) k -= 0.04;
  return [x * k, z * k];
}
export function buildTimeLooks(d, L, g, H) {
  if (DEMO() || isHavenDesc(d)) return;
  const { yy, R, dockTh, dockAt } = g, face = -dockTh - Math.PI / 2, { TILE } = H;
  // a lot to the side of the pier, drawn in toward the middle until the whole of it stands on the flat ground (onGround)
  const lot = (r, side) => onGround(H.ground, yy, ...dockAt(r, side));
  // the warehouse lot (a plain long shed): charred, rebuilt, or finished
  const [wx, wz] = lot(R * 0.4, 14.5);
  const shell = (b, charred) => {
    const wall = charred ? '#2e2a28' : '#b09a78';
    b.box(0, 0, 0, 5.2, 2.6, 3.6, wall, TILE.wall);
    if (charred) { b.box(-2.5, 2.6, 0, 0.3, 1.1, 3.6, '#201c1a', TILE.bark); b.box(1.2, 2.6, 1.7, 2.4, 0.7, 0.3, '#201c1a', TILE.bark); }   // a broken top edge
  };
  { const b = L('bg_char'); b.push(wx, yy, wz, face); shell(b, true);
    for (const bx of [-1.6, 0.2, 1.8]) { b.push(bx, 2.6, 0, 0, 1, 1, 1, 0.5 + bx * 0.1, 0.1); b.box(0, 0, 0, 0.18, 2.4, 0.18, '#1a1614', TILE.bark); b.pop(); }   // burnt rafters, standing up out of the walls
    b.pop(); }
  { const b = L('bg_smoke'); H.bigSmoke(b, wx, yy + 3.2, wz, 11, true); }
  { const b = L('bg_wisp'); H.bigSmoke(b, wx, yy + 3, wz, 4, true); }
  { const b = L('bg_rebuild'); b.push(wx, yy, wz, face); shell(b, true);
    for (const [sx, sz] of [[-3, -2.1], [3, -2.1], [-3, 2.1], [3, 2.1]]) b.box(sx, 0, sz, 0.14, 4.4, 0.14, '#8a6a42', TILE.bark);
    b.box(0, 1.8, 2.15, 6.2, 0.1, 0.5, '#8a6a42', TILE.planks); b.box(0, 3.4, 2.15, 6.2, 0.1, 0.5, '#8a6a42', TILE.planks);
    for (const bx of [-2, 0, 2]) b.box(bx, 2.6, 0, 0.2, 0.2, 3.6, '#c8a868', TILE.planks);   // new beams across, pale
    b.pop(); }
  { const b = L('bg_done'); b.push(wx, yy, wz, face); shell(b, false); b.gable(0, 2.6, 0, 5.6, 1.5, 4.0, '#9a6a4a', TILE.roof, '#b09a78'); b.box(0, 0, 1.81, 1.4, 1.8, 0.06, '#5a4632', TILE.planks); b.pop(); }
  // scaffolding up on a house of the harbour's family (a house with the works round it), on its own plot
  { const [x, z] = lot(R * 0.4, -17), b = L('bg_works'); b.push(x, yy, z, face);
    if (H.kit) H.familyHouse(b, H.kit, x, z); else { b.box(0, 0, 0, 3, 2.4, 2.6, '#e8dcc0', TILE.wall); b.gable(0, 2.4, 0, 3.3, 1.2, 2.9, '#a8553a', TILE.roof, '#e8dcc0'); }
    for (const [sx, sz] of [[-1.9, 1.7], [1.9, 1.7], [-1.9, -1.7], [1.9, -1.7]]) b.box(sx, 0, sz, 0.14, 4.4, 0.14, '#8a6a42', TILE.bark);
    b.box(0, 1.5, 1.8, 4.0, 0.1, 0.5, '#8a6a42', TILE.planks); b.box(0, 2.9, 1.8, 4.0, 0.1, 0.5, '#8a6a42', TILE.planks); b.box(0, 4.3, 1.8, 4.0, 0.1, 0.5, '#8a6a42', TILE.planks);
    b.push(2.3, 0, 1.2, 0, 1, 1, 1, 0, -0.3); b.box(0, 0, 0, 0.1, 4.2, 0.5, '#6a5236', TILE.bark); b.pop();   // a ladder
    b.box(-2.6, 0, 0.6, 0.8, 0.6, 1.2, '#c8a868', TILE.planks); b.box(-2.6, 0.6, 0.6, 0.8, 0.5, 1.0, '#9a6a3a', TILE.planks);   // timber stacked by it
    b.pop(); }
  // a festival: bunting from the pier to the square, a banner, lanterns (not on a lampless isle)
  { const b = L('bg_fest'), [ax, az] = dockAt(R * 0.55, -3), [mx, mz] = dockAt(R * 0.3, -3), pts = [[ax, yy + 4.4, az]];
    b.box(ax, yy, az, 0.2, 4.6, 0.2, '#6b4a2e', TILE.bark);
    for (let i = 1; i <= 3; i++) { const t = i / 3, x = ax + (mx - ax) * t, z = az + (mz - az) * t; b.box(x, yy, z, 0.2, 4.6, 0.2, '#6b4a2e', TILE.bark); pts.push([x, yy + 4.4, z]); }
    for (let i = 0; i < 3; i++) { H.flagLine(b, pts[i], pts[i + 1], i + 1); if (!d.noLamps) b.box((pts[i][0] + pts[i + 1][0]) / 2, yy + 3.5, (pts[i][2] + pts[i + 1][2]) / 2, 0.3, 0.36, 0.3, '#ffd890', TILE.glow); }
    b.box(mx, yy + 4.6, mz, 0.2, 0.2, 0.2, '#6b4a2e', TILE.bark); b.box(mx, yy + 5.4, mz, 0.06, 1.6, 2.2, '#d24a3e', TILE.flag); }   // and a banner at the square end
}
