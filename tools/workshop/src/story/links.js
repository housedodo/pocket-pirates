// How the story hangs together. The words come from the game itself (lib/story-facts.mjs: goals, clues, the six, endings...); this file
// adds what the code does not say in one place: what each thing needs, what it leads to, and which part of the voyage it belongs to.
//   need   all of these must be true. An entry is a beat's id, or
//          { any: [..] }            one of them
//          { n: 2, of: [..] }       that many of them
//          { signs: 2, of: [..] }   signs from that many different waters (clues.js level(): each water counts its heaviest sign once)
//          { not: 'id' }            only while that has not happened
//   feeds  [id, how] it changes something later without being needed for it
//   pick   beats with the same pick are one decision: taking one closes the others
//   proof  words that must stand in the source file; story-check.mjs warns when they are gone, so this file cannot go stale unnoticed
//   told   how the game already points the captain at it, when no goal or letter does
//   apart  a dated reason why this stands alone on purpose (docs/CANON.md); without one, a storyline that leads nowhere is reported
// Nothing here is new story. If the game changes, change it here too.

import { storyR } from '../../../../src/layout.js';
export const PARTS = [
  { id: 0, name: 'I  Sea legs' }, { id: 1, name: "II  Perrin's riddle" }, { id: 2, name: 'III  Working waters' }, { id: 3, name: 'IV  Check my chart' },
  { id: 4, name: 'V  Strange notes' }, { id: 5, name: 'VI  The hut' }, { id: 6, name: 'After the first throw' }, { id: 7, name: 'Past the fog wall' },
  { id: 8, name: 'The Table' }, { id: 9, name: 'Endings' },
];
export const QUESTIONS = [
  [1, 'Who counts?', 'Someone has been writing you down since before you arrived.'],
  [2, 'What is under the sea?', 'Something is down there, and it dreams.'],
  [3, 'Who sat before you?', 'You are the latest, not the first.'],
  [4, 'What does a throw cost?', 'Your numbers land on other people.'],
  [5, 'Why is Tama home?', 'It is quiet there, and somebody is careful that it stays so.'],
  [6, 'What is Mara?', 'Someone who came through something. Never answered.'],
  [7, 'Can it end?', 'You choose what to do with the last throw.'],
];
const WATERS = { home: 'Home Sound', crown: 'Crown waters', free: 'Free Cays', lantern: 'Lantern waters', reef: 'Reef waters', drowned: 'Drowned waters', deep: 'Deep dread' };
export const LANES = [
  { id: 'spine', name: 'The main story', note: "Mara's goals, the hut, Perrin's letters, the Table" },
  { id: 'questions', name: 'The seven questions', note: 'what the captain comes to understand' },
  { id: 'home', name: 'Signs near home', note: 'small wrong things, and the bells' },
  { id: 'free', name: 'Signs in the Free Cays' }, { id: 'crown', name: 'Signs in the Crown waters' }, { id: 'lantern', name: 'Signs in the Lantern waters' },
  { id: 'reef', name: 'Signs in the Reef' }, { id: 'drowned', name: 'Signs in the Drowned waters' },
  { id: 'lost', name: 'The lost sailors' }, { id: 'letters', name: "R.'s letters" }, { id: 'threads', name: 'The seven threads', note: 'three wake in each voyage' },
  { id: 'six', name: 'The six', note: 'three errands each' },
  { id: 'gear', name: 'Fitting out', note: 'what the ship must have to go on' }, { id: 'deeds', name: 'What you did', note: 'the page Mara reads aloud' },
  { id: 'patience', name: 'The Patience' }, { id: 'widow', name: 'The Red Widow' }, { id: 'toll', name: 'The Toll' }, { id: 'quiet', name: 'The Quiet Hand' },
  { id: 'hesk', name: 'Haven Hesk' }, { id: 'charter', name: 'The Charter' }, { id: 'hands', name: 'Hands for hire' }, { id: 'residents', name: 'Harbour residents' },
  { id: 'angler', name: 'The four leviathans', note: 'Each a harbour and its fishermen' }, { id: 'wrecks', name: 'The named wrecks' }, { id: 'fragments', name: 'Pieces of an old story' }, { id: 'edge', name: 'The Edge' },
  { id: 'ghosts', name: 'The ghost ships' }, { id: 'places', name: 'Strange places' }, { id: 'sea', name: 'The sea itself' }, { id: 'fair', name: 'Fair days' },
];
// (radii in the story's own measure: the seas are drawn apart, src/layout.js storyR)
const at = (r) => (r <= 430 ? 1 : r <= 820 ? 2 : r <= 1250 ? 3 : r <= 1650 ? 4 : 7);

