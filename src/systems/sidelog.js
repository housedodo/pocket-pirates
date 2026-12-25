// "Other people's business" (owner, 2026-12-25): the side stories in the captain's log, apart from the voyage. A story is listed only once
// it has been met, never before, so nothing nags. Orders shows what is under way (sideOpen), the Ship's book what became of it (sideBook).
// The lines are drafts for the owner.
import { state } from '../core/state.js';
import { storyOn } from '../stories.js';
import { ARCS, afterOf } from '../harbourlife.js';
import { haven, havenHome } from './foghaven.js';

const HESK = { abandoned: 'An empty harbour in the fog. Hesper asks for food, and for people who would stay.', flicker: 'A few lamps lit. More food, more people.', stirring: 'Children on the quay again. More people, and a roof for each.', bustling: 'The harbour lives. Hesper has works in mind.' };
const WIDOW = ['', 'Captain Vosk hunts a ship like the Gull, only lower in the water.', 'She came again. "Not you. Never you."', 'Her ship was adrift. "She was ours all along," says the last line of her log.'];
const PATIENCE = ['The family on the patched sloop asked for help.', 'They wrote our name down.', "They marked the husband's boat on the chart.", 'There is a light in the stilt hut on the Sandbar Cays.'];

/** every side story met so far: { id, name, text, done } (the residents under way are listed by harbourlife.js promises) */
export function sideStories() {
  const st = state.story, out = [], crews = st.crews || {};
  if (storyOn('hesk') && st.fogh && st.fogh.met) { const h = haven(), gone = !!st.fogh.gone, home = !gone && havenHome(); out.push({ id: 'hesk', name: 'Haven Hesk', text: gone ? 'Dark. A note under a lamp.' : home ? 'A home port in the fog.' : HESK[h.stage] || HESK.abandoned, done: gone || home }); }
  const b = crews.beggars; if (storyOn('patience') && b && (b.helped || b.refused)) { const n = Math.min(3, b.helped || 0); out.push({ id: 'patience', name: 'The Patience', text: PATIENCE[n], done: n >= 3 }); }
  const w = crews.wolves; if (storyOn('widow') && w && w.beat > 0) out.push({ id: 'widow', name: 'The Red Widow', text: WIDOW[Math.min(3, w.beat)], done: w.beat >= 3 });
  return out;
}
export const sideOpen = () => sideStories().filter((s) => !s.done);
/** the Ship's book: all of them, and the residents whose story is over */
export function partSide(h3, ent) {
  const res = storyOn('residents') ? Object.values((state.life && state.life.arcs) || {}).filter((a) => a && a.done && ARCS[a.arc]).map((a) => ({ name: `${ARCS[a.arc].who}, ${a.homeName}`, text: afterOf(a), done: true })) : [];
  const all = [...sideStories(), ...res]; if (!all.length) return null;
  return [h3("Other people's business") + all.map((s) => ent(s.name, s.text, '', s.done ? 'done' : '')).join(''), () => {}];
}
