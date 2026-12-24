// A whole voyage, sailed in a few milliseconds. Pure: the page and the command line both use it.
//   F     the game's numbers (lib/voyage-facts.mjs, read from the live code)
//   S     the story (story/links.js, or as changed in the story tool): its beats decide what can be done next, and when
//   who   what kind of player it is (PLAYERS)
//   A     what is assumed about people and not written in the code (ASSUME); everything here is a guess to be corrected by a playtest
//   N     changed numbers (KNOBS), 1 = as in the game
// The captain looks at everything worth doing now, weighs it by what this player likes and how long it takes, and does the best of it.
import * as E from '../story/engine.js';

export const PLAYERS = [
  { id: 'story', name: 'Follows the story', what: "Does what Mara and the letters ask, and only what helps with it.", story: 1, explore: 0.25, trade: 0.35, skill: 0.6, care: 0.7 },
  { id: 'explore', name: 'Explores', what: 'Goes to look at every light and every island. The story comes along.', story: 0.4, explore: 1, trade: 0.25, skill: 0.6, care: 0.6 },
  { id: 'trade', name: 'Trades', what: 'Fills the hold, watches prices, and wants the ship finished.', story: 0.4, explore: 0.3, trade: 1, skill: 0.65, care: 0.85 },
  { id: 'rough', name: 'Plays badly', what: 'Forgets stores and oil, steers past piers, sails into raiders and gets riddles wrong.', story: 0.7, explore: 0.4, trade: 0.25, skill: 0.2, care: 0.1 },
];
export const TRAITS = [['story', 'Follows goals'], ['explore', 'Looks around'], ['trade', 'Cares about money'], ['skill', 'Skill'], ['care', 'Care']];
/** [id, name, value, unit, least, most, why this number] */
export const ASSUME = [
  ['sailing', 'Share of top speed on an ordinary passage', 0.72, '', 0.4, 1, 'The Impact tool measured 1 across and before the wind, 0.69 close to it, 0.2 straight into it. Players do not always trim well.'],
  ['detour', 'How much longer the way is than a straight line', 1.18, 'x', 1, 1.8, 'Round islands, and tacking.'],
  ['approach', 'Coming in and tying up', 25, 's', 5, 90, 'Slowing down, finding the pier.'],
  ['ashore', 'A look round a harbour', 45, 's', 10, 180, 'Without any business there.'],
  ['deal', 'Each thing done in a harbour', 9, 's', 2, 40, 'A sale, a job taken, stores bought.'],
  ['scene', 'A scene or a conversation', 50, 's', 10, 240, 'Reading at an easy pace.'],
  ['riddle', 'Working out a riddle', 210, 's', 30, 900, 'The one with the widest spread between people.'],
  ['dig', 'Going ashore and digging', 70, 's', 20, 240, ''],
  ['look', 'Looking at a new island', 25, 's', 5, 120, 'Sailing round it once.'],
  ['fish', 'One fish, from cast to deck', 40, 's', 15, 120, ''],
  ['dive', 'One trip with the bell or the boat', 150, 's', 60, 480, ''],
  ['search', 'Lost time when nothing says where to go', 14, 'min', 0, 60, 'For each step the main story needs and nobody speaks of (the Story tool lists them).'],
  ['mending', 'How much people care to mend a harbour', 1, 'x', 0, 3, 'Wages, crates and several trips, for a small thank-you. Nobody knows yet who bothers.'],
  ['ships', 'Other ships met in a minute', 1.3, '', 0.2, 4, 'Two are kept near the Gull; a new one comes when one has gone.'],
  ['bottle', 'Chance to notice something afloat on the way', 0.3, '', 0.05, 1, 'Bottles lie in 16 of 100 open cells, barrels in 10.'],
  ['storm', 'Share of the time in a storm, in the deep', 0.12, '', 0, 0.5, 'Less near home.'],
  ['aim', 'How often your shots hit', 0.4, '', 0.1, 0.9, 'For a middling player. Steering in a fight is not simulated.'],
  ['theirs', 'How often a raider hits', 0.35, '', 0.05, 0.9, 'The same. These two make the danger numbers rough.'],
  ['cap', 'Longest voyage simulated', 30, 'h', 5, 60, 'A player who has not reached an ending by then has gone home.'],
];
export const defaults = () => Object.fromEntries(ASSUME.map((a) => [a[0], a[2]]));
/** numbers to try: a factor on what the game has. `src` says where it would be changed */
export const KNOBS = [
  ['jobs', 'Pay for deliveries and passengers', 'Money in', 'src/jobs.js makeJob, src/passengers.js makePassenger'], ['errands', 'Pay for errands from the boards', 'Money in', 'src/jobs.js commissionsFor'], ['loot', 'Gold in chests and wrecks', 'Money in', 'src/lore.js lootFor, src/systems/wrecks.js'],
  ['fishing', 'Price of fish', 'Money in', 'src/fishing.js FISH'], ['goals', 'Rewards for goals', 'Money in', 'src/objectives.js reward'], ['prize', 'Gold from a sunk raider', 'Money in', 'src/systems/storybeats.js'],
  ['upgrades', 'Price of upgrades', 'Money out', 'src/ui/harbour.js UP_MUL'], ['gear', 'Price of the bell and the boat', 'Money out', 'src/systems/gearplay.js GEAR'], ['stores', 'Price of stores and oil', 'Money out', 'src/systems/voyage.js STORE_PRICE, src/oil.js OIL_PRICE'],
  ['mend', 'Wages to mend a harbour', 'Money out', 'src/brokenplaces.js NEEDS gold'], ['charters', 'Price of charters and of the great works', 'Money out', 'src/systems/charter.js CHARTERS, src/systems/foghaven.js WORKS'],
  ['threat', 'Strength of raiders', 'Danger', 'src/systems/danger.js REGION_THREAT'], ['raiders', 'Number of raiders', 'Danger', 'src/regions.js raiderChance'], ['speed', 'Speed of the Gull', 'Sea and time', 'src/ship.js MAX_SPEED'], ['day', 'Length of a day', 'Sea and time', 'src/daynight.js DAY_LENGTH'], ['distance', 'Distances between islands', 'Sea and time', 'src/world.js CELL and every place set by hand'],
];
export const goodKnobs = (F) => Object.entries(F.goods).filter(([, g]) => !g.found).map(([k, g]) => ['good:' + k, g.name, 'Goods', `src/systems/trade.js GOODS.${k}.base`]);

