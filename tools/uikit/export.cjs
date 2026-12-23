// The interface kit: every sprite the HUD and the menus use, read out of the running game (nothing redrawn), plus pictures of its screens.
//   npx vite --port 5175 --strictPort --host 127.0.0.1 &   then   NODE_PATH=$(npm root -g) node tools/uikit/export.cjs <out> [sprites|screens]
// Writes <out>/sprites/<group>/<name>.png (one pixel per art pixel, transparent), <out>/sprites.json and <out>/screens/*.png.
const { chromium } = require('playwright'), fs = require('fs'), path = require('path');
const OUT = process.argv[2] || 'uikit-out', WHAT = process.argv[3] || 'all', URL0 = 'http://127.0.0.1:5175/';
(async () => {
  const b = await chromium.launch({ args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  const p = await b.newPage({ viewport: { width: 1280, height: 720 } }), errs = new Set(); p.on('pageerror', (e) => errs.add(e.message)); p.on('console', (m) => m.text().startsWith('MISSING') && console.log(m.text()));
  await p.goto(URL0 + '?autostart=1&fresh=1&shot=1&nomate=1&time=10');
  await p.waitForFunction(() => window.__game && window.__game.ship, null, { timeout: 90000 });
  if (WHAT !== 'screens') {
    const list = await p.evaluate(async () => {
      const out = [], imp = (m) => import('/src/' + m);
      const size = (u) => new Promise((r) => { const i = new Image(); i.onload = () => r([i.width, i.height]); i.onerror = () => r(null); i.src = u || ''; });
      const add = async (group, name, url, shown, note = '') => { const z = url && await size(url); if (!z) { console.log('MISSING ' + group + '/' + name); return; } const [w, h] = z; out.push({ group, name, w, h, shown, note, url }); };
      const cv = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return [c, c.getContext('2d')]; };
      const un = (v) => (v.match(/url\("?(data:[^")]+)"?\)/) || [])[1];
      const rows = (r, col) => { const [c, g] = cv(Math.max(...r.map((x) => x.length)), r.length); r.forEach((row, y) => [...row].forEach((ch, x) => { if (col[ch]) { g.fillStyle = col[ch]; g.fillRect(x, y, 1, 1); } })); return c.toDataURL(); };
      // icons: read from the style the game installs
      const art = await imp('iconart.js'), pic = (a) => { const [c, g] = cv(...art.sizeOf(a)); art.paint(g, a); return c.toDataURL(); }, HUD = new Set('coin sun moon dawn dusk cloud cloudn rain storm fog flag hull sail'.split(' '));
      for (const k of Object.keys(art.SMALL)) if (!/^(pin|seal|twine)$/.test(k)) { await add(HUD.has(k) ? 'hud' : 'icons', k, pic(art.BIG[k]), art.sizeOf(art.BIG[k])[0]); await add('icons_small', k, pic(art.SMALL[k]), art.sizeOf(art.SMALL[k])[0], 'half size, for small places'); }
      for (const sh of document.styleSheets) for (const r of sh.cssRules) { const m = r.selectorText && r.selectorText.match(/^\.(ico|pxi)\.(\w+)$/), u = m && un(r.style.backgroundImage || ''); if (!u) continue; if (m[1] === 'ico') HUD.add(m[2]); if (seen.has(m[2])) continue; seen.add(m[2]); await add(HUD.has(m[2]) ? 'hud' : 'icons', m[2], u, SMALL.has(m[2]) ? 14 : 21); }
      const rs = document.documentElement.style;
      for (const k of ['anchor', 'guest', 'eye']) await add('portraits', 'mate_' + k, un(rs.getPropertyValue(`--px-${k}`)), 32);
      for (const k of ['pin', 'seal', 'twine']) await add('board', k, un(rs.getPropertyValue(`--px-${k}`)), 16);
      for (const [k, n] of [['--pxpanel', 'panel'], ['--pxmenu', 'menu'], ['--pxbtn', 'button'], ['--pxcork', 'cork'], ['--pxgrain', 'woodgrain']]) await add('textures', n, un(rs.getPropertyValue(k)), 32, 'repeats');
      const book = document.querySelector('#chart .book');
      await add('textures', 'book_cover', un(book.style.backgroundImage), 900, 'stretched over the book'); await add('textures', 'book_page', un(book.querySelector('.spread').style.getPropertyValue('--page')), 860, 'stretched over both pages');
      await add('hud', 'saveship', document.getElementById('ssCv').toDataURL(), 40, 'autosave');
      { const { drawWind, PX } = await imp('windmeters.js'); for (const [n, w] of [['wind_ring', { dir: 0.9, strength: 1 }], ['wind_ring_calm', { dir: 0, strength: 0, calm: true }]]) { const [c, g] = cv(PX, PX); drawWind(g, w, 0.35, 0, null); await add('hud', n, c.toDataURL(), 144, 'drawn live'); } }
      { const g = await imp('greetings.js'); for (const id of g.SPEAKER_IDS) await add('portraits', id, g.portrait(id), 64, g.speakerName(id)); }
      { const { SPR } = await imp('chartstyles.js'); for (const [k, r] of Object.entries(SPR)) await add('chart', k, rows(r, { '#': '#342012', '+': '#8a7054' }), r[0].length * 2, 'one ink'); }
      { const { SEALOG } = await imp('systems/sealog.js'); for (const e of SEALOG) await add('sketches', e.id, pic(art.SEA[e.id]), 64, e.name); }
      { const A = await imp('fishart.js'), { FISH } = await imp('fishing.js'); for (const f of FISH) await add('catch', f.id, A.fishArt(f.id), 144, f.name); await add('catch', 'bright', A.fishArt('bright'), 144, '(no name)'); await add('catch', 'shadow_example', A.fishShadow('snapper'), 144, 'not caught yet'); }
      { const C = await imp('chestart.js'); for (let i = 0; i < C.LOOKS; i++) { const a = C.bakeChest(i, 3), [c, g] = cv(C.CHEST_W, C.BODY_H + a.lidH); g.drawImage(a.body, 0, a.lidH); g.drawImage(a.lid, 0, C.FACE_Y); await add('chests', 'chest_' + i, c.toDataURL(), 152); }
        for (const k of ['chart', 'goods', 'part', 'plank', 'page', 'curio', 'jar', 'cache', 'shot', 'coins']) { const [c, g] = cv(16, 14); C.drawFind((x, y, w, h, col) => { g.fillStyle = col; g.fillRect(x, y, w, h); }, k, 1, 1); await add('finds', k, c.toDataURL(), 48); } }
      { const c = document.createElement('canvas'); await document.fonts.load("86px 'Pirata One'"); (await imp('title.js')).drawTitleLogo(c); await add('title', 'logo', c.toDataURL(), 820); }
      { await document.fonts.load('16px DotGothic16'); const { dieTexture } = await imp('hut.js'); await add('dice', 'd20_faces', dieTexture().image.toDataURL(), 0, 'texture of the 3D die'); }
      { const F = (await imp('core/runtime.js')).G.fishing, K = (await imp('fishing.js')).RING_KINDS; for (const k of Object.keys(K)) { Object.assign(F, { kind: k, wrong: false, a: -0.6, meter: 0.6, miss: 1, flash: 0, strain: 0, pulse: 1, zones: [{ a0: 0.4, len: 0.6, jump: 1 }, { a0: 2.4, len: 0.7, jump: 1 }, { a0: 4.1, len: 0.5, jump: 1 }], snags: k === 'snag' ? [{ a0: 1.4, len: 0.5 }] : [] }); F.drawRing(); await add('rings', k, F.ringCv.toDataURL(), 240, K[k].name || 'plain water'); } F.cancel(); }
      return out;
    });
    fs.rmSync(path.join(OUT, 'sprites'), { recursive: true, force: true });
    for (const s of list) { const d = path.join(OUT, 'sprites', s.group); fs.mkdirSync(d, { recursive: true }); fs.writeFileSync(path.join(d, s.name + '.png'), Buffer.from(s.url.split(',')[1], 'base64')); delete s.url; s.file = `sprites/${s.group}/${s.name}.png`; }
    fs.writeFileSync(path.join(OUT, 'sprites.json'), JSON.stringify(list, null, 1)); console.log(list.length, 'sprites');
  }
  if (WHAT !== 'sprites') {
    fs.mkdirSync(path.join(OUT, 'screens'), { recursive: true });
    const shot = async (n) => { await p.waitForTimeout(700); await p.screenshot({ path: path.join(OUT, 'screens', n + '.png') }); console.log(n); };
    const run = (f, a) => p.evaluate(async ([src, a2]) => { const { rt, G } = await import('/src/core/runtime.js'); return (0, eval)('(' + src + ')')(window.__game, rt, G, a2); }, [f.toString(), a]);
    await run((g) => { g.state.goals.i = 60; g.state.gold = 420; g.state.ammo = 8; g.teleport(30, -75, 0.6); g.weatherForce && g.weatherForce(); }); await p.waitForTimeout(1200); await run((g) => { g.state.time = 0.42; }); await p.waitForTimeout(2500);
    await shot('01_hud_at_sea');
    await run((g, rt, G) => { G.toast ? G.toast('The wind comes round to the north.') : import('/src/ui/dom.js').then((m) => m.toast('The wind comes round to the north.')); G.objectives.mate.say('Reef ahead, Captain. Or rocks. Something with edges.'); }); await shot('02_toast_and_mate');
    await run((g, rt, G) => { const F = G.fishing; g.ship.speed = 0; F.start(); }); await shot('03_cast_meter');
    await run(async (g, rt, G) => { const F = G.fishing; F.cast(); F.env = { zones: ['shallows'], label: '', hour: 12 }; F.fish = (await import('/src/fishing.js')).fishById('snapper'); F.lastCtx = { night: 0 }; F.hook(); F.meter = 0.7; F.drain = 0; F.mode = 'reel'; F.bobber.visible = F.line.visible = true; }); await shot('04_bite_ring');
    await run((g, rt, G) => { G.fishing.cancel(); for (const id of ['snapper', 'puffer', 'octopus', 'crab', 'tuna', 'lobster', 'parrot', 'seahorse']) g.state.fishLog[id] = { count: 2, best: 1.4, where: { 'off a rocky edge': 1 }, when: { morning: 1 } }; });
    for (const [t, n] of [['map', '05_book_chart'], ['orders', '06_book_orders'], ['book', '07_ships_book']]) { await run((g, rt, G, tab) => { rt.logTab = tab; G.openModal('chart'); }, t); await shot(n); if (t === 'book') { await p.keyboard.press('ArrowDown'); await shot('08_catch_book'); } await p.keyboard.press('Escape'); await p.waitForTimeout(300); }
    await run((g, rt, G) => { G.openModal('pause'); }); await shot('09_pause'); await p.click('#pbSettings').catch(() => {}); await shot('10_settings'); await p.keyboard.press('Escape'); await p.keyboard.press('Escape'); await p.waitForTimeout(400);
    const dock = (g, rt) => { let h = null; for (const i of g.world.islands.values()) if (i.desc.type === 'harbour' && (!h || Math.hypot(i.desc.x, i.desc.z) < Math.hypot(h.desc.x, h.desc.z))) h = i; rt.harbourIsl = h; rt.modal && document.querySelectorAll('.modal.open').forEach((m) => m.classList.remove('open')); return h && h.desc.name; };
    await p.evaluate(`import('/src/core/runtime.js').then(({ rt, G }) => { (${dock})(window.__game, rt); window.__game.state.time = 0.42; rt.hbTab = 'board'; G.openModal('harbour'); })`); await shot('11_harbour_board');
    for (const [t, n] of [['market', '12_market'], ['tavern', '13_tavern'], ['wright', '14_shipwright']]) { await p.evaluate((q) => document.querySelector(`#hbTabs [data-t="${q}"]`).click(), t); await shot(n); }
    await p.evaluate(`import('/src/core/runtime.js').then(({ rt, G }) => { (${dock})(window.__game, rt); G.openModal('yard'); })`).catch((e) => console.log('yard', e.message.slice(0, 80))); await shot('15_shipyard');
    await p.goto(URL0 + '?title=dusk'); await p.waitForTimeout(6000); await shot('16_title');
  }
  console.log('page errors:', [...errs].slice(0, 5)); await b.close();
})();
