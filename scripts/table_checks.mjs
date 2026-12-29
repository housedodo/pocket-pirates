// The tavern tables by simulated hands (RULES: a minigame is checked before a number goes in). node scripts/table_checks.mjs
import * as R from '../src/tables/rules.js';

let seed = 12345;
const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
const N = 200000, fails = [];
const say = (what, ok) => { console.log(`${ok ? 'ok  ' : 'FAIL'} ${what}`); if (!ok) fails.push(what); };
const pct = (x) => `${(x * 100).toFixed(1)}%`;

function cards(strategy) {
  let back = 0, staked = 0;
  for (let i = 0; i < N; i++) {
    const d = R.newDeck(rnd), you = [d.pop(), d.pop()], house = [d.pop(), d.pop()];
    let stake = 1;
    if (!R.isNatural(you) && !R.isNatural(house)) {
      for (;;) {
        const v = R.handValue(you); if (v.total >= 21) break;
        const m = strategy(v, house[0], you.length);
        if (m === 'stand') break;
        you.push(d.pop());
        if (m === 'double') { stake = 2; break; }
      }
      if (R.handValue(you).total <= 21) while (R.houseDraws(house)) house.push(d.pop());
    }
    staked += stake; back += stake * R.settle(you, house);
  }
  return back / staked - 1;
}
const basic = (v, up, n) => {
  const u = up.r === 1 ? 11 : Math.min(10, up.r);
  if (n === 2 && !v.soft && (v.total === 11 || (v.total === 10 && u < 10))) return 'double';
  if (v.soft) return v.total >= 19 || (v.total === 18 && u < 9) ? 'stand' : 'hit';
  return v.total >= 17 || (v.total >= 12 && u <= 6) ? 'stand' : 'hit';
};
const good = cards(basic), careless = cards((v) => (v.total < 17 ? 'hit' : 'stand')), wild = cards((v) => (v.total < 20 ? 'hit' : 'stand'));
say(`blackjack: played well the house keeps a little (${pct(good)} a hand)`, good < 0 && good > -0.03);
say(`blackjack: careless play loses more (${pct(careless)}), greed far more (${pct(wild)})`, careless < good && wild < -0.2);

for (const bet of ['fish', 'red']) {
  let back = 0; for (let i = 0; i < N; i++) back += R.wheelPays(bet, R.spinWheel(rnd));
  say(`wheel: betting ${bet} returns ${pct(back / N)}`, back / N > 0.89 && back / N < 0.955);
}

for (const [name, follow] of [['a sharp eye', true], ['a blind guess', false]]) {
  let back = 0, dark = 0, at = 0;
  for (let i = 0; i < N; i++) {
    const p = R.planShuffle(at, 1, rnd), dk = p.darkAt >= 0;
    const pick = follow && !dk ? p.end : Math.floor(rnd() * 3);
    back += pick === p.end ? R.CUP_PAYS : 0; dark += dk ? 1 : 0; at = p.end;
  }
  const ev = back / N - 1;
  say(`cups: ${name} gains ${pct(ev)} a shuffle, lamp out ${pct(dark / N)}`, follow ? ev > 0.5 && ev < 0.75 : ev < -0.25);
}

function dice(yours) {
  let won = 0; const M = 40000;
  for (let i = 0; i < M; i++) {
    const me = R.rollDice(rnd), them = R.rollDice(rnd);
    let bid = null, mine = i % 2 === 0;
    for (;;) {
      if (mine) {
        const m = yours(bid, me);
        if (m.call) { won += R.bidHolds(bid, me, them) ? 0 : 1; break; }
        bid = m.bid;
      } else {
        const m = R.theirMove(bid, them, rnd);
        if (m.call) { won += R.bidHolds(bid, me, them) ? 1 : 0; break; }
        bid = m.bid;
      }
      mine = !mine;
    }
  }
  return won / M;
}
const caller = dice((bid) => (bid ? { call: true } : { bid: { q: 1, f: 2 } }));
const raiser = dice((bid) => { const n = R.nextBid(bid); return n ? { bid: n } : { call: true }; });
const thinker = dice((bid, me) => {
  const p = (b) => R.atLeast(b.q - R.count(me, b.f), 3);
  const all = []; for (let q = 1; q <= 6; q++) for (let f = 1; f <= 6; f++) if (R.higher({ q, f }, bid)) all.push({ q, f });
  all.sort((a, b) => p(b) - p(a) || a.q - b.q);
  if (bid && (!all.length || 1 - p(bid) > p(all[0]) - 0.1)) return { call: true };
  return { bid: all[0] };
});
say(`liar's dice: always calling wins ${pct(caller)}`, caller < 0.5);
say(`liar's dice: always raising wins ${pct(raiser)}`, raiser < 0.4);
say(`liar's dice: counting the odds wins ${pct(thinker)}`, thinker > 0.45 && thinker < 0.7);

console.log(fails.length ? `\n${fails.length} FAILED` : '\nall pass');
process.exit(fails.length ? 1 : 0);
