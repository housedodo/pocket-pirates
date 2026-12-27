// 11. The quiet hour (owner, 2026-12-03). A stretch of the Slack where the clock stops while you sail: the sun stays where it is and
// the HUD's clock does not move. On leaving it (or after an hour of game time inside) the clock jumps on by all the time that went by
// in there. Nothing else says so. Once (wonderDone when the clock jumps).
import { warp } from '../layout.js';
import { wonderOn, wonderLeft, wonderDone } from './common.js';

export const QUIET = { AT: warp(-1300, 810), R: 200, CAP: 1 / 24 };   // open water, no shore within about 250 (2026-12-03); an hour at most

export class QuietHour {
  constructor() { this.on = false; this.owed = 0; }

  /** main.js, where the clock moves: pt the time before this frame, t after; returns the time to keep */
  clock(pt, t, ship) {
    if (!this.on) {
      if (!wonderOn() || !wonderLeft('quiethour') || Math.hypot(ship.pos.x - QUIET.AT.x, ship.pos.z - QUIET.AT.z) > QUIET.R) return t;
      this.on = true; this.owed = 0;
    }
    this.owed += ((t - pt) % 1 + 1) % 1;
    if (Math.hypot(ship.pos.x - QUIET.AT.x, ship.pos.z - QUIET.AT.z) > QUIET.R + 10 || this.owed >= QUIET.CAP) {
      this.on = false; wonderDone('quiethour');
      return (pt + this.owed) % 1;   // the clock catches up all at once (main.js counts a new day if it passes midnight)
    }
    return pt;
  }
  debug() { return { on: this.on, owed: this.owed }; }
}
