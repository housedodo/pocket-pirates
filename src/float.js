// How a hull floats on the swell. One shared model for the player's ship and every other ship.
//  - The water under the hull is read at nine points along and across it and fitted with a plane: its mean height (heave), its slope along
//    the hull (pitch) and across it (roll). A hull longer than the short ripples rides the envelope of the waves, not each one.
//  - Buoyancy: heave is a stiff, well damped spring, so the hull follows the water closely; a hull cannot be pulled under the water below it by more than its
//    draft margin or thrown above the water by more than a small lift, however big the swell (the old soft spring let it lag a crest
//    and sink into the trough, which is what happened far out).
//  - Pitch and roll follow the slope with a little weight (a softer spring and some overshoot), and are limited so a steep face tips the
//    bow, never flips it.
import { waveHeight, drawnWaveHeight } from './ocean.js';

const clamp = (v, a, b) => Math.min(b, Math.max(a, v));

// made once (task R6): the sample points [along fraction of L, across fraction of B], scratch for their heights, and the result
const PTS = [[-0.5, 0], [-0.25, 0], [-0.15, 0], [0, 0], [0.15, 0], [0.25, 0], [0.5, 0], [0, -0.5], [0, 0.5], [-0.3, -0.45], [0.3, 0.45]], N = PTS.length;
const HA = new Float64Array(N), HC = new Float64Array(N), HY = new Float64Array(N), W = { mean: 0, centre: 0, along: 0, across: 0, lo: 0, hi: 0 };
/** the water under a hull of length L and beam B at (x, z) heading h: { mean, centre (the water right under the middle), along (slope, + is up toward the bow), across (+ up to starboard), lo, hi } */
export function hullWater(x, z, h, t, wave, L = 7.6, B = 3.8) {   // read over a stretch a little longer than the hull (a ship feels the swell, not every ripple)
  const fx = Math.sin(h), fz = -Math.cos(h), rx = Math.cos(h), rz = Math.sin(h);
  let sum = 0, sa = 0, sc = 0, saa = 0, scc = 0, lo = 1e9, hi = -1e9, centre = 0;
  for (let i = 0; i < N; i++) {
    const a = PTS[i][0], c = PTS[i][1], A = a * L, C = c * B;
    const y = waveHeight(x + fx * A + rx * C, z + fz * A + rz * C, t, wave);
    if (c === 0 && Math.abs(a) <= 0.15) centre += (a === 0 ? 0.5 : 0.25) * y;   // the water under the middle, smoothed over a short stretch (no ripples)
    HA[i] = A; HC[i] = C; HY[i] = y; sum += y; if (y < lo) lo = y; if (y > hi) hi = y;
  }
  const mean = sum / N;
  for (let i = 0; i < N; i++) { const A = HA[i], C = HC[i], y = HY[i]; sa += A * (y - mean); saa += A * A; sc += C * (y - mean); scc += C * C; }
  W.mean = mean; W.centre = centre; W.along = sa / (saa || 1); W.across = sc / (scc || 1); W.lo = lo; W.hi = hi;
  W.bow = HY[6]; W.stern = HY[0]; W.side = Math.max(HY[7], HY[8]); W.L = L; W.B = B;   // the water at the ends and the sides (the ends check below)
  W.x = x; W.z = z; W.h = h; W.t = t; W.amp = wave;   // where and when, for the deck check in rideWaves
  return W;   // one shared result: every caller reads it at once (ship.js, traffic.js) and keeps nothing
}

