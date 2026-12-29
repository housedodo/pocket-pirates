// Design trial: one tavern table per sea. Open /docs/proposals/tables/?t=crown|free|reef|lantern (&dread=1) on the dev server.
// Not part of the game. Low poly, flat shaded, hard shadows, ink outlines and a 4x4 Bayer dither at 480x270, shown at 4x.
import * as THREE from 'three';

const Q = new URLSearchParams(location.search);
const WHICH = Q.get('t') || 'crown';
const DREAD = Q.get('dread') === '1';
const W = 480, H = 270;
const TAU = Math.PI * 2;

let seed = 7;
const rnd = (a = 0, b = 1) => a + (b - a) * (((seed = (seed * 16807) % 2147483647) - 1) / 2147483646);

// ---------------------------------------------------------------- pixel textures
function tex(w, h, draw) {
  const c = document.createElement('canvas'); c.width = w; c.height = h;
  const g = c.getContext('2d');
  const px = (x, y, pw, ph, col) => { g.fillStyle = col; g.fillRect(Math.round(x), Math.round(y), Math.round(pw), Math.round(ph)); };
  draw(px, w, h);
  const t = new THREE.CanvasTexture(c);
  t.magFilter = t.minFilter = THREE.NearestFilter; t.generateMipmaps = false; t.colorSpace = THREE.SRGBColorSpace;
  return t;
}
const shade = (hex, k) => '#' + new THREE.Color(hex).multiplyScalar(k).getHexString();
/** planks running along x: seams, grain, knots, nail heads */
const planks = (base, rows = 6) => tex(192, 128, (px, w, h) => {
  const ph = h / rows;
  for (let j = 0; j < rows; j++) {
    px(0, j * ph, w, ph, shade(base, rnd(0.82, 1.12)));
    for (let i = 0; i < 26; i++) px(rnd(0, w), j * ph + rnd(2, ph - 2), rnd(5, 26), 1, shade(base, rnd() < 0.5 ? 0.66 : 1.22));
    px(0, j * ph, w, 1, shade(base, 0.35)); px(0, j * ph + 1, w, 1, shade(base, 1.3));
    const s = rnd(20, w - 20); px(s, j * ph, 1, ph, shade(base, 0.4));
    px(s + 3, j * ph + 3, 2, 2, '#2a2622'); px(s - 5, j * ph + ph - 5, 2, 2, '#2a2622');
    if (rnd() < 0.6) { const kx = rnd(8, w - 8), ky = j * ph + ph / 2; px(kx, ky - 1, 5, 3, shade(base, 0.55)); px(kx + 1, ky, 3, 1, shade(base, 0.35)); }
  }
});
/** woven cloth: flecks of two neighbouring tones */
const cloth = (base) => tex(128, 128, (px, w, h) => {
  px(0, 0, w, h, base);
  for (let i = 0; i < 2400; i++) px(rnd(0, w), rnd(0, h), 1, 1, shade(base, rnd() < 0.5 ? 0.82 : 1.18));
});
const stonework = (base) => tex(160, 128, (px, w, h) => {
  px(0, 0, w, h, shade(base, 0.45));
  for (let y = 0; y < h; y += 16) for (let x = -rnd(0, 20); x < w;) {
    const bw = rnd(18, 36), k = rnd(0.75, 1.15);
    px(x + 1, y + 1, bw - 2, 14, shade(base, k)); px(x + 2, y + 1, bw - 4, 1, shade(base, k * 1.3)); px(x + 2, y + 14, bw - 4, 1, shade(base, k * 0.7));
    for (let i = 0; i < 6; i++) px(x + rnd(2, bw - 4), y + rnd(3, 12), 2, 1, shade(base, k * 0.8));
    x += bw;
  }
});

// ---------------------------------------------------------------- pixel sprites
const SPR = {
  spade: ['...X...', '..XXX..', '.XXXXX.', 'XXXXXXX', 'XXXXXXX', '.X.X.X.', '..XXX..'],
  heart: ['.XX.XX.', 'XXXXXXX', 'XXXXXXX', 'XXXXXXX', '.XXXXX.', '..XXX..', '...X...'],
  club: ['..XXX..', '..XXX..', 'XX.X.XX', 'XXXXXXX', 'XX.X.XX', '...X...', '..XXX..'],
  diamond: ['...X...', '..XXX..', '.XXXXX.', 'XXXXXXX', '.XXXXX.', '..XXX..', '...X...'],
  crown: ['X...X...X', 'XX.XXX.XX', 'XXXXXXXXX', 'X.XXXXX.X', 'XXXXXXXXX', '.XXXXXXX.', 'XXXXXXXXX'],
  anchor: ['...X...', '..X.X..', '...X...', '.XXXXX.', 'X..X..X', 'XX.X.XX', '.XXXXX.'],
  fish: ['.........', '...XXX..X', '.XXXXXXXX', 'XX.XXXXX.', '.XXXXXXXX', '...XXX..X', '.........'],
  shell: ['..XXX..', '.X.X.X.', 'XX.X.XX', 'XX.X.XX', '.X.X.X.', '..XXX..', '..XXX..'],
  sun: ['X..X..X', '.X...X.', '..XXX..', 'X.XXX.X', '..XXX..', '.X...X.', 'X..X..X'],
  bell: ['...X...', '..XXX..', '.XXXXX.', '.XXXXX.', '.XXXXX.', 'XXXXXXX', '...X...'],
  palm: ['.XX.XX.', 'X.XXX.X', '..XXX..', '.X.X.X.', '...X...', '....X..', '...XXX.'],
};
const stamp = (px, name, x, y, col, s = 1) => SPR[name].forEach((row, j) => { for (let i = 0; i < row.length; i++) if (row[i] === 'X') px(x + i * s, y + j * s, s, s, col); });
const sprW = (n) => SPR[n][0].length;

