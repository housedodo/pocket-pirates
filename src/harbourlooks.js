// The harbours that are left, each its own (owner, 2026-12-25: "Remove them. Make sure the remaining harbours all look unique and have unique names").
// 26 in the world of seed 1337: eleven rolled ones are open water now (clearings.js), and beyond LAST no island has a harbour at all, only wild shore.
// Per harbour, by cell: its name; for some another village style than it rolled, so that no two share a region and a style; its own paints (walls,
// roof, trim) in its region's house family; and one landmark nobody else has, tall enough to know the place by from the sea. Tama, the named places
// (namedisles.js) and Haven Hesk are hand-made already and are only listed. Far out the names are worn down, as all names there (isle_names.js).
// Check: scripts/harbour_checks.cjs.
import { TILE } from './textures.js';
import { CLEARED_HARBOURS, isKept, keepIsles } from './clearings.js';

export const LAST = 2600;      // no harbour further out than this
const LOOKS_SEED = 1337;
const K = (walls, roof, trim) => ({ walls, roof, trim });
export const HARBOURS = {
  '0,-1': { name: 'Harbour Tama' }, '4,-6': { name: 'Caravan Reef' }, '6,-5': { name: 'Gloomhaven Isle' }, '5,-1': { name: 'Saltwrack Point' }, '19,-3': { name: "Dagon's Rest" }, '-12,-3': { name: 'Haven Hesk' },
  '-2,-1': { name: 'Harbour Velto', mark: 'vane', kit: K(['#a8d4e0', '#f4f0e0', '#c8e0d0'], '#5a8aa8', '#f8f4ea') },
  // Crown: gables
  '1,-10': { name: 'Port Monay', mark: 'watch', kit: K(['#f2c840', '#f6e8c0', '#e8a848'], '#b8503a', '#f8f6f0') },
  '8,-8': { name: 'Kingsferry', mark: 'crane', kit: K(['#4a8ad0', '#a8c8e8', '#e8e4d8'], '#4a5a78', '#f8f6f0') },
  '-8,-12': { name: "Regent's Quay", style: 'market', mark: 'arch', kit: K(['#e8708a', '#f0b0b8', '#d05a50'], '#8a3a42', '#f8f6f0') },
  '0,-15': { name: 'Little Fen', mark: 'dovecote', kit: K(['#5ab878', '#c8dca0', '#f0e8c8'], '#a86a32', '#f8f6f0') },
  // the Free Cays: chattel houses
  '3,4': { name: 'Marigold Landing', mark: 'lookout', kit: K(['#f0b030', '#f8d870', '#e88a3a'], '#c8582a', '#f8f4ea') },
  '6,0': { name: 'Longnet', style: 'wreckers', mark: 'nets', kit: K(['#6ab8b0', '#a8d8c8', '#e8e0c0'], '#3a7a78', '#f4ead0') },
  '3,12': { name: 'Whisker Peak', mark: 'stone', kit: K(['#ddd2b8', '#a4c0b0', '#d2c6aa'], '#5a6e80', '#6a4a34') },   // built from the owner's drawing (drawnharbours.js)
  '10,8': { name: 'Tamarind Bay', style: 'market', mark: 'tree', kit: K(['#9ad070', '#d8e8a0', '#f0d8a0'], '#5a7a38', '#f4ead0') },
  '16,-1': { name: 'Little Belll', mark: 'kiln', kit: K(['#c8a8e8', '#e0d0f0', '#f0e0c8'], '#7a6a8a', '#f8f4ea') },
  // the Lantern Guild: white stepped roofs
  '-5,-2': { name: 'Tallow Harbour', mark: 'candle', kit: K(['#f6e0a0', '#f8f0d8', '#f0c878'], '#f4f4f0', '#b87a2a') },
  '-8,-2': { name: 'Lampwright', mark: 'daymarks', kit: K(['#e8b8a0', '#d8c8c0', '#f0d8c8'], '#dcd8d4', '#b8483a') },
  // the Reef: huts on posts
  '-3,5': { name: 'Barnacle Row', mark: 'anchor', kit: K(['#6a7a78', '#8a9890', '#586866'], '#8a9478', '#3a4a48') },
  '0,6': { name: 'Port Garrick', style: 'terraced', mark: 'mast', kit: K(['#b85a42', '#c87a58', '#9a4a3a'], '#c8a058', '#4a2a20') },
  '-11,5': { name: 'Ambergris Point', mark: 'jaw', kit: K(['#d8c8a0', '#c8b080', '#e8dcc0'], '#d8b868', '#6a5238') },
  '-7,12': { name: 'The Sai', mark: 'highboat', kit: K(['#5a7a9a', '#7a98b0', '#4a6480'], '#a89868', '#2e3e50') },
  // the Drowned: worn marble
  '-12,13': { name: 'The Capstn', mark: 'bellframe', kit: K(['#cfd8d0', '#bcc8c0', '#dce2da'], '#6a7a78', '#4e7a6a') },
  '9,17': { name: 'Isle of Esplnade', mark: 'feet', kit: K(['#e8dcc0', '#d8c8a8', '#f0e8d4'], '#b0805a', '#8a6a3a') },
  '17,11': { name: 'The Viadct', mark: 'viaduct', kit: K(['#d8c4bc', '#c8b0a8', '#e4d4cc'], '#8a5a58', '#6a4a5a') },
  '-20,9': { name: 'Isle of Abaco', mark: 'prow', kit: K(['#b8bcc8', '#a4a8b8', '#ccd0d8'], '#5a5a70', '#3e4a6a') },
};
export const lookOf = (id, seed) => (seed === LOOKS_SEED ? HARBOURS[id] : undefined) || null;
/** beyond the last harbour (the world of seed 1337): what rolled a village there is a wild isle */
export const tooFar = (x, z, seed, id) => seed === LOOKS_SEED && Math.hypot(x, z) > LAST && !isKept(id);
/** an older save (main.js, before the World): a harbour that is gone now stays for as long as something open leads to it (a job, a passenger, an errand, a promise,
 *  a thread, the captain's own yard); the others leave the chart, and the ones that stay take their new names */
