// The voyage's state: one object, built from the save (or fresh) when the game loads. Everything the game remembers between
// sessions lives here; main.js saveNow() writes it back. Mutate its fields; never replace the object itself.
import { params, saved } from './config.js';
import { DEFAULT_CUSTOM } from '../customize.js';
import { installPixelUI } from '../pixelui.js';
import { bindSeats } from '../seats.js';
import { LANDMARKS, LM_BEFORE, forcedCells } from '../landmarks.js';
import { REFUND } from '../upgrades.js';
import { regionsSeen } from '../clues.js';

installPixelUI();   // the pixel-UI textures and icons (CSS); kept here so it runs before the state, as it always has
export const state = {
  seed: parseInt(params.get('seed') || (saved && saved.seed) || '1337', 10),
  gold: (saved && saved.gold) || 0,
  dug: new Set((saved && saved.dug) || []),
  discovered: (saved && saved.discovered) || {},
  loot: (saved && saved.loot) || [],
  upgrades: Object.assign({ sails: 0, lantern: 0, hull: 0, bell: 0, boat: 0 }, (saved && saved.upgrades) || {}),
  time: params.has('time') ? parseFloat(params.get('time')) : (saved && saved.time != null ? saved.time : 0.33),
  windT: (saved && saved.windT) || 0,
  collected: new Set((saved && saved.collected) || []),
  notes: (saved && saved.notes) || [],
  board: (saved && saved.board) || { pos: {}, ties: [], note: '', guess: [] },
  halves: (saved && saved.halves) || {},   // arches that hold only half a riddle: isle id -> the isle with the other half
  frags: (saved && saved.frags) || {},
  rumoured: (saved && saved.rumoured) || {},
  rep: (saved && saved.rep) || {},
  serial: (saved && saved.serial) || {},
  sectorsSeen: (saved && saved.sectorsSeen) || [],
  buffs: (saved && saved.buffs) || { speed: 0, dig: 0 },
  quests: (saved && saved.quests) || [],
  fruit: (saved && saved.fruit) || {},
  harvest: (saved && saved.harvest) || {},
  dayN: (saved && saved.dayN) || 0,
  greet: (saved && saved.greet) || { day: {} },
  charts: (saved && saved.charts) || {},
  stats: Object.assign({ dolphins: 0, whales: 0, fruitPicked: 0, dist: 0, harbours: 0, deliveries: 0, fish: 0, wrecks: 0, bottles: 0, sunk: 0, hails: 0, solved: 0, treasures: 0, cosmetics: 0 }, (saved && saved.stats) || {}),
  hp: saved && saved.hp != null ? saved.hp : 100,
  ammo: saved && saved.ammo != null ? saved.ammo : 8,
  oil: saved && saved.oil != null ? saved.oil : 100,   // lamp oil (oil.js)
  sailsTorn: !!(saved && saved.sailsTorn),   // a gale tore the mainsail: two thirds speed until patched
  patchKits: saved && saved.patchKits != null ? saved.patchKits : 1,   // sail patch kits in the hold (one to start with)
  custom: Object.assign({}, DEFAULT_CUSTOM, (saved && saved.custom) || {}),
  owned: new Set((saved && saved.owned) || []),
  riddles: (saved && saved.riddles) || {},
  attempts: (saved && saved.attempts) || {},
  catch: (saved && saved.catch) || [],
  fishLog: (saved && saved.fishLog) || {},
  fishHeard: (saved && saved.fishHeard) || {},   // species whose habitat a fisher has described
  fishAsk: (saved && saved.fishAsk) || {},       // harbour id -> the day you last asked there
  goals: Object.assign({ i: 0, side: {}, started: false }, (saved && saved.goals) || { v: 5 }),   // v: which goal list `i` counts in (the migrations below)
  story: (saved && saved.story) || {},              // chapter flags: b0, hutKnown, hutNod, demoEnd, free
  hints: (saved && saved.hints) || {},
  hut: (saved && saved.hut) || null,
  passenger: (saved && saved.passenger) || null,
  crew: ((saved && saved.crew) || []).filter((c) => c.permanent),   // nobody is hired any more (owner, 2026-12-24); only the thread's grey passenger (thread_mods.js)
  cardsSeen: (saved && saved.cardsSeen) || [],
  haggle: (saved && saved.haggle) || null,   // someone paying for passage
  tracked: (saved && saved.tracked) || null,       // the one errand shown on the tracker and wind meter: 'passenger' | quest id          // the dark hut storyline: every throw is remembered
  life: (saved && saved.life) || null,   // harbour life: residents, dishes, local games, gossip, fragments (harbourlife.js)
  pos: (saved && saved.pos) || { x: 0, z: 0, h: 0 },
};
// two endings were cut (owner, 2026-12-24): a save that ended with one of them stands before the Table again, with the voyage open
if (state.story.over === 'heavy') delete state.story.over;
if (state.story.ending && (state.story.ending.id === 'clean' || state.story.ending.id === 'heavy')) delete state.story.ending;
// three more are no endings any more (owner, 2026-12-25, stories.js): the Table is open again, and nothing they left behind goes on
if (state.story.ending && ['sleep', 'dreams', 'leave'].includes(state.story.ending.id)) { delete state.story.ending; delete state.story.over; delete state.story.unseen; }
// state.story is a free bag of flags (RULES 31). Its containers get their empty shape here, in one place; a plain flag that is
// absent means "not yet" and stays absent until it happens. (`threads` is left out: threads.js sets it.)
const STORY_SHAPE = { lampsOut: {}, seen: {}, lm: {}, secrets: {}, marks: {}, keeps: [], lost: {}, relit: {}, lanes: {}, lh: {}, caves: {}, pets: {}, placeSet: {}, tp: {}, uiSeen: {}, pins: [], notyet: {}, chest: [], tales: {}, drownedKept: [], rhythm: {}, supper: {}, gearAt: {}, named: {}, ghosts: {}, unc: {}, bearings: [], wonders: {} };
for (const [k, v] of Object.entries(STORY_SHAPE)) if (state.story[k] == null) state.story[k] = Array.isArray(v) ? [] : {};
for (const n of state.notes) if (n.w === undefined) n.w = '';   // notes from before the book kept their water (item 3): "Earlier"

