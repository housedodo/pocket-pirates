# What the change does to play

f2b0089 against 52c09fe. 550 objects and places measured.

Changed files: index.html, src/abyss.js, src/brokenplaces.js, src/chart.js, src/chartstyles.js, src/chest.js, src/core/state.js, src/fishing.js, src/harbourlife.js, src/harbourplaceart.js, src/iconart.js, src/iconeerie.js, src/jobs.js, src/landmarks.js, src/logbook.js, src/main.js, src/maralines.js, src/namedisles.js, src/objectives.js, src/pixelui.js, src/places.js, src/systems/calls.js, src/systems/charter.js, src/systems/conduct.js, src/systems/danger.js, src/systems/deepforms.js, src/systems/deepseas.js, src/systems/deepuse.js, src/systems/endgame.js, src/systems/endscenes.js and 35 more

## Plays differently

- **Collision.** The ship now hits the market's quay at 40 places. (Harbour Velto (Home Sound), Saltwrack Point, Haven Monar (Free Cays), Port Monia (Lantern), Port Velay (Reef) and 35 more)
- **Collision.** The ship now hits the tavern's quay at 39 places. (Harbour Velto (Home Sound), Saltwrack Point, Haven Monar (Free Cays), Port Monia (Lantern), Port Velay (Reef) and 34 more)
- **Collision.** The ship now hits the shipwright's quay at 39 places. (Harbour Velto (Home Sound), Saltwrack Point, Haven Monar (Free Cays), Port Monia (Lantern), Port Velay (Reef) and 34 more)
- **Collision.** Something is drawn at hull height where nothing is solid, at 18 places: the Gull sails through it, 2.2 to 3.5 out from the solid edge. (Port Velay (Reef), Port Galia (Lantern), Port Pelina (Crown), Haven Calell (Free Cays), Isle of Tamia (Free Cays) and 13 more) `src/harbourplaceart.js:23`
- **Collision.** Something is drawn at hull height where nothing is solid, at 13 places: the Gull sails through it, 1.8 out from the solid edge. (Haven Monar (Free Cays), Port Monia (Lantern), Harbour Galra (Reef), Gloomhaven Isle, Port Monay (Crown) and 8 more) `src/harbourplaceart.js:126`
- **Collision.** Something is drawn at hull height where nothing is solid, at Caravan Reef: the Gull sails through it, 1.4 out from the solid edge. `src/harbourplaceart.js:32`
- **Interaction.** E works this far from a passing ship is 34 now, it was 24. It answers sooner, and may cover another action nearby. `systems/interact.js`

## Try it by hand

- **Collision.** Something hangs at mast height past the solid edge at 12 places: the rigging goes through it. (Port Galia (Lantern), Isle of Tamia (Free Cays), Little Fen (Crown), Little Belll (Free Cays), Little Hal (Drowned) and 7 more) `src/harbourplaceart.js:25`
- **Collision.** Something hangs at mast height past the solid edge at 4 places: the rigging goes through it. (Port Halell (Free Cays), Isle of Slia (Drowned), Caravan Reef, Gloomhaven Isle) `src/harbourplaceart.js:150`
- **Collision.** Something hangs at mast height past the solid edge at 2 places: the rigging goes through it. (Harbour Pelia (Crown), Port Monia (Lantern)) `src/harbourplaceart.js:24`
- **Collision.** Something hangs at mast height past the solid edge at Rest of Beel (Drowned): the rigging goes through it. `src/villagestyles.js:393`
- **Rules.** The code changed for the main loop (main.js), raiders, fire, boarding (systems/danger.js), the bell and the boat (systems/gearplay.js), the shallows (systems/shallows.js), other ships (traffic.js), with no number or shape to show for it. Run the smoke test and play it. `main.js`, `systems/danger.js`, `systems/gearplay.js`, `systems/shallows.js`, `traffic.js`

## Only the look

- **Look.** 41 objects look different in colour, texture or detail. (the Quiet Hand (collectors), Harbour Velto (Home Sound), Saltwrack Point, Haven Monar (Free Cays), Port Monia (Lantern) and 36 more)
- **Size.** The Colonnade is 18 narrower.

Not measured: sound, feel, story and anything that only happens over time in the running game.
