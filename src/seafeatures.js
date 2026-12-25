import { SEA_THINGS } from './seathings.js';
import * as THREE from 'three';
import { Builder } from './builder.js';
import { TILE } from './textures.js';
import { mats, psxMaterial } from './psx.js';
import { shipGeos } from './ship.js';
import { waveHeight } from './ocean.js';
import { hash2, mulberry32, smoothstep, clamp } from './util.js';
import { CELL } from './world.js';
import { isCleared } from './clearings.js';
import { dreadAtDistance } from './palette.js';
import { wreckInCell } from './systems/wrecks.js';
// made once: the frame's tints (task R6)
// sail into it to pick it up: distance from the ship's centre (SYSTEMS_FEEL G-17; tune by hand; was barrel 4.8, crate 5.2)
export const PICK_BARREL = 6.0, PICK_CRATE = 6.0, PICK_BOTTLE = 6.5;
const C_WHITE = new THREE.Color(1, 1, 1), C_SHOAL_NIGHT = new THREE.Color(0.2, 1, 0.9), C_SHOAL_DREAD = new THREE.Color(0.9, 0.3, 1);

// Things floating or hiding between the islands: salvage barrels, messages in bottles,
// half-sunk wrecks and glowing shoals.
const RADIUS = 3;

let crateGeo, barrelGeo, bottleGeo, glintGeo, wreckExtraGeo, discGeo;
function geos() {
  if (barrelGeo) return;
  let b = new Builder(); b.doubleSided = true;
  b.box(0, -0.25, 0, 1.2, 0.95, 1.2, '#ffffff', TILE.planks);
  b.box(0, 0.7, 0, 1.3, 0.12, 1.3, '#8a5a30', TILE.planks);
  b.box(0, 0.82, 0, 0.5, 0.35, 0.5, '#ffffff', TILE.glow);
  crateGeo = b.geometry();
  b = new Builder(); b.doubleSided = true;
  b.cyl(0, -0.2, 0, 0.45, 0.45, 0.85, 6, '#ffffff', TILE.planks);
  b.cyl(0, 0.05, 0, 0.5, 0.5, 0.1, 6, '#3a3a40', TILE.white, false);
  b.cyl(0, 0.4, 0, 0.5, 0.5, 0.1, 6, '#3a3a40', TILE.white, false);
  barrelGeo = b.geometry();

  b = new Builder(); b.doubleSided = true;
  b.cyl(0, 0, 0, 0.17, 0.17, 0.5, 6, '#8fe0b0', TILE.white);
  b.cyl(0, 0.5, 0, 0.17, 0.07, 0.2, 6, '#8fe0b0', TILE.white, false);
  b.cyl(0, 0.1, 0, 0.1, 0.1, 0.32, 5, '#ffffff', TILE.glow, false); // the note inside glows
  bottleGeo = b.geometry();
  b = new Builder(); b.doubleSided = true;
  b.box(0, 0, 0, 0.6, 0.6, 0.6, '#ffd23a', TILE.glow);   // a warm square of sunlight on the glass, seen from far off (gold, so it never reads as foam)
  glintGeo = b.geometry();

  b = new Builder(); b.doubleSided = true;
  b.push(0.3, 0.5, -0.5, 0, 1, 1, 1, 0.2, 0.55);
  b.cyl(0, 0, 0, 0.17, 0.1, 4.5, 5, '#ffffff', TILE.bark, false);
  b.pop();
  b.tri([0.2, 3.4, -0.3], [2.2, 2.3, 0.4], [0.3, 1.5, -0.2], '#b9b3a2', TILE.sail);
  b.tri([-0.4, 1.4, 1.5], [-1.6, 1.8, 2.8], [-0.2, 1.1, 2.4], '#8a8472', TILE.sail);
  wreckExtraGeo = b.geometry();

  const dp = [], dc = [], ds = 24, dr = 3;
  for (let r = 0; r < dr; r++) for (let i = 0; i < ds; i++) {
    const v = (ii, rr) => { const a = (ii / ds) * Math.PI * 2, rad = rr / dr; return [Math.cos(a) * rad, 0, Math.sin(a) * rad, 0.75 * Math.pow(1 - rad, 1.1)]; };
    const A = v(i, r), B = v(i + 1, r), C = v(i + 1, r + 1), D = v(i, r + 1);
    for (const q of [A, C, B, A, D, C]) { dp.push(q[0], q[1], q[2]); dc.push(1, 1, 1, q[3]); }
  }
  discGeo = new THREE.BufferGeometry();
  discGeo.setAttribute('position', new THREE.Float32BufferAttribute(dp, 3));
  discGeo.setAttribute('color', new THREE.Float32BufferAttribute(dc, 4));
}

