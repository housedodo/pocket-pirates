// Can the Gull outrun the Red Widow? (owner, 2026-12-02: she must be faster than the player's ship, always.)
//   npx vite --port 5173 --host 127.0.0.1 &   then   NODE_PATH=$(npm root -g) node scripts/widow_chase.cjs [url] [secs]
// Best sails and hull, trim full, running dead downwind; the Widow starts 120 astern. Logs the gap, both speeds and whether she is
// still hostile. PASS when the gap at the end is smaller than at the start and she never gave up.
const { chromium } = require('playwright');
const URL = process.argv[2] || 'http://127.0.0.1:5173', SECS = +(process.argv[3] || 70);
(async () => {
  const b = await chromium.launch({ executablePath: '/opt/pw-browsers/chromium', args: ['--no-sandbox', '--use-gl=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  const p = await b.newPage({ viewport: { width: 480, height: 270 } }); p.on('framenavigated', (f) => console.log('NAV', f.url().slice(0, 60))); const errs = []; p.on('pageerror', (e) => errs.push(String(e)));
  await p.goto(`${URL}/?dev=1&autostart=1&fresh=1&nomate=1&time=0.5&x=-300&z=520&shot=1`); await p.waitForTimeout(9000); await p.waitForFunction(() => window.__game && window.__game.spawnCrew && window.__game.ship, null, { timeout: 60000 });
  const out = await p.evaluate(async ([SECS]) => {
    const g = window.__game, st = g.state, S = g.ship;
    Object.assign(st.upgrades, { sails: 3, hull: 3, rudder: 2, lantern: 2 }); st.goals.i = 30; st.story.free = false; g.setDread(0.3);
    const hd = () => g.wind.dir;
    S.heading = hd(); S.trim = 1;
    const bx = -Math.sin(hd()), bz = Math.cos(hd());   // straight astern of a ship running downwind
    const w = g.spawnCrew('wolves', S.pos.x + bx * 120, S.pos.z + bz * 120);
    const log = [], t0 = performance.now(); let gaveUp = false, last = -1e9, maxSpd = 0;
    while (performance.now() - t0 < SECS * 1000) {
      S.heading = hd(); S.trim = 1; S.hp = S.maxHp || S.hp;
      const d = Math.hypot(S.pos.x - w.x, S.pos.z - w.z); maxSpd = Math.max(maxSpd, S.speed);
      if (!w.hostile) gaveUp = true;
      if (performance.now() - last > 4000) { last = performance.now(); log.push({ t: Math.round((performance.now() - t0) / 1000), gap: Math.round(d), gull: +S.speed.toFixed(1), widow: +(w.speed * (w.struck ? 0.12 : w.rig == null ? 1 : 0.3 + 0.7 * w.rig)).toFixed(1), hostile: w.hostile, windK: +g.wind.strength.toFixed(2) }); }
      await new Promise((r) => setTimeout(r, 60));
    }
    return { log, gaveUp, maxSpd };
  }, [SECS]);
  for (const r of out.log) console.log(JSON.stringify(r));
  const first = out.log[0].gap, lastGap = out.log[out.log.length - 1].gap, ok = lastGap < first && !out.gaveUp;
  console.log(`${ok ? 'PASS' : 'FAIL'}  gap ${first} -> ${lastGap}, Gull top ${out.maxSpd.toFixed(1)}, she gave up: ${out.gaveUp}, errors: ${errs.length}`);
  await b.close(); process.exit(ok ? 0 : 1);
})();
