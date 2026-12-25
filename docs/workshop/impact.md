# What the change does to play

702e26b against 702e26b+ with uncommitted changes. 511 objects and places measured.

Changed files: src/harbourplaceart.js, src/world.js

## Plays differently

- **Collision.** The ship now hits what stands in the water at 402 places. (Tama (Home Sound), The Drowned Bell, The Drowned Bell, Harbour Velto (Home Sound), Harbour Velto (Home Sound) and 397 more)
- **Collision.** Something is drawn at hull height where nothing is solid, at Dagon's Rest: the Gull sails through it, 1 out from the solid edge. `src/harbourplaceart.js:126`

## Try it by hand

- **Other places.** The passage to the next island is narrower at 33 places: 5.6 to 70. (Rest of Fiis (treasure, Free Cays), Isle of Tamia (Free Cays), Rest of Bkin (treasure, Free Cays), Caravan Reef, Crag Torina (mesa, Crown) and 28 more)

Not measured: sound, feel, story and anything that only happens over time in the running game.
