// npm run workshop:story   Is the story whole? Reads the live game, checks the graph and that every link still stands in the code.
//   node tools/workshop/story-check.mjs            the game as it is
//   node tools/workshop/story-check.mjs --sheet    with the changes saved in docs/workshop/story.json
// It also fails when a side story touches the main one, or the main one needs a side story (src/stories.js).
//   node tools/workshop/story-check.mjs --quiet    only what is broken
//   node tools/workshop/story-check.mjs --try      tries thousands of edits and checks that the story readapts every time
// Exit code 1 when something can never happen, waits in a ring, or a link has gone from the code.
import fs from 'node:fs';
import path from 'node:path';
import { storyFacts } from './lib/story-facts.mjs';
import { REPO } from './lib/game-in-node.mjs';
import { buildStory } from './src/story/links.js';
import { check, route, unpack, pack, index, lanesOf, reachable, remove, removeLane, moveAfter, add, change, need, join, ideasFor } from './src/story/engine.js';

const arg = (n) => process.argv.includes(n), F = await storyFacts(), base = buildStory(F);
let S = base; const file = path.join(REPO, 'docs/workshop/story.json');
if (arg('--sheet')) { if (!fs.existsSync(file)) { console.log('No saved story sheet (docs/workshop/story.json).'); process.exit(1); } S = unpack(base, JSON.parse(fs.readFileSync(file, 'utf8')).pack); }
const drift = [], read = {};
for (const b of base.beats) {
  if (!b.src) continue; const f = path.join(REPO, 'src', b.src);
  if (read[f] === undefined) read[f] = fs.existsSync(f) ? fs.readFileSync(f, 'utf8') : null;
  if (read[f] === null) drift.push(`${b.id}: src/${b.src} is gone`); else if (b.proof && !read[f].includes(b.proof)) drift.push(`${b.id}: "${b.proof}" is no longer in src/${b.src}`);
}
const P = check(S, F.banned), bad = P.filter((p) => p.level === 'break' || p.level === 'order' || p.level === 'words' || p.level === 'tie'), by = index(S);
if (!arg('--quiet')) {
  console.log(`${S.beats.length} beats in ${S.lanes.length} storylines; ${reachable(S).size} can happen.`);
  for (const b of S.beats) if (b.kind === 'ending') { const r = route(S, b.id); console.log(`  ${r ? 'open  ' : 'SHUT  '} ${b.title}${r ? `, at least ${r.length} steps` : ''}`); }
  const loose = lanesOf(S).filter((l) => l.state === 'loose' || l.state === 'partly');
  console.log(`\nStorylines that lead nowhere or have a loose end: ${loose.length}`); for (const p of P.filter((x) => x.level === 'loose')) console.log('  - ' + p.text);
  const rest = P.filter((x) => ['thin', 'unused', 'dim'].includes(x.level)); if (rest.length) { console.log('\nWorth a look:'); for (const p of rest) console.log('  - ' + p.text); }
}
if (arg('--try')) {
  // every beat taken out, every storyline taken out, every pair moved, then long random runs of edits: nothing may break, no ending may shut
  const ends = S.beats.filter((b) => b.kind === 'ending').map((b) => b.id), fail = []; let n = 0, seed = 7;
  const rnd = (k) => { seed = (seed * 1103515245 + 12345) & 0x7fffffff; return seed % k; };
  const test = (T, how, keep) => { n++; const p = check(T).filter((x) => x.level === 'break' || x.level === 'order'), can = reachable(T), shut = (keep || ends).filter((e) => T.beats.some((b) => b.id === e) && !can.has(e)); const again = unpack(base, JSON.parse(JSON.stringify(pack(base, T)))); if (p.length || shut.length) fail.push(`${how}: ${p[0] ? p[0].text : 'shut ' + shut}`); const flat = (X) => JSON.stringify(X.beats.map((b) => [b.id, b.title, b.part, b.lane, b.need, b.feeds, b.kind, b.look || '', b.q || '']).sort((x, y) => (x[0] < y[0] ? -1 : 1))); if (flat(again) !== flat(T)) fail.push(`${how}: does not come back the same after saving`); };
  for (const b of S.beats) test(remove(S, b.id).story, `without ${b.id}`);
  for (const l of S.lanes) if (l.id !== 'spine') test(removeLane(S, l.id).story, `without the storyline ${l.id}`);
  for (const l of S.lanes) for (const i of ideasFor(l.id)) test(join(S, i.by).story, i.name);
  for (const a of S.beats) for (let k = 0; k < 6; k++) { const b = S.beats[rnd(S.beats.length)]; test(moveAfter(S, a.id, b.id).story, `${a.id} after ${b.id}`); }
  for (let run = 0; run < 60; run++) { let T = S; const how = []; for (let k = 0; k < 14; k++) { const x = T.beats[rnd(T.beats.length)].id, y = T.beats[rnd(T.beats.length)].id, o = rnd(6); T = (o === 0 ? remove(T, x) : o === 1 ? moveAfter(T, x, y) : o === 2 ? add(T, x, { title: 'T' + k }, y) : o === 3 ? need(T, x, y) : o === 4 ? change(T, x, { title: 'Name ' + k, what: 'Other words.' }) : change(T, x, { part: rnd(10) })).story; how.push(['remove', 'move', 'add', 'need', 'words', 'part'][o] + ' ' + x + '/' + y); test(T, how.join(', ')); } }
  console.log(`\nTried ${n} edits: ${fail.length ? `${fail.length} left the story broken` : 'the story readapted every time, and every ending stayed open'}.`); for (const f of fail.slice(0, 12)) console.log('  - ' + f); if (fail.length) bad.push({ text: 'an edit broke the story' });
}
if (bad.length) { console.log('\nBroken:'); for (const p of bad) console.log('  - ' + p.text); }
if (drift.length) { console.log('\nThe code has moved away from tools/workshop/src/story/links.js:'); for (const d of drift) console.log('  - ' + d); }
if (!bad.length && !drift.length) console.log('\nThe story holds: nothing broken, every link is still in the code.');
void by; process.exit(bad.length || drift.length ? 1 : 0);
