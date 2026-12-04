// What a dug chest holds besides coin (owner, 2026-12-04: "make the treasures more interesting than just money... all of them a
// possibility, so it is not too impactful but adds flavour"). Most chests are still coin alone; about two in five also hold ONE of:
//   chart   a scrap of chart: a wreck goes on the chart as a rumour
//   goods   a crate of something a harbour will buy, put in the hold (or sold on the spot when the hold is full)
//   part    a patch kit or a sound plank for the hull
//   page    a page from somebody's log, into Orders' notes
//   curio   a keepsake into the sea chest (chest.js): kept, or sold at a harbour
//   cache   lamp oil or shot
//   oddity  (deep dread only) a remnant nobody will buy; chest.js says so in its own words
// Nothing here moves a stat by much (RULES 1, 8, 9): one find per chest, short words, no explaining.
import { state } from './core/state.js';
import { CHEST, chestAdd } from './chest.js';
import { GOODS, cargo, carried, room, sellPrice } from './systems/trade.js';
import { fixedWrecks, revealWreck } from './systems/wrecks.js';
import { oilCap } from './oil.js';
import { driftFind } from './systems/drift.js';   // what the sea left on this beach (2026-12-04)

export const FIND_CHANCE = 0.4;
const DEMO = () => typeof window !== 'undefined' && window.__BUILD === 'demo';

// keepsakes for the sea chest: all remnants (sold for a little, or kept)
const CURIOS = {
  dig_button: { name: 'A pewter button', text: 'Off a captain\'s coat, by the weight of it. The anchor on it is worn nearly flat.', value: 14, sell: 'Pewter. Somebody\'s good coat. I will give you a little.' },
  dig_spoon: { name: 'A bent spoon', text: 'A ship\'s spoon, with a G scratched in the bowl. It was bent on purpose.', value: 6, sell: 'A spoon. I have a drawer of them.' },
  dig_comb: { name: 'A shell comb', text: 'Three teeth gone. It still smells of somebody\'s hair oil.', value: 10, sell: 'A comb. Pretty. Somebody will miss it.' },
  dig_compass: { name: 'A broken compass', text: 'The needle points at the sea whichever way it is held. The sea is not where north is.', value: 18, sell: 'A compass that points at the water. That is no use to anyone, Captain. I will take it anyway.' },
  dig_coin: { name: 'A one-sided coin', text: 'Worn smooth on the back. It sits on its edge when you stand it up.', value: 9, sell: 'A coin with no back. It will pass in a dark tavern.' },
  dig_flute: { name: 'A reed whistle', text: 'Three holes. It plays one note, and the note is slightly flat.', value: 7, sell: 'A whistle. Somebody will pay a penny to stop a child blowing it.' },
  dig_ring: { name: 'A signet ring', text: 'The seal is filled with wax and sand. Under the wax, a gull.', value: 22, sell: 'A signet. I will not ask whose.' },
  dig_dice: { name: 'A bone die', text: 'It rolls a three, and a three, and a three. It is only a die.', value: 4, sell: 'A die. I would not play with it.' },
};
// things nobody will buy (only in deep dread)
const ODDITIES = {
  dig_jar: { name: 'A sealed jar', text: 'Sealed with wax and string. Something in it turns when you turn the jar away.', value: 0, refuse: 'Not in my shop, Captain. Put it back.' },
  dig_teeth: { name: 'A string of teeth', text: 'Every one of them is worn flat on the same side.', value: 0, refuse: 'No. Please, no.' },
  dig_map: { name: 'A map of this beach', text: 'Drawn in a careful hand. There is a hole on it for every one you dug, and one more.', value: 0, refuse: 'I will not look at that, Captain.' },
};
for (const [id, c] of Object.entries(CURIOS)) CHEST[id] = { kind: 'remnant', ...c };
for (const [id, c] of Object.entries(ODDITIES)) CHEST[id] = { kind: 'remnant', ...c };

const PAGES = [
  'A log page, stiff with salt: "Day 9. Fair wind. Cook has begun naming the biscuits."',
  'A log page: "Buried it above the tideline. If the sea takes it back, the sea earned it."',
  'A log page: "Marked the spot with a gull\'s feather. By morning there were forty."',
  'A log page: "Paid the crew in rum and promises. They took the rum."',
  'A log page: "Dug most of an afternoon. Found the chest, and a very small crab, who would not leave."',
  'A log page: "If you are reading this you dug in the right place. Mind the stones."',
];
const PAGES_DARK = [
  'A log page, brown at the edge: "We buried it deep so it would stay buried. It was already warm."',
  'A log page: "Counted the holes we dug. One more than we remember."',
  'A log page: "The tide did not come in at all today. We dug until dark anyway."',
  'A log page: "We dug where the gulls were quiet."',
  'A log page: "We filled the hole in. Somebody has opened it again."',
];
const CRATES = ['cloth', 'coir', 'rum', 'glass', 'salt', 'silver', 'tobacco', 'linen', 'candles', 'powder'];
const pick = (a) => a[Math.floor(Math.random() * a.length)];
const notYet = (ids) => ids.filter((id) => !(state.story.chest || []).some((x) => x.id === id));

