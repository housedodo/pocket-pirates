// The buried chest, painted in pixels for the dig screen's 3-second reveal (digging.js). Everything is procedural (RULES 24):
// three makes, so no two isles give the same chest, each painted once per dig with its own wear:
//   0  oak and brass   dark reddish planks, two straps studded with brass, lion-ring handles, a brass latch
//   1  iron frame      warm planks in an iron frame, leather over the lid, a padlock, rust running from the rivets
//   2  flaking paint   bare wood under peeling red paint, green on the lid, a heavy hasp, a chunk of the corner gone
// Each is damaged a little differently: a stud gone, a plank split, a chipped corner, barnacles, weed, sand in every seam,
// and the lower third dark with the water it has lain in. The lid is a separate sprite so it can open.
const BAY = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
export const CHEST_W = 76, BODY_H = 40, LID_H = 22, FACE_Y = 10, FACE_H = 28, LOOKS = 7;   // makes: 0 oak and brass, 1 iron frame, 2 flaking paint, 3 tarred sea chest, 4 iron strongbox, 5 driftwood crate, 6 faded blue coffer
const FLAT = new Set([3, 4, 5]);   // flat lids; the rest are barrels
export const lidHeight = (look) => FLAT.has(((look % LOOKS) + LOOKS) % LOOKS) ? 12 : LID_H;
function mulberry(a) { return () => { a |= 0; a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
function mk(w, h) { const c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d'); g.imageSmoothingEnabled = false; return [c, g]; }
const R = (g, x, y, w, h, c) => { g.fillStyle = c; g.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h)); };
const lidInset = (i, lh = LID_H) => { if (lh < LID_H) return i < 2 ? 2 - i : 0; const t = (LID_H - 1 - i) / (LID_H - 1); return Math.round(9 * (1 - Math.sqrt(Math.max(0, 1 - t * t)))); };   // the lid's round top: rows narrow toward the top

/** planks standing side by side, two tones dithered along a wavy grain, a seam between each and the odd knot */
function planks(g, x, y, w, h, p, r, seam = 11) {
  for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) {
    const k = Math.floor(i / seam), grain = Math.sin(i * 1.6 + k * 2.3 + Math.sin(j * 0.11 + k) * 2.4) * 0.5 + 0.5, d = BAY[((y + j) & 3) * 4 + ((x + i) & 3)] / 16;
    R(g, x + i, y + j, 1, 1, i % seam === 0 ? p.seam : grain + (d - 0.5) * 0.45 + (k % 2 ? 0.08 : -0.06) > 0.5 ? p.a : p.b);
  }
  for (let n = 0; n < Math.max(1, Math.round(w / 30)); n++) { const kx = x + 3 + Math.floor(r() * (w - 6)), ky = y + 3 + Math.floor(r() * (h - 6)); R(g, kx, ky, 3, 2, p.seam); R(g, kx + 1, ky, 1, 1, p.b); }
}
/** a vertical strap: body colour, a dark edge each side, a light one at the left, studs down it (some gone) */
function strap(g, x, y, w, h, c, r, studs) {
  R(g, x, y, w, h, c.s); R(g, x, y, 1, h, c.d); R(g, x + w - 1, y, 1, h, c.d); R(g, x + 1, y, 1, h, c.h);
  if (studs) for (let j = y + 4; j < y + h - 2; j += 8) {
    if (r() < 0.14) { R(g, x + Math.floor(w / 2) - 1, j, 2, 2, c.d); continue; }   // a stud gone: the hole
    R(g, x + Math.floor(w / 2) - 1, j, 3, 3, studs.b); R(g, x + Math.floor(w / 2) - 1, j, 2, 1, studs.h); R(g, x + Math.floor(w / 2) + 1, j + 2, 1, 1, studs.d);
  }
}
/** rust, or water, running down from a point */
function streak(g, x, y, len, col, r) { for (let j = 0; j < len; j++) if (r() < 1 - j / (len + 2)) R(g, x + (r() < 0.2 ? 1 : 0), y + j, 1, 1, col); }
/** a crack: a short random walk downward */
function crack(g, x, y, len, col, r) { for (let j = 0; j < len; j++) { R(g, x, y + j, 1, 1, col); x += r() < 0.3 ? (r() < 0.5 ? -1 : 1) : 0; } }
/** wear over whatever is opaque: chipped edges, scratches, the damp low down, sand in the seams */
function wear(g, w, h, r, o) {
  const d = g.getImageData(0, 0, w, h).data, solid = (x, y) => x >= 0 && y >= 0 && x < w && y < h && d[(y * w + x) * 4 + 3] > 0;
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    if (!solid(x, y)) continue;
    if ((!solid(x - 1, y) || !solid(x + 1, y) || !solid(x, y - 1) || !solid(x, y + 1)) && r() < 0.2) R(g, x, y, 1, 1, r() < 0.5 ? o.chip : o.dark);   // edge wear: bare wood and grime
    else if (r() < 0.006) R(g, x, y, 1, 1, o.chip);
    else if (r() < 0.02) R(g, x, y, 1, 1, o.dark);
  }
  for (let n = 0; n < 6; n++) { const x = 3 + Math.floor(r() * (w - 12)), y = 2 + Math.floor(r() * (h - 4)), l = 3 + Math.floor(r() * 6); for (let i = 0; i < l; i++) if (solid(x + i, y)) R(g, x + i, y, 1, 1, o.chip); }   // scratches
  if (o.lowStart != null) for (let y = o.lowStart; y < h; y++) for (let x = 0; x < w; x++) if (solid(x, y) && BAY[(y & 3) * 4 + (x & 3)] < Math.pow((y - o.lowStart) / (h - o.lowStart), 1.6) * 13) R(g, x, y, 1, 1, o.damp);   // lain in wet sand
  if (o.sand) for (let x = 0; x < w; x++) for (let y = 0; y < 3; y++) if (solid(x, y + o.sandTop) && r() < 0.5 - y * 0.17) R(g, x, y + o.sandTop, 1, 1, r() < 0.5 ? o.sand[0] : o.sand[1]);   // sand lodged on the top edge
}
function shells(g, x, y, r) { for (let i = 0; i < 5; i++) { const sx = x + Math.floor(r() * 9), sy = y + Math.floor(r() * 4); R(g, sx, sy, 2, 2, '#d8d0b4'); R(g, sx, sy, 1, 1, '#f4ecd8'); R(g, sx + 1, sy + 1, 1, 1, '#9a9078'); } }   // barnacles
function weed(g, x, y, r) { for (let i = 0; i < 4; i++) { const wx = x + i * 2; for (let j = 0; j < 4 + Math.floor(r() * 5); j++) R(g, wx + (j % 3 === 2 ? 1 : 0), y + j, 1, 1, j % 2 ? '#2e4a24' : '#44683a'); } }
function ring(g, x, y, c) { R(g, x + 1, y, 5, 1, c); R(g, x, y + 1, 1, 5, c); R(g, x + 6, y + 1, 1, 5, c); R(g, x + 1, y + 6, 5, 1, c); }

