// Island sizes, checked without a browser (docs/proposals/LEAD_SPEC.md, agent A): `node scripts/lead/check_sizes.mjs`.
// Rolls the same seas with and without sizes (?sizes=0) and builds the islands, to count triangles. Judges no looks.
import { load } from './load.mjs';

const SEEDS = [1337, 11, 2024], N = 22;
const off = await load('?sizes=0'), on = await load(''), again = await load('');
const SZ = await on.mod('islesize.js'), THREE = await import('three');
let fails = 0;
const rec = (ok, what) => { console.log(`${ok ? 'PASS' : 'FAIL'}  ${what}`); if (!ok) fails++; };

const cells = [];
for (let cx = -N; cx <= N; cx++) for (let cz = -N; cz <= N; cz++) cells.push([cx, cz]);
const roll = (W, seed, order) => new Map(order.map(([cx, cz]) => [`${cx},${cz}`, W.describeCell(cx, cz, seed)]).filter((e) => e[1]));
const shore = (W, d, n) => Array.from({ length: n }, (_, i) => { const th = (i / n) * Math.PI * 2, R = W.shoreR(d, th); return [d.x + Math.cos(th) * R, d.z + Math.sin(th) * R]; });
const land = (W, m) => { let a = 0; for (const d of m.values()) for (let k = 0; k < 64; k++) { const R = W.shoreR(d, (k / 64) * Math.PI * 2); a += (R * R) / 2 * (Math.PI * 2 / 64); } return a; };
/** every pair of islands near each other: the water between their shores */
function gaps(W, m) {
  const out = new Map(), pts = new Map();
  const P = (d) => { if (!pts.has(d.id)) pts.set(d.id, shore(W, d, 96)); return pts.get(d.id); };
  for (const a of m.values()) {
    const [cx, cz] = a.id.split(',').map(Number);
    for (let dz = -2; dz <= 2; dz++) for (let dx = -2; dx <= 2; dx++) {
      const b = m.get(`${cx + dx},${cz + dz}`);
      if (!b || !(a.id < b.id) || Math.hypot(a.x - b.x, a.z - b.z) > 160) continue;
      let g = 1e9; for (const p of P(a)) for (const q of P(b)) g = Math.min(g, Math.hypot(p[0] - q[0], p[1] - q[1]));
      out.set(`${a.id}|${b.id}`, [g, Math.hypot(a.x - b.x, a.z - b.z) - a.r - b.r]);
    }
  }
  return out;
}
const SAME = (d) => JSON.stringify([d.id, d.name, d.type, d.form, d.x, d.z, d.lean]);
/** builds the island: its triangles, and whether it got its lighthouse and its lamp */
const build = (W, d) => {
  const isl = new W.Island(JSON.parse(JSON.stringify(d)), false); let t = 0;
  isl.group.traverse((o) => { const g = o.isMesh && o.geometry; if (g && g.attributes.position) t += (g.index ? g.index.count : g.attributes.position.count) / 3; });
  return { t: Math.round(t), lh: !!isl.desc.lhPos, lamp: !!isl.desc.lampAt };
};

