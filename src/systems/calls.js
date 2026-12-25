// Ships that call out (owner, 2026-12-24: "add variety and maybe make it simpler and more cohesive, so its less clicking around and feels
// more fluent"; 2026-12-25: "Remove the speech bubbles ... make the boats drive and stop next to the ship or follow them for 5s so the player
// can choose to interact or ignore"). A ship with something for you says nothing: she leaves her course, comes up beside you and stops
// there if you do, or keeps up for five seconds. E speaks to her, and she answers in the speech box (ui/tell.js voice); if she has something to give or
// ask, the prompt then says what E does and what it costs. One thing each, which suits what she is, where she is and how you stand; under way,
// no screen. Sail on and she goes. A raider does not come to talk: the prompt alone says what buys her off. The four named crews
// (raiders.js) and the floating market come alongside the same way, after a signal from far off (hailsignal.js); E opens their choices (ui/shiptrade.js). Not here: the ghost ships, derelicts (seacraft.js), the customs cutter, the regatta.
import { shakeOff, PURSE } from './danger.js';
import { mulberry32, clamp } from '../util.js';
import { bottleNote } from '../lore.js';
import { findRumour, nearby } from '../jobs.js';
import { KINDS } from '../traffic.js';
import { tod } from '../daynight.js';
import { state } from '../core/state.js';
import { rt, G } from '../core/runtime.js';
import { chip, coins, mara, voice } from '../ui/tell.js';
import { regionAt } from '../regions.js';
import { stageOf } from '../palette.js';
import { FISH } from '../fishing.js';
import { GOODS, cargo, carried, room, DECK, price, sellAll, sellQuote, buy } from './trade.js';
import { stores, mood, STORE_MAX } from './voyage.js';
import { mark } from './standing.js';
import { hailNews, hasNews } from './news.js';
import { oilOn } from './storybeats.js';
import { hailChance } from '../ui/shiptrade.js';
import { parleys, SPEAK_AT } from './hailsignal.js';

export const CALL_AT = 60, ANSWER_AT = 34, RAIDER_AT = 85;   // she comes over from this far; E reaches her this near; a raider from further
export const RACE_T = 40, STAKE = 15;
const cheer = (d) => { state.story.mood = clamp(mood() + d, 0, 1); };
const pick = (rng, a) => a[Math.floor(rng() * a.length)];
const made = (r, lux) => Object.keys(GOODS).find((g) => GOODS[g].from === r && !GOODS[g].found && !!GOODS[g].luxury === lux);
const small = ['fisher', 'canoe'], big = ['merchant', 'galleon'];
const clearAhead = (x, z, hd) => [60, 140, 240, 340].every((d) => !G.world.nearest(x + Math.sin(hd) * d, z - Math.cos(hd) * d, 25));

