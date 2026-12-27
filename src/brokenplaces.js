// Which harbours have something broken, and what it takes to put it right (owner, 2026-12-24: "in some harbours, parts are missing or broken
// (like the market burned down or the shipwright is missing materials)... not all, and it can also be more than one"). Plain data and one
// question, no state: the island is built from it (harbourplaceart.js) and systems/rebuild.js keeps how far each has come.
import { hash2 } from './util.js';

/** harbours written by hand (seed 1337); anywhere else the harbour's own seed decides */
const SETS = [['market'], ['wright'], ['tavern'], ['market', 'wright'], ['tavern', 'wright'], ['market', 'tavern', 'wright']];
const ONE_IN = 3;
/** what each one asks for: crates from the hold (systems/trade.js GOODS) and gold for the hands */
export const NEEDS = {
  market: { timber: 2, cloth: 2, gold: 40 },
  wright: { timber: 3, coir: 1, gold: 60 },
  tavern: { timber: 2, glass: 1, rum: 1, gold: 50 },
};
const near = { '8,-8': [], '3,4': ['tavern'], '6,0': ['wright'], '-3,5': ['market'], '-5,-2': ['market', 'wright'], '0,6': [], '-8,-2': ['tavern'], '1,-10': [], '0,-15': ['market'], '-11,5': ['market', 'tavern', 'wright'], '3,12': ['market'] };
// Port Monay (1,-10) is whole: the high-class harbour keeps no ruin; its burned market is Little Fen's now (owner, 2026-12-27)
/** what stood broken at harbour d when the voyage began: a list of 'market' | 'tavern' | 'wright' (empty for most) */
export function brokenAt(d, seed) {
  if (!d || d.type !== 'harbour' || d.fogHaven || d.services || d.region === 'drowned' || d.id === '0,-1' || d.id === '-2,-1' || d.named) return [];   // home, the first harbours, Haven Hesk (it has its own way back), the named places and the Drowned: whole
  if (seed === 1337 && near[d.id]) return near[d.id];
  const h = Math.abs(hash2(d.seed, 83, seed)); if (h % ONE_IN) return [];
  return SETS[Math.floor(h / ONE_IN) % SETS.length];
}
