// Pictures of the Colonnade trials: node docs/proposals/colonnade/shoot.cjs (dev server on 5175 first)
const { chromium } = require('playwright');
const path = require('path');
const C = { x: -1612, z: 555 };
const at = (p) => [C.x + p[0], p[1], C.z + p[2]];
// [name, ship x along the rows, camera from, camera towards]
const VIEWS = [['mouth', 135, [235, 15, 0], [0, 27, 0]], ['side', 20, [200, 85, 170], [-20, 20, 0]]];
(async () => {
  const browser = await chromium.launch({ args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  const page = await browser.newPage({ viewport: { width: 960, height: 540 }, deviceScaleFactor: 2 });
  const errs = []; page.on('pageerror', (e) => errs.push(String(e).slice(0, 300)));
  await page.goto('http://127.0.0.1:5175/?autostart=1&fresh=1&shot=1&nomate=1', { waitUntil: 'load' });
  await page.waitForFunction(() => window.__game && window.__game.state && window.__game.ship, null, { timeout: 180000 });
  const frames = (n) => page.evaluate(async (n) => { for (let i = 0; i < n; i++) await new Promise((r) => requestAnimationFrame(r)); }, n);
  for (const kind of ['now', 'turning', 'shrinking', 'broken']) {
    for (const [name, sx, from, to] of VIEWS) {
      await page.evaluate(async ({ C, sx, from, to }) => {
        const g = window.__game, { rt, G } = await import('/src/core/runtime.js');
        g.state.story.free = true; g.state.story.edge = 1; g.state.time = 0.42;
        G.weather.force = { cloud: 0, rain: 0, storm: 0, fog: 0 }; rt.forced = 0.35;
        g.teleport(C.x + sx, C.z, -Math.PI / 2); g.ship.trim = 0;
        rt.camOverride = { pos: from, look: to }; document.getElementById('hud').classList.add('hidden');
      }, { C, sx, from: at(from), to: at(to) });
      await frames(40);
      await page.evaluate(async (k) => (await import('/docs/proposals/colonnade/designs.js')).show(k), kind);
      await frames(20);
      const cam = await page.evaluate(async () => (await import('/src/core/engine.js')).camera.position.toArray().map(Math.round));
      console.log(kind, name, cam.join(), '| wanted', at(from).join());
      await page.screenshot({ path: path.join(__dirname, `${kind}_${name}.png`) });
    }
  }
  console.log('errors:', errs.length ? errs : 'none'); await browser.close();
})();
