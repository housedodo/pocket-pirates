# What the change does to play

0704131 against 74a6a93. 511 objects and places measured.

Changed files: index.html, src/chest.js, src/clues.js, src/customprops.js, src/customs.js, src/main.js, src/namedisles.js, src/places.js, src/regiondecor.js, src/seafeatures.js, src/sealife.js, src/seathings.js, src/secrets.js, src/systems/charter.js, src/systems/drift.js, src/systems/hutword.js, src/systems/race.js, src/systems/reef.js, src/systems/rletters.js, src/systems/seacraft.js, src/systems/seaevents.js, src/systems/sealog.js, src/ui/between.js, src/ui/harbour.js, src/ui/harbourplaces.js, src/ui/pause.js, src/ui/title.js, src/wonders/otherhand.js, src/world.js

## Plays differently

- **Collision.** Something is drawn at hull height where nothing is solid, at 6 places: the Gull sails through it, 0.9 to 1.8 out from the solid edge. (Isle of Tamia (Free Cays), Haven Monar (Free Cays), Haven Calell (Free Cays), Isle of Sli (Free Cays), Isle of Abaco (Drowned) and 1 more) `src/world.js:1641`
- **Collision.** Something is drawn at hull height where nothing is solid, at 5 places: the Gull sails through it, 1.8 out from the solid edge. (Harbour Lorow (Free Cays), Harbour Anvil (Free Cays), Isle of Gala (Drowned), The Peri (Drowned), Rest of Pra (Drowned)) `src/harbourplaceart.js:126`
- **Collision.** Something is drawn at hull height where nothing is solid, at 2 places: the Gull sails through it, 1.8 to 2.2 out from the solid edge. (Dagon's Rest, Rest of Beel (Drowned)) `src/harbourplaceart.js:23`
- **Collision.** Something is drawn at hull height where nothing is solid, at Port Halell (Free Cays): the Gull sails through it, 2 out from the solid edge. `src/world.js:551`
- **Collision.** Something is drawn at hull height where nothing is solid, at Little Belll (Free Cays): the Gull sails through it, 2.1 out from the solid edge. `src/villagestyles.js:388`

## Try it by hand

- **Collision.** Something hangs at mast height past the solid edge at 3 places: the rigging goes through it. (Isle of Vel (Drowned), Harbour Lorow (Free Cays), Isle of Gala (Drowned)) `src/villagestyles.js:392`
- **Collision.** Something hangs at mast height past the solid edge at 3 places: the rigging goes through it. (Rest of Cal (Drowned), Isle of Sli (Free Cays), The Moar (Drowned)) `src/harbourplaceart.js:25`
- **Collision.** Something hangs at mast height past the solid edge at 2 places: the rigging goes through it. (Haven Loron (Free Cays), Haven Monar (Free Cays)) `src/harbourplaceart.js:24`
- **Collision.** Something hangs at mast height past the solid edge at 2 places: the rigging goes through it. (Haven Loron (Free Cays), Harbour Lorow (Free Cays)) `src/world.js:404`
- **Collision.** Something hangs at mast height past the solid edge at Port Pelina (Crown): the rigging goes through it. `src/housefamilies.js:218`
- **Collision.** Something hangs at mast height past the solid edge at Harbour Anvil (Free Cays): the rigging goes through it. `src/villagestyles.js:391`
- **Collision.** Something hangs at mast height past the solid edge at Isle of Velo (Drowned): the rigging goes through it. `src/harbourplaceart.js:150`
- **Collision.** Something hangs at mast height past the solid edge at Dagon's Rest: the rigging goes through it. `src/namedisles.js:240`
- **Rules.** The code changed for the main loop (main.js), the race (systems/race.js), with no number or shape to show for it. Run the smoke test and play it. `main.js`, `systems/race.js`

## Only the look

- **Look.** 13 objects look different in colour, texture or detail. (Tama (Home Sound), Harbour Velto (Home Sound), Harbour Galra (Reef), Spit Bahari (spit, Crown), Gloomhaven Isle and 8 more)
- **Size.** Drifting log with a booby is 1.9 narrower, 0.8 lower, 3.3 shallower.

Not measured: sound, feel, story and anything that only happens over time in the running game.
