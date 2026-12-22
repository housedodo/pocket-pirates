// Writes docs/proposals/lead/layout.json: every island within 20 cells of home on the game's own sea (seed 1337), its radius before and
// after sizes (src/islesize.js), and the water between its shore and the nearest other shore after. `node scripts/lead/layout.mjs`
import { mkdirSync, writeFileSync } from 'node:fs';
import { load, ROOT } from './load.mjs';

const SEED = 1337, N = 20;
import * as THREE from 'three';
const off = await load('?sizes=0'), on = await load('');
const roll = (W) => { const out = []; for (let cx = -N - 2; cx <= N + 2; cx++) for (let cz = -N - 2; cz <= N + 2; cz++) { const d = W.describeCell(cx, cz, SEED); if (d) out.push({ d, cx, cz }); } return out; };
const before = new Map(roll(off.W).map((e) => [e.d.id, e.d])), after = roll(on.W);
const shore = new Map(after.map(({ d }) => [d.id, Array.from({ length: 96 }, (_, i) => { const th = (i / 96) * Math.PI * 2, R = on.W.shoreR(d, th); return [d.x + Math.cos(th) * R, d.z + Math.sin(th) * R]; })]));
const gap = ({ d, cx, cz }) => {
  let g = Infinity;
  for (const o of after) {
    if (o.d === d || Math.max(Math.abs(o.cx - cx), Math.abs(o.cz - cz)) > 3) continue;
    for (const [ax, az] of shore.get(d.id)) for (const [bx, bz] of shore.get(o.d.id)) g = Math.min(g, Math.hypot(ax - bx, az - bz));
  }
  return g === Infinity ? null : +g.toFixed(1);   // null: no island within three cells
};
// the hut's island is given its own size when the world is made (world.js, `blight`), whatever it rolled: both columns show that size
const hut = new on.W.World(new THREE.Scene(), SEED, new Set()).hutDesc;
if (hut) for (const d of [before.get(hut.id), after.find((e) => e.d.id === hut.id)?.d]) if (d) d.r = hut.r;
const rows = after.filter((e) => Math.max(Math.abs(e.cx), Math.abs(e.cz)) <= N)
  .map((e) => ({ id: e.d.id, name: e.d.name, kind: e.d.type, rOld: +before.get(e.d.id).r.toFixed(2), rNew: +e.d.r.toFixed(2), gap: gap(e) }));
mkdirSync(`${ROOT}/docs/proposals/lead`, { recursive: true });
writeFileSync(`${ROOT}/docs/proposals/lead/layout.json`, '[\n' + rows.map((r) => JSON.stringify(r)).join(',\n') + '\n]\n');
console.log(`${rows.length} islands written`);
await off.close(); await on.close();
