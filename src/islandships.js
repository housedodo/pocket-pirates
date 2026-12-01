// The six island ships (owner, 2026-12-01: six named islands, each with its own ship; docs/proposals/world/SIX_ISLANDS.md section 5).
// Wooden period ships in natural paints (CANON 2026-11-25): oak, pine, teak, mahogany, tar and pitch, canvas and linen, iron and brass.
// Each is a THREE.Group built like a traffic ship (src/traffic.js build): the same units as the Gull (about 8 long, 2.8 abeam, the
// deck near y 0.9), the bow at -z, the sails on pivots at the masts. Nothing here edits ship.js, traffic.js or raiders.js.
//
// CALLER CONTRACT (what traffic.js expects of a ship's parts):
//   const g = buildIslandShip(id);          // g.scale is already the kind's traffic scale; g.rotation.order is 'YXZ'
//   g.userData.sails                        // [{ pivot, sail, s: 1, jib|null, square?, maxSwing? }]: the same shape as traffic's `sails`.
//                                           // traffic sets pivot.rotation.y, pivot.scale and sail.scale.x each frame; for entries with
//                                           // `square: true` (yards) clamp pivot.rotation.y to +-maxSwing after traffic.update
//                                           // (or call tuneRig(g)); the fore-and-aft sails take the full swing.
//   g.userData.flag                         // a Group like traffic's flag (traffic sets position and rotation.y); hidden on the ships with none
//   g.userData.lamps                        // null (no night halos; the Lantern-Bound shows one shuttered slit of light)
//   g.userData.kind                         // the nearest KINDS key, for speed and HP (ISLAND_SHIPS[id].kind)
// To hand one to traffic as a ship: Object.assign(trafficShip, { root: g, sails: g.userData.sails, flag: g.userData.flag, lamps: null }).
import * as THREE from 'three';
import { Builder } from './builder.js';
import { TILE } from './textures.js';
import { psxMaterial, getAtlas } from './psx.js';
import { KINDS } from './traffic.js';
import { lerp, clamp, mulberry32 } from './util.js';

export const ISLAND_SHIPS = {
  tidewarden:  { name: 'The Tide-Warden',         island: 'Saltwrack Point',       rig: 'coastal sloop',            kind: 'fisher',   palette: { hull: '#a86a2c', wale: '#6a3c18', deck: '#d8b684', sail: '#efe6c8', jib: '#cdb88a' } },
  lanternbound: { name: 'The Lantern-Bound',      island: 'Gloomhaven Isle',       rig: 'brigantine',               kind: 'schooner', palette: { hull: '#4a3220', wale: '#2a1c12', iron: '#2a2a30', sail: '#8a7c68', cover: '#4a4034' } },
  bathyal:     { name: 'The Bathyal Drift',       island: 'The Shimmering Depths', rig: 'salvage schooner',         kind: 'merchant', palette: { hull: '#1c1612', wale: '#2a2018', deck: '#2e251c', sail: '#6a6454', iron: '#2a2a30' } },
  sunketch:    { name: 'The Sun-Bleached Ketch',  island: 'Caravan Reef',          rig: 'shallow-draft ketch',      kind: 'schooner', palette: { hull: '#b08a52', plank2: '#9a958a', deck: '#c6a56c', sail: '#ece0c0', crate: '#8a6a3a' } },
  gallows:     { name: 'The Gallows Hull',        island: 'The Corpse Light',      rig: 'derelict barque',          kind: 'galleon',  palette: { hull: '#5e5a52', plank2: '#3e3a36', wale: '#2a2622', sail: '#8d8b84', rust: '#6a3a22' } },
  silentbarque: { name: 'The Silent Barque',      island: "Dagon's Rest",          rig: 'deepwater barque',         kind: 'galleon',  palette: { hull: '#4a2418', plank2: '#5a2e1e', brass: '#6e6034', deck: '#6a4a2c', sail: '#a89a78', cask: '#2a2018' } },
};
const SCALE = { tidewarden: 0.95, lanternbound: 1.05, bathyal: 1.05, sunketch: 0.95, gallows: 1.2, silentbarque: 1.25 };

// ---- colour helpers. The atlas tile multiplies the vertex colour, so each colour is divided by the tile's average to land on the target.
const AVG = { [TILE.planks]: [0.66, 0.47, 0.28], [TILE.rope]: [0.75, 0.63, 0.39], [TILE.bark]: [0.47, 0.34, 0.22], [TILE.sail]: [0.95, 0.91, 0.82] };
const rgb = (h) => [parseInt(h.slice(1, 3), 16) / 255, parseInt(h.slice(3, 5), 16) / 255, parseInt(h.slice(5, 7), 16) / 255];
const hex = (c) => '#' + c.map((v) => Math.round(clamp(v, 0, 1) * 255).toString(16).padStart(2, '0')).join('');
const fit = (h, tile) => { const a = AVG[tile]; if (!a) return h; const c = rgb(h); return hex(c.map((v, i) => v / a[i])); };
const shade = (h, k) => hex(rgb(h).map((v) => v * k));
const mixc = (a, b, t) => { const A = rgb(a), B = rgb(b); return hex(A.map((v, i) => lerp(v, B[i], t))); };
const IRON = '#2a2a30', RUST = '#7a4a2c', BRASS = '#8a7a3a', ROPE = '#b8a070';
const ss = (x) => { x = clamp(x, 0, 1); return x * x * (3 - 2 * x); };

// ---- a square prism between two points (yards, booms, stays, bowsprits, davits, hanging lines)
function beam(b, A, B, t, col, tile = TILE.bark) {
  const d = new THREE.Vector3(B[0] - A[0], B[1] - A[1], B[2] - A[2]);
  const ref = Math.abs(d.y) / (d.length() || 1) > 0.9 ? new THREE.Vector3(1, 0, 0) : new THREE.Vector3(0, 1, 0);
  const p = new THREE.Vector3().crossVectors(d, ref).normalize().multiplyScalar(t / 2), q = new THREE.Vector3().crossVectors(d, p).normalize().multiplyScalar(t / 2);
  const c = (P, sp, sq) => [P[0] + p.x * sp + q.x * sq, P[1] + p.y * sp + q.y * sq, P[2] + p.z * sp + q.z * sq];
  const a = [c(A, 1, 1), c(A, -1, 1), c(A, -1, -1), c(A, 1, -1)], e = [c(B, 1, 1), c(B, -1, 1), c(B, -1, -1), c(B, 1, -1)];
  for (let i = 0; i < 4; i++) b.quad(a[i], a[(i + 1) % 4], e[(i + 1) % 4], e[i], col, tile);
}

