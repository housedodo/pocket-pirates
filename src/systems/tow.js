// A boat in distress (owner, 2026-12-05: "towing boats in distress"): now and then, in the bright waters, a small boat lies becalmed
// with an orange flag up. E passes a line; she follows astern and the Gull sails slower (TOW_CAP) until you lay alongside any harbour, which
// pays for the tow by how far it was (TOW_PAY) and thinks the better of you. In the deep water the line goes slack and there is no boat.
// The boat itself is a traffic ship with `special: 'distress'` (traffic.js: spawn in `schedule`, follow in `update`). Full game only.
import { state } from '../core/state.js';
import { G, rt } from '../core/runtime.js';
import { chip, coins, nope, voice, mara } from '../ui/tell.js';
import { mark } from './standing.js';
import { tradeOn } from './trade.js';
import { returnedLine, returnedDock } from './returned.js';

export const TOW_CAP = 6.2, TOW_BASE = 25, TOW_PER_UNIT = 0.08, TOW_MAX = 90, TOW_DEEP = 0.55;
export const towing = () => !!(G.traffic && G.traffic.tow);
export function towStart(sh) {
  if (G.traffic.tow) { nope('crew'); return; }
  sh.towed = true; sh.state = 'towed'; sh.from = { x: sh.x, z: sh.z }; sh.speed = 0; G.traffic.tow = sh;
  state.stats.tows = (state.stats.tows || 0) + 1;
  if (sh.returned) returnedLine(sh); else voice('The man in the boat', 'A line, Captain. Please.');
}
function release(t, vanish) {
  G.traffic.tow = null; t.towed = false; t.special = null; t.state = 'done';
  if (vanish) t.vanish = true; else { t.speed = 3; t.heading += Math.PI * 0.7; }
}
/** interact.js on docking: the tow is paid by how far she was brought */
export function towDock(d) {
  const t = G.traffic && G.traffic.tow; if (!t) return;
  if (t.returned) { if (returnedDock(d, t)) { release(t, true); if (G.audio) G.audio.play('buy'); } return; }   // nobody pays for him: nobody saw him (returned.js)
  const dist = Math.hypot(d.x - t.from.x, d.z - t.from.z), pay = Math.min(TOW_MAX, Math.round(TOW_BASE + dist * TOW_PER_UNIT));
  release(t, false);
  if (tradeOn(d)) { state.gold += pay; mark(d.region, 1); setTimeout(() => { coins(pay); voice('harbourmaster', 'For the line.'); }, 1200); }
  else setTimeout(() => chip('crew', ''), 1200);
  if (G.audio) G.audio.play('buy');
}
/** once a frame: the line parts in deep water; and a tow is a drag on the ship */
export function towTick() {
  const t = G.traffic && G.traffic.tow; if (!t) return;
  if ((rt.dread || 0) >= TOW_DEEP) { release(t, true); mara('towParted', '', true); return; }
  if (G.ship) G.ship.speed = Math.min(G.ship.speed, TOW_CAP);
}