export function buildStory(F) {
  const beats = [], put = (b) => { beats.push({ need: [], feeds: [], line: '', what: '', kind: 'scene', src: '', ...b }); return b.id; };
  const lanes = LANES.map((l) => ({ ...l }));

  // ---- the main story: each goal follows the one before
  let last = null;
  const G = {};
  for (const g of F.goals) {
    const far = g.region, need = last ? [last] : [];
    if (far) need.push('g-' + far);
    put({ id: g.id, lane: 'spine', kind: 'goal', part: far ? (far === 'drowned' ? 7 : 6) : g.ch, title: g.title, what: g.text, line: g.line, place: g.where, need, src: 'objectives.js', proof: `id: '${g.id}'` });
    G[g.id] = g; last = g.id;
  }
  const beat = (id) => beats.find((b) => b.id === id);
  if (beat('hut')) Object.assign(beat('hut'), { what: 'Find the dark hut and throw the die once. The sea past chapter V opens.', feeds: [['weight', 'every throw at the hut weighs the last one']] });
  if (beat('hut') && beat('gossip')) { beat('gossip').what = 'Somebody tells the way to the hut: a voice on a pier, a bottle or a passenger, whichever comes first.'; }
  put({ id: 'diver', lane: 'spine', part: 6, title: 'The diver on the water', what: 'Once, after the first throw. Then the die lies back on the table and the open sea begins.', need: ['hut'], src: 'systems/storybeats.js', proof: 'showDemoEnd', apart: 'CANON 7: nothing explains him' });
  put({ id: 'putdown', lane: 'spine', kind: 'choice', pick: 'hutdie', part: 6, title: 'Set the die down', what: 'At the hut, once, put the die back without throwing.', need: ['hut'], src: 'table.js', proof: 'st.kept' });
  put({ id: 'throwmore', lane: 'spine', kind: 'choice', pick: 'hutdie', part: 6, title: 'Throw again at the hut', what: 'Every throw is written down and leans on the last one, up to 3 either way.', need: ['hut'], feeds: [['weight', 'more throws, more weight']], src: 'table.js', proof: 'export function finalThrow' });

  // ---- fitting out
  const gear = (id, part, title, what, need = ['upgrade'], extra = {}) => put({ id, lane: 'gear', kind: 'gear', part, title, what, need, src: 'systems/gearplay.js', proof: 'export const GEAR', ...extra });
  gear('bell1', 2, 'Diving bell', 'Any harbour. Shallow water, a short breath.');
  gear('boat1', 2, "Ship's boat", 'Any harbour; cheaper in the Free Cays. Over reefs, into lagoons.');
  gear('bell2', 3, 'Deep bell', 'Only in Reef yards.', ['bell1']);
  gear('boat2', 3, 'Boat with a lantern', 'Only in Lantern harbours. Into sea caves.', ['boat1']);
  gear('bell3', 4, 'Lamp bell', 'Only in Reef yards. For the dark.', ['bell2']);
  gear('strong', 4, 'Lens lantern and a strong hull', 'The lens lantern, and the best hull or the best sails.', ['upgrade'], { src: 'objectives.js', proof: 'export function strataGate' });
  const wall = (id, part, title, what, need) => put({ id, lane: 'gear', kind: 'gate', part, title, what, need, src: id === 'wall3' ? 'objectives.js' : 'systems/passes.js', proof: id === 'wall3' ? 'regionsSeen(state) >= 3' : 'state.story.crossed' });
  put({ id: 'pass-light', lane: 'gear', part: 6, title: 'The light that does not turn', what: 'At night, learn the rhythm of a Guild light near the wall and stay on its line.', need: ['hut'], src: 'systems/passes.js', proof: 'LINE_HALF' });
  put({ id: 'pass-slick', lane: 'gear', part: 6, title: 'The slick through the wall', what: 'A road of glass water goes out through the fog.', need: ['hut'], src: 'systems/passes.js', proof: 'slick' });
  put({ id: 'pass-lamp', lane: 'gear', part: 6, title: 'Lamp out, eyes open', what: 'Put the lamp out at night until the harbours beyond the wall show, and steer for one.', need: ['hut'], src: 'systems/passes.js', proof: 'LAMP_EYES' });
  put({ id: 'pass-tune', lane: 'gear', part: 6, title: 'The gap the tune knows', what: "Lost in the wall on a still night, the Two Players' music leans to a gap.", need: ['hut', 'CL-F1-a'], src: 'systems/passes.js', proof: 'TUNE_GAPS' });
  wall('wall2', 6, 'Through the fog wall', 'The wall at 1650: a fitted ship, or one of four ways a captain can learn. A pilot at a harbour near it hints at those, once.', ['hut', { any: ['strong', 'pass-light', 'pass-tune', 'pass-slick', 'pass-lamp'] }]);
  wall('wall3', 7, 'The compass holds', 'The wall at 1950: three waters read, each by the sign only the bell or the boat reaches.', ['wall2', { n: 3, of: ['g-crown', 'g-free', 'g-lantern', 'g-reef', 'g-drowned'] }]);

  // ---- the signs (the clue ledger), each in its water
  const gearNeed = { 'bell1': 'bell1', 'bell2': 'bell2', 'bell3': 'bell3', 'boat1': 'boat1', 'boat2': 'boat2' };
  const named = {
    'CL-C3-a': ['Tama rings your number', 6, ['hut'], 'storybeats'], 'CL-K-a': ['The Kestrel under two white posts', 1, ['harbour'], 'main'],
    'CL-H1-berth': ['Two berths, one empty', 2, ['job'], 'ui/harbour'], 'CL-H2-hook': ['A hook already in the catch', 2, ['calm'], 'main'], 'CL-H3-hole': ['The hole dug first', 3, ['checkchart'], 'systems/interact'],
    'CL-X1-berth': ['A man waiting for his stop', 6, ['hut', 'CL-H1-berth'], 'systems/lostsailors'], 'CL-X2-hook': ['A rowboat with a cut line', 6, ['hut', 'CL-H2-hook'], 'systems/lostsailors'], 'CL-X3-hole': ['Somebody still digging', 6, ['hut', 'CL-H3-hole'], 'systems/lostsailors'],
  };
  const GEARID = { 'CL-G-home': 'g-home', 'CL-G-reef': 'g-reef', 'CL-G-drowned': 'g-drowned', 'CL-G-free': 'g-free', 'CL-G-crown': 'g-crown', 'CL-G-lantern': 'g-lantern' };
  const nid = (id) => GEARID[id] || id;
  const short = (t) => { const s = t.split(/(?<=[.!?])\s/)[0].replace(/\.$/, ''); return s.length > 46 ? s.slice(0, 44).replace(/\s\S*$/, '') + '...' : s; };
  const thread = Object.fromEntries(F.threads.map((t) => [t.id, t]));
  for (const c of F.clues) {
    const b = { id: nid(c.id), kind: 'sign', region: c.region, w: c.w, q: c.q, line: c.line, src: 'clues.js', proof: `'${c.id}'`, need: [], title: c.at ? c.at.name : short(c.line), place: c.at ? c.at.name : WATERS[c.region] };
    if (c.gear) {
      const g = gearNeed[c.at ? c.at.gear + c.at.lv : 'bell1'];
      Object.assign(b, { lane: c.region, title: `${c.at ? c.at.name : 'Below'}, ${c.at && c.at.gear === 'boat' ? 'by the boat' : 'by the bell'}`, need: [g], what: c.region === 'home' ? 'Only the bell reaches it.' : 'Only this sign reads its water: the sea past 1950 and that letter wait for it.' });
      const r = c.at ? storyR(Math.hypot(c.at.x, c.at.z)) : 400; b.part = Math.max(at(r), { bell1: 2, boat1: 2, bell2: 3, boat2: 3, bell3: 4 }[g]); if (b.part === 7) b.need.push('wall2');
    } else if (named[c.id]) {
      const [t, p, n, s] = named[c.id];
      Object.assign(b, { lane: c.region === 'deep' ? 'lost' : 'home', title: t, part: p, need: n, what: c.region === 'deep' ? 'Met once in deep dread. It answers a small wrong thing near home.' : '' });
      if (c.region === 'deep' || c.id.startsWith('CL-H')) b.lane = 'lost';
      if (c.region === 'deep') b.loose = 1;
      void s;
    } else if (c.id.startsWith('CL-T-')) {
      const t = thread[c.id.slice(5)];
      put({ id: 'th-' + t.id, lane: 'threads', part: 3, title: t.name, what: t.note, region: c.region, need: ['checkchart'], src: 'marks.js', proof: `id: '${t.id}'` });
      Object.assign(b, { lane: 'threads', title: `${t.name}: the sign`, part: 3, need: ['th-' + t.id], what: 'Seen the first time the captain meets it.' });
    } else if (c.id.startsWith('CL-RL-')) Object.assign(b, { lane: 'letters', title: `R.'s letter, ${WATERS[c.region]}`, part: 6, need: ['hut'], what: 'In a bottle picked up in that water. Each is signed a little less.' });
    else { const r = c.at ? storyR(Math.hypot(c.at.x, c.at.z)) : 400; Object.assign(b, { lane: c.region, part: at(r), need: [r > 1650 ? 'wall2' : r <= 430 ? 'harbour' : r <= 820 ? 'dig' : r <= 1250 ? 'chart' : 'riddle2'] }); }
    put(b);
  }
  // what a sign does besides counting
  const tell = (id, what, feeds) => { const b = beat(id); if (b) { b.what = [b.what, what].filter(Boolean).join(' '); if (feeds) b.feeds.push(...feeds); } };
  tell('CL-K-a', 'Its lamp halves a bad last throw.', [['weight', 'the lamp halves a bad weight']]);
  tell('CL-F1-a', 'Teo and Ilse, on a still night. The captain learns the tune.', []);
  tell('CL-C3-a', 'At noon the bells count the last throw.', []);
  tell('CL-D1-a', 'At low water only.', []);

  // ---- the questions
  for (const [n, title, what] of QUESTIONS) {
    const of = F.clues.filter((c) => c.q.includes(n)).map((c) => nid(c.id));
    put({ id: `q${n}`, lane: 'questions', kind: 'question', part: 6, title, what, need: [{ signs: 2, of }], src: 'clues.js', proof: 'export function level' });
    if (n === 3) put({ id: 'q3full', lane: 'questions', kind: 'question', part: 6, title: `${title} In full`, what: 'Signs from three waters.', need: [{ signs: 3, of }], src: 'table.js', proof: 'level(state, 3) >= 3' });
  }
  put({ id: 'mara4', lane: 'questions', part: 6, title: "Mara's village comes back", what: 'Four short memories, spread over the voyage: the bell, the street, the door, the name she will not say.', need: ['hut'], line: F.memory[0] || '', src: 'table.js', proof: 'MARA_MEMORY', feeds: [['q6', 'the same bell, street and door']] });

  // ---- the Table and the endings
  put({ id: 'table', lane: 'spine', kind: 'goal', part: 8, title: 'The Table by the Water', what: 'It stands for every captain who has thrown once, or understands three questions.', need: ['wall3', { any: ['hut', { n: 3, of: QUESTIONS.map(([n]) => 'q' + n) }] }], src: 'clues.js', proof: 'export const tableOpen' });
  put({ id: 'reading', lane: 'deeds', part: 8, title: 'Mara reads the page aloud', what: 'What the captain did, line by line. It leans on the last throw by at most 2.', need: ['table'], feeds: [['throw', 'deeds weigh the last throw']], src: 'systems/conduct.js', proof: 'export function reading' });
  put({ id: 'weight', lane: 'deeds', part: 8, title: 'What the book weighs', what: 'Earlier throws and deeds together, never more than 3 either way.', need: ['table'], feeds: [['throw', 'moves the last throw']], src: 'table.js', proof: 'export function bookWeight' });
  const last9 = (id, title, what, need = [], feeds = []) => put({ id, lane: 'spine', kind: 'choice', pick: 'table', part: 8, title, what, need: ['table', ...need], feeds, src: 'table.js', proof: id === 'tableask' ? "id: 'ask'" : `id: '${id}'` });
  last9('throw', 'Throw the die', '20 is the Long Sleep, 10 to 19 Good Dreams, 1 to 9 She Rises.');
  last9('tune', 'Hum the tune', "Needs the Two Players' tune.", ['CL-F1-a']);
  last9('sit', 'Sit in the other chair', 'Needs "Who sat before you?" in full.', ['q3full']);
  last9('leave', 'Go back to the boat', 'Only for a captain who once set the die down, or threw no more than once.', [{ any: ['putdown', { not: 'throwmore' }] }]);
  last9('errand', 'Pass the die round', 'Needs all six seated.', F.people.map((p) => `${p.id}3`));
  put({ id: 'tableask', lane: 'spine', part: 8, title: 'Ask her who counts', what: 'Once. She writes one word. Then the choices come back.', need: ['table', 'q1'], src: 'table.js', proof: "id: 'ask'", apart: 'CANON 2026-11-12: she writes YOU, never explained' });
  const by = { sleep: 'throw', dreams: 'throw', rises: 'throw', tune: 'tune', leave: 'leave', sit: 'sit', errand: 'errand' };
  for (const e of F.endings) put({ id: 'end-' + e.id, lane: 'spine', kind: 'ending', part: 9, title: e.title.charAt(0) + e.title.slice(1).toLowerCase(), line: e.line, need: [by[e.id] || 'table'], pick: by[e.id] === 'throw' ? 'die' : undefined, what: { sleep: 'A twenty.', dreams: 'Ten to nineteen. The game goes on.', rises: 'One to nine. The voyage is over.', tune: 'The only gentle ending.', leave: 'Uneasy: the blank line fills itself.', sit: 'Dark.', errand: 'Calm and sad.' }[e.id] || '', src: 'table.js', proof: `title: '${e.title}'` });
  put({ id: 'guitar', lane: 'spine', part: 9, title: "The guitar on Tama's quay", what: 'After the tune is kept. It plays at night wherever the ship is.', need: ['end-tune'], src: 'table.js', proof: 'export const GUITAR', after: true });

  // ---- the six
  const KIND = { fish: 'Bring fish', fruit: 'Bring fruit', crates: 'Fetch the lost crates', bounty: 'Stop the raider', spot: 'Look for them at sea', carry: 'Carry the parcel' };
  const partOf = (key) => { const [x, z] = key.split(',').map(Number); return at(Math.hypot(x * 110, z * 110)); };
  for (const p of F.people) p.steps.forEach((s, i) => put({
    id: p.id + (i + 1), lane: 'six', part: Math.max(partOf(p.at), i === 2 ? partOf(p.to) : 0, s.type === 'bounty' ? 3 : 2), title: `${p.name}: ${KIND[s.type] || s.type}`, who: p.name,
    what: i === 0 ? p.job + '.' : i === 2 ? `The last errand. A chair at the Table is theirs; they leave ${p.thing.charAt(0).toLowerCase() + p.thing.slice(1)}.` : '', line: s.ask, src: 'seats.js', proof: `id: '${p.id}'`,
    need: [i ? p.id + i : 'job', ...(s.type === 'bounty' ? ['tavern'] : []), ...(partOf(p.at) === 7 && !i ? ['wall2'] : [])], feeds: i === 2 ? [['reading', 'a story seen to the end']] : [],
  }));

  // ---- what you did
  const deed = (id, part, title, what, need, pick, feeds) => put({ id, lane: 'deeds', kind: pick ? 'choice' : 'scene', pick, part, title, what, need, feeds: feeds || [['reading', 'counted on the page']], src: 'systems/conduct.js', proof: 'export function record' });
  deed('parcels', 3, 'Parcels and passengers', 'Every delivery and every passenger set down.', ['passenger']);
  deed('spare', 4, 'Let a beaten raider go', 'She has struck her colours. Sail on.', ['tavern'], 'struck');
  deed('hunt', 4, 'Run her down', 'After she has struck.', ['tavern'], 'struck');

  // ---- the crews
  const crew = Object.fromEntries(F.crews.map((c) => [c.id, c.line])), R = (id, lane, part, title, what, need, o = {}) => put({ id, lane, part, title, what, need, src: 'systems/raiders.js', ...o });
  R('pat1', 'patience', 3, 'The Patience asks for help', 'A family on a patched sloop.', ['tavern'], { line: crew.beggars, proof: "name: 'the Patience'" });
  R('pathelp', 'patience', 3, 'Help the family', 'Water, a patch kit or a coin.', ['pat1'], { kind: 'choice', pick: 'patience', proof: "case 'cw_water'", feeds: [['reading', 'helped'], ['h-spicer', 'she joins a captain who was kind']] });
  R('patrob', 'patience', 3, 'Take what they have', 'They had almost nothing.', ['pat1'], { kind: 'choice', pick: 'patience', proof: 'They had almost nothing', feeds: [['reading', 'robbed'], ['pathelp', 'after it they do not ask']] });
  R('pat2', 'patience', 3, "The husband's boat", 'The second time, they mark a wreck on the chart.', ['pathelp'], { proof: "revealWreck(G.world, 'husband'", feeds: [['w-husband', 'puts it on the chart']] });
  R('pat3', 'patience', 3, 'The stilt hut is lit', 'The third time. They live on the Sandbar Cays from then on.', ['pat2'], { proof: 'patienceHome', feeds: [['reading', 'helped to the end']] });
  R('wid1', 'widow', 3, 'The Red Widow comes alongside', 'Captain Vosk hunts a ship like the Gull, lower in the water.', ['tavern'], { line: crew.wolves, proof: "name: 'the Red Widow'" });
  R('wid2', 'widow', 4, 'Struck a second time', '"You again. Not you. Never you."', ['wid1'], { proof: 'You again. Not you.' });
  R('wid3', 'widow', 7, 'The Red Widow, adrift', 'Nobody aboard. The last line of her log: "She was ours all along."', ['wid2', 'wall2'], { proof: 'She was ours all along' });
  R('toll1', 'toll', 3, 'The Toll', 'A grey fluyt with a ledger.', ['tavern'], { line: crew.tollmen, proof: "name: 'the Toll'" });
  R('tollpay', 'toll', 3, 'Pay', 'He writes the name down.', ['toll1'], { kind: 'choice', pick: 'toll', proof: "case 'cw_toll'" });
  R('tollno', 'toll', 3, 'Refuse', 'He closes the ledger. The Crown hears of it.', ['toll1'], { kind: 'choice', pick: 'toll', proof: "case 'cw_refuse'", feeds: [['toll1', 'next time there is no way but to pay'], ['ch-crown', 'your name falls in the Crown waters, and prices rise']] });
  R('toll3', 'toll', 4, 'Every page already paid', 'The third payment. Our ship on every page ahead, in our own hand.', ['tollpay'], { proof: 'every toll paid, in my own hand' });
  R('qh1', 'quiet', 6, 'The Quiet Hand asks for a thing', 'Very polite, writing as they speak.', ['hut'], { line: crew.collectors, proof: "name: 'the Quiet Hand'" });
  R('qh2', 'quiet', 6, 'They ask for the number', '"We know. We wanted to hear you say it."', ['qh1'], { proof: 'We wanted to hear you say it', dead: 'toldNumber' });
  R('qh3', 'quiet', 6, 'They hold something up', 'The third meeting. Look.', ['qh2'], { proof: "case 'cw_look'" });

  // ---- Haven Hesk, the Charter, the hands, the residents
  const K = (id, part, title, what, need, o = {}) => put({ id, lane: 'hesk', part, title, what, need, src: 'systems/foghaven.js', proof: 'havenOpen', ...o });
  K('hesk1', 4, 'Hesper, alone in the fog', 'Haven Hesk is empty. Only the keeper stayed.', ['riddle2']);
  K('heskgive', 4, 'Bring food and people', 'The harbour comes back, stage by stage.', ['hesk1'], { kind: 'choice', pick: 'hesk', feeds: [['reading', 'the lights back on']] });
  K('heskleave', 4, 'Stay away too long', 'She is gone. A note under a lamp.', ['hesk1'], { kind: 'choice', pick: 'hesk', feeds: [['reading', 'a note under a lamp']] });
  K('heskhome', 6, 'A home port', "The great works: a stone quay, glass for the light, a bell.", ['heskgive'], { proof: 'WORKS', feeds: [['wall2', 'supplies close to the far sea']] });
  for (const c of F.charters) put({ id: 'ch-' + c.id, lane: 'charter', kind: 'gear', part: 3, title: c.name, what: `${c.cost} gold, once known in those waters.`, line: c.line, need: ['tavern'], src: 'systems/charter.js', proof: `${c.id}:` });
  put({ id: 'road', lane: 'charter', part: 6, title: 'The Charter Road', what: 'All four signed: lit buoys from Tama to the Sunken Street, and storms do half the harm on it.', need: F.charters.map((c) => 'ch-' + c.id), feeds: [['CL-D1-a', 'a safe road to the Sunken Street'], ['g-drowned', 'the same road']], src: 'systems/charter.js', proof: 'const ROAD' });
  const EARN = { gunner: [['spare', 'hunt']], spicer: [['pathelp', 'job']], diver: ['bell1'] };
  for (const h of F.hands) put({ id: 'h-' + h.id, lane: 'hands', part: h.id === 'gunner' ? 4 : 3, title: `${h.name}, ${h.job}`, what: `${h.how} ${h.text.charAt(0).toUpperCase() + h.text.slice(1)}.`, line: h.line, need: ['tavern', ...(EARN[h.id] || []).map((e) => (Array.isArray(e) ? { any: e } : e))], feeds: [['reading', 'a hand who walks off is on the page'], ...(h.id === 'diver' ? [['g-reef', 'half again as much air']] : [])], src: 'systems/hands.js', proof: h.name });
  for (const a of F.residents) put({ id: 'a-' + a.id, lane: 'residents', part: 2, title: a.who, what: 'Four visits, one harbour, one ending.', line: a.line, need: ['job'], feeds: [['reading', 'a story seen to the end']], src: 'harbourlife.js', proof: `${a.id}: { who:` });

  // ---- wrecks, pieces, the Edge, ghosts, places, the sea, fair days
  for (const w of F.wrecks) put({ id: 'w-' + w.id, lane: 'wrecks', part: at(w.r), region: w.region, title: w.name.charAt(0).toUpperCase() + w.name.slice(1), what: 'Heard of on a pier, then found. Gold.', line: w.line, need: [w.r > 1650 ? 'wall2' : w.r <= 430 ? 'harbour' : 'chart'], src: 'systems/wrecks.js', proof: `id: '${w.id}'` });
  put({ id: 'frag', lane: 'fragments', part: 3, title: 'One piece in each harbour', what: 'A rhyme, a carving, a page round the eggs. Kept in the book; nothing reads them.', need: ['job'], src: 'harbourlife.js', proof: 'FRAG_BY_STYLE' });
  put({ id: 'fragfar', lane: 'fragments', part: 6, title: 'Pieces of earlier dreams', what: 'Four, only in far harbours. The last is a street, a bell, a blue door.', need: ['frag', 'hut'], src: 'harbourlife.js', proof: 'FRAG_EARLIER' });
  const E = (id, title, what, o) => put({ id, lane: 'edge', part: 7, title, what, need: ['edge1'], src: 'systems/edge.js', proof: 'edgeWay', ...o });
  put({ id: 'edge1', lane: 'edge', part: 7, title: 'The Edge', what: 'Once, in the deepest dread on open water.', need: ['wall2'], src: 'systems/edge.js', proof: 'state.story.edge' });
  E('edgeover', 'Go over', 'You wake off Tama.', { kind: 'choice', pick: 'edge', feeds: [['table', 'a drawing on the wood']] });
  E('edgeout', 'Beat back out', 'It fades and is not found again.', { kind: 'choice', pick: 'edge', feeds: [['table', 'another drawing, and three questions']] });
  put({ id: 'ghost6', lane: 'ghosts', part: 3, title: 'Six ghost ships of legend', what: 'Each haunts one island. Seen once, written in the book.', need: ['chart'], src: 'ghostships.js', proof: 'state.story.ghosts' });
  const canon = 'CANON 2026-12-24: each does one thing, the rest do nothing on purpose';
  put({ id: 'tower', lane: 'places', part: 4, title: 'The tower that trades', what: 'A pontoon, one lamp, nobody there. It gives back what the sea took.', need: ['riddle2'], src: 'systems/deepuse.js', proof: 'T.lost', apart: canon });
  put({ id: 'still', lane: 'places', part: 4, title: 'Still Water', what: 'Fish from other seas.', need: ['riddle2'], src: 'systems/deepuse.js', proof: '', apart: canon });
  put({ id: 'lintel', lane: 'places', part: 7, title: 'The Lintel', what: 'Going through costs half a day.', need: ['wall2'], src: 'systems/deepuse.js', proof: '', apart: canon });
  put({ id: 'colonnade', lane: 'places', part: 7, title: 'The Colonnade', what: 'With the lamp out it ends off Tama.', need: ['wall2'], src: 'systems/deepuse.js', proof: '', apart: canon });
  put({ id: 'stare', lane: 'sea', part: 6, title: 'The stare', what: 'Once a game at most: a long look puts the Gull off that shore.', need: ['hut'], src: 'systems/stare.js', proof: 'stared', apart: 'CANON 2026-12-11: nobody says anything, no second time' });
  put({ id: 'follower', lane: 'sea', part: 7, title: 'What follows', what: 'It strikes a ship that lies still or sails dark.', need: ['wall2'], src: 'systems/danger.js', proof: 'followerTick', apart: 'CANON 2026-11-28: never seen, never named' });
  put({ id: 'race', lane: 'fair', part: 2, title: 'The Sunday race', what: 'Four boats off Tama and a purse.', need: ['tack'], src: 'systems/race.js', proof: 'committee boat', apart: 'CANON 2026-11-19: found by the player, nothing points at it' });
  put({ id: 'paper', lane: 'fair', part: 2, title: 'The Harbour Tidings', what: 'Every Friday. The higher the dread, the less it sounds like a paper.', need: ['job'], src: 'newspaper.js', proof: 'PAPER_DAY', apart: 'part of the slow burn: the same thing turning strange' });

  const A = (id, part, title, what, need, o = {}) => put({ id, lane: 'angler', part, title, what, need, src: 'systems/leviathans.js', ...o });
  A('ang-hear', 4, 'A light at night', 'A fisherman with a torn net, in the Grander Bay tavern. The shipwright will make a heavier rod.', ['tavern'], { proof: "on('hear'" });
  A('ang-rod', 4, 'The heavy rod', 'Hardwood, iron, rope and brass, left with the shipwright, then the bench.', ['ang-hear', 'upgrade'], { kind: 'gear', proof: 'THE HEAVY ROD' });
  A('ang-land', 4, 'Cast for the light', 'At night, a hard fight; lost, it is gone two days. Before the rod, coming close costs planking.', ['ang-rod'], { proof: 'G.fishing.boss' });
  A('ang-feast', 4, 'The feast', 'Towed home. Every harbour round Grander Bay eats, and the water fishes better.', ['ang-land'], { proof: 'function arrive', apart: 'CANON 2026-12-26: a tale of its own, about the fishermen; it opens nothing else' });
  A('kra-hear', 4, 'Black water', 'A diver at The Sai.', ['tavern'], { proof: 'A diver with rope burns' });
  A('kra-gear', 4, 'The kraken grapnel', 'Iron, rope and pitch, then the bench.', ['kra-hear', 'upgrade'], { kind: 'gear', proof: 'THE KRAKEN GRAPNEL' });
  A('kra-land', 4, 'Drop the grapnel', 'Its arms are thrown back one by one.', ['kra-gear'], { proof: 'armsFight' });
  A('kra-feast', 4, 'The feast at The Sai', 'The harbour and its neighbour eat.', ['kra-land'], { proof: 'function arrive', apart: 'CANON 2026-12-26: a tale of its own, about the fishermen; it opens nothing else' });
  A('sha-hear', 4, 'A tall fin', 'An old woman at Haven Calell.', ['tavern'], { proof: 'An old woman patching half a boat' });
  A('sha-gear', 4, 'The barrel harpoon', 'Hardwood, iron and rope, then the bench.', ['sha-hear', 'upgrade'], { kind: 'gear', proof: 'THE BARREL HARPOON' });
  A('sha-land', 4, 'Take up the harpoon', 'By day: lead the fin, fend it off.', ['sha-gear'], { proof: 'harpoonFight' });
  A('sha-feast', 4, 'The feast at Haven Calell', 'The Cays round about eat.', ['sha-land'], { proof: 'function arrive', apart: 'CANON 2026-12-26: a tale of its own, about the fishermen; it opens nothing else' });
  A('cra-hear', 4, 'A walking isle', 'A pot setter at Port Galia.', ['tavern'], { proof: 'A pot setter with a flattened pot' });
  A('cra-gear', 4, 'The great pot', 'Timber, iron and rope, then the bench.', ['cra-hear', 'upgrade'], { kind: 'gear', proof: 'THE GREAT POT' });
  A('cra-land', 4, 'Lower the pot', 'Hauled up in time with its swing.', ['cra-gear'], { proof: 'potFight' });
  A('cra-feast', 4, 'The feast at Port Galia', 'The Guild harbours round about eat.', ['cra-land'], { proof: 'function arrive', apart: 'CANON 2026-12-26: a tale of its own, about the fishermen; it opens nothing else' });
  return { parts: PARTS.map((p) => ({ ...p })), lanes, beats };
}

