// Pixel-art pieces for the HTML interface, so the HUD and menus share the chunky, dithered look of
// the 3D world: tiny textures and icons drawn on canvases, shown pixelated through CSS variables.
import { BIG, SMALL, paint, sizeOf } from './iconart.js';
import { EERIE, eerieStep } from './iconeerie.js';

const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];

/** an 8x8 dithered tile between two colours, with a few dirt pixels */
function tile(a, b, dirt, seed) {
  const cv = document.createElement('canvas'); cv.width = cv.height = 8;
  const c = cv.getContext('2d');
  let s = seed;
  const rnd = () => ((s = (s * 16807) % 2147483647) / 2147483647);
  for (let y = 0; y < 8; y++) for (let x = 0; x < 8; x++) {
    c.fillStyle = BAYER[(y % 4) * 4 + (x % 4)] < 6 ? b : a;
    if (rnd() < 0.06) c.fillStyle = dirt;
    c.fillRect(x, y, 1, 1);
  }
  return cv.toDataURL();
}

/** an 8x8-style speckle tile: each pixel picks a colour by weight (the rest transparent); `streak` > 0 lays short horizontal streaks (wood grain) instead of single pixels */
function speckle(w, h, seed, mix, streak) {
  const cv = document.createElement('canvas'); cv.width = w; cv.height = h;
  const c = cv.getContext('2d');
  let s = seed;
  const rnd = () => ((s = (s * 16807) % 2147483647) / 2147483647);
  const total = mix.reduce((a, m) => a + m[1], 0), solid = !streak;
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    let r = rnd() * (solid ? total : 100), col = null;
    for (const [k, wt] of mix) { if (r < wt) { col = k; break; } r -= wt; }
    if (!col) continue;
    c.fillStyle = col;
    if (solid) c.fillRect(x, y, 1, 1); else { const n = 2 + Math.floor(rnd() * streak); for (let i = 0; i < n; i++) c.fillRect((x + i) % w, y, 1, 1); }
  }
  return cv.toDataURL();
}

