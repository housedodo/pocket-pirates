// What stands in the water at the harbours is solid, and every pier can still be reached (world.js readEdges, quaySolids):
//   node scripts/edge_checks.cjs [url] [picdir]      about a minute; the Workshop's report measures the same for every island
const { chromium } = require('playwright'); const URL = process.argv[2] || 'http://127.0.0.1:5173', PIC = process.argv[3];
(async () => {
  const b = await chromium.launch({ executablePath: '/opt/pw-browsers/chromium', args: ['--no-sandbox', '--use-gl=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  const p = await b.newPage({ viewport: { width: 640, height: 360 }, deviceScaleFactor: PIC ? 2 : 1 }), errs = []; p.on('pageerror', (e) => errs.push(e.message));
  await p.goto(`${URL}/?autostart=1&fresh=1&shot=1&nomate=1&time=0.42`); await p.waitForFunction(() => window.__game && __game.world.islands.has('0,-1'), null, { timeout: 60000 });
  const r = await p.evaluate(async () => {
    const { World, Island } = await import('/src/world.js'), W = __game.world, bad = [], ms = []; let n = 0, circles = 0;
    for (let cx = -21; cx <= 21; cx++) for (let cz = -21; cz <= 21; cz++) {
      const d = W.desc(cx, cz); if (!d || d.type !== 'harbour') continue;
      const have = W.islands.get(`${cx},${cz}`), t = performance.now(), isl = have || new Island(d, false); if (!have) ms.push(performance.now() - t); n++;
      const alone = { islands: new Map([[d.id, isl]]), tide: 0 }, hit = (q) => World.prototype.collide.call(alone, q, 2.2), th = d.dock.th, at = [d.x + d.dock.x, d.z + d.dock.z];
      // straight in from the open sea to the mooring: the ship ends as near to it as if the edges were not there
      const come = (q, tx, tz) => { let near = 99, d0 = Math.hypot(tx - q.x, tz - q.z); for (let k = 0; k < d0 * 4; k++) { const dx = tx - q.x, dz = tz - q.z, l = Math.hypot(dx, dz); near = Math.min(near, l); if (l < 0.5) break; q.x += dx / l * 0.25; q.z += dz / l * 0.25; hit(q); } return near; };
      for (const a of [-0.12, 0, 0.12]) { const from = () => ({ x: at[0] + Math.cos(th + a) * 40, z: at[1] + Math.sin(th + a) * 40 }), now = come(from(), ...at), ed = d.edges; d.edges = null; const was = come(from(), ...at); d.edges = ed; if (now > was + 1) bad.push([d.name, 'pier', a, Math.round(was * 10) / 10, Math.round(now * 10) / 10]); }
      // and from the sea at each thing in the water: the ship never comes onto it
      for (const e of d.edges || []) { circles++; const l = Math.hypot(e.x, e.z), near = come({ x: d.x + e.x * (1 + 14 / l), z: d.z + e.z * (1 + 14 / l) }, d.x + e.x, d.z + e.z); if (near < 2) { bad.push([d.name, 'through', Math.round(e.x), Math.round(e.z), +near.toFixed(1), +(l / Math.hypot(d.dock.x, d.dock.z)).toFixed(2)]); break; } }
      if (!have) isl.dispose();
    }
    ms.sort((a, b) => a - b); return { n, circles, bad, build: [ms[ms.length >> 1], ms[ms.length - 1]].map(Math.round) };
  });
  console.log(`${r.n} harbours, ${r.circles} circles, an island built in ${r.build[0]} ms (most ${r.build[1]})`); for (const x of r.bad) console.log('FAIL', JSON.stringify(x));
  const ok = r.n > 20 && !r.bad.length && !errs.length; if (errs.length) console.log(errs.slice(0, 3)); await b.close(); console.log(ok ? 'PASSED' : 'FAILED'); process.exit(ok ? 0 : 1);
})();
