// Cut-out pictures of one island of every rolled kind (docs/islands), for redrawing: `node scripts/island_sprites.cjs [kind ...]`, or of the harbours (harbourlooks.js):
// `node scripts/island_sprites.cjs harbours`, seen from the pier and whole. Three each: by day, in the dread,
// from above (the dark one is brightened, or nothing could be read). Starts the Workshop's own server; one browser. Transparent: drawn twice before two plain colours, and what differs is background (the sea too).
const { chromium } = require('playwright'), { spawn } = require('child_process'), fs = require('fs'), path = require('path');
const HARB = process.argv[2] === 'harbours';
const REPO = path.resolve(__dirname, '..'), OUT = path.join(REPO, 'docs/islands', HARB ? 'harbours/sprites' : 'wild/sprites'), PORT = 5207;
// kind -> how to tell it, and the region the example is taken from (null: any)
const KINDS = { sandbar: ['sandbar', undefined, 'crown'], dune: ['sandbar', 'dune', 'crown'], spit: ['sandbar', 'spit', 'free'], atoll: ['atoll', undefined, 'free'], jungle: ['jungle', undefined, 'free'], twin: ['jungle', 'twin', 'free'], canopy: ['jungle', 'canopy', 'free'],
  mangrove: ['mangrove', undefined, 'free'], rocky: ['rocky', undefined, 'free'], mesa: ['rocky', 'mesa', 'crown'], arch: ['rocky', 'arch', 'crown'], volcano: ['volcano', undefined, 'crown'], treasure: ['treasure', undefined, 'free'] };
