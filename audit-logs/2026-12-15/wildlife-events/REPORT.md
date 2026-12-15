# Wildlife and omens audit (lane wildlife-events, 2026-12-15)

## 1. Audit of what existed
| Thing | Where | Dread / time | Notes |
|---|---|---|---|
| Gulls, then crows, then watchers, rail sitters | fauna.js, round islands within 230 | gulls <0.3, crows 0.3-0.8, rail >=0.8; day and night | come and go (CANON 2026-12-10) |
| Dolphins | fauna.js, beside the ship | jump <0.3, circle <0.6, pale ghost <0.85, none above | every 35-80 s |
| Flying fish | fauna.js, 6 pooled | <0.45 | rate by region |
| Turtles | fauna.js | <0.4, 07-18h, Free Cays/Lantern/Crown | |
| Whale / deep shadow | fauna.js | <0.7 whale (migration day), >=0.7 shadow | |
| Weed, log+booby, jellyfish | sealife.js, one cell in four | all, wrong from 0.4-0.75 | |
| Glowing shoals | seafeatures.js | night | |
| Uncanny pursuit (ghost wake, holding and mirror sail) | systems/uncanny.js | 0.33+ | |
| Averted, follower, stare, Edge | averted / danger / stare / edge | 0.5+, 0.68+, once, deepest | not touched |
Gaps: no big soaring bird, no diving bird, no ray, no fish school at the surface; open water between regions had only 1 dolphin pass per minute or so; nothing at all that is a wrong thing in sparse water between 0.25 and 0.5; night had only shoals.

## 2. Wildlife added (commit a01ad29, src/wildlife.js, called from Fauna.update; also runs in the demo, harmless, day, low dread)
- Frigatebird: 1-2, 30-40 high, M-shaped, never flaps, crosses over the nearest island (or near the ship) from past the haze to past the haze. Dread <0.4, 07-18h, every 110-220 s scaled by region (Crown 0.5, Drowned 0.25), 70 percent chance when due.
- Pelicans: line of 3, 2.4 above the swell, beat in bursts; the lead (and, 12 s later, the third) climbs, folds and plunges at the school, silent splash, surfaces. Dread <0.4, day, every 150-300 s, 60 percent. It spawns the school beneath its line.
- Manta: dark wing shape skims the surface 24-48 away, then leaps (4 high, tumbles, flaps) and lands flat with two splashes. Dread <0.45, day, every 160-320 s, 60 percent.
- School: 18 instanced fish in a slow ring with hops, 70-90 s, then bolts off and goes down. Dread <0.5, day, every 140-280 s, 50 percent when no pelicans.
Rollback: revert a01ad29 (also removes fauna.stillT and the birdModel export; omens depend on them, so revert the omens commit first).
Not done: crabs (shore needs world.js, off limits).

## 3. Omens (commit dd4a0c5, src/systems/omens.js, two lines in main.js)
No text, log, Mara, sound, flag or save. Demo: main.js call is gated; the module is never ticked. Common gate: dread >=0.25, none in home water (420 of Tama) below 0.45, 90 from any shore, not with Averted / ghost wake / holding sail / follower / Edge / spyglass up / modal. Between two omens 180-420 s (dread 0.9 to 0.25) x0.8-1.3, then 2 percent a second; never the same twice running.
| name | what you see | band | when |
|---|---|---|---|
| school | the surface school all turns to face the ship, stops 7-10 s, all go down in one frame | 0.3-0.9 | day |
| horizon | a dim low band stands above the true edge on a 60 degree arc for 17 s | 0.25+ | day |
| glitter | a path of moon-glints with no moon, 36 s | 0.35+ | night, moon below the horizon |
| hung | 5 gulls (crows past 0.5) fly in from the haze, stop dead, wings set, all one way, 10-14 s, leave | 0.3-0.9 | day |
| gull | the Gull's own clone, dark, bow to you, 130-210 off; fades if you come on, look away or 38 s | 0.45+ | day |
| still | every animal in view freezes 5-8 s (fauna.stillT), then goes on | 0.3+ | needs a bird in 110 or a wildlife run |
Rollback: revert dd4a0c5 (removes the two main.js lines).

## 4. Shots wanted (all with autostart=1&fresh=1&shot=1&nomate=1; dread= and time= as shown)
- wildlife: dread=0.1&time=0.45, then in console __game.fauna.wild.force('frigate'|'pelican'|'manta'|'school', ctx)  where ctx = {ship: __game.ship, wave: 1, sched:{hour:12}} (pelican, wait about 20 s of game for the plunge).
- omen forced: dread=0.6&time=0.45 then __game.omen('school'), wait 8 s then shot; 'horizon' (look toward it, shot at 6-12 s); 'hung' (shot at 20-30 s); 'gull' (shot at 10 s).
- glitter: dread=0.6&time=0.02 (night) then __game.omen('glitter').
- still: dread=0.6&time=0.45 then __game.omen('still'), two shots 2 s apart should show identical birds.
- __game.omen() lists names and the cooldown; __game.omen('off') clears.

## 5. Proposed lines (not edited)
CANON: "2026-12-15 | Small omens (lead audit): six text-free wrong things for empty water, from dread 0.25 (fish all face the ship, the sea's edge a hair high, moon-glints with no moon, gulls that hang, the Gull far off bow-on, every animal still for six seconds); never explained, never in the demo, none while the Averted, the follower or the Edge is up."
PROGRESS: "Added frigatebird, pelicans, manta, fish school (src/wildlife.js) and six omens (src/systems/omens.js); not run in a browser yet."
Open for owner: the Gull silhouette sits close to the holding and mirror sails (kept apart by never overlapping); the horizon band is a guess in look.
