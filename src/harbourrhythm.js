// A harbour's daily rhythm (idea 3 of the world-life batch, 2026-12-04). What a harbour looks like depends on the hour:
//  - WINDOWS: each house has one or two windows that light up at dusk, go dark at its own bedtime, and a third of them light early
//    (the riser, 04:30 to 07:00). The tavern's windows stay lit till the small hours. Lit by the glow material, so they shine
//    at night and ignore the light level (STYLE: glowing texels); each is one flat quad, per family (housefamilies.js).
//  - THE LAMPLIGHTER: at dusk (17:36 to 19:12) he walks the quay from the pier inwards and the street lamps light as he passes
//    them; at dawn (05:12 to 06:36) he walks back out and they go dark behind him. His position is a pure function of the hour.
//  - THE MARKET: in the forenoon and the afternoon (not in Tama's noon slack) a throng stands round two stalls on the square.
//  - HORROR BY REMOVING: as dread rises the lit windows thin out (the tavern is the last), the lamplighter stops walking and the
//    market empties. No new thing appears; things stop.
// Reuses the existing crowd (world.js layers by villagePhase), walkers, noon hush (systems/home.js) and traffic's fishing boats; this
// only adds what they lack. Own rng: nothing in the island moves. Full game only (the demo has no harbour rhythm by hour).
// world.js calls rhythmAttach(...) at the end of the Island constructor's crowd setup; houseKind records each house in extra.spots.
import * as THREE from 'three';
import { Builder } from './builder.js';
import { TILE } from './textures.js';
import { mats } from './psx.js';
import { rt } from './core/runtime.js';
import { state } from './core/state.js';
import { mulberry32, smoothstep } from './util.js';
import { SLACK_FROM, SLACK_TO } from './regions.js';

const h01 = (x, z, s) => { const v = Math.sin(x * 12.9898 + z * 78.233 + s * 37.719) * 43758.5453; return v - Math.floor(v); };   // as in housefamilies.js
const demo = () => typeof window !== 'undefined' && window.__BUILD === 'demo';

// ---- the windows of each house family: [x, y (bottom), z (just off the wall), width, height] in the house's own frame (front +z)
// Numbers read from housefamilies.js (chattel 2.3x2.5, gable 2.2x2.8, bermuda 2.9x2.5, stilt 2.4x2.2, classical 2.6x2.6).
function plainWindows(fam, x, z) {
  switch (fam) {
    case 'chattel': return [[-0.69, 0.87, 1.36, 0.3, 0.42], [0.69, 0.87, 1.36, 0.3, 0.42]];
    case 'gable': { const w = [[-0.75, 0.62, 1.52, 0.26, 0.44], [0.75, 0.62, 1.52, 0.26, 0.44]]; if (h01(x, z, 2) < 0.55) w.push([-0.75, 1.87, 1.52, 0.26, 0.44], [0, 1.87, 1.52, 0.26, 0.44], [0.75, 1.87, 1.52, 0.26, 0.44]); return w; }
    case 'bermuda': return [[0.64, 0.64, 1.31, 0.24, 0.34], [-1.16, 0.64, 1.31, 0.24, 0.34]];
    case 'stilt': return [[0.6, 1.58, 1.07, 0.3, 0.3]];
    case 'classical': return [[-0.78, 0.98, 1.37, 0.24, 0.36], [0.78, 0.98, 1.37, 0.24, 0.36]];
    default: return [];
  }
}
const TAVERN_WIN = {
  chattel: [[-0.4, 1.06, 1.6, 0.3, 0.42], [2.0, 1.06, 1.6, 0.3, 0.42], [-1.6, 1.06, 1.6, 0.3, 0.42], [0.8, 1.06, 1.6, 0.3, 0.42]],
  gable: [[-1.7, 1.64, 1.64, 0.26, 0.44], [-0.6, 1.64, 1.64, 0.26, 0.44], [0.6, 1.64, 1.64, 0.26, 0.44], [1.7, 1.64, 1.64, 0.26, 0.44], [1.15, 0.6, 1.64, 0.3, 0.4]],
  bermuda: [[-1.7, 0.72, 1.6, 0.24, 0.34], [-0.9, 0.72, 1.6, 0.24, 0.34], [0.9, 0.72, 1.6, 0.24, 0.34], [1.7, 0.72, 1.6, 0.24, 0.34]],
  stilt: [[1.2, 1.69, 1.47, 0.44, 0.26], [-1.4, 1.69, 1.47, 0.44, 0.26]],
  classical: [[-2.0, 0.95, -0.86, 0.42, 0.6], [0, 0.95, -0.86, 0.42, 0.6], [2.0, 0.95, -0.86, 0.42, 0.6]],
};
const PLAIN_SKIP = new Set(['church', 'belltower', 'warehouse']);   // no lit windows: a chapel, a bell tower and a store sleep

