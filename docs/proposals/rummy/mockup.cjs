// Draws the rummy mock-ups beside this file from the game's own models. Run a dev server on port 5175, then: node docs/proposals/rummy/mockup.cjs
const { chromium } = require('playwright');
const fs = require('fs');
const S = __dirname;
(async () => {
  const b = await chromium.launch({ args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  const p = await b.newPage({ viewport: { width: 640, height: 360 } });
  p.on('pageerror', (e) => console.log('ERR', e.message));
  await p.goto('http://127.0.0.1:5175/@vite/client');
  const out = await p.evaluate(async () => {
    const THREE = await import('/node_modules/.vite/deps/three.js');
    const psx = await import('/src/psx.js'), { Builder } = await import('/src/builder.js'), { TILE } = await import('/src/textures.js');
    const world = await import('/src/world.js'), fishart = await import('/src/fishart.js'), glimpse = await import('/src/glimpse.js'), lev = await import('/src/leviathanmodels.js'), hut = await import('/src/hut.js');
    const ren = new THREE.WebGLRenderer({ alpha: true, preserveDrawingBuffer: true });
    const mat = new THREE.MeshBasicMaterial({ vertexColors: true, map: psx.getAtlas(), side: THREE.DoubleSide, alphaTest: 0.5 });
    const mesh = (B) => new THREE.Mesh(B.geometry(), mat);
    const M = (fn) => { const B = new Builder(); B.grime = 0; fn(B); return mesh(B); };
    const mk = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d', { willReadFrequently: true }); g.imageSmoothingEnabled = false; return [c, g]; };
    // shrink a big canvas to at most (w,h) art pixels: each block takes its commonest colour, then a 1px dark outline
    const pixel = (src, w, h) => {
      const [c, g] = mk(src.width, src.height); g.drawImage(src, 0, 0); const d = g.getImageData(0, 0, c.width, c.height).data;
      let x0 = 1e9, y0 = 1e9, x1 = 0, y1 = 0; for (let y = 0; y < c.height; y++) for (let x = 0; x < c.width; x++) if (d[(y * c.width + x) * 4 + 3] > 80) { x0 = Math.min(x0, x); y0 = Math.min(y0, y); x1 = Math.max(x1, x); y1 = Math.max(y1, y); }
      const k = Math.min(w / (x1 - x0 + 1), h / (y1 - y0 + 1)), ow = Math.max(1, Math.round((x1 - x0 + 1) * k)), oh = Math.max(1, Math.round((y1 - y0 + 1) * k));
      const [o, og] = mk(ow + 2, oh + 2), solid = new Set();
      for (let j = 0; j < oh; j++) for (let i = 0; i < ow; i++) {
        const bins = new Map(); let n = 0, all = 0;
        for (let y = Math.floor(y0 + j / k); y < Math.max(Math.floor(y0 + j / k) + 1, Math.floor(y0 + (j + 1) / k)); y++) for (let x = Math.floor(x0 + i / k); x < Math.max(Math.floor(x0 + i / k) + 1, Math.floor(x0 + (i + 1) / k)); x++) {
          const q = (y * c.width + x) * 4; all++; if (d[q + 3] <= 80) continue; n++;
          const key = (d[q] >> 5) * 64 + (d[q + 1] >> 5) * 8 + (d[q + 2] >> 5), e = bins.get(key) || [0, 0, 0, 0]; e[0]++; e[1] += d[q]; e[2] += d[q + 1]; e[3] += d[q + 2]; bins.set(key, e);
        }
        if (n / all < 0.3) continue;
        const e = [...bins.values()].sort((a, b) => b[0] - a[0])[0]; og.fillStyle = `rgb(${e[1] / e[0] | 0},${e[2] / e[0] | 0},${e[3] / e[0] | 0})`; og.fillRect(i + 1, j + 1, 1, 1); solid.add((j + 1) * (ow + 2) + i + 1);
      }
      og.fillStyle = '#1a0e06'; for (let y = 0; y < oh + 2; y++) for (let x = 0; x < ow + 2; x++) { const q = y * (ow + 2) + x; if (!solid.has(q) && ((x > 0 && solid.has(q - 1)) || (x < ow + 1 && solid.has(q + 1)) || solid.has(q - ow - 2) || solid.has(q + ow + 2))) og.fillRect(x, y, 1, 1); }
      return o;
    };
    const shot = (obj, yaw, pitch, planes = []) => {
      const W = 460, H = 580; ren.setSize(W, H, false); ren.clippingPlanes = planes; const sc = new THREE.Scene(); sc.add(obj); obj.updateMatrixWorld(true);
      const box = new THREE.Box3().setFromObject(obj), c = box.getCenter(new THREE.Vector3()), rad = box.getSize(new THREE.Vector3()).length() / 2;
      const s = rad * 1.05 / (W / 2), cam = new THREE.OrthographicCamera(-W / 2 * s, W / 2 * s, H / 2 * s, -H / 2 * s, 0.1, 2000);
      cam.position.set(Math.sin(yaw) * Math.cos(pitch), Math.sin(pitch), Math.cos(yaw) * Math.cos(pitch)).multiplyScalar(500).add(c); cam.lookAt(c); ren.render(sc, cam); return ren.domElement;
    };
    const load = (u) => new Promise((r) => { const i = new Image(); i.onload = () => r(i); i.src = u; });
    const art = {};
    // J: the diver, as he stands on the water (glimpse.js)
    art.J = pixel(shot(new THREE.Mesh(glimpse.buildDiver(), mat), 0.35, 0.08), 21, 27);
    // Q: the hooded woman. The game only shows her as a dark shape, so she is built here from the same kit; the die is the hut's own
    { const g = new THREE.Group(); g.add(M((B) => {
        B.cyl(0, 0, 0, 1.35, 0.55, 2.5, 7, '#3a2c3c', TILE.white);                                   // the robe
        B.cyl(0, 2.2, 0, 0.95, 0.6, 0.55, 7, '#4a3a4c', TILE.white);                                 // the mantle
        B.blob(0, 3.25, -0.08, 0.82, 0.9, 0.78, '#4a3a4c', TILE.white, 0.04, 3);                     // the hood
        B.cyl(0, 3.85, -0.2, 0.45, 0.05, 0.55, 5, '#4a3a4c', TILE.white);                            // its point
        B.blob(0, 3.12, 0.48, 0.48, 0.6, 0.34, '#08050a', TILE.white, 0.02, 4);                      // nothing to see in it
        B.box(0, 2.82, 0.8, 0.26, 0.12, 0.06, '#c8a890', TILE.white);                                // a chin, only
        for (const s of [-1, 1]) { B.box(s * 0.62, 1.75, 0.62, 0.34, 0.34, 0.8, '#4a3a4c', TILE.white); B.box(s * 0.44, 1.62, 1.12, 0.26, 0.2, 0.3, '#d8c0a8', TILE.white); }
        B.box(0, 0.02, 0, 2.3, 0.08, 1.6, '#2a1e2c', TILE.white);
      }));
      const q = pixel(shot(g, 0.12, 0.1), 21, 27), [c, cg] = mk(q.width, q.height); cg.drawImage(q, 0, 0);
      const D = ['..MLM..', '.MLLLM.', 'MLLKLLM', 'DMLLLMD', 'DDMLMDD', '.DDMDD.', '..DDD..'], DC = { L: '#fff6e0', M: '#d8c8a0', D: '#9a8a68', K: '#2a1608' };
      const dx = Math.round((c.width - 7) / 2), dy = Math.round(c.height * 0.54);
      cg.fillStyle = '#1a0e06'; D.forEach((row, j) => [...row].forEach((ch, i) => { if (ch !== '.') cg.fillRect(dx + i - 1, dy + j - 1, 3, 3); }));
      D.forEach((row, j) => [...row].forEach((ch, i) => { if (ch !== '.') { cg.fillStyle = DC[ch]; cg.fillRect(dx + i, dy + j, 1, 1); } }));
      art.Q = c; }
    // K: the keeper of the light (an old salt with a lantern) under Hesk Light
    { { const t = pixel(shot(M((B) => { world.lighthouse(B, {}, 0, 0, 0, 1, null, 'film'); }), 0.5, 0.06), 11, 27), [c, cg] = mk(t.width + 6, t.height); cg.drawImage(t, 3, 0);
        const cx = 3 + (t.width >> 1), ly = 4; cg.fillStyle = '#1a0e06'; cg.fillRect(cx - 3, ly - 2, 7, 5); cg.fillStyle = '#ffd23a'; cg.fillRect(cx - 2, ly - 1, 5, 3); cg.fillStyle = '#fff6c0'; cg.fillRect(cx - 1, ly, 3, 1);
        cg.fillStyle = '#e8c050'; for (let i = 0; i < 4; i++) cg.fillRect(Math.max(0, cx - 5 - i * 2), ly + (i % 2), 2, 1); art.tower = c; }
      art.man = pixel(shot(M((B) => { world.villager(B, 0, 0, 0, 0, () => 0.3, 'oldsalt'); B.box(-0.44, 0.52, 0.25, 0.16, 0.2, 0.16, '#ffd23a', TILE.glow); B.box(-0.44, 0.72, 0.25, 0.2, 0.05, 0.2, '#2a2622', TILE.white); B.box(-0.44, 0.47, 0.25, 0.2, 0.05, 0.2, '#2a2622', TILE.white); }), 0.25, 0.08), 15, 21);
      const [c, g] = mk(23, 29); g.drawImage(art.tower, 23 - art.tower.width + 3, 29 - art.tower.height); g.drawImage(art.man, 1, 29 - art.man.height); art.K = c; }
    // aces: the great ones. The kraken whole: all eight arms, which is all there is of it
    // the kraken, all eight arms: the game's own poses, joint lengths and colours (leviathanmodels.js), drawn arm by arm at card size
    { const [c, g] = mk(23, 29);
      const HIDE = ['#7c2536', '#8c2c3e', '#a83c50'];
      // eight arms, back to front: [colour, side the suckers face, points from the water to the tip]
      const ARMS = [[0, 1, [[8, 27], [7, 18], [7, 9], [10, 3], [14, 3], [14, 7], [12, 7]]], [0, -1, [[15, 27], [17, 20], [18, 13], [19, 9], [21, 8], [21, 11]]],
        [1, 1, [[6, 27], [3, 20], [2, 13], [2, 9], [4, 8], [5, 11]]], [1, -1, [[13, 27], [12, 20], [14, 15], [13, 11], [10, 12], [11, 15]]],
        [2, -1, [[17, 27], [20, 22], [21, 17], [19, 15], [17, 17]]], [2, 1, [[5, 27], [3, 24], [0, 22], [0, 18], [2, 17]]],
        [2, 1, [[10, 27], [8, 22], [6, 19], [8, 17], [9, 20]]], [2, -1, [[15, 27], [16, 23], [19, 22], [22, 23], [22, 26]]]];
      const spline = (P, t) => { const n = P.length - 1, i = Math.min(n - 1, Math.floor(t * n)), u = t * n - i, p = (k) => P[Math.max(0, Math.min(n, k))];
        return [0, 1].map((d) => 0.5 * (2 * p(i)[d] + (p(i + 1)[d] - p(i - 1)[d]) * u + (2 * p(i - 1)[d] - 5 * p(i)[d] + 4 * p(i + 1)[d] - p(i + 2)[d]) * u * u + (3 * p(i)[d] - p(i - 1)[d] - 3 * p(i + 1)[d] + p(i + 2)[d]) * u * u * u)); };
      for (const [col, side, P] of ARMS) {
        const px = new Map();
        for (let t = 0; t <= 1.0001; t += 0.008) { const [cx, cy] = spline(P, t), r = 1.45 - t * 0.95;
          for (let y = Math.floor(cy - r); y <= cy + r; y++) for (let x = Math.floor(cx - r); x <= cx + r; x++) if (Math.hypot(x - cx, y - cy) <= r && x >= 0 && x < 23) px.set(y * 100 + x, [x, y, (x - cx) * side > 0.45 && t < 0.8]); }
        g.fillStyle = '#1a0e06'; for (const [x, y] of px.values()) { g.fillRect(x - 1, y, 3, 1); g.fillRect(x, y - 1, 1, 3); }
        let n = 0; for (const [x, y, pale] of px.values()) { g.fillStyle = pale ? (n++ % 3 === 0 ? '#f2b8b0' : '#d4747a') : HIDE[col]; g.fillRect(x, y, 1, 1); }
      }
      for (let i = 0; i < 23; i++) { g.fillStyle = i % 3 ? '#eef4f4' : '#d8e8ea'; g.fillRect(i, 26 + (i % 4 === 1 ? -1 : 0) + (i % 5 === 0 ? 1 : 0), 1, 3); }
      art.kraken = c; }
    art.shark = pixel(shot(lev.makeShark().clone(), 0.75, 0.12), 1, 1);
    { const s = lev.makeShark(); s.traverse((m) => { if (m.isMesh) m.material = mat; }); art.shark = pixel(shot(s, 0.8, 0.1), 21, 27); }
    { const s = lev.makeCrab(); s.traverse((m) => { if (m.isMesh) m.material = mat; }); art.crab = pixel(shot(s, 1.5, 0.6), 21, 27); }
    art.angler = pixel(await load(fishart.fishArt('angler')), 21, 22);
    const img = {}; img.woman_big = await load(shot(M((B) => { world.villager(B, 0, 0, 0, 0, () => 0.77, 'docker'); }), 0.3, 0.1).toDataURL());
    const font = new FontFace('DG', 'url(/fonts/dotgothic.woff2)'); await font.load(); document.fonts.add(font);
    let G;
    const R = (c, x, y, w, h) => { G.fillStyle = c; G.fillRect(x | 0, y | 0, w, h); };
    const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
    const dith = (a, c, x, y, w, h, k) => { for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) R(BAYER[((y + j) & 3) * 4 + ((x + i) & 3)] / 16 < k ? c : a, x + i, y + j, 1, 1); };
    const text = (s, x, y, col = '#f4ead0', align = 'left', shadow = '#1a0e06', size = 16) => {
      const [c, g] = mk(960, 24); g.font = `${size}px DG`; g.textBaseline = 'top'; g.fillStyle = '#000'; const w = Math.ceil(g.measureText(s).width); g.fillText(s, 0, 2);
      const d = g.getImageData(0, 0, w + 2, 24).data; const x0 = align === 'center' ? x - (w >> 1) : align === 'right' ? x - w : x;
      const put = (col, dx, dy) => { for (let j = 0; j < 24; j++) for (let i = 0; i < w + 2; i++) if (d[(j * (w + 2) + i) * 4 + 3] > 110) R(col, x0 + i + dx, y - 2 + j + dy, 1, 1); };
      if (shadow) put(shadow, 1, 1); put(col, 0, 0); return w;
    };
    // a sprite with a one pixel dark outline, fitted into (w,h) by whole or half steps
    const spr = (key, cx, cy, maxw, maxh, outline = '#2c1a0c') => {
      const im = img[key]; const [c, g] = mk(im.width, im.height); g.drawImage(im, 0, 0); const d = g.getImageData(0, 0, im.width, im.height).data;
      let x0 = 1e9, y0 = 1e9, x1 = 0, y1 = 0; for (let y = 0; y < im.height; y++) for (let x = 0; x < im.width; x++) if (d[(y * im.width + x) * 4 + 3] > 80) { x0 = Math.min(x0, x); y0 = Math.min(y0, y); x1 = Math.max(x1, x); y1 = Math.max(y1, y); }
      const sw = x1 - x0 + 1, sh = y1 - y0 + 1; let k = Math.min(maxw / sw, maxh / sh); k = k >= 2 ? Math.floor(k) : k > 1 ? 1 : k;
      const w = Math.max(1, Math.round(sw * k)), h = Math.max(1, Math.round(sh * k)); const [t, tg] = mk(w + 2, h + 2); tg.drawImage(im, x0, y0, sw, sh, 1, 1, w, h);
      const e = tg.getImageData(0, 0, w + 2, h + 2), a = e.data, solid = (x, y) => x >= 0 && y >= 0 && x < w + 2 && y < h + 2 && a[(y * (w + 2) + x) * 4 + 3] > 80;
      const ox = Math.round(cx - w / 2) - 1, oy = Math.round(cy - h / 2) - 1;
      for (let y = 0; y < h + 2; y++) for (let x = 0; x < w + 2; x++) { const i = (y * (w + 2) + x) * 4; if (solid(x, y)) R(`rgb(${a[i]},${a[i + 1]},${a[i + 2]})`, ox + x, oy + y, 1, 1); else if (outline && (solid(x - 1, y) || solid(x + 1, y) || solid(x, y - 1) || solid(x, y + 1))) R(outline, ox + x, oy + y, 1, 1); }
    };
    // suits and pips (the game's own 7x7 / 8x8 icon shapes)
    const SUIT = {
      fish: { c: '#1b6fb6', r: ['.......', 'b..bbb.', 'bbbbbbb', '.bbbbWb', 'bbbbbbb', 'b..bbb.', '.......'] },
      palm: { c: '#2e7a32', r: ['.bb.bb.', 'bbbbbbb', 'b.bbb.b', '...b...', '...b...', '..bb...', '.bbbb..'] },
      lamp: { c: '#b9700c', r: ['b..b..b', '.b.b.b.', '..bbb..', '.bbWbb.', '.bWWWb.', '..bbb..', '.bbbbb.'] },
      anchor: { c: '#b0301c', r: ['..bbb..', '..bbb..', '...b...', '.bbbbb.', 'b..b..b', 'bb.b.bb', '.bbbbb.'] },
    };
    const icon = (s, x, y, k = 1, flip = false, col) => SUIT[s].r.forEach((row, j) => [...row].forEach((ch, i) => { if (ch !== '.') R(ch === 'W' ? '#fff4d8' : col || SUIT[s].c, x + i * k, y + (flip ? 6 - j : j) * k, k, k); }));
    const DIG = { A: ['.#.', '#.#', '###', '#.#', '#.#'], J: ['..#', '..#', '..#', '#.#', '.#.'], Q: ['.#.', '#.#', '#.#', '##.', '.##'], K: ['#.#', '#.#', '##.', '#.#', '#.#'], 0: ['###', '#.#', '#.#', '#.#', '###'], 1: ['.#.', '##.', '.#.', '.#.', '###'], 2: ['##.', '..#', '.#.', '#..', '###'], 3: ['##.', '..#', '.#.', '..#', '##.'], 4: ['#.#', '#.#', '###', '..#', '..#'], 5: ['###', '#..', '##.', '..#', '##.'], 6: ['.##', '#..', '###', '#.#', '###'], 7: ['###', '..#', '.#.', '.#.', '.#.'], 8: ['###', '#.#', '###', '#.#', '###'], 9: ['###', '#.#', '###', '..#', '##.'] };
    const rank = (s, x, y, col, k = 2) => [...String(s)].forEach((ch, n) => DIG[ch].forEach((row, j) => [...row].forEach((c, i) => { if (c === '#') R(col, x + n * 4 * k + i * k, y + j * k, k, k); })));
    // a card: cream stock, chipped corners, a shadow
    const stock = (x, y, w, h, face = '#f4ead0', edge = '#2c1a0c') => {
      R('rgba(0,0,0,.4)', x + 3, y + 3, w, h); R(edge, x, y + 1, w, h - 2); R(edge, x + 1, y, w - 2, h); R(face, x + 1, y + 2, w - 2, h - 4); R(face, x + 2, y + 1, w - 4, h - 2);
      for (let i = 0; i < w * h / 26; i++) { const px = x + 2 + ((i * 37) % (w - 4)), py = y + 2 + ((i * 91 + (i >> 3)) % (h - 4)); R('#e4d4a8', px, py, 1, 1); }
    };
    const back = (x, y, w = 40, h = 58) => {
      stock(x, y, w, h); R('#2a4a8a', x + 3, y + 3, w - 6, h - 6);
      for (let j = 3; j < h - 3; j++) for (let i = 3; i < w - 3; i++) if (((i + j) % 8 < 2) || ((i - j + 800) % 8 < 2)) R('#3a62a8', x + i, y + j, 1, 1);
      const cx = x + (w >> 1), cy = y + (h >> 1); R('#c9a85c', cx - 9, cy - 11, 18, 22); R('#2c1a0c', cx - 8, cy - 10, 16, 20); icon('anchor', cx - 7, cy - 7, 2, false, '#ffd23a');
    };
    const PIPS = { 1: [[1, 2]], 2: [[1, 0], [1, 4]], 3: [[1, 0], [1, 2], [1, 4]], 4: [[0, 0], [2, 0], [0, 4], [2, 4]], 5: [[0, 0], [2, 0], [1, 2], [0, 4], [2, 4]], 6: [[0, 0], [2, 0], [0, 2], [2, 2], [0, 4], [2, 4]], 7: [[0, 0], [2, 0], [1, 1], [0, 2], [2, 2], [0, 4], [2, 4]], 8: [[0, 0], [2, 0], [1, 1], [0, 2], [2, 2], [1, 3], [0, 4], [2, 4]], 9: [[0, 0], [2, 0], [0, 1.33], [2, 1.33], [1, 2], [0, 2.67], [2, 2.67], [0, 4], [2, 4]], 10: [[0, 0], [2, 0], [1, .7], [0, 1.33], [2, 1.33], [0, 2.67], [2, 2.67], [1, 3.3], [0, 4], [2, 4]] };
    // style A: trade stamps (flat icons)
    const cardA = (x, y, r, s) => {
      stock(x, y, 40, 58); const c = SUIT[s].c; rank(r, x + 4, y + 4, c);
      icon(s, x + 29, y + 5, 1);
      if (r === 1) { R('#e4d4a8', x + 7, y + 20, 26, 28); icon(s, x + 9, y + 22, 3); }
      else for (const [i, j] of PIPS[r]) icon(s, x + 6 + i * 10.5, y + 17 + j * 7.8, 1, j > 2);
    };
    const table = (cloth, cloth2) => {
      dith('#5a3418', '#6a4020', 0, 0, 480, 270, 0.4);
      for (let y = 0; y < 270; y += 22) { R('#3a2210', 0, y, 480, 1); for (let x = (y * 7) % 90; x < 480; x += 110) R('#3a2210', x, y, 1, 22); }
      R('#2c1a0c', 26, 34, 428, 140); dith(cloth, cloth2, 29, 37, 422, 134, 0.3);
      for (let x = 34; x < 448; x += 6) { R('#c9a85c', x, 40, 3, 1); R('#c9a85c', x, 167, 3, 1); }
    };
    const button = (x, y, label, on) => { const w = 16 + label.length * 9; R('#1a0e06', x, y, w, 20); R(on ? '#ffd23a' : '#6a4424', x + 2, y + 2, w - 4, 16); text(label, x + w / 2, y + 3, on ? '#2c1a0c' : '#f4ead0', 'center', null); };
    const seat = (name, g) => { R('#1a0e06', 34, 4, 26, 28); R('#8a5a2c', 36, 6, 22, 24); spr('woman_big', 47, 24, 20, 30); text(name, 66, 10); R('#2c1a0c', 392, 6, 54, 20); R('#ffd23a', 398, 11, 9, 9); R('#c8a020', 400, 13, 5, 5); text(String(g), 438, 8, '#ffd23a', 'right'); };
    const label = (t, sub, sub2) => { R('#2c1a0c', 0, 270, 480, 150); R('#c9a85c', 0, 270, 480, 2); text(t, 10, 278, '#ffd23a'); text(sub, 10, 294, '#f4ead0'); text(sub2, 10, 309, '#f4ead0'); };
    
    const AC = { fish: 'angler', palm: 'crab', lamp: 'kraken', anchor: 'shark' };
    const SKY = { J: ['#0c2c34', '#1f5a62'], Q: ['#3a2410', '#8a5a2c'], K: ['#101c3a', '#2a4478'], A: ['#12424e', '#2a7a80'] };
    const put = (c, x, y, k) => G.drawImage(c, x, y, c.width * k, c.height * k);
    const card = (x, y, r, s, k = 1) => {
      const w = 52 * k, h = 76 * k; stock(x, y, w, h); const col = SUIT[s].c;
      rank(r, x + 4 * k, y + 3 * k, col, 2 * k); icon(s, x + w - 11 * k, y + 4 * k, k);
      if (typeof r === 'number') { for (const [i, j] of PIPS[r]) icon(s, x + (9 + i * 13.5) * k, y + (19 + j * 11.5) * k, k, j > 2, null); return; }
      const fx = x + 3 * k, fy = y + 15 * k, fw = 46 * k, fh = 58 * k; R('#c9a85c', fx, fy, fw, fh);
      const [a, b2] = SKY[r]; for (let j = 0; j < 27; j++) for (let i = 0; i < 21; i++) R(BAYER[(j & 3) * 4 + (i & 3)] / 16 < j / 34 ? b2 : a, fx + (2 + i * 2) * k, fy + (2 + j * 2) * k, 2 * k, 2 * k);
      R(b2, fx + 1 * k, fy + 56 * k, 44 * k, 1 * k);
      const A = r === 'A' ? art[AC[s]] : art[r], ox = fx + Math.round((23 - A.width) / 2) * 2 * k;
      const oy = r === 'A' && s !== 'lamp' ? fy + Math.round((29 - A.height) / 2) * 2 * k : fy + (29 - A.height) * 2 * k - 1 * k;
      
      put(A, ox, oy, 2 * k);
      if (r === 'J' || (r === 'A' && s !== 'palm' && s !== 'lamp')) { const wy = fy + 50 * k; R('#1b86c6', fx + 1 * k, wy, 44 * k, 7 * k); for (let i = 0; i < 9; i++) R('#4fe0d0', fx + (3 + i * 5 - (i & 1)) * k, wy + (i % 3) * 2 * k, 3 * k, 1 * k); }
    };
    const back52 = (x, y) => back(x, y, 52, 76);
    const sheets = {};
    const sheet = (name, W, H, fn) => { const [c, g] = mk(W, H); G = g; fn(); const [bc, bg] = mk(W * 3, H * 3); bg.drawImage(c, 0, 0, W * 3, H * 3); sheets[name] = bc.toDataURL(); };
    const SUITS = ['fish', 'palm', 'lamp', 'anchor'], RANKS = ['A', 2, 3, 4, 5, 6, 'J', 'Q', 'K'];
    sheet('table', 480, 270, () => {
      table('#24558a', '#2e66a0'); seat('Trader', 10);
      for (let i = 0; i < 7; i++) back(150 + i * 14, 2, 30, 30);
      back52(174, 66); back52(172, 64); card(256, 64, 'A', 'anchor'); text('20', 198, 146, '#f4ead0', 'center');
      button(42, 94, 'Draw'); button(380, 82, 'Take'); button(380, 108, 'Knock', true);
      const hand = [[6, 'anchor'], ['J', 'anchor'], ['Q', 'anchor'], ['K', 'anchor'], ['A', 'fish'], ['A', 'lamp'], ['A', 'palm']];
      hand.forEach(([r, s], i) => { const x = 48 + i * 54 + (i > 3 ? 10 : 0); card(x, 180, r, s); R('#ffd23a', x, 260, 52, 3); });
    });
    sheet('picture_cards', 480, 350, () => {
      dith('#2c1a0c', '#382211', 0, 0, 480, 350, 0.3);
      card(78, 12, 'J', 'anchor', 2); card(188, 12, 'Q', 'lamp', 2); card(298, 12, 'K', 'fish', 2);
      card(23, 186, 'A', 'fish', 2); card(133, 186, 'A', 'lamp', 2); card(243, 186, 'A', 'anchor', 2); card(353, 186, 'A', 'palm', 2);
    });
    sheet('full_deck', 500, 340, () => {
      dith('#2c1a0c', '#382211', 0, 0, 500, 340, 0.3);
      SUITS.forEach((s, j) => RANKS.forEach((r, i) => card(8 + i * 54, 9 + j * 82, r, s)));
    });
    return sheets;
  });
  for (const [k, u] of Object.entries(out)) fs.writeFileSync(`${S}/${k}.png`, Buffer.from(u.split(',')[1], 'base64'));
  console.log(Object.keys(out).join(' '));
  await b.close();
})();