const rng = (n) => () => { n = (n + 0x6d2b79f5) | 0; let t = Math.imul(n ^ (n >>> 15), 1 | n); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
const clamp = (x, a, b) => Math.max(a, Math.min(b, x)), CELL = 110, lerp5 = (a, d) => { const k = clamp(d, 0, 1) * 4, i = Math.min(3, Math.floor(k)); return a[i] + (a[i + 1] - a[i]) * (k - i); };
const BY_SEA = new Set(['patience', 'widow', 'toll', 'quiet', 'ghosts', 'edge', 'sea', 'letters', 'lost']);   // these come to the captain, nobody sails to them
const AUTO = new Set(['question', 'gate']);

/** what does not change from run to run: where each beat happens, what kind of thing it is, what the main story needs */
export function prepare(F, S, SF) {
  const isle = new Map(F.isles.map((d) => [d.id, d])), cell = new Map(), harbours = F.isles.filter((d) => d.type === 'harbour'), region = new Map();
  for (const d of F.isles) { const k = `${Math.round(d.x / CELL)},${Math.round(d.z / CELL)}`; cell.set(k, [...(cell.get(k) || []), d]); }
  const regionAt = (x, z) => { const k = `${Math.round(x / CELL)},${Math.round(z / CELL)}`; if (region.has(k)) return region.get(k); let b = null, bd = 1e9; for (const d of F.isles) { const q = (d.x - x) ** 2 + (d.z - z) ** 2; if (q < bd) { bd = q; b = d; } } const r = b ? b.region : 'home'; region.set(k, r); return r; };
  const spot = new Map([...Object.values(F.lm), ...F.wrecks, ...F.isles.filter((d) => d.name)].map((p) => [p.name.toLowerCase(), p])); for (const c of SF.clues) if (c.at) spot.set(c.at.name.toLowerCase(), c.at);
  const main = new Set([...(E.route(S, 'table') || []), ...S.beats.filter((b) => b.kind === 'goal').map((b) => b.id)]), dark = new Set(E.unled(S).map((b) => b.id)), by = E.index(S), people = new Map(F.people.map((p) => [p.id, p]));
  const goalPay = Object.fromEntries(F.goals.map((g) => [g.id, g.pay])), B = [];
  for (const b of S.beats) {
    const m = { b, id: b.id, need: b.need, main: main.has(b.id), dark: dark.has(b.id), pay: goalPay[b.id] || 0, how: 'place' }, p = /^([a-z]+)([123])$/.exec(b.id), who = p && people.get(p[1]);
    const near = /^w-/.test(b.id) ? F.wrecks.find((w) => 'w-' + w.id === b.id) : (b.place && spot.get(b.place.toLowerCase())) || null;
    if (AUTO.has(b.kind) || ['reading', 'weight', 'diver', 'mara4', 'tableask', 'strong', 'road'].includes(b.id) || /^perrin_/.test(b.id) || /: the sign$/.test(b.title)) m.how = 'auto';
    else if (b.kind === 'ending') m.how = 'ending'; else if (b.pick === 'table') m.how = 'last';
    else if (/^(bell|boat)[123]$/.test(b.id)) m.how = 'gear';
    else if (/^ch-/.test(b.id)) m.how = 'charter'; else if (b.id === 'heskhome') m.how = 'works';
    else if (goalPay[b.id] !== undefined) m.how = 'goal';
    else if (b.pick === 'struck') m.how = 'fight'; else if (b.pick || /^(q|th)-?/.test(b.id) && b.lane === 'threads') m.how = b.lane === 'threads' ? 'sea' : 'choice';
    else if (BY_SEA.has(b.lane)) m.how = 'sea';
    if (who) { m.step = who.steps[+p[2] - 1]; m.at = isle.get(+p[2] === 3 ? who.to : who.at); m.how = 'place'; }
    if (/^pass-/.test(b.id)) { const a = { 'pass-light': 2.6, 'pass-slick': 0.8, 'pass-lamp': 4.2, 'pass-tune': 5.4 }[b.id] || 1; m.at = { x: Math.cos(a) * 1600, z: Math.sin(a) * 1600 }; m.night = 1; }
    if (b.id === 'table') m.at = F.lm.table; if (b.id === 'hut') m.at = F.hut; if (/^hesk/.test(b.id)) m.at = harbours.find((d) => d.haven) || null; if (['putdown', 'throwmore'].includes(b.id)) m.at = F.hut;
    if (!m.at && near) m.at = near;
    if (!m.at && ['place', 'charter', 'choice'].includes(m.how) && m.how !== 'choice') m.port = b.region && harbours.some((d) => d.region === b.region) ? b.region : b.id.startsWith('ch-') ? b.id.slice(3) : 'any';
    m.far = m.at ? Math.hypot(m.at.x, m.at.z) : 0; B.push(m);
  }
  return { F, S, by, isle, cell, harbours, regionAt, B, bid: new Map(B.map((m) => [m.id, m])), main, spot };
}

export function sail(P, who, A, N, seed) {
  const { F, isle, harbours } = P, R = rng(seed), k = (id) => (N[id] == null ? 1 : N[id]), D = F.danger, tr = F.trade, len = F.day.length * k('day');
  const base = { sails: 0, rudder: 0, lantern: 0, spyglass: 0, hull: 0, cannons: 0, crew: 0, bell: 0, boat: 0 };
  const s = { t: 0, clock: F.day.start, x: 0, z: 0, gold: F.start.gold, hp: 100, food: F.stores.STORE_START, water: F.stores.STORE_START, oil: F.start.oil, ammo: F.start.ammo, mood: F.stores.moodStart, up: { ...base }, hold: {}, paid: {}, catch: 0, seen: new Set(), ports: new Set(), dug: new Set(), done: new Set(), solved: 0, bottles: 0, job: null, fare: null, errand: null, sold: {}, serial: {}, deliv: {}, first: new Set(), mended: {}, thanks: new Set(), searched: new Set(), closed: new Set(), peak: 0 };
  const log = [], line = [], spent = { sailing: 0, ashore: 0, digging: 0, reading: 0, searching: 0, fishing: 0 }, income = {}, outlay = {}, saving = []; let next = 0, fresh = 0; const quiet = []; let count = { sunk: 0, raiders: 0, beaten: 0, torn: 0, hungry: 0, dry: 0, boarded: 0, idle: 0 }, lastWhat = 'Setting out', save = null;
  const cap = A.cap * 3600, day = () => Math.floor(s.clock), night = () => { const h = (s.clock % 1) * 24; return h < 5.5 || h > 19.5; };
  const dread = () => { const r = Math.hypot(s.x, s.z), q = F.strata.find((v) => r < v.r1) || F.strata[F.strata.length - 1]; return clamp(q.d0 + (q.d1 - q.d0) * clamp((r - q.r0) / (q.r1 - q.r0), 0, 1), 0, 1); };
  // how far the fog lets you sail: the chapter of the furthest goal that is done or open now (in the game as it is: the current goal), then the two walls
  const reach = () => {
    let ch = 0, left = false; for (const g of F.goals) { const m = P.bid.get(g.id); if (!m) continue; if (!s.done.has(g.id)) { if (!/^perrin_/.test(g.id)) left = true; if (!ready(m)) continue; } ch = Math.max(ch, g.ch); }
    if (P.bid.has('hut') ? !s.done.has('hut') : left) return F.gates[Math.min(F.gates.length - 1, ch)];
    return !s.done.has('wall2') && P.bid.has('wall2') ? 1650 : !s.done.has('wall3') && P.bid.has('wall3') ? 1950 : 1e9;
  };
  /** something new happened: `kind` story | place | buy | fight | find | loss are new; work is routine */
  const say = (kind, text, beat) => { if (kind !== 'work') { if (s.t - fresh > 480) quiet.push({ from: fresh, to: s.t, after: lastWhat, before: text, far: Math.round(Math.hypot(s.x, s.z)), gold: Math.round(s.gold), save: save ? save.what : null }); fresh = s.t; lastWhat = text; } log.push({ t: s.t, day: day(), kind, text, beat, gold: Math.round(s.gold) }); };
  const earn = (n, from) => { n = Math.round(n); if (!n) return; s.gold += n; income[from] = (income[from] || 0) + n; }, pay = (n, on) => { n = Math.ceil(n - 1e-9); if (n - s.gold === 1 || (n > s.gold && n - s.gold < 1)) n = s.gold;   /* rounding */ s.gold -= n; outlay[on] = (outlay[on] || 0) + n; };
  const once = (id) => { const g = F.sides.find((x) => x.id === id); if (!g || s.first.has(id)) return; s.first.add(id); earn(g.pay * k('goals'), 'Goals'); };
  function pass(sec, on) {   // time goes by
    const dy = sec / len; spent[on] += sec; s.t += sec; const h = night();
    if (on !== 'ashore' && on !== 'reading') {   // the clock stands still while a page is open
      s.clock += dy; const eat = F.stores.STORE_BURN * dy, a = s.food, w = s.water; s.food = Math.max(0, s.food - eat); s.water = Math.max(0, s.water - eat);
      const M = F.stores.mood; s.mood = clamp(s.mood + dy * (M.sea + (s.food <= 0 ? M.hungry : 0) + (s.water <= 0 ? M.thirsty : 0)), 0, 1); if ((a > 0 && s.food <= 0) || (w > 0 && s.water <= 0)) { count.hungry++; say('loss', 'The stores are empty'); }
      if (h && s.done.has('calm') === false) { /* oil is not counted yet */ } else if (h) { const o = s.oil; s.oil = Math.max(0, s.oil - F.oil.rate * sec * (1 + 0.8 * dread()) * (s.up.lantern >= 3 ? 0.8 : 1)); if (o > 0 && s.oil <= 0) { count.dry++; say('loss', 'The lamp runs dry'); } }
      s.hp = Math.min(100 + 30 * s.up.hull, s.hp + sec * 0.7);
    }
    while (next <= s.t) { line.push([next / 60, Math.round(s.gold), +dread().toFixed(2), Math.round(s.hp), s.done.size]); next += 180; }
    if (save && spent) save.sec += sec;
  }
  const sailWork = () => { const b = F.stores.bands.find(([m]) => s.mood >= m); return F.stores.sail[b ? b[1] : 'sullen']; };
  const speed = () => F.ship.speed * k('speed') * (1 + 0.12 * s.up.sails) * A.sailing * (0.85 + 0.25 * who.skill) * sailWork() * (s.torn ? 0.66 : 1) * (s.oil <= 0 && night() ? 0.8 : 1);
  const wayTo = (p) => (Math.max(0, Math.hypot(p.x - s.x, p.z - s.z) - 18) * k('distance') * A.detour) / speed();
  const crates = () => Object.values(s.hold).reduce((a, b) => a + b, 0), room = () => tr.HOLD + tr.HOLD_HULL * s.up.hull;
  // ---- prices, as systems/trade.js makes them
  const push = (w, g) => { const m = s.sold[`${w}:${g}`]; if (!m) return 0; return Math.sign(m.v) * Math.max(0, Math.abs(m.v) - tr.RECOVER * Math.max(0, s.clock - m.day)); };
  const price = (w, g) => { const l = F.prices[`${w}:${g}`]; return l ? Math.max(2, Math.round(l[Math.floor(day() / 7) % l.length] * k('good:' + g) * (1 + push(w, g)))) : 0; };
  const lean = (w, g, v) => { s.sold[`${w}:${g}`] = { v: clamp(push(w, g) + v, tr.PUSH_MIN, tr.PUSH_MAX), day: s.clock }; };
  const costUp = (id) => { const u = F.upgrades.find((x) => x.id === id); return u && s.up[id] < u.cost.length ? Math.ceil(u.cost[s.up[id]] * F.upMul[s.up[id]] * k('upgrades')) : Infinity; };
  const costGear = (id, lv, w) => { const g = F.gear.find((x) => x.id === id), c = F.cheapIn[id]; return Math.ceil(g.cost[lv - 1] * (c && c[0] === w ? c[1] : 1) * k('gear')); };
  const finish = (m, text) => { if (s.done.has(m.id)) return; s.done.add(m.id); if (m.b.pick) for (const o of P.B) if (o.b.pick === m.b.pick && o !== m && m.b.pick !== 'table' && m.b.pick !== 'die') s.closed.add(o.id); if (m.pay) earn(m.pay * k('goals'), 'Goals'); say('story', text || m.b.title, m.id); if (save && save.for === m.id) endSave(); autos(); };
  const endSave = () => { if (save && save.sec > 60) saving.push({ what: save.what, min: save.sec / 60, at: save.from / 60, cost: save.cost }); save = null; };
  const ready = (m) => !s.done.has(m.id) && !s.closed.has(m.id) && m.need.every((c) => E.met(c, s.done, P.by));
  let inAuto = false; function autos() {   // what follows by itself
    if (inAuto) return; inAuto = true; let more = true;
    while (more) { more = false; for (const m of P.B) if (m.how === 'auto' && ready(m)) { if (m.id === 'strong' && !(s.up.lantern >= 2 && (s.up.hull >= 3 || s.up.sails >= 3))) continue; if (m.dark && !s.searched.has(m.id)) continue; if (m.id === 'reading' || m.id === 'weight') { s.done.add(m.id); more = true; continue; } finish(m); more = true; } }
    inAuto = false;
  }

  // ---- on the way: islands sighted, things afloat, other ships, storms
  function travel(p, on = 'sailing') {
    let sec = wayTo(p), left = sec; const x0 = s.x, z0 = s.z, n = Math.max(1, Math.ceil(Math.hypot(p.x - s.x, p.z - s.z) / CELL)), beaten = count.sunk;
    for (let i = 1; i <= n; i++) {
      s.x = x0 + ((p.x - x0) * i) / n; s.z = z0 + ((p.z - z0) * i) / n; pass(sec / n, on); left -= sec / n; if (s.t > cap) return false;
      const cx = Math.round(s.x / CELL), cz = Math.round(s.z / CELL), dr = dread(), w = P.regionAt(s.x, s.z); s.peak = Math.max(s.peak, dr);
      let land = false; for (let a = -1; a <= 1; a++) for (let b = -1; b <= 1; b++) for (const d of P.cell.get(`${cx + a},${cz + b}`) || []) { if (!a && !b) land = true; if (!s.seen.has(d.id) && Math.hypot(d.x - s.x, d.z - s.z) < d.r + 75) { s.seen.add(d.id); log.push({ t: s.t, day: day(), kind: 'sight', text: d.name, gold: Math.round(s.gold) }); } }
      if (!land && R() < A.bottle) { const c = R(); if (c < 0.16) { s.bottles++; once('bottle'); if (s.bottles <= 12) say('find', 'A bottle'); for (const m of P.B) if (m.b.lane === 'letters' && m.b.region === w && ready(m)) { finish(m); break; } } else if (c < 0.26) { earn(lerp5(F.barrel, dr) * k('loot'), 'Things afloat'); log.push({ t: s.t, day: day(), kind: 'work', text: 'A barrel', gold: Math.round(s.gold) }); } }
      const meet = (sec / n / 60) * A.ships;
      if (R() < meet) { once('hail'); if (dr < 0.4 && R() < D.raiders[w] * k('raiders')) { if (fight(w)) return false; } }
      for (const m of P.B) if (m.how === 'sea' && m.b.lane !== 'letters' && (!m.b.region || m.b.region === w || m.b.region === 'deep' && dr > 0.5) && ready(m) && Math.hypot(s.x, s.z) >= [0, 0, 0, 0, 500, 700, 900, 1650, 1950, 0][m.b.part] && R() < (sec / n / 60) * 0.035) { pass(A.scene, 'reading'); finish(m); choose(m); break; }
      if (R() < (sec / n / 60) * A.storm * (0.45 + 0.55 * dr) * 0.25) { const hurt = (7 + 8 * dr) * (1 + 3 * (1 - who.care)) * (1 - 0.12 * s.up.hull); s.hp -= hurt; s.mood = clamp(s.mood - 0.04, 0, 1); if (R() > 0.35 + 0.6 * who.care && !s.torn) { s.torn = true; count.torn++; say('loss', 'A gale tears the mainsail'); } if (s.hp <= 0) { sink('a storm'); return false; } }
    }
    void left; return count.sunk === beaten;
  }
  function choose(m) { const o = P.B.filter((x) => x.how === 'choice' && x.b.lane === m.b.lane && ready(x)); if (o.length) { const kind = o.filter((x) => !/rob|hunt|leave/.test(x.id)); finish(R() < 0.85 && kind.length ? kind[Math.floor(R() * kind.length)] : o[Math.floor(R() * o.length)]); } }
  function fight(w) {
    count.raiders++; const th = D.REGION_THREAT[w] * k('threat') * (1 + D.DAY_GROWTH * Math.min(1, day() / D.DAY_FULL)); let her = 50 * (0.8 + 0.4 * th), full = her, t = 0, mine = 0, hers = 3; const dmg = 14 + 4 * s.up.cannons, rel = 1.9 - 0.3 * s.up.cannons;
    const flee = who.care > 0.5 && (s.hp < 45 || s.ammo < 2);
    while (t < 150 && s.hp > 0 && her > full * D.SUBMIT_AT) {
      t += 0.5; mine -= 0.5; hers -= 0.5;
      if (!flee && mine <= 0 && s.ammo > 0 && R() < 0.35 + 0.5 * who.skill) { mine = rel; s.ammo--; for (let i = 0; i < 2; i++) if (R() < A.aim * (0.5 + who.skill)) her -= dmg; }
      if (hers <= 0) { hers = (4.6 + 2.4 * R()) / (0.8 + 0.2 * th); if (R() < A.theirs * (1.35 - 0.7 * who.skill) * Math.sqrt(th) * (flee ? 0.6 : 1)) { s.hp -= (D.HIT[0] + R() * (D.HIT[1] - D.HIT[0])) * th; if (R() < Math.max(0.05, D.FIRE_P * (1 - 0.13 * s.up.hull))) s.hp -= D.FIRE_DPS * 6; } }
      if ((flee || s.ammo <= 0) && t > 30 && R() < 0.02 + 0.05 * who.skill) break;
      if (s.ammo <= 0 && R() < 0.012 * (1 - who.skill)) { const g = s.gold * D.BOARD_GOLD; pay(g, 'Raiders'); count.boarded++; const c = Object.keys(s.hold)[0]; if (c && --s.hold[c] <= 0) delete s.hold[c]; say('loss', 'Boarded by raiders'); break; }
    }
    pass(t, 'sailing'); if (s.hp <= 0) { sink('a raider'); return true; }
    if (her <= full * D.SUBMIT_AT) { once('raider'); if (her <= 0 || R() < 0.45) { count.beaten++; earn((D.prize[0] + R() * D.prize[1]) * 0.95 * k('prize') + (w === 'reef' ? D.bounty * k('prize') : 0), 'Raiders'); say('fight', 'A raider sunk'); } else { say('fight', 'A raider strikes her colours'); const o = P.B.filter((x) => x.how === 'fight' && ready(x)); if (o.length) finish(o.find((x) => x.id === (R() < 0.75 ? 'spare' : 'hunt')) || o[0]); } } else say('fight', 'Away from a raider');
    return false;
  }
  function sink(by) { count.sunk++; const lost = s.gold * D.sinkGold; pay(lost, 'Lost in sinking'); s.hold = {}; s.paid = {}; s.hp = 100 + 30 * s.up.hull; s.food = Math.min(1, s.food); s.water = Math.min(1, s.water); s.mood = clamp(s.mood - 0.3, 0, 1); say('loss', `Sunk by ${by}: ${Math.round(lost)} gold gone`, 'sunk'); let b = null, bd = 1e9; for (const h of harbours) { const q = Math.hypot(h.x - s.x, h.z - s.z); if (q < bd && Math.hypot(h.x, h.z) < reach()) { bd = q; b = h; } } if (b) { s.x = b.x; s.z = b.z; } pass(10, 'reading'); }

  // ---- in a harbour: everything there is to do, one after another
  const shut = (d, what) => (d.broken || []).includes(what) && !(s.mended[d.id] || {})[what];
  function visit(d) {
    const newPort = !s.ports.has(d.id); if (newPort) { s.ports.add(d.id); say('place', `Into ${d.name}`); } s.mood = clamp(s.mood + F.stores.mood.dock, 0, 1); s.hp = 100 + 30 * s.up.hull; s.seen.add(d.id);
    pass(A.approach, 'sailing'); if (newPort) pass(A.ashore, 'ashore'); let deals = 0; const w = d.region, off = s.thanks.has(d.id) ? 0.85 : 1, can = (g) => s.done.has(g) || !P.bid.has(g), open = (g) => P.bid.has(g) && ready(P.bid.get(g)), coin = w !== 'drowned';
    if (s.job && s.job.to === d.id) { earn(s.job.pay, 'Deliveries'); s.deliv[w] = (s.deliv[w] || 0) + 1; s.deliv[s.job.w] = (s.deliv[s.job.w] || 0) + 1; s.serial[s.job.from] = (s.serial[s.job.from] || 0) + 1; s.job = null; s.delivered = (s.delivered || 0) + 1; deals++; say('work', 'A delivery'); }
    if (s.fare && s.fare.to === d.id) { earn(s.fare.pay, 'Passengers'); s.deliv[w] = (s.deliv[w] || 0) + 1; s.fare = null; s.landed = (s.landed || 0) + 1; deals++; say('work', 'A passenger set down'); }
    if (s.errand && s.errand.from === d.id && s.errand.got) { earn(s.errand.pay, 'Errands'); once('errand'); s.errand = null; deals++; say('work', 'An errand handed in'); }
    if (!shut(d, 'market') && coin) {
      if (s.catch && can('tack')) { earn(s.catch * (w === 'lantern' ? 1.5 : 1) * k('fishing'), 'Fishing'); s.catch = 0; deals++; }
      for (const g of Object.keys(s.hold)) { const p = Math.round(price(w, g) * tr.SELL_CUT); if ((s.dest && s.dest.id === d.id) || p > (s.paid[g] || 0) * 1.25) { let got = 0; const n = s.hold[g]; for (let i = 0; i < n; i++) { got += Math.max(1, Math.round(price(w, g) * tr.SELL_CUT)); lean(w, g, -tr.SELL_PUSH); } earn(got, 'Trade'); (s.runs = s.runs || {})[g] = [((s.runs[g] || [0, 0])[0]) + n, ((s.runs[g] || [0, 0])[1]) + got - (s.paid[g] || 0) * n]; delete s.hold[g]; delete s.paid[g]; deals++; say('work', `Sold ${F.goods[g].one}`); } }
      if (s.dest && s.dest.id === d.id) s.dest = null;
      const want = F.stores.STORE_MAX - s.food + F.stores.STORE_MAX - s.water, bill = want * F.stores.STORE_PRICE * k('stores') * off; if (want > (who.care > 0.4 ? 2 : 8) && R() < 0.3 + who.care) { const part = clamp(s.gold / Math.max(1, bill), 0, 1); s.food += (F.stores.STORE_MAX - s.food) * part; s.water += (F.stores.STORE_MAX - s.water) * part; pay(bill * part, 'Stores and oil'); deals++; }
      const cap2 = F.oil.cap + 30 * s.up.lantern; if (can('tack') && s.oil < cap2 * 0.6 && R() < 0.35 + who.care) { const n = Math.min(cap2 - s.oil, s.gold / (F.oil.price * k('stores'))); s.oil += n; pay(n * F.oil.price * k('stores') * off, 'Stores and oil'); deals++; }
      if (can('perrin') && s.ammo < 6 && s.gold > 60) { s.ammo += 10; pay(15 * off, 'Stores and oil'); deals++; }
      if (s.torn && s.gold > 35) { s.torn = false; pay(35 * off, 'Repairs'); deals++; }
    }
    // the shipwright: what the story waits for first, then what this player likes
    if (!shut(d, 'wright') && (can('dig') || open('upgrade'))) for (let i = 0; i < 4; i++) { const b = wish(d); if (!b || b.cost > s.gold - b.keep) break; pay(b.cost, b.gear ? 'The bell and the boat' : 'Upgrades'); if (b.gear) { s.up[b.gear] = b.lv; const m = P.bid.get(b.gear + b.lv); if (m) finish(m, F.gear.find((g) => g.id === b.gear).name + (b.lv > 1 ? ` ${b.lv}` : '')); } else { s.up[b.up]++; say('buy', `${F.upgrades.find((u) => u.id === b.up).name} ${s.up[b.up]}`, F.upgrades.every((u) => s.up[u.id] >= 3) ? 'full' : b.up + s.up[b.up]); if (save && save.for === 'strong' && s.up.lantern >= 2 && (s.up.hull >= 3 || s.up.sails >= 3)) endSave(); autos(); } deals += 2; const g = P.bid.get('upgrade'); if (g && ready(g)) finish(g); }
    // the board
    const ri = F.reaches.findIndex((r) => r >= reach()), BD = (F.boards[ri < 0 ? F.reaches.length - 1 : ri] || {})[d.id];
    if (BD && !s.job && (can('tack') || open('job')) && BD.jobs.length) { const j = BD.jobs[(s.serial[d.id] || 0) % BD.jobs.length]; if (isle.get(j.to)) { s.job = { to: j.to, from: d.id, w, pay: j.pay * k('jobs') * (j.timed ? (R() < 0.35 + 0.5 * who.skill ? F.crownPay[0] : F.crownPay[1]) : 1) }; deals++; } }
    if (BD && !s.fare && (can('job') || open('passenger'))) { const f = P.bid.has('passenger') && !s.done.has('passenger') ? BD.fares.find(Boolean) || (BD.jobs[0] && { to: BD.jobs[0].to, pay: 30 }) : BD.fares[Math.floor(R() * BD.fares.length)]; if (f && isle.get(f.to)) { s.fare = { ...f, pay: f.pay * k('jobs') }; deals++; } }
    if (BD && !s.errand && can('perrin') && BD.errands.length && R() < 0.6) { const q = BD.errands[Math.floor(R() * BD.errands.length)]; s.errand = { ...q, from: d.id, pay: q.pay * k('errands'), got: false }; deals++; }
    if (coin && !shut(d, 'market') && !s.dest && can('tack') && R() < 0.15 + who.trade) { const b = cargoFor(d); if (b) { const n = b.n; let cost = 0, i = 0; for (; i < n && s.gold - cost - price(w, b.g) > 10; i++) { cost += price(w, b.g); lean(w, b.g, tr.BUY_PUSH); } if (i) { pay(cost, 'Cargo bought'); s.hold[b.g] = (s.hold[b.g] || 0) + i; s.paid[b.g] = cost / i; s.dest = b.to; s.destPay = b.gain * i; deals += 2; } } }
    // a bed for the night
    if (night() && can('perrin') && !shut(d, 'tavern') && R() < who.care && s.gold > 20) { pay(8 * off, 'Stores and oil'); s.clock = Math.floor(s.clock + (s.clock % 1 > 0.5 ? 1 : 0)) + 0.25; s.mood = clamp(s.mood + F.stores.mood.rest, 0, 1); pass(8, 'ashore'); }
    // people and stories here
    pass(deals * A.deal, 'ashore'); for (const id of ['passenger', 'job']) { const m = P.bid.get(id); if (m && ready(m) && (id === 'job' ? s.delivered : s.landed)) finish(m); }
    for (const id of ['harbour', 'tavern', 'perrin', 'gossip']) { const m = P.bid.get(id); if (m && ready(m) && (id !== 'tavern' || (!shut(d, 'tavern') && s.gold >= 10)) && (id !== 'gossip' || R() < 0.5 + 0.2 * who.explore)) { if (id === 'tavern') pay(10, 'Tavern'); pass(A.scene, 'reading'); finish(m); } }
    { const m = P.bid.get('checkchart'); if (m && ready(m)) { if (!s.letter) s.letter = d.id; else if (s.letter !== d.id) { pass(A.scene, 'reading'); finish(m); } } }
  }
  /** the next thing to buy at d (or anywhere, for planning): { cost, keep, gear, lv, up } */
  function needs() {   // what the main story waits for in money
    const L = []; for (const m of P.B) { if (!m.main || s.done.has(m.id)) continue; if (m.how === 'gear') { if (P.bid.has('perrin') && !s.done.has('perrin') && P.B.some((o) => o.main && o.how === 'goal' && ready(o))) continue; /* Perrin's notes are what sends anyone to a site */ const g = m.id.slice(0, 4), lv = +m.id[4]; if (s.up[g] < lv && m.need.every((c) => E.met(c, s.done, P.by))) { const only = (F.soldIn[g] || [])[lv - 1] || null; L.push({ for: m.id, gear: g, lv, only, cost: costGear(g, lv, only || 'home'), what: F.gear.find((x) => x.id === g).name + (lv > 1 ? ` ${lv}` : ''), main: 1 }); } }
      if (m.id === 'strong' && ready(m) && s.done.has('hut') && (!m.dark || s.searched.has('strong'))) { const best = s.up.sails > s.up.hull ? 'sails' : 'hull', up = s.up.lantern < 2 ? 'lantern' : s.up[best] < 3 ? best : null; if (up) L.push({ for: 'strong', up, cost: costUp(up), what: 'the lens lantern and a strong hull or sails', main: 1 }); }
      if (m.id === 'upgrade' && ready(m)) { const up = F.upgrades.map((u) => u.id).sort((a, b) => costUp(a) - costUp(b))[0]; L.push({ for: 'upgrade', up, cost: costUp(up), what: 'the first upgrade', main: 1 }); } }
    return L.sort((a, b) => a.cost - b.cost);
  }
  const likes = { story: ['hull', 'lantern', 'sails'], explore: ['lantern', 'spyglass', 'sails', 'hull'], trade: ['hull', 'sails', 'rudder', 'cannons', 'crew', 'lantern', 'spyglass'], rough: ['sails', 'cannons', 'hull'] }[who.id] || ['hull', 'sails'];
  function wish(d) {
    const here = (n) => !n.only || n.only === d.region, m = needs().find(here); if (m && m.cost <= s.gold) return { ...m, keep: 0, cost: m.gear ? costGear(m.gear, m.lv, d.region) : m.cost };
    const main = needs()[0], keep = (main ? main.cost * who.story : 0) + 25; if (!s.done.has('upgrade') && P.bid.has('upgrade')) return null;
    for (const g of ['bell', 'boat']) { const lv = s.up[g] + 1, q = P.bid.get(g + lv); if (q && ready(q) && who.explore > 0.5 && here({ only: (F.soldIn[g] || [])[lv - 1] })) { const cost = costGear(g, lv, d.region); if (cost < s.gold - keep) return { gear: g, lv, cost, keep }; } }
    const rich = [...likes, ...F.upgrades.map((x) => x.id).filter((id) => !likes.includes(id) && s.gold > 3 * costUp(id))], u = rich.filter((id) => s.up[id] < 3).sort((a, b) => costUp(a) * (1 + 0.15 * rich.indexOf(a)) - costUp(b) * (1 + 0.15 * rich.indexOf(b)))[0]; if (!u || R() > 0.25 + 0.6 * who.trade) return null; return { up: u, cost: costUp(u), keep };
  }
  /** the crate worth carrying from here: where to, how many, what it brings */
  function cargoFor(d) {
    let best = null; const lim = reach(); for (const [g, G] of Object.entries(F.goods)) { if (G.found || (G.luxury && !s.done.has('ch-' + G.from)) || (G.luxury && G.from !== d.region)) continue; const p = price(d.region, g), n = Math.min(room() - crates(), Math.floor((s.gold - 10) / p)); if (n <= 0) continue;
      for (const id of s.ports) { const h = isle.get(id); if (!h || h.region === d.region || h.region === 'drowned' || Math.hypot(h.x, h.z) > lim || shut(h, 'market')) continue; let gain = 0, v = push(h.region, g); for (let i = 0; i < n; i++) { gain += Math.round((price(h.region, g) / (1 + push(h.region, g))) * (1 + Math.max(tr.PUSH_MIN, v)) * tr.SELL_CUT) - p * (1 + i * tr.BUY_PUSH); v -= tr.SELL_PUSH; } const per = gain / (wayTo(h) + 60); if (gain > 6 * n && (!best || per > best.per)) best = { g, n, to: h, per, gain: gain / n }; } }
    return best;
  }

  // ---- what is worth doing now
  function options() {
    const O = [], lim = reach() - 40, noise = () => 0.75 + 0.5 * R(), add = (w, p, sec, run, label, extra = {}) => { if (p && Math.hypot(p.x, p.z) > lim) return; O.push({ score: (w * noise()) / ((p ? wayTo(p) : 0) + sec + 40), p, run, label, ...extra }); };
    const need = needs(), short = need.find((n) => n.cost > s.gold), hunger = short ? 1 + 2.2 * who.story : 1, greed = ((0.25 + who.trade) * (s.gold < 25 ? 2 : 1) * hunger) / (1 + s.gold / (400 + 1600 * who.trade)),   /* a full purse makes the next crate matter less */ port = (f = () => true) => { let b = null, bd = 1e9; for (const h of harbours) { if (Math.hypot(h.x, h.z) > lim || !f(h)) continue; const q = Math.hypot(h.x - s.x, h.z - s.z) * (s.ports.has(h.id) || s.seen.has(h.id) ? 1 : 1.35); if (q < bd) { bd = q; b = h; } } return b; };
    const go = (h) => () => { if (travel(h)) visit(h); };
    // money for what the story waits for
    for (const n of need) if (n.cost <= s.gold) { const h = port((x) => (!n.only || x.region === n.only) && !shut(x, 'wright') && x.region !== 'drowned'); if (h) add(9 * who.story + 1.5, h, 60, go(h), 'buy ' + n.what); }
    for (const m of P.B) {
      if (m.how === 'auto') { if (m.dark && !s.searched.has(m.id) && ready(m) && (m.id !== 'strong' || s.done.has('hut') || !P.bid.has('hut'))) add(8 * who.story + 2 * who.explore, null, 60, () => lookFor(m), 'search'); continue; }
      if (!ready(m) || m.how === 'gear' || m.how === 'ending' || m.how === 'last' || m.how === 'sea' || m.how === 'fight') continue;
      const w = m.main ? 9 * who.story + 1.5 : 0.5 + 3.2 * who.explore; const goal = m.how === 'goal' ? m.id : null;
      if (goal && ['harbour', 'tavern', 'perrin', 'gossip', 'checkchart', 'job', 'passenger', 'upgrade'].includes(goal)) { if (goal === 'upgrade' && short) continue; const to = goal === 'job' && s.job ? isle.get(s.job.to) : goal === 'passenger' && s.fare ? isle.get(s.fare.to) : port((x) => x.region !== 'drowned' && (goal !== 'checkchart' || x.id !== s.letter) && (goal !== 'tavern' || !shut(x, 'tavern'))); if (to && (goal !== 'tavern' || s.gold >= 10)) add(w * 1.4, to, 60, go(to), m.b.title); continue; }
      if (goal === 'sail') { add(w * 2, null, 45, () => { pass(45, 'sailing'); finish(m); }, m.b.title); continue; }
      if (goal === 'calm') { add(w * 2, null, 70, () => { pass(50 / F.ship.row + 12, 'sailing'); fishing(1); finish(m); }, m.b.title); continue; }
      if (goal === 'tack') { add(w * 2, null, 60, () => { pass(60 * (1.5 - 0.6 * who.skill), 'sailing'); finish(m); }, m.b.title); continue; }
      if (goal === 'dig') { const d = isle.get('1,-1'); add(w * 2, d || { x: 110, z: -110 }, A.riddle * 0.5, () => { if (travel(d || { x: 110, z: -110 }) && chest(d || { id: '1,-1', dread: 0, name: 'Hollow Cay' }, 0.5)) finish(m); }, m.b.title); continue; }
      if (goal === 'chart') { if (s.seen.size >= 8) { finish(m); continue; } const d = unseen(lim); if (d) add(w * 1.4, d, A.look, () => island(d), m.b.title); continue; }
      if (goal === 'riddle2') { if (s.solved >= 2) { finish(m); continue; } const d = treasure(lim); if (d) add(w * 1.4, d, A.riddle, () => { if (travel(d)) chest(d); }, m.b.title); else add(w, null, 200, () => cruise(lim), 'look for a riddle'); continue; }
      if (goal === 'bottles') { if (s.b0 == null) s.b0 = s.bottles; if (s.bottles >= s.b0 + 2) { finish(m); continue; } add(w, null, 120, () => cruise(lim), m.b.title); continue; }
      if (m.how === 'charter') { const id = m.id.slice(3), c = F.charters[id]; if (!c || (s.deliv[id] || 0) < F.knownAt || s.gold < c.cost * k('charters') + 50) continue; const h = port((x) => x.region === id); if (h) add(4 * who.trade + who.explore, h, 60, () => { if (travel(h)) { visit(h); if (s.gold >= c.cost * k('charters')) { pay(c.cost * k('charters'), 'Charters and works'); finish(m); } } }, m.b.title); continue; }
      if (m.how === 'works') { const all = Object.values(F.works), cost = all.reduce((a, x) => a + x.cost * k('charters') + x.n * F.goods[x.good].base * 1.3, 0); if (s.gold > cost + 80 && m.at) add(3 * who.trade + 2 * who.explore, m.at, 400, () => { for (const x of all) { const h = port((y) => y.region === F.goods[x.good].from); if (h && !travel(h)) return; if (s.gold < x.cost * k('charters') + x.n * F.goods[x.good].base) return; pay(x.cost * k('charters') + x.n * F.goods[x.good].base, 'Charters and works'); } if (travel(m.at)) finish(m); }, m.b.title); continue; }
      let p = m.at; if (!p) { p = m.port ? port((x) => m.port === 'any' || x.region === m.port) : null; if (!p && m.port) continue; }
      if (m.how === 'choice' && !m.at) { if (R() < 0.3) finish(m); continue; }
      const gear = /^g-/.test(m.id), unknown = !m.main && m.at && !s.seen.has(m.at.id) && Math.hypot(m.at.x - s.x, m.at.z - s.z) > 650 ? 0.35 : 1;
      add(w * unknown, p, gear ? A.dive : A.scene, () => { if (m.main && m.dark && !s.searched.has(m.id) && m.id !== 'table') lookFor(m); if (m.id === 'table' && m.dark && !s.searched.has('table')) lookFor(m); if (!travel(p)) return; if (m.night && !night()) s.clock = Math.floor(s.clock) + 0.85; errandAt(m); pass(gear ? A.dive * (1.4 - 0.6 * who.skill) : A.scene, gear ? 'digging' : 'reading'); if (p.type === 'harbour') visit(p); finish(m); if (/^w-/.test(m.id)) { once('salvage'); const x = F.wrecks.find((q) => 'w-' + q.id === m.id); if (x) earn(x.gold * k('loot') * (1 + 0.2 * s.up.crew), 'Treasure and wrecks'); } choose(m); }, m.b.title);
    }
    // looking around
    if (s.done.has('harbour') || !P.bid.has('harbour')) { const d = unseen(lim); if (d) add(0.35 + 2 * who.explore, d, A.look, () => island(d), 'a new island'); }
    if (s.done.has('dig') || !P.bid.has('dig')) { const d = treasure(lim); if (d) add(0.6 + 1.8 * who.explore + 1.2 * greed, d, A.riddle, () => { if (travel(d)) chest(d); }, 'a chest'); }
    // work
    if (s.job) { const h = isle.get(s.job.to); add((s.job.pay / 45) * greed * 1.6 + 0.3, h, 40, go(h), 'a delivery'); } if (s.fare) { const h = isle.get(s.fare.to); add((s.fare.pay / 45) * greed * 1.6 + 0.3, h, 40, go(h), 'a passenger'); }
    if (s.dest && crates()) add((s.destPay / 45) * greed * 2, s.dest, 40, go(s.dest), 'cargo');
    if (s.errand && !s.errand.got) { const q = s.errand; add((q.pay / 50) * greed, null, q.type === 'fish' ? A.fish * q.n : 120, () => { doErrand(q); }, 'an errand'); } else if (s.errand) { const h = isle.get(s.errand.from); add((s.errand.pay / 40) * greed * 1.5, h, 30, go(h), 'hand in an errand'); }
    if (s.done.has('calm')) add(0.45 * greed + 0.2 * who.explore, null, A.fish * 3, () => fishing(3), 'fishing');
    if (!s.job && !s.fare && !s.dest) { const h = port((x) => x.region !== 'drowned' && Math.hypot(x.x - s.x, x.z - s.z) > 30); if (h) add(0.6 * greed, h, 60, go(h), 'look for work'); }
    // upkeep, and putting harbours right
    if (s.gold >= 12 && (Math.min(s.food, s.water) < 1.2 || s.oil < 15 || (s.torn && s.gold > 35))) {   /* an empty purse buys nothing: then work comes first */ const h = port((x) => x.region !== 'drowned' && !shut(x, 'market')); if (h) add(1 + 12 * who.care, h, 30, go(h), 'stores'); }
    if (s.done.has('tavern') || !P.bid.has('tavern')) for (const id of s.ports) { const d = isle.get(id); for (const w of d.broken || []) { if ((s.mended[id] || {})[w]) continue; const q = F.needs[w], cr = Object.entries(q).filter(([x]) => x !== 'gold'), cost = q.gold * k('mend') + cr.reduce((a, [g, n]) => a + n * F.goods[g].base * k('good:' + g), 0); if (s.gold < cost + 40 || (short && who.story > 0.8)) continue; add((4 * who.explore + 2.5 * who.trade + 0.5) * A.mending, d, 240, () => mend(d, w, cr, q.gold * k('mend'), port), 'mend'); } }
    return { O, short };
  }
  function mend(d, w, cr, gold, port) { for (const [g, n] of cr) { const h = port((x) => x.region === F.goods[g].from && !shut(x, 'market')); if (!h || !travel(h)) return; for (let i = 0; i < n; i++) { if (s.gold < price(h.region, g)) return; pay(price(h.region, g), 'Mending harbours'); lean(h.region, g, tr.BUY_PUSH); } visit(h); } if (!travel(d) || s.gold < gold) return; pay(gold, 'Mending harbours'); (s.mended[d.id] = s.mended[d.id] || {})[w] = 1; if (!s.thanks.has(d.id)) s.thanks.add(d.id); else earn(120, 'Thanks'); say('find', `${d.name}: the ${{ market: 'market', tavern: 'tavern', wright: 'shipwright' }[w]} is whole again`, 'mend'); visit(d); }
  function unseen(lim) { let b = null, bd = 1e9; for (const d of F.isles) { if (s.seen.has(d.id) || Math.hypot(d.x, d.z) > lim) continue; const q = (d.x - s.x) ** 2 + (d.z - s.z) ** 2; if (q < bd) { bd = q; b = d; } } return b; }
  function treasure(lim) { let b = null, bd = 1e9; for (const d of F.isles) { if (!d.riddle || s.dug.has(d.id) || d.id === '1,-1' || Math.hypot(d.x, d.z) > lim) continue; const q = Math.hypot(d.x - s.x, d.z - s.z) * (s.seen.has(d.id) ? 1 : 1.5); if (q < bd) { bd = q; b = d; } } return b; }
  function island(d) { if (!travel(d)) return; s.seen.add(d.id); pass(A.look, 'sailing'); say('place', d.name || 'An island'); if (d.type === 'harbour') return visit(d); if (['jungle', 'sandbar'].includes(d.type)) { once('fruit'); s.catch += 14; } if (R() < 0.2) once('dolphin'); if (d.riddle && !s.dug.has(d.id) && (s.done.has('dig') || !P.bid.has('dig'))) chest(d); }
  function chest(d, ease = 1) { pass(A.riddle * ease * (0.5 + R()) * (1.5 - 0.8 * who.skill), 'reading'); pass(A.dig * (1 - 0.2 * s.up.crew), 'digging'); if (R() < 0.35 * (1 - who.skill) && ease === 1) { pass(A.dig, 'digging'); } s.dug.add(d.id); s.solved++; earn(lerp5(F.loot, d.dread || 0) * k('loot') * (0.7 + 0.6 * R()) * (1 + 0.2 * s.up.crew), 'Treasure and wrecks'); s.mood = clamp(s.mood + 0.1, 0, 1); say('find', `A chest on ${d.name || 'an island'}`); return true; }
  function fishing(n) { const f = lerp5(F.fish.map((x) => x.value), dread()); for (let i = 0; i < n; i++) { pass(A.fish, 'fishing'); if (R() < 0.45 + 0.45 * who.skill) { s.catch += Math.round(f * (0.4 + 1.2 * R() * R() * 1.5)); s.food = Math.min(F.stores.STORE_MAX, s.food + F.stores.FISH_FOOD); once('fish'); } } say('work', 'Fishing'); }
  function doErrand(q) { if (q.type === 'fish') fishing(q.n + 1); else if (q.dist) { const a = R() * 6.28, h = isle.get(q.from); if (!travel({ x: h.x + Math.cos(a) * q.dist, z: h.z + Math.sin(a) * q.dist })) return; pass(40, 'sailing'); } else if (q.type === 'bounty') { const h = P.regionAt(s.x, s.z); if (D.raiders[h] <= 0) { s.errand = null; return; } for (let i = 0; i < q.n; i++) if (fight(h)) return; } else cruise(reach() - 40); q.got = true; }
  function errandAt(m) { if (!m.step) return; const st = m.step; if (st.type === 'fish') fishing(st.n + 1); else if (st.type === 'crates' || st.type === 'spot') { pass(150, 'sailing'); } else if (st.type === 'bounty') { const w = P.regionAt(s.x, s.z); fight(D.raiders[w] ? w : 'free'); } }
  function cruise(lim) { for (let i = 0; i < 6; i++) { const a = R() * 6.28, p = { x: s.x + Math.cos(a) * 330, z: s.z + Math.sin(a) * 330 }; if (Math.hypot(p.x, p.z) < lim) { travel(p); return; } } travel({ x: s.x * 0.7, z: s.z * 0.7 }); }
  function lookFor(m) { s.searched.add(m.id); const t = A.search * 60 * (1.5 - 0.5 * who.skill - 0.5 * who.explore) * (0.5 + R()), end = s.t + t; log.push({ t: s.t, day: day(), kind: 'lost', text: `Nothing says: ${m.b.title}`, beat: m.id, gold: Math.round(s.gold) }); while (s.t < end && s.t < cap) { const a = R() * 6.28, p = { x: s.x + Math.cos(a) * 260, z: s.z + Math.sin(a) * 260 }; if (Math.hypot(p.x, p.z) < reach() - 40) { if (!travel(p, 'searching')) break; } else pass(20, 'searching'); } autos(); }

  // ---- the voyage
  let end = null, steps = 0; autos();
  while (s.t < cap && !end && steps++ < 6000) {
    if (s.done.has('table') && s.t > (who.explore > 0.8 || who.trade > 0.8 ? cap * 0.6 : 0) || (s.done.has('table') && !P.B.some((m) => !['auto', 'sea', 'last', 'ending', 'fight'].includes(m.how) && ready(m)))) {
      const L = P.B.filter((m) => m.how === 'last' && ready(m)); if (L.length) { const m = L[Math.floor(R() * L.length)]; pass(A.scene * 3, 'reading'); finish(m); const roll = 1 + Math.floor(R() * 20), e = P.B.filter((x) => x.how === 'ending' && ready(x)), pick = e.find((x) => x.id === (roll === 20 ? 'end-sleep' : roll >= 10 ? 'end-dreams' : 'end-rises')) || e[0]; if (pick) { finish(pick); end = pick.id; break; } }
    }
    const t0 = s.t, { O, short } = options();
    if (short && !O.some((o) => o.score && o.label && P.B.some((m) => m.main && m.b.title === o.label))) { if (!save || save.for !== short.for) { endSave(); save = { for: short.for, what: short.what, cost: short.cost, from: s.t, sec: 0 }; } } else if (!short) endSave();
    if (!O.length) { count.idle++; pass(120, 'searching'); continue; }
    let b = O[0]; for (const o of O) if (o.score > b.score) b = o; b.run(); if (s.t === t0) { pass(5, 'ashore'); }
  }
  if (s.t - fresh > 480) quiet.push({ from: fresh, to: s.t, after: lastWhat, before: end ? 'the end' : 'the player stops', far: Math.round(Math.hypot(s.x, s.z)), gold: Math.round(s.gold), save: save ? save.what : null }); endSave();
  line.push([s.t / 60, Math.round(s.gold), +dread().toFixed(2), Math.round(s.hp), s.done.size]);
  const stop = end ? [] : P.B.filter((m) => m.main && (m.how !== 'auto' || m.id === 'strong') && ready(m)).map((m) => ({ id: m.id, title: m.b.title, fog: m.far > reach() ? 1 : 0 }));   // what the story was waiting for
  return { stop, who: who.id, seed, end, min: s.t / 60, days: s.clock, gold: s.gold, log, line, quiet, saving, spent, income, outlay, count, up: s.up, ports: s.ports.size, seen: s.seen.size, chests: s.dug.size, mended: Object.values(s.mended).reduce((a, m) => a + Object.keys(m).length, 0), runs: s.runs || {}, done: [...s.done], portIds: [...s.ports] };
}