const WARM = [1, 0.85, 0.56], AMBER = [1, 0.7, 0.4];
const TAV_ON = 16.6;
const LAMP_FR = [0.16, 0.4, 0.64, 0.88];   // the street lamps along the quay: 0 = the pier, 1 = the square
const LAMP_RANK = [0.3, 0.42, 0.54, 0.66];   // which go first as the dread comes up (the last lamp first... the pier lamp last)

/** where the lamplighter is along the quay (0 = pier, 1 = square) and whether he is out: the evening walk in, the morning walk out */
export function lamplighterAt(h) {
  if (h >= 17.6 && h < 19.2) return { s: smoothstep(17.6, 19.2, h), out: true, lit: true };
  if (h >= 5.2 && h < 6.6) return { s: 1 - smoothstep(5.2, 6.6, h), out: true, lit: false };
  return { s: (h >= 19.2 || h < 5.2) ? 1 : 0, out: false };   // all the lamps burn through the night
}
/** how many of the harbour's lights stay lit at this dread: 1 down to 0 (the sea going wrong takes them one by one) */
export const keepAt = (dread) => 1 - smoothstep(0.12, 0.5, dread);
/** hours the market throng stands (Tama keeps its noon slack hush: nobody about for the bell) */
export function marketOpen(h, home) { return ((h >= 8.5 && h < 17.4) && !(home && h >= SLACK_FROM && h < SLACK_TO)); }

function setRange(arr, v0, v1, k, col) { for (let i = v0; i < v1; i++) { arr[i * 3] = col[0] * k; arr[i * 3 + 1] = col[1] * k; arr[i * 3 + 2] = col[2] * k; } }

/** intensity of one window or lamp at hour h (0..24), 0..1 */
function windowK(l, h) {
  const hh = h < 12 ? h + 24 : h;
  if (l.kind === 'tav') return smoothstep(TAV_ON - 0.3, TAV_ON + 0.3, hh) * (1 - smoothstep(l.off - 0.3, l.off + 0.3, hh));
  const e = smoothstep(l.on - 0.25, l.on + 0.25, hh) * (1 - smoothstep(l.off - 0.25, l.off + 0.25, hh));
  const m = l.riser ? smoothstep(l.m0 - 0.25, l.m0 + 0.25, h) * (1 - smoothstep(l.m1 - 0.3, l.m1 + 0.3, h)) * 0.8 : 0;
  return Math.max(e, m);
}

/** world.js: houseKind records each family house (x, y, z, ry, kind, family) in the harbour being built */
export const recordSpot = (extra, x, y, z, ry, kind, fam) => { if (extra) (extra.spots || (extra.spots = [])).push([x, y, z, ry, kind, fam]); };

/** world.js, in the Island constructor after the crowd: lit windows, the lamplighter and the market throng of a harbour.
 *  K = { villager, lanternMan, marketStall, pickCol, terrainHeight, shoreR } (passed in so this module never imports world.js) */
