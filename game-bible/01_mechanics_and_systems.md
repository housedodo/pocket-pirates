# HOIST: Game Developer Master Bible, file 01: Mechanics and Systems

Scope: every playable mechanic of HOIST (repo `pocket-pirates`; Three.js + Vite; low-poly PS1 look; everything procedural),
as the code has it on 2026-12-04. **The code is the truth.** Where an older doc disagrees, this file follows the code
and says so. Anything that could not be verified in code or docs is tagged `[UNVERIFIED / OPEN QUESTION]`. Anything that
`docs/CANON.md` section 8 lists as open is the owner's decision and is listed as open here, never filled in.

The game is the **full build** unless stated. The demo build (`window.__BUILD === 'demo'`) is a different game (RULES 29)
and is no longer tested (owner, 2026-11-28); it is mentioned in section 23 only.

## 0. How to read this file

### 0.1 ID convention (shared with the four sibling bible files)
`snake_case` with a prefix: `mech_` mechanics and systems, `item_` goods/gear/cosmetics, `loc_` places, `npc_` people,
`quest_` main goals (`quest_<objectives.js id>`) and threads (`quest_thread_<name>`), `region_` waters, `ending_` endings.
Ids are derived from code identifiers where possible. The **ID register** at the end (section 25) lists every id this file
defines with its code source.

### 0.2 Source-of-truth ranking (from `CLAUDE.md`)
`docs/CANON.md` (story truth, dated decisions) > `docs/RULES.md` (standing rules) > `docs/AREAS.md` > `ARCHITECTURE_AND_LORE_GUIDE.md`.
For numbers and behaviour the code in `src/` outranks every doc. `CLAUDE.md` lists what older docs still get wrong; this
file already accounts for them:

| Older docs may say | Code truth (verified) |
|---|---|
| Tides, a tide clock, a tide meter | **None.** `systems/calendar.js lowWater()`: the sea draws back only on the nights round a new or full moon |
| Reefs, coral heads, Reef white water, Drowned belt/race | **Off.** `core/config.js REEFS_ON = false`; `SANDBANKS_ON = true` |
| Random seeds per game | **Seed 1337** unless `?seed=` is given (`core/state.js`: `parseInt(params.get('seed') \|\| saved.seed \|\| '1337')`) |
| Choice cards at sea | **Removed** (CANON 2026-11-19); replaced by sea events (`systems/seaevents.js`). The card code in `tabletop.js CARDS` still exists |
| 16 main goals | **21** in `objectives.js MAIN_GOALS` (5 Perrin letters after the hut) |
| Gold on the HUD | **No gold on the HUD** (CANON 2026-12-02, RULES 16) |
| Threads fixed by seed | **Three of seven per save** (`threads.js pickForSave`) |

### 0.3 Conventions used below
- "unit" = world unit (distances are shown to the player as plain units, never minutes: RULES 15).
- "game second" = one second of `dt` while the clock runs (menus stop it). `DAY_LENGTH = 690` s per full day (`daynight.js`).
- `file:symbol` references are relative to `src/`.
- Dread is `0..1` (`rt.dread`). "stage n" in CANON text = `stageOf(dread) + 1` (see 4.2).

---

## 1. Core gameplay loops {#mech_loops}

`mech_loops`. The game is cosy exploration (sail, fish, dig, deliver, chat) that turns into implied cosmic horror as
distance from Tama grows. There is no combat-centred progression, no XP, no HUD gold. The player progresses by
(a) fitting the ship to pass fog walls, (b) seeing clues in the world, (c) choosing what to do at the Table.

### 1.1 The 30-second loop (moment to moment)
Steer (A/D), set the sails (W/S), read the wind ring, aim for a gold wedge; catch a gust (dark patch on the water);
dodge or ignore a raider; press **E** at anything in reach (the ship drops anchor by itself first: `HEAVE_KINDS`).

```mermaid
flowchart LR
  A["Read wind ring and sea"] --> B["Steer A/D, trim W/S"]
  B --> C{"Something in reach?"}
  C -- "yes" --> D["E: heave to, anchor drops, action runs"]
  C -- "no" --> E{"Threat?"}
  E -- "raider alongside" --> F["Get way on or fire (Space)"]
  E -- "gale" --> G["Reef sails (S) or oars (G)"]
  E -- "none" --> A
  D --> A
  F --> A
  G --> A
```

### 1.2 The 5-minute loop (a trip)
Leave a harbour with a delivery or passenger or commission, sail 150..750 units (`nearby` / `makeJob` maxDist 750; first
jobs 420), fish or pick fruit en route if stationary, stop at a treasure shore to dig, dock, hand in, restock oil and
stores, sell fish/fruit/cargo, buy an upgrade or oil. One in-game day is 11.5 minutes (450 s day, 240 s night), so a trip
spans dusk or a market day.

```mermaid
flowchart TD
  H["Dock at harbour (E at pier)"] --> B["Board: job, passenger, commission, patron step"]
  B --> S["Sail: trim, tack, gusts, currents"]
  S --> X{"Event on the way"}
  X --> F["Fish (C), fruit (E), wreck (E), dig (E)"]
  X --> R["Raider: outrun, pay, fight"]
  X --> W["Weather: storm front, fog, night (lamp oil)"]
  F --> S
  R --> S
  W --> S
  S --> D["Dock at destination: hand in, sell, restock"]
  D --> H
```

### 1.3 The 1-hour loop (a chapter / a region)
Early hour (main chain, chapters I to III): one verb at a time (steer, land, dig, buy, oars+fish, tack, deliver, passage,
chart 8 islands). Mid hour (IV to VI): tavern, Perrin's letters, second riddle, bottles, gossip, find the hut, first throw.
After the first throw (no cap on time): read each of the six waters through its **bell-or-boat clue**, fit the ship for the
fog walls (lens lantern + hull/sails 3; three regions read), build standing, run trade, keep oil and morale up.

### 1.4 The endgame loop
Gather clues across regions (questions 1-7, `clues.js`), reach the Table by the Water (1377, -1966; about 2400 from Tama),
and choose: Throw, Hum, Sit, Leave, Let her close the book, or take the book. Conduct (`systems/conduct.js`) weighs the
last throw and can open two endings of its own. Late-game optional goals: Haven Hesk's works (home port), the four
Captain's Charters and the Charter Road, specialist hands, patrons, and the seven threads (three per save).

```mermaid
stateDiagram-v2
  [*] --> Tutorial
  Tutorial: Chapters I-II, tutorial goals sail..riddle
  Tutorial --> Working
  Working: Chapter III, work the waters
  Working --> Loose
  Loose: Chapters IV-V, bottles, gossip, hut known
  Loose --> Hut
  Hut: Chapter VI, first throw at the hut
  Hut --> Gather
  Gather: After first throw, six waters, clues, fog walls
  Gather --> TableOpen
  TableOpen: tableOpen or d3Open true
  TableOpen --> Ending
  Ending --> Closed: rises, sit, heavy, leave(unseen)
  Ending --> Open: dreams, sleep, tune, clean
  Closed --> [*]
  Open --> Gather: Keep sailing
```

---

## 2. World frame {#mech_world_frame}

### 2.1 Geometry
- Tama (home) at the origin: harbour id `'0,-1'` (`regions.js TAMA_ID`). Cells are 110 units (`world.js CELL`, used as 110 in `tabletop.js`).
- **Strata** (`palette.js STRATA`), radius from Tama and the dread each spans (piecewise linear, `strataDread`):

| Id | Name | r0..r1 | dread d0..d1 |
|---|---|---|---|
| S0 | Home Sound | 0..450 | 0.00..0.12 |
| S1 | The Shoals | 450..800 | 0.12..0.28 |
| S2 | Trade Belt | 800..1150 | 0.28..0.45 |
| S3 | The Slack | 1150..1550 | 0.45..0.62 |
| S4 | The Dim | 1550..1950 | 0.62..0.82 |
| S5 | The Lid | 1950..2400 | 0.82..1.00 |

  `DREAD_RANGE = 2400`. The Table at (1377, -1966) is about 2400 from Tama (dread 1.0).
- **Regions** (`regions.js regionAt`, `sectors.js`): sectors are 550 units (`SECTOR`). Tama's own sector is `home`. Four wedges
  (angle = atan2(z,x) degrees; north -90): Crown a=-80 half 20; Free Cays a=12 half 33; Reef a=120 half 20; Lantern a=188
  half 28; between wedges a seeded pick of the two nearest. A sector with dread > 0.72 is `drowned`
  (`sectors.js:47`). Region ids in code: `home`, `crown`, `free`, `reef`, `lantern`, `drowned`.
- **Hand-made places** (`landmarks.js LANDMARKS`): e.g. The Drowned Bell (80,240), The Ribs (-380,380), Glass Lagoon (540,360), The Cup (611,222),
  Governor's Fort (-139,-990), Oil Press (-1014,272), Throwers' Wreck (-560,1100), Sunken Street (1450,1030), Table by the Water (1377,-1966).
  Haven Hesk (-1355,-300) beside the Halved Isle (bank centre about -1231,-217, R 210).
- Map is generated from the seed (`1337` by default): one world per seed; islands, harbours, treasure isles, the hut.

