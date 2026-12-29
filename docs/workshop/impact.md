# What the change does to play

e1f698c against e1f698c+ with uncommitted changes. 507 objects and places measured.

Changed files: index.html, src/oldcity.js, src/systems/gearplay.js, src/ui/harbourlayout.js, src/ui/harbourplaces.js

## Plays differently

- **Collision.** The shore the ship stops at reaches up to 15 further out at Isle of Velo (Drowned).
- **Collision.** The pier is 3.8 longer for the ship at Isle of Velo (Drowned).
- **Collision.** The pier moved by 4.7 for the ship at Isle of Velo (Drowned).
- **Collision.** The side jetty is 2 longer for the ship at Isle of Velo (Drowned).
- **Collision.** The side jetty moved by 8.1 for the ship at Isle of Velo (Drowned).
- **Collision.** The moored rowing boat moved by 10 for the ship at Isle of Velo (Drowned).
- **Collision.** The tavern's quay moved by 6.1 for the ship at Isle of Velo (Drowned).
- **Collision.** The market's quay moved by 5.1 for the ship at Isle of Velo (Drowned).
- **Collision.** The shipwright's quay moved by 1.6 for the ship at Isle of Velo (Drowned).
- **Interaction.** The mooring moved by 8.5 at Isle of Velo (Drowned). The camera, the crew walking ashore and boats lying there follow it.
- **Collision.** Something is drawn at hull height where nothing is solid, at Isle of Velo (Drowned): the Gull sails through it, 1.9 out from the solid edge. `src/harbourplaceart.js:31`
- **Collision.** Something is drawn at hull height where nothing is solid, at Isle of Velo (Drowned): the Gull sails through it, 1.2 out from the solid edge. `src/world.js:551`

## Try it by hand

- **Collision.** Something hangs at mast height past the solid edge at Isle of Velo (Drowned): the rigging goes through it. `src/harbourplaceart.js:152`
- **Rules.** The code changed for the bell and the boat (systems/gearplay.js), with no number or shape to show for it. Run the smoke test and play it. `systems/gearplay.js`

## Only the look

- **Look.** Isle of Velo (Drowned) looks different in colour, texture or detail.

Not measured: sound, feel, story and anything that only happens over time in the running game.
