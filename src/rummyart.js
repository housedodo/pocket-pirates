// The pictures on the harbour rummy cards (owner, 2026-12-27): made once, when the table is first laid, from the game's own models,
// rendered large and brought down to the card's grid (each art pixel is two of the table's). No image files.
// The great ones are the aces, the diver the jack, the woman with the die the queen, the keeper of the light the king.
import * as THREE from 'three';
import { Builder } from './builder.js';
import { TILE } from './textures.js';
import { getAtlas } from './psx.js';
import { villager, lighthouse } from './world.js';
import { buildDiver } from './glimpse.js';
import { makeShark, makeCrab } from './leviathanmodels.js';
import { fishArt } from './fishart.js';

export const ART_W = 23, ART_H = 29;   // the card's picture, in art pixels

const canvas = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d', { willReadFrequently: true }); g.imageSmoothingEnabled = false; return [c, g]; };

/** shrink a large picture to at most (w, h): each pixel takes its block's commonest colour; then a one pixel dark outline */
function pixel(src, w, h) {
  const [c, g] = canvas(src.width, src.height); g.drawImage(src, 0, 0);
  const d = g.getImageData(0, 0, c.width, c.height).data;
  let x0 = 1e9, y0 = 1e9, x1 = 0, y1 = 0;
  for (let y = 0; y < c.height; y++) for (let x = 0; x < c.width; x++) if (d[(y * c.width + x) * 4 + 3] > 80) { x0 = Math.min(x0, x); y0 = Math.min(y0, y); x1 = Math.max(x1, x); y1 = Math.max(y1, y); }
  if (x1 < x0) return canvas(1, 1)[0];
  const k = Math.min(w / (x1 - x0 + 1), h / (y1 - y0 + 1)), ow = Math.max(1, Math.round((x1 - x0 + 1) * k)), oh = Math.max(1, Math.round((y1 - y0 + 1) * k));
  const [o, og] = canvas(ow + 2, oh + 2), solid = new Set();
  for (let j = 0; j < oh; j++) for (let i = 0; i < ow; i++) {
    const bins = new Map(); let n = 0, all = 0;
    const ya = Math.floor(y0 + j / k), yb = Math.max(ya + 1, Math.floor(y0 + (j + 1) / k)), xa = Math.floor(x0 + i / k), xb = Math.max(xa + 1, Math.floor(x0 + (i + 1) / k));
    for (let y = ya; y < yb; y++) for (let x = xa; x < xb; x++) {
      const q = (y * c.width + x) * 4; all++; if (d[q + 3] <= 80) continue; n++;
      const key = (d[q] >> 5) * 64 + (d[q + 1] >> 5) * 8 + (d[q + 2] >> 5), e = bins.get(key) || [0, 0, 0, 0];
      e[0]++; e[1] += d[q]; e[2] += d[q + 1]; e[3] += d[q + 2]; bins.set(key, e);
    }
    if (n / all < 0.3) continue;
    const e = [...bins.values()].sort((a, b) => b[0] - a[0])[0];
    og.fillStyle = `rgb(${e[1] / e[0] | 0},${e[2] / e[0] | 0},${e[3] / e[0] | 0})`; og.fillRect(i + 1, j + 1, 1, 1); solid.add((j + 1) * (ow + 2) + i + 1);
  }
  og.fillStyle = '#1a0e06';
  for (let y = 0; y < oh + 2; y++) for (let x = 0; x < ow + 2; x++) {
    const q = y * (ow + 2) + x;
    if (!solid.has(q) && ((x > 0 && solid.has(q - 1)) || (x < ow + 1 && solid.has(q + 1)) || solid.has(q - ow - 2) || solid.has(q + ow + 2))) og.fillRect(x, y, 1, 1);
  }
  return o;
}

/** a small renderer of its own, used once and let go */
function studio() {
  const W = 460, H = 580, ren = new THREE.WebGLRenderer({ alpha: true, preserveDrawingBuffer: true });
  ren.setSize(W, H, false);
  const mat = new THREE.MeshBasicMaterial({ vertexColors: true, map: getAtlas(), side: THREE.DoubleSide, alphaTest: 0.5 });
  const mesh = (B) => new THREE.Mesh(B.geometry(), mat);
  return {
    mat, mesh,
    build(fn) { const B = new Builder(); B.grime = 0; fn(B); return mesh(B); },
    /** obj seen from yaw and pitch, filling the picture */
    shot(obj, yaw, pitch) {
      obj.traverse((m) => { if (m.isMesh) m.material = mat; });
      const sc = new THREE.Scene(); sc.add(obj); obj.updateMatrixWorld(true);
      const box = new THREE.Box3().setFromObject(obj), c = box.getCenter(new THREE.Vector3()), s = box.getSize(new THREE.Vector3()).length() / 2 * 1.05 / (W / 2);
      const cam = new THREE.OrthographicCamera(-W / 2 * s, W / 2 * s, H / 2 * s, -H / 2 * s, 0.1, 2000);
      cam.position.set(Math.sin(yaw) * Math.cos(pitch), Math.sin(pitch), Math.cos(yaw) * Math.cos(pitch)).multiplyScalar(500).add(c); cam.lookAt(c);
      ren.render(sc, cam);
      sc.traverse((m) => { if (m.geometry) m.geometry.dispose(); });
      return ren.domElement;
    },
    done() { mat.dispose(); ren.dispose(); ren.forceContextLoss(); },
  };
}

