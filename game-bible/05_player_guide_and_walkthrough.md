# HOIST: Player Guide and Complete Walkthrough

Game Developer Master Bible, file 05. Written 2026-12-04 from the code (the code is the truth), `docs/CANON.md`, `docs/RULES.md`,
`ARCHITECTURE_AND_LORE_GUIDE.md`, `docs/HOIST_GUIDE.txt`, `docs/guide/hoist_guide.html`, `docs/guide/COHESION_REVIEW.md`,
`docs/STORY_EXPLORATION.txt`, `docs/DESIGN.md` and `docs/PROGRESS.md`. Where an older guide disagrees with the code, the code won
and the difference is noted.

HOIST (the repository is Pocket Pirates) is a low-poly, PS1-style pirate sailing game that is played as a cosy Caribbean
exploration game and turns, unexpectedly, into implied cosmic horror. This file is for developers, designers, QA and writers. It is
complete on purpose and therefore full of spoilers.

---

## 0. How to read this file

### 0.1 Spoiler flags

Every section carries one flag in its heading line. Read only as far as you want to be spoiled.

| Flag | Meaning |
|---|---|
| `[SPOILER: NONE]` | Controls and mechanics a new player is shown by the game itself. Safe. |
| `[SPOILER: MECHANICS]` | Hidden numbers, formulas, optimal play. No story. |
| `[SPOILER: STORY]` | Plot, clue places, what the world means. |
| `[SPOILER: ENDINGS]` | What each ending needs and does. Read last. |

### 0.2 Status tags

| Tag | Meaning |
|---|---|
| `[VERIFIED]` | Read in the code in this pass (file named). |
| `[DOC]` | Taken from a design doc or the field guide and not re-read in code. |
| `[UNVERIFIED / OPEN QUESTION]` | Could not be confirmed, or is listed open in `docs/CANON.md` section 8. Never filled in by this file. |
| `[DRAFT]` | A player-facing line the owner has called a draft for the writer. |

### 0.3 Scope

Full game only (RULES 39a). The demo build (`window.__BUILD === 'demo'`) is a different game: no dread, the chapter fog wall holds
for ever, nothing from after the hut, no Table, no clue ledger; it ends 15 seconds after the diver (CANON 2026-12-02) and is no
longer tested (CANON header, 2026-11-28). It is mentioned only in short notes marked "Demo:".

### 0.4 Identifier convention (shared with the other four bible files)

snake_case prefixes: `quest_` (main goals as `quest_<objectives.js id>`, threads as `quest_thread_<name>`, patrons as
`quest_patron_<harbour>`), `mech_`, `loc_`, `npc_`, `region_`, `item_`, `ending_`. A code identifier is kept inside the id wherever
one exists. The full list with sources is the ID register at the end (section D).

### 0.5 Reading the numbers

Distances are plain world units measured from the pier of Tama (CANON 2026-11-13); the HUD never shows minutes. "Dread" is one
number from 0 to 1 that follows where the ship is, never the clock (CANON "earlier" row). A game day is 690 real seconds
(11.5 minutes; `daynight.js DAY_LENGTH`), a night is about four minutes (`oil.js`). Compass: north is the top of the chart, z
negative is north, x positive is east.

---

# PART A. THE PLAYER GUIDE

## A1. What you are doing `[SPOILER: NONE]`

You captain the Merry Gull, a small ship, with your first mate Mara. You never speak; people speak at you and Mara answers. You
sail, fish, dig for treasure, carry deliveries and passengers, trade, and talk in taverns. It is a cosy game. The further you sail
from home (Harbour Tama), the more the world goes wrong. Nothing is ever explained. The HUD stays wordless (RULES 16): the clock,
the place, the slip (the tracker card), the wind ring. Gold shows only on the Orders page and wherever it is spent (CANON 2026-12-02).

The game never points (RULES 11, CANON 2026-11-19 "T5"): no dot, no way line, no marker for a goal. Mara nudges, the world gives
signs, and you find things by looking. The one exception is the marks you set yourself (a chart pin, or a rumour pinned from Orders).
Pressing Y asks Mara for a hint; she also offers one on her own after 240 seconds without progress `[VERIFIED objectives.js stall > 240]`.

## A2. Onboarding: the first minutes at Tama with Mara `[SPOILER: NONE]`

You start at sea off Harbour Tama. Mara tells the first goals one line at a time, each when you have done the last thing
(`objectives.js MAIN_GOALS[0].intro`, driven by `onbTick` in `main.js`). The fog holds you in: while the chapter is I or II you
cannot sail past 430 units from Tama.

| Minute | What happens | What to do |
|---|---|---|
| 0 | Mara: "Morning, Captain! I am Mara, your first mate..." The Gull starts moving. | Nothing yet; read. |
| 0 to 1 | "A and D steer her, and the wind does the rest." Then she explains the wind ring: gold is fast, red is slow, the little triangle is the bow. | Steer with A and D, let sails out with W. |
| 1 to 3 | Goal 1, **Find your sea legs** (`quest_sail`): sail 100 units. Done on distance, not on Mara finishing. | Keep the triangle on the gold part of the ring. Beam reach and downwind are fast. |
| 3 to 5 | Goal 2, **Make landfall** (`quest_harbour`): bring her to the end of Tama's long wooden pier and press E. | Slow down near the pier (S reefs the sails; G puts the oars out for the last metres). |
| 5 | The harbour screen opens for the first time. A letter icon sits on the Board sign: Perrin's letter. | Press 1 for the Board, take the letter. It is read where it is taken (RULES 19). |
| 5 to 8 | Goal 3, **Follow the riddle** (`quest_dig`): Mara says to press M and open Orders to read the riddle. | Open the log (M), read the riddle, find the right shore of Hollow Cay Galen and dig. |
| 8 to 15 | You reach the treasure isle, press E on the right beach, and play the dig. The first beach is always sand and kinder than later ones. | Dig squares: darker, wetter sand means closer. Two stones break the shovel. |
| 15 | A chest. Gold. Goal 4, **Spend your loot** (`quest_upgrade`). | Any shipwright: harbour screen, tab 4. Buy anything. |

