import * as THREE from 'three';
import { TILE } from './textures.js';
import { psxMaterial, U } from './psx.js';
import { mulberry32, fbm, smoothstep, clamp } from './util.js';
import { rt } from './core/runtime.js';

// The painted look: a second atlas with the same tile layout as textures.js but painted with more tones, a ground painted
// per island (with the shadows of what stands on it), a light-to-dark gradient up every model, and fewer small props.
// ?painted=0 shows the old look (not in the full game).

// Every island has it (owner, 2026-12-22: all the islands as Tama was done). Which pass each had: docs/proposals/world/PAINTED.md.
export const PAINTED = (() => { try { return window.__BUILD === 'full' || new URLSearchParams(location.search).get('painted') !== '0'; } catch (e) { return true; } })();
export const isPainted = () => PAINTED;
/** which islands also get the painted ground. It is laid from above, so it smears down steep walls: cliffs, cones, mud flats and
 *  the hand-made places keep their faceted ground, but for the two flat sandbars where people are looked for (and still get the atlas, the gradient and the sun). */
export const paintsGround = (d) => (!d.lm || d.lm === 'teo' || d.lm === 'cup') && !d.nm && !['rocky', 'volcano'].includes(d.type) && d.cliffTh === undefined && !['mesa', 'arch', 'peaks'].includes(d.form);

const LIGHT = new THREE.Vector3(0.45, 0.8, 0.35).normalize();   // as builder.js
const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map((v) => v / 16 - 0.47);

function pixelTexture(c) {
  const tex = new THREE.CanvasTexture(c);
  tex.magFilter = tex.minFilter = THREE.NearestFilter;
  tex.generateMipmaps = false;
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  tex.colorSpace = THREE.NoColorSpace;
  return tex;
}

