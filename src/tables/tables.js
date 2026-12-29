// Playing the tavern tables (2026-12-29, owner): in the Crown, the Cays, the Reef and the Lantern Guild's water the tavern's dice
// give way to that sea's own game. Home and the Drowned keep the dice. Rules: rules.js. The rooms: scene.js.
// main.js opens this as the 'table' modal, sends it the keys and calls tick while it is open. A stake is taken when the round is dealt;
// walking out in the middle of one is not offered, and if something else shuts the screen the stake stays on the table.
import * as R from './rules.js';
import * as S from './scene.js';
import * as Rooms from './rooms.js';
import { state } from '../core/state.js';
import { rt, G } from '../core/runtime.js';
import { settings } from '../core/config.js';
import { coins } from '../ui/tell.js';

const TAU = Math.PI * 2;
const ease = (k) => (k < 0.5 ? 2 * k * k : 1 - (-2 * k + 2) ** 2 / 2);

// ---------------------------------------------------------------- the house's purse: each harbour's table loses only so much in a day
const book = () => state.story.tables || (state.story.tables = {});
function today(id) { const e = book()[id]; return e && e.day === state.dayN ? e : (book()[id] = { day: state.dayN, net: 0 }); }
export const tableShut = (d) => { const e = state.story.tables && state.story.tables[d.id]; return !!e && e.day === state.dayN && e.net >= R.HOUSE_PURSE; };

// ---------------------------------------------------------------- the screen
let el = null, stageEl = null, hudEl = null, barEl = null, sayEl = null, popEl = null, tagsEl = null;
let kind = null, room = null, desc = null, game = null, level = 0, busy = false, net = 0, onLeave = null;
let anims = [], dark = 0, darkTo = 0;

function make() {
  el = document.createElement('div'); el.id = 'tables'; el.className = 'modal';
  el.innerHTML = '<div id="tbStage"><div id="tbTags"></div><div id="tbSay"></div><div id="tbPop"></div><div id="tbHud"><span id="tbPurse"></span></div><div id="tbBar"></div></div>';
  document.body.appendChild(el);
  stageEl = el.querySelector('#tbStage'); hudEl = el.querySelector('#tbPurse'); barEl = el.querySelector('#tbBar');
  sayEl = el.querySelector('#tbSay'); popEl = el.querySelector('#tbPop'); tagsEl = el.querySelector('#tbTags');
  const cv = S.canvas(); stageEl.prepend(cv);
  cv.addEventListener('pointerdown', (e) => {
    const b = cv.getBoundingClientRect(), u = (e.clientX - b.left) / b.width, v = (e.clientY - b.top) / b.height;
    if (game && game.click && !busy) game.click(u, v);
  });
}
export const element = () => { if (!el) make(); return el; };
const PIG_STAKE = 10, PIG_TO = 30;   // the dice: one stake, and no house's purse
const stake = () => (kind === 'pig' ? PIG_STAKE : R.STAKES[kind][level]);
const can = () => state.gold >= stake() && (kind === 'pig' || today(desc.id).net < R.HOUSE_PURSE);

/** after a: run fn(k) over dur seconds (k 0..1), then done */
function anim(dur, fn, done, delay = 0) { anims.push({ t: -delay, dur, fn, done }); }
const wait = (dur, done) => anim(dur, () => {}, done);

