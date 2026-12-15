// The sinking capture (dev builds only, like the Dev Studio, RULES 29). Owner, 2026-12-14: "a button or hotkey that I can use to capture
// when the ship is under water and it gets written somewhere so I can send it to you to analyze, why it still happens".
// F2 (or the Dev Studio's "Capture: ship under water") writes one file, hoist-sinking-<date>.json, to the downloads and copies the same
// report (without the picture) to the clipboard. It holds: the screenshot, where and how she lies, the weather and the sea, dread and the
// time, every deck point against the true sea, the sea as the CPU thinks it is drawn and a JS twin of the shader's sea, how many of the hull's
// own vertices sit under that sea (by height on the hull), the camera and its vertex-snap step, and the last 20 seconds at 20 a second.
// Nothing here is player-facing. Works from the single file opened from disk (a Blob download, clipboard with a textarea fallback).
import { state } from '../core/state.js';
import { rt } from '../core/runtime.js';
import { U } from '../psx.js';
import { WATER, NISL, OPEN_SEA, SWELL_CAP, waveHeight, drawnWaveHeight, seaScale, shoreAt } from '../ocean.js';
import { shoreCalm } from '../seawater.js';
import { hullDeck, hullKeep } from '../ship.js';
import { DRY } from '../float.js';
import * as THREE from 'three';

const CELL = 5, HZ = 20, KEEP_S = 20;
const sstep = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
let C = null;               // { ship, camera, renderer, weather, wind, world, toast }
const buf = [];             // the rolling record
let lastRec = -1, frame = { waveT: 0, wave: 1, dt: 0, stage: null }, busy = false;

// ---- a JS twin of the vertex shader's sea (ocean.js waveH): it reads the islands from the uniforms (uIsl, all NISL of them, the wandering
// edge of a sandbank included), where the CPU's waveHeight reads WATER.isl (only |r| > 3, plain circles). Same swell, different "how near land".
function isd(px, pz, I) { const qx = px - I.x, qz = pz - I.y; let d = Math.hypot(qx, qz) - Math.abs(I.z) * 1.1; if (I.z < 0) { const a = Math.atan2(qz, qx); d += (Math.sin(a * 3 + I.x * 0.1) * 0.2 + Math.sin(a * 7 + I.y * 0.13) * 0.11) * Math.abs(I.z); } return d; }
function gpuFactors(x, z) {
  let land = 0, sh = 0;
  for (let i = 0; i < NISL; i++) { const d = isd(x, z, U.uIsl.value[i]); land = Math.max(land, 1 - sstep(15, 260, d)); sh = Math.max(sh, 1 - sstep(0, 40, d)); }
  const seaOn = U.uSeaOn ? Math.min(U.uSeaOn.value, 1) : 1;
  return (0.35 + 1.35 * OPEN_SEA * (1 - land)) * (1 - 0.5 * seaOn * sh);
}
/** the sea height the shader draws at a mesh corner (x, z): the CPU's swell with the shader's land factors */
function gpuCorner(x, z, t, amp) {
  const h = waveHeight(x, z, t, amp), r = h / SWELL_CAP;
  const pre = Math.abs(r) < 0.999 ? h / Math.sqrt(1 - r * r) : h;                 // undo the cap
  const cpuF = seaScale(x, z) * shoreCalm(shoreAt(x, z));
  const H = cpuF > 1e-6 ? pre / cpuF * gpuFactors(x, z) : pre;
  return H / Math.sqrt(1 + (H / SWELL_CAP) * (H / SWELL_CAP));
}
/** the drawn surface between the corners (the same two triangles as drawnWaveHeight), with the shader's corners */
function gpuDrawn(x, z, t, amp) {
  const fx = x / CELL, fz = z / CELL, ix = Math.floor(fx), iz = Math.floor(fz), u = fx - ix, v = fz - iz, X = ix * CELL, Z = iz * CELL;
  const hb = gpuCorner(X, Z + CELL, t, amp), hd = gpuCorner(X + CELL, Z, t, amp);
  if (u + v <= 1) { const ha = gpuCorner(X, Z, t, amp); return ha + u * (hd - ha) + v * (hb - ha); }
  const hc = gpuCorner(X + CELL, Z + CELL, t, amp); return hc + (1 - u) * (hb - hc) + (1 - v) * (hd - hc);
}