const cardBack = () => tex(48, 68, (px) => {
  px(0, 0, 48, 68, '#f4ead0'); px(3, 3, 42, 62, '#1c3a7a'); px(5, 5, 38, 58, '#c9a85c'); px(6, 6, 36, 56, '#16306a');
  for (let y = 8; y < 60; y += 6) for (let x = 8 + ((y / 6) % 2) * 3; x < 40; x += 6) { px(x + 1, y, 1, 3, '#2c56a8'); px(x, y + 1, 3, 1, '#2c56a8'); }
  px(12, 23, 24, 22, '#16306a'); px(14, 25, 20, 18, '#c9a85c'); px(15, 26, 18, 16, '#0f2452'); stamp(px, 'crown', 15, 27, '#ffd23a', 2);
});
const cardFace = (suit, n) => tex(48, 68, (px) => {
  px(0, 0, 48, 68, '#f4ead0'); px(0, 66, 48, 2, '#c9b890'); px(46, 0, 2, 68, '#c9b890');
  const col = suit === 'heart' || suit === 'diamond' ? '#c8402a' : '#2c1a0c';
  stamp(px, suit, 3, 3, col); stamp(px, suit, 38, 58, col);
  if (typeof n === 'string') {   // a court card: a thing, never a face
    px(9, 13, 30, 42, '#c9a85c'); px(11, 15, 26, 38, col === '#c8402a' ? '#7a1c1c' : '#1c2a52');
    stamp(px, n, 24 - sprW(n) * 1.5, 23, '#ffd23a', 3); stamp(px, suit, 17, 45 - 2, '#f4ead0'); stamp(px, suit, 25, 45 - 2, '#f4ead0');
  } else {
    const spots = { 1: [[0, 0]], 2: [[0, -1], [0, 1]], 3: [[0, -1], [0, 0], [0, 1]], 4: [[-1, -1], [1, -1], [-1, 1], [1, 1]], 5: [[-1, -1], [1, -1], [0, 0], [-1, 1], [1, 1]] }[n];
    for (const [i, j] of spots) { const s = n === 1 ? 4 : 2; stamp(px, suit, 24 - 3.5 * s + i * 9, 34 - 3.5 * s + j * 16, col, s); }
  }
});
const PIPS = { 1: [[0, 0]], 2: [[-1, -1], [1, 1]], 3: [[-1, -1], [0, 0], [1, 1]], 4: [[-1, -1], [1, -1], [-1, 1], [1, 1]], 5: [[-1, -1], [1, -1], [0, 0], [-1, 1], [1, 1]], 6: [[-1, -1], [1, -1], [-1, 0], [1, 0], [-1, 1], [1, 1]] };
const pipFace = (n) => tex(16, 16, (px) => {
  px(0, 0, 16, 16, '#e8dcb8'); px(0, 0, 16, 1, '#fff6dc'); px(0, 15, 16, 1, '#b8a880'); px(15, 0, 1, 16, '#b8a880');
  for (const [i, j] of PIPS[n]) px(6.5 + i * 4.5, 6.5 + j * 4.5, 3, 3, n === 1 ? '#c8402a' : '#2c1a0c');
});

// ---------------------------------------------------------------- the scene and its kit
const scene = new THREE.Scene();
const M = (color, o = {}) => new THREE.MeshPhongMaterial({ color, flatShading: true, shininess: 4, specular: 0x111111, ...o });
const METAL = (color) => M(color, { shininess: 60, specular: 0xfff0c0, emissive: new THREE.Color(color).multiplyScalar(0.12) });
const GLOW = (color) => new THREE.MeshBasicMaterial({ color, toneMapped: false });
function mesh(geo, mat, x = 0, y = 0, z = 0, o = {}) {
  const m = new THREE.Mesh(geo, mat);
  m.position.set(x, y, z);
  if (o.r) m.rotation.set(...o.r);
  const lit = !mat.isMeshBasicMaterial;
  m.castShadow = o.cast ?? lit; m.receiveShadow = lit;
  (o.to || scene).add(m);
  return m;
}
/** base-centre box and cylinder, as in the game's Builder */
const box = (x, y, z, w, h, d, mat, o) => mesh(new THREE.BoxGeometry(w, h, d), mat, x, y + h / 2, z, o);
const cyl = (x, y, z, r0, r1, h, segs, mat, o) => mesh(new THREE.CylinderGeometry(r1, r0, h, segs), mat, x, y + h / 2, z, o);
const lathe = (x, y, z, pts, segs, mat, o) => mesh(new THREE.LatheGeometry(pts.map(([a, b]) => new THREE.Vector2(a, b)), segs), mat, x, y, z, o);
const group = (x, y, z, ry = 0) => { const g = new THREE.Group(); g.position.set(x, y, z); g.rotation.y = ry; scene.add(g); return g; };
const textured = (t, o = {}) => M(0xffffff, { map: t, ...o });

function card(x, y, z, ry, face, o = {}) {
  const side = M('#d8ccaa'), back = textured(cardBack());
  const top = face ? textured(face) : back;
  const g = group(x, y, z, ry); g.rotation.z = o.tilt || 0; g.scale.set(o.s || 1, 1, o.s || 1); g.rotation.x = o.lift || 0;
  mesh(new THREE.BoxGeometry(0.62, 0.014, 0.9), [side, side, top, back, side, side], 0, 0.008, 0, { to: g });
  return g;
}
function die(x, y, z, s, up, ry) {
  const faces = [up % 6 + 1, (up + 3) % 6 + 1, up, 7 - up, (up + 1) % 6 + 1, (up + 4) % 6 + 1];
  const m = mesh(new THREE.BoxGeometry(s, s, s), faces.map((n) => textured(pipFace(n))), x, y + s / 2, z);
  m.rotation.y = ry; return m;
}
const coin = (x, y, z, col = '#e8b830', r = 0.14) => cyl(x, y, z, r, r, 0.04, 8, METAL(col), { r: [0, rnd(0, 3), 0] });
const stack = (x, y, z, n, col, r) => { for (let i = 0; i < n; i++) coin(x + rnd(-0.015, 0.015), y + i * 0.043, z + rnd(-0.015, 0.015), col, r); };

