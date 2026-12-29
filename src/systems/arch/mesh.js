// The Arch's own way of collecting triangles: position, tint and a kind for its stone shader
// (0 rock, 1 dressed masonry, 2 shell, 3 lit from within, 4 grass, 5 broken cut stone). Not indexed, so every face stays flat.
import * as THREE from 'three';

export const rand = (s) => () => ((s = (s * 16807) % 2147483647) - 1) / 2147483646;

export function mesh() {
  const P = [], C = [], K = [], O = [];
  const push = (a, b, c, ca, cb, cc, kind, occ = 0) => {
    O.push(occ, occ, occ);
    P.push(a.x, a.y, a.z, b.x, b.y, b.z, c.x, c.y, c.z);
    for (const q of [ca, cb, cc]) { C.push(q.r, q.g, q.b); K.push(kind); }
  };
  return {
    tri(a, b, c, col, kind) { push(a, b, c, col, col, col, kind); },
    shade: push,
    geo(g, m, col, kind, occ) {
      const q = g.index ? g.toNonIndexed() : g, p = q.attributes.position, v = [new THREE.Vector3(), new THREE.Vector3(), new THREE.Vector3()];
      for (let i = 0; i < p.count; i += 3) { for (let j = 0; j < 3; j++) v[j].fromBufferAttribute(p, i + j).applyMatrix4(m); push(v[0], v[1], v[2], col, col, col, kind, occ); }
      if (q !== g) q.dispose();
    },
    done() {
      const g = new THREE.BufferGeometry();
      g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3));
      g.setAttribute('tint', new THREE.Float32BufferAttribute(C, 3));
      g.setAttribute('kind', new THREE.Float32BufferAttribute(K, 1));
      g.setAttribute('occ', new THREE.Float32BufferAttribute(O, 1));
      g.computeVertexNormals();
      return g;
    },
  };
}
