// The Averted (owner, 2026-12-11: "add the averted, but it slowly moves like a snake and does not just appear but slowly emerges").
// A rare thing of the open deep sea: a pale neck about 65 high with a hump behind it, bowed away. It rises out of the water a little at a
// time (about a minute), sways and glides like a snake swimming, and it is always turned away from you: while it is in view it turns only
// very slowly, out of view it turns at once, so wherever you sail you are behind it. Lie still near it and it sinks; after a few minutes it
// sinks anyway. No face, no eyes, no sound cue, no words (RULES: horror implied). Full game only.
// Rarity: at most once a day and two to four days apart, only past dread 0.5, in open water (120 from any shore, 500 from the six deep
// places), not in the Edge or the Cistern; while all that holds it comes with about one chance in four minutes.
import * as THREE from 'three';
import { Builder } from '../builder.js';
import { TILE } from '../textures.js';
import { mats } from '../psx.js';
import { state } from '../core/state.js';
import { rt, G } from '../core/runtime.js';
import { scene, camera } from '../core/engine.js';
import { WATER } from '../ocean.js';
import { smoothstep, clamp, angleDiff } from '../util.js';
import { MEGA } from './megaliths.js';
import { DEEP, inCistern } from './deepforms.js';

export const AVERTED = { MIN_DREAD: 0.5, SHORE: 120, DEEP: 500, CHANCE_S: 240, GAP_DAYS: [2, 4], RISE_S: 60, SINK_S: 40, STAY_S: 240,
  NECK: 16, SEG_H: 4.2, SPEED: 1.6, AT: [110, 170], STILL_R: 260 };
const PALE = ['#c2c0b6', '#b0aea4', '#cac8be'];
const r01 = (i) => { const v = Math.sin(i * 127.1 + 311.7) * 43758.5453; return v - Math.floor(v); };

let M = null;   // the meshes, built once
function build() {
  if (!mats.props) return null;
  const root = new THREE.Group(); root.visible = false; scene.add(root);
  const segs = [];
  for (let i = 0; i < AVERTED.NECK; i++) {
    const t = i / (AVERTED.NECK - 1), r = 4.6 - t * 2.4, b = new Builder(); b.ambient = 0.5; b.darkSame = true;
    b.cyl(0, 0, 0, r, r - 0.1, AVERTED.SEG_H + 0.3, 6, PALE[i % 3], TILE.white, false);
    if (i % 2 === 0) b.box(0, AVERTED.SEG_H * 0.5, r - 0.1, 0.5, 0.25, 0.5, '#5a5850', TILE.stone);   // barnacles up its back (+z, towards you)
    const m = new THREE.Mesh(b.geometry(), mats.props); root.add(m); segs.push(m);
  }
  const hb = new Builder(); hb.ambient = 0.5; hb.darkSame = true; hb.blob(0, 0.5, -2, 3.3, 3, 5.4, '#c6c4ba', TILE.white, 0.08, 9);   // the end, bowed away: nothing on it
  const head = new THREE.Mesh(hb.geometry(), mats.props); root.add(head);
  const ub = new Builder(); ub.ambient = 0.5; ub.darkSame = true; ub.blob(0, 0, 0, 16, 6, 27, '#b4b2a8', TILE.white, 0.2, 5);
  for (let k = 0; k < 6; k++) ub.box((r01(k) - 0.5) * 10, 3.5 + r01(k + 9), 4 + k * 2.5, 0.7, 0.3, 0.7, '#5a5850', TILE.stone);
  const hump = new THREE.Mesh(ub.geometry(), mats.props); root.add(hump);
  return { root, segs, head, hump };
}

let A = null;   // the one that is up: { x, z, yaw, dir, rise, sinking, t, phase }
const _v = new THREE.Vector3();
const inView = (x, y, z) => { _v.set(x, y, z).project(camera); return _v.z < 1 && Math.abs(_v.x) < 1.05 && Math.abs(_v.y) < 1.1; };
function openWater(x, z) {
  for (const n of WATER.isl || []) if (Math.hypot(x - n[0], z - n[1]) - Math.abs(n[2]) < AVERTED.SHORE) return false;
  for (const P of [...Object.values(MEGA), ...Object.values(DEEP)]) if (Math.hypot(x - P.x, z - P.z) < AVERTED.DEEP) return false;
  return true;
}
const may = () => (rt.dread || 0) >= AVERTED.MIN_DREAD && !rt.edge && !inCistern() && !rt.modal;
const due = () => { const s = state.story; return s.avertedNext === undefined || (state.dayN || 0) >= s.avertedNext; };

