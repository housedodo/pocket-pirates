// Layout C (src/layout.js): every harbour keeps its sea, no island lies on another, every island can be found by where it lies.
// Needs the dev server: `npx vite --port 5175`, then `node scripts/layout_checks.cjs [port]`.
const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch(), p = await b.newPage();
  await p.goto(`http://127.0.0.1:${process.argv[2] || 5175}/scripts/__none`).catch(() => {});
  const out = await p.evaluate(async () => {
    const w = await import('/src/world.js'), L = await import('/src/layout.js'), sec = await import('/src/sectors.js');
    const W = new w.World({ add() {}, remove() {} }, 1337, new Set()), all = [];
    for (let cx = -30; cx <= 30; cx++) for (let cz = -30; cz <= 30; cz++) { const d = W.desc(cx, cz); if (d) all.push(d); }
    const bad = { harbourSea: [], overlap: [], lost: [], channelHarbour: [] };
    let shared = 0;
    for (const d of all) {
      const o = L.unwarp(d.x, d.z), r = Math.hypot(o.x, o.z), was = r < 389 ? 'home' : sec.oldFaction(o.x, o.z, 1337);
      if (d.type === 'harbour' && r < 1850 && !d.fogHaven && d.region !== was) bad.harbourSea.push(`${d.name} ${d.id}: ${was} -> ${d.region}`);
      if (d.type === 'harbour' && r >= 400 && r < 1850 && L.waterAtPos(d.x, d.z) !== d.region) bad.channelHarbour.push(`${d.name} ${d.id} ${L.waterAtPos(d.x, d.z)}`);
      const list = W.nearAll(Math.round(d.x / w.CELL), Math.round(d.z / w.CELL));
      if (!list.includes(d)) bad.lost.push(d.id); if (list.length > 1) shared++;
    }
    for (let i = 0; i < all.length; i++) for (let j = i + 1; j < all.length; j++) {
      const a = all[i], c = all[j], dist = Math.hypot(a.x - c.x, a.z - c.z);
      if (dist < (a.r + c.r) * 0.95) bad.overlap.push(`${a.name} ${a.id} / ${c.name} ${c.id}: ${Math.round(dist)} < ${Math.round(a.r + c.r)}`);
    }
    const inner = all.filter((d) => Math.hypot(d.x, d.z) < L.farR(1850)), h = inner.filter((d) => d.type === 'harbour');
    // the hand-placed: each landmark and named island stands where its spot says, in the water its old sector had
    const LM = await import('/src/landmarks.js'), NI = await import('/src/namedisles.js');
    bad.moved = []; bad.places = [];
    for (const m of [...LM.LANDMARKS.map((l) => ({ ...l, id: l.key })), ...Object.entries(NI.NAMED).map(([k, v]) => ({ ...v, lm: k, id: v.key }))]) {
      if (!m.id) continue;
      const d = W.desc(...m.id.split(',').map(Number));
      if (!d) { bad.moved.push(`${m.lm}: no island at ${m.id}`); continue; }
      const off = Math.hypot(d.x - m.x, d.z - m.z); if (off > 2) bad.moved.push(`${m.lm}: ${Math.round(off)} off its spot`);
      const o = L.unwarp(d.x, d.z);
      bad.places.push(`${m.lm} ${d.region} (old sector ${sec.oldFaction(o.x, o.z, 1337)}, water ${L.waterAtPos(d.x, d.z)}, r ${Math.round(Math.hypot(o.x, o.z))})`);
    }
    const lairs = await import('/src/lairs.js');
    bad.lairs = Object.entries(lairs.LAIRS).map(([k, q]) => `${k} water ${L.waterAtPos(q.x, q.z)} nearest isle ${Math.round(Math.min(...all.map((d) => Math.hypot(d.x - q.x, d.z - q.z))))}`);
    return { islands: all.length, inner: inner.length, sharedCells: shared, ...bad, harbours: h.map((d) => `${d.name} ${d.id} ${d.region} ${Math.round(Math.hypot(d.x, d.z))}`) };
  });
  console.log(JSON.stringify(out, null, 1)); await b.close();
})();
