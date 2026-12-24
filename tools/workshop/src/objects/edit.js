// Taking a model apart and changing it. The code that made it is never touched: a change is a patch on top, so it can be undone, compared
// with the original, and written out as a change sheet that names the lines of code to edit.
export const TILES = ['planks', 'wall', 'roof', 'stone', 'leaf', 'bark', 'glow', 'white', 'sail', 'skull', 'bone', 'void', 'flag', 'rope', 'spore', 'sand'];
export const PRIMS = { box: 'Box', cyl: 'Cylinder', cone: 'Cone', blob: 'Rock or bush', gable: 'Gable roof' };
const DEG = Math.PI / 180;

export function createEditor(K) {
  const { THREE, Builder, tex, util, psx } = K, bld = {};
  const v = new THREE.Vector3(), q = new THREE.Quaternion(), e = new THREE.Euler(), col = new THREE.Color(), dk = new THREE.Color();
  const darken = (c, out) => { const l = c.r * 0.3 + c.g * 0.59 + c.b * 0.11, L = (a, b, t) => a + (b - a) * t; return out.setRGB(L(l, c.r, 0.3) * 0.5, L(l, c.g, 0.3) * 0.46, L(l, c.b, 0.3) * 0.6 + 0.04); };

  /** list the pieces of an item: every mesh, and inside it every Builder call */
  bld.pieces = (it) => {
    if (it.pieces) return it.pieces; const list = []; let mi = 0;
    it.obj.group.traverse((o) => {
      if (!o.isMesh || !o.geometry || !o.geometry.attributes.position || o.userData.helper) return;
      const g = o.geometry, n = (g.index ? g.index.count : g.attributes.position.count) / 3, m = mi++;
      if (!n) return; o.userData.m = m;
      const parts = g.userData.parts && !g.index ? g.userData.parts : [{ kind: 'mesh', src: null, t0: 0, t1: n }];
      parts.forEach((p, i) => { if (p.t1 <= n) list.push({ id: `${m}.${i}`, mesh: o, kind: p.kind, src: p.src, t0: p.t0, t1: p.t1, args: p.args, col: g.userData.cols ? g.userData.cols[p.t0] : null, tile: g.userData.tiles ? g.userData.tiles[p.t0] : null, fixed: !!g.index }); });
    });
    it.byPiece = new Map(list.map((p) => [p.id, p])); return (it.pieces = list);
  };
  bld.pieceAt = (it, mesh, tri) => bld.pieces(it).find((p) => p.mesh === mesh && tri >= p.t0 && tri < p.t1) || bld.pieces(it).find((p) => p.mesh === mesh);
  /** which pieces go together: this one, everything from the same line, everything of the same colour, or all */
  bld.group = (it, p, how) => { const L = bld.pieces(it); if (how === 'line' && p.src) return L.filter((x) => x.src === p.src); if (how === 'colour' && p.col) return L.filter((x) => x.col === p.col); if (how === 'all') return L; return [p]; };

  const base = new WeakMap();   // geometry -> untouched arrays
  /** meshes can share one geometry (every ship shares the Gull's hull): give an item its own copy before it is changed */
  function ownGeo(it, mesh) {
    if (!mesh.userData.own) { const g = mesh.geometry.clone(); g.userData = mesh.geometry.userData; mesh.geometry = g; mesh.userData.own = true; const keep = {}; for (const n of ['position', 'color', 'colorB', 'uv']) if (g.attributes[n]) keep[n] = g.attributes[n].array.slice(); base.set(g, keep); }
    return mesh.geometry;
  }
  bld.isPlain = (p) => !p || !(p.col || p.tile != null || p.hide || p.taper || some(p.pos) || some(p.rot) || (p.scl && p.scl.some((x) => x !== 1)));
  const some = (a) => a && a.some((x) => x);
  /** the middle of a set of pieces, at their foot, in the mesh's own frame */
  bld.pivot = (list) => { const b = new THREE.Box3(); for (const p of list) { const a = (base.get(p.mesh.geometry) || { position: p.mesh.geometry.attributes.position.array }).position; for (let i = p.t0 * 9; i < p.t1 * 9 && !p.fixed; i += 3) b.expandByPoint(v.set(a[i], a[i + 1], a[i + 2])); if (p.fixed) { p.mesh.geometry.computeBoundingBox(); b.union(p.mesh.geometry.boundingBox); } } const c = b.getCenter(new THREE.Vector3()); return { at: [c.x, b.min.y, c.z].map(r3), size: b.getSize(new THREE.Vector3()).toArray().map(r3), box: b }; };

  /** put every patch of an item on its pieces again, from the untouched arrays */
  bld.apply = (it) => {
    bld.pieces(it); const touched = new Set(it.touched || []), now = new Set();
    for (const [id, p] of Object.entries(it.patches)) { const pc = it.byPiece.get(id); if (pc && !bld.isPlain(p)) { ownGeo(it, pc.mesh); now.add(pc.mesh); } }
    for (const m of new Set([...touched, ...now])) {
      const g = m.geometry, B = base.get(g); if (!B) continue;
      for (const n of Object.keys(B)) g.attributes[n].array.set(B[n]);
    }
    if (!it.original) for (const [id, p] of Object.entries(it.patches)) { const pc = it.byPiece.get(id); if (pc && !bld.isPlain(p)) patch(pc, p); }
    for (const m of new Set([...touched, ...now])) { const g = m.geometry; for (const n of ['position', 'color', 'colorB', 'uv']) if (g.attributes[n]) g.attributes[n].needsUpdate = true; g.computeBoundingSphere(); }
    it.touched = [...now]; added(it);
  };
  function patch(pc, p) {
    const g = pc.mesh.geometry, B = base.get(g), P = g.attributes.position.array, i0 = pc.fixed ? 0 : pc.t0 * 3, i1 = pc.fixed ? g.attributes.position.count : pc.t1 * 3;
    const [px, py, pz] = p.pivot || [0, 0, 0], s = p.scl || [1, 1, 1], r = p.rot || [0, 0, 0], d = p.pos || [0, 0, 0], h = (p.size && p.size[1]) || 1;
    q.setFromEuler(e.set(r[0] * DEG, r[1] * DEG, r[2] * DEG, 'YXZ'));
    for (let i = i0; i < i1; i++) {
      const k = i * 3; if (p.hide) { P[k] = px; P[k + 1] = py; P[k + 2] = pz; continue; }
      v.set(P[k] - px, P[k + 1] - py, P[k + 2] - pz); if (p.taper) { const f = 1 + p.taper * Math.max(0, Math.min(1, v.y / h)); v.x *= f; v.z *= f; }
      v.set(v.x * s[0], v.y * s[1], v.z * s[2]).applyQuaternion(q); P[k] = v.x + px + d[0]; P[k + 1] = v.y + py + d[1]; P[k + 2] = v.z + pz + d[2];
    }
    if (p.col && g.attributes.color) {
      const C = g.attributes.color, D = g.attributes.colorB, cols = g.userData.cols, to = col.set(p.col).clone(), td = g.userData.darkSame ? to : darken(to, dk).clone(), from = new THREE.Color(), n = C.itemSize;
      for (let i = i0; i < i1; i++) {
        const k = i * n, src = cols && cols[Math.floor(i / 3)]; if (src) from.set(src); else from.setRGB(1, 1, 1);
        const m = Math.max(from.r, from.g, from.b, 0.02), b = m === from.r ? B.color[k] : m === from.g ? B.color[k + 1] : B.color[k + 2], sh = b / m;   // the light baked into this corner
        C.array[k] = to.r * sh; C.array[k + 1] = to.g * sh; C.array[k + 2] = to.b * sh;
        if (D) { D.array[i * 3] = td.r * sh; D.array[i * 3 + 1] = td.g * sh; D.array[i * 3 + 2] = td.b * sh; }
      }
    }
    if (p.tile != null && g.attributes.uv && g.userData.tiles) {
      const A = g.attributes.uv.array, to = tex.tileUV(p.tile);
      for (let i = i0; i < i1; i++) { const f = tex.tileUV(g.userData.tiles[Math.floor(i / 3)] || 0); A[i * 2] = to.u0 + (B.uv[i * 2] - f.u0) / f.du * to.du; A[i * 2 + 1] = to.v0 + (B.uv[i * 2 + 1] - f.v0) / f.du * to.du; }
    }
  }
  /** pieces that were not in the model: new shapes, and other objects of the game fixed to it */
  function added(it) {
    const root = it.obj.ship ? it.obj.ship.root : it.obj.group;
    if (it.extra) { root.remove(it.extra); it.extra = null; } if (it.original || !it.added.length) return;
    const g = it.extra = new THREE.Group();
    it.added.forEach((a, i) => {
      let o; if (a.cat) { const src = K.catalogue.byId.get(a.cat); if (!src) return; const made = src.make(); o = made.group; if (made.ship) made.ship.root.position.set(0, 0, 0); }
      else { const b = new Builder(); b.doubleSided = a.prim !== 'box'; const [w, h, d] = a.size, c = a.col, t = a.tile;
        if (a.prim === 'cyl') b.cyl(0, 0, 0, w / 2, (w / 2) * (1 + (a.taper || 0)), h, 8, c, t); else if (a.prim === 'cone') b.cyl(0, 0, 0, w / 2, 0, h, 8, c, t); else if (a.prim === 'blob') b.blob(0, h / 2, 0, w / 2, h / 2, d / 2, c, t, 0.22, 3 + i); else if (a.prim === 'gable') b.gable(0, 0, 0, w, h, d, c, t, c, 7); else b.box(0, 0, 0, w, h, d, c, t);
        o = new THREE.Mesh(b.geometry(), psx.mats.props); }
      o.position.set(...a.pos); o.rotation.set(a.rot[0] * DEG, a.rot[1] * DEG, a.rot[2] * DEG, 'YXZ'); o.scale.setScalar(a.scale || 1); o.traverse((m) => { m.frustumCulled = false; m.userData.addedIndex = i; }); o.userData.addedIndex = i; g.add(o);
    });
    root.add(g);
  }
  /** what can be read about a piece in words */
  bld.words = (p) => ({ box: 'Box', cyl: 'Cylinder', blob: 'Rock or bush', gable: 'Gable roof', faces: 'Hand-laid faces', mesh: 'Whole mesh' }[p.kind] || p.kind);
  return bld;
}
export const r3 = (x) => Math.round(x * 1000) / 1000;

