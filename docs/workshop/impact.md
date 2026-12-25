# What the change does to play

464949c against b6f721a. 511 objects and places measured.

Changed files: index.html, src/cavescene.js, src/clues.js, src/core/state.js, src/ghostships.js, src/harbourlife.js, src/landmarks.js, src/logbook.js, src/main.js, src/marks.js, src/stories.js, src/systems/charter.js, src/systems/conduct.js, src/systems/edge.js, src/systems/endgame.js, src/systems/raiders.js, src/systems/sidelog.js, src/table.js, src/threads.js, src/ui/title.js, src/world.js

## Plays differently

- **Collision.** The ship now hits the market's quay at 80 places. (Harbour Velto (Home Sound), Saltwrack Point, Haven Monar (Free Cays), Port Monia (Lantern), Port Velay (Reef) and 75 more)
- **Collision.** The ship now hits the tavern's quay at 78 places. (Harbour Velto (Home Sound), Saltwrack Point, Haven Monar (Free Cays), Port Monia (Lantern), Port Velay (Reef) and 73 more)
- **Collision.** The ship now hits the shipwright's quay at 78 places. (Harbour Velto (Home Sound), Saltwrack Point, Haven Monar (Free Cays), Port Monia (Lantern), Port Velay (Reef) and 73 more)
- **Collision.** The ship now hits the back stair at 41 places. (Tama (Home Sound), Harbour Velto (Home Sound), Saltwrack Point, Haven Monar (Free Cays), Port Monia (Lantern) and 36 more)
- **Collision.** The ship now hits the harbourmaster's stand at 40 places. (Harbour Velto (Home Sound), Saltwrack Point, Haven Monar (Free Cays), Port Monia (Lantern), Port Velay (Reef) and 35 more)
- **Collision.** Something is drawn at hull height where nothing is solid, at 7 places: the Gull sails through it, 0.9 to 2.5 out from the solid edge. (Haven Monar (Free Cays), Haven Hesk, Little Belll (Free Cays), Rest of Pra (Drowned), Isle of Abaco (Drowned) and 2 more) `src/villagestyles.js:388`
- **Collision.** The ship now hits the kitchen at 5 places. (Harbour Galra (Reef), Harbour Lorow (Free Cays), Caravan Reef, Port Galia (Lantern), Little Hal (Drowned))
- **Collision.** Something is drawn at hull height where nothing is solid, at Gloomhaven Isle: the Gull sails through it, 3.4 out from the solid edge. `src/namedisles.js:406`
- **Collision.** Something is drawn at hull height where nothing is solid, at Gloomhaven Isle: the Gull sails through it, 2 out from the solid edge. `src/gloomrock.js:81`
- **Collision.** Something is drawn at hull height where nothing is solid, at Port Pelina (Crown): the Gull sails through it, 7.1 out from the solid edge. `src/villagestyles.js:226`
- **Collision.** Something is drawn at hull height where nothing is solid, at Port Pelina (Crown): the Gull sails through it, 1.3 out from the solid edge. `src/housefamilies.js:553`
- **Collision.** Something is drawn at hull height where nothing is solid, at Dagon's Rest: the Gull sails through it, 2.8 out from the solid edge. `src/namedisles.js:249`

## Try it by hand

- **Collision.** Something hangs at mast height past the solid edge at 4 places: the rigging goes through it. (The Peri (Drowned), Haven Loron (Free Cays), Isle of Tamia (Free Cays), Harbour Lorow (Free Cays)) `src/world.js:404`
- **Collision.** Something hangs at mast height past the solid edge at 3 places: the rigging goes through it. (Harbour Lorow (Free Cays), Isle of Gala (Drowned), Haven Hesk) `src/villagestyles.js:392`
- **Other places.** The passage to the next island is narrower at 2 places: 67. (Isle of Tamia (Free Cays), Rest of Bkin (treasure, Free Cays))
- **Collision.** Something hangs at mast height past the solid edge at Gloomhaven Isle: the rigging goes through it. `src/namedisles.js:406`
- **Collision.** Something hangs at mast height past the solid edge at Gloomhaven Isle: the rigging goes through it. `src/gloomrock.js:81`
- **Collision.** Something hangs at mast height past the solid edge at Port Pelina (Crown): the rigging goes through it. `src/housefamilies.js:218`
- **Collision.** Something hangs at mast height past the solid edge at Harbour Pelia (Crown): the rigging goes through it. `src/flora.js:20`
- **Collision.** Something hangs at mast height past the solid edge at Harbour Anvil (Free Cays): the rigging goes through it. `src/villagestyles.js:391`
- **Collision.** Something hangs at mast height past the solid edge at Little Hal (Drowned): the rigging goes through it. `src/villagestyles.js:376`
- **Collision.** Something hangs at mast height past the solid edge at Dagon's Rest: the rigging goes through it. `src/namedisles.js:240`
- **Collision.** Something hangs at mast height past the solid edge at Rest of Beel (Drowned): the rigging goes through it. `src/villagestyles.js:393`
- **Rules.** The code changed for the main loop (main.js), with no number or shape to show for it. Run the smoke test and play it. `main.js`

Not measured: sound, feel, story and anything that only happens over time in the running game.
