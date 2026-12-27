import * as THREE from 'three';
import { Builder } from './builder.js';
import { TILE } from './textures.js';
import { mats, psxMaterial } from './psx.js';
import { waveHeight } from './ocean.js';
import { hullWater, rideWaves, bowSea } from './float.js';
import { clamp, lerp, smoothstep, angleDiff } from './util.js';
import { settings } from './core/config.js';
import { computeMods } from './upgrades.js';
import { makeGear } from './gear.js';
import { HULLS, SAILS, FLAGS, byId, DEFAULT_CUSTOM } from './customize.js';

export const MAX_SPEED = 11;
/** rowing speed (units/s) in still water; a storm's shove is mostly held off by the oars (main.js stormAndCalm ROW_HOLD) */
export const ROW_SPEED = 3.4;
/** the most sail the crew set again when the oars come in during a gale (main.js stormAndCalm tears above 0.6, storybeats.js sailTick strains above 0.55) */
export const OARS_IN_GALE = 0.55;
export const SECTIONS = [
  { z: 3.0, w: 0.95, deck: 1.0, keel: -0.05 },
  { z: 2.0, w: 1.25, deck: 0.95, keel: -0.3 },
  { z: 0.5, w: 1.4, deck: 0.85, keel: -0.45 },
  { z: -1.0, w: 1.3, deck: 0.85, keel: -0.45 },
  { z: -2.2, w: 0.95, deck: 1.0, keel: -0.3 },
  { z: -3.2, w: 0.45, deck: 1.35, keel: -0.05 },
  { z: -3.9, w: 0.05, deck: 1.75, keel: 0.25 },
];
/** the deck the sea must never cover (float.js keepDeckDry): the deck planking (middle and edges) and the rails at each section and the stem head, in the
 *  hull's own frame, scaled for another ship's hull (traffic.js). A flat list x, y, z. */
const DECKS = new Map();
export function hullDeck(sx = 1, sy = 1, sz = 1) {
  const key = sx + ',' + sy + ',' + sz;
  if (!DECKS.has(key)) {
    const a = [];
    for (const s of SECTIONS.slice(0, -1)) {
      a.push(0, (s.deck - 0.38) * sy, s.z * sz);   // the planking down the middle
      for (const sd of [1, -1]) a.push(sd * s.w * 0.84 * sx, (s.deck - 0.38) * sy, s.z * sz, sd * s.w * sx, s.deck * sy, s.z * sz);   // its edge and the rail outside it
    }
    const b = SECTIONS[SECTIONS.length - 1]; a.push(0, b.deck * sy, b.z * sz);
    DECKS.set(key, a);
  }
  return DECKS.get(key);
}
/** the player's ship: the deck above, and also the hull's colour line down each side and the bowsprit tip (owner's captures, 2026-12-15:
 *  the deck stayed dry but in a steep sea the water climbed over the whole upper band and lapped at the planking, so she looked sunk; the
 *  line was under the drawn sea 20-30% of the time in storms and deep dread, 10% at speed in a calm). The water is kept SIDE_M below that
 *  line; the points are lowered so keepDeckDry's one margin (DRY) gives that. scripts/float_checks.mjs reads the same line. */
export const SIDE_M = 0.1;
let KEEP = null;
export function hullKeep(dry = 0.12) {
  if (KEEP) return KEEP;
  const a = hullDeck().slice(), dn = SIDE_M - dry;
  for (const s of SECTIONS.slice(0, -1)) { const mid = (s.deck + s.keel) / 2; for (const sd of [1, -1]) a.push(sd * s.w * 0.92, mid - dn, s.z); }   // the colour line (buildHull's mr / ml)
  a.push(0, 2.05 - dn, -6.0);   // the bowsprit's tip (it reaches about 6 forward and 2 up)
  return (KEEP = a);
}

