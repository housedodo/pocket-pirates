// Shared by the lead-spec measurements (docs/proposals/LEAD_SPEC.md, E1 and E2). Test tooling only.
const { chromium } = require('playwright');
const fs = require('fs');

const ARGS = ['--no-sandbox', '--use-gl=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'];
const launch = () => chromium.launch({ executablePath: fs.existsSync('/opt/pw-browsers/chromium') ? '/opt/pw-browsers/chromium' : undefined, args: ARGS });

// A virtual clock and seeded Math.random, so the same build draws the same frame on every run: frames only happen on __step(n),
// each 1/30 s long, however slow the machine is.
function virtualClock() {
  let s = 12345;
  Math.random = () => { s = (s + 0x6d2b79f5) | 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  const real = performance.now.bind(performance);
  let now = 1000, id = 0; let queue = new Map();
  window.__realNow = real;
  performance.now = () => now;
  Date.now = () => 1800000000000 + now;
  window.requestAnimationFrame = (cb) => { queue.set(++id, cb); return id; };
  window.cancelAnimationFrame = (i) => queue.delete(i);
  window.__step = (n) => { for (let i = 0; i < n; i++) { now += 1000 / 30; const cur = [...queue.values()]; queue = new Map(); for (const cb of cur) cb(now); } };
}

/** a fresh page on the game, stepped by hand; errors are collected in page.errors */
async function openGame(browser, url, viewport) {
  const context = await browser.newContext({ viewport });
  const page = await context.newPage();
  page.errors = [];
  page.on('pageerror', (e) => page.errors.push(String(e).slice(0, 300)));
  page.on('console', (m) => { if (m.type() === 'error') page.errors.push(m.text().slice(0, 300)); });
  await page.addInitScript(virtualClock);
  await page.goto(`${url}/?autostart=1&fresh=1&shot=1&nomate=1`, { waitUntil: 'load', timeout: 180000 });
  await page.waitForFunction(() => window.__game && window.__game.world && window.__game.state, null, { timeout: 180000, polling: 500 });
  await page.evaluate(() => window.__step(30));
  return page;
}

/** where each of the four places is, found from the game's own data: { x, z, h } for the ship */
async function findSpot(page, key) {
  return page.evaluate(async (key) => {
    const W = await import('/src/world.js'), { RIB, RIB_FRONT } = await import('/src/ribcage.js'), seed = window.__game.state.seed;
    const facing = (x, z, tx, tz) => Math.atan2(tx - x, -(tz - z));
    const off = (d, out) => { const p = W.pierOf(d), a = Math.atan2(p.z - d.z, p.x - d.x), x = p.x + Math.cos(a) * out, z = p.z + Math.sin(a) * out; return { x, z, h: facing(x, z, d.x, d.z), name: d.name, id: d.id }; };
    if (key === 'tama') return off(window.__game.world.desc(0, -1), 14);
    if (key === 'monay') {
      for (let cx = -20; cx <= 20; cx++) for (let cz = -20; cz <= 20; cz++) { const d = W.describeCell(cx, cz, seed); if (d && d.name === 'Port Monay') return off(window.__game.world.desc(cx, cz), 14); }
      return null;
    }
    if (key === 'ribcage') {
      const a = RIB_FRONT + 0.1, D = RIB.r + 14, x = RIB.x + Math.cos(a) * D, z = RIB.z + Math.sin(a) * D;
      return { x, z, h: facing(x, z, RIB.x, RIB.z), name: RIB.name, id: RIB.key };
    }
    // open sea in S3 (1150 to 1550 from home): the first bearing at 1350 with no island within 150, heading out
    const isl = [];
    for (let cx = -20; cx <= 20; cx++) for (let cz = -20; cz <= 20; cz++) { const d = W.describeCell(cx, cz, seed); if (d) isl.push(d); }
    for (let k = 0; k < 360; k++) {
      const a = (k * Math.PI) / 180 + 0.6, x = Math.cos(a) * 1350, z = Math.sin(a) * 1350;
      if (isl.every((d) => Math.hypot(d.x - x, d.z - z) - d.r > 150)) return { x, z, h: facing(0, 0, x, z), name: 'open sea, S3', id: null };
    }
    return null;
  }, key);
}

/** put the ship there, lying still, clear weather, no fog walls (all four places lie inside 1650, so no die throw is needed: a throw would start story beats in the stills) */
async function goTo(page, spot) {
  await page.evaluate(async (s) => {
    const g = window.__game, { G } = await import('/src/core/runtime.js'), st = g.state;
    st.story.free = true;
    G.weather.force = { cloud: 0, rain: 0, storm: 0, fog: 0 };
    g.teleport(s.x, s.z, s.h); g.ship.trim = 0; g.ship.speed = 0;
    document.getElementById('hud').classList.add('hidden');
  }, spot);
}

module.exports = { launch, openGame, findSpot, goTo };
