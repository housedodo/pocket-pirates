// How the Harbourmaster's panel is laid out so that it never scrolls (owner, 2026-12-02; CANON). ui/harbour.js fills #hbPane as before;
// this file then sorts what is there into cards, a week line and the quay, sets it out in one of four layouts and, when a harbour has more
// on its board than the panel can hold, pages the cards (a pager row, never a scrollbar). Nothing is dropped: what a layout shortens
// keeps its full text in a tooltip, and the pager says how many more there are.
// A trial (RULES 35): pick one letter in HB_DEFAULT, then delete the other three layouts' code here and their CSS in index.html
// (the block between HB-LAYOUT START and END), the switcher and the `harbour-layout-*` classes.
import { rt } from '../core/runtime.js';
import { DEMO } from '../core/config.js';
import { pxi } from '../pixelui.js';
import { $ } from './dom.js';

export const HB_LAYOUTS = {
  a: 'A, ticker: one-line cards, the week and the quay in single lines',
  b: 'B, tabs: Jobs and Info, switched with Tab',
  c: 'C, accordion: the quay folds away',
  d: 'D, icon row: the week in badges, the quay in a box at the foot',
};
export const HB_DEFAULT = 'a';
const KEY = 'hoist-hb-layout';
const read = () => { try { return localStorage.getItem(KEY); } catch (e) { return null; } };
const write = (v) => { try { localStorage.setItem(KEY, v); } catch (e) { /* a private window: the choice lasts until the page is closed */ } };
let cur = HB_LAYOUTS[read()] ? read() : HB_DEFAULT;
export const hbLayout = () => cur;

const ui = { key: '', sub: 'jobs', quay: false, page: 0 };   // what the captain last chose, per harbour and tab
let redo = null, mounted = false, tries = 0, show = null, nPages = 1;

const el = (tag, cls, html) => { const e = document.createElement(tag); if (cls) e.className = cls; if (html != null) e.innerHTML = html; return e; };
const esc = (t) => String(t).replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;');
const plain = (n) => (n.textContent || '').replace(/\s+/g, ' ').trim();

// ---------------------------------------------------------------- the switcher and the Tab key
function mount(rerender) {
  redo = rerender;
  if (mounted) return;
  mounted = true;
  const line = document.querySelector('#hbWide .goldline');
  if (line && !DEMO) {
    const pick = el('span', null);
    pick.id = 'hbLayoutPick';
    pick.innerHTML = Object.keys(HB_LAYOUTS).map((k) => `<button type="button" data-l="${k}" title="${esc(HB_LAYOUTS[k])}">${k.toUpperCase()}</button>`).join('');
    pick.addEventListener('click', (e) => { const b = e.target.closest('button'); if (b) choose(b.dataset.l); });
    line.insertBefore(pick, line.children[1] || null);
  }
  document.addEventListener('keydown', (e) => {   // Tab flips B's Jobs and Info (nothing else in the harbour uses it)
    if (e.code !== 'Tab' || rt.modal !== 'harbour' || cur !== 'b' || rt.hbTab !== 'board') return;
    e.preventDefault(); e.stopPropagation();
    if (!$('hbPane').querySelector('.hbsub')) return;
    ui.sub = ui.sub === 'jobs' ? 'info' : 'jobs';
    if (redo) redo();
  }, true);
  window.addEventListener('resize', () => { if (rt.modal === 'harbour' && redo) redo(); });
}
function choose(k) {
  if (!HB_LAYOUTS[k] || k === cur) return;
  cur = k; write(k); ui.page = 0;
  if (document.activeElement && document.activeElement.blur) document.activeElement.blur();   // so Space and Enter never press the pill again
  if (redo) redo();
}

