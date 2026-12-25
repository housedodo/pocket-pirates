import { smoothstep } from './util.js';
import { asideOK } from './ui/dom.js';
import { regionSeen } from './clues.js';

/** a chapter's waters are read: the rumours a harbour gave for them (systems/asking.js) come off the chart */
const letterDone = (state, id) => { for (const r of Object.values(state.rumoured || {})) if (r.letter === id) r.found = true; };

// The first mate (Mara) and the starter goals. A short main chain teaches the game one verb at a time;
// side goals are optional and complete themselves whenever you happen to do them.
const HOME_ISLE = '1,-1'; // Hollow Cay Galen, the starter treasure isle

// The story runs in chapters. Each chapter is a few steps; a chapter opens new systems (UNLOCK) and pushes the
// fog wall back (GATES). Goals are nudges from Mara, never markers: no handholding.
export const CHAPTERS = [   // seven, by place (owner, 2026-12-25: "the Logbook: chapters by place", with a homecoming between them)
  { n: 'I', title: 'Fair Winds', act: 'Home Sound' },
  { n: 'II', title: 'Working Waters', act: 'The Shoals' },
  { n: 'III', title: 'Loose Talk', act: 'The Shoals' },
  { n: 'IV', title: 'What They Write Down', act: 'Crown waters and the Free Cays' },
  { n: 'V', title: 'What They Left', act: 'Lantern waters and the Reef' },
  { n: 'VI', title: 'The Quiet', act: 'The Drowned waters' },
  { n: 'VII', title: 'The Table', act: 'Past the last chart' },
];
/** how far from Tama the fog lets you sail, per chapter (OPEN_SEA: no wall). The chapter alone moves the fog (CANON 2026-12-25) */
export const OPEN_SEA = 9999;
export const GATES = [430, 820, 820, 1250, 1650, 1950, 9999];
/** the main goal a system opens with */
export const UNLOCK = { fish: 'dig', oars: 'calm', passengers: 'calm', crew: 'tavern', dice: 'tavern', haggle: 'tavern', cards: 'tavern', cannons: 'tavern' };

// ---- a chapter from the second to the sixth ends with a night at Tama. The goal is done the morning after the Gull ties up there, and the
// next chapter's fog wall stands from that morning. What is different at Tama is systems/homecoming.js. Nobody mentions it.
export const HOMES = ['home2', 'home3', 'home4', 'home5', 'home6'];
/** the throws at the hut, one a chapter from the third to the sixth (systems/hutmove.js) */
export const THROWS = ['hut', 'hut4', 'hut5', 'hut6'];
const DAWN = 0.25;
/** the first morning after world time T (days) */
export const morningAfter = (T) => Math.floor(T - DAWN) + 1 + DAWN;
export const worldDay = (state) => (state.dayN || 0) + (state.time || 0);
/** has the captain come home for this goal and slept on it? */
const homeSlept = (state, id) => { const h = state.story.homeAt; return !!h && h.id === id && worldDay(state) >= h.due; };
const homeIn = (state, id) => { const h = state.story.homeAt; return !!h && h.id === id; };
const home = (id, ch, intro) => ({
  id, ch, title: 'Home', reward: 0, text: (c) => (homeIn(c.state, id) ? 'Stay the night. The paper is in.' : 'Bring the Gull home to Tama, and stay the night.'),
  intro, outro: [], hints: ['Tama, Captain. A bed at the tavern, or a night on deck off the pier. Then we see what the morning is like.'],
  check: (c) => homeSlept(c.state, id), tab: 'market', mark: ['readPaper'],
});
const hutDone = (state, n) => ((state.story.huts || 0) >= n);
const throwAgain = (id, ch, n, intro) => ({
  id, ch, title: 'Listen', reward: 0, where: (state) => (state.story.hutKnown ? 'Look at the chart' : 'Taverns, bottles, the dark'),
  text: (c) => (c.state.story.hutKnown ? 'It is on the chart. Go and see.' : 'Keep an ear open.'),
  intro, outro: [], hints: ['Somebody always says something, in the taverns. Or a bottle does.', 'Look at the chart, Captain. Look again tomorrow.'],
  check: (c) => hutDone(c.state, n), onStart: (c) => { c.state.story.listenDay = c.state.dayN || 0; }, onDone: (c) => { c.state.story.huts = Math.max(c.state.story.huts || 0, n); },
});
const both = (state, rs) => rs.filter((r) => regionSeen(state, r)).length;

