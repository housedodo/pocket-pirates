// The fights with the other three leviathans (owner, 2026-12-26: "all of them will need a special equipment... build special minigames for
// them"; systems/leviathans.js). The same shape as the seas' fights (fishgames.js: init, update, down, up, draw, one button), each its own
// game, none of them the great fish's reel (greatfish.js):
//   the arms     (kraken, the grapnel)  a hook sweeps round the ship; press when it is over an arm that is coming in. Later, ink.
//   the harpoon  (shark)                the fin circles; hold to draw back, let go to throw, leading it. When it turns on you, jab.
//   the pot      (crab)                 the pot swings on its rope; press as it passes the mark to haul. Never while a claw is out.
// Three mistakes and it is gone. No imports: the numbers are checked in Node (scripts/fishgame_checks.mjs).

const TAU = Math.PI * 2, UP = -Math.PI / 2, C = 64;
const rnd = (a, b) => a + Math.random() * (b - a);
const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
const diff = (a, b) => { let d = (a - b) % TAU; if (d > Math.PI) d -= TAU; if (d < -Math.PI) d += TAU; return d; };
const stageOf = (S) => Math.min(2, Math.floor(S.meter * 3));

// ---------------------------------------------------------------- the kraken: keep its arms off the ship
export const ARMS = [
  { speed: 2.3, max: 1, life: 5.4, win: 0.28, gap: 1.1, ink: false },
  { speed: 2.8, max: 2, life: 5.2, win: 0.25, gap: 0.9, ink: false },
  { speed: 3.2, max: 2, life: 4.6, win: 0.23, gap: 0.8, ink: true },
];
export const ARMS_NEED = 10;
export const armsFight = {
  name: 'The arms',
  tip: 'Press as the hook passes over an arm. Never at empty water.',
  init(S) { S.ptr = UP; S.dir = 1; S.arms = []; S.spawn = 0.4; S.hits = 0; S.ink = 0; S.inkIn = 3; },
  face: () => '#10343a',
  update(S, dt) {
    const P = ARMS[stageOf(S)];
    S.ptr += S.dir * P.speed * S.pace * dt;
    if (S.wait > 0) return;
    if (P.ink) { if (S.ink > 0) S.ink -= dt; else if ((S.inkIn -= dt) <= 0) { S.ink = 0.8; S.inkIn = rnd(2.5, 4.5); S.say = 'Ink!'; } } else S.ink = 0;
    if (S.arms.length < P.max && (S.spawn -= dt) <= 0) {
      const taken = S.arms.map((a) => a.i), free = [0, 1, 2, 3, 4, 5, 6, 7].filter((i) => !taken.includes(i) && Math.abs(diff((i * TAU) / 8, S.ptr)) > 0.8);
      const i = free[Math.floor(Math.random() * free.length)];
      if (i !== undefined) { S.arms.push({ i, a: (i * TAU) / 8, t: 0 }); S.spawn = P.gap; }
    }
    for (const arm of [...S.arms]) {
      arm.t += dt / P.life;
      if (arm.t >= 1) { S.arms.splice(S.arms.indexOf(arm), 1); S.slip('It has hold of the rail.'); }
    }
  },
  down(S) {
    if (S.wait > 0) return;
    const P = ARMS[stageOf(S)], hit = S.arms.find((a) => Math.abs(diff(S.ptr, a.a)) < P.win);
    if (!hit) { S.slip('The iron strikes water.'); return; }
    const late = hit.t > 0.7;
    S.arms.splice(S.arms.indexOf(hit), 1); S.hits++; S.meter = S.hits / ARMS_NEED + 0.001; S.dir *= -1;
    S.good(S.hits >= ARMS_NEED ? 'It lets go!' : late ? 'Off the rail!' : 'Hooked, and thrown back.', late || S.hits >= ARMS_NEED);
  },
  up() {},
  draw(S, { px, band, disc, spoke }) {
    const P = ARMS[stageOf(S)];
    for (const r of [20, 31]) band(C, C, r, r + 1, '#18484c');
    if (S.ink <= 0) {
      for (const arm of S.arms) {   // an arm comes in from the rim, curling; red when it is nearly on you
        const reach = 38 - (38 - 11) * arm.t, hot = arm.t > 0.7 && Math.sin(S.t * 18) > 0;
        for (let r = 38; r >= reach; r -= 1) {
          const a = arm.a + Math.sin(r * 0.34 + S.t * 3 + arm.i) * 0.09 * ((38 - r) / 14), w = Math.max(2, 2 + (r - reach) * 0.22);
          px(C + Math.cos(a) * r - w / 2, C + Math.sin(a) * r - w / 2, w, w, hot ? '#c8402a' : '#9a3a50');
          if (Math.round(r) % 4 === 0) px(C + Math.cos(a) * r - 1, C + Math.sin(a) * r - 1, 2, 2, '#e8c0a8');
        }
      }
    } else { disc(C, C, 38, '#0a0810'); band(C, C, 20, 30, '#181220', 0, TAU, true); }
    // the ship, and the hook going round her
    disc(C, C, 8, '#2c1a0c'); px(C - 3, C - 7, 6, 13, '#8a5428'); px(C - 2, C - 9, 4, 2, '#8a5428'); px(C - 5, C - 2, 10, 4, '#f4ead0');
    band(C, C, 30, 37, '#c79537', S.ptr - P.win, S.ptr + P.win, true);
    spoke(C, C, S.ptr, 9, 36, '#ffd23a', 2);
    const x = C + Math.cos(S.ptr) * 34, y = C + Math.sin(S.ptr) * 34;
    px(x - 3, y - 3, 7, 7, '#2c1a0c'); px(x - 2, y - 2, 5, 5, '#c8ccd0');
  },
};

