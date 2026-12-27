// How the other boats sail (owner, 2026-12-27: "they should not always sail the exact same way but have 4 routes they choose ... only
// bigger ships can sail between archipelagos, smaller ones cannot go into the big waves"). Pure logic, no three.js, so node can check it
// (scripts/npc_checks.mjs). Used by traffic.js (passing sails, harbour fishing boats), systems/shipping.js (the named merchants),
// systems/raiders.js and systems/homemarks.js.
//   size     only the brig, the galleon and the schooner cross the neutral open water (layout.js 'open'); fishing boats and canoes
//            keep to the water of their own sea or to home water, and turn back before the open water.
//   routes   every sailing boat has four ways to go and picks one anew each voyage.
//   crowding how many sails may be round the captain, and how close to each other they may appear.
import { waterAtPos } from './layout.js';

const CELL = 110;   // world.js CELL (not imported: world.js pulls in the whole game)

export const ROUTES = 4;
export const BIG_KINDS = new Set(['merchant', 'galleon', 'schooner']);   // by model length (traffic.js KINDS): 13 units for the galleon, 11 the schooner, 10.5 the brig; the fishing boat 6, the canoe 6.4
export const CROWD_MAX = 4;       // no new passing sail while this many boats are within CROWD_R
export const CROWD_R = 320;
export const SPACING = 110;       // ...nor within this of another boat
export const APPROACH = 120;      // ...nor this near a harbour's shore (the way in stays clear)
export const MERCHANTS_SHOWN = 2; // named merchants built round the captain at once
export const MERCHANT_GAP = 60;   // ...never one on top of another, nor on the captain

export const isBig = (kind) => BIG_KINDS.has(kind);
export const isOpen = (x, z) => waterAtPos(x, z) === 'open';
/** may a boat of this kind be at (x, z)? */
export const mayBe = (kind, x, z) => isBig(kind) || !isOpen(x, z);

/** the heading (0 = north, as traffic.js) that leads back into shelter, nearest to the present one */
export function shelterHeading(x, z, heading, probe = 60) {
  for (let k = 1; k <= 8; k++) for (const sd of [1, -1]) {
    const h = heading + sd * k * Math.PI / 8;
    if (!isOpen(x + Math.sin(h) * probe, z - Math.cos(h) * probe) && !isOpen(x + Math.sin(h) * probe * 0.5, z - Math.cos(h) * probe * 0.5)) return h;
  }
  return heading + Math.PI;
}

/** is the straight way between two points open water (no island within its reach of the line). skip: an island's id not to mind */
export function clear(world, ax, az, bx, bz, skip = null) {
  const n = Math.ceil(Math.hypot(bx - ax, bz - az) / 30);
  for (let i = 0; i <= n; i++) {
    const x = ax + (bx - ax) * i / n, z = az + (bz - az) * i / n, cx = Math.round(x / CELL), cz = Math.round(z / CELL);
    for (let dz = -1; dz <= 1; dz++) for (let dx = -1; dx <= 1; dx++) { if (world.nearAll(cx + dx, cz + dz).some((d) => d.id !== skip && Math.hypot(d.x - x, d.z - z) < d.r * 1.25 + 25)) return false; }
  }
  return true;
}
/** the straight way stays out of the big waves (for small craft) */
export function sheltered(ax, az, bx, bz) {
  const n = Math.max(1, Math.ceil(Math.hypot(bx - ax, bz - az) / 30));
  for (let i = 0; i <= n; i++) if (isOpen(ax + (bx - ax) * i / n, az + (bz - az) * i / n)) return false;
  return true;
}

/** a passing sail's four ways from (ax, az) past the captain to (bx, bz): straight, wide to one side, wide to the other, a zigzag.
 *  Each is a list of marks; only those clear of land (and, for small craft, of the big waves) are returned. */
export function passingRoutes(world, kind, ax, az, bx, bz) {
  const dx = bx - ax, dz = bz - az, L = Math.hypot(dx, dz) || 1, nx = -dz / L, nz = dx / L;
  const at = (f, off) => [ax + dx * f + nx * off, az + dz * f + nz * off];
  return [[at(1, 0)], [at(0.5, 85), at(1, 30)], [at(0.5, -85), at(1, -30)], [at(0.3, 55), at(0.65, -55), at(1, 0)]].filter((r) => {
    let px = ax, pz = az;
    for (const [x, z] of r) { if (!clear(world, px, pz, x, z) || (!isBig(kind) && !sheltered(px, pz, x, z))) return false; px = x; pz = z; }
    return true;
  });
}