export const MAIN_GOALS = [
  {
    id: 'sail', ch: 0, title: 'Find your sea legs', reward: 12,
    where: 'Open water off Tama',   // the slip's second line when the goal has no single place
    text: 'Steer with A and D, set the sails with W and S. Sail about 100 units.',
    // told one line at a time, each when the player has done the last thing (see onbTick in main.js)
    intro: ['Morning, Captain! I am Mara, your first mate, and this is the Merry Gull. She is small, but she is ours.',
      'There she goes. A and D steer her, and the wind does the rest.',
      'That ring is the wind. Gold means she sails well, red means she crawls. The little triangle is our bow.'],
    outro: ['Good. Beam and downwind is fast; straight into the wind is slow.'],
    hints: ['Hold W to let the sails out, then A or D to turn.', 'Turn until the little triangle sits on a gold part of the wind ring: that is where she runs fast.'],
    check: (c) => c.state.stats.dist >= 100,   // done on the distance (it used to wait for Mara, and the ship sailed on into the fog wall)
  },
  {
    id: 'harbour', ch: 0, title: 'Make landfall', reward: 12,
    text: 'Bring her back to Tama\'s pier and press E.',
    intro: ['Nicely done. Now bring her back to Tama\'s pier and press E. The harbourmaster was waving at us.'],
    outro: (c) => (c.state.story.letterP1 === 'taken' ? [] : ['Old Perrin left something for you with the harbourmaster.']),
    hints: ['Tama is the island with the lighthouse and the long wooden pier.', 'Sail right up to the end of the pier, then press E.'],
    check: (c) => c.state.stats.harbours >= 1,
    onDone: (c) => { c.state.story.letterP1 = c.state.story.letterP1 || 'wait'; },   // Perrin's riddle waits at the Tama board as a letter; the player takes it
  },
  {
    id: 'dig', ch: 0, title: 'Follow the riddle', reward: 36,
    text: 'Perrin\'s riddle is in your orders (M). Find the right shore of Hollow Cay Galen and dig.',
    // if the letter is already taken and read, she does not tell the player to fetch it
    intro: (c) => (c.state.story.letterP1 === 'taken' ? ['Now to find the shore that riddle means. Press E there: we drop anchor and dig.']
      : ['Perrin left you a letter with the harbourmaster: take it at the Board sign in Tama.', 'Then find the shore its riddle means and press E there: we drop anchor and dig.']),
    outro: ['Ha! Treasure! A captain with gold in the hold is a captain with options.'],
    hints: ['Take Perrin\'s letter at the Tama Board sign first (the little letter icon). The riddle is then in your orders (M). Sunrise is east, sunset is west.', 'On the right shore, dig squares (click, or arrows and E): darker, wetter sand means the chest is close. The sand slides back with every dig, and two stones break the shovel.'],
    check: (c) => c.state.dug.has(HOME_ISLE),
    tab: 'board', mark: ['takeLetter'],
  },
  {
    id: 'upgrade', ch: 0, title: 'Make her better', reward: 18,
    where: 'Any harbour, at the Shipwright sign',   // the slip's second line when the goal has no single place
    text: 'Build a part with a shipwright.',
    intro: ['That is a good haul. A shipwright could build us better sails with it, if we bring what they are made of.'],
    outro: ['You can feel the difference already.'],
    hints: ['Any harbour has a shipwright. Sails want wool and coir rope: shear the sheep on a green isle, buy rope at the Tama market.'],
    check: (c) => ['sails', 'lantern', 'hull'].some((k) => c.state.upgrades[k] > 0),
    tab: 'wright', mark: ['buy'],   // tutorial: the harbour sign and the button to press are marked (later goals never are)
  },
  {
    id: 'calm', ch: 1, title: 'Dead calm', reward: 24,
    where: 'Right here: the oars, then a line',   // the slip's second line when the goal has no single place
    text: 'The wind has died. Put the oars out (G) and row, then catch a fish (stop, then C).',
    intro: ['Not a breath of wind. Press G for the oars, then W to row us a little way.',
      'Then stop and press C to fish. The rest you will see on the line.'],
    outro: ['Dinner AND exercise. A full day\'s work for a captain.', 'And listen: there is the wind again. Sails up, Captain.'],
    hints: ['Press G to put the oars out, then hold W to row. G again puts them away.', 'Stop the ship (S), press C, then C again to cast (a short cast is easier). When it bites, press C or Space; then strike (C / Space) each time the needle is on a green mark. Three misses and it is gone.'],
    check: (c) => (c.state.stats.rowed || 0) >= ((c.state.story.cal0 || {}).r || 0) + 50 && c.state.stats.fish >= ((c.state.story.cal0 || {}).f || 0) + 1,
    onStart: (c) => { c.state.story.cal0 = { r: c.state.stats.rowed || 0, f: c.state.stats.fish }; if (c.forceCalm) c.forceCalm(420); },
    onDone: (c) => { if (c.forceCalm) c.forceCalm(0); },   // the wind picks up again
  },
  {
    id: 'tack', ch: 1, title: 'Beat to windward', reward: 24,
    where: 'Wherever the wind is against you',   // the slip's second line when the goal has no single place
    text: 'Make headway into the wind by zig-zagging: keep the little triangle on the gold part of the wind ring, and turn across the wind every so often.',
    intro: ['The wind is back, straight in our teeth. A ship can still go upwind if she zig-zags.',
      'Keep the little triangle on the gold edge of the wind ring, then swing across to the other side.'],
    outro: ['There it is. Upwind at last, and not a drop of rowing. Perrin would call that sailing.'],
    hints: ['Dead into the wind she barely moves. Keep the triangle on the gold part of the ring, about 45 degrees off the wind.', 'Turn across the wind (A and D) after a little while, and keep going the same way overall.'],
    check: (c) => (c.state.stats.upwind || 0) >= ((c.state.story.up0 || 0) + 60),
    count: (c) => [Math.round((c.state.stats.upwind || 0) - (c.state.story.up0 || 0)), 60],
    onStart: (c) => { c.state.story.up0 = c.state.stats.upwind || 0; },
  },
  {
    id: 'job', ch: 1, title: 'Earn your keep', reward: 30,
    where: 'Take a delivery from a harbour Board and deliver it',   // the slip's second line when the goal has no single place
    text: 'Take a delivery from a harbour board and bring it where it belongs.',
    intro: ['Harbours pay well for deliveries. Take one from a Board and bring it where it belongs.'],
    outro: ['Reputation matters out here. Harbours remember you.'],
    hints: ['The board in a harbour menu has deliveries. Dock at the other harbour and deliver from the top of its board.'],
    check: (c) => c.state.stats.deliveries >= 1,
    tab: 'board', mark: ['jobAccept', 'doDeliver'],
  },
  {
    id: 'passenger', ch: 1, title: 'Passage', reward: 24,
    where: 'A harbour Board: someone wants passage',   // the slip's second line when the goal has no single place
    text: 'Take a passenger from a harbour board and bring them to where they are bound.',
    intro: ['Some folk pay for passage, and they talk. Take one from a Board and see them to their stop.'],
    outro: ['Good company, and paid for it. Do not tell the cargo.'],
    hints: ['Open the Board sign in a harbour. A passenger is offered there now and then. Drop them off at their harbour.'],
    check: (c) => (c.state.stats.passengers || 0) >= 1,
  },
  {
    id: 'chart', ch: 1, title: 'Chart the sea', reward: 24,
    where: 'Islands you have not sailed up to',   // the slip's second line when the goal has no single place
    text: 'Chart 8 islands by sailing close to them.',
    intro: ['Let us fill in the chart. Sail close to islands and they go on the map (M).'],
    outro: ['A fine start to a map. Perrin would be proud. Probably. Nobody has seen him smile.'],
    hints: ['Islands are charted when you sail close to them. The empty stretches are worth crossing.'],
    check: (c) => Object.keys(c.state.discovered).length >= 8,
    count: (c) => [Object.keys(c.state.discovered).length, 8],
  },
  {
    id: 'tavern', ch: 1, title: 'Meet the locals', reward: 18,
    where: 'Any harbour, at the Tavern sign',   // the slip's second line when the goal has no single place
    text: 'In a harbour, open the Tavern sign and sit down for a game of dice.',
    intro: ['Somebody in a tavern always wants to play dice, Captain. It would do us good.'],
    outro: ['Good. Even the dice in there are friendly. Mostly.'],
    hints: ['Dock at any harbour and open the Tavern sign (3). Dice cost 10 gold a game.'],
    check: (c) => (c.state.stats.pig || 0) >= 1,
    tab: 'tavern', mark: ['playPig'],
  },
  {
    id: 'perrin', ch: 1, title: 'A note from Perrin', reward: 12,
    text: 'Perrin has sent word to Harbour Tama. A letter waits at the Board.',
    intro: ['Word from Tama: the harbourmaster is keeping another letter for us. Perrin again, I bet.'],
    outro: [],
    hints: ['Dock at Harbour Tama. A letter icon on the Board sign means something is waiting for you.'],
    check: (c) => !!c.state.story.perrinNote,
  },
  {
    id: 'checkchart', ch: 1, title: 'Carry his letter', reward: 36,   // (the id is kept from "Check his chart": old saves and the goal order, RULES 30)
    where: "The harbour in Perrin's note (Ship's book)",   // the slip's second line when the goal has no single place
    text: (c) => { const k = c.state.story.check; return !k ? 'Read Perrin\'s note in your log.' : k.letter ? `Carry Perrin's sealed letter to the harbourmaster at ${k.name}, ${k.dir} of Tama.` : `Perrin wants to know if ${k.name}, ${k.dir} of Tama, has ${k.detail}. Go and look.`; },
    intro: (c) => (c.state.story.noteLine === 'done' ? ['A sealed letter, Captain. Dock at the harbour he names and it goes ashore.'] : ['He wants a letter carried. His note is in the Ship\'s book.']),
    outro: (c) => (c.state.story.check && c.state.story.check.letter ? ['He read it twice and burned it, Captain. What does Perrin write about the weather?'] : ['He was right. About everything. Captain... nobody has ever charted that island. Nobody.']),
    hints: ['Perrin\'s note in the Ship\'s book says where, and roughly which way from Tama. Dock there and the letter goes ashore.'],
    check: (c) => { const k = c.state.story.check; if (!k) return false; if (k.letter) return !!k.handed; return Math.hypot(c.ship.pos.x - k.x, c.ship.pos.z - k.z) < k.r + 40 && c.ship.speed < 3; },   // (an old save may still be checking the island)
  },
  home('home2', 1, ['That will do for one stretch, Captain. Home. One night in a bed that does not move.']),
  {
    id: 'riddle2', ch: 2, title: 'Riddle me this', reward: 30,
    where: 'Any isle with a stone arch',   // the slip's second line when the goal has no single place
    text: 'Find another treasure isle. Study the arch (E), then dig the shore its riddle describes.',
    intro: ['Every treasure isle has an arch. Study it with E and it tells you where the chest sleeps.'],
    outro: ['Two chests! Perrin would be insufferable.'],
    hints: ['Treasure isles show a stone arch on the chart. Press E at its shore to read it, then read the riddle in the log.', 'Sunrise is east, sunset is west.'],
    check: (c) => (c.state.stats.solved || 0) >= 2,
  },
  {
    id: 'bottles', ch: 2, title: 'What the sea says', reward: 18,
    where: 'Open sea: sail into the bottles',   // the slip's second line when the goal has no single place
    text: 'Bottles drift out here. Read what they say.',
    intro: ['There are more bottles in the water out here than there used to be. Somebody has a lot to say.'],
    outro: ['They all mention the same thing. A hut. Who writes about a hut?'],
    hints: ['Bottles bob on the open sea. Sail into them.'],
    check: (c) => c.state.stats.bottles >= (c.state.story.b0 || 0) + 2,
    count: (c) => [c.state.stats.bottles - (c.state.story.b0 || 0), 2],
    onStart: (c) => { c.state.story.b0 = c.state.stats.bottles; },
  },
  {
    id: 'gossip', ch: 2, title: 'Ask around', reward: 18,
    where: 'Any harbour but Tama',   // the slip's second line when the goal has no single place
    text: 'Somebody in a tavern must know about the hut.',
    intro: ['Harbours hear everything. Somebody at a tavern will know.'],
    outro: [],
    hints: ['Go into the tavern of any harbour except Tama. Sailors talk.'],
    check: (c) => !!c.state.story.hutKnown,
    tab: 'tavern', mark: [],
  },
  {
    id: 'hut', ch: 2, title: 'Find the hut', reward: 0,
    where: 'Look at the chart',   // the slip's second line when the goal has no single place
    text: 'Find the dark hut.',
    intro: ['I would rather not go there. But you are the captain.'],
    outro: [],
    hints: ['Look at the chart. Was it always there?'],
    check: (c) => hutDone(c.state, 1),
    onDone: (c) => { c.state.story.huts = Math.max(c.state.story.huts || 0, 1); },
  },
  home('home3', 2, ['Take us home, Captain. Please.']),
  // ---- chapters IV to VII (owner, 2026-12-25). Perrin's five letters are gone: the regions are asked for by the chapter. Two waters
  // are read in either order; one read early counts (clues.js regionSeen). Nothing says what is there.
  {
    id: 'writes', ch: 3, title: 'What they write down', reward: 50, regions: ['crown', 'free'],
    where: 'Crown waters and the Free Cays, whichever you like first',
    text: 'The Crown writes everything down. The Free Cays write nothing down, and remember it all. Ask in both.',
    intro: ['The Crown writes everything down. The Cays only sing it. One of them ought to know something, Captain.', 'You choose which way we go first.'],
    outro: [],
    hints: ['Tie up in those waters and ask around. Somebody will name a place.', 'The chart shows whose waters we are in. The Cays wake after dark.', 'Some of it is where only a small boat goes. The shipwrights sell boats.'],
    check: (c) => both(c.state, ['crown', 'free']) >= 2, count: (c) => [both(c.state, ['crown', 'free']), 2],
    onDone: (c) => letterDone(c.state, 'writes'),
  },
  throwAgain('hut4', 3, 2, ['It has gone quiet, Captain. I do not mean the wind.']),
  home('home4', 3, ['I could do with Tama. The same pier, the same bread.']),
  {
    id: 'left', ch: 4, title: 'What they left', reward: 50, regions: ['lantern', 'reef'],
    where: 'Lantern waters and the Reef, whichever you like first',
    text: 'The Guild leaves its lamps burning. The Reef leaves its wrecks lying. Go and see what for.',
    intro: ['Lamps to one side, wrecks to the other. Everybody out here leaves something behind.', 'You choose, Captain.'],
    outro: [],
    hints: ['Tie up in those waters and ask around. Somebody will name a place.', 'The Reef yards sell a bell that goes deeper. The Guild fits a boat with a lamp of its own.', 'The chart shows whose waters we are in.'],
    check: (c) => both(c.state, ['lantern', 'reef']) >= 2, count: (c) => [both(c.state, ['lantern', 'reef']), 2],
    onDone: (c) => letterDone(c.state, 'left'),
  },
  {
    id: 'lens', ch: 4, title: 'A better light', reward: 30, where: 'Any harbour, at the Shipwright sign',
    text: 'Have the lens lantern built.',
    intro: ['It is getting dark early out here. I would like more lantern than we have.'],
    outro: ['That is better. I can see the bow. I can see all of us.'],
    hints: ['Glass comes from the Guild harbours, brass from the Crown, pitch from the mangroves or the Reef.'],
    check: (c) => (c.state.upgrades.lantern || 0) >= 2,
  },
  throwAgain('hut5', 4, 3, ['Nobody has said a word about it for days. Have you noticed?']),
  home('home5', 4, ['Home for a night. They will be glad to see us.']),
  {
    id: 'street', ch: 5, title: 'The quiet', reward: 50, regions: ['drowned'],
    where: 'The Drowned waters',
    text: (c) => (regionSeen(c.state, 'drowned') ? 'Mara has gone quiet. Sail on a while.' : 'The Drowned waters. Streets, and doors. Look when the sea is low.'),
    intro: ['The Drowned waters, then. I do not want to go. I am telling you so that somebody knows.'],
    outro: [],
    hints: ['When the sea draws back, round a new moon or a full one.', 'Tie up there and ask around. The dark wants a bell with a lamp in it: the Reef yards.', 'It is all right, Captain. Just sail.'],
    check: (c) => regionSeen(c.state, 'drowned') && (c.state.story.maraMem || 0) >= 3,
    onDone: (c) => letterDone(c.state, 'street'),
  },
  {
    id: 'strong', ch: 5, title: 'Fit for the far side', reward: 40, where: 'Any harbour, at the Shipwright sign',
    text: 'Have the best hull or the best sails built.',
    intro: ['She will want more ship than this, for what is left of the chart.'],
    outro: ['She is as good as she is going to be. So are we.'],
    hints: ['The best hull wants hardwood from the far jungle isles. The best sails want silk, from a Crown harbour that is thriving.'],
    check: (c) => (c.state.upgrades.hull || 0) >= 3 || (c.state.upgrades.sails || 0) >= 3,
  },
  throwAgain('hut6', 5, 4, ['Do you hear it? No. That is what I mean.']),
  { ...home('home6', 5, ['Home, Captain.']), onDone: (c) => { c.state.story.last = 1; } },
  {
    id: 'table', ch: 6, title: 'The table', reward: 0, where: 'Past the last chart',
    text: 'There is a table by the water. A chair has been pulled out.',
    intro: ['I know where we are going. You do not have to say it.'],
    outro: [],
    hints: ['North, and east of north. As far as there is.'],
    check: (c) => !!(c.state.story.ending || c.state.story.over),
  },
];
/** a goal that is a count shows how far along it is, next to its name: " (3/8)" */
export const goalCount = (g, c) => { if (!g.count) return ''; const [have, need] = g.count(c); return ` <b>(${Math.min(have, need)}/${need})</b>`; };
export const goalText = (g, c) => (typeof g.text === 'function' ? g.text(c) : g.text);
/** a main goal's place in the chain, by its id (throws on a typo, so a renamed goal fails loudly instead of opening at 0) */
let GOAL_IDX = null;
export function goalIdx(id) {
  if (!GOAL_IDX) GOAL_IDX = Object.fromEntries(MAIN_GOALS.map((g, i) => [g.id, i]));
  const i = GOAL_IDX[id]; if (i === undefined) throw new Error('goalIdx ' + id);
  return i;
}
/** has the chain reached this goal (it is the current goal, or already done)? The one way to ask "how far along" outside this file */
export const goalReached = (state, id) => ((state.goals && state.goals.i) || 0) >= goalIdx(id);
export const chapterOf = (state) => { const g = MAIN_GOALS[state.goals.i]; return g ? g.ch : CHAPTERS.length - 1; };
export const unlocked = (state, key) => goalReached(state, UNLOCK[key]);
/** How far the sea is open. The chapter alone moves the fog (CANON 2026-12-25; before, the ship's parts and three read regions held the
 *  outer walls: those are goals inside the chapters now). Two things only ever widen it: what an older save had already opened
 *  (`story.wall`, core/state.js), and a way found through the 1650 wall (`story.crossed`, systems/passes.js). It never closes again. */
