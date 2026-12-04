// The still (owner, 2026-12-05: "do a still"): a copper still in a shed on Tama's quay, bought once, then run by hand. A batch is a cask
// of Reef rum and six fruit, left two days; it comes back as two crates of fruit rum, a fine good that every harbour pays well for. It
// links the Reef (rum) and the fruit waters, and gives the home port something to come back to. Full game only; Tama's harbour only.
// Kept in state.story.still = { built: dayN, batch: { ready: day clock } | null }. The shed itself has no model yet (design's).
import { state } from '../core/state.js';
import { toast } from '../ui/dom.js';
import { G } from '../core/runtime.js';
import { pxi } from '../pixelui.js';
import { cargo, carried, room, GOODS } from './trade.js';
import { sellable } from '../jobs.js';

const DEMO = () => typeof window !== 'undefined' && window.__BUILD === 'demo';
export const STILL_HARBOUR = '0,-1', COST = 2200, NEED = { coir: 3, glass: 2 }, RUM = 1, FRUIT = 6, DAYS = 2, YIELD = 2;
const S = () => state.story.still || (state.story.still = { built: null, batch: null });
const today = () => (state.dayN || 0) + (state.time || 0);
const spare = () => Object.values(sellable(state).fruit).reduce((a, b) => a + b, 0);
const has = (n) => Object.entries(n).every(([g, k]) => (cargo()[g] || 0) >= k);
const words = (n) => Object.entries(n).map(([g, k]) => `${k} ${GOODS[g].one} (${cargo()[g] || 0})`).join(', ');
export const stillOn = (d) => !DEMO() && !!d && d.id === STILL_HARBOUR;
export function stillRows(d) {
  if (!stillOn(d)) return '';
  const s = S(); let html = '<div class="sec">THE STILL</div>';
  if (s.built == null) {
    const ok = state.gold >= COST && has(NEED);
    return html + `<div class="qrow letter"><div><b>${pxi('crate')} A copper still for the quay shed</b><br><small>the old rope-walk man has one in pieces behind his shop · ${COST} gold, ${words(NEED)}</small></div><button data-hb="still_build" ${ok ? '' : 'disabled'}>Build</button></div>`;
  }
  if (s.batch) {
    const left = s.batch.ready - today();
    if (left > 0) return html + `<div class="qrow"><div><b>${pxi('crate')} A batch is on</b><br><small>it drips. ${Math.ceil(left) <= 1 ? 'Not long now.' : 'It wants another ' + Math.ceil(left) + ' days.'}</small></div></div>`;
    const free = room() - carried();
    return html + `<div class="qrow"><div><b>${pxi('crate')} The batch is ready</b><br><small>${s.batch.left || YIELD} crates of fruit rum${free < (s.batch.left || YIELD) ? ' · the hold has room for ' + Math.max(0, free) : ''}</small></div><button data-hb="still_take" ${free > 0 ? '' : 'disabled'}>Collect</button></div>`;
  }
  const ok = (cargo().rum || 0) >= RUM && spare() >= FRUIT;
  return html + `<div class="qrow"><div><b>${pxi('crate')} Start a batch</b><br><small>${RUM} cask of rum (${cargo().rum || 0}) and ${FRUIT} fruit, any kind, not promised to an errand (${spare()}) · two days, ${YIELD} crates of fruit rum</small></div><button data-hb="still_run" ${ok ? '' : 'disabled'}>Start</button></div>`;
}
export function stillAct(d, k) {
  if (!k.startsWith('still_')) return false;
  if (!stillOn(d)) return true;
  const s = S();
  if (k === 'still_build' && s.built == null && state.gold >= COST && has(NEED)) {
    state.gold -= COST; for (const [g, n] of Object.entries(NEED)) { cargo()[g] -= n; if (cargo()[g] <= 0) delete cargo()[g]; }
    s.built = state.dayN || 0; toast('Three men and a cart. By dusk the shed smells of hot copper and old fruit. Nobody asks you to taste anything yet.', false, 7000); if (G.audio) G.audio.play('buy');
  } else if (k === 'still_run' && s.built != null && !s.batch && (cargo().rum || 0) >= RUM && spare() >= FRUIT) {
    cargo().rum -= RUM; if (cargo().rum <= 0) delete cargo().rum;
    let n = FRUIT; const sp = sellable(state).fruit;
    for (const f of Object.keys(sp).sort((a, b) => sp[b] - sp[a])) while (n > 0 && sp[f] > 0) { sp[f]--; state.fruit[f]--; if (state.fruit[f] <= 0) delete state.fruit[f]; n--; }
    s.batch = { ready: today() + DAYS }; toast('The mash goes in, the fire goes under, and the first drops tick into the pan.', false, 5000); if (G.audio) G.audio.play('buy');
  } else if (k === 'still_take' && s.batch && s.batch.ready <= today()) {
    const out = s.batch.left || YIELD, n = Math.min(out, room() - carried()); if (n <= 0) return true;
    cargo().fruitrum = (cargo().fruitrum || 0) + n; s.batch = n < out ? { ready: 0, left: out - n } : null;   // what does not fit stays in the pan
    toast(n === YIELD ? 'Two crates, stoppered with wax. The shed smells of the whole Reef and the whole Cays at once.' : 'The crates are stoppered with wax. What does not fit waits in the shed.', false, 6000); if (G.audio) G.audio.play('treasure');
  }
  return true;
}
