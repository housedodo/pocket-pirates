// The sights (systems/sights.js), headless: `node scripts/sight_checks.cjs [url] [folder for pictures]`. Where each is due, that the sea is
// made fair first, that each does its thing, leaves everything as it was, and never comes again. Needs a dev server; one browser.
const { chromium } = require('playwright');
const URL = process.argv[2] || 'http://127.0.0.1:5173', OUT = process.argv[3];
let bad = 0; const rec = (ok, n, note = '') => { if (!ok) bad++; console.log(`${ok ? 'ok  ' : 'FAIL'} ${n} ${note}`); };
(async () => {
  const b = await chromium.launch({ args: ['--no-sandbox', '--autoplay-policy=no-user-gesture-required', '--use-gl=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  const p = await b.newPage({ viewport: OUT ? { width: 960, height: 540 } : { width: 480, height: 270 }, deviceScaleFactor: OUT ? 2 : 1 }); const errs = [];
  p.on('pageerror', (e) => { errs.push(e.message); if (errs.length < 3) console.log('error', e.stack); }); p.on('console', (m) => { if (m.type() === 'error') errs.push(m.text()); });
  await p.goto(`${URL}/?autostart=1&fresh=1&nomate=1&time=0.4`); await p.waitForFunction(() => window.__game && window.__game.world.islands.size > 0, null, { timeout: 240000 });
  const pos = await p.evaluate(async () => {
    const W = window; W.G = W.__game; W.st = G.state; W.rt = (await import('/src/core/runtime.js')).rt; W.S = await import('/src/systems/sights.js'); W.R = await import('/src/regions.js');
    const O = await import('/src/objectives.js'); W.set = (id) => { st.goals.i = O.MAIN_GOALS.findIndex((g) => g.id === id); };
    st.goals.started = true; st.story.onbAll = true; st.story.edge = 1;
    // open water for each: first point outward with nothing within 230
    const find = (r0, ids) => { for (let r = r0; r < r0 + 500; r += 25) for (let a = 0; a < 6.28; a += 0.13) { const x = Math.sin(a) * r, z = -Math.cos(a) * r; if (ids && !ids.includes(R.regionAt(x, z, 1337))) continue; let near = 1e9; for (let i = -9; i <= 9; i++) for (let j = -9; j <= 9; j++) { const d = G.world.desc(i, j); if (d) near = Math.min(near, Math.hypot(d.x - x, d.z - z) - d.r); } if (near > 230) return [x, z, a]; } return null; };
    return { night: find(500, null), fog: find(600, null), glitch: find(620, ['crown', 'free']), mirror: find(720, ['lantern', 'reef']), eye: find(1270, null) };
  });
  rec(pos.glitch && pos.mirror && pos.eye, 'open water for each', JSON.stringify(pos).replace(/(\.\d)\d+/g, '$1'));
  const due = (goal, k) => p.evaluate(([goal, [x, z]]) => { set(goal); return S.sightDue(st, x, z); }, [goal, pos[k]]);
  rec(await due('upgrade', 'night') === null && await due('upgrade', 'eye') === null, 'I: nothing');
  rec(await due('chart', 'night') === 'night', 'II: the night at noon');
  await p.evaluate(() => { st.story.sights = { night: 1 }; });
  rec(await due('chart', 'fog') === null && await due('bottles', 'fog') === 'fog', 'III, not before: the fog');
  await p.evaluate(() => { st.story.sights = { night: 1, fog: 1 }; });
  rec(await due('home3', 'glitch') === null, 'the ten seconds not before chapter IV');
  rec(await due('writes', 'glitch') === 'glitch', 'IV, Crown or Cays: the ten seconds');
  rec(await due('writes', 'mirror') === null, 'IV: not in the other waters');
  await p.evaluate(() => { st.story.sights = { night: 1, fog: 1, glitch: 1 }; });
  rec(await due('left', 'mirror') === 'mirror' && await due('writes', 'glitch') === null, 'V, Lantern or Reef: the second sea, and not before V');
  await p.evaluate(() => { st.story.sights = { glitch: 1, mirror: 1 }; });
  rec(await due('street', 'eye') === 'eye' && await due('street', 'mirror') === null, 'VI, on the way to the Drowned: the Eye');
  await p.evaluate(() => { st.story.sights = { night: 1, fog: 1 }; });

  const until = (f, what, ms = 30000) => p.waitForFunction(f, null, { timeout: ms, polling: 50 }).then(() => true, async () => { rec(false, `stuck: ${what}`, await p.evaluate(() => JSON.stringify({ t: rt.tNow, modal: rt.modal, up: S.sightDebug(), quiet: rt.quietUntil, lost: rt.lostK, fog: rt.gateFog, busy: G.objectives.mate.busy, speed: G.ship.speed, w: G.weather.force, storm: G.weather.storm, front: G.weather.front, at: [G.ship.pos.x | 0, G.ship.pos.z | 0], anchored: G.ship.anchored }))); return false; });
  const shot = async (n) => { if (OUT) await p.screenshot({ path: `${OUT}/${n}.png` }); };
  const go = (k, goal) => p.evaluate(([[x, z, a], goal]) => { set(goal); st.time = 0.4; G.weather.force = null; G.teleport(x, z, a); G.ship.speed = 9; }, [pos[k], goal]);
  const read = () => p.evaluate(() => ({ up: S.sightInfo(), dread: rt.dread, force: G.weather.force, tear: document.body.classList.contains('tearing'), eye: G.abyss.eye.visible, sail: G.ship.speed }));

  // the first by itself: the lure in dull weather far out, then the strike
  await go('glitch', 'writes'); await p.evaluate(() => { Object.assign(G.weather, { cloud: 0.8 }); rt.dread = 0.4; S.sightDebug('reset'); st.story.sights = { night: 1, fog: 1 }; window.keep = setInterval(() => { const o = G.objectives; o.mate.queue.length = 0; if (o.mate.cur) { o.mate.cur = null; o.mate.el.style.display = 'none'; } o.gap = 0; G.ship.speed = 9; st.time = 0.4; }, 30); });
  if (await until(() => S.sightInfo(), 'it starts by itself')) {
    rec(true, 'it starts by itself, where it is due');
    await until(() => S.sightInfo().t > 4, 'the lure goes on'); const cl = await p.evaluate(() => G.weather.cloud), clearing = cl < 0.55; await p.evaluate(() => { for (const k of ['cloud']) G.weather[k] = Math.min(G.weather[k], 0.25); S.sightDebug('at', 19.5); });
    await until(() => S.sightInfo().phase === 'run', 'the lure ends');
    const r = await p.evaluate(() => ({ cloud: G.weather.cloud, pre: null, seen: st.story.sights.glitch }));
    rec(clearing && r.seen === 1, 'the sea was made fair first', `cloud 0.8 to ${cl.toFixed(2)} in 4 s`);
    await until(() => S.sightInfo().t > 0.05 && rt.dread === 1, 'the dread is there at once'); await shot('glitch_1');
    if (OUT) for (const [i, t] of [[1, 2.76], [2, 5.2], [3, 7.02]]) { await p.evaluate((t) => S.sightDebug('at', t), t); await p.waitForFunction(() => document.body.classList.contains('tearing'), null, { timeout: 20000, polling: 'raf' }).catch(() => {}); await shot(`tear_${i}`); }
    await p.evaluate(() => S.sightDebug('at', 3.6)); await until(() => !S.sightInfo() || S.sightInfo().t > 3.9, 'the middle'); const m = await read(); rec(m.dread === 1, 'all of the dread, for the ten seconds'); await shot('glitch_2');
    await p.evaluate(() => S.sightDebug('at', 9.7)); await until(() => !S.sightInfo(), 'it ends'); await p.waitForTimeout(150); const e = await read();
    rec(e.dread < 0.3 && !e.force && !e.tear, 'and the cosy sea is back at once', `dread ${e.dread.toFixed(2)}`); await shot('glitch_3');
  }
  for (const [k, goal, at] of [['mirror', 'left', 8], ['eye', 'street', 25]]) {
    await go(k, goal); await p.evaluate((k) => { rt.dread = 0.05; Object.assign(G.weather, { cloud: 0.1, rain: 0, storm: 0, fog: 0 }); G.sight(k); }, k);
    if (k === 'eye') { await p.evaluate(() => S.sightDebug('at', 12.8)); await until(() => S.sightInfo().t > 13, 'half way'); await shot('eye_1'); }
    if (k === 'mirror') { await until(() => S.sightInfo().t > 2.8, 'before'); await shot('mirror_0'); }
    await p.evaluate((at) => S.sightDebug('at', at - 0.2), at); await p.waitForFunction((at) => S.sightInfo().t > at, at, { timeout: 120000 }); await p.waitForTimeout(200);
    if (k === 'mirror') {
      const same = () => p.evaluate(async () => { const { post, renderer } = await import('/src/core/engine.js'); const { w, h } = post.internal, buf = new Uint8Array(w * h * 4);
        renderer.readRenderTargetPixels(post.target, 0, 0, w, h, buf); let d = 0, n = 0; for (let y = 6; y < h / 2 - 12; y += 3) for (let x = 4; x < w; x += 5) { const a = (y * w + x) * 4, b = ((h - 1 - y) * w + x) * 4; for (let c = 0; c < 3; c++) d += Math.abs(buf[a + c] - buf[b + c]); n += 3; } return d / n; });
      const ok = await same();
      await shot('mirror_1');
      await p.evaluate(() => S.sightDebug('at', 18.9)); await until(() => S.sightInfo().t > 19.2, 'gone'); await p.waitForTimeout(150); const off = await same();
      rec(ok < off * 0.4, 'the sea above is the sea below, and then the sky again', `top against bottom ${ok.toFixed(1)}, without it ${off.toFixed(1)}`); await shot('mirror_2');
    } else { rec((await read()).eye, 'the Eye is in the sky'); await shot('eye_2'); await p.evaluate(() => S.sightDebug('at', 28.4)); await until(() => S.sightInfo().t > 28.7, 'gone'); await p.waitForTimeout(150); rec(!(await read()).eye, 'and gone before it opens'); await shot('eye_3'); }
    await p.evaluate(() => S.sightDebug('at', 60)); await until(() => !S.sightInfo(), 'it ends'); const e = await read(); rec(!e.force && !e.eye, `${k}: everything as it was`);
  }
  // II: two seconds of night at noon, and Mara after it; III: the fog of Haven Hesk, and Mara after it
  await p.evaluate(() => { clearInterval(window.keep); G.objectives.mate.queue.length = 0; const W2 = G.objectives.mate; window.said = []; const s = W2.say.bind(W2); W2.say = (t, ...a) => { said.push(t); return s(t, ...a); }; });
  const words = (re) => until(new Function(`return said.some((t) => ${re}.test(t))`), 'Mara says it');
  const quiet = () => p.evaluate(() => { said.length = 0; const m = G.objectives.mate; m.queue.length = 0; if (m.cur) { m.cur = null; m.el.style.display = 'none'; } st.time = 0.45; });
  const tod = () => p.evaluate(async () => { const { tod } = await import('/src/daynight.js'); return { night: tod.night, fog: G.places.bankFog || 0 }; });
  await go('night', 'chart'); await quiet(); await p.evaluate(() => G.sight('night')); await p.waitForTimeout(250); const n1 = await tod(); await shot('night_1');
  await until(() => !S.sightInfo(), 'the night ends'); await p.waitForTimeout(250); const n2 = await tod(); await shot('night_2');
  rec(n1.night > 0.95 && n2.night < 0.05, 'II: night at noon, and noon again', `night ${n1.night.toFixed(2)}, then ${n2.night.toFixed(2)}`);
  if (await words('/never stayed awake/')) rec(true, 'II: Mara says her line, after it');
  await go('fog', 'bottles'); await quiet(); await p.evaluate(() => { G.sight('fog'); S.sightDebug('at', 6); }); await until(() => S.sightInfo().t > 9, 'the fog is up'); const f1 = await tod(); await shot('fog_1');
  await quiet(); await p.evaluate(() => S.sightDebug('at', 29.7)); await until(() => !S.sightInfo(), 'the fog ends'); await p.waitForTimeout(250); const f2 = await tod(); await shot('fog_2');
  rec(f1.fog > 0.95 && f2.fog < 0.05, 'III: the fog comes, and goes');
  if (await words('/sea beautiful today/')) rec(true, 'III: Mara says her line, after it');
  // by itself: with the music off it waits; with the band silent (a rest, and an empty scene) the band comes in first, and is heard backwards all through
  if (await until(() => { G.audio.start(); return G.audio.musicHeard; }, 'the band is loaded', 60000)) {
    const was = await p.evaluate(() => ({ ...st.story.sights }));
    await go('fog', 'bottles'); await quiet(); await p.evaluate(() => { window.keep = setInterval(() => { const o = G.objectives; o.mate.queue.length = 0; if (o.mate.cur) { o.mate.cur = null; o.mate.el.style.display = 'none'; } st.time = 0.45; }, 50);
      G.audio.setMusic(false); S.sightDebug('reset'); st.story.sights = { night: 1 }; rt.dread = 0; });
    await p.waitForTimeout(4000); rec(await p.evaluate(() => !S.sightInfo() && !st.story.sights.fog), 'III: no fog while the music is off');
    await go('fog', 'bottles'); await p.evaluate(() => { const L = G.audio.layers; G.audio.setMusic(true); L.scene = new Set(); L.sceneFull = false; L.sceneLeft = 60; L.lastN = L.order.length; for (const v of L.st.values()) v.inScene = 0; L.rest.on = false; L.rest.k = 0; L.rest.t = 60; });
    await until(() => S.sightInfo(), 'the fog starts by itself'); const L0 = await p.evaluate(() => G.audio.layers.loudness); await p.evaluate(() => S.sightDebug('at', 19.9)); await p.waitForTimeout(300);
    rec(await p.evaluate(() => S.sightInfo().phase === 'lure'), 'III: it waits for a silent band', `loudness ${L0.toFixed(2)}`);
    // the headless game runs slowly: the band's own clock is helped along, the way it is with ?musicpace
    await p.evaluate(() => { G.audio.layers.pace = 6; }); await until(() => S.sightInfo() && S.sightInfo().phase === 'run', 'the band is there', 90000); await p.evaluate(() => { G.audio.layers.pace = 1; });
    const heard = () => p.evaluate(() => { const L = G.audio.layers; return L.reversed ? [...L.reversed].reduce((n, k) => n + (L.levels[k] || 0), 0) : 0; });
    const h1 = await heard(); await p.evaluate(() => { G.audio.layers.sceneLeft = 0; G.audio.layers.pace = 6; S.sightDebug('at', 9); }); await p.waitForTimeout(4000); const h2 = await heard(), f3 = (await tod()).fog; await p.evaluate(() => { G.audio.layers.pace = 1; });
    rec(h1 > 1.7 && h2 > 1.7 && f3 > 0.9, 'III: the band is heard backwards in the fog, all through', `at the start ${h1.toFixed(2)}, later ${h2.toFixed(2)}, fog ${f3.toFixed(2)}`);
    await p.evaluate(() => S.sightDebug('at', 29.8)); await until(() => !S.sightInfo(), 'it ends'); await p.waitForTimeout(200); rec(await p.evaluate(() => !G.audio.layers.reversed && !G.places.extraFog), 'III: and forwards again'); await p.evaluate((w) => { clearInterval(window.keep); Object.assign(st.story.sights, w); }, was);
  }
  // the hut keeps its theme the first time (owner, 2026-12-25)
  rec(await p.evaluate(() => { set('hut'); for (const k of ['hutMusicDone', 'hutEntered']) delete st.story[k]; st.story.hutKnown = true; const h = { x: G.ship.pos.x, z: G.ship.pos.z + 40, r: 20 }, w = G.world, a = [w.hutShown, w.hutDesc];
    Object.defineProperty(w, 'hutShown', { value: true, configurable: true, writable: true }); Object.defineProperty(w, 'hutDesc', { value: h, configurable: true, writable: true }); const k = G.hutTheme(); delete w.hutShown; delete w.hutDesc; if (a[0] !== undefined && w.hutShown === undefined) { w.hutShown = a[0]; w.hutDesc = a[1]; } return k; }) === 1, 'the hut, the first time: its own theme');
  rec(await p.evaluate(([x, z]) => { set('table'); return S.sightDue(st, x, z); }, pos.eye) === null, 'each only once');
  rec(await p.evaluate(() => G.gateRadius && !!G.ship), 'the game goes on');
  rec(!errs.length, 'no errors', errs.slice(0, 3).join(' | '));
  await b.close(); console.log(bad ? `${bad} FAILED` : 'PASSED'); process.exit(bad ? 1 : 0);
})();
