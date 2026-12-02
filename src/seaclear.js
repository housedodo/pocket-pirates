// Open water for the sea's small life (owner, 2026-12-02: dolphins circled into the Shimmering Depths). One question, asked by
// fauna.js before it places or moves a dolphin, a whale, a turtle or the deep's shadow: is this point open water, with room for
// an animal of radius `r` and a margin from every shore, pier, jetty and solid hull or stone (RULES 24c)?
//   seaClear(world, x, z, r)           true if a body of radius r at (x, z) touches nothing and keeps the margin
//   seaClearSeg(world, x0, z0, x1, z1, r)   the same for the whole line, sampled every few units
//   seaFrame(list, named)              main.js, each frame: the static solids (moored ships, boats, secrets, sighting) and namedSolids
// Only the islands that are loaded are looked at (about 50 units a cell, 4 cells round the ship), and each is thrown out on one
// distance test, so a frame costs a handful of hypot() calls.
import { shoreR } from './world.js';

const SHORE_M = 7, PIER_M = 3.5, SOLID_M = 4;
let SOL = [], NAMEDFN = null;
const tmp = [];

/** main.js, once a frame, before the animals move: the solids that do not belong to the animals themselves */
export function seaFrame(list, named) { SOL = list; NAMEDFN = named || null; }

const capDist = (o, x, z) => {
  let cx = o.x, cz = o.z;
  if (o.hl) { const t = Math.max(-o.hl, Math.min(o.hl, (x - o.x) * o.ax + (z - o.z) * o.az)); cx = o.x + o.ax * t; cz = o.z + o.az * t; }
  return Math.hypot(x - cx, z - cz);
};

export function seaClear(world, x, z, r = 3) {
  for (const isl of world.islands.values()) {
    const d = isl.desc, dx = x - d.x, dz = z - d.z, dist = Math.hypot(dx, dz);
    if (dist > d.r * 1.8 + r + SHORE_M + 30) continue;
    if (dist < shoreR(d, Math.atan2(dz, dx)) * 1.03 + r + SHORE_M) return false;
    if (d.dockGeom) {   // the pier and the side jetty, as world.collide builds them
      const { z0, z1 } = d.dockGeom, th = d.dock.th, ax = Math.cos(th), az = Math.sin(th), mid = (z0 + z1) / 2;
      if (capDist({ x: d.x + ax * mid, z: d.z + az * mid, ax, az, hl: (z1 - z0) / 2 }, x, z) < 1.6 + r + PIER_M + 2) return false;
      const j = d.jetty;
      if (j) { const jx = Math.cos(j.th), jz = Math.sin(j.th), jm = (j.z0 + j.z1) / 2;
        if (capDist({ x: d.x + jx * jm, z: d.z + jz * jm, ax: jx, az: jz, hl: (j.z1 - j.z0) / 2 }, x, z) < 1.1 + r + PIER_M + 3) return false; }
    }
  }
  for (let i = 0; i < SOL.length; i++) { const o = SOL[i]; if (capDist(o, x, z) < o.r + r + SOLID_M) return false; }
  if (NAMEDFN) { tmp.length = 0; NAMEDFN(tmp, x, z); for (let i = 0; i < tmp.length; i++) { const o = tmp[i]; if (capDist(o, x, z) < o.r + r + SOLID_M) return false; } }
  return true;
}

export function seaClearSeg(world, x0, z0, x1, z1, r = 3) {
  const n = Math.max(1, Math.ceil(Math.hypot(x1 - x0, z1 - z0) / 5));
  for (let i = 0; i <= n; i++) { const k = i / n; if (!seaClear(world, x0 + (x1 - x0) * k, z0 + (z1 - z0) * k, r)) return false; }
  return true;
}
