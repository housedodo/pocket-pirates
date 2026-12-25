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
import { sideOpen, partSide } from './systems/sidelog.js';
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
export const WATER_NAMES = { home: 'Home Sound', crown: 'Crown water', free: 'The Free Cays', reef: 'Reef water', lantern: 'Lantern water', drowned: 'The Drowned water', '': 'Earlier' };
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
    let html = `<div class="purse">${pxi('coin')} <b>${state.gold}</b></div>` + h3('The voyage');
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
    { // the side stories you have met (systems/sidelog.js) and the residents' stories under way (harbourlife.js), one line each: apart from the voyage
      const P = life.promises(state), O = sideOpen(), wayTo = (id) => { if (!id) return ''; const [cx, cz] = id.split(',').map(Number), d = this.d.world.desc(cx, cz); return d ? ` · ${bearingName(d.x - ship.pos.x, d.z - ship.pos.z)}` : ''; };
      if (P.length || O.length) html += h3("Other people's business") + O.map((s) => ent(s.name, s.text)).join('') + P.map((p) => ent(`${pxi('ribbon')} ${p.who}`, `to ${p.to}${p.need ? ' ' + p.need : ''}${wayTo(p.toId)}${p.soon ? ' · not before tomorrow' : ''}${p.carry ? `<br>${p.carry}` : ''}`, '', '', trackBtn(state, 'p:' + p.key))).join('');
    }
    html += partYard(h3, ent);   // the part you noted at a shipwright (ui/yardcards.js)
    const riddles = this.sec('riddles') ? ['', () => {}] : this.partRiddles();
    if (riddles[0]) html += riddles[0].replace('<h3>', '<h3 class="brk">');
    const open = SIDE_GOALS.filter((x) => !g.side[x.id]);
    if (open.length && !this.sec('quests')) html += h3('If you like') + open.map((x) => ent(`${pxi('open')} ${x.title}`, x.text, `${x.reward}g`)).join('');
    { const rb = this.d.rebuildLog ? this.d.rebuildLog() : []; if (rb.length) html += h3('Still broken') + rb.map((x) => ent(`${pxi('crate')} ${x.name}, ${x.place}`, x.needs)).join(''); }   // the harbours you have seen (systems/rebuild.js)
    html += h3('Done');
    const doneMain = MAIN_GOALS.slice(0, g.i), doneSide = SIDE_GOALS.filter((x) => g.side[x.id]), hist = state.jobHistory || [];
    html += [...doneMain].reverse().map((m) => ent(`${pxi('check')} ${m.title}`, typeof m.where === 'string' ? m.where : '', m.reward ? `${m.reward}g` : '', 'done')).join('');   // all of them (the friend could not look back at finished ones)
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
    { const sd = partSide(h3, ent); if (sd) parts.push([sd[0].replace('<h3>', '<h3 class="brk">'), sd[1]]); }   // the side stories met (systems/sidelog.js)
    { const pb = partPierBook(h3); if (pb) parts.push([pb[0].replace('<h3>', '<h3 class="brk">'), pb[1]]); }   // the quays: each market's shelf, sketched (systems/pierbook.js)
    { const gh = partGhosts(h3); if (gh) parts.push([gh[0].replace('<h3>', '<h3 class="brk">'), gh[1]]); }   // the ghost ships, once one has been seen (ghostships.js)
    { const st = this.d.state.stats; parts.push([h3('Voyage') + ent(`${Math.round(st.dist)} sailed`, `${st.fish} fish · ${st.treasures} treasures · ${st.wrecks} wrecks · ${st.sunk} raiders · ${st.deliveries} deliveries`), () => {}]); }
    this.compose(parts);
  }

  partQuests() {
    const { state, ship } = this.d, dread = this.d.dread();
    let html = h3('Delivery');
    const j = state.job;
    if (j) {
      const dx = j.x - ship.pos.x, dz = j.z - ship.pos.z;
      html += ent(`${pxi('letter')} ${j.item}`, `to ${j.toName} · ${Math.round(Math.hypot(dx, dz))} ${bearingName(dx, dz)}`, `${j.reward}g`, '', trackBtn(state, 'job') + '<button class="mini" data-drop="job">Give it up</button>');
    } else html += ent('No delivery', 'Take one at a harbour job board.', '', 'dim');
    const pg = state.passenger;
    if (pg) { const dx = pg.x - ship.pos.x, dz = pg.z - ship.pos.z; html += h3('Passenger') + ent(`${pxi('talk')} ${pg.name}`, `to ${pg.toName} · ${Math.round(Math.hypot(dx, dz))} ${bearingName(dx, dz)}`, `${pg.reward}g`, '', trackBtn(state, 'passenger') + '<button class="mini" data-drop="passenger">Give it up</button>'); }
    html += h3(`Commissions (${state.quests.length}/3)`);
    if (!state.quests.length) html += ent('None taken', 'Harbour boards post errands: fish, fruit, crates, raiders…', '', 'dim');
    for (const q of state.quests) {
      const need = questNeed(q), have = questProgress(q, state), done = have >= need;
      let where = `for ${q.giverName}`;
      if (q.type === 'crates' && !done) { const dx = q.center.x - ship.pos.x, dz = q.center.z - ship.pos.z; where = `search ${bearingName(dx, dz)}, ~${Math.round(Math.hypot(dx, dz))}`; }
      html += `<div class="ent ${done ? 'cur' : ''}"><b>${questIcon(q)} ${questTitle(q, dread)}</b><span class="r">${q.reward}g</span><small>${where}${done ? ' · ready to hand in' : ''}</small><i class="pbar"><b style="width:${Math.round((have / need) * 100)}%"></b></i><small>${have}/${need}</small>${trackBtn(state, q.id)}</div>`;
    }
    const hist = state.jobHistory || [];
    html += '<h3 class="brk">Done</h3>' + (hist.length ? hist.slice(-4).reverse().map((h) => ent(h.item, `to ${h.to}`, `+${h.reward}g`)).join('') : ent('Nothing yet', '', '', 'dim'));
    return [html, () => {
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

  /** a spot at sea in words: which side of the nearest island on the chart, then the way there from the ship */
  spotOf(p) {
    const { state, ship, world } = this.d; let best = null, bd = Infinity;
    for (const id of Object.keys(state.discovered)) { const [cx, cz] = id.split(',').map(Number), d = world.desc(cx, cz); if (!d) continue; const q = Math.hypot(p.x - d.x, p.z - d.z); if (q < bd) { bd = q; best = d; } }
    const dx = p.x - ship.pos.x, dz = p.z - ship.pos.z, R = Math.hypot(dx, dz);
    return `${best ? `${bearingName(p.x - best.x, p.z - best.z)} of ${best.name} · ` : ''}${R < 25 ? 'here' : `${bearingName(dx, dz)}, ${this.d.eta ? this.d.eta(R) : Math.round(R)}`}`;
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
      if (l && l.at) lines.push(`Last one: ${this.spotOf(l.at)}`);   // the same water has the same fish (fishgrounds.js)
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
    let html = h3('The Merry Gull') + ent(`${state.gold} gold`, `hull ${Math.max(0, Math.ceil(state.hp / ship.mods.maxHp * 5 - 0.001))} of 5 planks · ${state.ammo} cannonballs`);
    html += h3('Fittings') + UPGRADES.map((u) => { const lv = state.upgrades[u.id]; return ent(u.name, lv ? u.text[lv - 1].split(':')[0] : 'stock', `<span class="pips">${pxi('pip').repeat(lv)}${pxi('nopip').repeat(MAX_LEVEL - lv)}</span>`); }).join('');
    html += h3('Aboard') + ent('Mara, first mate', `${this.d.mood ? this.d.mood() : 'steady'}`) + volunteers().map((v) => ent(v.name, 'for Haven Hesk', '', 'dim')).join('') + (state.crew || []).map((c) => ent(`${c.name}, ${c.look}`, `${TRAITS[c.trait].name}: ${TRAITS[c.trait].text}`)).join('');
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

  parchment() {
    if (this.parch) return this.parch;
    const cv = document.createElement('canvas'); cv.width = W; cv.height = H;
    const c = cv.getContext('2d'), r = mulberry32(55), sk = sketcher(c, 9);
    c.fillStyle = '#e2cd9a'; c.fillRect(0, 0, W, H);
    for (let i = 0; i < 180; i++) { c.fillStyle = `rgba(${r() > 0.5 ? '140,100,50' : '255,245,210'},${0.03 + r() * 0.06})`; c.beginPath(); c.ellipse(r() * W, r() * H, 20 + r() * 90, 14 + r() * 60, r() * 3, 0, 7); c.fill(); }
    for (let i = 0; i < 900; i++) { c.fillStyle = `rgba(110,75,35,${r() * 0.14})`; c.fillRect(r() * W, r() * H, 1 + r() * 3, 1); }   // fibres
    // water stains with dark tide-lines
    for (let i = 0; i < 4; i++) {
      const x = r() * W, y = r() * H, rr = 30 + r() * 70, pts = circ(x, y, rr, 16).map(([px, py]) => [px + (r() - 0.5) * rr * 0.4, py + (r() - 0.5) * rr * 0.4]);
      sk.wash(pts, 'rgba(150,105,50,1)', 0.07, 6); sk.line(pts, { col: 'rgba(120,75,30,1)', w: 1.6, alpha: 0.35, amp: 3, passes: 1 });
    }
    // a coffee-mug ring, half a ring next to it
    for (const [x, y, a0, a1] of [[W * 0.78, H * 0.22, 0, 6.2], [W * 0.84, H * 0.3, 2.2, 5.4]]) {
      c.strokeStyle = 'rgba(110,60,20,0.28)'; c.lineWidth = 4; c.beginPath(); c.arc(x, y, 34, a0, a1); c.stroke();
      c.lineWidth = 1.2; c.strokeStyle = 'rgba(90,45,15,0.3)'; c.beginPath(); c.arc(x, y, 36.5, a0, a1 - 0.6); c.stroke();
    }
    // fold creases: a dark valley with a rubbed, lighter ridge beside it
    for (const [x0, y0, x1, y1] of [[W / 2, 0, W / 2 + 6, H], [0, H / 2, W, H / 2 - 4]]) {
      for (const [col, off, w] of [['rgba(80,50,20,0.28)', 0, 1.4], ['rgba(255,248,225,0.35)', 2, 2.5], ['rgba(80,50,20,0.1)', -3, 4]]) {
        c.strokeStyle = col; c.lineWidth = w; c.beginPath();
        for (let k = 0; k <= 20; k++) { const t = k / 20, x = x0 + (x1 - x0) * t + (y0 === 0 ? off : 0) + (r() - 0.5), y = y0 + (y1 - y0) * t + (x0 === 0 ? off : 0) + (r() - 0.5); k ? c.lineTo(x, y) : c.moveTo(x, y); }
        c.stroke();
      }
    }
    // graphite smudges and erased scribbles
    for (let i = 0; i < 6; i++) {
      const x = r() * W, y = r() * H, g = c.createRadialGradient(x, y, 2, x, y, 30 + r() * 30);
      g.addColorStop(0, 'rgba(70,65,60,0.13)'); g.addColorStop(1, 'rgba(70,65,60,0)'); c.fillStyle = g; c.fillRect(x - 70, y - 70, 140, 140);
    }
    for (let i = 0; i < 5; i++) {
      const x = r() * W, y = r() * H, pts = Array.from({ length: 7 }, (_, k) => [x + k * 6 + r() * 4, y + (k % 2 ? 6 : -6) + r() * 3]);
      sk.line(pts, { closed: false, col: '#6a6460', w: 1, alpha: 0.25, passes: 1 });
    }
    // pencil notes somebody left
    const notes = ['calm here', 'fish?', '12 fathoms', 'x nothing', 'reef!', '40 + 15 = 55', 'ask Perrin', 'gulls', '?'];
    for (let i = 0; i < 7; i++) sk.text(notes[i % notes.length], 40 + r() * (W - 80), 30 + r() * (H - 60), { font: `italic ${10 + (r() * 3 | 0)}px Georgia, serif`, col: 'rgba(80,72,64,0.5)', halo: false });
    for (let i = 0; i < 3; i++) { const x = 60 + r() * (W - 120), y = 40 + r() * (H - 80); sk.line([[x, y], [x + 30 + r() * 40, y + (r() - 0.5) * 30]], { closed: false, col: '#6a6460', alpha: 0.35, w: 1, passes: 1 }); }
    // ink blots and spatter
    for (let i = 0; i < 3; i++) {
      const x = r() * W, y = r() * H, rr = 3 + r() * 6;
      sk.wash(circ(x, y, rr, 9).map(([px, py]) => [px + (r() - 0.5) * rr, py + (r() - 0.5) * rr]), '#2a1608', 0.65, 1);
      for (let k = 0; k < 6; k++) { c.fillStyle = 'rgba(42,22,8,0.5)'; c.beginPath(); c.arc(x + (r() - 0.5) * rr * 6, y + (r() - 0.5) * rr * 6, r() * 1.6, 0, 7); c.fill(); }
    }
    // worn, darkened edges and a dog-eared corner
    for (let i = 0; i < 260; i++) {
      const side = i % 4, t = r(), d = r() * r() * 26;
      const x = side === 0 ? t * W : side === 1 ? W - d : side === 2 ? t * W : d, y = side === 0 ? d : side === 1 ? t * H : side === 2 ? H - d : t * H;
      c.fillStyle = `rgba(90,55,20,${0.05 + r() * 0.08})`; c.beginPath(); c.arc(x, y, 3 + r() * 9, 0, 7); c.fill();
    }
    c.fillStyle = 'rgba(245,232,200,0.9)'; c.beginPath(); c.moveTo(W, H - 34); c.lineTo(W - 34, H); c.lineTo(W - 30, H - 30); c.closePath(); c.fill();
    c.strokeStyle = 'rgba(90,55,20,0.45)'; c.lineWidth = 1; c.stroke();
    this.parch = cv;
    return cv;
  }

  drawMap() { drawChart(this); }
  drawMapOld() {
    const { state, world, ship, seed } = this.d, c = this.c, v = this.view, sc = v.sc;
    if (!c) return;
    TEXTQ = [];
    c.setTransform(0.5, 0, 0, 0.5, 0, 0);   // drawn in 880x470 chart space onto a half-size canvas, shown pixelated
    const X = (wx) => W / 2 + (wx - v.cx) * sc, Z = (wz) => H / 2 + (wz - v.cz) * sc;
    c.drawImage(this.parchment(), 0, 0);

    const x0 = v.cx - W / 2 / sc, x1 = v.cx + W / 2 / sc, z0 = v.cz - H / 2 / sc, z1 = v.cz + H / 2 / sc;
    const [sx0, sz0] = sectorCoord(x0, z0), [sx1, sz1] = sectorCoord(x1, z1);
    const seen = new Set(state.sectorsSeen || []);
    c.lineWidth = 1.4; c.setLineDash([8, 6]);
    for (let sz = sz0; sz <= sz1; sz++) for (let sx = sx0; sx <= sx1; sx++) {
      const info = sectorInfo(sx, sz, seed), L = X(sx * SECTOR - SECTOR / 2), T = Z(sz * SECTOR - SECTOR / 2), S = SECTOR * sc;
      const sk = sketcher(c, hash2(sx, sz, 31));
      if (seen.has(info.id)) sk.wash(rectP(L + 4, T + 4, S - 8, S - 8), info.faction.color, 0.08, 6);
      c.setLineDash([6, 7]); sk.line(rectP(L, T, S, S), { col: '#4a2e18', w: 1.2, passes: 1, amp: 1.5, alpha: 0.5 }); c.setLineDash([]);
    }

    c.strokeStyle = 'rgba(60,110,130,0.35)'; c.lineWidth = 1.2;
    for (let gz = Math.floor(z0 / 70); gz <= z1 / 70; gz++) for (let gx = Math.floor(x0 / 70); gx <= x1 / 70; gx++) {
      const h = hash2(gx, gz, 77); if (h % 3 !== 0) continue;
      const px = X(gx * 70 + (h % 40)), pz = Z(gz * 70 + ((h >> 8) % 40));
      sketcher(c, h).line([[px - 7, pz], [px - 3.5, pz - 3], [px, pz], [px + 3.5, pz + 3], [px + 7, pz]], { closed: false, col: '#3c6e82', w: 1.1, passes: 1, amp: 0.6, alpha: 0.5 });
    }

    { // the fog wall: beyond it the chart is grey and unfinished
      const R = this.d.gate ? this.d.gate() : Infinity;
      if (R !== Infinity) {
        c.save(); c.beginPath(); c.rect(0, 0, W, H); c.moveTo(X(R), Z(0)); c.arc(X(0), Z(0), R * sc, 0, Math.PI * 2, true);
        c.fillStyle = 'rgba(110,104,96,0.42)'; c.fill('evenodd'); c.restore();
        sketcher(c, 4242).line(circ(X(0), Z(0), R * sc, 48), { col: '#6a6058', w: 2, amp: 2.5, passes: 2, alpha: 0.6 });
      }
    }
    const labels = [];
    const warp = this.d.abyss ? this.d.abyss.mapWarp() : null; // full dread: the chart draws itself
    let n = 0;
    for (const id of Object.keys(state.discovered)) {
      const [cx, cz] = id.split(',').map(Number), d = world.desc(cx, cz);
      if (!d) continue;
      let px = X(d.x), pz = Z(d.z);
      if (warp) {
        if (warp.since < n++ * 0.18) continue;
        const h = hash2(cx, cz, 9) % 100;
        px += Math.sin(warp.t * 0.35 + h) * 26; pz += Math.cos(warp.t * 0.27 + h * 1.7) * 20;
      }
      if (px < -60 || px > W + 60 || pz < -60 || pz > H + 60) continue;
      this.drawIsland(c, d, px, pz, sc, state);
      labels.push([warp && (hash2(cx, cz, Math.floor(warp.t / 3)) % 5 === 0) ? 'not here' : d.name, px, pz + d.r * sc * 1.15 + 11]);
    }
    if (warp) {
      for (const ph of warp.phantoms) {
        if (warp.since < 1.2) continue;
        const px = X(ph.x) + Math.sin(warp.t * 0.5) * 10, pz = Z(ph.z);
        c.globalAlpha = Math.min(1, (warp.since - 1.2) / 2);
        this.drawIsland(c, ph, px, pz, sc, state);
        labels.push([ph.name, px, pz + ph.r * sc * 1.15 + 11]);
        c.globalAlpha = 1;
      }
      if (warp.since > 2.5) {
        c.save(); c.translate(X(ship.pos.x), Z(ship.pos.z)); c.rotate(-0.25 + Math.sin(warp.t * 0.3) * 0.05);
        c.globalAlpha = Math.min(0.75, (warp.since - 2.5) / 3);
        c.font = '400 32px "DotGothic16", monospace'; c.fillStyle = '#7a1a3a'; c.textAlign = 'center';
        c.fillText('STILL HERE', 0, -60);   // E2 (2026-11-18): was TURN BACK
        c.strokeStyle = '#7a1a3a'; c.lineWidth = 3; c.beginPath(); c.ellipse(0, 0, 44, 20, 0, 0, 7); c.stroke();
        c.beginPath(); c.arc(0, 0, 9, 0, 7); c.fillStyle = '#7a1a3a'; c.fill();
        c.restore(); c.globalAlpha = 1;
      }
      if (!this.warpRaf) this.warpRaf = requestAnimationFrame(() => { this.warpRaf = 0; if (this.tab === 'map' && document.getElementById('chart').classList.contains('open')) this.drawMap(); });
    }
    c.font = '400 16px "DotGothic16", monospace'; c.textAlign = 'center';
    if (sc >= 1.1) for (const [name, lx, lz] of labels) sketcher(c, hash2(lx | 0, name.length, 5)).text(name, lx, lz);

    c.font = '400 32px "DotGothic16", monospace';
    for (let sz = sz0; sz <= sz1; sz++) for (let sx = sx0; sx <= sx1; sx++) {
      const info = sectorInfo(sx, sz, seed), cx = X(sx * SECTOR), cz = Z(sz * SECTOR - SECTOR / 2) + 22;
      const sk = sketcher(c, hash2(sx, sz, 8));
      if (!seen.has(info.id)) { sk.text('~ uncharted ~', cx, cz, { font: 'italic 700 17px Georgia, serif', col: 'rgba(74,46,24,0.3)', halo: false }); continue; }
      sk.text(info.name, cx, cz, { font: 'italic 700 17px Georgia, serif', col: 'rgba(74,46,24,0.75)', halo: false });
      sk.text(info.faction.name, cx, cz + 15, { font: 'italic 12px Georgia, serif', col: info.faction.color, halo: false });
    }

    for (const r of Object.values(state.rumoured)) {
      if (r.found) continue;
      const px = X(r.x), pz = Z(r.z);
      const sk = sketcher(c, hash2(r.x, r.z, 3));
      sk.line(circ(px, pz, 15, 10), { col: '#b02818', w: 1.5, amp: 1.6 });
      sk.text('?', px, pz + 6, { font: 'bold 18px Georgia, serif', col: '#b02818', halo: false });
    }
    for (const g of (state.board && state.board.guess) || []) {   // pencil circles: the player's own guesses
      const px = X(g.x), pz = Z(g.z), sk = sketcher(c, hash2(g.x | 0, g.z | 0, 6)), nth = state.board.guess.filter((o) => o.card === g.card).indexOf(g);
      c.setLineDash([6, 6]); sk.line(circ(px, pz, 26, 14), { col: '#3a3a7a', w: 1.4, amp: 1.8, passes: 1, alpha: nth ? 0.4 : 0.8 }); c.setLineDash([]);
    }
    for (const q of state.quests) if (q.type === 'crates') {
      const px = X(q.center.x), pz = Z(q.center.z);
      const sk = sketcher(c, hash2(q.center.x | 0, q.center.z | 0, 4));
      c.setLineDash([5, 5]); sk.line(circ(px, pz, 70 * sc, 18), { col: '#a06a10', w: 1.4, passes: 1, amp: 2.5 }); c.setLineDash([]);
      sk.wash(rectP(px - 7, pz - 6, 14, 12), '#8a5a30', 0.8, 0.8); sk.line(rectP(px - 7, pz - 6, 14, 12), { w: 1.2, amp: 1.1 });
      sk.line([[px - 7, pz - 6], [px + 7, pz + 6]], { closed: false, w: 0.9, passes: 1 });
    }
    { // currents you have ridden (or seen from Wick's gallery): dashed arrows along the lane
      const all = state.story && state.story.lm && state.story.lm.keeper !== undefined, rode = (state.story && state.story.lanes) || {};
      const arrow = (pts, seedN) => {
        const sk = sketcher(c, seedN); c.setLineDash([10, 8]); sk.line(pts, { closed: false, col: '#2a6a8a', w: 1.6, passes: 1, amp: 1.2, alpha: 0.75 }); c.setLineDash([]);
        const [a, b] = [pts[pts.length - 2], pts[pts.length - 1]], ang = Math.atan2(b[1] - a[1], b[0] - a[0]);
        sk.line([[b[0] - Math.cos(ang - 0.5) * 12, b[1] - Math.sin(ang - 0.5) * 12], b, [b[0] - Math.cos(ang + 0.5) * 12, b[1] - Math.sin(ang + 0.5) * 12]], { closed: false, col: '#2a6a8a', w: 1.6, passes: 1, amp: 0.6 });
      };
      for (const L of LANES) if (all || rode[L.name]) arrow([[X(L.a[0]), Z(L.a[1])], [X((L.a[0] + L.b[0]) / 2), Z((L.a[1] + L.b[1]) / 2)], [X(L.b[0]), Z(L.b[1])]], L.a[0] | 0);
      if (ROUND && (all || rode[ROUND.name])) for (let q = 0; q < 4; q++) { const pts = []; for (let k = 0; k <= 6; k++) { const a = (q / 4 + k / 6 * 0.2) * Math.PI * 2; pts.push([X(ROUND.x + Math.cos(a) * ROUND.R), Z(ROUND.z + Math.sin(a) * ROUND.R)]); } arrow(pts, 90 + q); }
    }
    for (const [i, q] of ((state.story && state.story.pins) || []).entries()) {   // your pins
      const px = X(q.x), pz = Z(q.z), sk = sketcher(c, 300 + i);
      sk.line(circ(px, pz, 5, 8), { w: 1.2, amp: 0.5 });
      sk.line([[px, pz], [px + 6, pz - 26]], { closed: false, w: 2, passes: 1 });
      sk.wash(circ(px + 6, pz - 31, 9, 10), q.on ? '#c02818' : '#7a5a8a', 0.95, 0.5); sk.line(circ(px + 6, pz - 31, 9, 10), { w: 1.4, amp: 0.6 });
    }
    if (state.job) {
      const px = X(state.job.x), pz = Z(state.job.z), sk = sketcher(c, 77);
      sk.line([[px, pz], [px, pz - 24]], { closed: false, w: 1.6 });
      sk.wash([[px, pz - 24], [px + 15, pz - 18], [px, pz - 12]], '#d07010', 0.85, 0.8); sk.line([[px, pz - 24], [px + 15, pz - 18], [px, pz - 12]], { w: 1.2, amp: 1.1 });
    }

    c.save(); c.translate(X(ship.pos.x), Z(ship.pos.z));
    { const sk = sketcher(c, 13); sk.wash(circ(0, 0, 24, 12), '#ffe060', 0.45, 0.3); sk.line(circ(0, 0, 24, 12), { w: 2.4, amp: 1, col: '#b02818' }); } // you are here
    c.rotate(ship.heading); c.scale(1.7, 1.7);
    { const sk = sketcher(c, 12), hull = [[0, -11], [6, 4], [3, 9], [-3, 9], [-6, 4]], sail = [[0, -8], [8, 2], [0, 2]];
      sk.wash(hull, '#8a4a26', 0.9, 0.5); sk.line(hull, { w: 1.4, amp: 0.6 }); sk.wash(sail, '#fff4d8', 0.95, 0.4); sk.line(sail, { w: 1.1, amp: 0.5 }); }
    c.restore();

    { // a hand-drawn compass rose
      const sk = sketcher(c, 21), cx = 70, cy = H - 70;
      sk.line(circ(cx, cy, 30, 14), { w: 1, passes: 2, amp: 1.2, alpha: 0.7 });
      for (let i = 0; i < 8; i++) {
        const a = (i / 8) * Math.PI * 2 - Math.PI / 2, L = i % 2 ? 22 : 42, side = a + 0.25;
        const tip = [cx + Math.cos(a) * L, cy + Math.sin(a) * L], s1 = [cx + Math.cos(side) * 6, cy + Math.sin(side) * 6];
        if (i % 2 === 0) sk.wash([[cx, cy], s1, tip], '#4a2e18', 0.75, 0.6);
        sk.line([[cx, cy], s1, tip], { w: 1.1, amp: 0.7 });
      }
      sk.text('N', cx, cy - 48, { font: 'bold 15px Georgia, serif', halo: false });
    }

    const g = c.createRadialGradient(W / 2, H / 2, H * 0.42, W / 2, H / 2, H * 0.9);
    g.addColorStop(0, 'rgba(70,40,15,0)'); g.addColorStop(1, 'rgba(70,40,15,0.5)');
    c.fillStyle = g; c.fillRect(0, 0, W, H);
    { const sk = sketcher(c, 3); sk.line(rectP(8, 8, W - 16, H - 16), { w: 3, amp: 1.4 }); }
    c.setTransform(1, 0, 0, 1, 0, 0);
    pixelate(c, W / 2, H / 2);
    const tq = TEXTQ; TEXTQ = null;
    const tc = document.getElementById('mapTxt'), t = tc && tc.getContext('2d');
    if (t) {
      t.clearRect(0, 0, W, H);
      for (const q of tq) {
        t.save(); t.translate(Math.round(q.x), Math.round(q.y)); t.rotate(q.rot); t.font = q.font; t.textAlign = 'center';
        if (q.halo) { t.strokeStyle = 'rgba(226,208,160,0.95)'; t.lineWidth = 5; t.lineJoin = 'miter'; t.strokeText(q.str, 0, 0); }
        t.globalAlpha = q.a; t.fillStyle = q.col; t.fillText(q.str, 0, 0); t.restore();
      }
    }
  }

  drawIsland(c, d, px, pz, sc, state) {
    // low-poly: a handful of rough corners, each facet a flat shade (lit from the top-left)
    const N = 8, base = LAND[d.type] || '#ecd69c', sk = sketcher(c, d.seed * 7 + 1);
    const pts = [], inner = [];
    for (let i = 0; i < N; i++) {
      const th = (i / N) * Math.PI * 2 + sk.j(0.2), r = shoreR(d, th) * sc * (0.9 + sk.r() * 0.2);
      pts.push([px + Math.cos(th) * r, pz + Math.sin(th) * r]);
      inner.push([px + Math.cos(th + 0.3) * r * 0.5, pz + Math.sin(th + 0.3) * r * 0.5]);
    }
    const ring = (k) => pts.map((p) => [px + (p[0] - px) * k, pz + (p[1] - pz) * k]);
    c.setLineDash([10, 10]); sk.line(ring(1.4), { col: '#3a6a78', w: 1.4, alpha: 0.45 }); c.setLineDash([]);   // coastal ripple
    const top = [px + sk.j(3 * sc), pz - 2 * sc + sk.j(3 * sc)];
    const fan = (P, col) => P.forEach((p, i) => {
      const q = P[(i + 1) % P.length], mid = Math.atan2((p[1] + q[1]) / 2 - pz, (p[0] + q[0]) / 2 - px);
      c.fillStyle = shade(col, 0.82 + 0.26 * Math.max(0, -Math.cos(mid + 0.8)) + sk.j(0.04));
      c.beginPath(); c.moveTo(top[0], top[1]); c.lineTo(p[0], p[1]); c.lineTo(q[0], q[1]); c.closePath(); c.fill();
      c.strokeStyle = c.fillStyle; c.lineWidth = 2; c.stroke();
    });
    fan(pts, base);
    if (d.type === 'jungle' || d.type === 'rocky' || d.type === 'treasure') fan(inner, d.type === 'rocky' ? '#9a9486' : '#6aa456');
    if (d.type === 'atoll') fan(inner, '#6ac8c8');
    if (d.type === 'volcano') fan(inner.map((p) => [px + (p[0] - px) * 0.45, pz + (p[1] - pz) * 0.45]), '#b8402a');
    if (d.type === 'mangrove') fan(inner, '#3f6a30');
    sk.line(pts, { w: 1.5 });

    if (sc < 0.2) return;
    const s = Math.max(0.7, sc * 2.4);
    const house = (hx, hz, col) => {
      const body = rectP(hx - 4 * s, hz - s, 8 * s, 6 * s), roof = [[hx - 5 * s, hz - s], [hx, hz - 6 * s], [hx + 5 * s, hz - s]];
      sk.wash(body, '#f0e0b0', 0.8, 0.8); sk.line(body, { w: 1.1, amp: 1 });
      sk.wash(roof, col, 0.75, 0.8); sk.line(roof, { w: 1.1, amp: 1 });
    };
    const tower = (lx, lz, k) => {
      const body = [[lx - 2.6 * k, lz + 2 * k], [lx - 1.8 * k, lz - 10 * k], [lx + 1.8 * k, lz - 10 * k], [lx + 2.6 * k, lz + 2 * k]];
      sk.wash(body, '#f4f0e6', 0.85, 0.6); sk.line(body, { w: 1.1, amp: 1 });
      sk.line([[lx - 2.2 * k, lz - 5 * k], [lx + 2.2 * k, lz - 5 * k]], { closed: false, col: '#b03a2a', w: 1.6, passes: 1 });
      sk.wash(circ(lx, lz - 12 * k, 2 * k, 6), '#e8b838', 0.9, 0.5);
      for (let i = 0; i < 4; i++) { const a = -1.2 + i * 0.8; sk.line([[lx + Math.cos(a) * 3 * k, lz - 12 * k + Math.sin(a) * 3 * k], [lx + Math.cos(a) * 6 * k, lz - 12 * k + Math.sin(a) * 6 * k]], { closed: false, col: '#c08a20', w: 0.8, passes: 1 }); }
    };
    const palm = (hx, hz) => {
      sk.line([[hx, hz + 5 * s], [hx + 0.5 * s, hz], [hx + 1.2 * s, hz - 4 * s]], { closed: false, w: 1.2, passes: 2 });
      sk.wash(circ(hx + 1.2 * s, hz - 4.5 * s, 3.5 * s, 7), '#4a9a40', 0.55, 1.2);
      for (const a of [-2.8, -2.1, -1.4, -0.7, 0]) sk.line([[hx + 1.2 * s, hz - 4 * s], [hx + 1.2 * s + Math.cos(a) * 6 * s, hz - 4 * s + Math.sin(a) * 4 * s + 2 * s]], { closed: false, col: '#2e5a24', w: 1, passes: 1, amp: 0.8 });
    };
    if (d.type === 'harbour') {
      for (const [ox, oz, col] of [[-9, 0, '#c0483c'], [3, -4, '#3c78c8'], [10, 5, '#d09a30']]) house(px + ox * s, pz + oz * s, col);
      if (hasLighthouse(d)) tower(px - 14 * s, pz - 6 * s, s);
    } else if (d.type === 'jungle' || d.type === 'sandbar') {
      const n = d.type === 'jungle' ? 3 : 1;
      for (let i = 0; i < n; i++) palm(px + (i - (n - 1) / 2) * 9 * s, pz + ((i * 5) % 7 - 3) * s);
    } else if (d.type === 'rocky') {
      for (const [ox, oz, h] of [[-6, 3, 9], [2, 0, 13], [9, 4, 8]]) {
        const hx = px + ox * s, hz = pz + oz * s, peak = [[hx - 5 * s, hz + 4 * s], [hx, hz - h * s], [hx + 5 * s, hz + 4 * s]];
        sk.wash(peak, '#8a8478', 0.7, 0.8); sk.hatch([[hx, hz - h * s], [hx + 5 * s, hz + 4 * s], [hx, hz + 4 * s]], { a: 0.45, gap: 2 }); sk.line(peak, { w: 1.2, amp: 1.1 });
      }
      if (hasLighthouse(d)) tower(px + 12 * s, pz - 4 * s, s * 0.85);
    } else if (d.type === 'treasure') {
      if (state.dug.has(d.id)) {
        const box = rectP(px - 5 * s, pz - 3 * s, 10 * s, 6 * s);
        sk.wash(box, '#8a5a30', 0.85, 0.6); sk.line(box, { w: 1.1, amp: 1 }); sk.wash(circ(px, pz, 1.4 * s, 5), '#ffd23a', 1, 0.3);
      } else {
        for (const ox of [-6, 3]) { const leg = rectP(px + ox * s, pz - 8 * s, 3 * s, 12 * s); sk.wash(leg, '#a8a294', 0.8, 0.6); sk.line(leg, { w: 1.1, amp: 1 }); }
        const top = rectP(px - 7 * s, pz - 10.5 * s, 14 * s, 3 * s); sk.wash(top, '#a8a294', 0.8, 0.6); sk.line(top, { w: 1.1, amp: 1 });
      }
    }
    // the hut last, on top of the trees
    if (d.hut && state.story && state.story.hutKnown && this.d.world.hutId === d.id) { // the dark hut: a black crooked shape with one purple window, big enough to see at any zoom
      const hs = Math.max(2, s * 1.4), hx = px + 4 * s, hz = pz - 3 * s, body = [[hx - 5 * hs, hz + 4 * hs], [hx - 4 * hs, hz - 3 * hs], [hx + 4 * hs, hz - 2 * hs], [hx + 5 * hs, hz + 4 * hs]];
      const hat = [[hx - 7 * hs, hz - 1.5 * hs], [hx - 2.5 * hs, hz - 5 * hs], [hx - 0.5 * hs, hz - 9 * hs], [hx + 3.5 * hs, hz - 11.5 * hs], [hx + 1.5 * hs, hz - 7.5 * hs], [hx + 2.5 * hs, hz - 5 * hs], [hx + 7 * hs, hz - 1.5 * hs]];   // the bent witch's-hat thatch
      sk.wash(body, '#1e1619', 1, 0.6); sk.wash(hat, '#120c0e', 1, 0.6);
      sk.line(hat, { col: '#120c0e', w: 1.4, passes: 2, amp: 0.8 });
      c.fillStyle = '#c030a0'; c.fillRect(hx + 1 * hs, hz - 1 * hs, 2.5 * hs, 2.5 * hs);
    }
  }
}
