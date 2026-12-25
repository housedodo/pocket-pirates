import { TAMA_NOW, GONE_HOUSE, BLUE_HOUSE, BLUE, TAMA_DOORS, pierChair, namePost, grassPlot } from './tamathings.js';
import { chestModel, chestLook } from './chestmodel.js';
import { sectorAt, lookFactionAt, WEDGES } from './sectors.js';
import { styleOf, shapeOf, STYLE_DEF, SHAPES, stairs, slopeHouses, flagCloth, ruins, landingFlag, laundry } from './villagestyles.js';
import { pushOut } from './solids.js';
import { regionDecor } from './regiondecor.js';
import { SEA_ON } from './seawater.js';
import { applySize, rollingRaw } from './islesize.js';
import { rowboat } from './rowboat.js';
import { lean, form, bandTint, isleBand, shoreK, formHeight, bandRock, bandSpire, broadleaf, seaArch } from './isleforms.js';
import * as THREE from 'three';
import { Builder, darken } from './builder.js';
import { TILE } from './textures.js';
import { mats, psxMaterial, U } from './psx.js';
import { hash2, mulberry32, fbm, clamp, angleDiff, smoothstep } from './util.js';
import { dreadAtDistance } from './palette.js';
import { MARK } from './systems/mark.js';   // the empty patch of sea the picked islands' cairns are laid towards (darkRuins)
import { makeName, makePuzzle } from './lore.js';
import { ISLE_NAMES } from './isle_names.js';
import { isCleared } from './clearings.js';
import { lookOf, tooFar, placeMark } from './harbourlooks.js';
import { whiteCat, CAT_ISLE } from './whitecat.js';
import { shapeDrawn, drawnOf, drawnHeight, drawnRings, drawnTones, drawnClear, drawnTavern, drawnSlip, buildDrawn, trimLayers, toIsle } from './drawnharbours.js';
import { FRUITS, fruitOf } from './fruit.js';
import { arcIdOf, ARCS } from './harbourlife.js';
import { BG_RULES, buildTimeLooks } from './systems/harbourtime.js';
import { rhythmAttach, recordSpot } from './harbourrhythm.js';
import { harbourKit, familyHouse, familyBuilding, tamaKit } from './housefamilies.js';
import { FLORA, plantIsland, palmStands } from './flora.js';

import { bentShore } from './bentpalm.js';
import { ribCollide } from './ribcage.js';
import { NAMED_SEED, NAMED_FORCED, NAMED_STYLES, shapeNamed, nmHeight, nmColor, nmDecor, bindNamed } from './namedisles.js';
import { forcedCells, shapeLandmark, cutShore, lmHeight, lmColor, lmDecor, LM_DARK } from './landmarks.js';
import { isPainted, paintsGround, paintMat, paintTerrainMat, paintShade, paintGround } from './painted.js';
import { finishHarbour } from './harbourfinish.js';
import { finishWild } from './wildfinish.js';
import { PEOPLE } from './seats.js';
import { seatSpot } from './seatart.js';
import { harbourPlaces } from './harbourplaceart.js';
import { brokenAt } from './brokenplaces.js';
const seatSide = (d) => ((hash2(d.seed, 31, 7) & 1) ? -1 : 1);   // which side of the pier one of the six has their place
import { FIN, setFin, TAMA_LOOK, TAMA_FIN, TAMA_GROUND, finCol, doorFrame, awning, finishHouse, tamaPolish } from './tamapolish.js';
import { SEA_THINGS } from './seathings.js';
import { pickCol, SHIRTS, barrel, crateBox, ropeCoil, fishRack, washing, fence, beachedBoat, driftwood, shell, fern, flowers, stump, fallenLog, mossRock, BUNT, flagLine, floatLantern, boatAt, bigSmoke, shipSil } from './worldprops.js';
export const CELL = 110;
let LAMP_DEAD = () => false;
/** which lighthouses are dark although the night is (the Lantern Guild's dead lights, relit by the captain: main.js) */
export const setLampRule = (fn) => { LAMP_DEAD = fn; };
const LOAD_R = 4, UNLOAD_R = 6, BUILD_MS = 3;

const C = (h) => new THREE.Color(h);
const GC = {};
const COL = {
  sand: C('#ecd48f'), wet: C('#d2b676'), g1: C('#62b64f'), g2: C('#3f9a47'), g3: C('#2f7d3d'),
  rock1: C('#8f8b84'), rock2: C('#a7a095'), dirt: C('#c9a46a'), violet: C('#4a2f66'),
  white: C('#ffffff'), wood: C('#9a6a3a'), bark: C('#8a6238'),
  ash1: C('#4a4246'), ash2: C('#5e5458'), ember: C('#7a3a2a'), mud: C('#6a5a3a'), mire: C('#4a6a34'),
};
const WALLS = ['#f4dfb0', '#f0b3a0', '#a9d6ee', '#f2e48a', '#c9e6a8', '#e8c0e0'];
const ROOFS = ['#d2483c', '#3c78c8', '#2f9a8a', '#c86a2a', '#7a4ab0'];
// a village's custom can repaint every house (whitewash) or keep children indoors; set while a harbour is built
let CUR_KIT = null;   // the harbour being built: its house family and palette (housefamilies.js)
let PAINT = null, NO_CHILD = false, CUR_FLAG = null, CUR_EXTRA = null;   // FIN (tamapolish.js): Tama's house finish (the garden harbour), see TAMA_FIN; CUR_EXTRA: the harbour being built's extra (Tama's bell)

// ---------------------------------------------------------------------------
// Island description (pure function of seed + cell) and terrain height field
// ---------------------------------------------------------------------------
const FORCED = {
  '0,0': null,
  '0,-1': { type: 'harbour', x: 0, z: -118, r: 38 },   // Harbour Tama, the big home island
  '1,-1': { type: 'treasure', x: 182, z: -208 },   // Perrin's isle: far enough from Tama that Mara has said her piece before you are back
  '2,-2': null,                                         // ...and open water beyond it
  '-1,-1': null,                                        // open water around Tama
  '1,0': null,
  '-2,-1': { type: 'harbour', x: -232, z: -128, r: 30 },   // a second harbour inside the first fog radius, so early errands have somewhere to go
  '-1,0': { type: 'sandbar', x: -112, z: 30 },
  // the fog harbour beside the Halved Isle (systems/foghaven.js; owner, 2026-11-26), inside its fog bank
  // and one more island in the fog (owner, 2026-11-26: "the area should be bigger and cover one more island"), the bank's far side
  '-11,-1': { type: 'jungle', x: -1180, z: -95 },
  // (owner, 2026-11-27: "distance the Halved Isle and Haven Hesk more"): the harbour across the bank from the isle, about 150 apart, and
  // Hesper's light on a rock of its own beyond it ("like the one in the film The Lighthouse, on a small island, with the rowing boat she used")
  '-12,-3': { type: 'harbour', x: -1355, z: -300, r: 27, name: 'Haven Hesk', dockTh: 3.73, fogHaven: true },
  '-13,-2': { type: 'rocky', x: -1412, z: -232, r: 10, name: 'Hesk Light', heskLight: true },
};
// the hand-made places (landmarks.js) and the open water round them; the starter cells above win
// BEFORE: the same cells as they were before the clue places moved (D3, 2026-11-18; landmarks.js LM_BEFORE). The rolls that decide
// where the villages and the hut stand read BEFORE, so on every seed they stand where they always did; only the moved places'
// own cells (and the open water round them) differ.
const BEFORE = { ...FORCED };
for (const [k, v] of Object.entries(forcedCells(true))) if (!(k in BEFORE)) BEFORE[k] = v;
for (const [k, v] of Object.entries(forcedCells())) if (!(k in FORCED)) FORCED[k] = v;
// the six named places (namedisles.js; owner, 2026-12-01): their own cells only, and NOT in BEFORE, so the rolls that settle the neighbouring harbours read the rolled world
for (const [k, v] of Object.entries(NAMED_FORCED)) if (!(k in FORCED)) FORCED[k] = v;
Object.assign(STYLE_DEF, NAMED_STYLES);
// three more treasure isles in the inner sea (owner, 2026-12-23, from the world review: "Start the eight fixes"; the one exception to RULES 24b
// besides the named places): only two lay inside 1150, and a main goal asks for a second one. Empty cells of the world of seed 1337, in FORCED only
// (never BEFORE), so nothing else moves.
for (const [k, x, z, r] of [['-4,-4', -440, -440, 17], ['1,5', 118, 556, 16], ['6,-3', 652, -338, 18]]) if (!FORCED[k]) FORCED[k] = { type: 'treasure', x, z, r, only: NAMED_SEED, was: FORCED[k] };   // was: undefined (rolled) or null (kept open), for any other seed
const has = (F, k) => Object.prototype.hasOwnProperty.call(F, k);
const TYPE_TABLE = [['sandbar', 0.28], ['jungle', 0.28], ['rocky', 0.2], ['treasure', 0.12], ['harbour', 0.12]];

// The sea is mostly open: island chance follows a slow noise field, so there are archipelagos and long
// lonely stretches. ~17% of cells on average, between ~5% and ~30%.
function islandChance(cx, cz, seed) {
  const n = fbm(cx * 0.21 + 3.7, cz * 0.21 - 1.3, seed + 71);
  return 0.05 + 0.25 * smooth01(n);
}
const smooth01 = (x) => { const t = Math.max(0, Math.min(1, (x - 0.25) / 0.5)); return t * t * (3 - 2 * t); };
function rawType(rng) {
  let r = rng();
  for (const [t, w] of TYPE_TABLE) { if (r < w) return t; r -= w; }
  return 'jungle';
}
// ---- planned harbours (2026-11-13, owner; regions.js): each bright region has a village in its Shoals (about 620 out), and the Lantern
// Guild a second one further out (about 950): before, the Shoals had none and the Lantern waters often none at all. Picked per seed
// along the region's middle, in that region's own sector, never by a hand-made place or in Tama's waters.
const PLAN_WANT = [['crown', 620], ['free', 620], ['reef', 620], ['lantern', 620], ['lantern', 950]];
const PLANNED = new Map();
export function plannedHarbours(seed) {
  if (PLANNED.has(seed)) return PLANNED.get(seed);
  const set = new Set(); PLANNED.set(seed, set);
  const nearForced = (cx, cz) => { for (let dz = -1; dz <= 1; dz++) for (let dx = -1; dx <= 1; dx++) if (has(BEFORE, `${cx + dx},${cz + dz}`)) return true; return false; };
  for (const [reg, R] of PLAN_WANT) {
    const w = WEDGES.find((q) => q.id === reg); let pick = null;
    for (const strict of [true, false]) for (let dr = 0; dr <= 180 && !pick; dr += 30) for (const sr of [1, -1]) for (let da = 0; da <= w.half && !pick; da += 5) for (const sa of [1, -1]) {
      if (pick) break;   // first a cell clear of the hand-made places and their neighbours; failing that, one beside them (never on one)
      const a = (w.a + sa * da) * Math.PI / 180, r = R + sr * dr, cx = Math.round(Math.cos(a) * r / CELL), cz = Math.round(Math.sin(a) * r / CELL), k = `${cx},${cz}`;
      if (set.has(k) || (strict ? nearForced(cx, cz) : has(BEFORE, k)) || Math.max(Math.abs(cx), Math.abs(cz + 1)) <= 2) continue;
      if (sectorAt(cx * CELL, cz * CELL, seed).faction.id !== reg) continue;
      pick = k;
    }
    if (pick) set.add(pick);
  }
  return set;
}
const isPlanned = (cx, cz, seed) => plannedHarbours(seed).has(`${cx},${cz}`);

/** the cell's type before village spacing (same rolls as describeCell) */
function rawCellType(cx, cz, seed) {
  const key = `${cx},${cz}`;
  if (has(BEFORE, key)) return BEFORE[key] ? BEFORE[key].type : null;   // as the world was rolled before D3 (see BEFORE)
  if (isPlanned(cx, cz, seed)) return 'harbour';
  const rng = mulberry32(hash2(cx, cz, seed));
  if (rng() > islandChance(cx, cz, seed)) return null;
  return rawType(rng);
}
function harbourWins(cx, cz, seed) {
  if (Math.max(Math.abs(cx), Math.abs(cz + 1)) <= 2) return false;           // Tama's waters
  if (isPlanned(cx, cz, seed)) return true;                                  // a planned harbour always stands
  const me = hash2(cx, cz, seed + 616);
  for (let dz = -2; dz <= 2; dz++) for (let dx = -2; dx <= 2; dx++) {
    if (!dx && !dz) continue;
    if (isPlanned(cx + dx, cz + dz, seed)) return false;                       // and the villages round it give way
    const t = rawCellType(cx + dx, cz + dz, seed);
    if (t === 'harbour' && hash2(cx + dx, cz + dz, seed + 616) > me) return false;
  }
  return true;
}

// village customs: things you can see, never explained (see docs/PROGRESS.md, Villages with character)
export const CUSTOMS = ['whitewash', 'lanterns', 'nochildren', 'choir', 'nightboats', 'kites', 'bells', 'laundry', 'statues', 'silent'];
export function describeCell(cx, cz, seed, F = FORCED) {
  const key = `${cx},${cz}`;
  if (F === FORCED && isCleared(key, seed) && !rollingRaw()) return null;   // open water now (clearings.js); its neighbours' sizes still count it
  const rng = mulberry32(hash2(cx, cz, seed));
  let forced = has(F, key) ? F[key] : undefined;
  if (forced && (forced.named || forced.only) && seed !== NAMED_SEED) forced = forced.was;   // the six named places take over rolled islands of the world of seed 1337; any other seed rolls as ever
  if (forced === null) return null;
  const roll = rng();
  const plan = forced === undefined && isPlanned(cx, cz, seed);
  if (forced === undefined && !plan && roll > islandChance(cx, cz, seed)) return null;
  let type = forced ? forced.type : rawType(rng);
  if (plan) type = 'harbour';
  // villages are rare and never crowd each other: a harbour only stands if it is the strongest claim
  // within two cells (and never right next to Tama); otherwise the island stays wild
  if (!forced && type === 'harbour' && !harbourWins(cx, cz, seed)) type = 'jungle';
  const x = forced ? forced.x : cx * CELL + (rng() - 0.5) * 50;
  const z = forced ? forced.z : cz * CELL + (rng() - 0.5) * 50;
  if (!forced && type === 'harbour' && tooFar(x, z, seed, key)) type = 'jungle';   // no village beyond the last harbour (harbourlooks.js)
  const dread = forced && forced.dread != null ? forced.dread : dreadAtDistance(Math.hypot(x, z));   // a place can be given its stratum on purpose (a distance lie)
  let r = { sandbar: 6 + rng() * 5, jungle: 15 + rng() * 8, rocky: 11 + rng() * 6, treasure: 15 + rng() * 5, harbour: 22 + rng() * 5 }[type];
  if (forced && forced.r) r = forced.r;
  const H = { sandbar: 0.9, jungle: 5.5 + rng() * 3.5, rocky: 8 + rng() * 5, treasure: 3 + rng(), harbour: 1.15 }[type];   // peaks clear the masthead (7.9): scale audit 2026-12-10
  const amp = type === 'sandbar' ? 1.6 : 1;
  const lobes = [(0.08 + rng() * 0.1) * amp, (0.05 + rng() * 0.08) * amp, (0.03 + rng() * 0.05) * amp, rng() * 6.28, rng() * 6.28, rng() * 6.28];
  const nameRng = mulberry32(hash2(cx, cz, seed + 5));
  let name = makeName(nameRng, type, dread);
  if (key !== '0,-1' && / Tama$/.test(name)) name = name.replace(/Tama$/, 'Tamar');   // only the home harbour is Tama
  const desc = { id: key, type, x, z, r, H, lobes, seed: hash2(cx, cz, seed + 1) & 0xffff, name, dread };
  if (forced) desc.forced = true;
  { const sc = sectorAt(x, z, seed); desc.region = sc.sx === 0 && sc.sz === 0 ? 'home' : sc.faction.id; }   // Tama's own sector keeps no region's rules   // whose waters (regiondecor.js puts that region's things on the water round it)
  // rarer island kinds, rolled with their own generator so the rest of the world stays where it was
  if (!forced && Math.max(Math.abs(cx), Math.abs(cz)) > 1) {
    const vr = mulberry32(hash2(cx, cz, seed + 4242)), v = vr();
    if (type === 'rocky' && v < 0.1) { desc.type = 'volcano'; desc.H = 18 + vr() * 6; desc.r = 30 + vr() * 6; }
    else if (type === 'sandbar' && v < 0.35) { desc.type = 'atoll'; desc.r = 15 + vr() * 6; desc.H = 1.1; }
    else if (type === 'jungle' && v < 0.25) { desc.type = 'mangrove'; desc.H = 1.3 + vr() * 0.6; }
    if (desc.type !== type) desc.name = makeName(mulberry32(hash2(cx, cz, seed + 4343)), desc.type, dread).replace(/ Tama$/, ' Tamar');
  }
  lean(desc, cx, cz, seed, type, makeName);   // the region's own kinds (isleforms.js)
  if (type === 'harbour') {
    desc.lively = (hash2(cx, cz, seed + 808) % 1000) / 1000; desc.sleepy = desc.lively < 0.3;
    // every village keeps one custom, and has its own festival day in the week
    desc.custom = key === '0,-1' ? 'bells' : CUSTOMS[hash2(cx, cz, seed + 909) % CUSTOMS.length];
    desc.festival = key === '0,-1' ? 6 : hash2(cx, cz, seed + 910) % 7;
    desc.flag = sectorAt(x, z, seed).faction.color;   // the colours it flies
    desc.style = styleOf(hash2(cx, cz, seed + 777), key, lookFactionAt(x, z, seed, hash2(cx, cz, seed + 778)));   // the region's look (soft borders)
    { const L = lookOf(key, seed); if (L && L.style) desc.style = L.style; if (L && L.mark) desc.mark = L.mark; }   // no two harbours alike (harbourlooks.js)
    { const vt = typeof window !== 'undefined' && window.__villageTest; if (vt && key === '-2,-1') desc.style = vt.style; }   // dev: force the look of the second harbour (see docs/PROGRESS.md)   // its own island outline, ground, palette, street plan and landmark (villagestyles.js)
    desc.dockTh = key === '0,-1' ? Math.PI / 2 : (Math.abs(hash2(cx, cz, seed + 123)) % 628) / 100;
    { const sh = shapeOf(desc.style, hash2(cx, cz, seed + 888), (Math.abs(hash2(cx, cz, seed + 889)) % 1000) / 1000), vt = typeof window !== 'undefined' && window.__villageTest;
      if (vt && vt.shape && key === '-2,-1') { const q = SHAPES[vt.shape]; Object.assign(sh, { id: vt.shape, H: (q.H[0] + q.H[1]) / 2, te: q.te, w: q.w, steps: q.steps || 0, rim: q.rim ? (q.rim[0] + q.rim[1]) / 2 : 0 }); }
      desc.sh = sh.id === 'flat' ? null : sh; if (desc.sh) desc.H = sh.H; }
    if (!forced) { const sd = STYLE_DEF[desc.style]; desc.r *= sd.rMul; desc.lobes = desc.lobes.map((v, i) => (i < 3 ? v * sd.lobeMul : v)); }
  }
  if (forced && forced.lm) shapeLandmark(desc, forced.lm);
  if (forced && forced.named) shapeNamed(desc, forced.named);   // one of the six named places (namedisles.js)
  if (forced && forced.heskLight) { desc.heskLight = true; desc.name = forced.name; desc.H = 2.6; }   // Hesper's rock (systems/foghaven.js)
  if (forced && forced.fogHaven) { desc.fogHaven = true; desc.name = forced.name; desc.dockTh = forced.dockTh; desc.custom = 'silent'; desc.sleepy = true; }   // its own name, its pier facing out of the bank
  if (seed === NAMED_SEED && has(ISLE_NAMES, key)) name = desc.name = ISLE_NAMES[key];   // every island its own name (isle_names.js)
  if (type === 'harbour' && lookOf(key, seed)) name = desc.name = lookOf(key, seed).name;
  { // character, rolled on its own so the rest of the world stays put: a colour shift per island, a cliff on some jungle isles,
    // sea stacks off most rocky ones
    const vr = mulberry32(hash2(cx, cz, seed + 5151));
    desc.hue = (vr() - 0.5) * 0.1; desc.satK = (vr() - 0.5) * 0.26; desc.lumK = (vr() - 0.5) * 0.12;   // (2026-11-28: wider, the looks review found one ground colour per region)
    if (!forced && desc.type === 'jungle' && vr() < 0.4) { desc.cliffTh = vr() * 6.283; desc.cliffH = 0.7 + vr() * 0.7; }
    if (!forced && desc.type === 'rocky' && vr() < 0.7) desc.stacks = 2 + Math.floor(vr() * 3);
    if (!forced) bandTint(desc);
  }
  const r0 = desc.r, H0 = desc.H;
  if (F === FORCED) applySize(desc, cx, cz, seed, describeCell, shoreR);   // five sizes of rolled island (islesize.js); BEFORE, which settles the hut, stays unsized
  const H1 = desc.H;
  form(desc, cx, cz, seed); if (desc.heskLight) desc.form = null;   // its outline: dune, spit, twin peaks, low canopy, mesa, sea arch (isleforms.js)
  if (desc.form === 'twin' && desc.r > r0) { desc.H += H0 - H1; desc.r = r0; }   // two peaks on a grown jungle went past the triangle budget (isle_checks): they keep the size they rolled
  shapeDrawn(desc, key, seed);   // a harbour the owner drew (drawnharbours.js)
  if (type === 'treasure') {
    desc.puzzle = makePuzzle(mulberry32(hash2(cx, cz, seed + 31)), name, dread);
    // some beaches face so that the arch's noon shadow falls across them: there the chest lies under its tip (digging.js)
    if (key !== '1,-1' && Math.sin(desc.puzzle.angle) > 0.2) { desc.puzzle.shadow = true; desc.puzzle.text += ' At noon, the arch points.'; }
  }
  if (desc.festival == null) desc.festival = hash2(cx, cz, seed + 910) % 7;   // every place keeps a festival day, also harbours made from another kind of cell (the named places): none prints "on undefined" (2026-12-02)
  return desc;
}

/** where a harbour's pier ends, in world space (for the compass, the chart flag and the slip): the island's middle if it has no pier */
export function pierOf(d) { if (!d || d.dockTh === undefined) return d ? { x: d.x, z: d.z } : null; const r = shoreR(d, d.dockTh) + 10; return { x: d.x + Math.cos(d.dockTh) * r, z: d.z + Math.sin(d.dockTh) * r }; }
export function shoreR(d, th) {
  const L = d.lobes;
  const R = d.r * (1 + L[0] * Math.sin(2 * th + L[3]) + L[1] * Math.sin(3 * th + L[4]) + L[2] * Math.sin(5 * th + L[5])) * (d.elong ? shoreK(d, th) : 1);
  if (d.nm === 'bentpalm') return bentShore(d, th, R);   // the Bent Palm Cay's cove is open water (bentpalm.js)
  return d.cutTh === undefined ? R : cutShore(d, th, R);
}

export function terrainHeight(d, lx, lz) {
  const rho = Math.hypot(lx, lz), th = Math.atan2(lz, lx), t = rho / shoreR(d, th);
  if (t > 1) return -(t - 1) * 9;
  if (d.drawn) return drawnHeight(d, lx, lz, t);
  const n = fbm((lx + d.x) * 0.1, (lz + d.z) * 0.1, d.seed);
  if (d.lm) { const v = lmHeight(d, t, th, n); if (v !== null) return v; }
  if (d.nm) { const v = nmHeight(d, t, th, n, lx, lz); if (v !== null) return v; }
  const p = 1 - Math.pow(t, d.type === 'rocky' ? 1.6 : 2.2);
  if (d.form) { const v = formHeight(d, t, th, n, p, lx, lz); if (v !== null) return v; }
  switch (d.type) {
    case 'sandbar': return d.H * p * (0.6 + n * 0.8);
    case 'jungle': {
      let jh = d.H * Math.pow(p, 1.35) * (0.55 + n * 0.8);
      if (d.cliffTh !== undefined) { const c = Math.max(0, Math.cos(th - d.cliffTh)); jh += d.H * d.cliffH * c * c * c * (1 - smoothstep(0.86, 0.99, t)) * smoothstep(0.1, 0.6, t); }   // a cliff face on one side
      return jh;
    }
    case 'rocky': { const ridge = 1 - Math.abs(n * 2 - 1); return d.H * Math.pow(p, 1.1) * (0.35 + ridge * 1.1); }
    case 'treasure': return d.H * Math.pow(p, 1.4) * (0.7 + n * 0.5);
    case 'volcano': { // a cone with a crater
      const cone = (tt) => d.H * Math.pow(1 - tt, 1.15) * (0.92 + n * 0.16);
      return t < 0.22 ? cone(0.22) - (0.22 - t) / 0.22 * d.H * 0.42 : cone(t);
    }
    case 'atoll': { // a ring of sand around a lagoon
      if (t < 0.55) return -0.9 + t * 0.6;
      return d.H * Math.sin(((t - 0.55) / 0.45) * Math.PI) * (0.7 + n * 0.6);
    }
    case 'mangrove': return d.H * Math.pow(p, 0.6) * (0.6 + n * 0.6);
    default: { // harbour plateau (flat), or a shaped island: village level, ramp to the pier, dune, hill, cliff, terraces, bowl (villagestyles.js SHAPES)
      const sh = d.sh; if (!sh) return Math.min(d.H, p * d.H * 3.2);
      const dd = Math.abs(angleDiff(th, d.dockTh)), ramp = 1 - smoothstep(0.35, 1.0, dd), te = sh.te + (0.55 - sh.te) * ramp, w = sh.w + (0.45 - sh.w) * ramp;
      let sS = 1 - smoothstep(te, Math.min(1, te + w), t);
      if (sh.steps) { const lv = sS * sh.steps, f = Math.floor(lv); sS = clamp((f + smoothstep(0.72, 1, lv - f)) / sh.steps, 0, 1); }   // flat treads, short risers
      let h = sh.H * sS;
      if (sh.rim) h += sh.rim * smoothstep(1.4, 2.6, dd) * smoothstep(0.6, 0.82, t) * (1 - smoothstep(0.9, 1.0, t));
      return Math.max(h, 0.5 * (1 - smoothstep(0.85, 1.0, t)));
    }
  }
}

// ---------------------------------------------------------------------------
// Terrain mesh: polar grid, one flat colour per cell
// ---------------------------------------------------------------------------
const BLIGHT = { wet: C('#2a2629'), sand: C('#3a3437'), rock1: C('#3e383c'), rock2: C('#4c4549'), grass1: C('#545238'), grass2: C('#454530'), moss: C('#33402e') };
/** the dark-mood ground colour per island kind (docs/ART_SPEC.md 7): the terrain's colorB drifts toward it, so S0-S2 islands tire (greens go yellow-grey,
 *  sand goes dirty) without a single new triangle */
const LM_DARKC = {};
const KIND_DARK = { sandbar: C('#b0a890'), jungle: C('#4a5a40'), rocky: C('#5a5262'), treasure: C('#4a5a40'), harbour: C('#8a8478'), atoll: C('#b8b0a0'), mangrove: C('#2a3028'), volcano: C('#2a1034') };
function faceColor(d, hc, slope, noise) {
  let c;
  if (d.blight) {   // the hut's island: black sand, grey rock, dead grass and sick moss
    if (hc < 0.12) return BLIGHT.wet;
    if (hc < 0.55) return BLIGHT.sand;
    if (slope > 0.5) return noise > 0.5 ? BLIGHT.rock2 : BLIGHT.rock1;
    return noise > 0.62 ? BLIGHT.grass1 : noise > 0.3 ? BLIGHT.grass2 : BLIGHT.moss;
  }
  if (d.lm) { const lc = lmColor(d, hc, slope, noise); if (lc) return lc; }
  if (d.nm) { const nc = nmColor(d, hc, slope, noise); if (nc) return nc; }
  if (d.type === 'volcano') return hc < 0.55 ? COL.ash1 : hc > d.H * 0.62 ? (noise > 0.5 ? COL.ember : COL.ash1) : (noise > 0.55 ? COL.ash2 : COL.ash1);
  if (d.type === 'mangrove') return hc < 0.4 ? COL.mud : noise > 0.55 ? COL.mire : COL.mud;
  if (d.heskLight) return hc < 0.25 ? COL.rock1 : noise > 0.62 ? COL.rock2 : noise > 0.4 ? HESK_GRASS : COL.rock1;   // Hesper's rock: grey stone and a little dark, wind-flattened grass
  if (hc < 0.12) c = COL.wet;
  else if (hc < 0.55) c = COL.sand;
  else switch (d.type) {
    case 'rocky': c = slope > 0.45 || hc > d.H * 0.5 ? (noise > 0.5 ? COL.rock2 : COL.rock1) : (hc < 1.8 ? COL.dirt : COL.g3); break;
    case 'jungle': c = slope > 0.55 && hc > 2.5 ? COL.rock1 : hc < 1.6 ? (noise > 0.5 ? COL.g1 : COL.g2) : hc < d.H * 0.65 ? (noise > 0.45 ? COL.g2 : COL.g3) : COL.g3; break;
    case 'treasure': c = noise > 0.55 ? COL.g1 : COL.sand; break;
    case 'harbour': { const g = (TAMA_LOOK && d.id === '0,-1' && TAMA_GROUND[TAMA_LOOK]) || (STYLE_DEF[d.style] && STYLE_DEF[d.style].ground); if (d.sh && slope > 0.3 && hc > 1.2) { c = noise > 0.5 ? COL.rock2 : COL.rock1; break; } c = g ? (noise > 0.55 ? (GC[g[0]] || (GC[g[0]] = C(g[0]))) : (GC[g[1]] || (GC[g[1]] = C(g[1])))) : (noise > 0.62 ? COL.g1 : COL.dirt); break; }
    default: c = COL.sand;
  }
  return c;
}

