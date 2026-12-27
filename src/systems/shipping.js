// Shipping (owner, 2026-12-04, "world life", ideas 2 and 8): the sea keeps its own trade and its own quarrels without the captain.
//   merchants  a dozen named hulls sail harbour to harbour on a timetable that is a pure function of the world clock (day + hour) and the
//              seed: at any moment each one is somewhere definite (at a quay, or on a leg of her route), and you meet the same hull again.
//              They are drawn only when near (lazy), thin out as dread rises and are all gone by 0.7 (the derelicts and ghost ships of
//              traffic.js take over). When one docks she unloads the good her last water makes and loads her new water's: a small,
//              bounded push on that water's market (systems/trade.js nudge -> pressure), which fades with the days.
//   raids      now and then (cap: one a day, half the days, none in the first two) a raider takes a merchant in the Cays or the Reef,
//              out of sight: a few seconds of flashes and a dark plume, then a burning hull. Who wins follows the water's threat
//              (danger.js REGION_THREAT, growing with the days). The loser sinks and leaves a wreck you can salvage (a separate small pool
//              reusing the sea's wreck mechanic, the six named wrecks are untouched); if the merchant is lost her harbour's goods are
//              scarce for a while, and she is gone for four days. Nothing is said: the horizon is the message.
//   no sound   RULES: only CUES.oneShots play. Distant gunfire is visual only until audio adds a tone (see docs/life/02_shipping_and_raids.md).
// State: state.story.shipping = { vis: { shipIdx: arrivals counted }, salv: { wreckId: 1 } }. Everything else is derived. Full game only.
import { oldDist } from '../layout.js';
import * as THREE from 'three';
import { state } from '../core/state.js';
import { rt, G } from '../core/runtime.js';
import { scene } from '../core/engine.js';
import { hash2, mulberry32, angleDiff, clamp } from '../util.js';
import { CELL, pierOf } from '../world.js';
import { sectorAt, FACTIONS } from '../sectors.js';
import { raiderChance } from '../regions.js';
import { dreadAtDistance } from '../palette.js';
import { GOODS, nudge } from './trade.js';
import { REGION_THREAT, DAY_GROWTH, DAY_FULL } from './danger.js';

const DEMO = () => typeof window !== 'undefined' && window.__BUILD === 'demo';
// ---- the numbers (tune by hand)
export const FLEET = 12, SCAN_R = 12;                 // merchants (at most), and how far from Tama (in cells) harbours are looked for
export const DAYSEC = 690;                            // real seconds in a day (daynight.js DAY_LENGTH): a ship at 5 u/s covers 3450 a day
export const SHOW_R = 320, DROP_R = 360;              // a hull is built within this of the captain, and put away beyond that
export const DWELL = [0.07, 0.13];                    // days at a quay
export const THIN_FROM = 0.15, THIN_TO = 0.7;         // dread: the fleet starts to thin, and is gone
export const UNLOAD = -0.14, LOAD = 0.06, SCARCE = 0.18;   // market pushes (trade.js bounds them to -0.45..0.4 and fades 0.06 a day)
export const RAID_P = 0.5, RAID_FROM_DAY = 2, FIGHT = 0.07, BURN = 0.2, LOST_DAYS = 4, WRECK_DAYS = 3, MAX_WRECKS = 4;
export const NAMES = ['Marigold', 'Salt Dove', 'Tern', 'Quiet Anna', 'Brass Lily', 'Wren', 'Lamplighter', 'Good Intent', 'Pilchard', 'Hester', 'Corncrake', 'Little Bell'];

const SEED = () => state.seed || 1337;
const S = () => { const s = state.story.shipping || (state.story.shipping = {}); if (!s.vis) s.vis = {}; if (!s.salv) s.salv = {}; if (!s.scar) s.scar = {}; return s; };
const clock = () => (state.dayN || 0) + (state.time || 0);

