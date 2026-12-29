// The great places of the open sea (owner, 2026-12-10: "build them and they are exceptions to the rules": RULES 24b and 24c do not
// hold for them). Wordless scenery, not clues: no text, no chart mark, no Mara line. Two left, on seed 1337:
//   floor  the Slack (owner: "a calm water that is unnaturally in the middle of the ocean"): a patch 320 across where the sea lies
//          dead flat and the wind stops. Nothing to see in it and nothing under it; the stillness is the whole of it.
//   arch   the Dim, Lantern water: the Arch (systems/arch.js, 2026-12-29), which stands where the Colonnade did.
// The Treads, the Lintel and the Colonnade were taken out (owner, 2026-12-29); they are in git history before that date.
import * as THREE from 'three';
import { U } from '../psx.js';
import { WATER } from '../ocean.js';
import { rt, G } from '../core/runtime.js';
import { scene } from '../core/engine.js';
import { smoothstep } from '../util.js';
import { deepTick, deepSolids, deepWind, deepHush } from './deepforms.js';   // the two non-Euclidean places
import { DEEP_DEV, stillRing, stillRingNow } from './deepbeats.js';   // the wordless beats (dev calls: __game.deep(...))
import { archPass, stillReset } from './deepuse.js';   // what these places do (owner, 2026-12-24)
import { ARCH, archSolids } from './arch.js';
import { PICTURE } from './picture.js';
import { avertedTick } from './averted.js';   // the rare thing of the open deep

/** where they stand (world units) and their calm boxes (half extents, axis aligned) */
export const MEGA = {
  floor: { x: 780, z: -1299, hx: 160, hz: 160, calm: 0 },
  arch:  { x: ARCH.x, z: ARCH.z, hx: ARCH.hx, hz: ARCH.hz, calm: 0 },   // dead flat: it draws its own water (systems/arch.js)
  picture: { x: PICTURE.x, z: PICTURE.z, hx: 120, hz: 120, calm: 0 },   // the hut at the far end (systems/picture.js)
};

let built = false;
const solidsNow = [];
DEEP_DEV['still-ring'] = () => { const s = G.ship, F = MEGA.floor; if (!s) return; if (Math.hypot(s.pos.x - F.x, s.pos.z - F.z) > 100) { s.pos.x = F.x; s.pos.z = F.z - 40; } stillRingNow(s, F); };
// ---- each frame
let near = null;
/** main.js, every frame: sets the sea's calm box, and runs what they do */
export function megaTick(dt) {
  if (!built) { built = true; const floor = new THREE.Group(); floor.position.set(MEGA.floor.x, 0, MEGA.floor.z); scene.add(floor); }
  deepTick(dt); avertedTick(dt);
  const s = G.ship; if (!s) return;
  const px = s.pos.x, pz = s.pos.z;
  // the nearest one sets the sea's uniform (only one is ever close)
  let best = null, bd = Infinity;
  for (const [id, M] of Object.entries(MEGA)) { const d = Math.hypot(px - M.x, pz - M.z); if (d < bd) { bd = d; best = id; } }
  near = best;
  const M = MEGA[near];
  WATER.mega = bd < 900 ? { x: M.x, z: M.z, hx: M.hx, hz: M.hz, k: M.calm } : null;
  U.uMega.value.set(M.x, M.z, bd < 900 ? M.hx : 0, bd < 900 ? M.hz : 0);
  U.uMega2.value.set(bd < 900 ? M.calm : 1, 0, 0, 0);
  const F = MEGA.floor, fd = Math.max(Math.abs(px - F.x) - F.hx, Math.abs(pz - F.z) - F.hz);   // the still water: no wind at all inside it
  stillRing(dt, s, F, fd < 0); rt.stillWater = fd < 0; if (fd > 60) stillReset();
  // by the Arch the wind drops (never to nothing) and the music draws back
  const close = 1 - smoothstep(40, 200, Math.hypot(px - ARCH.x, pz - ARCH.z));
  rt.megaWind = 1 - 0.6 * close;
  if (fd < 40) rt.megaWind = Math.min(rt.megaWind, smoothstep(-20, 40, fd));
  rt.megaHush = 0.85 * close;
  archPass(dt, s, ARCH);
  // what the ship cannot sail through
  solidsNow.length = 0;
  if (bd < 600 && near === 'arch') archSolids(solidsNow);
  if (bd < 600 && near === 'picture') solidsNow.push({ x: PICTURE.x, z: PICTURE.z, r: PICTURE.r });
}
/** main.js: what the ship cannot sail through, near the nearest one */
export function megaSolids(list) { for (const o of solidsNow) list.push(o); deepSolids(list); }
/** main.js: the sea's small life keeps out of the still water and the Arch's water */
export function megaNoLife() { const M = MEGA[near]; return M ? [{ x: M.x, z: M.z, r: M.hz * 1.2 }] : []; }
/** main.js: the felt wind */
export function megaWind(wind) {
  if (rt.megaWind !== undefined && rt.megaWind < 1) wind.strength *= rt.megaWind;
  if (deepWind() < 1) wind.strength *= deepWind();
}
/** main.js -> audio: 0..1, how far the music has been taken away */
export const megaHush = () => Math.max(rt.megaHush || 0, deepHush());
