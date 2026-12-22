// SEA FOAM (docs/proposals/LEAD_SPEC.md 3). Two things the sea's fragment shader reads (ocean.js), neither of which touches a height:
//   - the churned water: a window of 128 x 128 units that moves with the Gull in whole texels. Sterns, pier posts and sea stacks
//     stamp it 15 times a second of game time, and it fades over 4 seconds (longer as the water gets worse);
//   - the coast: a row of shore radii for each near island (the uIsl list), so the surf follows bays and points, not a circle.
// Under the dread, shown and never explained: from the Slack the foam lingers, in the Dim and the Lid it turns to bone.
// A hull lying still makes none: a ring round her read as a game marker (seen in the first stills; no rings). `?foam=0` turns it all off.
import { U } from './psx.js';
import { WATER, NISL, waveHeight, FOAM_ON, FOAM_N, SHORE_A, SHORE_MAX, foamData, shoreData, foamTex, shoreTex } from './ocean.js';
import { shoreR } from './world.js';

const RATE = 15;               // ticks a second of game time
const LIFE = 4;                // seconds full-strength foam lasts
const JUMP = 12;               // units: the Gull further than this from where she was has jumped, not sailed
const HALF = FOAM_N / 2;
const SHIPS = 60;              // other ships within this churn the water
const SPEED_TOP = 11, OTHER_TOP = 10;   // the Gull's top speed (ship.js) and the traffic's (wake.js max)
const POOL_PAD = 6;            // no stamp in the black pool or this far round it (its inner shore)

const S3 = 0.45, S4 = 0.62;
const lingerAt = (dread) => (dread >= S4 ? 2 : dread >= S3 ? 1.5 : 1);
const foamWords = new Uint32Array(foamData.buffer);
const boneAt = (dread) => { const t = Math.min(1, Math.max(0, (dread - 0.56) / 0.12)); return t * t * (3 - 2 * t); };
/** a broken edge: the same texel of the world for a whole spell of time gives the same number 0..1 (its own hash, no shared rng) */
function grain(x, z, k) { let h = (Math.imul(x, 374761393) + Math.imul(z, 668265263) + Math.imul(k, 1274126177)) | 0; h = Math.imul(h ^ (h >>> 13), 1103515245); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; }

export class SeaFoam {
  constructor() {
    this.ox = 0; this.oz = 0;            // the window's corner in the world (whole units)
    this.acc = 0; this.fadeAcc = 0; this.tick = 0;
    this.lx = null; this.lz = null;      // where the Gull was last update
    this.rowKey = new Float64Array(NISL * 3).fill(NaN);
    this.outlines = new WeakMap();       // island -> its 64 radii as bytes
    this.marks = new WeakMap();          // island -> the rings round its posts and stacks
    this.cur = null; this.isle = null;   // (the island being looked for, and the one found: no closures made per frame)
    this.findIsle = (isl) => { const d = isl.desc, v = this.cur; if (d.x === v.x && d.z === v.y && d.r === v.z) this.isle = d; };
    this.stampIsle = (isl) => this.isleMarks(isl);
    this.stampBoat = (b) => this.harbourBoat(b);
  }

  /** empty the window (a jump: a teleport, a reload, waking off Tama). update() does this by itself when the Gull has jumped */
  reset() { foamData.fill(0); this.acc = 0; this.fadeAcc = 0; this.lx = null; foamTex.needsUpdate = true; }

  /** once a frame, after main.js has set the islands round the ship (uIsl). dt: game seconds; t, wave: the sea's time and height */
  update(dt, t, wave, ship, world, traffic, dread) {
    if (!FOAM_ON) return;
    this.shore(world);
    const x = ship.pos.x, z = ship.pos.z;
    if (this.lx === null || Math.hypot(x - this.lx, z - this.lz) > JUMP) { this.reset(); this.ox = Math.round(x) - HALF; this.oz = Math.round(z) - HALF; U.uFoamWin.value.set(this.ox, this.oz, boneAt(dread), 0); }
    this.lx = x; this.lz = z;
    this.acc += dt * RATE;
    let n = Math.floor(this.acc + 1e-6);
    if (n <= 0) return;
    this.acc -= n;
    if (n > 4) n = 4;   // a long stall is not made up
    this.t = t; this.wave = wave; this.gull = ship; this.dread = dread;
    this.scroll(Math.round(x) - HALF, Math.round(z) - HALF);
    for (let i = 0; i < n; i++) {
      this.tick++;
      this.fade(dread);
      this.stamps(ship, world, traffic);
    }
    this.clearEdges();
    U.uFoamWin.value.set(this.ox, this.oz, boneAt(dread), 0);
    foamTex.needsUpdate = true;
  }

