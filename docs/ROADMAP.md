# HOIST roadmap: from demo to complete game

The demo (Tama, Velto, the first hut throw, no dread) is done and in playtest. This is the plan for the full game. Tick items off as they land. The story's truth is `docs/CANON.md`; what exists lives in `docs/PROGRESS.md`.

## Where we are (2026-11-14)
| Area | State |
|---|---|
| Sailing, wind, weather, day/night, moon and low-water nights, the anchor (no tides since 2026-11-26) | Built, polished |
| Tutorial, quiet start, intro cinematic, Mara | Built; interface fixes after a UI critique are in; needs a fresh playtest |
| Harbours, jobs, passengers, crew, shipyard, fishing, dice, encounters | Built |
| The captain's log (Chart, Orders, Ship's book), the slip, the portolan chart | Built 2026-11-11 |
| Demo story: Perrin's riddles, three small wrong things (the oar was cut), the hut, the first throw, the diver | Built; 16 goals in the demo, 21 with Perrin's five letters after the hut |
| World after the demo: strata, 13 places, 17 clues, capabilities | Built (docs/WORLD_REDESIGN.md) |
| Dread arc and full-dread effects, the seven threads | Built, hidden in the demo |
| The ending: the Table by the Water, four actions, six endings | Built 2026-11-11; ending texts are drafts |
| Mara's memory of her village | Built 2026-11-11 (four pieces) |
| After the hut: Perrin's five letters, one per region; the Table open to every captain who has thrown; endings with an epilogue, credits and return to title | Built 2026-11-13; letters, epilogues and credits are drafts (`docs/WRITER_TODO.txt`) |
| Regions you can tell apart: each region's light and things on the water, slow crossings | Built 2026-11-13 (`systems/regionlook.js`, `regiondecor.js`) |
| Regions that play differently: Crown deadlines and record, Free Cays nights, Reef salvage (coral off with the reefs), Lantern oil and dead lights, Drowned coinless harbours on low-water nights (belt off); a harbour in every region's Shoals | Built 2026-11-13 (`regions.js`, DESIGN.md); numbers untested in real play |
| The Catch book: a pixel portrait of every fish and a card per species | Built 2026-11-13 (`fishart.js`) |
| Harbour boats on a side jetty (no pinning at the main pier) | Built 2026-11-14 |
| Audio | Stage-1 band, tavern, hut and night stems in; later stages and many effects are stand-ins or silent on purpose |
| Biomes, walkable islands, harbour mini-quests | Concepts only |
| Save slots, settings, accessibility | Basic only (gamepad works) |

