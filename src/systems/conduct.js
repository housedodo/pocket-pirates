// Conduct: what the captain did, beside what the captain understood (owner, 2026-11-28: "instead of finding out questions and asking
// them in the end, what other way could one be judged at the table... think of Undertale"; then "she reads the book aloud"; the two new
// endings "should be added"). The clues still decide what the captain may understand at the Table; conduct is the second scale: the
// voyage's record of deeds, never shown as a number.
//   mercy  raiders let go when they struck, passengers carried, parcels and commissions delivered, patrons' and residents' stories seen
//          to the end, the family on the Patience helped, Haven Hesk brought back
//   harm   raiders run down after they struck, the Patience robbed, Haven Hesk lost, hands who walked off, the bright fish sold (salt)
// At the Table, before anything else, Mara reads the page aloud (READING). Conduct adds its own weight to the book's (table.js
// bookWeight), and at the two ends of the scale it opens an ending of its own:
//   THE CLEAN PAGE     no harm at all and a long record of mercy: she can close the book on it, and nobody throws
//   LOWER IN THE WATER heavy harm: she will not let you throw; she turns the book round to you
// On the way there harbours say what is said of you (pierWord), so the reckoning never comes out of nowhere. Full game only.
import { state } from '../core/state.js';
import { haven } from './foghaven.js';

const DEMO = () => typeof window !== 'undefined' && window.__BUILD === 'demo';
export const CLEAN_MERCY = 30, HEAVY_HARM = 20, HEAVY_HUNTED = 3, WEIGHT_PER = 12;   // tune by hand

export function record(st = state) {
  const s = st.stats || {}, D = (st.story && st.story.deeds) || {}, crews = (st.story && st.story.crews) || {}, beg = crews.beggars || {};
  const arcs = (st.life && st.life.arcs) || {}, residents = Object.values(arcs).filter((a) => a && a.done).length;
  let restored = false, lost = false; try { const h = haven(); restored = h.r >= 0.999; lost = h.stage === 'forsaken'; } catch (e) { /* no world yet */ }
  const salt = !!(st.story && st.story.marks && st.story.marks.salt);
  return {
    parcels: (s.deliveries || 0) + (s.commissions || 0), carried: s.passengers || 0, spared: D.spared || 0, hunted: D.hunted || 0,
    fought: Math.max(0, (s.sunk || 0) - (D.hunted || 0)), stories: (s.patrons || 0) + residents, helped: beg.helped || 0, robbed: beg.refused || 0,
    restored, lost, left: D.left || 0, salt,
  };
}
export function scores(st = state) {
  const r = record(st);
  const mercy = r.spared * 3 + r.carried + r.parcels * 0.5 + r.stories * 3 + r.helped * 3 + (r.restored ? 8 : 0);
  const harm = r.hunted * 4 + r.robbed * 5 + (r.lost ? 8 : 0) + r.left * 2 + (r.salt ? 3 : 0);
  return { mercy, harm, r };
}
/** table.js: conduct's own weight on the last throw (-2..2), added to the book's */
export function conductWeight(st = state) { if (DEMO()) return 0; const { mercy, harm } = scores(st); return Math.max(-2, Math.min(2, Math.round((mercy - harm) / WEIGHT_PER))); }
/** 'clean' | 'heavy' | null: an end of the scale */
export function extreme(st = state) {
  if (DEMO()) return null;
  const { mercy, harm, r } = scores(st);
  if (r.hunted >= HEAVY_HUNTED || harm >= HEAVY_HARM) return 'heavy';
  if (harm === 0 && mercy >= CLEAN_MERCY) return 'clean';
  return null;
}
const W = ['none', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten', 'eleven', 'twelve', 'thirteen', 'fourteen', 'fifteen', 'sixteen', 'seventeen', 'eighteen', 'nineteen', 'twenty'];
const say = (n) => (n <= 20 ? W[n] : String(n));
const cap = (t) => t.charAt(0).toUpperCase() + t.slice(1);
/** the page, as Mara reads it aloud at the Table (drafts for the writer) */
export function reading(st = state) {
  const { r } = scores(st), x = extreme(st), out = [];
  out.push(r.parcels ? `"Parcels: ${say(r.parcels)}.${r.parcels >= 10 ? ' She ran out of room and went on in the margin.' : ' Every one where it was going.'}"` : '"Parcels: the line is empty."');
  out.push(r.carried ? `"Carried: ${say(r.carried)}. ${r.carried === 1 ? 'Set down where they asked.' : 'Each one set down where they asked.'}"` : '"Nobody carried."');
  if (r.spared || r.hunted) out.push(r.hunted ? `"Ships that struck to us: ${say(r.spared + r.hunted)}. ${cap(say(r.hunted))} run down." Beside each of those, a small line, all the same length.` : `"Ships that struck to us: ${say(r.spared)}. Every one let go." There is nothing drawn beside them.`);
  if (r.fought) out.push(`"Ships that came at us and went down: ${say(r.fought)}."`);
  if (r.helped || r.robbed) out.push(r.robbed ? '"The family on the patched sloop: robbed." Mara stops, reads it again, and goes on.' : '"The family on the patched sloop: helped."');
  if (r.restored) out.push('"Haven Hesk: the lights back on."'); else if (r.lost) out.push('"Haven Hesk: a note under a lamp."');
  if (r.stories) out.push(`"Stories seen to the end, in other people's harbours: ${say(r.stories)}."`);
  if (r.left) out.push(`"Hands who walked down the gangplank: ${say(r.left)}."`);
  out.push(x === 'clean' ? '"The rest of the page is clean," Mara says. "She has not written anything else."' : x === 'heavy' ? '"There is more," Mara says, and does not read it.' : '"That is all of it, Captain."');
  return out;
}
/** systems/voyage.js voyageDock: now and then a harbour says what is said of you (after the first throw), once per harbour */
export function pierWord(d) {
  if (DEMO() || !d || !(state.hut && state.hut.rolls && state.hut.rolls.length) || Math.random() > 0.15) return null;
  const heard = state.story.pierWord || (state.story.pierWord = {}); if (heard[d.id]) return null;
  const { mercy, harm, r } = scores();
  let t = null;
  if (r.hunted >= 2) t = 'A docker looks at your guns, then at you. "You are the one who runs them down after they strike." He does not say it unkindly. He does not say anything else.';
  else if (r.robbed) t = 'Someone on the quay says the Patience came through, and what they said about a ship like yours. Nobody else joins in.';
  else if (r.carried >= 6) t = 'A woman with a bundle asks if you are the ferry captain. Everybody says you set people down where they ask.';
  else if (r.spared >= 2) t = 'An old salt nods at your flag. "They say you let them go when they strike. They say it in the Reef, too."';
  else if (mercy - harm >= 20) t = 'They know the Gull here before she ties up. Somebody has kept a place for you at the tavern.';
  if (t) heard[d.id] = state.dayN || 0;
  return t;
}
