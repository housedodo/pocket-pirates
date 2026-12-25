import * as THREE from 'three';
import { makeAtlas, makeGrit } from './textures.js';
import { sunModel } from './painted.js';

// Uniforms shared by every material in the game.
export const U = {
  uSnap: { value: new THREE.Vector2(240, 135) }, // vertex snap grid (half-res, in "pixels")
  uDread: { value: 0 },
  uTide: { value: 0 },     // -1 drawn back .. 0.5 as always (calendar.js waterAt): the wet band on shores and pilings (owner 2026-11-18)
  uTime: { value: 0 },      // stepped (12 fps) time for water
  uLight: { value: 1 },     // global brightness, emissive texels ignore it
  uSunDir: { value: new THREE.Vector3(0.3, 0.8, -0.5) },
  uSunColor: { value: new THREE.Color('#fff2a8') },
  uMoonPath: { value: 0 },   // 0..1: how strongly the moon lays a path on the water tonight (sky.js; ocean.js)
  uSkyHor: { value: new THREE.Color('#c8dce8') },   // the sky's horizon colour (sky.js sets it): the far sea takes it
  uDeep: { value: new THREE.Color('#1b86c6') },
  uShallow: { value: new THREE.Color('#4fe0d0') },
  uWave: { value: 1 },
  uRough: { value: 0 },     // how unruly the sea is, 0 calm toon swell .. 1 dark rollers (eased in main.js)
  uIsl: { value: Array.from({ length: 20 }, () => new THREE.Vector3(1e6, 1e6, 0)) },   // the nearest islands (x, z, radius): shallow, lighter water around them
  uMurk: { value: new THREE.Vector3(1e6, 1e6, 0) },
  uOcean: { value: 0 },    // the water's look: 0 toon facets (the original) .. 4 (ocean.js OCEAN_STYLES)
  uWindDir: { value: new THREE.Vector2(0, 1) },
  uHaze: { value: (() => { try { return new URLSearchParams(location.search).get('haze') === '0' ? 0 : 0.35; } catch (e) { return 0.35; } })() },   // base haze: low things (islands, rocks, hulls) fog sooner than high ones, so far objects sink into the sea's own colour instead of floating on it; ?haze=0 turns it off
  uRain: { value: 0 },     // rain on the water (rings), 0..1
  uFarLight: { value: new THREE.Vector3(150, 1, 1) },   // far lights (x: from this far, y: their brightness, z: how much further they carry through fog): systems/farlights.js (P-FREE-3)
  uMega: { value: new THREE.Vector4(1e6, 1e6, 0, 0) },    // the near monumental place's calm box (x, z, half x, half z): systems/megaliths.js
  uMega2: { value: new THREE.Vector4(1, 0, 0, 0) },
  uPit: { value: new THREE.Vector4(0, 0, 0, 0) },              // the black pool of the Ribcage Atoll (x, z, radius, on): flat and black
  uHole: { value: new THREE.Vector4(1e6, 1e6, 0, 0) },     // the Edge's hole (x, z, radius, how far the swell lies down round its rim 0..1): systems/edge.js     // (the swell's multiplier in the box; y, z, w unused)
  uGust: { value: Array.from({ length: 4 }, () => new THREE.Vector4(1e6, 1e6, 1, 0)) },   // gust patches on the water (x, z, radius, strength): seaplay.js   // where the wind blows to (foam streaks)   // the hut's island (x, z, radius): the water round it is dark and murky
};

const VERT_HEAD = /* glsl */`
uniform vec2 uSnap;
uniform float uDread;
#ifndef NO_HAZE
varying float vWY;
#endif
#ifdef USE_DARKCOL
attribute vec3 colorB;
#endif
`;
const FRAG_HEAD = /* glsl */`
uniform float uLight;
uniform float uDread;
uniform float uHaze;
#ifndef NO_HAZE
varying float vWY;
#endif
uniform float uTide;
uniform vec3 uFarLight;
float farLight() { return mix(1.0, uFarLight.y, step(uFarLight.x, 1.0 / gl_FragCoord.w)); }
`;

