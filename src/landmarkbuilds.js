import { TILE } from './textures.js';
import { mulberry32, smoothstep } from './util.js';

// Six landmarks built again by hand (owner, 2026-12-23: "do all"): the Governor's Fort and the Dark Tower had been buried in their own
// hills, the Oil Press's house and the Customs Pier half buried, Ilse's Rock and Teo's Sandbar had nothing to know them by. Each stands
// on ground made for it (buildHeight) and is built up from that ground, never from the sea's level. What each place does, its lit
// windows, slits, doors, lamps and fires, is as it was. Its own rng, so nothing else in the world moves.
const T1 = (a, b, t) => 1 - smoothstep(a, b, t);
const ILSE_BACK = 1.0 + Math.PI;   // the high side of her rock, behind where she sits (she is at 1.0)

/** the ground, or null for the landmark's own type. t: 0 centre, 1 shore */
export function buildHeight(d, t, th, n) {
  switch (d.lm) {
    case 'archive': return 4.2 * T1(0.62, 0.84, t) + (0.55 + n * 0.5) * T1(0.86, 1, t);   // a bluff with a flat top, a ledge at its foot
    case 'tower': return (1.5 + n * 0.8) * T1(0.5, 0.96, t) + 0.5 * T1(0.8, 1, t);
    case 'press': return (1.25 + n * 0.3) * T1(0.7, 0.95, t) + 0.45 * T1(0.88, 1, t);
    case 'ilse': return (0.95 + n * 0.3 + 2.2 * smoothstep(0.05, 0.42, t * Math.cos(th - ILSE_BACK))) * T1(0.66, 1, t);
    default: return null;
  }
}
/** the ground's colour as a hex, or null */
export function buildColor(d, hc, slope, noise) {
  switch (d.lm) {
    case 'archive': return hc < 0.15 ? '#6a645a' : slope > 0.45 ? ['#a89c86', '#bcb09a', '#948a78'][Math.floor(hc * 1.3) % 3] : hc > 3 ? (noise > 0.5 ? '#8f9a5e' : '#a8a070') : '#c4b490';   // pale stone in beds, dry grass on top
    case 'tower': return hc < 0.15 ? '#1c1a20' : noise > 0.55 ? '#3a3640' : noise > 0.3 ? '#2e2b34' : '#26232b';
    case 'press': return hc < 0.15 ? '#4a4038' : hc < 0.6 ? '#a08c6a' : noise > 0.55 ? '#6e6052' : noise > 0.3 ? '#5e5246' : '#4e443c';   // trodden, sooty ground
    case 'teo': case 'cup': return hc < 0.12 ? '#d0b67e' : noise > 0.55 ? '#ecd69c' : noise > 0.3 ? '#e4cc90' : '#dcc284';   // bright sand: people are looked for here (2026-12-23, both were the same brown disc)
    case 'ilse': return hc < 0.15 ? '#4e4a4a' : slope > 0.5 ? ['#7a7472', '#8e8884', '#686262'][Math.floor(hc * 1.5) % 3] : noise > 0.6 ? '#8a9068' : '#98928a';
    default: return null;
  }
}

