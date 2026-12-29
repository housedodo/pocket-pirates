// The decoupled scene: sandbarGroup (stands still), shackGroup, towerGroup (real geometry under y = 0, not a reflection) and the
// skiffs, plus the flat Gull, the flat sky and the flat water. Each variant is a group with its own materials, so it can be given
// its slice of the dither as one thing. Shapes are traced from the owner's pictures; U and V are their pixels in world units.
import * as THREE from 'three';
import { HUT, COL } from './params.js';
import { flat, col, BAYER } from './material.js';

const U = 0.1155;    // above the water, at the island's distance from the eye
const V = 0.0847;    // under it: the tower stands at the near shore, nearer the eye
const rad = Math.PI / 180;

/** a variant: a group that hands out flat materials by colour, and can be shown as a slice of the dither */
function variant(name) {
  const g = new THREE.Group(), mats = new Map();
  g.name = name;
  g.userData = {
    mat: (hex) => { let m = mats.get(hex); if (!m) mats.set(hex, m = flat(hex)); return m; },
    mats,
    slice: (lo, hi) => { g.visible = hi - lo > 0.01; for (const m of mats.values()) { m.uniforms.uLo.value = lo; m.uniforms.uHi.value = hi; } for (const c of g.children) c.userData.slice?.(lo, hi); },
  };
  return g;
}
const add = (g, geo, hex, order) => { const m = new THREE.Mesh(geo, g.userData.mat(hex)); m.frustumCulled = false; if (order != null) m.renderOrder = order; g.add(m); return m; };
/** a box by its corners; faces may each have a colour: [+x, -x, +y, -y, +z, -z] */
function box(g, x0, y0, z0, x1, y1, z1, hex) {
  const geo = new THREE.BoxGeometry(x1 - x0, y1 - y0, z1 - z0);
  const m = add(g, geo, Array.isArray(hex) ? hex[0] : hex);
  if (Array.isArray(hex)) m.material = hex.map((h) => g.userData.mat(h));
  m.position.set((x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2);
  return m;
}
/** a square timber from a to b */
function beam(g, a, b, w, hex) {
  const A = new THREE.Vector3(...a), B = new THREE.Vector3(...b), d = B.clone().sub(A);
  const m = add(g, new THREE.BoxGeometry(w, d.length(), w), hex);
  m.position.copy(A).addScaledVector(d, 0.5);
  m.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.normalize());
  return m;
}
/** a flat polygon from points (triangle fan) */
function poly(g, pts, hex) {
  const p = [];
  for (let i = 1; i < pts.length - 1; i++) p.push(...pts[0], ...pts[i], ...pts[i + 1]);
  const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.Float32BufferAttribute(p, 3));
  return add(g, geo, hex);
}

// ---------------------------------------------------------------- the sandbar: the one thing that never changes
function sandbar() {
  const g = variant('sandbarGroup'), rim = [];
  for (let i = 0; i < 40; i++) {
    const a = i / 40 * Math.PI * 2, k = 1 + 0.05 * Math.sin(a * 5 + 1) + 0.035 * Math.sin(a * 11);
    rim.push([Math.cos(a) * 48 * k, 0.16, Math.sin(a) * 31 * k]);
  }
  poly(g, [[0, 0.16, 0], ...rim, rim[0]], COL.sand);
  // tufts of sage
  let s = 7; const R = () => (s = (s * 16807) % 2147483647) / 2147483647;
  for (const [cx, cz, n] of [[-19, 6, 6], [-13, 11, 10], [-4, -12, 7], [1, 15, 9], [12, 9, 11], [18, 3, 8], [23, 7, 5], [8, -16, 8], [-16, -10, 6]]) {
    for (let i = 0; i < n; i++) {
      const x = cx + (R() - 0.5) * 7, z = cz + (R() - 0.5) * 4, h = 0.7 + R() * 1.3, t = R() * 3.14, wx = Math.cos(t) * 0.45, wz = Math.sin(t) * 0.45;
      poly(g, [[x - wx, 0.17, z - wz], [x + wx, 0.17, z + wz], [x + (R() - 0.5), 0.17 + h, z]], COL.grass);
    }
  }
  return g;
}

