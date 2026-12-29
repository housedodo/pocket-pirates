// How the Harbourmaster's panel is laid out so that it never scrolls and reads calm (owner, 2026-12-02; CANON). ui/harbour.js fills #hbPane
// as before; this file then sorts what is there into one-line cards (icon, short title, what it pays, the button), grouped under small
// headers with a count, with a quiet line for the week and the quay and a detail strip at the foot that shows the full text of the card
// under the mouse or the focus. The board is sorted into four sub-tabs (Tab key cycles them): Hand in (what you can finish here now), Work (new jobs to take),
// Word (rumours, the local chart, the pier, the board's mood) and Info (the week and the quay in full). A tab with nothing in it is not
// printed; with one left the tab row goes too. When a harbour has
// more on its board than the panel can hold (about five cards, or the screen's height), the cards are paged (a pager row, never a
// scrollbar). Nothing is dropped: what a card shortens keeps its full text in the strip and in a tooltip.
import { rt } from '../core/runtime.js';
import { pxi } from '../pixelui.js';
import { $ } from './dom.js';

const ui = { key: '', sub: null, page: 0, tabs: [] };   // what the captain last chose (sub: the sub-tab, kept while the harbour stays open; null = pick the default), per harbour and tab
const TAB_LABEL = { hand: 'Hand in', work: 'Work', word: 'Word', info: 'Info' };
const HAND_GROUPS = ['FINISH HERE', 'A LETTER', 'THE HARBOUR'];   // what can be completed here and now (THE HARBOUR: the pay a harbour owes you)
const WORD_GROUPS = ['RUMOURS', 'LOCAL CHART', 'ON THE PIER'];   // things heard, drawn and kept company with
const tabOf = (label) => (HAND_GROUPS.includes(label) ? 'hand' : WORD_GROUPS.includes(label) ? 'word' : 'work');   // anything else is work
let redo = null, mounted = false, tries = 0;
const PAGE_CARDS = 5;   // about this many cards on a board page
const QUOTE_SHORT = 44;   // the board's mood quote joins the quiet line only when it is this short

const el = (tag, cls, html) => { const e = document.createElement(tag); if (cls) e.className = cls; if (html != null) e.innerHTML = html; return e; };
const esc = (t) => String(t).replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;');
const plain = (n) => (n.textContent || '').replace(/\s+/g, ' ').trim();

// ---------------------------------------------------------------- the Tab key
function mount(rerender) {
  redo = rerender;
  if (mounted) return;
  mounted = true;
  const harbourEl = document.getElementById('harbour');
  if (harbourEl) new MutationObserver(() => { if (!harbourEl.classList.contains('open')) ui.sub = null; }).observe(harbourEl, { attributes: true, attributeFilter: ['class'] });   // a new docking starts on the default tab
  document.addEventListener('keydown', (e) => {   // Tab cycles the printed sub-tabs (nothing else in the harbour uses it)
    if (e.code !== 'Tab' || rt.modal !== 'harbour' || rt.hbTab !== 'board') return;
    e.preventDefault(); e.stopPropagation();
    if (ui.tabs.length < 2 || !$('hbPane').querySelector('.hbsub')) return;
    const k = ui.tabs.indexOf(ui.sub); ui.sub = ui.tabs[(k + 1) % ui.tabs.length]; ui.page = 0;
    if (redo) redo();
  }, true);
  window.addEventListener('resize', () => { if (rt.modal === 'harbour' && redo) redo(); });
}

