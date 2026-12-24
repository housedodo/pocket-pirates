// The pier book (owner, 2026-12-04: "Made and Wanted plus the pier book sketches"; adapted 2026-12-24): the two goods each harbour pays well
// for, kept as two small pencil sketches in the Ship's book, the same hand as Seen at sea (systems/sealog.js). No numbers, no map marks.
// (What a harbour SELLS follows from its water since the building materials, so only the wants are worth remembering.)
//   seen    the first time you open a harbour's market, or sell it a good it wants, its wants are drawn, with the day
//   heard   now and then the pier or the paper talks of another harbour of the same water: sketched fainter, "heard"
// Kept in state.story.pier = { [harbourId]: { name, region, day, a, b, heard } }. Full game only.
import { state } from '../core/state.js';
import { wantsOf, GOODS, tradeOn } from './trade.js';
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

/** the market of d has been opened, or a good it wants was sold there: draw its wants (standing there overwrites what was only heard) */
export function pierSeen(d) {
  if (!usable(d)) return;
  const B = book(), e = B[d.id];
  if (e && !e.heard) return;
  const [a, b] = wantsOf(d);
  B[d.id] = { name: d.name, region: d.region, day: state.dayN || 0, a, b };
}
export const pierSold = (d) => pierSeen(d);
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
  const [a, b] = wantsOf(best);
  book()[best.id] = { name: best.name, region: best.region, day: state.dayN || 0, a, b, heard: true };
  return { name: best.name, a, b };
}
export function pierTalk(d, world) {
  if (!usable(d) || !world || Math.random() > 0.3) return null;
  const best = nearestUnheard(d, world);
  if (!best) return null;
  const [a, b] = wantsOf(best);
  book()[best.id] = { name: best.name, region: best.region, day: state.dayN || 0, a, b, heard: true };
  return { speaker: 'docker', text: `${best.name}? They pay well for ${goodWord(a)} and ${goodWord(b)}, last I saw.` };
}
/** the Ship's book's page part (logbook.js): [html, bind] */
export function partPierBook(h3) {
  const B = book(), ids = Object.keys(B);
  if (!ids.length) return null;
  const tiles = ids.sort((x, y) => B[x].name.localeCompare(B[y].name)).map((id) => {
    const e = B[id];
    return `<div class="sketch${e.heard ? ' heard' : ''}"><img class="pair" src="${pairUrl(e.a, e.b)}" alt=""><b>${e.name}</b><small>wants ${goodWord(e.a)}, ${goodWord(e.b)}<br>${e.heard ? 'heard on a pier' : `day ${e.day + 1}, ${WATER[e.region] || ''}`}</small></div>`;
  }).join('');
  return [`${h3('The quays')}<div class="sketches">${tiles}</div>`, () => {}];
}
