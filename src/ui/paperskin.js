// The sheet a paper is printed on (owner, 2026-12-27: more paper to it, and more wear): drawn in code to the sheet's own size, at half
// its pixels so that it stays as coarse as the rest of the game. A tooth lit from the upper left, patches of yellowing, brown foxing,
// print showing through from the other side, the creases it was folded on, and browned edges. Each sea's sheet has had its own life, and
// the higher the dread the worse it has had it. The colour is the sheet's own (--pp in index.html).
import { mulberry32 } from '../util.js';

const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
// wear: stains, fox: brown spots, edge: how far browned, creases: across and down, ghost: print showing through, tooth: how rough
const LIFE = {
  home: { wear: 1, fox: 60, edge: 0.55, across: 2, down: 1, ghost: 1, tooth: 1 },
  crown: { wear: 0.35, fox: 14, edge: 0.25, across: 1, down: 1, ghost: 0.4, tooth: 0.8 },
  lantern: { wear: 1.1, fox: 70, edge: 0.6, across: 3, down: 0, ghost: 0.6, tooth: 1.1, drips: 9 },
  free: { wear: 0.8, fox: 40, edge: 0.4, across: 2, down: 1, ghost: 0.8, tooth: 1, rings: 2 },
  reef: { wear: 1.7, fox: 150, edge: 1, across: 2, down: 2, ghost: 0, tooth: 1.5, drips: 4, rings: 1 },
};

function smooth(r, w, h, cell) {
  const nx = Math.ceil(w / cell) + 2, ny = Math.ceil(h / cell) + 2, v = Array.from({ length: nx * ny }, r);
  return (x, y) => {
    const gx = x / cell, gy = y / cell, i = Math.floor(gx), j = Math.floor(gy), fx = gx - i, fy = gy - j, at = (a, b) => v[(b % ny) * nx + (a % nx)];
    const top = at(i, j) + (at(i + 1, j) - at(i, j)) * fx, low = at(i, j + 1) + (at(i + 1, j + 1) - at(i, j + 1)) * fx;
    return top + (low - top) * fy;
  };
}

