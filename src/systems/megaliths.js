// The four monumental places (owner, 2026-12-10: "build them and they are exceptions to the rules": RULES 24b and 24c do not hold for
// them). Wordless scenery, not clues: no text, no chart mark, no Mara line. Designs and numbers: the scale
// audit doc (one unit is about 1.3 m; the Gull is 6.9 long, 2.8 wide, her masthead 7.9 above the water). Placed in open water on seed
// 1337 (searched 2026-12-10: no island within 40 of any of them). Spread round the deep sea the same day (owner: "distribute them
// better"): the Treads moved east from (-325, 1842) and the Lintel from the north (-244, -1985) to the empty east, each still in its
// stratum, each in open water at least 180 from a shore; the north and the south-west (-925, 1600) are kept for two more.
//   floor      the Slack (owner, 2026-12-10: "a calm water that is unnaturally in the middle of the ocean"): a patch 320 across where
//              the sea lies dead flat and the wind stops. Nothing to see in it and nothing under it; the stillness is the whole of it.
//   colonnade  the Dim, Lantern water: two rows of twelve six-sided columns, 96 rising to 140 tall, closing from 44 apart to 14 and leaning
//              in till the last pair touch; spaced closer towards the end, so it looks longer than it is. Each column twists 30 degrees.
//              Its light is baked from the dead end, not the sun. The wind dies by the fourth pair; the music thins away; a fog wall at the end.
//   treads     the Dim, Reef water: nine treads 150 wide, risers 9, going 26, the first awash; a doorway on top, its frame 154 high. The
//              risers keep one pale light day and night; through the door you see the other half of the day; pulled far back (zoom > 60)
//              there are eleven treads of the same height. Rope notches, a ring and an unlit lantern at a person's scale.
//   lintel     the Lid: two uprights 168 out of the water, a lintel to 192, always turned to face the ship. In the slot under it the hour
//              flips by half a day and the music stops; coming out the first time, the wind has turned round (and swings back over two
//              minutes). Its upper half shows as a grey shape far beyond the Lid's fog. Tally scratches at a person's height.
import { placed } from '../layout.js';
import * as THREE from 'three';
import { Builder } from '../builder.js';
import { TILE } from '../textures.js';
import { mats, psxMaterial, getAtlas, U } from '../psx.js';
import { WATER } from '../ocean.js';
import { state } from '../core/state.js';
import { rt, G } from '../core/runtime.js';
import { scene } from '../core/engine.js';
import { tod } from '../daynight.js';
import { smoothstep, clamp, angleDiff } from '../util.js';
import { deepTick, deepSolids, deepWind, deepHush } from './deepforms.js';   // the two non-Euclidean places
import { DEEP_DEV, stillRing, stillRingNow } from './deepbeats.js';   // the wordless beats (dev calls: __game.deep(...))
import { lintelPass, rowsTick, rowsOpen, stillReset } from './deepuse.js';   // what these places do (owner, 2026-12-24)
import { avertedTick } from './averted.js';   // the rare thing of the open deep

/** where they stand (world units) and their calm boxes (half extents, axis aligned) */
export const MEGA = {
  floor:     { x: 780,   z: -1299, hx: 160, hz: 160, calm: 0 },
  colonnade: { x: -1612, z: 555,   hx: 170, hz: 32,  calm: 0.3 },
  treads:    { x: 375,   z: 1875,  hx: 80,  hz: 125, calm: 1 },
  lintel:    { x: 2100,  z: 25,    hx: 40,  hz: 40,  calm: 0.1 },
};
Object.values(MEGA).forEach(placed);   // carried with the islands (layout.js)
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
let treadsDown = false;
DEEP_DEV['treads-below'] = () => { treadsDown = true; const s = G.ship, T = MEGA.treads; if (s) { s.pos.x = T.x; s.pos.z = T.z - 200; } };   // (needs night: __game time to 0.0 / 0.9)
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

