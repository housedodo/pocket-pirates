// The Edge's look (systems/edge.js plays it). Since 2026-12-10 (owner: "less blocky and like a big hole that needs at least a
// minute to reach from one end to the other; it shouldn't be endless; the objects in the background should look uncanny, weird
// in orientation and shape, but also shine red dots like eyes from time to time") the Edge is a round hole in the sea, R units
// across its radius (edge.js EDGE.HOLE_R): the sea rolls over its rim on every side in one smooth curve and falls into the dark.
// Its far side is always in view, so it is finite: a black bowl under a fogged far rim. Out of it, and over it, stand things far
// too big, none of them the right way up; now and then a pair of red points opens in them, or in the dark of the wall, and shuts.
// Local frame: the hole's middle is the origin; the ship meets the rim at +z (0, 0, R); angles (phi) are measured from +z towards
// +x, so a thing at phi = PI is straight across the hole from where the rim was met.
// Each thing is its own mesh (or meshes sharing one material), so the sequence can bring it out of the dark as the ship goes round.
import * as THREE from 'three';
import { Builder } from '../builder.js';
import { TILE } from '../textures.js';
import { mats, psxMaterial } from '../psx.js';
import { mulberry32 } from '../util.js';

const VOID = '#07050c', STONE = ['#5a5266', '#4a4458', '#6a6070', '#3c3848'], RED = '#ff2a12', HALO = '#4a0703';
const PI = Math.PI;
/** where each thing stands: [phi, rho as a part of R, y]; how big (times its built size); and its turn [rx, ry, rz]. Nothing is
 *  upright: the hooded one has its back to the rim and its hood turned round; the head is upside down; the tower comes out of the
 *  far wall sideways; the pillars lean every way; the arches lie on their sides and on their heads; the ring, the turning stair and
 *  the hanging steps stand on nothing. */
export const THINGS = {
  hood:    { at: [PI, 0.34, -150], size: 3.0, rot: [0, PI + 0.25, 0.2] },
  ring:    { at: [PI + 0.5, 0.45, 170], size: 1, rot: [1.05, 0.4, 0.5] },
  head:    { at: [PI + 0.95, 0.52, -70], size: 3.0, rot: [PI - 0.4, 0.5, 0.35] },
  pillars: { at: [PI + 1.85, 0.72, -130], size: 2.6 },
  stair:   { at: [PI + 2.75, 0.55, 90], size: 1, rot: [0.2, 0, 1.35] },
  steps:   { at: [0.65, 0.5, 210], size: 1, rot: [PI + 0.12, 0.3, 0.1] },
  arches:  { at: [PI - 1.75, 0.6, -60], size: 3.0, rot: [0, 0.7, 0] },
  tower:   { at: [PI - 0.95, 0.97, -200], size: 1.3 },
};
export const PILLARS = 6;   // a seventh stands further on, for the second look
const pillarPhi = (i) => THINGS.pillars.at[0] - 0.22 + i * 0.12;
const SINK = { hood: [-60, 60], head: [60, -40], tower: [-30, 90], pillars: [-30, 40], arches: [-50, 30] };   // black below the first, whole above the second (built units; the head is on its head, so the other way)

const polar = (phi, rho) => [Math.sin(phi) * rho, Math.cos(phi) * rho];

/** the rim and the wall of the hole. near: the top of the rim (fogged like the sea); dark: the wall below it and the floor far
 *  down (unfogged). One smooth roll over the rim in many thin rings, threads of white water down it, a haze of spray. */
