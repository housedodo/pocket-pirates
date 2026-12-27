// Measures one version of the game from its running code: every object, every island with what the ship hits there, and how the Gull sails.
// Two such measurements are compared by diff.js. Nothing here judges; it only writes down numbers.
import NUMBERS from 'virtual:numbers';
import { islandSolids } from '../objects/catalogue.js';

const r2 = (x) => Math.round(x * 100) / 100;
const HULL = [0.15, 2.2], RIG = 7.9, MOMENTS = [0.7, 1.9, 3.1, 5.3, 8.9, 13.7];   // what the hull meets; what the masts meet; when moving things are looked at
export const LOW = 0.8;   // a piece this far outside everything solid is sailed through (circle 2.2 less half the hull's width, 1.4)

const shown = (o, top) => { for (let p = o; p; p = p.parent) { if (!p.visible) return false; if (p === top) break; } return true; };
/** every visible corner of an object, in its own frame */
function corners(K, group, fn, each) {
  const v = new K.THREE.Vector3(); group.updateMatrixWorld(true); const inv = group.parent ? group.parent.matrixWorld.clone().invert() : null;
  group.traverse((o) => { if (!o.isMesh || !o.geometry || !o.geometry.attributes.position || o.userData.helper || !shown(o, group)) return; if (each && each(o) === false) return; const P = o.geometry.attributes.position, m = inv ? inv.clone().multiply(o.matrixWorld) : o.matrixWorld; for (let i = 0; i < P.count; i++) { v.fromBufferAttribute(P, i).applyMatrix4(m); fn(v, o, i); } });
}
function boxOf(K, group) { const b = [1e9, 1e9, 1e9, -1e9, -1e9, -1e9]; corners(K, group, (v) => { b[0] = Math.min(b[0], v.x); b[1] = Math.min(b[1], v.y); b[2] = Math.min(b[2], v.z); b[3] = Math.max(b[3], v.x); b[4] = Math.max(b[4], v.y); b[5] = Math.max(b[5], v.z); }); return b[0] > b[3] ? null : b.map(r2); }
/** a short fingerprint of shape and of colour: the same numbers in, the same fingerprint out */
function prints(K, group) {
  let a = 2166136261, c = 2166136261, tris = 0, draws = 0; const mix = (h, n) => Math.imul(h ^ (Math.round(n * 200) | 0), 16777619);
  group.traverse((o) => { if (!o.isMesh || !o.geometry || !o.geometry.attributes.position || o.userData.helper) return; const g = o.geometry, P = g.attributes.position, C = g.attributes.color, U = g.attributes.uv; for (let i = 0; i < P.array.length; i++) a = mix(a, P.array[i]); if (C) for (let i = 0; i < C.array.length; i++) c = mix(c, C.array[i]); if (U) for (let i = 0; i < U.array.length; i++) c = mix(c, U.array[i]); if (shown(o, group)) { tris += (g.index ? g.index.count : P.count) / 3; draws++; } });
  return { shape: (a >>> 0).toString(36), skin: (c >>> 0).toString(36), tris: Math.round(tris), draws };
}
/** how far a point is outside everything the ship hits at an island (below 0: inside) */
export function outside(K, d, solids) {
  const { shoreR } = K.world, caps = solids.filter((s) => s.kind !== 'shore');
  return (x, z) => { let m = Math.hypot(x, z) - shoreR(d, Math.atan2(z, x)) * 1.03; for (const s of caps) { let cx = s.x, cz = s.z; if (s.hl) { const t = Math.max(-s.hl, Math.min(s.hl, (x - s.x) * s.ax + (z - s.z) * s.az)); cx += s.ax * t; cz += s.az * t; } m = Math.min(m, Math.hypot(x - cx, z - cz) - s.r); } return m; };
}

