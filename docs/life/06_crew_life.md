# 06 Crew life (2026-12-04, world-life idea 10)

The hands have a life on deck whether or not the captain looks: they mend the sail, fish off the stern, sleep, argue, huddle. Full game only.
No text, no HUD, Mara says nothing new. No saved state (looks only; rebuilt each session).

## Code
- `src/systems/crewlife.js` (new, all the logic): `crewLifeInit(ship)` adds a group to `ship.root`; `crewLifeTick(dt, ship, storm)` runs each frame.
- Hooks in shared files: `main.js` import, `crewLifeInit(ship)` after `new Ship`, `crewLifeTick(vdt, ship, weather.storm)` after `crewTick`, `window.__game.crewLife` (debug).
  `ship.js buildGearLook`: the static box hands loop is switched off (`i < 0`): the same hands are now the live figures.

## Who
One figure per hand: `min(4, upgrades.crew*2)` + `state.crew.length` (hired) + `handsAboard()` (specialists), at most 6 (`LIFE.MAX`). Mara is not on deck.
Figure: about 60 triangles, 3 meshes (legs, torso+head, one working arm that carries a pole or a cloth), shared geometry per shirt, `mats.hull`
(dark mood and fog as the ship). Animation is transforms only: walk, hip lean, squat, lie, arm swing. No skinning, no per-frame allocation.

## What they do (replanned every 28-60 s, or 1.5-5.5 s after the day changes: dusk, night, storm, torn sail, mood band)
| When | Does |
|---|---|
| storm > 0.45 | huddle in the lee of the cabin wall (4 places); the rest, and every other hand above storm 0.8, walk to the cabin front and go below (sink out of sight) |
| night > 0.75 and calm (storm < 0.35) | one stands at the helm (on the cabin roof), the rest lie on the roof / across the deck; no room to lie: dozing sat up |
| mood `sullen` | half the time two argue face to face on the roof (arm jabs, one turns half away now and then); everyone else sits apart against the rail; slump 0.42 rad, walk 0.38 u/s |
| mood `quiet` | half sit apart, a little slump 0.2, argue 30% |
| sail torn (`state.sailsTorn`), day | up to 2 sit by the mast with cloth in the lap, arm pulling the needle |
| twilight (> 0.3) and calm | up to 2 fish on the cabin roof over the stern (pole, an occasional tug) |
| otherwise | strolling, or leaning on the rail looking at the water; with an untorn sail one in five mends a seam |
`glad` and `steady` crews stand upright and walk at 0.95 / 0.8 u/s. Spots are hand-placed on the Gull's deck: the cabin roof (y 1.83) is the stage; up and down by the cabin's front.

## The wrongness (deep dread; the canon behind it stays open)
At `rt.dread >= LIFE.WRONG_AT` (0.78, stage 4), never while a raider is engaged, never with a modal, harbour or ending open: every 70 s a roll
(22%, a little more at night) starts an episode of 55-130 s. One existing hand walks to the starboard rail midships, turns to the water
and stands still (no sway, no breath, same clothes as the others), arms hanging. The others never face him: they turn their backs, and sleepers and
those going below carry on. After it he is simply one of them again. Nothing names him, nothing counts them, nothing is said.
Not done: the lamp-lit count not matching (no extra figure; a seventh would say too much).

## Test
`?autostart=1&fresh=1&shot=1&nomate=1&time=&dread=`; then in the page: set `state.upgrades.crew`, `state.crew`, `state.story.mood`, `state.sailsTorn`,
`G.weather.force`. `__game.crewLife.acts()` lists each figure's act, `.wrong()` the still one (-1 none), `.count()`, and `.force = true` makes the next
roll certain (needs dread >= 0.78). Judge looks from a close `rt.camOverride`; the game camera (zoom 24) shows them as 12-px specks.
Strings: none.
