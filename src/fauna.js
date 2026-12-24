import * as THREE from 'three';
import { Builder } from './builder.js';
import { TILE } from './textures.js';
import { mats, psxMaterial } from './psx.js';
import { sunModel } from './painted.js';
import { waveHeight } from './ocean.js';
import { smoothstep, lerp, clamp, mulberry32 } from './util.js';
import { SeaLife } from './sealife.js';
import { shoreR, terrainHeight } from './world.js';
import { Wildlife } from './wildlife.js';   // frigatebird, pelicans, manta, the school (2026-12-15)
import { animalFade, stays, markOf, nearestPod, boatAnchor, roostAnchor, dayNow } from './systems/animalroutes.js';   // routes from the calendar and the dread fade (2026-12-04)
import { fixedWrecks } from './systems/wrecks.js';
import { G } from './core/runtime.js';
import { state } from './core/state.js';
import { seaClear, seaClearSeg } from './seaclear.js';   // open water for every animal (owner, 2026-12-02: dolphins circled into the Shimmering Depths)

// Sea life that goes wrong as dread rises:
//  gulls -> frozen watchers -> backwards-circling crows -> a ring of crows over your ship
//  dolphins -> circling in silence -> pale, tail-first leaps -> gone
//  whales -> a huge shadow sliding under the keel
const NB = 56;
const rnd = (a, b) => a + Math.random() * (b - a);

function dolphinGeo() {
  const b = new Builder();
  b.doubleSided = true;
  b.push(0, 0, 0, 0, 1, 1, 1, Math.PI / 2);
  b.cyl(0, -1.1, 0, 0.1, 0.4, 2.3, 5, '#7f9db6', TILE.white, true);
  b.cyl(0, 1.2, 0, 0.3, 0.08, 0.8, 5, '#9fb8cc', TILE.white, true);
  b.pop();
  b.tri([0, 0.35, 0.3], [0, 0.35, -0.5], [0, 0.95, -0.3], '#5f7d96');                  // dorsal fin
  b.tri([0, 0.05, -1.1], [0.8, 0.3, -1.6], [0.05, 0.05, -1.4], '#6f8da6');             // flukes
  b.tri([0, 0.05, -1.1], [-0.8, 0.3, -1.6], [-0.05, 0.05, -1.4], '#6f8da6');
  return b.geometry();
}
function whaleGeo() {
  const b = new Builder();
  b.doubleSided = true;
  b.blob(0, 0, 0, 2.4, 1.8, 6.5, '#5a6c84', TILE.white, 0.12, 3);
  b.blob(0, 0.3, 4.5, 1.7, 1.2, 3, '#6a7c94', TILE.white, 0.12, 4);
  b.tri([0, 0.3, -6.5], [3.2, 0.8, -9], [0.2, 0.3, -7.7], '#4a5a70');
  b.tri([0, 0.3, -6.5], [-3.2, 0.8, -9], [-0.2, 0.3, -7.7], '#4a5a70');
  b.tri([1.5, -0.4, 2], [3.8, -1.2, 0.2], [1.8, -0.5, 0.2], '#4a5a70');
  b.tri([-1.5, -0.4, 2], [-3.8, -1.2, 0.2], [-1.8, -0.5, 0.2], '#4a5a70');
  return b.geometry();
}

/** the first bird shape, kept for what still wears it: the Mark's seven gulls (systems/markbirds.js, frozen) and the hung gulls of
 *  systems/omens.js. The flock wears flockModel below. A flying bird, facing +z, its right wing out along +x from the shoulder at the origin (the left is the same, mirrored).
 *  gull: white, a grey mantle, black wingtips, an orange beak, a short pale tail; crow: black all over, a heavy dark beak, a fanned
 *  tail, and the ragged wingtip of a crow: four primaries spread like fingers */
export function birdModel(kind) {
  const B = new Builder(), W = new Builder(); B.doubleSided = W.doubleSided = true; B.darkSame = W.darkSame = true; B.grime = W.grime = 0;
  if (kind === 'gull') {
    B.blob(0, -0.05, 0.05, 0.13, 0.12, 0.42, '#f6f4ee', TILE.white, 0.06, 2); B.blob(0, 0.02, 0.44, 0.09, 0.09, 0.11, '#f6f4ee', TILE.white, 0.05, 3);
    B.box(0, 0.0, 0.53, 0.04, 0.04, 0.12, '#f0a030'); B.box(0, -0.05, -0.4, 0.18, 0.03, 0.22, '#e8e6e0');
    W.quad([0, 0, 0.2], [0, 0, -0.16], [0.62, 0, -0.18], [0.6, 0, 0.18], '#aab2bc'); W.quad([0.6, 0, 0.18], [0.62, 0, -0.18], [1.05, 0, -0.32], [0.98, 0, 0.0], '#c4cad2');
    W.tri([0.98, 0, 0.0], [1.05, 0, -0.32], [1.28, 0, -0.38], '#1e1e26');   // the black tip
  } else {
    const BL = '#16131a', BL2 = '#221e26';
    B.blob(0, -0.04, 0.02, 0.14, 0.13, 0.4, BL, TILE.white, 0.06, 4); B.blob(0, 0.03, 0.42, 0.1, 0.1, 0.11, BL2, TILE.white, 0.05, 5);
    B.cyl(0, 0.01, 0.5, 0.045, 0.012, 0.16, 4, '#3a3a40', TILE.white, false);   // the heavy beak, pointing ahead (a cone along +y, tipped below)
    for (let k = -2; k <= 2; k++) B.tri([0, -0.04, -0.32], [k * 0.07 - 0.04, -0.04, -0.62], [k * 0.07 + 0.04, -0.04, -0.62], k % 2 ? BL : BL2);   // a fanned tail
    W.quad([0, 0, 0.18], [0, 0, -0.18], [0.6, 0, -0.2], [0.58, 0, 0.2], BL); W.quad([0.58, 0, 0.2], [0.6, 0, -0.2], [0.86, 0, -0.18], [0.86, 0, 0.16], BL2);
    for (let k = 0; k < 4; k++) { const z = 0.12 - k * 0.1; W.quad([0.86, 0, z + 0.03], [0.86, 0, z - 0.04], [1.22 - k * 0.04, 0, z - 0.06 - k * 0.03], [1.22 - k * 0.04, 0, z - 0.02 - k * 0.03], k % 2 ? BL : BL2); }   // the fingers
  }
  return { bodyGeo: B.geometry(), wingGeo: W.geometry() };
}

