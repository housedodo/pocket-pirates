// The Arch's shaders. Stone: a small procedural tile laid on in world space from three sides (no stretching round the curve),
// blended by height and by which way the face looks, with the old console's vertex snap, ordered dither and stepped colour.
// Water: the mirror and what shows through it.
import * as THREE from 'three';
import { U } from '../../psx.js';
import { ARCH_LOOK as A } from './params.js';

export const shared = {
  uFogC: { value: new THREE.Color('#b9ad94') }, uFogN: { value: 120 }, uFogF: { value: 620 }, uT: { value: 0 },
  uAbyss: { value: new THREE.Color('#0a1a15') },
  uClip: { value: 0 },   // 1 while the mirror is drawn: nothing under the water may show in a reflection
};

/** a 128 tile that wraps: r grain, g downward streaks, b fracture lines, a broad blotches */
function stoneTile() {
  const S = 128, data = new Uint8Array(S * S * 4);
  const hash = (x, y) => { let h = Math.imul(x, 374761393) ^ Math.imul(y, 668265263); h = Math.imul(h ^ (h >>> 13), 1103515245); return ((h ^ (h >>> 16)) >>> 0) / 4294967295; };
  const value = (u, v, fx, fy, seed) => {   // value noise with fx by fy cells across the tile
    const x = u * fx, y = v * fy, i = Math.floor(x), j = Math.floor(y), e = (t) => t * t * (3 - 2 * t), a = e(x - i), b = e(y - j);
    const at = (p, q) => hash(((p % fx) + fx) % fx + seed * 131, ((q % fy) + fy) % fy + seed * 17);
    return (at(i, j) * (1 - a) + at(i + 1, j) * a) * (1 - b) + (at(i, j + 1) * (1 - a) + at(i + 1, j + 1) * a) * b;
  };
  const line = (n, w) => Math.max(0, 1 - Math.abs(n * 2 - 1) * w);
  for (let j = 0; j < S; j++) for (let i = 0; i < S; i++) {
    const u = i / S, v = j / S, warp = (value(u, v, 6, 6, 9) - 0.5) * 0.12;
    const grain = value(u, v, 16, 16, 1) * 0.5 + value(u, v, 48, 48, 2) * 0.3 + value(u, v, 128, 128, 3) * 0.2;
    const streak = value(u + warp, v, 24, 3, 4) * 0.7 + value(u + warp, v, 64, 6, 5) * 0.3;
    const crack = Math.max(line(value(u + warp * 2, v, 10, 3, 6), 11), line(value(u, v + warp, 5, 9, 7), 16) * 0.6);
    const blot = value(u, v, 5, 5, 8) * 0.65 + value(u, v, 13, 13, 10) * 0.35;
    data.set([grain * 255, streak * 255, crack * 255, blot * 255], (j * S + i) * 4);
  }
  const t = new THREE.DataTexture(data, S, S, THREE.RGBAFormat);
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.magFilter = THREE.NearestFilter; t.minFilter = THREE.NearestMipmapLinearFilter; t.generateMipmaps = true;
  t.needsUpdate = true;
  return t;
}

const NOISE = /* glsl */`
float h3(vec3 p){ p = fract(p * 0.3183099 + vec3(0.1, 0.2, 0.3)); p *= 17.0; return fract(p.x * p.y * p.z * (p.x + p.y + p.z)); }
float n3(vec3 x){ vec3 i = floor(x), f = fract(x); f = f * f * (3.0 - 2.0 * f);
  return mix(mix(mix(h3(i), h3(i + vec3(1,0,0)), f.x), mix(h3(i + vec3(0,1,0)), h3(i + vec3(1,1,0)), f.x), f.y),
             mix(mix(h3(i + vec3(0,0,1)), h3(i + vec3(1,0,1)), f.x), mix(h3(i + vec3(0,1,1)), h3(i + vec3(1,1,1)), f.x), f.y), f.z); }`;
