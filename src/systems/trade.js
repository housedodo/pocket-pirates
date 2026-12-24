// Trade runs (owner, 2026-11-23, "do 7"): each water makes one thing cheaply and wants another dearly, and the prices drift by the week.
// Bought and sold at a harbour's market, a crate at a time, carried in the hold (room: HOLD + more with a better hull). Word of a good
// price is heard on the pier (`tradeRumour`), never shown on the chart. The Drowned take no coin (their market is its own) and Tama
// trades like anywhere. Full game only. Numbers are here; the market rows are in ui/harbour.js.
//
// Wanted (owner, 2026-12-04; adapted 2026-12-24): each harbour wants two goods and pays more for them, its water's want (WANT_MUL) and one
// of its own (WANT2_MUL). The pier book (systems/pierbook.js) keeps a sketch of the wants you have learned.
import { state } from '../core/state.js';
import { hash2, mulberry32 } from '../util.js';
import { priceLean } from './harbourtime.js';

export const GOODS = {
  // part: a building material for the Gull (systems/yard.js, 2026-12-24): sold only in its own water, so it has to be fetched
  cloth: { name: 'Bolts of cloth', one: 'cloth', from: 'crown', base: 22, part: true },
  coir:  { name: 'Coir rope', one: 'coir rope', from: 'free', base: 18, part: true, also: 'home' },
  brass: { name: 'Brass fittings', one: 'brass fittings', from: 'crown', base: 30, part: true },
  silk:  { name: 'Storm silk', one: 'storm silk', from: 'crown', base: 60, luxury: true, part: true },
  pitch: { name: 'Pitch', one: 'pitch', from: 'reef', base: 20, part: true },
  // gathered ashore (systems/gather.js), never sold at a market
  wool:     { name: 'Wool', one: 'wool', found: true, gathered: true, base: 12, wanted: ['crown'] },
  iron:     { name: 'Iron', one: 'iron', found: true, gathered: true, base: 14, wanted: ['reef'] },
  hardwood: { name: 'Hardwood', one: 'hardwood', found: true, gathered: true, base: 24, wanted: ['crown'] },
  timber: { name: 'Timber', one: 'timber', from: 'free', base: 16 },   // what a broken harbour is mended with (systems/rebuild.js, 2026-12-24)
  // spices (owner, 2026-11-24: "spices are only available in specific spots"): never sold at a market, only found (systems/spice.js);
  // wanted dear in their waters, and the Guild pays well for any
  pepper:   { name: 'Pepper', one: 'pepper', found: true, base: 46, wanted: ['crown', 'lantern'] },
  saffron:  { name: 'Saffron', one: 'saffron', found: true, base: 70, wanted: ['crown'] },
  clove:    { name: 'Cloves', one: 'cloves', found: true, base: 52, wanted: ['reef', 'lantern'] },
  bluesalt: { name: 'Blue salt', one: 'blue salt', found: true, base: 90, wanted: ['crown', 'free', 'reef', 'lantern', 'home'] },
  rum:   { name: 'Casks of rum', one: 'rum', from: 'reef', base: 20 },
  // fine goods (owner, 2026-11-25: "special ones when the harbour is thriving"): sold only by a thriving harbour of their water (FEEL.luxury),
  // and wanted dear everywhere else: a reason to keep a harbour well
  silver:  { name: 'Crown silver plate', one: 'silver plate', from: 'crown', base: 62, luxury: true },
  tobacco: { name: 'Cays tobacco', one: 'tobacco', from: 'free', base: 40, luxury: true },
  powder:  { name: 'Reef powder', one: 'powder', from: 'reef', base: 46, luxury: true },
  candles: { name: 'Guild candles', one: 'candles', from: 'lantern', base: 34, luxury: true },
  linen:   { name: 'Tama linen', one: 'linen', from: 'home', base: 30, luxury: true },
  fruitrum: { name: 'Fruit rum', one: 'fruit rum', crafted: true, base: 55 },   // made at Tama's still (systems/still.js): never on a shelf, sold at a good price in every water
  glass: { name: 'Lamp glass', one: 'glass', from: 'lantern', base: 24, part: true },
  salt:  { name: 'Salt', one: 'salt', from: 'home', base: 14 },
};
export const WANTS = { crown: 'coir', free: 'cloth', reef: 'salt', lantern: 'rum', home: 'glass' };
export const STAPLES = ['cloth', 'coir', 'rum', 'glass', 'salt'];   // the five plain goods that shelves and wants are drawn from
export const MADE_MUL = 0.55, WANT_MUL = 1.75, WANT2_MUL = 1.4, DRIFT = 0.22, SELL_CUT = 0.9;   // made here: cheap; brought in: about fair; wanted here: dear; the weekly drift; what you get back of a price
export const HOLD = 4, HOLD_HULL = 2;     // crates the hold takes, and more per hull level
export const RUMOUR_P = 0.3;

