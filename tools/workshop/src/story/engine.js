// The story engine: no page, no game, only the graph. It answers "can this still happen", "what leads where", and it carries out an edit
// together with everything that has to follow from it. Every edit returns { story, notes }: a new story and, in plain words, what readapted.
import { IDEAS } from './links.js';

const clone = (x) => JSON.parse(JSON.stringify(x));
export const index = (S) => new Map(S.beats.map((b) => [b.id, b]));
const CORE = new Set(['goal', 'question', 'ending', 'gate']);

// ---- conditions
/** every beat id a condition names (positive ones only, unless `all`) */
export function names(c, all = false) {
  if (typeof c === 'string') return [c];
  if (c.not) return all ? [c.not] : [];
  return (c.any || c.of || []).flatMap((x) => names(x, all));
}
function signs(of, by, done) {
  const best = {};
  for (const id of of) { const b = by.get(id); if (b && done.has(id)) best[b.region || id] = Math.max(best[b.region || id] || 0, b.w || 1); }
  return Object.values(best).reduce((a, n) => a + n, 0);
}
export function met(c, done, by) {
  if (typeof c === 'string') return done.has(c);
  if (c.not) return !done.has(c.not);
  if (c.any) return c.any.some((x) => met(x, done, by));
  if (c.signs) return signs(c.of, by, done) >= c.signs;
  return c.of.filter((x) => done.has(x)).length >= c.n;
}
/** could it ever be true, if everything in `can` can happen? */
const could = (c, can, by) => (c.not ? true : c.any ? c.any.some((x) => could(x, can, by)) : met(c, can, by));

/** everything that can happen in some voyage */
export function reachable(S, without) {
  const by = index(S), can = new Set(); let grew = true;
  while (grew) { grew = false; for (const b of S.beats) if (b.id !== without && !can.has(b.id) && b.need.every((c) => could(c, can, by))) { can.add(b.id); grew = true; } }
  return can;
}
/** the ids each beat leads to, by need and by influence */
export function leads(S) {
  const out = new Map(S.beats.map((b) => [b.id, new Set()]));
  for (const b of S.beats) { for (const c of b.need) for (const id of names(c)) if (out.has(id)) out.get(id).add(b.id); for (const [to] of b.feeds) if (out.has(to)) out.get(b.id).add(to); }
  return out;
}
function onward(start, out) { const seen = new Set(), q = [start]; while (q.length) for (const n of out.get(q.pop()) || []) if (!seen.has(n)) { seen.add(n); q.push(n); } return seen; }

/** does it lead anywhere the main story goes? */
export function joined(S) {
  const by = index(S), out = leads(S), res = new Map();
  for (const b of S.beats) res.set(b.id, CORE.has(b.kind) || [...onward(b.id, out)].some((id) => { const t = by.get(id); return t && (CORE.has(t.kind) || id === 'throw'); }));
  return res;
}
/** one storyline's standing: joined | partly | loose | apart */
export function lanesOf(S) {
  const J = joined(S), G = leads(S);
  return S.lanes.map((l) => {
    const own = S.beats.filter((b) => b.lane === l.id);
    // an opening that leads on inside its own storyline to a beat that is joined counts as joined; a last beat that goes nowhere is a loose end
    const ends = own.filter((b) => !J.get(b.id) && !b.apart && !b.after && !own.some((o) => G.get(b.id).has(o.id)));
    const lone = own.filter((b) => !J.get(b.id)), said = lone.filter((b) => b.apart || b.after);
    const st = !own.length ? 'empty' : !ends.length ? (lone.length === own.length && said.length ? 'apart' : 'joined') : lone.length === own.length ? 'loose' : 'partly';
    return { ...l, beats: own, ends, state: st };
  });
}

