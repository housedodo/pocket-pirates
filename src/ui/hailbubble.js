// The speech bubble of a ship that calls you (owner, 2026-12-24: "a speech bubble appears that shows that they are calling you"). It stands over
// her mast, with her name, her words and what E does; when the words have been read it draws in to the E line. The choices of the named
// crews and the market (ui/shiptrade.js) open in the same place as the same bubble. Only a ship that speaks has one: nothing else in the world
// carries a sign. Off the screen it lies at the edge she is beyond. On phones the choices keep their strip at the foot.
import * as THREE from 'three';
import { rt, G } from '../core/runtime.js';
import { camera } from '../core/engine.js';
import { $ } from './dom.js';

const phone = () => document.body.classList.contains('mobile');
const _v = new THREE.Vector3(), big = matchMedia('(min-width: 2400px) and (min-height: 1300px)');
const LOST_AT = 120;   // she is too far to be heard
let cur = null, box = null;
const colour = (s, dark) => (s.hostile ? ' red' : dark ? ' dark' : '');

/** a ship says something (one voice at a time, the newest) */
export function shipSays(s, text, dark = false) { cur = { s, text, dark, shown: 0, acc: 0, t: 0 }; if (box) box._k = ''; }
export function shipHushed(s) { if (cur && cur.s === s) cur = null; }
export const shipSaying = () => cur && cur.s;
/** the E line is in her bubble, so the prompt at the foot is not needed (main.js) */
export const bubbleHas = (tg) => !!(cur && tg && tg.s === cur.s && (tg.kind === 'ship' || tg.kind === 'call') && !phone());

/** put a box over a ship: above her mast, below her hull when there is no room, at the edge when she is off the screen */
function place(el, s) {
  const z = big.matches ? 2 : 1, W = innerWidth / z, H = innerHeight / z, w = el.offsetWidth, h = el.offsetHeight, wide = W > 900, L = wide ? 214 : 10, R = wide ? 154 : 10;
  const top = s.flag.position.y * s.root.scale.y + 1.2;
  const at = (y) => { _v.set(s.x, y, s.z).project(camera); return _v.z > 1 ? [(1 - _v.x) / 2 * W, H * 2] : [(_v.x + 1) / 2 * W, (1 - _v.y) / 2 * H]; };
  const [x, yT] = at(top), [, yB] = at(-1.5), under = yT - h - 18 < 8 && yB > -20 && yB + h + 22 < H, y = under ? yB + 16 : yT - h - 16;
  const bx = Math.max(L, Math.min(W - R - w, x - w / 2)), by = Math.max(8, Math.min(H - h - 14, y)), tail = Math.abs(by - y) < 40 && x > bx + 8 && x < bx + w - 8;
  const st = `translate(${Math.round(bx / 2) * 2}px, ${Math.round(by / 2) * 2}px)`;
  if (el._st !== st) { el._st = st; el.style.transform = st; }
  el.classList.toggle('under', under); el.classList.toggle('notail', !tail); el.style.setProperty('--tail', `${Math.round(Math.max(14, Math.min(w - 26, x - bx - 6)))}px`);
}
/** each frame (main.js), after the prompt is decided */
export function bubbleTick(dt) {
  const modal = $('shipmodal');
  if (rt.modal === 'ship' && rt.tradeShip) {
    if (box) box.style.display = 'none';
    const on = !phone(), w = $('shWide'); modal.classList.toggle('bub', on); w.classList.toggle('hailbub', on);
    if (on) { w.classList.toggle('red', !!rt.tradeShip.hostile); w.classList.toggle('dark', modal.classList.contains('dark')); place(w, rt.tradeShip); } else w.style.transform = '';
    return;
  }
  if (cur && !rt.modal) {
    const c = cur, d = Math.hypot(c.s.x - G.ship.pos.x, c.s.z - G.ship.pos.z);
    if (d > LOST_AT || c.s.sinking || c.s.struck || !G.traffic.ships.includes(c.s)) cur = null;
    else if (c.shown < c.text.length) {
      c.acc += dt; const blip = G.objectives && G.objectives.mate && G.objectives.mate.onBlip;
      for (;;) { const p = c.text[c.shown - 1], wait = ',;:'.includes(p) && p ? 0.16 : '.!?'.includes(p) && p ? 0.3 : 0.03; if (c.acc < wait || c.shown >= c.text.length) break; c.acc -= wait; c.shown++; if (blip && c.shown % 3 === 1 && /\w/.test(c.text[c.shown - 1])) blip(c.dark, true); }
    } else c.t += dt;
  }
  if (!box) { box = document.createElement('div'); box.id = 'hailbub'; box.className = 'hailbub'; box.innerHTML = '<b></b><p><span></span><s></s></p><u></u>'; $('hud').append(box); }
  const c = cur, ask = c && bubbleHas(rt.tg) && !rt.dig ? (rt.tg.kind === 'ship' ? '[E] Answer' : rt.tg.prompt) : '', read = c && c.t > 3.2 + c.text.length * 0.05;
  if (!c || rt.modal || (read && !ask)) { box.style.display = 'none'; if (c && read && !(c.s.call && !c.s.call.done) && !c.s.crew && c.s.special !== 'market') cur = null; return; }
  const k = `${c.shown}|${ask}|${read}|${c.s.hostile}`;
  if (box._k !== k) {
    box._k = k; const [b, p, u] = box.children;
    box.className = `hailbub${colour(c.s, c.dark)}`; b.textContent = c.s.name; p.style.display = read ? 'none' : ''; p.firstChild.textContent = c.text.slice(0, c.shown); p.lastChild.textContent = c.text.slice(c.shown);
    u.textContent = ask; u.style.display = ask ? '' : 'none';
  }
  box.style.display = 'block'; place(box, c.s);
}
