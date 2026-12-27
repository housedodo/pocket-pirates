import { voice, coins } from './ui/tell.js';
import * as life from './harbourlife.js';
import { shoreR, hasLighthouse } from './world.js';
import { SECTOR, sectorInfo, sectorCoord } from './sectors.js';
import { UPGRADES, MAX_LEVEL } from './upgrades.js';
import { friendLevel, bearingName, questProgress, questNeed, questTitle, questIcon, FRUITS, fruitName } from './jobs.js';
import { mulberry32, hash2 } from './util.js';
import { MAIN_GOALS, SIDE_GOALS, CHAPTERS, goalText, goalCount } from './objectives.js';
import { fishArt, fishShadow } from './fishart.js';
import { FISH, HABITAT } from './fishing.js';
import { markLines } from './marks.js';
import { isOpen } from './gates.js';
import { GROUPS, byId } from './customize.js';
import { TRAITS } from './tabletop.js';
import { HANDS, settledAll, volunteers } from './systems/hands.js';
import { partYard } from './ui/yardcards.js';
import { pxi } from './pixelui.js';
import { WEEK, weekday } from './systems/calendar.js';
import { LANES, ROUND } from './seaplay.js';
import { renderChart, drawChart } from './chart.js';
import { CHEST, KINDS as CHEST_KINDS, chestAny, chestSell } from './chest.js';

// The captain's log: an old low-poly book. Tabs are cloth bookmarks sticking out of the right side, content flows over two pages
// (turn with the arrows below / Up and Down), and the Map is a hand-inked low-poly chart.
// Four bookmarks: the Chart is where things are, Orders is what to do, the Ship's book is what you have done and seen, the Sea chest
// is what you carry (owner, 2026-11-19; it is there from the first thing put in it). (Until 2026-11 there were seven; the old names
// still open the bookmark their page moved to.)
import { partSeaLife } from './systems/sealog.js';
import { partPierBook } from './systems/pierbook.js';
import { mark } from './systems/standing.js';
import { partCrew } from './systems/voyage.js';
import { partGhosts } from './ghostships.js';
const TABS = [['map', 'Chart', ''], ['orders', 'Orders', ''], ['book', "Ship's book", ''], ['chest', 'Sea chest', '']];
const ALIAS = { goals: 'orders', quests: 'orders', riddles: 'orders', journal: 'book', ship: 'book', standing: 'book' };
const W = 880, H = 470;
const INK = '#3a2210';