const mulHex = (hex, k) => '#' + [1, 3, 5].map((i) => Math.min(255, Math.round(parseInt(hex.slice(i, i + 2), 16) * k)).toString(16).padStart(2, '0')).join('');
// the stern lantern (owner, 2026-11-26: picked a of three): an iron-framed lantern with a peaked cap, held out over the transom on a
// curled bracket. It sets where its flame sits (the flame mesh, oil.js).
const IRON = '#2a2a30', BRASS = '#b08a3a';
function cage(b, x, y, z, w, h, unlit) {   // an iron frame round a glowing core, a peaked cap and a ring on top; y is its base
  b.box(x, y, z, w + 0.08, 0.06, w + 0.08, IRON, TILE.stone);                       // base plate
  if (!unlit) b.box(x, y + 0.06, z, w * 0.78, h, w * 0.78, '#ffffff', TILE.glow);        // the light (the Gull's lamps have their own meshes: lampCore, coldGlass)
  for (const [sx, sz] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) b.box(x + sx * w * 0.42, y + 0.06, z + sz * w * 0.42, 0.05, h, 0.05, IRON, TILE.stone);   // corner bars
  b.box(x, y + 0.06 + h, z, w + 0.06, 0.05, w + 0.06, IRON, TILE.stone);         // top plate
  b.cyl(x, y + 0.11 + h, z, w * 0.62, 0.04, w * 0.55, 4, IRON, TILE.stone, true);   // peaked cap
  b.box(x, y + 0.11 + h + w * 0.55, z, 0.04, 0.1, 0.04, BRASS, TILE.white);       // ring
  return y + 0.06 + h;
}
const UNLIT = '#5a5648';
export const BOW_LAMP_DELAY = 0.9;   // s from the stern lamp catching to the bow lamp (owner, 2026-12-27: it should feel lit by hand)
export const WINDOW_DELAY = 0.7;     // s from the bow lamp to the cabin windows
/** how hurt she looks: 0 whole, 1 planks stove in, 2 worse (only with an upgraded hull), 3 her last hit: smoking and listing */
export const hurtStage = (hp, max) => (hp >= max ? 0 : hp <= 1 ? 3 : hp < max - 1 && hp <= Math.ceil(max / 2) ? 2 : 1);
export const LAMP_AT = { x: 0, y: 2.95, z: 2.9 };   // the flame's place (set by the look below)
function sternLamp(b, unlit) {
  b.box(0, 1.9, 2.75, 0.14, 0.75, 0.14, IRON, TILE.stone);                        // the stern post
  b.box(0, 2.55, 2.75, 0.08, 0.08, 0.45, IRON, TILE.stone);                       // the bracket out over the transom
  b.box(0, 2.38, 3.12, 0.08, 0.2, 0.08, IRON, TILE.stone);                        // its curl
  const top = cage(b, 0, 2.2, 3.14, 0.36, 0.46, unlit); Object.assign(LAMP_AT, { x: 0, y: top - 0.12, z: 3.14 });
}
// the bow lantern (owner, 2026-11-26: "fix the front lantern as well"): the stern's iron lantern, smaller, on a short iron post at the
// stem, leaning a little forward over the bowsprit's heel (it was a plain glowing cube)
function bowLamp(b, unlit) {
  b.box(0, 1.2, -3.05, 0.1, 0.38, 0.1, IRON, TILE.stone);                         // the post
  b.box(0, 1.5, -3.12, 0.07, 0.07, 0.22, IRON, TILE.stone);                       // a short arm forward
  cage(b, 0, 1.5, -3.22, 0.28, 0.34, unlit);
}
function buildHull(colors = {}, unlit = false) {
  const b = new Builder();
  b.doubleSided = true;
  const P = SECTIONS.map((s) => {
    const mid = (s.deck + s.keel) / 2;
    return {
      tr: [s.w, s.deck, s.z], tl: [-s.w, s.deck, s.z],
      mr: [s.w * 0.92, mid, s.z], ml: [-s.w * 0.92, mid, s.z],
      br: [s.w * 0.35, s.keel, s.z], bl: [-s.w * 0.35, s.keel, s.z],
      ir: [s.w * 0.86, s.deck, s.z], il: [-s.w * 0.86, s.deck, s.z],
      fr: [s.w * 0.84, s.deck - 0.38, s.z], fl: [-s.w * 0.84, s.deck - 0.38, s.z],
    };
  });
  const upper = colors.upper || '#c4733a', lower = colors.lower || '#8a5028', deckC = '#ffffff';
  for (let i = 0; i < P.length - 1; i++) {
    const a = P[i], c = P[i + 1];
    b.quad(a.tr, a.mr, c.mr, c.tr, upper, TILE.planks);
    b.quad(a.mr, a.br, c.br, c.mr, lower, TILE.planks);
    b.quad(a.tl, c.tl, c.ml, a.ml, upper, TILE.planks);
    b.quad(a.ml, c.ml, c.bl, a.bl, lower, TILE.planks);
    b.quad(a.bl, c.bl, c.br, a.br, lower, TILE.planks);
    // rim, inner wall, deck
    b.quad(a.tr, c.tr, c.ir, a.ir, colors.upper ? mulHex(upper, 0.6) : '#7a4222', TILE.planks);
    b.quad(a.tl, a.il, c.il, c.tl, colors.upper ? mulHex(upper, 0.6) : '#7a4222', TILE.planks);
    b.quad(a.ir, c.ir, c.fr, a.fr, colors.upper ? mulHex(upper, 0.78) : '#8a5a30', TILE.planks);
    b.quad(a.il, a.fl, c.fl, c.il, colors.upper ? mulHex(upper, 0.78) : '#8a5a30', TILE.planks);
    b.quad(a.fl, a.fr, c.fr, c.fl, deckC, TILE.planks);
  }
  const s = SECTIONS[0], p0 = P[0];
  b.quad(p0.tl, p0.tr, p0.mr, p0.ml, upper, TILE.planks); // transom
  b.quad(p0.ml, p0.mr, p0.br, p0.bl, lower, TILE.planks);
  // stern cabin
  b.box(0, 0.5, 1.9, 1.7, 1.25, 1.7, '#ffffff', TILE.wall, TILE.planks, '#7a4222');
  b.box(0, 1.75, 1.9, 2.0, 0.16, 2.0, '#6b3a1e', TILE.planks);
  // lanterns
  sternLamp(b, unlit);
  bowLamp(b, unlit);
  // mast, crow's nest, bowsprit, barrels
  b.cyl(0, 0.5, -0.3, 0.16, 0.1, 6.9, 5, '#ffffff', TILE.bark, false);
  b.cyl(0, 5.5, -0.3, 0.6, 0.5, 0.35, 6, '#ffffff', TILE.planks);
  b.push(0, 1.4, -3.6, 0, 1, 1, 1, 0.28);
  b.box(0, 0, -1.2, 0.15, 0.15, 2.6, '#ffffff', TILE.bark);
  b.pop();
  b.cyl(-0.7, 0.55, 0.4, 0.34, 0.34, 0.7, 6, '#ffffff', TILE.planks);
  b.cyl(0.65, 0.55, 0.9, 0.34, 0.34, 0.7, 6, '#ffffff', TILE.planks);
  b.box(0.55, 0.55, -1.8, 0.8, 0.7, 0.8, '#ffffff', TILE.planks);
  // worn details: cannons, anchor, rope coil, ratlines, patched planks
  for (const sd of [-1, 1]) {
    for (const cz of [-0.7, 0.5]) {
      b.push(sd * 1.2, 0.72, cz, 0, 1, 1, 1, 0, -sd * Math.PI / 2);
      b.cyl(0, -0.2, 0, 0.17, 0.12, 0.7, 5, '#2c2a30', TILE.stone, true);
      b.pop();
      b.cyl(sd * 0.9, 0.5, cz, 0.2, 0.2, 0.2, 5, '#4a3020', TILE.planks);
    }
    b.box(sd * 1.12, 0.55, -2.0, 0.08, 0.5, 0.5, '#5a3a22', TILE.planks);       // patch
    b.blob(sd * 0.78, -0.3, 0.3, 0.12, 0.08, 0.2, '#b8c0a8', TILE.stone, 0.4, sd + 2); // barnacles
    b.blob(sd * 0.7, -0.35, -1.3, 0.14, 0.08, 0.16, '#a0b098', TILE.stone, 0.4, sd + 4);
    for (const ry of [1.4, 2.3, 3.2]) { // ratlines up to the mast
      const k = (ry - 1.0) / 4.2;
      b.quad([sd * (1.0 - k * 0.85), ry, -0.35], [sd * (1.0 - k * 0.85), ry + 0.06, -0.35], [sd * (1.0 - (k + 0.28) * 0.85), ry + 0.9, -0.35], [sd * (1.0 - (k + 0.28) * 0.85), ry + 0.84, -0.35], '#c8b078', TILE.rope);
    }
    b.quad([sd * 1.0, 0.95, -0.3], [sd * 1.0, 0.95, -0.4], [sd * 0.14, 5.5, -0.4], [sd * 0.14, 5.5, -0.3], '#a89060', TILE.rope);
  }
  b.cyl(0.35, 0.8, -2.7, 0.4, 0.36, 0.14, 7, '#b8955a', TILE.rope, true);
  b.cyl(0.35, 0.94, -2.7, 0.3, 0.26, 0.14, 7, '#a88548', TILE.rope, true);
  b.push(-0.95, 1.1, -2.6, 0.4);                                              // anchor
  b.box(0, 0, 0, 0.1, 0.8, 0.1, '#2c2a30', TILE.stone);
  b.box(0, 0.7, 0, 0.5, 0.08, 0.08, '#2c2a30', TILE.stone);
  b.box(0, 0, 0, 0.5, 0.08, 0.08, '#2c2a30', TILE.stone);
  b.pop();
  return b;
}

function buildMainsail() {
  const b = new Builder();
  b.doubleSided = true;
  b.ambient = 0.8;
  const GU = 4, GV = 5;
  const pt = (u, v) => {
    const len = lerp(3.5, 1.5, v);
    return [0.75 * Math.sin(Math.PI * u) * Math.sin(Math.PI * (0.12 + 0.76 * v)), 0.2 + v * 5.0, 0.12 + u * len];
  };
  for (let i = 0; i < GU; i++) for (let j = 0; j < GV; j++) {
    const a = pt(i / GU, j / GV), bb = pt((i + 1) / GU, j / GV), c = pt((i + 1) / GU, (j + 1) / GV), d = pt(i / GU, (j + 1) / GV);
    b.quad(a, bb, c, d, '#fff4d8', TILE.sail);
  }
  b.box(0, 0.05, 1.85, 0.13, 0.13, 3.7, '#ffffff', TILE.bark);
  return b;
}