/** the Governor's Fort: a pale square fort on a bluff, sloping walls, round corners with domed sentry boxes, a keep with one lit window */
export function buildFort(d, A, st, mk, at) {
  const y = at(0.01, 0) - 0.1, W = '#dcd4c0', W2 = '#cfc6b0', CAP = '#a89e8a', DK = '#2a2630';
  A.push(0, y - 1.6, 0, Math.PI / 4); A.cyl(0, 0, 0, 9.0, 8.1, 5.6, 4, W, TILE.white, true); A.pop();   // the curtain walls, leaning in
  A.box(0, y + 3.8, 0, 11.9, 0.32, 11.9, CAP, TILE.stone);
  for (const s of [-1, 1]) for (const k of [-3.3, -1.1, 1.1, 3.3]) { A.box(k, y + 4.12, s * 5.55, 1.1, 0.8, 0.7, W, TILE.white); A.box(s * 5.55, y + 4.12, k, 0.7, 0.8, 1.1, W2, TILE.white); }
  for (const [sx, sz] of [[1, 1], [-1, 1], [1, -1], [-1, -1]]) {   // the corners
    const x = sx * 5.6, z = sz * 5.6;
    A.cyl(x, y - 2.4, z, 2.2, 1.6, 6.9, 8, W2, TILE.white, true); A.cyl(x, y + 4.3, z, 1.75, 1.75, 0.3, 8, CAP, TILE.stone, true);
    if (sz > 0 || sx < 0) { A.cyl(x, y + 4.6, z, 0.85, 0.85, 1.7, 6, W, TILE.white, false); A.cyl(x, y + 6.3, z, 1.05, 0.12, 0.9, 6, CAP, TILE.stone, true); A.box(x, y + 5.2, z + 0.76, 0.3, 0.6, 0.12, DK, TILE.stone); }
    else { A.box(x + 0.4, y + 4.6, z - 0.2, 0.9, 0.5, 0.7, W2, TILE.white); A.box(x + 1.6, y - 2.6, z - 1.4, 1.1, 0.9, 1.0, W2, TILE.white); }   // one sentry box has fallen
  }
  const ky = y + 4.0, kz = -1.2, kf = kz + 2.35;   // the keep
  A.box(0, ky, kz, 7.0, 4.6, 4.6, W, TILE.white); A.box(0, ky + 4.6, kz, 7.6, 0.4, 5.2, CAP, TILE.stone);
  for (const k of [-3, -1, 1, 3]) A.box(k, ky + 5.0, kz + 2.2, 0.9, 0.6, 0.5, W, TILE.white);
  for (const sx of [-1, 1]) A.box(sx * 3.45, ky, kf - 0.1, 0.5, 4.6, 0.4, CAP, TILE.stone);
  A.box(-2.0, ky + 1.55, kf, 2.0, 2.2, 0.1, CAP, TILE.stone); A.box(-2.0, ky + 1.75, kf + 0.05, 1.6, 1.8, 0.1, '#f0d070', TILE.glow);   // the one lit window
  A.box(2.0, ky + 1.55, kf, 2.0, 2.2, 0.1, CAP, TILE.stone);
  for (const x of [-0.45, 0.45, 2.0]) A.box(x, ky + 1.95, kf + 0.05, x === 2.0 ? 1.6 : 0.4, x === 2.0 ? 1.8 : 1.4, 0.08, DK, TILE.stone);
  const b = mk(); b.box(2.0, ky + 1.75, kf + 0.1, 1.6, 1.8, 0.08, '#f0d070', TILE.glow); st(b, (i) => i.gctx.lvl && i.gctx.lvl[3] >= 2);   // a second window lights as the question rises
  A.cyl(2.9, ky + 5.0, kz - 1.2, 0.12, 0.08, 5, 5, '#6a4a30', TILE.bark); A.box(3.7, ky + 8.9, kz - 1.2, 1.5, 0.9, 0.05, '#3a62c8', TILE.white);
  A.box(0, y - 0.2, 6.0, 2.8, 3.3, 0.7, CAP, TILE.stone); A.box(0, y, 6.34, 1.8, 2.5, 0.1, DK, TILE.planks);   // the gate and its steps down to the ledge
  for (let i = 0; i < 7; i++) A.box(0, y - 1.2 - i * 0.5, 6.9 + i * 0.75, 2.4, 1.2, 0.85, i % 2 ? '#b8ae98' : '#c8bea8', TILE.stone);
  for (const x of [-3.6, 3.6]) { A.push(x * 0.61, y + 4.45, 5.4, 0, 1, 1, 1, Math.PI / 2 - 0.05); A.cyl(0, 0, 0, 0.26, 0.2, 1.7, 6, '#2e2e34', TILE.stone, true); A.pop(); }   // two guns
  for (const [x, l] of [[-3.7, 1.7], [3.2, 2.4], [4.1, 1.2]]) A.box(x, y + 3.7 - l, 5.86 + l * 0.05, 0.4, l, 0.12, '#a89c84', TILE.white);   // rain down the wall
}

