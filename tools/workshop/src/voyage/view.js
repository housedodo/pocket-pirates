// The voyage tool: the whole game sailed many times by four kinds of player, one voyage drawn as a timeline, what stands out, and numbers
// to change. The sailing is in model.js, what the voyages mean together in summary.js; this file only shows it.
import FACTS from 'virtual:voyagefacts';
import STORY from 'virtual:storyfacts';
import { h, fill, seg, say, copy, sheetBox, save, slider } from '../ui.js';
import { load, keep } from '../store.js';
import { buildStory } from '../story/links.js';
import * as E from '../story/engine.js';
import { PLAYERS, TRAITS, ASSUME, KNOBS, goodKnobs, defaults, prepare, sail } from './model.js';
import * as Q from './summary.js';

const NS = 'http://www.w3.org/2000/svg', ROWS = [['story', 'Story'], ['place', 'Places'], ['find', 'Finds'], ['buy', 'Bought'], ['fight', 'Raiders'], ['loss', 'Set back']];
const svg = (tag, at = {}, ...kids) => { const e = document.createElementNS(NS, tag); for (const [k, v] of Object.entries(at)) if (v != null) e.setAttribute(k, v); for (const c of kids.flat()) if (c != null) e.append(c); return e; };
const ALLKNOBS = [...KNOBS, ...goodKnobs(FACTS)], WASTE = { sailing: 'Sailing', ashore: 'In harbours', digging: 'Digging and diving', reading: 'Reading and puzzling', searching: 'Looking for the way', fishing: 'Fishing' };