function buildTerrain(d, rng) {
  const b = new Builder();
  b.uvFn = (p) => [(p.x + d.x) * 0.12, (p.z + d.z) * 0.12];
  const segs = d.drawn ? 64 : d.lm || d.nm ? 44 : d.type === 'sandbar' ? 14 : d.sh ? 30 : 22;
  const rings = d.lm || d.nm ? [0, 0.12, 0.25, 0.4, 0.55, 0.68, 0.8, 0.88, 0.94, 0.975, 1.0, 1.1, 1.3] : d.sh ? [0, 0.14, 0.28, 0.4, 0.5, 0.58, 0.64, 0.7, 0.76, 0.82, 0.88, 0.93, 0.97, 1.0, 1.1, 1.3] : [0, 0.2, 0.4, 0.58, 0.72, 0.84, 0.93, 1.0, 1.1, 1.3];
  const own = d.drawn ? Array.from({ length: segs }, (_, i) => { const th = (i / segs) * Math.PI * 2; return drawnRings(d, th, shoreR(d, th)); }) : null;
  const P = (own ? own[0] : rings).map((tt, k) => Array.from({ length: segs }, (_, i) => {
    const th = (i / segs) * Math.PI * 2, R = shoreR(d, th), t = own ? own[i][k] : tt;
    const x = Math.cos(th) * R * t, z = Math.sin(th) * R * t;
    if (own) return [x, t > 1 ? terrainHeight(d, x, z) : drawnHeight(d, x, z, t, true), z];
    return [x, t === 0 ? terrainHeight(d, 0.001, 0) : terrainHeight(d, x, z), z];
  }));
  const tmp = new THREE.Color(), dk = new THREE.Color();
  for (let r = 0; r < P.length - 1; r++) {
    for (let i = 0; i < segs; i++) {
      const j = (i + 1) % segs;
      const a = P[r][i], bb = P[r][j], c = P[r + 1][j], e = P[r + 1][i];
      const hc = (a[1] + bb[1] + c[1] + e[1]) / 4;
      const dx = c[0] - e[0], dy = c[1] - e[1], dz = c[2] - e[2];
      const slope = clamp(Math.abs(dy) / (Math.hypot(dx, dz) + 0.001) * 0.5, 0, 1);
      const noise = fbm((a[0] + d.x) * 0.25, (a[2] + d.z) * 0.25, d.seed + 9);
      const base = faceColor(d, hc, slope, noise);
      const tv = (d.hue || d.satK || d.lumK) && !d.lm && !d.blight;   // this island's own slight colour shift
      const k = 0.88 + rng() * 0.22;
      tmp.copy(base).multiplyScalar(k);
      if (tv) tmp.offsetHSL(d.hue, d.satK, d.lumK);
      darken(tmp, dk);
      { const kd = d.lm ? (LM_DARK[d.lm] && (LM_DARKC[d.lm] || (LM_DARKC[d.lm] = C(LM_DARK[d.lm])))) : KIND_DARK[d.type]; if (kd && !d.blight) dk.lerp(kd, d.lm ? 0.55 : 0.35); }
      if (hc > 0.5 && rng() < 0.12) dk.lerp(COL.violet, 0.8);
      b.tri(a, bb, c, tmp, TILE.white, undefined, dk);
      b.tri(a, c, e, tmp, TILE.white, undefined, dk);
    }
  }
  return b;
}