/** the Dark Tower: a tall black tapering tower on a low black rock, a ragged crown, a slit that glows on a calm night */
export function buildTower(d, A, D, st, mk, at, mats, shoreR) {
  const r = mulberry32((d.seed * 7 + 811) >>> 0), y = at(0.01, 0) - 0.5, TOP = 16, S = ['#1c1a20', '#24212a', '#18161c', '#2a2630'];
  const rad = (h) => 3.1 - 1.55 * h / TOP, face = (h) => rad(h) * 0.924 + 0.03;   // 0.924: the flat of an eight-sided tower
  A.push(0, y, 0, Math.PI / 8);
  A.cyl(0, -1, 0, 4.2, 3.4, 2.0, 8, '#2a2630', TILE.stone, true);
  for (let i = 0; i < 8; i++) { const h = i * 2; A.cyl(0, h, 0, rad(h), rad(h + 2), 2, 8, S[i % 4], TILE.stone, i === 7); if (i % 2) A.cyl(0, h - 0.1, 0, rad(h) + 0.14, rad(h) + 0.1, 0.24, 8, '#34303a', TILE.stone, true); }
  A.cyl(0, TOP, 0, 1.6, 2.15, 0.9, 8, '#2a2630', TILE.stone, true);
  A.pop();
  for (let i = 0; i < 8; i++) { const a = i * 0.785 + 0.39, h = [1.9, 0.7, 1.5, 0.3, 2.3, 1.0, 0.5, 1.6][i]; A.push(Math.cos(a) * 1.75, y + TOP + 0.85, Math.sin(a) * 1.75, -a); A.box(0, 0, 0, 0.5, h, 0.95, S[i % 4], TILE.stone); A.pop(); }   // the crown, broken
  for (let i = 0; i < 4; i++) { const a = i * 1.5708 + 0.785; A.push(Math.cos(a) * 3.0, y, Math.sin(a) * 3.0, -a, 1, 1, 1, 0, 0.12); A.box(0, 0, 0, 1.0, 5.2 - (i % 2) * 1.6, 0.8, '#24212a', TILE.stone); A.pop(); }   // four fins at the foot
  const V = '#0a0a0e', s1 = 8.8, s2 = 12.8;
  A.box(0, y + s1, face(s1 + 0.6), 0.6, 1.5, 0.14, V, TILE.void); A.box(0, y + 1.0, face(1.8) + 0.05, 1.3, 2.0, 0.24, V, TILE.void);
  D.box(0, y + s2, face(s2 + 0.5), 0.45, 1.1, 0.14, V, TILE.void);
  const G = mk(); G.box(0, y + s1, face(s1 + 0.6) + 0.05, 0.6, 1.5, 0.12, '#e8f060', TILE.glow); st(G, (i) => i.tod && i.tod.night > 0.45 && i.gctx.calm);
  const R = mk(); R.push(0, y + s1 + 0.6, face(s1) + 0.2, 0, 1, 1, 1, -1.25, 0); R.cyl(0, 0, 0, 0.15, 1.7, 14, 6, '#1c2810', TILE.white, false); R.pop(); st(R, (i) => i.tod && i.tod.night > 0.45 && i.gctx.calm, mats.glow);   // the one pale shaft
  const Dl = mk(); Dl.box(0, y + 1.0, face(1.8) + 0.12, 1.3, 2.0, 0.24, '#3a3a42', TILE.stone); st(Dl, (i) => i.gctx.seen && i.gctx.seen['CL-L3-a'] !== undefined && i.tod && i.tod.night > 0.45);
  for (let i = 0; i < 11; i++) {   // splinters of the same rock round the shore, leaning away; the way to the door is left clear
    const a = 2.3 + i * 0.44 + r() * 0.2, R1 = shoreR(d, a) * (0.62 + r() * 0.24), x = Math.cos(a) * R1, z = Math.sin(a) * R1, h = 1.2 + r() * 2.6;
    A.push(x, at(x, z) - 0.5, z, -a, 1, 1, 1, 0, -0.18 - r() * 0.2); A.cyl(0, 0, 0, 0.75, 0.2, h + 0.5, 5, S[i % 4], TILE.stone, true); A.pop();
  }
}