// ---------------------------------------------------------------- reading the board
/** the pane's top-level nodes as quotes, a labelled group each, plus the week's data */
function parse(pane) {
  const quotes = [], groups = [];
  let g = { label: '', nodes: [] };
  const flush = () => { if (g.nodes.length) groups.push(g); };
  for (const n of [...pane.childNodes]) {
    if (n.nodeType === 3) { if (n.textContent.trim()) g.nodes.push(el('small', null, esc(n.textContent))); continue; }
    if (n.matches('p.quote')) { quotes.push(n); continue; }
    if (n.classList.contains('sec')) { flush(); g = { label: plain(n), nodes: [] }; continue; }
    g.nodes.push(n);
  }
  flush();
  return { quotes, groups };
}
/** "SILAS VANE, WHO MENDS THE NETS" shows as SILAS VANE (the rest is in the tooltip) */
const shortLabel = (t) => t.split(',')[0];
/** one card or note, wrapped, with its group's label (shown on the first of the group and on the first of a page) */
function item(node, label, first) {
  const w = el('div', 'hbi' + (first ? ' g1' : ''));
  w.dataset.label = label;
  if (label) {
    w.append(el('div', 'sec hbsec', esc(label)));
    const tag = el('span', 'hbtag', esc(shortLabel(label)));
    tag.title = label;
    const host = node.matches('.qrow') ? node.querySelector('b') : node;
    if (host && !node.matches('.letterOpen')) host.insertBefore(tag, host.firstChild);
  }
  w.append(node);
  return w;
}
function boardItems(groups) {
  const items = [];
  for (const g of groups) {
    let first = true, last = null;
    for (const n of g.nodes) {
      if (n.tagName === 'BR') continue;
      if (n.matches('.ledgerrow') && last) { last.append(n); continue; }   // the Crown's book of arrivals belongs to its delivery
      last = item(n, g.label, first); first = false; items.push(last);
    }
  }
  return items;
}
const weekText = (w) => {
  const n = +w.dataset.n, ev = w.dataset.ev, game = w.dataset.game, ok = Number.isFinite(n);   // (a harbour with no festival day keeps the old line whole)
  return { n, ev, game, ok, when: !ok ? '' : n === 0 ? 'today' : `${n} ${n === 1 ? 'day' : 'days'}`, short: !ok ? '' : n === 0 ? 'today' : `${n}d`, full: plain(w) };
};

// ---------------------------------------------------------------- paging: fit the cards into what is left, or page them
const PAGER_H = 30;
const gapOf = (region) => parseFloat(getComputedStyle(region).rowGap) || 4;   // A packs its cards closer
/**
 * region: the box the cards sit in; items: the card wrappers. Measures with every card showing, then either leaves them (they fit)
 * or deals them into pages that fit the room left under the panel's own height cap, and draws a pager row. The shipwright's tall cards
 * first try two columns in a wider panel (`two`), then the pager.
 */