/** does a market of this water, as it is (FEEL), have `k` to sell? */
export function sold(k, region, FL, chartered) {
  const g = GOODS[k]; if (g.found || g.crafted || FL.noBuy) return false;   // (fruit rum is made, never sold to you)
  if (g.luxury) return (FL.luxury || chartered) && g.from === region;
  if (g.part) return g.from === region || g.also === region;
  return FL.made || g.from !== region;   // a dying harbour has nothing of its own to sell; a thriving one has its fine goods
}
export const tradeOn = (d) => d && d.region !== 'drowned';
const idHash = (s) => { let h = 2166136261; for (const c of s) h = Math.imul(h ^ c.charCodeAt(0), 16777619); return h >>> 0; };
/** the two goods a harbour wants, fixed by its id (owner, 2026-12-04; the same in every game): its water's want, and one more of its own */
export function wantsOf(d) {
  const first = WANTS[d.region] || null, own = STAPLES.filter((g) => g !== first && GOODS[g].from !== d.region && !(g === 'coir' && d.region === 'home'));
  return [first, own[idHash(d.id) % own.length]];
}
const week = () => Math.floor((state.dayN || 0) / 7);
const strHash = (s) => { let h = 7; for (let i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) | 0; return h; };   // (the name's length alone made home, free and reef drift as one, and coir with salt)
const drift = (region, good) => 1 + (mulberry32(hash2(week(), strHash(region) * 31 + strHash(good), (state.seed || 1) + 77))() - 0.5) * 2 * DRIFT;
// the market remembers (owner, 2026-11-28: "selling lowers the local price and it recovers over days"): each crate sold in a water
// pushes that good's price there down, each bought pushes it up; the push fades by RECOVER a day. Kept per water (state.story.market).
export const SELL_PUSH = 0.07, BUY_PUSH = 0.05, PUSH_MIN = -0.45, PUSH_MAX = 0.4, RECOVER = 0.06;
const today = () => (state.dayN || 0) + (state.time || 0);
const mkt = () => state.story.market || (state.story.market = {});
export function pressure(region, good) {
  const m = mkt()[region + ':' + good]; if (!m) return 0;
  const fade = RECOVER * Math.max(0, today() - m.day), v = Math.sign(m.v) * Math.max(0, Math.abs(m.v) - fade);
  return v;
}
function push(region, good, dv) { const v = Math.max(PUSH_MIN, Math.min(PUSH_MAX, pressure(region, good) + dv)); mkt()[region + ':' + good] = { v, day: today() }; }
/** a ship's arrival or loss moves a water's market (systems/shipping.js): bounded by PUSH_MIN/MAX, fades like any push */
export const nudge = (region, good, dv) => push(region, good, dv);
/** the price of one crate of `good` in a harbour of `region`, this week, after what the captain has bought and sold there. Give the
 *  harbour `d` for its own second want */
