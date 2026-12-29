// The quiet week in the Free Cays (owner, 2026-12-29: "a moment where there is no music, no harbour is open, everything is closed in
// free cays ... part of the theo and ilse storyline. No ship is sailing in that area aswell ... It returns to normal after a week and no
// one comments on it. The other seas dont know"). It comes once, after both Teo and Ilse have been visited: the next time the captain
// comes into the Cays from outside. No line of speech or writing belongs to it, in it or after it. Afterwards their tune is not quite
// right now and then (layers.js, `hoist`).
import { state } from '../core/state.js';
import { G } from '../core/runtime.js';
import { sectorAt } from '../sectors.js';

export const QUIET_DAYS = 7;
let hush = 0;

const Q = () => state.story.quiet;
const inCays = (x, z) => sectorAt(x, z, state.seed).faction.id === 'free';
export const quietOn = () => !!(state.story && Q() && Q().stage === 'on');
export const quietAfter = () => !!(state.story && Q() && Q().stage === 'done');
/** is this harbour (or place) shut by it? */
export const quietAt = (d) => quietOn() && inCays(d.x, d.z);
/** 0..1, how far the music is stopped where the ship is (main.js) */
export const quietHush = () => hush;

/** main.js, each frame at sea, after the ships and the villages have had theirs */
export function quietTick(dt) {
  let q = Q();
  const here = inCays(G.ship.pos.x, G.ship.pos.z);
  if (!q) { const seen = state.story.lm; if (!seen || seen.teo === undefined || seen.ilse === undefined) return; q = state.story.quiet = { stage: 'due' }; }
  if (q.stage === 'due' && !here) q.stage = 'armed';                               // it is never seen to begin
  else if (q.stage === 'armed' && here) Object.assign(q, { stage: 'on', from: state.dayN });
  else if (q.stage === 'on' && state.dayN - q.from >= QUIET_DAYS) q.stage = 'done';
  const on = q.stage === 'on';
  hush += ((on && here ? 1 : 0) - hush) * Math.min(1, dt * 0.4);
  if (hush < 0.01 && !(on && here)) hush = 0;
  if (on) for (const s of G.traffic.ships) if (!s.towed && inCays(s.x, s.z)) s.vanish = true;
  for (const b of G.traffic.rboats ? G.traffic.rboats.values() : []) { b.shut = on && inCays(b.d.x, b.d.z); b.root.visible = !b.shut; }
}
/** test tools: 'start' makes it due from where you are, 'end' is the week over, 'none' as if it never was */
export function quietDev(what) {
  if (what === 'none') delete state.story.quiet;
  else if (what === 'end') state.story.quiet = { stage: 'done' };
  else state.story.quiet = { stage: inCays(G.ship.pos.x, G.ship.pos.z) ? 'on' : 'armed', from: state.dayN };
  return state.story.quiet && state.story.quiet.stage;
}