const hex = (c) => [parseInt(c.slice(1, 3), 16), parseInt(c.slice(3, 5), 16), parseInt(c.slice(5, 7), 16)];
const shade = (c, k) => { const [r, g, b] = hex(c); return `rgb(${Math.max(0, Math.min(255, r * k)) | 0},${Math.max(0, Math.min(255, g * k)) | 0},${Math.max(0, Math.min(255, b * k)) | 0})`; };
const LAND = { sand: '#ecd69c', jungle: '#92c274', rocky: '#b7ad9c', treasure: '#ecd69c', harbour: '#dcb877', volcano: '#6a6064', atoll: '#f0dca4', mangrove: '#6a8a4a' };
// ---- hand-drawn look: every line is drawn twice, a little off, with wobbly sub-segments; fills are
// uneven watercolour washes with pencil hatching. Seeded, so a drawing does not boil while you pan.
const circ = (x, y, r, n = 12) => Array.from({ length: n }, (_, i) => [x + Math.cos((i / n) * 6.2832) * r, y + Math.sin((i / n) * 6.2832) * r]);
const rectP = (x, y, w, h) => [[x, y], [x + w, y], [x + w, y + h], [x, y + h]];
let TEXTQ = null;   // while the chart draws, its labels are queued here and painted on a full-resolution layer
function sketcher(c, seed) {
  const r = mulberry32(seed | 0), j = (a) => (r() - 0.5) * 2 * a;
  const path = (pts, closed, amp) => {
    const P = closed ? [...pts, pts[0]] : pts;
    c.beginPath();
    P.forEach((p, i) => {
      if (!i) { c.moveTo(p[0] + j(amp), p[1] + j(amp)); return; }
      const q = P[i - 1];
      for (let k = 1; k <= 3; k++) { const t = k / 3; c.lineTo(q[0] + (p[0] - q[0]) * t + j(amp), q[1] + (p[1] - q[1]) * t + j(amp)); }
    });
  };
  return {
    r, j,
    line(pts, o = {}) {
      const { closed = true, col = INK, w = 1.3, alpha = 1 } = o, amp = Math.max(1.2, o.amp || 1.1) * 2;
      c.strokeStyle = col; c.lineCap = 'square'; c.lineJoin = 'miter';
      // no thin lines: every stroke is at least two map pixels wide, drawn once, rough
      c.lineWidth = Math.max(4, w * 3) * (0.85 + r() * 0.3); c.globalAlpha = alpha * (0.75 + r() * 0.25); path(pts, closed, amp); c.stroke();
      c.globalAlpha = 1;
    },
    wash(pts, col, a = 0.6, amp = 1.8) {
      c.fillStyle = col;
      c.globalAlpha = Math.min(1, a * 1.25); path(pts, true, amp * 1.5); c.fill();
      c.globalAlpha = 1;
    },
    hatch(pts, o = {}) {
      const { col = INK, gap = 4, a = 0.25, ang = 0.9 } = o;
      let x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9;
      for (const [x, y] of pts) { x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); }
      c.save(); c.beginPath(); pts.forEach((p, i) => (i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1]))); c.closePath(); c.clip();
      c.strokeStyle = col; c.lineWidth = 3; c.globalAlpha = a; c.lineCap = 'square';
      const L = (x1 - x0) + (y1 - y0), dx = Math.cos(ang), dy = Math.sin(ang);
      for (let t = -L; t < L; t += gap * 2.6 + j(2)) {
        const cx = (x0 + x1) / 2 + t * dy, cy = (y0 + y1) / 2 - t * dx;
        c.beginPath(); c.moveTo(cx - dx * L + j(1), cy - dy * L + j(1)); c.lineTo(cx + dx * L + j(1), cy + dy * L + j(1)); c.stroke();
      }
      c.restore(); c.globalAlpha = 1;
    },
    text(str, x, y, o = {}) {
      const { col = INK, halo = true } = o;
      const font = (o.font || '700 12px Georgia, serif').replace('italic ', '').replace(/\b(bold|[5-9]00)\b/, '400').replace(/(\d+)px/, (m, n) => `${+n >= 30 ? 32 : 16}px`).replace(/Georgia, serif|Georgia/, '"DotGothic16", monospace');
      if (TEXTQ) { TEXTQ.push({ str, x: x + j(1.5), y: y + j(1.5), rot: j(0.03), font, col, halo, a: 0.85 + r() * 0.15 }); return; } // drawn later, crisp, on the label layer
      c.save(); c.translate(x + j(1.5), y + j(1.5)); c.rotate(j(0.04)); c.font = font; c.textAlign = 'center';
      if (halo) { c.strokeStyle = 'rgba(232,214,166,0.9)'; c.lineWidth = 6; c.lineJoin = 'miter'; c.strokeText(str, 0, 0); }
      c.fillStyle = col; c.globalAlpha = 0.85 + r() * 0.15; c.fillText(str, 0, 0); c.restore(); c.globalAlpha = 1;
    },
  };
}
// ---- the book: a battered pixel tome. Cover and pages are drawn on small canvases (dithered, scratched,
// stained, with torn transparent edges) and shown pixelated.
const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
const mkCanvas = (w, h) => { const cv = document.createElement('canvas'); cv.width = w; cv.height = h; return [cv, cv.getContext('2d')]; };
const dith = (x, y) => BAYER[(y % 4) * 4 + (x % 4)] / 16 - 0.5;
/** pixel line */
function pline(c, x0, y0, x1, y1, col) {
  const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
  c.fillStyle = col;
  for (let i = 0; i <= n; i++) c.fillRect(Math.round(x0 + (x1 - x0) * i / n), Math.round(y0 + (y1 - y0) * i / n), 1, 1);
}
/** a dithered blob: solid in the middle, broken up toward the edge */
function pblob(c, r, x, y, rad, col) {
  c.fillStyle = col;
  for (let yy = -rad; yy <= rad; yy++) for (let xx = -rad; xx <= rad; xx++) {
    const d = Math.hypot(xx, yy * 1.3) / rad + (r() - 0.5) * 0.35;
    if (d < 0.6 || (d < 1 && dith(x + xx + 99, y + yy + 99) > d - 0.75)) c.fillRect(Math.round(x + xx), Math.round(y + yy), 1, 1);
  }
}
/** nibble the outline away: torn, chipped edges (deeper at the corners) */
function tear(c, r, w, h, depth) {
  for (let x = 0; x < w; x++) for (const y of [0, h - 1]) { const d = Math.floor(r() * r() * depth); c.clearRect(x, y < 1 ? 0 : h - d, 1, d); }
  for (let y = 0; y < h; y++) for (const x of [0, w - 1]) { const d = Math.floor(r() * r() * depth); c.clearRect(x < 1 ? 0 : w - d, y, d, 1); }
  for (const [cx, cy] of [[0, 0], [w, 0], [0, h], [w, h]]) for (let i = 0; i < 6; i++) { const k = 1 + Math.floor(r() * 3); c.clearRect(cx ? cx - k - i * r() : i * r(), cy ? cy - k : 0, k, k); }
}
function pixelCover() {
  const W0 = 150, H0 = 90, [cv, c] = mkCanvas(W0, H0), r = mulberry32(41), pal = ['#20100a', '#3a2214', '#55331c', '#744824'];
  const blobs = Array.from({ length: 12 }, () => [r() * W0, r() * H0, 12 + r() * 25, r()]);
  for (let y = 0; y < H0; y++) for (let x = 0; x < W0; x++) {
    let v = 0.45; for (const [bx, by, br, bv] of blobs) v += (bv - 0.5) * Math.max(0, 1 - Math.hypot(x - bx, y - by) / br);
    v += (1 - Math.min(1, Math.min(x, W0 - 1 - x, y, H0 - 1 - y) / 10)) * -0.3 - (Math.abs(x - 74.5) < 3 ? 0.35 : 0) + (r() - 0.5) * 0.25;
    c.fillStyle = pal[Math.max(0, Math.min(3, Math.round(v * 3 + dith(x, y))))]; c.fillRect(x, y, 1, 1);
  }
  for (let i = 0; i < 40; i++) { const x = r() * W0, y = r() * H0, a = r() * 6.28, l = 2 + r() * 9; pline(c, x, y, x + Math.cos(a) * l, y + Math.sin(a) * l, r() < 0.7 ? '#8a6038' : '#140a06'); } // scratches
  for (let i = 0; i < 7; i++) pblob(c, r, r() * W0, r() * H0, 2 + r() * 5, 'rgba(14,7,4,0.2)');   // stains: faint, so no text sits on a black blot (2026-11-13)
  c.fillStyle = '#b8954c'; for (let x = 6; x < W0 - 6; x += 3) if (r() > 0.15) { c.fillRect(x, 4, 1, 1); c.fillRect(x, H0 - 5, 1, 1); }          // stitching, a few missing
  for (let y = 6; y < H0 - 6; y += 3) if (r() > 0.15) { c.fillRect(4, y, 1, 1); c.fillRect(W0 - 5, y, 1, 1); }
  const gold = ['#e8cc84', '#b8954c', '#7a5a24', '#4a3410'];
  const corner = (x0, y0, sx, sy) => { for (let i = 0; i < 10; i++) for (let j = 0; j < 10 - i; j++) { if (r() < 0.08) continue; c.fillStyle = gold[i + j < 3 ? 0 : i + j < 6 ? 1 : i + j < 9 ? 2 : 3]; c.fillRect(sx > 0 ? x0 + i : x0 - i - 1, sy > 0 ? y0 + j : y0 - j - 1, 1, 1); } };
  corner(0, 0, 1, 1); corner(W0, 0, -1, 1); corner(0, H0, 1, -1); corner(W0, H0, -1, -1);
  tear(c, r, W0, H0, 3);
  return cv.toDataURL();
}
function pixelPage() {
  const W0 = 160, H0 = 90, [cv, c] = mkCanvas(W0, H0), r = mulberry32(42), pal = ['#8a7044', '#b49a62', '#d2ba84', '#e6d4a4'];
  for (let y = 0; y < H0; y++) for (let x = 0; x < W0; x++) {
    const g = Math.abs(x - 79.5) / 80, edge = Math.min(x, W0 - 1 - x, y, H0 - 1 - y);
    const v = 3 - (g < 0.08 ? (0.08 - g) * 30 : 0) - (edge < 4 ? (4 - edge) * 0.45 : 0) - (r() < 0.06 ? 1 : 0) + (r() - 0.5) * 0.3;
    c.fillStyle = pal[Math.max(0, Math.min(3, Math.round(v + dith(x, y))))]; c.fillRect(x, y, 1, 1);
  }
  for (let i = 0; i < 18; i++) pblob(c, r, r() * W0, r() * H0, 1 + r() * 2.5, 'rgba(120,80,40,0.35)');                           // foxing
  for (let i = 0; i < 3; i++) { const x = [6, W0 - 7, 34][i] + r() * 6, y = [5 + r() * 6, H0 - 9, H0 - 6][i]; pblob(c, r, x, y, 2 + r() * 2, 'rgba(42,22,8,0.3)'); c.fillStyle = 'rgba(42,22,8,0.3)'; for (let k = 0; k < 6; k++) c.fillRect(x + (r() - 0.5) * 12, y + (r() - 0.5) * 10, 1, 1); } // ink blots, faded: text runs over them (2026-11-13)
  { const x = 128, y = 66, rr = 8; c.fillStyle = 'rgba(110,60,20,0.5)'; for (let a = 0.4; a < 5.8; a += 0.08) c.fillRect(Math.round(x + Math.cos(a) * rr), Math.round(y + Math.sin(a) * rr * 0.9), 1, 1); } // coffee ring
  pline(c, 20, 0, 58, H0, 'rgba(255,248,225,0.25)'); pline(c, 21, 0, 59, H0, 'rgba(90,60,30,0.2)');                                   // crease
  for (let i = 0; i < 9; i++) for (let j = 0; j < 9 - i; j++) { c.fillStyle = (i + j) % 2 ? '#b49a62' : '#d2ba84'; c.fillRect(W0 - 1 - i, H0 - 1 - j, 1, 1); } // dog-ear
  pline(c, W0 - 10, H0 - 1, W0 - 1, H0 - 10, '#6a5230');
  tear(c, r, W0, H0, 3);
  return cv.toDataURL();
}

