// The dig, seen as the tavern tables are (owner, 2026-12-29): the same kit, eye and ink (scene.js). A strip of beach from above, the
// island at the top, the sea at the bottom. It only draws; the rules are digging.js, which this reads every frame.
import * as S from './scene.js';
import { drawFind } from '../chestart.js';
import { lit, THREE, tex, M, METAL, GLOW, mesh, box, cyl, lathe, group, textured, halo, into } from './scene.js';

const CS = 0.9;   // a square of the beach, in the room's units
const DAMP = ['#3a2412', '#3a2412', '#5e3c1e', '#86602e', '#b08c4c', '#efdcaa'];
const DIRS = [[1, 0], [1, 1], [0, 1], [-1, 1], [-1, 0], [-1, -1], [0, -1], [1, -1]];
const SAND = { sand: '#d8ba72', shingle: '#aaa294', dune: '#e6d08e', mud: '#7c6242' };
const ease = (x) => 1 - Math.pow(1 - Math.max(0, Math.min(1, x)), 3), clamp01 = (x) => Math.max(0, Math.min(1, x));
let seed = 1;
const rnd = (a = 0, b = 1) => a + (b - a) * (((seed = (seed * 16807) % 2147483647) - 1) / 2147483646);
const shade = (hex, k) => '#' + new THREE.Color(hex).multiplyScalar(k).getHexString();
/** flat things that lie on the sand (shadows, foam, marks): drawn, but never inked round */
const unlined = (m) => { m.layers.set(1); m.castShadow = false; return m; };
const see = (color, opacity) => new THREE.MeshBasicMaterial({ color, transparent: true, opacity, depthWrite: false, side: THREE.DoubleSide });

/** one ground texture, laid flat over the world, so the squares join without a seam */
function planar(geo, at, k = 0.25) {
  const p = geo.attributes.position, uv = geo.attributes.uv;
  for (let i = 0; i < p.count; i++) uv.setXY(i, (p.getX(i) + at.x) * k, -(p.getZ(i) + at.z) * k);
  return geo;
}
function slab(to, mat, x, z, w, d, top, depth = 0.6) {
  const at = new THREE.Vector3(x, top - depth / 2, z), m = mesh(new THREE.BoxGeometry(w, depth, d), mat, at.x, at.y, at.z, { to, cast: false });
  planar(m.geometry, at);
  return m;
}
function sandTex(base, kind) {
  const t = tex(192, 192, (px, w, h) => {
    px(0, 0, w, h, base);
    for (let i = 0; i < 2600; i++) px(rnd(0, w), rnd(0, h), rnd() < 0.15 ? 2 : 1, 1, shade(base, rnd() < 0.5 ? 0.84 : 1.14));
    for (let i = 0; i < 40; i++) { const x = rnd(0, w), y = rnd(0, h); px(x, y, rnd(6, 16), 1, shade(base, 0.9)); px(x + 2, y + 1, rnd(4, 10), 1, shade(base, 1.1)); }   // ripples
    for (let i = 0; i < (kind === 'shingle' ? 260 : 16); i++) { const x = rnd(0, w), y = rnd(0, h); px(x, y, 3, 2, ['#8a8478', '#6e6a62', '#c8c0b0'][i % 3]); px(x, y - 1, 2, 1, '#e8e0d0'); }
    for (let i = 0; i < 9; i++) { const x = rnd(0, w), y = rnd(0, h); px(x, y, 3, 2, i % 2 ? '#f4ecdc' : '#e8b8a0'); px(x + 1, y + 2, 1, 1, shade(base, 0.7)); }   // shells
  });
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  return t;
}

