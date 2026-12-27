// The places of a harbour (ui/harbourplaces.js: the island is the menu; owner, 2026-12-24, first on Tama, then everywhere): the harbourmaster's
// desk on the pier, the tavern, the market and the shipwright's slip, all by the landing where the ashore camera sees them. Each is known by
// what it is (a sign board, awnings, a hull on the stocks), never by an icon. A place the voyage has not opened yet is shut: canvas down, nobody
// there. At night an open place has its lamp lit. Tama's stand on its own ground; every other harbour has a small timber quay for them, so that
// they are in sight whatever the hill behind is like. A broken one (brokenplaces.js) is a ruin, then new timber going up, then whole.
import { Builder } from './builder.js';
import { TILE } from './textures.js';
import { mats } from './psx.js';
import { mulberry32 } from './util.js';
import { quayOf, quayExtras, shedRoof } from './quaykit.js';

const WOOD = '#8a5a34', DARK = '#5a3a22', POST = '#6b4a2e';
/** where they stand, in the pier's frame: x to the right as you look ashore, z out along the pier. w, h, d: the box a pointer finds */
const TAMA_PLACES = {
  tavern: { x: -7.4, z: 26, yaw: 0.2, w: 7, h: 5, d: 5 },
  board: { x: -3.3, z: 46.5, yaw: 0, w: 3.6, h: 3, d: 3.2 },
  kitchen: { x: 3.3, z: 46.5, yaw: 0, w: 3.8, h: 3, d: 3.2 },
  market: { x: 8, z: 31.5, yaw: -0.2, w: 6, h: 3, d: 3.4 },
  wright: { x: 17.5, z: 32, yaw: -0.45, w: 6.6, h: 4, d: 6 },
};

