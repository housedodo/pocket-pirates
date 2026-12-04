// What a harbour pays for fruit, and when it has had enough (owner, 2026-12-04: "if I deliver too many fruits to a harbour or region,
// the price goes down until they refuse to buy it, for a specific time"). Full game only; the demo keeps its flat price.
//   price   a fruit grown in the harbour's own water is cheap there (x0.8); one that is not, dear (x1.5, and the Guild, whose jungles
//           bear only coconut, pay x1.7 for any of the other four). Coconut grows everywhere and is always cheap.
//   glut    every fruit sold at a harbour adds one to that harbour's glut of that fruit, and a third to its whole water's. Each glut
//           fades by itself (HARBOUR_FADE a day, WATER_FADE a day). The price falls with it, down to a fifth of itself; when the glut
//           reaches the limit they refuse that fruit for a fixed time (HARBOUR_BAN days, WATER_BAN for a water), then take it again at
//           whatever the price has recovered to. Kept in state.story.fglut. Never a number on screen: only "they have enough".
import { state } from '../core/state.js';
import { FRUITS, grownIn } from '../fruit.js';

const DEMO = () => typeof window !== 'undefined' && window.__BUILD === 'demo';
export const HARBOUR_LIMIT = 16, HARBOUR_FADE = 2.5, HARBOUR_BAN = 4;   // a harbour: 16 of one fruit and it will take no more for 4 days
export const WATER_LIMIT = 48, WATER_FADE = 2, WATER_BAN = 6, WATER_SHARE = 1 / 3;   // a water: the same, across all its harbours
export const FLOOR = 0.2, BASE_CUT = 0.7;   // the lowest the glut takes the price to; the old market's cut of a fruit's worth
const today = () => (state.dayN || 0) + (state.time || 0);
const store = () => state.story.fglut || (state.story.fglut = {});
const hk = (d, f) => `h:${d.id}:${f}`, wk = (d, f) => `w:${d.region}:${f}`;
function glut(key, fade) { const m = store()[key]; return m ? Math.max(0, m.g - fade * (today() - m.day)) : 0; }
const banLeft = (key) => { const m = store()[key]; return m && m.until > today() ? m.until - today() : 0; };
/** the price of one fruit here before glut and before the harbour's standing: dear where it is not grown */
export function basePrice(d, f) {
  const k = grownIn(d.region, f) ? 0.8 : d.region === 'lantern' ? 1.7 : 1.5;
  return FRUITS[f].price * BASE_CUT * k;
}
const slope = (g, limit) => 1 - (1 - FLOOR) * Math.min(1, g / limit);
/** whole days (rounded up) they will still refuse this fruit here, 0 if they will take it */
export function refusedDays(d, f) {
  if (DEMO()) return 0;
  return Math.ceil(Math.max(banLeft(hk(d, f)), banLeft(wk(d, f))) - 1e-9);
}
/** what they would pay for up to `n` of `f`, fruit by fruit as the glut climbs: { n: taken, gold, stops: they refuse after that many } */
export function offer(d, f, n, mul = 1) {
  if (DEMO()) return { n, gold: Math.round(FRUITS[f].price * 0.7 * n * mul), stops: false };
  if (refusedDays(d, f) > 0) return { n: 0, gold: 0, stops: true };
  let gh = glut(hk(d, f), HARBOUR_FADE), gw = glut(wk(d, f), WATER_FADE), gold = 0, k = 0, stops = false;
  while (k < n) {
    gold += basePrice(d, f) * slope(gh, HARBOUR_LIMIT) * slope(gw, WATER_LIMIT) * mul;
    gh += 1; gw += WATER_SHARE; k++;
    if (gh >= HARBOUR_LIMIT || gw >= WATER_LIMIT) { stops = true; break; }
  }
  return { n: k, gold: Math.round(gold), stops };
}
/** sell: the glut rises by what was taken; if it reached the limit the ban starts. Returns what offer() said */
export function sell(d, f, n, mul = 1) {
  const o = offer(d, f, n, mul);
  if (DEMO() || !o.n) return o;
  const S = store(), t = today();
  const gh = glut(hk(d, f), HARBOUR_FADE) + o.n, gw = glut(wk(d, f), WATER_FADE) + o.n * WATER_SHARE;
  S[hk(d, f)] = { g: gh, day: t, until: gh >= HARBOUR_LIMIT ? t + HARBOUR_BAN : 0 };
  S[wk(d, f)] = { g: gw, day: t, until: gw >= WATER_LIMIT ? t + WATER_BAN : 0 };
  return o;
}
/** a line for the market row when they will not take it: harbour or whole water */
export function refusalLine(d, f, name) {
  const dh = Math.ceil(banLeft(hk(d, f))), dw = Math.ceil(banLeft(wk(d, f)));
  if (dw >= dh && dw > 0) return `the whole water has had its fill of ${name}: ${dw} day${dw > 1 ? 's' : ''}`;
  return `they have had enough ${name} here: ${dh} day${dh > 1 ? 's' : ''}`;
}
