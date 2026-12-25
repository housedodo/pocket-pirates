// How the game tells you something without explaining it (owner, 2026-12-24: "removing the textboxes that explain what is happening. Only
// conversations should be shown"). Four ways, and no fifth:
//   chip(icon, text)     a small sprite with a number or a name: what you got, paid or lost
//   nope(icon, text)     it cannot be done: the button shakes, a dull knock, and the thing that is short, if there is one
//   voice(who, words)    somebody speaks: their face and their words, at sea in the speech box, ashore on a small card (speakers.js)
//   mara(id, vars)       Mara says one of her lines (maralines.js)
// and written(words) for writing you find and read: an arch, a bottle, a log.
// While a scene holds its breath (ui/dom.js setToastHold) voices and writing wait; chips do not.
import { G, rt } from '../core/runtime.js';
import { MARA_TELLS } from '../maralines.js';
import { pxi } from '../pixelui.js';
import { SPEAKER_IDS, speakerName } from '../greetings.js';
import { faceHtml } from '../speakers.js';
import { held, toastsEl } from './dom.js';

function put(el, ms) {
  toastsEl.appendChild(el);
  while (toastsEl.children.length > 5) toastsEl.firstChild.remove();
  setTimeout(() => { el.classList.add('out'); setTimeout(() => el.remove(), 260); }, ms);
}
const make = (cls, text) => { const el = document.createElement('div'); el.className = 'toast ' + cls; const s = document.createElement('span'); s.textContent = text; el.appendChild(s); return el; };

export function chip(icon, text = '', o = {}) {
  const el = make('chip' + (o.bad ? ' bad' : '') + (o.dark ? ' dark' : ''), String(text));
  el.insertAdjacentHTML('afterbegin', pxi(icon)); put(el, o.ms || 2600);
}
/** gold in or out */
export const coins = (n) => { const v = Math.round(n); if (v) chip('coin', v > 0 ? `+${v}` : `${v}`, { bad: v < 0 }); };
let pressed = null;
document.addEventListener('pointerdown', (e) => { pressed = e.target.closest ? e.target.closest('button') : null; }, true);
export function nope(icon, text = '') {
  if (G.audio) G.audio.play('bump', { vol: 0.3 });
  if (icon) chip(icon, text, { bad: true });
  const b = pressed && pressed.isConnected ? pressed : null; if (!b) return;
  b.classList.remove('nope'); void b.offsetWidth; b.classList.add('nope'); setTimeout(() => b.classList.remove('nope'), 320);
}
/** only what is said: the words inside the quotes, without the narration round them; '' when nobody speaks */
export const quoted = (t) => (String(t).match(/["\u201c]([^"\u201d]+)["\u201d]/g) || []).map((q) => q.slice(1, -1)).join(' ');

export function voice(who, text, dark = false, face = who) {   // face: whose, when the name alone does not say (a passing ship)
  if (!text) return;
  const known = SPEAKER_IDS.includes(who), name = known ? speakerName(who) : who;
  held(() => {
    if (!rt.modal || rt.modal === 'dive') { G.objectives.mate.say(text, dark, name, face); return; }   // (her box is out of sight behind a screen)
    const el = document.createElement('div'); el.className = 'toast saidcard' + (dark ? ' dark' : '');
    el.innerHTML = who === 'Mara' ? '<i class="marahead said now" style="--n:' + Math.ceil(text.length * 0.09) * 2 + '"></i>' : faceHtml(face, name, text);
    const p = document.createElement('p'); p.textContent = text; el.appendChild(p);
    put(el, 3500 + text.length * 55);
  });
}
export function mara(id, x = '', dark = (rt.dread || 0) > 0.6) {
  const t = MARA_TELLS[id]; if (!t) return;
  held(() => { if (rt.modal && rt.modal !== 'dive') voice('Mara', t.replace('{x}', x), dark); else if (G.objectives.mate.queue.length < 3) G.objectives.mate.say(t.replace('{x}', x), dark); });
}
export function written(text, dark = false) { held(() => put(make('written' + (dark ? ' dark' : ''), text), 4000 + text.length * 60)); }

// a line has gone into the ship's book: a small page, no words
let kept = null, wait = 0;
export function tellTick(dt, notes) {
  if (kept == null || notes < kept) kept = notes;
  if (wait > 0) { wait -= dt; return; }
  if (notes > kept && !rt.modal) { kept = notes; wait = 6; chip('page'); }
}