/** the shortest way to one beat: the least that has to happen, in an order that works */
export function route(S, goal) {
  const by = index(S), can = reachable(S); if (!can.has(goal)) return null;
  const memo = new Map();
  const min = (a, b) => (!a ? b : !b ? a : b.size < a.size ? b : a), join = (...s) => { const r = new Set(); for (const x of s) if (x) for (const y of x) r.add(y); return r; };
  const cond = (c, trail) => {
    if (typeof c === 'string') return beat(c, trail);
    if (c.not) return new Set();
    if (c.any) return c.any.map((x) => cond(x, trail)).reduce(min, null);
    let left = c.of.map((id) => ({ id, s: beat(id, trail), w: (by.get(id) || {}).w || 1, r: (by.get(id) || {}).region || id })).filter((x) => x.s), got = new Set(), n = 0; const want = c.signs || c.n;
    while (n < want && left.length) {   // greedy: always the one that adds least to what is already needed
      left.sort((a, b) => extra(got, a) - extra(got, b)); const p = left.shift(); got = join(got, p.s); n += c.signs ? Math.min(p.w, want) : 1; if (c.signs) left = left.filter((x) => x.r !== p.r);
    }
    return n >= want ? got : null;
  };
  const extra = (got, x) => { let k = 0; for (const y of x.s) if (!got.has(y)) k++; return k / (x.w || 1); };
  const beat = (id, trail) => {
    if (memo.has(id)) return memo.get(id);
    const b = by.get(id); if (!b || trail.has(id)) return null;
    const t = new Set(trail).add(id), parts = b.need.map((c) => cond(c, t)); if (parts.some((x) => !x)) return null;
    const r = join(...parts, [id]); memo.set(id, r); return r;
  };
  const set = beat(goal, new Set()); if (!set) return null;
  const order = [], left = new Set(set), done = new Set(); let moved = true;
  while (left.size && moved) { moved = false; for (const b of S.beats) if (left.has(b.id) && b.need.every((c) => could(c, done, by))) { order.push(b.id); done.add(b.id); left.delete(b.id); moved = true; } }
  return order;
}

// ---- playing it through
export function play(S, done) {
  const by = index(S), D = new Set(done), shut = new Set();
  for (const id of D) { const b = by.get(id); if (b && b.pick) for (const o of S.beats) if (o.pick === b.pick && o.id !== id) shut.add(o.id); }
  let grew = true;   // what can no longer happen because of what was decided
  while (grew) { grew = false; const can = canGo(S, D, shut, by); for (const b of S.beats) if (!D.has(b.id) && !shut.has(b.id) && !can.has(b.id) && couldOnce(S, b.id)) { shut.add(b.id); grew = true; } }
  const open = S.beats.filter((b) => !D.has(b.id) && !shut.has(b.id) && b.need.every((c) => met(c, D, by)));
  return { done: D, open, shut };
}
let onceFor = null, once = null;
const couldOnce = (S, id) => { if (onceFor !== S) { onceFor = S; once = reachable(S); } return once.has(id); };
function canGo(S, D, shut, by) {
  const can = new Set(D); let grew = true;
  const ok = (c) => (c.not ? !D.has(c.not) : c.any ? c.any.some(ok) : met(c, can, by));
  while (grew) { grew = false; for (const b of S.beats) if (!can.has(b.id) && !shut.has(b.id) && b.need.every(ok)) { can.add(b.id); grew = true; } }
  return can;
}
/** what is missing before this can happen, in words */
export function missing(S, id, done = new Set()) { const by = index(S), b = by.get(id); return b ? b.need.filter((c) => !met(c, done, by)).map((c) => words(c, by)) : []; }
export function words(c, by) {
  const t = (id) => (by.get(id) ? by.get(id).title : id);
  if (typeof c === 'string') return t(c);
  if (c.not) return `not yet: ${t(c.not)}`;
  if (c.any) return `one of: ${c.any.map((x) => words(x, by)).join(' / ')}`;
  if (c.signs) return `signs from ${c.signs} different waters (${c.of.length} in the story)`;
  return `${c.n} of: ${c.of.map(t).join(' / ')}`;
}
/** what each side of every decision leads to */
export function decisions(S) {
  const out = leads(S), by = index(S), groups = {};
  for (const b of S.beats) if (b.pick) (groups[b.pick] = groups[b.pick] || []).push(b);
  const barred = (id) => S.beats.filter((b) => b.need.some((c) => bars(c, id))).map((b) => b.id);
  const bars = (c, id) => typeof c === 'object' && (c.not === id || (c.any && c.any.every((x) => typeof x === 'object' && bars(x, id))));
  return Object.entries(groups).map(([pick, list]) => {
    const all = list.map((b) => onward(b.id, out));
    return { pick, part: Math.min(...list.map((b) => b.part)), sides: list.map((b, i) => {
      const near = [...(out.get(b.id) || [])], only = [...all[i]].filter((id) => all.every((s, k) => k === i || !s.has(id)));
      return { id: b.id, next: near.filter((id) => !b.feeds.some(([t]) => t === id)), changes: b.feeds.map(([to, how]) => ({ to, how })), only: only.filter((id) => !near.includes(id) && by.get(id)), shuts: [...list.filter((o) => o !== b).map((o) => o.id), ...barred(b.id)] };
    }) };
  }).sort((a, b) => a.part - b.part);
}