/** advance a floating state F = { y, vy, p, vp, r, vr } toward the water w (from hullWater). extra: { pitch, roll, lift } added to the targets */
export function rideWaves(F, w, dt, extra = {}) {
  const dtc = Math.min(dt, 0.05);
  // heave aims between the average and the water right under the middle: on a crest the average is lower than the crest itself, and a hull
  // that rides the average sits down in the wave (that is what put the ship under water); a hull rides high on the crest, a little above the trough
  const tY = 0.6 * w.centre + 0.4 * w.mean + (extra.lift ?? 0.12);
  const tP = clamp(Math.atan(w.along) * 0.9, -0.55, 0.55) + (extra.pitch || 0);
  const tR = clamp(Math.atan(w.across) * 0.85, -0.6, 0.6) + (extra.roll || 0);
  if (!(F.init)) { F.y = tY; F.vy = 0; F.p = tP; F.vp = 0; F.r = tR; F.vr = 0; F.init = true; F.ty = tY; F.tp = tP; F.tr = tR; F.wy = 0; F.wp = 0; F.wr = 0; }
  // how fast the water itself is rising or tilting (smoothed): the hull's spring damps against THAT speed, not against standing still,
  // so it rises and falls with the water instead of lagging behind it (a damped spring on its own always trails a moving target)
  if (dtc > 0) {
    const lp = Math.min(1, dtc * 8);
    F.wy += ((tY - F.ty) / dtc - F.wy) * lp; F.wp += ((tP - F.tp) / dtc - F.wp) * lp * 0.5; F.wr += ((tR - F.tr) / dtc - F.wr) * lp * 0.5;
    F.ty = tY; F.tp = tP; F.tr = tR;
  }
  const spring = (k, vk, tg, vt, wn, z) => { F[vk] += (wn * wn * (tg - F[k]) + 2 * z * wn * (vt - F[vk])) * dtc; F[k] += F[vk] * dtc; };
  if (dtc > 0) { spring('y', 'vy', tY, F.wy, 8, 0.9); spring('p', 'vp', tP, F.wp, 2.8, 0.85); spring('r', 'vr', tR, F.wr, 2.3, 0.85); }
  { const floor = Math.max(w.centre, w.mean) + (extra.lift ?? 0.12) - 0.35; if (F.y < floor) { F.y = floor; if (F.vy < F.wy) F.vy = F.wy; } }   // never driven under: in a big bouncing sea the spring could carry her below the water (owner, 2026-11-26)
  F.p = clamp(F.p, -0.6, 0.6); F.r = clamp(F.r, -0.65, 0.65);
  // a hull tips with the face of a wave but never flips: a hard limit on the angles
  if (F.p > 0.62) { F.p = 0.62; if (F.vp > 0) F.vp = 0; } else if (F.p < -0.62) { F.p = -0.62; if (F.vp < 0) F.vp = 0; }
  if (F.r > 0.68) { F.r = 0.68; if (F.vr > 0) F.vr = 0; } else if (F.r < -0.68) { F.r = -0.68; if (F.vr < 0) F.vr = 0; }
  // the hull floats: never below the water under its middle, never far above it
  const lowest = w.centre + 0.05, highest = Math.max(w.centre, w.mean) + 0.7;
  if (F.y < lowest) { F.y = lowest; if (F.vy < 0) F.vy = 0; }
  if (F.y > highest) { F.y = highest; if (F.vy > 0) F.vy = 0; }
  if (Math.abs(F.y - tY) > 4) { F.y = tY; F.vy = 0; }   // after a teleport
  // the ends and the sides stay out of the water (owner, 2026-11-19: "the boat sometimes still goes underwater going in and out of waves").
  // The middle was kept above the water, but on a short steep wave the pitch (a soft spring, and capped) lags the face and a whole end of
  // the hull sat under the crest. Now: tip the hull until neither end is deeper than SUB under the water at it; if no tilt within the limit
  // can do that (a crest at both ends, or a face steeper than the limit), lift it. The sides the same way, by lifting.
  const SUB = extra.sub ?? 0.45, hl = (w.L || 7.6) / 2, hb = (w.B || 3.8) / 2, SMAX = Math.sin(0.62);
  if (w.bow !== undefined) {
    let lo = (w.bow - SUB - F.y) / hl, hi = (F.y + SUB - w.stern) / hl;   // the bounds on sin(pitch): bow high enough, stern high enough
    lo = Math.max(lo, -SMAX); hi = Math.min(hi, SMAX);
    if (lo > hi) { const up = ((lo - hi) * hl) / 2; F.y += up; lo -= up / hl; hi += up / hl; if (F.vy < 0) F.vy = 0; }
    const sp = Math.sin(F.p), sn = Math.min(hi, Math.max(lo, sp));
    if (sn !== sp) { const np = Math.asin(clamp(sn, -SMAX, SMAX)); if ((np - F.p) * F.vp < 0) F.vp = 0; F.p = np; }
    const low = F.y - Math.abs(Math.sin(F.r)) * hb, deep = w.side - SUB - low;
    if (deep > 0) { F.y += deep; if (F.vy < 0) F.vy = 0; }
  }
  if (extra.deck && w.x !== undefined) keepDeckDry(F, w, extra.deck, extra.drawn, extra.dry ?? DRY);
  return F;
}