/** posterise the chart with an ordered dither: hard pixel edges, a gritty printed look */
function pixelate(c, w, h) {
  const img = c.getImageData(0, 0, w, h), d = img.data;
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const i = (y * w + x) * 4, t = (BAYER[(y % 4) * 4 + (x % 4)] / 16 - 0.5) * 34;
    for (let k = 0; k < 3; k++) d[i + k] = Math.max(0, Math.min(255, Math.round((d[i + k] + t) / 34) * 34));
  }
  c.putImageData(img, 0, 0);
}
const trackBtn = (state, id) => (state.tracked === id ? '<small class="tracked">&gt; following this one</small>' : `<button class="mini" data-track="${id}">Follow</button>`);
const stars = (n) => (n < 0 ? '<small>remembered badly</small>' : pxi('star').repeat(Math.min(3, n)) + pxi('nostar').repeat(3 - Math.min(3, n)));   // below zero: words, not stars (systems/standing.js)
/** the names of the waters, for the Ship's book (item 3); a note's `w` is stamped where it was taken down (stampNotes) */
export const WATER_NAMES = { home: 'Home Sound', crown: 'Crown water', free: 'The Free Cays', reef: 'Reef water', lantern: 'Lantern water', drowned: 'The Drowned water', open: 'Open water', '': 'Earlier' };
/** once a frame (main.js): every note taken down since the last frame gets the water the ship is in */
export function stampNotes(notes, water) { for (let i = notes.length - 1; i >= 0 && notes[i].w === undefined; i--) notes[i].w = water; }
const ent = (title, sub = '', right = '', cls = '', acts = '') => `<div class="ent ${cls}"><b>${title}</b>${right ? `<span class="r">${right}</span>` : ''}${sub ? `<small>${sub}</small>` : ''}${acts ? `<div class="acts">${acts}</div>` : ''}</div>`;   // acts: its buttons, kept inside the row (2026-11-13)
const h3 = (t) => `<h3>${t}</h3>`;
const dueClock = (d) => { const h = ((d % 1) + 1) % 1 * 24; return `${String(Math.floor(h)).padStart(2, '0')}:${String(Math.floor((h % 1) * 60)).padStart(2, '0')}`; };   // regions.js clockAt
const more = (arr, n) => (arr.length > n ? `<div class="ent dim"><small>+ ${arr.length - n} more</small></div>` : '');

