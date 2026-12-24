// The six and their errands (src/seats.js has the words; owner, 2026-12-23: "build everything"). It replaces the patrons of 2026-11-28.
// On a harbour's board their row is "Talk"; what they say opens on the painted card, so nothing they say can be missed in a passing toast.
// Each errand is one the game already has (a catch, fruit, lost crates, a raider, a sighting) and takes one of the three commission places;
// the last is a parcel, paid for when it is taken, and the one who waited gives you a keepsake for the sea chest. When it is done their
// place is empty. Only on the map everyone sails (seed 1337): their harbours are fixed. Full game only.
import { state } from '../core/state.js';
import { G, rt } from '../core/runtime.js';
import { toast, $ } from '../ui/dom.js';
import { pxi } from '../pixelui.js';
import { hash2, mulberry32 } from '../util.js';
import { FISH } from '../fishing.js';
import { FRUIT_ORDER } from '../fruit.js';
import { makeCrates, repOf, questTitle } from '../jobs.js';
import { pierOf } from '../world.js';
import { chestAdd, chestDrop } from '../chest.js';
import { NAMED_SEED } from '../namedisles.js';
import { renderCard } from '../tabletop.js';
import { paintStill } from '../cavescene.js';
import '../seatart.js';
import { PEOPLE, personOf, prog, seatDone, LAST_DRAWING } from '../seats.js';

export const STEP_PAY = [40, 60, 95];   // gold for each step (more with the harbour's dread, below)
const descOf = (key) => { const [cx, cz] = key.split(',').map(Number); return G.world.desc(cx, cz); };
/** who lives at harbour d (nobody on any other map) */
export const personAt = (d) => (d && state.seed === NAMED_SEED ? PEOPLE.find((p) => p.at === d.id) || null : null);
/** how far they are, for their place by the pier (seatart.js seatSpot; world.gctx.seat): 0..3, or -1 on any other map */
export const seatStep = (id) => (state.seed !== NAMED_SEED ? -1 : (state.story && state.story.seats && state.story.seats[id] && state.story.seats[id].step) || 0);
const liveOf = (id) => (state.quests || []).find((q) => q.seat === id);

/** errand k as a commission (state.quests) */
export function stepQuest(p, k) {
  const d = descOf(p.at), st = p.steps[k], dk = d.dread || 0;
  const q = { id: `seat:${p.id}:${k}`, type: st.type, giverId: d.id, giverName: d.name, seat: p.id, step: k, reward: Math.round(STEP_PAY[k] * (1 + dk)) };
  const rng = mulberry32(hash2(d.seed || 1, 77 + k, 13));
  if (st.type === 'fish') {
    const pool = FISH.filter((f) => !f.night && !f.only && !f.at && dk >= f.min - 0.1 && dk <= f.max).sort((a, b) => a.price - b.price);
    const f = st.rare ? pool[pool.length - 1 - Math.floor(rng() * Math.min(3, pool.length))] : pool[Math.floor(rng() * Math.min(5, pool.length))];
    Object.assign(q, { species: f.id, n: st.n });
  } else if (st.type === 'fruit') Object.assign(q, { fruit: FRUIT_ORDER[Math.floor(rng() * FRUIT_ORDER.length)], n: st.n });
  else if (st.type === 'crates') {
    let c = null; for (let t = 0; t < 12 && !c; t++) c = makeCrates(G.world, d, mulberry32(hash2(d.seed || 1, 77 + k, 13 + t * 7)));   // another patch of water if the first has no room
    if (!c) return null; Object.assign(q, { crates: c.crates, center: c.center });
  } else if (st.type === 'bounty') Object.assign(q, { n: st.n });
  else if (st.type === 'spot') Object.assign(q, { what: st.what, n: st.n });
  else if (st.type === 'carry') { const to = descOf(p.to); Object.assign(q, { toId: to.id, toName: to.name, item: st.item, paid: q.reward, reward: 0, ...pierOf(to) }); }   // paid for when it is taken: nobody pays at the door
  return q;
}
const fill = (t, p) => t.replace(/\{to\}/g, descOf(p.to).name);

// ---------------------------------------------------------------- talking: the painted card over the harbour, a page at a time
/** pages: [{ text, art }]; choices: the last page's buttons [{ label, go }] (none: "Go on"). `isl`: the harbour the card goes back to */
function talk(title, pages, choices, isl) {
  const back = () => {
    G.closeModal(true); if (!isl) return;
    rt.harbourIsl = isl; G.frameVillage(isl.desc); G.openModal('harbour');
  };
  const page = (i) => {
    const pg = pages[i], end = i === pages.length - 1, cs = end && choices ? choices : [{ label: 'Go on' }];
    rt.cardNext = null; $('cardText').style.whiteSpace = '';
    renderCard({ icon: 'guest', whole: true, art: paintStill('seats', pg.art), title, text: pg.text, choices: cs }, (c) => {
      if (!end) { G.audio.play('ui', { vol: 0.3 }); page(i + 1); return; }
      if (c.go) c.go(); back();   // (the harbour is drawn anew as it opens)
    });
    rt.cardBusy = false;
  };
  G.openModal('card'); rt.cardAshore = !!isl; document.body.classList.toggle('ashore', !!isl); G.audio.play('card'); page(0);   // the harbour stays in view behind it
}

