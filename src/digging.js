// Digging for treasure: probing the shore. The riddle got you to the right shore, not the right spot.
// The beach is a grid of squares; dig one (click it, or arrows / WASD and E / Space) and the shore tells you where the chest is.
// Hidden stones crack the shovel, and the tide creeps up the beach with every dig. It fails when the tide floods the beach before
// you find it, or when two stones break the shovel; the crew then digs out and you can try again (a new beach, the chest somewhere else).
// Later in the game (dread) some of what the shore tells you lies.
// Each treasure isle has its own kind of beach, and each kind its own way of telling you (o.beach, BEACHES[].clue):
//   sand     damp      the darker and wetter the sand in a hole, the closer; the tide comes in after so many digs, two stones break the shovel
//   shingle  gulls     gulls wheel over the chest and their shadows circle on the sand; more stones, and every hole shows how many lie beside it
//   dune     bearing   every hole shows, in a drag mark, which way the chest lies; the wind fills your oldest hole back in, and its mark is lost
//   mud      bearing   the same marks; no tide, a little more time, but the mud swallows a square next to your holes after each dig
// The view is drawn as the tavern tables are (tables/digscene.js; owner, 2026-12-29): a low-poly strip of beach from above, the island at
// the top, the sea at the bottom, ink and dither. The treasure arch stands at the top of the beach and its shadow lies across the sand:
// from the sun's place in the sky right now (o.sun()), so it is long and slanting in the morning, short at noon, gone at night. On some
// isles the riddle says the arch points at noon: there the chest lies under the tip of the shadow of its top at noon (o.noon), and only
// then does the shadow say so.
// When the chest is struck it is not paid out at once: the eye goes down to it, the chest comes up out of the sand, its lid opens and the
// find rises out of it (REVEAL_T seconds). A key or a click after REVEAL_FREE skips the rest.
import { state } from './core/state.js';
import { rt } from './core/runtime.js';
import { LOOKS } from './chestart.js';
import * as View from './tables/digscene.js';
import * as Room from './tables/scene.js';
export const BEACH_TIP_TIMES = 2;   // a beach's rules are told the first times it is met, then the beach speaks for itself (G-21)
export const REVEAL_T = 3.3, REVEAL_FREE = 1.9;
const ARCH_H = 6;   // the arch's height in squares (for its shadow)
const LEAVE_HOLD = 1.2;   // seconds on the Leave button, as E held (interact.js DIG_LEAVE_HOLD)
const DIRS = [[1, 0], [1, 1], [0, 1], [-1, 1], [-1, 0], [-1, -1], [0, -1], [1, -1]];   // eight bearings, in screen squares (y grows toward the sea)
export const BEACHES = {
  sand: { name: '', clue: 'damp', ground: ['#c8a85a', '#d2b268'], say: '' },
  shingle: { name: 'A shingle beach', clue: 'gulls', ground: ['#a8a090', '#b4ac9c'], say: 'Gulls wheel over the spot. Each hole shows how many stones lie beside it.' },
  dune: { name: 'Dunes', clue: 'bearing', ground: ['#e0c888', '#e8d498'], say: 'Each hole is dragged toward the chest. The wind fills old holes back in.' },
  mud: { name: 'A mud shore', clue: 'bearing', ground: ['#7a6040', '#866a48'], say: 'Each hole is dragged toward the chest. No tide, but the mud swallows the ground beside your holes.' },
};   // damp: by distance to the chest, 1 soaked .. 5+ bone dry (much paler than undug sand)
const dirWord = ([dx, dy]) => [dy < 0 ? 'inland' : dy > 0 ? 'seaward' : '', dx < 0 ? 'to the left' : dx > 0 ? 'to the right' : ''].filter(Boolean).join(' and ');
const ease = (x) => 1 - Math.pow(1 - Math.max(0, Math.min(1, x)), 3), clamp01 = (x) => Math.max(0, Math.min(1, x));

