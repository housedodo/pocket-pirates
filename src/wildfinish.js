import { TILE } from './textures.js';
import { mulberry32, angleDiff } from './util.js';

// The finish for the islands nobody lives on, by kind (owner, 2026-12-22: all the islands to Tama's standard). Everything stays
// inside shoreR (the ship stops there), is low where the captain walks, and has its own rng. Hand-made places get the shore only.
const BANDS = ['#6e6a68', '#8a8480', '#5a5658', '#989088', '#76706c'];
const RUST = ['#4a2e2a', '#5a3a30', '#2e2226', '#6a4434'];

export function finishWild(d, { A, B, D, terrainHeight, shoreR, palm }) {
  if (['ribcage', 'bentpalm', 'mere', 'canopy'].includes(d.nm)) return;   // built to the owner's own images and part lists: nothing is added
  const r = mulberry32((d.seed * 29 + 6151) >>> 0), R = d.r;
  const mark = d.marker ? { x: d.marker.x ?? 0, z: d.marker.z ?? 0 } : null;
  const at = (t0, t1, th = r() * 6.283) => { const rr = shoreR(d, th) * (t0 + r() * (t1 - t0)), x = Math.cos(th) * rr, z = Math.sin(th) * rr; return { x, z, th, h: terrainHeight(d, x || 0.001, z) }; };
  const each = (n, t0, t1, lo, hi, fn) => { for (let i = 0, got = 0; i < n * 6 && got < n; i++) { const p = at(t0, t1); if (p.h < lo || p.h > hi || (mark && Math.hypot(p.x - mark.x, p.z - mark.z) < 4)) continue; fn(p, got++); } };
  const big = Math.max(0.5, Math.min(1.8, R / 18));
  const n = (k) => Math.round(k * big);
  const tuft = (b, p, col, s = 1) => { for (let i = 0; i < 3; i++) { const a = p.th * 3 + i * 2.1, x = p.x, y = p.h - 0.05, z = p.z; for (const o of [1, -1]) b.tri([x - o * Math.sin(a) * 0.18 * s, y, z + o * Math.cos(a) * 0.18 * s], [x + o * Math.sin(a) * 0.18 * s, y, z - o * Math.cos(a) * 0.18 * s], [x + Math.cos(a) * 0.3 * s, y + (0.45 + (i % 2) * 0.15) * s, z + Math.sin(a) * 0.3 * s], col, TILE.leaf); } };
  const stone = (p, s, col) => A.blob(p.x, p.h + s * 0.25, p.z, s, s * 0.7, s * (0.8 + r() * 0.4), col, TILE.white, 0.35, Math.floor(r() * 90));
  const log = (p, len, col) => { A.push(p.x, p.h + 0.05, p.z, r() * 6.28, 1, 1, 1, 0, Math.PI / 2 - 0.06); A.cyl(0, -len / 2, 0, 0.2, 0.13, len, 5, col, TILE.bark, true); A.pop(); A.box(p.x + 0.3, p.h, p.z + 0.2, 0.1, 0.6, 0.1, col, TILE.bark); };
  const shoreLine = () => {   // the wrack the sea leaves: weed, shells, drift timber, in broken runs (never a whole ring)
    for (let run = 0; run < 3; run++) { const th0 = r() * 6.283; for (let i = 0; i < 7; i++) { const p = at(0.86, 0.9, th0 + i * 0.09); if (p.h < 0.12 || p.h > 1.3) continue; A.box(p.x, p.h, p.z, 0.5 + r() * 0.5, 0.07, 0.18, i % 3 ? '#4a5a3a' : '#6a5a3a', TILE.leaf); if (i % 3 === 0) A.blob(p.x + 0.5, p.h + 0.08, p.z - 0.3, 0.14, 0.09, 0.14, i % 2 ? '#f4ecd8' : '#e8c0b0', TILE.white, 0.2, i); } }
    each(n(3), 0.76, 0.9, 0.2, 1.4, (p) => log(p, 1.8 + r() * 1.6, '#b0a08a'));
    each(n(6), 0.8, 0.92, 0.1, 1.2, (p, i) => stone(p, 0.3 + r() * 0.4, ['#9a928a', '#857e78', '#b0a89c'][i % 3]));
  };
  if (d.lm === 'tower' || d.lm === 'press') return;   // black rock and trodden soot: nothing grows
  if (d.lm || d.nm) { each(n(7), 0.8, 0.92, 0.1, 1.2, (p, i) => stone(p, 0.25 + r() * 0.35, ['#8a847c', '#6e6a68'][i % 2])); each(n(24), 0.45, 0.86, 0.5, 30, (p, i) => tuft(B, p, i % 2 ? '#3f8a38' : '#5aa844', 0.9)); return; }

  const spurs = (k, cols, hMin) => each(k, 0.58, 0.84, hMin, 30, (p, i) => {   // banded ribs of rock leaning out of the flank: the silhouette
    const tall = [9, 5, 7, 4][i % 4] * (0.85 + r() * 0.3), ux = Math.cos(p.th), uz = Math.sin(p.th);
    let x = p.x, z = p.z, y = p.h - 0.6, w = 2 + r() * 0.9;
    for (let j = 0; j < 4; j++) { const step = (tall + 0.6) / 4; A.cyl(x, y, z, w, w * 0.72, step + 0.1, 5, cols[(i + j) % cols.length], TILE.white, true); y += step; w *= 0.72; x += ux * 0.18; z += uz * 0.18; }
  });
  switch (d.type) {
    case 'sandbar':
      shoreLine();
      each(n(34), 0.1, 0.62, 0.55, 30, (p, i) => tuft(B, p, i % 2 ? '#8aa858' : '#a8b468', 1.1));
      each(1, 0.2, 0.45, 0.7, 30, (p) => { A.push(p.x, p.h - 0.3, p.z, p.th, 1, 1, 1, 0, 0.32); A.cyl(0, 0, 0, 0.3, 0.16, 3.6, 5, '#c0b29a', TILE.bark, true); A.box(0.3, 2.4, 0, 1.0, 0.16, 0.16, '#b0a08a', TILE.bark); A.pop(); });
      break;
    case 'atoll':
      shoreLine();
      each(n(40), 0.62, 0.84, 0.5, 30, (p, i) => tuft(B, p, i % 2 ? '#5aa844' : '#8ac455', 1));
      each(n(4), 0.68, 0.82, 0.6, 30, (p) => palm(A, B, D, p.x, p.h - 0.1, p.z, r, 0.8 + r() * 0.7));
      each(n(5), 0.56, 0.64, -0.4, 0.5, (p) => stone(p, 0.5 + r() * 0.5, '#7a8a86'));
      break;
    case 'treasure':
    case 'jungle':
      shoreLine();
      each(n(30), 0.25, 0.76, 0.8, 30, (p, i) => { const s = 0.5 + r() * 0.55; B.blob(p.x, p.h + s * 0.35, p.z, s, s * 0.65, s, ['#2f7a3a', '#3f8a38', '#58a040'][i % 3], TILE.leaf, 0.35, i); if (i % 7 === 0) B.blob(p.x + 0.3, p.h + s, p.z, 0.16, 0.13, 0.16, ['#e8407a', '#f0c030', '#f4f0e8'][i % 3], TILE.white, 0.1, i); });
      each(n(36), 0.2, 0.84, 0.55, 30, (p, i) => tuft(B, p, i % 2 ? '#4a9a40' : '#6aac48', 1.1));
      if (d.type === 'jungle') each(1, 0.15, 0.4, 1, 30, (p) => {   // one tree that stands over the rest
        const top = 7 + r() * 2.5; A.cyl(p.x, p.h - 0.3, p.z, 0.55, 0.26, top, 6, '#6b4a2e', TILE.bark, false);
        for (let i = 0; i < 4; i++) { const a = i * 1.57; A.box(p.x + Math.cos(a) * 0.55, p.h - 0.2, p.z + Math.sin(a) * 0.55, 0.3, 0.9, 0.3, '#5a3e28', TILE.bark); }
        for (const [ox, oy, oz, s] of [[0, 0.3, 0, 3.3], [2.2, -0.8, 0.6, 2], [-1.8, -0.4, -1.3, 2.2], [0.3, 1.8, -0.3, 1.9]]) B.blob(p.x + ox, p.h + top + oy, p.z + oz, s, s * 0.5, s, oy > 0.5 ? '#5aa844' : '#2f7a3a', TILE.leaf, 0.28, Math.floor(s * 9));
        for (let i = 0; i < 3; i++) D.tri([p.x, p.h + top - 1, p.z], [p.x + 0.4, p.h + top, p.z + i - 1], [p.x + 2.2 - i * 2, p.h + top + 0.9, p.z + 1 - i], '#6a6070', TILE.bone);
      });
      break;
    case 'mangrove':
      each(n(9), 0.72, 0.9, -0.2, 0.8, (p) => { for (let i = 0; i < 4; i++) { const a = i * 1.57 + p.th; A.push(p.x + Math.cos(a) * 0.55, -0.2, p.z + Math.sin(a) * 0.55, -a, 1, 1, 1, 0, 0.55); A.cyl(0, 0, 0, 0.09, 0.07, 1.4, 4, '#5a4636', TILE.bark, false); A.pop(); } B.blob(p.x, 1.5, p.z, 0.95, 0.55, 0.95, r() < 0.5 ? '#3a6a40' : '#4a7a44', TILE.leaf, 0.3, Math.floor(r() * 9)); });
      each(n(60), 0.5, 0.88, 0.05, 1.5, (p, i) => tuft(B, p, i % 2 ? '#8a9a58' : '#6a8a4a', 1.3));
      break;
    case 'rocky':
      shoreLine();
      spurs(n(6), BANDS, 0.35);
      each(n(12), 0.3, 0.8, 0.35, 30, (p, i) => stone(p, 0.4 + r() * 0.6, BANDS[i % 5]));
      each(n(50), 0.2, 0.8, 0.35, 30, (p, i) => tuft(B, p, i % 2 ? '#5a7a44' : '#6a8a50', 1.1));
      break;
    case 'volcano':
      spurs(n(6), RUST, 1);
      each(n(14), 0.5, 0.9, 0.2, 30, (p, i) => stone(p, 0.35 + r() * 0.7, RUST[i % 4]));
      each(n(4), 0.35, 0.7, 1, 30, (p) => { const h = 1.8 + r() * 1.6; A.cyl(p.x, p.h - 0.2, p.z, 0.22, 0.1, h, 5, '#3a302c', TILE.bark, true); A.box(p.x + 0.4, p.h + h * 0.6, p.z, 0.8, 0.12, 0.12, '#3a302c', TILE.bark); });
      break;
  }
}