let atlas = null, grit = null;
export const getAtlas = () => atlas || (atlas = makeAtlas());
export const getGrit = () => grit || (grit = makeGrit());

/**
 * MeshBasicMaterial + PS1 tricks:
 *  - vertices snap to a coarse screen grid (the famous wobble; coarser as dread rises)
 *  - optional second vertex colour set ("colorB") that the world swaps to as dread rises
 *  - global light level multiplies everything except glowing texels (windows, lanterns, eyes)
 */
// Leaves in the wind (art direction 2026-12-15, "more alive"): a frond the builder marked (builder.js sway: a weight 0..1 in its own
// vertex attribute, swayW) bends downwind, more at the tip than the root, with the sea's swell as the wind's
// strength, a slow gust that runs across the island and a quick flutter. Stepped like everything else (uTime is 12 a second). The
// uniforms are declared here and not in VERT_HEAD: the sea's own shader declares uTime and uWave.
const SWAY_HEAD = /* glsl */`uniform float uTime; uniform float uWave; uniform vec2 uWindDir; attribute float swayW;`;
const SWAY_BODY = /* glsl */`
  if (swayW > 0.0) {
    float sw = swayW;   // 0 at the root, 1 at the tip (its own vertex attribute: builder.js)
    vec3 swp = (modelMatrix * vec4(transformed, 1.0)).xyz;
    float gust = 0.55 + 0.45 * sin(uTime * 0.8 - dot(swp.xz, uWindDir) * 0.09);
    float flut = sin(uTime * 3.3 + swp.x * 0.7 + swp.z * 0.53);
    float sa = clamp(0.35 + uWave * 0.55, 0.35, 1.2) * sw * sw;
    transformed.xz += uWindDir * sa * (0.42 * gust + 0.08 * flut) + vec2(-uWindDir.y, uWindDir.x) * sa * 0.07 * flut;
    transformed.y += sa * (0.1 * flut - 0.12 * gust);
  }`;

