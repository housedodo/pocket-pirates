// Your own yard and trading post (owner, 2026-12-24: "the option to build your own little shipwright on an island and start a trading
// post"). When four levels are built and one harbour counts you a friend (friendLevel 2), its harbourmaster sells you the deed to an
// empty isle in that water. You raise the yard there in three steps with materials carried out (pegs and string, a frame, a roof and a
// jetty). Finished, it builds your parts with no fee, keeps one large store, paints the Gull, and has a keeper: what you leave with them
// sells over the following days at that water's prices, and they will slowly gather one material for you, up to a few.
// One yard a voyage. State: state.story.ownyard = { id, cx, cz, x, z, region, stage 0..3, post: { goods, take, day, pick, got, gday } }.
import { goalReached } from '../objectives.js';
import * as THREE from 'three';
import { state } from '../core/state.js';
import { rt, G } from '../core/runtime.js';
import { scene } from '../core/engine.js';
import { mats } from '../psx.js';
import { Builder } from '../builder.js';
import { TILE } from '../textures.js';
import { terrainHeight, shoreR, CELL } from '../world.js';
import { regionAt } from '../regions.js';
import { pxi } from '../pixelui.js';
import { chip, coins, nope, voice, mara } from '../ui/tell.js';
import { repOf, friendLevel } from '../jobs.js';
import { UPGRADES } from '../upgrades.js';
import { GOODS, cargo, carried, room, DECK, sellPrice } from './trade.js';
import { levelOf, storeAt, finish } from './yard.js';
import { yardCards, bindYard } from '../ui/yardcards.js';
import '../ui/bench.js';

export const DEED = 400, NEED_LEVELS = 4, NEED_FRIEND = 2;
export const STAGES = [
  { name: 'Pegs and string', takes: { timber: 2 } },
  { name: 'The frame', takes: { timber: 4, iron: 3 } },
  { name: 'Roof and jetty', takes: { timber: 2, cloth: 3, pitch: 2 } },
];
export const POST_CUT = 0.85, POST_MAX = 6, GATHER_DAYS = 2, GATHER_MAX = 4, PICKS = ['wool', 'timber', 'iron', 'pitch'];
export const STORE = 'own';   // its pile in systems/yard.js

export const own = () => state.story.ownyard || null;
const levels = () => UPGRADES.reduce((a, u) => a + levelOf(u.id), 0);

// ---- the deed, at a harbour that counts you a friend
export const offered = (d) => !own() && !d.fogHaven && d.id !== '0,-1' && goalReached(state, 'writes') && levels() >= NEED_LEVELS && friendLevel(repOf(state, d.id)) >= NEED_FRIEND && !!pickIsle(d);
function pickIsle(d) {
  const cx0 = Math.floor(d.x / CELL), cz0 = Math.floor(d.z / CELL);
  let best = null, bd = 1e9;
  for (let j = -14; j <= 14; j++) for (let i = -14; i <= 14; i++) {
    const o = G.world.desc(cx0 + i, cz0 + j);
    if (!o || o.type !== 'sandbar' || o.lm || o.nm || o.blight || o.heskLight || o.fogHaven || o.id === '-1,0') continue;
    const q = Math.hypot(o.x - d.x, o.z - d.z);
    if (q > 60 && q < bd) { bd = q; best = { id: o.id, cx: cx0 + i, cz: cz0 + j, x: Math.round(o.x), z: Math.round(o.z) }; }
  }
  return best;
}
export function deedRows(d) {
  return offered(d) ? `<div class="qrow letter"><div><b>${pxi('open')} A deed for sale</b><br><small>an empty isle off here: room for a slip and a stall of your own</small></div><button id="buyDeed" ${state.gold >= DEED ? '' : 'disabled'}>${pxi('coin')}${DEED}</button></div>` : '';
}
export function bindDeed(pane, d, again) {
  pane.querySelectorAll('#buyDeed').forEach((b) => b.addEventListener('click', () => {
    const at = offered(d) && pickIsle(d); if (!at || state.gold < DEED) return;
    state.gold -= DEED; coins(-DEED);
    state.story.ownyard = { ...at, region: regionAt(at.x, at.z, state.seed), stage: 0, post: { goods: {}, take: 0, day: state.dayN, pick: null, got: 0, gday: state.dayN } };
    state.rumoured[at.id] = { name: 'Your isle', x: at.x, z: at.z, source: `the deed, signed in ${d.name}`, found: false };
    state.discovered[at.id] = { name: 'Your isle', type: 'sandbar', x: at.x, z: at.z };   // it stays on the chart by that name
    voice('harbourmaster', 'It is yours. Nobody else wanted it.');
    G.audio.play('buy'); G.autosave(); again();
  }));
}

