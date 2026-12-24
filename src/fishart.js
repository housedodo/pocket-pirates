// Pixel portraits of every fish you can catch (2026-11-13, owner), for the catch book in the Ship's book (logbook.js).
// Detailed but cartoony: a 72x36 picture per species, painted in code like everything else (no image files): a body outline from
// a profile, shading from a dark back to a pale belly (ordered dither between bands), fins with rays, the species' tail and pattern,
// a dark outline, a big cartoon eye with a highlight, and one or two touches of its own (the swordfish's bill, the angler's lure).
// The dark ones are the wrong side of the sea: the glass eel has something inside it, the pike has too many eyes, the key is a key.
import { CREATURE_ART, TOUCHES } from './seaart.js';
const W = 72, H = 36;
const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
const hx = (c) => [parseInt(c.slice(1, 3), 16), parseInt(c.slice(3, 5), 16), parseInt(c.slice(5, 7), 16)];
const mixc = (a, b, k) => a.map((v, i) => Math.round(v + (b[i] - v) * k));

// ---- the species. len/h: body length and half height; peak: where it is deepest (0 tail .. 1 nose); nose: how blunt the head is;
// cols: back, side, belly, fin; tail: fork | lunate | round | fan | none; dorsal: [from, to, height]; pattern; eye: [t, size]
const SPEC = {
  sardine:   { len: 46, h: 6,  peak: 0.6, nose: 0.5, cols: ['#2c5d8a', '#9fc4d8', '#eef6f8', '#7aa0b8'], tail: 'fork', dorsal: [0.45, 0.6, 5], pattern: 'dots', eye: [0.88, 2.2], iris: '#e8e0c0' },
  snapper:   { len: 44, h: 11, peak: 0.6, nose: 0.6, cols: ['#b8202a', '#ea5a4a', '#ffc0b0', '#d83a3a'], tail: 'fork', dorsal: [0.25, 0.78, 7, 'spiky'], pattern: 'scales', eye: [0.84, 3], lips: true, iris: '#f0c040' },
  mahi:      { len: 50, h: 10, peak: 0.78, nose: 1.0, cols: ['#2a8a4a', '#b8d83a', '#ffe060', '#3a7ad8'], tail: 'fork', dorsal: [0.12, 0.95, 5], pattern: 'bluedots', eye: [0.9, 2.4], iris: '#d8b040', scale: 0.5 },
  tuna:      { len: 52, h: 9,  peak: 0.55, nose: 0.55, cols: ['#1a2a5a', '#5a7aa8', '#e8eef4', '#24345e'], tail: 'lunate', dorsal: [0.5, 0.66, 6], pattern: 'finlets', eye: [0.86, 2.6], iris: '#c8c8a0', scale: 0.4 },
  sword:     { len: 46, h: 8,  peak: 0.62, nose: 0.6, cols: ['#3a2a5a', '#8a7aa8', '#e4e0ec', '#4a3a6a'], tail: 'lunate', dorsal: [0.58, 0.78, 11], pattern: null, eye: [0.84, 2.6], bill: 18, iris: '#b8a8c8', scale: 0.3 },
  grouper:   { len: 46, h: 12, peak: 0.55, nose: 0.8, cols: ['#a86a10', '#f0b830', '#ffe8a0', '#c88a20'], tail: 'round', dorsal: [0.25, 0.75, 6, 'spiky'], pattern: 'spots', eye: [0.82, 2.6], lips: true, big: true, iris: '#e8a020' },
  cuttle:    { cuttle: true, len: 40, h: 10, cols: ['#6a3a5a', '#b87a8a', '#f0d0c8', '#e8c8b8'], eye: [0.74, 3] },
  barracuda: { len: 58, h: 6,  peak: 0.5, nose: 0.35, cols: ['#3a4a5a', '#a8b8c0', '#f0f4f4', '#5a6a78'], tail: 'fork', dorsal: [0.42, 0.55, 5], pattern: 'bars', eye: [0.86, 2.4], teeth: true, iris: '#e8e8d0' },
  bream:     { len: 40, h: 11, peak: 0.6, nose: 0.75, cols: ['#4a6a7a', '#b8ccd4', '#f4f8f8', '#6a8494'], tail: 'fork', dorsal: [0.25, 0.75, 5, 'spiky'], pattern: 'gilt', eye: [0.82, 3], iris: '#f0d060' },
  moonfish:  { len: 38, h: 15, peak: 0.55, nose: 0.85, cols: ['#a83a5a', '#e88a98', '#f8d8dc', '#e8402a'], tail: 'lunate', dorsal: [0.4, 0.85, 9], pattern: 'whitespots', eye: [0.82, 3.2], tailK: 0.7, iris: '#f0b040', scale: 0.4 },
  // from the bright-sea five (2026-12-03): a snout, big silver scales and a crowned queen (flying fish and parrotfish are drawn below)
  bonefish:  { len: 48, h: 7,  peak: 0.55, nose: 0.4, cols: ['#5a6a72', '#c4d0d6', '#f6fafa', '#a4b2b8'], tail: 'fork', dorsal: [0.42, 0.58, 5], pattern: 'streaks', eye: [0.82, 2.6], iris: '#e8e8d8', scale: 0.5 },
  tarpon:    { len: 56, h: 11, peak: 0.55, nose: 0.6, cols: ['#34546a', '#c0ccd2', '#f4f8f8', '#8a9aa4'], tail: 'fork', dorsal: [0.42, 0.55, 7], pattern: 'bigscales', eye: [0.86, 3], iris: '#d8d8c0', scale: 0, filament: true, upjaw: true },
  angel:     { len: 36, h: 12, peak: 0.55, nose: 0.85, cols: ['#1e5a9a', '#d8c428', '#fff08a', '#2a6ad8'], tail: 'round', dorsal: [0.12, 0.7, 4], pattern: 'crown', eye: [0.8, 2.6], iris: '#2a6ad8', scale: 0.6, tailK: 0.8, tailCol: '#f0d020', trail: true },
  // the eclipse fish (systems/moon.js): a jack the colour of the red moon, a ray as black as the noon sun with a pale ring
  copperjack: { len: 46, h: 12, peak: 0.62, nose: 0.8, cols: ['#6a2410', '#c0502c', '#f0b088', '#8a3418'], tail: 'fork', dorsal: [0.3, 0.7, 7], pattern: 'scales', eye: [0.84, 3], iris: '#ffd8a0' },
  noonray:    { len: 50, h: 13, peak: 0.5, nose: 0.9, cols: ['#0c0a10', '#24202a', '#e8d8a0', '#3a3440'], tail: 'none', dorsal: [0.4, 0.6, 3], pattern: 'whitespots', eye: [0.8, 2.4], iris: '#fff0c0' },
  // the dark ones (only ever drawn once caught)
  lantern:   { len: 34, h: 9,  peak: 0.62, nose: 0.85, cols: ['#8aa0b0', '#d8e4ea', '#f6fafc', '#b8c8d4'], tail: 'fork', dorsal: [0.45, 0.62, 4], pattern: 'photophores', eye: [0.8, 4.2], pale: true, scale: 0.5 },
  eel:       { len: 64, h: 4.5, peak: 0.5, nose: 0.4, cols: ['#7ac8d0', '#bfeef0', '#e8ffff', '#9adce4'], tail: 'none', dorsal: [0.05, 0.75, 2], pattern: 'glass', eye: [0.94, 1.8], glass: true },
  pike:      { len: 56, h: 7,  peak: 0.45, nose: 0.35, cols: ['#3a4a1a', '#7a8a3a', '#d8d8a0', '#5a6a2a'], tail: 'fork', dorsal: [0.15, 0.28, 6], pattern: 'eyes', eye: [0.86, 2.4], teeth: true, iris: '#d8c040' },
  key:       { key: true, len: 52, h: 5, cols: ['#8a6a1a', '#d8b040', '#ffe88a', '#a8842a'], eye: [0.9, 2.2] },
  skullfish: { skull: true, len: 52, h: 10, cols: ['#8a7a58', '#d8c9a0', '#fff2c4', '#4a3a5a'], eye: [0.85, 0] },   // bone all through: src/ribcage.js's ribs, small
  angler:    { len: 40, h: 13, peak: 0.7, nose: 1.0, cols: ['#1a1418', '#3a2a2e', '#5a4a48', '#2a2024'], tail: 'round', dorsal: [0.3, 0.55, 4], pattern: 'barnacles', eye: [0.78, 1.4], angler: true },
  // ten that live in one water only (owner, 2026-12-23); the ones with no fish's body are drawn in seaart.js, from the same four colours
  puffer:    { cols: ['#8a6a2a', '#e0b84a', '#fff0c8', '#d89a3a'], iris: '#58b8c8' },
  flyfish:   { len: 46, h: 6, peak: 0.6, nose: 0.55, cols: ['#1c4a8a', '#5a9ad8', '#eef6fa', '#8ac0e8'], tail: 'fork', dorsal: [0.16, 0.3, 4], pattern: null, eye: [0.87, 3], iris: '#e8e0c0', scale: 0.5 },
  crab:      { cols: ['#2a4a5a', '#4a8aa8', '#a8d8dc', '#e07a3a'] },
  seahorse:  { cols: ['#a85a1a', '#f0a03a', '#ffe0a0', '#e8603a'], iris: '#fff0c0' },
  lobster:   { cols: ['#6a2418', '#b8482a', '#f0a868', '#d8783a'] },
  parrot:    { len: 44, h: 11, peak: 0.58, nose: 0.85, cols: ['#1a6a7a', '#38b8a8', '#a8ecc8', '#f0709a'], tail: 'lunate', dorsal: [0.18, 0.8, 4], pattern: 'scales', eye: [0.82, 2.6], iris: '#f0b040', tailK: 0.85 },
  octopus:   { cols: ['#5a2a3a', '#b0584a', '#e8a080', '#f4d8c0'] },
  squid:     { cols: ['#5a3a6a', '#c88aa8', '#f8e0e4', '#a8f0ff'], iris: '#a8e0e8' },
  thimble:   { cols: ['#7a3420', '#d0683a', '#f4b888', '#a8a8b0'] },
  oarfish:   { len: 60, h: 4, peak: 0.86, nose: 1.0, cols: ['#7a90a8', '#c0d0dc', '#f4f8fa', '#e0403a'], tail: 'none', dorsal: [0.0, 0.94, 4], pattern: 'ticks', eye: [0.94, 2.6], iris: '#e8e8d8', scale: 0 },
  bright:    { len: 42, h: 11, peak: 0.6, nose: 0.7, cols: ['#8a1aff', '#e050ff', '#ffb0ff', '#c030ff'], tail: 'fork', dorsal: [0.25, 0.75, 6], pattern: null, eye: [0.82, 2.8], neon: true, scale: 0.6 },
};

