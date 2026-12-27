// Decorations past the shore are solid (2026-12-27: "ships can sail through"). Instead of a hand-written solid for every buoy, roof and
// stilt house, the collision is read off what is drawn: each of an island's prop meshes leaves the squares it fills at hull height, and
// World.collide keeps a ship out of the squares of the meshes that are showing. So a new decoration is solid without anyone adding it,
// and one that is hidden (dark mood, a state prop) is not.
// Left to be sailed over: anything flat on the water (weed, shells, foam, awash coral: nothing above LOW), and anything over the hull's
// height (palm fronds, yards). Everything is in the island's own frame.
export const CELL = 0.6;
const LOW = 0.35, HIGH = 2.2;                       // a piece must reach above LOW and start below HIGH to stop a hull
const key = (i, j) => (i + 2048) * 4096 + (j + 2048);

/** the squares a geometry (non-indexed triangles) fills at hull height; keep(x, z) says which squares matter. null when none */
export function footprint(geometry, keep) {
  const P = geometry.attributes.position.array, cells = new Set();
  const mark = (x, z) => {
    const i = Math.floor(x / CELL), j = Math.floor(z / CELL);
    if (keep((i + 0.5) * CELL, (j + 0.5) * CELL)) cells.add(key(i, j));
  };
  for (let t = 0; t + 8 < P.length; t += 9) {
    const y0 = P[t + 1], y1 = P[t + 4], y2 = P[t + 7];
    if (Math.max(y0, y1, y2) < LOW || Math.min(y0, y1, y2) > HIGH) continue;
    // the triangle cut to the hull's band, seen from above
    let poly = [[P[t], y0, P[t + 2]], [P[t + 3], y1, P[t + 5]], [P[t + 6], y2, P[t + 8]]];
    for (const [at, up] of [[LOW, 1], [HIGH, -1]]) {
      const out = [];
      for (let k = 0; k < poly.length; k++) {
        const a = poly[k], b = poly[(k + 1) % poly.length], ina = (a[1] - at) * up >= 0, inb = (b[1] - at) * up >= 0;
        if (ina) out.push(a);
        if (ina !== inb) { const f = (at - a[1]) / (b[1] - a[1]); out.push([a[0] + (b[0] - a[0]) * f, at, a[2] + (b[2] - a[2]) * f]); }
      }
      poly = out;
    }
    if (poly.length < 2) continue;
    let x0 = Infinity, x1 = -Infinity, z0 = Infinity, z1 = -Infinity;
    for (let k = 0; k < poly.length; k++) {   // the edges (a wall seen from above is only a line)
      const a = poly[k], b = poly[(k + 1) % poly.length], n = Math.max(1, Math.ceil(Math.hypot(b[0] - a[0], b[2] - a[2]) / (CELL * 0.5)));
      for (let s = 0; s < n; s++) mark(a[0] + (b[0] - a[0]) * s / n, a[2] + (b[2] - a[2]) * s / n);
      x0 = Math.min(x0, a[0]); x1 = Math.max(x1, a[0]); z0 = Math.min(z0, a[2]); z1 = Math.max(z1, a[2]);
    }
    if (x1 - x0 < CELL || z1 - z0 < CELL) continue;
    for (let i = Math.floor(x0 / CELL); i <= Math.floor(x1 / CELL); i++) for (let j = Math.floor(z0 / CELL); j <= Math.floor(z1 / CELL); j++) {   // and what lies inside them
      const x = (i + 0.5) * CELL, z = (j + 0.5) * CELL;
      let inside = false;
      for (let k = 0, m = poly.length - 1; k < poly.length; m = k++) {
        const a = poly[k], b = poly[m];
        if ((a[2] > z) !== (b[2] > z) && x < a[0] + (b[0] - a[0]) * (z - a[2]) / (b[2] - a[2])) inside = !inside;
      }
      if (inside) mark(x, z);
    }
  }
  return cells.size ? cells : null;
}

/** push p ({x, z}, island frame; a ship of this radius) out of the squares of the showing meshes. list: [{ mesh, cells }]; true if hit */
export function pushDeco(p, radius, list) {
  const on = list.filter((e) => e.mesh.visible);
  if (!on.length) return false;
  let hit = false;
  for (let pass = 0; pass < 6; pass++) {
    let deep = 0, nx = 0, nz = 0;   // the square she is furthest into goes first
    for (let i = Math.floor((p.x - radius) / CELL); i <= Math.floor((p.x + radius) / CELL); i++) for (let j = Math.floor((p.z - radius) / CELL); j <= Math.floor((p.z + radius) / CELL); j++) {
      const cx = Math.max(i * CELL, Math.min((i + 1) * CELL, p.x)), cz = Math.max(j * CELL, Math.min((j + 1) * CELL, p.z));
      let dx = p.x - cx, dz = p.z - cz, d = Math.hypot(dx, dz);
      if (d >= radius - 0.01) continue;
      const k = key(i, j);
      if (!on.some((e) => e.cells.has(k))) continue;
      let depth = radius - d;
      if (d < 1e-6) { const r = Math.hypot(p.x, p.z) || 1; dx = p.x / r; dz = p.z / r; d = 1; depth = CELL; }   // her middle is in it: out, away from the island
      if (depth > deep) { deep = depth; nx = dx / d; nz = dz / d; }
    }
    if (!deep) break;
    p.x += nx * deep; p.z += nz * deep; hit = true;
  }
  return hit;
}