const PAL = [
  { planks: { a: '#6b3426', b: '#552a1e', seam: '#2e140e' }, strap: { s: '#43201a', d: '#2a110c', h: '#5e2e24' }, stud: { b: '#c9a03c', h: '#f0d070', d: '#7a5a1c' }, chip: '#a87a58', dark: '#2a1410', damp: '#241210', sand: ['#d8c088', '#b8a068'] },
  { planks: { a: '#a0703a', b: '#845a2c', seam: '#4a2e14' }, strap: { s: '#8a3a28', d: '#4a1c12', h: '#aa5038' }, stud: { b: '#6a7076', h: '#aab0b6', d: '#2a2e32' }, chip: '#d8b078', dark: '#3a2410', damp: '#3a2814', sand: ['#d8c088', '#b8a068'] },
  { planks: { a: '#9a7a52', b: '#7e6040', seam: '#3a2a18' }, strap: { s: '#5a5e62', d: '#2a2e32', h: '#8a9096' }, stud: { b: '#6a6e72', h: '#a8aeb4', d: '#2a2e32' }, chip: '#c8b088', dark: '#2e2216', damp: '#30261a', sand: ['#d8c088', '#b8a068'] },
  { planks: { a: '#35302a', b: '#27221e', seam: '#120e0c' }, strap: { s: '#b09a64', d: '#6a5a38', h: '#d0ba80' }, stud: { b: '#4a4a52', h: '#7a7a82', d: '#1a1a1e' }, chip: '#6a6054', dark: '#0c0a08', damp: '#161210', sand: ['#d8c088', '#b8a068'] },
  { planks: { a: '#4a5058', b: '#3c4249', seam: '#22262a' }, strap: { s: '#2e3238', d: '#1a1c20', h: '#5c636c' }, stud: { b: '#8a9096', h: '#b8bec4', d: '#2a2e32' }, chip: '#7a828a', dark: '#16181c', damp: '#1c2024', sand: ['#d8c088', '#b8a068'] },
  { planks: { a: '#a8a090', b: '#8a8478', seam: '#2a2620' }, strap: { s: '#a89060', d: '#6a5a38', h: '#d0ba80' }, stud: { b: '#2a2218', h: '#5a4a30', d: '#120e08' }, chip: '#d0c8b4', dark: '#2a2620', damp: '#3a342a', sand: ['#d8c088', '#b8a068'] },
  { planks: { a: '#46688a', b: '#3a5878', seam: '#1e2e44' }, strap: { s: '#c9a03c', d: '#7a5a1c', h: '#f0d070' }, stud: { b: '#c9a03c', h: '#f0d070', d: '#7a5a1c' }, chip: '#b08850', dark: '#16202e', damp: '#18222e', sand: ['#d8c088', '#b8a068'] },
];
function shade(hex, k) { const n = parseInt(hex.slice(1), 16), f = (v) => Math.max(0, Math.min(255, Math.round(v * k))); return `rgb(${f(n >> 16)},${f((n >> 8) & 255)},${f(n & 255)})`; }
const IRON = { s: '#4a4e54', d: '#26292d', h: '#868c92' };