## Since then (to 2026-12-26)
The table above is the state of 2026-11-14. Since then: the demo is retired; harbours are the menu; parts are built from materials; ships
call out; each sea has its own fishing fight; the six of the seven seats; fifteen harbours drawn by hand; the great anglerfish of Grander
Bay with its own fight, then the kraken, great shark and colossal crab (drawn from the owner's sheets); three hitpoints; short words
with ships; a weathered board. Day by day: `PROGRESS.md`.

To play by hand next: the four great ones' fights (hard in the right way? slow players rarely win the kraken and the crab) and their
movement on the water, whether three hitpoints is fair (one fire sinks a new ship), the two-day wait, the new harbours on foot and under sail, the
ship prompts. Not refreshed for these changes: the artbooks.

## Next, in order
1. The owner plays one fresh voyage to the hut and notes: minutes to the hut (target under 45), which of the three small wrong things were noticed, whether hearing of and digging a second chest is a chore.
2. The writer works through `docs/WRITER_TODO.txt`: the ending texts, Perrin's letters, the epilogues, the thread clue lines, the credits.
2a. A real playtest of the regional rules: are the Crown deadlines fair, (the Drowned belt and the coral are off with the reefs, 2026-11-26: nothing to judge there until they return)
3. Make the gentle ending findable: a rumour or a Mara line that points at the music at night.
4. Decide the open points in `docs/CANON.md` section 8.
5. Check every screen in the new typeface (harbour, pause, tavern games, the Table) for text that no longer fits.

## Phase 0: finish the demo (now)
- [ ] Collect survey answers and friends' feedback (survey artifact, `responses` is still empty)
- [ ] Fix every blocker found (softlocks, confusing text, performance)
- [ ] Watch a stranger play the first 15 minutes without helping; note where they stall
- [ ] Decide what the demo teaches the next phases (pacing, text length, difficulty)

## Phase 1: tighten the core loop (before adding content)
**Gameplay**
- [ ] Balance gold, prices, upgrade costs and job pay over a 3 to 5 hour run
- [ ] Make sailing the main joy: wind shifts, tacking, gusts readable and fun at speed
- [ ] Combat pass: raider variety, cannon feel, escape and repair rules; keep it rare and optional
- [ ] Decide whether trading / selling relics is in (backlog idea) and design it once
- [ ] Hull, cargo and cannon upgrades (backlog)
**Onboarding and UX**
- [ ] Full controls rebinding and a proper settings menu
- [x] Gamepad support (`src/gamepad.js`)
- [ ] Accessibility: reduce flicker and wobble, text size, colour-safe wind ring, subtitles for sounds
- [ ] Mobile/touch pass (buttons exist, not tested on real devices)
**Technical**
- [ ] Multiple save slots, save versioning and migration
- [ ] Performance budget: target frame rate on a mid laptop and a phone; cull and LOD the world cells
- [ ] Automated smoke test (headless boot, tutorial run, no console errors) in CI
- [ ] Split `main.js` (very large) into modules: HUD, onboarding, story hooks, world loop

## Phase 2: Act 2, the sunny world gets bigger
**Story**
- [ ] Act 2 beats from the Story Bible: rumours of The Drowned, Perrin's later riddles, Mara's village thread starts
- [ ] The Pained Raven seeds (name inside the hull, bottles on your route)
- [ ] Side stories 1 to 12 in `PROGRESS.md`: pick 5 to build, link them loosely
**World and content**
- [ ] Harbour mini-quests (kitten, cake, the other kitten)
- [ ] More villages with customs and local charts; more species per region
- [ ] Biomes: coral reef, rain forest isle, sunken area (concepts exist; keep clear of Dredge)
- [x] A forest isle exists: Hollowgreen (hand-made, landmarks.js); the forest bed plays near it
- [ ] Big forest islands you can step onto: mark them `desc.forest`; the `forest` ambience cue is already in and plays very quietly once you are ashore there (`forestLevel` in main.js)
- [ ] Optional: walkable beaches, towns, cave mouths
**Gameplay**
- [ ] Encounter deck: more cards, advantage/disadvantage sources, hut-roll effects
- [ ] Crew personalities with timed stays and small stories

## Phase 3: Acts 3 and 4, the descent
**Story**
- [x] ~~The lady's errands~~ cut 2026-11-11: the story after the demo is told by going places
- [x] Mara remembers her village in four pieces (decided 2026-11-11, `src/table.js`); still open: she says wrong things, stops answering hints
- [ ] Hut changes on later visits (candles, second chair, darker die, ledger with your ship)
- [x] The book weighs the last throw; She Rises runs the Eye sequence
**Horror systems**
- [x] Strata replace the single dread range (`STRATA` in `palette.js`); still to tune against real playtime
- [ ] Choice-driven dread, not only distance
- [ ] Ten full-dread effects one by one: check each is scary, readable and skippable
- [ ] Rule: horror stays implied, never explained; review every new line for that
**World**
- [ ] The Drowned sectors, wrong harbours (twin harbour), the island that moves

## Phase 4: the ending
- [x] Ending logic from the last throw and the book: Long Sleep (20), Good Dreams (10 to 19), She Rises (1 to 9), weighed by earlier throws
- [x] Six endings at the Table (throw x3, the tune, sit, leave); texts are drafts
- [ ] Epilogue and the new-game-plus hint (what stays, what resets)
- [ ] Credits and a clean return to the title

## Phase 5: audio, art and feel
**Audio**
- [ ] Replace synthesised stand-ins with final music and sounds (drop-in files, mixer ready)
- [ ] Adaptive music across the five dread stages
- [ ] Mara's voice grunts/cheerful sound pass; harbour ambience per village
**Visuals**
- [ ] Style review against `docs/STYLE.md` (dither, grime, no thin lines) across all new content
- [ ] Fish, villager and ship art pass for variety; shipyard parts and flags
- [ ] Title screen, logo, loading and pause polish
**Writing**
- [ ] Full text pass for tone, length and typos; QUOTES.md kept in sync
- [ ] Localisation decision (English only vs. later)

## Phase 6: testing and release
- [ ] Closed beta with 10 to 20 players; survey after each act
- [ ] Bug triage list, softlock hunt through every goal order (players do things out of order)
- [ ] Cross-browser and device checks (Chrome, Firefox, Safari, mobile)
- [ ] Decide platform: itch.io page / own site / Steam via wrapper
- [ ] Name and branding: the game is called HOIST and the title screen says so; repo and file names still say Pocket Pirates
- [ ] Store page: trailer, screenshots (the intro cinematic helps), short description
- [ ] Press kit and a launch plan

## Backlog (built or designed, not in the game)
- [ ] **The Edge, the hole in the sea** (owner, 2026-12-29: taken out of the game). The code stays (`systems/edge.js`, `edgeworld.js`);
      `EDGE_ON` in `core/config.js` brings it back with the Table's drawing and questions. Dev: `__game.edge()`. When it returns, restore
      its nodes in `tools/workshop/src/story/links.js`, its button in the Dev Studio and `systems/edge.js` in `scripts/story_export.py`.
- [ ] **Paint your sail and flag** (owner, 2026-12-24: on the backlog, not in the game yet). Built and then taken out: commit
      `df98e93` on `claude/elegant-rubin-to9z4n` (grid, 64 colours, live preview at the shipyard). To bring it back, cherry-pick it,
      or revert the commit that took it out. Smoke test passed then; never tried on a phone or a real pad, or across a reload.
      Open: whether free painting cheapens the sail cloths and pennant colours found at sea.
- [ ] Shipyard turntable labels name the wrong side of the ship (`ui/camera.js`, "port" shows starboard). The fix is in the same commit.

- [ ] **The village tavern games** (owner, 2026-12-29: "remove ... for now"): bells, nets, skipping stone, kite, auction, coconut shy, lanterns, arm-wrestle (`localgames.js`, `LOCAL_GAMES_ON`). The festival days stay; bringing the games back needs a redraw in the tables' style.

- [ ] **The one-time island caves** (larder, grotto, niche; owner, 2026-12-29: out "for now"). Code, scenes and rooms stay (`caves.js`,
  `tables/deeps.js`); `CAVES_ON` in `core/config.js` brings them back. Dev Studio can still open the scenes.

## Risks to watch
- **Scope:** the story is large. Cut side stories before cutting the ending.
- **Information overload:** every new feature needs the quiet-start rule (`laterOK()`), one thing at a time.
- **main.js size:** the longer it waits, the harder the split. Do it at the start of Phase 1.
- **Procedural horror needs hand-tuning:** schedule real playtime for the dread arc.
- **Demo spoilers:** keep the demo free of full-game secrets until release.

## Suggested order
1. Phase 0 and 1 together (feedback, balance, refactor, save slots)
2. Phase 2 content in small drops, each playtested
3. Phase 3 and 4 once the world is large enough to descend through
4. Phase 5 in parallel from Phase 2 on (audio is the long pole)
5. Phase 6 last, with a beta before any public release
