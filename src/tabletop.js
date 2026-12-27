import { pxi } from './pixelui.js';
import { Die3D } from './dice3d.js';
import { sfx } from './sfx.js';

// Board-game pieces: d20 skill checks, encounter cards at sea, the grey passenger's trait (thread_mods.js), and dice at the tavern.
// The captain never speaks; cards are written as what happens, not what you say.

// ---------------------------------------------------------------- crew
export const TRAITS = {
  omen: { name: 'Superstitious', text: '+3 on rolls when the sea is wrong', omen: 3 },
};
/** total bonus from the crew for a kind of roll ('sea' | 'talk' | 'luck'), plus a fulfilled wish's +1 */
export function crewBonus(state, kind, dark = false) {
  let b = 0; const why = [];
  for (const c of state.crew || []) {
    const t = TRAITS[c.trait] || {};
    let v = (t[kind] || 0) + (dark ? t.omen || 0 : 0);
    if (v && c.wish && c.wish.done) v += 1;
    if (v) { b += v; why.push(`${c.name} +${v}`); }
  }
  return { b, why };
}

// ---------------------------------------------------------------- the d20 check
let d20 = null, dieWear = 0;
/** how far the check die has darkened toward the Lady's (0..1); main sets it from days at sea and dread */
export function setDieWear(k) { dieWear = k; }
let advProvider = () => [0, []];
/** main supplies the situation: (check) => [advantage -1|0|1, reasons[]]. Advantage and disadvantage cancel. */
export const setAdvProvider = (f) => { advProvider = f; };
/** treasure quality: the throw sets how good the find is (no pass or fail) */
export const TREASURE_TIERS = [
  { max: 1, label: 'MOSTLY ROT', mult: 0.4 }, { max: 6, label: 'THIN PICKINGS', mult: 0.7 }, { max: 14, label: 'A FAIR HAUL', mult: 1 },
  { max: 19, label: 'A RICH HAUL', mult: 1.4 }, { max: 99, label: 'A KING\'S RANSOM', mult: 2 },
];
/** Show a d20 roll over everything. check: { label, dc, kind, dark, extra:[[name, n]], tiers?, adv?, advWhy? }; done(success, roll, total, tier)
 *  With advantage the die is thrown twice and the better one stands; disadvantage keeps the worse. */
export function rollCheck(state, check, done) {
  const el = document.getElementById('roll'), cv = document.getElementById('rollCv');
  const { b, why } = crewBonus(state, check.kind, check.dark);
  const extra = check.extra || [];
  const bonus = b + extra.reduce((a, [, n]) => a + n, 0);
  const parts = [...why, ...extra.map(([nm, n]) => `${nm} ${n >= 0 ? '+' : ''}${n}`)];
  const [adv, advWhy] = check.adv != null ? [check.adv, check.advWhy || []] : advProvider(check);
  if (adv) parts.push(`${adv > 0 ? 'advantage' : 'disadvantage'}${advWhy.length ? ` (${advWhy.join(', ')})` : ''}`);
  document.getElementById('rollLbl').textContent = check.tiers ? check.label : `${check.label}: need ${check.dc}`;
  document.getElementById('rollMod').textContent = parts.length ? parts.join(' · ') : 'no bonus';
  const res = document.getElementById('rollRes'); res.textContent = ''; res.className = '';
  el.classList.add('open');
  const r1 = 1 + Math.floor(Math.random() * 20), r2 = 1 + Math.floor(Math.random() * 20);
  const n = adv > 0 ? Math.max(r1, r2) : adv < 0 ? Math.min(r1, r2) : r1, total = n + bonus;
  const tier = check.tiers ? (n === 20 ? check.tiers[check.tiers.length - 1] : n === 1 ? check.tiers[0] : check.tiers.find((t) => total <= t.max) || check.tiers[check.tiers.length - 1]) : null;
  const ok = tier ? tier.mult >= 1 : n === 20 || (n !== 1 && total >= check.dc);
  const both = adv ? ` (${r1}, ${r2})` : '';
  if (!d20) d20 = new Die3D(cv, 'd20', 64);
  d20.setWear(dieWear);   // it is the same die. It only takes a while to look like it.
  sfx.play('roll_d20');
  d20.roll(n, () => {
    sfx.play(ok ? 'success' : 'fail');
    res.textContent = tier ? `${n}${both}${bonus ? ` ${bonus > 0 ? '+' : ''}${bonus}` : ''}: ${tier.label}`
      : n === 20 ? `NATURAL 20!${both}` : n === 1 ? `NATURAL 1...${both}` : `${n}${both}${bonus ? ` ${bonus > 0 ? '+' : ''}${bonus} = ${total}` : ''}: ${ok ? 'SUCCESS' : 'FAIL'}`;
    res.className = ok ? 'ok' : 'bad';
    setTimeout(() => { el.classList.remove('open'); done(ok, n, total, tier); }, 1500);
  });
}