/** the flock's birds (docs/proposals/LEAD_SPEC.md 4), at most 40 triangles each: facing +z, the right wing out along +x in two parts,
 *  bent at the wrist (x = WRIST_X). At rest the wing holds a shallow M, which is the glide; birdMat's vertex stage turns the outer part
 *  about the wrist by the instance's aBend. Gull: narrow pointed wings and a short square tail; crow: broad wings ending in four
 *  spread fingers, a heavy beak and a wedge tail. */
const WRIST_X = 0.58, WRIST_Y = 0.14;
export function flockModel(kind) {
  const B = new Builder(), W = new Builder(); B.doubleSided = W.doubleSided = true; B.darkSame = W.darkSame = true; B.grime = W.grime = 0;
  /** eight faces about a centre: half-width, half-height, how far to the front and to the back */
  const spindle = (y, z, rx, ry, front, back, col) => {
    const ring = [[rx, y, z], [0, y + ry, z], [-rx, y, z], [0, y - ry, z]];
    for (let i = 0; i < 4; i++) { const p = ring[i], q = ring[(i + 1) % 4]; B.tri([0, y, z + front], p, q, col); B.tri([0, y, z - back], q, p, col); }
  };
  const wx = WRIST_X, wy = WRIST_Y;
  if (kind === 'gull') {
    spindle(-0.03, 0.06, 0.13, 0.12, 0.34, 0.48, '#f6f4ee'); spindle(0.03, 0.43, 0.09, 0.09, 0.13, 0.13, '#f6f4ee');
    const beak = [[0.035, 0.03, 0.52], [0, 0.07, 0.52], [-0.035, 0.03, 0.52]];
    for (let i = 0; i < 3; i++) B.tri(beak[i], beak[(i + 1) % 3], [0, 0.02, 0.68], '#f0a030');
    B.quad([-0.05, -0.04, -0.34], [0.05, -0.04, -0.34], [0.12, -0.04, -0.58], [-0.12, -0.04, -0.58], '#e8e6e0');
    W.quad([0, 0, 0.2], [wx, wy, 0.34], [wx, wy, -0.01], [0, 0, -0.18], '#aab2bc');   // the wrist well forward, the tip swept back
    W.quad([wx, wy, 0.34], [1.08, 0.07, 0.0], [1.02, 0.07, -0.23], [wx, wy, -0.01], '#c4cad2');
    W.tri([1.08, 0.07, 0.0], [1.42, 0.02, -0.46], [1.02, 0.07, -0.23], '#1e1e26');   // the black tip
  } else {
    const BL = '#16131a', BL2 = '#221e26';
    spindle(-0.02, 0.02, 0.14, 0.13, 0.36, 0.4, BL); spindle(0.04, 0.42, 0.1, 0.1, 0.13, 0.13, BL2);
    const beak = [[0.05, 0.03, 0.5], [0, 0.09, 0.5], [-0.05, 0.03, 0.5], [0, -0.01, 0.5]];
    for (let i = 0; i < 4; i++) B.tri(beak[i], beak[(i + 1) % 4], [0, 0.01, 0.72], '#3a3a40');
    B.quad([0, -0.03, -0.26], [0.22, -0.03, -0.66], [0, -0.03, -0.86], [-0.22, -0.03, -0.66], BL);   // a wedge tail
    W.quad([0, 0, 0.2], [wx, wy, 0.27], [wx, wy, -0.23], [0, 0, -0.22], BL);
    W.quad([wx, wy, 0.27], [0.84, 0.11, 0.25], [0.84, 0.11, -0.24], [wx, wy, -0.23], BL2);
    for (let k = 0; k < 4; k++) {   // the fingers: spread, with sky between them
      const z = 0.25 - k * 0.163;
      W.tri([0.84, 0.11, z], [0.84, 0.11, z - 0.12], [1.3 - k * 0.04, 0.04, z + 0.02 - k * 0.09], k % 2 ? BL : BL2);
    }
  }
  return { bodyGeo: B.geometry(), wingGeo: W.geometry() };
}

