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
| Main goal rewards | 12, 12, 36, 18, 24, 24, 30, 24, 24, 18, 12, 36, 30, 18, 18, 0, then 25 x 5 | `objectives.js reward`. Main goals total 461 gold (B1). |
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


---

# PART B. THE WALKTHROUGH: NEW GAME TO EVERY ENDING

**Everything below is a spoiler. Sections B0 to B2 spoil the plot; B9 and B10 spoil every ending.**

## B0. Overview `[SPOILER: STORY]`

One world per seed, and the seed is 1337 unless `?seed=` is given (CLAUDE.md), so every new game sails the same map. Tama is at the
origin; the Table at the end of the world is at (1377, -1966), 2400 out, bearing about -55 degrees `[VERIFIED palette.js, table.js]`.
The story is a chain: **a letter -> a treasure -> a series of chores that pull you out to sea -> a hut and a die -> three regions of
clues -> a wall of fog opened by readings -> a table at the end of the sea -> one of several endings.**

```mermaid
flowchart TD
  A[New game: Tama, Mara] --> B[quest_sail / quest_harbour]
  B --> C[quest_dig: Perrin's letter, Hollow Cay Galen]
  C --> D[quest_upgrade]
  D --> E[Chapter II: quest_calm, quest_tack, quest_job, quest_passenger, quest_chart]
  E --> F[Chapter III: quest_tavern, quest_perrin, quest_checkchart, quest_riddle2]
  F --> G[Chapter IV: quest_bottles, quest_gossip]
  G --> H[quest_hut: the die, the fate throw]
  H --> I[The diver: the first throw is a low one]
  I --> J[Walls drop to 1650 and 1950]
  J --> K[Perrin letters x5: quest_perrin_crown ... drowned]
  J --> L[Open Lantern 2 + Hull 3/Sails 3, or a pass]
  K --> M[Three regions read: the 1950 wall opens]
  L --> M
  M --> N[The Lid, the Edge, deep dread]
  N --> O[The Table at 2400]
  O --> P{Four options}
  P --> Q[Throw: sleep / dreams / rises]
  P --> R[Hum: The Tune Is Kept]
  P --> S[Sit: Your Seat]
  P --> T[Leave / Sail on: The Unseen Throw]
  Q --> U[Keep sailing checklist, B10]
  R --> U
```

Chapters (`ch` in `objectives.js`): 0 the first sail; 1 the treasure; 2 the working sea; 3 the people; 4 the sea speaks; 5 the hut
and after. The chapter of the **current** goal indexes the fog wall `GATES = [430, 430, 820, 1250, 1650, 1650]`. Unlocks by
chapter: fishing 1; oars and passengers 2; crew, dice, haggle, cards, cannons 3 `[VERIFIED objectives.js UNLOCK]`.

## B1. The 21 main goals in order `[SPOILER: STORY]`

Each goal's code id, what completes it (`check`), where to go, its reward, and the notes that matter. Mara's intro line is paraphrased.
Goal ids are the canonical `quest_<id>` of the ID register.

| # | Id (`quest_`) | Ch | Title | Reward | Completes when | Where / how |
|---|---|---|---|---|---|---|
| 1 | `sail` | 0 | Find your sea legs | 12 | `stats.dist >= 100` | Sail 100 units from the start. Done on distance, not on Mara finishing (fix after a ship sailed into the fog wall). |
| 2 | `harbour` | 0 | Make landfall | 12 | `stats.harbours >= 1` | Dock at Tama (long pier, E). `onDone` sets `letterP1 = 'wait'`: Perrin's riddle waits at the Board as a letter. |
| 3 | `dig` | 1 | Follow the riddle | 36 | `state.dug.has('1,-1')` | Take the letter (Board, tab 1; it is read in place), read the riddle (M, Orders), reach Hollow Cay Galen (cell `1,-1`, `HOME_ISLE`) and dig on the right shore. The first treasure isle is always sand. Marked tutorial. |
| 4 | `upgrade` | 1 | Spend your loot | 18 | any upgrade level above 0 | Any shipwright (tab 4). Opens the Ship page and the Shipwright sign. |
| 5 | `calm` | 2 | Dead calm | 24 | `rowed >= rowed0 + 50` and `fish >= fish0 + 1` | The wind is forced to calm (`forceCalm(420)`); G for oars, row 50 units, fish once (C). Opens the Market and the oil clock (`OIL_FROM = 'calm'`). When done the wind returns. |
| 6 | `tack` | 2 | Beat to windward | 24 | `upwind >= up0 + 60` | Make 60 units of ground into the wind by tacking (A4.1). |
| 7 | `job` | 2 | Earn your keep | 30 | `deliveries >= 1` | Take a delivery from any Board and hand it in. Opens Orders pages (quests, standing). |
| 8 | `passenger` | 2 | Passage | 24 | `passengers >= 1` | Take a passenger from a Board to their stop. **The first fare is paid for two berths (clue H1).** |
| 9 | `chart` | 2 | Chart the sea | 24 | `Object.keys(discovered).length >= 8` | Sail close to eight islands. |
| 10 | `tavern` | 3 | Meet the locals | 18 | `crew.length >= 1` or `stats.pig >= 1` | Tavern (opens at this goal): hire a hand, or play Pig (stake 10, first to 30). Opens Crew, dice, haggle, cards, cannons. |
| 11 | `perrin` | 3 | A note from Perrin | 12 | `story.perrinNote` set | A second letter waits at Tama; collect it. |
| 12 | `checkchart` | 3 | Carry his letter | 36 | `story.check.handed` (a letter), or you are within `r + 40` at speed < 3 of a place | Perrin's sealed letter goes to a harbour away from Tama, at distance `min(1080, gate - 120)`, never Tama or Haven Hesk; the harbourmaster burns it. (The id is kept from "Check his chart", RULES 30.) |
| 13 | `riddle2` | 3 | Riddle me this | 30 | `stats.solved >= 2` | Solve two treasure-isle arches: study the arch (E) and it tells where the chest sleeps (A9.11). Solving counts when you dig up the chest. **The second isle has a hole already dug (clue H3).** |
| 14 | `bottles` | 4 | What the sea says | 18 | `stats.bottles >= b0 + 2` | Collect two bottles after the baseline. **Reading the second sets the hut fate (B2.2).** |
| 15 | `gossip` | 4 | Ask around | 18 | `story.hutKnown` | Hear of the hut: pier voices are certain while this goal is current (`hutword.js`); also a bottle, or a passenger. |
| 16 | `hut` | 5 | Find the hut | 0 | `hut.rolls.length >= 1` | Reach the hut island, E at the hut, throw the die. |
| 17 | `perrin_crown` | 5 | Perrin: the Crown waters | 25 | `regionSeen('crown')` | See B4. |
| 18 | `perrin_free` | 5 | Perrin: the Free Cays | 25 | `regionSeen('free')` | See B4. The Cays wake for this goal. |
| 19 | `perrin_lantern` | 5 | Perrin: the Lantern waters | 25 | `regionSeen('lantern')` | See B4. |
| 20 | `perrin_reef` | 5 | Perrin: the Reef | 25 | `regionSeen('reef')` | See B4. |
| 21 | `perrin_drowned` | 5 | Perrin: the Drowned waters | 25 | `regionSeen('drowned')` | See B4. |