function buttons(list) {
  const had = document.activeElement && document.activeElement.dataset ? document.activeElement.dataset.k : null;
  barEl.textContent = '';
  for (const b of list) {
    const e = document.createElement('button'); e.type = 'button'; e.dataset.k = b.k;
    e.innerHTML = b.html + (b.key ? `<i>${b.key}</i>` : ''); e.disabled = !!b.off; if (b.on) e.classList.add('on'); if (b.cls) e.classList.add(b.cls);
    e.onclick = () => { if (!e.disabled) b.run(); };
    barEl.append(e);
  }
  if (had) { const b = barEl.querySelector(`[data-k="${had}"]`); if (b && !b.disabled) b.focus({ preventScroll: true }); }
}
const stakeBtn = () => ({ k: 'stake', html: `<b>${stake()}</b> gold`, cls: 'stake', off: busy, run: () => { level = (level + 1) % 3; G.audio.play('ui', { vol: 0.3 }); game.idle(); } });
const leaveBtn = () => ({ k: 'leave', html: 'Leave', key: 'E', off: busy, run: leave });
const shutBtn = () => ({ k: 'shut', html: 'Closed for today', off: true, run() {} });
const hud = () => { hudEl.textContent = `${state.gold} gold`; };
function say(text) { sayEl.innerHTML = text || ''; }
function pop(text, cls = '') { popEl.textContent = text; popEl.className = ''; void popEl.offsetWidth; popEl.className = `show ${cls}`; }
/** a number over a spot of the table */
function tag(id, x, y, z, html) {
  let t = tagsEl.querySelector(`[data-t="${id}"]`);
  if (!html) { if (t) t.remove(); return; }
  if (!t) { t = document.createElement('span'); t.dataset.t = id; tagsEl.append(t); }
  const p = S.screenAt(x, y, z); t.style.left = `${p.u * 100}%`; t.style.top = `${p.v * 100}%`; t.innerHTML = html;
}

/** take the stake and start a round; false if it cannot be */
function ante() {
  if (busy || !can()) { G.audio.play('bump', { vol: 0.3 }); return false; }
  state.gold -= stake(); today(desc.id).net -= stake(); net -= stake();
  state.stats.pig = (state.stats.pig || 0) + 1;   // Mara's "sit down for a game" counts any table (objectives.js tavern)
  busy = true; pop(''); hud(); G.audio.play('buy', { vol: 0.5 });
  return true;
}
/** the round is over: `mul` gold back for each gold staked */
function pay(staked, mul, word = '') {
  const back = Math.round(staked * mul);
  state.gold += back; today(desc.id).net += back; net += back;
  const gain = back - staked;
  pop(word ? `${word} ${gain ? (gain > 0 ? '+' : '') + gain : ''}`.trim() : gain > 0 ? `+${gain}` : `${gain}`, gain > 0 ? 'win' : gain < 0 ? 'lose' : '');
  G.audio.play(gain > 0 ? 'success' : gain < 0 ? 'fail' : 'ui', { vol: 0.6 });
  busy = false; hud(); game.idle();
}
function coinsOn(group, n) {
  group.clear();
  S.into(room, () => { for (let i = 0; i < n; i++) S.stack((i % 3) * 0.3 - 0.3, 0, Math.floor(i / 3) * 0.3, 3 + ((i * 5) % 4), '#e8b830', 0.14, group); });
}