/** the Oil Press: a fat brick chimney on a low sooty yard, the press house, a beam press, a vat, casks, a plank landing */
export function buildPress(d, A, st, mk, at, mats, h) {
  const y = at(0.01, 0) - 0.15, BR = '#c06a46', DK = '#3a2a26', WL = '#d8c8a8';
  A.box(0, y - 0.6, 0, 6.6, 0.9, 6.0, '#7a7068', TILE.stone);
  A.push(0, y, 0);
  A.cyl(0, 0, 0, 2.9, 2.0, 11, 8, BR, TILE.stone, false); A.cyl(0, 11, 0, 2.3, 2.3, 0.6, 8, DK, TILE.stone);
  for (const q of [2.5, 5.5, 8.5]) A.cyl(0, q, 0, 2.95 - q * 0.08, 2.9 - q * 0.08, 0.35, 8, '#6a3428', TILE.stone, false);
  A.cyl(-2.6, 0, -1.8, 1.0, 0.8, 5, 6, '#8a4a34', TILE.stone, true);
  for (let k = 0; k < 7; k++) A.blob(0.5 * k + 0.2 * k * k * 0.1, 12.2 + k * 1.6, -0.15 * k, 1.1 + k * 0.35, 0.8, 1.1 + k * 0.35, k < 2 ? '#8a8682' : '#b8b4b0', TILE.white, 0.25, k);
  // the press house, up against the chimney
  A.box(5.0, -0.4, 0.4, 5.2, 0.7, 5.6, '#7a7068', TILE.stone); A.box(5.0, 0.3, 0.4, 4.8, 2.7, 5.2, WL, TILE.white); A.gable(5.0, 3.0, 0.4, 5.5, 1.9, 5.9, '#a8382c', TILE.roof, WL);
  for (const sx of [-1, 1]) A.box(5.0 + sx * 2.35, 0.3, 3.0, 0.3, 2.7, 0.2, '#6a4a34', TILE.bark); A.box(5.0, 2.85, 3.02, 5.0, 0.22, 0.2, '#6a4a34', TILE.bark);
  A.box(4.3, 0.3, 3.03, 1.5, 2.0, 0.12, '#4a3428', TILE.planks); A.box(6.35, 1.0, 3.02, 1.2, 1.0, 0.08, '#6a4a34', TILE.bark);
  const Wn = mk(); Wn.box(6.35, y + 1.12, 3.08, 0.95, 0.76, 0.08, '#ffc870', TILE.glow); st(Wn, () => true, mats.glow);
  A.box(0, 0.2, 2.75, 1.2, 1.8, 0.2, '#241c20', TILE.stone); A.box(0, 2.0, 2.72, 1.6, 0.3, 0.3, '#6a3428', TILE.stone);   // the fire door
  const Lm = mk(); for (const k of [0.95, 0.8, 0.6]) Lm.box(-3.6, y + 0.35, 1.2, k, 1.55, k, '#1c5cff', TILE.white); st(Lm, () => true, mats.glow);   // the steady blue lamp: additive, so the night does not dim it; its material is amber, so the blue is laid on three times
  A.box(-3.6, 0, 1.2, 1.2, 0.3, 1.2, DK, TILE.stone); A.box(-3.6, 1.95, 1.2, 1.2, 0.2, 1.2, DK, TILE.stone);
  const Dr = mk(); for (const x of [-1.5, 1.5]) Dr.box(x, y, 2.85, 0.9, 1.5, 0.14, '#241c20', TILE.stone); st(Dr, (i) => i.gctx.seen && i.gctx.seen['CL-L1-a'] !== undefined);   // two seaward doors, once the clue is seen
  // the beam press and its vat
  for (const x of [-7.4, -5.0]) A.box(x, -0.3, -1.2, 0.4, 3.6, 0.4, '#5a4030', TILE.bark); A.box(-6.2, 3.1, -1.2, 3.4, 0.45, 0.5, '#6a4a34', TILE.bark);
  A.cyl(-6.2, 1.4, -1.2, 0.2, 0.2, 1.8, 6, '#3a3632', TILE.stone, false); A.cyl(-6.2, 0.9, -1.2, 1.0, 1.0, 0.4, 8, '#5a4030', TILE.planks, true); A.cyl(-6.2, -0.2, -1.2, 1.25, 1.35, 1.0, 8, '#7a5a3a', TILE.planks, true); A.cyl(-6.2, 0.74, -1.2, 1.15, 1.15, 0.1, 8, '#1c181a', TILE.white, true);
  A.pop();
  for (const [x, z, s] of [[-3.2, 5.2, 1.1], [-4.4, 5.6, 1], [-3.7, 6.4, 0.9], [8.4, 4.4, 1], [2.6, 5.0, 1]]) h.barrel(A, x, at(x, z) - 0.05, z, s);
  for (let i = 0; i < 5; i++) { const z = 7.2 + i * 1.05; A.box(0.2, 1.05 - i * 0.03, z, 2.4, 0.16, 0.95, i % 2 ? '#6a5240' : '#7a5e48', TILE.planks); if (i % 2 === 0) for (const x of [-0.9, 1.3]) A.box(x, -0.8, z, 0.24, 2.2, 0.24, '#4a3828', TILE.bark); }   // the plank landing
  for (const [x, z, w] of [[-5.6, 1.4, 1.6], [-4.0, 3.4, 1.0], [0.4, 5.6, 1.3]]) { A.push(x, at(x, z) + 0.02, z, x); A.box(0, 0, 0, w, 0.05, w * 0.6, '#1e1a1c', TILE.white); A.pop(); }   // oil, spilt long ago
}