// ---- upgrade looks: what the sails and hull show at each shipwright level (0..3)
const sailPt = (u, v) => { const len = lerp(3.5, 1.5, v); return [0.75 * Math.sin(Math.PI * u) * Math.sin(Math.PI * (0.12 + 0.76 * v)), 0.2 + v * 5.0, 0.12 + u * len]; };
function sailStrip(b, v0, v1, col, tile, push = 0.03) {   // a band across the mainsail following its belly, both faces
  for (let i = 0; i < 6; i++) for (const sd of [1, -1]) {
    const q = (u, v) => { const p = sailPt(u, v); return [p[0] + sd * push, p[1], p[2]]; };
    b.quad(q(i / 6, v0), q((i + 1) / 6, v0), q((i + 1) / 6, v1), q(i / 6, v1), col, tile);
  }
}
function sailPatch(b, u, v, du, dv, col) {
  for (const sd of [1, -1]) { const q = (a, c) => { const p = sailPt(a, c); return [p[0] + sd * 0.035, p[1], p[2]]; }; b.quad(q(u, v), q(u + du, v), q(u + du, v + dv), q(u, v + dv), col, TILE.sail); }
}
// torn sails (a gale with too much canvas out): holes you can see through, long rips, a corner gone (main.js sailTick)
function buildTorn() {
  const b = new Builder(); b.doubleSided = true; b.ambient = 0.8;
  const hole = '#1a120c', rip = '#3a2818';
  sailPatch(b, 0.14, 0.34, 0.17, 0.12, hole); sailPatch(b, 0.58, 0.6, 0.13, 0.15, hole); sailPatch(b, 0.42, 0.16, 0.11, 0.08, hole);
  sailPatch(b, 0.7, 0.3, 0.1, 0.07, hole); sailPatch(b, 0.28, 0.78, 0.09, 0.07, hole);
  for (const [u, v, du] of [[0.3, 0.46, 0.34], [0.12, 0.66, 0.26], [0.5, 0.86, 0.22], [0.6, 0.12, 0.3]]) sailPatch(b, u, v, du, 0.014, rip);   // long rips
  sailPatch(b, 0.86, 0.0, 0.14, 0.12, hole);   // the clew torn away
  return b.geometry();
}
function buildRag() {   // a loose strip of canvas that flaps in the wind
  const b = new Builder(); b.doubleSided = true; b.ambient = 0.8;
  b.quad([0, 0, 0], [0, 0, 0.32], [0, -1.1, 0.22], [0, -1.2, 0.05], '#e8dcc0', TILE.sail);
  return b.geometry();
}
function buildSailLook(level) {
  const b = new Builder(); b.doubleSided = true; b.ambient = 0.8;
  if (level === 0) {                                     // stock: mended, stained, a patch or three
    sailPatch(b, 0.18, 0.22, 0.22, 0.13, '#9a8458'); sailPatch(b, 0.55, 0.52, 0.18, 0.11, '#a8946a'); sailPatch(b, 0.3, 0.72, 0.16, 0.09, '#8a7650');
  }
  if (level >= 1) sailStrip(b, 0.08, 0.13, '#b8483a', TILE.rope);   // a red reef band: new canvas from the first level
  if (level >= 2) for (const v of [0.24, 0.48, 0.72]) sailStrip(b, v, v + 0.025, level >= 3 ? '#c9a85c' : '#a89060', TILE.rope);   // stitched seams
  if (level >= 3) { sailStrip(b, 0.0, 0.03, '#c9a85c', TILE.rope); sailStrip(b, 0.97, 1.0, '#c9a85c', TILE.rope); }                // bound edges
  return b.geometry();
}
function buildTopsail() {                                // storm silk: a flying jib from the masthead out to the bowsprit tip
  const b = new Builder(); b.doubleSided = true; b.ambient = 0.85;
  const tip = [0, 6.9, -0.35], tack = [0, 2.05, -4.55], clew = [0, 2.0, -3.55], mid = [0.35, 4.1, -2.9];
  b.tri(tip, tack, mid, '#fff8e4', TILE.sail, [[0.5, 1], [0, 0], [0.5, 0.5]]);
  b.tri(tack, clew, mid, '#fff8e4', TILE.sail, [[0, 0], [1, 0], [0.5, 0.5]]);
  b.tri(clew, tip, mid, '#fff8e4', TILE.sail, [[1, 0], [0.5, 1], [0.5, 0.5]]);
  return b.geometry();
}
function buildHullLook(level) {
  const b = new Builder();
  const W = (z) => { for (let i = 0; i < SECTIONS.length - 1; i++) { const a = SECTIONS[i], c = SECTIONS[i + 1]; if (z <= a.z && z >= c.z) { const t = (a.z - z) / (a.z - c.z); return { w: lerp(a.w, c.w, t), deck: lerp(a.deck, c.deck, t), keel: lerp(a.keel, c.keel, t) }; } } return SECTIONS[2]; };
  if (level >= 1) for (let z = 2.6; z > -3.0; z -= 0.4) { const s = W(z); for (const sd of [1, -1]) b.box(sd * (s.w + 0.02), s.deck - 0.18, z - 0.2, 0.1, 0.14, 0.42, level >= 3 ? '#3a2416' : '#5a3418', TILE.planks); }   // oak rubbing strake
  if (level >= 2) for (const z of [1.6, 0.2, -1.4]) { const s = W(z); for (const sd of [1, -1]) b.box(sd * (s.w * 0.95 + 0.05), (s.deck + s.keel) / 2 + 0.05, z, 0.1, s.deck - s.keel, 0.24, '#6a6a74', TILE.stone); }   // iron bands
  if (level >= 3) { b.box(0, 1.3, -3.55, 0.36, 0.5, 0.36, '#5a5a62', TILE.stone); for (const sd of [1, -1]) b.box(sd * 0.55, 0.85, -2.9, 0.08, 0.55, 0.5, '#4a4a52', TILE.stone); }   // iron bow cap and cheek plates
  return b.geometry();
}

// the lantern on the ship (owner, 2026-11-28: "show upgrades on the ship"): a brass lamp at the masthead, bigger with each level
function buildGearLook(lv) {
  const b = new Builder(), ln = lv.lantern || 0;
  if (ln >= 1) { b.box(0, 7.25, -0.3, 0.26 + 0.06 * ln, 0.32 + 0.06 * ln, 0.26 + 0.06 * ln, '#b08a3a', TILE.stone); b.box(0, 7.3, -0.3, 0.2 + 0.05 * ln, 0.22 + 0.05 * ln, 0.3 + 0.06 * ln, '#e8e0b0', TILE.white); b.box(0, 7.6 + 0.06 * ln, -0.3, 0.32, 0.06, 0.32, '#2a2622', TILE.stone); }   // glass, not lit
  // very clean work at the shipwright's bench leaves its mark (ui/bench.js): a ribbon at the masthead for each, nothing more
  ['clean_sails', 'clean_lantern', 'clean_hull'].forEach((k, i) => { if (lv[k]) b.box(0.14, 6.85 - i * 0.2, -0.12 + i * 0.02, 0.04, 0.12, 0.7, ['#c8402a', '#e8b23a', '#3a7a9a'][i], TILE.white); });
  return b.geometry();
}

function buildJib() {
  const b = new Builder();
  b.doubleSided = true;
  b.ambient = 0.8;
  const tip = [0, 6.2, -0.35], tack = [0, 1.9, -3.5], clew = [0, 1.9, -0.7], mid = [0.5, 3.4, -1.5];
  b.tri(tip, tack, mid, '#fff0cc', TILE.sail, [[0.5, 1], [0, 0], [0.5, 0.5]]);
  b.tri(tack, clew, mid, '#fff0cc', TILE.sail, [[0, 0], [1, 0], [0.5, 0.5]]);
  b.tri(clew, tip, mid, '#fff0cc', TILE.sail, [[1, 0], [0.5, 1], [0.5, 0.5]]);
  return b;
}

const meshOf = (b, mat) => new THREE.Mesh(b.geometry(), mat);

// geometry is built once and shared with NPC ships
function buildMast() {
  const b = new Builder(); b.doubleSided = true;
  b.cyl(0, 0.5, 0, 0.16, 0.1, 6.4, 5, '#ffffff', TILE.bark, false);
  b.cyl(0, 5.2, 0, 0.55, 0.45, 0.32, 6, '#ffffff', TILE.planks);
  return b;
}
function buildCastle() { // stern castle for galleons
  const b = new Builder(); b.doubleSided = true;
  b.box(0, 0.9, 2.4, 2.3, 1.4, 1.9, '#ffffff', TILE.wall, TILE.planks, '#7a4222');
  b.box(0, 2.3, 2.5, 2.5, 0.2, 2.1, '#6b3a1e', TILE.planks);
  b.box(0, 0.9, -3.0, 1.6, 0.9, 1.4, '#ffffff', TILE.planks, TILE.planks, '#7a4222');
  return b;
}
function buildCanoe() { // narrow dugout with an outrigger and a tiny mast
  const b = new Builder(); b.doubleSided = true;
  b.push(0, 0.2, 0, 0, 1, 1, 1, Math.PI / 2);
  b.cyl(0, -2.0, 0, 0.1, 0.38, 4.0, 5, '#c28a52', TILE.planks, true);
  b.pop();
  b.tri([0, 0.6, -2], [0.3, 0.4, -1.4], [-0.3, 0.4, -1.4], '#a06a3a', TILE.planks);
  b.push(1.5, 0.35, 0, 0, 1, 1, 1, Math.PI / 2);
  b.cyl(0, -1.4, 0, 0.1, 0.16, 2.8, 5, '#e8d8b0', TILE.planks, true);
  b.pop();
  b.box(0.75, 0.55, -0.7, 1.5, 0.08, 0.1, '#6b4a2e', TILE.bark);
  b.box(0.75, 0.55, 0.7, 1.5, 0.08, 0.1, '#6b4a2e', TILE.bark);
  b.cyl(0, 0.3, -0.2, 0.08, 0.06, 3.0, 5, '#ffffff', TILE.bark, false);
  return b;
}
const HULL_CACHE = {};
/** the Gull's own hull, lamps unlit (other ships use shipGeos().hull, whose lamps always glow) */
export function hullGeo(id) {
  if (!HULL_CACHE[id]) { const h = id === 'oak' ? {} : byId(HULLS, id); HULL_CACHE[id] = buildHull({ upper: h.upper, lower: h.lower }, true).geometry(); }
  return HULL_CACHE[id];
}
/** the lit core of one of her lamps, the size cage() gives it */
function lampCore(x, y, z, w, h) {   // built round its own middle, so it can shrink as the oil runs out
  const b = new Builder(); b.box(0, -h / 2, 0, w * 0.8, h, w * 0.8, '#ffffff', TILE.glow); const m = meshOf(b, mats.hull); m.position.set(x, y + 0.06 + h / 2, z); return m;
}