const ICON_COLS = { b: '#3c78c8', g: '#4a9a40', B: '#8a5a30', k: '#8a8e98', K: '#2c2a30', p: '#ff30c8', '#': '#2a1608', y: '#f0c030', Y: '#fff0a0', o: '#b07810', W: '#e8f0ff', w: '#98a8d8', R: '#e04838', r: '#a82a20', S: '#f4ecd0', s: '#c8b890', G: '#5ec45a' };
// The icons are the owner's art (iconart.js, 2026-12-23): BIG one to one in a 32x28 cell, SMALL (half size) in a 16x14 cell.
// Use pxi('name') to get the markup.
function cell(art, w, h) {
  const cv = document.createElement('canvas'), [aw, ah] = sizeOf(art); cv.width = w; cv.height = h;
  paint(cv.getContext('2d'), art, Math.floor((w - aw) / 2), Math.floor((h - ah) / 2));
  return cv.toDataURL();
}
// The strange icons are clean at home and turn with the dread, piece by piece, in four steps (owner, 2026-12-23). <html data-eerie="0..4"> picks the drawing.
function eerieCells(k, step) {
  const [clean, full, map] = EERIE[k], [w, h] = sizeOf(clean), m = map.replace(/\//g, '');
  const read = (art) => { const cv = document.createElement('canvas'); cv.width = w; cv.height = h; const c = cv.getContext('2d', { willReadFrequently: true }); paint(c, art); return [cv, c, c.getImageData(0, 0, w, h)]; };
  const [cv, c, out] = read(clean), src = read(full)[2].data, d = out.data;
  for (let i = 0; i < m.length; i++) {
    if (m[i] === '5' && step === 3) { d.set([30, 24, 30, 255], i * 4); continue; }   // the face goes dark before the eyes light
    if (step >= Math.min(4, +m[i])) for (let q = 0; q < 4; q++) d[i * 4 + q] = src[i * 4 + q];
  }
  c.putImageData(out, 0, 0);
  const place = (cw, ch, px, py, draw) => { const o = document.createElement('canvas'); o.width = cw; o.height = ch; draw(o.getContext('2d'), px, py); return o.toDataURL(); };
  const big = place(32, 28, Math.floor((32 - w) / 2), Math.floor((28 - h) / 2), (o, x, y) => o.drawImage(cv, x, y));
  const small = place(16, 14, Math.floor((16 - Math.ceil(w / 2)) / 2), Math.floor((14 - Math.ceil(h / 2)) / 2), (o, x0, y0) => {   // half size: each 2x2 averaged, no soft edges
    for (let y = 0; y < h; y += 2) for (let x = 0; x < w; x += 2) {
      let n = 0, r = 0, g = 0, b = 0; for (const [i, j] of [[0, 0], [1, 0], [0, 1], [1, 1]]) if (x + i < w && y + j < h) { const q = ((y + j) * w + x + i) * 4; if (d[q + 3]) { n++; r += d[q]; g += d[q + 1]; b += d[q + 2]; } }
      if (n > 1) { o.fillStyle = `rgb(${Math.round(r / n)},${Math.round(g / n)},${Math.round(b / n)})`; o.fillRect(x0 + x / 2, y0 + y / 2, 1, 1); }
    }
  });
  return `--big: url(${big}); --small: url(${small});`;
}
let eerie = 0;
/** once a frame: the icons follow the dread. Returns the step (the ring and the wind dial use it too) */
export function eerieIcons(dread) {
  const s = eerieStep(dread, eerie);
  if (s !== eerie) document.documentElement.dataset.eerie = eerie = s;
  return s;
}
export const eerieNow = () => eerie;

export const pxi = (name) => `<i class="pxi ${name}"></i>`;

const SPRITES = { // Mara's portrait, 8x8, shown at 4x (the world's pixel size)
  anchor: ['...SS...', '..S..S..', '...SS...', '.SSSSSS.', '...SS...', 'S..SS..S', 'SS.SS.SS', '.SSSSSS.'],
  guest: ['..BBBB..', '.BBBBBB.', 'BBBBBBBB', '.SSSSSS.', '.S#SS#S.', '.SSSSSS.', '..S##S..', '..SSSS..'],
  eye: ['........', '..####..', '.#WWWW#.', '#WWppWW#', '#WWppWW#', '.#WWWW#.', '..####..', '........'],
};
function icon(rows) {
  const cv = document.createElement('canvas'); cv.width = rows[0].length; cv.height = rows.length;
  const c = cv.getContext('2d');
  rows.forEach((row, y) => [...row].forEach((ch, x) => { if (ICON_COLS[ch]) { c.fillStyle = ICON_COLS[ch]; c.fillRect(x, y, 1, 1); } }));
  return cv.toDataURL();
}

export function installPixelUI() {
  const root = document.documentElement.style;
  root.setProperty('--pxpanel', `url(${tile('rgba(20,18,44,0.86)', 'rgba(30,28,62,0.86)', 'rgba(8,6,18,0.9)', 7)})`);
  root.setProperty('--pxmenu', `url(${tile('#1b1538', '#241c4c', '#0e0a20', 11)})`);
  root.setProperty('--pxbtn', `url(${tile('#2c2160', '#352870', '#1a1240', 13)})`);
  let css = Object.keys(SMALL).filter((k) => !EERIE[k] && k !== 'pin' && k !== 'seal' && k !== 'twine').map((k) => `.ico.${k}, .pxi.${k} { --big: url(${cell(BIG[k], 32, 28)}); --small: url(${cell(SMALL[k], 16, 14)}); }`).join('\n');
  document.documentElement.dataset.eerie = 0;
  for (const k of Object.keys(EERIE)) for (let n = 0; n < 5; n++) css += `\n[data-eerie="${n}"] :is(.ico, .pxi).${k} { ${eerieCells(k, n)} }`;
  for (const k of ['pin', 'seal', 'twine']) root.setProperty(`--px-${k}`, `url(${cell(SMALL[k], 16, 16)})`);   // the Harbourmaster's board (HB-SKIN)
  root.setProperty('--pxcork', `url(${speckle(16, 16, 31, [['#66452a', 58], ['#76563a', 20], ['#523622', 15], ['#3c2410', 5], ['#86643f', 2]])})`);   // cork for the board's trial B
  root.setProperty('--pxgrain', `url(${speckle(16, 16, 17, [['rgba(0,0,0,.22)', 2.2], ['rgba(255,214,150,.09)', 1.6]], 6)})`);   // wood grain: short dark and pale streaks over the planks
  for (const [k, rows] of Object.entries(SPRITES)) root.setProperty(`--px-${k}`, `url(${icon(rows)})`);
  const st = document.createElement('style'); st.textContent = css; document.head.appendChild(st);
}