// ---- 1. the harbours, found a row of cells a frame (lazily, once)
const HB = { list: [], row: -SCAN_R, done: false, seed: null };
function scanStep(world) {
  if (HB.seed !== SEED()) { HB.list = []; HB.row = -SCAN_R; HB.done = false; HB.seed = SEED(); fleet = null; memo.clear(); }
  if (HB.done) return;
  for (let cx = -SCAN_R; cx <= SCAN_R; cx++) {
    const d = world.desc(cx, HB.row);
    if (!d || d.type !== 'harbour' || d.dockTh === undefined || d.fogHaven || d.region === 'drowned') continue;
    const p = pierOf(d), ox = Math.cos(d.dockTh), oz = Math.sin(d.dockTh);
    HB.list.push({ d, id: d.id, region: d.region, berth: [p.x + ox * 18 - oz * 7, p.z + oz * 18 + ox * 7], appr: [p.x + ox * 95, p.z + oz * 95], tan: d.dockTh + Math.PI / 2 });
  }
  if (++HB.row > SCAN_R) { HB.done = true; HB.list.sort((a, b) => (a.id < b.id ? -1 : 1)); }
}
/** is the straight way between two points open water (no island within its reach of the line) */
function clear(world, ax, az, bx, bz) {
  const n = Math.ceil(Math.hypot(bx - ax, bz - az) / 30);
  for (let i = 0; i <= n; i++) {
    const x = ax + (bx - ax) * i / n, z = az + (bz - az) * i / n, cx = Math.round(x / CELL), cz = Math.round(z / CELL);
    for (let dz = -1; dz <= 1; dz++) for (let dx = -1; dx <= 1; dx++) { if (world.nearAll(cx + dx, cz + dz).some((d) => Math.hypot(d.x - x, d.z - z) < d.r * 1.25 + 25)) return false; }
  }
  return true;
}

// ---- 2. the fleet: names, hulls, routes (ping-pong over 2 to 4 harbours, every leg checked clear), phases
let fleet = null;
const memo = new Map();
function legOf(a, b) {   // berth A -> approach A -> approach B -> berth B
  const pts = [a.berth, a.appr, b.appr, b.berth], seg = []; let len = 0;
  for (let i = 0; i < 3; i++) { const l = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1]); seg.push(l); len += l; }
  return { pts, seg, len };
}
/** lengthen a route from its last stop: the next harbour 200 to 950 away whose way is open water (up to four tries) */
function extend(world, H, stops, want, rng) {
  while (stops.length < want) {
      const last = stops[stops.length - 1], far = (h) => oldDist({ x: h.appr[0], z: h.appr[1] }, { x: last.appr[0], z: last.appr[1] }), cand = H.filter((h) => !stops.includes(h) && far(h) > 200 && far(h) < 950);
      let pick = null;
      for (let t = 0; t < 4 && cand.length && !pick; t++) { const c = cand.splice(Math.floor(rng() * cand.length), 1)[0]; if (clear(world, last.appr[0], last.appr[1], c.appr[0], c.appr[1])) pick = c; }
      if (!pick) break;
      stops.push(pick);
  }
}
function buildFleet(world) {
  const H = HB.list; fleet = [];
  if (H.length < 2) return;
  const kinds = ['merchant', 'merchant', 'galleon', 'schooner', 'merchant', 'galleon'];
  for (let i = 0; i < FLEET; i++) {
    const rng = mulberry32(hash2(i, SEED(), 4411)), want = 2 + Math.floor(rng() * 3);
    let stops = [];
    for (let tries = 0; tries < 8 && stops.length < 2; tries++) { stops = [H[Math.floor(rng() * H.length)]]; extend(world, H, stops, want, rng); }
    if (stops.length < 2) continue;
    const cyc = []; for (let j = 0; j < stops.length; j++) cyc.push(j); for (let j = stops.length - 2; j > 0; j--) cyc.push(j);   // 0 1 2 1
    const spd = 5 + rng() * 1.2, legs = [];
    let total = 0;
    for (let j = 0; j < cyc.length; j++) {
      const a = stops[cyc[j]], b = stops[cyc[(j + 1) % cyc.length]], lg = legOf(a, b);
      lg.dwell = DWELL[0] + rng() * (DWELL[1] - DWELL[0]); lg.dur = lg.len / (spd * DAYSEC); lg.from = a; lg.to = b; lg.t0 = total; total += lg.dwell + lg.dur; legs.push(lg);
    }
    const kind = kinds[Math.floor(rng() * kinds.length)];
    fleet.push({ i, name: NAMES[i % NAMES.length], kind, spd, legs, total, phase: rng() * total, faction: stops[0].region === 'home' ? 'free' : stops[0].region, rank: fleet.length });
  }
}
const P = { x: 0, z: 0, h: 0, docked: false, n: 0, leg: 0 };   // scratch: where a ship is (no allocation per frame)
/** where ship f is at clock t (into P); n is the count of arrivals so far, leg the leg index */
function posAt(f, t) {
  const cyc = f.legs.length, u0 = t + f.phase, cycles = Math.floor(u0 / f.total), u = u0 - cycles * f.total;
  let j = 0; while (j < cyc - 1 && f.legs[j + 1].t0 <= u) j++;
  const lg = f.legs[j], k = u - lg.t0;
  P.leg = j; P.n = cycles * cyc + j + (k >= lg.dwell + lg.dur ? 1 : 0);
  if (k < lg.dwell) { P.docked = true; P.x = lg.pts[0][0]; P.z = lg.pts[0][1]; P.h = lg.from.tan; return P; }   // the previous arrival was counted in the leg before
  P.docked = false;
  let s = (k - lg.dwell) * f.spd * DAYSEC, i = 0;
  while (i < 2 && s > lg.seg[i]) { s -= lg.seg[i]; i++; }
  const a = lg.pts[i], b = lg.pts[i + 1], q = clamp(s / Math.max(1, lg.seg[i]), 0, 1);
  P.x = a[0] + (b[0] - a[0]) * q; P.z = a[1] + (b[1] - a[1]) * q; P.h = Math.atan2(b[0] - a[0], -(b[1] - a[1]));
  return P;
}