/** a soft pool of light around a flame: dithered by the post pass into rings of pixels */
function halo(x, y, z, size, color, k = 0.55) {
  const t = tex(64, 64, () => {});
  const g = t.image.getContext('2d'), gr = g.createRadialGradient(32, 32, 1, 32, 32, 31);
  gr.addColorStop(0, `rgba(255,255,255,${k})`); gr.addColorStop(0.35, `rgba(255,255,255,${k * 0.35})`); gr.addColorStop(1, 'rgba(255,255,255,0)');
  g.fillStyle = gr; g.fillRect(0, 0, 64, 64); t.needsUpdate = true;
  const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: t, color, blending: THREE.AdditiveBlending, depthWrite: false, transparent: true }));
  s.position.set(x, y, z); s.scale.set(size, size, 1); s.layers.set(1); scene.add(s);
}
function flame(x, y, z, col = '#ffd23a', s = 1) {
  cyl(x, y, z, 0.055 * s, 0.001, 0.2 * s, 4, GLOW(col), { cast: false });
  cyl(x, y + 0.01, z, 0.028 * s, 0.001, 0.1 * s, 4, GLOW('#fff6d0'), { cast: false });
  halo(x, y + 0.08 * s, z, 1.5 * s, col, 0.45);
}
function lamp(color, intensity, x, y, z, cast = true, dist = 0) {
  const l = new THREE.PointLight(color, intensity, dist, 1.2);
  l.position.set(x, y, z); l.castShadow = cast;
  l.shadow.mapSize.set(1024, 1024); l.shadow.bias = -0.004; l.shadow.normalBias = 0.02;
  scene.add(l); return l;
}
function keyLight(color, intensity, x, y, z) {
  const l = new THREE.SpotLight(color, intensity, 0, 0.75, 0.75, 1.1);
  l.position.set(x, y, z); l.target.position.set(0, 0, 0); l.castShadow = true;
  l.shadow.mapSize.set(2048, 2048); l.shadow.bias = -0.0006; l.shadow.normalBias = 0.015;
  scene.add(l, l.target); return l;
}
const fill = (sky, ground, k) => scene.add(new THREE.HemisphereLight(sky, ground, k));
const rim = (color, k, x, y, z) => { const l = new THREE.DirectionalLight(color, k); l.position.set(x, y, z); scene.add(l); };

/** a tabletop with a lipped frame, on a floor, before a back wall */
function room({ top, frame, wall, floor, w = 8.4, d = 5 }) {
  box(0, -0.3, 0, w, 0.3, d, textured(top));
  const f = textured(frame);
  for (const s of [-1, 1]) { box(0, -0.34, s * (d / 2 + 0.12), w + 0.5, 0.46, 0.26, f); box(s * (w / 2 + 0.12), -0.34, 0, 0.26, 0.46, d, f); }
  box(0, -3.3, 0, 30, 0.2, 20, textured(floor));
  mesh(new THREE.PlaneGeometry(26, 10), textured(wall), 0, 1.4, -5.4);
}
/** a window in the back wall with a painted sea beyond */
function seaWindow(x, y, frameCol, sky, sea, orb) {
  const view = tex(96, 72, (px) => {
    sky.forEach((c, i) => px(0, i * 10, 96, 10, c));
    px(0, sky.length * 10, 96, 72, sea[0]);
    for (let i = 0; i < 90; i++) { const yy = rnd(sky.length * 10 + 1, 72); px(rnd(0, 96), yy, rnd(2, 8), 1, sea[1 + (i % (sea.length - 1))]); }
    px(62, 10, 9, 11, orb); px(60, 12, 13, 7, orb);
    for (let i = 0; i < 7; i++) px(61 + rnd(-3, 5), sky.length * 10 + 2 + i * 3, rnd(5, 11), 1, orb);
    px(18, sky.length * 10 - 2, 16, 3, '#1a0e06'); px(25, sky.length * 10 - 16, 1, 14, '#1a0e06'); px(21, sky.length * 10 - 13, 8, 8, '#1a0e06');
  });
  const g = group(x, y, -5.3); g.scale.setScalar(0.85);
  mesh(new THREE.PlaneGeometry(2.6, 1.95), new THREE.MeshBasicMaterial({ map: view, color: '#b8b8b8' }), 0, 0, 0, { to: g });
  const f = M(frameCol);
  for (const s of [-1, 1]) { box(s * 1.4, -1.1, 0.05, 0.2, 2.2, 0.2, f, { to: g }); box(0, s * 1.03 - 0.1, 0.05, 3, 0.2, 0.24, f, { to: g }); }
  box(0, -0.98, 0.06, 0.08, 1.96, 0.08, f, { to: g }); box(0, -0.04, 0.06, 2.6, 0.08, 0.08, f, { to: g });
}
function bottle(x, y, z, col, s = 1) {
  lathe(x, y, z, [[0, 0], [0.2, 0], [0.22, 0.45], [0.19, 0.55], [0.07, 0.66], [0.065, 0.92], [0.085, 0.95], [0, 0.95]].map(([a, b]) => [a * s, b * s]), 7, M(col, { shininess: 70, specular: 0xbfffe0 }));
  cyl(x, y + 0.95 * s, z, 0.055 * s, 0.05 * s, 0.09 * s, 6, M('#a0662e'));
}

