// Tama's still shed (systems/still.js; owner, 2026-12-05: "do the models"), there once the still is bought: one static mesh in world
// coordinates on the harbour's own ground (terrainHeight), made from the ordinary kit. Nothing glows, nothing is a sign: a shed with a
// copper pot and a stack.
import * as THREE from 'three';
import { state } from './core/state.js';
import { G } from './core/runtime.js';
import { scene } from './core/engine.js';
import { Builder } from './builder.js';
import { TILE } from './textures.js';
import { mats } from './psx.js';
import { shoreR, terrainHeight } from './world.js';

const DEMO = () => typeof window !== 'undefined' && window.__BUILD === 'demo';
export const STILL_AT = { id: '0,-1', th: 0.36, rho: 0.8 };      // Tama: along the shore from the pier, a little up the beach
const MESH = {};   // key -> { mesh, sig }

/** where a workshop stands: x, y, z in the world and the turn that faces its front out to sea */
function spot(d, at) {
  const th = (d.dockTh || 0) + at.th, rho = shoreR(d, th) * at.rho, lx = Math.cos(th) * rho, lz = Math.sin(th) * rho;
  return { x: d.x + lx, y: Math.max(0.3, terrainHeight(d, lx, lz)), z: d.z + lz, ry: Math.PI / 2 - th };
}
const W = '#8a6a40', WD = '#5a3e24', ST = '#8a8478', CU = '#b86a38', IR = '#2a2622';

/** the still shed: a plank shed open at the front, a copper pot and a coiled worm, a stone stack through the roof, casks by the door */
function stillShed(b, p) {
  b.push(p.x, p.y, p.z, p.ry);
  b.box(0, -0.9, 0, 5.8, 1.1, 4.8, ST, TILE.stone);                                              // the footing
  b.box(0, 0.2, -2.1, 5.2, 2.5, 0.25, W, TILE.planks);                                            // back wall
  for (const sx of [-2.6, 2.6]) b.box(sx, 0.2, 0, 0.25, 2.5, 4.2, W, TILE.planks);                // side walls
  for (const sx of [-2.5, 2.5]) b.box(sx, 0.2, 2.1, 0.3, 2.6, 0.3, WD, TILE.bark);                // the front posts
  b.box(0, 2.6, 2.1, 5.6, 0.28, 0.32, WD, TILE.bark);                                             // the lintel
  b.gable(0, 2.7, 0, 5.9, 1.5, 5.0, '#7a4a2a', TILE.roof, W);                                     // the roof
  b.box(-1.2, 0.2, -0.9, 1.7, 1.0, 1.5, '#6a625a', TILE.stone);                                   // the firebox
  b.box(-1.2, 0.35, -0.2, 0.6, 0.45, 0.1, IR, TILE.stone);                                        // its door
  b.cyl(-1.2, 1.2, -0.9, 0.78, 0.7, 0.95, 8, CU, TILE.white, true);                               // the pot
  b.cyl(-1.2, 2.15, -0.9, 0.62, 0.14, 0.8, 8, '#c87a40', TILE.white, true);                       // its head
  b.push(-0.2, 2.6, -0.9, 0, 1, 1, 1, 0, -1.2); b.cyl(0, 0, 0, 0.09, 0.09, 1.7, 5, CU, TILE.white, true); b.pop();   // the arm running over to the worm
  b.cyl(1.4, 0.2, -0.9, 0.6, 0.6, 1.5, 8, '#6b4a2e', TILE.planks, true);                          // the worm tub
  for (const y of [0.5, 1.2]) b.cyl(1.4, y, -0.9, 0.64, 0.64, 0.07, 8, IR, TILE.stone, false);    // its hoops
  b.cyl(-2.0, 0.2, -1.7, 0.36, 0.3, 4.6, 6, '#8a6a58', TILE.wall, true);                          // the stack, through the roof
  b.cyl(-2.0, 4.7, -1.7, 0.4, 0.4, 0.14, 6, '#4a3a30', TILE.stone, true);
  for (const [x, z, r] of [[3.2, 1.6, 0.5], [3.8, 0.6, 0.45]]) { b.cyl(x, 0, z, r, r, 0.9, 8, '#6b4a2e', TILE.planks, true); b.cyl(x, 0.3, z, r + 0.03, r + 0.03, 0.06, 8, IR, TILE.stone, false); }   // casks by the door
  b.box(-3.4, 0, 1.4, 0.9, 0.7, 0.9, '#a07a48', TILE.planks);                                     // a crate of mash
  b.pop();
}
function sync(key, want, build, at, idOf) {
  const cur = MESH[key];
  if (!want) { if (cur) { scene.remove(cur.mesh); cur.mesh.geometry.dispose(); delete MESH[key]; } return; }
  if (cur) return;
  const [cx, cz] = idOf.split(',').map(Number), d = G.world && G.world.desc(cx, cz); if (!d) return;
  const b = new Builder(); build(b, spot(d, at));
  const mesh = new THREE.Mesh(b.geometry(), mats.props); scene.add(mesh); MESH[key] = { mesh };
}
/** once a frame (cheap: one flag) */
export function workshopsTick() {
  if (DEMO() || !G.world) return;
  sync('still', !!(state.story.still && state.story.still.built != null), stillShed, STILL_AT, STILL_AT.id);
}