export class Logbook {
  constructor(deps) {
    this.d = deps; // { state, world, ship, seed, toast, close, skipGoal, mate, dread }
    this.tab = 'map';
    this.view = { cx: 0, cz: 0, sc: 0.8, follow: true };
    this.root = document.getElementById('chart');
    this.tabsEl = document.getElementById('logTabs');
    this.body = document.getElementById('logBody');
    this.num = document.getElementById('pgNum');
    this.page = 0;
    this.parch = null;
    this.paintBook();
    this.tabsEl.innerHTML = TABS.map(([id, label, icon], i) => `<button data-tab="${id}" title="${label} (${i + 1})"><span>${icon}</span><em>${label}</em></button>`).join('');
    this.tabsEl.addEventListener('click', (e) => { const b = e.target.closest('button'); if (b) this.open(b.dataset.tab); });
    document.getElementById('logClose').addEventListener('click', () => deps.close());
    document.getElementById('pgPrev').addEventListener('click', () => this.turn(-1));
    document.getElementById('pgNext').addEventListener('click', () => this.turn(1));
  }

  /** paint the cover and pages (small pixel canvases, shown pixelated) */
  paintBook() {
    const book = this.root.querySelector('.book');
    book.style.backgroundImage = `url(${pixelCover()})`;
    book.querySelector('.spread').style.setProperty('--page', `url(${pixelPage()})`);
  }

  open(tab = this.tab) {
    tab = ALIAS[tab] || tab;
    const locked = (t) => this.shut(t);
    if (locked(tab)) tab = locked(this.tab) ? 'map' : this.tab;   // a bookmark with nothing written behind it yet is not there
    this.tab = tab; this.page = 0;
    if (this.d.tabOpened) { this.d.tabOpened(tab); for (const [old, now] of Object.entries(ALIAS)) if (now === tab && !this.sec(old)) this.d.tabOpened(old); }   // the pages that live behind this bookmark were opened too
    if (tab !== 'map' || !this._fromBoard) this.pencil = null;
    this.tabsEl.querySelectorAll('button').forEach((b) => { b.classList.toggle('on', b.dataset.tab === tab); b.hidden = locked(b.dataset.tab); });
    this.tabsEl.querySelectorAll('button').forEach((b) => b.classList.toggle('hl', b.dataset.tab === (ALIAS[(this.d.state.story || {}).tabMark] || (this.d.state.story || {}).tabMark)));   // the tab Mara sent you to
    if (tab === 'map' && this.view.once) this.view.once = false;   // framed for this open (see frame)
    else if (tab === 'map' && this.view.follow) { this.view.cx = this.d.ship.pos.x; this.view.cz = this.d.ship.pos.z; }
    this.render();
  }
  /** open the chart framed so both the ship and a spot (x, z) are in view (the next open follows the ship again) */
  frame(x, z) {
    const sx = this.d.ship.pos.x, sz = this.d.ship.pos.z, v = this.view;
    v.cx = (sx + x) / 2; v.cz = (sz + z) / 2;
    v.sc = Math.max(0.15, Math.min(0.8, Math.min((W - 160) / (Math.abs(x - sx) + 1), (H - 140) / (Math.abs(z - sz) + 1))));
    v.follow = false; this.view.once = true;
  }
  step(dir) {   // skips the tabs that are still shut
    const open = TABS.filter((t) => !this.shut(t[0])), i = open.findIndex((t) => t[0] === this.tab);
    this.open(open[(i + dir + open.length) % open.length][0]);
  }
  tabByIndex(i) { if (TABS[i]) this.open(TABS[i][0]); }
  /** is a section still unwritten (the story has not reached it)? */
  sec(name) { return !!(this.d.locked && this.d.locked(name)); }
  /** a bookmark is only there once something is written behind it: the Ship's book appears with its first page */
  shut(tab) { return (tab === 'book' && this.sec('journal') && this.sec('ship') && this.sec('standing')) || (tab === 'chest' && !chestAny()); }

  turn(dir) {
    const gap = 56, w = this.body.clientWidth, count = Math.max(1, Math.round((this.body.scrollWidth + gap) / (w + gap)));
    this.page = Math.max(0, Math.min(count - 1, this.page + dir));
    this.body.scrollTo({ left: this.page * (w + gap), behavior: 'smooth' });
    this.num.textContent = count > 1 ? `${this.page + 1} / ${count}` : '';
  }

  render() {
    this.root.classList.toggle('mapmode', this.tab === 'map');
    this.body.className = this.tab === 'map' ? 'full' : 'cols';
    this.body.scrollLeft = 0;
    ({ map: this.renderMap, orders: this.renderOrders, book: this.renderBook, chest: this.renderChest })[this.tab].call(this);
    requestAnimationFrame(() => this.turn(0));
  }

  // ------------------------------------------------------------ the sea chest (src/chest.js): keepsakes, things for the ship, remnants
  renderChest() {
    const { state, world, ship } = this.d, have = (state.story.chest || []).filter((e) => !e.sold);
    const dock = world.nearest(ship.pos.x, ship.pos.z, 70, ['harbour']), docked = !!dock && ship.speed < 1.5;
    let html = '';
    for (const [k, label] of CHEST_KINDS) {
      const es = have.filter((e) => CHEST[e.id] && CHEST[e.id].kind === k); if (!es.length) continue;
      html += h3(label) + es.map((e) => { const it = CHEST[e.id];
        const btn = k === 'given' ? (docked ? `<button class="mini" data-sell="${e.id}">Offer it at ${dock.desc.name}</button>` : '') : k === 'remnant' ? (docked ? `<button class="mini" data-sell="${e.id}">Offer it at ${dock.desc.name}</button>` : '<small class="dim">Kept. A harbour might buy it.</small>') : '';
        return ent(it.name, `${it.text}${e.w && WATER_NAMES[e.w] ? ` (${WATER_NAMES[e.w]})` : ''}`, '', '', btn); }).join('');
    }
    this.body.innerHTML = html || ent('Empty', '', '', 'dim');
    this.body.querySelectorAll('[data-sell]').forEach((b) => b.addEventListener('click', () => { const r = chestSell(b.dataset.sell); if (r) { voice('market', r.text); coins(r.gold || 0); } this.render(); }));
  }