// ---------------------------------------------------------------- things
const rock = (to, x, y, z, r, col = '#8a8a92') => { const m = mesh(new THREE.DodecahedronGeometry(r, 0), M(col), x, y, z, { to, r: [rnd(0, 3), rnd(0, 3), 0] }); m.scale.y = 0.65; return m; };
function tuft(to, x, z, s = 1) {
  const g = group(x, 0, z, rnd(0, 6), to);
  for (let i = 0; i < 5; i++) mesh(new THREE.ConeGeometry(0.035 * s, rnd(0.25, 0.55) * s, 3), M(i % 2 ? '#4a8a38' : '#6aa456'), rnd(-0.14, 0.14) * s, 0.16 * s, rnd(-0.1, 0.1) * s, { to: g, r: [rnd(-0.4, 0.4), 0, rnd(-0.5, 0.5)] });
}
function shovel(to, x, y, z, broken) {
  const g = group(x, y, z, rnd(-0.5, 0.5), to), wood = M('#a0662e'), iron = METAL('#9aa0a0');
  if (broken) {
    box(0, 0.02, 0, 0.09, 0.07, 0.6, wood, { to: g }); box(0.16, 0.02, 0.62, 0.09, 0.07, 0.32, wood, { to: g, r: [0, 0.7, 0] }); box(-0.02, 0.01, -0.44, 0.36, 0.05, 0.34, iron, { to: g, r: [0, 0.2, 0] });
  } else {
    g.rotation.z = 0.14; box(0, 0.12, 0, 0.34, 0.34, 0.06, iron, { to: g }); box(0, 0.42, 0, 0.08, 0.82, 0.08, wood, { to: g }); box(0, 1.22, 0, 0.3, 0.07, 0.09, wood, { to: g });
  }
  return g;
}
function arch(to, x, z) {
  seed = 31;
  const stone = tex(48, 96, (px, w, h) => {
    px(0, 0, w, h, '#6e6a60');
    for (let y = 0; y < h; y += 12) for (let i = -rnd(0, 12); i < w;) { const bw = rnd(14, 26); px(i + 1, y + 1, bw - 2, 10, shade('#a8a292', rnd(0.82, 1.12))); px(i + 2, y + 1, bw - 4, 1, '#c8c2b0'); i += bw; }
    for (let i = 0; i < 70; i++) px(rnd(0, w), rnd(h * 0.6, h), 2, 1, '#5a7a4a');
  });
  const m = textured(stone), g = group(x, 0, z, 0, to);
  for (const s of [-1, 1]) {
    box(s * 0.56, 0, 0, 0.44, 0.14, 0.44, m, { to: g, cast: false });
    let y = 0.14;
    for (let i = 0; i < 4; i++) { box(s * 0.56 + rnd(-0.02, 0.02), y, rnd(-0.02, 0.02), 0.34 - i * 0.012, 0.3, 0.34, m, { to: g, cast: false, r: [0, rnd(-0.08, 0.08), 0] }); y += 0.305; }
  }
  box(0, 1.36, 0, 1.66, 0.26, 0.42, m, { to: g, cast: false }); box(0.05, 1.62, 0, 1.2, 0.12, 0.34, m, { to: g, cast: false, r: [0, 0.03, 0.012] });
  box(0, 1.43, 0.215, 0.5, 0.09, 0.02, M('#4a463e'), { to: g, cast: false });
}
/** a gull: body, head, beak and two wings that flap */
function gull(to) {
  const g = group(0, 0, 0, 0, to), white = M('#f8f8f4', { emissive: 0x333330 });
  mesh(new THREE.IcosahedronGeometry(0.11, 0), white, 0, 0, 0, { to: g }).scale.set(1.7, 0.8, 0.9);
  mesh(new THREE.IcosahedronGeometry(0.07, 0), white, 0.18, 0.05, 0, { to: g });
  mesh(new THREE.ConeGeometry(0.028, 0.11, 4), M('#e8a030'), 0.28, 0.04, 0, { to: g, r: [0, 0, -Math.PI / 2] });
  const wings = [-1, 1].map((s) => {
    const w = group(0, 0.02, s * 0.06, 0, g);
    mesh(new THREE.BoxGeometry(0.17, 0.02, 0.34), white, 0, 0, s * 0.17, { to: w });
    mesh(new THREE.BoxGeometry(0.11, 0.022, 0.13), M('#3a3a40'), -0.02, 0, s * 0.39, { to: w });
    return w;
  });
  g.scale.setScalar(0.6);
  return { g, wings };
}
function chest(to, look) {
  const WOOD = ['#8a5428', '#7a4a24', '#4a7a7a', '#3a2418', '#565c66', '#b08a58', '#4a6a9a'][look % 7], BAND = look % 7 === 0 ? '#c9a85c' : '#4a4e56';
  const g = group(0, 0, 0, 0, to), wood = M(WOOD), band = METAL(BAND);
  box(0, 0, 0, 0.92, 0.46, 0.6, wood, { to: g });
  for (const x of [-0.36, 0.36]) box(x, -0.005, 0, 0.09, 0.47, 0.63, band, { to: g });
  box(0, 0.4, 0, 0.95, 0.07, 0.63, band, { to: g }); box(0, 0.24, 0.31, 0.15, 0.17, 0.03, METAL('#e8b830'), { to: g });
  const gold = group(0, 0.42, 0, 0, g);
  for (let i = 0; i < 26; i++) cyl(rnd(-0.34, 0.34), rnd(-0.02, 0.07), rnd(-0.2, 0.2), 0.07, 0.07, 0.025, 7, METAL('#e8b830'), { to: gold, r: [rnd(-0.5, 0.5), 0, rnd(-0.5, 0.5)] });
  const lid = group(0, 0.47, -0.3, 0, g);   // hinged at the back; seen from both sides once it is up
  const inside = M(shade(WOOD, 0.55), { side: THREE.DoubleSide }), outer = M(WOOD, { side: THREE.DoubleSide });
  box(0, -0.03, 0.3, 0.92, 0.03, 0.6, inside, { to: lid });
  mesh(new THREE.CylinderGeometry(0.3, 0.3, 0.92, 9, 1, false, 0, Math.PI), outer, 0, 0, 0.3, { to: lid, r: [0, 0, Math.PI / 2] }).scale.x = 0.7;
  for (const x of [-0.36, 0.36]) mesh(new THREE.CylinderGeometry(0.315, 0.315, 0.09, 9, 1, false, 0, Math.PI), band, x, 0, 0.3, { to: lid, r: [0, 0, Math.PI / 2] }).scale.x = 0.7;
  return { g, lid, gold };
}