function paint(id) {
  const S = SPEC[id]; if (!S) return null;
  const cv = document.createElement('canvas'); cv.width = W; cv.height = H;
  const g = cv.getContext('2d'), img = g.createImageData(W, H), d = img.data;
  const A = new Float32Array(W * H);                       // alpha (0..1) of each pixel we paint
  const col = new Array(W * H).fill(null);
  const set = (x, y, c, a = 1) => { x = Math.round(x); y = Math.round(y); if (x < 0 || y < 0 || x >= W || y >= H) return; const i = y * W + x; col[i] = typeof c === 'string' ? hx(c) : c; A[i] = a; };
  const [back, side, belly, fin] = S.cols.map(hx);
  const cy = H / 2 + (S.angler ? 2 : 0), x0 = Math.round((W - S.len - (S.bill || 0)) / 2) + 4, x1 = x0 + S.len;   // tail end .. nose
  const dith = (x, y) => BAYER[(y & 3) * 4 + (x & 3)] / 16;
  const shade = (v, x, y) => {   // v 0 (top of the body) .. 1 (belly): back, side, belly in dithered bands, a highlight on top
    const b1 = 0.38 + (dith(x, y) - 0.5) * 0.18, b2 = 0.7 + (dith(x, y) - 0.5) * 0.18;
    return v < b1 ? mixc(back, side, v / b1 * 0.35) : v < b2 ? side : mixc(side, belly, Math.min(1, (v - b2) / 0.2 + 0.4));
  };

  const K = { set, dith, mix: mixc, C: S.cols.map(hx), eye: (x, y, r) => eye(x, y, r, 'w'),
    disc: (cx, cy2, rx, ry, c) => { for (let y = Math.floor(cy2 - ry); y <= cy2 + ry; y++) for (let x = Math.floor(cx - rx); x <= cx + rx; x++) { const u = (x - cx) / rx, v = (y - cy2) / ry; if (u * u + v * v <= 1) set(x, y, typeof c === 'function' ? c(u, v, x, y) : c); } },
    lin: (ax, ay, bx, by, c, a = 1) => { const n = Math.ceil(Math.max(Math.abs(bx - ax), Math.abs(by - ay))) || 1; for (let i = 0; i <= n; i++) set(ax + (bx - ax) * i / n, ay + (by - ay) * i / n, c, a); } };
  if (CREATURE_ART[id]) { CREATURE_ART[id](K); paintOutline(); return finish(); }   // not a fish's body (seaart.js)
  if (S.skull) {   // a fish that is only its bones: a bare skull with an empty socket and a toothed jaw, a spine hung with ribs, torn rags of fin and tail
    const [shadeC, bone, lit, rag] = S.cols.map(hx), hole = [22, 12, 26], x0 = 8, mid = 17;
    const disc = (cx, cy2, rx, ry, c) => { for (let y = Math.floor(cy2 - ry); y <= cy2 + ry; y++) for (let x = Math.floor(cx - rx); x <= cx + rx; x++) { const u = (x - cx) / rx, v = (y - cy2) / ry; if (u * u + v * v <= 1) set(x, y, typeof c === 'function' ? c(u, v, x, y) : c); } };
    const lin = (ax, ay, bx, by, c, a = 1) => { const n = Math.ceil(Math.max(Math.abs(bx - ax), Math.abs(by - ay))) || 1; for (let i = 0; i <= n; i++) set(ax + (bx - ax) * i / n, ay + (by - ay) * i / n, c, a); };
    // the rags first, so the bone lies over them: a torn back fin, a torn tail between its two rays
    for (let k = 0; k < 6; k++) { const x = 24 + k * 3, top = 7 + Math.abs(k - 3) + (k % 2) * 2; for (let y = top + 1; y < mid - 2; y++) if ((x + y) % 2 === 0 || y > mid - 6) set(x + 1, y, rag, 0.85); lin(x, mid - 2, x - 2, top, shadeC); }
    for (let i = 0; i < 9; i++) for (let y = mid - i; y <= mid + i; y++) if (Math.abs(y - mid) < i * 0.9 && ((i + y) % 3 !== 0) && !(i > 6 && Math.abs(y - mid) < 3)) set(x0 + 9 - i, y, rag, 0.85);
    lin(x0 + 10, mid, x0 - 1, mid - 9, bone); lin(x0 + 10, mid, x0 - 1, mid + 9, bone); lin(x0 + 9, mid, x0 + 2, mid - 3, shadeC); lin(x0 + 9, mid, x0 + 2, mid + 4, shadeC);
    // the spine, knot by knot, and the ribs curving back from it, longest behind the head
    for (let x = x0 + 9; x <= 46; x++) { const knot = x % 3 !== 0; set(x, mid, knot ? bone : shadeC); set(x, mid + 1, shadeC); if (knot) set(x, mid - 1, lit); }
    for (let k = 0; k < 6; k++) { const x = 42 - k * 4, len = 9 - k; for (let i = 1; i <= len; i++) { const bend = Math.round(i * i / (len * 2.2)); set(x - bend, mid + 1 + i, i > len - 2 ? shadeC : bone); if (i < len - 1) set(x - bend + 1, mid + 1 + i, shadeC); if (i <= len * 0.55) set(x - bend, mid - 1 - i, bone); } }
    // the skull: a round crown, a blunt snout, a brow ridge, the socket, a nostril, the gill plate
    const face = (u, v, x, y) => (v < -0.45 ? lit : v > 0.5 ? shadeC : ((x + y) % 2 === 0 && v > 0.25 ? shadeC : bone));
    disc(52, 15, 10, 9, face); disc(59, 18, 8, 5, face);
    for (let x = 45; x <= 48; x++) lin(x, 11 + (x - 45), x - 1, 22, x % 2 ? shadeC : bone);
    disc(54, 14.5, 3.6, 3.6, hole); lin(50, 10, 57, 10, lit); lin(57, 11, 59, 13, shadeC);
    set(63, 16, hole); set(64, 16, hole);
    lin(56, 6, 52, 7, shadeC); lin(52, 7, 53, 9, shadeC);   // an old crack in the crown
    // the mouth open: the dark of it, teeth from above and below, and the long lower jaw hung under
    for (let y = 21; y <= 25; y++) for (let x = 50; x <= 65 - (y - 21); x++) set(x, y, hole);
    for (let x = 52; x <= 65; x += 2) { set(x, 21, lit); if (x % 4 === 0) set(x, 22, lit); }
    for (let x = 53; x <= 63; x += 2) { set(x, 25, lit); if (x % 4 === 1) set(x, 24, lit); }
    lin(46, 21, 50, 27, bone); lin(50, 26, 64, 26, bone); lin(50, 27, 63, 27, shadeC); lin(51, 28, 58, 28, shadeC);
    paintOutline(); return finish();
  }

  if (S.cuttle) {   // a mantle with a frilled fin all round, a W-shaped pupil, arms at the front, zebra stripes on the back
    const rx = S.len / 2, cx = x0 + rx;
    for (let x = x0 - 3; x <= x0 + S.len; x++) for (let y = 0; y < H; y++) {
      const u = (x - cx) / rx, v = (y - cy) / S.h; const r = u * u + v * v;
      if (r < 1) { const t = (y - (cy - S.h)) / (2 * S.h); let c = shade(t, x, y); if (t < 0.45 && ((x + Math.round(Math.sin(y * 0.9) * 2)) % 5 === 0)) c = mixc(c, [40, 20, 40], 0.6); set(x, y, c); }
      else if (r < 1.32 && Math.abs(v) > 0.2) set(x, y, mixc(fin, [255, 255, 255], ((x + y) % 3 === 0) ? 0.35 : 0), 0.95);   // the frill
    }
    for (let k = 0; k < 6; k++) { const yy = cy - 4 + k * 1.6, len = 9 + (k % 3) * 3; for (let i = 0; i < len; i++) set(x0 + S.len + i, yy + Math.sin(i * 0.5 + k) * 1.2 + (k - 2.5) * i * 0.08, mixc(side, belly, 0.4)); }
    paintOutline(); eye(x0 + S.len * S.eye[0], cy - 3, S.eye[1], 'w'); return finish();
  }
  if (S.key) {   // a key: a ring at the tail with a hole, a long shaft, the bit hanging down as fins, a fish's face at the end
    const ringX = x0 + 7;
    for (let x = x0; x <= x1; x++) for (let y = 0; y < H; y++) {
      const rr = Math.hypot(x - ringX, y - cy);
      if (rr < 8 && rr > 3.5) set(x, y, shade((y - cy + 8) / 16, x, y));
      if (x > ringX + 6 && x < x1 && Math.abs(y - cy) <= 2.5) set(x, y, shade((y - cy + 2.5) / 5, x, y));
    }
    for (const [bx, bh] of [[x1 - 16, 6], [x1 - 11, 4], [x1 - 6, 7]]) for (let y = cy + 2; y < cy + 2 + bh; y++) for (let x = bx; x < bx + 3; x++) set(x, y, shade(0.6, x, y));   // the bit
    for (let x = x1; x < x1 + 5; x++) for (let y = cy - 3; y <= cy + 3; y++) if (Math.abs(y - cy) <= 3 - (x - x1) * 0.6) set(x, y, shade((y - cy + 3) / 6, x, y));   // its head
    paintOutline(); eye(x1 - 1, cy - 1, S.eye[1], 'w'); set(x1 + 3, cy + 1, '#3a2a10'); return finish();
  }

  // ---- an ordinary (or nearly ordinary) fish
  const prof = (t) => {   // half height at t (0 tail end, 1 nose)
    const pk = S.peak, tt = t < pk ? 0.5 * t / pk : 0.5 + 0.5 * (t - pk) / (1 - pk);
    let h = Math.pow(Math.sin(Math.PI * tt), S.h > 9 ? 0.5 : 0.75) * S.h;   // deep-bodied fish are rounder
    if (t > pk) h *= 1 - Math.pow((t - pk) / (1 - pk), 2.5) * (1 - S.nose * 0.55);   // a blunt head keeps its height
    return Math.max(h, t < 0.12 ? S.h * 0.18 : 0);           // the wrist before the tail
  };
  const topOf = (t) => cy - prof(t) * (S.angler ? 0.8 : 1), botOf = (t) => cy + prof(t) * (S.big || S.angler ? 1.15 : 1);
  // tail (behind the body)
  const tx = x0, th = S.h * (S.tail === 'lunate' ? 1.25 : 1.05);
  const tailPx = (x, y) => {
    const u = (tx - x) / ((S.tail === 'lunate' ? 9 : 8) * (S.tailK || 1)), v = (y - cy) / (th * (S.tailK || 1));   // u 0 at the wrist .. 1 at the tip
    if (u < 0 || u > 1.05) return false;
    if (S.tail === 'fork') return Math.abs(v) < 0.25 + u * 0.75 && Math.abs(v) > u * 0.55 - 0.12;
    if (S.tail === 'lunate') return Math.abs(v) < 0.2 + u * 0.9 && Math.abs(v) > Math.pow(u, 1.6) * 0.75 - 0.05;
    if (S.tail === 'round' || S.tail === 'fan') return u * u + v * v * 0.9 < 0.8;
    return false;
  };
  for (let x = tx - 10; x <= tx + 1; x++) for (let y = 0; y < H; y++) if (S.tail !== 'none' && tailPx(x, y)) {   // rays fanning out, the tips lighter and thinner
    const u = (tx - x) / 9, ray = (Math.round((y - cy) * (1 - u * 0.35)) & 1) === 0;
    set(x, y, mixc(mixc(S.tailCol ? hx(S.tailCol) : fin, [0, 0, 0], ray ? 0.22 : 0), [255, 255, 255], u > 0.7 ? 0.28 : 0), S.glass ? 0.6 : u > 0.8 ? 0.85 : 1); }
  // dorsal fin
  if (S.dorsal) { const [a, b, hh, spiky] = S.dorsal;
    for (let x = x0 + a * S.len; x <= x0 + b * S.len; x++) { const t = (x - x0) / S.len, k = (t - a) / (b - a), top = topOf(t);
      let fh = hh * (S.sword || id === 'sword' ? Math.sin(k * Math.PI) : Math.min(1, k * 3) * (1 - k * 0.45)); if (spiky && (Math.round(x) % 3 === 0)) fh += 1.5;
      for (let y = top - fh; y < top + 1; y++) { const tip = (top - y) / Math.max(1, fh); set(x, y, mixc(mixc(fin, [0, 0, 0], Math.round(x) % 2 === 0 ? 0.25 : 0), [255, 255, 255], tip > 0.7 ? 0.3 : 0), S.glass ? 0.6 : tip > 0.8 ? 0.85 : 1); } } }
  // the angelfish's dorsal and anal fins sweep back past the tail; the tarpon's last dorsal ray trails as a thread
  if (S.trail) for (const sgn of [-1, 1]) for (let i = 0; i <= 26; i++) {   // from the fin's root at the back of the body, a filament streaming past the tail
    const k = i / 26, x = x0 + S.len * 0.2 - k * 22, y = cy + sgn * (prof(0.2) + 1 + k * 2.5 + Math.sin(k * Math.PI) * 1.5);
    const wd = k < 0.35 ? 3 : k < 0.7 ? 2 : 1;
    for (let w = 0; w < wd; w++) set(x, y - sgn * w, w === 0 ? mixc(fin, [255, 240, 120], 0.45) : fin);
  }
  if (S.filament) { const t0 = S.dorsal[1], y0 = topOf(t0) - S.dorsal[2] * 0.5; for (let i = 0; i < 16; i++) set(x0 + S.len * t0 - i, y0 - Math.min(i, 5) * 0.35, mixc(fin, [255, 255, 255], 0.2)); }
  // belly fins (pectoral and anal)
  { const pt = 0.7, px = x0 + pt * S.len, pb = botOf(pt);
    if (!S.wings) for (let i = 0; i < 7; i++) for (let j = 0; j <= i * 0.6; j++) set(px - i, pb - 1 + j, mixc(fin, i % 2 ? [0, 0, 0] : [255, 255, 255], i % 2 ? 0.2 : (i > 4 ? 0.25 : 0)), S.glass ? 0.6 : 1);
    const at = 0.28, ax = x0 + at * S.len, ab = botOf(at);
    for (let i = 0; i < 5; i++) for (let j = 0; j < 3 - i * 0.4; j++) set(ax - i * 0.8, ab + j, fin, S.glass ? 0.6 : 1); }
  // body
  for (let x = x0; x <= x1; x++) { const t = (x - x0) / S.len, top = topOf(t), bot = botOf(t);
    for (let y = Math.ceil(top); y <= Math.floor(bot); y++) { const v = (y - top) / Math.max(1, bot - top); let c = shade(v, x, y); if (y === Math.floor(bot) && !S.angler) c = mixc(c, [255, 255, 255], 0.22); set(x, y, c, S.glass ? 0.55 : 1); } }
  // patterns
  const onBody = (x, y) => { const t = (x - x0) / S.len; return t >= 0 && t <= 1 && y > topOf(t) + 0.5 && y < botOf(t) - 0.5; };
  const gillT = S.eye[0] - 0.12;
  if (S.scale !== 0 && !S.glass && !S.angler) {   // scales: offset rows of small crescents, a dark edge and a lit one, behind the gill only
    const k = S.scale || 1;
    for (let y = 0; y < H; y++) for (let x = x0 + 4; x < x0 + S.len * gillT - 1; x++) {
      if (!onBody(x, y)) continue; const i = y * W + x, c = col[i]; if (!c) continue;
      const m = (x + ((y >> 1) & 1) * 2) % 4;
      if ((y & 1) === 0 && m === 0) col[i] = mixc(c, [0, 0, 0], 0.16 * k);
      else if ((y & 1) === 1 && m === 1) col[i] = mixc(c, [255, 255, 255], 0.12 * k);
    }
  }
  if (!S.angler) for (let x = x0 + 5; x < x0 + S.len * gillT; x += 2) {   // the lateral line, from the gill to the tail
    const t = (x - x0) / S.len, y = Math.round(topOf(t) + (botOf(t) - topOf(t)) * 0.36 + Math.sin(t * 5) * 0.4), i = y * W + x;
    if (onBody(x, y) && col[i]) col[i] = mixc(col[i], S.glass ? [40, 90, 100] : [255, 255, 255], 0.35);
  }
  const dot = (x, y, c, r = 1) => { for (let a = -r; a <= r; a++) for (let b = -r; b <= r; b++) if (a * a + b * b <= r * r + 0.3 && onBody(x + a, y + b)) set(x + a, y + b, c, S.glass ? 0.7 : 1); };
  switch (S.pattern) {
    case 'dots': for (let i = 0; i < 6; i++) dot(x0 + S.len * (0.52 + i * 0.05), cy - 1, '#1a3a5a', 0.6); break;
    case 'scales': for (let x = x0 + 6; x < x1 - 8; x++) for (let y = 0; y < H; y++) if (onBody(x, y) && (x + y) % 5 === 0 && y > cy) set(x, y, mixc(side, [255, 220, 180], 0.3)); break;   // a pale sheen low on the flank
    case 'bluedots': for (let i = 0; i < 10; i++) dot(x0 + S.len * (0.2 + (i * 0.073) % 0.62), cy - 2 + ((i * 5) % 7), '#3a7ad8', 0.6); break;
    case 'finlets': for (let i = 0; i < 5; i++) { const x = x0 + S.len * (0.12 + i * 0.065); set(x, topOf((x - x0) / S.len) - 1, '#ffd23a'); set(x, botOf((x - x0) / S.len) + 1, '#ffd23a'); } for (let x = x0 + 10; x < x1 - 10; x++) set(x, cy, mixc(side, [255, 255, 255], 0.35)); break;
    case 'spots': for (let i = 0; i < 14; i++) dot(x0 + S.len * (0.15 + (i * 0.137) % 0.7), cy - 7 + ((i * 7) % 14), '#8a4a08', 0.7); break;
    case 'bars': for (let k = 0; k < 9; k++) { const x = x0 + S.len * (0.18 + k * 0.075); for (let y = cy - 5; y < cy; y++) if (onBody(x, y)) set(x, y, mixc(back, [0, 0, 0], 0.2)); } break;
    case 'gilt': { const exg = Math.round(x0 + S.len * S.eye[0]), eyg = Math.round(cy - prof(S.eye[0]) * 0.32); for (let x = exg - 3; x <= exg + 2; x++) for (let y = eyg - 4; y <= eyg - 3; y++) if (onBody(x, y)) set(x, y, x === exg - 3 || x === exg + 2 ? '#c8962a' : '#f2c43a'); } for (let x = x0 + 6; x < x1 - 8; x += 3) for (let y = cy - 6; y < cy + 6; y += 3) if (onBody(x, y)) set(x, y, mixc(side, back, 0.25)); break;   // the gold brow above the eye, a faint grid of scales
    case 'whitespots': for (let i = 0; i < 16; i++) dot(x0 + S.len * (0.18 + (i * 0.131) % 0.68), cy - 11 + ((i * 9) % 22), '#ffffff', 0.6); break;
    case 'photophores': for (let i = 0; i < 9; i++) { const x = x0 + S.len * (0.2 + i * 0.07); set(x, botOf((x - x0) / S.len) - 1.5, '#e8ff60'); } break;
    case 'glass': for (let x = x0 + 2; x < x1 - 4; x++) set(x, cy + Math.sin(x * 0.35) * 0.4, '#5a9aa0', 0.9);   // the spine, seen through it
      for (let a = 0; a < 7; a++) set(x0 + S.len * 0.46 + Math.cos(a) * 1.6, cy + 0.5 + Math.sin(a) * 1.6, '#e8c040');   // and something in it: a ring
      break;
    case 'eyes': for (let i = 0; i < 6; i++) { const x = x0 + S.len * (0.3 + i * 0.08), y = cy - 2 + (i % 2) * 3; eye(x, y, 1.9, 'y'); } break;
    case 'ticks': for (let i = 0; i < 15; i++) { const x = x0 + S.len * (0.06 + i * 0.055); set(x, cy - 1, '#3a4a6a'); if (i % 2) set(x + 1, cy, '#3a4a6a'); } break;
    case 'streaks': for (let k = 0; k < 4; k++) for (let x = x0 + 6; x < x0 + S.len * 0.7; x++) { const y = Math.round(topOf((x - x0) / S.len) + 1.6 + k * 1.4); if (x % 3 && onBody(x, y)) set(x, y, mixc(col[y * W + x] || side, back, 0.35)); } break;
    case 'bigscales': for (let y = 0; y < H; y++) for (let x = x0 + 4; x < x0 + S.len * 0.72; x++) {   // the silver king's plates: a net of dark edges, a lit corner in each
      if (!onBody(x, y)) continue; const row = Math.floor((y + 40) / 4), m = (x + (row & 1) * 3) % 6, c = col[y * W + x] || side;
      if (m === 0 || (y % 4 === 0 && m < 5)) set(x, y, mixc(c, [40, 60, 80], 0.28)); else if (m === 1 && y % 4 === 1) set(x, y, mixc(c, [255, 255, 255], 0.45)); }
      break;
    case 'crown': { const cx2 = x0 + S.len * 0.74, cy2 = cy - prof(0.74) * 0.72; for (let a = -2; a <= 2; a++) for (let b = -2; b <= 2; b++) { const r2 = a * a + b * b; if (r2 <= 5 && onBody(cx2 + a, cy2 + b)) set(cx2 + a, cy2 + b, r2 <= 1.5 ? '#14306a' : '#5aa8ff'); } }   // the crown on its forehead
      for (let y = 0; y < H; y++) for (let x = x0 + 4; x < x0 + S.len * 0.62; x++) if (onBody(x, y) && (x + (Math.floor(y / 3) & 1) * 2) % 4 === 0 && y % 3 === 0) set(x, y, mixc(col[y * W + x] || side, [40, 110, 200], 0.5));   // blue-edged scales
      break;
    case 'barnacles': for (let i = 0; i < 12; i++) dot(x0 + S.len * (0.12 + (i * 0.17) % 0.6), cy - 9 + ((i * 7) % 15), i % 3 ? '#b8b0a0' : '#4a6a3a', 0.6); break;
  }
  if (S.wings) {   // the flying fish's wings: two long pectoral fins swept back over the body, ribbed, a little see-through
    const R = [x0 + S.len * 0.66, cy - 1], T = [x0 + S.len * 0.1, cy - 14], B = [x0 + S.len * 0.34, cy];   // root, tip, trailing corner
    const area = (T[0] - R[0]) * (B[1] - R[1]) - (B[0] - R[0]) * (T[1] - R[1]);
    for (let x = Math.floor(T[0]); x <= R[0]; x++) for (let y = T[1]; y <= B[1]; y++) {
      const u = ((x - R[0]) * (B[1] - R[1]) - (B[0] - R[0]) * (y - R[1])) / area, v = ((T[0] - R[0]) * (y - R[1]) - (x - R[0]) * (T[1] - R[1])) / area;
      if (u < 0 || v < 0 || u + v > 1) continue;
      const ang = Math.atan2(R[1] - y, R[0] - x + 0.01), ray = (Math.floor(ang * 22) & 1) === 0, tip = u;
      set(x, y, mixc(mixc(fin, [255, 255, 255], tip > 0.7 ? 0.35 : 0.05), [30, 60, 120], ray ? 0.3 : 0), 0.92);
    }
  }
  // the head: a gill line, the mouth, and the species' own touches
  { const gx = x0 + S.len * gillT, gt = (gx - x0) / S.len;   // the gill cover: a dark curve, a lit rim just behind it, the plate a shade darker
    for (let y = Math.ceil(topOf(gt)) + 2; y < botOf(gt) - 1; y++) { const cx2 = gx + Math.sin((y - cy) * 0.3) * 1.2;
      set(cx2, y, mixc(side, back, 0.6), S.glass ? 0.6 : 1); if (onBody(cx2 - 1, y)) set(cx2 - 1, y, mixc(col[y * W + Math.round(cx2 - 1)] || side, [255, 255, 255], 0.25), S.glass ? 0.6 : 1);
      for (let x = Math.round(cx2) + 1; x < x0 + S.len * (S.eye[0] - 0.03); x++) if (onBody(x, y) && (x + y) % 2 === 0) col[y * W + x] = mixc(col[y * W + x] || side, [0, 0, 0], 0.08); } }
  const my = cy + prof(0.97) * 0.35 + (S.angler ? 2 : 0);
  if (S.bill) for (let i = 0; i < S.bill; i++) { set(x1 + i, cy - 1 + i * 0.03, '#4a3a5a'); if (i < S.bill - 4) set(x1 + i, cy, '#8a7aa8'); }
  if (S.angler) {   // a huge jaw with crooked teeth, and the lure on its stalk, glowing
    for (let x = x1 - 9; x <= x1 + 1; x++) set(x, my, '#000000');
    for (let k = 0; k < 6; k++) { const x = x1 - 8 + k * 1.7; set(x, my - 1, '#f0ece0'); set(x + 0.8, my + 1, '#f0ece0'); if (k % 2) set(x, my - 2, '#f0ece0'); }
    const sx = x1 - 12, sy = topOf((sx - x0) / S.len); for (let i = 0; i < 12; i++) set(sx + i * 0.9, sy - Math.sin(i / 11 * Math.PI) * 7 - i * 0.2, '#3a2a2e');
    for (let a = -1; a <= 1; a++) for (let b = -1; b <= 1; b++) set(sx + 11.5 + a, sy - 3 + b, a || b ? '#a8ff70' : '#ffffff');
  } else {   // the mouth: a short line turning down at the corner, a lit lip above it, a nostril ahead of the eye
    const mc = mixc(back, [0, 0, 0], 0.65); set(x1, my, mc); set(x1 - 1, my, mc); set(x1 - 2, my + 0.6, mc); set(x1 - 3, my + 1, mc);
    set(x1 - 1, my - 1, mixc(side, [255, 255, 255], 0.3));
    set(x0 + S.len * Math.min(0.97, S.eye[0] + 0.07), cy - prof(S.eye[0]) * 0.4, mixc(back, [0, 0, 0], 0.5));
  }
  if (TOUCHES[id]) TOUCHES[id](K);
  if (S.teeth) { set(x1, my + 1, '#ffffff'); set(x1 - 2, my + 1, '#ffffff'); }
  if (S.beak) { for (const [a, b] of [[0, -1], [1, -1], [1, 0], [0, 1], [1, 1], [-1, -1], [-1, 1]]) set(x1 + a, my + b, '#f2ecdc'); set(x1 + 1, my, '#8a7a6a'); set(x1, my, '#8a7a6a'); }   // the parrot's beak: fused teeth
  if (S.upjaw) { set(x1 + 1, my - 1, mixc(back, [0, 0, 0], 0.5)); set(x1 + 1, my - 2, mixc(side, [0, 0, 0], 0.3)); set(x1 - 1, my - 1, mixc(back, [0, 0, 0], 0.65)); }   // the tarpon's jaw juts up
  if (S.lips) { set(x1, my - 1, mixc(back, [255, 200, 200], 0.4)); set(x1, my + 1, mixc(back, [255, 200, 200], 0.4)); }
  paintOutline();
  // highlight along the back, and a shine
  for (let x = x0 + 4; x < x1 - 3; x++) { const t = (x - x0) / S.len, y = Math.ceil(topOf(t)) + 1; if (A[y * W + Math.round(x)] > 0.5 && x % 2 === 0) set(x, y, mixc(col[y * W + Math.round(x)] || side, [255, 255, 255], S.glass ? 0.5 : 0.3), A[y * W + Math.round(x)]); }
  eye(x0 + S.len * S.eye[0], cy - prof(S.eye[0]) * 0.32 - (S.angler ? 1 : 0), S.eye[1], S.pale ? 'pale' : S.neon ? 'none' : 'w');
  return finish();

  function eye(ex, ey, r, kind) {   // a real fish eye, small, placed by hand: a dark rim, the iris behind, the pupil looking forward, a dot of light
    ex = Math.round(ex); ey = Math.round(ey);
    const rim = kind === 'none' ? [90, 0, 140] : mixc(back, [0, 0, 0], 0.72), P = kind === 'pale' ? [30, 40, 70] : [8, 6, 8];
    const I = hx(kind === 'pale' ? '#c8d8f0' : kind === 'y' ? '#e8d040' : kind === 'none' ? '#ff80ff' : S.iris || '#d8a838'), L = [255, 255, 255];
    const STAMP = kind === 'pale' ? ['.RRR.', 'RIILR', 'RIPPR', 'RIPPR', '.RRR.']   // the deep lanternfish: a big pale eye
      : kind === 'y' ? ['.I.', 'IPI', '.I.']                                        // the pike's other eyes: yellow, staring
      : kind === 'none' ? ['.R.', 'RIR', '.R.']                                     // the bright fish: no pupil at all
      : r >= 2.6 ? ['.RR.', 'RLPR', 'RIPR', '.RR.'] : ['.R.', 'IPR', '.R.'];
    const o = Math.floor(STAMP.length / 2);
    STAMP.forEach((row, b) => [...row].forEach((ch, a) => { const c = { R: rim, I, P, L }[ch]; if (c) set(ex - o + a, ey - o + b, c); }));
    if (STAMP.length === 3 && kind !== 'y' && kind !== 'none') set(ex, ey - 1, mixc(rim, L, 0.25));   // a glint on the rim
  }
  function paintOutline() {   // every empty pixel next to a painted one becomes the dark outline
    const out = [];
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const i = y * W + x; if (A[i] > 0) continue;
      if ((x > 0 && A[i - 1] > 0) || (x < W - 1 && A[i + 1] > 0) || (y > 0 && A[i - W] > 0) || (y < H - 1 && A[i + W] > 0)) out.push(i); }
    const oc = S.glass ? [60, 120, 130] : S.neon ? [90, 0, 140] : [30, 18, 24];
    for (const i of out) {   // the outline takes the colour of what it borders, much darker (warmer than flat black)
      const nb = [i - 1, i + 1, i - W, i + W].find((n) => n >= 0 && n < W * H && A[n] > 0 && col[n]);
      col[i] = nb != null && !S.glass && !S.neon ? mixc(col[nb], oc, 0.72) : oc; A[i] = S.glass ? 0.8 : 1; }
  }
  function finish() {
    for (let i = 0; i < W * H; i++) if (A[i] > 0 && col[i]) { d[i * 4] = col[i][0]; d[i * 4 + 1] = col[i][1]; d[i * 4 + 2] = col[i][2]; d[i * 4 + 3] = Math.round(A[i] * 255); }
    g.putImageData(img, 0, 0); return cv;
  }
}

const cache = new Map();
/** the portrait of a species as a data URL (painted once). id: a FISH id, or 'bright' for the Colour's catch */
export function fishArt(id) {
  if (!cache.has(id)) { const cv = paint(id); cache.set(id, cv ? cv.toDataURL() : ''); }
  return cache.get(id);
}
/** its silhouette (for a species you have only heard of): the same picture, all one colour */
export function fishShadow(id) {
  const k = id + ':shadow';
  if (!cache.has(k)) {
    const cv = paint(id); if (!cv) { cache.set(k, ''); return ''; }
    const g = cv.getContext('2d'); g.globalCompositeOperation = 'source-in'; g.fillStyle = '#5a4630'; g.fillRect(0, 0, W, H);
    cache.set(k, cv.toDataURL());
  }
  return cache.get(k);
}
export const FISH_ART_IDS = Object.keys(SPEC);
