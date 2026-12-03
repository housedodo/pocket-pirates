// The wonders (owner, 2026-12-03): seven wrong things on the open sea, six in their own water, each once for now (common.js TIMES).
//   1  the second Tama      secondtama.js   the Dim, (750, -1460)
//   7  the strait that bends strait.js      the Slack, between the Isle of Belia and the Isle of Dis (about 996, 724)
//   10 the same island      sameisle.js     the Trade Belt, Spire Rosow (862, -449)
//   11 the quiet hour       quiethour.js    the Slack, (-1300, 810)
//   12 the other hand       otherhand.js    the chart; its end in the Shoals, (-400, -660)
//   13 the bell with no tower answer.js     the Shoals, (225, 600)
//   5  the band drops a beat beat.js        anywhere at sea after the hut, away from the others (no place of its own)
// Spread so no two are nearer than about 780, nor near the Far Isle (farisle.js, -260, 1770). main.js calls update each frame,
// clock where the clock moves and noon at noon. window.__game.wonders.debug() for tests.
import { SecondTama } from './secondtama.js';
import { Strait } from './strait.js';
import { SameIsle } from './sameisle.js';
import { QuietHour } from './quiethour.js';
import { OtherHand } from './otherhand.js';
import { Answer } from './answer.js';
import { Beat } from './beat.js';
import { wonderOn } from './common.js';

export class Wonders {
  constructor(scene, { world }) {
    this.tama = new SecondTama(scene, world);
    this.strait = new Strait(world);
    this.same = new SameIsle(world);
    this.quiet = new QuietHour();
    this.hand = new OtherHand(scene);
    this.answer = new Answer();
    this.beat = new Beat();
  }
  /** each frame while the voyage runs. fogFar: the view; hide: a set piece is running (the Edge, the glimpse) */
  update(dt, ctx) {
    if (!wonderOn()) { this.tama.hideAll(); return; }
    this.tama.update(dt, ctx);
    if (!ctx.hide) { this.strait.update(dt, ctx); this.same.update(dt, ctx); }
    this.hand.update(dt, ctx);
    this.answer.update(dt, ctx);
    this.beat.update(dt, ctx);
  }
  clock(pt, t, ship) { return this.quiet.clock(pt, t, ship); }
  noon(ship) { this.answer.noon(ship); }
  debug() { return { tama: this.tama.debug(), strait: this.strait.debug(), same: this.same.debug(), quiet: this.quiet.debug(), hand: this.hand.debug(), answer: this.answer.debug(), beat: this.beat.debug() }; }
}