  /** the window follows the Gull in whole texels: what was drawn stays where it was in the world */
  scroll(ox, oz) {
    const dx = ox - this.ox, dz = oz - this.oz, N = FOAM_N;
    if (!dx && !dz) return;
    this.ox = ox; this.oz = oz;
    if (Math.abs(dx) >= N || Math.abs(dz) >= N) { foamData.fill(0); return; }
    const w = N - Math.abs(dx), from = Math.max(0, dx), to = Math.max(0, -dx);
    for (let k = 0; k < N; k++) {
      const j = dz >= 0 ? k : N - 1 - k, src = j + dz, row = j * N;   // read ahead of what is written
      if (src < 0 || src >= N) { foamData.fill(0, row, row + N); continue; }
      foamData.copyWithin(row + to, src * N + from, src * N + from + w);
      if (dx > 0) foamData.fill(0, row + w, row + N); else if (dx < 0) foamData.fill(0, row, row - dx);
    }
  }
  fade(dread) {
    this.fadeAcc += 255 / (RATE * LIFE * lingerAt(dread));
    const d = Math.floor(this.fadeAcc); if (d <= 0) return;
    this.fadeAcc -= d;
    const D = foamData, Q = foamWords;   // most of the window is empty: four texels are passed over at once
    for (let w = 0; w < Q.length; w++) { if (!Q[w]) continue; for (let i = w * 4, e = i + 4; i < e; i++) { const v = D[i]; if (v) D[i] = v > d ? v - d : 0; } }
  }
  clearEdges() {
    const N = FOAM_N;
    foamData.fill(0, 0, N); foamData.fill(0, N * (N - 1));
    for (let j = 1; j < N - 1; j++) foamData[j * N] = foamData[j * N + N - 1] = 0;
  }

  // ---- stamps ----------------------------------------------------------------
  /** the texel whose corner is at (tx, tz): the stronger of what is there and s (0..1). Never the edge, never the black pool */
  put(tx, tz, s) {
    const i = tx - this.ox, j = tz - this.oz;
    if (i < 1 || j < 1 || i > FOAM_N - 2 || j > FOAM_N - 2) return;
    const P = WATER.pit; if (P && Math.hypot(tx + 0.5 - P.x, tz + 0.5 - P.z) < P.r + POOL_PAD) return;
    const v = Math.round(Math.min(1, s) * 255), k = j * FOAM_N + i;
    if (v > foamData[k]) foamData[k] = v;
  }
  /** a ring one texel wide round an ellipse (a along the unit vector (ax, az), b across it), a little broken */
  ring(x, z, ax, az, a, b, s) {
    const R = Math.ceil(Math.max(a, b) + 1), cx = Math.floor(x), cz = Math.floor(z), spell = this.tick >> 3;
    if (cx + R < this.ox || cz + R < this.oz || cx - R > this.ox + FOAM_N || cz - R > this.oz + FOAM_N) return;
    for (let tz = cz - R; tz <= cz + R; tz++) for (let tx = cx - R; tx <= cx + R; tx++) {
      const dx = tx + 0.5 - x, dz = tz + 0.5 - z, u = (dx * ax + dz * az) / a, v = (dz * ax - dx * az) / b;
      const off = (Math.sqrt(u * u + v * v) - 1) * Math.min(a, b);
      if (off < -0.5 || off >= 0.5 || grain(tx, tz, spell) < 0.2) continue;
      this.put(tx, tz, s);
    }
  }
  /** the water a stern churns: patches about size texels across that wander from side to side and leave gaps, so the track is never a stripe */
  stern(x, z, size, s) {
    const sway = Math.sin(this.tick * 0.9) * 0.6 + Math.sin(this.tick * 0.37 + 1) * 0.6, tx = Math.round(x - size / 2 + sway), tz = Math.round(z - size / 2 + sway * 0.7);
    for (let j = -1; j <= size; j++) for (let i = -1; i <= size; i++) {
      const inner = i >= 0 && j >= 0 && i < size && j < size, g = grain(tx + i, tz + j, 5);   // (the same texel answers the same each tick, so a gap stays a gap)
      if (g < (inner ? 0.35 : 0.8)) continue;
      this.put(tx + i, tz + j, s * (inner ? 0.35 + 0.65 * g : 0.45));
    }
  }

