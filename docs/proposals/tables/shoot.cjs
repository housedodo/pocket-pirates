// Renders the four tables to PNG. Run from the repo root with the dev server up: npx vite --port 5175 --host 127.0.0.1
const { chromium } = require('playwright');
const path = require('path');

(async () => {
  const browser = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  const page = await browser.newPage({ viewport: { width: 1920, height: 1080 } });
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  page.on('console', (m) => { if (m.type() === 'error') errors.push(m.text()); });
  for (const t of ['crown', 'free', 'reef', 'lantern']) for (const dread of [0, 1]) {
    await page.goto(`http://127.0.0.1:5175/docs/proposals/tables/index.html?t=${t}&dread=${dread}`);
    await page.waitForFunction(() => window.__ready, null, { timeout: 120000 });
    await page.screenshot({ path: path.join(__dirname, `${t}${dread ? '_dread' : ''}.png`) });
  }
  await browser.close();
  if (errors.length) { console.log(errors.join('\n')); process.exit(1); }
})();
