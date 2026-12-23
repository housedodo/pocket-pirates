// The Last Errand (owner, 2026-12-23; docs/CANON.md section 3): the ending of a table with all six chairs taken. Played live at the Table,
// before first light. The die goes from chair to chair; each of the six throws once (the number is never shown), says one thing, takes their
// own thing off the wood and goes. None of them is ever drawn (owner, 2026-12-23): the thing is gone, the chair is in, footprints come one
// after the other down the sand and out of the light, and a candle goes out. The one candle by the book
// stays for you, and the only thing you do is throw. The words are in seats.js; the chairs and things in seatart.js; the chairs, things and candles
// follow rt.errandGone (landmarks.js case 'table'). No happy ending and no horror: nobody is explained.
import * as THREE from 'three';
import { rt, G } from '../core/runtime.js';
import { state } from '../core/state.js';
import { terrainHeight } from '../world.js';
import { psxMaterial } from '../psx.js';
import { PEOPLE, LAST } from '../seats.js';
import { PLACES } from '../seatart.js';
import { hold, caption, clearCaption, tableDesc } from './endscenes.js';

const READ = (t) => Math.max(4200, 1900 + t.length * 62);   // ms a line stays up; a click or E goes on sooner
const STEPS = 26, STRIDE = 0.46, BEAT = 0.42;                  // footprints: how many, how far apart, seconds between them
const mix = (a, b, k) => a + (b - a) * k, ease = (k) => k * k * (3 - 2 * k);