/** paint both halves of chest `look` (0..2) with the wear of `seed`: { body, lid } canvases */
export function bakeChest(look, seed) {
  look = ((look % LOOKS) + LOOKS) % LOOKS;
  const r = mulberry(seed * 9301 + look * 4973 + 7), p = PAL[look];
  const LH = lidHeight(look), [body, bg] = mk(CHEST_W, BODY_H), [lid, lg] = mk(CHEST_W, LH), SEAM = [11, 17, 14, 15, 22, 14, 12][look];
  // ---- the front: planks over the whole face, then the make's own metal
  planks(bg, 4, FACE_Y, 68, FACE_H, p.planks, r, SEAM);
  planks(lg, 4, 0, 68, LH, p.planks, r, SEAM);
  for (let i = 0; i < LH; i++) { const k = lidInset(i, LH); lg.clearRect(0, i, 4 + k, 1); lg.clearRect(72 - k, i, 4 + k, 1); }
  if (look === 0) {
    for (const x of [14, 54]) { strap(bg, x, FACE_Y, 8, FACE_H, p.strap, r, p.stud); strap(lg, x, 0, 8, LID_H, p.strap, r, p.stud); }
    R(bg, 4, FACE_Y, 68, 2, '#7e4a36'); R(bg, 4, FACE_Y + 2, 68, 1, p.planks.seam);   // the lip
    R(bg, 4, FACE_Y + FACE_H - 3, 68, 3, p.strap.s); R(bg, 4, FACE_Y + FACE_H - 3, 68, 1, p.strap.h);   // the foot band
    R(bg, 32, FACE_Y + 1, 12, 11, '#6a5424'); R(bg, 33, FACE_Y + 2, 10, 9, '#a88830'); R(bg, 36, FACE_Y + 4, 4, 5, '#2a1c08'); R(bg, 33, FACE_Y + 2, 10, 1, '#d8b858');   // the brass latch
    for (const hx of [8, 61]) { R(bg, hx - 1, FACE_Y + 14, 8, 6, '#a88830'); R(bg, hx, FACE_Y + 15, 6, 3, '#d8b858'); R(bg, hx + 1, FACE_Y + 16, 1, 1, '#2a1c08'); R(bg, hx + 4, FACE_Y + 16, 1, 1, '#2a1c08'); ring(bg, hx - 1, FACE_Y + 19, '#c9a03c'); }   // lion-head rings
    for (let i = 0; i < 3; i++) R(lg, 4, LID_H - 1 - i, 68, 1, i ? p.strap.d : p.strap.s);
    R(lg, 33, LID_H - 8, 10, 6, '#a88830'); R(lg, 34, LID_H - 7, 8, 2, '#d8b858'); ring(lg, 35, LID_H - 6, '#c9a03c');
  } else if (look === 1) {
    for (const x of [4, 66]) { R(bg, x, FACE_Y, 6, FACE_H, IRON.s); R(bg, x, FACE_Y, 1, FACE_H, IRON.h); R(bg, x + 5, FACE_Y, 1, FACE_H, IRON.d); for (let j = FACE_Y + 3; j < FACE_Y + FACE_H - 2; j += 7) { R(bg, x + 2, j, 2, 2, IRON.h); R(bg, x + 3, j + 1, 1, 1, IRON.d); } }
    R(bg, 4, FACE_Y, 68, 3, IRON.s); R(bg, 4, FACE_Y, 68, 1, IRON.h); R(bg, 4, FACE_Y + FACE_H - 4, 68, 4, IRON.s); R(bg, 4, FACE_Y + FACE_H - 4, 68, 1, IRON.h); R(bg, 4, FACE_Y + FACE_H - 1, 68, 1, IRON.d);
    for (const x of [10, 62]) for (let j = 0; j < 2; j++) { R(lg, x, 0, 4, LID_H, IRON.s); R(lg, x, 0, 1, LID_H, IRON.h); R(lg, x + 3, 0, 1, LID_H, IRON.d); }
    strap(lg, 33, 0, 10, LID_H, p.strap, r, null);   // a leather strap over the lid, down to the lock
    for (let i = 0; i < 3; i++) R(lg, 4, LID_H - 1 - i, 68, 1, i === 2 ? IRON.d : IRON.s);
    R(bg, 33, FACE_Y + 2, 10, 14, IRON.s); R(bg, 33, FACE_Y + 2, 10, 1, IRON.h); R(bg, 36, FACE_Y + 6, 4, 6, '#1a1a1c'); R(bg, 37, FACE_Y + 7, 2, 3, '#06060a');   // the padlock
    R(bg, 34, FACE_Y - 1, 1, 4, IRON.h); R(bg, 41, FACE_Y - 1, 1, 4, IRON.h); R(bg, 34, FACE_Y - 2, 8, 1, IRON.h);
    for (let n = 0; n < 5; n++) streak(bg, 7 + Math.floor(r() * 60), FACE_Y + 4, 6 + Math.floor(r() * 10), '#8a4a22', r);   // rust from the rivets
    for (let n = 0; n < 4; n++) { const sx = 18 + Math.floor(r() * 36), sy = 3 + Math.floor(r() * 12); R(lg, sx, sy, 3 + Math.floor(r() * 3), 1, '#d8b060'); R(lg, sx + 1, sy + 1, 1, 3, '#d8b060'); }   // scratched marks on the lid
    R(bg, 20, FACE_Y + 9, 4, 5, '#0e0a08'); R(bg, 21, FACE_Y + 9, 2, 1, p.planks.seam);   // a rotted knot-hole, clean through
  } else if (look === 3) {   // a seaman's chest: tarred planks, rope, faded stencil marks, a hasp
    const rope = (g, x, y, w, h) => { for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) R(g, x + i, y + j, 1, 1, (i + j * 2) % 4 < 2 ? p.strap.s : p.strap.d); };
    rope(bg, 4, FACE_Y + FACE_H - 9, 68, 3); rope(bg, 4, FACE_Y, 3, FACE_H); rope(bg, 69, FACE_Y, 3, FACE_H); rope(lg, 4, 0, 3, LH); rope(lg, 69, 0, 3, LH);
    R(bg, 18, FACE_Y + 8, 40, 2, '#b8b0a0'); R(bg, 22, FACE_Y + 12, 30, 2, '#a8a090'); R(bg, 26, FACE_Y + 16, 16, 1, '#a8a090');   // faded paint bands where a mark was
    R(lg, 32, LH - 8, 12, 8, '#2a2a30'); R(lg, 33, LH - 7, 10, 1, '#5a5a62'); R(lg, 37, LH - 4, 2, 3, '#0a0a0c'); R(bg, 36, FACE_Y + 1, 4, 6, '#2a2a30');
    for (let n = 0; n < 9; n++) R(bg, 8 + Math.floor(r() * 56), FACE_Y + 2 + Math.floor(r() * 16), 3 + Math.floor(r() * 5), 1 + Math.floor(r() * 2), '#bfb8a8');   // salt crust
    for (let n = 0; n < 5; n++) streak(bg, 8 + Math.floor(r() * 56), FACE_Y + 1, 6 + Math.floor(r() * 8), '#0c0a08', r);   // tar runs
  } else if (look === 4) {   // a strongbox: riveted plate, a heavy lock gone green, rust
    R(bg, 4, FACE_Y + 10, 68, 1, p.planks.seam); R(bg, 4, FACE_Y + 19, 68, 1, p.planks.seam);
    for (const x of [4, 64]) { R(bg, x, FACE_Y, 8, FACE_H, p.strap.s); R(bg, x, FACE_Y, 1, FACE_H, p.strap.h); }
    for (const yy of [FACE_Y + 3, FACE_Y + FACE_H - 5]) for (let x = 14; x < 62; x += 7) { R(bg, x, yy, 2, 2, p.stud.b); R(bg, x, yy, 1, 1, p.stud.h); }
    for (const yy of [FACE_Y + 3, FACE_Y + FACE_H - 5]) for (const x of [6, 66]) { R(bg, x, yy, 2, 2, p.stud.b); }
    R(bg, 28, FACE_Y + 5, 20, 19, '#8a6a3a'); R(bg, 28, FACE_Y + 5, 20, 2, '#b8925a'); R(bg, 28, FACE_Y + 22, 20, 2, '#5a4224'); R(bg, 36, FACE_Y + 11, 4, 9, '#0a0a0c'); R(bg, 37, FACE_Y + 9, 2, 3, '#0a0a0c');
    R(bg, 41, FACE_Y + 7, 4, 3, '#3f7a6c'); R(bg, 29, FACE_Y + 21, 4, 2, '#3f7a6c');   // verdigris on the bronze
    R(lg, 4, 0, 68, 2, '#6a727c'); R(lg, 4, LH - 3, 68, 3, p.strap.s); R(lg, 4, LH - 3, 68, 1, p.strap.h);
    for (let x = 12; x < 66; x += 9) { R(lg, x, 4, 2, 2, p.stud.b); R(lg, x, 4, 1, 1, p.stud.h); }
    for (const x of [4, 64]) R(lg, x, 0, 8, LH, p.strap.s);
    R(lg, 33, LH - 7, 10, 7, '#8a6a3a'); R(lg, 37, LH - 5, 2, 3, '#0a0a0c');
    for (let n = 0; n < 5; n++) streak(bg, 6 + Math.floor(r() * 60), FACE_Y + 4, 6 + Math.floor(r() * 12), '#8a4a22', r);   // rust
  } else if (look === 5) {   // a driftwood crate: grey boards, none alike, a missing one, rope lashings
    const bc = ['#a8a090', '#8a8478', '#b8b0a0', '#7a746a', '#9a9488'], bh = Math.round(FACE_H / 5);
    for (let i = 0; i < 5; i++) {
      const y0 = FACE_Y + i * bh, h = i === 4 ? FACE_H - 4 * bh : bh;
      for (let y = 0; y < h - 1; y++) for (let x = 4; x < 72; x++) R(bg, x, y0 + y, 1, 1, Math.sin(x * 0.7 + i * 3 + Math.sin(y * 0.9)) * 0.5 + 0.5 + (BAY[((y0 + y) & 3) * 4 + (x & 3)] / 16 - 0.5) * 0.4 > 0.5 ? bc[i] : shade(bc[i], 0.82));
      R(bg, 4, y0 + h - 1, 68, 1, p.planks.seam); R(bg, 6, y0 + 2, 2, 2, p.stud.d); R(bg, 68, y0 + 2, 2, 2, p.stud.d);
    }
    R(bg, 8, FACE_Y + bh, 38, bh - 1, '#120e0a'); R(bg, 8, FACE_Y + bh, 38, 1, '#2a2218');   // the board that is gone
    const rope = (g, x, y, w, h) => { for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) R(g, x + i, y + j, 1, 1, (i * 2 + j) % 4 < 2 ? p.strap.s : p.strap.d); };
    rope(bg, 20, FACE_Y, 5, FACE_H); rope(bg, 51, FACE_Y, 5, FACE_H);
    for (let i = 0; i < 2; i++) { const y0 = i * 6; for (let y = 0; y < 5; y++) for (let x = 4; x < 72; x++) R(lg, x, y0 + y, 1, 1, (x + y * 2 + i * 7) % 9 < 5 ? bc[(i * 2 + 1) % 5] : shade(bc[(i * 2 + 1) % 5], 0.84)); R(lg, 4, y0 + 5, 68, 1, p.planks.seam); }
    rope(lg, 20, 0, 5, LH); rope(lg, 51, 0, 5, LH);
  } else if (look === 6) {   // a coffer: faded blue paint chipped to the wood, brass corners, band and a small lock
    for (let n = 0; n < 16; n++) { const cx = 6 + Math.floor(r() * 58), cy = FACE_Y + 2 + Math.floor(r() * 22); R(bg, cx, cy, 2 + Math.floor(r() * 5), 1 + Math.floor(r() * 3), p.chip); }
    for (let n = 0; n < 8; n++) R(lg, 8 + Math.floor(r() * 56), 2 + Math.floor(r() * 14), 2 + Math.floor(r() * 5), 1 + Math.floor(r() * 2), p.chip);
    const brass = (g, x, y, w, h) => { R(g, x, y, w, h, p.strap.s); R(g, x, y, w, 1, p.strap.h); R(g, x, y + h - 1, w, 1, p.strap.d); };
    for (const x of [4, 63]) { brass(bg, x, FACE_Y, 9, 10); brass(bg, x, FACE_Y + FACE_H - 10, 9, 10); R(bg, x + 3, FACE_Y + 4, 2, 2, p.strap.d); }
    brass(bg, 4, FACE_Y, 68, 3); brass(bg, 4, FACE_Y + FACE_H - 4, 68, 4);
    brass(bg, 33, FACE_Y + 4, 10, 12); R(bg, 37, FACE_Y + 8, 2, 5, '#1a1008');
    brass(lg, 34, 0, 8, LID_H); for (let x = 8; x < 68; x += 8) brass(lg, x, LID_H - 4, 4, 4);   // the strap over the lid, the scalloped rim
    for (const x of [4, 69]) brass(lg, x, 0, 3, LID_H);
  } else {
    const paint = (g, x0, y0, w, h) => { for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const v = Math.sin(x * 0.19 + y * 0.07 + seed) + Math.sin(x * 0.07 - y * 0.21 + 3 + seed * 0.3) + (r() - 0.5) * 0.9; if (v > 0.15 && BAY[((y0 + y) & 3) * 4 + ((x0 + x) & 3)] / 16 < 0.92) R(g, x0 + x, y0 + y, 1, 1, v > 1.1 ? '#8a3228' : '#7a2a24'); } };   // red paint, flaking off in patches
    paint(bg, 4, FACE_Y, 68, FACE_H); paint(lg, 4, 0, 68, LID_H);
    for (let n = 0; n < 7; n++) { const gx = 6 + Math.floor(r() * 56), gy = Math.floor(r() * (LID_H - 5)); R(lg, gx, gy, 5 + Math.floor(r() * 4), 2, '#3a5a3a'); R(lg, gx + 1, gy + 2, 3, 1, '#4c6e44'); }   // verdigris and moss
    for (const x of [4, 64]) { R(bg, x, FACE_Y, 8, FACE_H, IRON.s); R(bg, x, FACE_Y, 2, FACE_H, '#7a8086'); R(bg, x + 7, FACE_Y, 1, FACE_H, IRON.d); }
    R(bg, 4, FACE_Y + FACE_H - 5, 68, 5, IRON.s); R(bg, 4, FACE_Y + FACE_H - 5, 68, 1, '#7a8086'); R(bg, 4, FACE_Y, 68, 4, IRON.s); R(bg, 4, FACE_Y, 68, 1, '#7a8086');
    for (const x of [6, 66]) { R(bg, x, FACE_Y + 6, 3, 3, IRON.h); R(bg, x, FACE_Y + 15, 3, 3, IRON.h); }
    for (const x of [4, 66]) { R(lg, x, 0, 6, LID_H, IRON.s); R(lg, x, 0, 1, LID_H, '#7a8086'); R(lg, x + 5, 0, 1, LID_H, IRON.d); }
    for (let i = 0; i < 4; i++) R(lg, 4, LID_H - 1 - i, 68, 1, i === 3 ? IRON.d : IRON.s);
    R(lg, 30, 0, 14, LID_H, IRON.s); R(lg, 30, 0, 2, LID_H, '#7a8086'); R(lg, 43, 0, 1, LID_H, IRON.d);   // the heavy hasp
    R(lg, 34, 2, 6, 11, '#b8862c'); R(lg, 34, 2, 2, 11, '#e8b848'); R(lg, 36, 4, 2, 2, '#b82a2a');
    R(bg, 32, FACE_Y + 2, 12, 12, IRON.s); R(bg, 32, FACE_Y + 2, 12, 1, '#7a8086'); R(bg, 36, FACE_Y + 6, 4, 6, '#101012');
    bg.clearRect(4, FACE_Y + FACE_H - 7, 6, 7); R(bg, 10, FACE_Y + FACE_H - 7, 2, 3, p.planks.seam);   // a corner broken away
    lg.clearRect(67, 0, 5, 7); lg.clearRect(64, 0, 3, 3); R(lg, 63, 3, 4, 1, p.planks.seam);
  }
  if (r() < 0.8) crack(bg, 20 + Math.floor(r() * 30), FACE_Y + 4, 10 + Math.floor(r() * 8), p.dark, r);
  if (r() < 0.7) crack(lg, 16 + Math.floor(r() * 40), 2, 8 + Math.floor(r() * 7), p.dark, r);
  shells(bg, 8 + Math.floor(r() * 50), FACE_Y + FACE_H - 7, r); if (r() < 0.6) weed(bg, 50 + Math.floor(r() * 16), FACE_Y + FACE_H - 8, r);
  wear(bg, CHEST_W, BODY_H, r, { chip: p.chip, dark: p.dark, damp: p.damp, lowStart: FACE_Y + 14, sand: p.sand, sandTop: FACE_Y });
  wear(lg, CHEST_W, LH, r, { chip: p.chip, dark: p.dark, sand: p.sand, sandTop: 0 });
  return { body, lid, look, lidH: LH };
}