// dark glass over the cabin's painted windows (the glow is in the wall tile itself, textures.js): hidden once she is lit
function buildShutters() {
  const b = new Builder(); b.doubleSided = true;
  const S = 1.7, H = 1.25, Y = 0.5, CZ = 1.9, T = 64, glass = '#34363e', bar = '#5a3822';
  for (const [nx, nz] of [[0, 1], [0, -1], [1, 0], [-1, 0]]) {
    const at = (u, v, out) => { const k = (u / T - 0.5) * S, y = Y + (1 - v / T) * H, r = S / 2 + out; return [nx ? nx * r : k, y, nz ? CZ + nz * r : CZ + k]; };
    const pane = (u0, v0, u1, v1, col, out) => b.quad(at(u0, v1, out), at(u1, v1, out), at(u1, v0, out), at(u0, v0, out), col, TILE.white);
    for (const wx of [9, 39]) { pane(wx - 4, 15, wx + 20, 43, glass, 0.06); pane(wx + 7, 19, wx + 9, 39, bar, 0.075); pane(wx, 28, wx + 16, 30, bar, 0.075); }
  }
  return meshOf(b, psxMaterial({ color: 0xffffff, vertexColors: true, transparent: true, depthWrite: false, side: THREE.DoubleSide, key: 'Shut' }));   // see-through by degrees as the oil runs out
}

// battle damage, one mesh a stage (hurtStage): holes and pale splintered timber, most of it aft where the camera looks
function buildDamage(stage) {
  const b = new Builder(); b.doubleSided = true;
  const HOLE = '#140c08', RAW = '#e2b87a', RAW2 = '#b8864e';
  const at = (z) => { for (let i = 0; i < SECTIONS.length - 1; i++) { const a = SECTIONS[i], c = SECTIONS[i + 1]; if (z <= a.z && z >= c.z) { const t = (a.z - z) / (a.z - c.z); return { w: lerp(a.w, c.w, t), deck: lerp(a.deck, c.deck, t) }; } } return SECTIONS[2]; };
  const stick = (x, y, z, ry, rz, len, col = RAW) => { b.push(x, y, z, ry, 1, 1, 1, 0, rz); b.box(0, 0, 0, 0.17, 0.14, len, col, TILE.white); b.pop(); };
  const stove = (sd, z) => { const s = at(z), x = sd * (s.w + 0.07); b.box(x, s.deck - 0.55, z, 0.05, 0.5, 0.6, HOLE, TILE.white); stick(x + sd * 0.12, s.deck - 0.12, z + 0.1, sd * 0.5, sd * 0.5, 0.9); stick(x + sd * 0.1, s.deck - 0.52, z - 0.1, -sd * 0.4, -sd * 0.3, 0.7, RAW2); stick(x, s.deck + 0.08, z - 0.35, sd * 0.3, sd * 1.1, 0.45); };
  const roof = (x, z) => { b.box(x, 1.905, z, 0.55, 0.03, 0.45, HOLE, TILE.white); stick(x - 0.2, 1.98, z, 0.6, 0.5, 0.7); stick(x + 0.22, 1.95, z + 0.1, -0.8, -0.35, 0.55, RAW2); };
  if (stage === 1) {
    stove(1, 0.6); stove(-1, 1.7); roof(0.45, 1.5); stick(1.4, 1.2, 2.2, 0.5, 0.9, 1.2); stick(-1.35, 1.15, 0.3, -0.4, -1.0, 1.1);   // two broken rails past her outline
    b.box(-0.45, 0.55, 3.03, 0.5, 0.4, 0.04, HOLE, TILE.white); stick(-0.45, 0.95, 3.1, 1.3, 0.5, 0.75); stick(-0.3, 0.55, 3.12, 1.8, -0.6, 0.6, RAW2);
  } else if (stage === 2) {
    stove(-1, -0.4); stove(1, 1.9); roof(-0.5, 2.3);
    b.box(0.5, 0.45, 3.04, 0.42, 0.35, 0.04, HOLE, TILE.white); stick(0.6, 0.85, 3.15, 1.4, -0.7, 0.8);
  } else {
    stove(1, -1.3); stove(-1, -1.5); roof(-0.15, 1.2);
    stick(1.45, 1.25, 1.2, 0.2, 1.0, 1.7); stick(-1.4, 1.2, 2.3, -0.3, -0.9, 1.4, RAW2); stick(0.3, 1.0, -1.4, 0.9, 0.25, 1.8); stick(-0.4, 2.05, 2.6, 1.2, 0.3, 1.6, RAW2);
  }
  const m = meshOf(b, mats.hull); m.visible = false; return m;
}

/** the cold glass in an unlit lamp: hidden while it burns, so a shrinking flame still shows */
function coldGlass(x, y, z, w, h) { const b = new Builder(); b.box(x, y + 0.06, z, w * 0.74, h, w * 0.74, UNLIT, TILE.white); return meshOf(b, mats.hull); }
/** the cloth of the pennant, in a few shapes (the pole is separate) */
function flagShape(b, shape) {
  const uv = [[0, 1], [0, 0], [1, 0.5]], T = TILE.flag;
  if (shape === 'swallow') { b.tri([0, 0.4, 0], [0, -0.1, 0], [0, 0.15, 1.2], '#ffffff', T, uv); b.tri([0, 0.4, 0], [0, 0.15, 1.2], [0, 0.4, 1.8], '#ffffff', T, uv); b.tri([0, -0.1, 0], [0, -0.1, 1.8], [0, 0.15, 1.2], '#ffffff', T, uv); }
  else if (shape === 'banner') b.quad([0, 0.45, 0], [0, -0.15, 0], [0, -0.15, 1.3], [0, 0.45, 1.3], '#ffffff', T);
  else if (shape === 'streamer') b.tri([0, 0.22, 0], [0, 0, 0], [0, 0.11, 3.2], '#ffffff', T, uv);
  else b.tri([0, 0.35, 0], [0, -0.05, 0], [0, 0.15, 1.7], '#ffffff', T, uv);
}
function flagGeo(shape) { const b = new Builder(); b.doubleSided = true; b.box(0, -0.1, 0, 0.08, 0.5, 0.08, '#ffffff', TILE.bark); flagShape(b, shape); return b.geometry(); }
// small figureheads, built on demand
function buildFigure(id) {
  if (id === 'none') return null;
  const b = new Builder(); b.doubleSided = true;
  if (id === 'parrot') {
    b.blob(0, 0.1, 0.1, 0.34, 0.5, 0.34, '#e03a30', TILE.white, 0.1, 1);
    b.blob(0, 0.65, -0.1, 0.22, 0.22, 0.22, '#e8a020', TILE.white, 0.1, 2);
    b.tri([0, 0.65, -0.3], [0.07, 0.6, -0.08], [-0.07, 0.6, -0.08], '#ffd23a');
    b.tri([0.3, 0.2, 0.1], [0.75, 0.05, 0.4], [0.3, -0.15, 0.2], '#3c78c8'); b.tri([-0.3, 0.2, 0.1], [-0.75, 0.05, 0.4], [-0.3, -0.15, 0.2], '#3c78c8');
  } else if (id === 'sandmaid') {   // the figurehead dug out of the Ribs: the mermaid's shape, bleached and worn (the sea chest)
    b.blob(0, -0.1, 0.1, 0.22, 0.22, 0.75, '#8a9a90', TILE.white, 0.16, 3);
    b.cyl(0, 0.0, -0.45, 0.2, 0.15, 0.6, 6, '#d8ccb4', TILE.white);
    b.blob(0, 0.78, -0.45, 0.18, 0.2, 0.18, '#d8ccb4', TILE.white, 0.12, 4);
    b.blob(0, 0.78, -0.25, 0.3, 0.32, 0.22, '#9a8a6a', TILE.white, 0.16, 5);
    b.tri([0, -0.1, 0.8], [0.45, 0.15, 1.2], [0.05, 0.0, 0.95], '#8a9a90'); b.tri([0, -0.1, 0.8], [-0.45, 0.15, 1.2], [-0.05, 0.0, 0.95], '#8a9a90');
  } else if (id === 'mermaid') {
    b.blob(0, -0.1, 0.1, 0.22, 0.22, 0.75, '#3fa89a', TILE.white, 0.1, 3);
    b.cyl(0, 0.0, -0.45, 0.2, 0.15, 0.6, 6, '#e8b88a', TILE.white);
    b.blob(0, 0.78, -0.45, 0.18, 0.2, 0.18, '#e8b88a', TILE.white, 0.05, 4);
    b.blob(0, 0.78, -0.25, 0.3, 0.32, 0.22, '#e8a020', TILE.white, 0.1, 5);
    b.tri([0, -0.1, 0.8], [0.45, 0.15, 1.2], [0.05, 0.0, 0.95], '#3fa89a'); b.tri([0, -0.1, 0.8], [-0.45, 0.15, 1.2], [-0.05, 0.0, 0.95], '#3fa89a');
  } else if (id === 'dolphin') {
    b.push(0, 0.2, 0, 0, 1, 1, 1, Math.PI / 2 - 0.5);
    b.cyl(0, -0.8, 0, 0.08, 0.28, 1.7, 5, '#7f9db6', TILE.white, true);
    b.cyl(0, 0.9, 0, 0.2, 0.06, 0.6, 5, '#9fb8cc', TILE.white, true);
    b.pop();
    b.tri([0, 0.4, 0.2], [0, 0.4, 0.55], [0, 0.85, 0.5], '#5f7d96');
  } else if (id === 'lion') {
    for (let i = 0; i < 8; i++) { const a = (i / 8) * 6.28; b.blob(Math.cos(a) * 0.4, 0.4 + Math.sin(a) * 0.4, 0.05, 0.22, 0.22, 0.2, '#b8741c', TILE.white, 0.15, i); }
    b.blob(0, 0.4, -0.2, 0.36, 0.36, 0.3, '#e0aa3a', TILE.white, 0.08, 9);
    b.blob(0, 0.28, -0.5, 0.14, 0.1, 0.14, '#6b3a1e', TILE.white, 0.05, 10);
  } else if (id === 'skull') {
    b.blob(0, 0.4, -0.2, 0.38, 0.4, 0.38, '#ffffff', TILE.bone, 0.06, 11);
    b.box(-0.14, 0.42, -0.5, 0.14, 0.16, 0.08, '#1a1420', TILE.white); b.box(0.14, 0.42, -0.5, 0.14, 0.16, 0.08, '#1a1420', TILE.white);
    b.blob(0, 0.02, -0.3, 0.26, 0.15, 0.22, '#ffffff', TILE.bone, 0.06, 12);
  }
  return b.geometry();
}