/** play it, then onDone (main.js: the ending card's buttons over the live view) */
export function playLastErrand(endLine, onDone) {
  const d = tableDesc(), scene = G.world && G.world.scene;
  hold(); rt.errandGone = 0;
  if (!d || !scene) { rt.errandGone = null; setTimeout(onDone, 800); return; }
  const gy = (x, z) => terrainHeight(d, x, z), y0 = gy(0, 0) + 1, w = G.weather, was = rt.forced;
  w.calmHold = 400; w.force = { cloud: 0.1, rain: 0, storm: 0, fog: 0, calm: 1 }; rt.forced = 0.12;
  const T = { t: 0, on: -1, cam: null, next: null, since: 0, over: false }, walkers = [];

  // ---- the ones who have got up: only their footprints, left, right, down the sand
  const geo = new THREE.BoxGeometry(0.13, 0.02, 0.29), mat = psxMaterial({ color: '#4e4232' }), M = new THREE.Matrix4(), Q = new THREE.Quaternion(), UP = new THREE.Vector3(0, 1, 0), one = new THREE.Vector3(1, 1, 1), V = new THREE.Vector3();
  const rise = (i) => {
    const pl = PLACES[i], fan = (i % 3 - 1) * 0.42, dx = Math.sin(fan), dz = pl.side * Math.cos(fan), mesh = new THREE.InstancedMesh(geo, mat, STEPS);
    Q.setFromAxisAngle(UP, Math.atan2(dx, dz)); let x = pl.x, z = pl.z + pl.side * 0.5, n = 0;
    for (let k = 0; k < STEPS; k++) {
      const s = k % 2 ? 1 : -1, px = x + dz * s * 0.12, pz = z - dx * s * 0.12, y = gy(px, pz); if (y < 0.06) break;   // to the water's edge
      M.compose(V.set(d.x + px, y + 0.012, d.z + pz), Q, one); mesh.setMatrixAt(n++, M); x += dx * STRIDE + Math.sin(k * 0.7 + i) * 0.02; z += dz * STRIDE;
    }
    mesh.count = 0; mesh.frustumCulled = false; scene.add(mesh); walkers.push({ mesh, t: -0.5, n });
  };
  // ---- what the candles light: one warm pool on the wood and one on the sand under it, cut in rough steps like everything else
  const glow = new THREE.Group(), pool = (r, y, a) => {
    const N = 14, P = [], C = [], R4 = [[0, 1], [0.4, 0.62], [0.72, 0.28], [1, 0]];
    for (let i = 0; i < N; i++) for (let q = 0; q < 3; q++) {
      const at = (k, j) => { const th = (j % N) / N * Math.PI * 2, w = R4[k][0] * r; return [Math.cos(th) * w, y, Math.sin(th) * w * 0.8]; }, v = (k, j) => { P.push(...at(k, j)); const l = R4[k][1] * a; C.push(l, l * 0.55, l * 0.2); };
      v(q, i); v(q + 1, i + 1); v(q + 1, i); if (q) { v(q, i); v(q, i + 1); v(q + 1, i + 1); }
    }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(C, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(new Float32Array(P.length / 3 * 2).fill(0), 2));
    g.setAttribute('normal', new THREE.Float32BufferAttribute(P.map((_, i) => (i % 3 === 1 ? 1 : 0)), 3)); const m = new THREE.Mesh(g, glowMat); m.frustumCulled = false; glow.add(m);
  }, glowMat = psxMaterial({ color: 0xffffff, map: null, vertexColors: true, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide, fog: false, key: 'LE', fragmentColor: { head: '', body: 'diffuseColor.rgb /= max(uLight, 0.05);' } });
  pool(1.9, 0.012, 0.8); pool(3.8, -0.93, 0.42); glow.material = glowMat; glow.position.set(d.x, y0, d.z); scene.add(glow);
  const lit = () => 1 - Math.min(6, rt.errandGone || 0) / 7;
  // ---- the lines, one after the other
  const go = () => { const f = T.next; if (!f || T.since < 0.7) return; T.next = null; clearCaption(); f(); };
  const say = (text, next) => { T.since = 0; T.next = next; caption(text, READ(text), () => { if (T.next === next) { T.next = null; next(); } }); };
  const roll = (rate) => { if (G.audio) G.audio.play('roll_d20', { rate, vol: 0.8 }); };
  const turnOf = (i) => {
    if (i >= PEOPLE.length) { yours(); return; }
    T.on = i; roll(0.86 + i * 0.035);
    setTimeout(() => { if (T.over) return; say(PEOPLE[i].last, () => { rise(i); rt.errandGone = i + 1; if (G.audio) G.audio.play('ui', { vol: 0.25, rate: 0.7 }); setTimeout(() => { if (!T.over) turnOf(i + 1); }, 2600); }); }, 1500);
  };
  let btn = null;
  const yours = () => {
    T.on = 6;
    say(LAST.yours, () => {
      btn = document.createElement('button'); btn.id = 'lastThrow'; btn.textContent = `${LAST.press} [E]`; document.body.appendChild(btn); requestAnimationFrame(() => btn && btn.classList.add('on'));
      btn.addEventListener('click', (e) => { e.stopPropagation(); thrown(); });
    });
  };
  const thrown = () => {
    if (!btn) return; btn.remove(); btn = null; roll(0.8); T.on = 7;
    setTimeout(() => say(endLine, () => { off(); onDone(); }), 1900);
  };
  const press = () => { if (btn) thrown(); else go(); };
  const onKey = (e) => { if (['KeyE', 'Space', 'Enter', 'NumpadEnter'].includes(e.code)) { e.preventDefault(); e.stopImmediatePropagation(); if (!e.repeat) press(); } };
  const onTap = (e) => { if (!btn && !(e.target && e.target.closest && e.target.closest('button'))) go(); };
  const off = () => { removeEventListener('keydown', onKey, true); removeEventListener('pointerdown', onTap, true); };
  addEventListener('keydown', onKey, true); addEventListener('pointerdown', onTap, true);
  let held = true;   // the pad's A

  // ---- the camera: from your own chair, leaning toward whoever has the die; at the end, down to the candle
  const want = () => {
    if (T.on < 0) return { p: [-5.6, 2.5, 0.5], l: [0.4, 0.15, 0] };
    if (T.on > 5) return { p: [-4.6, 1.5, 0.75], l: [-0.6, 0.12, 0] };
    const pl = PLACES[T.on]; return { p: [-4.0 + pl.x * 0.45, 1.9, -pl.side * 1.6], l: [pl.x + 0.1, -0.1, pl.z * 1.15] };
  };
  rt.endTick = (dt) => {
    T.t += dt; T.since += dt;
    glow.scale.setScalar(0.45 + 0.55 * lit()); glow.material.opacity = (0.5 + 0.5 * lit()) * (0.94 + 0.06 * Math.sin(T.t * 7) * Math.sin(T.t * 3.1));   // the light on the wood shrinks with every candle
    state.time = mix(0.212, 0.266, ease(Math.min(1, (T.t / 95 + Math.max(0, T.on) / 7) / 2)));   // the light is coming, a little with each of them
    const q = want(), k = T.cam ? 1 - Math.exp(-dt * 0.9) : 1; if (!T.cam) T.cam = { p: q.p.slice(), l: q.l.slice() };
    for (let i = 0; i < 3; i++) { T.cam.p[i] += (q.p[i] - T.cam.p[i]) * k; T.cam.l[i] += (q.l[i] - T.cam.l[i]) * k; }
    rt.camOverride = { pos: [d.x + T.cam.p[0], y0 + T.cam.p[1], d.z + T.cam.p[2]], look: [d.x + T.cam.l[0], y0 + T.cam.l[1], d.z + T.cam.l[2]] };
    for (const W of walkers) if (W.mesh.count < W.n) { W.t += dt; W.mesh.count = Math.max(0, Math.min(W.n, Math.floor(W.t / BEAT) + 1)); }
    const gp = navigator.getGamepads ? [...navigator.getGamepads()].find((g) => g && g.connected) : null, a = !!(gp && gp.buttons[0] && gp.buttons[0].pressed); if (a && !held) press(); held = a;
  };
  rt.endTick(0);
  rt.endCleanup = () => {
    T.over = true; off(); if (btn) btn.remove(); btn = null; w.force = null; rt.forced = was; rt.errandGone = null;   // the sea is as it was, with its dread
    for (const W of walkers) { scene.remove(W.mesh); W.mesh.dispose(); } geo.dispose(); mat.dispose(); scene.remove(glow); for (const m of glow.children) m.geometry.dispose(); glowMat.dispose();
  };
  rt.lastErrand = T;   // for the tests
  setTimeout(() => say(LAST.open, () => turnOf(0)), 1800);
}