// ---------------------------------------------------------------- the Crown: the Governor's hand
function crown() {
  seed = 11;
  room({ top: planks('#6a2c1a', 8), frame: planks('#4a1c10', 2), wall: tex(128, 128, (px) => {
    px(0, 0, 128, 128, '#1c2c52');
    for (let x = 0; x < 128; x += 16) { px(x, 0, 6, 128, '#24386a'); px(x + 2, 0, 1, 128, '#c9a85c'); }
    px(0, 100, 128, 4, '#c9a85c'); px(0, 104, 128, 24, '#4a1c10');
  }), floor: planks('#3a2012', 8) });
  // blue baize with a gold braid
  box(0, 0, 0.1, 6.4, 0.03, 3.6, textured(cloth('#1a3f7c')));
  const gold = METAL('#c9a85c');
  for (const s of [-1, 1]) { box(0, 0.03, 0.1 + s * 1.65, 6.1, 0.015, 0.035, gold); box(s * 3.05, 0.03, 0.1, 0.035, 0.015, 3.3, gold); }
  const y = 0.035;
  // the house's hand, face down; yours, face up and fanned
  for (let i = 0; i < 5; i++) card((i - 2) * 0.72, y + i * 0.002, -0.85, (i - 2) * -0.03 + rnd(-0.03, 0.03), null, { s: 1.05 });
  const hand = [['spade', 'crown'], ['heart', 'anchor'], ['diamond', 4], ['heart', 2], ['club', 5]];
  hand.forEach(([s, n], i) => card((i - 2) * 0.78, y + 0.02 + i * 0.018 + (i < 2 ? 0.14 : 0), 1.0 + Math.abs(i - 2) * 0.07 - (i < 2 ? 0.14 : 0), (i - 2) * -0.11, cardFace(s, n), { lift: i < 2 ? 0.14 : 0.03, s: 1.2 }));
  for (let i = 0; i < 7; i++) card(2.15, y + i * 0.016, 0.05, -0.16 + rnd(-0.02, 0.02), null);
  // the pot
  stack(-0.3, y, 0.05, 6); stack(0.02, y, -0.03, 4); stack(0.22, y, 0.22, 3); coin(-0.55, y, 0.28); coin(0.45, y, 0.02); coin(0.1, y, 0.36);
  stack(-2.3, y, 1.15, 8); stack(-2.0, y, 1.35, 5); stack(-2.55, y, 1.5, 3, '#c8c8d0');
  // a three-branch candelabrum
  const br = METAL('#b08a3a'), cx = -2.55, cz = -0.75;
  lathe(cx, 0, cz, [[0, 0], [0.42, 0], [0.34, 0.1], [0.1, 0.18], [0.07, 0.7], [0.13, 0.8], [0.06, 0.9], [0.05, 1.3], [0, 1.3]], 8, br);
  box(cx, 0.92, cz, 1.1, 0.07, 0.07, br);
  for (const [dx, h] of [[-0.55, 1.05], [0, 1.34], [0.55, 1.05]]) {
    cyl(cx + dx, h - 0.1, cz, 0.06, 0.13, 0.14, 6, br);
    cyl(cx + dx, h + 0.04, cz, 0.065, 0.065, 0.42, 6, M('#f4ead0', { emissive: 0x5a4a28 }), { cast: false });
    flame(cx + dx, h + 0.47, cz);
  }
  // porcelain, a sealed letter, a decanter
  lathe(2.55, 0.03, 0.95, [[0, 0], [0.38, 0], [0.45, 0.06], [0, 0.04]], 9, M('#f4f0e4', { shininess: 40 }));
  lathe(2.55, 0.08, 0.95, [[0, 0], [0.14, 0], [0.23, 0.26], [0.2, 0.26], [0.13, 0.05], [0, 0.05]], 8, M('#f4f0e4', { shininess: 40 }));
  cyl(2.55, 0.22, 0.95, 0.17, 0.17, 0.02, 8, M('#4a2410'));
  box(2.45, 0.03, -0.95, 0.95, 0.04, 0.6, M('#ecdcb0'), { r: [0, 0.35, 0] }); cyl(2.45, 0.07, -0.95, 0.13, 0.12, 0.05, 7, M('#a01c1c'));
  bottle(3.1, 0.03, -1.35, '#7a2038', 1.25);
  seaWindow(1.7, 1.15, '#c9a85c', ['#0c1638', '#142458', '#24387a'], ['#10285a', '#2c56a8', '#6a94d0'], '#f4ead0');
  fill('#8aa0e8', '#3a1c10', 0.75); keyLight('#ffe0b0', 34, -1.6, 4.6, 2.2); lamp('#ffb050', 9, cx, 2.0, cz + 0.15); rim('#6a90ff', 1.1, 4, 3, -3);
  return { bar: ['40 gold', 'Change', 'Stand'] };
}