export function settleHarbours(state) {
  if (state.seed !== LOOKS_SEED) return;
  const open = JSON.stringify([state.job, state.passenger, state.haggle, state.quests, state.life && { ...state.life, frags: 0, fragAt: 0 }, state.story.threads, state.threads, state.story.ownyard]) || '';
  const was = (id, e) => CLEARED_HARBOURS.has(id) || (e && e.type === 'harbour' && Math.hypot(e.x, e.z) > LAST);
  for (const id of CLEARED_HARBOURS) if (open.includes(`"${id}"`)) keepIsles([id]);
  for (const [id, e] of Object.entries(state.discovered)) {
    if (was(id, e)) { if (open.includes(`"${id}"`)) keepIsles([id]); else delete state.discovered[id]; }
    else if (HARBOURS[id] && e && typeof e === 'object' && e.type === 'harbour') e.name = HARBOURS[id].name;
  }
  for (const id of Object.keys(state.rumoured)) if (was(id, state.rumoured[id]) && !isKept(id)) delete state.rumoured[id];
  for (const e of [state.job, state.passenger, ...state.quests]) if (e) for (const k of ['to', 'from', 'giver']) if (HARBOURS[e[k + 'Id']] && e[k + 'Name']) e[k + 'Name'] = HARBOURS[e[k + 'Id']].name;
}

