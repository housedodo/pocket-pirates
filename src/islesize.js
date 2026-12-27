// Island sizes (docs/proposals/LEAD_SPEC.md, agent A, 2026-12-22): the rolled islands come in five sizes, so the sea stops reading as
// one island cut 300 times. Only the radius (and a jungle's height) changes: no island is added, moved or renamed, and no island's own
// rng is touched, so everything else about it rolls as before. `?sizes=0` turns it off, to compare on the same seed.
//
// Everything here is a pure function of (seed, cell), built from RAW descriptors (the island as it was before sizes), so the answer is
// the same whatever order the cells are asked for. A raw descriptor comes from describeCell itself with the `raw` flag set below.
import { hash2, angleDiff } from './util.js';
import { params } from './core/config.js';
import { RACE_MARK } from './regions.js';

export const SIZES = params.get('sizes') !== '0';
const CELL = 110;   // world.js CELL (not imported: world.js imports this file)
const R_MIN = 4, R_MAX = 38;
const MIN_GAP = 37;   // water left between two shores by a grown island
const REACH = 2;      // cells round an island that can hold a shore within MIN_GAP of its grown one
const SHARES = [[0.18, 0.5], [0.45, 0.72], [0.75, 1], [0.92, 1.35], [1, 1.75]];   // [u below, factor on the radius]
const SIZED = new Set(['jungle', 'rocky', 'mangrove', 'atoll', 'sandbar']);       // never harbour, treasure or volcano

// Cells whose id is written in the source: frozen on every seed (on 1337 most are also `forced` or landmarks).
export const FROZEN_CELLS = {
  '0,0': 'world.js FORCED: the start, open water',
  '0,-1': 'world.js FORCED: Harbour Tama',
  '1,-1': "world.js FORCED: Perrin's isle, the first treasure",
  '2,-2': 'world.js FORCED: open water',
  '-1,-1': 'world.js FORCED: open water',
  '1,0': 'world.js FORCED: open water',
  '-2,-1': 'world.js FORCED: the second harbour',
  '-1,0': 'world.js FORCED: the starter sandbar',
  '-11,-1': 'world.js FORCED: the island in the fog bank',
  '-12,-3': 'world.js FORCED: Haven Hesk',
  '-13,-2': 'world.js FORCED: Hesk Light',
  '3,1': 'landmark: The Grey Tooth', '1,2': 'landmark: The Drowned Bell', '-3,2': 'landmark: Hollowgreen', '4,-3': "landmark: Wick's Rock",
  '-3,3': 'landmark: The Ribs', '5,3': 'landmark: Glass Lagoon', '-11,-2': 'landmark: The Halved Isle', '1,-5': 'landmark: Customs Pier',
  '4,1': "landmark: Teo's Sandbar", '8,2': "landmark: Ilse's Rock", '6,2': 'landmark: The Cup', '7,-2': 'landmark: The Hammock Isle',
  '-3,9': 'landmark: The Name Wall', '-1,-9': "landmark: The Governor's Fort", '-9,2': 'landmark: The Oil Press',
  '-5,10': "landmark: The Throwers' Wreck", '-12,-4': "landmark: The Keepers' Ledger", '-13,-7': 'landmark: The Dark Tower',
  '13,9': 'landmark: The Sunken Street', '13,-18': 'landmark: The Table by the Water',
  '1,3': 'landmarks.js LM_BEFORE: where the Drowned Bell was rolled', '-5,1': 'LM_BEFORE: the Ribs', '-2,8': 'LM_BEFORE: the Name Wall',
  '2,10': "LM_BEFORE: the Throwers' Wreck", '5,7': 'LM_BEFORE: the Sunken Street',
  '5,5': 'bentpalm.js: the Bent Palm Cay', '3,7': 'ribcage.js: the Ribcage Atoll',
  '5,-1': 'namedisles.js: Saltwrack Point', '4,-6': 'namedisles.js: Caravan Reef', '6,-5': 'namedisles.js: Gloomhaven Isle',
  '-11,3': 'namedisles.js: the Shimmering Depths', '-16,-2': 'namedisles.js: the Corpse Light', '19,-3': "namedisles.js: Dagon's Rest",
  '0,5': 'namedisles.js: the Drowned Canopy', '-5,-1': 'namedisles.js: the Black Mere',
};

