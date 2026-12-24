# World life 04: a harbour's rhythm and signs of life on the islands (2026-12-04)

Full game only. Nothing is saved: both features are pure functions of the world clock (`state.time`, `daynight.js tod`),
the day count (`state.dayN`), the seed and the dread. No new save state, no new strings, no sound.

## 1. A harbour's daily rhythm: `src/harbourrhythm.js`

What it adds (the crowd by phase, the walkers, the tavern lantern men, the noon hush and the fishing boats already exist and are untouched):

| What | When | Numbers |
|---|---|---|
| Lit windows | each house: on 17:24 to 19:48 (its own hour), off 21:18 to 00:42 (one house in eight keeps its lamp 4 hours more); one window lit in most houses, two in 45% | one flat glow quad per window (`mats.glow`, additive); colour warm `#ffd890` or amber |
| Early risers | one house in three lights again 04:30 to 07:00 | at 06:00 about a third lit, all dark by 07:30 |
| Tavern | all its windows 16:36 to 01:00-03:12 (own hour) | last to go as dread rises |
| Lamplighter | walks the quay from the pier to the square 17:36 to 19:12, lights the four street lamps as he passes; 05:12 to 06:36 walks back out and they go dark behind him | position is a function of the hour (`lamplighterAt`), no state |
| Street lamps | four posts along the dock axis (always standing), lit by the lamplighter's progress, all lit through the night | none in harbours with `noLamps` (Caravan Reef) |
| Market throng | two stalls and 4 to 10 people on the square 08:30 to 17:24; Tama keeps its noon slack (11:30 to 12:30, `regions.js SLACK_*`) empty | hidden in a harbour that is dying (`plenty <= -2`), in fever or fire |

Looks at the four hours: 06:00 a few lit windows and the lamplighter near the end of his round; 12:00 no lights, the throng
stands; 18:00 lamplighter walking, a quarter of the windows on; 23:00 half the windows and all the tavern's, no throng.

Horror by removing (`rt.dread`): `keepAt(dread)` falls from 1 at dread 0.12 to 0 at 0.5; each light has a rank and goes dark when the
share kept falls below it (tavern last, the pier lamp next to last). The lamplighter stops walking at dread 0.3, the throng is hidden
at 0.3. (Above about 0.5 the harbour goes into its dark mood anyway, `isl.isDark`, and everything here is hidden.)

Where in code: `rhythmAttach(isl, extra, d, ctx)` is called in the `Island` constructor of `world.js` (after the crowd);
`recordSpot(...)` is called from `houseKind` in `world.js`, so every family house of a harbour is recorded in `extra.spots`
with its family. Window positions per family are tables read from `housefamilies.js` (chattel, gable, bermuda, stilt, classical;
taverns have their own; church, bell tower and warehouse stay dark). If a family's windows move, change the tables
(`plainWindows`, `TAVERN_WIN`). Haven Hesk (`fogHaven`) is left to its own code.
Performance: one mesh per harbour (about 30 quads), colours rewritten only when the key (10 game minutes, dread step) changes;
one lamplighter mesh, one throng mesh (visible only in its hours).

Test: `?autostart=1&fresh=1&shot=1&nomate=1&time=0.25` (06:00), `0.5`, `0.75`, `0.96`, standing off Harbour Tama (0,-118) and Velto
(-232,-128); `rt.forced = 0.3` for the thinning.

## 2. Signs of life on the islands: `src/islandsigns.js`

A castaway on about two eligible islands in five (`ONE_IN` 0.4; most jungle and rocky isles are steep or hand-made landmarks, so in practice it is the low sandbars: about two per 50 islands). One cycle is 14 to 19 days (per island) with its own phase; from the day count:

| Day in cycle | On the beach |
|---|---|
| first and last | nothing: a beach that was empty yesterday |
| 1 | a fire ring of stones, ash and burnt sticks |
| 2-3 / 4-5 / 6-7 / 8 to P-3 | the hut: two posts and poles lying ready / a ridge pole and rafters / half the thatch / the whole thatch, a fish rack |
| P-2 | the castaway is gone: a fallen frame and a heap of thatch |

The fire burns on 4 days in 5 from day 1 to P-3. A burning fire glows (one small orange blob and a flat pool on the sand, `mats.glow`)
only at dusk and night and goes out at its own hour (22:30 to 03:00); by day it is a ring of stones. Smoke: six slow puffs
(about 25 s each, opacity at most 0.5, they lean downwind) in a window of the day (3.5 to 8.5 hours, starting 07:00 to 11:00),
for the nearest two islands within 520 only. Never at night.

Rules it keeps: jungle, rocky and sandbar only; not a harbour, landmark, the hut's isle, a named place, a treasure isle (its arch and
digging beach), Haven Hesk, the Halved Isle's fog bank (`flora.js inBank`), an island with an existing camp or tide wreck (`secrets.js roll`
is passed in as `skip`, so the smoke of `secrets.js` and this never share an island), an island of island-dread 0.55 or more;
the spot is the first level sand found going round the shore (height 0.3 to 1.6 and below 40% of the island's height, a 3 unit ring
within 0.55 of it), so never a slope or a summit. All vanishes at global dread 0.6 or when the island goes dark.
Clutter: one sign per island, about a minority of the low sandy islands, the models are small (the hut about 3 across, 300 triangles at most).

Flora and digging: the camp sits on the beach band at 0.74 to 0.9 of the shore radius where the flora puts only low plants; the dig is a
2D screen on treasure isles, which are excluded. If a palm happens to stand in the camp it is a camp under a palm.

Where in code: `main.js` builds `IslandSigns` after `Secrets` and updates it after `secrets.update` (two lines). The camp meshes hang on
`isl.group`, so they go with the island.

Test: `__game.world.desc(cx, cz)` over the cells and `planOf(d)` from `islandsigns.js` lists the islands with a sign; `stageOf(plan, dayN)`
says what shows on a day. Set `state.dayN` (and `state.time = 0.8` for the glow) and sail to the island.