const SEG = 192;
function hole(near, dark, rng, R) {
  const N = 22, prof = [];
  for (let i = 0; i <= N; i++) {   // a smooth roll over: flat, then curving down, steeper and steeper
    const t = i / N, inward = 6.6 * Math.sin(t * PI / 2) ** 0.8, y = 0.25 - 175 * t ** 2.3;
    const c = ['#eef8f4', '#dcefea', '#bfe2dc', '#96cbc4', '#6aa7a6', '#467f86', '#2e5e68', '#1e4450', '#14303a', '#0d2028', '#09141a', VOID][Math.min(11, Math.floor(Math.max(0, -y) / 6))];   // pale only at the top: by 60 down it is the dark
    prof.push([R - inward, y, c]);
  }
  for (let k = 1; k <= 6; k++) prof.push([R - 6.6 - k * 6, -175 - k * 160, VOID]);   // on down, narrowing a little: no foot to it
  const ring = (b, r0, y0, r1, y1, col, tile) => {
    for (let s = 0; s < SEG; s++) {
      const a0 = (s / SEG) * 2 * PI, a1 = ((s + 1) / SEG) * 2 * PI;
      const p = [[Math.sin(a0) * r0, y0, Math.cos(a0) * r0], [Math.sin(a1) * r0, y0, Math.cos(a1) * r0], [Math.sin(a1) * r1, y1, Math.cos(a1) * r1], [Math.sin(a0) * r1, y1, Math.cos(a0) * r1]];
      b.quad(p[0], p[1], p[2], p[3], col, tile); b.quad(p[1], p[0], p[3], p[2], col, tile);
    }
  };
  for (let i = 0; i < prof.length - 1; i++) {
    const [r0, y0, c0] = prof[i], [r1, y1] = prof[i + 1];
    ring(y1 > -3 ? near : dark, r0, y0, r1, y1, c0, c0 === VOID ? TILE.void : TILE.white);   // below the very top unfogged: the far rim shows as a pale band over the black
  }
  const floorY = prof[prof.length - 1][1], floorR = prof[prof.length - 1][0];
  for (let s = 0; s < 48; s++) { const a0 = (s / 48) * 2 * PI, a1 = ((s + 1) / 48) * 2 * PI; dark.tri([0, floorY, 0], [Math.sin(a1) * floorR, floorY, Math.cos(a1) * floorR], [Math.sin(a0) * floorR, floorY, Math.cos(a0) * floorR], VOID, TILE.void); }
  const face = (y) => { let i = 0; while (i < N - 1 && prof[i + 1][1] > y) i++; const [r0, y0] = prof[i], [r1, y1] = prof[i + 1]; return r0 + (r1 - r0) * ((y - y0) / (y1 - y0 || 1)); };
  // the builder's own turn: ry = a puts its x along the rim and its z straight out from the middle at angle a
  for (let a = 0; a < 2 * PI; a += (2.6 + rng() * 3.2) / R) {   // thin threads of white water riding down the face
    const top = -0.5 - rng() * 3, l = 6 + rng() * 26, y = top - l;
    near.push(0, 0, 0, a); near.box(0, y, face(top - l / 2) - 0.12, 0.12 + rng() * 0.12, l, 0.06, rng() < 0.5 ? '#f4fbf8' : '#cfe8e2', TILE.white); near.pop();
  }
  for (let a = 0; a < 2 * PI; a += (5 + rng() * 7) / R) {   // a fine haze of spray, darker as it goes down
    const y = -16 - rng() * 70, k = Math.min(2, Math.floor((-y - 16) / 26));
    dark.push(0, 0, 0, a + (rng() - 0.5) * 0.004); dark.box(0, y, face(y) - 1.5 - rng() * 2.5, 0.18, 3 + rng() * 5, 0.1, ['#9fb8b6', '#4a6266', '#1e2a2e'][k], TILE.white); dark.pop();
  }
}