let GEOS = null;
export function shipGeos() {
  return GEOS || (GEOS = { hull: buildHull().geometry(), sail: buildMainsail().geometry(), jib: buildJib().geometry(), mast: buildMast().geometry(), castle: buildCastle().geometry(), canoe: buildCanoe().geometry() });
}

export class Ship {
  constructor(scene) {
    this.root = new THREE.Group();
    this.root.rotation.order = 'YXZ';
    scene.add(this.root);
    this.hullMesh = new THREE.Mesh(hullGeo('oak'), mats.gullHull);
    this.sternCore = lampCore(0, 2.2, 3.14, 0.36, 0.46); this.bowCore = lampCore(0, 1.5, -3.22, 0.28, 0.34);
    this.sternCore.visible = this.bowCore.visible = false; this.litT = 0; this.root.add(this.sternCore, this.bowCore);
    this.coldStern = coldGlass(0, 2.2, 3.14, 0.36, 0.46); this.coldBow = coldGlass(0, 1.5, -3.22, 0.28, 0.34); this.root.add(this.coldStern, this.coldBow);
    this.shutters = buildShutters(); this.damage = [1, 2, 3].map(buildDamage); this.hurt = 0; this.root.add(this.shutters, ...this.damage);
    this.smoke = Array.from({ length: 8 }, (_, i) => { const b = new Builder(); b.blob(0, 0, 0, 0.3, 0.26, 0.3, i % 2 ? '#3c3840' : '#57525a', TILE.white, 0.35, i + 3); const m = meshOf(b, mats.hull); m.visible = false; this.root.add(m); return m; });
    this.hullLook = new THREE.Mesh(new THREE.BufferGeometry(), mats.gullGear); this.hullMesh.add(this.hullLook);
    this.gearLook = new THREE.Mesh(new THREE.BufferGeometry(), mats.gullGear); this.hullMesh.add(this.gearLook);   // the masthead lamp hands
    this.root.add(this.hullMesh);
    this.figureGroup = new THREE.Group(); this.figureGroup.position.set(0, 1.7, -3.9); this.figureGroup.scale.setScalar(1.05); this.root.add(this.figureGroup);
    this.custom = { ...DEFAULT_CUSTOM };

    this.sailPivot = new THREE.Group();
    this.sailPivot.position.set(0, 1.0, -0.3);
    this.sail = new THREE.Mesh(shipGeos().sail, mats.gullSail);
    this.sailLook = new THREE.Mesh(new THREE.BufferGeometry(), mats.gullSail); this.sail.add(this.sailLook);
    this.tornLook = new THREE.Mesh(buildTorn(), mats.gullSail); this.tornLook.visible = false; this.sail.add(this.tornLook);
    this.rags = [[0.35, 0.2], [0.62, 0.5], [0.2, 0.62]].map(([u, v]) => { const m = new THREE.Mesh(buildRag(), mats.gullSail); m.position.set(...sailPt(u, v)); m.visible = false; this.sail.add(m); return m; });
    this.torn = false;
    this.topsail = new THREE.Mesh(buildTopsail(), mats.gullTopsail); this.topsail.visible = false;
    this.sailPivot.add(this.sail);
    this.root.add(this.sailPivot);

    this.jib = new THREE.Mesh(shipGeos().jib, mats.gullSail);
    this.root.add(this.jib);
    this.root.add(this.topsail);
    // rigging: a forestay to the bowsprit tip, backstays to the stern, shrouds to the rails (thin dark lines, like everything else)
    { const top = [0, 7.2, -0.3], mid = [0, 5.4, -0.3], R = [];
      const add = (a, b) => R.push(...a, ...b);
      add(top, [0, 2.0, -4.5]); add(top, [0.95, 1.3, 2.7]); add(top, [-0.95, 1.3, 2.7]);
      for (const sd of [-1, 1]) { add(mid, [sd * 1.22, 1.0, -0.75]); add(mid, [sd * 1.22, 1.0, 0.25]); }
      const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(R, 3));
      this.rigging = new THREE.LineSegments(g, new THREE.LineBasicMaterial({ color: 0x2a1c14 }));
      this.root.add(this.rigging); }

