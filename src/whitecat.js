// The white cat of Whisker Peak (owner, 2026-12-25: "add a white cat to the island that is known there"). She lives on the rock, comes down to the pier
// head when a ship comes in, and spends the night on the high rock over the square. She is there when nobody else is, and stays white when the harbour
// goes dark. Nobody says how old she is. She cannot be taken aboard, bought, fed or clicked: she is only there, and the people speak of her (whiteCatSaying).
import * as THREE from 'three';
import { G } from './core/runtime.js';
import { state } from './core/state.js';
import { buildCat, poseCat } from './companion.js';

export const CAT_ISLE = '3,12';
const WHITE = { fur: '#f6f3ea', stripe: '#e2ddd2', cream: '#ffffff', eye: '#3a7f9c', plain: true };
// her way over the island, in the pier's frame (drawnharbours.js), from the pier head to the high rock; she rests only where there is a pose
const WAY = [
  { z: 'head', x: -0.45, pose: 'sit', h: 0 }, { x: 0, z: 22 }, { x: 0, z: 15, pose: 'sit', h: 0 }, { x: 0, z: 13.8 }, { x: 0, z: 7 }, { x: -1.3, z: 5, pose: 'sit', h: 0.2 },
  { x: -1.2, z: -0.6, pose: 'loaf', h: 0.6 }, { x: 6.6, z: -1.6 }, { x: 8.6, z: -6.8 }, { x: 4.5, z: -12 }, { x: 1.6, z: -10.6, pose: 'sit', h: 0.1 }];
const DAY = [2, 5, 6, 10], NEAR = 85, SIZE = 2.1, PACE = 1.7;

/** world.js Island: puts her on the island. toIsle(x, z): pier frame to island; ground(x, z): height there; end: how far out the pier goes; turn: the frame's yaw */
export function whiteCat(isl, d, { toIsle, ground, end, turn }) {
  const m = buildCat(WHITE); m.g.scale.setScalar(SIZE); isl.group.add(m.g); m.g.traverse((o) => { if (o.geometry) isl.geos.push(o.geometry); });
  const way = WAY.map((w) => (w.z === 'head' ? { ...w, z: end - 6.5 } : w)), P = { x: way[5].x, z: way[5].z }, cat = { at: 5, goal: 5, wait: 12, h: way[5].h, y: null, last: null, k: 0 };
  isl.whiteCat = { cat, P, way, model: m };   // for the checks
  const near = () => { const s = G.ship && G.ship.pos; if (!s) return false; const [hx, hz] = toIsle(0, end); return Math.hypot(s.x - d.x - hx, s.z - d.z - hz) < NEAR; };
  isl.anim.push((t) => {
    const dt = cat.last == null ? 0 : Math.min(0.1, Math.max(0, t - cat.last)); cat.last = t; let pose = 'walk';
    const want = near() ? 0 : isl.phase === 'night' ? 10 : -1;
    if (want >= 0) cat.goal = want;
    else if (cat.at === cat.goal && (cat.wait -= dt) <= 0) { cat.k++; cat.goal = DAY[(cat.k * 3 + (d.seed % 4)) % 4]; cat.wait = 25 + (cat.k * 17) % 40; }
    if (cat.at === cat.goal) { const w = way[cat.at]; pose = w.pose; cat.h += Math.atan2(Math.sin(w.h - cat.h), Math.cos(w.h - cat.h)) * Math.min(1, dt * 3); } else {
      const n = way[cat.at + Math.sign(cat.goal - cat.at)], dx = n.x - P.x, dz = n.z - P.z, L = Math.hypot(dx, dz), step = PACE * dt, a = Math.atan2(dx, dz);
      if (L <= step + 0.02) { P.x = n.x; P.z = n.z; cat.at += Math.sign(cat.goal - cat.at); } else { P.x += (dx / L) * step; P.z += (dz / L) * step; cat.h += Math.atan2(Math.sin(a - cat.h), Math.cos(a - cat.h)) * Math.min(1, dt * 7); }
    }
    const [x, z] = toIsle(P.x, P.z), deck = P.z > 14.2 ? 0.86 : 0, y = Math.max(deck, ground(x || 0.001, z)) + 0.02; cat.y = cat.y == null ? y : cat.y + (y - cat.y) * Math.min(1, dt * 9);
    m.g.position.set(x, cat.y, z); m.g.rotation.y = cat.h + turn; poseCat(m, pose, t);
  });
}

// ---- what they say of her, in turn, one a visit. Nobody finds her strange, and nobody explains her
const SAYINGS = [
  ['harbourmaster', 'You have met her, then. The white one. The peak is named for her whiskers.'],
  ['fisher', 'First fish of the day is hers. Always was.'],
  ['oldsalt', 'My grandfather fed a white cat on this pier. Same cat, he would tell you.'],
  ['child', 'She will not let you pick her up. She will let you sit next to her.'],
  ['innkeeper', 'Every house here says she sleeps at theirs.'],
  ['docker', 'She walks down for every ship. She was down before we saw your sail.'],
];
/** quaytalk.js voice: the first visit always, then about every other one */
export function whiteCatSaying(d, rnd = Math.random) {
  if (d.id !== CAT_ISLE || !d.drawn) return null;
  const n = state.story.whiteCat || 0; if (n && rnd() < 0.5) return null;
  state.story.whiteCat = n + 1; const [speaker, text] = SAYINGS[n % SAYINGS.length]; return { speaker, text };
}
