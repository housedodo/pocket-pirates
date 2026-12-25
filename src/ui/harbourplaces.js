// The island is the menu (owner, 2026-12-24: "build it on Tama as a trial", then "rebuild the other harbours to have the same menu as in tama").
// You dock and see the harbour with nothing over it, and nobody speaks. Its places (harbourplaceart.js) are the buttons, each with its name on a
// sign over it; one click opens it as one small panel with no tabs and no pages, at most three offers, and one more click does the thing. "Fill up"
// and "Set sail" are always at the foot. Where one of the six lives (seats.js) their own place goes straight to what they have to say.
// A place that burned or stands bare opens on what it needs (systems/rebuild.js). Phones and the back stair keep the panel with its signs.
//
// Nothing here buys, pays or hands over anything itself: ui/harbour.js draws its panes as before (with their buttons' handlers) and this file
// moves the rows it wants into the small panel. What does not fit in three is behind "Everything else", which is the old panel for that place.
import * as THREE from 'three';
import { state } from '../core/state.js';
import { rt, G } from '../core/runtime.js';
import { camera } from '../core/engine.js';
import { $, harbourEl } from './dom.js';
import { isOpen } from '../gates.js';
import { personAt } from '../systems/seats.js';
import { prog } from '../seats.js';
import { questProgress, questNeed } from '../jobs.js';
import { havenOpen } from '../systems/foghaven.js';
import { mendStage } from '../systems/rebuild.js';
import { lettersAt } from './harbour.js';
import { pxi } from '../pixelui.js';
import { thisWeeks, PAPER_COST } from '../newspaper.js';
import { warnBetween } from './between.js';
import { hash2 } from '../util.js';

const MAX_OFFERS = 3;
const TAB = { board: 'board', kitchen: 'board', market: 'market', tavern: 'tavern', wright: 'wright' };
const NAME = { board: 'Harbourmaster', market: 'Market', tavern: 'Tavern', wright: 'Shipwright' };
const PLACES = ['tavern', 'board', 'kitchen', 'market', 'wright'];

const el = (tag, cls, html) => { const e = document.createElement(tag); if (cls) e.className = cls; if (html != null) e.innerHTML = html; return e; };
const plain = (n) => (n.textContent || '').replace(/\s+/g, ' ').trim();
const phone = () => document.body.classList.contains('mobile');
/** is this docking played by its places? (never up the back stair, never on a phone) */
export const placesOn = () => !!(rt.harbourIsl && rt.harbourIsl.desc.places && !(rt.backDoor && rt.backDoor === rt.harbourIsl.desc.id) && !phone());

// ---------------------------------------------------------------- what is open, for the world too (world.gctx)
const cook = (d) => personAt(d);
/** has the one who lives here something to say, or something to take from you? */
function wants(d) {
  const p = d && cook(d); if (!p) return false;
  const s = prog(p.id); if (s.step >= 3) return false;
  const q = (state.quests || []).find((x) => x.seat === p.id);
  return q ? q.type !== 'carry' && questProgress(q, state) >= questNeed(q) : isOpen(state, 'data', 'seat');
}
export const placeOpen = (id, d) => (id === 'kitchen' ? wants(d) : isOpen(state, 'tab', TAB[id]) && (id === 'board' || havenOpen(d, id)));
export const placeWants = (id, d) => id === 'kitchen' && !(rt.hbAt && rt.hbAt !== 'kitchen') && wants(d);   // (no smoke across the lens while another place is open)

