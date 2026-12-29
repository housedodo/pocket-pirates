// One flat shader for the whole place: a colour, no light, no fog of the game's kind, no vertex wobble, no waves. Swaps between
// variants are an ordered dither: each variant owns a slice [lo, hi) of the pattern, so two sharing a blend never overlap.
import * as THREE from 'three';

export const BAYER = /* glsl */`
float hb2(vec2 a) { a = floor(a); return fract(dot(a, vec2(0.5, a.y * 0.75))); }
float hb4(vec2 a) { return hb2(0.5 * a) * 0.25 + hb2(a); }`;   // the same pattern the sea is cut with (ocean.js bay4)

/** raw screen colour: the post pass writes what it is given */
export const col = (hex) => new THREE.Color().setHex(hex, THREE.LinearSRGBColorSpace);
export const haze = { uHaze: { value: new THREE.Color() }, uHazeK: { value: 0 } };   // how far the game's air still lies over it

export function flat(hex, extra = {}) {
  return new THREE.ShaderMaterial({
    side: THREE.DoubleSide, ...extra,
    uniforms: { ...haze, uCol: { value: col(hex) }, uCol2: { value: col(hex) }, uMix: { value: 0 }, uLo: { value: 0 }, uHi: { value: 1 } },
    vertexShader: 'varying vec3 vW; void main(){ vec4 w = modelMatrix * vec4(position, 1.0); vW = w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }',
    fragmentShader: /* glsl */`uniform vec3 uCol, uCol2, uHaze; uniform float uMix, uLo, uHi, uHazeK; varying vec3 vW; ${BAYER}
      void main(){ float t = hb4(gl_FragCoord.xy); if (t < uLo || t >= uHi) discard;
        float far = smoothstep(60.0, 420.0, distance(cameraPosition, vW));
        gl_FragColor = vec4(mix(mix(uCol, uCol2, uMix), uHaze, uHazeK * far), 1.0); }`,
  });
}
