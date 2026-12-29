// The four caves and the diving bell's three views, built with the tables' kit (owner, 2026-12-29: "then diving bell view and cave
// scenes"). Only the pictures: the caves are played in ui/encounters.js (caves.js), the dive in systems/gearplay.js. Each builder
// returns { camera, tick(t) }.
import { THREE, M, METAL, GLOW, mesh, box, cyl, lathe, group, textured, halo, flame, lamp, fill, rim, stonework, planks, pipFace, reseed, current } from './scene.js';

const h = (i, s = 1) => { const v = Math.sin(i * 127.1 + s * 311.7) * 43758.5453; return v - Math.floor(v); };

function eye(px, py, pz, lx, ly, lz, fov = 40) {
  const camera = new THREE.PerspectiveCamera(fov, 16 / 9, 0.5, 60);
  camera.position.set(px, py, pz); camera.lookAt(lx, ly, lz); camera.layers.enable(1);
  return camera;
}
/** a lump of rock: every corner pushed in or out, the same corner the same way */
function rock(x, y, z, sx, sy, sz, mat, seed = 1, to) {
  const g = new THREE.IcosahedronGeometry(1, 1), p = g.attributes.position, seen = new Map();
  for (let i = 0; i < p.count; i++) {
    const key = `${p.getX(i).toFixed(2)},${p.getY(i).toFixed(2)},${p.getZ(i).toFixed(2)}`;
    if (!seen.has(key)) seen.set(key, 0.72 + h(seen.size, seed) * 0.5);
    const k = seen.get(key); p.setXYZ(i, p.getX(i) * k, p.getY(i) * k, p.getZ(i) * k);
  }
  g.computeVertexNormals();
  const m = mesh(g, mat, x, y, z, to ? { to } : {}); m.scale.set(sx, sy, sz); m.rotation.y = h(seed, 7) * 6; return m;
}
/** the hollow of a cave: floor, back wall, sides and the teeth of the roof */
function hollow(floor, wall, wall2, depth = -3.4) {
  const f = textured(stonework(floor)), a = M(wall), b = M(wall2);
  box(0, -0.4, 0, 16, 0.4, 12, f);
  for (let i = 0; i < 11; i++) rock(-7 + i * 1.4, 0.6 + h(i, 2) * 1.8, depth - 0.6 - h(i, 3), 1.5, 2.0 + h(i, 4), 1.1, i % 2 ? a : b, i + 3);
  for (const s of [-1, 1]) for (let i = 0; i < 5; i++) rock(s * (5.6 - h(i, 6) * 0.4 + i * 0.12), 0.5 + i * 0.75, depth + 1 + (i % 2) * 1.6, 1.5, 1.2, 1.7, i % 2 ? b : a, i + 20 + s);
  for (let i = 0; i < 9; i++) rock(-6 + i * 1.5, 5.3 - h(i, 8) * 0.5, depth + 0.4, 1.3, 0.9, 1.4, i % 2 ? a : b, i + 40);
  for (let i = 0; i < 16; i++) { const l = 0.3 + h(i, 9) * 0.8; mesh(new THREE.ConeGeometry(0.1 + h(i, 10) * 0.12, l, 5), b, -4.8 + h(i, 11) * 9.6, 4.6 - l / 2, depth + h(i, 12) * 1.6, { r: [Math.PI, 0, 0] }); }
  for (let i = 0; i < 26; i++) rock(-5 + h(i, 13) * 10, 0.02, -2.6 + h(i, 14) * 5, 0.06 + h(i, 15) * 0.16, 0.06, 0.06 + h(i, 16) * 0.12, i % 2 ? a : b, i + 60);
}
/** a lantern that hangs or stands, and the light it gives */
function lantern(x, y, z, col = '#ffc060', strength = 16) {
  const iron = M('#2a2622');
  box(x, y - 0.3, z, 0.4, 0.08, 0.4, iron); cyl(x, y + 0.25, z, 0.26, 0.05, 0.2, 6, iron, { cast: false });
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) box(x + sx * 0.15, y - 0.25, z + sz * 0.15, 0.035, 0.52, 0.035, iron, { cast: false });
  flame(x, y - 0.1, z, col, 1.3);
  return lamp(col, strength, x, y + 0.1, z + 0.45);
}
const flicker = (lights) => (t) => lights.forEach((l, i) => { if (l.userData.base == null) l.userData.base = l.intensity; l.intensity = l.userData.base * (0.9 + 0.1 * Math.sin(t * 7 + i * 2) * Math.sin(t * 3.3 + i)); });
function chest(x, y, z, s = 1) {
  const g = group(x, y, z); g.scale.setScalar(s);
  box(0, 0, 0, 1.0, 0.5, 0.66, textured(planks('#7a4a22', 4)), { to: g });
  const lid = mesh(new THREE.CylinderGeometry(0.34, 0.34, 1.0, 8, 1, false, 0, Math.PI), textured(planks('#8a5428', 5)), 0, 0.5, 0, { to: g, r: [0, 0, Math.PI / 2] }); lid.scale.z = 0.98;
  const brass = METAL('#c9a85c');
  for (const sx of [-0.36, 0.36]) { box(sx, 0, 0, 0.08, 0.52, 0.69, brass, { to: g }); }
  box(0, 0.3, 0.35, 0.18, 0.24, 0.05, brass, { to: g });
  return g;
}