const V = new THREE.Vector3(), M = new THREE.Matrix4();
/** the deck points (float.js keepDeckDry's list) where they are DRAWN (the hull's real world matrix), each against the three seas */
function deckPoints(full) {
  const s = C.ship, t = frame.waveT, amp = frame.wave, deck = hullKeep(), nDeck = hullDeck().length, out = [];
  s.root.updateMatrixWorld(true);
  let mT = 1e9, mD = 1e9, mG = 1e9;
  for (let i = 0; i < deck.length; i += 3) {
    V.set(deck[i], deck[i + 1], deck[i + 2]).applyMatrix4(s.root.matrixWorld);
    const tr = waveHeight(V.x, V.z, t, amp), dr = drawnWaveHeight(V.x, V.z, t, amp), gp = gpuDrawn(V.x, V.z, t, amp);
    const a = V.y - tr, b = V.y - dr, c = V.y - gp;
    mT = Math.min(mT, a); mD = Math.min(mD, b); mG = Math.min(mG, c);
    if (full) out.push({ kind: i < nDeck ? 'deck' : i === deck.length - 3 ? 'bowsprit' : 'side line', local: [deck[i], deck[i + 1], deck[i + 2]].map(r3), world: [r3(V.x), r3(V.y), r3(V.z)], seaTrue: r3(tr), seaDrawnCpu: r3(dr), seaDrawnGpuTwin: r3(gp), clearTrue: r3(a), clearDrawnCpu: r3(b), clearDrawnGpuTwin: r3(c) });
  }
  return { minTrue: mT, minDrawn: mD, minGpu: mG, points: out };
}
/** every vertex of the hull's own meshes (not the oars, not the lights), how many sit under the shader's sea, by their height on the hull */
function hullVerts() {
  const s = C.ship, skip = new Set(s.oarArms || []), bands = {}, worst = []; let n = 0, under = 0;
  s.root.updateMatrixWorld(true); M.copy(s.root.matrixWorld).invert();
  s.root.traverse((o) => {
    if (!o.isMesh || !o.geometry || !o.geometry.attributes.position) return;
    for (let p = o; p; p = p.parent) { if (skip.has(p) || p.visible === false) return; }
    const pos = o.geometry.attributes.position, step = Math.max(1, Math.floor(pos.count / 1500));
    for (let i = 0; i < pos.count; i += step) {
      V.fromBufferAttribute(pos, i).applyMatrix4(o.matrixWorld);
      const wy = V.y, wx = V.x, wz = V.z, sea = gpuDrawn(wx, wz, frame.waveT, frame.wave);
      V.applyMatrix4(M);   // the hull's own frame: y is height on the hull (keel about -0.45, deck about 0.5, rails 0.85-1.75)
      const band = V.y < -0.5 ? 'below -0.5' : V.y < 0 ? '-0.5..0' : V.y < 0.5 ? '0..0.5' : V.y < 1 ? '0.5..1' : V.y < 2 ? '1..2' : 'above 2';
      const B = bands[band] || (bands[band] = { verts: 0, under: 0, deepest: 0 }); B.verts++; n++;
      if (wy < sea) { B.under++; under++; B.deepest = Math.max(B.deepest, r3(sea - wy)); if (V.y > 0 && worst.length < 40) worst.push({ mesh: o.name || o.type, local: [r3(V.x), r3(V.y), r3(V.z)], depth: r3(sea - wy) }); }
    }
  });
  worst.sort((a, b) => b.depth - a.depth);
  return { sampled: n, underGpuSea: under, byHeightOnHull: bands, worstAboveWaterline: worst.slice(0, 12) };
}
const r3 = (v) => (typeof v === 'number' && isFinite(v) ? Math.round(v * 1000) / 1000 : v);