export function rhythmAttach(isl, extra, d, K) {
  if (demo() || d.type !== 'harbour' || d.fogHaven || !extra.spots || !extra.spots.length) return;
  isl.spots = extra.spots;   // (kept for tests: where the houses are)
  // no two days and no two visits quite alike (owner, 2026-12-27): the lamplighter comes up to ten minutes early or late, and the
  // strollers (world.js) get fresh dice and their own pace each time the island is built
  const salt = Math.random() * 100, late = () => (h01(state.dayN || 0, salt, 5) - 0.5) / 3;
  let fresh = false;
  isl.anim.push((t, i) => {
    if (fresh || !i.walkers) return; fresh = true;
    for (const { w } of i.walkers) { w.r = mulberry32((Math.random() * 1e9) | 0); w.speed = 0.35 + Math.random() * 0.7; w.wait = Math.random() * 7; }
  });
  const rng = mulberry32((d.seed * 4241 + 77) >>> 0), lively = d.lively == null ? 0.5 : d.lively;
  // ---- the lights
  const lights = [], B = new Builder();
  B.grime = 0;
  const addQuad = (kind, win, ex) => {
    const [wx, wy, wz, ww, wh] = win, v0 = B.p.length / 3;
    const gw = ww * 1.3, gh = wh * 1.2, gy = wy - (gh - wh) / 2;   // a little larger than the pane: a lit window must read at 40 units on a 270-line screen
    B.quad([wx - gw / 2, gy, wz], [wx + gw / 2, gy, wz], [wx + gw / 2, gy + gh, wz], [wx - gw / 2, gy + gh, wz], '#ffffff', TILE.glow);
    lights.push({ kind, v0, v1: B.p.length / 3, k: -1, ...ex });
  };
  for (const [x, y, z, ry, kind, fam] of extra.spots) {
    if (PLAIN_SKIP.has(kind)) continue;
    const wins = kind === 'tavern' ? (TAVERN_WIN[fam] || []) : plainWindows(fam, x, z);
    if (!wins.length) continue;
    B.push(x, y, z, ry);
    if (kind === 'tavern') {
      const off = 25.0 + rng() * 2.2, rank = 0.15 + rng() * 0.2;
      for (const w of wins) addQuad('tav', w, { off, rank, col: rng() < 0.3 ? AMBER : WARM });
    } else {
      // one window lit at a time for most houses, a second in some; all of one house keep the same bedtime, give or take
      const on = 17.4 + rng() * 2.4, off = 21.3 + rng() * 3.4 + (rng() < 0.12 ? 4 : 0), riser = rng() < 0.35, m0 = 4.5 + rng() * 1.0, m1 = 6.8 + rng() * 0.6, rank = 0.2 + rng() * 0.7, col = rng() < 0.3 ? AMBER : WARM;
      const n = Math.min(wins.length, rng() < 0.45 ? 2 : 1), first = Math.floor(rng() * wins.length);
      for (let i = 0; i < n; i++) addQuad('win', wins[(first + i) % wins.length], { on: on + i * 0.35, off: off - i * 0.5, riser, m0, m1, rank: rank + i * 0.02, col });
    }
    B.pop();
  }
  // ---- the quay: a lamplighter's path and four street lamps along it, the other side of the way from where he walks
  const lampsOn = !d.noLamps && lively > 0.0;
  const th = d.dockTh == null ? 0 : d.dockTh, R = K.shoreR(d, th), r0 = R * 0.9, r1 = R * 0.3, ct = Math.cos(th), st = Math.sin(th);
  const at = (f, side) => { const r = r0 + (r1 - r0) * f, x = ct * r - st * side, z = st * r + ct * side; return [x, Math.max(K.terrainHeight(d, x, z), 0.2) - 0.1, z]; };
  const posts = new Builder();
  if (lampsOn) for (let i = 0; i < LAMP_FR.length; i++) {
    const [x, y, z] = at(LAMP_FR[i], -1.6);
    posts.box(x, y, z, 0.13, 2.3, 0.13, '#3a3036', TILE.bark); posts.box(x, y + 2.3, z, 0.34, 0.1, 0.34, '#2a2622', TILE.stone); posts.box(x, y + 2.3, z, 0.06, 0.04, 0.06, '#2a2622', TILE.stone);
    for (const a of [0, Math.PI / 2]) { B.push(x, y + 2.42, z, a); addQuad('lamp', [0, 0, 0, 0.34, 0.4], { f: LAMP_FR[i], rank: LAMP_RANK[i], col: WARM }); B.pop(); }
  }
  if (!lights.length && !lampsOn) return;
  if (lights.length) {
    const geo = B.geometry(), mesh = new THREE.Mesh(geo, mats.glow);
    mesh.renderOrder = 1; isl.group.add(mesh); isl.geos.push(geo);
    const col = geo.attributes.color.array, colB = geo.attributes.colorB.array;
    for (const l of lights) { setRange(col, l.v0, l.v1, 0, l.col); setRange(colB, l.v0, l.v1, 0, l.col); }   // all dark until the clock says
    geo.attributes.color.needsUpdate = geo.attributes.colorB.needsUpdate = true;
    let key = '';
    isl.anim.push((t, i) => {
      if (!i.tod) return;
      const h = i.tod.t * 24, dread = rt.dread || 0, keep = keepAt(dread), dark = i.isDark || i.landed ? 1 : 0;
      const night = Math.min(1, i.tod.night + i.tod.twilight * 0.6), k2 = Math.round(h * 6) + ':' + Math.round(dread * 20) + ':' + Math.round(night * 6) + ':' + dark;
      mesh.visible = !i.isDark;
      if (k2 === key) return; key = k2;
      const lp = lamplighterAt(h - late()), dim = 0.55 + 0.45 * smoothstep(0.05, 0.6, night);   // lamps in full sun burn a little paler
      let any = false;
      for (const l of lights) {
        let k = l.kind === 'lamp' ? (l.f <= lp.s + 1e-6 ? 1 : 0) : windowK(l, h);
        if (l.kind === 'tav' ? keep < l.rank * 0.5 : l.rank > keep) k = 0;
        k *= dim; k = k < 0.03 ? 0 : k; if (k === l.k) continue;
        l.k = k; any = true; setRange(col, l.v0, l.v1, k, l.col); setRange(colB, l.v0, l.v1, k, l.col);
      }
      if (any) geo.attributes.color.needsUpdate = geo.attributes.colorB.needsUpdate = true;
    });
  }
  // ---- the posts stand always (a lamp post is a lamp post by day), the lamplighter only walks at dusk and dawn
  if (lampsOn) {
    const pm = new THREE.Mesh(posts.geometry(), mats.props); isl.group.add(pm); isl.geos.push(pm.geometry);
    const lb = new Builder(); K.lanternMan(lb, 0, 0, 0, 0, rng); lb.box(-0.38, 0, 0.05, 0.05, 1.9, 0.05, '#4a3424', TILE.bark);   // a long pole for the wicks
    const lm = new THREE.Mesh(lb.geometry(), mats.props); lm.visible = false; isl.group.add(lm); isl.geos.push(lm.geometry);
    const dx = -ct, dz = -st;   // inwards
    isl.anim.push((t, i) => {
      if (!i.tod) return;
      const h = i.tod.t * 24 - late(), lp = lamplighterAt(h), on = lp.out && (rt.dread || 0) < 0.3 && !i.isDark && !i.landed && lp.s > 0.002 && lp.s < 0.998;
      lm.visible = on; if (!on) return;
      const [x, y, z] = at(lp.s, 1.1), going = lp.lit ? 1 : -1;
      lm.position.set(x, y + Math.abs(Math.sin(t * 5.5)) * 0.04, z);
      lm.rotation.y = Math.atan2(dx * going, dz * going);
    });
  }
  // ---- the market throng: two stalls on the square and the people round them, mid-morning to late afternoon
  if (!d.noMarket) {
    const mb = new Builder(), home = d.id === '0,-1', a0 = rng() * 6.28;
    for (let i = 0; i < 2; i++) { const a = a0 + i * Math.PI, x = Math.cos(a) * 2.7, z = Math.sin(a) * 2.7; K.marketStall(mb, x, d.H - 0.1, z, Math.atan2(-x, -z) + Math.PI, rng); }
    const n = Math.max(4, Math.round(4 + lively * 6));
    for (let i = 0; i < n; i++) { const a = a0 + Math.PI / 2 + (i / n) * 6.28 + rng() * 0.4, r = 0.7 + rng() * 1.3, x = Math.cos(a) * r, z = Math.sin(a) * r; K.villager(mb, x, d.H - 0.1, z, Math.atan2(-x, -z) + (rng() - 0.5) * 1.6, rng, K.pickCol(rng, ['fisher', 'market', 'oldsalt', 'child', 'docker', 'market'])); }
    const mm = new THREE.Mesh(mb.geometry(), mats.props); mm.visible = false; isl.group.add(mm); isl.geos.push(mm.geometry);
    isl.anim.push((t, i) => {
      if (!i.tod) return;
      mm.visible = !i.isDark && !i.landed && marketOpen(i.tod.t * 24, home) && (rt.dread || 0) < 0.3 && (i.plenty ?? 0) > -2 && i.event !== 'fever' && i.event !== 'fire';
    });
  }
}
