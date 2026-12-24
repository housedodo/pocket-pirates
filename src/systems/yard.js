// Building the Gull's parts (owner, 2026-12-24: "instead of buying upgrades, the player needs resources and money to build upgrades").
// Each level of the sails, the lantern and the hull takes materials, some bought in one water and some gathered ashore (gather.js),
// brought to a shipwright, and a fee for the yard. A shipwright keeps what you leave with them (a pile per harbour), so a big part can
// be carried in over several trips. When it is all there the part is built at the bench (ui/bench.js). Your own yard (ownyard.js)
// asks no fee. State: state.story.yard = { store: { harbourId: { good: n } }, pin }. Numbers are here; the cards are ui/yardcards.js.
import { state } from '../core/state.js';
import { G } from '../core/runtime.js';
import { UPGRADES, MAX_LEVEL } from '../upgrades.js';
import { cargo } from './trade.js';
import { discount } from '../jobs.js';

export const RECIPES = {
  sails:   [{ wool: 3, coir: 1 }, { cloth: 3, wool: 2, coir: 2 }, { silk: 3, coir: 3, wool: 2 }],
  lantern: [{ brass: 1, glass: 1 }, { glass: 2, brass: 2, pitch: 1 }, { glass: 3, brass: 2, iron: 2 }],
  hull:    [{ timber: 3, pitch: 1 }, { timber: 3, iron: 3, pitch: 2 }, { hardwood: 4, iron: 4, pitch: 2 }],
};
export const FEE = [40, 110, 250];
/** where a material is to be had, in the captain's words (the log's orders page) */
export const WHERE = {
  wool: 'shear it: flocks on the green isles', coir: 'bought in the Free Cays, and on Tama', cloth: 'bought in Crown harbours',
  silk: 'bought in a Crown harbour that is thriving', brass: 'bought in Crown harbours', glass: 'bought in the Lantern Guild harbours',
  timber: 'fell a tree on a jungle isle, or buy it in the Free Cays', hardwood: 'fell the marked trees on the far jungle isles',
  pitch: 'tap the mangroves, or buy it on the Reef', iron: 'break it out of the rocky isles',
};

const S = () => state.story.yard || (state.story.yard = { store: {}, pin: null });
export const storeAt = (id) => S().store[id] || {};
export const pinned = () => S().pin;
export const pin = (part) => { S().pin = S().pin === part ? null : part; };
export const levelOf = (part) => state.upgrades[part] || 0;
/** what the next level of `part` takes, or null when there is nothing left to build */
export const recipe = (part) => (levelOf(part) < MAX_LEVEL ? RECIPES[part][levelOf(part)] : null);
/** of one material for one part: in the pile at `id` and aboard */
export const have = (good, id) => (storeAt(id)[good] || 0) + (cargo()[good] || 0);
export const complete = (part, id) => { const r = recipe(part); return !!r && Object.entries(r).every(([k, n]) => have(k, id) >= n); };
/** what of the next level is aboard and not yet in the pile at `id` */
export function toLeave(part, id) {
  const r = recipe(part); if (!r) return [];
  return Object.entries(r).map(([k, n]) => [k, Math.min(cargo()[k] || 0, Math.max(0, n - (storeAt(id)[k] || 0)))]).filter(([, n]) => n > 0);
}
export function leave(part, id) {
  const L = toLeave(part, id); if (!L.length) return 0;
  const pile = S().store[id] || (S().store[id] = {}), C = cargo();
  for (const [k, n] of L) { pile[k] = (pile[k] || 0) + n; C[k] -= n; if (C[k] <= 0) delete C[k]; }
  return L.reduce((a, [, n]) => a + n, 0);
}
export const fee = (part, rep) => (levelOf(part) < MAX_LEVEL ? Math.ceil(FEE[levelOf(part)] * discount(rep) * (G.costMul ? G.costMul() : 1)) : 0);
/** the bench is done: take the materials (the pile first), take the fee, fit the part */
export function finish(part, id, cost) {
  const r = recipe(part); if (!r || !complete(part, id) || state.gold < cost) return false;
  const pile = S().store[id] || {}, C = cargo();
  for (const [k, n] of Object.entries(r)) {
    const a = Math.min(n, pile[k] || 0); if (a) { pile[k] -= a; if (!pile[k]) delete pile[k]; }
    if (n - a > 0) { C[k] -= n - a; if (C[k] <= 0) delete C[k]; }
  }
  state.gold -= cost; state.upgrades[part] = levelOf(part) + 1;
  if (S().pin === part) S().pin = null;
  G.refreshMods();
  if (part === 'hull') state.hp = G.ship.mods.maxHp;
  return true;
}
/** is there anything that could be built or left here? (the sign's mark, ui/harbour.js) */
export const worthCalling = (id, rep) => UPGRADES.some((u) => toLeave(u.id, id).length || (complete(u.id, id) && state.gold >= fee(u.id, rep)));
