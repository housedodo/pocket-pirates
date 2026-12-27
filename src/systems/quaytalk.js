// What people say in a harbour (owner, 2026-12-24: "remove that someone talks to you when you dock the harbour, this will be repurposed so not too
// much text appears at one and blocks the fluidity of the game"). Tying up is silent: no box, no line over the picture. Whoever used to come down
// the pier sits in the tavern now, and speaks when you go in: one voice a day at most, as before, chosen the moment you walk in and not before, so
// nothing is lost by sailing on. Where there is no tavern to go into, the same voice is at the harbourmaster's desk. What is said to you because of
// something that happened (the bounty, a letter handed over, your boat washed up) waits at the desk (`heard`).
import { G, rt } from '../core/runtime.js';
import { state } from '../core/state.js';
import { isOpen } from '../gates.js';
import * as life from '../harbourlife.js';
import { pierWord } from './hutword.js';
import { pickGreeting, rollGreeting, renamedGreeting, portrait, speakerName } from '../greetings.js';
import { letterRumour, placeRumour } from './perrin.js';
import { friendLevel, repOf } from '../jobs.js';
import { customLine, maraAt } from '../customs.js';
import { regionAt } from '../regions.js';
import { sectorAt } from '../sectors.js';
import { boatStatus } from '../traffic.js';
import { isFestival, isLanternNight, isMarketDay } from './calendar.js';
import { talkative } from '../ui/dom.js';
import { seatTell } from './seats.js';
import { pilotSaying } from './passes.js';
import { rGreeting } from './rletters.js';
import { namedPier } from './namedplaces.js';
import { refuseAt } from './harbours.js';
import { tradeRumour } from './trade.js';
import { pierTalk } from './pierbook.js';
import { wreckRumour } from './wrecks.js';
import { havenOpen } from './foghaven.js';
import { leviathanTalk } from './leviathans.js';
import { vigilArrive, shunned, SHUT_SAY } from './vigil.js';
import { mendStage, thanksAt, thanksHeard, brokenSay } from './rebuild.js';

const ROLL_GREET_P = 0.35, ROLL_GREET_GAP = 3;   // E6: somebody speaks of a later throw about one time in three, and not two within three days

