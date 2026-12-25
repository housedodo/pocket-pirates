// Hearing of the hut (owner, 2026-11-19, T2: "add more gossips, bottles etc so there are multiple sources to hear about it").
// Before, only one fisher on a pier, and only while the "Ask around" goal was open, could tell the captain where the hut is. Now,
// once the bottles have started talking (the `bottles` goal reached; the chapter fog still decides how far the ship can go, T1),
// the word can come from any of these, whichever the captain meets first:
//   - a voice on the pier of any harbour but Tama: certain while "Ask around" is open, now and then before it (PIER_P);
//   - a bottle at sea, once the bottles goal is done and the hut is still unknown;
//   - a passenger, now and then (PASSENGER_P).
// Each tells the way (a bearing, never a number), and the hut goes on the chart as before (revealHut). Told once for each throw:
// the first source wins and the others fall silent; from chapter IV on it is told again, and it stands elsewhere (systems/hutmove.js). The lines are drafts for the writer (docs/WRITER_TODO.txt 4.7). RULES 6: they make the hut known,
// so they may name it; none says "she" or a number.
import { state } from '../core/state.js';
import { G } from '../core/runtime.js';
import { bearingName } from '../jobs.js';
import { goalReached } from '../objectives.js';
import { revealHut } from './storybeats.js';
import { hearable } from './hutmove.js';
import { mara } from '../ui/tell.js';

export const PIER_P = 0.35;       // a voice on the pier says it before "Ask around" is open
export const PASSENGER_P = 0.12;  // a passenger's line is this one

const PIER = [
  { speaker: 'fisher', text: (w) => `The black hut? Out past the ${w} water. There is a table, they say.` },
  { speaker: 'netmender', text: (w) => `Everybody asks about the black hut, sooner or later. It is ${w} of here.` },
  { speaker: 'oldsalt', text: (w) => `There is a hut out ${w}. Black boards. Somebody always home. We row round it.` },
  { speaker: 'innkeeper', text: (w) => `Out ${w} there is a hut with a light in it. Nobody built it, that I know of.` },
];

// from the second time on it has moved, and nobody finds that strange
const PIER_AGAIN = [
  { speaker: 'fisher', text: (w) => `The black hut is ${w} of here now. It was somewhere else, I think. I have stopped thinking about it.` },
  { speaker: 'netmender', text: (w) => `We had a bare rock out ${w}. Yesterday there was a light on it.` },
  { speaker: 'oldsalt', text: (w) => `Out ${w}. Black boards. My father rowed round it there, he says. He never said so before.` },
  { speaker: 'innkeeper', text: (w) => `Somebody was asking for you. No, I did not see who. They pointed ${w}.` },
];
const BOTTLE_AGAIN = [
  (w) => `It has moved. It is ${w} of Tama now. It was always ${w} of Tama. - R.`,
  (w) => `${w.charAt(0).toUpperCase() + w.slice(1)} of Tama. I went back to where it was and there was only the ground. - R.`,
  (w) => `Do not look for it. ${w.charAt(0).toUpperCase() + w.slice(1)} of Tama. You see, I could not help it either. - R.`,
];
const again = () => (state.story.huts || 0) > 0;

/** may the word be heard now? */
export const hutHearable = hearable;
const wayFrom = (x, z) => bearingName(G.world.hutDesc.x - x, G.world.hutDesc.z - z);
/** it is known now, and from now on it stands there (systems/hutmove.js). how: 'pier' | 'bottle' | 'passenger' | 'music' | 'chart' */
export function told(how) {
  state.story.hutKnown = true; state.story.hutHeard = how; revealHut();
  if (how === 'music' && !G.objectives.mate.busy) mara('hutMusic');
}

/** docking at harbour d (not Tama): a pier voice that tells the way, or null. `sure` while the story waits for it. */
export function pierWord(d, sure) {
  if (d.id === '0,-1' || !hutHearable() || (!sure && Math.random() >= PIER_P)) return null;
  const L = again() ? PIER_AGAIN : PIER, p = L[Math.abs((d.seed | 0) + state.dayN) % L.length], w = wayFrom(d.x, d.z);
  told('pier');
  return { speaker: p.speaker, text: p.text(w), dark: true, story: true };
}
/** would a bottle carry the way now? */
export const bottleDue = () => hutHearable() && goalReached(state, 'gossip');
/** a bottle picked up at sea: its note when it carries the way, or null (the bottles goal itself keeps its own three notes) */
export function bottleWord() {
  if (!bottleDue()) return null;
  const n = state.story.huts || 0, w = wayFrom(0, 0); told('bottle');
  return n ? BOTTLE_AGAIN[(n - 1) % BOTTLE_AGAIN.length](w) : `The hut is ${w} of Tama, past where the water goes dark. Black boards, one window lit. Do not knock twice. - R.`;
}
/** a passenger's line that tells the way, or null */
export function passengerWord(x, z) {
  if (!hutHearable() || Math.random() >= PASSENGER_P) return null;
  const w = wayFrom(x, z); told('passenger');
  return again() ? `Not that way, if you please. ${w.charAt(0).toUpperCase() + w.slice(1)}. There is a hut there today.` : `I will not go near the black hut, before you ask. It is ${w} of here. I am only saying so you do not go by accident.`;
}
