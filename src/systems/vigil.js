// The Lantern sea (owner, 2026-12-27): the vigil and the watched water. Lamps stay lit for the lost. Come into a Guild harbour at night
// with yours dark and nobody there deals with you before morning (oil is still sold). Sail dark in Guild water and a boat of theirs
// comes alongside: a fee that rises every time, your lamp lit, and oil enough for the nearest harbour, no more.
// The customs that cannot be broken (no whistling, the drowned are not named) are only said (customs.js).
// Save: state.story.shut = { [harbourId]: dayN + time it opens again }, state.story.watched = how many times they have come.
import { G, rt } from '../core/runtime.js';
import { state } from '../core/state.js';
import { waterAtPos, storyR } from '../layout.js';
import { nowD, CAYS_WAKE_FOR } from '../regions.js';
import { oilCap, oilRate } from '../oil.js';
import { nearby } from '../jobs.js';
import { shipSays } from '../ui/hailbubble.js';
import { mara, coins } from '../ui/tell.js';
import { tod } from '../daynight.js';
import { angleDiff } from '../util.js';

export const MORNING = 7 / 24;      // when a shut harbour deals with you again
export const DARK_GRACE = 12;       // seconds dark before they come (long enough to look for a far light, or to light up)
export const DARK_AGAIN = 45;       // ...and after they have been, before they will come again
export const FEE = 15;              // gold, more by this much every time
export const WATCH_EDGE = 1400;     // story radius: past the Guild's last light the water is anyone's (no watch there)
export const watchFee = (n) => FEE * (n + 1);

const night = () => tod.night > 0.5;

// ---- the harbour
/** docking (quaytalk.js dockQuiet): come in dark, and the harbour is shut to you till morning */
export function vigilArrive(d) {
  if (d.region !== 'lantern' || d.fogHaven || rt.backDoor === d.id || !rt.lampOut || !night()) return;
  if (CAYS_WAKE_FOR.includes(G.objectives.current && G.objectives.current.id)) return;   // the story never waits on it
  const t = nowD(state);
  (state.story.shut || (state.story.shut = {}))[d.id] = Math.floor(t - MORNING) + 1 + MORNING;
}
export const shunned = (d) => !!(state.story.shut && state.story.shut[d.id] > nowD(state));
export const SHUT_SAY = { speaker: 'lamplighter', text: 'You came in dark. Nobody here will deal with you before morning.' };
/** ui/harbour.js: in a shut harbour only the words are left, and the oil at the market */
export function shutPane(pane, tab) {
  for (const n of [...pane.children]) {
    const oil = tab === 'market' && (n.querySelector('#buyOil') || (n.classList.contains('sec') && n.textContent === 'LAMP OIL'));
    if (!oil && !n.classList.contains('hbtalk')) n.remove();
  }
}

// ---- the watch
let darkT = 0, rest = 0, boat = null, coming = 0;
const gone = (s) => !s || s.sinking || !G.traffic.ships.includes(s);
function nearestHarbour(x, z) {
  const list = nearby(G.world, x, z, 0, 1600, 'harbour').sort((a, b) => a.dist - b.dist);
  return list.length ? list[0].d : null;
}
/** oil for the sail to `d` with the lamp at the double burn of the open dark, and a little over */
function oilFor(d, ship) {
  const secs = Math.hypot(d.x - ship.pos.x, d.z - ship.pos.z) / 8, rate = oilRate({ night: 1, dread: rt.dread, lantern: (state.upgrades && state.upgrades.lantern) || 0 }) * 2;
  return Math.min(oilCap(state.upgrades), Math.ceil(secs * rate + 5));
}
function send(ship) {
  for (let k = 0; k < 8; k++) {
    const a = ship.heading + Math.PI + k * 0.8, x = ship.pos.x + Math.sin(a) * 90, z = ship.pos.z - Math.cos(a) * 90;
    if (G.world.nearest(x, z, 20)) continue;
    boat = G.traffic.spawnAt('schooner', 'lantern', x, z, Math.atan2(ship.pos.x - x, -(ship.pos.z - z)), 'live', 9);
    boat.special = 'watch'; boat.name = 'The Guild watch'; boat.hostile = false; coming = 0;
    return;
  }
}
function settle(ship) {
  const n = state.story.watched || 0, fee = watchFee(n), paid = Math.min(state.gold, fee), d = nearestHarbour(ship.pos.x, ship.pos.z);
  state.story.watched = n + 1; state.gold -= paid; if (paid) coins(-paid);
  state.story.lampOff = false;
  if (d && G.oilOn()) state.oil = Math.max(state.oil, oilFor(d, ship));
  shipSays(boat, d ? `Show a light. ${fee} gold, and oil to ${d.name}. No further.` : `Show a light. ${fee} gold.`);
  G.audio.play('buy'); G.autosave();
  boat.heading += Math.PI * 0.8; boat.speed = 7; boat = null; rest = DARK_AGAIN; darkT = 0;
}
/** main.js, each live frame */
export function vigilTick(dt) {
  const ship = G.ship, p = ship.pos;
  if (rt.modal || G.eventQuiet() || rt.boat || rt.seamT > 0 || G.places.lost) return;
  if (rest > 0) rest -= dt;
  if (boat) {
    if (gone(boat)) { boat = null; return; }
    coming += dt;
    const dx = p.x - boat.x, dz = p.z - boat.z, dist = Math.hypot(dx, dz);
    boat.heading += angleDiff(boat.heading, Math.atan2(dx, -dz)) * Math.min(1, dt * 2);
    boat.speed = Math.max(9, (ship.speed || 0) + 3);
    if (dist < 24 || coming > 30) settle(ship);
    return;
  }
  const dark = rt.lampOut && night() && rest <= 0 && waterAtPos(p.x, p.z) === 'lantern' && storyR(Math.hypot(p.x, p.z)) < WATCH_EDGE;
  if (!dark) { darkT = 0; return; }
  const key = state.dayN;
  if (darkT === 0 && state.story.vigilSaid !== key) { state.story.vigilSaid = key; mara('vigilDark'); }
  darkT += dt;
  if (darkT > DARK_GRACE) send(ship);
}