// ---- the atlas ---------------------------------------------------------------------------------------------------------
const T = 64, ATLAS = 4;
function makePaintAtlas() {
  const c = document.createElement('canvas');
  c.width = c.height = T * ATLAS;
  const g = c.getContext('2d');
  const rng = mulberry32(1337);
  const R = (a, b) => a + (b - a) * rng(), I = (a, b) => Math.floor(R(a, b));
  let ox = 0, oy = 0;
  const on = (t) => { ox = (t % ATLAS) * T; oy = Math.floor(t / ATLAS) * T; };
  const rect = (x, y, w, h, col) => {   // clipped to the tile
    const x0 = Math.max(0, x), y0 = Math.max(0, y), x1 = Math.min(T, x + w), y1 = Math.min(T, y + h);
    if (x1 > x0 && y1 > y0) { g.fillStyle = col; g.fillRect(ox + x0, oy + y0, x1 - x0, y1 - y0); }
  };
  const rgb = (r, gg, b, k = 0) => `rgb(${clamp(r + k, 0, 255) | 0},${clamp(gg + k, 0, 255) | 0},${clamp(b + k, 0, 255) | 0})`;
  // a base that is lighter at the top and darker and a little violet at the foot, mottled in 2px texels
  const ground = (r, gg, b, { lift = 14, drop = 30, v = 7 } = {}) => {
    for (let y = 0; y < T; y += 2) for (let x = 0; x < T; x += 2) {
      const t = y / (T - 2), n = fbm((x + ox) * 0.09, (y + oy) * 0.09, 5) - 0.5;
      const s = Math.round((lift - (lift + drop) * t + n * 36 + BAYER[((x >> 1) & 3) + ((y >> 1) & 3) * 4] * 12) / 9) * 9 + R(-v, v) * 0.5;
      rect(x, y, 2, 2, rgb(r + s, gg + s, b + s * 0.85 + Math.max(0, t - 0.6) * 18));
    }
  };
  const speckle = (n, col, w = 2, h = 2) => { for (let i = 0; i < n; i++) rect(I(0, T) & ~1, I(0, T) & ~1, w, h, col); };
  const crack = (x, y, len, col) => { for (let i = 0; i < len; i++) { rect(x, y, 1, 2, col); rect(x + 1, y, 1, 1, 'rgba(255,246,220,0.35)'); y += 2; x += I(-1, 2); } };

  on(TILE.planks);
  for (let p = 0, y = 0; y < T; y += 10, p++) {
    const k = R(-22, 20);
    for (let yy = 0; yy < 10; yy += 2) for (let x = 0; x < T; x += 2) rect(x, y + yy, 2, 2, rgb(174, 124, 74, k + (yy === 0 ? 24 : yy >= 8 ? -34 : 0) + Math.round((fbm(x * 0.07, p * 3 + yy * 0.1, 9) - 0.5) * 3) * 12));
    for (let i = 0; i < 3; i++) rect(I(0, T - 12), y + I(3, 7), I(6, 16), 1, rgb(122, 82, 50, k));
    const sx = (p * 23 + 9) % T; rect(sx, y, 2, 10, 'rgb(72,46,34)'); rect(sx + 2, y + 2, 1, 6, 'rgba(255,230,190,0.4)');
    rect(sx - 4, y + 3, 2, 2, 'rgb(60,44,40)'); rect(sx + 5, y + 3, 2, 2, 'rgb(60,44,40)');
  }

  on(TILE.wall);
  ground(240, 228, 198, { lift: 8, drop: 38, v: 5 });
  for (let i = 0; i < 9; i++) rect(I(0, 56) & ~1, I(40, 58) & ~1, I(3, 7) * 2, I(1, 4) * 2, 'rgba(128,100,96,0.32)');
  crack(6, 4, 8, 'rgb(172,150,128)'); crack(56, 34, 9, 'rgb(150,128,112)');
  for (const [x, y, w, h] of [[0, 0, T, 3], [0, T - 4, T, 4], [0, 0, 3, T], [T - 3, 0, 3, T]]) rect(x, y, w, h, 'rgb(122,82,56)');
  rect(0, 3, T, 2, 'rgba(70,40,40,0.35)');
  for (const wx of [9, 39]) {
    rect(wx - 2, 16, 20, 26, 'rgb(98,62,42)'); rect(wx - 2, 16, 20, 2, 'rgb(150,108,70)'); rect(wx - 3, 42, 22, 3, 'rgb(172,140,106)');
    rect(wx, 19, 16, 21, 'rgb(255,196,52)'); rect(wx, 19, 16, 5, 'rgb(236,150,44)');
    rect(wx + 7, 19, 2, 21, 'rgb(98,62,42)'); rect(wx, 29, 16, 2, 'rgb(98,62,42)');
  }

  on(TILE.roof);   // near-white scalloped shingles, each its own tone (the vertex colour tints them)
  for (let row = 0, y = 0; y < T; y += 8, row++) for (let x = (row % 2) * 5 - 10; x < T; x += 11) {
    const k = R(-32, 16);
    rect(x, y, 11, 8, rgb(226, 222, 218, k)); rect(x + 1, y, 9, 2, rgb(246, 242, 232, k));
    rect(x, y + 5, 11, 3, rgb(176, 168, 176, k)); rect(x + 2, y + 7, 7, 1, 'rgb(112,100,118)'); rect(x, y, 1, 8, 'rgb(132,122,134)');
  }

  on(TILE.stone);
  ground(158, 150, 146, { lift: 12, drop: 24 });
  for (let row = 0, y = 0; y < T; y += 13, row++) {
    for (let x = (row % 2) * -9; x < T; x += 19) {
      const k = R(-20, 18);
      rect(x, y, 19, 13, `rgba(${k > 0 ? '255,244,222' : '48,38,62'},${(Math.abs(k) / 70).toFixed(2)})`);
      rect(x + 1, y + 1, 17, 2, 'rgba(255,242,214,0.45)'); rect(x, y, 2, 13, 'rgb(84,74,86)');
    }
    rect(0, y + 11, T, 2, 'rgb(84,74,86)');
  }
  speckle(10, 'rgb(98,124,58)', 4, 2); crack(22, 4, 6, 'rgb(72,62,72)'); crack(47, 30, 7, 'rgb(72,62,72)');

  on(TILE.leaf);   // a frond: a pale midrib, leaflets in three greens, deeper at the root
  g.clearRect(ox, oy, T, T);
  for (let y = 0; y < T; y += 2) {
    const k = y / T, half = Math.sin(Math.min(1, k * 1.05) * Math.PI) * 0.46 * T * (0.4 + 0.6 * (1 - k * 0.3));
    for (let x = Math.floor((32 - half) / 2) * 2; x < 32 + half; x += 2) {
      const dx = x - 32, leaflet = Math.floor((y + Math.abs(dx) * 0.8) / 6) % 3, deep = (1 - k) * -22 + (dx < 0 ? 9 : -9);
      const tip = Math.abs(dx) > half - 5;
      const col = Math.abs(dx) < 2 ? rgb(150, 176, 74, deep) : (y + Math.abs(dx) * 0.8) % 12 < 2 ? rgb(34, 82, 46, deep)
        : tip && leaflet === 1 ? rgb(168, 182, 70) : leaflet === 0 ? rgb(52, 126, 50, deep) : leaflet === 1 ? rgb(76, 154, 56, deep) : rgb(98, 172, 62, deep);
      rect(x, T - 2 - y, 2, 2, col);
    }
  }

  on(TILE.bark);
  ground(134, 98, 68, { lift: 14, drop: 26 });
  for (let x = 0; x < T; x += 8) for (let y = 0; y < T; y += 2) { const xx = x + Math.round(Math.sin(y * 0.19 + x) * 1.6); rect(xx, y, 2, 2, 'rgb(76,52,46)'); rect(xx + 2, y, 2, 2, 'rgba(255,226,170,0.28)'); }
  for (let y = 4; y < T; y += 13) { rect(0, y, T, 2, 'rgba(255,224,168,0.35)'); rect(0, y + 2, T, 2, 'rgba(50,32,36,0.45)'); }

  on(TILE.glow); ground(255, 200, 48, { lift: 4, drop: 4, v: 4 });
  on(TILE.white); ground(246, 244, 240, { lift: 9, drop: 26, v: 4 });

  on(TILE.sail);
  ground(240, 230, 206, { lift: 10, drop: 26, v: 4 });
  for (let y = 10; y < T; y += 14) { rect(0, y, T, 1, 'rgb(182,166,142)'); rect(0, y + 1, T, 1, 'rgb(252,246,228)'); }
  rect(36, 34, 14, 12, 'rgb(212,192,156)');

  on(TILE.skull);
  ground(30, 28, 40, { lift: 6, drop: 6, v: 3 });
  for (const [x, y, w, h] of [[20, 14, 24, 22], [24, 34, 16, 8], [10, 46, 44, 4]]) rect(x, y, w, h, 'rgb(236,232,220)');
  for (const [x, y, w, h] of [[24, 22, 6, 6], [34, 22, 6, 6], [30, 32, 4, 3]]) rect(x, y, w, h, 'rgb(20,20,28)');

  on(TILE.bone); ground(226, 216, 190, { lift: 12, drop: 40 }); speckle(12, 'rgb(150,134,118)'); crack(20, 10, 10, 'rgb(140,122,108)');

  on(TILE.void);
  ground(36, 26, 56, { lift: 8, drop: 8, v: 4 });
  for (let y = 0; y < T; y += 16) rect(0, y, T, 1, 'rgb(72,52,104)');
  rect(14, 24, 36, 16, 'rgb(14,8,24)'); rect(18, 26, 28, 12, 'rgb(255,236,255)'); rect(26, 24, 12, 16, 'rgb(255,48,200)'); rect(30, 28, 4, 8, 'rgb(20,0,20)');

  on(TILE.flag); ground(214, 56, 48, { lift: 16, drop: 34 });
  for (let x = 6; x < T; x += 16) { rect(x, 0, 3, T, 'rgba(90,10,30,0.4)'); rect(x + 3, 0, 2, T, 'rgba(255,190,150,0.3)'); }

  on(TILE.rope); ground(194, 164, 106, { lift: 14, drop: 24 });
  for (let y = 0; y < T; y += 2) for (let x = (y % 8) - 8; x < T; x += 8) rect(x, y, 2, 2, 'rgb(118,90,56)');

  on(TILE.spore); ground(255, 64, 200, { lift: 6, drop: 6 });

  on(TILE.sand);
  ground(232, 210, 156, { lift: 8, drop: 14, v: 5 });
  speckle(40, 'rgb(196,166,122)'); speckle(16, 'rgb(250,236,196)'); speckle(7, 'rgb(150,122,100)', 4, 2);
  return pixelTexture(c);
}

