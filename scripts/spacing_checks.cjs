// Spacing checks (2026-12-01; docs/proposals/world/SIX_ISLANDS.md section 3). With the dev server up:
//   npx vite --port 5173 --host 127.0.0.1 &   then   node scripts/spacing_checks.cjs [url]
// Rolls seeds 1337, 11, 2024 and 90210 over cells -22..22 and checks, per seed:
//   1. shore-to-shore gap between any two islands          >= 24
//   2. harbour to harbour, centre to centre                >= 160   (hand-made places and the fog harbour pair are listed, not failed)
//   3. a named place's ring or decor edge to the next shore >= 60   (seed 1337 only: the six places exist there)
//   4. widest open water (radius of the biggest circle that touches no island) with its centre inside r 1950: <= 460
//      (centres inside 330 of the Halved Isle's fog bank and beyond the Edge are left out)
//   5. per ring (300 wide, out to 1950), neighbour hop (centre to the nearest other island), 90th percentile <= 260
// It prints PASS or FAIL per rule and per seed, and lists what broke. Nothing moves an island (RULES 24b): a rule that fails on
// rolled islands of other seeds is reported as found. Headless; nothing here judges how it looks.
const { chromium } = require('playwright');
const URL = (process.argv[2] && !process.argv[2].startsWith('--')) ? process.argv[2] : 'http://127.0.0.1:5173';
const SEEDS = [1337, 11, 2024, 90210];
const LIM = { gap: 24, harbour: 160, named: 60, open: 460, hop: 260 };
const CLEARED_LIM = { open: 500, hop: 270 };   // seed 1337: the owner's eight clearings (src/clearings.js, 2026-12-25) leave wider water on purpose
const limOf = (seed) => (seed === 1337 ? CLEARED_LIM : LIM);
let fails = 0;
const rec = (ok, what) => { console.log(`${ok ? 'PASS' : 'FAIL'}  ${what}`); if (!ok) fails++; };

async function census(p, seed) {
  return p.evaluate(async ([seed, NAMED_SEED]) => {
    const W = await import('/src/world.js'), N = await import('/src/namedisles.js');
    const isl = [];
    for (let cx = -22; cx <= 22; cx++) for (let cz = -22; cz <= 22; cz++) {
      const d = W.describeCell(cx, cz, seed); if (!d) continue;
      let mx = 0; for (let k = 0; k < 48; k++) mx = Math.max(mx, W.shoreR(d, (k / 48) * Math.PI * 2));
      const own = seed === NAMED_SEED && d.named ? N.NAMED[d.named] : null;
      const hand = !!(d.lm || d.fogHaven || d.heskLight || d.id === '0,-1' || d.id === '-2,-1');
      let ext = mx; if (own) ext = Math.max(mx, own.ringR || 0) + (own.kind === 'harbour' ? 20 : 0);   // a harbour's pier end, the Depths' ring
      isl.push({ id: d.id, name: d.name, x: d.x, z: d.z, R: mx, ext, harbour: d.type === 'harbour', named: d.named || null, hand, lm: d.lm || null });
    }
    return isl;
  }, [seed, 1337]);
}