// ---------------------------------------------------------------- the room
export function build(game) {
  S.canvas();
  const room = { scene: new THREE.Scene() };
  const camera = new THREE.PerspectiveCamera(34, S.W / S.H, 0.5, 60);
  camera.layers.enable(1);
  into(room, () => {
    seed = 5;
    const sc = room.scene, cols = game.cols, rows = game.rows, kind = game.beach, base = SAND[kind];
    const X = (gx) => (gx - cols / 2) * CS, Z = (gy) => (gy - rows / 2) * CS;
    const ground = textured(sandTex(base, kind)), wetter = M(shade(base, 0.72), { map: sandTex(base, kind) });
    wetter.map.wrapS = wetter.map.wrapT = THREE.RepeatWrapping;
    // ground round the grid, and the pieces of it: each square can be taken out
    const W = cols * CS, D = rows * CS;
    slab(sc, ground, -W / 2 - 4, 0, 8, 20, 0); slab(sc, ground, W / 2 + 4, 0, 8, 20, 0);
    slab(sc, ground, 0, -D / 2 - 4, W, 8, 0); slab(sc, ground, 0, D / 2 + 0.3, W, 0.6, 0);
    slab(sc, wetter, 0, D / 2 + 3, 26, 4.8, -0.02);
    const cells = [];
    for (let gy = 0; gy < rows; gy++) for (let gx = 0; gx < cols; gx++) {
      const g = group(X(gx + 0.5), 0, Z(gy + 0.5), 0, sc);
      cells.push({ g, key: '', flat: slab(sc, ground, X(gx + 0.5), Z(gy + 0.5), CS, CS, 0) });
    }
    for (let gy = 0; gy <= rows; gy++) for (let gx = 0; gx <= cols; gx++) unlined(box(X(gx), 0.002, Z(gy), 0.06, 0.006, 0.06, new THREE.MeshBasicMaterial({ color: shade(base, 0.62) }), { to: sc }));
    // the island's edge along the top: scrub, rocks, driftwood
    const grass = M('#4a8a38');
    for (let x = -8; x <= 8; x += 0.5) box(x + rnd(-0.1, 0.1), -0.05, -D / 2 - 2.1 - rnd(0, 0.4), 0.62, rnd(0.12, 0.26), 1.6, grass, { to: sc, r: [0, rnd(-0.2, 0.2), 0] });
    for (let i = 0; i < 34; i++) tuft(sc, rnd(-6.5, 6.5), -D / 2 - rnd(0.9, 2.2), rnd(0.9, 1.5));
    for (let i = 0; i < 12; i++) tuft(sc, (i % 2 ? 1 : -1) * rnd(W / 2 + 0.35, W / 2 + 2.2), rnd(-D / 2 - 0.6, D / 2 - 0.4), rnd(0.6, 1.1));
    for (const [x, z, r] of [[-W / 2 - 0.7, -D / 2 - 0.3, 0.42], [W / 2 + 1.0, -D / 2 - 0.55, 0.55], [W / 2 + 0.55, -D / 2 - 0.1, 0.24], [-W / 2 - 1.5, D / 2 - 0.2, 0.3]]) rock(sc, x, r * 0.3, z, r, '#7a766c');
    cyl(-W / 2 - 1.1, 0.1, 0.5, 0.12, 0.09, 1.5, 6, M('#8a7458'), { to: sc, r: [Math.PI / 2, 0.5, 0] });
    for (let i = 0; i < 14; i++) box(rnd(-W / 2 - 1, W / 2 + 1), 0.005, D / 2 + rnd(0.12, 0.5), rnd(0.12, 0.3), 0.012, 0.05, M('#4a6a3a'), { to: sc, r: [0, rnd(0, 3), 0], cast: false });
    // the crew's things: a spare shovel for every stone she can still take, a lantern, a crate, rope
    const lx = W / 2 + 0.85, lz = 0.2;
    box(lx, 0, lz + 1.0, 0.75, 0.55, 0.62, textured(tex(32, 32, (px) => { px(0, 0, 32, 32, '#a0762e'); for (let y = 0; y < 32; y += 8) { px(0, y, 32, 1, '#5a3c18'); px(2, y + 3, 26, 1, '#b88c3c'); } px(0, 0, 3, 32, '#5a3c18'); px(29, 0, 3, 32, '#5a3c18'); })), { to: sc, r: [0, -0.3, 0] });
    for (let i = 0; i < 3; i++) mesh(new THREE.TorusGeometry(0.34 - i * 0.02, 0.055, 5, 11), M(i % 2 ? '#b09858' : '#c4ac6c'), lx + 0.35, 0.06 + i * 0.09, -0.9, { to: sc, r: [Math.PI / 2, 0, i] });
    box(lx, 0.55, lz + 1.0, 0.3, 0.05, 0.3, M('#2a2622'), { to: sc }); cyl(lx, 0.6, lz + 1.0, 0.11, 0.11, 0.26, 6, GLOW('#ffd27a'), { to: sc, cast: false }); cyl(lx, 0.86, lz + 1.0, 0.17, 0.05, 0.14, 6, M('#2a2622'), { to: sc });
    const night = !(game.o.sun && game.o.sun().elev > 0.12);
    if (night) { halo(lx, 0.75, lz + 1.0, 2.0, '#ffb040', 0.5); const l = new THREE.PointLight('#ffb050', 9, 7, 1.2); l.position.set(lx - 0.3, 1.1, lz + 1.0); sc.add(l); }
    // the lights: the sun where it is now, or the moon
    const sun = game.o.sun ? game.o.sun() : null, up = sun ? sun.elev : 0.9;
    sc.add(new THREE.HemisphereLight(night ? '#5a6ab0' : '#fff0d8', night ? '#141020' : '#6a4a28', night ? 0.55 : 0.85));
    const key = new THREE.DirectionalLight(night ? '#a8b8f0' : up < 0.45 ? '#ffb870' : '#fff2d0', night ? 0.8 : 1.9 * (sun && sun.dim != null ? 0.55 + 0.45 * sun.dim : 1));
    key.position.set(sun && !night ? -sun.gx * 5 : -3, 2 + Math.min(5, up * 6), sun && !night ? -sun.gy * 4 + 2 : 2.5);
    key.castShadow = true; key.shadow.mapSize.set(1024, 1024); key.shadow.bias = -0.0008; key.shadow.normalBias = 0.02;
    Object.assign(key.shadow.camera, { left: -7, right: 7, top: 5, bottom: -5, near: 0.5, far: 20 });
    sc.add(key);
    arch(sc, X(game.arch.x), Z(game.arch.y));
    // its shadow, as long as the sun says (flat on the sand: the clue on a noon isle)
    const shadowGeo = new THREE.BufferGeometry();
    shadowGeo.setAttribute('position', new THREE.Float32BufferAttribute(new Float32Array(3 * 6 * 3), 3));
    const shadow = unlined(mesh(shadowGeo, see('#2a1c10', 0.3), 0, 0.014, 0, { to: sc, cast: false })); shadow.frustumCulled = false;
    // the sea, creeping up
    const sea = new THREE.Group(); sc.add(sea);
    if (kind !== 'mud') {
      box(0, -0.3, 4, 26, 0.34, 8, M('#1b86c6', { shininess: 40, specular: 0x88ccee }), { to: sea, cast: false });
      for (let x = -9; x < 9; x += 0.42) { unlined(box(x, 0.045, 0.02, 0.44, 0.02, 0.16, new THREE.MeshBasicMaterial({ color: '#f0fafc' }), { to: sea })).userData.foam = x; unlined(box(x + 0.1, 0.042, 0.19, 0.3, 0.012, 0.08, new THREE.MeshBasicMaterial({ color: '#9fd8ef' }), { to: sea })).userData.foam = x + 1; }
      for (let i = 0; i < 40; i++) unlined(box(rnd(-7, 7), 0.045, rnd(0.6, 4), rnd(0.2, 0.7), 0.008, 0.035, new THREE.MeshBasicMaterial({ color: '#4ab0e0' }), { to: sea }));
    }
    // the gulls and their shadows
    const birds = game.gulls.map(() => ({ ...gull(sc), shade: unlined(mesh(new THREE.CircleGeometry(0.15, 8), see('#2a1c10', 0.42), 0, 0.03, 0, { to: sc, cast: false, r: [-Math.PI / 2, 0, 0] })) }));
    // the cursor: gold corners
    const cursor = group(0, 0, 0, 0, sc), gold = new THREE.MeshBasicMaterial({ color: '#ffd23a' });
    for (const sx of [-1, 1]) for (const sz of [-1, 1]) {
      unlined(box(sx * CS * 0.36, 0.05, sz * CS * 0.46, 0.26, 0.05, 0.07, gold, { to: cursor }));
      unlined(box(sx * CS * 0.46, 0.05, sz * CS * 0.36, 0.07, 0.05, 0.26, gold, { to: cursor }));
    }
    const tools = group(-W / 2 - 0.45, 0, -0.2, 0, sc);
    Object.assign(room, { cells, shadow, sea, birds, cursor, tools, toolsKey: '', X, Z, base, ground, camera, rev: null });
  });
  return room;
}