// ---------------------------------------------------------------- the camera: from the pier, everything in sight; it leans toward an open place
const V = () => new THREE.Vector3();
/** the view for a docking (main.js frameVillage), or null: this harbour keeps the old one */
export function placesView(d) {
  rt.hbAt = null; rt.hbAll = false;
  if (!d.places || phone() || rt.backDoor === d.id) return null;
  const R = d.placeR, m = d.placeSide, F = d.id === '0,-1' ? { y: 9.5, z: 15.1, look: -11.9, berth: 18.1 } : { y: 9.5, z: 21, look: -2, berth: 25 };   // Tama's stand up on its own ground, the others on a quay at the water
  const c = Math.cos(d.dockTh), s = Math.sin(d.dockTh), at = (x, y, z) => V().set(d.x + z * c + x * s, y, d.z + z * s - x * c);   // x to the right as you look ashore, z out along the pier
  { // the ship would stand between the lens and the harbour: she is drawn off to the pier's end as the view settles
    const dx = G.ship.pos.x - d.x, dz = G.ship.pos.z - d.z, z = dx * c + dz * s, x = dx * s - dz * c;
    if (z < R + F.berth - 2 && Math.abs(x) < 26) { const to = at(Math.max(4.6, Math.min(8, Math.abs(x))) * (x < 0 ? -1 : 1), 0, R + F.berth); rt.hbBerth = { x: to.x, z: to.z }; } else rt.hbBerth = null; }
  rt.hbCam = { pos: at(-m, F.y, R + F.z), look: at(2 * m, 1.5, R + F.look) };
  return { pos: rt.hbCam.pos.clone(), look: rt.hbCam.look.clone() };
}
const _v = V(), _t = V(), LEAN = { tavern: 0.45, board: 0.2, kitchen: 0.2, market: 0.4, wright: 0.4 };
const spotOf = (d, id, up = 0.5) => { const p = d.places[id]; return _t.set(d.x + p.x, p.y + p.h * up, d.z + p.z); };
/** once a frame while ashore (main.js): the lean toward an open place, the ship's berth, and the places' buttons kept over the places */
export function placesTick(dt) {
  if (rt.hbBerth && rt.modal !== 'harbour' && rt.modal !== 'card') rt.hbBerth = null;
  if (rt.hbBerth) { const p = G.ship.pos, k = Math.min(1, dt * 3); p.x += (rt.hbBerth.x - p.x) * k; p.z += (rt.hbBerth.z - p.z) * k; if (Math.hypot(rt.hbBerth.x - p.x, rt.hbBerth.z - p.z) < 0.05) rt.hbBerth = null; }
  if (rt.modal !== 'harbour' || !placesOn() || !rt.ashoreCam || !rt.hbCam) return;
  const d = rt.harbourIsl.desc, k = Math.min(1, dt * 3.5);
  _v.copy(rt.hbCam.pos); if (rt.hbAt) _v.lerp(spotOf(d, rt.hbAt), LEAN[rt.hbAt]);
  rt.ashoreCam.pos.lerp(_v, k);
  if (rt.hbAt) {   // a little to the left of the middle: the panel is on the right
    spotOf(d, rt.hbAt); const px = rt.ashoreCam.pos, dx = _t.x - px.x, dz = _t.z - px.z; _v.set(_t.x - dz * 0.34, _t.y, _t.z + dx * 0.34);
  } else _v.copy(rt.hbCam.look);
  rt.ashoreCam.look.lerp(_v, k);
  if (!rt.hbAt && !rt.hbAll) lay(d);
}
/** the buttons lie over the places as the lens sees them, each with its sign above; signs that would touch are stacked, the farther one higher */
function lay(d) {
  const W = innerWidth, H = innerHeight, at = [];
  for (const b of $('hbSpots').children) {
    const p = d.places[b.dataset.p], c = Math.cos(p.ry), s = Math.sin(p.ry); let x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9;
    for (const sx of [-0.5, 0.5]) for (const sz of [-0.5, 0.5]) for (const sy of [0, 1]) {
      const lx = sx * p.w, lz = sz * p.d; _v.set(d.x + p.x + lx * c + lz * s, p.y + sy * p.h, d.z + p.z - lx * s + lz * c).project(camera);
      const x = (_v.x + 1) / 2 * W, y = (1 - _v.y) / 2 * H; x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y);
    }
    const sign = b.firstChild; if (!b._w) { b._w = sign.offsetWidth; b._h = sign.offsetHeight; }
    at.push({ b, x0, x1, y0, y1, w: b._w / 2 + 5, h: b._h + 8 });
  }
  at.sort((p, q) => q.y0 - p.y0);
  at.forEach((o, i) => {
    const mid = (o.x0 + o.x1) / 2; o.x = Math.max(o.w + 4, Math.min(W - o.w - 4, mid)); o.y = o.y0;
    for (let again = true; again;) { again = false; for (let k = 0; k < i; k++) { const q = at[k]; if (Math.abs(o.x - q.x) < o.w + q.w && o.y > q.y - q.h && o.y - o.h < q.y) { o.y = q.y - q.h; again = true; } } }
    const st = `left:${Math.round(o.x0)}px;top:${Math.round(o.y0)}px;width:${Math.round(o.x1 - o.x0)}px;height:${Math.round(o.y1 - o.y0)}px;--dx:${Math.round(o.x - mid)}px;--up:${Math.round(o.y0 - o.y)}px`;
    if (o.b._st !== st) { o.b._st = st; o.b.style.cssText = st; }
  });
}

