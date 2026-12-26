// The fight with the great anglerfish (owner, 2026-12-26: "a special hard minigame for it that you can fail"). Its own game, in the shape of
// the seas' fishing fights (fishgames.js: init, update, down, up, draw, one button), and harder than any of them.
//   the line    hold to reel: line comes in and the strain climbs. Let go: the strain falls and the fish takes a little back.
//   the pull    its lure flares first; let go before the pull comes or the strain runs away. Later some flares are only flares.
//   the slack   leave the line loose too long and the hook works out.
//   the jaws    twice on the way and once at the end it turns: a ring closes on the lure, press as it meets the mark.
// Three mistakes and it is gone. Balance: node scripts/fishgame_checks.mjs.

const TAU = Math.PI * 2, C = 64;
const rnd = (a, b) => a + Math.random() * (b - a);
const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);

export const JAWS = [0.34, 0.67, 0.97];   // how much line is in when it turns on you
/** per stage: the gap between pulls, the warning before one, the closing ring's time and how near the mark a press must be */
export const STAGES = [
  { gap: [2.2, 3.8], warn: 0.42, feint: 0, ring: 1.2, near: 0.075 },
  { gap: [1.6, 3.0], warn: 0.33, feint: 0.3, ring: 1.0, near: 0.06 },
  { gap: [1.1, 2.4], warn: 0.27, feint: 0.35, ring: 0.85, near: 0.05 },
];
const SAY = ['It runs.', 'It goes down. Watch the light.', 'It turns on you.'];

const calm = (S) => { const P = STAGES[S.stage]; S.phase = 'calm'; S.left = rnd(P.gap[0], P.gap[1]); };
function jaws(S) { S.phase = 'jaws'; S.ring = 0; S.tried = false; S.released = !S.held; S.say = 'The jaws! Strike as the ring closes.'; }

export const greatFish = {
  name: 'The great fish',
  tip: 'Hold to reel. Let go when its light flares. Strike when the ring meets the mark.',
  init(S) { S.line = 0; S.strain = 0.25; S.slack = 0; S.stage = 0; S.wait = 1.6; calm(S); },
  face: () => '#10242e',
  /** a mistake: it takes line back, and the next jaws must be earned again */
  miss(S, line) { S.line = Math.max(0, S.line - 0.1); S.strain = 0.35; S.slack = 0; S.slip(line); if (!S.lost) calm(S); },
  update(S, dt) {
    const P = STAGES[S.stage];
    if (S.phase === 'jaws') {   // the line holds still while it comes round
      if (!S.held) S.released = true;
      if (S.wait <= 0 && (S.ring += dt / P.ring) > 1 + P.near / P.ring && !S.tried) this.miss(S, 'It shook the hook.');
      S.meter = S.line; return;
    }
    if (S.wait > 0) { S.meter = S.line; return; }
    if ((S.left -= dt) <= 0) {
      if (S.phase === 'calm') { S.phase = 'warn'; S.left = P.warn; S.fake = Math.random() < P.feint; }
      else if (S.phase === 'warn' && !S.fake) { S.phase = 'pull'; S.left = rnd(0.7, 1.4); S.say = 'It pulls!'; }
      else calm(S);
    }
    const pull = S.phase === 'pull';
    if (S.held) { S.strain += (pull ? 2.4 : 0.3) * dt; S.line += (pull ? 0.01 : 0.055) * dt; }
    else { S.strain += (pull ? -0.12 : -0.5) * dt; S.line -= (pull ? 0.035 : 0.012) * dt; }
    S.strain = clamp(S.strain, 0, 1); S.line = clamp(S.line, 0, JAWS[S.stage]);
    S.slack = S.strain <= 0.02 ? S.slack + dt : 0;
    if (S.strain >= 1) this.miss(S, 'The line screams.');
    else if (S.slack > 1.1) this.miss(S, 'The hook works loose.');
    else if (S.line >= JAWS[S.stage]) jaws(S);
    S.meter = S.line;
  },
  down(S) {
    if (S.phase !== 'jaws' || S.wait > 0 || !S.released || S.tried) return;
    S.tried = true;
    const P = STAGES[S.stage], off = Math.abs(S.ring - 1) * P.ring;   // seconds from the mark
    if (off > P.near) { this.miss(S, S.ring < 1 ? 'Too soon.' : 'Too late.'); return; }
    if (S.stage === STAGES.length - 1) { S.line = S.meter = 1; S.good('It is yours.', true); return; }
    S.stage++; S.strain = 0.3; S.good(SAY[S.stage], true); calm(S); S.wait = 0.6;
  },
  up() {},
  draw(S, { px, fish, band, disc }) {
    // the strain: the lower half of the dial, red at its end
    band(C, C, 30, 37, '#2c1a0c', 0.15, Math.PI - 0.15);
    const to = 0.2 + (Math.PI - 0.4) * S.strain;
    if (S.strain > 0.01) band(C, C, 31, 36, S.strain > 0.75 ? '#c8402a' : S.strain > 0.5 ? '#ffd23a' : '#5cc0dc', 0.2, to);
    // the lure: dull, flaring before a pull
    const flare = S.phase === 'warn' || S.phase === 'pull', beat = Math.sin(S.t * (flare ? 26 : 3));
    if (flare) disc(C, 46, beat > 0 ? 12 : 9, '#8a5420');
    disc(C, 46, flare ? 6 : 4, flare ? '#fff4c0' : '#c79537');
    // the fish itself, coming up as the line comes in
    const sway = Math.sin(S.t * (S.phase === 'pull' ? 14 : 2.4)) * (S.phase === 'pull' ? 6 : 3);
    fish(C + sway, 72 - S.line * 12, Math.cos(S.t * 2.4) > 0 ? 1 : -1, '#8494a0');
    // the jaws: a ring closing on the gold mark, teeth round it
    if (S.phase === 'jaws') {
      const r = 14 + Math.max(0, 1 - S.ring) * 26;
      band(C, C, 13, 15, '#ffd23a'); band(C, C, r, r + 2, '#f4ead0');
      for (let i = 0; i < 12; i++) { const a = (i / 12) * TAU; px(C + Math.cos(a) * (r - 2) - 1, C + Math.sin(a) * (r - 2) - 1, 3, 3, '#f4ead0'); }
    }
  },
};