/** one square as it is now: a hole and what it shows, a mud pool, or untouched sand */
function fillCell(v, game, i) {
  const c = game.cells[i], x = i % game.cols, y = Math.floor(i / game.cols), pre = !c.dug && i === game.pre, n = game.beach === 'shingle' && c.dug && !c.stone ? game.stonesNear(x, y) : 0;
  const cell = v.cells[i], key = `${c.dug}|${c.sunk}|${pre}|${c.dir}|${n}|${c.t > 0}|${game.found && c.dug}`;
  if (cell.key === key) return;
  cell.key = key;
  const g = cell.g;
  g.traverse((o) => { if (o.geometry) o.geometry.dispose(); });
  g.clear();
  const hole = c.dug || pre;
  cell.flat.visible = !hole && !c.sunk;
  seed = 100 + i * 13;
  if (c.sunk) {
    box(0, -0.5, 0, CS, 0.42, CS, M('#3a2a1c', { shininess: 40, specular: 0x554433 }), { to: g, cast: false });
    for (let k = 0; k < 3; k++) rock(g, rnd(-0.25, 0.25), -0.07, rnd(-0.25, 0.25), 0.07, '#5a4a34');
    return;
  }
  if (!hole) return;
  let col = DAMP[2];
  if (pre) col = DAMP[0];
  else if (game.clue === 'damp') { let d = game.dist(x, y); if (c.lie) d = Math.max(0, 6 - d); col = DAMP[Math.min(DAMP.length - 1, d)]; }
  const wall = M(shade(col, 0.72)), H = 0.34;
  box(0, -0.8, 0, CS, 0.8 - H, CS, M(col), { to: g, cast: false });                                    // the bottom: how damp it is
  for (const [dx, dz, w, d] of [[0, -0.41, 0.9, 0.08], [0, 0.41, 0.9, 0.08], [-0.41, 0, 0.08, 0.74], [0.41, 0, 0.08, 0.74]]) box(dx, -H, dz, w, H - 0.004, d, wall, { to: g });
  const heap = M(shade(v.base, pre ? 0.78 : 1.12));   // the thrown-up sand, on the far side
  for (const [dx, dz, r] of [[-0.3, -0.38, 0.17], [-0.08, -0.43, 0.12], [-0.4, -0.18, 0.11]]) rock(g, dx, 0.02, dz, r, heap.color);
  if (pre) { unlined(box(0.05, -H + 0.005, 0.1, 0.4, 0.01, 0.24, new THREE.MeshBasicMaterial({ color: '#3f7f9a' }), { to: g })); return; }
  if (c.stone) { rock(g, 0.02, -0.2, 0.03, 0.27); rock(g, -0.2, -0.27, 0.17, 0.12, '#6e6e76'); return; }
  if (game.found && x === game.chest[0] && y === game.chest[1]) return;
  if (game.clue === 'bearing') {   // the drag mark, toward the chest
    const [dx, dz] = DIRS[c.dir], a = -Math.atan2(dz, dx), mark = group(0, -H + 0.05, 0, a, g), ink = new THREE.MeshBasicMaterial({ color: '#fff2c8' });
    unlined(box(-0.07, 0, 0, 0.34, 0.03, 0.09, ink, { to: mark }));
    for (const s of [-1, 1]) unlined(box(0.12, 0, s * 0.08, 0.24, 0.03, 0.09, ink, { to: mark, r: [0, s * 0.75, 0] }));
  }
  for (let k = 0; k < n; k++) rock(g, -0.24 + k * 0.17, 0.07, 0.4, 0.075);
  if (c.t > 0) for (let k = 0; k < 7; k++) rock(g, rnd(-0.3, 0.3), rnd(0.15, 0.6), rnd(-0.3, 0.3), 0.06, v.base);
}

