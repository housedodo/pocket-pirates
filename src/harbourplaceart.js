// The places of a harbour whose island is the menu (ui/harbourplaces.js; owner, 2026-12-24, a trial on Tama): the harbourmaster's desk on the
// pier, the tavern, the market and the shipwright's slip, all by the landing where the ashore camera sees them. Each is known by what it is
// (a sign board, awnings, a hull on the stocks), never by an icon. A place the voyage has not opened yet is shut: canvas down, nobody there.
// At night an open place has its lamp lit. The market, the desk and the slip are built the same wherever they stand.
import { Builder } from './builder.js';
import { TILE } from './textures.js';
import { mats } from './psx.js';
import { mulberry32 } from './util.js';

const WOOD = '#8a5a34', DARK = '#5a3a22', POST = '#6b4a2e';
/** where they stand, in the pier's frame: x to the right as you look ashore, z out along the pier. w, h, d: the box a pointer finds */
export const TAMA_PLACES = {
  tavern: { x: -7.4, z: 26, yaw: 0.2, w: 7, h: 5, d: 5 },
  board: { x: -3.3, z: 46.5, yaw: 0, w: 3.6, h: 3, d: 3.2 },
  kitchen: { x: 3.3, z: 46.5, yaw: 0, w: 3.8, h: 3, d: 3.2 },
  market: { x: 8, z: 31.5, yaw: -0.2, w: 6, h: 3, d: 3.4 },
  wright: { x: 17.5, z: 32, yaw: -0.45, w: 6.6, h: 4, d: 6 },
};