export class Fauna {
  constructor(scene, world) {
    this.scene = scene; this.world = world;
    this.dummy = new THREE.Object3D();
    this.t = 0;

    // ---- birds (two instanced wing meshes)

    // two real birds (owner, 2026-11-23: "you changed the model of the normal gulls, do that with the black ones as well"): a gull and a
    // crow, each a body (head, beak, tail) and a pair of wings, instanced; the crows take over as the water darkens (`crow` below)
    this.birdMat = sunModel(psxMaterial({ vertexColors: true, side: THREE.DoubleSide, key: 'BdW',
      vertex: { head: 'attribute float aBend;', begin: `#include <begin_vertex>
      if (position.x > ${(WRIST_X + 0.001).toFixed(3)}) {   // the hand of the wing turns about the wrist (flockModel)
        vec2 wr = vec2(${WRIST_X.toFixed(3)}, ${WRIST_Y.toFixed(3)}), q = transformed.xy - wr;
        float bc = cos(aBend), bs = sin(aBend);
        transformed.xy = wr + vec2(bc * q.x - bs * q.y, bs * q.x + bc * q.y);
      }` } }));
    const inst = (geo) => { const m = new THREE.InstancedMesh(geo, this.birdMat, NB); m.frustumCulled = false; m.instanceMatrix.setUsage(THREE.DynamicDrawUsage); scene.add(m); return m; };
    this.flocks = { gull: flockModel('gull'), crow: flockModel('crow') };
    for (const f of Object.values(this.flocks)) {
      f.bend = new THREE.InstancedBufferAttribute(new Float32Array(NB), 1).setUsage(THREE.DynamicDrawUsage);   // one angle a bird, for both wings
      f.wingGeo.setAttribute('aBend', f.bend);
      f.body = inst(f.bodyGeo); f.wR = inst(f.wingGeo); f.wL = inst(f.wingGeo);
    }
    this.birds = Array.from({ length: NB }, (_, i) => ({ anchor: null, ang: Math.random() * 6.28, r: 0, h: 0, phase: Math.random() * 10, spd: rnd(0.6, 1), i, k: 0, sit: null, next: rnd(4, 25), yawS: 0 }));

    // ---- dolphins
    this.dolMat = psxMaterial({ vertexColors: true, color: 0xffffff, key: 'Dl' });
    const dg = dolphinGeo();
    this.dolphins = [0, 1, 2].map(() => {
      const m = new THREE.Mesh(dg, this.dolMat); m.visible = false; m.rotation.order = 'YXZ'; m.scale.setScalar(1.7); scene.add(m);
      return { m, u: 2, delay: 0, sx: 0, sz: 0, vx: 0, vz: 0, phase: Math.random() * 6 };
    });
    this.dolTimer = 30; this.circle = null;

    // ---- flying fish
    const fg = new Builder(); fg.doubleSided = true;
    fg.tri([0, 0, -0.3], [0.35, 0.05, 0], [0, 0, 0.3], '#dfe9f2'); fg.tri([0, 0, -0.3], [-0.35, 0.05, 0], [0, 0, 0.3], '#dfe9f2');
    const fgeo = fg.geometry();
    this.fish = Array.from({ length: 6 }, () => {
      const m = new THREE.Mesh(fgeo, mats.props); m.visible = false; scene.add(m);
      return { m, u: 2, sx: 0, sz: 0, vx: 0, vz: 0 };
    });
    this.fishTimer = 25;

    // ---- sea turtles (Free Cays and Lantern Guild waters by day): a shell, a small head, slow flippers
    const tb = new Builder(); tb.doubleSided = true;
    tb.blob(0, 0, 0, 0.62, 0.22, 0.8, '#5a7a3a', TILE.white, 0.12, 3); tb.blob(0, 0.12, 0.05, 0.4, 0.14, 0.5, '#7a9a4a', TILE.white, 0.12, 5);
    tb.blob(0, 0.14, -0.95, 0.17, 0.14, 0.2, '#9aa86a', TILE.white, 0.1, 7);
    for (const sx of [-1, 1]) for (const zz of [-0.4, 0.45]) tb.box(sx * 0.78, -0.02, zz, 0.55, 0.07, 0.26, '#6a8a42', TILE.white);
    const tgeo = tb.geometry();
    this.turtles = Array.from({ length: 3 }, () => { const m = new THREE.Mesh(tgeo, mats.props); m.visible = false; m.scale.setScalar(1.5); scene.add(m); return { m, life: 0, x: 0, z: 0, h: 0, dive: 0 }; });
    this.turtleTimer = 20;

    // ---- whale + shadow
    this.whaleMat = psxMaterial({ vertexColors: true, key: 'Wh' });
    this.whale = new THREE.Mesh(whaleGeo(), this.whaleMat);
    this.whale.visible = false; this.whale.rotation.order = 'YXZ'; scene.add(this.whale);
    this.whaleT = -1; this.whaleTimer = 70; this.whaleData = null; this.spoutT = 0;
    const sp = new THREE.IcosahedronGeometry(1, 0);
    this.spouts = Array.from({ length: 8 }, () => { const m = new THREE.Mesh(sp, mats.props); m.visible = false; scene.add(m); return { m, life: 0 }; });
    this.spoutGeoMat = mats.foam;

    const pos = [], col = [], segs = 24, rings = 3;
    for (let r = 0; r < rings; r++) for (let i = 0; i < segs; i++) {
      const v = (ii, rr) => { const a = (ii / segs) * Math.PI * 2, rad = rr / rings; return [Math.cos(a) * rad, 0, Math.sin(a) * rad, Math.pow(1 - rad, 0.8)]; };
      const A = v(i, r), B = v(i + 1, r), C = v(i + 1, r + 1), D = v(i, r + 1);
      for (const q of [A, C, B, A, D, C]) { pos.push(q[0], q[1], q[2]); col.push(1, 1, 1, q[3]); }
    }
    const sg = new THREE.BufferGeometry();
    sg.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
    sg.setAttribute('color', new THREE.Float32BufferAttribute(col, 4));
    this.shadowMat = psxMaterial({ color: 0x06030e, vertexColors: true, transparent: true, opacity: 0, depthWrite: false, side: THREE.DoubleSide, fog: false, key: 'Sh' });
    this.shadow = new THREE.Mesh(sg, this.shadowMat);
    this.shadow.visible = false; this.shadow.renderOrder = 2; scene.add(this.shadow);
    this.shadowT = -1; this.shadowTimer = 25; this.shadowData = null;

    // ---- splashes
    const cg = new THREE.CircleGeometry(1, 7).rotateX(-Math.PI / 2);
    cg.setAttribute('color', new THREE.Float32BufferAttribute(new Float32Array(8 * 4).fill(1), 4));
    this.splashes = Array.from({ length: 14 }, () => { const m = new THREE.Mesh(cg, mats.foam); m.visible = false; m.renderOrder = 2; scene.add(m); return { m, life: 0 }; });
    this.gullTimer = 4; this.nearBird = 1e9;
    this.wild = new Wildlife(scene, world, this);
    this.stillT = 0;   // the omen 'all still' (systems/omens.js): while above 0 every animal keeps its last pose
    this.life = new SeaLife(scene, world);   // weed, logs, jellyfish on the open sea (sealife.js)
  }

  splash(x, z, wave, t, size = 1) {
    const s = this.splashes.find((q) => q.life <= 0);
    if (!s) return;
    s.life = 0.9; s.size = size; s.m.position.set(x, waveHeight(x, z, t, wave) + 0.2, z); s.m.visible = true;
  }

  pickAnchor(ship) {
    const pk = Math.random();   // cosmetic: which bird takes which
    if (this.nightK > 0.6 && pk < 0.5) { const r = roostAnchor(this.world, fixedWrecks, ship, 230, Math.random()); if (r) return r; }   // at night some roost on a wreck
    if (this.nightK < 0.5 && pk < 0.45) { const b = boatAnchor(G.traffic, ship, 220, Math.random()); if (b) return b; }   // by day some trail a fishing boat out
    let best = null, tries = 0;
    const arr = [...this.world.islands.values()];
    while (tries++ < 6 && arr.length) {
      const isl = arr[Math.floor(Math.random() * arr.length)], d = isl.desc;
      if (Math.hypot(d.x - ship.pos.x, d.z - ship.pos.z) < 230) { best = d; break; }
    }
    return best;
  }

