// Two non-Euclidean places (owner, 2026-12-10: "do the suggested ones", from the design sheet of the same day). Like the four in
// megaliths.js they are wordless scenery, exceptions to RULES 24b and 24c: no text, no chart mark, no Mara line.
//   cistern  the Lid, north (-250, -1975): a squat stone drum 44 across, one sea gate a little wider than the Gull. Through the gate the
//            inside is a round basin 300 across, walls 124 high, forty black arches; the drum is gone. Out through the gate and you are
//            back at the drum's door. Each visit one more arch shows the hour outside. The wind is weak inside, the music thins.
//            It is all in place: inside, the ship sails the real water round the drum's centre (open for 329 on seed 1337).
//   lattice  the Dim, south-west (-925, 1600): dark prisms 90 to 150 tall through one another, drawn inside out (the inner faces show).
//            Sailing at it, it keeps its distance; it comes nearer only while the Gull lies still or it is out of sight. Leave its water
//            and it is back where it began. It touches nothing.
import * as THREE from 'three';
import { Builder } from '../builder.js';
import { TILE } from '../textures.js';
import { mats, psxMaterial } from '../psx.js';
import { state } from '../core/state.js';
import { rt, G } from '../core/runtime.js';
import { scene, camera } from '../core/engine.js';
import { smoothstep, clamp } from '../util.js';
import { DEEP_DEV, deepDevInstall } from './deepbeats.js';
import { towerTick, towerSolids } from './deepuse.js';   // the pontoon inside (owner, 2026-12-24)

export const DEEP = {
  cistern: { x: -250, z: -1975, R: 22, IN: 150, GATE: 11.5 },
  lattice: { x: -925, z: 1600, FAR: 520, NEAR: 70, LEAVE: 1100 },
};
const STONE = ['#6a6570', '#5e5a66', '#726c76', '#56525e'];
const SHOW_R = 1500;
const r01 = (i) => { const v = Math.sin(i * 127.1 + 311.7) * 43758.5453; return v - Math.floor(v); };

