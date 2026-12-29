// The Arch (owner, 2026-12-29, from a reference picture: a great stone arch over still water, with stairs and arches down in it).
// The one place that is NOT drawn like the rest of the game, on purpose (owner: "disregard the styling sheet for this one ...
// different than the rest so it seems very out of place"): as the Gull comes near, the picture sharpens from the game's chunky
// pixels to full resolution, the dither and the vertex wobble stop, and it has its own still evening whatever the hour and the
// dread. Its own shaders (fine-grained stone, barnacles, wet waterline), its own water with a true reflection, and under it a
// building that goes down further than the sea does. Wordless, like the other strange places. All procedural.
import * as THREE from 'three';
import { U } from '../psx.js';
import { scene } from '../core/engine.js';
import { ocean } from '../core/engine.js';
import { smoothstep } from '../util.js';

export const ARCH = { x: -1612, z: 555, hx: 150, hz: 170 };   // hx, hz: the box where the game's sea is cut away and ours is drawn
const SHARP_FULL = 170, SHARP_FAR = 340, SHOW = 900;

/** 0 away from it .. 1 close: how much of the other picture there is */
let near = 0, built = null;
export const archNear = () => near;

// ------------------------------------------------------------------ making the stone
const rand = (s) => () => ((s = (s * 16807) % 2147483647) - 1) / 2147483646;
/** a list of triangles with a tint and a kind (0 rock, 1 dressed masonry, 2 barnacle, 3 lit from within) */
function mesh() {
  const P = [], C = [], K = [];
  return {
    P, C, K,
    tri(a, b, c, col, kind) { P.push(a.x, a.y, a.z, b.x, b.y, b.z, c.x, c.y, c.z); for (let i = 0; i < 3; i++) { C.push(col.r, col.g, col.b); K.push(kind); } },
    shade(a, b, c, ca, cb, cc, kind) { P.push(a.x, a.y, a.z, b.x, b.y, b.z, c.x, c.y, c.z); for (const q of [ca, cb, cc]) { C.push(q.r, q.g, q.b); K.push(kind); } },
    geo(g, m, col, kind) {
      const q = g.index ? g.toNonIndexed() : g, p = q.attributes.position, v = [new THREE.Vector3(), new THREE.Vector3(), new THREE.Vector3()];
      for (let i = 0; i < p.count; i += 3) { for (let j = 0; j < 3; j++) v[j].fromBufferAttribute(p, i + j).applyMatrix4(m); this.tri(v[0], v[1], v[2], col, kind); }
    },
    done() {
      const g = new THREE.BufferGeometry();
      g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3));
      g.setAttribute('tint', new THREE.Float32BufferAttribute(C, 3));
      g.setAttribute('kind', new THREE.Float32BufferAttribute(K, 1));
      g.computeVertexNormals();   // not indexed: every face flat, so the breaks in the stone stay hard
      return g;
    },
  };
}

// ---- the rock: ONE mass, after the Azure Window on Gozo (owner, 2026-12-29: "a bit smaller, not too many different stones but
// rather more even, like this arch in Malta"). A side view traced as an outline, given a thickness, weathered by noise and cut into
// beds, then skinned. The outline is in the reference picture's own pixels: u across as seen coming from the north, y up.
const OUTLINE = [
  // the broken end of the slab: rounded back, drooping, a bite out of it
  [190, 330], [260, 292], [350, 290], [550, 268], [720, 262], [900, 238], [1010, 250], [1100, 232], [1250, 225], [1420, 218],
  // the far end has come down in steps: ledge under ledge to the sea, nothing sheared off flat
  [1400, 225], [1425, 300], [1500, 335], [1492, 420], [1580, 452], [1570, 540], [1650, 575], [1668, 665], [1760, 700], [1772, 778], [1868, 815], [1885, 870], [1955, 915],
  [1150, 915], [1145, 820], [1150, 640], [1178, 520], [1165, 462], [1110, 405], [1048, 342], [990, 352], [885, 374], [832, 420], [780, 468], [755, 560], [718, 648], [690, 742], [662, 800], [650, 915],
  // the pier's own fallen side, the slot, and the slab's tip worn to a blunt nose
  [20, 915], [45, 860], [120, 830], [105, 765], [172, 722], [128, 640], [72, 545], [84, 512], [190, 484], [455, 472], [455, 461], [230, 452], [150, 430], [128, 385], [158, 362]].map(([px, py]) => [(px - 910) * 0.072, (830 - py) * 0.072]);