  /** where a bird comes from: the far side of the island it will keep (or the nearest one), out past what can be made out; with no
   *  island near, the horizon. Each comes a little to one side, so they do not arrive in a line. */
  birdEntry(b, sx, sz) {
    let D = b.anchor && this.world.islands.has(b.anchor.id) ? b.anchor : null;
    if (!D) { let bd = 420; for (const isl of this.world.islands.values()) { const q = Math.hypot(isl.desc.x - sx, isl.desc.z - sz); if (q < bd) { bd = q; D = isl.desc; } } }
    let ux, uz, bx, bz;
    if (D) {
      const q = Math.hypot(D.x - sx, D.z - sz) || 1; ux = (D.x - sx) / q; uz = (D.z - sz) / q;
      bx = D.x + ux * D.r * 0.6; bz = D.z + uz * D.r * 0.6;
      const side = rnd(-1, 1) * Math.min(25, D.r); bx += -uz * side; bz += ux * side;
    } else { const a = Math.random() * 6.28; ux = Math.cos(a); uz = Math.sin(a); bx = sx; bz = sz; }
    const far = Math.hypot(bx - sx, bz - sz);
    if (far < 95) { const k = (95 - far); bx += ux * k; bz += uz * k; }
    b.px = bx; b.py = rnd(10, 16); b.pz = bz;
  }
  /** where a bird goes: straight away from the ship, out past what can be made out */
  birdExit(b, sx, sz) {
    let ux = b.px - sx, uz = b.pz - sz; const q = Math.hypot(ux, uz);
    if (q < 1) { const a = Math.random() * 6.28; ux = Math.cos(a); uz = Math.sin(a); } else { ux /= q; uz /= q; }
    b.ex = sx + ux * 100; b.ey = rnd(14, 20); b.ez = sz + uz * 100;
  }

