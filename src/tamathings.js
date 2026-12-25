// What is different at Tama after each homecoming (owner, 2026-12-25; the list and the rules: systems/homecoming.js). Built with the island
// (world.js, the harbour's case); setTama() says how many have come, and the caller rebuilds the island. The island's own dice are thrown
// just the same either way, so nothing else on it moves.
import * as THREE from 'three';
import { TILE } from './textures.js';
import { psxMaterial } from './psx.js';

export const TAMA_NOW = { n: 0, tone: {} };
export function setTama(n, tone) { TAMA_NOW.n = n; TAMA_NOW.tone = tone || {}; }

/** which of Tama's houses goes (3) and which has its door painted (5), by the order they are built in */
export const GONE_HOUSE = 4, BLUE_HOUSE = 5, BLUE = '#3f7ef0';
export const TAMA_DOORS = ['#8a5a34', '#d83a5a', '#f0b030', '#2a9a7a', '#8a4ac8'];   // Tama's doors (housefamilies.js chattel, less its blue)

/** 1: a kitchen chair at the end of the pier, facing the sea. In the pier's frame (z out to sea), `z1` its end */
export function pierChair(A, z1) {
  const tone = TAMA_NOW.tone[1], W = '#b08a58', Y = 0.73;
  A.push(-0.55, Y, z1 - 1.0, tone === 'low' ? -0.5 : 0.06);   // after a low throw it is turned a little, to where the Gull ties up
  for (const x of [-0.27, 0.27]) for (const z of [-0.25, 0.25]) A.box(x, 0, z, 0.09, 0.55, 0.09, W, TILE.white);
  A.box(0, 0.55, 0, 0.68, 0.09, 0.64, '#c49a64', TILE.white);
  for (const x of [-0.27, 0.27]) A.box(x, 0.62, -0.27, 0.09, 0.8, 0.09, W, TILE.white);
  for (const y of [0.88, 1.2]) A.box(0, y, -0.27, 0.56, 0.16, 0.06, W, TILE.white);
  if (tone === 'high') A.box(0, 0.64, 0.02, 0.5, 0.1, 0.44, '#c8402e', TILE.white);   // a folded blanket
  A.pop();
}

const FONT = { M: ['10001', '11011', '10101', '10001', '10001'], E: ['111', '100', '110', '100', '111'], R: ['110', '101', '110', '101', '101'], Y: ['101', '101', '010', '010', '010'],
  G: ['111', '100', '101', '101', '111'], U: ['101', '101', '101', '101', '111'], L: ['100', '100', '100', '100', '111'], ' ': ['0', '0', '0', '0', '0'] };
/** the Gull's name in old white paint on a grey board; `low`: more of it has come off */
function nameTex(low) {
  const w = 44, h = 9, c = document.createElement('canvas'); c.width = w; c.height = h;
  const g = c.getContext('2d'); g.fillStyle = '#8c8272'; g.fillRect(0, 0, w, h);
  g.fillStyle = '#7a705f'; g.fillRect(0, 3, w, 1); g.fillRect(4, 7, 30, 1); g.fillRect(0, 0, w, 1);
  let x = 2;
  for (const ch of 'MERRY GULL') { const F = FONT[ch];
    F.forEach((row, y) => [...row].forEach((b, i) => { const k = Math.abs(Math.sin((x + i) * 12.9 + y * 78.2) * 43758.5) % 1; if (b === '1') { g.fillStyle = k < (low ? 0.3 : 0.12) ? '#a89c86' : '#f0e8d4'; g.fillRect(x + i, y + 2, 1, 1); } }));
    x += F[0].length + 1; }
  const t = new THREE.CanvasTexture(c); t.magFilter = t.minFilter = THREE.NearestFilter; t.generateMipmaps = false; return t;
}
const mats = {};
/** 2: the mooring post, where the Gull ties up, with a board on it. Returns the board's own material for its builder */
export function namePost(A, N, z1) {
  const tone = TAMA_NOW.tone[2] || 'even', z = z1 - 2.7, x = 1.75;
  A.cyl(x, -1.8, z, 0.26, 0.23, 4.5, 6, '#c8b89a', TILE.bark); A.cyl(x, 2.7, z, 0.3, 0.3, 0.12, 6, '#5a5248', TILE.stone);
  A.cyl(x, 0.95, z, 0.3, 0.3, 0.2, 6, '#c8b48a', TILE.rope);   // an old turn of rope, worn in
  const X = x - 0.32, w = 1.35, h = 0.36, y = 2.05;            // the board faces across the pier, to whoever walks up it
  A.box(X + 0.05, y - 0.04, z, 0.07, h + 0.08, w * 2 + 0.1, '#8a7a62', TILE.planks);
  const q = (pts, uv) => { for (const T of [[0, 1, 2], [0, 2, 3]]) { N.tri(...T.map((i) => pts[i]), '#ffffff', TILE.white); const n = N.uv.length; T.forEach((i, k) => { N.uv[n - 6 + k * 2] = uv[i][0]; N.uv[n - 5 + k * 2] = uv[i][1]; }); } };
  const UV = [[0, 0], [1, 0], [1, 1], [0, 1]];
  N.ambient = 0.85;
  q([[X, y, z - w], [X, y, z + w], [X, y + h, z + w], [X, y + h, z - w]], UV);
  const X2 = X + 0.1; A.box(X2 - 0.01, y, z, 0.02, h, w * 2, '#8c8272', TILE.white);
  return mats[tone] || (mats[tone] = psxMaterial({ map: nameTex(tone === 'low'), vertexColors: true, dark: true, side: THREE.DoubleSide }));
}
/** 3: grass where a house was, at the house's own height */
export function grassPlot(A, x, y, z) {
  const low = TAMA_NOW.tone[3] === 'low', cols = low ? ['#8a9a4a', '#7a8a42'] : ['#5aa040', '#6cb04a'];
  for (let i = 0; i < 46; i++) { const a = i * 2.4, r = 0.35 * Math.sqrt(i) * 1.15, px = x + Math.cos(a) * r, pz = z + Math.sin(a) * r, h = 0.4 + ((i * 7) % 5) * 0.09, t = i * 1.7;
    A.tri([px - Math.sin(t) * 0.14, y, pz + Math.cos(t) * 0.14], [px + Math.sin(t) * 0.14, y, pz - Math.cos(t) * 0.14], [px + Math.cos(t) * 0.22, y + h, pz + Math.sin(t) * 0.22], cols[i & 1], TILE.white); }
}