// ---------------------------------------------------------------- the Free Cays: the fruit wheel
const WHEEL = ['fish', 'shell', 'anchor', 'palm', 'bell', 'fish', 'sun', 'shell', 'anchor', 'palm', 'crown', 'bell', 'sun'];   // 13: two of six things, and the house's crown
function free() {
  seed = 23;
  room({ top: planks('#b06a30', 7), frame: planks('#12746c', 2), wall: planks('#1e8a80', 9), floor: planks('#7a4a24', 8) });
  const y = 0;
  // the wheel
  const wx = -1.45, wz = -0.15, R = 1.55;
  cyl(wx, y, wz, R + 0.32, R + 0.22, 0.3, 26, textured(planks('#8a4420', 3)));
  cyl(wx, y + 0.3, wz, R + 0.08, R + 0.08, 0.04, 26, METAL('#c9a85c'));
  const n = WHEEL.length, step = TAU / n;
  WHEEL.forEach((sym, i) => {
    const colr = sym === 'crown' ? '#e8b020' : (i % 2 ? '#c8402a' : '#1c5a8a');
    const a0 = i * step;
    mesh(new THREE.CylinderGeometry(R, R, 0.06, 3, 1, false, a0, step), M(colr), wx, y + 0.35, wz);
    const mid = a0 + step / 2, t = tex(11, 11, (px) => stamp(px, sym, 5.5 - sprW(sym) / 2, 2, sym === 'crown' ? '#2c1a0c' : '#f4ead0'));
    const p = mesh(new THREE.PlaneGeometry(0.54, 0.54), M(0xffffff, { map: t, transparent: true, alphaTest: 0.5 }), wx + Math.sin(mid) * R * 0.76, y + 0.385, wz + Math.cos(mid) * R * 0.76, { cast: false });
    p.rotation.set(-Math.PI / 2, 0, mid);
    box(wx + Math.sin(a0) * R * 0.77, y + 0.38, wz + Math.cos(a0) * R * 0.77, 0.035, 0.1, R * 0.45, METAL('#f0d070'), { r: [0, a0, 0] });
  });
  cyl(wx, y + 0.35, wz, R * 0.55, R * 0.44, 0.14, 13, textured(planks('#a0662e', 3)));
  const br = METAL('#d8a838');
  lathe(wx, y + 0.49, wz, [[0, 0], [0.4, 0], [0.2, 0.14], [0.08, 0.22], [0.08, 0.5], [0.16, 0.6], [0.05, 0.72], [0, 0.72]], 8, br);
  box(wx, y + 0.93, wz, 1.1, 0.07, 0.07, br, { r: [0, 0.6, 0] }); box(wx, y + 0.93, wz, 0.07, 0.07, 1.1, br, { r: [0, 0.6, 0] });
  for (let i = 0; i < 4; i++) { const a = 0.6 + i * TAU / 4; mesh(new THREE.IcosahedronGeometry(0.09, 0), br, wx + Math.cos(a) * 0.57, y + 0.965, wz - Math.sin(a) * 0.57); }
  const ba = 0.9; mesh(new THREE.IcosahedronGeometry(0.12, 1), M('#fff6e0', { shininess: 90, specular: 0xffffff }), wx + Math.sin(ba) * R * 0.93, y + 0.5, wz + Math.cos(ba) * R * 0.93);
  box(wx, y + 0.3, wz + R + 0.14, 0.14, 0.2, 0.34, br);   // the marker
  // the betting cloth: six things and the two colours
  box(2.15, y, 0.15, 2.9, 0.03, 3.3, textured(cloth('#157a5a')));
  const SYMS = ['fish', 'shell', 'anchor', 'palm', 'bell', 'sun'];
  SYMS.forEach((s, i) => {
    const t = tex(24, 24, (px) => { px(0, 0, 24, 24, '#f4ead0'); px(2, 2, 20, 20, '#0f5c46'); stamp(px, s, 12 - sprW(s), 5, '#f4ead0', 2); });
    box(1.45 + (i % 2) * 1.0 + 0.2, y + 0.03, -0.85 + Math.floor(i / 2) * 0.82, 0.8, 0.02, 0.68, textured(t));
  });
  box(1.65, y + 0.03, 1.55, 0.8, 0.02, 0.36, M('#c8402a')); box(2.65, y + 0.03, 1.55, 0.8, 0.02, 0.36, M('#1c5a8a'));
  stack(1.92, y + 0.05, 0.18, 4, '#e8b830', 0.17); stack(2.95, y + 0.05, -0.65, 2, '#e8b830', 0.17); stack(2.68, y + 0.05, 1.54, 3, '#e8b830', 0.14);
  // a cut coconut with a straw, limes, a hibiscus
  lathe(3.55, 0, -1.55, [[0, 0], [0.28, 0.04], [0.38, 0.3], [0.3, 0.48], [0.2, 0.48], [0, 0.42]], 8, M('#8a5a2c'));
  cyl(3.55, 0.42, -1.55, 0.2, 0.2, 0.05, 8, M('#f4f0e4')); box(3.68, 0.42, -1.55, 0.05, 0.6, 0.05, M('#c8402a'), { r: [0, 0, -0.4] });
  for (const [x, z] of [[-3.55, 1.5], [-3.15, 1.85], [-3.7, 1.95]]) mesh(new THREE.IcosahedronGeometry(0.2, 0), M('#8ac030'), x, 0.18, z, { r: [rnd(0, 3), rnd(0, 3), 0] });
  for (let i = 0; i < 5; i++) { const a = i * TAU / 5; mesh(new THREE.IcosahedronGeometry(0.16, 0), M('#ff5a5a'), 3.7 + Math.cos(a) * 0.17, 0.1, 1.75 + Math.sin(a) * 0.17).scale.set(1.2, 0.35, 0.8); }
  mesh(new THREE.IcosahedronGeometry(0.08, 0), M('#ffd23a'), 3.7, 0.18, 1.75);
  // bunting and a string of lanterns
  const flags = ['#c8402a', '#ffd23a', '#4fe0d0', '#f4ead0', '#ff9a3a'];
  for (let i = 0; i < 24; i++) { const x = -6 + i * 0.52, sag = Math.pow((x % 3) / 3, 2) * 0.3; const c = mesh(new THREE.ConeGeometry(0.2, 0.42, 3), M(flags[i % 5], { emissive: new THREE.Color(flags[i % 5]).multiplyScalar(0.2) }), x, 1.95 - sag, -4.6, { r: [Math.PI, 0.5, 0], cast: false }); c.scale.z = 0.2; }
  [-4.6, -2.2, 4.2].forEach((x) => { cyl(x, 1.05, -4.3, 0.17, 0.17, 0.34, 6, GLOW('#ffb840'), { cast: false }); cyl(x, 1.39, -4.3, 0.2, 0.05, 0.14, 6, M('#5a3418')); halo(x, 1.22, -4.25, 2.2, '#ff9a30', 0.55); lamp('#ff9a40', 4, x, 1.2, -3.9, false, 6); });
  seaWindow(1.4, 0.95, '#f4ead0', ['#5a2a6a', '#c8486a', '#ff8a4a'], ['#12867a', '#4fe0d0', '#ffd27a'], '#ffe0a0');
  fill('#ffd0a0', '#105048', 0.95); keyLight('#fff0c8', 30, -0.5, 4.8, 2.4); lamp('#ff8050', 5, 4.4, 1.8, 0.6, false); rim('#ff7a90', 0.9, -4, 3, -2);
  return { bar: ['5 gold', 'Spin', 'Leave'] };
}