// ---------------------------------------------------------------- blackjack
function cardsGame(P) {
  let deck = [], you = [], house = [], mine = [], theirs = [], stakeNow = 0, playing = false, hole = false;
  const ROW = { you: 0.95, house: -0.85 };
  const slot = (i, n, row) => ({ x: (i - (n - 1) / 2) * Math.min(1.0, 4.4 / n), z: ROW[row], y: 0.045 + i * 0.018 });
  function layRow(list, row, newOne) {
    list.forEach((m, i) => {
      const to = slot(i, list.length, row), from = { x: m.position.x, y: m.position.y, z: m.position.z };
      anim(m === newOne ? 0.32 : 0.2, (k) => { const e = ease(k); m.position.set(from.x + (to.x - from.x) * e, from.y + (to.y - from.y) * e + (m === newOne ? Math.sin(k * Math.PI) * 0.35 : 0), from.z + (to.z - from.z) * e); });
    });
  }
  function deal(who, down, done) {
    const c = deck.pop(), hand = who === 'you' ? you : house, list = who === 'you' ? mine : theirs;
    const m = S.into(room, () => S.makeCard(P.cards, c));
    m.scale.set(1.45, 1, 1.45); m.position.set(2.55, 0.2, 0.1); if (down) m.rotation.z = Math.PI;
    hand.push(c); list.push(m); layRow(list, who, m); G.audio.play('card', { vol: 0.5 });
    wait(0.36, () => { done(); });
  }
  function turnUp(done) {
    if (!hole) return done();
    const m = theirs[1]; G.audio.play('card', { vol: 0.5 });
    anim(0.35, (k) => { m.rotation.z = Math.PI * (1 - ease(k)); m.position.y = 0.063 + Math.sin(k * Math.PI) * 0.45; }, () => { hole = false; done(); });
  }
  function choose() {
    busy = false;
    buttons([
      { k: 'hit', html: 'Hit', key: 'H', on: true, run: hit },
      { k: 'stand', html: 'Stand', key: 'S', run: stand },
      { k: 'double', html: 'Double', key: 'D', off: you.length !== 2 || state.gold < stakeNow, run: double },
    ]);
  }
  const lock = () => { busy = true; barEl.querySelectorAll('button').forEach((b) => (b.disabled = true)); };
  function hit() { lock(); deal('you', false, () => { const t = R.handValue(you).total; if (t > 21) return end('Bust'); if (t === 21) return stand(); choose(); }); }
  function stand() { lock(); turnUp(function draw() { if (R.houseDraws(house)) deal('house', false, draw); else wait(0.3, () => end('')); }); }
  function double() {
    if (state.gold < stakeNow) return;
    lock(); state.gold -= stakeNow; today(desc.id).net -= stakeNow; net -= stakeNow; stakeNow *= 2; coinsOn(P.pot, 6); hud(); G.audio.play('buy', { vol: 0.5 });
    deal('you', false, () => (R.handValue(you).total > 21 ? end('Bust') : stand()));
  }
  function end(word) {
    turnUp(() => {
      const mul = R.settle(you, house); playing = false;
      pay(stakeNow, mul, word || (R.isNatural(you) && mul > 1 ? 'Blackjack' : mul === 1 ? 'Push' : ''));
    });
  }
  function start() {
    if (!ante()) return;
    stakeNow = stake(); playing = true; hole = true; deck = R.newDeck(); you = []; house = []; mine = []; theirs = [];
    P.cards.clear(); coinsOn(P.pot, 3); buttons([]);
    deal('you', false, () => deal('house', false, () => deal('you', false, () => deal('house', true, () => {
      if (R.isNatural(you) || R.isNatural(house)) return end('');
      choose();
    }))));
  }
  return {
    idle() { if (!playing) buttons([stakeBtn(), can() || busy ? { k: 'deal', html: 'Deal', key: 'Space', on: true, off: !can(), run: start } : tableShut(desc) ? shutBtn() : { k: 'deal', html: 'Deal', off: true, run() {} }, leaveBtn()]); },
    key(code) {
      const press = (k) => { const b = barEl.querySelector(`[data-k="${k}"]`); if (b && !b.disabled) b.click(); };
      if (code === 'Space' || code === 'Enter') press(playing ? 'hit' : 'deal');
      if (code === 'KeyH') press('hit'); if (code === 'KeyS') press('stand'); if (code === 'KeyD') press('double');
    },
  };
}

