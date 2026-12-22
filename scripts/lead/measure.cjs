// The lead-spec measurements (docs/proposals/LEAD_SPEC.md, E1 and E2). With the dev server up:
//   node scripts/lead/measure.cjs <url> <outDir> <part> [<part> ...]
// parts: stills:tama|monay|ribcage|s3   16 stills and their triangle and draw-call counts
//        counts:tama|...                the same counts again, no pictures (the repeat check)
//        cpu:tama|s3                    mean CPU ms of Ocean, Wake and Traffic updates over 300 frames under sail
//        isles                          triangles and meshes of every island within 20 cells of home, seed 1337
// Each part writes <outDir>/<part with : as _>.json. One browser at a time. scripts/lead/run.sh runs everything.
const fs = require('fs'), path = require('path');
const { launch, openGame, findSpot, goTo } = require('./common.cjs');

const CONDS = [['noon', 0.5, null], ['dusk', 0.74, null], ['night', 0.0, null], ['dread08', 0.5, 0.8]];

async function stills(b, url, key, out, shoot) {
  const page = await openGame(b, url, { width: 960, height: 540 });
  const spot = await findSpot(page, key);
  if (!spot) throw new Error(`no spot for ${key}`);
  await goTo(page, spot);
  await page.evaluate(() => window.__step(150));
  const shots = {};
  for (const [name, time, dread] of CONDS) {
    await page.evaluate(async ([time, dread]) => { const { rt } = await import('/src/core/runtime.js'), g = window.__game; g.state.time = time; rt.forced = dread; g.ship.trim = 0; g.ship.speed = 0; window.__step(45); }, [time, dread]);
    shots[name] = await page.evaluate(async () => {
      const { renderer } = await import('/src/core/engine.js'), { rt } = await import('/src/core/runtime.js'), g = window.__game;
      return { drawCalls: renderer.info.render.calls, triangles: renderer.info.render.triangles, dread: +rt.dread.toFixed(3), time: +g.state.time.toFixed(3),
        islandsLoaded: g.world.islands.size, modal: rt.modal || null, ship: [Math.round(g.ship.pos.x), Math.round(g.ship.pos.z)] };
    });
    if (shoot) await page.screenshot({ path: path.join(out, `${key}_${name}.png`), timeout: 120000 });
  }
  return { spot: { x: +spot.x.toFixed(1), z: +spot.z.toFixed(1), heading: +spot.h.toFixed(3), name: spot.name, id: spot.id }, shots, errors: page.errors };
}

async function cpu(b, url, key) {
  const page = await openGame(b, url, { width: 320, height: 200 });
  const spot = await findSpot(page, key);
  await goTo(page, spot);
  // under sail, heading away from the land, and long enough for other ships to have appeared
  await page.evaluate(([x, z]) => { const g = window.__game, away = Math.hypot(x, z) > 600 ? Math.atan2(x, -z) : Math.PI; g.teleport(x, z, away); g.ship.trim = 0.75; }, [spot.x, spot.z]);
  await page.evaluate(() => window.__step(600));
  const res = await page.evaluate(async () => {
    const [{ Ocean }, { Wake }, { Traffic }] = await Promise.all([import('/src/ocean.js'), import('/src/wake.js'), import('/src/traffic.js')]);
    const acc = {};
    let ships = null;
    for (const [n, C] of [['ocean', Ocean], ['wake', Wake], ['traffic', Traffic]]) {
      const f = C.prototype.update; acc[n] = { ms: 0, calls: 0 };
      C.prototype.update = function (...a) { if (this.ships) ships = this.ships.length; const t = window.__realNow(); try { return f.apply(this, a); } finally { acc[n].ms += window.__realNow() - t; acc[n].calls++; } };
    }
    const g = window.__game, FRAMES = 300;
    g.ship.trim = 0.75;
    window.__step(FRAMES);
    const out = { frames: FRAMES };
    for (const [n, a] of Object.entries(acc)) out[n] = { meanMsPerFrame: +(a.ms / FRAMES).toFixed(4), calls: a.calls };
    out.shipSpeed = +g.ship.speed.toFixed(2);
    out.otherShips = ships;
    return out;
  });
  return { ...res, errors: page.errors };
}

async function isles(b, url) {
  const page = await openGame(b, url, { width: 320, height: 200 });
  return page.evaluate(async () => {
    const W = await import('/src/world.js'), seed = 1337, ROLLED = ['jungle', 'rocky', 'mangrove', 'atoll', 'sandbar'];
    const list = [];
    for (let cx = -20; cx <= 20; cx++) for (let cz = -20; cz <= 20; cz++) {
      const d = W.describeCell(cx, cz, seed); if (!d) continue;
      const isl = new W.Island(d, false); let t = 0, m = 0;
      isl.group.traverse((o) => { const g = o.isMesh && o.geometry; if (g && g.attributes.position) { t += (g.index ? g.index.count : g.attributes.position.count) / 3 * (o.isInstancedMesh ? o.count : 1); m++; } });
      list.push({ id: d.id, type: d.type, r: +d.r.toFixed(1), rolled: ROLLED.includes(d.type) && !d.lm && !d.nm && !d.blight, tri: Math.round(t), meshes: m });
      if (isl.dispose) isl.dispose();
    }
    const sum = (l) => ({ n: l.length, meanTri: l.length ? Math.round(l.reduce((a, x) => a + x.tri, 0) / l.length) : 0, maxTri: l.reduce((a, x) => Math.max(a, x.tri), 0), totalTri: l.reduce((a, x) => a + x.tri, 0), maxMeshes: l.reduce((a, x) => Math.max(a, x.meshes), 0) });
    const byType = {};
    for (const t of ROLLED) byType[t] = sum(list.filter((x) => x.rolled && x.type === t));
    return { seed, cellsFromHome: 20, all: sum(list), rolled: sum(list.filter((x) => x.rolled)), rolledByType: byType, islands: list };
  });
}

(async () => {
  const [url, out, ...parts] = process.argv.slice(2);
  if (!url || !out || !parts.length) { console.error('usage: node measure.cjs <url> <outDir> <part> ...'); process.exit(1); }
  fs.mkdirSync(out, { recursive: true });
  for (const part of parts) {
    const [kind, key] = part.split(':'), b = await launch(), t0 = Date.now();
    try {
      const res = kind === 'stills' ? await stills(b, url, key, out, true) : kind === 'counts' ? await stills(b, url, key, out, false) : kind === 'cpu' ? await cpu(b, url, key) : await isles(b, url);
      fs.writeFileSync(path.join(out, `${kind}${key ? '_' + key : ''}.json`), JSON.stringify(res, null, 1));
      console.log(part, `${Math.round((Date.now() - t0) / 1000)}s`, JSON.stringify(kind === 'isles' ? { all: res.all, rolled: res.rolled } : res));
    } finally { await b.close(); }
  }
})().catch((e) => { console.error(e); process.exit(1); });
