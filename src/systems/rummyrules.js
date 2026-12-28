// Harbour rummy, the rules alone (owner, 2026-12-27): no three.js, no DOM, so scripts/rummy_checks.mjs can play it in Node.
// 36 cards: A, 2 to 6, J, Q, K in four suits (a run goes 5, 6, J; the ace is low before the 2 or high after the K). Seven in hand. A hand wins as one four and one three, each a set
// (one rank) or a run (one suit, in a row). A card is a number 0..35: suit * 9 + rank.
export const SUITS = ['fish', 'palm', 'lamp', 'anchor'];
export const RANKS = ['A', 2, 3, 4, 5, 6, 'J', 'Q', 'K'];
export const suitOf = (c) => (c / 9) | 0;
export const rankOf = (c) => c % 9;

/** every meld there is, as arrays of cards: sets of three and four, runs of three and four */
export const MELDS = (() => {
  const out = [];
  for (let r = 0; r < 9; r++) {
    const four = [0, 1, 2, 3].map((s) => s * 9 + r);
    out.push(four);
    for (let skip = 0; skip < 4; skip++) out.push(four.filter((_, i) => i !== skip));
  }
  for (let s = 0; s < 4; s++) for (const n of [3, 4]) for (let r = 0; r + n <= 9; r++) out.push(Array.from({ length: n }, (_, i) => s * 9 + r + i));
  // the ace counts high too (owner, 2026-12-28): Q K A and J Q K A; never round the corner (K A 2)
  for (let s = 0; s < 4; s++) for (const n of [3, 4]) out.push([...Array.from({ length: n - 1 }, (_, i) => s * 9 + 9 - n + 1 + i), s * 9]);
  return out;
})();
/** every winning hand: a four and a three that share no card */
const TARGETS = (() => {
  const out = [];
  for (const a of MELDS) if (a.length === 4) for (const b of MELDS) if (b.length === 3 && !b.some((c) => a.includes(c))) out.push([...a, ...b]);
  return out;
})();

const mark = new Uint8Array(36);
/** how near a hand is to winning: the most cards it shares with any winning hand (7 = won), and a little for having many ways there */
export function scoreHand(hand) {
  mark.fill(0); for (const c of hand) mark[c] = 1;
  let best = 0, ways = 0;
  for (const t of TARGETS) {
    const n = mark[t[0]] + mark[t[1]] + mark[t[2]] + mark[t[3]] + mark[t[4]] + mark[t[5]] + mark[t[6]];
    if (n > best) { best = n; ways = 1; } else if (n === best) ways++;
  }
  return best + Math.min(0.99, ways / 400);
}
export const wins = (hand) => hand.length === 7 && scoreHand(hand) >= 7;

/** with eight in hand: the card to let go so that the other seven win, or -1 */
export function knockCard(hand) {
  for (let i = hand.length - 1; i >= 0; i--) if (wins(hand.filter((_, j) => j !== i))) return hand[i];
  return -1;
}
/** the melds a hand holds now (no card in two), the most cards first: what is lifted and underlined on the table */
export function meldsIn(hand) {
  const have = MELDS.filter((m) => m.every((c) => hand.includes(c)));
  let best = [], n = 0;
  for (const a of have) {
    if (a.length > n) { best = [a]; n = a.length; }
    for (const b of have) if (a.length + b.length > n && !b.some((c) => a.includes(c))) { best = [a, b]; n = a.length + b.length; }
  }
  return best;
}
/** the hand as it is laid out: the melds first, then the rest by suit and rank */
export function arrange(hand) {
  const melds = meldsIn(hand), used = melds.flat();
  return { cards: [...used, ...hand.filter((c) => !used.includes(c)).sort((a, b) => a - b)], melds };
}

// ---------------------------------------------------------------- the one across the table
/** how often the trader does not look hard (takes from the stock unthinking, lets go any card that is not the best) */
export const TRADER = { slipDraw: 0.2, slipDrop: 0.1 };
export function aiTakes(hand, top, rnd = Math.random, k = TRADER) {
  if (rnd() < k.slipDraw) return false;
  const now = scoreHand(hand), with8 = [...hand, top];
  return with8.some((c, i) => c !== top && scoreHand(with8.filter((_, j) => j !== i)) >= now + 0.9);
}
export function aiDrop(hand, rnd = Math.random, k = TRADER) {
  const win = knockCard(hand); if (win >= 0) return win;
  const ranked = hand.map((c, i) => [c, scoreHand(hand.filter((_, j) => j !== i))]).sort((a, b) => b[1] - a[1]);
  if (rnd() < k.slipDrop) return ranked[1 + Math.floor(rnd() * 3)][0];
  return ranked[0][0];
}

// ---------------------------------------------------------------- one game
export function deal(rnd = Math.random) {
  const deck = Array.from({ length: 36 }, (_, i) => i);
  for (let i = 35; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [deck[i], deck[j]] = [deck[j], deck[i]]; }
  return { mine: deck.splice(0, 7), theirs: deck.splice(0, 7), discard: deck.splice(0, 1), stock: deck, turned: 0 };
}
/** the next card off the stock. A spent stock is the discards turned over, once; the second time there is none (null: nobody wins) */
export function drawStock(g, rnd = Math.random) {
  if (!g.stock.length) {
    if (g.turned || g.discard.length < 2) return null;
    g.turned = 1;
    const top = g.discard.pop(); g.stock = g.discard; g.discard = [top];
    for (let i = g.stock.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [g.stock[i], g.stock[j]] = [g.stock[j], g.stock[i]]; }
  }
  return g.stock.pop();
}