/** tying up (interact.js): nobody speaks yet */
export function dockQuiet(d) {
  vigilArrive(d);   // the Lantern vigil: came in dark? (systems/vigil.js)
  rt.quay = { id: d.id, say: undefined, heard: [], thanks: {} };
  if (state.story.demoEnd === 'pending' && state.hut && state.hut.rolls && state.hut.rolls.length) rt.quay.ends = true;
}
/** something somebody here has to tell you: { speaker, text } or plain words; it waits at the desk */
export function heard(text, speaker = 'harbourmaster') { if (rt.quay && text) rt.quay.heard.push({ text, speaker }); }
/** where the voice of the day sits */
const seat = (d) => (rt.backDoor === d.id ? 'market' : isOpen(state, 'tab', 'tavern') && havenOpen(d, 'tavern') && mendStage('tavern', d) === 2 ? 'tavern' : 'board');
const face = (s) => `<div class="hbtalk${s.dark ? ' dark' : ''}">${s.speaker ? `<img alt="" src="${portrait(s.speaker)}">` : ''}<p>${s.speaker ? `<b>${speakerName(s.speaker)}</b>` : ''}${s.slow ? '...' : s.text}</p></div>`;
/** ui/harbour.js: what is said to you as you look in at `tab`, as html (at most one voice) */
export function talkAt(d, tab) {
  const q = rt.quay; if (!q || q.id !== d.id) return '';
  if (shunned(d)) return face(SHUT_SAY);
  if (mendStage(tab, d) < 2) return face(brokenSay(d, tab));
  { const t = q.thanks[tab] || thanksAt(d, tab); if (t) { q.thanks[tab] = t; return face(t); } }
  if (tab === 'board' && q.heard.length) { turn(q); return face(q.heard[q.i || 0]).replace('class="hbtalk', 'data-turn class="hbtalk'); }
  if (tab !== seat(d)) return '';
  if (q.say === undefined) q.say = rt.backDoor === d.id ? placeRumour(state, d, state.time * 24, true) || tradeRumour(d) : voice(d);
  return q.say ? face(q.say) : '';
}
/** more than one thing to tell: each is said long enough to be read, then the next (the last stays); a click hurries it */
function turn(q) {
  const next = () => {
    clearTimeout(q.timer); q.timer = 0;
    if (rt.quay !== q || rt.modal !== 'harbour' || (q.i || 0) >= q.heard.length - 1) return;
    const el = document.querySelector('.hbtalk[data-turn]');
    if (el && el.offsetParent) { q.i = (q.i || 0) + 1; el.outerHTML = face(q.heard[q.i]).replace('class="hbtalk', 'data-turn class="hbtalk'); }
    turn(q);
  };
  const el = () => document.querySelector('.hbtalk[data-turn]');
  setTimeout(() => { const e = el(); if (e) e.onclick = next; }, 0);
  if (!q.timer && (q.i || 0) < q.heard.length - 1) q.timer = setTimeout(next, 2500 + String(q.heard[q.i || 0].text).length * 55);
}
/** has the harbour been left? (main.js, once a frame) */
export function quayTick() {
  const q = rt.quay; if (!q) return;
  if (rt.modal || rt.harbourIsl) { q.open = q.open || rt.modal === 'harbour'; return; }
  const [cx, cz] = q.id.split(',').map(Number), d = G.world.desc(cx, cz); rt.quay = null; if (!q.open) return;   // (they would not take your line)
  if (d && Object.keys(q.thanks).length) thanksHeard(d);
  if (d && G.laterOK()) { const mr = maraAt(state, d, cxOf(d, repOf(state, d.id))); if (mr) setTimeout(() => { if (!rt.modal) G.objectives.mate.aside(mr); }, 6000); }   // Mara on the place you have left, once per region, while the water is light (L-34)
  if (q.ends && state.story.demoEnd === 'pending') { state.story.demoEnd = 'done'; G.showDemoEnd(); }   // the throw is behind you and you have been ashore since: the die is back on the table
}
const cxOf = (d, rep) => { const hr = state.time * 24; return { region: regionAt(d.x, d.z, state.seed), hour: hr, night: hr >= 19 || hr < 5, dusk: hr >= 17 && hr < 20, evening: hr >= 17 || hr < 2, storm: G.weather.storm > 0.5, still: G.weather.storm < 0.3, fog: G.weather.fog > 0.4, lane: !!(rt.lane && rt.tNow - rt.lane.t < 90), job: !!state.job, dread: rt.dread, visits: rep.visits }; };
function voice(d) {
  const rep = repOf(state, d.id); let say = null;
  { const cur = G.objectives.current;
    say = pierWord(d, !!(cur && cur.id === 'gossip')); }   // the hut's way: certain while "Ask around" is open, now and then once the bottles talk (systems/hutword.js, T2)
  const g = state.greet, h = state.hut, told = state.story.rollSeen || 0, ending = state.story.demoEnd === 'pending', free = g.lastDay !== state.dayN || ending;   // one voice a day, wherever you dock
  if (!say && free && h && h.rolls.length > told) {   // someone already knows: always after the first throw, then now and then (E6: a chance, and not two within ROLL_GREET_GAP days)
    state.story.rollSeen = h.rolls.length;
    const last = state.story.rollGreetDay;
    if (told === 0 || ending || (Math.random() < ROLL_GREET_P && !(last != null && state.dayN - last < ROLL_GREET_GAP))) { state.story.rollGreetDay = state.dayN; say = rollGreeting(h.rolls[h.rolls.length - 1].n, state.time * 24, Math.random); if (ending) say.endsDemo = true; }
  }
  if (!say && ending && h && h.rolls.length) { say = rollGreeting(h.rolls[h.rolls.length - 1].n, state.time * 24, Math.random); say.endsDemo = true; state.story.rollSeen = h.rolls.length; }
  if (!say) say = letterRumour(state, G.objectives.pending ? null : G.objectives.current, d, state.time * 24);   // asking around for Perrin's letter (systems/perrin.js)
  if (!say && free) say = leviathanTalk(d);   // torn nets and flattened pots round a leviathan's harbour (systems/leviathans.js)
  if (!say && free) say = namedPier(d);   // Caravan Reef: the pier always has one rumour
  const cold = state.hut && state.hut.rolls && state.hut.rolls.length && friendLevel(rep) < 1 && refuseAt(d) != null;   // (a dying harbour talks to anyone)   // after the first throw, low standing: nobody tells you anything
  if (!say && free && !cold) say = placeRumour(state, d, state.time * 24);
  if (!say && free && G.laterOK()) say = seatTell(d);   // work nobody is seen doing (systems/seats.js)
  if (!say && free) say = pilotSaying(d);
  if (!say && free) say = rGreeting(d);   // lore connection C: when R. came through (rletters.js)   // how a way through is heard of (systems/passes.js, T4)   // asking around never runs out (T6 c, systems/perrin.js)
  if (!say && free && G.laterOK()) say = renamedGreeting(state, d, Math.random);   // a place that was not always called that (D3)
  if (!say && free && G.laterOK() && !state.story.lullRumour && sectorAt(d.x, d.z, state.seed).faction.id === 'free') { state.story.lullRumour = 1; say = { speaker: 'oldsalt', text: 'In the Cays they say the dark keeps quiet while somebody plays.', story: true }; }   // points at the Two Players (the gentle ending)
  if (!say && free && !state.story.tellGreet && G.lateTell() && Math.random() < 0.5) { state.story.tellGreet = 1; say = { speaker: 'harbourmaster', text: 'Captain. Just yourself again? I will put you down as one.', story: true }; }   // a tell: they greet only you
  if (!say && free && G.laterOK() && isOpen(state, 'tab', 'tavern') && Math.random() < 0.6 * talkative()) say = life.gossipAt(state, d);
  const cx = cxOf(d, rep);
  if (!say && free && G.laterOK() && rt.dread < 0.6 && Math.random() < 0.35 * talkative()) say = customLine(state, d, cx);   // a regional custom (customs.js, the lore bible)
  if (!say && free && G.laterOK() && rt.dread < 0.6 && Math.random() < talkative()) say = G.taleAt(d);
  if (!say && free && G.laterOK()) say = tradeRumour(d) || pierTalk(d, G.world);   // a good price, or what another quay of this water wants (trade.js, pierbook.js)
  if (!say && free && G.laterOK()) say = wreckRumour(G.world, d);   // a wreck in its water (wrecks.js)   // where a good price is this week (trade.js)
  if (!say && free && G.laterOK() && (g.day[d.id] == null || Math.random() < 0.3 * talkative())) say = pickGreeting({ hour: state.time * 24, weather: G.weather.label, dread: rt.dread, rnd: Math.random, custom: d.custom, event: isFestival(d) ? 'festival' : isMarketDay() ? 'market' : isLanternNight() ? 'lantern' : null, boat: (() => { const b = boatStatus(d, state.dayN, rt.dread, state.seed); return b.today === 'stayed' ? 'stayed' : b.yesterday === 'lost' ? 'lost' : null; })() });
  if (!say && free) { const tl = G.threads.harbourLine(d); if (tl) say = { speaker: 'fisher', text: tl, dark: true, story: true }; }
  if (say) { g.day[d.id] = state.dayN; g.lastDay = state.dayN; G.autosave(); }
  return say || null;
}