/** the chest coming up: the eye goes down to it, it rises from the hole, the lid swings back, the find floats out */
function reveal(v, game) {
  const r = game.rev, t = r.t;
  if (!v.rev) {
    into(v, () => {
      seed = 77;
      const at = group(v.X(game.chest[0] + 0.5), 0, v.Z(game.chest[1] + 0.5), 0, v.scene);
      const ch = chest(at, game.o.look ?? 0);
      const icon = tex(20, 18, (px) => drawFind(px, r.icon, 2, 2));
      const find = new THREE.Sprite(new THREE.SpriteMaterial({ map: icon, transparent: true, depthTest: false })); find.layers.set(1); find.visible = false; at.add(find);
      const glow = new THREE.PointLight(r.dark ? '#c080ff' : '#ffc040', 0, 4, 1.2); glow.position.set(0, 0.9, 0.25); at.add(glow);
      const sparks = [0, 1, 2, 3, 4].map(() => unlined(mesh(new THREE.OctahedronGeometry(0.045, 0), GLOW(r.dark ? '#e0b8ff' : '#fff6c0'), 0, 0, 0, { to: at, cast: false })));
      v.rev = { at, ...ch, find, glow, sparks };
    });
  }
  const R = v.rev, open = clamp01((t - 1.2) / 0.55), up = ease((t - 0.15) / 1.0), u = clamp01((t - 1.55) / 0.95);
  R.g.position.y = -0.78 + up * 0.92; R.g.position.x = t > 1.05 && t < 1.3 ? (Math.floor(t * 40) % 2 ? 0.025 : -0.025) : 0;
  R.lid.rotation.x = -ease(open) * 1.9; R.gold.visible = open > 0.05;
  R.glow.intensity = open * (4 + Math.sin(t * 6));
  R.find.visible = t > 1.55;
  R.find.position.set(0, 0.95 + ease(u) * 0.85 + (u >= 1 ? Math.sin(t * 3) * 0.03 : 0), 0.1);
  R.find.scale.set(0.72 * (0.4 + 0.6 * ease(u)), 0.65 * (0.4 + 0.6 * ease(u)), 1);
  R.sparks.forEach((s, k) => { const a = t * 1.4 + k * 1.26; s.visible = u > 0.2 && Math.floor(t * 6 + k) % 3 !== 0; s.position.set(Math.cos(a) * 0.65, R.find.position.y + Math.sin(a * 1.3) * 0.35, Math.sin(a) * 0.2); });
}

