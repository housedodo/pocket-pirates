// The captain's own paint on the Gull (owner, 2026-12-24: "paint your sails, with a full on color palette and grid so people can
// design their own sails and flag"). A design is a flat string, six hex letters a cell ('......' = bare cloth), row by row from the
// top. It is drawn into a small canvas and laid over the mainsail and the pennant as their own faces, one a side, so a design (and any
// lettering in it) reads the right way round from port and from starboard. Saved in state.custom.art. The screen is ui/sailpaint.js.
import * as THREE from 'three';
import { Builder } from './builder.js';
import { TILE } from './textures.js';
import { psxMaterial } from './psx.js';
import { sunModel } from './painted.js';
import { lerp } from './util.js';

export const ART_SIZE = { sail: { w: 24, h: 32 }, flag: { w: 24, h: 14 } };
export const EMPTY = '......';
export const readArt = (s, kind) => { const { w, h } = ART_SIZE[kind]; return Array.from({ length: w * h }, (_, i) => { const c = (s || '').substr(i * 6, 6); return /^[0-9a-f]{6}$/i.test(c) ? c : null; }); };
export const writeArt = (cells) => (cells.some(Boolean) ? cells.map((c) => c || EMPTY).join('') : '');

// the mainsail's surface (the same curve and the same 4 x 5 facets as ship.js buildMainsail, so the paint lies flat on the cloth)
const sailPt = (u, v) => { const len = lerp(3.5, 1.5, v); return [0.75 * Math.sin(Math.PI * u) * Math.sin(Math.PI * (0.12 + 0.76 * v)), 0.2 + v * 5.0, 0.12 + u * len]; };
/** how long the boom-to-gaff row is at height v, as a share of the foot: the editor draws the sail this shape */
export const sailWidth = (v) => lerp(3.5, 1.5, v) / 3.5;
const GU = 4, GV = 5, LIFT = 0.018;

function face(b, a, c, d, e, uvs) {   // a quad with its own texture coordinates (Builder.quad writes atlas ones)
  const n = b.uv.length; b.quad(a, c, d, e, '#ffffff', TILE.white);
  const [ua, uc, ud, ue] = uvs; b.uv.splice(n, b.uv.length - n, ...ua, ...uc, ...ud, ...ua, ...ud, ...ue);
}
const newBuilder = () => { const b = new Builder(); b.doubleSided = true; b.ambient = 0.8; b.grime = 0; return b; };

function sailGeo(belly) {
  const b = newBuilder();
  for (const sd of [1, -1]) for (let i = 0; i < GU; i++) for (let j = 0; j < GV; j++) {
    const at = [[i, j], [i + 1, j], [i + 1, j + 1], [i, j + 1]];
    const p = at.map(([x, y]) => { const q = sailPt(x / GU, y / GV); return [q[0] + sd * LIFT, q[1], q[2]]; });
    face(b, ...p, at.map(([x, y]) => [sd * belly > 0 ? 1 - x / GU : x / GU, y / GV]));   // the mast is on the left seen from port, on the right from starboard; a belly blown the other way (scale.x < 0) swaps the two faces
  }
  return b.geometry();
}

// the pennant's shapes as triangles in (along, up), the same points as ship.js flagShape
const SHAPES = {
  pennant: [[[0, 0.35], [0, -0.05], [1.7, 0.15]]],
  swallow: [[[0, 0.4], [0, -0.1], [1.2, 0.15]], [[0, 0.4], [1.2, 0.15], [1.8, 0.4]], [[0, -0.1], [1.8, -0.1], [1.2, 0.15]]],
  banner: [[[0, 0.45], [0, -0.15], [1.3, -0.15]], [[0, 0.45], [1.3, -0.15], [1.3, 0.45]]],
  streamer: [[[0, 0.22], [0, 0], [3.2, 0.11]]],
};
const bounds = (tris) => { const all = tris.flat(), z = all.map((p) => p[0]), y = all.map((p) => p[1]); return { len: Math.max(...z), lo: Math.min(...y), hi: Math.max(...y) }; };
/** the flag's cloth in the design's own square: triangles of [u, v] in 0..1, v up */
export function flagMask(shape) {
  const tris = SHAPES[shape] || SHAPES.pennant, { len, lo, hi } = bounds(tris);
  return tris.map((t) => t.map(([z, y]) => [z / len, (y - lo) / (hi - lo)]));
}
function flagGeo(shape) {
  const b = newBuilder(), tris = SHAPES[shape] || SHAPES.pennant, mask = flagMask(shape);
  for (const sd of [1, -1]) tris.forEach((t, k) => {
    const n = b.uv.length;
    b.tri(...t.map(([z, y]) => [sd * LIFT, y, z]), '#ffffff', TILE.white);
    b.uv.splice(n, b.uv.length - n, ...mask[k].flatMap(([u, v]) => [sd > 0 ? 1 - u : u, v]));
  });
  return b.geometry();
}

const PX = 4;   // texture pixels a cell: enough for a little weave in the paint
function layer(kind) {
  const { w, h } = ART_SIZE[kind], cv = document.createElement('canvas'); cv.width = w * PX; cv.height = h * PX;
  const tex = new THREE.CanvasTexture(cv); tex.magFilter = tex.minFilter = THREE.NearestFilter; tex.generateMipmaps = false; tex.colorSpace = THREE.SRGBColorSpace;
  const mat = sunModel(psxMaterial({ map: tex, vertexColors: true, dark: true, noglow: true, alphaTest: 0.5, side: THREE.DoubleSide, polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -2, key: 'Art' }), { amb: 0.8, thru: true });
  const mesh = new THREE.Mesh(new THREE.BufferGeometry(), mat); mesh.visible = false;
  let now = null;
  return { mesh, paint(s) {
    if (s === now) return; now = s;
    const g = cv.getContext('2d'); g.clearRect(0, 0, cv.width, cv.height);
    readArt(s, kind).forEach((c, i) => {
      if (!c) return; const x = (i % w) * PX, y = Math.floor(i / w) * PX;
      g.fillStyle = '#' + c; g.fillRect(x, y, PX, PX);
      for (let k = 0; k < PX * PX; k += 1) if (((x + (k % PX)) * 7 + (y + Math.floor(k / PX)) * 13) % 11 === 0) { g.fillStyle = 'rgba(40,24,10,.16)'; g.fillRect(x + (k % PX), y + Math.floor(k / PX), 1, 1); }   // weave and weather
    });
    tex.needsUpdate = true; mesh.visible = !!s;
  } };
}

/** the two painted layers; ship.js hangs `sail` on the mainsail and `flag` on the bright pennant (the dread's skull flag stays the dread's) */
export function makeShipArt() {
  const sail = layer('sail'), flag = layer('flag');
  const sides = { 1: sailGeo(1), '-1': sailGeo(-1) };
  sail.mesh.geometry = sides[1];
  let shape = null;
  return { sail: sail.mesh, flag: flag.mesh, belly(s) { const g = sides[s < 0 ? -1 : 1]; if (sail.mesh.geometry !== g) sail.mesh.geometry = g; }, set(art, flagShapeId) {
    if (shape !== flagShapeId) { shape = flagShapeId; flag.mesh.geometry.dispose(); flag.mesh.geometry = flagGeo(shape); }
    sail.paint((art && art.sail) || ''); flag.paint((art && art.flag) || '');
  } };
}