// ---------------------------------------------------------------- the shack on its stilts
const YAW = -35 * rad;   // the house shows its door end to the left and its window side to the right
const DECK = 98 * U;     // height of the gallery floor
function rails(g, half, y, h, hex, t) {
  for (const [x0, z0, x1, z1] of [[-1, 1, 1, 1], [1, 1, 1, -1], [1, -1, -1, -1], [-1, -1, -1, 1]]) {
    for (let i = 0; i <= 3; i++) { const k = i / 3, x = (x0 + (x1 - x0) * k) * half, z = (z0 + (z1 - z0) * k) * half; beam(g, [x, y, z], [x, y + h, z], t, hex); }
    for (const f of [0.55, 1]) beam(g, [x0 * half, y + h * f, z0 * half], [x1 * half, y + h * f, z1 * half], t * 0.8, hex);
  }
}
/** legs and braces from y0 to y1, a square of half width a below and b above */
function legs(g, y0, y1, a, b, hex, braceHex, t) {
  const corner = (i, k) => [[-1, 1], [1, 1], [1, -1], [-1, -1]][i % 4].map((c) => c * (a + (b - a) * k));
  const at = (i, k) => { const [x, z] = corner(i, k); return [x, y0 + (y1 - y0) * k, z]; };
  for (let i = 0; i < 4; i++) {
    beam(g, at(i, 0), at(i, 1), t, hex);
    beam(g, at(i, 0.08), at(i + 1, 0.92), t * 0.7, braceHex); beam(g, at(i + 1, 0.08), at(i, 0.92), t * 0.7, braceHex);
    beam(g, at(i, 0.45), at(i + 1, 0.45), t * 0.6, braceHex);
  }
}
/** the stair from the ground up to the gallery, off the door end; broken: its lower steps are not there */
function stair(g, hex, railHex, broken, sy = 1) {
  const foot = [-3.2, 0, 12.5], head = [-3.2, DECK * sy, 5.6];
  const at = (k, dx = 0) => [foot[0] + dx, (foot[1] + (head[1] - foot[1]) * k), foot[2] + (head[2] - foot[2]) * k];
  const from = broken ? 0.45 : 0;
  for (const dx of [-1.3, 1.3]) { beam(g, at(from, dx), at(1, dx), 0.55, railHex); beam(g, [at(from, dx)[0], at(from, dx)[1] + 3 * sy, at(from, dx)[2]], [head[0] + dx, head[1] + 3 * sy, head[2]], 0.34, hex); }
  for (let i = 0; i < 11; i++) { const k = i / 11; if (k < from && !(i === 1)) continue; beam(g, at(k, -1.3), at(k, 1.3), 0.34, hex); }
}
/** front: door and window. back: a blank planked wall and a broken stair */
function shack(back) {
  const g = variant(back ? 'shackBack' : 'shackFront'), body = new THREE.Group();
  body.rotation.y = back ? -YAW : YAW; body.userData.slice = null;
  const s = variant('body'); s.userData.mat = g.userData.mat; body.add(s); g.add(body);
  legs(s, 0, DECK - 0.5, 4.4, 4.0, COL.wood, COL.wood, 0.75);
  box(s, -6.4, DECK - 0.7, -6.4, 6.4, DECK, 6.4, COL.woodDark);
  rails(s, 6.2, DECK, 3.6, COL.wood, 0.42);
  stair(s, COL.wood, COL.woodDark, back);
  // the house: 6 across the gable end, 10 along the ridge
  const top = DECK + 7.3, ridge = top + 3.4;
  box(s, -3, DECK, -5, 3, top, 5, [COL.front, COL.side, COL.roof, COL.woodDark, COL.side, COL.side]);
  for (const z of [5, -5]) poly(s, [[-3, top, z], [3, top, z], [0, ridge, z]], COL.side);
  for (const sd of [-1, 1]) poly(s, [[0, ridge + 0.25, 5.9], [0, ridge + 0.25, -5.9], [sd * 4.1, top - 0.35, -5.9], [sd * 4.1, top - 0.35, 5.9]], sd > 0 ? COL.roof : COL.roofLit);
  for (let i = -4; i <= 4; i += 2) beam(s, [0, ridge + 0.32, i], [4.1, top - 0.28, i], 0.14, COL.woodDark);
  if (back) for (let i = -4; i <= 4; i += 1.4) beam(s, [3.04, DECK, i], [3.04, top, i], 0.1, COL.woodDark);
  else {
    box(s, -1.6, DECK, 4.9, 0.5, DECK + 5.6, 5.12, COL.hole);                 // the door, in the gable end
    box(s, 2.9, DECK + 3.2, -0.2, 3.1, DECK + 6.3, 2.2, COL.hole);            // the window, on the long side
    box(s, 3.05, DECK + 3.9, 0.4, 3.16, DECK + 5.5, 1.6, COL.sky);            // the far window seen through it
  }
  g.userData.body = body;
  const inner = g.userData.slice;
  g.userData.slice = (lo, hi) => { inner(lo, hi); g.visible = hi - lo > 0.01; };
  return g;
}

