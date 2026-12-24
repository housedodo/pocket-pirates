// The numbers a voyage is made of, read from the live game modules: the map of seed 1337, prices, wages, costs, danger, and what the
// harbour boards really offer (the game's own makeJob and commissionsFor are asked, not copied). Run on its own it prints them as JSON.
import path from 'node:path';
import fs from 'node:fs';
import { fileURLToPath } from 'node:url';
import { openGame, REPO } from './game-in-node.mjs';

const plain = (o, keys) => Object.fromEntries(keys.map((k) => [k, o[k]]));
export async function voyageFacts(root = REPO) {
  const real = console.warn, err = console.error; console.warn = () => {}; console.error = () => {};
  const g = await openGame(root), L = (m) => g.load(m);
  const [W, T, U, J, P, Fi, Fr, O, D, V, C, H, B, R, Gear, Oil, Day, Pal, Ship, Lore, LM, Wr, UI, Se, Cl, St] = await Promise.all(['world.js', 'systems/trade.js', 'upgrades.js', 'jobs.js', 'passengers.js', 'fishing.js', 'fruit.js', 'objectives.js', 'systems/danger.js', 'systems/voyage.js', 'systems/charter.js', 'systems/foghaven.js', 'brokenplaces.js', 'regions.js', 'systems/gearplay.js', 'oil.js', 'daynight.js', 'palette.js', 'ship.js', 'lore.js', 'landmarks.js', 'systems/wrecks.js', 'ui/harbour.js', 'seats.js', 'clues.js', 'core/state.js'].map(L));
  const src = (f) => fs.readFileSync(path.join(root, 'src', f), 'utf8'), pull = (f, re, or) => { const m = re.exec(src(f)); if (!m) missed.push(`src/${f}: ${re.source}`); return m ? +m[1] : or; }, missed = [];
  const THREE = await L('/node_modules/three/build/three.module.js').catch(() => null) || await import('three');
  const world = new W.World(new THREE.Group(), 1337, new Set()), isles = [], N = 24, r0 = (x) => Math.round(x);
  for (let z = -N; z <= N; z++) for (let x = -N; x <= N; x++) { const d = world.desc(x, z); if (d && Math.hypot(d.x, d.z) < 2700) isles.push(d); }
  const harbours = isles.filter((d) => d.type === 'harbour');
  // what each board offers depends on how far the fog lets you sail: one set for each wall
  const reaches = [430, 820, 1250, 1650, 1950, 1e9], boards = reaches.map((reach) => { J.setReach(reach); return Object.fromEntries(harbours.filter((d) => Math.hypot(d.x, d.z) < reach).map((d) => [d.id, {
    jobs: Array.from({ length: 10 }, (_, k) => J.makeJob(world, d, k)).filter(Boolean).map((j) => ({ to: j.toId, pay: j.reward, ...(j.timed ? { timed: 1 } : {}) })),
    fares: Array.from({ length: 8 }, (_, k) => P.makePassenger(world, d, k)).map((p) => p && { to: p.toId, pay: p.reward }),
    errands: Array.from({ length: 6 }, (_, k) => J.commissionsFor(world, d, k)).flat().map((q) => ({ type: q.type, n: q.n || (q.crates && q.crates.length) || 1, pay: q.reward, ...(q.center ? { dist: r0(Math.hypot(q.center.x - d.x, q.center.z - d.z)) } : {}) })),
  }])); }); J.setReach(Infinity);
  // the hut stands where the world says it does
  let hut = null; try { const h = world.hutDesc || isles.find((d) => d.hut); if (h) hut = { x: r0(h.x), z: r0(h.z) }; } catch (e) { hut = null; }
  const rnd = (() => { let n = 5; return () => { n = (n * 16807) % 2147483647; return n / 2147483647; }; })();
  const loot = [0, 0.25, 0.5, 0.75, 1].map((dread) => { let s = 0; for (let i = 0; i < 400; i++) s += Lore.lootFor(rnd, dread).value; return r0(s / 400); });
  const barrel = [0, 0.25, 0.5, 0.75, 1].map((dread) => { let s = 0, n = 0; for (let i = 0; i < 400; i++) { const b = Lore.barrelLoot(rnd, dread); s += (b && b.value) || 0; n++; } return r0(s / n); });
  const fish = [0, 0.25, 0.5, 0.75, 1].map((dread) => { let w = 0, v = 0, df = 0; for (const f of Fi.FISH) if (!f.at && !f.only && !f.eclipse && !f.night && dread >= f.min && dread <= f.max) { w += f.w; v += f.w * f.price * (f.kg[0] + f.kg[1]) / 2; df += f.w * f.diff; } return { value: w ? +(v / w).toFixed(1) : 0, hard: w ? +(df / w).toFixed(2) : 0.5 }; });
  // the trade prices of 26 weeks on seed 1337, as the market would show them (weekly drift included)
  const S = St.state, waters = ['home', 'crown', 'free', 'lantern', 'reef'], goods = Object.keys(T.GOODS), prices = {}; S.seed = 1337; S.story.market = {};
  const keptDay = S.dayN; for (const w of waters) for (const k of goods) prices[`${w}:${k}`] = Array.from({ length: 26 }, (_, i) => { S.dayN = i * 7; return T.price(w, k); }); S.dayN = keptDay;
  const facts = {
    missed,   // numbers that had to be read out of the text and were not found there any more: an old value stands in, and the page says so
    day: { length: Day.DAY_LENGTH, light: Day.DAY_SECONDS, start: S.time }, start: { gold: S.gold, ammo: S.ammo, oil: S.oil },
    ship: { speed: Ship.MAX_SPEED, row: Ship.ROW_SPEED || 3.4 }, strata: Pal.STRATA.map((s) => plain(s, ['id', 'r0', 'r1', 'd0', 'd1'])), gates: O.GATES,
    isles: isles.map((d) => ({ id: d.id, type: d.type, x: r0(d.x), z: r0(d.z), r: r0(d.r), region: d.region, dread: +d.dread.toFixed(3), name: d.name || '', ...(d.type === 'harbour' ? { broken: B.brokenAt(d, 1337), haven: d.fogHaven ? 1 : undefined } : {}), ...(d.puzzle ? { riddle: 1 } : {}) })),
    lm: Object.fromEntries(Object.entries(LM.LM).map(([k, l]) => [k, { name: l.name, x: r0(l.x), z: r0(l.z) }])), hut,
    wrecks: Wr.fixedWrecks(world).map((w) => ({ id: w.id, name: w.name, x: r0(w.x), z: r0(w.z), gold: w.gold })),
    people: Se.PEOPLE.map((p) => ({ id: p.id, at: p.at, to: p.to, steps: p.steps.map((s) => ({ type: s.type, n: s.n || 1, pay: s.reward || 0 })) })),
    goods: Object.fromEntries(goods.map((k) => [k, { name: T.GOODS[k].name, one: T.GOODS[k].one, from: T.GOODS[k].from || null, base: T.GOODS[k].base, found: !!T.GOODS[k].found, luxury: !!T.GOODS[k].luxury }])), wants: T.WANTS, prices,
    trade: plain(T, ['MADE_MUL', 'WANT_MUL', 'SELL_CUT', 'HOLD', 'HOLD_HULL', 'DECK', 'SELL_PUSH', 'BUY_PUSH', 'PUSH_MIN', 'PUSH_MAX', 'RECOVER']),
    upgrades: U.UPGRADES.map((u) => ({ id: u.id, name: u.name, cost: u.cost })), upMul: UI.UP_MUL, gear: Gear.GEAR.map((x) => ({ id: x.id, name: x.name, cost: x.cost })), soldIn: Gear.SOLD_IN, cheapIn: Gear.CHEAP_IN,
    goals: O.MAIN_GOALS.map((x) => ({ id: x.id, ch: x.ch, title: x.title, pay: x.reward, region: x.region || null })), sides: O.SIDE_GOALS.map((x) => ({ id: x.id, title: x.title, pay: x.reward })),
    needs: B.NEEDS, works: Object.fromEntries(Object.entries(H.WORKS).map(([k, w]) => [k, plain(w, ['name', 'cost', 'good', 'n'])])), charters: Object.fromEntries(Object.entries(C.CHARTERS).map(([k, c]) => [k, plain(c, ['name', 'cost'])])), knownAt: C.KNOWN_AT,
    danger: { ...plain(D, ['REGION_THREAT', 'DAY_GROWTH', 'DAY_FULL', 'HIT', 'FIRE_P', 'FIRE_DPS', 'BOARD_GOLD', 'SUBMIT_AT']), raiders: Object.fromEntries(['home', 'crown', 'free', 'lantern', 'reef', 'drowned'].map((r) => [r, R.raiderChance(r, false)])), bounty: R.BOUNTY,
      spawnEvery: pull('traffic.js', /this\.timer = (\d+);\s*\n\s*if \(this\.ships/, 10), spawnP: pull('traffic.js', /length < want && Math\.random\(\) < ([\d.]+)/, 0.6), prize: [pull('systems/storybeats.js', /Math\.round\(\((\d+) \+ Math\.random\(\) \* \d+\)/, 45), pull('systems/storybeats.js', /Math\.round\(\(\d+ \+ Math\.random\(\) \* (\d+)\)/, 70)], sinkGold: pull('systems/storybeats.js', /state\.gold \* ([\d.]+)/, 0.33) },
    stores: { ...plain(V, ['STORE_MAX', 'STORE_START', 'STORE_BURN', 'STORE_HAND', 'STORE_PRICE', 'FISH_FOOD']), mood: V.MOOD, moodStart: V.MOOD_START, sail: V.SAIL_WORK, bands: V.BANDS },
    oil: { price: Oil.OIL_PRICE, cap: Oil.oilCap({}), rate: Oil.oilRate({ night: 1, dread: 0 }) }, boards, reaches, crownPay: [1.45, 0.55],
    loot, barrel, fish, fruit: Fr.FRUITS, clueRegions: Object.fromEntries(Cl.CLUES.map((c) => [c.id, c.region])),
  };
  console.warn = real; console.error = err; await g.close(); return facts;
}
if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) { const out = await voyageFacts(process.argv[2] ? path.resolve(process.argv[2]) : REPO); process.stdout.write(JSON.stringify(out), () => process.exit(0)); }