export function price(region, good, d) { return Math.max(2, Math.round(basePrice(region, good, d) * (1 + pressure(region, good) + priceLean(region, good, state.dayN || 0)))); }   // + how this water is doing, within 5% (harbourtime.js)
function basePrice(region, good, d) {
  const G = GOODS[good];
  if (G.found) return Math.max(2, Math.round(G.base * ((G.wanted || []).includes(region) ? 1.6 : 0.8) * (region === 'lantern' ? 1.25 : 1) * drift(region, good)));   // spice: only sold, never bought
  if (G.crafted) return Math.max(2, Math.round(G.base * 1.4 * drift(region, good)));
  if (G.luxury) return Math.max(2, Math.round(G.base * (G.from === region ? 0.8 : 1.5) * drift(region, good)));
  const k = G.from === region ? MADE_MUL : WANTS[region] === good ? WANT_MUL : d && wantsOf(d)[1] === good ? WANT2_MUL : 1;
  return Math.max(2, Math.round(G.base * k * drift(region, good)));
}
export const sellPrice = (region, good, d) => Math.max(1, Math.round(price(region, good, d) * SELL_CUT));
export const cargo = () => { const c = state.story.cargo || (state.story.cargo = {}); if (c.spice) { c.pepper = (c.pepper || 0) + c.spice; delete c.spice; } return c; };   // (saves from before the spices carried 'spice')
export const carried = () => Object.values(cargo()).reduce((a, b) => a + b, 0);
export const room = () => HOLD + HOLD_HULL * ((state.upgrades && state.upgrades.hull) || 0) + (state.story.charter && state.story.charter.master ? 2 : 0);   // + the charter master's packing (systems/charter.js)
export const DECK = 2;   // crates past the hold, lashed on deck (owner, 2026-12-10, improvement 9): she sits lower and sails slower, and a sea can take one
export const onDeck = () => Math.max(0, carried() - room());
export function buy(region, good, mul = 1, d) {
  if (GOODS[good].found) return 0;
  const p = Math.ceil(price(region, good, d) * mul);
  if (state.gold < p || carried() >= room() + DECK) return 0;
  state.gold -= p; cargo()[good] = (cargo()[good] || 0) + 1; push(region, good, BUY_PUSH); return p;
}
export function sellAll(region, good, mul = 1, d) {
  const n = cargo()[good] || 0; if (!n) return 0;
  let g = 0; for (let i = 0; i < n; i++) { g += sellPrice(region, good, d) * mul; push(region, good, -SELL_PUSH); }   // each crate sold lowers the next one's price
  g = Math.round(g); state.gold += g; delete cargo()[good];
  state.stats.trades = (state.stats.trades || 0) + n; return g;
}
/** what sellAll would pay for everything of `good` in the hold now (each crate sold lowers the next one's price), without selling it; ui/harbour.js shows this on the button */
export function sellQuote(region, good, mul = 1, d) {
  const n = cargo()[good] || 0; if (!n) return 0;
  const b = basePrice(region, good, d), p0 = pressure(region, good); let v = p0, g = 0;
  for (let i = 0; i < n; i++) { g += Math.max(1, Math.round(Math.max(2, Math.round(b * (1 + v))) * SELL_CUT)) * mul; v = Math.max(PUSH_MIN, Math.min(PUSH_MAX, v - SELL_PUSH)); }
  return Math.round(g);
}
const RNAME = { crown: 'the Crown harbours', free: 'the Cays', reef: 'the Reef', lantern: 'the Guild harbours', home: 'Tama' };
const LINES = [
  (g, r) => `${g} is fetching a fine price in ${r} this week. Somebody will get rich, and it will not be me.`,
  (g, r) => `They say ${r} cannot get enough ${g} just now.`,
  (g, r) => `If you have any ${g}, take it to ${r}. Not here. We are drowning in it.`,
];
export const waterName = (r) => RNAME[r];
/** the best run out of harbour d this week: a good and the water that pays most for it, { good, r, gain }, or null if nothing pays */
export function bestRun(d, min = 8) {
  let best = null;
  for (const good of Object.keys(GOODS).filter((g) => !GOODS[g].found && !GOODS[g].luxury && !GOODS[g].crafted)) for (const r of Object.keys(RNAME)) {
    if (r === d.region) continue;
    const gain = sellPrice(r, good) - price(d.region, good, d);
    if (!best || gain > best.gain) best = { gain, good, r };
  }
  return best && best.gain >= min ? best : null;
}
export function tradeRumour(d) {
  if (!tradeOn(d) || Math.random() >= RUMOUR_P) return null;
  const best = bestRun(d); if (!best) return null;
  const line = LINES[Math.floor(Math.random() * LINES.length)](GOODS[best.good].one, RNAME[best.r]);
  return { speaker: 'docker', text: line.charAt(0).toUpperCase() + line.slice(1) };
}