### 2.2 Regions as rule-sets (`regions.js`) `mech_regions_rules`
| Region | Rules in code |
|---|---|
| `region_home` (Tama) | Noon hush (11:30..12:30 current lanes at 0.5, swell lies down within the bell's reach 260); three fishers' marks (`MARK_R 12`, `MARK_WAIT 0.7`); Sunday race; dread floor released inside Home Sound |
| `region_crown` | Timed deliveries (`deadlineFor = dist/6 + 60`), shared record (`crownRec`), buoyed lanes (`inLane`), fruit sells x1.5 (`sellMul`), customs, almanac |
| `region_free_cays` | Harbours sleep 07:00..17:00 (`CAYS_SLEEP`) unless goal in `CAYS_WAKE_FOR`; night market x1.4 while playing; raiders only when nobody plays (`raiderChance` 0.1 not quiet, 0 quiet); the lull caps dread at 0.45 |
| `region_reef` | Raiders always (`raiderChance` 0.22); salvage x1.5 (`SALVAGE_MUL`); bounty `BOUNTY = 40` per raider sunk in Reef water; powder and sailcloth x0.6 (`buyMul`) |
| `region_lantern` | Oil trade; lamp burns x0.5 near a lit Guild light, x2 in open dark there (`lampBurnMul`); half the lighthouses are dead lights at night until relit (`lampDead`, `RELIGHT_OIL 30`, `RELIGHT_PAY 30`); each light has its own rhythm (`lightRhythm`); fish sells x1.5 |
| `region_drowned` | Harbours take no coin and keep one thing from the hold (`drownedTake`, `KEPT_MAX 12`); the planks open only at low water (`drownedOpen(waterAt())`); no trade (`tradeOn` false); built in marble |

---

## 3. Sailing {#mech_sailing}

### 3.1 The ship (`ship.js`)
`MAX_SPEED = 11`. Per frame (`Ship.update`):
- Rudder eases to input: `rudder += (steer - rudder) * min(1, dt*4)`.
- **Sails**: `trim` (0..1) moves `input.sail * 0.6 * trimMul * dt` (W up, S down). Under way `target = MAX_SPEED * mods.speed * buff * towDrag * gust * (torn ? 0.66 : 1) * eff * trim * wind.strength * slopeK`; speed eases to target at rate 0.5/s accelerating, 0.7/s decelerating.
- **Wind efficiency** `eff = 1 - (1 - max(mods.floor, floorMin)) * smoothstep(wedge, wedgeEnd, a)`, `a = |angleDiff(heading, wind.dir)|` (wind.dir = direction the wind blows toward, so a=0 is dead downwind); default wedge `0.6 pi .. 0.95 pi`; `mods.floor = 0.2 + 0.07*sails`.
- **Wave slope** `slopeK = 1 - clamp(slope*2.2, -0.18, 0.28)`.
- Hard turns drag: `speed *= 1 - |rudder| * clamp(speed/11,0,1) * 0.22 * dt`.
- **Turning**: `wantYaw = rudder * mods.turn * (0.08 + 0.62*flow) * (1 - 0.25*clamp((speed-7)/5,0,1))`, `flow = clamp(max(speed/5, blockT>0 ? 0.6 : 0), 0, 1)`. Yaw eases at `dt*2.2`.
- Momentum: forward velocity follows speed at `dt*2.2`; sideways damps `exp(-dt*5.5)`; leeway `sin(rel) * trim * wind.strength * 0.35`.
- **Oars** (G, unlocked chapter 2, `UNLOCK.oars = 2`): sail furls (`trim` falls 0.8/s); `oarOut` ramps 0.7/s; with W held and oars fully out, target speed `2.6 * mods.speed * rowBoost`; S backs water at -0.9; wind-independent; turning `rudder*mods.turn*0.55*dt`. Rowing is 40% faster with the Strong rower trait (`TRAITS.rower`).
- **Anchored** (`ship.anchored`): trim falls 1.6/s, speed decays `exp(-dt*2.6)`; the ship holds at `rt.anchorAt` (currents and leeway do not move her).

| Upgrade lvl | `computeMods(upgrades)` (`upgrades.js`) |
|---|---|
| speed | `1 + 0.12*sails` |
| floor | `0.2 + 0.07*sails` |
| turn | `1 + 0.22*rudder` |
| digTime / lootMul | `1 - 0.2*crew` / `1 + 0.2*crew` |
| maxHp | `100 + 30*hull` |
| dmg / reload | `14 + 4*cannons` / `1.9 - 0.3*cannons` |
| zoomMax / fogBonus | `70 + 16*spyglass` / `40*spyglass` |
| sailScale | `1 + 0.07*sails` |

Further modifiers are multiplied in by `main.js refreshMods` (`moodMods`, `handMods`, `gearDrag`, tow drag, buffs).

### 3.2 Wind (`wind.js`) `mech_wind`
`Wind.update`: `raw = 0.8 + 2.2 sin(0.0075t+0.5) + 0.5 sin(0.031t) + small wobble terms`; gusts `max(0, sin(0.37t) sin(0.113t+2))^2 * 0.22`;
`strength = clamp(0.85 + 0.25 sin(0.013t+1) + 0.12 sin(0.11t) + 0.05 sin(0.53t) + gust, 0.45, 1.3)`. `knots = round(6 + 9*strength)`.
Feel words: <0.6 Light air, <0.85 Gentle breeze, <1.05 Fresh breeze, <1.2 Strong breeze, else Gusting hard. The wind
eases toward raw in `main.js` (never snaps). `wind.shifted()` announces a swing of more than 0.95 rad. The HUD wind ring
shows gold where she sails well and red where she crawls; the triangle is the bow. Forced calm: `forceCalm(420)` by the `calm` goal.

### 3.3 Currents and gusts (`seaplay.js`) `mech_currents`
- Three lanes (`LANES`): the Tooth Run (60,-40)->(240,70) w22 v3.0; the Green Drift (-210,-90)->(-280,140) w20 v2.6; the Reef Road (450,-260)->(520,300) w24 v3.0. Ride or fight; fade near fog. Noon slack halves them near home (`SLACK_LANES 0.5`).
- **Slack current** `SLACK_V = 2.0`: radial outward in 1150..1950 (fades in over 100, out into the Lid): the way out is quick, the way home fights it about 1.6x.
- **Gusts** (`mech_gusts`): dark ruffled patches come down the wind; steering into one gives `ship.gust` (a few seconds of extra speed). First time shows a hint toast (`state.hints.gust`).
- `DRIFT_STILL = 0.5`: stopped with sails in, a current carries her at half its rate.

### 3.4 Sandbanks (`systems/shallows.js`, `SANDBANKS_ON`) `mech_sandbanks`
Shallow patches (loose chains of discs) only where progression needs the boat (landings and three island groups: Sandbar Cays, Mangroves, Tide Rocks).
`GROUND_PAD = 1.5`. The Gull grounds (creak, dead stop; counted in `state.story.grounded` once per grounding, min 8 s apart); the boat rows over.
Pilot hand (Juno Cray) is earned by two groundings.

### 3.5 Anchor and E (`systems/interact.js`) `mech_anchor`
E works under way (RULES 18): the target is `rt.heave`; while the anchor goes down the target holds over `HEAVE_HOLD = 8` more way; gives up after `HEAVE_GIVE_UP = 8` s.
`HEAVE_KINDS = spice, board, gear, thread, spring, cave, treasure, fruit, wreck, landmark, patch, supper`.
`E_GRACE_T = 0.6` s and `E_GRACE_D = 6` units keep the last target E-able; `E_BUFFER = 0.25` s: an early E waits for something to come in reach; `ACTION_LEASH = 8`.
Ranges (`ACTION_RANGE`): spice 30, board 16, gear 16, treasure 16, landmark 16, fruit 14, wreck 22, secret 18, supper 45.
`ship.anchored` is true while heaving, digging, fishing (or fishing pending), or `rt.raceHold`. Holding E on the beach for `DIG_LEAVE_HOLD = 0.8` s packs up (a failed dig).

### 3.6 Edge behaviours
- **Fog wall**: past the gate radius the helm does not answer and the bow comes round toward Tama (`storybeats.js seaGate`, `fogLost`); errands pointing beyond the wall are released with a toast (nothing lost).
- **Whirlpool** toast "A whirlpool tugs at the keel!" (`main.js:351`) `[UNVERIFIED: parameters not traced]`.
- **Running aground**: stops dead; recover by rowing the boat or backing off.

---

## 4. Dread {#mech_dread}

Dread is the central variable: colour, sound, behaviour and risk all follow it. It follows **where you are, never time**
(CANON "earlier"). It is never shown as a number or gauge (RULES 16).

### 4.1 How the felt dread is computed (`main.js felt()` and frame code ~1324)
```
dist   = dreadAtDistance(hypot(ship.x, ship.z))         // strataDread, 0 in the demo
peak   = state.story.peakDread (max dist ever reached)
atSea  = smoothstep(HOME_R=450, HOME_OUT=600, r)
felt   = dist + (max(dist, 0.85*peak) - dist) * atSea     // floor holds at sea, releases inside Home Sound
       + 0.05 * clamp(night,0,1)  if strataIndex(r) >= 2   // Trade Belt on
       + namedDread(x,z)                                   // near the Corpse Light
target = unseenDread( guitarDread( lullDread( clamp( felt + homeShift(dreamShift(), r), 0, 1 ) ) ) )
         (forced by ?dread, or 0 after Good Dreams)
rt.dread += (target - rt.dread) * min(1, rawDt * 0.4)      // 1.2 when forced
```
- `dreadWithPeak`: "turning back is not a reset": at sea dread never falls below 85% of the worst reached. Inside Home Sound (450..600 fade) the floor is released (CANON 2026-11-23).
- `dreamShift()` (the Lady's last throw within one day, `lastThrow`): n=10 or none 0; n=20 -0.3; 11..19 -0.18; n=1 +0.15; 2..9 +0.1. The Kestrel's lamp (`isKnown 'lamp'`) halves positive shifts. `homeShift` applies positive shifts only beyond Home Sound (`smoothstep(HOME_R, HOME_OUT, dist)`).
- `lullDread(target) = target - max(0, target - LULL_CAP) * rt.lullK`, **`LULL_CAP = 0.45`** (`systems/lullaby.js`).
- `guitarDread(target) = target * (1 - rt.guitarK)` (The Tune Is Kept; `systems/endgame.js`).
- `unseenDread(target) = rt.unseenK > 0 ? max(target, rt.unseenK * UNSEEN_CAP) : target`, `UNSEEN_CAP = 0.93`.
- After **Good Dreams** (`state.story.ending.id === 'dreams'`) target is 0 everywhere for the rest of the voyage (CANON 2026-11-19).
- A hut flash: on a low throw `rt.glitchT = 0.75`; `rt.dread = flash ? 1 : preGlitch` for that time.
- Dread eases (0.4 per second of rawDt) so changes are never instant.

### 4.2 Stage mapping (`palette.js stageOf`) `mech_dread_stage`
`stageOf(d) = min(4, floor(d*5))`: index 0..4 (dev labels Fair, Grey, Wrong, Deep, Abyss). CANON's "stage n" is index+1.

| `stageOf` | CANON stage | dread range | Notable thresholds inside |
|---|---|---|---|
| 0 | 1 | 0.00..0.20 | Home Sound; gulls fade out by `smoothstep(0.2, 0.35)`; Mara's chatter quota full (`talkative` = 1 below 0.3) |
| 1 | 2 | 0.20..0.40 | Mara "stage2" remark at 0.25; lost sea-life goes wrong; `talkative` 0.6 below 0.5 |
| 2 | 3 | 0.40..0.60 | `LULL_CAP` 0.45 sits here; "wrong decor" islands at `DARK_THRESHOLD = 0.5`; Mara "stage3" at 0.5; fruit names go dark above 0.5; night gulls etc. |
| 3 | 4 | 0.60..0.80 | Lost sailors from 0.6 (`LOST_FROM`); deep seas from 0.65 (`DEEP_FROM`); the follower at 0.68 (`FOLLOW_DREAD`); Drowned-water sectors above 0.72; fog ceiling closes on eased curve 0.58..0.66; Mara "stage4" at 0.75 |
| 4 | 5 | 0.80..1.00 | Founder at 0.85 (`FOUNDER_DREAD`); abyss effects (`abyss.k` 0 at 0.86 .. 1 at 0.97); Edge needs >= 0.9; Mara "stage5" at 0.95; Eye waking after `fullTime` |

Mara's stage remarks fire at `[stage2 0.25, stage3 0.5, stage4 0.75, stage5 0.95]` (`main.js:1446`), not at the `stageOf` boundaries. `talkative()` (`ui/dom.js`): 1 (<0.3), 0.6 (<0.5), 0.35 (<0.7), 0.15 (<0.85), else 0.

### 4.3 What dread changes (verified list)
| System | Effect | Source |
|---|---|---|
| Sea | wave `+ 0.4 * smoothstep(0.65, 0.9, dread)` (`deepSwell`); sea roughness `0.85*smoothstep(0.28,0.82,d)` | `systems/deepseas.js`, `main.js:1386` |
| Weather | rain mul `0.55+0.45d`, storm mul `0.45+0.55d`, fog mul `0.3+0.7d` (times region factor) | `weather.js:62` |
| Storm front | strength `0.55 + 0.45*dread` | `main.js:1378` |
| Storm wear | hit `7 + 8*dread` | `main.js:1189` |
| Lamp | burn `x(1 + 0.8*dread)`; flame shorter and leaning | `oil.js` |
| Raiders | not by dread but by region + days (`threatAt`) | `systems/danger.js` |
| Fish | species have `min/max` dread ranges; dark species from 0.3 | `fishing.js FISH` |
| Jobs | dark item chance `smoothstep(0.35, 0.8, dread at harbour)`; no `spot` commissions above 0.55 | `jobs.js` |
| Digging | stones `3 + (dread>0.4)`, digs `-1` if >0.5, shore lies 0.3 chance if >0.5 | `systems/interact.js:344` |
| Harbours | `plentyLevel`: dread>=0.55 caps level at -1, >=0.7 at -2 | `systems/harbours.js:57` |
| Lost sailors | from 0.6 | `systems/lostsailors.js` |
| Follower | from 0.68 | `systems/danger.js` |
| Edge | one-time at >= 0.9 | `systems/edge.js:177` |
| Eye waking | `abyss.k > 0.9` for 140 s (200 s with clue `lookup`) starts the leviathan cycle; ending at `fullTime > 170` | `abyss.js:209,401` |
| Throw dread | see 4.1 | `main.js dreamShift` |
| Music stems | stage-1 band, stage-2, stage-3 stems, then nothing | `layers.js`, RULES 26 |

### 4.4 The Lull `mech_lull`
`lullabyTick({dt, free, night, storm})`: `on = free && night > 0.4 && storm < 0.3`; `rt.lullK` eases to 1/0 at `dt*0.2`.
While on, dread above 0.45 is pulled down to 0.45 (full lull) inside Free Cays water. Teo (guitar) at (495,70) and Ilse (violin) at (880,190): their playing carries 600 (`HEAR`); `playersEar` gives `near` and pan. Cays "quiet" for gameplay = `rt.lullK > CAYS_PLAYING (0.5)` (`caysQuiet`). Also adds `MOOD.music = +1.2/day` to crew spirits. Storm nights: nobody plays, the night is unprotected.

```mermaid
stateDiagram-v2
  [*] --> Gentle
  Gentle: dread below 0.45
  Gentle --> Wrong: sail out past 0.45
  Wrong: lullK capped only in Cays at night, no storm
  Wrong --> Deep: dread 0.6 (lost sailors, deep seas begin 0.65)
  Deep --> Deeper: 0.68 follower, 0.85 founder
  Deeper --> Abyss: 0.9 Edge once, 0.86+ abyss effects
  Abyss --> Waking: abyss.k above 0.9 for 140s
  Waking --> Gentle: you wake off Tama (not an ending)
  Wrong --> Gentle: turning back, only inside Home Sound (floor 85% of peak otherwise)
```

---

## 5. Time, moon, low water, calendar {#mech_time_calendar}

### 5.1 Day and night `mech_day_night`
`daynight.js`: `DAY_LENGTH = 690` s; `DAY_START 6`, `DAY_END 19`, `DAY_SECONDS 450`, `NIGHT_SECONDS 240`; dawn/dusk blend two hours each side so a day is exactly 690 s. `state.time` is 0..1 (default start 0.33 = 07:55). `state.dayN` counts days.
Night for lamps: `lanternLit = night > 0.35`. Harbour night: 20:00..05:00 (`harbours.js isNight`). Tavern rooms open 17:00 (`restBed`), sleep to 06:00, hull mended, mood +`MOOD.rest`.

### 5.2 Week (`systems/calendar.js`) `mech_week_calendar`
`weekday() = dayN % 7` (Monday first: Mon..Sun = 0..6). **Market day** = Wednesday (2) (fish/fruit x1.25 at markets, `harbour.js`); **lantern night** = Saturday (5); each harbour has a festival day (`d.festival`, fish x1.5). **Sunday** (6) is the race day. A storm front falls every sixth day: `dayN % 6 === 5` (afternoon 12..22, red-sky warning `dayN % 6 === 4` from 15:00), only after chapter III (`unlocked 'passengers'`).

### 5.3 Moon and eclipses (`systems/moon.js`) `mech_moon`
`MONTH = 16` days new to new; `phaseAt`, `litAt = (1 - cos(2 pi phase))/2`. Eclipses at full moon (lunar: `LUNAR_P 0.45`, whole share `LUNAR_TOTAL 0.3`) around midnight and at new moon (solar: `SOLAR_P 0.3`, `SOLAR_TOTAL 0.35`) around noon; window `WIN = 0.07` day, core `0.022`. Whole lunar: moon copper, night darker, sea lies down, a bell once. Whole solar: dusk at noon, stars, birds land; at dread >= 0.4 a shape of stars. Two fish bite only during eclipses (`copperjack` lunar, `noonray` solar). Harbours talk of it.

### 5.4 Low water `mech_low_water`
```
lowWater() = FORCE_LOW(?lowwater=1, not in 'full' build)
          || ( hour in [20, 24) or [0, 5)  AND  min(p, |p-0.5|, 1-p) * MONTH <= SPRING (1.1 days) )
waterAt()  = lowWater() ? -1 : 0.5
```
So the sea draws back on nights within 1.1 days of a new or full moon. Only these things wait on it: the Bell Below, Tide Rocks (spits, `-0.35 - tide*0.9`), the Throwers' Wreck, the Sunken Street, the Drowned planks (`drownedOpen(tide) = tide < 0`). Pencil signs on the chart mark "low water, high water, night" places that said not now (RULES 23). Test with `?lowwater=1` or the dev panel "Next low water night".
`tideFalling` passed to `strataGate` is `true` in `seaGate` (the tide gate for S4 is therefore always open).

### 5.5 Harbour events (`systems/harbours.js`)
Window `EVENT_DAYS = 3`; per harbour per window `EVENT_P = 18` percent of: fire, fever, blockade, feast (home: fire or feast only). Not at Haven Hesk. A seen, unresolved event leaves a scar (`rep.scar +1`). Payouts `PAY = fire 20, fever 35, blockade 45, island 5, wreck 25, sketch 10, lifeline 12`. Blockade: a log boom and a Reef blockader raider (`spawnBlockader`), lifted when she is gone.

---

## 6. Weather, storms, wear {#mech_weather}

`weather.js` is noise-driven (`stormMul`, `rainMul`, `fogMul` above). Region factors (`main.js:1380`): reef [rain 1.3, storm 1.5, fog 0.9]; lantern [0.9, 0.8, 1.5]; drowned [1, 1.1, 1.4]; free [1.1, 0.8, 0.8].
**Scheduled front** (`mech_storm_front`): described in 5.2. Mara warns once (`state.hints.frontSeen`).

### 6.1 Storm wear on the hull `mech_storm_wear`
While `storm > 0.4` and the sea is on the beam (`side = |sin(angleDiff(heading, wind.dir))| > 0.6`):
```
stormWear += dt * storm * (side - 0.5) * (0.15 + 1.9 * max(0, sail - 0.2)) * (rowing ? 0.5 : 1) * 1.4 * salt
salt = (Old salt trait ? 0.5 : 1) * (hull >= 2 ? 0.5 : 1)
at stormWear >= 4:  hurtPlayer( (7 + 8*dread) * (1 - 0.5*onRoad) * (1 - 0.12*hull) );  stormWear = 0
```
Mara: "Put her bow to the waves ... Never side-on" (once, `hints.headSea`). Deep water hurts more.

### 6.2 Sail tearing `mech_sail_tear` (`storybeats.js sailTick`)
Only a real gale: `storm > 0.6 && wind.strength > 1.0`, sail `trim > 0.55`, not rowing, not already torn, `oilOn()` true.
`sailStrain += dt * (trim - 0.35) * 1.6 * (0.6 + (storm-0.6)*2.5 + max(0, wind-1.1)) * (1 - 0.15*sails) * (rum meal ? 0.4 : 1)`; warns at `SAIL_LIMIT*0.35 = 7`; tears at `SAIL_LIMIT = 20`. Torn: speed x0.66 (`state.sailsTorn`). Mend: stop and E with a **patch kit** (start 1, max 3; `state.patchKits`; kit price `35 * discount * costMul * buyMul * localMul`), or at a sailmaker. Strain decays 0.8/s when not gale.

### 6.3 Hull hit points
`state.hp` (start 100), `mods.maxHp = 100 + 30*hull`. `hurtPlayer(dmg)` rounds, shakes, hit-stops 60..80 ms; below 35% Mara says "lowhp" once. `hp <= 0` calls `sinkPlayer()` (11.3). Repair: harbours patch the hull free on docking where `havenOpen(d,'jobs')` (`interact.js:237`); a bed (`restBed`, `Math.ceil(8 * discount * costMul)` gold); the shipyard buy of hull; Drowned place-setting; Haven quay masons (`WORKS.quay`).

---

## 7. Lamp oil {#mech_lamp_oil}

Source: `oil.js`, `systems/storybeats.js oilTick`, `toggleLamp`. Never a game over.
- Starts burning from goal `OIL_FROM = 'calm'` (before then `oilOn()` is false and oil is held at cap).
- Capacity `oilCap(up) = 100 + 30*lantern`. Start 100 (`state.oil`).
- The lamp is **lit only after dark**: `lanternLit = night > 0.35` (by day never needed, fog and storm included: owner 2026-12-02).
- Burn per second: `0.26 * (1 + 0.8*dread) * (rowing ? 0.85 : 1) * (lantern >= 3 ? 0.8 : 1) * lampBurn()`; `lampBurn` is x0.5 near a lit Guild light (within 260) and x2 in open Lantern-water dark.
  Full lamp: about 385 s of burn, about a night and a half (a night is 240 s).
- **L** puts the lantern out by hand (`state.story.lampOff`): saves oil, sail by moonlight. With the lamp out (or oil 0): `rt.lampOut = true`; you cannot fish in the dark ("Too dark to see the line"), you see less, far lights come up brighter (`FAR_OUT 1.8`) once eyes adjust (`FAR_EYES 2.5 s`).
- Warnings: at 25% one Mara line (or toast if busy) per dark spell; at 0 "The lantern gutters out..." and Mara (once, `hints.oilOut`).
- Buy: `OIL_PRICE = 0.42` gold per unit (`buyOil`: `ceil(need * 0.42 * costMul)`); Tama sells at that; Lantern harbours pay `OIL_SELL = 0.9` per unit for oil you sell; the **supper** (keeper's basket) gives `SUPPER_OIL = 20` for a fish; relight dead Guild light costs `RELIGHT_OIL = 30` and pays `RELIGHT_PAY = 30`; Nell Wick `[UNVERIFIED: oil.js header says "Wick fills it for nothing"; not traced in code]`.
- The lamp also keeps things away: the follower stays further back with a better lantern (`back = 14 + 10*lantern + 6`); the lamp halves night-nerve rise (`S.flame`).
- Lantern tiers: 1 "see 15% further", 2 "30%" and cuts fog banks, 3 "45%, keeps the dark back" (burn x0.8).

---

## 8. Economy {#mech_economy}

There is no gold on the HUD (RULES 16): gold is seen in Orders (log), the harbour, the shipyard and the ship screen.
The meter `?econ=1` (`systems/econ.js`) books every gain to a source for tuning, dev builds only.

### 8.1 Sources of gold `mech_gold_sources`
| Source | Amount (code) | Where |
|---|---|---|
| Main goal rewards | per goal `reward` (12, 12, 36, 18, 24, 24, 30, 24, 24, 18, 12, 36, 30, 18, 18, 0, then 25 x5) | `objectives.js` |
| Side goal rewards | fish 15, hail 12, bottle 15, paint 12, fruit 12, dolphin 12, errand 24, salvage 24, raider 36 | `SIDE_GOALS`, plus the extra list at `objectives.js:288..297` |
| Deliveries | `reward = round(20 + dist*0.12 + to.dread*40)`; Crown timed x1.45 on time / x0.55 late (`DUE_GRACE 15` s) times `recordMul` | `jobs.js makeJob`, `regions.js jobPay` |
| Passengers | `round(15 + dist*0.09)` | `passengers.js makePassenger` |
| Commissions | fish `min(130, round(12 + price*kgAvg*n*0.8 + 5n))`; fruit `10 + 4n`; crates `round(30 + dist*0.06 + 6*crates)`; bounty `35n + 10`; spot `20n + 10` | `jobs.js commissionsFor` |
| Patron steps | `STEP_PAY [40, 60, 95] * (1 + harbour dread)` | `systems/patrons.js` |
| Treasure chests | loot value x `lootMul` x tier; first chest easy | `systems/interact.js:317` |
| Salvage | named wreck `gold * lootMul`; random `loot * 1.3 * lootMul * salvageMul * regionMul` (Reef 1.5) | `interact.js:363` |
| Raider sunk | `round((45 + rand*70) * hullScale * (struck ? 0.5 : 1))`; Reef bounty `+40` at a Reef harbour | `storybeats.js onHitEnemy`, `regions.js BOUNTY` |
| Market | fish `value*0.7*(1+0.05*lvl)*hm*festival 1.5*sellMul`; fruit `price*n*0.7*(1+0.05*lvl)*hm*sellMul` | `ui/harbour.js:251` |
| Trade crates | see 8.3 | `systems/trade.js` |
| Hut | n>10: `10 + 2n` (+40 if 20); trinket if n>=17 | `hut.js settle` |
| Race purse | `RACE_PURSE 30`, `RACE_PURSE_EACH 10` (30..60) | `regions.js` |
| Relight a Guild light | 30 | `RELIGHT_PAY` |
| Charting | +5 gold per island charted (toast hidden in deep dread) | `main.js:1166` |
| Harbour event help | `PAY` table | `systems/harbours.js` |
| Remnant sale | `CHEST[x].value` (0 = nobody buys) | `chest.js chestSell` |
| Haggle | multiplier 1.3 (1.5 on nat 20) on a good roll; 0.9 (0.8 on nat 1) bad | `ui/harbour.js:319` |

### 8.2 Sinks `mech_gold_sinks`
| Sink | Amount |
|---|---|
| Ship upgrades | `UPGRADES[].cost[lv] * UP_MUL[lv] * discount * costMul` with `UP_MUL = [1.3, 1.6, 1.9]` (sails 120/300/650, rudder 100/250/500, lantern 80/200/450, spyglass 100/250/500, hull 100/260/520, cannons 140/320/640, crew 150/350/700 base) |
| Bell / boat | bell 150/320/600; boat 120/300 base (`GEAR.cost`), boat x0.7 in the Free Cays (`CHEAP_IN`), times discount and costMul |
| Cannonballs | 10 for `ceil(25 * discount * costMul * buyMul)`; chain shot 10 for `CHAIN_COST = 35` |
| Patch kit | `ceil(35 * discount * costMul * buyMul * localMul)` (max 3 aboard) |
| Oil | 0.42/unit |
| Stores | `STORE_PRICE = 3` per day of food or water at a market (`fillStores`) |
| Bed | `ceil(8 * discount * costMul)` |
| Hire a hand | `cost = 40 + 10*rand(0..4)` (40..80), stays 3..5 days (`crewForHire`) |
| Tavern dice (Pig) | 10 gold a game (stake x2 back on a win) |
| Rumour | `RUMOUR_COST = 40` |
| Parley | tribute `30 + round(15*hullScale)`; Sea-chart scrap 35; chart 25; oddment 12; supplies 25; rum 20 |
| Standing owed | `OWED_PER_POINT = 25` per negative point (`systems/standing.js owed`) |
| Charters | Crown 1400, Cays 1000, Reef 1100, Guild 1200 |
| Haven works | quay 600 (+3 coir), glass 350 (+4 glass), bell 800 (+2 silver) |
| Boarding | `BOARD_GOLD = 0.15` of gold plus one crate |
| Sinking | one third of the gold |

`costMul()` (`main.js:512`) = `dreamCost(id) * haggleNat1(1.1) * feelOf(d).buy`; `dreamCost`: last throw (within 1 day) below 10 = x1.15, 17+ = x0.9.
Standing discount: `discount(rep) = 1 - 0.05 * friendLevel(rep)`; `friendLevel = clamp(floor(standingPoints/3), -2, 3)`.

### 8.3 Trade runs and market memory `mech_trade` / `mech_trade_pressure`
Source: `systems/trade.js` (full game; not in the Drowned; `tradeOn(d) = !DEMO && d && d.region !== 'drowned'`).

Goods (`GOODS`): cloth (Crown, base 22), coir rope (Free, 18), rum (Reef, 20), glass (Lantern, 24), salt (Home, 14); luxuries: silver plate 62 (Crown), tobacco 40 (Cays), powder 46 (Reef), candles 34 (Lantern), linen 30 (Tama); found-only spices: pepper 46, saffron 70, cloves 52, blue salt 90 (never sold at a market; found by the herbalist: `systems/spice.js`).
`WANTS = { crown: coir, free: cloth, reef: salt, lantern: rum, home: glass }`.

Constants: `MADE_MUL 0.55`, `WANT_MUL 1.75`, `DRIFT 0.22`, `SELL_CUT 0.9`, `HOLD 4`, `HOLD_HULL 2` per hull level, `+2` with the charter master aboard (`room()`), `RUMOUR_P 0.3`.

```
drift(region,good) = 1 + (rand(week, region.length*31 + good.length, seed+77) - 0.5) * 2 * DRIFT      week = floor(dayN/7)
basePrice(normal)  = round(base * (from==region ? 0.55 : WANTS[region]==good ? 1.75 : 1) * drift)
basePrice(luxury)  = round(base * (from==region ? 0.8 : 1.5) * drift)
basePrice(found)   = round(base * (wanted includes region ? 1.6 : 0.8) * (region=='lantern' ? 1.25 : 1) * drift)
price(region,good) = max(2, round(basePrice * (1 + pressure)))
sellPrice          = max(1, round(price * 0.9))
```
**Market memory** (owner 2026-11-28): `SELL_PUSH 0.07` (each crate sold lowers), `BUY_PUSH 0.05` (each bought raises), `PUSH_MIN -0.45`, `PUSH_MAX 0.4`, `RECOVER 0.06` per day:
```
pressure(region,good) = sign(v) * max(0, |v| - RECOVER * max(0, today - m.day))      (v stored per "region:good")
push(): v = clamp(pressure + dv, PUSH_MIN, PUSH_MAX); m = { v, day: today }
sellAll(): for each crate: gold += sellPrice(...) * mul; push(region, good, -0.07)        (each crate sold lowers the NEXT one's price)
buy():    price = ceil(price(...) * mul); needs gold and carried() < room(); push(+0.05)
```
Multipliers on top (`ui/harbour.js:296`): trader hand buys x0.9, sells x1.1; harbour feel `FL.buy`; chartered water sells x1.08 (`charterSell`). `tradeRumour(d)`: 30% on a pier, names the best gain (>= 8) between regions.
Kept per water in `state.story.market`; cargo in `state.story.cargo`; `state.stats.trades` counts crates (feeds Odile Marr).

### 8.4 Harbour state ("plenty") `mech_harbour_feel`
`plentyLevel(d)` (`harbours.js`) -2..3:
```
sc = deliveries*2 + visits + sold*0.5 + helped*4 - scar*2 - max(0, away - NEGLECT_FROM 21) * NEGLECT_PER_DAY 0.25
target = sc>=20 ? 3 : sc>=10 ? 2 : sc>=4 ? 1 : sc>=-3 ? 0 : sc>=-8 ? -1 : -2
level moves one step per STEP_DAYS 3 days; dread >= 0.55 caps at -1, >= 0.7 at -2; Haven Hesk uses haven().plenty
```
`FEEL[level]` (`harbours.js:161`): buy x1.3/1.15/1/1/0.95/0.9, sell x0.75/0.9/1/1/1.05/1.1, stores cap 2/4/6, `hire/dice/game/ammo/made/luxury/jobs` flags (jobs 0/1/2/2/3/3). Level -2: yard shut, no hands, no dice, no ammo, no jobs. Level >= 2: luxury goods sold by its water (Crown silver, etc.).
**The law**: `refuseAt(d)`: Tama refuses at standing -2 (`REFUSE_AT = -2`), plenty >= 2 harbours at -1, plenty <= -1 never; refusal text `refuseLine`; refused harbours open the **back door** at night by boat (`NIGHT` table, one buyer, stores 0) `mech_back_door`. Dying harbours "ask nothing" (`noQuestions`, `REFUSE_AT+1`).
**Named place price rules**: Gloomhaven moon-price `moonMul = 0.85 + 0.3*litAt()`; Saltwrack stores/kit x0.8 (`systems/namedplaces.js`).

### 8.5 Standing `mech_standing`
`systems/standing.js`: points per harbour `visits + 2*deliveries + regionMark(region) - fadeOf(r)`; level per `PER_LEVEL = 3`; `FADE_FROM = 12` days away then a point every `FADE_EVERY = 5`; region marks clamp -12..9; `REFUSE_AT = -2`; `OWED_PER_POINT = 25`. Earned: the Patience helped (+), a Guild light relit (+), harbour events resolved (`mark(region, 2)`), spared raiders (`+1`); lost: staying away, giving up a delivery, bluff caught or fighting the Toll, robbing the Patience, hunting struck raiders (`-2`). After the first throw, low standing: pier voices say nothing (go-between still hears).

### 8.6 Upgrades and what they open `mech_upgrades`
`UPGRADES` (7 trackable levels 0..3, `MAX_LEVEL = 3`): sails, rudder, lantern, spyglass, hull, cannons, crew (+ bell, boat in `state.upgrades` via `GEAR`).
`UP_CARD.opens`: sails 3 "with the lens lantern, the far fog wall"; rudder 2 "threads the gap into Glass Lagoon"; lantern 1 "holds more oil", 2 "cuts fog banks; with hull or sails 3, the far fog wall"; hull 2 "takes the breakers at the Ribs; storms hurt less", 3 "with the lens lantern, the far fog wall".
Shop gating: an upgrade is bought at any shipwright after goal `upgrade` (`GATE.tab.wright = 'upgrade'`); no harbour is "shut" but dying yards stock less (`yardTop`/`yardShut`).

---

## 9. Jobs, commissions, passengers, patrons {#mech_jobs}

### 9.1 Deliveries `mech_jobs`
`makeJob(world, from, serial, maxDist=750)`: seeded by `hash2(from.seed, serial, 99)`; a destination harbour 120..maxDist units away (first jobs 420 until goal `tavern`); `dark = rng < smoothstep(0.35, 0.8, dread at harbour)` picks from `ITEMS_DARK`; reward as 8.1; distance shown pier to pier. One job at a time (`state.job`). Never beyond the fog wall (`jobs.js reach`: `if hypot > reach - 90 continue`). A job pointing beyond the wall after the wall changes is released with a toast.
`mech_crown_deadlines`: a Crown-origin job gets `timed = deadlineFor(dist) = round(dist/6 + 60)` game seconds; `takeJob` sets `due = nowD + timed/690`; on time (<= due + `DUE_GRACE 15` s) pay x1.45, late x0.55; Crown record: +5% per clean line (cap +25%), -15% per black line (floor 0.55); three clean lines in a row cancel one black (`crownLine`). Mast pennants (`PENNANTS 6`) strike hourly. Lane arrivals give one clean line per harbour per day (`laneArrival`). P-CROWN-5: once per voyage a long run (`TIGHT_DIST 350`, 118 s) with the next black line already written.

### 9.2 Commissions `mech_commissions`
Kinds: `fish, fruit, crates, bounty, spot` (`spot` excluded above dread 0.55); two per board per serial; three commission places (`state.quests`). Fish commission: species from `FISH` pool in dread range; fruit `4..8`; crates 2..3 in free water 170..430 out; bounty `n = dread>0.5 ? 1 : 1..2`; spot dolphins (70%, 2) or whales (1). `sellable(state)` keeps aboard what open errands still need (`fishKeep`, `fruitKeep`). `questProgress` per type: fish count, fruit count, crates got, bounty `stats.sunk - q.base`, spot `stats[what] - q.base`, carry `arrived`.

### 9.3 Passengers `mech_passengers`
`makePassenger`: 55% a day (forced for goal `passenger`: nearest harbour first); destination 150..1100 away; `reward = round(15 + dist*0.09)`; `timer 12` then a line every `28 + rand*22` s. Cast (`PEOPLE`): Old Wendel, Pippa Fairweather, Brother Ansel, Mags & Tully, Captain Ruy, a quiet woman in grey, Pim, Master Odo. Rules: storm (>0.4) 60% seasick lines; dread > 0.55 half dark lines (region-specific `DARK_BY`); `hutWord` (12% a line tells the way to the hut: `PASSENGER_P`); treasure hint 30% (puts a rumour on the chart); banter with Mara (nobody answers Mara; hints rare 20%). Four remember you across voyages (`ARC`, `state.story.pax`). Flavour lines use `mate.aside` (quota 8.7). A passenger sometimes asks to sail as crew (30%, `crew.length < 2`). Passenger delivery stat `stats.passengers`.

### 9.4 Patrons `mech_patrons`
`systems/patrons.js`: each harbour of the four waters and Tama has one seeded patron (`patronOf`: not the Drowned, not the fog haven): six stories (`STORIES` keys feast, widower, mason, naturalist, choir, smuggler) of three steps each; each step is one of fish, fruit, crates, bounty, spot, carry (parcel to another harbour). Steps use a commission place; pay `STEP_PAY [40,60,95] * (1 + dread)`; last step leaves a find (`findLook`) and a good word (`rep.helped`); far out the last line goes wrong (`wrong`). `state.story.patrons[d.id].step`, `stats.patrons`. Feeds conduct "stories".


### 9.5 Harbour board and signs
Harbour tabs and gating: see 16.2. Residents' stories (`life.arcs`, eight stories, each in one harbour per voyage: CANON 2026-11-26) count as "stories" in conduct.

---

## 10. Gathering: fishing, fruit, digging, wrecks, finds {#mech_gathering}

### 10.1 Fishing `mech_fishing` (`fishing.js`)
Unlocked at chapter 1 (`UNLOCK.fish = 1`). C starts a swinging power meter; C again casts (short cast: small easy fish by the boat; long: big, rare, hard, longer wait). Under way, C drops the anchor first (`FISH_START_SPEED 2.5`, `FISH_PENDING_MAX 8` s).
Wait: `wait = (rand(2.5,7) * (1 - 0.25*bonus) + 2.5*castPower) * waitMul` (marks `MARK_WAIT 0.7`, silver shoal faster). C in the wait holds `EARLY_HOOK 0.25` s.
Bite ring: a needle sweeps; strike (C / Space) on green marks (gold is better); `STRIKE_TOL 0.06` s. Each hit pulls the catch meter up; bigger fish turn faster with smaller marks; **three misses and it is gone**; too slow on the bite or the meter running dry also loses it. Ring modes by water: calm, night (marks glow near the needle), swell (needle surges), deep (HOLD C on green), wreck snag (red marks: strike one and the line catches, two misses), shallows etc. Fisher marks near Tama.
Species (`FISH`, id name weight diff price/kg dread range): sardine, snapper, mahi, tuna (price 3), sword, grouper (rare, 14), cuttle, barracuda, bream, moonfish bright 0..0.5-0.75; dark: lantern (night, 0.3+), eel (0.35+), pike (0.5+), key (60/kg, 0.55+), angler (night, 0.7+); eclipse: copperjack 30, noonray 26. In wrong water (`env.colour`) 70% of bites are the wrong fish. Fish sell by `kg*price`; `stats.fish` counts; each fish adds `FISH_FOOD 0.15` days of food.

### 10.2 Fruit `mech_fruit` (`fruit.js`)
Jungle and sandbar isles grow one kind (`fruitOf`: sandbar = coconut; else `FRUIT_ORDER[(seed>>3)%5]`: coconut 4g, banana 4, mango 6, pineapple 7, papaya 5). E to pick; once a day per isle (`state.harvest[id] >= dayN`). `+FRUIT_FOOD*2 = 0.4` days of food each and resets `state.story.fresh` (scurvy clock). Names go dark above dread 0.5.

### 10.3 Digging `mech_digging` (`digging.js`, `systems/interact.js:300..350`)
Riddle gets you to a shore; E on the right shore starts the probing mini-game (a wrong shore: short dig "only sand and crabs"; two failures prompts a reread). Grid 8 x 5 squares.
- `digs` before the tide/dark: `round((first ? 13 : 10) + tools - (dread>0.5 ? 1 : 0))`, `tools = (1 - mods.digTime)*6 + (dig buff ? 2 : 0)`; `stones` `first ? 2 : 3 + (dread>0.4)`; `lie` 0.3 chance a square lies if dread > 0.5.
- Beach kinds (per isle `hash2(d.seed,41,3)%4`, first is sand): **sand** (damp; two stones break the shovel, tide after `digs`), **shingle** (gulls; 3 stones break it; +3 stones), **dune** (bearing marks; wind fills the oldest hole), **mud** (bearing; no tide; +3 digs; mud swallows a square). Three failures modes: tide, stones, packing up.
- Noon-shadow isles: chest under the tip of the arch shadow at noon.
- The second chest has a hole already dug over the chest once (`predug`, clue `CL-H3-hole`).
- Reveal: chest rises about 3.3 s (`REVEAL_T 3.3`, skip after `REVEAL_FREE 1.9`), seven chest makes.
- Payout: first chest `land(null)` (no check); later chests a d20 `rollCheck` with `TREASURE_TIERS` (nat 1 or <=1 MOSTLY ROT x0.4; <=6 x0.7; <=14 x1; <=19 x1.4; else x2 "king's ransom"; nat 20 top). Crew bonus applies. `findLook(0.45)` after 2.6 s (a found cosmetic for the ship).
- **Treasure finds** (`finds.js`, `FIND_CHANCE = 0.4`): one of chart scrap, goods crate, patch kit or plank, log page, curio (sea chest), oil or shot, oddity (deep dread only).
- Crew work is faster with spirit (`WORK[band].digTime`).

### 10.4 Wrecks and salvage `mech_salvage`
Six fixed named wrecks (`systems/wrecks.js`, by seed): a Crown payship, a Guild oil tender, an old hulk, the Patience's husband's boat, a merchant brig near home, far out a ship in the Gull's colours. E within 22: `need = 3.4 * digTime * (dig buff ? 0.7 : 1)` s. Named wreck: own gold and find, once. Rumours on piers (`wreckRumour`). Chart scrap finds put a wreck on the chart.

### 10.5 The sea chest `mech_sea_chest` (`chest.js`)
Fourth log bookmark, there from the first item (RULES 12/13). Three kinds: **keep** (Kestrel's lamp: `isKnown 'lamp'`; lead line holds the ship off a slick; lamplighter's shutter), **look** (cosmetics fitted free by any shipyard), **remnant** (kept or sold: clapper 30, slips 5, lampglass 12, ledger key 8, chain 15; refused: shell, ground die, carved stone, bronze bowl, cup). `chestAdd` once per id; `findLook(chance, water)` picks an unowned look.

---

## 11. Combat, raiders, fire, boarding, sinking {#mech_combat}

Source: `combat.js`, `raiders.js`, `systems/danger.js`, `systems/storybeats.js`. Cannons unlock at chapter 3 (`UNLOCK.cannons = 3`).

### 11.1 Gunnery `mech_cannons`
- Space fires a broadside; `BEAR = 0.95` is the arc to either beam; `GAUGE = { spread: 0.6, dmg: 1.2 }` (the spyglass-style gauge: tighter spread and more damage the better you hold the aim).
- Player shot damage `14 + 4*cannons` (`mods.dmg`); reload `1.9 - 0.3*cannons` s (`mods.reload`), x0.8 with Bram Coyle (`mech_hands`), plus crew `WORK[band].reload`.
- Chain shot (`CHAIN_COST 35` per ten): `CHAIN_RIG = 0.2` (rig damage) and `CHAIN_HULL = 0.3` (hull damage multiplier): it cripples speed, not the hull.
- Ammo: 10 balls bought at harbours that stock them (`FEEL.ammo`).

### 11.2 Raiders `mech_raiders`
- Raider shot `HIT = [9, 13] * threat`; `threat = REGION_THREAT[region] * (1 + DAY_GROWTH * min(1, dayN/DAY_FULL))`, `REGION_THREAT = { home 0.6, free 0.85, crown 1, lantern 1, reef 1.25, drowned 1.3 }`, `DAY_GROWTH = 0.5`, `DAY_FULL = 30`.
- Crews (`raiders.js`): wolves = the Red Widow (`WIDOW_PACE = max(12, gull*1.12 + 3)`), tollmen = the Toll (`TOLL_MARK = 7`), beggars = the Patience, collectors = the Quiet Hand. Spawn: `CREW_GAP 1.5`, `CREW_TRY 25`, `CREW_P 0.14`.
- Sinking a raider pays `round((45 + rand*70) * hullScale)` (half if she had struck); `stats.sunk++`; feeds goal `raider` and bounty commissions.
- Mercy `mech_mercy`: `SUBMIT_AT = 0.3` of hull and she strikes (stops firing); spared if you leave her alone (`SPARED_AT = 230` distance): deed `spared` (+3 mercy, +1 standing); firing on a struck ship is `hunted` (-4 harm, -2 standing; `HEAVY_HUNTED 3` counts for the `heavy` ending).

### 11.3 Fire `mech_fire`
A hit may set the deck alight: `FIRE_P = 0.28`; burning drains `FIRE_HULL 0.13` of hull over `FIRE_TIME 9` s at `FIRE_DPS 1.4`. Rain and a dive put it out; the crew fights it (mood unaffected).

### 11.4 Boarding `mech_boarding`
A raider alongside (`BOARD_R 7.5`) a ship slower than `BOARD_SLOW 3.5` for `BOARD_TIME 3.2` s boards: you lose `BOARD_GOLD = 0.15` of your gold and one crate (`stats.robbed++` feeds conduct harm). Keep moving or keep the cannons going.

### 11.5 Sinking and the founder `mech_sinking`
- `sinkPlayer()` (hull 0): lose **one third** of the gold, the whole hold (crates), stores capped at 1, mood `-0.3`; a fisherman drags you to the nearest harbour (Haven Hesk if you are in the home sea). No game over.
- `founder()` at dread >= `FOUNDER_DREAD 0.85`: you wake at Tama at dawn; cargo and boat lost (see 12).
- Hull hp `100 + 30*hull`; repairs: shipyard (cost scales with dread and standing), patch kit for the sail only.

---

## 12. The deep seas and the follower {#mech_deep_seas}

Source: `systems/deepseas.js`, `systems/danger.js`.
- Deep seas begin at dread `DEEP_FROM = 0.65`; lost sailors at `LOST_FROM = 0.6`.
- `DEEP_SWELL = 0.4` extra swell; `SWAMP_EVERY = 70` s a wave may swamp a ship lying still; `STORM_WORK = 6` crew work cost in a storm.
- The follower `mech_follower` (`danger.js followerTick`): active when dread >= `FOLLOW_DREAD 0.68`, away from land (`FOLLOW_LAND 70`), and the ship lies still or dark (slower than `FOLLOW_SLOW 3.2` or lamp out). Strikes every `STRIKE_EVERY 22` s for `STRIKE [9, 16]` hull. Keep moving, keep the lamp lit (the follower stays further back with a better lantern).
- Whirlpool and rock hazards: `[UNVERIFIED / OPEN QUESTION]` whirlpool parameters were not traced.

---

## 13. Crew, hands, morale {#mech_crew}

Source: `systems/voyage.js`, `systems/hands.js`.

### 13.1 Stores `mech_stores`
`STORE_MAX 6`, `STORE_START 4` days of food and water each; `STORE_PRICE 3` per day; running out: hungry (mood -0.5/day), thirsty (-0.8/day). Fresh fruit resets scurvy: `FRESH_EAT 3` days, sick at `SICK_AT 6`, lose a hand at `LOSE_AT 9`. Rats `RAT_P 0.22` take stores; pilfering `PILFER_P 0.45` of a lean larder.

### 13.2 Morale `mech_morale`
`MOOD_START 0.7`. Per day: sea -0.12, storm -0.6, hungry -0.5, thirsty -0.8, music +1.2 (the mate's guitar), nerves -0.25, sick -0.3. One-offs: dock +0.1, rest +0.35, sunk +0.1, chest +0.1.
`BANDS`: glad >= 0.65, steady >= 0.4, quiet >= 0.2, sullen below.
`SAIL_WORK = { glad 1.03, steady 1, quiet 0.93, sullen 0.82 }` multiplies ship speed; `WORK[band]` = `[dig, reload]` multipliers.
`LEAVE_AT = 0.12`: below it a hired hand leaves at the next harbour.
Nerves (`NERVE_FAR 140` from land): rise 1/90 per s, fall 1/40; a lit light at n > 0.35, the bell at 0.6, the crew count at 0.85 (a sense that someone is missing).

### 13.3 Hired crew `mech_hired_crew`
Unlocked chapter 3 (`UNLOCK.crew = 3`). `HANDS_MAX 2` aboard. Cost 40..80, stay 3..5 days; traits: lucky, salt, tongue, rower, eyes, omen. A passenger may ask to sail as crew (30%).

### 13.4 Named hands `mech_hands`
Six, one earned at a time through a deed (`LATER_DAYS 8` before a second):
| id | Name | Role | Earned by | Effect |
|---|---|---|---|---|
| `npc_bram_coyle` | Bram Coyle | gunner | three raiders taken | reload x0.8 |
| `npc_odile_marr` | Odile Marr | trader | ten crates run | buy x0.9, sell x1.1, +2 hold (charter master) |
| `npc_old_tansy` | Old Tansy | herbalist | a kindness to the Cays or three Cays deliveries | spices, stores |
| `npc_juno_cray` | Juno Cray | pilot | grounded twice | holds the helm off shoals |
| `npc_teodor_sill` | Teodor Sill | diver | three dives | air x1.5 |
| `npc_nell_wick` | Nell Wick | go-between | six deliveries | hears what piers will not say |

`[UNVERIFIED / OPEN QUESTION]` `systems/interact.js:265` still says "Ines comes back from the quay"; CANON renamed her Nell Wick on 2026-11-28. A stale string.

---

## 14. Gear: diving bell and ship's boat {#mech_gear}

Source: `gearplay.js`. Bell `item_diving_bell` and boat `item_ships_boat` live in `state.upgrades`.
- Cost bell 150/320/600, boat 120/300 (x discount x costMul). `SOLD_IN`: bell `[null, reef, reef]` (level 1 not for sale, found; 2 and 3 at Reef yards), boat `[null, lantern]`. `CHEAP_IN`: boat x0.7 in the Free Cays.
- Drag: `GEAR_DRAG` bell 0.04; `TOW_DRAG [0.02, 0.15]` (boat towed). Storm: the boat is lost above `STORM_AT 0.7` if towed. Dive: `LINE_HOLDS 45` s of line, `TETHER 260` max range, `AIR 40` s (x1.5 with Teodor Sill).
- Six dive `SITES` with clue ids `CL-G-*`; a gear clue is read by diving, which is also what counts toward `regionsSeen` (see 16.3).
- Boat: reach shallows and islets a ship cannot enter; rows and carries one find home.

---

## 15. The die, the hut and conduct {#mech_hut}

### 15.1 The hut `mech_hut` (`hut.js`)
One throw per game day. The hut lies at the Hut isle (goal `hut`). Roll d20 `n`:
- `n > 10`: gold `10 + 2n` (+40 on 20); trinket at `n >= 17`.
- `n == 10`: nothing.
- `n < 10`: a fail: a glitch (visual), a dread shift (see `dreamShift`), candles `1 + fails` burn.
- A bottle read earlier may preset `story.fate` for the first throw.
- "Set the die down" needs clue `setdown`, and works once.
- Throw effects on dread for one day (`dreamShift`): 20 = -0.3; 11..19 = -0.18; 1 = +0.15; 2..9 = +0.1; the Kestrel lamp halves positive shifts.
- `markFromRoll`: a 1 gives the mark "counted", a 20 gives "called". `tableOpen` = `d3Open` or any hut throw.
- `landing.js` is a trial behind `?landing=1`, not in play.
- Hut gold wording (E4) is "for later" in CANON: `[UNVERIFIED / OPEN QUESTION]`.

### 15.2 Conduct `mech_conduct` (`conduct.js`)
Constants `CLEAN_MERCY 30`, `HEAVY_HARM 20`, `HEAVY_HUNTED 3`, `WEIGHT_PER 12`.
```
mercy = spared*3 + carried + parcels*0.5 + stories*3 + helped*3 + restored*8
harm  = hunted*4 + robbed*5 + lost*8 + left*2 + salt*3
conductWeight = clamp(round((mercy - harm) / WEIGHT_PER), -2, 2)
```
Conduct decides whether `clean` or `heavy` options open at the Table.

---

## 16. Clues, the seven questions and the gates {#mech_clues}

### 16.1 The clue ledger `mech_clue_ledger` (`clues.js`)
About 50 `CLUES` rows: `{ id, region, q, w, cap, gear }`. `q` is the question (1..7), `w` the weight, `cap` an optional capability it grants (`hum`, `lookup`, `setdown`, `lamp` ...), `gear` marks a dive-found clue. `level(q) = min(3, sum over regions of the heaviest seen weight)`. `isKnown(cap)` is true if any seen clue carries that cap.
`d3Open` = three questions at level >= 2. Dread below 0.5 reads clues as stories; above, as testimony.
The seven questions are as CANON section 4 (not restated here).

### 16.2 UI gates `mech_gates` (`gates.js`)
`GATE` maps `tab / btn / data / log` to a goal id: nothing in the interface is shown before the goal that introduces it (RULES: wordless HUD, never a tutorial). Examples: shipyard tab (`GATE.tab.wright`) after `upgrade`; log tab after `tavern`; data tab after `chart`.
Chapter unlocks `UNLOCK = { fish 1, oars 2, passengers 2, crew 3, dice 3, haggle 3, cards 3, cannons 3 }` (a chapter number, not a goal id).

### 16.3 The walls `mech_walls`
`GATES = [430, 430, 820, 1250, 1650, 1650]` per chapter (sailing radius from Tama). Before the first throw the wall is the chapter's; after the throw `gateRadius = max(strataGate, 1650)`.
- 1650 wall (`passes.js WALL_R`): holds until `lantern >= 2` AND (`hull >= 3` or `sails >= 3`), or `story.crossed`. The Ribs (`RIBS_SET 34`, `RIBS_LULL 9`) are the pass.
- 1950 wall: holds until `regionsSeen >= 3` (or `story.free`).
- `[UNVERIFIED / OPEN QUESTION]` `regionRead` lets region `deep` (no gear clue) and `home` (`CL-G-home`) count toward `regionsSeen`. Whether the owner intends that is not stated.
- Pass trials (`passes.js`): `LINE_HALF 0.05`, `LIGHT_IN [260, 40]`, `TUNE_GAPS 5`, `GAP_HALF 24`, `SLICK_GAPS 4`, `SLICK_HALF 16`, `LAMP_EYES 6`, `LAMP_AIM 0.1`, `LAMP_SEE 450`.

---

## 17. Objectives chain {#mech_objectives}

`objectives.js MAIN_GOALS`, in order (chapter in brackets; rewards as 8.1):
| # | id | Chapter |
|---|---|---|
| 1 | `quest_sail` | 0 Sea legs |
| 2 | `quest_harbour` | 0 |
| 3 | `quest_dig` | 1 Perrin's riddle |
| 4 | `quest_upgrade` | 1 |
| 5 | `quest_calm` | 2 Working waters |
| 6 | `quest_tack` | 2 |
| 7 | `quest_job` | 2 |
| 8 | `quest_passenger` | 2 |
| 9 | `quest_chart` | 2 |
| 10 | `quest_tavern` | 3 Check my chart |
| 11 | `quest_perrin` | 3 |
| 12 | `quest_checkchart` | 3 |
| 13 | `quest_riddle2` | 3 |
| 14 | `quest_bottles` | 4 Strange notes |
| 15 | `quest_gossip` | 4 |
| 16 | `quest_hut` | 5 The table |
| 17 | `quest_perrin_crown` | 5 (full game, region) |
| 18 | `quest_perrin_free` | 5 |
| 19 | `quest_perrin_lantern` | 5 |
| 20 | `quest_perrin_reef` | 5 |
| 21 | `quest_perrin_drowned` | 5 |

Side goals: `quest_fish`, `quest_hail`, `quest_bottle`, `quest_paint`, `quest_fruit`, `quest_dolphin`, `quest_errand`, `quest_salvage`, `quest_raider`.
Migration `state.goals.v` (v3). Dev: F7 skips a goal, comma/period jump quests (`?dev=1`).

---

## 18. The Table and the endings {#mech_table}

Source: `table.js`, `endgame.js`, `edge.js`, `lullaby.js`. The Table sits at (1377, -1966), about 2400 from Tama.
- Arrival: `NEAR 340`, `AT 50`; the `TABLE_KEY` copy of the save is kept so the endings can be replayed.
- The Edge (`edge.js`): dread >= 0.9 once: `AHEAD 240`, `PULL_R 340`, `EXIT_D 390`, `C_FAR 1.3`, `C_EDGE 3.6`, `OVER_D 4`.
- Abyss: `abyss.k` goes 0 at dread 0.86 to 1 at 0.97. The Eye wakes after `fullTime > 140` s (200 s with clue `lookup`); the leviathan cycle; the ending triggers at `fullTime > 170`.
- **Last-throw weighting** (`table.js bookWeight`, `finalThrow`):
```
w  = sum over every hut roll r: (r.n >= 11 ? +1 : r.n <= 9 ? -1 : 0)        // a 10 counts nothing
w  = clamp(-3, 3, sign(w) * round(|w| / 2))                                  // symmetric halving (owner 2026-11-19; round(-0.5) was 0)
w  = (w < 0 and isKnown 'lamp') ? ceil(w / 2) : w                            // Kestrel's lamp halves only a BAD weight (-1 becomes 0)
bookWeight = clamp(-3, 3, w + conductWeight)                                 // deeds add, not replace (owner 2026-11-28); conductWeight is -2..2
finalThrow(n): wt = (n == 20 or n == 1) ? 0 : bookWeight;  total = clamp(1, 20, n + wt)
               end = total >= 20 ? 'sleep' : total >= 10 ? 'dreams' : 'rises'
```
A natural 1 or 20 stands as thrown (no weight). Demo build: `conductWeight` and `extreme` return 0 / null.
- **Table choices** (`tableOptions`, in the order offered):

| Option id | Label (code) | Exact condition | Outcome |
|---|---|---|---|
| `heavy` | Take the book she turns round to you | `extreme(state) == 'heavy'`: `hunted >= HEAVY_HUNTED 3` or `harm >= HEAVY_HARM 20`. Returned ALONE: nothing else is offered | `ending_heavy` (closed, `story.over`) |
| `clean` | Let her close the book on the page as it is | `extreme == 'clean'`: `harm == 0` and `mercy >= CLEAN_MERCY 30` (offered in front of `throw`) | `ending_clean` |
| `throw` | Throw the die | always (unless heavy) | `finalThrow`: `ending_sleep` / `ending_dreams` / `ending_rises` (rises is closed) |
| `tune` | Hum the tune the two of them play | `isKnown(state, 'hum')` | `ending_tune` |
| `mara` | Let Mara throw | `!story.maraTried` (once; she cannot pick it up, CANON 2026-11-12; the choices then come back) | no roll: sets `story.maraTried = 1`, shows one line (the die does not move for her), then `openTable()` again with the choice gone (`main.js` `ch.id === 'mara'` branch) |
| `ask` | Ask her who counts | `!story.asked` and `level(state, 1) >= 2` (once; she writes YOU) | sets `story.asked`, options return |
| `sit` | Walk round and sit in the other chair | `level(state, 3) >= 3` | `ending_sit` (closed) |
| `leave` | Push your chair in and go back to the boat | `story.kept` or `hut.rolls.length <= 1` | `ending_leave`: seeds the Unseen Throw |

Closed endings (`story.over`): `rises`, `sit`, `heavy`. `ENDINGS` titles: THE LONG SLEEP, GOOD DREAMS, SHE RISES, THE TUNE IS KEPT, THE UNSEEN THROW, YOUR SEAT, THE CLEAN PAGE, LOWER IN THE WATER. `ENDINGS` and `EPILOGUE` text are drafts (CANON section 8).
```mermaid
flowchart TD
  A[Arrive at Table] --> X{extreme?}
  X -- heavy --> H[ending_heavy]
  X -- clean --> C[offer clean and throw]
  X -- none --> O[offer throw, tune, mara, ask, sit, leave by conditions]
  C --> T
  O --> T[throw d20 n]
  T --> N{n is 1 or 20?}
  N -- yes --> W0[weight 0]
  N -- no --> W1[weight bookWeight]
  W0 --> R{total}
  W1 --> R
  R -- 20 or more --> S[ending_sleep]
  R -- 10 to 19 --> D[ending_dreams]
  R -- below 10 --> U[ending_rises]
```
- Mara's memory is told in four pieces; she waits 90 s.
- `[UNVERIFIED / OPEN QUESTION]` Ending texts, the Long Sleep's world effect, Perrin's five letters, the epilogue lines and the credits are drafts or open in CANON section 8 and stay the owner's call. The noon-bell stroke count is open; the bell count (D1) is "for later".

---

## 19. Late game: charter, Haven Hesk, threads {#mech_late_game}

### 19.1 Captain's Charter `mech_charter` (`charter.js`)
Costs: Crown 1400, Cays 1000, Reef 1100, Guild 1200. Known after `KNOWN_AT 2` deliveries to that water. `ROAD_R 80`, `ROAD_STEP 180` lays the Charter Road (storm wear halved on it). A charter sells at x1.08 (`CHARTER_SELL`) and gives a +2 hold with a master.

### 19.2 Haven Hesk `mech_haven` (`foghaven.js`)
`FULL 24`, `GRACE 8`, `SPAN 8`, `SAFE_AT 0.8`, `LIFT_AT 0.12`, `POP_MAX 40`, `FOOD_PTS 2`, `HAND_PTS 4`; STAGES at r 0, 0.2, 0.5, 0.65, 0.8, 0.95 (abandoned to bustling; `?foghaven=` forces one).
`WORKS`: quay 600 gold + 3 coir; glass 350 + 4 glass; bell 800 + 2 silver. `havenHome` when all three are done (the late home port). `havenOpen`: market and errands at stirring; tavern, shipwright, passengers and local life at bustling.

### 19.3 Threads per save `mech_threads` (`threads.js`, `marks.js THREAD_DEFS`)
Seven threads, code keys in `THREAD_IDS` order. Region from `threads.js THREAD_REGION` (owner mapping, CANON 2026-11-12): the thread's site is looked for in that region first, then anywhere (`inRegion`, `sectorAt(...).faction.id`).

| id | Name (`THREAD_DEFS`) | Region | Note (code) |
|---|---|---|---|
| `quest_thread_bell` | The Bell Below | `region_lantern` | listening for a bell under a wreck |
| `quest_thread_coin` | The Ferryman's Coin | `region_crown` | a passenger who pays with a worn coin |
| `quest_thread_colour` | The Colour | `region_drowned` | a stain on the water, bright fish, a spring to seal |
| `quest_thread_hollow` | The Hollow Harbour | `region_drowned` | a harbour that is far too friendly |
| `quest_thread_music` | The Music out of the Fog | `region_free_cays` | three notes from a house that is not there |
| `quest_thread_house` | The Strange High House | `region_crown` | a lamp that never goes out, and bargains |
| `quest_thread_captain` | The Other Captain | `region_reef` | a ship like yours with the wrong colours |

`pickForSave(seed)` (owner 2026-11-28; fixes "same 3 of 7 every game"):
```
seen  = JSON localStorage 'hoist.threadsSeen'  {id: times woken}
salt  = random 0..1e9;  order = pickAwake((seed ^ salt) >>> 0, 7)      // a fresh shuffle of all 7 (marks.js hash2 sort)
rank  = (seen[id] || 0) * 10 + indexInOrder;   pick = the 3 lowest rank
seen[id] += 1 for each picked;  saved back (no storage: still a fresh three)
```
A thread woken before is pushed back 10 places per previous wake, so unseen threads win until all have been seen about equally. `st.threads` is set once per save; a voyage from before the Tide with `st.colour` gets `['colour']`. Seed 1337 does not decide the three (the map is the same; the stories change). The `CL-T-*` clue lines are drafts `[UNVERIFIED / OPEN QUESTION]`.

---

## 20. Save and load {#mech_save}

Source: `core/state.js`.
- `SAVE_KEY = 'pocket-pirates-save-v1'` in `localStorage`. `saveNow` every 4 s and on dock or quest change.
- `state.goals.v` migration (now v3); `STORY_SHAPE` fills missing story keys; `trimState KEEP = { notes 400, loot 120, jobHistory 60, catch 200 }`.
- URL flags `seed`, `x`, `z`, `time` set `PINNED`: saving is disabled for that session.
- The Table keeps a separate copy (`TABLE_KEY`).
- Threads seen are per browser (`hoist.threadsSeen`), not per save.

---

## 21. Controls and input map {#mech_controls}

### 21.1 Keyboard (`input.js KEY_ACTIONS`, remappable; `RESERVED` regex blocks reserved keys)
| Key | Action |
|---|---|
| A / D | steer |
| W / S | sails up / down |
| E | interact (dock, pick, dig, board) |
| C | fish (cast, strike) |
| Space | strike / fire broadside |
| G | oars |
| L | lantern on/off |
| M | log |
| J | orders |
| Q | tracker |
| T | follow |
| Y | hint |
| H | hide HUD |
| Z / X | look left / right |
| V | reset view |
| R / F | tilt |
| = / - | zoom |
| B | toggle shot |
| F1 | help |
| Esc | pause |

Dev (`?dev=1`): Digit1..4 time, 0 auto, `[` `]` hour, F6 weather, F7 skip goal, F8 mixer, F9 studio, backquote debug, comma/period quest jump.

### 21.2 Gamepad (`gamepad.js`)
A = E, X = C, Y = M, RT = Space, LT = G, LB / RB = Z / X, View tap = Q, View hold = Y, L3 = L, Start = Esc; the stick steers analogue. `PAD_TUNE`: dead zone 0.15. A rumble table (`input.js`) shakes on hits and storms.

### 21.3 Touch
Pads `tL tR tU tD`; buttons `tE tC tX`, plus `tM tG tB` in the mobile build; `body.mobile`; landscape only in the mobile build; pinch to zoom. `[UNVERIFIED / OPEN QUESTION]` mobile single-file behaviour was not traced.

---

## 22. Edge cases and recovery {#mech_edge_cases}

| Situation | What happens | Source |
|---|---|---|
| Hull 0 | Tow to nearest harbour, 1/3 gold lost, hold lost, stores capped 1, mood -0.3 | `sinkPlayer` |
| Dread >= 0.85 | `founder()`: wake at Tama dawn, cargo and boat lost | `main.js` |
| Oil 0 | Lamp out; no fishing in the dark; you see less; nothing ends | `oil.js` |
| Out of food or water | Mood falls (-0.5 / -0.8 per day), hands may leave at `LEAVE_AT` | `voyage.js` |
| Sail torn (`SAIL_LIMIT 20`) | Speed floor; patch kit (35 gold, max 3) | `ship.js` |
| Aground on a sandbank | Slow, then free; Juno Cray helps | `SANDBANKS_ON` |
| Standing -2 | Harbour refuses you; back door at night, one buyer | `standing.js` |
| Job beyond a wall after the wall changes | Released with a toast | `jobs.js reach` |
| Raider boards a slow ship | 15% gold and a crate | `combat.js` |
| Follower strikes | Keep moving, lamp lit | `danger.js` |
| First throw already used today | Hut refuses until the next day | `hut.js` |
| PINNED URL flags | No saving | `state.js` |
| Dread eases | `0.4*rawDt` per frame (1.2 forced); 0 after Good Dreams | `main.js felt()` |

---

## 23. System interaction matrix {#mech_interactions}

Directed couplings (source acts on target), each with the code relation found.

| Source -> Target | Coupling (constant / formula) |
|---|---|
| Dread -> storm wear | `hurtPlayer((7 + 8*dread) * (1 - 0.5*onRoad) * (1 - 0.12*hull))` at `stormWear` threshold 4 |
| Dread -> lamp oil | burn x `(1 + 0.8*dread)` |
| Dread -> raiders and jobs | `threat` grows with days (`DAY_GROWTH`), region from `REGION_THREAT`; dread picks dark job items and removes `spot` commissions above 0.55 |
| Dread -> harbour plenty | caps level at -1 (>= 0.55) and -2 (>= 0.7); `FEEL` buy/sell multipliers |
| Dread -> Mara | `talkative()` 1/0.6/0.35/0.15/0; remarks at 0.25/0.5/0.75/0.95 |
| Dread -> world | lost sailors >= 0.6, deep seas >= 0.65, follower >= 0.68, founder >= 0.85, abyss 0.86..0.97, edge >= 0.9; digging -1 dig above 0.5, +1 stone above 0.4 |
| Hut throw -> dread | `dreamShift` for one day: 20 -0.3; 11..19 -0.18; 1 +0.15; 2..9 +0.1 (lamp halves positive) |
| Hut throw -> prices | `dreamCost`: last throw < 10 x1.15, >= 17 x0.9 |
| Morale -> sailing | `SAIL_WORK`: glad 1.03, steady 1, quiet 0.93, sullen 0.82 on ship speed |
| Morale -> digging, reload | `WORK[band] = [dig, reload]` |
| Morale -> hands | below `LEAVE_AT 0.12` a hired hand leaves |
| Stores -> morale | hungry -0.5/day, thirsty -0.8/day; fruit resets scurvy (`FRESH_EAT 3`, `SICK_AT 6`, `LOSE_AT 9`) |
| Storm -> morale | -0.6/day |
| Music -> morale and dread | +1.2/day morale; `guitarDread` term in `felt()` |
| Night -> oil and dread | lamp lit when `night > 0.35`; +0.05 dread from stratum 2 |
| Moon and night -> low water | `lowWater()`: night within `SPRING 1.1` days of new/full moon opens Bell Below, Tide Rocks, Throwers' Wreck, Sunken Street, Drowned planks |
| Weekday -> world | Wed market day, Sat lantern night, Sun race (`RACE_PURSE 30`), storm front when `dayN % 6 === 5` |
| Upgrades -> ship | speed `1+0.12 sails`, turn `1+0.22 rudder`, hp `100+30 hull`, dmg `14+4 cannons`, reload `1.9-0.3 cannons`, `digTime 1-0.2 crew`, `lootMul 1+0.2 crew`, oil cap `100+30 lantern` |
| Upgrades -> walls | lantern >= 2 and (hull or sails >= 3) open the 1650 wall |
| Clues -> walls | `regionsSeen >= 3` opens the 1950 wall; `d3Open` opens the Table |
| Clues -> Table options | `hum` -> tune; Q1 level 2 -> ask; Q3 level 3 -> sit; `lamp` halves bad book weight; `lookup` lengthens the Eye's wake to 200 s |
| Conduct -> Table | `conductWeight` -2..2 added to `bookWeight`; `extreme` -> clean / heavy |
| Combat -> conduct | spared +3 mercy, hunted +4 harm, robbed +5 harm |
| Combat -> standing | spared +1; hunted -2; fighting the Toll lowers it |
| Standing -> economy | `discount = 1 - 0.05*level`; refusal at -2 (`REFUSE_AT`), owed 25 per negative point |
| Trade -> market | each crate sold `SELL_PUSH 0.07` down, bought `BUY_PUSH 0.05` up, fade `RECOVER 0.06`/day |
| Deliveries -> plenty and charter | `deliveries*2` in the plenty score; charter known at `KNOWN_AT 2` |
| Deeds -> hands | six deliveries Nell Wick; ten crates Odile Marr; three raiders Bram Coyle; two groundings Juno Cray; three dives Teodor Sill |
| Hull hp 0 -> sinking | `sinkPlayer` (1/3 gold, hold lost, stores 1, mood -0.3) |
| Wind -> speed | wedge `0.6pi..0.95pi`, floor `0.2 + 0.07*sails`, strength 0.45..1.3 |
| Wind and storm -> sail | tear needs `storm > 0.6` and `wind > 1.0`; `SAIL_LIMIT 20` |
| Haven works -> haven | quay, glass, bell make `havenHome`; food (`FOOD_PTS 2`) and hands (`HAND_PTS 4`) lift population toward `POP_MAX 40` |
| Threads -> map | `pickForSave` wakes 3 threads whose sites follow `THREAD_REGION` |

---

## 24. Sequence: a delivery run {#mech_sequence}

```mermaid
sequenceDiagram
  participant P as Player
  participant H as Harbour board
  participant S as Ship
  participant D as Destination
  P->>H: take job (makeJob, one at a time)
  H->>S: cargo aboard, state.job
  S->>S: sail (dread, storm, raiders)
  S->>D: arrive within dock range
  D->>P: reward 20+dist*0.12+dread*40, standing +2, plenty up
```

---

## 25. Open and unverified items {#mech_open}

- Ending texts, Long Sleep world effect, Perrin's five letters, epilogue lines, credits, `CL-T-*` thread clue lines: drafts/open (CANON section 8).
- Noon-bell stroke count: owner's open question. Bell count D1 and hut gold wording E4: "for later".
- Whirlpool parameters: not traced.
- `regionsSeen` counting `deep` and `home`: intended?
- Stale "Ines" toast at `systems/interact.js:265`.
- Stale tide comments in `regions.js` (`REEF_SLICK_TIDE`, "below half"); `drownedOpen(tide)` uses `tide < 0` against `waterAt()`, so the Drowned planks open only on low-water nights.
- `seaGate` passes `tideFalling = true`, so the S4 tide condition is always met.
- `tabletop.js` encounter cards remain in code but are out of play (CANON 2026-11-19); `seaevents.js` replaces them.
- Harbour sleep and sale formulas, `abyss.js` effects, Ghost ships (CANON 2026-12-02), `namedplaces` six places: not traced in depth.
- Mobile single-file build behaviour; the oil-header "Wick fills it for nothing" claim.

---

## 26. ID register {#mech_id_register}

| id | Code source |
|---|---|
| mech_loops | `main.js` |
| mech_world_frame | `core/config.js` |
| mech_regions_rules | `regions.js` |
| mech_sailing | `ship.js` |
| mech_wind | `wind.js` |
| mech_currents | `ship.js` |
| mech_gusts | `wind.js` |
| mech_sandbanks | `config.js SANDBANKS_ON` |
| mech_anchor | `ship.js` |
| mech_dread | `main.js felt()` |
| mech_dread_stage | `stageOf` |
| mech_lull | `lullaby.js LULL_CAP` |
| mech_time_calendar | `systems/calendar.js` |
| mech_day_night | `calendar.js DAY_LENGTH` |
| mech_week_calendar | `calendar.js` |
| mech_moon | `calendar.js MONTH` |
| mech_low_water | `calendar.js lowWater` |
| mech_weather | `wind.js` |
| mech_storm_front | `calendar.js` |
| mech_storm_wear | `stormWear` |
| mech_sail_tear | `SAIL_LIMIT` |
| mech_lamp_oil | `oil.js` |
| mech_economy | `systems/trade.js` |
| mech_gold_sources | `econ.js` |
| mech_gold_sinks | `harbours.js` |
| mech_trade | `trade.js` |
| mech_trade_pressure | `trade.js pressure` |
| mech_harbour_feel | `harbours.js FEEL` |
| mech_back_door | `harbours.js NIGHT` |
| mech_standing | `standing.js` |
| mech_upgrades | `upgrades.js` |
| mech_jobs | `jobs.js` |
| mech_crown_deadlines | `regions.js deadlineFor` |
| mech_commissions | `jobs.js commissionsFor` |
| mech_passengers | `passengers.js` |
| mech_patrons | `patrons.js` |
| mech_gathering | `fishing.js digging.js` |
| mech_fishing | `fishing.js` |
| mech_fruit | `fruit.js` |
| mech_digging | `digging.js` |
| mech_salvage | `wrecks.js` |
| mech_sea_chest | `chest.js` |
| mech_combat | `combat.js` |
| mech_cannons | `combat.js` |
| mech_raiders | `raiders.js` |
| mech_mercy | `combat.js SUBMIT_AT` |
| mech_fire | `combat.js FIRE_*` |
| mech_boarding | `combat.js BOARD_*` |
| mech_sinking | `storybeats.js sinkPlayer` |
| mech_deep_seas | `deepseas.js` |
| mech_follower | `danger.js followerTick` |
| mech_crew | `voyage.js` |
| mech_stores | `voyage.js STORE_*` |
| mech_morale | `voyage.js MOOD` |
| mech_hired_crew | `voyage.js` |
| mech_hands | `hands.js` |
| mech_gear | `gearplay.js` |
| mech_hut | `hut.js` |
| mech_conduct | `conduct.js` |
| mech_clues | `clues.js` |
| mech_clue_ledger | `clues.js` |
| mech_gates | `gates.js` |
| mech_walls | `objectives.js GATES` |
| mech_objectives | `objectives.js` |
| mech_table | `table.js` |
| mech_late_game | `charter.js foghaven.js` |
| mech_charter | `charter.js` |
| mech_haven | `foghaven.js` |
| mech_threads | `threads.js` |
| mech_save | `state.js` |
| mech_controls | `input.js gamepad.js` |
| mech_edge_cases | various |
| mech_interactions | this file |
| mech_sequence | this file |
| mech_open | this file |
| item_diving_bell | `gearplay.js` |
| item_ships_boat | `gearplay.js` |
| npc_bram_coyle | `hands.js` |
| npc_odile_marr | `hands.js` |
| npc_old_tansy | `hands.js` |
| npc_juno_cray | `hands.js` |
| npc_teodor_sill | `hands.js` |
| npc_nell_wick | `hands.js` |
| region_home, region_free_cays, region_crown, region_lantern, region_reef, region_drowned | `regions.js` |
| ending_sleep, ending_dreams, ending_rises, ending_tune, ending_leave, ending_sit, ending_clean, ending_heavy | `table.js` |
| quest_sail | `objectives.js MAIN_GOALS` id `sail` |
| quest_harbour | `objectives.js MAIN_GOALS` id `harbour` |
| quest_dig | `objectives.js MAIN_GOALS` id `dig` |
| quest_upgrade | `objectives.js MAIN_GOALS` id `upgrade` |
| quest_calm | `objectives.js MAIN_GOALS` id `calm` |
| quest_tack | `objectives.js MAIN_GOALS` id `tack` |
| quest_job | `objectives.js MAIN_GOALS` id `job` |
| quest_passenger | `objectives.js MAIN_GOALS` id `passenger` |
| quest_chart | `objectives.js MAIN_GOALS` id `chart` |
| quest_tavern | `objectives.js MAIN_GOALS` id `tavern` |
| quest_perrin | `objectives.js MAIN_GOALS` id `perrin` |
| quest_checkchart | `objectives.js MAIN_GOALS` id `checkchart` |
| quest_riddle2 | `objectives.js MAIN_GOALS` id `riddle2` |
| quest_bottles | `objectives.js MAIN_GOALS` id `bottles` |
| quest_gossip | `objectives.js MAIN_GOALS` id `gossip` |
| quest_hut | `objectives.js MAIN_GOALS` id `hut` |
| quest_perrin_crown | `objectives.js MAIN_GOALS` id `perrin_crown` |
| quest_perrin_free | `objectives.js MAIN_GOALS` id `perrin_free` |
| quest_perrin_lantern | `objectives.js MAIN_GOALS` id `perrin_lantern` |
| quest_perrin_reef | `objectives.js MAIN_GOALS` id `perrin_reef` |
| quest_perrin_drowned | `objectives.js MAIN_GOALS` id `perrin_drowned` |
| quest_fish | `objectives.js SIDE_GOALS` id `fish` |
| quest_hail | `objectives.js SIDE_GOALS` id `hail` |
| quest_bottle | `objectives.js SIDE_GOALS` id `bottle` |
| quest_paint | `objectives.js SIDE_GOALS` id `paint` |
| quest_fruit | `objectives.js SIDE_GOALS` id `fruit` |
| quest_dolphin | `objectives.js SIDE_GOALS` id `dolphin` |
| quest_errand | `objectives.js SIDE_GOALS` id `errand` |
| quest_salvage | `objectives.js SIDE_GOALS` id `salvage` |
| quest_raider | `objectives.js SIDE_GOALS` id `raider` |
| quest_thread_bell | `marks.js THREAD_DEFS` id `bell`; region in `threads.js THREAD_REGION` |
| quest_thread_coin | `marks.js THREAD_DEFS` id `coin`; region in `threads.js THREAD_REGION` |
| quest_thread_colour | `marks.js THREAD_DEFS` id `colour`; region in `threads.js THREAD_REGION` |
| quest_thread_hollow | `marks.js THREAD_DEFS` id `hollow`; region in `threads.js THREAD_REGION` |
| quest_thread_music | `marks.js THREAD_DEFS` id `music`; region in `threads.js THREAD_REGION` |
| quest_thread_house | `marks.js THREAD_DEFS` id `house`; region in `threads.js THREAD_REGION` |
| quest_thread_captain | `marks.js THREAD_DEFS` id `captain`; region in `threads.js THREAD_REGION` |
| loc_tama | Tama, home isle and starter cells (`landmarks.js`, `world.js`) |
| loc_hut | the Hut isle, goal `hut` (`hut.js`) |
| loc_haven_hesk | Haven Hesk, fog harbour (`systems/foghaven.js`) |
| loc_hesk_light | Hesk Light, Hesper rock (`world.js heskLight`) |
| loc_halved_isle | the Halved Isle and its fog bank (`fogbank.js`, `places.js`) |
| loc_table | the Table at (1377, -1966) (`table.js`) |
| loc_ribs | the Ribs pass at the 1650 wall (`passes.js`) |
| loc_bell_below | Bell Below, low-water place (`calendar.js lowWater`) |
| loc_tide_rocks | Tide Rocks (low water) |
| loc_throwers_wreck | Throwers Wreck (low water) |
| loc_sunken_street | Sunken Street (low water) |
| loc_drowned_planks | Drowned planks (`regions.js drownedOpen`) |
| loc_charter_road | the Charter Road (`systems/charter.js ROAD_R`) |
| loc_glass_lagoon | Glass Lagoon, rudder-2 gap (`upgrades.js UP_CARD`) |