// ---- the keeper: sold and gathered since you were last here
function settle() {
  const y = own(), P = y.post, days = state.dayN - P.day;
  for (let n = 0; n < days; n++) {   // one crate a day
    const k = Object.keys(P.goods).find((g) => P.goods[g] > 0); if (!k) break;
    P.goods[k]--; if (!P.goods[k]) delete P.goods[k];
    P.take += Math.max(1, Math.round(sellPrice(y.region, k) * POST_CUT));
  }
  if (days > 0) P.day = state.dayN;
  const g = Math.floor((state.dayN - P.gday) / GATHER_DAYS);
  if (g > 0) { if (P.pick) P.got = Math.min(GATHER_MAX, P.got + g); P.gday += g * GATHER_DAYS; }
}

// ---- the panel
let el = null;
function make() {
  el = document.createElement('div'); el.id = 'ownyard'; el.className = 'modal';
  el.innerHTML = '<div class="menu" id="oyWide"><h2>Your yard</h2><div id="oyBody"></div><div class="yacts"><button id="oyClose">Set sail [E]</button></div></div>';
  document.body.appendChild(el);
  el.querySelector('#oyClose').addEventListener('click', () => G.closeModal());
  window.addEventListener('keydown', (e) => { if (rt.modal === 'ownyard' && !rt.bench && e.code === 'KeyE' && !e.repeat) { e.stopImmediatePropagation(); e.preventDefault(); G.closeModal(); } }, true);
}
export const ownYardEl = () => { if (!el) make(); return el; };

const matRow = (takes) => Object.entries(takes).map(([k, n]) => { const h = Math.min(n, (storeAt(STORE)[k] || 0) + (cargo()[k] || 0)); return `<span class="mat${h < n ? ' short' : ''}" title="${GOODS[k].name}">${pxi('m_' + k)}<b>${h}/${n}</b><small>${GOODS[k].one}</small></span>`; }).join('');
const pile = () => (state.story.yard.store[STORE] || (state.story.yard.store[STORE] = {}));
const stageReady = (s) => Object.entries(s.takes).every(([k, n]) => (storeAt(STORE)[k] || 0) + (cargo()[k] || 0) >= n);
const stageLeft = (s) => Object.entries(s.takes).map(([k, n]) => [k, Math.min(cargo()[k] || 0, Math.max(0, n - (storeAt(STORE)[k] || 0)))]).filter(([, n]) => n > 0);
const take = (C, k, n) => { C[k] -= n; if (C[k] <= 0) delete C[k]; };

