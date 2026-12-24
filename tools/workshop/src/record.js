// Remembers how each model was put together: which Builder call made which triangles, in which colour and tile, on which line of code.
// Builder.geometry() then carries it as geometry.userData.parts, so a model can be taken apart again piece by piece.
let at = null;
globalThis.__at = (obj, src) => { at = src; return obj; };

const NAMES = ['box', 'cyl', 'blob', 'gable', 'quad', 'tri'];
export function recordParts(Builder, THREE) {
  const P = Builder.prototype, tmp = new THREE.Color();
  if (P.__recorded) return; P.__recorded = true;
  const hex = (c) => (c instanceof THREE.Color ? '#' + c.getHexString() : typeof c === 'string' && /^#[0-9a-f]{6}$/i.test(c) ? c.toLowerCase() : '#' + tmp.set(c).getHexString());
  const triRaw = P.tri;
  P.tri = function tri(a, b, c, col, tile = 7, uvs, dark) {
    const n0 = this.p.length, L = this.__log || (this.__log = { parts: [], cols: [], tiles: [], cur: null });
    uvs === undefined ? triRaw.call(this, a, b, c, col, tile) : triRaw.call(this, a, b, c, col, tile, uvs, dark);
    if (this.p.length === n0) return this;
    const t = n0 / 9;
    while (L.cols.length < t) { L.cols.push(null); L.tiles.push(0); }
    L.cols.push(hex(col)); L.tiles.push(tile);
    if (!L.cur) {   // a triangle (or a quad) laid by hand: runs of them from one line are one piece
      const src = at, last = L.parts[L.parts.length - 1];
      if (last && last.kind === 'faces' && last.src === src && last.t1 === t) last.t1 = t + 1;
      else L.parts.push({ kind: 'faces', src, t0: t, t1: t + 1 });
    }
    return this;
  };
  for (const n of NAMES) {
    if (n === 'tri') continue;
    const raw = P[n];
    P[n] = function wrapped(...args) {
      const L = this.__log || (this.__log = { parts: [], cols: [], tiles: [], cur: null });
      if (L.cur || n === 'quad') return raw.apply(this, args);   // inside another call, or loose faces (tri keeps those)
      const src = at, t0 = this.p.length / 9; L.cur = n;
      try { raw.apply(this, args); } finally { L.cur = null; }
      const t1 = this.p.length / 9;
      if (t1 > t0) L.parts.push({ kind: n, src, t0, t1, args: args.slice(0, n === 'cyl' ? 7 : n === 'box' || n === 'gable' || n === 'blob' ? 6 : 0).map((v) => (typeof v === 'number' ? +v.toFixed(3) : null)) });
      return this;
    };
  }
  const geoRaw = P.geometry;
  P.geometry = function geometry() {
    const g = geoRaw.call(this), L = this.__log;
    if (L) { g.userData.parts = L.parts.slice(); g.userData.cols = L.cols.slice(); g.userData.tiles = L.tiles.slice(); g.userData.atlas = !this.uvFn; g.userData.darkSame = !!this.darkSame; }
    return g;
  };
}