// Things the code places in open water by testing how far the island shores round them are. An island whose new radius would change the
// answer of such a test keeps its old size, so the thing lies where it lay. [x, z, the clearance asked for, the factor on r in the test]
const KEEP_CLEAR = (() => {
  const out = [];
  // systems/wrecks.js fixedWrecks: the six named wrecks try the cells within three of their bearing [a, r] (keep in step with WRECKS)
  for (const [a, r] of [[-64, 820], [196, 760], [112, 940], [2, 1000], [150, 330], [40, 1760]]) {
    const c0x = Math.round(Math.cos(a * Math.PI / 180) * r / CELL), c0z = Math.round(Math.sin(a * Math.PI / 180) * r / CELL);
    for (let dz = -3; dz <= 3; dz++) for (let dx = -3; dx <= 3; dx++) out.push([(c0x + dx) * CELL, (c0z + dz) * CELL, 60, 1]);
  }
  // secrets.js placeKestrel: the wreck under the water and its two daymarks, between the Grey Tooth (280,100) and the Drowned Bell (80,240)
  for (let r = 0; r <= 90; r += 10) for (let a = 0; a < 6.28; a += 0.5) {
    const x = 100 + Math.cos(a) * r, z = 120 + Math.sin(a) * r;
    out.push([x, z, 45, 1.4]);
    for (const [tx, tz] of [[280, 100], [80, 240]]) { const l = Math.hypot(tx - x, tz - z); out.push([x + (tx - x) / l * 55, z + (tz - z) / l * 55, 20, 1.4]); }
  }
  return out;
})();

/** the size the cell rolls, before any island is refused it. Its own hash: the island's rng is never drawn from. */
export function sizeFactor(cx, cz, seed, type) {
  if (!SIZED.has(type)) return 1;
  const u = (Math.abs(hash2(cx, cz, seed + 7171)) % 1000) / 1000;
  for (const [below, f] of SHARES) if (u < below) return f;
  return 1;
}

let raw = false;          // set while a raw descriptor is being rolled
let DESCRIBE = null;      // world.js describeCell
const RAW = new Map(), HELD = new Map();   // per seed:cell
function rawDesc(cx, cz, seed) {
  const k = `${seed}:${cx},${cz}`;
  let d = RAW.get(k);
  if (d === undefined) {
    raw = true;
    try { d = DESCRIBE(cx, cz, seed); } finally { raw = false; }
    if (d) d = { ...d, x: d.ox, z: d.oz };   // judged on the old map (layout.js), so every island's size is what it was
    RAW.set(k, d);
  }
  return d;
}

// the h01 of secrets.js
const h01 = (a, b, s) => (Math.abs(hash2(a, b, s)) % 10000) / 10000;
/** an island that holds a cave, a camp or a wreck under the water (caves.js caveSite, secrets.js roll: the same rolls) */
function holds(d, seed) {
  const x = Math.round(d.x), z = Math.round(d.z), far = Math.hypot(d.x, d.z) > 260, land = d.type === 'jungle' || d.type === 'rocky';
  if (land && hash2(x, z, seed + 77) % 9 === 0) return 'a cave';
  if (far && h01(x, z, 8181) < 0.07) return 'a wreck the water uncovers';
  if (far && land && h01(x, z, 9191) < 0.055) return 'a camp';
  return null;
}

// per seed: the isle the Sunday race rounds (systems/race.js course) and the three caves that are always near Tama (caves.js force)
const AT_HOME = new Map();
function atHome(seed) {
  let m = AT_HOME.get(seed);
  if (m) return m;
  m = new Map();
  const t = rawDesc(0, -1, seed);
  if (t) {
    let race = null, best = Infinity;
    for (let dz = -3; dz <= 3; dz++) for (let dx = -3; dx <= 3; dx++) {
      const d = rawDesc(Math.round(t.x / CELL) + dx, Math.round(t.z / CELL) + dz, seed);
      if (!d || d.type === 'harbour' || d.lm) continue;
      const dist = Math.hypot(d.x - t.x, d.z - t.z), th = Math.atan2(d.z - t.z, d.x - t.x), score = Math.abs(dist - (RACE_MARK[0] + RACE_MARK[1]) / 2);
      if (dist < RACE_MARK[0] || dist > RACE_MARK[1] || Math.abs(angleDiff(th, t.dockTh)) < 0.8) continue;   // 0.8: race.js PIER_AVOID
      if (score < best) { best = score; race = d; }
    }
    if (race) m.set(race.id, 'the Sunday race rounds it');
    const caves = [];
    for (let cx = -9; cx <= 9; cx++) for (let cz = -10; cz <= 8; cz++) {
      const d = rawDesc(cx, cz, seed);
      if (!d || !(d.type === 'rocky' || d.type === 'volcano' || d.type === 'jungle')) continue;
      const dist = Math.hypot(d.x - t.x, d.z - t.z);
      if (dist > 150 && dist < 700) caves.push({ d, dist });
    }
    caves.sort((a, b) => a.dist - b.dist).slice(0, 3).forEach((o) => m.set(o.d.id, 'one of the three caves near Tama'));
  }
  AT_HOME.set(seed, m);
  return m;
}