// one entry a call: when (c) is this possible and how likely (0: not now); make (c) gives { say, do, cost, act, dark, told (when it is said) }.
// `do` is the prompt after [E]; without it she only speaks. c: { s, k kind, r region, rng, near [harbours], dread, night }. Lines are drafts.
export const CALLS = {
  // ---- fishermen and canoes
  fish: { when: (c) => (small.includes(c.k) ? 3 : 0), make: (c) => {
    const f = pick(c.rng, FISH.filter((q) => !q.dark && !q.eclipse && !q.only && !q.zone && !q.at && q.price < 12)), kg = Math.round((f.kg[0] + (f.kg[1] - f.kg[0]) * (0.4 + 0.5 * c.rng())) * 10) / 10, v = Math.max(2, Math.round(kg * f.price)), cost = Math.max(1, Math.round(v * 0.6));
    return { say: pick(c.rng, ['More than we can salt, Captain. Take one off our hands?', 'Good morning on the water! Fresh this hour. You will not find it cheaper ashore.']), do: `Buy ${f.name.match(/^[aeiou]/i) ? 'an' : 'a'} ${f.name.toLowerCase()}`, cost, act: () => { state.catch.push({ id: f.id, name: f.name, kg, value: v, dark: false, zone: '', hour: state.time * 24 }); chip('fish', `${f.name}, ${kg} kg`); } }; } },
  net: { when: (c) => (c.k === 'fisher' ? 2 : 0), make: (c) => ({ say: 'Ahoy! Our net has caught on something and we have one good knife between us, and it is not good. Lend a hand?', do: 'Cut their net free', act: () => {
    mark(c.r, 1); cheer(0.03);
    if (c.dread > 0.25) { speak(c.s, 'Ah. No. We will put that back. Thank you, Captain. Good day.', true); return; }
    state.catch.push({ id: 'snapper', name: 'Snapper', kg: 2, value: 12, dark: false, zone: '', hour: state.time * 24 }); chip('fish', 'Snapper, 2 kg'); speak(c.s, 'There she goes! Take one, Captain, take one!'); } }) },
  way: { when: (c) => (small.includes(c.k) && c.near.length ? 2 : 0), make: (c) => { const d = c.near[0].d;
    return { say: c.dread > 0.25 ? `Which way is ${d.name}, Captain? We have been sailing at it since yesterday, and it does not get any nearer.` : `Which way to ${d.name}, Captain? My brother has the chart, and my brother is in ${d.name}.`, do: `Point them to ${d.name}`, act: () => { c.s.heading = Math.atan2(d.x - c.s.x, -(d.z - c.s.z)); mark(c.r, 1); cheer(0.02); speak(c.s, c.dread > 0.25 ? 'Thank you, Captain. That is the way we have been going.' : 'Of course it is. Of course it is! Thank you, Captain!', c.dread > 0.25); } }; } },
  // ---- merchants and galleons
  sell: { when: (c) => (big.includes(c.k) && made(c.r, false) && carried() < room() + DECK ? 3 : 0), make: (c) => { const g = made(c.r, c.k === 'galleon' && c.rng() < 0.5) || made(c.r, false), mul = 0.8, p = Math.ceil(price(c.r, g) * mul);
    return { say: pick(c.rng, ['She is loaded to the hatches and I would like to see my feet. One crate, under the harbour price?', 'Save yourself the harbour dues, Captain. One crate, over the rail, no papers.']), do: `Buy a crate of ${GOODS[g].one}`, cost: p, own: true, act: () => { buy(c.r, g, mul); chip('crate', '+1'); } }; } },
  wants: { when: (c) => (big.includes(c.k) && c.r !== 'drowned' && Object.keys(cargo()).some((g) => cargo()[g] > 0) ? 4 : 0), make: (c) => { const g = Object.keys(cargo()).filter((q) => cargo()[q] > 0).sort((a, b) => price(c.r, b) - price(c.r, a))[0], n = cargo()[g], q = sellQuote(c.r, g, 1.15);
    return { say: `Is that ${GOODS[g].one} I can smell? I have a buyer waiting and nothing to give him. I will pay over the harbour.`, do: `Sell ${n > 1 ? `all ${n} crates` : 'your crate'} of ${GOODS[g].one} for ${q} gold`, ok: () => cargo()[g] > 0, act: () => { const v = sellAll(c.r, g, 1.15); coins(v); } }; } },
  stores: { when: (c) => (big.includes(c.k) && Math.min(stores().food, stores().water) < 3 ? 4 : 0), make: () => ({ say: 'You look thin over there. We victualled yesterday, and the cook has bought for an army. Biscuit and water?', do: 'Take on two days of stores', cost: 10, act: () => { const S = stores(); S.food = Math.min(STORE_MAX, S.food + 2); S.water = Math.min(STORE_MAX, S.water + 2); chip('crate', 'Food and water +2'); } }) },
  salute: { when: (c) => (c.k === 'galleon' ? 2 : 0), make: (c) => ({ say: 'She dips her colours to you, slowly, the way the big ones do.', plain: true, do: 'Dip yours', act: () => { mark(c.r, 1); cheer(0.05); G.audio.play('cannon', { vol: 0.35 }); setTimeout(() => G.audio.play('cannon', { vol: 0.2 }), 2600); } }) },
  // ---- schooners
  race: { when: (c) => (c.k === 'schooner' && state.gold >= STAKE && clearAhead(G.ship.pos.x, G.ship.pos.z, G.ship.heading) ? 5 : 0), make: (c) => ({ say: `She is pretty, your Gull. Is she quick? ${STAKE} gold says not. The way you are heading, until I say.`, do: `Race her for ${STAKE} gold`, act: () => { const s = c.s, S = G.ship; s.heading = S.heading; s.race = { t: 0, hd: S.heading, x: S.pos.x, z: S.pos.z, sx: s.x, sz: s.z }; speak(s, 'Go!'); } }) },
  chart: { when: (c) => (['schooner', 'merchant'].includes(c.k) && findRumour(G.world, { x: c.s.x, z: c.s.z }, state) ? 2 : 0), make: (c) => { const r = findRumour(G.world, { x: c.s.x, z: c.s.z }, state);
    return { say: 'I won half a chart at dice, Captain, and I have not the back for digging. Have you?', do: 'Buy the half chart', cost: 25, act: () => { state.rumoured[r.d.id] = { name: r.d.name, x: Math.round(r.d.x), z: Math.round(r.d.z), source: `the ${c.s.name}`, found: false }; chip('pin', r.d.name); } }; } },
  rum: { when: (c) => (['schooner', 'merchant'].includes(c.k) && (c.r === 'reef' || c.r === 'free') ? 2 : 0), make: (c) => ({ say: 'It is somebody\'s birthday. We have not settled whose. A bottle for your lot?', do: 'Stand them a drink', cost: 8, act: () => { state.buffs.dig = 180; cheer(0.08); speak(c.s, 'To somebody! Whoever they are!'); } }) },
  // ---- any of them
  light: { when: (c) => (c.night > 0.6 && oilOn() && state.oil > 30 && c.k !== 'canoe' ? 7 : 0), dark: true, make: (c) => ({ say: 'Hold off, Captain, hold off! We are here! Our lamp is dry. Could you spare a little oil?', do: 'Give them oil for their lamp', act: () => { state.oil -= 10; c.s.dark = false; mark(c.r, 2); cheer(0.05); speak(c.s, 'There. There we all are. Thank you, Captain.'); } }) },
  news: { when: (c) => (hasNews(c.s) ? 2 : 0), make: (c) => ({ say: () => hailNews(c.s, c.rng) }) },
  tale: { when: () => 1, make: (c) => { const i = stageOf(rt.dread), text = bottleNote(c.rng, i); return { say: `I heard one for your journal, Captain. "${text}"`, dark: i >= 2, told: () => state.notes.push({ text, dark: i >= 2 }) }; } },
  // ---- towards the dark, once in a game each: nothing is asked, and nothing is explained
  again: { once: true, when: (c) => (c.dread > 0.22 ? 3 : 0), make: () => ({ say: 'You passed us an hour ago, Captain. Going the same way.', dark: true }) },
  day: { once: true, when: (c) => (c.dread > 0.22 ? 3 : 0), make: () => ({ say: 'What day do you make it, Captain? ... No. Then it is us.', dark: true }) },
  post: { once: true, when: (c) => (c.dread > 0.25 ? 3 : 0), make: () => ({ say: 'Merry Gull? We have a letter for a Merry Gull. We have had it for years.', dark: true, do: 'Take the letter', act: () => { const text = 'A letter for the Merry Gull, from a ship that had carried it for years. Inside, one sheet, with nothing on it. The fold is worn through.'; state.notes.push({ text, dark: true }); mara('blankSheet', '', true); } }) },
};