// ring-shaped, alpha-faded mesh around the shoreline (shallows + foam)
function buildRing(d, t0, t1, y, a0, a1, segs = 28, steps = 3) {
  const pos = [], col = [];
  const vert = (i, s) => {
    const th = (i / segs) * Math.PI * 2, R = shoreR(d, th), t = t0 + (t1 - t0) * (s / steps);
    return [Math.cos(th) * R * t, y, Math.sin(th) * R * t, 1, 1, 1, a0 + (a1 - a0) * (s / steps)];
  };
  const push = (v) => { pos.push(v[0], v[1], v[2]); col.push(v[3], v[4], v[5], v[6]); };
  for (let s = 0; s < steps; s++) for (let i = 0; i < segs; i++) {
    const A = vert(i, s), B = vert(i + 1, s), Cc = vert(i + 1, s + 1), D = vert(i, s + 1);
    push(A); push(B); push(Cc); push(A); push(Cc); push(D);
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute('color', new THREE.Float32BufferAttribute(col, 4));
  return g;
}

// ---------------------------------------------------------------------------
// Props
// ---------------------------------------------------------------------------
function spot(d, rng, tMin, tMax, hMin = 0.7, tries = 30) {
  for (let i = 0; i < tries; i++) {
    const th = rng() * Math.PI * 2, t = tMin + rng() * (tMax - tMin);
    const x = Math.cos(th) * shoreR(d, th) * t, z = Math.sin(th) * shoreR(d, th) * t;
    const h = terrainHeight(d, x, z);
    if (h >= hMin) return [x, h, z, th];
  }
  return null;
}

export function palm(A, B, D, x, y, z, rng, s = 1) {
  const lean = rng() * Math.PI * 2, lk = 0.18 + rng() * 0.22;
  const segs = 5;
  let px = x, pz = z, py = y - 0.2;
  for (let i = 0; i < segs; i++) {
    const r0 = 0.3 * s * (1 - (i / segs) * 0.45), r1 = 0.3 * s * (1 - ((i + 1) / segs) * 0.45);
    A.cyl(px, py, pz, r0, r1, 0.95 * s, 5, '#ffffff', TILE.bark, false);
    px += Math.cos(lean) * lk * s * (0.4 + i * 0.25);
    pz += Math.sin(lean) * lk * s * (0.4 + i * 0.25);
    py += 0.95 * s;
  }
  const n = 7;
  B.sway = true;   // the fronds move with the wind (psx.js sway)
  for (let i = 0; i < n; i++) {
    const a = (i / n) * Math.PI * 2 + rng() * 0.4;
    const dx = Math.cos(a), dz = Math.sin(a), sx = -dz, sz = dx, L = (2.3 + rng() * 0.6) * s;
    const base = [px, py, pz];
    const mid = [px + dx * L * 0.5 + sx * 0.8 * s, py + 0.55 * s, pz + dz * L * 0.5 + sz * 0.8 * s];
    const mid2 = [px + dx * L * 0.5 - sx * 0.8 * s, py + 0.55 * s, pz + dz * L * 0.5 - sz * 0.8 * s];
    const tip = [px + dx * L, py - 0.9 * s, pz + dz * L];
    B.tri(base, mid, tip, '#ffffff', TILE.leaf, [[0.5, 0], [0, 0.45], [0.5, 1]]);
    B.tri(base, tip, mid2, '#ffffff', TILE.leaf, [[0.5, 0], [0.5, 1], [1, 0.45]]);
  }
  B.sway = false;
  // the dark crown, by the island's ruin style (owner, 2026-11-23: "not everything purple orbs... it should look run down or scary")
  if (DSTYLE === 'abandoned') {   // dead: brown fronds hanging straight down, a few gone
    D.sway = true;   // they still move in the wind, hanging
    for (let i = 0; i < 6; i++) { if (hsh(x, z, i) < 0.3) continue; const a = (i / 6) * Math.PI * 2, dx = Math.cos(a), dz = Math.sin(a), L = 1.9 * s;
      D.tri([px, py, pz], [px + dx * 0.5 * s - dz * 0.3, py - 0.1 * s, pz + dz * 0.5 * s + dx * 0.3], [px + dx * 0.8 * s, py - L, pz + dz * 0.8 * s], '#7a6448', TILE.leaf, [[0.5, 0], [0, 0.5], [0.5, 1]]); }
    D.sway = false;
    if (hsh(x, z, 9) < 0.25) crow(D, px + 0.3 * s, py + 0.05, pz, hsh(x, z, 3) * 6);
    return;
  }
  if (DSTYLE === 'picked') {   // snapped off: a jagged stub, one frond left; often a crow on it
    D.cyl(px, py - 0.5 * s, pz, 0.26 * s, 0.1 * s, 0.6 * s, 4, '#4a3a2a', TILE.bark, false);
    D.tri([px, py - 0.3 * s, pz], [px + 0.3, py - 0.4 * s, pz + 0.2], [px + 0.5 * s, py - 1.8 * s, pz + 0.6 * s], '#5a4a34', TILE.leaf, [[0.5, 0], [0, 0.5], [0.5, 1]]);
    if (hsh(x, z, 9) < 0.55) crow(D, px, py + 0.12, pz, hsh(x, z, 3) * 6);
    return;
  }
  // wrong (the deepest water): bare, claw-like fronds + a glowing pod
  for (let i = 0; i < 5; i++) {
    const a = (i / 5) * Math.PI * 2 + rng() * 0.6;
    const dx = Math.cos(a), dz = Math.sin(a), L = (1.6 + rng() * 0.8) * s;
    const tip = [px + dx * L, py + 0.3 * s, pz + dz * L], mid = [px + dx * 0.6 * s - dz * 0.12, py + 0.9 * s, pz + dz * 0.6 * s + dx * 0.12];
    D.tri([px, py, pz], mid, tip, '#6a6070', TILE.bone, [[0.5, 0], [0, 0.5], [0.5, 1]]);
  }
  D.blob(px, py - 0.1, pz, 0.28 * s, 0.28 * s, 0.28 * s, '#ffffff', TILE.spore, 0.1, x + z);
}

// ---- house families (housefamilies.js; owner, 2026-11-27: "build the building variations you have shown me, but also apply it to the
// other buildings of each harbour"): every harbour is built in its region's family, its tavern, church, bell tower and warehouse too.
// ?houses=chattel|gable|bermuda|stilt shows one family everywhere (not in the full game). Outside harbours (showroom, concepts, the stilt
// huts of the wild islands, landmarks) the old kinds below still stand.
const HOUSE_FAMILY = (() => { try { const q = typeof window !== 'undefined' && window.__BUILD !== 'full' && new URLSearchParams(location.search).get('houses'); return ['chattel', 'gable', 'bermuda', 'stilt', 'classical'].includes(q) ? q : 'region'; } catch (e) { return 'region'; } })();
const FAMILY_BUILDINGS = new Set(['tavern', 'church', 'belltower', 'warehouse']);
const REGION_FAMILY = { home: 'chattel', free: 'chattel', crown: 'gable', lantern: 'bermuda', reef: 'stilt', drowned: 'classical' };   // the Drowned: a lost civilisation's marble (2026-11-28)
const kitFor = (d) => (d.id === '0,-1' && HOUSE_FAMILY === 'region' ? tamaKit() : null) || harbourKit(HOUSE_FAMILY === 'region' ? REGION_FAMILY[d.region] || 'chattel' : HOUSE_FAMILY, d.seed);
/** the Free Cays' windows after dark (owner, 2026-12-23: "Light lower windows"): their gables are plain, so the lamps show below. Two layers,
 *  drawn only at their hour: `early` goes out at bedtime (22), `late` burns on. None in the dark mood, nor where the people are gone. */
function litWindows(on, extra, guild = false) {   // guild: the Lantern Guild keeps every lamp burning from dusk to dawn (2026-12-23)
  const lamp = () => { const b = new Builder(); b.ambient = 1.05; b.grime = 0; return b; };   // flat and clean, so every pane counts as a light (psx.js glow)
  const early = lamp(), late = lamp(), home = (i) => !i.isDark && !i.landed && (i.plenty ?? 0) > -2 && i.tod, ph = (i) => villagePhase(i.tod.t * 24);
  if (guild) { const till = (i) => home(i) && i.tod.night > 0.35; (extra.states = extra.states || []).push({ b: early, when: till }); return { on, early, late: early }; }
  (extra.states = extra.states || []).push({ b: early, when: (i) => home(i) && ph(i) === 'evening' }, { b: late, when: (i) => home(i) && (ph(i) === 'evening' || ph(i) === 'night') });
  return { on, early, late };   // on: only houses built into this one are lit (not the ones that wait for a harbour's better days)
}
function familyHooks(kind) {
  return {
    bell(A, y, s = 1) {
      const bell = (b) => b.cyl(0, -0.75 * s, 0, 0.42 * s, 0.22 * s, 0.75 * s, 7, '#c8a040', TILE.glow, true);
      if (kind === 'belltower' && CUR_EXTRA && !CUR_EXTRA.bell) { const bb = new Builder(); bell(bb); CUR_EXTRA.bell = { b: bb, m: A.m.clone().multiply(new THREE.Matrix4().makeTranslation(0, y, 0)) }; }   // it swings at noon (systems/noonbell.js)
      else { A.push(0, y, 0); bell(A); A.pop(); }
    },
    flag: CUR_FLAG ? (A, x, y, z) => flagCloth(A, x, y, z, Math.PI / 2, CUR_FLAG, 0.5) : null,
  };
}
function house(A, B, x, y, z, ry, rng) {
  const w = 3.2 + rng() * 1.4, dep = 3 + rng() * 1.2, h = 2.1 + rng() * 0.9;
  let wall = pickCol(rng, WALLS), roof = pickCol(rng, ROOFS);
  if (PAINT) { if (PAINT.walls) wall = pickCol(rng, PAINT.walls); if (PAINT.roofs) roof = pickCol(rng, PAINT.roofs); if (PAINT.wall) wall = PAINT.wall; if (PAINT.roof) roof = PAINT.roof; }
  if (FIN) { wall = finCol(FIN.walls, wall); roof = finCol(FIN.roofs, roof); }
  A.push(x, y, z, ry);
  A.box(0, 0, 0, w, h, dep, wall, TILE.wall, TILE.white);
  const rh = 1.4 + rng() * 0.5;
  A.gable(0, h, 0, w + 0.6, rh, dep + 0.6, roof, TILE.roof, wall);
  A.box(w * 0.28, h + 0.9, -dep * 0.2, 0.55, 1.1, 0.55, '#a89a88', TILE.stone);
  A.box(-w * 0.2, 0, dep / 2 + 0.01, 0.95, 1.8, 0.12, '#7a4e2c', TILE.planks);
  A.box(-w * 0.2, -0.05, dep / 2 + 0.35, 1.2, 0.18, 0.7, '#8a8070', TILE.stone);            // doorstep
  for (const sx of [-1, 1]) A.box(sx * (w / 2 - 0.35), 0.95, dep / 2 + 0.03, 0.5, 0.78, 0.05, '#4a7a6a', TILE.planks); // shutters
  A.box(-w / 2 + 0.3, 0.9, dep / 2 + 0.12, 0.9, 0.18, 0.28, '#6b4a2e', TILE.planks);          // window box
  A.blob(-w / 2 + 0.3, 1.12, dep / 2 + 0.12, 0.38, 0.14, 0.12, '#4a8a38', TILE.white, 0.3, 3);
  if (rng() < 0.7) barrel(A, w * 0.42, 0, dep / 2 + 0.55, 0.9);
  if (rng() < 0.5) crateBox(A, -w * 0.46, 0, dep / 2 + 0.6, rng() * 3, 0.8);
  A.box(w / 2 + 0.02, 0.2, -dep * 0.25, 0.05, h - 0.2, 0.18, '#5a6a6a', TILE.stone);            // drainpipe
  A.blob(w * 0.12, h + 1.15, dep * 0.1, 0.45, 0.05, 0.4, '#8a5a3a', TILE.roof, 0.25, 6);       // patched tiles
  A.blob(-w * 0.3, h + 0.7, -dep * 0.12, 0.5, 0.06, 0.4, '#6a8a4a', TILE.white, 0.3, 8);       // moss
  if (FIN) finishHouse(A, { w, dep, h, rh, roof, door: [-w * 0.2, 0.95, 1.8], wins: [w / 2 - 0.6], winY: 0.75, chim: [w * 0.28, h + 2.0, -dep * 0.2, 0.55], x, z });
  A.pop();
  if (rng() < 0.6) { // flag pole + pennant (only while it is still a happy town)
    B.push(x, y + h + 1.4, z, ry);
    B.box(0, 0, 0, 0.1, 2.2, 0.1, '#6b4a2e', TILE.bark);
    B.tri([0, 2.2, 0], [0, 1.6, 0], [0.9, 1.9, 0.5], pickCol(rng, ROOFS), TILE.flag);
    B.pop();
  }
}

// ---- villagers: six low-poly looks. Feet at y, facing +z (local), about 1.6 tall.
// people are a bit smaller than real life next to the chunky houses: an adult is ~1.4 units, a door ~1.8
export const VSCALE = 0.74;
export const VILLAGERS = ['fisher', 'market', 'oldsalt', 'child', 'docker', 'harbourmaster'];
export function villager(b, x, y, z, ry, rng, kind = pickCol(rng, VILLAGERS)) {
  if (blocked(b, x, y, z)) return;
  if (NO_CHILD && kind === 'child') kind = 'oldsalt';
  const skin = pickCol(rng, SKINS), shirt = pickCol(rng, SHIRTS);
  b.push(x, y, z, ry, (kind === 'child' ? 0.68 : 1) * VSCALE);
  const legs = (col) => { for (const sx of [-0.12, 0.12]) b.box(sx, 0, 0, 0.16, 0.55, 0.18, col, TILE.white); };
  const arms = (col, lift = 0) => { for (const sx of [-1, 1]) { b.push(sx * 0.32, 1.12, 0, 0, 1, 1, 1, lift, sx * 0.18); b.box(0, -0.5, 0, 0.13, 0.5, 0.14, col, TILE.white); b.pop(); } };
  const head = (r = 0.2) => b.blob(0, 1.38, 0, r, r * 1.1, r, skin, TILE.white, 0.05, x * 7 + z);
  switch (kind) {
    case 'fisher': // striped shirt, rolled trousers, a wide straw hat and a rod
      legs('#4a5a7a');
      b.cyl(0, 0.55, 0, 0.27, 0.24, 0.3, 6, '#f4f0e6', TILE.white, false);
      b.cyl(0, 0.85, 0, 0.24, 0.22, 0.3, 6, '#3c78c8', TILE.white, true);
      arms(skin); head();
      b.cyl(0, 1.5, 0, 0.5, 0.48, 0.05, 7, '#e8d08a', TILE.rope, true);
      b.cyl(0, 1.55, 0, 0.22, 0.12, 0.18, 6, '#d8c078', TILE.rope, true);
      b.push(0.34, 0.75, 0.15, 0, 1, 1, 1, -0.9, -0.15); b.cyl(0, 0, 0, 0.03, 0.02, 2.2, 3, '#6b4a2e', TILE.bark, false); b.pop();
      break;
    case 'market': // long skirt, headscarf, a basket of fruit on her head
      b.cyl(0, 0, 0, 0.42, 0.24, 0.8, 7, shirt, TILE.white, false);
      b.cyl(0, 0.8, 0, 0.24, 0.2, 0.42, 6, '#f4ecd8', TILE.white, true);
      arms(skin, -0.3); head();
      b.blob(0, 1.46, -0.04, 0.23, 0.19, 0.24, pickCol(rng, ROOFS), TILE.white, 0.06, 2);
      b.cyl(0, 1.62, 0, 0.32, 0.36, 0.22, 7, '#a8783c', TILE.rope, true);
      for (let i = 0; i < 3; i++) b.blob(-0.12 + i * 0.12, 1.88, (i % 2) * 0.08 - 0.04, 0.1, 0.1, 0.1, pickCol(rng, ['#f0c030', '#e85a3a', '#5ec45a']), TILE.white, 0.05, i);
      break;
    case 'oldsalt': // long dark coat, white beard, tricorn hat, a cane, a little stooped
      legs('#3a3036');
      b.push(0, 0, 0, 0, 1, 1, 1, 0.12);
      b.cyl(0, 0.35, 0, 0.3, 0.25, 0.9, 6, '#2c3448', TILE.white, true);
      for (const yy of [0.75, 0.95]) b.box(0.08, yy, 0.27, 0.05, 0.05, 0.03, '#ffffff', TILE.glow);
      arms('#2c3448'); head(0.19);
      b.blob(0, 1.24, 0.12, 0.15, 0.16, 0.08, '#e8e4dc', TILE.white, 0.1, 5);
      b.cyl(0, 1.52, 0, 0.36, 0.3, 0.16, 3, '#1e1a1e', TILE.white, true);
      b.pop();
      b.cyl(0.42, 0, 0.12, 0.03, 0.03, 1.0, 3, '#6b4a2e', TILE.bark, false);
      break;
    case 'child': // big head, bright shirt, messy hair (drawn at 0.68 scale)
      legs('#8a6a4a');
      b.cyl(0, 0.55, 0, 0.26, 0.22, 0.6, 6, shirt, TILE.white, true);
      arms(skin, -0.5);
      b.blob(0, 1.42, 0, 0.27, 0.29, 0.27, skin, TILE.white, 0.05, 9);
      b.blob(0, 1.6, -0.05, 0.26, 0.14, 0.25, pickCol(rng, ['#3a2210', '#8a5a2a', '#e0c070']), TILE.white, 0.35, 10);
      break;
    case 'docker': // broad, sleeves rolled, red bandana, a crate on the shoulder
      legs('#5a4a3a');
      b.cyl(0, 0.55, 0, 0.34, 0.28, 0.62, 6, '#c8b090', TILE.white, true);
      arms(skin, -1.2); head();
      b.blob(0, 1.5, 0, 0.21, 0.1, 0.21, '#c83a2a', TILE.white, 0.05, 3);
      b.push(0.36, 1.2, 0, 0.3); b.box(0, 0, 0, 0.55, 0.45, 0.5, '#a07040', TILE.planks); b.pop();
      break;
    default: // harbourmaster: blue coat with brass buttons, peaked cap, the harbour ledger under one arm
      legs('#2a2a3a');
      b.cyl(0, 0.5, 0, 0.3, 0.26, 0.75, 6, '#2a4a7a', TILE.white, true);
      for (const yy of [0.7, 0.9, 1.1]) b.box(0, yy, 0.27, 0.06, 0.06, 0.03, '#ffffff', TILE.glow);
      arms('#2a4a7a'); head();
      b.cyl(0, 1.52, 0, 0.22, 0.24, 0.14, 7, '#1e2a3e', TILE.white, true);
      b.box(0, 1.52, 0.2, 0.36, 0.04, 0.16, '#141a26', TILE.white);
      b.box(-0.38, 0.85, 0.06, 0.08, 0.36, 0.28, '#7a2a20', TILE.planks);
  }
  b.pop();
}


// ---- village life by the hour. Each harbour has crowds for dawn, day, evening, night (and siesta for sleepy
// villages); only the current one is shown. `lively` (0..1, from the seed) scales how many people there are.
export function villagePhase(hour, sleepy) {
  if (hour >= 22 || hour < 5) return 'night';
  if (hour < 8) return 'dawn';
  if (hour < 18) return sleepy && hour >= 12 && hour < 15 ? 'siesta' : 'day';
  return 'evening';
}
/** set while a drawn harbour's people are placed: false where nobody can stand (a wall, the air over a cliff) */
let CUR_CLEAR = null;
const CLEAR_AT = new THREE.Vector3(), blocked = (b, x, y, z) => { if (!CUR_CLEAR) return false; CLEAR_AT.set(x, y, z).applyMatrix4(b.m); return !CUR_CLEAR(CLEAR_AT.x, CLEAR_AT.y, CLEAR_AT.z); };
function marketStall(b, x, y, z, ry, rng) {
  if (blocked(b, x, y, z)) return;
  b.push(x, y, z, ry);
  for (const [sx, sz] of [[-0.9, -0.5], [0.9, -0.5], [-0.9, 0.5], [0.9, 0.5]]) b.box(sx, 0, sz, 0.1, 1.8, 0.1, '#6b4a2e', TILE.bark);
  b.box(0, 0, 0.45, 1.9, 0.75, 0.5, '#9a6a3a', TILE.planks);
  const awn = pickCol(rng, ROOFS);
  b.push(0, 1.85, 0, 0, 1, 1, 1, 0.25); b.box(0, 0, 0, 2.1, 0.08, 1.5, awn, TILE.flag); b.pop();
  for (let i = 0; i < 5; i++) b.blob(-0.7 + i * 0.35, 0.86, 0.45 + (i % 2) * 0.1, 0.13, 0.11, 0.13, pickCol(rng, ['#f0c030', '#e85a3a', '#5ec45a', '#8a5a30', '#f4a040']), TILE.white, 0.05, i);
  b.pop();
}
function hammockSleeper(b, x, y, z, ry, rng) {
  b.push(x, y, z, ry);
  for (const sx of [-1.4, 1.4]) b.cyl(sx, 0, 0, 0.12, 0.1, 1.6, 4, '#6b4a2e', TILE.bark);
  b.quad([-1.3, 1.1, -0.35], [1.3, 1.1, -0.35], [1.0, 0.75, 0.35], [-1.0, 0.75, 0.35], '#d8b878', TILE.rope);
  b.push(0, 0.95, 0, Math.PI / 2, 1, 1, 1, 0, Math.PI / 2 - 0.1); villager(b, 0, -0.75, 0, 0, rng, pickCol(rng, ['fisher', 'oldsalt', 'docker'])); b.pop();
  b.pop();
}
function lanternMan(b, x, y, z, ry, rng) {
  villager(b, x, y, z, ry, rng, 'oldsalt');
  b.push(x, y, z, ry); b.box(0.36, 0.55, 0.12, 0.05, 0.3, 0.05, '#3a3036', TILE.stone); b.box(0.36, 0.36, 0.12, 0.14, 0.17, 0.14, '#ffd890', TILE.glow); b.pop();
}
// ---- house kinds (all face +z local, base at y)
export const HOUSES = ['cottage', 'townhouse', 'stilt', 'round', 'tavern', 'warehouse', 'belltower', 'colonial', 'planter', 'thatch', 'church'];
// the Caribbean palette (colonial towns, as in the old pirate games): warm terracotta, palm thatch, pastel and whitewashed walls, bright shutters
const TERRACOTTA = ['#c8643a', '#b8503a', '#d27a3a', '#a84a32'], THATCH = ['#c8a860', '#b89850', '#d8b868', '#a88a48'], SHUTTERS = ['#3f8a6a', '#3c78c8', '#b83a2e', '#2f9a8a', '#e8c060'];
/** the life in front of a house: a bush or two with flowers, a bench, a hen, a lantern; seeded so no two doors look alike */
function yard(A, rng, w, dep, sx = 1) {
  const fz = dep / 2 + 1.5;
  if (rng() < 0.7) { A.blob(sx * (w / 2 + 0.5), 0.35, fz - 0.6, 0.5, 0.4, 0.5, '#3f8a38', TILE.white, 0.3, 4); for (let i = 0; i < 3; i++) A.blob(sx * (w / 2 + 0.5) + (i - 1) * 0.25, 0.7, fz - 0.6 + (i % 2) * 0.2, 0.13, 0.13, 0.13, pickCol(rng, ['#e8509a', '#f0c030', '#e85a3a', '#ffffff']), TILE.white, 0.05, i); }
  if (rng() < 0.4) { A.box(-sx * (w * 0.25), 0.2, fz + 0.2, 1.3, 0.12, 0.5, '#6b4a2e', TILE.planks); A.box(-sx * (w * 0.25) - 0.5, 0, fz + 0.2, 0.14, 0.2, 0.4, '#5a3e24', TILE.bark); A.box(-sx * (w * 0.25) + 0.5, 0, fz + 0.2, 0.14, 0.2, 0.4, '#5a3e24', TILE.bark); }
  if (rng() < 0.35) { A.blob(sx * 0.2, 0.25, fz + 0.9, 0.22, 0.18, 0.28, '#f4f0e4', TILE.white, 0.2, 2); A.box(sx * 0.2, 0.36, fz + 1.08, 0.1, 0.1, 0.1, '#c83a2a', TILE.white); }   // a hen
  if (rng() < 0.3) { A.box(-sx * (w / 2 + 0.3), 0.0, dep / 2 - 0.1, 0.2, 2.0, 0.2, '#3a3036', TILE.bark); A.box(-sx * (w / 2 + 0.3), 1.95, dep / 2 - 0.1, 0.2, 0.22, 0.2, '#ffd890', TILE.glow); }   // a lantern post
}
export function houseKind(A, B, x, y, z, ry, rng, kind) {
  let wall = pickCol(rng, WALLS), roof = pickCol(rng, ROOFS);
  if (PAINT) { if (PAINT.walls) wall = pickCol(rng, PAINT.walls); if (PAINT.roofs) roof = pickCol(rng, PAINT.roofs); if (PAINT.wall) wall = PAINT.wall; if (PAINT.roof) roof = PAINT.roof; }
  if (CUR_KIT) { recordSpot(CUR_EXTRA, x, y, z, ry, kind, CUR_KIT.fam); A.push(x, y, z, ry); if (FAMILY_BUILDINGS.has(kind)) familyBuilding(A, CUR_KIT, kind, x, z, familyHooks(kind)); else familyHouse(A, CUR_KIT, x, z); A.pop(); return; }   // the harbour's family (housefamilies.js)
  if (kind === 'cottage') return house(A, B, x, y, z, ry, rng);
  if (FIN) { wall = finCol(FIN.walls, wall); roof = finCol(FIN.roofs, roof); }
  A.push(x, y, z, ry);
  switch (kind) {
    case 'townhouse': { // two storeys, a trim band, a balcony with railings
      const w = 3.2, dep = 3, h = 4.3;
      A.box(0, 0, 0, w, h, dep, wall, TILE.wall, TILE.white);
      A.box(0, 2.1, 0, w + 0.1, 0.18, dep + 0.1, '#7a5a3a', TILE.planks);
      A.gable(0, h, 0, w + 0.5, 1.5, dep + 0.5, roof, TILE.roof, wall);
      A.box(0, 2.15, dep / 2 + 0.45, w * 0.7, 0.12, 0.9, '#6b4a2e', TILE.planks);
      for (let i = 0; i < 5; i++) A.box(-w * 0.33 + i * w * 0.165, 2.27, dep / 2 + 0.86, 0.07, 0.55, 0.07, '#5a3a20', TILE.bark);
      A.box(0, 2.78, dep / 2 + 0.86, w * 0.7, 0.07, 0.07, '#5a3a20', TILE.bark);
      A.box(0.6, 0, dep / 2 + 0.01, 0.9, 1.85, 0.1, '#5a3a20', TILE.planks);
      A.box(-w * 0.25, h + 0.8, 0, 0.5, 1.2, 0.5, '#a89a88', TILE.stone);
      if (FIN) finishHouse(A, { w, dep, h, rh: 1.5, roof, door: [0.6, 0.9, 1.85], wins: [-0.8], winY: 0.75, chim: [-w * 0.25, h + 2.0, 0, 0.5], x, z });
      break;
    }
    case 'stilt': { // a fisher's house up on posts, with a ladder and a net
      for (const [sx, sz] of [[-1.3, -1.1], [1.3, -1.1], [-1.3, 1.1], [1.3, 1.1]]) A.cyl(sx, -1.0, sz, 0.12, 0.1, 2.3, 4, '#6b4a2e', TILE.bark);
      A.box(0, 1.2, 0.3, 3.2, 0.16, 3.4, '#8a6238', TILE.planks);
      A.box(0, 1.36, 0, 2.6, 1.8, 2.4, wall, TILE.wall, TILE.white);
      A.gable(0, 3.16, 0, 3.0, 1.2, 2.8, roof, TILE.roof, wall);
      for (const sx of [-0.3, 0.3]) A.box(sx, -0.1, 1.95, 0.08, 1.45, 0.08, '#5a3a20', TILE.bark);
      for (let i = 0; i < 4; i++) A.box(0, 0.1 + i * 0.33, 1.95, 0.66, 0.06, 0.06, '#5a3a20', TILE.bark);
      A.quad([1.6, 1.36, 0.8], [1.6, 1.36, -0.8], [1.6, 0.2, -0.6], [1.6, 0.3, 0.7], '#c8c0a0', TILE.rope);
      break;
    }
    case 'colonial': { // a low whitewashed house with a hipped terracotta roof and a veranda
      const w = 3.6 + rng() * 1.2, dep = w - 0.4 + rng() * 0.8, h = 2.2 + rng() * 0.5, rf = finCol(FIN && FIN.roofs, PAINT && PAINT.roofs ? roof : pickCol(rng, TERRACOTTA)), sh = pickCol(rng, SHUTTERS);
      A.box(0, 0, 0, w, h, dep, wall, TILE.wall, TILE.white);
      A.push(0, h, 0, Math.PI / 4); A.cyl(0, 0, 0, Math.max(w, dep) * 0.78 + 0.5, 0.2, 1.6 + rng() * 0.5, 4, rf, TILE.roof, false); A.pop();
      A.box(0, 0, dep / 2 + 0.9, w + 0.4, 0.22, 1.7, '#8a6238', TILE.planks);            // the veranda floor
      for (const sx of [-1, 0, 1]) A.box(sx * (w / 2 + 0.1), 0.2, dep / 2 + 1.55, 0.22, 2.0, 0.22, '#f4f0e4', TILE.bark);
      A.box(0, 2.2, dep / 2 + 0.9, w + 0.7, 0.2, 1.9, rf, TILE.roof);                    // its little roof
      A.box(0, 0.22, dep / 2 + 0.01, 0.95, 1.8, 0.1, '#5a3a20', TILE.planks);
      for (const sx of [-1, 1]) { A.box(sx * w * 0.3, 1.0, dep / 2 + 0.03, 0.6, 0.8, 0.08, '#2a2a3a', TILE.white); A.box(sx * w * 0.3 - 0.45, 1.0, dep / 2 + 0.06, 0.2, 0.8, 0.08, sh, TILE.planks); A.box(sx * w * 0.3 + 0.45, 1.0, dep / 2 + 0.06, 0.2, 0.8, 0.08, sh, TILE.planks); }
      A.box(w * 0.28, h + 0.7, -dep * 0.2, 0.5, 1.1, 0.5, '#a89a88', TILE.stone);
      if (FIN) finishHouse(A, { w, dep, h, roof: rf, door: [0, 0.95, 1.8, 0.22], wins: [-w * 0.3, w * 0.3], winY: 0.72, chim: [w * 0.28, h + 1.8, -dep * 0.2, 0.5], porch: dep / 2 + 1.75, x, z });
      yard(A, rng, w, dep, rng() < 0.5 ? 1 : -1);
      break;
    }
    case 'planter': { // a planter's house: stone ground floor, a shuttered upper storey with a balcony, a big hipped roof
      const w = 4.4 + rng() * 1.0, dep = 3.8 + rng() * 0.6, rf = finCol(FIN && FIN.roofs, PAINT && PAINT.roofs ? roof : pickCol(rng, TERRACOTTA)), sh = pickCol(rng, SHUTTERS);
      A.box(0, 0, 0, w, 2.3, dep, '#d8d0c0', TILE.stone, TILE.stone);
      A.box(0, 2.3, 0, w - 0.3, 2.1, dep - 0.3, wall, TILE.wall, TILE.white);
      A.box(0, 2.25, dep / 2 + 0.55, w + 0.2, 0.2, 1.1, '#8a6238', TILE.planks);          // balcony
      for (let i = 0; i < 6; i++) A.box(-w / 2 + 0.2 + i * (w - 0.4) / 5, 2.45, dep / 2 + 1.05, 0.2, 0.9, 0.2, '#f4f0e4', TILE.bark);
      A.box(0, 3.35, dep / 2 + 1.05, w, 0.2, 0.2, '#f4f0e4', TILE.bark);
      A.push(0, 4.4, 0, Math.PI / 4); A.cyl(0, 0, 0, Math.max(w, dep) * 0.76 + 0.5, 0.2, 2.0, 4, rf, TILE.roof, false); A.pop();
      A.box(0, 0, dep / 2 + 0.01, 1.2, 1.9, 0.1, '#5a3a20', TILE.planks);
      for (const sx of [-1, 1]) { A.box(sx * w * 0.32, 0.9, dep / 2 + 0.03, 0.7, 0.9, 0.08, '#2a2a3a', TILE.white); for (const o of [-0.5, 0.5]) A.box(sx * w * 0.32 + o, 3.1, dep / 2 - 0.1, 0.2, 1.0, 0.08, sh, TILE.planks); }
      A.box(-w * 0.28, 5.2, -dep * 0.15, 0.55, 1.3, 0.55, '#a89a88', TILE.stone);
      if (FIN) finishHouse(A, { w: w - 0.3, dep: dep - 0.3, h: 4.4, h0: 2.3, roof: rf, door: [0, 1.2, 1.9], wins: [-w * 0.32, w * 0.32], winY: 0.66, winZ: dep / 2, chim: [-w * 0.28, 6.5, -dep * 0.15, 0.55], noPlinth: true, x, z });
      yard(A, rng, w, dep, rng() < 0.5 ? 1 : -1);
      break;
    }
    case 'thatch': { // a palm-thatch cottage: low walls, a steep overhanging roof, a porch, nets and crabpots
      const w = 3.0 + rng() * 1.0, dep = 3.4 + rng() * 1.2, th = pickCol(rng, THATCH);
      A.box(0, 0, 0, w, 1.7, dep, wall, TILE.wall, TILE.white);
      A.gable(0, 1.7, 0, w + 1.2, 2.2, dep + 1.0, th, TILE.rope, wall);
      A.box(-w * 0.2, 0, dep / 2 + 0.01, 0.9, 1.5, 0.1, '#5a3a20', TILE.planks);
      A.box(w * 0.28, 0.9, dep / 2 + 0.03, 0.6, 0.6, 0.08, '#2a2a3a', TILE.white);
      A.box(0, 0, dep / 2 + 0.7, w * 0.8, 0.18, 1.0, '#8a6238', TILE.planks);
      for (const sx of [-1, 1]) A.box(sx * w * 0.38, 0, dep / 2 + 1.1, 0.2, 1.7, 0.2, '#5a3e24', TILE.bark);
      if (rng() < 0.6) A.cyl(w / 2 + 0.5, 0, 0.2, 0.35, 0.3, 0.6, 6, '#c8a860', TILE.rope, true);   // a crab pot
      if (FIN) finishHouse(A, { w, dep, h: 1.7, rh: 2.2, roof: th, thatch: true, door: [-w * 0.2, 0.9, 1.5], wins: [w * 0.28], winY: 0.66, porch: dep / 2 + 1.25, x, z });
      yard(A, rng, w, dep, rng() < 0.5 ? 1 : -1);
      break;
    }
    case 'church': { // a white church, a terracotta roof, a bell tower with a small spire at the front
      A.box(0, 0, 0, 3.6, 3.0, 6.2, '#f6f2ea', TILE.wall, TILE.white);
      A.gable(0, 3.0, 0, 4.2, 1.8, 6.8, pickCol(rng, TERRACOTTA), TILE.roof, '#f6f2ea');
      A.box(0, 0, 3.6, 2.2, 5.6, 2.2, '#f6f2ea', TILE.wall, TILE.white);
      for (const [sx, sz] of [[-0.8, -0.8], [0.8, -0.8], [-0.8, 0.8], [0.8, 0.8]]) A.box(sx, 5.6, 3.6 + sz, 0.26, 1.3, 0.26, '#e8e0d0', TILE.stone);
      A.cyl(0, 5.8, 3.6, 0.32, 0.2, 0.6, 7, '#c8a040', TILE.glow, true);
      A.cyl(0, 6.9, 3.6, 1.6, 0, 1.9, 4, '#b8503a', TILE.roof, false);
      A.box(0, 8.7, 3.6, 0.2, 0.9, 0.2, '#f4e8c0', TILE.stone); A.box(0, 9.1, 3.6, 0.6, 0.2, 0.2, '#f4e8c0', TILE.stone);
      A.box(0, 0, 4.72, 1.0, 2.0, 0.1, '#5a3a20', TILE.planks);
      if (CUR_FLAG) flagCloth(A, 0, 9.4, 3.6, Math.PI / 2, CUR_FLAG, 0.5);   // the faction's flag over the town
      break;
    }
    case 'round': { // a round hut with a thatched cone roof
      A.cyl(0, 0, 0, 1.7, 1.6, 1.8, 8, '#d8b888', TILE.wall, false);
      A.cyl(0, 1.75, 0, 2.2, 0, 1.9, 8, '#c8a860', TILE.rope, false);
      A.cyl(0, 3.5, 0, 0.18, 0.06, 0.5, 4, '#6b4a2e', TILE.bark, false);
      A.box(0, 0, 1.58, 0.8, 1.35, 0.12, '#5a3a20', TILE.planks);
      break;
    }
    case 'tavern': { // big, warm, a hanging sign, barrels and lanterns by the door
      const w = 5.2, dep = 3.8, h = 2.7;
      A.box(0, 0, 0, w, h, dep, wall, TILE.wall, TILE.white);
      A.gable(0, h, 0, w + 0.6, 1.7, dep + 0.6, '#8a3a2a', TILE.roof, wall);
      A.box(0, 0, dep / 2 + 0.01, 1.2, 1.8, 0.12, '#5a3a20', TILE.planks);
      A.box(w / 2 + 0.2, 1.4, dep / 2 - 0.2, 0.1, 1.6, 0.1, '#5a3a20', TILE.bark);
      A.box(w / 2 + 0.7, 2.6, dep / 2 - 0.2, 1.0, 0.08, 0.08, '#5a3a20', TILE.bark);
      A.box(w / 2 + 0.75, 1.95, dep / 2 - 0.2, 0.8, 0.6, 0.08, '#e8c060', TILE.flag);
      for (const sx of [-0.9, 0.9]) A.box(sx, 1.9, dep / 2 + 0.1, 0.16, 0.2, 0.16, '#ffd890', TILE.glow);
      barrel(A, -w / 2 + 0.6, 0, dep / 2 + 0.6, 1); barrel(A, -w / 2 + 1.4, 0, dep / 2 + 0.7, 0.9); barrel(A, -w / 2 + 1.0, 0.85, dep / 2 + 0.65, 0.8);
      A.box(w * 0.2, 0, dep / 2 + 0.8, 1.6, 0.45, 0.4, '#6b4a2e', TILE.planks);
      A.box(-w * 0.3, h + 1.0, -dep * 0.2, 0.6, 1.3, 0.6, '#a89a88', TILE.stone);
      if (FIN) finishHouse(A, { w, dep, h, rh: 1.7, roof: '#8a3a2a', door: [0, 1.2, 1.8], wins: [1.75], winY: 0.75, chim: [-w * 0.3, h + 2.3, -dep * 0.2, 0.6], tavern: true, x, z });
      break;
    }
    case 'warehouse': { // long and low, a wide door, crates stacked outside
      const w = 3.2, dep = 6.2, h = 2.6;
      A.box(0, 0, 0, w, h, dep, '#b89a78', TILE.planks, TILE.planks);
      A.gable(0, h, 0, w + 0.5, 0.9, dep + 0.4, '#6a5a4a', TILE.roof, '#9a7a58');
      A.box(0, 0, dep / 2 + 0.01, 1.9, 2.0, 0.12, '#3a2a1c', TILE.planks);
      crateBox(A, w / 2 + 0.6, 0, dep / 2 - 0.5, 0.3); crateBox(A, w / 2 + 0.6, 0.85, dep / 2 - 0.4, 1.1, 0.8); crateBox(A, w / 2 + 0.7, 0, dep / 2 - 1.6, 0.8);
      if (FIN) finishHouse(A, { w, dep, h, rh: 0.9, roof: '#6a5a4a', door: [0, 1.9, 2.0], wins: [], plank: true, x, z });
      break;
    }
    default: { // belltower: a stone tower, an open belfry and a bell
      A.box(0, 0, 0, 1.8, 5.2, 1.8, '#d8d0c0', TILE.stone, TILE.stone);
      for (const [sx, sz] of [[-0.75, -0.75], [0.75, -0.75], [-0.75, 0.75], [0.75, 0.75]]) A.box(sx, 5.2, sz, 0.25, 1.4, 0.25, '#c8c0b0', TILE.stone);
      A.cyl(0, 6.6, 0, 1.45, 0, 1.6, 4, roof, TILE.roof, false);
      if (CUR_EXTRA && !CUR_EXTRA.bell) {   // Tama's bell is its own mesh, hung from its crown, so it can swing at noon (task L3; systems/noonbell.js)
        const bb = new Builder(); bb.cyl(0, -0.75, 0, 0.42, 0.22, 0.75, 7, '#c8a040', TILE.glow, true);
        CUR_EXTRA.bell = { b: bb, m: A.m.clone().multiply(new THREE.Matrix4().makeTranslation(0, 6.2, 0)) };
      } else A.cyl(0, 5.45, 0, 0.42, 0.22, 0.75, 7, '#c8a040', TILE.glow, true);
      A.box(0, 0, 0.91, 0.8, 1.5, 0.1, '#5a3a20', TILE.planks);
      if (FIN) { A.box(0, -0.05, 0, 2.1, 0.5, 2.1, FIN.plinth, TILE.stone); A.box(0, 4.95, 0, 2.05, 0.28, 2.05, FIN.trim, TILE.white); doorFrame(A, 0, 0.8, 1.5, 0, 0.9); }
    }
  }
  A.pop();
}



function monolith(D, x, y, z, h = 3.2, w = 0.9) {
  if (DSTYLE === 'abandoned') {   // a driftwood marker, leaning, a rag tied on
    D.push(x, y - 0.2, z, hsh(x, z, 1) * 6, 1, 1, 1, 0.18, 0.1); D.box(0, 0, 0, 0.18, h * 0.6, 0.18, '#8a7a62', TILE.bark); D.box(0, h * 0.42, 0, 0.9, 0.14, 0.14, '#8a7a62', TILE.bark); D.box(0.25, h * 0.3, 0.1, 0.3, 0.5, 0.04, '#6a5a4a', TILE.white); D.pop();
    return;
  }
  if (DSTYLE === 'picked') {   // a cairn of flat stones, too neat
    for (let k = 0; k < 5; k++) D.blob(x, y - 0.1 + k * 0.42 * w, z, w * (1.1 - k * 0.16), 0.24 * w, w * (1.0 - k * 0.15), k % 2 ? '#8a8478' : '#a09a8c', TILE.stone, 0.2, k + 3);
    return;
  }
  D.cyl(x, y - 0.3, z, w, w * 0.62, h, 4, '#ffffff', TILE.void, true);
}
/** a crow, sitting (the dark islands; owner, 2026-11-23: the birds slowly appear) */
function crow(D, x, y, z, ry) {
  D.push(x, y, z, ry);
  D.box(0, 0, 0, 0.22, 0.2, 0.42, '#141016'); D.box(0, 0.16, -0.22, 0.16, 0.16, 0.16, '#141016'); D.box(0, 0.17, -0.34, 0.05, 0.05, 0.12, '#5a5a5a'); D.box(0, 0.04, 0.28, 0.12, 0.05, 0.22, '#141016');
  D.pop();
}
// the dark mood's ruin style per island (by its dread, with a seeded chance of the neighbouring style, so no two waters look alike):
// abandoned (first dark): dead palms, a collapsed lean-to, a holed boat, rags on a line, empty nets, driftwood markers;
// picked (deeper): snapped palms with crows, a bleached ribcage, a ring of stakes, cairns, burnt stumps;
// wrong (the deepest): the old look (claw fronds, glowing pods and caps, black monoliths). Only there are things lit.
let DSTYLE = 'wrong';
const hsh = (x, z, k) => { const v = Math.sin(x * 12.9898 + z * 78.233 + k * 37.719) * 43758.5453; return v - Math.floor(v); };
export function darkStyle(d) {
  const k = d.dread || 0, u = hsh(d.x, d.z, 5);
  const base = k < 0.62 ? 0 : k < 0.82 ? 1 : 2, nb = u < 0.15 ? base - 1 : u > 0.75 ? base + 1 : base;
  return ['abandoned', 'picked', 'wrong'][Math.max(0, Math.min(2, nb))];
}
/** the run-down things on a dark island, from its own random stream (so the island's bright layout never moves) */
function darkRuins(d, D) {
  if (DSTYLE === 'wrong') return;
  const rng = mulberry32(d.seed * 131 + 17), at = (t0, t1, h) => spot(d, rng, t0, t1, h);
  if (DSTYLE === 'abandoned') {
    { const p = at(0.3, 0.7, 0.6); if (p) { D.push(p[0], p[1], p[2], rng() * 6);   // a lean-to, fallen in
      D.push(-1, 0, 0, 0, 1, 1, 1, 0, 0.5); D.box(0, 0, 0, 0.16, 2.0, 0.16, '#6a5a42', TILE.bark); D.pop(); D.box(1, 0, 0.8, 0.16, 1.3, 0.16, '#6a5a42', TILE.bark);
      D.push(0, 0.6, 0, 0, 1, 1, 1, 0.1, 0.55); D.box(0, 0, 0, 2.6, 0.08, 2.2, '#7a6a50', TILE.planks); D.pop(); D.pop(); } }
    { const p = at(0.85, 0.97, 0.1); if (p) { D.push(p[0], p[1] - 0.2, p[2], rng() * 6, 1, 1, 1, 0.1, 0.45);   // a boat on its side, holed
      D.box(0, 0, 0, 1.2, 0.5, 3.2, '#5a4230', TILE.planks); D.box(0.62, 0.15, 0.3, 0.06, 0.3, 0.8, '#0c0806'); D.pop(); } }
    if (rng() < 0.7) { const p = at(0.4, 0.8, 0.5); if (p) { D.push(p[0], p[1], p[2], rng() * 6);   // rags on a line between two poles
      for (const sx of [-1.6, 1.6]) D.box(sx, 0, 0, 0.12, 1.8, 0.12, '#6a5a42', TILE.bark);
      D.box(0, 1.65, 0, 3.2, 0.03, 0.03, '#8a7a62'); for (const k of [-0.9, 0.1, 0.8]) D.box(k, 1.2, 0, 0.45, 0.6 + rng() * 0.3, 0.03, k > 0 ? '#7a6a5a' : '#8a7058', TILE.white); D.pop(); } }
    if (rng() < 0.6) { const p = at(0.8, 0.95, 0.2); if (p) D.blob(p[0], p[1] + 0.1, p[2], 1.1, 0.35, 0.8, '#6a6450', TILE.rope, 0.35, 4); }   // a heap of net, nobody mending it
    // left in the middle of the work (art direction 2026-12-15), drawn last so nothing above moves: a net half mended on its frame
    // with the needle still in it and the stool pushed back; a cold fire with the pot still hanging over it. Both at the top of the
    // beach, square to the water (local +z out to sea), where a passing deck sees them face on
    if (rng() < 0.75) { const p = at(0.78, 0.9, 0.35); if (p) { D.push(p[0], p[1] - 0.05, p[2], Math.PI / 2 - p[3]);
      for (const sx of [-1.15, 1.15]) D.box(sx, 0, 0, 0.12, 1.8, 0.12, '#6a5a42', TILE.bark);
      D.box(0, 1.68, 0, 2.5, 0.09, 0.09, '#6a5a42', TILE.bark);
      for (let k = 0; k < 5; k++) D.box(-1.05 + k * 0.28, 0.2, 0, 0.035, 1.44, 0.035, '#9c9274');   // the mended half, a mesh of cord down to the ground
      for (let k = 0; k < 5; k++) D.box(-0.5, 0.25 + k * 0.32, 0, 1.15, 0.035, 0.035, '#9c9274');
      for (let k = 0; k < 4; k++) D.box(0.2 + k * 0.26, 1.64 - (0.35 + (k % 2) * 0.25), 0, 0.035, 0.35 + (k % 2) * 0.25, 0.035, '#8a826a');   // the half nobody finished: cords hanging loose
      D.box(0.42, 1.36, 0, 0.5, 0.035, 0.035, '#8a826a');
      D.box(0.12, 0.95, 0.05, 0.06, 0.32, 0.03, '#c8b890', TILE.bone);   // the netting needle, left in
      D.push(0.4, 0, -0.95, 0.5, 1, 1, 1, 0, 0.35); D.box(0, 0, 0, 0.5, 0.45, 0.45, '#5a4a36', TILE.planks); D.pop();   // the stool, pushed back (the land side: whoever sat here looked out through the net)
      D.pop(); } }
    if (rng() < 0.6) { const p = at(0.74, 0.88, 0.35); if (p) { D.push(p[0], p[1] - 0.05, p[2], Math.PI / 2 - p[3]);
      D.blob(0, 0, 0, 0.75, 0.14, 0.75, '#1c1612', TILE.bark, 0.3, 7);   // the ash, long cold
      for (const sx of [-0.75, 0.75]) D.box(sx, 0, 0, 0.09, 1.3, 0.09, '#4a3a2a', TILE.bark);
      D.box(0, 1.22, 0, 1.7, 0.07, 0.07, '#4a3a2a', TILE.bark);
      D.box(0, 0.98, 0, 0.03, 0.24, 0.03, '#2a2622');
      D.cyl(0, 0.52, 0, 0.3, 0.34, 0.44, 6, '#2a2622', TILE.white, true);   // the pot, still on
      D.box(0.95, 0, 0.35, 0.36, 0.1, 0.36, '#7a6a50', TILE.planks);   // a bowl set down beside it
      D.pop(); } }
  } else {
    if (rng() < 0.7) { const p = at(0.82, 0.96, 0.1); if (p) { D.push(p[0], p[1] - 0.3, p[2], rng() * 6);   // a big ribcage, bleached, half in the sand
      for (let k = 0; k < 7; k++) for (const sx of [-1, 1]) { D.push(sx * 0.4, 0, -2.4 + k * 0.8, 0, 1, 1, 1, 0, -sx * 0.5); D.box(0, 0, 0, 0.16, 2.2 - Math.abs(k - 3) * 0.2, 0.16, '#d8d0bc', TILE.bone); D.pop(); }
      D.box(0, 0, 0, 0.3, 0.3, 5.6, '#c8c0aa', TILE.bone); D.pop(); } }
    { const p = at(0.2, 0.6, 0.6); if (p) { const n = 7; for (let k = 0; k < n; k++) { const a = k / n * Math.PI * 2, x = p[0] + Math.cos(a) * 2.2, z = p[2] + Math.sin(a) * 2.2;   // a ring of stakes
      D.push(x, terrainHeight(d, x, z) - 0.2, z, a, 1, 1, 1, 0.12, 0); D.box(0, 0, 0, 0.14, 1.4 + rng() * 0.6, 0.14, '#3a2e24', TILE.bark); D.pop(); if (k === 2) crow(D, x, terrainHeight(d, x, z) + 1.6, z, a); } } }
    for (let i = 0; i < 3; i++) { const p = at(0.2, 0.9, 0.5); if (p) D.cyl(p[0], p[1] - 0.1, p[2], 0.3, 0.2, 0.6 + rng() * 0.8, 5, '#1c1612', TILE.bark, true, '#0c0806'); }   // burnt stumps
    // four cairns in a row down the beach and into the water, the same cairn four times, about as tall as a man and a half, laid
    // towards one empty patch of open sea (systems/mark.js) from every picked island, wherever it is. The last stands awash at the
    // waterline, the swell round its foot, capped with a long flat stone pointing out along the row: seen from a ship offshore, a
    // finger of stones walking into the sea. Near the Mark the rows on different islands meet. Not on a harbour (its quay and houses
    // stand where a row would run). No rng: nothing moves. The awash one sits just inside the shore line, so no hull touches it.
    if (d.type !== 'harbour') {
      const th = Math.atan2(MARK.z - d.z, MARK.x - d.x), R = shoreR(d, th), ux = Math.cos(th), uz = Math.sin(th);
      for (const [k, off] of [[0, -6.5], [1, -3.9], [2, -1.4], [3, 0.25]]) {
        const rho = Math.max(R * 0.2 + k * 1.2, R + off), x = ux * rho, z = uz * rho, h = terrainHeight(d, x, z);
        if (k < 3 ? h < 0.3 : h < -0.9) continue;
        const base = h - 0.12;   // on its own ground: the last one's ground is under the water
        for (let s = 0; s < 7; s++) D.blob(x, base + 0.12 + s * 0.46, z, 0.82 - s * 0.075, 0.26, 0.76 - s * 0.07, s % 2 ? '#bab4a4' : '#d2ccbc', TILE.stone, 0.2, s + 3);   // bleached pale: they stand out from the island's dark ground, seen from a deck
        if (k === 3) { D.push(x, base + 3.2, z, -th); D.box(0.25, 0, 0, 1.9, 0.14, 0.34, '#d8d2c2', TILE.stone); D.pop(); }   // the capstone, along the row, its long end to sea
      }
    }
  }
}

// A lamp on a lonely shore (art direction 2026-12-15): on about one quiet island in three out in the Trade Belt and the Slack (dread
// 0.28 to 0.6, before the islands turn), a lantern on a crooked post near the water is lit at night, a small warm point with a halo,
// seen as soon as the island is, like a fisher's camp. Come within about 45 of the shore and it is out, and it is never lit again: the
// voyage remembers (state.story.lampsOut, one flag per island, RULES 8; main.js lends the world lampDone/lampDoneSet). It goes out
// only once it has been seen lit from further off, so a night that falls while the ship lies close never lights it. It never goes
// out while you are far. Nobody is ever there. Not on harbours, the hut, named or hand-made places; its own rng, so nothing on the island moves.
// The post is always there (by day an unlit lantern); the light is a night-only state (extra.states, mats.glow: carries through fog).
let SHIP_X = 1e9, SHIP_Z = 1e9;   // the ship, for the lamp (World.update)
function lonelyLamp(d, A, extra) {
  if (d.type === 'harbour' || d.type === 'atoll' || d.fogHaven || d.heskLight || d.hut) return;
  if ((d.dread || 0) < 0.28 || (d.dread || 0) >= 0.6 || hsh(d.x, d.z, 9) > 0.27) return;
  const r = mulberry32((d.seed * 977 + 5) >>> 0), p = spot(d, r, 0.72, 0.88, 0.3, 40); if (!p) return;
  const face = p[3];   // the arm reaches out over the water
  A.push(p[0], p[1] - 0.15, p[2], -face, 1, 1, 1, 0.07, 0.05);
  A.box(0, 0, 0, 0.16, 2.4, 0.16, '#5a4a36', TILE.bark);
  A.box(0.32, 2.2, 0, 0.7, 0.1, 0.1, '#5a4a36', TILE.bark);
  A.box(0.6, 1.72, 0, 0.32, 0.38, 0.32, '#2a2622');   // the lantern's iron, dark by day
  A.box(0.6, 2.1, 0, 0.2, 0.08, 0.2, '#2a2622');
  A.pop();
  const Gl = new Builder(); Gl.push(p[0], p[1] - 0.15, p[2], -face, 1, 1, 1, 0.07, 0.05); Gl.box(0.6, 1.76, 0, 0.26, 0.3, 0.34, '#ffd890'); Gl.box(0.6, 1.76, 0, 0.34, 0.3, 0.26, '#ffd890');
  Gl.doubleSided = true;   // a halo like another ship's lantern (traffic.js): crossed diamonds, faint outside, so it reads from far off
  for (const [rad, col] of [[2.4, '#3a2408'], [1.2, '#6a4614']]) {
    const cx = 0.6, cy = 1.76;
    Gl.quad([cx, cy + rad, 0], [cx + rad, cy, 0], [cx, cy - rad, 0], [cx - rad, cy, 0], col);
    Gl.quad([cx, cy + rad, 0], [cx, cy, rad], [cx, cy - rad, 0], [cx, cy, -rad], col);
  }
  Gl.pop();
  let seen = false;   // lit and seen from further off this night
  (extra.states = extra.states || []).push({ b: Gl, mat: mats.glow, when: (isl) => {
    if (!isl.lit || isl.isDark || CUR_WORLD?.lampDone?.(d.id)) { seen = false; return false; }
    const off = Math.hypot(SHIP_X - d.x, SHIP_Z - d.z) - d.r;
    if (off > 60) seen = true;
    else if (!seen) return false;   // night fell with the ship close: never lit
    else if (off < 45) { CUR_WORLD?.lampDoneSet?.(d.id); return false; }   // out, for good
    return true;
  } });
}

function mushroom(D, x, y, z, s = 1) {
  if (DSTYLE !== 'wrong') { D.blob(x, y + 0.15 * s, z, 0.4 * s, 0.14 * s, 0.32 * s, '#a89a80', TILE.bone, 0.2, x * 3 + z); return; }   // pale bracket fungus, nothing lit
  D.cyl(x, y, z, 0.16 * s, 0.12 * s, 0.8 * s, 5, '#d8d0e0', TILE.bone, false);
  D.blob(x, y + 0.85 * s, z, 0.6 * s, 0.34 * s, 0.6 * s, '#ffffff', TILE.spore, 0.1, x * 3 + z);
}

const SKINS = ['#e8b88a', '#c98e64', '#8a5a3a', '#f2cfa8'];
function person(b, x, y, z, rng, col, hat = true) {
  b.push(x, y, z, 0, VSCALE); x = 0; y = 0; z = 0;
  b.cyl(x, y, z, 0.3, 0.2, 0.95, 5, col || pickCol(rng, SHIRTS), TILE.white, true);
  b.blob(x, y + 1.15, z, 0.2, 0.22, 0.2, pickCol(rng, SKINS), TILE.white, 0.05, x + z);
  if (hat) b.cyl(x, y + 1.3, z, 0.34, 0.1, 0.2, 5, rng() > 0.5 ? '#6b4a2e' : '#f0e4c0', TILE.white, true);
  b.pop();
}

function chest(b, x, y, z, ry, open) {
  b.push(x, y, z, ry);
  b.box(0, 0, 0, 1.3, 0.6, 0.85, '#9a6a3a', TILE.planks);
  b.box(0, 0.6, 0, 1.36, 0.28, 0.9, '#b27c3c', TILE.planks);
  if (open) b.blob(0, 0.78, 0, 0.55, 0.28, 0.35, '#ffffff', TILE.glow, 0.15, 3);
  else b.box(0.0, 0.34, 0.45, 0.2, 0.22, 0.06, '#ffffff', TILE.glow);
  b.pop();
}

// Only some islands get a lighthouse: the home harbour, ~1 in 3 other harbours, the odd lonely rock.
export function hasLighthouse(d) {
  if (d.nm || d.drawn) return false;   // the named places build their own (namedisles.js)
  if (d.id === '0,-1' || d.heskLight) return true;   // Hesper's light is on its own rock (systems/foghaven.js), not in the harbour
  if (d.fogHaven) return false;
  const r = (hash2(d.seed, 17, 5) % 1000) / 1000;
  if (d.region === 'lantern') return d.type === 'harbour' ? r < 0.85 : d.type === 'rocky' || d.type === 'sandbar' ? r < 0.6 : false;   // the Guild keeps its lights everywhere (regions.js)
  return d.type === 'harbour' ? r < 0.33 : d.type === 'rocky' ? r < 0.22 : false;
}
// Six lighthouse designs, picked from the island's seed (Tama always keeps the classic red-and-white one).
// Each sets extra.lamp (the lantern room, radius ~1) and extra.beam (where the light turns).
export const LH_KINDS = ['classic', 'slim', 'brick', 'iron', 'squat', 'pagoda'];
const STRIPES = [['#d8403a', '#f4f0e6'], ['#2a2a30', '#f4f0e6'], ['#3c78c8', '#f4f0e6'], ['#e8a838', '#f4f0e6']];
export const lighthouseKind = (d) => d.id === '0,-1' ? 'classic' : LH_KINDS[hash2(d.seed, 23, 7) % LH_KINDS.length];
// ---------------------------------------------------------------------------
// The deep forms (docs/ART_SPEC.md 5.2-5.4): in the Dim (S4) and the Lid (S5) the wild islands grow bone. Ribs, a spine of vertebrae, a throat
// chimney; in the Lid they all lean towards Tama (the centre), arches stand in rows, and sockets glow magenta. Dark-mood props only (D), so
// the bright game never sees them; their own rng, so no island moves. Budget: <= 200 triangles in S4, <= 420 in S5; <= 4 glow quads.
// ---------------------------------------------------------------------------
const HESK_GRASS = new THREE.Color('#5a6248');
const BONE = '#8a7e78', SCAR = '#6a3a40', WETB = '#241014', DUCT = '#4a2f66';
function abyssForms(d, D, extra) {
  if (d.blight || d.type === 'harbour' || d.lm || d.dread < 0.62) return;
  const r = mulberry32(hash2(d.seed, 77, 4)), deep = d.dread >= 0.82;
  const cx = -d.x, cz = -d.z, cl = Math.hypot(cx, cz) || 1, dx = cx / cl, dz = cz / cl;     // the way to the centre, in island-local axes
  const lean = deep ? 0.34 : 0.12;
  const at = (p) => ({ x: p[0], y: p[1], z: p[2] });
  const spine = (p, n, s) => {   // a spine: stacked flattened blobs, bone and scar in turn, leaning at the centre
    D.push(p[0], p[1], p[2], 0, 1, 1, 1, dz * lean, -dx * lean);
    for (let k = 0; k < n; k++) D.blob(0, k * 0.62 * s, 0, 0.62 * s * (1 - k * 0.06), 0.24 * s, 0.62 * s * (1 - k * 0.06), k % 2 ? SCAR : BONE, TILE.bone, 0.12, k + 1);
    D.pop();
  };
  const rib = (p, h, flip) => {   // a rib: a thin 4-sided cylinder, tilted hard, one of a mirrored pair
    D.push(p[0], p[1], p[2], 0, 1, 1, 1, dz * lean + (flip ? 0.6 : -0.6) * (1 - dx * dx), -dx * lean + (flip ? 0.4 : -0.4) * dx);
    D.cyl(0, -0.2, 0, 0.2, 0.08, h, 4, BONE, TILE.bone, false); D.pop();
  };
  const throat = (p, h) => {   // a throat: a fat 6-sided pipe with a dark open lip
    D.cyl(p[0], p[1] - 0.3, p[2], 0.9, 0.7, h, 6, deep ? DUCT : BONE, TILE.stone, false);
    D.cyl(p[0], p[1] + h - 0.35, p[2], 0.95, 0.95, 0.25, 6, WETB, TILE.stone, true);
  };
  const N = deep ? 2 : 1;
  for (let i = 0; i < N; i++) { const p = spot(d, r, 0.25, 0.8, 0.5); if (p) { rib(p, 2.6 + r() * 2, false); rib([p[0] + 0.7, p[1], p[2] + 0.4], 2.4 + r() * 2, true); } }
  { const p = spot(d, r, 0.1, 0.7, 0.5); if (p) spine(p, deep ? 8 : 5, 1.0); }
  { const p = spot(d, r, 0.3, 0.85, 0.5); if (p) throat(p, deep ? 5.5 : 3.2); }
  if (deep) {
    // a ribbed arch: two leaning columns and a lintel, and a socket (a dark slab with a magenta glow in it), never more than two
    const p = spot(d, r, 0.2, 0.7, 0.5);
    if (p) {
      for (const sx of [-1.4, 1.4]) { D.push(p[0] + sx * dz, p[1], p[2] - sx * dx, 0, 1, 1, 1, dz * lean, -dx * lean); D.cyl(0, -0.3, 0, 0.5, 0.35, 5.5, 5, BONE, TILE.bone, false); D.pop(); }
      D.box(p[0], p[1] + 5.0, p[2], 0.9 + Math.abs(dz) * 2.4, 0.5, 0.9 + Math.abs(dx) * 2.4, SCAR, TILE.bone);
      const q = spot(d, r, 0.2, 0.7, 0.5) || p;
      D.box(q[0], q[1] + 0.9, q[2], 0.8, 1.1, 0.14, '#ffffff', TILE.void); D.box(q[0], q[1] + 0.9, q[2] + 0.1, 0.3, 0.5, 0.06, '#ffffff', TILE.spore);
    }
    // one pale pool of light on the water, only in the dark
    const Gp = new Builder(); Gp.cyl(0, 0.35, 0, d.r * 1.5, d.r * 1.5, 0.02, 10, '#3a1030', TILE.white, false);
    (extra.states = extra.states || []).push({ b: Gp, mat: mats.glow, when: (i) => !!i.isDark });
  }
}

/** Hesper's rock (systems/foghaven.js; owner, 2026-11-27): a bare low island with the tower, the keeper's house with dormers and a
 *  chimney, a long low whitewashed range joined to the tower's foot, a shed, and her rowing boat pulled up on the stones. Once she is gone
 *  the boat is gone too, and her chair by the door is empty but for a note under a lamp. Greys and off-whites, as the film's. */
function heskLight(A, D, extra, d, rng) {
  const g = (x, z) => Math.max(0.2, terrainHeight(d, x, z)), tx = -1.2, tz = 0.4, ty = g(tx, tz) - 0.2;
  lighthouse(A, extra, tx, ty, tz, 1, d, 'film'); d.lhPos = { x: tx, z: tz };
  const WH = '#d9d5cb', ROOF = '#3a3a40', STONE = '#8a857c';
  // the long low range from the tower's foot, and the keeper's house at its end
  // (owner, 2026-11-27: "make the house smaller"): the range is low and narrow, the house a small cottage under the tower
  A.box(tx + 3.6, ty, tz, 4.4, 1.25, 1.6, WH, TILE.planks, TILE.planks, '#5a5650'); A.gable(tx + 3.6, ty + 1.25, tz, 4.6, 0.65, 1.8, ROOF, TILE.roof, WH);
  const hx = tx + 6.6, hz = tz + 0.4, hy = g(hx, hz) - 0.15;
  A.box(hx, hy, hz, 2.1, 1.75, 2.3, WH, TILE.wall, TILE.planks, '#5a5650'); A.gable(hx, hy + 1.75, hz, 2.3, 1.15, 2.5, ROOF, TILE.roof, WH);
  for (const dz of [-0.55, 0.55]) { A.box(hx - 1.08, hy + 1.9, hz + dz, 0.4, 0.42, 0.42, WH, TILE.wall); A.box(hx - 1.08, hy + 2.32, hz + dz, 0.5, 0.12, 0.5, ROOF, TILE.roof); }   // the dormers
  A.box(hx + 0.6, hy + 2.3, hz - 0.6, 0.3, 0.9, 0.3, STONE, TILE.stone);   // the chimney
  // the shed down by the landing
  const sx = tx + 2.5, sz = tz - 5.2, sy = g(sx, sz) - 0.1; A.box(sx, sy, sz, 1.5, 1.45, 1.2, '#6e655a', TILE.planks); A.gable(sx, sy + 1.45, sz, 1.7, 0.55, 1.4, ROOF, TILE.roof, '#6e655a');
  // stones along the shore
  for (let i = 0; i < 9; i++) { const th = rng() * 6.283, rr = d.r * (0.7 + rng() * 0.25), x = Math.cos(th) * rr, z = Math.sin(th) * rr; A.blob(x, g(x, z) - 0.3, z, 0.6 + rng() * 0.7, 0.35 + rng() * 0.4, 0.6 + rng() * 0.6, rng() < 0.5 ? '#5e5a54' : '#4a4744', TILE.stone, 0.35, i); }
  // her boat, pulled up on the stones below the shed, and her chair by the tower door (state props: foghaven.js sets isl.havenGone)
  const bx = sx + 0.5, bz = sz - 2.6, by = g(bx, bz) - 0.05, Bt = new Builder(); Bt.push(bx, by, bz, 0.4, 1, 1, 1, 0.08); boatAt(Bt, 0, 0, 0, false); Bt.pop();
  const Ch = new Builder(), cx = tx + 2.2, cz = tz - 1.0, cy = g(cx, cz);
  Ch.box(cx, cy, cz, 0.8, 0.5, 0.8, '#6b4a2e', TILE.planks); Ch.box(cx - 0.36, cy + 0.5, cz, 0.1, 0.9, 0.8, '#6b4a2e', TILE.planks);
  const Kp = new Builder(); villager(Kp, cx, cy + 0.25, cz, Math.PI / 2 + 0.6, mulberry32(d.seed + 5), 'oldsalt');   // Hesper, on her chair, facing the water
  const Nt = new Builder(); Nt.box(cx + 0.1, cy + 0.5, cz + 0.1, 0.32, 0.02, 0.24, '#f0ead8', TILE.white); Nt.box(cx + 0.1, cy + 0.52, cz + 0.1, 0.16, 0.28, 0.16, '#2a2a30', TILE.stone);
  (extra.states = extra.states || []).push({ b: Bt, mat: mats.props, when: (i) => !i.havenGone }, { b: Ch, mat: mats.props, when: () => true }, { b: Kp, mat: mats.props, when: (i) => !i.havenGone }, { b: Nt, mat: mats.props, when: (i) => !!i.havenGone });
}
export function lighthouse(A, extra, lx, ly, lz, tall = 1, d = null, forceKind = null) {
  const kind = forceKind || (d ? lighthouseKind(d) : 'classic');
  const lamp = (h) => { extra.lamp = { x: lx, y: ly + h, z: lz }; extra.beam = { x: lx, y: ly + h + 0.65, z: lz }; };
  switch (kind) {
    case 'film': {   // Hesper's light (owner, 2026-11-27: like the one in the film The Lighthouse): a tall tapered tower of grey stone, slit
      // windows, a black gallery and railing, the lantern room, a dark cupola with a vent ball; a door at the foot
      A.cyl(lx, ly, lz, 1.7, 1.05, 11 * tall, 10, '#b4aea4', TILE.stone, false);
      A.cyl(lx, ly + 11 * tall, lz, 1.55, 1.55, 0.22, 10, '#26262a', TILE.planks);                 // the gallery
      A.cyl(lx, ly + 11.22 * tall, lz, 1.5, 1.5, 0.5, 12, '#26262a', TILE.rope, false);             // its railing
      A.cyl(lx, ly + 12.7 * tall, lz, 1.12, 0.22, 0.85, 8, '#2a2a2e', TILE.stone, true);           // the cupola
      A.box(lx, ly + 13.5 * tall, lz, 0.32, 0.32, 0.32, '#2a2a2e', TILE.stone);                    // the vent ball
      A.box(lx, ly + 13.82 * tall, lz, 0.06, 0.45, 0.06, '#2a2a2e', TILE.stone);                   // the finial
      for (const [h, a] of [[2.6, 0.4], [5.6, 2.2], [8.4, 4.1]]) { const r = 1.7 - (h / 11) * 0.65 + 0.02; A.box(lx + Math.cos(a) * r, ly + h * tall, lz + Math.sin(a) * r, 0.22, 0.6, 0.22, '#1e1e22', TILE.stone); }
      A.box(lx + 1.66, ly, lz, 0.2, 1.7, 0.75, '#2a2420', TILE.planks);                            // the door
      lamp(11.32 * tall);
      break;
    }
    case 'slim': {   // tall, slim and white, one black band under the gallery, a small green door
      A.cyl(lx, ly, lz, 1.5, 1.0, 9 * tall, 8, '#f6f2ea', TILE.white, false);
      A.cyl(lx, ly + 6.2 * tall, lz, 1.17, 1.07, 1.5 * tall, 8, '#2a2a30', TILE.white, false);
      A.cyl(lx, ly + 9 * tall, lz, 1.75, 1.75, 0.3, 8, '#2a2a30', TILE.planks);
      A.box(lx + 1.3, ly, lz, 0.25, 1.4, 0.9, '#2f6a4a', TILE.planks);
      lamp(9.3 * tall);
      A.cyl(lx, ly + 10.6 * tall, lz, 1.3, 0, 1.4, 6, '#2a3a30', TILE.roof);
      break;
    }
    case 'brick': {   // a square stone tower with the keeper's cottage against it
      A.cyl(lx, ly, lz, 2.7, 1.9, 8 * tall, 4, '#c8b8a0', TILE.stone, false);
      A.cyl(lx, ly + 3.4 * tall, lz, 2.25, 2.1, 1.0 * tall, 4, '#a0583c', TILE.wall, false);
      A.box(lx, ly + 8 * tall, lz, 3.4, 0.35, 3.4, '#4a4048', TILE.planks);
      lamp(8.35 * tall);
      A.cyl(lx, ly + 9.65 * tall, lz, 1.9, 0, 1.3, 4, '#4a5a6a', TILE.roof);
      A.box(lx + 3.9, ly, lz, 3.0, 2.2, 3.6, '#e8dcc0', TILE.wall, TILE.white);
      A.gable(lx + 3.9, ly + 2.2, lz, 3.6, 1.4, 4.2, '#a8382c', TILE.roof, '#e8dcc0');
      A.box(lx + 4.7, ly + 3.0, lz - 0.6, 0.55, 1.2, 0.55, '#a89a88', TILE.stone);
      break;
    }
    case 'iron': {   // an open iron frame on four legs, a red lantern room on top, no walls at all
      for (const sx of [-1, 1]) for (const sz of [-1, 1]) {
        A.push(lx + sx * 1.9, ly, lz + sz * 1.9, 0, 1, 1, 1, -sz * 0.13, sx * 0.13);
        A.cyl(0, 0, 0, 0.3, 0.22, 8.4 * tall, 5, '#3a3a44', TILE.white, false);
        A.pop();
      }
      for (const h of [2.4, 5.0]) A.box(lx, ly + h * tall, lz, 3.6 - h * 0.18, 0.3, 3.6 - h * 0.18, '#3a3a44', TILE.white);
      A.cyl(lx, ly, lz, 0.55, 0.5, 8 * tall, 6, '#4a4a54', TILE.white, false);   // the stair column in the middle
      A.box(lx, ly + 8.1 * tall, lz, 3.0, 0.3, 3.0, '#3a3a44', TILE.planks);
      lamp(8.4 * tall);
      A.cyl(lx, ly + 9.7 * tall, lz, 1.5, 0, 1.2, 6, '#c0382f', TILE.roof);
      break;
    }
    case 'squat': {   // short, fat and checkered blue and white, a wide gallery, built to take a storm
      for (let k = 0; k < 3; k++) A.cyl(lx, ly + k * 2.3 * tall, lz, 2.7 - k * 0.2, 2.5 - k * 0.2, 2.3 * tall, 8, k % 2 ? '#f4f0e6' : '#2f5a9a', TILE.white, false);
      A.cyl(lx, ly + 6.9 * tall, lz, 3.1, 3.1, 0.35, 8, '#3a3438', TILE.planks);
      A.box(lx + 2.55, ly, lz, 0.3, 1.7, 1.1, '#5a3a1c', TILE.planks);
      lamp(7.25 * tall);
      A.cyl(lx, ly + 8.55 * tall, lz, 1.6, 0, 1.3, 6, '#2f5a9a', TILE.roof);
      break;
    }
    case 'pagoda': {   // a wooden three-tier lantern tower with glowing windows, the top tier open for the lamp
      for (let k = 0; k < 2; k++) {
        const w = 3.6 - k * 0.7, y = k * 2.9 * tall;
        A.box(lx, ly + y, lz, w, 2.2 * tall, w, '#a8683a', TILE.planks, TILE.white);
        for (const sx of [-1, 1]) A.box(lx + sx * (w / 2 + 0.02), ly + y + 0.9 * tall, lz, 0.1, 0.9, 0.9, '#ffffff', TILE.glow);
        A.cyl(lx, ly + y + 2.2 * tall, lz, w * 0.95, w * 0.36, 0.75 * tall, 4, '#7a3a2a', TILE.roof);
      }
      for (const sx of [-1, 1]) for (const sz of [-1, 1]) A.box(lx + sx * 1.1, ly + 5.8 * tall, lz + sz * 1.1, 0.3, 1.75, 0.3, '#5a2a1a', TILE.planks);
      lamp(5.95 * tall);
      A.cyl(lx, ly + 7.45 * tall, lz, 2.2, 0.6, 1.0 * tall, 4, '#7a3a2a', TILE.roof);
      break;
    }
    default: {   // classic: bands round the tower, a red cap
      const [c1, c2] = d && d.id !== '0,-1' ? STRIPES[hash2(d.seed, 29, 3) % STRIPES.length] : STRIPES[0];
      for (let s = 0; s < 4; s++) A.cyl(lx, ly + s * 2.3 * tall, lz, 1.9 - s * 0.16, 1.9 - (s + 1) * 0.16, 2.3 * tall, 8, s % 2 ? c2 : c1, TILE.white, false);
      A.cyl(lx, ly + 9.2 * tall, lz, 2.2, 2.2, 0.35, 8, '#5a4a40', TILE.planks);
      lamp(9.55 * tall);
      A.cyl(lx, ly + 10.85 * tall, lz, 1.5, 0, 1.2, 6, c1 === '#2a2a30' ? '#2a2a30' : '#c0382f', TILE.roof);
    }
  }
}

// A dead tree: a leaning, tapering trunk and a few crooked bare branches (no leaves), roots clawing at the ground.
function deadTree(A, x, y, z, rng, s = 1) {
  const lean = (rng() - 0.5) * 0.35, ry = rng() * 6.28, h = (3.2 + rng() * 2.6) * s;
  A.push(x, y - 0.2, z, ry, 1, 1, 1, lean, lean * 0.6);
  A.cyl(0, 0, 0, 0.32 * s, 0.07 * s, h, 5, '#2a2226', TILE.bark, false);
  const nb = 3 + Math.floor(rng() * 3);
  for (let k = 0; k < nb; k++) {
    const by = h * (0.45 + 0.45 * (k / nb)), len = (1.2 + rng() * 1.4) * s * (1 - k / (nb + 2));
    A.push(0, by, 0, rng() * 6.28, 1, 1, 1, 0, 0.7 + rng() * 0.7);
    A.cyl(0, 0, 0, 0.09 * s, 0.02, len, 3, '#241c20', TILE.bark, false);
    A.push(0, len * 0.6, 0, rng() * 6.28, 1, 1, 1, 0, 0.8); A.cyl(0, 0, 0, 0.05 * s, 0.01, len * 0.5, 3, '#241c20', TILE.bark, false); A.pop();   // a twig off it
    A.pop();
  }
  A.pop();
  for (let k = 0; k < 3; k++) { const a = ry + k * 2.1; A.push(x + Math.cos(a) * 0.3, y - 0.05, z + Math.sin(a) * 0.3, -a, 1, 1, 1, 0, 1.25); A.cyl(0, 0, 0, 0.12 * s, 0.03, 1.1 * s, 3, '#2a2226', TILE.bark, false); A.pop(); }   // roots
}

// The hut's island: no palms, no flowers, no fruit. Dead trees, grey roots, pale fungus, black stakes in the shallows,
// leaning stones, and crows that do not fly off.
function blightDecor(d, rng, A) {
  const spotB = (t0, t1, hMin) => spot(d, rng, t0, t1, hMin);
  for (let i = 0; i < 11; i++) { const p = spotB(0.15, 0.9, 0.6); if (p) deadTree(A, p[0], p[1], p[2], rng, 0.8 + rng() * 0.6); }
  for (let i = 0; i < 4; i++) { const p = spotB(0.2, 0.85, 0.6); if (p) fallenLog(A, p[0], p[1], p[2], rng() * 3); }
  for (let i = 0; i < 7; i++) {   // pale fungus in clusters
    const p = spotB(0.2, 0.9, 0.5); if (!p) continue;
    for (let k = 0; k < 3; k++) { const fx = p[0] + (rng() - 0.5) * 1.2, fz = p[2] + (rng() - 0.5) * 1.2, fs = 0.35 + rng() * 0.35;
      A.cyl(fx, p[1], fz, 0.07 * fs * 2, 0.05 * fs * 2, 0.5 * fs, 4, '#d8d0c8', TILE.bone, false); A.blob(fx, p[1] + 0.55 * fs, fz, 0.32 * fs, 0.14 * fs, 0.32 * fs, '#c8c0a8', TILE.bone, 0.15, k + i * 3); }
  }
  for (let i = 0; i < 6; i++) { const p = spotB(0.3, 1.0, 0.3); if (p) A.blob(p[0], p[1] + 0.2, p[2], 0.9 + rng() * 0.9, 0.6 + rng() * 0.5, 0.9 + rng() * 0.9, rng() > 0.5 ? '#4c4549' : '#3e383c', TILE.stone, 0.3, i + d.seed); }
  for (let i = 0; i < 16; i++) {   // black stakes and dead roots poking out of the shallows all round
    const th = rng() * 6.28, R = shoreR(d, th) * (0.96 + rng() * 0.16), x = Math.cos(th) * R, z = Math.sin(th) * R;
    const ry = rng() * 6, rx = (rng() - 0.5) * 0.6, rz = (rng() - 0.5) * 0.6, h = 1.4 + rng() * 1.4; if (!SEA_THINGS.poles) continue;   // (rolled all the same: the rest of the island stays as it was)
    A.push(x, -0.6, z, ry, 1, 1, 1, rx, rz); A.cyl(0, 0, 0, 0.14, 0.04, h, 4, '#1e181b', TILE.bark, false); A.pop();
  }
  for (let i = 0; i < 5; i++) {   // leaning stones, taller than a man
    const p = spotB(0.35, 0.85, 0.6); if (!p) continue;
    A.push(p[0], p[1] - 0.3, p[2], rng() * 6.28, 1, 1, 1, (rng() - 0.5) * 0.4, (rng() - 0.5) * 0.4); A.cyl(0, 0, 0, 0.55, 0.3, 2.4 + rng() * 1.6, 4, '#4a4448', TILE.stone); A.pop();
  }
}

let HUT_SHOWN = false;   // the hut stands on its island only once the story has reached it (World.hutShown)
// The dark hut (a storyline location): a witch's hut in the old sense. Round, low, built of black logs on crooked
// stilts, under a huge steep thatch that sags to the ground on one side; a bent stone chimney, a doorway hung with a
// hide, small windows glowing a sick purple, charms of bone and glass hanging from the eaves, a lantern on a crooked
// post by the path, and a ring of leaning stones round a dark patch of ground. Lives in builder A so it looks the same
// in both moods.
/** where the hut stands on its island and which way its door looks (island-local x, z; the door looks out along th). Pure: the
 *  same answer before the island is built (Your Seat's last look stands here: systems/endgame.js) */
export function hutSpot(d) {
  let th = (hash2(d.seed, 3, 9) % 628) / 100, x = 0, z = 0, h = 0;
  for (let k = 0; k < 12; k++) {
    const t = 0.48, xx = Math.cos(th) * shoreR(d, th) * t, zz = Math.sin(th) * shoreR(d, th) * t, hh = terrainHeight(d, xx, zz);
    if (hh > 0.8) { x = xx; z = zz; h = hh; break; }
    th += 0.5;
  }
  return { x, z, y: h, th };
}
function darkHut(d, rng, A) {
  d.hutPos = hutSpot(d);
  const { x, z, y: h, th } = d.hutPos;
  const ry = Math.atan2(Math.cos(th), Math.sin(th));   // the door looks out to sea (+z in the hut's frame)
  A.push(x, h - 0.2, z, ry, 1, 1, 1, 0.05, -0.07);       // the whole thing leans
  // crooked stilts and a low mound of stones under it
  for (let i = 0; i < 7; i++) { const a = (i / 7) * 6.28 + 0.3, sx = Math.cos(a) * 1.9, sz = Math.sin(a) * 1.9;
    A.push(sx, -0.8, sz, a, 1, 1, 1, (i % 2 ? 0.12 : -0.1), (i % 3 ? 0.08 : -0.06)); A.cyl(0, 0, 0, 0.17, 0.12, 1.9, 4, '#1c1418', TILE.bark, false); A.pop(); }
  A.blob(0, -0.3, 0, 2.6, 0.5, 2.6, '#3e383c', TILE.stone, 0.3, 11);
  // the body: black logs, round, a little narrower at the top
  A.cyl(0, 0.75, 0, 2.15, 1.95, 2.5, 7, '#4a3934', TILE.bark, true, '#2a2024');
  for (let i = 0; i < 3; i++) A.cyl(0, 1.0 + i * 0.8, 0, 2.2 - i * 0.07, 2.18 - i * 0.07, 0.12, 7, '#221a1c', TILE.bark, false);   // log seams
  // the thatch: a witch's hat, not a tent. A wide low brim of shaggy thatch with ragged flaps hanging off the eaves,
  // then a crooked cone that bends over halfway up, tip off to one side
  A.push(0, 3.15, 0, 0.4, 1, 1, 1, 0.06, 0.1);
  A.cyl(0, 0, 0, 3.0, 1.55, 1.5, 7, '#3e3628', TILE.roof, true, '#2a2418');                 // the brim
  for (let i = 0; i < 9; i++) { const a = (i / 9) * 6.28 + 0.2, fx = Math.cos(a) * 2.75, fz = Math.sin(a) * 2.75;   // ragged flaps
    A.push(fx, -0.15, fz, -a + Math.PI / 2, 1, 1, 1, 0.5 + (i % 3) * 0.12, 0); A.box(0, -0.35 - (i % 2) * 0.2, 0, 0.95, 0.75 + (i % 3) * 0.25, 0.14, i % 2 ? '#342d22' : '#3a3226', TILE.roof); A.pop(); }
  A.push(0, 1.4, 0, 0.9, 1, 1, 1, 0.22, 0.12);
  A.cyl(0, 0, 0, 1.6, 0.85, 1.6, 7, '#3a3226', TILE.roof, false);                            // the cone, first half
  A.push(0, 1.5, 0, 0.5, 1, 1, 1, 0.55, 0.25);
  A.cyl(0, 0, 0, 0.88, 0.05, 1.9, 6, '#342d22', TILE.roof, false);                           // ...bending over
  // a bent stick at the tip with a bird's skull on it
  A.push(0, 1.85, 0, 0, 1, 1, 1, 0.3, -0.4); A.cyl(0, 0, 0, 0.05, 0.03, 0.9, 3, '#1c1418', TILE.bark, false); A.blob(0, 0.95, 0.08, 0.16, 0.13, 0.22, '#e8e0d0', TILE.bone, 0.1, 3); A.box(0, 0.95, 0.3, 0.05, 0.05, 0.18, '#d8d0c0', TILE.bone); A.pop();
  A.pop(); A.pop(); A.pop();
  // a bent stone chimney through the thatch
  A.push(-1.25, 3.6, -0.85, 0, 1, 1, 1, -0.14, 0.24); A.box(0, 0, 0, 0.5, 2.4, 0.5, '#3a3036', TILE.stone); A.box(0.1, 1.35, 0, 0.62, 0.3, 0.62, '#2a2226', TILE.stone); A.pop();
  // the doorway, low, a hide hanging across it, and a plank ramp down to the ground
  A.box(0, 1.05, 2.02, 1.05, 1.75, 0.2, '#0a0608', TILE.white);
  A.box(0.18, 1.2, 2.13, 0.7, 1.35, 0.05, '#4a3a30', TILE.planks);   // the hide, pulled half aside
  A.box(0, 2.05, 2.1, 1.35, 0.18, 0.3, '#1c1418', TILE.bark);        // lintel
  A.push(0, -0.05, 3.15, 0, 1, 1, 1, 0.42, 0); A.box(0, 0, 0, 1.1, 0.14, 2.2, '#2a2024', TILE.planks); A.pop();
  // small windows, glowing (sick purple after the first throw, see TILE.spore)
  A.box(1.35, 1.65, 1.5, 0.5, 0.42, 0.08, '#ffffff', TILE.spore);
  A.box(-1.45, 1.4, 1.35, 0.32, 0.32, 0.08, '#ffffff', TILE.spore);
  A.box(0.4, 1.6, -2.05, 0.42, 0.42, 0.08, '#ffffff', TILE.spore);
  // charms from the eaves: cords with bones, bundles and a glowing jar, turning slowly in no wind
  const charms = [[1.4, 2.0, 'bone'], [-0.9, 2.2, 'bundle'], [2.3, 0.6, 'jar'], [-2.2, 1.1, 'bone'], [0.7, 2.7, 'bundle']];
  for (const [cx, cz, kind] of charms) {
    const len = 0.7 + rng() * 0.5;
    A.box(cx, 2.75 - len / 2, cz, 0.04, len, 0.04, '#1c1418', TILE.rope);
    const y = 2.75 - len - 0.12;
    if (kind === 'bone') { A.box(cx, y, cz, 0.08, 0.3, 0.08, '#e8e0d0', TILE.bone); A.box(cx, y - 0.1, cz, 0.24, 0.06, 0.06, '#e8e0d0', TILE.bone); }
    else if (kind === 'jar') { A.cyl(cx, y - 0.2, cz, 0.13, 0.11, 0.28, 5, '#ffffff', TILE.spore); }
    else A.blob(cx, y, cz, 0.16, 0.22, 0.16, '#4a5a34', TILE.white, 0.25, cx * 7);   // a bundle of dried herbs
  }
  A.pop();
  // a lantern on a crooked post by the path down to the water
  { const a = th + 0.35, px = x + Math.cos(a) * 4.2, pz = z + Math.sin(a) * 4.2, ph = Math.max(0.3, terrainHeight(d, px, pz));
    A.push(px, ph - 0.2, pz, 0, 1, 1, 1, 0.12, -0.1); A.cyl(0, 0, 0, 0.1, 0.07, 2.6, 4, '#1c1418', TILE.bark, false);
    A.box(0.35, 2.45, 0, 0.7, 0.08, 0.08, '#1c1418', TILE.bark); A.box(0.62, 2.1, 0, 0.3, 0.42, 0.3, '#ffffff', TILE.spore); A.pop(); }
  // skulls on poles along the path
  for (let i = 0; i < 3; i++) {
    const a = th + (i - 1) * 0.55, px = x + Math.cos(a) * 5.6, pz = z + Math.sin(a) * 5.6, ph = Math.max(0.3, terrainHeight(d, px, pz));
    A.push(px, ph - 0.2, pz, rng() * 6, 1, 1, 1, (rng() - 0.5) * 0.25, (rng() - 0.5) * 0.25);
    A.box(0, 1.1, 0, 0.12, 2.4, 0.12, '#2a2026', TILE.bark); A.blob(0, 2.45, 0, 0.28, 0.3, 0.28, '#e8e0d0', TILE.bone, 0.08, i + 4); A.box(0, 1.6, 0, 0.7, 0.08, 0.08, '#d8d0c0', TILE.bone);
    A.pop();
  }
  // a ring of leaning stones round a patch of black ground behind the hut
  { const a = th + Math.PI * 0.85, rx = x + Math.cos(a) * 6.5, rz = z + Math.sin(a) * 6.5, rh = Math.max(0.3, terrainHeight(d, rx, rz));
    A.blob(rx, rh - 0.05, rz, 2.3, 0.12, 2.3, '#16121a', TILE.stone, 0.1, 9);
    for (let i = 0; i < 7; i++) { const b = (i / 7) * 6.28, px = rx + Math.cos(b) * 2.6, pz = rz + Math.sin(b) * 2.6, ph = Math.max(0.3, terrainHeight(d, px, pz));
      A.push(px, ph - 0.3, pz, b, 1, 1, 1, (rng() - 0.5) * 0.35, 0.2); A.cyl(0, 0, 0, 0.32, 0.18, 1.4 + rng() * 1.0, 4, '#cfc8d8', TILE.stone); A.pop(); } }
  // a big hollow dead tree beside the hut, with crows that do not fly off
  { const a = th - 1.3, px = x + Math.cos(a) * 4.6, pz = z + Math.sin(a) * 4.6, ph = Math.max(0.3, terrainHeight(d, px, pz));
    deadTree(A, px, ph, pz, rng, 1.6);
    for (let k = 0; k < 3; k++) { const cxw = px + (rng() - 0.5) * 1.6, czw = pz + (rng() - 0.5) * 1.6, cy = ph + 3.2 + k * 0.9;
      A.blob(cxw, cy, czw, 0.2, 0.22, 0.3, '#0e0a0c', TILE.white, 0.1, k); A.blob(cxw, cy + 0.22, czw + 0.18, 0.12, 0.12, 0.12, '#0e0a0c', TILE.white, 0.1, k + 3); A.box(cxw, cy + 0.2, czw + 0.34, 0.05, 0.05, 0.14, '#2a2a2a', TILE.white); } }
}

// ---- the week, the village's custom, and how it grows with your trade: extra layers that are switched on
// by the calendar, the hour or the harbour's growth (see Island: LAYER_RULES)

// ---- each water's own things by the landing (owner, 2026-11-28: "improve the looks how you see fit"; the review: no props of a region's
// own). Crown: sentry boxes in the Crown's stripes and a pyramid of shot. Lantern Guild: strings of paper lanterns between posts.
// Free Cays: painted canoes drawn up and a hammock. Reef: salvage piled high, an old anchor. The Drowned: broken columns and a statue
// half in the water. Its own rng (nothing else in the harbour moves); never on the pier line or against a house.
function regionProps(d, A, B, dockTh, houses) {
  const r = mulberry32((d.seed * 13 + 4441) >>> 0);
  const spot = (side, t0) => { for (let k = 0; k < 10; k++) { const th = dockTh + side * (0.32 + r() * 0.35), rr = shoreR(d, th) * (t0 + r() * 0.08), x = Math.cos(th) * rr, z = Math.sin(th) * rr, h = terrainHeight(d, x, z);
    if (h < 0.5 || houses.some(([hx, hz]) => Math.hypot(hx - x, hz - z) < 4.5)) continue; return [x, Math.min(d.H - 0.1, h - 0.05), z, th]; } return null; };
  const reg = d.region;
  if (reg === 'crown') {
    for (const side of [-1, 1]) { const p = spot(side, 0.8); if (!p) continue; const [x, y, z, th] = p;
      A.push(x, y, z, Math.PI / 2 - th); A.box(0, 0, 0, 1.2, 2.2, 1.1, '#f2ece0', TILE.planks); for (let i = 0; i < 3; i++) A.box(0, 0.3 + i * 0.6, 0.57, 1.22, 0.24, 0.02, '#c0392b', TILE.white);
      A.cyl(0, 2.2, 0, 0.95, 0, 0.7, 4, '#3a3a44', TILE.roof, false); A.box(0, 0.2, 0.56, 0.7, 1.5, 0.04, '#2a2a30', TILE.stone); A.pop(); }   // a sentry box
    { const p = spot(r() < 0.5 ? -1 : 1, 0.74); if (p) { const [x, y, z] = p; for (let l = 0; l < 3; l++) for (let i = 0; i < 3 - l; i++) for (let j = 0; j < 3 - l; j++) A.blob(x + (i - (2 - l) / 2) * 0.42, y + 0.2 + l * 0.34, z + (j - (2 - l) / 2) * 0.42, 0.2, 0.2, 0.2, '#2a2622', TILE.stone, 0.05, i + j * 3 + l * 9); } }   // round shot, stacked
  } else if (reg === 'lantern') {
    const G = CUR_EXTRA && !d.fogHaven ? new Builder() : null; if (G) { G.ambient = 1; G.grime = 0; (CUR_EXTRA.states = CUR_EXTRA.states || []).push({ b: G, when: (i) => !i.isDark && i.tod && i.tod.night > 0.35, mat: mats.glow }); }   // the strings are lit at night
    for (const side of [-1, 1]) { const p1 = spot(side, 0.72), p2 = spot(side, 0.84); if (!p1 || !p2) continue;
      for (const p of [p1, p2]) A.box(p[0], p[1], p[2], 0.16, 3.2, 0.16, '#3a3036', TILE.bark);
      const n = 6; for (let i = 1; i < n; i++) { const t = i / n, x = p1[0] + (p2[0] - p1[0]) * t, z = p1[2] + (p2[2] - p1[2]) * t, y = p1[1] + 3.0 - Math.sin(t * Math.PI) * 0.6;
        B.box(x, y - 0.35, z, 0.28, 0.34, 0.28, i % 2 ? '#e8a040' : '#d86a3a', TILE.white); if (G) G.box(x, y - 0.38, z, 0.36, 0.4, 0.36, i % 2 ? '#ffb040' : '#ff8038'); B.box(x, y - 0.02, z, 0.04, 0.05, 0.04, '#2a2622', TILE.bark); } }   // a string of paper lanterns
  } else if (reg === 'free') {
    for (let i = 0; i < 3; i++) { const th = dockTh + (i - 1) * 0.5 + 1.2 + r() * 0.2, R = shoreR(d, th) * 0.93, x = Math.cos(th) * R, z = Math.sin(th) * R, h = terrainHeight(d, x, z); if (h < 0.15) continue;
      A.push(x, h - 0.05, z, -th + Math.PI / 2, 1, 1, 1, 0, 0.12); A.box(0, 0, 0, 0.8, 0.4, 3.4, ['#e84a6a', '#3ab0c8', '#f0c030'][i], TILE.planks); A.box(0, 0.38, 0, 0.6, 0.04, 3.0, '#5a3e24', TILE.planks); A.box(0.9, 0.1, 0.2, 0.1, 0.1, 2.0, '#6b4a2e', TILE.bark); A.pop(); }   // painted canoes drawn up
    { const p = spot(1, 0.76); if (p) { const [x, y, z, th] = p; A.push(x, y, z, Math.PI / 2 - th); for (const o of [-1.6, 1.6]) A.box(o, 0, 0, 0.16, 1.9, 0.16, '#5a3e24', TILE.bark); A.quad([-1.5, 1.4, 0], [1.5, 1.4, 0], [1.2, 0.8, 0.35], [-1.2, 0.8, 0.35], '#c8584a', TILE.flag); A.pop(); } }   // a hammock
  } else if (reg === 'reef') {
    for (const side of [-1, 1]) { const p = spot(side, 0.8); if (!p) continue; const [x, y, z] = p;
      for (let i = 0; i < 5; i++) { A.push(x + (r() - 0.5) * 1.2, y + i * 0.18, z + (r() - 0.5) * 1.2, r() * 3); A.box(0, 0, 0, 0.3, 0.16, 2.4 + r(), i % 2 ? '#6a5040' : '#5a4232', TILE.planks); A.pop(); }   // salvaged timbers, piled
      if (side > 0) { A.push(x + 1.8, y, z, r() * 3, 1, 1, 1, 0, 1.1); A.box(0, 0, 0, 0.18, 2.0, 0.18, '#3a3430', TILE.stone); A.box(0, 0.1, 0, 1.4, 0.18, 0.18, '#3a3430', TILE.stone); A.pop(); } }   // an old anchor on its side
  } else if (reg === 'drowned') {
    for (let i = 0; i < 4; i++) { const p = spot(i % 2 ? 1 : -1, 0.74 + (i > 1 ? 0.12 : 0)); if (!p) continue; const [x, y, z] = p, hh = 0.8 + r() * 2.2;
      A.box(x, y, z, 0.7, 0.18, 0.7, '#d6cfbd', TILE.white); A.cyl(x, y + 0.18, z, 0.24, 0.22, hh, 8, '#e4ddcc', TILE.white, true); A.box(x, y + 0.18, z, 0.5, 0.3, 0.5, '#3e5a46', TILE.white); }   // broken columns
    { const th = dockTh + 0.9, R = shoreR(d, th) * 1.02, x = Math.cos(th) * R, z = Math.sin(th) * R;   // a statue standing in the shallows, to the waist
      A.box(x, -1.2, z, 0.8, 2.2, 0.5, '#d6cfbd', TILE.white); A.box(x, 1.0, z, 0.95, 0.7, 0.55, '#d6cfbd', TILE.white); A.box(x - 0.55, 0.6, z, 0.2, 0.9, 0.2, '#d6cfbd', TILE.white); A.box(x, -0.2, z, 0.9, 0.3, 0.6, '#3e5a46', TILE.white); }
  }
}

const WANT_OF = { crown: 'rope', free: 'cloth', reef: 'salt', lantern: 'rum', home: 'glass' }, MAKE_OF = { crown: 'cloth', free: 'rope', reef: 'rum', lantern: 'glass', home: 'salt' };
function wantsAndMakes(d, L, g) {
  const want = WANT_OF[d.region], make = MAKE_OF[d.region]; if (!want) return;
  const { yy, R, dockTh, z1, dockAt } = g, ry = Math.PI / 2 - dockTh, face = -dockTh - Math.PI / 2;
  let [wx, wz] = dockAt(R * 0.7, 12.5);
  { const th = Math.atan2(wz, wx), lim = shoreR(d, th) * 0.86, rho = Math.hypot(wx, wz); if (rho > lim) { wx *= lim / rho; wz *= lim / rho; } }   // on land, back from the shore
  const wy = Math.min(yy, terrainHeight(d, wx, wz) - 0.05), gap = L('wt_gap'), fed = L('wt_fed');
  const post = (b, x, h) => b.box(x, 0, 0, 0.2, h, 0.2, '#5a4632', TILE.bark);
  const cask = (b, x, y, z, lying, k) => { b.push(x, y, z, 0, 1, 1, 1, 0, lying ? Math.PI / 2 : 0); b.cyl(0, lying ? -0.45 : 0, 0, 0.38, 0.34, 0.9, 7, k ? '#7a4a2a' : '#6a3e22', TILE.planks); b.cyl(0, (lying ? -0.45 : 0) + 0.22, 0, 0.4, 0.4, 0.08, 7, '#2e2a26'); b.pop(); };
  for (const b of [gap, fed]) b.push(wx, wy, wz, face);
  if (want === 'rope') {   // a rope walk: posts with hooks, the rope stretched along them; or bare posts and one frayed end
    for (let i = 0; i < 4; i++) for (const b of [gap, fed]) { post(b, -2.4 + i * 1.6, 1.5); b.box(-2.4 + i * 1.6, 1.3, 0.15, 0.06, 0.06, 0.3, '#2e2a26'); }
    fed.box(0, 1.28, 0.28, 5.0, 0.14, 0.14, '#b89a6a', TILE.rope); for (const x of [-1.6, 1.2]) fed.cyl(x, 0, 1.0, 0.55, 0.55, 0.3, 8, '#a88a5a', TILE.rope);
    gap.push(0.8, 1.3, 0.25, 0, 1, 1, 1, 0, 0.15); gap.box(0, -0.7, 0, 0.08, 0.7, 0.08, '#9a8a6a', TILE.rope); gap.pop();
  } else if (want === 'cloth') {   // drying frames: cloth hung to air, or empty frames and a slack line
    for (const x of [-1.6, 1.6]) for (const b of [gap, fed]) { post(b, x - 1, 2.2); post(b, x + 1, 2.2); b.box(x, 2.1, 0, 2.2, 0.12, 0.12, '#5a4632', TILE.bark); }
    ['#d8c8a0', '#b84a3a', '#3a6a9a', '#e8dcc0'].forEach((c, i) => fed.box(-2.2 + i * 1.45, 0.6, 0.02, 1.1, 1.45, 0.05, c, TILE.sail));
    gap.box(-1.6, 1.7, 0, 1.9, 0.04, 0.04, '#8a7a5a', TILE.rope);
  } else if (want === 'salt') {   // salting: a rack of split fish and barrels topped white; or bare rails and empty barrels on their sides
    for (const b of [gap, fed]) { post(b, -2, 1.6); post(b, 0.4, 1.6); for (const y of [0.8, 1.4]) b.box(-0.8, y, 0, 2.6, 0.08, 0.08, '#5a4632', TILE.bark); }
    for (let i = 0; i < 6; i++) fed.box(-1.8 + (i % 3) * 0.55, i < 3 ? 0.45 : 1.05, 0.05, 0.3, 0.35, 0.04, '#b8c0c8', TILE.white);
    for (let i = 0; i < 3; i++) { cask(fed, 1.4 + i * 0.85, 0, 0.3, false, i % 2); fed.box(1.4 + i * 0.85, 0.92, 0.3, 0.6, 0.06, 0.6, '#f0f0ea', TILE.white); cask(gap, 1.5 + i * 0.95, 0.38, 0.3 + (i % 2) * 0.4, true, i % 2); }
  } else if (want === 'rum') {   // a cask rack: two tiers of casks, or the empty frame and one staved in
    for (const b of [gap, fed]) { for (const x of [-2, 0, 2]) post(b, x, 1.7); for (const y of [0.15, 0.95]) b.box(0, y, 0, 4.3, 0.1, 0.7, '#5a4632', TILE.planks); }
    for (let t = 0; t < 2; t++) for (let i = 0; i < 4; i++) cask(fed, -1.5 + i, 0.25 + t * 0.8 + 0.38, 0, true, (i + t) % 2);
    gap.push(1.4, 0.25, 0.1, 0.4, 1, 1, 1, 0, 0); for (let i = 0; i < 4; i++) gap.box(Math.cos(i) * 0.3, 0, Math.sin(i) * 0.3, 0.12, 0.08, 0.7, '#6a3e22', TILE.planks); gap.pop();
  } else {   // glass: the lamp-maker's shelf, glazed lamps catching the light, or empty dark frames
    for (const b of [gap, fed]) { post(b, -2.2, 1.5); post(b, 2.2, 1.5); b.box(0, 1.0, 0, 4.6, 0.1, 0.6, '#5a4632', TILE.planks); b.box(0, 0.3, 0, 4.6, 0.1, 0.6, '#5a4632', TILE.planks); }
    for (let i = 0; i < 5; i++) for (const y of [0.4, 1.1]) { const x = -1.8 + i * 0.9; gap.box(x, y, 0, 0.36, 0.5, 0.36, '#2e2a26'); fed.box(x, y, 0, 0.36, 0.5, 0.36, '#bfe0e8', TILE.white); fed.box(x, y + 0.5, 0, 0.2, 0.08, 0.2, '#3a3036'); }
  }
  gap.pop(); fed.pop();
  // the made good, piled on the pier near its end
  for (const [k, n0, n1] of [['wt_heap', 0, 4], ['wt_heap2', 4, 9]]) {
    const b = L(k); b.push(0, 0, 0, ry);
    for (let i = n0; i < n1; i++) {
      const x = 0.75 + (i % 2) * -0.1, z = z1 - 7 + Math.floor(i / 2) * 0.95 - (i >= 4 ? 4.5 : 0), y = 0.84 + (i >= 6 && i % 3 === 0 ? 0.8 : 0);
      if (make === 'cloth') { b.box(x, y, z, 0.8, 0.7, 0.8, i % 2 ? '#d8c8a0' : '#c8b088', TILE.sail); b.box(x, y + 0.3, z, 0.84, 0.1, 0.84, '#7a5a3a', TILE.rope); }
      else if (make === 'rope') b.cyl(x, y, z, 0.45, 0.45, 0.32, 8, i % 2 ? '#b08a5a' : '#9a7a4a', TILE.rope);
      else if (make === 'rum') cask(b, x, y, z, false, i % 2);
      else if (make === 'glass') { b.box(x, y, z, 0.75, 0.6, 0.75, '#c8a868', TILE.planks); b.box(x, y + 0.6, z, 0.65, 0.08, 0.65, '#e8d890', TILE.leaf); }
      else b.blob(x, y + 0.3, z, 0.42, 0.35, 0.4, i % 2 ? '#e8e0d0' : '#d8d0c0', TILE.white, 0.2, i);   // salt in sacks
    }
    b.pop();
  }
}
function harbourState(d, cr, g) {
  const { yy, R, dockTh, z1, at, dockAt } = g, ry = Math.PI / 2 - dockTh, rng = mulberry32(d.seed * 977 + 5);
  const L = (k) => (cr[k] = cr[k] || new Builder());
  // A the quay: a crane, cargo, a third boat; or a boat sunk by the pier and a gap where the end planks were
  { const b = L('pl_quayRich'); b.push(0, 0, 0, ry); const zc = (R * 0.55 + z1) / 2;
    b.box(1.2, 0.84, zc, 0.3, 5.2, 0.3, '#5a3a22', TILE.bark); b.push(1.2, 5.8, zc, 0, 1, 1, 1, 0.55, 0); b.box(0, 0, -1.6, 0.22, 0.22, 4.2, '#5a3a22', TILE.bark); b.pop();
    b.box(1.2, 3.4, zc - 3.2, 0.06, 2.2, 0.06, '#c8b890'); b.box(1.2, 2.6, zc - 3.2, 1.0, 0.8, 1.0, '#8a6a3a', TILE.planks);   // a crane, a load on its rope
    for (let i = 0; i < 6; i++) b.box(-0.7 + (i % 2) * 0.7, 0.84 + Math.floor(i / 2) * 0.55, zc + 2 + (i % 3) * 0.2, 0.6, 0.55, 0.6, i % 2 ? '#9a6a3a' : '#c8a868', TILE.planks);   // bales and crates
    b.pop(); b.push(0, 0, 0, ry); boatAt(b, -4.2, z1 - 4, -0.2, false); b.pop(); }
  { const b = L('pl_quayPoor'); b.push(0, 0, 0, ry);
    b.push(3.6, -0.6, z1 - 7, 0.3, 1, 1, 1, 0.25, 0.5); b.box(0, 0, 0, 1.4, 0.5, 3.2, '#4a3a2a', TILE.planks); b.box(0, 0.2, 0.3, 0.08, 2.4, 0.08, '#3a2e22', TILE.bark); b.pop();   // a boat sunk at her mooring, the mast leaning
    b.box(0, 0.6, z1 - 1.6, 2.85, 0.26, 3.4, '#0e1012', TILE.white);   // the end planks gone: water shows through
    b.push(-4.4, -0.7, z1 - 13, -0.4, 1, 1, 1, -0.3, -0.6); b.box(0, 0, 0, 1.4, 0.5, 3.2, '#3a2e22', TILE.planks); b.box(0, 0.2, -0.4, 0.09, 3.2, 0.09, '#2e2418', TILE.bark); b.pop();   // another, rotting where it lies
    for (let i = 0; i < 3; i++) b.push(-0.9 + i * 0.9, 0.86, z1 - 5 - i, i * 0.7, 1, 1, 1, 0.1 * i, 0), b.box(0, 0, 0, 0.22, 0.06, 1.6, '#6a5640', TILE.planks), b.pop();   // loose planks
    b.pop(); }
  // B the market: three more stalls with goods and people; or bare frames, a torn awning, empty crates, nobody
  for (let i = 0; i < 3; i++) {
    const [x, z] = dockAt(R * 0.62 - i * 0.6, (i - 1) * 4.4 + (i === 1 ? 0 : Math.sign(i - 1) * 2)), face = -dockTh - Math.PI / 2;   // on the waterfront by the pier, facing the water: the first thing seen coming in
    marketStall(L('pl_marketFull'), x, yy, z, face, rng); villager(L('pl_marketFull'), x * 0.75, yy, z * 0.75, face + Math.PI, rng, pickCol(rng, ['fisher', 'oldsalt', 'docker', 'child']));
    const k = L('pl_marketBare'); k.push(x, yy, z, face);
    for (const [sx, sz] of [[-0.9, -0.5], [0.9, -0.5], [-0.9, 0.5], [0.9, 0.5]]) k.box(sx, 0, sz, 0.1, 1.8, 0.1, '#5a4a38', TILE.bark);
    k.box(0, 0, 0.45, 1.9, 0.75, 0.5, '#7a6a52', TILE.planks);
    k.push(-0.5, 1.6, -0.2, 0, 1, 1, 1, 0.9, 0.2); k.box(0, 0, 0, 0.9, 0.06, 0.9, '#8a8478', TILE.flag); k.pop();   // what is left of the awning, hanging
    k.box(1.4, 0, -0.6, 0.6, 0.5, 0.6, '#6a5a44', TILE.planks); k.pop();   // an empty crate
  }
  // C the houses: a new house going up under scaffolding, then finished; or doors boarded up, then a roof fallen in and weeds
  { const [x, z] = dockAt(R * 0.45, 9.5), face = -dockTh - Math.PI / 2, b = L('pl_build');   // beside the landing, where a new house would go
    b.push(x, yy, z, face); b.box(0, 0, 0, 3, 1.2, 2.6, '#c8b08a', TILE.wall);
    for (const [sx, sz] of [[-1.6, -1.4], [1.6, -1.4], [-1.6, 1.4], [1.6, 1.4]]) b.box(sx, 0, sz, 0.14, 3.6, 0.14, '#8a6a42', TILE.bark);
    b.box(0, 1.8, 1.5, 3.4, 0.1, 0.5, '#8a6a42', TILE.planks); b.box(0, 3.0, 1.5, 3.4, 0.1, 0.5, '#8a6a42', TILE.planks);   // scaffold boards
    b.push(2.1, 0, 0.6, 0, 1, 1, 1, 0, -0.3); b.box(0, 0, 0, 0.1, 3.2, 0.5, '#6a5236', TILE.bark); b.pop(); b.pop();   // a ladder
    const n = L('pl_newhouse'); n.push(x, yy, z, face); if (CUR_KIT) familyHouse(n, CUR_KIT, x, z); else { n.box(0, 0, 0, 3, 2.4, 2.6, '#e8dcc0', TILE.wall); n.gable(0, 2.4, 0, 3.3, 1.2, 2.9, pickCol(rng, TERRACOTTA), TILE.roof, '#e8dcc0'); n.box(0, 0, 1.31, 0.8, 1.5, 0.06, pickCol(rng, SHUTTERS)); } n.pop(); }   // in the harbour's house family
  { for (let i = 0; i < 2; i++) { const [x, z] = dockAt(R * 0.42 - i * 3.2, -9 - i * 2), face = -dockTh - Math.PI / 2, b = L('pl_shut');   // a house shut up: boards nailed across the door and window
      b.push(x, yy, z, face); if (CUR_KIT) familyHouse(b, CUR_KIT, x, z); else { b.box(0, 0, 0, 2.6, 2.2, 2.4, '#a89a86', TILE.wall); b.gable(0, 2.2, 0, 2.9, 1.0, 2.7, '#7a5a44', TILE.roof, '#a89a86'); }
      for (const [ox, oy] of [[-0.6, 0.6], [0.7, 1.3]]) { b.push(ox, oy, 1.22, 0, 1, 1, 1, 0, 0.6); b.box(0, 0, 0, 1.1, 0.14, 0.05, '#5a4632', TILE.planks); b.pop(); b.push(ox, oy, 1.23, 0, 1, 1, 1, 0, -0.6); b.box(0, 0, 0, 1.1, 0.14, 0.05, '#5a4632', TILE.planks); b.pop(); }
      b.pop(); }
    const [x, z] = dockAt(R * 0.45, 9.5), face = -dockTh - Math.PI / 2, b = L('pl_ruin');   // a roof fallen in, weeds in the doorway
    b.push(x, yy, z, face); b.box(0, 0, 0, 2.8, 1.8, 2.5, '#9a8c78', TILE.wall); b.push(0.4, 1.6, 0, 0, 1, 1, 1, 0.5, 0.35); b.gable(0, 0, 0, 3.0, 0.9, 2.6, '#5a4434', TILE.roof, '#9a8c78'); b.pop();
    for (let i = 0; i < 4; i++) b.blob(-1 + i * 0.7, 0.2, 1.5, 0.4, 0.35, 0.3, '#5a7a3a', TILE.leaf, 0.3, i); b.pop(); }
  // ---- what this water wants and what it makes (systems/harbours.js idea 4): the wanted good's place stands empty until you bring it
  // (wt_gap / wt_fed), and the made good lies piled on the pier while the harbour does well (wt_heap, more at 2+: wt_heap2)
  wantsAndMakes(d, L, g);
  // ---- events, one look each
  { const [x, z] = dockAt(R * 0.32, -7), face = -dockTh - Math.PI / 2;   // a house near the waterfront
    const a = L('ev_fire'); a.push(x, yy, z, face); a.box(0, 0, 0, 2.8, 2.2, 2.4, '#5a4a3a', TILE.wall);
    for (const ox of [-0.7, 0.7]) a.box(ox, 0.9, 1.21, 0.5, 0.5, 0.06, '#ff8a3a', TILE.glow);   // fire behind the windows
    a.box(0, 2.2, 0, 2.6, 0.5, 2.2, '#ff7a2a', TILE.glow); a.pop(); bigSmoke(a, x, yy + 3, z, 12, true);   // the roof alight, a column of black smoke seen from far off
  }
  { const fb = L('ev_fever');
    for (const f of [fb]) { f.push(0, 0, 0, ry); f.box(0, 0.84, z1 - 0.6, 0.22, 8, 0.22, '#5a3a22', TILE.bark); f.box(0, 7.0, z1 - 0.6 + 1.4, 0.06, 1.8, 2.6, '#e8c838', TILE.white); f.pop();   // the yellow flag at the pier head, big enough to read from the sea
      f.box(0, yy, 0, 0.22, 9, 0.22, '#5a3a22', TILE.bark); f.box(0, yy + 8, 1.3, 0.06, 1.6, 2.4, '#e8c838', TILE.white); }   // and one over the square
    fb.push(0, 0, 0, ry); for (const sx of [-1, 1]) { boatAt(fb, sx * 14, z1 + 16, 0.3 * sx, false); fb.box(sx * 14, 0.4, z1 + 17, 0.08, 2.4, 0.08, '#3a2e22', TILE.bark); fb.box(sx * 14, 2.6, z1 + 17.4, 0.04, 0.5, 0.8, '#e8c838', TILE.white); } fb.pop();   // two boats kept out at anchor, flying yellow
    for (let i = 0; i < 3; i++) { const [x, z] = dockAt(R * 0.5 - i * 3, (i - 1) * 9 + 1), face = -dockTh - Math.PI / 2; fb.push(x, yy, z, face); fb.box(0, 0, 0, 2.4, 2.2, 2.2, '#c8b89a', TILE.wall); fb.gable(0, 2.2, 0, 2.7, 0.9, 2.5, '#8a5a3a', TILE.roof, '#c8b89a');
      fb.push(0, 1.0, 1.12, 0, 1, 1, 1, 0, 0.78); fb.box(0, 0, 0, 1.0, 0.14, 0.04, '#f4f0e6'); fb.pop(); fb.push(0, 1.0, 1.13, 0, 1, 1, 1, 0, -0.78); fb.box(0, 0, 0, 1.0, 0.14, 0.04, '#f4f0e6'); fb.pop(); fb.pop(); }   // a chalk cross on the door
  }
  { const bb = L('ev_block');
    bb.push(0, 0, 0, ry); for (let i = -6; i <= 6; i++) { bb.push(i * 2.4, 0.15, z1 + 20 + Math.cos(i * 0.4) * 1.2, i * 0.3); bb.box(0, 0, 0, 0.6, 0.5, 2.2, '#4a3a28', TILE.bark); bb.pop(); }   // a boom of logs chained across the mouth
    shipSil(bb, 0, z1 + 34, Math.PI / 2, 1.2, '#6a3a26', '#1a120c'); bb.pop();   // one big dark ship behind it, sails set
  }
  buildTimeLooks(d, L, g, { TILE, bigSmoke, flagLine, kit: CUR_KIT, familyHouse, ground: (x, z) => terrainHeight(d, x, z) });   // the slow life of a harbour (systems/harbourtime.js)
  { const fa = L('ev_feast');
    { const [ax, az] = dockAt(R * 0.6, 1.4), pts = [[ax, yy + 4, az]]; fa.box(ax, yy, az, 0.2, 4.2, 0.2, '#6b4a2e', TILE.bark);   // bunting from the pier to the square, and lanterns along it
      for (let i = 1; i <= 3; i++) { const t = i / 3, x = ax * (1 - t), z = az * (1 - t); fa.box(x, yy, z, 0.2, 4.2, 0.2, '#6b4a2e', TILE.bark); pts.push([x, yy + 4, z]); }
      for (let i = 0; i < 3; i++) { flagLine(fa, pts[i], pts[i + 1], i); if (!d.noLamps) fa.box((pts[i][0] + pts[i + 1][0]) / 2, yy + 3.1, (pts[i][2] + pts[i + 1][2]) / 2, 0.3, 0.36, 0.3, '#ffd890', TILE.glow); } }
    { const [mx, mz] = dockAt(R * 0.3, 0); fa.box(mx, yy, mz, 0.35, 14, 0.35, '#6b4a2e', TILE.bark); fa.box(mx, yy + 14, mz, 0.8, 0.8, 0.8, '#d24a3e', TILE.flag);   // a maypole by the landing, bunting running down from it
      for (let i = 0; i < 6; i++) { const a = (i / 6) * Math.PI * 2, ex = mx + Math.cos(a) * 10, ez = mz + Math.sin(a) * 10; fa.box(ex, yy, ez, 0.2, 3.2, 0.2, '#6b4a2e', TILE.bark); flagLine(fa, [mx, yy + 13.6, mz], [ex, yy + 3.2, ez], i); }
      for (let i = 0; i < 8; i++) { const a = (i / 8) * Math.PI * 2, x = mx + Math.cos(a) * 3.2, z = mz + Math.sin(a) * 3.2; villager(fa, x, yy, z, a + Math.PI / 2, rng, pickCol(rng, ['fisher', 'oldsalt', 'child', 'docker'])); } }   // dancing round it
  }
}
function weekAndCustoms(d, rng, cr, g) {
  const { yy, R, dockTh, z1, at, dockAt } = g, ry = Math.PI / 2 - dockTh;
  const L = (k) => (cr[k] = cr[k] || new Builder());
  // market day (every harbour, once a week): more stalls, more people
  for (let i = 0; i < 5; i++) { const a = (i / 5) * Math.PI * 2 + 0.4, r = 7 + rng() * 2, x = Math.cos(a) * r, z = Math.sin(a) * r; marketStall(L('market'), x, yy, z, Math.atan2(-x, -z) + Math.PI, rng); villager(L('market'), x * 1.2, yy, z * 1.2, Math.atan2(-x, -z), rng, 'market'); }
  for (let i = 0; i < 8; i++) { const [x, z] = at(0.15, 0.5); villager(L('market'), x, yy, z, rng() * 6.28, rng, pickCol(rng, ['fisher', 'oldsalt', 'child', 'docker'])); }
  // its own festival day: bunting round the square, lanterns on the poles
  { const poles = 6, pts = [];
    for (let i = 0; i < poles; i++) { const a = (i / poles) * Math.PI * 2, x = Math.cos(a) * 10, z = Math.sin(a) * 10; L('festival').box(x, yy, z, 0.22, 5, 0.22, '#6b4a2e', TILE.bark); if (!d.noLamps) L('festival').box(x, yy + 5, z, 0.45, 0.45, 0.45, '#ffffff', TILE.glow); pts.push([x, yy + 4.8, z]); }
    L('festival').box(0, yy, 0, 0.26, 6.5, 0.26, '#6b4a2e', TILE.bark);
    for (let i = 0; i < poles; i++) { flagLine(L('festival'), pts[i], pts[(i + 1) % poles], i); flagLine(L('festival'), pts[i], [0, yy + 6.3, 0], i + 2); } }
  // lantern night (every harbour, once a week): little lanterns set afloat round the island
  for (let i = 0; i < 22; i++) { const th = rng() * Math.PI * 2, rho = shoreR(d, th) * (1.12 + rng() * 0.35); if (!d.noLamps && SEA_THINGS.lampFloats) floatLantern(L('lantern'), Math.cos(th) * rho, Math.sin(th) * rho); }
  // the village's own custom
  if (d.custom === 'kites') for (let i = 0; i < 4; i++) {
    const [x, z] = at(0.1, 0.6), h = yy + 9 + rng() * 5, c = BUNT[i % BUNT.length], s = 0.9 + rng() * 0.4, k = L('kites');
    k.tri([x - s, h, z], [x, h + s * 1.3, z], [x + s, h, z], c, TILE.flag); k.tri([x + s, h, z], [x, h + s * 1.3, z], [x - s, h, z], c, TILE.flag);
    k.tri([x - s, h, z], [x + s, h, z], [x, h - s * 1.6, z], c, TILE.flag); k.tri([x + s, h, z], [x - s, h, z], [x, h - s * 1.6, z], c, TILE.flag);
    for (let j = 1; j <= 3; j++) k.box(x + j * 0.25, h - s * 1.6 - j * 0.7, z, 0.28, 0.28, 0.28, BUNT[(i + j) % BUNT.length], TILE.flag);
  }
  if (d.custom === 'nightboats') for (let i = 0; i < 4; i++) { const th = dockTh + (i < 2 ? -1 : 1) * (0.95 + (i % 2) * 0.5), rho = shoreR(d, th) * 1.14 + (i % 2) * 5; boatAt(L('nightboats'), Math.cos(th) * rho, Math.sin(th) * rho, th, true); villager(L('nightboats'), Math.cos(th) * rho, 0.3, Math.sin(th) * rho, th, rng, 'fisher'); }
  if (d.custom === 'lanterns') { const k = 10, pts = []; for (let i = 0; i < k; i++) { const th = (i / k) * Math.PI * 2, rho = shoreR(d, th) * 0.5, x = Math.cos(th) * rho, z = Math.sin(th) * rho; L('lamps').box(x, yy, z, 0.16, 2.8, 0.16, '#3a3036', TILE.bark); L('lamps').box(x, yy + 2.8, z, 0.4, 0.44, 0.4, '#ffffff', TILE.glow); pts.push([x, yy + 2.6, z]); }
    for (let i = 0; i < k; i++) { const a = pts[i], c = pts[(i + 1) % k]; for (let j = 1; j < 4; j++) { const t = j / 4; L('lamps').box(a[0] + (c[0] - a[0]) * t, a[1] - Math.sin(t * Math.PI) * 0.6, a[2] + (c[2] - a[2]) * t, 0.26, 0.3, 0.26, '#ffffff', TILE.glow); } } }
  if (d.custom === 'laundry') for (let i = 0; i < 4; i++) {   // washing day, every day: lines of cloth between two poles
    const [x, z] = at(0.2, 0.62), a = rng() * 3.14, dx = Math.cos(a) * 2.4, dz = Math.sin(a) * 2.4, k = L('laundry');
    for (const sg of [-1, 1]) k.box(x + dx * sg, yy, z + dz * sg, 0.14, 2.6, 0.14, '#6b4a2e', TILE.bark);
    for (let j = 0; j < 5; j++) { const t = (j + 0.5) / 5, cx = x + dx * (t * 2 - 1), cz = z + dz * (t * 2 - 1); k.push(cx, yy + 1.2, cz, a); k.box(0, 0, 0, 0.62, 0.95 + (j % 2) * 0.3, 0.05, BUNT[(i + j) % BUNT.length], TILE.white); k.pop(); }
  }
  if (d.custom === 'statues') {   // small carved figures along the pier: by day they face the sea, after dusk they face the village
    for (let i = 0; i < 6; i++) {
      const side = i % 2 ? 1 : -1, [x, z] = dockAt(R * 0.3 + Math.floor(i / 2) * 3.4 + 2, side * 2.6);
      for (const [key, ang] of [['statuesDay', -dockTh], ['statuesNight', -dockTh + Math.PI]]) {
        const k = L(key); k.push(x, yy, z, ang); k.box(0, 0, 0, 0.55, 1.3, 0.4, '#8a7a62', TILE.bark); k.blob(0, 1.5, 0, 0.3, 0.32, 0.3, '#9a8a70', TILE.bark, 0.1, i); k.pop();
      }
    }
  }
  // a resident's story has ended: the harbour keeps a mark of it by the pier for good (harbourlife.js)
  if (arcIdOf(d)) { const prop = ARCS[arcIdOf(d)].prop, k = L('resident'), [x, z] = dockAt(R * 0.12, 4.2), [x2, z2] = dockAt(R * 0.12, -4.2), ry0 = -dockTh;
    k.push(x, yy, z, ry0);
    if (prop === 'bunting') { k.box(0, 0, -2.5, 0.2, 4, 0.2, '#6b4a2e', TILE.bark); k.box(0, 0, 2.5, 0.2, 4, 0.2, '#6b4a2e', TILE.bark); flagLine(k, [0, 3.9, -2.5], [0, 3.9, 2.5], 1); k.box(0, 2.2, 0, 0.12, 0.9, 2.2, '#f4f0e6', TILE.planks); }
    if (prop === 'dog') { k.box(0, 0.35, 0, 0.9, 0.45, 0.4, '#8a5a30', TILE.white); k.box(0.55, 0.65, 0, 0.4, 0.38, 0.34, '#8a5a30', TILE.white); k.box(0.62, 0.92, -0.14, 0.12, 0.2, 0.08, '#5a3a1c', TILE.white); k.box(0.62, 0.92, 0.14, 0.12, 0.2, 0.08, '#5a3a1c', TILE.white); for (const sx of [-0.3, 0.3]) for (const sz of [-0.14, 0.14]) k.box(sx, 0, sz, 0.12, 0.36, 0.12, '#6b4a2e', TILE.white); k.box(0.42, 0.62, 0, 0.06, 0.08, 0.38, '#d24a3e', TILE.white); }
    if (prop === 'lamp') { k.box(0, 0, 0, 0.18, 3.4, 0.18, '#3a3036', TILE.bark); k.box(0, 3.4, 0, 0.5, 0.55, 0.5, '#2a2a30', TILE.stone); k.box(0, 3.95, 0, 0.62, 0.12, 0.62, '#3a3036', TILE.bark); }
    if (prop === 'boat') { k.pop(); boatAt(k, ...dockAt(R * 0.35, 5.5), -dockTh + Math.PI / 2, false); const [bx, bz] = dockAt(R * 0.35, 5.5); k.box(bx, 0.4, bz, 0.08, 2.2, 0.08, '#6b4a2e', TILE.bark); k.tri([bx, 2.5, bz], [bx, 0.8, bz], [bx + Math.cos(dockTh) * 1.3, 0.9, bz + Math.sin(dockTh) * 1.3], '#d24a3e', TILE.flag); k.push(x, yy, z, ry0); }
    if (prop === 'chair') { k.box(0, 0, 0, 0.8, 0.5, 0.8, '#6b4a2e', TILE.planks); k.box(-0.36, 0.5, 0, 0.1, 0.9, 0.8, '#6b4a2e', TILE.planks); villager(k, 0, 0.25, 0, Math.PI / 2, mulberry32(d.seed + 5), 'oldsalt'); }
    if (prop === 'candles') for (let i = 0; i < 7; i++) { const a = (i / 7) * Math.PI * 2; k.box(Math.cos(a) * 1.6, 0, Math.sin(a) * 1.6, 0.14, 0.4 + (i % 3) * 0.15, 0.14, '#f4f0e6', TILE.white); k.box(Math.cos(a) * 1.6, 0.5 + (i % 3) * 0.15, Math.sin(a) * 1.6, 0.12, 0.14, 0.12, '#ffffff', TILE.glow); }
    if (prop === 'arch') { k.box(0, 0, -1.6, 0.22, 3.2, 0.22, '#f4f0e6', TILE.planks); k.box(0, 0, 1.6, 0.22, 3.2, 0.22, '#f4f0e6', TILE.planks); k.box(0, 3.2, 0, 0.3, 0.3, 3.6, '#f4f0e6', TILE.planks); for (let i = 0; i < 9; i++) k.box(0, 3.4, -1.6 + i * 0.4, 0.34, 0.3, 0.3, BUNT[i % BUNT.length], TILE.leaf); }
    if (prop === 'wall') { k.box(0, 0, 0, 0.5, 2.4, 4.5, '#e8e4dc', TILE.stone); k.box(0.26, 1.6, -1.2, 0.02, 0.12, 1.4, '#f8f8f8', TILE.white); }
    k.pop(); }
  // growth: the harbour does better the more you trade here
  { const b = L('grow1'); b.push(0, 0, 0, ry); boatAt(b, -3.8, z1 - 9, 0.15, false); boatAt(b, 3.9, z1 - 15, -0.1, false); b.pop(); }
  { const b = L('grow2'); for (let i = 0; i < 4; i++) { const [x, z] = dockAt(R * 0.62 + i * 1.6, 3 + (i % 2)); barrel(b, x, yy, z, 0.9); crateBox(b, x + 1, yy, z + 0.6, rng() * 3); }
    b.push(0, 0, 0, ry); for (let z = z1 - 12; z < z1; z += 5) { b.box(-1.35, 0.84, z, 0.14, 2.2, 0.14, '#6b4a2e', TILE.bark); b.box(-1.35, 3.0, z, 0.22, 0.22, 0.22, '#ffd890', TILE.glow); } b.pop(); }
  { const b = L('grow3'); b.push(0, 0, 0, ry); const zA = R * 0.62, zB = z1 - 1;
    b.box(-1.6, 0.84, zA, 0.2, 4, 0.2, '#6b4a2e', TILE.bark); b.box(1.6, 0.84, zA, 0.2, 4, 0.2, '#6b4a2e', TILE.bark); b.box(0, 4.6, zA, 3.6, 0.6, 0.25, '#d24a3e', TILE.planks);
    flagLine(b, [-1.4, 4.2, zA], [-1.4, 2.6, zB], 0); flagLine(b, [1.4, 4.2, zA], [1.4, 2.6, zB], 3); b.pop(); }
}

function decorate(d, rng, A, B, D, extra) {
  const T = d.type, band = isleBand(d);
  if (d.nm && d.type !== 'harbour') { nmDecor(d, rng, A, B, D, extra, { terrainHeight, shoreR, deadTree, Builder, glow: mats.glow }); if (isPainted(d)) finishWild(d, { A, B, D, terrainHeight, shoreR, palm }); return; }   // the Depths and the Corpse Light (namedisles.js)
  if (d.lm) { lmDecor(d, rng, A, B, D, extra, { terrainHeight, shoreR, spot, palm, fern, flowers, mossRock, houseKind, person, beachedBoat, washing, crateBox, barrel, driftwood, chest, lighthouse }); if (isPainted(d)) finishWild(d, { A, B, D, terrainHeight, shoreR, palm }); return; }
  if (d.blight) { blightDecor(d, rng, A); extra.hutB = new Builder(); darkHut(d, rng, extra.hutB); return; }   // the hut in its own mesh: hidden until the story reaches it
  DSTYLE = darkStyle(d);
  const palms = (n, t0, t1, hMin = 0.8, s0 = 0.9) => {
    for (let i = 0; i < n; i++) { const p = spot(d, rng, t0, t1, hMin); if (!p) continue; const sc = s0 + rng() * 0.5; if (palmStands(d, p[0], p[2])) palm(A, B, D, p[0], p[1], p[2], rng, sc); else rng(); }   // the region thins its coconut palms (flora.js palmK); the rng is spent the same, so nothing else moves
  };
  const rocks = (n, t0, t1, r = 1.1) => {
    for (let i = 0; i < n; i++) {
      const p = spot(d, rng, t0, t1, 0.3);
      if (p) { const sx = r * (0.7 + rng() * 0.8), sy = r * (0.6 + rng() * 0.5), sz = r * (0.7 + rng() * 0.8); bandRock(A, band, p[0], p[1], p[2], sx, sy, sz, rng() > 0.5 ? '#cfc9bf' : '#e2dbcc', TILE.stone, i + d.seed); }   // the band's shape (isleforms.js)
    }
  };
  const cult = (n, tr) => {
    for (let i = 0; i < n; i++) {
      const th = (i / n) * Math.PI * 2 + 0.3, x = Math.cos(th) * d.r * tr, z = Math.sin(th) * d.r * tr, h = terrainHeight(d, x, z);
      if (h > 0.4) monolith(D, x, h, z, 2.4 + rng() * 1.6, 0.7);
    }
  };
  const shrooms = (n) => {
    for (let i = 0; i < n; i++) { const p = spot(d, rng, 0.2, 0.9, 0.5); if (p) mushroom(D, p[0], p[1], p[2], 0.8 + rng() * 0.8); }
  };
  const bushes = (n) => {
    for (let i = 0; i < n; i++) { const p = spot(d, rng, 0.2, 0.9, 0.6); if (p) B.blob(p[0], p[1] + 0.35, p[2], 0.9, 0.7, 0.9, rng() > 0.5 ? COL.g2 : COL.g1, TILE.white, 0.2, i); }
  };

  // a few bright fruit on the ground/in the bushes, so you can tell what an island grows
  if (T === 'jungle' || T === 'sandbar') {
    const fc = FRUITS[fruitOf(d)].color, nf = T === 'jungle' ? 7 : 3;
    for (let i = 0; i < nf; i++) { const p = spot(d, rng, 0.15, 0.85, 0.5); if (p) B.blob(p[0], p[1] + 0.4, p[2], 0.34, 0.34, 0.34, fc, TILE.white, 0.05, i); }
  }
  const scatter = (n, t0, t1, hMin, fn) => { for (let i = 0; i < n; i++) { const p = spot(d, rng, t0, t1, hMin); if (p) fn(p); } };
  if (T === 'jungle') {
    scatter(7, 0.2, 0.85, 0.7, (p) => fern(A, p[0], p[1], p[2], rng));
    scatter(4, 0.25, 0.85, 0.7, (p) => flowers(B, p[0], p[1], p[2], rng));
    scatter(2, 0.3, 0.8, 0.7, (p) => fallenLog(A, p[0], p[1], p[2], rng() * 3));
    scatter(2, 0.3, 0.8, 0.7, (p) => stump(A, p[0], p[1], p[2]));
    scatter(2, 0.4, 0.9, 0.5, (p) => mossRock(A, p[0], p[1], p[2], 0.7 + rng() * 0.5, rng));
  }
  if (T === 'sandbar' || T === 'treasure') {
    scatter(5, 0.55, 1.0, 0.15, (p) => shell(A, p[0], p[1], p[2], rng));
    scatter(2, 0.6, 1.0, 0.15, (p) => driftwood(A, p[0], p[1], p[2], rng() * 3));
    if (T === 'treasure') scatter(2, 0.3, 0.8, 0.6, (p) => stump(A, p[0], p[1], p[2]));
  }
  if (T === 'rocky') scatter(4, 0.2, 0.9, 0.3, (p) => mossRock(A, p[0], p[1], p[2], 0.9 + rng() * 0.8, rng));
  if (d.stacks) for (let i = 0; i < d.stacks; i++) {   // sea stacks standing just off the shore, white with spray at the foot
    const th = rng() * 6.283, R = shoreR(d, th) * (1.0 + rng() * 0.08), x = Math.cos(th) * R, z = Math.sin(th) * R, hh = 3 + rng() * 5, w = 0.9 + rng() * 0.8;
    if (i === 0) d.stackAt = [];
    d.stackAt.push([x, z, w]);   // where they stand, for the foam round their feet (seafoam.js)
    A.cyl(x, -2, z, w, band >= 2 ? w * 0.75 : w * 0.55, hh + 2, band >= 2 ? 4 : 6, rng() > 0.5 ? '#8a8478' : '#7a746c', TILE.stone, true, '#6e8a52');
    A.blob(x, 0.1, z, w * 1.5, 0.18, w * 1.5, '#f2f6f6', TILE.white, 0.3, i);
  }
  switch (T) {
    case 'volcano': {
      const rim = terrainHeight(d, shoreR(d, 0) * 0.22, 0);
      A.blob(0, rim - d.H * 0.1, 0, d.r * 0.2, 0.3, d.r * 0.2, '#ffffff', TILE.glow, 0.15, 7);              // lava in the crater
      if (DSTYLE === 'wrong') D.blob(0, rim - d.H * 0.08, 0, d.r * 0.19, 0.28, d.r * 0.19, '#ffffff', TILE.spore, 0.15, 8);          // ...sick magenta when it is dark
      for (let i = 0; i < 3; i++) { const a = rng() * 6.28; A.box(Math.cos(a) * d.r * 0.3, rim - d.H * 0.25, Math.sin(a) * d.r * 0.3, 0.4, d.H * 0.2, 0.4, '#ffffff', TILE.glow); } // lava trickles
      for (let i = 0; i < 6; i++) A.blob(Math.sin(i * 1.7) * 0.6 + i * 0.5, rim + 1.2 + i * 1.3, Math.cos(i * 2.3) * 0.6, 0.6 + i * 0.3, 0.45 + i * 0.2, 0.6 + i * 0.3, i < 2 ? '#8a8486' : '#c8c4c6', TILE.white, 0.35, i + 30); // smoke
      for (let i = 0; i < 4; i++) { const p = spot(d, rng, 0.45, 0.8, 0.5); if (p) { A.cyl(p[0], p[1] - 0.2, p[2], 0.14, 0.06, 2.4, 4, '#2a2224', TILE.bark, false); A.push(p[0], p[1] + 1.5, p[2], rng() * 6, 1, 1, 1, 0, 0.9); A.cyl(0, 0, 0, 0.05, 0.02, 0.9, 3, '#2a2224', TILE.bark, false); A.pop(); } }
      for (let i = 0; i < 6; i++) { const p = spot(d, rng, 0.5, 1.0, 0.2); if (p) A.blob(p[0], p[1] + 0.2, p[2], 0.8 + rng() * 0.7, 0.5 + rng() * 0.4, 0.8 + rng() * 0.7, '#3a3236', TILE.stone, 0.3, i); }
      palms(2, 0.82, 0.95, 0.2, 0.7);
      break;
    }
    case 'atoll': {
      for (let i = 0; i < 9; i++) { const th = rng() * Math.PI * 2, t = 0.7 + rng() * 0.15, x = Math.cos(th) * shoreR(d, th) * t, z = Math.sin(th) * shoreR(d, th) * t, h = terrainHeight(d, x, z); if (h > 0.4) palm(A, B, D, x, h, z, rng, 0.8 + rng() * 0.4); }
      { const th = rng() * Math.PI * 2, t = 0.76, x = Math.cos(th) * shoreR(d, th) * t, z = Math.sin(th) * shoreR(d, th) * t, h = Math.max(0.3, terrainHeight(d, x, z)); houseKind(A, B, x, h, z, th + Math.PI / 2, rng, 'stilt');
        const cr = extra.crowd = { dawn: new Builder(), day: new Builder() };
        villager(cr.dawn, x * 0.8, Math.max(0.3, terrainHeight(d, x * 0.8, z * 0.8)), z * 0.8, th + Math.PI, rng, 'fisher');
        villager(cr.day, x * 0.85, Math.max(0.3, terrainHeight(d, x * 0.85, z * 0.85)), z * 0.85, th + Math.PI, rng, 'fisher'); villager(cr.day, x * 0.9 + 1, Math.max(0.3, terrainHeight(d, x * 0.9 + 1, z * 0.9)), z * 0.9, th, rng, 'child'); }
      D.cyl(0, -1.5, 0, 0.6, 0.35, 4.5, 4, '#ffffff', TILE.void, true);   // something stands up in the lagoon at night
      break;
    }
    case 'mangrove': {
      const tree = (x, z, s) => {   // a mangrove: a trunk on arching stilt roots, a dark low canopy
        const h = Math.max(0.1, terrainHeight(d, x, z));
        A.cyl(x, h + 0.6 * s, z, 0.2 * s, 0.14 * s, 2.6 * s, 5, '#5a4a36', TILE.bark, false);
        for (let k = 0; k < 5; k++) {
          const a = k * 1.26 + rng() * 0.4, ox = Math.cos(a) * 1.3 * s, oz = Math.sin(a) * 1.3 * s;
          A.push(x, h + 0.9 * s, z, -a + Math.PI / 2, 1, 1, 1, 0, -0.75); A.cyl(0, -0.9 * s, 0, 0.06 * s, 0.08 * s, 0.95 * s, 4, '#6a5a44', TILE.bark, false); A.pop();
          A.cyl(x + ox, h - 0.7, z + oz, 0.07 * s, 0.07 * s, 0.9 * s, 4, '#5a4a36', TILE.bark, false);
        }
        for (let k = 0; k < 4; k++) A.blob(x + (k - 1.5) * 0.9 * s, h + 3.2 * s + (k % 2) * 0.4, z + (k % 2 ? 0.6 : -0.5) * s, 1.6 * s, 0.75 * s, 1.4 * s, k % 2 ? '#2e5e34' : '#5a8a2a', TILE.white, 0.25, k + x);
        for (let k = 0; k < 3; k++) D.box(x + (k - 1) * 0.7 * s, h + 1.4 * s, z, 0.06, 1.1 * s, 0.06, '#7a8a6a', TILE.rope);   // hanging moss
        if (DSTYLE === 'wrong') D.box(x + 0.2, h + 0.5, z + 0.5, 0.08, 0.06, 0.06, '#ffffff', TILE.spore); D.box(x + 0.4, h + 0.5, z + 0.5, 0.08, 0.06, 0.06, '#ffffff', TILE.spore);
      };
      for (let i = 0; i < 9; i++) { const th = rng() * Math.PI * 2, t = 0.25 + rng() * 0.8; tree(Math.cos(th) * shoreR(d, th) * t, Math.sin(th) * shoreR(d, th) * t, 0.8 + rng() * 0.5); }
      for (let i = 0; i < 2; i++) { const th = rng() * Math.PI * 2, x = Math.cos(th) * shoreR(d, th) * 1.05, z = Math.sin(th) * shoreR(d, th) * 1.05; // herons in the shallows
        B.cyl(x, -0.2, z, 0.03, 0.03, 0.9, 3, '#e0d8c0', TILE.white, false); B.blob(x, 0.85, z, 0.25, 0.18, 0.4, '#f4f0e8', TILE.white, 0.05, i); B.box(x, 1.0, z + 0.3, 0.05, 0.4, 0.05, '#f4f0e8', TILE.white); B.box(x, 1.4, z + 0.42, 0.06, 0.05, 0.25, '#e0a030', TILE.white); }
      break;
    }
    case 'sandbar':
      palms(1 + Math.floor(rng() * 3), 0.0, 0.6, 0.45, 0.8);
      rocks(2, 0.2, 0.9, 0.7);
      { const p = spot(d, rng, 0.0, 0.7, 0.3); if (p) { monolith(D, p[0], p[1], p[2], 2.2, 0.6); D.blob(p[0] + 1.5, p[1] + 0.2, p[2], 0.5, 0.3, 0.8, '#ffffff', TILE.bone, 0.2, 1); } }
      break;
    case 'jungle':
      if (d.form === 'canopy') { const nb = 5 + Math.floor(rng() * 3); for (let i = 0; i < nb; i++) { const p = spot(d, rng, 0.1, 0.85, 0.9); if (p) broadleaf(A, B, p[0], p[1], p[2], 0.9 + rng() * 0.4, i); } }   // fewer, broader trees in place of the palms
      else palms(8 + Math.floor(rng() * 5), 0.15, 0.9, 0.9, 1.0);
      bushes(5 + Math.floor(rng() * 4));
      rocks(3, 0.5, 1.0);
      shrooms(5 + Math.floor(rng() * 3));
      cult(5, 0.3);
      break;
    case 'rocky': {
      if (d.heskLight) { heskLight(A, D, extra, d, rng); break; }   // Hesper's rock: the tower, the keeper's house, her boat
      const n = d.form === 'mesa' ? 0 : d.form === 'arch' ? 1 + Math.floor(rng() * 2) : 3 + Math.floor(rng() * 3);   // a mesa is its own feature; the arch takes the place of most spires
      for (let i = 0; i < n; i++) {
        const p = spot(d, rng, 0.0, 0.7, 1.5);
        if (p) { const [sr, sh, sides, top] = bandSpire(band, 1.6 + rng() * 1.6, 3.5 + rng() * 4.5, i); A.cyl(p[0], p[1] - 0.5, p[2], sr, top, sh, sides, rng() > 0.4 ? '#d6d0c6' : '#e8e0d0', TILE.stone); }
      }
      if (d.form === 'arch') seaArch(A, d, shoreR(d, d.archTh), (x, z) => terrainHeight(d, x, z));
      rocks(5, 0.3, 1.0, 1.4);
      palms(1, 0.5, 0.9, 0.8, 0.7);
      { const p = spot(d, rng, 0.0, 0.4, 2); if (p) monolith(D, p[0], p[1], p[2], 4.5, 1.1); }
      if (hasLighthouse(d)) { const p = spot(d, rng, 0.45, 0.8, 0.9, 60); if (p) { lighthouse(A, extra, p[0], p[1] - 0.3, p[2], 1.0, d); d.lhPos = { x: p[0], z: p[2] }; } }
      shrooms(3);
      break;
    }
    case 'treasure': {
      palms(5 + Math.floor(rng() * 3), 0.2, 0.9, 0.7, 0.9);
      bushes(3);
      rocks(3, 0.5, 1.0);
      // ruined arch
      const ap = spot(d, rng, 0.0, 0.25, 1.0, 40) || [0, terrainHeight(d, 0, 0), 0, 0];
      A.push(ap[0], ap[1] - 0.2, ap[2], rng() * 3);
      A.box(-1.5, 0, 0, 0.9, 3.4, 0.9, '#ffffff', TILE.stone);
      A.box(1.5, 0, 0, 0.9, 2.4, 0.9, '#ffffff', TILE.stone);
      A.box(-0.4, 3.2, 0, 3.6, 0.7, 0.9, '#ffffff', TILE.stone);
      A.pop();
      if (DSTYLE === 'wrong') { D.push(ap[0], ap[1] - 0.2, ap[2], 0); D.box(0, 0, 0.1, 0.9, 1.2, 0.9, '#ffffff', TILE.void); D.pop(); }
      // the chest's hiding place is decided by the island's riddle (see lore.makePuzzle)
      {
        const pz = d.puzzle;
        let place = null;
        if (pz.kind === 'palm') {
          for (const t of [0.82, 0.74, 0.66]) {
            const px = Math.cos(pz.angle) * shoreR(d, pz.angle) * t, pzz = Math.sin(pz.angle) * shoreR(d, pz.angle) * t, ph = terrainHeight(d, px, pzz);
            if (ph > 0.5) { palm(A, B, D, px, ph, pzz, rng, 1.7); place = [px - Math.cos(pz.angle) * 3, pzz - Math.sin(pz.angle) * 3]; break; }
          }
        }
        if (!place) {
          for (let k = 0; k < 40 && !place; k++) {
            const th = pz.angle + (rng() - 0.5) * 0.7, t = 0.4 + rng() * 0.3, x = Math.cos(th) * shoreR(d, th) * t, zz = Math.sin(th) * shoreR(d, th) * t;
            if (terrainHeight(d, x, zz) > 0.7) place = [x, zz];
          }
        }
        if (!place) place = [Math.cos(pz.angle) * d.r * 0.4, Math.sin(pz.angle) * d.r * 0.4];
        d.marker = { x: place[0], z: place[1], y: terrainHeight(d, place[0], place[1]) };
      }
      shrooms(3);
      cult(4, 0.62);
      for (let i = 0; i < 2; i++) { const p = spot(d, rng, 0.2, 0.9, 0.6); if (p) D.blob(p[0], p[1] + 0.2, p[2], 0.45, 0.28, 0.7, '#ffffff', TILE.bone, 0.25, i); }
      break;
    }
    case 'harbour': {
      const dockRoll = rng(), dockTh = d.dockTh;   // Tama's pier faces the start
      const SD = d.drawn ? { build: () => {} } : STYLE_DEF[d.style || 'classic'] || STYLE_DEF.classic;   // a drawn harbour brings its own village (drawnharbours.js)
      PAINT = SD.paint ? { walls: SD.paint.walls, roofs: SD.paint.roofs } : null;
      CUR_KIT = kitFor(d); { const L = d.mark && HOUSE_FAMILY === 'region' && lookOf(d.id, 1337); if (CUR_KIT && L && L.kit) Object.assign(CUR_KIT, L.kit); } if (CUR_KIT && isPainted(d) && !d.fogHaven) CUR_KIT.fin = true; if (CUR_KIT && ['free', 'reef', 'drowned'].includes(d.region)) CUR_KIT.plainEnds = true; if (CUR_KIT && (d.region === 'free' || d.region === 'lantern') && !d.noLamps && !d.fogHaven) CUR_KIT.lit = litWindows(A, extra, d.region === 'lantern');   // one family and one palette for the whole harbour (its region's)
      if (d.custom === 'whitewash') PAINT = SD.paint ? { ...PAINT, wall: '#f4f0e8' } : { wall: '#f4f0e8', roof: '#3c78c8' };   // whitewash keeps each style's own roofs
      NO_CHILD = d.custom === 'nochildren';
      const n = Math.round((6 + Math.floor(rng() * 3)) * Math.max(1, d.r / 25));
      let placed = 0;
      const housesLog = [], feet = [];   // feet: each house's footprint as built (its own frame), for the harbour finish
      const hk = (a, b, x, y, z, ry, r, k) => {
        housesLog.push([x, z]);
        const i0 = a.p.length, out = houseKind(a, b, x, y, z, ry, r, k), c = Math.cos(ry), sn = Math.sin(ry);
        let hw = 0.8, front = 0.8, rad = 1.2;
        for (let i = i0; i < a.p.length; i += 3) { if (a.p[i + 1] > y + 1.6) continue; const dx = a.p[i] - x, dz = a.p[i + 2] - z; hw = Math.max(hw, Math.abs(dx * c - dz * sn)); front = Math.max(front, dx * sn + dz * c); rad = Math.max(rad, Math.hypot(dx, dz)); }
        feet.push({ x, z, ry, kind: k, hw: Math.min(hw, 3.6), front: Math.min(front, 3.4), r: Math.min(rad, 4) });
        return out;
      };
      CUR_FLAG = d.flag; CUR_EXTRA = extra;
      const calm = isPainted(d), SPARE = new Builder();   // the painted islands are calmer: small clutter is built into a buffer nobody draws, so nothing else moves
      const VS = { d, rng, dockTh, A, B, D, extra, kit: CUR_KIT, houseKind: hk, flag: d.flag, spot, palm, barrel, crateBox, fishRack, fence, ropeCoil, beachedBoat, shoreR, terrainHeight, angleDiff, paint: SD.paint, boatAt, lighthouse, deadTree };
      if (calm && d.id !== '0,-1') {   // the village style's own small things: one cask, crate or coil in three, one rack or fence in two
        const thin = (fn, k) => { let i = 0; return (b, ...rest) => fn(i++ % k ? SPARE : b, ...rest); };
        Object.assign(VS, { barrel: thin(barrel, 3), crateBox: thin(crateBox, 3), ropeCoil: thin(ropeCoil, 3), fishRack: thin(fishRack, 2), fence: thin(fence, 2) });
      }
      if (SD.build) SD.build(VS);
      if (d.drawn) { buildDrawn({ ...VS, feet, recordSpot }); CUR_CLEAR = (x, y, z) => drawnClear(d, x, y, z, terrainHeight(d, x || 0.001, z)); }
      if (d.sh && d.sh.H > 2.6) stairs(VS);                                                  // steps up the ramp from the pier
      if (d.sh && (d.sh.id === 'terraced' || d.sh.id === 'hill')) slopeHouses(VS, 4 + Math.floor(rng() * 4));   // houses down the slope, on their own levels
      const tamaLook = d.id === '0,-1' ? TAMA_LOOK : null, tamaHouses = [];
      if (tamaLook) setFin(TAMA_FIN[tamaLook]);   // the houses' finish (no rng: the layout stays exactly the same)
      for (let i = 0; i < n * 2 && placed < n && !SD.build; i++) {
        const th = (i / (n * 2)) * Math.PI * 2 + rng() * 0.3;
        if (Math.abs(angleDiff(th, dockTh)) < 0.55) continue;
        const rho = shoreR(d, th) * (0.28 + rng() * 0.38);
        const x = Math.cos(th) * rho, z = Math.sin(th) * rho;
        const kind = placed === 0 ? 'tavern' : placed === 1 && (rng() < 0.45 || d.custom === 'bells') ? (d.id === '0,-1' ? 'belltower' : 'church') : pickCol(rng, ['cottage', 'colonial', 'colonial', 'planter', 'thatch', 'thatch', 'townhouse', 'round', 'stilt', 'warehouse']);
        { const T = tamaLook ? TAMA_NOW.n : 0, gone = T >= 3 && placed === GONE_HOUSE, blue = T >= 5 && placed === BLUE_HOUSE;   // what is different at home (tamathings.js)
          if (CUR_KIT && tamaLook) { CUR_KIT.doorsHere = TAMA_DOORS; CUR_KIT.door = blue ? BLUE : null; }   // no other door at Tama is blue, ever
          hk(gone ? SPARE : A, gone ? SPARE : B, x, d.H - 0.1, z, Math.atan2(-x, -z), rng, kind);
          if (CUR_KIT) CUR_KIT.door = null;
          if (gone) grassPlot(A, x, d.H - 0.02, z); }
        tamaHouses.push({ x, z, ry: Math.atan2(-x, -z), kind });
        if (kind === 'tavern') extra.tavern = { x, z, ry: Math.atan2(-x, -z) };
        placed++;
      }
      if (tamaLook) d.homes = tamaHouses;   // where Tama's houses stand (scripts/chapter_checks.cjs)
      // the flag at the landing, a few broken walls on the shore (Tama and about half the ports), and washing lines between the houses
      if (!d.drawn) landingFlag(VS);
      if (d.id !== '0,-1' && !d.fogHaven && !d.drawn) regionProps(d, A, B, dockTh, housesLog);   // each water's own things on the quay (2026-11-28)
      if ((d.id === '0,-1' || rng() < 0.5) && !d.nm && !d.drawn) ruins(VS, dockTh + (rng() < 0.5 ? -1 : 1) * (1.2 + rng() * 0.45));
      for (let i = 0, nl = 2 + Math.floor(rng() * 3); i < nl && housesLog.length; i++) {
        const [hx, hz] = housesLog[Math.floor(rng() * housesLog.length)], a = rng() * 6.28, lx = hx + Math.cos(a) * 4.4, lz = hz + Math.sin(a) * 4.4;
        if (Math.hypot(lx, lz) > shoreR(d, Math.atan2(lz, lx)) * 0.75 || Math.abs(angleDiff(Math.atan2(lz, lx), dockTh)) < 0.4) continue;
        laundry(calm ? { ...VS, A: SPARE, B: SPARE, D: SPARE } : VS, lx, lz, a + Math.PI / 2);
      }
      // lighthouse opposite the dock (not every harbour has one)
      const lth = dockTh + Math.PI + (rng() - 0.5) * 0.6, lr = shoreR(d, lth) * 0.74;
      if (hasLighthouse(d)) { lighthouse(A, extra, Math.cos(lth) * lr, Math.min(d.H, terrainHeight(d, Math.cos(lth) * lr, Math.sin(lth) * lr)) - 0.2, Math.sin(lth) * lr, 1, d); d.lhPos = { x: Math.cos(lth) * lr, z: Math.sin(lth) * lr }; }
      // dock
      const R = shoreR(d, dockTh), z0 = R * 0.55, z1 = R + 14, zc = (z0 + z1) / 2;
      d.dock = { x: Math.cos(dockTh) * (R + 10), z: Math.sin(dockTh) * (R + 10), th: dockTh };   // where you moor (local)
      d.dockGeom = { R, z0, z1 };
      const ry = Math.PI / 2 - dockTh;
      A.push(0, 0, 0, ry);
      A.box(0, 0.62, zc, 2.8, 0.22, z1 - z0, '#ffffff', TILE.planks);
      for (let z = z0 + 3; z < z1; z += 3.6) for (const sx of [-1.45, 1.45]) A.cyl(sx, -1.8, z, 0.17, 0.15, 2.9, 5, '#ffffff', TILE.bark);
      for (let z = z0 + 3; z < z1; z += 3.6) for (const sx of [-1.45, 1.45]) A.cyl(sx, -0.15, z, 0.2, 0.2, 0.7, 5, '#2f3a2c', TILE.bark);   // the wet, weeded band where the piles meet the sea (no rng: the layout is unchanged; style and realism audit 2026-12-15)
      for (let z = z0 + 6; z < z1 - 2; z += 7) {
        const sx = rng() > 0.5 ? 1 : -1; if (d.drawn) continue;
        A.cyl(sx * 0.9, 0.84, z, 0.5, 0.5, 0.9, 6, '#ffffff', TILE.planks);
        if (rng() > 0.4) A.box(-sx * 0.8, 0.84, z + 1.4, 1, 0.9, 1, '#ffffff', TILE.planks);
      }
      A.box(1.35, 0.84, z1 - 0.4, 0.14, 1.8, 0.14, '#6b4a2e', TILE.bark);
      if (!d.noLamps) A.box(1.35, 2.6, z1 - 0.4, 0.24, 0.24, 0.24, '#ffd890', TILE.glow);   // (the pier-head lamp: not at Caravan Reef)
      if (d.id === '0,-1' && TAMA_NOW.n >= 1) pierChair(A, z1);
      if (d.id === '0,-1' && TAMA_NOW.n >= 2) { const N = new Builder(); N.push(0, 0, 0, ry); const mat = namePost(A, N, z1); N.pop(); (extra.states = extra.states || []).push({ b: N, mat, when: () => true }); }
      A.pop();
      // a small side jetty for the harbour's own boats (owner, 2026-11-14): the rowboat and the fishing boat moor here, never at the
      // main pier, so nothing can pin the captain's ship against it. About 40 degrees round the shore from the pier, same side each time.
      { const jTh = dockTh + (hash2(d.seed, 31, 7) & 1 ? 0.7 : -0.7), jR = shoreR(d, jTh), j0 = jR * 0.8, j1 = jR + 7, side = Math.sign(angleDiff(jTh, dockTh)) || 1;
        d.jetty = { th: jTh, R: jR, z0: j0, z1: j1, side };   // (local) the fishing boat's berth and the solids read it
        A.push(0, 0, 0, Math.PI / 2 - jTh);
        A.box(0, 0.55, (j0 + j1) / 2, 1.8, 0.2, j1 - j0, '#ffffff', TILE.planks);
        for (let z = j0 + 2; z < j1; z += 3) for (const sx of [-0.9, 0.9]) A.cyl(sx, -1.8, z, 0.14, 0.12, 2.7, 5, '#ffffff', TILE.bark);
        A.cyl(0.7 * side, 0.75, j1 - 0.6, 0.3, 0.3, 0.6, 6, '#6b4a2e', TILE.bark);   // a bollard
        // the rowboat, tied up on the jetty's near side (the fishing boat berths on the far side: traffic.js). Its shape is rowboat.js;
        // it lies a little on one side, by the harbour's own hash and never the island's rng
        A.push(2.4 * side, -0.15, j1 - 3, -0.15 * side, 1, 1, 1, 0, ((hash2(d.seed, 58, 3) % 9) - 4) * 0.012);
        rowboat(A, CUR_KIT ? CUR_KIT.trim : '#f8f4ea', d.seed);
        A.pop();
        A.pop(); }
      // the back stair (systems/harbours.js, the back door): stone steps down into the water on the far side from the jetty, a gate at the top
      { const sTh = dockTh - (hash2(d.seed, 31, 7) & 1 ? 1 : -1) * 1.05, sR = shoreR(d, sTh), r0 = sR * 0.86, r1 = sR + 2.6, n = 8;
        const h0 = Math.max(0.7, Math.min(d.H - 0.1, terrainHeight(d, Math.cos(sTh) * r0, Math.sin(sTh) * r0)));
        d.backStair = { th: sTh, r: sR + 4 };
        A.push(0, 0, 0, Math.PI / 2 - sTh);
        const sl = (r1 - r0) / n;
        for (let i = 0; i < n; i++) {
          const y = h0 - (h0 + 0.9) * (i / (n - 1)), z = r0 + sl * (i + 0.5), wet = y < 0.4;
          A.box(0, -1.8, z, 1.8, y + 1.8, sl + 0.05, wet ? '#5a6650' : '#8a8478', TILE.stone);   // a step; the low ones green with weed
          for (const sx of [-1.1, 1.1]) A.box(sx, -1.8, z, 0.4, y + 2.1, sl + 0.05, wet ? '#4e5a46' : '#7a746a', TILE.stone);   // the cheek walls
        }
        A.cyl(1.35, -0.6, r1 - 0.4, 0.12, 0.12, 1.5, 5, '#3a3430', TILE.bark); A.box(1.35, 0.75, r1 - 0.4, 0.34, 0.06, 0.34, '#2e2a26');   // a mooring post with an iron ring
        for (const sx of [-1.15, 1.15]) A.box(sx, h0, r0 - 0.4, 0.3, 2.3, 0.3, '#7a746a', TILE.stone);   // the gate posts
        if (TAMA_GATE && d.id === '0,-1') { A.push(-1.05, 0, r0 - 0.4, 1.35); A.box(0.95, h0, 0, 1.9, 1.9, 0.12, '#4a3626', TILE.planks); A.pop(); }   // Tama's, once the captain has been far out: open (systems/uncanny.js)
        else A.box(0, h0, r0 - 0.4, 1.9, 1.9, 0.12, '#4a3626', TILE.planks);   // and the gate, shut
        A.pop(); }
      // quayside clutter
      for (let i = 0; i < 6; i++) {
        let th = dockTh + (rng() - 0.5) * 1.1; const rho = shoreR(d, th) * (0.5 + rng() * 0.3);
        if (tamaLook) { const lat = rho * Math.sin(th - dockTh); if (Math.abs(lat) < 5) th = dockTh + (lat < 0 ? -1 : 1) * Math.asin(Math.min(1, 5 / rho)); }   // off the street
        const x = Math.cos(th) * rho, z = Math.sin(th) * rho, k = i % 3;
        const gy = Math.min(d.H - 0.1, terrainHeight(d, x, z) - 0.05);
        const A2 = d.drawn || (calm && i > 1) ? SPARE : A;
        if (k === 0) { barrel(A2, x, gy, z, 0.9 + rng() * 0.3); barrel(A2, x + 0.8, gy, z + 0.2, 0.8); }
        else if (k === 1) { crateBox(A2, x, gy, z, rng() * 3); crateBox(A2, x + 0.1, gy + 0.8, z, rng() * 3, 0.8); }
        else ropeCoil(A2, x, gy, z, 1.1);
      }
      for (let i = 0; i < 2; i++) { const th = dockTh + Math.PI * 0.5 + i * Math.PI * 0.9 + rng() * 0.4, rho = shoreR(d, th) * 0.62; fishRack(calm ? SPARE : A, Math.cos(th) * rho, Math.min(d.H - 0.1, terrainHeight(d, Math.cos(th) * rho, Math.sin(th) * rho) - 0.05), Math.sin(th) * rho, rng() * 3); }
      { const th = dockTh - 1.4 - rng() * 0.6, rho = shoreR(d, th) * 0.86; fence(calm ? SPARE : A, Math.cos(th) * rho, Math.min(d.H - 0.1, terrainHeight(d, Math.cos(th) * rho, Math.sin(th) * rho) - 0.05), Math.sin(th) * rho, th + 1.57, 5); }
      { const th = dockTh + 0.7 + rng() * 0.5, rho = shoreR(d, th) * 0.97, h = terrainHeight(d, Math.cos(th) * rho, Math.sin(th) * rho); if (h > 0.1 && !d.drawn) beachedBoat(A, Math.cos(th) * rho, h, Math.sin(th) * rho, th + 1.57); }
      { const sv = d.services, who = PEOPLE.find((p) => p.at === d.id);   // the island is the menu (2026-12-24): its places stand by the landing
        harbourPlaces({ d, extra, R, g: (x, z) => Math.min(d.H - 0.1, terrainHeight(d, x, z)), who: who ? seatSide(d) : 0, broken: brokenAt(d, CUR_WORLD ? CUR_WORLD.seed : 1337),
        only: sv ? (id) => id === 'board' || id === 'kitchen' || sv.includes(id) : null,
        art: d.drawn ? { wright: drawnSlip } : null,
        tavern: (a, b, x, y, z, ry, r) => { if (d.drawn) recordSpot(extra, x, y, z, ry, 'tavern', drawnTavern(a || A, b || B, a ? b : D, x, y, z, ry)); else if (d.id === '0,-1') { hk(a || A, b || B, x, y, z, ry, r, 'tavern'); tamaHouses.push({ x, z, ry, kind: 'tavern' }); } else houseKind(a || A, b || B, x, y, z, ry, r, 'tavern'); }, person: (b, kind, x, y, z, ry, r) => villager(b, x, y, z, ry, r, kind) }); }
      // people, by the hour (see villagePhase): who is out depends on the time of day and on the village's mood
      {
        const lively = d.lively, n = (k) => Math.max(1, Math.round(k * (0.4 + lively)));
        const cr = extra.crowd = { dawn: new Builder(), day: new Builder(), evening: new Builder(), night: new Builder(), siesta: new Builder() };
        const Rp = R * (d.sh || d.drawn ? 1.3 : 1), yy = d.H - 0.1, at = (t0, t1) => { const th = rng() * Math.PI * 2, rho = shoreR(d, th) * (t0 + rng() * (t1 - t0)); return [Math.cos(th) * rho, Math.sin(th) * rho]; };
        const dockAt = (r, side) => [Math.cos(dockTh) * r - Math.sin(dockTh) * side, Math.sin(dockTh) * r + Math.cos(dockTh) * side];
        // dawn: fishers on the dock, smoke from the tavern, one early riser
        for (let i = 0; i < n(3); i++) { const [x, z] = dockAt(Rp * 0.7 + i * 3.2, i % 2 ? 1.0 : -1.0); villager(cr.dawn, x, 0.84, z, -dockTh + (i % 2 ? 0 : Math.PI), rng, 'fisher'); }
        { const [x, z] = at(0.15, 0.4); villager(cr.dawn, x, yy, z, rng() * 6.28, rng, 'market'); }
        // day: market stalls around the square, the full crowd, dockers by the water, laundry out
        for (let i = 0; i < n(3); i++) { const a = rng() * 6.28, r = 3.5 + rng() * 2.5, x = Math.cos(a) * r, z = Math.sin(a) * r; marketStall(cr.day, x, yy, z, Math.atan2(-x, -z) + Math.PI, rng); villager(cr.day, x * 1.25, yy, z * 1.25, Math.atan2(-x, -z), rng, 'market'); }
        for (let i = 0; i < n(11); i++) { const [x, z] = at(0.12, 0.6); villager(cr.day, x, yy, z, rng() * 6.28, rng, pickCol(rng, ['fisher', 'market', 'oldsalt', 'child', 'child', 'docker', 'harbourmaster'])); }
        for (let i = 0; i < n(2); i++) { const [x, z] = dockAt(Rp * 0.6 + i * 2.5, i % 2 ? 0.9 : -0.9); villager(cr.day, x, 0.84, z, -dockTh, rng, 'docker'); }
        { const th = dockTh + 1.6 + rng() * 0.8, rho = shoreR(d, th) * 0.5; washing(cr.day, Math.cos(th) * rho, yy, Math.sin(th) * rho, rng() * 3, rng); }
        // evening: everyone at the tavern, lanterns lit, smoke
        const tv = extra.tavern;
        if (d.custom === 'choir') {   // at dusk the whole village stands in a ring round the pole and sings
          const k = n(12); for (let i = 0; i < k; i++) { const a = (i / k) * Math.PI * 2, x = Math.cos(a) * 4.2, z = Math.sin(a) * 4.2; villager(cr.evening, x, yy, z, Math.atan2(-x, -z), rng, pickCol(rng, ['fisher', 'oldsalt', 'market', 'docker', 'child'])); cr.evening.box(x * 0.9, yy + 1.0, z * 0.9, 0.22, 0.26, 0.22, '#ffffff', TILE.glow); }   // each holds a candle
        }
        if (tv && d.custom !== 'choir') {
          const fx = Math.sin(tv.ry), fz = Math.cos(tv.ry);
          for (let i = 0; i < n(9); i++) { const a = (rng() - 0.5) * 2.4, r = 2.6 + rng() * 3, dx = Math.sin(tv.ry + a) * r, dz = Math.cos(tv.ry + a) * r; villager(cr.evening, tv.x + dx, yy, tv.z + dz, Math.atan2(-dx, -dz), rng, pickCol(rng, ['fisher', 'oldsalt', 'docker', 'market', 'harbourmaster'])); }
          for (const side of [-1, 1]) { const lx = tv.x + fx * 4 + fz * side * 2, lz = tv.z + fz * 4 - fx * side * 2; cr.evening.box(lx, yy, lz, 0.12, 2.0, 0.12, '#3a3036', TILE.bark); cr.evening.box(lx, yy + 2.0, lz, 0.32, 0.36, 0.32, '#ffffff', TILE.glow); }
          { const c = Math.cos(tv.ry), s = Math.sin(tv.ry); extra.smokeAt = [tv.x + c * -1.56 + s * -0.76, yy + 5.2, tv.z - s * -1.56 + c * -0.76]; }   // the chimney: its smoke is drawn live (Island, puffs)
        }
        // night: empty streets, one watchman with a lantern near the dock (none at all in a sleepy village)
        if (lively > 0.3 && !d.noLamps) { const [x, z] = dockAt(Rp * 0.45, 1.2); lanternMan(cr.night, x, yy, z, -dockTh, rng); }
        // siesta (sleepy villages only, midday): hammocks between the houses, nobody else
        if (d.sleepy) for (let i = 0; i < 2; i++) { const [x, z] = at(0.2, 0.5); hammockSleeper(cr.siesta, x, yy, z, rng() * 6.28, rng); }
        weekAndCustoms(d, rng, cr, { yy, R: Rp, dockTh, z1, n, at, dockAt });
        harbourState(d, cr, { yy, R: Rp, dockTh, z1, n, at, dockAt });   // plenty and events (systems/harbours.js)
      }
      CUR_CLEAR = null; if (d.drawn) { extra.smokeAt = extra.hearth; trimLayers(d, extra.crowd, (x, z) => terrainHeight(d, x || 0.001, z), (x, z) => shoreR(d, Math.atan2(z, x))); }
      PAINT = null; NO_CHILD = false; CUR_FLAG = null; setFin(null); CUR_EXTRA = null; CUR_KIT = null;
      if (tamaLook) tamaPolish({ ...VS, calm, R, z0, z1, terrainHeight, palm, shoreR }, tamaLook, tamaHouses);   // its own rng: nothing after it moves
      if (d.mark && !d.drawn) d.markAt = placeMark({ d, dockTh, A, B, D, terrainHeight, shoreR, angleDiff }, d.mark, feet);   // the one thing only this harbour has (harbourlooks.js)
      if (!tamaLook && calm && !d.drawn) finishHarbour({ d, dockTh, A, B, D, R, z0, z1, terrainHeight, shoreR, palm }, feet);
      const nW = 11;
      for (let i = 0; i < nW; i++) {
        const th = (i / nW) * Math.PI * 2 + rng() * 0.2, rho = shoreR(d, th) * 0.8;
        if (Math.abs(angleDiff(th, dockTh)) < 0.25) continue;
        const x = Math.cos(th) * rho, z = Math.sin(th) * rho;
        person(D, x, d.drawn ? terrainHeight(d, x, z) - 0.1 : d.H - 0.1, z, rng, '#c8c8e8', false);
      }
      extra.walkers = [0, 1, 2].map((i) => ({ th: dockTh, z0: R * 0.5, z1: R + 10, off: (i - 1) * 0.55, phase: rng() * 40, speed: 0.55 + rng() * 0.3, col: pickCol(rng, SHIRTS), rng: rng() }));
      { const who = PEOPLE.find((p) => p.at === d.id);   // one of the six (seats.js) has a small place of their own at the pier's side, away from the jetty; it changes with their errands (seatart.js)
        if (who) { const sd = seatSide(d);
          seatSpot(who.id, () => new Builder(), (b, when, mat) => (extra.states = extra.states || []).push({ b, when, mat }), (i) => (i.gctx && i.gctx.seat ? i.gctx.seat(who.id) : -1),
            (b) => { b.push(0, 0, 0, Math.PI / 2 - dockTh); b.push(sd * 3.3, 0.8, R + 1.6, 0); }, (i) => !!i.tod && i.tod.night > 0.35, mats.glow); } }
      if (d.drawn) break;   // its square is as it was drawn
      // dark mood: a totem in the middle of the square
      if (DSTYLE === 'wrong') {
        D.box(0, d.H - 0.2, 0, 1.4, 1.6, 1.4, '#ffffff', TILE.void);
        D.box(0, d.H + 1.4, 0, 1.1, 1.6, 1.1, '#ffffff', TILE.void);
        D.blob(0, d.H + 3.4, 0, 0.9, 0.9, 0.9, '#ffffff', TILE.spore, 0.1, 5);
      } else {   // the square: a burnt-out bonfire, a pole with a rag; a crow on it further out
        D.blob(0, d.H - 0.1, 0, 1.3, 0.35, 1.3, '#1c1612', TILE.bark, 0.3, 5); for (let k = 0; k < 4; k++) { D.push(0, d.H, 0, k * 1.6, 1, 1, 1, 0.9, 0); D.box(0, 0, 0, 0.14, 1.4, 0.14, '#2a2018', TILE.bark); D.pop(); }
        D.box(1.8, d.H - 0.2, 0.6, 0.14, 3.2, 0.14, '#4a3a2a', TILE.bark); D.box(2.05, d.H + 2.4, 0.6, 0.5, 0.7, 0.03, '#6a5a4a', TILE.white);
        if (DSTYLE === 'picked') crow(D, 1.8, d.H + 3.05, 0.6, 1);
      }
      if (!SD.build) palms(4, 0.2, 0.7, 0.9, 0.9);
      // bunting poles in bright mood
      if (!SD.build) {
        B.box(0, d.H - 0.2, 0, 0.14, 3.2, 0.14, '#6b4a2e', TILE.bark);
        B.tri([0, d.H + 3.0, 0], [0, d.H + 2.2, 0], [1.4, d.H + 2.6, 0.6], '#d24a3e', TILE.flag);
      }
      break;
    }
  }
  if (d.drawn) return;
  plantIsland(d, { A, B, D, spot, terrainHeight, shoreR, angleDiff, rng: mulberry32((d.seed * 7 + 911) >>> 0) });   // the region's plants (flora.js), on their own rng
  if (isPainted(d) && d.type !== 'harbour') finishWild(d, { A, B, D, terrainHeight, shoreR, palm });
  darkRuins(d, D);   // the run-down things of its dark mood (DSTYLE)
  lonelyLamp(d, A, extra);   // a lamp on a lonely shore that is out by the time you get there
}

// ---------------------------------------------------------------------------
// Island instance
// ---------------------------------------------------------------------------
function meshOf(builder, material) {
  if (builder.empty) return null;
  const m = new THREE.Mesh(builder.geometry(), material);
  m.frustumCulled = true;
  return m;
}

// extra village layers: when each one shows (the plain phase layers show in their own phase)
const LAYER_RULES = {
  market: (i, ph) => !!(i.week && i.week.market) && (ph === 'day' || ph === 'siesta'),
  festival: (i, ph, d) => !!i.week && i.week.wd === d.festival,
  lantern: (i, ph) => !!(i.week && i.week.lantern) && (ph === 'evening' || ph === 'night'),
  kites: (i, ph) => ph === 'day' || ph === 'siesta',
  nightboats: (i, ph) => ph === 'night',
  lamps: (i, ph) => ph === 'evening' || ph === 'night',
  laundry: (i, ph) => ph === 'day' || ph === 'siesta' || ph === 'dawn',
  statuesDay: (i, ph) => ph === 'dawn' || ph === 'day' || ph === 'siesta',
  statuesNight: (i, ph) => ph === 'evening' || ph === 'night',
  resident: (i) => !!i.lifeDone,
  grow1: (i) => (i.growth || 0) >= 1, grow2: (i) => (i.growth || 0) >= 2, grow3: (i) => (i.growth || 0) >= 3,
  pl_quayRich: (i) => (i.plenty ?? 0) >= 2, pl_quayPoor: (i) =>(i.plenty ?? 0) <= -1,
  pl_marketFull: (i, ph) =>(i.plenty ?? 0) >= 1 && (ph === 'day' || ph === 'siesta' || ph === 'dawn') && i.event !== 'fever', pl_marketBare: (i) =>(i.plenty ?? 0) <= -1,
  pl_build: (i) =>(i.plenty ?? 0) === 2, pl_newhouse: (i) =>(i.plenty ?? 0) >= 3, pl_shut: (i) =>(i.plenty ?? 0) <= -1, pl_ruin: (i) =>(i.plenty ?? 0) <= -2,
  wt_gap: (i) => !!i.trade && !i.fed, wt_fed: (i) => !!i.trade && !!i.fed, wt_heap: (i) => !!i.trade && (i.plenty ?? 0) >= 0, wt_heap2: (i) => !!i.trade && (i.plenty ?? 0) >= 2,
  ev_fire: (i) => i.event === 'fire', ev_fever: (i) => i.event === 'fever', ev_block: (i) => i.event === 'blockade', ev_feast: (i) => i.event === 'feast',
  ...BG_RULES,   // scaffolding, fire, festival while you are away (systems/harbourtime.js)
};
/** the sea mist's colour: main.js sets it to the fog colour each frame */
export const mistMat = psxMaterial({ haze: false, vertexColors: true, transparent: true, opacity: 0.22, depthWrite: false, side: THREE.DoubleSide, key: 'Lc', fragmentColor: { head: '', body: 'diffuseColor.rgb /= max(uLight, 0.05);' } });   // snaps (G2); its colour is the fog's, already dark at night, so the light is not applied twice
export class Island {
  /** later: built a slice at a time by World.update (`making` is run to its end before the island is shown); else at once */
  constructor(d, dug, later = false) {
    this.desc = d; this.geos = []; this.anim = [];
    this.making = this.make(d, dug);
    if (!later) this.finish();
  }
  /** build on for `ms`; true when it stands */
  finish(ms = Infinity) { const t0 = performance.now(); while (this.making) { if (this.making.next().done) this.making = null; else if (performance.now() - t0 >= ms) return false; } return true; }
  * make(d, dug) {
    const rng = mulberry32(d.seed * 7919 + 13);
    this.group = new THREE.Group();
    this.group.position.set(d.x, 0, d.z);

    const A = new Builder(), B = new Builder(), D = new Builder();
    B.doubleSided = true;
    D.darkSame = true;
    const extra = {};
    const terrain = buildTerrain(d, rng);
    yield;
    decorate(d, rng, A, B, D, extra);
    yield;
    abyssForms(d, D, extra);
    regionDecor(d, A, extra, { shoreR, terrainHeight, desc: (cx, cz) => (CUR_WORLD ? CUR_WORLD.desc(cx, cz) : null), seed: CUR_WORLD ? CUR_WORLD.seed : 0 });
    if (extra.lamp) d.lampAt = { x: d.x + extra.lamp.x, z: d.z + extra.lamp.z, y: extra.lamp.y };   // where its light is (the Guild's lights, oil burn)   // the region's own things on the water (buoys, stilt houses, coral, lamps, roofs)

    const painted = isPainted(d);   // the painted look (painted.js)
    const groundAt = (x, z) => Math.max(0, terrainHeight(d, x || 0.001, z));
    let ground = null;
    if (painted && paintsGround(d)) {
      const tone = (h, slope, n) => { const c = new THREE.Color().copy(faceColor(d, h, slope, n)); if (d.hue || d.satK || d.lumK) c.offsetHSL(d.hue, d.satK, d.lumK); return c; };
      const own = d.id === '0,-1' ? null : { sand: tone(0.4, 0, 0.5), wet: tone(0.05, 0, 0.5), grass: [tone(Math.max(1, d.H), 0, 0.8), tone(Math.max(1, d.H), 0, 0.2)] };
      if (d.drawn) { const T = drawnTones(d), c3 = (h) => new THREE.Color(h); Object.assign(own, { sand: c3(T.sand), wet: c3(T.wet), grass: T.grass.map(c3), rock: T.rock.map(c3), dirt: c3(T.dirt), trodden: T.trodden }); }
      ground = yield* paintGround(d, terrain, [A, B], shoreR, terrainHeight, own);   // before the gradient: it only reads the shapes
    }
    if (painted) for (const b of [A, B, D]) { paintShade(b, groundAt); yield; }
    const add = (builder, mat, order = 0) => {
      if (painted && mat === mats.props) mat = paintMat();
      else if (painted && mat === mats.terrain) mat = paintTerrainMat(mat.map);
      const m = meshOf(builder, mat);
      if (m) { m.renderOrder = order; this.group.add(m); this.geos.push(m.geometry); }
      return m;
    };
    if (ground) {
      this.group.add(new THREE.Mesh(ground.geometry, ground.material));
      this.geos.push(ground.geometry, ground.material, ground.map, ground.shadow);   // this island's own: disposed with it
    } else add(terrain, mats.terrain);
    yield;
    const body = add(A, mats.props), firm = body ? [body.geometry] : [];
    if (extra.hutB) { const hm = add(extra.hutB, mats.props); if (hm) { const here = () => HUT_SHOWN && !!CUR_WORLD && CUR_WORLD.hutId === d.id; hm.visible = here(); this.anim.push(() => { hm.visible = here(); }); } }
    this.alwaysLit = !!extra.alwaysLit;
    yield;
    this.bright = add(B, mats.props);
    yield;
    this.darkMesh = add(D, mats.props);

    if (!SEA_ON) {   // (the hut's island used this too, for its murk; the swell cut the flat sheet into hard rings: owner 2026-11-20 "smooth out the rings")   // the flat pale sheet round the shore (the swell cut through it in jagged shapes); the new sea draws its shallows in the water itself (seawater.js)
      const sh = new THREE.Mesh(buildRing(d, 0.9, 1.65, 0.22, 0.8, 0, 30, 3), d.blight ? mats.murkShallow : mats.shallow);
      sh.renderOrder = 1; this.group.add(sh); this.geos.push(sh.geometry);
    }
    if (d.type === 'atoll') { const lg = new THREE.Mesh(buildRing(d, 0.0, 0.56, 0.24, 0.9, 0.9, 30, 3), mats.shallow); lg.renderOrder = 1; this.group.add(lg); this.geos.push(lg.geometry); }
    const fm = new THREE.Mesh(buildRing(d, 0.95, 1.12, 0.3, 1.0, 0.0, 30, 2), d.blight ? mats.murkFoam : mats.shoreFoam);   // the collar of foam where the island meets the sea: wider and brighter, so it reads at a distance
    fm.renderOrder = 2; this.group.add(fm); this.geos.push(fm.geometry);
    const wash = new THREE.Mesh(buildRing(d, 1.08, 1.42, 0.28, 0.35, 0.0, 30, 2), d.blight ? mats.murkFoam : mats.shoreFoam);   // and a thin pale wash outside it, which fades into the water
    wash.renderOrder = 2; this.group.add(wash); this.geos.push(wash.geometry);

    if (d.type === 'treasure' && d.marker) {
      const m = d.marker;
      const G = new Builder();
      G.blob(m.x, m.y - 0.12, m.z, 1.5, 0.14, 1.2, '#4a3322', TILE.white, 0.2, 2);
      chestModel(G, m.x, m.y, m.z, (Math.abs(hash2(d.seed, 61, 3)) % 628) / 100, chestLook(d), d.seed, true);   // the dug-out chest, in the make the dig screen showed (chestmodel.js)
      this.dugMesh = add(G, mats.props);
      this.setDug(dug);
    }

    // props that exist only while the sea or the story says so: tide, night, calm, an upgrade, a clue seen (docs/ART_SPEC.md 8).
    // extra.states = [{ b: Builder, mat?, when(isl) }]; isl.tide, isl.tod, isl.gctx are set by World.tick. Geometry is built once.
    for (const st of extra.states || []) {
      const m = add(st.b, st.mat || mats.props, st.order || 0);
      if (m && st.firm) firm.push(m.geometry);
      if (m) { m.visible = false; this.anim.push((t, isl) => { m.visible = !!st.when(isl); }); }
      yield;
    }
    yield;
    readEdges(d, firm);
    // sea mist round the foot of the deep places: two flat rings in the fog colour (S3+; about 24 triangles each)
    if (d.dread >= 0.45 && (d.lm || d.type === 'rocky' || d.type === 'sandbar' || d.type === 'jungle')) {
      const mist = new THREE.Mesh(buildRing(d, 0.85, 1.9, 0.5, 0.55, 0, 16, 1), mistMat);
      mist.renderOrder = 2; this.group.add(mist); this.geos.push(mist.geometry);
    }

    yield;
    this.crowd = {};
    for (const [k, cb] of Object.entries(extra.crowd || {})) { const m = add(cb, mats.props); if (m) { m.visible = false; this.crowd[k] = m; } }
    if (extra.crowd) this.anim.push((t, isl) => {
      const phase = isl.tod ? villagePhase(isl.tod.t * 24, d.sleepy) : 'day';
      isl.phase = phase;
      for (const [k, m] of Object.entries(isl.crowd)) { const rule = LAYER_RULES[k]; m.visible = !isl.isDark && !isl.landed && (rule ? rule(isl, phase, d) : k === phase && (isl.plenty ?? 0) > -2 && isl.event !== 'fever'); }   // nobody about in a dying harbour or one with fever (harbourState)   // landed: where a low throw landed, the quay is empty
    });
    if (extra.smokeAt && this.crowd.evening) (extra.puffs = extra.puffs || []).push({ at: extra.smokeAt, n: (isl) => (isl.crowd.evening.visible ? 6 : isl.crowd.dawn?.visible ? 4 : 0) });   // the tavern's, while the evening or the dawn crowd is about
    if (extra.puffs) {   // chimney smoke (art direction 2026-12-15, "more alive"): puffs that rise, drift downwind (the wind's own direction),
      // swell and then shrink away. extra.puffs = [{ at: [x, y, z], n(isl): how many }]. Was a still stack.
      const pb = new Builder(); pb.blob(0, 0, 0, 1, 0.82, 1, '#c4c0c2', TILE.white, 0.35, 5); const geo = pb.geometry(); this.geos.push(geo);
      for (const pf of extra.puffs) {
        const puffs = Array.from({ length: 6 }, () => { const m = new THREE.Mesh(geo, mats.props); m.visible = false; this.group.add(m); return m; }), [sx, sy, sz] = pf.at;
        this.anim.push((t, isl) => {
          const n = pf.n(isl), wx = U.uWindDir.value.x, wz = U.uWindDir.value.y;
          for (let i = 0; i < puffs.length; i++) {
            const m = puffs[i]; m.visible = i < n; if (!m.visible) continue;
            const a = (t * 0.11 + i / n) % 1, k = (0.22 + a * 0.6) * Math.min(1, (1 - a) * 3.5);   // its age: grows as it rises, gone at the top
            m.position.set(sx + wx * a * a * 3.4, sy + a * 5, sz + wz * a * a * 3.4);   // straight up at first, then bent over by the wind
            const q = k * (pf.size || 1); m.scale.set(q, q, q); m.rotation.y = i * 1.7 + a;
          }
        });
      }
    }
    rhythmAttach(this, extra, d, { villager, lanternMan, marketStall, pickCol, terrainHeight, shoreR });   // lit windows, the lamplighter, the market throng by the hour (harbourrhythm.js)
    if (d.drawn && d.id === CAT_ISLE) whiteCat(this, d, { toIsle: (x, z) => toIsle(d, x, z), ground: (x, z) => terrainHeight(d, x, z), end: shoreR(d, d.dockTh) + 14, turn: Math.PI / 2 - d.dockTh });
    yield;
    this.walkers = [];
    for (const w of extra.walkers || []) {
      const pb = new Builder();
      { const wr = mulberry32(Math.floor(w.rng * 1e6)); NO_CHILD = d.custom === 'nochildren'; villager(pb, 0, 0, 0, 0, wr, pickCol(wr, ['fisher', 'market', 'docker', 'child'])); NO_CHILD = false; }
      const mesh = new THREE.Mesh(pb.geometry(), mats.props);
      this.group.add(mesh); this.geos.push(mesh.geometry);
      this.walkers.push({ mesh, w });
    }
    if (this.walkers.length) {
      // villagers stroll: pick a spot in the village, amble there, stand around a while, pick another
      const spot = (w) => {
        const th = w.r() * Math.PI * 2, rho = shoreR(d, th) * (0.12 + w.r() * (d.drawn ? 0.12 : 0.5)), x = Math.cos(th) * rho, z = Math.sin(th) * rho;   // a drawn harbour's walkers keep to its square
        return { x, z };
      };
      for (const wk of this.walkers) {
        const w = wk.w; w.r = mulberry32(Math.floor(w.rng * 1e6) + 3);
        w.p = spot(w); w.tgt = spot(w); w.wait = w.r() * 4; w.last = null;
        w.speed = 0.45 + w.r() * 0.5;            // units per second: a stroll
      }
      this.anim.push((t, isl) => {
        const show = !isl.isDark && !isl.landed && (isl.phase === 'dawn' || isl.phase === 'day' || isl.phase === 'evening' || !isl.phase);
        for (const { mesh, w } of isl.walkers) {
          mesh.visible = show;
          const dt = w.last == null ? 0 : Math.min(0.1, Math.max(0, t - w.last)); w.last = t;
          if (!show) continue;
          let moving = false;
          if (w.wait > 0) w.wait -= dt;
          else {
            const dx = w.tgt.x - w.p.x, dz = w.tgt.z - w.p.z, L = Math.hypot(dx, dz);
            if (L < 0.3) { w.tgt = spot(w); w.wait = 2 + w.r() * 6; }
            else { const k = Math.min(L, w.speed * dt) / L; w.p.x += dx * k; w.p.z += dz * k; mesh.rotation.y = Math.atan2(dx, dz); moving = true; }
          }
          const h = Math.max(terrainHeight(d, w.p.x, w.p.z), 0.2);
          mesh.position.set(w.p.x, h - 0.1 + (moving ? Math.abs(Math.sin(t * 6 + w.phase)) * 0.04 : 0), w.p.z);
        }
      });
    }

    yield;
    if (extra.lamp) {
      const L = extra.lamp, on = new Builder(), off = new Builder();
      on.cyl(L.x, L.y, L.z, 1.0, 1.0, 1.3, 6, '#ffffff', TILE.glow, false);
      off.cyl(L.x, L.y, L.z, 1.0, 1.0, 1.3, 6, '#4a4450', TILE.stone, false);
      this.lampOn = add(on, mats.props);
      this.lampOff = add(off, mats.props);
    }

    if (extra.bell) {   // the belfry's bell on a pivot at its crown: isl.bell.rotation.x swings it (systems/noonbell.js)
      const m = add(extra.bell.b, mats.props);
      if (m) { const piv = new THREE.Group(); piv.applyMatrix4(extra.bell.m); this.group.remove(m); piv.add(m); this.group.add(piv); this.bell = m; }
    }
    if (extra.beam) {
      const g = new THREE.ConeGeometry(7, 74, 14, 1, true);   // wider and longer: it fades out on its own (psx.js mats.beam)
      g.rotateZ(Math.PI / 2); g.translate(37, 0, 0);
      const beam = new THREE.Mesh(g, mats.beam);
      beam.position.set(extra.beam.x, extra.beam.y, extra.beam.z);
      beam.renderOrder = 3;
      this.group.add(beam); this.geos.push(g);
      this.beam = beam;
      const ph = rng() * 6;
      const bx = d.x + extra.beam.x, bz = d.z + extra.beam.z;
      this.anim.push((t, isl) => {
        if (isl.stare) { // full dread: every beam swings round to point at the ship
          const want = Math.atan2(-(isl.stare.z - bz), isl.stare.x - bx);
          beam.rotation.y += Math.atan2(Math.sin(want - beam.rotation.y), Math.cos(want - beam.rotation.y)) * 0.08;
          const dist = Math.hypot(isl.stare.x - bx, isl.stare.z - bz), drop = extra.beam.y - 1.2;
          beam.rotation.z += (-Math.atan2(drop, dist) - beam.rotation.z) * 0.08;           // tipped down onto the deck
          beam.scale.x = Math.min(7, Math.max(1, Math.hypot(dist, drop) / 44));          // long enough to reach you
          beam.scale.y = beam.scale.z = 0.6;
        } else if (isl.lead) {   // the leading light (systems/leadlight.js, trial): the beam lies still along the water, into the fog bank
          const dist = Math.hypot(isl.lead.x - bx, isl.lead.z - bz), drop = extra.beam.y - 2;
          beam.rotation.y = Math.atan2(-(isl.lead.z - bz), isl.lead.x - bx);
          beam.rotation.z = -Math.atan2(drop, dist);
          beam.scale.x = isl.lead.short ? 1.4 : Math.min(7, Math.max(1, dist / 44)); beam.scale.y = beam.scale.z = 0.8;   // short: the rhythm is not on the chart
        } else { beam.rotation.y = extra.beamFixed ? ph : t * 0.9 + ph; beam.rotation.z *= 0.9; beam.scale.set(1, 1, 1); }
      });
    }
  }
  setLit(on) {
    if (this.alwaysLit) on = true;   // the Keepers' Ledger lamp is lit at noon
    if (on && LAMP_DEAD(this.desc)) on = false;   // a Lantern Guild light gone out (main.js lampRule)
    this.lit = on;
    if (this.lampOn) this.lampOn.visible = on;
    if (this.lampOff) this.lampOff.visible = !on;
    if (this.beam) this.beam.visible = on;
  }
  setDug(v) { this.dug = v; this.refresh(); }
  setMood(dark) { this.isDark = dark; this.refresh(); }
  refresh() {
    const dark = !!this.isDark;
    if (this.bright) this.bright.visible = !dark;
    if (this.darkMesh) this.darkMesh.visible = dark;
    if (this.marker) this.marker.visible = !this.dug && !dark;
    if (this.markerDark) this.markerDark.visible = !this.dug && dark;
    if (this.dugMesh) this.dugMesh.visible = !!this.dug;
  }
  dispose() {
    for (const g of this.geos) g.dispose();
  }
}

// ---------------------------------------------------------------------------
// Streaming world
// ---------------------------------------------------------------------------
let CUR_WORLD = null;   // the decor asks about neighbouring cells while an island is built (regiondecor.js towerHere)
let TAMA_GATE = false;
/** Tama's water stair gate stands open (systems/uncanny.js); the island is rebuilt by the caller */
export function setTamaGate(v) { TAMA_GATE = !!v; }

/** where the hut stands after its first throw: rings round Tama inside the water of chapters IV, V and VI (objectives.js GATES) */
const HUT_RINGS = [[880, 1180], [1300, 1580], [1690, 1880]];
/** what of a harbour's quay the ship cannot sail through, round the island's centre (the Workshop reads it too): each place and the front
 *  edge of its deck, the harbourmaster's stand by the pier, the stone stair at the back */
export function quaySolids(d) {
  const out = [], P = d.id === '0,-1' ? null : d.places;
  if (P) for (const [id, what] of [['tavern', "the tavern's quay"], ['market', "the market's quay"], ['wright', "the shipwright's quay"], ['board', "the harbourmaster's stand"], ['kitchen', 'the kitchen']]) {
    const p = P[id]; if (!p) continue;
    if (id === 'board' || id === 'kitchen') { out.push({ what, x: p.x, z: p.z, r: 1.9 }); continue; }
    out.push({ what, x: p.x, z: p.z, r: p.w / 2 + 0.6 });
    const f = (id === 'tavern' ? 1.9 : 1) + p.d / 2 - 1.2, s = Math.sin(p.ry), c = Math.cos(p.ry);   // (the deck: harbourplaceart.js quay)
    out.push({ what, x: p.x + s * f, z: p.z + c * f, ax: c, az: -s, hl: p.w / 2 - 0.9, r: 1.2 });
  }
  const b = d.backStair; if (b) { const ax = Math.cos(b.th), az = Math.sin(b.th); out.push({ what: 'the back stair', x: ax * (b.r - 3.6), z: az * (b.r - 3.6), ax, az, hl: 1, r: 1.2 }); }
  return out;
}

/** What stands in the water past an island's shore is solid, read from the drawn shape itself (owner, 2026-12-25: "fix the remaining harbour
 *  edges the ship sails through"), so nothing has to be listed by hand: small circles round every piece at hull height (EDGE_Y) that is not
 *  behind the shore or a quay already. Foam and planks awash are lower and do not count. The hand-made places without a harbour have their own
 *  ways in and out and are left alone. The mooring and the stair stay free. Kept on the description: d.edges, d.edgeR (how far out). */
const EDGE_Y = [0.5, 2.2], EDGE_OUT = 0.4, EDGE_R = 0.7;
function readEdges(d, geos) {
  d.edges = null; if ((d.nm || d.lm || d.named) && d.type !== 'harbour') return;
  const N = 180, ring = Array.from({ length: N }, (_, i) => shoreR(d, (i / N) * Math.PI * 2) * 1.03), low = Math.min(...ring), out = [], keep = quaySolids(d), free = [];
  if (d.dockGeom) { const { z0, z1 } = d.dockGeom, ax = Math.cos(d.dock.th), az = Math.sin(d.dock.th); keep.push({ x: ax * (z0 + z1) / 2, z: az * (z0 + z1) / 2, ax, az, hl: (z1 - z0) / 2, r: 1.6 }); free.push([d.dock.x, d.dock.z, 5.5]); }
  const j = d.jetty; if (j) { const jx = Math.cos(j.th), jz = Math.sin(j.th), row = j.z1 - 3; keep.push({ x: jx * (j.z0 + j.z1) / 2, z: jz * (j.z0 + j.z1) / 2, ax: jx, az: jz, hl: (j.z1 - j.z0) / 2, r: 1.1 }, { x: jx * row + jz * 2.4 * j.side, z: jz * row - jx * 2.4 * j.side, r: 1.5 }); }
  if (d.backStair) free.push([Math.cos(d.backStair.th) * (d.backStair.r + 1), Math.sin(d.backStair.th) * (d.backStair.r + 1), 3.2]);
  const at = (x, y, z) => {
    if (y < EDGE_Y[0] || y > EDGE_Y[1]) return; const r = Math.hypot(x, z); if (r < low) return;
    if (r - ring[Math.round((Math.atan2(z, x) / (Math.PI * 2) + 1) * N) % N] < EDGE_OUT) return;
    for (const f of free) if (Math.hypot(x - f[0], z - f[1]) < f[2]) return;
    for (const s of keep) { let cx = s.x, cz = s.z; if (s.hl) { const t = Math.max(-s.hl, Math.min(s.hl, (x - s.x) * s.ax + (z - s.z) * s.az)); cx += s.ax * t; cz += s.az * t; } if (Math.hypot(x - cx, z - cz) - s.r < EDGE_OUT) return; }
    for (const s of out) if (Math.hypot(x - s.x, z - s.z) - s.r < EDGE_OUT) return;
    out.push({ x, z, r: EDGE_R });
  };
  for (const g of geos) {
    const P = g.attributes.position, I = g.index, n = I ? I.count : P.count, v = (i) => (I ? I.getX(i) : i);
    for (let i = 0; i < n; i += 3) {
      const t = [v(i), v(i + 1), v(i + 2)], ys = t.map((k) => P.getY(k)); if (Math.max(...ys) < EDGE_Y[0] || Math.min(...ys) > EDGE_Y[1]) continue;
      if (t.every((k) => Math.hypot(P.getX(k), P.getZ(k)) < low)) continue;
      for (let e = 0; e < 3; e++) { const a = t[e], b = t[(e + 1) % 3], ax = P.getX(a), ay = P.getY(a), az = P.getZ(a), dx = P.getX(b) - ax, dy = P.getY(b) - ay, dz = P.getZ(b) - az, m = Math.max(1, Math.ceil(Math.hypot(dx, dy, dz) / 0.8)); for (let k = 0; k <= m; k++) at(ax + dx * k / m, ay + dy * k / m, az + dz * k / m); }
    }
  }
  if (out.length) { d.edges = out; d.edgeR = Math.max(...out.map((s) => Math.hypot(s.x, s.z))) + EDGE_R; }
}

export class World {
  constructor(scene, seed, dugSet) {
    CUR_WORLD = this;
    this.scene = scene;
    this.seed = seed;
    this.dug = dugSet;
    this.descs = new Map();
    this.islands = new Map();
    this.dark = false;
    this.lit = false;
    this.tide = 0;   // -1 low .. +1 high, set by the game from the clock
    // the dark hut: one island 5-7 cells out (well past the fog from where you start), the loneliest one there is: the one
    // whose nearest neighbour is furthest away, so it is not found by accident on the way to somewhere else
    // (read on the world as rolled before the clue places moved, BEFORE above: the hut stays on the island it always had)
    const was = new Map(), wasDesc = (cx, cz) => { const k = `${cx},${cz}`; if (!was.has(k)) was.set(k, describeCell(cx, cz, seed, BEFORE)); return was.get(k); };
    let best = null, bs = -Infinity;
    for (let cz = -7; cz <= 7; cz++) for (let cx = -7; cx <= 7; cx++) {
      const ring = Math.max(Math.abs(cx), Math.abs(cz));
      if (ring < 5) continue;
      const d = wasDesc(cx, cz);
      if (!d || d.lm || (d.type !== 'jungle' && d.type !== 'rocky')) continue;
      let near = Infinity;
      for (let dz = -3; dz <= 3; dz++) for (let dx = -3; dx <= 3; dx++) { if (!dx && !dz) continue; const o = wasDesc(cx + dx, cz + dz); if (o) near = Math.min(near, Math.hypot(o.x - d.x, o.z - d.z) - o.r); }
      const score = Math.min(near, 400) + (hash2(cx, cz, seed + 77) % 1000) / 1000;   // lonely first; the hash only breaks ties
      if (score > bs) { bs = score; best = d; }
    }
    if (best) best = this.desc(...best.id.split(',').map(Number));   // the island itself (the same roll; a moved place's water never covers rings 5 to 7)
    // the hut stands somewhere else each time (owner, 2026-12-25): this island for its first throw, then one in each later chapter's water,
    // the loneliest bare one there, away from where it stood before. `d.hut` keeps the four islands empty (no cave, no camp, no sign);
    // each is an ordinary island until the hut is heard of there (openHut), and a dead one ever after.
    this.hutIds = [];
    const keep = (d) => { d.hut = true; this.hutIds.push(d.id); };
    if (best) keep(best);
    for (const [r0, r1] of HUT_RINGS) {
      let pick = null, ps = -Infinity; const n = Math.ceil(r1 / CELL) + 1;
      for (let cz = -n; cz <= n; cz++) for (let cx = -n; cx <= n; cx++) {
        const d = this.desc(cx, cz); if (!d || d.hut || d.lm || d.nm || d.named || d.forced || d.fogHaven || d.heskLight || (d.type !== 'jungle' && d.type !== 'rocky')) continue;
        const R = Math.hypot(d.x, d.z); if (R < r0 || R > r1) continue;
        if (this.hutIds.some((id) => { const o = this.desc(...id.split(',').map(Number)); return Math.hypot(o.x - d.x, o.z - d.z) < 700; })) continue;
        let near = Infinity;
        for (let dz = -3; dz <= 3; dz++) for (let dx = -3; dx <= 3; dx++) { if (!dx && !dz) continue; const o = this.desc(cx + dx, cz + dz); if (o) near = Math.min(near, Math.hypot(o.x - d.x, o.z - d.z) - o.r); }
        const score = Math.min(near, 300) + (hash2(cx, cz, seed + 78) % 1000) / 1000;
        if (score > ps) { ps = score; pick = d; }
      }
      if (pick) keep(pick);
    }
    this.hutId = this.hutIds[0] || null;
  }
  /** the hut stands on its k-th island now. The island turns: bigger, a ragged outline, dark ground (faceColor) and dead growth (blightDecor)
   *  instead of the bright jungle; it stays so once the hut has gone */
  openHut(k) {
    const id = this.hutIds[Math.min(k, this.hutIds.length - 1)]; if (!id) return null;
    this.hutId = id; const d = this.hutDesc; if (d.blight) return d;
    const r2 = mulberry32(hash2(d.seed, 66, 6));
    d.blight = true; d.r = 20 + r2() * 3; d.H = 4.5 + r2() * 1.2;   // a little smaller
    d.lobes = [0.15 + r2() * 0.05, 0.1 + r2() * 0.05, 0.07 + r2() * 0.04, d.lobes[3], d.lobes[4], d.lobes[5]];
    this.refresh((o) => o.id === id);
    return d;
  }
  set hutShown(v) { HUT_SHOWN = !!v; }
  get hutShown() { return HUT_SHOWN; }
  get hutDesc() { if (!this.hutId) return null; const [cx, cz] = this.hutId.split(',').map(Number); return this.desc(cx, cz); }
  setLit(on) {
    if (on === this.lit) return;
    this.lit = on;
    for (const isl of this.islands.values()) isl.setLit(on);
  }
  desc(cx, cz) {
    const k = `${cx},${cz}`;
    if (!this.descs.has(k)) this.descs.set(k, describeCell(cx, cz, this.seed));
    return this.descs.get(k);
  }
  update(px, pz, dark, budget = 2) {
    const ccx = Math.round(px / CELL), ccz = Math.round(pz / CELL);
    SHIP_X = px; SHIP_Z = pz;   // lonelyLamp
    this.dark = dark;
    // the nearest first. A whole island takes a tenth of a second, so far ones are built a few milliseconds a frame (BUILD_MS) and are up long
    // before they matter; one close by, or a whole new sea (the start, a jump), is built at once
    const missing = [];
    for (let dz = -LOAD_R; dz <= LOAD_R; dz++) for (let dx = -LOAD_R; dx <= LOAD_R; dx++) {
      const cx = ccx + dx, cz = ccz + dz; const was = this.islands.get(`${cx},${cz}`); if (was && !was.stale) continue;
      const d = this.desc(cx, cz); if (d) missing.push([Math.max(Math.abs(dx), Math.abs(dz)), cx, cz, d]);
    }
    missing.sort((a, b) => a[0] - b[0]);
    const whole = missing.length > 20 ? budget : Math.min(budget, missing.filter((m) => m[0] <= 2).length);
    for (const [, cx, cz, d] of missing.slice(0, whole)) { const isl = this.slow && this.slow.desc === d ? this.slow : new Island(d, this.dug.has(d.id)); isl.finish(); if (isl === this.slow) this.slow = null; this.stand(isl, cx, cz); }
    if (!whole && missing.length) {
      if (this.slow && !missing.some((m) => m[3] === this.slow.desc)) this.dropSlow();   // sailed away from it
      const m = this.slow ? missing.find((q) => q[3] === this.slow.desc) : missing[0];
      if (!this.slow) this.slow = new Island(m[3], this.dug.has(m[3].id), true);
      if (this.slow.finish(BUILD_MS)) { const isl = this.slow; this.slow = null; this.stand(isl, m[1], m[2]); }
    }
    for (const [k, isl] of this.islands) {
      const cx = isl.cell[0], cz = isl.cell[1];
      if (Math.max(Math.abs(cx - ccx), Math.abs(cz - ccz)) > UNLOAD_R) {
        this.scene.remove(isl.group);
        isl.dispose();
        this.islands.delete(k);
      } else { const m = this.darkOf ? this.darkOf(isl.desc, dark) : dark; if (isl.mood !== m) { isl.mood = m; isl.setMood(m); } }
    }
  }
  /** a finished island goes into the sea */
  stand(isl, cx, cz) {
    const d = isl.desc, was = this.islands.get(`${cx},${cz}`); if (was) { this.scene.remove(was.group); was.dispose(); }   // the one it takes over from (refresh)
    if (isl.dugMesh) isl.setDug(this.dug.has(d.id));
    isl.mood = this.darkOf ? this.darkOf(d, this.dark) : this.dark; isl.setMood(isl.mood);   // darkOf: each island turns at its own dread (main.js)
    isl.setLit(this.lit);
    this.scene.add(isl.group);
    this.islands.set(`${cx},${cz}`, isl); isl.cell = [cx, cz];   // its cell, kept so the unload pass need not parse the key each frame
  }
  dropSlow() { if (this.slow) this.slow.dispose(); this.slow = null; }
  /** rebuild the loaded islands that match (the Reef's shoals move each dawn): each stays as it is until update() has the new one ready */
  refresh(pred) {
    if (this.slow && pred(this.slow.desc)) this.dropSlow();
    for (const [k, isl] of this.islands) if (pred(isl.desc)) { if (this.desc(...isl.cell)) isl.stale = true; else { this.scene.remove(isl.group); isl.dispose(); this.islands.delete(k); } }
  }
  tick(t, tod) { for (const isl of this.islands.values()) { isl.tod = tod; isl.stare = this.stare; isl.week = this.week; isl.growth = this.growthOf ? this.growthOf(isl.desc.id) : 0; isl.plenty = this.plentyOf ? this.plentyOf(isl.desc) : 0; isl.event = this.eventOf ? this.eventOf(isl.desc) : null; isl.trade = this.tradeOf ? this.tradeOf(isl.desc) : false; isl.fed = isl.trade && this.fedOf ? this.fedOf(isl.desc) : false; isl.landed = this.landedOf ? this.landedOf(isl.desc.id) : false; isl.lifeDone = this.lifeDoneOf ? this.lifeDoneOf(isl.desc.id) : false; isl.tide = this.tide; isl.gctx = this.gctx || {}; isl.group.position.y = -this.tide * 0.32; for (const f of isl.anim) f(t, isl); } }   // the sea rises over the beach and falls back

  collide(pos, radius) {
    let hit = false;
    for (const isl of this.islands.values()) {
      if (isl.gone) continue;   // swallowed by the Edge's hole while it runs (systems/edge.js)
      const d = isl.desc;
      const dx = pos.x - d.x, dz = pos.z - d.z, dist = Math.hypot(dx, dz);
      if (d.edges && dist < d.edgeR + radius) { const near = []; for (const s of d.edges) if (Math.abs(d.x + s.x - pos.x) < 4 && Math.abs(d.z + s.z - pos.z) < 4) near.push({ x: d.x + s.x, z: d.z + s.z, r: s.r }); if (near.length && pushOut(pos, radius, near)) hit = true; }   // what stands in the water (readEdges)
      if (dist > d.r * 1.8 + radius) continue;
      if (d.dockGeom && dist < d.r * 1.8 + radius) {   // the pier, and the side jetty with the rowboat tied up at it, are solid
        const { z0, z1 } = d.dockGeom, th = d.dock.th, ax = Math.cos(th), az = Math.sin(th), mid = (z0 + z1) / 2;
        const sol = [{ x: d.x + ax * mid, z: d.z + az * mid, ax, az, hl: (z1 - z0) / 2, r: 1.6 }];
        const j = d.jetty; if (j) { const jx = Math.cos(j.th), jz = Math.sin(j.th), jm = (j.z0 + j.z1) / 2, row = j.z1 - 3, px = -jz * -2.4 * j.side, pz = jx * -2.4 * j.side;
          sol.push({ x: d.x + jx * jm, z: d.z + jz * jm, ax: jx, az: jz, hl: (j.z1 - j.z0) / 2, r: 1.1 }, { x: d.x + jx * row + px, z: d.z + jz * row + pz, r: 1.5 }); }
        for (const s of quaySolids(d)) sol.push({ ...s, x: d.x + s.x, z: d.z + s.z });   // and the quay its places stand on, the harbourmaster's stand, the back stair
        if (pushOut(pos, radius, sol)) hit = true;
      }
      const lim = shoreR(d, Math.atan2(dz, dx)) * 1.03 + radius + (this.tide < -0.45 ? 1.8 : 0);   // at low tide the shallows reach further
      if (d.nm === 'ribcage') { if (ribCollide(pos, radius, lim)) hit = true; continue; }   // a ring with a way in
      if (dist < lim) {
        const k = lim / Math.max(dist, 0.001);
        pos.x = d.x + dx * k; pos.z = d.z + dz * k;
        hit = true;
      }
    }
    return hit;
  }
  /** nearest island whose shore is within `range` of the point */
  nearest(px, pz, range, types) {
    let best = null, bd = Infinity;
    for (const isl of this.islands.values()) {
      const d = isl.desc;
      if (types && !types.includes(d.type)) continue;
      const dx = px - d.x, dz = pz - d.z;
      const edge = Math.hypot(dx, dz) - shoreR(d, Math.atan2(dz, dx));
      if (edge < range && edge < bd) { bd = edge; best = isl; }
    }
    this.lastEdge = bd;
    return best;
  }
}
bindNamed({ shoreR, describe: (cx, cz) => (CUR_WORLD ? CUR_WORLD.desc(cx, cz) : describeCell(cx, cz, 1337)) });   // namedisles.js: moorAt() reads the built descriptors
