# What the change does to play

d401de1 against 934aa9d. 520 objects and places measured.

Changed files: src/anglerfish.js, src/fishing.js, src/lairs.js, src/leviathanfights.js, src/leviathanmodels.js, src/main.js, src/maralines.js, src/pixelui.js, src/systems/angler.js, src/systems/interact.js, src/systems/leviathans.js, src/systems/quaytalk.js, src/ui/bench.js, src/ui/harbour.js, src/ui/harbourplaces.js, src/world.js

## Breaks play

- **Other places.** 29 places are gone. Old saves, the chart and errands may still name them. (Crag Damson (rocky, Crown), Lost Cay Delphine (treasure, Free Cays), Palm Isle Ferrol (jungle, Crown), Lagoon Gannet (atoll, Free Cays), Rest of Galr (treasure, Lantern) and 24 more)

## Try it by hand

- **Rules.** The code changed for the main loop (main.js), what E does (systems/interact.js), with no number or shape to show for it. Run the smoke test and play it. `main.js`, `systems/interact.js`

Not measured: sound, feel, story and anything that only happens over time in the running game.
