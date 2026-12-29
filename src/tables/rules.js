// The four tavern tables' rules and the people across them (owner, 2026-12-29: cards at the Crown, the wheel in the Cays, dice on the
// Reef, cups in the Lantern Guild's water; they stand where the tavern dice were). No imports: the numbers are checked by simulated
// hands in Node (scripts/table_checks.mjs). scene.js draws them, tables.js plays them.

export const TABLE_OF = { crown: 'cards', free: 'wheel', reef: 'dice', lantern: 'cups' };
export const TABLE_NAME = { cards: 'Blackjack', wheel: 'The fruit wheel', dice: "Liar's dice", cups: 'Three cups' };
export const STAKES = { cards: [10, 20, 40], wheel: [5, 10, 25], dice: [10, 20, 40], cups: [8, 16, 32] };
export const HOUSE_PURSE = 100;   // a harbour's table will lose this much gold in a day, then it shuts until the next

const int = (n, rnd) => Math.floor(rnd() * n);

// ---------------------------------------------------------------- blackjack: a fresh deck each hand, the house stands on 17, a natural pays 3 to 2
export const SUITS = ['spade', 'heart', 'club', 'diamond'];
export function newDeck(rnd = Math.random) {
  const d = []; for (const s of SUITS) for (let r = 1; r <= 13; r++) d.push({ s, r });
  for (let i = d.length - 1; i > 0; i--) { const j = int(i + 1, rnd); [d[i], d[j]] = [d[j], d[i]]; }
  return d;
}
export function handValue(h) {
  let t = 0, aces = 0;
  for (const c of h) { t += Math.min(10, c.r); if (c.r === 1) aces++; }
  const soft = aces > 0 && t + 10 <= 21;
  return { total: soft ? t + 10 : t, soft };
}
export const isNatural = (h) => h.length === 2 && handValue(h).total === 21;
export const houseDraws = (h) => handValue(h).total < 17;
/** what comes back for each gold staked: 0 lost, 1 returned, 2 won, 2.5 a natural */
export function settle(you, house) {
  const a = handValue(you).total, b = handValue(house).total;
  if (a > 21) return 0;
  if (isNatural(you)) return isNatural(house) ? 1 : 2.5;
  if (isNatural(house)) return 0;
  if (b > 21 || a > b) return 2;
  return a === b ? 1 : 0;
}

// ---------------------------------------------------------------- the wheel: 13 pockets, six things twice each and the house's crown
export const POCKETS = ['fish', 'shell', 'anchor', 'palm', 'bell', 'fish', 'sun', 'shell', 'anchor', 'palm', 'crown', 'bell', 'sun'];
export const THINGS = ['fish', 'shell', 'anchor', 'palm', 'bell', 'sun'];
export const colourOf = (i) => (POCKETS[i] === 'crown' ? 'gold' : i % 2 ? 'red' : 'blue');
export const spinWheel = (rnd = Math.random) => int(POCKETS.length, rnd);
/** what comes back for each gold staked: a thing pays 6, a colour pays 2 (both return 12 in 13 on average) */
export const wheelPays = (bet, i) => (bet === POCKETS[i] ? 6 : bet === colourOf(i) ? 2 : 0);

// ---------------------------------------------------------------- the cups: follow the ball, unless the lamp goes out
export const DARK_CHANCE = 0.25;   // one shuffle in four
export const CUP_PAYS = 2;
export const CUP_SPEED = [{ swaps: 5, t: 0.46 }, { swaps: 7, t: 0.36 }, { swaps: 9, t: 0.28 }];   // by stake
/** the shuffle: swaps [a, b] of places, and the swap the lamp dies on (or -1). In the dark the ball ends anywhere, evenly. */
export function planShuffle(start, level, rnd = Math.random) {
  const n = CUP_SPEED[level].swaps, swaps = [];
  for (let i = 0; i < n; i++) { const a = int(3, rnd); swaps.push([a, (a + 1 + int(2, rnd)) % 3]); }
  const darkAt = rnd() < DARK_CHANCE ? 1 + int(Math.floor(n / 2), rnd) : -1;
  let at = start; for (const [a, b] of swaps) at = at === a ? b : at === b ? a : at;
  if (darkAt >= 0) at = int(3, rnd);
  return { swaps, darkAt, end: at };
}

// ---------------------------------------------------------------- liar's dice: three each, no wild faces, one round to a stake
export const DICE_EACH = 3;
export const DICE_PAYS = 2;
export const rollDice = (rnd = Math.random) => Array.from({ length: DICE_EACH }, () => 1 + int(6, rnd));
/** is bid b higher than bid a? more dice, or as many of a higher face */
export const higher = (b, a) => !a || b.q > a.q || (b.q === a.q && b.f > a.f);
export const nextBid = (a) => (!a ? { q: 1, f: 2 } : a.f < 6 ? { q: a.q, f: a.f + 1 } : a.q < 2 * DICE_EACH ? { q: a.q + 1, f: 1 } : null);
export const count = (dice, f) => dice.filter((d) => d === f).length;
export const bidHolds = (bid, a, b) => count(a, bid.f) + count(b, bid.f) >= bid.q;
/** chance that at least k of n hidden dice show one given face */
export function atLeast(k, n) {
  if (k <= 0) return 1;
  let p = 0;
  for (let i = k; i <= n; i++) { let c = 1; for (let j = 0; j < i; j++) c = (c * (n - j)) / (j + 1); p += c * (1 / 6) ** i * (5 / 6) ** (n - i); }
  return p;
}
/** the one across the table: { call: true } or { bid }. prev is your bid, or null when they open. */
export function theirMove(prev, own, rnd = Math.random) {
  const chance = (b) => atLeast(b.q - count(own, b.f), DICE_EACH);
  const all = []; for (let q = 1; q <= 2 * DICE_EACH; q++) for (let f = 1; f <= 6; f++) if (higher({ q, f }, prev)) all.push({ q, f });
  // raises worth making: the likeliest, and among equals the smallest step
  const best = all.map((b) => ({ b, p: chance(b) })).sort((x, y) => y.p - x.p || x.b.q - y.b.q || x.b.f - y.b.f);
  if (!prev) { const opens = best.filter((x) => x.p >= 0.6); const pick = opens.sort((x, y) => y.b.q - x.b.q)[int(Math.min(3, opens.length), rnd)] || best[0]; return { bid: pick.b }; }
  if (!all.length) return { call: true };
  // whoever bids a face probably holds one
  const need = prev.q - count(own, prev.f), holds = 0.5 * atLeast(need, DICE_EACH) + 0.5 * atLeast(need - 1, DICE_EACH - 1);
  const doubt = 1 - holds + (rnd() - 0.5) * 0.3;
  if (doubt > best[0].p - 0.1) return { call: true };
  if (rnd() < 0.15) return { bid: all[int(Math.min(4, all.length), rnd)] };   // a bluff
  return { bid: best[int(Math.min(2, best.length), rnd)].b };
}
