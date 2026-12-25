// One fight per sea (owner, 2026-12-25: "one fishing minigame per sea/location, that vary from each other but all can be done just
// spacebar/click like the first"; then, of ten designs, "build 5 that fit best"). Home Sound keeps the bite ring (fishing.js); these
// five take its place in the other waters. Each is another brass instrument in the ring's own frame, and all of them use one button:
// press, hold, let go. fishing.js owns the cast, the bite, the catch and the brass; a game here only decides won or lost.
//   crown    the tumblers     three small wheels: press to stop each at the notch, left to right
//   free     the glass        hold to push the needle up, let go to let it fall; keep it on the fish's needle
//   reef     the wheel        the fish spins a ship's wheel: hold to brake, and bring the gold spoke to rest at the pointer
//   lantern  the beam         a light goes round; the fish shows only where it passes: press while the light is on it
//   drowned  the compass      the needle wanders: press when it comes to rest on the fish, not while it twitches or rests elsewhere
// A game is { name, tip, init(S), update(S, dt), down(S), up(S), draw(S, P) }. S is the fight: meter (the catch, 0..1; a game wins at
// 1), miss (three and it is gone), df (0.2 to 0.97), wrong (a dark fish or deep dread), pace (a swell hurries things), held, say,
// wait (the first moment, when a press is not yet counted), flash. S.note(kind) rings the soft note, S.slip(line) is a miss.
// No imports: the numbers are checked in Node (scripts/fishgame_checks.mjs).

const TAU = Math.PI * 2, UP = -Math.PI / 2;
const rnd = (a, b) => a + Math.random() * (b - a);
const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
export const angDiff = (a, b) => { let d = (a - b) % TAU; if (d > Math.PI) d -= TAU; if (d < -Math.PI) d += TAU; return d; };

/** a new fight for one of the games below. note: what to ring ('good' | 'gold' | 'miss') */
export function newFight({ df, wrong = false, rough = false, note = () => {} }) {
  const S = {
    df, wrong, pace: rough ? 1.25 : 1, meter: 0, miss: 0, held: false, say: '', wait: 0.7, flash: 0, flashCol: '', t: 0, lost: '', note,
    good(line, gold = false) { S.say = line; S.flash = 0.25; S.flashCol = gold ? GOLD : CREAM; note(gold ? 'gold' : 'good'); },
    slip(line, why = 'miss') { S.miss++; S.flash = 0.3; S.flashCol = RED; S.say = S.miss >= 3 ? '' : `${line} ${3 - S.miss} left.`; note('miss'); if (S.miss >= 3) S.lost = why; },
  };
  return S;
}
/** one frame; returns 'won', the reason it was lost, or '' */
export function stepFight(game, S, dt) {
  S.t += dt; S.flash = Math.max(0, S.flash - dt); if (S.wait > 0) S.wait -= dt;
  game.update(S, dt);
  S.meter = clamp(S.meter, 0, 1);
  return S.lost || (S.meter >= 0.999 ? 'won' : '');
}