// ---- how straight, how open: per part of the voyage, what must be done there and what may
export function shape(S) {
  const main = new Set(route(S, 'table') || []);
  return S.parts.map((p) => {
    const own = S.beats.filter((b) => b.part === p.id), must = own.filter((b) => main.has(b.id));
    return { ...p, must: must.length, may: own.length - must.length, lanes: new Set(own.map((b) => b.lane)).size };
  });
}

/** what the shortest way to the Table needs, that no goal asks for and nothing points at: where a captain can lose the thread */
export function unled(S) {
  const by = index(S), asked = new Set(), way = route(S, 'table') || [];
  for (const b of S.beats) { if (b.kind === 'goal' && b.id !== 'table') for (const c of b.need) for (const id of names(c)) asked.add(id); for (const [to, how] of b.feeds) if (/^points/.test(how)) asked.add(to); }
  return way.map((id) => by.get(id)).filter((b) => (b.kind !== 'goal' || b.id === 'table') && !asked.has(b.id));
}
// ---- the check
export function check(S, banned) {
  const by = index(S), can = reachable(S), P = [], add = (level, id, text, more = {}) => P.push({ level, id, text, ...more });
  for (const b of S.beats) {
    for (const c of b.need) for (const id of names(c, true)) if (!by.has(id)) add('break', b.id, `"${b.title}" waits for something that is not in the story (${id}).`);
    for (const [to] of b.feeds) if (!by.has(to)) add('break', b.id, `"${b.title}" changes something that is not in the story (${to}).`);
    if (!can.has(b.id)) add('break', b.id, `"${b.title}" can never happen. It waits for: ${missing(S, b.id, can).join('; ')}.`);
    const late = early(b, by); if (late > b.part && b.kind !== 'question') add('order', b.id, `"${b.title}" stands in "${S.parts[b.part].name}" but what it needs comes only in "${S.parts[late].name}".`);
    if (banned && new RegExp(banned, 'i').test(`${b.line}`)) add('words', b.id, `"${b.title}" uses a word the game never says.`);
    if (b.look) add('words', b.id, `"${b.title}": ${b.look}`);
  }
  // the main story never needs a side story, and a side story never touches the main one (owner, 2026-12-25; src/stories.js)
  const kind = (id) => { const b = by.get(id), l = b && S.lanes.find((x) => x.id === b.lane); return (l && l.kind) || 'main'; };
  for (const b of S.beats) {
    if (kind(b.id) !== 'side') { for (const c of b.need) for (const id of names(c)) if (kind(id) === 'side') add('tie', b.id, `"${b.title}" needs the side story "${by.get(id).title}".`); }
    else for (const [to] of b.feeds) if (by.has(to) && kind(to) === 'main') add('tie', b.id, `The side story "${b.title}" changes "${by.get(to).title}" in the main story.`);
  }
  for (const c of cycles(S)) add('break', c[0], `These wait for each other in a ring: ${c.map((id) => by.get(id).title).join(' > ')}.`);
  for (const b of S.beats) if (b.kind === 'question') { const c = b.need.find((x) => x.signs); if (c) { const w = new Set(c.of.filter((id) => can.has(id) && (by.get(id).lane !== 'threads')).map((id) => by.get(id).region)); if (w.size < 2) add('thin', b.id, `"${b.title}" can only be understood with luck: ${w.size === 1 ? 'one water' : 'no water'} speaks of it outside the threads, and only three threads wake.`); } }
  for (const l of lanesOf(S)) if (l.state === 'loose' || l.state === 'partly') add('loose', l.ends[0].id, l.state === 'loose' ? `"${l.name}" leads nowhere: nothing in the story asks for it or changes because of it.` : `"${l.name}" has a loose end: ${l.ends.map((b) => b.title).join(', ')}.`, { lane: l.id });
  for (const b of unled(S)) add('dim', b.id, `"${b.title}" has to happen on the way to the Table, but no goal or letter speaks of it.`);
  for (const b of S.beats) if (b.dead) add('unused', b.id, `"${b.title}": the game remembers the answer (${b.dead}) and never uses it.`);
  return P;
}
/** the earliest part of the voyage in which everything it needs can be there */
export function early(b, by) {
  const part = (id) => (by.get(id) ? by.get(id).part : 0), of = (c) => (typeof c === 'string' ? part(c) : c.not ? 0 : c.any ? Math.min(...c.any.map(of)) : [...c.of].map(part).sort((x, y) => x - y)[Math.min(c.of.length, c.n || c.signs) - 1] || 0);
  return b.need.reduce((m, c) => Math.max(m, of(c)), 0);
}
/** rings of hard needs (a need with a choice in it can always go another way, so only plain needs count) */
function cycles(S) {
  const by = index(S), state = new Map(), found = [];
  const go = (id, path) => { if (state.get(id) === 2) return; if (state.get(id) === 1) { found.push(path.slice(path.indexOf(id))); return; } state.set(id, 1); for (const c of by.get(id).need) if (typeof c === 'string' && by.has(c)) go(c, [...path, c]); state.set(id, 2); };
  for (const b of S.beats) go(b.id, [b.id]);
  return found;
}

