// Which side the ship is on, how far round she has gone, and how much of each variation shows. No drawing here.
import { HUT } from './params.js';

const DEG = 180 / Math.PI;
export const wrap = (a) => ((a % 360) + 540) % 360 - 180;   // -180..180
export const bearingOf = (dx, dz) => (Math.atan2(dx, -dz) * DEG + 360) % 360;   // north is -z
const ramp = (a, b, x) => { const t = Math.max(0, Math.min(1, (x - a) / (b - a))); return t * t * (3 - 2 * t); };

export function newState() {
  return { bearing: 180, prev: null, cum: 0, lap: 1, w: { n: 0, e: 0, s: 1, w: 0 }, l2: 0, l3: 0, crossedSeam: false };
}

/** dx, dz: ship from island; near: 0..1 how much picture there is */
export function updateState(s, dx, dz, near, dt) {
  s.crossedSeam = false;
  if (near <= 0) { s.prev = null; s.cum = 0; s.lap = 1; s.l2 = s.l3 = 0; return s; }
  const b = bearingOf(dx, dz);
  if (s.prev != null) {
    const step = wrap(b - s.prev);
    if (Math.abs(step) < 90) {   // (a jump is a teleport, not sailing)
      s.cum += step;
      const was = wrap(s.prev - HUT.seamBearing), is = wrap(b - HUT.seamBearing);
      if (was * is < 0 && Math.abs(was) < 90 && near > 0.5) s.crossedSeam = true;
    }
  }
  s.prev = s.bearing = b;
  s.lap = 1 + Math.floor(Math.abs(s.cum) / 360);
  // the four sides: each 90 wide, neighbours sharing a blend, the four always adding to one
  const part = (centre) => 1 - ramp(45 - HUT.blend / 2, 45 + HUT.blend / 2, Math.abs(wrap(b - centre)));
  const w = { n: part(0), e: part(90), s: part(180), w: part(270) }, sum = w.n + w.e + w.s + w.w || 1;
  for (const k of Object.keys(w)) w[k] /= sum;
  s.w = w;
  // the laps come on slowly, so nothing changes under your eye
  const ease = 1 - Math.exp(-dt * 0.35);
  s.l2 += ((s.lap >= 2 ? 1 : 0) - s.l2) * ease;
  s.l3 += ((s.lap >= 3 ? 1 : 0) - s.l3) * ease;
  return s;
}
