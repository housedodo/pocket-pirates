// Harbour rummy (owner, 2026-12-27): the card table in the tavern of Port Monay, the Crown's chief harbour. One game against a trader
// for 10 gold. The rules are in systems/rummyrules.js, the pictures in rummyart.js. main.js opens it as the 'rummy' modal and hands it
// the keys; the whole table is one 480 x 270 canvas, scaled up square-pixelled. Nothing explains in a box (RULES 9b): the trader says
// how a hand wins, and the cards that already count stand up with gold under them.
import { RANKS, SUITS, suitOf, rankOf, deal, drawStock, aiTakes, aiDrop, knockCard, wins, meldsIn, arrange } from './systems/rummyrules.js';
import { rummyArt } from './rummyart.js';
import { drawFace } from './faces.js';

export const RUMMY_HARBOUR = '1,-10';   // Port Monay (crownhill.js): the Crown's biggest and whitest
export const STAKE = 10;

const W = 480, H = 270, CW = 52, CH = 76;
const C = { dark: '#1a0e06', brown: '#2c1a0c', brown2: '#382211', wood: '#6a4424', lit: '#8a5a2c', cream: '#f4ead0', paper: '#e4d4a8', gold: '#ffd23a', red: '#c8402a' };
const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
const FONT = '16px "DotGothic16", monospace';
const SUIT = {
  fish: { c: '#1b6fb6', r: ['.......', 'b..bbb.', 'bbbbbbb', '.bbbbWb', 'bbbbbbb', 'b..bbb.', '.......'] },
  palm: { c: '#2e7a32', r: ['.bb.bb.', 'bbbbbbb', 'b.bbb.b', '...b...', '...b...', '..bb...', '.bbbb..'] },
  lamp: { c: '#b9700c', r: ['b..b..b', '.b.b.b.', '..bbb..', '.bbWbb.', '.bWWWb.', '..bbb..', '.bbbbb.'] },
  anchor: { c: '#b0301c', r: ['..bbb..', '..bbb..', '...b...', '.bbbbb.', 'b..b..b', 'bb.b.bb', '.bbbbb.'] },
};
const DIGITS = { A: ['.#.', '#.#', '###', '#.#', '#.#'], J: ['..#', '..#', '..#', '#.#', '.#.'], Q: ['.#.', '#.#', '#.#', '##.', '.##'], K: ['#.#', '#.#', '##.', '#.#', '#.#'], 2: ['##.', '..#', '.#.', '#..', '###'], 3: ['##.', '..#', '.#.', '..#', '##.'], 4: ['#.#', '#.#', '###', '..#', '..#'], 5: ['###', '#..', '##.', '..#', '##.'], 6: ['.##', '#..', '###', '#.#', '###'] };
const PIPS = { 2: [[1, 0], [1, 4]], 3: [[1, 0], [1, 2], [1, 4]], 4: [[0, 0], [2, 0], [0, 4], [2, 4]], 5: [[0, 0], [2, 0], [1, 2], [0, 4], [2, 4]], 6: [[0, 0], [2, 0], [0, 2], [2, 2], [0, 4], [2, 4]] };
// the trader across the table: a Crown merchant, on the harbourmaster's face (faces.js)
const TRADER_FACE = { H: '#7a2418', S: '#c98e64', C: '#2a4e72', A: '#ffd23a', beard: '#5a3a1c' };
const SKY = { J: ['#0c2c34', '#1f5a62'], Q: ['#3a2410', '#8a5a2c'], K: ['#101c3a', '#2a4478'], A: ['#12424e', '#2a7a80'] };
// what the trader says (drafts)
const SAYS = { deal: 'Three and four, Captain. Alike, or one mark in a row.', again: 'Cut them. Same again.', knock: 'Mine, Captain.', lose: 'Yours. Fairly laid.', none: 'Nobody\'s. Take yours back.' };