export function renderOwnYard() {
  if (!state.story.yard) state.story.yard = { store: {}, pin: null };
  const y = own(), body = el.querySelector('#oyBody'), opts = { rep: {}, yardTop: true, free: true };
  if (y.stage < 3) {
    const s = STAGES[y.stage];
    body.innerHTML = `<div class="qrow"><div><b>${pxi('open')} ${s.name}</b><br><div class="mats">${matRow(s.takes)}</div></div><span>${stageLeft(s).length ? '<button id="oyLeave">Leave here</button> ' : ''}<button id="oyRaise" ${stageReady(s) ? '' : 'disabled'}>Raise it</button></span></div>`;
    body.querySelector('#oyLeave')?.addEventListener('click', () => { for (const [k, n] of stageLeft(s)) { pile()[k] = (pile()[k] || 0) + n; take(cargo(), k, n); } G.audio.play('ui'); renderOwnYard(); G.autosave(); });
    body.querySelector('#oyRaise').addEventListener('click', () => {
      if (!stageReady(s)) return;
      for (const [k, n] of Object.entries(s.takes)) { const a = Math.min(n, pile()[k] || 0); if (a) take(pile(), k, a); if (n - a > 0) take(cargo(), k, n - a); }
      y.stage++; y.post.day = y.post.gday = state.dayN; G.audio.play('dig'); if (y.stage === 3) mara('ownYard'); G.autosave(); renderOwnYard();
    });
    return;
  }
  settle();
  const P = y.post, held = Object.values(P.goods).reduce((a, n) => a + n, 0), kept = Object.entries(pile()).filter(([, n]) => n > 0);
  let h = yardCards(STORE, opts);
  h += `<div class="sec">THE STORE</div><div class="qrow"><div><div class="mats">${kept.length ? kept.map(([k, n]) => `<span class="mat">${pxi('m_' + k)}<b>${n}</b><small>${GOODS[k].one}</small></span>`).join('') : '<small>Empty.</small>'}</div></div><span><button id="oyStore" ${Object.keys(cargo()).some((k) => GOODS[k].part || GOODS[k].gathered || k === 'timber') ? '' : 'disabled'}>Store materials</button></span></div>`;
  h += `<div class="sec">THE TRADING POST</div><div class="qrow"><div><b>${pxi('crate')} On the stall: ${held} of ${POST_MAX}</b><br><small>${Object.entries(P.goods).map(([k, n]) => `${n} ${GOODS[k].one}`).join(', ') || 'nothing to sell'}</small></div><button id="oyTake" ${P.take ? '' : 'disabled'}>${pxi('coin')}${P.take}</button></div>`;
  for (const [k, n] of Object.entries(cargo())) h += `<div class="qrow"><div><b>${pxi('crate')} ${GOODS[k].name}</b><br><small>${n} aboard</small></div><button data-stall="${k}" ${held < POST_MAX ? '' : 'disabled'}>Leave 1 to sell</button></div>`;
  h += `<div class="qrow"><div><b>${pxi('anchor')} What the keeper gathers</b><br><small>${PICKS.map((k) => `<button data-pick="${k}" class="${P.pick === k ? 'on' : ''}">${GOODS[k].one}</button>`).join(' ')}</small></div><button id="oyGot" ${P.got ? '' : 'disabled'}>Take ${P.got}</button></div>`;
  h += `<div class="sec">PAINT AND CARVING</div><div class="qrow"><div><b>${pxi('paint')} Fit what you have found</b></div><button id="oyPaint">Open</button></div>`;
  body.innerHTML = h;
  bindYard(body, STORE, opts, renderOwnYard, (part) => G.bench(part, levelOf(part) + 1, () => { if (finish(part, STORE, 0)) { chip('star', `${UPGRADES.find((u) => u.id === part).name} ${levelOf(part)}`); G.audio.play('buy'); G.autosave(); } renderOwnYard(); }));
  body.querySelector('#oyStore').addEventListener('click', () => { for (const [k, n] of Object.entries(cargo())) if (GOODS[k].part || GOODS[k].gathered || k === 'timber') { pile()[k] = (pile()[k] || 0) + n; delete cargo()[k]; } G.audio.play('ui'); renderOwnYard(); G.autosave(); });
  body.querySelector('#oyTake').addEventListener('click', () => { if (!P.take) return; state.gold += P.take; coins(P.take); P.take = 0; G.audio.play('buy'); renderOwnYard(); G.autosave(); });
  body.querySelectorAll('[data-stall]').forEach((b) => b.addEventListener('click', () => { const k = b.dataset.stall; if (!cargo()[k]) return; take(cargo(), k, 1); if (!Object.keys(P.goods).length) P.day = state.dayN; P.goods[k] = (P.goods[k] || 0) + 1; G.audio.play('ui'); renderOwnYard(); G.autosave(); }));
  body.querySelectorAll('[data-pick]').forEach((b) => b.addEventListener('click', () => { if (P.pick !== b.dataset.pick) { P.pick = b.dataset.pick; P.got = 0; P.gday = state.dayN; } G.audio.play('ui', { vol: 0.4 }); renderOwnYard(); }));
  body.querySelector('#oyGot').addEventListener('click', () => { const n = Math.min(P.got, room() + DECK - carried()); if (n <= 0) { nope('crate'); return; } cargo()[P.pick] = (cargo()[P.pick] || 0) + n; P.got -= n; chip('m_' + P.pick, `+${n}`); renderOwnYard(); G.autosave(); });
  body.querySelector('#oyPaint').addEventListener('click', () => G.openModal('yard'));
}