function paginate(wide, region, items, pager, two) {
  const GAP = gapOf(region);
  let cols = 1;
  const measure = () => {
    items.forEach((i) => { i.style.display = ''; i.classList.add('lab'); });
    pager.style.display = 'none';
    const cap = parseFloat(getComputedStyle(wide).maxHeight);
    const keep = wide.style.maxHeight; wide.style.maxHeight = 'none';
    const chrome = wide.offsetHeight - region.offsetHeight;
    wide.style.maxHeight = keep;
    const hsLab = items.map((i) => i.offsetHeight);   // with its label (a card at the head of a page shows one)
    items.forEach((i) => { if (!i.classList.contains('g1')) i.classList.remove('lab'); });
    const hs = items.map((i) => i.offsetHeight);   // without
    const rows = [], card = (k) => !!items[k].querySelector('.upc');
    for (let k = 0; k < items.length;) {   // two columns: a card pairs with the next card; a note or heading takes a row to itself
      if (cols === 2 && card(k) && k + 1 < items.length && card(k + 1)) { rows.push([k, k + 1]); k += 2; } else { rows.push([k]); k++; }
    }
    items.forEach((i, k) => i.classList.toggle('hbspan', cols === 2 && !card(k)));
    const rowH = (r, lab) => Math.max(...r.map((k) => (lab ? hsLab[k] : hs[k])));
    const total = rows.reduce((a, r) => a + rowH(r, false), 0) + GAP * Math.max(0, rows.length - 1);
    return { room: (Number.isFinite(cap) ? cap : 1e9) - chrome, rows, rowH, total };
  };
  region.classList.remove('cols2'); wide.classList.remove('wide2');
  let m = measure();
  region.dataset.one = Math.round(m.total);   // the height in one column
  if (two && m.total > m.room) {   // too tall for one column: two columns in a wider panel, if the screen has the width
    cols = 2; region.classList.add('cols2'); wide.classList.add('wide2');
    const m2 = measure();
    if (wide.offsetWidth >= 700) m = m2; else { cols = 1; region.classList.remove('cols2'); wide.classList.remove('wide2'); m = measure(); }
  }
  const { room, rows, rowH } = m;
  region.dataset.natural = Math.round(m.total); region.dataset.room = Math.round(room);   // for the tests: what the page needs, what it has
  let pages = [rows];
  if (m.total > room) {
    pages = []; let curP = [], h = 0;
    rows.forEach((r) => {
      const own = rowH(r, false) + GAP;
      if (curP.length && h + own > room - PAGER_H) { pages.push(curP); curP = []; h = 0; }
      h += curP.length ? own : rowH(r, true); curP.push(r);
    });
    if (curP.length) pages.push(curP);
  }
  const pageItems = pages.map((pg) => pg.flat().map((k) => items[k]));
  nPages = pages.length;
  const pageH = pages.map((pg) => pg.reduce((a, r, n) => a + rowH(r, n === 0), 0) + GAP * (pg.length - 1));
  region.style.minHeight = pages.length > 1 ? Math.max(...pageH) + 'px' : '';   // the pager stays where it is from page to page
  const hl = items.find((i) => i.querySelector('.hl'));   // the tutorial's marked button is never on a page you cannot see
  if (hl && ui.hlKey !== ui.key) { ui.page = Math.max(0, pageItems.findIndex((p) => p.includes(hl))); ui.hlKey = ui.key; }
  ui.page = Math.max(0, Math.min(ui.page, pages.length - 1));
  const draw = (pi) => {
    ui.page = pi;
    const vis = pageItems[pi];
    items.forEach((i) => { i.style.display = vis.includes(i) ? '' : 'none'; i.classList.remove('lab'); });
    let prev = null;
    vis.forEach((i) => { if (i.classList.contains('g1') || prev === null || prev.dataset.label !== i.dataset.label) i.classList.add('lab'); prev = i; });
    if (pages.length > 1) {
      pager.style.display = 'flex';
      const more = items.length - vis.length;
      pager.innerHTML = `<button type="button" class="hbpgb" data-d="-1" ${pi === 0 ? 'disabled' : ''} title="Earlier">${pxi('tleft')}</button><span class="hbpgn">${pi + 1}/${pages.length}</span><button type="button" class="hbpgb" data-d="1" ${pi === pages.length - 1 ? 'disabled' : ''} title="Later">${pxi('tright')}</button><span class="hbpgm">+${more} more</span>`;
    }
  };
  pager.onclick = (e) => { const b = e.target.closest('button'); if (b && !b.disabled) draw(ui.page + (+b.dataset.d)); };
  draw(ui.page);
  show = draw;
}