/** each thing goes black from the bottom up: below y0 it is the dark itself, above y1 its own colour (built units) */
const VOID_RGB = [0x07 / 255, 0x05 / 255, 0x0c / 255];
function sinkFade(geo, y0, y1) {
  const P = geo.attributes.position;
  for (const name of ['color', 'colorB']) {
    const C = geo.attributes[name]; if (!C) continue;
    for (let i = 0; i < P.count; i++) {
      const t = Math.min(1, Math.max(0, (P.getY(i) - y0) / (y1 - y0))), k = t * t * (3 - 2 * t);
      C.setXYZ(i, VOID_RGB[0] + (C.getX(i) - VOID_RGB[0]) * k, VOID_RGB[1] + (C.getY(i) - VOID_RGB[1]) * k, VOID_RGB[2] + (C.getZ(i) - VOID_RGB[2]) * k);
    }
    C.needsUpdate = true;
  }
  return geo;
}
function sinkTo(b, w, col) {   // a column of the dark under a thing: it has no bottom, it fades into black
  const C = [col, col, '#3a3442', '#2a2632', '#1c1824', '#120f18', '#0b0910', VOID];
  for (let i = 0; i < 16; i++) b.cyl(0, -15 - i * 15, 0, w * (1 + (i + 1) * 0.05), w * (1 + i * 0.05), 15, 10, C[Math.min(C.length - 1, i >> 1)], TILE.stone, false);
}

// ---- red points: a pair, set in a builder of its own so each pair can open and shut by itself (unlit, no grime: a flat red)
// The points (b) and their halos (b.halo) are two meshes: the halo stays, the points move inside it, so the eyes look about.
const eyeB = () => { const b = new Builder(), h = new Builder(); b.grime = h.grime = 0; b.ambient = h.ambient = 1; b.halo = h; return b; };
const EYE_K = 2.0;   // they must read from across the hole, 800 off: a point there is a few pixels at most
function pair(b, x, y, z, sep, w, h) {
  sep *= EYE_K; w *= EYE_K; h *= EYE_K;
  for (const sx of [-1, 1]) { b.halo.box(x + sx * sep / 2, y, z - 0.2, w * 1.8, h * 2, 0.2, HALO, TILE.white); b.box(x + sx * sep / 2, y, z, w, h, 0.4, RED, TILE.white); }   // a dim halo, and the point
  // which way is across and which up for this pair, in the builder's own frame (its turn and scale), and how far a point may wander
  const m = b.m.elements; b.look = { r: [m[0], m[1], m[2]], u: [m[4], m[5], m[6]], mx: w * 0.34, my: h * 0.3 };
}

function hood(b, eye) {   // the hooded one, built facing +z; its hood is turned round to face -z: it stands with its back to you, and looks
  sinkTo(b, 30, STONE[1]);
  b.cyl(0, 0, 0, 27, 13, 92, 12, STONE[1], TILE.stone);
  b.box(0, 60, 11, 26, 11, 12, STONE[0], TILE.stone);      // the hands, folded in front, away from you
  b.cyl(0, 90, 0, 13, 9, 12, 10, STONE[2], TILE.stone);
  b.push(0, 0, 0, PI);
  b.blob(0, 112, 3, 12, 19, 15, STONE[3], TILE.stone, 0.12, 5);
  b.push(0, 124, 9, 0, 1, 1, 1, -0.6, 0); b.box(0, 0, 0, 14, 10, 12, STONE[3], TILE.stone); b.pop();
  b.blob(0, 107, 12, 7, 11, 6, VOID, TILE.void, 0.05, 6);   // and nothing in it
  b.pop();
  eye.push(0, 0, 0, PI); pair(eye, 0, 40, 21.6, 10, 3, 1.6); eye.pop();   // two points low in the back of the robe, never in the hood
}
function head(b) {   // a head, built upright facing +z; THINGS turns it on its head
  b.blob(0, 0, 0, 40, 52, 38, STONE[2], TILE.stone, 0.1, 9);
  b.box(0, 8, 36, 44, 5, 6, STONE[3], TILE.stone);    // brow
  b.box(0, -24, 36, 18, 3, 4, VOID, TILE.void);       // the mouth, a line
}
function socket(b, open) {   // one eye open (a black hollow), the other a closed line; open: -1 or 1
  b.box(open * 14, -2, 37, 14, 9, 3, VOID, TILE.void);
  b.box(-open * 14, -2, 37, 12, 1.5, 3, STONE[3], TILE.stone);
}
/** the tower built at the wrong angles: storeys turned and leaning, windows far too small, a few of them red points. Returns the
 *  storeys, the spire on them, and one more storey with its spire (shown only on a second look) */