// ---- at sea
export function ownYardInteract() {
  const y = own(); if (!y || !G.world) return null;
  const isl = G.world.nearest(G.ship.pos.x, G.ship.pos.z, 20);
  return isl && isl.desc.id === y.id ? { kind: 'ownyard', key: 'ownyard', isl, prompt: y.stage ? '[E] Your yard' : '[E] Your isle' } : null;
}
let built = null;
function build(d, stage) {
  const b = new Builder(), th = 0.6, r = shoreR(d, th) * 0.45, x = Math.cos(th) * r, z = Math.sin(th) * r, g = Math.max(0.3, terrainHeight(d, x, z));
  b.push(x, g, z, -th);
  b.box(-3.4, -0.3, 0, 0.14, 2.6, 0.14, '#6a4a28', TILE.bark); b.box(-2.8, 1.8, 0, 1.1, 0.6, 0.06, '#c8402a', TILE.white);   // your flag
  if (stage >= 1) {
    for (const [px, pz] of [[-2, -1.8], [2, -1.8], [-2, 1.8], [2, 1.8]]) b.box(px, -0.3, pz, 0.16, 1, 0.16, '#a08058', TILE.planks);
    if (stage === 1) for (const pz of [-1.8, 1.8]) b.box(0, 0.5, pz, 4, 0.04, 0.04, '#e8e0c8', TILE.white);
  }
  if (stage >= 2) {
    for (const [px, pz] of [[-2, -1.8], [2, -1.8], [-2, 1.8], [2, 1.8]]) b.box(px, 0, pz, 0.26, 2.8, 0.26, '#7a5430', TILE.planks);
    for (const pz of [-1.8, 1.8]) b.box(0, 2.8, pz, 4.3, 0.2, 0.2, '#6a4a28', TILE.planks);
    for (const px of [-2, 2]) b.box(px, 2.8, 0, 0.2, 0.2, 3.8, '#6a4a28', TILE.planks);
  }
  if (stage >= 3) {
    b.gable(0, 3, 0, 5, 1.5, 4.6, '#e8dcc0', TILE.roof, '#a08058');
    b.box(-0.6, 0, 0.3, 2.4, 0.9, 0.8, '#8a6a40', TILE.planks); b.box(1.4, 0, -0.9, 0.9, 0.9, 0.9, '#8a5a30', TILE.planks); b.cyl(1.4, 0, 0.8, 0.45, 0.45, 1, 7, '#6a4a28', TILE.planks);   // the bench, a crate, a cask
  }
  b.pop();
  if (stage >= 3) {   // the jetty, out over the water
    const R = shoreR(d, th);
    for (let q = R - 3; q < R + 8; q += 1.6) { const jx = Math.cos(th) * q, jz = Math.sin(th) * q; b.push(jx, 0, jz, -th); b.box(0, 0.45, 0, 1.6, 0.14, 1.8, '#8a6a40', TILE.planks); b.box(0, -1.2, 0.75, 0.2, 1.7, 0.2, '#5a3a20', TILE.bark); b.box(0, -1.2, -0.75, 0.2, 1.7, 0.2, '#5a3a20', TILE.bark); b.pop(); }
  }
  const m = new THREE.Mesh(b.geometry(), mats.props); m.position.set(d.x, 0, d.z); return m;
}
/** main.js, each frame: the yard stands on its isle while you are near */
export function ownYardTick() {
  const y = own();
  const isl = y && G.world && G.ship && Math.hypot(y.x - G.ship.pos.x, y.z - G.ship.pos.z) < 260 ? [...G.world.islands.values()].find((i) => i.desc.id === y.id) : null;
  const sig = isl ? y.id + ':' + y.stage : null;
  if ((built?.sig || null) === sig) return;
  if (built) { scene.remove(built.m); built.m.geometry.dispose(); built = null; }
  if (sig) { built = { sig, m: build(isl.desc, y.stage) }; scene.add(built.m); }
}