export class RummyTable {
  /** d: { audio, gold(): number, pay(n), take(n), leave() } */
  constructor(d) {
    this.d = d;
    this.el = document.createElement('div'); this.el.id = 'rummy'; this.el.className = 'modal';
    this.cv = document.createElement('canvas'); this.cv.width = W; this.cv.height = H;
    this.el.appendChild(this.cv); document.body.appendChild(this.el);
    this.g = this.cv.getContext('2d'); this.g.imageSmoothingEnabled = false;
    this.words = new Map(); this.art = null; this.bg = null; this.tick = 0; this.lamp = 0; this.face = drawFace('harbourmaster', TRADER_FACE); this.game = null; this.hot = []; this.timer = 0;
    this.cv.addEventListener('pointerdown', (e) => { e.preventDefault(); this.click(e); });
    this.cv.addEventListener('pointermove', (e) => { const h = this.at(e); if (h && h.id !== this.cur) { this.cur = h.id; this.draw(); } });
    addEventListener('resize', () => this.fit());
  }
  get active() { return this.el.classList.contains('open'); }
  fit() {
    const k = Math.min(innerWidth / W, innerHeight / H), s = k >= 2 ? Math.floor(k * 2) / 2 : k;
    this.cv.style.width = `${Math.round(W * s)}px`; this.cv.style.height = `${Math.round(H * s)}px`;
  }
  /** sit down: called once the modal is open. The first stake is paid here */
  start() {
    this.fit(); this.games = 0; this.game = null;
    if (!this.art) rummyArt().then((a) => { this.art = a; this.draw(); }).catch((e) => console.error('rummy art', e));
    if (document.fonts) document.fonts.load(FONT).then(() => { this.words.clear(); this.draw(); });
    this.newGame();
    clearInterval(this.lamp); this.lamp = setInterval(() => { if (this.active && this.game) this.flame(++this.tick); }, 160);
  }
  stop() { clearTimeout(this.timer); clearInterval(this.lamp); this.timer = 0; this.game = null; }   // leaving in the middle loses the stake
  later(ms, fn) { clearTimeout(this.timer); this.timer = setTimeout(() => { this.timer = 0; if (this.active && this.game) fn(); }, ms); }

  newGame() {
    if (this.d.gold() < STAKE) return;
    this.d.pay(STAKE);
    this.game = deal(); this.phase = 'draw'; this.pick = -1; this.drawn = -1; this.over = null;
    this.say = this.games++ ? SAYS.again : SAYS.deal;
    this.cur = 'stock'; this.d.audio.play('ui'); this.draw();
  }
  // ---- the captain's turn
  drawCard(from) {
    const g = this.game; if (!g || this.phase !== 'draw') return;
    const c = from === 'discard' ? g.discard.pop() : drawStock(g);
    if (c == null) { if (from !== 'discard') this.end('none'); return; }
    g.mine.push(c); this.drawn = c; this.phase = 'drop'; this.pick = -1; this.cur = `card:${c}`;
    this.d.audio.play('ui', { vol: 0.4 }); this.draw();
  }
  drop(c, knock = false) {
    const g = this.game; if (!g || this.phase !== 'drop') return;
    g.mine.splice(g.mine.indexOf(c), 1); g.discard.push(c); this.drawn = -1; this.pick = -1;
    this.d.audio.play('ui', { vol: 0.4 });
    if (wins(g.mine)) return this.end('mine');
    if (knock) return;
    this.phase = 'them'; this.cur = 'stock'; this.say = ''; this.draw();
    this.later(650, () => this.theirDraw());
  }
  knock() { const c = this.phase === 'drop' ? knockCard(this.game.mine) : -1; if (c >= 0) this.drop(c, true); }
  // ---- the trader's turn
  theirDraw() {
    const g = this.game, take = g.discard.length && aiTakes(g.theirs, g.discard[g.discard.length - 1]);
    const c = take ? g.discard.pop() : drawStock(g);
    if (c == null) return this.end('none');
    g.theirs.push(c); this.d.audio.play('ui', { vol: 0.25 }); this.draw();
    this.later(650, () => {
      const out = aiDrop(g.theirs);
      g.theirs.splice(g.theirs.indexOf(out), 1); g.discard.push(out); this.d.audio.play('ui', { vol: 0.25 });
      if (wins(g.theirs)) return this.end('theirs');
      this.phase = 'draw'; this.cur = 'stock'; this.draw();
    });
  }
  end(who) {
    this.phase = 'over'; this.over = who; clearTimeout(this.timer);
    if (who === 'mine') { this.d.take(STAKE * 2); this.say = SAYS.lose; this.d.audio.play('treasure'); }
    else if (who === 'none') { this.d.take(STAKE); this.say = SAYS.none; }
    else this.say = SAYS.knock;
    this.cur = this.d.gold() >= STAKE ? 'again' : 'leave';
    this.draw();
  }