Interface gating (`gates.js`): at the start only what the current goal needs can be clicked. Every other sign, button and log tab is
greyed and answers a click with one short line, and each opens when the goal that first needs it comes up. The Board opens at
`sail`, the Shipwright at `upgrade`, the Market at `calm`, the Tavern at `tavern`; log pages open at `sail` (map, goals), `dig`
(journal, riddles), `upgrade` (ship), `job` (quests, standing) `[VERIFIED gates.js]`. Once all main goals are done, everything is open.

Tutorial exceptions: the harbour sign and button for the Shipwright and the Board are visibly marked for the first few goals only
(`mark: [...]` on `dig`, `upgrade`, `job`, `tavern`); later goals are never marked.

## A3. Controls `[SPOILER: NONE]`

### A3.1 Keyboard (defaults)

Every key can be remapped on Pause > Settings > Keys except those reserved: Esc, P, Enter, Tab, arrows, digits, F-keys, Backquote,
Comma, Period, brackets, modifier keys `[VERIFIED input.js RESERVED]`. On-screen prompts follow your keys and your device.

| Action | Key | Notes |
|---|---|---|
| Steer to port / starboard | A / D, Left / Right | Hold. |
| Let sails out / reef them | W / S, Up / Down | W trims in more canvas, S reefs. With oars out: row forward / back water. |
| Oars out / in | G | Unlocked in chapter II (goal `calm`). 2.6 units a second under oars, wind-independent. |
| Interact ("the one do key") | E | Dock, go ashore, dig, pick fruit, salvage, hail a ship, patch a sail, confirm the race, board. Works under way: the anchor drops by itself and the action starts (RULES 18). |
| Fish | C | Cast meter, cast, hook, strike. Also under way: the anchor drops first. Unlocked in chapter I (after landfall). |
| Strike / fire / go on | Space | Moves Mara's line on; fires cannons while a raider is engaged (then it only fires); strikes in fishing and dig. |
| Mara's line: skip | Enter | |
| Lamp on / out | L | Out saves oil. |
| Captain's log: chart | M | Open on the tab Mara sent you to, if any. Four bookmarks: Chart, Orders, Ship's book, Sea chest (RULES 12). |
| Orders (quests) | J | |
| Tracker slip show / hide | Q | |
| Follow the next order | T | The tracker follows the next order. |
| Ask Mara for a hint | Y | |
| Round shot / chain shot | B | Once cannons are unlocked (chapter III). |
| Camera tilt | R / F, mouse drag | |
| Look left / right / ahead | Z / X / V | |
| Zoom | mouse wheel, - / = | |
| Hide HUD | H | |
| Help overlay | F1 | |
| Pause | Esc or P | Opening the log or pausing never ends a dig or a fishing fight; they wait. |
| Harbour screen tabs | 1 Board, 2 Market, 3 Tavern, 4 Shipwright; arrows cycle; E leaves; M opens the chart | `[VERIFIED main.js order = board, market, tavern, wright]` |
| Log bookmarks | 1 to 4; Up / Down or PageUp / PageDown turn pages; M closes; J jumps to Orders | |

Dev and test keys (F4, F6, F7, F8 mixer, F9 Sound Studio, F10 Dev Studio, digits 0 to 4, Backquote, Comma, Period, brackets) work
only with `?dev=1` and are not part of the player game.

### A3.2 Gamepad (standard mapping)

| Control | At sea | In a screen (pause, harbour, log, shipyard, cards, title, endings) |
|---|---|---|
| Left stick | Steer (analogue, curve 1.5, dead zone 0.15), up / down = sails | Move the focus |
| D-pad | Arrow keys | Move the focus |
| A | E (interact) | Press the focused button |
| B | Nothing | Back one level, then close |
| X | Fish (C) | |
| Y | Captain's log (M) | |
| RT | Space (strike, fire, go on) | Throw, roll, go on |
| LT | Oars (G) | |
| LB / RB | Look left / right (Z / X) | Previous / next tab or bookmark |
| Right stick | Look sideways; up / down zoom | |
| View | Tap: tracker (Q). Hold 0.6 s: ask Mara (Y) | |
| Start | Pause | Pause / resume |
| Left stick press | Lamp (L) | |

In a dig the left stick moves the grid by steps. In the tavern games A or RT plays (Space), stick and d-pad act as arrows, X / Y bid or
let go (1 / 2). Rumble is optional (Pause > Settings > Display) and plays only for bites, catches, hits, bumps, the anchor biting and
sail strain; never for anything frightening (`input.js RUMBLE`) `[VERIFIED gamepad.js input.js]`.

