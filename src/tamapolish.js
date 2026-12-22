import { Builder } from './builder.js';
import { TILE } from './textures.js';
import { mulberry32, angleDiff } from './util.js';
import { FLORA } from './flora.js';
import { barrel, crateBox, ropeCoil, fishRack, flagLine, flowers } from './worldprops.js';

// Tama's garden-harbour finish, split out of world.js (2026-12-15, pure move). terrainHeight, palm and shoreR come in on S (they live in world.js).
// ---- Tama's look: the garden harbour (chosen 2026-11-12 from three polish options). The houses stand where the plain build puts
// them (same rng, same kinds); only their finish, the ground, paths, the landing, the pier, plants and props are added: lush grass,
// sandy paths, white picket fences, bougainvillea, flowering trees and beds, a plank boardwalk and a roped pier.
export let FIN = null;   // the house finish being built (null outside Tama): world.js sets it with setFin
export const setFin = (v) => { FIN = v; };
export const TAMA_LOOK = 'b';
const DOORS = ['#2f8a8a', '#3c6ec8', '#c8402e', '#e8b030', '#3f8a5a', '#f4f0e4'];
export const TAMA_FIN = { b: { walls: null, roofs: { '#7a4ab0': '#c8583a' }, trim: '#f2ead6', plinth: '#a89a80', boxes: true, vine: true, doors: DOORS, blooms: ['#e8407a', '#f0c030', '#f4f0e8', '#c078e0'] } };
export const TAMA_GROUND = { b: ['#5aac48', '#6cba52'] };
export const finCol = (map, col) => (map && map[col]) || col;
const hashXZ = (x, z, k = 0) => { const h = Math.sin(x * 12.9898 + z * 78.233 + k * 37.719) * 43758.5453; return h - Math.floor(h); };
export function doorFrame(A, dx, dw, dh, dy, zf) {   // jambs and a lintel round a door, in the trim colour
  for (const s of [-1, 1]) A.box(dx + s * (dw / 2 + 0.08), dy, zf + 0.03, 0.18, dh + 0.1, 0.14, FIN.trim, TILE.white);
  A.box(dx, dy + dh, zf + 0.03, dw + 0.36, 0.2, 0.16, FIN.trim, TILE.white);
}
export function awning(A, cx, y, zf, wid, cols) {   // a striped canvas awning, sloping down to the front, with a scalloped edge
  A.push(cx, y, zf, 0, 1, 1, 1, 0.42);
  const n = Math.max(3, Math.round(wid / 0.36));
  for (let i = 0; i < n; i++) { const sx = -wid / 2 + (i + 0.5) * wid / n; A.box(sx, 0, 0.55, wid / n, 0.07, 1.1, cols[i % 2], TILE.sail); A.box(sx, -0.2, 1.08, wid / n * 0.8, 0.2, 0.06, cols[i % 2], TILE.sail); }
  A.pop();
}
export function finishHouse(A, o) {   // trim, plinth, painted door, flower boxes, ridge and chimney caps (house-local: front is +z)
  const F = FIN, hw = o.w / 2, hd = o.dep / 2, h0 = o.h0 || 0, k = hashXZ(o.x, o.z);
  if (!o.noPlinth && !o.plank) A.box(0, -0.05, 0, o.w + 0.16, 0.45, o.dep + 0.16, F.plinth, TILE.stone);
  if (!o.plank && !o.thatch) {
    for (const sx of [-1, 1]) for (const sz of [-1, 1]) A.box(sx * hw, h0 + (o.noPlinth ? 0 : 0.4), sz * hd, 0.3, o.h - h0 - (o.noPlinth ? 0 : 0.4), 0.3, F.trim, TILE.white);   // quoins
    A.box(0, o.h - 0.26, 0, o.w + 0.16, 0.26, o.dep + 0.16, F.trim, TILE.white);   // the eave band
  }
  const [dx, dw, dh, dy = 0] = o.door;
  if (!o.plank) {
    doorFrame(A, dx, dw, dh, dy, hd);
    A.box(dx, dy + 0.05, hd + 0.1, dw - 0.14, dh - 0.12, 0.05, F.doors[Math.floor(k * F.doors.length)], TILE.planks);   // a painted door
  }
  if (!o.porch) A.box(dx, -0.06, hd + 0.4, dw + 0.6, 0.2, 0.7, F.plinth, TILE.stone);   // a stone step
  if (F.boxes) for (const wx of o.wins) {
    const zf = (o.winZ == null ? hd : o.winZ) + 0.17;
    A.box(wx, o.winY, zf, 0.86, 0.2, 0.3, '#6b4a2e', TILE.planks);
    A.blob(wx, o.winY + 0.26, zf, 0.42, 0.14, 0.16, '#3f8a38', TILE.white, 0.3, 3);
    for (let i = 0; i < 3; i++) A.blob(wx + (i - 1) * 0.26, o.winY + 0.34, zf + 0.06, 0.12, 0.12, 0.12, F.blooms[Math.floor(hashXZ(o.x + i, o.z, wx) * F.blooms.length)], TILE.white, 0.05, i);
  }
  if (o.rh) A.box(0, o.h + o.rh - (o.thatch ? 0.22 : 0.12), 0, o.thatch ? 0.6 : 0.34, o.thatch ? 0.34 : 0.22, o.dep + (o.thatch ? 1.1 : 0.7), o.thatch ? '#8a7038' : '#7a3a2a', o.thatch ? TILE.rope : TILE.roof);   // ridge
  if (o.chim) { const [cx, cy, cz, cs] = o.chim; A.box(cx, cy, cz, cs + 0.2, 0.16, cs + 0.2, F.trim, TILE.stone); A.cyl(cx, cy + 0.16, cz, 0.13, 0.11, 0.3, 5, '#b8603a', TILE.stone, true); }
  if (F.pots && !o.plank) for (const s of [-1, 1]) { const px = dx + s * (dw / 2 + 0.45); if (o.porch && Math.abs(px) > hw) continue; A.cyl(px, (o.porch ? 0.22 : 0), hd + (o.porch ? 0.5 : 0.35), 0.22, 0.17, 0.36, 6, '#b8603a', TILE.stone, true); A.blob(px, (o.porch ? 0.22 : 0) + 0.55, hd + (o.porch ? 0.5 : 0.35), 0.3, 0.26, 0.3, k > 0.5 ? '#3f8a38' : '#4a9a40', TILE.leaf, 0.3, 2); A.blob(px, (o.porch ? 0.22 : 0) + 0.78, hd + (o.porch ? 0.55 : 0.4), 0.11, 0.11, 0.11, F.blooms ? F.blooms[s > 0 ? 0 : 1] : '#e8407a', TILE.white, 0.05, 1); }
  if (F.vine && k > 0.3) {   // bougainvillea climbing one front corner
    const sx = k > 0.65 ? 1 : -1;
    for (let i = 0; i < 4; i++) A.blob(sx * (hw + 0.1) - sx * i * 0.25, 0.5 + i * (o.h - 0.4) / 4, hd + 0.12, 0.4 - i * 0.04, 0.42, 0.22, i % 2 ? '#d83a8a' : '#e85aa0', TILE.leaf, 0.35, i);
    A.blob(sx * (hw + 0.1), 0.25, hd + 0.12, 0.3, 0.3, 0.25, '#3f7a34', TILE.leaf, 0.3, 7);
  }
  if (F.awn && !o.plank) {
    const cols = F.awn[Math.floor(k * F.awn.length)];
    if (o.porch) for (const wx of o.wins) awning(A, wx, 1.95, hd + 0.05, 1.1, cols);
    else awning(A, dx, (o.door[3] || 0) + o.door[2] + 0.28, hd + 0.05, dw + 0.9, cols);
    if (o.tavern) for (const wx of [-1.75, 1.75]) awning(A, wx, 2.0, hd + 0.05, 1.2, cols);
  }
}
function lampPost(A, x, y, z, ry) {   // a black iron post with an arm and a hanging lantern
  A.push(x, y, z, ry);
  A.box(0, 0, 0, 0.4, 0.3, 0.4, '#5a5a5e', TILE.stone); A.box(0, 0.3, 0, 0.16, 2.7, 0.16, '#2a2a30', TILE.bark);
  A.box(0.32, 2.85, 0, 0.8, 0.12, 0.12, '#2a2a30', TILE.bark);
  A.box(0.62, 2.3, 0, 0.2, 0.26, 0.2, '#ffd890', TILE.glow); A.box(0.62, 2.5, 0, 0.3, 0.08, 0.3, '#2a2a30', TILE.bark);
  A.pop();
}
function hibiscus(A, x, y, z, s, col) { A.blob(x, y + 0.4 * s, z, 0.75 * s, 0.6 * s, 0.75 * s, '#3f8a38', TILE.leaf, 0.3, Math.floor(x * 3 + z)); for (let i = 0; i < 5; i++) { const a = i * 1.26 + x; A.blob(x + Math.cos(a) * 0.55 * s, y + (0.55 + (i % 2) * 0.3) * s, z + Math.sin(a) * 0.55 * s, 0.13, 0.13, 0.13, col, TILE.white, 0.05, i); } }
function tuft(A, x, y, z, col, k) { for (let i = 0; i < 3; i++) { const a = k * 6.28 + i * 2.1; A.tri([x - Math.sin(a) * 0.18, y, z + Math.cos(a) * 0.18], [x + Math.sin(a) * 0.18, y, z - Math.cos(a) * 0.18], [x + Math.cos(a) * 0.3, y + 0.45 + (i % 2) * 0.15, z + Math.sin(a) * 0.3], col, TILE.leaf); A.tri([x + Math.sin(a) * 0.18, y, z - Math.cos(a) * 0.18], [x - Math.sin(a) * 0.18, y, z + Math.cos(a) * 0.18], [x + Math.cos(a) * 0.3, y + 0.45 + (i % 2) * 0.15, z + Math.sin(a) * 0.3], col, TILE.leaf); } }
function bloomTree(S, x, y, z, s, crown, flower) {   // a flowering tree (flamboyant, frangipani); a bare claw in the dark mood
  const { A, B, D } = S;
  A.cyl(x, y - 0.1, z, 0.3 * s, 0.22 * s, 1.7 * s, 5, '#6b4a2e', TILE.bark, false);
  B.blob(x, y + 2.2 * s, z, 1.7 * s, 0.95 * s, 1.7 * s, crown, TILE.leaf, 0.25, Math.floor(x * 7 + z));
  for (let i = 0; i < 8; i++) { const a = i * 0.8 + x, rr = i % 2 ? 1.45 : 0.8; B.blob(x + Math.cos(a) * rr * s, y + (i % 2 ? 2.55 : 3.05) * s, z + Math.sin(a) * rr * s, 0.48 * s, 0.32 * s, 0.48 * s, flower, TILE.white, 0.2, i); }
  for (let i = 0; i < 4; i++) { const a = i * 1.57 + x; D.tri([x, y + 1.2 * s, z], [x + Math.cos(a) * 0.3, y + 2.3 * s, z + Math.sin(a) * 0.3], [x + Math.cos(a) * 1.3 * s, y + 2.6 * s, z + Math.sin(a) * 1.3 * s], '#6a6070', TILE.bone, [[0.5, 0], [0, 0.5], [0.5, 1]]); }
}
function picketFence(A, x0, x1, gap0, gap1) {   // house-local, along x at z = 0
  for (let x = x0; x <= x1 + 0.01; x += 0.42) if (x < gap0 || x > gap1) A.box(x, 0, 0, 0.14, 0.78, 0.1, '#f4f0e4', TILE.white);
  for (const [a, b] of [[x0, gap0], [gap1, x1]]) if (b - a > 0.3) for (const y of [0.22, 0.56]) A.box((a + b) / 2, y, -0.05, b - a, 0.1, 0.06, '#e8e2d2', TILE.white);
}
export function tamaPolish(S, look, houses) {
  const { d, dockTh, A, B, D, R, z0, z1, terrainHeight, palm, shoreR } = S, r = mulberry32(d.seed + 4242), H = d.H;
  // the calm Tama (owner, 2026-12-22: "calm tamas clutter"): fewer small things. What is left out is still built, into a
  // buffer nobody draws (V), so the random draws and everything that stays are where they were.
  const spare = new Builder(), V = (keep, to = A) => (keep || !calm ? to : spare), calm = !!S.calm;
  const g = (x, z) => Math.min(H, terrainHeight(d, x, z));
  const ax = Math.cos(dockTh), az = Math.sin(dockTh);
  const rP = 6;
  const pal = { path: ['#f0d49c', '#e4c48c'], pt: TILE.sand, sq: '#f0dca8', sq2: '#e4c48c', edge: '#c8a878', quay: '#c89060', cope: '#6b4a2e', wall: '#e0d0b0' };
  const nearHouse = (x, z, rr, skip) => houses.some((h) => h !== skip && Math.hypot(h.x - x, h.z - z) < rr);
  const slab = (x, z, w, l, ry, col) => { A.push(x, g(x, z) - 0.07, z, ry); A.box(0, 0, 0, w, 0.11, l, col, pal.pt); A.pop(); };
  // the square: a green ringed by a path and flower beds
  A.orient([0, -100, 0]);
  for (let i = 0; i < 26; i++) { const a = i / 26 * 6.283; slab(Math.cos(a) * rP, Math.sin(a) * rP, 1.6, 1.3, -a, pal.path[i % 2]); }
  for (let i = 0; i < 14; i++) { const a = i / 14 * 6.283 + 0.2; if (Math.abs(angleDiff(a, dockTh)) < 0.35) continue; hibiscus(V(i % 2 === 0), Math.cos(a) * (rP - 1.4), H - 0.1, Math.sin(a) * (rP - 1.4), 0.55, ['#e8407a', '#f0c030', '#f4f0e8', '#e85a3a'][i % 4]); }
  A.orient(null);
  // paths from every door to the square
  const DX = { cottage: -0.8, townhouse: 0.6, thatch: -0.7 };
  for (const h of houses) {
    const fx = Math.sin(h.ry), fz = Math.cos(h.ry), lxh = fz, lzh = -fx, ox = DX[h.kind] || 0;
    const sx = h.x + lxh * ox + fx * 2.2, sz = h.z + lzh * ox + fz * 2.2, L = Math.hypot(sx, sz) - rP + 0.2;
    if (L < 0.5) continue;
    const ux = -sx / Math.hypot(sx, sz), uz = -sz / Math.hypot(sx, sz), pry = Math.atan2(ux, uz);
    for (let t = 0; t < L; t += 0.9) {
      const x = sx + ux * t + (r() - 0.5) * 0.2, z = sz + uz * t + (r() - 0.5) * 0.2;
      if (nearHouse(x, z, 2.6, h)) break;
      slab(x, z, 1.4, 0.75, pry + (r() - 0.5) * 0.25, pal.path[Math.floor(r() * 2)]);
    }
  }
  // the street down to the landing
  const tq = 0.875;   // where the quay begins (fraction of the shore radius at the pier)
  for (let s = rP + 0.3; s < R * tq + 0.6; s += 0.9) for (const o of [-0.75, 0.75]) {
    const x = ax * s - az * o + (r() - 0.5) * 0.15, z = az * s + ax * o + (r() - 0.5) * 0.15;
    slab(x, z, 1.5, 0.8, Math.PI / 2 - dockTh + (r() - 0.5) * 0.2, pal.path[Math.floor(r() * 2)]);
  }
  // the landing: a plank boardwalk along the shore either side of the pier, sitting low, close to the beach
  const span = 0.3, yQ = 0.86, steps = Math.round(span * 2 / 0.06), wood = true;
  for (let i = 0; i < steps; i++) {
    const t0 = dockTh - span + i * 0.06, t1 = t0 + 0.06, tm = (t0 + t1) / 2;
    const ri0 = shoreR(d, t0) * 0.82, ri1 = shoreR(d, t1) * 0.82, ro0 = shoreR(d, t0) * 0.93, ro1 = shoreR(d, t1) * 0.93;
    const P = (th, rr, y) => [Math.cos(th) * rr, y, Math.sin(th) * rr];
    A.orient([0, -100, 0]); A.quad(P(t0, ri0, yQ), P(t1, ri1, yQ), P(t1, ro1, yQ), P(t0, ro0, yQ), pal.quay, wood ? TILE.planks : TILE.sand);
    A.orient([0, yQ, 0]); A.quad(P(t0, ro0, -0.6), P(t1, ro1, -0.6), P(t1, ro1, yQ), P(t0, ro0, yQ), wood ? '#5a3e24' : '#f0e4cc', wood ? TILE.planks : TILE.stone);
    if (i === 0 || i === steps - 1) { const te = i === 0 ? t0 : t1, ri = i === 0 ? ri0 : ri1, ro = i === 0 ? ro0 : ro1; A.orient([Math.cos(tm) * ro * 0.9, yQ, Math.sin(tm) * ro * 0.9]); A.quad(P(te, ri, -0.6), P(te, ro, -0.6), P(te, ro, yQ), P(te, ri, yQ), wood ? '#5a3e24' : '#f0e4cc', wood ? TILE.planks : TILE.stone); }
    A.orient(null);
    const rm = shoreR(d, tm) * 0.93, onPier = Math.abs(angleDiff(tm, dockTh)) * rm < 2.0;
    if (onPier) continue;
    A.push(Math.cos(tm) * rm, yQ, Math.sin(tm) * rm, Math.PI / 2 - tm);
    if (wood) { A.cyl(0, -1.7, -0.1, 0.18, 0.16, 2.8, 5, '#4a3524', TILE.bark); if (i % 3 === 0) A.box(0, 0, -0.35, 0.16, 0.9, 0.16, '#6b4a2e', TILE.bark); }
    else { A.box(0, 0, -0.25, 0.06 * rm + 0.04, 0.2, 0.55, pal.cope, TILE.white); if (i % 3 === 1) { A.cyl(0, 0.2, -0.55, 0.2, 0.16, 0.42, 6, '#2e2e34', TILE.stone, true); A.cyl(0, 0.62, -0.55, 0.26, 0.26, 0.1, 6, '#2e2e34', TILE.stone, true); } }
    A.pop();
  }
  if (wood) for (let i = 0; i < steps; i += 3) { const t0 = dockTh - span + i * 0.06, t1 = Math.min(dockTh + span, t0 + 0.18), ro = 0.92;   // a rope rail along the boardwalk's edge
    if (Math.abs(angleDiff((t0 + t1) / 2, dockTh)) * shoreR(d, dockTh) < 2.4) continue;
    const a = [Math.cos(t0) * shoreR(d, t0) * ro, yQ + 0.82, Math.sin(t0) * shoreR(d, t0) * ro], c = [Math.cos(t1) * shoreR(d, t1) * ro, yQ + 0.82, Math.sin(t1) * shoreR(d, t1) * ro];
    A.push((a[0] + c[0]) / 2, yQ + 0.72, (a[2] + c[2]) / 2, Math.atan2(c[0] - a[0], c[2] - a[2])); A.box(0, 0, 0, 0.12, 0.12, Math.hypot(c[0] - a[0], c[2] - a[2]), '#c8b080', TILE.rope); A.pop(); }
  const quayAt = (th, f) => { const rr = shoreR(d, th) * f; return [Math.cos(th) * rr, Math.sin(th) * rr]; };
  // the pier's finish: dark stringers, bollards; a rope rail (b), plank railings and lamps (c)
  A.push(0, 0, 0, Math.PI / 2 - dockTh);
  for (const sx of [-1.45, 1.45]) A.box(sx, 0.4, (R * 0.85 + z1) / 2, 0.2, 0.3, z1 - R * 0.85, '#4a3524', TILE.bark);
  for (let z = R * 0.95 + 2, i = 0; z < z1 - 1; z += 4.4, i++) { const sx = i % 2 ? 1.2 : -1.2; A.cyl(sx, 0.84, z, 0.17, 0.14, 0.42, 6, '#2e2e34', TILE.stone, true); A.cyl(sx, 1.26, z, 0.23, 0.23, 0.09, 6, '#2e2e34', TILE.stone, true); }
  for (const sx of [-1.38, 1.38]) for (let z = R * 1.02; z < z1 - 1; z += 2.6) { A.box(sx, 0.84, z, 0.14, 1.0, 0.14, '#6b4a2e', TILE.bark); if (z + 2.6 < z1 - 1) A.box(sx, 1.66, z + 1.3, 0.11, 0.11, 2.6, '#c8b080', TILE.rope); }
  A.pop();
  // lamps
  const lamps = [[rP + 1.5, 1], [rP + 7, -1], [rP + 12.5, 1]].filter(([s]) => s < R * tq - 1.5);
  for (const [s, side] of lamps) { const o = 1.8, x = ax * s - az * o * side, z = az * s + ax * o * side; if (s > rP + 2 && nearHouse(x, z, 2.2)) continue; lampPost(A, x, g(x, z) - 0.05, z, Math.atan2(-az * side, ax * side) - Math.PI / 2); }
  { // a welcome (owner, 2026-11-28: "more colourful and welcoming... a feel-good starter town"): bunting over the street and round the square,
    // a flower arch where the street meets the landing. The flags and blooms are the bright mood's (B): they are gone when the town goes dark.
    const at = (s, o) => [ax * s - az * o, az * s + ax * o];
    for (let s = rP + 3.5, k = 0; s < R * tq - 2.5; s += 5, k++) {   // strings across the street
      const [x0, z0] = at(s, -2.5), [x1, z1] = at(s, 2.5); if (nearHouse(x0, z0, 2.0) || nearHouse(x1, z1, 2.0)) continue;
      const y0 = g(x0, z0) - 0.05, y1 = g(x1, z1) - 0.05;
      V(false, B).box(x0, y0, z0, 0.14, 3.6, 0.14, '#6b4a2e', TILE.bark); V(false, B).box(x1, y1, z1, 0.14, 3.6, 0.14, '#6b4a2e', TILE.bark);
      flagLine(V(false, B), [x0, y0 + 3.5, z0], [x1, y1 + 3.5, z1], k * 2);
    }
    B.box(0, H - 0.2, 0, 0.2, 5.0, 0.2, '#f4f0e6', TILE.bark); B.box(0, H + 4.8, 0, 0.36, 0.36, 0.36, '#f0c030', TILE.flag);   // the square's tall pole, and a canopy of strings from it
    for (let i = 0; i < 6; i++) {
      const a = dockTh + Math.PI / 6 + i * Math.PI / 3, x = Math.cos(a) * (rP + 0.6), z = Math.sin(a) * (rP + 0.6);
      if (nearHouse(x, z, 1.8)) continue;
      V(i % 2 === 0, B).box(x, g(x, z) - 0.05, z, 0.12, 2.9, 0.12, '#6b4a2e', TILE.bark); flagLine(V(i % 2 === 0, B), [0, H + 4.7, 0], [x, g(x, z) + 2.8, z], i * 3);
    }
    { const s = R * tq - 0.8, ry = Math.PI / 2 - dockTh, [x, z] = at(s, 0), y = g(x, z) - 0.05;   // the arch: two posts, a curved top, bougainvillea
      A.push(x, y, z, ry); for (const o of [-1.5, 1.5]) A.box(o, 0, 0, 0.22, 2.9, 0.22, '#f4f0e6', TILE.planks);
      for (let i = 0; i < 7; i++) { const t = i / 6, ox = -1.5 + t * 3, oy = 2.9 + Math.sin(t * Math.PI) * 0.6; A.box(ox, oy, 0, 0.55, 0.16, 0.22, '#f4f0e6', TILE.planks); } A.pop();
      B.push(x, y, z, ry);
      for (let i = 0; i < 9; i++) { const t = i / 8, ox = -1.5 + t * 3, oy = 3.0 + Math.sin(t * Math.PI) * 0.6; B.blob(ox, oy + 0.15, 0, 0.36, 0.26, 0.3, i % 3 === 1 ? '#3f8a38' : i % 2 ? '#e8407a' : '#c83a8a', TILE.leaf, 0.25, i); }
      for (const o of [-1.5, 1.5]) for (let j = 0; j < 3; j++) B.blob(o + (j % 2 ? 0.12 : -0.12), 0.6 + j * 0.8, 0.05, 0.26, 0.3, 0.24, j % 2 ? '#e8407a' : '#3f8a38', TILE.leaf, 0.25, j + 4);
      B.pop(); }
  }
  // free ground: grass tufts and flowers where nothing stands
  const free = (x, z) => Math.hypot(x, z) > rP + 1.2 && !nearHouse(x, z, 3.6) && Math.abs(angleDiff(Math.atan2(z, x), dockTh)) * Math.hypot(x, z) > 2.8;
  const tuftCols = ['#3f8a38', '#5aa844', '#4a9a40'];
  for (let i = 0; i < 90; i++) { const th = r() * 6.283, rr = shoreR(d, th) * (0.2 + r() * 0.62), x = Math.cos(th) * rr, z = Math.sin(th) * rr; if (!free(x, z) || g(x, z) < H - 0.05) continue; tuft(V(false), x, g(x, z) - 0.05, z, tuftCols[i % 3], r()); if (i % 4 === 0) flowers(V(i % 12 === 0), x + 0.6, g(x, z), z, r); }
  // plants by the houses: a hibiscus or two at the side of each door
  for (const h of houses) { if (h.kind === 'belltower') continue; const fx = Math.sin(h.ry), fz = Math.cos(h.ry), lxh = fz, lzh = -fx; for (const s of [-1, 1]) { const x = h.x + lxh * s * 3.4 + fx * 1.6, z = h.z + lzh * s * 3.4 + fz * 1.6; if (nearHouse(x, z, 2.4, h)) continue; hibiscus(V(s > 0), x, g(x, z) - 0.1, z, 0.8, ['#e8407a', '#f0c030', '#e85a3a', '#f4f0e8'][Math.floor(r() * 4)]); } }
  // the open ground beyond the houses: kitchen gardens, groves
  const used = [];
  const blocked = (th, t) => (t > 0.7 && Math.abs(angleDiff(th, dockTh)) > 1.0 && Math.abs(angleDiff(th, dockTh)) < 1.85) || (t > 0.5 && Math.abs(angleDiff(th, dockTh + Math.PI)) < 0.5);   // the ruins, the lighthouse
  const pickSpots = (n, t0, t1, rr) => { const out = []; for (let i = 0; i < 200 && out.length < n; i++) { const th = r() * 6.283, t = t0 + r() * (t1 - t0), R0 = shoreR(d, th) * t, x = Math.cos(th) * R0, z = Math.sin(th) * R0; if (blocked(th, t) || !free(x, z) || nearHouse(x, z, rr + 3.2) || Math.abs(angleDiff(th, dockTh)) < 0.6 || used.some((u) => Math.hypot(u[0] - x, u[1] - z) < u[2] + rr)) continue; used.push([x, z, rr]); out.push([x, z, th]); } return out; };
  const plot = (x, z, ry, w, l, inner) => {   // a garden plot inside a low whitewashed wall with a gap for the gate
    A.push(x, g(x, z) - 0.08, z, ry);
    A.box(0, 0, -l / 2, w, 0.6, 0.4, pal.wall, TILE.stone); A.box(-w / 2, 0, 0, 0.4, 0.6, l, pal.wall, TILE.stone); A.box(w / 2, 0, 0, 0.4, 0.6, l, pal.wall, TILE.stone);
    for (const s of [-1, 1]) A.box(s * (w / 4 + 0.4), 0, l / 2, w / 2 - 0.8, 0.6, 0.4, pal.wall, TILE.stone);
    A.box(0, 0.6, -l / 2, w + 0.1, 0.1, 0.5, '#ffffff', TILE.white);
    for (let j = 0; j < Math.floor(l - 1); j++) { const zz = -l / 2 + 1 + j; A.box(0, 0, zz, w - 1.2, 0.18, 0.5, '#7a5a3a', TILE.white); if (inner === 'veg') A.box(0, 0.18, zz, w - 1.4, 0.24, 0.32, j % 2 ? '#5aa844' : '#8ac455', TILE.leaf); else for (let q = 0; q < Math.floor(w - 1.6); q++) A.blob(-w / 2 + 1.2 + q, 0.35, zz, 0.32, 0.28, 0.28, ['#e8407a', '#f0c030', '#f4f0e8', '#e85a3a'][(q + j) % 4], TILE.leaf, 0.2, q + j); }
    A.pop();
  };
  // per look
  {   // the garden harbour
    for (const h of houses) {   // a picket fence across each front yard, open at the path
      if (h.kind === 'belltower') continue;
      const rho = Math.hypot(h.x, h.z), fz = Math.min(4.6, rho - rP - 1.6); if (fz < 3.2) continue;
      A.push(h.x, H - 0.08, h.z, h.ry); A.push(0, 0, fz); const ox = DX[h.kind] || 0; picketFence(A, -3.0, 3.0, ox - 0.8, ox + 0.8); A.pop(); A.pop();
    }
    { const k = pickSpots(1, 0.35, 0.75, 3.5)[0]; if (k) { FLORA.kapok(A, B, D, k[0], g(k[0], k[1]) - 0.05, k[1], 0.85); d.kapokAt = k; } }   // Tama's meeting tree (flora.js; FLORA.md), first to claim its ground
    pickSpots(12, 0.3, 0.84, 2.6).forEach(([x, z], i) => { const k = i % 3; bloomTree(calm && i % 2 ? { A: spare, B: spare, D: spare } : S, x, g(x, z) - 0.1, z, 0.95 + r() * 0.35, k === 0 ? '#4a9a40' : '#3f8a38', k === 0 ? '#f4f0e8' : k === 1 ? '#e8402e' : '#f0a0c0'); });
    pickSpots(3, 0.5, 0.7, 4.2).forEach(([x, z, th], i) => { const A = V(i === 0); A.push(x, g(x, z) - 0.08, z, Math.PI / 2 - th); for (const [hx, hz, hw, hl] of [[0, -2.4, 6.4, 0.8], [-3.2, 0, 0.8, 5.6], [3.2, 0, 0.8, 5.6]]) A.blob(hx, 0.45, hz, hw / 2, 0.55, hl / 2, '#3f8a38', TILE.leaf, 0.15, Math.floor(hx + hz)); for (let j = 0; j < 4; j++) { A.box(0, 0, -1.4 + j * 0.95, 5.2, 0.18, 0.5, '#7a5a3a', TILE.white); A.box(0, 0.18, -1.4 + j * 0.95, 5.0, 0.26, 0.32, j % 2 ? '#5aa844' : '#d8b848', TILE.leaf); } A.pop(); });   // hedged kitchen gardens
    { // the open ground either side of the street, between the pier and the square: used, not empty (STYLE 8.4). Its own rng (r): the houses do not move
      const nearStreet = (n, rr) => { const out = []; for (let i = 0; i < 240 && out.length < n; i++) { const side = r() < 0.5 ? -1 : 1, th = dockTh + side * (0.2 + r() * 0.45), t = 0.42 + r() * 0.36, R0 = shoreR(d, th) * t, x = Math.cos(th) * R0, z = Math.sin(th) * R0; if (!free(x, z) || nearHouse(x, z, rr + 3) || used.some((u) => Math.hypot(u[0] - x, u[1] - z) < u[2] + rr)) continue; used.push([x, z, rr]); out.push([x, z, th]); } return out; };
      const [wl, nr, kp, st] = nearStreet(4, 2.6);
      if (wl) { const [x, z, th] = wl, len = 4.2, cols = ['#f4f0e4', '#d83a3a', '#3c78c8', '#e8c060', '#f0a0c0', '#5ec45a'];   // a washing line
        A.push(x, g(x, z) - 0.05, z, -th); for (const sx of [-1, 1]) A.box(sx * len / 2, 0, 0, 0.2, 2.6, 0.2, '#5a3e24', TILE.bark);
        for (let i = 0; i < 4; i++) A.box(-len / 2 + 0.85 + i * (len - 1.7) / 3, 1.0 + (i % 2) * 0.15, 0, 0.72, 1.05 - (i % 2) * 0.2, 0.08, cols[Math.floor(r() * cols.length)], TILE.white);
        A.box(0, 2.45, 0, len, 0.14, 0.14, '#8a6a4a', TILE.rope); A.pop(); }
      if (nr) fishRack(V(false), nr[0], g(nr[0], nr[1]) - 0.05, nr[1], Math.PI / 2 - nr[2]);   // nets drying
      if (kp) { const [x, z, th] = kp, A = V(false); A.push(x, g(x, z) - 0.08, z, Math.PI / 2 - th);   // a kitchen patch, small, hedged on one side
        A.blob(0, 0.45, -1.6, 2.4, 0.5, 0.4, '#3f8a38', TILE.leaf, 0.15, 7);
        for (let j = 0; j < 3; j++) { A.box(0, 0, -0.9 + j * 0.9, 3.6, 0.18, 0.5, '#7a5a3a', TILE.white); A.box(0, 0.18, -0.9 + j * 0.9, 3.4, 0.26, 0.32, j % 2 ? '#d8b848' : '#5aa844', TILE.leaf); }
        A.pop(); }
      if (st) { const [x, z, th] = st, y = g(x, z) - 0.05, A = V(false);   // a little stack by the landing
        barrel(A, x, y, z, 0.95); barrel(A, x + 0.85, y, z + 0.25, 0.85); crateBox(A, x - 0.4, y, z + 1.0, th, 0.9); ropeCoil(A, x + 1.1, y, z - 0.8, 1.0); }
    }
    pickSpots(4, 0.66, 0.86, 2.2).forEach(([x, z]) => palm(A, B, D, x, g(x, z), z, r, 1.0 + r() * 0.4));
    { const [x, z] = quayAt(dockTh + 0.22, 0.86); palm(A, B, D, x, g(x, z), z, r, 1.1 + r() * 0.3); }
    for (let i = 0; i < 5; i++) { const a = dockTh + Math.PI * 0.6 + i * 0.5, x = Math.cos(a) * (rP + 3), z = Math.sin(a) * (rP + 3); if (nearHouse(x, z, 3)) continue; const T = V(false); T.push(x, H - 0.08, z, -a); for (let j = 0; j < 4; j++) T.box(0, 0, (j - 1.5) * 0.55, 1.6, 0.2, 0.32, '#6a4a2c', TILE.white), T.box(0, 0.2, (j - 1.5) * 0.55, 1.4, 0.24, 0.2, j % 2 ? '#5aa844' : '#d8402e', TILE.leaf); T.pop(); }   // vegetable rows
  }
}