// Owner, 2026-12-25: "boats ... stop next to me if they need something and only i can sail away or give them the item and then they
// leave". She comes up beside you and stops there if you do. Sail on and she keeps up for FOLLOW_T seconds, no more (owner, the same day: "the ship
// should leave after 5s of following me"), then turns away; so she does once you have answered.
const LEFT_AT = 48, FOLLOW_T = 5, TALK_T = 8, COME_T = 16, NEAR = 28, UNDER_WAY = 2, BESIDE = 15, AWAY_T = 9;
/** she is done with you: she turns off your course and goes */
export function turnAway(s) { s.away = AWAY_T; s.speed = Math.max(s.cruise || 0, s.speed, 5); }
function awayTick(s, dt) {
  const S = G.ship; s.away -= dt; if (s.sinking || s.hostile || s.towed) { s.away = 0; return; }
  const off = Math.atan2(s.x - S.pos.x, -(s.z - S.pos.z)); s.heading += clamp(Math.atan2(Math.sin(off - s.heading), Math.cos(off - s.heading)), -0.6 * dt, 0.6 * dt);
}
export function alongside(s, w, dt) {   // w: what keeps her state (the call, or the ship herself). Returns true once you have left her
  const S = G.ship, d = Math.hypot(s.x - S.pos.x, s.z - S.pos.z);
  if (w.side == null) w.side = ((s.x - S.pos.x) * Math.cos(S.heading) + (s.z - S.pos.z) * Math.sin(S.heading)) >= 0 ? 1 : -1;
  if (d < NEAR) w.near = true;
  if (!w.near) { if ((w.come = (w.come || 0) + dt) > COME_T) return true; }   // the five seconds are counted from when she is beside you; one that cannot catch you gives up
  else if (S.speed > UNDER_WAY) { w.chase = (w.chase || 0) + dt; if (w.chase > FOLLOW_T) return true; }
  if (w.lay) { s.speed = Math.max(0, s.speed - 5 * dt); return d > LEFT_AT; }
  const tx = S.pos.x + Math.cos(S.heading) * BESIDE * w.side, tz = S.pos.z + Math.sin(S.heading) * BESIDE * w.side, td = Math.hypot(tx - s.x, tz - s.z);
  if (td > 6) { const want = Math.atan2(tx - s.x, -(tz - s.z)); s.heading += clamp(Math.atan2(Math.sin(want - s.heading), Math.cos(want - s.heading)), -0.9 * dt, 0.9 * dt); s.speed = clamp(S.speed + (td - 4) * 0.4, 2, S.speed + 5); }
  else { s.speed = S.speed; if (S.speed < UNDER_WAY) w.lay = true; }
  return d > 120;
}
const plain = (s) => s.mode === 'live' && !s.crew && !s.sinking && s.special == null;
export function pickCall(s, only) {
  const st = state.story, seen = st.calls || (st.calls = []), once = st.callOnce || (st.callOnce = {}), rng = mulberry32(s.seed + 11);
  const c = { s, k: s.kind, r: regionAt(s.x, s.z, state.seed), rng, near: nearby(G.world, s.x, s.z, 90, 700, 'harbour').sort((a, b) => a.dist - b.dist), dread: rt.dread || 0, night: tod.night };
  let L = Object.entries(CALLS).filter(([id, q]) => (only ? id === only : !(q.once && once[id]) && !seen.includes(id))).map(([id, q]) => [id, only ? 1 : q.when(c)]).filter(([, w]) => w > 0);
  if (!L.length && !only) L = [...(hasNews(s) ? [['news', 1]] : []), ['tale', 0.5]];
  while (L.length) {
    let q = rng() * L.reduce((a, [, w]) => a + w, 0), i = 0; while (i < L.length - 1 && (q -= L[i][1]) > 0) i++;
    const [id] = L.splice(i, 1)[0], m = CALLS[id].make(c); if (!m) continue;
    seen.push(id); if (seen.length > 5) seen.shift();
    return { id, ...m };
  }
  return null;
}
/** what a raider wants, by her seed: gold, or a crate if there is one to give */
function demand(s) {
  const crate = s.seed % 2 ? Object.keys(cargo()).filter((g) => cargo()[g] > 0).sort((a, b) => GOODS[b].base - GOODS[a].base)[0] : null, cost = Math.max(30 + Math.round(KINDS[s.kind].scale * 15), Math.round(state.gold * PURSE));
  const off = () => { shakeOff(s, true); s.state = 'done'; mara('boughtOff'); };
  return crate ? { id: 'raid', do: `Heave over a crate of ${GOODS[crate].one}`, ok: () => cargo()[crate] > 0, act: () => { const C = cargo(); C[crate]--; if (!C[crate]) delete C[crate]; chip('crate', '-1', { bad: true }); off(); } }
    : { id: 'raid', do: 'Pay them off', cost, act: off };
}
/** what a ship says, once you have spoken to her: the speech box, with her name */
export const shipSays = (s, text, dark = false) => voice(s.name, text, dark, s.crew || s.special ? s.name : `ship ${s.seed}`);
const speak = shipSays;