// ---------------------------------------------------------------- the fruit wheel
const BETS = [...R.THINGS, 'red', 'blue'];
const icon = (name) => `<svg viewBox="0 0 ${S.SPR[name][0].length} 7" shape-rendering="crispEdges">${S.SPR[name].map((row, y) => [...row].map((c, x) => (c === 'X' ? `<rect x="${x}" y="${y}" width="1" height="1"/>` : '')).join('')).join('')}</svg>`;
const betHtml = (b) => (b === 'red' || b === 'blue' ? `<em class="${b}"></em>` : icon(b));
function wheelGame(P) {
  let bet = 'fish', turn = 0, ballA = 0, ballR = 0.93;
  const step = TAU / R.POCKETS.length;
  const place = () => { P.rotor.rotation.y = turn; P.ball.position.set(S.WHEEL.x + Math.sin(ballA) * S.WHEEL.R * ballR, 0.5, S.WHEEL.z + Math.cos(ballA) * S.WHEEL.R * ballR); };
  function chip() {
    P.chips.clear(); const at = P.spots[bet].position;
    S.into(room, () => S.stack(at.x + 0.18, 0, at.z, level + 2, '#e8b830', 0.15, P.chips));
  }
  function choose(b) { if (busy) return; bet = b; chip(); G.audio.play('ui', { vol: 0.2 }); game.idle(); }
  function spin() {
    if (!ante()) return;
    const staked = stake(), i = R.spinWheel(); game.idle();
    // the pocket's middle must come to the marker (angle 0 of the table)
    const from = turn, rest = (((-(i + 0.5) * step - from) % TAU) + TAU) % TAU, to = from + 3 * TAU + rest, ball0 = ballA % TAU;
    G.audio.play('roll_d6', { vol: 0.6 });
    anim(3.4, (k) => {
      const e = 1 - (1 - k) ** 3;
      turn = from + (to - from) * e;
      ballA = ball0 + (-6 * TAU - ball0) * (1 - (1 - k) ** 2.4);
      ballR = k < 0.7 ? 0.93 : 0.93 - 0.09 * ease((k - 0.7) / 0.3) + Math.abs(Math.sin(k * 40)) * 0.05 * (1 - k);
      place();
    }, () => { ballA = 0; ballR = 0.84; turn = to % TAU; place(); G.audio.play('roll_d6', { vol: 0.4 }); say(betHtml(R.POCKETS[i] === 'crown' ? 'crown' : R.POCKETS[i]) + betHtml(R.colourOf(i) === 'gold' ? 'crown' : R.colourOf(i))); pay(staked, R.wheelPays(bet, i)); });
  }
  place(); chip();
  return {
    idle() {
      chip();
      buttons([
        ...BETS.map((b) => ({ k: b, html: `${betHtml(b)}<small>${b === 'red' || b === 'blue' ? 2 : 6}×</small>`, cls: 'bet', on: b === bet, off: busy, run: () => choose(b) })),
        stakeBtn(),
        !busy && tableShut(desc) ? shutBtn() : { k: 'spin', html: 'Spin', key: 'Space', on: true, off: busy || !can(), run: spin },
        leaveBtn(),
      ]);
    },
    key(code) {
      if (code === 'Space' || code === 'Enter') { if (!busy && can()) { say(''); spin(); } }
      if (code === 'ArrowLeft' || code === 'ArrowRight') choose(BETS[(BETS.indexOf(bet) + (code === 'ArrowRight' ? 1 : BETS.length - 1)) % BETS.length]);
    },
    click(u, v) { const b = S.pick(u, v, P.spots); if (b) choose(b); },
  };
}