/** one object as it stands (an edited one too): size, moving reach, cost, and at an island what is drawn against what is solid */
export function probeObject(K, entry, obj, more = {}) {
  const g = obj.group; if (obj.ship) obj.ship.root.position.set(0, 0, 0);
  const mood = (k) => { if (obj.mood) obj.mood(k); }, look = { tod: { night: 0, warm: 0, hour: 11 }, night: 0, dread: 0 };
  mood(false); const out = { name: entry.name, cat: entry.cat, src: entry.src, ...prints(K, g) }; const still = boxOf(K, g); out.box = still;
  if (obj.mood) { mood(true); const b = boxOf(K, g); if (b && still && b.some((v, i) => Math.abs(v - still[i]) > 0.05)) out.dark = b; mood(false); }
  if (obj.tick && still && !more.quick) { const sw = still.slice(); try { for (const t of MOMENTS) { obj.tick(t, look); const b = boxOf(K, g); if (b) for (let i = 0; i < 6; i++) sw[i] = i < 3 ? Math.min(sw[i], b[i]) : Math.max(sw[i], b[i]); } } catch (e) { out.tickError = String(e).slice(0, 120); } if (sw.some((v, i) => Math.abs(v - still[i]) > 0.05)) out.sweep = sw; }
  const d = obj.desc; if (d && d.type) out.isle = island(K, d, obj);
  return out;
}
function island(K, d, obj) {
  const { shoreR } = K.world, solids = islandSolids(d, K), I = { id: d.id, type: d.type, region: d.region, x: r2(d.x), z: r2(d.z), r: r2(d.r) };
  I.shore = Array.from({ length: 24 }, (_, i) => r2(shoreR(d, (i / 24) * Math.PI * 2)));
  I.solids = solids.filter((s) => s.kind !== 'shore').map((s) => ({ what: s.what, x: r2(s.x), z: r2(s.z), r: r2(s.r), ...(s.hl ? { ax: r2(s.ax), az: r2(s.az), hl: r2(s.hl) } : {}) }));
  if (d.dock) {   // could the ship come close enough to press E at the pier?
    const p = { x: d.dock.x, z: d.dock.z }, R = NUMBERS.named['ship.radius'].v || 2.2, lim = () => shoreR(d, Math.atan2(p.z, p.x)) * 1.03 + R;
    for (let i = 0; i < 20; i++) { let hit = K.solids.pushOut(p, R, solids.filter((s) => s.kind !== 'shore').map((s) => ({ ...s }))); const q = Math.hypot(p.x, p.z); if (q < lim()) { const k = lim() / Math.max(q, 0.001); p.x *= k; p.z *= k; hit = true; } if (!hit) break; }
    I.dock = { x: r2(d.dock.x), z: r2(d.dock.z), off: r2(Math.hypot(p.x - d.dock.x, p.z - d.dock.z)) };
  }
  if (d.nm === 'ribcage') return I;   // a ring with a way in: it has its own collision (src/ribcage.js)
  // drawn but not solid: pieces at hull height standing in water the ship can sail
  const open = outside(K, d, solids), isl = obj.island;
  const off = isl && isl.covers ? (x, z) => { const w = open(x, z); return w < LOW || isl.covers(x, z, LOW) ? 0 : w; } : open, hits = new Map(), ends = solids.filter((s) => s.kind !== 'shore').flatMap((s, k) => (s.hl ? [1, -1].map((q) => ({ k, x: s.x + s.ax * s.hl * q, z: s.z + s.az * s.hl * q, off: 99 })) : [{ k, x: s.x, z: s.z, off: 99, r: s.r }]));
  const look = (x, y, z, o, tri) => {
    const kind = y <= HULL[1] ? 'hull' : 'rig', w = off(x, z); if (w < LOW) return;
    const parts = o.geometry.userData.parts, src = o.userData.addedIndex != null ? 'added' : (parts && partAt(parts, tri)) || '?', key = `${src}|${kind}`, h = hits.get(key);
    if (!h) hits.set(key, { src, kind, out: r2(w), x: r2(x), y: r2(y), z: r2(z) }); else if (w > h.out) Object.assign(h, { out: r2(w), x: r2(x), y: r2(y), z: r2(z) });
  };
  const T = [0, 1, 2].map(() => new K.THREE.Vector3());   // whole triangles, not only corners: a wall from the sea bed to a roof has no corner at hull height
  corners(K, obj.group, (v, o, i) => {
    if (v.y > -0.6 && v.y < 4) for (const q of ends) q.off = Math.min(q.off, Math.max(0, Math.hypot(v.x - q.x, v.z - q.z) - (q.r || 0)));
    T[i % 3].copy(v); if (i % 3 !== 2 || o.geometry.index) { if (o.geometry.index && v.y >= HULL[0] && v.y <= RIG) look(v.x, v.y, v.z, o, 0); return; }
    const tri = (i - 2) / 3, lo = Math.min(T[0].y, T[1].y, T[2].y), hi = Math.max(T[0].y, T[1].y, T[2].y); if (hi < HULL[0] || lo > RIG) return;
    for (let k = 0; k < 3; k++) { const a = T[k], b = T[(k + 1) % 3]; if (a.y >= HULL[0] && a.y <= RIG) look(a.x, a.y, a.z, o, tri); for (const y of [HULL[0], HULL[1], HULL[1] + 0.01]) if ((a.y < y) !== (b.y < y)) { const t = (y - a.y) / (b.y - a.y); look(a.x + (b.x - a.x) * t, y, a.z + (b.z - a.z) * t, o, tri); } }
  }, (o) => !(o.material && o.material.transparent && o.material.depthWrite === false));
  for (const q of ends) { const s = I.solids[q.k]; s.bare = Math.max(s.bare || 0, r2(q.off)); }   // solid with nothing drawn at its end
  I.through = [...hits.values()].sort((a, b) => b.out - a.out).slice(0, 12);
  return I;
}
function partAt(parts, tri) { let a = 0, b = parts.length - 1; while (a <= b) { const m = (a + b) >> 1, p = parts[m]; if (tri < p.t0) b = m - 1; else if (tri >= p.t1) a = m + 1; else return p.src; } return null; }