// ---------------------------------------------------------------- the tower under the water: geometry, not a mirror
const DOWN = (py) => -(py - 399) * V;
/** what every variant shares: the legs, the stair and the gallery, as above but the wrong way up */
function underTop(g, broken) {
  const s = variant('under'); s.userData.mat = g.userData.mat; s.rotation.y = broken ? -YAW : YAW; g.add(s);
  legs(s, DOWN(466), 0, 2.9, 3.1, COL.uWood, COL.uWood, 0.6);
  box(s, -4.9, DOWN(474), -4.9, 4.9, DOWN(466), 4.9, COL.uSide);
  rails(s, 4.7, DOWN(505), DOWN(474) - DOWN(505), COL.uRail, 0.34);
  const k = -0.42, t = new THREE.Group(); t.scale.set(0.75, k, 0.75); s.add(t);
  const st = variant('stair'); st.userData.mat = g.userData.mat; t.add(st); stair(st, COL.uWood, COL.uWood, broken);
}
/** the house going down. lit: the amber in its windows (a separate mix, so only they change) */
function woodTower() {
  const g = variant('invertedWoodTower');
  underTop(g, false);
  const s = variant('shaft'); s.userData.mat = g.userData.mat; s.rotation.y = YAW; g.add(s);
  const top = DOWN(505), foot = DOWN(720);
  box(s, -3.1, foot, -3.1, 3.1, top, 3.1, [COL.uFront, COL.uSide, COL.uSide, COL.uSide, COL.uSide, COL.uSide]);
  const tip = [0, DOWN(772), 0], c = [[-3.7, foot, 3.7], [3.7, foot, 3.7], [3.7, foot, -3.7], [-3.7, foot, -3.7]];
  [COL.uSide, COL.uFront, COL.uSide, COL.uSide].forEach((h, i) => poly(s, [c[i], c[(i + 1) % 4], tip], h));
  poly(s, c, COL.uSide);
  const windows = [];
  for (let row = 0; row < 4; row++) {
    const y = DOWN(532 + row * 51);
    for (const z of [1.2, -1.4]) windows.push(box(s, 3.02, y - 1, z - 0.45, 3.14, y + 1, z + 0.45, COL.uHole));
    windows.push(box(s, -1, y - 1.1, 3.02, -0.55, y + 0.3, 3.14, COL.uHole));
  }
  const lamp = new THREE.ShaderMaterial().copy(g.userData.mat(COL.uHole));
  lamp.uniforms = { ...g.userData.mat(COL.uHole).uniforms, uCol: { value: col(COL.uHole) }, uCol2: { value: col(COL.amber) }, uMix: { value: 0 }, uLo: { value: 0 }, uHi: { value: 1 } };
  g.userData.mats.set('lamp', lamp);
  for (const w of windows) w.material = lamp;
  g.userData.lamp = lamp;
  return g;
}
/** the other thing that is down there, from the north: a stone lighthouse, upright, its lantern at the bottom */
function lighthouse() {
  const g = variant('sinkingStoneLighthouse');
  underTop(g, true);
  const s = variant('spire'); s.userData.mat = g.userData.mat; s.rotation.y = 22.5 * rad; g.add(s);
  const ring = (y0, y1, r0, r1, hex) => { const m = add(s, new THREE.CylinderGeometry(r1, r0, y1 - y0, 8).toNonIndexed(), hex); m.position.y = (y0 + y1) / 2; return m; };
  // eight faces in three tones, as the picture shades it
  const faces = (y0, y1, r0, r1) => {
    for (let i = 0; i < 8; i++) {
      const a = i / 8 * Math.PI * 2, b = (i + 1) / 8 * Math.PI * 2, P = (t, r, y) => [Math.sin(t) * r, y, Math.cos(t) * r];
      poly(s, [P(a, r0, y0), P(b, r0, y0), P(b, r1, y1), P(a, r1, y1)], [COL.uFront, COL.stone, COL.uFront, COL.stoneDark, COL.stoneDark, COL.uSide, COL.stoneDark, COL.uFront][i]);
    }
  };
  faces(DOWN(660), DOWN(505), 3.5, 3.0);
  faces(DOWN(752), DOWN(668), 3.9, 3.6);
  ring(DOWN(548), DOWN(538), 3.55, 3.55, COL.stoneBand); ring(DOWN(668), DOWN(656), 4.1, 4.1, COL.stoneBand);
  ring(DOWN(704), DOWN(690), 4.6, 3.8, COL.stone); ring(DOWN(712), DOWN(704), 5, 5, COL.stoneDark);
  ring(DOWN(760), DOWN(718), 2.6, 2.6, COL.uHole);
  for (let i = 0; i < 8; i++) { const a = i / 8 * Math.PI * 2; beam(s, [Math.sin(a) * 2.7, DOWN(760), Math.cos(a) * 2.7], [Math.sin(a) * 2.7, DOWN(712), Math.cos(a) * 2.7], 0.3, COL.stoneBand); }
  const turn = variant('windows'); turn.userData.mat = g.userData.mat; turn.rotation.y = -22.5 * rad; s.add(turn);
  for (const [py, x] of [[574, 1.3], [616, -1.6], [644, 1.2]]) { box(turn, x - 0.6, DOWN(py) - 1.1, 3.0, x + 0.6, DOWN(py) + 1.1, 3.35, COL.stoneBand); box(turn, x - 0.35, DOWN(py) - 0.85, 3.3, x + 0.35, DOWN(py) + 0.85, 3.45, COL.uHole); }
  return g;
}