// ---------------------------------------------------------------- liar's dice
const dieIcon = (n) => { let r = ''; S.pipArt((x, y, w, h) => { r += `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${n === 1 ? '#c8402a' : '#2c1a0c'}"/>`; }, n); return `<svg class="die" viewBox="0 0 16 16" shape-rendering="crispEdges"><rect width="16" height="16" fill="#e8dcb8"/>${r}</svg>`; };
function diceGame(P) {
  let me = [], them = [], bid = null, mine = true, playing = false, want = { q: 1, f: 2 }, staked = 0, opens = true, shown = false;
  const theirHome = { x: P.theirCup.position.x, y: P.theirCup.position.y, z: P.theirCup.position.z };
  function face(die, n) {
    const order = [1, 2, 3, 4, 5, 6].filter((v) => v !== n && v !== 7 - n);
    const faces = [order[0], order[1], n, 7 - n, order[2], order[3]];
    faces.forEach((v, i) => { die.material[i].map = P.faceTex[v]; die.material[i].needsUpdate = true; });
  }
  P.faceTex = [null];
  const probe = P.yours[0];   // the die as built carries faces 1..6 in order
  for (let v = 1; v <= 6; v++) P.faceTex[v] = probe.material[v - 1].map;
  const show = (dice, list) => list.forEach((n, i) => face(dice[i], n));
  const bidTag = (who) => tag('bid', who === 'them' ? -0.06 : 0.05, who === 'them' ? 1.15 : 0.45, who === 'them' ? -0.8 : 1.6, bid ? `${bid.q} × ${dieIcon(bid.f)}` : '');
  function cupBack(done) {
    shown = false;
    const p = P.theirCup.position, from = { x: p.x, z: p.z };
    anim(0.3, (k) => { const e = ease(k); p.set(from.x + (theirHome.x - from.x) * e, theirHome.y + Math.sin(k * Math.PI) * 0.5, from.z + (theirHome.z - from.z) * e); P.theirCup.rotation.z *= 1 - e; }, () => { P.theirCup.rotation.z = 0; P.theirs.forEach((d) => (d.visible = false)); done(); });
  }
  function lift(done) {
    shown = true; P.theirs.forEach((d) => (d.visible = true));
    const p = P.theirCup.position;
    G.audio.play('roll_d6', { vol: 0.5 });
    anim(0.45, (k) => { const e = ease(k); p.set(theirHome.x - 1.5 * e, theirHome.y + Math.sin(k * Math.PI) * 0.8 + 0.2 * e, theirHome.z - 0.1 * e); P.theirCup.rotation.z = 0.42 * e; }, done);
  }
  function reveal(youCalled) {
    lift(() => {
      const holds = R.bidHolds(bid, me, them), won = youCalled ? !holds : holds;
      const n = R.count(me, bid.f) + R.count(them, bid.f);
      say(`${n} × ${dieIcon(bid.f)}`);
      wait(0.5, () => { playing = false; tag('bid'); pay(staked, won ? R.DICE_PAYS : 0); });
    });
  }
  function theirTurn() {
    mine = false; busy = true; game.idle();
    wait(1.0, () => {
      const m = R.theirMove(bid, them);
      if (m.call) { say('“Liar!”'); G.audio.play('card', { vol: 0.5 }); wait(0.7, () => reveal(false)); return; }
      bid = m.bid; G.audio.play('ui', { vol: 0.5 }); bidTag('them'); say(''); yourTurn();
    });
  }
  function yourTurn() { mine = true; busy = false; const n = R.nextBid(bid); if (n && !R.higher(want, bid)) want = n; if (!n) want = null; game.idle(); }
  function raise() { if (!mine || !want || !R.higher(want, bid)) return; bid = { ...want }; G.audio.play('ui', { vol: 0.5 }); bidTag('you'); say(''); theirTurn(); }
  function call() { if (!mine || !bid) return; busy = true; mine = false; game.idle(); say('“Liar!”'); wait(0.4, () => reveal(true)); }
  function setWant(dq, df) {
    if (!playing || busy || !want) return;
    const q = Math.max(1, Math.min(2 * R.DICE_EACH, want.q + dq)), f = df ? ((want.f - 1 + df + 6) % 6) + 1 : want.f;
    want = { q, f }; G.audio.play('ui', { vol: 0.2 }); game.idle();
  }
  function start() {
    if (!ante()) return;
    staked = stake(); playing = true; bid = null; say(''); tag('bid'); coinsOn(P.pot, 3); game.idle();
    const go = () => {
      me = R.rollDice(); them = R.rollDice(); want = { q: 1, f: me[0] };
      G.audio.play('roll_d6', { vol: 0.7 });
      const y = P.yours.map((d) => d.position.y), rz = P.yours.map((d) => d.rotation.y);
      anim(0.7, (k) => {
        P.theirCup.position.x = theirHome.x + Math.sin(k * 34) * 0.12 * (1 - k); P.theirCup.position.y = theirHome.y + Math.abs(Math.sin(k * 17)) * 0.2 * (1 - k);
        P.yours.forEach((d, i) => { d.position.y = y[i] + Math.abs(Math.sin(k * 9 + i)) * 0.6 * (1 - k); d.rotation.y = rz[i] + (1 - k) * 5; if (k < 0.7) face(d, 1 + Math.floor(Math.random() * 6)); else face(d, me[i]); });
      }, () => { P.yours.forEach((d, i) => { d.position.y = y[i]; d.rotation.y = rz[i]; }); show(P.yours, me); show(P.theirs, them); opens = !opens; if (!opens) yourTurn(); else theirTurn(); });
    };
    if (shown) cupBack(go); else go();
  }
  P.theirs.forEach((d) => (d.visible = false));
  return {
    idle() {
      if (!playing) { buttons([stakeBtn(), tableShut(desc) ? shutBtn() : { k: 'roll', html: 'Roll', key: 'Space', on: true, off: !can(), run: start }, leaveBtn()]); return; }
      const off = busy || !mine;
      buttons([
        { k: 'qm', html: '−', off: off || !want, run: () => setWant(-1, 0) },
        { k: 'q', html: want ? `${want.q} ×` : '–', off: true, cls: 'read', run() {} },
        { k: 'qp', html: '+', off: off || !want, run: () => setWant(1, 0) },
        { k: 'f', html: want ? dieIcon(want.f) : '–', off: off || !want, cls: 'bet', run: () => setWant(0, 1) },
        { k: 'raise', html: 'Raise', key: 'Space', on: true, off: off || !want || !R.higher(want, bid), run: raise },
        { k: 'liar', html: 'Liar', key: 'L', off: off || !bid, run: call },
      ]);
    },
    key(code) {
      if (!playing) { if (code === 'Space' || code === 'Enter') start(); return; }
      if (code === 'Space' || code === 'Enter') { if (!busy) raise(); }
      if (code === 'KeyL') { if (!busy) call(); }
      if (code === 'ArrowUp') setWant(1, 0); if (code === 'ArrowDown') setWant(-1, 0);
      if (code === 'ArrowRight') setWant(0, 1); if (code === 'ArrowLeft') setWant(0, -1);
    },
  };
}

