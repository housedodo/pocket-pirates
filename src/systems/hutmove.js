// The hut comes and goes (owner, 2026-12-25: "make the black hut appear only when needed or hinted at"; "Move it"). It stands nowhere
// until the captain hears of it (systems/hutword.js, or the music, or the chart, below); then it is on an empty island in the water of
// that chapter (world.js hutIds), which is a dead island from that day on. The die is thrown there once, or set down. When the Gull has
// sailed off the hut is gone, from the island and from the chart, and the next time it stands somewhere else.
//   state.story.hutAt      which of the four islands it stands on, or will (0..3)
//   state.story.huts       how many of its throws are behind the captain (objectives.js THROWS)
//   state.story.hutKnown   it has been heard of: it stands there now
// Also here: the last throw's colour on the chapter after it (weather, prices, what Tama looks like). Nobody says why.
import { state } from '../core/state.js';
import { G, rt } from '../core/runtime.js';
import { THROWS, goalReached } from '../objectives.js';
import { U } from '../psx.js';
import { tod } from '../daynight.js';

export const FAR = 300;            // it is not there any more once the ship is this far off
export const LATE_DAYS = 3;        // heard of from nobody for this long: it is simply on the chart one morning
export const MUSIC = [300, 460];   // at night, this near its island, it can be heard before it is known
const LAST = THROWS.length - 1;

/** the throw the story waits for now ('hut', 'hut4' ...), or null */
export const throwOpen = () => { const g = G.objectives.current; return g && !G.objectives.pending && THROWS.includes(g.id) ? g.id : null; };
/** may the hut be heard of now? The first from the bottles on, the later ones while the story waits for them */
export function hearable() {
  const st = state.story, n = st.huts || 0;
  if (st.hutKnown || n > LAST || !G.world.hutDesc) return false;
  if (n === 0) return goalReached(state, 'bottles');
  const at = THROWS.indexOf(throwOpen()); return at >= n;
}
/** has the throw at this hut been made, or refused? */
export const spent = () => (state.story.huts || 0) > (state.story.hutAt || 0);
export const lastHut = () => Math.max(0, Math.min(LAST, (state.story.huts || 0) - 1));

function stand() {
  const w = G.world, k = state.story.hutAt || 0, id = w.hutIds[Math.min(k, w.hutIds.length - 1)];
  w.hutId = id; const d = w.hutDesc; if (!d) return false;
  if (!d.blight) {   // the island turns while nobody is looking at it
    if (Math.hypot(G.ship.pos.x - d.x, G.ship.pos.z - d.z) < MUSIC[0] - 20) return false;
    w.openHut(k);
  }
  U.uMurk.value.set(d.x, d.z, d.r);   // the dark water round it (ocean.js)
  return true;
}
/** the voyage is loaded: the islands where it has stood are dead ones, and it stands where it stood */
export function initHuts() {
  const st = state.story, w = G.world; if (!w.hutIds || !w.hutIds.length) return;
  if (st.hutAt == null) st.hutAt = Math.min(LAST, st.huts || 0);
  for (let k = 0; k < Math.min(st.huts || 0, w.hutIds.length); k++) w.openHut(k);
  w.hutId = w.hutIds[Math.min(st.hutAt, w.hutIds.length - 1)];
  if (st.hutKnown) w.openHut(st.hutAt);
  const d = w.hutDesc; if (d && d.blight) U.uMurk.value.set(d.x, d.z, d.r);
}
/** once a frame (main.js) */
export function hutTick(dt, told) {
  const st = state.story, w = G.world; if (!w.hutDesc || rt.seatPan) return;
  if (st.hutKnown && spent()) {   // the throw is behind us: gone, and nothing on the chart
    const d = w.hutDesc;
    if (rt.modal !== 'hut' && Math.hypot(G.ship.pos.x - d.x, G.ship.pos.z - d.z) - d.r > FAR) {
      st.hutKnown = false; for (const k of ['hutNod', 'hutFramed', 'hutMusicDone', 'hutEntered', 'hutHeard']) delete st[k];
      st.hutAt = Math.min(LAST, st.huts || 0); w.hutShown = false; w.hutId = w.hutIds[Math.min(st.hutAt, w.hutIds.length - 1)];
    }
  }
  w.hutShown = !!st.hutKnown && stand();
  if (!rt.started || !hearable()) { rt.hutHum = 0; return; }
  const d = w.hutDesc, far = Math.hypot(G.ship.pos.x - d.x, G.ship.pos.z - d.z);
  rt.hutHum = tod.night > 0.5 && far > MUSIC[0] && far < MUSIC[1] && !rt.modal ? (rt.hutHum || 0) + dt : 0;
  if (rt.hutHum > 5) { rt.hutHum = 0; told('music'); return; }   // it is heard over the water before it is seen
  if (throwOpen() && throwOpen() !== 'hut' && st.listenDay != null && state.dayN - st.listenDay >= LATE_DAYS && far > MUSIC[0]) told('chart');
}
/** the throw at this hut is over: thrown (n) or refused (null) */
export function throwOver(n) {
  const st = state.story; st.huts = Math.max(st.huts || 0, (st.hutAt || 0) + 1);
  st.tone = n == null || n < 10 ? 'low' : n > 10 ? 'high' : 'even';
}

// ---- the colour of the chapter after a throw
export const TONE = {
  low: { rain: 1.25, storm: 1.3, fog: 1.6, price: 1.06 },    // and a refused throw
  high: { rain: 0.7, storm: 0.6, fog: 0.5, price: 0.95 },
  even: { rain: 1, storm: 1, fog: 1, price: 1 },
};
export const tone = () => TONE[state.story.tone] || TONE.even;