// ---------------------------------------------------------------- the shark: lead it, throw, and fend it off
export const HARPOON = [
  { speed: 1.42, tol: 5.3, turn: [4.5, 6], charge: 1.5 },
  { speed: 1.88, tol: 4.5, turn: [3.6, 5], charge: 1.2 },
  { speed: 2.33, tol: 4.2, turn: [3, 4.2], charge: 1.05 },
];
export const BARRELS = 5, FLIGHT = 0.28, DRAW_T = 1.1, JAB_R = 13, JAB_W = 4.5;
export const reachOf = (t) => 8 + 32 * clamp(t / DRAW_T, 0, 1);
function circle(S) { const P = HARPOON[stageOf(S)]; S.phase = 'circle'; S.next = rnd(P.turn[0], P.turn[1]); }
function newRadius(S) { S.rTo = rnd(22, 34); S.rNext = rnd(1.8, 3); }
export const harpoonFight = {
  name: 'The harpoon',
  tip: 'Hold to draw back, let go to throw ahead of the fin. When it turns in, jab at the gold ring.',
  init(S) { S.th = rnd(0, TAU); S.dir = 1; S.r = 28; newRadius(S); S.drawing = false; S.draw = 0; S.fly = 0; S.barrels = 0; circle(S); },
  face: () => '#12606c',
  update(S, dt) {
    const P = HARPOON[stageOf(S)];
    if (S.fly > 0 && (S.fly -= dt) <= 0) {   // it lands
      const x = Math.cos(S.th) * S.r, y = Math.sin(S.th) * S.r, d = Math.hypot(x, y + S.cast);
      if (d < P.tol) {
        S.barrels++; S.meter = S.barrels / BARRELS + 0.001;
        S.good(S.barrels >= BARRELS ? 'It rolls over!' : 'Stuck fast. A barrel more.', true);
        S.dir *= -1; newRadius(S); if (S.phase === 'circle') circle(S);
      } else S.slip('Only water.');
    }
    if (S.phase === 'charge') {
      S.r -= S.v * dt;
      if (S.r < JAB_R - JAB_W - 2) { S.slip('It strikes the hull.'); S.r = 26; circle(S); }
      return;
    }
    S.th += S.dir * P.speed * S.pace * dt;
    if ((S.rNext -= dt) <= 0) newRadius(S);
    S.r += clamp(S.rTo - S.r, -9 * dt, 9 * dt);
    if (S.drawing) S.draw += dt;
    if (S.wait <= 0 && S.fly <= 0 && (S.next -= dt) <= 0) {
      S.phase = 'charge'; S.drawing = false; S.r = Math.max(S.r, 27); S.v = (S.r - JAB_R) / P.charge; S.say = 'It turns on you. Jab!';
    }
  },
  down(S) {
    if (S.wait > 0) return;
    if (S.phase === 'charge') {
      if (Math.abs(S.r - JAB_R) <= JAB_W) { S.good('Off with you!'); newRadius(S); S.r = 24; circle(S); }
      else { S.slip('Too soon.'); S.r = 26; circle(S); }
      return;
    }
    if (S.fly <= 0) { S.drawing = true; S.draw = 0; }
  },
  up(S) {
    if (!S.drawing || S.phase !== 'circle') return;
    S.drawing = false; S.cast = reachOf(S.draw); S.fly = FLIGHT;
  },
  draw(S, { px, band, disc, spoke }) {
    for (const r of [22, 34]) band(C, C, r, r + 1, '#1c7c88');
    band(C, C, JAB_R - 1, JAB_R + 1, S.phase === 'charge' ? '#ffd23a' : '#4a9aa0');
    // the fin, and its wake behind it
    for (let i = 3; i >= 1; i--) { const a = S.th - S.dir * i * 0.17; if (S.phase !== 'charge') px(C + Math.cos(a) * S.r - 1, C + Math.sin(a) * S.r - 1, 2, 2, '#bfe8e8'); }
    const fx = C + Math.cos(S.th) * S.r, fy = C + Math.sin(S.th) * S.r, hot = S.phase === 'charge' && Math.sin(S.t * 20) > 0;
    for (let j = 0; j < 7; j++) px(fx - 1 - j * 0.6, fy - 5 + j, 2 + j, 1, hot ? '#c8402a' : '#2a3a44');
    px(fx - 6, fy + 2, 12, 1, '#f4ead0');
    // the ship, and the harpoon: how far it will carry while you hold, then in the air
    px(C - 3, C - 6, 6, 13, '#8a5428'); px(C - 2, C - 8, 4, 2, '#8a5428'); px(C - 5, C - 1, 10, 4, '#f4ead0');
    if (S.drawing) {
      const reach = reachOf(S.draw);
      for (let r = 9; r < reach; r += 4) px(C - 1, C - r, 2, 2, '#f4ead0');
      px(C - 4, C - reach - 1, 9, 2, '#ffd23a');
    }
    if (S.fly > 0) { const r = S.cast * (1 - S.fly / FLIGHT); spoke(C, C, UP, Math.max(0, r - 9), r, '#c8ccd0', 2); }
    for (let i = 0; i < S.barrels; i++) { const a = S.th - S.dir * (0.6 + i * 0.34), x = C + Math.cos(a) * (S.r + 2), y = C + Math.sin(a) * (S.r + 2) + Math.sin(S.t * 6 + i); px(x - 3, y - 2, 6, 5, '#2c1a0c'); px(x - 2, y - 1, 4, 3, '#c8803a'); }
    disc(C, C, 2, '#c79537');
  },
};