/** ui/harbour.js: this harbour's person, on the board */
export function seatRows(d) {
  const p = personAt(d); if (!p) return '';
  const s = prog(p.id);
  if (s.step >= 3) return `<div class="sec">${p.place}</div><small>${p.left}</small>`;
  const q = liveOf(p.id), sec = `<div class="sec">${s.met ? p.name.toUpperCase() : p.place}</div>`;
  if (q) return `${sec}<small>${q.type === 'carry' ? `Waiting to hear from ${q.toName}.` : `${questTitle(q, rt.dread)}, for ${p.name}.`}</small>`;
  return `${sec}<div class="qrow letter"><div><b>${pxi('guest')} ${p.job}</b></div><button data-seat="${p.id}">Talk</button></div>`;
}
export function bindSeatRows(pane, accept) {
  pane.querySelectorAll('[data-seat]').forEach((b) => b.addEventListener('click', () => {
    const p = personOf(b.dataset.seat), s = prog(p.id), q = stepQuest(p, s.step), isl = rt.harbourIsl; if (!q) return;
    const pages = [...(s.met ? [] : [{ text: p.meet, art: `${p.id}|${s.step}` }]), { text: fill(p.steps[s.step].ask, p), art: `${p.id}|${s.step}` }];
    s.met = 1;
    const full = (state.quests || []).length >= 3;
    talk(p.name.toUpperCase(), pages, full ? [{ label: 'Come back with a free hand (three errands)' }] : [
      { label: q.paid ? `Take it (${q.paid} gold, paid now)` : `Say yes (${q.reward} gold)`, go: () => {
        accept(q);
        if (q.paid && !s.paid) { s.paid = 1; state.gold += q.paid; }
      } },
      { label: 'Not now' }], isl);
  }));
}
/** ui/harbour.js handIn: an errand of theirs is done (at their harbour, or for the last at the door it went to) */
export function seatStepDone(q) {
  const p = q && personOf(q.seat); if (!p) return;
  const s = prog(p.id), k = q.step, last = k === 2, isl = rt.harbourIsl; s.step = Math.max(s.step, k + 1);
  const pages = p.steps[k].after.map((text, i) => ({ text, art: last ? `${p.id}|door|${i}` : `${p.id}|${k + 1}` }));
  if (p.remarkAt === k) pages.push({ text: p.remark, art: `${p.id}|${k + 1}` });
  if (last) {   // kept before anything is shown: closing the card early loses nothing
    const r = repOf(state, p.at); r.deliveries = (r.deliveries || 0) + 2;
    state.stats.patrons = (state.stats.patrons || 0) + 1;   // "stories seen to the end" (conduct.js)
    chestAdd(p.thing.id, '', true);
  }
  G.autosave();
  talk(last ? q.toName.toUpperCase() : p.name.toUpperCase(), pages, last ? [{ label: 'Go on', go: () => toast(`Into the sea chest: ${p.thing.name}.`, false, 5000) }] : null, isl);
}

// ---------------------------------------------------------------- heard elsewhere
/** what the harbour says of the work nobody is seen doing: once, some visit after the first errand (systems/interact.js) */
export function seatTell(d) {
  const p = personAt(d); if (!p) return null;
  const s = prog(p.id); if (s.told || s.step < 1 || s.step >= 3) return null;
  s.told = 1; return { ...p.tell, story: true };
}
/** Mara on the parcel, once, out at sea (never on the person). `free`: she is free to speak and nothing is near */
export function seatMara(free) {
  if (!free) return null;
  const q = (state.quests || []).find((x) => x.seat && x.type === 'carry' && !x.arrived); if (!q) return null;
  const s = prog(q.seat); if (s.mara) return null;
  s.mara = 1; return personOf(q.seat).mara;
}
/** The Last Errand: they take their own things back, and one drawing is left (systems/endgame.js) */
export function takeBackThings() { for (const p of PEOPLE) chestDrop(p.thing.id); chestAdd(LAST_DRAWING.id, '', true); }

/** dev (ui/devstudio.js) and tests: finish these people's errands, or all of them; none = nobody has been met */
export function devSeats(ids = PEOPLE.map((p) => p.id)) {
  state.quests = (state.quests || []).filter((q) => !q.seat);
  for (const p of PEOPLE) {
    if (ids.includes(p.id)) { Object.assign(prog(p.id), { met: 1, step: 3, told: 1, mara: 1, paid: 1 }); chestAdd(p.thing.id, '', true); }
    else { prog(p.id); state.story.seats[p.id] = { step: 0 }; chestDrop(p.thing.id); }
  }
  chestDrop(LAST_DRAWING.id);
}
export { seatDone };
