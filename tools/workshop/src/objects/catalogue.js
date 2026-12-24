// Everything the game can draw, by name, each built by the game's own code. An entry is { id, cat, name, src, make() }, and make() gives
//   { group, desc?, floats?, sails?, mood(dark)?, tick(t, look)?, solids()?, keel? }
// Islands, harbours and hand-made places come from the world of seed 1337, so a new place in the code is listed here by itself.
export const SEED = 1337;
export const DEFAULT_LIFE = { mended: true, lit: false, crowd: true };

let NAMED_SOLIDS = null;   // stones and huts in the water round the named places (systems/namedplaces.js)
export async function buildCatalogue(K) {
  const { THREE, Builder, psx, world: W, engine, runtime, st } = K;
  const [cust, traffic, sectors, isles, ghosts, raiders, houses, flora, props, gear, chest, fauna, wild, rowb, seaf, named, lms, mega, deep, haven, util, decor] = await Promise.all([
    import('@game/customize.js'), import('@game/traffic.js'), import('@game/sectors.js'), import('@game/islandships.js'), import('@game/ghostships.js'),
    import('@game/systems/raiders.js'), import('@game/housefamilies.js'), import('@game/flora.js'), import('@game/worldprops.js'), import('@game/gear.js'),
    import('@game/chestmodel.js'), import('@game/fauna.js'), import('@game/wildlife.js'), import('@game/rowboat.js'), import('@game/seafeatures.js'),
    import('@game/namedisles.js'), import('@game/landmarks.js'), import('@game/systems/megaliths.js'), import('@game/systems/deepforms.js'),
    import('@game/systems/foghaven.js'), import('@game/util.js'), import('@game/regiondecor.js')]);
  const mats = psx.mats, rng = (n = 7) => util.mulberry32(n), G = runtime.G;
  const out = [], add = (cat, id, name, src, make, extra = {}) => out.push({ id: `${cat}/${id}`, cat, name, src, make, ...extra });
  const mesh = (b, m = mats.props) => { const o = b.empty ? null : new THREE.Mesh(b.geometry(), m); if (o) o.frustumCulled = false; return o; };
  // a throwaway world: the game's World with this seed, never streamed by the ship
  const holder = new THREE.Group(), world = new W.World(holder, SEED, new Set());
  G.world = G.world || world; try { NAMED_SOLIDS = (await import('@game/systems/namedplaces.js')).namedSolids; } catch (e) { NAMED_SOLIDS = null; }
  world.hutShown = true;
  /** three builders as an island has them: A always, B bright only, D dark only */
  const trio = (fn) => () => {
    const A = new Builder(), B = new Builder(), D = new Builder(), extra = {}; B.doubleSided = true; D.darkSame = true;
    fn(A, B, D, extra); const g = new THREE.Group(), a = mesh(A), b = mesh(B), d = mesh(D);
    for (const m of [a, b, d]) if (m) g.add(m); if (d) d.visible = false;
    const lampOn = extra.lamp && (() => { const L = extra.lamp, q = new Builder(); q.cyl(L.x, L.y, L.z, 1, 1, 1.3, 6, '#ffffff', 6, false); return mesh(q); })(); if (lampOn) g.add(lampOn);
    return { group: g, mood: (dark) => { if (b && d) b.visible = !dark; if (d) d.visible = dark; } };
  };
  const one = (fn, m) => () => { const b = new Builder(); fn(b); const g = new THREE.Group(); g.add(mesh(b, m || mats.props)); return { group: g }; };

  // ---- the Merry Gull, plain and in every look
  const gull = (custom, up) => () => {
    const g = new THREE.Group(), s = new K.ship.Ship(g);
    s.setCustom(custom || cust.DEFAULT_CUSTOM); s.setUpgradeLook(up || {}); s.glow.visible = false;
    return { group: g, ship: s, floats: true };
  };
  add('The Merry Gull', 'gull', 'The Merry Gull', 'src/ship.js', gull(), { common: true });
  add('The Merry Gull', 'gull-full', 'The Merry Gull, fully fitted', 'src/ship.js', gull(null, { sails: 3, hull: 3, cannons: 3, rudder: 3, lantern: 3, spyglass: 3, crew: 3 }));
  for (const [key, label, list] of cust.GROUPS) for (const o of list) if (cust.DEFAULT_CUSTOM[key] !== o.id) add('The Merry Gull', `${key}-${o.id}`, `${label}: ${o.name || o.id}`, 'src/customize.js', gull({ ...cust.DEFAULT_CUSTOM, [key]: o.id }));
  add('The Merry Gull', 'bell', 'Diving bell', 'src/gear.js', () => { const g = new THREE.Group(); g.add(mesh(gear.buildBell())); return { group: g }; });
  add('The Merry Gull', 'boat', "The ship's boat", 'src/gear.js', () => { const g = new THREE.Group(); g.add(mesh(gear.buildBoat())); return { group: g }; });

  // ---- other ships
  const T = new traffic.Traffic(new THREE.Group(), world, SEED); G.traffic = G.traffic || T;
  const wrapShip = (parts) => { const g = new THREE.Group(); parts.root.position.set(0, 0, 0); g.add(parts.root); for (const s of parts.sails || []) { s.pivot.rotation.y = 0.5; s.pivot.scale.setScalar(s.s || 1); } return { group: g, floats: true, lamps: parts.lamps }; };
  for (const [k, def] of Object.entries(traffic.KINDS)) for (const f of Object.values(sectors.FACTIONS)) add('Ships', `${k}-${f.id}`, `${cap(def.label)}, ${f.name}`, 'src/traffic.js', () => wrapShip(T.build(k, f, false)));
  for (const k of Object.keys(traffic.KINDS)) add('Ships', `${k}-pale`, `${cap(traffic.KINDS[k].label)}, pale`, 'src/traffic.js', () => wrapShip(T.build(k, sectors.FACTIONS.drowned, true)));
  for (const [id, def] of Object.entries(raiders.CREWS || {})) add('Ships', `crew-${id}`, `${def.name} (${id})`, 'src/systems/raiders.js', () => {
    G.ship = G.ship || { pos: new THREE.Vector3(), heading: 0 };
    const s = raiders.spawnCrew(id, 0, 0); T.scene.remove(s.root); T.ships.length = 0; return wrapShip(s);
  });
  for (const [id, def] of Object.entries(isles.ISLAND_SHIPS)) add('Ships', `isle-${id}`, `${def.name} (${def.rig})`, 'src/islandships.js', () => { const o = isles.buildIslandShip(id), g = new THREE.Group(); g.add(o); return { group: g, floats: true }; });
  for (const [id, def] of Object.entries(ghosts.GHOSTS)) add('Ships', `ghost-${id}`, `${def.name} (ghost)`, 'src/ghostships.js', () => {
    const gs = new ghosts.GhostShips(new THREE.Group()), o = gs.get(id), g = new THREE.Group(); o.visible = true; g.add(o);
    for (const u of [].concat(o.userData.U || [])) if (u && u.uFade) u.uFade.value = 1;
    return { group: g, floats: true };
  });
  add('Ships', 'rowboat', 'Rowing boat', 'src/rowboat.js', one((b) => { b.doubleSided = true; rowb.rowboat(b, '#c8503a', 3); }), { floats: true });
  add('Ships', 'fixed-wreck', 'Sunken ship (the six named wrecks)', 'src/seafeatures.js', () => {
    const sf = new seaf.SeaFeatures(new THREE.Group(), world, SEED); sf.cells = sf.cells || new Map(); sf.cells.set('0,0', []);
    const o = sf.addWreck(0, 0, 'w', 0, 0), g = new THREE.Group(); g.add(o.mesh); return { group: g };
  });

  // ---- houses and buildings
  const kinds = ['house', 'big house', 'tavern', 'church', 'belltower', 'warehouse'];
  const FAMILY = { chattel: 'Chattel (Tama, Free Cays)', gable: 'Gable (Crown)', bermuda: 'Bermuda (Lantern)', stilt: 'Stilt (Reef)', classical: 'Marble (Drowned)' };
  for (const fam of Object.keys(houses.FAMILY_PALETTES)) for (const k of kinds) for (const fin of [true, false]) add('Buildings', `${fam}-${k.replace(' ', '')}${fin ? '' : '-plain'}`, `${FAMILY[fam] || fam}: ${k}${fin ? '' : ', unpainted'}`, 'src/housefamilies.js', one((A) => {
    const kit = houses.harbourKit(fam, 421); kit.fin = fin;
    if (k === 'house' || k === 'big house') houses.familyHouse(A, kit, 3.3, 1.7, k === 'big house'); else houses.familyBuilding(A, kit, k, 3.3, 1.7, {});
  }));
  for (const k of ['house', 'tavern', 'church', 'belltower', 'warehouse']) add('Buildings', `tama-${k}`, `Tama: ${k}`, 'src/housefamilies.js', one((A) => { const kit = houses.tamaKit(); if (k === 'house') houses.familyHouse(A, kit, 2.1, 5.2); else houses.familyBuilding(A, kit, k, 2.1, 5.2, {}); }));
  for (const k of W.HOUSES) add('Buildings', `old-${k}`, `Older set: ${k}`, 'src/world.js', trio((A, B) => W.houseKind(A, B, 0, 0, 0, 0, rng(11), k)));
  for (const k of [...W.LH_KINDS, 'film']) add('Buildings', `light-${k}`, `Lighthouse: ${k}`, 'src/world.js', trio((A, B, D, x) => W.lighthouse(A, x, 0, 0, 0, 1, null, k)));

  // ---- people, animals
  for (const k of W.VILLAGERS) add('People and animals', `man-${k}`, `Villager: ${k}`, 'src/world.js', one((b) => W.villager(b, 0, 0, 0, 0, rng(5), k)), { common: k === 'fisher' });
  const beasts = () => { const g = new THREE.Group(); return new fauna.Fauna(g, world); };
  for (const k of ['gull', 'crow']) add('People and animals', `bird-${k}`, cap(k), 'src/fauna.js', () => { const f = fauna.flockModel(k), g = new THREE.Group(), m = mats.props, w = new THREE.Mesh(f.wingGeo, m), v = new THREE.Mesh(f.wingGeo, m); v.scale.x = -1; g.add(new THREE.Mesh(f.bodyGeo, m), w, v); return { group: g }; });
  add('People and animals', 'dolphin', 'Dolphin', 'src/fauna.js', () => pick(beasts().dolphins[0].m));
  add('People and animals', 'turtle', 'Sea turtle', 'src/fauna.js', () => pick(beasts().turtles[0].m));
  add('People and animals', 'whale', 'Whale', 'src/fauna.js', () => pick(beasts().whale));
  for (const [k, n] of [['weed', 'Floating weed'], ['log', 'Drifting log with a booby'], ['jelly', 'Jellyfish']]) add('People and animals', `sea-${k}`, n, 'src/sealife.js', () => pick(beasts().life.build(k).g));
  function pick(o) { const g = new THREE.Group(); o.visible = true; o.parent && o.parent.remove(o); g.add(o); return { group: g }; }

  // ---- plants, props
  add('Plants', 'palm', 'Coconut palm', 'src/world.js', trio((A, B, D) => W.palm(A, B, D, 0, 0, 0, rng(3), 1)));
  for (const k of flora.FLORA_KINDS) add('Plants', k, cap(k.replace(/([A-Z])/g, ' $1').toLowerCase()), 'src/flora.js', trio((A, B, D) => flora.FLORA[k](A, B, D, 0, 0, 0, 1)));
  const P = props, prop = (id, name, fn) => add('Props', id, name, 'src/worldprops.js', one((b) => { b.doubleSided = true; fn(b); }));
  prop('barrel', 'Barrel', (b) => P.barrel(b, 0, 0, 0)); prop('crate', 'Crate', (b) => P.crateBox(b, 0, 0, 0, 0)); prop('rope', 'Rope coil', (b) => P.ropeCoil(b, 0, 0, 0));
  prop('fishrack', 'Fish rack', (b) => P.fishRack(b, 0, 0, 0, 0)); prop('washing', 'Washing line', (b) => P.washing(b, 0, 0, 0, 0, rng(2))); prop('fence', 'Fence', (b) => P.fence(b, 0, 0, 0, 0));
  prop('beached', 'Beached boat', (b) => P.beachedBoat(b, 0, 0, 0, 0)); prop('driftwood', 'Driftwood', (b) => P.driftwood(b, 0, 0, 0, 0)); prop('shell', 'Shell', (b) => P.shell(b, 0, 0, 0, rng(2)));
  prop('fern', 'Fern', (b) => P.fern(b, 0, 0, 0, rng(2))); prop('flowers', 'Flowers', (b) => P.flowers(b, 0, 0, 0, rng(2))); prop('stump', 'Tree stump', (b) => P.stump(b, 0, 0, 0));
  prop('log', 'Fallen log', (b) => P.fallenLog(b, 0, 0, 0, 0)); prop('mossrock', 'Mossy rock', (b) => P.mossRock(b, 0, 0, 0, 1, rng(2))); prop('flagline', 'Line of flags', (b) => P.flagLine(b, [-3, 3, 0], [3, 3, 0]));
  prop('floatlantern', 'Floating lantern', (b) => P.floatLantern(b, 0, 0)); prop('mooredboat', 'Moored boat with a lantern', (b) => P.boatAt(b, 0, 0, 0, true)); prop('farship', 'Ship at anchor (plain, far off)', (b) => P.shipSil(b, 0, 0, 0, 1, true));
  for (let i = 0; i < 7; i++) add('Props', `chest-${i}`, `Treasure chest, make ${i + 1}`, 'src/chestmodel.js', one((b) => chest.chestModel(b, 0, 0, 0, 0, i, 77, true)));

  // ---- the strange far places (built once by the game into its own scene, then shown here)
  let far = null;
  const farSet = () => {
    if (far) return far; const before = new Set(engine.scene.children), keep = G.ship;
    G.ship = { pos: new THREE.Vector3(1e5, 0, 1e5), heading: 0, speed: 0 };
    try { mega.megaTick(0); } catch (e) { console.warn('far places', e); }
    G.ship = keep; const now = engine.scene.children.filter((o) => !before.has(o)); for (const o of now) { engine.scene.remove(o); o.traverse((c) => { c.userData = {}; }); }
    return (far = now);
  };
  const at = (M) => farSet().filter((o) => Math.hypot(o.position.x - M.x, o.position.z - M.z) < 1);
  const farItem = (M, i = null) => () => { const g = new THREE.Group(), l = at(M); for (const o0 of i == null ? l : [l[i]].filter(Boolean)) { const o = o0.clone(true); o.position.set(0, 0, 0); o.visible = true; g.add(o); } return { group: g }; };
  const FAR = { colonnade: 'The Colonnade', treads: 'The Treads', lintel: 'The Lintel' };
  for (const [k, n] of Object.entries(FAR)) add('Strange places', k, n, 'src/systems/megaliths.js', farItem(mega.MEGA[k], k === 'treads' ? null : 0));
  add('Strange places', 'cistern', 'The tower in the water', 'src/systems/deepforms.js', farItem(deep.DEEP.cistern, 0));
  add('Strange places', 'cistern-in', 'Inside the tower', 'src/systems/deepforms.js', farItem(deep.DEEP.cistern, 1));
  add('Strange places', 'lattice', 'The lattice', 'src/systems/deepforms.js', farItem(deep.DEEP.lattice));

  // ---- islands, harbours and hand-made places of the world
  const gctx = () => ({ dread: runtime.rt.dread || 0, calm: true, still: true, up: { rudder: 3, hull: 3, sails: 3, lantern: 3 }, seen: {}, lvl: [0, 0, 0, 0, 0, 0, 0, 0], d3: false, end: null, seat: null, place: null, wants: null, mend: (life.mended ? () => 2 : () => 0), ship: { x: 1e5, z: 1e5 } });
  const life = { ...DEFAULT_LIFE };
  const island = (d) => () => {
    const isl = new W.Island(d, false), g = new THREE.Group(); g.add(isl.group);
    isl.group.position.set(0, 0, 0); isl.setLit(false);
    return { group: g, desc: d, island: isl, mood: (dark) => isl.setMood(dark), solids: () => islandSolids(d, K),
      tick: (t, look) => { isl.group.position.set(0, 0, 0); isl.tod = look.tod; isl.gctx = gctx(); isl.week = { wd: 2 }; isl.growth = 0; isl.plenty = 0; isl.setLit(look.night > 0.3); for (const f of isl.anim) try { f(t, isl); } catch (e) { if (!isl.__warned) { isl.__warned = 1; console.warn('anim', d.name, e); } } },
      dispose: () => isl.dispose() };
  };
  const R = 21, regionName = { home: 'Home Sound', crown: 'Crown', free: 'Free Cays', reef: 'Reef', lantern: 'Lantern', drowned: 'Drowned' };
  const list = [];
  for (let cz = -R; cz <= R; cz++) for (let cx = -R; cx <= R; cx++) { const d = world.desc(cx, cz); if (d) list.push(d); }
  list.sort((a, b) => Math.hypot(a.x, a.z) - Math.hypot(b.x, b.z));
  for (const d of list) {
    const cat = d.lm || d.nm || d.fogHaven || d.heskLight ? 'Hand-made places' : d.type === 'harbour' ? 'Harbours' : d.hut ? 'Hand-made places' : 'Islands';
    const nm = d.id === '0,-1' ? 'Tama' : d.hut ? 'The dark hut' : d.name;
    add(d.id === '0,-1' ? 'Harbours' : cat, d.lm || d.nm || d.id, `${nm}${cat === 'Islands' ? ` (${d.form || d.type}, ${regionName[d.region] || d.region})` : cat === 'Harbours' ? ` (${regionName[d.region] || d.region})` : ''}`, d.nm ? 'src/namedisles.js' : d.lm ? 'src/landmarkbuilds.js' : 'src/world.js', island(d), { desc: d, common: d.id === '0,-1' });
  }
  return { list: out, byId: new Map(out.map((o) => [o.id, o])), world, life };
}
const cap = (s) => s.charAt(0).toUpperCase() + s.slice(1);

