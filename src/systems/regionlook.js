// Each region of the sea has its own light (2026-11-13, owner): sky, haze, water, sun, how far you see and how the sea runs.
// The look is laid over the dread palette (palette.js) before the time of day darkens it, so nights follow on their own.
// Between the seas lies neutral water with the plain sea and sky (layout.js, owner 2026-12-27), so sailing into a sea is seen: its
// colours come in over the last couple of hundred units and ease in over some seconds. The deep keeps its own horror (the
// regional colours fade as the dread rises, except the Drowned, whose grey is the deep's).
import * as THREE from 'three';
import { waterAtPos } from '../layout.js';
import { rt } from '../core/runtime.js';
import { smoothstep } from '../util.js';
import { setSeaChar } from '../seawater.js';

// the five looks (docs/proposals/REGIONS.md, the bolder prototype). Colours replace the palette's at full strength; numbers too.
const LOOKS = {
  crown:   { skyTop: '#1e5ad0', skyHorizon: '#eaf2ff', fog: '#e2ecff', deep: '#0a2f8a', shallow: '#3d8fe8', sun: '#ffffff', cloud: '#ffffff', tint: '#eef4ff', light: 1.05, sat: 1.15, fogNear: 120, fogFar: 460, waveMul: 0.85 },   // cold clear cobalt: you see far, and are seen
  free:    { skyTop: '#39a6d8', skyHorizon: '#ffd890', fog: '#ffe2a8', deep: '#009a84', shallow: '#8af5c0', sun: '#ffcc60', cloud: '#fff0d8', tint: '#fff0d0', light: 1.1, sat: 1.35, fogNear: 90, fogFar: 330, waveMul: 0.6 },     // a warm emerald lagoon under golden haze
  reef:    { skyTop: '#5c6c7e', skyHorizon: '#dde6e0', fog: '#cfdcd4', deep: '#0f6656', shallow: '#b4f6d8', sun: '#f4f8f0', cloud: '#b8c0c4', tint: '#f2fff8', light: 0.95, sat: 0.95, fogNear: 70, fogFar: 280, waveMul: 1.25 },  // jade shoal water, salt-grey sky, a hard chop
  lantern: { skyTop: '#4a3a30', skyHorizon: '#f0a860', fog: '#b8784a', deep: '#142424', shallow: '#3e5e48', sun: '#ff9a40', cloud: '#8a6a50', tint: '#ffd8a8', light: 0.85, sat: 1.0, fogNear: 35, fogFar: 200, waveMul: 0.9 },   // black water under amber smoke: a short view
  drowned: { skyTop: '#3e4450', skyHorizon: '#a0a6ac', fog: '#8c9298', deep: '#262e34', shallow: '#56646a', sun: '#e0e4e8', cloud: '#7a8088', tint: '#e6eef2', light: 0.8, sat: 0.4, fogNear: 60, fogFar: 260, waveMul: 0.45 },     // lead-grey, flat, low fog
};
const IDS = Object.keys(LOOKS), COLS = ['skyTop', 'skyHorizon', 'fog', 'deep', 'shallow', 'sun', 'cloud', 'tint'], NUMS = ['light', 'sat', 'fogNear', 'fogFar'];   // the waves are a multiplier on the sea's own (waveMul), so wind and weather still move them
for (const L of Object.values(LOOKS)) for (const c of COLS) L[c] = new THREE.Color(L[c]);

export const OPEN_SWELL = 0.45;   // the neutral water between the seas runs this much higher (owner, 2026-12-27: "big waves")
const SAMPLE = 70;     // the spatial blend: the water is sampled this far apart round the ship (a gradient about 250 wide)
const TAU = 9;         // the blend eases toward where you are with this time constant (seconds)
const cur = { w: Object.fromEntries(IDS.map((id) => [id, 0])), open: 0, at: null };
const mix = { c: Object.fromEntries(COLS.map((c) => [c, new THREE.Color()])), n: {} };

/** what the sea around (x, z) looks like right now: weights per region (sum <= 1; the rest is plain sea) */
function target(x, z, seed) {
  const w = Object.fromEntries(IDS.map((id) => [id, 0])); let tot = 0, open = 0;
  // the water round the spot: home and the open water between the seas count as plain sea, so a sea's colours come in at its edge
  for (let j = -2; j <= 2; j++) for (let i = -2; i <= 2; i++) {
    const k = Math.exp(-(i * i + j * j) / 4), at = waterAtPos(x + i * SAMPLE, z + j * SAMPLE);
    tot += k; if (at in w) w[at] += k; else if (at === 'open') open += k;
  }
  for (const id of IDS) w[id] /= tot;
  return { w, open: open / tot };
}

/** lay the region's look over `stage` (palette.js sampleStage) in place. Call once a frame, before the time of day is applied. */
export function regionLook(stage, pos, dt, dread, seed) {
  const t = target(pos.x, pos.z, seed);
  const jump = !cur.at || Math.hypot(pos.x - cur.at.x, pos.z - cur.at.z) > 300;   // a new voyage, a load, a teleport: start where you are
  const a = jump ? 1 : 1 - Math.exp(-Math.min(dt, 0.5) / TAU);
  for (const id of IDS) cur.w[id] += (t.w[id] - cur.w[id]) * a;
  cur.open += (t.open - cur.open) * a;
  // the big waves between the seas: in the one wave height, so hulls ride what is drawn. rt.openSwell lets the Gull's speed and her deck
  // cargo take them as the ordinary sea (ship.js, seacraft.js): they are to be seen, not paid for
  rt.openSwell = 1 + OPEN_SWELL * cur.open;
  stage.wave *= rt.openSwell;
  cur.at = { x: pos.x, z: pos.z };
  // the regions' colours give way to the dread palette in the deep (dread 0.5 to 0.85); the Drowned's grey belongs to the deep and stays
  const fade = 1 - smoothstep(0.5, 0.85, dread);   // the mid sea keeps its colours; the deep takes them
  const sw = {};   // the region's water (seawater.js), faded like the colours
  let k = 0, wm = 0; for (const c of COLS) mix.c[c].setRGB(0, 0, 0); for (const n of NUMS) mix.n[n] = 0;
  for (const id of IDS) {
    const f = cur.w[id] * (id === 'drowned' ? 1 : fade); if (f < 1e-4) continue;
    const L = LOOKS[id]; k += f; sw[id] = f;
    for (const c of COLS) mix.c[c].r += L[c].r * f, mix.c[c].g += L[c].g * f, mix.c[c].b += L[c].b * f;
    for (const n of NUMS) mix.n[n] += L[n] * f;
    wm += L.waveMul * f;
  }
  setSeaChar(sw);
  if (k < 1e-4) return 0;
  const inv = 1 / k, K = Math.min(1, k);
  for (const c of COLS) stage[c].lerp(mix.c[c].multiplyScalar(inv), K);
  for (const n of NUMS) stage[n] += (mix.n[n] * inv - stage[n]) * K;
  stage.wave *= 1 + (wm * inv - 1) * K;   // Reef 1.25x the sea's own chop, the Cays 0.6x... (2026-11-13: a fixed height made the Reef look like the deep)
  return K;
}
/** the current blend, for tests: { crown: 0.8, free: 0.1, ... } */
export const regionWeights = () => ({ ...cur.w });