function desk(on, lit, fine, k) {
  on('all', (b) => {
    b.box(0, -0.2, 0, 3.6, 0.2, 3.2, '#b08a5c', TILE.planks); for (const x of [-1.6, 1.6]) for (const z of [-1.4, 1.4]) b.cyl(x, -2.8, z, 0.16, 0.14, 2.7, 5, '#4a3524', TILE.bark);
    b.box(0, 0, -1.2, 3.2, 2.2, 0.12, '#e8dcc0', TILE.planks); for (const x of [-1.6, 1.6]) b.box(x, 0, 0.5, 0.12, 2.3, 0.12, k ? k.post : POST, TILE.bark);
    b.push(0, 2.35, -0.35, 0, 1, 1, 1, 0.22); b.box(0, 0, 0, 3.7, 0.1, 2.3, fine ? '#2c4c9c' : k ? k.desk : '#5aa0d8', TILE.sail); if (fine || (k && k.trim)) b.box(0, -0.02, 1.17, 3.72, 0.14, 0.05, '#e8b83a'); b.pop();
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
function market(on, lit, fine, k) {
  const stall = (b, x, cols) => {
    for (const sx of [-1.15, 1.15]) for (const sz of [-0.6, 0.7]) b.box(x + sx, 0, sz, 0.11, sz < 0 ? 2.3 : 1.95, 0.11, k ? k.post : POST, TILE.bark);
    b.box(x, 0, 0.5, 2.3, 0.8, 0.7, k ? k.counter : '#9a6a3a', k ? k.counterTile : TILE.planks);
    b.push(x, 2.12, 0.1, 0, 1, 1, 1, 0.26); for (let i = 0; i < 6; i++) b.box(-1.1 + i * 0.44, 0, 0, 0.44, 0.08, 1.8, cols[i % 2], TILE.sail); if (fine || (k && k.trim)) b.box(0, -0.03, 0.92, 2.66, 0.13, 0.05, '#e8b83a'); b.pop();
  };
  on('all', (b) => { stall(b, -1.45, fine ? ['#2c4c9c', '#f8f0dc'] : k ? k.awn[0] : ['#e85a3a', '#f8f0dc']); stall(b, 1.45, fine ? ['#2c4c9c', '#f8f0dc'] : k ? k.awn[1] : ['#3a9a8a', '#f8f0dc']); });
  on('open', (b) => {
    for (let i = 0; i < 6; i++) b.blob(-2.3 + i * 0.34, 0.88, 0.45 + (i % 2) * 0.2, 0.17, 0.15, 0.17, ['#f0c030', '#e85a3a', '#5ec45a'][i % 3], TILE.white, 0.05, i);
    for (let i = 0; i < 5; i++) { b.box(0.7 + i * 0.36, 0.82, 0.5, 0.17, 0.08, 0.5, i % 2 ? '#8ab0c8' : '#c8d8e0'); b.box(0.7 + i * 0.36, 0.82, 0.2, 0.22, 0.07, 0.12, '#6a90a8'); }
    b.cyl(-3.1, 0, 0.9, 0.38, 0.34, 0.6, 8, '#9a6a3a', TILE.planks); b.blob(-3.1, 0.65, 0.9, 0.32, 0.2, 0.32, '#f4a040', TILE.white, 0.15, 2); b.box(3.0, 0, 0.8, 0.7, 0.6, 0.6, '#a07040', TILE.planks);
  });
  on('shut', (b) => { for (const x of [-1.45, 1.45]) b.box(x, 0.75, 0.9, 2.3, 1.2, 0.08, '#b8a888', TILE.sail); });
  lit(0, 1.6, 0.75);
}
function slip(on, lit, flat, fine, k) {
  on('all', (b) => {
    for (const x of [-2.6, 2.6]) for (const z of [-2.2, 1.6]) b.box(x, -0.5, z, 0.22, 3.7, 0.22, k ? k.post : POST, TILE.bark);
    if (!fine && shedRoof(b, k)) { /* the water's own roof (quaykit.js) */ }
    else if (fine) { b.gable(0, 3.1, -0.3, 6.2, 1.3, 4.8, '#4a5a88', TILE.white, '#e8e4d8'); b.box(0, 4.36, -0.3, 0.16, 0.1, 4.9, '#e8b83a'); }   // slate and a gilt ridge
    else if (flat) { b.push(0, 3.3, -0.3, 0, 1, 1, 1, 0.2); for (let i = 0; i < 9; i++) b.box(-2.75 + i * 0.69, (i % 2) * 0.04, 0, 0.67, 0.12, 4.9, i % 3 ? '#8a5a30' : '#a06c38', TILE.planks); b.pop(); } else b.gable(0, 3.1, -0.3, 6.2, 1.3, 4.8, '#5a6a78', TILE.roof, '#8a6a4a'); b.box(0, 3.0, 1.75, 5.4, 0.2, 0.2, DARK, TILE.bark);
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

// ---------------------------------------------------------------- broken, and on the way back
const CHAR = '#241e1c', SOOT = '#3a3230', NEW = '#d8ac70';
const beam = (b, x, y, z, w, h, d, col, rx, rz) => { b.push(x, y, z, 0, 1, 1, 1, rx, rz); b.box(0, 0, 0, w, h, d, col, TILE.planks); b.pop(); };
const stack = (b, x, z, n, ry = 0) => { b.push(x, 0, z, ry); for (let i = 0; i < n; i++) b.box((i % 3 - 1) * 0.34, Math.floor(i / 3) * 0.16, 0, 0.3, 0.14, 2.6, i % 2 ? NEW : '#c89a5e', TILE.planks); b.pop(); };
const ruins = {
  market(b) {   // burned to the counters; a man with a cart sells water and biscuit beside it
    for (const [x, z, h, a] of [[-2.6, -0.6, 1.5, 0.1], [-0.3, -0.6, 0.8, -0.2], [0.4, 0.7, 1.2, 0.15], [2.6, -0.6, 1.9, -0.08], [-2.6, 0.7, 0.5, 0.3]]) beam(b, x, -0.05, z, 0.13, h, 0.13, CHAR, a, a * 1.4);
    b.box(-1.45, 0, 0.5, 2.0, 0.34, 0.7, CHAR, TILE.planks); beam(b, 1.5, 0.05, 0.5, 2.2, 0.3, 0.6, SOOT, 0, 0.22); beam(b, 0.2, 0.1, 0.1, 3.4, 0.12, 0.14, CHAR, 0.2, 0.12);
    b.blob(-0.4, 0.05, 0.2, 1.5, 0.14, 0.9, '#4a4442', TILE.stone, 0.3, 4); b.blob(1.9, 0.05, -0.2, 0.9, 0.12, 0.7, '#5a5450', TILE.stone, 0.3, 7);
    b.quad([-2.5, 1.35, -0.6], [-1.5, 0.5, -0.5], [-1.6, 0.3, 0.2], [-2.5, 0.9, 0.1], '#8a4a3a', TILE.sail);   // what is left of an awning
    b.box(3.4, 0.42, 1.0, 1.5, 0.14, 0.9, WOOD, TILE.planks); for (const x of [2.95, 3.85]) b.cyl(x, 0.56, 1.0, 0.3, 0.28, 0.6, 7, '#9a6a3a', TILE.planks); for (const x of [2.9, 3.9]) b.box(x, 0, 1.0, 0.12, 0.44, 0.8, DARK);
  },
  wright(b) {   // the shed stands, the keel is laid, and there is not a plank in the place
    for (const x of [-2.6, 2.6]) for (const z of [-2.2, 1.6]) b.box(x, -0.5, z, 0.22, 3.7, 0.22, POST, TILE.bark);
    b.box(0, 3.0, 1.75, 5.4, 0.2, 0.2, DARK, TILE.bark); b.box(0, 3.0, -2.2, 5.4, 0.2, 0.2, DARK, TILE.bark); for (const x of [-2.2, -0.7, 0.8, 2.3]) beam(b, x, 3.15, -0.3, 0.14, 0.12, 4.4, '#7a5a3a', 0, 0);   // rafters, no roof
    for (const z of [-1.2, 0.2, 1.5]) b.box(0, -0.1, z, 2.2, 0.35, 0.26, DARK, TILE.bark); b.box(0, 0.3, 0.2, 0.2, 0.24, 4.4, '#7a6248', TILE.planks);
    b.push(0, 0.45, -1.0, 0, 1, 1, 1, 0, -0.75); b.box(0, 0, 0, 0.13, 0.95, 0.14, '#8a7050', TILE.planks); b.pop();   // one rib
    for (const x of [-2.2, -1.4]) b.box(x, 0, 0.6, 0.1, 1.1, 0.1, DARK); b.box(-1.8, 0.4, 0.6, 0.9, 0.08, 0.3, DARK); b.box(-1.8, 0.9, 0.6, 0.9, 0.08, 0.3, DARK);   // the timber rack, empty
    b.box(1.9, 0, 1.6, 0.7, 0.6, 0.6, '#8a6a4a', TILE.planks);
  },
  tavern(b) {   // walls to the shoulder, the roof gone, a table still used
    const W = '#b8a488', L = 2.5, D2 = 2.0;
    b.box(-L, 0, 0, 0.26, 1.7, D2 * 2, W, TILE.sand); b.box(L, 0, -0.5, 0.26, 1.1, D2 * 2 - 1, W, TILE.sand); b.box(-1.2, 0, -D2, 2.6, 2.3, 0.26, W, TILE.sand); b.box(1.4, 0, -D2, 2.2, 1.3, 0.26, W, TILE.sand);
    b.box(-1.9, 0, D2, 1.2, 1.3, 0.26, W, TILE.sand); b.box(1.9, 0, D2, 1.2, 0.8, 0.26, W, TILE.sand); b.box(-1.8, 0, -1.6, 0.9, 3.6, 0.8, '#8a7a6c', TILE.stone);   // the chimney stands
    beam(b, 0.6, 0.6, -0.6, 0.18, 0.18, 4.2, DARK, 0.42, 0.1); beam(b, 1.4, 0.4, 0.2, 0.18, 0.18, 3.8, '#6b4a2e', -0.3, 0.2); beam(b, 1.7, 0.1, -0.9, 1.9, 0.1, 1.5, '#7a4a3a', 0.35, 0.3);
    b.box(-0.6, 0.62, 0.6, 1.4, 0.1, 0.8, WOOD, TILE.planks); for (const x of [-1.1, -0.1]) b.box(x, 0, 0.6, 0.1, 0.62, 0.6, DARK); b.cyl(-0.8, 0.72, 0.6, 0.08, 0.08, 0.16, 6, '#c8a040'); b.box(-0.6, 0, 1.4, 1.2, 0.36, 0.3, DARK, TILE.planks);
  },
};
const works = {   // new timber among it: a frame, a ladder, a stack
  market(b) { for (const x of [-2.6, -0.3, 0.3, 2.6]) for (const z of [-0.6, 0.7]) b.box(x, 0, z, 0.12, z < 0 ? 2.3 : 1.95, 0.12, NEW, TILE.planks); for (const x of [-1.45, 1.45]) { b.box(x, 2.2, -0.6, 2.4, 0.1, 0.1, NEW, TILE.planks); b.box(x, 0, 0.5, 2.3, 0.14, 0.7, '#c89a5e', TILE.planks); } stack(b, 0, 1.9, 5, 1.5); },
  wright(b) { ruins.wright(b); b.push(0, 3.25, -1.35, 0, 1, 1, 1, 0.2); b.box(0, 0, 0, 5.6, 0.1, 1.9, NEW, TILE.planks); b.pop(); stack(b, 2.0, 0.2, 6); beam(b, -2.0, 0, 2.0, 0.1, 3.3, 0.1, NEW, -0.25, 0); beam(b, -1.5, 0, 2.0, 0.1, 3.3, 0.1, NEW, -0.25, 0); },
  tavern(b) { const W = '#d8c8a8'; for (const x of [-2.5, 2.5]) b.box(x, 0, 0, 0.26, 2.3, 4, W, TILE.sand); b.box(0, 0, -2, 5, 2.3, 0.26, W, TILE.sand); for (const x of [-1.75, 1.75]) b.box(x, 0, 2, 1.6, 2.3, 0.26, W, TILE.sand); b.box(-1.8, 0, -1.6, 0.9, 3.9, 0.8, '#8a7a6c', TILE.stone);
    for (const z of [-1.9, -0.6, 0.7, 1.9]) for (const s of [-1, 1]) beam(b, s * 1.3, 2.9, z, 2.9, 0.14, 0.14, NEW, 0, -s * 0.5); b.box(0, 3.5, 0, 0.16, 0.16, 4.2, NEW, TILE.planks); stack(b, 1.2, 3.1, 5, 1.4); },
};

// ---------------------------------------------------------------- where they stand
const SIZE = { tavern: [7, 5, 5], board: [3.6, 3, 3.2], kitchen: [3.8, 3, 3.2], market: [6, 3, 3.4], wright: [6.6, 4, 6] };
const DECK = 0.84;
/** a harbour's own quay: the market and the slip on the side away from the jetty, the tavern on the other. `h(x, z)` is the ground in the pier's frame */
function quaySpots(R, m, h, who, only) {
  const P = {}, put = (id, x, yaw, back) => {   // as far in as the hill allows: the ground behind must not come up through the floor
    let z = Math.max(R * 0.45, 4) ; const half = SIZE[id][0] / 2 - 0.4;
    for (; z < R + 3; z += 0.5) if (Math.max(h(x - half, z - back), h(x, z - back), h(x + half, z - back)) < DECK + 0.1) break;
    P[id] = { x, z: z + 0.2, yaw };
  };
  put('tavern', -m * 9.6, m * 0.2, 2.6); put('market', m * 9.2, -m * 0.16, 1.4); put('wright', m * 17, -m * 0.42, 3.1);
  P.board = { x: who ? -who * 3.3 : -m * 3.3, z: R + 1.6, yaw: 0 }; if (who) P.kitchen = { x: who * 3.3, z: R + 1.6, yaw: 0 };
  for (const [id, p] of Object.entries(P)) { [p.w, p.h, p.d] = SIZE[id]; if (only && !only(id)) delete P[id]; }
  return P;
}
/** the quay itself: a deck on piles under each place, and gangways from the pier */
function quay(b, P, R, fine, k) {   // fine: white stone with a blue and gold edge (Port Monay)
  const deck = (x, z, w, d, yaw) => { b.push(x, 0, z, yaw); b.box(0, DECK - 0.24, 0, w, 0.24, d, fine ? '#f4f0e4' : k ? k.deck : '#b08a5c', fine ? TILE.stone : k ? k.deckTile : TILE.planks); if (!fine && k && k.edge) b.box(0, DECK - 0.1, d / 2, w, 0.1, 0.08, k.edge); if (!fine && k && k.wall) { b.box(0, -1.8, -0.08, w - 0.16, DECK - 0.24 + 1.8, d - 0.16, k.wall, TILE.stone); b.box(0, 0.18, -0.08, w - 0.04, 0.14, d - 0.04, '#b8b0a0', TILE.stone); } /* a quay of dressed stone under it (Crown, Lantern) */ if (fine) for (const [ex, ez, ew, ed] of [[0, d / 2, w, 0.08], [0, -d / 2, w, 0.08], [w / 2, 0, 0.08, d], [-w / 2, 0, 0.08, d]]) { b.box(ex, DECK - 0.2, ez, ew, 0.12, ed, '#2c4c9c'); b.box(ex, DECK - 0.06, ez, ew + 0.02, 0.05, ed + 0.02, '#e8b83a'); } for (let px = -w / 2 + 0.3; px <= w / 2 - 0.2; px += Math.max(1.5, (w - 0.6) / 3)) for (const pz of [-d / 2 + 0.3, d / 2 - 0.3]) b.cyl(px, -2.4, pz, fine ? 0.24 : 0.17, fine ? 0.22 : 0.15, 3.1, fine ? 8 : 5, fine ? '#d8d4c8' : '#4a3524', fine ? TILE.stone : TILE.bark); b.pop(); };
  const plank = (x0, z0, x1, z1) => { const dx = x1 - x0, dz = z1 - z0, L = Math.hypot(dx, dz); deck((x0 + x1) / 2, (z0 + z1) / 2, 1.7, L, Math.atan2(dx, dz)); };
  for (const id of ['tavern', 'market', 'wright']) if (P[id]) deck(P[id].x, P[id].z + (id === 'tavern' ? 0.6 : 0.3), SIZE[id][0] + 0.6, SIZE[id][2] + (id === 'tavern' ? 2.6 : 1.4), P[id].yaw);
  const front = (id) => [P[id].x, P[id].z + SIZE[id][2] / 2];
  for (const id of ['tavern', 'market']) if (P[id]) { const [x, z] = front(id); plank(Math.sign(x) * 1.2, Math.min(z, R + 8), x, z); }
  if (P.market && P.wright) { const [x, z] = front('market'), [wx, wz] = front('wright'); plank(x, z, wx, wz); }
}

/** build them. ctx: { d, extra, g (ground at x, z), tavern(A, B, x, y, z, ry, rng), person(b, kind, x, y, z, ry, rng), who (a side for the one of the six who lives here, or 0), broken (brokenplaces.js), only (places a small port has, or null) } */
export function harbourPlaces({ d, extra, g, R, tavern, person, who, broken, only, look }) {
  const th = d.dockTh, turn = Math.PI / 2 - th, c = Math.cos(turn), s = Math.sin(turn), rng = mulberry32((d.seed || 1) ^ 0x51ace), home = d.id === '0,-1';
  const qk = home ? null : quayOf(d);
  const states = (extra.states = extra.states || []), world = (px, pz) => [px * c + pz * s, -px * s + pz * c];
  const jx = d.jetty ? Math.sin(th - d.jetty.th) : 1, m = jx > 0 ? -1 : 1;   // the jetty's side as you look ashore
  const P = home ? TAMA_PLACES : quaySpots(R, m, (px, pz) => g(...world(px, pz)), who, only);
  if (look && look.boardX && P.board) P.board.x = look.boardX;
  if (look && look.spots) for (const [id, [sx, sz, yaw]] of Object.entries(look.spots)) if (P[id]) Object.assign(P[id], { x: sx, z: sz, yaw });   // laid by hand: [x, z, yaw] in the pier's frame
  d.places = {}; d.placeSide = home ? 1 : m; d.placeR = home ? 44.9 : R;
  if (!home) { const b = new Builder(); b.push(0, 0, 0, turn); quay(b, P, R, look && look.fine, qk); b.pop(); states.push({ b, when: () => true }); }
  if (!home) quayExtras({ d, R, m, P, states, turn, g, person });
  for (const [id, p] of Object.entries(P)) {
    const [x, z] = world(p.x, p.z), pier = id === 'board' || id === 'kitchen', y = pier ? 0.8 : home ? g(x, z) - 0.05 : DECK, ry = turn + p.yaw;
    d.places[id] = { x, y, z, ry, w: p.w, h: p.h, d: p.d, at: p.x };
    if (id === 'kitchen') continue;                                       // their own place is seatart.js's
    const hurt = broken.includes(id), stage = (i) => (!hurt ? 2 : i.gctx && i.gctx.mend ? i.gctx.mend(id, d) : 0);   // 0 a ruin, 1 going up, 2 whole
    const open = (i) => stage(i) === 2 && (!(i.gctx && i.gctx.place) || i.gctx.place(id, d));
    const add = (fn, when, mat, prep) => { const b = new Builder(); if (prep) prep(b); b.push(x, y, z, ry); fn(b); b.pop(); states.push({ b, when, mat }); };
    const on = (k, fn) => add(fn, k === 'all' ? (i) => stage(i) === 2 : k === 'open' ? (i) => !i.isDark && open(i) : (i) => stage(i) === 2 && (i.isDark || !open(i)));
    const lit = (lx, ly, lz) => { on('all', (b) => { b.box(lx, ly - 0.04, lz, 0.36, 0.05, 0.36, '#2a2622'); b.box(lx, ly + 0.35, lz, 0.38, 0.07, 0.38, '#2a2622'); if (qk && qk.hood) b.box(lx, ly + 0.2, lz, 0.6, 0.18, 0.6, '#3a3026', TILE.planks); }); add((b) => b.box(lx, ly - 0.05, lz, 0.32, 0.4, 0.32, '#ffb040'), (i) => !i.isDark && open(i) && !!i.tod && i.tod.night > 0.35, mats.glow, (b) => { b.ambient = 1; b.grime = 0; }); };
    if (hurt) { add(ruins[id], (i) => stage(i) === 0); add(works[id], (i) => stage(i) === 1); }
    if (id === 'tavern') { const a = hurt ? new Builder() : null, b2 = hurt ? new Builder() : null; tavern(a, b2, x, y, z, ry, rng); if (hurt) for (const b of [a, b2]) states.push({ b, when: (i) => stage(i) === 2 }); if (home) extra.tavern = { x, z, ry }; tavernFront(on, lit); }   // (elsewhere the evening crowd keeps to the village's own)
    if (id === 'board') desk(on, lit, look && look.fine, qk);
    if (id === 'market') market(on, lit, look && look.fine, qk);
    if (id === 'wright') slip(on, lit, look && look.flatShed, look && look.fine, qk);
    const work = { board: ['harbourmaster', -0.4, -0.6], market: ['market', 1.4, -0.35], wright: ['docker', 1.2, 2.6] }[id];   // whoever works there, by day
    const day = (i) => !i.isDark && !i.landed && !!i.tod && i.tod.night < 0.5;
    if (work) add((b) => person(b, work[0], work[1], 0, work[2], id === 'wright' ? 0.6 : 0, rng), (i) => day(i) && open(i));
    if (hurt) add((b) => person(b, { market: 'market', wright: 'docker', tavern: 'oldsalt' }[id], id === 'market' ? 2.2 : 0.4, 0, id === 'tavern' ? 1.3 : 1.7, 0, rng), (i) => day(i) && stage(i) < 2);   // the one whose it is
  }
  const k = d.places.kitchen; if (!k) return;
  // the stove or lamp of the one who lives here smokes while they have something to say (gctx.wants)
  const kc = Math.cos(k.ry), ks = Math.sin(k.ry), px = -1.35, pz = -0.85;
  if (home) (extra.puffs = extra.puffs || []).push({ at: [k.x + px * kc + pz * ks, k.y + 2.9, k.z - px * ks + pz * kc], n: (i) => (!i.isDark && i.gctx && i.gctx.wants && i.gctx.wants('kitchen', d) ? 6 : 0), size: 0.55 });
}