    // pennant (bright: red, dark: black skull)
    this.flag = new THREE.Group();
    this.flag.position.set(0, 7.35, -0.3);
    const fb = new Builder(); fb.doubleSided = true;
    fb.box(0, -0.1, 0, 0.08, 0.5, 0.08, '#ffffff', TILE.bark);
    flagShape(fb, 'pennant');
    const db = new Builder(); db.doubleSided = true;
    db.box(0, -0.1, 0, 0.08, 0.5, 0.08, '#ffffff', TILE.bark);
    db.quad([0, 0.55, 0], [0, -0.2, 0], [0, -0.2, 1.4], [0, 0.55, 1.4], '#ffffff', TILE.skull);
    { const sb = new Builder();   // one shadow on the deck (task L7, CANON 2026-11-12): a figure's, long, thrown forward from the stern lantern. Shown the one night the tell fires
      sb.quad([-0.22, 0.53, 0.95], [0.22, 0.53, 0.95], [0.16, 0.53, -0.7], [-0.16, 0.53, -0.7], '#ffffff', TILE.white);
      sb.quad([-0.2, 0.53, -0.7], [0.2, 0.53, -0.7], [0.14, 0.53, -1.15], [-0.14, 0.53, -1.15], '#ffffff', TILE.white);
      this.shadowMesh = new THREE.Mesh(sb.geometry(), psxMaterial({ color: 0x0a0812, vertexColors: true, transparent: true, opacity: 0.6, depthWrite: false, key: 'Sh' }));
      this.shadowMesh.position.x = 0.45; this.shadowMesh.visible = false; this.root.add(this.shadowMesh);
      const pb = new Builder(); pb.quad([-0.85, 0.525, 1.0], [0.85, 0.525, 1.0], [0.7, 0.525, -1.7], [-0.7, 0.525, -1.7], '#ffffff', TILE.white);   // the lantern's warm light on the deck, that night only, so the shadow can be seen in it
      this.deckLight = new THREE.Mesh(pb.geometry(), psxMaterial({ color: 0x8a6020, vertexColors: true, transparent: true, opacity: 0.55, depthWrite: false, blending: THREE.AdditiveBlending, key: 'Dl', fragmentColor: { head: '', body: 'diffuseColor.rgb /= max(uLight, 0.05);' } }));
      this.deckLight.visible = false; this.root.add(this.deckLight); this.shadowMesh.renderOrder = 2; this.deckLight.renderOrder = 1; }
    { const fl = new Builder(); fl.cyl(0, 0, 0, 0.15, 0, 0.6, 4, '#ffffff', TILE.glow, false);   // the stern lantern's flame (task L6): upright at home, shorter and leaning far out
      this.flameMesh = meshOf(fl, mats.hull); this.flameMesh.position.set(LAMP_AT.x, LAMP_AT.y, LAMP_AT.z); this.flameMesh.visible = false; this.root.add(this.flameMesh);
      const bl = new Builder(); bl.box(0, 0.05, 0, 0.42, 0.5, 0.42, '#3a5cff', TILE.glow);   // the lamp going blue (systems/danger.js, the clue CL-L1-a): a cold light over the flame
      this.blueLamp = meshOf(bl, mats.glow); this.blueLamp.position.set(LAMP_AT.x, LAMP_AT.y, LAMP_AT.z); this.blueLamp.visible = false; this.root.add(this.blueLamp); }
    this.flagBright = meshOf(fb, mats.gullFlag);
    this.flagDark = meshOf(db, mats.gullDarkFlag);
    this.flagDark.visible = false;
    this.flag.add(this.flagBright, this.flagDark);
    this.root.add(this.flag);
    this.gear = makeGear(); this.gear.davit.visible = this.gear.bell.visible = this.gear.chain.visible = this.gear.boat.visible = this.gear.line.visible = false; this.root.add(this.gear.g);   // the diving bell and the ship's boat (src/gear.js): shown when bought and aboard (systems/gearplay.js)

    // oars: two a side, stowed along the rail until rowing (G). Chunky, no thin lines.
    this.oarArms = [];
    const ob = new Builder();
    ob.box(0, 0, 1.6, 0.18, 0.18, 3.2, '#ffffff', TILE.bark);    // loom, pivot at the rail
    ob.box(0, 0, 3.35, 0.1, 0.42, 0.7, '#ffffff', TILE.planks);   // blade
    const og = ob.geometry();
    for (const side of [-1, 1]) for (const z of [-0.7, 1.1]) {
      const arm = new THREE.Group(); arm.position.set(side * 1.15, 1.25, z);
      const m = new THREE.Mesh(og, mats.gullGear); arm.add(m); arm.visible = false;
      arm.userData = { side, ph: z * 0.25 };
      this.root.add(arm); this.oarArms.push(arm);
    }
    this.rowing = false; this.oarOut = 0; this.stroke = 0;

    // wake puffs
    this.puffGeo = new THREE.CircleGeometry(1, 6).rotateX(-Math.PI / 2);
    this.puffGeo.setAttribute('color', new THREE.Float32BufferAttribute(new Float32Array(7 * 4).fill(1), 4));
    this.puffs = [];
    for (let i = 0; i < 30; i++) {
      const m = new THREE.Mesh(this.puffGeo, mats.wake);
      m.visible = false; m.renderOrder = 2;
      scene.add(m);
      this.puffs.push({ m, life: 0, max: 1, size: 1 });
    }
    this.puffTimer = 0;

    // lantern glow on the water (visible at night)
    const pos = [], col = [], segs = 20, rings = 4;
    const v = (i, r) => { const a = (i / segs) * Math.PI * 2; return [Math.cos(a) * r / rings, 0, Math.sin(a) * r / rings, 1, 1, 1, Math.pow(1 - r / rings, 1.5)]; };
    const pv = (q) => { pos.push(q[0], q[1], q[2]); col.push(q[3], q[4], q[5], q[6]); };
    for (let r = 0; r < rings; r++) for (let i = 0; i < segs; i++) {
      const a = v(i, r), b = v(i + 1, r), c = v(i + 1, r + 1), d = v(i, r + 1);
      pv(a); pv(c); pv(b); pv(a); pv(d); pv(c);
    }
    const gg = new THREE.BufferGeometry();
    gg.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
    gg.setAttribute('color', new THREE.Float32BufferAttribute(col, 4));
    this.glow = new THREE.Mesh(gg, mats.shipGlow);   // its own material: the lamp going out must not put out every other light (P-FREE-3)
    this.glow.renderOrder = 3;
    this.glow.frustumCulled = false;
    scene.add(this.glow);
    this.mods = computeMods({});
    this.buff = 1;      // temporary speed bonus (bought supplies)