export function psxMaterial(opts = {}) {
  const { dark = false, grime = false, notide = false, haze = true, sway = false, vertex, fragmentColor, key = '', ...params } = opts;
  const m = new THREE.MeshBasicMaterial(params);
  if (dark || grime || !haze || sway) m.defines = Object.assign({}, dark ? { USE_DARKCOL: '' } : {}, grime ? { USE_GRIME: '' } : {}, notide ? { NO_TIDE: '' } : {}, haze ? {} : { NO_HAZE: '' }, sway ? { USE_SWAY: '' } : {});
  m.customProgramCacheKey = () => `psx${dark ? 'D' : ''}${grime ? 'G' : ''}${notide ? 'N' : ''}${haze ? '' : 'H'}${sway ? 'W' : ''}${key}`;
  m.onBeforeCompile = (shader) => {
    Object.assign(shader.uniforms, U);
    let v = shader.vertexShader;
    v = v.replace('#include <common>', `#include <common>\n${VERT_HEAD}${vertex ? vertex.head : ''}`);
    if (vertex && vertex.begin) v = v.replace('#include <begin_vertex>', vertex.begin);
    if (dark) v = v.replace('#include <color_vertex>', '#include <color_vertex>\n#ifdef USE_DARKCOL\nvColor = vec4(mix(color.rgb, colorB, smoothstep(0.3, 0.85, uDread)), 1.0);\n#endif');
    if (grime) v = v.replace('#include <common>', '#include <common>\nvarying vec3 vGW;');
    if (sway) v = v.replace('#include <common>', `#include <common>\n${SWAY_HEAD}`).replace('#include <project_vertex>', `${SWAY_BODY}\n#include <project_vertex>`);
    v = v.replace('#include <project_vertex>', `#include <project_vertex>
      ${grime ? 'vGW = (modelMatrix * vec4(transformed, 1.0)).xyz;' : ''}
      #ifndef NO_HAZE
      { vec4 hp = vec4(transformed, 1.0);
      #ifdef USE_INSTANCING
      hp = instanceMatrix * hp;
      #endif
      vWY = (modelMatrix * hp).y; }
      #endif
      gl_Position.xy = floor(gl_Position.xy / gl_Position.w * uSnap + 0.5) / uSnap * gl_Position.w;`);
    shader.vertexShader = v;

    let f = shader.fragmentShader;
    if (grime) f = f.replace('#include <common>', `#include <common>
      varying vec3 vGW;
      uniform float uWave;   // the swell, for the splash band (declared here, not in FRAG_HEAD: the sea's own shader declares it)
      float gh(vec3 p) { return fract(sin(dot(p, vec3(12.9898, 78.233, 37.719))) * 43758.5453); }`);
    f = f.replace('#include <common>', `#include <common>\n${FRAG_HEAD}${fragmentColor ? fragmentColor.head : ''}`);
    f = f.replace('#include <map_fragment>', `#include <map_fragment>
      float glow = 0.0;
      #ifdef USE_MAP
        glow = max(step(0.85, diffuseColor.r) * step(0.62, diffuseColor.g) * (1.0 - step(0.42, diffuseColor.b)),
                   step(0.9, diffuseColor.r) * (1.0 - step(0.35, diffuseColor.g)) * step(0.55, diffuseColor.b));
      #endif`);
    f = f.replace('#include <color_fragment>', `#include <color_fragment>
      diffuseColor.rgb *= mix(uLight, 1.0, glow);
      diffuseColor.rgb *= mix(1.0, farLight(), glow);
      #ifdef USE_GRIME
        {
          vec3 q = floor(vGW * 1.6);
          float n = gh(q), n2 = gh(floor(vGW * 0.45) + 7.0);
          float dirt = step(0.76, n) * 0.15 + step(0.55, n2) * 0.04;
          // the tide on every shore and piling (owner 2026-11-18): the sea stays level, so the tide is shown on the land. As the water
          // goes out a dark wet band shows from the sea up to where high water reached, with a thin pale wrack line at its top;
          // at high water only a damp hem is left. (The sea itself rising and falling is noted for later: docs/PROGRESS.md.)
          #ifdef NO_TIDE
          float low = 0.5, wetTop = 0.6;   // a hull rides the water: a steady waterline, no tide
          #else
          float low = 0.5 - 0.5 * uTide, wetTop = mix(0.35, 1.7, low);
          #endif
          #ifndef NO_TIDE
          // the weathered waterline (art direction 2026-12-15): the swell throws the wet higher than still water would, and its top
          // is ragged, never a ruled line; a dark weed-and-barnacle hem sits right at the sea on stone and timber (not on sand: warm,
          // bright faces stay clean); above the wet a sparse pale bloom of dried salt
          float salty = gh(floor(vGW * 2.2) + 3.0);
          wetTop += 0.22 * clamp(uWave, 0.0, 2.0) + (gh(floor(vec3(vGW.x, 0.0, vGW.z) * 1.4) + 11.0) - 0.5) * 0.28;
          #endif
          float wet = 1.0 - smoothstep(wetTop - 0.12, wetTop, vGW.y);
          float wrack = step(wetTop, vGW.y) * (1.0 - step(wetTop + 0.1, vGW.y)) * low;
          #ifdef NO_TIDE
          wrack = 0.0;
          #endif
          vec3 g = diffuseColor.rgb * (1.0 - dirt * (1.0 + uDread * 0.8));
          g = mix(g, g * vec3(0.5, 0.46, 0.4), wet * mix(0.45, 0.7, low));
          g = mix(g, g * vec3(1.18, 1.14, 1.04), wrack * 0.6);
          #ifndef NO_TIDE
          {
            float stoneK = (1.0 - smoothstep(0.08, 0.2, diffuseColor.r - diffuseColor.b)) * (1.0 - smoothstep(0.5, 0.7, dot(diffuseColor.rgb, vec3(0.33))));   // grey stone, weathered wood: yes; sand, thatch, whitewash: no
            float hem = (1.0 - smoothstep(0.18, 0.34, vGW.y)) * step(-1.5, vGW.y) * stoneK;
            g = mix(g, vec3(0.16, 0.2, 0.12) * uLight, hem * 0.6);   // weed and barnacles: a colour of their own, so it shows on dark stone too
            float bloom = step(wetTop, vGW.y) * (1.0 - smoothstep(wetTop + 0.15, wetTop + 0.7, vGW.y)) * step(0.62, salty) * stoneK;
            g = mix(g, vec3(0.74, 0.73, 0.68) * uLight, bloom * 0.3);   // dried salt, pale on any stone
          }
          #endif
          diffuseColor.rgb = mix(g, diffuseColor.rgb, glow);
        }
      #endif
      ${fragmentColor ? fragmentColor.body : ''}`);
    f = f.replace('#include <fog_fragment>', `#if defined( USE_FOG ) && !defined( FOG_EXP2 )
      #ifndef NO_HAZE
      float HAZE_K = 1.0 + uHaze * (1.0 - smoothstep(0.0, 9.0, vWY)) * smoothstep(40.0, 130.0, vFogDepth);   // low things fog sooner, but only the far ones
      #else
      float HAZE_K = 1.0;
      #endif
      gl_FragColor.rgb = mix(gl_FragColor.rgb, fogColor, smoothstep(fogNear, fogFar, vFogDepth * HAZE_K / mix(1.0, uFarLight.z, glow)));   // a lit window carries further with the lamp out (P-FREE-3)
      #else
      #include <fog_fragment>
      #endif`);
    shader.fragmentShader = f;
  };
  return m;
}