function desk(on, lit) {
  on('all', (b) => {
    b.box(0, -0.2, 0, 3.6, 0.2, 3.2, '#b08a5c', TILE.planks); for (const x of [-1.6, 1.6]) for (const z of [-1.4, 1.4]) b.cyl(x, -2.8, z, 0.16, 0.14, 2.7, 5, '#4a3524', TILE.bark);
    b.box(0, 0, -1.2, 3.2, 2.2, 0.12, '#e8dcc0', TILE.planks); for (const x of [-1.6, 1.6]) b.box(x, 0, 0.5, 0.12, 2.3, 0.12, POST, TILE.bark);
    b.push(0, 2.35, -0.35, 0, 1, 1, 1, 0.22); b.box(0, 0, 0, 3.7, 0.1, 2.3, '#5aa0d8', TILE.sail); b.pop();
    b.box(0.75, 1.0, -1.1, 1.5, 0.95, 0.06, DARK, TILE.planks);                                       // the board
    b.box(-0.2, 0.76, 0.1, 1.9, 0.09, 0.8, WOOD, TILE.planks); for (const x of [-1.0, 0.6]) b.box(x, 0, 0.1, 0.1, 0.76, 0.66, DARK);
  });
  on('open', (b) => {
    for (const [x, y, c] of [[0.3, 1.45, '#f4ead0'], [0.75, 1.5, '#ecdcb4'], [1.2, 1.42, '#f4ead0'], [0.45, 1.08, '#e8d8b0'], [1.05, 1.06, '#f4ead0']]) b.box(x, y, -1.05, 0.34, 0.36, 0.03, c);   // what is posted today
    b.box(-0.35, 0.85, 0.1, 0.72, 0.06, 0.46, '#f4ead0'); b.box(-0.35, 0.85, 0.1, 0.05, 0.08, 0.48, '#a8442a');      // the book, open
    b.cyl(0.4, 0.85, 0.2, 0.07, 0.08, 0.12, 6, '#2a2622'); b.blob(-1.25, 0.3, 0.75, 0.36, 0.4, 0.32, '#c8a878', TILE.rope, 0.2, 3); b.box(1.2, 0, 0.7, 0.6, 0.5, 0.5, '#a07040', TILE.planks);   // ink, a mail sack, a parcel
  });
  lit(-1.45, 1.75, 0.55);
}
function market(on, lit) {
  const stall = (b, x, cols) => {
    for (const sx of [-1.15, 1.15]) for (const sz of [-0.6, 0.7]) b.box(x + sx, 0, sz, 0.11, sz < 0 ? 2.3 : 1.95, 0.11, POST, TILE.bark);
    b.box(x, 0, 0.5, 2.3, 0.8, 0.7, '#9a6a3a', TILE.planks);
    b.push(x, 2.12, 0.1, 0, 1, 1, 1, 0.26); for (let i = 0; i < 6; i++) b.box(-1.1 + i * 0.44, 0, 0, 0.44, 0.08, 1.8, cols[i % 2], TILE.sail); b.pop();
  };
  on('all', (b) => { stall(b, -1.45, ['#e85a3a', '#f8f0dc']); stall(b, 1.45, ['#3a9a8a', '#f8f0dc']); });
  on('open', (b) => {
    for (let i = 0; i < 6; i++) b.blob(-2.3 + i * 0.34, 0.88, 0.45 + (i % 2) * 0.2, 0.17, 0.15, 0.17, ['#f0c030', '#e85a3a', '#5ec45a'][i % 3], TILE.white, 0.05, i);
    for (let i = 0; i < 5; i++) { b.box(0.7 + i * 0.36, 0.82, 0.5, 0.17, 0.08, 0.5, i % 2 ? '#8ab0c8' : '#c8d8e0'); b.box(0.7 + i * 0.36, 0.82, 0.2, 0.22, 0.07, 0.12, '#6a90a8'); }
    b.cyl(-3.1, 0, 0.9, 0.38, 0.34, 0.6, 8, '#9a6a3a', TILE.planks); b.blob(-3.1, 0.65, 0.9, 0.32, 0.2, 0.32, '#f4a040', TILE.white, 0.15, 2); b.box(3.0, 0, 0.8, 0.7, 0.6, 0.6, '#a07040', TILE.planks);
  });
  on('shut', (b) => { for (const x of [-1.45, 1.45]) b.box(x, 0.75, 0.9, 2.3, 1.2, 0.08, '#b8a888', TILE.sail); });
  lit(0, 1.6, 0.75);
}
function slip(on, lit) {
  on('all', (b) => {
    for (const x of [-2.6, 2.6]) for (const z of [-2.2, 1.6]) b.box(x, -0.5, z, 0.22, 3.7, 0.22, POST, TILE.bark);
    b.gable(0, 3.1, -0.3, 6.2, 1.3, 4.8, '#5a6a78', TILE.roof, '#8a6a4a'); b.box(0, 3.0, 1.75, 5.4, 0.2, 0.2, DARK, TILE.bark);
    for (const z of [-1.2, 0.2, 1.5]) b.box(0, -0.1, z, 2.2, 0.35, 0.26, DARK, TILE.bark);                 // the stocks
    b.box(0, 0.3, 0.2, 0.2, 0.24, 4.4, WOOD, TILE.planks); b.push(0, 0.35, 2.4, 0, 1, 1, 1, -0.35); b.box(0, 0, 0, 0.2, 1.6, 0.24, WOOD, TILE.planks); b.pop();   // keel and stem
    for (let i = 0; i < 6; i++) { const z = -1.7 + i * 0.72, w = [0.75, 0.95, 1.05, 1.0, 0.8, 0.45][i]; for (const s of [-1, 1]) { b.push(s * 0.1, 0.45, z, 0, 1, 1, 1, 0, -s * 0.75); b.box(0, 0, 0, 0.13, w, 0.14, '#b8885a', TILE.planks); b.pop(); b.box(s * (0.1 + w * 0.68), 0.45 + w * 0.7, z, 0.13, 0.75, 0.14, '#b8885a', TILE.planks); } }
    for (const s of [-1, 1]) b.box(s * 0.62, 0.75, -0.1, 0.09, 0.26, 3.5, '#c89a62', TILE.planks);           // the first strake is on
  });
  on('open', (b) => {
    b.box(2.0, 0.75, 1.9, 1.6, 0.08, 0.5, '#c89a62', TILE.planks); for (const x of [1.4, 2.6]) { b.box(x, 0, 1.9, 0.1, 0.75, 0.5, DARK); }   // a plank on trestles, a saw in it
    b.box(1.9, 0.83, 1.9, 0.05, 0.22, 0.7, '#a8b0b0'); for (let i = 0; i < 4; i++) b.box(-2.2, i * 0.12, 1.0 + (i % 2) * 0.1, 0.9, 0.11, 2.6, i % 2 ? '#c89a62' : '#b8885a', TILE.planks);
    b.cyl(-1.3, 0, 2.3, 0.26, 0.22, 0.34, 7, '#2e2e34', TILE.stone);
  });
  on('shut', (b) => b.box(0, 0.5, 1.95, 5.2, 2.5, 0.08, '#a89a80', TILE.sail));
  lit(-2.45, 2.2, 1.85);
}
/** the lamp and the menu board that mark the tavern by the landing (the house itself is world.js's own tavern) */
function tavernFront(on, lit) {
  on('open', (b) => { b.push(1.6, 0, 3.2, -0.3); b.box(0, 0, 0, 0.8, 1.1, 0.08, DARK, TILE.planks); b.box(0, 0.15, 0.05, 0.66, 0.85, 0.04, '#2e3a34'); for (let i = 0; i < 3; i++) b.box(-0.05, 0.75 - i * 0.2, 0.08, 0.42 - i * 0.06, 0.05, 0.02, '#e8dcc0'); b.pop(); });
  lit(-0.95, 1.95, 2.25); lit(0.95, 1.95, 2.25);
}