// ---- the sun -------------------------------------------------------------------------------------------------------------
// The painted islands, the ships and a few animals are lit by the sun (by night the moon) where it stands: every face is re-lit from
// U.uSunDir, warm where the light falls and cool in the shade, in four bands dithered like the sea's, and the cast shadows on painted
// ground swing from morning to noon to evening. Cloud weakens it.
export const SUN = { uSunK: { value: 1 }, uShipK: { value: 1 }, uSunLow: { value: 0 }, uShadowK: { value: 1 }, uSunW: { value: new THREE.Vector3(0, 1, 0) } };
const SHADOW_EL = [0.5, 1.0, 0.5], SHADOW_AZ = [1.13, 0, -1.13];   // morning, noon, evening: the three suns the cast shadows are baked for
const SHADOW_DIRS = SHADOW_AZ.map((az, i) => new THREE.Vector3(Math.sin(az) * Math.cos(SHADOW_EL[i]), Math.sin(SHADOW_EL[i]), -Math.cos(az) * Math.cos(SHADOW_EL[i])));

let shipLit = 1;   // 1 = ships and birds lit by the sun, 0 = as baked; it drifts between them, never jumps
/** once a frame (sky.js). cover: cloud 0..1 */
export function paintSun(tod, cover, dread, dt = 0) {
  const day = smoothstep(-0.05, 0.12, tod.sunElev), moon = smoothstep(-0.02, 0.15, tod.moonElev) * tod.night;
  const clear = 1 - 0.85 * smoothstep(0.35, 0.85, Math.min(1, cover || 0));
  const k = (day + (1 - day) * moon * 0.45) * clear * (1 - 0.5 * smoothstep(0.7, 1, dread));
  SUN.uSunK.value = k; SUN.uShadowK.value = k;
  const lit = rt.edge || rt.endTick || rt.seatPan ? 0 : 1;   // the Edge, the ending scenes and Your Seat keep ships and birds as baked
  shipLit += clamp(lit - shipLit, -dt / 6, dt / 6);   // over six seconds
  SUN.uShipK.value = k * smoothstep(0, 1, shipLit);
  SUN.uSunLow.value = day * (1 - smoothstep(0.25, 0.8, tod.sunElev));
  const az = Math.atan2(Math.sin(tod.sunAz), Math.cos(tod.sunAz));
  const am = day * clamp(az / SHADOW_AZ[0], 0, 1), pm = day * clamp(az / SHADOW_AZ[2], 0, 1);
  SUN.uSunW.value.set(am, 1 - am - pm, pm);
}