// ---------------------------------------------------------------- the Hermit's Larder
function hermit(x, z) {
  const g = group(x, 0, z), skin = M('#e8b890'), shirt = M('#d8ccb0'), dark = M('#1a1420');
  cyl(0, 0.55, 0, 0.5, 0.34, 0.95, 7, shirt, { to: g });
  for (const s of [-1, 1]) { box(s * 0.5, 0.75, 0.15, 0.17, 0.62, 0.17, shirt, { to: g, r: [-0.5, 0, s * 0.25] }); mesh(new THREE.IcosahedronGeometry(0.11, 0), skin, s * 0.54, 0.72, 0.44, { to: g }); box(s * 0.2, 0, 0.25, 0.24, 0.55, 0.4, M('#4a3a2a'), { to: g }); }
  mesh(new THREE.IcosahedronGeometry(0.3, 1), skin, 0, 1.72, 0, { to: g });
  mesh(new THREE.ConeGeometry(0.3, 0.95, 7), M('#f0ece0'), 0, 1.18, 0.22, { to: g, r: [Math.PI + 0.18, 0, 0] });   // the very long beard
  for (const s of [-1, 1]) box(s * 0.11, 1.76, 0.27, 0.06, 0.06, 0.04, dark, { to: g });
  cyl(0, 1.92, 0, 0.42, 0.4, 0.07, 9, M('#7a3a2a'), { to: g }); cyl(0, 1.98, 0, 0.26, 0.2, 0.26, 8, M('#7a3a2a'), { to: g });
}
function larder(node) {
  reseed(101);
  hollow('#5a4232', '#6a4a34', '#553a2a');
  const washing = node === 'door' || node === 'washing', lights = [];
  if (washing) {
    box(0, 2.6, -0.6, 8.4, 0.035, 0.035, M('#3a2a1a'), { cast: false });
    const cloth = ['#e8dcc0', '#b8c8d8', '#c87a5a', '#d8c088'].map((c) => M(c, { side: THREE.DoubleSide }));
    for (let i = 0; i < 9; i++) { const x = -3.8 + i * 0.95 + (h(i, 2) - 0.5) * 0.2, w = 0.42 + h(i, 3) * 0.28, l = 0.55 + h(i, 4) * 0.75; if (Math.abs(x) < 0.5) continue; box(x, 2.6 - l, -0.6, w, l, 0.04, cloth[i % 4]); box(x, 2.56, -0.58, 0.07, 0.12, 0.07, M('#6a4a24'), { cast: false }); }
    box(0, 0, -3.3, 1.5, 2.6, 0.2, M('#0a0604'));   // the narrow way on
    for (const s of [-1, 1]) rock(s * 1.15, 1.1, -3.0, 0.5, 1.5, 0.5, M('#6a4a34'), 7 + s);
    rock(0, 2.75, -3.0, 1.5, 0.45, 0.5, M('#553a2a'), 9);
    lights.push(lantern(2.1, 1.0, 0.2));
    lathe(-2.3, 0, 0.4, [[0, 0], [0.36, 0], [0.44, 0.5], [0.4, 0.52], [0.32, 0.12], [0, 0.12]], 8, M('#5a5a66', { shininess: 40 }));   // the bucket
  } else {
    const wd = textured(planks('#7a4a22', 4));
    for (const x of [-3.4, 3.4]) box(x, 0, -2.5, 0.2, 3.0, 0.5, wd);
    const jars = ['#a07a3a', '#6a8a5a', '#8a5a3a', '#c8b878', '#5a7a8a'];
    for (const y of [1.3, 2.35]) { box(0, y, -2.5, 7.0, 0.12, 0.6, wd); for (let i = 0; i < 11; i++) { const x = -3.0 + i * 0.6 + (h(i, y) - 0.5) * 0.15, s = 0.75 + h(i, y + 1) * 0.5; if (Math.abs(x) < 0.55 && node !== 'pantry') continue; lathe(x, y + 0.12, -2.45, [[0, 0], [0.19, 0], [0.22, 0.34], [0.12, 0.44], [0.13, 0.5], [0, 0.5]].map(([a, b]) => [a * s, b * s]), 7, M(jars[i % 5], { shininess: 60 })); cyl(x, y + 0.12 + 0.5 * s, -2.45, 0.1 * s, 0.1 * s, 0.07, 6, M('#e8dcc0')); } }
    if (node === 'pantry') { const j = lathe(1.0, 1.42, -2.0, [[0, 0], [0.22, 0], [0.25, 0.4], [0.14, 0.52], [0, 0.52]], 8, M('#ffd23a', { emissive: 0x7a5a00, shininess: 90 })); j.castShadow = false; halo(1.0, 1.7, -1.8, 1.2, '#ffd23a', 0.45); }
    for (const [x, s] of [[-2.6, 1], [2.7, 0.8]]) { lathe(x, 0, -0.6, [[0, 0], [0.42 * s, 0], [0.55 * s, 0.5 * s], [0.42 * s, 1.0 * s], [0, 1.0 * s]], 9, wd); for (const y of [0.2, 0.75]) cyl(x, y * s, -0.6, 0.53 * s, 0.53 * s, 0.06, 9, M('#2a2622'), { cast: false }); }
    if (node !== 'pantry') {
      hermit(0, -0.5);
      lathe(1.35, 0, 0.35, [[0, 0], [0.3, 0.02], [0.34, 0.28], [0.18, 0.42], [0, 0.45]], 8, M('#5a5a66', { shininess: 70 })); box(1.72, 0.22, 0.35, 0.3, 0.06, 0.06, M('#5a5a66'), { r: [0, 0, 0.7] });   // the kettle
    }
    for (let i = 0; i < 7; i++) { const x = 4.0 + (i % 4) * 0.22, y = 2.6 - Math.floor(i / 4) * 0.6; box(x, y, -2.2, 0.05, 0.42, 0.03, METAL('#c8ccd0'), { cast: false }); mesh(new THREE.IcosahedronGeometry(0.08, 0), METAL('#c8ccd0'), x, y, -2.2, { cast: false }); }   // the spoons
    lights.push(lantern(node === 'pantry' ? -1.4 : -1.6, 1.0, 0.6));
    lights.push(lamp('#ffb050', 8, 0.6, 3.6, -0.6, false));
  }
  fill('#6a5060', '#1a0c06', 0.55); rim('#4060a0', 0.5, 4, 3, 2);
  return { camera: eye(0, 2.5, 7.8, 0, 1.25, -0.6), tick: flicker(lights) };
}