/** once a frame, right after ship.place (main.js): keep the last 20 s, 20 times a second */
export function sinkTick(dt, waveT, stage) {
  if (!C) return;
  frame.waveT = waveT; frame.wave = stage.wave; frame.dt = dt; frame.stage = stage;
  const now = performance.now() / 1000; if (now - lastRec < 1 / HZ) return; lastRec = now;   // wall clock: 20 a second whatever the game's clock does
  const s = C.ship, F = s.float || {}, d = deckPoints(false), cam = C.camera.position;
  buf.push([r3(rt.tNow), r3(waveT), r3(dt), r3(s.pos.x), r3(s.pos.z), r3(s.heading), r3(s.speed), r3(F.y), r3(F.p), r3(F.r), r3(F.dryLift || 0), r3(d.minTrue), r3(d.minDrawn), r3(d.minGpu),
    r3(waveHeight(s.pos.x, s.pos.z, waveT, stage.wave)), r3(stage.wave), r3(WATER.rough), r3(rt.dread), r3(cam.y), r3(gpuDrawn(cam.x, cam.z, waveT, stage.wave))]);
  while (buf.length > HZ * KEEP_S) buf.shift();
}
const BUF_COLS = ['tNow', 'waveT', 'dt', 'x', 'z', 'heading', 'speed', 'floatY', 'pitch', 'roll', 'dryLift', 'minDeckClearTrue', 'minDeckClearDrawnCpu', 'minDeckClearDrawnGpuTwin',
  'seaUnderMiddle', 'stageWave', 'rough', 'dread', 'cameraY', 'seaUnderCamera'];

/** the report as an object (no picture) */
export function sinkReport() {
  const s = C.ship, F = s.float || {}, cam = C.camera, w = C.weather, st = frame.stage || {}, d = deckPoints(true);
  const dist = cam.position.distanceTo(V.set(s.pos.x, F.y || 0, s.pos.z));
  const fov = (cam.fov || 50) * Math.PI / 180, snap = U.uSnap.value;
  const ow = U.uIsl.value.map((v) => [r3(v.x), r3(v.y), r3(v.z)]).filter((v) => v[0] < 1e5);
  return {
    kind: 'hoist-sinking-capture', v: 1, at: new Date().toISOString(),
    build: { build: window.__BUILD || 'vite', stamp: typeof __BUILD_STAMP__ !== 'undefined' ? __BUILD_STAMP__ : '?', ua: navigator.userAgent,
      screen: [innerWidth, innerHeight, devicePixelRatio], canvas: [C.renderer.domElement.width, C.renderer.domElement.height], url: location.protocol === 'file:' ? 'file' : location.href },
    seed: state.seed, day: state.dayN, time: r3(state.time), tNow: r3(rt.tNow), waveT: r3(frame.waveT), dt: r3(frame.dt), modal: rt.modal || null,
    ship: { x: r3(s.pos.x), z: r3(s.pos.z), heading: r3(s.heading), speed: r3(s.speed), trim: r3(s.trim), rowing: !!s.rowing, rudder: r3(s.rudder), loadSink: r3(s.loadSink || 0),
      float: { y: r3(F.y), vy: r3(F.vy), pitch: r3(F.p), roll: r3(F.r), dryLift: r3(F.dryLift || 0), DRY },
      rootPos: s.root.position.toArray().map(r3), rootRot: [r3(s.root.rotation.x), r3(s.root.rotation.y), r3(s.root.rotation.z), s.root.rotation.order], rootScale: s.root.scale.toArray().map(r3) },
    sea: { stageWave: r3(st.wave), rough: r3(WATER.rough), uWave: r3(U.uWave.value), uRough: r3(U.uRough.value), uTime: r3(U.uTime.value), waterLock: window.__waterLock || null,
      underMiddle: { true: r3(waveHeight(s.pos.x, s.pos.z, frame.waveT, frame.wave)), drawnCpu: r3(drawnWaveHeight(s.pos.x, s.pos.z, frame.waveT, frame.wave)), drawnGpuTwin: r3(gpuDrawn(s.pos.x, s.pos.z, frame.waveT, frame.wave)) },
      factorsAtShip: { cpuSeaScale: r3(seaScale(s.pos.x, s.pos.z)), cpuShoreCalm: r3(shoreCalm(shoreAt(s.pos.x, s.pos.z))), gpuTwin: r3(gpuFactors(s.pos.x, s.pos.z)) },
      cpuIslands: WATER.isl.map((v) => v.slice(0, 3).map(r3)), gpuIslands: ow, mega: WATER.mega, hole: WATER.hole, seaOn: U.uSeaOn ? U.uSeaOn.value : null },
    deck: { minClearTrue: r3(d.minTrue), minClearDrawnCpu: r3(d.minDrawn), minClearDrawnGpuTwin: r3(d.minGpu), points: d.points },
    hull: hullVerts(),
    weather: { rain: r3(w.rain), storm: r3(w.storm), heavy: r3(w.heavy), fog: r3(w.fog), cloud: r3(w.cloud), calm: r3(w.calm), force: w.force || null, devWeather: rt.devWeather ?? null,
      wind: C.wind ? { dir: r3(C.wind.dir), strength: r3(C.wind.strength) } : null },
    dread: { now: r3(rt.dread), forced: rt.forced ?? null, stage: { snap: r3(st.snap), wave: r3(st.wave), light: r3(st.light) } },
    camera: { pos: cam.position.toArray().map(r3), quat: cam.quaternion.toArray().map(r3), fov: r3(cam.fov), near: cam.near, far: cam.far, distToShip: r3(dist),
      seaUnderCamera: r3(gpuDrawn(cam.position.x, cam.position.z, frame.waveT, frame.wave)),
      uSnap: [r3(snap.x), r3(snap.y)], snapStepAtShipUnits: r3(2 * dist * Math.tan(fov / 2) / (2 * snap.y)), wobble: U.uWobble ? U.uWobble.value : null },
    oceanMesh: C.ocean ? C.ocean.mesh.position.toArray().map(r3) : null,
    history: { hz: HZ, cols: BUF_COLS, rows: buf.slice() },
  };
}