export const gateRadius = (state) => {
  const st = state.story; if (st.free) return Infinity;
  const R = Math.max(GATES[Math.min(GATES.length - 1, chapterOf(state))], st.wall || 0, st.crossed ? 1950 : 0);
  return R >= OPEN_SEA ? Infinity : R;
};
/** how many homecomings the story has come to: the changes at Tama (systems/homecoming.js) and the paper (newspaper.js) */
export const homesReached = (state) => HOMES.filter((id) => goalReached(state, id)).length;

export const SIDE_GOALS = [
  { id: 'fish', title: 'Dinner at sea', reward: 15, text: 'Press C to cast a line. Under way, the anchor goes down first.', check: (c) => c.state.stats.fish >= 1 },
  { id: 'hail', title: 'Say hello', reward: 12, text: 'Sail close to a passing ship. Not every ship will want to talk.', check: (c) => c.state.stats.hails >= 1 },
  { id: 'bottle', title: 'Message received', reward: 15, text: 'Pick up a message in a bottle by sailing into it.', check: (c) => c.state.stats.bottles >= 1 },
  { id: 'paint', title: 'A touch of style', reward: 12, text: 'Fit something you found at a shipyard: paint, sails, a pennant, a figurehead. Finds turn up in chests and wrecks.', check: (c) => c.state.stats.cosmetics >= 1 },
  { id: 'fruit', title: 'Fresh from the tree', reward: 12, text: 'Press E near a jungle or sandbar isle to pick its fruit.', check: (c) => c.state.stats.fruitPicked >= 1 },
  { id: 'dolphin', title: 'Friends of the sea', reward: 12, text: 'Spot a pod of dolphins.', check: (c) => c.state.stats.dolphins >= 1 },
  // optional since the hut was moved forward: they were main goals of chapter IV
  { id: 'errand', title: 'Odd jobs', reward: 24, text: 'Take a commission from a harbour board (fish, fruit, crates...) and hand it in.', check: (c) => (c.state.stats.commissions || 0) >= 1 },
  { id: 'salvage', title: 'Salvage rights', reward: 24, text: 'Find a half-sunk wreck in open water and salvage it (E).', check: (c) => (c.state.stats.wrecks || 0) >= 1 },
  { id: 'raider', title: 'Show them your stern', reward: 36, text: 'Raiders sail the Reef waters. Get away from one: hold close to the wind, go dark at night, run for a harbour or buy them off.', check: (c) => (c.state.stats.escaped || 0) >= 1 },
];

