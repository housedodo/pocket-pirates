// The six ghost ships (owner, 2026-12-02, CANON; replaces the six island ships' moorings): each of the island ships of src/islandships.js is now a ship of
// legend that haunts its island's water. Lady Lovibond (Saltwrack Point), the Caleuche (Gloomhaven Isle) and the Flying Dutchman (the Shimmering Depths)
// show ahead or abeam and outsail the Gull until they are lost; the Mary Celeste (Caravan Reef), the Octavius (the Corpse Light) and the København
// (Dagon's Rest) drift with nobody at the helm and dissolve when the Gull comes close. They are not solid, never fight and are not in traffic.ships, so
// nothing hails, hits or targets them. Seen once (about 150, while visible) each is written in the Ship's book (state.story.ghosts), never with a toast
// (CANON 2026-11-13); Mara may say one line the first time any is seen (RULES 9a). Full game, the world of seed 1337 only.
//
// THE LOOK (inside the game's PS1 shader, RULES 24): ghostMats() derives its materials from psxMaterial (vertex snapping, the atlas grain, the fog and the
// dark mood stay), then adds: the paint pulled toward the ghost's tint, a Fresnel rim from screen-space face normals (chunky, per facet), half alpha, a
// screen-door (Bayer) fade for appearing and vanishing, tattered sails (stepped holes that flicker) and slow vertex waves in the sail. A depth pre-pass
// (colour off) lets only the nearest layer of the ship show, so the hull is not a jumble of its own back faces. At night the body goes dark with the world
// but the rim and a faint self-light stay: that is the ghosts' "light at night" (CANON 2026-11-18), with no lantern.
import { storyOn } from './stories.js';
import * as THREE from 'three';
import { buildIslandShip, tuneRig } from './islandships.js';
import { psxMaterial, getAtlas } from './psx.js';
import { hullWater, rideWaves } from './float.js';
import { NAMED, NAMED_SEED } from './namedisles.js';
import { state } from './core/state.js';
import { tod } from './daynight.js';
import { rand2 } from './util.js';

const TAU = Math.PI * 2;
const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
const lerp = (a, b, t) => a + (b - a) * t;

// mode: 'outsail' (follows nobody, never caught) or 'drift' (no helm, dissolves when you come close). bright: only after the first throw at the hut.
// alpha: the body's own opacity (the rim adds a little more). Lines are drafts.
export const GHOSTS = {
  lovibond: { id: 'lovibond', hull: 'tidewarden', place: 'saltwrack', name: 'Lady Lovibond', mode: 'outsail', bright: true, tint: '#bfd3d0', rim: '#e2f0ec', alpha: 0.38, rig: 1,
    line: 'Sailed out on a wedding day, they say. She is still sailing it.' },
  caleuche: { id: 'caleuche', hull: 'lanternbound', place: 'gloomhaven', name: 'The Caleuche', mode: 'outsail', bright: true, tint: '#9ca5b4', rim: '#c8cfdc', alpha: 0.36, rig: 2,
    line: 'A grey ship that sails without wind. The fishermen do not say what is aboard.' },
  dutchman: { id: 'dutchman', hull: 'bathyal', place: 'depths', name: 'The Flying Dutchman', mode: 'outsail', bright: false, daylight: true, tint: '#7aa89c', rim: '#a8d0c4', alpha: 0.35, rig: 3,
    line: 'Never made harbour, and never will. Everyone has a cousin who saw her.' },
  celeste: { id: 'celeste', hull: 'sunketch', place: 'caravan', name: 'The Mary Celeste', mode: 'drift', bright: true, tint: '#e0d6bc', rim: '#f3ecd6', alpha: 0.42, rig: 2,
    line: 'Found adrift once, they say, the table laid and nobody at it.' },
  octavius: { id: 'octavius', hull: 'gallows', place: 'corpse', name: 'The Octavius', mode: 'drift', bright: false, tint: '#a3a68f', rim: '#c4c7ae', alpha: 0.40, rig: 3,
    line: 'Came in from the cold with her log still open. Nobody says what was last written.' },
  kobenhavn: { id: 'kobenhavn', hull: 'silentbarque', place: 'dagon', name: 'The København', mode: 'drift', bright: false, tint: '#566170', rim: '#a79a62', alpha: 0.44, rig: 3,
    line: 'A great ship, built to teach. She is still overdue.' },
};
export const GHOST_ORDER = ['lovibond', 'caleuche', 'dutchman', 'celeste', 'octavius', 'kobenhavn'];
const LAST_LINE = 'There is room left on the page.';
const MARA = 'Captain, I saw it too. Let us not follow it.';

