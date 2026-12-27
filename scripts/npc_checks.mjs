// How the other boats sail (src/npcroutes.js): sizes and the open water, four routes on the real world of seed 1337, the timetable,
// small craft turning back. Node only, no browser: `node scripts/npc_checks.mjs`.
const ctx = new Proxy({}, { get: (t, k) => (k === 'getImageData' || k === 'createImageData' ? (a, b, c, d) => ({ data: new Uint8ClampedArray((c || a) * (d || b) * 4), width: c || a, height: d || b }) : k === 'measureText' ? () => ({ width: 8 }) : /^create/.test(String(k)) ? () => ({ addColorStop() {} }) : k in t ? t[k] : () => {}), set: (t, k, v) => ((t[k] = v), true) });
const el = () => ({ style: { setProperty() {} }, classList: { add() {}, remove() {}, toggle() {}, contains: () => false }, getContext: () => ctx, toDataURL: () => '', addEventListener() {}, appendChild() {}, setAttribute() {}, querySelector: () => el(), querySelectorAll: () => [], width: 1, height: 1 });
Object.assign(globalThis, { window: globalThis, location: { search: '', hash: '', href: 'http://x/' }, localStorage: { getItem: () => null, setItem() {}, removeItem() {} }, addEventListener() {}, matchMedia: () => ({ matches: false, addEventListener() {} }), innerWidth: 800, innerHeight: 600, devicePixelRatio: 1, Image: class {}, requestAnimationFrame() {} });
globalThis.document = { createElement: el, createElementNS: el, getElementById: el, querySelector: el, querySelectorAll: () => [], addEventListener() {}, body: el(), head: el(), documentElement: el() };

const { World, pierOf } = await import('../src/world.js');
const N = await import('../src/npcroutes.js'), L = await import('../src/layout.js'), { mulberry32, hash2 } = await import('../src/util.js');
let fails = 0; const check = (name, ok, extra = '') => { if (!ok) fails++; console.log(`${ok ? 'ok  ' : 'FAIL'} ${name}${extra ? ' · ' + extra : ''}`); };
const W = new World({ add() {}, remove() {} }, 1337, new Set());

// ---- the harbours, as shipping.js finds them
const H = [];
for (let cz = -12; cz <= 12; cz++) for (let cx = -12; cx <= 12; cx++) {
  const d = W.desc(cx, cz); if (!d || d.type !== 'harbour' || d.dockTh === undefined || d.fogHaven || d.region === 'drowned') continue;
  const p = pierOf(d), ox = Math.cos(d.dockTh), oz = Math.sin(d.dockTh);
  H.push({ d, id: d.id, region: d.region, berth: [p.x + ox * 18 - oz * 7, p.z + oz * 18 + ox * 7], appr: [p.x + ox * 95, p.z + oz * 95], tan: d.dockTh + Math.PI / 2 });
}
const far = (a, b) => L.oldDist({ x: a.appr[0], z: a.appr[1] }, { x: b.appr[0], z: b.appr[1] });
const counts = [0, 0, 0, 0, 0]; let dirty = 0;
for (let h = 0; h < H.length; h++) {
  const R = N.voyageRoutes(W, H, h, mulberry32(hash2(h, 1, 2)), far); counts[R.length]++;
  for (const r of R) for (const lg of r) for (let i = 1; i < lg.pts.length - 2; i++) if (!N.clear(W, ...lg.pts[i], ...lg.pts[i + 1])) dirty++;
}
console.log(`${H.length} harbours; harbours by number of voyages 0..4: ${counts.join(' ')}`);
check('most harbours offer four voyages', counts[4] >= H.length * 0.7);
check('every leg out at sea is clear of land', dirty === 0, `${dirty} are not`);