// ---------------------------------------------------------------- the board
function buildBoard(pane) {
  const { quotes, groups } = parse(pane);
  const weekG = groups.find((g) => g.label === 'THIS WEEK'), quayG = groups.find((g) => g.label === 'ON THE QUAY');
  const wk = weekG && weekG.nodes.find((n) => n.matches && n.matches('.hbweek')), W = wk ? weekText(wk) : null;
  const quay = quayG ? quayG.nodes.filter((n) => n.tagName !== 'BR') : [];
  const rest = groups.filter((g) => g !== weekG && g !== quayG);
  const items = boardItems(rest);
  const quoteTxt = quotes.map(plain).join(' ');
  const tiny = window.innerHeight < 560;   // a phone held sideways: the header and the cards are all there is room for, so the quote, week and quay become cards too
  const L = tiny ? 'a' : cur;
  if (tiny) {
    const extra = [];
    if (quoteTxt) extra.push(item(el('small', null, esc(quoteTxt)), '', false));
    if (W) extra.push(item(el('small', null, esc(W.full)), 'THIS WEEK', true));
    if (quay.length) quay.forEach((n, k) => extra.push(item(n, 'ON THE QUAY', k === 0)));
    items.unshift(...extra.filter((x) => !quay.length || !x.dataset.label.startsWith('ON THE QUAY')));
    items.push(...extra.filter((x) => quay.length && x.dataset.label.startsWith('ON THE QUAY')));
  }
  pane.textContent = '';
  pane.className = 'hbL' + (L === 'c' && ui.quay ? ' dense' : '');

  const quayHTML = () => quay.map((n) => `<span class="${n.classList.contains('darkline') ? 'darkline' : ''}">${esc(plain(n))}</span>`).join(' ');
  const quayFull = quay.map(plain).join(' ');
  const mkQuote = (cls) => { const q = el('div', 'hbq ' + cls, esc(quoteTxt)); q.title = quoteTxt; return q; };
  const jobs = el('div', 'hbjobs'), pager = el('div', 'hbpg'), body = [];
  const alone = !items.length && !W && !quay.length;   // the back door: one line is all there is, so it is shown whole

  if (L === 'b') {
    const hasInfo = !!(W || quay.length);
    if (!hasInfo) ui.sub = 'jobs';
    if (hasInfo) {
      const sub = el('div', 'hbsub', `<button type="button" data-s="jobs" class="${ui.sub === 'jobs' ? 'on' : ''}">Jobs</button><button type="button" data-s="info" class="${ui.sub === 'info' ? 'on' : ''}">Info</button><span class="hbkey">Tab</span>`);
      sub.addEventListener('click', (e) => { const b = e.target.closest('button'); if (b && b.dataset.s !== ui.sub) { ui.sub = b.dataset.s; ui.page = 0; if (redo) redo(); } });
      body.push(sub);
    }
    if (ui.sub === 'info') {
      const info = el('div', 'hbinfo');
      if (W) info.append(el('div', 'sec', 'THIS WEEK'), el('div', 'hbwk', esc(W.full)));
      if (quay.length) { info.append(el('div', 'sec', 'ON THE QUAY')); quay.forEach((n) => info.append(el('div', 'hbquayline ' + (n.classList.contains('darkline') ? 'darkline' : ''), esc(plain(n))))); }
      body.push(info);
    } else {
      if (quoteTxt) body.push(mkQuote('full'));
      items.forEach((i) => jobs.append(i));
      body.push(jobs, pager);
    }
  } else {
    if (!tiny && quoteTxt && (L !== 'c' || alone)) body.push(mkQuote(alone ? 'full' : L === 'a' ? 'one' : 'two'));
    const head = [];   // C keeps the charter above the week
    if (L === 'c') { for (let k = items.length - 1; k >= 0; k--) if (items[k].dataset.label === 'CHARTER') head.unshift(items.splice(k, 1)[0]); }
    const week = !W || tiny ? null
      : L === 'a' ? el('div', 'hbwk one', W.ok ? `${esc(W.ev)} (${W.when}): ${esc(W.game)} pays double.` : esc(W.full))
      : L === 'c' ? el('div', 'hbwk bullet', `<i class="hbdot"></i>${W.ok ? `${esc(W.ev)} (${W.when}): ${esc(W.game)} pays double.` : esc(W.full)}`)
      : el('div', 'hbbadges', `<span class="hbbadge" title="${esc(W.full)}">${pxi('flag')}${esc(W.ev)}${W.ok ? ` (${W.short})` : ''}</span><span class="hbbadge" title="${esc(W.game + ' in the tavern pays double.')}">${pxi('coin')}2x Tavern payout</span><span class="hbbadge" title="${esc(W.game)}">${pxi('pip')}${esc(W.game)}</span>`);
    if (week && W) week.title = W.full;
    if (L === 'd' && W) body.push(week);
    if (L === 'a' && week) body.push(week);
    head.forEach((i) => body.push(i));
    if (L === 'c' && week) body.push(week);
    items.forEach((i) => jobs.append(i));
    body.push(jobs, pager);
    if (!tiny && (quay.length || (L === 'c' && quoteTxt && !alone))) {
      if (L === 'a') { const f = el('div', 'hbquay foot', `<span class="hbtag">ON THE QUAY</span> ${quayHTML()}`); f.title = quayFull; body.push(f); }
      if (L === 'd') { const f = el('div', 'hbquay inset', `<span class="hbtag">ON THE QUAY</span> ${quayHTML()}`); f.title = quayFull; body.push(f); }
      if (L === 'c') {
        const open = ui.quay, label = quay.length ? 'ON THE QUAY' : 'THE BOARD';
        const acc = el('button', 'hbacc' + (open ? ' open' : ''), `${pxi(open ? 'minus' : 'plus')}${label}`);
        acc.type = 'button';
        acc.addEventListener('click', () => { ui.quay = !ui.quay; ui.page = 0; if (redo) redo(); });
        body.push(acc);
        if (open) body.push(el('div', 'hbquay acc', (quoteTxt ? `<span>${esc(quoteTxt)}</span> ` : '') + quayHTML()));
      }
    }
  }
  body.forEach((n) => pane.append(n));
  if (L !== 'b' || ui.sub === 'jobs') {
    if (jobs.isConnected) fitWhenShown(() => paginate($('hbWide'), jobs, items, pager));
  }
}

