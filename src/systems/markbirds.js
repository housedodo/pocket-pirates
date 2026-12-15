// The gulls over the Mark (art direction, 2026-12-15; the place is systems/mark.js). Seven gulls circle over one empty patch of open
// sea in the Dim, round and round on the same few rings, and never come down: no shoal under them, no dive, nowhere to land.
// The bright reading: gulls over fish. The second look: out here the gulls gave way to crows long ago (fauna.js), these never dive,
// never leave, and make no sound (they are not in fauna's flock, so no cries follow them; RULES 25: no new cue). One turns the other way.
// By day their shadows wheel on the water under them (the ship's camera looks at the sea, not the sky: the shadows are what is seen
// first, from about 150 off, a ring of dark shapes going round over nothing). Wordless scenery: no chart mark, no line, no log entry.
// Never explained. Built on first use; drawn only within SHOW of the place.
import * as THREE from 'three';
import { birdModel } from '../fauna.js';
import { mats, psxMaterial, U } from '../psx.js';
import { waveHeight } from '../ocean.js';
import { tod } from '../daynight.js';
import { G } from '../core/runtime.js';
import { scene } from '../core/engine.js';
import { MARK } from './mark.js';

const SHOW = 700, SC = 1.7, SHADOW = 0.62;   // size as fauna's watching birds; the shadow's darkness at noon, close by
const RINGS = [   // radius, height, speed (rad/s, negative: the other way round), phase. low, as gulls over a shoal fly, so they cross the ship camera's view
  [12, 5, 0.27, 0.0], [15, 7, 0.24, 1.9], [18, 5.5, 0.22, 3.7], [21, 8, 0.2, 5.1],
  [24, 6, 0.19, 2.6], [27, 8.5, 0.17, 4.4], [16, 7.5, -0.23, 0.8],
];
let flock = null, t = 0;

/** a gull's shadow: a flat chevron, wings out along x, facing +z like the model */
function shadowGeo() {
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute([
    -1.6, 0, -0.3, 0, 0, 0.6, 0, 0, -0.35,
    1.6, 0, -0.3, 0, 0, -0.35, 0, 0, 0.6,
  ], 3));
  return g;
}

function build() {
  const { bodyGeo, wingGeo } = birdModel('gull');
  const sGeo = shadowGeo(), sMat = psxMaterial({ color: 0x000000, transparent: true, opacity: SHADOW, depthWrite: false, side: THREE.DoubleSide, fog: false, key: 'MkS' });   // no fog: the haze would turn a dark shape the fog's own sepia; it fades by distance below instead
  const group = new THREE.Group(), birds = [];
  for (const [r, h, w, ph] of RINGS) {
    const g = new THREE.Group(), body = new THREE.Mesh(bodyGeo, mats.props), wR = new THREE.Mesh(wingGeo, mats.props), wL = new THREE.Mesh(wingGeo, mats.props);
    wL.scale.x = -1; g.add(body, wR, wL); g.scale.setScalar(SC); group.add(g);
    const sh = new THREE.Mesh(sGeo, sMat); sh.scale.setScalar(SC * 1.25); sh.renderOrder = 2; group.add(sh);   // a little wider than the bird: the edge is soft on moving water
    birds.push({ g, wR, wL, sh, r, h, w, ph });
  }
  group.position.set(MARK.x, 0, MARK.z); group.visible = false;
  scene.add(group);
  return { group, birds, sMat };
}

export function markTick(dt) {
  const s = G.ship; if (!s) return;
  const near = Math.hypot(s.pos.x - MARK.x, s.pos.z - MARK.z) < SHOW;
  if (!near) { if (flock) flock.group.visible = false; return; }
  if (!flock) flock = build();
  flock.group.visible = true;
  t += dt;
  const sun = U.uSunDir.value, day = Math.max(0, 1 - (tod.night || 0)) * THREE.MathUtils.smoothstep(sun.y, 0.12, 0.35);   // no shadow at night or with the sun low
  const far = Math.hypot(s.pos.x - MARK.x, s.pos.z - MARK.z);
  flock.sMat.opacity = SHADOW * day * (1 - THREE.MathUtils.smoothstep(far, 140, 260));   // from far off the haze takes them
  const sy = Math.max(sun.y, 0.12), wt = U.uTime.value, wa = U.uWave.value;
  for (const b of flock.birds) {
    const a = b.ph + t * b.w, dir = Math.sign(b.w);
    const x = Math.cos(a) * b.r, z = Math.sin(a) * b.r, y = b.h + Math.sin(t * 0.21 + b.ph * 3) * 0.9;   // a slow lift and sink, the ring never left
    const yaw = Math.atan2(-Math.sin(a) * dir, Math.cos(a) * dir);   // facing along the ring (the model faces +z)
    b.g.position.set(x, y, z);
    b.g.rotation.set(0, yaw, 0, 'YXZ');
    b.g.rotation.z = -0.32 * dir;   // banked into the turn, always
    const flap = Math.sin(t * 0.23 + b.ph * 5) > 0.93 ? Math.sin(t * 9 + b.ph) * 0.55 : Math.sin(t * 1.3 + b.ph) * 0.05;   // gliding; now and then a few beats
    b.wR.rotation.z = flap; b.wL.rotation.z = -flap;
    b.sh.visible = day > 0.01;
    if (b.sh.visible) {   // cast along the sun onto the water under the bird
      const k = y / sy, shx = x - sun.x * k, shz = z - sun.z * k;
      b.sh.position.set(shx, waveHeight(MARK.x + shx, MARK.z + shz, wt, wa) + 0.3, shz);
      b.sh.rotation.set(0, yaw, 0);
    }
  }
}
