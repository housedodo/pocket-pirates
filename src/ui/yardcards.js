// The shipwright's three drawings (owner, 2026-12-24): sails, lantern, hull. Each shows what is fitted, what the next level gives and
// what it takes, as a row of materials with how many you have of how many (red while short). Leave what you carry, pin a part to the
// log, or build it when it is all there. The numbers and the piles are systems/yard.js; the building is ui/bench.js.
import { state } from '../core/state.js';
import { G } from '../core/runtime.js';
import { pxi } from '../pixelui.js';
import { chip } from './tell.js';
import { UPGRADES, MAX_LEVEL, UP_CARD } from '../upgrades.js';
import { GOODS, cargo } from '../systems/trade.js';
import { recipe, have, complete, toLeave, leave, fee, levelOf, pin, pinned, WHERE } from '../systems/yard.js';

const need = (part, id) => Object.entries(recipe(part)).map(([k, n]) => {
  const h = Math.min(n, have(k, id));
  return `<span class="mat${h < n ? ' short' : ''}" title="${GOODS[k].name}">${pxi('m_' + k)}<b>${h}/${n}</b><small>${GOODS[k].one}</small></span>`;
}).join('');
/** opts: { rep, yardTop (false: the finest work is not to be had here now), free (your own yard: no fee) } */
export function yardCards(id, opts) {
  return '<div class="upgrid">' + UPGRADES.map((u) => {
    const lv = levelOf(u.id), maxed = lv >= MAX_LEVEL, C = UP_CARD[u.id] || {};
    const top = !opts.yardTop && lv + 1 >= MAX_LEVEL, cost = maxed || opts.free ? 0 : fee(u.id, opts.rep);
    const full = !maxed && complete(u.id, id), can = full && !top && state.gold >= cost, opens = !maxed && C.opens && C.opens[lv + 1];
    const now = lv ? u.text[lv - 1].split(':')[0] : C.stock;
    const pips = Array.from({ length: MAX_LEVEL }, (_, k) => `<i class="${k < lv ? 'on' : ''}"></i>`).join('');
    return `<div class="upc${maxed ? ' max' : ''}${can ? '' : ' poor'}">
      <div class="upi">${pxi(C.icon || 'sail')}</div>
      <div class="upb"><div class="upt"><b>${u.name}</b><span class="lvp">${pips}</span></div>
        <div class="upnow">Now: ${now}</div>
        ${maxed ? '<div class="upnext done">The finest there is.</div>' : `<div class="upnext">${u.text[lv]}</div><div class="mats">${need(u.id, id)}</div>`}
        ${opens ? `<div class="upopen">${pxi('open')}${opens}</div>` : ''}${top ? '<div class="upopen">Not to be had here now: no materials come in.</div>' : ''}</div>
      <div class="upbuy">${maxed ? '<span class="upmax">MASTERWORK</span>' : `${toLeave(u.id, id).length ? `<button data-leave="${u.id}">Leave here</button>` : ''}
        <button data-build="${u.id}" ${can ? '' : 'disabled'}>Build${cost ? ` ${pxi('coin')}${cost}` : ''}</button>
        <button data-pin="${u.id}" class="${pinned() === u.id ? 'on' : ''}">${pinned() === u.id ? 'Noted' : 'Note it'}</button>`}</div>
    </div>`;
  }).join('') + '</div>';
}
/** wire the buttons; `again` redraws the pane, `build(part, cost)` starts the bench */
export function bindYard(pane, id, opts, again, build) {
  pane.querySelectorAll('button[data-leave]').forEach((b) => b.addEventListener('click', () => { const n = leave(b.dataset.leave, id); if (n) chip('crate', `-${n}`); G.audio.play('ui'); again(); G.autosave(); }));
  pane.querySelectorAll('button[data-pin]').forEach((b) => b.addEventListener('click', () => { pin(b.dataset.pin); G.audio.play('ui', { vol: 0.4 }); again(); }));
  pane.querySelectorAll('button[data-build]').forEach((b) => b.addEventListener('click', () => build(b.dataset.build, opts.free ? 0 : fee(b.dataset.build, opts.rep))));
}
/** the log's orders page: the part you noted (or your own isle's next step), what it still wants and where that is had */
export function partYard(h3, ent) {
  const p = pinned(), r = p && recipe(p); if (!r) return '';
  const u = UPGRADES.find((x) => x.id === p);
  const short = (k, n) => n - ((cargo()[k] || 0) + Math.max(0, ...Object.values(state.story.yard.store).map((s) => s[k] || 0)));
  return h3('For the shipwright') + ent(`${pxi(UP_CARD[p].icon)} ${u.name} ${levelOf(p) + 1}`, Object.entries(r).map(([k, n]) => (short(k, n) > 0 ? `${pxi('m_' + k)} ${short(k, n)} ${GOODS[k].one}: ${WHERE[k]}` : `${pxi('check')} ${GOODS[k].one}`)).join('<br>'));
}