const U_M = 1.3;   // metres in a unit (docs: the Gull is 6.9 long, about nine metres)
export const metres = (u) => (u * U_M).toFixed(u * U_M < 10 ? 1 : 0);
const pts = (a) => a.map((x) => r3(x)).join(', ');
/** the change sheet: what stays, what changes, and the line of code each change belongs to */
export function sheetMarkdown(items, ed, setup) {
  const L = ['# Change sheet', '', `Made in the Workshop's object tool${setup.rev ? ` on version ${setup.rev}` : ''}. Units are the game's (1 unit is about ${U_M} m).`, ''];
  for (const it of items) {
    const marks = Object.entries(it.marks), ch = Object.entries(it.patches).filter(([, p]) => !ed.isPlain(p));
    L.push(`## ${it.entry.name}`, '', `Built in \`${it.entry.src}\` (\`${it.entry.id}\`).`, ''); if (it.note) L.push(it.note, '');
    if (it.verdict) L.push(`**Verdict:** ${{ keep: 'keep as it is', change: 'needs changing', ask: 'to talk about' }[it.verdict]}.`, '');
    if ((it.scale || 1) !== 1) L.push(`- Whole object scaled to ${it.scale}x.`);
    const by = (map) => { const o = new Map(); for (const [id, x] of map) { const p = it.byPiece.get(id), k = (p && p.src) || 'no line known', key = k + JSON.stringify(x); if (!o.has(key)) o.set(key, { src: k, x, n: 0, p }); o.get(key).n++; } return [...o.values()]; };
    const kept = by(marks.filter(([, m]) => m.kind === 'keep')), want = by(marks.filter(([, m]) => m.kind !== 'keep'));
    const nm = (g) => `${g.n > 1 ? `${g.n} pieces` : ed.words(g.p || { kind: 'piece' })} from \`${g.src}\``;
    if (kept.length) { L.push('### Must stay', ''); for (const g of kept) L.push(`- ${nm(g)}${g.x.note ? `: ${g.x.note}` : ''}`); L.push(''); }
    if (want.length) { L.push('### Needs changing', ''); for (const g of want) L.push(`- ${g.x.kind === 'ask' ? '(question) ' : ''}${nm(g)}${g.x.note ? `: ${g.x.note}` : ''}`); L.push(''); }
    if (ch.length || it.added.length) {
      L.push('### Changed here', '');
      for (const g of by(ch.map(([id, p]) => { const { pivot, size, ...rest } = p; return [id, rest]; }))) { const p = g.x, w = [];
        if (p.hide) w.push('taken out'); if (p.col) w.push(`colour ${g.p && g.p.col ? g.p.col : '?'} to ${p.col}`); if (p.tile != null) w.push(`texture ${g.p && g.p.tile != null ? TILES[g.p.tile] : '?'} to ${TILES[p.tile]}`);
        if (p.pos && p.pos.some((x) => x)) w.push(`moved by (${pts(p.pos)})`); if (p.rot && p.rot.some((x) => x)) w.push(`turned by (${pts(p.rot)}) degrees`); if (p.scl && p.scl.some((x) => x !== 1)) w.push(`sized (${pts(p.scl)})x`); if (p.taper) w.push(`top ${p.taper > 0 ? 'widened' : 'narrowed'} by ${Math.round(Math.abs(p.taper) * 100)}%`);
        L.push(`- ${nm(g)}: ${w.join('; ')}.`); }
      for (const a of it.added) L.push(`- Added ${a.cat ? `\`${a.cat}\`${(a.scale || 1) !== 1 ? ` at ${a.scale}x` : ''}` : `a ${PRIMS[a.prim].toLowerCase()} ${pts(a.size)} (width, height, depth), ${a.col}, ${TILES[a.tile]}`} at (${pts(a.pos)})${a.rot.some((x) => x) ? `, turned (${pts(a.rot)}) degrees` : ''}.`);
      L.push('');
    }
    if (!marks.length && !ch.length && !it.added.length && !it.note && !it.verdict) L.push('Nothing marked.', '');
  }
  return L.join('\n');
}
