import * as THREE from 'three';
import { psxMaterial, U } from './psx.js';
import { GLSL_CALM, GLSL_SEA_HEAD, GLSL_SEA_BODY, shoreCalm } from './seawater.js';
import { params } from './core/config.js';

const CELL = 5, SEG = 150, SIZE = CELL * SEG;

// THE SEA. Two looks that blend into each other, never switch:
//  - the toon swell (calm, bright, faceted), and
//  - the dark rollers (long steep swells, inky water, foam streaks), which the sea slowly grows into with distance, dread and storms (WATER.rough, 0..1, eased in main.js over about 25 seconds).
// Near any island the water turns lighter and shallower (WATER.isl, the nearest twelve islands) and the swell flattens a little. Same formulas on the CPU (ship, fauna) and the GPU.
export const WATER = { rough: 0, isl: [], mega: null, hole: null, pit: null };   // hole: the Edge's hole { x, z, r, k } (systems/edge.js)   // isl: [[x, z, radius], ...]; mega: the near monumental place's calm box (systems/megaliths.js)
/** 1 in the open .. k inside the near monumental place's box, over 60 units (the same on the GPU: megaCalmF) */
export function megaCalm(x, z) { const M = WATER.mega; if (!M) return 1; const d = Math.max(Math.abs(x - M.x) - M.hx, Math.abs(z - M.z) - M.hz); return 1 + (M.k - 1) * (1 - sstep(0, 60, d)); }
/** 1 in the open .. nearly flat at the Edge's rim, over 160 units: the sea lies down as it runs into the hole (GPU: holeCalmF) */
export function holeCalm(x, z) { const H = WATER.hole; if (!H) return 1; return 1 - 0.92 * H.k * (1 - sstep(0, 160, Math.hypot(x - H.x, z - H.z) - H.r)); }
/** flat inside a black pool ({x, z, r}), easing up to the sea's own height over 8 units outside it (GPU: pitCalmF) */
export function pitCalm(x, z) { const P = WATER.pit; return P ? 0.06 + 0.94 * sstep(0, 8, Math.hypot(x - P.x, z - P.z) - P.r) : 1; }
export const NISL = 20;   // the nearest islands and shallow shelves (systems/shallows.js)
const W = 1.2566371, WR = 0.9;           // swell speed, roller speed (rad/s; rollers were 0.628: a 20 s storm period, now about 14 s like a real gale sea)
/** How much longer the main swell and roller trains are than before (style and realism audit, 2026-12-15): at the same pace a longer wave runs
 *  faster and stands less steep, as real water does (fair sea rms slope about 16 deg before). Heights are unchanged. GPU twin below. */
export const SEA_LONG = 0.7;
/** the short chop on the fair swell, which the open sea's height multiplier made as steep as breakers (was 1) */
export const CHOP = 0.7;
const sstep = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
/** 0 in open water .. 1 right at an island's shore */
export function shoreAt(x, z) {
  let s = 0;
  for (const [ix, iz, r] of WATER.isl) s = Math.max(s, 1 - sstep(0, 40, Math.hypot(x - ix, z - iz) - Math.abs(r) * 1.1));   // (negative: a sandbank)
  return s;
}
/** wave size by how far land is: low and gentle by islands and harbours (0.35), normal ~120 out, big in the open sea (1.7, 260+ from any land) */
/** How much taller the open sea rises and falls than before (1 = the old height). Near land it stays as it was, so piers and shores keep their levels. */
export const OPEN_SEA = 2.0;
/** the swell is eased above this height (units): a storm in the far sea still rolls but cannot bury a ship in a 30-unit trough */
export const SWELL_CAP = 9;
export function seaScale(x, z) {
  let near = 0;
  for (const [ix, iz, r] of WATER.isl) near = Math.max(near, 1 - sstep(15, 260, Math.hypot(x - ix, z - iz) - Math.abs(r) * 1.1));
  return 0.35 + 1.35 * OPEN_SEA * (1 - near);
}
// the looks the water can take (uOcean); 0 is the original toon facets. Chosen in the pause menu (Ocean) or ?ocean=1..4
export const OCEAN_STYLES = ['Toon facets', 'Soft swell', 'Painted bands', 'Wind chop', 'Deep sheen', 'Chop facets'];   // 5: mostly wind chop over a little of the toon facets (the default)
// Real water is never regular: waves of many directions and unrelated speeds, travelling in groups (the envelope), their crests bent a little by a slow warp of the surface.
const wsin = Math.sin;
/** How fast the swell runs: the old pace (1.0) made crests of different directions slide back and forth, which tired the eyes
 *  and felt like sailing sideways. The same factor is used by the GPU and the CPU twin so the ship still rides what you see. */
