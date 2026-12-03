// Store screenshots (2026-12-03): seven 1920x1080 stills from the demo build with the HUD on, so they read as play, not film.
//   node stills.mjs          -> OUT/../stills/NN_name.png
import { launch, openGame, warm } from './lib.mjs';
import fs from 'fs'; import path from 'path';
const D = path.join(path.dirname(process.env.OUT || '/tmp/hoist-trailer/frames'), 'stills'); fs.mkdirSync(D, { recursive: true });
const b = await launch();
const QUIET = '#mate, #toasts, #help, #qbanner, #landho, #introskip, #demoend { display: none !important; } #digui { zoom: 1.45 !important; bottom: 90px !important; }';
const NOTRACK = QUIET + ' #tracker { display: none !important; }';
const open = async (css = NOTRACK) => { const p = await openGame(b, 'autostart=1&fresh=1&nomate=1'); await p.addStyleTag({ content: css }); return p; };
const sky = (p, t, w) => p.evaluate(({ t, w }) => { const g = window.__game; g.setTime(t); g.weather.force = w; Object.assign(g.weather, w); }, { t, w });
const CLEAR = { cloud: 0.25, rain: 0, storm: 0, fog: 0, calm: 0 };
const shot = (p, name) => p.screenshot({ path: `${D}/${name}.png` });
const chase = (p, back = 11, up = 4.2, side = 2.5) => p.evaluate(({ back, up, side }) => { const g = window.__game, P = g.ship.pos, h = g.ship.heading;
  g.setOverride({ pos: [P.x - Math.sin(h) * back + Math.cos(h) * side, up, P.z + Math.cos(h) * back + Math.sin(h) * side], look: [P.x + Math.sin(h) * 8, 1.8, P.z - Math.cos(h) * 8] }); }, { back, up, side });
const S = {
  async s1() {   // sailing out of Tama, HUD on (the one still that keeps the quest card)
    const p = await open(QUIET);
    await sky(p, 0.4, CLEAR);
    await p.evaluate(() => { const g = window.__game; g.teleport(40, -20, 0.9); g.ship.trim = 1; g.ship.speed = 5; });
    await warm(p, 2);
    await shot(p, '01_sailing'); await p.close();
  },
  async s2() {   // the harbour board
    const p = await open();
    await sky(p, 0.42, CLEAR); await warm(p, 1);
    await p.evaluate(() => window.__game.openHarbour('0,-1', 'board')); await warm(p, 1.5);
    await shot(p, '02_harbour_board'); await p.close();
  },
  async s3() {   // fishing: the ring
    const p = await open();
    await sky(p, 0.62, CLEAR);
    await p.evaluate(() => { const g = window.__game; g.teleport(140, 40, -1.0); g.ship.speed = 0; g.ship.trim = 0; });
    await warm(p, 1.5);
    await p.evaluate(() => window.__game.fishing.start()); await warm(p, 0.4);
    await p.evaluate(() => { const f = window.__game.fishing; f.power = 0.6; f.cast(); }); await warm(p, 1.2);
    await p.evaluate(() => { window.__game.fishing.timer = 99; }); await warm(p, 0.15);
    await p.evaluate(() => { const f = window.__game.fishing; if (f.mode === 'bite') f.press(true); }); await warm(p, 0.8);
    await shot(p, '03_fishing'); await p.close();
  },
  async s4() {   // probing the shore
    const p = await open();
    await sky(p, 0.5, CLEAR);
    await p.evaluate(() => { const g = window.__game, d = g.world.desc(1, -1); g.state.goals.started = true; g.state.goals.i = 2; g.state.riddles[d.id] = g.state.riddles[d.id] || 'x'; const a = d.puzzle.angle, R = d.r + 6; g.teleport(d.x + Math.cos(a) * R, d.z + Math.sin(a) * R, a + 1.57); g.ship.speed = 0; g.ship.trim = 0; });
    await warm(p, 1.5);
    await p.keyboard.press('KeyE'); await warm(p, 0.4);
    await p.evaluate(() => { const G = window.__game.digGame; if (!G.active) return; const order = []; for (let y = 0; y < G.rows; y++) for (let x = 0; x < G.cols; x++) { const c = G.cells[y * G.cols + x]; if (!c.stone && !c.lie) order.push([G.dist(x, y), x, y]); }
      order.sort((a, b) => a[0] - b[0]); const pick = [order[Math.floor(order.length * 0.7)], order[Math.floor(order.length * 0.4)], order[3]];
      for (const q of pick) { G.cx = q[1]; G.cy = q[2]; G.press(); } G.cx = order[1][1]; G.cy = order[1][2]; G.draw(); });
    await warm(p, 0.6);
    await shot(p, '04_probing'); await p.close();
  },
  async s5() {   // the chart
    const p = await open();
    await sky(p, 0.45, CLEAR);
    await p.evaluate(() => { const g = window.__game; for (const isl of g.world.islands.values()) if (Math.hypot(isl.desc.x, isl.desc.z) < 420) g.state.discovered[isl.desc.id] = true; });
    await warm(p, 1);
    await p.keyboard.press('KeyM'); await warm(p, 1.2);
    await shot(p, '05_chart'); await p.close();
  },
  async s6() {   // the storm
    const p = await open();
    await sky(p, 0.46, { cloud: 1, rain: 1, storm: 0.95, fog: 0.15, calm: 0 });
    await p.evaluate(() => { const g = window.__game; g.teleport(130, 90, -2.0); g.ship.trim = 1; g.ship.speed = 5; });
    await warm(p, 6);
    await p.evaluate(() => { const g = window.__game, P = g.ship.pos, h = g.ship.heading, a = 0.6; g.setOverride({ pos: [P.x + Math.sin(a) * 8.5, 2.1, P.z - Math.cos(a) * 8.5], look: [P.x + Math.sin(h) * 3, 2.2, P.z - Math.cos(h) * 3] }); g.weather.flash = 0.7; });
    await warm(p, 0.07);
    await shot(p, '06_storm'); await p.close();
  },
  async s7() {   // night, the lantern lit
    const p = await open();
    await sky(p, 0.95, { ...CLEAR, cloud: 0.1 });
    await p.evaluate(() => { const g = window.__game; g.teleport(-70, 60, -1.0); g.ship.trim = 1; g.ship.speed = 4; });
    await warm(p, 2); await chase(p, 8, 3.0, 2.5); await warm(p, 0.1);
    await shot(p, '07_night'); await p.close();
  },
};
const only = process.argv.slice(2);
for (const k of Object.keys(S)) if (!only.length || only.includes(k)) { console.log('==', k); await S[k](); }
await b.close();
