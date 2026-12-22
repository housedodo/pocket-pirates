// The Eclipse Rift: the ending sky of "She Rises", drawn as a 320x180 pixel picture and scaled up with nearest-neighbour.
// No blur, no bloom, no gradients: every pixel is one of nine palette colours, and every soft edge is a 4x4 Bayer dither.
// The opening is drawn by the renderer below; the loop and the lock are the painted six-frame sheet (eclipserift_sheet.js, embedded),
// and the renderer draws the loop too if the sheet is not there.
//
//   const rift = createEclipseRift(canvas);          // canvas gets 320x180 and image-rendering: pixelated
//   rift.setEndingPhase('opening' | 'loop' | 'ending_lock', t);   // t in seconds inside the phase
//   rift.eclipseOpenAmount  // 0..1, for the audio / credits to follow
//   rift.pinpointActive     // true while the red point is lit (false in its two-frame dropout)

import { RIFT_SHEET } from './eclipserift_sheet.js';
export const W = 320, H = 180;
export const PAL = { void: '#07050c', ink: '#1b1538', dusk: '#241c4c', slate: '#3c3848', haze: '#4a4458', gold: '#ecd69c', ivory: '#f4ecd0', red: '#ff2a12' };
const hex = (s) => [parseInt(s.slice(1, 3), 16), parseInt(s.slice(3, 5), 16), parseInt(s.slice(5, 7), 16)];
const C = {}; for (const k in PAL) C[k] = hex(PAL[k]);

export const OPEN_LEN = 2.0, LOOP_LEN = 6.25, FPS = 12;
const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map((v) => (v + 0.5) / 16);
const CX = Math.round(0.50 * W), CY = Math.round(0.44 * H), HORIZON = Math.round(0.78 * H);
const R_CORONA = 0.17 * H, RIFT_HALF = 0.41 * H;
const PIN_DX = Math.round(0.035 * W), PIN_DY = Math.round(0.01 * H);
const BOAT_X = Math.round(0.36 * W), BOAT_Y = Math.round(0.88 * H);

const hash = (a, b) => { let h = (a * 374761393 + b * 668265263) | 0; h = (h ^ (h >>> 13)) * 1274126177 | 0; return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };
const smooth = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
const step = (v, n) => Math.round(v * n) / n;   // the picture moves in steps, never smoothly

// stepped angular noise: 24 sectors, each pushed in or out, blended only between neighbours' hashes then quantised
function angNoise(th, seed) {
  const u = (th + Math.PI) / (Math.PI * 2) * 24, i = Math.floor(u), f = u - i;
  const a = hash(i % 24, seed), b = hash((i + 1) % 24, seed);
  return Math.round((a + (b - a) * f) * 6) / 6 - 0.5;
}

/** the state of the picture at one moment: everything the pixel pass needs */
export function riftState(phase, t) {
  const s = { open: 1, corona: 1, rings: 1, scar: 1, spin: 0, slit: 1, shift: 0, tip: 0, pin: true, lock: false };
  if (phase === 'opening') {   // a rift that opens slowly: a scar draws down the sky, widens to a slit, and the eclipse grows out of the slit
    const k = Math.min(1, Math.max(0, t / OPEN_LEN));
    s.open = step(k, 40);
    s.scarLen = step(smooth(0, 0.4, k), 60);                          // the scar draws itself, top to bottom, slowly
    s.slit = step(smooth(0.3, 0.85, k), 30);                           // the scar parts into a slit
    s.corona = k < 0.4 ? 0 : step(smooth(0.4, 0.92, k), 40);           // the eclipse's black grows out of the slit, its corona with it
    s.rings = step(smooth(0.5, 1, k), 40);                             // and the rings round it, last
    s.tip = 0; s.pin = k > 0.95; s.spin = k * 0.5;
    return s;
  }
  s.scarLen = 1; s.spin = 0.5 + (phase === 'loop' ? t * 0.02 : 0);
  if (phase === 'ending_lock') { s.lock = true; s.shift = 0; return s; }
  const f = Math.floor(((t % LOOP_LEN) / LOOP_LEN) * 75);   // 75 frames at 12 fps = 6.25s
  if (f >= 30 && f < 34) s.shift = f < 32 ? 1 : 0, s.slit = f < 32 ? 0.8 : 1.0, s.asym = true;   // an asymmetric 1px slit step
  if (f >= 50 && f < 52) s.pin = false;                                                          // two frames: the red point drops out
  if (f >= 50 && f < 54) s.tip = (f % 2) ? -3 : 2;                                               // the tips flicker
  if (f >= 70) { s.lock = true; s.shift = 0; }                                                   // void lock
  return s;
}