function download(name, text) {
  const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([text], { type: 'application/json' })); a.download = name;
  document.body.appendChild(a); a.click(); setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 4000);
}
async function copy(text) {
  try { if (navigator.clipboard && window.isSecureContext) { await navigator.clipboard.writeText(text); return true; } } catch (e) { /* fall back */ }
  try { const ta = document.createElement('textarea'); ta.value = text; ta.style.cssText = 'position:fixed;left:-9999px;top:0'; document.body.appendChild(ta); ta.select(); const ok = document.execCommand('copy'); ta.remove(); return ok; } catch (e) { return false; }
}

/** F2 / the Dev Studio: take the picture on the next rendered frame, then write the report */
export function sinkCapture() {
  if (!C || busy) return; busy = true;
  const report = sinkReport();   // the numbers now, the picture of the very next frame (a 20th of a second at most apart)
  const prev = rt.onRendered;
  rt.onRendered = (cv) => {
    rt.onRendered = prev || null; if (prev) prev(cv);
    let shot = null; try { shot = cv.toDataURL('image/png'); } catch (e) { shot = 'failed: ' + e.message; }
    const stamp = report.at.replace(/[-:]/g, '').replace('T', '-').slice(0, 15);
    const name = `hoist-sinking-${stamp}.json`;
    window.__lastSinkCapture = report;
    download(name, JSON.stringify({ ...report, screenshot: shot }));
    copy(JSON.stringify(report)).then((ok) => {
      busy = false;
      const d = report.deck;
      C.toast(`Dev: sinking capture saved to Downloads as ${name}${ok ? ' (and copied)' : ''}. Lowest deck point vs drawn sea: ${d.minClearDrawnGpuTwin.toFixed(2)}`, false, 6000);
    });
  };
}

export function initSinkCapture(ctx) {
  C = ctx;
  addEventListener('keydown', (e) => { if (e.code === 'F2' && !e.repeat) { e.preventDefault(); e.stopPropagation(); sinkCapture(); } }, true);
}
