// Tool 1: objects. Any model of the game on its own or beside others, in every light and dread level, taken apart, marked and changed.
import { h, fill, seg, slider, num, say, sheetBox, copy, save } from '../ui.js';
import * as store from '../store.js';
import { bootGame } from '../boot.js';
import { buildCatalogue, islandSolids } from './catalogue.js';
import { createStage } from './stage.js';
import { createEditor, TILES, PRIMS, sheetMarkdown, metres, r3 } from './edit.js';

const LEVELS = [['Sunny', 0], ['Uneasy', 0.25], ['Turning', 0.5], ['Dark', 0.75], ['Cosmic', 1]];
const MARK = { keep: { word: 'Keep', say: 'Must stay', col: 0x3fbf6a }, change: { word: 'Change', say: 'Needs changing', col: 0xf0553a }, ask: { word: 'Ask', say: 'Question', col: 0xf0b428 } };
export let O = null;   // the open tool, for the impact report's what-if and for tests

export async function mountObjects(root, booted) {
  fill(root, h('p.wait', {}, 'Building the game\'s models...'));
  const K = await bootGame(); K.catalogue = await buildCatalogue(K);
  const ed = createEditor(K), { THREE } = K, canvas = document.getElementById('game');
  const saved = (await store.load('objects')) || {}, lib = saved.lib || {}, hist = [];
  const recOf = (id) => lib[id] || (lib[id] = { patches: {}, marks: {}, added: [], verdict: null, note: '', scale: 1 });
  let sel = null, picked = [], how = 'piece', dragMode = 'view', saveNote = h('span.saved', {}), openCat = saved.openCat || 'Ships';

  // ---- the page
  const listBox = h('div.cats'), search = h('input', { type: 'search', placeholder: 'Find an object', 'aria-label': 'Find an object', oninput: () => drawList() });
  const side = h('div.inspect'), strip = h('div.strip'), dims = h('div.dims'), read = h('div.read', { role: 'status' }), holder = h('div.canvas', {}), top = h('div.bar');
  holder.append(canvas, dims); canvas.hidden = false;
  fill(root, h('section.objects', {}, h('aside.left', {}, h('label.find', {}, search), listBox), h('div.mid', {}, top, holder, read, strip), h('aside.right', {}, side)));
  const S = createStage(K, canvas); if (saved.look) Object.assign(S.look, saved.look, { spin: false, freeze: false });

  const keepAll = () => { for (const k of Object.keys(lib)) { const r = lib[k]; if (!Object.keys(r.patches).length && !Object.keys(r.marks).length && !r.added.length && !r.verdict && !r.note && r.scale === 1) delete lib[k]; }
    store.keep('objects', { lib, openCat, look: S.look, stage: S.items.map((i) => ({ id: i.entry.id, x: r3(i.x), z: r3(i.z), y: i.y || 0, ry: r3(i.ry), original: !!i.original })) }, (t) => { saveNote.textContent = t; }); for (const i of S.items) if (!lib[i.entry.id]) lib[i.entry.id] = i.rec; };
  const step = (id) => { hist.push([id, JSON.stringify(recOf(id))]); if (hist.length > 80) hist.shift(); };
  const undo = () => { const u = hist.pop(); if (!u) return say('Nothing to undo'); const r = JSON.parse(u[1]); for (const k of Object.keys(r)) recOf(u[0])[k] = r[k]; picked = []; refreshRec(u[0]); };

  // ---- putting objects on the stage
  function put(id, at = {}) {
    const entry = K.catalogue.byId.get(id); if (!entry) return null;
    let obj; try { obj = entry.make(); } catch (e) { console.error(id, e); say(`${entry.name} could not be built: ${e.message}`); return null; }
    const rec = recOf(id), it = { entry, obj, rec, x: 0, z: 0, y: 0, ry: 0, original: false, ...at };
    for (const k of ['patches', 'marks', 'added', 'verdict', 'note', 'scale']) Object.defineProperty(it, k, { get: () => (it.original && k === 'scale' ? 1 : rec[k]), set: (v) => { rec[k] = v; } });
    S.add(it); ed.pieces(it); ed.apply(it); return it;
  }
  /** beside everything already there, with a gap the Gull could not quite use */
  function putBeside(id, extra = {}) {
    const it = put(id, extra); if (!it) return null;
    const others = S.items.filter((x) => x !== it);
    if (others.length) { const b = new THREE.Box3(); for (const o of others) b.union(S.bounds(o, true)); const m = S.bounds(it, true); it.x = r3(b.max.x - m.min.x + 2); const z = (b.min.z + b.max.z) / 2 - (m.min.z + m.max.z) / 2; it.z = r3(others.some((o) => o.obj.desc) ? z : 0); S.water(); S.draw(); }
    choose(it); S.frame(); keepAll(); drawTop(); stripSoon(); return it;
  }
  function only(id) { for (const i of [...S.items]) S.remove(i); putBeside(id); }
  function takeOff(it) { S.remove(it); if (it.obj.dispose) it.obj.dispose(); if (sel === it) { sel = S.items[0] || null; picked = []; } highlight(); drawSide(); keepAll(); }

  // ---- the list
  function drawList() {
    const q = search.value.trim().toLowerCase(), cats = [...new Set(K.catalogue.list.map((e) => e.cat))];
    const row = (e) => { const r = lib[e.id], n = r ? Object.values(r.patches).filter((p) => !ed.isPlain(p)).length + r.added.length : 0, mk = r && Object.keys(r.marks).length;
      return h('li', {}, h('button.name', { type: 'button', onclick: () => { if (S.items.length > 1) putBeside(e.id); else only(e.id); }, title: S.items.length > 1 ? 'Put beside the others' : 'Show this one' }, e.name, r && r.verdict ? h(`i.v.${r.verdict}`, { title: MARK[r.verdict].say }) : null, n || mk ? h('small', {}, [n ? `${n} changed` : null, mk ? `${mk} marked` : null].filter(Boolean).join(', ')) : null),
        h('button.plus', { type: 'button', 'aria-label': `Put ${e.name} beside the others`, title: 'Put beside the others', onclick: () => putBeside(e.id) }, '+')); };
    if (q) { const hit = K.catalogue.list.filter((e) => `${e.name} ${e.cat}`.toLowerCase().includes(q)).slice(0, 120); return fill(listBox, hit.length ? h('ul', {}, hit.map(row)) : h('p.none', {}, 'Nothing by that name.')); }
    const done = Object.entries(lib).filter(([, r]) => r.verdict || r.added.length || Object.keys(r.marks).length || Object.keys(r.patches).length).map(([id]) => K.catalogue.byId.get(id)).filter(Boolean);
    fill(listBox, done.length ? h('details', { open: true }, h('summary', {}, `Worked on (${done.length})`), h('ul', {}, done.map(row))) : null,
      cats.map((c) => { const l = K.catalogue.list.filter((e) => e.cat === c), d = h('details', { open: openCat === c, ontoggle: () => { if (d.open) { openCat = c; if (d.children.length < 2) d.append(h('ul', {}, l.map(row))); } } }, h('summary', {}, `${c} (${l.length})`)); if (openCat === c) d.append(h('ul', {}, l.map(row))); return d; }));
  }

  // ---- the bar over the picture
  function drawTop() {
    const L = S.look;
    fill(top, seg('Shading', [['game', 'Game', 'As the game draws it'], ['clean', 'Sharp', 'The same colours without the PS1 picture'], ['colour', 'Colour', 'Colours without texture'], ['clay', 'Clay', 'Shape only'], ['wire', 'Wire', 'Triangles'], ['sil', 'Shadow', 'Outline only']], L.shading, (v) => { L.shading = v; S.reshade(); keepAll(); }),
      seg('Behind it', [['sea', 'Sea'], ['land', 'Land'], ['studio', 'Studio']], L.backdrop, (v) => { L.backdrop = v; keepAll(); }),
      slider('Dread', { min: 0, max: 1, value: L.dread, show: (v) => v.toFixed(2), on: (v) => { L.dread = v; markStrip(); }, done: keepAll }),
      slider('Hour', { min: 0, max: 23.9, step: 0.1, value: L.hour, show: (v) => `${String(Math.floor(v)).padStart(2, '0')}:${String(Math.floor((v % 1) * 60)).padStart(2, '0')}`, on: (v) => { L.hour = v; }, done: () => { keepAll(); drawStrip(); } }),
      slider('Sea', { min: 0, max: 1, value: L.sea, show: (v) => (v < 0.2 ? 'calm' : v < 0.6 ? 'fair' : 'storm'), on: (v) => { L.sea = v; }, done: keepAll }),
      h('span.lab', {}, 'Drag moves'), seg('Drag moves', [['view', 'View'], ['object', 'Object']], dragMode, (v) => { dragMode = v; canvas.style.cursor = v === 'object' ? 'move' : ''; }),
      h('span.tools', {}, tog('Sizes', L.dims, (v) => { L.dims = v; keepAll(); }), tog('Marks', L.marks !== false, (v) => { L.marks = v; highlight(); keepAll(); }), tog('Collision', L.solids, (v) => { L.solids = v; solids(); keepAll(); }), h('button', { type: 'button', onclick: () => S.frame() }, 'Fit'), h('button', { type: 'button', onclick: undo }, 'Undo')));
  }
  const tog = (t, on, f) => h('button', { type: 'button', 'aria-pressed': String(!!on), onclick: (e) => { const v = e.currentTarget.getAttribute('aria-pressed') !== 'true'; e.currentTarget.setAttribute('aria-pressed', String(v)); f(v); } }, t);

  // ---- the five dread levels, side by side
  let stripT; const stripSoon = () => { clearTimeout(stripT); stripT = setTimeout(drawStrip, 500); };
  function drawStrip() {
    if (!S.running) return; const w = 288, ht = 162;
    fill(strip, LEVELS.map(([n, d]) => { let c; try { c = S.shot(d, w, ht); } catch (e) { c = document.createElement('canvas'); } return h('button', { type: 'button', 'data-d': String(d), title: `Dread ${d}`, onclick: () => { S.look.dread = d; drawTop(); markStrip(); keepAll(); } }, c, h('span', {}, n)); })); markStrip();
  }
  const markStrip = () => { for (const b of strip.children) b.setAttribute('aria-pressed', String(Math.abs(+b.dataset.d - S.look.dread) < 0.02)); };

  // ---- choosing pieces
  function choose(it, piece = null) { sel = it; picked = piece ? ed.group(it, piece, how) : []; highlight(); drawSide(); solids(); }
  const marksOn = new Map();
  function overlay(list, color, opacity, edges) {   // the chosen triangles again, over the model
    const out = [], by = new Map(); for (const p of list) { if (!by.has(p.mesh)) by.set(p.mesh, []); by.get(p.mesh).push(p); }
    for (const [m, ps] of by) { const src = m.geometry.attributes.position.array, a = []; for (const p of ps) { if (p.fixed) { const ix = m.geometry.index.array; for (let i = 0; i < ix.length; i++) a.push(src[ix[i] * 3], src[ix[i] * 3 + 1], src[ix[i] * 3 + 2]); } else for (let i = p.t0 * 9; i < p.t1 * 9; i++) a.push(src[i]); }
      const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(a, 3));
      const o = edges ? new THREE.LineSegments(new THREE.EdgesGeometry(g, 20), new THREE.LineBasicMaterial({ color, depthTest: false, transparent: true, fog: false })) : new THREE.Mesh(g, new THREE.MeshBasicMaterial({ color, transparent: true, opacity, side: THREE.DoubleSide, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -40, fog: false }));
      o.userData.helper = true; o.renderOrder = 9; o.frustumCulled = false; o.raycast = () => {}; m.add(o); out.push(o); }
    return out;
  }
  function highlight() {
    for (const l of marksOn.values()) for (const o of l) { o.parent && o.parent.remove(o); o.geometry.dispose(); } marksOn.clear();
    for (const it of S.items) { if (it.original || S.look.marks === false) continue; const by = { keep: [], change: [], ask: [] }; for (const [id, m] of Object.entries(it.marks)) { const p = it.byPiece.get(id); if (p) by[m.kind].push(p); } marksOn.set(it, Object.entries(by).flatMap(([k, l]) => (l.length ? overlay(l, MARK[k].col, 0.32) : []))); }
    if (sel && picked.length) marksOn.set('sel', overlay(picked, 0xfff2b0, 1, true)); S.dirty = true;
  }

  // ---- what the ship runs into, drawn on the water
  function solids() {
    S.helper.clear(); if (!S.look.solids) return;
    const line = (pts, col) => { const g = new THREE.BufferGeometry().setFromPoints(pts.map(([x, z]) => new THREE.Vector3(x, 0.4, z))); const l = new THREE.LineLoop(g, new THREE.LineBasicMaterial({ color: col, depthTest: false, fog: false })); l.renderOrder = 10; S.helper.add(l); };
    const caps = (o) => { const a = Math.atan2(o.az || 0, o.ax || 1), hl = o.hl || 0, out = []; for (let i = 0; i <= 24; i++) { const t = (i / 24) * Math.PI * 2, s = Math.cos(t) >= 0 ? hl : -hl, x = Math.cos(t) * o.r + s, z = Math.sin(t) * o.r; out.push([o.x + x * Math.cos(a) - z * Math.sin(a), o.z + x * Math.sin(a) + z * Math.cos(a)]); } return out; };
    for (const it of S.items) for (const o of solidsOf(it)) line(o.ring ? o.ring : caps(o), o.kind === 'ship' ? 0x60d0ff : 0xff6a4a);
  }
  /** an object's colliders at its place on the stage */
  function solidsOf(it) {
    const at = (x, z) => { const c = Math.cos(it.ry), s = Math.sin(it.ry); return [it.x + x * c - z * s, it.z + x * s + z * c]; };
    if (it.obj.solids) return it.obj.solids().map((o) => { if (o.ring) return { ...o, ring: o.ring.map(([x, z]) => at(x, z)) }; const [x, z] = at(o.x, o.z), c = Math.cos(it.ry), s = Math.sin(it.ry); return { ...o, x, z, ax: (o.ax || 1) * c - (o.az || 0) * s, az: (o.ax || 1) * s + (o.az || 0) * c }; });
    if (it.obj.floats) return [{ kind: 'ship', what: it.entry.name, x: it.x, z: it.z, r: 2.2 }]; return [];
  }

  // ---- what stands how far from what
  const samples = (it) => { const m = [], v = new THREE.Vector3(); let n = 0; it.wrap.updateWorldMatrix(true, true); const all = []; it.wrap.traverse((o) => { if (o.isMesh && !o.userData.helper && S.shown(o, it.wrap)) { const mt = S.materialOf(o); if (!(mt && mt.transparent && mt.depthWrite === false)) { all.push(o); n += o.geometry.attributes.position.count; } } }); const st = Math.max(1, Math.floor(n / 3500)); for (const o of all) { const p = o.geometry.attributes.position; for (let i = 0; i < p.count; i += st) { v.fromBufferAttribute(p, i).applyMatrix4(o.matrixWorld); m.push(v.x, v.y, v.z); } } return m; };
  function gapOf(a, b) { const A = samples(a), B = samples(b); let best = 1e9; for (let i = 0; i < A.length; i += 3) for (let j = 0; j < B.length; j += 3) { const x = A[i] - B[j], y = A[i + 1] - B[j + 1], z = A[i + 2] - B[j + 2], d = x * x + y * y + z * z; if (d < best) best = d; } return Math.sqrt(best); }
  let gapT; const readSoon = () => { clearTimeout(gapT); gapT = setTimeout(drawRead, 200); };
  function drawRead() {
    if (!sel) return fill(read, 'Pick an object on the left.');
    const c = S.count(sel), b = S.bounds(sel), s = b.getSize(new THREE.Vector3()), out = [h('span', {}, h('b', {}, sel.entry.name), ` ${metres(s.x * (sel.scale || 1))} m wide, ${metres(s.y * (sel.scale || 1))} m high, ${metres(s.z * (sel.scale || 1))} m long. ${c.tris.toLocaleString('en')} triangles in ${c.calls} draws.`)];
    if (sel.obj.desc && !sel.obj.desc.lm && !sel.obj.desc.nm && sel.obj.desc.type !== 'harbour' && c.tris > 2000) out.push(h('span.warn', {}, 'Over the 2,000 triangle budget of a rolled island.'));
    for (const o of S.items) { if (o === sel) continue; const g = gapOf(sel, o); out.push(h(g < 0.35 ? 'span.warn' : 'span', {}, g < 0.35 ? `Touches ${o.entry.name}.` : `${r1(g)} units (${metres(g)} m) from ${o.entry.name}.`)); }
    const ship = [sel, ...S.items].find((i) => i.obj.ship || i.obj.floats); if (ship) for (const o of S.items) if (o.obj.solids) { const r = clear(ship, o); if (r) out.push(h(r.d < 0 ? 'span.warn' : 'span', {}, r.d < 0 ? `In the game ${ship.entry.name} is pushed off here by ${r.what}.` : `${ship.entry.name} could come ${r1(r.d)} units closer before ${r.what} stops it.`)); }
    fill(read, out);
  }
  const r1 = (x) => Math.round(x * 10) / 10;
  function clear(ship, isl) { let best = null; for (const o of solidsOf(isl)) { let d; if (o.ring) { const cx = ship.x - isl.x, cz = ship.z - isl.z, th = Math.atan2(cz, cx) - isl.ry; d = Math.hypot(cx, cz) - K.world.shoreR(isl.obj.desc, th) * 1.03 - 2.2; } else { const t = Math.max(-(o.hl || 0), Math.min(o.hl || 0, (ship.x - o.x) * o.ax + (ship.z - o.z) * o.az)); d = Math.hypot(ship.x - o.x - o.ax * t, ship.z - o.z - o.az * t) - o.r - 2.2; } if (!best || d < best.d) best = { d, what: o.what }; } return best; }

  // size lines round the chosen object, as labels over the picture
  const lab = ['w', 'h', 'd'].map((k) => h(`span.dim.${k}`)); dims.append(...lab); const box3 = new THREE.LineSegments(new THREE.BufferGeometry(), new THREE.LineBasicMaterial({ color: 0xffd23a, depthTest: false, fog: false, transparent: true })); box3.renderOrder = 11; box3.frustumCulled = false; K.engine.scene.add(box3);
  let bb = null, bbFor = '';
  S.before = (shooting) => {
    const on = !shooting && S.look.dims && sel && S.items.includes(sel); box3.visible = on; for (const l of lab) l.hidden = !on; if (!on) return;
    const key = `${sel.entry.id}${JSON.stringify(sel.patches).length}${sel.added.length}${sel.scale}${S.look.dread > 0.5}${sel.original}`; if (key !== bbFor) { bb = S.bounds(sel); bbFor = key; const { min: a, max: z } = bb, y0 = Math.max(a.y, sel.obj.desc ? 0 : a.y); const P = [a.x, y0, z.z, z.x, y0, z.z, z.x, y0, z.z, z.x, y0, a.z, z.x, y0, z.z, z.x, z.y, z.z]; box3.geometry.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); }
    sel.wrap.updateMatrixWorld(true); box3.matrixAutoUpdate = false; box3.matrix.copy(sel.wrap.matrixWorld); box3.matrixWorldNeedsUpdate = true;
    const { min: a, max: z } = bb, y0 = Math.max(a.y, sel.obj.desc ? 0 : a.y), k = sel.scale || 1, ps = [[(a.x + z.x) / 2, y0, z.z, z.x - a.x], [z.x, (y0 + z.y) / 2, z.z, z.y - y0], [z.x, y0, (a.z + z.z) / 2, z.z - a.z]], v = new THREE.Vector3();
    ps.forEach(([x, y, zz, len], i) => { v.set(x, y, zz).applyMatrix4(sel.wrap.matrixWorld).project(S.camera); lab[i].hidden = v.z > 1; lab[i].style.transform = `translate(${(v.x * 0.5 + 0.5) * S.size.w}px,${(-v.y * 0.5 + 0.5) * S.size.h}px)`; lab[i].textContent = `${r1(len * k)} (${metres(len * k)} m)`; });
  };

  // ---- the panel on the right
  const change = (f, soft) => { if (!sel || sel.original) return; if (!soft) step(sel.entry.id); f(); refreshRec(sel.entry.id, soft); };
  function refreshRec(id, soft) { for (const i of S.items) if (i.entry.id === id) ed.apply(i); highlight(); S.dirty = true; bbFor = ''; if (!soft) { drawSide(); drawList(); stripSoon(); } readSoon(); keepAll(); }
  const patchAll = (f) => { const pv = ed.pivot(picked); for (const p of picked) { const q = sel.patches[p.id] || (sel.patches[p.id] = {}); if (!q.pivot) { q.pivot = pv.at; q.size = pv.size; } f(q); if (ed.isPlain(q)) delete sel.patches[p.id]; } };
  function drawSide() {
    readSoon(); const items = h('ul.stage', {}, S.items.map((i) => h('li', {}, h('button.name', { type: 'button', 'aria-pressed': String(i === sel), onclick: () => choose(i) }, i.entry.name, i.original ? h('small', {}, 'original') : null), h('button.plus', { type: 'button', 'aria-label': `Take ${i.entry.name} off`, title: 'Take off', onclick: () => takeOff(i) }, '\u00d7'))));
    const quick = h('div.row', {}, h('button', { type: 'button', onclick: () => putBeside('The Merry Gull/gull') }, 'Add the Gull'), h('button', { type: 'button', onclick: () => putBeside('People and animals/man-fisher') }, 'Add a person'), sel ? h('button', { type: 'button', onclick: () => putBeside(sel.entry.id, { original: true }) }, 'Add the original') : null);
    const kids = [h('h2', {}, 'On the stage'), items, quick];
    if (sel) {
      kids.push(h('h2', {}, sel.entry.name), sel.original ? h('p', {}, 'This is the unchanged original, for comparison.') : null,
        !sel.original && seg('Verdict', [['keep', 'Keep'], ['change', 'Needs work'], ['ask', 'Ask'], [null, 'Open']], sel.verdict, (v) => change(() => { sel.verdict = v; })),
        !sel.original && note('What should stay, what should change', sel.note, (v) => change(() => { sel.note = v; }, true)),
        h('div.nums', {}, num('Left, right', r3(sel.x), (v) => { sel.x = v; moved(); }, 0.5), num('Near, far', r3(sel.z), (v) => { sel.z = v; moved(); }, 0.5), num('Up', r3(sel.y || 0), (v) => { sel.y = v; moved(); }, 0.25), num('Turned', Math.round((sel.ry * 180) / Math.PI), (v) => { sel.ry = (v * Math.PI) / 180; moved(); }, 15), !sel.original && num('Size', sel.scale, (v) => change(() => { sel.scale = Math.max(0.05, v); }), 0.05)));
      if (!sel.original) kids.push(...pieceBox(), ...addBox());
    }
    kids.push(h('h2', {}, 'Change sheet'), h('div.row', {}, h('button.main', { type: 'button', onclick: () => sheetBox('Change sheet', sheet(), h('button', { type: 'button', onclick: () => save('change-sheet.md', sheet()) }, 'Save as a file')) }, 'Open the sheet'), h('button', { type: 'button', onclick: () => { keepAll(); location.hash = '#impact'; } }, 'Check gameplay')), h('p.small', {}, saveNote));
    fill(side, kids);
  }
  const moved = () => { S.water(); S.dirty = true; solids(); readSoon(); keepAll(); };
  const note = (label, value, on) => { const t = h('textarea', { rows: '2', placeholder: label, 'aria-label': label, oninput: () => on(t.value) }); t.value = value || ''; return t; };
  const sheet = () => { const list = Object.entries(lib).filter(([, r]) => r.verdict || r.note || r.added.length || r.scale !== 1 || Object.keys(r.marks).length || Object.keys(r.patches).length).map(([id, r]) => { const on = S.items.find((i) => i.entry.id === id); if (on) return on; const entry = K.catalogue.byId.get(id); if (!entry) return null; const it = { entry, obj: entry.make(), ...r }; ed.pieces(it); return it; }).filter(Boolean); return list.length ? sheetMarkdown(list, ed, { rev: __WORKSHOP_REV__ }) : 'Nothing has been marked or changed yet.'; };
  function pieceBox() {
    const out = [h('h2', {}, 'Pieces')], p = picked[0];
    out.push(seg('A click picks', [['piece', 'One'], ['line', 'Alike', 'Everything made by the same line of code'], ['colour', 'Colour', 'Everything of this colour'], ['all', 'All']], how, (v) => { how = v; if (p) choose(sel, p); else if (v === 'all') choose(sel, ed.pieces(sel)[0]); }));
    if (!p) { out.push(h('p.small', {}, `Click a piece in the picture. This model has ${ed.pieces(sel).length}.`)); return out; }
    const m = sel.marks[p.id], q = sel.patches[p.id] || {}, pos = q.pos || [0, 0, 0], rot = q.rot || [0, 0, 0], scl = q.scl || [1, 1, 1];
    const setMark = (kind) => change(() => { for (const x of picked) if (kind) sel.marks[x.id] = { kind, note: (sel.marks[x.id] || {}).note || '' }; else delete sel.marks[x.id]; });
    const colIn = h('input', { type: 'color', 'aria-label': 'Colour', onchange: () => change(() => patchAll((x) => { x.col = colIn.value; })) }); colIn.value = q.col || p.col || '#ffffff';
    const tile = h('select', { 'aria-label': 'Texture', onchange: () => change(() => patchAll((x) => { x.tile = +tile.value; })) }, TILES.map((t, i) => h('option', { value: String(i) }, t))); tile.value = String(q.tile != null ? q.tile : p.tile != null ? p.tile : 7);
    const three = (label, arr, key, st, names) => h('div.nums', { 'aria-label': label }, names.map((n, i) => num(n, r3(arr[i]), (v) => change(() => patchAll((x) => { const a = (x[key] || (key === 'scl' ? [1, 1, 1] : [0, 0, 0])).slice(); a[i] = v; x[key] = a; })), st)));
    out.push(h('p.small', {}, `${picked.length > 1 ? `${picked.length} pieces` : ed.words(p)}${p.src ? ` from ${p.src}` : ''}`),
      seg('Mark', [['keep', 'Keep'], ['change', 'Change'], ['ask', 'Ask'], [null, 'None']], m ? m.kind : null, setMark), m ? note('Why', m.note, (v) => change(() => { for (const x of picked) if (sel.marks[x.id]) sel.marks[x.id].note = v; }, true)) : null,
      h('div.row', {}, h('label.field', {}, h('span', {}, 'Colour'), colIn), h('label.field', {}, h('span', {}, 'Texture'), tile)),
      three('Move', pos, 'pos', 0.1, ['Move x', 'Move y', 'Move z']), three('Turn', rot, 'rot', 5, ['Turn x', 'Turn y', 'Turn z']), three('Size', scl, 'scl', 0.05, ['Wide', 'High', 'Deep']),
      slider('Top', { min: -1, max: 1, value: q.taper || 0, show: (v) => (v < 0 ? 'narrower' : v > 0 ? 'wider' : 'as built'), on: (v) => change(() => patchAll((x) => { x.taper = v; }), true), done: () => { drawList(); stripSoon(); } }),
      h('div.row', {}, h('button', { type: 'button', onclick: () => change(() => patchAll((x) => { x.hide = !q.hide; })) }, q.hide ? 'Put it back' : 'Take it out'), h('button', { type: 'button', onclick: () => change(() => { for (const x of picked) delete sel.patches[x.id]; }) }, 'As built')));
    return out;
  }
  function addBox() {
    const at = () => { if (picked.length) { const pv = ed.pivot(picked); return [pv.at[0], r3(pv.at[1] + pv.size[1]), pv.at[2]]; } const b = S.bounds(sel); return [0, r3(Math.max(0, Math.min(b.max.y, 3))), 0]; };
    const which = h('select', { 'aria-label': 'What to add' }, h('optgroup', { label: 'Shapes' }, Object.entries(PRIMS).map(([k, n]) => h('option', { value: k }, n))), ['Props', 'Plants', 'People and animals', 'Buildings'].map((c) => h('optgroup', { label: c }, K.catalogue.list.filter((e) => e.cat === c).map((e) => h('option', { value: e.id }, e.name)))));
    const out = [h('h2', {}, 'Add a detail'), h('div.row', {}, which, h('button', { type: 'button', onclick: () => change(() => { const v = which.value; sel.added.push(PRIMS[v] ? { prim: v, size: [1, 1, 1], col: '#c8965a', tile: 0, pos: at(), rot: [0, 0, 0] } : { cat: v, scale: 1, pos: at(), rot: [0, 0, 0] }); }) }, 'Add'))];
    sel.added.forEach((a, i) => { const set = (f) => change(f), trip = (key, st, names) => h('div.nums', {}, names.map((n, k) => num(n, a[key][k], (v) => set(() => { a[key][k] = v; }), st)));
      const c = a.prim ? h('input', { type: 'color', 'aria-label': 'Colour', onchange: () => set(() => { a.col = c.value; }) }) : null; if (c) c.value = a.col; const t = a.prim ? h('select', { 'aria-label': 'Texture', onchange: () => set(() => { a.tile = +t.value; }) }, TILES.map((x, k) => h('option', { value: String(k) }, x))) : null; if (t) t.value = String(a.tile);
      const ent = a.cat && K.catalogue.byId.get(a.cat);
      out.push(h('details.added', { open: i === sel.added.length - 1 }, h('summary', {}, a.prim ? PRIMS[a.prim] : ent ? ent.name : a.cat), a.prim ? h('div.row', {}, h('label.field', {}, h('span', {}, 'Colour'), c), h('label.field', {}, h('span', {}, 'Texture'), t)) : num('Size', a.scale, (v) => set(() => { a.scale = v; }), 0.05), a.prim ? trip('size', 0.1, ['Wide', 'High', 'Deep']) : null, trip('pos', 0.1, ['x', 'y', 'z']), trip('rot', 5, ['Turn x', 'Turn y', 'Turn z']),
        h('div.row', {}, h('button', { type: 'button', onclick: () => set(() => { sel.added.push(JSON.parse(JSON.stringify({ ...a, pos: [r3(a.pos[0] + 0.6), a.pos[1], a.pos[2]] }))); }) }, 'Copy'), h('button', { type: 'button', onclick: () => set(() => { sel.added.splice(i, 1); }) }, 'Remove')))); });
    return out;
  }

  // ---- mouse and touch
  const ray = new THREE.Raycaster(), ptr = new Map(); let downAt = null, movedPx = 0, pinch = 0, grab = null;
  const cast = (e) => { const r = canvas.getBoundingClientRect(); ray.setFromCamera(new THREE.Vector2(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1), S.camera); return ray; };
  const hitAt = (e) => { cast(e); for (const x of ray.intersectObjects(S.items.map((i) => i.wrap), true)) { const o = x.object; if (!o.isMesh || o.userData.helper) continue; let top = o; while (top && !top.userData.item) top = top.parent; if (!top || !S.shown(o, top)) continue; const m = S.materialOf(o); if (m && m.transparent && m.depthWrite === false) continue; return { it: top.userData.item, mesh: o, tri: x.faceIndex }; } return null; };
  const seaAt = (e) => { cast(e); const p = new THREE.Vector3(); return ray.ray.intersectPlane(new THREE.Plane(new THREE.Vector3(0, 1, 0), 0), p) ? p : null; };
  canvas.addEventListener('pointerdown', (e) => { canvas.setPointerCapture(e.pointerId); ptr.set(e.pointerId, [e.clientX, e.clientY]); downAt = [e.clientX, e.clientY]; movedPx = 0; if (dragMode === 'object' && ptr.size === 1) { const hh = hitAt(e), p = seaAt(e); if (hh) { if (sel !== hh.it) choose(hh.it); if (p) grab = [sel.x - p.x, sel.z - p.z]; } } });
  canvas.addEventListener('pointermove', (e) => {
    const a = ptr.get(e.pointerId); if (!a) return; const dx = e.clientX - a[0], dy = e.clientY - a[1]; ptr.set(e.pointerId, [e.clientX, e.clientY]); movedPx += Math.abs(dx) + Math.abs(dy); const o = S.orbit;
    if (ptr.size >= 2) { const [p, q] = [...ptr.values()], d = Math.hypot(p[0] - q[0], p[1] - q[1]); if (pinch) o.dist = Math.max(1.5, Math.min(900, (o.dist * pinch) / d)); pinch = d; pan(dx / 2, dy / 2); }
    else if (grab && sel) { const p = seaAt(e); if (p) { sel.x = r3(p.x + grab[0]); sel.z = r3(p.z + grab[1]); S.water(); solids(); readSoon(); } }
    else if (e.buttons === 2 || e.shiftKey) pan(dx, dy); else { o.yaw -= dx * 0.008; o.pitch = Math.max(-0.2, Math.min(1.5, o.pitch + dy * 0.006)); } S.dirty = true;
  });
  const up = (e) => { if (!ptr.delete(e.pointerId)) return; pinch = 0; if (grab) { grab = null; drawSide(); keepAll(); } if (movedPx < 6 && e.type === 'pointerup') { const hh = hitAt(e); if (hh) { if (hh.mesh.userData.addedIndex != null) choose(hh.it); else choose(hh.it, hh.it.original ? null : ed.pieceAt(hh.it, hh.mesh, hh.tri)); } else { picked = []; highlight(); drawSide(); } } else stripSoon(); };
  canvas.addEventListener('pointerup', up); canvas.addEventListener('pointercancel', up); canvas.addEventListener('contextmenu', (e) => e.preventDefault());
  canvas.addEventListener('wheel', (e) => { e.preventDefault(); S.orbit.dist = Math.max(1.5, Math.min(900, S.orbit.dist * Math.exp(e.deltaY * 0.001))); S.dirty = true; stripSoon(); }, { passive: false });
  function pan(dx, dy) { const o = S.orbit, k = o.dist * 0.0016; o.target.x -= (Math.cos(o.yaw) * dx + Math.sin(o.yaw) * dy * Math.sin(o.pitch)) * k; o.target.z += (Math.sin(o.yaw) * dx - Math.cos(o.yaw) * dy * Math.sin(o.pitch)) * k; o.target.y += dy * k * Math.cos(o.pitch); }

  // ---- go
  S.resize(); const was = (saved.stage || []).filter((i) => K.catalogue.byId.has(i.id));
  for (const i of was.length ? was : [{ id: 'Buildings/chattel-tavern', x: -7 }, { id: 'The Merry Gull/gull', x: 4 }]) put(i.id, { x: i.x || 0, z: i.z || 0, y: i.y || 0, ry: i.ry || 0, original: i.original });
  drawTop(); drawList(); if (S.items[0]) choose(S.items[0]); else drawSide(); S.draw(); S.frame(); if (S.look.shading !== 'game') S.reshade(); solids(); S.start(); stripSoon();
  O = { K, S, ed, lib, put, putBeside, only, choose, sheet, change, drawStrip, islandSolids, get sel() { return sel; }, get picked() { return picked; }, setHow(v) { how = v; }, patchAll, undo };
  window.__workshop = Object.assign(window.__workshop || {}, { objects: O });
  return { show() { S.start(); S.resize(); }, hide() { S.stop(); } };
}
