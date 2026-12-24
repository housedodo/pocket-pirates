// The choices of the four named crews and the floating market, and how likely an ordinary ship is to speak to you (hailChance; what she says is
// systems/calls.js).
import { clamp, mulberry32 } from '../util.js';
import { friendLevel, FRUITS, sellable } from '../jobs.js';
import { state } from '../core/state.js';
import { rt, G } from '../core/runtime.js';
import { $, toast } from './dom.js';
import { pxi } from '../pixelui.js';
import { crewOffers, crewOffer, crewLine } from '../systems/raiders.js';

export let hailChance;   // set by the init function(s) below, at the point in boot where main.js had them

// ---------------------------------------------------------------- hailing other ships
export function localStanding(x, z) {
  let max = 0, sum = 0;
  for (const [id, r] of Object.entries(state.rep)) {
    const [cx, cz] = id.split(',').map(Number), d = G.world.desc(cx, cz);
    if (!d || Math.hypot(d.x - x, d.z - z) > 450) continue;
    const l = friendLevel(r); max = Math.max(max, l); sum += l;
  }
  return { max, sum };
}
export const REFUSALS = ['The crew glances at you and looks away.', 'A sailor waves you off. They are not in the mood.', 'The captain pretends not to hear you.', 'They hoist a little more sail and leave you behind.'];
/** E on a named crew or the floating market: their choices. (An ordinary ship calls out by herself: systems/calls.js) */
export function hailShip(sh) {
  state.stats.hails++;
  if (sh.mode === 'ghost') { sh.state = 'done'; toast('Your hail comes back as your own voice, from a very long way off.', true, 6000); return; }
  if (sh.crew) sh.offers = null; else sh.state = 'open';   // what she wants now (systems/raiders.js)
  const m = G.objectives && G.objectives.mate; if (m) { m.queue = m.queue.filter((q) => q.call !== sh.id); if (m.cur && m.cur.call === sh.id) { m.cur = null; m.el.style.display = 'none'; document.body.classList.remove('mate-on'); } }   // the strip lies where the speech box is
  rt.tradeShip = sh; G.openModal('ship');
}
export function shipOffers(sh) {
  if (sh.crew) return crewOffers(sh);
  return sh.offers || (sh.offers = [
    { id: 'sellall', label: 'Sell your catch aboard', cost: 0, desc: 'fish and fruit fetch a third more than ashore', used: false },
    { id: 'mchart', label: 'A hand-drawn chart', cost: 25, desc: 'the islands round here, as the traders know them', used: false },
    { id: 'oddment', label: 'An oddment from the back', cost: 12, desc: 'nobody remembers where it came from', used: false },
  ]);
}
// First they speak, then you choose (since 2026-12-24 they speak as they come close, and E opens the choices at once: systems/calls.js) (owner, 2026-11-26: "just like how Mara or a passenger would talk... first a conversation, then the
// options appear at the bottom while the game is visible"): their words go through Mara's speech box under their own name, the game
// running; when they have said it, the choices come up as a strip across the foot of the screen.
function spoken(t) {   // only what they say (owner, 2026-11-26): the words inside the quotes, without the narration round them
  const m = t.match(/["\u201c]([^"\u201d]+)["\u201d]/g); return m ? m.map((q) => q.slice(1, -1)).join(' ') : t;
}
/** what they say as they come close (systems/calls.js) */
export const crewSpeaks = (sh) => (sh.crew ? spoken(crewLine(sh)) : 'Everything must go. Everything always goes. Come aboard, Captain.');
export function renderShipTrade() {
  const sh = rt.tradeShip;
  $('shName').textContent = sh.name;
  $('shLine').textContent = sh.crew ? crewLine(sh) : '';
  $('shGold').textContent = state.gold;
  // the choices (owner, 2026-11-26): two or three, never more; what cannot be done is not shown; a price only where something is paid
  const all = shipOffers(sh).map((o, i) => ({ o, i })).filter(({ o }) => !o.used && !o.hidden);
  { const h = shipOffers(sh).findIndex((o) => o.hidden && !o.used); rt.shRefuse = h >= 0 ? h : null; }   // closing a pay-only hail is refusing it
  const shown = all.length > 3 ? [...all.slice(0, 2), all[all.length - 1]] : all;
  $('shList').innerHTML = shown.map(({ o, i }, k) => { const short = o.cost > state.gold;
    return `<button class="ch${o.must ? ' must' : ''}" data-i="${i}" ${short ? 'disabled' : ''}><span class="k">${k + 1}</span><span class="lb">${o.label}<small>${short ? `you have ${state.gold} of ${o.cost}` : o.desc}</small></span>${o.cost ? `<span class="cost">${pxi('coin')}${o.cost}</span>` : ''}</button>`; }).join('');
  $('shList').querySelectorAll('button').forEach((b) => b.addEventListener('click', () => doOffer(parseInt(b.dataset.i, 10))));
  $('shipmodal').classList.toggle('dark', sh.crew === 'collectors' || rt.dread > 0.5);
  $('shClose').textContent = shown.length === 1 && shown[0].o.must ? 'Refuse anyway' : 'Wave goodbye';
}
G.shipOffer = (i) => doOffer(i);
export function doOffer(i) {
  const sh = rt.tradeShip, o = shipOffers(sh)[i];
  if (!o || o.used || state.gold < o.cost) return;
  const rng = mulberry32(sh.seed + 77 + i);
  if (o.id === 'defy') { G.closeModal(); toast('You hoist your colours. Fire when ready (Space).'); return; }
  if (sh.crew && crewOffer(sh, o)) { state.gold -= o.cost; o.used = true; if (sh.round2) { sh.round2 = false; toast(spoken(crewLine(sh)), false, 4500); renderShipTrade(); return; }   // the Widow's second choice, same screen (raiders.js)
    if (sh.state === 'none') sh.offers = null; if (rt.modal === 'ship') G.closeModal(); return; }   // a named ship's meeting ends with the choice (audit 2026-11-26: one paid toll could then be refused)
  if (o.id === 'sellall') {
    const sale = sellable(state);   // what an errand in hand needs stays aboard (G-08)
    const fish = sale.fish.reduce((a, f) => a + f.value, 0) * 0.7, fruit = Object.entries(sale.fruit).reduce((a, [f, n]) => a + FRUITS[f].price * n, 0) * 0.7, v = Math.round((fish + fruit) * 1.33);
    if (!v) { toast('Nothing in the hold to sell. They are very polite about it.'); return; }
    state.gold += v; state.catch = sale.fishLeft; state.fruit = { ...sale.fruitLeft }; toast(`Sold your hold aboard the market for ${v} gold.`); G.audio.play('buy');
  } else if (o.id === 'mchart') {
    const k = G.revealAround(sh.x, sh.z); toast(k ? `A hand-drawn chart: ${k} island${k > 1 ? 's' : ''} added to your map.` : 'You know these waters already. It is a lovely drawing.', false, 6000);
  } else if (o.id === 'oddment') {
    const odd = ['a brass button that is always cold', 'a spoon with a second, smaller bowl', 'a map of a room you have not been in', 'a bell the size of a thumb. It rings when nobody touches it'];
    const it = odd[Math.floor(rng() * odd.length)]; state.loot.push({ name: `From the floating market: ${it}`, value: 0, dark: false }); toast(`An oddment: ${it}.`, false, 6000);
  }
  state.gold -= o.cost; o.used = true;
  renderShipTrade();
}

/** boot code that ran at this point in main.js; main.js calls it in the same place */
export function initShipTrade() {
  hailChance = (sh) => { const st = localStanding(sh.x, sh.z); return clamp(0.62 + 0.1 * st.max + 0.02 * Math.min(6, st.sum) + sh.faction.mood, 0.45, 0.95); };
}
