// The dread, two ways in (owner, 2026-12-25: "The dread itself will be further out and slowly come in when needed"; "It should be a reward of
// curiousity and not a given"). The stronger of the two counts:
//   the far water   by distance, and far out: nothing to 1000, half at 1950, all of it at 2400 (palette.js seaDread). Turning back lets it go
//                   over about four minutes (it used to hold at 85% of the worst until home). Each chapter has a ceiling (CEILING).
//   the story       a mission calls it to where the Gull is, whatever the distance: on the last stretch to the hut (while a throw is the goal), to
//                   the Sunken Street, to the Table. It creeps in over two and a half minutes, stays while she is there and goes over two.
// What is not the feeling of the water keeps the plain distance (waterDread): the fish, what is salvaged and found, the raiders' waters, and how the
// islands are built: a far island stays the ruin it is under a bright sky (uncanny.js darkOf). Nothing points at any of it.
// Check: scripts/dread_checks.cjs. Test flag ?dread= and rt.forced go over all of this, as ever.
import { rt, G } from '../core/runtime.js';
import { state } from '../core/state.js';
import { seaDread, dreadAtDistance } from '../palette.js';
import { MAIN_GOALS, THROWS, chapterOf } from '../objectives.js';
import { LM } from '../landmarks.js';
import { HOME_R, HOME_OUT } from './home.js';
import { clamp, smoothstep } from '../util.js';

export const CEILING = [0, 0.15, 0.3, 0.5, 0.65, 0.85, 1];   // chapters I .. VII
export const LETS_GO = 240;                                   // s for all of it to go
const IN = 150, OUT = 120;                                    // s for a call to come and to go
const HUT_R = 650, STREET_R = 700, TABLE_R = 1000;
const HUT = [0.3, 0.45, 0.6, 0.75];                           // the hut, by throw

export const ceilingNow = () => CEILING[clamp(chapterOf(state), 0, CEILING.length - 1)];
const r0 = () => Math.hypot(G.ship.pos.x, G.ship.pos.z);
const within = (p, R) => !!p && Math.hypot(p.x - G.ship.pos.x, p.z - G.ship.pos.z) < R;

/** how much the story asks for here (0: nothing) */
export function storyCall() {
  const g = (MAIN_GOALS[state.goals.i] || {}).id, w = G.world, n = THROWS.indexOf(g);
  if (n >= 0) return w && w.hutShown && within(w.hutDesc, HUT_R) ? HUT[n] : 0;
  if (g === 'street') return within(LM.street, STREET_R) ? 0.7 : 0;
  if (g === 'table') return !state.story.ending && within(LM.table, TABLE_R) ? 0.95 : 0;
  return 0;
}

const call = { k: 0, to: 0 };
/** a new voyage, a load, a test */
export function resetCall() { call.k = call.to = 0; }
export const callInfo = () => ({ ...call });

/** the dread of the water here, once a frame (main.js felt). `more`: what the hour and a strange place add */
export function dreadHere(dt, more = 0) {
  const st = state.story, r = r0(), far = seaDread(r);
  st.peakDread = Math.max(far, (st.peakDread || 0) - dt / LETS_GO);   // what still hangs on her from further out
  const sea = far + (st.peakDread - far) * smoothstep(HOME_R, HOME_OUT, r);
  const want = storyCall(); if (want) call.to = want;
  call.k = clamp(call.k + (want ? dt / IN : -dt / OUT), 0, 1);
  return Math.max(Math.min(ceilingNow(), sea + (far > 0.02 ? more : 0)), call.to * smoothstep(0, 1, call.k));
}
/** the water by distance alone, for the fish, the finds and the raiders */
export const waterDread = () => (rt.forced != null ? rt.forced : dreadAtDistance(r0()));
