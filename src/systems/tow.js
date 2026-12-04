// A boat in distress (owner, 2026-12-05: "towing boats in distress"): now and then, in the bright waters, a small boat lies becalmed
// with an orange flag up. E passes a line; she follows astern and the Gull sails slower (TOW_CAP) until you lay alongside any harbour, which
// pays for the tow by how far it was (TOW_PAY) and thinks the better of you. In the deep water the line goes slack and there is no boat.
// The boat itself is a traffic ship with `special: 'distress'` (traffic.js: spawn in `schedule`, follow in `update`). Full game only.
import { state } from '../core/state.js';
import { G, rt } from '../core/runtime.js';
import { toast } from '../ui/dom.js';
import { mark } from './standing.js';
import { tradeOn } from './trade.js';

export const TOW_CAP = 6.2, TOW_BASE = 25, TOW_PER_UNIT = 0.08, TOW_MAX = 90, TOW_DEEP = 0.55;
export const towing = () => !!(G.traffic && G.traffic.tow);
export function towStart(sh) {
  if (G.traffic.tow) { toast('You already have a boat on the line.', false, 3500); return; }
  sh.towed = true; sh.state = 'towed'; sh.from = { x: sh.x, z: sh.z }; sh.speed = 0; G.traffic.tow = sh;
  state.stats.tows = (state.stats.tows || 0) + 1;
  toast('A man stands up in the bows and holds the oars out to you, both hands, empty. You pass a line. She comes up astern and sits there, very low.', false, 7000);
}
function release(t, vanish) {
  G.traffic.tow = null; t.towed = false; t.special = null; t.state = 'done';
  if (vanish) t.vanish = true; else { t.speed = 3; t.heading += Math.PI * 0.7; }
}
/** interact.js on docking: the tow is paid by how far she was brought */
export function towDock(d) {
  const t = G.traffic && G.traffic.tow; if (!t) return;
  const dist = Math.hypot(d.x - t.from.x, d.z - t.from.z), pay = Math.min(TOW_MAX, Math.round(TOW_BASE + dist * TOW_PER_UNIT));
  release(t, false);
  if (tradeOn(d)) { state.gold += pay; mark(d.region, 1); setTimeout(() => toast(`The boat's people go ashore without a word and come back with ${pay} gold from the harbour, "for the line". Standing rises a little.`, false, 7000), 1200); }
  else setTimeout(() => toast('The boat is made fast and its people go ashore. Nobody pays. Somebody gives the Gull a long look.', false, 6000), 1200);
  if (G.audio) G.audio.play('buy');
}
/** once a frame: the line parts in deep water; and a tow is a drag on the ship */
export function towTick() {
  const t = G.traffic && G.traffic.tow; if (!t) return;
  if ((rt.dread || 0) >= TOW_DEEP) { release(t, true); toast('The line goes slack in your hands. When you look astern, there is only the line, floating, and no end to it.', true, 8000); return; }
  if (G.ship) G.ship.speed = Math.min(G.ship.speed, TOW_CAP);
}
