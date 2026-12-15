// The gulls over the Mark (art direction, 2026-12-15; the place is systems/mark.js). Seven gulls circle high over one empty patch of
// open sea in the Dim, round and round on the same few rings, and never come down: no shoal under them, no dive, nowhere to land.
// The bright reading: gulls over fish. The second look: out here the gulls gave way to crows long ago (fauna.js), these never dive,
// never leave, and make no sound (they are not in fauna's flock, so no cries follow them; RULES 25: no new cue). One turns the other way.
// Wordless scenery: no chart mark, no line, no log entry. Never explained. Built on first use; drawn only within SHOW of the place.
import * as THREE from 'three';
import { birdModel } from '../fauna.js';
import { mats } from '../psx.js';
import { G } from '../core/runtime.js';
import { scene } from '../core/engine.js';
import { MARK } from './mark.js';

const SHOW = 700, SC = 1.25;
const RINGS = [   // radius, height, speed (rad/s, negative: the other way round), phase
  [11, 13, 0.27, 0.0], [14, 17, 0.24, 1.9], [17, 15, 0.22, 3.7], [20, 20, 0.2, 5.1],
  [23, 18, 0.19, 2.6], [26, 22, 0.17, 4.4], [15, 21, -0.23, 0.8],
];
let flock = null, t = 0;

function build() {
  const { bodyGeo, wingGeo } = birdModel('gull');
  const group = new THREE.Group(), birds = [];
  for (const [r, h, w, ph] of RINGS) {
    const g = new THREE.Group(), body = new THREE.Mesh(bodyGeo, mats.props), wR = new THREE.Mesh(wingGeo, mats.props), wL = new THREE.Mesh(wingGeo, mats.props);
    wL.scale.x = -1; g.add(body, wR, wL); g.scale.setScalar(SC); group.add(g);
    birds.push({ g, wR, wL, r, h, w, ph });
  }
  group.position.set(MARK.x, 0, MARK.z); group.visible = false;
  scene.add(group);
  return { group, birds };
}

export function markTick(dt) {
  const s = G.ship; if (!s) return;
  const near = Math.hypot(s.pos.x - MARK.x, s.pos.z - MARK.z) < SHOW;
  if (!near) { if (flock) flock.group.visible = false; return; }
  if (!flock) flock = build();
  flock.group.visible = true;
  t += dt;
  for (const b of flock.birds) {
    const a = b.ph + t * b.w, dir = Math.sign(b.w);
    const x = Math.cos(a) * b.r, z = Math.sin(a) * b.r, y = b.h + Math.sin(t * 0.21 + b.ph * 3) * 1.4;   // a slow lift and sink, the ring never left
    b.g.position.set(x, y, z);
    b.g.rotation.set(0, Math.atan2(-Math.sin(a) * dir, Math.cos(a) * dir), 0, 'YXZ');   // facing along the ring (the model faces +z)
    b.g.rotation.z = -0.32 * dir;   // banked into the turn, always
    const flap = Math.sin(t * 0.23 + b.ph * 5) > 0.93 ? Math.sin(t * 9 + b.ph) * 0.55 : Math.sin(t * 1.3 + b.ph) * 0.05;   // gliding; now and then a few beats
    b.wR.rotation.z = flap; b.wL.rotation.z = -flap;
  }
}
