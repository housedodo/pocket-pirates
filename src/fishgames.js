// One fight per sea (owner, 2026-12-25: "one fishing minigame per sea/location, that vary from each other but all can be done just
// spacebar/click like the first"). Home Sound keeps the bite ring (fishing.js); these five take its place in the other waters. All of
// them use one button: press, hold, let go. fishing.js owns the cast, the bite, the catch; a game here only decides won or lost.
//   crown    the sounding     hold to let the line down, let go level with the fish
//   free     easy water       hold to raise the loop, let go to let it sink; keep the fish inside it
//   reef     the run          hold to haul; let go when the fish runs, or the line parts
//   lantern  the answer       the fish flashes a light; give it back: a tap is short, a hold is long
//   drowned  the breathing    tap to haul while the water falls; be still while it rises
// A game is { name, tip, init(S), update(S, dt), down(S), up(S), draw(S, P) }. S is the fight: meter (the catch, 0..1; a game wins at
// 1), miss (three and it is gone), df (0.2 to 0.97), wrong (a dark fish or deep dread), pace (a swell hurries things), held, say,
// wait (the first moment, when a press is not yet counted), flash. S.note(kind) rings the soft note, S.slip(line) is a miss.
// No imports: the numbers are checked in Node (scripts/fishgame_checks.mjs).

const rnd = (a, b) => a + Math.random() * (b - a);
const clamp01 = (v) => (v < 0 ? 0 : v > 1 ? 1 : v);

/** a new fight for one of the games below. note: what to ring ('good' | 'gold' | 'miss') */
export function newFight({ df, wrong = false, rough = false, note = () => {} }) {
  const S = {
    df, wrong, pace: rough ? 1.25 : 1, meter: 0.3, miss: 0, held: false, say: '', wait: 0.7, flash: 0, flashCol: '', t: 0, lost: '', note,
    good(line, gold = false) { S.say = line; S.flash = 0.25; S.flashCol = gold ? GOLD : CREAM; note(gold ? 'gold' : 'good'); },
    slip(line, why = 'miss') { S.miss++; S.flash = 0.3; S.flashCol = RED; S.say = S.miss >= 3 ? '' : `${line} ${3 - S.miss} left.`; note('miss'); if (S.miss >= 3) S.lost = why; },
  };
  return S;
}
/** one frame; returns 'won', the reason it was lost, or '' */
export function stepFight(game, S, dt) {
  S.t += dt; S.flash = Math.max(0, S.flash - dt); if (S.wait > 0) S.wait -= dt;
  game.update(S, dt);
  S.meter = clamp01(S.meter);
  return S.lost || (S.meter >= 1 ? 'won' : '');
}

// ---------------------------------------------------------------- the drawing (128 x 128, shown at 2x: hard pixels only)
const INK = '#2c1a0c', WOOD = '#6a4424', CREAM = '#f4ead0', GOLD = '#ffd23a', RED = '#c8402a', PINK = '#ff30c8', PURPLE = '#6a1a68';
const FISH_ROWS = ['.....XXXX....', 'X...XXXXXXX..', 'XX.XXXXXXXXX.', 'XXXXXXXXX.XXX', 'XX.XXXXXXXXX.', 'X...XXXXXXX..', '.....XXX.....'];
function pen(g) {
  const px = (x, y, w, h, c) => { g.fillStyle = c; g.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h)); };
  /** the fish, centred on (x, y), its head to the right when dir > 0 */
  const fish = (x, y, dir, col) => FISH_ROWS.forEach((row, j) => { for (let i = 0; i < row.length; i++) if (row[i] === 'X') px(x + (dir > 0 ? i - 6 : 6 - i), y - 3 + j, 1, 1, col); });
  /** water in bands, lighter at the top, with a dither between them */
  const water = (cols) => cols.forEach((c, k) => {
    const y = 4 + k * (120 / cols.length);
    px(4, y, 120, 120 / cols.length + 1, c);
    if (k) for (let x = 4; x < 124; x += 2) { px(x, y, 1, 1, cols[k - 1]); px(x + 1, y + 1, 1, 1, cols[k - 1]); }
  });
  return { px, fish, water };
}
/** the frame every sea shares: the catch up the right side, the misses in the top left corner */
export function drawFight(game, S, g) {
  const P = pen(g), { px } = P;
  px(0, 0, 128, 128, INK); px(2, 2, 124, 124, S.wrong ? PURPLE : WOOD); px(4, 4, 120, 120, INK);
  game.draw(S, P);
  px(113, 8, 9, 112, INK); px(115, 10, 5, 108, '#1a0e06');
  const h = Math.round(108 * clamp01(S.meter));
  px(115, 118 - h, 5, h, S.wrong ? PINK : CREAM); px(115, 118 - h, 5, 2, GOLD);
  if (game.pips !== false) for (let i = 0; i < 3; i++) { px(6 + i * 9, 6, 7, 7, INK); px(7 + i * 9, 7, 5, 5, i < S.miss ? RED : WOOD); }
  if (S.flash > 0) { const c = S.flashCol; px(2, 2, 124, 2, c); px(2, 124, 124, 2, c); px(2, 2, 2, 124, c); px(124, 2, 2, 124, c); }
}