const weather = (h, i, j, sd, k) => { const n = Math.abs(Math.sin(i * 12.9898 + j * 78.233 + sd * 37.719 + 4.1) * 43758.5453) % 1; return shade(h, 1 - k + n * k * 2); };   // planks never weather alike
// ---- the lofted hull. Stations run from the stern (+z) to the bow (-z); each side has a wale band, planking (in strakes), a tarred bottom,
// a rim, an inner wall and the deck (the shape of the Gull's hull in src/ship.js, with a sheer that rises to the bow).
function hull(b, S) {
  const N = S.n || 8, st = [], tile = S.tile ?? TILE.planks, dt = S.deckTile ?? TILE.planks, C = S.col, strakes = S.strakes || 2;
  for (let i = 0; i <= N; i++) {
    const t = i / N, z = S.L / 2 - t * S.L;
    const f = t < 0.28 ? lerp(S.sternW, 1, ss(t / 0.28)) : 1 - 0.96 * Math.pow((t - 0.28) / 0.72, S.bowPow);
    const w = S.B * f, deck = S.D + S.sheer * Math.pow(t, 2.2) * 1.3 + S.tuck * Math.pow(1 - t, 2.5);
    const kr = Math.max(ss((t - 0.42) / 0.58) * 1.04, ss((0.25 - t) / 0.25) * 0.6), keel = -S.K * (1 - kr);
    const wl = deck - S.wh, mid = keel + (deck - keel) * 0.42, prof = [[w, deck, z], [w * 1.02, wl, z]];
    for (let k = 1; k < strakes; k++) prof.push([lerp(w * 1.02, w * 0.93, k / strakes), lerp(wl, mid, k / strakes), z]);
    prof.push([w * 0.93, mid, z], [w * 0.32, keel, z]);
    st.push({ z, w, deck, floor: deck - 0.38, prof, ir: [w * 0.86, deck, z], fr: [w * 0.84, deck - 0.38, z] });
  }
  const cols = [C.wale]; for (let k = 0; k < strakes; k++) cols.push(k % 2 ? C.plank2 : C.plank); cols.push(C.tar);
  const mir = (p) => [-p[0], p[1], p[2]];
  for (let i = 0; i < N; i++) {
    const a = st[i], c = st[i + 1];
    for (let j = 0; j < a.prof.length - 1; j++) for (const [sd, m] of [[1, (p) => p], [-1, mir]]) b.quad(m(a.prof[j]), m(a.prof[j + 1]), m(c.prof[j + 1]), m(c.prof[j]), fit(weather(cols[j], i, j, sd, S.weather ?? 0.12), tile), tile);
    const last = a.prof.length - 1;
    b.quad(a.prof[last], c.prof[last], mir(c.prof[last]), mir(a.prof[last]), fit(C.tar, tile), tile);
    for (const [sd, m] of [[1, (p) => p], [-1, mir]]) {
      if (S.gap && S.gap[2] === sd && i >= S.gap[0] && i < S.gap[1]) continue;   // a bulwark stove in
      b.quad(m(a.prof[0]), m(c.prof[0]), m(c.ir), m(a.ir), fit(C.rim, tile), tile);
      b.quad(m(a.ir), m(c.ir), m(c.fr), m(a.fr), fit(C.inner, tile), tile);
    }
    const n = S.deckStrips || 1;
    for (let s = 0; s < n; s++) {
      const u0 = s / n, u1 = (s + 1) / n, X = (p, u) => [lerp(-p.fr[0], p.fr[0], u), p.floor, p.z];
      b.quad(X(a, u0), X(a, u1), X(c, u1), X(c, u0), fit(s % 2 ? C.deck2 || C.deck : C.deck, dt), dt);
    }
  }
  const a = st[0];
  for (let j = 0; j < a.prof.length - 1; j++) b.quad(a.prof[j], mir(a.prof[j]), mir(a.prof[j + 1]), a.prof[j + 1], fit(cols[j], tile), tile);   // the transom
  const fl = (z) => { const f = clamp((S.L / 2 - z) / S.L, 0, 1) * N, i = Math.min(N - 1, Math.floor(f)); return lerp(st[i].floor, st[i + 1].floor, f - i); };
  const hw = (z) => { const f = clamp((S.L / 2 - z) / S.L, 0, 1) * N, i = Math.min(N - 1, Math.floor(f)); return lerp(st[i].w, st[i + 1].w, f - i); };
  const dk = (z) => { const f = clamp((S.L / 2 - z) / S.L, 0, 1) * N, i = Math.min(N - 1, Math.floor(f)); return lerp(st[i].deck, st[i + 1].deck, f - i); };
  return { st, floor: fl, half: hw, deck: dk };
}