// ---------------------------------------------------------------- the crab: haul in time, and leave the rope to it when it reaches
export const POT = [
  { w: 2.2, tol: 6.86, claw: [5, 8], move: 0 },
  { w: 2.7, tol: 6.37, claw: [3.5, 6], move: 0 },
  { w: 3.1, tol: 6.37, claw: [2.8, 5], move: 16 },
];
export const POT_NEED = 10, SWING = 28, CLAW_WARN = 0.6, CLAW_OUT = 1.3;
export const potX = (S) => SWING * Math.sin(S.ph);
export const potFight = {
  name: 'The pot',
  tip: 'Press as the pot passes the mark to haul it up. Never while a claw is out.',
  init(S) { S.ph = rnd(0, TAU); S.mark = 0; S.claw = ''; S.clawT = 0; S.clawIn = 4; S.since = 0; S.lock = 0; },
  face: () => '#14303c',
  update(S, dt) {
    const P = POT[stageOf(S)];
    S.ph += P.w * S.pace * dt;
    if (S.lock > 0) S.lock -= dt;
    if (S.wait > 0) return;
    if (S.claw === 'warn') { if ((S.clawT -= dt) <= 0) { S.claw = 'out'; S.clawT = CLAW_OUT; } }
    else if (S.claw === 'out') { if ((S.clawT -= dt) <= 0) { S.claw = ''; S.clawIn = rnd(P.claw[0], P.claw[1]); S.since = 0; } }
    else {
      if ((S.clawIn -= dt) <= 0) { S.claw = 'warn'; S.clawT = CLAW_WARN; S.say = 'Claws!'; }
      // two whole swings with nobody hauling and the rope runs back
      if ((S.since += dt) > (2 * TAU) / P.w) {
        S.since = 0;
        if (S.meter > 0.01) { S.meter = Math.max(0, S.meter - 0.5 / POT_NEED); S.say = 'The rope slips.'; S.note('miss'); }
        else S.slip('It walks off with the bait.', 'slow');
      }
    }
  },
  down(S) {
    if (S.wait > 0 || S.lock > 0) return;
    S.lock = 0.3;
    if (S.claw === 'out') { S.slip('A claw on the rope.'); return; }
    const P = POT[stageOf(S)], off = Math.abs(potX(S) - S.mark);
    if (off > P.tol) { S.slip('The pot tips.'); return; }
    const gold = off <= P.tol * 0.4;
    S.meter += 1 / POT_NEED + 0.001; S.since = 0;
    S.good(S.meter >= 0.999 ? 'Up she comes!' : gold ? 'Clean haul!' : 'Haul.', gold);
    const next = POT[stageOf(S)].move; S.mark = next ? rnd(-next, next) : 0;
  },
  up() {},
  draw(S, { px, band, disc }) {
    const P = POT[stageOf(S)], x = C + potX(S), y = 82 - S.meter * 32;
    for (let i = 0; i < 4; i++) for (let k = -30; k <= 30; k += 8) px(C + k + (i % 2) * 4, 74 + i * 7, 4, 1, '#1e4652');
    px(C + S.mark - P.tol, 92, P.tol * 2, 3, '#ffd23a'); for (let j = 28; j < 92; j += 5) px(C + S.mark, j, 1, 2, '#8a6a20');   // the mark
    px(C - 14, 24, 28, 4, '#6a4424'); px(C - 2, 28, 4, 4, '#c79537');   // the boom and its block
    for (let i = 0; i <= 20; i++) px(C + (x - C) * (i / 20), 30 + (y - 9 - 30) * (i / 20), 1, 2, '#d8c088');   // the rope
    px(x - 10, y - 8, 20, 17, '#2c1a0c'); px(x - 8, y - 6, 16, 13, '#8a5428');   // the pot, and what is in it
    for (let k = -6; k <= 6; k += 4) px(x + k, y - 6, 1, 13, '#2c1a0c'); px(x - 8, y, 16, 1, '#2c1a0c');
    disc(x, y + 2, 4, '#c06a40'); px(x - 7, y - 1, 3, 2, '#c06a40'); px(x + 5, y - 1, 3, 2, '#c06a40');
    if (S.claw) {   // a claw at each side: raised, then closing on the rope
      const out = S.claw === 'out', reach = out ? 26 : 36, col = out ? '#c8402a' : Math.sin(S.t * 22) > 0 ? '#e8804a' : '#8a4a30';
      for (const s of [-1, 1]) {
        const cx = C + s * reach, cy = out ? 52 : 66;
        px(cx - (s > 0 ? 0 : 8), cy, 8, 5, col); px(cx - (s > 0 ? 8 : -8), cy - 5, 9, 4, col); px(cx - (s > 0 ? 8 : -8), cy + 6, 9, 4, col); px(cx + s * 8 - 4, cy + 2, 8, 6, col);
      }
    }
    band(C, C, 37, 38, '#1e4652');
  },
};
