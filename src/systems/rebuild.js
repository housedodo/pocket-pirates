// Putting a harbour right again (owner, 2026-12-24: "one of the missions is to rebuild buildings so the harbour can work in its full capacity
// again... the people will be thankful for it in some way with cheaper prices or treasure secrets"). brokenplaces.js says what stood broken and
// what each asks for; here is what you have brought, in any order and over as many visits as it takes. The first thing you bring and new timber
// goes up (harbourplaceart.js); the last, and the place is whole and open. Then its people thank you once, in one of two ways:
//   prices   you never pay full in that harbour again (jobs.js discount, rep.thanks)
//   secret   somebody tells you where something is buried, or where a wreck lies
// The first place you mend in a harbour gives one, the next the other. Nothing is explained: the ruin is there to be seen, and its owner speaks.
import { state } from '../core/state.js';
import { G } from '../core/runtime.js';
import { pxi } from '../pixelui.js';
import { hash2 } from '../util.js';
import { brokenAt, NEEDS } from '../brokenplaces.js';
import { cargo, GOODS } from './trade.js';
import { repOf, findRumour, bearingName } from '../jobs.js';
import { pierOf } from '../world.js';
import { revealWreck, fixedWrecks } from './wrecks.js';
import { mark } from './standing.js';

const book = () => {
  const b = state.story.rebuild || (state.story.rebuild = {});
  if (b['1,-10'] && b['1,-10'].market) { if (!b['0,-15']) b['0,-15'] = { market: b['1,-10'].market }; delete b['1,-10'].market; }   // a save from before the burned market moved (2026-12-27): what was brought goes with it
  return b;
};
const entry = (d, id) => { const b = book()[d.id] || (book()[d.id] = {}); return b[id] || (b[id] = {}); };
const peek = (d, id) => (book()[d.id] || {})[id] || {};
/** what is still broken at d */
export const brokenNow = (d) => brokenAt(d, state.seed).filter((id) => peek(d, id).done == null);
/** 0 a ruin, 1 going up, 2 whole (world.gctx.mend, ui) */
export function mendStage(id, d) {
  if (!brokenAt(d, state.seed).includes(id)) return 2;
  const e = peek(d, id); return e.done != null ? 2 : Object.keys(NEEDS[id]).some((k) => e[k] > 0) ? 1 : 0;
}
const left = (d, id, k) => NEEDS[id][k] - (peek(d, id)[k] || 0);
const have = (k) => (k === 'gold' ? state.gold : cargo()[k] || 0);