// ---- sails. Pivot-local: the origin is the foot of the mast, y up, the sail faces the bow (-z) or extends aft (+z).
// a square sail (course, topsail): a panel hung from a yard, bellied forward; optionally tattered (holes, ragged hem)
function squareSail(b, o, rng) {
  const { y0, y1, wT, wB, belly = 0.5, col, hole = 0, rag = 0, tilt = 0, yardCol = '#4a3220', yardT = 0.16, skip = false } = o, GU = o.gu || 3, GV = o.gv || 2;
  b.push(0, y1, 0, 0, 1, 1, 1, 0, tilt);
  const pt = (u, v, jit) => { const w = lerp(wB, wT, v); return [(u - 0.5) * 2 * w, (y0 - y1) * (1 - v) - (v === 0 ? jit : 0), -belly * Math.sin(Math.PI * u) * Math.sin(Math.PI * (0.1 + 0.8 * v))]; };
  if (!skip) for (let i = 0; i < GU; i++) for (let j = 0; j < GV; j++) {
    const k = 0.92 + rng() * 0.12, c = fit(shade(col, k), TILE.sail), j0 = rag * rng(), j1 = rag * rng();
    const a = pt(i / GU, j / GV, j0), bb = pt((i + 1) / GU, j / GV, j1), cc = pt((i + 1) / GU, (j + 1) / GV, 0), d = pt(i / GU, (j + 1) / GV, 0);
    if (!(hole && j < GV - 1 && rng() < hole)) b.tri(a, bb, cc, c, TILE.sail, [[0, 0], [1, 0], [1, 1]]);
    if (!(hole && rng() < hole * 0.8)) b.tri(a, cc, d, c, TILE.sail, [[0, 0], [1, 1], [0, 1]]);
  }
  beam(b, [-wT - 0.3, 0, 0], [wT + 0.3, 0, 0], yardT, fit(yardCol, TILE.bark));
  b.pop();
}
// a fore-and-aft sail (gaff, lug, spanker) with its boom and gaff: the Gull's mainsail shape. z0 is where the foot starts aft of the mast.
function foreAft(b, o, rng) {
  const { y0, h, foot, head, belly = 0.7, z0 = 0.1, col, boomCol = '#4a3220', hole = 0, rag = 0, GU = 4, GV = 4, gaff = 0.35, lugFwd = 0 } = o;
  const pt = (u, v) => { const len = lerp(foot, head, v), zs = z0 - lugFwd * (1 - v * 0.4); return [belly * Math.sin(Math.PI * u) * Math.sin(Math.PI * (0.12 + 0.76 * v)), y0 + v * h + (v === 0 ? 0 : gaff * u * v), zs + u * len]; };
  for (let i = 0; i < GU; i++) for (let j = 0; j < GV; j++) {
    const k = 0.92 + rng() * 0.12, c = fit(shade(col, k), TILE.sail), a = pt(i / GU, j / GV), bb = pt((i + 1) / GU, j / GV), cc = pt((i + 1) / GU, (j + 1) / GV), d = pt(i / GU, (j + 1) / GV);
    if (rag && j === 0) { a[1] -= rag * rng(); bb[1] -= rag * rng(); }
    if (!(hole && rng() < hole)) b.tri(a, bb, cc, c, TILE.sail, [[0, 0], [1, 0], [1, 1]]);
    if (!(hole && rng() < hole * 0.8)) b.tri(a, cc, d, c, TILE.sail, [[0, 0], [1, 1], [0, 1]]);
  }
  beam(b, [0, y0 - 0.06, z0 - lugFwd], [0, y0 - 0.06, z0 + foot + 0.3], 0.14, fit(boomCol, TILE.bark));   // the boom
  beam(b, [0, y0 + h, z0 - lugFwd * 0.6], [0, y0 + h + gaff, z0 + head + 0.2], 0.12, fit(boomCol, TILE.bark));   // the gaff
}
// a jib: three flat triangles with a belly, in ship (root) coordinates
function jib(col, tip, tack, clew) {
  const b = new Builder(); b.doubleSided = true; b.ambient = 0.8;
  const c = fit(col, TILE.sail), mid = [(tip[0] + tack[0] + clew[0]) / 3 + 0.45, (tip[1] + tack[1] + clew[1]) / 3, (tip[2] + tack[2] + clew[2]) / 3];
  b.tri(tip, tack, mid, c, TILE.sail, [[0.5, 1], [0, 0], [0.5, 0.5]]);
  b.tri(tack, clew, mid, shade(c, 0.95), TILE.sail, [[0, 0], [1, 0], [0.5, 0.5]]);
  b.tri(clew, tip, mid, c, TILE.sail, [[1, 0], [0.5, 1], [0.5, 0.5]]);
  return b;
}

// ---- deck gear
function mast(b, x, z, y0, h, r, col = '#3a2818') {
  b.cyl(x, y0, z, r, r * 0.62, h, 6, fit(col, TILE.bark), TILE.bark, false);
  b.cyl(x, y0 + h * 0.78, z, r * 2.4, r * 2.1, 0.26, 6, fit(shade(col, 1.1), TILE.planks), TILE.planks);   // the top
}
function barrel(b, x, y, z, r, h, col, band = IRON) {
  b.cyl(x, y, z, r, r, h, 6, fit(col, TILE.planks), TILE.planks);
  b.cyl(x, y + h * 0.22, z, r * 1.07, r * 1.07, h * 0.12, 6, band, TILE.stone, false); b.cyl(x, y + h * 0.68, z, r * 1.07, r * 1.07, h * 0.12, 6, band, TILE.stone, false);
}
function coil(b, x, y, z, r, col = ROPE) { b.cyl(x, y, z, r, r * 0.9, 0.16, 7, fit(col, TILE.rope), TILE.rope, true); b.cyl(x, y + 0.14, z, r * 0.6, r * 0.5, 0.1, 6, fit(shade(col, 0.8), TILE.rope), TILE.rope, true); }
function crate(b, x, y, z, w, h, d, col, ry = 0) { b.push(x, y, z, ry); b.box(0, 0, 0, w, h, d, fit(col, TILE.planks), TILE.planks, TILE.planks, fit(shade(col, 1.12), TILE.planks)); b.pop(); }
function stay(b, A, B, col = '#3a2c1c', t = 0.1) { beam(b, A, B, t, fit(col, TILE.rope), TILE.rope); }
function anchor(b, x, y, z, ry, col = IRON) { b.push(x, y, z, ry); b.box(0, 0, 0, 0.12, 0.9, 0.12, col, TILE.stone); b.box(0, 0.72, 0, 0.6, 0.1, 0.1, col, TILE.stone); b.box(0, 0, 0, 0.6, 0.1, 0.1, col, TILE.stone); b.pop(); }
// the pennant: a short pole and a cloth along +z (traffic turns it with the wind)
function pennant(col, len = 1.5, torn = false) {
  const b = new Builder(); b.doubleSided = true; b.grime = 0.05;
  b.box(0, -0.1, 0, 0.1, 0.55, 0.1, fit('#4a3220', TILE.bark), TILE.bark);
  const c = fit(col, TILE.sail);
  if (torn) { b.tri([0, 0.38, 0], [0, -0.05, 0], [0, 0.12, len * 0.55], c, TILE.sail, [[0, 1], [0, 0], [1, 0.5]]); b.tri([0, 0.3, 0.7], [0, 0.04, len * 0.45], [0, 0.34, len], c, TILE.sail, [[0, 1], [0, 0], [1, 0.5]]); }
  else b.tri([0, 0.35, 0], [0, -0.05, 0], [0, 0.15, len], c, TILE.sail, [[0, 1], [0, 0], [1, 0.5]]);
  return b;
}

