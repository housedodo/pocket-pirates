// The five seas' fishing fights (src/fishgames.js), played in Node by simple hands: a good player (sees what is on screen, a little
// late) must nearly always land the fish, and one who only mashes or holds the button must nearly always lose it.
//   node scripts/fishgame_checks.mjs
import { GAMES, newFight, stepFight, angDiff, BRAKE } from '../src/fishgames.js';

const DT = 1 / 60, LAG = 0.18, N = 300, UP = -Math.PI / 2;
/** what a good player wants the button to be, from what is drawn. Presses that must be timed are aimed ahead (a player leads a
 *  turning needle) with some scatter; those that answer a sign (the compass) come LAG late. */
const WANT = {
  crown: (S, G, m) => {
    const w = S.tum[S.at]; m.cool = (m.cool || 0) - DT;
    if (m.cool > 0) return false;
    if (Math.abs(angDiff(w.a + w.v * (m.err || 0), UP)) < Math.abs(w.v) * DT) { m.cool = 0.35; m.err = (Math.random() - 0.5) * 0.14; return true; }
    return false;
  },
  free: (S) => S.y + S.v * 0.3 < S.fy,
  reef: (S, G, m) => {
    if (S.rest) return false;
    if (S.held) return true;
    const dist = (S.top * S.top) / (2 * BRAKE) * S.pace, to = (((UP - S.a) * S.dir) % (Math.PI * 2) + Math.PI * 2) % (Math.PI * 2);
    const d = (dist + (m.err ?? 0)) % (Math.PI * 2);
    if (S.v >= S.top && Math.abs(angDiff(to, d)) < S.v * DT) { m.err = (Math.random() - 0.5) * 0.3; return true; }
    return false;
  },
  lantern: (S, G, m) => {
    m.cool = (m.cool || 0) - DT;
    const d = angDiff(S.a, S.fa);
    if (m.cool <= 0 && d >= (m.err || 0) && d < 0.3) { m.cool = 0.5; m.err = (Math.random() - 0.5) * 0.16; return true; }
    return false;
  },
  drowned: (S, G, m) => {
    m.seen = S.phase === 'rest' && Math.abs(angDiff(S.a, S.fa)) < 0.2 ? (m.seen || 0) + DT : 0;
    return m.seen > LAG + 0.1 && m.seen < LAG + 0.16;
  },
};
const HANDS = {
  good: (id) => { const m = {}; return (S, G) => WANT[id](S, G, m); },
  mash: () => { let t = 0; return () => (t += DT) % 0.24 < 0.12; },
  hold: () => () => true,
};
function play(id, df, hand, wrong) {
  const G = GAMES[id], S = newFight({ df, wrong }); G.init(S);
  const h = HANDS[hand](id); let was = false;
  for (let t = 0; t < 120; t += DT) {
    const now = h(S, G);
    if (now && !was) { S.held = true; G.down(S); }
    if (!now && was) { S.held = false; G.up(S); }
    was = now;
    const end = stepFight(G, S, DT);
    if (end) return { won: end === 'won', t };
  }
  return { won: false, t: 120 };
}
let bad = 0;
for (const id of Object.keys(GAMES)) for (const df of [0.2, 0.6, 0.95]) {
  const row = {};
  for (const hand of ['good', 'mash', 'hold']) {
    let won = 0, t = 0; for (let i = 0; i < N; i++) { const r = play(id, df, hand, false); if (r.won) { won++; t += r.t; } }
    row[hand] = { rate: won / N, t: won ? t / won : 0 };
  }
  const ok = row.good.rate >= (df > 0.9 ? 0.6 : 0.85) && row.mash.rate <= (df < 0.3 ? 0.6 : 0.25) && row.hold.rate <= (df < 0.3 ? 0.6 : 0.25);
  if (!ok) bad++;
  console.log(`${ok ? 'ok  ' : 'FAIL'} ${id.padEnd(8)} df ${df.toFixed(2)}  good ${(row.good.rate * 100).toFixed(0).padStart(3)}% in ${row.good.t.toFixed(1).padStart(4)}s   mash ${(row.mash.rate * 100).toFixed(0).padStart(3)}%   hold ${(row.hold.rate * 100).toFixed(0).padStart(3)}%`);
}
process.exit(bad ? 1 : 0);
