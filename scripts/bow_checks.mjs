// Bow check (2026-12-15): `node scripts/bow_checks.mjs [seconds]`. Sails the float model like float_checks.mjs and counts how often the bow
// throws spray (float.js bowSea hit) and how hard it presses the bow wave (push), in calm, rain, storm and dread. No browser. A tuning aid:
// calm water should throw little, a storm or the deep a lot.
globalThis.window = globalThis.window || {};
globalThis.location = { search: '', href: 'http://x/', hostname: 'x' };
globalThis.localStorage = { getItem() { return null; }, setItem() {}, removeItem() {} };
import path from 'path'; import { fileURLToPath } from 'url';
const SRC = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../src');
const { WATER } = await import(SRC + '/ocean.js');
const { hullWater, rideWaves, bowSea } = await import(SRC + '/float.js');
function run({ amp, rough, secs, speed, seed, dt = 1 / 60 }) {
  WATER.rough = rough; WATER.isl = [];
  const F = {}, B = {}; let x = 400 * seed, z = -300 * seed, h = seed, t = 50 * seed, n = 0, hits = 0, big = 0, pushSum = 0, pushHi = 0, rateHi = 0;
  for (let k = 0; k < secs / dt; k++) {
    t += dt; h += dt * 0.08 * Math.sin(t * 0.05 + seed); const v = speed * (0.6 + 0.4 * Math.sin(t * 0.03));
    x += Math.sin(h) * v * dt; z += -Math.cos(h) * v * dt;
    const w = hullWater(x, z, h, t, amp), spn = Math.min(1.3, v / 11);
    rideWaves(F, w, dt, { lift: 0.52 - 0.1 * spn, pitch: 0.05 * spn, roll: -Math.sin(1.2) * 0.16 * 0.8 });
    bowSea(B, F, w, spn, dt);
    if (k * dt < 5) continue;
    n++; if (B.hit > 0) { hits++; if (B.hit > 0.6) big++; } pushSum += B.push; pushHi = Math.max(pushHi, B.push); rateHi = Math.max(rateHi, B.rate);
  }
  const min = n * dt / 60;
  return { perMin: hits / min, bigPerMin: big / min, push: pushSum / n, pushHi, rateHi };
}
const CASES = [['calm, clear', 1.3, 0.0], ['light rain', 1.0, 0.03], ['storm (dread 0)', 2.8, 1.0], ['mid dread 0.5', 1.6, 0.4],
  ['deep dread 0.85', 1.45 * 1.3 * 1.35, 0.85], ['dread 0.85 + storm', 1.45 * 1.35 * 1.3 * 2.17, 1.0]];
const secs = +(process.argv[2] || 120);
for (const [name, amp, rough] of CASES) for (const speed of [4, 8, 11]) {
  const R = [1, 2, 3].map((seed) => run({ amp, rough, secs, speed, seed })), a = (k) => (R.reduce((s, r) => s + r[k], 0) / R.length).toFixed(2);
  console.log(`${name.padEnd(20)} speed ${String(speed).padStart(2)} | spray ${a('perMin').padStart(6)}/min (big ${a('bigPerMin').padStart(5)}) | push mean ${a('push')} max ${a('pushHi')} | climb max ${a('rateHi')} u/s`);
}
