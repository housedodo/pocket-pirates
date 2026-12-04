// The dug-out chest as it lies on the island afterwards, low poly (world.js IslandMesh, `d.marker`). The same three makes as the
// dig screen's reveal (chestart.js): look 0 oak and brass, 1 iron frame, 2 flaking paint; chosen per isle by the same seed
// (`chestLook(d)`), so the chest you saw come up out of the sand is the one left on the beach. Each is sunk and crooked, with its own wear:
// studs missing, a hole through a plank, a corner broken away, barnacles, weed, sand banked against it. Open, because it was just dug.
// The lid is a faceted barrel hinged at the back (an arc of slabs in the YZ plane, closed by two fans), so it can stand open.
import { TILE } from './textures.js';
import { mulberry32, hash2 } from './util.js';

export const chestLook = (d) => Math.abs(hash2(d.seed, 53, 9)) % 3;
const W = 1.5, D = 0.92, H = 0.64, SINK = 0.14, LIDH = 0.5, SEG = 6;
const PAL = [
  { wood: '#c08070', strap: '#3a1a14', metal: '#e0b848', edge: '#2a110c', rim: '#7a4a36' },
  { wood: '#ffffff', strap: '#8a3a28', metal: '#5a6068', edge: '#26292d', rim: '#b8885a' },
  { wood: '#e0d0b8', strap: '#5a5e62', metal: '#6a6e72', edge: '#2a2e32', rim: '#c8b088' },
];
/** arc point k of the lid, in the lid's own frame (hinge at the origin, front toward +z) */
const arc = (k, s = 1) => { const t = -Math.PI / 2 + (k / SEG) * Math.PI; return [D / 2 + (D / 2) * Math.sin(t) * s, LIDH * Math.cos(t) * s]; };

