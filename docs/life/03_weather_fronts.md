# World life 03: weather that travels (2026-12-04)

Storms are fronts with a place, a heading and a speed. The one you watch gather off Tama is the one that reaches Velto a few
game hours later. Code: `src/systems/fronts.js` (the model and the walls); hooks in `src/weather.js`.

## The model (a pure function)
`Fronts.compute(W, out)`: W = world clock in days (`state.dayN + state.time`). Nothing else is read except the seed. No state depends
on where the player has been, so a load agrees with the save and the same hour always shows the same sky.

- The sea is a repeating tile (`FR.TILE` 2200), so weather is everywhere at the same density.
- 16 slots. Each slot, every `PERIOD` (0.5 day), raises one front: a hashed start, a heading (west, plus or minus 46 degrees: the
  trade wind drives it), a speed of 8 to 14 units/s (a day is 690 s; the Gull is 11), a size R 120 to 220 and a strength 0.55 to 1.
- It is alive for `LIFE` (62 percent) of the period (about 214 s, 1700 to 3000 units of travel), gathering over the first quarter
  (it also grows), running, thinning over the last 30 percent. The slot rests for the rest of the period.
- Shape: a wall, half-depth 0.8 R along its heading, half-length 1.9 R across it. Local weather: `storm` core (full to 0.35 of the
  edge), `rain` wider, `cloud` widest (to 2.6 of the edge).
- Seen from this seed at any point: storm above 0.4 about 7 percent of the time (the old noise storm was 3 to 7, by dread),
  rain above 0.3 about 20 percent, cloud above 0.5 about 41 percent (`node` check in the report).

## Into the weather (`weather.js update`)
- `cloud` = max(noise cloud, front cloud). `rain` = max(noise drizzle at 0.75, front rain) times the region multiplier.
  `storm` = front storm times `stormMul` (so dread and the region still scale it: 0.45 at dread 0 up to 1.0). Fog is untouched.
- The old storm noise is gone; the old drizzle noise stays. Dead calm is held off under a front. `weather.force` still wins
  (dev F6, title). The scheduled sixth-afternoon front (`weather.front`) and the Calm story hold are unchanged.
- `stormAhead` (red sky at dusk) now reads the front weather 0.2 day (about 140 s) ahead at the same place: a red evening means a
  front is on its way here.
- The existing followers still smooth the change (about 15 s), so a front is felt arriving, never a switch.
- Storm wear (`danger.js`), lightning, thunder, wind gusts, harbour scenes, rain streaks all read `weather.storm / rain` as before:
  they are the player's local weather, so a harbour gets rain and gusts exactly when a front passes over it.

## Seen from afar
- (Removed 2026-12-25, owner: nothing is drawn in the distance.) `FrontWalls`: three pooled meshes (arc of a dark banded curtain with a ragged top and a rain curtain at the foot), drawn on the
  nearest fronts within 1800 units, `fog: false` so they show past the haze. They move as the fronts move, gather and fade with the
  envelope, and vanish as the camera enters the front (the real rain takes over). No per-frame allocation.
- The sky dome's storm bank (`sky.js`, `fx.stormDir`) now points at the front that matters (not just upwind) and shows for fronts
  1000 to 1700 away; closer ones are the walls.

## Ships
`traffic.js`: a ship inside a front keeps 55 to 100 percent of her speed (`weather.fronts.reef`, via `lifeCtx.reef`). They do
not steer round it (not cheap without touching the routes).

## Test
- `window.__game.fronts()` lists the live fronts (id, slot, x, z, heading deg, speed, R, str, env); `fronts(W)` gives them at any
  world clock W (days), so movement and determinism can be checked without waiting.
- Set `g.state.dayN` / `g.state.time` to jump to W; put the ship on a front's x, z and the weather follows within a minute.
- Tuning is the `FR` table at the top of `fronts.js`.

State: none saved (pure). Strings: none.

## Changed 2026-12-06 (owner: too often, too straight, out of place)
- Rarer: 8 slots (was 16), a front every 0.9 day per slot, alive 40 percent of it (was 62): about a third of the weather it was. Life in real seconds is about the same.
- The wall is loose and muddy like the fog: soft value-noise puffs, no bands, a wandering base and a bulging body (vertex wobble), a ragged soft top, a pale smear of rain at the foot, colour pulled toward the fog's. It shows from 1900 away and comes in slowly (fully by about 1000), at most 0.8 opaque.