function wreckMesh(ry, x, z) {
  const g = new THREE.Group();
  const hull = new THREE.Mesh(shipGeos().hull, mats.wreck);
  hull.rotation.set(0.32, 0, 0.45); hull.position.y = -1.4; hull.scale.setScalar(1.3);
  g.add(hull); g.add(new THREE.Mesh(wreckExtraGeo, mats.wreck));
  g.rotation.y = ry; g.position.set(x, 0, z);
  return g;
}

export class SeaFeatures {
  /** a wreck that is not in the cell plan (a Reef storm brings one up, regions.js); null if its water is not loaded */
  addWreck(x, z, id, dread, rngSeed) {
    const items = this.cells.get(`${Math.round(x / CELL)},${Math.round(z / CELL)}`); if (!items) return null;
    const o = { type: 'wreck', id, x, z, mesh: wreckMesh((rngSeed % 628) / 100, x, z), dread, salvaged: false, rngSeed, extra: true };
    items.push(o); this.scene.add(o.mesh); return o;
  }
  /** something afloat that was not rolled with the cell (systems/seacraft.js): storm wrack after a blow, a crate gone over the side. ttl: s
   *  until it sinks; onPick(o): what picking it up does (else the usual barrel salvage) */
  addFloat(x, z, id, dread, { ttl = 180, crate = false, onPick = null } = {}) {
    const items = this.cells.get(`${Math.round(x / CELL)},${Math.round(z / CELL)}`); if (!items || this.collected.has(id)) return null;
    const m = new THREE.Mesh(crate ? crateGeo : barrelGeo, mats.wreck);
    const o = { type: 'barrel', id, x, z, mesh: m, phase: Math.random() * 6, dread, ttl, onPick, extra: true };
    items.push(o); this.scene.add(m); return o;
  }
  /** take such a wreck away again (the next low tide) */
  removeWreck(id) { for (const items of this.cells.values()) { const i = items.findIndex((o) => o.id === id); if (i >= 0) { this.scene.remove(items[i].mesh); items.splice(i, 1); if (this.nearWreck && this.nearWreck.o.id === id) this.nearWreck = null; return true; } } return false; }
  /** is there a wreck (salvaged or not) within r of the point */
  wreckNear(x, z, r) { for (const items of this.cells.values()) for (const o of items) if (o.type === 'wreck' && Math.hypot(o.x - x, o.z - z) < r) return true; return false; }
  /** half-sunk wrecks are solid */
  solids(out) {
    for (const items of this.cells.values()) for (const o of items) if (o.type === 'wreck') out.push({ x: o.x, z: o.z, r: 3.4 });
    return out;
  }
  constructor(scene, world, seed, collected) {
    this.scene = scene; this.world = world; this.seed = seed; this.collected = collected;
    this.cells = new Map();
    this.onEvent = null;
    geos();
    this.shoalMat = psxMaterial({ color: 0xffffff, vertexColors: true, transparent: true, depthWrite: false, side: THREE.DoubleSide, key: 'Sl', fragmentColor: { head: '', body: 'diffuseColor.rgb /= max(uLight, 0.05);' } });
    this.qcrates = [];
  }

  /** floating crates belonging to active crate commissions */
  syncQuests(quests) {
    for (const c of this.qcrates) this.scene.remove(c.mesh);
    this.qcrates = [];
    for (const q of quests) {
      if (q.type !== 'crates') continue;
      q.crates.forEach((c, i) => {
        if (c.got) return;
        const mesh = new THREE.Mesh(crateGeo, mats.wreck);
        this.scene.add(mesh);
        this.qcrates.push({ q, i, c, mesh, phase: i * 2.1 });
      });
    }
  }