function tower(base, spire, more, eyes, rng) {
  sinkTo(base, 26, STONE[3]);
  let y = 0, lean = 0, w = 30;
  const storey = (b, i) => {
    const h = 18 + rng() * 10; lean += (rng() - 0.35) * 0.14;
    b.push(Math.sin(lean) * y * 0.4, y, 0, i * 0.37, 1, 1, 1, 0, lean);
    b.cyl(0, 0, 0, w * 0.62, w * 0.58, h, 8, STONE[i % 4], TILE.stone);
    for (let k = 0; k < 5; k++) { const a = rng() * 2 * PI; b.push(0, 0, 0, a); b.box(0, 3 + rng() * (h - 6), w * 0.6, 0.9, 1.3, 0.3, VOID, TILE.void); b.pop(); }
    if (i % 4 === 2 && eyes) { const eb = eyeB(); eyes.push(eb); eb.push(Math.sin(lean) * y * 0.4, y, 0, i * 0.37, 1, 1, 1, 0, lean); pair(eb, 0, h * 0.5, w * 0.6 + 0.3, 7, 2.6, 1.5); eb.pop(); }
    b.pop(); y += h; w *= 0.9;
  };
  for (let i = 0; i < 13; i++) storey(base, i);
  spire.cyl(Math.sin(lean) * y * 0.4, y, 0, 3, 0.1, 30, 6, STONE[0], TILE.stone);
  storey(more, 13);
  more.cyl(Math.sin(lean) * y * 0.4, y, 0, 3, 0.1, 30, 6, STONE[0], TILE.stone);
}
function pillar(b, i) {   // built at the size the first one has; the sequence scales each with its distance, so none gets smaller
  sinkTo(b, 6, STONE[2]);
  b.cyl(0, 0, 0, 5, 4.4, 110, 10, STONE[(i + 2) % 4], TILE.stone);
  b.box(0, 110, 0, 14, 4, 14, STONE[3], TILE.stone);
}
function arch(b) {   // one arch, its legs half sunk in the dark
  b.box(-16, -40, 0, 6, 120, 6, STONE[1], TILE.stone); b.box(16, -40, 0, 6, 120, 6, STONE[1], TILE.stone); b.box(0, 24, 0, 40, 8, 7, STONE[0], TILE.stone);
}
function ring(b, eye) {   // a ring of stone on nothing, wider than the hooded one is tall, turned so it is never quite round
  const N = 28, R = 95;
  for (let i = 0; i < N; i++) { const a = (i / N) * 2 * PI; b.push(Math.cos(a) * R, Math.sin(a) * R, 0, 0, 1, 1, 1, 0, a); b.box(0, 0, 0, 13 + (i % 3), 2 * PI * R / N + 2, 11, STONE[i % 4], TILE.stone); b.pop(); }
  pair(eye, 0, 0, 0, 18, 5, 2.8);   // and in its middle, nothing; now and then two points
}
function stair(b, eye) {   // a stair that turns as it climbs, its treads hanging off a post that is not there
  for (let i = 0; i < 26; i++) { b.push(0, i * 7, 0, i * 0.42); b.box(22, 0, 0, 40, 3, 10, STONE[i % 4], TILE.stone); b.pop(); }
  eye.push(0, 26 * 7, 0, 26 * 0.42); pair(eye, 40, 6, 5.3, 8, 3, 1.7); eye.pop();   // at the top tread
}
function steps(b, eye) {   // a stepped mound hanging point down: each step smaller than the last
  for (let i = 0; i < 9; i++) { const w = 120 - i * 13; b.box(0, i * 10, 0, w, 10, w, STONE[i % 4], TILE.stone); }
  b.box(0, 40, 61, 16, 10, 2, VOID, TILE.void); pair(eye, 0, 40, 62.2, 9, 3.4, 1.9);   // a door in it, and in the door
}