// what has fallen off both ends, lying in the sea and trailing away: [u, y, z, half u, half y, half z]
const FALLEN = [[61, 1.5, 7, 7, 6.5, 6], [71, 0.8, -3, 5.5, 5, 5], [80, 0.3, 4, 4, 3.6, 3.8], [88, 0, -2, 2.6, 2.4, 2.4], [55, 1, 15, 4.5, 4, 4], [65, 0.5, -13, 3.6, 3, 3.4],
  [-58, 1.5, -6, 6, 5.5, 5], [-68, 0.6, 3, 4.6, 4.2, 4], [-77, 0, -3, 3, 2.8, 2.8], [-52, 1, 13, 4.5, 3.8, 4]];
/** how far (u, y) is outside the outline (negative inside) */
function outline(u, y) {
  let d = 1e9, inside = false;
  for (let i = 0, j = OUTLINE.length - 1; i < OUTLINE.length; j = i++) {
    const [ax, ay] = OUTLINE[j], [bx, by] = OUTLINE[i], ex = bx - ax, ey = by - ay, wx = u - ax, wy = y - ay;
    const t = Math.max(0, Math.min(1, (wx * ex + wy * ey) / (ex * ex + ey * ey)));
    d = Math.min(d, (wx - ex * t) ** 2 + (wy - ey * t) ** 2);
    if ((ay > y) !== (by > y) && u < ax + (ex * wy) / ey) inside = !inside;
  }
  return (inside ? -1 : 1) * Math.sqrt(d);
}
const hash = (x, y, z) => { let h = Math.imul(x, 374761393) ^ Math.imul(y, 668265263) ^ Math.imul(z, 1274126177); h = Math.imul(h ^ (h >>> 13), 1103515245); return ((h ^ (h >>> 16)) >>> 0) / 4294967295; };
function noise(x, y, z) {
  const i = Math.floor(x), j = Math.floor(y), k = Math.floor(z), e = (t) => t * t * (3 - 2 * t), a = e(x - i), b = e(y - j), c = e(z - k), l = (p, q, t) => p + (q - p) * t;
  return l(l(l(hash(i, j, k), hash(i + 1, j, k), a), l(hash(i, j + 1, k), hash(i + 1, j + 1, k), a), b),
    l(l(hash(i, j, k + 1), hash(i + 1, j, k + 1), a), l(hash(i, j + 1, k + 1), hash(i + 1, j + 1, k + 1), a), b), c);
}
/** negative inside the stone */
function stone(x, y, z) {
  const u = -x, lintel = smoothstep(26, 34, y), cliff = smoothstep(14, 30, u);
  const end = smoothstep(34, 58, Math.abs(u));   // toward both ends it thins and breaks up
  const half = 11 - 4 * lintel * smoothstep(34, 16, Math.abs(u - 2)) + 4 * cliff - 6 * end;   // thinnest over the way through
  const p = outline(u, y), q = Math.abs(z) - half, round = 2.5;   // (no sharp edge is left on it)
  let d = Math.min(Math.max(p + round, q + round), 0) + Math.hypot(Math.max(p + round, 0), Math.max(q + round, 0)) - round;
  for (const [fu, fy, fz, a, b, c] of FALLEN) d = Math.min(d, (Math.hypot((u - fu) / a, (y - fy) / b, (z - fz) / c) - 1) * Math.min(a, b, c));
  if (d > 5 || d < -5) return d;
  // worn: hollows scooped out of it, more of them and deeper toward the ends
  d += Math.max(0, noise(x * 0.19, y * 0.26, z * 0.19) - 0.56) * (5 + 9 * end) + (noise(x * 0.24, y * 0.3, z * 0.24) - 0.5) * 3 * end;
  d += (noise(x * 0.11, y * 0.09, z * 0.11) - 0.5) * 4.2 + (noise(x * 0.33, y * 0.5, z * 0.33) - 0.5) * 1.5 + (noise(x * 0.9, y * 1.3, z * 0.9) - 0.5) * 0.55;
  const bed = y * 0.42 + noise(x * 0.05, 0, z * 0.05) * 1.6;   // the beds it was laid down in: soft ones weather back
  d += (hash(Math.floor(bed), 7, 3) - 0.5) * 1.1 * smoothstep(0, 0.12, bed - Math.floor(bed)) * smoothstep(1, 0.88, bed - Math.floor(bed));
  d += Math.max(0, 1 - Math.abs(noise(x * 0.16, y * 0.035, z * 0.16) * 2 - 1) * 9) * 0.9 * cliff;   // cracks down the cliff
  d += 1.3 * Math.exp(-((y - 0.8) ** 2) / 2.2);   // the sea's own notch
  return d;
}
/** surface nets: a vertex in every cell the surface passes through, a quad across every edge it cuts */
function skin(field, lo, hi, cell) {
  const nx = Math.ceil((hi[0] - lo[0]) / cell) + 1, ny = Math.ceil((hi[1] - lo[1]) / cell) + 1, nz = Math.ceil((hi[2] - lo[2]) / cell) + 1;
  const V = new Float32Array(nx * ny * nz), at = (i, j, k) => i + nx * (j + ny * k);
  for (let k = 0; k < nz; k++) for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) V[at(i, j, k)] = field(lo[0] + i * cell, lo[1] + j * cell, lo[2] + k * cell);
  const id = new Int32Array(nx * ny * nz).fill(-1), P = [], I = [];
  const C = [[0, 0, 0], [1, 0, 0], [0, 1, 0], [1, 1, 0], [0, 0, 1], [1, 0, 1], [0, 1, 1], [1, 1, 1]];
  const E = [[0, 1], [2, 3], [4, 5], [6, 7], [0, 2], [1, 3], [4, 6], [5, 7], [0, 4], [1, 5], [2, 6], [3, 7]];
  for (let k = 0; k < nz - 1; k++) for (let j = 0; j < ny - 1; j++) for (let i = 0; i < nx - 1; i++) {
    const v = C.map(([a, b, c]) => V[at(i + a, j + b, k + c)]);
    let sx = 0, sy = 0, sz = 0, n = 0;
    for (const [a, b] of E) if ((v[a] < 0) !== (v[b] < 0)) { const t = v[a] / (v[a] - v[b]); sx += C[a][0] + (C[b][0] - C[a][0]) * t; sy += C[a][1] + (C[b][1] - C[a][1]) * t; sz += C[a][2] + (C[b][2] - C[a][2]) * t; n++; }
    if (!n) continue;
    id[at(i, j, k)] = P.length / 3; P.push(lo[0] + (i + sx / n) * cell, lo[1] + (j + sy / n) * cell, lo[2] + (k + sz / n) * cell);
  }
  const quad = (a, b, c, d, flip) => { if (a < 0 || b < 0 || c < 0 || d < 0) return; if (flip) I.push(a, b, c, a, c, d); else I.push(a, c, b, a, d, c); };
  for (let k = 1; k < nz - 1; k++) for (let j = 1; j < ny - 1; j++) for (let i = 1; i < nx - 1; i++) {
    const s0 = V[at(i, j, k)] < 0;
    if ((V[at(i + 1, j, k)] < 0) !== s0) quad(id[at(i, j - 1, k - 1)], id[at(i, j, k - 1)], id[at(i, j, k)], id[at(i, j - 1, k)], s0);
    if ((V[at(i, j + 1, k)] < 0) !== s0) quad(id[at(i - 1, j, k - 1)], id[at(i - 1, j, k)], id[at(i, j, k)], id[at(i, j, k - 1)], s0);
    if ((V[at(i, j, k + 1)] < 0) !== s0) quad(id[at(i - 1, j - 1, k)], id[at(i, j - 1, k)], id[at(i, j, k)], id[at(i - 1, j, k)], s0);
  }
  return { P, I };
}
const HONEY = new THREE.Color('#bd9a63'), PALE = new THREE.Color('#d8c79f'), BUFF = new THREE.Color('#a58455'), FOOT = new THREE.Color('#5a4c36');
function rockArch() {
  const { P, I } = skin(stone, [-94, -7, -21], [86, 50, 22], 0.62);
  const col = [], c = new THREE.Color();
  for (let i = 0; i < P.length; i += 3) {
    const x = P[i], y = P[i + 1], z = P[i + 2];
    c.copy(HONEY).lerp(PALE, smoothstep(0.45, 0.7, noise(x * 0.07, y * 0.13, z * 0.07)) * smoothstep(32, 22, y));   // the pale face under the slab
    c.lerp(PALE, 0.12);   // weathered: less yellow, nearer the sands of the islands
    c.lerp(BUFF, smoothstep(30, 38, y) * 0.7).lerp(FOOT, smoothstep(5.5, 1.5, y + (noise(x * 0.3, y, z * 0.3) - 0.5) * 3));
    col.push(c.r, c.g, c.b);
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3));
  g.setAttribute('tint', new THREE.Float32BufferAttribute(col, 3));
  g.setAttribute('kind', new THREE.Float32BufferAttribute(new Float32Array(P.length / 3), 1));
  g.setIndex(I); g.computeVertexNormals();
  return g;
}
/** the shells on its foot, as their own mesh */
function shells(rock) {
  const M = mesh(), flat = rock.toNonIndexed();
  barnacles(M, rand(1337), flat.attributes.position.array);
  flat.dispose();
  return M.done();
}
/** thousands of small shells where the sea has stood: little six-sided cones on whatever faces the air near the waterline */
function barnacles(M, R, P) {
  const cone = new THREE.ConeGeometry(1, 0.9, 6, 1, true), up = new THREE.Vector3(0, 1, 0), pale = ['#b9b2a0', '#8f897a', '#cfc7b2'].map((c) => new THREE.Color(c));
  const a = new THREE.Vector3(), b = new THREE.Vector3(), c = new THREE.Vector3(), n = new THREE.Vector3(), at = new THREE.Vector3();
  const faces = P.length / 9;
  let made = 0;
  const step = 7919;   // a stride round the faces, so they are spread over the whole foot
  for (let t = 0; t < faces && made < 2400; t++) {
    const i = (t * step) % faces;
    a.fromArray(P, i * 9); b.fromArray(P, i * 9 + 3); c.fromArray(P, i * 9 + 6);
    if (a.y < -0.6 || a.y > 3.2 || R() > 0.3) continue;
    n.subVectors(b, a).cross(at.subVectors(c, a)).normalize(); if (n.y < -0.3) continue;
    const q = new THREE.Quaternion().setFromUnitVectors(up, n);
    for (let k = 0; k < 3; k++) {
      let u = R(), v = R(); if (u + v > 1) { u = 1 - u; v = 1 - v; }
      at.copy(a).addScaledVector(b.clone().sub(a), u).addScaledVector(c.clone().sub(a), v).addScaledVector(n, 0.05);
      const s = 0.09 + R() * R() * 0.22;
      M.geo(cone, new THREE.Matrix4().compose(at, q, new THREE.Vector3(s, s, s)), pale[(R() * 3) | 0], 2); made++;
    }
  }
}