// ---------------------------------------------------------------- the drawing (128 x 128, shown at 2x: hard pixels only, inside the brass)
const INK = '#2c1a0c', WOOD = '#6a4424', BRASS = '#c79537', BRASS_D = '#8a5420', CREAM = '#f4ead0', GOLD = '#ffd23a', RED = '#c8402a', PINK = '#ff30c8', PURPLE = '#6a1a68';
const C = 64, FACE = 44, METER = [39, 42];   // the dial's middle, the face's reach under the brass, the catch round its edge
const FISH_ROWS = ['.....XXXX....', 'X...XXXXXXX..', 'XX.XXXXXXXXX.', 'XXXXXXXXX.XXX', 'XX.XXXXXXXXX.', 'X...XXXXXXX..', '.....XXX.....'];
function pen(g) {
  const px = (x, y, w, h, c) => { g.fillStyle = c; g.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h)); };
  /** the fish, centred on (x, y), its head to the right when dir > 0 */
  const fish = (x, y, dir, col) => FISH_ROWS.forEach((row, j) => { for (let i = 0; i < row.length; i++) if (row[i] === 'X') px(x + (dir > 0 ? i - 6 : 6 - i), y - 3 + j, 1, 1, col); });
  /** every pixel of a band between two radii; a0..a1 (clockwise from a0) narrows it to an arc. dither: every other pixel */
  const band = (cx, cy, r0, r1, col, a0 = 0, a1 = TAU, dither = false) => {
    const full = a1 - a0 >= TAU - 1e-6, span = a1 - a0;
    for (let y = Math.floor(-r1); y <= r1; y++) {
      let from = null;
      for (let x = Math.floor(-r1); x <= r1 + 1; x++) {
        const r = Math.hypot(x + 0.5, y + 0.5);
        const on = r >= r0 && r < r1 && (full || (((Math.atan2(y + 0.5, x + 0.5) - a0) % TAU) + TAU) % TAU <= span) && (!dither || (x + y) & 1);
        if (on && from === null) from = x;
        else if (!on && from !== null) { px(cx + from, cy + y, x - from, 1, col); from = null; }
      }
    }
  };
  const disc = (cx, cy, r, col) => band(cx, cy, 0, r, col);
  const spoke = (cx, cy, a, r0, r1, col, w = 2) => { for (let r = r0; r <= r1; r += 0.8) px(cx + Math.cos(a) * r - w / 2, cy + Math.sin(a) * r - w / 2, w, w, col); };
  return { px, fish, band, disc, spoke };
}
/** the frame every sea shares: the face, the catch round its edge, the brass over it (from fishing.js, the ring's own), the misses */
export function drawFight(game, S, g, brass) {
  const P = pen(g), { px, band } = P;
  g.clearRect(0, 0, 128, 128);
  P.disc(C, C, FACE, game.face(S));
  band(C, C, METER[0] - 1, METER[1] + 1, INK);
  if (S.meter > 0) band(C, C, METER[0], METER[1], S.wrong ? PINK : '#5cc0dc', UP, UP + TAU * clamp(S.meter, 0, 1));
  game.draw(S, P);
  if (S.flash > 0) band(C, C, 42, FACE, S.flashCol);
  if (brass) g.drawImage(brass, 0, 0);
  if (game.pips !== false) for (let i = 0; i < 3; i++) { px(4 + i * 9, 4, 7, 7, INK); px(5 + i * 9, 5, 5, 5, i < S.miss ? RED : WOOD); }
}

// ---------------------------------------------------------------- the Crown: everything in its order
const WHEELS = [40, 64, 88], NOTCH = UP;
function newSet(S) {
  S.at = 0; S.idle = 0;
  S.tum = WHEELS.map((x, i) => ({ a: rnd(0.6, TAU - 0.6) + NOTCH, v: (i % 2 ? -1 : 1) * (2 + S.df * 1.8) * rnd(0.85, 1.15), set: false }));
}
const tumblers = {
  name: 'The tumblers',
  tip: 'Press to stop each wheel with its pin at the notch, left to right.',
  sets: (S) => (S.df > 0.65 ? 3 : 2),
  window: (S) => 0.55 - S.df * 0.25,   // radians either side of the notch
  init(S) { newSet(S); },
  face: (S) => (S.wrong ? '#2a0e30' : '#1a2c54'),
  update(S, dt) {
    for (const w of S.tum) if (!w.set) w.a += w.v * S.pace * (S.wrong ? 1 + 0.5 * Math.sin(S.t * 3.1) : 1) * dt;
    if (S.wait <= 0 && (S.idle += dt) > 7) { S.idle = 0; S.slip('The line goes slack.', 'slow'); }
  },
  down(S) {
    if (S.wait > 0) return;
    const w = S.tum[S.at], off = Math.abs(angDiff(w.a, NOTCH)), win = this.window(S) + Math.abs(w.v) * 0.05;
    S.idle = 0;
    if (off > win) { S.slip('It slips past.'); return; }
    w.set = true; w.a = NOTCH; S.at++; S.meter += 1 / (3 * this.sets(S));
    const all = S.at >= 3;
    S.good(all ? 'All three. Haul!' : 'Click.', all);
    if (all && S.meter < 0.99) newSet(S);
  },
  up() {},
  draw(S, { px, band, disc, spoke }) {
    const win = this.window(S);
    WHEELS.forEach((x, i) => {
      const w = S.tum[i] || S.tum[2], now = i === S.at;
      disc(x, C, 12, now ? GOLD : INK); disc(x, C, 11, BRASS_D); disc(x, C, 9, '#120c1c');
      band(x, C, 6, 9, '#4a9a40', NOTCH - win, NOTCH + win);
      spoke(x, C, w.a, 0, 8, w.set ? GOLD : CREAM);
      disc(x, C, 2, BRASS);
      px(x - 2, C - 17, 5, 3, now ? GOLD : BRASS); px(x - 1, C - 14, 3, 2, now ? GOLD : BRASS);   // the notch
      px(x - 3, C + 16, 7, 5, INK); if (w.set) px(x - 2, C + 17, 5, 3, GOLD);
    });
  },
};

