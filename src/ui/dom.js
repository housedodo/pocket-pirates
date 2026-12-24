// DOM helpers and the HUD elements the game writes to every frame, plus the layer of small messages above every menu (ui/tell.js).
import { params } from '../core/config.js';
import { PX } from '../windmeters.js';
import { rt } from '../core/runtime.js';

// ---- flavour on a quota (owner, 2026-11-28: "is there too much going on... do 1, 2 and 5"). A flavour line (an aside: a remark
// nobody needs, never feedback, never a story beat) waits at least ASIDE_GAP real seconds after the last one, from Mara or a toast
// alike; and the deeper the dread the quieter the sea: fewer asides get said at all, and the gap between them grows. The silence is
// the point (RULES 9a).
export const ASIDE_GAP = 45;
let lastAside = -1e9;
/** the chance a flavour line is said at all, by dread: the world falls silent round you */
const TALK = [[0.2, 1], [0.4, 0.6], [0.6, 0.35], [0.78, 0.15], [0.9, 0]];   // the old steps (1, 0.6, 0.35, 0.15, 0 at 0.3/0.5/0.7/0.85) as a slope, so the world goes quiet gradually
export const talkative = () => { const d = rt.dread || 0; if (d <= TALK[0][0]) return 1; for (let i = 1; i < TALK.length; i++) { const [a, ka] = TALK[i - 1], [b, kb] = TALK[i]; if (d <= b) return ka + (kb - ka) * (d - a) / (b - a); } return 0; };
/** may a flavour line be said now? (stamps the quota when it says yes) */
export function asideOK() {
  const now = performance.now() / 1000, k = talkative();
  if (k <= 0 || now - lastAside < ASIDE_GAP / Math.max(0.3, k) || Math.random() > k) return false;
  lastAside = now; return true;
}
export const $ = (id) => document.getElementById(id);
export const promptEl = $('prompt'), promptTxt = $('prompttxt'), promptBar = promptEl.querySelector('.bar'), promptFill = promptBar.querySelector('i');
export const toastsEl = $('toasts'), debugEl = $('debug'), helpEl = $('help');
export const chartEl = $('chart'), harbourEl = $('harbour'), pauseEl = $('pause'), shipEl = $('shipmodal');
export const compass = $('compassCv').getContext('2d');
/** HUD writes that touch the page only when the value changed (task R6): the frame calls these every frame */
export function setText(el, v) { const s = String(v); if (el.textContent !== s) el.textContent = s; }
export function setWidth(el, pct) { const s = `${Math.round(pct)}%`; if (el.style.width !== s) el.style.width = s; }
$('compassCv').width = PX; $('compassCv').height = PX;
if (params.get('hud') === '0') $('hud').classList.add('hidden');

/** while hold() is true (the diver, the Edge, the sail home after the first throw, 30 s after them; never inside a menu) messages wait */
let hold = null; const waiting = [];
export function setToastHold(fn) { hold = fn; }
export function flushToasts() { if (waiting.length && !(hold && hold())) waiting.shift()(); }
/** say it now, or when the scene lets go (ui/tell.js) */
export function held(fn) { if (hold && hold()) { if (waiting.length < 6) waiting.push(fn); return; } fn(); }
/** a plain text box: for the test tools only (F8, F9, F10, the dev keys). The game itself never explains in a box: ui/tell.js (RULES 9b) */
export function toast(text, dark = false, ms = 5200) { if (typeof window !== 'undefined' && window.__BUILD === 'full') return; show(text, dark, ms); }
function show(text, dark = false, ms = 5200) {
  const el = document.createElement('div');
  el.className = 'toast panel txt' + (dark ? ' dark' : '');
  const sp = document.createElement('span'); sp.textContent = text; el.appendChild(sp);
  toastsEl.appendChild(el);
  while (toastsEl.children.length > 3) toastsEl.firstChild.remove();
  setTimeout(() => { el.classList.add('out'); setTimeout(() => el.remove(), 260); }, ms);   // leaves in three steps, not one frame (audit)
}