/** what the ship hits at an island, in the island's own frame, read off the same numbers as World.collide (src/world.js) */
export function islandSolids(d, K) {
  const { shoreR } = K.world, out = [];
  const n = 72, ring = []; for (let i = 0; i < n; i++) { const th = (i / n) * Math.PI * 2, r = shoreR(d, th) * 1.03; ring.push([Math.cos(th) * r, Math.sin(th) * r]); }
  if (d.nm !== 'ribcage') out.push({ kind: 'shore', what: 'the shore', ring });
  if (d.dockGeom && d.dock) {
    const { z0, z1 } = d.dockGeom, th = d.dock.th, ax = Math.cos(th), az = Math.sin(th), mid = (z0 + z1) / 2;
    out.push({ kind: 'pier', what: 'the pier', x: ax * mid, z: az * mid, ax, az, hl: (z1 - z0) / 2, r: 1.6 });
    const j = d.jetty; if (j) { const jx = Math.cos(j.th), jz = Math.sin(j.th), jm = (j.z0 + j.z1) / 2, row = j.z1 - 3, px = -jz * -2.4 * j.side, pz = jx * -2.4 * j.side;
      out.push({ kind: 'jetty', what: 'the side jetty', x: jx * jm, z: jz * jm, ax: jx, az: jz, hl: (j.z1 - j.z0) / 2, r: 1.1 }, { kind: 'jetty', what: 'the moored rowing boat', x: jx * row + px, z: jz * row + pz, r: 1.5 }); }
    if (d.places && d.id !== '0,-1') for (const id of ['tavern', 'market', 'wright']) { const p = d.places[id]; if (p) out.push({ kind: 'quay', what: `the ${id === 'wright' ? 'shipwright' : id}'s quay`, x: p.x, z: p.z, r: p.w / 2 + 0.6 }); }
  }
  if (d.nm && NAMED_SOLIDS) try { const own = []; NAMED_SOLIDS(own, d.x, d.z); for (const s of own) if (Math.hypot(s.x - d.x, s.z - d.z) < 140) out.push({ kind: 'named', what: 'something solid at a named place', x: s.x - d.x, z: s.z - d.z, r: s.r, ...(s.hl ? { ax: s.ax, az: s.az, hl: s.hl } : {}) }); } catch (e) { /* its place needs the running game */ }
  return out;
}