/** b: Builder; (x, y, z) the chest's place; ry its heading; look 0..2; seed the isle's; open: the lid stands up */
export function chestModel(b, x, y, z, ry, look, seed, open = true) {
  look = ((look % 3) + 3) % 3;
  const r = mulberry32(seed * 131 + look * 977 + 11), P = PAL[look], tile = TILE.planks;
  b.push(x, y, z, ry, 1.3, 1.3, 1.3, (r() - 0.5) * 0.1, (r() - 0.5) * 0.12);   // sunk and crooked (a little over life size, so it reads from the water)
  b.push(0, -SINK, 0);
  const front = D / 2 + 0.012;
  // ---- the body
  b.box(0, 0, 0, W, H, D, P.wood, tile, tile, open ? '#2a1a10' : P.wood);
  b.box(0, H - 0.03, 0, W + 0.03, 0.09, D + 0.03, P.rim, tile);   // the lip
  if (look === 0) {
    for (const sx of [-0.46, 0.46]) { b.box(sx, 0, 0, 0.22, H, D + 0.06, P.strap, TILE.white); for (let j = 0; j < 3; j++) { if (r() < 0.18) continue; b.box(sx, 0.1 + j * 0.2, front + 0.045, 0.1, 0.1, 0.05, P.metal, TILE.white); } }   // two straps, studs (some gone)
    b.box(0, 0, 0, W + 0.04, 0.1, D + 0.04, P.strap, TILE.white);   // foot band
    b.box(0, H - 0.3, front + 0.02, 0.22, 0.26, 0.06, P.metal, TILE.white); b.box(0, H - 0.2, front + 0.06, 0.07, 0.1, 0.03, P.edge, TILE.white);   // brass latch
    for (const sx of [-1, 1]) { b.box(sx * (W / 2 + 0.03), 0.2, 0, 0.05, 0.2, 0.2, P.metal, TILE.white); b.box(sx * (W / 2 + 0.06), 0.08, 0, 0.03, 0.14, 0.03, P.metal, TILE.white); b.box(sx * (W / 2 + 0.06), 0.08, 0.06, 0.03, 0.03, 0.12, P.metal, TILE.white); b.box(sx * (W / 2 + 0.06), 0.08, -0.06, 0.03, 0.03, 0.12, P.metal, TILE.white); }   // the lion-ring handles at the ends
  } else if (look === 1) {
    for (const sx of [-1, 1]) for (const sz of [-1, 1]) b.box(sx * (W / 2 - 0.045), 0, sz * (D / 2 - 0.045), 0.11, H, 0.11, P.metal, TILE.white);   // iron frame: posts, rails
    for (const sz of [-1, 1]) { b.box(0, H - 0.1, sz * (D / 2 + 0.01), W, 0.1, 0.05, P.metal, TILE.white); b.box(0, 0, sz * (D / 2 + 0.01), W, 0.1, 0.05, P.metal, TILE.white); }
    b.box(0, 0.16, front + 0.03, 0.2, 0.23, 0.07, P.metal, TILE.white); b.box(0, 0.19, front + 0.075, 0.06, 0.1, 0.03, '#0a0a0c', TILE.white);   // the padlock
    for (const sx of [-0.07, 0.07]) b.box(sx, 0.34, front + 0.03, 0.03, 0.14, 0.03, '#8a9096', TILE.white); b.box(0, 0.47, front + 0.03, 0.17, 0.03, 0.03, '#8a9096', TILE.white);   // its shackle
    for (let n = 0; n < 4; n++) b.box(-0.6 + r() * 1.2, 0.05, front + 0.012, 0.03, 0.12 + r() * 0.16, 0.01, '#8a4a22', TILE.white);   // rust running down the front
    b.box(-0.4, 0.2, front + 0.01, 0.1, 0.12, 0.02, '#0e0a08', TILE.white);   // a rotted knot-hole
  } else {
    for (let n = 0; n < 7; n++) { const pw = 0.18 + r() * 0.3, ph = 0.1 + r() * 0.2; b.box(-W / 2 + 0.2 + r() * (W - 0.5), 0.06 + r() * (H - 0.3), front + 0.004, pw, ph, 0.012, r() < 0.6 ? '#8a3228' : '#7a2a24', TILE.white); }   // red paint, flaking
    for (const sx of [-1, 1]) b.box(sx * (W / 2 - 0.06), 0, 0, 0.14, H, D + 0.04, P.metal, TILE.white);   // heavy iron ends
    b.box(0, 0, 0, W + 0.04, 0.12, D + 0.04, P.metal, TILE.white); b.box(0, H - 0.1, 0, W + 0.04, 0.1, D + 0.04, P.metal, TILE.white);
    b.box(0, H - 0.34, front + 0.03, 0.26, 0.28, 0.06, P.metal, TILE.white); b.box(0, H - 0.26, front + 0.065, 0.06, 0.12, 0.03, '#101012', TILE.white);
    b.box(W / 2 - 0.28, -0.01, front + 0.015, 0.34, 0.26, 0.05, '#1a1008', TILE.white); b.box(W / 2 - 0.42, 0.18, front + 0.02, 0.1, 0.08, 0.03, '#d8c8a0', TILE.white);   // a corner broken away, a splinter
  }
  // ---- the lid: an arc of slabs hinged at the back, standing open or lying shut
  b.push(0, H - 0.06, -D / 2, 0, 1, 1, 1, open ? -1.75 : 0, 0);
  const seg = (k, s, w, th, cx, col, tl) => {
    const [z0, y0] = arc(k, s), [z1, y1] = arc(k + 1, s), len = Math.hypot(z1 - z0, y1 - y0), ang = Math.atan2(y1 - y0, z1 - z0);
    b.push(cx, (y0 + y1) / 2 - th / 2 * Math.cos(ang), (z0 + z1) / 2 + th / 2 * Math.sin(ang), 0, 1, 1, 1, -ang, 0);
    b.box(0, 0, 0, w, th, len + 0.03, col, tl); b.pop();
  };
  for (let k = 0; k < SEG; k++) seg(k, 1, W, 0.08, 0, P.wood, tile);
  b.doubleSided = true;
  for (const sx of [-1, 1]) for (let k = 0; k < SEG; k++) { const a = arc(k), c = arc(k + 1), ex = sx * (W / 2 - 0.005); b.tri([ex, 0, D / 2], [ex, a[1], a[0]], [ex, c[1], c[0]], P.wood, tile); }   // the ends
  b.doubleSided = false;
  if (look === 0) {
    for (const sx of [-0.46, 0.46]) for (let k = 0; k < SEG; k++) seg(k, 1.04, 0.22, 0.07, sx, P.strap, TILE.white);
    for (let k = 1; k < SEG; k += 2) for (const sx of [-0.46, 0.46]) { const [zz, yy] = arc(k, 1.07); if (r() > 0.2) b.box(sx, yy, zz, 0.07, 0.05, 0.07, P.metal, TILE.white); }
  } else if (look === 1) {
    for (const sx of [-0.62, 0.62]) for (let k = 0; k < SEG; k++) seg(k, 1.04, 0.1, 0.06, sx, P.metal, TILE.white);
    for (let k = 0; k < SEG; k++) seg(k, 1.03, 0.2, 0.05, 0, P.strap, TILE.white);   // leather over the lid
    b.box(0, 0.05, D - 0.02, 0.06, 0.22, 0.03, '#8a9096', TILE.white);
  } else {
    for (let k = 0; k < SEG; k++) seg(k, 1.04, 0.3, 0.06, 0, P.metal, TILE.white);   // the heavy hasp
    for (let n = 0; n < 5; n++) { const k = Math.floor(r() * SEG), [zz, yy] = arc(k + 0.5, 1.02); b.box(-0.65 + r() * 1.3, yy, zz, 0.18 + r() * 0.2, 0.025, 0.2, r() < 0.5 ? '#3a5a3a' : '#7a2a24', TILE.white); }   // verdigris and paint
    const [hz, hy] = arc(SEG - 0.4, 1.06); b.box(0, hy - 0.02, hz, 0.12, 0.05, 0.12, '#b8862c', TILE.white); b.box(0, hy + 0.02, hz + 0.02, 0.04, 0.04, 0.04, '#b82a2a', TILE.white);
  }
  b.pop();   // the lid
  // ---- open: the inside, the coin and a small glow (it was just dug)
  if (open) {
    b.blob(0, H - 0.1, 0, 0.6, 0.16, 0.3, '#c9962a', TILE.white, 0.18, seed + 3);   // the heap, then coins on it
    for (let n = 0; n < 16; n++) {
      const cx = (r() - 0.5) * 1.0, cz = (r() - 0.5) * 0.42, cy = H + 0.02 + (1 - Math.abs(cx) / 0.5) * 0.1 + r() * 0.03;
      b.push(cx, cy, cz, r() * 3, 1, 1, 1, (r() - 0.5) * 0.9, (r() - 0.5) * 0.9); b.cyl(0, 0, 0, 0.075, 0.075, 0.03, 6, n % 3 === 0 ? '#fff0a0' : n % 3 === 1 ? '#ffd23a' : '#e8b830', TILE.white); b.pop();
    }
    b.blob(0, H + 0.1, 0, 0.26, 0.05, 0.15, '#ffffff', TILE.glow, 0.15, 3);
  }
  // ---- wear: barnacles, weed, sand banked against it
  for (let n = 0; n < 5; n++) { const sx = (r() - 0.5) * (W - 0.2); b.blob(sx, 0.08 + r() * 0.1, front + 0.01, 0.045, 0.035, 0.03, '#d8d0b4', TILE.white, 0.2, n + seed); }
  if (r() < 0.8) for (let n = 0; n < 3; n++) b.box(W / 2 - 0.2 - n * 0.06, -0.02, front + 0.01 + n * 0.005, 0.03, 0.2 + r() * 0.12, 0.01, n % 2 ? '#2e4a24' : '#44683a', TILE.white);
  b.pop();   // the sink
  b.blob(-W / 2 - 0.15, -0.2, 0.1, 0.6, 0.2, 0.5, '#dcc588', TILE.white, 0.2, seed + 9); b.blob(W / 2 + 0.1, -0.2, front, 0.55, 0.18, 0.42, '#dcc588', TILE.white, 0.2, seed + 13);
  b.pop();
}