// ---------------------------------------------------------------- the Free Cays: keep with it, easy does it
const dialA = (v) => Math.PI + clamp(v, 0, 1) * Math.PI;   // 0 lies to the left, 1 to the right, over the top
const glass = {
  name: 'The glass',
  tip: 'Hold to push your needle up, let go to let it fall. Keep it on the fish.',
  pips: false,
  init(S) { S.y = 0.2; S.v = 0; S.fy = 0.55; S.to = 0.55; S.next = 0.9; S.meter = 0.3; S.in = false; },
  half: (S) => 0.17 - S.df * 0.07,
  face: (S) => (S.wrong ? '#2a0e30' : '#12746c'),
  update(S, dt) {
    if ((S.next -= dt * S.pace) <= 0) {
      const reach = 0.22 + S.df * 0.45 + (S.wrong ? 0.1 : 0);
      S.to = clamp(S.fy + rnd(-reach, reach), 0.08, 0.92); S.next = rnd(1, 2) - S.df * 0.4;
    }
    const step = (0.15 + S.df * 0.28) * S.pace * dt; S.fy += clamp(S.to - S.fy, -step, step);
    S.v = clamp(S.v + (S.held ? 1.5 : -1.2) * dt, -0.55, 0.55); S.y += S.v * dt;
    if (S.y < 0 || S.y > 1) { S.y = clamp(S.y, 0, 1); S.v = 0; }
    const was = S.in; S.in = Math.abs(S.fy - S.y) <= this.half(S);
    if (S.wait > 0) return;
    if (S.in && !was) S.note('good');
    S.meter += (S.in ? 0.17 - S.df * 0.05 : -(0.13 + S.df * 0.05)) * dt;
    if (S.meter <= 0) S.lost = 'slow';
  },
  down() {}, up() {},
  draw(S, { px, fish, band, disc, spoke }) {
    const half = this.half(S);
    band(C, C + 8, 0, 34, S.wrong ? '#3a1e58' : '#1e9480', Math.PI, TAU);
    band(C, C + 8, 25, 34, S.in ? GOLD : '#4ad0a8', dialA(S.y - half), dialA(S.y + half));   // your reach
    for (let i = 0; i <= 10; i++) spoke(C, C + 8, dialA(i / 10), i % 5 ? 31 : 28, 33, CREAM, 1);
    const fa = dialA(S.fy);
    spoke(C, C + 8, fa, 4, 26, S.wrong ? PINK : '#ff9a3a', 1);
    fish(C + Math.cos(fa) * 28, C + 8 + Math.sin(fa) * 28, Math.cos(fa) > 0 ? 1 : -1, S.wrong ? PINK : '#ff9a3a');
    spoke(C, C + 8, dialA(S.y), 0, 33, S.in ? GOLD : CREAM, 3);
    disc(C, C + 8, 5, BRASS_D); disc(C, C + 8, 3, BRASS);
  },
};