/** the woman with the die. The world only ever shows her as a dark shape, so she is built here from the same kit; no face */
function queen(st) {
  const robe = '#2e2624', cloak = '#40342e';
  const fig = st.build((B) => {
    B.cyl(0, 0, 0, 1.35, 0.55, 2.5, 7, robe, TILE.white);
    B.cyl(0, 2.2, 0, 0.95, 0.6, 0.55, 7, cloak, TILE.white);
    B.blob(0, 3.25, -0.08, 0.82, 0.9, 0.78, cloak, TILE.white, 0.04, 3);   // the hood
    B.cyl(0, 3.85, -0.2, 0.45, 0.05, 0.55, 5, cloak, TILE.white);
    B.blob(0, 3.12, 0.48, 0.48, 0.6, 0.34, '#08050a', TILE.white, 0.02, 4);   // nothing to see in it
    B.box(0, 2.82, 0.8, 0.26, 0.12, 0.06, '#c8a890', TILE.white);             // a chin, only
    for (const s of [-1, 1]) { B.box(s * 0.62, 1.75, 0.62, 0.34, 0.34, 0.8, cloak, TILE.white); B.box(s * 0.44, 1.62, 1.12, 0.26, 0.2, 0.3, '#d8c0a8', TILE.white); }
    B.box(0, 0.02, 0, 2.3, 0.08, 1.6, '#1a1210', TILE.white);
  });
  const q = pixel(st.shot(fig, 0.12, 0.1), 21, 27), [c, g] = canvas(q.width, q.height); g.drawImage(q, 0, 0);
  // the twenty-sided die in her hands (the pixel die of the painted cards, tools/endcards/paint.cjs)
  const D = ['..MLM..', '.MLLLM.', 'MLLKLLM', 'DMLLLMD', 'DDMLMDD', '.DDMDD.', '..DDD..'], DC = { L: '#fff6e0', M: '#d8c8a0', D: '#9a8a68', K: '#2a1608' };
  const dx = Math.round((c.width - 7) / 2), dy = Math.round(c.height * 0.54);
  g.fillStyle = '#1a0e06'; D.forEach((row, j) => [...row].forEach((ch, i) => { if (ch !== '.') g.fillRect(dx + i - 1, dy + j - 1, 3, 3); }));
  D.forEach((row, j) => [...row].forEach((ch, i) => { if (ch !== '.') { g.fillStyle = DC[ch]; g.fillRect(dx + i, dy + j, 1, 1); } }));
  return c;
}

/** the keeper: an old salt with a lantern under Hesk Light */
function king(st) {
  const t = pixel(st.shot(st.build((B) => lighthouse(B, {}, 0, 0, 0, 1, null, 'film')), 0.5, 0.06), 11, 27);
  const man = pixel(st.shot(st.build((B) => {
    villager(B, 0, 0, 0, 0, () => 0.3, 'oldsalt');
    B.box(-0.44, 0.52, 0.25, 0.16, 0.2, 0.16, '#ffd23a', TILE.glow); B.box(-0.44, 0.72, 0.25, 0.2, 0.05, 0.2, '#2a2622', TILE.white); B.box(-0.44, 0.47, 0.25, 0.2, 0.05, 0.2, '#2a2622', TILE.white);
  }), 0.25, 0.08), 15, 21);
  const [c, g] = canvas(ART_W, ART_H), tx = ART_W - t.width, ty = ART_H - t.height, cx = tx + (t.width >> 1), ly = ty + 4;
  g.drawImage(t, tx, ty);
  g.fillStyle = '#1a0e06'; g.fillRect(cx - 3, ly - 2, 7, 5);   // the lamp room, lit, and its beam
  g.fillStyle = '#ffd23a'; g.fillRect(cx - 2, ly - 1, 5, 3); g.fillStyle = '#fff6c0'; g.fillRect(cx - 1, ly, 3, 1);
  g.fillStyle = '#e8c050'; for (let i = 0; i < 4; i++) g.fillRect(Math.max(0, cx - 5 - i * 2), ly + (i % 2), 2, 1);
  g.drawImage(man, 1, ART_H - man.height);
  return c;
}

