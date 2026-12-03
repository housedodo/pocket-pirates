// The release trailers (2026-12-03): every shot from the demo build (pocket-pirates-demo.html), so nothing the demo lacks can show.
// Cosy only: no dread, no hut, no diver. Each shot is a whole number of bars at 99 BPM (1 bar = 2.424 s = 73 frames at 30 fps).
//   node shots.mjs            all shots      node shots.mjs w4 w5    only those
// Needs the demo served at GAME (default http://127.0.0.1:5174/pocket-pirates-demo.html: `python3 -m http.server 5174` in the repo root).
import { launch, openGame, warm, capture } from './lib.mjs';
const only = process.argv.slice(2);
const b = await launch();
const HIDE = '#hud, #mate, #prompt, #placeline, #tracker, #toasts, #help, #qbanner, #landho, #fishui, #digui { display: none !important; }';
const UI = '#mate, #toasts, #help, #qbanner, #landho, #placeline, #tracker { display: none !important; }';   // the gameplay shots keep their own panel
const ORBIT = (a0, a1, r0, r1, h0, h1, lookY = 2.4, lead = 3, spd = 5.5) => `const g = window.__game; g.ship.speed = ${spd}; g.ship.trim = 1; const k = i / n, a = ${a0} + (${a1} - ${a0}) * k, r = ${r0} + (${r1} - ${r0}) * k, hh = ${h0} + (${h1} - ${h0}) * k, h = g.ship.heading, P = g.ship.pos; g.setOverride({ pos: [P.x + Math.sin(a) * r, hh, P.z - Math.cos(a) * r], look: [P.x + Math.sin(h) * ${lead}, ${lookY}, P.z - Math.cos(h) * ${lead}] });`;
const open = async (q, css = HIDE) => { const p = await openGame(b, `autostart=1&fresh=1&nomate=1&${q}`); await p.addStyleTag({ content: css }); return p; };
const sky = (p, t, w) => p.evaluate(({ t, w }) => { const g = window.__game; g.setTime(t); g.weather.force = w; Object.assign(g.weather, w); }, { t, w });
const CLEAR = { cloud: 0.2, rain: 0, storm: 0, fog: 0, calm: 0 };
const S = {
  async w1() {   // dawn: the ship alone on a gold sea, the camera drifts in from high (the title sits over it)
    const p = await open('');
    await sky(p, 0.27, { ...CLEAR, cloud: 0.15, fog: 0.2 });
    await p.evaluate(() => { const g = window.__game; g.teleport(150, 60, -2.2); g.ship.trim = 0.6; });
    await warm(p, 3);
    await capture(p, 'w1', 146, `const g = window.__game, k = i / n, P = g.ship.pos, h = g.ship.heading; g.ship.speed = 3.5; g.setOverride({ pos: [P.x + Math.sin(h + 2.4) * (26 - 12 * k), 13 - 9 * k, P.z - Math.cos(h + 2.4) * (26 - 12 * k)], look: [P.x, 1.6, P.z] });`);
    await p.close();
  },
  async w2() {   // noon, full sail, a low orbit
    const p = await open('');
    await sky(p, 0.47, CLEAR);
    await p.evaluate(() => { const g = window.__game; g.teleport(120, 20, -2.4); g.ship.trim = 1; });
    await warm(p, 2);
    await capture(p, 'w2', 146, ORBIT(1.2, 2.2, 10, 8, 2.6, 2.2));
    await p.close();
  },
  async w3() {   // Tama: the lighthouse and the roofs going by
    const p = await open('');
    await sky(p, 0.38, CLEAR);
    await p.evaluate(() => { const g = window.__game; g.teleport(55, -52, 2.5); g.ship.trim = 1; });
    await warm(p, 1.5);
    await capture(p, 'w3', 73, `const g = window.__game; g.ship.speed = 4; g.ship.trim = 1; const k = i / n; g.setOverride({ pos: [92 - 40 * k, 3.2 + 1.2 * k, -42 - 15 * k], look: [2 + 4 * k, 7.5, -118] });`);
    await p.close();
  },
  async w4() {   // light rain: the sea goes still and milky
    const p = await open('');
    await sky(p, 0.44, { cloud: 0.85, rain: 0.55, storm: 0.08, fog: 0.25, calm: 0 });
    await p.evaluate(() => { const g = window.__game; g.teleport(-60, 220, 1.9); g.ship.trim = 0.8; });
    await warm(p, 6);
    await capture(p, 'w4', 73, ORBIT(-0.6, -0.1, 11, 9.5, 3.0, 2.6, 2.3, 4, 4.5));
    await p.close();
  },
  async w5() {   // the storm, two flashes
    const p = await open('');
    await sky(p, 0.46, { cloud: 1, rain: 1, storm: 0.95, fog: 0.15, calm: 0 });
    await p.evaluate(() => { const g = window.__game; g.teleport(130, 90, -2.0); g.ship.trim = 1; });
    await warm(p, 6);
    await capture(p, 'w5', 73, ORBIT(0.2, 0.9, 9, 8, 2.2, 2.0, 2.2) + ' if (i === 22) { window.__game.weather.flash = 1; window.__game.weather.flashQueue = 1; }');
    await p.close();
  },
  async w6() {   // dusk, the sun low behind the sail
    const p = await open('');
    await sky(p, 0.765, { ...CLEAR, cloud: 0.35 });
    await p.evaluate(() => { const g = window.__game; g.teleport(-90, 150, 1.2); g.ship.trim = 1; });
    await warm(p, 2);
    await capture(p, 'w6', 73, ORBIT(2.5, 3.1, 12, 9, 2.4, 2.0, 2.4, 4, 4.5));
    await p.close();
  },
  async w7() {   // night under the moon, the lantern lit
    const p = await open('');
    await sky(p, 0.95, { ...CLEAR, cloud: 0.1 });
    await p.evaluate(() => { const g = window.__game; g.teleport(-70, 60, -1.0); g.ship.trim = 1; });
    await warm(p, 2);
    await capture(p, 'w7', 146, ORBIT(1.0, 2.1, 10, 7.5, 2.6, 1.9, 2.3));
    await p.close();
  },
  // ---- the gameplay shots (the long cut only)
  async g1() {   // Harbour Tama's board, the cork and twine
    const p = await open('', UI);
    await sky(p, 0.42, CLEAR);
    await warm(p, 1);
    await p.evaluate(() => window.__game.openHarbour('0,-1', 'board'));
    await warm(p, 1.5);
    await capture(p, 'g1', 73, '');
    await p.close();
  },
  async g2() {   // fishing: the cast, the bite, the ring
    const p = await open('', UI + ' #stats, #compass, #sailbar, #oilrow, #saveship, #prompt, #combatbox { display: none !important; }');
    await sky(p, 0.6, CLEAR);
    await p.evaluate(() => { const g = window.__game; g.teleport(140, 40, -1.0); g.ship.speed = 0; g.ship.trim = 0; });
    await warm(p, 1.5);
    await p.evaluate(() => window.__game.fishing.start()); await warm(p, 0.4);
    await p.evaluate(() => { const f = window.__game.fishing; f.power = 0.6; f.cast(); }); await warm(p, 1.2);
    await p.evaluate(() => { window.__game.fishing.timer = 99; }); await warm(p, 0.15);
    await p.evaluate(() => { const f = window.__game.fishing; if (f.mode === 'bite') f.press(true); }); await warm(p, 0.3);
    await capture(p, 'g2', 73, `const f = window.__game.fishing; window.__ls = window.__ls || -99;
      if (f.mode === 'reel' && i - window.__ls > 14) { const D = (a, b) => { let d = (a - b) % 6.2832; if (d > 3.1416) d -= 6.2832; if (d < -3.1416) d += 6.2832; return d; };
        if (f.zones.some((z) => Math.abs(D(f.a, z.a0 + z.len / 2)) < z.len * 0.2)) { f.meter = Math.min(0.9, f.meter); f.strike(); window.__ls = i; } }`);
    await p.close();
  },
  async g3() {   // probing the shore for Perrin's chest
    const p = await open('', UI + ' #stats, #compass, #sailbar, #oilrow, #saveship, #prompt, #combatbox { display: none !important; } #digui { zoom: 1.45 !important; bottom: 90px !important; }');
    await sky(p, 0.5, CLEAR);
    await p.evaluate(() => { const g = window.__game, d = g.world.desc(1, -1); g.state.goals.started = true; g.state.goals.i = 2; g.state.riddles[d.id] = g.state.riddles[d.id] || 'x'; const a = d.puzzle.angle, R = d.r + 6; g.teleport(d.x + Math.cos(a) * R, d.z + Math.sin(a) * R, a + 1.57); g.ship.speed = 0; g.ship.trim = 0; });
    await warm(p, 1.5);
    await p.keyboard.press('KeyE'); await warm(p, 0.4);
    const plan = await p.evaluate(() => { const G = window.__game.digGame; if (!G.active) return null; const path = [];
      for (const want of [6, 4, 2, 1, 0]) { let best = null, bd = 99; for (let y = 0; y < G.rows; y++) for (let x = 0; x < G.cols; x++) { const c = G.cells[y * G.cols + x]; if (c.stone || c.lie || path.some((q) => q[0] === x && q[1] === y)) continue; const e = Math.abs(G.dist(x, y) - want); if (e < bd) { bd = e; best = [x, y]; } } path.push(best); }
      return path; });
    console.log('dig plan', plan ? plan.length : 'none (the dig did not open)');
    await capture(p, 'g3', 73, `const G = window.__game.digGame, plan = ${JSON.stringify(plan)}; const k = Math.floor(i / 13);
      if (G.active && plan && i % 13 === 6 && plan[k]) { G.cx = plan[k][0]; G.cy = plan[k][1]; G.draw(); }
      if (G.active && plan && i % 13 === 12 && plan[k]) G.press();`);
    await p.close();
  },
  async g4() {   // the chart of Tama Sound
    const p = await open('', UI);
    await sky(p, 0.45, CLEAR);
    await p.evaluate(() => { const g = window.__game; for (const isl of g.world.islands.values()) if (Math.hypot(isl.desc.x, isl.desc.z) < 420) g.state.discovered[isl.desc.id] = true; });
    await warm(p, 1);
    await p.keyboard.press('KeyM'); await warm(p, 1.2);
    await capture(p, 'g4', 73, '');
    await p.close();
  },
  async g5() {   // a gust on the water: sail into it and the sails fill
    const p = await open('');
    await sky(p, 0.52, CLEAR);
    await p.evaluate(() => { const g = window.__game; g.teleport(150, 30, -1.3); g.ship.trim = 1; const h = g.ship.heading, P = g.ship.pos; g.seaplay.spawnAt(P.x + Math.sin(h) * 22, P.z - Math.cos(h) * 22); });
    await warm(p, 1.0);
    await capture(p, 'g5', 73, `const g = window.__game, P = g.ship.pos, h = g.ship.heading, k = i / n; g.ship.trim = 1; g.setOverride({ pos: [P.x - Math.sin(h) * 14 + Math.cos(h) * 4, 6.5 - 1.5 * k, P.z + Math.cos(h) * 14 + Math.sin(h) * 4], look: [P.x + Math.sin(h) * 10, 1.2, P.z - Math.cos(h) * 10] });`);
    await p.close();
  },
};
for (const k of Object.keys(S)) if (!only.length || only.includes(k)) { console.log('==', k); await S[k](); }
await b.close();