// ------------------------------------------------------------------ what is under the water
const STONE = ['#a39c7c', '#918b70', '#bab28e', '#857f68'].map((c) => new THREE.Color(c));
const GLOW = new THREE.Color('#d8b868');
function box(M, x, y, z, w, h, d, col = STONE[0], kind = 1) {
  M.geo(new THREE.BoxGeometry(w, h, d), new THREE.Matrix4().makeTranslation(x, y, z), col, kind);
}
/** a flight of steps from a top edge, going down as it goes (dx, dz), with the wall under it */
function stairs(M, x, y, z, dx, dz, n, width, rise = 0.9, go = 1.5) {
  for (let i = 0; i < n; i++) {
    const cx = x + dx * go * i, cz = z + dz * go * i, top = y - rise * i, w = dx ? go : width, d = dz ? go : width;
    box(M, cx, top - 1.1, cz, w, 2.2, d, STONE[(i * 3 + 1) % 4]);
    box(M, cx - dx * 0.12, top + 0.06, cz - dz * 0.12, w + Math.abs(dx) * 0.24, 0.18, d + Math.abs(dz) * 0.24, STONE[2]);   // the worn nosing
  }
}
/** an arch of dressed stones in the plane across z, springing at y, half span r */
function vault(M, x, y, z, r, depth) {
  const N = 19;
  for (let i = 0; i < N; i++) {
    const a = Math.PI * (i + 0.5) / N, m = new THREE.Matrix4().compose(
      new THREE.Vector3(x + Math.cos(a) * (r + 1.2), y + Math.sin(a) * (r + 1.2), z),
      new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 0, 1), a), new THREE.Vector3(1, 1, 1));
    M.geo(new THREE.BoxGeometry(2.4, (Math.PI * (r + 1.2)) / N - 0.08, depth), m, STONE[i % 4], 1);
  }
}
function deeps() {
  const M = mesh();
  // square piers standing up to just under the surface, in two rows toward the arch
  for (const [z, top] of [[-84, -1.1], [-56, -0.7], [-28, -1.4], [30, -1.2], [62, -2]]) for (const sd of [-1, 1]) {
    box(M, sd * 19, top - 34, z, 6.5, 68, 6.5, STONE[1]);
    box(M, sd * 19, top - 0.35, z, 8, 0.7, 8, STONE[2]);
    for (const dy of [-12, -27]) box(M, sd * 19, top + dy, z, 7.4, 0.9, 7.4, STONE[2]);
  }
  // the near stairs: down from each side into the middle, landing, then on down and away
  for (const sd of [-1, 1]) {
    stairs(M, sd * 31, -0.8, -76, -sd, 0, 15, 12, 0.66, 1.45);
    box(M, sd * 8, -11.6, -76, 8, 2, 14, STONE[3]);
    stairs(M, sd * 8, -11.2, -68, 0, 1, 16, 6.5, 0.8);
    stairs(M, sd * 27, -5, -40, 0, -1, 11, 6);
  }
  // the long flight that crosses over on nothing
  for (let i = 0; i < 30; i++) { const x = -22 + i * 1.5, y = -12 + i * 0.34; box(M, x, y, -46, 1.56, 0.8, 7, STONE[(i + 2) % 4]); box(M, x, y - 1.1 - Math.sin((i / 29) * Math.PI) * 0.3, -46, 1.56, 1.6, 5.6, STONE[1]); }
  // arches, one behind another, each lower, with a gallery on each
  for (const [z, y, r] of [[-22, -30, 13], [8, -42, 11], [38, -52, 9]]) {
    vault(M, 0, y, z, r, 4);
    for (const sd of [-1, 1]) box(M, sd * (r + 2.4), y - 12, z, 4.8, 24, 4.4, STONE[3]);
    box(M, 0, y + r + 3.2, z, (r + 5) * 2, 1.6, 6, STONE[0]);
    stairs(M, -r - 4, y + r + 2.4, z + 5, 1, 0, (r * 1.3) | 0, 3, 0.7, 1.4);
  }
  // the light at the bottom of it, seen through the arches: there is no lamp there to see
  const DIM = shared.uAbyss.value;
  for (const [z, y, r] of [[-20, -30, 12], [10, -42, 10], [40, -52, 8]]) {
    for (let i = 0; i < 24; i++) for (const [r0, r1, c0, c1] of [[0, r * 0.45, GLOW, GLOW.clone().lerp(DIM, 0.35)], [r * 0.45, r, GLOW.clone().lerp(DIM, 0.35), DIM]]) {
      const at = (a, q) => new THREE.Vector3(Math.cos(a) * q, y + Math.sin(a) * q * (Math.sin(a) < 0 ? 0.5 : 1), z + 3);
      const a0 = Math.PI * 2 * i / 24, a1 = Math.PI * 2 * (i + 1) / 24;
      M.shade(at(a0, r0), at(a0, r1), at(a1, r1), c0, c1, c1, 3); M.shade(at(a0, r0), at(a1, r1), at(a1, r0), c0, c1, c0, 3); }
  }
  return M.done();
}