function paintSky(img, s) {
  const d = img.data;
  for (let y = 0; y < HORIZON; y++) for (let x = 0; x < W; x++) {
    const dx = x - CX, dy = (y - CY) / 0.94, th = Math.atan2(dy, dx);
    const r0 = Math.hypot(dx, dy);
    const n = angNoise(th + s.spin * 0.15, 3), n2 = angNoise(th * 2 + r0 * 0.02 - s.spin, 9);
    const ecc = 1 + 0.07 * Math.cos(th - 0.5);                              // slightly eccentric rings
    const r = r0 / ecc / (R_CORONA * Math.max(0.0001, s.corona || 0.0001));
    let col;
    const bayer = BAYER[(y & 3) * 4 + (x & 3)];
    const pick = (a, b, v) => (v > bayer ? b : a);
    if (s.corona <= 0) { col = HORIZ(y, x, bayer, s); }
    else if (r < 1) col = C.void;
    else if (r < 1.07) col = pick(C.ivory, C.gold, (r - 1) / 0.07 + 0.15 * n);   // crisp corona band
    else if (r < 1.13) col = pick(C.gold, C.slate, (r - 1.07) / 0.06);           // its dithered edge
    else {
      // outward: haze -> slate -> dusk -> ink -> void, the bands pushed and pulled by the stepped cloud noise
      const ramp = [C.haze, C.slate, C.dusk, C.ink, C.void, C.ink, C.void, C.void, C.void];
      const p = ((r - 1.13) / 2.1 + 0.28 * n + 0.18 * n2) * s.rings * 3.6 + (1 - s.rings) * 3;
      const pi = Math.min(ramp.length - 2, Math.max(0, Math.floor(p))), v = p - pi;
      col = pick(ramp[pi], ramp[pi + 1], v);
            // the horizon haze lifts the low sky
      const hz = smooth(HORIZON - 16, HORIZON, y);
      if (hz > 0) col = pick(col, C.ink, hz * 0.7);
    }
    const o = (y * W + x) * 4; d[o] = col[0]; d[o + 1] = col[1]; d[o + 2] = col[2]; d[o + 3] = 255;
  }
}
function HORIZ(y, x, bayer, s) {   // before the corona exists: a dark, ringed, empty sky
  const dx = x - CX, dy = y - CY, r = Math.hypot(dx, dy * 1.1), n = angNoise(Math.atan2(dy, dx), 5);
  const p = (r / 60 + 0.4 * n) * 1.2;
  const ramp = [C.void, C.ink, C.dusk, C.ink, C.void];
  const i = Math.min(3, Math.max(0, Math.floor(p))); const v = p - i;
  return v > bayer ? ramp[i + 1] : ramp[i];
}

function px(img, x, y, c) { if (x < 0 || y < 0 || x >= W || y >= H) return; const o = (y * W + x) * 4; img.data[o] = c[0]; img.data[o + 1] = c[1]; img.data[o + 2] = c[2]; img.data[o + 3] = 255; }

function paintRift(img, s) {
  const half = Math.round(RIFT_HALF * (s.scarLen || 1)) + (s.tip || 0);   // a flicker moves the tips by a few pixels
  for (let y = -half; y <= half; y++) {
    const u = Math.abs(y) / half;
    // spindle: widest in the middle, a 1px stepped needle at the tips; lock makes it narrower and dead still
    const wmax = (s.lock ? 3.2 : 5.5) * s.slit;
    let w = Math.floor(wmax * Math.pow(1 - u, 1.7) * (1 + 0.35 * Math.max(0, 1 - Math.abs(y) / 9)));   // a bulge at the middle
    const sh = s.asym ? (y < 0 ? s.shift : -s.shift) : 0;                                           // upper tip steps one way, lower the other
    const cx = CX + sh;
    if (w <= 0) { if (s.open > 0.05) px(img, cx, CY + y, C.ivory); continue; }
    for (let x = -w; x <= w; x++) px(img, cx + x, CY + y, Math.abs(x) === w ? C.ivory : C.void);
  }
}
function paintPin(img, s) {
  if (!s.pin) return; px(img, CX + PIN_DX, CY + PIN_DY, C.red);   // strictly one pixel, inside the right half of the black, never centred
}

