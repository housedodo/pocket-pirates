// The dread (systems/dread.js), headless: `node scripts/dread_checks.cjs [url] [folder for pictures]`. The far water, the ceilings, letting go, and the
// story's calls, run on the game's own function with its own clock (no waiting). Needs a dev server; one browser.
const { chromium } = require('playwright');
const URL = process.argv[2] || 'http://127.0.0.1:5173', OUT = process.argv[3];
let bad = 0; const rec = (ok, n, note = '') => { if (!ok) bad++; console.log(`${ok ? 'ok  ' : 'FAIL'} ${n} ${note}`); };
(async () => {
  const b = await chromium.launch({ args: ['--no-sandbox', '--use-gl=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  const p = await b.newPage({ viewport: OUT ? { width: 960, height: 540 } : { width: 320, height: 180 }, deviceScaleFactor: OUT ? 2 : 1 }); const errs = [];
  p.on('pageerror', (e) => errs.push(e.message)); p.on('console', (m) => { if (m.type() === 'error') errs.push(m.text()); });
  await p.goto(`${URL}/?autostart=1&fresh=1&nomate=1&time=0.45`); await p.waitForFunction(() => window.__game && window.__game.world.islands.size > 0, null, { timeout: 60000 });
  const R = await p.evaluate(async () => {
    const G = window.__game, st = G.state, O = await import('/src/objectives.js'), L = await import('/src/landmarks.js'), U = await import('/src/systems/uncanny.js'), W = G.world, P = G.ship.pos, o = {};
    const goal = (id) => { st.goals.i = O.MAIN_GOALS.findIndex((g) => g.id === id); }, clear = () => { G.resetCall(); st.story.peakDread = 0; };
    const at = (x, z = 0) => { P.x = x; P.z = z; }, run = (s) => { let d = 0; for (let t = 0; t < s; t++) d = G.dreadHere(1); return d; };
    const keep = [P.x, P.z, st.goals.i];
    goal('table'); st.story.ending = { id: 'none' };
    o.far = [450, 800, 1000, 1150, 1550, 1950, 2400].map((r) => { clear(); at(-r); return +G.dreadHere(0).toFixed(2); });
    clear(); at(-2400); run(5); at(-1000); o.goes = [run(1), run(119), run(125)].map((x) => +x.toFixed(2)); delete st.story.ending;
    o.ceil = ['sail', 'calm', 'riddle2', 'writes', 'left', 'strong'].map((g) => { goal(g); clear(); at(-2400); return +G.dreadHere(0).toFixed(2); });
    // the calls: slow to come, there while she is, and gone
    const S = L.LM.street, call = (g, x, z) => { goal(g); clear(); at(x, z); return [run(5), run(70), run(80), (at(x > 0 ? -600 : 600, 0), run(125))].map((v) => +v.toFixed(2)); };
    o.street = call('street', S.x - 300, S.z); goal('left'); clear(); at(S.x - 300, S.z); run(200); o.streetNo = G.callInfo().k;
    const own = ['hutShown', 'hutDesc'].map((k) => [k, Object.getOwnPropertyDescriptor(W, k)]);
    Object.defineProperty(W, 'hutShown', { value: true, configurable: true }); Object.defineProperty(W, 'hutDesc', { value: { x: 500, z: 500, r: 20 }, configurable: true });
    o.hut = call('hut', 700, 500); goal('bottles'); clear(); at(700, 500); o.hutNo = run(200); own.forEach(([k, d]) => { delete W[k]; if (d) Object.defineProperty(W, k, d); });
    const T = L.LM.table; goal('table'); clear(); at(T.x * 0.7, T.z * 0.7); o.table = [G.dreadHere(0), run(155)].map((v) => +v.toFixed(2));
    o.fish = (at(-1950), +G.waterDread().toFixed(2));
    o.isle = [1000, 1900].map((r) => U.darkOf({ x: r, z: 0, dread: r === 1000 ? 0.38 : 0.8 }, false));
    clear(); [P.x, P.z] = keep; st.goals.i = keep[2]; return o;
  });
  const eq = (a, b) => JSON.stringify(a) === JSON.stringify(b);
  rec(eq(R.far, [0, 0, 0, 0.05, 0.2, 0.5, 1]), 'the far water', R.far.join(' '));
  rec(R.goes[0] > 0.9 && R.goes[1] > 0.4 && R.goes[1] < 0.6 && R.goes[2] < 0.02, 'it lets go over four minutes', R.goes.join(' '));
  rec(eq(R.ceil, [0, 0.15, 0.3, 0.5, 0.65, 0.85]), 'a ceiling a chapter', R.ceil.join(' '));
  rec(R.street[0] < 0.4 && R.street[2] >= 0.69 && R.street[3] < 0.05, 'the Sunken Street calls it, slowly, and lets it go', R.street.join(' ')); rec(R.streetNo === 0, 'only when it is the mission');
  rec(R.hut[0] < 0.02 && R.hut[1] > 0.1 && R.hut[1] < 0.2 && R.hut[2] === 0.3 && R.hut[3] === 0, 'so does the hut, in water that is cosy otherwise', R.hut.join(' ')); rec(R.hutNo === 0, 'and only when a throw is the goal');
  rec(R.table[1] >= 0.95 && R.table[0] < 0.6, 'and the Table', R.table.join(' '));
  rec(R.fish === 0.82, 'fish and finds go by the distance as before', R.fish); rec(eq(R.isle, [false, true]), 'a far island is a ruin under a bright sky, a near one is not');
  if (OUT) for (const [n, r] of [['far_1300', 1300], ['far_1700', 1700], ['far_2300', 2300]]) {
    await p.evaluate(async (r) => { const G = __game, O = await import('/src/objectives.js'); G.state.goals.i = O.MAIN_GOALS.findIndex((g) => g.id === 'table'); G.state.story.peakDread = 0; let best = null; for (let i = -12; i <= 12; i++) for (let j = -12; j <= 12; j++) { const d = G.world.desc(i, j); if (!d || d.gone) continue; const q = Math.abs(Math.hypot(d.x, d.z) - r); if (!best || q < best.q) best = { q, d }; }
      const d = best.d, a = Math.atan2(d.x, -d.z); G.teleport(d.x - Math.sin(a) * (d.r + 70), d.z + Math.cos(a) * (d.r + 70), a); G.weather.force = { cloud: 0.1, rain: 0, storm: 0, fog: 0 }; G.state.story.edge = 1; }, r);
    await p.waitForTimeout(7000); await p.screenshot({ path: `${OUT}/${n}.png` }); }
  rec(!errs.length, 'no errors', errs.slice(0, 3).join(' | '));
  await b.close(); console.log(bad ? `${bad} FAILED` : 'PASSED'); process.exit(bad ? 1 : 0);
})();