/** build them into Tama. ctx: { d, extra, g (ground height at x, z), tavern(x, y, z, ry, rng), person(b, kind, x, y, z, ry, rng) } */
export function harbourPlaces({ d, extra, g, tavern, person }) {
  const th = d.dockTh, turn = Math.PI / 2 - th, c = Math.cos(turn), s = Math.sin(turn), rng = mulberry32((d.seed || 1) ^ 0x51ace);
  const states = (extra.states = extra.states || []);
  d.places = {};
  for (const [id, p] of Object.entries(TAMA_PLACES)) {
    const x = p.x * c + p.z * s, z = -p.x * s + p.z * c, pier = id === 'board' || id === 'kitchen', y = pier ? 0.8 : g(x, z) - 0.05, ry = turn + p.yaw;
    d.places[id] = { x, y, z, ry, w: p.w, h: p.h, d: p.d };
    if (id === 'kitchen') continue;                                       // Hollis's own place is seatart.js's
    const open = (i) => !(i.gctx && i.gctx.place) || i.gctx.place(id);
    const add = (fn, when, mat, prep) => { const b = new Builder(); if (prep) prep(b); b.push(x, y, z, ry); fn(b); b.pop(); states.push({ b, when, mat }); };
    const on = (k, fn) => add(fn, k === 'all' ? () => true : k === 'open' ? (i) => !i.isDark && open(i) : (i) => i.isDark || !open(i));
    const lit = (lx, ly, lz) => { on('all', (b) => { b.box(lx, ly - 0.04, lz, 0.36, 0.05, 0.36, '#2a2622'); b.box(lx, ly + 0.35, lz, 0.38, 0.07, 0.38, '#2a2622'); }); add((b) => b.box(lx, ly - 0.05, lz, 0.32, 0.4, 0.32, '#ffb040'), (i) => !i.isDark && open(i) && !!i.tod && i.tod.night > 0.35, mats.glow, (b) => { b.ambient = 1; b.grime = 0; }); };
    if (id === 'tavern') { tavern(x, y, z, ry, rng); extra.tavern = { x, z, ry }; tavernFront(on, lit); }
    if (id === 'board') desk(on, lit);
    if (id === 'market') market(on, lit);
    if (id === 'wright') slip(on, lit);
    const who = { board: ['harbourmaster', -0.4, -0.6], market: ['market', 1.4, -0.35], wright: ['docker', 1.2, 2.6] }[id];   // whoever works there, by day
    if (who) add((b) => person(b, who[0], who[1], 0, who[2], id === 'wright' ? 0.6 : 0, rng), (i) => !i.isDark && !i.landed && open(i) && !!i.tod && i.tod.night < 0.5);
  }
  // the kitchen's stove smokes while its cook has something to say (gctx.wants), from its pipe
  const k = d.places.kitchen, kc = Math.cos(k.ry), ks = Math.sin(k.ry), px = -1.35, pz = -0.85;
  (extra.puffs = extra.puffs || []).push({ at: [k.x + px * kc + pz * ks, k.y + 2.9, k.z - px * ks + pz * kc], n: (i) => (!i.isDark && i.gctx && i.gctx.wants && i.gctx.wants('kitchen') ? 6 : 0), size: 0.55 });
}