Gold from main goals: 12+12+36+18+24+24+30+24+24+18+12+36+30+18+18+0 = 336, plus 5 x 25 = 125; total 461 `[VERIFIED sum]`.

Notes on the order and the gates `[VERIFIED objectives.js, gates.js]`:

- Goals 17 to 21 are `full: true`: they exist only in the full game. After goal 16 the list keeps feeding the next Perrin goal; they are finished by the regions' gear clues, not by sailing there (B4).
- Interface opens by goal: Board at `sail`, Shipwright at `upgrade`, Market at `calm`, Tavern at `tavern` (A2).
- If `hutKnown` is already set when `gossip` comes up (you heard it from a bottle or a passenger earlier), the goal is done at once.
- The fog: chapter gates 430 / 430 / 820 / 1250 / 1650 / 1650. At goal 3 (ch 1) the wall is 430; at goals 5 to 9 (ch 2) 820; at 10 to 13 (ch 3) 1250; at 14 to 15 (ch 4) 1650; at 16 and beyond (ch 5) 1650 (then see B3 for the rules after the first throw).

### B1.1 Side goals `[VERIFIED objectives.js SIDE_GOALS]`

All are optional, shown on the Orders page, and paid when done (the toast reads "Goal complete").

| Id (`quest_side_`) | Title | Reward | Done by |
|---|---|---|---|
| `fish` | Dinner at sea | 15 | Catch one fish (C). |
| `hail` | Say hello | 12 | Hail a passing ship (E). |
| `bottle` | Message received | 15 | Sail into one bottle. |
| `paint` | A touch of style | 12 | Fit a found look at a shipyard. |
| `fruit` | Fresh from the tree | 12 | Pick fruit (E, jungle or sandbar isle). |
| `dolphin` | Friends of the sea | 12 | Spot a pod. |
| `errand` | Odd jobs | 24 | Hand in one commission. |
| `salvage` | Salvage rights | 24 | Salvage a half-sunk wreck (E). |
| `raider` | Teach a raider a lesson | 36 | Sink one (Space). |

## B2. The hut and the first throw `[SPOILER: STORY]`

### B2.1 Finding the hut

The hut is on the loneliest jungle or rocky island at 5 to 7 cells (cell about 110, so roughly 550 to 770 units) from Tama
`[VERIFIED world.js; the guide's "4 to 6" is superseded]`. It is never marked. Its interaction needs `story.hutKnown`; without it the
hut says "Nobody answers". Learn of it from one of three sources, the first to arrive wins `[VERIFIED hutword.js]`:

| Source | Chance | Notes |
|---|---|---|
| A pier voice | 0.35 per visit, certain while `gossip` is the current goal | Any harbour. |
| A bottle | the bottle sets `bottleWord` | One of the messages carries it. |
| A passenger | 0.12 per passenger | |

Then find the island by sailing the ring 5 to 7 cells out.

### B2.2 The die and the fate throw

`mech_die_throw`. At the hut, E opens a d20 throw. One throw per game day (`lastDay === dayN`); you may come back.

| Roll | Result |
|---|---|
| 20 | 10 + 2n + 40 gold, a trinket; shifts dread -0.3 for the day and the next |
| 17 to 19 | 10 + 2n gold and a trinket; dread -0.18 |
| 11 to 16 | 10 + 2n gold; dread -0.18 |
| 10 | Nothing (no gold; whether it shifts dread is [UNVERIFIED]) |
| 2 to 9 | A fail; a candle; dread +0.1 (felt away from home) |
| 1 | A natural fail; dread +0.15 |

**Fate (`mech_hut_fate`).** Reading the **second** bottle while `bottles` is the current goal sets `story.fate = 3 + floor(mulberry32(hash2(seed, 20, 20))() x 7)`, a number from 3 to 9. For seed 1337 it is **5** (computed in this pass). The first ever throw uses `fate` if it is set, so the first throw is a forced low throw that the player could not avoid. [VERIFIED hut.js; the value for seed 1337 was computed by re-implementing hash2 and mulberry32 outside the repo, not by running the game.]

A low throw counts as a negative roll in the book (B9.2).