// ---------------------------------------------------------------- the Reef: short dice
function reef() {
  seed = 41;
  room({ top: planks('#6e6a50', 5), frame: planks('#4a3a26', 2), wall: stonework('#3e5a54'), floor: stonework('#2a3a36'), w: 8.2 });
  // a torn sea chart for a cloth
  box(-0.1, 0, 0.15, 4.6, 0.02, 3.0, textured(tex(160, 104, (px) => {
    px(0, 0, 160, 104, '#c4ae7c');
    for (let i = 0; i < 700; i++) px(rnd(0, 160), rnd(0, 104), 1, 1, rnd() < 0.5 ? '#b09864' : '#d4c08c');
    for (let x = 8; x < 160; x += 26) px(x, 0, 1, 104, '#a89060'); for (let y = 10; y < 104; y += 26) px(0, y, 160, 1, '#a89060');
    for (const [cx, cy, n] of [[30, 28, 60], [112, 66, 90], [128, 22, 30]]) for (let i = 0; i < n; i++) px(cx + rnd(-13, 13), cy + rnd(-8, 8), rnd(1, 4), rnd(1, 3), '#8a7040');
    for (let i = 0; i < 40; i++) px(26 + i * 2.6, 34 + Math.sin(i / 6) * 9 + i * 0.6, 2, 1, '#8a3020');
    px(108, 58, 2, 8, '#c8402a'); px(105, 61, 8, 2, '#c8402a');
    for (let x = 0; x < 160; x += 3) { px(x, 0, 3, rnd(1, 4), '#6e6a50'); const h = rnd(1, 4); px(x, 104 - h, 3, h, '#6e6a50'); }
  })), { r: [0, -0.05, 0] });
  const leather = M('#7a3c1c', { shininess: 12 }), band = METAL('#8a7a50');
  const cup = (x, z, o = {}) => {
    const g = group(x, o.y || 0.02, z, o.ry || 0); if (o.tip) g.rotation.z = o.tip;
    lathe(0, 0, 0, [[0.46, 0], [0.42, 0.1], [0.34, 0.74], [0.3, 0.8], [0, 0.8]], 8, leather, { to: g });
    cyl(0, 0.05, 0, 0.465, 0.455, 0.09, 8, band, { to: g }); cyl(0, 0.6, 0, 0.375, 0.365, 0.07, 8, band, { to: g });
  };
  cup(-0.55, -0.85); cup(1.75, 0.3, { tip: -0.42, y: 0.2 });
  die(0.55, 0.02, 0.85, 0.34, 1, 0.3); die(1.02, 0.02, 1.12, 0.34, 6, -0.5); die(0.95, 0.02, 0.56, 0.34, 3, 0.9); die(-1.25, 0.02, 1.0, 0.34, 5, 0.2); die(-0.8, 0.02, 1.2, 0.34, 5, -0.8); die(-0.95, 0.02, 0.62, 0.34, 2, 0.6);
  // the stake: a crate of goods and a little gold
  const crate = (x, y, z, s, ry) => {
    const g = group(x, y, z, ry); box(0, 0, 0, s, s * 0.8, s, textured(planks('#a0762e', 4)), { to: g });
    const e = M('#5a3c18');
    for (const sx of [-1, 1]) for (const sz of [-1, 1]) box(sx * s / 2, 0, sz * s / 2, 0.11, s * 0.82, 0.11, e, { to: g });
    for (const sz of [-1, 1]) { box(0, s * 0.74, sz * s / 2, s, 0.09, 0.09, e, { to: g }); box(0, s * 0.4 - s * 0.5, sz * (s / 2 + 0.02), 0.09, s, 0.04, e, { to: g, r: [0, 0, 0.9] }); }
  };
  crate(-3.0, 0, -0.55, 1.3, 0.3); crate(-3.05, 1.05, -0.65, 0.8, -0.25); crate(3.35, 0, -1.55, 1.0, -0.4);
  stack(0.35, 0.02, -0.15, 3); stack(0.62, 0.02, -0.05, 5); coin(0.2, 0.02, 0.2); coin(0.9, 0.02, -0.3);
  bottle(2.75, 0, -0.9, '#1f6a48', 1.2); bottle(3.2, 0, -0.45, '#2a5a30', 0.95);
  lathe(2.9, 0, 0.85, [[0, 0], [0.22, 0], [0.26, 0.38], [0.22, 0.38], [0.19, 0.08], [0, 0.08]], 7, METAL('#8a8a80'));
  // a knife stood in the wood, a coil of rope
  const k = group(-2.35, 0.0, 1.25, 0.5); k.rotation.z = 0.28;
  box(0, -0.04, 0, 0.14, 0.55, 0.03, METAL('#c8d0d0'), { to: k }); box(0, 0.51, 0, 0.34, 0.08, 0.1, band, { to: k }); box(0, 0.59, 0, 0.12, 0.36, 0.09, M('#3a1c0c'), { to: k });
  for (let i = 0; i < 3; i++) mesh(new THREE.TorusGeometry(0.55 - i * 0.04, 0.085, 5, 11), M(i % 2 ? '#b09858' : '#c4ac6c'), 3.3, 0.09 + i * 0.13, 1.7, { r: [Math.PI / 2 + rnd(-0.04, 0.04), 0, i] });
  // the green ship's lantern
  const lx = -1.95, lz = -1.45, iron = M('#2a2622');
  box(lx, 0, lz, 0.62, 0.12, 0.62, iron); cyl(lx, 0.12, lz, 0.2, 0.2, 0.62, 6, M('#2a6a50', { transparent: true, opacity: 0.42, emissive: 0x1a5a40 }), { cast: false });
  flame(lx, 0.22, lz, '#a8ffb0', 1.5);
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) box(lx + sx * 0.23, 0.1, lz + sz * 0.23, 0.05, 0.68, 0.05, iron, { cast: false });
  cyl(lx, 0.74, lz, 0.36, 0.08, 0.28, 6, iron, { cast: false }); mesh(new THREE.TorusGeometry(0.16, 0.03, 4, 8), iron, lx, 1.14, lz, { cast: false });
  // a net on the wall
  const rope = M('#8a8058');
  for (let i = 0; i < 9; i++) for (const s of [-1, 1]) box(-4.6 + i * 0.36, -0.3, -5.2, 0.035, 3.6, 0.02, rope, { r: [0, 0, s * 0.6], cast: false });
  seaWindow(2.0, 1.05, '#3a2a18', ['#1a2c30', '#2a4a48', '#4a7a6a'], ['#0e3a38', '#2a8a6a', '#8ac8a8'], '#c8f0d0');
  fill('#70b0a0', '#1a120a', 0.62); keyLight('#e8ffd8', 19, 1.4, 4.4, 2.0); lamp('#70ff9a', 6, lx, 0.9, lz + 0.5); rim('#4ac0a0', 1.0, -4, 2, -2);
  return { bar: ['1 crate', 'Raise', 'Liar'] };
}

