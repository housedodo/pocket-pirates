# What the change does to play

d97d37a against f9298ed. 500 objects and places measured.

Changed files: src/clearings.js, src/harbourlooks.js, src/isle_names.js, src/main.js, src/world.js

## Breaks play

- **Other places.** 15 places are gone. Old saves, the chart and errands may still name them. (Isle of Sli (Free Cays), Isle of Tamia (Free Cays), Haven Loron (Free Cays), Harbour Anvil (Free Cays), Isle of Vel (Drowned) and 10 more)

## Plays differently

- **Collision.** The market's quay moved by 1.8 to 8.8 for the ship at 8 places. (Regent's Quay (Crown), Regent's Quay (Crown), Port Garrick (Reef), Port Garrick (Reef), Tamarind Bay (Free Cays) and 3 more)
- **Collision.** The shipwright's quay moved by 1.9 to 9.3 for the ship at 8 places. (Regent's Quay (Crown), Regent's Quay (Crown), Port Garrick (Reef), Port Garrick (Reef), Longnet (Free Cays) and 3 more)
- **Collision.** What stands in the water moved by 1 to 25 for the ship at 8 places. (Longnet (Free Cays), Tamarind Bay (Free Cays), Regent's Quay (Crown), Regent's Quay (Crown), Port Garrick (Reef) and 3 more)
- **Collision.** The tavern's quay moved by 1.8 to 8.3 for the ship at 6 places. (Regent's Quay (Crown), Regent's Quay (Crown), Tamarind Bay (Free Cays), Tamarind Bay (Free Cays), Longnet (Free Cays) and 1 more)
- **Collision.** The shore the ship stops at reaches up to 1.8 to 9.2 further out at 4 places. (Regent's Quay (Crown), Port Garrick (Reef), Longnet (Free Cays), Tamarind Bay (Free Cays))
- **Collision.** The pier moved by 1.6 to 4 for the ship at 4 places. (Regent's Quay (Crown), Tamarind Bay (Free Cays), Longnet (Free Cays), Port Garrick (Reef))
- **Collision.** The side jetty is 0.4 to 1.3 longer for the ship at 4 places. (Regent's Quay (Crown), Port Garrick (Reef), Longnet (Free Cays), Tamarind Bay (Free Cays))
- **Collision.** The side jetty moved by 1.5 to 5.1 for the ship at 4 places. (Regent's Quay (Crown), Port Garrick (Reef), Longnet (Free Cays), Tamarind Bay (Free Cays))
- **Collision.** The moored rowing boat moved by 1.9 to 6.4 for the ship at 4 places. (Regent's Quay (Crown), Port Garrick (Reef), Longnet (Free Cays), Tamarind Bay (Free Cays))
- **Collision.** The harbourmaster's stand moved by 2.8 to 7.3 for the ship at 4 places. (Regent's Quay (Crown), Tamarind Bay (Free Cays), Longnet (Free Cays), Port Garrick (Reef))
- **Collision.** The back stair moved by 1 to 6.2 for the ship at 4 places. (Regent's Quay (Crown), Longnet (Free Cays), Tamarind Bay (Free Cays), Port Garrick (Reef))
- **Interaction.** The mooring moved by 2.8 to 7.3 at 4 places. The camera, the crew walking ashore and boats lying there follow it. (Regent's Quay (Crown), Tamarind Bay (Free Cays), Longnet (Free Cays), Port Garrick (Reef))
- **Collision.** The ship can come up to 3.5 to 4.1 closer to the shore at 2 places. (Port Garrick (Reef), Tamarind Bay (Free Cays))
- **Collision.** The pier is 1.3 to 1.4 shorter for the ship at 2 places. (Tamarind Bay (Free Cays), Port Garrick (Reef))
- **Collision.** The kitchen moved by 2.8 to 3 for the ship at 2 places. (Longnet (Free Cays), Port Garrick (Reef))
- **Collision.** The pier is 1.3 to 3.3 longer for the ship at 2 places. (Regent's Quay (Crown), Longnet (Free Cays))
- **Collision.** What stands in the water stops the ship where nothing is drawn at Port Garrick (Reef): 1.4 past the last thing to see.

## Try it by hand

- **Other places.** The passage to the next island is wider at 5 places: 46 to 104. (The Quarr (volcano, Drowned), The Quil (mangrove, Drowned), Rest of Bew (treasure, Drowned), Rootwater Elder (mangrove, Free Cays), Tamarind Bay (Free Cays))
- **Other places.** 4 places are new. (Little Monr (mangrove, Drowned), Rest of Mor (mangrove, Drowned), Rest of Pra (canopy, Drowned), Little Glen (mangrove, Drowned))
- **Other places.** The passage to the next island is narrower at 4 places: 58 to 98. (Regent's Quay (Crown), The Drowned Canopy, Port Garrick (Reef), Isle of Taa (rocky, Drowned))
- **Collision.** Something hangs at mast height past the solid edge at Regent's Quay (Crown): the rigging goes through it. `src/world.js:408`
- **Rules.** The code changed for the main loop (main.js), with no number or shape to show for it. Run the smoke test and play it. `main.js`

## Only the look

- **Look.** 3 objects look different in colour, texture or detail. (Tallow Harbour (Lantern), Conch Haven (Free Cays), The Capstn (Drowned))

Not measured: sound, feel, story and anything that only happens over time in the running game.
