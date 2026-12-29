// The two monumental places left of four (owner, 2026-12-10: "build them and they are exceptions to the rules": RULES 24b and 24c do not
// hold for them). Wordless scenery, not clues: no text, no chart mark, no Mara line. Numbers: one unit is about 1.3 m; the Gull is 6.9
// long, 2.8 wide, her masthead 7.9 above the water. Placed in open water on seed 1337.
//   floor      the Slack (owner, 2026-12-10: "a calm water that is unnaturally in the middle of the ocean"): a patch 320 across where
//              the sea lies dead flat and the wind stops. Nothing to see in it and nothing under it; the stillness is the whole of it.
//   colonnade  the Dim, Lantern water: two rows of twelve six-sided columns, 96 rising to 140 tall, closing from 44 apart to 14 and leaning
//              in till the last pair touch; spaced closer towards the end, so it looks longer than it is. Each column twists 30 degrees.
//              Its light is baked from the dead end, not the sun. The wind dies by the fourth pair; the music thins away; a fog wall at the end.
// The Treads and the Lintel were taken out (owner, 2026-12-29); they are in git history before that date.
import * as THREE from 'three';
import { Builder } from '../builder.js';
import { TILE } from '../textures.js';
import { mats, psxMaterial, U } from '../psx.js';
import { WATER } from '../ocean.js';
import { state } from '../core/state.js';
import { rt, G } from '../core/runtime.js';
import { scene } from '../core/engine.js';
import { smoothstep } from '../util.js';
import { deepTick, deepSolids, deepWind, deepHush } from './deepforms.js';   // the two non-Euclidean places
import { DEEP_DEV, stillRing, stillRingNow } from './deepbeats.js';   // the wordless beats (dev calls: __game.deep(...))
import { rowsTick, rowsOpen, stillReset } from './deepuse.js';   // what these places do (owner, 2026-12-24)
import { avertedTick } from './averted.js';   // the rare thing of the open deep

/** where they stand (world units) and their calm boxes (half extents, axis aligned) */
export const MEGA = {
  floor:     { x: 780,   z: -1299, hx: 160, hz: 160, calm: 0 },
  colonnade: { x: -1612, z: 555,   hx: 170, hz: 32,  calm: 0.3 },
};
const STONE = ['#6a6570', '#5e5a66', '#726c76', '#56525e'];
const SHOW_R = 1500;   // built groups are drawn inside this (the camera's far plane is 1600)

let built = null;
const solidsNow = [];
const r01 = (i) => { const v = Math.sin(i * 127.1 + 311.7) * 43758.5453; return v - Math.floor(v); };