  free(x, z, margin) {
    const cx = Math.round(x / CELL), cz = Math.round(z / CELL);
    for (let dz = -1; dz <= 1; dz++) for (let dx = -1; dx <= 1; dx++) {
      const d = this.world.desc(cx + dx, cz + dz);
      if (d && Math.hypot(d.x - x, d.z - z) < d.r * 1.9 + margin) return false;
    }
    return true;
  }

  makeCell(cx, cz) {
    const items = [];
    if (this.world.desc(cx, cz)) return items;
    { const fw = wreckInCell(this.world, cx, cz);   // a named wreck (systems/wrecks.js)
      if (fw) { const id = 'fw:' + fw.id, g = wreckMesh(hash2(cx, cz, 9) % 628 / 100, fw.x, fw.z); items.push({ type: 'wreck', id, x: fw.x, z: fw.z, mesh: g, dread: dreadAtDistance(Math.hypot(fw.x, fw.z)), salvaged: this.collected.has(id), rngSeed: hash2(cx, cz, this.seed + 5), fixed: fw }); this.scene.add(g); return items; } }
    if (isCleared(`${cx},${cz}`, this.seed)) return items;   // a clearing is empty water (clearings.js)
    const rng = mulberry32(hash2(cx, cz, this.seed + 777));
    const roll = rng();
    const bx = cx * CELL + (rng() - 0.5) * 70, bz = cz * CELL + (rng() - 0.5) * 70;
    if (Math.hypot(bx, bz) < 45 || !this.free(bx, bz, 8)) return items;
    const dread = dreadAtDistance(Math.hypot(bx, bz));
    const add = (o) => { items.push(o); if (o.mesh) this.scene.add(o.mesh); };

    if (roll < 0.1 && !SEA_THINGS.flotsam) return items;
    if (roll < 0.1) {   // floating salvage is a small treat, not litter
      const n = 1 + Math.floor(rng() * 2);
      for (let i = 0; i < n; i++) {
        const id = `b:${cx},${cz}:${i}`;
        if (this.collected.has(id)) continue;
        const m = new THREE.Mesh(barrelGeo, mats.wreck);
        add({ type: 'barrel', id, x: bx + (rng() - 0.5) * 9, z: bz + (rng() - 0.5) * 9, mesh: m, phase: rng() * 6, dread });
      }
    } else if (roll < 0.26) {
      const id = `bt:${cx},${cz}`;
      if (!this.collected.has(id)) {
        const m = new THREE.Mesh(bottleGeo, mats.wreck); m.scale.setScalar(1.8);
        const glint = new THREE.Mesh(glintGeo, mats.props); this.scene.add(glint);
        add({ type: 'bottle', id, x: bx, z: bz, mesh: m, glint, phase: rng() * 6, dread, few: hash2(cx, cz, 41) % 3 === 0 });
      }
    } else if (roll < 0.46) {   // nothing: open water (the random wrecks are gone: systems/wrecks.js puts six named ones in fixed places)
    } else if (roll < 0.54 && dread > 0.08) {   // open water too: the whirlpools that sat here are gone (2026-12-14); the roll is kept so every other cell stays as it was
    } else if (roll < 0.66) {
      const m = new THREE.Mesh(discGeo, this.shoalMat); m.scale.setScalar(17); m.position.set(bx, 0.55, bz); m.renderOrder = 1;
      add({ type: 'shoal', id: `s:${cx},${cz}`, x: bx, z: bz, mesh: m, dread });
    }
    return items;
  }