export const stoneMaterial = () => new THREE.ShaderMaterial({
  uniforms: {
    ...shared,
    uTile: { value: stoneTile() }, uScale: { value: A.texScale },
    uWetH: { value: A.wetHeight }, uSaltH: { value: A.saltHeight }, uSalt: { value: A.salt }, uMoss: { value: A.mossSlope }, uAO: { value: A.aoStrength },
    uGrid: { value: new THREE.Vector2(...A.snap) }, uLevels: { value: A.levels }, uDith: { value: A.dither },
  },
  side: THREE.DoubleSide,
  vertexShader: /* glsl */`
    uniform vec2 uGrid;
    attribute vec3 tint; attribute float kind; attribute float occ; varying vec3 vW; varying vec3 vN; varying vec3 vC; varying float vK; varying float vO;
    void main(){ vec4 w = modelMatrix * vec4(position, 1.0); vW = w.xyz; vN = normalize(mat3(modelMatrix) * normal); vC = tint; vK = kind; vO = occ;
      gl_Position = projectionMatrix * viewMatrix * w;
      if (gl_Position.w > 0.0) gl_Position.xy = floor(gl_Position.xy / gl_Position.w * uGrid + 0.5) / uGrid * gl_Position.w; }`,
  fragmentShader: /* glsl */`
    uniform vec3 uFogC, uAbyss; uniform float uFogN, uFogF, uT, uScale, uWetH, uSaltH, uSalt, uMoss, uAO, uLevels, uDith, uClip;
    uniform sampler2D uTile;
    varying vec3 vW; varying vec3 vN; varying vec3 vC; varying float vK; varying float vO;
    ${NOISE}
    float bayer2(vec2 a){ a = floor(a); return fract(a.x / 2.0 + a.y * a.y * 0.75); }
    float bayer4(vec2 a){ return bayer2(a * 0.5) * 0.25 + bayer2(a); }
    vec3 retro(vec3 c){ float d = (bayer4(gl_FragCoord.xy * 0.5) - 0.47) * uDith; return pow(floor(sqrt(max(c, 0.0)) * uLevels + 0.5 + d) / uLevels, vec3(2.0)); }
    // the tile from three sides: upright faces keep their streaks running down
    vec4 tile(vec3 p, vec3 w, float s){ return texture2D(uTile, p.zy * s) * w.x + texture2D(uTile, p.xz * s) * w.y + texture2D(uTile, p.xy * s) * w.z; }
    void main(){
      if (uClip > 0.5 && vW.y < 0.0) discard;
      vec3 V = normalize(cameraPosition - vW), N = normalize(vN); if (dot(N, V) < 0.0) N = -N;
      float dist = length(cameraPosition - vW);
      if (vK > 2.5 && vK < 3.5) {   // the light from below
        float fl = 0.85 + 0.15 * n3(vW * 0.3 + uT * 0.4);
        gl_FragColor = vec4(mix(uAbyss, vC * fl * 0.85, exp(-max(0.0, -vW.y) * 0.02)), 1.0); return; }
      float masonry = step(0.5, vK) * step(vK, 1.5), grass = step(3.5, vK) * step(vK, 4.5);
      float rock = max(step(vK, 0.5), step(4.5, vK) * 0.6);
      vec3 p = vW, w = pow(abs(N), vec3(4.0)); w /= w.x + w.y + w.z;
      vec4 a = tile(p, w, uScale), b = tile(p + 17.3, w, uScale * 3.7);
      float grain = a.r * 0.5 + b.r * 0.5, crack = max(a.b, b.b * 0.6), ragged = n3(p * 0.45) - 0.5;
      vec3 col = vC * (0.62 + 0.75 * grain);
      col *= 1.0 - (0.62 * crack + 0.3 * (1.0 - smoothstep(0.25, 0.6, a.g))) * rock;          // fractures and rain grooves
      col = mix(col, vec3(0.13, 0.14, 0.15), smoothstep(0.55, 0.85, b.g) * 0.35 * rock);      // cold bright ridges
      // salt: a pale crust over the tide, running down in streaks
      float band = smoothstep(uWetH * 0.7, uWetH + 1.2, p.y + ragged * 2.0) * (1.0 - smoothstep(uWetH + 1.5, uWetH + uSaltH, p.y + ragged * 5.0));
      float crust = smoothstep(0.4, 0.68, a.g * 0.6 + b.r * 0.4) * band;
      float drip = smoothstep(0.66, 0.82, a.g) * smoothstep(0.45, 0.65, a.a) * (1.0 - abs(N.y)) * smoothstep(uWetH, uWetH + 4.0, p.y);
      col = mix(col, vec3(0.37, 0.40, 0.38), clamp(crust + drip * 0.55, 0.0, 1.0) * uSalt * rock);
      if (masonry > 0.5) {   // courses and joints
        float course = floor(p.y / 1.3), along = (abs(vN.x) > 0.6 ? p.z : p.x) + mod(course, 2.0) * 1.2;
        float j = max(1.0 - smoothstep(0.02, 0.09, abs(fract(p.y / 1.3 + 0.5) - 0.5) * 1.3), (1.0 - smoothstep(0.02, 0.09, abs(fract(along / 2.4 + 0.5) - 0.5) * 2.4)) * step(abs(vN.y), 0.6));
        col *= 1.0 - 0.55 * j;
        col *= 0.84 + 0.32 * h3(vec3(course, floor(along / 2.4), 3.0));
        col = mix(col, vec3(0.05, 0.08, 0.04), smoothstep(0.55, 0.8, a.a) * 0.5);           // old growth in blotches
      }
      // moss and lichen where the face looks up, and thinly in the sheltered grooves
      float soil = N.y + ragged * 0.55 + (a.a - 0.5) * 0.7 + vO * 0.35;
      float moss = smoothstep(uMoss, uMoss + 0.22, soil) * smoothstep(uWetH, uWetH + 2.5, p.y) * (1.0 - grass);
      col = mix(col, mix(vec3(0.045, 0.065, 0.022), vec3(0.15, 0.16, 0.055), b.r) * (0.7 + 0.8 * grain), moss * 0.92);
      col = mix(col, vec3(0.27, 0.31, 0.24), smoothstep(0.68, 0.78, b.a) * smoothstep(0.1, 0.5, N.y + ragged) * step(uWetH, p.y) * 0.55 * (1.0 - grass));
      // the tide: slick and near black, green with weed, the same on basalt and on cut stone
      float wet = (1.0 - smoothstep(uWetH * 0.45, uWetH, p.y + ragged * 2.2)) * smoothstep(-3.0, -0.5, p.y) * (1.0 - grass);
      col = mix(col, col * vec3(0.34, 0.45, 0.34) + vec3(0.004, 0.012, 0.006), wet);
      col = mix(col, col * vec3(0.55, 0.8, 0.55), (1.0 - smoothstep(-2.0, 0.6, p.y)) * (0.4 + 0.6 * a.a) * (1.0 - masonry * 0.6));
      // light: a low overcast sun from the near side, the pale sky above, a warm edge from the far opening, dark in the hollows
      vec3 L = normalize(vec3(0.35, 0.55, -0.62)), back = normalize(vec3(0.0, 0.22, 1.0));
      float sun = max(dot(N, L), 0.0), sky = 0.5 + 0.5 * N.y, rim = pow(max(dot(N, back), 0.0), 1.5);
      float ao = 1.0 - clamp(vO * uAO * 1.15, 0.0, 0.88);
      vec3 lit = col * (vec3(1.02, 0.93, 0.8) * sun * (0.45 + 0.55 * ao) + mix(vec3(0.11, 0.12, 0.12), vec3(0.5, 0.54, 0.57), sky) * ao + vec3(0.95, 0.8, 0.6) * rim * 0.6);
      lit += vec3(0.8, 0.86, 0.9) * pow(max(dot(N, normalize(L + V)), 0.0), 40.0) * (0.015 + 0.28 * wet) * grain * ao;   // wet stone shines
      lit += uFogC * pow(1.0 - max(dot(N, V), 0.0), 4.0) * (0.03 + 0.14 * wet) * (1.0 - grass);
      if (p.y < 0.0) {   // seen through the water: greener and darker the further the light has come through it
        float deep = -p.y, through = dist * deep / max(cameraPosition.y - p.y, 0.1);
        float caustic = pow(1.0 - abs(n3(vec3(p.x * 0.5, uT * 0.5, p.z * 0.5)) * 2.0 - 1.0), 8.0) * max(N.y, 0.0) * exp(-deep * 0.09);
        lit += vec3(0.55, 0.62, 0.42) * caustic * 0.35;
        lit = mix(uAbyss, lit * vec3(0.72, 0.92, 0.76), exp(-through * 0.006 - deep * 0.044));
        lit += vec3(0.5, 0.38, 0.17) * smoothstep(18.0, 55.0, deep) * max(N.z * -1.0 + N.y * 0.5, 0.0) * 0.35;   // the glow catches what is near it
      }
      gl_FragColor = vec4(retro(mix(lit, uFogC, smoothstep(uFogN, uFogF, dist))), 1.0);
    }`,
});