  // ------------------------------------------------------------ pages
  /** put several parts on the page, one after the other, and bind their buttons */
  compose(parts) { this.body.innerHTML = parts.map((p) => p[0]).join(''); for (const p of parts) p[1](); }

  /** Orders: what to do. The slip first (what, where, which way and how long), then what else is in hand, the riddles, and what is done */
  renderOrders() {
    const { state, ship } = this.d, g = state.goals, cur = MAIN_GOALS[g.i], s = this.d.slip ? this.d.slip() : null, dread = this.d.dread();
    let html = `<div class="purse">${pxi('coin')} <b>${state.gold}</b></div>` + h3('Now');
    if (s) html += `<div class="slip"><b>${s.what}</b>${s.where ? `<small>${s.where}</small>` : ''}${s.way ? `<small>${s.way}</small>` : ''}${s.note ? `<small class="note">${s.note}</small>` : ''}${s.place ? '<button class="mini" id="slipChart">Show on chart</button>' : ''}</div>`;
    if (cur && s && s.goal) html += `<div class="ent"><small>${goalText(cur, { state, ship })}</small></div><button id="skipGoal" class="mini">Skip this goal</button>`;
    const notes = (this.d.mate && this.d.mate.history.slice(-2)) || [];
    if (notes.length) html += notes.map((n) => `<div class="ent dim"><small>Mara: “${n}”</small></div>`).join('');
    const quests = this.sec('quests') ? ['', () => {}] : this.partQuests();
    if (!this.sec('quests')) {   // deliveries, passengers and commissions: one list
      html += h3('Errands');
      const way = (x, z) => bearingName(x - ship.pos.x, z - ship.pos.z);   // which way only, never how far (owner, 2026-11-20: the direction was said once and then lost)
      const j = state.job, pg = state.passenger, far = (x, z) => { const dx = x - ship.pos.x, dz = z - ship.pos.z; return `${bearingName(dx, dz)} · ${this.d.eta ? this.d.eta(Math.hypot(dx, dz)) : Math.round(Math.hypot(dx, dz))}`; };
      if (j) html += ent(`${pxi('letter')} ${j.item}`, `to ${j.toName} · ${way(j.x, j.z)}${j.due != null ? ` · by ${dueClock(j.due)}` : ''}`, `${j.reward}g`, '', trackBtn(state, 'job') + '<button class="mini" data-drop="job">Give it up</button>');
      if (pg) html += ent(`${pxi('talk')} ${pg.name}`, `to ${pg.toName} · ${way(pg.x, pg.z)}`, `${pg.reward}g`, '', trackBtn(state, 'passenger') + '<button class="mini" data-drop="passenger">Give it up</button>');
      for (const q of state.quests) {
        const need = questNeed(q), have = questProgress(q, state), done = have >= need;
        let where = `for ${q.giverName}`;
        if (q.type === 'crates' && !done) where = `search ${far(q.center.x, q.center.z)}`;
        html += `<div class="ent ${done ? 'cur' : ''}"><b>${questIcon(q)} ${questTitle(q, dread)}</b><span class="r">${q.reward}g</span><small>${where}${done ? ' · ready to hand in' : ''} · ${have}/${need}</small><div class="acts">${trackBtn(state, q.id)}</div></div>`;
      }
      if (!j && !pg && !state.quests.length) html += ent('Nothing else', 'Harbour boards post deliveries, passages and errands.', '', 'dim');
    }
    { // promises: the residents' stories under way (harbourlife.js), one line each
      const P = life.promises(state), wayTo = (id) => { if (!id) return ''; const [cx, cz] = id.split(',').map(Number), d = this.d.world.desc(cx, cz); return d ? ` · ${bearingName(d.x - ship.pos.x, d.z - ship.pos.z)}` : ''; };
      if (P.length) html += h3('Promises') + P.map((p) => ent(`${pxi('ribbon')} ${p.who}`, `to ${p.to}${p.need ? ' ' + p.need : ''}${wayTo(p.toId)}${p.soon ? ' · not before tomorrow' : ''}${p.carry ? `<br>${p.carry}` : ''}`, '', '', trackBtn(state, 'p:' + p.key))).join('');
    }
    html += partYard(h3, ent);   // the part you noted at a shipwright (ui/yardcards.js)
    const riddles = this.sec('riddles') ? ['', () => {}] : this.partRiddles();
    if (riddles[0]) html += riddles[0].replace('<h3>', '<h3 class="brk">');
    const open = SIDE_GOALS.filter((x) => !g.side[x.id]);
    if (open.length && !this.sec('quests')) html += h3('If you like') + open.map((x) => ent(`${pxi('open')} ${x.title}`, x.text, `${x.reward}g`)).join('');
    { const rb = this.d.rebuildLog ? this.d.rebuildLog() : []; if (rb.length) html += h3('Still broken') + rb.map((x) => ent(`${pxi('crate')} ${x.name}, ${x.place}`, x.needs)).join(''); }   // the harbours you have seen (systems/rebuild.js)
    html += h3('Done');
    const doneMain = MAIN_GOALS.slice(0, g.i), doneSide = SIDE_GOALS.filter((x) => g.side[x.id]), hist = state.jobHistory || [];
    html += [...doneMain].reverse().map((m) => ent(`${pxi('check')} ${m.title}`, m.where || '', m.reward ? `${m.reward}g` : '', 'done')).join('');   // all of them (the friend could not look back at finished ones)
    html += doneSide.map((x) => ent(`${pxi('check')} ${x.title}`, '', `${x.reward}g`, 'done')).join('');
    html += hist.slice().reverse().map((h) => ent(`${pxi('check')} ${h.item}`, `to ${h.to}`, `+${h.reward}g`, 'done')).join('');
    if (!doneMain.length && !doneSide.length && !hist.length) html += ent('Nothing yet', '', '', 'dim');
    this.compose([[html, () => {
      const b = document.getElementById('skipGoal'); if (b) b.addEventListener('click', () => { this.d.skipGoal(); this.render(); });
      const c = document.getElementById('slipChart'); if (c) c.addEventListener('click', () => this.open('map'));
    }], ['', quests[1]], ['', riddles[1]]]);
  }

