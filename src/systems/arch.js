// The Arch (owner, 2026-12-29, from reference pictures): a heavy round arch of dark basalt, standing in an old building that goes
// down further than the sea does. The one place NOT drawn like the rest of the game, on purpose: as the Gull comes near, the
// picture sharpens from the game's chunky pixels, and it has its own still evening whatever the hour and the dread. The stone
// keeps the old console's habits of its own (vertex snap, ordered dither, stepped colour, a small tile). Wordless. All procedural.
//   arch/params.js  the knobs            arch/rock.js   the basalt, its shade, shells and grass
//   arch/ruins.js   the masonry          arch/shaders.js  the stone and the water
import * as THREE from 'three';
import { U } from '../psx.js';
import { scene } from '../core/engine.js';
import { ocean } from '../core/engine.js';
import { smoothstep } from '../util.js';
import { rt } from '../core/runtime.js';
import { LONELY } from '../lairs.js';
import { ARCH_LOOK as A } from './arch/params.js';
import { rockGeometry, growthGeometry, SEA_ROCKS } from './arch/rock.js';
import { ruinGeometry } from './arch/ruins.js';
import { shared, stoneMaterial, waterMaterial } from './arch/shaders.js';

export const ARCH = { ...LONELY.arch, hx: 150, hz: 170 };   // hx, hz: the box where the game's sea is cut away and ours is drawn
const SHARP_FULL = 170, SHARP_FAR = 340, SHOW = 900;

/** 0 away from it .. 1 close: how much of the other picture there is */
let near = 0, built = null;
export const archNear = () => near;

// ------------------------------------------------------------------ putting it up
function build() {
  const g = new THREE.Group(), under = new THREE.Group(), mat = stoneMaterial();
  const rockGeo = rockGeometry(), ruins = ruinGeometry(shared.uAbyss.value);
  const rock = new THREE.Mesh(rockGeo, mat), growth = new THREE.Mesh(growthGeometry(rockGeo), mat), walls = new THREE.Mesh(ruins.above, mat), down = new THREE.Mesh(ruins.below, mat);
  // the dark it all stands in: walls and floor, so that no sky is seen through the sea
  const pit = new THREE.Mesh(new THREE.BoxGeometry(ARCH.hx * 2, 110, ARCH.hz * 2), new THREE.MeshBasicMaterial({ color: shared.uAbyss.value, side: THREE.BackSide, fog: false }));
  pit.position.y = -55.3;
  pit.geometry.groups.splice(2, 1); pit.material = Array(6).fill(pit.material);   // no lid
  under.add(down, pit);
  const target = new THREE.WebGLRenderTarget(640, 360, { depthBuffer: true }), matrix = new THREE.Matrix4();
  const water = new THREE.Mesh(new THREE.PlaneGeometry(ARCH.hx * 2, ARCH.hz * 2).rotateX(-Math.PI / 2), waterMaterial(target, matrix, ARCH));
  water.renderOrder = 1;
  g.add(rock, growth, walls, under, water);
  g.position.set(ARCH.x, 0, ARCH.z); g.visible = false; scene.add(g);
  return { g, under, water, target, matrix, mirror: new THREE.PerspectiveCamera() };
}

/** what the ship cannot sail through: both piers, their footings and the boulders */
export function archSolids(list) {
  const half = A.span / 2, add = (x, z, r) => list.push({ x: ARCH.x + x, z: ARCH.z + z, r });
  for (const sd of [-1, 1]) {
    const wide = sd > 0 ? A.widthLeft : A.widthRight;
    add(sd * (half + 13.5), 0, 13);
    add(sd * (wide - 6), 0, 12);
    for (const f of [-1, 1]) {
      for (const u of [6, 13]) add(sd * (half + u), f * (A.depthFoot + 3), 5);
      add(sd * (half + (sd * f > 0 ? 5.6 : 13)), f * (A.depthFoot + 11), 4.5);   // its stair stub
    }
  }
  for (const [x, z, r] of SEA_ROCKS) add(x, z, r);
}

/** main.js, before the fog and sky are set: close by, its own still evening, whatever the hour, the weather and the dread */
const SKY = { skyTop: new THREE.Color('#77807f'), skyHorizon: new THREE.Color('#ecd9b0'), fog: new THREE.Color('#b9ac92'), sun: new THREE.Color('#ffdca0'), deep: new THREE.Color('#163a30') };
export function archLook(stage, ship) {
  near = 1 - smoothstep(SHARP_FULL, SHARP_FAR, Math.hypot(ship.pos.x - ARCH.x, ship.pos.z - ARCH.z));
  if (near <= 0) return;
  const k = near;
  stage.skyTop.lerp(SKY.skyTop, k); stage.skyHorizon.lerp(SKY.skyHorizon, k); stage.fog.lerp(SKY.fog, k);
  if (stage.sunColor) stage.sunColor.lerp(SKY.sun, k);
  stage.deep.lerp(SKY.deep, k);
  stage.fogNear += (150 - stage.fogNear) * k; stage.fogFar += (640 - stage.fogFar) * k;
  stage.light += (0.92 - stage.light) * k;
  if (stage.stars) stage.stars *= 1 - k;
}