export const SWELL_SPEED = 0.5;
export function waveHeight(x, z, t, amp = 1) {
  t *= SWELL_SPEED;
  const r = WATER.rough, k = 1.2 + 1.0 * r;                                           // the warp bends the crests more as the sea gets rough
  // a second, shorter warp makes the crests meander instead of running dead straight
  const k2 = 1.1 + 0.6 * r;
  const px = x + k * wsin(0.07 * z + 0.31 * t) + k2 * wsin(0.19 * z + 0.13 * x + 0.41 * t + 1.0), pz = z + k * wsin(0.06 * x - 0.27 * t + 2.0) + k2 * wsin(0.17 * x - 0.11 * z - 0.36 * t + 4.0);
  // patches: each wave train is taller in some stretches and lower in others (about 30 units across), so neighbouring crests differ and no line of waves is the same all along
  // (each varies mostly ALONG its own crests: pa along the first train's crest line, pb the second's, pc the third's)
  const pa = 0.85 + 0.5 * wsin(-0.058 * x + 0.088 * z + 0.11 * t + 0.7) + 0.2 * wsin(0.05 * x + 0.04 * z - 0.09 * t + 2.1);
  const pb = 0.85 + 0.5 * wsin(0.088 * x + 0.058 * z - 0.13 * t + 3.3) + 0.2 * wsin(0.03 * x - 0.06 * z + 0.08 * t + 5.0);
  const pc = 0.85 + 0.5 * wsin(0.066 * x + 0.088 * z + 0.10 * t + 1.9) + 0.2 * wsin(-0.05 * x + 0.04 * z - 0.12 * t + 0.2);
  const L = SEA_LONG, sw = 0.30 * pa * wsin(L * (0.30 * px + 0.20 * pz) + W * t) + 0.18 * pb * wsin(L * (-0.25 * px + 0.38 * pz) + 2 * W * t) + CHOP * (0.07 * pc * wsin(0.8 * px - 0.6 * pz + 3 * W * t) + 0.05 * wsin(1.6 * px + 1.2 * pz + 4 * W * t));
  const E = 1 - (0.2 + 0.4 * r) * (0.5 - 0.5 * wsin(0.021 * x - 0.017 * z + 0.21 * t + 1) * wsin(0.013 * x + 0.019 * z - 0.17 * t));   // sets of bigger and smaller waves
  let h = 0;
  if (r > 0.001) {
    h = 0.41 * pa * wsin(L * (0.20 * px + 0.13 * pz) + WR * t) + 0.285 * pb * wsin(L * (-0.17 * px + 0.24 * pz) + WR * t + 1.3) + CHOP * (0.15 * pc * wsin(0.45 * px - 0.30 * pz + 2 * WR * t + 0.4) + 0.105 * pb * wsin(0.31 * px + 0.52 * pz + 1.32 * WR * t + 2.1)
      + 0.075 * pa * wsin(-0.62 * px + 0.18 * pz + 2.7 * WR * t + 4.0) + 0.05 * pc * wsin(0.9 * px + 0.7 * pz + 3.3 * WR * t + 5.2)) + 0.2 * wsin(0.083 * px - 0.11 * pz + 0.65 * WR * t + 0.7);
    h *= E; h += 0.28 * h * Math.abs(h);
  }
  // sets: a slow travelling pattern of bigger and smaller waves (about 0.5x to 1.45x), so even a calm sea is never even
  const G = (0.5 + 0.5 * wsin(0.031 * x + 0.017 * z - 0.45 * t)) * (0.6 + 0.4 * wsin(0.013 * x - 0.021 * z + 0.3 * t + 2.0));
  const big = 0.22 * wsin(L * (0.11 * px + 0.07 * pz) + 0.6 * W * t) * G;   // a longer swell that rolls through with the big sets
  const H = amp * ((sw + big) * (1 - r) * (0.5 + 0.95 * G) + h * r) * seaScale(x, z) * shoreCalm(shoreAt(x, z)) * megaCalm(x, z) * holeCalm(x, z) * pitCalm(x, z);   // the swell lies down by a shore (seawater.js)
  return H / Math.sqrt(1 + (H / SWELL_CAP) * (H / SWELL_CAP));   // the very biggest swells are eased (never above about 9), calm and middle seas are untouched
}

/** the sea as it is DRAWN: the ocean mesh is a grid of CELL-unit squares, each cut into two triangles (b-d diagonal, as THREE.PlaneGeometry
 *  makes them), with waveHeight at the corners. Between corners the drawn surface is flat, so in a trough it lies above the true water
 *  and a hull that floats on waveHeight alone could still look sunk (2026-12-11). Used by float.js to keep the deck out of what you see. */
export function drawnWaveHeight(x, z, t, amp = 1) {
  const fx = x / CELL, fz = z / CELL, ix = Math.floor(fx), iz = Math.floor(fz), u = fx - ix, v = fz - iz, X = ix * CELL, Z = iz * CELL;
  const hb = waveHeight(X, Z + CELL, t, amp), hd = waveHeight(X + CELL, Z, t, amp);
  if (u + v <= 1) { const ha = waveHeight(X, Z, t, amp); return ha + u * (hd - ha) + v * (hb - ha); }
  const hc = waveHeight(X + CELL, Z + CELL, t, amp); return hc + (1 - u) * (hb - hc) + (1 - v) * (hd - hc);
}

// FOAM (docs/proposals/LEAD_SPEC.md 3): the textures and what the fragment shader makes of them; src/seafoam.js writes them.
// `?foam=0` leaves every line of it out of the shader, so the sea is drawn exactly as before.
export const FOAM_ON = params.get('foam') !== '0';
/** the foam window: FOAM_N x FOAM_N texels, 1 unit each, a byte of strength; its corner in the world is uFoamWin.xy */
export const FOAM_N = 128;
/** the shore outline: a row per uIsl entry, SHORE_A radii round it, a byte each = radius / SHORE_MAX */
export const SHORE_A = 64, SHORE_MAX = 96;
export const foamData = new Uint8Array(FOAM_N * FOAM_N), shoreData = new Uint8Array(SHORE_A * NISL);
export const foamTex = new THREE.DataTexture(foamData, FOAM_N, FOAM_N, THREE.RedFormat);   // (nearest, no mipmaps: DataTexture's own settings)
export const shoreTex = new THREE.DataTexture(shoreData, SHORE_A, NISL, THREE.RedFormat);
shoreTex.wrapS = THREE.RepeatWrapping; shoreTex.magFilter = shoreTex.minFilter = THREE.LinearFilter;   // smooth round the circle; each row is read at its own centre
foamTex.needsUpdate = shoreTex.needsUpdate = true;
U.uFoam = { value: foamTex }; U.uFoamShore = { value: shoreTex };
U.uFoamWin = { value: new THREE.Vector4(-1e6, -1e6, 0, 0) };   // x, z: the window's corner; z: how far the foam has gone to bone (0..1)
// the foam's colour: white as the surf has always been, bone (#ecd69c a third of the way to grey) in the Dim and the Lid
const FOAM_COL = 'mix(vec3(0.94, 0.97, 0.96), vec3(0.83, 0.78, 0.63), uFoamWin.z) * (0.35 + 0.65 * uLight)';

