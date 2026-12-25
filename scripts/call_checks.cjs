// Ships that come to you (systems/calls.js), headless: `node scripts/call_checks.cjs [url] [folder for pictures]`. She comes over in silence, stops beside a ship that
// lies still, keeps up five seconds with one that sails and then goes; E speaks to her, E again does it; no bubble anywhere. One browser.
const { chromium } = require('playwright');
const URL = process.argv[2] || 'http://127.0.0.1:5173', OUT = process.argv[3];
let bad = 0; const rec = (ok, n, note = '') => { if (!ok) bad++; console.log(`${ok ? 'ok  ' : 'FAIL'} ${n} ${note}`); };
(async () => {
  const b = await chromium.launch({ args: ['--no-sandbox', '--use-gl=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  const p = await b.newPage({ viewport: { width: 1100, height: 640 } }), errs = []; p.on('pageerror', (e) => { errs.push(e.message); if (errs.length < 3) console.log(e.stack); });
  await p.goto(`${URL}/?autostart=1&fresh=1&nomate=1&time=0.4`); await p.waitForFunction(() => window.__game && window.__game.world.islands.size > 0, null, { timeout: 60000 });
  await p.evaluate(async () => { const W = window; W.G = W.__game; W.st = G.state; W.C = await import('/src/systems/calls.js'); W.H = await import('/src/ui/shiptrade.js'); W.rt = (await import('/src/core/runtime.js')).rt; const O = await import('/src/objectives.js');
    st.goals.started = true; st.story.onbAll = true; st.goals.i = O.MAIN_GOALS.findIndex((g) => g.id === 'bottles'); st.gold = 200;
    // the calls on their own clock: the ship and the caller are moved by hand, so nothing waits for the slow headless frames
    W.meet = (kind, id) => { const m = G.objectives.mate; m.queue.length = 0; m.cur = null; m.el.style.display = 'none'; const S = G.ship, T = G.traffic; T.ships.slice().forEach((s) => { s.state = 'done'; s.x += 4000; }); const s = T.spawnAt(kind, 'free', S.pos.x + 45, S.pos.z - 30, 0, 'live', 0.2); s.special = null; s.crew = null; s.hostile = false; s.roll = 0; s.state = 'none'; s.call = null;
      C.startCall(s, C.pickCall(s, id)); return s; };
    W.run = (s, speed, secs, stop) => { const S = G.ship; let t = 0; for (; t < secs; t += 0.05) { S.speed = speed; S.pos.x += Math.sin(S.heading) * speed * 0.05; S.pos.z -= Math.cos(S.heading) * speed * 0.05; C.callTick(0.05); s.x += Math.sin(s.heading) * s.speed * 0.05; s.z -= Math.cos(s.heading) * s.speed * 0.05; if (stop && stop()) break; } return t; };
    W.dist = (s) => Math.hypot(s.x - G.ship.pos.x, s.z - G.ship.pos.z); W.sayN = () => { const m = G.objectives.mate; return [...m.queue, ...(m.cur ? [m.cur] : [])].filter((q) => q.who).map((q) => q.text); };
    G.teleport(-574, 172, 0); });
  await p.waitForTimeout(1500);
  const still = await p.evaluate(() => { const s = meet('fisher', 'fish'), far = C.callInteract(); run(s, 0, 25); const tg = C.callInteract(), d = dist(s), v = s.speed, quiet = sayN().length; run(s, 0, 60); const stays = !s.call.done && dist(s) < 34;
    C.answerCall(s); const said = sayN(), tg2 = C.callInteract(), n = st.catch.length, g = st.gold; C.answerCall(s); return { far, tg: tg && tg.prompt, d, v, quiet, stays, said, tg2: tg2 && tg2.prompt, fish: st.catch.length - n, paid: g - st.gold, away: s.away > 0 }; });
  rec(still.far === null && still.d < 28 && still.v < 0.5, 'she comes over and stops beside you', `${still.d.toFixed(0)} off, speed ${still.v.toFixed(1)}`);
  rec(still.quiet === 0 && /^\[E\] Speak to her/.test(still.tg), 'she says nothing until you speak to her', still.tg); rec(still.stays, 'and waits while you lie still');
  rec(still.said.length === 1 && /^\[E\] Buy /.test(still.tg2), 'E: she speaks, and then the prompt has her offer', still.tg2); rec(still.fish === 1 && still.paid > 0 && still.away, 'E again: done, and she goes', `${still.paid} gold`);
  const sail = await p.evaluate(() => { const s = meet('schooner', 'rum'); run(s, 6, 20, () => s.call.near); const near = s.call.near, t = run(s, 6, 20, () => s.call.done); const at = dist(s); run(s, 6, 9); return { near, t, at, end: dist(s), said: sayN().length }; });
  rec(sail.near && Math.abs(sail.t - 5) < 0.3, 'sailing on: she keeps up for five seconds', `${sail.t.toFixed(1)} s`); rec(sail.end > sail.at + 15 && sail.said === 0, 'then turns away without a word', `${sail.at.toFixed(0)} to ${sail.end.toFixed(0)}`);
  const only = await p.evaluate(() => { const o = st.story.callOnce, s = meet('merchant', 'again'); const before = o.again; run(s, 0, 25); C.answerCall(s); return { before, after: o.again, said: sayN().length, done: s.call.done }; });
  rec(!only.before && only.after === 1 && only.said === 1 && only.done, 'one that only talks: one E, and it counts only when it was heard');
  if (OUT) { await p.evaluate(() => { const m = G.objectives.mate; m.queue.length = 0; m.cur = null; window.pic = meet('fisher', 'net'); run(pic, 0, 25); }); await p.waitForTimeout(700); await p.screenshot({ path: `${OUT}/call_1.png` }); await p.evaluate(() => { C.answerCall(pic); }); await p.waitForTimeout(400); await p.evaluate(() => G.objectives.mate.skip()); await p.waitForTimeout(400); await p.screenshot({ path: `${OUT}/call_2.png` }); }
  const mk = await p.evaluate(() => { const s = meet('merchant', 'rum'); s.call = null; s.state = 'none'; s.special = 'market'; s.name = 'The Floating Market'; run(s, 0, 25); const d = dist(s); H.hailShip(s); return { d, modal: rt.modal, line: getComputedStyle(document.getElementById('shLine')).display, text: document.getElementById('shLine').textContent.length }; });
  rec(mk.d < 28 && mk.modal === 'ship' && mk.line !== 'none' && mk.text > 0, 'the floating market comes alongside; her words stand over the choices', `${mk.d.toFixed(0)} off`); await p.waitForTimeout(500); if (OUT) await p.screenshot({ path: `${OUT}/call_3.png` });
  rec(!(await p.evaluate(() => document.querySelector('.hailbub, #hailbub'))), 'no bubble'); rec(!errs.length, 'no errors', errs.slice(0, 2).join(' | '));
  await b.close(); console.log(bad ? `${bad} FAILED` : 'PASSED'); process.exit(bad ? 1 : 0);
})().catch((e) => { console.log(e.stack); process.exit(1); });