/** start one now near the ship (dev and tests; the rarity rules are skipped, open water is not) */
export function avertedSpawn(force = false) {
  const s = G.ship; if (!s) return false;
  for (let k = 0; k < 12; k++) {
    const a = s.heading + (Math.random() < 0.5 ? -1 : 1) * (0.5 + Math.random() * 1.2), d = AVERTED.AT[0] + Math.random() * (AVERTED.AT[1] - AVERTED.AT[0]);
    const x = s.pos.x + Math.sin(a) * d, z = s.pos.z - Math.cos(a) * d;
    if (!force && !openWater(x, z)) continue;
    A = { x, z, yaw: Math.atan2(-(x - camera.position.x), -(z - camera.position.z)), dir: Math.random() * Math.PI * 2, rise: 0, sinking: false, t: 0, phase: Math.random() * 6 };
    const g = AVERTED.GAP_DAYS; state.story.avertedNext = (state.dayN || 0) + g[0] + Math.floor(Math.random() * (g[1] - g[0] + 1));
    state.story.avertedSeen = (state.story.avertedSeen || 0) + 1;
    return true;
  }
  return false;
}

/** megaliths.js megaTick, every frame */
export function avertedTick(dt) {
  if (!M) { M = build(); if (!M) return; }
  const s = G.ship; if (!s) return;
  if (!A) {
    M.root.visible = false;
    if (may() && due() && openWater(s.pos.x, s.pos.z) && Math.random() < dt / AVERTED.CHANCE_S) avertedSpawn();
    return;
  }
  A.t += dt; A.phase += dt * 0.55;
  const d = Math.hypot(A.x - s.pos.x, A.z - s.pos.z), still = Math.abs(s.speed || 0) < 1.2 && d < AVERTED.STILL_R;
  if (!A.sinking && (A.t > AVERTED.STAY_S || d > 900 || rt.edge || inCistern() || (still && A.rise > 0.95))) A.sinking = true;
  A.rise = A.sinking ? A.rise - dt / AVERTED.SINK_S * (still ? 1.6 : 1) : Math.min(1, A.rise + dt / AVERTED.RISE_S);
  if (A.rise <= 0) { A = null; M.root.visible = false; return; }
  // it swims: a slow glide that wanders, never towards the ship
  A.dir += Math.sin(A.phase * 0.31) * 0.08 * dt;
  const toShip = Math.atan2(s.pos.x - A.x, s.pos.z - A.z); if (Math.abs(angleDiff(A.dir, toShip)) < 0.9) A.dir += Math.sign(angleDiff(toShip, A.dir) || 1) * 0.3 * dt;
  A.x += Math.sin(A.dir) * AVERTED.SPEED * A.rise * dt; A.z += Math.cos(A.dir) * AVERTED.SPEED * A.rise * dt;
  // always turned away: its front (local -z) points away from the eye; it turns fast only where you cannot see it turn
  const want = Math.atan2(-(A.x - camera.position.x), -(A.z - camera.position.z)), seen = inView(A.x, 20 * A.rise, A.z);
  A.yaw += clamp(angleDiff(A.yaw, want), -(seen ? 0.05 : 3) * dt, (seen ? 0.05 : 3) * dt);
  // the body: the neck rises out of the water a little at a time, and a wave runs up it
  const R = M.root; R.visible = true; R.position.set(A.x, 0, A.z); R.rotation.y = A.yaw;
  const e = smoothstep(0, 1, A.rise), H = AVERTED.NECK * AVERTED.SEG_H, sink = (1 - e) * (H + 8);
  let x = 0, y = -1 - sink, z = 0, prev = 0;
  for (let i = 0; i < AVERTED.NECK; i++) {
    const t = i / (AVERTED.NECK - 1), lean = (t < 0.55 ? -0.15 : -0.15 + (t - 0.55) * 2.6) + Math.sin(A.phase - t * 3) * 0.08 * t;
    const side = Math.sin(A.phase * 0.8 - t * 4) * 0.22 * t;   // the snake's sway, running up the neck
    const m = M.segs[i]; m.position.set(x, y, z); m.rotation.set(lean, 0, side, 'YXZ');
    m.visible = y + AVERTED.SEG_H > -2;
    const h = AVERTED.SEG_H; x += -Math.sin(side) * h; y += h * Math.cos(lean) * Math.cos(side); z -= h * Math.sin(lean); prev = side;
  }
  M.head.position.set(x, y, z); M.head.rotation.set(0.5, 0, prev); M.head.visible = y > -2;
  M.hump.position.set(Math.sin(A.phase * 0.5) * 1.5, -2.5 - (1 - e) * 11 + Math.sin(A.phase * 0.7) * 0.6, 13); M.hump.rotation.z = Math.sin(A.phase * 0.5) * 0.05;
}
/** headless tests: where it is and how far up */
export const avertedState = () => (A ? { x: A.x, z: A.z, yaw: A.yaw, rise: A.rise, sinking: A.sinking, t: A.t } : null);