function paintSea(img, s, t) {
  const d = img.data;
  for (let y = HORIZON; y < H; y++) {
    const rowT = (y - HORIZON) / (H - HORIZON);
    for (let x = 0; x < W; x++) {
      const bayer = BAYER[(y & 3) * 4 + (x & 3)];
      // dark indigo bands, a hair lighter at the horizon; one row of haze right on the line
      let col;
      if (y === HORIZON) col = C.slate;
      else {
        const band = Math.floor(rowT * 4 + 0.35 * hash(y, 1)), ramp = [C.dusk, C.ink, C.ink, C.void, C.void];
        col = (rowT * 4 + 0.35 * hash(y, 1)) % 1 > bayer ? ramp[Math.min(3, band) + 1] : ramp[Math.min(3, band)];
      }
      const o = (y * W + x) * 4; d[o] = col[0]; d[o + 1] = col[1]; d[o + 2] = col[2]; d[o + 3] = 255;
    }
    // the sparkle trail: dashes under the eclipse, wider toward us; it only shines while the corona does
    if (s.corona >= 0.5) {
      const span = 22 + rowT * 44, dash = 2 + Math.floor(hash(y, 7) * 5);
      for (let x = CX - Math.ceil(span); x <= CX + span; x += 1) {
        const q = Math.floor((x + Math.floor(hash(y, 3) * 9)) / dash), f = Math.abs(x - CX) / span;
        const on = hash(q, y) > 0.35 + 0.6 * f * f;
        if (on && (y & 1) === (rowT < 0.5 ? 0 : hash(y, 4) > 0.5 ? 1 : 0)) px(img, x, y, hash(q, y + 11) > 0.55 ? C.ivory : (f > 0.55 ? C.slate : C.gold));
      }
    }
  }
}

function paintBoat(img, t, ink = C.void) {
  const bob = Math.round(Math.sin(t * 0.8)), ox = BOAT_X, oy = BOAT_Y + bob;   // one pixel, slowly: the Gull ignores the sky
  // hull: a low shallow bowl, 14 wide; mast and a triangular sail leaning aft
  for (let x = -7; x <= 7; x++) px(img, ox + x, oy, ink);
  for (let x = -6; x <= 6; x++) px(img, ox + x, oy + 1, ink);
  for (let x = -4; x <= 4; x++) px(img, ox + x, oy + 2, ink);
  for (let y = 1; y <= 15; y++) px(img, ox, oy - y, ink);
  for (let y = 2; y <= 14; y++) for (let x = 1; x <= Math.floor((15 - y) * 0.7) + 1; x++) px(img, ox + x, oy - y, ink);
  for (let x = -7; x <= -5; x++) px(img, ox + x, oy - 1 - (x === -7 ? 1 : 0), ink);   // the bow
  px(img, ox - 6, oy, C.gold);   // the 1px hull lamp
  // the dark reflection under her
  for (let x = -5; x <= 5; x++) px(img, ox + x, oy + 4, C.void);
}

/** one whole 320x180 picture into an ImageData, deterministic for (phase, t) */
export function renderRift(img, phase, t, sky = false) {
  const s = riftState(phase, t);
  paintSky(img, s);
  if (s.slit <= 0) {   // the opening scar before the slit: a single vertical pixel line
    const half = Math.round(RIFT_HALF * s.scarLen);
    for (let y = -half; y <= half; y++) px(img, CX, CY + y, C.ivory);
  } else paintRift(img, s);
  paintPin(img, s);
  if (!sky) { paintSea(img, s, t); paintBoat(img, phase === 'opening' ? t : t + OPEN_LEN); }
  return s;
}

