// Harbour rummy (owner, 2026-12-27): the card table in the tavern of Port Monay, the Crown's chief harbour. One game against a trader
// for 10 gold. The rules are in systems/rummyrules.js, the pictures in rummyart.js. main.js opens it as the 'rummy' modal and hands it
// the keys; the whole table is one 480 x 270 canvas, scaled up square-pixelled. Nothing explains in a box (RULES 9b): the trader says
// how a hand wins, and the cards that already count stand up with gold under them.
import { RANKS, SUITS, suitOf, rankOf, deal, drawStock, aiTakes, aiDrop, knockCard, wins, meldsIn, arrange } from './systems/rummyrules.js';
import { rummyArt } from './rummyart.js';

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
    this.words = new Map(); this.art = null; this.game = null; this.hot = []; this.timer = 0;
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
  }
  stop() { clearTimeout(this.timer); this.timer = 0; this.game = null; }   // leaving in the middle loses the stake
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
  button(id, label, x, y, on = false, twin = false) {   // twin: the pile itself does the same, so the keys skip it
    const w = 16 + label.length * 9;
    this.rect(this.cur === id ? C.cream : C.dark, x - 1, y - 1, w + 2, 22);
    this.rect(C.dark, x, y, w, 20); this.rect(on ? C.gold : C.wood, x + 2, y + 2, w - 4, 16);
    this.text(label, x + w / 2, y + 2, on ? C.brown : C.cream, 'center', null);
    this.hot.push({ id, x, y, w, h: 20, twin });
  }
  /** the frame round what the keys are on */
  cursor(x, y, w, h) { for (const [a, b, c, d] of [[-2, -2, w + 4, 2], [-2, h, w + 4, 2], [-2, 0, 2, h], [w, 0, 2, h]]) this.rect(C.gold, x + a, y + b, c, d); }

  draw() {
    const G = this.game; if (!G) return;
    this.hot = [];
    // the tavern's boards, and a brown cloth
    this.dither('#5a3418', '#6a4020', 0, 0, W, H, 0.4);
    for (let y = 0; y < H; y += 22) { this.rect('#3a2210', 0, y, W, 1); for (let x = (y * 7) % 90; x < W; x += 110) this.rect('#3a2210', x, y, 1, 22); }
    this.rect(C.brown, 26, 34, 428, 134); this.dither(C.brown2, '#4a2e18', 29, 37, 422, 128, 0.3);
    for (let x = 34; x < 448; x += 6) { this.rect('#c9a85c', x, 40, 3, 1); this.rect('#c9a85c', x, 161, 3, 1); }
    // the trader, their cards, the captain's purse
    this.rect(C.dark, 8, 2, 30, 32); this.rect(C.lit, 10, 4, 26, 28);
    if (this.art) this.g.drawImage(this.art.trader, 23 - (this.art.trader.width >> 1), 6);
    const shown = this.phase === 'over';
    G.theirs.forEach((c, i) => { if (!shown) this.back(150 + i * 14, 2, 30, 30); });
    const purse = String(this.d.gold());
    this.rect(C.brown, 404, 6, 68, 20); this.rect(C.gold, 410, 11, 9, 9); this.rect('#c8a020', 412, 13, 5, 5); this.text(purse, 466, 8, C.gold, 'right');
    if (this.say) {   // one line, or two broken after the first sentence
      const lines = this.textWidth(this.say) > 300 ? this.say.split(/(?<=Captain\.) /) : [this.say], w = Math.max(...lines.map((l) => this.textWidth(l))) + 12, x = 240 - (w >> 1), y = lines.length > 1 ? 34 : 43;
      this.rect(C.dark, x - 1, y - 1, w + 2, lines.length * 17 + 5); this.rect(C.cream, x, y, w, lines.length * 17 + 3);
      lines.forEach((l, i) => this.text(l, 240, y + 2 + i * 17, C.brown, 'center', null));
    }
    // the stock and the discards
    const top = G.discard[G.discard.length - 1];
    if (!shown) {
      this.back(176, 74); this.back(174, 72);
      this.text(String(G.stock.length), 200, 149, C.cream, 'center');
      if (top != null) this.card(254, 72, top); else { this.rect('#c9a85c', 254, 72, CW, 1); this.rect('#c9a85c', 254, 72 + CH - 1, CW, 1); }
    } else if (this.over === 'theirs') arrange(G.theirs).cards.forEach((c, i) => this.card(48 + i * 54 + (i >= meldsIn(G.theirs)[0].length ? 10 : 0), 72, c));
    if (this.phase === 'draw') {
      this.hot.push({ id: 'stock', x: 174, y: 72, w: CW + 2, h: CH + 2 });
      if (top != null) this.hot.push({ id: 'discard', x: 254, y: 72, w: CW, h: CH });
      if (this.cur === 'stock') this.cursor(174, 72, CW, CH);
      if (this.cur === 'discard') this.cursor(254, 72, CW, CH);
      this.button('draw', 'Draw', 66, 100, false, true);
      if (top != null) this.button('take', 'Take', 370, 100, false, true);
    }
    // the captain's hand: what counts stands up, with gold under it
    const { cards, melds } = arrange(G.mine), used = melds.flat().length, first = melds.length ? melds[0].length : 0;
    const step = cards.length > 7 ? 52 : 54, gaps = (used && used < cards.length ? 8 : 0) + (melds.length > 1 ? 6 : 0);
    let x = Math.round((W - (cards.length - 1) * step - CW - gaps) / 2);
    cards.forEach((c, i) => {
      if (i === first && melds.length > 1) x += 6;
      if (i === used && used) x += 8;
      const up = (i < used ? 6 : 0) + (this.pick === c ? 10 : 0), y = 186 - up;
      this.card(x, y, c);
      if (i < used) this.rect(C.gold, x, 265, CW, 3);
      if (c === this.drawn) { this.rect(C.cream, x + 23, y - 5, 6, 2); this.rect(C.cream, x + 25, y - 3, 2, 2); }   // the one just taken
      if (this.phase === 'drop') { this.hot.push({ id: `card:${c}`, x, y, w: CW, h: CH }); if (this.cur === `card:${c}`) this.cursor(x, y, CW, CH); }
      x += step;
    });
    if (this.phase === 'drop' && knockCard(G.mine) >= 0) this.button('knock', 'Knock', 370, 100, true);
    if (this.phase === 'over' && this.d.gold() >= STAKE) this.button('again', 'Again', 200, 156, true);
    this.button('leave', 'Leave', this.phase === 'over' ? 262 : 8, this.phase === 'over' ? 156 : 140);
  }
  textWidth(s) { this.g.font = FONT; return Math.ceil(this.g.measureText(s).width); }
}