// ---------------------------------------------------------------- the Lantern Guild: three cups
function lantern() {
  seed = 57;
  room({ top: planks('#3a2214', 9), frame: planks('#24140a', 2), wall: planks('#3a2a20', 7), floor: planks('#1e1008', 8) });
  box(0, 0, 0.1, 6.2, 0.03, 2.9, textured(cloth('#4a2a14')));
  const gold = METAL('#c9a85c');
  for (const s of [-1, 1]) { box(0, 0.03, 0.1 + s * 1.3, 5.9, 0.012, 0.03, gold); box(s * 2.95, 0.03, 0.1, 0.03, 0.012, 2.6, gold); }
  // three marked places, stitched square
  for (const x of [-1.75, 0, 1.75]) for (const s of [-1, 1]) { box(x, 0.03, 0.35 + s * 0.62, 1.24, 0.012, 0.03, gold); box(x + s * 0.62, 0.03, 0.35, 0.03, 0.012, 1.24, gold); }
  const brass = METAL('#b07a2c');
  const cup = (x, y, z, tip = 0) => {
    const g = group(x, y, z); g.rotation.z = tip;
    lathe(0, 0, 0, [[0.54, 0], [0.55, 0.08], [0.48, 0.1], [0.36, 0.86], [0.26, 0.94], [0, 0.96]], 9, brass, { to: g });
    cyl(0, 0.34, 0, 0.465, 0.45, 0.07, 9, METAL('#e8c060'), { to: g });
    mesh(new THREE.IcosahedronGeometry(0.09, 0), METAL('#e8c060'), 0, 1.02, 0, { to: g });
  };
  cup(-1.75, 0.04, 0.35); cup(0, 0.62, 0.0, -0.3); cup(1.75, 0.04, 0.35);
  mesh(new THREE.IcosahedronGeometry(0.21, 1), M('#d8402a', { shininess: 90, specular: 0xffe0c0, emissive: 0x3a0800 }), 0, 0.24, 0.4);
  stack(-2.45, 0.03, 1.2, 5); stack(-2.15, 0.03, 1.38, 2);
  // the Guild's tools, laid square: an hourglass, an oil can, a trimmer, a ledger
  const wood = M('#5a3418'), gl = M('#c8e8e0', { transparent: true, opacity: 0.4, shininess: 80 });
  const hx = 2.85, hz = -0.85;
  box(hx, 0, hz, 0.5, 0.07, 0.5, wood); box(hx, 0.8, hz, 0.5, 0.07, 0.5, wood);
  cyl(hx, 0.07, hz, 0.19, 0.03, 0.365, 7, gl, { cast: false }); cyl(hx, 0.435, hz, 0.03, 0.19, 0.365, 7, gl, { cast: false }); cyl(hx, 0.08, hz, 0.15, 0.02, 0.18, 7, M('#e8c060'));
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) box(hx + sx * 0.2, 0.07, hz + sz * 0.2, 0.05, 0.74, 0.05, wood);
  lathe(-2.85, 0, -0.45, [[0, 0], [0.34, 0], [0.32, 0.36], [0.08, 0.54], [0.08, 0.62], [0, 0.62]], 8, METAL('#8a6a30'));
  box(-2.58, 0.34, -0.3, 0.07, 0.6, 0.07, METAL('#8a6a30'), { r: [0.2, 0, -0.8] });
  box(2.85, 0.03, 1.05, 0.8, 0.14, 1.05, M('#7a1c1c'), { r: [0, -0.12, 0] }); box(2.87, 0.05, 1.05, 0.76, 0.1, 1.07, M('#ecdcb0'), { r: [0, -0.12, 0] }); box(2.85, 0.17, 1.05, 0.8, 0.03, 1.05, M('#7a1c1c'), { r: [0, -0.12, 0] });
  // paper lanterns at three heights
  [[-3.1, 1.15, -1.9, 1.1], [-1.5, 0.95, -3.6, 0.9], [3.6, 1.2, -2.6, 1]].forEach(([x, y, z, s]) => {
    lathe(x, y, z, [[0.1, 0], [0.3, 0.1], [0.38, 0.32], [0.3, 0.54], [0.1, 0.64]].map(([a, b]) => [a * s, b * s]), 7, GLOW('#ffa030'), { cast: false });
    for (const yy of [-0.04, 0.63]) cyl(x, y + yy * s, z, 0.13 * s, 0.13 * s, 0.07 * s, 7, M('#2a1608'), { cast: false });
    box(x, y + 0.7 * s, z, 0.025, 2.5, 0.025, M('#1a0e06'), { cast: false });
    halo(x, y + 0.3 * s, z, 2.3 * s, '#ff8a20', 0.55); lamp('#ffa040', 4.5, x, y + 0.3, z + 0.35, false, 7);
  });
  seaWindow(0.9, 1.05, '#2a1608', ['#140c10', '#241418', '#3a2020'], ['#120c10', '#3a2a28', '#c87a30'], '#ffb850');
  fill('#a07860', '#140c06', 0.5); keyLight('#ffcc80', 36, 0.2, 4.4, 1.5); rim('#c86a30', 0.8, 4, 2, -2);
  return { bar: ['8 gold', 'Left', 'Middle', 'Right'] };
}