/** add the sun to a psx material. base: how the face light was baked into its vertex colours (builder.js). shadow: the ground's mask.
 *  model: instead of base, for things that move (ships, birds): { amb, two, thru }, the Builder's ambient and doubleSided, and whether
 *  light comes through from behind (cloth). The light was baked in the model's own space, so it is worked out again there: it turns with her. */
function sunlit(m, { base, shadow = null, model = null }) {
  const compile = m.onBeforeCompile, key = m.customProgramCacheKey();
  const own = model && { uAmb: { value: model.amb }, uTwo: { value: model.two ? 1 : 0 }, uThru: { value: model.thru ? 1 : 0 } };
  m.customProgramCacheKey = () => `${key}|sun${model ? 'M' : base}${shadow ? 'S' : ''}`;
  m.onBeforeCompile = (shader, r) => {
    compile(shader, r);
    Object.assign(shader.uniforms, SUN, { uSunDir: U.uSunDir, uSunColor: U.uSunColor }, shadow ? { uShadow: { value: shadow } } : {}, own ? { ...own, uSunK: SUN.uShipK } : {});
    shader.vertexShader = shader.vertexShader
      .replace('#include <common>', `#include <common>
      varying vec3 vSunP;${model ? ' varying mat3 vSunM; varying float vSunMir;' : ''}`)
      .replace('#include <project_vertex>', `{ vec4 sp = vec4(transformed, 1.0);
      ${model ? 'vSunM = mat3(modelMatrix); vSunMir = 1.0;' : ''}
      #ifdef USE_INSTANCING
      sp = instanceMatrix * sp;
      ${model ? 'vSunM = vSunM * mat3(instanceMatrix); vSunMir = determinant(mat3(instanceMatrix)) < 0.0 ? -1.0 : 1.0;   // a mirrored wing' : ''}
      #endif
      vSunP = (modelMatrix * sp).xyz; }
      #include <project_vertex>`);
    shader.fragmentShader = shader.fragmentShader
      .replace('#include <common>', `#include <common>
      varying vec3 vSunP; uniform vec3 uSunDir; uniform vec3 uSunColor; uniform float uSunK; uniform float uSunLow;
      ${model ? 'varying mat3 vSunM; varying float vSunMir; uniform float uAmb; uniform float uTwo; uniform float uThru;' : ''}
      ${shadow ? 'uniform sampler2D uShadow; uniform vec3 uSunW; uniform float uShadowK;' : ''}
      float sunBay2(vec2 a) { a = floor(a); return fract(dot(a, vec2(0.5, a.y * 0.75))); }
      float sunBay4(vec2 a) { return sunBay2(0.5 * a) * 0.25 + sunBay2(a); }   // the sea's ordered dither (ocean.js bay4)
      float sunStep(float v) { return floor(v * 3.0 + sunBay4(gl_FragCoord.xy)) / 3.0; }   // 0..1 in four bands`)
      .replace('#include <color_fragment>', `#include <color_fragment>
      {
        vec3 n = normalize(cross(dFdx(vSunP), dFdy(vSunP)));
        if (dot(n, cameraPosition - vSunP) < 0.0) n = -n;   // the face we are looking at
        const vec3 BAKED = vec3(${LIGHT.x.toFixed(4)}, ${LIGHT.y.toFixed(4)}, ${LIGHT.z.toFixed(4)});
        float toSun = dot(n, uSunDir);
        ${model ? MODEL_WAS : `float was = ${base}, now = ${(base || '').replace('max(0.0, dot(n, BAKED))', 'sunStep(max(0.0, toSun))').replace(/BAKED/g, 'uSunDir')};`}
        float shade = 0.0;
        ${shadow ? 'shade = clamp(dot(texture2D(uShadow, vMapUv).rgb, uSunW), 0.0, 1.0) * uShadowK;' : ''}
        float shadowed = sunStep(shade);
        float face = sunStep(smoothstep(-0.05, 0.6, toSun) * (1.0 - shade));
        vec3 warm = mix(vec3(1.0), uSunColor / max(0.001, max(uSunColor.r, max(uSunColor.g, uSunColor.b))), 0.35 + 0.65 * uSunLow);
        vec3 lit = mix(1.0, now / was, 0.75) * mix(vec3(0.82, 0.87, 1.04), warm * 1.02, face);
        ${model ? 'lit = mix(lit, vec3(1.0), 0.4 * uThru);   // thin cloth takes the sun more softly: it never goes dull as she turns' : ''}
        diffuseColor.rgb *= mix(vec3(1.0), lit, uSunK * (1.0 - glow));
        diffuseColor.rgb *= mix(vec3(1.0), vec3(0.6, 0.68, 0.84), shadowed);
      }`);
  };
  return m;
}
// builder.js's face light, for a moving model: `was` in the model's own space (the normal taken back into it, by the winding side the
// Builder saw), `now` in the world, where the sun is. Cloth takes most of the light that falls on its far side.
const MODEL_WAS = `vec3 o = normalize(n * vSunM) * ((gl_FrontFacing ? 1.0 : -1.0) * vSunMir);
        float od = dot(o, BAKED);
        float was = min(1.05, uAmb + (1.05 - uAmb) * mix(max(od, 0.0), abs(od), uTwo) + 0.08 * o.y);
        toSun = max(toSun, -0.7 * toSun * uThru);
        float now = min(1.05, uAmb + (1.05 - uAmb) * sunStep(max(0.0, toSun)) + 0.08 * n.y);`;