// ---------------------------------------------------------------- three cups
function cupsGame(P) {
  let at = 1, choosing = false, staked = 0;   // at: which place the ball is under (0..2)
  let order = [0, 1, 2];                      // order[place] = which cup stands there
  const cupAt = (p) => P.cups[order[p]];
  const putBall = (p) => { P.ball.position.x = S.PLACE_X[p]; };
  function raise(cup, up, done) { const y0 = cup.position.y, y1 = up ? 0.75 : 0.04, r0 = cup.rotation.z, r1 = up ? -0.3 : 0; anim(0.28, (k) => { const e = ease(k); cup.position.y = y0 + (y1 - y0) * e; cup.rotation.z = r0 + (r1 - r0) * e; }, done); }
  function swap([a, b], dur, done) {
    const A = cupAt(a), B = cupAt(b), xa = S.PLACE_X[a], xb = S.PLACE_X[b];
    anim(dur, (k) => {
      const e = ease(k), bow = Math.sin(k * Math.PI);
      A.position.x = xa + (xb - xa) * e; A.position.z = S.CUP_Z + bow * 0.55;
      B.position.x = xb + (xa - xb) * e; B.position.z = S.CUP_Z - bow * 0.55;
    }, () => { [order[a], order[b]] = [order[b], order[a]]; G.audio.play('ui', { vol: 0.15 }); done(); });
  }
  function start() {
    if (!ante()) return;
    staked = stake(); choosing = false; say(''); coinsOn(P.pot, 3); game.idle();
    const plan = R.planShuffle(at, level), speed = R.CUP_SPEED[level].t;
    order.forEach((c, p) => { P.cups[c].position.set(S.PLACE_X[p], P.cups[c].position.y, S.CUP_Z); });
    putBall(at); P.ball.visible = true;
    const shuffle = (i) => {
      if (i === plan.darkAt) { darkTo = 1; G.audio.play('bump', { vol: 0.25 }); }
      if (i < plan.swaps.length) return swap(plan.swaps[i], speed, () => shuffle(i + 1));
      at = plan.end;   // (after a dark shuffle the ball is wherever the dark left it)
      putBall(at);
      wait(darkTo ? 0.5 : 0.1, () => { darkTo = 0; wait(0.3, () => { choosing = true; busy = false; game.idle(); }); });
    };
    raise(cupAt(at), true, () => wait(0.55, () => raise(cupAt(at), false, () => { P.ball.visible = false; shuffle(0); })));
  }
  function guess(p) {
    if (!choosing || busy) return;
    choosing = false; busy = true; game.idle(); putBall(at); P.ball.visible = true;
    raise(cupAt(p), true, () => {
      if (p === at) return wait(0.3, () => pay(staked, R.CUP_PAYS));
      wait(0.35, () => raise(cupAt(at), true, () => pay(staked, 0)));
    });
  }
  // the cup lifted at rest shows where the ball is
  P.cups[1].position.y = 0.75; P.cups[1].rotation.z = -0.3; putBall(1);
  const down = (done) => { let n = 0; const up = order.map((c) => P.cups[c]).filter((c) => c.position.y > 0.1); if (!up.length) return done(); for (const c of up) raise(c, false, () => { if (++n === up.length) done(); }); };
  const begin = () => { if (busy || !can()) return; busy = true; game.idle(); down(() => { busy = false; start(); }); };
  return {
    idle() {
      if (choosing) { buttons(['Left', 'Middle', 'Right'].map((w, p) => ({ k: `c${p}`, html: w, key: `${p + 1}`, off: busy, run: () => guess(p) }))); return; }
      buttons([stakeBtn(), !busy && tableShut(desc) ? shutBtn() : { k: 'go', html: 'Shuffle', key: 'Space', on: true, off: busy || !can(), run: begin }, leaveBtn()]);
    },
    key(code) {
      const n = /^(?:Digit|Numpad)([123])$/.exec(code);
      if (n) guess(+n[1] - 1);
      if ((code === 'Space' || code === 'Enter') && !choosing) begin();
      if (choosing && (code === 'Space' || code === 'Enter')) { const f = document.activeElement; if (f && barEl.contains(f)) f.click(); }
      if (choosing && (code === 'ArrowLeft' || code === 'ArrowRight')) {
        const bs = [...barEl.children], i = bs.indexOf(document.activeElement);
        bs[i < 0 ? (code === 'ArrowLeft' ? 0 : 2) : (i + (code === 'ArrowLeft' ? 2 : 1)) % 3].focus({ preventScroll: true });
      }
    },
    click(u, v) { const p = S.pick(u, v, { 0: cupAt(0), 1: cupAt(1), 2: cupAt(2) }); if (p !== null) guess(+p); },
  };
}

