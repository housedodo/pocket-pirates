const { chromium } = require('playwright'); const url = process.argv[2], tag = process.argv[3];
(async () => { const b = await chromium.launch({ args: ['--no-sandbox', '--use-gl=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] }); const p = await b.newPage({ viewport: { width: 320, height: 180 } });
  p.on('pageerror', (e) => console.log('ERR', e.message));
  await p.goto(url + '/?autostart=1&fresh=1&nomate=1&shot=1&time=0.42'); await p.waitForFunction(() => window.__game && __game.world.islands.size > 0, null, { timeout: 60000 });
  await p.evaluate(async () => { const O = await import('/src/objectives.js'); __game.state.goals.i = O.MAIN_GOALS.findIndex((g) => g.id === 'table'); window.E = await import('/src/core/engine.js'); });
  const cdp = await p.context().newCDPSession(p); await cdp.send('Profiler.enable'); await cdp.send('Profiler.setSamplingInterval', { interval: 500 });
  for (const [n, x, z] of [['whisker', 'H3,12', 0], ['tamaHarbour', 'H0,-1', 1], ['nightStorm', 700, 500]]) {
    await p.evaluate(([x, z]) => { if (typeof x === 'string') { const [a, c] = x.slice(1).split(',').map(Number), d = __game.world.desc(a, c); __game.teleport(d.x + d.r + 30, d.z + 10, 0); if (z) setTimeout(() => __game.openHarbour(x.slice(1), 'market'), 1500); } else { __game.closeHarbour && __game.closeHarbour(); __game.state.time = 0.95; __game.teleport(x, z, 0); } }, [x, z]); await p.waitForTimeout(4000);
    await cdp.send('Profiler.start');
    const fr = await p.evaluate(async () => { const t0 = performance.now(); let n = 0, c = 0, tr = 0; const r = E.renderer; const a0 = r.info.autoReset; r.info.autoReset = false; while (performance.now() - t0 < 5000) { r.info.reset(); await new Promise((q) => requestAnimationFrame(q)); n++; if (r.info.render.calls > c) { c = r.info.render.calls; tr = r.info.render.triangles; } } r.info.autoReset = a0; return { n, calls: c, tris: tr, geos: r.info.memory.geometries, tex: r.info.memory.textures, progs: r.info.programs.length }; });
    const { profile } = await cdp.send('Profiler.stop'); const self = {}, byId = new Map(profile.nodes.map((q) => [q.id, q]));
    profile.samples.forEach((id, i) => { const q = byId.get(id), f = q.callFrame, k = f.functionName + ' ' + f.url.split('/').pop().split('?')[0] + ':' + f.lineNumber; self[k] = (self[k] || 0) + (profile.timeDeltas[i] || 0) / 1000; });
    const idle = Object.entries(self).filter(([k]) => /^\((idle|program)\)/.test(k)).reduce((a, [, v]) => a + v, 0), tot = Object.values(self).reduce((a, v) => a + v, 0);
    console.log(tag, n, JSON.stringify(fr), 'js ms/frame', ((tot - idle) / fr.n).toFixed(1)); console.log(Object.entries(self).sort((a, q) => q[1] - a[1]).slice(0, 13).map(([k, v]) => `   ${(v / fr.n).toFixed(2)} ${k}`).join('\n'));
  } await b.close(); })().catch((e) => { console.log(e.stack); process.exit(1); });