// The deck never goes under (owner, 2026-12-11: "it still dives into the water from time to time... the boat should never sink at all").
// Everything above keeps the hull near the water by its middle, its ends and its sides, read at a few points; in a storm or deep dread the
// sea is short and steep for her length and a corner of the deck between those points could still sit under a crest (measured: the
// rail under the drawn sea 7-18% of the time in storms and deep dread). So last of all: the real deck, its corners and the bow, is put
// where it is drawn (heave, pitch, roll) and checked against the water at each point; if any point is under, the whole hull is lifted
// until none is. Lifting, not tilting, so the pitch and roll still come from the water's slope. deck: a flat list of local x, y, z.
// drawn: check against the sea as drawn (the mesh) as well as the true water (the player's ship: what you look at all the time).
export const DRY = 0.12;   // how far above the water the lowest deck point is kept (units)
function keepDeckDry(F, w, deck, drawn, dry) {
  const cp = Math.cos(F.p), sp = Math.sin(F.p), cr = Math.cos(F.r), sr = Math.sin(F.r), ch = Math.cos(-w.h), sh = Math.sin(-w.h);
  let need = 0;
  for (let i = 0; i < deck.length; i += 3) {
    // YXZ: roll about the hull's length, then pitch about its beam, then the heading
    const lx = deck[i], ly = deck[i + 1], lz = deck[i + 2];
    const x1 = lx * cr - ly * sr, y1 = lx * sr + ly * cr;
    const y2 = y1 * cp - lz * sp, z2 = y1 * sp + lz * cp;
    const wx = w.x + x1 * ch + z2 * sh, wz = w.z - x1 * sh + z2 * ch;
    let sea = waveHeight(wx, wz, w.t, w.amp);
    if (drawn) sea = Math.max(sea, drawnWaveHeight(wx, wz, w.t, w.amp));
    const d = sea + dry - (F.y + y2);
    if (d > need) need = d;
  }
  if (need > 0) { F.y += need; if (F.vy < 0) F.vy = 0; F.dryLift = need; } else F.dryLift = 0;
}

// The bow meeting the sea (owner, 2026-12-15: "make the water and waves interact with the front of the boat ... just like real life boats").
// Read every frame after rideWaves: how deep the stem's foot is in the sea you see, against its own recent level (so a hull that rides high
// on purpose still reads), and how fast the water is climbing it. push (0..1): the stem pressed into a face, which swells the bow wave
// (wake.js); hit (0..1, one frame): the bow driving into a wave, which throws spray (spray.js). B is the caller's state object.
export const BOW_STEM = [0, 0.1, -3.7];   // the stem's foot, in the Gull's own frame (ship.js SECTIONS: the stem at z -3.9)
export const BOW_HIT = 3.2, BOW_HIT_SPAN = 4, BOW_GAP = 0.45;   // units/s the water must climb the stem to throw spray; the span to full; seconds between
export function bowSea(B, F, w, sp, dt, stem = BOW_STEM) {
  const cp = Math.cos(F.p), spn = Math.sin(F.p), cr = Math.cos(F.r), sr = Math.sin(F.r), ch = Math.cos(-w.h), sh = Math.sin(-w.h);
  const [lx, ly, lz] = stem;
  const x1 = lx * cr - ly * sr, y1 = lx * sr + ly * cr, y2 = y1 * cp - lz * spn, z2 = y1 * spn + lz * cp;
  const wx = w.x + x1 * ch + z2 * sh, wz = w.z - x1 * sh + z2 * ch;
  const sea = Math.max(waveHeight(wx, wz, w.t, w.amp), drawnWaveHeight(wx, wz, w.t, w.amp));
  const d = sea - (F.y + y2);   // + : the water stands higher up the stem
  const dtc = Math.min(dt, 0.05);
  if (!B.init || Math.abs(d - B.prev) > 3) { B.init = true; B.base = d; B.prev = d; B.rate = 0; B.push = 0; B.gap = 0; }
  B.base += (d - B.base) * Math.min(1, dtc / 2.5);
  if (dtc > 0) B.rate += ((d - B.prev) / dtc - B.rate) * Math.min(1, dtc * 14);
  B.prev = d;
  const rel = d - B.base, go = clamp((sp - 0.12) / 0.3, 0, 1);
  const tp = clamp((rel + 0.1) / 0.55, 0, 1) * go;
  B.push += (tp - B.push) * Math.min(1, dtc * (tp > B.push ? 9 : 3));   // swells fast, falls back slower
  B.gap = Math.max(0, B.gap - dt); B.hit = 0;
  if (B.rate > BOW_HIT && sp > 0.25 && B.gap <= 0) { B.hit = clamp((B.rate - BOW_HIT) / BOW_HIT_SPAN, 0.15, 1) * (0.45 + 0.55 * Math.min(1, sp)); B.gap = BOW_GAP; }
  B.x = wx; B.z = wz; B.sea = sea; B.rel = rel;
  return B;
}