/** Ilse's Rock: slabs of grey stone leaning up behind her and over her fire. Teo's Sandbar: a lean-to of driftwood and old sail with the same lean */
export function buildShelter(d, A, at) {
  const c = Math.cos(1.0), s = Math.sin(1.0);
  if (d.lm === 'ilse') {
    const G = ['#8e8884', '#7a7472', '#a09a92', '#6c6664'];
    for (const [u, v, h, w, lean, turn] of [[-3.6, 0.3, 6.4, 2.5, 0.42, 0.3], [-3.9, -2.9, 4.2, 2.3, 0.3, -0.5], [-4.3, 3.0, 3.0, 2.2, 0.2, 0.7], [-5.6, 0.6, 2.4, 2.4, -0.15, 0]]) {   // u: toward the water she looks at; v: along
      const x = c * u - s * v, z = s * u + c * v, y0 = at(x, z) - 1.0;   // slabs, wide and thin, leaning out over her
      A.push(x, y0, z, -1.0 + turn * 0.4, 0.62, 1, 1.25, 0, -lean); let y = 0, ww = w; for (let k = 0; k < 4; k++) { const hh = (h + 1) * [0.32, 0.28, 0.24, 0.16][k], nx = ww * [0.88, 0.8, 0.66, 0.3][k]; A.cyl(0, y, 0, ww * 0.8, nx * 0.8, hh + 0.03, 5, G[(k + Math.round(h)) % 4], TILE.white, true); y += hh; ww = nx; } A.pop();
    }
    return;
  }
  const u = 0.9, p = [c * u, s * u], y = at(p[0], p[1]);
  A.push(p[0], y, p[1], Math.PI / 2 - 1.0);   // local +z looks the way he looks
  for (const x of [-1.5, 0.1, 1.6]) { A.push(x, -0.1, -1.7, 0, 1, 1, 1, 0.98 + x * 0.05); A.cyl(0, 0, 0, 0.1, 0.07, 3.6 + x * 0.2, 4, '#a89880', TILE.bark, false); A.pop(); }   // three poles leaning on a bar, as her stones lean
  for (const x of [-1.4, 1.5]) A.cyl(x, -0.3, 0.85, 0.09, 0.07, 2.2, 4, '#9a8a72', TILE.bark, false);
  A.box(0, 1.8, 0.9, 3.6, 0.13, 0.13, '#b0a08a', TILE.bark);
  for (const [x0, x1, z0, y0, c1] of [[-1.75, -0.5, -1.5, 0.15, '#d8ccb0'], [-0.5, 0.7, -1.5, 0.15, '#c07a52'], [0.7, 1.75, -0.7, 0.72, '#d0c2a2']]) A.quad([x0, 1.96, 0.95], [x1, 1.92, 0.95], [x1, y0 + 0.05, z0], [x0, y0, z0], c1, TILE.sail);   // an old sail, patched, one end torn short
  A.box(-1.0, 0, 0.3, 0.9, 0.12, 1.7, '#8a6a4a', TILE.rope);   // a mat
  A.push(2.5, -0.2, -0.9, 0, 1, 1, 1, 0.05, -0.09); A.cyl(0, 0, 0, 0.17, 0.11, 6.6, 5, '#b8a88c', TILE.bark, false); A.box(0.1, 5.2, 0, 1.9, 0.13, 0.13, '#a89880', TILE.bark);   // a mast of driftwood, to find him by
  A.quad([-0.75, 5.2, 0.08], [0.95, 5.2, 0.08], [0.8, 3.7, 0.2], [-0.6, 4.0, 0.2], '#c8603c', TILE.white); A.quad([0.95, 5.2, 0.06], [-0.75, 5.2, 0.06], [-0.6, 4.0, 0.18], [0.8, 3.7, 0.18], '#c8603c', TILE.white); A.pop();   // a rust-red cloth on it
  A.pop();
}

