// The man who came back from the Drowned (owner, 2026-12-29: "you help him towing his boat to the closest harbour. When you return
// there, there is an option to check in on him at the tavern. No one knows about him and wonders who you came with, since you arrived
// alone on that day"). Once a voyage. Out where the bright water ends, a boat with the orange flag; he names the harbour nearest to
// him. Tie up there, sail away, come back: ask after him at the tavern. Never explained, and nothing is paid: nobody saw him come in.
import { state } from '../core/state.js';
import { G, rt } from '../core/runtime.js';
import { voice, mara } from '../ui/tell.js';
import { nearby, bearingName } from '../jobs.js';
import { sectorAt } from '../sectors.js';
import { isOpen } from '../gates.js';
import { havenOpen } from './foghaven.js';
import { mendStage } from './rebuild.js';

const FROM = 0.3, TO = 0.5, AWAY = 90;   // the water he is met in (the line parts at tow.js TOW_DEEP), and how far off counts as having left
const R = () => state.story.returned || (state.story.returned = { stage: 0 });
let wait = 12;

/** the nearest harbour to him with a tavern that serves */
function harbourFor(x, z) {
  const list = nearby(G.world, x, z, 0, 1600, 'harbour').filter((o) => havenOpen(o.d, 'tavern') && !(o.d.services && !o.d.services.includes('tavern')) && mendStage('tavern', o.d) === 2);
  return list.length ? list.reduce((a, o) => (o.dist < a.dist ? o : a)).d : null;
}
function place(x, z) {
  const sector = sectorAt(x, z, G.traffic.seed), s = G.traffic.spawnAt('canoe', sector.faction.id, x, z, Math.atan2(-x, z), 'live', 0);
  s.special = 'distress'; s.returned = true; s.name = 'boat in distress'; s.roll = 0; s.hostile = false;
  s.flag.material = G.traffic.distressMat; s.flag.scale.setScalar(1.8);
  return s;
}
/** main.js, each frame of sailing */
export function returnedTick(dt) {
  const r = state.story.returned;
  if (r && r.stage === 1 && !r.left) { if (Math.hypot(G.ship.pos.x - r.x, G.ship.pos.z - r.z) > AWAY) r.left = true; return; }
  if ((r && r.stage) || !G.laterOK() || !isOpen(state, 'tab', 'tavern') || (wait -= dt) > 0) return;
  wait = 12;
  const d = rt.dread || 0;
  if (d < FROM || d > TO || G.traffic.tow || G.traffic.ships.some((s) => s.special === 'distress')) return;
  const n = Math.hypot(G.ship.pos.x, G.ship.pos.z) || 1;   // he lies further out than you are: he is on his way in
  const x = G.ship.pos.x + (G.ship.pos.x / n) * 130, z = G.ship.pos.z + (G.ship.pos.z / n) * 130;
  if (!G.world.nearest(x, z, 40)) place(x, z);
}
/** tow.js, as the line is passed */
export function returnedLine(sh) {
  const h = harbourFor(sh.x, sh.z); sh.bound = h && h.id;
  voice('The man in the boat', h ? `I have been a long way out, Captain. ${h.name} is closest, ${bearingName(h.x - sh.x, h.z - sh.z)} of here. Please.` : 'I have been a long way out, Captain. A line. Please.');
}
/** tow.js, on tying up with him astern: true when this is his harbour and he goes ashore */
export function returnedDock(d, sh) {
  if (sh.bound && sh.bound !== d.id) return false;
  Object.assign(R(), { stage: 1, id: d.id, x: Math.round(G.ship.pos.x), z: Math.round(G.ship.pos.z), left: false });
  setTimeout(() => voice('The man in the boat', 'This will do. Come and find me by the fire.'), 1200);
  return true;
}
/** ui/harbour.js, in the tavern */
export function returnedRows(d, icon) {
  const r = state.story.returned; if (!r || r.stage !== 1 || r.id !== d.id || !r.left) return '';
  return `<div class="sec">THE MAN YOU TOWED IN</div><div class="qrow letter"><div><b>${icon} He said by the fire.</b></div><button id="askReturned">Ask after him</button></div>`;
}
export function returnedBind(pane, redraw) {
  const b = pane.querySelector('#askReturned'); if (!b) return;
  b.addEventListener('click', () => {
    R().stage = 2; G.autosave();
    voice('innkeeper', 'A man? Nobody new has sat by that fire.');
    voice('innkeeper', 'You came in alone that day, Captain. I watched you tie up. One ship, nothing astern.');
    voice('innkeeper', 'Who did you think you came with?');
    setTimeout(() => mara('returnedMan'), 9000);
    redraw();
  });
}
/** test tools: 'meet' puts his boat off the bow; 'ask' makes this harbour the one you left him at */
export function returnedDev(what) {
  wait = 12;
  if (what === 'ask') { const q = rt.quay; if (!q) return false; state.story.returned = { stage: 1, id: q.id, x: 0, z: 0, left: true }; return true; }
  state.story.returned = { stage: 0 };
  const h = G.ship.heading; return !!place(G.ship.pos.x + Math.sin(h) * 45, G.ship.pos.z - Math.cos(h) * 45);
}