// ---------------------------------------------------------------- the Reef: a fight for the wheel
export const BRAKE = 5;   // rad/s each second: always the same, so the stopping can be learned
const SPIN_UP = 7;
function newSpin(S) { S.top = (3 + S.df * 1.8) * rnd(0.9, 1.1); S.dir = Math.random() < 0.5 ? 1 : -1; S.rest = false; S.idle = 0; }
const wheel = {
  name: 'The wheel',
  tip: 'Hold to brake the wheel. Stop the gold spoke at the pointer, and let go.',
  need: (S) => (S.df > 0.65 ? 4 : 3),
  window: (S) => 0.5 - S.df * 0.2,
  init(S) { newSpin(S); S.a = rnd(0, TAU); S.v = S.top; },
  face: (S) => (S.wrong ? '#2a0e30' : '#244e50'),
  update(S, dt) {
    if (S.rest) { if (!S.held) { newSpin(S); S.v = 0; } return; }   // it waits under your hand, then the fish takes it again
    const braking = S.held && S.wait <= 0;
    if (braking) S.v = Math.max(0, S.v - BRAKE * dt);
    else S.v = Math.min(S.top, S.v + SPIN_UP * dt);
    S.a += S.dir * S.v * S.pace * (S.wrong ? 1 + 0.25 * Math.sin(S.t * 4) : 1) * dt;
    if (braking && S.v === 0) {
      S.rest = true;
      const off = Math.abs(angDiff(S.a, UP)), w = this.window(S);
      if (off <= w) { const gold = off <= w * 0.4; S.meter += 1 / this.need(S) + 0.001; S.good(gold ? 'Dead on!' : 'You gain line.', gold); }
      else S.slip('It takes line back.');
    }
    if (S.wait <= 0 && (S.idle += dt) > 9) { S.idle = 0; S.slip('It runs free.', 'slow'); }
  },
  down() {}, up() {},
  draw(S, { px, fish, band, disc, spoke }) {
    const w = this.window(S), wood = S.wrong ? PURPLE : '#8a5428';
    band(C, C, 30, 36, '#4a9a40', UP - w, UP + w);
    for (let i = 0; i < 8; i++) {
      const a = S.a + (i * TAU) / 8, gold = i === 0;
      spoke(C, C, a, 8, 30, gold ? GOLD : wood, 3);
      px(C + Math.cos(a) * 31 - 2, C + Math.sin(a) * 31 - 2, gold ? 5 : 4, gold ? 5 : 4, gold ? GOLD : BRASS_D);   // the handles
    }
    band(C, C, 20, 25, INK); band(C, C, 21, 24, wood);
    disc(C, C, 11, INK); disc(C, C, 10, BRASS_D); fish(C, C, S.dir, S.wrong ? PINK : CREAM);
    px(C - 3, 21, 7, 4, CREAM); px(C - 2, 25, 5, 2, CREAM); px(C - 1, 27, 3, 2, CREAM);   // the pointer
  },
};

// ---------------------------------------------------------------- the Lantern Guild: what the light shows
export const GLIMPSE = 0.9;   // s: how long the fish stays seen after the light has passed
function moveFish(S) { S.fa = S.a + S.dir * rnd(1.8, 4.6); S.fr = rnd(14, 30); S.seen = 0; S.tried = false; }
const beam = {
  name: 'The beam',
  tip: 'The fish shows where the light passes. Press while the light is on it.',
  need: (S) => (S.df > 0.65 ? 5 : 4),
  window: (S) => 0.42 - S.df * 0.2,   // radians ahead of the fish; behind it, the eye's own lateness is forgiven too
  init(S) { S.a = rnd(0, TAU); S.dir = 1; S.passes = 0; moveFish(S); },
  face: () => '#120e1e',
  speed: (S) => (1.9 + S.df * 1.5) * S.pace,
  update(S, dt) {
    const before = angDiff(S.a, S.fa);
    S.a += S.dir * this.speed(S) * dt;
    const after = angDiff(S.a, S.fa);
    if (before < 0 && after >= 0 && Math.abs(before) < 1) S.seen = GLIMPSE; else S.seen = Math.max(0, S.seen - dt);
    S.fa += dt * (S.wrong ? 0.35 * Math.sin(S.t * 2.3) : S.df * 0.12);   // it creeps
    if (before < 1.6 && after >= 1.6) {   // the light has gone by
      if (!S.tried && S.wait <= 0 && ++S.passes >= 3) { S.passes = 0; S.slip('It slips into the dark.', 'slow'); }
      S.tried = false;
    }
  },
  down(S) {
    if (S.wait > 0) return;
    const d = angDiff(S.a, S.fa) * S.dir, w = this.window(S);
    S.tried = true;
    if (d < -w || d > w + this.speed(S) * 0.22) { S.slip('Only dark water.'); return; }
    const gold = Math.abs(d) <= w * 0.6;
    S.meter += 1 / this.need(S) + 0.001; S.passes = 0;
    S.good(gold ? 'Full in the light!' : 'Caught in the edge of it.', gold); moveFish(S);
  },
  up() {},
  draw(S, { px, fish, band, disc, spoke }) {
    const col = S.wrong ? PINK : GOLD, glow = S.wrong ? PURPLE : '#8a6a20';
    for (const r of [13, 24, 35]) band(C, C, r, r + 1, '#2a2436');
    spoke(C, C, 0, 0, 36, '#2a2436', 1); spoke(C, C, Math.PI, 0, 36, '#2a2436', 1); spoke(C, C, UP, 0, 36, '#2a2436', 1); spoke(C, C, -UP, 0, 36, '#2a2436', 1);
    band(C, C, 0, 36, glow, S.a - 0.7, S.a, true);
    band(C, C, 0, 36, glow, S.a - 0.22, S.a);
    spoke(C, C, S.a, 0, 36, col, 2);
    if (S.seen > 0) fish(C + Math.cos(S.fa) * S.fr, C + Math.sin(S.fa) * S.fr, Math.sin(S.fa) > 0 ? -1 : 1, S.seen > GLIMPSE * 0.45 ? CREAM : '#7a7288');
    disc(C, C, 5, BRASS_D); disc(C, C, 3, col);
  },
};