// ---------------------------------------------------------------- the dice of Home and the Drowned: first to thirty, a one loses the turn
function pigGame(P) {
  let me = 0, them = 0, turn = 0, mine = true, playing = false, who = 'the local';
  const move = (peg, n, done) => { const x0 = peg.position.x, x1 = Rooms.PEG_X(n); if (Math.abs(x1 - x0) < 0.01) return done && done(); anim(0.35, (k) => { peg.position.x = x0 + (x1 - x0) * ease(k); peg.position.y = 0.09 + Math.sin(k * Math.PI) * 0.3; }, done); };
  const tags = () => { tag('you', 2.95, 0.2, Rooms.PEG_Z.you, `${me}${turn && mine ? ` +${turn}` : ''}`); tag('them', 2.95, 0.2, Rooms.PEG_Z.them, `${them}`); };
  const ghost = () => { P.ghost.visible = !!turn; P.ghost.position.z = mine ? Rooms.PEG_Z.you : Rooms.PEG_Z.them; move(P.ghost, (mine ? me : them) + turn); };
  /** throw, then after(n) once it lies still */
  function throwDie(after) {
    const n = 1 + Math.floor(Math.random() * 6), order = [1, 2, 3, 4, 5, 6].filter((v) => v !== n && v !== 7 - n);
    const faces = [order[0], order[1], n, 7 - n, order[2], order[3]], D = P.die, x0 = D.position.x, x1 = -0.9 + Math.random() * 1.8;
    faces.forEach((v, i) => { D.material[i].map = P.faceTex[v]; D.material[i].needsUpdate = true; });
    G.audio.play('roll_d6', { vol: 0.7 });
    anim(0.7, (k) => {
      const e = 1 - (1 - k) ** 3;
      D.position.set(x0 + (x1 - x0) * e, 0.33 + Math.abs(Math.sin(k * 9)) * 0.9 * (1 - k), 0.05);
      D.rotation.set((1 - e) * TAU * 2, 0.5 + (1 - e) * 4, (1 - e) * TAU);
    }, () => { D.rotation.set(0, 0.5, 0); wait(0.15, () => after(n)); });
  }
  P.faceTex = [null]; for (let v = 1; v <= 6; v++) P.faceTex[v] = P.die.material[v - 1].map;
  function finish(won) {
    playing = false; turn = 0; ghost(); tags();
    say(won ? `${who} pushes the coins over with a sigh.` : `${who} sweeps up the coins.`);
    pay(PIG_STAKE, won ? 2 : 0);
  }
  function theirs() {
    mine = false; busy = true; turn = 0; game.idle(); tags();
    const step = () => throwDie((n) => {
      if (n === 1) { turn = 0; ghost(); say(`${who} rolls a one and swears at the table.`); return back(); }
      turn += n; say(`${who} rolls ${n}. (${turn} this turn)`); ghost(); tags();
      if (them + turn >= PIG_TO) { them += turn; return move(P.them, them, () => finish(false)); }
      if (turn >= (them > me ? 15 : 20)) { them += turn; say(`${who} holds at ${turn}.`); turn = 0; ghost(); return move(P.them, them, back); }
      wait(0.45, step);
    });
    wait(0.6, step);
  }
  function back() { tags(); wait(0.8, () => { mine = true; busy = false; turn = 0; game.idle(); tags(); }); }
  function roll() {
    if (!playing || !mine || busy) return;
    busy = true; game.idle();
    throwDie((n) => {
      if (n === 1) { turn = 0; ghost(); say('A one. Everything this turn is lost.'); return theirs(); }
      turn += n; say(`${n}. This turn: ${turn}.`); ghost(); tags();
      if (me + turn >= PIG_TO) { me += turn; return move(P.you, me, () => finish(true)); }
      busy = false; game.idle();
    });
  }
  function hold() {
    if (!playing || !mine || busy || !turn) return;
    me += turn; turn = 0; busy = true; say('You bank it.'); ghost(); game.idle(); move(P.you, me, theirs);
  }
  function start() {
    if (!ante()) return;
    me = them = turn = 0; mine = true; playing = true; busy = false; who = G.LOCALS[Math.floor(Math.random() * G.LOCALS.length)];
    move(P.you, 0); move(P.them, 0); P.ghost.visible = false; coinsOn(P.pot, 4); tags();
    say(`${who} slides two coins forward and grins. First to ${PIG_TO}.`); game.idle();
  }
  tags();
  return {
    idle() {
      if (!playing) { buttons([{ k: 'go', html: `Play <small>${PIG_STAKE} gold</small>`, key: 'Space', on: true, off: !can(), run: start }, leaveBtn()]); return; }
      const off = busy || !mine;
      buttons([{ k: 'roll', html: 'Roll', key: 'Space', on: true, off, run: roll }, { k: 'hold', html: 'Hold', key: 'H', off: off || !turn, run: hold }, leaveBtn()]);
    },
    key(code) { if (code === 'Space' || code === 'Enter') (playing ? roll : start)(); if (code === 'KeyH') hold(); },
  };
}