// ---------------------------------------------------------------- the other signs (market, tavern, shipwright)
function buildShop(pane) {
  const items = [];
  let label = '', first = true;
  for (const n of [...pane.childNodes]) {
    if (n.nodeType === 3) { if (n.textContent.trim()) { items.push(item(el('small', null, esc(n.textContent)), label, first)); first = false; } continue; }
    if (n.classList.contains('sec')) { label = plain(n); first = true; continue; }
    if (n.tagName === 'BR') continue;
    if (n.classList.contains('upgrid')) { [...n.children].forEach((c) => { items.push(item(c, label, first)); first = false; }); continue; }
    items.push(item(n, label, first)); first = false;
  }
  pane.textContent = '';
  pane.className = 'hbL hbshop';
  const jobs = el('div', 'hbjobs'), pager = el('div', 'hbpg');
  items.forEach((i) => jobs.append(i));
  pane.append(jobs, pager);
  fitWhenShown(() => paginate($('hbWide'), jobs, items, pager, rt.hbTab === 'wright'));
}

/** measuring needs the panel on screen; the modal may still be opening, so wait a frame or two */
function fitWhenShown(go) {
  const w = $('hbWide');
  if (w.offsetHeight > 0 || tries > 8) { tries = 0; go(); return; }
  tries++; requestAnimationFrame(() => fitWhenShown(go));
}

/** called by ui/harbour.js after every render of the harbour panel */
export function layoutHarbour(rerender) {
  mount(rerender);
  const wide = $('hbWide'), pane = $('hbPane');
  const eff = window.innerHeight < 560 ? 'a' : cur;   // (a short screen has one layout: see buildBoard)
  for (const k of Object.keys(HB_LAYOUTS)) wide.classList.toggle(`harbour-layout-${k}`, k === eff);
  document.querySelectorAll('#hbLayoutPick button').forEach((b) => b.classList.toggle('on', b.dataset.l === cur));
  const key = `${rt.harbourIsl ? rt.harbourIsl.desc.id : ''}|${rt.hbTab}`;
  if (key !== ui.key) { ui.key = key; ui.page = 0; ui.sub = 'jobs'; ui.quay = false; }
  if (rt.hbTab === 'market' && pane.querySelector('.paper')) { pane.className = 'hbL hbpaper'; return; }   // the Friday paper lies open: it is one page and the panel gives way to it
  if (rt.hbTab === 'board') buildBoard(pane); else buildShop(pane);
}