// ---- the named merchants: round voyages out of one home port
/** berth -> approach -> (a mark out at sea) -> approach -> berth */
function legOf(a, b, via = null) {
  const pts = via ? [a.berth, a.appr, via, b.appr, b.berth] : [a.berth, a.appr, b.appr, b.berth], seg = [];
  let len = 0;
  for (let i = 0; i < pts.length - 1; i++) { const l = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1]); seg.push(l); len += l; }
  return { pts, seg, len, from: a, to: b };
}
/** the ways from a to b that are clear of land: straight, and out past a mark well off the straight line, to either side */
function ways(world, a, b) {
  const dx = b.appr[0] - a.appr[0], dz = b.appr[1] - a.appr[1], L = Math.hypot(dx, dz) || 1, out = [];
  for (const off of [0, 130, -130, 240, -240, 380, -380]) {
    const via = off ? [a.appr[0] + dx / 2 - dz / L * off, a.appr[1] + dz / 2 + dx / L * off] : null;
    if (via ? clear(world, a.appr[0], a.appr[1], via[0], via[1]) && clear(world, via[0], via[1], b.appr[0], b.appr[1]) : clear(world, a.appr[0], a.appr[1], b.appr[0], b.appr[1])) out.push({ off, leg: legOf(a, b, via) });
  }
  return out;
}
/** up to ROUTES different round voyages from H[home]. far(a, b): the story's distance between two harbours (layout.js oldDist) */
export function voyageRoutes(world, H, home, rng, far) {
  const h0 = H[home], inReach = (a, b) => { const d = far(a, b); return d > 200 && d < 950; };
  const near = H.map((h) => ({ h, k: rng() })).filter((o) => o.h !== h0 && inReach(o.h, h0)).sort((p, q) => p.k - q.k).map((o) => o.h);
  const reach = near.map((h) => ({ h, out: ways(world, h0, h), home: ways(world, h, h0) })).filter((o) => o.out.length && o.home.length).slice(0, 6);
  const routes = [], seen = new Set();
  const add = (key, legs) => { if (routes.length < ROUTES && !seen.has(key)) { seen.add(key); routes.push(legs); } };
  // one voyage to each port in reach, straight there and back, or home by way of a second one
  for (const a of reach) {
    if (routes.length >= ROUTES) break;
    let on = null;
    if (rng() < 0.5) for (const b of reach) { if (b === a || !inReach(a.h, b.h) || seen.has(b.h.id + '>' + a.h.id)) continue; const w = ways(world, a.h, b.h); if (w.length) { on = { b, leg: w[0].leg }; break; } }
    if (on) add(a.h.id + '>' + on.b.h.id, [a.out[0].leg, on.leg, on.b.home[0].leg]);
    else add(a.h.id, [a.out[0].leg, a.home[0].leg]);
  }
  // too few ports in reach: the same ports by another way
  for (let k = 0; k < 7 && routes.length < ROUTES; k++) for (let m = 0; m < 7 && routes.length < ROUTES; m++) for (const a of reach) {
    const o = a.out[k], b = a.home[m];
    if (o && b && (o.off || b.off || k || m)) add(a.h.id + '~' + o.off + '/' + b.off, [o.leg, b.leg]);
  }
  return routes;
}

export const DWELL = [0.05, 0.2];          // days at a quay
export const PACE = [0.85, 1.15];          // a voyage's way through the water, of the ship's own speed
export const LANE = 12;                    // how far she wanders off the straight line (inside clear()'s margin of 25)
/** the next voyage of ship f ({ routes, spd, voys }): which way (never the last one again), how fast, how long at each quay */
export function nextVoyage(f, rng, daySec) {
  const last = f.voys[f.voys.length - 1], n = f.routes.length;
  let r = Math.floor(rng() * n);
  if (last && n > 1 && r === last.r) r = (r + 1 + Math.floor(rng() * (n - 1))) % n;
  const pace = PACE[0] + rng() * (PACE[1] - PACE[0]);
  let dur = 0;
  const legs = f.routes[r].map((lg) => {
    const dwell = DWELL[0] + rng() * (DWELL[1] - DWELL[0]), sail = lg.len / (f.spd * pace * daySec), e = { lg, dwell, sail, t0: dur, lane: (rng() * 2 - 1) * LANE, ph: rng() * 6.28 };
    dur += dwell + sail; return e;
  });
  const v = { r, pace, legs, dur, t0: last ? last.t0 + last.dur : f.anchor, base: last ? last.base + last.legs.length : 0 };
  f.voys.push(v); return v;
}
/** the point s units along a leg, wandering off the line by the lane (nothing at either end) */
export function alongLeg(lg, s, lane, ph, out) {
  let i = 0, u = s; while (i < lg.seg.length - 1 && u > lg.seg[i]) { u -= lg.seg[i]; i++; }
  const a = lg.pts[i], b = lg.pts[i + 1], q = Math.max(0, Math.min(1, u / Math.max(1, lg.seg[i]))), dx = b[0] - a[0], dz = b[1] - a[1], L = Math.hypot(dx, dz) || 1;
  const Q = Math.max(0, Math.min(1, s / Math.max(1, lg.len))), w = lane * Math.sin(Math.PI * Q) * Math.sin(ph + Q * 9);
  out[0] = a[0] + dx * q - dz / L * w; out[1] = a[1] + dz * q + dx / L * w;
  return out;
}