// ---- 3. the quarrels: a pure function of the day
/** the raid of day k, or null (memoised). { i, T, Tend, x, z, x0, z0, region, sunk } */
function rawRaid(k) {
  if (!fleet || !fleet.length) return null;
  if (memo.has(k)) return memo.get(k);
  const rng = mulberry32(hash2(k, SEED(), 8811)); let out = null;
  if (k >= RAID_FROM_DAY && rng() < RAID_P) {
    const T = k + 0.08 + 0.84 * rng(), i0 = Math.floor(rng() * fleet.length), sunkRoll = rng();
    for (let n = 0; n < fleet.length && !out; n++) {
      const f = fleet[(i0 + n) % fleet.length];
      posAt(f, T); if (P.docked) continue;
      const x0 = P.x, z0 = P.z, region = sectorAt(x0, z0, SEED()).faction.id;
      if (raiderChance(region, false) <= 0 || dreadAtDistance(Math.hypot(x0, z0)) >= 0.5) continue;
      posAt(f, T + FIGHT); if (P.docked) continue;
      const th = (REGION_THREAT[region] || 1) * (1 + DAY_GROWTH * Math.min(1, k / DAY_FULL)), pWin = clamp((th - 0.4) * 0.55, 0.05, 0.85);
      out = { k, i: f.i, f, T, Tend: T + FIGHT, x: P.x, z: P.z, x0, z0, region, sunk: sunkRoll < pWin, th };
    }
  }
  memo.set(k, out); return out;
}
let lostDay = -1; const lost = [];   // [{ i, from, to }] merchants sunk in the last LOST_DAYS days
function refreshLost(t) {
  const k = Math.floor(t); if (k === lostDay) return; lostDay = k; lost.length = 0;
  for (let j = k - LOST_DAYS; j <= k; j++) { const r = rawRaid(j); if (r && r.sunk) lost.push({ i: r.i, from: r.Tend, to: r.Tend + LOST_DAYS }); }
}
const isLost = (i, t) => { for (const l of lost) if (l.i === i && t >= l.from && t < l.to) return true; return false; };
const allowed = (f, dread) => f.rank < Math.ceil(fleet.length * clamp(1 - (dread - THIN_FROM) / (THIN_TO - THIN_FROM), 0, 1));