export class DigGame {
  constructor(cb) {
    this.cb = cb;   // { sound(kind) }
    this.ui = document.getElementById('digui');
    this.msg = document.getElementById('digmsg');
    this.left = document.getElementById('digleft');
    this.cv = document.getElementById('digcv'); this.g = this.cv.getContext('2d'); this.g.imageSmoothingEnabled = false;
    this.active = false; this.rev = null; this.view = null; this.held = 0;
    this.cv.addEventListener('pointerdown', (e) => {
      if (!this.active) return;
      e.preventDefault();
      if (this.rev) { this.press(); return; }
      const r = this.cv.getBoundingClientRect(), hit = View.cellAt(this.view, this, (e.clientX - r.left) / r.width, (e.clientY - r.top) / r.height);
      if (hit) { [this.cx, this.cy] = hit; this.press(); }
    });
    document.getElementById('digdo').addEventListener('click', (e) => { e.currentTarget.blur(); this.press(); });
    this.leaveBtn = document.getElementById('digleave');
    this.leaveBtn.addEventListener('pointerdown', (e) => { e.preventDefault(); this.held = 0.001; });
    for (const ev of ['pointerup', 'pointerleave', 'pointercancel']) this.leaveBtn.addEventListener(ev, () => (this.held = 0));
  }