  stamps(ship, world, traffic) {
    const sp = Math.abs(ship.speed), x = ship.pos.x, z = ship.pos.z, fx = Math.sin(ship.heading), fz = -Math.cos(ship.heading);
    if (sp > 0.6) this.stern(x - fx * 2.6, z - fz * 2.6, 2, sp / SPEED_TOP);
    world.islands.forEach(this.stampIsle);
    if (!traffic) return;
    const S = traffic.ships;
    for (let i = 0; i < S.length; i++) {
      const s = S[i];
      if (s.sinking || s.mode === 'ghost' || Math.abs(s.x - x) > SHIPS || Math.abs(s.z - z) > SHIPS || Math.hypot(s.x - x, s.z - z) > SHIPS) continue;
      const k = s.root ? s.root.scale.x : 1;
      if (s.speed > 0.6) this.stern(s.x - Math.sin(s.heading) * 2.4 * k, s.z + Math.cos(s.heading) * 2.4 * k, 1, 0.5 * s.speed / OTHER_TOP);
    }
    if (traffic.rboats) traffic.rboats.forEach(this.stampBoat);
  }
  /** a harbour's fishing boat (traffic.js): k is 0 at her berth, 1 at the fishing spot, between while she sails */
  harbourBoat(b) {
    const p = b.root.position, x = this.gull.pos.x, z = this.gull.pos.z;
    if (!b.root.visible || Math.hypot(p.x - x, p.z - z) > SHIPS) return;
    const hd = -b.root.rotation.y;
    if (b.k > 0.02 && b.k < 0.98) this.stern(p.x - Math.sin(hd) * 1.8, p.z + Math.cos(hd) * 1.8, 1, 0.25);
  }
  isleMarks(isl) {
    const d = isl.desc;
    if (isl.gone || Math.hypot(d.x - this.gull.pos.x, d.z - this.gull.pos.z) > d.r * 1.8 + 30 + HALF) return;
    let m = this.marks.get(d);
    if (!m) this.marks.set(d, m = isleRings(d));
    const amp = 0.25 * Math.max(this.wave, 0.4);
    for (let i = 0; i < m.posts.length; i++) {
      const p = m.posts[i];
      if (Math.abs(p[0] - this.ox - HALF) > HALF + 4 || Math.abs(p[1] - this.oz - HALF) > HALF + 4) continue;
      const lift = Math.max(-1, Math.min(1, waveHeight(p[0], p[1], this.t, this.wave) / amp));   // the swell at its foot
      this.ring(p[0], p[1], 1, 0, p[2], p[2], 0.45 + 0.15 * lift);
    }
  }

  // ---- the coast -------------------------------------------------------------
  /** a row of shore radii for each uIsl entry, rewritten when the list changes (order included). Sandbanks and empty rows stay zero */
  shore(world) {
    const list = U.uIsl.value, key = this.rowKey;
    let changed = false;
    for (let i = 0; i < NISL; i++) {
      const v = list[i];
      if (key[i * 3] === v.x && key[i * 3 + 1] === v.y && key[i * 3 + 2] === v.z) continue;
      key[i * 3] = v.x; key[i * 3 + 1] = v.y; key[i * 3 + 2] = v.z; changed = true;
      const row = i * SHORE_A;
      if (!(v.z > 0)) { shoreData.fill(0, row, row + SHORE_A); continue; }
      this.cur = v; this.isle = null; world.islands.forEach(this.findIsle);
      if (!this.isle) { shoreData.fill(shoreByte(v.z * 1.1), row, row + SHORE_A); continue; }   // (every island in uIsl is built; anything else keeps the old circle)
      let o = this.outlines.get(this.isle);
      if (!o) {
        o = new Uint8Array(SHORE_A);
        for (let a = 0; a < SHORE_A; a++) o[a] = shoreByte(shoreR(this.isle, ((a + 0.5) / SHORE_A) * Math.PI * 2));
        this.outlines.set(this.isle, o);
      }
      shoreData.set(o, row);
    }
    if (changed) shoreTex.needsUpdate = true;
  }
}
const shoreByte = (r) => Math.max(1, Math.min(255, Math.round((r / SHORE_MAX) * 255)));

/** what stands in the water round an island, in world units: rings [x, z, radius] round pier posts, sea stacks and a sea arch's outer
 *  foot. The numbers are world.js decorate()'s own (the pier, the side jetty, seaArch) */
export function isleRings(d) {
  const posts = [];
  const post = (th, along, across, r) => {   // along the line out at angle th, `across` to one side of it
    if (along <= shoreR(d, th) + 0.3) return;   // (a post on the beach makes no foam)
    const c = Math.cos(th), s = Math.sin(th);
    posts.push([d.x + c * along + s * across, d.z + s * along - c * across, r]);
  };
  if (d.dockGeom && d.dock) {
    const { z0, z1 } = d.dockGeom;
    for (let z = z0 + 3; z < z1; z += 3.6) for (const sx of [-1.45, 1.45]) post(d.dock.th, z, sx, 1.1);
  }
  const j = d.jetty;
  if (j) {
    for (let z = j.z0 + 2; z < j.z1; z += 3) for (const sx of [-0.9, 0.9]) post(j.th, z, sx, 1);
  }
  if (d.stackAt) for (const [x, z, w] of d.stackAt) posts.push([d.x + x, d.z + z, w * 1.5 + 0.5]);   // sea stacks, [x, z, width] local (world.js, when it records them)
  if (d.form === 'arch' && d.archTh !== undefined) { const r = shoreR(d, d.archTh) + 5; posts.push([d.x + Math.cos(d.archTh) * r, d.z + Math.sin(d.archTh) * r, 2.3]); }
  return { posts };
}