const setup = { crown, free, reef, lantern }[WHICH]();
if (DREAD) {   // the same table when the dread is high: the warm lights sink and the deep's violet comes up; nothing new is on it
  scene.traverse((o) => {
    if (o.isHemisphereLight) { o.color.set('#7040a0'); o.groundColor.set('#081018'); o.intensity *= 0.8; }
    else if (o.isSpotLight) { o.color.set('#b8c8e8'); o.intensity *= 0.55; }
    else if (o.isPointLight) { o.color.lerp(new THREE.Color('#d040c0'), 0.75); o.intensity *= 0.8; }
    else if (o.isDirectionalLight) o.color.set('#ff30c8');
  });
}

// ---------------------------------------------------------------- the eye, and the ink
const camera = new THREE.PerspectiveCamera(34, W / H, 0.5, 60);
camera.position.set(0, 6.1, 8.0); camera.lookAt(0, 0.35, -0.6); camera.layers.enable(1);

const renderer = new THREE.WebGLRenderer({ antialias: false, preserveDrawingBuffer: true });
renderer.setPixelRatio(1); renderer.setSize(W, H, false);
renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.BasicShadowMap;   // hard-edged shadows: sharp, not soft
document.getElementById('stage').prepend(renderer.domElement);

const target = (o) => new THREE.WebGLRenderTarget(W, H, { minFilter: THREE.NearestFilter, magFilter: THREE.NearestFilter, ...o });
const colorRT = target({ type: THREE.HalfFloatType }), normalRT = target({ depthTexture: new THREE.DepthTexture(W, H) });
const normalMat = new THREE.MeshNormalMaterial({ flatShading: true });
const post = new THREE.ShaderMaterial({
  uniforms: { tColor: { value: colorRT.texture }, tNormal: { value: normalRT.texture }, tDepth: { value: normalRT.depthTexture }, near: { value: camera.near }, far: { value: camera.far }, dread: { value: DREAD ? 1 : 0 } },
  vertexShader: 'varying vec2 vUv; void main() { vUv = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }',
  fragmentShader: `
    uniform sampler2D tColor, tNormal, tDepth; uniform float near, far, dread; varying vec2 vUv;
    float dist(vec2 p) { float z = texture2D(tDepth, p).x * 2.0 - 1.0; return 2.0 * near * far / (far + near - z * (far - near)); }
    float bayer(vec2 p) { int x = int(mod(p.x, 4.0)), y = int(mod(p.y, 4.0));
      int m[16] = int[16](0,8,2,10,12,4,14,6,3,11,1,9,15,7,13,5); return (float(m[y * 4 + x]) + 0.5) / 16.0; }
    void main() {
      vec2 t = vec2(1.0 / ${W}.0, 1.0 / ${H}.0);
      vec3 c = texture2D(tColor, vUv).rgb;
      c = c / (1.0 + max(c - 0.8, 0.0) * 0.9);                 // the brightest roll off, they do not blow out
      c = pow(max(c, 0.0), vec3(1.0 / 2.2));
      float d = dist(vUv), ink = 0.0, lit = 0.0;
      vec3 n = texture2D(tNormal, vUv).rgb;
      for (int i = 0; i < 4; i++) {
        vec2 o = i == 0 ? vec2(t.x, 0.0) : i == 1 ? vec2(-t.x, 0.0) : i == 2 ? vec2(0.0, t.y) : vec2(0.0, -t.y);
        float dd = dist(vUv + o) - d;
        if (dd > 0.035 * d) ink = 1.0;                           // the near side of a step: an inked edge
        else if (abs(dd) < 0.012 * d && distance(texture2D(tNormal, vUv + o).rgb, n) > 0.28 && (i == 1 || i == 2)) lit = 1.0;   // a fold: a bright edge
      }
      c = mix(c, c * 1.35 + 0.035, lit * (1.0 - ink));
      c = mix(c, c * vec3(0.22, 0.17, 0.2), ink);
      vec2 q = (vUv - 0.5) * vec2(1.15, 1.3);
      c *= 1.0 - smoothstep(0.28, 0.82, dot(q, q) * 1.5) * 0.72;   // the corners fall into shadow
      if (dread > 0.5) c = mix(vec3(dot(c, vec3(0.3, 0.55, 0.15))), c, 0.75);
      c = floor(c * 20.0 + bayer(gl_FragCoord.xy)) / 20.0;
      gl_FragColor = vec4(c, 1.0);
    }`,
});
const quad = new THREE.Scene(); quad.add(new THREE.Mesh(new THREE.PlaneGeometry(2, 2), post));
const flat = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);

function draw() {
  renderer.setRenderTarget(colorRT); renderer.setClearColor(0x0a0604); renderer.render(scene, camera);
  camera.layers.disable(1); scene.overrideMaterial = normalMat; renderer.setRenderTarget(normalRT); renderer.render(scene, camera); scene.overrideMaterial = null; camera.layers.enable(1);
  renderer.setRenderTarget(null); renderer.render(quad, flat);
}
document.getElementById('bar').innerHTML = setup.bar.map((s, i) => (i === 0 ? `<span>${s}</span>` : `<b class="${i === 1 ? 'on' : ''}">${s}</b>`)).join('');
document.fonts.load("32px 'DotGothic16'").then(() => { draw(); window.__ready = true; });