// ---------------------------------------------------------------- the Tally Niche
function niche(node) {
  reseed(103);
  hollow('#3a3a44', '#4a4a58', '#3a3a48', -3.0);
  const slab = box(0, 0, -2.75, 8.4, 4.2, 0.3, textured(stonework('#4c4c5a'))); slab.castShadow = false;
  const chalk = M('#e8e4c8', { emissive: 0x4a4838 }), near = node === 'door' ? 1.5 : 4.2;
  for (let col = 0; col < 17; col++) for (let row = 0; row < 7; row++) {   // tally marks in groups of five, thousands of them
    const x = -3.9 + col * 0.47, y = 0.65 + row * 0.37; if (Math.hypot(x, (y - 2.2) * 1.4) > near || (node === 'shelf' && row < 3 && Math.abs(x) < 2)) continue;
    for (let k = 0; k < 4; k++) box(x + k * 0.075, y + (h(col * 9 + row + k, 3) - 0.5) * 0.04, -2.58, 0.022, 0.23, 0.02, chalk, { cast: false });
    box(x + 0.11, y + 0.1, -2.565, 0.36, 0.022, 0.02, chalk, { cast: false, r: [0, 0, 0.28 + (h(col + row, 4) - 0.5) * 0.2] });
  }
  const lights = [lantern(-2.7, 0.6, 0.2, '#f0e8c0', 13)];
  if (node === 'shelf') {
    box(0, 1.15, -1.9, 3.4, 0.18, 1.0, textured(stonework('#6a6a78'))); for (const s of [-1, 1]) box(s * 1.4, 0, -2.1, 0.4, 1.15, 0.6, M('#4a4a58'));
    box(-0.7, 1.33, -1.85, 0.85, 0.45, 0.55, METAL('#8a6a48')); box(-0.7, 1.62, -1.56, 0.87, 0.03, 0.02, M('#2a1a10'), { cast: false }); box(-0.7, 1.5, -1.55, 0.14, 0.18, 0.05, METAL('#c9a85c'));   // the tin box
    cyl(0.75, 1.33, -1.75, 0.34, 0.34, 0.12, 12, METAL('#c9a85c')); cyl(0.75, 1.45, -1.75, 0.27, 0.27, 0.015, 12, M('#e8e4d0'));
    box(0.75, 1.47, -1.75, 0.05, 0.012, 0.44, M('#b01414'), { r: [0, 0.3, 0], cast: false });
    lights.push(lamp('#f0e8c0', 5, 0, 2.6, -0.6, false));
  } else for (let i = 0; i < 2; i++) box(0, 0.36 - i * 0.16, -2.56, 2.6 - i * 0.7, 0.05, 0.02, chalk, { cast: false });   // the writing at the bottom
  fill('#506078', '#08080e', 0.55); rim('#8090b0', 0.5, -4, 3, 3);
  return { camera: eye(0, 2.5, 7.4, 0, 1.45, -1.2), tick: flicker(lights) };
}