// ---------------------------------------------------------------- reading the panes ui/harbour.js draws
/** a pane's rows: { node, label, btn (the one it can be done with, or null), hl } */
function rowsOf(pane) {
  const rows = []; let label = '', quote = '', talk = null;
  for (const n of [...pane.childNodes]) {
    if (n.nodeType !== 1 || n.tagName === 'BR') continue;
    if (n.matches('p.quote')) { quote = quote || plain(n); continue; }
    if (n.classList.contains('hbtalk')) { talk = n; continue; }
    if (n.classList.contains('sec')) { label = plain(n); continue; }
    for (const m of n.classList.contains('upgrid') ? [...n.children] : [n]) {
      const all = [...m.querySelectorAll('button')], btn = all.find((b) => !b.disabled && !b.classList.contains('locked')) || null;
      if (all.length && all.every((b) => b.classList.contains('locked'))) continue;   // the voyage has not come to it: it is not offered at all
      rows.push({ node: m, label, btn, first: all[0] || null, hl: !!m.querySelector('.hl') });
    }
  }
  return { rows, quote, talk };
}
// what is worth a place among the three, best first. A row that cannot be done now comes after every one that can.
const WORTH = [
  ['.letterOpen', 95], ['[data-hand], #doDeliver, #doDropoff, #takePurse, [data-short]', 90], ['#takeLetter', 88], ['[data-seat]', 87],
  ['.lifeStep, .thrAct', 80], ['#takePet', 78], ['#jobAccept', 70], ['#takePass', 69], ['[data-accept]', 60], ['#buyChart', 40],
  ['#sellBright', 86], ['#sellFish, #sellFruit', 84], ['[data-tsell]', 80], ['#readPaper', 30], ['#buyPaper', 45], ['#openYard', 42], ['#buyAmmo', 50], ['#buyKit', 48], ['#haggle', 34], ['#buyChain', 28], ['[data-tbuy]', 38], ['#buyStores, #buyOil', 5],
  ['[data-hb^="sp_"]', 86], ['[data-hb="vol"]', 85], ['#buyDeed', 88], ['#takeFrag', 90], ['#rumourBuy', 80], ['#restBed', 72], ['#playPig', 66], ['#playLocal', 64], ['#askFish', 60], ['#eatDish', 56],
  ['button[data-build]:not([disabled])', 75], ['button[data-leave]', 70], ['button[data-build]', 55], ['button[data-gbuy], button[data-gtake]', 50], ['button[data-gleave]', 4],
];
function worth(r) {
  let w = 1; for (const [q, v] of WORTH) if (r.node.matches(q) || r.node.querySelector(q)) { w = v; break; }
  if (r.first && r.first.id === 'buyAmmo' && state.ammo < 10) w = 82;
  if (r.first && r.first.id === 'buyKit' && !state.patchKits) w = 81;
  if (!r.btn && !r.node.matches('.letterOpen')) w -= 60;
  return w + (r.hl ? 500 : 0);
}
const isSeat = (r) => !!r.node.querySelector('[data-seat], [data-hand^="seat:"]') || r.seat;
/** draw one of ui/harbour.js's panes and take its rows out */
function take(draw, tab) { rt.hbTab = tab; draw(); return rowsOf($('hbPane')); }

