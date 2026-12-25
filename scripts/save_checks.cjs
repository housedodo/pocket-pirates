// Saves from before the seven chapters (state.goals.v 3) load where they should: `node scripts/save_checks.cjs [url]`. Needs a dev server; one browser; about a minute.
const { chromium } = require('playwright'); const URL = process.argv[2] || 'http://127.0.0.1:5173'; let bad = 0;
const S = (i, story = {}, more = {}) => ({ seed: 1337, gold: 50, goals: { i, v: 3, started: true, side: {} }, story: { onbAll: true, edge: 1, ...story }, ship: { x: 40, z: -60, heading: 0 }, ...more });
const T = [
  ['chapter III, sailing', S(6), 'passenger', 820], ['at the first bottle', S(13), 'bottles', 1650], ['on the way to the hut', S(15, { hutKnown: true }), 'hut', 1650],
  ['just thrown', S(16, { hutKnown: true }, { hut: { rolls: [{ n: 7, day: 3 }], wins: 0, fails: 1, lastDay: 3, visits: 1 } }), 'home3', 1650],
  ['past the letters, fitted out', S(19, { hutKnown: true, seen: { 'CL-C1-a': 1 } }, { upgrades: { sails: 3, lantern: 2, hull: 1 }, hut: { rolls: [{ n: 12, day: 3 }], wins: 1, fails: 0, lastDay: 3, visits: 1 } }), 'home3', 1950],
  ['an ending seen', S(21, { ending: { id: 'sit', day: 9, n: null } }, { hut: { rolls: [{ n: 12, day: 3 }], wins: 1, fails: 0, lastDay: 3, visits: 1 } }), null, null],
];
(async () => {
  const b = await chromium.launch({ args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  for (const [name, save, goal, gate] of T) {
    const p = await (await b.newContext({ viewport: { width: 320, height: 180 } })).newPage(), errs = []; p.on('pageerror', (e) => errs.push(e.message));
    await p.addInitScript((s) => { if (!localStorage.getItem('pocket-pirates-save-v1')) localStorage.setItem('pocket-pirates-save-v1', JSON.stringify(s)); }, save);
    await p.goto(`${URL}/?autostart=1&shot=1&nomate=1`); await p.waitForFunction(() => window.__game && window.__game.world.islands.size > 0, null, { timeout: 120000 }); await p.waitForTimeout(700);
    const r = await p.evaluate(() => { const g = window.__game, c = g.objectives.current, R = g.gateRadius(); return { goal: c ? c.id : null, gate: R === Infinity ? null : R, v: g.state.goals.v, hut: g.world.hutShown, at: g.state.story.hutAt }; });
    const thrown = !!save.hut, ok = r.goal === goal && (gate === null || r.gate === gate) && r.v === 5 && !errs.length && (!thrown || (!r.hut && r.at === 1)); if (!ok) bad++;
    console.log(`${ok ? 'ok  ' : 'FAIL'} ${name}: ${JSON.stringify(r)} ${errs.join(' | ')}`); await p.close();
  }
  await b.close(); console.log(bad ? `${bad} FAILED` : 'PASSED'); process.exit(bad ? 1 : 0);
})();