// ---- the cistern, outside: ten wall panels round a drum, one left open for the gate (it faces south, +z)
const N_OUT = 10, N_IN = 40, ARCH_W = 0.5;
function cisternOut() {
  const C = DEEP.cistern, b = new Builder(); b.ambient = 0.5; const R = C.R;
  for (let i = 1; i < N_OUT; i++) {
    const a = (i / N_OUT) * Math.PI * 2, w = 2 * R * Math.sin(Math.PI / N_OUT) + 0.6;
    b.push(Math.sin(a) * R, -3, Math.cos(a) * R, a); b.box(0, 0, 0, w, 50, 5, STONE[i % 4], TILE.stone); b.pop();
    b.push(Math.sin(a) * (R + 0.4), -0.6, Math.cos(a) * (R + 0.4), a); b.box(0, 0, 0, w + 0.2, 1.4, 4.6, '#3e4a40', TILE.stone); b.pop();   // the weed line
    if (i % 2) { b.push(Math.sin(a) * (R + 1.5), 47, Math.cos(a) * (R + 1.5), a); b.box(0, 0, 0, w * 0.7, 4, 3, STONE[(i + 1) % 4], TILE.stone); b.pop(); }
  }
  const gw = 2 * R * Math.sin(Math.PI / N_OUT) + 0.6;
  b.push(0, 30, R, 0); b.box(0, 0, 0, gw, 17, 5, STONE[2], TILE.stone); b.pop();   // the stone over the gate
  // the gate is framed in pale worn stone (owner, 2026-12-11: the way in must be seen): jambs, a lintel, a threshold just awash
  b.darkSame = true;
  for (const sd of [-1, 1]) { b.box(sd * 7.6, -2, R + 1.6, 2.4, 33, 3, '#b8b2a4', TILE.stone); b.box(sd * 7.6, 30.5, R + 1.9, 3.2, 2, 3.4, '#c8c2b4', TILE.stone); }
  b.box(0, 30, R + 1.9, 18.4, 3.2, 3.4, '#c4beb0', TILE.stone);
  b.box(0, -1.2, R + 2.5, 13, 1.0, 4, '#a8a294', TILE.stone);
  b.darkSame = false;
  b.box(5.2, 1.0, R + 0.9, 0.12, 0.8, 0.12, '#2a2a30', TILE.stone); b.box(5.2, 1.5, R + 1.2, 0.6, 0.1, 0.6, '#2a2a30', TILE.stone);   // a ring bolt
  const g = new THREE.Group(); g.add(new THREE.Mesh(b.geometry(), mats.props));
  // in the gate, not dark but the pale haze of the basin inside, brighter than the day round it (coloured each frame from the fog)
  const v = new Builder(); v.ambient = 1; v.quad([-6.4, -1, R - 2.4], [6.4, -1, R - 2.4], [6.4, 30, R - 2.4], [-6.4, 30, R - 2.4], '#ffffff', TILE.white);
  const gateMat = psxMaterial({ color: 0xc8d0cc, key: 'DpV', haze: false, fragmentColor: { head: '', body: 'diffuseColor.rgb /= max(uLight, 0.05);' } });
  g.add(new THREE.Mesh(v.geometry(), gateMat)); g.userData.gateMat = gateMat;
  return g;
}
// ---- the inside: forty panels facing in, each with a black arch, the one at the south left open as the gate
function cisternIn() {
  const C = DEEP.cistern, b = new Builder(); b.ambient = 0.35; const R = C.IN;
  for (let i = 0; i < N_IN; i++) {
    const a = (i / N_IN) * Math.PI * 2, w = 2 * R * Math.sin(Math.PI / N_IN) + 1;
    b.push(Math.sin(a) * R, -3, Math.cos(a) * R, a + Math.PI);
    if (i === 0) { b.box(0, 33, 0, w, 94, 8, STONE[0], TILE.stone); b.pop(); continue; }   // over the gate: open below 30
    b.box(0, 0, 0, w, 127, 8, STONE[i % 4], TILE.stone);
    b.box(0, -0.6 + 3, 4.1, w + 0.1, 1.4, 0.3, '#3e4a40', TILE.stone);
    b.box(0, 73, 4.2, w * 0.3, 14, 0.4, '#0a0a10', TILE.white);
    b.pop();
  }
  const g = new THREE.Group(); g.add(new THREE.Mesh(b.geometry(), mats.props));
  // the arches: one mesh, recoloured as the visits grow (dark, or the hour outside)
  const ab = new Builder(); ab.ambient = 1; const order = [];
  for (let i = 1; i < N_IN; i++) order.push(i);
  order.sort((p, q) => r01(p * 7) - r01(q * 7));
  for (const i of order) {
    const a = (i / N_IN) * Math.PI * 2, w = (2 * R * Math.sin(Math.PI / N_IN) + 1) * ARCH_W, cx = Math.sin(a) * (R - 4.4), cz = Math.cos(a) * (R - 4.4), ux = Math.cos(a), uz = -Math.sin(a);
    ab.quad([cx - ux * w / 2, 5, cz - uz * w / 2], [cx + ux * w / 2, 5, cz + uz * w / 2], [cx + ux * w / 2, 35, cz + uz * w / 2], [cx - ux * w / 2, 35, cz - uz * w / 2], '#ffffff', TILE.white);
  }
  const geo = ab.geometry(), arches = new THREE.Mesh(geo, psxMaterial({ vertexColors: true, key: 'DpA', haze: false, side: THREE.DoubleSide, fragmentColor: { head: '', body: 'diffuseColor.rgb /= max(uLight, 0.05);' } }));
  g.add(arches);
  // the walls go on up past the sky the outside allows: an open drum from the rim to its top, stone going to black (taller each visit)
  const tg = new THREE.CylinderGeometry(R - 3.6, R - 3.6, 1, 40, 1, true); tg.translate(0, 0.5, 0);
  const tc = []; for (let i = 0; i < tg.attributes.position.count; i++) { const t = tg.attributes.position.getY(i); tc.push(0.2 * (1 - t) + 0.01, 0.19 * (1 - t) + 0.01, 0.23 * (1 - t) + 0.015); }
  tg.setAttribute('color', new THREE.Float32BufferAttribute(tc, 3));
  const top = new THREE.Mesh(tg, new THREE.MeshBasicMaterial({ vertexColors: true, side: THREE.BackSide, fog: false }));
  top.position.y = 124; top.visible = false; g.add(top);
  g.userData = { arches, top, per: geo.attributes.position.count / order.length };
  return g;
}