  // ---- input: keys (the pad's arrive as keys too, gamepad.js) and the pointer
  key(code) {
    if (!this.active) return;
    const dir = { ArrowLeft: -1, KeyA: -1, ArrowRight: 1, KeyD: 1, ArrowUp: -1, KeyW: -1, ArrowDown: 1, KeyS: 1 }[code];
    if (dir) {
      const list = this.hot.filter((h) => !h.twin); if (!list.length) return;
      const i = list.findIndex((h) => h.id === this.cur);
      this.cur = list[(i < 0 ? 0 : i + dir + list.length) % list.length].id; this.draw(); return;
    }
    if (code === 'Space' || code === 'Enter' || code === 'KeyE') this.act(this.cur, false);
  }
  at(e) {
    const r = this.cv.getBoundingClientRect(), x = (e.clientX - r.left) * W / r.width, y = (e.clientY - r.top) * H / r.height;
    return this.hot.find((h) => x >= h.x && x < h.x + h.w && y >= h.y && y < h.y + h.h) || null;
  }
  click(e) { const h = this.at(e); if (h) { this.cur = h.id; this.act(h.id, true); } }
  act(id, pointer) {
    if (id === 'leave') return this.d.leave();
    if (id === 'again') return this.newGame();
    if (id === 'stock' || id === 'draw') return this.drawCard('stock');
    if (id === 'discard' || id === 'take') return this.drawCard('discard');
    if (id === 'knock') return this.knock();
    if (id && id.startsWith('card:') && this.phase === 'drop') {
      const c = +id.slice(5);
      if (pointer && this.pick !== c) { this.pick = c; this.draw(); return; }   // a click lifts it, a second lets it go: no card is lost to a slip
      this.drop(c);
    }
  }