// ---------------------------------------------------------------- the skiff and its rope, as seen on the viewer's right or left
function skiff(left) {
  const g = variant(left ? 'skiffLeft' : 'skiffRight'), sx = left ? -1 : 1;
  const hull = variant('hull'); hull.userData.mat = g.userData.mat; hull.position.set(left ? -29 : 20.5, 0, left ? 25 : 27); g.add(hull);
  const P = (x, y, z) => [x * sx, y, z];
  const gun = [P(-7.2, 1.9, 0), P(-3.5, 1.3, 2.3), P(4.5, 1.3, 2.3), P(7, 1.6, 1.7), P(7, 1.6, -1.7), P(4.5, 1.3, -2.3), P(-3.5, 1.3, -2.3)];
  const keel = [P(-6, 0.2, 0), P(-3, 0.05, 1.3), P(4, 0.05, 1.3), P(6.2, 0.2, 1), P(6.2, 0.2, -1), P(4, 0.05, -1.3), P(-3, 0.05, -1.3)];
  for (let i = 0; i < 7; i++) { const j = (i + 1) % 7; poly(hull, [gun[i], gun[j], keel[j], keel[i]], i < 2 ? COL.hull : i === 3 ? COL.front : COL.woodDark); }
  poly(hull, gun.map(([x, y, z]) => [x * 0.86, y + 0.02, z * 0.72]), COL.hullDark);
  poly(hull, gun.map(([x, y, z]) => [x, -y * 0.9, z + 0.4]), COL.shadow);
  const rope = variant('rope'); rope.userData.mat = g.userData.mat; g.add(rope);
  const a = left ? [-22.5, 1.5, 25] : [13.5, 1.5, 27], b = left ? [-18, 0.3, 24] : [6, 0.3, 27.5], mid = [(a[0] + b[0]) / 2, 0.25, (a[2] + b[2]) / 2 + 1];
  beam(rope, a, mid, 0.16, COL.rope); beam(rope, mid, b, 0.16, COL.rope);
  g.userData.hull = hull; g.userData.rope = rope;
  return g;
}

