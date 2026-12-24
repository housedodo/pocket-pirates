# What the change does to play

11fdd53 against 699d19b. 550 objects and places measured.

Changed files: index.html, src/audio.js, src/chartstyles.js, src/clues.js, src/core/state.js, src/digging.js, src/farisle.js, src/fauna.js, src/finds.js, src/fishart.js, src/fishing.js, src/fruit.js, src/gates.js, src/harbourrhythm.js, src/islandsigns.js, src/jobs.js, src/layers.js, src/localgames.js, src/logbook.js, src/main.js, src/maralines.js, src/mixer.js, src/newspaper.js, src/ravenhulk.js, src/ravenship.js, src/sealife.js, src/ship.js, src/sky.js, src/systems/animalroutes.js, src/systems/crewlife.js and 32 more

## Plays differently

- **Collision.** Something is drawn at hull height where nothing is solid, at Port Velay (Reef): the Gull sails through it, 3.1 out from the solid edge. `src/housefamilies.js:193`

## Try it by hand

- **Other places.** 4 places are new. (the Red Widow (wolves), the Toll (tollmen), the Patience (beggars), the Quiet Hand (collectors))
- **Collision.** Something hangs at mast height past the solid edge at Port Velay (Reef): the rigging goes through it. `src/systems/harbourtime.js:152`
- **Collision.** Something hangs at mast height past the solid edge at Port Velay (Reef): the rigging goes through it. `src/housefamilies.js:96`
- **Numbers.** MUSIC_BANDS is 0.36,0.45,0.52,0.64,0.78,0.9,0.94,0.99 now, it was 0.36,0.45,0.52,0.64,0.78,0.9. `audio.js`
- **Rules.** The code changed for the main loop (main.js), how the Gull sails (ship.js), what E does (systems/interact.js), other ships (traffic.js), wind and storms (weather.js), with no number or shape to show for it. Run the smoke test and play it. `main.js`, `ship.js`, `systems/interact.js`, `traffic.js`, `weather.js`

## Only the look

- **Look.** 77 objects look different in colour, texture or detail. (Tama (Home Sound), Harbour Velto (Home Sound), Isle Salia (jungle, Reef), Saltwrack Point, Haven Monar (Free Cays) and 72 more)

Not measured: sound, feel, story and anything that only happens over time in the running game.