/** which rows are a place's */
function offersOf(d, id, draw) {
  const p = cook(d), names = p ? [p.name.toUpperCase(), p.place] : [];
  if (id === 'market' || id === 'wright') return take(draw, id);
  const b = take(draw, 'board');
  for (const r of b.rows) if (names.includes(r.label)) r.seat = true;
  if (id === 'kitchen') return { rows: b.rows.filter(isSeat), quote: '' };
  b.talk && id === 'tavern' && b.talk.remove();
  if (id === 'board') return { rows: b.rows.filter((r) => !isSeat(r) && r.label !== 'RUMOURS' && r.label !== 'THIS WEEK' && r.label !== 'ON THE QUAY'), quote: b.quote, talk: b.talk };
  const heard = b.rows.filter((r) => r.label === 'RUMOURS'); heard.forEach((r) => r.node.remove());   // a rumour is heard at the tavern, not read off a board
  const t = take(draw, 'tavern'); return { rows: mendStage('tavern', d) < 2 ? t.rows : [...heard, ...t.rows], quote: t.quote, talk: t.talk };
}
/** the ship's needs in one button: food and water, lamp oil (the hull is mended for nothing when you dock) */
function supplies(draw) {
  if (!isOpen(state, 'tab', 'market')) return null;
  const m = take(draw, 'market').rows, want = [];
  for (const [id, word] of [['buyStores', 'food and water'], ['buyOil', 'oil']]) { const r = m.find((x) => x.first && x.first.id === id); if (r) want.push({ id, word, cost: parseInt(plain(r.first), 10) || 0, can: !!r.btn }); }
  return want;
}

