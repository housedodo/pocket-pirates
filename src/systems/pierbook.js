// The pier book (owner, 2026-12-04: "Made and Wanted plus the pier book sketches"): what each harbour's market has on its shelf, kept as
// two small pencil sketches in the Ship's book, the same hand as Seen at sea (systems/sealog.js). No numbers, no prices, no map marks.
//   seen    the first time you open a harbour's market its two goods are drawn, with the day. Nothing is drawn for a harbour you have
//           not stood in; the book never shows the world, only what you have been shown.
//   dear    a good you SELL to a harbour that wants it gets a pencil "dear" under that harbour's sketch (the second want is only
//           learned this way, never told).
//   heard   now and then the pier talks of another harbour's shelf in the same water: it is sketched too, fainter, "heard" (to be
//           trusted until you stand there). Pier talk is `pierTalk`, asked from systems/interact.js.
// Kept in state.story.pier = { [harbourId]: { name, region, day, a, b, dear: { good: 1 }, heard } }. Full game only.
import { state } from '../core/state.js';
import { shelf, GOODS, tradeOn } from './trade.js';
import { isHaven } from './foghaven.js';

const DEMO = () => typeof window !== 'undefined' && window.__BUILD === 'demo';
const book = () => state.story.pier || (state.story.pier = {});
// '#' pencil, '+' light pencil, '.' paper (10 x 7)
const ROWS = {
  cloth: ['..........', '.########.', '.#++++++#.', '.#+####+#.', '.#++++++#.', '.########.', '..........'],
  coir: ['..........', '..######..', '.#++++++#.', '.#+####+#.', '.#++++++#.', '..######..', '..........'],
  rum: ['..........', '..######..', '.########.', '.#++##++#.', '.########.', '..######..', '..........'],
  glass: ['...####...', '...#++#...', '..#++++#..', '..#++++#..', '..#++++#..', '...####...', '..######..'],
  salt: ['...####...', '....##....', '..######..', '.#++++++#.', '.#++++++#.', '.########.', '..........'],
};
const URL = {};
function pairUrl(a, b) {
  const key = a + '|' + b; if (URL[key]) return URL[key];
  const cv = document.createElement('canvas'); cv.width = 21; cv.height = 7; const c = cv.getContext('2d');
  [[a, 0], [b, 11]].forEach(([g, ox]) => (ROWS[g] || []).forEach((row, y) => [...row].forEach((ch, x) => { if (ch === '.') return; c.fillStyle = ch === '#' ? '#3a2a1a' : '#8a7458'; c.fillRect(ox + x, y, 1, 1); })));
  return (URL[key] = cv.toDataURL());
}
const WATER = { home: 'Tama Sound', crown: 'Crown waters', free: 'the Cays', reef: 'Reef waters', lantern: 'Guild waters' };
const goodWord = (g) => GOODS[g].one;
const usable = (d) => !DEMO() && tradeOn(d) && !isHaven(d) && d.name;

/** the market of d has been opened: draw its shelf (kept once; standing there overwrites what was only heard) */
export function pierSeen(d) {
  if (!usable(d)) return;
  const s = shelf(d), B = book(), e = B[d.id];
  if (e && !e.heard) return;
  B[d.id] = { name: d.name, region: d.region, day: state.dayN || 0, a: s.made, b: s.brought, dear: (e && e.dear) || {} };
}
/** a good sold to a harbour that wants it: a pencil mark that it is dear there */
export function pierSold(d, good, role) {
  if (!usable(d) || (role !== 'want' && role !== 'want2')) return;
  pierSeen(d); const e = book()[d.id]; if (e) e.dear[good] = 1;
}
/** pier talk at d (full game): the shelf of the nearest harbour of this water that the book does not hold; or null */
/** the nearest harbour of d's water that the book does not hold yet, or null */
function nearestUnheard(d, world) {
  const B = book(), r = 9, [cx, cz] = d.id.split(',').map(Number);
  let best = null, bd = Infinity;
  for (let dz = -r; dz <= r; dz++) for (let dx = -r; dx <= r; dx++) {
    const o = world.desc(cx + dx, cz + dz);
    if (!o || o.type !== 'harbour' || o.id === d.id || B[o.id] || o.region !== d.region || !usable(o)) continue;
    const dist = Math.hypot(o.x - d.x, o.z - d.z); if (dist < bd) { bd = dist; best = o; }
  }
  return best;
}
/** the paper's "On the quays" (newspaper.js): the shelf of another quay of this water, put in the book as heard; { name, a, b } or null */
export function paperQuay(d, world) {
  if (!usable(d) || !world) return null;
  const best = nearestUnheard(d, world); if (!best) return null;
  const s = shelf(best);
  book()[best.id] = { name: best.name, region: best.region, day: state.dayN || 0, a: s.made, b: s.brought, dear: {}, heard: true };
  return { name: best.name, a: s.made, b: s.brought };
}
export function pierTalk(d, world) {
  if (!usable(d) || !world || Math.random() > 0.3) return null;
  const best = nearestUnheard(d, world);
  if (!best) return null;
  const B = book(), s = shelf(best);
  B[best.id] = { name: best.name, region: best.region, day: state.dayN || 0, a: s.made, b: s.brought, dear: {}, heard: true };
  return { speaker: 'docker', text: `${best.name}? Ask for ${goodWord(s.made)} and ${goodWord(s.brought)} there. Nothing else on the quay, last I saw.` };
}
/** the Ship's book's page part (logbook.js): [html, bind] */
export function partPierBook(h3) {
  const B = book(), ids = Object.keys(B);
  if (!ids.length) return null;
  const tiles = ids.sort((x, y) => B[x].name.localeCompare(B[y].name)).map((id) => {
    const e = B[id], dear = Object.keys(e.dear || {}).map(goodWord);
    return `<div class="sketch${e.heard ? ' heard' : ''}"><img class="pair" src="${pairUrl(e.a, e.b)}" alt=""><b>${e.name}</b><small>${goodWord(e.a)}, ${goodWord(e.b)}<br>${e.heard ? 'heard on a pier' : `day ${e.day + 1}, ${WATER[e.region] || ''}`}${dear.length ? `<br>dear: ${dear.join(', ')}` : ''}</small></div>`;
  }).join('');
  return [`${h3('The quays')}<div class="sketches">${tiles}</div>`, () => {}];
}
