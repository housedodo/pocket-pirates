// Cut-out sprites of the white cat of Whisker Peak (src/whitecat.js), drawn from her model without a browser: `node scripts/cat_sprites.mjs [folder]`.
// Writes raw RGBA cells as white_cat.json; scripts/cat_sprites.py makes the pictures. One pixel of the cell is one pixel of the sprite; nothing is smoothed.
import fs from 'fs';
const ctx = new Proxy({}, { get: (t, k) => (k in t ? t[k] : k === 'getImageData' || k === 'createImageData' ? (a, b, w, h) => ({ data: new Uint8ClampedArray(4 * (w || a || 1) * (h || b || 1)) }) : k === 'measureText' ? () => ({ width: 1 }) : /create.*Gradient|createPattern/.test(String(k)) ? () => ({ addColorStop() {} }) : () => {}), set: (t, k, v) => { t[k] = v; return true; } });
const el = () => ({ style: {}, width: 1, height: 1, classList: { add() {}, remove() {}, toggle() {} }, getContext: () => ctx, toDataURL: () => '', appendChild() {}, append() {}, addEventListener() {}, setAttribute() {}, querySelector: () => null, querySelectorAll: () => [] });
Object.assign(globalThis, { document: { createElement: el, createElementNS: el, getElementById: el, querySelector: el, querySelectorAll: () => [], addEventListener() {}, head: el(), body: el(), documentElement: el() }, window: globalThis, location: { search: '', href: '' }, localStorage: { getItem: () => null, setItem() {}, removeItem() {} }, addEventListener() {}, matchMedia: () => ({ matches: false, addEventListener() {} }) });
const THREE = await import('three'), { buildCat, poseCat } = await import('../src/companion.js');
const WHITE = new Function('return ' + /const WHITE = (\{.*\});/.exec(fs.readFileSync(new URL('../src/whitecat.js', import.meta.url), 'utf8'))[1])();
const N = 64, SCALE = 74;
// name, pose, time, which way she is turned (0: toward you)
const POSES = [['sit', 'sit', 0, 0.55], ['sit_side', 'sit', 0, 1.5], ['sit_back', 'sit', 0, 2.75], ['loaf', 'loaf', 0, 0.8], ['walk_1', 'walk', 0, 1.35], ['walk_2', 'walk', Math.PI / 18, 1.35], ['walk_3', 'walk', Math.PI / 9, 1.35], ['walk_4', 'walk', Math.PI / 6, 1.35]];
const out = {}, v = new THREE.Vector3(), UP = 0.28;
for (const [name, pose, t, ry] of POSES) {
  const m = buildCat(WHITE); poseCat(m, pose, t); m.g.rotation.y = ry; m.g.updateMatrixWorld(true); const tris = [];
  m.g.traverseVisible((o) => { if (!o.geometry) return; const P = o.geometry.attributes.position, C = o.geometry.attributes.color, I = o.geometry.index, n = I ? I.count : P.count;
    for (let k = 0; k < n; k += 3) { const f = [0, 1, 2].map((q) => { const i = I ? I.getX(k + q) : k + q; v.fromBufferAttribute(P, i).applyMatrix4(o.matrixWorld); return [v.x, v.y * Math.cos(UP) - v.z * Math.sin(UP), v.z * Math.cos(UP) + v.y * Math.sin(UP), C.getX(i), C.getY(i), C.getZ(i)]; }); tris.push(f); } });
  const xs = tris.flat().map((q) => q[0]), ys = tris.flat().map((q) => q[1]), mx = (Math.min(...xs) + Math.max(...xs)) / 2, y0 = Math.min(...ys), px = new Uint8Array(N * N * 4), zb = new Float32Array(N * N).fill(-1e9);
  for (const f of tris) { const s = f.map((q) => [N / 2 + (q[0] - mx) * SCALE, N - 4 - (q[1] - y0) * SCALE]), a = (s[1][0] - s[0][0]) * (s[2][1] - s[0][1]) - (s[2][0] - s[0][0]) * (s[1][1] - s[0][1]); if (Math.abs(a) < 1e-9) continue;
    for (let y = Math.max(0, Math.floor(Math.min(...s.map((q) => q[1])))); y <= Math.min(N - 1, Math.max(...s.map((q) => q[1]))); y++) for (let x = Math.max(0, Math.floor(Math.min(...s.map((q) => q[0])))); x <= Math.min(N - 1, Math.max(...s.map((q) => q[0]))); x++) {
      const X = x + 0.5, Y = y + 0.5, w1 = ((X - s[0][0]) * (s[2][1] - s[0][1]) - (s[2][0] - s[0][0]) * (Y - s[0][1])) / a, w2 = ((s[1][0] - s[0][0]) * (Y - s[0][1]) - (X - s[0][0]) * (s[1][1] - s[0][1])) / a, w0 = 1 - w1 - w2; if (w0 < 0 || w1 < 0 || w2 < 0) continue;
      const z = w0 * f[0][2] + w1 * f[1][2] + w2 * f[2][2], i = y * N + x; if (z <= zb[i]) continue; zb[i] = z; for (let c = 0; c < 3; c++) px[i * 4 + c] = Math.min(255, 255 * (w0 * f[0][3 + c] + w1 * f[1][3 + c] + w2 * f[2][3 + c])); px[i * 4 + 3] = 255; } }
  out[name] = Buffer.from(px).toString('base64');
}
fs.writeFileSync((process.argv[2] || '.') + '/white_cat.json', JSON.stringify({ N, out }));