// ---------------------------------------------------------------- the material
const GLSL_B4 = 'float gb2(vec2 a){ return fract(dot(a, vec2(0.5, a.y * 0.75))); } float gb4(vec2 a){ a = floor(a); return gb2(floor(0.5 * a)) * 0.25 + gb2(a); }\n'
  + 'float ghh(vec3 p){ return fract(sin(dot(p, vec3(12.9898, 78.233, 37.719))) * 43758.5453); }\n';
const V_HEAD = `uniform float uGT; uniform float uGSail; uniform float uGSlack; varying vec3 vGV; varying vec3 vGL;\n`;
const V_BEGIN = `#include <begin_vertex>
vGL = position;
{
  float sl = uGSail * uGSlack;
  float ph = position.y * 0.9 + position.z * 0.55 + position.x * 0.4;
  float sw = sin(uGT * 1.1 + ph) * 0.1 + sin(uGT * 2.3 + ph * 1.7) * 0.04;
  float hh = 0.4 + clamp(position.y / 7.0, 0.0, 1.0);
  transformed.x += sl * sw * hh;
  transformed.z += sl * sw * hh * 0.8;
  transformed.y += sl * sin(uGT * 0.8 + position.x * 1.7 + position.z) * 0.05;
}
vGV = (modelViewMatrix * vec4(transformed, 1.0)).xyz;
`;
const F_HEAD = `uniform vec3 uGTint; uniform vec3 uGRim; uniform float uGAlpha; uniform float uGFade; uniform float uGNight; uniform float uGT; uniform float uGSail;
varying vec3 vGV; varying vec3 vGL;\n${GLSL_B4}`;
const F_BODY = `{
  if (uGFade <= gb4(gl_FragCoord.xy)) discard;   // the screen-door: appearing and vanishing are dithered, as the whole game is
  if (uGSail > 0.5) {   // tattered: stepped holes that flicker, more toward the foot
    float n = ghh(floor(vGL * vec3(3.0, 2.2, 3.0)) + floor(uGT * 3.0) * 0.37);
    float thr = 0.07 + 0.06 * sin(uGT * 0.7 + vGL.x * 2.0) + (1.0 - smoothstep(2.0, 5.0, vGL.y)) * 0.12;
    if (n < thr) discard;
  }
  vec3 fn = normalize(cross(dFdx(vGV), dFdy(vGV)));
  float fr = pow(1.0 - abs(dot(fn, normalize(vGV))), 2.0);
  float lum = dot(diffuseColor.rgb, vec3(0.3, 0.59, 0.11));
  vec3 body = mix(diffuseColor.rgb, uGTint * (0.3 + lum * 1.4), 0.55);   // the grain stays, the paint goes to the ghost's tint
  body += uGTint * (0.04 + 0.1 * uGNight);                                 // a faint self-light: not a lantern
  diffuseColor.rgb = body + uGRim * fr * (0.4 + 0.8 * uGNight);            // the rim ignores the daylight level, so it shows in the dark
  diffuseColor.a = clamp(uGAlpha + fr * 0.24 + uGNight * 0.05, 0.0, 0.6);
}`;

/** one ghost's uniforms: shared by its four materials (hull and sail, each with its depth pre-pass) */
function ghostUniforms(def) {
  return {
    uGTint: { value: new THREE.Color(def.tint) }, uGRim: { value: new THREE.Color(def.rim) }, uGAlpha: { value: def.alpha },
    uGFade: { value: 0 }, uGNight: { value: 0 }, uGT: { value: 0 }, uGSlack: { value: 1 },
  };
}
function ghostMat(base, sail, pre) {
  const m = psxMaterial({
    map: getAtlas(), vertexColors: true, dark: true, side: THREE.DoubleSide, key: 'Gh',
    transparent: !pre, depthWrite: !!pre, colorWrite: !pre, alphaTest: sail ? 0 : 0.5,
    vertex: { head: V_HEAD, begin: V_BEGIN }, fragmentColor: { head: F_HEAD, body: F_BODY },
  });
  const u = Object.assign({}, base, { uGSail: { value: sail ? 1 : 0 } }), was = m.onBeforeCompile;
  m.onBeforeCompile = (sh, r) => { was(sh, r); Object.assign(sh.uniforms, u); };
  return m;
}