// ---- 4. the market: an arrival moves the water's prices a little
const madeIn = (region) => { for (const g of Object.keys(GOODS)) if (GOODS[g].from === region && !GOODS[g].luxury && !GOODS[g].found) return g; return null; };
function arrive(f, n) {   // she has just tied up at the stop her n-th arrival names
  const cyc = f.legs.length, j = ((n % cyc) + cyc) % cyc, lg = f.legs[(j - 1 + cyc) % cyc], prev = lg.from, here = lg.to;
  if (prev.region !== here.region) { const g = madeIn(prev.region); if (g) nudge(here.region, g, UNLOAD); }
  const mine = madeIn(here.region); if (mine) nudge(here.region, mine, LOAD);
}
function marketTick(t) {
  const s = S();
  for (const f of fleet) {
    if (isLost(f.i, t)) continue;
    posAt(f, t); const n = P.n, last = s.vis[f.i];
    if (last === undefined) { s.vis[f.i] = n; continue; }
    if (n > last) { for (let m = Math.max(last + 1, n - 2); m <= n; m++) arrive(f, m); s.vis[f.i] = n; }
  }
}
/** the sunk merchant never reached her quay: the water she was bound for goes short of what she carried */
function scarce(r) {
  const f = r.f; posAt(f, r.Tend); const lg = f.legs[P.leg], g = madeIn(lg.from.region);
  if (g && lg.to.region !== lg.from.region) nudge(lg.to.region, g, SCARCE);
}

// ---- 5. what is seen: the plume (flashes while they fight, smoke while the hull burns) and the ships in range
const PLUMES = [];
let plumeMat = null, flashMat = null, puffGeo = null;
function mkPlume() {
  puffGeo = puffGeo || new THREE.IcosahedronGeometry(1, 0);
  plumeMat = plumeMat || new THREE.MeshBasicMaterial({ color: 0x3a3631, transparent: true, opacity: 0.7, depthWrite: false, fog: false });
  flashMat = flashMat || new THREE.MeshBasicMaterial({ color: 0xffb04a, transparent: true, opacity: 0.9, depthWrite: false, fog: false });
  const g = new THREE.Group(), puffs = [], flashes = [];
  for (let i = 0; i < 9; i++) { const m = new THREE.Mesh(puffGeo, plumeMat); m.frustumCulled = false; g.add(m); puffs.push(m); }
  for (let i = 0; i < 2; i++) { const m = new THREE.Mesh(puffGeo, flashMat); m.frustumCulled = false; m.visible = false; g.add(m); flashes.push(m); }
  g.visible = false; scene.add(g);
  return { g, puffs, flashes, id: null };
}
function plumeAt(slot, r, t, fighting, burning, x, z, light, hide) {
  const p = PLUMES[slot] || (PLUMES[slot] = mkPlume());
  p.g.visible = !hide; if (hide) return;
  const rt0 = typeof performance !== 'undefined' ? performance.now() / 1000 : 0, amp = fighting ? 1 : burning;   // amp: the plume dies down as the hull burns out
  plumeMat.color.setRGB(0.23 * light + 0.05, 0.21 * light + 0.05, 0.19 * light + 0.06);
  p.g.position.set(x, 0, z);
  for (let i = 0; i < p.puffs.length; i++) {
    const ph = ((rt0 * 0.09 + i / p.puffs.length) % 1), m = p.puffs[i];   // each puff rises through 60 and swells (cosmetic: real time)
    m.position.set(Math.sin(i * 2.3 + rt0 * 0.05) * 3 + ph * 14, 3 + ph * 55 * (0.5 + amp * 0.5), Math.cos(i * 1.7) * 3);
    m.scale.setScalar((2.5 + ph * 8) * (0.4 + amp * 0.6)); m.visible = amp > 0.03;
  }
  for (let i = 0; i < 2; i++) {   // gunfire flashes: low on the water, a flicker every few seconds each
    const m = p.flashes[i], on = fighting && ((rt0 * 0.7 + i * 0.5) % 2.4) < 0.18;
    m.visible = on; if (on) { m.position.set((Math.random() - 0.5) * 22, 2.5 + Math.random() * 2, (Math.random() - 0.5) * 22); m.scale.setScalar(1.4 + Math.random() * 1.4); }
  }
}

