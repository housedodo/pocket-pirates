// What the wonders share (src/wonders/; owner, 2026-12-03): each is a wrong thing on the open sea, placed in its own water far from the
// others, that happens a set number of times per voyage and then never again. For now that number is 1 for every one of them
// (owner: "for now make them happen only once, just so players wonder if they just made a mistake ... this will need to be
// established by testing"). Raise a number in TIMES to let one come back; `?wondertimes=N` sets them all for a playtest (dev builds
// only: the full build ignores URL flags). The count lives in state.story.wonders (core/state.js STORY_SHAPE).
// Full game, the world of seed 1337 only: every place here is fixed to that map. Nothing is written in the Ship's book, nothing
// is toasted, Mara says nothing, nothing is drawn on the chart but the other hand's route (otherhand.js).
import { state } from '../core/state.js';
import { params } from '../core/config.js';
import { NAMED_SEED } from '../namedisles.js';

export const TIMES = { secondtama: 1, strait: 1, sameisle: 1, quiethour: 1, otherhand: 1, answer: 1, beat: 1 };
const FORCE = +params.get('wondertimes') || 0;

/** this voyage's world is the one the wonders were placed in, and it is the full game */
export const wonderOn = () => typeof window !== 'undefined' && window.__BUILD !== 'demo' && state.seed === NAMED_SEED;
/** how many times this one has happened */
export const wonderCount = (id) => ((state.story.wonders || {})[id] || 0);
/** it may still happen */
export const wonderLeft = (id) => wonderCount(id) < (FORCE || TIMES[id] || 0);
/** it happened (once more) */
export function wonderDone(id) { const w = state.story.wonders || (state.story.wonders = {}); w[id] = (w[id] || 0) + 1; }

export const dist = (a, b) => Math.hypot(a.x - b.x, a.z - b.z);
/** a unit vector on a heading (the ship's own convention: 0 is -z, ship.js) */
export const fwd = (h) => ({ x: Math.sin(h), z: -Math.cos(h) });
export const headingOf = (v) => Math.atan2(v.x, -v.z);