**Set the die down.** If you have the `setdown` capability (clue CL-R2-a, the Throwers' Wreck at a low-water night) the hut offers a one-time "set the die down" (`setdownUsed`, `kept`): you keep the die and the throws stop. This unlocks the Leave ending (B9.4).

### B2.3 The diver

After the first throw, the diver arrives: once, always, after 30 seconds of open-water sailing (no shore within 90, more than 150 from the hut) `[VERIFIED storybeats.js]`. What the diver says and shows is not restated here (see `docs/STORY_MASTER.txt`). [UNVERIFIED / OPEN QUESTION: exact scene text] In the **demo** the end card follows 15 seconds later. **In the full game no end card is shown** in the code (`showDemoEnd` is reached only in the demo branch); CANON 2026-12-02 says the full game keeps its harbour end card. `[UNVERIFIED / OPEN QUESTION]`

## B3. The opened sea: walls and passes `[SPOILER: STORY]`

After the first throw `gateRadius = max(strataGate, 1650)` `[VERIFIED objectives.js, passes.js]`.

### B3.1 The wall at 1650 (the Dim)

Open when **both** of these are true: Lantern 2 **and** (Hull 3 **or** Sails 3). Or when `story.crossed` is set by one of four passes
(`passes.js`). The passes are the story's non-upgrade way through; each is a short ritual:

| Pass id (`mech_pass_`) | How |
|---|---|
| `light` | At night, a Guild lighthouse's beam lies still (the rhythm is known) and the ship is on its line within `LINE_HALF` 0.05 |
| `tune` | Needs the `hum` capability (CL-F1-a); a still night; follow the five seeded gaps (`GAP_HALF` 24) |
| `slick` | Sail through four glass-water slicks (`SLICK_HALF` 16) |
| `lamp` | Lamp out for 6 s at night, then steer for a visible harbour (`LAMP_AIM` 0.1, `LAMP_SEE` 450) |

Pilots hint each way with "sayings" (`SAYING_P` 0.3); the "lid" saying is for the 1950 wall.

### B3.2 Barriers `[VERIFIED landmarks.js BARRIERS, leadlight.js]`

| Barrier | Open by (any one) |
|---|---|
| Glass Lagoon (the Free Cays' still water) | Rudder 2, or oars, or the ship's boat, or a transit of two white-capped marks |
| The Ribs | Hull 2, or the oars in the lull between sets of breakers (`RIBS_SET` 34 s, `RIBS_LULL` 9 s), or following the Reef boat, or the ship's boat |
| The Halved Isle's fog bank (R 210; haze ramps from 220) | Lantern 2, or the leading light (`leadlight.js`) |

### B3.3 The wall at 1950 (the Lid)

Open when `regionsSeen >= 3` `[VERIFIED passes.js, clues.js regionSeen]`. A region is "seen" when you have found one of its clues.
Home counts via the Drowned Bell clue; "deep" counts once any lost-sailor clue is seen. The three cheapest gear readings are
**home (bell L1), Crown (boat L1) and Free Cays (boat L1)**, about 390 gold including the gear (A9.2). Just past the Sunken Street
(1925 to 2000 out, bearing 28 to 52 degrees) the ship is silently turned back.

## B4. Perrin's letters: one region each `[SPOILER: STORY]`

After the hut, the five `perrin_*` goals unfold one at a time. Each completes on `regionSeen(region)`, i.e. on finding one of that
region's clues, and clears the rumour (`letterDone`). The cheapest reading in each region is the gear one (diving bell or boat).
When you dock in a region for the first time with a letter outstanding, a pier voice names the nearest place (`perrin.js
letterRumour`). Gear sites `[VERIFIED gearplay.js SITES]`:

| Goal | Region (`region_`) | Letter says | Gear | Place | Gear clue |
|---|---|---|---|---|---|
| `perrin_crown` | crown | Look at the Crown's ledger; whose name tops it | boat L1 | Governor's Fort | `CL-G-crown` |
| `perrin_free` | free_cays | Go at night; the tune that was never written | boat L1 | Glass Lagoon | `CL-G-free` |
| `perrin_lantern` | lantern | The lamp colour | boat L2 | The Oil Press | `CL-G-lantern` |
| `perrin_reef` | reef | Count the wrecks | bell L2 | Throwers' Wreck (the Marigold's hold) | `CL-G-reef` |
| `perrin_drowned` | drowned | Count the doors; leave one open | bell L3 | The Sunken Street (the blue door) | `CL-G-drowned` |

Home's gear clue is `CL-G-home` (bell L1 at the Drowned Bell) and counts for the 1950 wall but is not a Perrin goal.

Gear costs: bell 150 / 320 / 600 (cumulative L3 1070), boat 120 / 300 (L2 420; boat x0.7 in the Cays). The deep and lamp bells are sold only in Reef yards; the lantern boat only in Guild harbours. See A6.2.

Notes: the Cays are asleep 07:00 to 17:00 except for goals `job`, `passenger`, `tavern`, `gossip` and `perrin_free`. Low-water places (Throwers' Wreck, Sunken Street, Tide Rocks, the Bell Below) open on the nights round new or full moon (A9.6). Perrin himself is never found `[VERIFIED perrin.js, CANON]`; his thread is never resolved (see section C).

## B5. The seven questions `[SPOILER: STORY]`

`clues.js` holds 40 clues. Each question's level is the sum, over regions, of the heaviest seen clue weight in that region, capped at 3 (`level(q)`). The Kestrel `CL-K-a` has weight 2. Clue sources per question `[VERIFIED clues.js]`:

| Q | Subject (as the Table asks) | Sources (clue ids) |
|---|---|---|
| Q1 | Who is it for | Crown C1-a, C2-a, T-coin, T-house, G-crown; Lantern L2-a; Free RL-free; Drowned T-hollow |
| Q2 | What does it play | Free F1-a, LAG-a, T-music, G-free; Lantern L1-a, L3-a, G-lantern; Drowned T-colour, RL-drowned |
| Q3 | Who sat here | Home K-a (w2), H1, H2, H3; Reef R2-a, R1-a, RIBS-a, T-captain, G-reef; Free F3-a; Lantern L2-a; Deep X1, X2, X3; Crown T-house |
| Q4 | What did it cost | Home C3-a; Reef R2-a, G-reef; Crown C2-a, T-coin, G-crown; Free F2-a |
| Q5 | Where is home | Home C3-a, BELL-a, G-home; Lantern T-bell; Reef RL-reef |
| Q6 | What was the street | Drowned D1-a, G-drowned, T-hollow; Home BELL-a, G-home; Lantern T-bell |
| Q7 | Who keeps the lamp | Free F1-a, T-music, G-free; Lantern HALF-a; Crown RL-crown |

The Table appears on the chart (`tableOpen`) after any hut throw or after any three questions at level 2 (`d3Open`). Level 3 in Q3 unlocks "sit" (B9.3); level 2 in Q1 unlocks "ask".

Capabilities (`mech_capability_`) granted by named clues `[VERIFIED clues.js]`: `tally` C3-a (tolls kept), `arrivals` C1-a, `lamp` K-a, `setdown` R2-a, `wreckticks` R1-a, `forecast` C2-a, `rest` F2-a, `hum` F1-a, `cupmark` F3-a, `bluelamp` L1-a, `date` L2-a, `lookup` L3-a, `streetline` D1-a.

Triggered clues worth knowing: **CL-C3-a** after the first throw: slow within 150 of Tama at 11.8 to 12.4 h for 6 s (fourteen strokes of the bell); **CL-F1-a**: night, storm under 0.3, within 300 of Teo's Sandbar or Ilse's Rock, speed under 1.2 for 10 s, or E at the place; **the Kestrel (CL-K-a)**: E within 14 of the sunk shape found between two white posts that line up with the Grey Tooth and the Drowned Bell, near (100, 120); a rope dive, no gear.

The three wrong things near home (`mech_home_wrongs`): H1 the first passenger fare is paid for two berths; H2 a bronze hook in a catch (at night with fish >= 2, or fish >= 6); H3 the second treasure isle already has a hole dug. Lost sailors (deep, dread >= 0.6, seen within 30): the berth wreck, the hook rowboat, the digger (clues X1 to X3).

## B6. Optional side content `[SPOILER: STORY]`

### B6.1 Odd jobs, deliveries, passengers, salvage, the raider

Commissions on the Board (up to three at a time): fish, fruit, lost crates, a sighting, a raider. A selling harbour keeps back
goods an errand in hand needs. Deliveries pay on time 1.45x, late 0.55x in the Crown (`deadlineFor = dist / 6 + 60` s, 15 s grace).
Salvage (E on a half-sunk wreck) pays 1.5x in the Reef. A raider wreck in Reef waters pays a bounty of 40 at the next Reef harbour.

### B6.2 Wrecks `[VERIFIED systems/wrecks.js]`

Six named wrecks, fixed or seed-placed in their area, each with a find: `payship` (Crown), `tender` (Lantern, holds oil), `hulk` (Reef),
`husband` (Free Cays), `brig` (home, about r 330), `gull` (Drowned, r 1760). The Throwers' Wreck (the schooner Marigold) is a
Reef low-water place and the source of `setdown`.

### B6.3 Patrons: a person at every harbour `[VERIFIED patrons.js]`

`quest_patron_<harbour>`: one per harbour of the four waters and Tama (never the Drowned, never Haven Hesk), with a seeded name and one of
six stories. Each is three steps on the Board; each step uses one commission slot (max three at once), pays 40 / 60 / 95 gold x (1 +
the harbour's dread), and the last gives a find or 60 gold and +2 deliveries of standing. **Far out the carry step goes wrong.**

| Story id (`quest_patron_story_`) | Gist |
|---|---|
| `feast` | Supplies for a feast |
| `widower` | A widower's errand |
| `mason` | A mason's stone |
| `naturalist` | A naturalist's specimens |
| `choir` | A choir's music |
| `smuggler` | A smuggler's parcel |

The details of each step's text are in `docs/STORY_MASTER.txt` (regenerated by `python3 scripts/story_export.py`). [DOC; not restated here]

### B6.4 Threads: seven stories, three per save `[VERIFIED threads.js pickForSave]`

Each new game wakes 3 of 7, leaning toward the ones this browser has not had (`localStorage hoist.threadsSeen`). Thread clues are
`CL-T-*` and feed the questions in B5.

| Thread (`quest_thread_`) | Region | Clue | Feeds |
|---|---|---|---|
| `music` | Free Cays | CL-T-music | Q1/Q2/Q7 |
| `bell` | Lantern | CL-T-bell | Q5, Q6 |
| `coin` | Crown | CL-T-coin | Q1, Q4 |
| `house` | Crown | CL-T-house | Q1, Q3 |
| `captain` | Reef | CL-T-captain | Q3 |
| `colour` | Drowned | CL-T-colour | Q2 |
| `hollow` | Drowned | CL-T-hollow | Q1, Q6 |

### B6.5 Hands (crew) `[VERIFIED hands.js]`

Max 2 hands. Named hands with a story: Bram Coyle (needs 3 raiders sunk), Odile Marr (10 crates hauled; the hired trader), Old Tansy
(the Cays' kindness or 3 Cays deliveries; the herbalist: spices), Juno Cray (aground twice), Teodor Sill (3 dives), Nell Wick (6
deliveries; the go-between, `[UNVERIFIED: interact.js still shows "Ines comes back from the quay", a stale string]`). Each hand
adds +0.25 to the daily food and water use.

### B6.6 Raider crews, residents, caves, shallows, ghost places

Raider crews (A7.1): Red Widow (Reef), Toll (Crown and Cays), Patience (Cays and home), Quiet Hand (deep). Residents (`harbourlife.js
ARCS`, once per harbour): bakers, dog, widow, boat, keeper, singer, bride, counter. Caves: larder, grotto, niche, and the
colourspring. Shallows (the boat): Sandbar Cays, Mangroves, Tide Rocks. Six named places with ghost ships: Saltwrack Point (Lady
Lovibond), Caravan Reef (Mary Celeste), Gloomhaven Isle (the Caleuche), the Shimmering Depths (the Flying Dutchman), the Corpse Light
(the Octavius), Dagon's Rest (the Kobenhavn).

### B6.7 Haven Hesk: rebuilding it `[VERIFIED foghaven.js]`

`loc_haven_hesk`: the fog harbour, id `-12,-3`, at (-1355, -300), about 150 from the Halved Isle across the bank; Hesper's light is on
Hesk Light, her own rock. Full game only; test with `?foghaven=abandoned|flicker|stirring|bustling|forsaken`. Restoration: `FULL` 24
points; food 2, a hand 4, a delivery 1.5, a sale 0.5.

| Stage | Restored | Opens |
|---|---|---|
| abandoned | 0 | Hesper only |
| flicker | 0.2 | |
| stirring | 0.5 | Market and errands |
| bustling | 0.8 | Tavern, shipwright, passage, local life |

Neglect: 8 days of grace, then 8 days of fade; after about 16 days away Hesper is gone for good unless restored >= 0.8 (`SAFE_AT`).
The three **works** at r >= 0.999: quay (600 gold + 3 coir; free repairs), glass (350 + 4 glass; a steady light, the bank gone),
bell (800 + 2 silver; mood). All three make it a home port and give the `heskcanvas` look.

### B6.8 The Charter Road `[VERIFIED charter.js]`

Charters: Crown 1400, Free Cays 1000, Reef 1100, Lantern 1200 (needs 2 deliveries in that water). Each sells that water's fine goods
and gives +8% on sales. All four bring Ambrose Teague (+2 hold) and the **Charter Road**: lit buoys from Tama to the Sunken Street;
storms do half the harm. In the deep, on the Road, a sinking brings you home rather than foundering; the cohesion review notes the
Road does not reach the foundering water, so the claim never applies in practice `[DOC COHESION_REVIEW]`.

### B6.9 The Sunday race `[VERIFIED race.js, regions.js]`

Sundays: boats gather at 13:00, the start is 14:00, they go without you at 15:00; E at the line confirms. Purse 30 + 10 per extra boat
beaten (30 to 60); Tama's board pays out.

### B6.10 Tavern games, catch book, cosmetics

Pig dice (stake 10, first to 30) and local games that score 0 / 1 / 2 for 0 / 12 / 30 gold, doubled on the harbour's event day. The
catch book records fish seen (15 species, A5.2) and the Free Cays' eclipse fish. Cosmetics are found only (A6.4). The paint side goal
needs one.

### B6.11 Treasure isles and digging

An 8 x 5 grid; beaches are sand (damp), shingle (gulls), dune and mud (bearings); the first isle is always sand; two stones break the shovel;
the chest reveal lasts about 3.3 s; roughly two chests in five hold a find (`finds.js`). The riddle text is generated from the seed
`[UNVERIFIED: the seed-1337 text was not captured in this pass]`.

## B7. Key decision points `[SPOILER: STORY]`

| Where | Choice | What it changes |
|---|---|---|
| Hut, every day | Throw or not | Every throw is kept in the book (B9.2); one per day |
| Hut, once | Set the die down (needs `setdown`) | Opens Leave; stops throws |
| Raider struck | Spare (let her go hull down) or hunt | Mercy or harm in the record (B9.5) |
| Parley with a named crew | Pay, give a crate, bluff, let them board | Standing, the record |
| Patrons | Do all three steps | Mercy and standing |
| Haven Hesk | Return within 16 days, rebuild | Restored counts as 8 mercy; neglect is "left" harm |
| Edge (dread >= 0.9, once per voyage) | Over the lip, or out against the current | `story.edgeWay`; changes the Table's drawing and the Mara question |
| The Table | Throw, Hum, Sit, Leave, Ask, let Mara throw | The ending (B9) |

## B8. Major challenges `[SPOILER: MECHANICS]`

### B8.1 The Edge `[VERIFIED edge.js]`

`loc_edge`: once per voyage, when dread >= 0.9 on open water, not in a quiet moment, with `story.edge` undefined. Ahead 240, pull
radius 340, exit distance 390, "over the lip" at 4. Two ways out: **over** (you wake off Tama; Mara says one line once) or **out**
against the current. `story.edgeWay` = `over` or `out`. Rewind 180. The hunger timer `T_HUNGER` is 200 to 360. Do not try to cross it
with an anchor down; the clock holds while the Edge runs.

### B8.2 Deep dread

Stage 5 (0.8 to 1.0): the picture splits and wobbles, Mara breaks, the Eye opens after 140 s (200 s with `lookup`). At 0.85 and above
the Gull founders on zero hull; storms work the hull 1 per 6 s. The founder reaches dread 0.85 (`CL-X`-linked). The lost sailors appear
at 0.6; the follower from 0.68. See A7.

### B8.3 Storms

Only a real storm tears sails and ships green water; the Charter Road halves it; a Hull upgrade cuts it 12% per level. Turn into the
waves. In dread the storm wear grows.

### B8.4 The Halved Isle and the fog bank

The scene haze thickens from 220 outside the bank (R 210); deep in it you see about 50 (`BANK_FAR`) even with the lens lantern; islands and
ships beyond the fog are not drawn. Lantern 2 or the leading light (night). A fine mist lies round the ship.

## B9. The Table and the endings `[SPOILER: ENDINGS]`

The Table is at (1377, -1966), `loc_table_by_the_water`. It appears on the chart (`tableOpen`) after any hut throw or three questions at
level 2. Dock, E: Mara first reads the page aloud (`conduct.reading`). At the Table **no key acts** (RULES 20a); use the buttons by hand.

### B9.1 Options (`table.js tableOptions`, in order)

| Option id | Label (a draft) | Shown when |
|---|---|---|
| `heavy` | Take the book she turns round to you | Record is heavy (forced alone) |
| `clean` | Let her close the book on the page as it is | Record is clean |
| `throw` | Throw the die | Always |
| `tune` | Hum the tune the two of them play | `hum` known (CL-F1-a) |
| `mara` | Let Mara throw | Once; then it comes back |
| `ask` | Ask her who counts | Q1 level >= 2; once |
| `sit` | Walk round and sit in the other chair | Q3 level 3 |
| `leave` | Push your chair in and go back to the boat | `kept` set or `rolls.length <= 1` |

"Sail on" always equals `showEnding('leave')`, the Unseen Throw.

### B9.2 The book weight and the last throw

```mermaid
flowchart LR
  R[Every hut roll: n>=11 = +1, n<=9 = -1, 10 = 0] --> W[w = sign x round abs w/2, clamp +-3]
  W --> K{Kestrel lamp known and w<0?}
  K -- yes --> H[w = ceil w/2]
  K -- no --> C
  H --> C[add conduct weight -2..+2, clamp +-3]
  C --> T[final throw n: 1 or 20 stand, else total = clamp n+w, 1..20]
  T --> A{total}
  A -- 20 --> S[ending_sleep]
  A -- 10 to 19 --> D[ending_dreams]
  A -- 1 to 9 --> X[ending_rises]
```

| Rolls so far (net) | w |
|---|---|
| 0 | 0 |
| +1 or -1 | +1 or -1 (round(0.5) = 1) |
| +2, +3 | +1, +2 |
| +4, +5 | +2, +3 |
| -2, -3, ... | mirror image |

[VERIFIED table.js: `Math.round(|w|/2)` with the sign kept; JS rounds 0.5 up so one throw gives one.]

### B9.3 Endings

| Id (`ending_`) | Title | Needs | What happens | State after |
|---|---|---|---|---|
| `sleep` | The Long Sleep | Final total 20 (a natural 20, or a 19 with +1) | "Twenty. She closes the book, and the sea breathes out. It will be a hundred years." | Reset to morning off Tama, `peakDread` 0. **What it does to the world is open in CANON.** |
| `dreams` | Good Dreams | Total 10 to 19 | "She writes the number and blots it. The sea stays blue." The card turns back into the game | No dread at all for the rest of the voyage |
| `rises` | She Rises | Total 1 to 9 | "She puts the pen down. The sea goes very flat, all the way out." Dark; the Eye sequence | Closed: "Begin again" or "Go back to the table" (snapshot at arrival, `TABLE_KEY`). On return Mara says it will not come out above nine and the same face repeats |
| `tune` | The Tune Is Kept | `hum` known; no throw | Eight bars hummed; a violin answers. Mara: "I suppose one of us ought to learn the guitar." | A guitar waits wrapped on Tama's quay; it plays at night aboard (no dread at night) |
| `leave` | The Unseen Throw | `kept` or `rolls.length <= 1` (or the "Sail on" button) | The chair pushed in; a blank in the book | After `UNSEEN_AFTER` 240 s the world turns (cap 0.93); closed |
| `sit` | Your Seat | Q3 level 3 | The other chair is warm; the pen is in your hand. The book, a newcomer ship, a last look, then credits | Closed |
| `clean` | The Clean Page | Record clean: harm 0 and mercy >= 30 | She closes the book on the page as it is; no throw | Ends: "In the morning the table is only a table" |
| `heavy` | Lower in the Water | Record heavy: hunted >= 3 or harm >= 20 | She turns the book round; a ship in your colours strikes hers | Closed |

The Ask option writes YOU in the book (once); the Mara option has Mara throw once (she cannot pick the die up, CANON 2026-11-12), after
which the choices return. **The ending texts above are drafts**: `[UNVERIFIED / OPEN QUESTION]` per CANON section 8.

### B9.4 What each needs, in one line

- **Throw:** nothing. Total >= 20 sleep; 10 to 19 dreams; below, rises. A natural 1 or 20 ignores the book.
- **Hum:** the Free Cays' tune (CL-F1-a), which needs a still night near Teo or Ilse, or E at the place. The cheapest ending: no throw, no dread at night.
- **Sit:** read Q3 ("Who sat here") to level 3: three regions' clues (Kestrel w2 + a Reef clue + a Free or Lantern clue, or X1 to X3 in the deep).
- **Leave:** one throw or none, or set the die down with `setdown`; or press "Sail on".
- **Clean Page:** a record of mercy with no harm (B9.5).
- **Lower in the Water:** hunt three times, or heavy harm (B9.5).

### B9.5 The record of deeds `[VERIFIED conduct.js]`

| Deed | Counts |
|---|---|
| Spared a beaten raider | mercy x3 |
| Carried crates or passengers | mercy +1 each; parcels 0.5 |
| Told stories (patrons) | mercy x3 |
| Helped | mercy x3 |
| Restored Haven Hesk | mercy 8 |
| Hunted a struck raider | harm x4 (and `HEAVY_HUNTED` 3 hunts alone make heavy) |
| Robbed | harm x5 |
| Lost something | harm 8 |
| Left a harbour to fade | harm x2 |
| Salt-marked (Colour thread's fish) | harm 3 |

Thresholds: `CLEAN_MERCY` 30, `HEAVY_HARM` 20, `WEIGHT_PER` 12 (each 12 of net mercy/harm shifts the book weight by 1, within -2..+2).

### B9.6 Mara's village memory

Four pieces in order: the bell, the street, the blue door, the name. Each is spoken 90 s at sea after its trigger; the last is the name of
the village she cannot place. Their effect on endings is not restated [UNVERIFIED beyond `table.js`].

## B10. After the game: "Keep sailing" `[SPOILER: ENDINGS]`

| Ending | Keep sailing? | What persists |
|---|---|---|
| Good Dreams | Yes | No dread anywhere |
| The Tune Is Kept | Yes (guitar on the quay) | No dread at night aboard |
| The Long Sleep | Yes (wake off Tama) | World effect [UNVERIFIED / OPEN QUESTION] |
| The others | Closed: "Begin again" / "Go back to the table" / credits | Snapshot at the table |

Post-game checklist (derived by this file from the systems above, not a list in the game):

- [ ] Finish any Perrin goals left and read every question to level 3.
- [ ] Fit every cosmetic found; check the Ship's book (Haven Hesk's works, charters).
- [ ] Buy the Charter in each water (4 of them, 4700 gold) for the Road and Ambrose Teague.
- [ ] Restore Haven Hesk to bustling, build all three works.
- [ ] Finish the three threads this save woke; replay for the other four (`hoist.threadsSeen`).
- [ ] Complete every patron story; clear the catch book (15 fish incl. eclipse ones).
- [ ] Collect the six ghost places; the wrecks; the sea chest.
- [ ] Try a second ending from the Table via "Go back to the table" (snapshot).

## B11. Quick-reference tables and checklists `[SPOILER: MECHANICS]`

### B11.1 Wall rules

| Radius | Before the first throw | After the first throw |
|---|---|---|
| 430 | Chapters I and II | none |
| 820 | Chapter III (goals 5 to 9) | none |
| 1250 | Chapter III (goals 10 to 13) | none |
| 1650 | Chapters IV and V | Lantern 2 and (Hull 3 or Sails 3), or a pass |
| 1950 | none | three regions read |

### B11.2 Region quick table

| Region (`region_`) | Family | Gear | Gear place | Letter goal |
|---|---|---|---|---|
| `home` | chattel houses | bell L1 | Drowned Bell | none (counts for the Lid) |
| `free_cays` | chattel | boat L1 | Glass Lagoon | `perrin_free` |
| `crown` | Willemstad gables | boat L1 | Governor's Fort | `perrin_crown` |
| `lantern` | Bermuda | boat L2 | Oil Press | `perrin_lantern` |
| `reef` | stilts | bell L2 | Throwers' Wreck | `perrin_reef` |
| `drowned` | marble | bell L3 | Sunken Street | `perrin_drowned` |
| `deep` | none | none | lost sailors | counts for the Lid |

### B11.3 First-run checklist (the shortest honest path)

1. Sail 100, dock Tama, take the letter, dig at Hollow Cay Galen (1,-1).
2. Buy one upgrade. Row 50, fish once. Tack 60. Deliver once. Carry one passenger. Chart 8 islands.
3. Hire a hand or play Pig. Collect the second letter. Carry the sealed letter. Solve two arches.
4. Pick up two bottles. Ask around. Find the hut. Throw.
5. Walk through the wall rules (B3): Lantern 2 and Hull 3 or Sails 3, or a pass.
6. Read home (bell L1), Crown (boat L1), Free Cays (boat L1); the Lid opens.
7. Visit the Reef, Lantern and Drowned for the other letters.
8. Read the questions; reach the Table at 2400; choose.

### B11.4 Checklist before the Table

- [ ] Hull full, stores full, lamp oil full.
- [ ] Book weight known (the rolls, the record).
- [ ] The Kestrel lamp found if you threw low (halves the weight).
- [ ] `hum` known if you want the gentle ending.
- [ ] Q3 at level 3 if you want to sit.
- [ ] Set the die down if you want to Leave cleanly.
- [ ] The Edge taken once (over or out): the drawing differs.

---

# C. OPEN QUESTIONS AND UNVERIFIED ITEMS

## C1. CANON section 8 (open; never filled in by this file)

[UNVERIFIED / OPEN QUESTION] per `docs/CANON.md`:

- The ending texts (`table.js ENDINGS`) are drafts for the writer.
- What The Long Sleep does to the world.
- Perrin's five letters, the six `EPILOGUE` lines, the seven thread clue lines and the credits are drafts awaiting the writer.
- Perrin's thread is never resolved; this file does not resolve it.

## C2. Contradictions between sources

- **Full-game end card after the diver.** CANON 2026-12-02 says the full game keeps its harbour end card; the code (`showDemoEnd` is reached only in the DEMO branch) shows none. The code won here.
- **Hut distance.** `HOIST_GUIDE` says 4 to 6 cells; the code places it 5 to 7. The code won.
- **Charter Road claim.** The Road is said to bring you home instead of foundering, but it never reaches the foundering water (COHESION_REVIEW).
- **Nell Wick vs "Ines".** `interact.js` still shows "Ines comes back from the quay".
- **Throwers' Wreck vs the Marigold.** The wreck at the Throwers' reef is the schooner Marigold.
- **Q2, Q4, Q5, Q6, Q7 payoff seams** are listed in COHESION_REVIEW as thin.

## C3. Not verified in this pass

- Seed-1337 harbour names other than Tama, Velto (-2,-1) and Haven Hesk; the seed-1337 riddle text.
- Feel, timing and sound (a headless run is about a tenth of real speed, CLAUDE.md); no headless browsers were run in this pass.
- Exact spoken lines for the diver and for Mara's village memory pieces.
- Whether a roll of exactly 10 shifts dread.
- Anything about the demo build (no longer tested).
- The riddle's seed text; the Table's `ARRIVAL` line is longer than shown above.

---

# D. ID REGISTER

Ids are snake_case. "Source" names the code identifier or the doc section that supports each.

## D1. `quest_`

| Id | Source |
|---|---|
| `quest_sail` | `objectives.js` id `sail` |
| `quest_harbour` | `objectives.js` id `harbour` |
| `quest_dig` | `objectives.js` id `dig` |
| `quest_upgrade` | `objectives.js` id `upgrade` |
| `quest_calm` | `objectives.js` id `calm` |
| `quest_tack` | `objectives.js` id `tack` |
| `quest_job` | `objectives.js` id `job` |
| `quest_passenger` | `objectives.js` id `passenger` |
| `quest_chart` | `objectives.js` id `chart` |
| `quest_tavern` | `objectives.js` id `tavern` |
| `quest_perrin` | `objectives.js` id `perrin` |
| `quest_checkchart` | `objectives.js` id `checkchart` |
| `quest_riddle2` | `objectives.js` id `riddle2` |
| `quest_bottles` | `objectives.js` id `bottles` |
| `quest_gossip` | `objectives.js` id `gossip` |
| `quest_hut` | `objectives.js` id `hut` |
| `quest_perrin_crown` | `objectives.js` id `perrin_crown` |
| `quest_perrin_free` | `objectives.js` id `perrin_free` |
| `quest_perrin_lantern` | `objectives.js` id `perrin_lantern` |
| `quest_perrin_reef` | `objectives.js` id `perrin_reef` |
| `quest_perrin_drowned` | `objectives.js` id `perrin_drowned` |
| `quest_side_fish` | `objectives.js SIDE_GOALS` |
| `quest_side_hail` | `objectives.js SIDE_GOALS` |
| `quest_side_bottle` | `objectives.js SIDE_GOALS` |
| `quest_side_paint` | `objectives.js SIDE_GOALS` |
| `quest_side_fruit` | `objectives.js SIDE_GOALS` |
| `quest_side_dolphin` | `objectives.js SIDE_GOALS` |
| `quest_side_errand` | `objectives.js SIDE_GOALS` |
| `quest_side_salvage` | `objectives.js SIDE_GOALS` |
| `quest_side_raider` | `objectives.js SIDE_GOALS` |
| `quest_thread_music` | `threads.js` (CL-T-music) |
| `quest_thread_bell` | `threads.js` (CL-T-bell) |
| `quest_thread_coin` | `threads.js` (CL-T-coin) |
| `quest_thread_house` | `threads.js` (CL-T-house) |
| `quest_thread_captain` | `threads.js` (CL-T-captain) |
| `quest_thread_colour` | `threads.js` (CL-T-colour) |
| `quest_thread_hollow` | `threads.js` (CL-T-hollow) |
| `quest_patron_<harbour>` | `patrons.js` (one per harbour; harbour names are seed-dependent) |
| `quest_patron_story_feast` | `patrons.js` |
| `quest_patron_story_widower` | `patrons.js` |
| `quest_patron_story_mason` | `patrons.js` |
| `quest_patron_story_naturalist` | `patrons.js` |
| `quest_patron_story_choir` | `patrons.js` |
| `quest_patron_story_smuggler` | `patrons.js` |
| `quest_sunday_race` | `race.js` |
| `quest_haven_hesk` | `foghaven.js` |
| `quest_charter` | `charter.js` |
| `quest_guitar` | `table.js GUITAR` |

## D2. `mech_`

| Id | Source |
|---|---|
| `mech_dread` | `main.js felt`, `palette.js STRATA` |
| `mech_dread_peak` | `dreadWithPeak` |
| `mech_low_water` | `calendar.js lowWater()` |
| `mech_trade_pressure` | `trade.js pressure` |
| `mech_die_throw` | `hut.js` |
| `mech_hut_fate` | `hut.js` / `objectives.js` bottles |
| `mech_book_weight` | `table.js bookWeight` |
| `mech_conduct` | `conduct.js` |
| `mech_mercy` | `conduct.js` |
| `mech_follower` | `danger.js followerTick` |
| `mech_fire` | `danger.js FIRE_P` |
| `mech_boarding` | `danger.js` |
| `mech_sinking` | `storybeats.js sinkPlayer` |
| `mech_founder` | `deepseas.js` |
| `mech_lamp_oil` | `oil.js` |
| `mech_lull` | `lullaby.js LULL_CAP` |
| `mech_edge` | `edge.js` |
| `mech_eye_wake` | `abyss.js` |
| `mech_wind` | `ship.js`, `float.js` |
| `mech_oars` | `ship.js` |
| `mech_anchor` | `anchorTick` |
| `mech_sail_strain` | `storybeats.js sailTick` |
| `mech_strata_gate` | `objectives.js gateRadius` |
| `mech_pass_light` | `passes.js` |
| `mech_pass_tune` | `passes.js` |
| `mech_pass_slick` | `passes.js` |
| `mech_pass_lamp` | `passes.js` |
| `mech_crew_mood` | `voyage.js` |
| `mech_stores` | `voyage.js` |
| `mech_scurvy` | `voyage.js` |
| `mech_night_nerves` | `storybeats.js` |
| `mech_haggle` | `trade.js` |
| `mech_dig` | `digging.js` |
| `mech_fishing` | `fishing.js` |
| `mech_gear_bell` | `gearplay.js` |
| `mech_gear_boat` | `gearplay.js` |
| `mech_hold` | `trade.js HOLD` |
| `mech_clue_ledger` | `clues.js` |
| `mech_question_level` | `clues.js level()` |
| `mech_capability_<name>` | `clues.js` (tally, arrivals, lamp, setdown, wreckticks, forecast, rest, hum, cupmark, bluelamp, date, lookup, streetline) |
| `mech_home_wrongs` | `clues.js` H1 to H3 |
| `mech_deep_swell` | `deepseas.js` |
| `mech_harbour_state` | `foghaven.js`, `harbourlife.js` |
| `mech_raider_threat` | `danger.js REGION_THREAT` |
| `mech_chain_shot` | `combat.js` (key B) |
| `mech_market_day` | `regions.js isMarketDay` |
| `mech_moon_calendar` | `calendar.js MONTH` |
| `mech_upgrades` | `upgrades.js` |

## D3. `loc_`

`loc_tama` (origin), `loc_velto` (`-2,-1`), `loc_hollow_cay_galen` (`HOME_ISLE`, `1,-1`), `loc_grey_tooth`, `loc_drowned_bell`,
`loc_hollowgreen`, `loc_wicks_rock`, `loc_ribs`, `loc_glass_lagoon`, `loc_halved_isle`, `loc_haven_hesk` (`-12,-3`), `loc_hesk_light`,
`loc_customs_pier`, `loc_teos_sandbar`, `loc_ilses_rock`, `loc_hammock_isle`, `loc_governors_fort`, `loc_oil_press`,
`loc_throwers_wreck`, `loc_keepers_ledger`, `loc_dark_tower`, `loc_sunken_street`, `loc_table_by_the_water`, `loc_hut`,
`loc_kestrel_site`, `loc_edge`, `loc_charter_road`, `loc_sandbar_cays`, `loc_mangroves`, `loc_tide_rocks`, `loc_saltwrack_point`,
`loc_caravan_reef`, `loc_gloomhaven_isle`, `loc_shimmering_depths`, `loc_corpse_light`, `loc_dagons_rest`, `loc_name_wall`,
`loc_cup`. Source: `landmarks.js`, `namedisles.js`, `world.js`, `regions.js`, `gearplay.js SITES`, `foghaven.js`, `edge.js`,
`charter.js`, `table.js`. (`loc_name_wall`, `loc_cup`, `loc_customs_pier`, `loc_hammock_isle`, `loc_keepers_ledger`,
`loc_dark_tower` are from `clues.js`/`chest.js` names and were not re-located in code in this pass.)

## D4. `npc_`

`npc_mara` (first mate), `npc_lady` (the Lady at the Table, CANON), `npc_perrin` (letters), `npc_hesper` (Haven Hesk's keeper),
`npc_ambrose_teague` (charter master), `npc_bram_coyle`, `npc_odile_marr`, `npc_old_tansy`, `npc_juno_cray`, `npc_teodor_sill`,
`npc_nell_wick`, `npc_captain_vosk` (Red Widow), `npc_diver`. Source: `hands.js`, `charter.js`, `foghaven.js`, `perrin.js`, CANON.

## D5. `region_`

`region_home`, `region_free_cays`, `region_crown`, `region_lantern`, `region_reef`, `region_drowned`, `region_deep`. Source: `regions.js`,
`world.js REGION_FAMILY`, `clues.js`.

## D6. `item_`

`item_diving_bell`, `item_ships_boat`, `item_kestrel_lamp` (chest id `kestrellamp`), `item_lead_line` (`leadline`), `item_shutter`
(`shutter`), `item_ribs_figure` (`ribsfigure`), `item_hesk_canvas` (`heskcanvas`), `item_cays_sails` (`cayssails`), `item_clapper`
(`clapper`), `item_shell`, `item_chart_slips` (`slips`), `item_lamp_glass` (`lampglass`), `item_ground_die` (`grounddie`),
`item_tomorrow_key` (`tomorrowkey`), `item_ring_stone` (`ringstone`), `item_ring_chain` (`ringchain`), `item_ring_bowl` (`ringbowl`),
`item_cup`, `item_die`, `item_patch_kit`, `item_guitar`, `item_spice_pepper`, `item_spice_saffron`, `item_spice_cloves`,
`item_spice_blue_salt`. Source: `chest.js CHEST`, `gearplay.js`, `trade.js`, `table.js GUITAR`.

## D7. `ending_`

`ending_sleep` (The Long Sleep), `ending_dreams` (Good Dreams), `ending_rises` (She Rises), `ending_tune` (The Tune Is Kept),
`ending_leave` (The Unseen Throw), `ending_sit` (Your Seat), `ending_clean` (The Clean Page), `ending_heavy` (Lower in the Water).
Source: `table.js ENDINGS`. Non-ending wakes (not ids): the Edge "over" wake and the Eye wake.

## D8. Clue ids (kept as in code)

Clue ids are kept verbatim as `CL-...` (for example `CL-K-a`, `CL-C3-a`, `CL-F1-a`, `CL-G-home`, `CL-T-music`); 40 in `clues.js`.
They are not renamed into the snake_case families.