/** the water: the mirror, the ripples, and how much of what is below comes through. At the box's edge it becomes the game's still water */
export function waterMaterial(target, matrix, ARCH) {
  return new THREE.ShaderMaterial({
    transparent: true,
    uniforms: { ...shared, uMirror: { value: target.texture }, uMat: { value: matrix }, uDeepC: U.uDeep, uSkyHorC: U.uSkyHor, uLightL: U.uLight, uBox: { value: new THREE.Vector4(ARCH.x, ARCH.z, ARCH.hx, ARCH.hz) }, uShip: { value: new THREE.Vector4(0, 0, 0, 0) } },
    vertexShader: /* glsl */`
      uniform mat4 uMat; varying vec3 vW; varying vec4 vM;
      void main(){ vec4 w = modelMatrix * vec4(position, 1.0); vW = w.xyz; vM = uMat * w; gl_Position = projectionMatrix * viewMatrix * w; }`,
    fragmentShader: /* glsl */`
      uniform sampler2D uMirror; uniform vec3 uFogC, uAbyss, uDeepC, uSkyHorC; uniform float uFogN, uFogF, uT, uLightL; uniform vec4 uBox, uShip;
      varying vec3 vW; varying vec4 vM;
      ${NOISE}
      float surf(vec2 p){ return n3(vec3(p * 0.22 + vec2(uT * 0.11, uT * 0.04), uT * 0.12)) * 0.6 + n3(vec3(p * 0.75 - vec2(uT * 0.09, -uT * 0.13), uT * 0.2)) * 0.28 + n3(vec3(p * 2.6 + uT * 0.3, uT * 0.4)) * 0.12; }
      void main(){
        float dist = length(cameraPosition - vW);
        vec2 p = vW.xz; float e = 0.18, h = surf(p);
        vec2 g = vec2(surf(p + vec2(e, 0.0)) - h, surf(p + vec2(0.0, e)) - h) / e;
        // rings where the Gull lies
        float ds = length(p - uShip.xy); float ring = sin(ds * 2.2 - uT * 5.0) * exp(-ds * 0.16) * uShip.z;
        g += (p - uShip.xy) / max(ds, 0.01) * ring * 0.5;
        float calm = 1.0 - smoothstep(80.0, 320.0, dist) * 0.7;
        vec3 N = normalize(vec3(-g.x * 0.3 * calm, 1.0, -g.y * 0.3 * calm)), V = normalize(cameraPosition - vW);
        vec2 uv = vM.xy / vM.w + N.xz * 0.04;
        vec3 mir = texture2D(uMirror, clamp(uv, 0.001, 0.999)).rgb * vec3(0.9, 0.95, 0.92);
        float fres = 0.08 + 0.8 * pow(1.0 - clamp(dot(N, V), 0.0, 1.0), 3.0);
        float body = 0.17;   // the green of the water itself
        float a = clamp(fres + body, 0.0, 0.97);
        vec3 col = (mir * fres + uAbyss * 1.4 * body) / a;
        vec3 L = normalize(vec3(0.05, 0.22, 1.0));   // the bright lane toward the far opening
        col += vec3(1.0, 0.85, 0.58) * pow(max(dot(reflect(-V, N), L), 0.0), 220.0) * 0.9;
        col = mix(col, uFogC, smoothstep(uFogN, uFogF, dist));
        vec2 q = abs(p - uBox.xy); float edge = max(q.x - uBox.z, q.y - uBox.w);
        float out1 = smoothstep(-45.0, -2.0, edge);
        vec3 sea = mix(uDeepC * 0.7, uSkyHorC, 0.3) * (0.3 + 0.7 * uLightL);
        float gl = 1.0 - clamp(V.y * 3.0, 0.0, 1.0); sea = mix(sea, uSkyHorC * (0.4 + 0.6 * uLightL), gl * gl * 0.35);   // as the game's sea does, far off
        sea = mix(sea, uFogC, smoothstep(uFogN, uFogF, dist));
        gl_FragColor = vec4(mix(col, sea, out1), mix(a, 1.0, out1));
      }`,
  });
}