// one-off remarks the mate makes when things happen
// Mara, now and then on a quiet stretch once the sea starts to feel off: cheerful, a little wrong
export const MUSINGS = [
  'Do you hear that? No? Good. Me neither.',
  'Back home we never whistled on deck. I forget why. Probably nothing.',
  'I counted the waves once. Got to a very big number and then I lost count. Or it did.',
  'Funny how the horizon never gets any closer, isn\'t it? Not funny ha-ha.',
  'The bell back home rang twice every hour. Nobody knew why. Nobody minded.',
  'If anyone asks, you have always been the captain. Seems like the sort of thing people ask out here.',
  'The water is the right colour today. I checked.',
  'Somebody has been coiling the ropes while we sleep. Nicely, too.',
  'I keep thinking we passed that rock before. Different rock. Same thought.',
  'The gulls have stopped following us. Gulls know things. Or they are lazy.',
  'Remember when the sea was loud? I miss it a little.',
  'If I start humming, tell me. I do not always notice.',
];
export const REMARKS = {
  dusk: ['The sun is going. Lighthouses only light at dusk, so keep one in sight if you can.'],
  rain: ['Rain. Good for the water barrels, bad for the view.'],
  storm: ['That sky looks angry. Maybe find a harbour, Captain.'],
  fog: ['Fog. Sail slowly, and keep your eyes open.'],
  thickfog: ['I cannot trust the compass in this. Keep a lighthouse in sight, and I will ring the bell.'],
  calm: ['Not a breath of wind. Press G for the oars, Captain. I will steer. You row.'],
  tack: ['Into the wind she crawls. Zig-zag, Captain: keep the little triangle on the gold part of the wind ring, and turn across every so often.'],
  gate: ['That fog is like a wall, Captain. Whatever is out there can wait for us.'],
  belt: ['The water is running white over the shoals, Captain. Not now. We wait for the sea to draw back.'],
  coral: ['Coral! Where the water breaks white there is rock under it. It was not there yesterday.'],
  crew: ['A new hand! They do not talk much. Neither do you. You will get along.'],
  oars: ['Oars out! W to pull, S to back water, G to put them away again.'],
  redsky: ['Red sky tonight... my gran said that means a blow is coming.'],
  broadside: ['Turn into the waves, Captain! Or take the sail in. She cannot take them side-on.'],
  stormpay: ['Delivered in a storm? They will pay extra for that. People are nicer when they are wet.'],
  raider: ['Raiders, off the bow! Reef Brotherhood. Outrun them, pay them, or fight.'],
  lowhp: ['We are taking on water, Captain! Harbours repair us for free.'],
  noammo: ['We are out of cannonballs. Any harbour sells more.'],
  stage2: ['Is it just me, or has it gone very quiet out here?'],
  stage3: ['The gulls are watching us. I mean really watching us. Please tell me I am imagining it.'],
  stage4: ['I keep hearing something humming under the keel. Do you hear it?'],
  stage5: ['Captain... how long have we been sailing? I cannot remember the name of my own village.'],
  stage5b: ['Captain... how long have we been sailing? I can see my own street. I wish I could not, out here.'],   // once her village has come back to her (table.js)
  darkfish: ['That one looked back at me. Throw it in the sack.'],
  sight_volcano: ['Smoke on the horizon! Either a volcano or a very big breakfast.'],
  sight_atoll: ['Look at that water inside the ring. I could swim there all day.'],
  sight_mangrove: ['Mangroves. Mind the roots, Captain, they grab keels.'],
  sight_harbour: ['A village! Fresh bread, gossip and somewhere to sleep.'],
  rested: ['Morning, Captain! Fresh bread, fresh wind. The hull is patched, too.'],
  riddle: ['Every treasure isle has an arch with an inscription. Study it with E and it will tell you where the chest sleeps.'],
};