// ---- the timetable: picks among the four, never the same twice running, continuous, different with other dice
const home = H.findIndex((q, i) => N.voyageRoutes(W, H, i, mulberry32(7), far).length === 4);
const ship = (seed) => { const f = { routes: N.voyageRoutes(W, H, home, mulberry32(7), far), spd: 5.5, voys: [], anchor: 0 }, rng = mulberry32(seed); for (let i = 0; i < 80; i++) N.nextVoyage(f, rng, 690); return f; };
const a = ship(1), b = ship(2), seq = (f) => f.voys.map((v) => v.r).join('');
check('all four routes get sailed', new Set(a.voys.map((v) => v.r)).size === 4, seq(a).slice(0, 24));
check('never the same way twice running', a.voys.every((v, i) => !i || v.r !== a.voys[i - 1].r));
check('another load, another timetable', seq(a) !== seq(b));
check('voyages follow one another', a.voys.every((v, i) => !i || (Math.abs(v.t0 - a.voys[i - 1].t0 - a.voys[i - 1].dur) < 1e-9 && v.base === a.voys[i - 1].base + a.voys[i - 1].legs.length)));
check('pace and waiting vary', new Set(a.voys.map((v) => v.pace.toFixed(2))).size > 10 && new Set(a.voys.flatMap((v) => v.legs.map((e) => e.dwell.toFixed(2)))).size > 8);
const out = [0, 0];
check('the wandering ends at both ends of a leg', a.voys[0].legs.every((e) => [0, e.lg.len].every((s) => { N.alongLeg(e.lg, s, 12, 1, out); const p = e.lg.pts[s ? e.lg.pts.length - 1 : 0]; return Math.hypot(out[0] - p[0], out[1] - p[1]) < 0.01; })));

// ---- sizes and the open water
check('brig, galleon, schooner are big; boat and canoe are not', ['merchant', 'galleon', 'schooner'].every(N.isBig) && !['fisher', 'canoe'].some(N.isBig));
const at = (r, deg) => [Math.cos(deg * Math.PI / 180) * r, Math.sin(deg * Math.PI / 180) * r];
check('home is sheltered, the ring round it is open', !N.isOpen(...at(300, 0)) && N.isOpen(...at(600, 0)));
check('a canoe may not be out there, a brig may', !N.mayBe('canoe', ...at(600, 0)) && N.mayBe('merchant', ...at(600, 0)));
// a canoe heading straight out turns back before the water (the rule as traffic.js applies it)
let turned = 0, tried = 0;
for (let deg = 0; deg < 360; deg += 15) {
  let [x, z] = at(330, deg), h = Math.atan2(x, -z), inOpen = false; tried++;
  for (let i = 0; i < 1500; i++) {
    const dt = 1 / 15;
    if (N.isOpen(x + Math.sin(h) * 35, z - Math.cos(h) * 35)) { const w = N.shelterHeading(x, z, h), dd = Math.atan2(Math.sin(w - h), Math.cos(w - h)); h += Math.max(-1.6 * dt, Math.min(1.6 * dt, dd)); }
    const nx = x + Math.sin(h) * 4 * dt, nz = z - Math.cos(h) * 4 * dt;
    if (N.mayBe('canoe', nx, nz)) { x = nx; z = nz; }
    if (N.isOpen(x, z)) inOpen = true;
  }
  if (!inOpen) turned++;
}
check('canoes sailing out of home all stay in', turned === tried, `${turned}/${tried}`);

// ---- the passing sail's ways
let have = [0, 0, 0, 0, 0], bad = 0; const rng = mulberry32(5);
for (let i = 0; i < 600; i++) {
  const p = at(150 + rng() * 2000, rng() * 360), a2 = rng() * 6.28, x = p[0] + Math.cos(a2) * 260, z = p[1] + Math.sin(a2) * 260, kind = i % 2 ? 'canoe' : 'merchant';
  if (!N.mayBe(kind, x, z)) continue;
  const R = N.passingRoutes(W, kind, x, z, 2 * p[0] - x, 2 * p[1] - z); have[R.length]++;
  if (kind === 'canoe') for (const r of R) for (const [mx, mz] of r) if (N.isOpen(mx, mz)) bad++;
}
console.log(`passing sails by number of clear ways 0..4: ${have.join(' ')}`);
check('no small craft is given a mark in open water', bad === 0);
console.log(fails ? `${fails} failed` : 'all passed'); process.exit(fails ? 1 : 0);
