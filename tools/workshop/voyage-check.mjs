// npm run workshop:voyage   Sails the whole game many times and says how it paces, pays and hurts.
//   node tools/workshop/voyage-check.mjs                     the game as it is
//   node tools/workshop/voyage-check.mjs --set good:timber=1.25 --set upgrades=0.8     with numbers changed (a factor), and what that does
//   node tools/workshop/voyage-check.mjs --sheet             with what is saved in docs/workshop/voyage.json and story.json
//   --runs 48                                                more voyages for each kind of player (24)
// Exit code 1 when the simulation itself is not to be trusted: a number is no longer found in the code, the same voyage comes out
// differently twice, gold below nothing, or somebody who follows the story cannot reach the Table.
import fs from 'node:fs';
import path from 'node:path';
import { voyageFacts } from './lib/voyage-facts.mjs';
import { storyFacts } from './lib/story-facts.mjs';
import { REPO } from './lib/game-in-node.mjs';
import { buildStory } from './src/story/links.js';
import { unpack } from './src/story/engine.js';
import { PLAYERS, KNOBS, goodKnobs, defaults, prepare, sail } from './src/voyage/model.js';
import { marks, sums, findings, compare, hm } from './src/voyage/summary.js';

const V = process.argv.slice(2), has = (n) => V.includes(n), val = (n) => V.flatMap((a, i) => (a === n && V[i + 1] ? [V[i + 1]] : [])), read = (n) => { const f = path.join(REPO, 'docs/workshop', `${n}.json`); return fs.existsSync(f) ? JSON.parse(fs.readFileSync(f, 'utf8')).data : null; };
const F = await voyageFacts(), SF = await storyFacts(), base = buildStory(SF), known = new Set([...KNOBS, ...goodKnobs(F)].map((k) => k[0])), bad = []; let N = {}, A = defaults(), S = base, people = PLAYERS;
if (has('--sheet')) { const v = read('voyage') || {}, s = read('story') || {}; N = { ...(v.knobs || {}) }; A = { ...A, ...(v.assume || {}) }; people = PLAYERS.map((p) => ({ ...p, ...((v.players || {})[p.id] || {}) })); if (s.pack && v.useStory !== false) S = unpack(base, s.pack); }
for (const x of val('--set')) { const [k, v] = x.split('='); if (!known.has(k) || !(+v > 0)) { console.log(`Unknown: ${x}. One of: ${[...known].join(' ')}`); process.exit(1); } N[k] = +v; }
const runs = Math.max(2, +val('--runs')[0] || 24), P0 = prepare(F, base, SF), P1 = S === base ? P0 : prepare(F, S, SF), fleet = (P, n) => Object.fromEntries(people.map((p) => [p.id, Array.from({ length: runs }, (_, i) => sail(P, p, A, n, i + 1))])), game = fleet(P0, {}), other = Object.keys(N).length || S !== base, now = other ? fleet(P1, N) : game;
for (const m of F.missed) bad.push(`not found in the code any more: ${m}`); if (JSON.stringify(sail(P1, people[0], A, N, 1)) !== JSON.stringify(now[people[0].id][0])) bad.push('the same voyage came out differently twice');
for (const p of people) for (const r of now[p.id]) if (r.line.some((l) => l.some((v) => !Number.isFinite(v)) || l[1] < 0) || r.gold < 0) { bad.push(`${p.name}, voyage ${r.seed}: gold below nothing or not a number`); break; }
if (!now.story.some((r) => r.done.includes('table')) && P1.bid.has('table')) bad.push('nobody who follows the story reaches the Table');
console.log(`${runs} voyages for each kind of player${other ? `, changed: ${[...Object.entries(N).map(([k, v]) => `${k} x${v}`), ...(S === base ? [] : ['the story'])].join(', ')}` : ''}\n`);
for (const p of people) { const s = sums(now[p.id]); console.log(`${p.name}: ${hm(s.end)}, ${Math.round(s.ended * 100)}% reach an ending, ${Math.round(s.perHour)} gold an hour, ${s.raiders.toFixed(1)} raiders, sunk ${s.sunk.toFixed(1)}\n   ${marks(now[p.id]).map((m) => `${m.name} ${m.min == null ? `${Math.round(m.share * 100)}%` : hm(m.min)}`).join(' | ')}`); }
if (other) { const C = compare(game, now, people); console.log('\nWhat the changes do:'); for (const c of C) console.log(`  - ${c.who}. ${c.what}: ${c.from} to ${c.to}`); if (!C.length) console.log('  Nothing that stands out from chance.'); }
console.log('\nWhat stands out:'); for (const f of findings(P1, now, people, N, A)) console.log(`  ${'!'.repeat(f.level)} ${f.title}. ${f.text}`);
if (bad.length) { console.log('\nThe simulation is not to be trusted:'); for (const b of bad) console.log('  - ' + b); }
process.exit(bad.length ? 1 : 0);