// ================================================================ editing: one change, and all that follows from it
function edit(S, fn) {
  const T = clone(S), notes = [], note = (id, text) => notes.push({ id, text }); const by = () => index(T);
  const r = fn(T, by, note); if (r === false) return { story: S, notes: [], refused: notes[0] ? notes[0].text : 'Nothing to change.' };
  settle(T, S, note);
  return { story: T, notes };
}
/** after any change: rings are cut, parts of the voyage move up, thresholds that can no longer be met come down */
function settle(T, before, note) {
  const by = index(T), was = reachable(before);
  for (let i = 0; i < 40; i++) { const c = cycles(T)[0]; if (!c) break; const b = by.get(c[c.length - 1]), n = c[0]; b.need = b.need.filter((x) => x !== n); note(b.id, `"${b.title}" no longer waits for "${by.get(n).title}": they would have waited for each other.`); }
  for (const b of T.beats) for (const c of b.need) if (c.of) {
    const full = c.signs ? signs(c.of, by, new Set(c.of)) : c.of.length, want = c.signs || c.n;
    if (full < want && full > 0) { if (c.signs) c.signs = full; else c.n = full; note(b.id, `"${b.title}" now asks for ${full} instead of ${want}: there are not enough left.`); if (c.signs) b.look = 'fewer waters speak of it now. Two should agree; add another sign or let the question go.'; }
  }
  let moved = true, guard = 0;
  while (moved && guard++ < 60) { moved = false; for (const b of T.beats) { if (b.kind === 'question') continue; const e = early(b, by); if (e > b.part) { note(b.id, `"${b.title}" moves to "${T.parts[e].name}": what it needs comes only then.`); b.part = e; moved = true; } } }
  const now = reachable(T);
  for (const b of T.beats) if (was.has(b.id) && !now.has(b.id)) {
    const bad = b.need.filter((c) => !could(c, now, by)); b.need = b.need.filter((c) => !bad.includes(c));
    note(b.id, `"${b.title}" could no longer happen, so it no longer waits for ${bad.map((c) => words(c, by)).join('; ')}.`); settle.again = true;
  }
  if (settle.again) { settle.again = false; if ((settle.depth = (settle.depth || 0) + 1) < 6) settle(T, before, note); settle.depth = 0; }
}
/** the names a beat goes by in other people's lines (its title, its person) */
const calls = (b) => [b.who, b.title, b.place].filter((x) => x && x.length > 3 && !/waters$|^Any |^Open |^Home Sound$|^Deep /.test(x));
const says = (b, name) => [b.what, b.line].some((t) => t && t.includes(name));