export class Mate {
  constructor() {
    this.el = document.getElementById('mate');
    this.txt = document.getElementById('matetxt');
    this.face = document.getElementById('mateface');
    this.more = document.getElementById('matemore');
    this.queue = []; this.cur = null; this.shown = 0; this.acc = 0; this.wait = -1; this.pause = 0; this.pin = false;
    this.history = [];
    this.hush = null;   // () => true while chatter must hold its tongue (main.js eventQuiet: the hut, the diver, 30 s either side)
    this.onBlip = null;   // (dark, guest) a soft voice blip every few letters (main.js plugs in audio.blip)
    this.el.addEventListener('pointerdown', () => this.skip());
  }
  say(text, dark = false, who = null) { if (this.only && text !== this.only) return; if (document.body.classList.contains('mobile')) text = text.replace(/ \([A-Z]\)/g, ''); this.queue.push({ text, dark, who }); }   // only: one line may still be said (Your Seat's pan); on a phone, no keyboard letters
  get busy() { return !!this.cur || this.queue.length > 0; }
  /** a remark nobody needs: only when she is free, not hushed, and the quota and the dread allow (ui/dom.js asideOK) */
  aside(text, dark = false, who = null) { if (this.busy || (this.hush && this.hush()) || !asideOK()) return false; this.say(text, dark, who); return true; }
  /** click / Enter: finish typing, or move on to the next line */
  skip() {
    if (!this.cur) return;
    if (this.shown < this.cur.text.length) { this.shown = this.cur.text.length; this.render(); this.wait = this.holdTime(); }
    else this.wait = 0;
  }
  holdTime() { return 3.2 + this.cur.text.length * 0.065; }   // time to read it before the next line (slow on purpose)
  render() {
    this.txt.textContent = this.cur.text.slice(0, this.shown);
    this.more.style.visibility = this.shown >= this.cur.text.length ? 'visible' : 'hidden';
  }
  update(dt) {
    if (!this.cur && this.queue.length) {
      if (this.pause > 0) { this.pause -= dt; return; }   // a breath between lines
      this.cur = this.queue.shift(); this.shown = 0; this.acc = 0; this.wait = -1;
      this.history.push(this.cur.text); if (this.history.length > 14) this.history.shift();
      this.el.classList.toggle('dark', this.cur.dark);
      this.el.classList.toggle('guest', !!this.cur.who);
      document.getElementById('mateName').textContent = this.cur.who || 'Mara, first mate';
      this.el.style.display = 'flex'; this.render(); document.body.classList.add('mate-on'); document.documentElement.style.setProperty('--mateH', this.el.offsetHeight + 'px');
    }
    if (!this.cur) return;
    const len = this.cur.text.length;
    if (this.shown < len) {
      this.acc += dt;
      for (;;) {
        const prev = this.cur.text[Math.max(0, this.shown - 1)];
        const delay = ',;:'.includes(prev) ? 0.16 : '.!?'.includes(prev) ? 0.34 : 0.032;
        if (this.acc < delay || this.shown >= len) break;
        this.acc -= delay; this.shown++;
        const ch = this.cur.text[this.shown - 1];
        if (this.onBlip && this.shown % 3 === 1 && /[A-Za-z0-9]/.test(ch)) this.onBlip(this.cur.dark, !!this.cur.who);
      }
      this.render();
      // Undertale-style: the portrait bobs and tilts while she talks, a little jolt on each few letters
      const k = Math.floor(this.shown / 3) % 2;
      this.face.style.transform = k ? 'rotate(-10deg) translateY(-3px) scale(1.06)' : 'rotate(9deg) translateY(1px) scale(0.98)';
      if (this.shown >= len) this.wait = this.holdTime();
    } else {
      this.face.style.transform = '';
      this.wait -= dt;
      if (this.wait <= 0) { this.cur = null; this.pause = 1.4; if (!this.queue.length && !this.pin) { this.el.style.display = 'none'; document.body.classList.remove('mate-on'); } }
    }
  }
}