/** one find for the chest on island `d` (or null: coin alone). Nothing is changed until `.apply()`. */
export function rollFind({ world, d, region, dark, first, force }) {   // force: the dev panel asks for one kind (chart, goods, part, page, curio, oddity, cache)
  if (!force && (first || DEMO() || Math.random() >= FIND_CHANCE)) return null;
  const kinds = [];
  const wreck = world ? fixedWrecks(world).filter((w) => !state.rumoured['wreck:' + w.id] && !(state.collected && state.collected.has && state.collected.has('fw:' + w.id)) && w.id !== 'husband' && w.id !== 'gull')
    .sort((a, b) => Math.hypot(a.x - d.x, a.z - d.z) - Math.hypot(b.x - d.x, b.z - d.z))[0] : null;
  if (wreck) kinds.push(['chart', 2]);
  kinds.push(['goods', 2], ['part', 1.5], ['page', 1.5], ['cache', 1]);
  if (notYet(Object.keys(CURIOS)).length) kinds.push(['curio', 1.5]);
  const left = !force && driftFind(world, d); if (left) kinds.push(['drift', 6]);   // washed up on this beach
  if (dark && notYet(Object.keys(ODDITIES)).length) kinds.push(['oddity', 4]);   // the deeper, the stranger what is down there
  let r = Math.random() * kinds.reduce((a, [, w]) => a + w, 0), kind = 'goods';
  for (const [k, w] of kinds) { r -= w; if (r <= 0) { kind = k; break; } }

  if (force) kind = force === 'chart' && !wreck ? 'goods' : force;
  if (kind === 'drift') return left;
  if (kind === 'chart') {
    return { kind, icon: 'chart', name: 'A scrap of chart', say: `It marks ${wreck.name}.`, apply: () => { revealWreck(world, wreck.id, 'a scrap of chart'); return `A scrap of chart: ${wreck.name} is marked on yours now.`; } };
  }
  if (kind === 'goods') {
    const g = pick(CRATES), G = GOODS[g];
    return { kind, icon: 'goods', name: `A crate of ${G.one}`, say: 'Packed in straw. Still dry.', apply: () => {
      if (carried() < room()) { cargo()[g] = (cargo()[g] || 0) + 1; return `A crate of ${G.one} goes in the hold.`; }
      const p = sellPrice(region, g); state.gold += p; return `The hold is full. The crate of ${G.one} is sold on the beach (+${p} gold).`;
    } };
  }
  if (kind === 'part') {
    if (Math.random() < 0.5) return { kind, icon: 'part', name: 'A patch kit', say: 'Needle, palm, and good thread.', apply: () => { state.patchKits = (state.patchKits || 0) + 1; return 'A sail patch kit goes in the locker.'; } };
    return { kind, icon: 'plank', name: 'A seasoned plank', say: 'Oak, dry as a bone. It will mend something.', apply: () => { state.hp = Math.min(100, state.hp + 20); return 'The crew fits the plank. The hull is a little stronger.'; } };
  }
  if (kind === 'page') {
    const text = pick(dark ? PAGES_DARK : PAGES);
    return { kind, icon: 'page', name: 'A page from a log', say: 'Folded small, under the coins.', dark, apply: () => { state.notes.push({ text, dark: !!dark, w: '' }); return 'A log page is put with your notes.'; } };
  }
  if (kind === 'curio') {
    const left = notYet(Object.keys(CURIOS)), id = pick(left.length ? left : Object.keys(CURIOS));
    return { kind, icon: 'curio', name: CHEST[id].name, say: 'Wrapped in a rag at the bottom.', apply: () => { chestAdd(id, 'a buried chest'); return ''; } };
  }
  if (kind === 'oddity') {
    const left = notYet(Object.keys(ODDITIES)), id = pick(left.length ? left : Object.keys(ODDITIES));
    return { kind, icon: 'jar', name: CHEST[id].name, say: 'It was not in the riddle.', dark: true, apply: () => { chestAdd(id, 'a buried chest'); return ''; } };
  }
  // cache
  if (Math.random() < 0.5) return { kind, icon: 'cache', name: 'A flask of lamp oil', say: 'Waxed shut.', apply: () => { state.oil = Math.min(oilCap(state.upgrades), state.oil + 30); return 'The lamp is topped up.'; } };
  return { kind, icon: 'shot', name: 'A bag of shot', say: 'Round and heavy, a little rusty.', apply: () => { state.ammo += 4; return '+4 cannonballs.'; } };
}