const names = HARB ? null : process.argv.slice(2).length ? process.argv.slice(2) : Object.keys(KINDS);
(async () => {
  fs.mkdirSync(OUT, { recursive: true });
  const v = spawn(process.execPath, [path.join(REPO, 'node_modules/vite/bin/vite.js'), '--config', path.join(REPO, 'tools/workshop/vite.config.js'), '--port', String(PORT), '--strictPort', '--host', '127.0.0.1'], { cwd: REPO });
  let log = ''; v.stdout.on('data', (d) => { log += d; }); v.stderr.on('data', (d) => { log += d; }); let b;
  try {
    for (let i = 0; !/Local/.test(log) && i < 200; i++) await new Promise((r) => setTimeout(r, 100));
    b = await chromium.launch({ args: ['--no-sandbox', '--use-gl=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] }); const p = await b.newPage({ viewport: { width: 1000, height: 760 } });
    p.on('pageerror', (e) => console.log('page:', e.message));
    await p.route('**/sprite.html', (r) => r.fulfill({ contentType: 'text/html', body: '<!doctype html><body style="margin:0"><div style="width:960px;height:720px"><canvas id="game"></canvas></div>' }));
    await p.goto(`http://127.0.0.1:${PORT}/sprite.html`);
    await p.evaluate((r) => { [window.__repo, window.__harb] = r; }, [REPO, HARB]);
    await p.evaluate(async () => {
      const { bootGame } = await import('/src/boot.js'), { buildCatalogue } = await import('/src/objects/catalogue.js'), { createStage } = await import('/src/objects/stage.js');
      const K = await bootGame(), cat = await buildCatalogue(K), S = createStage(K, document.getElementById('game')), T = K.THREE; S.look.backdrop = 'studio'; S.look.freeze = true; S.floor.material.visible = false;
      const plane = new T.Mesh(new T.PlaneGeometry(4000, 4000).rotateX(-Math.PI / 2), new T.MeshBasicMaterial({ fog: false })); plane.position.y = 0.02; S.scene.add(plane);
      const bg = (c) => { plane.material.color.set(c); S.before = () => { S.scene.background = new T.Color(c); K.engine.renderer.setClearColor(c, 1); }; };
      window.__cut = (dread, w, h, hour, gain = 1) => { bg('#ff00ff'); const a = S.shot(dread, w, h, hour).getContext('2d').getImageData(0, 0, w, h); bg('#00ff00'); const q = S.shot(dread, w, h, hour).getContext('2d').getImageData(0, 0, w, h);
        for (let i = 0; i < a.data.length; i += 4) if (Math.abs(a.data[i] - q.data[i]) + Math.abs(a.data[i + 1] - q.data[i + 1]) + Math.abs(a.data[i + 2] - q.data[i + 2]) > 60) a.data[i + 3] = 0; else for (let k = 0; k < 3; k++) a.data[i + k] = Math.min(255, a.data[i + k] * gain);
        const c = document.createElement('canvas'); c.width = w; c.height = h; c.getContext('2d').putImageData(a, 0, 0);
        // only the island: what lies apart from it (hulks in the water, a boat far off) goes, as far as it is outside the box round the biggest piece
        const q4 = w >> 2, m4 = h >> 2, lab = new Int32Array(q4 * m4), boxes = [null], solid = (x, y) => { for (let j = 0; j < 4; j++) for (let i = 0; i < 4; i++) if (a.data[((y * 4 + j) * w + x * 4 + i) * 4 + 3]) return true; return false; };
        for (let s0 = 0; s0 < lab.length; s0++) { if (lab[s0] || !solid(s0 % q4, s0 / q4 | 0)) continue; const id = boxes.length, bx = [q4, 0, m4, 0, 0], st = [s0]; boxes.push(bx); lab[s0] = id;
          while (st.length) { const u = st.pop(), x = u % q4, y = u / q4 | 0; bx[0] = Math.min(bx[0], x); bx[1] = Math.max(bx[1], x); bx[2] = Math.min(bx[2], y); bx[3] = Math.max(bx[3], y); bx[4]++;
            for (let j = -1; j < 2; j++) for (let i = -1; i < 2; i++) { const X = x + i, Y = y + j, n = Y * q4 + X; if (X >= 0 && Y >= 0 && X < q4 && Y < m4 && !lab[n] && solid(X, Y)) { lab[n] = id; st.push(n); } } } }
        const M = boxes.slice(1).sort((p, r) => r[4] - p[4])[0], out = boxes.map((p) => p && p !== M && (p[0] > M[1] || p[1] < M[0] || p[2] > M[3] || p[3] < M[2] - 12 || (p[4] > 90 && p[2] + p[3] > M[2] + (M[3] - M[2]) * 1.35)));
        for (let i = 3; i < a.data.length; i += 4) if (window.__harb && out[lab[((i >> 2) / w >> 2) * q4 + ((i >> 2) % w >> 2)]]) a.data[i] = 0;
        c.getContext('2d').putImageData(a, 0, 0);
        let x0 = w, x1 = 0, y0 = h, y1 = 0; for (let i = 3; i < a.data.length; i += 4) if (a.data[i]) { const x = (i >> 2) % w, y = (i >> 2) / w | 0; x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); }
        const n = Math.max(x1 - x0, y1 - y0) * 1.08, o = document.createElement('canvas'); o.width = o.height = 1024; const g = o.getContext('2d'); g.imageSmoothingEnabled = false; g.drawImage(c, (x0 + x1 - n) / 2, (y0 + y1 - n) / 2, n, n, 0, 0, 1024, 1024); return o.toDataURL('image/png'); };
      cat.life.mended = true; window.__looks = await import('/@fs' + window.__repo + '/src/harbourlooks.js'); Object.assign(window, { __S: S, __list: cat.list || [...cat.byId.values()] });
    });
    const list = names || await p.evaluate(() => { const H = window.__looks; return Object.entries(H.HARBOURS).filter(([, h]) => h.mark).map(([id, h]) => [id, h.name.toLowerCase().replace(/[^a-z ]/g, '').replace(/ /g, '_')]); });
    if (HARB) { for (const [id, n] of list) { if (process.argv[3] && !process.argv.slice(3).includes(n)) continue;
      const out = await p.evaluate((id) => {
        const S = window.__S, e = window.__list.find((x) => { const q = x.desc || (x.extra && x.extra.desc); return q && q.id === id; }), d = e.desc || e.extra.desc; while (S.items.length) S.remove(S.items[0]); const obj = (e.build || e.make)(); S.add({ obj, x: 0, z: 0, ry: 0, y: 0 });
        const o = S.orbit, face = Math.PI / 2 - d.dockTh, tall = d.H + 10; o.yaw = face + 0.42; o.pitch = 0.5; o.target.set(Math.cos(d.dockTh) * 6, d.H * 0.4 + 2, Math.sin(d.dockTh) * 6); o.dist = (d.r * 1.25 + tall * 0.4) * 2.3;
        const r = { day: window.__cut(0.05, 960, 720, 10.5), dark: window.__cut(0.75, 960, 720, 12, 2.6) }; o.yaw = face; o.pitch = 1.5; o.target.y = 0; o.dist = (d.r + 12) * 2.9 + d.H; r.top = window.__cut(0.05, 960, 720, 12); return r; }, id);
      for (const [k, u] of Object.entries(out)) fs.writeFileSync(path.join(OUT, `${n}_${k}.png`), Buffer.from(u.split(',')[1], 'base64')); console.log(n);
    } return; }
    for (const n of list) {
      const r = await p.evaluate(([type, form, reg]) => {
        const S = window.__S, all = window.__list.map((e) => [e, e.desc || (e.extra && e.extra.desc)]).filter(([, d]) => d && d.type === type && (d.form || undefined) === (form || undefined) && !d.lm && !d.nm && !d.hut && !d.forced);
        const rs = all.map(([, d]) => d.r).sort((a, c) => a - c), mid = rs[rs.length >> 1], pick = all.filter(([, d]) => d.region === reg), [e, d] = (pick.length ? pick : all).sort((a, c) => Math.abs(a[1].r - mid) - Math.abs(c[1].r - mid))[0];
        while (S.items.length) S.remove(S.items[0]); const obj = (e.build || e.make)(); S.add({ obj, x: 0, z: 0, ry: 0, y: 0 });
        const o = S.orbit, tall = Math.max(d.H, 5); o.yaw = 0.7; o.pitch = 0.5; o.target.set(0, tall * 0.3, 0); o.dist = (d.r * 1.2 + tall * 0.45) * 2.15;
        const out = { day: window.__cut(0.05, 960, 720, 10.5), dark: window.__cut(0.75, 960, 720, 12, 2.6) }; o.yaw = 0; o.dist = d.r * (d.form === 'arch' ? 4.6 : 3.4) + tall; o.pitch = 1.5; o.target.set(0, 0, 0); out.top = window.__cut(0.05, 960, 720, 12);
        return { out, info: { id: d.id, name: d.name, region: d.region, r: +d.r.toFixed(1), H: +d.H.toFixed(1), sizes: [rs[0], mid, rs[rs.length - 1]].map((x) => Math.round(x)), n: rs.length } }; }, KINDS[n]);
      for (const [k, u] of Object.entries(r.out)) fs.writeFileSync(path.join(OUT, `${n}_${k}.png`), Buffer.from(u.split(',')[1], 'base64'));
      console.log(n, JSON.stringify(r.info));
    }
  } finally { if (b) await b.close(); v.kill(); }
})().catch((e) => { console.error(e.stack || e); process.exit(1); });
