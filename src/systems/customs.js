// Customs and smuggling (owner, 2026-12-05: "do customs and smuggling"): the found spices (pepper, saffron, cloves, blue salt) are a
// decision at a Crown harbour. The Brotherhood buys them without a question. Full game only.
//   dock     laying alongside a Crown harbour with spice in the hold: the customs men come down the pier, and nothing in the hold can be
//            sold until you have answered them (the Customs house row on the harbourmaster's board)
//   declare  the duty is a third (DUTY) of what each crate fetches there that day; a clean line in the Crown's record
//   say none a search at SEARCH_P (more with a black line in the record): if it finds spice, all of it is taken, a fine is paid
//            (FINE), a black line is written and the Crown thinks the less of you; if not, the spice sells untaxed
//   reef     the Brotherhood pay a fifth more for spice and write nothing down
// Kept in state.story.customs = { id, day, st: 'pending' | 'declared' | 'slipped' | 'seized' }, one harbour and one day at a time.
import { state } from '../core/state.js';
import { toast } from '../ui/dom.js';
import { pxi } from '../pixelui.js';
import { cargo, GOODS, tradeOn } from './trade.js';
import { crownRec, crownLine } from '../regions.js';
import { mark } from './standing.js';

const DEMO = () => typeof window !== 'undefined' && window.__BUILD === 'demo';
export const DUTY = 0.3, SEARCH_P = 0.25, SEARCH_P_BLACK = 0.45, FINE = 40, BROTHERHOOD = 1.2;
const S = () => state.story.customs || (state.story.customs = {});
export const customsOn = (d) => !DEMO() && !!d && d.region === 'crown' && d.type === 'harbour' && tradeOn(d);
const here = (d) => S().id === d.id && S().day === state.dayN;
const spiceAboard = () => Object.keys(cargo()).filter((g) => GOODS[g] && GOODS[g].found && cargo()[g] > 0);
export const customsPending = (d) => customsOn(d) && here(d) && S().st === 'pending';
/** interact.js on docking: with spice aboard, the customs men come down the pier (once a day at a harbour) */
export function customsDock(d) {
  if (!customsOn(d) || !spiceAboard().length || here(d)) return;
  state.story.customs = { id: d.id, day: state.dayN, st: 'pending' };
  setTimeout(() => toast('Two men from the customs house are coming down the pier, one with a book, one with a lantern in daylight.', false, 6500), 1200);
}
/** what a crate of spice fetches here, against its plain price: the duty, nothing, or the Brotherhood's premium */
export function spiceMult(d, good) {
  if (DEMO() || !d || !GOODS[good] || !GOODS[good].found) return 1;
  if (d.region === 'reef') return BROTHERHOOD;
  if (customsOn(d) && here(d)) return S().st === 'declared' ? 1 - DUTY : 1;
  return 1;
}
export function customsRows(d) {
  if (!customsPending(d)) return '';
  const names = spiceAboard().map((g) => GOODS[g].one).join(', ');
  return `<div class="sec">THE CUSTOMS HOUSE</div><small>They have seen the hold. Nothing aboard is sold until they have had their answer.</small>`
    + `<div class="qrow letter"><div><b>${pxi('letter')} Declare the ${names}</b><br><small>a third of what it fetches here goes to the Crown; a clean line in their book</small></div><button data-hb="cu_declare">Declare</button></div>`
    + `<div class="qrow letter"><div><b>${pxi('skull')} Say nothing</b><br><small>they may look, or they may not; if they find it, they keep it, and there is a fine</small></div><button data-hb="cu_slip">Say nothing</button></div>`;
}
/** bindHarbourRows: true if the click was the customs'. rerender is called by the caller */
export function customsAct(d, k) {
  if (k !== 'cu_declare' && k !== 'cu_slip') return false;
  if (!customsPending(d)) return true;
  if (k === 'cu_declare') { S().st = 'declared'; crownLine(state, 'clean'); toast('The clerk weighs a crate in his hand, writes, and names the duty. It is not a lie. He does not smile.', false, 6000); return true; }
  const p = crownRec(state).black > 0 ? SEARCH_P_BLACK : SEARCH_P;
  if (Math.random() < p) {
    const lost = spiceAboard(); let n = 0; for (const g of lost) { n += cargo()[g]; delete cargo()[g]; }
    const fine = Math.min(FINE, state.gold); state.gold -= fine; S().st = 'seized'; crownLine(state, 'black'); mark('crown', -2);
    toast(`They lift the hatch, count ${n} ${n === 1 ? 'crate' : 'crates'} and take all of it. A fine of ${fine} gold, and a line in the book that you will not like.`, true, 8000);
  } else {
    S().st = 'slipped';
    toast('The man with the lantern looks at the hold, and at you, and writes nothing. They go back up the pier.', false, 6000);
  }
  return true;
}
/** traffic.js: a Crown customs cutter has come alongside at sea. With spice aboard that was not declared in a Crown harbour today, she may
 *  take it (a smaller chance than ashore); returns the line to show, or null (nothing found, or no spice) */
export const SEA_SEARCH_P = 0.4;
export function customsAtSea() {
  if (DEMO()) return null;
  const lost = spiceAboard(); if (!lost.length) return null;
  if (Math.random() >= SEA_SEARCH_P) return null;
  let n = 0; for (const g of lost) { n += cargo()[g]; delete cargo()[g]; }
  const fine = Math.min(FINE, state.gold); state.gold -= fine; crownLine(state, 'black'); mark('crown', -2);
  return `A customs cutter comes alongside, lifts the hatch and takes ${n} ${n === 1 ? 'crate' : 'crates'}. A fine of ${fine} gold, and a black line in the Crown's book.`;
}
