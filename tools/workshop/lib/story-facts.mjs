// Everything the story tool may take straight from the game, read from the live modules (no copy to go stale). Run on its own it prints
// the facts as JSON; vite.config.js serves that to the page, story-check.mjs reads it directly.
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { openGame, REPO } from './game-in-node.mjs';

const text = (v, c) => { try { const t = typeof v === 'function' ? v(c) : v; return Array.isArray(t) ? t.join(' ') : t || ''; } catch (e) { return ''; } };

export async function storyFacts(root = REPO) {
  const real = console.warn, err = console.error; console.warn = () => {}; console.error = () => {};
  const g = await openGame(root);
  const [O, C, T, S, M, H, Ch, Th, W, R, P, L, LMs, Gear, ST] = await Promise.all(['objectives.js', 'clues.js', 'table.js', 'seats.js', 'marks.js', 'systems/hands.js', 'systems/charter.js', 'threads.js', 'systems/wrecks.js', 'systems/raiders.js', 'places.js', 'harbourlife.js', 'landmarks.js', 'systems/gearplay.js', 'stories.js'].map((m) => g.load(m)));
  console.warn = real; console.error = err;
  const ctx = { state: { story: {}, goals: { i: 0 }, stats: {}, hut: { rolls: [] } } };
  const lm = LMs.LM, at = {};
  for (const p of P.CLUE_PLACES()) at[p.clue] = at[p.clue] || { name: p.name, x: Math.round(p.x), z: Math.round(p.z) };
  for (const s of Gear.SITES || []) if (lm[s.lm]) at[s.clue] = { name: lm[s.lm].name, x: Math.round(lm[s.lm].x + s.dx), z: Math.round(lm[s.lm].z + s.dz), gear: s.gear, lv: s.lv };
  const facts = {
    chapters: O.CHAPTERS.map((c) => ({ n: c.n, title: c.title, act: c.act })), gates: O.GATES,
    goals: O.MAIN_GOALS.map((x) => ({ id: x.id, ch: x.ch, title: x.title, text: text(x.text, ctx), line: text(x.intro, ctx), where: x.where || '', region: x.region || null, regions: x.regions || null, full: !!x.full })),
    sides: O.SIDE_GOALS.map((x) => ({ id: x.id, title: x.title, text: text(x.text, ctx) })),
    clues: C.CLUES.map((c) => ({ id: c.id, region: c.region, q: c.q, w: c.w, cap: c.cap, gear: !!c.gear, line: c.line, at: at[c.id] || null })),
    banned: C.BANNED.source,
    stories: ST.STORIES,
    endings: Object.entries(T.ENDINGS).filter(([, e]) => !e.off).map(([id, e]) => ({ id, title: e.title, line: e.lines.join(' '), dark: !!e.dark })),
    memory: (T.MARA_MEMORY || []).map((m) => (typeof m === 'string' ? m : m.text || m.line || '')),
    people: S.PEOPLE.map((p) => ({ id: p.id, name: p.name, at: p.at, to: p.to, job: p.job, meet: p.meet, thing: p.thing.name, left: p.left, steps: p.steps.map((s) => ({ type: s.type, ask: s.ask })) })),
    threads: M.THREAD_DEFS.map((t) => ({ id: t.id, name: t.name, note: t.note, region: Th.THREAD_REGION[t.id] })),
    hands: Object.entries(H.HANDS).map(([id, x]) => ({ id, name: x.name, job: x.job, where: x.where, how: x.how, line: x.hello, text: x.text })),
    charters: Object.entries(Ch.CHARTERS).map(([id, x]) => ({ id, name: x.name, line: x.ask, cost: x.cost })),
    wrecks: W.WRECKS.map((w) => ({ id: w.id, name: w.name, region: w.region, r: w.r, line: w.text })),
    crews: Object.entries(R.CREWS).map(([id, x]) => ({ id, name: x.name, line: x.line })),
    residents: Object.entries(L.ARCS).map(([id, a]) => ({ id, who: a.who, tale: !!a.in, line: text(a.steps[0].say, ctx) })),
    table: lm.table ? { x: Math.round(lm.table.x), z: Math.round(lm.table.z) } : null,
  };
  await g.close();
  return facts;
}
if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const out = await storyFacts(process.argv[2] ? path.resolve(process.argv[2]) : REPO);
  process.stdout.write(JSON.stringify(out), () => process.exit(0));
}