const clampR = (r) => Math.min(R_MAX, Math.max(R_MIN, r));

/** why a raw island keeps the size it has, or null if it may take its factor (the gap between shores is judged separately) */
export function frozenWhy(d, seed) {
  const k = `${seed}:${d.id}`;
  let why = HELD.get(k);
  if (why !== undefined) return why;
  const [cx, cz] = d.id.split(',').map(Number), f = sizeFactor(cx, cz, seed, d.type);
  why = !SIZED.has(d.type) ? `a ${d.type}`
    : d.forced || d.lm || d.nm || d.named || d.blight ? 'hand-placed'
      : FROZEN_CELLS[d.id] || holds(d, seed) || atHome(seed).get(d.id) || null;
  if (why === null && f !== 1) {
    const nr = clampR(d.r * f);
    for (const [x, z, need, mul] of KEEP_CLEAR) {
      const dist = Math.hypot(d.x - x, d.z - z);
      if ((dist - d.r * mul < need) !== (dist - nr * mul < need)) { why = "a named wreck's or the Kestrel's water"; break; }
    }
  }
  HELD.set(k, why);
  return why;
}

// an island's shore as world points, at `k` times its radius
const POINTS = 48;
function outline(d, k, shoreR) {
  return Array.from({ length: POINTS }, (_, i) => {
    const th = (i / POINTS) * Math.PI * 2, R = shoreR(d, th) * k;
    return [d.x + Math.cos(th) * R, d.z + Math.sin(th) * R];
  });
}
const reachOf = (pts, d) => pts.reduce((m, p) => Math.max(m, Math.hypot(p[0] - d.x, p[1] - d.z)), 0);

/** would this grown island leave under MIN_GAP of water to a neighbour? Each neighbour is taken at the largest it could become (its
 *  own factor, whether or not it is then refused it), so the answer needs no neighbour's answer: no order, no recursion. */
function crowds(cx, cz, seed, d, nr, shoreR) {
  const mine = outline(d, nr / d.r, shoreR), far = reachOf(mine, d);
  for (let dz = -REACH; dz <= REACH; dz++) for (let dx = -REACH; dx <= REACH; dx++) {
    if (!dx && !dz) continue;
    const o = rawDesc(cx + dx, cz + dz, seed);
    if (!o) continue;
    const f = frozenWhy(o, seed) ? 1 : sizeFactor(cx + dx, cz + dz, seed, o.type), k = f > 1 ? clampR(o.r * f) / o.r : 1;
    const theirs = outline(o, k, shoreR);
    if (Math.hypot(o.x - d.x, o.z - d.z) - far - reachOf(theirs, o) >= MIN_GAP) continue;
    for (const [ax, az] of mine) for (const [bx, bz] of theirs) if ((ax - bx) ** 2 + (az - bz) ** 2 < MIN_GAP * MIN_GAP) return true;
  }
  return false;
}

/** called by describeCell once the island's kind is settled, before its outline (form): give it its size */
export function applySize(desc, cx, cz, seed, describe, shoreR) {
  if (!SIZES || raw) return;
  DESCRIBE = describe;
  if (sizeFactor(cx, cz, seed, desc.type) === 1) return;
  const d = rawDesc(cx, cz, seed);
  if (!d || frozenWhy(d, seed)) return;
  const f = sizeFactor(cx, cz, seed, d.type), nr = clampR(d.r * f);
  if (nr > d.r && crowds(cx, cz, seed, d, nr, shoreR)) return;
  desc.r = nr;
  if (desc.type === 'jungle') desc.H *= Math.sqrt(f);
}