  update(dt, t, ctx) {
    const { ship, dread, wave, audio } = ctx;
    if (this.stillT > 0) { this.stillT -= dt; dt = 0; t = this.t; } else this.t = t;   // all at once, nothing moves; then all at once, it does
    this.nightK = ctx.tod ? ctx.tod.night : 0;
    const fade = animalFade(dread);   // 1 .. 0: the animals leave first (systems/animalroutes.js)
    const sx = ship.pos.x, sz = ship.pos.z;
    const fwdx = Math.sin(ship.heading), fwdz = -Math.cos(ship.heading), rx = Math.cos(ship.heading), rz = Math.sin(ship.heading);

    // ================= birds =================
    const watchers = dread >= 0.8;
    const nActive = watchers ? 9 : dread < 0.35 ? Math.round(10 * (1 - 0.5 * smoothstep(0.15, 0.32, dread))) : Math.round(5 + 23 * smoothstep(0.35, 0.78, dread));   // a few gulls, not a cloud; they thin out, and then the crows come, more and more of them (owner, 2026-11-23: the birds slowly appear)
    const crow = smoothstep(0.3, 0.55, dread);
    const kind = crow > 0.5 ? 'crow' : 'gull', F = this.flocks[kind], O = this.flocks[kind === 'crow' ? 'gull' : 'crow'];   // the whole flock is one or the other
    const flap = lerp(9, 3.5, smoothstep(0.3, 0.8, dread));
    const frozen = ctx.freeze != null ? ctx.freeze : 1 - smoothstep(0.3, 0.45, dread) * (1 - smoothstep(0.5, 0.6, dread));      // 1 normal .. 0 frozen (the glimpse freezes them too)
    const dirSign = dread > 0.5 ? -1 : 1;
    let nearBird = 1e9;
    // (owner, 2026-11-26: "they should not be flying the whole time, especially in the dread zones; they can sit on the trees, the beach
    // or similar"): each bird takes turns flying and sitting. A sitting gull is on the ground of an island near by (beach, grass, rock)
    // and lifts off when the ship comes close; crows sit longer and do not lift off (they watch). At the deepest dread most of them sit
    // on the Gull's own rail, and only a few circle.
    const V = this._v || (this._v = new THREE.Vector3());
    const RAIL = [[0.92, 2.0], [-0.92, 2.0], [1.2, 0.5], [-1.2, 0.5], [1.15, -1.0], [-1.15, -1.0], [0.85, -2.2], [-0.85, -2.2]];   // ship-local x, z
    for (let i = 0; i < NB; i++) {
      const b = this.birds[i], d = this.dummy;
      const isCrow = ((i * 0.6180339) % 1) < crow, F = this.flocks[isCrow ? 'crow' : 'gull'], O = this.flocks[isCrow ? 'gull' : 'crow'], crowish = isCrow;   // the crows come one by one, not the whole flock at once (audit)
      let visible = i < nActive && (isCrow || stays(markOf(i, 0, 7), dread));   // gulls leave one by one from dread 0.25
      let x = 0, y = 0, z = 0, yaw = 0;
      if (visible) {
        // the flying point (as before)
        if (watchers) {
          b.ang += dt * 0.35 * (i % 2 ? 1 : -1);
          const rr = 13 + (i % 3) * 2;
          x = sx + Math.cos(b.ang + i) * rr; z = sz + Math.sin(b.ang + i) * rr; y = 13 + (i % 3);
          yaw = Math.atan2(sx - x, sz - z);
        } else {
          const A = b.anchor, gone = A && (A.pseudo ? (A.dead && A.dead()) || (A.roost && this.nightK < 0.3) : !this.world.islands.has(A.id));   // a boat that has gone in, a wreck by day
          const nightNow = this.nightK > 0.6;   // dusk and dawn: every other bird looks again, for a wreck at night, a boat by day
          if (!A || Math.hypot(A.x - sx, A.z - sz) > 260 || gone || (i % 2 === 0 && b.nightSeen !== nightNow)) {
            b.anchor = this.pickAnchor(ship); b.sit = null; b.k = 0; b.nightSeen = nightNow;
            if (b.anchor) { b.r = b.anchor.pseudo ? rnd(5, 10) : b.anchor.r * rnd(0.5, 1.1) + 3; b.h = b.anchor.pseudo ? rnd(5, 9) : rnd(7, 11); }
          }
          if (!b.anchor) visible = false;
          else {
            b.ang += dt * (5.5 / b.r) * b.spd * frozen * dirSign * (dread > 0.5 ? 0.6 : 1) * (1 - b.k);
            const live = frozen * (dread > 0.5 ? 0.3 : 1), rr = b.r * (1 + 0.3 * live * Math.sin(t * 0.23 + b.phase * 2));
            x = b.anchor.x + Math.cos(b.ang) * rr; z = b.anchor.z + Math.sin(b.ang) * rr;
            y = b.h + Math.sin(t * 0.7 + b.phase) * 0.6 + live * (2.2 * Math.sin(t * 0.31 + b.phase * 3) + 1.2 * Math.sin(t * 0.83 + b.phase));
            const vx = -Math.sin(b.ang) * dirSign, vz = Math.cos(b.ang) * dirSign;
            yaw = frozen < 0.5 && dread < 0.5 ? Math.atan2(sx - x, sz - z) : Math.atan2(vx, vz);
          }
        }
        // sitting: choose a place, go down to it, stay, lift off again
        if (visible) {
          b.next -= dt;
          const onRail = watchers && i % 3 !== 0;   // the deepest dread: two in three sit on the rail
          if (onRail) { const R = RAIL[i % RAIL.length]; V.set(R[0], 1.1, R[1]); ship.root.localToWorld(V); b.sit = { x: V.x, y: V.y, z: V.z, rail: true }; b.want = 1; }
          else if (b.sit && b.sit.rail) { b.sit = null; b.want = 0; }
          else if (b.next <= 0) {
            if (b.want) { b.want = 0; b.next = crowish ? rnd(5, 12) : rnd(14, 32); }   // up again
            else if (b.anchor && b.anchor.pseudo) {   // a roost: down on the wreck at night; a boat's company only circles
              if (b.anchor.roost) { const D = b.anchor, th = Math.random() * 6.28; b.sit = { x: D.x + Math.cos(th) * 2.2, y: 1.7, z: D.z + Math.sin(th) * 2.2 }; b.want = 1; b.yawS = Math.random() * 6.28; }
              b.next = rnd(20, 50);
            }
            else if (b.anchor) {   // down: a spot on the island's ground, not too near the water
              const D = b.anchor, th = Math.random() * 6.28, rho = shoreR(D, th) * rnd(0.45, 0.9), lx = Math.cos(th) * rho, lz = Math.sin(th) * rho;
              const gy = terrainHeight(D, lx, lz);
              if (gy > 0.4) { b.sit = { x: D.x + lx, y: gy + 0.32, z: D.z + lz }; b.want = 1; b.yawS = Math.random() * 6.28; }
              b.next = crowish ? rnd(30, 80) : rnd(14, 40);
            }
          }
          if (b.want && b.sit && !b.sit.rail && !crowish && Math.hypot(b.sit.x - sx, b.sit.z - sz) < 22) { b.want = 0; b.next = rnd(12, 24); }   // a gull lifts off as the ship comes near
          b.k = clamp(b.k + (b.want ? 1 : -1) * dt / 2.2, 0, 1);
          if (b.k > 0 && b.sit) {
            const e = b.k * b.k * (3 - 2 * b.k);
            x = lerp(x, b.sit.x, e); z = lerp(z, b.sit.z, e); y = lerp(y, b.sit.y, e) + Math.sin(e * Math.PI) * 1.5;
            if (b.k > 0.95) yaw = b.sit.rail || crowish ? Math.atan2(sx - x, sz - z) + (b.sit.rail ? Math.PI * 0.5 * (i % 2 ? 1 : -1) : 0) : b.yawS;   // crows face you; on the rail they face outboard
          } else if (!b.sit) b.k = 0;
        }
      }
      // (owner, 2026-12-10: "when crows appear, they should slowly arrive if close to an island and not just randomly spawn out of
      // nowhere"): no bird pops in or out where it can be seen. A bird that is wanted comes flying from the far side of the island near
      // by (or from the horizon, with no island near), one that is no longer wanted flies off out of sight, and a gull that is to become
      // a crow flies off as a gull and a crow comes back in its place. A jump of its place (a new island, the ring over the ship) is flown.
      const want = visible;
      if (b.st === undefined) { b.st = want ? 'on' : 'away'; b.kind = isCrow; b.px = x; b.py = y; b.pz = z; }   // the first frame: as they are
      if ((b.st === 'on' || b.st === 'in') && (!want || b.kind !== isCrow)) { this.birdExit(b, sx, sz); b.st = 'out'; b.sit = null; b.want = 0; b.k = 0; }
      else if (b.st === 'out' && want && b.kind === isCrow) b.st = 'in';
      else if (b.st === 'away' && want) { b.kind = isCrow; this.birdEntry(b, sx, sz); b.st = 'in'; b.sit = null; b.want = 0; b.k = 0; }
      let travel = false;
      if (b.st === 'on') {
        if (Math.hypot(x - b.px, y - b.py, z - b.pz) > 3 + dt * 30) b.st = 'in';   // the place it keeps has jumped: fly there
        else { b.px = x; b.py = y; b.pz = z; }
      }
      if (b.st === 'in' || b.st === 'out') {
        const tx = b.st === 'in' ? x : b.ex, ty = b.st === 'in' ? y : b.ey, tz = b.st === 'in' ? z : b.ez;
        const dx = tx - b.px, dy = ty - b.py, dz = tz - b.pz, dd = Math.hypot(dx, dy, dz), step = (9 + Math.abs(ship.speed || 0)) * dt * (0.25 + 0.75 * frozen);
        if (dd <= step + 0.3) {
          b.px = tx; b.py = ty; b.pz = tz;
          if (b.st === 'in') b.st = 'on'; else b.st = 'away';
        } else {
          b.px += dx / dd * step; b.py += dy / dd * step; b.pz += dz / dd * step;
          travel = true; yaw = Math.atan2(dx, dz);
        }
      }
      visible = b.st !== 'away';
      if (visible) { x = b.px; y = b.py; z = b.pz; }
      const FK = this.flocks[b.kind ? 'crow' : 'gull'], OK = this.flocks[b.kind ? 'gull' : 'crow'];
      if (visible) {
        nearBird = Math.min(nearBird, Math.hypot(x - sx, z - sz));
        const glide = watchers ? 1 : smoothstep(-0.2, 0.3, Math.sin(t * 0.4 + b.phase * 5));   // now and then they stop flapping and glide
        const amp = (frozen < 0.5 && dread < 0.5 ? 0.08 : 0.55) * (0.15 + 0.85 * glide);
        let fl = Math.sin(t * flap + b.phase) * amp, bend = -Math.cos(t * flap + b.phase) * amp * 0.9;   // bend: the hand, a quarter beat behind the arm
        if (b.k > 0.9) { fl = -1.25 + (Math.sin(t * 0.37 + b.phase * 7) > 0.995 ? 0.6 : 0); bend = -0.2; }   // sitting: wings folded (now and then one is stretched, on its own clock)
        else if (b.k > 0.05 || travel) { fl = Math.sin(t * flap * 1.6 + b.phase) * 0.7; bend = -Math.cos(t * flap * 1.6 + b.phase) * 0.6; }   // landing, lifting off, coming and going: busy wings
        FK.bend.array[i] = bend;
        const sc = watchers && !(b.k > 0.5) ? 1.7 : 1.25;
        d.position.set(x, y, z); d.rotation.set(0, yaw, 0); d.scale.set(sc, sc, sc);
        d.rotation.z = 0; d.updateMatrix(); FK.body.setMatrixAt(i, d.matrix);
        d.rotation.z = fl; d.updateMatrix(); FK.wR.setMatrixAt(i, d.matrix);
        d.scale.set(-sc, sc, sc); d.rotation.z = -fl; d.updateMatrix(); FK.wL.setMatrixAt(i, d.matrix);
        d.scale.set(0, 0, 0); d.updateMatrix(); OK.body.setMatrixAt(i, d.matrix); OK.wR.setMatrixAt(i, d.matrix); OK.wL.setMatrixAt(i, d.matrix);
      } else {
        d.scale.set(0, 0, 0); d.position.set(0, -50, 0); d.updateMatrix();
        for (const f of Object.values(this.flocks)) { f.body.setMatrixAt(i, d.matrix); f.wR.setMatrixAt(i, d.matrix); f.wL.setMatrixAt(i, d.matrix); }
      }
    }
    for (const f of Object.values(this.flocks)) { f.bend.needsUpdate = true; for (const m of [f.body, f.wR, f.wL]) m.instanceMatrix.needsUpdate = true; }
    this.nearBird = nearBird;   // distance to the closest visible gull (the ambience loop follows it)
    // gull cries (only while they still sound like gulls)
    this.gullTimer -= dt;
    if (this.gullTimer <= 0) {
      this.gullTimer = rnd(4, 10);
      if (dread < 0.3 && nearBird < 70 && !audio.has('gulls')) audio.play('gull', { vol: clamp(1 - nearBird / 80, 0.15, 0.8), rate: rnd(0.9, 1.15) });
    }

    // ================= dolphins =================
    this.podT = (this.podT || 0) - dt;
    if (this.podT <= 0) { this.podT = 0.5; const day = dayNow(state), sd = this.world.seed || 1; this.dolPod = nearestPod('dolphin', ship, 100, day, sd, dread); this.whalePod = nearestPod('whale', ship, 150, day, sd, dread); }   // the pods' places come from the calendar
    const dolMood = dread < 0.3 ? 'jump' : dread < 0.6 ? 'circle' : dread < 0.85 ? 'ghost' : 'none';
    const pale = smoothstep(0.55, 0.7, dread);
    this.dolMat.color.setRGB(lerp(1, 1.5, pale), lerp(1, 1.5, pale), lerp(1, 1.55, pale));
    if (dolMood === 'jump' || dolMood === 'ghost') {
      this.dolTimer -= dt;
      if (this.dolTimer <= 0 && this.dolphins.every((d) => d.u >= 1) && !this.quiet) {
        this.dolTimer = rnd(35, 80);   // (owner, 2026-11-28: the open sea should not look empty) more often than before (55-120)
        const pod = this.dolPod;   // they come only where their pod is today (animalroutes.js): none within 100, none now
        if (!pod) this.dolTimer = 5;
        else if (Math.random() < 0.3) this.dolTimer = rnd(30, 60);        // often they just don't show up
        else {
          const k = Math.min(1, 38 / Math.max(pod.dist, 1)), lat = rnd(-3, 3);   // the run starts at the pod (or as far toward it as is in sight) and goes its way
          const bx = sx + (pod.x - sx) * k + rx * lat, bz = sz + (pod.z - sz) * k + rz * lat;
          const ang = Math.atan2(pod.hx, -pod.hz) + rnd(-0.25, 0.25), spd = 8;
          const ex = Math.sin(ang) * spd * 1.5, ez = -Math.cos(ang) * spd * 1.5, W = this.world;   // the whole run, both outer lanes, kept clear of every shore, pier and solid
          const clear = [0, 2].every((i) => seaClearSeg(W, bx + rx * i * 2.4, bz + rz * i * 2.4, bx + rx * i * 2.4 + ex, bz + rz * i * 2.4 + ez, 3));
          if (!clear) this.dolTimer = 3;            // land in the way: try again shortly
          else {
          this.dolphins.forEach((d, i) => {
            d.u = -i * 0.28; d.sx = bx + rx * i * 2.4; d.sz = bz + rz * i * 2.4; d.vx = Math.sin(ang) * spd; d.vz = -Math.cos(ang) * spd; d.entered = false; d.exited = false;
          });
          if (dolMood === 'jump' && this.onSpot) this.onSpot('dolphins');
          }
        }
      }
      const D = 1.5, H = 3.2;
      for (const d of this.dolphins) {
        if (d.u >= 1) { d.m.visible = false; continue; }
        d.u += dt / D;
        if (d.u < 0) { d.m.visible = false; continue; }
        const u = d.u, x = d.sx + d.vx * u * D, z = d.sz + d.vz * u * D;
        if (!seaClear(this.world, x, z, 2.5)) { d.m.visible = false; d.u = 2; continue; }   // never over land or a solid
        const y = waveHeight(x, z, t, wave) - 0.4 + H * 4 * u * (1 - u);
        const slope = H * 4 * (1 - 2 * u) / (Math.hypot(d.vx, d.vz) * D);
        d.m.visible = true;
        d.m.position.set(x, y, z);
        const yaw = Math.atan2(d.vx, d.vz) + (dolMood === 'ghost' ? Math.PI : 0);
        d.m.rotation.set(dolMood === 'ghost' ? Math.atan(slope) : -Math.atan(slope), yaw, 0);
        if (dolMood === 'jump') {
          if (!d.entered && u > 0.06) { d.entered = true; this.splash(x, z, wave, t, 1.1); audio.play('dolphin', { vol: 0.5, rate: rnd(0.95, 1.2) }); }
          if (!d.exited && u > 0.94) { d.exited = true; this.splash(x, z, wave, t, 1.2); audio.play('splash', { vol: 0.35 }); }
        }
      }
    } else if (dolMood === 'circle') {
      this.circleChk = (this.circleChk || 0) - dt;
      if (this.circle && this.circleChk <= 0) {   // twice a second: is the whole ring still open water? a hidden one tries again
        this.circleChk = this.circle.hidden ? 2 : 0.5;
        if (this.circle.hidden || !this.circleOpen(this.circle.x, this.circle.z)) this.circle = null;
      }
      if (!this.circle || Math.hypot(this.circle.x - sx, this.circle.z - sz) > 90) {
        this.circleChk = 0.5; this.circle = null;
        for (const [ah, lat] of [[28, rnd(-8, 8)], [22, 14], [22, -14], [36, 0], [30, 30], [30, -30], [16, 22], [16, -22]]) {   // the usual place, else a few others; none open: they stay away
          const c = { x: sx + fwdx * ah + rx * lat, z: sz + fwdz * ah + rz * lat };
          if (this.circleOpen(c.x, c.z)) { this.circle = c; break; }
        }
        if (!this.circle) { this.circle = { x: sx + fwdx * 28, z: sz + fwdz * 28, hidden: true }; this.circleChk = 2; }
      }
      if (this.circle.hidden || !this.dolPod) { for (const d of this.dolphins) { d.m.visible = false; d.u = 2; } } else
      this.dolphins.forEach((d, i) => {
        const a = t * 0.9 + i * 2.1, r = 7;
        const x = this.circle.x + Math.cos(a) * r, z = this.circle.z + Math.sin(a) * r;
        if (!seaClear(this.world, x, z, 2.5)) { d.m.visible = false; d.u = 2; return; }
        const arc = Math.max(0, Math.sin(a * 2.5 + i));
        d.m.visible = true;
        d.m.position.set(x, waveHeight(x, z, t, wave) - 0.9 + arc * 1.3, z);
        d.m.rotation.set(-Math.cos(a * 2.5 + i) * 0.5, Math.atan2(-Math.sin(a), Math.cos(a)), 0);
        d.u = 2;
      });
    } else {
      for (const d of this.dolphins) { d.m.visible = false; d.u = 2; }
    }
    if (dolMood !== 'circle') this.circle = null;

    // ================= flying fish (more in the Reef and Free Cays waters) =================
    if (dread < 0.45) {
      this.fishTimer -= dt * fade;
      if (this.fishTimer <= 0 && this.fish.every((f) => f.u >= 1)) {
        this.fishTimer = rnd(25, 60) * ({ crown: 1.6, free: 0.5, reef: 0.4, lantern: 1.1, drowned: 2 }[ctx.faction] || 1);
        if (this.onSpot) this.onSpot('flyfish');   // the Ship's book sketches it (systems/sealog.js)
        const side = Math.random() < 0.5 ? -1 : 1, off = rnd(6, 14), ahead = rnd(4, 16);
        const ang = ship.heading + side * rnd(0.3, 0.9);
        this.fish.forEach((f, i) => {
          f.u = -i * 0.07; f.sx = sx + rx * side * off + fwdx * ahead + rnd(-2, 2); f.sz = sz + rz * side * off + fwdz * ahead + rnd(-2, 2);
          f.vx = Math.sin(ang) * 15; f.vz = -Math.cos(ang) * 15;
        });
      }
    }
    for (const f of this.fish) {
      if (f.u >= 1) { f.m.visible = false; continue; }
      f.u += dt / 1.3;
      if (f.u < 0) { f.m.visible = false; continue; }
      const x = f.sx + f.vx * f.u * 1.3, z = f.sz + f.vz * f.u * 1.3;
      f.m.visible = true;
      f.m.position.set(x, waveHeight(x, z, t, wave) + 0.5 + Math.sin(f.u * Math.PI) * 0.9, z);
      f.m.rotation.set(0, Math.atan2(f.vx, f.vz), 0);
      f.m.scale.set(1, 1 + Math.sin(t * 40) * 0.5, 1);
    }

    // ================= sea turtles =================
    const turtleRate = { free: 1, lantern: 0.6, crown: 0.25 }[ctx.faction] || 0, hr = ctx.sched ? ctx.sched.hour : 12;
    if (turtleRate && dread < 0.4 && hr > 7 && hr < 18) {
      this.turtleTimer -= dt * turtleRate * fade;   // they leave with the rest
      const slot = this.turtles.find((q) => q.life <= 0);
      if (this.turtleTimer <= 0 && slot) {
        this.turtleTimer = rnd(40, 90);
        const side = Math.random() < 0.5 ? -1 : 1, off = rnd(14, 30), ahead = rnd(-5, 30), x = sx + rx * side * off + fwdx * ahead, z = sz + rz * side * off + fwdz * ahead;
        if (seaClearSeg(this.world, x, z, x + Math.sin(slot.h = rnd(0, 6.28)) * 24, z - Math.cos(slot.h) * 24, 2)) { slot.life = rnd(22, 40); slot.x = x; slot.z = z; slot.dive = 0; slot.seen = false; }
      }
    }
    for (const q of this.turtles) {
      if (q.life <= 0) { q.m.visible = false; continue; }
      if (q.life > 2.5 && !seaClear(this.world, q.x, q.z, 2)) q.life = 2.5;   // land or a hull ahead: it dives and is gone
      q.life -= dt; q.h += Math.sin(t * 0.3 + q.x) * 0.06 * dt;
      q.x += Math.sin(q.h) * 0.55 * dt; q.z -= Math.cos(q.h) * 0.55 * dt;
      const near = Math.hypot(q.x - sx, q.z - sz) < 9;
      q.dive = Math.min(1, Math.max(0, q.dive + (near || q.life < 3 ? dt * 0.8 : -dt * 0.8)));
      q.m.visible = q.dive < 0.95;
      q.m.position.set(q.x, waveHeight(q.x, q.z, t, wave) - 0.05 - q.dive * 1.1 + Math.sin(t * 1.4 + q.x) * 0.04, q.z);
      q.m.rotation.set(0, q.h + Math.PI, Math.sin(t * 0.8 + q.z) * 0.06);
      if (!q.seen && Math.hypot(q.x - sx, q.z - sz) < 40) { q.seen = true; if (this.onSpot) this.onSpot('turtles'); }
    }

    // ================= whale / shadow =================
    this.updateWhale(dt, t, ctx, fwdx, fwdz, rx, rz);

    // ================= splashes =================
    for (const s of this.splashes) {
      if (s.life <= 0) continue;
      s.life -= dt;
      const k = 1 - s.life / 0.9;
      s.m.scale.setScalar(s.size * (0.4 + k * 2.4) * Math.max(0, 1 - k * k));
      if (s.life <= 0) s.m.visible = false;
    }
    this.life.update(dt, t, ctx);
  }