export class Objectives {
  constructor(deps) {
    this.d = deps; // { state, world, ship, toast, giveMap }
    this.mate = new Mate();
    this.timer = 0;
    this.hintI = 0;
    this.pending = null;   // next goal whose intro has not been told yet
    this.gap = 0;
    this.stall = 0;        // seconds without progress: Mara nudges after a while
  }
  get state() { return this.d.state; }
  get current() { return MAIN_GOALS[this.state.goals.i] || null; }

  start() {
    const g = this.state.goals;
    if (g.started) return;
    g.started = true;
    this.mate.say(MAIN_GOALS[0].intro[0]);   // the rest comes as the player does each thing; no chapter card for the very first goal
  }
  chapterCard(i) { const ch = CHAPTERS[i]; if (ch && this.d.chapterCard) this.d.chapterCard(ch); }

  say(text, dark) { this.mate.say(text, dark); }

  remark(key, dread = 0) {
    // until the tutorial is well under way Mara only speaks about the quest in hand: the remarks tied to a goal's mechanic come through, the rest wait
    const MECH = ['riddle', 'crew', 'raider', 'noammo', 'notarget', 'lowhp', 'broadside', 'stormpay', 'gate'];
    if (this.d.quiet && this.d.quiet()) return;
    if (this.mate.hush && this.mate.hush()) return;   // kept for later, not lost
    if (this.d.later && !this.d.later() && !MECH.includes(key)) return;
    if (this.mate.busy || this.pending) return;   // never pile a remark onto a line she is still saying, nor in front of the next quest
    const h = this.state.hints;
    if (h[key] || !REMARKS[key]) return;
    h[key] = true;
    for (const l of REMARKS[key]) this.mate.say(l, dread > 0.6);
  }