  // ---- drawing
  rect(c, x, y, w, h) { this.g.fillStyle = c; this.g.fillRect(x | 0, y | 0, w, h); }
  dither(a, b, x, y, w, h, k, s = 1) {
    this.rect(a, x, y, w, h);
    for (let j = 0; j < h / s; j++) for (let i = 0; i < w / s; i++) if (BAYER[(j & 3) * 4 + (i & 3)] / 16 < k) this.rect(b, x + i * s, y + j * s, s, s);
  }
  /** words in the game's font with hard edges, kept once drawn */
  text(s, x, y, col = C.cream, align = 'left', shadow = C.dark) {
    let m = this.words.get(s);
    if (!m) {
      const c = document.createElement('canvas'), g = c.getContext('2d', { willReadFrequently: true });
      g.font = FONT; const w = Math.max(1, Math.ceil(g.measureText(s).width) + 1);
      c.width = w; c.height = 22; g.font = FONT; g.textBaseline = 'top'; g.fillText(s, 0, 2);
      const d = g.getImageData(0, 0, w, 22).data; m = { w, dots: [] };
      for (let j = 0; j < 22; j++) for (let i = 0; i < w; i++) if (d[(j * w + i) * 4 + 3] > 110) m.dots.push(i, j - 2);
      this.words.set(s, m);
    }
    const x0 = align === 'center' ? x - (m.w >> 1) : align === 'right' ? x - m.w : x;
    for (const [c, o] of shadow ? [[shadow, 1], [col, 0]] : [[col, 0]]) for (let i = 0; i < m.dots.length; i += 2) this.rect(c, x0 + m.dots[i] + o, y + m.dots[i + 1] + o, 1, 1);
    return m.w;
  }
  icon(s, x, y, flip = false) {
    SUIT[s].r.forEach((row, j) => [...row].forEach((ch, i) => { if (ch !== '.') this.rect(ch === 'W' ? '#fff4d8' : SUIT[s].c, x + i, y + (flip ? 6 - j : j), 1, 1); }));
  }
  stock(x, y, w = CW, h = CH, face = C.cream) {
    this.rect('rgba(0,0,0,.4)', x + 3, y + 3, w, h);
    this.rect(C.brown, x, y + 1, w, h - 2); this.rect(C.brown, x + 1, y, w - 2, h);
    this.rect(face, x + 1, y + 2, w - 2, h - 4); this.rect(face, x + 2, y + 1, w - 4, h - 2);
    for (let i = 0; i < (w * h) / 26; i++) this.rect(C.paper, x + 2 + ((i * 37) % (w - 4)), y + 2 + ((i * 91 + (i >> 3)) % (h - 4)), 1, 1);
  }
  back(x, y, w = CW, h = CH) {
    this.stock(x, y, w, h); this.rect(C.wood, x + 3, y + 3, w - 6, h - 6);
    for (let j = 3; j < h - 3; j++) for (let i = 3; i < w - 3; i++) if ((i + j) % 8 < 2 || (i - j + 800) % 8 < 2) this.rect(C.lit, x + i, y + j, 1, 1);
    const cx = x + (w >> 1), cy = y + (h >> 1);
    this.rect('#c9a85c', cx - 8, cy - 9, 16, 18); this.rect(C.brown, cx - 7, cy - 8, 14, 16);
    SUIT.anchor.r.forEach((row, j) => [...row].forEach((ch, i) => { if (ch !== '.') this.rect('#c9a85c', cx - 7 + i * 2, cy - 7 + j * 2, 2, 2); }));
  }
  card(x, y, c) {
    const s = SUITS[suitOf(c)], r = RANKS[rankOf(c)], col = SUIT[s].c;
    this.stock(x, y);
    DIGITS[r].forEach((row, j) => [...row].forEach((ch, i) => { if (ch === '#') this.rect(col, x + 4 + i * 2, y + 3 + j * 2, 2, 2); }));
    this.icon(s, x + CW - 11, y + 4);
    if (typeof r === 'number') { for (const [i, j] of PIPS[r]) this.icon(s, x + 9 + i * 13.5, y + 19 + j * 11.5, j > 2); return; }
    const fx = x + 3, fy = y + 15;
    this.rect('#c9a85c', fx, fy, 46, 58);
    const [a, b] = SKY[r];
    for (let j = 0; j < 27; j++) for (let i = 0; i < 21; i++) this.rect(BAYER[(j & 3) * 4 + (i & 3)] / 16 < j / 34 ? b : a, fx + 2 + i * 2, fy + 2 + j * 2, 2, 2);
    const A = this.art && this.art[r === 'A' ? s : r]; if (!A) return;
    const ox = fx + Math.round((23 - A.width) / 2) * 2, oy = r === 'A' && s !== 'lamp' ? fy + Math.round((29 - A.height) / 2) * 2 : fy + (29 - A.height) * 2 - 1;
    this.g.drawImage(A, ox, oy, A.width * 2, A.height * 2);
    if (r === 'J' || (r === 'A' && (s === 'fish' || s === 'anchor'))) {   // standing in, or swimming under, a line of water
      this.rect('#1b86c6', fx + 1, fy + 50, 44, 7);
      for (let i = 0; i < 9; i++) this.rect('#4fe0d0', fx + 3 + i * 5 - (i & 1), fy + 50 + (i % 3) * 2, 3, 1);
    }
  }
  /** a wooden button with a lit top edge and a shaded foot; `on` is the gold one */
  button(id, label, x, y, on = false, twin = false) {   // twin: the pile itself does the same, so the keys skip it
    const w = 18 + label.length * 9, h = 22;
    this.rect('rgba(0,0,0,.4)', x + 2, y + 3, w, h);
    this.rect(this.cur === id ? C.cream : C.dark, x - 1, y - 1, w + 2, h + 2);
    this.rect(C.dark, x, y, w, h);
    this.rect(on ? C.gold : C.wood, x + 2, y + 2, w - 4, h - 4);
    this.rect(on ? '#ffe88a' : C.lit, x + 2, y + 2, w - 4, 2);
    this.rect(on ? '#c8951c' : '#4a2c16', x + 2, y + h - 4, w - 4, 2);
    for (const cx of [x + 3, x + w - 5]) this.rect(on ? '#8a6410' : '#c9a85c', cx, y + 10, 2, 2);   // two tacks
    this.text(label, x + w / 2, y + 3, on ? C.brown : C.cream, 'center', on ? null : C.dark);
    this.hot.push({ id, x, y, w, h, twin });
  }
  /** the frame round what the keys are on */
  cursor(x, y, w, h) { for (const [a, b, c, d] of [[-2, -2, w + 4, 2], [-2, h, w + 4, 2], [-2, 0, 2, h], [w, 0, 2, h]]) this.rect(C.gold, x + a, y + b, c, d); }