// ---------------------------------------------------------------- the Crown: measure it
const TOP = 20, BOT = 116;
function newDepth(S) {
  let y; do { y = rnd(TOP + 26, BOT - 12); } while (Math.abs(y - (S.fy || 0)) < 16);
  S.fy = y; S.fx = rnd(46, 82); S.dir = Math.random() < 0.5 ? -1 : 1;
}
const sounding = {
  name: 'The sounding',
  tip: 'Hold to let the line down. Let go level with the fish.',
  init(S) { S.lead = TOP; S.down_ = false; S.up_ = false; S.fy = 0; newDepth(S); },
  window: (S) => 9 - S.df * 4,   // how far off the fish's depth the hook may stop
  update(S, dt) {
    S.fy += Math.sin(S.t * (1.3 + S.df)) * (S.df * 7 + (S.wrong ? 6 : 0)) * dt;   // it will not hold still
    S.fx += S.dir * (6 + S.df * 10) * dt; if (S.fx < 36 || S.fx > 94) { S.dir = -S.dir; S.fx = Math.max(36, Math.min(94, S.fx)); }
    if (S.down_) { S.lead += (34 + S.df * 30) * S.pace * dt; if (S.lead >= BOT) { S.lead = BOT; this.stop(S); } }
    else if (S.up_) { S.lead -= 130 * dt; if (S.lead <= TOP) { S.lead = TOP; S.up_ = false; } }
    S.meter -= 0.008 * dt; if (S.meter <= 0) S.lost = 'slow';
  },
  down(S) { if (S.wait > 0 || S.up_ || S.down_) return; S.down_ = true; },
  up(S) { if (S.down_) this.stop(S); },
  stop(S) {
    S.down_ = false; S.up_ = true;
    const off = Math.abs(S.lead - S.fy), w = this.window(S);
    if (off <= w) { const gold = off <= w * 0.35; S.meter += gold ? 0.34 : 0.24; S.good(gold ? 'Dead level!' : 'It is on.', gold); newDepth(S); }
    else S.slip(S.lead < S.fy ? 'Too shallow.' : 'Too deep.');
  },
  draw(S, { px, fish, water }) {
    water(S.wrong ? ['#3a1a5a', '#2e1248', '#220c38', '#16082a'] : ['#2a6ab8', '#1e5298', '#163e7a', '#102c5a']);
    px(4, 4, 120, TOP - 6, '#a87a4a'); px(4, TOP - 3, 120, 2, INK);   // the deck's edge
    for (let y = TOP + 8; y < BOT; y += 8) px(8, y, (y - TOP) % 24 === 0 ? 10 : 5, 1, CREAM);   // the marks on the rule
    fish(S.fx, S.fy, S.dir, S.wrong ? PINK : GOLD);
    px(64, TOP - 4, 1, S.lead - TOP + 4, CREAM); px(61, S.lead - 1, 7, 3, INK); px(62, S.lead, 5, 1, CREAM); px(64, S.lead + 2, 1, 3, CREAM);
  },
};

