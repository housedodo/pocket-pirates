// Dev hooks and small shared helpers for the wordless beats of the deep places (cistern in deepforms.js, the four in megaliths.js).
// Every beat registers a test call here: __game.deep('cistern-wider'), ... ; __game.deep() lists them. Dev builds only (goDeep exists).
export const DEEP_DEV = {};
let installed = false;
export function deepDevInstall() {
  if (installed || typeof window === 'undefined' || !window.__game || !window.__game.goDeep) return;
  installed = true;
  window.__game.deep = (k, a) => { const f = DEEP_DEV[k]; if (!f) return Object.keys(DEEP_DEV); f(a); return k; };
}
export const OFF = () => typeof window !== 'undefined' && window.__BUILD === 'demo';

// ---- Still Water: a single ring of ripple on the dead flat water, with nothing to make it. One at most each time you come into the
// still water, on about half of the visits, somewhere between 40 and 170 seconds in; a long way off, it spreads 14 seconds and is gone.
import * as THREE from 'three';
import { scene } from '../core/engine.js';
let ring = null, ringT = -1, inFor = 0, wasIn = false, due = -1, visits = 0;
export function stillRing(dt, s, F, inside) {
  if (!ring) {
    ring = new THREE.Mesh(new THREE.RingGeometry(0.93, 1, 48), new THREE.MeshBasicMaterial({ color: 0xd8e0e0, transparent: true, opacity: 0, depthWrite: false, side: THREE.DoubleSide, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 }));
    ring.rotation.x = -Math.PI / 2; ring.visible = false; scene.add(ring);
  }
  if (inside && !wasIn) { visits++; inFor = 0; const h = Math.sin(visits * 91.7 + 3.1) * 43758.5; due = h - Math.floor(h) > 0.5 ? 40 + 130 * (Math.sin(visits * 12.9) * 0.5 + 0.5) : -1; }
  wasIn = inside;
  if (inside) { inFor += dt; if (due > 0 && inFor > due && ringT < 0) { due = -1; startRing(s, F); } }
  if (ringT >= 0) {
    ringT += dt; const k = ringT / 14;
    if (k >= 1) { ringT = -1; ring.visible = false; return; }
    ring.scale.setScalar(4 + k * 70); ring.material.opacity = 0.4 * Math.sin(k * Math.PI);
  }
}
function startRing(s, F) {
  const a = (s.heading || 0) + 1.2 + Math.random() * 0.8, d = 80 + Math.random() * 70;   // off the bow quarter, where you are likely to be looking
  ring.position.set(clampTo(s.pos.x + Math.sin(a) * d, F.x, F.hx - 20), 0.3, clampTo(s.pos.z - Math.cos(a) * d, F.z, F.hz - 20));
  ringT = 0; ring.visible = true; ring.scale.setScalar(4);
}
const clampTo = (v, c, h) => Math.max(c - h, Math.min(c + h, v));
export const stillRingNow = (s, F) => { if (!ring) stillRing(0, s, F, false); startRing(s, F); };
