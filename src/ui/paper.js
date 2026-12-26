// The harbour board has been out a long time (owner, 2026-12-26: the notes' bottoms were "too even with all the zigzags"; "torn and uneven, so
// someone just ripped it", little incisions and tears, a little worn, no two the same, "only inspected when properly looking"). Drawn here in
// hard 2px pixels, once, and handed to index.html as CSS variables: the torn edges are masks, the stains and the board's weathering are
// pictures laid over the paper and the cork. Seeded, so a note keeps its own tears.
import { mulberry32 } from '../util.js';

export const VARIANTS = 7;
const P = 2;   // one drawn pixel

function sheet(w, h, seed, draw) {
  const cv = document.createElement('canvas'); cv.width = w; cv.height = h;
  const g = cv.getContext('2d'), r = mulberry32(seed);
  const px = (x, y, pw, ph, c) => { g.fillStyle = c; g.fillRect(x, y, pw, ph); };
  const cut = (x, y, pw, ph) => g.clearRect(x, y, pw, ph);
  draw(px, cut, r);
  return `url(${cv.toDataURL()})`;
}
const int = (r, a, b) => a + Math.floor(r() * (b - a + 1));

/** the ripped foot: a wandering line, a few slits run up from it, now and then a corner or a bite gone */
const foot = (seed) => sheet(640, 16, seed, (px, cut, r) => {
  let y = int(r, 3, 5), run = 0, lean = 0;
  for (let x = 0; x < 640; x += P) {
    if (run-- <= 0) { run = int(r, 1, 9); lean = int(r, -1, 1); if (r() < 0.12) y = int(r, 2, 6); }
    y = Math.max(1, Math.min(7, y + (r() < 0.45 ? lean : 0) + (r() < 0.18 ? (r() < 0.5 ? -1 : 1) : 0)));
    px(x, 0, P, y * P, '#000');
  }
  for (let x = int(r, 10, 60); x < 640; x += int(r, 46, 130)) {
    const kind = r();
    if (kind < 0.5) { let at = x; for (let j = 15; j > int(r, 0, 5); j--) { cut(at, j, j > 10 ? P * 2 : P, 1); if (j % 4 === 0 && r() < 0.6) at += r() < 0.5 ? -P : P; } }   // a slit
    else if (kind < 0.75) { const w = int(r, 4, 11) * P, d = int(r, 3, 5) * P; for (let i = 0; i < w; i += P) cut(x + i, 16 - d - int(r, 0, 2) * P - 4, P, d + 8); }   // a bite
    else px(x, 0, P * int(r, 2, 4), int(r, 11, 15), '#000');   // a tongue left hanging
  }
});
/** a side edge: whole, but for a nick or two */
const side = (seed, right) => sheet(4, 600, seed, (px, cut, r) => {
  px(0, 0, 4, 600, '#000');
  for (let y = int(r, 0, 40); y < 600; y += int(r, 22, 90)) { const h = int(r, 1, 3) * P, deep = r() < 0.35 ? 4 : P; cut(right ? 4 - deep : 0, y, deep, h); if (deep === 4 && r() < 0.5) cut(right ? 2 : 0, y + h, P, P); }
});
const head = (seed) => sheet(640, 4, seed, (px, cut, r) => {
  px(0, 0, 640, 4, '#000');
  for (let x = int(r, 20, 80); x < 640; x += int(r, 40, 160)) { const w = int(r, 1, 5) * P; cut(x, 0, w, P); if (r() < 0.3) cut(x + P, P, P, P); }
});
/** what weather does to paper: foxing, a dried drop, an old fold */
const stains = (seed) => sheet(420, 140, seed, (px, cut, r) => {
  for (let i = 0; i < 70; i++) px(int(r, 0, 209) * P, int(r, 0, 69) * P, P, P, `rgba(122,82,36,${0.12 + r() * 0.2})`);
  for (let i = 0; i < 3; i++) { const cx = int(r, 20, 190), cy = int(r, 8, 62), R = int(r, 5, 13); for (let y = -R; y <= R; y++) for (let x = -R; x <= R; x++) { const d = Math.hypot(x, y * 1.3) + r() * 1.6; if (d < R) px((cx + x) * P, (cy + y) * P, P, P, d > R - 1.6 ? 'rgba(128,86,34,.2)' : 'rgba(150,108,48,.07)'); } }
  let fy = int(r, 10, 60); for (let x = int(r, 0, 80); x < 210; x += 1) { if (r() < 0.12) fy += r() < 0.5 ? -1 : 1; if (r() < 0.75) { px(x * P, fy * P, P, P, 'rgba(90,60,26,.16)'); px(x * P, (fy + 1) * P, P, P, 'rgba(255,246,214,.35)'); } if (r() < 0.008) break; }
});
/** the board itself: sun-bleached patches where old notes hung, nail holes, rain run down it, corners of paper still under their nails */
const weather = () => sheet(512, 512, 4177, (px, cut, r) => {
  for (let i = 0; i < 16; i++) { const x = int(r, 0, 230) * P, y = int(r, 0, 230) * P, w = int(r, 24, 56) * P, h = int(r, 14, 30) * P; px(x, y, w, h, 'rgba(230,200,150,.07)'); px(x, y + h, w, P, 'rgba(30,16,6,.14)'); }
  for (let i = 0; i < 26; i++) { const x = int(r, 0, 255) * P; let y = int(r, 0, 200) * P; const n = int(r, 10, 60), c = r() < 0.7 ? 'rgba(26,14,6,.2)' : 'rgba(150,150,130,.12)'; for (let j = 0; j < n; j++, y += P) if (r() < 0.8) px(x + (r() < 0.1 ? P : 0), y, P, P, c); }
  for (let i = 0; i < 180; i++) { const x = int(r, 0, 253) * P, y = int(r, 0, 253) * P; px(x, y, P, P, '#2a180a'); px(x + P, y + P, P, P, 'rgba(255,214,150,.22)'); }
  for (let i = 0; i < 12; i++) { const x = int(r, 4, 244) * P, y = int(r, 4, 244) * P, w = int(r, 4, 10); for (let j = 0; j < int(r, 3, 7); j++) px(x, y + j * P, Math.max(1, w - j - int(r, 0, 3)) * P, P, j ? '#a89266' : '#bca678'); px(x + P, y, P * 2, P * 2, '#3a2a1c'); }
});
/** the frame: grey where the varnish is gone, split here and there */
const frame = () => sheet(96, 96, 977, (px, cut, r) => {
  px(0, 0, 96, 96, '#5a3818');
  for (let i = 0; i < 260; i++) px(int(r, 0, 47) * P, int(r, 0, 47) * P, P * int(r, 1, 3), P, r() < 0.55 ? '#4a2c12' : r() < 0.6 ? '#76604a' : '#6e4a24');
  for (let i = 0; i < 9; i++) { let x = int(r, 0, 47) * P, y = r() < 0.5 ? 0 : 90; for (let j = 0; j < 4; j++) { px(x, y + j * P, P, P, '#241206'); if (r() < 0.5) x += P; } }
});

export function installPaper(root) {
  for (let i = 0; i < VARIANTS; i++) {
    root.setProperty(`--tear-b${i}`, foot(101 + i * 17)); root.setProperty(`--tear-t${i}`, head(331 + i * 13));
    root.setProperty(`--tear-l${i}`, side(557 + i * 11, false)); root.setProperty(`--tear-r${i}`, side(773 + i * 19, true));
  }
  for (let i = 0; i < 3; i++) root.setProperty(`--wear${i}`, stains(901 + i * 29));
  root.setProperty('--board-weather', weather()); root.setProperty('--board-frame', frame());
}
