// The people for Haven Hesk (owner, 2026-12-24: "the crew will be specific for Haven Hesk, only after that quest starts you can ask
// people to help out"; "let the six specialists be from each region, i will decide how you encounter them"). Nobody signs on to sail.
// Two kinds of people go to Hesk, both only once the captain has met Hesper:
//   volunteers   one from a harbour that is willing (known there, or mended, or fed). Carried there, two at a time, and left to rebuild
//                (systems/foghaven.js). state.story.vol = { aboard: [{ name, from }], gave: { harbourId: day } }
//   specialists  six, one from each region. Each settles at Hesk and does one thing for the ship there (state.story.hands[id] = { day }).
// HOW A SPECIALIST IS MET IS NOT DECIDED (the owner's). `canMeet` below is a stand-in: asked on the board of any harbour of their water.
// Replace that one function when it is decided. Names and lines are drafts.
import { chip, voice, quoted, nope } from '../ui/tell.js';
import { state } from '../core/state.js';
import { G } from '../core/runtime.js';
import { pxi } from '../pixelui.js';
import { hash2 } from '../util.js';
import { friendLevel, repOf } from '../jobs.js';
import { stores } from './voyage.js';

export const HANDS = {
  gobetween: { name: 'Nell Wick', job: 'go-between', where: 'home', text: 'brings word from harbours that will not talk to you',
    hello: '"My uncle keeps the light at the Rock. People talk to me. I will sit at the light and listen."' },
  spicer: { name: 'Old Tansy', job: 'herbalist', where: 'free', text: 'teaches you to know spice from the water',
    hello: '"A garden that has to be made again from nothing. I have not had one of those in years."' },
  trader: { name: 'Odile Marr', job: 'trader', where: 'crown', text: 'a better price on every crate at Hesk\'s market',
    hello: '"A market with no prices yet. I will set them, and I will set them kindly. To you."' },
  gunner: { name: 'Bram Coyle', job: 'gunner', where: 'reef', text: 'casts shot and chain shot for you',
    hello: '"I am done with chasing. I will pour shot, and you will do the running."' },
  pilot: { name: 'Juno Cray', job: 'pilot', where: 'lantern', text: 'teaches you the banks, so the Gull edges further in',
    hello: '"In that fog somebody has to know where the bottom is."' },
  diver: { name: 'Teodor Sill', job: 'diver', where: 'drowned', text: 'refits the bell: half again as much air',
    hello: '"I know what is under quiet water. I would like to live beside some that has nothing in it."' },
};
// one more line each, after a while at Hesk (owner, 2026-11-28: "the hands have one line each and are never heard again")
export const LATER_DAYS = 8;
const LATER = {
  gunner: '"The moulds are cold in the mornings now. Cold right through. In this heat."',
  trader: '"Prices are good everywhere. Too good. Nobody haggles any more. They just hand it over."',
  spicer: '"What I planted all grows facing the sea. I pick from the other side."',
  pilot: '"The soundings agree with the chart now. They never used to. I liked it better when they argued."',
  diver: '"Last time I checked your bell something knocked on it. It was on the quay."',
  gobetween: '"They talk to me less now as well. They look at where you were, then at me, and stop."',
};
export const SHOT_DAYS = 3, SHOT_N = 8, CHAIN_N = 4;

const H = () => state.story.hands || (state.story.hands = {});
const vol = () => { const v = state.story.vol || (state.story.vol = {}); v.aboard || (v.aboard = []); v.gave || (v.gave = {}); return v; };
/** has this specialist settled at Haven Hesk? */
export const settled = (id) => !!H()[id];
export const settledAll = () => Object.keys(HANDS).filter(settled);
export const volunteers = () => vol().aboard;
export const VOL_MAX = 2;
/** the quest: you have met Hesper, and the harbour is not lost or already full */
export const questOn = () => { const f = state.story.fogh; return !!(f && f.met && !f.gone); };

/** STAND-IN until the owner decides how each is met: asked on any board in their water, once Hesper has been met */
export const canMeet = (id, d) => questOn() && !settled(id) && d.type === 'harbour' && !d.fogHaven && (HANDS[id].where === 'home' ? d.id === '0,-1' : d.region === HANDS[id].where);