/** each frame, after traffic.update (main.js): who is close enough to call, and who has waited long enough */
export function callTick(dt) {
  if (!G.traffic || !rt.started || rt.modal || rt.boat || rt.endLock) return;
  const S = G.ship, m = G.objectives && G.objectives.mate, one = G.traffic.ships.some((s) => s.call && !s.call.done && !s.hostile), busy = one || !m || m.busy || (m.hush && m.hush()) || rt.dig || G.fishing.active;   // one at a time
  for (const s of G.traffic.ships) {
    const d = Math.hypot(s.x - S.pos.x, s.z - S.pos.z);
    if (s.race) { raceTick(s, dt); continue; }
    if (s.away > 0) awayTick(s, dt);
    if (s.call && !s.call.done) {   // she has called: she keeps beside you, unhurried, then goes on her way
      if (s.hostile) { if (s.hp < s.maxHp || s.submitted || s.struck) s.call.done = true; continue; }
      if (s.call.id === 'raid') { s.call.done = true; continue; }
      if (alongside(s, s.call, dt)) { s.call.done = true; turnAway(s); }
      continue;
    }
    if (s.call || s.state !== 'none' || s.sinking) continue;
    if (s.special === 'regatta') { if (d < CALL_AT && !busy) { for (const q of G.traffic.ships) if (q.special === 'regatta') q.state = 'done'; } continue; }
    if ((s.crew && !s.crewDerelict) || s.special === 'market') {   // near enough to be answered: she comes alongside (the crews' own ways: raiders.js)
      if (!s.spoke && d < (s.crew === 'collectors' ? 62 : s.crew ? SPEAK_AT : CALL_AT) && !rt.dig && !G.fishing.active && (!s.hostile || parleys(s)) && (s.crew !== 'tollmen' || s.asked)) s.spoke = true;
      if (s.special === 'market' && s.spoke && !s.leaving && !s.passed && alongside(s, s.lie || (s.lie = {}), dt)) { s.passed = true; turnAway(s); }
      continue;
    }
    if (!plain(s)) continue;
    if (s.hostile) s.raider = true; else if (s.raider) { s.state = 'done'; continue; }   // one that has given up the chase does not wish you good morning
    if (s.hostile) { if (s.aware && d < RAIDER_AT && s.hp >= s.maxHp && !s.submitted) { s.call = { t: 0, said: true, near: true, ...demand(s) }; } continue; }
    if (s.mustDark == null) { s.mustDark = s.seed % 5 === 0 && tod.night > 0.6 && oilOn(); s.dark = s.mustDark; }   // now and then a ship at night with her lamp dry: seen late, and glad to be
    if (d > CALL_AT || busy) continue;
    if (!s.dark && s.roll >= hailChance(s)) { s.state = 'refused'; continue; }   // not everybody wants to talk, and it costs you no press to find out
    const c = pickCall(s, s.dark && state.oil > 30 ? 'light' : null); if (!c) { s.state = 'done'; continue; }
    startCall(s, c);
  }
}
export function startCall(s, c) {
  const S = G.ship; s.call = { t: 0, side: ((s.x - S.pos.x) * Math.cos(S.heading) + (s.z - S.pos.z) * Math.sin(S.heading)) >= 0 ? 1 : -1, ...c }; s.cruise = s.speed; s.state = 'open'; if (c.id === 'light') s.dark = true;
  if (c.plain) state.stats.hails++;
  if (c.plain) { mara('salute'); s.call.said = true; }   // (a salute is seen, not heard)
}
/** interact.js: the nearest ship with something to say yes to */
export function callInteract() {
  let best = null, bd = 1e9; const S = G.ship;
  for (const s of G.traffic.ships) { const c = s.call; if (!c || c.done || !c.near || s.sinking) continue; const d = Math.hypot(s.x - S.pos.x, s.z - S.pos.z); if (d < (s.hostile ? RAIDER_AT : ANSWER_AT) && d < bd) { bd = d; best = s; } }
  if (!best) return null;
  const c = best.call, short = c.cost > state.gold, gone = c.ok && !c.ok();
  if (!c.said && !gone) return { kind: 'call', key: 'talk' + best.id, s: best, prompt: '[E] Speak to her' };
  if (gone) { c.done = true; return null; }
  return { kind: 'call', key: 'call' + best.id, s: best, none: short, prompt: short ? `${c.do}: ${c.cost} gold. You have ${Math.floor(state.gold)}` : `[E] ${c.do}${c.cost ? ` for ${c.cost} gold` : ''}` };
}
export function answerCall(s) {
  const c = s.call; if (!c || c.done) return;
  if (!c.said) {   // the first E: she says what she came for, and waits a little longer for your answer
    c.said = true; c.chase = -TALK_T; state.stats.hails++; if (CALLS[c.id].once) state.story.callOnce[c.id] = 1; if (c.told) c.told();
    const say = typeof c.say === 'function' ? c.say() : c.say; speak(s, say, !!c.dark || (!!say && c.id === 'news' && say.includes('tomorrow'))); if (!c.do) { c.done = true; turnAway(s); }
    return;
  }
  if ((c.cost && state.gold < c.cost) || (c.ok && !c.ok())) return;
  c.done = true; if (c.cost && !c.own) state.gold -= c.cost;   // (own: trade.js takes the price itself)
  if (s.cruise) s.speed = s.cruise;
  if (G.audio) G.audio.play(c.cost ? 'buy' : 'ui', { vol: 0.5 }); if (c.cost) coins(-c.cost);
  c.act();
  if (!s.race && !s.hostile && c.id !== 'raid' && c.id !== 'way') turnAway(s);   // (shown the way, she sails there)
}
/** the schooner's race: no line and no marks, she shouts when it is over; who has made more way along the heading they set off on */
function raceTick(s, dt) {
  const R = s.race, S = G.ship; R.t += dt; s.speed = 8.6; s.heading += clamp(Math.atan2(Math.sin(R.hd - s.heading), Math.cos(R.hd - s.heading)), -0.5 * dt, 0.5 * dt);
  const run = (x, z, x0, z0) => (x - x0) * Math.sin(R.hd) - (z - z0) * Math.cos(R.hd), you = run(S.pos.x, S.pos.z, R.x, R.z), her = run(s.x, s.z, R.sx, R.sz);
  if (R.t < RACE_T && her - you < 90) return;
  s.race = null; s.speed = s.cruise || 7;
  if (you > her) { state.gold += STAKE; cheer(0.06); if (G.audio) G.audio.play('buy'); speak(s, 'There! ... Yes, all right. Yours. Something was the matter with my sails.'); coins(STAKE); }
  else { state.gold = Math.max(0, state.gold - STAKE); speak(s, 'There! Mine, I think. Leave it with the harbour master, Captain. A pleasure.'); coins(-STAKE); }
}