function check(isl, seed) {
  const n = isl.length, out = { gap: [], harb: [], harbHand: [], named: [], open: null, hops: {} };
  const D = (a, b) => Math.hypot(a.x - b.x, a.z - b.z);
  for (let i = 0; i < n; i++) for (let j = i + 1; j < n; j++) {
    const a = isl[i], b = isl[j], c = D(a, b);
    if (c > 700) continue;
    const g = c - a.R - b.R;
    if (g < LIM.gap) out.gap.push(`${a.name}/${b.name} ${g.toFixed(0)}`);
    if (a.harbour && b.harbour && c < LIM.harbour) (a.hand || b.hand ? out.harbHand : out.harb).push(`${a.name}/${b.name} ${c.toFixed(0)}`);
  }
  for (const a of isl) if (a.named) {
    let best = 1e9, who = '';
    for (const b of isl) if (b !== a) { const g = D(a, b) - a.ext - b.R; if (g < best) { best = g; who = b.name; } }
    out.named.push({ name: a.name, gap: best, who });
  }
  const halved = isl.find((q) => q.lm === 'halved' || /Halved/.test(q.name || '')), hx = halved ? halved.x : 1e9, hz = halved ? halved.z : 1e9;
  let wide = { r: 0, x: 0, z: 0 };
  for (let x = -1950; x <= 1950; x += 40) for (let z = -1950; z <= 1950; z += 40) {
    if (Math.hypot(x, z) > 1950 || Math.hypot(x - hx, z - hz) < 330) continue;
    let r = 1e9; for (const q of isl) { const d = Math.hypot(x - q.x, z - q.z) - q.R; if (d < r) { r = d; if (r < wide.r) break; } }
    if (r > wide.r) wide = { r, x, z };
  }
  out.open = wide;
  const rings = {};
  for (const a of isl) {
    const rr = Math.hypot(a.x, a.z); if (rr >= 1950) continue;
    let hop = 1e9; for (const b of isl) if (b !== a) hop = Math.min(hop, D(a, b));
    const k = Math.floor(rr / 300); (rings[k] = rings[k] || []).push(hop);
  }
  for (const [k, l] of Object.entries(rings)) { l.sort((a, b) => a - b); out.hops[k] = { n: l.length, p90: l[Math.min(l.length - 1, Math.floor(l.length * 0.9))] }; }
  return out;
}

(async () => {
  const b = await chromium.launch({ executablePath: '/opt/pw-browsers/chromium', args: ['--no-sandbox', '--use-gl=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  const p = await (await b.newContext({ viewport: { width: 320, height: 200 } })).newPage();
  await p.goto(`${URL}/?shot=1`, { waitUntil: 'load' });
  for (const seed of SEEDS) {
    const isl = await census(p, seed), o = check(isl, seed);
    console.log(`\nseed ${seed}: ${isl.length} islands, ${isl.filter((q) => q.harbour).length} harbours`);
    rec(!o.gap.length, `seed ${seed}: shore gap >= ${LIM.gap} between any two islands${o.gap.length ? ` (${o.gap.length} pairs: ${o.gap.slice(0, 6).join('; ')})` : ''}`);
    rec(!o.harb.length, `seed ${seed}: harbours >= ${LIM.harbour} apart${o.harb.length ? ` (${o.harb.join('; ')})` : ''}`);
    if (o.harbHand.length) console.log(`      (hand-made pairs, not counted: ${o.harbHand.join('; ')})`);
    if (seed === 1337) {
      const bad = o.named.filter((q) => q.gap < LIM.named);
      rec(o.named.length === 10 && !bad.length, `seed ${seed}: each of the ten named places >= ${LIM.named} clear of its ring or decor edge (${o.named.map((q) => `${q.name} ${q.gap.toFixed(0)}`).join(', ')})`);
    }
    rec(o.open.r <= limOf(seed).open, `seed ${seed}: widest open water inside r 1950 is radius ${o.open.r.toFixed(0)} at (${o.open.x},${o.open.z}) (limit ${limOf(seed).open})`);
    const hb = Object.entries(o.hops).filter(([, v]) => v.p90 > limOf(seed).hop);
    rec(!hb.length, `seed ${seed}: neighbour hop p90 <= ${limOf(seed).hop} in every ring (${Object.entries(o.hops).map(([k, v]) => `${k * 300}-${k * 300 + 300}: ${Math.round(v.p90)}`).join(', ')})`);
  }
  await b.close();
  console.log(`\n${fails ? `SPACING CHECKS FAILED (${fails})` : 'SPACING CHECKS PASSED'}`);
  process.exit(fails ? 1 : 0);
})().catch((e) => { console.error(e); process.exit(1); });