// lists that grow with every day at sea are kept to their newest entries when the voyage is saved (task R8); each limit is far above
// what the interface shows (the log shows the last few loot and jobs; letters echo into one entry with a count)
const KEEP = { notes: 400, loot: 120, catch: 200 };
/** trim the growing lists in place before a save: the newest stay. Day-keyed hints ('front:<day>') older than yesterday go. */
export function trimState() {
  for (const [k, n] of Object.entries(KEEP)) if (state[k].length > n) state[k].splice(0, state[k].length - n);
  for (const k of Object.keys(state.hints)) { const m = /^front:(\d+)$/.exec(k); if (m && +m[1] < state.dayN - 1) delete state.hints[k]; }
}
if (params.has('x')) state.pos = { x: +params.get('x'), z: +params.get('z') || 0, h: +params.get('h') || 0 };
// D3 (2026-11-18): five clue places moved to their own region's water (landmarks.js LM_BEFORE). An old save's chart follows them
// (the charts change); islands now under their open water leave the chart, and an errand to a harbour that is gone is dropped.
if (!state.story.lmMoved) {
  const now = forcedCells(), was = forcedCells(true), gone = new Set(Object.keys(now).filter((k) => !(k in was) || (was[k] && (!now[k] || now[k].lm !== was[k].lm))));
  const moved = [];   // [book, key, entry]: a moved place's chart entry, taken out and put back at its new cell after the clearing
  for (const l of LANDMARKS) { const o = LM_BEFORE[l.lm]; if (!o) continue;
    for (const book of [state.discovered, state.rumoured]) for (const [k, e] of Object.entries(book)) if (e && e.name === l.name && e.x === o.x && e.z === o.z) {
      delete book[k]; moved.push([book, k === o.key ? l.key : k, { ...e, x: l.x, z: l.z }]); }
  }
  for (const k of gone) { delete state.discovered[k]; delete state.rumoured[k]; }
  for (const [book, k, e] of moved) book[k] = e;
  for (const f of ['passenger']) { const e = state[f]; if (e && (gone.has(e.toId) || gone.has(e.fromId))) state[f] = null; }
  state.story.lmMoved = 1;
}
if (!state.goals.v) { if (state.goals.i > 15) state.goals.i--; state.goals.v = 2; }
if (state.goals.v < 3) { const i = state.goals.i; state.goals.i = i - (i > 12 ? 1 : 0) - (i > 13 ? 1 : 0) - (i > 15 ? 1 : 0); state.goals.v = 3; }   // saves from before Odd jobs (12), Salvage rights (13) and the raider (15) became optional side goals   // saves from before "A bed for the night" (goal 15) was dropped: it made you wait for 17:00
// v4 (2026-12-25): seven chapters, homecomings, no letters after the hut. The old places in the chain, by number, to the same goals in the
// new one (objectives.js MAIN_GOALS); a save past the first throw comes home to Tama first, and what it had read already counts at once.
// The sea it had open stays open (story.wall).
if (state.goals.v < 4) {
  const i = state.goals.i, st = state.story, up = state.upgrades, thrown = !!(state.hut && state.hut.rolls && state.hut.rolls.length);
  if (saved && i > 0) {
    const G3 = [430, 430, 430, 430, 820, 820, 820, 820, 820, 1250, 1250, 1250, 1250, 1650, 1650, 1650];   // how far each goal's chapter reached
    st.wall = thrown || i > 15 ? 1650 : G3[i];
    if (thrown && (st.crossed || ((up.lantern || 0) >= 2 && ((up.hull || 0) >= 3 || (up.sails || 0) >= 3)))) st.wall = regionsSeen(state) >= 3 ? 9999 : 1950;
  }
  state.goals.i = st.ending ? 30 : thrown || i > 15 ? 17 : i > 11 ? i + 1 : i;
  if (thrown || i > 15) { st.huts = 1; st.hutKnown = false; st.hutAt = 1; for (const k of ['hutNod', 'hutFramed', 'hutMusicDone', 'hutEntered']) delete st[k]; if (st.ending) st.last = 1; }
  for (const r of Object.values(state.rumoured)) if (r && /^perrin_/.test(r.letter || '')) r.found = true;
  state.goals.v = 4;
}
// v5 (2026-12-25): no delivery (6), no letter from Perrin (10, 11), no second riddle (13)
if (state.goals.v < 5) {
  const i = state.goals.i; if (i === 13) state.story.b0 = state.stats.bottles;
  state.goals.i = i - (i > 6 ? 1 : 0) - (i > 10 ? 1 : 0) - (i > 11 ? 1 : 0) - (i > 13 ? 1 : 0); state.goals.v = 5;
  for (const k of ['perrinNote', 'letterP2', 'noteLine', 'check', 'lineAhead', 'lineStruck']) delete state.story[k];
  if (state.tracked === 'job') state.tracked = null;
  if (state.story.tabMark === 'journal') state.story.tabMark = null;
}
// sails, lantern and hull are all that is built now (owner, 2026-12-24): what was paid for the rest comes back to the purse, once
for (const [id, cost] of Object.entries(REFUND)) { for (let i = 0; i < (state.upgrades[id] || 0); i++) state.gold += cost[i] || 0; delete state.upgrades[id]; }
bindSeats(state);   // the six (seats.js)
