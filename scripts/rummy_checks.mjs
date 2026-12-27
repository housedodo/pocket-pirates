// Harbour rummy by simulated hands (RULES: a minigame is checked before it goes in): pressing at random must lose, a careful
// player must be able to win, and a game must stay short. Usage: node scripts/rummy_checks.mjs
import { MELDS, deal, drawStock, aiTakes, aiDrop, knockCard, wins, scoreHand } from '../src/systems/rummyrules.js';

let seed = 12345;
const rnd = () => (seed = (seed * 48271) % 2147483647) / 2147483647;
const careful = { slipDraw: 0, slipDrop: 0 };
const PLAYERS = {
  careful: { takes: (h, top) => aiTakes(h, top, rnd, careful), drop: (h) => aiDrop(h, rnd, careful) },
  random: { takes: () => rnd() < 0.5, drop: (h) => { const k = knockCard(h); return k >= 0 ? k : h[Math.floor(rnd() * h.length)]; } },   // even handed the win button
  trader: { takes: (h, top) => aiTakes(h, top, rnd), drop: (h) => aiDrop(h, rnd) },
};
function play(me, them) {
  const g = deal(rnd);
  for (let turn = 0; turn < 200; turn++) {
    const mine = turn % 2 === 0, p = mine ? me : them, hand = mine ? g.mine : g.theirs;
    if (p.takes(hand, g.discard[g.discard.length - 1])) hand.push(g.discard.pop());
    else { const c = drawStock(g, rnd); if (c == null) return { who: 'draw', turn }; hand.push(c); }
    const out = p.drop(hand); hand.splice(hand.indexOf(out), 1); g.discard.push(out);
    if (wins(hand)) return { who: mine ? 'me' : 'them', turn };
    const all = [...g.mine, ...g.theirs, ...g.discard, ...g.stock];
    if (all.length !== 36 || new Set(all).size !== 36) throw new Error('a card was lost or doubled');
  }
  return { who: 'draw', turn: 200 };
}
let bad = 0;
const check = (ok, what) => { console.log(`${ok ? 'ok  ' : 'FAIL'} ${what}`); if (!ok) bad++; };
check(MELDS.every((m) => m.length === 3 || m.length === 4), `${MELDS.length} melds`);
check(wins([0, 1, 2, 3, 9, 18, 27].map((c, i) => [3, 4, 5, 6, 8, 17, 26][i])), 'a run of four and a set of three wins');
check(!wins([0, 1, 2, 9, 10, 11, 20]) && scoreHand([0, 1, 2, 9, 10, 11, 20]) >= 6, 'two threes and a stray do not win');
const out = {};
for (const name of ['careful', 'random']) {
  const r = { me: 0, them: 0, draw: 0 }, turns = [];
  for (let i = 0; i < 600; i++) { const x = play(PLAYERS[name], PLAYERS.trader); r[x.who]++; turns.push(Math.ceil((x.turn + 1) / 2)); }
  turns.sort((a, b) => a - b);
  out[name] = { ...r, median: turns[300], long: turns[570] };
  console.log(`     ${name}: won ${(r.me / 6).toFixed(0)}%, lost ${(r.them / 6).toFixed(0)}%, nobody ${(r.draw / 6).toFixed(0)}%; turns each: ${turns[300]} usual, ${turns[570]} long`);
}
check(out.careful.me / 600 > 0.52 && out.careful.me / 600 < 0.75, 'a careful player wins more often than not, but not nearly always');
check(out.random.me / 600 < 0.12, 'pressing at random loses');
check(out.careful.median <= 15, 'a game is short');
process.exit(bad ? 1 : 0);