// ---- the ships. Each returns { hull: Builder (static), masts: [{ x, z, y, build(b, rng), maxSwing? }], jibs: [Builder], flag: { y, z, col, len, torn } | null }
const SHIPS = {
  // a warm oiled oak sloop with a pale pine deck: one gaff mainsail, a tan jib, spare planks, coils and ration barrels
  tidewarden() {
    const P = ISLAND_SHIPS.tidewarden.palette, b = new Builder(); b.doubleSided = true;
    const H = hull(b, { L: 8.2, B: 1.35, D: 0.85, K: 0.42, sheer: 0.7, tuck: 0.15, bowPow: 1.9, sternW: 0.7, wh: 0.3, tile: TILE.planks, deckTile: TILE.rope, strakes: 2, deckStrips: 3,
      col: { tar: '#3a2412', plank: P.hull, plank2: '#b4772f', wale: P.wale, rim: '#c0904a', inner: '#8a5a2a', deck: P.deck, deck2: '#cca876' } });
    const mz = -0.7, f = H.floor(mz);
    mast(b, 0, mz, f - 0.1, 6.0, 0.17, '#6a4a2a');
    beam(b, [0, f + 1.0, -3.4], [0, f + 2.0, -5.1], 0.2, fit('#6a4a2a', TILE.bark));   // the bowsprit
    stay(b, [0, f + 6.0, mz], [0, f + 2.0, -5.0]); stay(b, [0, f + 6.0, mz], [0, H.deck(3.9) + 0.4, 3.9]);
    for (const sd of [-1, 1]) for (const dz of [-0.2, 0.3]) stay(b, [sd * 0.06, f + 4.6, mz], [sd * H.half(mz + dz) * 0.95, H.deck(mz + dz), mz + dz], '#4a3a24', 0.08);
    b.box(0, f, 2.3, 1.3, 0.75, 1.3, fit('#caa56a', TILE.rope), TILE.rope, TILE.rope, fit('#8a5a2a', TILE.rope));   // a little deckhouse aft
    b.box(0, f + 0.75, 2.3, 1.5, 0.12, 1.5, fit('#7a4a22', TILE.planks), TILE.planks);
    b.box(0, f + 0.1, 3.7, 0.14, 0.14, 0.9, fit('#6a4a2a', TILE.bark), TILE.bark);   // the tiller
    for (let k = 0; k < 4; k++) b.box(0.42 + (k % 2) * 0.04, f + k * 0.12, -1.7 + 0.0, 0.6, 0.12, 2.4, fit(k % 2 ? '#d4b684' : '#c8a674', TILE.rope), TILE.rope);   // spare planks, stacked
    coil(b, -0.5, f, -2.2, 0.38); coil(b, -0.45, f, 0.9, 0.3, '#a89060');
    barrel(b, 0.55, f, 0.8, 0.3, 0.62, '#8a5a2a'); barrel(b, -0.5, f, -0.9, 0.3, 0.62, '#7a4a22'); barrel(b, 0.2, f, -3.0, 0.28, 0.55, '#8a5a2a');
    anchor(b, 0.7, f + 0.3, -2.8, 0.5);
    return { hull: b, floor: f, masts: [{ x: 0, z: mz, y: f, build: (s, r) => foreAft(s, { y0: 1.45, h: 4.4, foot: 3.4, head: 1.7, belly: 0.7, z0: 0.15, col: P.sail, boomCol: '#6a4a2a', gaff: 0.3 }, r) }],
      jibs: [jib(P.jib, [0, f + 5.9, mz - 0.05], [0, f + 1.9, -4.9], [0, f + 1.6, mz - 0.9])], flag: { y: f + 6.05, z: mz, col: '#8a4a30', len: 1.4 } };
  },

  // a dark-stained brigantine, iron-strapped along the gunwales: a square foremast and a gaff main, grey-brown canvas, a shuttered lantern, covered cargo
  lanternbound() {
    const P = ISLAND_SHIPS.lanternbound.palette, b = new Builder(); b.doubleSided = true;
    const H = hull(b, { L: 9.6, B: 1.5, D: 0.95, K: 0.5, sheer: 0.8, tuck: 0.3, bowPow: 2.0, sternW: 0.75, wh: 0.3, tile: TILE.planks, deckTile: TILE.planks, strakes: 2, deckStrips: 1,
      col: { tar: '#14100c', plank: P.hull, plank2: '#3a2616', wale: P.wale, rim: '#3a2a1c', inner: '#2c1e14', deck: '#4a3624' } });
    for (let i = 1; i < 8; i++) for (const sd of [-1, 1]) { const s = H.st[i]; b.box(sd * s.w * 1.04, s.deck - 0.62, s.z, 0.1, 0.7, 0.24, IRON, TILE.stone); }   // the iron straps over the gunwales
    for (const sd of [-1, 1]) for (let i = 0; i < 8; i++) { const a = H.st[i], c = H.st[i + 1]; beam(b, [sd * a.w * 1.03, a.deck + 0.02, a.z], [sd * c.w * 1.03, c.deck + 0.02, c.z], 0.1, IRON, TILE.stone); }   // and the iron along the rail
    const fz = -2.4, mz = 1.0, ff = H.floor(fz), fm = H.floor(mz);
    mast(b, 0, fz, ff - 0.1, 6.9, 0.17, '#2a1c10'); mast(b, 0, mz, fm - 0.1, 6.6, 0.17, '#2a1c10');
    beam(b, [0, ff + 1.2, -3.9], [0, ff + 2.3, -5.6], 0.2, fit('#2a1c10', TILE.bark));
    stay(b, [0, ff + 6.9, fz], [0, ff + 2.2, -5.5], '#2a2018'); stay(b, [0, ff + 6.9, fz], [0, fm + 6.4, mz], '#2a2018'); stay(b, [0, fm + 6.5, mz], [0, H.deck(4.2) + 0.5, 4.2], '#2a2018');
    for (const sd of [-1, 1]) for (const [zz, y] of [[fz, ff + 5.0], [mz, fm + 4.8]]) stay(b, [sd * 0.08, y, zz], [sd * H.half(zz) * 0.95, H.deck(zz), zz], '#2a2018', 0.09);
    b.blob(0.0, fm - 0.1, -0.7, 0.95, 0.5, 1.3, fit(P.cover, TILE.planks), TILE.white, 0.12, 4);   // covered cargo under a tarpaulin
    for (const z of [-1.4, -0.7, 0.0]) b.box(0, fm + 0.25, z, 2.0, 0.1, 0.1, fit('#2a2018', TILE.rope), TILE.rope);   // the lashings
    b.box(0, fm - 0.05, -0.7, 1.8, 0.3, 2.4, fit('#3a2a1c', TILE.planks), TILE.planks);
    // a shuttered lantern on an iron post at the stern: shuttered, one slit of light
    const sz = 4.35, sy = H.deck(sz);
    b.box(0, sy - 0.1, sz, 0.1, 0.9, 0.1, IRON, TILE.stone); b.box(0, sy + 0.8, sz - 0.22, 0.08, 0.08, 0.5, IRON, TILE.stone);
    b.box(0, sy + 0.45, sz - 0.45, 0.4, 0.5, 0.4, '#3a3a40', TILE.stone); b.box(0, sy + 0.95, sz - 0.45, 0.5, 0.12, 0.5, IRON, TILE.stone);
    b.box(0, sy + 0.55, sz - 0.67, 0.12, 0.3, 0.04, '#d8a050', TILE.glow);   // the slit
    b.box(1.0, fm, 3.0, 0.6, 0.5, 0.6, fit('#3a2a1c', TILE.planks), TILE.planks); barrel(b, -0.9, fm, 2.3, 0.3, 0.6, '#3a2a1c'); barrel(b, -0.9, fm, 3.1, 0.3, 0.6, '#3a2a1c');
    anchor(b, -1.0, ff + 0.4, -3.4, -0.4);
    const sw = 0.7;
    return { hull: b, floor: ff, masts: [
      { x: 0, z: fz, y: ff, maxSwing: sw, build: (s, r) => { squareSail(s, { y0: 1.7, y1: 4.5, wT: 1.55, wB: 1.85, belly: 0.55, col: P.sail }, r); squareSail(s, { y0: 4.6, y1: 6.6, wT: 1.1, wB: 1.35, belly: 0.45, col: shade(P.sail, 1.04) }, r); } },
      { x: 0, z: mz, y: fm, build: (s, r) => foreAft(s, { y0: 1.5, h: 4.6, foot: 3.8, head: 1.8, belly: 0.7, z0: 0.15, col: P.sail, boomCol: '#2a1c10', gaff: 0.3 }, r) },
    ], jibs: [jib('#7a6e5c', [0, ff + 6.7, fz - 0.05], [0, ff + 2.2, -5.4], [0, ff + 1.9, fz - 0.8])], flag: { y: fm + 6.7, z: mz, col: '#3a2a22', len: 1.3 } };
  },

  // a heavy pitch-sealed salvage schooner: wide and blunt, two gaff masts in salt-darkened canvas, a winch, a capstan, a davit, weighted lines
  bathyal() {
    const P = ISLAND_SHIPS.bathyal.palette, b = new Builder(); b.doubleSided = true;
    const H = hull(b, { L: 9.0, B: 1.75, D: 0.95, K: 0.55, sheer: 0.5, tuck: 0.1, bowPow: 2.4, sternW: 0.85, wh: 0.3, tile: TILE.planks, deckTile: TILE.planks, strakes: 2, deckStrips: 1,
      col: { tar: '#0c0a09', plank: P.hull, plank2: '#26201a', wale: P.wale, rim: '#2c231b', inner: '#1a1410', deck: P.deck } });
    const fz = -2.0, mz = 1.7, ff = H.floor(fz), fm = H.floor(mz);
    mast(b, 0, fz, ff - 0.1, 6.2, 0.2, '#1c1410'); mast(b, 0, mz, fm - 0.1, 6.6, 0.2, '#1c1410');
    beam(b, [0, ff + 1.1, -3.7], [0, ff + 1.8, -5.0], 0.22, fit('#1c1410', TILE.bark));
    stay(b, [0, ff + 6.2, fz], [0, ff + 1.8, -4.9], '#1c1814'); stay(b, [0, ff + 6.2, fz], [0, fm + 6.6, mz], '#1c1814');
    for (const sd of [-1, 1]) for (const [zz, y] of [[fz, ff + 4.6], [mz, fm + 4.8]]) stay(b, [sd * 0.08, y, zz], [sd * H.half(zz) * 0.95, H.deck(zz), zz], '#1c1814', 0.09);
    // a winch between the masts: two iron cheeks, a drum, a crank, a coil of wire on the drum
    const wz = -0.1, wf = H.floor(wz);
    for (const sd of [-1, 1]) b.box(sd * 0.55, wf, wz, 0.14, 0.85, 0.5, IRON, TILE.stone);
    b.push(0, wf + 0.55, wz, 0, 1, 1, 1, 0, Math.PI / 2); b.cyl(0, -0.55, 0, 0.26, 0.26, 1.1, 6, '#2a2218', TILE.stone, true); b.cyl(0, -0.35, 0, 0.34, 0.34, 0.7, 6, fit('#3a3228', TILE.rope), TILE.rope, true); b.pop();
    b.box(0.68, wf + 0.4, wz, 0.1, 0.1, 0.5, IRON, TILE.stone); b.box(0.68, wf + 0.35, wz + 0.25, 0.1, 0.4, 0.1, IRON, TILE.stone);
    // a capstan aft of the main mast
    const cz = 3.4, cf = H.floor(cz);
    b.cyl(0, cf, cz, 0.42, 0.34, 0.6, 6, fit('#2a2018', TILE.planks), TILE.planks); b.cyl(0, cf + 0.6, cz, 0.5, 0.5, 0.14, 6, IRON, TILE.stone);
    for (let k = 0; k < 4; k++) { const a = k * Math.PI / 2 + 0.4; beam(b, [0, cf + 0.62, cz], [Math.cos(a) * 1.0, cf + 0.62, cz + Math.sin(a) * 1.0], 0.12, fit('#3a2a1c', TILE.bark)); }
    // a davit on the starboard side with a block and a falls
    const dz = -0.9, dw = H.half(dz);
    beam(b, [dw * 0.8, wf, dz], [dw * 0.8, wf + 2.7, dz], 0.18, IRON, TILE.stone); beam(b, [dw * 0.8, wf + 2.7, dz], [dw + 1.5, wf + 2.4, dz], 0.16, IRON, TILE.stone);
    b.box(dw + 1.5, wf + 1.5, dz, 0.22, 0.4, 0.22, IRON, TILE.stone); beam(b, [dw + 1.5, wf + 2.4, dz], [dw + 1.5, wf + 1.8, dz], 0.08, fit('#2a2018', TILE.rope), TILE.rope);
    // weighted lines over the port side, hanging to the water, each with an iron weight
    for (const z of [-2.3, 0.6, 2.8]) { const w = H.half(z), y = H.deck(z); beam(b, [-w * 1.04, y, z], [-w * 1.12, -0.5, z], 0.11, fit('#2a2218', TILE.rope), TILE.rope); b.box(-w * 1.12, -0.85, z, 0.3, 0.36, 0.3, IRON, TILE.stone); }
    barrel(b, 0.9, fm, 0.7, 0.34, 0.7, '#1c1610'); barrel(b, 1.0, fm, 3.7, 0.3, 0.6, '#1c1610');
    b.box(-0.7, fm, 4.0, 1.0, 0.9, 1.0, fit('#241c14', TILE.planks), TILE.planks, TILE.planks, '#1a1410');   // a deck locker
    anchor(b, -1.1, ff + 0.4, -3.2, -0.3);
    return { hull: b, floor: ff, masts: [
      { x: 0, z: fz, y: ff, build: (s, r) => foreAft(s, { y0: 1.5, h: 4.3, foot: 3.2, head: 1.7, belly: 0.7, z0: 0.15, col: P.sail, boomCol: '#1c1410', gaff: 0.3 }, r) },
      { x: 0, z: mz, y: fm, build: (s, r) => foreAft(s, { y0: 1.5, h: 4.6, foot: 3.5, head: 1.8, belly: 0.75, z0: 0.15, col: shade(P.sail, 0.92), boomCol: '#1c1410', gaff: 0.3 }, r) },
    ], jibs: [jib('#5a5446', [0, ff + 6.0, fz - 0.05], [0, ff + 1.8, -4.8], [0, ff + 1.7, fz - 0.7])], flag: { y: fm + 6.75, z: mz, col: '#2a2018', len: 1.2 } };
  },

  // a shallow-draft sun-bleached ketch: pale teak and driftwood-grey planking, two lug masts, light faded canvas, cargo crates and bales
  sunketch() {
    const P = ISLAND_SHIPS.sunketch.palette, b = new Builder(); b.doubleSided = true;
    const H = hull(b, { L: 8.6, B: 1.55, D: 0.8, K: 0.28, sheer: 0.55, tuck: 0.1, bowPow: 1.7, sternW: 0.8, wh: 0.24, tile: TILE.white, deckTile: TILE.rope, strakes: 4, deckStrips: 4, weather: 0.16,
      col: { tar: '#6a5844', plank: P.hull, plank2: P.plank2, wale: '#7a5a34', rim: '#cdb88a', inner: '#a88f62', deck: P.deck, deck2: '#b99a62' } });
    const mz = -0.9, az = 3.0, f = H.floor(mz), fa = H.floor(az);
    mast(b, 0, mz, f - 0.1, 5.6, 0.16, '#9a7a4a'); mast(b, 0, az, fa - 0.1, 4.0, 0.12, '#9a7a4a');
    beam(b, [0, f + 0.9, -3.4], [0, f + 1.6, -5.0], 0.18, fit('#9a7a4a', TILE.bark));
    stay(b, [0, f + 5.6, mz], [0, f + 1.6, -4.9], '#8a7a54'); stay(b, [0, f + 5.6, mz], [0, fa + 4.0, az], '#8a7a54');
    for (const sd of [-1, 1]) stay(b, [sd * 0.07, f + 4.2, mz], [sd * H.half(mz) * 0.95, H.deck(mz), mz], '#8a7a54', 0.08);
    // cargo: two stacks of crates and a row of bales amidships and forward
    crate(b, 0.55, f, -2.2, 0.9, 0.7, 0.9, '#8a6a3a', 0.1); crate(b, 0.5, f + 0.7, -2.2, 0.7, 0.6, 0.7, '#a07a46', -0.2); crate(b, -0.55, f, -2.4, 0.8, 0.8, 0.8, '#7a5a30', 0.05);
    crate(b, -0.5, f, 0.6, 0.9, 0.65, 0.9, '#9a7a46', -0.1); crate(b, 0.5, f, 1.0, 0.8, 0.75, 0.8, '#8a6a3a', 0.2); crate(b, 0.0, f + 0.65, 0.8, 0.7, 0.55, 0.7, '#a88a56', 0.3);
    for (const [x, z] of [[-0.55, -1.0], [0.55, -0.3], [-0.5, 1.8], [0.35, 1.9]]) { b.blob(x, f + 0.28, z, 0.38, 0.3, 0.52, fit('#d8c8a0', TILE.rope), TILE.white, 0.2, Math.round(z * 10)); b.box(x - 0.4, f + 0.3, z, 0.8, 0.08, 0.1, fit('#9a8458', TILE.rope), TILE.rope); }
    b.box(0, f, 4.0, 0.9, 0.5, 0.8, fit('#b99a62', TILE.rope), TILE.rope);
    b.box(0, f + 0.1, 4.6, 0.14, 0.14, 0.9, fit('#9a7a4a', TILE.bark), TILE.bark);
    coil(b, 0.4, f, -3.3, 0.3, '#b09868');
    return { hull: b, floor: f, masts: [
      { x: 0, z: mz, y: f, build: (s, r) => foreAft(s, { y0: 1.3, h: 3.9, foot: 3.0, head: 2.4, belly: 0.65, z0: 0.1, lugFwd: 0.9, col: P.sail, boomCol: '#9a7a4a', gaff: 0.55 }, r) },
      { x: 0, z: az, y: fa, build: (s, r) => foreAft(s, { y0: 1.3, h: 2.5, foot: 1.9, head: 1.5, belly: 0.5, z0: 0.1, lugFwd: 0.4, col: shade(P.sail, 0.96), boomCol: '#9a7a4a', gaff: 0.4 }, r) },
    ], jibs: [], flag: { y: f + 5.75, z: mz, col: '#9a5a3a', len: 1.3 } };
  },

  // a half-derelict barque: rot-grey and pitch-black timber, tattered ash-grey sails, a snapped mizzen, rusted iron, slack lines, an empty davit
  gallows() {
    const P = ISLAND_SHIPS.gallows.palette, b = new Builder(); b.doubleSided = true;
    const H = hull(b, { L: 11.2, B: 1.65, D: 1.0, K: 0.55, sheer: 0.9, tuck: 0.5, bowPow: 2.0, sternW: 0.8, wh: 0.3, tile: TILE.white, deckTile: TILE.planks, strakes: 4, deckStrips: 1, gap: [3, 5, 1], weather: 0.26,
      col: { tar: '#0e0c0b', plank: P.hull, plank2: P.plank2, wale: P.wale, rim: '#4a4640', inner: '#35312c', deck: '#4a463e' } });
    const zs = [-3.3, 0.0, 3.5], fl = zs.map((z) => H.floor(z)), wood = '#3a342c';
    mast(b, 0, zs[0], fl[0] - 0.1, 7.0, 0.19, wood); mast(b, 0, zs[1], fl[1] - 0.1, 7.6, 0.19, wood);
    b.cyl(0, fl[2] - 0.1, zs[2], 0.17, 0.11, 3.5, 6, fit(wood, TILE.bark), TILE.bark, false);   // the mizzen: snapped
    b.tri([0.1, fl[2] + 3.4, zs[2]], [-0.14, fl[2] + 3.4, zs[2] + 0.1], [-0.05, fl[2] + 4.4, zs[2] - 0.2], fit(wood, TILE.bark), TILE.bark); b.tri([0.14, fl[2] + 3.4, zs[2] - 0.1], [-0.06, fl[2] + 3.4, zs[2] - 0.1], [0.1, fl[2] + 4.0, zs[2] + 0.1], fit('#8a8070', TILE.bark), TILE.bark);
    beam(b, [0, fl[0] + 1.2, -4.9], [0, fl[0] + 2.1, -6.3], 0.2, fit(wood, TILE.bark)); beam(b, [0, fl[0] + 2.1, -6.3], [0.3, fl[0] + 1.4, -6.9], 0.14, fit(wood, TILE.bark));   // a bowsprit with the end broken
    // slack lines: stays that sag, ratlines hanging loose, a rope hanging over the side
    stay(b, [0, fl[0] + 7.0, zs[0]], [0, fl[0] + 3.0, -5.9], '#2a241c', 0.12); stay(b, [0, fl[0] + 7.0, zs[0]], [0.2, fl[1] + 4.4, zs[1]], '#2a241c', 0.12); stay(b, [0, fl[1] + 7.6, zs[1]], [-0.3, fl[2] + 2.0, zs[2]], '#2a241c', 0.12);
    for (const sd of [-1, 1]) for (const [zz, y] of [[zs[0], fl[0] + 5.5], [zs[1], fl[1] + 6.0]]) stay(b, [sd * 0.08, y, zz], [sd * H.half(zz) * (0.95 + 0.05 * sd), H.deck(zz), zz], '#2a241c', 0.1);
    beam(b, [1.3, H.deck(1.4), 1.4], [1.45, H.deck(1.4) - 1.2, 1.4], 0.1, fit('#2a241c', TILE.rope), TILE.rope); beam(b, [1.45, H.deck(1.4) - 1.2, 1.4], [1.3, H.deck(1.4) - 1.9, 1.55], 0.1, fit('#2a241c', TILE.rope), TILE.rope);
    // the empty davit on the stern quarter: two iron arms, an empty block, slack falls
    for (const z of [2.2, 4.4]) { const w = H.half(z), y = H.floor(z); beam(b, [-w * 0.8, y, z], [-w * 0.8, y + 2.0, z], 0.16, RUST, TILE.stone); beam(b, [-w * 0.8, y + 2.0, z], [-w - 1.1, y + 1.7, z], 0.14, RUST, TILE.stone); beam(b, [-w - 1.1, y + 1.7, z], [-w - 1.15, y + 0.4, z + 0.1], 0.09, fit('#2a241c', TILE.rope), TILE.rope); }
    b.box(-H.half(2.2) - 1.3, H.floor(2.2) + 0.2, 2.3, 0.26, 0.26, 0.26, RUST, TILE.stone);
    anchor(b, -1.0, fl[0] + 0.5, -4.2, 0.4, RUST); b.box(0.5, fl[1], -1.4, 0.9, 0.6, 0.9, fit('#3a342c', TILE.planks), TILE.planks); barrel(b, -0.6, fl[1], 1.3, 0.3, 0.55, '#2a2622', RUST);
    b.box(0, fl[2] + 0.0, 5.0, 1.6, 0.8, 1.2, fit('#35312c', TILE.planks), TILE.planks, TILE.planks, '#2a2622');   // the stern cabin, roofless and dark
    const sw = 0.7;
    return { hull: b, floor: fl[0], masts: [
      { x: 0, z: zs[0], y: fl[0], maxSwing: sw, build: (s, r) => { squareSail(s, { y0: 1.9, y1: 4.8, wT: 2.0, wB: 2.3, belly: 0.5, col: P.sail, gu: 4, gv: 3, hole: 0.24, rag: 0.7 }, r); squareSail(s, { y0: 5.0, y1: 6.9, wT: 1.2, wB: 1.5, belly: 0.4, col: shade(P.sail, 0.9), gu: 3, gv: 2, hole: 0.3, rag: 0.5 }, r); } },
      { x: 0, z: zs[1], y: fl[1], maxSwing: sw, build: (s, r) => { squareSail(s, { y0: 2.1, y1: 5.2, wT: 2.1, wB: 2.4, belly: 0.5, col: shade(P.sail, 0.95), gu: 4, gv: 3, hole: 0.3, rag: 0.9, tilt: 0.1 }, r); squareSail(s, { y0: 5.5, y1: 5.6, wT: 1.3, wB: 1.3, skip: true, col: P.sail, tilt: -0.28 }, r); } },
      { x: 0, z: zs[2], y: fl[2], build: (s, r) => foreAft(s, { y0: 1.4, h: 1.9, foot: 2.4, head: 1.2, belly: 0.4, z0: 0.15, col: shade(P.sail, 0.88), boomCol: '#2a241c', hole: 0.3, rag: 0.6, GU: 3, GV: 2, gaff: 0.1 }, r) },
    ], jibs: [], flag: { y: fl[1] + 7.8, z: zs[1], col: '#1a1614', len: 1.6, torn: true } };
  },

  // a deepwater barque of aged mahogany and oak with tarnished brass: three masts, full heavy weathered canvas, a raised poop, sealed tarred casks
  silentbarque() {
    const P = ISLAND_SHIPS.silentbarque.palette, b = new Builder(); b.doubleSided = true;
    const H = hull(b, { L: 11.8, B: 1.8, D: 1.05, K: 0.6, sheer: 0.7, tuck: 0.55, bowPow: 2.1, sternW: 0.85, wh: 0.34, tile: TILE.planks, deckTile: TILE.planks, strakes: 3, deckStrips: 1,
      col: { tar: '#1a0f0b', plank: P.hull, plank2: P.plank2, wale: P.brass, rim: '#5a3a22', inner: '#3a2a1c', deck: P.deck } });
    const zs = [-3.5, -0.4, 2.9], fl = zs.map((z) => H.floor(z)), wood = '#3a2216', hts = [7.3, 7.9, 6.0];
    zs.forEach((z, i) => mast(b, 0, z, fl[i] - 0.1, hts[i], 0.2, wood));
    beam(b, [0, fl[0] + 1.3, -5.0], [0, fl[0] + 2.4, -6.5], 0.22, fit(wood, TILE.bark));
    stay(b, [0, fl[0] + 7.3, zs[0]], [0, fl[0] + 2.4, -6.4], '#2a1c14'); stay(b, [0, fl[0] + 7.3, zs[0]], [0, fl[1] + 7.9, zs[1]], '#2a1c14'); stay(b, [0, fl[1] + 7.9, zs[1]], [0, fl[2] + 6.0, zs[2]], '#2a1c14'); stay(b, [0, fl[2] + 6.0, zs[2]], [0, H.deck(5.6) + 0.6, 5.6], '#2a1c14');
    for (const sd of [-1, 1]) zs.slice(0, 2).forEach((z, i) => { for (const dz of [-0.4, 0.4]) stay(b, [sd * 0.08, fl[i] + 5.0, z], [sd * H.half(z + dz) * 0.96, H.deck(z + dz), z + dz], '#2a1c14', 0.09); });
    // the raised poop aft with a rail, a brass band and an iron stern lantern frame (dark: no light)
    const py = H.floor(4.2) + 0.85;
    b.box(0, H.floor(4.2), 4.5, 2.4, 0.85, 2.6, fit('#4a2a1a', TILE.planks), TILE.planks, TILE.planks, fit(P.deck, TILE.planks));
    b.box(0, py, 4.5, 2.6, 0.1, 2.8, fit('#6a4a2c', TILE.planks), TILE.planks); b.box(0, H.floor(4.2) + 0.55, 4.5, 2.5, 0.14, 2.7, BRASS, TILE.white);
    for (const sd of [-1, 1]) beam(b, [sd * 1.25, py + 0.5, 3.3], [sd * 1.25, py + 0.5, 5.9], 0.12, fit('#3a2216', TILE.bark));
    beam(b, [-1.25, py + 0.5, 5.9], [1.25, py + 0.5, 5.9], 0.12, fit('#3a2216', TILE.bark));
    b.box(0, py + 0.1, 5.9, 0.1, 1.2, 0.1, IRON, TILE.stone); b.box(0, py + 1.3, 5.82, 0.34, 0.4, 0.34, IRON, TILE.stone);
    b.box(0.0, py, 3.4, 0.5, 0.4, 0.5, BRASS, TILE.white);   // the binnacle, brass
    // the waist: sealed water casks lashed in two rows, tarred black with iron hoops, a rope across each row
    const cask = P.cask;
    for (const [z, x] of [[-1.8, -0.62], [-1.8, 0.62], [-1.1, -0.62], [-1.1, 0.62], [1.1, -0.62], [1.1, 0.62], [1.8, -0.62], [1.8, 0.62]]) { const f = H.floor(z); b.cyl(x, f, z, 0.36, 0.36, 0.8, 7, fit(cask, TILE.planks), TILE.planks); b.cyl(x, f + 0.18, z, 0.4, 0.4, 0.1, 7, IRON, TILE.stone, false); b.cyl(x, f + 0.55, z, 0.4, 0.4, 0.1, 7, IRON, TILE.stone, false); }
    for (const z of [-1.45, 1.45]) b.box(0, H.floor(z) + 0.83, z, 1.9, 0.07, 0.12, fit('#a89060', TILE.rope), TILE.rope);
    b.box(0, H.floor(0.4), 0.4, 0.9, 0.5, 0.9, fit('#4a2a1a', TILE.planks), TILE.planks, TILE.planks, '#3a2216');
    anchor(b, 1.1, fl[0] + 0.5, -4.5, -0.4); anchor(b, -1.1, fl[0] + 0.5, -4.3, 0.3);
    b.box(1.0, fl[1] + 0.0, -3.0, 0.3, 0.3, 0.3, BRASS, TILE.white);   // the ship's bell, brass, at the foot of the foremast's shrouds
    const sw = 0.7;
    return { hull: b, floor: fl[0], masts: [
      { x: 0, z: zs[0], y: fl[0], maxSwing: sw, build: (s, r) => { squareSail(s, { y0: 1.9, y1: 4.9, wT: 1.75, wB: 2.1, belly: 0.6, col: P.sail, gu: 4, gv: 2 }, r); squareSail(s, { y0: 5.0, y1: 7.0, wT: 1.25, wB: 1.55, belly: 0.5, col: shade(P.sail, 1.05) }, r); } },
      { x: 0, z: zs[1], y: fl[1], maxSwing: sw, build: (s, r) => { squareSail(s, { y0: 2.0, y1: 5.2, wT: 1.9, wB: 2.25, belly: 0.6, col: shade(P.sail, 0.96), gu: 4, gv: 2 }, r); squareSail(s, { y0: 5.3, y1: 7.6, wT: 1.35, wB: 1.7, belly: 0.5, col: shade(P.sail, 1.03) }, r); } },
      { x: 0, z: zs[2], y: fl[2], build: (s, r) => foreAft(s, { y0: 1.9, h: 3.7, foot: 3.0, head: 1.7, belly: 0.7, z0: 0.15, col: shade(P.sail, 0.92), boomCol: '#3a2216', gaff: 0.3 }, r) },
    ], jibs: [jib('#8a7e62', [0, fl[0] + 7.1, zs[0] - 0.05], [0, fl[0] + 2.4, -6.3], [0, fl[0] + 2.0, zs[0] - 1.0])], flag: null };
  },
};