  /** the Ship's book: what you have. Journal, ship and standing, each printed once the story has reached it */
  renderBook() {
    const parts = [];
    parts.push([`<div class="dateline">${WEEK[weekday()]} · day ${this.d.state.dayN + 1}</div>`, () => {}]);   // the day, written in the book (owner 2026-11-18)
    if (!this.sec('journal')) parts.push(this.partJournal());
    if (!this.sec('ship')) { const p = this.partShip(); parts.push([p[0].replace('<h3>', '<h3 class="brk">'), p[1]]); }
    if (!this.sec('standing')) { const p = this.partStanding(); parts.push([p[0].replace('<h3>', '<h3 class="brk">'), p[1]]); }
    { const cr = partCrew(h3, ent); if (cr) parts.push([cr[0].replace('<h3>', '<h3 class="brk">'), cr[1]]); }   // crew and stores (systems/voyage.js)
    { const sl = partSeaLife(h3); if (sl) parts.push([sl[0].replace('<h3>', '<h3 class="brk">'), sl[1]]); }   // seen at sea (systems/sealog.js)
    { const pb = partPierBook(h3); if (pb) parts.push([pb[0].replace('<h3>', '<h3 class="brk">'), pb[1]]); }   // the quays: each market's shelf, sketched (systems/pierbook.js)
    { const gh = partGhosts(h3); if (gh) parts.push([gh[0].replace('<h3>', '<h3 class="brk">'), gh[1]]); }   // the ghost ships, once one has been seen (ghostships.js)
    { const st = this.d.state.stats; parts.push([h3('Voyage') + ent(`${Math.round(st.dist)} sailed`, `${st.fish} fish · ${st.treasures} treasures · ${st.wrecks} wrecks · ${st.sunk} raiders · ${st.deliveries} deliveries`), () => {}]); }
    this.compose(parts);
  }

  /** the buttons on the errands list */
  partQuests() {
    const { state } = this.d;
    return ['', () => {
    this.body.querySelectorAll('[data-drop]').forEach((x) => x.addEventListener('click', () => { if (x.dataset.drop === 'job' && state.job) mark(state.job.fromRegion, -2); state[x.dataset.drop] = null;   // a delivery given up: its water remembers (systems/standing.js)
      if (state.tracked === x.dataset.drop) state.tracked = null; this.d.retrack(); this.render(); }));
    this.body.querySelectorAll('[data-track]').forEach((x) => x.addEventListener('click', () => { state.tracked = x.dataset.track; this.d.retrack(); this.render(); }));
    }];
  }

  // ------------------------------------------------------------ riddles: only the open ones. A solved riddle moves to the Journal.
  partRiddles() {
    const { state, world, ship } = this.d;
    const open = Object.keys(state.riddles).filter((id) => !state.dug.has(id));
    let html = h3('Riddles');
    if (!open.length) html += '<div class="riddle dim"><i>None open.</i><small>Sail up to a treasure isle and press E to study the arch: it names the shore where the chest is buried.</small></div>';
    for (const id of open) {
      const [cx, cz] = id.split(',').map(Number), d = world.desc(cx, cz);
      const known = !!(d && (state.rumoured[id] || state.discovered[id])), where = known ? (() => { const dx = d.x - ship.pos.x, dz = d.z - ship.pos.z; return `${bearingName(dx, dz)} · ${this.d.eta ? this.d.eta(Math.hypot(dx, dz)) : Math.round(Math.hypot(dx, dz))}`; })() : '';
      let half = '';
      const pid = state.halves && state.halves[id];
      if (pid) { const [px, pz] = pid.split(',').map(Number), pd = world.desc(px, pz); half = `<small class="half">Only half a riddle. The other half is written on another arch${pd ? `, ${bearingName(pd.x - ship.pos.x, pd.z - ship.pos.z)} of here, about ${Math.round(Math.hypot(pd.x - ship.pos.x, pd.z - ship.pos.z))} fathoms` : ''}.</small>`; }
      const frag = state.frags && state.frags[id] ? `<small class="half">Scratched on the back: \u201c${state.frags[id]}\u201d (it belongs to another riddle)</small>` : '';
      html += `<div class="riddle"><b>${known ? d.name : 'A riddle with no address'}</b>${pid ? ' <span class="halfmark" title="only half a riddle">1/2</span>' : ''}${state.frags && state.frags[id] ? ' <span class="halfmark" title="carries the end of another riddle">+</span>' : ''}<p>\u201c${state.riddles[id]}\u201d</p>${half}${frag}${where ? `<small>${where}</small>` : ''}<button class="mini" data-pencil="${id}">Pencil on the map</button></div>`;
    }
    const rums = Object.values(state.rumoured).filter((r) => !r.found);
    if (rums.length) { html += h3('Rumours'); const pins = (state.story && state.story.pins) || []; for (const [i, r] of rums.entries()) { const dx = r.x - ship.pos.x, dz = r.z - ship.pos.z, on = pins.some((q) => q.on && q.x === r.x && q.z === r.z);
      html += ent(r.name, `${bearingName(dx, dz)} \u00b7 ${this.d.eta ? this.d.eta(Math.hypot(dx, dz)) : Math.round(Math.hypot(dx, dz))} \u00b7 ${r.source || ''}`, '?', '', on ? '<small class="tracked">&gt; pinned</small>' : `<button class="mini" data-rpin="${i}">Pin</button>`); } }   // item 5: a rumour pinned to the HUD
    return [html, () => {
    this.body.querySelectorAll('[data-rpin]').forEach((x) => x.addEventListener('click', () => { const r = rums[+x.dataset.rpin]; if (!r) return; const st = state.story, pins = st.pins || (st.pins = []);
      for (const q of pins) q.on = false; pins.push({ x: r.x, z: r.z, on: true, label: r.name }); if (pins.length > 6) pins.shift(); this.render(); }));
    this.body.querySelectorAll('[data-pencil]').forEach((x) => x.addEventListener('click', () => { this._fromBoard = true; this.pencil = 'r:' + x.dataset.pencil; this.open('map'); this._fromBoard = false; }));
    }];
  }