/** the art card's layout: 'stack' (the art above the words) or 'side' (the art left); ?cardlayout=side tries the other (RULES 35) */
const CARD_LAYOUT = (typeof location !== 'undefined' && new URLSearchParams(location.search).get('cardlayout')) || 'stack';
export function renderCard(card, onChoose) {
  const el = document.getElementById('card');
  el.classList.toggle('dark', !!card.dark);
  el.classList.toggle('bare', !!card.bare);   // the picture behind is the point: only the choices, no box (ravenhulk.js)
  document.getElementById('cardIcon').innerHTML = `<i class="pxi ico ${card.icon}"></i>`;
  el.classList.toggle('art', !!card.art); if (card.art) document.getElementById('cardArt').src = card.art;   // a painted still above the card (the Table)
  el.classList.toggle('whole', !!card.whole);   // the picture is shown whole, not cropped to a strip (systems/seats.js)
  el.classList.toggle('side', !!card.art && (card.layout || CARD_LAYOUT) === 'side'); el.classList.remove('out');   // layouts: index.html, #card.art
  document.getElementById('cardTitle').textContent = card.title;
  document.getElementById('cardText').textContent = card.text;
  const box = document.getElementById('cardChoices');
  box.innerHTML = card.choices.map((ch, i) => `<button data-i="${i}">${i + 1}. ${ch.label}${ch.check ? ` <small>(${ch.check.label} ${ch.check.dc})</small>` : ''}</button>`).join('');
  box.querySelectorAll('button').forEach((b) => b.addEventListener('click', () => onChoose(card.choices[+b.dataset.i])));
  document.getElementById('cardOut').textContent = '';
  document.getElementById('cardDone').style.display = 'none';
}

// ---------------------------------------------------------------- Pig, at the tavern
// First to 30. Roll a d6 as often as you dare: a 1 loses the turn's points. Hold to bank them.
export class Pig {
  constructor(el, deps) { this.el = el; this.d = deps; this.die = null; }
  start(opponent, stake) {
    if (!this.die) this.die = new Die3D(this.el.querySelector('#pigCv'), 'd6', 48);
    this.opp = opponent; this.stake = stake; this.me = 0; this.them = 0; this.turn = 0; this.mine = true; this.over = false; this.busy = false;
    this.log = `${opponent} slides two coins forward and grins. First to 30.`;
    this.render();
  }
  /** throw the die, then call after(n) once it has settled */
  throwDie(after) { const n = 1 + Math.floor(Math.random() * 6); this.busy = true; this.render(); sfx.play('roll_d6'); this.die.roll(n, () => { this.busy = false; after(n); }, 0.7); }
  roll() {
    if (this.over || !this.mine || this.busy) return;
    this.throwDie((n) => {
      if (n === 1) { this.turn = 0; this.log = 'A one. Everything this turn is lost.'; this.mine = false; this.render(); this.theirTurn(); return; }
      this.turn += n; this.log = `${n}. This turn: ${this.turn}.`;
      if (this.me + this.turn >= 30) { this.me += this.turn; this.turn = 0; this.end(true); return; }
      this.render();
    });
  }
  hold() {
    if (this.over || !this.mine || this.busy || !this.turn) return;
    this.me += this.turn; this.turn = 0; this.mine = false; this.log = 'You bank it.'; this.render(); this.theirTurn();
  }
  theirTurn() {
    let t = 0;
    const step = () => this.throwDie((n) => {
      this.busy = true;
      if (n === 1) { this.log = `${this.opp} rolls a one and swears at the table.`; return this.back(); }
      t += n; this.log = `${this.opp} rolls ${n}. (${t} this turn)`; this.render();
      if (this.them + t >= 30) { this.them += t; this.end(false); return; }
      if (t >= (this.them > this.me ? 15 : 20)) { this.them += t; this.log = `${this.opp} holds at ${t}.`; return this.back(); }
      setTimeout(step, 450);
    });
    this.busy = true; this.render(); setTimeout(step, 600);
  }
  back() { this.busy = true; this.render(); setTimeout(() => { this.busy = false; this.mine = true; this.render(); }, 800); }
  end(won) {
    this.over = true; this.busy = false;
    this.log = won ? `${this.opp} pushes the coins over with a sigh. (+${this.stake * 2} gold)` : `${this.opp} sweeps up the coins. Better luck tomorrow.`;
    this.d.onEnd(won); this.render();
  }
  render() {
    const q = (id) => this.el.querySelector(id);
    q('#pigMe').innerHTML = `${this.me}${this.turn ? ` <small>+${this.turn}</small>` : ''}`;
    q('#pigThem').textContent = this.them; q('#pigOpp').textContent = this.opp;
    q('#pigLog').textContent = this.log;
    q('#pigRoll').disabled = this.over || !this.mine || this.busy;
    q('#pigHold').disabled = this.over || !this.mine || this.busy || !this.turn;
  }
}