/** the Customs Pier: a long grey pier on posts above the sand, the hut with its white-grey roof, the flag, the ledger desk */
export function buildCustoms(d, A, st, mk) {
  const y = 2.05, G = ['#7e7e7c', '#8a8a86', '#747472'];
  for (let i = 0; i < 14; i++) A.box(-10.4 + i * 1.5, y, 0, 1.42, 0.2, 2.6, G[(i * 2) % 3], TILE.planks);
  for (const z of [-1.15, 1.15]) A.box(-0.65, y - 0.24, z, 21, 0.24, 0.2, '#5a5a5c', TILE.bark);
  for (let i = 0; i < 6; i++) for (const z of [-1.1, 1.1]) A.box(-10 + i * 3.7, -1.2, z, 0.28, 3.3, 0.28, '#5a5a5c', TILE.bark);
  for (let i = 0; i < 5; i++) A.box(-10 + i * 3.1, y + 0.2, -1.2, 0.14, 0.95, 0.14, '#6a6a6a', TILE.bark); A.box(-3.8, y + 1.08, -1.2, 12.7, 0.1, 0.12, '#8a8a86', TILE.planks);
  A.box(7.6, y + 0.2, 0, 3.6, 2.3, 3.0, '#a4a49e', TILE.white); A.box(7.6, y + 0.2, 0, 3.75, 0.4, 3.15, '#6e6e6c', TILE.stone); A.gable(7.6, y + 2.5, 0, 4.2, 1.2, 3.5, '#d8d8d4', TILE.roof, '#a4a49e');
  A.box(5.76, y + 0.2, 0.3, 0.1, 1.7, 0.9, '#3a3a44', TILE.planks); A.box(7.6, y + 1.1, 1.53, 0.9, 0.8, 0.08, '#2a2a34', TILE.white); for (const o of [-0.65, 0.65]) A.box(7.6 + o, y + 1.1, 1.56, 0.36, 0.8, 0.06, '#4a5a7a', TILE.planks);
  A.cyl(-9.0, y + 0.2, -0.95, 0.1, 0.08, 5, 5, '#6a4a30', TILE.bark); A.box(-8.3, y + 4.3, -0.95, 1.4, 0.8, 0.05, '#3a62c8', TILE.white, TILE.white, '#3a3a48');
  A.box(4.0, y + 0.2, 0.6, 1.3, 0.75, 0.8, '#8a6a48', TILE.planks); A.box(3.9, y + 0.95, 0.6, 0.55, 0.06, 0.42, '#f0ece4', TILE.white); for (const x of [3.55, 4.45]) A.cyl(x, y + 0.95, 0.6, 0.12, 0.1, 0.14, 6, '#f0ece4', TILE.white);   // the ledger, open
  A.box(-10.0, y + 0.2, 0.9, 0.14, 2.4, 0.14, '#4a4a50', TILE.stone); A.box(-10.0, y + 3.1, 0.9, 0.5, 0.1, 0.5, '#4a4a50', TILE.stone);
  const L = mk(); L.cyl(-10.0, y + 2.6, 0.9, 0.28, 0.28, 0.5, 6, '#ffd060', TILE.glow, false); st(L, (i) => i.tod && i.tod.night > 0.45);
  for (let i = 0; i < 4; i++) A.box(1.2, y - 0.5 - i * 0.42, 1.6 + i * 0.5, 1.6, 0.16, 0.55, G[i % 3], TILE.planks);   // steps down to the sand
}