// ---- the treads
const TREAD = { n: 9, w: 150, go: 26, first: -1.2, rise: 9 };
function buildTreads(n) {
  const b = new Builder(); const L = TREAD.go * 9, z0 = -L / 2, rise = (70.2 - TREAD.first) / (n - 1), go = L / n;
  for (let i = 0; i < n; i++) {
    const top = TREAD.first + i * rise, zf = z0 + i * go;
    for (let j = 0; j < 5; j++) b.box(-TREAD.w / 2 + 15 + j * 30, -6, zf + (L - i * go) / 2 - 0.0, 29.8, top + 6, L - i * go, STONE[(i * 5 + j) % 4], TILE.stone, TILE.stone, '#8a8490');
  }
  return { b, z0, L };
}
function buildTreadsGroup() {
  const g = new THREE.Group();
  // one pale light, noon and midnight; by night the fog does not take it either, so in the dark it is the only shape in sight
  const litOpts = (fog) => ({ map: getAtlas(), vertexColors: true, dark: true, alphaTest: 0.5, fog, haze: fog, key: fog ? 'MgT' : 'MgTn', fragmentColor: { head: '', body: 'diffuseColor.rgb /= max(uLight, 0.05); diffuseColor.rgb *= 0.78;' } });
  const lit = psxMaterial(litOpts(true)), litNight = psxMaterial(litOpts(false));
  const nine = buildTreads(9), eleven = buildTreads(11), { z0, L } = nine;
  const top = 70.2, zb = z0 + L - 20;   // the doorway stands near the back of the top tread
  for (const B of [nine.b, eleven.b]) {
    B.box(-20, top, zb, 14, 72, 18, STONE[1], TILE.stone); B.box(20, top, zb, 14, 72, 18, STONE[2], TILE.stone);   // the jambs
    B.box(0, top + 72, zb, 54, 12, 18, STONE[0], TILE.stone);                                                   // the lintel: frame top at 154
  }
  const m9 = new THREE.Mesh(nine.b.geometry(), lit), m11 = new THREE.Mesh(eleven.b.geometry(), lit); m11.visible = false;
  // a person's scale: rope notches up the first riser, an iron ring, an unlit lantern on the second tread; the fallen jamb block
  const s = new Builder(); s.ambient = 0.4;
  const zr = z0 + TREAD.go - 0.05;   // the second riser: the first tread is awash, this is the first face out of the water
  for (let k = 0; k < 20; k++) s.box(3 + (k % 2) * 0.5, 0.2 + k * 0.38, zr, 0.3, 0.16, 0.12, '#24222a', TILE.stone);
  s.box(-2, 0.9, zr - 0.1, 0.5, 0.12, 0.3, '#2a2a30', TILE.stone); s.box(-2, 0.5, zr - 0.3, 0.12, 0.5, 0.12, '#2a2a30', TILE.stone);
  { const y = TREAD.first + 9, z = z0 + 26 + 1.2; s.box(6, y, z, 0.42, 0.06, 0.42, '#2a2a30', TILE.stone); s.box(6, y + 0.06, z, 0.3, 0.42, 0.3, '#3a3a40', TILE.stone); s.box(6, y + 0.48, z, 0.4, 0.05, 0.4, '#2a2a30', TILE.stone); s.cyl(6, y + 0.53, z, 0.24, 0.03, 0.2, 4, '#2a2a30', TILE.stone, true); }
  s.push(TREAD.w / 2 + 24 + 15, -4, 30, 0.5, 1, 1, 1, 0.3, 0.2); s.box(0, 0, 0, 30, 30, 40, STONE[3], TILE.stone); s.pop();   // the fallen block
  const props = new THREE.Mesh(s.geometry(), mats.props);
  // the door's other hour: a sheet in the opening, coloured each frame
  const doorMat = psxMaterial({ color: 0xe07a4a, key: 'MgD', haze: false, side: THREE.DoubleSide, fragmentColor: { head: '', body: 'diffuseColor.rgb /= max(uLight, 0.05);' } });
  const db = new Builder(); db.ambient = 1; db.quad([-13, top, zb], [13, top, zb], [13, top + 72, zb], [-13, top + 72, zb], '#ffffff', TILE.white);
  const door = new THREE.Mesh(db.geometry(), doorMat);
  // more treads going down into the sea than the sea is deep: pale strips under the surface, seaward of the first tread (shown some nights)
  const sb = new Builder(); sb.ambient = 1; const down = [];
  for (let k = 1; k <= 5; k++) { const y = TREAD.first - 0.6 - k * 2.6, z = z0 - k * 26; sb.quad([-75, y, z], [75, y, z], [75, y, z + 26], [-75, y, z + 26], '#ffffff', TILE.white); }
  const below = new THREE.Mesh(sb.geometry(), new THREE.MeshBasicMaterial({ color: 0xcfe0e8, transparent: true, opacity: 0, depthWrite: false, fog: false, side: THREE.DoubleSide })); below.visible = false;
  g.add(m9, m11, props, door, below); g.userData = { below, m9, m11, doorMat, z0, L, lit, litNight };
  return g;
}