// ---------------------------------------------------------------- the Rising Grotto
function grotto(node, tide) {
  reseed(107);
  const door = node === 'door', big = node === 'chest';
  hollow('#1a3a44', '#24525c', '#1a3e4a', -4.2);
  const lights = [], a = M('#24525c'), b = M('#2c606a');
  if (door) {   // the mouth, breathing: a ring of rock round a green glow
    for (let i = 0; i < 14; i++) { const t = (i / 14) * Math.PI * 2; if (Math.sin(t) < -0.55) continue; rock(Math.cos(t) * 2.5, 1.6 + Math.sin(t) * 2.2, 0.4 + h(i, 2) * 0.5, 1.15, 1.0, 0.9, i % 2 ? a : b, i + 80); }
    lights.push(lamp('#58f0e0', 24, 0, 1.6, -1.6));
    mesh(new THREE.CircleGeometry(1.0, 9), GLOW('#3aa89c'), 0, 1.5, -4.0, { cast: false }); halo(0, 1.5, -3.6, 4.5, '#58f0e0', 0.5);
  } else {
    const z = big ? 0 : -1.4;
    for (let i = 0; i < 5; i++) rock(-1.4 + i * 0.7, 0.55, z - 0.5 + h(i, 2) * 0.3, 0.75, 0.55, 0.8, i % 2 ? a : b, i + 90);   // the ledge
    box(0, 0.8, z, 2.8, 0.28, 1.3, textured(stonework('#3a6a70')));
    chest(0, 1.08, z, big ? 1.5 : 1);
    if (big) {
      const gold = METAL('#e8b830');
      for (let i = 0; i < 26; i++) cyl(-1.3 + h(i, 5) * 2.6, 1.09 + (i % 3) * 0.03, z + 0.45 + h(i, 6) * 0.2, 0.11, 0.11, 0.04, 8, gold);
      lathe(1.6, 1.08, z, [[0, 0], [0.24, 0], [0.1, 0.14], [0.22, 0.34], [0.18, 0.55], [0.05, 0.66], [0, 0.7]], 8, METAL('#c9a85c'));   // the brass lamp
      box(-1.6, 1.08, z, 0.6, 0.16, 0.8, M('#3a4a5a'), { r: [0, 0.3, 0] });   // the damp logbook
    }
    lights.push(lamp('#58f0e0', 20, -2.4, 3.2, 0.6), lamp('#ffe0a0', big ? 9 : 5, 1.2, 2.6, z + 1.6, false));
  }
  // the sea coming in
  const level = door ? 0.2 : 0.18 + tide * 1.5, geo = new THREE.PlaneGeometry(14, 10, 28, 20);
  const water = mesh(geo, M('#1e6a72', { shininess: 90, specular: 0xbffff0, transparent: true, opacity: 0.86, side: THREE.DoubleSide }), 0, level, 0.6, { r: [-Math.PI / 2, 0, 0], cast: false });
  water.receiveShadow = true;
  const p = geo.attributes.position, flick = flicker(lights);
  fill('#4a90a8', '#041014', 0.6); rim('#70c0d0', 0.7, -4, 3, 3);
  return { camera: eye(0, 3.1, 7.8, 0, 1.2, -1.0), tick(t) {
    for (let i = 0; i < p.count; i++) p.setZ(i, Math.sin(p.getX(i) * 1.6 + t * 1.6) * 0.05 + Math.sin(p.getY(i) * 2.3 + t * 2.1) * 0.04);
    p.needsUpdate = true; geo.computeVertexNormals(); flick(t);
  } };
}