  /** the catch book (2026-11-13): a card per species with its portrait (fishart.js). Caught: the picture, the price, how many, the best,
   *  where and when. Only heard of at the quay: its shadow and what you were told. Never met: a faint shadow and "? ? ?". The dark ones
   *  get a card only once caught, and the Colour's catch has no name. */
  fishLogHtml(state) {
    const bright = FISH.filter((f) => !f.dark), seen = (f) => state.fishLog[f.id] || (state.fishHeard && state.fishHeard[f.id]);
    const got = bright.filter((f) => state.fishLog[f.id]).length;
    const top = (o) => Object.entries(o || {}).sort((a, b) => b[1] - a[1]).slice(0, 2).map((e) => e[0]).join(' and ');
    const card = (id, name, lines, price, cls, img) => `<div class="fcard ${cls}"><img src="${img}" alt=""><b>${name}</b>${price ? `<span class="r">${price}</span>` : ''}${lines.map((l) => `<small>${l}</small>`).join('')}</div>`;
    let html = h3(`Catch book ${got}/${bright.length}`) + '<div class="fishgrid">';
    for (const f of FISH) {
      const l = state.fishLog[f.id], told = state.fishHeard && state.fishHeard[f.id];
      if (f.dark && !l) continue;
      const lines = [];
      if (l) lines.push(`Caught ${l.count}x, best ${l.best}kg`), (l.where || l.when) && lines.push(`${l.where ? top(l.where) : ''}${l.where && l.when ? ', ' : ''}${l.when ? top(l.when) : ''}`);
      if (told && HABITAT[f.id]) lines.push(`Told: ${HABITAT[f.id].text}`);
      if (l) html += card(f.id, f.name, lines, `${f.price}g/kg`, f.dark ? 'dk' : '', fishArt(f.id));
      else if (seen(f)) html += card(f.id, f.name, lines, `${f.price}g/kg`, 'heard', fishShadow(f.id));
      else html += card(f.id, '? ? ?', [], '', 'unknown', fishShadow(f.id));
    }
    { const l = state.fishLog.bright; if (l) html += card('bright', '? ? ? (no name)', [`Caught ${l.count}x, best ${l.best}kg`, 'the water was the wrong shade'], '', 'dk', fishArt('bright')); }
    html += '</div>';
    if (got < bright.length) html += ent('', got || Object.keys(state.fishHeard || {}).length ? 'Nobody has said where the rest bite. Try other waters and other hours, and ask at the quay.' : 'Slow down and press C at sea. Ask the fishers at a harbour quay where things bite.', '', 'dim');
    return html;
  }

