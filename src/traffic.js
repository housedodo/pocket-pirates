import { armRaider, raiderSubmits, raiderSpared, raiderWatch, huntSpeed, SUBMIT_AT, SPARED_AT } from './systems/danger.js';
import { raiderChance } from './regions.js';
import { rt } from './core/runtime.js';
import * as THREE from 'three';
import { shipGeos, hullDeck } from './ship.js';
import { Builder } from './builder.js';
import { TILE } from './textures.js';
import { mats, psxMaterial, getAtlas } from './psx.js';
import { sunModel } from './painted.js';
import { waveHeight } from './ocean.js';
import { hullWater, rideWaves } from './float.js';
import { Wake } from './wake.js';
import { angleDiff, lerp, clamp, hash2 } from './util.js';
import { sectorAt, FACTIONS } from './sectors.js';
import { fishTick } from './boatfishing.js';

// Other vessels on the sea. A handful of different designs, each sailing under the colours of
// the sector it spawned in. Cheerful at first, drifting derelicts at mid dread, pale ghost ships at the end.
// Few on purpose: the sea should feel big, and every sail you see is worth a look.
export const KINDS = {
  fisher:   { label: 'fishing boat',    scale: 0.75, speed: [4, 6],     hull: [1, 1, 1],         masts: [{ z: null, s: 0.95 }], jib: true },
  merchant: { label: 'merchant brig',   scale: 1.1,  speed: [5, 6.5],   hull: [1.05, 1.05, 1.2], masts: [{ z: null, s: 1.1 }], jib: true },
  schooner: { label: 'schooner',        scale: 0.95, speed: [7, 9],     hull: [0.82, 0.9, 1.5],  masts: [{ z: null, s: 0.85 }, { z: 1.8, s: 0.75, extra: true }], jib: true },
  galleon:  { label: 'galleon',         scale: 1.3,  speed: [3.5, 5],   hull: [1.35, 1.3, 1.5],  masts: [{ z: null, s: 1.2 }, { z: 1.9, s: 0.95, extra: true }, { z: -2.7, s: 0.8, extra: true }], jib: false, castle: true },
  canoe:    { label: 'outrigger canoe', scale: 0.8,  speed: [2.8, 4],   hull: [1, 1, 1],         masts: [], jib: false, canoe: true },
};

const HP = { fisher: 30, merchant: 55, schooner: 50, galleon: 95, canoe: 20 };
const armed = (s, hostile) => Object.assign(s, { hostile, hp: HP[s.kind], maxHp: HP[s.kind], engaged: false, fireCd: 2 + Math.random() * 2, circle: Math.random() < 0.5 ? -1 : 1, sinking: false, sinkT: 0 });

// ---- every harbour has a fishing boat with a routine: out at dawn, back at dusk. Some days it does not go out;
// in wrong water, now and then it stays out all night and is back before dawn with nobody aboard.
export function boatStatus(d, dayN, dread, seed) {
  const kind = (n) => { const v = hash2(Math.round(d.x), Math.round(d.z), seed + n * 977) % 11; return v === 0 ? 'stayed' : dread >= 0.4 && v === 5 ? 'lost' : 'normal'; };
  return { today: kind(dayN), yesterday: kind(dayN - 1) };
}
/** an ordinary day of a harbour boat, 0 = at her berth, 1 = at the fishing spot (before easing): out after dawn, home by dusk, and on
 *  two days in three she comes in once in between, lands her catch, lies a while and goes out again (owner, 2026-12-28) */
export const LEG = 1.25;   // game hours for a visit's way in, its stay, and its way out
export function boatDay(h, d, dayN, seed) {
  if (h < 6.5) return 0;
  if (h < 8) return (h - 6.5) / 1.5;
  if (h >= 17.5) return 0;
  if (h >= 15.5) return 1 - (h - 15.5) / 2;
  const v = hash2(Math.round(d.x), Math.round(d.z), seed + dayN * 613 + 7);
  if (v % 3 === 0) return 1;
  const u = (h - 8.5 - (v % 13) * 0.25) / LEG;   // she turns for home between 8:30 and 11:30
  return u <= 0 || u >= 3 ? 1 : u < 1 ? 1 - u : u < 2 ? 0 : u - 2;
}
let flagGeo = null;
function getFlagGeo() {
  if (flagGeo) return flagGeo;
  const b = new Builder(); b.doubleSided = true;
  b.tri([0, 0.5, 0], [0, 0, 0], [0, 0.25, 1.5], '#ffffff', TILE.flag, [[0, 1], [0, 0], [1, 0.5]]);
  return (flagGeo = b.geometry());
}

