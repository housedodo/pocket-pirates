// The four great ones must lie in open sea (owner, 2026-12-26): no island of the world of seed 1337 within CLEAR of a lair.
// node scripts/lair_checks.mjs   (needs a dev server: npx vite --port 5173 --host 127.0.0.1)
import { createRequire } from 'node:module';
const { chromium } = createRequire(import.meta.url)('playwright');
const CLEAR = 420;   // further than the haze lets you see on a clear day
const b = await chromium.launch({ args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
const p = await b.newPage();
await p.goto('http://127.0.0.1:5173/?autostart=1&fresh=1&shot=1&nomate=1');
await p.waitForFunction(() => window.__game, null, { timeout: 120000 });
const rows = await p.evaluate(async () => {
  const W = await import('/src/world.js'), S = await import('/src/sectors.js'), L = await import('/src/lairs.js'), isl = [];
  for (let cz = -34; cz <= 34; cz++) for (let cx = -34; cx <= 34; cx++) { const d = W.describeCell(cx, cz, 1337); if (d) isl.push(d); }
  return Object.entries(L.LAIRS).map(([id, l]) => {
    let gap = 1e9, name = '';
    for (const d of isl) { const g = Math.hypot(d.x - l.x, d.z - l.z) - d.r; if (g < gap) { gap = g; name = d.name; } }
    return { id, region: S.sectorAt(l.x, l.z, 1337).faction.id, r: Math.round(Math.hypot(l.x, l.z)), gap: Math.round(gap), name };
  });
});
await b.close();
let bad = 0;
for (const r of rows) { const ok = r.gap >= CLEAR; if (!ok) bad++; console.log(`${ok ? 'ok  ' : 'FAIL'} ${r.id}: ${r.region}, ${r.r} out, nearest land ${r.gap} (${r.name})`); }
if (new Set(rows.map((r) => r.region)).size !== rows.length) { console.log('FAIL two share a region'); bad++; }
process.exit(bad ? 1 : 0);