const GAMES = { cards: cardsGame, wheel: wheelGame, dice: diceGame, cups: cupsGame, pig: pigGame };

// ---------------------------------------------------------------- open, run, leave
/** sit down at the table of this harbour's sea; back() takes you to the tavern again */
export function sit(d, back) {
  element();
  desc = d; kind = R.TABLE_OF[d.region] || 'pig'; onLeave = back; level = 0; net = 0; busy = false; anims = []; dark = darkTo = 0;
  if (room) S.dropRoom(room);
  room = S.buildRoom(kind === 'pig' ? Rooms.pigRoom(d.region === 'drowned') : kind, rt.dread || 0);
  say(''); pop(''); tagsEl.textContent = ''; hud(); el.dataset.kind = kind;
  game = GAMES[kind](room.parts); game.idle();
  S.draw(room, 0);
}
export function tick(dt) {
  if (!game) return;
  const run = anims; anims = [];
  for (const a of run) {
    a.t += dt;
    const k = Math.max(0, Math.min(1, a.t / a.dur));
    if (a.t >= 0) a.fn(k);
    if (k < 1) anims.push(a); else if (a.done) a.done();
  }
  // the lamp: it dies at once, or sinks slowly with Flashes off
  const rate = settings.comfort.flash ? 9 : 2.2;
  dark += Math.max(-rate * dt, Math.min(rate * dt, darkTo - dark));
  S.draw(room, dark);
}
export function key(e) {
  if (!game) return;
  const code = e.code;
  if (code === 'Escape' || code === 'KeyE') { if (!busy && barEl.querySelector('[data-k="leave"]:not([disabled])')) leave(); return; }
  game.key(code);
}
function leave() {
  if (busy) return;
  const won = net, back = onLeave; onLeave = null;
  if (won > 0) coins(won);
  if (back) back(won);
}
/** the screen was shut (by leaving, or by something else): whatever was running stops */
export function closed() { anims = []; game = null; busy = false; onLeave = null; dark = darkTo = 0; }
/** for tests (scripts and the dev hook) */
export const peek = () => ({ kind, busy, level, net, dark: darkTo, buttons: barEl ? [...barEl.querySelectorAll('button')].map((b) => ({ k: b.dataset.k, off: b.disabled })) : [] });