/** how the Gull sails: the game's own Ship, driven through the same trials each time */
export function probeShip(K) {
  const { THREE } = K, A = (deg) => (deg * Math.PI) / 180, dt = 1 / 60, wind = (k = 1) => ({ dir: 0, strength: k });
  const make = () => { const g = new THREE.Group(), s = new K.ship.Ship(g); s.pos.set(0, 0, 0); s.heading = 0; s.trim = 0; return s; };
  const run = (s, sec, input, w, each) => { for (let t = 0; t < sec; t += dt) { s.update(dt, input(t), w, t); s._px = s.pos.x; s._pz = s.pos.z; if (each) each(t); } };
  const out = {}, put = (k, v) => { out[k] = Number.isFinite(v) ? r2(v) : null; };
  const speedAt = (deg) => { const s = make(); s.heading = A(deg); run(s, 40, () => ({ steer: 0, sail: 1 }), wind()); return s.speed; };
  const by = [0, 45, 90, 135, 180].map((d) => speedAt(d)); [0, 45, 90, 135, 180].forEach((d, i) => put(`speed.${d}`, by[i])); const best = [0, 45, 90, 135, 180][by.indexOf(Math.max(...by))];
  const fast = () => { const s = make(); s.heading = A(best); run(s, 40, () => ({ steer: 0, sail: 1 }), wind()); return s; };
  { const s = make(); s.heading = A(best); let t90 = NaN; run(s, 40, () => ({ steer: 0, sail: 1 }), wind(), (t) => { if (!(t90 >= 0) && s.speed >= Math.max(...by) * 0.9) t90 = t; }); put('toSpeed', t90); }
  { const s = fast(), h0 = s.heading, x0 = s.pos.x, z0 = s.pos.z; let tt = NaN, wide = 0; run(s, 25, () => ({ steer: 1, sail: 0 }), wind(), (t) => { const h = Math.abs(s.heading - h0); if (!(tt >= 0) && h >= Math.PI / 2) tt = t; if (h < Math.PI) wide = Math.max(wide, Math.hypot(s.pos.x - x0, s.pos.z - z0)); }); put('turn90', tt); put('turnWide', wide); }
  { const s = fast(), x0 = s.pos.x, z0 = s.pos.z; s.anchored = true; run(s, 10, () => ({ steer: 0, sail: 0 }), wind()); put('anchorStop', Math.hypot(s.pos.x - x0, s.pos.z - z0)); }
  { const s = fast(), x0 = s.pos.x, z0 = s.pos.z; let dist = NaN; run(s, 40, () => ({ steer: 0, sail: -1 }), wind(), () => { if (!(dist >= 0) && s.speed < 1) dist = Math.hypot(s.pos.x - x0, s.pos.z - z0); }); put('sailStop', dist); }
  { const s = make(); s.rowing = true; run(s, 25, () => ({ steer: 0, sail: 1 }), wind()); put('row', s.speed); }
  const ride = (wave) => { const s = make(); s.heading = A(best); let p = 0, r = 0, lo = 9, hi = -9; for (let t = 0; t < 30; t += dt) { s.update(dt, { steer: 0, sail: 1 }, wind(), t); s._px = s.pos.x; s._pz = s.pos.z; s.place(dt, t, wave, false, 0); if (t > 5) { p = Math.max(p, Math.abs(s.root.rotation.x)); r = Math.max(r, Math.abs(s.root.rotation.z)); lo = Math.min(lo, s.root.position.y); hi = Math.max(hi, s.root.position.y); } } return [p * 57.3, r * 57.3, hi - lo]; };
  try { const c = ride(0.3), g = ride(1); put('calm.pitch', c[0]); put('calm.roll', c[1]); put('calm.heave', c[2]); put('gale.pitch', g[0]); put('gale.roll', g[1]); put('gale.heave', g[2]); } catch (e) { out.rideError = String(e).slice(0, 120); }
  return out;
}