// ---- Shared materials ------------------------------------------------------
export const mats = {};
export function initMaterials() {
  const a = getAtlas();
  mats.terrain = psxMaterial({ map: getGrit(), vertexColors: true, dark: true, grime: true });
  mats.props = psxMaterial({ map: a, vertexColors: true, dark: true, grime: true, sway: true, alphaTest: 0.5, side: THREE.DoubleSide });
  mats.hull = psxMaterial({ map: a, vertexColors: true, dark: true, grime: true, notide: true, alphaTest: 0.5, side: THREE.DoubleSide });   // ships: no tide band (they float)
  mats.flagP = psxMaterial({ map: a, vertexColors: true, dark: true, alphaTest: 0.5, side: THREE.DoubleSide });
  mats.sail = psxMaterial({ map: a, vertexColors: true, dark: true, grime: true, side: THREE.DoubleSide, key: 'S' });
  // the Gull's own, lit by the sun where it stands (painted.js sunModel). The three above are shared with other things (the story's
  // copies of her, a kite) and stay as they were. two / amb: how each was baked (ship.js); thru: cloth, lit from behind too.
  const gull = (like, o, color) => { const m = sunModel(psxMaterial({ map: a, vertexColors: true, dark: true, alphaTest: like.alphaTest, side: THREE.DoubleSide, ...like.extra }), o); if (color) m.color = color; return m; };
  const HULL = { alphaTest: 0.5, extra: { grime: true, notide: true } }, SAIL = { alphaTest: 0, extra: { grime: true, key: 'S' } }, FLAG = { alphaTest: 0.5, extra: {} };
  mats.gullHull = gull(HULL, { two: true });
  mats.gullGear = gull(HULL, { two: false });   // the fittings, hands and oars: single-sided Builders
  mats.wreck = gull({ alphaTest: 0.5, extra: { grime: true } }, { two: true });   // wrecks and floating cargo: the tide band stays on them
  mats.gullDarkFlag = gull(HULL, { two: true, thru: true });
  mats.gullSail = gull(SAIL, { amb: 0.8, thru: true }, mats.sail.color);   // the same Color: ship.js tints it
  mats.gullTopsail = gull(SAIL, { amb: 0.85, thru: true }, mats.sail.color);
  mats.gullFlag = gull(FLAG, { thru: true }, mats.flagP.color);
  mats.shallow = psxMaterial({ haze: false, vertexColors: true, transparent: true, depthWrite: false, key: 'A' });
  mats.foam = psxMaterial({ haze: false, color: 0xffffff, transparent: true, opacity: 0.5, depthWrite: false, vertexColors: true, key: 'F' });
  // the collar of foam round an island (art direction 2026-12-15, "more alive"): the swell runs in from upwind, so a brighter band of
  // white travels across every island's ring along the wind, reaching the windward shore first, and the whole ring is whiter in a heavy
  // sea. It shares the sea foam's colour (the same Color, retinted by main.js); its own pulse replaces the foam's single beat.
  mats.shoreFoam = psxMaterial({ haze: false, transparent: true, opacity: 0.62, depthWrite: false, vertexColors: true, key: 'FS',
    vertex: { head: 'varying vec3 vFW;', begin: '#include <begin_vertex>\nvFW = (modelMatrix * vec4(transformed, 1.0)).xyz;' },
    fragmentColor: { head: 'varying vec3 vFW; uniform float uTime; uniform float uWave; uniform vec2 uWindDir;',
      body: 'float sp = 0.5 + 0.5 * sin(uTime * 1.25 - dot(vFW.xz, uWindDir) * 0.16); diffuseColor.a *= mix(0.5, 1.35, sp * sp) * mix(0.75, 1.25, clamp(uWave * 0.7, 0.0, 1.0));' } });
  mats.shoreFoam.color = mats.foam.color;
  // the hut's island: its shallows are black-green and its foam a dull grey scum (fixed colours, never retinted by the day)
  mats.murkShallow = psxMaterial({ haze: false, color: 0x14201c, vertexColors: true, transparent: true, depthWrite: false, key: 'A' });
  mats.murkFoam = psxMaterial({ haze: false, color: 0x4a5046, transparent: true, opacity: 0.35, depthWrite: false, vertexColors: true, key: 'F' });
  // the lighthouse beam (owner, 2026-11-26: "not a clean triangle, more realistic and fading"): light in the air, not a surface:
  // strongest at the lamp and fading along its length, soft where you see its edge, motes drifting through it, stepped in dithered bands
  { const u = { uC: { value: new THREE.Color(0xffe080) }, uOp: { value: 0 }, uTime: { value: 0 } };   // its own clock (not the water's)
    mats.beam = new THREE.ShaderMaterial({ uniforms: u, transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending, fog: false,
      vertexShader: 'varying vec2 vUv; varying vec3 vW; varying float vFace; void main(){ vUv = uv; vec4 w = modelMatrix * vec4(position, 1.0); vW = w.xyz; vec3 n = normalize(normalMatrix * normal); vec4 mv = viewMatrix * w; vFace = abs(dot(n, normalize(-mv.xyz))); gl_Position = projectionMatrix * mv; }',
      fragmentShader: `uniform vec3 uC; uniform float uOp; uniform float uTime; varying vec2 vUv; varying vec3 vW; varying float vFace;
float h(vec3 p){ return fract(sin(dot(p, vec3(12.9898, 78.233, 37.719))) * 43758.5453); }
float b2(vec2 a){ return fract(dot(a, vec2(0.5, a.y * 0.75))); } float b4(vec2 a){ a = floor(a); return b2(floor(0.5 * a)) * 0.25 + b2(a); }
void main(){ float t = 1.0 - vUv.y;   // 0 at the lamp .. 1 at the far end
  float along = pow(1.0 - t, 1.7) * smoothstep(0.0, 0.04, t);
  float soft = smoothstep(0.05, 0.75, vFace);   // its edge seen side-on melts away
  vec3 q = floor(vW * 0.6 + vec3(uTime * 0.25, uTime * 0.08, 0.0)); float mote = 0.8 + 0.5 * step(0.93, h(q));   // dust and spray drifting through
  float far = 1.0 - smoothstep(140.0, 320.0, distance(vW, cameraPosition));
  float a = uOp * along * soft * mote * far;
  a = floor(a * 7.0 + b4(gl_FragCoord.xy)) / 7.0;
  gl_FragColor = vec4(uC * a, 1.0); }` });
    mats.beam.color = u.uC.value; }
  mats.wake = psxMaterial({ color: 0xffffff, transparent: true, opacity: 0.5, depthWrite: false, vertexColors: true, key: 'Wk', fragmentColor: { head: '', body: 'diffuseColor.rgb /= mix(1.0, max(uLight, 0.05), 0.45);' } });
  mats.glow = psxMaterial({ color: 0xffc060, vertexColors: true, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide, fog: false, key: 'G', fragmentColor: { head: '', body: 'diffuseColor.rgb /= max(uLight, 0.05); diffuseColor.rgb *= farLight();' } });
  mats.shipGlow = psxMaterial({ color: 0xffc060, vertexColors: true, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide, fog: false, key: 'G', fragmentColor: { head: '', body: 'diffuseColor.rgb /= max(uLight, 0.05); diffuseColor.rgb *= farLight();' } });   // the ship's own lantern pool (ship.js): goes out with the lamp; the world's lights do not
  return mats;
}