/** the find, drawn about 14 wide at (x, y) top-left; `px(x, y, w, h, colour)` paints */
export function drawFind(px, kind, x, y) {
  const o = '#2a1c0c';
  switch (kind) {
    case 'chart': px(x, y + 1, 14, 2, '#c8a868'); px(x + 1, y + 2, 12, 9, '#e8d4a0'); px(x, y + 10, 14, 2, '#c8a868'); px(x + 3, y + 5, 3, 1, '#4a3a20'); px(x + 5, y + 6, 4, 1, '#4a3a20'); px(x + 9, y + 5, 1, 1, '#4a3a20'); px(x + 9, y + 7, 3, 3, '#b82a2a', 0); px(x + 10, y + 8, 1, 1, '#e8d4a0'); break;
    case 'goods': px(x + 3, y, 8, 3, '#e8cc70'); px(x + 5, y, 1, 2, '#c8a848'); px(x + 1, y + 3, 12, 9, '#a8743a'); px(x + 1, y + 3, 12, 1, '#d09a58'); px(x + 1, y + 6, 12, 1, '#6a4418'); px(x + 1, y + 9, 12, 1, '#6a4418'); px(x + 1, y + 11, 12, 1, o); px(x + 1, y + 3, 1, 9, '#6a4418'); px(x + 12, y + 3, 1, 9, '#6a4418'); break;
    case 'part': px(x + 2, y + 3, 10, 8, '#e8dcc0'); px(x + 2, y + 3, 10, 1, '#fff8e0'); px(x + 2, y + 6, 10, 1, '#8a6a38'); px(x + 2, y + 9, 10, 1, '#8a6a38'); px(x + 11, y + 1, 1, 8, '#c0c4cc'); px(x + 11, y, 1, 1, '#fff'); px(x + 2, y + 10, 10, 1, '#b8a888'); break;
    case 'plank': px(x, y + 4, 14, 5, '#b88848'); px(x, y + 4, 14, 1, '#dcae6c'); px(x, y + 8, 14, 1, '#7a5222'); px(x + 2, y + 6, 5, 1, '#8a5a28'); px(x + 8, y + 5, 4, 1, '#8a5a28'); px(x + 11, y + 6, 2, 2, '#4a2e10'); break;
    case 'page': px(x + 3, y, 9, 12, '#e8d8b0'); px(x + 10, y, 2, 2, '#c8b078'); for (let i = 0; i < 4; i++) px(x + 5, y + 3 + i * 2, 5 - (i % 2), 1, '#6a5030'); px(x + 9, y + 9, 2, 2, '#b89860'); break;
    case 'curio': px(x + 4, y + 4, 6, 1, '#c9a03c'); px(x + 3, y + 5, 1, 4, '#c9a03c'); px(x + 10, y + 5, 1, 4, '#c9a03c'); px(x + 4, y + 9, 6, 1, '#c9a03c'); px(x + 4, y + 5, 1, 1, '#f0d070'); px(x + 6, y + 1, 3, 3, '#c03030'); px(x + 6, y + 1, 1, 1, '#f08080'); px(x + 5, y + 4, 4, 1, '#7a5a1c'); break;
    case 'jar': px(x + 4, y, 6, 2, '#6a4a2a'); px(x + 4, y + 2, 6, 1, '#7a2020'); px(x + 3, y + 3, 8, 9, '#4a6a60'); px(x + 4, y + 4, 1, 6, '#8ab0a0'); px(x + 5, y + 7, 4, 3, '#1a2a28'); px(x + 3, y + 11, 8, 1, o); break;
    case 'cache': px(x + 5, y, 4, 3, '#8a5a2a'); px(x + 4, y, 6, 1, '#5a3a18'); px(x + 3, y + 3, 8, 9, '#a05a28'); px(x + 4, y + 4, 1, 7, '#d08848'); px(x + 5, y + 6, 4, 3, '#e8d8b0'); px(x + 3, y + 11, 8, 1, o); break;
    case 'shot': for (const [bx, by] of [[1, 6], [8, 6], [4, 1]]) { px(x + bx, y + by, 5, 5, '#3a3a44'); px(x + bx + 1, y + by + 1, 2, 2, '#7a7a88'); px(x + bx + 3, y + by + 4, 2, 1, '#1a1a22'); } break;
    default: px(x + 1, y + 8, 12, 3, '#7a5a14'); px(x + 2, y + 5, 7, 3, '#c9a03c'); px(x + 2, y + 5, 7, 1, '#ffd23a'); px(x + 3, y + 3, 7, 3, '#c9962a'); px(x + 3, y + 3, 7, 1, '#ffe680'); px(x + 9, y + 6, 4, 4, '#ffd23a'); px(x + 10, y + 7, 2, 1, '#fff0a0');   // coin
  }
}
export { BAY };