function draw(kind, stage, w, h, base) {
  const L = LIFE[kind] || LIFE.home, r = mulberry32(911 + kind.length * 77 + kind.charCodeAt(0)), c = document.createElement('canvas');
  c.width = w; c.height = h; const g = c.getContext('2d'), img = g.createImageData(w, h), px = img.data;
  const tooth = smooth(r, w, h, 2.2), grain = smooth(r, w, h, 1.1), blot = smooth(r, w, h, 46), blot2 = smooth(r, w, h, 17), rag = smooth(r, w, h, 9);
  const wear = L.wear * (1 + stage * 0.18);
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const hgt = (a, b) => tooth(a, b * 1.6) * 0.7 + grain(a, b) * 0.3;
    let light = (hgt(x + 1, y + 1) - hgt(x, y)) * 46 * L.tooth;                                   // the tooth, lit from the upper left
    const age = Math.max(0, blot(x, y) * 0.7 + blot2(x, y) * 0.3 - 0.52) * 2.4 * wear;            // yellowed in patches
    const rim = Math.min(x, w - 1 - x, y, h - 1 - y) - rag(x, y) * 7;
    const brown = Math.min(1, age * 0.55 + Math.max(0, 1 - rim / (20 * L.edge + 3)) * L.edge * 0.9);
    light += ((BAYER[(y & 3) * 4 + (x & 3)] / 16) - 0.5) * 5;
    const i = (y * w + x) * 4;
    px[i] = base[0] * (1 - brown * 0.2) + light; px[i + 1] = base[1] * (1 - brown * 0.33) + light; px[i + 2] = base[2] * (1 - brown * 0.52) + light; px[i + 3] = 255;
  }
  g.putImageData(img, 0, 0);
  const ink = (a) => `rgba(60,38,16,${a})`;
  if (L.ghost) for (let cx = 8; cx < w - 30; cx += 62) for (let y = 14 + r() * 20; y < h - 10; y += 4) {   // the other side's print
    if (r() < 0.12) { y += 10 + r() * 26; continue; }
    for (let x = cx; x < cx + 50;) { const n = 2 + Math.floor(r() * 7); g.fillStyle = ink(0.055 * L.ghost); g.fillRect(x, Math.floor(y), Math.min(n, cx + 50 - x), 2); x += n + 2; }
  }
  for (let i = 0; i < L.fox * (h / 400) * (1 + stage * 0.3); i++) {   // foxing
    const x = Math.floor(r() * w), y = Math.floor(r() * h), s = r() < 0.9 ? 1 : 2 + Math.floor(r() * 2);
    g.fillStyle = `rgba(110,62,20,${0.16 + r() * 0.3})`; g.fillRect(x, y, s, s); if (s > 1) { g.fillStyle = 'rgba(110,62,20,0.12)'; g.fillRect(x - 1, y - 1, s + 2, s + 2); }
  }
  for (let i = 0; i < (L.rings || 0); i++) {   // where a mug stood
    const cx = w * (0.15 + r() * 0.75), cy = h * (0.1 + r() * 0.8), R = 14 + r() * 10, from = r() * 6.28;
    for (let a = 0; a < 5; a += 0.04) { g.fillStyle = `rgba(120,70,24,${0.1 + r() * 0.16})`; g.fillRect(Math.floor(cx + Math.cos(a + from) * R), Math.floor(cy + Math.sin(a + from) * R), 2, 2); }
  }
  for (let i = 0; i < (L.drips || 0); i++) {   // water got at it: a pale middle and a brown tide line
    const cx = r() * w, cy = r() * h, R = 5 + r() * 17;
    g.fillStyle = 'rgba(255,250,225,0.14)'; g.beginPath(); g.arc(cx, cy, R, 0, 6.29); g.fill();
    for (let a = 0; a < 6.28; a += 1 / R) { const rr = R * (1 + (r() - 0.5) * 0.14); g.fillStyle = 'rgba(120,82,34,0.22)'; g.fillRect(Math.floor(cx + Math.cos(a) * rr), Math.floor(cy + Math.sin(a) * rr), 1, 1); }
  }
  const crease = (flat, at) => {   // a fold: a shadow with a worn pale lip beside it
    const n = flat ? w : h;
    for (let t = 0; t < n; t++) {
      const o = Math.round(at + Math.sin(t / 37 + at) * 1.4), put = (d, col) => { g.fillStyle = col; if (flat) g.fillRect(t, o + d, 1, 1); else g.fillRect(o + d, t, 1, 1); };
      put(-1, 'rgba(70,45,15,0.09)'); put(0, `rgba(70,45,15,${0.2 + r() * 0.12})`); put(1, `rgba(255,248,220,${r() < 0.82 ? 0.45 : 0.1})`); put(2, 'rgba(255,248,220,0.14)');
    }
  };
  for (let i = 1; i <= L.across; i++) crease(true, Math.round((h * i) / (L.across + 1) + (r() - 0.5) * 20));
  for (let i = 1; i <= L.down; i++) crease(false, Math.round((w * i) / (L.down + 1) + (r() - 0.5) * 12));
  // the same sheet again, thin, to lie OVER the print: on bare paper it cannot be seen, on ink and coloured boxes the paper comes
  // through: more on the high points of the tooth, where the press did not reach, and wherever it is stained or creased
  const sheet = g.getImageData(0, 0, w, h), over = g.createImageData(w, h), o = over.data, s = sheet.data, plain = base[0] + base[1] + base[2];
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const i = (y * w + x) * 4, lift = (tooth(x + 1, y * 1.6 + 1.6) - tooth(x, y * 1.6)) * 0.7 + (grain(x + 1, y + 1) - grain(x, y)) * 0.3, worn = Math.min(1, Math.abs(plain - (s[i] + s[i + 1] + s[i + 2])) / 120), bare = blot2(x, y) * blot(y % w, x % h), n = r();
    let a = 0.04 + Math.max(0, lift) * 0.5 + worn * 0.08 + Math.max(0, bare - 0.4) * 0.3 * wear;   // (lightly: every word must still read)
    if (n < 0.018 * L.tooth) a = 0.55;   // a fleck the ink missed
    o[i] = s[i]; o[i + 1] = s[i + 1]; o[i + 2] = s[i + 2]; o[i + 3] = Math.round(Math.min(0.42, n < 0.018 * L.tooth ? a : Math.min(a, 0.3)) * 255);
  }
  const sheetURL = c.toDataURL('image/png'); g.putImageData(over, 0, 0);
  return { sheet: sheetURL, over: c.toDataURL('image/png') };
}

const made = new Map();
/** lay the open paper in `pane` on its sheet, once it has been measured (ui/harbour.js, after drawing it) */
export function skinPaper(pane, again = true) {
  const el = pane.querySelector('.paper'); if (!el) return;
  const w = Math.ceil(el.offsetWidth / 2), h = Math.ceil(el.offsetHeight / 2);
  if (w > 20 && h > 20) {
    const kind = ['crown', 'lantern', 'free', 'reef'].find((k) => el.classList.contains(k)) || 'home', stage = Math.max(0, ['d0', 'd1', 'd2', 'd3', 'd4'].findIndex((k) => el.classList.contains(k)) - 1);
    el.style.backgroundImage = ''; el.style.backgroundColor = '';
    const base = (getComputedStyle(el).backgroundColor.match(/\d+/g) || [232, 220, 190]).slice(0, 3).map(Number), key = `${kind}|${stage}|${w}|${h}|${base}`;
    if (!made.has(key)) { if (made.size > 12) made.clear(); made.set(key, draw(kind, stage, w, h, base)); }
    el.style.backgroundImage = `url(${made.get(key).sheet})`; el.style.backgroundSize = '100% 100%'; el.style.imageRendering = 'pixelated';
    let top = el.querySelector(':scope > .pover'); if (!top) { top = document.createElement('div'); top.className = 'pover'; top.setAttribute('aria-hidden', 'true'); el.appendChild(top); }
    top.style.backgroundImage = `url(${made.get(key).over})`;
  }
  if (again) { requestAnimationFrame(() => skinPaper(pane, false)); setTimeout(() => skinPaper(pane, false), 350); if (document.fonts) document.fonts.ready.then(() => skinPaper(pane, false)); }   // (the sheet grows as the fonts and the panel settle)
}
