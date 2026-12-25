// Coming home (owner, 2026-12-25). Chapters II to VI each end at Tama, once the paper there is read (no night needed), and each time one thing there is different. Nobody
// says so, Mara least of all, and every one of them could be ordinary:
//   1  a chair at the end of the pier, facing the sea
//   2  a mooring post with the Gull's name on it, in old paint
//   3  a house is gone; there is grass
//   4  they greet you as a stranger
//   5  one door is blue
// They stay. A thing changes only while the ship is out of sight of it. What is built is in tamathings.js; the last throw's colour
// (systems/hutmove.js) decides a detail of each. The paper lies ready on every homecoming, and reads a little worse each time (newspaper.js).
import { state } from '../core/state.js';
import { G, rt } from '../core/runtime.js';
import { HOMES, homesReached, morningAfter, worldDay, unlocked } from '../objectives.js';
import { isOpen } from '../gates.js';
import { setTama } from '../tamathings.js';
import { lifeOf } from '../harbourlife.js';
import { printPaper, thisWeeks } from '../newspaper.js';
import { sectorAt } from '../sectors.js';

export const TAMA = '0,-1', OUT_OF_SIGHT = 330;
export const STRANGER = { low: 'First time in Tama, Captain?', even: 'First time in Tama, Captain?', high: 'First time in Tama, Captain? You will like it here.' };

let shown = -1;
const homeGoal = () => { const g = G.objectives.current; return g && !G.objectives.pending && HOMES.includes(g.id) ? g : null; };
/** the copy kept for the Gull: the first when the market opens, a new one each time the story brings her home, and again if she left it lying and its week is over */
function keepPaper(d) {
  const st = state.story, n = homesReached(state), h = st.homeAt, g = homeGoal();
  if (!isOpen(state, 'tab', 'market') || !(st.paperHome == null || n > st.paperHome || (g && h && h.id === g.id && !h.read && !thisWeeks(state)))) return;
  st.paperHome = n;
  const fac = sectorAt(d.x, d.z, state.seed).faction;
  lifeOf(state).paper = Object.assign(printPaper(state, d, { dread: Math.min(rt.dread, 0.2), faction: fac.id, factionName: fac.name, frontOn: unlocked(state, 'passengers'), world: G.world, returns: n }), { left: true });
  if (rt.modal === 'harbour') G.renderHarbour();   // printed while she lies here: it is put down at once
}
function arrived(d) {
  const g = homeGoal(), st = state.story; if (!g || (st.homeAt && st.homeAt.id === g.id)) return;
  st.homeAt = { id: g.id, due: morningAfter(worldDay(state)) }; keepPaper(d);
  const p = thisWeeks(state); if (p && p.read) st.homeAt.read = 1;   // she had it open before Mara had finished
}
/** the paper lies open (ui/harbour.js): at Tama that ends the homecoming */
export function homeRead(d) { const h = state.story.homeAt; if (d.id === TAMA && h) h.read = 1; }
/** once a frame (main.js): the next change is made while nobody is there to see: out of sight of it, or asleep */
export function homeTick() {
  const st = state.story, want = homesReached(state), d = G.world.desc(0, -1); if (!d) return;
  if (rt.harbourIsl && rt.harbourIsl.desc.id === TAMA) arrived(d);   // she was tied up here already
  if ((st.tama || 0) !== want && (!rt.started || document.getElementById('fade').classList.contains('on') || Math.hypot(G.ship.pos.x - d.x, G.ship.pos.z - d.z) > OUT_OF_SIGHT)) {
    const T = st.tamaTone || (st.tamaTone = {});
    for (let k = (st.tama || 0) + 1; k <= want; k++) T[k] = st.tone || 'even';
    st.tama = want;
  }
  if (shown !== (st.tama || 0)) { const first = shown < 0; shown = st.tama || 0; setTama(shown, st.tamaTone); if (!first || shown) G.world.refresh((o) => o.id === TAMA); }
}
/** tying up at a harbour (systems/interact.js) */
export function homeDock(d) {
  if (d.id !== TAMA) return;
  arrived(d); keepPaper(d);
}
/** they do not know you: from the fourth homecoming to the fifth, whoever speaks at Tama says only this, once a day */
export function strangerAt(d) {
  const st = state.story; if (d.id !== TAMA || (st.tama || 0) !== 4 || st.strangerDay === state.dayN) return null;
  st.strangerDay = state.dayN;
  return { speaker: 'harbourmaster', text: STRANGER[(st.tamaTone || {})[4] || 'even'], story: true };
}
/** Mara says nothing at all at Tama once the door is blue, until morning */
export const maraSilent = () => { const h = state.story.homeAt; return (state.story.tama || 0) >= 5 && !!h && h.id === 'home6' && worldDay(state) < h.due; };
