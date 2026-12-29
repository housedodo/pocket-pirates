// The hut at the far end of the sea (owner, 2026-12-29, with four pictures of its four sides): a sandbar with a stilt shack on it
// that stands where it stands from every bearing. What is wrong with it is under the water, in what is and is not there, and in
// how it turns: the shack keeps its face to you while the island does not turn at all. Flat colour, no light, no waves.
// Wordless, like the other strange places.
//   picture/params.js    every knob           picture/state.js   bearing, laps, how much of each side
//   picture/model.js     the scene            picture/material.js the one flat shader
import * as THREE from 'three';
import { LONELY } from '../lairs.js';
import { smoothstep } from '../util.js';
import { U } from '../psx.js';
import { scene } from '../core/engine.js';
import { rt } from '../core/runtime.js';
import { HUT, COL } from './picture/params.js';
import { buildHut } from './picture/model.js';
import { newState, updateState } from './picture/state.js';
import { haze, col } from './picture/material.js';

export const PICTURE = { ...LONELY.picture, r: HUT.solid };
export const hutState = newState();
let H = null, k = 0, last = 0, rose = null, cut = false;
const eye = new THREE.PerspectiveCamera(HUT.fov, 1, 0.5, 1600), _p = new THREE.Vector3(), _q = new THREE.Quaternion(), _m = new THREE.Matrix4(), _at = new THREE.Vector3();
export const inPicture = () => k > 0.5;
if (typeof window !== 'undefined') window.__hut = hutState;   // for tests

/** main.js, before fog and waves are used: the sea lies down as she comes near */
export function pictureLook(stage, ship) {
  const d = Math.hypot(ship.pos.x - PICTURE.x, ship.pos.z - PICTURE.z);
  const near = 1 - smoothstep(HUT.full, HUT.far, d);
  if (near > 0) stage.wave *= 1 - near;
  haze.uHaze.value.copy(stage.fog); haze.uHazeK.value = 1 - near;
}

/** which way the eye looks in from: round from the ship, the other way when the skiff is on the left */
const eyeYaw = (dx, dz) => Math.atan2(dx, dz) + HUT.aside * (1 - 2 * hutState.w.e) * Math.PI / 180;

function put(dt, ship, camera) {
  const dx = ship.pos.x - PICTURE.x, dz = ship.pos.z - PICTURE.z, dist = Math.hypot(dx, dz);
  k = 1 - smoothstep(HUT.full, HUT.far, dist);
  const s = updateState(hutState, dx, dz, k, dt), w = s.w, { l2, l3 } = s;
  const viewYaw = eyeYaw(dx, dz);
  // ---- shack: it turns to face you, the sandbar does not; which face it shows depends on your side
  const front = w.s + w.w, turn = viewYaw * HUT.shackFollows, twist = (HUT.twist * w.w + HUT.lap3.twist * l3) * Math.PI / 180;
  H.shackGroup.rotation.y = turn + twist;
  H.front.userData.slice(0, front); H.mirrored.userData.slice(front, front + w.e); H.back.userData.slice(front + w.e, 1);
  // ---- tower: at your side of the island, under the water
  H.towerGroup.position.set(Math.sin(viewYaw) * 32, -(HUT.lap2.sink * l2 + (HUT.lap3.sink - HUT.lap2.sink) * l3), Math.cos(viewYaw) * 32);
  H.towerGroup.rotation.y = turn;
  H.towerGroup.scale.y = HUT.towerLength;
  H.wood.userData.slice(0, front * k); H.woodE.userData.slice(front * k, (front + w.e) * k); H.stone.userData.slice((front + w.e) * k, k);
  const amber = HUT.amber * Math.max(w.e, HUT.lap2.amberElsewhere * l2 * (1 - w.n));
  for (const t of [H.wood, H.woodE, H.clone]) t.userData.lamp.uniforms.uMix.value = amber > 0.01 ? amber : 0;
  const second = Math.max(w.w, HUT.lap3.doubleEverywhere * l3) * k;
  H.clone.userData.slice(0, second);
  H.clone.position.set(...HUT.cloneOffset); H.clone.rotation.y = HUT.cloneYaw * Math.PI / 180;
  // ---- the skiff: on your right from south and west, on your left from the east, not there from the north
  const gone = 1 - HUT.lap3.boatGone * l3;
  H.boats.rotation.y = viewYaw;
  H.right.userData.slice(0, front); H.left.userData.slice(front, front + w.e);
  H.right.userData.hull.visible = H.left.userData.hull.visible = gone > 0.5;   // on the third lap the rope is left holding nothing
  // ---- sea, sky and the line in the water
  H.sky.userData.slice(0, k); H.water.userData.slice(0, k);
  H.sky.position.set(camera.position.x, 0, camera.position.z); H.water.position.set(camera.position.x, 0, camera.position.z);
  const W = H.water.userData.mat2.uniforms, a = HUT.seamBearing * Math.PI / 180;
  W.uC.value.set(PICTURE.x, PICTURE.z); W.uDir.value.set(Math.sin(a), -Math.cos(a));
  W.uStrength.value = HUT.seamStrength * Math.max(w.w, HUT.lap2.seamEverywhere * l2);
  // ---- the Gull, drawn as the place draws her
  H.flatGull.position.copy(ship.pos); H.flatGull.position.y = 0; H.flatGull.rotation.y = -ship.heading;
  H.flatGull.userData.slice(0, k > 0.5 ? 1 : 0);
}