// ---------------------------------------------------------------- the Free Cays: keep with it
const easy = {
  name: 'Easy water',
  tip: 'Hold to raise the loop, let go to let it sink. Keep the fish in it.',
  pips: false,
  init(S) { S.y = 80; S.v = 0; S.fy = 80; S.to = 60; S.next = 0.8; S.meter = 0.35; S.in = false; },
  half: (S) => 19 - S.df * 8,
  update(S, dt) {
    if ((S.next -= dt * S.pace) <= 0) {
      const reach = 24 + S.df * 56 + (S.wrong ? 12 : 0);
      S.to = Math.max(14, Math.min(112, S.fy + rnd(-reach, reach))); S.next = rnd(0.9, 1.9) - S.df * 0.4;
    }
    const step = (18 + S.df * 34) * S.pace * dt; S.fy += Math.max(-step, Math.min(step, S.to - S.fy));
    const half = this.half(S);
    S.v = Math.max(-62, Math.min(62, S.v + (S.held ? -170 : 140) * dt)); S.y += S.v * dt;
    if (S.y < 8 + half) { S.y = 8 + half; S.v = 0; }
    if (S.y > 120 - half) { S.y = 120 - half; S.v = 0; }
    const was = S.in; S.in = Math.abs(S.fy - S.y) <= half + 2;
    if (S.in && !was && S.wait <= 0) S.note('good');
    if (S.wait <= 0) S.meter += (S.in ? 0.17 - S.df * 0.05 : -(0.13 + S.df * 0.05)) * dt;
    if (S.meter <= 0) S.lost = 'slow';
  },
  down() {}, up() {},
  draw(S, { px, fish, water }) {
    water(S.wrong ? ['#4a2a6a', '#3a1e58', '#2a1244', '#1c0a32'] : ['#4ad0a8', '#2eb494', '#1e9480', '#12746c']);
    for (let i = 0; i < 6; i++) { const x = 10 + i * 18, s = Math.round(Math.sin(S.t * 1.6 + i) * 2); for (let k = 0; k < 4 + (i % 3) * 2; k++) px(x + (k > 2 ? s : 0), 118 - k * 3, 2, 3, S.wrong ? PURPLE : '#1a5a3a'); }   // weed
    const half = this.half(S), c = S.in ? GOLD : CREAM;
    px(44, S.y - half, 40, 2, c); px(44, S.y + half - 2, 40, 2, c);
    px(44, S.y - half, 2, 6, c); px(82, S.y - half, 2, 6, c); px(44, S.y + half - 6, 2, 6, c); px(82, S.y + half - 6, 2, 6, c);
    fish(64, S.fy, Math.sin(S.t * 2.2) > 0 ? 1 : -1, S.wrong ? PINK : '#ff9a3a');
  },
};

// ---------------------------------------------------------------- the Reef: give and take
function calm(S) { S.phase = 'calm'; S.left = rnd(1.3, 2.6) - S.df * 0.4; }
const run = {
  name: 'The run',
  tip: 'Hold to haul. When the fish thrashes, let go before it runs.',
  init(S) { S.ten = 0; S.fx = 90; calm(S); S.left += 0.5; },
  tell: (S) => (S.wrong ? 0.4 : 0.55) - S.df * 0.12,
  update(S, dt) {
    if ((S.left -= dt * S.pace) <= 0) {
      if (S.phase === 'calm') { S.phase = 'tell'; S.left = this.tell(S) * S.pace; }
      else if (S.phase === 'tell') { S.phase = 'run'; S.left = rnd(0.6, 1.0) + S.df * 0.5; }
      else calm(S);
    }
    const running = S.phase === 'run';
    S.ten = clamp01(S.ten + (S.held ? (running ? 1.5 + S.df * 0.8 : 0.1 + S.df * 0.08) : -0.55) * dt);
    if (S.wait <= 0) S.meter += (S.held ? (running ? 0.02 : 0.19 - S.df * 0.07) : running ? -0.02 : -(0.035 + S.df * 0.025)) * dt;
    if (S.ten >= 1) { S.ten = 0; S.held = false; S.meter -= 0.08; S.slip('The line parts a strand.', 'strain'); calm(S); }
    if (S.meter <= 0) S.lost = 'slow';
    S.fx = 28 + (1 - S.meter) * 68;
  },
  down(S) { if (S.wait <= 0 && S.phase === 'run') S.ten += 0.35; },   // snatching at a running fish jerks the line
  up() {},
  draw(S, { px, fish, water }) {
    water(S.wrong ? ['#4a2450', '#381a44', '#2a1236', '#1c0a28'] : ['#6aa898', '#4a8a7e', '#356c66', '#244e50']);
    for (const [x, h] of [[10, 22], [22, 12], [50, 17], [78, 9], [94, 25]]) { px(x, 120 - h, 6, h, S.wrong ? PURPLE : '#8a4a4a'); px(x - 4, 120 - h * 0.7, 4, 3, S.wrong ? PURPLE : '#8a4a4a'); px(x + 6, 120 - h * 0.5, 5, 3, S.wrong ? PURPLE : '#a86a52'); }   // coral
    const thrash = S.phase === 'tell', fy = 66 + (S.phase === 'run' ? Math.sin(S.t * 22) * 5 : thrash ? Math.sin(S.t * 40) * 3 : Math.sin(S.t * 3) * 2);
    const line = S.ten > 0.7 ? RED : S.ten > 0.4 ? GOLD : CREAM;
    for (let i = 0; i <= 40; i++) px(8 + (S.fx - 14) * i / 40, 26 + (fy - 26) * i / 40 + (S.held ? 0 : Math.sin((i / 40) * Math.PI) * 9), 1, 1, line);
    fish(S.fx, fy, S.phase === 'run' ? 1 : -1, S.wrong ? PINK : thrash && Math.floor(S.t * 12) % 2 ? CREAM : GOLD);
    if (thrash || S.phase === 'run') for (let k = 0; k < 6; k++) px(S.fx + Math.cos(k * 1.05 + S.t * 9) * 12, fy + Math.sin(k * 1.05 + S.t * 9) * 9, 2, 2, CREAM);   // white water
    if (thrash) { px(S.fx - 1, fy - 20, 3, 8, RED); px(S.fx - 1, fy - 10, 3, 3, RED); }
    px(30, 10, 68, 9, INK); px(32, 12, 64, 5, '#1a0e06'); px(32, 12, 64 * S.ten, 5, line);   // the strain on the line
  },
};