/** the sun on a moving model's material (a psxMaterial of its own, never a shared one). With ?painted=0 it is left as it was. */
export const sunModel = (m, { amb = 0.5, two = true, thru = false } = {}) => (PAINTED ? sunlit(m, { model: { amb, two, thru } }) : m);
const MODEL_LIGHT = '(0.5 + 0.55 * max(0.0, dot(n, BAKED)) + 0.08 * n.y)';   // builder.js, its usual ambient
const GROUND_LIGHT = '(0.55 + 0.58 * max(0.0, dot(n, BAKED)))';               // the painted ground, below

let atlas = null, props = null, plain = null;
/** the plain faceted ground (steep islands), lit by the sun */
export const paintTerrainMat = (grit) => (plain = plain || sunlit(psxMaterial({ map: grit, vertexColors: true, dark: true, grime: true, key: 'T' }), { base: MODEL_LIGHT }));
export const paintMat = () => {
  if (!props) { atlas = atlas || makePaintAtlas(); props = sunlit(psxMaterial({ map: atlas, vertexColors: true, dark: true, grime: true, sway: true, alphaTest: 0.5, side: THREE.DoubleSide }), { base: MODEL_LIGHT }); }
  return props;
};

// ---- the gradient up every model ----------------------------------------------------------------------------------------
/** darken and cool each model's foot and warm its top, per vertex. Flat things lying on the ground (paths, slabs) are left alone. */
export function paintShade(b, groundAt) {
  const P = b.p;
  for (let f = 0; f < P.length; f += 9) {
    const a = [0, 1, 2].map((i) => P[f + i * 3 + 1] - groundAt(P[f + i * 3], P[f + i * 3 + 2]));
    if (Math.max(...a) < 0.22) continue;
    for (let i = 0; i < 3; i++) {
      const k = smoothstep(0, 2.6, a[i]), m = 0.7 + 0.42 * k, o = f + i * 3;
      for (const col of [b.c, b.cb]) { col[o] *= m * (1 + 0.05 * k); col[o + 1] *= m; col[o + 2] *= m * (1 + 0.14 * (1 - k)); }
    }
  }
}

// ---- the ground ---------------------------------------------------------------------------------------------------------
const hex = (h) => [(h >> 16) & 255, (h >> 8) & 255, h & 255];
const PAL = {
  deep: hex(0x9a9a78), wet: hex(0xbc9c6c), sand: [hex(0xdcbc82), hex(0xe8cc92), hex(0xf2dca4)],
  grass: [hex(0x3c7c48), hex(0x4a8e4a), hex(0x5c9e50), hex(0x72ac56)], rock: [hex(0x7a6e72), hex(0x968a84), hex(0xb0a494)],
};
const TEXEL = 0.22;   // world units to a ground pixel; the texture is sized to the island, so a small one is cheap to paint