/** every mesh of a built island ship goes to the ghost material (hull has alphaTest, sails, jibs and the pennant do not), each with a pre-pass twin */
function ghostify(g, U) {
  const M = { hull: ghostMat(U, false, false), hullP: ghostMat(U, false, true), sail: ghostMat(U, true, false), sailP: ghostMat(U, true, true) };
  const meshes = []; g.traverse((o) => { if (o.isMesh) meshes.push(o); });
  for (const m of meshes) {
    const hull = m.material.alphaTest > 0;
    m.material = hull ? M.hull : M.sail; m.renderOrder = 4;
    const p = new THREE.Mesh(m.geometry, hull ? M.hullP : M.sailP); p.renderOrder = 0; p.frustumCulled = m.frustumCulled; m.add(p);
  }
}

// ---------------------------------------------------------------- the Ship's book page
const SIL = {
  1: ['....#.....', '...##.....', '..+##.....', '.++##.....', '....#.....', '##########', '.########.'],
  2: ['..#...#...', '.##..##...', '+##.+##...', '+##.+##...', '..#...#...', '##########', '.########.'],
  3: ['.#..#..#..', '##+.##+##.', '+#+.##+##.', '+#+.##+##.', '.#..#..#..', '##########', '.########.'],
};
const SILURL = {};
function silUrl(n) {
  if (SILURL[n]) return SILURL[n];
  const rows = SIL[n], cv = document.createElement('canvas'); cv.width = 10; cv.height = 7;
  const c = cv.getContext('2d');
  rows.forEach((row, y) => [...row].forEach((ch, x) => { if (ch === '.') return; c.fillStyle = ch === '#' ? '#3a2a1a' : '#8a7458'; c.fillRect(x, y, 1, 1); }));
  return (SILURL[n] = cv.toDataURL());
}
const book = () => state.story.ghosts || (state.story.ghosts = {});
const WATER = { home: 'Tama Sound', crown: 'Crown waters', free: 'the Cays', reef: 'Reef waters', lantern: 'Guild waters', drowned: 'the Drowned' };
/** the Ship's book's page part (logbook.js): [html, bind], or null until one has been seen (RULES 13) */
export function partGhosts(h3) {
  const L = book(), seen = GHOST_ORDER.filter((id) => L[id]);
  if (!seen.length) return null;
  const tiles = seen.map((id) => {
    const d = GHOSTS[id], s = L[id];
    return `<div class="sketch" style="grid-column:1/-1;flex-direction:row;text-align:left;gap:10px"><img src="${silUrl(d.rig)}" alt="" style="margin:0 6px 0 0"><div><b>${d.name}</b><br><small>${d.line}<br>day ${s.day + 1}${WATER[s.w] ? ', ' + WATER[s.w] : ''}</small></div></div>`;
  }).join('');
  const last = seen.length === GHOST_ORDER.length ? `<p class="dim">${LAST_LINE}</p>` : '';
  return [`${h3('Half seen')}<div class="sketches">${tiles}</div>${last}`, () => {}];
}

