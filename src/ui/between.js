// Between the lines (owner, 2026-12-25: "make the menu and text also seem more uncanny, like there are warnings in between the menu
// lines"). A menu is the one thing a player trusts, so this is where it comes in. Between the buttons of the title, the pause menu and its
// pages, a harbour's places, the captain's log and the hut there stands a short line that is not a button. At first it is the sort of thing
// painted up in any harbour. With every homecoming (state.story.tama, 0..5; deep dread counts as one or two more) there are more of them and
// they know more. They say what not to do, never why. From SLIP on a button's own words also come out wrong for a moment, and are right again.
// Kept safe: a warning never takes the focus or a click, no button moves or changes what it does, and the ones that erase or leave never slip.
import { state } from '../core/state.js';
import { rt } from '../core/runtime.js';
import { hash2, mulberry32 } from '../util.js';
import { garble } from '../gibberish.js';

// six lists for each place, by level. ANY is for the places with nothing of their own at that level.
const W = {
  title: [['Keep one hand on the rail.'], ['Count the crew before you sail.'], ['Sail before it asks where to.'], ['You did not leave her like this.'], ['She has been out since you left.'], ['Do not come home.']],
  main: [['Keep the lamp lit.', 'Mind the boom.'], ['Do not whistle after dark.', 'Count the crew. Count again.'], ['If it calls you by name, sail on.', 'Do not wave back.', 'Nobody rings that bell.'],
    ['The sea has not stopped.', 'Do not look aft while this is open.', 'It waits very well.'], ['It can hear you choosing.', 'This was tried.', 'Nobody else has stopped.'], ['There is one line too many here.', 'Do not read them in order.', 'You are still steering.']],
  settings: [['Leave things as you found them.'], ['Leave things as you found them.'], ['Somebody has been at these.'], ['These were not yours.'], ['None of this reaches it.'], ['Turn nothing down. You will want to hear it.']],
  sound: [['Listen for the bell.'], ['Listen for the bell.'], ['One of these is not the sea.'], ['It is louder with the sound off.'], ['It is louder with the sound off.'], ['It has stopped singing. Do not start.']],
  display: [['Rest your eyes.'], ['Rest your eyes.'], ['Not everything out there is drawn.'], ['Do not make the night brighter.'], ['Do not make the night brighter.'], ['You would rather not.']],
  controls: [['One hand for the ship.'], ['One hand for the ship.'], ['Let go when it pulls.'], ['Something else is steering, a little.'], ['Something else is steering, a little.'], ['Take your hands away. See?']],
  board: [['Read before you sign.'], ['Read before you sign.'], ['Do not sign for anybody else.'], ['Do not ask who wrote this one.'], ['Your name was on it already.'], ['Take it down. It will be back.']],
  market: [['Count your change.'], ['Count your change.'], ['Do not count it twice.'], ['Nothing here was caught today.'], ['Do not ask what it eats.'], ['They are not hungry.']],
  tavern: [['No singing after the bell.'], ['No singing after the bell.'], ['Do not drink what you did not order.'], ['Leave when the talking stops.'], ['Do not finish the song.'], ['They were not talking before you came in.']],
  wright: [['No fires near the pitch.'], ['No fires near the pitch.'], ['Do not knock on the hull.'], ['If something knocks, do not knock back.'], ['She is longer than she was.'], ['Do not count the ribs.']],
  kitchen: [[], [], ['Wipe your feet. All of them.'], ['Do not take the other cup.'], ['Do not take the other cup.'], ['It is kinder not to ask.']],
  log: [['Ink dries slowly at sea.'], ['Ink dries slowly at sea.'], ['Do not turn back a page.'], ['This is not your hand.'], ['It was longer yesterday.'], ['Close it before the end.']],
  hut: [['You may still leave.'], ['You said that last time.'], ['Do not thank her.'], ['The door is where it was.'], ['There was no door.'], ['There was no door.']],
};
W.keys = W.controls; W.dev = W.abyss = [];
const HEAD = { main: ['PAUSED', 'PAUSED', 'PAUSED', 'HELD', 'HELD', 'NOT PAUSED'] };
const SLIP = 2, KEEP = new Set(['pbNew', 'pbExit', 'pbQuit', 'tNew', 'hbSail', 'hutRoll', 'hutLeave']);

/** how far it has come: 0..5 */
export const level = () => Math.max(0, Math.min(5, (state.story.tama || 0) + (rt.started && rt.dread > 0.85 ? 2 : rt.started && rt.dread > 0.6 ? 1 : 0)));
/** a place's line on its own, or '' */
export function lineFor(place, seed = 0, lv = level()) { const L = (W[place] || [])[lv] || []; return L.length ? L[Math.abs(seed) % L.length] : ''; }
const el = (text, lv) => { const p = document.createElement('p'); p.className = `warn w${lv}`; p.textContent = text; return p; };

let opened = 0;
/** put the warnings between the lines of a menu. `rows`: the lines, top to bottom; another set of gaps each time it is opened, or the same one for a `seed` */
export function warnBetween(place, rows, seed) {
  const box = rows[0] && rows[0].parentNode; if (!box) return;
  box.querySelectorAll('.warn').forEach((n) => n.remove());
  const lv = level(), L = (W[place] || [])[lv] || [], gaps = rows.slice(0, -1); if (!L.length || !gaps.length) return;
  const rng = mulberry32(hash2(seed == null ? ++opened : seed, place.length * 31 + place.charCodeAt(0), 1225)), n = Math.min(L.length, gaps.length, place === 'main' ? (lv < 2 ? 1 : lv < 4 ? 2 : 3) : 1);
  const lines = L.slice(), at = gaps.slice();
  for (let i = 0; i < n; i++) at.splice(Math.floor(rng() * at.length), 1)[0].after(el(lines.splice(Math.floor(rng() * lines.length), 1)[0], lv));
}
/** the pause menu's pages (ui/pause.js showPause) */
export function warnPause(name, panel) {
  const h = panel.querySelector('h2'); if (HEAD[name]) h.textContent = HEAD[name][level()];
  warnBetween(name, [...panel.querySelectorAll(':scope > button')].filter((b) => b.style.display !== 'none'));
}

// ---- a button's own words come out wrong for a moment
let next = 0, bad = null;
const menus = () => [...document.querySelectorAll('.modal.open .menu button, #titleMenu button')].filter((b) => b.offsetParent && !KEEP.has(b.id) && !b.childElementCount && /[a-z]{4}/i.test(b.textContent));
/** once a frame (main.js), also while a menu is open */
export function slipTick(now) {
  if (bad && (now > bad.until || !bad.b.isConnected)) { if (bad.b.textContent === bad.wrong) bad.b.textContent = bad.right; bad = null; next = now + 5 + Math.random() * 9; }
  if (bad || level() < SLIP || (!rt.modal && !rt.titleScene)) return;
  if (!next) next = now + 4; if (now < next) return;
  next = now + 5; const L = menus(); if (!L.length) return;
  const b = L[Math.floor(Math.random() * L.length)], right = b.textContent; let wrong = right;
  for (let k = 0; k < 6 && wrong === right; k++) wrong = garble(right, level(), Math.random).slice(0, right.length + 2);
  if (wrong === right) return;
  bad = { b, right, wrong, until: now + 0.28 + 0.12 * level() }; b.textContent = wrong;
}