// ---- the lattice: separate prisms so each can turn through the others; drawn from the back faces only
const PRISMS = [[0, 0, 0, 22, 150, 6, 0.1, 0.05], [-30, 10, 20, 13, 130, 4, 0.7, 0.9], [30, -10, 30, 11, 100, 3, -1.2, 0.3], [18, 0, 10, 16, 120, 3, -0.35, 0.2],
  [-20, 0, -8, 14, 110, 4, 0.3, -0.25], [6, 30, -16, 12, 140, 5, 1.1, 0.4], [-8, 60, 14, 10, 120, 3, -0.9, 1.2], [26, 20, -20, 9, 90, 4, 0.5, -0.8]];
function lattice() {
  const g = new THREE.Group(), mat = psxMaterial({ vertexColors: true, side: THREE.BackSide, key: 'DpL' });
  PRISMS.forEach(([x, y, z, r, h, s, rx, rz], i) => {
    const b = new Builder(); b.ambient = 0.3; b.grime = 0;
    b.cyl(0, -h / 2, 0, r, r * 0.92, h, s, ['#3a2c4a', '#120e18', '#4a3860', '#1a1422'][i % 4], TILE.stone, true);
    const m = new THREE.Mesh(b.geometry(), mat); m.position.set(x, y - 30 + h / 2, z); m.rotation.set(rx, i * 0.7, rz);
    m.userData.spin = (r01(i * 5) - 0.5) * 0.02; g.add(m);
  });
  return g;
}

// ---- a wake still circling: a spiral of pale foam dashes on the basin's water, from the second visit (the Gull's own, from last time)
function oldWake() {
  const pos = [], idx = []; let n = 0;
  for (let i = 0; i < 46; i++) {
    const t = i / 45, a = 0.3 + t * 5.2, rad = 125 - t * 80, w = 1.1 + t * 0.9, len = 7;
    const cx = Math.sin(a) * rad, cz = Math.cos(a) * rad, tx = Math.cos(a), tz = -Math.sin(a), nx = Math.sin(a), nz = Math.cos(a);
    for (const [u, v] of [[-len, -w], [len, -w], [len, w], [-len, w]]) pos.push(cx + tx * u + nx * v, 0.5, cz + tz * u + nz * v);
    idx.push(n, n + 2, n + 1, n, n + 3, n + 2); n += 4;
  }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx);
  return new THREE.Mesh(g, new THREE.MeshBasicMaterial({ color: 0xdde6e2, transparent: true, opacity: 0.3, depthWrite: false, side: THREE.DoubleSide, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 }));
}
let B = null;
function build() {
  if (!mats.props) return null;
  const C = DEEP.cistern, out = cisternOut(), inn = cisternIn(), lat = lattice();
  out.position.set(C.x, 0, C.z); inn.position.set(C.x, 0, C.z); inn.visible = false; lat.visible = false;
  // a second gate, on the far wall: pale like the first, and gone before you reach it (from the third visit)
  { const gq = new Builder(); gq.ambient = 1; gq.quad([-6.4, -1, 0], [6.4, -1, 0], [6.4, 30, 0], [-6.4, 30, 0], '#ffffff', TILE.white);
    const gm = new THREE.Mesh(gq.geometry(), new THREE.MeshBasicMaterial({ color: 0xc8d0cc, transparent: true, opacity: 0, depthWrite: false, fog: false, side: THREE.DoubleSide }));
    gm.position.set(0, 0, -(C.IN - 4.9)); gm.visible = false; inn.add(gm); inn.userData.gate2 = gm; }
  const wk = oldWake(); inn.add(wk); inn.userData.wake = wk;
  lat.position.set(DEEP.lattice.x, 0, DEEP.lattice.z);
  scene.add(out, inn, lat);
  return { out, inn, lat, lit: -1 };
}