// ---- the landmarks: in their own frame (ground y 0, front +z), kept within about 2.6 of the middle. No rng, no light, no text
const BARK = TILE.bark, ST = TILE.stone, PL = TILE.planks, W = TILE.white;
const beam = (A, x0, y0, z, x1, y1, w, col, tile) => {   // a slanted timber in the x-y plane
  const L = Math.hypot(x1 - x0, y1 - y0); A.push(x0, y0, z, 0, 1, 1, 1, 0, -Math.atan2(x1 - x0, y1 - y0)); A.box(0, 0, 0, w, L, w, col, tile); A.pop();
};
const MARKS = {
  vane(A) { A.cyl(0, 0, 0, 1.3, 1.1, 0.8, 8, '#b8b2a6', ST, true); A.cyl(0, 0.8, 0, 0.26, 0.16, 9.2, 6, '#f4f0e4', BARK, true); A.box(0, 8.4, 0, 3.4, 0.16, 0.16, '#3a3a40'); A.box(0, 8.4, 0, 0.16, 0.16, 3.4, '#3a3a40');   // a gull for a weathercock
    A.push(0, 10.1, 0, 0.5); A.blob(0, 0.3, 0, 1.25, 0.45, 0.45, '#f8f6ee', W, 0.1, 2); A.blob(1.25, 0.75, 0, 0.42, 0.36, 0.34, '#f8f6ee', W, 0.1, 3); A.box(1.8, 0.65, 0, 0.6, 0.16, 0.16, '#e8a030', W);
    beam(A, 0, 0.4, 0, -1.3, 2.1, 0.32, '#8a98a4', W); A.box(-1.5, 0.3, 0, 0.8, 0.14, 0.5, '#8a98a4', W); A.pop(); },
  watch(A) { A.box(0, 0, 0, 3.8, 1.2, 3.8, '#a89c88', ST); A.box(0, 1.2, 0, 3, 7.4, 3, '#e8d8a8', ST); A.box(0, 8.6, 0, 3.9, 0.7, 3.9, '#c8b484', ST);
    for (const x of [-1.6, 0, 1.6]) for (const z of [-1.6, 0, 1.6]) if (x || z) A.box(x, 9.3, z, 0.7, 0.8, 0.7, '#e8d8a8', ST);
    for (const y of [3.4, 6]) A.box(0, y, 1.52, 0.6, 1.2, 0.1, '#2e2a26'); A.box(0, 0, 1.92, 1.1, 2.1, 0.12, '#5a3418', PL); A.cyl(0, 9.3, 0, 0.12, 0.1, 4, 5, '#5a3418', BARK, true); A.box(0.95, 12, 0, 1.8, 1.1, 0.08, '#4a7fd8', TILE.flag); },
  crane(A) { A.cyl(0, 0, 0, 2.1, 1.9, 2.6, 8, '#9a9488', ST, true); A.cyl(0, 2.6, 0, 1.6, 1.3, 2.6, 8, '#7a5230', PL, true); A.cyl(0, 5.2, 0, 1.8, 0.1, 1.6, 8, '#4a5a78', TILE.roof, true);
    beam(A, 0.4, 4.6, 0, 4.3, 10.6, 0.42, '#5a3418', BARK); beam(A, -1, 4.2, 0, 4.1, 10.5, 0.16, '#c8b078', TILE.rope); A.box(4.2, 5.2, 0, 0.1, 5.3, 0.1, '#c8b078', TILE.rope); A.box(4.2, 4.2, 0, 1.1, 1, 1.1, '#a0662e', PL); },
  arch(A) { for (const s of [-1, 1]) { A.box(s * 1.75, 0, 0, 1.5, 5.6, 1.9, '#e8dcc8', ST); A.box(s * 1.75, 0, 0, 1.8, 0.7, 2.2, '#b8a890', ST); A.box(s * 1.75, 2.2, 0.97, 0.7, 1.7, 0.1, '#a83a4a', W); }
    A.box(0, 5.6, 0, 5.4, 0.6, 2.2, '#c8b8a0', ST); A.box(0, 6.2, 0, 4.6, 1.5, 1.8, '#e8dcc8', ST); A.box(0, 7.7, 0, 5, 0.35, 2.1, '#c8b8a0', ST); for (const s of [-1, 1]) A.blob(s * 1.7, 8.5, 0, 0.55, 0.6, 0.55, '#c9a85c', W, 0.1, 4); },
  dovecote(A) { A.cyl(0, 0, 0, 1.9, 1.6, 5.4, 8, '#f0e8d0', ST, false); A.cyl(0, 5.4, 0, 2.1, 2, 0.4, 8, '#a86a32', PL, true); A.cyl(0, 5.8, 0, 2.2, 0.5, 2.4, 8, '#a86a32', TILE.roof, false); A.cyl(0, 8.2, 0, 0.6, 0.55, 0.8, 6, '#f0e8d0', W, false); A.cyl(0, 9, 0, 0.85, 0.05, 0.9, 6, '#a86a32', TILE.roof, false);
    for (let i = 0; i < 10; i++) { const a = i * 1.257 + (i > 4 ? 0.6 : 0), y = i > 4 ? 4.4 : 3; A.push(0, 0, 0, a); A.box(0, y, 1.72, 0.42, 0.5, 0.14, '#3a3028'); A.box(0, y - 0.1, 1.86, 0.6, 0.1, 0.34, '#a86a32', PL); A.pop(); } },
  lookout(A) { for (const [x, z] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) { A.push(x * 1.5, 0, z * 1.5, 0, 1, 1, 1, -z * 0.09, x * 0.09); A.cyl(0, 0, 0, 0.17, 0.14, 7.6, 5, '#c8a858', BARK, true); A.pop(); }
    for (const y of [2.2, 4.6]) for (const s of [-1, 1]) { A.box(0, y, s * (1.5 - y * 0.09), 2.8 - y * 0.16, 0.14, 0.14, '#a88a48', BARK); A.box(s * (1.5 - y * 0.09), y + 0.2, 0, 0.14, 0.14, 2.8 - y * 0.16, '#a88a48', BARK); }
    A.box(0, 7.1, 0, 2.7, 0.2, 2.7, '#b08a50', PL); for (const s of [-1, 1]) A.box(s * 1.25, 7.3, 0, 0.12, 0.8, 2.6, '#c8a858', BARK); for (const [x, z] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) A.box(x * 1.1, 7.3, z * 1.1, 0.14, 2, 0.14, '#c8a858', BARK); A.cyl(0, 9.2, 0, 2.3, 0.1, 1.8, 6, '#f0a828', TILE.leaf, true); },
  nets(A) { for (const s of [-1, 1]) { A.cyl(s * 2.4, 0, 0, 0.24, 0.16, 9, 6, '#6a4a2e', BARK, true); A.box(s * 2.4, 8.2, 0, 0.9, 0.16, 0.16, '#6a4a2e', BARK); } A.box(0, 8.1, 0, 4.8, 0.12, 0.12, '#c8b078', TILE.rope);   // one net as high as a mast, a square of it mended in another colour
    for (let i = 0; i <= 8; i++) A.box(-2.1 + i * 0.525, 1.6 + Math.abs(i - 4) * 0.22, 0, 0.09, 6.5 - Math.abs(i - 4) * 0.22, 0.05, '#d8cca0', TILE.rope); for (let j = 0; j < 9; j++) A.box(0, 2.6 + j * 0.62, 0, 4.3, 0.09, 0.05, '#d8cca0', TILE.rope);
    A.box(0.9, 4.2, 0.06, 1.1, 1.2, 0.05, '#3a7a78', TILE.rope); for (let i = 0; i < 5; i++) A.blob(-2 + i, 1.6 + Math.abs(i - 2) * 0.4, 0, 0.26, 0.26, 0.26, '#c8582a', W, 0.1, i); },
  conch(A) { A.cyl(0, 0, 0, 2.2, 2, 0.7, 8, '#c8c0b0', ST, true); A.cyl(0, 0.7, 0, 1.5, 1.3, 1.2, 8, '#e0d8c8', ST, true); A.push(0, 3.4, 0, 0.5, 1, 1, 1, 0, 0.7);   // a shell as big as a house
    A.cyl(0, -2, 0, 0.35, 1.7, 2.2, 8, '#f4a8a8', W, true); A.cyl(0, 0.2, 0, 1.95, 1.4, 0.9, 8, '#f8d0b8', W, true); A.cyl(0, 1.1, 0, 1.45, 0.95, 0.9, 8, '#f4b8a8', W, true); A.cyl(0, 2, 0, 1, 0.55, 0.8, 8, '#f8d0b8', W, true); A.cyl(0, 2.8, 0, 0.6, 0.08, 1.2, 8, '#f4a8a8', W, true);
    for (let i = 0; i < 6; i++) A.blob(Math.cos(i * 1.047) * 1.85, 0.7, Math.sin(i * 1.047) * 1.85, 0.34, 0.5, 0.34, '#f8e4d0', W, 0.1, i); A.box(1.1, -1.4, 0.9, 0.9, 1.9, 0.5, '#e8607a', W); A.pop(); },
  tree(A, B, D) { A.cyl(0, 0, 0, 1.3, 0.8, 4.4, 7, '#6a4a30', BARK, true); for (let i = 0; i < 5; i++) { const a = i * 1.257; A.push(0, 0, 0, a); A.box(0, 0, 1.3, 0.5, 0.6, 1.4, '#5a3e28', BARK); A.push(0, 3.8, 0.3, 0, 1, 1, 1, 0.75, 0); A.cyl(0, 0, 0, 0.4, 0.2, 3.6, 5, '#6a4a30', BARK, false); A.pop(); A.pop(); }   // one old tree over the roofs, a deck round it
    A.cyl(0, 2.9, 0, 2.3, 2.3, 0.2, 8, '#a87a48', PL, true); B.blob(0, 8.2, 0, 3.2, 1.6, 3.2, '#4a8a38', TILE.leaf, 0.25, 2); for (let i = 0; i < 5; i++) B.blob(Math.cos(i * 1.257) * 2.7, 6.9 + (i % 2) * 0.6, Math.sin(i * 1.257) * 2.7, 1.9, 1.1, 1.9, i % 2 ? '#5a9a40' : '#3f7a34', TILE.leaf, 0.25, i);
    for (let i = 0; i < 7; i++) D.box(Math.cos(i * 0.9) * 2.2, 4.6 + (i % 3) * 0.5, Math.sin(i * 0.9) * 2.2, 0.08, 1.6, 0.08, '#4a4038', TILE.rope); },
  kiln(A) { A.cyl(0, 0, 0, 2.2, 2.2, 1.6, 8, '#b8683a', ST, false); A.cyl(0, 1.6, 0, 2.2, 1.7, 1.6, 8, '#c87a48', ST, false); A.cyl(0, 3.2, 0, 1.7, 0.7, 1.6, 8, '#b8683a', ST, false); A.cyl(0, 4.8, 0, 0.7, 0.55, 4.6, 7, '#c87a48', ST, true); A.cyl(0, 9.2, 0, 0.8, 0.8, 0.4, 7, '#5a3a30', ST, true);
    A.box(0, 0, 2.1, 1.3, 1.6, 0.5, '#8a4a2c', ST); A.box(0, 0, 2.37, 0.8, 1.2, 0.06, '#241a16'); for (let i = 0; i < 6; i++) A.box(-2.6 + (i % 3) * 0.55, i > 2 ? 0.35 : 0, 2.2, 0.5, 0.32, 0.8, '#d88a58', W); },
  candle(A) { A.cyl(0, 0, 0, 2.3, 2.3, 0.5, 8, '#b08a3a', ST, true); A.cyl(0, 0.5, 0, 1.3, 1.2, 8, 8, '#f8f0d8', W, true); for (let i = 0; i < 6; i++) { const a = i * 1.047, h = 1.4 + (i * 37 % 5) * 0.8; A.box(Math.cos(a) * 1.2, 8.4 - h, Math.sin(a) * 1.2, 0.42, h, 0.42, '#fff8e4', W); }   // the tallow works' sign: a candle that is never lit
    A.blob(0, 0.6, 0, 1.9, 0.5, 1.9, '#f0e4c0', W, 0.2, 6); A.box(0, 8.4, 0, 0.16, 1, 0.16, '#2a2420'); },
  daymarks(A) { [[-1.7, 0, 6.4], [0.1, -0.7, 9.6], [1.8, 0.4, 5]].forEach(([x, z, h], i) => { A.box(x, 0, z, 1.7, 0.5, 1.7, '#8a8480', ST); A.cyl(x, 0.5, z, 0.75, 0.34, h, 4, '#f4f0ea', W, true); A.cyl(x, 0.5 + h * 0.45, z, 0.62, 0.52, h * 0.2, 4, '#b8483a', W, false); A.cyl(x, 0.5 + h, z, 0.4, 0.02, 0.8, 4, i === 1 ? '#c9a85c' : '#4a4644', W, false); }); },
  anchor(A) { A.blob(0, 0.2, 0, 2.3, 0.7, 1.5, '#7a7a70', ST, 0.3, 3); A.push(0, 0.4, 0, 0, 1, 1, 1, 0, 0.12); A.box(0, 0, 0, 0.6, 7.6, 0.6, '#4a4e50', ST); A.box(0, 6.2, 0, 0.44, 0.44, 4.2, '#6a4a2e', BARK); for (const s of [-1, 1]) { beam(A, 0, 0.4, 0, s * 2.2, 2.2, 0.55, '#4a4e50', ST); A.box(s * 2.3, 2, 0, 0.9, 0.9, 0.9, '#3e4244', ST); }
    for (let i = 0; i < 8; i++) A.box(Math.cos(i * 0.785) * 0.75, 8.15 + Math.sin(i * 0.785) * 0.75, 0, 0.5, 0.5, 0.3, '#4a4e50', ST); for (let i = 0; i < 9; i++) A.blob((i % 2 ? 0.3 : -0.3), 0.7 + i * 0.55, 0.3, 0.2, 0.2, 0.16, '#d8d4c0', W, 0.2, i); A.pop(); },
  mast(A) { A.box(0, 0, 0, 2.4, 0.9, 2.4, '#7a6a58', ST); A.cyl(0, 0.9, 0, 0.42, 0.22, 11.6, 7, '#7a4a2a', BARK, true); for (const [y, w] of [[5.6, 5.2], [9, 3.8]]) { A.box(0, y, 0.3, w, 0.22, 0.22, '#5a3418', BARK); for (let i = 0; i < 5; i++) A.blob((i - 2) * w * 0.2, y - 0.15, 0.42, w * 0.12, 0.3, 0.3, '#b84a38', TILE.sail, 0.15, i); }
    A.cyl(0, 7.2, 0, 0.7, 0.95, 0.9, 8, '#8a5428', PL, true); for (const s of [-1, 1]) for (const z of [-0.6, 0.6]) { A.push(0, 0, z); beam(A, s * 2.5, 0, 0, s * 0.4, 7.2, 0.07, '#c8b078', TILE.rope); A.pop(); } },
  jaw(A) { for (const s of [-1, 1]) { let x = s * 2.4, y = -0.2; for (const [dx, dy, r] of [[0.25, 2.4, 0.46], [-0.1, 2.3, 0.4], [-0.75, 1.9, 0.34], [-1.3, 1.1, 0.28]]) { const nx = x + s * dx, ny = y + dy; beam(A, x, y, 0, nx, ny + 0.15, r * 1.6, '#ece4d0', TILE.bone); x = nx; y = ny; } }   // a whale's jaw set up as a gate
    for (const s of [-1, 1]) A.blob(s * 2.4, 0, 0, 0.8, 0.5, 0.8, '#8a8478', ST, 0.3, 5); },
  highboat(A) { for (const [x, z] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) { A.push(x * 1.1, 0, z * 1.7, 0, 1, 1, 1, -z * 0.05, x * 0.07); A.cyl(0, 0, 0, 0.2, 0.16, 6, 5, '#5a4a3a', BARK, true); A.pop(); } beam(A, -1.1, 0.6, 1.7, 0.8, 5.2, 0.14, '#5a4a3a', BARK); beam(A, 1.1, 0.6, -1.7, -0.8, 5.2, 0.14, '#5a4a3a', BARK);   // a boat put up out of reach of the sea
    A.box(0, 5.8, 0, 1.3, 0.7, 4.4, '#3a5a7a', PL); A.box(0, 6.3, 0, 2, 0.7, 5, '#4a7098', PL); A.box(0, 7, 0, 2.2, 0.2, 5.2, '#d8d0b8', PL); A.box(0, 6.6, 2.8, 0.9, 1.4, 0.8, '#4a7098', PL); A.box(0, 6.6, -2.7, 1.4, 1, 0.5, '#4a7098', PL); A.cyl(0, 7.1, 0.4, 0.14, 0.1, 3.4, 5, '#5a4a3a', BARK, true); },
  bellframe(A) { A.box(0, 0, 0, 5, 0.6, 3, '#a8a89c', ST); for (const s of [-1, 1]) for (const z of [-1, 1]) { A.push(0, 0.6, z * 0.9); beam(A, s * 2.1, 0, 0, s * 1.3, 7, 0.44, '#6a5a48', BARK); A.pop(); } for (const z of [-0.9, 0.9]) A.box(0, 7.3, z, 3.6, 0.44, 0.44, '#6a5a48', BARK); A.box(0, 7.7, 0, 0.6, 0.5, 2.6, '#4e4438', BARK);   // a frame for a great bell, and no bell
    A.box(0, 4.6, 0, 0.1, 3.1, 0.1, '#b8a878', TILE.rope); A.gable(0, 8.2, 0, 4.4, 1.3, 3.2, '#6a7a78', TILE.roof, '#6a7a78'); },
  feet(A) { A.box(0, 0, 0, 5, 1.6, 3.8, '#c8bca4', ST); A.box(0, 1.6, 0, 4.4, 0.4, 3.2, '#b0a48c', ST); for (const s of [-1, 1]) { const h = s < 0 ? 5.8 : 3.2; A.box(s * 1.05, 2, 0.4, 1.1, 0.6, 2.3, '#e8dcc0', ST); A.cyl(s * 1.05, 2.3, -0.2, 0.55, 0.78, h * 0.6, 7, '#e8dcc0', ST, true); A.cyl(s * 1.05, 2.3 + h * 0.6, -0.2, 0.78, 0.66, h * 0.4, 7, '#ddd0b4', ST, true); }   // what is left of somebody very large
    A.blob(2, 2.2, 1.2, 0.5, 0.4, 0.5, '#d8ccb0', ST, 0.35, 7); },
  viaduct(A) { for (const [x, h] of [[-2.5, 7.6], [0, 7.6], [2.5, 5]]) { A.box(x, 0, 0, 1.1, h, 1.5, '#d8c4bc', ST); A.box(x, 0, 0, 1.4, 0.6, 1.8, '#a89490', ST); A.box(x, h * 0.55, 0, 1.3, 0.3, 1.7, '#b8a49c', ST); } A.box(-1.25, 7.6, 0, 3.7, 1, 1.5, '#d8c4bc', ST); A.box(-1.6, 8.6, 0, 3, 0.35, 1.8, '#a89490', ST);   // two arches of something that went on
    for (const s of [-1, 1]) { A.push(-1.25, 0, 0); beam(A, s * 0.75, 5.9, 0, s * 0.1, 7.6, 0.9, '#c8b0a8', ST); A.pop(); } A.push(0.7, 7.5, 0, 0, 1, 1, 1, 0, -0.4); A.box(0.3, 0, 0, 1, 0.8, 1.4, '#d8c4bc', ST); A.pop(); },
  prow(A) { A.push(0, -0.6, 0, 0, 1, 1, 1, -0.22, 0); for (let i = 0; i < 7; i++) { const w = 3.6 * Math.pow(1 - i / 7.6, 0.6), dd = 2.2 * Math.pow(1 - i / 8, 0.7); A.box(0, i * 1.35, 0, w, 1.4, dd, i % 2 ? '#5a5a68' : '#6a6876', PL); } A.box(0, 0, 1.15, 0.36, 10.2, 0.36, '#3a3844', BARK); beam(A, 0, 9, 0.4, 0.6, 12.6, 0.24, '#4a4650', BARK);   // a ship standing on her stern, the bow to the sky
    for (const s of [-1, 1]) A.box(s * 0.9, 5.6, 0.85, 0.4, 0.6, 0.12, '#201e26'); A.pop(); for (let i = 0; i < 5; i++) A.blob(Math.cos(i * 1.257) * 2, 0.1, Math.sin(i * 1.257) * 1.6, 0.8, 0.5, 0.7, '#8a8a90', ST, 0.35, i); },
};
export const markIds = Object.keys(MARKS);