// the lantern of another ship: a small warm halo (two crossed discs, so it shows from any side) and a pool on the water, with the world's lamp
// material (mats.glow: additive, carries through the dark, dimmed by your own lamp's glare, brighter with it out). Lit at night and in a storm;
// derelicts and ghost ships carry none. (owner 2026-11-18: other ships have a lantern so they are slightly visible in the dark)
export function radialGeo(flat) {
  const pos = [], col = [], segs = 10, rings = 3;
  const v = (i, r) => { const a = (i / segs) * Math.PI * 2, q = (r / rings); return [Math.cos(a) * q, Math.sin(a) * q, 0, 1, 1, 1, Math.pow(1 - q, 1.4)]; };
  for (let r = 0; r < rings; r++) for (let i = 0; i < segs; i++) {
    const a = v(i, r), b = v(i + 1, r), c = v(i + 1, r + 1), d = v(i, r + 1);
    for (const q of [a, c, b, a, d, c]) { pos.push(q[0], q[1], q[2]); col.push(q[3], q[4], q[5], q[6]); }
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute('color', new THREE.Float32BufferAttribute(col, 4));
  if (flat) g.rotateX(-Math.PI / 2);
  return g;
}
let LAMP_GEO = null;

export class Traffic {
  constructor(scene, world, seed) {
    this.scene = scene; this.world = world; this.seed = seed;
    this.ships = [];
    this.timer = 8;
    this.nextId = 1;
    this.tmp = new THREE.Vector3();
    const atlas = getAtlas();
    this.hullMats = {}; this.sailMats = {}; this.flagMats = {}; this.plainFlags = {};
    for (const f of Object.values(FACTIONS)) {
      const hm = sunModel(psxMaterial({ map: atlas, vertexColors: true, dark: true, alphaTest: 0.5, side: THREE.DoubleSide }));
      hm.color.setRGB(1, 1, 1).lerp(new THREE.Color(...f.tint), 0.3);
      const sm = sunModel(psxMaterial({ map: atlas, vertexColors: true, dark: true, side: THREE.DoubleSide, key: 'S' }), { amb: 0.8, thru: true });
      sm.color.setRGB(...f.tint);
      const fm = psxMaterial({ map: atlas, vertexColors: true, dark: true, side: THREE.DoubleSide, key: 'S' });
      sunModel(fm, { thru: true });
      fm.color.set(f.color);
      this.plainFlags[f.id] = psxMaterial({ map: atlas, vertexColors: true, dark: true, side: THREE.DoubleSide, key: 'S' }); this.plainFlags[f.id].color = fm.color;   // a named raider's flag stays as it was
      this.hullMats[f.id] = hm; this.sailMats[f.id] = sm; this.flagMats[f.id] = fm;
    }
    const ghost = { map: atlas, vertexColors: true, dark: true, side: THREE.DoubleSide, transparent: true, opacity: 0.5, depthWrite: false, color: 0x9fe8d8 };
    this.distressMat = psxMaterial({ map: atlas, vertexColors: true, dark: true, side: THREE.DoubleSide, key: 'S' }); this.distressMat.color.set('#f07018');   // the orange flag (red is the Gull's, yellow is fever's) of a boat in distress (systems/tow.js)
    this.ghostHull = psxMaterial({ ...ghost, key: 'Gh' });
    this.ghostSail = psxMaterial({ ...ghost, key: 'Gs' });
  }

  pickKind(faction) {
    let r = Math.random();
    for (const [k, w] of Object.entries(faction.weights)) { if (r < w) return k; r -= w; }
    return 'fisher';
  }

  build(kindKey, faction, ghost) {
    const K = KINDS[kindKey], g = shipGeos(), [hx, hy, hz] = K.hull;
    const root = new THREE.Group(); root.rotation.order = 'YXZ'; root.scale.setScalar(K.scale);
    const hullMat = ghost ? this.ghostHull : this.hullMats[faction.id];
    const sailMat = ghost ? this.ghostSail : this.sailMats[faction.id];
    const hull = new THREE.Mesh(K.canoe ? g.canoe : g.hull, hullMat);
    hull.scale.set(hx, hy, hz); root.add(hull);
    if (K.castle) { const c = new THREE.Mesh(g.castle, hullMat); c.scale.set(hx, hy, hz); root.add(c); }
    const sails = [];
    K.masts.forEach((m, i) => {
      const mz = m.z === null ? -0.3 * hz : m.z;
      if (m.extra) { const mm = new THREE.Mesh(g.mast, hullMat); mm.position.set(0, 0.3, mz); mm.scale.setScalar(m.s); root.add(mm); }
      const pivot = new THREE.Group(); pivot.position.set(0, 1.0 * hy, mz);
      const sail = new THREE.Mesh(g.sail, sailMat); pivot.add(sail); root.add(pivot);
      sails.push({ pivot, sail, s: m.s, jib: null });
    });
    if (K.jib && sails.length) {
      const jib = new THREE.Mesh(g.jib, sailMat); jib.scale.z = hz; root.add(jib);
      sails[0].jib = jib;
    }
    if (K.canoe) { // triangular sail on the dugout
      const pivot = new THREE.Group(); pivot.position.set(0, -0.5, -0.2);
      const sail = new THREE.Mesh(g.jib, sailMat); sail.scale.set(1, 0.8, 0.9); pivot.add(sail); root.add(pivot);
      sails.push({ pivot, sail, s: 1, jib: null, canoe: true });
    }
    const flag = new THREE.Mesh(getFlagGeo(), ghost ? this.ghostSail : this.flagMats[faction.id]);
    flag.position.set(0, K.canoe ? 3.4 : 6.95 * hy * (K.masts[0] ? K.masts[0].s * 0.93 : 1), K.canoe ? -0.2 : -0.3 * hz);
    root.add(flag);
    let lamps = null;
    if (!ghost) {
      LAMP_GEO = LAMP_GEO || { halo: radialGeo(false), pool: radialGeo(true) };
      lamps = new THREE.Group(); lamps.visible = false;
      const spots = K.canoe ? [[0, 1.6, -0.2, 1]] : [[0, 2.55 * hy, 2.9 * hz, 1], [0, 1.55 * hy, -3.2 * hz, 0.55]];   // the stern lantern, and a smaller one at the bow
      for (const [x, y, z, k] of spots) {
        const a = new THREE.Mesh(LAMP_GEO.halo, mats.glow), b = new THREE.Mesh(LAMP_GEO.halo, mats.glow);
        b.rotation.y = Math.PI / 2;
        for (const m of [a, b]) { m.position.set(x, y, z); m.scale.setScalar(2.6 * k); m.renderOrder = 3; m.frustumCulled = false; lamps.add(m); }
      }
      const pool = new THREE.Mesh(LAMP_GEO.pool, mats.glow); pool.position.set(0, -0.15, 1.2 * hz); pool.scale.set(5.5 * hx, 1, 6.5 * hz); pool.renderOrder = 3; pool.frustumCulled = false; lamps.add(pool);
      root.add(lamps);
    }
    return { root, sails, flag, lamps };
  }

  spawn(ship, dread) {
    const ang = Math.random() * Math.PI * 2, dist = 230 + Math.random() * 70;
    const x = ship.pos.x + Math.cos(ang) * dist, z = ship.pos.z + Math.sin(ang) * dist;
    if (this.world.nearest(x, z, 30)) return;
    const mode = dread < 0.4 ? 'live' : dread < 0.7 ? 'derelict' : 'ghost';
    const sector = sectorAt(x, z, this.seed), faction = mode === 'ghost' ? FACTIONS.drowned : sector.faction;
    const kind = this.pickKind(faction), K = KINDS[kind];
    const aim = Math.atan2(ship.pos.x - x + (Math.random() - 0.5) * 200, -(ship.pos.z - z + (Math.random() - 0.5) * 200));
    const parts = this.build(kind, faction, mode === 'ghost');
    this.scene.add(parts.root);
    const hostile = !this.noRaiders && mode === 'live' && Math.random() < raiderChance(faction.id, !!this.quiet) && !this.ships.some((q) => q.hostile && !q.sinking);   // the Reef always; the Cays by day only (regions.js)   // raiders are rare: one at a time, now and then   // no raiders until you have cannons
    this.ships.push(armed({
      ...parts, id: this.nextId++, kind, mode, faction, sector, x, z, heading: aim,
      speed: mode === 'live' ? K.speed[0] + Math.random() * (K.speed[1] - K.speed[0]) : mode === 'derelict' ? 1.2 : 3.2,
      age: 0, sgn: 1, roll: Math.random(), state: 'none', seed: Math.floor(Math.random() * 1e9),
      name: `${faction.name} ${hostile ? 'raider' : K.label}`,
    }, hostile));
    const s = this.ships[this.ships.length - 1];
    if (hostile) armRaider(s);   // her hull for her water and the day (systems/danger.js)
    if (!hostile && mode === 'live' && faction.id === 'crown' && Math.random() < 0.15) { s.special = 'customs'; s.name = 'Customs cutter'; }   // the Crown checks what you carry (regions.js)
  }

  /** place a specific ship (also used by tests) */
  spawnAt(kind, factionId, x, z, heading, mode = 'live', speed = null, hostile = false) {
    const K = KINDS[kind], faction = FACTIONS[factionId], parts = this.build(kind, faction, mode === 'ghost');
    this.scene.add(parts.root);
    const s = armed({
      ...parts, id: this.nextId++, kind, mode, faction, sector: sectorAt(x, z, this.seed), x, z, heading,
      speed: speed === null ? (mode === 'live' ? K.speed[0] : 1.2) : speed, age: 0, sgn: 1, roll: Math.random(), state: 'none', seed: Math.floor(Math.random() * 1e9), name: `${faction.name} ${hostile ? 'raider' : K.label}`,
    }, hostile);
    if (hostile) armRaider(s);
    this.ships.push(s);
    return s;
  }

  /** hulls the player's ship cannot sail through: other vessels and the harbour fishing boats */
  solids(out) {
    for (const s of this.ships) {
      if (s.sinking || s.sinkT > 0 || s.towed) continue;
      const K = KINDS[s.kind], hd = s.heading;
      out.push({ x: s.x, z: s.z, ax: Math.sin(hd), az: -Math.cos(hd), hl: 1.7 * K.scale, r: 1.1 * K.scale });
    }
    if (this.rboats) for (const b of this.rboats.values()) { const hd = -b.root.rotation.y; out.push({ x: b.root.position.x, z: b.root.position.z, ax: Math.sin(hd), az: -Math.cos(hd), hl: 1.3, r: 0.9 }); }
    return out;
  }

  /** closest ship that can still be hailed */
  nearestHail(x, z, range = 24) {
    let best = null, bd = range;
    for (const s of this.ships) {
      if (s.state !== 'none' || s.sinking || (s.mode === 'live' && !s.crew && s.special !== 'market')) continue;   // an ordinary ship calls out by herself (systems/calls.js)
      const d = Math.hypot(s.x - x, s.z - z) - 2 * KINDS[s.kind].scale;
      if (d < bd) { bd = d; best = s; }
    }
    return best;
  }

  /** things that come on a schedule: the floating market on Friday daytimes, the regatta on Sunday afternoons */
  schedule(dt, ship, sc) {
    const h = sc.hour, bright = sc.dread < 0.4;
    // a boat in distress (systems/tow.js): the first after a few minutes, then one now and then, only in the bright waters and only one at a time
    this.distressT = (this.distressT == null ? 150 + Math.random() * 150 : this.distressT) - dt;
    if (this.distressT <= 0 && this.distressOK && bright && !this.tow && !this.ships.some((s) => s.special === 'distress')) {
      this.distressT = 420 + Math.random() * 300;
      const a = Math.random() * 6.28, d = 140 + Math.random() * 60, x = ship.pos.x + Math.cos(a) * d, z = ship.pos.z + Math.sin(a) * d;
      if (!this.world.nearest(x, z, 40)) {
        const sector = sectorAt(x, z, this.seed), s = this.spawnAt(Math.random() < 0.5 ? 'canoe' : 'fisher', sector.faction.id, x, z, Math.random() * 6.28, 'live', 0);
        s.special = 'distress'; s.name = 'boat in distress'; s.roll = 0; s.hostile = false; s.flag.material = this.distressMat; s.flag.scale.setScalar(1.8);
      }
    }
    const mk = this.ships.find((s) => s.special === 'market');
    const marketTime = sc.wd === 4 && h >= 8.5 && h < 17.5 && bright;
    if (marketTime && !mk && this.mkDay !== sc.dayN) {
      const a = Math.random() * 6.28, d = 150 + Math.random() * 50, x = ship.pos.x + Math.cos(a) * d, z = ship.pos.z + Math.sin(a) * d;
      if (!this.world.nearest(x, z, 35)) {
        this.mkDay = sc.dayN;
        const s = this.spawnAt('merchant', 'free', x, z, Math.random() * 6.28, 'live', 0.55);
        s.special = 'market'; s.name = 'The Floating Market'; s.roll = 0; s.hostile = false;
        if (this.onEvent) this.onEvent('market', s);
      }
    }
    if (mk && !marketTime && !mk.leaving) { mk.leaving = true; mk.speed = 4.5; mk.heading += Math.PI * 0.6; }   // the market packs up at dusk and sails on
    if (sc.wd === 6 && h >= 13 && h < 16 && bright && this.regDay !== sc.dayN && !(this.holdRegatta && this.holdRegatta())) {   // in Home Sound the regatta races instead (systems/race.js)
      const a = Math.random() * 6.28, x0 = ship.pos.x + Math.cos(a) * 240, z0 = ship.pos.z + Math.sin(a) * 240;
      const px = -Math.sin(a), pz = Math.cos(a);   // pass the player's position at a lateral offset
      const tx = ship.pos.x + px * 55, tz = ship.pos.z + pz * 55, hd = Math.atan2(tx - x0, -(tz - z0));
      if (!this.world.nearest(x0, z0, 40)) {
        this.regDay = sc.dayN;
        ['canoe', 'fisher', 'canoe', 'fisher', 'canoe'].forEach((k, i) => {
          const back = i * 22, lat = (i % 2 ? 1 : -1) * 7, x = x0 - Math.sin(hd) * back + Math.cos(hd) * lat, z = z0 + Math.cos(hd) * back + Math.sin(hd) * lat;
          const s = this.spawnAt(k, 'free', x, z, hd, 'live', KINDS[k].speed[1] * (0.95 + Math.random() * 0.1));
          s.special = 'regatta'; s.name = `Regatta boat ${i + 1}`;
        });
        if (this.onEvent) this.onEvent('regatta');
      }
    }
  }

  /** the harbour fishing boats, placed from the clock alone (so they are always where the hour says) */
  routines(dt, t, ctx) {
    const { ship, wave, dread } = ctx, sc = ctx.sched; if (!sc) return;
    this.rboats = this.rboats || new Map();
    for (const [id, b] of this.rboats) {
      const isl = this.world.islands.get(id);
      if (!isl || Math.hypot(isl.desc.x - ship.pos.x, isl.desc.z - ship.pos.z) > 430) { this.scene.remove(b.root); this.rboats.delete(id); }
    }
    for (const [id, isl] of this.world.islands) {
      const d = isl.desc;
      if (d.type !== 'harbour' || !d.dock || this.rboats.has(id) || Math.hypot(d.x - ship.pos.x, d.z - ship.pos.z) > 380) continue;
      const faction = sectorAt(d.x, d.z, this.seed).faction, parts = this.build('fisher', faction, false); this.scene.add(parts.root);
      const th = d.dock.th, dx = Math.cos(th), dz = Math.sin(th), px = -dz, pz = dx, R = Math.hypot(d.dock.x, d.dock.z) - 10;
      const j = d.jetty, jx = j ? Math.cos(j.th) : dx, jz = j ? Math.sin(j.th) : dz, bR = j ? j.z1 - 2 : R + 10, bs = j ? j.side * 3.6 : 6;   // its berth: beside the side jetty, on the far side from the main pier (world.js)
      const berth = [d.x + jx * bR - jz * bs, d.z + jz * bR + jx * bs];
      this.rboats.set(id, { ...parts, d, faction: faction.id, th: j ? j.th : th, berth, spot: [d.x + dx * (R + 85) - px * 28, d.z + dz * (R + 85) - pz * 28], name: `${d.name}'s fishing boat` });
    }
    const h = sc.hour;
    for (const b of this.rboats.values()) {
      const st = sc.landed && sc.landed(b.d.id) ? { today: 'lost', yesterday: 'lost' } : boatStatus(b.d, sc.dayN, dread, this.seed);   // where a low throw landed: out, and not back (systems/landing.js)
      let k = 0;   // 0 at the berth, 1 at the fishing spot
      if (st.today === 'stayed') k = 0;
      else if (st.yesterday === 'lost' && h < 6.5) k = 1;                     // still out where it spent the night
      else if (st.yesterday === 'lost' && h < 8) k = 1 - (h - 6.5) / 1.5;      // and home again by itself
      else if (st.today === 'lost') k = h < 6.5 ? 0 : h < 8 ? (h - 6.5) / 1.5 : 1;   // goes out and does not come back
      else k = boatDay(h, b.d, sc.dayN, this.seed);
      k = k * k * (3 - 2 * k);
      b.k = k;
      const x = lerp(b.berth[0], b.spot[0], k), z = lerp(b.berth[1], b.spot[1], k);
      const away = Math.atan2(b.spot[0] - b.berth[0], -(b.spot[1] - b.berth[1]));
      const moving = k > 0.02 && k < 0.98, back = st.today !== 'lost' && (h >= 15.5 || (h >= 8 && boatDay(h + 0.05, b.d, sc.dayN, this.seed) < boatDay(h, b.d, sc.dayN, this.seed))) || (st.yesterday === 'lost' && h >= 6.5 && h < 8);
      let hd = moving ? (back ? away + Math.PI : away) : k >= 0.98 ? away + 1.2 + Math.sin(t * 0.07) * 0.5 : b.th + Math.PI / 2;
      const wh = waveHeight(x, z, t, wave);
      b.root.position.set(x, wh + 0.1, z);
      b.root.rotation.set(Math.sin(t * 0.9 + x) * 0.04, -hd, Math.cos(t * 0.7 + z) * 0.05);
      // at her spot she fishes from time to time (boatfishing.js); not when she is out there with nobody aboard
      const able = k >= 0.98 && st.today === 'normal' && !(st.yesterday === 'lost' && h < 8);
      const inK = fishTick(b, this.hullMats[b.faction], dt, t, able, Math.abs(b.d.x * 0.37 + b.d.z * 0.71), (p) => {
        const near = Math.hypot(p.x - ship.pos.x, p.z - ship.pos.z);
        if (near < 220 && this.onSplash) this.onSplash(p.x, p.z, wave, t, near);
      });
      const furl = moving || k >= 0.98 ? 1 - 0.78 * inK : 0.22;
      for (const sl of b.sails) { sl.pivot.rotation.y = 0.5; sl.sail.scale.x = 1; sl.pivot.scale.set(sl.s, furl * sl.s, sl.s); if (sl.jib) { sl.jib.scale.x = 1; sl.jib.scale.y = furl; } }
      b.flag.rotation.y = Math.PI + Math.sin(t * 8) * 0.2;
      b.root.visible = !(b.d.type === 'harbour' && st.today === 'lost' && false);
    }
  }

  update(dt, t, ctx) {
    if (ctx.sched) this.hour = ctx.sched.hour;
    this.quiet = !!ctx.quiet;   // the Cays' night quiet (regions.js caysQuiet)
    const { ship, dread, wave, wind } = ctx;
    this.routines(dt, t, ctx);
    this.timer -= dt;
    const want = this.none ? 0 : dread < 0.7 ? 2 : 1;   // none: the Unseen Throw's empty sea (systems/endgame.js)
    if (this.timer <= 0) {
      this.timer = 10;
      if (this.ships.filter((q) => !q.special).length < want && Math.random() < 0.6) this.spawn(ship, dread);
    }
    if (ctx.sched) this.schedule(dt, ship, ctx.sched);

    for (let i = this.ships.length - 1; i >= 0; i--) {
      const s = this.ships[i], K = KINDS[s.kind];
      if (s.crew && s.flag.material === this.flagMats[s.faction.id]) s.flag.material = this.plainFlags[s.faction.id];   // (hull and sails: systems/raiders.js paints her its own)
      s.age += dt;
      if (s.vanish) { this.scene.remove(s.root); if (s.wake) s.wake.dispose(this.scene); this.ships.splice(i, 1); continue; }
      if (s.towed) {   // on the line, astern of the Gull (systems/tow.js)
        const hd = ship.heading, k = Math.min(1, dt * 1.3);
        s.x += (ship.pos.x - Math.sin(hd) * 17 - s.x) * k; s.z += (ship.pos.z + Math.cos(hd) * 17 - s.z) * k;
        s.heading += clamp(angleDiff(s.heading, hd), -1.2 * dt, 1.2 * dt); s.speed = 0;
      }
      if (s.sinking) { s.sinkT += dt; s.speed *= Math.max(0, 1 - dt); if (s.sinkT > 5) { this.scene.remove(s.root); if (s.wake) s.wake.dispose(this.scene); this.ships.splice(i, 1); continue; } }
      else if (s.hostile) {
        const dx = ship.pos.x - s.x, dz = ship.pos.z - s.z, dd = Math.hypot(dx, dz);
        const knows = s.crew ? true : raiderWatch(s, dd, dt);
        if (!s.hostile) continue;   // shaken off this frame
        s.engaged = knows && dd < 85;
        const sight = rt.darkSight ?? 1;   // running dark at night they lose you sooner and find you later (systems/seacraft.js, improvement 7)
        if (s.crew && dd > (s.crew === 'wolves' ? 420 : 210) * sight && s.age > 20) s.hostile = false;   // they give up the chase when you pull away
        if (dread > 0.55) { s.hostile = false; s.engaged = false; s.heading = Math.atan2(-dx, dz); s.speed = K.speed[1]; }   // in deep water the raiders want nothing to do with you: they break off and run (2026-11-13)
        else if (s.submitted || (!s.crew && s.hp < s.maxHp * SUBMIT_AT)) {   // beaten, she strikes her colours and runs (systems/danger.js mercy): let her go, or run her down
          if (!s.submitted) { s.submitted = true; if (s.flag) s.flag.visible = false; raiderSubmits(s); }
          s.engaged = false; s.heading += clamp(angleDiff(s.heading, Math.atan2(-dx, dz)), -0.9 * dt, 0.9 * dt); s.speed = K.speed[1] * 0.9;
          if (dd > SPARED_AT) { s.hostile = false; if (!s.hunted) raiderSpared(s); }   // hull down: gone
        } else if (s.hp < s.maxHp * 0.25) {   // (a named ship) badly hurt she runs (G-22): turns away at her slow speed and stops firing; still yours to sink
          s.engaged = false; s.heading += clamp(angleDiff(s.heading, Math.atan2(-dx, dz)), -0.7 * dt, 0.7 * dt); s.speed = K.speed[0];
        } else if (s.crew === 'wolves' && !s.struck) {   // the Red Widow steers and sets her own pace (systems/raiders.js crewTick): she is faster than the Gull, always
        } else if (knows && (s.crew ? dd < 170 * sight : true)) {
          let want = Math.atan2(dx, -dz);
          if (dd < 50 && !(ship.speed < 3.5 && (s.threat || 0) >= 0.85)) want += s.circle * 1.45;   // she circles a ship under way; one lying still she comes alongside to board (systems/danger.js)
          if (!(s.engaged && s.warned)) s.heading += clamp(angleDiff(s.heading, want), -0.7 * dt, 0.7 * dt);   // she holds her turn between the tell and the shot (combat.js)
          s.speed = s.crew ? K.speed[1] * 0.95 : huntSpeed(s, K.speed[1], wind);
        } else s.speed = Math.max(s.speed, K.speed[0]);   // never idle in the water
      }
      if (s.special === 'customs' && !s.inspected) {   // a customs cutter comes alongside once, looks in the hold, and goes on its way
        const dx = ship.pos.x - s.x, dz = ship.pos.z - s.z, dd = Math.hypot(dx, dz);
        if (dd < 200 * (rt.darkSight ?? 1)) { s.heading += clamp(angleDiff(s.heading, Math.atan2(dx, -dz)), -0.6 * dt, 0.6 * dt); s.speed = KINDS[s.kind].speed[1]; }   // a dark ship slips past the cutter more easily
        if (dd < 24) { s.inspected = true; s.heading += Math.PI * 0.6; if (this.onCustoms) this.onCustoms(s); }
      }
      if (s.mode === 'derelict') s.heading += Math.sin(s.age * 0.07 + i) * 0.03 * dt;
      const rigK = s.struck ? 0.12 : s.rig == null ? 1 : 0.3 + 0.7 * s.rig;   // chain shot tears the rigging: she slows, and dismasted she only drifts (combat.js)
      if (s.struck && s.hostile) { s.engaged = false; s.heading += 0.05 * dt; }
      const reefK = ctx.reef ? ctx.reef(s.x, s.z) : 1;   // a ship in a front shortens sail (systems/fronts.js)
      s.x += Math.sin(s.heading) * s.speed * rigK * reefK * dt; s.z -= Math.cos(s.heading) * s.speed * rigK * reefK * dt;
      if (s.mode !== 'ghost') {
        this.tmp.set(s.x, 0, s.z);
        if (this.world.collide(this.tmp, 3.5 * K.scale)) { s.x = this.tmp.x; s.z = this.tmp.z; s.heading += 0.9 * dt + 0.02; }
      }
      const dist = Math.hypot(s.x - ship.pos.x, s.z - ship.pos.z);
      if (dist > 390) { this.scene.remove(s.root); if (s.wake) s.wake.dispose(this.scene); this.ships.splice(i, 1); continue; }

      const fx = Math.sin(s.heading), fz = -Math.cos(s.heading), rx = Math.cos(s.heading), rz = Math.sin(s.heading);
      const rel = angleDiff(s.heading, wind.dir), sgn = rel >= 0 ? 1 : -1;
      // the same floating as the player's ship (float.js): a stiff buoyant spring that follows the water, heels with the wind, squats at speed
      const sp = clamp(s.speed / 10, 0, 1.2);
      const F = s.float || (s.float = {});
      rideWaves(F, hullWater(s.x, s.z, s.heading, t, wave, 4.8 * K.scale, 2.4 * K.scale), dt, { lift: 0.4 - 0.08 * sp, pitch: 0.04 * sp, roll: -Math.sin(rel) * 0.12 * (s.mode === 'derelict' ? 0.2 : 1), deck: s.sinking || K.canoe ? null : hullDeck(K.hull[0] * K.scale, K.hull[1] * K.scale, K.hull[2] * K.scale) });   // their decks stay dry too (not while one is going down)
      s.root.position.set(s.x, F.y, s.z);
      s.list = (s.list || 0) + (((s.hp < s.maxHp * 0.5) ? 0.105 * s.circle : 0) - (s.list || 0)) * Math.min(1, dt * 0.8);   // a hurt raider lists 6 deg (G-22)
      s.root.rotation.set(F.p, -s.heading, F.r + s.list + (s.salvList || 0));   // a derelict searched round after round lists further (systems/seacraft.js)
      // and its own wake (only for ships near enough to see it)
      if (dist < 220 && s.mode !== 'ghost' && !s.sinking) {
        if (!s.wake) s.wake = new Wake(this.scene, { len: 4.8 * K.scale, beam: 1.3 * K.scale });
        s.wake.update(dt, t, wave, { pos: { x: s.x, z: s.z }, heading: s.heading, speed: s.speed, max: 10 }, ctx.light ?? 1);
      } else if (s.wake) { s.wake.dispose(this.scene); s.wake = null; }
      const swing = lerp(1.4, 0.1, Math.abs(rel) / Math.PI) * sgn;
      s.sgn += (sgn - s.sgn) * Math.min(1, dt * 2);
      const flat = s.mode === 'derelict' ? 0.45 + Math.sin(t * 1.3 + i) * 0.04 : 1;
      for (const sl of s.sails) {
        sl.pivot.rotation.y += (swing - sl.pivot.rotation.y) * Math.min(1, dt * 2);
        sl.sail.scale.x = s.sgn * (sl.canoe ? 1 : 1);
        sl.pivot.scale.set(sl.s, flat * sl.s, sl.s);
        if (sl.jib) { sl.jib.scale.x = s.sgn; sl.jib.scale.y = flat; }
      }
      if (s.rig != null) s.sails.forEach((sl, k) => { sl.pivot.visible = s.rig > 0 && (k === 0 || s.rig > 0.5); if (sl.jib) sl.jib.visible = s.rig > 0.5; });   // chain shot: the extra masts go first, then the main
      if (s.struck || s.submitted) s.flag.visible = false;   // colours struck
      s.flag.rotation.y = Math.PI - rel + Math.sin(t * 8 + i) * 0.2;
      if (s.lamps) s.lamps.visible = s.mode === 'live' && !s.dark && !s.sinking && mats.glow.opacity > 0.3;   // lit at night and in a storm (the world's lamp level)
      if (s.sinking) { s.root.position.y -= s.sinkT * 0.9; s.root.rotation.z += s.sinkT * 0.25; s.root.rotation.x += s.sinkT * 0.1; }
    }
  }
}
