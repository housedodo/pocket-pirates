// Float check (2026-12-11, RULES 24f): `node scripts/float_checks.mjs [seconds]`. Sails the Gull's float model (float.js) through the sea's
// own wave function in calm, rain, storm and dread, in the open sea, and reads her deck and rails against the sea as DRAWN (the 5-unit
// ocean mesh) every frame, and the hull's colour line and bowsprit tip (ship.js hullKeep, 2026-12-15). Fails if any is ever under. Also prints how she moves (pitch, roll, heave) so a fix that pins her
// flat would show. No browser: about half a minute. The deck points copy ship.js hullDeck (ship.js cannot load outside a browser).
globalThis.window = globalThis.window || {};
globalThis.location = { search: '', href: 'http://x/', hostname: 'x' };
globalThis.localStorage = { getItem() { return null; }, setItem() {}, removeItem() {} };
import path from 'path'; import { fileURLToPath } from 'url';
const SRC = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../src');
const { waveHeight, WATER } = await import(SRC + '/ocean.js');
const { hullWater, rideWaves } = await import(SRC + '/float.js');
const FIX = true;
const SECTIONS = [{ z: 3.0, w: 0.95, deck: 1.0 }, { z: 2.0, w: 1.25, deck: 0.95 }, { z: 0.5, w: 1.4, deck: 0.85 }, { z: -1.0, w: 1.3, deck: 0.85 }, { z: -2.2, w: 0.95, deck: 1.0 }, { z: -3.2, w: 0.45, deck: 1.35 }, { z: -3.9, w: 0.05, deck: 1.75 }];
const DECK = []; for (const s of SECTIONS.slice(0, -1)) { DECK.push(0, s.deck - 0.38, s.z); for (const sd of [1, -1]) DECK.push(sd * s.w * 0.84, s.deck - 0.38, s.z, sd * s.w, s.deck, s.z); } DECK.push(0, 1.75, -3.9);
const KEEL = [-0.05, -0.3, -0.45, -0.45, -0.3, -0.05, 0.25];
const SIDE = []; SECTIONS.slice(0, -1).forEach((s, i) => { const mid = (s.deck + KEEL[i]) / 2; SIDE.push([s.w * 0.92, mid, s.z], [-s.w * 0.92, mid, s.z]); }); SIDE.push([0, 2.05, -6.0]);   // the colour line down each side (the hull's upper band must show) and the bowsprit tip
const EXTRA = process.env.SIDE_M !== '0' ? (() => { const m = +(process.env.SIDE_M || 0.1),   // ship.js hullKeep SIDE_M (SIDE_M=0 for the old deck-only list)
   a = []; for (const [x, y, z] of SIDE) a.push(x, y - (m - 0.12), z); return a; })() : [];