// ---------------------------------------------------------------- the Lantern Guild: answer the light
export const LONG_PRESS = 0.3;   // s: held this long, a press is long
function newCall(S) {
  const n = 2 + (S.df > 0.45 ? 1 : 0) + (S.df > 0.75 ? 1 : 0);
  S.seq = Array.from({ length: n }, () => (Math.random() < 0.5 ? 0 : 1));
  if (n > 1 && S.seq.every((v) => v === S.seq[0])) S.seq[1 + Math.floor(Math.random() * (n - 1))] ^= 1;   // never all one kind
  replay(S);
}
function replay(S) { S.at = 0; S.phase = 'show'; S.i = 0; S.clock = 0.7; S.lit = false; S.press = -1; S.idle = 0; }
const answer = {
  name: 'The answer',
  tip: 'Watch its light, then give it back: tap for short, hold for long.',
  init(S) { S.meter = 0.04; newCall(S); },
  need: (S) => (S.df > 0.6 ? 3 : 2),   // how many calls bring it in
  update(S, dt) {
    if (S.phase === 'show') {
      if ((S.clock -= dt * S.pace * (S.wrong ? 1.2 : 1)) > 0) return;
      if (S.lit) { S.lit = false; S.i++; S.clock = 0.25; }
      else if (S.i < S.seq.length) { S.lit = true; S.clock = S.seq[S.i] ? 0.7 - S.df * 0.15 : 0.22; }
      else { S.phase = 'give'; S.idle = 0; S.say = 'Your turn.'; }
      return;
    }
    if (S.press >= 0) S.press += dt;
    else if ((S.idle += dt) > 5) { S.slip('It waited.', 'slow'); replay(S); }
  },
  down(S) { if (S.wait > 0 || S.phase !== 'give') return; S.press = 0; },
  up(S) {
    if (S.phase !== 'give' || S.press < 0) return;
    const long = S.press >= LONG_PRESS ? 1 : 0; S.press = -1; S.idle = 0;
    if (long !== S.seq[S.at]) { S.slip('Not its light.'); replay(S); return; }
    S.at++; S.note('good');
    if (S.at >= S.seq.length) { S.meter += 1.0 / this.need(S); S.good('It answers.', true); if (S.meter < 0.98) newCall(S); else S.meter = 1; }
  },
  draw(S, { px, fish, water }) {
    water(['#2a2436', '#221c30', '#1a1428', '#120e1e']);
    const on = (S.phase === 'show' && S.lit) || S.press >= 0, col = S.wrong ? PINK : GOLD, long = S.press >= LONG_PRESS;
    const r = on ? (long ? 24 : 19) : 0;
    for (let y = -r; y <= r; y += 2) for (let x = -r; x <= r; x += 2) if (x * x + y * y <= r * r && ((x + y) / 2) % 2 === 0) px(60 + x, 54 + y, 2, 2, S.wrong ? PURPLE : '#8a6a20');   // the glow, dithered
    fish(60, 54, 1, on ? col : '#5a5268'); px(66, 53, 3, 3, on ? CREAM : '#5a5268');
    const n = S.seq.length, x0 = 60 - (n * 20 - 4) / 2;
    for (let i = 0; i < n; i++) {
      const shown = S.phase === 'show' ? i < S.i || (i === S.i && S.lit) : i < S.at, w = shown ? (S.seq[i] ? 16 : 6) : 16;
      px(x0 + i * 20, 96, 16, 8, INK);
      if (shown) px(x0 + i * 20 + (16 - w) / 2, 98, w, 4, S.phase === 'show' ? col : CREAM); else px(x0 + i * 20 + 7, 99, 2, 2, WOOD);
    }
    if (S.phase === 'give') { px(30, 112, 60, 5, INK); px(32, 113, 56 * clamp01(Math.max(0, S.press) / LONG_PRESS), 3, long ? col : CREAM); }   // full = long
  },
};