for (const seed of SEEDS) {
  console.log(`--- seed ${seed}`);
  const a = roll(off.W, seed, cells), b = roll(on.W, seed, cells);
  // order: a fresh copy of the game, asked in a shuffled order
  let s = 12345; const shuffled = [...cells].map((c) => [(s = (s * 48271) % 2147483647), c]).sort((p, q) => p[0] - q[0]).map((p) => p[1]);
  const c = roll(again.W, seed, shuffled);
  rec(a.size === b.size && [...a.keys()].every((k) => b.has(k) && SAME(a.get(k)) === SAME(b.get(k))), `same ids, names, places and kinds (${a.size} islands)`);
  rec(b.size === c.size && [...b.keys()].every((k) => JSON.stringify(b.get(k)) === JSON.stringify(c.get(k))), 'the same answers whatever order the cells are asked in');
  let changed = 0, grown = 0, shrunk = 0, frozenBad = 0, other = 0; const why = {};
  for (const [k, d] of b) {
    const o = a.get(k), [cx, cz] = k.split(',').map(Number);
    if (d.r !== o.r) { changed++; if (d.r > o.r) grown++; else shrunk++; }
    const hold = SZ.frozenWhy(o, seed);
    if (hold && JSON.stringify(d) !== JSON.stringify(o)) frozenBad++;
    const { r, H, ...restA } = o, { r: r2, H: H2, ...restB } = d;
    if (JSON.stringify(restA) !== JSON.stringify(restB) || (H !== H2 && d.type !== 'jungle')) other++;
    if (!hold && SZ.sizeFactor(cx, cz, seed, o.type) > 1 && d.r === o.r) why.crowded = (why.crowded || 0) + 1;
    else if (hold && ['jungle', 'rocky', 'mangrove', 'atoll', 'sandbar'].includes(o.type)) why[hold] = (why[hold] || 0) + 1;
  }
  console.log(`      ${changed} of ${b.size} resized (${grown} grown, ${shrunk} shrunk); left alone:`, JSON.stringify(why));
  rec(frozenBad === 0, `frozen cells identical (${frozenBad} differ)`);
  rec(other === 0, `nothing but r (and a jungle's H) differs (${other} differ)`);
  const A = land(off.W, a), B = land(on.W, b);
  rec(B <= A * 1.05, `land ${Math.round(A)} -> ${Math.round(B)} (${(100 * B / A - 100).toFixed(2)}%)`);
  const ga = gaps(off.W, a), gb = gaps(on.W, b);
  const min = (m, i) => Math.min(...[...m.values()].map((v) => v[i])), worse = [...gb].filter(([k, v]) => v[0] < 37 && v[0] < (ga.get(k) || [1e9])[0] - 1e-6);
  rec(worse.length === 0, `no pair of shores brought under 37 (${worse.length}); smallest gap shore to shore ${min(ga, 0).toFixed(1)} -> ${min(gb, 0).toFixed(1)}, centres less radii ${min(ga, 1).toFixed(1)} -> ${min(gb, 1).toFixed(1)}`);
  const hist = (m) => { const h = new Array(10).fill(0); for (const d of m.values()) if (Math.hypot(...d.id.split(',').map(Number).map((v) => Math.max(0, Math.abs(v) - 20))) === 0) h[Math.min(9, Math.floor(d.r / 5))]++; return `${h.reduce((x, y) => x + y)} islands, by radius in fives: ${h.join(' ')}`; };
  console.log('      within 20 cells before:', hist(a)); console.log('      within 20 cells after: ', hist(b));

  // the hut, and the things placed in open water round the islands
  const things = async (side) => {
    const w = new side.W.World(new THREE.Scene(), seed, new Set());
    const WR = await side.mod('systems/wrecks.js'), SE = await side.mod('secrets.js'), HM = await side.mod('systems/homemarks.js'), SH = await side.mod('systems/shallows.js'), CA = await side.mod('caves.js'), G = await side.mod('core/runtime.js').catch(() => null);
    const hut = w.hutDesc, kestrel = SE.Secrets.prototype.placeKestrel.call({ world: w });
    const caves = new CA.Caves(null, w, {}); caves.force(w.desc(0, -1), 3);
    return { hut: hut && [hut.id, hut.r, hut.H, hut.lobes], wrecks: WR.fixedWrecks(w).map((o) => [o.id, o.x, o.z]), kestrel, homemarks: HM.placeMarks(w, seed, kestrel).map((m) => [Math.round(m.x), Math.round(m.z), m.home]), caves: caves.forced };
  };
  const ta = await things(off), tb = await things(on);
  for (const k of Object.keys(ta)) rec(JSON.stringify(ta[k]) === JSON.stringify(tb[k]), `same ${k}${JSON.stringify(ta[k]) === JSON.stringify(tb[k]) ? '' : `: ${JSON.stringify(ta[k])} -> ${JSON.stringify(tb[k])}`}`);
  if (ta.hut) { const h = tb.hut[0]; const w = new on.W.World(new THREE.Scene(), seed, new Set()), H = w.hutDesc; let g = 1e9; for (const d of b.values()) if (d.id !== h && Math.hypot(d.x - H.x, d.z - H.z) < 200) for (const p of shore(on.W, d, 96)) for (const q of shore(on.W, H, 96)) g = Math.min(g, Math.hypot(p[0] - q[0], p[1] - q[1])); rec(g >= 37, `water round the hut: ${g > 999 ? 'nothing within 200' : g.toFixed(1)}`); }

  // triangles
  const stat = {}; let built = 0, lost = [], smallNot = {}, smallUp = 0, smallSame = 0, smallDown = 0, bigOver = [], worst = 0, sumA = 0, sumB = 0;
  for (const [k, d] of b) {
    const o = a.get(k); if (d.r === o.r) continue;
    const p0 = build(off.W, o), p1 = build(on.W, d), t0 = p0.t, t1 = p1.t, f = SZ.sizeFactor(...k.split(',').map(Number), seed, o.type); built++; sumA += t0; sumB += t1;
    for (const part of ['lh', 'lamp']) if (p0[part] !== p1[part]) lost.push(`${k} ${d.type} r ${o.r.toFixed(1)}->${d.r.toFixed(1)} ${part} ${p0[part]}->${p1[part]}`);
    if (f === 0.5 && t1 >= t0) smallNot[d.type] = (smallNot[d.type] || 0) + 1;
    const S = (stat[f] = stat[f] || [0, 0, 0, 0]); S[0]++; S[1] += t0; S[2] += t1; S[3] = Math.max(S[3], t1 / t0);
    if (f === 0.5) { if (t1 < t0) smallDown++; else if (t1 === t0) smallSame++; else smallUp++; }
    if (f === 1.75) { worst = Math.max(worst, t1 / t0); if (t1 > t0 * 1.6) bigOver.push(`${k} ${d.type} ${t0}->${t1}`); }
  }
  for (const f of Object.keys(stat).sort()) console.log(`      factor ${f}: ${stat[f][0]} isles, mean triangles ${Math.round(stat[f][1] / stat[f][0])} -> ${Math.round(stat[f][2] / stat[f][0])}, worst ratio ${stat[f][3].toFixed(2)}`);
  rec(smallUp === 0 && smallSame === 0, `0.5 isles use fewer triangles: ${smallDown} fewer, ${smallSame} the same, ${smallUp} more ${JSON.stringify(smallNot)}`);
  rec(lost.length === 0, `lighthouses and lamps as before (${lost.length} differ) ${lost.join('; ')}`);
  rec(bigOver.length === 0, `1.75 isles at most 1.6 times their old count (worst ${worst.toFixed(2)}) ${bigOver.slice(0, 5).join('; ')}`);
  console.log(`      all ${built} resized isles: ${sumA} -> ${sumB} triangles`);
}
await off.close(); await on.close(); await again.close();
console.log(fails ? `${fails} FAILED` : 'all passed');
process.exit(fails ? 1 : 0);