### A3.3 Mobile (the phone build, or any coarse-pointer screen)

Landscape only (a "turn your phone sideways" card in portrait). The touch pad is always on `[VERIFIED index.html #touch]`.

| Button | Does |
|---|---|
| Left-arrow, right-arrow (bottom left) | Steer |
| Up-arrow, down-arrow (bottom right) | Sails out / reef |
| E (bottom centre) | Interact; also leaves a harbour screen; presses a dig square |
| Rod | Fish (hold while reeling) |
| Cannonball | Fire cannons |
| Chain icon | Switch round / chain shot (B) |
| Letter icon (left) | The log and chart (M) |
| Boat icon (right) | Oars (G) |
| Pause (top) | Pause |
| One finger drag | Look; two-finger pinch zooms (`ui/camera.js`) |

The mobile build drops key letters from Mara's text and uses a smaller HUD (`Mate.say` strips " (E)" style hints). Build with
`python3 scripts/single.py mobile` (CLAUDE.md).

## A4. Sailing mastery `[SPOILER: MECHANICS]`

### A4.1 Wind and the ring

The wind wanders slowly; it no longer announces its shifts in words and crossing a region shows no banner. The HUD wind ring shows
it: gold parts mean she sails well, red means she crawls, the little triangle is the bow (objectives intro). Gusts show as dark
patches on the water and give a short speed boost (the "caught cat's paw", `seaplay.js`); current lines show as foam streaks.

`ship.js` computes speed as `MAX_SPEED * speedMod * trim * windStrength * eff * slopeFactor` where `eff` falls from 1 to the sail floor
as the angle between heading and the wind direction passes 0.6 pi toward 0.95 pi. In plain terms:

| Point of sail | Result |
|---|---|
| Running (wind behind) to beam reach | Fast. Best for distance. |
| Close-hauled, about 45 degrees off the wind | Still sails well; the gold edge of the ring. |
| Straight into the wind | Crawls (floor 0.2 plus 0.07 per Sails level). Tack instead. |

Tacking (goal `quest_tack`): keep the triangle on the gold edge, swing across to the other side every so often, keep the same overall
direction. Progress "upwind" is counted (60 units for the goal). Waves matter: climbing a wave face costs speed, running down one gives a
little (`slopeK`, `float.js`). A hard turn drags the hull (speed loss up to 22% of the way at full rudder). Leeway pushes her
slightly sideways with the wind on the sails.

### A4.2 Sails, trim and strain

W and S set the trim (0 to 1) at 0.6 per second. Do not leave full canvas up in a gale: in a real storm (storm above 0.6 and wind
strength above 1.0) with trim above 0.55 the sail strain builds; at 35% of `SAIL_LIMIT` (20 s, longer with better Sails) a warning
shows ("The canvas is straining"), and at the limit the mainsail tears: two thirds speed until a patch kit is used (stop, E) or a
harbour sailmaker mends it `[VERIFIED storybeats.js sailTick]`. Reef (S) as soon as the warning shows. A rum meal cuts strain
by 60%.

### A4.3 Oars

G puts oars out (sails furled; oars take 1.4 s to deploy). W pulls, S backs water. Slow (2.6 units a second times your speed mod)
but independent of wind and current. Uses: dead calm (goal `calm`), the last few metres to a pier, Crown lanes straight into the
wind (a counted clean arrival), Glass Lagoon at any hour, the Ribs in the lull between breaker sets, and escaping a raider that is
alongside a slow ship. The lamp burns 15% less oil while rowing.

### A4.4 Anchor and E

You never stop the ship by hand (RULES 18). Press E or C under way: `anchorTick` and `HEAVE_KINDS` (spice, board, gear, thread,
spring, cave, treasure, fruit, wreck, landmark, patch, supper) drop the anchor, wait for way to come off, and start the action. The
last thing in reach stays usable for 0.6 s after you leave it; an E pressed a quarter-second early still counts; a running
action keeps its target even if a boat drifts past `[DOC HOIST_GUIDE 4]`. Docking lays the ship alongside at rest and clears your
speed. Hold E under a second on a dig beach to pack up (counts as a failed dig).

### A4.5 Fog, lamp, night

Lights carry through night fog (RULES 24d), except inside the Halved Isle's bank. At night with the lamp lit the near water is
bright and far lights are faint inside your own glow; with the lamp out the near water goes black and after about 2.5 to 3 seconds
the far windows and lantern strings come up bright and carry twice as far (`regions.js FAR_*`). Mara says so the first time. Use
this to find harbours at night.

### A4.6 The sea's size and the walls

Home Sound is 0 to 450 units; the Shoals 450 to 800; the Trade Belt 800 to 1150; the Slack 1150 to 1550; the Dim 1550 to 1950; the
Lid 1950 to 2400 (`palette.js STRATA`). Before the first throw a fog wall at 430 / 430 / 820 / 1250 / 1650 / 1650 (per chapter I to
VI) holds you in. After the first throw the walls are only at 1650 and 1950 (see section B3). If a wall catches you, the helm
stops answering and the fog hands you back toward Tama; the furthest you really sailed is kept (`state.story.reach`).

## A5. Money and trade optimisation `[SPOILER: MECHANICS]`

### A5.1 Where gold comes from