const seeded = (n) => () => { n = (n + 0x6d2b79f5) | 0; let t = Math.imul(n ^ (n >>> 15), 1 | n); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
/** the whole game. `every(done, all)` is called now and then */
export async function probeGame(K, every = () => {}) {
  const list = K.catalogue.list, out = { rev: __WORKSHOP_REV__, objects: {}, numbers: NUMBERS, ship: null, failed: [] }, rnd = Math.random; let k = 0;
  try {
    Math.random = seeded(5); out.ship = probeShip(K);
    for (const e of list) {
      Math.random = seeded(11);   // a few models throw dice while they are built; the same dice every time
      try { const o = e.make(); out.objects[e.id] = probeObject(K, e, o); if (o.dispose) o.dispose(); } catch (x) { out.failed.push([e.id, String(x).slice(0, 160)]); }
      if (++k % 20 === 0) { every(k, list.length); await new Promise((r) => setTimeout(r)); }
    }
  } finally { Math.random = rnd; }
  near(out); return out;
}
/** how close each island's solid edge comes to its nearest neighbour's */
export function near(S) {
  const L = Object.entries(S.objects).filter(([, o]) => o.isle).map(([id, o]) => ({ id, i: o.isle, reach: Math.max(...o.isle.shore, ...o.isle.solids.map((s) => Math.hypot(s.x, s.z) + s.r + (s.hl || 0))) }));
  const pts = (a) => a.pts || (a.pts = [...a.i.shore.map((r, k) => { const t = (k / 24) * Math.PI * 2; return [a.i.x + Math.cos(t) * r * 1.03, a.i.z + Math.sin(t) * r * 1.03]; }), ...a.i.solids.flatMap((s) => (s.hl ? [[a.i.x + s.x + s.ax * s.hl, a.i.z + s.z + s.az * s.hl]] : [[a.i.x + s.x, a.i.z + s.z]]))]);
  for (const a of L) { let best = null; for (const b of L) if (a !== b) { const c = Math.hypot(a.i.x - b.i.x, a.i.z - b.i.z) - a.reach - b.reach; if (c > 60 || (best && c > best.gap)) continue; let g = 1e9; for (const p of pts(a)) for (const q of pts(b)) g = Math.min(g, Math.hypot(p[0] - q[0], p[1] - q[1])); if (!best || g < best.gap) best = { id: b.id, gap: r2(g) }; } a.i.near = best; }
}