/** red points in the dark of the wall, round the hole at different depths: [phi, depth] */
const WALL_EYES = Array.from({ length: 18 }, (_, i) => { const r = mulberry32(900 + i); return [i * (2 * PI / 18) + r() * 0.25, -40 - r() * 220]; });

/** build it with the hole's middle at (x, z), turned by ry (the group's rotation.y). R: the hole's radius.
 *  Returns { g, near, dark, things: { name: { meshes, at:[x,z], phi } }, eyes: [{ mesh, thing, ... }] };
 *  every far material starts invisible (opacity 0). */
export function buildEdgeWorld(scene, x, z, ry, R) {
  const rng = mulberry32(4 * 97 + 5), g = new THREE.Group(); g.position.set(x, 0, z); g.rotation.y = ry;
  const farMat = () => { const m = psxMaterial({ map: mats.props.map, vertexColors: true, fog: false, side: THREE.DoubleSide, key: 'Edge', transparent: true }); m.opacity = 0; return m; };
  const eyeMat = () => { const m = psxMaterial({ map: mats.props.map, vertexColors: true, fog: false, side: THREE.DoubleSide, key: 'EdgeEye', transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
    fragmentColor: { head: '', body: 'diffuseColor.rgb /= max(uLight, 0.05);' } }); m.opacity = 0; return m; };   // as bright by night as by day, like the lamps
  const place = (m, k, phi = THINGS[k].at[0]) => {
    const T = THINGS[k], [px, pz] = polar(phi, T.at[1] * R);
    m.position.set(px, T.at[2], pz); m.scale.setScalar(T.size); m.userData.size = T.size;
    if (T.rot) m.rotation.set(T.rot[0], T.rot[1], T.rot[2], 'YXZ');
    return [px, pz];
  };
  const mesh = (b, mat, k, order = 2, phi) => {
    const geo = b.geometry(); if (SINK[k]) sinkFade(geo, SINK[k][0], SINK[k][1]);
    const m = new THREE.Mesh(geo, mat); if (k) place(m, k, phi); m.renderOrder = order; g.add(m); return m;
  };
  const nb = new Builder(), db = new Builder(); hole(nb, db, rng, R);
  const near = new THREE.Mesh(nb.geometry(), mats.props); near.renderOrder = 1; g.add(near);
  const dark = new THREE.Mesh(db.geometry(), farMat()); dark.renderOrder = 1; g.add(dark);
  const things = {}, eyes = [];
  const thing = (k, meshes, extra = {}) => { const phi = THINGS[k].at[0]; things[k] = { meshes, at: polar(phi, THINGS[k].at[1] * R), phi, ...extra }; return things[k]; };
  const eyesOf = (k, b, follow) => {
    if (b.empty) return null; const mat = eyeMat(), m = new THREE.Mesh(b.geometry(), mat), h = new THREE.Mesh(b.halo.geometry(), mat);
    m.renderOrder = 5; h.renderOrder = 4; follow.add(h); follow.add(m);
    const e = { mesh: m, halo: h, look: b.look, thing: k, next: 4 + rng() * 20, t: -1, len: 0, gx: 0, gy: 0, px: 0, py: 0, sacc: 0, fl: 1, flT: 0 }; eyes.push(e); return e; };
  { const b = new Builder(), eb = eyeB(); hood(b, eb); const m = mesh(b, farMat(), 'hood'); thing('hood', [m]); eyesOf('hood', eb, m); }
  { const b = new Builder(), eb = eyeB(); ring(b, eb); const m = mesh(b, farMat(), 'ring'); thing('ring', [m]); eyesOf('ring', eb, m); }
  { const b = new Builder(), a = new Builder(), c = new Builder(), ea = eyeB(), ec = eyeB(); head(b); socket(a, -1); socket(c, 1);
    pair(ea, -14, -2, 38.7, 0.01, 3, 2); pair(ec, 14, -2, 38.7, 0.01, 3, 2);   // a single red point in whichever eye is open
    const mat = farMat(), m = mesh(b, mat, 'head'), e1 = mesh(a, mat, 'head'), e2 = mesh(c, mat, 'head'); e2.visible = false;
    thing('head', [m, e1, e2], { eyes: [e1, e2] }); const p1 = eyesOf('head', ea, e1), p2 = eyesOf('head', ec, e2); things.head.points = [p1, p2]; }
  { const b = new Builder(), s = new Builder(), mo = new Builder(), eb = []; tower(b, s, mo, eb, rng); const mat = farMat();
    const m = mesh(b, mat, 'tower'), sp = mesh(s, mat, 'tower'), more = mesh(mo, mat, 'tower'); more.visible = false;
    // it comes out of the far wall sideways, its top towards the middle and a little up, turned on its own length
    const [px, pz] = polar(THINGS.tower.at[0], THINGS.tower.at[1] * R), dir = new THREE.Vector3(-px, 0, -pz).normalize().multiplyScalar(Math.cos(0.75)).setY(Math.sin(0.75));
    const q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir).multiply(new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 1, 0), 1.9));
    for (const o of [m, sp, more]) o.quaternion.copy(q);
    thing('tower', [m, sp, more], { spire: sp, more }); for (const x of eb) eyesOf('tower', x, m); }
  { const mat = farMat(), ps = [], r = mulberry32(77);
    for (let i = 0; i <= PILLARS; i++) {
      const b = new Builder(); pillar(b, i); const m = mesh(b, mat, 'pillars', 2, pillarPhi(i));
      m.position.y += (r() - 0.5) * 60; m.rotation.set((r() - 0.5) * 0.7, r() * 6.28, (r() - 0.5) * 0.7, 'YXZ');   // each leans its own way
      m.userData.at = [m.position.x, m.position.z]; ps.push(m);
      if (i === 1 || i === 4) { const eb = eyeB(); pair(eb, 0, 96, 5.3, 3, 1.3, 0.8); eyesOf('pillars', eb, m); }
    }
    ps[PILLARS].visible = false;
    thing('pillars', ps, { more: ps[PILLARS] }); }
  { const mat = farMat(), turns = [[0, 0, 0], [0, 0.6, PI / 2], [0.3, -0.4, PI]], ms = [];   // one standing, one on its side, one on its head
    for (let i = 0; i < 3; i++) { const b = new Builder(); arch(b); const m = mesh(b, mat, 'arches', 2, THINGS.arches.at[0] + (i - 1) * 0.16);
      m.rotation.set(turns[i][0], THINGS.arches.rot[1] + turns[i][1], turns[i][2], 'YXZ'); if (i === 2) m.position.y += 140; ms.push(m);
      if (i === 1) { const eb = eyeB(); pair(eb, 0, 4, 3.8, 8, 2.4, 1.4); eyesOf('arches', eb, m); } }
    thing('arches', ms, { last: ms[2] }); }
  { const b = new Builder(), eb = eyeB(); stair(b, eb); const m = mesh(b, farMat(), 'stair'); thing('stair', [m]); eyesOf('stair', eb, m); }
  { const b = new Builder(), eb = eyeB(); steps(b, eb); const m = mesh(b, farMat(), 'steps'); thing('steps', [m]); eyesOf('steps', eb, m); }
  // the wall's own: pairs in the dark of the hole, facing its middle; each belongs to no thing, only to where it is
  for (const [phi, y] of WALL_EYES) {
    const eb = eyeB(), rr = R - 12 + y * 0.035; eb.push(0, 0, 0, phi + PI); pair(eb, 0, y, -rr, 9, 3.2, 1.7); eb.pop();
    const e = eyesOf(null, eb, g); e.phi = phi;
  }
  scene.add(g);
  return { g, near, dark, things, eyes };
}

