// The five seas' fishing fights (src/fishgames.js), played in Node by simple hands: a good player (sees what is on screen, a little
// late) must nearly always land the fish, and one who only mashes or holds the button must nearly always lose it.
//   node scripts/fishgame_checks.mjs
import { GAMES, newFight, stepFight, angDiff, BRAKE } from '../src/fishgames.js';
import { greatFish, STAGES } from '../src/greatfish.js';
import { armsFight, ARMS, harpoonFight, HARPOON, reachOf, FLIGHT, DRAW_T, JAB_R, potFight, potX } from '../src/leviathanfights.js';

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
// the great anglerfish (src/greatfish.js): harder than any sea. A sharp player lands it more often than not, a slow one seldom, and mashing or holding never does.
const great = (lag, err) => { const m = {}; return (S) => {
  if (S.phase === 'jaws') {
    if (S.ring === 0) m.at = 1 + ((Math.random() * 2 - 1) * err) / STAGES[S.stage].ring;
    return S.released && !S.tried && S.ring >= m.at;
  }
  m.seen = S.phase === 'warn' || S.phase === 'pull' ? (m.seen || 0) + DT : 0;
  if (m.seen > lag) return false;
  if (S.strain > 0.72) m.rest = true; else if (S.strain < 0.25) m.rest = false;
  return !m.rest;
}; };
{
  const hands = { sharp: () => great(0.22, 0.09), slow: () => great(0.42, 0.18), mash: HANDS.mash, hold: HANDS.hold }, row = {};
  for (const [name, make] of Object.entries(hands)) {
    let won = 0, t = 0;
    for (let i = 0; i < N * 2; i++) {
      const S = newFight({ df: 0.9 }); greatFish.init(S); const h = make(); let was = false;
      for (let at = 0; at < 180; at += DT) {
        const down = h(S, greatFish);
        if (down && !was) { S.held = true; greatFish.down(S); }
        if (!down && was) { S.held = false; greatFish.up(S); }
        was = down;
        const end = stepFight(greatFish, S, DT);
        if (end) { if (end === 'won') { won++; t += at; } break; }
      }
    }
    row[name] = { rate: won / (N * 2), t: won ? t / won : 0 };
  }
  const ok = row.sharp.rate >= 0.5 && row.sharp.rate <= 0.85 && row.slow.rate <= 0.3 && row.mash.rate === 0 && row.hold.rate === 0;
  if (!ok) bad++;
  console.log(`${ok ? 'ok  ' : 'FAIL'} great    ${Object.entries(row).map(([k, v]) => `${k} ${(v.rate * 100).toFixed(0)}% in ${v.t.toFixed(0)}s`).join('   ')}`);
}
// the other three leviathans (src/leviathanfights.js), held to the great fish's measure: a sharp player lands each more often than not, a
// slow one seldom, mashing or holding never.
const wrap = (a) => { let d = a % (Math.PI * 2); if (d > Math.PI) d -= Math.PI * 2; if (d < -Math.PI) d += Math.PI * 2; return d; };
const scatter = (n) => (Math.random() * 2 - 1) * n;
const HUNT = {
  kraken: [armsFight, (lag, err) => { const m = {}; return (S) => {   // leads the hook onto the arm it can reach first; in the ink, goes by memory
    m.cool = (m.cool || 0) - DT;
    if (S.ink > 0) m.dark = (m.dark || 0) + DT; else { m.dark = 0; m.arms = S.arms.map((a) => a.a); }
    if (m.cool > 0 || m.dark > 0.45) return false;
    const P = ARMS[Math.min(2, Math.floor(S.meter * 3))], at = S.ptr + S.dir * P.speed * (m.e || 0);
    for (const a of m.arms || []) if (Math.abs(wrap(at - a)) < P.speed * DT && S.arms.some((x) => x.a === a)) { m.cool = lag; m.e = scatter(err); return true; }
    return false;
  }; }],
  shark: [harpoonFight, (lag, err) => { const m = {}; return (S) => {
    if (S.phase === 'charge') {
      m.hold = false;
      if (m.jab === undefined) m.jab = JAB_R + scatter(err) * S.v * 1.6;
      return S.r <= m.jab;
    }
    m.jab = undefined;
    if (S.fly > 0) return (m.hold = false);
    if (m.hold) return (m.hold = S.draw < m.need);
    const P = HARPOON[Math.min(2, Math.floor(S.meter * 3))], need = ((S.r - 8) / 32) * DRAW_T;
    m.wait = (m.wait || 0) - DT;
    if (m.wait <= 0 && Math.abs(wrap(S.th + S.dir * P.speed * (need + FLIGHT + (m.e || 0)) - UP)) < P.speed * DT) { m.need = need; m.e = scatter(err); m.wait = lag; return (m.hold = true); }
    return false;
  }; }],
  crab: [potFight, (lag, err) => { const m = {}; return (S) => {
    m.seen = S.claw ? (m.seen || 0) + DT : 0;
    m.cool = (m.cool || 0) - DT;
    if (m.cool > 0 || m.seen > lag) return false;
    const was = m.last ?? 0, now = potX(S) - S.mark + (m.e || 0); m.last = now;
    if (was * now < 0 && Math.abs(was - now) < 8) { m.cool = 0.35; m.e = scatter(err) * 90; return true; }
    return false;
  }; }],
};
for (const [id, [game, make]] of Object.entries(HUNT)) {
  const hands = { sharp: () => make(0.22, 0.09), slow: () => make(0.42, 0.18), mash: HANDS.mash, hold: HANDS.hold }, row = {};
  for (const [name, h0] of Object.entries(hands)) {
    let won = 0, t = 0;
    for (let i = 0; i < N * 2; i++) {
      const S = newFight({ df: 0.9 }); game.init(S); const h = h0(); let was = false;
      for (let at = 0; at < 180; at += DT) {
        const down = h(S, game);
        if (down && !was) { S.held = true; game.down(S); }
        if (!down && was) { S.held = false; game.up(S); }
        was = down;
        const end = stepFight(game, S, DT);
        if (end) { if (end === 'won') { won++; t += at; } break; }
      }
    }
    row[name] = { rate: won / (N * 2), t: won ? t / won : 0 };
  }
  const ok = row.sharp.rate >= 0.55 && row.sharp.rate <= 0.92 && row.slow.rate <= 0.35 && row.mash.rate <= 0.01 && row.hold.rate === 0;
  if (!ok) bad++;
  console.log(`${ok ? 'ok  ' : 'FAIL'} ${id.padEnd(8)} ${Object.entries(row).map(([k, v]) => `${k} ${(v.rate * 100).toFixed(0)}% in ${v.t.toFixed(0)}s`).join('   ')}`);
}
process.exit(bad ? 1 : 0);
