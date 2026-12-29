# Pocket Pirates (HOIST)

A wholesome little PS1-style pirate sailing game that slowly turns into cosmic horror.
Browser game: Three.js + Vite, no art assets (everything is generated in code).

```bash
npm install
npm run dev        # http://localhost:5173
npm run build      # static build in dist/
```

## Controls
| Key | Action |
|---|---|
| A / D (or arrows) | steer |
| W / S | set / reef sails (with oars out: row forward / back water) |
| G | oars out / in (row in a calm or to the pier) |
| 1 / 2 | pick a choice on an encounter card |
| Space / H | tavern dice (Tama's water and the Drowned): roll / hold (Space also throws the die at the hut) |
| Space, H / S / D, L, 1-3, arrows | the other seas' tavern tables: blackjack, the fruit wheel, liar's dice, three cups (the buttons show their keys) |
| arrows or WASD, E or Space | on a dig: move and dig (or click a square); hold E to leave |
| C (near a great one, with its gear) | take up the fight |
| C | fish: cast, hook the bite, strike on the ring (in deep water hold C / Space on the green instead) |
| Space / Enter | continue / close Mara's text |
| Space | fire cannons (later in the story) at an attacking raider (auto-aimed) |
| Y | ask Mara (first mate) for a hint |
| E | interact: harbour (at the end of its pier), dig for treasure, salvage wrecks, go ashore, hail passing ships. Under way, E drops the anchor first and the action starts by itself |
| Esc or P | pause menu (resume, controls, log, sound) |
| M | captain's log, three bookmarks along the top: Chart, Orders, Ship's book (keys 1-3 or arrows; Up/Down turn pages; J opens Orders); the Ship's book holds the Catch book, a card and a portrait for every fish |
| mouse drag | tilt (up/down) and orbit around the boat (sideways); Z / X also orbit, V resets, R / F tilt |
| wheel | zoom |
| H | hide HUD |
| Q | show / hide the mission tracker and the orange target arrow |
| E (at sea, sail torn, ship stopped) | patch the sail with a kit; without one, dock at any harbour |
| L (or click the flame, or press the left stick) | lantern on / off: it lights by itself at night, in fog and in storms while it has oil; put it out to save oil and sail by the moon |
| click on the chart | put a pin there; the compass follows the newest pin until you reach it (click it again to unpin) |

**Controller** (any standard pad: Xbox, PlayStation, Switch Pro, Steam Deck; `src/gamepad.js`): left stick or d-pad steer and
set sails, A interact, B back, X fish, Y log, RT strike / fire / continue, LT oars, LB / RB or right stick orbit the camera,
View tracker, Start pause, left stick press lantern. In menus and the dig grid the d-pad is the arrow keys.

Wind matters and shifts over time: sailing downwind is fast, straight into it is slow. A day/night cycle runs (11.5 min per day: long days, short nights). Rent a tavern bed (Tavern sign, from 17:00) to sleep until morning. Earn gold from treasure, wrecks, salvage, charting and delivery jobs, then build better sails, lantern and hull at a shipwright from materials you buy or gather. Weather, wildlife and other ships roam the sea, and lighthouses only light at night. Sound and music are recorded files in `public/audio/` (the stage-1 band builds up quest by quest, a muffled tune plays in harbour taverns, raider fights add a battle layer); effects not on the chosen list are silent on purpose (see `docs/AUDIO.md`). At the start only what the current quest needs can be clicked; the rest of the interface opens as the story goes on. Touch devices get on-screen buttons.

## Danger and the great ones
The Gull has 3 hitpoints and gains one with each hull level. Every hit takes one. A great one can sink her; she comes back at the last harbour she lay at.

Four great ones, one in each bright water, far out in open sea: the great anglerfish (Grander Bay, by night), the kraken (The Sai), the great shark (Haven Calell, by day) and the colossal crab (Port Galia, once its tavern is mended). Each is a side quest: hear of it in the tavern, have its gear built, win its own one-button fight and tow it home for a feast, pay and reputation. Coming close without the gear costs planking.

## The dark hut
Somewhere out past the fog there is an island with a black hut on stilts. Knock (E). The old woman inside lets you throw her twenty-sided die once a day: 11 or more wins a small prize, 9 or less... she writes something down. Every throw is remembered. Story notes: `docs/PROGRESS.md`; style rules: `docs/STYLE.md`.

## Full dread (testing the effects)
The worst water (far from home) has ten extra effects. For testing, open the game with `?dev=1`: then Pause (Esc) → **Full-dread effects (test)** lists them all:
- **ON/OFF** switches each effect (saved), **All on / off** flips them all.
- **Try** jumps straight to full dread with only that effect running (press `0` in game to stop).
- **Go to full dread now** runs every effect that is ON together.
- Leviathan has an extra **Ending** button that plays the "Eye awakens" sequence (it also triggers on its own after ~2.5 minutes at full dread).

Glass calm · Corrupted HUD · Mad wind meter · Mara breaks · Lighthouses stare · Watchers (4 styles: distant shapes, pale villagers, tall thin ones, waders) · Living map · Time loop · Wrong ocean · Wrong catches · Leviathan & the Eye

Dread depends on where you are (by stratum, and the worst you have sailed into lingers); it does not build up over time (only the Eye opening at full dread is time-based).

## Debug / preview
- With `?dev=1` (or in `pocket-pirates-dev.html`) only: a dev bar at the top sets the quest (dropdown, `<` `>`, keys `,` `.`), the hour (Dawn / Noon / Dusk / Night, keys `1`-`4`, `[` `]` step) and the dread (slider; `auto` or `0` returns to dread by distance from home); `F6` weather, `F7` finish the quest, `F8` sound mixer, `F9` sound studio, `` ` `` debug line.
- URL params: `?seed=42`, `?dread=0.8`, `?fresh=1` (ignore save), `?hud=0`, `?zoom=24&pitch=0.7`, `?x=0&z=-50&h=0`, `?time=0.8` (0 = midnight, 0.5 = noon).

## Docs
- [docs/CANON.md](docs/CANON.md): what is true in the story, the decisions, what is open (one page)
- [docs/RULES.md](docs/RULES.md): standing rules for every change
- [docs/DESIGN.md](docs/DESIGN.md): how the systems work, tunables, backlog
- [docs/STYLE.md](docs/STYLE.md): the look; [docs/AUDIO.md](docs/AUDIO.md): the sound and the cue list
- [docs/STORY_MASTER.txt](docs/STORY_MASTER.txt): every line in the game with an ID (generated: `python3 scripts/story_export.py`)
- [docs/PROGRESS.md](docs/PROGRESS.md): what was built; [docs/ROADMAP.md](docs/ROADMAP.md): what comes next

## Fonts
Pirata One (titles and place names) and Jersey 10 (text), with DotGothic16 as the fallback: SIL Open Font License, bundled in `public/fonts/` so the game works offline.

## Single-file builds
`npx vite build && python3 scripts/single.py` writes `pocket-pirates-full.html` (the whole game for playtesting, no test tools) and `pocket-pirates-dev.html` (mixer on F8, Sound Studio on F9, test tools); `python3 scripts/single.py mobile` the phone version. There is no demo build. A new voyage opens with a short camera intro and a quiet, step-by-step tutorial led by Mara; see `docs/DESIGN.md`.