// ---- the lintel: three stones (the uprights in unmortared courses), and a far copy of its upper half that the fog never takes
function buildLintel(far) {
  const b = new Builder(); b.ambient = 0.35;
  for (const sd of [-1, 1]) for (let k = 0; k < 7; k++) {
    const y = -3 + k * 24.43; if (far && y + 24.43 < 80) continue;
    b.box(sd * 48 + (r01(k + sd * 7) - 0.5) * 0.8, y, (r01(k * 3 + sd) - 0.5) * 0.8, 32, 24.4, 32, STONE[(k + (sd > 0 ? 2 : 0)) % 4], TILE.stone);
  }
  b.box(0, 168, 0, 160, 24, 36, STONE[0], TILE.stone);
  if (!far) {   // tally scratches, 7 groups of 5, the last unfinished, at a person's height on the inner face of one upright
    for (let gI = 0; gI < 7; gI++) { const n = gI === 6 ? 3 : 4, x0 = 32 - 0.05, z = -12 + gI * 3.2;
      for (let k = 0; k < n; k++) b.box(x0, 0.7, z + k * 0.45, 0.06, 0.8, 0.07, '#c8c4bc', TILE.white);
      if (gI < 6) { b.push(x0, 1.1, z + 0.7, 0, 1, 1, 1, 0.9, 0); b.box(0, -0.6, 0, 0.06, 1.2, 0.07, '#c8c4bc', TILE.white); b.pop(); } }
  }
  if (far) return new THREE.Mesh(b.geometry(), psxMaterial({ color: 0x5a5866, fog: false, key: 'MgF', haze: false }));
  return new THREE.Mesh(b.geometry(), mats.props);
}

// the sky through the lintel is another hour: on about one approach in three a sheet of the other half of the day fills the gap, from
// 420 out to 90 (it thins away before you can pass through)
let sheetOn = false, sheetN = 0, sheetFar = true;
function lintelSheet() {
  const q = new Builder(); q.ambient = 1; q.quad([-31.5, 24, 0], [31.5, 24, 0], [31.5, 168, 0], [-31.5, 168, 0], '#ffffff', TILE.white);
  const m = new THREE.Mesh(q.geometry(), new THREE.MeshBasicMaterial({ color: 0xe8dcc0, transparent: true, opacity: 0, depthWrite: false, fog: false, side: THREE.DoubleSide })); m.visible = false; return m;
}
function lintelBeat(g, dist) {
  const m = g.userData.sheet;
  if (dist > 520) sheetFar = true;
  if (dist < 420 && sheetFar) { sheetFar = false; sheetOn = r01(++sheetN * 4.7 + (state.dayN || 0)) > 0.66; }
  const o = sheetOn ? smoothstep(420, 360, dist) * smoothstep(70, 130, dist) : 0;
  m.visible = o > 0.01; m.material.opacity = o;
  m.material.color.set((tod.night || 0) > 0.5 ? 0xe8dcc0 : 0x0a1024);   // the other half of the day
}
DEEP_DEV['lintel-sky'] = () => { const s = G.ship, L = MEGA.lintel; if (!s) return; sheetFar = false; sheetOn = true; s.pos.x = L.x; s.pos.z = L.z + 260; };
function build() {
  if (!mats.props) return null;
  const add = (id, obj) => { const M = MEGA[id]; obj.position.set(M.x, 0, M.z); obj.visible = false; scene.add(obj); return obj; };
  const B = { floor: add('floor', new THREE.Group()), colonnade: add('colonnade', buildColonnade()), treads: add('treads', buildTreadsGroup()),
    lintel: add('lintel', buildLintel(false)), lintelFar: add('lintel', buildLintel(true)) };
  B.lintel.userData.sheet = lintelSheet(); B.lintel.add(B.lintel.userData.sheet);
  B.lintelFar.scale.setScalar(1.012);   // drawn just over the near one, never fighting it
  return B;
}