// ---------------------------------------------------------------- the system
export class GhostShips {
  /** opts: { world, region(x, z) -> region id, canSpeak() -> bool, say(text) } */
  constructor(scene, opts = {}) {
    this.scene = scene; this.o = opts; this.built = {}; this.cur = null; this.done = {}; this.clock = 0; this.scan = 0;
    this.on = state.seed === NAMED_SEED;
  }
  /** the ghost's ship, built the first time and kept (hidden) afterwards */
  get(id) {
    if (this.built[id]) return this.built[id];
    const d = GHOSTS[id], g = buildIslandShip(d.hull), U = ghostUniforms(d);
    ghostify(g, U); g.visible = false; g.userData.U = U; g.userData.flag.visible = true; this.scene.add(g);
    return (this.built[id] = g);
  }
  /** the night a thing belongs to: before six in the morning it is still last night's */
  nightKey() { return Math.floor(state.dayN) - (state.time * 24 < 6 ? 1 : 0); }
  /** are the sky and the sea right for a ghost of this kind: dusk, night, fog or storm (and, rarely, the Dutchman by day) */
  weatherOK(d, ctx) {
    if (tod.twilight > 0.35 || tod.night > 0.5 || (ctx.fog || 0) > 0.45 || (ctx.storm || 0) > 0.4) return true;
    return !!d.daylight && rand2(this.nightKey(), 91, 5) < 1 / 6 && tod.day > 0.5;   // the Dutchman: a clear day now and then
  }
  /** a spot for it: 120-350 from its island, in sight of the Gull, in open water. outsail: ahead or abeam. drift: ahead or abeam, nearer */
  pick(d, ship, free) {
    const P = NAMED[d.place], w = this.o.world;
    for (let i = 0; i < 48; i++) {
      const rel = (Math.random() < 0.5 ? -1 : 1) * (0.35 + Math.random() * (d.mode === 'drift' ? 1.3 : 1.15)), ang = ship.heading + rel;
      const dist = d.mode === 'drift' ? 95 + Math.random() * 110 : 120 + Math.random() * 90, x = ship.pos.x + Math.sin(ang) * dist, z = ship.pos.z - Math.cos(ang) * dist;
      if (!free) { const di = Math.hypot(x - P.x, z - P.z); if (di < 120 || di > 350) continue; }
      if (w && w.nearest(x, z, 32)) continue;
      return { x, z, ang };
    }
    return null;
  }
  start(id, ship, free = false, at = null) {
    const d = GHOSTS[id], spot = at || this.pick(d, ship, free); if (!spot) return false;
    const g = this.get(id), H = d.mode === 'drift' ? Math.random() * TAU : spot.ang + (Math.random() - 0.5) * 0.9;   // away from the Gull, roughly
    this.cur = { id, d, g, x: spot.x, z: spot.z, h: H, speed: d.mode === 'drift' ? 0.2 : 4, fade: 0, mode: 'in', t: 0, chase: 0, lapse: 0, F: {},
      fadeAt: 60 + Math.random() * 60, outT: 4 + Math.random() * 2, inT: 4 + Math.random() * 2, dissolve: 45 + Math.random() * 15, yawV: (Math.random() - 0.5) * 0.06, free };
    g.visible = true; this.pose(0, this.clock, ship, 0, 0, true);
    return true;
  }
  /** the Dev Studio: a ghost close to the Gull, whatever the hour or the story */
  summon(id, ship, wave) {
    if (!GHOSTS[id]) return false;
    if (this.cur) { this.cur.g.visible = false; this.cur = null; }
    const d = GHOSTS[id], rel = 0.9, dist = d.mode === 'drift' ? 120 : 130, ang = ship.heading + rel;
    const ok = this.start(id, ship, true, { x: ship.pos.x + Math.sin(ang) * dist, z: ship.pos.z - Math.cos(ang) * dist, ang });
    if (ok) { this.cur.fade = 1; this.cur.mode = 'on'; }
    return ok;
  }
  pose(dt, t, ship, sp, wave, snap) {
    const c = this.cur, g = c.g, sc = g.scale.x, U = g.userData.U;
    const w = hullWater(c.x, c.z, c.h, t, wave || 1, 4.8 * sc, 2.4 * sc);
    if (snap) { c.F.y = w.mean; c.F.vy = 0; c.F.p = 0; c.F.vp = 0; c.F.r = 0; c.F.vr = 0; }
    rideWaves(c.F, w, dt || 0.016, { lift: 0.25, pitch: 0, roll: 0 });
    g.position.set(c.x, c.F.y, c.z);
    g.rotation.set(c.F.p + Math.sin(t * 0.5) * 0.015, -c.h, c.F.r + Math.sin(t * 0.37 + 1) * 0.02);
    const drift = c.d.mode === 'drift';
    for (const sl of g.userData.sails) {
      sl.pivot.rotation.y = drift ? Math.sin(t * 0.23 + sl.pivot.position.z) * 0.6 : 0.5 + Math.sin(t * 0.3) * 0.06;
      sl.sail.scale.x = 1; sl.pivot.scale.set(sl.s, (drift ? 0.9 : 1) * sl.s, sl.s);
      if (sl.jib) { sl.jib.scale.x = 1; sl.jib.scale.y = drift ? 0.9 : 1; }
    }
    tuneRig(g);
    if (g.userData.flag) g.userData.flag.rotation.y = Math.PI + Math.sin(t * 3 + c.x) * 0.3;
    U.uGSlack.value = drift ? 1.5 : 0.6; U.uGT.value = this.clock; U.uGNight.value = clamp(tod.night * 1.1, 0, 1);
    U.uGFade.value = clamp(c.fade, 0, 1);
  }
  update(dt, t, ctx) {
    if (!this.on) return;
    this.clock += dt;
    const ship = ctx.ship, c = this.cur;
    if (!c) {
      if (!storyOn('ghosts')) return;   // resting (stories.js)
      this.scan -= dt; if (this.scan > 0) return; this.scan = 1;
      const hut = !!(state.hut && state.hut.rolls && state.hut.rolls.length), key = this.nightKey();
      for (const id of GHOST_ORDER) {
        const d = GHOSTS[id], P = NAMED[d.place];
        if (this.done[id] === key) continue;
        if (d.bright && !hut) continue;
        if (Math.hypot(ship.pos.x - P.x, ship.pos.z - P.z) > 500) continue;
        if (!this.weatherOK(d, ctx)) continue;
        if (rand2(key, GHOST_ORDER.indexOf(id), 4711) >= 1 / 3) continue;   // a seeded chance for each night: about one in three
        if (this.start(id, ship, false)) return;
      }
      return;
    }
    const d = c.d, dx = c.x - ship.pos.x, dz = c.z - ship.pos.z, dist = Math.hypot(dx, dz);
    c.t += dt;
    // fade in / out (dithered): the whole job of appearing and vanishing
    if (c.mode === 'in') { c.fade += dt / c.inT; if (c.fade >= 1) { c.fade = 1; c.mode = 'on'; } }
    else if (c.mode === 'out') c.fade -= dt / c.outT;
    else if (c.mode === 'dissolve') c.fade -= dt / 1.5;
    const fading = c.mode === 'out' || c.mode === 'dissolve';
    if (d.mode === 'outsail') {
      const target = clamp(ship.speed + 1.5 + Math.max(0, (110 - dist) * 0.08), 3.2, 14);   // the Gull's speed and a margin: never caught
      c.speed += (target - c.speed) * Math.min(1, dt * 0.8);
      const toward = Math.abs(((Math.atan2(dx, -dz) - ship.heading + Math.PI * 3) % TAU) - Math.PI);   // how far the Gull's bow is off the ghost
      if (ship.speed > 2.5 && toward < 0.7 && dist < 240) c.chase += dt; else c.chase = Math.max(0, c.chase - dt * 0.5);
      if (!fading && (c.chase > c.fadeAt || dist > 220)) { c.mode = 'out'; }
    } else {
      c.speed = 0.2; c.h += c.yawV * dt; c.yawV += (Math.sin(this.clock * 0.05 + c.x) * 0.02 - c.yawV) * dt * 0.1;   // no helm: a slow yaw, hardly any way
      if (!fading && dist < c.dissolve) c.mode = 'dissolve';
      if (!fading && (dist > 480 || c.t > 480)) c.mode = 'out';
    }
    if (!fading && !c.free && !this.weatherOK(d, ctx)) { c.lapse += dt; if (c.lapse > 10) c.mode = 'out'; } else if (!fading) c.lapse = 0;
    // keep to the open water: turn away from a shore ahead
    if (d.mode === 'outsail' && this.o.world) {
      const ax = c.x + Math.sin(c.h) * 45, az = c.z - Math.cos(c.h) * 45;
      if (this.o.world.nearest(ax, az, 20)) c.h += 0.5 * dt;
    }
    c.x += Math.sin(c.h) * c.speed * dt; c.z -= Math.cos(c.h) * c.speed * dt;
    this.pose(dt, t, ship, c.speed, ctx.wave, false);
    // seen: close enough while visible. In the Ship's book, never a toast; Mara may say one line the first time any is
    if (c.fade > 0.5 && dist < 150) {
      const L = book();
      if (!L[c.id]) L[c.id] = { day: state.dayN, w: this.o.region ? this.o.region(ship.pos.x, ship.pos.z) : '' };
      if (!state.story.ghostAside && this.o.canSpeak && this.o.canSpeak()) { state.story.ghostAside = 1; if (this.o.say) this.o.say(MARA); }
    }
    if (c.fade <= 0 && fading) { c.g.visible = false; if (!c.free) this.done[c.id] = this.nightKey(); this.cur = null; this.scan = 4; }
  }
  /** for tests and the Dev Studio: what the ghost is doing now */
  info() { const c = this.cur; return c && { id: c.id, mode: c.mode, fade: +c.fade.toFixed(2), x: c.x, z: c.z, h: c.h, speed: +c.speed.toFixed(2), chase: +c.chase.toFixed(1) }; }
}