const solidsNow = [];
/** the basin's width factor: 3 per cent wider each visit, to 40 (dev: __game.deep('cistern-wider')) */
const basinK = () => Math.min(1.4, 1 + 0.03 * Math.max(0, (state.story.cisternIn || 1) - 1));
const _d = new THREE.Vector3(), _c1 = new THREE.Color(), _c2 = new THREE.Color();
let lagCol = null, inside = false, bk = 1, latD = DEEP.lattice.FAR, latHome = true;
/** megaliths.js megaTick, every frame */
/** dev: put the Gull at the drum's gate as if it were her nth visit (the next tick takes her in) */
function cisternVisit(n) {
  const C = DEEP.cistern, s = G.ship; if (!s) return;
  inside = false; state.story.cisternIn = Math.max(0, (n || 6) - 1); s.pos.x = C.x; s.pos.z = C.z + C.R - 8;
}
DEEP_DEV['cistern-lag'] = () => { lagCol = new THREE.Color(scene.fog && scene.fog.color.r > 0.4 ? 0x10141c : 0xe8d8b0); cisternVisit(6); };   // the last visit was the other hour
DEEP_DEV['cistern-tall'] = () => cisternVisit(7);
DEEP_DEV['cistern-wake'] = () => cisternVisit(3);
DEEP_DEV['cistern-gate2'] = () => cisternVisit(4);
DEEP_DEV['cistern-wider'] = (n) => cisternVisit(n || 14);
export function deepTick(dt) {
  deepDevInstall();
  if (!B) { B = build(); if (!B) return; }
  const s = G.ship; if (!s) return;
  const C = DEEP.cistern, dx = s.pos.x - C.x, dz = s.pos.z - C.z, r = Math.hypot(dx, dz);
  // ---- the cistern: through the gate one way and the other
  if (!inside && r < C.R - 6 && dz > 0) {   // in at the drum's gate: you are at the basin's gate
    state.story.cisternIn = (state.story.cisternIn || 0) + 1;
    bk = basinK(); B.inn.scale.set(bk, 1, bk);   // each visit the basin is a little wider than the last (never seen to change: set as you come in)
    inside = true; const k = (C.IN * bk - 10) / Math.max(r, 0.01); s.pos.x = C.x + dx * k; s.pos.z = C.z + dz * k;
  } else if (inside && r > C.IN * bk - 4 && dz > 0 && Math.abs(dx) < (C.GATE + 4) * bk) {   // out at the basin's gate: you are at the drum's door
    inside = false; const k = (C.R + 8) / Math.max(r, 0.01); s.pos.x = C.x + dx * k; s.pos.z = C.z + dz * k;
  } else if (inside && r > C.IN * bk + 30) inside = false;   // a teleport or a load put the ship elsewhere
  const near = r < SHOW_R;
  B.out.visible = near && !inside; B.inn.visible = near && inside;
  if (B.out.visible && scene.fog) { const gm = B.out.userData.gateMat; gm.color.copy(scene.fog.color).lerp(_c2.set(0xe8ece6), 0.35); }
  if (inside) {
    const n = Math.min(N_IN - 1, Math.max(0, (state.story.cisternIn || 1) - 1));   // arches showing the hour outside: one more each visit
    const A = B.inn.userData, ga = A.arches.geometry.attributes, cols = [ga.color, ga.colorB];
    _c1.copy(scene.fog ? scene.fog.color : _c1.set(0x8090a0)).multiplyScalar(1.15); _c2.set(0x0a0a10);
    // the hour lags: the arches keep the light of the last time you were here and come round to the outside's over about a minute
    if (!lagCol) lagCol = _c1.clone(); else lagCol.lerp(_c1, Math.min(1, dt * 0.04));
    _c1.copy(lagCol);
    for (let q = 0; q < N_IN - 1; q++) { const c = q < n ? _c1 : _c2; for (const col of cols) for (let v = 0; v < A.per; v++) col.setXYZ(q * A.per + v, c.r, c.g, c.b); }
    for (const col of cols) col.needsUpdate = true;
  }
  if (inside) { const v = (state.story.cisternIn || 1) - 1, T = B.inn.userData.top; T.visible = v > 0; T.scale.y = Math.min(900, 150 * v); }   // each visit the walls go higher
  { const W = B.inn.userData.wake; W.visible = inside && (state.story.cisternIn || 1) > 1; W.rotation.y -= dt * 0.02; }   // never stops, never fades
  { const G2 = B.inn.userData.gate2, on = inside && (state.story.cisternIn || 1) > 2;
    if (on) { const d = Math.hypot(dx, dz + (C.IN - 4.9) * bk), o = smoothstep(55 * bk, 130 * bk, d); G2.visible = o > 0.01; G2.material.opacity = o; G2.material.color.copy(B.out.userData.gateMat.color); } else G2.visible = false; }
  towerTick(dt, inside, C, C.IN * bk, state.story.cisternIn || 1);
  rt.deepWind = inside ? 0.35 : 1;
  rt.deepHush = inside ? (1 - smoothstep(40, C.IN * bk - 10, r)) * 0.6 + 0.4 : 0;
  solidsNow.length = 0;
  if (r < 260 + C.IN * (bk - 1)) {
    if (inside) for (let i = 1; i < N_IN; i++) { const a = (i / N_IN) * Math.PI * 2, rr = (C.IN * bk + 2) * Math.cos(Math.PI / N_IN);
      solidsNow.push({ x: C.x + Math.sin(a) * rr, z: C.z + Math.cos(a) * rr, ax: Math.cos(a), az: -Math.sin(a), hl: (C.IN * bk + 2) * Math.sin(Math.PI / N_IN) + 0.5, r: 3 }); }
    else for (let i = 1; i < N_OUT; i++) { const a = (i / N_OUT) * Math.PI * 2; solidsNow.push({ x: C.x + Math.sin(a) * C.R, z: C.z + Math.cos(a) * C.R, ax: Math.cos(a), az: -Math.sin(a), hl: C.R * Math.sin(Math.PI / N_OUT) + 0.3, r: 3 }); }
  }
  if (inside) towerSolids(solidsNow);
  // ---- the lattice
  const L = DEEP.lattice, g = B.lat, home = Math.hypot(s.pos.x - L.x, s.pos.z - L.z);
  if (home > L.LEAVE) { if (!latHome) { g.position.set(L.x, 0, L.z); latD = L.FAR; latHome = true; } g.visible = home < SHOW_R; return; }
  latHome = false; g.visible = true;
  const ldx = g.position.x - s.pos.x, ldz = g.position.z - s.pos.z, ld = Math.hypot(ldx, ldz);
  camera.getWorldDirection(_d); const seen = (_d.x * ldx + _d.z * ldz) / Math.max(ld, 0.01) > 0.72;   // inside about 45 degrees of the view
  const still = Math.abs(s.speed || 0) < 1.2;
  if (still || !seen) latD = Math.max(L.NEAR, Math.min(latD, ld) - dt * (still ? 7 : 3));   // it comes in only while unwatched or waited for
  if (ld < latD || (still || !seen)) { const k = latD / Math.max(ld, 0.01); g.position.x = s.pos.x + ldx * k; g.position.z = s.pos.z + ldz * k; }   // it keeps its distance
  for (const m of g.children) m.rotation.y += m.userData.spin * dt * 60 * 0.05;
  rt.deepHush = Math.max(rt.deepHush, 1 - smoothstep(L.NEAR, 300, ld));
}
export function deepSolids(list) { for (const o of solidsNow) list.push(o); }
export const deepWind = () => (rt.deepWind === undefined ? 1 : rt.deepWind);
export const deepHush = () => rt.deepHush || 0;
export const inCistern = () => inside;
export const latticeAt = () => (B ? [B.lat.position.x, B.lat.position.z, B.lat.visible] : null);   // headless tests