export function render(v, game) {
  const t = game.t, A = game.arch, tide = game.digs / game.o.digs, ax = v.X(A.x), az = v.Z(A.y);
  into(v, () => {
    for (let i = 0; i < game.cells.length; i++) fillCell(v, game, i);
    const left = game.maxCracks - game.cracks, tk = `${left}|${game.cracks}`;
    if (v.toolsKey !== tk) {
      v.toolsKey = tk; v.tools.clear(); seed = 9;
      for (let i = 0; i < left; i++) shovel(v.tools, -0.12 - (i % 2) * 0.42, -0.05, i * 0.55 - 0.3);
      for (let i = 0; i < game.cracks; i++) shovel(v.tools, -0.3, 0.02, 1.35 + i * 0.3, true);
    }
  });
  // the arch's shadow
  const sun = game.o.sun ? game.o.sun() : null, on = !!sun && sun.elev > 0.05;
  v.shadow.visible = on;
  if (on) {
    const L = Math.min(9, game.archH / Math.tan(sun.elev)), sx = sun.gx * L * CS, sz = sun.gy * L * CS, p = v.shadow.geometry.attributes.position;
    let n = 0;
    const quad = (a, b, c, d) => { for (const q of [a, b, c, a, c, d]) p.setXYZ(n++, q[0], 0, q[1]); };
    for (const s of [-0.56, 0.56]) quad([ax + s - 0.14, az], [ax + s + 0.14, az], [ax + s + sx + 0.14, az + sz], [ax + s + sx - 0.14, az + sz]);
    quad([ax + sx - 0.82, az + sz - 0.14], [ax + sx + 0.82, az + sz - 0.14], [ax + sx + 0.82, az + sz + 0.14], [ax + sx - 0.82, az + sz + 0.14]);
    p.needsUpdate = true;
    v.shadow.material.opacity = Math.min(0.4, sun.elev * 0.9) * (sun.dim ?? 1);
  }
  // the sea's edge
  v.sea.position.z = v.Z(game.rows) + 0.62 - tide * 1.05 + Math.sin(t * 1.6) * 0.07;
  for (const f of v.sea.children) if (f.userData.foam != null) f.position.z = (f.userData.foam % 1 ? 0.02 : 0) + Math.sin(f.userData.foam * 3 + t * 2.4) * 0.05 + (f.scale.x > 0 && f.geometry.parameters.width < 0.4 ? 0.19 : 0);
  // the gulls
  v.birds.forEach((b, i) => {
    const gu = game.gulls[i], p = game.gullAt(gu, t), x = v.X(p.x), z = v.Z(p.y), y = 1.0 + gu.rad * 0.25 + p.lift;
    const q = game.gullAt(gu, t + 0.05);
    b.g.position.set(x, y, z); b.g.rotation.y = -Math.atan2(v.Z(q.y) - z, v.X(q.x) - x);
    const flap = Math.sin(t * 7 + gu.fl) * 0.55;
    b.wings[0].rotation.x = flap; b.wings[1].rotation.x = -flap;
    b.shade.position.set(x, 0.03, z);
    b.g.visible = b.shade.visible = !game.rev;
  });
  v.cursor.visible = !game.rev && game.active;
  v.cursor.position.set(v.X(game.cx + 0.5), 0.004 * Math.sin(t * 5), v.Z(game.cy + 0.5));
  // the eye
  const cam = v.camera, pos = new THREE.Vector3(0, 8.1, 6.6), look = new THREE.Vector3(0, 0, -0.55);
  if (game.rev) {
    reveal(v, game);
    const k = ease(game.rev.t / 1.2), cx = v.X(game.chest[0] + 0.5), cz = v.Z(game.chest[1] + 0.5);
    pos.lerp(new THREE.Vector3(cx, 4.2, cz + 4.1), k); look.lerp(new THREE.Vector3(cx, 0.85, cz), k);
  }
  cam.position.copy(pos); cam.lookAt(look);
  const mud = game.beach === 'mud' ? tide * 0.42 : 0;
  S.draw(v, game.rev ? mud * (1 - clamp01(game.rev.t)) : mud, game.o.dread > 0.55);
}

/** the square under a point of the canvas (u, v from its top left), or null */
export function cellAt(v, game, u, w) {
  const ray = new THREE.Raycaster(); v.camera.updateMatrixWorld();
  ray.setFromCamera(new THREE.Vector2(u * 2 - 1, 1 - w * 2), v.camera);
  const p = ray.ray.intersectPlane(new THREE.Plane(new THREE.Vector3(0, 1, 0), 0), new THREE.Vector3());
  if (!p) return null;
  const gx = Math.floor(p.x / CS + game.cols / 2), gy = Math.floor(p.z / CS + game.rows / 2);
  return gx >= 0 && gy >= 0 && gx < game.cols && gy < game.rows ? [gx, gy] : null;
}
export function drop(v) { if (v) lit(() => S.dropRoom(v)); }