// ------------------------------------------------------------------ shaders
const shared = {
  uFogC: { value: new THREE.Color('#b9ad94') }, uFogN: { value: 120 }, uFogF: { value: 620 }, uT: { value: 0 },
  uAbyss: { value: new THREE.Color('#0a1a15') },
};
const NOISE = /* glsl */`
float h3(vec3 p){ p = fract(p * 0.3183099 + vec3(0.1, 0.2, 0.3)); p *= 17.0; return fract(p.x * p.y * p.z * (p.x + p.y + p.z)); }
float n3(vec3 x){ vec3 i = floor(x), f = fract(x); f = f * f * (3.0 - 2.0 * f);
  return mix(mix(mix(h3(i), h3(i + vec3(1,0,0)), f.x), mix(h3(i + vec3(0,1,0)), h3(i + vec3(1,1,0)), f.x), f.y),
             mix(mix(h3(i + vec3(0,0,1)), h3(i + vec3(1,0,1)), f.x), mix(h3(i + vec3(0,1,1)), h3(i + vec3(1,1,1)), f.x), f.y), f.z); }`;
const stoneMaterial = () => new THREE.ShaderMaterial({
  uniforms: shared, side: THREE.DoubleSide,
  vertexShader: /* glsl */`
    attribute vec3 tint; attribute float kind; varying vec3 vW; varying vec3 vN; varying vec3 vC; varying float vK;
    void main(){ vec4 w = modelMatrix * vec4(position, 1.0); vW = w.xyz; vN = normalize(mat3(modelMatrix) * normal); vC = tint; vK = kind;
      gl_Position = projectionMatrix * viewMatrix * w; }`,
  fragmentShader: /* glsl */`
    uniform vec3 uFogC, uAbyss; uniform float uFogN, uFogF, uT;
    varying vec3 vW; varying vec3 vN; varying vec3 vC; varying float vK;
    ${NOISE}
    // the grain of the stone at three sizes, and its cracks
    float rough(vec3 p){ vec3 q = p * vec3(0.45, 1.6, 0.45) + n3(p * 0.7) * 2.0;
      float c = smoothstep(0.93, 0.995, 1.0 - abs(n3(q) * 2.0 - 1.0)) * smoothstep(0.45, 0.7, n3(p * 0.33 + 5.0));
      return n3(p * 0.9) * 0.46 + n3(p * 3.1) * 0.32 + n3(p * 11.0) * 0.22 - c * 0.35; }
    void main(){
      vec3 V = normalize(cameraPosition - vW), N = normalize(vN); if (dot(N, V) < 0.0) N = -N;
      float dist = length(cameraPosition - vW);
      if (vK > 2.5) {   // the light from below
        float fl = 0.85 + 0.15 * n3(vW * 0.3 + uT * 0.4);
        vec3 g = vC * fl * 0.85;
        float deep = max(0.0, -vW.y); gl_FragColor = vec4(mix(uAbyss, g, exp(-deep * 0.02)), 1.0); return; }
      float masonry = step(0.5, vK) * step(vK, 1.5);
      vec3 p = vW; float e = 0.06;
      float h = rough(p);
      vec3 grad = vec3(rough(p + vec3(e,0,0)) - h, rough(p + vec3(0,e,0)) - h, rough(p + vec3(0,0,e)) - h) / e;
      float detail = 1.0 - smoothstep(60.0, 220.0, dist);
      N = normalize(N - (grad - N * dot(grad, N)) * (masonry > 0.5 ? 0.12 : 0.22) * detail);
      vec3 col = vC * (0.82 + 0.32 * h);
      col *= 0.92 + 0.16 * n3(p * 0.13);                                             // broad stains
      col = mix(col, col * vec3(1.2, 0.95, 0.7), smoothstep(0.62, 0.85, n3(p * 0.21 + 7.0)) * 0.35);   // rust
      float turf = step(vK, 0.5) * step(5.0, p.y) * smoothstep(0.55, 0.85, N.y * 0.75 + n3(p * 0.3) * 0.55 - 0.08) * smoothstep(0.25, 0.55, n3(p * 0.14 + 3.0));
      col = mix(col, vec3(0.23, 0.33, 0.13) * (0.65 + 0.7 * n3(p * 2.7)), turf * 0.9);
      if (masonry > 0.5) {   // courses and joints
        float course = floor(p.y / 1.3), along = (abs(vN.x) > 0.6 ? p.z : p.x) + mod(course, 2.0) * 1.2;
        float j = max(1.0 - smoothstep(0.02, 0.09, abs(fract(p.y / 1.3 + 0.5) - 0.5) * 1.3), (1.0 - smoothstep(0.02, 0.09, abs(fract(along / 2.4 + 0.5) - 0.5) * 2.4)) * step(abs(vN.y), 0.6));
        col *= 1.0 - 0.55 * j;
        col *= 0.88 + 0.24 * h3(vec3(course, floor(along / 2.4), 3.0));
      }
      // pale lichen dry and high, green weed low and under
      col = mix(col, vec3(0.40, 0.41, 0.27), smoothstep(0.55, 0.8, n3(p * 0.7) * 0.6 + n3(p * 4.0) * 0.4) * smoothstep(0.35, 0.8, N.y) * 0.7);
      float weed = (1.0 - smoothstep(0.3, 2.6, vW.y + n3(p * 0.8) * 1.6)) * (vK > 1.5 ? 0.0 : vW.y < 0.0 && masonry > 0.5 ? 0.3 : 1.0);
      col = mix(col, col * vec3(0.45, 0.62, 0.4), weed * (0.5 + 0.5 * n3(p * 2.3)));
      float wet = (1.0 - smoothstep(0.2, 1.9, vW.y + n3(p * 1.7) * 0.7)) * smoothstep(-3.0, -0.5, vW.y);
      col *= 1.0 - 0.38 * wet;
      // light: a soft low sun from the near side, the pale sky above, a warm edge from the far opening, dark in the hollows
      vec3 L = normalize(vec3(0.35, 0.55, -0.62)), back = normalize(vec3(0.0, 0.22, 1.0));
      float sun = max(dot(N, L), 0.0), sky = 0.5 + 0.5 * N.y, rim = pow(max(dot(N, back), 0.0), 1.5);
      float hollow = 0.72 + 0.28 * smoothstep(0.15, 0.75, h);
      vec3 lit = col * (vec3(1.25, 1.08, 0.86) * sun + mix(vec3(0.14, 0.15, 0.14), vec3(0.62, 0.64, 0.66), sky) * 0.85 + vec3(1.0, 0.78, 0.5) * rim * 0.75) * hollow;
      lit += vec3(1.0, 0.9, 0.7) * pow(max(dot(N, normalize(L + V)), 0.0), 60.0) * (0.06 + 0.7 * wet);   // wet stone shines
      float fres = pow(1.0 - max(dot(N, V), 0.0), 4.0); lit += uFogC * fres * (0.08 + 0.25 * wet);
      if (vW.y < 0.0) {   // seen through the water: greener and darker the further the light has come through it
        float deep = -vW.y, through = dist * deep / max(cameraPosition.y - vW.y, 0.1);
        float caustic = pow(1.0 - abs(n3(vec3(p.x * 0.5, uT * 0.5, p.z * 0.5)) * 2.0 - 1.0), 8.0) * max(N.y, 0.0) * exp(-deep * 0.09);
        lit += vec3(0.55, 0.62, 0.42) * caustic * 0.35;
        lit = mix(uAbyss, lit * vec3(0.72, 0.92, 0.76), exp(-through * 0.006 - deep * 0.044));
        lit += vec3(0.5, 0.38, 0.17) * smoothstep(18.0, 55.0, deep) * max(N.z * -1.0 + N.y * 0.5, 0.0) * 0.35;   // the glow catches what is near it
      }
      gl_FragColor = vec4(mix(lit, uFogC, smoothstep(uFogN, uFogF, dist)), 1.0);
    }`,
});