/** the kraken, all eight arms in the colours of its model (leviathanmodels.js), placed by hand: the model did not read this small */
function kraken() {
  const [c, g] = canvas(ART_W, ART_H), HIDE = ['#7c2536', '#8c2c3e', '#a83c50'];
  // back to front: [colour, side the suckers face, points from the water to the tip]
  const ARMS = [[0, 1, [[8, 27], [7, 18], [7, 9], [10, 3], [14, 3], [14, 7], [12, 7]]], [0, -1, [[15, 27], [17, 20], [18, 13], [19, 9], [21, 8], [21, 11]]],
    [1, 1, [[6, 27], [3, 20], [2, 13], [2, 9], [4, 8], [5, 11]]], [1, -1, [[13, 27], [12, 20], [14, 15], [13, 11], [10, 12], [11, 15]]],
    [2, -1, [[17, 27], [20, 22], [21, 17], [19, 15], [17, 17]]], [2, 1, [[5, 27], [3, 24], [0, 22], [0, 18], [2, 17]]],
    [2, 1, [[10, 27], [8, 22], [6, 19], [8, 17], [9, 20]]], [2, -1, [[15, 27], [16, 23], [19, 22], [22, 23], [22, 26]]]];
  const along = (P, t) => {
    const n = P.length - 1, i = Math.min(n - 1, Math.floor(t * n)), u = t * n - i, p = (k) => P[Math.max(0, Math.min(n, k))];
    return [0, 1].map((d) => 0.5 * (2 * p(i)[d] + (p(i + 1)[d] - p(i - 1)[d]) * u + (2 * p(i - 1)[d] - 5 * p(i)[d] + 4 * p(i + 1)[d] - p(i + 2)[d]) * u * u + (3 * p(i)[d] - p(i - 1)[d] - 3 * p(i + 1)[d] + p(i + 2)[d]) * u * u * u));
  };
  for (const [col, side, P] of ARMS) {
    const px = new Map();
    for (let t = 0; t <= 1.0001; t += 0.008) {
      const [cx, cy] = along(P, t), r = 1.45 - t * 0.95;
      for (let y = Math.floor(cy - r); y <= cy + r; y++) for (let x = Math.floor(cx - r); x <= cx + r; x++)
        if (Math.hypot(x - cx, y - cy) <= r && x >= 0 && x < ART_W) px.set(y * 100 + x, [x, y, (x - cx) * side > 0.45 && t < 0.8]);
    }
    g.fillStyle = '#1a0e06'; for (const [x, y] of px.values()) { g.fillRect(x - 1, y, 3, 1); g.fillRect(x, y - 1, 1, 3); }
    let n = 0; for (const [x, y, pale] of px.values()) { g.fillStyle = pale ? (n++ % 3 === 0 ? '#f2b8b0' : '#d4747a') : HIDE[col]; g.fillRect(x, y, 1, 1); }
  }
  for (let i = 0; i < ART_W; i++) { g.fillStyle = i % 3 ? '#eef4f4' : '#d8e8ea'; g.fillRect(i, 26 + (i % 4 === 1 ? -1 : 0) + (i % 5 === 0 ? 1 : 0), 1, 3); }   // the broken water
  return c;
}

const load = (src) => new Promise((res, rej) => { const i = new Image(); i.onload = () => res(i); i.onerror = rej; i.src = src; });

let made = null;
/** every picture, made once: { J, Q, K, fish, palm, lamp, anchor (the four aces), trader } */
export function rummyArt() {
  return made || (made = (async () => {
    const angler = await load(fishArt('angler')), st = studio(), art = {};
    try {
      art.J = pixel(st.shot(new THREE.Mesh(buildDiver(), st.mat), 0.35, 0.08), 21, 27);
      art.Q = queen(st);
      art.K = king(st);
      art.fish = pixel(angler, 21, 22);
      art.lamp = kraken();
      art.anchor = pixel(st.shot(makeShark(), 0.8, 0.1), 21, 27);
      art.palm = pixel(st.shot(makeCrab(), 1.5, 0.6), 21, 27);
      art.trader = pixel(st.shot(st.build((B) => villager(B, 0, 0, 0, 0, () => 0.77, 'docker')), 0.3, 0.1), 18, 26);
    } finally { st.done(); }
    return art;
  })().catch((e) => { made = null; throw e; }));
}