  update(dt, t, ctx) {
    const { ship, wave, stage, tod } = ctx;
    const ccx = Math.round(ship.pos.x / CELL), ccz = Math.round(ship.pos.z / CELL);
    for (let dz = -RADIUS; dz <= RADIUS; dz++) for (let dx = -RADIUS; dx <= RADIUS; dx++) {
      const k = `${ccx + dx},${ccz + dz}`;
      if (!this.cells.has(k)) this.cells.set(k, this.makeCell(ccx + dx, ccz + dz));
    }
    // colours
    this.shoalMat.color.copy(stage.shallow).lerp(C_WHITE, 0.3).lerp(C_SHOAL_NIGHT, tod.night * 0.9).lerp(C_SHOAL_DREAD, tod.night * smoothstep(0.55, 0.9, stage.dread) * 0.8);

    for (let i = this.qcrates.length - 1; i >= 0; i--) {
      const k = this.qcrates[i], c = k.c;
      k.mesh.position.set(c.x, waveHeight(c.x, c.z, t, wave) + 0.2, c.z);
      k.mesh.rotation.set(Math.sin(t * 1.2 + k.phase) * 0.15, t * 0.15 + k.phase, Math.cos(t * 1.0 + k.phase) * 0.15);
      if (Math.hypot(c.x - ship.pos.x, c.z - ship.pos.z) < PICK_CRATE) {
        c.got = true; this.scene.remove(k.mesh); this.qcrates.splice(i, 1);
        if (this.onEvent) this.onEvent({ type: 'qcrate', q: k.q, i: k.i });
      }
    }

    this.nearWreck = null;
    for (const [k, items] of this.cells) {
      const [cx, cz] = k.split(',').map(Number);
      if (Math.max(Math.abs(cx - ccx), Math.abs(cz - ccz)) > RADIUS + 1) {
        for (const o of items) { if (o.mesh) this.scene.remove(o.mesh); if (o.glint) this.scene.remove(o.glint); }
        this.cells.delete(k);
        continue;
      }
      for (let i = items.length - 1; i >= 0; i--) {
        const o = items[i], d = Math.hypot(o.x - ship.pos.x, o.z - ship.pos.z);
        switch (o.type) {
          case 'barrel': case 'bottle': {
            if (o.type === 'bottle' && !SEA_THINGS.looseBottles) {   // it is there only while it has something to say (main.js)
              const on = !!(this.bottleSpeaks && this.bottleSpeaks(o)); o.mesh.visible = on; if (!on) { if (o.glint) o.glint.visible = false; break; }
            }
            if (o.ttl != null && (o.ttl -= dt) <= 0) { this.scene.remove(o.mesh); items.splice(i, 1); break; }   // gone under
            o.mesh.position.set(o.x, waveHeight(o.x, o.z, t, wave) + 0.1, o.z);
            o.mesh.rotation.set(Math.sin(t * 1.3 + o.phase) * 0.25, t * 0.2 + o.phase, Math.cos(t * 1.1 + o.phase) * 0.3 + (o.type === 'bottle' ? 1.1 : 0));
            if (o.glint) {   // a glint now and then, but only once you are close: a bottle should not shout from across the sea
              const ph = (t * 0.45 + o.phase) % 1, k = d < 42 ? (ph < 0.12 ? Math.sin(ph / 0.12 * Math.PI) : 0) * (1 - smoothstep(26, 42, d)) : 0;
              o.glint.visible = k > 0.05; o.glint.position.set(o.x, o.mesh.position.y + 0.9, o.z);
              o.glint.scale.setScalar(k * 1.3); o.glint.rotation.y = t;
            }
            if (d < (o.type === 'bottle' ? PICK_BOTTLE : PICK_BARREL)) {
              this.scene.remove(o.mesh); if (o.glint) this.scene.remove(o.glint); items.splice(i, 1); if (!o.extra) this.collected.add(o.id);
              if (o.onPick) o.onPick(o); else if (this.onEvent) this.onEvent({ type: o.type, o });
            }
            break;
          }
          case 'wreck': {
            o.mesh.position.y = waveHeight(o.x, o.z, t, wave) * 0.4;
            o.mesh.rotation.z = Math.sin(t * 0.5 + o.x) * 0.03;
            if (!o.salvaged && d < 16 + 6 && (!this.nearWreck || d < this.nearWreck.d)) this.nearWreck = { o, d };
            break;
          }
          case 'shoal': {
            o.mesh.position.y = 0.55;
            break;
          }
        }
      }
    }
  }
}