/** change words or place of one beat; names that others use change with it */
export function change(S, id, patch) {
  return edit(S, (T, by, note) => {
    const b = by().get(id); if (!b) return false; const old = clone(b); Object.assign(b, patch); delete b.look;
    for (const k of ['title', 'who', 'place']) if (patch[k] !== undefined && old[k] && old[k] !== patch[k] && old[k].length > 3 && patch[k]) for (const o of T.beats) {
      if (o.id === id && k === 'title') continue; let hit = false;
      for (const f of ['title', 'what', 'line', 'place', 'who']) if (o[f] && o[f].includes(old[k]) && !(o.id === id && patch[f] !== undefined)) { o[f] = o[f].split(old[k]).join(patch[k]); hit = true; }
      if (hit) note(o.id, `"${o.title}" now says "${patch[k]}" where it said "${old[k]}".`);
    }
    if (patch.what !== undefined || patch.line !== undefined) for (const o of T.beats) if (o.id !== id && o.need.some((c) => c === id) && calls(old).some((n) => says(o, n))) { o.look = `it speaks of "${b.title}", whose words you changed. Read the two together.`; note(o.id, `"${o.title}" speaks of it: marked to be read again.`); }
    if (patch.part !== undefined && patch.part < early(b, by())) note(id, 'It cannot come before what it needs, so it stays as early as it can.');
  });
}
/** take a beat out: whoever waited for it now waits for what it waited for */
export function remove(S, id) { return edit(S, (T, by, note) => cut(T, by, note, [id])); }
export function removeLane(S, lane) { return edit(S, (T, by, note) => { const ids = T.beats.filter((b) => b.lane === lane).map((b) => b.id); if (cut(T, by, note, ids) === false) return false; T.lanes = T.lanes.filter((l) => l.id !== lane); }); }
function cut(T, by, note, ids) {
  if (!ids.length) return false;
  if (ids.includes('table')) { note('table', 'The Table is where every ending happens. Move the endings first.'); return false; }
  const M = by(), gone = new Set(ids);
  const instead = (id, seen = new Set()) => { const b = M.get(id); if (!b || seen.has(id)) return []; seen.add(id); return b.need.flatMap((c) => (typeof c === 'string' && gone.has(c) ? instead(c, seen) : typeof c === 'string' || !names(c, true).some((n) => gone.has(n)) ? [c] : [])); };
  T.beats = T.beats.filter((b) => !gone.has(b.id));
  for (const b of T.beats) {
    const before = JSON.stringify(b.need), lost = [];
    b.need = b.need.flatMap((c) => { if (typeof c === 'string') { if (!gone.has(c)) return [c]; lost.push(c); return instead(c); } return trim(c, gone) || []; });
    b.need = b.need.filter((c, i) => b.need.findIndex((o) => JSON.stringify(o) === JSON.stringify(c)) === i);
    if (lost.length) note(b.id, `"${b.title}" came after "${M.get(lost[0]).title}"; now it follows ${b.need.length ? b.need.map((c) => `"${words(c, M)}"`).join(' and ') : 'nothing and is open from the start'}.`);
    else if (before !== JSON.stringify(b.need) && b.need.some((c) => c.any || c.n)) note(b.id, `"${b.title}" has one way fewer.`);
    const f = b.feeds.length; b.feeds = b.feeds.filter(([t]) => !gone.has(t)); if (b.feeds.length < f) note(b.id, `"${b.title}" no longer changes it.`);
    const name = ids.flatMap((i) => calls(M.get(i))).find((n) => says(b, n)); if (name) { b.look = `it still speaks of "${name}", which is gone.`; note(b.id, `"${b.title}" still speaks of "${name}": marked to be reworded.`); }
  }
}
function trim(c, gone) {
  if (typeof c === 'string') return gone.has(c) ? null : c; if (c.not) return gone.has(c.not) ? null : c;
  if (c.any) { const any = c.any.map((x) => trim(x, gone)).filter(Boolean); return any.length > 1 ? { ...c, any } : any[0] || null; }
  const of = c.of.filter((x) => !gone.has(x)); return of.length ? { ...c, of } : null;
}
/** put a new beat behind another; with `into`, that one then waits for the new one */
export function add(S, after, b, into) {
  return edit(S, (T, by, note) => {
    const M = by(), a = M.get(after), id = b.id || 'new-' + (Math.max(0, ...T.beats.map((x) => +(/^new-(\d+)$/.exec(x.id) || [0, 0])[1])) + 1);
    T.beats.splice(a ? T.beats.indexOf(a) + 1 : T.beats.length, 0, { id, lane: a ? a.lane : 'spine', part: a ? a.part : 0, kind: 'scene', title: 'New part', what: '', line: '', src: '', need: a ? [after] : [], feeds: [], added: true, ...b });
    if (into) { const t = M.get(into); if (t) { t.need = t.need.map((c) => (c === after ? id : c)); if (!t.need.includes(id)) t.need.push(id); note(into, `"${t.title}" now comes after it.`); } }
  });
}
/** move a beat of a chain so that it comes right after another: the chain closes behind it and opens where it lands */
export function moveAfter(S, id, after) {
  return edit(S, (T, by, note) => {
    const M = by(), b = M.get(id), a = M.get(after); if (!b || !a || b === a) return false;
    const chain = (x, y) => y.lane === x.lane && y.need.includes(x.id), prev = b.need.find((c) => typeof c === 'string' && M.get(c) && M.get(c).lane === b.lane), next = T.beats.filter((x) => chain(b, x));
    if (prev === after) { note(id, 'It already comes right after it.'); return false; }
    for (const n of next) { n.need = n.need.filter((c) => c !== id); if (prev && !n.need.includes(prev)) n.need.unshift(prev); note(n.id, prev ? `"${n.title}" now follows "${M.get(prev).title}".` : `"${n.title}" no longer waits for it.`); }
    const land = T.beats.filter((x) => x !== b && chain(a, x) && (x.kind === b.kind));
    b.need = [after, ...b.need.filter((c) => c !== prev && c !== after)];
    for (const n of land) { n.need = n.need.map((c) => (c === after ? id : c)); note(n.id, `"${n.title}" now follows "${b.title}".`); }
    b.part = Math.max(a.part, early(b, M)); note(id, `"${b.title}" now stands in "${T.parts[b.part].name}".`);
    T.beats.splice(T.beats.indexOf(b), 1); T.beats.splice(T.beats.indexOf(a) + 1, 0, b);
  });
}
export function need(S, id, on, yes = true) {
  return edit(S, (T, by, note) => { const b = by().get(id); if (!b || id === on) return false; if (yes) { if (b.need.includes(on)) return false; b.need.push(on); } else if (typeof on === 'number') b.need.splice(on, 1); else b.need = b.need.filter((c) => c !== on); void note; });
}
export function feed(S, id, to, how) { return edit(S, (T, by) => { const b = by().get(id); if (!b || !by().has(to) || id === to) return false; b.feeds = b.feeds.filter(([t]) => t !== to); if (how !== null) b.feeds.push([to, how || 'changes it']); }); }
/** take one of the ready proposals for a loose storyline (links.js IDEAS) */
export function join(S, by) {
  return edit(S, (T, idx, note) => {
    for (const o of by.list || [by]) {
      const M = idx();
      if (o.apart) { const b = M.get(o.apart); if (b) { b.apart = o.reason; note(b.id, `"${b.title}" stands alone on purpose now and is left out of later checks.`); } }
      if (o.lead) { const b = M.get(o.lead), t = M.get(o.to); if (!b || !t) return false; b.feeds.push([o.to, o.how]); if (o.need) { t.need = [o.lead]; note(t.id, `"${t.title}" is now found through "${b.title}".`); } }
      if (o.sign) {
        const b = M.get(o.sign); if (!b) return false; b.kind = 'sign'; b.region = o.region; b.w = 1; b.q = [...new Set([...(b.q || []), o.q])]; delete b.dead;
        for (const k of [`q${o.q}`, ...(o.q === 3 ? ['q3full'] : [])]) { const t = M.get(k), c = t && t.need.find((x) => x.signs); if (c && !c.of.includes(b.id)) { c.of.push(b.id); note(k, `"${t.title}" has one more sign: "${b.title}".`); } }
      }
    }
  });
}
export const ideasFor = (lane) => IDEAS[lane] || [];

