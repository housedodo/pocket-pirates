import { warp } from '../layout.js';
// The Mark (art direction, 2026-12-15): one patch of open sea in the Dim's western water with nothing in it, at least 230 from any
// shore, far from the four monumental places (systems/megaliths.js) and from the two spots kept for more. Searched on seed 1337.
// Every picked island lays a row of three cairns towards it from wherever it stands (world.js darkRuins), so near it the rows on
// different islands meet; over it a few gulls circle high up and never come down (systems/markbirds.js).
// Wordless scenery, not a clue: no chart mark, no line, no log entry, no sound. What it is is never said.
// This file holds only the place, so world.js can read it without importing the birds (fauna.js imports world.js).
export const MARK = warp(-1594, -427);
