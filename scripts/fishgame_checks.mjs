// The five seas' fishing fights (src/fishgames.js), played in Node by simple hands: a good player (sees what is on screen, a little
// late) must nearly always land the fish, and one who only mashes or holds the button must nearly always lose it.
//   node scripts/fishgame_checks.mjs
import { GAMES, newFight, stepFight, LONG_PRESS, WARN } from '../src/fishgames.js';

const DT = 1 / 60, LAG = 0.18, N = 300;
/** what a good player wants the button to be, from what is drawn */
const WANT = {
  crown: (S) => (S.down_ ? S.lead + (34 + S.df * 30) * S.pace * LAG < S.fy - (S.err || 0) : !S.up_ && S.wait <= 0 && !S.held),
  free: (S) => S.y + S.v * 0.22 > S.fy,
  reef: (S) => S.phase === 'calm' && S.ten < 0.8,
  lantern: (S, g, m) => {
    if (S.phase !== 'give') return false;
    if (S.press >= 0) return S.press < (S.seq[S.at] ? LONG_PRESS + 0.1 : 0.08);
    m.gap = (m.gap || 0) + DT; if (m.gap < 0.3) return false; m.gap = 0; return true;
  },
  drowned: (S, g, m) => { m.gap = (m.gap || 0) + DT; if (!S.falls || S.dur - S.t0 < WARN * 0.6 || S.t0 < 0.1) return false; if (m.gap < 0.2) return false; m.gap = 0; return true; },
};
const HANDS = {
  good: (id) => { const q = [], m = {}; return (S, g) => { q.push(WANT[id](S, g, m)); return q.length > LAG / DT ? q.shift() : false; }; },
  // the lantern's and the drowned's presses are measured, so their lag is in the gap already
  mash: () => { let t = 0; return () => (t += DT) % 0.24 < 0.12; },
  hold: () => () => true,
};
function play(id, df, hand, wrong) {
  const G = GAMES[id], S = newFight({ df, wrong }); G.init(S);
  const h = HANDS[hand](id); let was = false;
  for (let t = 0; t < 120; t += DT) {
    const now = id === 'lantern' && hand === 'good' ? WANT.lantern(S, G, S.bot || (S.bot = {})) : h(S, G);
    if (now && !was) { S.held = true; G.down(S); if (id === 'crown') S.err = (Math.random() - 0.5) * 5; }
    if (!now && was && S.held) { S.held = false; G.up(S); }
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
