# What the change does to play

702e26b against 9b50a96. 511 objects and places measured.

Changed files: index.html, src/abyss.js, src/audio.js, src/brokenband.js, src/harbourplaceart.js, src/main.js, src/psx.js, src/systems/regionlook.js, src/systems/sights.js, src/ui/camera.js, src/ui/devstudio.js, src/world.js

## Plays differently

- **Collision.** The ship now hits what stands in the water at 390 places. (Tama (Home Sound), Harbour Velto (Home Sound), Harbour Velto (Home Sound), Saltwrack Point, Saltwrack Point and 385 more)
- **Collision.** Something is drawn at hull height where nothing is solid, at Dagon's Rest: the Gull sails through it, 1 out from the solid edge. `src/harbourplaceart.js:126`

## Try it by hand

- **Other places.** The passage to the next island is narrower at 33 places: 5.6 to 70. (Rest of Fiis (treasure, Free Cays), Isle of Tamia (Free Cays), Rest of Bkin (treasure, Free Cays), Caravan Reef, Crag Torina (mesa, Crown) and 28 more)
- **Rules.** The code changed for the main loop (main.js), with no number or shape to show for it. Run the smoke test and play it. `main.js`

Not measured: sound, feel, story and anything that only happens over time in the running game.