const WHO = { market: 'market', wright: 'docker', tavern: 'oldsalt' };
const SAY = {
  market: [['"It started in the fish shed. By morning there was the sea and there was me."', '"Forty stalls. My mother had the one on the end."'], ['"The posts are up. I walk through it every night, to see where I will stand."']],
  wright: [['"I have two hands and no wood. The timber boats stopped calling."', '"That keel has been laid four years. I sweep it."'], ['"Smell that? That is cut timber. I had forgotten."']],
  tavern: [['"The roof went in the spring blow. We heard it land, a long way out."', '"We still open. You will want a hat."'], ['"Walls, look. A man could lean on that."']],
};
const strip = (t) => t.replace(/^"|"$/g, '');
/** what the one whose place it is says to you now */
export function brokenSay(d, id) {
  const lines = SAY[id][mendStage(id, d) === 1 ? 1 : 0];
  return { speaker: WHO[id], text: strip(lines[Math.abs(hash2(d.seed, 19, 7)) % lines.length]) };
}
/** the rows of a broken place (ui/harbour.js): one for each thing it still needs */
export function rebuildRows(d, id) {
  return Object.keys(NEEDS[id]).filter((k) => left(d, id, k) > 0).map((k) => {
    const n = left(d, id, k), h = have(k), give = k === 'gold' ? (h >= n ? n : 0) : Math.min(n, h);
    return `<div class="qrow"><div><b>${pxi(k === 'gold' ? 'coin' : 'crate')} ${k === 'gold' ? 'Wages' : `${n} ${n === 1 ? 'crate' : 'crates'} of ${GOODS[k].one}`}</b><br><small>${k === 'gold' ? `${n} gold` : h ? `${h} aboard` : 'none aboard'}</small></div><button data-rb="${k}" ${give ? '' : 'disabled'}>${k === 'gold' ? `${n}g` : give > 1 ? `Give ${give}` : 'Give'}</button></div>`;
  }).join('');
}
export function bindRebuild(pane, d, id, redraw) {
  pane.querySelectorAll('[data-rb]').forEach((b) => b.addEventListener('click', () => { give(d, id, b.dataset.rb); redraw(); }));
}
function give(d, id, k) {
  const n = left(d, id, k), e = entry(d, id); if (n <= 0 || e.done != null) return;
  if (k === 'gold') { if (state.gold < n) return; state.gold -= n; e.gold = NEEDS[id].gold; }
  else { const c = cargo(), m = Math.min(n, c[k] || 0); if (!m) return; c[k] -= m; if (c[k] <= 0) delete c[k]; e[k] = (e[k] || 0) + m; }
  if (Object.keys(NEEDS[id]).some((x) => left(d, id, x) > 0)) { G.audio.play('buy'); G.autosave(); return; }
  e.done = state.dayN || 0; G.audio.play('treasure');
  const r = repOf(state, d.id); r.helped = (r.helped || 0) + 1; mark(d.region, 2);   // a harbour that is whole does better (systems/harbours.js plentyLevel)
  e.thanks = thank(d, r); G.autosave();
}
/** their thanks: { speaker, text }, said when you next look in at the place (kept with it) */
function thank(d, r) {
  const secret = (hash2(d.seed, 47, 3) & 1) === 1;
  for (const way of r.thanks || secret ? ['secret', 'prices'] : ['prices', 'secret']) {
    if (way === 'prices' && !r.thanks) { r.thanks = 1; return { speaker: 'market', text: 'You do not pay full here. Not you, not ever. I have told them all.' }; }
    if (way === 'secret') { const s = tell(d); if (s) return s; }
  }
  state.gold += 120; return { speaker: 'harbourmaster', text: 'We went round with a hat. Take it, Captain, or they will be offended.' };
}
function tell(d) {
  const pier = pierOf(d), way = (p) => bearingName(p.x - pier.x, p.z - pier.z);
  const t = findRumour(G.world, d, state);
  if (t) { G.giveMap(t.d.id, d.name, true, true); return { speaker: 'oldsalt', text: `My father buried something on ${t.d.name}, ${way(t.d)} of here. He made a rhyme of it, so I would not forget. Here.` }; }
  const w = fixedWrecks(G.world).filter((x) => x.region === d.region && x.id !== 'gull' && x.id !== 'husband').find((x) => revealWreck(G.world, x.id, d.name));
  return w ? { speaker: 'fisher', text: `There is a wreck ${way(w)} of here that we do not talk about to strangers. You are not a stranger.` } : null;
}
/** the thanks at a place mended this visit or before, until you have sailed (rt.quay): or null */
export const thanksAt = (d, id) => { const e = peek(d, id); return e.thanks && !e.heard ? e.thanks : null; };
export function thanksHeard(d) { for (const e of Object.values(book()[d.id] || {})) if (e.thanks) e.heard = 1; }
/** the log's lines: what is still wanted, and where, in the harbours you have seen */
export function rebuildLog() {
  const out = [];
  for (const [hid, seen] of Object.entries(state.story.rebuildSeen || {})) {
    const [cx, cz] = hid.split(',').map(Number), d = G.world.desc(cx, cz); if (!d || !seen) continue;
    for (const id of brokenNow(d)) out.push({ name: d.name, place: id === 'wright' ? 'the shipwright' : `the ${id}`, needs: Object.keys(NEEDS[id]).filter((k) => left(d, id, k) > 0).map((k) => (k === 'gold' ? `${left(d, id, k)} gold` : `${left(d, id, k)} ${GOODS[k].one}`)).join(', ') });
  }
  return out;
}
export function rebuildSeen(d) { if (brokenNow(d).length) (state.story.rebuildSeen || (state.story.rebuildSeen = {}))[d.id] = 1; }
/** tests and the dev panel: put a place at a stage (0, 1, 2) */
export function devMend(d, id, stage) { const e = entry(d, id); for (const k of Object.keys(e)) delete e[k]; if (stage === 1) e.timber = 1; if (stage === 2) { Object.assign(e, NEEDS[id]); e.done = state.dayN || 0; } }
