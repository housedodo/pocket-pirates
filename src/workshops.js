// Two workshops that appear when the game builds them (owner, 2026-12-05: "do the models"): Tama's still shed (systems/still.js) once the
// still is bought, and the masterwork bench in Haven Hesk's yard (systems/foghaven.js benchRows) once the harbour is bustling. Each is one
// static mesh in world coordinates on the harbour's own ground (terrainHeight), made from the ordinary kit; rebuilt only when its state
// changes. Nothing glows, nothing is a sign: a shed with a copper pot and a stack, a half-built hull on a slip with new timber stacked by it.
import * as THREE from 'three';
import { state } from './core/state.js';
import { G } from './core/runtime.js';
import { scene } from './core/engine.js';
import { Builder } from './builder.js';
import { TILE } from './textures.js';
import { mats } from './psx.js';
import { shoreR, terrainHeight } from './world.js';
import { havenOn, isHaven, havenOpen } from './systems/foghaven.js';

const DEMO = () => typeof window !== 'undefined' && window.__BUILD === 'demo';
export const STILL_AT = { id: '0,-1', th: 0.36, rho: 0.8 };      // Tama: along the shore from the pier, a little up the beach
export const BENCH_AT = { id: '-12,-3', th: -0.3, rho: 0.95, y: 1.7 };   // Haven Hesk: the other side of the pier from the bell frame
const MESH = {};   // key -> { mesh, sig }

/** where a workshop stands: x, y, z in the world and the turn that faces its front out to sea */
function spot(d, at) {
  const th = (d.dockTh || 0) + at.th, rho = shoreR(d, th) * at.rho, lx = Math.cos(th) * rho, lz = Math.sin(th) * rho;
  return { x: d.x + lx, y: at.y !== undefined ? at.y : Math.max(0.3, terrainHeight(d, lx, lz)), z: d.z + lz, ry: Math.PI / 2 - th };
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
/** the masterwork bench: a slip with a half-built hull (keel, ribs, a few planks on the bow), trestles, a bench, new timber, a silk hung to dry */
function masterBench(b, p) {
  b.push(p.x, p.y, p.z, p.ry);
  b.box(0, -0.7, 0, 6.2, 0.9, 11.0, '#6a5a44', TILE.planks);                                      // the slip
  for (const [x, z] of [[-2.8, -5], [2.8, -5], [-2.8, 5], [2.8, 5], [-2.8, 0], [2.8, 0]]) b.box(x, -4.2, z, 0.4, 3.6, 0.4, WD, TILE.bark);   // piles under it, down to the sea bed
  b.box(0, 0.2, 0, 0.38, 0.36, 10.0, '#4a3a28', TILE.bark);                                       // the keel on blocks
  for (const z of [-4, 0, 4]) b.box(0, 0.0, z, 0.9, 0.25, 0.5, WD, TILE.bark);
  for (let i = 0; i < 8; i++) {                                                                    // the ribs, each pair leaning out and curving back in at the head
    const z = -4.2 + i * 1.2, h = i < 2 || i > 5 ? 2.2 : 3.1;
    for (const sd of [1, -1]) { b.push(sd * 0.25, 0.4, z, 0, 1, 1, 1, 0, -sd * 0.42); b.box(0, 0, 0, 0.24, h, 0.28, '#dcc08c', TILE.planks); b.pop(); }
  }
  for (let i = 0; i < 4; i++) for (const sd of [1, -1]) b.box(sd * (0.95 + i * 0.07), 0.55 + i * 0.35, -3.8, 0.1, 0.3, 3.4, '#b89868', TILE.planks);   // planking begun at the bow
  for (const sd of [1, -1]) { b.push(sd * 3.0, 0, 0, 0, 1, 1, 1, 0, 0); b.box(0, 0, -3, 0.2, 1.0, 0.2, WD, TILE.bark); b.box(0, 0, 3, 0.2, 1.0, 0.2, WD, TILE.bark); b.box(0, 1.0, 0, 0.3, 0.14, 7.0, WD, TILE.bark); b.pop(); }   // trestles with a plank across
  b.box(4.4, 0, 3.4, 2.8, 0.9, 1.1, '#8a6a40', TILE.planks); b.box(4.4, 0.9, 3.4, 3.0, 0.16, 1.3, '#a07a48', TILE.planks);   // the bench
  b.box(4.0, 1.06, 3.4, 0.3, 0.2, 0.3, '#2a2622', TILE.stone); b.box(5.0, 1.06, 3.5, 0.9, 0.08, 0.2, '#8a8478', TILE.stone);   // a vice, a saw laid down
  for (let i = 0; i < 5; i++) b.box(-4.4, i * 0.2, -2.5 + (i % 2) * 0.1, 0.5, 0.2, 3.6, i % 2 ? '#2c4a46' : '#3a5a54', TILE.planks);   // new drowned-oak timber, stacked
  for (const z of [3.6, 5.6]) b.box(-4.6, 0, z, 0.16, 3.6, 0.16, WD, TILE.bark);                   // the drying line's posts
  b.box(-4.6, 3.4, 4.6, 0.12, 0.12, 2.2, WD, TILE.bark);
  b.doubleSided = true; b.ambient = 0.85; b.quad([-4.55, 3.3, 3.7], [-4.55, 3.3, 5.5], [-4.55, 1.5, 5.4], [-4.55, 1.4, 3.8], '#e8eef6', TILE.sail); b.doubleSided = false; b.ambient = 0.5;   // the silk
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
/** once a frame (cheap: two flags) */
export function workshopsTick() {
  if (DEMO() || !G.world) return;
  sync('still', !!(state.story.still && state.story.still.built != null), stillShed, STILL_AT, STILL_AT.id);
  const [hx, hz] = BENCH_AT.id.split(',').map(Number), hd = G.world.desc(hx, hz);
  sync('bench', !!(havenOn() && hd && isHaven(hd) && havenOpen(hd, 'wright')), masterBench, BENCH_AT, BENCH_AT.id);
}
