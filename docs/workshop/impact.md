# What the change does to play

59dc2ab against 59dc2ab+ with uncommitted changes. 511 objects and places measured.

Changed files: src/chart.js, src/chartstyles.js, src/clues.js, src/core/state.js, src/housefamilies.js, src/hut.js, src/logbook.js, src/main.js, src/maralines.js, src/newspaper.js, src/objectives.js, src/regions.js, src/systems/asking.js, src/systems/deepuse.js, src/systems/endgame.js, src/systems/hutword.js, src/systems/interact.js, src/systems/namedplaces.js, src/systems/ownyard.js, src/systems/passes.js, src/systems/quaytalk.js, src/systems/storybeats.js, src/table.js, src/thread_mods.js, src/ui/harbour.js, src/ui/hud.js, src/world.js, src/gibberish.js, src/systems/homecoming.js, src/systems/hutmove.js and 1 more

## Breaks play

- **Other places.** 3 places are gone. Old saves, the chart and errands may still name them. (Isle of Chalk (canopy, Free Cays), Green Isle Guava (canopy, Crown), Little Camhr (canopy, Crown))

## Plays differently

- **Collision.** The shore the ship stops at reaches up to 0.9 further out at The dark hut.
- **Collision.** The ship can come up to 4.4 closer to the shore at The dark hut.

## Try it by hand

- **Other places.** 3 places are new. (The dark hut, The dark hut, The dark hut)
- **Collision.** Something hangs at mast height past the solid edge at The dark hut: the rigging goes through it. `src/world.js:1431`
- **Numbers.** GATES is 430,820,820,1250,1650,1950,9999 now, it was 430,430,820,1250,1650,1650. `objectives.js`
- **Rules.** The code changed for the main loop (main.js), what E does (systems/interact.js), the ways through the fog wall (systems/passes.js), with no number or shape to show for it. Run the smoke test and play it. `main.js`, `systems/interact.js`, `systems/passes.js`

## Only the look

- **Look.** Tama (Home Sound) looks different in colour, texture or detail.

Not measured: sound, feel, story and anything that only happens over time in the running game.
