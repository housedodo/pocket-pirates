// The dug-out chest as it lies on the island afterwards, low poly (world.js IslandMesh, `d.marker`). The same seven makes as the
// dig screen's reveal (chestart.js), chosen per isle by the same seed (`chestLook(d)`), so the chest you saw come up out of the sand is
// the one left on the beach:
//   0 oak and brass    1 iron frame       2 flaking paint      (barrel lids)
//   3 tarred sea chest 4 iron strongbox   5 driftwood crate    (flat lids)
//   6 faded blue coffer                                        (barrel lid)
// Each is sunk and crooked, with its own wear: studs missing, a hole through a plank, a corner broken away, barnacles, weed, sand
// banked against it. Open, because it was just dug. A barrel lid is an arc of slabs in the YZ plane closed by two fans; both kinds
// are hinged at the back, so the lid can stand open.
import { TILE } from './textures.js';
import { mulberry32, hash2 } from './util.js';
import { LOOKS } from './chestart.js';

export const chestLook = (d) => Math.abs(hash2(d.seed, 53, 9)) % LOOKS;
export const SCALE = 0.85;   // a little under life size next to the palms
const W = 1.5, D = 0.92, H = 0.64, SINK = 0.14, LIDH = 0.5, SEG = 6, FLAT = new Set([3, 4, 5]), FH = 0.15;
const PAL = [
  { wood: '#c08070', strap: '#3a1a14', metal: '#e0b848', rim: '#7a4a36' },
  { wood: '#ffffff', strap: '#8a3a28', metal: '#5a6068', rim: '#b8885a' },
  { wood: '#e0d0b8', strap: '#5a5e62', metal: '#6a6e72', rim: '#c8b088' },
  { wood: '#8e7e6c', strap: '#b09a64', metal: '#2a2a30', rim: '#6a5c4c' },
  { wood: '#4a5058', strap: '#2e3238', metal: '#8a6a3a', rim: '#5c636c' },
  { wood: '#a8a090', strap: '#a89060', metal: '#2a2218', rim: '#8a8478' },
  { wood: '#5b7ca4', strap: '#2a3c58', metal: '#d8b040', rim: '#4a6a90' },
];
/** arc point k of a barrel lid, in the lid's own frame (hinge at the origin, front toward +z) */
const arc = (k, s = 1) => { const t = -Math.PI / 2 + (k / SEG) * Math.PI; return [D / 2 + (D / 2) * Math.sin(t) * s, LIDH * Math.cos(t) * s]; };