// ---------------------------------------------------------------- the Colour's spring
function colourspring(node) {
  reseed(109);
  const sea = new THREE.PlaneGeometry(40, 30, 50, 38), p = sea.attributes.position;
  mesh(sea, M('#1a0e30', { shininess: 80, specular: 0x8050c0 }), 0, 0, -4, { r: [-Math.PI / 2, 0, 0], cast: false }).receiveShadow = true;
  const stone = M('#c8c4d8'), stone2 = M('#a8a4bc');
  for (let i = 0; i < 12; i++) { const t = (i / 12) * Math.PI * 2; rock(Math.cos(t) * 2.3, 0.16, Math.sin(t) * 1.7, 0.52, 0.34, 0.45, i % 2 ? stone : stone2, i + 110); }
  const open = node === 'stones' || node === 'seal';
  if (open) { mesh(new THREE.CircleGeometry(0.95, 10), M('#07040e'), 0, 0.07, 0, { r: [-Math.PI / 2, 0, 0], cast: false }); mesh(new THREE.CircleGeometry(0.5, 10), GLOW('#c070ff'), 0, 0.09, 0, { r: [-Math.PI / 2, 0, 0], cast: false }); }
  else mesh(new THREE.CircleGeometry(1.5, 14), GLOW('#4a1c7a'), 0, 0.06, 0, { r: [-Math.PI / 2, 0, 0], cast: false });
  if (node === 'seal') box(0.2, 0, 2.7, 1.6, 1.0, 1.1, textured(stonework('#b8b4cc')), { r: [0, 0.35, 0] });   // the last stone
  halo(0, 0.5, 0, 5.5, '#c060ff', 0.5);
  const hum = lamp('#c060ff', 22, 0, 0.9, 0);
  const motes = [];
  for (let i = 0; i < 36; i++) { const m = mesh(new THREE.IcosahedronGeometry(0.025 + h(i, 2) * 0.025, 0), GLOW('#f0c8ff'), 0, 0, 0, { cast: false }); m.layers.set(1); motes.push(m); }
  for (let i = 0; i < 60; i++) { const s = mesh(new THREE.IcosahedronGeometry(0.03, 0), GLOW('#8878b8'), -16 + h(i, 6) * 32, 3 + h(i, 7) * 7, -18, { cast: false }); s.layers.set(1); }
  fill('#5040a0', '#080414', 0.6); rim('#8080d0', 0.7, -3, 4, -4);
  return { camera: eye(0, 4.4, 7.4, 0, 0.2, -0.8), tick(t) {
    for (let i = 0; i < p.count; i++) p.setZ(i, Math.sin(p.getX(i) * 1.1 + t * 0.7) * 0.05 + Math.sin(p.getY(i) * 1.7 + t) * 0.04);
    p.needsUpdate = true; sea.computeVertexNormals();
    motes.forEach((m, i) => { const k = (t * (0.08 + h(i, 3) * 0.1) + h(i, 4)) % 1, a = h(i, 5) * 6.283 + t * 0.15, d = 0.2 + k * (0.5 + h(i, 8) * 1.8); m.position.set(Math.cos(a) * d, 0.2 + k * 2.6, Math.sin(a) * d * 0.7); m.scale.setScalar(1 - k); });
    hum.intensity = 22 * (0.82 + 0.18 * Math.sin(t * 1.4));
  } };
}

const CAVES = { larder, niche, grotto, colourspring };
/** the builder for a cave's room, or null if that kind is still painted (cavescene.js) */
export const caveRoom = (kind, node, tide) => (CAVES[kind] ? () => CAVES[kind](node, tide) : null);