/** the island's ground as one painted texture: sand, grass, rock by height and slope, then the shadows of the builders that stand on it */
/** own: null for Tama's painted colours, or the island's own ground colours { sand, wet, grass } as THREE.Colors (world.js faceColor) */
/** a generator: it rests every few rows, so world.js can spread an island over many frames (owner, 2026-12-25: "feels a bit laggy") */
export function* paintGround(d, terrain, builders, shoreR, terrainHeight, own = null) {
  let pal = PAL;
  if (own) {   // the island keeps the colours it had: its two ground tones spread into four, its sand into three
    const of = (c, k) => [c.r, c.g, c.b].map((v) => Math.min(255, v * 255 * k));
    const [g1, g2] = own.grass;
    pal = { ...PAL, sand: [of(own.sand, 0.93), of(own.sand, 1), of(own.sand, 1.07)], wet: of(own.wet, 0.94), deep: of(own.wet, 0.78),
      grass: [of(g2, 0.84), of(g2, 0.94), of(g1, 0.96), of(g1, 1.04)],
      rock: [of(own.sand, 0.6), of(own.sand, 0.7), of(own.sand, 0.82)] };   // cliffs: the island's own earth, in layers
  }
  if (own && own.rock) pal.rock = own.rock.map((c) => [c.r, c.g, c.b].map((v) => v * 255));   // a drawn harbour's own (drawnharbours.js)
  const dirt = own && own.dirt ? [0.93, 1, 1.07].map((k) => [own.dirt.r, own.dirt.g, own.dirt.b].map((v) => Math.min(255, v * 255 * k))) : null;
  let maxR = 0; for (let i = 0; i < 64; i++) maxR = Math.max(maxR, shoreR(d, (i / 64) * Math.PI * 2));
  const E = Math.max(d.r * 1.45, maxR * 1.32), SIZE = clamp(Math.round((2 * E) / TEXEL / 8) * 8, 128, 512), px = SIZE / (2 * E);
  const N = 160, H = new Float32Array((N + 1) * (N + 1));
  for (let j = 0; j <= N; j++) { if (!(j & 7)) yield; for (let i = 0; i <= N; i++) H[j * (N + 1) + i] = terrainHeight(d, -E + (i / N) * 2 * E || 0.001, -E + (j / N) * 2 * E || 0.001); }
  const sample = (G, x, z) => {
    const fx = clamp((x + E) / (2 * E) * N, 0, N - 0.001), fz = clamp((z + E) / (2 * E) * N, 0, N - 0.001), i = fx | 0, j = fz | 0, u = fx - i, v = fz - j, k = j * (N + 1) + i;
    return (G[k] * (1 - u) + G[k + 1] * u) * (1 - v) + (G[k + N + 1] * (1 - u) + G[k + N + 2] * u) * v;
  };
  const hAt = (x, z) => sample(H, x, z);
  // the two noises too, on the same grid (worked out per pixel they were most of the cost)
  const G1 = new Float32Array(H.length), G2 = new Float32Array(H.length);
  for (let k0 = 0; k0 < H.length; k0++) {
    const i = k0 % (N + 1), j = (k0 / (N + 1)) | 0; if (!(k0 & 511)) yield;
    const x = -E + (i / N) * 2 * E + d.x, z = -E + (j / N) * 2 * E + d.z, k = j * (N + 1) + i;
    G1[k] = fbm(x * 0.09, z * 0.09, d.seed + 9); G2[k] = fbm(x * 0.33, z * 0.33, d.seed + 21);
  }

  // what casts: every triangle that stands clear of the ground, pushed along the sun onto it
  const mask = () => { const c = document.createElement('canvas'); c.width = c.height = SIZE; const g = c.getContext('2d', { willReadFrequently: true }); g.fillStyle = '#fff'; return [c, g]; };
  const [footC, foot] = mask();
  const tri = (g, pts) => { g.beginPath(); pts.forEach(([x, z], i) => g[i ? 'lineTo' : 'moveTo']((x + E) * px, (z + E) * px)); g.closePath(); g.fill(); };
  // the cast shadows are filled by hand, one bit a sun: a canvas was far too slow for three sets
  const bits = new Uint8Array(SIZE * SIZE);
  const fill = (bit, pts) => {
    const [ax, ay, bx, by, cx, cy] = pts.flatMap(([x, z]) => [(x + E) * px, (z + E) * px]);
    const area = (bx - ax) * (cy - ay) - (by - ay) * (cx - ax), k = area < 0 ? -1 : 1;
    if (!area) return;
    for (let y = Math.max(0, Math.floor(Math.min(ay, by, cy))), y1 = Math.min(SIZE - 1, Math.ceil(Math.max(ay, by, cy))); y <= y1; y++)
      for (let x = Math.max(0, Math.floor(Math.min(ax, bx, cx))), x1 = Math.min(SIZE - 1, Math.ceil(Math.max(ax, bx, cx))), v = y + 0.5; x <= x1; x++) {
        const u = x + 0.5;
        if (((bx - ax) * (v - ay) - (by - ay) * (u - ax)) * k >= 0 && ((cx - bx) * (v - by) - (cy - by) * (u - bx)) * k >= 0 && ((ax - cx) * (v - cy) - (ay - cy) * (u - cx)) * k >= 0) bits[y * SIZE + x] |= bit;
      }
  };
  const cast = (p, q, r, depth) => {
    if (depth < 5 && Math.max(Math.hypot(p.x - q.x, p.z - q.z), Math.hypot(q.x - r.x, q.z - r.z), Math.hypot(r.x - p.x, r.z - p.z)) > 2.5) {   // a long beam is cut up first: parts of a pier lie under the sand
      const mid = (m, n) => ({ x: (m.x + n.x) / 2, y: (m.y + n.y) / 2, z: (m.z + n.z) / 2 }), pq = mid(p, q), qr = mid(q, r), rp = mid(r, p);
      for (const [a1, b1, c1] of [[p, pq, rp], [pq, q, qr], [rp, qr, r], [pq, qr, rp]]) cast(a1, b1, c1, depth + 1);
      return;
    }
    const v = [p, q, r].map((m) => ({ x: m.x, z: m.z, a: m.y - Math.max(0, hAt(m.x, m.z)) }));
    if (Math.max(v[0].a, v[1].a, v[2].a) < 0.35) return;
    for (let k = 0; k < 3; k++) { const L = SHADOW_DIRS[k]; fill(1 << k, v.map((m) => { const a = clamp(m.a, 0, 7); return [m.x - (L.x / L.y) * a, m.z - (L.z / L.y) * a]; })); }
    if (Math.min(v[0].a, v[1].a, v[2].a) < 1.4) tri(foot, v.map((m) => [m.x, m.z]));
  };
  for (const b of builders) for (let f = 0; f < b.p.length; f += 9) {
    if (!(f % 576)) yield;
    const [p, q, r] = [0, 3, 6].map((i) => ({ x: b.p[f + i], y: b.p[f + i + 1], z: b.p[f + i + 2] }));
    cast(p, q, r, 0);
  }
  const [, soft] = mask();   // the contact shade: the footprints, shrunk and blown up again, so they spread
  const small = document.createElement('canvas'); small.width = small.height = SIZE / 6;
  small.getContext('2d').drawImage(footC, 0, 0, small.width, small.height);
  soft.imageSmoothingEnabled = true; soft.drawImage(small, 0, 0, SIZE, SIZE);
  const F = soft.getImageData(0, 0, SIZE, SIZE).data;

  const c = document.createElement('canvas'); c.width = c.height = SIZE;
  const g = c.getContext('2d'), img = g.createImageData(SIZE, SIZE), out = img.data;
  const rng = mulberry32((d.seed * 31 + 5) >>> 0);
  const shore = new Float32Array(1025);   // the shore radius round the island, looked up (worked out per pixel it cost too much)
  for (let i = 0; i <= 1024; i++) shore[i] = shoreR(d, (i / 1024) * Math.PI * 2 - Math.PI);
  const pick = (list, v) => list[clamp(Math.floor(v * list.length), 0, list.length - 1)];
  for (let j = 0; j < SIZE; j++) for (let i = 0; i < SIZE; i++) {
    if (!i && !(j & 7)) yield;
    const x = (i + 0.5) / px - E, z = (j + 0.5) / px - E, o = (j * SIZE + i) * 4;
    const h = hAt(x, z), th = Math.atan2(z, x), t = Math.sqrt(x * x + z * z) / shore[((th + Math.PI) * (1024 / (Math.PI * 2)) + 0.5) | 0], dith = BAYER[(i & 3) + (j & 3) * 4];
    const n1 = sample(G1, x, z), n2 = sample(G2, x, z);
    const sx = h > 1.2 ? hAt(x + 0.7, z) - h : 0, sz = h > 1.2 ? hAt(x, z + 0.7) - h : 0, slope = Math.sqrt(sx * sx + sz * sz) / 0.7;   // only high ground can be a cliff
    const beach = 0.83 + (n1 - 0.5) * 0.16 + (n2 - 0.5) * 0.09;   // where the grass gives out, ragged
    let col;
    if (h < 0.05) col = pal.deep;
    else if (h < 0.42 + (n2 - 0.5) * 0.2) col = pal.wet;
    else if (slope > (own ? 1.7 : 0.75) && h > 1.2) col = pick(pal.rock, own ? (Math.floor(h * 1.5 + n2 * 2.4) % 3) / 3 + 0.1 + dith * 0.12 : n2 * 1.4 - 0.2 + dith * 0.25 + (Math.floor(h * 2.2) % 2) * 0.12);
    else if (dirt && own.trodden(x, z, n2)) col = pick(dirt, (n1 - 0.3) * 2.2 + dith * 0.3);
    else if ((t > beach + dith * 0.03 && (!own || h < 2.2)) || h < (dirt ? 1.6 : own ? 0.6 : 0.75)) col = pick(pal.sand, (n1 - 0.3) * 2.2 + dith * 0.3);
    else col = pick(pal.grass, (n1 - 0.28) * 2.1 + (n2 - 0.5) * 0.5 + dith * 0.22);
    let [r, gg, b] = col;
    if (col === pal.wet || col === pal.deep) { /* calm */ } else if (pal.sand.includes(col)) {
      const ripple = Math.sin(t * 90 + n2 * 9) > 0.94 ? -12 : 0; r += ripple; gg += ripple; b += ripple;
      if (t > beach && t < beach + 0.025 && h > 0.75) { r *= 0.88; gg *= 0.88; b *= 0.86; }   // the lip under the turf
    } else if (pal.grass.includes(col) && t > beach - 0.03) { r += 26; gg += 14; }   // dry edge of the turf
    // contact shade, with dithered edges (cast shadows move with the sun: the shader puts them on, from the mask)
    const ao = clamp(F[o + 3] / 255 * 1.5 + dith * 0.18, 0, 1);
    r *= 1 - ao * 0.26; gg *= 1 - ao * 0.26; b *= 1 - ao * 0.18;
    out[o] = r; out[o + 1] = gg; out[o + 2] = b; out[o + 3] = 255;
  }
  g.putImageData(img, 0, 0);
  // hand strokes: grass blades and pebbles, sparse
  for (let k = 0, n = Math.round(2600 * (SIZE / 512) ** 2); k < n; k++) {
    const i = (rng() * (SIZE - 4)) | 0, j = 3 + ((rng() * (SIZE - 6)) | 0), o = (j * SIZE + i) * 4, grass = out[o + 1] > out[o] + 12, dry = out[o] > out[o + 1] && out[o] > 150;
    if (grass) { g.fillStyle = 'rgba(30,70,44,0.5)'; g.fillRect(i, j, 1, 3); g.fillRect(i + 2, j + 1, 1, 2); g.fillStyle = 'rgba(206,230,110,0.55)'; g.fillRect(i + 1, j - 2, 1, 3); }
    else if (dry && k % 3 === 0) { g.fillStyle = 'rgba(122,96,90,0.55)'; g.fillRect(i, j, 2, 2); g.fillStyle = 'rgba(255,242,206,0.7)'; g.fillRect(i, j - 1, 2, 1); }
  }
  const map = pixelTexture(c);
  map.wrapS = map.wrapT = THREE.ClampToEdgeWrapping;

  // the mesh: the plain ground's own triangles (every height as it was), lit per face, the colour all in the texture
  const pos = terrain.p, col = [], colB = [], uv = [];
  const a = new THREE.Vector3(), e1 = new THREE.Vector3(), e2 = new THREE.Vector3();
  for (let f = 0; f < pos.length; f += 9) {
    a.fromArray(pos, f); e1.fromArray(pos, f + 3).sub(a); e2.fromArray(pos, f + 6).sub(a);
    const nrm = e1.cross(e2).normalize(); if (nrm.y < 0) nrm.negate();
    const sl = 0.55 + 0.58 * Math.max(0, nrm.dot(LIGHT));
    for (let i = 0; i < 9; i += 3) { col.push(sl, sl, sl * 0.98); colB.push(sl * 0.34, sl * 0.3, sl * 0.42); uv.push((pos[f + i] + E) / (2 * E), 1 - (pos[f + i + 2] + E) / (2 * E)); }
  }
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  geometry.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
  geometry.setAttribute('colorB', new THREE.Float32BufferAttribute(colB, 3));
  geometry.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
  geometry.computeBoundingSphere();
  const shadowC = document.createElement('canvas'); shadowC.width = shadowC.height = SIZE;   // red: morning, green: noon, blue: evening
  { const sg = shadowC.getContext('2d'), im = sg.createImageData(SIZE, SIZE);
    for (let i = 0; i < bits.length; i++) { for (let k = 0; k < 3; k++) im.data[i * 4 + k] = bits[i] & (1 << k) ? 255 : 0; im.data[i * 4 + 3] = 255; }
    sg.putImageData(im, 0, 0); }
  const shadow = pixelTexture(shadowC);
  shadow.wrapS = shadow.wrapT = THREE.ClampToEdgeWrapping;
  const material = sunlit(psxMaterial({ map, vertexColors: true, dark: true }), { base: GROUND_LIGHT, shadow });
  return { geometry, material, map, shadow };
}