// ---- what changed against the game, for the sheet
export function diff(A, B) {
  const a = index(A), b = index(B), out = { added: [], removed: [], changed: [] };
  for (const x of B.beats) if (!a.has(x.id)) out.added.push(x); else {
    const o = a.get(x.id), f = [];
    for (const k of ['title', 'what', 'line', 'place', 'who', 'lane', 'part', 'kind', 'apart', 'region']) if ((o[k] ?? '') !== (x[k] ?? '')) f.push({ k, from: o[k] ?? '', to: x[k] ?? '' });
    if (JSON.stringify(o.need) !== JSON.stringify(x.need)) f.push({ k: 'need', from: o.need, to: x.need });
    if (JSON.stringify(o.feeds) !== JSON.stringify(x.feeds)) f.push({ k: 'feeds', from: o.feeds, to: x.feeds });
    if (f.length) out.changed.push({ beat: x, was: o, fields: f });
  }
  for (const x of A.beats) if (!b.has(x.id)) out.removed.push(x);
  return out;
}
/** only the difference is kept, so that a change in the game reaches the tool even with a sheet open */
export function pack(A, B) { const d = diff(A, B); return { removed: d.removed.map((b) => b.id), lanes: A.lanes.filter((l) => !B.lanes.some((x) => x.id === l.id)).map((l) => l.id), beats: [...d.added.map((b) => ({ id: b.id, after: (B.beats[B.beats.indexOf(b) - 1] || {}).id, set: b })), ...d.changed.map((c) => ({ id: c.beat.id, look: c.beat.look, set: Object.fromEntries(c.fields.map((f) => [f.k, f.to === '' ? null : f.to])) }))], looks: Object.fromEntries(B.beats.filter((b) => b.look).map((b) => [b.id, b.look])), signs: Object.fromEntries(B.beats.filter((b) => b.q && a_(A, b)).map((b) => [b.id, { q: b.q, w: b.w }])) }; }
const a_ = (A, b) => { const o = A.beats.find((x) => x.id === b.id); return !o || JSON.stringify(o.q) !== JSON.stringify(b.q); };
export function unpack(A, p) {
  if (!p) return A; const T = clone(A), gone = new Set(p.removed || []);
  T.beats = T.beats.filter((b) => !gone.has(b.id)); T.lanes = T.lanes.filter((l) => !(p.lanes || []).includes(l.id));
  for (const c of p.beats || []) { let b = T.beats.find((x) => x.id === c.id); if (!b) { if (!c.set || !c.set.added) continue; b = clone(c.set); const i = T.beats.findIndex((x) => x.id === c.after); T.beats.splice(i < 0 ? T.beats.length : i + 1, 0, b); } else for (const [k, v] of Object.entries(c.set)) { if (v === null) delete b[k]; else b[k] = clone(v); } if (b.kind === 'sign') delete b.dead; }
  for (const [id, t] of Object.entries(p.looks || {})) { const b = T.beats.find((x) => x.id === id); if (b) b.look = t; }
  for (const [id, s] of Object.entries(p.signs || {})) { const b = T.beats.find((x) => x.id === id); if (b) Object.assign(b, s); }
  return T;
}
const FIELD = { title: 'Name', what: 'What happens', line: 'Line', place: 'Where', who: 'Who', lane: 'Storyline', part: 'Part of the voyage', kind: 'Kind', apart: 'Stands alone', need: 'Needs', feeds: 'Changes later', region: 'Water' };
export function sheet(A, B, notes, rev) {
  const d = diff(A, B), by = index(B), was = index(A), W = (k, v, m) => (k === 'need' ? v.map((c) => words(c, m)).join('; ') || 'nothing' : k === 'feeds' ? v.map(([t, h]) => `${(m.get(t) || { title: t }).title} (${h})`).join('; ') || 'nothing' : k === 'part' ? B.parts[v].name : k === 'lane' ? (B.lanes.find((l) => l.id === v) || { name: v }).name : v || 'nothing');
  const L = [`# Story changes`, '', `Against the game at ${rev}. Nothing in the game has changed yet.`, ''];
  if (d.removed.length) L.push('## Taken out', '', ...d.removed.map((b) => `- **${b.title}** (\`${b.id}\`, src/${b.src})`), '');
  if (d.added.length) L.push('## New', '', ...d.added.map((b) => `- **${b.title}** (\`${b.id}\`), ${B.parts[b.part].name}. ${b.what}${b.line ? ` Line: "${b.line}"` : ''}\n  - Needs: ${W('need', b.need, by)}`), '');
  if (d.changed.length) L.push('## Changed', '', ...d.changed.map((c) => `- **${c.beat.title}** (\`${c.beat.id}\`${c.beat.src ? `, src/${c.beat.src}` : ''})\n${c.fields.map((f) => `  - ${FIELD[f.k]}: ${W(f.k, f.from, was)} → ${W(f.k, f.to, by)}`).join('\n')}`), '');
  if (notes && notes.length) L.push('## What readapted by itself', '', ...notes.map((n) => `- ${n.text}`), '');
  const p = check(B).filter((x) => x.level !== 'loose'); if (p.length) L.push('## Still to look at', '', ...p.map((x) => `- ${x.text}`), '');
  return L.join('\n');
}
