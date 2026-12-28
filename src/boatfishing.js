// The harbour fishing boats fish (owner, 2026-12-28: "the random ships that just stay around close to the harbours, can you make them fish
// from time to time"). While a boat lies at her fishing spot (traffic.js routines) a fisher stands up now and then, casts, waits, and
// pulls a fish aboard. Nothing on a boat that is out with nobody aboard.
import * as THREE from 'three';
import { Builder } from './builder.js';
import { TILE } from './textures.js';

const EVERY = 46, LASTS = 24;   // seconds: a spell of fishing comes round this often and lasts this long
const CAST = 1.6, HAUL = 4;     // the float flies out; at the end the catch comes up
const HAND = new THREE.Vector3(-1.0, 1.7, 0.6);    // boat-local: by the port rail (-x), clear of the boom, facing the water
const ROD = 2.3, WATER = -0.12, FLOAT_X = -4.3;

const build = (fn) => { const b = new Builder(); fn(b); return b.geometry(); };
let GEO = null;
const geos = () => GEO || (GEO = {
  fisher: build((b) => {
    for (const z of [-0.14, 0.14]) b.box(0, 0, z, 0.2, 0.55, 0.17, '#4a5a7a', TILE.white);
    b.box(0, 0.55, 0, 0.34, 0.6, 0.52, '#d8d0bc', TILE.white);
    for (const z of [-0.32, 0.32]) b.box(0.18, 0.8, z, 0.46, 0.13, 0.13, '#b87850', TILE.white);
    b.blob(0, 1.38, 0, 0.21, 0.23, 0.21, '#b87850', TILE.white, 0.05, 3);
    b.cyl(0, 1.5, 0, 0.48, 0.46, 0.06, 7, '#e8d08a', TILE.rope, true);
    b.cyl(0, 1.56, 0, 0.22, 0.12, 0.17, 6, '#d8c078', TILE.rope, true);
  }),
  rod: build((b) => b.cyl(0, 0, 0, 0.05, 0.025, ROD, 3, '#6b4a2e', TILE.bark, false)),
  line: build((b) => b.box(0, -1, 0, 0.025, 1, 0.025, '#e8e4d8', TILE.white)),
  float: build((b) => { b.box(0, -0.05, 0, 0.2, 0.14, 0.2, '#f0ece0', TILE.white); b.box(0, 0.09, 0, 0.16, 0.14, 0.16, '#d8462e', TILE.white); }),
  fish: build((b) => { b.blob(0, 0, 0, 0.1, 0.34, 0.16, '#b8d0d8', TILE.white, 0.04, 5); b.tri([0, 0.28, 0], [0, 0.55, -0.2], [0, 0.55, 0.2], '#7a98a8', TILE.white); }),
});

function makeKit(boat, mat) {
  const g = geos(), group = new THREE.Group(), mesh = (geo) => { const m = new THREE.Mesh(geo, mat); group.add(m); return m; };
  const fisher = mesh(g.fisher); fisher.position.set(HAND.x + 0.35, 0.72, HAND.z); fisher.rotation.y = Math.PI;
  const rod = mesh(g.rod); rod.position.copy(HAND);
  const line = mesh(g.line), float = mesh(g.float), fish = mesh(g.fish);
  boat.root.add(group);
  return (boat.kit = { group, rod, line, float, fish, wet: false });
}

const _tip = new THREE.Vector3(), _end = new THREE.Vector3(), _d = new THREE.Vector3(), _down = new THREE.Vector3(0, -1, 0);

/** one boat, one frame. `able`: she is at her spot with somebody aboard. Returns how far the sail is taken in for it, 0..1.
 *  `splash(worldVector)` is called where the float lands and where the catch breaks the water. */
export function fishTick(boat, mat, dt, t, able, phase, splash) {
  const u = (t + phase) % EVERY, on = able && u < LASTS;
  boat.furlK = Math.max(0, Math.min(1, (boat.furlK || 0) + (on ? dt : -dt) * 0.6));
  if (!on) { if (boat.kit) boat.kit.group.visible = false; return boat.furlK; }
  const K = boat.kit || makeKit(boat, mat);
  K.group.visible = true;
  const cast = Math.min(1, u / CAST), haul = Math.max(0, (u - (LASTS - HAUL)) / HAUL);
  // the rod: swung back and over for the cast, lifted high as the catch comes in
  const lift = Math.min(1, haul * 2.2);
  const lean = cast < 1 ? -0.6 + 1.6 * cast : 1.0 - 0.75 * lift + (haul ? Math.sin(t * 17) * 0.05 * (1 - haul) : 0);   // radians from upright, outward
  K.rod.rotation.z = lean;
  _tip.set(HAND.x - Math.sin(lean) * ROD, HAND.y + Math.cos(lean) * ROD, HAND.z);
  // the float: flies out, lies bobbing (a nibble now and then), then comes in under the catch
  const nibble = !haul && Math.sin(u * 1.7) > 0.9 ? Math.abs(Math.sin(u * 14)) * 0.12 : 0;
  _end.set(FLOAT_X, WATER + Math.sin(t * 2.1 + phase) * 0.03 - nibble, HAND.z);
  if (cast < 1) _end.set(_tip.x + (FLOAT_X - _tip.x) * cast, _tip.y + (WATER - _tip.y) * cast * cast, HAND.z);
  const up = haul * haul * (3 - 2 * haul);
  if (haul > 0) _end.set(FLOAT_X + (HAND.x + 0.1 - FLOAT_X) * up, WATER + (1.6 - WATER) * Math.min(1, up * 1.4), HAND.z);
  _d.subVectors(_end, _tip);
  const len = _d.length();
  K.line.position.copy(_tip); K.line.scale.set(1, len, 1); K.line.quaternion.setFromUnitVectors(_down, _d.divideScalar(len || 1));
  K.float.position.copy(_end); K.float.visible = haul === 0;
  K.fish.visible = haul > 0.08;
  K.fish.position.set(_end.x, _end.y - 0.35, _end.z); K.fish.rotation.set(Math.sin(t * 13) * 0.5, t * 3, 0);
  const wet = cast >= 1 && haul < 0.08;
  if (wet !== K.wet) { K.wet = wet; splash(boat.root.localToWorld(_end.set(FLOAT_X, WATER, HAND.z))); }
  return boat.furlK;
}