  // ---- the tavern: what does not move is painted once
  /** a brass corner plate; sx and sy say which way it points */
  corner(x, y, sx, sy, n = 12) {
    for (let j = 0; j < n; j++) {
      const w = j < 4 ? n - j : 4;
      this.rect(C.dark, sx > 0 ? x : x - w - 1, y + sy * j, w + 1, 1);
      if (j < n - 1) this.rect(j < 2 ? '#e8c878' : '#c9a85c', sx > 0 ? x : x - w + 1, y + sy * j, w - 1, 1);
    }
    this.rect('#8a6a30', x + sx * 2 - (sx < 0 ? 1 : 0), y + sy * 2, 2, 2);
  }
  /** a round thing in hard pixels */
  disc(c, cx, cy, rx, ry = rx) {
    for (let j = -ry; j <= ry; j++) { const w = Math.round(rx * Math.sqrt(Math.max(0, 1 - (j * j) / ((ry + 0.5) * (ry + 0.5))))); this.rect(c, cx - w, cy + j, w * 2 + 1, 1); }
  }
  /** a stack of n coins, its foot at (x, y) */
  coins(x, y, n) {
    this.rect('rgba(0,0,0,.4)', x - 3, y, 13, 3);
    for (let i = 0; i < n; i++) { const yy = y - i * 3; this.rect(C.dark, x - 1, yy - 2, 11, 5); this.rect('#c8951c', x, yy - 1, 9, 3); this.rect(C.gold, x + 1, yy - 1, 7, 1); }
    this.rect('#fff0a8', x + 3, y - (n - 1) * 3 - 1, 3, 1);
  }
  room() {
    // a mahogany table, polished: deep boards with the light lying on them
    const BOARD = ['#4a1e14', '#542418', '#431a11', '#57261a'];
    for (let y = 0, k = 0; y < H; y += 30, k++) {
      this.dither(BOARD[k % 4], BOARD[(k + 1) % 4], 0, y, W, 30, 0.2);
      this.rect('#2a0e08', 0, y, W, 1); this.rect('#6e3422', 0, y + 1, W, 1);
      for (let i = 0; i < 18; i++) this.rect(i % 3 ? '#3a160e' : '#62291b', (i * 97 + k * 131) % W, y + 5 + ((i * 7 + k * 5) % 22), 14 + (i * 11) % 30, 1);
    }
    // the raised edge of the table, a gold bead in it
    for (const [x, y, w, h] of [[0, 0, W, 4], [0, H - 4, W, 4], [0, 0, 4, H], [W - 4, 0, 4, H]]) this.rect('#2a0e08', x, y, w, h);
    for (const [x, y, w, h] of [[2, 2, W - 4, 1], [2, H - 3, W - 4, 1], [2, 2, 1, H - 4], [W - 3, 2, 1, H - 4]]) this.rect('#c9a85c', x, y, w, h);
    this.corner(0, 0, 1, 1); this.corner(W, 0, -1, 1); this.corner(0, H - 1, 1, -1); this.corner(W, H - 1, -1, -1);
    // the candles' light on the wood
    for (let y = 38; y < 130; y += 2) for (let x = 4; x < 60; x += 2) { const k = 1 - Math.hypot(x - 20, (y - 68) * 0.8) / 40; if (k > 0 && BAYER[(y / 2 & 3) * 4 + (x / 2 & 3)] / 16 < k) this.rect('#8a4a24', x, y, 2, 2); }
    // the cloth: the Crown's blue velvet in a gilt frame, stitched twice in gold thread
    this.rect('rgba(0,0,0,.4)', 43, 44, 400, 130);
    this.rect(C.dark, 40, 40, 400, 130); this.rect('#c9a85c', 41, 41, 398, 128); this.rect('#8a6a30', 42, 42, 396, 126); this.rect(C.dark, 43, 43, 394, 124);
    this.dither('#16244a', '#1e3262', 44, 44, 392, 122, 0.45);
    for (let y = 44; y < 166; y += 2) for (let x = 44; x < 436; x += 2) { const k = (1 - Math.hypot((x - 240) / 190, (y - 105) / 70)) * 0.9; if (BAYER[(y / 2 & 3) * 4 + (x / 2 & 3)] / 16 < k) this.rect('#27407a', x, y, 2, 2); }   // the light on the nap
    for (let x = 52; x < 428; x += 7) { this.rect('#c9a85c', x, 48, 4, 1); this.rect('#c9a85c', x, 161, 4, 1); }
    for (let y = 52; y < 158; y += 7) { this.rect('#c9a85c', 48, y, 1, 4); this.rect('#c9a85c', 431, y, 1, 4); }
    this.rect('#8a6a30', 52, 51, 376, 1); this.rect('#8a6a30', 52, 158, 376, 1);
    this.corner(40, 40, 1, 1, 14); this.corner(440, 40, -1, 1, 14); this.corner(40, 169, 1, -1, 14); this.corner(440, 169, -1, -1, 14);
    // a silver candelabrum (the flames are drawn over it, moving)
    this.disc('rgba(0,0,0,.4)', 23, 126, 14, 4); this.disc(C.dark, 20, 123, 13, 4); this.disc('#8a92a0', 20, 123, 12, 3); this.disc('#c8ced8', 20, 121, 7, 2);
    this.rect(C.dark, 17, 78, 7, 43); this.rect('#c8ced8', 18, 79, 5, 42); this.rect('#f4f6fa', 19, 79, 1, 42);
    this.disc('#c8ced8', 20, 104, 3, 3); this.disc('#c8ced8', 20, 90, 2, 2);
    this.rect(C.dark, 7, 92, 27, 4); this.rect('#c8ced8', 8, 93, 25, 2);
    for (const [x, top] of [[9, 74], [20, 64], [31, 74]]) {
      this.rect(C.dark, x - 3, top - 1, 7, 93 - top - (x === 20 ? 14 : 0)); this.rect(C.cream, x - 2, top, 5, 91 - top - (x === 20 ? 14 : 0)); this.rect('#d8c494', x + 1, top, 2, 91 - top - (x === 20 ? 14 : 0));
      this.rect('#c8ced8', x - 4, x === 20 ? 78 : 89, 9, 3); this.rect('#8a92a0', x - 3, x === 20 ? 81 : 92, 7, 1); this.rect(C.dark, x, top - 3, 1, 3);
    }
    // a cut decanter and a glass of red
    this.disc('rgba(0,0,0,.4)', 464, 98, 12, 4);
    this.disc(C.dark, 460, 82, 11, 13); this.disc('#a8c4d0', 460, 82, 10, 12); this.disc('#7a1420', 460, 85, 9, 8); this.rect('#a8323c', 453, 79, 14, 2);
    this.rect(C.dark, 456, 58, 9, 14); this.rect('#a8c4d0', 457, 59, 7, 13); this.disc(C.dark, 460, 55, 4, 3); this.disc('#e8f4f8', 460, 55, 3, 2);
    for (const [x, y, h] of [[454, 77, 9], [458, 61, 8], [466, 82, 6]]) this.rect('#e8f4f8', x, y, 1, h);
    this.disc('rgba(0,0,0,.4)', 459, 132, 9, 3);
    this.disc(C.dark, 456, 110, 8, 8); this.rect(C.dark, 448, 102, 17, 8); this.disc('#a8c4d0', 456, 110, 7, 7); this.rect('#a8c4d0', 449, 103, 15, 7); this.disc('#7a1420', 456, 111, 6, 5); this.rect('#a8323c', 450, 108, 13, 2);
    this.rect('#e8f4f8', 450, 104, 1, 9); this.rect(C.dark, 454, 117, 5, 12); this.rect('#a8c4d0', 455, 117, 3, 11); this.disc(C.dark, 456, 129, 8, 2); this.disc('#a8c4d0', 456, 129, 7, 1);
    // a gentleman's watch on its chain, and a letter under a red seal
    for (let i = 0; i < 22; i += 3) this.rect('#c9a85c', 447 + i, 160 - Math.round(Math.sin(i / 7) * 6), 2, 2);
    this.disc('rgba(0,0,0,.4)', 464, 155, 9); this.disc(C.dark, 462, 152, 9); this.disc('#c9a85c', 462, 152, 8); this.disc(C.cream, 462, 152, 6); this.rect(C.dark, 462, 147, 1, 6); this.rect(C.dark, 462, 152, 4, 1); this.rect('#c9a85c', 460, 141, 5, 3);
    this.rect('rgba(0,0,0,.4)', 10, 142, 28, 20); this.rect(C.dark, 7, 139, 28, 20); this.rect(C.cream, 8, 140, 26, 18);
    for (let i = 0; i < 13; i++) { this.rect('#d8c494', 8 + i, 140 + (i * 0.7 | 0), 1, 1); this.rect('#d8c494', 33 - i, 140 + (i * 0.7 | 0), 1, 1); }
    this.disc('#8a2414', 21, 150, 4); this.disc('#c8402a', 21, 149, 3); this.rect('#e88a6a', 20, 147, 2, 1);
  }
  /** the three flames, over their own patch of the room */
  flame(t) {
    if (!this.bg) return;
    this.g.drawImage(this.bg, 4, 46, 33, 26, 4, 46, 33, 26);
    [[9, 71], [20, 61], [31, 71]].forEach(([x, y], i) => {
      const k = [0, 1, 0, -1, 0, 1, 1, -1][(t + i * 3) % 8];
      this.disc('#c8641c', x, y - 3, 2, 3); this.rect('#c8641c', x + k, y - 9 + Math.abs(k), 1, 4);
      this.disc(C.gold, x, y - 2, 1, 2); this.rect('#fff6c0', x, y - 3, 1, 3);
    });
  }