const live = new Map();   // fleet index -> traffic ship
let raiderShip = null, raiderK = -1, wreckT = 0;
const WR = new Map();     // wreck id -> { r, o }
function dropShip(tr, s) { if (!s) return; scene.remove(s.root); if (s.wake) s.wake.dispose(scene); const i = tr.ships.indexOf(s); if (i >= 0) tr.ships.splice(i, 1); }

/** every frame, main.js, just before traffic.update */
export function shippingTick(dt, t, ctx) {
  if (DEMO() || !G.world || !G.traffic || !G.ship) return;
  const world = G.world, tr = G.traffic, ship = G.ship;
  if (!HB.done || HB.seed !== SEED()) { scanStep(world); return; }
  if (!fleet) buildFleet(world);
  if (!fleet.length) return;
  const now = clock(); refreshLost(now);
  marketTick(now);
  const dread = rt.dread || 0;

  // ---- the raids in the window (today's and yesterday's), and what each shows
  let slot = 0;
  for (let k = Math.floor(now); k >= Math.floor(now) - 1; k--) {
    const r = rawRaid(k); if (!r || tr.noRaiders || now < r.T || now >= r.Tend + BURN) continue;
    const fighting = now < r.Tend, f = r.f;
    let x = r.x, z = r.z;
    if (fighting) { posAt(f, now); x = P.x; z = P.z; }
    const far = Math.hypot(x - ship.pos.x, z - ship.pos.z) > 520;
    const amp = fighting ? 1 : 1 - (now - r.Tend) / BURN;
    plumeAt(slot++, r, now, fighting, amp, x, z, ctx && ctx.light != null ? ctx.light : 1, far);
    if (!fighting && r.sunk && !S().scar[r.k]) { S().scar[r.k] = 1; scarce(r); }   // the hull is down: the water she was bound for is short, once
  }
  for (; slot < PLUMES.length; slot++) PLUMES[slot].g.visible = false;

  // ---- merchants in range: build, steer by the clock, put away
  for (const f of fleet) {
    posAt(f, now);
    const d = Math.hypot(P.x - ship.pos.x, P.z - ship.pos.z), s = live.get(f.i), gone = isLost(f.i, now) || !allowed(f, dread) || tr.none;
    if (s && (s.sinking || s.sinkT > 0)) { if (s.sinkT > 5 || !tr.ships.includes(s)) live.delete(f.i); continue; }
    if (s && !tr.ships.includes(s)) { live.delete(f.i); continue; }   // (traffic took her away)
    if (!s) {
      if (gone || d > SHOW_R) continue;
      const fac = FACTIONS[f.faction] ? f.faction : 'free', n = tr.spawnAt(f.kind, fac, P.x, P.z, P.h, 'live', P.docked ? 0 : f.spd);
      n.special = 'merchant'; n.name = 'the ' + f.name; n.hostile = false; n.state = 'none'; n.sched = f.i; live.set(f.i, n); continue;
    }
    if (d > DROP_R || (gone && d > 110)) { dropShip(tr, s); live.delete(f.i); continue; }
    if (gone) { s.speed = 0; continue; }
    s.x = P.x; s.z = P.z; s.speed = P.docked ? 0 : f.spd;
    s.heading += clamp(angleDiff(s.heading, P.h), -0.9 * dt, 0.9 * dt);
  }

  // ---- the raider alongside, when the fight is near enough to see (both ships built; the plume is the same one)
  let q = null;
  for (let k = Math.floor(now); k >= Math.floor(now) - 1 && !q; k--) { const rr = rawRaid(k); if (rr && now >= rr.T && now < rr.Tend + 0.02) q = rr; }
  const m = q ? live.get(q.i) : null;
  if (q && m && !tr.noRaiders) {
    if (raiderK !== q.k) {
      if (raiderShip && tr.ships.includes(raiderShip)) dropShip(tr, raiderShip);
      raiderShip = null; raiderK = q.k;
      if (now < q.Tend - 0.005) { raiderShip = tr.spawnAt('schooner', q.region === 'reef' ? 'reef' : 'free', m.x + 24, m.z, 0, 'live', 6); raiderShip.special = 'skirmish'; raiderShip.state = 'done'; raiderShip.hostile = false; raiderShip.name = 'a raider'; }
    }
    if (raiderShip && tr.ships.includes(raiderShip) && !raiderShip.sinking) {
      const a = (now * DAYSEC * 0.08) % (Math.PI * 2);
      raiderShip.x = m.x + Math.cos(a) * 24; raiderShip.z = m.z + Math.sin(a) * 24; raiderShip.heading = a + Math.PI; raiderShip.speed = 6;
      raiderShip.cd = (raiderShip.cd || 1) - dt;
      if (raiderShip.cd <= 0 && now < q.Tend && G.combat) { raiderShip.cd = 1.6 + Math.random() * 1.6; G.combat.puff(raiderShip.x - Math.cos(a) * 1.5, 2.2, raiderShip.z - Math.sin(a) * 1.5, 0.7); if (q.sunk) G.combat.puff(m.x, 3, m.z, 0.9); }
    }
    if (now >= q.Tend) {   // decided: the loser goes down where she lies
      if (q.sunk) { if (!m.sinking) { m.sinking = true; m.speed = 0; } } else if (raiderShip && !raiderShip.sinking) raiderShip.sinking = true;
    }
  } else if (raiderShip && (!q || !tr.ships.includes(raiderShip))) { if (tr.ships.includes(raiderShip) && !raiderShip.sinking) dropShip(tr, raiderShip); raiderShip = null; raiderK = -1; }

  // ---- dynamic wrecks (a small pool: the last MAX_WRECKS raids' losers, WRECK_DAYS each), re-seated when their water loads
  if ((wreckT -= dt) > 0) return; wreckT = 1.2;
  const sea = G.sea; if (!sea) return;
  const want = new Set(), sv = S().salv;
  for (let k = Math.floor(now); k >= Math.floor(now) - WRECK_DAYS && want.size < MAX_WRECKS; k--) {
    const rr = rawRaid(k); if (!rr || now < rr.Tend || now >= rr.Tend + WRECK_DAYS || tr.noRaiders) continue;
    const id = 'sw:' + rr.k; want.add(id);
    let w = WR.get(id);
    if (!w) WR.set(id, w = { r: rr, o: null });
    if (w.o && w.o.mesh && w.o.mesh.parent) { if (w.o.salvaged && !sv[id]) sv[id] = 1; continue; }
    w.o = null;
    if (Math.hypot(rr.x - ship.pos.x, rr.z - ship.pos.z) > 420) continue;
    const o = sea.addWreck(rr.x, rr.z, id, dreadAtDistance(Math.hypot(rr.x, rr.z)), hash2(rr.k, SEED(), 99) % 100000);
    if (o) { o.salvaged = !!sv[id]; w.o = o; }
  }
  for (const [id, w] of WR) if (!want.has(id)) { if (w.o) sea.removeWreck(id); WR.delete(id); }
}

/** tests and the dev panel: where the fleet is at clock t (default now), and the raids around it */
export function shippingDebug(t = clock()) {
  if (!fleet) return { ready: false, harbours: HB.list.length, scanned: HB.done };
  refreshLost(t);
  const ships = fleet.map((f) => { posAt(f, t); return { i: f.i, name: f.name, kind: f.kind, x: Math.round(P.x), z: Math.round(P.z), docked: P.docked, lost: isLost(f.i, t), stops: [...new Set(f.legs.map((l) => l.from.d.name))], cycleDays: +f.total.toFixed(2) }; });
  const raids = []; for (let k = Math.floor(t) - 6; k <= Math.floor(t) + 6; k++) { const r = rawRaid(k); if (r) raids.push({ k, ship: r.f.name, T: +r.T.toFixed(3), x: Math.round(r.x), z: Math.round(r.z), region: r.region, sunk: r.sunk, th: +r.th.toFixed(2) }); }
  return { ready: true, harbours: HB.list.length, ships, raids };
}