// near land, the islands' loop: the same, and it remembers the nearest island (for its outline) and the nearest sandbank
const GLSL_NEAR_OLD = `for (int i = 0; i < ${NISL}; i++) { vec3 I = uIsl[i]; float e = isd(vWP.xz, I); sd = min(sd, e); if (I.z >= 0.0) sdI = min(sdI, e); }`;
const GLSL_NEAR_FOAM = `float fmRow = -1.0, fmSand = 1e4; vec2 fmQ = vec2(0.0);
          for (int i = 0; i < ${NISL}; i++) { vec3 I = uIsl[i]; float e = isd(vWP.xz, I); sd = min(sd, e); if (I.z >= 0.0) { if (e < sdI) { sdI = e; fmRow = float(i); fmQ = vWP.xz - I.xy; } } else fmSand = min(fmSand, e); }`;
// the surf follows the coast: the circle distance is swapped for the distance to the true shore at this angle
const GLSL_SURF_HEAD = `if (fmRow >= 0.0) {
              float fmR = texture2D(uFoamShore, vec2(atan(fmQ.y, fmQ.x) / 6.2831853, (fmRow + 0.5) / ${NISL.toFixed(1)})).r * ${SHORE_MAX.toFixed(1)};
              if (fmR > 0.0) { sdI = length(fmQ) - fmR; fmLand = step(0.0, sdI); }
            }
            float fmMurk = 1.0 - smoothstep(0.0, 90.0, length(vWP.xz - uMurk.xy) - uMurk.z);
            `;
// the churned water: the foam window, in three dithered steps, never on land, in the black pool, the hut's murk or the still water
const GLSL_WINDOW = `{
            vec2 fmP = vWP.xz - uFoamWin.xy;
            float fmV = texture2D(uFoam, fmP / ${FOAM_N.toFixed(1)}).r;   // (outside the window the texture's edge is read, which is always empty)
            fmV *= 1.0 - smoothstep(${(FOAM_N / 2 - 14).toFixed(1)}, ${(FOAM_N / 2 - 2).toFixed(1)}, length(fmP - ${(FOAM_N / 2).toFixed(1)}));   // thins out toward the rim, so the window has no square edge
            float fmStill = (1.0 - uMega2.x) * (1.0 - smoothstep(0.0, 60.0, megaBoxD(vWP.xz)));
            fmV *= fmLand * (1.0 - clamp(mk * 4.0, 0.0, 1.0)) * (1.0 - clamp(fmStill * 4.0, 0.0, 1.0)) * (1.0 - uPit.w * (1.0 - step(uPit.z + 6.0, length(vWP.xz - uPit.xy))));
            float fmStep = floor(fmV * 3.0 + bay4(gl_FragCoord.xy)) / 3.0;
            outc = mix(outc, ${FOAM_COL}, fmStep * 0.85);
          }
          `;