// ---------------------------------------------------------------- reading the board
/** the pane's top-level nodes as quotes, a labelled group each, plus the week's data */
function parse(pane) {
  const quotes = [], groups = [];
  let g = { label: '', nodes: [] };
  const flush = () => { if (g.nodes.length) groups.push(g); };
  for (const n of [...pane.childNodes]) {
    if (n.nodeType === 3) { if (n.textContent.trim()) g.nodes.push(el('small', null, esc(n.textContent))); continue; }
    if (n.matches('p.quote, .hbtalk')) { quotes.push(n); continue; }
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
  if (label) w.append(el('div', 'sec hbsec', esc(label)));
  w.append(node); w._node = node;
  return w;
}
const REWARD = /\+?\d+\s?g\b/;
/**
 * a job card down to one line: the title (cut with an ellipsis, whole in a tooltip), what it pays, the button. What the card says in
 * its small print is kept for the detail strip. Nodes are moved, never rebuilt, so the buttons keep their handlers.
 */
function oneLine(w, node) {
  const row = node.matches('.qrow') ? node : null;
  let title = '', more = '';
  if (row) {
    const b = row.querySelector('b'), smalls = [...row.querySelectorAll('small')];
    title = b ? plain(b) : plain(row);
    more = smalls.map(plain).join(' · ');
    if (b) b.title = title;
    const btn = row.querySelector('button'), m = more.match(REWARD);
    if (m && !(btn && REWARD.test(btn.textContent))) {
      const rw = el('span', 'hbrw', esc(m[0].replace(/\s/g, '')));
      row.insertBefore(rw, btn || null);
    }
    w.classList.add('hbcard');
  } else {
    title = plain(node); node.title = title;
    w.classList.add('hbnote');
  }
  const led = w.querySelector('.ledgerrow');
  w._detail = { title: row ? title : '', more: row ? [more, led ? plain(led) : ''].filter(Boolean).join(' ') : title };
}
/** the groups: those you can act on at once first, same-named groups joined; each card one line, each group a small header with a count */
const FIRST = ['FINISH HERE', 'A LETTER'];
function boardItems(groups) {
  const merged = [];
  for (const g of groups) {
    const same = merged.find((x) => x.label === g.label);
    if (same) same.nodes.push(...g.nodes); else merged.push({ label: g.label, nodes: [...g.nodes] });
  }
  const rank = (g) => (FIRST.includes(g.label) ? 0 : g.nodes.some((n) => n.querySelector && n.querySelector('[data-seat]')) ? 1 : 2);   // somebody with a story to tell comes before any other work (owner, 2026-12-23: the stories must not be buried)
  merged.sort((a, b) => rank(a) - rank(b));   // (a stable sort: the rest keep the board's own order)
  const items = [];
  for (const g of merged) {
    let first = true, last = null;
    const mine = [];
    for (const n of g.nodes) {
      if (n.tagName === 'BR') continue;
      if (n.matches('.ledgerrow') && last) { last.append(n); continue; }   // the Crown's book of arrivals belongs to its delivery
      last = item(n, g.label, first); first = false; mine.push(last);
    }
    const slots = g.label.match(/\s*\((\d+\/\d+)\)\s*$/);   // COMMISSIONS (1/3): the slots, not the cards, are the count there
    const count = slots ? slots[1] : String(mine.filter((w) => w.querySelector('.qrow')).length || '');
    mine.forEach((w) => {
      w._tab = tabOf(g.label);
      oneLine(w, w._node);
      const h = w.querySelector('.hbsec');
      if (h) { h.innerHTML = `${esc(shortLabel(g.label.replace(/\s*\(\d+\/\d+\)\s*$/, '')))}${count ? ` <i>${count}</i>` : ''}`; h.title = g.label; }
    });
    items.push(...mine);
  }
  return items;
}
const weekText = (w) => {
  const n = +w.dataset.n, ev = w.dataset.ev, game = w.dataset.game, ok = Number.isFinite(n);   // (a harbour with no festival day keeps the old line whole)
  return { n, ev, game, ok, when: !ok ? '' : n === 0 ? 'today' : `${n} ${n === 1 ? 'day' : 'days'}`, short: !ok ? '' : n === 0 ? 'today' : `${n}d`, full: plain(w) };
};

// ---------------------------------------------------------------- paging: fit the cards into what is left, or page them
const PAGER_H = 30;
const gapOf = (region) => parseFloat(getComputedStyle(region).rowGap) || 4;
/**
 * region: the box the cards sit in; items: the card wrappers. Measures with every card showing, then either leaves them (they fit)
 * or deals them into pages that fit the room left under the panel's own height cap, and draws a pager row. The shipwright's tall cards
 * first try two columns in a wider panel (`two`), then the pager.
 */
function paginate(wide, region, items, pager, two, maxCards) {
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
  const cardsIn = (r) => r.filter((k) => items[k].classList.contains('hbcard')).length;
  let pages = [rows];
  if (m.total > room || (maxCards && rows.reduce((a, r) => a + cardsIn(r), 0) > maxCards)) {
    pages = []; let curP = [], h = 0, n = 0;
    rows.forEach((r) => {
      const own = rowH(r, false) + GAP;
      if (curP.length && (h + own > room - PAGER_H || (maxCards && n + cardsIn(r) > maxCards))) { pages.push(curP); curP = []; h = 0; n = 0; }
      h += curP.length ? own : rowH(r, true); n += cardsIn(r); curP.push(r);
    });
    if (curP.length) pages.push(curP);
  }
  const pageItems = pages.map((pg) => pg.flat().map((k) => items[k]));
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
}

// ---------------------------------------------------------------- the board
function buildBoard(pane) {
  const { quotes, groups } = parse(pane);
  const weekG = groups.find((g) => g.label === 'THIS WEEK'), quayG = groups.find((g) => g.label === 'ON THE QUAY');
  const wk = weekG && weekG.nodes.find((n) => n.matches && n.matches('.hbweek')), W = wk ? weekText(wk) : null;
  const quay = quayG ? quayG.nodes.filter((n) => n.tagName !== 'BR') : [];
  let items = boardItems(groups.filter((g) => g !== weekG && g !== quayG));
  const quoteTxt = quotes.map(plain).join(' ');
  pane.textContent = '';
  pane.className = 'hbL';

  const jobs = el('div', 'hbjobs'), pager = el('div', 'hbpg'), body = [];
  const alone = !items.length && !W && !quay.length;   // the back door: one line is all there is, so it is shown whole
  if (alone) { if (quoteTxt) pane.append(el('div', 'hbq', esc(quoteTxt))); return; }
  const mineOf = (t) => items.filter((i) => i._tab === t);
  const has = { hand: mineOf('hand').length > 0, work: mineOf('work').length > 0, word: mineOf('word').length > 0 || !!quoteTxt, info: !!(W || quay.length) };
  const tabs = ['hand', 'work', 'word', 'info'].filter((t) => has[t]);   // a tab with nothing in it is not printed (RULES 13)
  ui.tabs = tabs;
  if (!tabs.includes(ui.sub)) {   // a new docking: Hand in when there is anything, else Work (and the tutorial's marked button wins)
    const hl = items.find((i) => i.querySelector('.hl'));
    ui.sub = hl ? hl._tab : has.hand ? 'hand' : has.work ? 'work' : tabs[0];
  }
  if (tabs.length > 1) {
    const btn = (t) => { const n = mineOf(t).filter((i) => i.classList.contains('hbcard')).length; return `<button type="button" data-s="${t}" class="${ui.sub === t ? 'on' : ''}">${TAB_LABEL[t]}${n && t !== 'info' ? ` ${n}` : ''}</button>`; };
    const sub = el('div', 'hbsub', `${tabs.map(btn).join('')}<span class="hbkey">Tab</span>`);
    sub.addEventListener('click', (e) => { const b = e.target.closest('button'); if (b && b.dataset.s !== ui.sub) { ui.sub = b.dataset.s; ui.page = 0; if (redo) redo(); } });
    body.push(sub);
  }
  const tab = ui.sub;
  if (tab === 'info') {   // the full week and the full quay
    const info = el('div', 'hbinfo');
    if (W) info.append(el('div', 'sec', 'THIS WEEK'), el('div', 'hbwk', esc(W.full)));
    if (quay.length) { info.append(el('div', 'sec', 'ON THE QUAY')); quay.forEach((n) => info.append(el('div', 'hbquayline ' + (n.classList.contains('darkline') ? 'darkline' : ''), esc(plain(n))))); }
    body.push(info);
    body.forEach((n) => pane.append(n));
    return;
  }
  items = mineOf(tab);
  // the quiet line: the week and the quay in one dim line (the board's mood too, if it is short)
  const bits = [];
  if (tab !== 'word' && quoteTxt && quoteTxt.length <= QUOTE_SHORT) bits.push(`<span>${esc(quoteTxt)}</span>`);
  if (W) bits.push(`<span>${W.ok ? `${esc(W.ev)} ${W.n === 0 ? 'today' : 'in ' + W.when}` : esc(W.full)}</span>`);
  quay.forEach((n) => bits.push(`<span class="${n.classList.contains('darkline') ? 'darkline' : ''}">${esc(plain(n))}</span>`));
  if (bits.length) {
    const q = el('div', 'hbquiet', bits.join(' · '));
    q.title = [tab !== 'word' && quoteTxt.length <= QUOTE_SHORT ? quoteTxt : '', W ? W.full : '', ...quay.map(plain)].filter(Boolean).join(' · ');
    body.push(q);
  }
  if (tab === 'word' && quoteTxt) body.push(el('div', 'hbq', esc(quoteTxt)));   // the board's mood, heard
  items.forEach((i) => jobs.append(i));
  const detail = el('div', 'hbdetail');
  body.push(jobs, pager);
  if (items.length) body.push(detail);
  // the detail strip: the full text of the card under the mouse or the focus; with none, the first card on the page
  const put = (w) => {
    jobs.querySelectorAll('.hbi.on').forEach((x) => x.classList.remove('on'));
    const d = w && w._detail; if (w && d) w.classList.add('on');
    detail.innerHTML = d ? `${d.title ? `<span class="hbdt">${esc(d.title)}</span> ` : ''}${esc(d.more)}` : '';
  };
  const rest = () => put(items.find((i) => i.style.display !== 'none'));
  jobs.addEventListener('mouseover', (e) => { const w = e.target.closest('.hbi'); if (w) put(w); });
  jobs.addEventListener('focusin', (e) => { const w = e.target.closest('.hbi'); if (w) put(w); });
  jobs.addEventListener('mouseleave', rest);
  jobs.addEventListener('focusout', () => setTimeout(() => { if (!jobs.contains(document.activeElement) && !jobs.matches(':hover')) rest(); }, 0));
  pager.addEventListener('click', () => setTimeout(rest, 0));
  body.forEach((n) => pane.append(n));
  fitWhenShown(() => { paginate($('hbWide'), jobs, items, pager, false, PAGE_CARDS); rest(); });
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

/** the Friday paper is never cut and never scrolls: what does not fit is on the other side of the sheet ("Turn over").
 *  The masthead and the lead are the front; each column fills by itself. */
function pagePaper(pane) {
  const paper = pane.querySelector('.paper'), row = pane.querySelector('.qrow'); if (!paper || !row) return;
  const head = [...paper.querySelectorAll(':scope > :not(.pcols)')];
  const cols = [...paper.querySelectorAll('.pcol')].map((c) => [...c.children]);
  const show = (e, on) => { e.style.display = on ? '' : 'none'; };
  let turn = row.querySelector('#paperTurn'); if (turn) turn.remove();
  turn = el('button', null, 'Turn over'); turn.id = 'paperTurn'; row.firstElementChild.append(turn);   // left of "Fold it away", on the same line
  const cs = getComputedStyle(paper), room = pane.clientHeight - row.offsetHeight - parseFloat(cs.marginTop) - parseFloat(cs.marginBottom) - 4;
  const pages = [], at = cols.map(() => 0);
  do {
    const front = !pages.length, range = [];
    head.forEach((e) => show(e, front)); cols.flat().forEach((e) => show(e, false));
    cols.forEach((list, k) => {
      const from = at[k];
      while (at[k] < list.length) {
        show(list[at[k]], true);
        if (paper.offsetHeight > room && (at[k] > from || front)) { show(list[at[k]], false); break; }   // a later page always takes one, so it ends
        at[k]++;
      }
      range.push([from, at[k]]);
    });
    pages.push(range);
  } while (cols.some((list, k) => at[k] < list.length) && pages.length < 12);
  let page = 0;
  const lay = () => { head.forEach((e) => show(e, page === 0)); cols.forEach((list, k) => list.forEach((e, i) => show(e, i >= pages[page][k][0] && i < pages[page][k][1]))); };
  turn.style.display = pages.length > 1 ? '' : 'none';
  turn.onclick = () => { page = (page + 1) % pages.length; lay(); };
  lay();
}

/** measuring needs the panel on screen; the modal may still be opening, so wait a frame or two */
let fitGen = 0;
function fitWhenShown(go) {
  const w = $('hbWide');
  if (w.offsetHeight > 0 || tries > 8) {
    tries = 0; go();
    // the panel and the pixel font may still be settling when the cards were measured (the pager was left cut off on a first open, 2026-12-04): measure again once they have
    const mine = ++fitGen, again = () => { if (mine === fitGen && w.offsetHeight > 0 && w.isConnected) go(); };
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(() => setTimeout(again, 0));
    setTimeout(again, 400);
    return;
  }
  tries++; requestAnimationFrame(() => fitWhenShown(go));
}

/** called by ui/harbour.js after every render of the harbour panel */
export function layoutHarbour(rerender) {
  mount(rerender);
  paintSkin();
  const pane = $('hbPane');
  const key = `${rt.harbourIsl ? rt.harbourIsl.desc.id : ''}|${rt.hbTab}`;
  const isl = rt.harbourIsl;
  if (isl !== ui.isl) { ui.isl = isl; ui.sub = null; }   // another harbour: the default tab
  if (key !== ui.key) { ui.key = key; ui.page = 0; }
  const reading = rt.hbTab === 'market' && !!pane.querySelector('.paper');
  $('hbWide').classList.toggle('reading', reading);   // the Friday paper lies open: the panel becomes a sheet over the whole screen
  if (reading) { pane.className = 'hbL hbpaper'; fitWhenShown(() => pagePaper(pane)); return; }
  if (rt.hbTab === 'board') buildBoard(pane); else buildShop(pane);
}

// ---------------------------------------------------------------- the board's look: pinned notices on cork (owner, 2026-12-02)
// The CSS is the HB-SKIN block in index.html; the pin, seal and twine sprites and the cork and grain tiles are in pixelui.js.
function paintSkin() {
  $('harbour').classList.add('hbs');
}