  partJournal() {
    const { state } = this.d, dread = this.d.dread();
    const isl = Object.entries(state.discovered).map(([id, v]) => { const [cx, cz] = id.split(',').map(Number), d = this.d.world && this.d.world.desc(cx, cz); return d ? { ...v, name: d.name, type: d.type } : v; });   // the world's own name and kind: a save made before a place was named still reads right (RULES 31)
    const types = { harbour: 'Harbours', treasure: 'Treasure isles', jungle: 'Jungles', rocky: 'Rocks', sandbar: 'Sandbars', volcano: 'Volcanoes', atoll: 'Atolls', mangrove: 'Mangroves' };
    // letters and bottles first: Perrin's notes are what Mara sends you here for
    let html = h3(`Letters and bottles (${state.notes.length})`);
    {   // the same line found again is one entry with a count, newest first (2026-11-13: echoing notes)
      const by = new Map(); for (const n of state.notes) { const k = n.text, o = by.get(k); by.delete(k); by.set(k, { n, c: (o ? o.c : 0) + 1 }); }
      const list = [...by.values()].reverse();
      // grouped by the water they were taken down in (owner, 2026-11-19, item 3), the water with the newest note first; a note from
      // before the book kept its water goes under "Earlier". Never grouped by what it means: the book does not explain.
      const groups = new Map(); for (const e of list) { const w = e.n.w || ''; if (!groups.has(w)) groups.set(w, []); groups.get(w).push(e); }
      const row = ({ n, c }) => `<div class="ent ${n.dark ? 'dk' : ''}"><small>“${n.text}”${c > 1 ? ` <span class="r">×${c}</span>` : ''}</small></div>`;
      html += list.length ? [...groups.entries()].map(([w, es]) => `<div class="ent waterhead"><b>${WATER_NAMES[w] || WATER_NAMES['']}</b></div>` + es.map(row).join('')).join('') : ent('None yet', '', '', 'dim');
    }
    if (isOpen(state, 'know', 'tally') && state.hut && state.hut.rolls.length) {   // the bells have been counted: the throws, as tick marks
      html += h3('Counted') + state.hut.rolls.slice(-8).map((r) => ent(`Day ${r.day}`, `${'|||| '.repeat(Math.floor(r.n / 5))}${'|'.repeat(r.n % 5)}`)).join('');
    }
    html += h3(`Charted (${isl.length})`);
    for (const [t, label] of Object.entries(types)) { const l = isl.filter((i) => i.type === t); if (l.length) html += ent(`${label} · ${l.length}`, l.slice(0, 6).map((i) => i.name).join(', ') + (l.length > 6 ? '…' : '')); }
    if (!isl.length) html += ent('Nothing yet', '', '', 'dim');
    html += this.fishLogHtml(state);
    const fruits = Object.entries(state.fruit).filter(([, n]) => n > 0);
    html += h3('Hold') + ent('Fish', state.catch.length ? `${state.catch.length} to sell` : 'none') + ent('Fruit', fruits.length ? fruits.map(([f, n]) => `${n} ${fruitName(f, dread)}`).join(', ') : 'none');
    html += h3(`Treasures (${state.loot.length})`);
    html += state.loot.length ? state.loot.slice(-6).reverse().map((l) => ent(l.name, '', `${l.value}g`, l.dark ? 'dk' : '')).join('') + more(state.loot, 6) : ent('None yet', '', '', 'dim');
    const solved = Object.keys(state.riddles).filter((id) => state.dug.has(id));
    if (solved.length) { html += h3(`Solved riddles (${solved.length})`); for (const id of solved) { const [cx, cz] = id.split(',').map(Number), d = this.d.world.desc(cx, cz); html += ent(d ? d.name : 'A treasure isle', `\u201c${state.riddles[id]}\u201d`, pxi('check'), 'done'); } }
    return [html, () => {
    }];
  }

  partShip() {
    const { state, ship } = this.d;
    let html = h3('The Merry Gull') + ent(`${state.gold} gold`, `hull ${Math.max(0, Math.ceil(state.hp))} of ${ship.mods.maxHp} planks · ${state.ammo} cannonballs`);
    html += h3('Fittings') + UPGRADES.map((u) => { const lv = state.upgrades[u.id]; return ent(u.name, lv ? u.text[lv - 1].split(':')[0] : 'stock', `<span class="pips">${pxi('pip').repeat(lv)}${pxi('nopip').repeat(MAX_LEVEL - lv)}</span>`); }).join('');
    html += h3('Aboard') + ent('Mara, first mate', `${this.d.mood ? this.d.mood() : 'steady'}`) + volunteers().map((v) => ent(v.name, 'for Haven Hesk', '', 'dim')).join('') + (state.crew || []).map((c) => ent(`${c.name}, ${c.look}`, TRAITS[c.trait] ? `${TRAITS[c.trait].name}: ${TRAITS[c.trait].text}` : '')).join('');
    if (settledAll().length) html += h3('Settled at Haven Hesk') + settledAll().map((id) => ent(`${HANDS[id].name}, ${HANDS[id].job}`, HANDS[id].text)).join('');
    html += h3('Looks') + GROUPS.map(([g, label, list]) => ent(label, byId(list, state.custom[g]).name)).join('');
    const b = state.buffs || {}, act = [];
    if (b.speed > 0) act.push(['Fresh supplies', `${Math.ceil(b.speed)}s`]);
    if (b.dig > 0) act.push(['Rum rations', `${Math.ceil(b.dig)}s`]);
    html += h3('Active') + (act.length ? act.map(([a, t]) => ent(a, '', t)).join('') : ent('Nothing', '', '', 'dim'));
    return [html, () => {
    }];
  }

  partStanding() {
    const { state, world, seed } = this.d;
    const secs = {};
    const harbours = Object.entries(state.rep).map(([id, r]) => {
      const [cx, cz] = id.split(',').map(Number), d = world.desc(cx, cz);
      if (!d) return null;
      const sec = sectorInfo(...sectorCoord(d.x, d.z), seed), lvl = friendLevel(r);
      secs[sec.id] = (secs[sec.id] || 0) + lvl;
      return { name: d.name, lvl };
    }).filter(Boolean);
    let html = h3('Sectors');
    const seen = (state.sectorsSeen || []).map((id) => { const [sx, sz] = id.split(',').map(Number); return sectorInfo(sx, sz, seed); });
    html += seen.length ? seen.map((s) => ent(`<span class="fac" style="background:${s.faction.color}"></span> ${s.name}`, s.faction.name, stars(Math.min(3, secs[s.id] || 0)))).join('') : ent('Unseen', '', '', 'dim');
    html += h3('Harbours') + (harbours.length ? harbours.map((h) => ent(h.name, '', stars(h.lvl))).join('') : ent('Nobody knows you yet', 'Visit and deliver.', '', 'dim'));
    { const lines = markLines(state.story && state.story.marks); if (lines.length) html += h3('What is said of you') + lines.map((t) => ent(t, '', '', 'dk')).join(''); }
    { const ks = (state.story && state.story.keeps) || []; if (ks.length) html += h3('Keepsakes') + ks.map((k) => ent(k.name, k.text, '', 'dk')).join(''); }
    return [html, () => {
    }];
  }

  // ------------------------------------------------------------ map
  renderMap() { renderChart(this); }   // the sea chart lives in chart.js

  drawMap() { drawChart(this); }
}
