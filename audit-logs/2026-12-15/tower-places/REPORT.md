# Lane tower-places report (2026-12-15)

## Reading of the brief
The enterable tower larger inside = the Cistern (deepforms.js). The four new places = Still Water (the Slack, 780,-1299), Colonnade (-1612,555), Treads (375,1875), Lintel (2100,25) in megaliths.js. The code matches; no deviation. All beats are wordless, gated by megaTick's demo check, add no sounds, text or HUD.

## Beats (all full game only; dev call `__game.deep('<name>')`, `__game.deep()` lists them; installed only when `__game.goDeep` exists, i.e. dev builds)
| Commit | Place | What the player sees | Trigger / rarity | File |
|---|---|---|---|---|
| cd83783 | Cistern | basin 3% wider per visit (cap +40%), gate, exit, walls and collision all follow `C.IN*bk` | set at entry from `state.story.cisternIn`; every visit, never seen to change | deepforms.js |
| 6125b27 | Cistern | arches show the hour of the LAST visit, easing to the outside's over ~1 min | every re-entry (module var, lost on reload) | deepforms.js |
| 8708de8 | Cistern | an open black-going drum above the walls, 150 higher per visit (cap 900): the top is lost | from visit 2 | deepforms.js |
| e8a85d8 | Cistern | spiral of pale foam dashes circling slowly on the basin water (old wake) | from visit 2, always | deepforms.js |
| 2fc6437 | Cistern | pale second gate on the far wall that fades out by ~55 away | from visit 3, always (never reachable) | deepforms.js |
| bbd272e | Still Water | one ring of ripple 80-150 off the bow quarter spreads 14 s on dead flat water | max 1 per entry, ~half of entries, 40-170 s in | deepbeats.js, megaliths.js |
| f3beb81 | Colonnade | a 25th column between pairs 7 and 8 (south side), appears behind you on the way out; solid | after reaching depth>200, on the way back, every other return; gone on leaving | megaliths.js |
| c8a605e | Treads | 5 pale strips (steps) going down under the sea seaward of the first tread, light from below | night only, ~2 nights in 5 (hash of dayN) | megaliths.js |
| 6d56161 | Lintel | a sheet in the gap showing the other half of the day, 420 out to 90, thins away before the slot | ~1 approach in 3 | megaliths.js |

Rollback: `git revert <hash>` per commit; each is independent (deepbeats.js is created in cd83783 and extended in bbd272e, so revert bbd272e before cd83783 if both go).
Not done: reflection of the Gull (needs ship.js), arches farther apart on the way out, a wind-independent water inside (the wind is already 0.35).

## Shots wanted (dev build; set `state.story.free = true` or the fog wall is a problem; use `__game.deep(name)`, which moves the ship)
- `?autostart=1&fresh=1&shot=1&nomate=1&dread=0.9&time=0.4` then `__game.deep('cistern-wider')` (visit 14: wide, tall, wake, gate2), look up and aft; `cistern-lag`, `cistern-tall`, `cistern-wake`, `cistern-gate2` (visit 3-7).
- `__game.deep('still-ring')` then wait ~2 s; shot of the ring.
- `__game.deep('colonnade-extra')` (ship near the mouth, extra column present); look aft.
- `time=0.0` + `__game.deep('treads-below')`: strips under the surface (may not show if the water is opaque).
- `__game.deep('lintel-sky')` (260 away): sheet in the gap; at day it is near-black, at night pale.
Alternative teleport: `__game.goDeep('cistern'|'treads'|'lintel'|'colonnade'|'still')`.

## Proposed lines (not edited)
CANON: 2026-12-15 "Deep beats" (design): the Cistern changes with visits (wider, higher, an old wake, a second gate that is never reached, the arches lag the hour); Still Water has one unexplained ring; the Colonnade sometimes has one more column on the way back; the Treads go down under the sea some nights; the Lintel's gap sometimes shows the other hour. Wordless; none explained.
PROGRESS: "tower-places: nine wordless beats on the Cistern and the four monumental places (deepbeats.js; dev: __game.deep())."

## Unverified
Build only (no browser). Not checked: visual fit of the wake spiral at wave height, whether the Treads strips show through the water, the extra column's position/collision, the scaled basin at 1.4, the sheet's look. `cisternIn` persists in the save, so the cistern grows across sessions (intended).