const _t = new THREE.Vector3(), _u = new THREE.Vector3(), _f = new THREE.Vector3();
/** main.js, just before the picture is drawn: the sharpening, and the mirror in the water */
export function archFrame(renderer, camera, post, ship, t, wind) {
  const d = Math.hypot(ship.pos.x - ARCH.x, ship.pos.z - ARCH.z), show = d < SHOW;
  const hud = show && near > 0.5;
  document.getElementById('hud').classList.toggle('stone', hud);
  rt.sharpArch = show ? near : 0;   // picture.js, called next, sets the sharpness for both places
  if (!show && !built) return;
  if (!built) built = build();
  built.g.visible = show;
  U.uCut.value.set(ARCH.x, ARCH.z, show ? ARCH.hx : 0, ARCH.hz);
  if (!show) return;
  const k = near, pu = post.material.uniforms;
  if (k > 0) {   // the other picture: no dither, no wobble, no drained colour
    pu.uDither.value *= 1 - k; pu.uDrain.value *= 1 - k; pu.uWobble.value *= 1 - k; pu.uSat.value += (0.96 - pu.uSat.value) * k;
    pu.uTint.value.lerp(_WHITE, k); pu.uVig.value += (0.42 - pu.uVig.value) * k;
    U.uSnap.value.multiplyScalar(1 + 24 * k * k);
  }
  shared.uT.value = t;
  if (hud && wind) { camera.getWorldDirection(_f); compass(wind.dir - Math.atan2(_f.x, -_f.z)); }
  if (scene.fog) { shared.uFogC.value.copy(scene.fog.color); shared.uFogN.value = scene.fog.near; shared.uFogF.value = scene.fog.far; }
  const W = built.water.material.uniforms;
  W.uShip.value.set(ship.pos.x, ship.pos.z, 0.25 + Math.min(1, Math.abs(ship.speed || 0) / 8), 0);
  // the mirror: the same eye as far under the water as ours is over it
  const M = built.mirror, w = Math.max(320, Math.round(post.internal.w * 0.6)), h = Math.max(180, Math.round(post.internal.h * 0.6));
  if (built.target.width !== w || built.target.height !== h) built.target.setSize(w, h);
  camera.getWorldDirection(_f); _u.set(0, 1, 0).applyQuaternion(camera.quaternion);
  M.position.set(camera.position.x, -camera.position.y, camera.position.z);
  M.up.set(_u.x, -_u.y, _u.z);
  M.lookAt(_t.set(M.position.x + _f.x, M.position.y - _f.y, M.position.z + _f.z));
  M.projectionMatrix.copy(camera.projectionMatrix); M.projectionMatrixInverse.copy(camera.projectionMatrixInverse);
  M.updateMatrixWorld();
  built.matrix.set(0.5, 0, 0, 0.5, 0, 0.5, 0, 0.5, 0, 0, 0.5, 0.5, 0, 0, 0, 1).multiply(M.projectionMatrix).multiply(M.matrixWorldInverse);
  const sea = ocean.mesh.visible;
  ocean.mesh.visible = built.under.visible = built.water.visible = false;
  shared.uClip.value = 1;
  renderer.setRenderTarget(built.target); renderer.clear(); renderer.render(scene, M); renderer.setRenderTarget(null);
  shared.uClip.value = 0;
  ocean.mesh.visible = sea; built.under.visible = built.water.visible = true;
}
const _WHITE = new THREE.Color(1, 1, 1);
let rose = null, grit = null;
/** the wind by the Arch: a turned limestone disc and a bronze needle, drawn at the screen's own sharpness (index.html #hud.stone) */
function compass(a) {
  if (!rose) {
    rose = document.createElement('canvas'); rose.id = 'archrose'; rose.width = rose.height = 208; document.getElementById('hud').appendChild(rose);
    grit = Array.from({ length: 700 }, (_, i) => [((i * 97.13) % 1) * 196 - 98, ((i * 41.77 + i * i * 0.013) % 1) * 196 - 98, i % 3]);
  }
  const g = rose.getContext('2d'), disc = (r, fill) => { g.fillStyle = fill; g.beginPath(); g.arc(0, 0, r, 0, Math.PI * 2); g.fill(); };
  const lit = (r, hi, lo) => { const q = g.createLinearGradient(-r, -r, r, r); q.addColorStop(0, hi); q.addColorStop(1, lo); return q; };
  g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, 208, 208); g.translate(104, 104);
  disc(98, lit(98, '#efe0bc', '#9c8258'));
  g.save(); g.beginPath(); g.arc(0, 0, 98, 0, Math.PI * 2); g.clip();
  for (const [x, y, k] of grit) { g.fillStyle = k ? 'rgba(92,70,42,.22)' : 'rgba(255,244,214,.35)'; g.fillRect(x, y, 2, 1.5); }
  g.restore();
  disc(76, lit(76, '#a08861', '#e4d2aa'));   // the hollow cut in it
  g.strokeStyle = 'rgba(70,50,28,.7)'; g.lineWidth = 2;
  for (let i = 0; i < 32; i++) { const r = i % 8 ? (i % 4 ? 68 : 63) : 56; g.beginPath(); g.moveTo(Math.sin(i * Math.PI / 16) * 73, -Math.cos(i * Math.PI / 16) * 73); g.lineTo(Math.sin(i * Math.PI / 16) * r, -Math.cos(i * Math.PI / 16) * r); g.stroke(); }
  g.rotate(a);
  g.shadowColor = 'rgba(30,18,6,.5)'; g.shadowBlur = 6; g.shadowOffsetX = 3; g.shadowOffsetY = 5;
  const half = (s, col) => { g.fillStyle = col; g.beginPath(); g.moveTo(0, -66); g.lineTo(s * 16, 10); g.lineTo(0, -2); g.closePath(); g.fill(); };
  half(-1, '#8a6a34'); half(1, '#4f3a1c');
  g.fillStyle = '#4f3a1c'; g.fillRect(-2.5, -4, 5, 52);
  disc(9, lit(9, '#d9b466', '#5c431e'));
  g.shadowColor = 'transparent';
}