// ---------------------------------------------------------------- the Drowned: haul between breaths
function breathe(S, falls) {
  S.falls = falls; S.t0 = 0;
  const odd = S.wrong ? rnd(0.55, 1.5) : rnd(0.85, 1.15);
  S.dur = (falls ? 2.3 - S.df * 0.9 : 1.2 + S.df * 0.3) * odd;
}
export const BREATH_GRACE = 0.18;   // s: a tap just after the water turns is still forgiven
export const WARN = 0.4;            // s: the water shows it is about to turn
const breathing = {
  name: 'The breathing',
  tip: 'Tap to haul while the water falls. Be still while it rises.',
  init(S) { S.meter = 0.35; S.last = -1; S.pull = 0; breathe(S, true); S.dur += 0.6; },
  update(S, dt) {
    S.t0 += dt * S.pace; S.pull = Math.max(0, S.pull - dt);
    if (S.t0 >= S.dur) breathe(S, !S.falls);
    if (S.wait <= 0) S.meter -= (0.022 + S.df * 0.022) * dt;
    if (S.meter <= 0) S.lost = 'slow';
  },
  down(S) {
    if (S.wait > 0 || S.t - S.last < 0.11) return; S.last = S.t;
    if (S.falls) { S.meter += 0.075 - S.df * 0.03; S.pull = 0.12; S.note('good'); }
    else if (S.t0 > BREATH_GRACE) { S.meter -= 0.1; S.slip('It felt you pull.'); breathe(S, false); }
  },
  up() {},
  draw(S, { px, fish }) {
    const k = clamp01(S.t0 / S.dur), top = Math.round(34 + 30 * (S.falls ? k : 1 - k)), soon = S.dur - S.t0 < WARN;
    px(4, 4, 120, 120, S.wrong ? '#2a0e30' : '#b8b4a4');   // the sky
    px(4, top, 120, 124 - top, S.wrong ? '#3a1a5a' : S.falls ? '#6a7a80' : '#2a3440');
    px(4, top + 22, 120, 102 - top, S.wrong ? '#220c38' : S.falls ? '#4a5a64' : '#1a222c');
    for (let x = 4; x < 124; x += 6) px(x, top + Math.round(Math.sin(x * 0.2 + S.t * 3)), 4, 2, soon ? GOLD : S.falls ? CREAM : '#8a9498');
    for (const [x, h] of [[14, 62], [92, 74]]) { px(x, 124 - h, 9, h, '#3a3a34'); px(x - 2, 124 - h, 13, 4, '#4a4a40'); }   // drowned columns
    const fy = 104 - S.meter * 34 - (S.pull > 0 ? 3 : 0);
    px(64, 26, 1, fy - 26, CREAM); px(58, 22, 13, 4, WOOD);
    fish(62, fy, Math.sin(S.t * 1.4) > 0 ? 1 : -1, S.wrong ? PINK : CREAM);
    // the sign beside it: an arrow down to haul, a bar to be still
    if (S.falls) { px(30, 12, 6, 8, INK); px(32, 12, 2, 10, CREAM); for (let i = 0; i < 5; i++) px(29 + i, 19 + i, 8 - i * 2, 1, CREAM); }
    else { px(26, 14, 16, 7, INK); px(28, 16, 12, 3, RED); }
  },
};

/** which sea has which fight; a sea not here (home, the still water) keeps the bite ring */
export const GAMES = { crown: sounding, free: easy, reef: run, lantern: answer, drowned: breathing };