// ---------------------------------------------------------------- drawing
let redraw = null;
const seen = () => state.story.uiSeen || (state.story.uiSeen = {});
const nameOf = (d, id) => { if (id !== 'kitchen') return NAME[id]; const p = cook(d); return p ? p.place.charAt(0) + p.place.slice(1).toLowerCase() : 'Kitchen'; };
/** the places you can go into now, from left to right */
export function placesHere(d) {
  return PLACES.filter((id) => d.places[id] && (id === 'kitchen' ? !!cook(d) && (isOpen(state, 'data', 'seat') || prog(cook(d).id).met) : placeOpen(id, d))).sort((a, b) => d.places[a].at - d.places[b].at);   // from left to right as you look ashore: the number keys
}
/** ui/harbour.js renderHarbour: `draw` fills #hbPane for rt.hbTab, `layout` is the old panel's own finish */
export function renderPlaces(draw, layout, goal) {
  redraw = () => renderPlaces(draw, layout, goal); mount();
  const d = rt.harbourIsl.desc;
  harbourEl.classList.add('pl', 'hbs'); harbourEl.classList.toggle('in', !!rt.hbAt || !!rt.hbAll); harbourEl.classList.toggle('all', !!rt.hbAll);
  const back = $('hbBack');
  harbourEl.classList.toggle('reading', !!rt.hbPaper && rt.hbAt === 'market' && !rt.hbAll);
  if (rt.hbAll) { back.style.display = 'block'; draw(); layout(); foot(null); return; }
  const sup = rt.hbAt ? null : supplies(draw), id = rt.hbAt;
  foot(sup);
  if (!id) { const sale = sup && $('buyPaper'); spots(d, goal); layPaper(sup && $('readPaper') ? thisWeeks(state) : null, sale && !sale.disabled); rt.hbTab = 'board'; $('hbPane').textContent = ''; back.style.display = 'none'; return; }
  if (rt.hbPaper && id === 'market') { rt.hbTab = 'market'; draw(); $('hbPane').className = 'hbL hbpaper'; $('hbPlace').textContent = nameOf(d, id); back.style.display = 'block'; return; }   // the Friday paper lies open: one page
  const { rows: all, quote, talk } = offersOf(d, id, draw), pane = $('hbPane'), hurt = id !== 'kitchen' && mendStage(id, d) < 2, rows = hurt ? all.filter((r) => r.node.querySelector('[data-rb]')) : all;
  rt.hbTab = TAB[id];   // (the tavern's fiddler plays by it)
  const best = rows.map((r, i) => ({ r, i, w: worth(r) })).sort((a, b) => b.w - a.w || a.i - b.i), can = best.filter((x) => x.w > 0), show = hurt ? best : (can.length ? can : best).slice(0, talk && talk.textContent.length > 95 ? MAX_OFFERS - 1 : MAX_OFFERS), rest = hurt ? 0 : rows.filter((r) => r.first && !show.some((x) => x.r === r)).length;
  pane.textContent = ''; pane.className = 'hbL hbshop hbat';
  $('hbWide').classList.remove('shop', 'wide2'); $('hbPlace').textContent = nameOf(d, id); back.style.display = 'block';
  if (talk) pane.append(talk);
  else if (quote) pane.append(el('div', 'hbq', '')), (pane.lastChild.textContent = quote);
  for (const { r } of show) { const w = el('div', 'hbi'); w.dataset.label = r.label; w.append(r.node); pane.append(w); }
  if (!show.length && !talk) pane.append(el('div', 'hbq', 'Nothing today.'));
  warnBetween(id, [...pane.children, back], hash2(d.x | 0, d.z | 0, state.dayN));
  if (rest > 0 && id !== 'kitchen') { const more = el('button', 'hbmore', `Everything else (${rest})`); more.type = 'button'; more.onclick = () => { rt.hbAll = true; rt.hbTab = TAB[id]; G.audio.play('ui', { vol: 0.3 }); redraw(); }; pane.append(more); }
}
/** the foot of the screen: what the ship needs, the purse, the way out */
function foot(sup) {
  const f = $('hbFill'), need = sup ? sup.filter((x) => x.cost > 0) : [], cost = need.reduce((a, x) => a + x.cost, 0);
  f.style.display = sup ? '' : 'none';
  if (sup) {
    f.disabled = !need.some((x) => x.can);
    f.innerHTML = need.length ? `Fill up<i>F</i><small>${need.map((x) => x.word).join(', ')}: ${cost} gold</small>` : 'Fill up<small>nothing is short</small>';
    f._need = need.filter((x) => x.can).map((x) => x.id);
  }
  $('hbPurse').textContent = `${state.gold} gold`;
}
/** press the market's own buttons, one after the other: they check the purse themselves */
function fillUp() {
  const ids = $('hbFill')._need || []; if (!ids.length) return;
  const again = redraw; redraw = null; rt.hbFilling = true;
  for (const id of ids) { rt.hbTab = 'market'; rt.hbFillDraw(); const b = $(id); if (b && !b.disabled) b.click(); }
  rt.hbFilling = false; redraw = again; if (redraw) redraw();
}
function spots(d, goal) {
  const box = $('hbSpots'), ids = placesHere(d), had = document.activeElement && document.activeElement.dataset ? document.activeElement.dataset.p : null;
  const g = goal(), mark = g ? g.tab : null;
  box.textContent = '';
  ids.forEach((id, i) => {
    const b = el('button', 'hbspot'); b.type = 'button'; b.dataset.p = id;
    b.append(el('span', '', ''), el('i', '', String(i + 1))); b.firstChild.textContent = nameOf(d, id); b.firstChild.append(b.lastChild);
    if (id === 'board' && lettersAt(d).length) b.firstChild.insertAdjacentHTML('afterbegin', pxi('letter') + ' ');   // a letter is waiting
    b.classList.toggle('next', id === mark);
    b.setAttribute('aria-label', nameOf(d, id));
    b.onclick = () => openPlace(id); box.append(b);
  });
  if (d.places) lay(d);
  if (had) { const b = box.querySelector(`[data-p="${had}"]`); if (b) b.focus({ preventScroll: true }); }
}
// ---- the paper (owner, 2026-12-25: "make it more obvious to grab the newspaper"): it lies folded at the front of the harbour, large, with its
// name and the day's headline on it, and one press picks it up and opens it over the whole screen. Read once, it is gone from there (the
// market keeps it). A Friday paper not yet bought lies there too, with its price.
let laid = '';
function layPaper(p, sale) {
  const b = $('hbPaper'), on = (p && !p.read) || (!p && sale), key = on ? `${state.dayN}:${p ? 1 : 0}` : '';
  b.classList.toggle('on', !!on); if (!on) { laid = ''; return; }
  b.innerHTML = '<span class="npm"></span><span class="nph"></span><span class="npc"></span><span class="npt"></span><i>R</i>';
  const set = (c, t) => { b.querySelector(c).textContent = t; };
  set('.npm', p ? p.mast : 'The Harbour Tidings'); set('.nph', p ? p.news[0].h : 'Friday'); set('.npt', p ? (p.left ? 'For the Gull' : '') : `${PAPER_COST} gold`);
  b.setAttribute('aria-label', 'Read the paper');
  if (laid !== key) { laid = key; b.classList.remove('drop'); void b.offsetWidth; b.classList.add('drop'); }   // it is thrown down as you tie up
  b.onclick = () => {
    rt.hbAll = false; rt.hbGrab = true; rt.hbAt = 'market';
    if (p) { rt.hbPaper = true; G.audio.play('ui', { vol: 0.5 }); redraw(); return; }
    rt.hbTab = 'market'; rt.hbFillDraw(); const buy = $('buyPaper'); if (buy && !buy.disabled) buy.click(); else { rt.hbAt = null; redraw(); }   // the market's own button checks the purse, prints it and opens it
  };
}
export function openPlace(id) {
  if (!placesOn() || !placesHere(rt.harbourIsl.desc).includes(id)) return false;
  if (id !== 'kitchen') seen()[TAB[id]] = true;
  rt.hbAll = false; rt.hbPaper = false; rt.hbGrab = false; rt.hbAt = id; G.audio.play('ui', { vol: 0.4 }); redraw();
  if (id === 'kitchen') { const t = $('hbPane').querySelector('[data-seat]:not(.locked):not([disabled])'), done = $('hbPane').querySelector('[data-hand]'); if (t && !done) { rt.hbAt = null; t.click(); if (rt.modal === 'harbour') redraw(); } }   // straight to what Hollis has to say
  return true;
}
/** one step back: the whole list, then the place, then false (the harbour itself: the caller sets sail) */
export function placeBack() {
  if (!placesOn() || !(rt.hbAt || rt.hbAll)) return false;
  if (rt.hbPaper) { rt.hbPaper = false; if (rt.hbGrab) rt.hbAt = null; } else if (rt.hbAll && rt.hbAt) rt.hbAll = false; else { rt.hbAt = null; rt.hbAll = false; }
  const was = document.activeElement; if (was && was.blur) was.blur();
  G.audio.play('ui', { vol: 0.3 }); redraw(); return true;
}
/** the keys, while a harbour of this kind is open (main.js). True: taken */
export function placesKey(e) {
  if (!placesOn()) return false;
  const ids = placesHere(rt.harbourIsl.desc), n = /^(?:Digit|Numpad)([1-9])$/.exec(e.code);
  if (n) { const id = ids[+n[1] - 1]; if (id && id !== rt.hbAt) openPlace(id); return true; }
  if (e.code === 'KeyR' && !rt.hbAt && !rt.hbAll && $('hbPaper').offsetParent) { $('hbPaper').click(); return true; }
  if (e.code === 'KeyE') { if (!placeBack()) G.closeModal(); return true; }
  if (e.code === 'KeyF') { if (!rt.hbAt && !rt.hbAll && !$('hbFill').disabled) $('hbFill').click(); return true; }
  if (e.code === 'ArrowLeft' || e.code === 'ArrowRight') {
    const by = e.code === 'ArrowRight' ? 1 : -1; e.preventDefault();
    if (rt.hbAt && !rt.hbAll) { openPlace(ids[(ids.indexOf(rt.hbAt) + by + ids.length) % ids.length]); return true; }
    if (rt.hbAll) return true;
    const bs = [...$('hbSpots').children, $('hbPaper')].filter((b) => b.offsetParent), at = bs.indexOf(document.activeElement); (bs[at < 0 ? (by > 0 ? 0 : bs.length - 1) : (at + by + bs.length) % bs.length] || document.body).focus({ preventScroll: true });
    return true;
  }
  return false;
}
/** ui/harbour.js, at a harbour that keeps its signs: nothing of this shows */
export function placesOff() { harbourEl.classList.remove('pl', 'in', 'all'); const b = $('hbBack'); if (b) b.style.display = 'none'; }

let mounted = false;
function mount() {
  if (mounted) return; mounted = true;
  $('hbBack').onclick = () => placeBack();
  $('hbFill').onclick = () => fillUp();
  $('hbSail').onclick = () => G.closeModal();
}
