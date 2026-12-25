// The story tool: the whole story on one map, played through, its decisions side by side, its loose ends, and the changes made here.
// All the thinking is in engine.js; this file only shows it and hands edits over.
import FACTS from 'virtual:storyfacts';
import { h, fill, seg, say, sheetBox, save } from '../ui.js';
import { load, keep } from '../store.js';
import { buildStory } from './links.js';
import * as E from './engine.js';

const KINDS = { goal: 'Main goal', sign: 'Sign', question: 'Question', choice: 'Decision', gate: 'Wall', gear: 'Fitting out', ending: 'Ending', scene: 'Scene' };
const STATE = { joined: 'Joined to the story', partly: 'Has a loose end', loose: 'Leads nowhere', apart: 'Alone on purpose', empty: 'Empty' };
const PICKS = { hutdie: 'At the hut, after the first throw', struck: 'A raider strikes her colours', patience: 'The family on the Patience', toll: 'The Toll asks for his toll', hesk: 'Hesper, alone in the fog', edge: 'At the Edge', table: 'At the Table', die: 'The last throw (the die decides)' };

export async function mountStory(root) {
  const base = buildStory(FACTS), saved = (await load('story')) || {};
  let S = E.unpack(base, saved.pack), notes = saved.notes || [], sel = null, tab = 'map', find = '', saveNote = '', past = [], fresh = [], done = [], onlyWay = false, moving = null;
  const body = h('div.s-body'), side = h('aside.s-side'), top = h('div.s-top'); fill(root, h('div.story', {}, top, body, side));
  const by = () => E.index(S), T = (id) => (by().get(id) || { title: id }).title;

  // ---- one edit, one undo step
  function take(r, what) {
    if (r.refused) { say(r.refused); return false; }
    past.push({ S, notes }); if (past.length > 80) past.shift(); S = r.story; fresh = r.notes; notes = [...notes, ...r.notes]; if (sel && !by().has(sel)) sel = null; done = done.filter((id) => by().has(id));
    keepIt(); draw(); if (what) say(r.notes.length ? `${what}. ${r.notes.length} other ${r.notes.length === 1 ? 'thing' : 'things'} readapted` : what); return true;
  }
  const keepIt = () => keep('story', { pack: E.pack(base, S), notes, done }, (t) => { saveNote = t; const e = top.querySelector('.s-saved'); if (e) e.textContent = t; });
  const undo = () => { const p = past.pop(); if (!p) return; S = p.S; notes = p.notes; fresh = []; if (sel && !by().has(sel)) sel = null; keepIt(); draw(); };
  const problems = () => E.check(S, FACTS.banned), count = () => { const d = E.diff(base, S); return d.added.length + d.removed.length + d.changed.length; };
  const pick = (id) => { sel = id; fresh = []; draw(); };

  // ---- the head
  function drawTop() {
    const P = problems(), bad = P.filter((p) => ['break', 'order', 'words'].includes(p.level)).length, loose = P.filter((p) => p.level === 'loose').length, n = count();
    const b = seg('View', [['map', 'Map'], ['walk', 'Play it through'], ['pick', 'Decisions'], ['loose', `Loose ends ${loose || ''}`], ['done', `Changes ${n || ''}`]], tab, (v) => { tab = v; fresh = []; draw(); });
    const q = h('input', { type: 'search', placeholder: `Find in ${S.beats.length} parts`, 'aria-label': 'Find in the story', oninput: () => { find = q.value.toLowerCase(); mark(); } }); q.value = find;
    fill(top, b, tab === 'map' ? q : null, h('button.s-check', { type: 'button', 'data-bad': bad ? '1' : null, onclick: () => { tab = 'loose'; draw(); } }, bad ? `${bad} to put right` : 'The story holds'), h('span.tools', {}, h('span.small.s-saved', {}, saveNote), h('button', { type: 'button', disabled: !past.length, onclick: undo }, 'Undo')));
  }
  // ---- the map
  let lines = null;
  function drawMap() {
    const L = E.lanesOf(S), shape = E.shape(S), most = Math.max(...shape.map((p) => p.must + p.may));
    const grid = h('div.s-grid', { style: `grid-template-columns: 146px repeat(${S.parts.length}, minmax(126px, 1fr))` },
      h('div.s-corner', {}, h('small', {}, 'Dark: needed to reach the Table. Pale: free to find.')), shape.map((p) => h('div.s-part', {}, h('b', {}, p.name), h('span.s-meter', { title: `${p.must} needed, ${p.may} free` }, h('i', { style: `width:${(p.must / most) * 100}%` }), h('i.may', { style: `width:${(p.may / most) * 100}%` })), h('small', {}, `${p.must} needed, ${p.may} free`))),
      L.filter((l) => l.beats.length).map((l) => [h('button.s-lane', { type: 'button', 'data-state': l.state, title: STATE[l.state], onclick: () => { sel = 'lane:' + l.id; draw(); } }, h('b', {}, l.name), h('small', {}, STATE[l.state])),
        S.parts.map((p) => h('div.s-cell', {}, l.beats.filter((b) => b.part === p.id).map((b) => h('button.s-beat', { type: 'button', 'data-id': b.id, 'data-kind': b.kind, 'data-new': b.added ? '1' : null, 'data-look': b.look ? '1' : null, onclick: () => (moving ? land(b.id) : pick(b.id)) }, b.title))))]));
    lines = document.createElementNS('http://www.w3.org/2000/svg', 'svg'); lines.setAttribute('class', 's-lines'); lines.setAttribute('aria-hidden', 'true');
    fill(body, h('div.s-map', {}, h('div.s-in', {}, grid, lines))); mark();
  }
  const land = (after) => { const id = moving; moving = null; take(E.moveAfter(S, id, after), 'Moved'); };
  /** light up what the chosen beat needs and leads to */
  function mark() {
    if (tab !== 'map' || !lines) return; const M = by(), b = sel && M.get(sel), way = b && onlyWay ? new Set(E.route(S, b.id) || []) : null, G = E.leads(S);
    const from = b ? new Set(b.need.flatMap((c) => E.names(c))) : new Set(), to = b ? G.get(b.id) : new Set(), lane = sel && sel.startsWith('lane:') ? sel.slice(5) : null; let hits = 0, first = null;
    for (const e of body.querySelectorAll('.s-beat')) { const x = M.get(e.dataset.id), hit = find && `${x.title} ${x.what} ${x.line} ${x.place || ''}`.toLowerCase().includes(find); if (hit) { hits++; first = first || e; } const on = find ? hit : b ? x.id === b.id || (way ? way.has(x.id) : from.has(x.id) || to.has(x.id)) : lane ? x.lane === lane : true; e.toggleAttribute('data-dim', !on); e.toggleAttribute('aria-current', x.id === sel); e.dataset.role = b && !find ? (way ? (way.has(x.id) ? 'from' : '') : from.has(x.id) ? 'from' : to.has(x.id) ? 'to' : '') : ''; }
    if (find && first) first.scrollIntoView({ block: 'nearest', inline: 'nearest' });
    const box = lines.parentNode, R = box.getBoundingClientRect(); lines.setAttribute('width', box.scrollWidth); lines.setAttribute('height', box.scrollHeight); lines.replaceChildren(); if (!b || find) return;
    const spot = (id) => { const e = body.querySelector(`[data-id="${CSS.escape(id)}"]`); if (!e) return null; const r = e.getBoundingClientRect(); return { l: r.left - R.left, r: r.right - R.left, y: r.top - R.top + r.height / 2 }; };
    const draw1 = (a, z, cls) => { const p = spot(a), q = spot(z); if (!p || !q) return; const x1 = p.r, x2 = q.l, back = x2 < x1, mx = Math.max(26, Math.abs(x2 - x1) / 2), d = back ? `M${p.l + 6} ${p.y} C${p.l - 30} ${p.y} ${q.l - 30} ${q.y} ${q.l} ${q.y}` : `M${x1} ${p.y} C${x1 + mx} ${p.y} ${x2 - mx} ${q.y} ${x2} ${q.y}`; const e = document.createElementNS('http://www.w3.org/2000/svg', 'path'); e.setAttribute('d', d); e.setAttribute('class', cls); lines.append(e); };
    if (way) { const w = [...way]; for (const id of w) for (const c of M.get(id).need) for (const n of E.names(c)) if (way.has(n)) draw1(n, id, 'from'); } else { for (const id of from) draw1(id, b.id, 'from'); for (const id of to) draw1(b.id, id, b.feeds.some(([t]) => t === id) ? 'feed' : 'to'); }
  }
  new ResizeObserver(() => mark()).observe(body);

  // ---- play it through
  function drawWalk() {
    const P = E.play(S, done), M = by(), main = P.open.filter((b) => b.lane === 'spine' && b.kind !== 'choice'), choice = P.open.filter((b) => b.kind === 'choice'), rest = P.open.filter((b) => !main.includes(b) && !choice.includes(b)), over = done.some((id) => M.get(id).kind === 'ending');
    const go = (id) => { done.push(id); sel = id; keepIt(); draw(); }, btn = (b) => h('button.s-step', { type: 'button', 'data-kind': b.kind, onclick: () => go(b.id) }, h('b', {}, b.title), b.what ? h('small', {}, b.what) : null);
    const upTo = (id) => { const w = (E.route(S, id) || []).filter((x) => x !== id); done = w; sel = null; keepIt(); draw(); };
    fill(body, h('div.s-walk', {},
      h('section.s-open', {}, h('div.row', {}, h('button', { type: 'button', onclick: () => { done = []; sel = null; keepIt(); draw(); } }, 'From the start'), M.has('hut') ? h('button', { type: 'button', onclick: () => upTo('hut') }, 'To the hut') : null, h('button', { type: 'button', onclick: () => upTo('table') }, 'To the Table, the shortest way'), h('button', { type: 'button', disabled: !done.length, onclick: () => { done.pop(); keepIt(); draw(); } }, 'One step back')),
        over ? h('p.s-over', {}, `The voyage ends: ${M.get(done.find((id) => M.get(id).kind === 'ending')).title}. ${done.length} steps.`) : [
          h('h2', {}, 'Next in the main story'), main.length ? h('div.s-steps', {}, main.map(btn)) : h('p', {}, 'Waits for: ', h('b', {}, waits(P))),
          choice.length ? [h('h2', {}, 'To decide'), h('div.s-steps', {}, choice.map(btn))] : null,
          h('h2', {}, `Free to do now: ${rest.length}`), S.lanes.map((l) => { const own = rest.filter((b) => b.lane === l.id); return own.length ? h('div.s-free', {}, h('h3', {}, l.name), h('div.s-steps', {}, own.map(btn))) : null; })]),
      h('section.s-log', {}, h('h2', {}, 'Endings'), h('ul.s-ends', {}, S.beats.filter((b) => b.kind === 'ending').map((b) => { const st = P.done.has(b.id) ? 'reached' : P.shut.has(b.id) ? 'shut' : 'open', r = E.route(S, b.id), left = r ? r.filter((x) => !P.done.has(x)).length : 0; return h('li', { 'data-state': st }, h('b', {}, b.title), h('small', {}, st === 'reached' ? 'This one' : st === 'shut' ? 'Closed by what you decided' : `Still open, about ${left} steps away`)); })),
        h('h2', {}, `So far: ${done.length}`), h('ol.s-sofar', {}, done.slice().reverse().map((id) => h('li', {}, M.get(id).title))))));
  }
  function waits(P) { const n = S.beats.find((b) => b.lane === 'spine' && (b.kind === 'goal') && !P.done.has(b.id) && !P.shut.has(b.id)); return n ? `${n.title} (${E.missing(S, n.id, P.done).join('; ') || 'nothing'})` : 'nothing more'; }

  // ---- decisions
  function drawPicks() {
    const list = (ids, max = 6) => (ids.length ? [ids.slice(0, max).map((id, i) => [i ? ', ' : '', link(id)]), ids.length > max ? ` and ${ids.length - max} more` : ''] : null), line = (name, v) => (v ? h('p', {}, h('small', {}, name), h('br'), v) : null);
    fill(body, h('div.s-picks', {}, E.decisions(S).map((d) => h('section', {}, h('h2', {}, PICKS[d.pick] || d.pick, h('small', {}, ` ${S.parts[d.part].name}`)), h('div.s-sides', {}, d.sides.map((s) => { const b = by().get(s.id); return h('div.s-pick', {}, h('h3', {}, link(s.id)), h('p', {}, b.what), line('Leads to', list(s.next)), line('Changes', s.changes.length ? s.changes.map((c, i) => [i ? ', ' : '', link(c.to), ` (${c.how})`]) : null), line('Only this way', list(s.only)), s.shuts.length > d.sides.length - 1 ? line('Closes', list(s.shuts.slice(d.sides.length - 1))) : null, !s.next.length && !s.changes.length ? h('p.warn', {}, 'Nothing later knows about this.') : null); }))))));
  }
  const link = (id) => h('button.s-link', { type: 'button', onclick: () => pick(id) }, T(id));

  // ---- loose ends
  function drawLoose() {
    const P = problems(), L = E.lanesOf(S), bad = P.filter((p) => ['break', 'order', 'words', 'tie'].includes(p.level)), small = P.filter((p) => ['thin', 'unused'].includes(p.level)), dim = E.unled(S);
    const lead = (b) => S.beats.filter((x) => x.kind === 'goal' && x.id !== 'table' && x.part <= b.part && x.id !== b.id).pop();
    const card = (l) => h('section.s-loose', {}, h('h2', {}, l.name), h('p', {}, l.state === 'loose' ? 'Leads nowhere. Nothing in the story asks for it or changes because of it.' : ['Loose: ', l.ends.map((b, i) => [i ? ', ' : '', link(b.id)])]), h('p.small', {}, l.beats.map((b) => b.title).join(' > ')),
      E.ideasFor(l.id).map((i) => h('div.s-idea', {}, h('div', {}, h('b', {}, i.name), h('p', {}, i.why)), h('button.main', { type: 'button', onclick: () => take(E.join(S, i.by), 'Joined') }, 'Do this'))),
      h('div.row', {}, h('button', { type: 'button', onclick: () => { sel = 'lane:' + l.id; tab = 'map'; draw(); } }, 'Show it on the map'), h('button', { type: 'button', onclick: () => take(E.join(S, { list: l.ends.map((b) => ({ apart: b.id, reason: 'the owner: on purpose' })) }), 'Left alone') }, 'Leave it alone on purpose'), h('button', { type: 'button', onclick: () => take(E.removeLane(S, l.id), `${l.name} taken out`) }, 'Take it out')));
    const loose = L.filter((l) => l.state === 'loose' || l.state === 'partly'), alone = L.filter((l) => l.state === 'apart');
    fill(body, h('div.s-list', {}, bad.length ? h('section', {}, h('h2', {}, 'To put right'), h('ul', {}, bad.map((p) => h('li', {}, p.text, ' ', link(p.id))))) : null, loose.length ? h('p.s-lead', {}, `${loose.length} of ${L.length} storylines are not joined to the rest. You decide for each: join it, leave it alone on purpose, or take it out.`) : h('p.s-lead', {}, 'Every storyline is joined to the rest, or stands alone on purpose.'), loose.map(card),
      dim.length ? h('section.s-loose', {}, h('h2', {}, 'Where the main story goes quiet'), h('p', {}, 'Each of these is needed to reach the Table, and no goal or letter speaks of it. A hint keeps the story clear without a marker; leave it out where finding it alone is the point.'), dim.map((b) => { const g = lead(b); return h('div.s-idea', {}, h('div', {}, link(b.id), h('p', {}, g ? `The last goal before it: "${g.title}".` : '')), g ? h('button', { type: 'button', onclick: () => take(E.feed(S, g.id, b.id, 'points the way'), 'Points the way now') }, `Let "${g.title}" point to it`) : null); })) : null,
      small.length ? h('section', {}, h('h2', {}, 'Worth a look'), h('ul', {}, small.map((p) => h('li', {}, p.text, ' ', link(p.id))))) : null, alone.length ? h('section', {}, h('h2', {}, 'Alone on purpose'), h('ul', {}, alone.map((l) => h('li', {}, h('b', {}, l.name), ': ', l.ends[0] ? '' : (l.beats.find((b) => b.apart) || {}).apart)))) : null));
  }
  // ---- changes
  function drawDone() {
    const d = E.diff(base, S), n = count(), text = () => E.sheet(base, S, notes, __WORKSHOP_REV__);
    fill(body, h('div.s-list', {}, n ? [h('p.s-lead', {}, `${n} ${n === 1 ? 'part differs' : 'parts differ'} from the game. The game itself changes only when Claude applies this sheet.`), h('div.row', {}, h('button.main', { type: 'button', onclick: () => sheetBox('Story changes', text(), h('button', { type: 'button', onclick: () => save('story-changes.md', text()) }, 'Save as a file')) }, 'Open the sheet'), h('button', { type: 'button', onclick: () => { past.push({ S, notes }); S = base; notes = []; fresh = []; sel = null; keepIt(); draw(); say('Back to the game. Undo brings your changes back'); } }, 'Back to the game as it is'))] : h('p.s-lead', {}, 'Nothing changed yet. Pick a part on the map to edit it.'),
      d.removed.length ? h('section', {}, h('h2', {}, 'Taken out'), h('ul', {}, d.removed.map((b) => h('li', {}, b.title)))) : null, d.added.length ? h('section', {}, h('h2', {}, 'New'), h('ul', {}, d.added.map((b) => h('li', {}, link(b.id))))) : null, d.changed.length ? h('section', {}, h('h2', {}, 'Changed'), h('ul', {}, d.changed.map((c) => h('li', {}, link(c.beat.id), h('small', {}, ' ', c.fields.map((f) => ({ need: 'needs', feeds: 'effect', part: 'place in the voyage', title: 'name', what: 'what happens', line: 'line', apart: 'alone on purpose' }[f.k] || f.k)).join(', ')))))) : null,
      notes.length ? h('section', {}, h('h2', {}, 'What readapted by itself'), h('ul', {}, notes.slice().reverse().map((x) => h('li', {}, x.text)))) : null));
  }

  // ---- the side: the chosen part, to read and to change
  function drawSide() {
    const M = by(), b = sel && M.get(sel); side.hidden = !sel && !fresh.length && !moving;
    const readapted = fresh.length ? h('section.s-fresh', {}, h('h2', {}, `Readapted: ${fresh.length}`), h('ul', {}, fresh.map((n) => h('li', {}, n.text)))) : null;
    if (moving) return fill(side, h('section', {}, h('h2', {}, `Move "${T(moving)}"`), h('p', {}, 'Click the part it should come right after.'), h('button', { type: 'button', onclick: () => { moving = null; draw(); } }, 'Leave it where it is')));
    if (sel && sel.startsWith('lane:')) { const l = E.lanesOf(S).find((x) => x.id === sel.slice(5)); if (l) return fill(side, readapted, h('section', {}, h('button.s-close', { type: 'button', 'aria-label': 'Close', onclick: () => { sel = null; draw(); } }, '×'), h('h2', {}, l.name), l.note ? h('p', {}, l.note) : null, h('p', { class: l.state === 'loose' || l.state === 'partly' ? 'warn' : '' }, STATE[l.state]), h('ul', {}, l.beats.map((x) => h('li', {}, link(x.id)))), h('div.row', {}, l.state === 'loose' || l.state === 'partly' ? h('button.main', { type: 'button', onclick: () => { tab = 'loose'; draw(); } }, 'See how to join it') : null, l.id !== 'spine' ? h('button', { type: 'button', onclick: () => take(E.removeLane(S, l.id), `${l.name} taken out`) }, 'Take the storyline out') : null))); }
    if (!b) return fill(side, readapted, h('section', {}, h('p', {}, 'Pick a part to read or change it.')));
    const box = (label, key, rows) => { const e = rows ? h('textarea', { rows: String(rows), 'aria-label': label }) : h('input', { 'aria-label': label }); e.value = b[key] || ''; e.addEventListener('change', () => { if (e.value !== (b[key] || '')) take(E.change(S, b.id, { [key]: e.value }), 'Changed'); }); return h('label.field', {}, h('span', {}, label), e); };
    const pickOf = (label, opts, val, on) => { const e = h('select', { 'aria-label': label }, opts.map(([v, t]) => h('option', { value: String(v) }, t))); e.value = String(val); e.addEventListener('change', () => on(e.value)); return h('label.field', {}, h('span', {}, label), e); };
    const others = (none) => { const e = h('select', { 'aria-label': none }, h('option', { value: '' }, none), S.lanes.map((l) => h('optgroup', { label: l.name }, S.beats.filter((x) => x.lane === l.id && x.id !== b.id).map((x) => h('option', { value: x.id }, x.title))))); return e; };
    const addNeed = others('Also needs...'); addNeed.addEventListener('change', () => addNeed.value && take(E.need(S, b.id, addNeed.value), 'Now needs it'));
    const addFeed = others('Also changes...'); addFeed.addEventListener('change', () => addFeed.value && take(E.feed(S, b.id, addFeed.value, 'changes it'), 'Now changes it'));
    const G = [...E.leads(S).get(b.id)].filter((id) => !b.feeds.some(([t]) => t === id)), way = E.route(S, b.id);
    fill(side, readapted, h('section', {}, h('button.s-close', { type: 'button', 'aria-label': 'Close', onclick: () => { sel = null; draw(); } }, '×'), h('p.small', {}, `${KINDS[b.kind] || b.kind} in ${(S.lanes.find((l) => l.id === b.lane) || { name: b.lane }).name}${b.src ? `, src/${b.src}` : ', new'}`),
      b.look ? h('div.s-look', {}, h('p', {}, `Read again: ${b.look}`), h('div.row', {}, h('button.main', { type: 'button', onclick: (e) => rewrite(b, e.currentTarget) }, 'Suggest new words'), h('button', { type: 'button', onclick: () => take(E.change(S, b.id, {}), 'Fine as it is') }, 'Fine as it is'))) : null,
      box('Name', 'title'), box('What happens', 'what', 3), box('The line said', 'line', 4), b.place !== undefined ? box('Where', 'place') : null,
      h('div.row', {}, pickOf('Part of the voyage', S.parts.map((p) => [p.id, p.name]), b.part, (v) => take(E.change(S, b.id, { part: +v }), 'Moved')), pickOf('Storyline', S.lanes.map((l) => [l.id, l.name]), b.lane, (v) => take(E.change(S, b.id, { lane: v }), 'Moved'))),
      h('h2', {}, 'Needs first'), h('ul.s-ids', {}, b.need.length ? b.need.map((c, i) => h('li', {}, typeof c === 'string' ? link(c) : h('span', {}, E.words(c, M)), h('button', { type: 'button', 'aria-label': 'No longer needs it', title: 'No longer needs it', onclick: () => take(E.need(S, b.id, i, false), 'No longer needs it') }, '×'))) : h('li', {}, 'Nothing: open from the start')), addNeed,
      h('h2', {}, 'Leads to'), h('ul.s-ids', {}, G.length ? G.map((id) => h('li', {}, link(id))) : h('li', {}, b.feeds.length ? 'Nothing waits for it' : b.kind === 'ending' ? 'The end' : 'Nothing waits for it, nothing changes')),
      h('h2', {}, 'Changes later'), h('ul.s-ids', {}, b.feeds.map(([t, how]) => h('li', {}, h('span', {}, link(t), h('small', {}, ` ${how}`)), h('button', { type: 'button', 'aria-label': 'No longer changes it', title: 'No longer changes it', onclick: () => take(E.feed(S, b.id, t, null), 'No longer changes it') }, '×')))), addFeed,
      b.apart ? h('p.small', {}, `Alone on purpose. ${b.apart}`) : null,
      way ? h('label.s-way', {}, h('input', { type: 'checkbox', checked: onlyWay, onchange: (e) => { onlyWay = e.currentTarget.checked; mark(); } }), ` Show the shortest way here: ${way.length} ${way.length === 1 ? 'step' : 'steps'}`) : h('p.warn', {}, 'This can never happen.'),
      h('div.row', {}, h('button', { type: 'button', onclick: () => { const r = E.add(S, b.id, { title: 'New part' }, G.find((id) => M.get(id).lane === b.lane)); if (take(r, 'Added')) { sel = S.beats.find((x) => x.added && !past[past.length - 1].S.beats.some((o) => o.id === x.id)).id; draw(); const i = side.querySelector('input'); if (i) { i.focus(); i.select(); } } } }, 'New part after this'), h('button', { type: 'button', onclick: () => { moving = b.id; tab = 'map'; draw(); } }, 'Move'), h('button', { type: 'button', onclick: () => take(E.remove(S, b.id), `"${b.title}" taken out`) }, 'Take it out'))));
  }
  /** new words for a part that still speaks of something gone or changed: Claude's, if the page has it; else the question to paste into a chat */
  async function rewrite(b, btn) {
    const M = by(), ask = `You help edit the story of HOIST, a cosy pirate exploration game that slowly turns into cosmic horror. Horror is implied, never explained. Lines are short, plain and dry. Never use the words lid, eye, sleeper or Lady. Do not add new facts, names, places or answers.\n\nOne part of the story has to be reworded because ${b.look}\n\nName: ${b.title}\nWhat happens: ${b.what}\nLine said: ${b.line || '(none)'}\nIt comes after: ${b.need.map((c) => E.words(c, M)).join('; ') || 'nothing'}\nIt leads to: ${[...E.leads(S).get(b.id)].map(T).join(', ') || 'nothing'}\n\nAnswer with JSON only: {"what": "...", "line": "..."}. Keep the line empty if it was empty. Change as little as possible.`;
    let sample = null; try { if (window.claude && window.claude.use) sample = await window.claude.use('sample'); } catch (e) { sample = null; }
    if (!sample) return sheetBox('Paste this into a chat with Claude', ask);
    btn.disabled = true; btn.textContent = 'Writing...';
    try { const { text } = await sample(ask), j = JSON.parse(text.slice(text.indexOf('{'), text.lastIndexOf('}') + 1)); if (new RegExp(FACTS.banned, 'i').test(`${j.what} ${j.line}`)) throw new Error('banned word'); take(E.change(S, b.id, { what: String(j.what || b.what), line: String(j.line || '') }), 'Reworded. Undo brings the old words back'); } catch (e) { btn.disabled = false; btn.textContent = 'Suggest new words'; say('No usable answer. Try again'); }
  }
  function draw() { const k = body.firstElementChild, at = k && [k.className, k.scrollLeft, k.scrollTop, body.scrollTop]; drawTop(); drawSide(); ({ map: drawMap, walk: drawWalk, pick: drawPicks, loose: drawLoose, done: drawDone })[tab](); const n = body.firstElementChild; if (at && n && n.className === at[0]) { n.scrollLeft = at[1]; n.scrollTop = at[2]; body.scrollTop = at[3]; } else body.scrollTop = 0; mark(); }
  done = (saved.done || []).filter((id) => by().has(id)); draw();
  window.__workshop = Object.assign(window.__workshop || {}, { story: { E, base, get S() { return S; }, take, pick, set tab(v) { tab = v; draw(); }, get notes() { return notes; } } });
  return { show() { mark(); }, hide() {} };
}
