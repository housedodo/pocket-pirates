// The seven chapters, start to Table, headless: `node scripts/chapter_checks.cjs [url] [folder for pictures]`. From chapter III's hut on each goal is met the way a
// player meets it (a flag the game itself sets, a place sailed to, the paper read at Tama), never skipped, so a goal nobody can finish, a wall that
// does not open, a hut that does not come or go, or a change at Tama that is missing shows up here. Needs a dev server; one browser.
const { chromium } = require('playwright');
const URL = process.argv[2] || 'http://127.0.0.1:5173', OUT = process.argv[3];
let bad = 0; const rec = (ok, n, note = '') => { if (!ok) bad++; console.log(`${ok ? 'ok  ' : 'FAIL'} ${n} ${note}`); };
(async () => {
  const b = await chromium.launch({ args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  const p = await b.newPage({ viewport: { width: 640, height: 360 }, deviceScaleFactor: OUT ? 2 : 1 }); const errs = [];
  p.on('pageerror', (e) => errs.push(e.message)); p.on('console', (m) => { if (m.type() === 'error') errs.push(m.text()); });
  await p.goto(`${URL}/?autostart=1&fresh=1&shot=1&time=0.35`); await p.waitForFunction(() => window.__game && window.__game.world.islands.size > 0, null, { timeout: 240000 });
  await p.evaluate(async () => {
    const O = await import('/src/objectives.js'), W = window; W.O = O; W.G = W.__game; W.st = G.state; st.story.edge = 1; st.story.onbAll = true; st.goals.started = true;
    W.id = () => (G.objectives.current || {}).id; W.fast = () => { const o = G.objectives; o.mate.queue.length = 0; if (o.mate.cur) { o.mate.cur = null; o.mate.el.style.display = 'none'; } o.gap = 0; };
    W.HT = await import('/src/systems/hutmove.js'); W.HC = await import('/src/systems/homecoming.js'); W.HW = await import('/src/systems/hutword.js'); W.C = await import('/src/clues.js');
    setInterval(fast, 50);
  });
  const until = (f, a, what, ms = 90000) => p.waitForFunction(f, a, { timeout: ms, polling: 100 }).then(() => true, () => { rec(false, `stuck: ${what}`); return false; });
  const at = (goal) => until((g) => id() === g && !G.objectives.pending, goal, `waiting for ${goal}`);
  const gate = () => p.evaluate(() => { const r = G.gateRadius(); return r === Infinity ? 'open' : r; });
  const frames = (n) => p.evaluate(async (n) => { for (let i = 0; i < n; i++) await new Promise((r) => requestAnimationFrame(r)); }, n);
  const shot = async (name, o) => { if (!OUT) return; await p.evaluate((o) => { document.getElementById('hud').style.visibility = 'hidden'; st.time = 0.42; G.setOverride(o); }, o); await frames(8); await p.screenshot({ path: `${OUT}/${name}.png` }); await p.evaluate(() => { G.setOverride(null); document.getElementById('hud').style.visibility = ''; }); };
  // chapters I and II are only stepped through here (their goals did not change), and the walls are read
  rec(await gate() === 430, 'I: the wall at 430');
  await p.evaluate(() => { while (id() !== 'home2') G.logbook.d.skipGoal(); }); rec(await gate() === 820, 'II: the wall at 820');
  const papers = [];
  const homeNight = async (n, goal, next, wall) => {
    await at(goal); await p.evaluate(() => { G.teleport(0, -600, 0); }); await frames(4);
    const before = await gate();
    rec(await p.evaluate(() => st.story.tama) === n, `home ${n}: Tama has changed while nobody was there`);
    await p.evaluate(() => { G.teleport(40, -118, 0); st.time = 0.45; }); await until(() => { const i = G.world.islands.get('0,-1'); return i && !i.stale; }, null, 'Tama');
    await p.evaluate(async () => { const isl = [...G.world.islands.values()].find((i) => i.desc.id === '0,-1'); HC.homeDock(isl.desc); }); await frames(6);
    rec(await p.evaluate(() => id()) === goal, `home ${n}: not before the paper is read`);
    { const pp = await p.evaluate(() => st.life.paper); rec(!!pp && !pp.read, `home ${n}: a new paper lies there`); papers.push(pp); }
    if (n === 4) rec(/First time in Tama/.test(await p.evaluate(() => (HC.strangerAt(G.world.desc(0, -1)) || {}).text || '')), 'home 4: they greet you as a stranger');
    await shotTama(n);
    const day = await p.evaluate(() => { G.openHarbour('0,-1', 'market'); document.getElementById('hbPaper').offsetParent ? document.getElementById('hbPaper').click() : document.getElementById('readPaper').click(); return st.dayN; }); await frames(4); await p.evaluate(() => G.closeModal(true)); await at(next); rec(await p.evaluate(() => st.dayN) === day, `home ${n}: no night needed`);
    rec(true, `home ${n}: reading it opens ${next}`); const w = await gate(); rec(w === wall, `the wall at ${wall}`, `(was ${before}, is ${w})`);
  };
  const shotTama = async (n) => { if (!OUT) return;
    const g = await p.evaluate(() => { const d = G.world.desc(0, -1), k = d.dockGeom, th = d.dock.th; return { x: d.x, z: d.z, c: Math.cos(th), s: Math.sin(th), z1: k.z1, H: d.H }; });
    const P = (r, side, y) => [g.x + g.c * r - g.s * side, y, g.z + g.s * r + g.c * side];
    await p.evaluate(() => G.teleport(70, -118, 0));
    if (n === 1) await shot('tama1_chair', { pos: P(g.z1 - 6.5, 1.0, 3.2), look: P(g.z1, -0.7, 1.0) });
    if (n === 2) await shot('tama2_post', { pos: P(g.z1 - 6.2, 1.2, 2.6), look: P(g.z1 - 5.2, -1.6, 1.4) });
    if (n >= 2) await shot(`tama${n}_village`, { pos: P(4, 0, 46), look: P(-1, 0, 3) });
    if (n === 5) await shot('tama5_side', { pos: P(-30, 24, 20), look: P(0, 0, 4) }); };
  await homeNight(1, 'home2', 'bottles', 820);
  await p.evaluate(() => { while (id() !== 'bottles') G.logbook.d.skipGoal(); });
  rec(await p.evaluate(() => !G.world.hutShown && !st.story.hutKnown), 'III: no hut before anybody speaks of it');
  await p.evaluate(() => { while (id() !== 'hut') G.logbook.d.skipGoal(); }); await at('hut');
  const seen = [];
  const hutThrow = async (k, next, how, refuse) => {
    if (k > 1) { await at(['', '', 'hut4', 'hut5', 'hut6'][k]);
      rec(await p.evaluate(() => !G.world.hutShown && !st.story.hutKnown), `throw ${k}: the hut stands nowhere yet`); }
    if (how) await p.evaluate(async (how) => { G.teleport(0, -500, 0);
      if (how === 'pier') { const d = [...G.world.islands.values()].map((i) => i.desc).find((d) => d.type === 'harbour' && d.id !== '0,-1') || G.world.desc(0, -1); window.said = HW.pierWord({ ...d, id: 'x' }, true); }
      if (how === 'chart') st.dayN += 3;
      if (how === 'music') { const h = G.world.hutDesc; st.time = 0.95; G.teleport(h.x + 380, h.z, 0); } }, how);
    if (!await until(() => st.story.hutKnown && G.world.hutShown, null, `throw ${k} heard by ${how}`, 240000)) return;
    const h = await p.evaluate(() => { const d = G.world.hutDesc; return { id: d.id, R: Math.round(Math.hypot(d.x, d.z)), blight: !!d.blight, x: d.x, z: d.z, r: d.r, gate: G.gateRadius() }; });
    rec(h.blight && !seen.includes(h.id) && h.R < h.gate, `throw ${k}: the hut stands on ${h.id}, ${h.R} out, inside the fog`, `heard: ${how || 'before'}`); seen.push(h.id);
    await p.evaluate((h) => { G.setDread(0.4); st.time = 0.45; G.teleport(h.x + h.r + 26, h.z, 0); }, h); await until((i) => G.world.islands.has(i), h.id, 'the island'); await frames(6);
    await shot(`hut${k}`, { pos: [h.x + h.r + 14, 11, h.z + 14], look: [h.x, 4, h.z] });
    await p.evaluate(() => G.openModal('hut')); await frames(3);
    await p.evaluate((sel) => { const x = document.querySelector(sel); if (x.disabled || x.style.display === 'none') throw new Error(sel + ' is not offered'); x.click(); }, refuse ? '#hutSet' : '#hutRoll');
    await until((k) => (st.story.huts || 0) >= k, k, `throw ${k} counts`, 120000); if (OUT) await p.screenshot({ path: `${OUT}/hut${k}_in.png` });
    await p.evaluate(() => { G.closeModal(true); document.getElementById('demoend').classList.remove('show'); G.setDread(null); }); await at(next);
    await p.evaluate((h) => G.teleport(h.x + 420, h.z, 0), h); await until(() => !G.world.hutShown && !st.story.hutKnown, null, 'the hut goes');
    rec(true, `throw ${k} ${refuse ? 'refused' : 'made'}: the hut is gone again`, JSON.stringify(await p.evaluate(() => ({ tone: st.story.tone, rolls: st.hut.rolls.map((r) => r.n), refused: st.hut.refused || 0 }))));
  };
  await hutThrow(1, 'home3', null);
  await homeNight(2, 'home3', 'writes', 1250);
  const read = (r) => p.evaluate((r) => { const c = C.CLUES.filter((c) => c.region === r && (c.gear === 'bell' || c.gear === 'boat' || C.regionSeen({ story: { seen: { [c.id]: 1 } } }, r))); C.markSeen(st, c[0].id); return C.regionSeen(st, r); }, r);
  rec(await read('free') && await read('lantern') && await p.evaluate(() => id()) === 'writes', 'IV: one of the two is not enough; a V water read early is kept'); await read('crown');
  await hutThrow(2, 'home4', 'pier', true);
  await homeNight(3, 'home4', 'left', 1650);
  await read('reef'); await at('lens'); await p.evaluate(() => { st.upgrades.lantern = 2; });
  await hutThrow(3, 'home5', 'music');
  await homeNight(4, 'home5', 'street', 1950);
  await read('drowned'); await p.evaluate(() => { st.story.maraMem = 3; }); await at('strong'); await p.evaluate(() => { st.upgrades.hull = 3; });
  await hutThrow(4, 'home6', 'chart');
  await homeNight(5, 'home6', 'table', 'open');
  rec(await p.evaluate(() => C.tableOpen(st)), 'VII: the Table is open');
  await p.evaluate(() => { st.story.ending = { id: 'sit', day: st.dayN, n: null }; }); await until(() => !G.objectives.current, null, 'the last goal');
  console.log('\nTHE PAPER, home after home'); for (const q of papers) console.log(q ? `  [${q.returns || 0}] ${q.mast} · ${q.date} | ${q.news[0].h}: ${q.news[0].t}` : '  none');
  rec(papers.every((q, i) => q && (q.returns || 0) === i + 1), 'a paper lies ready at every homecoming');
  if (OUT) for (const i of [0, 2, 4]) { await p.evaluate(async (q) => { const N = await import('/src/newspaper.js'); let e = document.getElementById('ppv'); if (!e) { e = document.createElement('div'); e.id = 'ppv'; e.style.cssText = 'position:fixed;inset:0;z-index:99999;background:#2c1a0c;overflow:auto;padding:12px'; document.body.append(e); } e.innerHTML = N.paperHTML(q); }, papers[i]); await p.screenshot({ path: `${OUT}/paper${i + 1}.png` }); }
  rec(errs.length === 0, 'no console errors', errs.slice(0, 3).join(' | ')); console.log(bad ? `\n${bad} FAILED` : '\nPASSED'); await b.close(); process.exit(bad ? 1 : 0);
})();