/** the red points (owner 2026-12-10: "make them flicker and irregular", and look about). Shut most of the time; the wait between
 *  openings is uneven (now a few seconds, now most of a minute, sometimes again at once). Open, they never burn steady: the light
 *  stutters on, dips and drops out at random, may shut half way and open again; and they look about in sudden jumps, now and then
 *  holding still a long while as if they had found something. Every 40 to 80 s every pair in sight opens at once. vis(e): 0..1. */
const R1 = Math.random;
export function eyesTick(w, dt, vis) {
  w.allT = (w.allT ?? 50) - dt; let all = false;
  if (w.allT < 0) { w.allT = 40 + R1() * 40; all = true; }
  for (const e of w.eyes) {
    if (e.t < 0) {
      e.next -= dt;
      if (e.next < 0 || all) {
        e.t = 0; e.len = all ? 2.6 + R1() * 0.8 : R1() < 0.25 ? 0.3 + R1() * 0.5 : 1.2 + R1() * 4.5;   // a glance, or a long look
        e.shut = R1() < 0.5 ? e.len * (0.2 + R1() * 0.6) : -1; e.shutL = 0.06 + R1() * 0.3;            // may shut a moment and come back
        e.next = R1() < 0.15 ? 0.4 + R1() * 1.5 : 4 + 40 * R1() ** 1.6;                                // uneven: mostly short waits, now and then a long one, sometimes again at once
        e.gx = (R1() * 2 - 1); e.gy = (R1() * 2 - 1) * 0.7; e.px = e.gx; e.py = e.gy; e.sacc = 0.1 + R1() * 0.5;
      }
    }
    let k = 0;
    if (e.t >= 0) {
      e.t += dt; const t = e.t;
      // on in stutters, off in two steps
      k = t < e.len ? (t < 0.25 ? (R1() < 0.55 ? 1 : 0.15) : 1) : Math.max(0, 1 - Math.floor((t - e.len) / 0.12 + 1) / 2);
      if (e.shut > 0 && t > e.shut && t < e.shut + e.shutL) k = 0;
      // the flicker: a new level every 40 to 160 ms, mostly near full, sometimes a dip, now and then gone
      e.flT -= dt; if (e.flT <= 0) { e.flT = 0.04 + R1() * 0.12; const r = R1(); e.fl = r < 0.07 ? 0 : r < 0.25 ? 0.35 + R1() * 0.4 : 0.85 + R1() * 0.15; }
      k *= e.fl;
      // looking about: jump to a new place, hold, jump; sometimes a long still stare
      e.sacc -= dt; if (e.sacc <= 0) { const stare = R1() < 0.2; e.gx = stare ? 0 : R1() * 2 - 1; e.gy = stare ? 0 : (R1() * 2 - 1) * 0.7; e.sacc = stare ? 1.5 + R1() * 2.5 : 0.15 + R1() * 0.9; }
      e.px += (e.gx - e.px) * Math.min(1, dt * 30); e.py += (e.gy - e.py) * Math.min(1, dt * 30);   // a jump, not a drift
      if (t > e.len + 0.3) e.t = -1;
    }
    const L = e.look;
    if (L) { const dx = e.px * L.mx, dy = e.py * L.my; e.mesh.position.set(L.r[0] * dx + L.u[0] * dy, L.r[1] * dx + L.u[1] * dy, L.r[2] * dx + L.u[2] * dy); }
    const o = k * vis(e); e.mesh.material.opacity = o; e.mesh.visible = e.halo.visible = o > 0.01;
  }
}

/** free what buildEdgeWorld made (the near part shares the props material, which stays) */
export function disposeEdgeWorld(scene, w) {
  scene.remove(w.g);
  const mats_ = new Set();
  w.g.traverse((o) => { if (o.isMesh) { o.geometry.dispose(); if (o.material !== mats.props) mats_.add(o.material); } });
  for (const m of mats_) m.dispose();
}