const DECKX = DECK.concat(EXTRA);
const PTS = []; for (const s of SECTIONS) { PTS.push([s.w, s.deck, s.z], [-s.w, s.deck, s.z]); PTS.push([0, s.deck - 0.38, s.z]); }
function meshH(x, z, t, amp) {
  const ix = Math.floor(x / 5), iz = Math.floor(z / 5), u = x / 5 - ix, v = z / 5 - iz;
  const ha = waveHeight(ix * 5, iz * 5, t, amp), hb = waveHeight(ix * 5, iz * 5 + 5, t, amp), hc = waveHeight(ix * 5 + 5, iz * 5 + 5, t, amp), hd = waveHeight(ix * 5 + 5, iz * 5, t, amp);
  return u + v <= 1 ? ha + u * (hd - ha) + v * (hb - ha) : hc + (1 - u) * (hb - hc) + (1 - v) * (hd - hc);
}
// world position of a local hull point: rotation order YXZ: R = Ry(-h) Rx(p) Rz(r)
function world(P, x0, y0, z0, h, p, r) {
  let [x, y, z] = P;
  let c = Math.cos(r), s = Math.sin(r); [x, y] = [x * c - y * s, x * s + y * c];
  c = Math.cos(p); s = Math.sin(p); [y, z] = [y * c - z * s, y * s + z * c];
  const a = -h; c = Math.cos(a); s = Math.sin(a); [x, z] = [x * c + z * s, -x * s + z * c];
  return [x0 + x, y0 + y, z0 + z];
}
export function run({ amp, rough, secs = 600, dt = 1 / 60, speed = 8, seed = 1, isl = [] }) {
  WATER.rough = rough; WATER.isl = isl;
  const F = {}; let x = 400 * seed, z = -300 * seed, h = seed, t = 50 * seed;
  let n = 0, under = 0, underTrue = 0, worst = 0, worstT = 0, floorWet = 0, sumP = 0, sumR = 0, maxP = 0, maxR = 0, heaveLo = 1e9, heaveHi = -1e9, wlo = 1e9, whi = -1e9, worstAt = null;
  let air = 0, maxGap = 0, sideWet = 0, worstSide = 0; let vacc = 0, maxAcc = 0, pvy = 0;
  for (let k = 0; k < secs / dt; k++) {
    t += dt; h += dt * 0.08 * Math.sin(t * 0.05 + seed); const sp = speed * (0.6 + 0.4 * Math.sin(t * 0.03));
    x += Math.sin(h) * sp * dt; z += -Math.cos(h) * sp * dt;
    const w = hullWater(x, z, h, t, amp); const spn = Math.min(1.3, sp / 11);
    rideWaves(F, w, dt, { lift: 0.52 - 0.1 * spn, pitch: 0.05 * spn, roll: -Math.sin(1.2) * 0.22 * 0.8, ...(FIX ? { deck: DECKX, drawn: true } : {}) });
    if (k * dt < 5) continue;   // settle
    n++;
    let lowest = 1e9, lowT = 1e9, fl = 1e9;
    for (let i = 0; i < PTS.length; i++) {
      const [wx, wy, wz] = world(PTS[i], x, F.y, z, h, F.p, F.r);
      const d = wy - meshH(wx, wz, t, amp), dT = wy - waveHeight(wx, wz, t, amp);
      if (i % 3 === 2) fl = Math.min(fl, d); else { lowest = Math.min(lowest, d); lowT = Math.min(lowT, dT); }
    }
    { let g = 1e9; for (const kz of [2, 0.5, -1, -2.2]) { const [kx, ky, kzw] = world([0, -0.4, kz], x, F.y, z, h, F.p, F.r); g = Math.min(g, ky - waveHeight(kx, kzw, t, amp)); } if (g > 0.3) air++; maxGap = Math.max(maxGap, g); }
    { let sd = 1e9; for (const P of SIDE) { const [wx, wy, wz] = world(P, x, F.y, z, h, F.p, F.r); sd = Math.min(sd, wy - meshH(wx, wz, t, amp)); } if (sd < 0) sideWet++; worstSide = Math.min(worstSide, sd); }
    if (lowest < 0) under++; if (lowT < 0) underTrue++; if (fl < 0) floorWet++;
    if (lowest < worst) { worst = lowest; worstAt = { t: +t.toFixed(2), p: +F.p.toFixed(2), r: +F.r.toFixed(2) }; } worstT = Math.min(worstT, lowT);
    sumP += Math.abs(F.p); sumR += Math.abs(F.r); maxP = Math.max(maxP, Math.abs(F.p)); maxR = Math.max(maxR, Math.abs(F.r));
    heaveLo = Math.min(heaveLo, F.y); heaveHi = Math.max(heaveHi, F.y); wlo = Math.min(wlo, w.centre); whi = Math.max(whi, w.centre);
    const acc = (F.vy - pvy) / dt; pvy = F.vy; vacc += acc * acc; maxAcc = Math.max(maxAcc, Math.abs(acc));
  }
  const pct = (a) => +(100 * a / n).toFixed(2);
  return { railUnderPct: pct(under), railUnderTruePct: pct(underTrue), floorWetPct: pct(floorWet), worstRail: +worst.toFixed(2), worstRailTrue: +worstT.toFixed(2),
    meanPitchDeg: +(sumP / n * 57.3).toFixed(1), maxPitchDeg: +(maxP * 57.3).toFixed(0), meanRollDeg: +(sumR / n * 57.3).toFixed(1), maxRollDeg: +(maxR * 57.3).toFixed(0),
    heave: +(heaveHi - heaveLo).toFixed(1), waterRange: +(whi - wlo).toFixed(1), rmsAcc: +Math.sqrt(vacc / n).toFixed(1), airPct: pct(air), sideWetPct: pct(sideWet), worstSide: +worstSide.toFixed(2), maxGap: +maxGap.toFixed(1), worstAt };
}
const CASES = [
  ['calm, clear', 1.3, 0.0], ['light rain', 1.0, 0.03], ['storm (dread 0)', 2.8, 1.0], ['mid dread 0.5', 1.6, 0.4],
  ['deep dread 0.85', 1.45 * 1.0 * 1.3 * 1.35, 0.85], ['full dread 1.0', 1.9 * 1.4 * 1.3, 0.85], ['dread 0.85 + storm', 1.45 * 1.35 * 1.3 * 2.17, 1.0], ['dread 1 + reef storm', 1.9 * 1.4 * 1.3 * 2.95, 1.0],
];
const secs = +(process.argv[2] || 120); let bad = 0;
for (const [name, amp, rough] of CASES) for (const speed of [0, 11]) {
  const R = [1, 2, 3].map((seed) => run({ amp, rough, secs, speed, seed }));
  const m = (k, f = Math.max) => f(...R.map((r) => r[k]));
  if (m('railUnderPct') > 0 || m('sideWetPct') > 0) bad++;
  console.log(`${m('railUnderPct') > 0 || m('sideWetPct') > 0 ? 'FAIL' : 'ok  '} ${name.padEnd(22)} wave ${amp.toFixed(1).padStart(4)} speed ${String(speed).padStart(2)} | deck under the drawn sea ${m('railUnderPct')}% of frames (worst ${m('worstRail', Math.min)}) | pitch mean/max ${m('meanPitchDeg')}/${m('maxPitchDeg')} deg, roll ${m('meanRollDeg')}/${m('maxRollDeg')} deg | side line wet ${m('sideWetPct')}% (worst ${m('worstSide', Math.min)}) | keel >0.3 clear ${m('airPct')}% max ${m('maxGap')} | heave ${m('heave')} on water ${m('waterRange')}`);
}
process.exit(bad ? 1 : 0);