export async function mountVoyage(root) {
  const base = buildStory(STORY), saved = (await load('voyage')) || {}, storySheet = (await load('story')) || {};
  let N = saved.knobs || {}, A = { ...defaults(), ...(saved.assume || {}) }, people = PLAYERS.map((p) => ({ ...p, ...((saved.players || {})[p.id] || {}) })), RUNS = [12, 24, 48].includes(saved.runs) ? saved.runs : 12, who = 'story', tab = 'voyage', pickRun = null, useStory = saved.useStory !== false, note = '';
  let edited = null, edits = 0; const readStory = (sheet) => { edited = sheet && sheet.pack ? E.unpack(base, sheet.pack) : null; const d = edited ? E.diff(base, edited) : null; edits = d ? d.added.length + d.removed.length + d.changed.length : 0; }; readStory(storySheet);
  let NOW = {}, GAME = {}, prep = null, token = 0, busy = false, gameKey = '';
  const top = h('div.v-top'), main = h('div.v-main'), side = h('aside.v-side'); fill(root, h('div.voyage', {}, top, main, side));
  const changed = () => ALLKNOBS.filter(([id]) => N[id] != null && Math.abs(N[id] - 1) > 1e-6), differs = () => changed().length > 0 || (useStory && edits > 0);
  const store = () => keep('voyage', { knobs: N, assume: Object.fromEntries(Object.entries(A).filter(([k, v]) => v !== defaults()[k])), players: Object.fromEntries(people.map((p) => [p.id, Object.fromEntries(TRAITS.map(([t]) => [t, p[t]]))])), runs: RUNS, useStory }, (t) => { note = t; const e = top.querySelector('.v-saved'); if (e) e.textContent = t; });

  // ---- the sailing, a voyage at a time so the page stays alive
  async function go() {
    const my = ++token, key = JSON.stringify([A, people, RUNS]); busy = true; drawTop(); main.dataset.busy = '1';
    const P0 = prepare(FACTS, base, STORY), P1 = useStory && edits ? prepare(FACTS, edited, STORY) : P0, now = {}, game = key === gameKey ? GAME : {}, jobs = [];
    for (const p of people) { now[p.id] = []; if (key !== gameKey) game[p.id] = []; for (let i = 1; i <= RUNS; i++) { if (key !== gameKey) jobs.push([game, P0, p, {}, i]); if (differs()) jobs.push([now, P1, p, N, i]); } }
    let last = performance.now(), n = 0;
    for (const [to, P, p, k, i] of jobs) { to[p.id].push(sail(P, p, A, k, i)); n++; if (performance.now() - last > 40) { const b = top.querySelector('progress'); if (b) b.value = n / jobs.length; await new Promise((r) => setTimeout(r)); last = performance.now(); if (my !== token) return; } }
    GAME = game; gameKey = key; NOW = differs() ? now : game; prep = P1; busy = false; pickRun = null; delete main.dataset.busy; drawTop(); draw();
  }
  let wait = 0; const again = () => { store(); clearTimeout(wait); wait = setTimeout(go, 120); };

  // ---- the head
  function drawTop() {
    fill(top, seg('View', [['voyage', 'One voyage'], ['all', 'All players'], ['finds', 'What stands out'], ['money', 'Money and goods'], ['map', 'Where they get to']], tab, (v) => { tab = v; draw(); }),
      busy ? h('label.v-busy', {}, `Sailing ${RUNS} voyages each `, h('progress', { max: '1', value: '0' })) : null,
      h('span.tools', {}, h('span.small.v-saved', {}, note), h('button', { type: 'button', disabled: busy || null, onclick: () => { const t = report(); sheetBox('Voyage report', t, h('button', { type: 'button', onclick: () => save('voyage-report.txt', t) }, 'Save as file')); } }, 'Report')));
  }
  const whoSeg = () => seg('Player', people.map((p) => [p.id, p.name, p.what]), who, (v) => { who = v; pickRun = null; draw(); });
  function effects() {
    if (!differs()) return null; const C = Q.compare(GAME, NOW, people);
    return h('section.v-effect', {}, h('h2', {}, 'What your changes do'), C.length ? h('ul', {}, C.slice(0, 9).map((c) => h('li', {}, h('b', {}, c.what), h('span', {}, c.who), h('span.v-ft', {}, `${c.from} `, h('i', {}, 'to'), ` ${c.to}`)))) : h('p', {}, `Nothing that stands out from chance in ${RUNS} voyages each. ${RUNS < 48 ? 'More voyages show smaller effects.' : ''}`), C.length > 9 ? h('p.small', {}, `${C.length - 9} smaller ones are in the report.`) : null);
  }
  function draw() {
    if (!prep) return; const r = NOW[who]; if (FACTS.missed.length && !main.dataset.told) { main.dataset.told = '1'; say('Some numbers could not be read from the code'); }
    const v = { voyage: () => oneVoyage(r), all: table, finds: finds, money, map }[tab]();
    fill(main, FACTS.missed.length ? h('p.warn', {}, `Not found in the code any more, an old value stands in: ${FACTS.missed.join('; ')}`) : null, effects(), v); if (tab === 'voyage') paint();
  }

  // ---- one voyage as a timeline
  let paint = () => {};
  function oneVoyage(runs) {
    const typ = Q.typical(runs), r = pickRun ? runs.find((x) => x.seed === pickRun) || typ : typ, s = Q.sums(runs), box = h('div.v-chart'), read = h('p.v-read', { 'aria-live': 'off' }, 'Point at the timeline, or use the arrow keys on it.'), old = differs() ? Q.typical(GAME[who]) : null, end = r.end ? prep.by.get(r.end) : null;
    paint = () => timeline(box, r, old, read);
    const quiet = [...r.quiet].sort((a, b) => b.to - b.from - (a.to - a.from)).slice(0, 5);
    return [h('div.v-line', {}, whoSeg(), h('label.v-pick', {}, 'Voyage ', h('select', { onchange: (e) => { pickRun = +e.target.value; draw(); } }, runs.map((x) => h('option', { value: x.seed, selected: x === r || null }, `${x.seed}: ${Q.hm(x.min)}${x === typ ? ' (typical)' : ''}`))))),
      h('p.v-sum', {}, h('b', {}, end ? `${Q.hm(r.min)} to "${end.title}"` : `Still sailing after ${Q.hm(r.min)}`), `, ${Math.ceil(r.days)} days in the game. ${r.ports} harbours, ${r.chests} chests, ${r.count.raiders} raiders met, ${r.count.sunk ? (r.count.sunk === 1 ? 'sunk once' : `sunk ${r.count.sunk} times`) : 'never sunk'}. ${Math.round(r.gold).toLocaleString('en')} gold left.`),
      box, read,
      h('div.v-two', {}, h('section', {}, h('h2', {}, 'Longest stretches without anything new'), quiet.length ? h('ol.v-quiet', {}, quiet.map((q) => h('li', {}, h('b', {}, Q.hm((q.to - q.from) / 60)), h('span', {}, `from ${Q.hm(q.from / 60)}. After "${q.after}", before "${q.before}".${q.save ? ` Saving for ${q.save}.` : ''}`)))) : h('p', {}, 'None longer than 8 minutes.')),
        h('section', {}, h('h2', {}, 'Where the time goes'), bars(s.spent.map(([k, v]) => [WASTE[k], v / 60]), (v) => Q.hm(v)))),
      h('details.v-log', {}, h('summary', {}, 'The whole log'), h('div.v-scroll', {}, h('table', {}, h('thead', {}, h('tr', {}, ['Time', 'Day', 'What', 'Gold'].map((t) => h('th', {}, t)))), h('tbody', {}, r.log.filter((l) => l.kind !== 'sight').map((l) => h('tr', { 'data-kind': l.kind }, h('td', {}, Q.hm(l.t / 60)), h('td', {}, l.day + 1), h('td', {}, l.text), h('td', {}, l.gold)))))))];
  }
  function timeline(box, r, old, read) {
    const W = Math.max(300, box.clientWidth), L = W < 560 ? 62 : 84, Rr = 14, T = Math.max(r.min, 1), x = (m) => L + (m / T) * (W - L - Rr), rowH = 24, y0 = 26, yRows = y0, yGold = yRows + ROWS.length * rowH + 30, hG = 110, yDread = yGold + hG + 34, hD = 54, yHull = yDread + hD + 30, hH = 44, H = yHull + hH + 26;
    const top1 = Math.max(100, ...r.line.map((l) => l[1]), ...(old ? old.line.filter((l) => l[0] <= T).map((l) => l[1]) : [])), nice = (v) => { const p = 10 ** Math.floor(Math.log10(v)), k = v / p; return (k <= 1 ? 1 : k <= 2 ? 2 : k <= 5 ? 5 : 10) * p; }, gMax = nice(top1), hullMax = 100 + 30 * r.up.hull;
    const S = svg('svg', { width: W, height: H, viewBox: `0 0 ${W} ${H}`, role: 'img', tabindex: 0, 'aria-label': `Timeline of one voyage, ${Q.hm(r.min)}. The whole log is below as a table.` }), text = (tx, a, t) => svg('text', { ...a, x: tx }, document.createTextNode(t));
    for (const q of r.quiet) { S.append(svg('rect', { class: 'quiet', x: x(q.from / 60), y: y0 - 14, width: Math.max(1, x(q.to / 60) - x(q.from / 60)), height: H - y0 - 8 })); } { const q = [...r.quiet].sort((a, b) => b.to - b.from - a.to + a.from)[0]; if (q) { const a = x(q.from / 60), b = x(q.to / 60), m = Math.min(W - Rr - 28, Math.max(L + 28, (a + b) / 2)); S.append(text(m, { y: 9, class: 'lab', 'text-anchor': 'middle' }, `quiet ${Q.hm((q.to - q.from) / 60)}`)); } }
    ROWS.forEach(([k, name], i) => { const y = yRows + i * rowH + rowH / 2; S.append(text(0, { y: y + 4, class: 'lab' }, name), svg('line', { class: 'grid', x1: L, x2: W - Rr, y1: y, y2: y })); for (const l of r.log) if (l.kind === k) S.append(svg('rect', { class: k === 'loss' ? 'ev loss' : 'ev', x: x(l.t / 60) - 1.5, y: y - 7, width: 3, height: 14, rx: 1.5 })); });
    const band = (y, hh, name, max, lines, show) => { S.append(text(0, { y: y + 4, class: 'lab' }, name)); for (const v of [0, max]) { const yy = y + hh - (v / max) * hh; S.append(svg('line', { class: 'grid', x1: L, x2: W - Rr, y1: yy, y2: yy }), text(L - 6, { y: yy + 4, class: 'num', 'text-anchor': 'end' }, show(v))); } for (const [pts, cls] of lines) S.append(svg('path', { class: cls, d: pts.filter((p) => p[0] <= T).map((p, i) => `${i ? 'L' : 'M'}${x(p[0]).toFixed(1)} ${(y + hh - (Math.min(max, p[1]) / max) * hh).toFixed(1)}`).join('') })); };
    band(yGold, hG, 'Gold', gMax, [...(old ? [[old.line.map((l) => [l[0], l[1]]), 'ln was']] : []), [r.line.map((l) => [l[0], l[1]]), 'ln']], (v) => (v >= 10000 ? `${v / 1000}k` : v)); if (old) S.append(text(W - Rr, { y: yGold - 6, class: 'lab', 'text-anchor': 'end' }, 'dashed: the game as it is'));
    band(yDread, hD, 'Dread', 1, [[r.line.map((l) => [l[0], l[2]]), 'ln']], (v) => v); band(yHull, hH, 'Hull', hullMax, [[r.line.map((l) => [l[0], l[3]]), 'ln']], (v) => v);
    const step = [5, 10, 15, 30, 60, 120, 180, 300].find((s) => T / s <= (W < 560 ? 5 : 11)) || 600; for (let m = 0; m <= T; m += step) S.append(text(x(m), { y: H - 4, class: 'num', 'text-anchor': m ? 'middle' : 'start' }, step >= 60 ? `${m / 60} h` : Q.hm(m)));
    const cross = svg('line', { class: 'cross', y1: y0 - 12, y2: H - 18, visibility: 'hidden' }); S.append(cross); let cur = 0;
    const at = (m) => { cur = Math.max(0, Math.min(T, m)); cross.setAttribute('x1', x(cur)); cross.setAttribute('x2', x(cur)); cross.setAttribute('visibility', 'visible'); const l = [...r.line].reverse().find((p) => p[0] <= cur) || r.line[0], near = r.log.filter((e) => !['sight', 'work'].includes(e.kind) && Math.abs(e.t / 60 - cur) <= T / 60).sort((a, b) => Math.abs(a.t / 60 - cur) - Math.abs(b.t / 60 - cur)).slice(0, 4).sort((a, b) => a.t - b.t), q = r.quiet.find((z) => z.from / 60 <= cur && z.to / 60 >= cur); fill(read, h('b', {}, `${Q.hm(cur)}. `), `Gold ${l[1]}, dread ${l[2]}, hull ${l[3]}. `, near.length ? near.map((e) => e.text).join(' · ') : q ? `Nothing new for ${Q.hm((q.to - q.from) / 60)}.` : ''); };
    S.addEventListener('pointermove', (e) => at(((e.clientX - S.getBoundingClientRect().left - L) / (W - L - Rr)) * T)); S.addEventListener('pointerdown', (e) => at(((e.clientX - S.getBoundingClientRect().left - L) / (W - L - Rr)) * T)); S.addEventListener('keydown', (e) => { const d = { ArrowLeft: -1, ArrowRight: 1 }[e.key]; if (d) { e.preventDefault(); at(cur + (d * T) / 60); } }); box.replaceChildren(S);
  }
  const bars = (L, show) => { const m = Math.max(...L.map((x) => x[1]), 1); return h('ul.v-bars', {}, L.filter((x) => x[1] > 0).map(([k, v]) => h('li', {}, h('span', {}, k), h('span.v-bar', {}, h('i', { style: `width:${(v / m) * 100}%` })), h('span.v-n', {}, show(v))))); };

  // ---- all players
  function table() {
    const M = people.map((p) => Q.marks(NOW[p.id])), O = differs() ? people.map((p) => Q.marks(GAME[p.id])) : null, S = people.map((p) => Q.sums(NOW[p.id])), C = differs() ? Q.compare(GAME, NOW, people) : [];
    const cell = (i, j) => { const m = M[j][i], o = O && O[j][i], hit = C.some((c) => c.who === people[j].name && c.what === m.name); return h('td', { 'data-changed': hit ? '1' : null }, m.min == null ? h('span.small', {}, m.share ? `only ${Math.round(m.share * 100)}% do` : 'never') : [h('b', {}, Q.hm(m.min)), h('small', {}, ` day ${Math.round(m.day)}`)], hit && o ? h('small.v-was', {}, `was ${o.min == null ? 'hardly ever' : Q.hm(o.min)}`) : null); };
    const row = (name, f) => h('tr', {}, h('th', {}, name), S.map((s) => h('td', {}, f(s))));
    return h('section', {}, h('h2', {}, `When they get there: the middle of ${RUNS} voyages, in playing time`), h('div.v-scroll', {}, h('table.v-table', {}, h('thead', {}, h('tr', {}, h('th', {}), people.map((p) => h('th', {}, p.name)))), h('tbody', {}, Q.MARKS.map(([, name], i) => h('tr', {}, h('th', {}, name), people.map((_, j) => cell(i, j)))), row('Reaches an ending', (s) => `${Math.round(s.ended * 100)}%`), row('Length', (s) => Q.hm(s.end)), row('Gold earned an hour', (s) => Math.round(s.perHour)), row('Gold left', (s) => Math.round(s.gold).toLocaleString('en')), row('Raiders met', (s) => s.raiders.toFixed(1)), row('Sunk', (s) => s.sunk.toFixed(1)), row('Time with nothing new', (s) => Q.hm(s.quiet))))), h('p.small', {}, 'Whoever explores or trades keeps going after the Table opens; they stop at about 60% of the longest voyage in the assumptions.'));
  }
  // ---- what stands out
  function finds() {
    const L = Q.findings(prep, NOW, people, N, A), was = differs() ? new Set(Q.findings(prep, GAME, people, {}, A).map((f) => f.title)) : null, W = { 3: 'In the way', 2: 'Worth a look', 1: 'Good to know' };
    const gone = was ? [...was].filter((t) => !L.some((f) => f.title === t)) : [];
    return h('section.v-finds', {}, [3, 2, 1].map((lv) => { const l = L.filter((f) => f.level === lv); return l.length ? [h('h2', {}, W[lv]), l.map((f) => h('article', { 'data-level': f.level }, h('small', {}, f.group), h('div', {}, h('h3', {}, f.title, was && !was.has(f.title) ? h('span.v-new', {}, 'new with your changes') : null), h('p', {}, f.text))))] : null; }), gone.length ? h('p', {}, `No longer there with your changes: ${gone.join('; ')}.`) : null);
  }
  function money() {
    const R = Q.routes(prep, N), s = Q.sums(NOW[who]), g = (v) => Math.round(v).toLocaleString('en');
    return [whoSeg(), h('div.v-two', {}, h('section', {}, h('h2', {}, 'Gold in, one voyage'), bars(s.income, g)), h('section', {}, h('h2', {}, 'Gold out, one voyage'), bars(s.outlay, g))),
      h('section', {}, h('h2', {}, 'What a crate brings'), h('p.small', {}, 'Bought where it is made, sold where it pays best, six crates at a time, an average over 26 weeks. Your own crates push the price down, and that is counted.'), h('div.v-scroll', {}, h('table.v-table', {}, h('thead', {}, h('tr', {}, ['', 'From', 'Best sold in', 'Costs', 'Gain a crate', 'Gain for each gold'].map((t) => h('th', {}, t)))), h('tbody', {}, R.map((x) => h('tr', {}, h('th', {}, x.name, x.luxury ? h('small', {}, ' charter') : null), h('td', {}, x.from), h('td', {}, x.to), h('td', {}, x.buy.toFixed(0)), h('td', {}, h('b', {}, x.gain.toFixed(0))), h('td', {}, x.back.toFixed(1))))))))];
  }
  function map() {
    const runs = NOW[who], share = (id) => runs.filter((r) => r.portIds.includes(id)).length / runs.length, read = h('p.v-read', {}, 'Point at a harbour.'), S = svg('svg', { class: 'v-map', viewBox: '-2720 -2720 5440 5440', role: 'img', 'aria-label': 'Harbours by how many voyages reach them. The list below has the same.' });
    for (const g of [820, 1250, 1650, 1950]) S.append(svg('circle', { class: 'ring', r: g })); for (const d of FACTS.isles) if (d.type !== 'harbour') S.append(svg('circle', { class: 'isle', cx: d.x, cy: d.z, r: Math.max(14, d.r) }));
    const T = FACTS.lm.table; if (T) S.append(svg('text', { class: 'maplab', x: T.x, y: T.z, 'text-anchor': 'middle' }, document.createTextNode('the Table')));
    const L = prep.harbours.map((d) => ({ d, s: share(d.id) })).sort((a, b) => b.s - a.s); for (const { d, s } of [...L].reverse()) { const c = svg('circle', { class: 'port', cx: d.x, cy: d.z, r: 62, 'fill-opacity': (0.08 + 0.92 * s).toFixed(2), tabindex: 0 }), t = () => fill(read, h('b', {}, `${d.name}. `), `Reached in ${Math.round(s * 100)}% of the voyages. ${Math.round(Math.hypot(d.x, d.z))} from home${(d.broken || []).length ? `, broken: ${d.broken.join(', ').replace('wright', 'shipwright')}` : ''}.`); c.addEventListener('pointerenter', t); c.addEventListener('focus', t); c.addEventListener('click', t); S.append(c); }
    return [whoSeg(), h('p.small', {}, 'The fuller the circle, the more voyages put in there. Rings: how far the fog lets you sail at each step.'), h('div.v-mapbox', {}, S, h('div', {}, read, h('ul.v-ports', {}, L.map(({ d, s }) => h('li', {}, h('span', {}, d.name), h('span', {}, `${Math.round(s * 100)}%`))))))];
  }

  // ---- the numbers
  function drawSide() {
    const good = (id) => FACTS.goods[id.slice(5)], show = (id) => (v) => (id.startsWith('good:') ? `${Math.round(good(id).base * v)} g` : `×${(+v).toFixed(2)}`), groups = [...new Set(ALLKNOBS.map((k) => k[2]))], few = (v) => (+v).toFixed(v < 3 ? 2 : 0).replace(/\.00$/, '');
    fill(side, h('h2', {}, 'Change a number'), h('p.small', {}, 'Nothing in the game changes. You see what it would do.'),
      groups.map((g) => h('details', { open: g !== 'Goods' && g !== 'Sea and time' || null }, h('summary', {}, g), ALLKNOBS.filter((k) => k[2] === g).map(([id, name, , src]) => { const s = slider(name, { min: 0.25, max: 3, step: 0.05, value: N[id] == null ? 1 : N[id], show: show(id), on: () => {}, done: (v) => { if (Math.abs(v - 1) < 0.001) delete N[id]; else N[id] = v; s.dataset.on = N[id] == null ? '' : '1'; again(); } }); s.title = src; s.dataset.on = N[id] == null ? '' : '1'; return s; }))),
      h('div.row', {}, h('button', { type: 'button', onclick: () => { N = {}; drawSide(); again(); } }, 'As in the game'), h('button', { type: 'button', onclick: () => (changed().length ? copy(changeText(), 'Changes copied') : say('Nothing is changed')) }, 'Copy changes')),
      edits ? h('label.v-check', {}, h('input', { type: 'checkbox', checked: useStory || null, onchange: (e) => { useStory = e.target.checked; again(); } }), ` Sail the story with my ${edits} ${edits === 1 ? 'change' : 'changes'} from the Story tool`) : h('p.small', {}, 'Changes made in the Story tool are sailed here too.'),
      h('details', {}, h('summary', {}, 'The players'), h('p.small', {}, 'Invented, not measured. Set them the way your players really are.'), people.map((p) => h('div.v-person', {}, h('h3', {}, p.name), h('p.small', {}, p.what), TRAITS.map(([t, name]) => slider(name, { min: 0, max: 1, step: 0.05, value: p[t], show: (v) => (+v).toFixed(2), on: () => {}, done: (v) => { p[t] = v; again(); } }))))),
      h('details', {}, h('summary', {}, 'What is assumed'), h('p.small', {}, 'These are not in the code. After a real playtest, put in what you saw.'), ASSUME.map(([id, name, d, unit, lo, hi, why]) => h('div.v-ass', {}, slider(name, { min: lo, max: hi, step: hi <= 2 ? 0.02 : hi <= 10 ? 0.1 : 1, value: A[id], show: (v) => `${few(v)}${unit ? ` ${unit}` : ''}`, on: () => {}, done: (v) => { A[id] = v; again(); } }), why ? h('p.small', {}, why) : null)), h('button', { type: 'button', onclick: () => { A = defaults(); people = PLAYERS.map((p) => ({ ...p })); drawSide(); again(); } }, 'Back to the first guesses')),
      h('div.row', {}, seg('Voyages for each player', [[12, '12'], [24, '24'], [48, '48']], RUNS, (v) => { RUNS = v; again(); }), h('span.small', {}, 'voyages each')),
      h('details', {}, h('summary', {}, 'What it cannot tell'), h('ul.v-not', {}, ['Whether a quiet hour is cosy or dull.', 'Steering, fights and weather are averages, so danger is rougher than money.', 'Haggling by a harbour\'s mood, hands and their wages, dice, letters with money, the follower, the floating market and local life are left out.', 'The hut\'s die is thrown fairly; bad throws cost nothing here.'].map((t) => h('li', {}, t)))));
  }
  const changeText = () => changed().map(([id, name, , src]) => `${name}: ${id.startsWith('good:') ? `${FACTS.goods[id.slice(5)].base} to ${Math.round(FACTS.goods[id.slice(5)].base * N[id])} gold` : `×${N[id].toFixed(2)}`}  (${src})`).join('\n');
  function report() {
    const C = differs() ? Q.compare(GAME, NOW, people) : [], L = Q.findings(prep, NOW, people, N, A), out = [`HOIST, simulated voyages. Game version ${__WORKSHOP_REV__}, ${RUNS} voyages for each kind of player.`, ''];
    if (differs()) out.push('CHANGED', changeText() || '(numbers as in the game)', useStory && edits ? `${edits} changes from the Story tool` : '', '', 'WHAT IT DOES', ...(C.length ? C.map((c) => `- ${c.who}. ${c.what}: ${c.from} to ${c.to}`) : ['Nothing that stands out from chance.']), '');
    out.push('WHEN THEY GET THERE', ...people.map((p) => `${p.name}: ${Q.marks(NOW[p.id]).filter((m) => m.min != null).map((m) => `${m.name} ${Q.hm(m.min)}`).join('; ')}; length ${Q.hm(Q.sums(NOW[p.id]).end)}`), '', 'WHAT STANDS OUT', ...L.map((f) => `- [${f.level === 3 ? 'in the way' : f.level === 2 ? 'look' : 'note'}] ${f.title}. ${f.text}`), '', 'The players and their habits are assumptions, not measurements.'); return out.join('\n');
  }
  drawSide(); drawTop(); new ResizeObserver(() => { if (tab === 'voyage' && !busy) paint(); }).observe(main); go();
  window.__workshop = window.__workshop || {}; window.__workshop.voyage = { get now() { return NOW; }, get busy() { return busy; }, set(k, v) { N[k] = v; drawSide(); again(); }, report };
  return { async show() { const s = (await load('story')) || {}, was = JSON.stringify(edited && E.pack(base, edited)); readStory(s); if (was !== JSON.stringify(edited && E.pack(base, edited))) { drawSide(); if (useStory) go(); } else if (tab === 'voyage' && !busy) paint(); }, hide() {} };
}