DEEP_DEV['still-ring'] = () => { const s = G.ship, F = MEGA.floor; if (!s) return; if (Math.hypot(s.pos.x - F.x, s.pos.z - F.z) > 100) { s.pos.x = F.x; s.pos.z = F.z - 40; } stillRingNow(s, F); };
// ---- each frame
let near = null, wasSlot = false;
const _c = new THREE.Color();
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
  for (const id of ['floor', 'colonnade', 'treads', 'lintel']) { const M = MEGA[id]; built[id].visible = Math.hypot(px - M.x, pz - M.z) < SHOW_R; }
  const M = MEGA[near];
  WATER.mega = bd < 900 ? { x: M.x, z: M.z, hx: M.hx, hz: M.hz, k: M.calm } : null;
  U.uMega.value.set(M.x, M.z, bd < 900 ? M.hx : 0, bd < 900 ? M.hz : 0);
  U.uMega2.value.set(bd < 900 ? M.calm : 1, 0, 0, 0);
  // the treads: eleven when seen from far back, the door shows the other half of the day
  { const T = built.treads.userData, far = (rt.zoom || 0) > 60; T.m9.visible = !far; T.m11.visible = far;
    const night = (tod.night || 0) > 0.5; T.doorMat.color.set(night ? 0x8ac0f0 : 0xd8784a);
    { const on = night && (treadsDown || r01(Math.floor(state.dayN || 0) * 5.3) > 0.55), o = T.below.material.opacity += ((on ? 0.5 : 0) - T.below.material.opacity) * Math.min(1, dt * 0.5); T.below.visible = o > 0.01; }   // about two nights in five
    const want = night ? T.litNight : T.lit; if (T.m9.material !== want) { T.m9.material = want; T.m11.material = want; } }
  // the lintel turns to face the ship (it is the same from either side, so it never turns more than a quarter round)
  { const L = MEGA.lintel, g = built.lintel, f = built.lintelFar, want = Math.atan2(px - L.x, pz - L.z);
    if (!g.userData.aimed) { g.userData.aimed = true; g.rotation.y = want; }   // it has always been facing you
    let d = angleDiff(g.rotation.y, want); if (d > Math.PI / 2) d -= Math.PI; if (d < -Math.PI / 2) d += Math.PI;   // (util: b - a)
    g.rotation.y += clamp(d, -0.2 * dt, 0.2 * dt); f.rotation.y = g.rotation.y;
    const dist = Math.hypot(px - L.x, pz - L.z); lintelBeat(g, dist); f.visible = dist > 160 && dist < 900;
    if (scene.fog) f.material.color.copy(_c.copy(scene.fog.color).multiplyScalar(0.62));
    // in the slot under the lintel: the hour flips, the music stops; out again the first time, the wind has turned round
    const c = Math.cos(g.rotation.y), sn = Math.sin(g.rotation.y), dx = px - L.x, dz = pz - L.z, lx = dx * c - dz * sn, lz = dx * sn + dz * c;
    const slot = Math.abs(lx) < 32 && Math.abs(lz) < 18;
    rt.megaHour = (rt.megaHour || 0) + ((slot ? 0.5 : 0) - (rt.megaHour || 0)) * Math.min(1, dt * (slot ? 2 : 0.6));
    lintelPass(slot, wasSlot, lz);   // through to the far side: half a day has gone
    if (wasSlot && !slot && !state.story.megaTurn) { state.story.megaTurn = true; rt.megaTurn = 1; }
    wasSlot = slot;
    if (rt.megaTurn > 0) rt.megaTurn = Math.max(0, rt.megaTurn - dt / 120);
    rt.megaHush = slot ? 1 : 0; }
  // the colonnade: the wind dies by the fourth pair, the music thins away towards the end
  { const C = MEGA.colonnade, depth = (C.x - colonnadePairs()[0].s) - px;   // 0 at the mouth (east) .. about 300 at the end
    const inside = inBox(C, px, pz, 8);
    rt.megaWind = inside ? 1 - smoothstep(0, 110, depth) : 1;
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
    } else if (near === 'treads') {
      const T = MEGA.treads, h = TREAD.w / 2, L = TREAD.go * 9;
      solidsNow.push({ x: T.x, z: T.z - L / 2, ax: 1, az: 0, hl: h, r: 2 });   // the first tread's edge: the Gull grounds there
      for (const sd of [-1, 1]) solidsNow.push({ x: T.x + sd * h, z: T.z, ax: 0, az: 1, hl: L / 2, r: 2 });
      solidsNow.push({ x: T.x, z: T.z + L / 2, ax: 1, az: 0, hl: h, r: 2 });
      solidsNow.push({ x: T.x + h + 24 + 15, z: T.z + 30, r: 22 });
    } else if (near === 'lintel') {
      const L = MEGA.lintel, ry = built.lintel.rotation.y, c = Math.cos(ry), sn = Math.sin(ry);
      for (const sd of [-1, 1]) solidsNow.push({ x: L.x + sd * 48 * c, z: L.z - sd * 48 * sn, r: 23 });
    }
  }
}
/** main.js: what the ship cannot sail through, near the nearest one */
export function megaSolids(list) { for (const o of solidsNow) list.push(o); deepSolids(list); }
/** main.js: the sea's small life keeps out of the still water too */
export function megaNoLife() { const F = MEGA.floor; return near !== 'floor' ? [] : [{ x: F.x, z: F.z, r: F.hx * 1.3 }]; }
/** main.js: the felt wind (the colonnade stills it) and the turned wind after the lintel (eased back over two minutes) */
export function megaWind(wind) {
  if (rt.megaTurn > 0) wind.raw += Math.PI * smoothstep(0, 0.3, rt.megaTurn);
  if (rt.megaWind !== undefined && rt.megaWind < 1) wind.strength *= rt.megaWind;
  if (deepWind() < 1) wind.strength *= deepWind();
}
/** main.js: the hour the sky is drawn at (the lintel's slot shows the other half of the day) */
export const megaHour = (t) => (t + (rt.megaHour || 0)) % 1;
/** main.js -> audio: 0..1, how far the music has been taken away */
export const megaHush = () => Math.max(rt.megaHush || 0, deepHush());