// ---- Post process: render at low-res, then posterise + dither + grade -------
export class PostFX {
  constructor(renderer) {
    this.renderer = renderer;
    this.target = new THREE.WebGLRenderTarget(320, 180, {
      minFilter: THREE.NearestFilter, magFilter: THREE.NearestFilter, depthBuffer: true,
    });
    this.target.texture.colorSpace = THREE.NoColorSpace;
    this.material = new THREE.ShaderMaterial({
      uniforms: {
        tDiffuse: { value: this.target.texture },
        uRes: { value: new THREE.Vector2(320, 180) },
        uDread: { value: 0 }, uTime: { value: 0 }, uSat: { value: 1 }, uVig: { value: 0.3 },
        uDither: { value: 1 }, uTint: { value: new THREE.Color(1, 1, 1) }, uWobble: { value: 1 }, uDrain: { value: 0 }, uGlass: { value: 0 }, uKeepRed: { value: 0 }, uTear: { value: 0 }, uSlip: { value: 0 },   // uTear: how badly the picture tears, uSlip: which tear (systems/sights.js)
          // uDrain: warm colours fade first with the dread; uGlass: the spyglass's round view (systems/uncanny.js, seacraft.js)   // uWobble 0: comfort, no wobble or colour split (G4)
      },
      vertexShader: /* glsl */`varying vec2 vUv; void main(){ vUv = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }`,
      fragmentShader: /* glsl */`
        uniform sampler2D tDiffuse; uniform vec2 uRes; uniform float uDread, uTime, uSat, uVig, uDither, uWobble, uDrain, uGlass, uKeepRed, uTear, uSlip; uniform vec3 uTint;
        varying vec2 vUv;
        float bayer(vec2 p){
          int x = int(mod(p.x, 4.0)); int y = int(mod(p.y, 4.0));
          int i = x + y * 4;
          float m[16] = float[16](0.,8.,2.,10., 12.,4.,14.,6., 3.,11.,1.,9., 15.,7.,13.,5.);
          return m[i] / 16.0;
        }
        float rnd(float n){ return fract(sin(n * 91.345 + 7.13) * 47453.5453); }
        void main(){
          vec2 uv = vUv;
          float band = 0.0;
          if (uTear > 0.0) {   // the picture loses its hold: it slips upward, bands of it jump sideways, a few hang on to one column
            uv.y = fract(uv.y + (rnd(uSlip) > 1.0 - 0.35 * uTear ? rnd(uSlip + 3.0) * 0.5 : 0.0));
            float row = floor(uv.y * uRes.y / 6.0), blk = floor(row / (2.0 + floor(rnd(uSlip + 1.0) * 5.0)));
            band = rnd(blk + uSlip * 17.0) < 0.45 * uTear ? 1.0 : 0.0;
            uv.x = fract(uv.x + band * (rnd(blk * 3.0 + uSlip) - 0.5) * 0.5 * uTear + (rnd(row + uSlip * 5.0) - 0.5) * 0.02 * uTear);
            if (rnd(blk + uSlip * 29.0) < 0.10 * uTear) uv.x = floor(uv.x * 9.0) / 9.0;
          }
          float w = smoothstep(0.7, 1.0, uDread) * uWobble;
          uv.x += sin(uv.y * 38.0 + uTime * 2.0) * 0.0025 * w;
          uv.y += sin(uv.x * 22.0 + uTime * 1.3) * 0.002 * w;
          vec3 c = texture2D(tDiffuse, uv).rgb;
          if (w > 0.0) { c.r = texture2D(tDiffuse, uv + vec2(0.0025 * w, 0.0)).r; c.b = texture2D(tDiffuse, uv - vec2(0.0025 * w, 0.0)).b; }
          if (uTear > 0.0) { float o = 0.02 * uTear * (0.4 + band); c.r = texture2D(tDiffuse, vec2(fract(uv.x + o), uv.y)).r; c.b = texture2D(tDiffuse, vec2(fract(uv.x - o + 1.0), uv.y)).b;
            if (band > 0.0 && rnd(uSlip + floor(uv.y * 40.0)) < 0.25) c = c.brg * 1.3; }
          float l = dot(c, vec3(0.299, 0.587, 0.114));
          c = mix(vec3(l), c, uSat) * uTint;
          float warm = clamp((c.r - c.b) * 2.2 + (c.g - c.b) * 0.6, 0.0, 1.0);   // reds and yellows lose their colour before blues and greens
          c = mix(c, vec3(dot(c, vec3(0.299, 0.587, 0.114))), uDrain * warm);
          if (uKeepRed > 0.0) { vec3 s0 = texture2D(tDiffuse, uv).rgb; float keep = smoothstep(0.3, 0.55, s0.r) * (1.0 - smoothstep(0.2, 0.4, max(s0.g, s0.b) / max(s0.r, 0.001)));
            c = mix(c, s0 * vec3(1.1, 0.9, 0.9), keep * uKeepRed); }   // the Edge (systems/edge.js): its red points are the one colour the dread does not drain
          vec2 q = vUv - 0.5;
          if (uGlass > 0.0) {   // the glass: a hard round view, a dark stepped rim, black outside (pixel-crisp at the half-resolution target)
            float gr = length(vec2(q.x * uRes.x / uRes.y, q.y)), R = mix(0.9, 0.44, uGlass);
            c *= gr > R ? 1.0 - uGlass : gr > R - 0.025 ? 1.0 - 0.6 * uGlass : 1.0;
          }
          c *= 1.0 - uVig * dot(q, q) * 1.6;
          float d = bayer(floor(vUv * uRes));
          c += (d - 0.5) / 28.0 * uDither;
          c = max(c, 0.0); c = floor(sqrt(c) * 31.0 + 0.5) / 31.0; c *= c;   // 15-bit colour, stepped in gamma space: the dark bands of the night keep their steps (audit)
          gl_FragColor = vec4(c, 1.0);
        }`,
      depthTest: false, depthWrite: false,
    });
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.Float32BufferAttribute([-1, -1, 0, 3, -1, 0, -1, 3, 0], 3));
    geo.setAttribute('uv', new THREE.Float32BufferAttribute([0, 0, 2, 0, 0, 2], 2));
    this.quad = new THREE.Mesh(geo, this.material);
    this.quad.frustumCulled = false;
    this.scene = new THREE.Scene();
    this.scene.add(this.quad);
    this.cam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
  }

  resize(cssW, cssH) {
    const scale = Math.max(2, Math.round(cssH / 270));
    const w = Math.max(160, Math.ceil(cssW / scale)), h = Math.max(120, Math.ceil(cssH / scale));
    this.target.setSize(w, h);
    this.material.uniforms.uRes.value.set(w, h);
    this.internal = { w, h };
    return this.internal;
  }

  render(scene, camera) {
    const r = this.renderer;
    r.info.reset();
    r.setRenderTarget(this.target);
    r.clear();
    r.render(scene, camera);
    r.setRenderTarget(null);
    r.render(this.scene, this.cam);
  }
}