    this.pos = new THREE.Vector3();
    this.heading = 0;
    this.speed = 0;
    this.trim = 0.75;
    this.rudder = 0;
    this.eff = 1;
    this.rel = 0;
  }

  /** show the shipwright upgrades on the ship itself: lv = state.upgrades */
  setUpgradeLook(lv = {}) {
    const sl = lv.sails || 0, hl = lv.hull || 0, key = ['sails', 'hull', 'lantern', 'clean_sails', 'clean_hull', 'clean_lantern'].map((k) => lv[k] || 0).join('/');
    if (this.lookKey === key) return; this.lookKey = key;
    this.sailLook.geometry.dispose(); this.sailLook.geometry = buildSailLook(sl);
    this.hullLook.geometry.dispose(); this.hullLook.geometry = buildHullLook(hl);
    this.gearLook.geometry.dispose(); this.gearLook.geometry = buildGearLook(lv);
    this.topsail.visible = sl >= 2;   // the flying jib from the second level (was the third), so the sails show a step sooner
  }

  /** the mainsail is torn (holes, rips, flapping rags) and the ship sails at two thirds speed until it is patched */
  setTorn(on) { this.torn = !!on; this.tornLook.visible = this.torn; for (const m of this.rags) m.visible = this.torn; }

  setCustom(c) {
    this.custom = { ...DEFAULT_CUSTOM, ...c };
    this.hullMesh.geometry = hullGeo(this.custom.hull);
    const sl = byId(SAILS, this.custom.sail);
    mats.sail.color.setRGB(...sl.tint);
    mats.flagP.color.set(byId(FLAGS, this.custom.flag).color);
    if (this.flagShapeNow !== this.custom.flagshape) { this.flagShapeNow = this.custom.flagshape; this.flagBright.geometry = flagGeo(this.custom.flagshape); }
    for (const ch of [...this.figureGroup.children]) { this.figureGroup.remove(ch); ch.geometry.dispose(); }
    const g = buildFigure(this.custom.figure);
    if (g) this.figureGroup.add(new THREE.Mesh(g, mats.gullHull));
  }

  /** G (main.js): the oars out remember the sail she carried; the oars in set it again, furled or not (a gale: half sail at most, which never tears) */
  setOars(on, storm = 0) {
    if (on) { this.trimBefore = this.trim; this.trimWant = null; }
    else { this.wantFilled = false; const b = this.trimBefore == null || this.trimBefore < 0.2 ? 0.75 : this.trimBefore; this.trimWant = storm > 0.45 ? Math.min(b, OARS_IN_GALE) : b; }
    this.rowing = on;
  }

  update(dt, input, wind, t) {
    if (this._px !== undefined && Math.hypot(this.pos.x - this._px, this.pos.z - this._pz) > 20) this.vel = null;   // moved by the game (moor, respawn): no leftover momentum
    this.rudder += (input.steer - this.rudder) * Math.min(1, dt * 4);
    this.oarOut = clamp(this.oarOut + (this.rowing ? 1 : -1) * dt * 0.7, 0, 1);
    if (this.anchored) {
      // the anchor is down (going ashore, digging, a line in the water): the sail comes in and the hull stops within a couple of lengths
      this.trim = Math.max(0, this.trim - dt * 1.6); this.rowIn = 0; this.trimWant = null;
      const k = Math.exp(-dt * 2.6); this.speed *= k; this.yaw = (this.yaw || 0) * k;
      if (this.vel) { this.vel.x *= k; this.vel.z *= k; }
      this.heading += (this.yaw || 0) * dt;
      this.pos.x += Math.sin(this.heading) * this.speed * dt; this.pos.z -= Math.cos(this.heading) * this.speed * dt;
      this._px = this.pos.x; this._pz = this.pos.z;
      return;
    }
    if (this.rowing || this.oarOut > 0) {
      // rowing: sail furled, W pulls forward, S backs water; slow but independent of the wind
      this.trim = Math.max(0, this.trim - dt * 0.8);
      this.rowIn = this.oarOut >= 1 && this.rowing ? input.sail : 0;
      this.eff = 1; this.rel = angleDiff(this.heading, wind.dir);
      const target = this.rowIn > 0 ? ROW_SPEED * this.mods.speed * (this.rowBoost || 1) : this.rowIn < 0 ? -1.1 : 0;   // (owner, 2026-12-11: "increase the oars speed a little"; was 2.6)
      if (this.blockT > 0) this.blockT -= dt;
      this.speed += (target - this.speed) * Math.min(1, (this.rowIn ? (this.blockT > 0 ? 1.4 : 0.45) : 0.25) * dt);   // against a shore the oars push her off hard (main.js sets blockT)
      if (this.rowIn) this.stroke += dt * 3.4 * Math.sign(this.rowIn);
      this.heading += this.rudder * this.mods.turn * 0.55 * dt;
      this.pos.x += Math.sin(this.heading) * this.speed * dt;
      this.pos.z -= Math.cos(this.heading) * this.speed * dt;
      return;
    }
    this.rowIn = 0;
    if (input.sail > 0 && !(this.sailIn > 0) && this.trim < 0.98) this.bulge = 0.4;   // sheeting in: the canvas fills with a brief bulge (G1)
    this.sailIn = input.sail;
    if (this.trimWant != null) {   // the oars just came in: the crew set the sail she had before (owner, 2026-12-14); W or S takes over
      if (input.sail) this.trimWant = null;
      else { if (!this.wantFilled) { this.wantFilled = true; if (this.trim < this.trimWant - 0.02) this.bulge = 0.4; } this.trim = Math.min(this.trimWant, this.trim + 0.6 * (this.trimMul || 1) * dt); if (this.trim >= this.trimWant) this.trimWant = null; }
    }
    this.trim = clamp(this.trim + input.sail * 0.6 * (this.trimMul || 1) * dt, 0, 1);

    // wind
    const a = Math.abs(angleDiff(this.heading, wind.dir));
    // the slow wedge into the wind; early in the voyage it is narrower and less punishing (floorMin, wedge)
    this.eff = 1 - (1 - Math.max(this.mods.floor, this.floorMin || 0)) * smoothstep(this.wedge || 0.6 * Math.PI, this.wedgeEnd || 0.95 * Math.PI, a);   // close-hauled (45° off the wind) still sails well
    this.rel = angleDiff(this.heading, wind.dir);
    // the water pushes back: climbing a wave face costs speed, running down one gives a little (surfing)
    const slopeK = 1 - clamp((this.slope || 0) * 2.2, -0.18, 0.28);
    const target = MAX_SPEED * this.mods.speed * this.buff * (this.towDrag || 1) * (this.gust || 1) * (this.loadMul || 1) * (this.torn ? 0.66 : 1) * this.eff * this.trim * wind.strength * slopeK;   // gust: a caught cat's paw (seaplay.js)
    const rate = target > this.speed ? 0.5 : 0.7;
    this.speed += (target - this.speed) * Math.min(1, rate * dt);
    this.speed *= 1 - Math.abs(this.rudder) * clamp(this.speed / MAX_SPEED, 0, 1) * 0.22 * dt;   // a hard turn drags the hull

    // turning: a rudder only works with water flowing past it (almost nothing at a standstill), and the hull has weight,
    // so the swing builds up and dies away over about a second instead of snapping round
    if (this.blockT > 0) this.blockT -= dt;
    const flow = clamp(Math.max(this.speed / 5, this.blockT > 0 ? 0.6 : 0), 0, 1);   // pressed against a pier or a shore (main.js sets blockT), she can still turn away
    const wantYaw = this.rudder * this.mods.turn * (0.08 + 0.62 * flow) * (1 - 0.25 * clamp((this.speed - 7) / 5, 0, 1));   // very fast: a little stiffer
    this.yaw = (this.yaw || 0) + (wantYaw - (this.yaw || 0)) * Math.min(1, dt * 2.2);
    this.heading += this.yaw * dt;
    // momentum: forward the hull carries on; sideways the keel bites hard, so a turn slides only briefly; the wind on the
    // sails pushes it a touch sideways (leeway)
    const v = this.vel || (this.vel = { x: 0, z: 0 });
    const fx = Math.sin(this.heading), fz = -Math.cos(this.heading);
    const fwd = v.x * fx + v.z * fz, side = v.x * -fz + v.z * fx;
    const fwd2 = fwd + (this.speed - fwd) * Math.min(1, dt * 2.2), side2 = side * Math.exp(-dt * 5.5);
    v.x = fx * fwd2 - fz * side2; v.z = fz * fwd2 + fx * side2;
    const lee = Math.sin(this.rel) * this.trim * wind.strength * 0.35, rx = Math.cos(this.heading), rz = Math.sin(this.heading);
    this.pos.x += (v.x - rx * lee) * dt;
    this.pos.z += (v.z - rz * lee) * dt;
    this._px = this.pos.x; this._pz = this.pos.z;
  }

  // call after collision resolution
  place(dt, t, wave, dark, night = 0) {
    const h = this.heading;
    const fx = Math.sin(h), fz = -Math.cos(h), rx = Math.cos(h), rz = Math.sin(h);
    const p = this.pos;
    // the water under the hull: mean height, slope along and across (see float.js); the hull floats on it with a stiff buoyant spring
    const w = hullWater(p.x, p.z, h, t, wave);
    const sp = clamp(this.speed / MAX_SPEED, 0, 1.3), dtc = Math.min(dt, 0.05);
    this.slope = w.along;   // + = the bow is uphill: the ship slows going up a face and speeds up going down it (ship.js speed)
    const acc = dtc > 0 ? (this.speed - (this.lastSpeed ?? this.speed)) / dtc : 0; this.lastSpeed = this.speed;
    this.accS = (this.accS || 0) + (acc - (this.accS || 0)) * Math.min(1, dtc * 4);
    // on top of the water's shape: the bow rides up with speed and nods when the ship speeds up or slows down; the wind in the sails
    // heels it over; a turn leans it out; at speed it sits a little lower (squat)
    const F = this.float || (this.float = {});
    rideWaves(F, w, dt, {
      lift: 0.52 - 0.1 * sp - (this.loadSink || 0),   // crates on deck: she sits lower (systems/seacraft.js, one more crate)   // rides higher on the water (was 0.12): the hull's lower planks stay clear of it
      pitch: 0.05 * sp + clamp(this.accS * 0.03, -0.06, 0.06),
      roll: -Math.sin(this.rel || 0) * 0.22 * (this.eff ?? 1) * this.trim - this.rudder * 0.18 * sp + (this.hurt >= 3 ? 0.09 : 0),   // on her last hit she lists
      deck: hullKeep(), drawn: true,   // the deck, the hull's colour line and the bowsprit stay above the sea you see, in any storm (float.js keepDeckDry)
    });
    this.root.position.set(p.x, F.y, p.z);
    this.root.rotation.set(F.p, -h, F.r);
    // the bow meets the sea (float.js bowSea): how hard the stem is pressed into a face (the bow wave, wake.js) and when it drives into one
    // (spray, spray.js). Replaces the three flat foam discs that lay on the water when the bow dropped (2026-12-15).
    this.bow = bowSea(this.bow || {}, F, w, sp, dt);

    // sails follow the wind
    let sgn = this.rel >= 0 ? 1 : -1;
    let swing = lerp(1.4, 0.1, Math.abs(this.rel) / Math.PI) * sgn;
    if (this.wrongSails) { sgn = -sgn; swing = -swing + Math.sin(t * 0.6) * 0.9; } // full dread: the sails fight the wind
    this.sailPivot.rotation.y += (swing - this.sailPivot.rotation.y) * Math.min(1, dt * 2.5);
    const flat = 0.14 + 0.86 * this.trim;
    const k = this.mods.sailScale;
    this.sailPivot.scale.set(k, flat * k, k);
    // the sail's belly: full with the wind behind or across, fuller in a gust; pointed too close to the wind it goes slack and
    // flutters (luffs), the canvas shaking
    const luff = clamp((1 - (this.eff ?? 1)) * 1.5, 0, 1) * Math.min(1, this.trim * 3);
    const calm = this.calm || 0;   // a dead calm (weather.js): no wind in the canvas at all (owner, 2026-12-11: becalmed read as a broken ship)
    const fill = (1 - 0.65 * luff) * (1 + 1.4 * ((this.gust || 1) - 1)) * (1 - 0.8 * calm);
    this.sailBase = (this.sailBase ?? sgn) + (sgn * fill - (this.sailBase ?? sgn)) * Math.min(1, dt * 2.5);
    const flutter = luff * (Math.sin(t * 19) * 0.22 + Math.sin(t * 31 + 1.3) * 0.12);
    if (this.bulge > 0) this.bulge = Math.max(0, this.bulge - dt);
    this.sail.scale.x = (this.sailBase + flutter) * (1 + 0.25 * Math.sin(Math.PI * (this.bulge || 0) / 0.4));
    this.luff = luff;
    this.jibBase = (this.jibBase ?? sgn) + (sgn * (1 - 0.6 * (this.luff || 0)) * (1 - 0.8 * calm) - (this.jibBase ?? sgn)) * Math.min(1, dt * 2.5);   // the flutter used to be added every frame: paused, it grew without end
    this.jib.scale.x = this.jibBase + (this.luff || 0) * Math.sin(t * 23) * 0.18;
    this.jib.scale.y = flat;
    this.topsail.scale.set(this.jib.scale.x, flat, 1);
    this.jib.position.y = (1 - flat) * 0;
    if (this.torn) this.rags.forEach((m, i) => { m.rotation.x = Math.sin(t * (11 + i * 3) + i * 2) * 0.5 * (0.3 + this.trim); m.rotation.z = Math.sin(t * 7 + i) * 0.25; });
    if (this.tuneWay != null) this.flag.rotation.y = Math.PI - angleDiff(this.heading, this.tuneWay) + Math.sin(t * 9) * 0.05;   // lost in fog with the tune known: the pennant points the way out, almost still (L9)
    else this.flag.rotation.y = Math.PI - this.rel + Math.sin(t * 9) * 0.18 * (1 - calm) + (this.wrongSails ? Math.PI : 0);
    this.flag.rotation.order = 'YXZ'; this.flag.rotation.x = 1.25 * calm;   // becalmed, the pennant hangs down the mast
    this.flagBright.visible = !dark;
    this.flagDark.visible = dark;

    // oars: swing out from the rail, then stroke (blade dips, pulls back, lifts, swings forward)
    const o = this.oarOut, ease = o * o * (3 - 2 * o);
    for (const arm of this.oarArms) {
      arm.visible = o > 0.01;
      const sd = arm.userData.side, st = this.stroke + arm.userData.ph * 0;
      const mv = this.rowIn, sw = mv ? Math.sin(st) * 0.5 : 0, lift = mv ? Math.max(0, Math.cos(st)) * 0.24 : 0;
      arm.rotation.set(0, 0, 0);
      arm.rotation.order = 'YXZ';
      arm.rotation.y = sd * lerp(0, Math.PI / 2, ease) + sd * sw - (1 - ease) * 0;      // stowed pointing aft, out to the side
      arm.rotation.x = lerp(0, 0.62, ease) - lift;   // blades well down in the water for the pull (tip ~0.6 under the surface), lifted clear on the way back
    }

    // the lamps are lit one after the other: the stern's first, then the bow's; they go out together
    const wantLit = !!this.flame || ((this.stormLight || 0) > 0.3 && !this.lampOut);
    this.litT = wantLit ? this.litT + dt : 0;
    const sternLit = wantLit, bowLit = wantLit && this.litT >= BOW_LAMP_DELAY;
    this.sternCore.visible = sternLit; this.bowCore.visible = bowLit;
    // running dry: the flames shrink and the pool draws in; at the very end they gutter (a short dip now and then, each lamp its own)
    const level = this.lampLevel ?? 1, low = settings.comfort.flash !== false && level < 0.55;
    const gutter = (ph) => (low && Math.sin(t * 7.3 + ph) + Math.sin(t * 12.7 + ph * 2.1) > 1.25 ? 0.45 : 1);
    const stern = level * gutter(0), bow = level * gutter(2.4);
    this.sternCore.scale.setScalar(0.25 + 0.75 * stern); this.bowCore.scale.setScalar(0.25 + 0.75 * bow);
    const inside = wantLit && this.litT >= BOW_LAMP_DELAY + WINDOW_DELAY;
    this.shutters.material.opacity = inside ? 0.8 * (1 - level) : 1;   // the cabin dims with the lamps
    this.shutters.visible = !inside || level < 1;
    this.coldStern.visible = !sternLit; this.coldBow.visible = !bowLit;
    this.damage.forEach((m, i) => { m.visible = this.hurt > i; });
    const smoking = this.hurt >= 3, dx = Math.sin(this.rel || 0), dz = -Math.cos(this.rel || 0);   // the smoke leans downwind
    this.smoke.forEach((m, i) => {
      const k = (t * 0.34 + i / this.smoke.length) % 1;
      m.visible = smoking;
      m.position.set(0.2 + dx * k * k * 2.6 + Math.sin(t * 2 + i) * 0.12, 1.9 + k * 3.4, 1.2 + dz * k * k * 2.6);
      m.scale.setScalar((0.45 + 1.3 * k) * (1 - smoothstep(0.75, 1, k)));
    });
    this.shadowMesh.visible = this.deckLight.visible = !!this.oneShadow && !!this.flame;   // only while the lamp burns (L7)
    if (this.blueLamp) { this.blueLamp.visible = !!this.flame && (this.lampBlue || 0) > 0.15; this.blueLamp.scale.setScalar(0.6 + 0.6 * (this.lampBlue || 0)); }
    { const f = this.flame, m = this.flameMesh; m.visible = !!f;   // the flame: its height and lean come from oil.js flameShape; it only wavers once it leans
      if (this.tollT > 0) this.tollT = Math.max(0, this.tollT - dt);
      if (f) { m.scale.y = f.h * (0.25 + 0.75 * stern) * (1 - 0.6 * Math.sin(Math.PI * Math.min(1, (1.2 - (this.tollT || 0)) / 1.2)) * ((this.tollT || 0) > 0 ? 1 : 0)); m.rotation.z = f.lean * (1 + 0.12 * Math.sin(t * 5)); } }   // a stroke of the stolen bell: the flame ducks and comes back
    // lantern glow
    const L = this.mods.lantern;
    this.glow.position.set(p.x, 0.8, p.z);
    const lk = (this.lampK || 1) * (this.lampBoost || 1);   // lamp strength setting (daynight.js LAMPS)
    night = Math.max(night, 0.7 * (this.stormLight || 0));   // in a storm the lantern is lit and shows like at night
    this.glow.scale.setScalar((5 + 3 * L + 4 * night) * (0.55 + 0.45 * lk) * (0.45 + 0.55 * (this.lampLevel ?? 1)));   // at night the lantern is the light you sail by: a wide warm pool on the water
    mats.glow.opacity = Math.min(0.95, (0.12 + 0.6 * night * (0.7 + 0.15 * L)) * (L === 0 ? 0.75 : 1) * (0.6 + 0.4 * lk));   // the world's lamps keep the level they always had
    mats.shipGlow.opacity = mats.glow.opacity * (this.lampOut ? 0.05 : Math.max(0.05, (sternLit ? 0.6 * stern : 0) + (bowLit ? 0.4 * bow : 0)));   // the pool grows as each lamp catches

    // wake
    this.puffTimer -= dt;
    if (this.puffTimer <= 0 && this.speed > 1.2) {
      this.puffTimer = 0.3;   // a few churned puffs; the V wake (wake.js) carries the rest
      const pf = this.puffs.find((q) => q.life <= 0);
      if (pf) {
        const side = Math.random() < 0.5 ? -1 : 1;
        const bx = p.x - fx * 3.2 + rx * side * 0.9, bz = p.z - fz * 3.2 + rz * side * 0.9;
        pf.m.position.set(bx, waveHeight(bx, bz, t, wave) + 0.18, bz);
        pf.life = pf.max = 1.6; pf.size = 0.5 + Math.random() * 0.5;
        pf.m.visible = true;
      }
    }
    for (const q of this.puffs) {
      if (q.life <= 0) continue;
      q.life -= dt;
      const k = 1 - q.life / q.max;
      q.m.scale.setScalar(q.size * Math.sin(Math.min(1, k * 1.0) * Math.PI) * (1 + k));
      if (q.life <= 0) q.m.visible = false;
    }
  }
}