/** b: Builder; (x, y, z) the chest's place; ry its heading; look 0..6; seed the isle's; open: the lid stands up */
export function chestModel(b, x, y, z, ry, look, seed, open = true) {
  look = ((look % LOOKS) + LOOKS) % LOOKS;
  const r = mulberry32(seed * 131 + look * 977 + 11), P = PAL[look], tile = look <= 3 ? TILE.planks : TILE.white, flat = FLAT.has(look);
  const box = (...a) => b.box(...a), K = TILE.white, front = D / 2 + 0.012;
  b.push(x, y, z, ry, SCALE, SCALE, SCALE, (r() - 0.5) * 0.1, (r() - 0.5) * 0.12);   // sunk and crooked
  b.push(0, -SINK, 0);
  // ---- the body
  if (look === 5) {   // boards laid one on another, none quite alike; one gone on the left
    const cols = ['#b0a898', '#9a9488', '#c0b8a8', '#8a8478', '#a8a090'], h = H / 5;
    for (let i = 0; i < 5; i++) { const gap = i === 1; box(gap ? 0.35 : 0, i * h, 0, gap ? W * 0.55 : W * (0.97 + r() * 0.03), h - 0.012, D, cols[i], K); for (const sx of [-0.62, 0.62]) box(sx, i * h + h * 0.4, front + 0.01, 0.035, 0.035, 0.02, '#1a1a1c', K); }
    box(-0.34, h, 0, 0.8, h - 0.012, D * 0.55, '#1a1410', K);   // the dark where the board is gone
    for (const sx of [-0.5, 0.5]) { box(sx, 0, 0, 0.08, H + 0.02, D + 0.035, P.strap, K); box(sx, 0.2, front + 0.025, 0.08, 0.04, 0.02, '#8a7448', K); box(sx, 0.4, front + 0.025, 0.08, 0.04, 0.02, '#8a7448', K); }   // rope lashings
  } else {
    box(0, 0, 0, W, H, D, P.wood, tile, tile, open ? '#2a1a10' : P.wood);
    box(0, H - 0.03, 0, W + 0.03, 0.09, D + 0.03, P.rim, tile);   // the lip
  }
  if (look === 0) {
    for (const sx of [-0.46, 0.46]) { box(sx, 0, 0, 0.22, H, D + 0.06, P.strap, K); for (let j = 0; j < 3; j++) { if (r() < 0.18) continue; box(sx, 0.1 + j * 0.2, front + 0.045, 0.1, 0.1, 0.05, P.metal, K); } }   // two straps, studs (some gone)
    box(0, 0, 0, W + 0.04, 0.1, D + 0.04, P.strap, K);   // foot band
    box(0, H - 0.3, front + 0.02, 0.22, 0.26, 0.06, P.metal, K); box(0, H - 0.2, front + 0.06, 0.07, 0.1, 0.03, '#1a0c08', K);   // brass latch
    for (const sx of [-1, 1]) { box(sx * (W / 2 + 0.03), 0.2, 0, 0.05, 0.2, 0.2, P.metal, K); box(sx * (W / 2 + 0.06), 0.08, 0, 0.03, 0.14, 0.03, P.metal, K); box(sx * (W / 2 + 0.06), 0.08, 0.06, 0.03, 0.03, 0.12, P.metal, K); box(sx * (W / 2 + 0.06), 0.08, -0.06, 0.03, 0.03, 0.12, P.metal, K); }   // lion-ring handles at the ends
  } else if (look === 1) {
    for (const sx of [-1, 1]) for (const sz of [-1, 1]) box(sx * (W / 2 - 0.045), 0, sz * (D / 2 - 0.045), 0.11, H, 0.11, P.metal, K);   // iron frame: posts, rails
    for (const sz of [-1, 1]) { box(0, H - 0.1, sz * (D / 2 + 0.01), W, 0.1, 0.05, P.metal, K); box(0, 0, sz * (D / 2 + 0.01), W, 0.1, 0.05, P.metal, K); }
    box(0, 0.16, front + 0.03, 0.2, 0.23, 0.07, P.metal, K); box(0, 0.19, front + 0.075, 0.06, 0.1, 0.03, '#0a0a0c', K);   // the padlock
    for (const sx of [-0.07, 0.07]) box(sx, 0.34, front + 0.03, 0.03, 0.14, 0.03, '#8a9096', K); box(0, 0.47, front + 0.03, 0.17, 0.03, 0.03, '#8a9096', K);   // its shackle
    for (let n = 0; n < 4; n++) box(-0.6 + r() * 1.2, 0.05, front + 0.012, 0.03, 0.12 + r() * 0.16, 0.01, '#8a4a22', K);   // rust running down the front
    box(-0.4, 0.2, front + 0.01, 0.1, 0.12, 0.02, '#0e0a08', K);   // a rotted knot-hole
  } else if (look === 2) {
    for (let n = 0; n < 7; n++) { const pw = 0.18 + r() * 0.3, ph = 0.1 + r() * 0.2; box(-W / 2 + 0.2 + r() * (W - 0.5), 0.06 + r() * (H - 0.3), front + 0.004, pw, ph, 0.012, r() < 0.6 ? '#8a3228' : '#7a2a24', K); }   // red paint, flaking
    for (const sx of [-1, 1]) box(sx * (W / 2 - 0.06), 0, 0, 0.14, H, D + 0.04, P.metal, K);   // heavy iron ends
    box(0, 0, 0, W + 0.04, 0.12, D + 0.04, P.metal, K); box(0, H - 0.1, 0, W + 0.04, 0.1, D + 0.04, P.metal, K);
    box(0, H - 0.34, front + 0.03, 0.26, 0.28, 0.06, P.metal, K); box(0, H - 0.26, front + 0.065, 0.06, 0.12, 0.03, '#101012', K);
    box(W / 2 - 0.28, -0.01, front + 0.015, 0.34, 0.26, 0.05, '#1a1008', K); box(W / 2 - 0.42, 0.18, front + 0.02, 0.1, 0.08, 0.03, '#d8c8a0', K);   // a corner broken away, a splinter
  } else if (look === 3) {   // a seaman's chest: tar, rope handles at the ends, faded marks, a hasp
    box(0, 0.12, 0, W + 0.04, 0.06, D + 0.04, P.strap, K);
    for (const sx of [-1, 1]) { const ex = sx * (W / 2 + 0.04); for (const sz of [-0.14, 0.14]) box(ex, 0.3, sz, 0.04, 0.16, 0.04, P.strap, K); box(ex, 0.44, 0, 0.04, 0.04, 0.32, P.strap, K); }   // rope beckets
    box(0, 0.4, front + 0.008, 0.7, 0.05, 0.01, '#c8c0b0', K); box(0.04, 0.3, front + 0.008, 0.5, 0.05, 0.01, '#b0a898', K); box(-0.04, 0.2, front + 0.008, 0.28, 0.03, 0.01, '#b0a898', K);   // faded paint bands where a mark was
    box(0, H - 0.26, front + 0.02, 0.07, 0.08, 0.04, P.metal, K);   // the staple
    for (let n = 0; n < 4; n++) box(-0.6 + r() * 1.2, 0.1 + r() * 0.35, front + 0.006, 0.12 + r() * 0.15, 0.06, 0.01, '#c0b8a8', K);   // salt crust
    for (let n = 0; n < 3; n++) box(-0.6 + r() * 1.2, H - 0.2 - r() * 0.15, front + 0.006, 0.03, 0.14 + r() * 0.12, 0.01, '#16120e', K);   // tar runs
  } else if (look === 4) {   // a strongbox: plate, rivets, a big lock gone green
    for (const y0 of [0.2, 0.42]) box(0, y0, 0, W + 0.02, 0.04, D + 0.02, P.rim, K);
    for (const sx of [-1, 1]) for (const sz of [-1, 1]) box(sx * (W / 2 - 0.06), 0, sz * (D / 2 - 0.06), 0.15, H, 0.15, P.strap, K);
    for (const y0 of [0.08, 0.54]) for (let i = -5; i <= 5; i++) box(i * 0.12, y0, front + 0.01, 0.04, 0.04, 0.02, '#8a9096', K);   // rivets
    box(0, 0.2, front + 0.03, 0.32, 0.32, 0.06, P.metal, K); box(0.09, 0.32, front + 0.065, 0.11, 0.09, 0.01, '#3f7a6c', K); box(0, 0.2, front + 0.065, 0.04, 0.1, 0.01, '#0a0a0c', K);   // the lock and its verdigris
    for (let n = 0; n < 4; n++) box(-0.65 + r() * 1.3, 0.04, front + 0.014, 0.04, 0.12 + r() * 0.18, 0.01, '#8a4a22', K);
  } else if (look === 6) {   // a coffer: faded blue paint, brass corners and band, a small lock
    for (const sx of [-0.5, -0.17, 0.17, 0.5]) box(sx, 0, front + 0.004, 0.02, H, 0.012, P.strap, K);
    for (let n = 0; n < 5; n++) box(-0.65 + r() * 1.3, 0.04 + r() * (H - 0.2), front + 0.008, 0.1 + r() * 0.2, 0.06 + r() * 0.1, 0.012, '#b08850', K);   // paint chipped to the wood
    for (const sx of [-1, 1]) for (const y0 of [0, H - 0.16]) box(sx * (W / 2 - 0.07), y0, front + 0.01, 0.16, 0.16, 0.03, P.metal, K);
    box(0, H - 0.12, front + 0.015, W, 0.05, 0.02, P.metal, K); box(0, 0.06, front + 0.015, W, 0.05, 0.02, P.metal, K);
    box(0, H - 0.34, front + 0.03, 0.16, 0.2, 0.05, P.metal, K); box(0, H - 0.28, front + 0.058, 0.03, 0.07, 0.01, '#1a1008', K);
  }
  // ---- the lid: hinged at the back, standing open or lying shut
  b.push(0, H - 0.06, -D / 2, 0, 1, 1, 1, open ? -1.75 : 0, 0);
  const seg = (k, s, w, th, cx, col, tl) => {
    const [z0, y0] = arc(k, s), [z1, y1] = arc(k + 1, s), len = Math.hypot(z1 - z0, y1 - y0), ang = Math.atan2(y1 - y0, z1 - z0);
    b.push(cx, (y0 + y1) / 2 - th / 2 * Math.cos(ang), (z0 + z1) / 2 + th / 2 * Math.sin(ang), 0, 1, 1, 1, -ang, 0);
    box(0, 0, 0, w, th, len + 0.03, col, tl); b.pop();
  };
  if (flat) {
    if (look === 5) { for (let i = 0; i < 3; i++) { b.push(0, 0, D / 6 + i * D / 3, 0, 1, 1, 1, 0, i === 1 ? 0.06 : 0); box(0, 0, 0, W * (0.96 + r() * 0.04), FH, D / 3 - 0.012, ['#a8a090', '#b8b0a0', '#9a9488'][i], K); b.pop(); } for (const sx of [-0.5, 0.5]) box(sx, FH - 0.01, D / 2, 0.08, 0.025, D + 0.03, P.strap, K); }
    else { box(0, 0, D / 2, W + 0.02, FH, D, look === 4 ? '#454b54' : P.wood, tile); box(0, FH - 0.02, D / 2, W + 0.04, 0.04, D + 0.02, P.rim, tile); }
    if (look === 3) { box(0, 0.0, D + 0.01, 0.2, 0.2, 0.03, P.metal, K); box(0, 0.01, D + 0.03, 0.05, 0.07, 0.01, '#0a0a0c', K); for (const sx of [-0.5, 0.5]) box(sx, FH - 0.01, D / 2, 0.1, 0.03, D + 0.03, P.strap, K); }
    if (look === 4) { for (const sx of [-1, 1]) box(sx * (W / 2 - 0.1), FH - 0.01, D / 2, 0.2, 0.03, D - 0.1, P.strap, K); for (let i = -4; i <= 4; i++) box(i * 0.14, FH, D - 0.08, 0.04, 0.03, 0.04, '#8a9096', K); }
  } else {
    for (let k = 0; k < SEG; k++) seg(k, 1, W, 0.08, 0, P.wood, tile);
    b.doubleSided = true;
    for (const sx of [-1, 1]) for (let k = 0; k < SEG; k++) { const a = arc(k), c = arc(k + 1), ex = sx * (W / 2 - 0.005); b.tri([ex, 0, D / 2], [ex, a[1], a[0]], [ex, c[1], c[0]], P.wood, tile); }   // the ends
    b.doubleSided = false;
    if (look === 0) {
      for (const sx of [-0.46, 0.46]) for (let k = 0; k < SEG; k++) seg(k, 1.04, 0.22, 0.07, sx, P.strap, K);
      for (let k = 1; k < SEG; k += 2) for (const sx of [-0.46, 0.46]) { const [zz, yy] = arc(k, 1.07); if (r() > 0.2) box(sx, yy, zz, 0.07, 0.05, 0.07, P.metal, K); }
    } else if (look === 1) {
      for (const sx of [-0.62, 0.62]) for (let k = 0; k < SEG; k++) seg(k, 1.04, 0.1, 0.06, sx, P.metal, K);
      for (let k = 0; k < SEG; k++) seg(k, 1.03, 0.2, 0.05, 0, P.strap, K);   // leather over the lid
      box(0, 0.05, D - 0.02, 0.06, 0.22, 0.03, '#8a9096', K);
    } else if (look === 2) {
      for (let k = 0; k < SEG; k++) seg(k, 1.04, 0.3, 0.06, 0, P.metal, K);   // the heavy hasp
      for (let n = 0; n < 5; n++) { const k = Math.floor(r() * SEG), [zz, yy] = arc(k + 0.5, 1.02); box(-0.65 + r() * 1.3, yy, zz, 0.18 + r() * 0.2, 0.025, 0.2, r() < 0.5 ? '#3a5a3a' : '#7a2a24', K); }   // verdigris and paint
      const [hz, hy] = arc(SEG - 0.4, 1.06); box(0, hy - 0.02, hz, 0.12, 0.05, 0.12, '#b8862c', K); box(0, hy + 0.02, hz + 0.02, 0.04, 0.04, 0.04, '#b82a2a', K);
    } else {
      for (let k = 0; k < SEG; k++) seg(k, 1.03, 0.14, 0.05, 0, P.metal, K);   // a brass strap over the lid
      for (let i = -3; i <= 3; i++) box(i * 0.2, 0.0, D + 0.01, 0.09, 0.07, 0.03, P.metal, K);   // the scalloped rim
      for (let n = 0; n < 4; n++) { const k = Math.floor(r() * SEG), [zz, yy] = arc(k + 0.5, 1.02); box(-0.6 + r() * 1.2, yy, zz, 0.14 + r() * 0.16, 0.025, 0.14, '#b08850', K); }
    }
  }
  b.pop();   // the lid
  // ---- open: the inside, the coin heap
  if (open) {
    b.blob(0, H - 0.1, 0, 0.6, 0.16, 0.3, '#c9962a', K, 0.18, seed + 3);
    for (let n = 0; n < 16; n++) {
      const cx = (r() - 0.5) * 1.0, cz = (r() - 0.5) * 0.42, cy = H + 0.02 + (1 - Math.abs(cx) / 0.5) * 0.1 + r() * 0.03;
      b.push(cx, cy, cz, r() * 3, 1, 1, 1, (r() - 0.5) * 0.9, (r() - 0.5) * 0.9); b.cyl(0, 0, 0, 0.075, 0.075, 0.03, 6, n % 3 === 0 ? '#fff0a0' : n % 3 === 1 ? '#ffd23a' : '#e8b830', K); b.pop();
    }
    b.blob(0, H + 0.1, 0, 0.26, 0.05, 0.15, '#ffffff', TILE.glow, 0.15, 3);
  }
  // ---- wear: barnacles, weed, sand banked against it
  for (let n = 0; n < 5; n++) { const sx = (r() - 0.5) * (W - 0.2); b.blob(sx, 0.08 + r() * 0.1, front + 0.01, 0.045, 0.035, 0.03, '#d8d0b4', K, 0.2, n + seed); }
  if (r() < 0.8) for (let n = 0; n < 3; n++) box(W / 2 - 0.2 - n * 0.06, -0.02, front + 0.01 + n * 0.005, 0.03, 0.2 + r() * 0.12, 0.01, n % 2 ? '#2e4a24' : '#44683a', K);
  b.pop();   // the sink
  b.blob(-W / 2 - 0.15, -0.2, 0.1, 0.6, 0.2, 0.5, '#dcc588', K, 0.2, seed + 9); b.blob(W / 2 + 0.1, -0.2, front, 0.55, 0.18, 0.42, '#dcc588', K, 0.2, seed + 13);
  b.pop();
}
