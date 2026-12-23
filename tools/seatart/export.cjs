// The seven seats' art as PNG files (for redrawing outside the game; owner, 2026-12-23). node tools/seatart/export.cjs <folder>
// cards: every different stage picture at 320x180, named person_place_step. sprites: the things and the chair, 64x64, clear background.
const { chromium } = require('playwright'); const fs = require('fs'), path = require('path');
const ROOT = path.resolve(__dirname, '../..'), OUT = path.resolve(process.argv[2] || 'seatart-out');
(async () => {
  const { createServer } = await import(path.join(ROOT, 'node_modules/vite/dist/node/index.js'));
  const s = await createServer({ root: ROOT, logLevel: 'error', server: { host: '127.0.0.1', port: 0, hmr: false } }); await s.listen();
  const b = await chromium.launch({ args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader'] }), p = await b.newPage({ viewport: { width: 480, height: 270 } });
  await p.goto(`http://127.0.0.1:${s.httpServer.address().port}/?autostart=1&fresh=1&shot=1&nomate=1`); await p.waitForFunction(() => window.__game && window.__game.world, null, { timeout: 90000 });
  const r = await p.evaluate(async () => {
    const art = await import('/src/seatart.js'), { paintStill } = await import('/src/cavescene.js'), { PEOPLE } = await import('/src/seats.js'), { Builder } = await import('/src/builder.js'), { mats } = await import('/src/psx.js');
    const THREE = await import('/node_modules/three/build/three.module.js');
    const out = [], had = new Set(), add = (name, url) => { if (had.has(url)) return; had.add(url); out.push([name, url]); };
    PEOPLE.forEach((q, i) => { for (let k = 0; k < 4; k++) add(`cards/${i + 1}_${q.id}_home_${k}`, paintStill('seats', `${q.id}|${k}`)); for (let k = 0; k < q.steps[2].after.length; k++) add(`cards/${i + 1}_${q.id}_far_door_${k}`, paintStill('seats', `${q.id}|door|${k}`)); });
    for (const m of ['000000', '101000', '111111']) add(`cards/7_table_${[...m].filter((c) => c === '1').length}_chairs_taken`, paintStill('seats', `table|${m}`));
    add('cards/7_your_chair', paintStill('seats', 'yours'));
    const R = new THREE.WebGLRenderer({ alpha: true, antialias: false, preserveDrawingBuffer: true }); R.setSize(64, 64, false); R.setClearColor(0, 0);
    const sprite = (name, size, h, build) => {
      const g = new Builder(); g.ambient = 0.7; g.grime = 0; build(g); const geo = g.geometry(), m = new THREE.MeshBasicMaterial({ map: mats.props.map, vertexColors: true, alphaTest: 0.5, side: THREE.DoubleSide }), sc = new THREE.Scene(); sc.add(new THREE.Mesh(geo, m));
      const c = new THREE.OrthographicCamera(-size, size, size, -size, 0.1, 20); c.position.set(1.6, 2.6 + h, 3); c.lookAt(0, h, 0); R.render(sc, c); add(`sprites/${name}`, R.domElement.toDataURL()); };
    PEOPLE.forEach((q, i) => sprite(`${i + 1}_${q.id}_${q.thing.name.toLowerCase().replace(/[^a-z]+/g, '_')}`, { ivo: 0.2, esme: 0.19, dorin: 0.32 }[q.id] || 0.26, 0.06, (g) => art.keepsake(g, q.id, 0, 0, 0, 0)));
    sprite('7_the_drawing_of_the_table', 0.3, 0, (g) => art.lastDrawing(g, 0, 0, 0));
    sprite('7_the_empty_chair', 1.0, 0.6, (g) => { g.push(-art.PLACES[0].x, 0, -art.PLACES[0].z); art.sideChair(g, 0, () => 0, 'out'); g.pop(); });
    return out;
  });
  for (const d of ['cards', 'sprites']) fs.mkdirSync(path.join(OUT, d), { recursive: true });
  for (const [n, u] of r) fs.writeFileSync(path.join(OUT, `${n}.png`), Buffer.from(u.split(',')[1], 'base64'));
  console.log(`${r.length} pictures in ${OUT}`); await b.close(); await s.close(); process.exit(0);
})();