// ---- the colonnade: built along LIGHT's own direction so the Builder's baked light falls from the dead end, then turned to run east-west
const LIGHT_TH = Math.atan2(0.35, 0.45);   // builder.js LIGHT, seen from above
function colonnadePairs() {
  const out = []; let s = 0;
  for (let i = 0; i < 12; i++) { const t = i / 11; out.push({ s, gap: 44 + (14 - 44) * t, h: 96 + (140 - 96) * t, lean: (5 * Math.PI / 180) * t }); s += 30 + (24 - 30) * (i / 10); }
  const L = out[11].s; for (const p of out) p.s -= L / 2;   // centred: mouth at -L/2, end at +L/2
  return out;
}
function buildColonnade() {
  const b = new Builder(); b.ambient = 0.45;
  const ux = Math.cos(LIGHT_TH), uz = Math.sin(LIGHT_TH), nx = -uz, nz = ux;   // along the axis (towards the end) and across it
  const P = colonnadePairs();
  P.forEach((p, i) => {
    for (const sd of [-1, 1]) {
      const off = sd * (p.gap / 2 + 6), x = ux * p.s + nx * off, z = uz * p.s + nz * off;
      b.push(x, -3, z, Math.atan2(sd * nz, -sd * nx), 1, 1, 1, 0, -p.lean);   // local +X points to the centre line, the top leans in
      const segs = 8, sh = (p.h + 3) / segs;
      for (let k = 0; k < segs; k++) { b.push(0, k * sh, 0, (k * 3.75 * Math.PI) / 180 + i); b.cyl(0, 0, 0, 6.2 - k * 0.12, 6.2 - (k + 1) * 0.12, sh + 0.05, 6, STONE[(i + k + (sd > 0 ? 1 : 0)) % 4], TILE.stone, k === segs - 1); b.pop(); }
      if (i === 11 && sd === 1) {   // the mooring ring, at the Gull's rail height, on the inner face of the last column
        b.box(-5.6, 3.6, 0, 0.5, 0.5, 0.5, '#2a2a30', TILE.stone);
        for (let a = 0; a < 6; a++) { const t0 = (a / 6) * Math.PI * 2; b.box(-6.1, 3.1 + Math.sin(t0) * 0.45 + 0.45, Math.cos(t0) * 0.45, 0.12, 0.2, 0.2, '#3a3436', TILE.stone); }
      }
      b.pop();
    }
  });
  const mesh = new THREE.Mesh(b.geometry(), mats.props);
  // the fog wall that closes the end: a pale sheet between the last pair
  const fb = new Builder(); fb.ambient = 1; const e = P[11], ex = ux * (e.s + 4), ez = uz * (e.s + 4);
  fb.push(ex, -1, ez, Math.atan2(nz, -nx));   // across the rows (it stood edge-on until 2026-12-24)
   fb.quad([-20, 0, 0], [20, 0, 0], [20, 60, 0], [-20, 60, 0], '#d4dcd8', TILE.white); fb.pop();
  const wall = new THREE.Mesh(fb.geometry(), psxMaterial({ vertexColors: true, transparent: true, opacity: 0.88, depthWrite: false, side: THREE.DoubleSide, key: 'MgW', haze: false }));
  const g = new THREE.Group(); g.add(mesh, wall);
  g.userData.wall = wall; g.userData.extra = buildExtraColumn(); g.add(g.userData.extra);
  g.rotation.y = LIGHT_TH - Math.PI;   // the end to the west, the mouth to the east
  return g;
}
// one more column than there were: between the sixth and seventh pairs, on the south side, shown only on the way back out (every other return)
const XCOL_S = () => { const P = colonnadePairs(); return (P[6].s + P[7].s) / 2; };
function buildExtraColumn() {
  const P = colonnadePairs(), a = P[6], c = P[7], t = 0.5, gap = (a.gap + c.gap) / 2, h = (a.h + c.h) / 2, lean = (a.lean + c.lean) / 2;
  const b = new Builder(); b.ambient = 0.45; const ux = Math.cos(LIGHT_TH), uz = Math.sin(LIGHT_TH), nx = -uz, nz = ux, sd = 1;
  const off = sd * (gap / 2 + 6), x = ux * XCOL_S() + nx * off, z = uz * XCOL_S() + nz * off;
  b.push(x, -3, z, Math.atan2(sd * nz, -sd * nx), 1, 1, 1, 0, -lean);
  const segs = 8, sh = (h + 3) / segs;
  for (let k = 0; k < segs; k++) { b.push(0, k * sh, 0, (k * 3.75 * Math.PI) / 180 + 6.5 * t * 2, 1, 1, 1, 0, 0); b.cyl(0, 0, 0, 6.2 - k * 0.12, 6.2 - (k + 1) * 0.12, sh + 0.05, 6, STONE[(k + 2) % 4], TILE.stone, k === segs - 1); b.pop(); }
  b.pop();
  const m = new THREE.Mesh(b.geometry(), mats.props); m.visible = false; return m;
}
let xcDeep = false, xcOn = false, xcCount = 0;
function extraColumn(px, pz, depth, inside) {
  const m = built.colonnade.userData.extra, [ex, ez] = colonnadeAt(XCOL_S(), colonnadePairs()[6].gap / 2 + 6);
  if (!inside) { xcDeep = false; xcOn = false; }
  else if (depth > 200) xcDeep = true;
  else if (xcDeep && !xcOn && depth < XCOL_S() - colonnadePairs()[0].s - 40 && Math.hypot(px - ex, pz - ez) > 24) {   // it is behind her now
    xcDeep = false; if (r01(++xcCount * 3.3) > 0.5) xcOn = true;
  }
  m.visible = xcOn;
}
DEEP_DEV['colonnade-extra'] = () => { const s = G.ship; if (!s) return; xcOn = true; const C = MEGA.colonnade; s.pos.x = C.x - colonnadePairs()[0].s - 110; s.pos.z = C.z; };   // inside, near the mouth, the column already there
/** world position of a point given along the colonnade's axis (s, + towards the end) and across it (off) */
function colonnadeAt(s, off) { const M = MEGA.colonnade; return [M.x - s, M.z - off]; }

function build() {
  if (!mats.props) return null;
  const add = (id, obj) => { const M = MEGA[id]; obj.position.set(M.x, 0, M.z); obj.visible = false; scene.add(obj); return obj; };
  const B = { floor: add('floor', new THREE.Group()), colonnade: add('colonnade', buildColonnade()) };
  return B;
}