/** the eye of the picture: out along your own bearing, level, the island in the middle; blended in from the game's camera */
function frame(ship, camera) {
  const dx = ship.pos.x - PICTURE.x, dz = ship.pos.z - PICTURE.z, d = Math.hypot(dx, dz) || 1;
  const D = Math.max(HUT.eye, d + 40), y = HUT.height * D / HUT.eye, yaw = eyeYaw(dx, dz);
  _p.set(PICTURE.x + Math.sin(yaw) * D, y, PICTURE.z + Math.cos(yaw) * D);
  // the pitch that puts the far edge of the flat water on the picture's horizon
  const half = Math.tan(HUT.fov * Math.PI / 360), pitch = Math.atan((0.5 - HUT.horizon) * 2 * half) + Math.atan(y / 440);
  _at.set(PICTURE.x, y - Math.tan(pitch) * D, PICTURE.z);
  _q.setFromRotationMatrix(_m.lookAt(_p, _at, camera.up));
  eye.position.copy(camera.position).lerp(_p, k);
  eye.quaternion.copy(camera.quaternion).slerp(_q, k);
  if (k > 0.99) eye.layers.set(6); else { eye.layers.set(0); }
  eye.fov = camera.fov + (HUT.fov - camera.fov) * k; eye.aspect = camera.aspect; eye.updateProjectionMatrix(); eye.updateMatrixWorld();
  return eye;
}

/** main.js, each frame, just before the picture is drawn. Returns the camera to draw with */
export function pictureFrame(ship, wind, camera, post, audio) {
  const t = performance.now() / 1000, dt = Math.min(0.1, t - last); last = t;
  const d = Math.hypot(ship.pos.x - PICTURE.x, ship.pos.z - PICTURE.z), show = d < 600;
  if (!H && show) { H = buildHut(); H.root.position.set(PICTURE.x, 0, PICTURE.z); scene.add(H.root, H.sky, H.water, H.flatGull); }
  if (H) H.root.visible = show;
  k = show ? 1 - smoothstep(HUT.full, HUT.far, d) : 0;
  const hud = document.getElementById('hud');
  hud.classList.toggle('flat', k > 0.5);
  if (rose) rose.style.display = k > 0.5 ? 'block' : 'none';
  post.sharpen(Math.max(rt.sharpArch || 0, k));
  audio.hum(k > 0 ? HUT.hum.gain * Math.min(1, k + 0.2) : 0, hutState.w.n > 0.5 ? HUT.hum.northHz : HUT.hum.hz * Math.pow(2, HUT.lap3.hum * hutState.l3 / 12));
  if (!H || !show) { release(ship); if (H) for (const o of [H.sky, H.water, H.flatGull]) o.visible = false; updateState(hutState, 0, 0, 0, dt); return camera; }
  let view = k > 0 ? frame(ship, camera) : camera;
  put(dt, ship, view);
  if (hutState.crossedSeam) audio.dropSea(HUT.hissDrop);
  if (k <= 0) { release(ship); return camera; }
  // the sea cut away where ours is drawn, in the same dither, so there is no edge and no pop
  cut = true;
  U.uCut.value.set(view.position.x, view.position.z, 443, 443); U.uCutK.value = k;
  ship.root.visible = k <= 0.5;
  const pu = post.material.uniforms;   // the other picture: no dither, no drained colour, no dark corners
  pu.uDither.value *= 1 - k; pu.uDrain.value *= 1 - k; pu.uWobble.value *= 1 - k; pu.uSat.value += (1 - pu.uSat.value) * k;
  pu.uTint.value.lerp(_WHITE, k); pu.uVig.value *= 1 - k;
  U.uSnap.value.multiplyScalar(1 + 24 * k * k);
  if (k > 0.5 && wind) compass(wind.dir - Math.atan2(PICTURE.x - view.position.x, -(PICTURE.z - view.position.z)));
  return view;
}
/** hand the sea and the ship back */
function release(ship) {
  if (!cut) return;
  cut = false; U.uCut.value.set(0, 0, 0, 0); U.uCutK.value = 1; ship.root.visible = true;
}
const _WHITE = new THREE.Color(1, 1, 1);
/** the wind, in the compass's corner: a flat disc and an arrow, up being further into the picture */
function compass(a) {
  if (!rose) { rose = document.createElement('canvas'); rose.width = rose.height = 160; rose.style.cssText = 'position:fixed;top:14px;right:14px;width:80px;height:80px;'; document.getElementById('hud').appendChild(rose); }
  rose.style.display = 'block';
  const g = rose.getContext('2d'), hex = (n) => `#${n.toString(16).padStart(6, '0')}`;
  g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, 160, 160); g.setTransform(2, 0, 0, 2, 80, 80);
  g.fillStyle = hex(COL.sand); g.beginPath(); g.arc(0, 0, 40, 0, Math.PI * 2); g.fill();
  g.rotate(a); g.fillStyle = hex(COL.wood); g.beginPath();
  [[0, -28], [11, -6], [3.5, -6], [3.5, 24], [-3.5, 24], [-3.5, -6], [-11, -6]].forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y))); g.fill();
}