const GLSL_SHORE = /* glsl */`
uniform vec3 uIsl[${NISL}]; uniform float uRough; uniform vec3 uSkyHor;
// a negative radius is a sandbank under the water (systems/shallows.js): its edge wanders (no drawn circle), and it has no surf
float isd(vec2 p, vec3 I){ vec2 q = p - I.xy; float d = length(q) - abs(I.z) * 1.1; if (I.z < 0.0) { float a = atan(q.y, q.x); d += (sin(a * 3.0 + I.x * 0.1) * 0.2 + sin(a * 7.0 + I.y * 0.13) * 0.11) * abs(I.z); } return d; }
float shoreF(vec2 p){ float s = 0.0; for (int i = 0; i < ${NISL}; i++) { s = max(s, 1.0 - smoothstep(0.0, 40.0, isd(p, uIsl[i]))); } return s; }
float landNear(vec2 p){ float s = 0.0; for (int i = 0; i < ${NISL}; i++) { s = max(s, 1.0 - smoothstep(15.0, 260.0, isd(p, uIsl[i]))); } return s; }`;
const GLSL_WAVEFN = /* glsl */`
uniform float uTime; uniform float uWave; uniform vec4 uMega; uniform vec4 uMega2; uniform vec4 uHole; uniform vec4 uPit;
float pitCalmF(vec2 p){ return mix(1.0, 0.06 + 0.94 * smoothstep(0.0, 8.0, length(p - uPit.xy) - uPit.z), uPit.w); }
float holeCalmF(vec2 p){ return 1.0 - 0.92 * uHole.w * (1.0 - smoothstep(0.0, 160.0, length(p - uHole.xy) - uHole.z)); }
float megaBoxD(vec2 p){ return max(abs(p.x - uMega.x) - uMega.z, abs(p.y - uMega.y) - uMega.w); }
float megaCalmF(vec2 p){ return mix(1.0, uMega2.x, 1.0 - smoothstep(0.0, 60.0, megaBoxD(p))); }
${GLSL_SHORE}
${GLSL_CALM}
const float WS = 1.2566371; const float WRL = ${WR.toFixed(4)}; const float SL = ${SEA_LONG.toFixed(3)}; const float CH = ${CHOP.toFixed(3)};
float waveH(vec2 p){
  float t = uTime * ${SWELL_SPEED.toFixed(2)};
  float k = 1.2 + 1.0 * uRough;
  float k2 = 1.1 + 0.6 * uRough;
  vec2 q = p + k * vec2(sin(0.07 * p.y + 0.31 * t), sin(0.06 * p.x - 0.27 * t + 2.0)) + k2 * vec2(sin(0.19 * p.y + 0.13 * p.x + 0.41 * t + 1.0), sin(0.17 * p.x - 0.11 * p.y - 0.36 * t + 4.0));
  float pa = 0.85 + 0.5 * sin(-0.058 * p.x + 0.088 * p.y + 0.11 * t + 0.7) + 0.2 * sin(0.05 * p.x + 0.04 * p.y - 0.09 * t + 2.1);
  float pb = 0.85 + 0.5 * sin(0.088 * p.x + 0.058 * p.y - 0.13 * t + 3.3) + 0.2 * sin(0.03 * p.x - 0.06 * p.y + 0.08 * t + 5.0);
  float pc = 0.85 + 0.5 * sin(0.066 * p.x + 0.088 * p.y + 0.10 * t + 1.9) + 0.2 * sin(-0.05 * p.x + 0.04 * p.y - 0.12 * t + 0.2);
  float sw = 0.30 * pa * sin(SL * (0.30 * q.x + 0.20 * q.y) + WS * t) + 0.18 * pb * sin(SL * (-0.25 * q.x + 0.38 * q.y) + 2.0 * WS * t) + CH * (0.07 * pc * sin(0.8 * q.x - 0.6 * q.y + 3.0 * WS * t) + 0.05 * sin(1.6 * q.x + 1.2 * q.y + 4.0 * WS * t));
  float E = 1.0 - (0.2 + 0.4 * uRough) * (0.5 - 0.5 * sin(0.021 * p.x - 0.017 * p.y + 0.21 * t + 1.0) * sin(0.013 * p.x + 0.019 * p.y - 0.17 * t));
  float h = 0.0;
  if (uRough > 0.001) {
    h = 0.41 * pa * sin(SL * (0.20 * q.x + 0.13 * q.y) + WRL * t) + 0.285 * pb * sin(SL * (-0.17 * q.x + 0.24 * q.y) + WRL * t + 1.3) + CH * (0.15 * pc * sin(0.45 * q.x - 0.30 * q.y + 2.0 * WRL * t + 0.4) + 0.105 * pb * sin(0.31 * q.x + 0.52 * q.y + 1.32 * WRL * t + 2.1)
      + 0.075 * pa * sin(-0.62 * q.x + 0.18 * q.y + 2.7 * WRL * t + 4.0) + 0.05 * pc * sin(0.9 * q.x + 0.7 * q.y + 3.3 * WRL * t + 5.2)) + 0.2 * sin(0.083 * q.x - 0.11 * q.y + 0.65 * WRL * t + 0.7);
    h *= E; h += 0.28 * h * abs(h);
  }
  float G = (0.5 + 0.5 * sin(0.031 * p.x + 0.017 * p.y - 0.45 * t)) * (0.6 + 0.4 * sin(0.013 * p.x - 0.021 * p.y + 0.3 * t + 2.0));   // sets of bigger and smaller waves
  float big = 0.22 * sin(SL * (0.11 * q.x + 0.07 * q.y) + 0.6 * WS * t) * G;
  float Hh = uWave * (mix((sw + big) * (0.5 + 0.95 * G), h, uRough)) * (0.35 + 1.35 * ${OPEN_SEA.toFixed(2)} * (1.0 - landNear(p))) * shoreCalmF(p) * megaCalmF(p) * holeCalmF(p) * pitCalmF(p);   // low by land, big in the open sea, lying down by a shore
  return Hh * inversesqrt(1.0 + (Hh / ${SWELL_CAP.toFixed(1)}) * (Hh / ${SWELL_CAP.toFixed(1)}));   // the very biggest swells are eased (same as the CPU)
}`;
const GLSL_WAVE = GLSL_WAVEFN + '\nvarying vec3 vWP;';