DEEP_DEV['still-ring'] = () => { const s = G.ship, F = MEGA.floor; if (!s) return; if (Math.hypot(s.pos.x - F.x, s.pos.z - F.z) > 100) { s.pos.x = F.x; s.pos.z = F.z - 40; } stillRingNow(s, F); };
// ---- each frame
let near = null;
const inBox = (M, x, z, pad = 0) => Math.abs(x - M.x) < M.hx + pad && Math.abs(z - M.z) < M.hz + pad;
/** main.js, every frame: builds them the first time, shows the near ones, sets the sea's calm box, and runs what they do */
export function megaTick(dt) {
  if (!built) { built = build(); if (!built) return; }
  deepTick(dt); avertedTick(dt);
  const s = G.ship; if (!s) return;
  const px = s.pos.x, pz = s.pos.z;
  // the nearest one sets the sea's uniform (only one is ever close)
  let best = null, bd = Infinity;
  for (const [id, M] of Object.entries(MEGA)) { const d = Math.hypot(px - M.x, pz - M.z); if (d < bd) { bd = d; best = id; } }
  near = best;
  for (const id of ['floor', 'colonnade']) { const M = MEGA[id]; built[id].visible = Math.hypot(px - M.x, pz - M.z) < SHOW_R; }
  const M = MEGA[near];
  WATER.mega = bd < 900 ? { x: M.x, z: M.z, hx: M.hx, hz: M.hz, k: M.calm } : null;
  U.uMega.value.set(M.x, M.z, bd < 900 ? M.hx : 0, bd < 900 ? M.hz : 0);
  U.uMega2.value.set(bd < 900 ? M.calm : 1, 0, 0, 0);
  // the colonnade: the wind dies by the fourth pair, the music thins away towards the end
  { const C = MEGA.colonnade, depth = (C.x - colonnadePairs()[0].s) - px;   // 0 at the mouth (east) .. about 300 at the end
    const inside = inBox(C, px, pz, 8);
    rt.megaWind = inside ? 1 - smoothstep(0, 110, depth) : 1;
    rt.megaHush = 0;
    const F = MEGA.floor, fd = Math.max(Math.abs(px - F.x) - F.hx, Math.abs(pz - F.z) - F.hz);   // the still water: no wind at all inside it
    stillRing(dt, s, F, fd < 0); rt.stillWater = fd < 0; if (fd > 60) stillReset();
    if (fd < 40) rt.megaWind = Math.min(rt.megaWind, smoothstep(-20, 40, fd));
    if (inside) rt.megaHush = Math.max(rt.megaHush || 0, smoothstep(20, 300, depth));
    extraColumn(px, pz, depth, inside);
    { const P = colonnadePairs(), end = P[11].s - P[0].s, [ex, ez] = colonnadeAt(P[11].s + 4, 0); rowsTick(dt, inside, depth, end + 3, built.colonnade.userData.wall, ex, ez); } }
  // what the ship cannot sail through
  solidsNow.length = 0;
  if (bd < 600) {
    if (near === 'colonnade') {
      for (const p of colonnadePairs()) for (const sd of [-1, 1]) { const off = sd * (p.gap / 2 + 6); const [x, z] = colonnadeAt(p.s, off); solidsNow.push({ x, z, r: 6.5 }); }
      if (xcOn) { const [xx, xz] = colonnadeAt(XCOL_S(), colonnadePairs()[6].gap / 2 + 6); solidsNow.push({ x: xx, z: xz, r: 6.5 }); }
      const e = colonnadePairs()[11], [ex, ez] = colonnadeAt(e.s + 3, 0); if (!rowsOpen()) solidsNow.push({ x: ex, z: ez, ax: 0, az: 1, hl: 14, r: 4 });
    }
  }
}
/** main.js: what the ship cannot sail through, near the nearest one */
export function megaSolids(list) { for (const o of solidsNow) list.push(o); deepSolids(list); }
/** main.js: the sea's small life keeps out of the still water too */
export function megaNoLife() { const F = MEGA.floor; return near !== 'floor' ? [] : [{ x: F.x, z: F.z, r: F.hx * 1.3 }]; }
/** main.js: the felt wind (the colonnade stills it) */
export function megaWind(wind) {
  if (rt.megaWind !== undefined && rt.megaWind < 1) wind.strength *= rt.megaWind;
  if (deepWind() < 1) wind.strength *= deepWind();
}
/** main.js -> audio: 0..1, how far the music has been taken away */
export const megaHush = () => Math.max(rt.megaHush || 0, deepHush());