/** the water: the mirror, the ripples, and how much of what is below comes through. At the box's edge it becomes the game's still water */
function waterMaterial(target, matrix) {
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

// ------------------------------------------------------------------ putting it up
function build() {
  const g = new THREE.Group(), under = new THREE.Group(), mat = stoneMaterial();
  const stoneGeo = rockArch(), rock = new THREE.Mesh(stoneGeo, mat), shell = new THREE.Mesh(shells(stoneGeo), mat), down = new THREE.Mesh(deeps(), mat);
  // the dark it all stands in: walls and floor, so that no sky is seen through the sea
  const pit = new THREE.Mesh(new THREE.BoxGeometry(ARCH.hx * 2, 110, ARCH.hz * 2), new THREE.MeshBasicMaterial({ color: shared.uAbyss.value, side: THREE.BackSide, fog: false }));
  pit.position.y = -55.3;
  pit.geometry.groups.splice(2, 1); pit.material = Array(6).fill(pit.material);   // no lid
  under.add(down, pit);
  const target = new THREE.WebGLRenderTarget(640, 360, { depthBuffer: true }), matrix = new THREE.Matrix4();
  const water = new THREE.Mesh(new THREE.PlaneGeometry(ARCH.hx * 2, ARCH.hz * 2).rotateX(-Math.PI / 2), waterMaterial(target, matrix));
  water.renderOrder = 1;
  g.add(rock, shell, under, water);
  g.position.set(ARCH.x, 0, ARCH.z); g.visible = false; scene.add(g);
  return { g, under, water, target, matrix, mirror: new THREE.PerspectiveCamera() };
}

/** what the ship cannot sail through: the pier and the cliff */
export function archSolids(list) {
  for (const [x, r] of [[27, 10], [40, 11], [58, 8], [68, 6], [77, 4], [-28, 11], [-40, 14], [-52, 11], [-61, 9], [-71, 6], [-80, 4]]) list.push({ x: ARCH.x + x, z: ARCH.z, r });
}

/** main.js, before the fog and sky are set: close by, its own still evening, whatever the hour, the weather and the dread */
const SKY = { skyTop: new THREE.Color('#77807f'), skyHorizon: new THREE.Color('#ecd9b0'), fog: new THREE.Color('#b9ac92'), sun: new THREE.Color('#ffdca0'), deep: new THREE.Color('#163a30') };
export function archLook(stage, ship) {
  near = 1 - smoothstep(SHARP_FULL, SHARP_FAR, Math.hypot(ship.pos.x - ARCH.x, ship.pos.z - ARCH.z));
  if (near <= 0) return;
  const k = near;
  stage.skyTop.lerp(SKY.skyTop, k); stage.skyHorizon.lerp(SKY.skyHorizon, k); stage.fog.lerp(SKY.fog, k);
  if (stage.sunColor) stage.sunColor.lerp(SKY.sun, k);
  stage.deep.lerp(SKY.deep, k);
  stage.fogNear += (150 - stage.fogNear) * k; stage.fogFar += (640 - stage.fogFar) * k;
  stage.light += (0.92 - stage.light) * k;
  if (stage.stars) stage.stars *= 1 - k;
}

const _t = new THREE.Vector3(), _u = new THREE.Vector3(), _f = new THREE.Vector3();
/** main.js, just before the picture is drawn: the sharpening, and the mirror in the water */
export function archFrame(renderer, camera, post, ship, t, wind) {
  const d = Math.hypot(ship.pos.x - ARCH.x, ship.pos.z - ARCH.z), show = d < SHOW;
  const hud = show && near > 0.5;
  document.getElementById('hud').classList.toggle('stone', hud);
  if (!show && !built) { post.sharpen(0); return; }
  if (!built) built = build();
  built.g.visible = show;
  U.uCut.value.set(ARCH.x, ARCH.z, show ? ARCH.hx : 0, ARCH.hz);
  post.sharpen(show ? near : 0);
  if (!show) return;
  const k = near, pu = post.material.uniforms;
  if (k > 0) {   // the other picture: no dither, no wobble, no drained colour
    pu.uDither.value *= 1 - k; pu.uDrain.value *= 1 - k; pu.uWobble.value *= 1 - k; pu.uSat.value += (0.96 - pu.uSat.value) * k;
    pu.uTint.value.lerp(_WHITE, k); pu.uVig.value += (0.42 - pu.uVig.value) * k;
    U.uSnap.value.multiplyScalar(1 + 24 * k * k);
  }
  shared.uT.value = t;
  if (hud && wind) { camera.getWorldDirection(_f); compass(wind.dir - Math.atan2(_f.x, -_f.z)); }
  if (scene.fog) { shared.uFogC.value.copy(scene.fog.color); shared.uFogN.value = scene.fog.near; shared.uFogF.value = scene.fog.far; }
  const W = built.water.material.uniforms;
  W.uShip.value.set(ship.pos.x, ship.pos.z, 0.25 + Math.min(1, Math.abs(ship.speed || 0) / 8), 0);
  // the mirror: the same eye as far under the water as ours is over it
  const M = built.mirror, w = Math.max(320, Math.round(post.internal.w * 0.6)), h = Math.max(180, Math.round(post.internal.h * 0.6));
  if (built.target.width !== w || built.target.height !== h) built.target.setSize(w, h);
  camera.getWorldDirection(_f); _u.set(0, 1, 0).applyQuaternion(camera.quaternion);
  M.position.set(camera.position.x, -camera.position.y, camera.position.z);
  M.up.set(_u.x, -_u.y, _u.z);
  M.lookAt(_t.set(M.position.x + _f.x, M.position.y - _f.y, M.position.z + _f.z));
  M.projectionMatrix.copy(camera.projectionMatrix); M.projectionMatrixInverse.copy(camera.projectionMatrixInverse);
  M.updateMatrixWorld();
  built.matrix.set(0.5, 0, 0, 0.5, 0, 0.5, 0, 0.5, 0, 0, 0.5, 0.5, 0, 0, 0, 1).multiply(M.projectionMatrix).multiply(M.matrixWorldInverse);
  const sea = ocean.mesh.visible;
  ocean.mesh.visible = built.under.visible = built.water.visible = false;
  renderer.setRenderTarget(built.target); renderer.clear(); renderer.render(scene, M); renderer.setRenderTarget(null);
  ocean.mesh.visible = sea; built.under.visible = built.water.visible = true;
}
const _WHITE = new THREE.Color(1, 1, 1);
let rose = null, grit = null;
/** the wind by the Arch: a turned limestone disc and a bronze needle, drawn at the screen's own sharpness (index.html #hud.stone) */
function compass(a) {
  if (!rose) {
    rose = document.createElement('canvas'); rose.id = 'archrose'; rose.width = rose.height = 208; document.getElementById('hud').appendChild(rose);
    grit = Array.from({ length: 700 }, (_, i) => [((i * 97.13) % 1) * 196 - 98, ((i * 41.77 + i * i * 0.013) % 1) * 196 - 98, i % 3]);
  }
  const g = rose.getContext('2d'), disc = (r, fill) => { g.fillStyle = fill; g.beginPath(); g.arc(0, 0, r, 0, Math.PI * 2); g.fill(); };
  const lit = (r, hi, lo) => { const q = g.createLinearGradient(-r, -r, r, r); q.addColorStop(0, hi); q.addColorStop(1, lo); return q; };
  g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, 208, 208); g.translate(104, 104);
  disc(98, lit(98, '#efe0bc', '#9c8258'));
  g.save(); g.beginPath(); g.arc(0, 0, 98, 0, Math.PI * 2); g.clip();
  for (const [x, y, k] of grit) { g.fillStyle = k ? 'rgba(92,70,42,.22)' : 'rgba(255,244,214,.35)'; g.fillRect(x, y, 2, 1.5); }
  g.restore();
  disc(76, lit(76, '#a08861', '#e4d2aa'));   // the hollow cut in it
  g.strokeStyle = 'rgba(70,50,28,.7)'; g.lineWidth = 2;
  for (let i = 0; i < 32; i++) { const r = i % 8 ? (i % 4 ? 68 : 63) : 56; g.beginPath(); g.moveTo(Math.sin(i * Math.PI / 16) * 73, -Math.cos(i * Math.PI / 16) * 73); g.lineTo(Math.sin(i * Math.PI / 16) * r, -Math.cos(i * Math.PI / 16) * r); g.stroke(); }
  g.rotate(a);
  g.shadowColor = 'rgba(30,18,6,.5)'; g.shadowBlur = 6; g.shadowOffsetX = 3; g.shadowOffsetY = 5;
  const half = (s, col) => { g.fillStyle = col; g.beginPath(); g.moveTo(0, -66); g.lineTo(s * 16, 10); g.lineTo(0, -2); g.closePath(); g.fill(); };
  half(-1, '#8a6a34'); half(1, '#4f3a1c');
  g.fillStyle = '#4f3a1c'; g.fillRect(-2.5, -4, 5, 52);
  disc(9, lit(9, '#d9b466', '#5c431e'));
  g.shadowColor = 'transparent';
}
