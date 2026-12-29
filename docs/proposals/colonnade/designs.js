// Three redesigns of the Colonnade, for the owner to choose from (2026-12-29). Trial only: nothing in src/ imports it.
// Shoot: npx vite --port 5175 --host 127.0.0.1, then node docs/proposals/colonnade/shoot.cjs
import * as THREE from 'three';
import { Builder } from '/src/builder.js';
import { TILE } from '/src/textures.js';
import { mats, psxMaterial, getAtlas } from '/src/psx.js';
import { scene } from '/src/core/engine.js';
import { MEGA } from '/src/systems/megaliths.js';

const STONE = ['#6a6570', '#5e5a66', '#726c76', '#56525e'];
/** a six-sided column in eight drums, from y0 upward, each drum turned a little (the old one's twist) */
function column(b, x, z, y0, h, r, seed) {
  const sh = h / 8;
  for (let k = 0; k < 8; k++) { b.push(x, y0 + k * sh, z, k * 0.065 + seed); b.cyl(0, 0, 0, r * (1 - k * 0.019), r * (1 - (k + 1) * 0.019), sh * 1.008, 6, STONE[(seed + k) % 4], TILE.stone, true); b.pop(); }
}
// x runs along the rows: +x is the mouth, -x the end
const DESIGNS = {
  // A: the rows turn over round the line you sail, a little more with every pair, until they hang from above
  turning(b) {
    for (let i = 0; i < 15; i++) {
      const t = i / 14, th = Math.PI * Math.min(1, Math.max(0, (t - 0.12) / 0.84));
      b.push(150 - i * 22, 22, 0, 0, 1, 1, 1, th, 0);
      for (const sd of [-1, 1]) column(b, 0, sd * 28, -27, 104, 5.4, i + (sd > 0 ? 1 : 0));
      b.pop();
    }
    return { end: [-190, 40] };
  },
  // B: every pair smaller than the last, down to stones at the Gull's waist: she ends a giant
  shrinking(b) {
    let x = 150;
    for (let i = 0; i < 18; i++) {
      const k = Math.pow(0.855, i), gap = Math.max(10, 46 * Math.pow(0.9, i)), r = 6.6 * k;
      for (const sd of [-1, 1]) column(b, x, sd * (gap / 2 + r), -3 * k - 0.4, 140 * k + 3, r, i + (sd > 0 ? 1 : 0));
      x -= 36 * Math.pow(0.9, i) + 1;
    }
    return { end: [x, 9] };
  },
  // C: two perfect rows from one spot only. Every drum is pushed nearer or further along the line from that eye and sized to match
  broken(b) {
    const V = [235, 15, 0];
    const r01 = (n) => { const v = Math.sin(n * 127.1 + 311.7) * 43758.5453; return v - Math.floor(v); };
    let s = 0;
    for (let i = 0; i < 10; i++) {
      for (const sd of [-1, 1]) {
        const x = 150 - s, z = sd * (25 - i * 1.3), h = 96 + i * 4;
        for (let k = 0; k < 6; k++) {
          const n = i * 17 + k * 5 + (sd > 0 ? 3 : 0), m = 0.68 + r01(n) * 0.6, sh = (h + 3) / 6, y = -3 + k * sh;
          b.push(V[0] + m * (x - V[0]), V[1] + m * (y - V[1]), V[2] + m * (z - V[2]), i + k * 0.065, m, m, m);
          b.cyl(0, 0, 0, 5.6, 5.5, sh * 1.004, 6, STONE[(i + k + (sd > 0 ? 1 : 0)) % 4], TILE.stone, true); b.pop();
        }
      }
      s += 34;
    }
    return { end: [-200, 40] };
  },
};
let now = null;
export function show(kind) {
  const C = MEGA.colonnade;
  const old = scene.children.find((c) => c.position.x === C.x && c.position.z === C.z && c !== now);
  if (now) { scene.remove(now); now = null; }
  if (old) old.scale.setScalar(kind === 'now' ? 1 : 0.0001);
  if (kind === 'now') return;
  const b = new Builder(); b.ambient = 0.45;
  const { end } = DESIGNS[kind](b);
  const flat = kind === 'broken' && psxMaterial({ map: getAtlas(), vertexColors: true, alphaTest: 0.5, fog: false, haze: false, key: 'CxB' });
  now = new THREE.Group(); now.add(new THREE.Mesh(b.geometry(), flat || mats.props));
  const w = new Builder(); w.ambient = 1; const [x, h] = end;   // the white that closes the end
  w.quad([x, -1, -h / 2], [x, -1, h / 2], [x, h * 1.5, h / 2], [x, h * 1.5, -h / 2], '#d4dcd8', TILE.white);
  now.add(new THREE.Mesh(w.geometry(), psxMaterial({ vertexColors: true, transparent: true, opacity: 0.88, depthWrite: false, side: THREE.DoubleSide, key: 'MgW', haze: false })));
  now.position.set(C.x, 0, C.z); scene.add(now);
}