// ---- materials (one hull, one sail per ship; the atlas gives the grain, the vertex colours the paint; a ship's dark mood is built in)
const MAT = {};
function mats(id) {
  if (MAT[id]) return MAT[id];
  const atlas = getAtlas();
  return (MAT[id] = {
    hull: psxMaterial({ map: atlas, vertexColors: true, dark: true, alphaTest: 0.5, side: THREE.DoubleSide, key: 'Ih' }),
    sail: psxMaterial({ map: atlas, vertexColors: true, dark: true, side: THREE.DoubleSide, key: 'S' }),
    flag: psxMaterial({ map: atlas, vertexColors: true, dark: true, side: THREE.DoubleSide, key: 'S' }),
  });
}

/** a finished ship, built like a traffic ship: g.userData = { id, kind, sails, flag, lamps: null, tris } */
export function buildIslandShip(id) {
  const spec = ISLAND_SHIPS[id], make = SHIPS[id];
  if (!spec || !make) throw new Error('islandships: unknown ship ' + id);
  const M = mats(id), R = make(), rng = mulberry32(id.length * 7919 + id.charCodeAt(0) * 131);
  const g = new THREE.Group(); g.rotation.order = 'YXZ';
  const kind = KINDS[spec.kind] ? spec.kind : 'merchant';
  g.scale.setScalar(SCALE[id] ?? KINDS[kind].scale);
  const hullGeo = R.hull.geometry(), parts = [hullGeo];
  g.add(new THREE.Mesh(hullGeo, M.hull));
  const sails = [];
  R.masts.forEach((m, i) => {
    const sb = new Builder(); sb.doubleSided = true; sb.ambient = 0.8;
    m.build(sb, rng);
    const geo = sb.geometry(); parts.push(geo);
    const pivot = new THREE.Group(); pivot.position.set(m.x, m.y, m.z);
    const sail = new THREE.Mesh(geo, M.sail); pivot.add(sail); g.add(pivot);
    const e = { pivot, sail, s: 1, jib: null }; if (m.maxSwing) { e.square = true; e.maxSwing = m.maxSwing; }
    sails.push(e);
  });
  R.jibs.forEach((jb, i) => { const geo = jb.geometry(); parts.push(geo); const j = new THREE.Mesh(geo, M.sail); g.add(j); if (i === 0 && sails.length) sails[0].jib = j; });
  const flag = new THREE.Group();
  if (R.flag) { const fg = pennant(R.flag.col, R.flag.len, R.flag.torn).geometry(); parts.push(fg); flag.add(new THREE.Mesh(fg, M.flag)); flag.position.set(0, R.flag.y, R.flag.z); }
  else flag.visible = false;
  g.add(flag);
  const tris = parts.reduce((n, p) => n + p.attributes.position.count / 3, 0);
  g.userData = { id, kind, name: spec.name, sails, flag, lamps: null, tris };
  return g;
}

/** square sails are braced yards, not booms: keep their swing modest (call after traffic.update, which sets pivot.rotation.y each frame) */
export function tuneRig(g) {
  for (const sl of g.userData.sails) if (sl.square) sl.pivot.rotation.y = clamp(sl.pivot.rotation.y, -sl.maxSwing, sl.maxSwing);
}