// the loop's six painted frames: which one shows when (seconds into the 6.25s loop), and whether the red point is lit in it
export const LOOP_TIMELINE = [
  { frame: 0, end: 1.40, pin: true }, { frame: 1, end: 1.80, pin: true }, { frame: 2, end: 3.00, pin: true },
  { frame: 3, end: 3.25, pin: false }, { frame: 4, end: 4.75, pin: true }, { frame: 5, end: LOOP_LEN, pin: true },
];
export function sheetFrame(phase, t) {
  if (phase === 'ending_lock') return LOOP_TIMELINE[5];
  const c = ((t % LOOP_LEN) + LOOP_LEN) % LOOP_LEN;
  return LOOP_TIMELINE.find((f) => c < f.end) || LOOP_TIMELINE[5];
}

/** sky-only: the sea rows go clear, and the picture's edge dissolves to clear by the same Bayer dither, so it sits in the real sky */
function skyMask(img, s) {
  const d = img.data, g = s ? Math.min(1, Math.max(0.06, s.corona * 0.9, s.rings)) : 1, gy = s ? s.scarLen : 1;   // while it opens, only what has opened shows
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const nd = Math.hypot((x - CX) / (155 * g), (y - CY) / (85 * Math.max(g, gy))), b = BAYER[(y & 3) * 4 + (x & 3)];
    const keep = y >= HORIZON ? 0 : nd < 0.72 ? 1 : nd > 1 ? 0 : ((1 - nd) / 0.28 > b ? 1 : 0);
    d[(y * W + x) * 4 + 3] = keep ? 255 : 0;
  }
}

/** the player: `rift.setEndingPhase(phase, t)` draws it. The opening (0-2s) is always drawn by the procedural renderer; the loop and the
 *  lock use the painted sheet once it has loaded (the Gull is still drawn over it, so she keeps her own bob) and the procedural loop before that.
 *  Pass { sheet: url } to use another sheet, or { sheet: null } to stay procedural.
 *  { sky: true }: for the 3D sky (abyss.js): no sea, no Gull, and a dithered clear edge. */
export function createEclipseRift(canvas, opts = {}) {
  canvas.width = W; canvas.height = H;
  canvas.style.imageRendering = 'pixelated';
  const ctx = canvas.getContext('2d', { willReadFrequently: true }); ctx.imageSmoothingEnabled = false;
  const img = ctx.createImageData(W, H), sky = !!opts.sky;
  let sheet = null;
  const load = (url) => { if (!url) return; const im = new Image(); im.onload = () => { if (im.width === W * 6 && im.height === H) sheet = im; }; im.src = url; };
  load(opts.sheet === undefined ? RIFT_SHEET : opts.sheet);
  const api = {
    eclipseOpenAmount: 0, pinpointActive: false, usingSheet: false, phase: 'opening', t: 0,
    setEndingPhase(phase, t) {
      api.phase = phase; api.t = t;
      api.eclipseOpenAmount = phase === 'opening' ? Math.min(1, Math.max(0, t / OPEN_LEN)) : 1;
      if (sheet && phase !== 'opening') {
        const f = sheetFrame(phase, t);
        ctx.drawImage(sheet, f.frame * W, 0, W, H, 0, 0, W, H);
        const px2 = ctx.getImageData(0, 0, W, H); if (!sky) paintBoat(px2, t + OPEN_LEN, C.ink);   // lighter than the sheet's black sea, so she reads
        if (phase === 'loop' && t < 0.5) {   // the first half second: an ordered-dither dissolve from the opening's last picture to the painted sky
          const from = ctx.createImageData(W, H); renderRift(from, 'opening', OPEN_LEN, sky);
          for (let y = 0; y < HORIZON + 40; y++) for (let x = 0; x < W; x++) if (t / 0.5 < BAYER[(y & 3) * 4 + (x & 3)]) { const o = (y * W + x) * 4; px2.data[o] = from.data[o]; px2.data[o + 1] = from.data[o + 1]; px2.data[o + 2] = from.data[o + 2]; }
          if (!sky) paintBoat(px2, t + OPEN_LEN, C.ink);
        }
        if (sky) skyMask(px2, null);
        ctx.putImageData(px2, 0, 0);
        api.pinpointActive = f.pin; api.usingSheet = true; return;
      }
      api.usingSheet = false;
      const s = renderRift(img, phase, t, sky); if (sky) skyMask(img, s); ctx.putImageData(img, 0, 0);
      api.pinpointActive = !!s.pin;
    },
  };
  return api;
}