export class Ocean {
  constructor() {
    const geo = new THREE.PlaneGeometry(SIZE, SIZE, SEG, SEG);
    geo.rotateX(-Math.PI / 2);
    const count = geo.attributes.position.count;
    geo.setAttribute('color', new THREE.Float32BufferAttribute(new Float32Array(count * 3).fill(1), 3));
    this.material = psxMaterial({
      vertexColors: true, key: 'O',
      vertex: {
        head: GLSL_WAVE,
        begin: `vec4 wp0 = modelMatrix * vec4(position, 1.0);
                float wh = waveH(wp0.xz);
                vec3 transformed = vec3(position.x, position.y + wh, position.z);
                vWP = wp0.xyz + vec3(0.0, wh, 0.0);`,
      },
      fragmentColor: {
        head: `varying vec3 vWP; uniform float uMoonPath; uniform vec3 uDeep; uniform vec3 uShallow; uniform vec3 uSunDir; uniform vec3 uSunColor; uniform vec3 uMurk; uniform vec4 uCut; uniform float uCutK; uniform float uOcean; uniform vec2 uWindDir; uniform vec4 uGust[4]; uniform float uRain;${FOAM_ON ? ' uniform sampler2D uFoam; uniform sampler2D uFoamShore; uniform vec4 uFoamWin;' : ''}
          ${GLSL_WAVEFN}
          float bay2(vec2 a) { a = floor(a); return fract(dot(a, vec2(0.5, a.y * 0.75))); }
          float bay4(vec2 a) { return bay2(0.5 * a) * 0.25 + bay2(a); }   // ordered dither, so smooth light still reads as pixels
          float rnd(vec2 q) { return fract(sin(dot(q, vec2(12.9898, 78.233))) * 43758.5453); }
          float vn(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f); return mix(mix(rnd(i), rnd(i + vec2(1.0, 0.0)), f.x), mix(rnd(i + vec2(0.0, 1.0)), rnd(i + vec2(1.0, 1.0)), f.x), f.y); }
          ${GLSL_SEA_HEAD}`,
        body: `
          if (uCut.z > 0.0 && abs(vWP.x - uCut.x) < uCut.z && abs(vWP.z - uCut.y) < uCut.w && bay4(gl_FragCoord.xy) < uCutK) discard;   // water drawn by a place itself (systems/arch.js, picture.js: all of it, or a dithered share)
          vec3 fn = normalize(cross(dFdx(vWP), dFdy(vWP)));
          if (fn.y < 0.0) fn = -fn;
          float crest = clamp(vWP.y / (0.9 * max(uWave, 0.5) * ${OPEN_SEA.toFixed(2)}) + 0.5, 0.0, 1.0);
          float lit = dot(fn, uSunDir);
          float shore = shoreF(vWP.xz);
          // calm: toon facets, three flat tones by how a facet faces the sun, small foam caps, glints
          // the three tones are read against flat water (so a low sun does not flip whole swell faces) and dithered across a band, never a
          // hard line: on the big open-sea swell a hard step drew straight-edged sheets with corners where two swells crossed (owner 2026-11-18)
          float flatLit = max(uSunDir.y, 0.0), litR = 0.83 + (lit - flatLit) * mix(0.35, 1.0, flatLit);
          float tq = bay4(gl_FragCoord.xy) * 0.8 - 0.5;
          float tone = mix(0.28, mix(0.62, 1.0, step(0.5, clamp((litR - 0.88) / 0.06 + 0.5 + tq, 0.0, 1.0))), step(0.5, clamp((litR - 0.78) / 0.06 + 0.5 + tq, 0.0, 1.0)));
          tone = mix(tone, max(tone, 0.55), shore * 0.7);                                  // the shallows lose their dark facets
          vec3 calm = mix(uDeep * 0.62, uShallow * 0.92, tone) * (0.68 + 0.4 * crest);
          vec2 blk = floor(vWP.xz * 1.7);
          float cap = step(0.88 - 0.12 * (vn(vWP.xz * 0.35 + vec2(uTime * 0.09, uTime * 0.05)) - 0.5) * 2.0, crest) * step(0.4, rnd(blk));
          // the sun's (moon's) path on the water: a soft band toward the light; inside it single cells twinkle in place on their own clock,
          // so the sparkle does not race across the sea when the ship (and camera) moves
          float path = smoothstep(0.93, 0.99, dot(reflect(-uSunDir, vec3(0.0, 1.0, 0.0)), normalize(cameraPosition - vWP)));
          float glint = path * step(0.94, rnd(blk + floor(uTime * 0.8 + rnd(blk) * 4.0)));
          // the moon's road (owner, 2026-11-28: the night sea read as black): at night a soft dithered band of silver toward the moon,
          // wider than the sun's, so the ship and the swell keep a shape against it
          float road = smoothstep(0.82, 0.97, dot(reflect(-uSunDir, vec3(0.0, 1.0, 0.0)), normalize(cameraPosition - vWP))) * uMoonPath;
          road *= step(0.45, rnd(blk + floor(uTime * 0.5 + rnd(blk) * 3.0)) + road * 0.4);
          vec3 outA = mix(calm, vec3(0.95, 0.98, 0.95), cap * 0.85) * uLight + glint * uSunColor + road * vec3(0.34, 0.4, 0.55);
          // unruly: dark rollers, steep faces, foam streaks blown along the crests
          float dfR = floor((0.45 + 0.35 * max(lit, 0.0)) * 5.0 + 0.5) / 5.0;
          vec3 rb = mix(uDeep * vec3(0.42, 0.55, 0.68), uShallow * vec3(0.55, 0.68, 0.7), crest * 0.7) * dfR;
          rb = mix(rb, uDeep * 0.12, (1.0 - crest) * 0.5);
          // foam: irregular patches that follow the crests, torn into ragged edges by two scales of drifting noise (no grid)
          vec2 fp = floor(vWP.xz * 1.3) / 1.3;
          float fn1 = vn(fp * 0.16 + vec2(uTime * 0.11, -uTime * 0.07)), fn2 = vn(fp * 0.5 + vec2(-uTime * 0.23, uTime * 0.15)), fn3 = rnd(floor(vWP.xz * 2.6));
          float tear = fn1 * 0.55 + fn2 * 0.35 + fn3 * 0.18;
          float streak = step(0.92 - 0.14 * (tear - 0.5) * 2.0, crest + 0.06 * (fn2 - 0.5)) * step(0.35, fn1) + step(0.985, crest) * step(0.45, fn2);
          vec3 outB = mix(rb, vec3(0.82, 0.88, 0.86), clamp(streak, 0.0, 1.0) * 0.7) * uLight;
          vec3 outc = mix(outA, outB, uRough * (1.0 - 0.6 * shore));                        // gradual: the roughness itself eases in over time and distance
          if (uOcean > 0.5) {
            // the other looks: the same waves, lit with smooth normals (no flat triangles), dithered into a few tones so they stay pixel art
            float e = 0.7;
            vec3 sn = normalize(vec3(-(waveH(vWP.xz + vec2(e, 0.0)) - waveH(vWP.xz - vec2(e, 0.0))) / (2.0 * e), 1.0, -(waveH(vWP.xz + vec2(0.0, e)) - waveH(vWP.xz - vec2(0.0, e))) / (2.0 * e)));
            vec3 V = normalize(cameraPosition - vWP);
            float open = 1.0 - landNear(vWP.xz), d = bay4(gl_FragCoord.xy);
            float cr = clamp(vWP.y / (1.1 * max(uWave, 0.5) * ${OPEN_SEA.toFixed(2)}) + 0.5, 0.0, 1.0);
            vec3 S; vec3 cn = sn;
            bool chop = (uOcean > 2.5 && uOcean < 3.5) || uOcean > 4.5;
            if (uOcean < 1.5) {
              // 1 SOFT SWELL: gentle light over the swell in five dithered tones, darker troughs, lace foam on the highest crests
              float l = clamp(dot(sn, uSunDir) * 0.55 - 0.12 + cr * 0.5, 0.0, 1.0);
              float q = floor(l * 4.0 + d) / 4.0;
              S = mix(uDeep * 0.58, uShallow * 0.92, q * 0.85);
              float lace = step(0.86 - 0.1 * open, cr) * step(0.5, vn(vWP.xz * 0.5 + vec2(uTime * 0.12, -uTime * 0.08)) + d * 0.3);
              S = mix(S, vec3(0.93, 0.97, 0.96), lace * 0.75);
            } else if (uOcean < 2.5) {
              // 2 PAINTED BANDS: the sea painted in height bands like a sea chart, thin pale contour lines riding the waves
              float c = waveH(vWP.xz) / max(uWave * 0.45, 0.2) + 0.6 * vn(vWP.xz * 0.04 + vec2(uTime * 0.02, 0.0));   // the true height per pixel: smooth contours, no triangles
              float b = clamp(floor(c * 1.5 + 1.5), 0.0, 4.0) / 4.0;
              S = mix(uDeep * 0.6, uShallow * 0.9, b * 0.8);
              float line = 1.0 - smoothstep(0.0, 0.07, abs(fract(c * 1.5) - 0.5) - 0.42);
              S = mix(S, mix(uShallow, vec3(1.0), 0.6), line * 0.45 * (0.4 + 0.6 * open));
              S *= 0.9 + 0.2 * clamp(dot(sn, uSunDir), 0.0, 1.0);
            } else if (chop) {
              // 3 WIND CHOP: a smooth base swell with a small, fast chop on top (stronger out at sea), sparkles and whitecap flecks
              // 5 CHOP FACETS: the same, laid 70/30 over the original toon facets so the sea keeps a little of its faceted shape
              vec2 cp = vWP.xz * 1.1 + uWindDir * uTime * 0.45;
              float n0 = vn(cp), nx = vn(cp + vec2(0.35, 0.0)), nz = vn(cp + vec2(0.0, 0.35));
              cn = normalize(sn + vec3(n0 - nx, 0.0, n0 - nz) * (0.4 + 0.8 * open));
              float l = clamp(dot(cn, uSunDir) * 0.65 - 0.02 + (cr - 0.5) * 0.9 * open, 0.0, 1.0);   // crests catch the light, troughs sink into shade
              S = mix(uDeep * 0.6, uShallow * 0.88, floor(l * 3.0 + d) / 3.0 * 0.8);
              float spec = pow(max(dot(reflect(-uSunDir, cn), V), 0.0), 40.0);
              S += uSunColor * step(0.82, spec) * step(0.9, rnd(floor(vWP.xz * 1.7) + floor(uTime * 0.7))) * 0.8 + glint * uSunColor * 0.4;   // twinkles in place
              S = mix(S, vec3(0.78, 0.95, 0.95), smoothstep(0.6, 0.92, cr) * 0.3 * open);   // a pale lip on the crests, so each swell reads against the trough
              float fleck = step(0.93 - 0.06 * open, vn(vWP.xz * 0.9 + uWindDir * uTime * 0.25)) * step(0.55, cr) * open;
              S = mix(S, vec3(0.95), fleck * 0.85);
              if (uOcean > 4.5) S = mix(mix(calm, vec3(0.95, 0.98, 0.95), cap * 0.85), S, 0.7);
            } else {
              // 4 DEEP SHEEN: dark clear body, the sky's sheen on the faces you see at a slant, long foam streaks drawn out by the wind
              float fres = pow(1.0 - max(dot(sn, V), 0.0), 3.0);
              vec3 body = mix(uDeep * 0.42, uShallow * 0.62, clamp(cr * 0.55 + dot(sn, uSunDir) * 0.2, 0.0, 1.0));
              vec3 sky = mix(uShallow, vec3(0.85, 0.93, 1.0), 0.5);
              S = mix(body, sky, floor(clamp(fres * 1.5, 0.0, 1.0) * 4.0 + d) / 4.0 * 0.6);
              vec2 wd = uWindDir, wp = vec2(-wd.y, wd.x);
              float st = vn(vec2(dot(vWP.xz, wd) * 0.05 - uTime * 0.25, dot(vWP.xz, wp) * 0.9));
              S = mix(S, vec3(0.9, 0.95, 0.95), step(0.82 - 0.08 * open, st) * step(0.45, cr) * 0.6);
            }
            S = S * uLight + glint * uSunColor * 0.6;
            vec3 outR = outB;
            if (chop) {   // the dark rollers get the same chop, so a rough sea matches the calm one
              float lr = clamp(dot(cn, uSunDir) * 0.6 + 0.25, 0.0, 1.0);
              vec3 rc = mix(uDeep * vec3(0.42, 0.55, 0.68), uShallow * vec3(0.55, 0.68, 0.7), cr * 0.7) * (floor(lr * 4.0 + d) / 4.0 * 0.7 + 0.3);
              rc = mix(rc, uDeep * 0.2, (1.0 - cr) * 0.3);
              vec3 rch = mix(rc, vec3(0.82, 0.88, 0.86), clamp(streak, 0.0, 1.0) * 0.7) * uLight;
              outR = uOcean > 4.5 ? mix(outB, rch, 0.7) : rch;
            }
            outc = mix(S, outR, uRough * (1.0 - 0.6 * shore));
          }
          // the sea's own character: smooth by the islands, patches, current lines, the region's water (seawater.js)
          ${GLSL_SEA_BODY}
          // near land: lighter, shallower, more turquoise (the same flat banded look)
          vec3 shallowTint = mix(uShallow * 1.08, vec3(0.58, 0.86, 0.96), 0.4) * uLight;   // toward blue (owner, 2026-11-26: the shallows read too green)
          float band = uSeaOn > 0.5 ? floor(shore * 16.0 + bay4(gl_FragCoord.xy)) / 16.0 : floor(shore * 4.0 + 0.5) / 4.0;   // the new sea: a fine dithered gradient, no hard rings
          outc = mix(outc, shallowTint, band * (uSeaOn > 0.5 ? 0.7 : 0.6));
          // ---- near land: the seabed shows through the shallows, fish shadows drift over it, and waves roll in and break on the shore
          float sd = 1e4;
          float sdI = 1e4;   // the islands alone: only a real shore has surf
          ${FOAM_ON ? 'float fmLand = 1.0; ' + GLSL_NEAR_FOAM : GLSL_NEAR_OLD}
          float dz = bay4(gl_FragCoord.xy);
          if (sd < 45.0) {
            float clear = (1.0 - smoothstep(2.0, 38.0, sd)) * (0.35 + 0.65 * uLight);
            // the seabed: pale sand in ripples, darker rocks and weed in patches, dithered so it reads as pixels
            vec2 sp2 = vWP.xz;
            float rip = 0.5 + 0.5 * sin(dot(sp2, vec2(0.55, 0.32)) + 2.0 * vn(sp2 * 0.08));
            float rock = step(0.66, vn(sp2 * 0.11 + 7.0)) + step(0.74, vn(sp2 * 0.27 + 3.0)) * 0.6;
            vec3 bed = mix(vec3(0.86, 0.8, 0.58), vec3(0.95, 0.9, 0.7), rip);
            bed = mix(bed, vec3(0.28, 0.36, 0.26), clamp(rock, 0.0, 1.0) * 0.8);
            float bq = floor(clear * 0.62 * 4.0 + dz) / 4.0;
            outc = mix(outc, bed * mix(uShallow, vec3(0.85, 0.95, 1.0), 0.45) * uLight, bq * 0.7 * (1.0 - uRough * 0.8));   // the sand shows through a little less, and cooler
            // fish shadows: small dark shapes that drift in slow loops over the sand by day
            vec2 cell = floor(vWP.xz / 22.0);
            if (rnd(cell) > 0.55 && clear > 0.25) {
              float ph = rnd(cell + 3.0) * 6.283, tt = uTime * (0.25 + 0.2 * rnd(cell + 5.0));
              vec2 c0 = (cell + 0.5) * 22.0 + vec2(cos(tt + ph), sin(tt * 1.3 + ph)) * 6.0;
              vec2 vel = normalize(vec2(-sin(tt + ph), 1.3 * cos(tt * 1.3 + ph)) + 1e-4);
              for (int f = 0; f < 4; f++) {
                vec2 fo = c0 + vec2(rnd(cell + float(f)) - 0.5, rnd(cell + float(f) + 9.0) - 0.5) * 3.0;
                vec2 d2 = vWP.xz - fo; float along = dot(d2, vel), across = dot(d2, vec2(-vel.y, vel.x));
                float fish = 1.0 - smoothstep(0.0, 0.18, (along * along) / 0.5 + (across * across) / 0.06 - 0.2);
                outc = mix(outc, outc * 0.6, fish * 0.55 * clear * smoothstep(0.3, 0.7, uLight));
              }
            }
            // breakers: lines of foam rolling in toward the shore, broken up, bunching and washing up at the edge
            ${FOAM_ON ? GLSL_SURF_HEAD : ''}float roll = ${FOAM_ON ? 'min(sdI, fmSand)' : 'sd'} / (5.0 + 3.0 * vn(vWP.xz * 0.03)) + uTime * 0.32 + 0.6 * vn(vWP.xz * 0.05);   // uneven spacing, bent lines
            float brk = step(0.88, fract(roll)) * step(0.5, vn(vWP.xz * 0.045 + vec2(uTime * 0.05, 0.0))) * step(0.4, vn(vWP.xz * 0.4 + vec2(uTime * 0.2, 0.0)));   // only stretches of each line break
            float near = 1.0 - smoothstep(2.0, 16.0, sdI);
            float wash = (1.0 - smoothstep(0.0, 3.5 + 1.5 * sin(uTime * 0.6), sdI)) * step(0.35, vn(vWP.xz * 0.5 + uTime * 0.1));
            outc = mix(outc, ${FOAM_ON ? FOAM_COL : 'vec3(0.94, 0.97, 0.96) * (0.35 + 0.65 * uLight)'}, clamp(brk * near * 0.8 + wash * 0.7, 0.0, 1.0) * (1.0 - smoothstep(-2.0, 1.0, ${FOAM_ON ? '-min(sdI, fmSand))) * (1.0 - clamp(fmMurk * 4.0, 0.0, 1.0))' : '-sd))'});
          }
          { // the still water (systems/megaliths.js): no foam, no streaks, no glitter; one flat dark sheet with the sky laid faintly in it
            float still = (1.0 - uMega2.x) * (1.0 - smoothstep(0.0, 60.0, megaBoxD(vWP.xz)));
            vec3 glass = mix(uDeep * 0.7, uSkyHor, 0.3) * (0.3 + 0.7 * uLight);
            outc = mix(outc, glass, still);
          }
          if (uHole.w > 0.0) { // the Edge's hole (systems/edge.js): white water all along the rim, and streaks of it racing in to the lip
            vec2 hq = vWP.xz - uHole.xy; float hd = length(hq) - uHole.z, ha = atan(hq.y, hq.x) * uHole.z;
            float lip = 1.0 - smoothstep(1.0, 9.0 + 3.0 * vn(vec2(ha * 0.2, uTime)), hd);
            float lx = ha / 7.0 + 0.6 * vn(vec2(hd * 0.02, ha * 0.004)), li = floor(lx);   // thin lanes, a little bent, only some of them running
            float lane = step(0.9, fract(lx)) * step(0.45, rnd(vec2(li, 7.0))) * step(0.68, fract(hd * 0.06 + uTime * (0.8 + 0.6 * rnd(vec2(li, 2.0))) + rnd(vec2(li, 5.0))));
            float streak = lane * (1.0 - smoothstep(8.0, 110.0, hd)) * 0.6;
            outc = mix(outc, vec3(0.94, 0.97, 0.96) * (0.35 + 0.65 * uLight), clamp(max(lip, streak), 0.0, 1.0) * uHole.w);
          }
          { // the far sea takes the sky's colour at a low angle (audit: a pink dusk sky over a teal sea), dithered in steps
            float gl = 1.0 - clamp(normalize(cameraPosition - vWP).y * 3.0, 0.0, 1.0);
            outc = mix(outc, uSkyHor * (0.4 + 0.6 * uLight), floor(gl * gl * 4.0 + bay4(gl_FragCoord.xy)) / 4.0 * 0.35);
          }
          // rain rings: little circles spreading on the surface wherever drops land, close to the camera
          if (uRain > 0.05) {
            float camd = length(cameraPosition.xz - vWP.xz);
            if (camd < 70.0) {
              vec2 rc = floor(vWP.xz / 1.6), rf = fract(vWP.xz / 1.6) - 0.5;
              float on = step(rnd(rc + 11.0), uRain * 0.75);
              float age = fract(uTime * 0.8 + rnd(rc));
              float ring = 1.0 - smoothstep(0.0, 0.07, abs(length(rf - (vec2(rnd(rc + 2.0), rnd(rc + 4.0)) - 0.5) * 0.4) - age * 0.42));
              outc = mix(outc, outc * 1.25 + 0.06 * uLight, ring * on * (1.0 - age) * 0.7 * (1.0 - smoothstep(30.0, 70.0, camd)));
            }
          }
          // gusts (cat's paws): soft, ragged patches of darker, rippled water drifting down the wind, part of the sea itself
          float gk = 0.0;
          for (int i = 0; i < 4; i++) {
            vec4 G = uGust[i]; if (G.w <= 0.001) continue;
            vec2 dd = vWP.xz - G.xy; vec2 wp2 = vec2(-uWindDir.y, uWindDir.x);
            float r = length(vec2(dot(dd, uWindDir) * 0.75, dot(dd, wp2) * 1.15));   // a little wider across the wind
            r += G.z * 0.45 * (vn(vWP.xz * 0.12 + G.xy * 0.01) - 0.5);                // ragged edge
            gk = max(gk, G.w * (1.0 - smoothstep(G.z * 0.45, G.z, r)));
          }
          if (gk > 0.0) {
            float gq = floor(gk * 3.0 + bay4(gl_FragCoord.xy)) / 3.0;                  // dithered, like the rest of the water
            float rip = step(0.62, vn(vWP.xz * 1.7 + uWindDir * uTime * 0.8));          // small fast ripples inside the patch
            outc = mix(outc, outc * vec3(0.66, 0.72, 0.8) + rip * 0.05 * uLight, gq * 0.75);
          }
          if (uPit.w > 0.0) {   // the Ribcage Atoll's pool: black water, a dim blue lip stepped in to black, nothing reflected in it (src/ribcage.js)
            float pd = length(vWP.xz - uPit.xy) / max(uPit.z, 0.001);
            if (pd < 1.04) {
              float st = floor(clamp((pd - 0.72) / 0.32, 0.0, 1.0) * 3.0 + bay4(gl_FragCoord.xy)) / 3.0;
              outc = mix(vec3(0.027, 0.020, 0.047), vec3(0.085, 0.12, 0.19), st * 0.8);
            }
          }
          // round the hut's island: no turquoise. Dark, still, murky water, olive-black with drifting scum, the light dying in it;
          // it thickens towards the shore and fades out over about 90 units, smoothly
          float mk = 1.0 - smoothstep(0.0, 90.0, length(vWP.xz - uMurk.xy) - uMurk.z);
          if (mk > 0.0) {
            mk = floor(mk * 16.0 + bay4(gl_FragCoord.xy)) / 16.0;   // a fine dithered gradient like the shallows, no hard rings (owner, 2026-11-20)
            vec3 murk = mix(vec3(0.045, 0.06, 0.055), vec3(0.13, 0.15, 0.1), tone * 0.55 + crest * 0.25);   // facets barely lit
            float scum = step(0.64, vn(floor(vWP.xz * 0.9) / 0.9 * 0.11 + vec2(uTime * 0.012, -uTime * 0.009)));   // slow drifting scum
            murk = mix(murk, vec3(0.22, 0.22, 0.13), scum * 0.45 * smoothstep(0.3, 1.0, mk));
            outc = mix(outc, murk * uLight, mk * 0.92);
          }
          ${FOAM_ON ? GLSL_WINDOW : ''}#ifdef USE_FOG
          { // the sea's square edge (visual QA 2026-11-19): from a high camera the mesh's rim showed as a diamond against the sky; the last
            // stretch before the rim goes to the fog's own colour, so the sea always ends in fog, however high the view
            vec2 dd = abs(vWP.xz - cameraPosition.xz); float rim = max(dd.x, dd.y);
            outc = mix(outc, fogColor, smoothstep(${(SIZE / 2 - 130).toFixed(1)}, ${(SIZE / 2 - 25).toFixed(1)}, rim));
          }
          #endif
          diffuseColor.rgb = outc;`,
      },
    });
    this.mesh = new THREE.Mesh(geo, this.material);
    this.mesh.frustumCulled = false;
    this.mesh.renderOrder = 0;
  }
  update(cx, cz) {
    this.mesh.position.set(Math.round(cx / CELL) * CELL, 0, Math.round(cz / CELL) * CELL);
  }
}
export { U };