  draw() {
    const G = this.game; if (!G) return;
    this.hot = [];
    if (!this.bg) { const main = this.g, c = document.createElement('canvas'); c.width = W; c.height = H; this.g = c.getContext('2d'); this.room(); this.g = main; this.bg = c; }
    this.g.drawImage(this.bg, 0, 0); this.flame(this.tick);
    const shown = this.phase === 'over';
    // the trader in a frame, their cards, the captain's purse
    this.rect(C.dark, 8, 5, 36, 36); this.rect('#c9a85c', 9, 6, 34, 34); this.rect(C.brown, 11, 8, 30, 30); this.g.drawImage(this.face, 10, 8, 32, 32);
    G.theirs.forEach((c, i) => { if (!shown) this.back(164 + i * 14, 7, 30, 30); });
    this.rect(C.dark, 404, 9, 66, 24); this.rect('#c9a85c', 405, 10, 64, 22); this.rect(C.brown, 407, 12, 60, 18);
    this.disc(C.dark, 418, 21, 6); this.disc('#c8951c', 418, 21, 5); this.disc(C.gold, 418, 21, 3); this.rect('#fff0a8', 416, 18, 2, 2);
    this.text(String(this.d.gold()), 462, 13, C.gold, 'right');
    // the stake, both sides of it, until somebody takes it
    if (!shown) { this.coins(62, 148, 4); this.coins(75, 152, 3); this.coins(68, 156, 2); }
    // the stock and the discards
    const top = G.discard[G.discard.length - 1];
    if (!shown) {
      this.back(178, 86); this.back(176, 84); this.back(174, 82);
      this.rect(C.dark, 186, 153, 28, 18); this.rect(C.wood, 187, 154, 26, 16); this.text(String(G.stock.length), 200, 154, C.cream, 'center');
      if (top != null) this.card(254, 82, top); else { this.rect('#c9a85c', 254, 82, CW, 1); this.rect('#c9a85c', 254, 82 + CH - 1, CW, 1); }
    } else if (this.over === 'theirs') arrange(G.theirs).cards.forEach((c, i) => this.card(48 + i * 54 + (i >= meldsIn(G.theirs)[0].length ? 10 : 0), 72, c));
    if (this.phase === 'draw') {
      this.hot.push({ id: 'stock', x: 174, y: 82, w: CW + 2, h: CH + 2 });
      if (top != null) this.hot.push({ id: 'discard', x: 254, y: 82, w: CW, h: CH });
      if (this.cur === 'stock') this.cursor(174, 82, CW, CH);
      if (this.cur === 'discard') this.cursor(254, 82, CW, CH);
      this.button('draw', 'Draw', 104, 105, false, true);
      if (top != null) this.button('take', 'Take', 326, 105, false, true);
    }
    if (this.say) {   // the trader speaks from their corner: one line, or two broken after the first sentence
      const lines = this.textWidth(this.say) > 300 ? this.say.split(/(?<=Captain\.) /) : [this.say], w = Math.max(...lines.map((l) => this.textWidth(l))) + 14, x = 52, y = 44, h = lines.length * 15 + 5;
      this.rect(C.dark, x - 1, y - 1, w + 2, h + 2); this.rect(C.cream, x, y, w, h);
      for (let i = 0; i < 6; i++) { this.rect(C.dark, x - 7 + i, y - 2 + i, 8 - i, 1); if (i) this.rect(C.cream, x - 6 + i, y - 2 + i, 7 - i, 1); }   // its tail, up to the face
      lines.forEach((l, i) => this.text(l, x + 7, y + 2 + i * 15, C.brown, 'left', null));
    }
    // the captain's hand: what counts stands up, with a gold bracket under each meld
    const { cards, melds } = arrange(G.mine), used = melds.flat().length, first = melds.length ? melds[0].length : 0;
    const step = cards.length > 7 ? 52 : 54, gaps = (used && used < cards.length ? 8 : 0) + (melds.length > 1 ? 6 : 0);
    let x = Math.round((W - (cards.length - 1) * step - CW - gaps) / 2);
    const spans = [];
    cards.forEach((c, i) => {
      if (i === first && melds.length > 1) x += 6;
      if (i === used && used) x += 8;
      const up = (i < used ? 6 : 0) + (this.pick === c ? 8 : 0), y = 182 - up;
      this.card(x, y, c);
      if (i === 0 && used) spans.push([x, x]);
      if (i === first && melds.length > 1) spans.push([x, x]);
      if (i < used) spans[spans.length - 1][1] = x + CW;
      if (c === this.drawn) { this.rect(C.cream, x + 23, y - 5, 6, 2); this.rect(C.cream, x + 25, y - 3, 2, 2); }   // the one just taken
      if (this.phase === 'drop') { this.hot.push({ id: `card:${c}`, x, y, w: CW, h: CH }); if (this.cur === `card:${c}`) this.cursor(x, y, CW, CH); }
      x += step;
    });
    for (const [a, b] of spans) for (const [col, o] of [[C.dark, 1], [C.gold, 0]]) { this.rect(col, a + o, 262 + o, b - a, 2); this.rect(col, a + o, 257 + o, 2, 5); this.rect(col, b - 2 + o, 257 + o, 2, 5); }
    if (this.phase === 'drop' && knockCard(G.mine) >= 0) this.button('knock', 'Knock', 326, 105, true);
    if (this.phase === 'over' && this.d.gold() >= STAKE) this.button('again', 'Again', 208, 148, true);
    this.button('leave', 'Leave', 52, 12);
  }
  textWidth(s) { this.g.font = FONT; return Math.ceil(this.g.measureText(s).width); }
}
