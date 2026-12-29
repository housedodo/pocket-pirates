// The log's written pages (Orders, Ship's book, chest): two torn, salt-stained leaves stitched down the middle (owner, 2026-12-29).
// Drawn once on a small canvas in the game's own pixel grid. The middle of each leaf is kept calm: the writing has to read.
import { mulberry32 } from '../util.js';

const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
const RAMP = ['#8f7a4e', '#bda572', '#dcc796', '#e8d6a8'];
const W = 316, H = 170, MID = W / 2;

export function logPage() {
  const cv = document.createElement('canvas'); cv.width = W; cv.height = H;
  const c = cv.getContext('2d'), r = mulberry32(1337);
  const px = (x, y, col, w = 1, h = 1) => { c.fillStyle = col; c.fillRect(Math.round(x), Math.round(y), w, h); };
  const dith = (x, y) => BAYER[(y & 3) * 4 + (x & 3)] / 16;
  const noise = (cell) => {
    const g = {}, at = (i, j) => g[`${i},${j}`] ?? (g[`${i},${j}`] = r()), s = (t) => t * t * (3 - 2 * t);
    return (x, y) => { const i = Math.floor(x / cell), j = Math.floor(y / cell), fx = s(x / cell - i), fy = s(y / cell - j);
      const a = at(i, j) + (at(i + 1, j) - at(i, j)) * fx, b = at(i, j + 1) + (at(i + 1, j + 1) - at(i, j + 1)) * fx; return a + (b - a) * fy; };
  };
  const big = noise(34), small = noise(7), bite = noise(9), chip = noise(2.2);
  // a leaf: ragged on three sides, browned toward the torn edge
  const leaf = (x0, y0, w, h, rag) => {
    for (let y = y0; y < y0 + h; y++) for (let x = x0; x < x0 + w; x++) {
      let out = false, edge = 99;
      [x - x0, x0 + w - 1 - x, y - y0, y0 + h - 1 - y].forEach((d, k) => {
        if (!rag[k]) return;
        const along = k < 2 ? y : x, b = bite(along + k * 97, k * 31) ** 2 * 6.8 + chip(along, k * 53) * 1.4;
        if (d < b) out = true;
        edge = Math.min(edge, d - b);
      });
      if (out) continue;
      let t = 2.75 + (big(x, y) - 0.5) * 0.45 + (small(x, y) - 0.5) * 0.18;   // little grain where the writing lies
      if (edge < 9) t -= (1 - edge / 9) * 2.1;
      if (edge < 1.2) t -= 0.8;
      px(x, y, RAMP[Math.max(0, Math.min(3, Math.floor(t + dith(x, y))))]);
    }
  };
  leaf(0, 1, MID, H - 2, [1, 0, 1, 1]); leaf(MID, 3, MID, H - 4, [0, 1, 1, 1]);
  // the gutter, its shade and the stitches
  for (let x = -12; x <= 12; x++) for (let y = 4; y < H - 4; y++) if ((1 - Math.abs(x) / 12) ** 2 > dith(x + 64, y)) px(MID + x, y, 'rgba(74,46,18,.32)');
  px(MID, 4, 'rgba(52,30,14,.6)', 1, H - 8);
  const line = (x0, y0, x1, y1, col) => { const n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)); for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, col); };
  for (let y = 12; y < H - 10; y += 13) { line(MID - 4, y, MID + 4, y + 2, '#3a2412'); line(MID - 4, y + 1, MID + 4, y + 3, '#c9a865'); px(MID - 5, y, 'rgba(52,30,14,.8)', 2, 2); px(MID + 4, y + 2, 'rgba(52,30,14,.8)', 2, 2); }
  // tide marks in the corners only, a mug's ring, foxing, and a compass rose drawn faint at the foot
  const tide = (x, y, rad) => { const n = noise(5); for (let yy = -rad; yy <= rad; yy++) for (let xx = -rad; xx <= rad; xx++) {
    const d = Math.hypot(xx, yy) / rad + (n(xx + x, yy + y) - 0.5) * 0.7, X = x + xx, Y = y + yy;
    if (d >= 1 || X < 0 || X >= W || Y < 0 || Y >= H || !c.getImageData(X, Y, 1, 1).data[3]) continue;
    px(X, Y, d < 0.84 ? 'rgba(120,82,34,.09)' : 'rgba(96,60,24,.24)'); } };
  tide(12, H - 8, 20); tide(W - 9, 14, 17); tide(MID + 24, H - 3, 10);
  const ring = (x, y, rad, col, gap) => { for (let a = 0; a < 6.283; a += 0.6 / rad) if (r() > gap) px(x + Math.cos(a) * rad, y + Math.sin(a) * rad * 0.94, col); };
  ring(MID - 32, H - 20, 8, 'rgba(116,66,24,.3)', 0.2);
  for (let i = 0; i < 70; i++) px(8 + r() * (W - 16), 8 + r() * (H - 16), `rgba(130,80,34,${(0.35 * r()).toFixed(2)})`);
  const cx = W - 32, cy = H - 28, R = 14;
  ring(cx, cy, R, 'rgba(52,30,14,.22)', 0.08); ring(cx, cy, R - 3, 'rgba(52,30,14,.14)', 0.3);
  for (let k = 0; k < 8; k++) { const a = k * Math.PI / 4, l = k % 2 ? R * 0.55 : R + 3; line(cx, cy, Math.round(cx + Math.cos(a) * l), Math.round(cy + Math.sin(a) * l), k % 2 ? 'rgba(52,30,14,.14)' : 'rgba(52,30,14,.24)'); }
  return cv.toDataURL();
}
