// The impact report: what a change to a model, an animation or a number does to play. Two ways in: the changes made in Objects, measured
// here at once, and the last comparison of two versions of the game (npm run workshop:report).
import LAST from 'virtual:lastreport';
import { h, fill, seg, say, sheetBox, save, openFile } from '../ui.js';
import { load } from '../store.js';
import { LEVELS, compare, reportMarkdown } from './diff.js';

export async function mountImpact(root) {
  let from = LAST ? 'game' : 'mine', R = (LAST && LAST.data) || null, mine = null, busy = '', areas = new Set();
  const fresh = await load('impact'); if (fresh && fresh.findings && (!R || (fresh.at || '') >= (R.at || ''))) { R = fresh; from = 'game'; }
  const box = h('div.impact'); fill(root, box);

  /** a few models throw dice while they are built: both get the same dice, so only the edit differs */
  const same = (fn) => { const r = Math.random; let n = 11; Math.random = () => { n = (n * 16807) % 2147483647; return n / 2147483647; }; try { return fn(); } finally { Math.random = r; } };

  // ---- the objects changed in the first tool: each measured as it is in the game and as it is now
  async function measure() {
    busy = 'Starting the game\'s models...'; draw();
    try {
      const [{ mountObjects }, P] = await Promise.all([import('../objects/view.js'), import('./probe.js')]);
      let O = (window.__workshop || {}).objects; if (!O) { const hold = h('div', { style: 'position:fixed;left:-3000px;top:0;width:900px;height:600px' }); document.body.append(hold); await mountObjects(hold); O = window.__workshop.objects; O.S.stop(); }
      const list = Object.entries(O.lib).filter(([, r]) => Object.keys(r.patches).length || r.added.length || (r.scale || 1) !== 1), K = O.K, A = { rev: 'the game', objects: {}, numbers: (await import('virtual:numbers')).default, ship: null, failed: [] }, B = { ...A, rev: 'your changes', objects: {} };
      for (const [id, r] of list) {
        const entry = K.catalogue.byId.get(id); if (!entry) continue; busy = `Measuring ${entry.name}...`; draw(); await new Promise((f) => setTimeout(f));
        const a = same(() => entry.make()), b = same(() => entry.make()), it = { entry, obj: b, patches: r.patches, marks: {}, added: r.added }; O.ed.apply(it); if ((r.scale || 1) !== 1) b.group.scale.setScalar(r.scale);
        const hold = new K.THREE.Group(); hold.add(b.group);   // so that a changed scale is measured too
        A.objects[id] = P.probeObject(K, entry, a); B.objects[id] = P.probeObject(K, entry, b); for (const o of [a, b]) if (o.dispose) o.dispose();
      }
      mine = compare(A, B, { at: '' }); mine.edited = list.length; mine.where = used(O, list.map(([id]) => id));
    } catch (e) { console.error(e); mine = null; say('This could not be measured: ' + e.message); }
    busy = ''; draw();
  }
  /** where else the same lines of code draw something: the places an edit will reach once it is in the game */
  function used(O, ids) {
    const K = O.K, out = []; const lines = (e) => { const o = e.make(), s = new Set(); o.group.traverse((m) => { for (const p of (m.geometry && m.geometry.userData.parts) || []) if (p.src) s.add(p.src); }); if (o.dispose) o.dispose(); return s; };
    const places = K.catalogue.list.filter((e) => e.cat === 'Harbours' || e.cat === 'Hand-made places'); let kept = null;
    for (const id of ids) { const e = K.catalogue.byId.get(id); if (!e || ['The Merry Gull', 'Ships', 'People and animals'].includes(e.cat)) continue; const own = lines(e); if (!own.size) continue; kept = kept || places.map((p) => [p, lines(p)]); const at = kept.filter(([p, s]) => p.id !== id && [...own].filter((x) => s.has(x)).length > own.size * 0.6).map(([p]) => p.name); if (at.length) out.push({ name: e.name, at }); }
    return out;
  }

  // ---- drawing it
  const map = (id, m) => {
    const all = [m.a, m.b].filter(Boolean), far = Math.max(12, ...all.flatMap((i) => [...i.shore, ...i.solids.map((s) => Math.hypot(s.x, s.z) + s.r + (s.hl || 0)), i.dock ? Math.hypot(i.dock.x, i.dock.z) : 0])) + 5, NS = 'http://www.w3.org/2000/svg';
    const S = (t, a) => { const e = document.createElementNS(NS, t); for (const [k, v] of Object.entries(a)) e.setAttribute(k, v); return e; }, svg = S('svg', { viewBox: `${-far} ${-far} ${far * 2} ${far * 2}`, class: 'i-map', role: 'img', 'aria-label': `${R0().names[id] || id} from above, before and after` });
    const one = (i, cls) => { const pt = (k) => { const r = i.shore[k % 24] * 1.03, a = (k / 24) * Math.PI * 2; return [Math.cos(a) * r, Math.sin(a) * r]; }; const g = S('g', { class: cls }); g.append(S('polygon', { points: i.shore.map((_, k) => pt(k).map((v) => v.toFixed(1)).join(',')).join(' ') })); for (const s of i.solids) g.append(s.hl ? S('line', { x1: s.x - s.ax * s.hl, y1: s.z - s.az * s.hl, x2: s.x + s.ax * s.hl, y2: s.z + s.az * s.hl, 'stroke-width': s.r * 2, class: 'cap' }) : S('circle', { cx: s.x, cy: s.z, r: s.r })); if (i.dock) g.append(S('circle', { cx: i.dock.x, cy: i.dock.z, r: 1.2, class: 'dock' })); return g; };
    if (m.a) svg.append(one(m.a, 'was')); if (m.b) svg.append(one(m.b, 'now')); const g = S('g', { class: 'gull', transform: `translate(${-far + 7} ${far - 7})` }); g.append(S('ellipse', { rx: 1.4, ry: 3.45 })); svg.append(g);
    return h('figure', {}, svg, h('figcaption', {}, R0().names[id] || id));
  };
  const R0 = () => (from === 'mine' ? mine : R);
  const openPlace = async (id) => { location.hash = '#objects'; for (let k = 0; k < 100 && !(window.__workshop && window.__workshop.objects); k++) await new Promise((r) => setTimeout(r, 100)); const O = window.__workshop.objects; if (O && O.K.catalogue.byId.has(id)) { O.S.look.solids = true; O.only(id); } };
  function finding(f, D) {
    const pl = f.places.slice(0, 5), maps = f.places.filter((id) => D.maps[id]).slice(0, 2);
    return h('article.i-find', { 'data-level': f.level }, h('div', {}, h('h3', {}, f.area), h('p', {}, f.text), pl.length > 0 && (f.count > 1 || f.level > 0) ? h('p.small', {}, pl.map((id, i) => [i ? ', ' : 'Look at ', h('button.s-link', { type: 'button', onclick: () => openPlace(id) }, D.names[id] || id)]), f.count > pl.length ? ` and ${f.count - pl.length} more` : '') : null, f.src && f.src[0] !== 'added' ? h('p.small', {}, f.src.map((s) => `src/${s.replace(/^src\//, '')}`).join(', ')) : null), maps.length ? h('div.i-maps', {}, maps.map((id) => map(id, D.maps[id]))) : null);
  }
  function draw() {
    const D = R0(), kinds = D ? [...new Set(D.findings.map((f) => f.area))] : [], on = (f) => !areas.size || areas.has(f.area), worst = D && D.findings.length ? Math.max(...D.findings.map((f) => f.level)) : -1;
    const head = h('div.row', {}, seg('What to look at', [['mine', 'My changes in Objects'], ['game', 'The game, before and after']], from, (v) => { from = v; areas = new Set(); draw(); }), from === 'mine' ? h('button.main', { type: 'button', disabled: !!busy, onclick: measure }, mine ? 'Measure again' : 'Measure them') : h('button', { type: 'button', onclick: async () => { const f = await openFile(); if (!f) return; try { const j = JSON.parse(f.text); R = j.data || j; if (!R.findings) throw new Error(); draw(); } catch (e) { say('That is not an impact report'); } } }, 'Open another report'), D ? h('button', { type: 'button', onclick: () => sheetBox('Impact report', reportMarkdown(D), h('button', { type: 'button', onclick: () => save('impact.md', reportMarkdown(D)) }, 'Save as a file')) }, 'As text') : null);
    if (busy) return fill(box, head, h('p.wait', {}, busy));
    if (!D) return fill(box, head, h('div.i-empty', {}, from === 'mine' ? h('p', {}, 'Change something in Objects, then measure it here: what it does to collision, to reaching a pier, to the places that use the same model, and to the cost of drawing it.') : [h('p', {}, 'No comparison yet. Claude runs it after a change to a model, an animation or a number:'), h('pre', {}, 'npm run workshop:report')]));
    const verdict = from === 'mine' && !mine.edited ? 'Nothing is changed in Objects yet.' : worst < 0 ? 'Nothing it measures has changed.' : worst === 3 ? 'This breaks play. Fix it before it goes in.' : worst === 2 ? 'This plays differently.' : worst === 1 ? 'Nothing breaks. A few things to try by hand.' : 'Only the look changes.';
    fill(box, head, h('h2.i-verdict', { 'data-level': worst }, verdict), h('p.small', {}, from === 'mine' ? `${mine.edited} changed ${mine.edited === 1 ? 'object' : 'objects'} against the game.` : `${D.from} against ${D.to}${D.dirty ? ' with uncommitted changes' : ''}, ${D.measured} objects and places measured${D.at ? `, ${D.at}` : ''}.`),
      kinds.length > 1 ? h('div.row', { role: 'group', 'aria-label': 'Show only' }, kinds.map((k) => h('button', { type: 'button', 'aria-pressed': String(areas.has(k)), onclick: () => { areas.has(k) ? areas.delete(k) : areas.add(k); draw(); } }, `${k} ${D.findings.filter((f) => f.area === k).length}`))) : null,
      [3, 2, 1, 0].map((lv) => { const f = D.findings.filter((x) => x.level === lv && on(x)); return f.length ? h('section', {}, h('h2', {}, LEVELS[lv][0]), LEVELS[lv][1] ? h('p.small', {}, LEVELS[lv][1]) : null, f.map((x) => finding(x, D))) : null; }),
      from === 'mine' && mine.where.length ? h('section', {}, h('h2', {}, 'Where the change arrives'), h('p.small', {}, 'These places are built from the same lines of code.'), h('ul', {}, mine.where.map((w) => h('li', {}, h('b', {}, w.name), `: ${w.at.slice(0, 8).join(', ')}${w.at.length > 8 ? ` and ${w.at.length - 8} more` : ''}`)))) : null,
      from === 'game' && D.files && D.files.length ? h('details', {}, h('summary', {}, `Changed files: ${D.files.length}`), h('p.small', {}, D.files.join(', '))) : null,
      from === 'game' && D.standing && D.standing.length ? h('details', {}, h('summary', {}, 'Already so, change or no change'), h('p', {}, 'Drawn at hull height and not solid, so the Gull sails through it. These files draw it:'), h('ul', {}, D.standing.map((s) => h('li', {}, `src/${s.file}: ${s.count} ${s.count === 1 ? 'place' : 'places'}, for example `, h('button.s-link', { type: 'button', onclick: () => openPlace(s.worst) }, s.name))))) : null,
      h('p.small', {}, 'Not measured: sound, feel, story, and what only happens over time in the running game.'));
  }
  draw();
  window.__workshop = Object.assign(window.__workshop || {}, { impact: { measure, get mine() { return mine; }, get R() { return R; } } });
  return { show() { if (from === 'mine' && mine) mine.stale = true; draw(); }, hide() {} };
}