// ---------------------------------------------------------------- the Gull, as this place draws her
function gull() {
  const g = variant('flatGull');
  const gun = [[0, 1.5, -4.4], [1.5, 1.1, -2], [1.6, 1.1, 2.4], [1.1, 1.6, 3.8], [-1.1, 1.6, 3.8], [-1.6, 1.1, 2.4], [-1.5, 1.1, -2]];
  const keel = gun.map(([x, , z]) => [x * 0.55, 0, z * 0.84]);
  for (let i = 0; i < 7; i++) { const j = (i + 1) % 7; poly(g, [gun[i], gun[j], keel[j], keel[i]], i < 3 ? COL.hull : COL.front); }
  poly(g, gun, COL.woodDark);
  beam(g, [0, 1, 0.2], [0, 9, 0.2], 0.35, COL.woodDark);
  poly(g, [[-2.6, 8, -0.4], [2.6, 8, -0.4], [2.2, 3, -0.9], [-2.2, 3, -0.9]], COL.sail);
  poly(g, [[0, 6.5, -0.2], [0, 2, -3.6], [0, 1.9, -0.3]], COL.sailShade);
  poly(g, [[0, 9.4, 0.2], [0, 8.7, 1.8], [0, 8.4, 0.2]], COL.hullDark);
  return g;
}

// ---------------------------------------------------------------- the sky and the water of the place
function world() {
  const sky = variant('flatSky'), water = variant('flatWater');
  add(sky, new THREE.SphereGeometry(440, 32, 8, 0, Math.PI * 2, 0, Math.PI / 2 + 0.02), COL.sky, -12);
  // the water: one flat colour and the line in it, given by world direction from the island
  const mat = new THREE.ShaderMaterial({
    depthWrite: false,   // so that what is under it is simply there
    uniforms: { uSea: { value: col(COL.sea) }, uSeam: { value: col(COL.seam) }, uC: { value: new THREE.Vector2() }, uDir: { value: new THREE.Vector2(-1, 0) }, uW: { value: new THREE.Vector2(HUT.seamWidth, HUT.seamSpread) }, uStrength: { value: 0 }, uLo: { value: 0 }, uHi: { value: 1 } },
    vertexShader: 'varying vec3 vW; void main(){ vec4 w = modelMatrix * vec4(position, 1.0); vW = w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }',
    fragmentShader: /* glsl */`uniform vec3 uSea, uSeam; uniform vec2 uC, uDir, uW; uniform float uStrength, uLo, uHi; varying vec3 vW; ${BAYER}
      void main(){ float t = hb4(gl_FragCoord.xy); if (t < uLo || t >= uHi) discard;
        vec2 p = vW.xz - uC; float along = dot(p, uDir), across = abs(p.x * uDir.y - p.y * uDir.x);
        float line = step(26.0, along) * step(across, uW.x + uW.y * along);
        gl_FragColor = vec4(mix(uSea, uSeam, line * uStrength), 1.0); }`,
  });
  const plane = new THREE.Mesh(new THREE.CircleGeometry(442, 48).rotateX(-Math.PI / 2), mat);
  plane.frustumCulled = false; plane.renderOrder = -10; plane.position.y = 0.04; water.add(plane);
  water.userData.mats.set('water', mat);
  water.userData.mat2 = mat;
  return { sky, water };
}

export function buildHut() {
  const root = new THREE.Group(), sandbarGroup = sandbar(), shackGroup = new THREE.Group(), towerGroup = new THREE.Group(), boats = new THREE.Group();
  shackGroup.name = 'shackGroup'; towerGroup.name = 'towerGroup'; boats.name = 'skiffProp';
  // shack: front, its mirror image (east), and the back (north)
  const front = shack(false), mirrored = shack(false), back = shack(true);
  mirrored.scale.x = -1;
  shackGroup.add(front, mirrored, back);
  // tower: the wood house, its mirror, the lighthouse, and the second one
  const wood = woodTower(), woodE = woodTower(), stone = lighthouse(), clone = woodTower();
  woodE.scale.x = -1;
  towerGroup.add(wood, woodE, stone, clone);
  const right = skiff(false), left = skiff(true);
  boats.add(right, left);
  const { sky, water } = world(), flatGull = gull();
  root.add(sandbarGroup, shackGroup, towerGroup, boats);
  root.visible = false;
  // layer 6 is this place alone: when the picture is whole the eye sees nothing else, no foam, bird or rain of the game's
  for (const o of [root, sky, water, flatGull]) o.traverse((c) => c.layers.enable(6));
  return { root, sandbarGroup, shackGroup, towerGroup, boats, front, mirrored, back, wood, woodE, stone, clone, right, left, sky, water, flatGull };
}