  askHint(dread) {
    const g = this.current;
    this.stall = 0;
    if (!g) { this.mate.say('That is everything we set out to do, Captain. The harbours still talk, if we ask. Deliveries, errands and treasure are all still there.'); return; }
    this.mate.say(g.hints[this.hintI++ % g.hints.length], dread > 0.6);
  }

  complete(goal, side, next = null) {
    this.d.state.gold += goal.reward;
    if (side) this.d.done(goal);
    else if (this.d.questCue) this.d.questCue(goal, next);   // main goals get the big banner instead of a toast
    else this.d.done(goal);
    if (side) this.state.goals.side[goal.id] = true;
  }

  update(dt, dread) {
    this.mate.update(dt);
    // the next goal is announced a moment after Mara has finished talking
    if (this.pending) {
      if (!this.mate.busy) {
        this.gap -= dt;
        if (this.gap <= 0) {
          const next = this.pending; this.pending = null;
          let done = false; try { done = next.check(this.d); } catch (e) { /* not checkable yet */ }
          if (done) { this.timer = 0; return; }   // already done (bought the sails before she could suggest it): no intro, it completes at once
          const card = this.newCh; if (this.newCh) { this.newCh = false; this.chapterCard(next.ch); }
          if (this.d.questNew) this.d.questNew(next, !card);   // the NEW QUEST card comes with her words
          for (const l of (typeof next.intro === 'function' ? next.intro(this.d) : next.intro)) this.mate.say(l, dread > 0.6);
        }
      }
      return;
    }
    this.stall += dt;
    if (this.stall > 240 && !this.mate.busy && !(this.mate.hush && this.mate.hush()) && this.current && this.state.goals.started) this.askHint(dread);   // stuck: a gentle nudge
    this.timer -= dt;
    if (this.timer > 0) return;
    this.timer = 0.5;
    const c = this.d, g = this.state.goals;
    const cur = this.current;
    if (cur && !(cur.waitMate && this.mate.busy) && cur.check(c)) {
      const following = MAIN_GOALS[g.i + 1] || null;
      this.complete(cur, false, following);
      for (const l of (typeof cur.outro === 'function' ? cur.outro(c) : cur.outro || [])) this.mate.say(l, dread > 0.6);
      if (cur.onDone) cur.onDone(c);
      g.i++; this.hintI = 0; this.stall = 0;
      const next = this.current;
      if (next) { this.pending = next; this.gap = g.i < goalIdx('passenger') ? 8 : 5;   // early goals come slowly: time to take it in
         this.newCh = next.ch !== cur.ch; if (next.onStart) next.onStart(this.d); }
      if (this.d.onStep) this.d.onStep(cur, next);
    }
    if (!this.d.later || this.d.later()) for (const s of SIDE_GOALS) if (!g.side[s.id] && s.check(c)) this.complete(s, true);   // optional goals wait until the tutorial is well under way
  }
}