const NAMES = ['Tobiah', 'Quint', 'Sabela', 'Ojo', 'Marisol', 'Hendrik', 'Little Fen', 'Ada Brine', 'Corvo', 'Wren', 'Old Ibbs', 'Salt Annie', 'Gus', 'Petra', 'Lio'];
const nameAt = (d) => NAMES[Math.abs(hash2(d.seed, 61, 17)) % NAMES.length];
/** somebody at harbour d who could be asked: { name, willing } or null. One per harbour. */
export function volunteerAt(d) {
  if (!questOn() || !d || d.type !== 'harbour' || d.fogHaven || d.services || vol().gave[d.id] != null || vol().aboard.some((v) => v.from === d.id)) return null;
  const r = repOf(state, d.id);
  return { name: nameAt(d), willing: friendLevel(r) >= 1 || (r.helped || 0) > 0 };
}
export const FEED_DAYS = 2;

/** the harbourmaster's board (systems/harbours.js harbourRows) */
export function peopleRows(d) {
  let html = '';
  const v = volunteerAt(d), full = vol().aboard.length >= VOL_MAX;
  if (v) {
    const fed = stores().food >= FEED_DAYS;
    html += `<div class="sec">FOR HAVEN HESK</div><div class="qrow"><div><b>${pxi('talk')} ${v.name}</b><br><small>${v.willing ? '"Hesk? My gran was from there. I will get my bag."' : `"Not on an empty stomach." · two days of food`}</small></div><button data-hb="vol" ${!full && (v.willing || fed) ? '' : 'disabled'}>${full ? 'No room' : 'Take aboard'}</button></div>`;
  }
  for (const [id, h] of Object.entries(HANDS)) {
    if (!canMeet(id, d)) continue;
    html += `<div class="sec">FOR HAVEN HESK</div><div class="qrow letter"><div><b>${pxi('talk')} ${h.name}, ${h.job}</b><br><small>${h.text}</small></div><button data-hb="sp_${id}">Ask</button></div>`;
  }
  return html;
}
export function peopleAct(d, k) {
  if (k === 'vol') {
    const v = volunteerAt(d); if (!v || vol().aboard.length >= VOL_MAX) return true;
    if (!v.willing) { if (stores().food < FEED_DAYS) { nope('crate'); return true; } stores().food -= FEED_DAYS; }
    vol().aboard.push({ name: v.name, from: d.id }); G.audio.play('buy'); chip('crew', v.name);
    return true;
  }
  if (k.startsWith('sp_')) {
    const id = k.slice(3), h = HANDS[id]; if (!h || !canMeet(id, d)) return true;
    H()[id] = { day: state.dayN }; G.audio.play('buy'); voice(h.name, quoted(h.hello) || h.hello);
    return true;
  }
  return false;
}
/** systems/foghaven.js: one volunteer steps ashore at Hesk; returns their name or null */
export function landVolunteer() {
  const v = vol().aboard.shift(); if (!v) return null;
  vol().gave[v.from] = state.dayN || 0;
  return v.name;
}
/** the thread that takes somebody down to the water (thread_mods.js): a volunteer aboard, or null */
export function loseVolunteer() {
  const v = vol().aboard.pop(); if (!v) return null;
  vol().gave[v.from] = state.dayN || 0; return v.name;
}

// ---- at Haven Hesk
/** Bram's moulds: a row under Hesper's (systems/foghaven.js havenRows) */
export function workshopRows() {
  if (!settled('gunner')) return '';
  const e = H().gunner, ready = e.shot == null || state.dayN - e.shot >= SHOT_DAYS;
  return `<div class="qrow"><div><b>${pxi('ball')} ${HANDS.gunner.name}'s shot</b><br><small>${ready ? `${SHOT_N} round and ${CHAIN_N} chain, poured and waiting` : 'the moulds are still cooling'}</small></div><button data-hb="fh_shot" ${ready ? '' : 'disabled'}>Take</button></div>`;
}
export function workshopAct() {
  const e = H().gunner; if (!e || (e.shot != null && state.dayN - e.shot < SHOT_DAYS)) return true;
  e.shot = state.dayN; state.ammo += SHOT_N; state.story.chain = (state.story.chain || 0) + CHAIN_N; G.audio.play('buy'); chip('ball', `+${SHOT_N}`); chip('chain', `+${CHAIN_N}`);
  return true;
}
/** tying up at Hesk (systems/interact.js): what the settled ones have to say, once each */
export function handLater() {
  for (const id of settledAll()) { const h = H()[id]; if (h.said || (state.dayN || 0) - (h.day || 0) < LATER_DAYS) continue; h.said = true; return `${HANDS[id].name}: ${LATER[id]}`; }
  return null;
}
