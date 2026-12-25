// The Crown's lanes (docs/proposals/REGIONAL_CATALOGUE.md, P-CROWN-1): the lane counts a rowing ship too (regions.js inLane is where, not how);
// Mara says one line, once.
import { state } from '../core/state.js';

export const OARS_LINE = 'Oars, Captain? In front of the whole town?';
export function laneOars(rowing, say) {
  if (!rowing || state.story.laneOars) return;
  state.story.laneOars = 1; say(OARS_LINE);
}