| Source | Amount | Notes |
|---|---|---|
| Main goal rewards | 12, 12, 36, 18, 24, 24, 30, 24, 24, 18, 12, 36, 30, 18, 18, 0, then 25 x 5 | `objectives.js reward`. Total 17 + ... see B1. |
| Deliveries | Board; deadline in Crown (`deadlineFor = dist/6 + 60` seconds) | On time 1.45x, late 0.55x in the Crown; 15 s of grace. |
| Passengers | Board; the first fare is paid for two berths (double) | They talk on the way. |
| Commissions (odd jobs) | Fish, fruit, lost crates, a raider, a sighting | Up to three at a time. |
| Treasure | Dig chests; Crew upgrade adds +20% per level to loot | The first chest is 120 gold `[DOC PROGRESS 2026-12-04]`; later chests also hold a find about two times in five. |
| Fish | Sold at a market; price per kg by species (`FISH`) | See the catch table below. |
| Fruit | Pick with E on jungle or sandbar isles | The Crown pays 1.5x for fruit. |
| Salvage | E on a wreck; Reef pays 1.5x (`SALVAGE_MUL`) | |
| Raider bounty | 40 gold per raider wreck in Reef waters, paid at the next Reef harbour | `regions.js BOUNTY`. |
| Hut throws | 11 and over: 10 + 2 x n gold (20 pays 40 more), 17 and over also a trinket | `hut.js settle`. |
| Sunday race purse | 30 for beating one boat, +10 for each other (30 to 60) | Weekly. |
| Patron steps | 40, 60, 95 gold, x (1 + the harbour's dread) | `patrons.js STEP_PAY`. |
| Tavern games | 12 (tier 1) or 30 (tier 2), doubled on the harbour's event day | `harbourlife.js gamePrize`. |
| Spices | Found only with the herbalist, never sold; base 46 to 90 | See A5.4. |

### A5.2 Fish by species `[VERIFIED fishing.js FISH]`

| Fish | Gold per kg | Dread range | Notes |
|---|---|---|---|
| Sardine | 5 | 0 to 0.75 | Common. |
| Red snapper | 7 | 0 to 0.7 | |
| Mahi-mahi | 7 | 0 to 0.65 | |
| Bluefin tuna | 3 | 0 to 0.6 | Heavy (8 to 40 kg). |
| Swordfish | 4 | 0 to 0.6 | |
| Golden grouper | 14 | 0 to 0.5 | Rare; the fishers' empty mark at home can give one in the afternoon. |
| Cuttlefish | 9 | 0 to 0.7 | |
| Pale lanternfish | 14 | 0.3 to 1 | Night only, dark. |
| Glass eel that remembers | 20 | 0.35 to 1 | Dark. |
| Many-eyed pike | 12 | 0.5 to 1 | Dark. |
| A fish shaped like a key | 60 | 0.55 to 1 | Dark, the best price. |
| Drowned angler | 6 | 0.7 to 1 | Night, dark. |
| Copper moonjack | 30 | any | Only while a lunar eclipse is on. |
| Black-noon ray | 26 | any | Only while a solar eclipse is on. |

The Crown towns grow nothing (fruit 1.5x); the Guild tends lamps, not nets (fish 1.5x at Lantern markets); the Free Cays' market is
busiest while they play at night (fish dear at night). Fish keeps a Drowned pier happy (A5.9). Bright fish from the Colour thread
sell for a great deal and mark you "salt-marked" (counts as harm in conduct, B9.5).

### A5.3 The market remembers (market pressure) `[VERIFIED trade.js]`

`mech_trade_pressure`. Each crate you sell in a water pushes that good's price there down by 0.07 (of base), each crate you buy pushes
it up by 0.05; pressure is clamped between -0.45 and +0.40 and fades by 0.06 per game day. The price is
`base x (1 + pressure)`; you are paid 90% of it (`SELL_CUT`). Selling a whole stack lowers each next crate's price in turn, so
`sellAll` pays less than `n x first price`.

| Constant | Value |
|---|---|
| `MADE_MUL` (a water's own product) | 0.55 of base |
| `WANT_MUL` (what a water wants) | 1.75 of base |
| `DRIFT` (weekly) | +/- 22% |
| `SELL_CUT` | 0.9 |
| `HOLD` | 4 crates, +2 per Hull level, +2 with the charter master |
| `RUMOUR_P` | a pier voice names the best route 30% of the time |

Worked example (Cloth, base 22, buying in the Crown where it is made: 22 x 0.55 = about 12; selling in the Free Cays which wants
cloth: 22 x 1.75 = about 38; you get 90%, so about 35 for the first crate). Four crates on a Hull 0 ship is 4 x about 23 net per
run before drift, less pressure: the fourth crate sells at about (1 - 3 x 0.07) = 79% of the first price. Rule of thumb: sell a
cargo in two ports rather than one; a run is worth more than two half-days of fishing.

| Water | Makes cheaply | Wants dearly | Luxury (sold only by a thriving harbour of that water, wanted dear elsewhere) |
|---|---|---|---|
| Crown | cloth | coir rope | Crown silver plate (62) |
| Free Cays | coir rope | cloth | Cays tobacco (40) |
| Reef | rum | salt | Reef powder (46) |
| Lantern Guild | lamp glass | rum | Guild candles (34) |
| Home (Tama) | salt | lamp glass | Tama linen (30) |
| Drowned | takes no coin | (their market gives what you lack and keeps one thing) | |

Base prices: cloth 22, coir 18, rum 20, glass 24, salt 14. Spices (pepper 46, saffron 70, cloves 52, blue salt 90) are only
found, never bought; wanted dear (x1.6) in named waters, x0.8 elsewhere, x1.25 more in Lantern harbours (`GOODS`, `basePrice`).

### A5.4 Spices `[VERIFIED trade.js, CANON 2026-11-24]`

Pepper grows on Cays jungle isles, saffron in the Mangroves, cloves on the Tide Rocks at low water, blue salt on Drowned shores. You
only find them with Old Tansy the herbalist aboard (earned by doing the Cays a kindness or three deliveries there). Carry them to
where they are wanted: pepper to Crown and Guild, saffron to Crown, cloves to Reef and Guild, blue salt to every water.

### A5.5 Trade optimisation checklist

1. Read the pier. A "docker" voice names where something sells well this week (the best gain from here, at least 8 gold).
2. Buy where a good is made (x0.55), sell where it is wanted (x1.75); never sell your whole hold into one port.
3. Spread: two crates here, two there. Pressure fades 0.06 a day, so a port you leave alone for a week is fully reset.
4. Wednesday is market day (+25% on sales, `isMarketDay`), and the Crown paper (Friday) names the week.
5. Haggle (fish or fruit at a market): a Talk check against DC 12 on a d20 (standing adds). Success +30% (a natural 20: +50%); failure -10% (a 1: -20%, and word gets round). The Kestrel's lamp does not affect this.
6. A hired trader (Odile Marr, 10 crates run) gives a better price on every crate.
7. Charters (B6.8) pay +8% in that water and unlock its luxuries at any of its harbours.
8. Thriving harbours pay more and sell the water's luxuries; dying ones charge more, pay less, sell nothing of their own (CANON 2026-11-25). Visit often, or neglect starts after three weeks away.
9. Never sell the crate an errand needs: selling at a harbour keeps back what an errand in hand needs.

### A5.6 The Drowned `[VERIFIED drowned.js, CANON 2026-11-26]`

Their harbours take no coin. A pier is awash under a grey film on ordinary nights; on a low-water night (the nights round a new or
a full moon) they fill the lamp, the sailcloth and the hull and keep one thing: the first thing to hand, a fish, then fruit, then your
newest treasure (the market row says which before you take it). Carry a cheap fish when you dock and your treasure stays aboard.

## A6. Upgrades and gear priorities `[SPOILER: MECHANICS]`

### A6.1 The seven upgrades (`upgrades.js`, three levels each)

| Upgrade | Cost (L1 / L2 / L3) | Effect per level | What it opens |
|---|---|---|---|
| Sails | 120 / 300 / 650 | +12% top speed, better upwind (floor +0.07) | Sails 3 (with Lantern 2) opens the 1650 wall |
| Rudder | 100 / 250 / 500 | +22% turn rate | Rudder 2 threads the gap into Glass Lagoon |
| Lantern | 80 / 200 / 450 | +15% sight at night and in fog; holds more oil (100 + 30 per level); L3 keeps the dark back (oil x0.8) and keeps the follower further off | Lantern 2: the Halved Isle's fog; the 1650 wall (with Hull 3 or Sails 3) |
| Spyglass | 100 / 250 / 500 | Zoom out wider (+16 per level), sight +40 | Nothing |
| Hull | 100 / 260 / 520 | +30 strength per level (100 base), fewer fires, storms 12% less, +2 crates of hold | Hull 2: the Ribs' breakers; Hull 3 (with Lantern 2): the 1650 wall |
| Cannons | 140 / 320 / 640 | +4 damage per level (base 14), reload 1.9 s minus 0.3 per level | Raider fights |
| Crew | 150 / 350 / 700 | Dig 20% faster per level, +20% loot value, fires out sooner | Nothing |

### A6.2 Gear: the diving bell and the ship's boat (`gearplay.js GEAR`, CANON 2026-11-23)

| Item | Costs | Sold at | Notes |
|---|---|---|---|
| Diving bell L1 (salvage bell) | 150 | any harbour | 4% flat speed cost aboard; 40 s of air |
| Diving bell L2 (deep bell, pump) | 320 | Reef Brotherhood yards only | |
| Diving bell L3 (lamp bell) | 600 | Reef Brotherhood yards only | A glass port and a lantern: the dark |
| Ship's boat L1 (clinker boat) | 120 (x0.7 in the Free Cays) | any harbour | Towed; drags 2% running free to 15% beating |
| Ship's boat L2 (lantern boat) | 300 | Lantern Guild harbours only | Into sea caves and at night |

Either can be left at a harbour until next time (only that harbour gives it back). A real storm (storm 0.7 and over) can part the tow
line (mean 45 s); the boat then comes ashore at the nearest known harbour and the next harbour says so; never lost for good. In deep
dread the towed boat can swamp and is lost (buy another). The rowing boat cannot be launched in big seas (past dread 0.75, or a storm
in dread 0.65 and over).

### A6.3 Recommended purchase order (derived from the gates, `[VERIFIED objectives.js strataGate]`)

1. First loot: Lantern 1 (80) or Sails 1 (120). Lantern 1 holds more oil and lets you sail at night; Sails 1 makes every run faster.
2. Before the first throw you cannot sail past the chapter wall whatever you buy, so spend on income: Sails (speed), Crew (loot), Hull 1 (hold +2).
3. After the hut and the diver, the two stands: Lantern 2 (280 total) and Hull 3 (880) or Sails 3 (1070): about 1160 gold, or use one of the four other ways through (B3.2).
4. Boat L1 (120) and Bell L1 (150): the cheapest two ways of reading three regions (home, Crown, Free Cays) for the 1950 wall: about 270 gold.
5. Cannons only if you mean to fight; they never gate the story.
6. Spyglass and Rudder are comfort, except Rudder 2 as one of three ways into Glass Lagoon.

### A6.4 Cosmetics and the sea chest

Cosmetics are found, never bought (CANON 2026-11-27): chests, wrecks and raiders' holds drop them into the sea chest (`chest.js
findLook`); any shipyard fits them free. The chest is the fourth log bookmark and appears when the first thing is put in it. Three
kinds: keepsakes with a use, finds for the ship, remnants (kept or sold; some buyers refuse, which is a clue to what they are).

Keepsakes with a use: **the Kestrel's lamp** (halves the bad weight on the last throw and halves the dread a low throw adds),
**a lead line** from the Ribs (holds the ship off a slick's shoal), **a lamplighter's shutter** from a Guild keeper's basket (the
eyes adjust faster with the lamp out). Finds: the Ribs' figurehead, the Cays' patched sailcloth, the lamp-room canvas from Hesk
Light. Remnants: a bell clapper (30 gold), a shell (refused), chart slips (5), a lamp glass (12), a die from the Marigold (refused),
a ledger key (8), a carved stone (refused), a length of chain (15), a bronze bowl (refused), a cup that says MERRY GULL (refused)
`[VERIFIED chest.js CHEST]`.

## A7. Survival `[SPOILER: MECHANICS]`

### A7.1 Raiders `[VERIFIED danger.js, raiders.js, combat.js]`

Only some ships are raiders (the Reef Brotherhood's chiefly; the Free Cays by day only). Cannons unlock in chapter III. Raiders
telegraph: 0.7 s before a shot you see a puff at her gun side and she holds her turn. Under half hull she lists and smokes; under 30%
(`SUBMIT_AT`) she strikes her colours and runs. Space fires (auto-aimed; the guns bear only on her sides; the weather gauge shoots
tighter).

| Number | Value |
|---|---|
| Threat by water (`REGION_THREAT`) | home 0.6, Cays 0.85, Crown 1.0, Lantern 1.0, Reef 1.25, Drowned 1.3 |
| Growth over days | x(1 + 0.5 x min(1, day / 30)) |
| Raider shot | 9 to 13 damage x threat; raider hull x(0.8 + 0.4 x threat) |
| Your hull | 100 + 30 per Hull level; your damage 14 + 4 per Cannons level |
| Round shot | holes the hull and sinks her |
| Chain shot (B) | tears the rigging: she slows, and with the rigging gone she strikes and can be boarded for her hold |

**Mercy (CANON 2026-11-28).** A beaten raider strikes her colours and runs. Letting her go is "spared": hold your fire until she is
hull down (within 230 she is still a target). Firing on her after she has struck is "hunted". Hunting costs your name in that water and
crew spirits (-0.1); sparing earns a little (+0.05). Both feed the record of deeds that Mara reads at the Table (section B9.5).

**The four named crews (CANON 2026-11-24, 2026-11-25):** the Red Widow (Reef, a tarred brigantine, Captain Vosk hunts a ship like the
Gull "lower in the water"; faster than the Gull; if she does not believe you are "not the one", choose: let her board and see how you
sit in the water, pay double, or fight); the Toll (Crown and Cays, a Dutch fluyt with a toll booth: pay, give a crate, bluff or
refuse); the Patience (a family on a patched sloop: help them and they settle in the Sandbar Cays' stilt hut; rob them and they
follow and may try at night); the Quiet Hand (deep water only, never hostile: asks for a named thing from the sea chest, then a number;
refused she keeps you company and, after 75 s unanswered, turns away and asks again later). Named ships never sink: they strike and are
boarded. Parley is the ship screen (E alongside).

### A7.2 Fire

A round shot that lands can set the deck alight (28% chance, less 13% of that per Hull level). The hull loses 1.4 per second for up to
9 seconds; hands (Crew levels, Hull levels) and rain put it out sooner (`rt.fire -= dt x hands x (1 + 2 x rain)`). Mara calls it once.
Do not stop to fight a fire; keep moving and let the crew work.

### A7.3 Boarding

A raider alongside (within 7.5) a ship going slower than 3.5 units a second or at anchor for 3.2 seconds puts men over the rail:
they take 15% of your gold and a crate from the hold and are gone. Get way on and pull off, or use the oars. At anchor you are most at
risk, which is why the anchor-on-E rule matters.

### A7.4 Storms and the deep

| Condition | Effect |
|---|---|
| A real storm with full canvas | Sail strain, then a torn mainsail (A4.2) |
| Broadside to big waves | Mara: "Turn into the waves, Captain!" |
| Dread above 0.65 | The swell grows by up to 40% (`DEEP_SWELL`); bows burying in a trough ship green water (a shudder, 20% speed lost) |
| Dread 0.85 and over, in a storm | The sea works at the hull: 1 hull lost every 6 seconds |
| Storm wear | Grows with dread, less with Hull (main.js) |

### A7.5 Sinking and founders (`mech_sinking`, `mech_founder`) `[VERIFIED storybeats.js sinkPlayer, deepseas.js]`

Outside the deepest water, at zero hull: a third of your gold, everything in the hold, stores cut to at most one day, crew spirits -0.3;
a fisherman drags you to the nearest harbour (Haven Hesk if its works are done and you are within 1200). In the deepest water (dread
0.85 and over) she founders instead: you wake at Tama at dawn the next day, the Gull at her pier, dry, her lines made fast in another
hand; the hold and the towed boat are gone. Never a game over. On the Charter Road you are brought home instead of foundering
(but see the note in B6.8: the road never reaches foundering water).

### A7.6 Lamp oil `[VERIFIED oil.js]`

Counts from goal `calm`. Burns only after dark (night over 0.35): `0.26 x (1 + 0.8 x dread) x (0.85 rowing) x (0.8 at Lantern 3)` per
second. A full lamp (100 plus 30 per Lantern level) lasts about a night and a half. In Guild waters the lamp burns 2x unless a lit
lighthouse is near (0.5x). Empty is never a game over: the lantern goes out, you see little, and you cannot fish in the dark. Oil is sold at
markets (0.42 gold a unit; Guild harbours pay 0.9 for oil); Wick fills it for nothing; a lone Guild rock's keeper trades a jar (20 oil)
for a fish at dusk. Lamp out (L) saves oil, and with practice you navigate by far lights (A4.5).

### A7.7 Stores, spirits, health `[VERIFIED voyage.js]`

Food and water run down one day per game day, plus 0.25 per hired hand; the casks hold 6 days, you start with 4 (`STORE_*`).
Markets sell days at 3 gold each; Hollowgreen fills water; a fish or fruit puts a little food by. Empty never kills: it sours the crew.
Spirits (0 to 1, start 0.7) fall with sea time (-0.12 a day), storms (-0.6), hunger (-0.5), thirst (-0.8), night nerves, sickness; they rise at
docks (+0.1), a night's rest (+0.35), music in the Cays (+1.2), a raider sunk, a chest dug. Bands: glad above 0.65, steady above 0.4,
quiet above 0.2, sullen below. A sullen crew sails slower (0.82 of speed, SAIL_WORK), digs slower and reloads slower, and below 0.12 a
hired hand goes ashore at the next harbour (they wait there). Scurvy: after 3 days without fresh food fruit aboard is eaten; at 6 days
gums bleed and work is slow; at 9 days a hand is too sick and goes home. Rats take the stores unless the ship's cat is aboard. Fruit
keeps it off.

### A7.8 Night nerves (after the first throw, far from land, in the dark)

A light astern that keeps pace and is gone when you turn to it; a bell with no ship; a count of the crew that comes out one too many.
The lamp, a full crew and good spirits keep it back; dawn clears it.

### A7.9 The follower `[VERIFIED danger.js followerTick]`

`mech_follower`. At dread 0.68 and over, away from land (more than 70 from any), and not at dawn (about 05:20 to 07:10), a long dark shape
comes up under the water and keeps pace behind you; it never shows itself. Under way with the lamp lit it only follows. It strikes (9 to
16 hull, less 10% per Hull level, spirits -0.08) every 22 seconds of being exposed: speed under 3.2, anchored, or dark at night. Shallow
water near an island or dawn sends it down. A better lantern keeps it further off. The Crown's almanac and the Guild's blue lamp
(clue CL-L1-a: "the ship's lamp goes blue while it is near") warn of it. Rule: out there, keep moving and keep the lamp lit.

### A7.10 Dread management `[VERIFIED main.js felt, lullaby.js, palette.js]`

`mech_dread`: one number set by where you are, per the strata table (0 at Tama, 0.12 at 450, 0.28 at 800, 0.45 at 1150, 0.62 at 1550,
0.82 at 1950, 1.0 at 2400). Turning back is not a reset: out at sea the floor is `0.85 x the worst you have reached` (`dreadWithPeak`);
inside Home Sound (450 to 600 out) the floor lets go and dread follows distance again. A little more at night from the Trade Belt on
(+0.05). Stages (stage = floor(dread x 5) + 1):

| Stage | Dread | Looks |
|---|---|---|
| 1 | 0 to 0.2 | Sunny, gulls, shanties |
| 2 | 0.2 to 0.4 | Paler, quieter; people repeat themselves |
| 3 | 0.4 to 0.6 | Green haze, glowing fungus, standing stones, odd names; islands go to their dark decor above 0.5 |
| 4 | 0.6 to 0.8 | Fog, dead palms, lit empty windows, a magenta lighthouse beam; the lost sailors appear (0.6 and up) |
| 5 | 0.8 to 1 | Black sun, an eye in the stars; the picture splits and wobbles; Mara breaks |

Ways to hold it down (all legitimate, none stated by the game):

| Method | Effect | Source |
|---|---|---|
| The Two Players' lull | In the Free Cays on a still night (night over 0.4, storm under 0.3) dread is capped at 0.45 while they play | `lullaby.js LULL_CAP` |
| A good throw at the hut | -0.18 (a 20: -0.3) for that day and the next, everywhere | `main.js dreamShift` |
| A low throw | +0.1 (a 1: +0.15) for that day and the next, felt only outside Home Sound; the Kestrel's lamp halves it | `main.js dreamShift` |
| Lying still at night with the rest capability (CL-F2-a, the Hammock Isle) | the stored "worst reached" fades 0.004 per second | `storybeats.js clueTick` |
| The guitar (ending The Tune Is Kept) | no dread at night wherever the ship is while it plays | `endgame.js guitarDread` |
| Good Dreams (ending) | no dread anywhere for the rest of the voyage | `main.js dreamsKept` |
| The Charter Road | storms do half the harm | `charter.js` |
| Home Sound | back at Tama it is home again | `main.js felt` |

Linger at full dread (the abyss factor over 0.9, about dread 0.96) for 140 seconds (200 with the Dark Tower's clue) and the Eye opens
(Vast arches; at 170 seconds of fullTime the Eye awakens): the screen whites out and you wake off Tama. It is not an ending
(CANON section 6 note). The clock holds while the Edge is running.

## A8. Common pitfalls `[SPOILER: MECHANICS]`

| Pitfall | Why | Fix |
|---|---|---|
| Sailing into the wind and giving up | The wedge is slow, not stopped | Tack: gold edge of the ring, cross over, repeat |
| Sails full in a gale | Mainsail tears after 20 seconds of strain | Reef on the warning; carry a patch kit |
| Selling the whole hold in one port | Pressure falls 7% per crate | Split the cargo across two ports |
| Anchoring beside a raider | Boarding in 3.2 s | Keep way on; row away |
| Firing on a raider that has struck | Counts as hunted and as harm (B9.5) | Hold fire until she is hull down |
| Dockers' errand goods sold by mistake | The game keeps them back | Read the market row |
| Going out at dread 0.7 at night with the lamp out | The follower strikes dark ships | Keep the lamp lit and keep moving |
| Staying away from Haven Hesk before it is restored | After about 16 days away Hesper is gone for ever (B6.7) | Return at least once every week or so |
| Expecting a threshold to be in the HUD | It never is | Read the world: Mara, the water, the harbours |
| Sinking with a full hold | Lose the hold and a third of the gold | Sell before going to dread 0.6 and above |
| Throwing the die when you do not need to | Each low throw weighs on the final throw and burns a day | Bank high throws, set the die down if you can (B2.2) |
| Dying in the deepest water | Foundering costs the hold and the boat | Stay on the Charter Road when chartered, or turn back at stage 5 before the Edge |
| Taking the second riddle's chest as a cheap one | The second chest has a hole dug first | That is the clue CL-H3-hole: do not worry about it |
| Pressing keys at the Table | At the Table no key acts (RULES 20a) | Use the buttons by hand |
| Waiting for a pointer to the hut | It is never marked | Hear it from a pier voice, a bottle, or a passenger (B1) |
| Trying to enter the Halved Isle's fog early | The helm stops answering | Lantern 2, or the leading light at night (B3.2) |

## A9. Advanced tips `[SPOILER: MECHANICS]`

1. **Bank high throws.** Every throw at the hut is kept: 11 and over lifts the final throw, 9 and under weighs it (B9.2). One throw per day, so a patient captain who throws only on good days... cannot choose the roll, but can choose how many days to throw, and decline with "Set the die down" once.
2. **The three-region shortcut to the Lid** (B3.3): home bell L1, Crown boat L1 and Cays boat L1 read three regions for about 390 gold in gear, far cheaper than Hull 3 (which the 1650 wall needs separately).
3. **Chain shot for prizes.** A struck raider boarded gives her hold; chain shot gets her to strike without sinking her.
4. **Night navigation.** Lamp out near a coast shows far lights brighter and carrying twice as far. Steer for the lit windows.
5. **Mark places yourself.** Pin rumours from Orders; the dot and the slip's way line follow only your own marks.
6. **Moon calendar.** The moon runs 16 days new to new (`moon.js MONTH`); low water is the night (20:00 to 05:00) within 1.1 days of a new or a full moon. Plan the Bell Below, Tide Rocks, Throwers' Wreck, Sunken Street and the Drowned piers for those nights. Eclipses (lunar: copper full moon; solar: black noon) bring special fish and the Eye's stars far out.
7. **The week.** Wednesday: market day. Friday: floating market and the Crown paper. Saturday: lantern night. Sunday: the regatta off Tama (13:00 gather, 14:00 start, they go without you at 15:00). Thursday: the whale migration.
8. **Home Sound's noon slack** (11:30 to 12:30 within the bell's reach): the water goes glassy. Anchor and fish; and after the first throw it is also where Tama's fourteen strokes can be heard (clue CL-C3-a).
9. **Fishers' marks** at home: three boats lie on marks from 06:00 to 15:00; line up the two tall things behind each and bites come sooner (x0.7) and the right fish bite. After 15:00 the same mark can give a morning snapper or a golden grouper.
10. **Gulls fly home at dusk** in Home Sound (and out to sea in the deep): follow them to Tama; in the deep, turn the bow to where they came from, and land is that way.
11. **Treasure beaches** (CANON 2026-12-04). Sand: damp (darker means closer). Shingle: gulls wheel over the chest and every hole shows the stones beside it. Dune and mud: every hole shows a drag mark in one of eight bearings; two holes cross; at depth a mark can point wrong. The noon shadow of an arch can point on some isles.
12. **Letting a harbour talk.** After the first throw a harbour refuses to talk if your standing there is low; the go-between hand (Nell Wick) still hears for you.
13. **Resting.** A bed at a tavern (from 17:00; sleeps until 06:00 and the crew mends the hull) is the cheap hull repair and the best spirits.

