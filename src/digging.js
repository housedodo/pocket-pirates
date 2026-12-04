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
// The view: a strip of beach seen from above, the island at the top, the sea at the bottom. The treasure arch stands at the
// top of the beach and throws its real shadow across the sand: from the sun's place in the sky right now (o.sun()), so it is
// long and slanting in the morning, short at noon, gone at night. On some isles the riddle says the arch points at noon:
// there the chest lies under the tip of the shadow of its top at noon (o.noon), and only then does the shadow say so.
// When the chest is struck it is not paid out at once: the beach dims and the chest comes up out of the sand, its lid opens and the
// find rises out of it (REVEAL_T seconds; chestart.js paints it). A key or a click after REVEAL_FREE skips the rest.
import { state } from './core/state.js';
import { bakeChest, drawFind, CHEST_W, FACE_Y, LOOKS, BAY } from './chestart.js';
export const BEACH_TIP_TIMES = 2;   // a beach's rules are told the first times it is met, then the beach speaks for itself (G-21)
export const REVEAL_T = 3.3, REVEAL_FREE = 1.9;
const W = 200, H = 168, CW = 22, CH = 20, OX = 12, OY = 44, ARCH_H = 6;   // ARCH_H: the arch's height in squares (for its shadow)
const DAMP = ['#3a2412', '#3a2412', '#5e3c1e', '#86602e', '#b08c4c', '#efdcaa'];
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
    this.cv = document.getElementById('digcv'); this.g = this.cv.getContext('2d'); this.g.imageSmoothingEnabled = false;
    this.active = false; this.rev = null;
    this.cv.addEventListener('pointerdown', (e) => {
      if (!this.active) return;
      if (this.rev) { this.press(); e.preventDefault(); return; }
      const r = this.cv.getBoundingClientRect(), x = (e.clientX - r.left) / r.width * W, y = (e.clientY - r.top) / r.height * H;
      const gx = Math.floor((x - OX) / CW), gy = Math.floor((y - OY) / CH);
      if (gx >= 0 && gx < this.cols && gy >= 0 && gy < this.rows) { this.cx = gx; this.cy = gy; this.press(); }
      e.preventDefault();
    });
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
    this.bed = this.bakeSand(BEACHES[this.beach]);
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
    this.suspended = false; this.ui.style.display = 'block'; this.draw();
  }
  cancel() { this.active = false; this.suspended = false; this.rev = null; this.ui.style.display = 'none'; }
  /** a menu opened: the beach waits under it (G-01); resume() shows it again */
  suspend() { if (this.active) { this.suspended = true; this.ui.style.display = 'none'; } }
  resume() { if (this.active && this.suspended) { this.suspended = false; this.ui.style.display = 'block'; this.draw(); } }
  /** the crew packs up (E held, G-10): counts as a failed dig, so it is never a free new beach. A chest already struck is still theirs. */
  leave() { if (!this.active) return; if (this.rev) { this.finishReveal(); return; } this.cancel(); this.o.onFail('leave'); }
  /** the beach, painted once: two sand tones dithered, speckles, shells, pebbles and weed by the waterline, grass at the top */
  bakeSand(B) {
    const c = document.createElement('canvas'); c.width = W; c.height = H; const g = c.getContext('2d');
    const r = mulberry(17 + this.cols * 31 + Math.floor(Math.random() * 1e6));
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
      const n = Math.sin(x * 0.11 + y * 0.07) * 0.5 + Math.sin(x * 0.031 - y * 0.05 + 2) * 0.5, wet = Math.max(0, (y - 120) / 40);
      g.fillStyle = (n * 0.5 + 0.5) * 16 > BAY[(y % 4) * 4 + (x % 4)] + 4 ? B.ground[1] : B.ground[0];
      if (wet > 0 && BAY[(y % 4) * 4 + (x % 4)] < wet * 14) g.fillStyle = shade(B.ground[0], 0.8);   // darker, wetter sand toward the sea
      g.fillRect(x, y, 1, 1);
      if (r() < 0.012) { g.fillStyle = shade(B.ground[0], r() < 0.5 ? 0.82 : 1.12); g.fillRect(x, y, 1, 1); }
    }
    for (let i = 0; i < 26; i++) { const x = r() * W, y = 30 + r() * (H - 40); g.fillStyle = r() < 0.5 ? '#f4ecdc' : '#e8b8a0'; g.fillRect(x | 0, y | 0, 2, 1); }   // shells
    for (let i = 0; i < 18; i++) { const x = r() * W, y = 40 + r() * 100; g.fillStyle = r() < 0.5 ? '#8a8478' : '#6e6a62'; g.fillRect(x | 0, y | 0, 2, 2); }   // pebbles
    for (let i = 0; i < 9; i++) { const x = r() * W, y = 128 + r() * 18; g.fillStyle = '#4a6a3a'; g.fillRect(x | 0, y | 0, 4, 1); g.fillRect((x + 1) | 0, (y + 1) | 0, 2, 1); }   // weed at the tideline
    g.fillStyle = '#4a7a3a'; g.fillRect(0, 0, W, 9);   // the island's edge at the top: grass and scrub
    for (let x = 0; x < W; x += 3) { g.fillStyle = r() < 0.5 ? '#3a6a30' : '#5a8a42'; g.fillRect(x, 9, 3, 1 + Math.floor(r() * 4)); }
    return c;
  }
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
    this.art = bakeChest(this.o.look != null ? this.o.look : Math.floor(Math.random() * LOOKS), this.o.chestSeed != null ? this.o.chestSeed : Math.floor(Math.random() * 1e6));
    this.cb.sound('dig'); this.say('');
    this.draw();
  }
  finishReveal() { if (!this.rev) return; this.rev = null; this.cancel(); this.o.onDone(); }

  update(dt) {
    if (!this.active) return;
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

  /** where gull i is now (canvas pixels), and how high it flies */
  gullAt(gu, t) {
    const ccx = OX + (this.chest[0] + 0.5) * CW + (Math.sin(t * 0.31) + Math.sin(t * 0.53 + 2)) * 0.5 * this.wob * CW;
    const ccy = OY + (this.chest[1] + 0.5) * CH + (Math.sin(t * 0.27 + 1) + Math.sin(t * 0.61)) * 0.5 * this.wob * 0.7 * CH;
    const ang = gu.ph + t * gu.sp, rr = gu.rad * (1 + 0.18 * Math.sin(t * 0.7 + gu.ph)), s = this.scare / 1.3;
    return { x: ccx + Math.cos(ang) * rr * CW * 1.25 * (1 + s * 2.2), y: ccy + Math.sin(ang) * rr * CH * (1 + s * 2.2) - s * 16 };
  }

  draw() {
    const g = this.g, px = (x, y, w, h, c) => { g.fillStyle = c; g.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h)); };
    const B = BEACHES[this.beach || 'sand'], rev = this.rev;
    g.drawImage(this.bed, 0, 0);
    // the arch's shadow, from where the sun is now (top-down: x along the beach, y down toward the sea)
    const sun = this.o.sun ? this.o.sun() : null, A = this.arch, ax = OX + A.x * CW, ay = OY + A.y * CH;
    if (sun && sun.elev > 0.05) {
      const L = Math.min(9, this.archH / Math.tan(sun.elev)), sx = sun.gx * L * CW, sy = sun.gy * L * CH;
      g.globalAlpha = Math.min(0.32, sun.elev * 0.9) * (sun.dim ?? 1);   // overcast or rain: a faint shadow
      g.fillStyle = '#2a1c10';
      const leg = (ox) => { g.beginPath(); g.moveTo(ax + ox - 3, ay); g.lineTo(ax + ox + 3, ay); g.lineTo(ax + ox + sx + 3, ay + sy); g.lineTo(ax + ox + sx - 3, ay + sy); g.closePath(); g.fill(); };
      leg(-10); leg(10);
      g.fillRect(Math.round(ax + sx - 13), Math.round(ay + sy - 3), 26, 6);   // the top of the arch: the end of the shadow
      g.globalAlpha = 1;
    }
    // the tide: the sea creeps up from the bottom with every dig (on a mud shore, the light goes instead); waves lap and draw back
    const tide = this.digs / this.o.digs, lap = Math.sin(this.t * 1.6) * 3, ty = H - 16 - tide * 22 + lap;
    if (this.beach === 'mud') { g.globalAlpha = 0.5 * tide; px(0, 0, W, H, '#1a1020'); g.globalAlpha = 1; px(0, H - 10, W, 10, '#4a3a28'); }
    else {
      px(0, ty + 3, W, H - ty, '#1b86c6'); px(0, ty + 9, W, H - ty, '#1576b0');
      for (let x = 0; x < W; x += 4) { const yy = ty + Math.sin(x * 0.09 + this.t * 2.4) * 2; px(x, yy, 4, 3, '#e8f6f8'); px(x, yy + 3, 4, 1, '#9fd8ef'); }   // the foam edge
    }
    // the grid: only faint corner marks until a square is dug
    for (let y = 0; y <= this.rows; y++) for (let x = 0; x <= this.cols; x++) px(OX + x * CW - 1, OY + y * CH - 1, 2, 2, 'rgba(60,40,20,0.25)');
    for (let y = 0; y < this.rows; y++) for (let x = 0; x < this.cols; x++) {
      const c = this.cells[y * this.cols + x], X = OX + x * CW, Y = OY + y * CH;
      if (c.sunk) { px(X + 1, Y + 1, CW - 4, CH - 4, '#3a2a1c'); px(X + 4, Y + 8, 12, 2, '#5a4a34'); px(X + 7, Y + 5, 5, 2, '#5a4a34'); continue; }
      if (!c.dug && y * this.cols + x === this.pre) {   // somebody's hole: fresh, wet, the heap still dark
        px(X + 1, Y + 2, CW - 4, CH - 4, shade(B.ground[0], 0.78)); px(X + 3, Y + 4, CW - 8, CH - 8, DAMP[0]); px(X + 3, Y + 4, CW - 8, 2, shade(DAMP[0], 0.6)); px(X + 5, Y + 10, 8, 2, '#3f7f9a'); continue;
      }
      if (!c.dug) continue;
      if (c.stone) { px(X + 3, Y + 4, CW - 8, CH - 8, '#6a5a44'); px(X + 5, Y + 6, 10, 6, '#8a8a92'); px(X + 6, Y + 6, 5, 2, '#b4b4bc'); continue; }
      let col;
      if (this.clue === 'damp') { let d = this.dist(x, y); if (c.lie) d = Math.max(0, 6 - d); col = DAMP[Math.min(DAMP.length - 1, d)]; }   // the hole's sand shows how damp it is (the clue)
      else col = DAMP[2];
      px(X + 1, Y + 2, CW - 4, CH - 4, shade(B.ground[1], 1.12));   // the heap of thrown-up sand round the hole
      px(X + 3, Y + 4, CW - 8, CH - 8, col);
      px(X + 3, Y + 4, CW - 8, 2, shade(col, 0.7));                   // the far wall in shade
      if (this.clue === 'bearing') {   // a drag mark in the hole: a stroke and a head, toward the chest
        const [dx, dy] = DIRS[c.dir], mx = X + 10, my = Y + 9, pts = [];
        for (let k = -2; k <= 0; k++) pts.push([dx * 2 * k, dy * 2 * k, k < 0 ? '#e8d098' : '#fff2c8']);
        pts.push([dx * 3, dy * 3, '#ffffff'], [dx - dy * 3, dy + dx * 3, '#ffffff'], [dx + dy * 3, dy - dx * 3, '#ffffff']);
        for (const [ox, oy] of pts) px(mx - 2 + ox, my - 2 + oy, 4, 4, '#1c1008');   // dark edge, so it reads on pale sand
        for (const [ox, oy, k] of pts) px(mx - 1 + ox, my - 1 + oy, 2, 2, k);
      }
      if (c.t > 0) px(X + 6, Y + 2, 3, 2, '#e8d8a8');                 // a spadeful flying
      if (this.beach === 'shingle') { const n = this.stonesNear(x, y); for (let k = 0; k < n; k++) px(X + 2 + k * 4, Y + 15, 3, 3, '#8a8a92'); }
    }
    // the gulls: their shadows on the sand, then the birds (a flap every so often)
    if (!rev) for (const gu of this.gulls) {
      const p = this.gullAt(gu, this.t);
      g.globalAlpha = 0.38; px(p.x - 5, p.y + 1, 10, 3, '#2a1c10'); g.globalAlpha = 1;
      const bx = Math.round(p.x), by = Math.round(p.y - 15 - gu.rad * 3), up = Math.floor(this.t * 4 + gu.fl) % 2, W1 = '#f8f8f4', W2 = '#cfcfc8', K = '#2a2a30';
      px(bx - 2, by, 4, 2, W1); px(bx + 2, by, 2, 1, W1); px(bx + 4, by, 1, 1, '#e8a030');   // body, head, beak
      if (up) { for (const [ox, oy, c] of [[-6, -3, K], [-5, -2, W1], [-4, -2, W1], [-3, -1, W1], [-2, -1, W2], [3, -1, W2], [4, -2, W1], [5, -3, W1], [6, -4, K]]) px(bx + ox, by + oy, 1, 1, c); }
      else { px(bx - 8, by, 6, 1, W1); px(bx - 8, by, 1, 1, K); px(bx + 3, by + 1, 4, 1, W1); px(bx + 6, by + 1, 1, 1, K); px(bx - 7, by + 1, 4, 1, W2); }
    }
    // the arch itself, standing at the top of the beach: two weathered pillars and a lintel
    for (const ox of [-10, 10]) { px(ax + ox - 3, ay - 26, 6, 27, '#9a9488'); px(ax + ox - 3, ay - 26, 2, 27, '#b8b2a4'); px(ax + ox - 4, ay - 1, 8, 3, '#6e6a62'); }
    px(ax - 15, ay - 31, 30, 6, '#a8a294'); px(ax - 15, ay - 31, 30, 2, '#c4beb0'); px(ax - 6, ay - 29, 12, 2, '#6e6a62');   // carved lintel
    if (rev) { this.drawReveal(g, px, B, rev); return; }
    // the cursor: corner brackets
    if (this.active) { const X = OX + this.cx * CW - 1, Y = OY + this.cy * CH - 1, c = '#f4ead0'; for (const [x0, y0, sx2, sy2] of [[0, 0, 1, 1], [CW - 4, 0, -1, 1], [0, CH - 4, 1, -1], [CW - 4, CH - 4, -1, -1]]) { px(X + x0 + (sx2 < 0 ? 3 : 0) - (sx2 < 0 ? 4 : 0), Y + y0, 5, 2, c); px(X + x0, Y + y0 + (sy2 < 0 ? -1 : 0), 2, 5, c); } }
    // the shovel and the tide
    for (let i = 0; i < (this.maxCracks || 2); i++) px(4 + i * 8, H - 9, 6, 6, i < this.cracks ? '#ff6a4a' : '#3a3070');
    px(W - 46, H - 9, 42, 6, '#3a3070'); px(W - 46, H - 9, 42 * (1 - tide), 6, '#4fe0d0');
  }

  /** the chest coming up: 0-0.4 the beach dims, 0.15-1.15 it rises out of a pit, 1.2-1.75 the lid opens, 1.55-2.5 the find rises, glinting */
  drawReveal(g, px, B, r) {
    const t = r.t, GROUND = 120, TOP = GROUND - 28, X0 = Math.round((W - CHEST_W) / 2), art = this.art, open = clamp01((t - 1.2) / 0.55);
    // the dimmer
    g.globalAlpha = 0.62 * clamp01(t / 0.4); px(0, 0, W, H, '#0a0610'); g.globalAlpha = 1;
    // the pit it lies in: dark and ragged, wet at the bottom
    for (let j = -9; j <= 9; j++) { const half = Math.round(56 * Math.sqrt(1 - (j * j) / 100)), y = GROUND + 3 + j; for (let i = -half; i <= half; i++) { const edge = half - Math.abs(i) < 4 && BAY[(y & 3) * 4 + ((100 + i) & 3)] < 8; px(100 + i, y, 1, 1, edge ? shade(B.ground[0], 0.7) : j > 3 ? '#2a180c' : '#3a2412'); } }
    // the chest, rising and clipped at the sand line
    const rise = (1 - ease((t - 0.15) / 1.0)) * 52, shake = t > 1.05 && t < 1.3 ? (Math.floor(t * 40) % 2 ? 1 : -1) : 0;
    g.save(); g.beginPath(); g.rect(0, 0, W, GROUND + 3); g.clip(); g.translate(shake, Math.round(rise));
    const pulse = 0.85 + 0.15 * Math.sin(t * 6), strap = this.art.look === 0 ? '#7a5a1c' : '#3a3e44';
    if (open > 0) { px(X0 + 7, TOP - 12, 62, 3, '#3a2214'); px(X0 + 7, TOP - 9, 62, 9, '#150b06'); }
    if (open > 0) {
      // glow: a dithered gold light, strongest when the lid is up
      const gr = 44, gh = 30, a = open * pulse * 0.6;
      for (let y = -gh; y <= gh; y += 1) for (let x = -gr; x <= gr; x += 1) { const d = Math.sqrt((x / gr) * (x / gr) + (y / gh) * (y / gh)); if (d < 1 && BAY[((y + 200) & 3) * 4 + ((x + 200) & 3)] / 16 < (1 - d) * a * (r.dark ? 0.7 : 1)) px(100 + x, TOP - 10 + y, 1, 1, r.dark ? (d < 0.5 ? '#d8a8ff' : '#8a58c8') : d < 0.45 ? '#fff0a0' : '#ffc83a'); }
    }
    if (open > 0.5) {   // the underside of the raised lid, behind the chest
      const q = (open - 0.5) * 2, hu = Math.round(22 * q);
      for (let j = 0; j < hu; j++) { const inset = Math.round(j * 0.22), y = TOP - 12 - j; px(X0 + 7 + inset, y, 62 - inset * 2, 1, j === hu - 1 ? '#6a4a30' : BAY[(y & 3) * 4 + (j & 3)] < 6 ? '#3a2216' : '#2a1810'); px(X0 + 7 + inset, y, 2, 1, strap); px(X0 + 67 - inset, y, 2, 1, strap); }
      for (let sx = X0 + 18; sx < X0 + 64; sx += 11) for (let j = 1; j < hu - 1; j++) px(sx + Math.round(j * (sx < X0 + 38 ? 0.2 : -0.2)), TOP - 12 - j, 1, 1, '#1a0e08');
      px(X0 + 30, TOP - 12 - hu + 2, 16, 1, '#4a2e1c'); px(X0 + 36, TOP - 12 - Math.min(hu, 14), 4, Math.min(hu, 14) - 2, '#241208');
    }
    if (open > 0) {
      for (let x = 0; x < 62; x++) { const h = 3 + Math.round(Math.sin(x * 0.5) * 1.2 + Math.sin(x * 0.17 + 1) * 1.2); for (let k = 0; k < h; k++) px(X0 + 7 + x, TOP - k, 1, 1, (x + k) % 5 === 0 ? '#fff0a0' : (x * 3 + k) % 4 === 0 ? '#c9962a' : '#ffd23a'); }
    }
    g.drawImage(art.body, X0, TOP - FACE_Y);   // the body, front
    if (open < 0.5) { const q = open * 2, hh = Math.max(1, Math.round(art.lidH * (1 - 0.9 * q))), yb = TOP - Math.round(q * 12); g.drawImage(art.lid, 0, 0, CHEST_W, art.lidH, X0, yb - hh, CHEST_W, hh); }   // the lid, front, turning up edge-on
    g.restore();
    // the find: rises out of the chest and bobs, with a halo and glints
    if (t > 1.55) {
      const u = clamp01((t - 1.55) / 0.95), fy = Math.round(TOP - 20 - ease(u) * 58 + (u >= 1 ? Math.sin(t * 3) * 1.5 : 0)), fx = 86;
      for (let j = -22; j <= 22; j++) for (let i = -22; i <= 22; i++) { const d = Math.sqrt(i * i + j * j) / 22; if (d < 1 && BAY[((j + 200) & 3) * 4 + ((i + 200) & 3)] / 16 < (1 - d) * 0.55 * u) px(fx + 14 + i * 1, fy + 12 + j * 1, 1, 1, r.dark ? '#b888f0' : '#ffe680'); }
      const px2 = (x, y, w, h, c) => px(fx + (x - fx) * 2, fy + (y - fy) * 2, w * 2, h * 2, c);
      px(fx - 2, fy + 25, 32, 2, '#1a0e08');
      drawFind(px2, r.icon, fx, fy);
      for (let k = 0; k < 4; k++) { const a = t * 1.4 + k * 1.57, sx = fx + 14 + Math.round(Math.cos(a) * 26), sy = fy + 12 + Math.round(Math.sin(a * 1.3) * 18), on = Math.floor(t * 6 + k) % 3; if (on === 0) { px(sx - 2, sy, 5, 1, '#fff8d0'); px(sx, sy - 2, 1, 5, '#fff8d0'); } else if (on === 1) { px(sx - 1, sy, 3, 1, '#ffe680'); px(sx, sy - 1, 1, 3, '#ffe680'); } }
    }
    // sand heaped over the chest's lower corners, and sliding off it as it rises
    for (const side of [-1, 1]) for (let i = -30; i <= 30; i++) {
      const cxm = 100 + side * 47, k = Math.abs(i) / 30, h = Math.round(10 * (1 - Math.pow(k, 1.5)) + Math.sin(i * 0.7 + side) * 1.2 + (i % 5 === 0 ? 1 : 0));
      for (let j = 0; j < h; j++) { const y = GROUND + 4 - j; px(cxm + i, y, 1, 1, j >= h - 2 && BAY[(y & 3) * 4 + ((cxm + i) & 3)] < 9 ? B.ground[1] : BAY[(y & 3) * 4 + ((cxm + i) & 3)] < 5 + j ? B.ground[1] : B.ground[0]); }
      if (h > 2 && (i * side) % 11 === 0) px(cxm + i, GROUND + 3 - h, 2, 1, '#e8dcc0');
    }
    if (t > 0.15 && t < 1.4) for (let i = 0; i < 26; i++) { const sx = X0 + 2 + ((i * 47) % 72), sy = TOP + Math.round(rise) - 4 + (((t * 52) + i * 9) % 34); if (sy < GROUND + 3) px(sx, sy, 1, 2, i % 3 ? B.ground[1] : B.ground[0]); }
  }
}
function shade(hex, k) { const n = parseInt(hex.slice(1), 16), f = (v) => Math.max(0, Math.min(255, Math.round(v * k))); return `rgb(${f(n >> 16)},${f((n >> 8) & 255)},${f(n & 255)})`; }
function mulberry(a) { return () => { a |= 0; a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