// ---------------------------------------------------------------- the Drowned: it points, when it will
function wander(S) { S.phase = 'wander'; S.left = rnd(0.6, 1.5); S.jit = 0; }
const compass = {
  name: 'The compass',
  tip: 'Press when the needle comes to rest on the fish. Not before.',
  need: (S) => (S.df > 0.65 ? 4 : 3),
  hold: (S) => 1.05 - S.df * 0.5,   // s: how long it rests there
  init(S) { S.a = rnd(0, TAU); S.fa = rnd(0, TAU); S.to = S.a; S.passed = 0; wander(S); },
  face: (S) => (S.wrong ? '#2a0e30' : '#4a5a64'),
  update(S, dt) {
    if ((S.left -= dt * S.pace) <= 0) {
      if (S.phase === 'wander') {
        const feint = Math.random() < 0.25 + S.df * 0.25;
        S.phase = feint ? 'feint' : 'rest';
        S.to = feint ? S.fa + rnd(0.7, 2.2) * (Math.random() < 0.5 ? -1 : 1) : S.fa;
        S.left = 0.18 + (feint ? rnd(0.5, 0.9) : this.hold(S));
      } else {
        if (S.phase === 'rest' && S.wait <= 0 && ++S.passed >= 3) { S.passed = 0; S.slip('It pointed, and you let it.', 'slow'); }
        wander(S);
      }
    }
    if (S.phase === 'wander') { if ((S.jit -= dt) <= 0) { S.jit = rnd(0.12, 0.3); S.to = S.a + rnd(-2.6, 2.6); } }
    const turn = (S.phase === 'wander' ? 7 : 16) * dt; S.a += clamp(angDiff(S.to, S.a), -turn, turn);
    if (S.wrong) S.fa += 0.12 * dt;
    if (S.phase === 'rest' && S.wrong) S.to = S.fa;
  },
  down(S) {
    if (S.wait > 0) return;
    if (S.phase !== 'rest' || Math.abs(angDiff(S.a, S.fa)) > 0.2) { S.slip(S.phase === 'feint' ? 'It pointed at nothing.' : 'It was still looking.'); wander(S); return; }
    S.meter += 1 / this.need(S) + 0.001; S.passed = 0; S.good('There!', true);
    S.fa += rnd(1.4, 4.8); wander(S);
  },
  up() {},
  draw(S, { px, fish, band, disc, spoke }) {
    band(C, C, 33, 36, INK);
    for (let i = 0; i < 32; i++) spoke(C, C, (i * TAU) / 32, i % 8 ? 30 : 25, 32, i % 8 ? '#8a9498' : CREAM, 1);
    disc(C, C, 22, S.wrong ? '#220c38' : '#2a3440');
    fish(C + Math.cos(S.fa) * 28, C + Math.sin(S.fa) * 28, Math.cos(S.fa) > 0 ? -1 : 1, S.wrong ? PINK : GOLD);
    spoke(C, C, S.a, 0, 24, RED, 3); spoke(C, C, S.a + Math.PI, 0, 16, CREAM, 3);
    px(C + Math.cos(S.a) * 24 - 2, C + Math.sin(S.a) * 24 - 2, 4, 4, RED);
    disc(C, C, 4, BRASS_D); disc(C, C, 2, BRASS);
  },
};

/** which sea has which fight; a sea not here (home, the still water) keeps the bite ring */
export const GAMES = { crown: tumblers, free: glass, reef: wheel, lantern: beam, drowned: compass };
