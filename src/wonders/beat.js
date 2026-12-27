// 5. The band drops a beat (owner, 2026-12-03). Once, out on the open sea with the band playing, every stem jumps on one beat at the
// same instant, still in time with each other: one beat of the music is simply not there, like a skipping record, and the band plays
// on as if nothing happened. The cut is on the beat and hidden by a 6 ms dip (layers.js skipBeats). No silent twin (RULES 28): it
// carries no story, it is only a wrong note; with the music off nothing happens and it waits.
// When: after the first throw at the hut, at least 450 from Tama, away from the other wonders, while the music of the sea is
// actually heard, after a random one to three minutes of that. Once (common.js TIMES).
import { warp } from '../layout.js';
import { state } from '../core/state.js';
import { G } from '../core/runtime.js';
import { wonderOn, wonderLeft, wonderDone } from './common.js';
import { SECOND_TAMA } from './secondtama.js';
import { QUIET } from './quiethour.js';
import { HAND } from './otherhand.js';
import { ANSWER } from './answer.js';
import { FAR_ISLE } from '../farisle.js';

export const BEAT = {
  BEATS: 1,            // how many beats go missing
  FROM_TAMA: 450,      // open sea, not home
  APART: 500,          // never this near another wonder (the strait and the same island are checked by their islands below)
  WAIT: [60, 180],     // seconds of hearing the band at sea before it happens
  LOUD: 0.6,           // the stems' levels must add up to at least this (the band is really playing, not faded under a shore)
};
const SITES = [FAR_ISLE.AT, SECOND_TAMA.AT, QUIET.AT, { x: HAND.ROUTE[HAND.ROUTE.length - 1][0], z: HAND.ROUTE[HAND.ROUTE.length - 1][1] }, ANSWER.AT,
  warp(996, 724) /* the strait */, warp(862, -449) /* Spire Rosow */];

export class Beat {
  constructor() { this.wait = null; this.fired = false; }

  update(dt, { ship }) {
    if (this.fired || !wonderOn() || !wonderLeft('beat')) return;
    if (!(state.hut && state.hut.rolls && state.hut.rolls.length)) return;
    const a = G.audio;
    if (!a || a.muted || !a.musicOn || !a.layers || !a.layers.ready || a.layers.loudness < BEAT.LOUD) return;
    const p = ship.pos;
    if (Math.hypot(p.x, p.z) < BEAT.FROM_TAMA || SITES.some((s) => Math.hypot(p.x - s.x, p.z - s.z) < BEAT.APART)) return;
    if (this.wait === null) this.wait = BEAT.WAIT[0] + Math.random() * (BEAT.WAIT[1] - BEAT.WAIT[0]);
    if ((this.wait -= dt) > 0) return;
    if (a.skipBeats(BEAT.BEATS)) { this.fired = true; wonderDone('beat'); }
  }
  debug() { return { wait: this.wait, fired: this.fired }; }
}