  /** a dolphin ring of radius 7 round (x, z): the middle and eight points on the ring all open water, with the margin */
  circleOpen(x, z) {
    if (!seaClear(this.world, x, z, 10)) return false;
    for (let k = 0; k < 8; k++) if (!seaClear(this.world, x + Math.cos(k * 0.7854) * 8.5, z + Math.sin(k * 0.7854) * 8.5, 3)) return false;
    return true;
  }

  /** the whale is solid while its back is out of the water; a turtle's shell too */
  solids(out) {
    if (this.whaleT >= 0 && this.whaleData && this.whale.visible && this.whale.position.y > -1.9) {
      const w = this.whaleData, a = this.whale.rotation.y;
      out.push({ x: w.x, z: w.z, ax: Math.sin(a), az: Math.cos(a), hl: 6, r: 2.2 });
    }
    for (const q of this.turtles) if (q.life > 0 && q.m.visible && q.m.position.y > -0.4) out.push({ x: q.x, z: q.z, r: 0.9 });
    return out;
  }

  updateWhale(dt, t, ctx, fwdx, fwdz, rx, rz) {
    const { ship, dread, wave, audio } = ctx;
    const sx = ship.pos.x, sz = ship.pos.z;
    const showWhale = dread < 0.7 && animalFade(dread) > 0.01, showShadow = dread >= 0.7;

    // the whale migration: on Thursdays the whales pass often, every one of them heading east
    const mig = !!(ctx.sched && ctx.sched.wd === 3 && ctx.sched.hour >= 7 && ctx.sched.hour < 18);
    this.whaleTimer -= dt;
    if (mig && this.whaleTimer > 70 && this.whaleT < 0) this.whaleTimer = rnd(8, 40);
    if (showWhale && this.whaleT < 0 && this.whaleTimer <= 0) {
      this.whaleTimer = mig ? rnd(30, 60) : rnd(80, 160);
      let pick = null, pod = mig ? null : this.whalePod;   // a pod's own place (animalroutes.js: a lunar loop); the Thursday migration keeps its lane
      if (!mig && pod && pod.dist > 45 && seaClearSeg(this.world, pod.x, pod.z, pod.x + pod.hx * 62, pod.z + pod.hz * 62, 9)) pick = { x: pod.x, z: pod.z, h: Math.atan2(pod.hx, -pod.hz) };
      // a start and a heading whose whole 26 s swim (about 60 units) is open water, the whale's length and a margin clear of every shore and solid
      for (let tries = 0; tries < 8 && !pick && mig && Math.random() < animalFade(dread); tries++) {
        const a = mig ? Math.PI / 2 + rnd(-0.5, 0.5) + (Math.random() < 0.5 ? Math.PI * 0.5 : -Math.PI * 0.5) : ship.heading + rnd(-1.2, 1.2), dist = rnd(70, 120);
        const x = sx + Math.sin(a) * dist, z = sz - Math.cos(a) * dist, h = mig ? Math.PI / 2 + rnd(-0.12, 0.12) : a + rnd(1, 2) * (Math.random() < 0.5 ? 1 : -1);
        if (seaClearSeg(this.world, x, z, x + Math.sin(h) * 62, z - Math.cos(h) * 62, 9)) pick = { x, z, h };
      }
      if (!pick) this.whaleTimer = rnd(10, 25);   // nowhere open: not this time
      else {
        this.whaleData = { x: pick.x, z: pick.z, h: pick.h, mig };
        this.whaleT = 0; this.spoutT = 2; this.whaleData.spotted = false;
        audio.play('whale', { vol: 0.6 });
      }
    }
    if (this.whaleT >= 0 && this.whaleData) {
      const w = this.whaleData; this.whaleT += dt;
      const T = this.whaleT, DUR = 26;
      const hx = Math.sin(w.h), hz = -Math.cos(w.h);
      if (T < 20 && (!seaClear(this.world, w.x + hx * 9, w.z + hz * 9, 4) || !seaClear(this.world, w.x, w.z, 6))) this.whaleT = w.blocked = 21;   // land or a solid ahead: it stops and sounds
      if (!w.blocked) { w.x += hx * 2.2 * dt; w.z += hz * 2.2 * dt; }
      if (!w.spotted && T > 3 && Math.hypot(w.x - sx, w.z - sz) < 110) { w.spotted = true; if (this.onSpot) this.onSpot(w.mig ? 'migration' : 'whales'); }
      const rise = smoothstep(0, 3, T), dive = smoothstep(DUR - 5, DUR, T);
      this.whale.visible = true;
      this.whale.position.set(w.x, waveHeight(w.x, w.z, t, wave) - 2.5 + rise * 2.1 - dive * 3.5, w.z);
      this.whale.rotation.set(dive * 0.5 + Math.sin(t * 0.8) * 0.04, w.h + Math.PI, 0);
      this.spoutT -= dt;
      if (this.spoutT <= 0 && T < DUR - 6 && T > 2) {
        this.spoutT = 6.5;
        for (let i = 0; i < 4; i++) { const sp = this.spouts.find((q) => q.life <= 0); if (sp) { sp.life = 1.6; sp.delay = i * 0.12; sp.x = w.x + Math.sin(w.h) * 3; sp.z = w.z - Math.cos(w.h) * 3; } }
      }
      if (T > DUR) { this.whaleT = -1; this.whale.visible = false; }
    } else this.whale.visible = false;
    for (const sp of this.spouts) {
      if (sp.life <= 0) { sp.m.visible = false; continue; }
      sp.life -= dt;
      const k = 1 - sp.life / 1.6;
      sp.m.visible = true;
      sp.m.position.set(sp.x, 1 + k * 6 - k * k * 2, sp.z);
      sp.m.scale.setScalar(Math.max(0.01, 0.5 * Math.sin(Math.min(1, k * 1.2) * Math.PI) + 0.1));
    }

    // the shadow under the keel
    this.shadowTimer -= dt;
    if (showShadow && this.shadowT < 0 && this.shadowTimer <= 0) {
      this.shadowTimer = rnd(80, 150);
      const side = Math.random() < 0.5 ? -1 : 1;
      this.shadowData = { x: sx + rx * side * 110, z: sz + rz * side * 110, vx: -rx * side * 7, vz: -rz * side * 7 };
      this.shadowT = 0;
      audio.play('whale', { vol: 0.9, rate: 0.5 });
    }
    if (this.shadowT >= 0 && this.shadowData) {
      const s = this.shadowData; this.shadowT += dt;
      s.x += s.vx * dt; s.z += s.vz * dt;
      const DUR = 32, f = Math.min(smoothstep(0, 5, this.shadowT), 1 - smoothstep(DUR - 6, DUR, this.shadowT));
      s.k = lerp(s.k === undefined ? 1 : s.k, seaClear(this.world, s.x, s.z, 16) ? 1 : 0, Math.min(1, dt * 2));   // it fades out over a shore
      this.shadow.visible = s.k > 0.02;
      this.shadow.position.set(s.x, 1.2, s.z);
      this.shadow.rotation.y = Math.atan2(s.vx, s.vz) + Math.PI / 2;
      this.shadow.scale.set(34, 1, 14);
      this.shadowMat.opacity = 0.55 * f * s.k;
      if (this.shadowT > DUR) { this.shadowT = -1; this.shadow.visible = false; }
    } else this.shadow.visible = false;
  }
}