// ---------------------------------------------------------------- the diving bell: the view out of the port
export const PX = 0.0375;   // one pixel of the old 640-wide view, in the room
const at = (px) => (px - 320) * PX;
const SEAS = {
  street: { deep: '#0a2a30', floor: '#2a5a52', sky: '#3a8a88', hemi: ['#90e0d8', '#0a2428', 1.0], sun: 1.5, far: 34 },
  hold: { deep: '#0e241e', floor: '#3a6048', sky: '#5a9078', hemi: ['#a0e0b8', '#10241a', 1.5], sun: 1.8, far: 30 },
  door: { deep: '#03080d', floor: '#142430', sky: '#24404a', hemi: ['#406078', '#020406', 0.25], sun: 0.15, far: 24 },
};
export function diveRoom(kind) {
  return () => {
    reseed(113);
    const V = SEAS[kind] || SEAS.street;
    const scene = current();
    scene.background = new THREE.Color(V.deep); scene.fog = new THREE.Fog(V.deep, 9, V.far);
    box(0, -0.4, -2, 34, 0.4, 20, textured(stonework(V.floor)));
    fill(V.hemi[0], V.hemi[1], V.hemi[2]); rim(V.sky, V.sun, 2, 9, 3);
    const silt = M(V.floor);
    for (let i = 0; i < 46; i++) rock(-13 + h(i, 2) * 26, 0.0, -5 + h(i, 3) * 8, 0.1 + h(i, 4) * 0.35, 0.08 + h(i, 5) * 0.12, 0.1 + h(i, 6) * 0.3, silt, i + 200);
    const weeds = [];
    for (let i = 0; i < 22; i++) { const x = -13 + h(i, 8) * 26, z = -4 + h(i, 9) * 6; if (Math.abs(z) < 1.2 && Math.abs(x) < 9) continue; const w = group(x, 0, z), l = 0.6 + h(i, 10) * 1.6; box(0, 0, 0, 0.09, l, 0.03, M('#1c5a40', { side: THREE.DoubleSide }), { to: w }); box(0.12, 0, 0.05, 0.07, l * 0.6, 0.03, M('#2a6a44', { side: THREE.DoubleSide }), { to: w }); weeds.push(w); }
    let light = null;
    if (kind === 'street') {
      const wallA = textured(stonework('#3a6a68')), wallB = textured(stonework('#2e5a5c')), roof = M('#1a3a3c'), hole = M('#061414'), lit = GLOW('#e8c060');
      for (let i = 0; i < 9; i++) {   // house fronts down the street, the far ones paler
        const x = at(20 + i * 90 + 32), hh = 2.6 + (i % 3) * 0.45, z = -3.6 - (i % 2) * 0.5;
        box(x, 0, z, 2.4, hh, 1.0, i % 2 ? wallA : wallB); const rf = mesh(new THREE.ConeGeometry(1.85, 0.9, 4), roof, x, hh + 0.45, z, { r: [0, Math.PI / 4, 0] }); rf.scale.z = 0.5;
        box(x, 0, z + 0.52, 0.6, 1.15, 0.05, hole); box(x, 0, z + 0.65, 0.85, 0.1, 0.34, M('#4a7a70'));   // a door, its step
        for (const s of [-1, 1]) box(x + s * 0.72, hh - 1.15, z + 0.52, 0.48, 0.48, 0.04, i === 4 && s > 0 ? lit : hole, { cast: false });
        if (i === 4) halo(x + 0.72, hh - 0.9, z + 0.9, 1.6, '#e8c060', 0.45);
      }
      lathe(at(312), 0, -1.6, [[0, 0], [0.55, 0], [0.55, 0.7], [0.42, 0.72], [0.4, 0.3], [0, 0.3]], 9, textured(stonework('#4a7a70')));   // the well
      const gx = at(430);
      box(gx, 0, -1.2, 1.3, 0.16, 0.8, textured(stonework('#6a9a8a')));   // the doorstep: the clapper, set down neatly, and a lamp glass
      cyl(gx - 0.2, 0.2, -1.2, 0.07, 0.07, 0.62, 7, METAL('#8a7a4a'), { r: [0, 0, Math.PI / 2] }); mesh(new THREE.IcosahedronGeometry(0.15, 0), METAL('#8a7a4a'), gx - 0.55, 0.27, -1.2);
      lathe(gx + 0.35, 0.16, -1.15, [[0, 0], [0.14, 0], [0.18, 0.18], [0.1, 0.36], [0.11, 0.4], [0, 0.4]], 8, M('#d8f0e0', { transparent: true, opacity: 0.6, shininess: 100, emissive: 0x3a3418 }));
    } else if (kind === 'hold') {
      const wd = textured(planks('#4a3418', 4)), dk = M('#241a10');
      for (let i = 0; i < 13; i++) { const x = at(i * 56 + 16); box(x, 0, -3.8, 0.45, 5.4, 0.4, wd); box(x, 0, -3.2, 0.3, 1.1, 1.1, dk, { r: [0.5, 0, 0] }); }   // the ribs of the hull
      box(0, 4.3, -3.6, 28, 0.45, 0.7, wd); box(0, 2.0, -4.1, 28, 3.0, 0.15, textured(planks('#2a2014', 8)));
      const gx = at(305);
      box(gx, 0.95, -1.0, 4.0, 0.14, 0.8, wd); for (const s of [-1, 1]) { box(gx + s * 1.6, 0, -1.0, 0.14, 0.95, 0.6, dk, { r: [0, 0, s * 0.12] }); }
      const faces = [1, 2, 3, 4, 5, 6].map((n) => textured(pipFace(n)));
      for (let i = 0; i < 9; i++) mesh(new THREE.BoxGeometry(0.28, 0.28, 0.28), faces, gx - 1.6 + i * 0.4, 1.23, -1.0, { r: [0, 0, 0] });   // dice in a row
      for (let i = 0; i < 6; i++) lathe(at(40 + i * 110), 0, -2.2 + h(i, 2), [[0, 0], [0.4, 0], [0.52, 0.5], [0.4, 0.95], [0, 0.95]], 8, dk);
    } else {
      const wallA = textured(stonework('#24384a')), hole = M('#02060a');
      for (let i = 0; i < 9; i++) {
        const px = 360 + (i - 4) * 104, x = at(px), blue = px === 360;
        box(x, 0, -2.6, 3.0, 3.4, 0.6, wallA); box(x, 3.4, -2.55, 3.2, 0.28, 0.75, M('#1a2a38'));
        box(x, 0, -2.29, 0.95, 1.95, 0.04, hole);
        if (blue) { const d = group(x - 0.46, 0, -2.25, -0.62); box(0.44, 0, 0, 0.88, 1.9, 0.08, textured(planks('#2a50a0', 4)), { to: d }); mesh(new THREE.IcosahedronGeometry(0.07, 0), METAL('#c9a85c'), 0.72, 0.92, 0.09, { to: d }); }   // the blue door, ajar
      }
      light = new THREE.SpotLight('#ffe0a0', 70, 30, 0.36, 0.6, 1.0); light.castShadow = true; light.shadow.mapSize.set(512, 512);
      scene.add(light, light.target);   // the lamp bell: one cone of light, the rest black
    }
    const bubbles = [];
    for (let i = 0; i < 40; i++) { const m = mesh(new THREE.IcosahedronGeometry(0.02 + h(i, 12) * 0.035, 0), GLOW('#b8f0e8'), 0, 0, 0, { cast: false }); m.layers.set(1); bubbles.push(m); }
    const camera = eye(0, 2.3, 10.4, 0, 1.7, -1.5, 34);
    return { camera, glint: new THREE.Vector3(at({ street: 430, hold: 300, door: 360 }[kind] ?? 430), { street: 0.5, hold: 1.5, door: 1.0 }[kind] ?? 0.5, kind === 'door' ? -2.2 : -1.1),
      tick(t, pan) {
        const x = at(pan + 160);
        camera.position.x = x; camera.position.y = 2.3 + Math.sin(t * 0.9) * 0.05;   // the bell hangs, never quite still
        if (light) { light.position.set(x, 2.6, 8); light.target.position.set(x, 1.0, -2.4); }
        weeds.forEach((w, i) => (w.rotation.z = Math.sin(t * 0.8 + i) * 0.14));
        bubbles.forEach((m, i) => { const k = (t * (0.05 + h(i, 13) * 0.07) + h(i, 14)) % 1; m.position.set(-12 + h(i, 15) * 24 + Math.sin(t * 2 + i) * 0.08, k * 6, -2 + h(i, 16) * 5); });
      } };
  };
}