/** ways to join a loose storyline to the rest, using only what the game already shows. `by` is what the engine does if you take it. */
export const IDEAS = {
  widow: [
    { name: 'Make her last log a sign for "Who sat before you?"', why: 'It already says so: "She was ours all along." Reading it would count like the Name Wall does, and "Your Seat" gets one more way in.', by: { sign: 'wid3', q: 3, region: 'drowned' } },
    { name: 'Lead from her log to the wreck like the Gull', why: 'Both are "lower in the water". The log would put that wreck on the chart, so two loose ends become one short story.', by: { lead: 'wid3', to: 'w-gull', how: 'puts it on the chart', need: true, sign: 'w-gull', q: 3, region: 'drowned' } },
  ],
  toll: [{ name: 'Make the third page a sign for "Who counts?"', why: 'Our ship on every page ahead, in our own hand. It says the same thing as the Customs Pier ledger.', by: { sign: 'toll3', q: 1, region: 'crown' } }],
  quiet: [{ name: 'Make "We know" a sign for "What does a throw cost?"', why: 'They ask for the number and know it already. The game even stores the answer and never uses it.', by: { sign: 'qh2', q: 4, region: 'deep' } }],
  wrecks: [
    { name: 'Two wrecks become signs', why: 'The payship\'s coins of a year not come yet belong to "Who counts?"; the ship like the Gull belongs to "Who sat before you?". The rest stay scenery with gold.', by: { list: [{ sign: 'w-payship', q: 1, region: 'crown' }, { sign: 'w-gull', q: 3, region: 'drowned' }] } },
  ],
  fragments: [{ name: 'Count the pieces as one sign', why: 'Three pieces in the book would count once for "What does a throw cost?": the rhyme, the egg ledger and the carving all speak of counting.', by: { sign: 'frag', q: 4, region: 'free' } }],
  ghosts: [{ name: 'Put them down as standing alone', why: 'They are legends, not part of the mystery. Saying so once keeps them out of every later check.', by: { apart: 'ghost6', reason: 'the owner: legends of the sea, not part of the mystery' } }],
};