  /** o: { cols, rows, digs (before the tide is in), stones, lie (0..1 chance a square lies), look (0..2: the chest's make), chestSeed,
   *  reveal() -> { title, say, icon, dark } (what the chest shows when it opens), onDone(), onFail(reason) } */
  start(o) {
    this.o = o; this.active = true; this.rev = null; this.cols = o.cols || 8; this.rows = o.rows || 5;
    this.cx = Math.floor(this.cols / 2); this.cy = Math.floor(this.rows / 2); this.digs = 0; this.cracks = 0; this.t = 0; this.found = false; this.scare = 0;
    this.beach = BEACHES[o.beach] ? o.beach : 'sand'; this.order = []; this.clue = BEACHES[this.beach].clue;
    this.maxCracks = this.beach === 'shingle' ? 3 : 2;
    if (this.beach === 'shingle') o = this.o = { ...o, stones: o.stones + 3 };
    if (this.beach === 'mud') o = this.o = { ...o, digs: o.digs + 3 };
    this.chest = [Math.floor(Math.random() * this.cols), Math.floor(Math.random() * this.rows)];
    // the arch stands just above the beach; on a noon-shadow isle it is placed so the noon shadow of its top falls on the chest
    this.arch = { x: 1.5 + Math.random() * (this.cols - 3), y: -0.8 }; this.archH = ARCH_H;
    if (o.noon) {
      // a low sun throws a long shadow: if the tip would run off the beach, this arch is simply shorter
      let L = this.archH / Math.tan(o.noon.elev);
      if (this.arch.y + o.noon.gy * L > this.rows - 0.5) { this.archH = (this.rows - 0.5 - this.arch.y) * Math.tan(o.noon.elev) / o.noon.gy; L = this.archH / Math.tan(o.noon.elev); }
      if (Math.abs(o.noon.gx) * L > this.cols - 1.4) { this.archH = (this.cols - 1.4) / Math.abs(o.noon.gx) * Math.tan(o.noon.elev); L = this.archH / Math.tan(o.noon.elev); }   // ...and not so long sideways that the arch would leave the beach
      const tipY = this.arch.y + o.noon.gy * L, cy = Math.max(0, Math.min(this.rows - 1, Math.floor(tipY)));
      const dx = o.noon.gx * L, lo = Math.max(0, Math.ceil(0.1 + dx)), hi = Math.min(this.cols - 1, Math.floor(this.cols - 1.1 + dx));   // columns whose arch still stands on the beach
      const want = lo + Math.floor(Math.random() * (hi - lo + 1));
      this.arch.x = want + 0.5 - dx;
      this.chest = [Math.max(0, Math.min(this.cols - 1, Math.floor(this.arch.x + o.noon.gx * L))), cy];
    }
    this.cells = Array.from({ length: this.cols * this.rows }, () => ({ dug: false, stone: false, sunk: false, lie: Math.random() < (o.lie || 0), t: 0, dir: 0 }));
    for (let s = 0; s < o.stones;) { const i = Math.floor(Math.random() * this.cells.length); if (i !== this.chest[1] * this.cols + this.chest[0] && !this.cells[i].stone) { this.cells[i].stone = true; s++; } }
    this.pre = o.predug ? this.chest[1] * this.cols + this.chest[0] : -1; this.preFound = false;   // a hole somebody left, over the chest
    // the gulls: they circle the chest, their centre wandering a little (more when the shore lies); every dig scares them up for a moment
    const rr = (a, b) => a + Math.random() * (b - a), n = (o.lie || 0) > 0 ? 4 : 7;
    this.gulls = this.clue === 'gulls' ? Array.from({ length: n }, (_, i) => ({ ph: rr(0, 6.28), sp: rr(0.55, 0.95) * (i % 2 ? 1 : -1), rad: rr(0.55, 1.45), fl: rr(0, 6) })) : [];
    this.wob = (o.lie || 0) > 0 ? 1.5 : 0.65;
    const B = BEACHES[this.beach], tk = `tip:beach2:${this.beach}`, tell = (state.hints[tk] || 0) < BEACH_TIP_TIMES;
    if (tell) state.hints[tk] = (state.hints[tk] || 0) + 1;
    this.say(!tell ? '' : B.name ? `${B.name}. ${B.say} ${this.beach === 'mud' ? `${o.digs} digs before dark.` : `The wet sand slides back after ${o.digs} digs.`}` : `Dig a square (click, or arrows and E). The darker the sand, the closer. The tide comes in after ${o.digs} digs.`);
    if (this.pre >= 0) this.say(`${this.msg.textContent} One hole is here already.`.trim());
    this.suspended = false; this.held = 0; this.ui.style.display = 'flex';
    View.drop(this.view); this.view = View.build(this); this.draw();
  }
  cancel() { this.active = false; this.suspended = false; this.rev = null; this.held = 0; this.ui.style.display = 'none'; }
  /** a menu opened: the beach waits under it (G-01); resume() shows it again */
  suspend() { if (this.active) { this.suspended = true; this.ui.style.display = 'none'; } }
  resume() { if (this.active && this.suspended) { this.suspended = false; this.ui.style.display = 'flex'; this.draw(); } }
  /** the crew packs up (E held, G-10): counts as a failed dig, so it is never a free new beach. A chest already struck is still theirs. */
  leave() { if (!this.active) return; if (this.rev) { this.finishReveal(); return; } this.cancel(); this.o.onFail('leave'); }
  say(t) { this.msg.textContent = t; }
  move(dx, dy) { if (!this.active || this.rev) return; this.cx = Math.max(0, Math.min(this.cols - 1, this.cx + dx)); this.cy = Math.max(0, Math.min(this.rows - 1, this.cy + dy)); this.draw(); }
  dist(x, y) { return Math.abs(x - this.chest[0]) + Math.abs(y - this.chest[1]); }
  stonesNear(x, y) { let n = 0; for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const nx = x + dx, ny = y + dy; if (nx >= 0 && ny >= 0 && nx < this.cols && ny < this.rows && this.cells[ny * this.cols + nx].stone) n++; } return n; }
  /** which of the eight bearings points from square (x, y) to the chest */
  bearing(x, y) { const a = Math.atan2(this.chest[1] - y, this.chest[0] - x); return ((Math.round(a / (Math.PI / 4)) % 8) + 8) % 8; }

  press() {
    if (!this.active) return;
    if (this.rev) { if (this.rev.t >= REVEAL_FREE) this.finishReveal(); return; }   // the chest is open: a key or a click lets it go
    const c = this.cells[this.cy * this.cols + this.cx];
    if (c.dug) { this.say('Already dug there. Try another square.'); return; }
    if (c.sunk) { this.say('The mud has taken that square. Try another.'); return; }
    c.dug = true; c.t = 0.25; this.digs++; this.order.push(this.cy * this.cols + this.cx); this.scare = 1.3;
    if (this.cx === this.chest[0] && this.cy === this.chest[1]) { this.preFound = this.pre >= 0; this.found = true; this.beginReveal(); return; }
    if (c.stone) {
      this.cracks++; this.cb.sound('rock');
      if (this.cracks >= this.maxCracks) { this.cancel(); this.o.onFail('stone'); return; }
      this.say(`CLANG! A stone under the sand. The shovel cracks: ${this.maxCracks - this.cracks === 1 ? 'one more and it breaks' : `${this.maxCracks - this.cracks} more and it breaks`}.`);
    } else {
      this.cb.sound('dig');
      if (this.clue === 'damp') {
        const d = this.dist(this.cx, this.cy);
        this.say(d <= 1 ? 'Wet sand. Very close!' : d <= 3 ? 'Damp. Getting closer.' : 'Dry as a biscuit.');
      } else if (this.clue === 'bearing') {
        c.dir = this.bearing(this.cx, this.cy);
        if (c.lie) c.dir = (c.dir + 3 + Math.floor(Math.random() * 3)) % 8;   // at depth the mark points wrong
        this.say(`The sand is dragged ${dirWord(DIRS[c.dir])}.`);
      } else this.say('Only sand. The gulls wheel on.');
      if (this.beach === 'shingle') { const n = this.stonesNear(this.cx, this.cy); if (n) this.say(`${this.msg.textContent} ${n === 1 ? 'A stone' : `${n} stones`} next to it.`); }
    }
    if (this.beach === 'dune' && this.digs % 3 === 0) {   // the wind fills the oldest open hole back in
      const i = this.order.find((k) => this.cells[k].dug && !this.cells[k].stone);
      if (i !== undefined) { this.cells[i].dug = false; this.order.splice(this.order.indexOf(i), 1); this.say(`${this.msg.textContent} The wind fills an old hole.`); }
    }
    if (this.beach === 'mud') {   // the mud swallows a square beside your holes (never the chest)
      const cand = [];
      for (let i = 0; i < this.cells.length; i++) {
        const x = i % this.cols, y = Math.floor(i / this.cols), q = this.cells[i];
        if (q.dug || q.sunk || (x === this.chest[0] && y === this.chest[1])) continue;
        if ([[1, 0], [-1, 0], [0, 1], [0, -1]].some(([dx, dy]) => { const nx = x + dx, ny = y + dy; return nx >= 0 && ny >= 0 && nx < this.cols && ny < this.rows && this.cells[ny * this.cols + nx].dug; })) cand.push(i);
      }
      if (cand.length) this.cells[cand[Math.floor(Math.random() * cand.length)]].sunk = true;
    }
    if (this.digs >= this.o.digs) { this.cancel(); this.o.onFail(this.beach === 'mud' ? 'mud' : 'tide'); return; }
    this.draw();
  }

  // ---- the strike: the beach dims, the chest comes up out of the sand, the lid opens, the find rises (about REVEAL_T seconds)
  beginReveal() {
    const info = (this.o.reveal && this.o.reveal()) || {};
    this.rev = { t: 0, title: info.title || '', say: info.say || '', icon: info.icon || 'gold', dark: !!info.dark, opened: false, said: 0 };
    this.cb.sound('dig'); this.say('');
    this.draw();
  }
  finishReveal() { if (!this.rev) return; this.rev = null; this.cancel(); this.o.onDone(); }

  update(dt) {
    if (!this.active) return;
    if (this.held) { this.held += dt; if (this.held >= LEAVE_HOLD) { this.held = 0; this.leave(); return; } }
    this.t += dt; this.scare = Math.max(0, this.scare - dt);
    for (const c of this.cells) c.t = Math.max(0, c.t - dt);
    const r = this.rev;
    if (r) {
      r.t += dt;
      if (!r.opened && r.t >= 1.2) { r.opened = true; this.cb.sound('found'); }
      if (r.said < 1 && r.t >= 1.75) { r.said = 1; this.say(r.title); }
      if (r.said < 2 && r.t >= 2.3 && r.say) { r.said = 2; this.say(`${r.title} Under it: ${r.say.charAt(0).toLowerCase()}${r.say.slice(1)}`); }
      if (r.t >= REVEAL_T) { this.finishReveal(); return; }
    }
    this.draw();
  }

  /** where gull i is now (in squares), and how far it has started up */
  gullAt(gu, t) {
    const ccx = this.chest[0] + 0.5 + (Math.sin(t * 0.31) + Math.sin(t * 0.53 + 2)) * 0.5 * this.wob;
    const ccy = this.chest[1] + 0.5 + (Math.sin(t * 0.27 + 1) + Math.sin(t * 0.61)) * 0.5 * this.wob * 0.7;
    const ang = gu.ph + t * gu.sp, rr = gu.rad * (1 + 0.18 * Math.sin(t * 0.7 + gu.ph)), s = this.scare / 1.3;
    return { x: ccx + Math.cos(ang) * rr * 1.25 * (1 + s * 2.2), y: ccy + Math.sin(ang) * rr * (1 + s * 2.2), lift: s * 0.8 };
  }

  draw() {
    if (!this.view) return;
    View.render(this.view, this);
    this.g.drawImage(Room.canvas(), 0, 0);
    this.ui.classList.toggle('open-chest', !!this.rev);
    this.left.textContent = Math.max(0, this.o.digs - this.digs);
    this.left.parentElement.classList.toggle('low', this.o.digs - this.digs <= 3);
    this.leaveBtn.style.setProperty('--hold', `${Math.round(100 * Math.max(this.held / LEAVE_HOLD, rt.digLeave || 0))}%`);
  }
}
