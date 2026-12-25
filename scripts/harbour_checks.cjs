// The harbours (harbourlooks.js), headless: `node scripts/harbour_checks.cjs [url] [folder for pictures] [ids]`. 26 of them, no two names alike, no two with the
// same region and style, each with paints and a landmark of its own that stands clear; none beyond LAST; an old save keeps what it still needs.
const { chromium } = require('playwright');
const URL = process.argv[2] || 'http://127.0.0.1:5173', OUT = process.argv[3], ONLY = process.argv[4] && process.argv[4].split(' ');
let bad = 0; const rec = (ok, n, note = '') => { if (!ok) bad++; console.log(`${ok ? 'ok  ' : 'FAIL'} ${n} ${note}`); };
(async () => {
  const b = await chromium.launch({ args: ['--no-sandbox', '--use-gl=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  const p = await b.newPage({ viewport: OUT ? { width: 480, height: 300 } : { width: 320, height: 180 }, deviceScaleFactor: OUT ? 2 : 1 }); const errs = [];
  p.on('pageerror', (e) => errs.push(e.message)); p.on('console', (m) => { if (m.type() === 'error') errs.push(m.text()); });
  await p.goto(`${URL}/?autostart=1&fresh=1&nomate=1&time=0.45`); await p.waitForFunction(() => window.__game && window.__game.world.islands.size > 0, null, { timeout: 60000 });
  const R = await p.evaluate(async () => {
    const W = await import('/src/world.js'), H = await import('/src/harbourlooks.js'), C = await import('/src/clearings.js'), hs = [], names = {}; let far = 0;
    for (let i = -34; i <= 34; i++) for (let j = -34; j <= 34; j++) { const d = W.describeCell(i, j, 1337); if (!d) continue; if (Math.hypot(d.x, d.z) < 2600) (names[d.name] = names[d.name] || []).push(d.id); if (d.type === 'harbour') { if (Math.hypot(d.x, d.z) > H.LAST) far++; else hs.push({ id: d.id, name: d.name, style: d.style, region: d.region, mark: d.mark }); } }
    const st = { seed: 1337, job: { toId: '13,7', toName: 'Harbour Anvil' }, passenger: null, quests: [{ toId: '6,0', toName: 'Harbour Lorow' }], story: {}, rumoured: {}, discovered: { '13,7': { name: 'Harbour Anvil', type: 'harbour', x: 1445, z: 767 }, '19,4': { name: 'Isle of Vel', type: 'harbour', x: 2100, z: 440 }, '6,0': { name: 'Harbour Lorow', type: 'harbour', x: 660, z: 0 } } };
    H.settleHarbours(st); const old = { kept: !!W.describeCell(13, 7, 1337), gone: !W.describeCell(19, 4, 1337), chart: Object.keys(st.discovered).sort().join(' '), name: st.quests[0].toName + '/' + st.discovered['6,0'].name };
    return { hs, far, dup: Object.entries(names).filter(([, v]) => v.length > 1).map(([n]) => n), looks: H.HARBOURS, old };
  });
  rec(R.hs.length === 26 && R.far === 0, '26 harbours, and none beyond the last', `${R.hs.length}, ${R.far}`);
  rec(!R.dup.length, 'every place has its own name', R.dup.join(', '));
  const stem = (n) => n.replace(/^(Harbour|Port|Haven|Little|The|Isle of|Rest of)\s+/, '').toLowerCase(), lev = (a, c) => { const m = [...Array(a.length + 1)].map((_, i) => [i]); for (let j = 0; j <= c.length; j++) m[0][j] = j; for (let i = 1; i <= a.length; i++) for (let j = 1; j <= c.length; j++) m[i][j] = Math.min(m[i - 1][j] + 1, m[i][j - 1] + 1, m[i - 1][j - 1] + (a[i - 1] !== c[j - 1])); return m[a.length][c.length]; };
  const close = []; R.hs.forEach((a, i) => R.hs.slice(i + 1).forEach((c) => { if (lev(stem(a.name), stem(c.name)) < 3) close.push(`${a.name} / ${c.name}`); })); rec(!close.length, 'and no two sound alike', close.join(', '));
  const uniq = (f) => new Set(R.hs.map(f)).size === R.hs.length;
  rec(uniq((h) => h.region + h.style), 'no two share a region and a village style', R.hs.map((h) => h.region + h.style).filter((x, i, a) => a.indexOf(x) !== i).join(' ')); rec(uniq((h) => h.mark || h.id), 'each has a landmark of its own'); rec(uniq((h) => JSON.stringify((R.looks[h.id] || {}).kit || h.id)), 'and its own paints');
  rec(R.old.kept && R.old.gone && R.old.chart === '13,7 6,0' && R.old.name === 'Longnet/Longnet', 'an old save keeps the harbour its job leads to, and the new names', JSON.stringify(R.old));
  const marks = R.hs.filter((h) => h.mark && (!ONLY || ONLY.includes(h.id))), res = [];
  for (const h of marks) {
    const s = await p.evaluate(async (h) => {
      const G = window.__game, { rt } = await import('/src/core/runtime.js'), W = await import('/src/world.js'), d = W.describeCell(...h.id.split(',').map(Number), 1337), a = d.dockTh, R = W.shoreR(d, a);
      if (!window.__bare) { window.__bare = 1; const c = [...document.querySelectorAll('canvas')].sort((a, b) => b.clientWidth * b.clientHeight - a.clientWidth * a.clientHeight)[0]; c.classList.add('sea'); const y = document.createElement('style'); y.textContent = 'body * { visibility: hidden !important } canvas.sea { visibility: visible !important }'; document.head.appendChild(y); } G.weather.force = { cloud: 0.15, rain: 0, storm: 0, fog: 0 }; rt.forced = 0.1; G.state.story.wall = 9999;
      G.teleport(d.x + Math.cos(a) * (R + 45), d.z + Math.sin(a) * (R + 45), 0);
      const t0 = Date.now(); while (Date.now() - t0 < 9000 && !(G.world.islands.get(h.id) && G.world.islands.get(h.id).desc.markAt)) await new Promise((r) => setTimeout(r, 60));
      rt.camOverride = { pos: [d.x + Math.cos(a + 0.45) * (R + 24), 15 + d.H, d.z + Math.sin(a + 0.45) * (R + 24)], look: [d.x, d.H * 0.6 + 2, d.z] };
      const m = (G.world.islands.get(h.id) || { desc: {} }).desc.markAt; return m && { near: +m.near.toFixed(1), y: +m.y.toFixed(1) }; }, h);
    res.push([h.name, s]); if (OUT) { await p.waitForTimeout(1500); await p.screenshot({ path: `${OUT}/${h.id}.png` }); }
  }
  const poor = res.filter(([, s]) => !s || s.near < 1.6); rec(!poor.length, 'every landmark stands, clear of the houses', JSON.stringify(poor.length ? poor : res.map(([n, s]) => s.near)));
  rec(!errs.length, 'no errors', errs.slice(0, 3).join(' | '));
  await b.close(); console.log(bad ? `${bad} FAILED` : 'PASSED'); process.exit(bad ? 1 : 0);
})();