/** put the harbour's landmark on its clearest ground, away from the pier; adds its footprint to `feet` (the finish keeps off it) */
export function placeMark(S, mark, feet) {
  const { d, dockTh, A, B, D, terrainHeight, shoreR, angleDiff } = S, build = MARKS[mark]; if (!build) return null;
  const pts = []; for (let i = 0; i < A.p.length; i += 9) { const x = A.p[i], z = A.p[i + 2]; if (Math.hypot(x, z) < d.r * 1.3 && A.p[i + 1] > terrainHeight(d, x, z) + 0.4) pts.push(x, z); }
  let best = null;
  for (let i = 0; i < 40; i++) for (const t of [0, 0.2, 0.32, 0.44, 0.56, 0.68]) {
    const th = i / 40 * Math.PI * 2; if (t && Math.abs(angleDiff(th, dockTh)) < 0.95) continue;
    const x = Math.cos(th) * shoreR(d, th) * t, z = Math.sin(th) * shoreR(d, th) * t, hs = [[0, 0], [2.2, 0], [-2.2, 0], [0, 2.2], [0, -2.2]].map(([a, b]) => terrainHeight(d, x + a || 0.01, z + b));
    const lo = Math.min(...hs), slope = Math.max(...hs) - lo; if (lo < 0.6) continue;
    let near = 1e9; for (let k = 0; k < pts.length; k += 2) { const q = (pts[k] - x) ** 2 + (pts[k + 1] - z) ** 2; if (q < near) near = q; }
    const score = Math.min(Math.sqrt(near), 5) - slope * 0.9 - (t === 0 ? 0.5 : 0); if (!best || score > best.score) best = { score, x, z, y: Math.min(lo + 0.3, terrainHeight(d, x || 0.01, z)) - 0.15, near: Math.sqrt(near) };
  }
  if (!best) return null;
  const ry = Math.PI / 2 - dockTh, k = Math.max(1.1, Math.min(1.75, best.near / 2.8)), ky = d.sh && d.sh.rim ? 1.95 : 1.65;   // as wide as the ground allows, and always tall: over the roofs, and over the rim of a bowl
  for (const b of [A, B, D]) b.push(best.x, best.y, best.z, ry, k, ky, k); build(A, B, D); for (const b of [A, B, D]) b.pop();
  feet.push({ x: best.x, z: best.z, ry, kind: 'warehouse', hw: 2.4 * k, front: 2.4 * k, r: 2.8 * k });
  return { ...best, mark };
}
