# 04. World Map and Regions (HOIST, full game, seed 1337)

> Game Developer Master Bible, file 04. Scope: the spatial world of HOIST as it stands in the code on 2026-12-04: regions, zones (strata), every harbour, hand-made place, named place, wreck, shallow group, cave, pass, barrier, hazard and point of interest, with stable IDs, coordinates, gates, and adjacency. Full game only (the demo is a different game, `window.__BUILD === 'demo'`, and is no longer tested: CLAUDE.md, 2026-11-28).
> Sibling files use the same ID convention (`loc_`, `region_`, `zone_`, `mech_`, `npc_`, `quest_`). The ID register is at the end (section 14).

## 0. How to read this file (exactness classes)

Every number in this file carries one of these marks, either in its column header or in a note beside it.

| mark | meaning |
|---|---|
| **[C]** constant | A literal in the source (`landmarks.js LANDMARKS`, `regions.js`, `palette.js STRATA`, `objectives.js GATES`, `passes.js`, ...). Exact. |
| **[R]** run | Computed by running the game's own pure functions for seed 1337 (`describeCell`, `sectorInfo`, `fixedWrecks`, `groupSpots`, `caveSite`, `placeKestrel`, the hut search in `World`'s constructor) under a Node stub with `three` and the DOM faked, over cells -22..22 (about -2420..2420 on each axis). Exact for that seed as the code stands today; re-run if `world.js` or the seed rules change. Not observed in a browser. |
| **[D]** derived | Read from the code by hand, not executed (for example "which rolled isle the Sunday race rounds"). Probably right; marked where it matters. |
| **[S]** schematic | Drawn for the eye (the ASCII maps' background, route lines, ring labels). Never use for measurement. |
| **[V]** `[UNVERIFIED / OPEN QUESTION]` | Not found in code or docs, or the code and the docs disagree. Never filled in. |

Doc priority used here (CLAUDE.md): `docs/CANON.md` wins over everything; `docs/RULES.md` next; `docs/AREAS.md`; `ARCHITECTURE_AND_LORE_GUIDE.md`; older docs (`WORLD_REDESIGN.md`, `ART_SPEC.md`, `STORY_EXPLORATION.txt`, `proposals/REGIONS.md`) are used only where the code confirms them. "The code is the truth" (CLAUDE.md).

Writing rules that apply to everything below (RULES 1, 2, 6, 11, 16): horror is implied, never explained; the HUD is wordless; the game never points; the player-facing text of these places is short and is not reproduced here beyond what is needed to name the clue.

## 1. Coordinates, units and scale

| item | value | source |
|---|---|---|
| Axes | x grows east, z grows south; north is -z. Ship heading 0 is north (`atan2(dx, -dz)`). Bearings in sector code use `atan2(z, x)` in degrees, so north is -90, east 0, south +90, west 180. | `sectors.js` comment, `main.js` [C] |
| Unit | one world unit. The player sees distances as plain units, measured from Tama's pier head (CANON 2026-11-13, RULES 15). | CANON |
| Origin | (0, 0), the sea north of Tama's island. **Dread, strata and the fog gates are measured from the origin**, not from Tama's pier: `dreadAtDistance(hypot(x, z))`. Tama's centre is (0, -118) and its pier head is (0, -63). So a place's "r" (from origin) and its "distance from the pier" differ by up to about 60. | `palette.js`, `world.js FORCED['0,-1']`, `pierOf` [C][R] |
| World cell | `CELL` = 110 units; one island candidate per cell (`describeCell(cx, cz, seed)`), centre jittered by up to +-25 units. Cell id is the string `"cx,cz"`. | `world.js` [C] |
| Sector | `SECTOR` = 550 units; sector (sx, sz) is centred on (550 sx, 550 sz) and covers x from (sx - 0.5) 550 to (sx + 0.5) 550. A sector carries one faction (region). Sector (0, 0) is "Tama Sound" and counts as region `home`. | `sectors.js` [C] |
| Seed | 1337 unless `?seed=` is given. Every new game sails the same map. Only seed 1337 has the six named places, the six ghost ships and the six named wrecks fixed as below (`NAMED_SEED`); other seeds roll the same rules on other cells. | `namedisles.js NAMED_SEED`, CLAUDE.md |
| Day | `DAY_SECONDS` = 690 s of game clock per day. Moon cycle 16 days (CANON 2026-11-26). | `regions.js`, `moon.js` [C] |
| Pace | The Gull cruises at about 7-9 units/s (max speed 11 x wind 0.45-1.3 x point of sail). Under oars about 2.6. The Slack current adds +-2.0. | SIX_ISLANDS.md section 1, `edge.js`, `seaplay.js` [C][D] |
| Fog (clear day) | far plane about 330 at stage 1 down to 150 at stage 5; regional looks set `fogNear/fogFar` per region (Crown 120/460 widest, Lantern 35/200 shortest). | SIX_ISLANDS.md; `regionlook.js` [C] |
| Limits of this file | The census covers cells -22..22. The sea continues beyond (`gateRadius` is `Infinity` once all walls are passed, and the world rolls islands on demand). Beyond r 2400 dread stays 1.0. Islands beyond r about 2420 on a diagonal are not listed. | [V] whether any hard world edge exists: `[UNVERIFIED / OPEN QUESTION]`. The Edge (section 7.9) is the only designed "end". |

## 2. Zones and strata

### 2.1 The six strata (the radial structure of the sea)

`STRATA` in `src/palette.js` [C]. Dread is piecewise linear in r between `d0` and `d1`; `DREAD_RANGE` = 2400. Dread also has hysteresis: `dreadWithPeak = max(distance dread, 0.85 x peak ever reached)` at sea; inside Home Sound the floor fades out between 600 and 450 from Tama so dread follows distance again (CANON 2026-11-23).

| id | stratum | r from origin | dread | macro zone (ART_SPEC) | feel (ART_SPEC 5.1-5.3) | extra rules |
|---|---|---|---|---|---|---|
| `zone_s0_home_sound` | S0 Home Sound | 0 - 450 | 0 - 0.12 | `zone_surface` "the bright lie" | warm, busy, gulls; rounded cottages; noon hush, fishers' marks, Sunday race, dusk gulls to Tama | Home Sound edge `HOME_SOUND_R` 450 (`regions.js`); noon slack lanes at half strength 11:30-12:30 |
| `zone_s1_shoals` | S1 The Shoals | 450 - 800 | 0.12 - 0.28 | `zone_surface` | long low horizontals, posts, piers; every bright region has a harbour here | the music "bright band" plays through S0, S1, S2 and fades at 1150 (CANON 2026-11-27) |
| `zone_s2_trade_belt` | S2 Trade Belt | 800 - 1150 | 0.28 - 0.45 | `zone_surface` | blocky official masses, cream stone and brass, first blue lamp; "night is real" | the Lantern Guild's second planned harbour is about 950 out |
| `zone_s3_slack` | S3 The Slack | 1150 - 1550 | 0.45 - 0.62 | `zone_sub_stratum` "the Slack and the Dim" | sallow, windless; leaning forms, half-things; NPCs repeat | **outward current** `SLACK_V` 2.0 from 1150 to 2050 (fades in 1150-1250, out 1950-2050): the way out is quick, the way home about 1.6x longer (`seaplay.js slackAt`, `world_checks.cjs` measured 1.68x) |
| `zone_s4_dim` | S4 The Dim | 1550 - 1950 | 0.62 - 0.82 | `zone_sub_stratum` | bruised teal, fog, lit empty windows, magenta beam | same current; the Drowned region begins by sector (section 3) |
| `zone_s5_lid` | S5 The Lid | 1950 - 2400 | 0.82 - 1.0 | `zone_abyssal_core` | biomechanical bone cathedral; leaning spines; black sun; no sun | the Table by the Water stands at r 2400; dread is 1.0 beyond |

Dread stage (palette `stageOf`) = `min(4, floor(dread x 5))`, shown to the writer as stage n = index + 1 (CANON 2026-11-16): stage 1 below 0.2, stage 2 0.2-0.4, stage 3 0.4-0.6, stage 4 0.6-0.8, stage 5 from 0.8.

### 2.2 Dread thresholds that change what the sea does [C]

| id | threshold (dread -> radius if on the plain distance curve) | what changes | source |
|---|---|---|---|
| `mech_dread` | continuous | palette, fog, music stems, text, faces, fish, ships (see below) | `palette.js` |
| traffic mode | < 0.4 live ships; 0.4-0.7 derelicts; >= 0.7 ghost ships | `traffic.js` spawn mode | `traffic.js` L137 |
| Free Cays lull | cap 0.45 (`LULL_CAP`) on a night without storm in the Cays | the Two Players keep the Cays asleep | `lullaby.js` |
| lost sailors | >= 0.6 (stage 4 and up), one per 4-7 minutes, each once | three things on the water (berth wreck, cut-line rowboat, digger on a black sandbar) | `lostsailors.js LOST_FROM` |
| `zone_deep_seas` | >= 0.65 (`DEEP_FROM`) | swell grows by 0.4, green water over the bow, towed boat can swamp and be lost | `deepseas.js` |
| follower | >= 0.68 (`FOLLOW_DREAD`), no land within 70, not at dawn | a long dark shape keeps pace; strikes (9-16 hull, every 22 s of exposure) a ship under 3.2 speed, anchored, or dark at night | `danger.js` |
| rowing boat | cannot be launched when `dread > 0.75`, or `>= 0.65` in a storm | `tooRough` | `deepseas.js` |
| founder | >= 0.85 (`FOUNDER_DREAD`) in a storm: hull works 1 per 6 s; sunk there she founders: wake at Tama at dawn, hold and towed boat gone, never a game over | `deepseas.js` | CANON 2026-11-24 |
| the Edge | >= 0.9 on open water, once a voyage (about r 2150 on the distance curve), a clear stretch ahead | `loc_edge` | `edge.js` |
| Eye names | the word "Eye" may be named only at the very bottom of the dread | CANON 2026-11-18 | |

### 2.3 What the fog wall and the strata gate do (`mech_chapter_fog`, `mech_strata_gate`)

Two layers, both from `src/objectives.js` [C]:

1. **Before the first throw at the hut** the wall is the chapter's, however the ship is fitted (`mech_chapter_fog`, CANON 2026-11-13 / G-28): `GATES = [430, 430, 820, 1250, 1650, 1650]` indexed by chapter I-VI (I and II 430; III 820; IV 1250; V and VI 1650). Past the wall the helm will not answer and the bow comes round toward home (`storybeats.js seaGate`, `fogLost`).
2. **After the first throw** the sea never shrinks below 1650 (`max(strataGate, 1650)`), and `strataGate` decides beyond it:

| wall | opens when (all conditions in code) | other ways through |
|---|---|---|
| (S1, 450) rudder 2, or any chart bought, or `reach >= 800` | void after the throw because the wall is already 1650 | - |
| (S2, 800) lantern 1 and hull 2, or `reach >= 1150` | void after the throw (same reason) | - |
| **1650 (the S3 / S4 wall)** | lens lantern (lantern level 2) **and** (hull level 3 **or** sails level 3) | `state.story.crossed` set by any of four ways in section 7.1; `tideFalling` is passed as always true (no tides) |
| **1950 (the S5 wall)** | `regionsSeen >= 3` : three regions *read*, each only through its bell-or-boat clue (RULES 32a); the "deep" counts with any clue | none (T4's other ways stand at the 1650 wall only) |
| beyond 2400 | no wall (`Infinity`) | - |

`reach` is the furthest radius really sailed; a stratum once entered stays open.


## 3. Regions

Regions are **sectors of 550 units**, not smooth wedges. `sectorInfo` [C]: sector (0,0) is home; otherwise the faction is `drowned` if the sector centre's dread exceeds 0.72 (centre distance above about 1750), else the wedge faction of the centre's angle. Wedges (`WEDGES`, angle = atan2(z, x) degrees): Crown -80 +-20 (north), Free Cays 12 +-33 (east), Reef 120 +-20 (south-west), Lantern 188 +-28 (west). Between two wedges a seeded coin picks one of the two nearest. Sector names are generated (and get ", again" after each trip home from dread >= 0.45); they are not stable IDs.

### 3.1 Sector grid, seed 1337 [R] (H home, C Crown, F Free Cays, R Reef, L Lantern, D Drowned; columns sx -6..6, rows sz -6..6; sector (sx, sz) is centred on (550 sx, 550 sz))

```
 sz\sx -6 -5 -4 -3 -2 -1  0  1  2  3  4  5  6
  -3    D  D  D  D  D  C  C  C  D  D  D  D  D
  -2    D  D  D  D  C  L  C  C  C  D  D  D  D
  -1    D  D  D  L  L  C  C  C  C  F  D  D  D
   0    D  D  D  L  L  L  H  F  F  F  D  D  D
   1    D  D  D  L  R  R  R  F  F  F  D  D  D
   2    D  D  D  D  R  R  F  F  F  D  D  D  D
   3    D  D  D  D  D  R  R  R  D  D  D  D  D
 (rows -6..-4 and 4..6 are all D)
```
Oddities worth knowing: sector (-1,-2) is Lantern inside the Crown wedge; (-2,-2) is Crown inside the Lantern/Crown seam; the Free sector (3,-1) lies at the east edge. The Drowned are not a wedge: they are everything beyond about r 1750 and a few pockets inside it (for example (-3,2), (2,-2)... see grid).

### 3.2 Region table

| id | code id | where (sectors) | house family | look (`regionlook.js`) | rule set (`regions.js`) | raider strength `REGION_THREAT` | raider chance in traffic | trade (`trade.js`) |
|---|---|---|---|---|---|---|---|---|
| `region_home` | `home` | sector (0,0): |x| < 275, -275 <= z < 275 | chattel | plain bright sea (no look layer) | Home Sound: noon hush, fishers' marks (3), Sunday race, dusk gulls | 0.6 | 0 | makes salt and linen; wants glass |
| `region_crown` | `crown` | north: sectors (-1..1,-1), (-2..2,-2), (-1..1,-3), (2,-1) | gable (Willemstad) | cobalt, clean, long view (fog 120/460), wave x0.85 | timed deliveries (limit = dist/6 + 60 s; on time x1.45, late x0.55), shared record (+5% per clean line to +25%, -15% per black, min x0.55), buoyed lanes, signal mast with 6 pennants, customs; fruit sells x1.5 | 1.0 | 0 | makes cloth, silver plate (thriving); wants coir |
| `region_free_cays` | `free` | east: (1..3,0), (1..3,1), (0..2,2), (3,-1) | chattel | emerald lagoon, golden haze (90/330), wave x0.6 | harbours sleep 07:00-17:00 (unless the main goal needs people: `CAYS_WAKE_FOR`); night market x1.4 fish/fruit while the Players play; dread capped 0.45 on a still night; lamp-out far lights; plain boat 0.7x price | 0.85 | 0 while quiet (somebody plays), 0.1 otherwise | makes coir, tobacco; wants cloth |
| `region_reef` | `reef` | south-west: (-2..0,1), (-2..-1,2), (-1..1,3) | stilt | jade, salt-grey, hard chop (70/280), wave x1.25 | salvage x1.5, bounty 40 per raider sunk, ammo and sailcloth x0.6; deep bells and lamp bells sold only in Reef yards | 1.25 | 0.22 (always) | makes rum, powder (thriving); wants salt |
| `region_lantern` | `lantern` | west: (-3..-1,0), (-3,-1), (-2,-1), (-1,-2), (-3,1) | bermuda | near-black water, amber smoke, short view (35/200), wave x0.9 | oil is the currency (Tama buys 0.42; Guild pays 0.9); lamp burns half in sight of a lit light, double in the open dark; every Guild light has its own flash rhythm (1-3 flashes, 6-10 s) inked once you pass within 45; about half of the Guild's lights are dead at night until relit (30 oil, pays 30); fish sells x1.5; lantern boat sold only here | 1.0 | 0 | makes glass, candles; wants rum |
| `region_drowned` | `drowned` | everything beyond about r 1750 by sector centre, plus pockets: (-3,2) etc. | classical marble of a lost civilisation (CANON 2026-11-28; who built it is not said) | lead-grey, flat, low fog (60/260), wave x0.45 | harbours take no coin and keep one thing from the hold (`drownedTake`), only on low-water nights (`drownedOpen`: planks awash otherwise); belt off with the reefs | 1.3 | 0 | no coin market; blue salt found on shores |

Weights of ships by region (`FACTIONS.weights`): Crown merchant 0.4 / fisher 0.2 / galleon 0.2; Free fisher 0.35 / canoe 0.3; Reef schooner 0.55; Lantern merchant 0.35 / fisher 0.25; Drowned fisher 0.3.
Raiders are also set by `raiderChance` (above) and by four named crews (`raiders.js`): the Red Widow (Reef, dread < 0.55, far-out last beat), the Toll (Crown and Free Cays, dread < 0.6), the Patience (Free Cays and home, dread < 0.5), the Quiet Hand (deep, dread >= 0.6). Threat grows by half again over the first 30 days (`DAY_GROWTH` 0.5, `DAY_FULL` 30).
Fish: zones come from `fishEnv()` (`main.js`): wreck, lagoon, mangrove, harbour, reef (rocky/volcano within 45), shallows (<40 from shore), deep (>230), open (>110), mid. The Cays' dusk fish (sword, cuttle, moon) come into open water. Home fishers' marks: snapper, bream, grouper.

### 3.3 Islands by region and kind [R] (cells -22..22, r <= 2450; hand-made places count by their island kind)

| region | harbour | sandbar | jungle | rocky | treasure | atoll | mangrove | volcano | total |
|---|---|---|---|---|---|---|---|---|---|
| region_home | 2 | 1 | 0 | 1 | 1 | 0 | 0 | 0 | 5 |
| region_crown | 6 | 14 | 6 | 8 | 1 | 3 | 0 | 3 | 41 |
| region_free_cays | 10 | 9 | 10 | 5 | 7 | 11 | 8 | 1 | 61 |
| region_reef | 4 | 5 | 8 | 12 | 1 | 2 | 0 | 0 | 32 |
| region_lantern | 3 | 4 | 6 | 8 | 3 | 1 | 2 | 0 | 27 |
| region_drowned | 9 | 30 | 10 | 14 | 9 | 13 | 21 | 4 | 110 |
| all | 34 | 63 | 40 | 48 | 22 | 30 | 31 | 8 | 276 |

By stratum:

| stratum | islands | harbours | treasure isles | other |
|---|---|---|---|---|
| S0 Home Sound | 8 | 2 | 1 | 5 |
| S1 The Shoals | 18 | 7 | 0 | 11 |
| S2 Trade Belt | 23 | 3 | 1 | 19 |
| S3 The Slack | 61 | 7 | 8 | 46 |
| S4 The Dim | 69 | 7 | 3 | 59 |
| S5 The Lid (to 2450) | 97 | 8 | 9 | 80 |

Reading: Home Sound holds 8 islands; the Slack and the Dim hold 130; the Lid 97, mostly sandbars and mangroves of the Drowned. The Drowned region holds 110 of the 276 islands and 9 harbours.

### 3.4 Per-region summary (what is where)

| region | harbours (rolled, seed 1337) | hand-made places in its water | named places | wrecks (fixed; `region` is the design intent, not always the sector) |
|---|---|---|---|---|
| home | Tama, Velto | Drowned Bell (sector home), Hollow Cay Galen (Perrin's isle) | - | brig (-422, -12) |
| crown | Little Fen, Port Monay, Port Pelina, Harbour Pelia and the two named below | Customs Pier, Governor's Fort, Wick's Rock, hut island Crag Velay | Caravan Reef, Gloomhaven Isle | payship (238, -672) |
| free | Haven Monar, Harbour Lorow, Port Halell, Haven Calell, Harbour Monia, Haven Loron, Isle of Tamia, Isle of Sli, Little Belll, Saltwrack Point | Grey Tooth, Teo, Ilse, Cup, Hammock Isle, Glass Lagoon | Saltwrack Point | husband (1008, -12) |
| reef | Harbour Galra, Port Velay, The Sai, Port Perto | Ribs, Name Wall, Throwers' Wreck | Shimmering Depths | hulk (-312, 868) |
| lantern | Port Galia, Port Monia, Haven Hesk | Hollowgreen, Oil Press, Halved Isle, Keepers' Ledger, Dark Tower, Hesk Light | Corpse Light | tender (-752, -232) |
| drowned | 9 (Isle of Velo, Isle of Vel, Dagon's Rest, ...) | Sunken Street, Table by the Water | Dagon's Rest | gull (1338, 1088) |

(Full harbour table with all 43 in section 6.1.)

## 4. Maps

All three maps are generated from the data above, one character per grid cell. **Positions of marked places are [R]/[C] to the grid resolution (the symbol sits in the cell containing the true point; two places closer than a cell can overwrite each other: the priority is the legend order). The background letters, ring lines, charter-road dots and lanes are [S].** North is up (-z), east is right (+x). Row labels are the z of the row's top edge; the ruler above map A gives x.

### 4.1 Map A, the whole sea, 50 x 100 units per character [R]/[S]

Background: a lower-case letter every 8 columns and 3 rows names the region of that spot (c Crown, f Free Cays, r Reef, l Lantern, d Drowned; blank = home). `+` = stratum rings at r 450, 800, 1150, 1550, 1950, 2400 (the walls' radii are 1650 and 1950; 1650 sits between the 1550 and 1950 rings and is not drawn). `x` = origin (0,0). `:` = the Charter Road of lit buoys, Tama to the Sunken Street (every 180 units; endpoints exact, line schematic). `o` ring in the west = the Halved Isle's fog bank, R 210. `#` = a rolled harbour (the list is in 6.1).

```
     -2500     -2000     -1500     -1000     -500        0        500      1000      1500      2000     2500
 -2500 d       d       d       d #     d       d       d++     d       d       d       d       d       d
 -2400         #                           +++#++++++++++++++++++++++++
 -2300                               +++++++                          +++++++  #
 -2200 d       d       d       d +++++ d       d       d       d       d    +++++      d      #d       d
 -2100                        ++++                                              ++++
 -2000                     ++++                 ++++++++++++++++++                 +Z++
 -1900 d       d     # d +++   d  #    d ++++++++      c       c ++++++++      d      +++      d       d
 -1800                 +++           +++++                              +++++           +++
 -1700  #            +++          ++++                  #                   ++++          +++
 -1600 d       d   +++ d       d+++    d       c ++++++++++++++++      c       +++     d    +++d       d
 -1500            ++         ++++          +++++++              +++++++          ++++         ++
 -1400          +++        +++         #++++                          ++++          +++        +++
 -1300 d       ++      d  ++   c     ++++      l       c       c       c ++++  c      ++       d ++    d
 -1200       #++        +++        +++            ++++++++++++++            +++        +++        ++
 -1100       ++        ++        +++         ++++++       #    ++++++         +++        ++        ++
 -1000 d    ++ d      ++       +++     c  ++++ l      Fc       c    ++++       c+++    d  ++   d    ++ d
  -900     ++        ++       ++        +++             ++     &       +++#       ++       ++        ++
  -800     +        ++       D+       +++        ++++++++++@+++++        +++       ++       ++        +
  -700 d  ++   d   ++  l    ++ l     ++l      ++++     c     1 c++a+   c   ++  c    +# f     ++d      ++
  -600    +        +       ++       ++      +++             C      +++m     ++       ++       +        +
  -500   ++       ++       +  oEooo++      ++       ++++++++++       ++      ++       +       ++       ++
  -400 d +     d  +    l  ++oo l  ooo  l  ++   c  +++  c     +++ W    ++      ++     #++       +  w    d+
  -300   +        +   q   + ke  H + o  # 2+   # +++         P  +++     ++K     +       +       +        +
  -200   +        +       + o     + o    +      +   v    T       + s    +      +       +    #  +        +
  -100 d++     d ++    l ++ ooooojoo   l++     +5              f ++   #f++   4 ++      ++      ++      d++
     0  ++       ++      ++      ++     ++     ++        x :     +t     ++     ++      ++      ++       ++
   100   +        +       +       +      +      +  g       *  G  +      + i    +       +       +        +
   200 d +     d  +    l  +    l  + O  l ++    l+++       B    ++:   U ++      +       +       +       d+
   300   +        +       ++    y ++      ++     R+++        +++   L: ++      ++      ++       +        +
   400   ++       ++       +       ++      ++       ++++++++++ #     ++:%    ++       +#      ++  #    ++
   500 d  +   #d   +   l   ++  r#   ++ r    +++r  #    r       f   +++ f  : ++ f     ++f      +d       +
   600    ++       ++       ++       ++       $+++       #      ++++       ++       ++       ++       ++
   700     +        ++       ++       +++        ++++++++++++++++        +++ :     ++ #     ++        +
   800 d   ++  d     ++d      ++       r+++    r  3    f++     f       +++    #f: ++   d   ++  d     ++d
   900      ++        ++       +++        ++++    N                 ++++        +++:      ++        ++
  1000      #++        ++        +++         ++++++            ++++++         +++  6  S  ++        ++
  1100 d      ++       d+++    r   +++ r     X r  ++++++++++++++       f    +++f       +++    #d  ++   d
  1200         ++         ++         ++++                                ++++         ++         ++
  1300          +++        +++          +#++                   #      ++++          +++        +++
  1400 d       d  ++   d     ++#+      d   +++++++     r       r+++++++r       d ++++  d      ++       d
  1500             +++          +++              ++++++++++++++++              +++          +++
  1600               +++          ++++                                      ++++          +++
  1700 d       d       +++     d     +++++     r       r       r       r+++++  d       d+++    d       d
  1800                   +++             ++++++++                ++++++++    #        +++
  1900         #           ++++                 ++++++++++++++++++                 ++++
  2000 d       d       d      ++++     d       d       d       d       d       d++++   d       d       d
  2100                 #         +++++                                      +++++
  2200                               +++++++                          +++++++
  2300 d       d       d       d       d   ++++++++++++++++++++++++++++d       d       d       d       d
  2400                                                  ++
```

Legend (all [R] unless noted):

| sym | id | | sym | id | | sym | id |
|---|---|---|---|---|---|---|---|
| T | loc_tama (0,-118) | | v | loc_velto (-232,-128) | | P | loc_hollow_cay_galen (182,-208) |
| G | loc_grey_tooth | | B | loc_drowned_bell | | g | loc_hollowgreen |
| W | loc_wicks_rock | | R | loc_ribs | | L | loc_glass_lagoon |
| H | loc_halved_isle | | C | loc_customs_pier | | t | loc_teos_sandbar |
| i | loc_ilses_rock | | U | loc_the_cup | | K | loc_hammock_isle |
| N | loc_name_wall | | F | loc_governors_fort | | O | loc_oil_press |
| X | loc_throwers_wreck | | E | loc_keepers_ledger | | D | loc_dark_tower |
| S | loc_sunken_street | | Z | loc_table | | @ | loc_hut (Crag Velay) |
| e | loc_haven_hesk | | k | loc_hesk_light | | j | loc_isle_of_calina |
| s | loc_saltwrack_point | | a | loc_caravan_reef | | m | loc_gloomhaven_isle |
| y | loc_shimmering_depths | | q | loc_corpse_light | | w | loc_dagons_rest |
| 1 | loc_wreck_payship | | 2 | loc_wreck_tender | | 3 | loc_wreck_hulk |
| 4 | loc_wreck_husband | | 5 | loc_wreck_brig | | 6 | loc_wreck_gull |
| % | loc_tide_rocks? no: `loc_sandbar_cays` group (770,440) | | $ | loc_mangroves (-550,660) | | & | loc_tide_rocks (330,-880) |
| * | loc_kestrel (100,120) | | # | rolled harbour | | x | origin |

(`%` is the Sandbar Cays, `$` the Mangroves, `&` the Tide Rocks.) Not on the map because they have no fixed place: the Edge (met at dread >= 0.9, r about 2150+, anywhere on open water), the thread sites (3 of 7 per save), lost sailors, the follower, the Bell Below.

### 4.2 Map B, Home Sound and the Shoals, 17 x 34 units per character [R]/[S]

Rings at r 450, 800, 1150. `~` = the three current lanes (`seaplay.js LANES`, exact endpoints [C]): Tooth Run (60,-40) to (240,70), Green Drift (-210,-90) to (-280,140), Reef Road (450,-260) to (520,300).

```
 -1100                +++++++                        #             +++++++
 -1066            +++++                                                  ++++++
 -1032        +++++                                                           ++++
  -998     ++++                         F                                        +++++
  -964  ++++                                                                         +++
  -930 ++                                                                              ++++
  -896                                                             &                      +++     #
  -862                                                                                      ++++
  -828                                    ++++++++++++                                         +++
  -794                           ++++++++++          ++++++++++                                  ++
  -760                      ++++++                     @      ++++++                              +++
  -726                  +++++                                      +++++                            +++
  -692               ++++                                     1        ++++                           ++
  -658            ++++                                                    +a++                         +++
  -624          +++                                                          +++                         ++
  -590        +++                                        C                     ++++                       +
  -556      +++                                                                   ++  m
  -522    +++                                                                      +++
  -488   ++                                                                          ++
  -454  ++                            ++++++++++++++++++++                            +++
  -420 ++                         +++++                  +++++                          ++
  -386                         ++++                          ++++                        ++
  -352                       +++                                +++      W                ++
  -318                     +++                                    +++                      ++
  -284                    ++                                        +++   ~                 +  K
  -250          #       +++                                           ++  ~                 ++
  -216                 ++                                 P            ++  ~                 ++
  -182                 +                                                ++ ~                  +
  -148                ++          v             T                        + ~   s              +
  -114                +            ~                                     ++~                  ++
   -80               ++            ~                                      + ~                  +
   -46               +            ~                ~~~                    + ~          #       +
   -12               + 5         ~~             x     ~~~~                + ~                  +
    22               +           ~                        ~~~             + ~                  +
    56               ++         ~                            ~~           +  t                ++
    90                +         ~                     *         G        ++  ~                +
   124                ++       ~                                        ++   ~                +
   158                 ++     g                                         +    ~               ++    i
   192                  ++                                             ++     ~     U        +
   226                   ++                         B                +++      ~             ++
   260                    +++                                       ++        ~            ++
   294                      +++                                   +++         ~            +
   328                        +++                              ++++            L          ++
   362 +                 R      ++++                        ++++                         ++
   396 ++                          ++++++              ++++++                          +++
   430  ++                              ++++++++++++++++            #                 ++     %
   464   +++                                                                         ++
   498     +++                                                                     +++
   532       ++              #                                                   +++
   566        ++++                                                             +++                       ++
   600           +++                                                        ++++                        ++
   634         $   ++++                          #                        +++                          ++
   668                ++++                                            +++++                          +++
   702                   +++++                                    +++++                             ++
   736                       +++++++                        +++++++                               +++
   770                             ++++++++++++++++++++++++++                                   +++
```

### 4.3 Map C, the Halved Isle's fog bank, 5 x 10 units per character [R]

`o` = bank edge R 210 (`BARRIERS.broken.R`) centred on the Halved Isle `H`; `.` = the isle's approximate shore (R 29). `e` Haven Hesk (149 from the isle centre), `k` Hesk Light (182), `j` Isle of Calina (132), `E` Keepers' Ledger (207, on the bank's edge: [R]).

```
  -520 
  -510 
  -500 
  -490 
  -480 
  -470 
  -460 
  -450 
  -440 
  -430                                                oo oooo oooo oooo ooo
  -420                                          oo oooE                    o oooo
  -410                                      oooo                                 oo oo
  -400                                   ooo                                          ooo
  -390                                oo                                                 oo
  -380                              oo                                                     ooo
  -370                            oo                                                          oo
  -360                          oo                                                              o
  -350                         o                                                                 oo
  -340                       oo                                                                    o
  -330                      o                                                                       oo
  -320                     o                                                                         oo
  -310                    oo                                                                          o
  -300                   oo             e                                                              o
  -290                  oo                                                                              o
  -280                  o                                                                                o
  -270                 oo                                                                                o
  -260                 o                                                                                  o
  -250                 o                                     ........                                     o
  -240                oo    k                              ...      ..                                    o
  -230                o                                    .          .                                   o
  -220                o                                    .    H     .                                   o
  -210                o                                    .         ..                                   o
  -200                oo                                    ...    ...                                    o
  -190                 o                                      .....                                       o
  -180                 o                                                                                 oo
  -170                 oo                                                                                o
  -160                  o                                                                               o
  -150                   o                                                                              o
  -140                   oo                                                                            o
  -130                    oo                                                                          o
  -120                     oo                                                                        o
  -110                       o                                                                      o
  -100                       oo                                            j                      oo
   -90                         oo                                                                o
   -80                          ooo                                                            oo
   -70                             oo                                                       ooo
   -60                               oo                                                   oo
   -50                                 ooo                                             ooo
   -40                                    ooo                                       ooo
   -30                                       oo oo                              oooo
   -20                                            ooo ooo               oo oooo
   -10                                                   oo oooo ooo ooo
     0 
    10
```

## 5. Progression gates and route diagram

### 5.1 Mermaid: region connections and what unlocks each route

```mermaid
flowchart TD
  START["Tama 0,-118 (region_home, S0)"] -->|"chapters I-II: fog wall 430"| HS["Home Sound S0 r<450"]
  HS -->|"chapter III wall 820 (goal chain)"| SH["Shoals S1 450-800"]
  SH -->|"chapter IV wall 1250"| TB["Trade Belt S2 800-1150"]
  TB -->|"chapter V-VI wall 1650: the hut at r 765 first"| SL["Slack S3 1150-1550"]
  HS --- CROWN["region_crown (N)"]
  HS --- FREE["region_free_cays (E)"]
  HS --- REEF["region_reef (SW)"]
  HS --- LANT["region_lantern (W)"]
  CROWN --- FREE
  CROWN --- LANT
  FREE --- REEF
  REEF --- LANT
  TB --> HUT{"first throw at the hut (Crag Velay)"}
  HUT -->|"mech_first_throw: sea open to 1650 regardless of fit"| W1650["wall 1650"]
  W1650 -->|"lantern 2 AND (hull 3 OR sails 3)"| DIM["Dim S4 1550-1950"]
  W1650 -->|"light: still Guild beam, rhythm known, night"| DIM
  W1650 -->|"tune: Players' tune known, calm night, a gap in the wall"| DIM
  W1650 -->|"slick: glass-water channel (4 seeded)"| DIM
  W1650 -->|"lamp out at night, steer for a harbour beyond"| DIM
  DIM --> W1950["wall 1950"]
  W1950 -->|"3 regions READ via bell-or-boat clues"| LID["Lid S5 1950-2400"]
  LID --> TABLE["loc_table 1377,-1966 (tableOpen)"]
  LID --> EDGE["loc_edge: dread >= 0.9, once"]
  LANT -->|"fog bank R210: lantern 2, OR leading light from Port Galia at night, OR Haven restored"| HALVED["loc_halved_isle / loc_haven_hesk"]
  FREE -->|"rudder 2 / oars / transit / boat"| LAG["loc_glass_lagoon"]
  REEF -->|"hull 2 / oars in the lull / boat / follow the Reef boat"| RIBS["loc_ribs"]
  DRN["region_drowned"] -->|"low-water night"| STREET["loc_sunken_street (+ Mara aboard)"]
  REEF -->|"low-water night"| WRECK["loc_throwers_wreck"]
  BELL["mech_diving_bell L1/L2/L3"] -.->|"home / reef / drowned gear clue"| W1950
  BOAT["mech_ships_boat L1/L2"] -.->|"free / crown / lantern gear clue"| W1950
```

### 5.2 The six regions' bell-or-boat clues (`gearplay.js SITES`, RULES 32a) [C], positions [R]

A region is "read" (and counts toward the 1950 wall and Perrin's letter for it) only through its gear clue.

| region | clue | gear and level | site position (landmark + offset) | what it needs on top |
|---|---|---|---|---|
| home | CL-G-home | bell L1 | Drowned Bell + (6, 30) = (86, 270) | bell aboard; E over the bubbles |
| reef | CL-G-reef | bell L2 (deep bell, sold only in Reef yards) | Throwers' Wreck + (-26, 18) = (-586, 1118) | low water for the wreck above; deep bell |
| drowned | CL-G-drowned | bell L3 (lamp bell, Reef yards only) | Sunken Street + (24, -22) = (1474, 1008) | a lamp bell |
| free | CL-G-free | boat L1 | Glass Lagoon + (-4.5, -4.5) = (535.5, 355.5) | boat; the reef lets the boat through |
| crown | CL-G-crown | boat L1 | Governor's Fort + (0, 24) = (-139, -966) | boat; a bar of sand holds the Gull off |
| lantern | CL-G-lantern | boat L2 (lantern boat, Lantern Guild harbours only) | Oil Press + (-21, -6) = (-1035, 266) | lantern boat; rockfall holds the Gull off |

Bell costs 150 / 320 / 600; boat 120 / 300; the plain boat is 0.7x in the Free Cays; aboard the bell costs 4% speed, the towed boat 2% free to 15% beating; a storm can part the tow line; in deep seas it swamps.

## 6. Catalogue of places

### 6.1 All 43 rolled-or-forced harbours in the census [R] (sorted by distance from the origin)

Tama and Velto are fixed (`FORCED`), the five regions' "planned harbours" (`plannedHarbours`: Crown, Free, Reef, Lantern at about 620 from Tama and a second Lantern at about 950) always stand, the six named places take over rolled cells, and Haven Hesk is forced. The rest stand by `harbourWins` (never within two cells of a stronger claim; spacing 160). Look styles are `villagestyles.js` kits; the house *family* follows the region (section 3.2).

| id | cell | name | region | x, z | r (origin) | stratum | dread | pier head x, z | dist from Tama pier | look style | custom |
|---|---|---|---|---|---|---|---|---|---|---|---|
| loc_tama | 0,-1 | Harbour Tama | region_home | 0, -118 | 118 | S0 | 0.03 | 0, -63 | 55 | classic | bells |
| loc_velto | -2,-1 | Harbour Velto | region_home | -232, -128 | 265 | S0 | 0.07 | -272, -128 | 241 | fishing | whitewash |
| loc_saltwrack_point | 5,-1 | Saltwrack Point | region_free_cays | 532, -115 | 544 | S1 | 0.16 | 498, -108 | 535 | saltwrack | lanterns |
| loc_harbour_haven_monar | 3,4 | Haven Monar | region_free_cays | 348, 432 | 555 | S1 | 0.17 | 320, 456 | 605 | thatch | kites |
| loc_harbour_port_monia | -5,-2 | Port Monia | region_lantern | -547, -242 | 598 | S1 | 0.19 | -579, -254 | 576 | farm | bells |
| loc_harbour_port_velay | -3,5 | Port Velay | region_reef | -310, 539 | 622 | S1 | 0.2 | -337, 562 | 677 | wreckers | kites |
| loc_harbour_harbour_galra | 0,6 | Harbour Galra | region_reef | 16, 644 | 645 | S1 | 0.21 | -22, 655 | 707 | wreckers | statues |
| loc_harbour_harbour_lorow | 6,0 | Harbour Lorow | region_free_cays | 665, -19 | 666 | S1 | 0.22 | 652, 2 | 666 | fishing | whitewash |
| loc_caravan_reef | 4,-6 | Caravan Reef | region_crown | 457, -640 | 786 | S1 | 0.27 | 433, -640 | 736 | caravan | kites |
| loc_gloomhaven_isle | 6,-5 | Gloomhaven Isle | region_crown | 659, -555 | 861 | S2 | 0.31 | 631, -531 | 822 | gloomhaven | nochildren |
| loc_harbour_port_galia | -8,-2 | Port Galia | region_lantern | -861, -238 | 893 | S2 | 0.33 | -827, -245 | 879 | shrine | choir |
| loc_harbour_port_monay | 1,-10 | Port Monay | region_crown | 89, -1098 | 1101 | S2 | 0.43 | 91, -1066 | 1039 | terraced | whitewash |
| loc_harbour_port_pelina | 8,-8 | Port Pelina | region_crown | 862, -875 | 1228 | S3 | 0.48 | 887, -851 | 1184 | fishing | choir |
| loc_harbour_port_perto | -11,5 | Port Perto | region_reef | -1220, 531 | 1330 | S3 | 0.53 | -1215, 562 | 1357 | thatch | kites |
| loc_harbour_port_halell | 3,12 | Port Halell | region_free_cays | 313, 1329 | 1365 | S3 | 0.54 | 310, 1365 | 1427 | shrine | whitewash |
| loc_haven_hesk | -12,-3 | Haven Hesk | region_lantern | -1355, -300 | 1388 | S3 | 0.55 | -1383, -319 | 1376 | market | silent |
| loc_harbour_haven_calell | 10,8 | Haven Calell | region_free_cays | 1096, 884 | 1408 | S3 | 0.56 | 1051, 879 | 1448 | farm | lanterns |
| loc_harbour_isle_of_sli | 13,-3 | Isle of Sli | region_free_cays | 1418, -309 | 1451 | S3 | 0.58 | 1375, -315 | 1439 | market | lanterns |
| loc_harbour_the_sai | -7,12 | The Sai | region_reef | -780, 1329 | 1541 | S3 | 0.62 | -757, 1355 | 1596 | farm | nightboats |
| loc_harbour_isle_of_tamia | 13,-6 | Isle of Tamia | region_free_cays | 1415, -684 | 1572 | S4 | 0.63 | 1432, -644 | 1545 | thatch | nightboats |
| loc_harbour_haven_loron | 14,4 | Haven Loron | region_free_cays | 1517, 417 | 1573 | S4 | 0.63 | 1488, 437 | 1591 | thatch | laundry |
| loc_harbour_harbour_pelia | -8,-12 | Harbour Pelia | region_crown | -864, -1320 | 1578 | S4 | 0.63 | -868, -1293 | 1525 | fishing | choir |
| loc_harbour_harbour_monia | 13,7 | Harbour Monia | region_free_cays | 1451, 756 | 1636 | S4 | 0.66 | 1478, 731 | 1666 | thatch | laundry |
| loc_harbour_little_fen | 0,-15 | Little Fen | region_crown | -15, -1660 | 1660 | S4 | 0.68 | -50, -1678 | 1597 | farm | laundry |
| loc_harbour_little_belll | 16,-1 | Little Belll | region_free_cays | 1761, -120 | 1765 | S4 | 0.73 | 1796, -142 | 1762 | farm | statues |
| loc_harbour_little_hal | -12,13 | Little Hal | region_drowned | -1298, 1441 | 1939 | S4 | 0.81 | -1335, 1457 | 1987 | fishing | nochildren |
| loc_harbour_isle_of_velo | 9,17 | Isle of Velo | region_drowned | 1003, 1854 | 2108 | S5 | 0.88 | 1010, 1888 | 2164 | market | whitewash |
| loc_dagons_rest | 19,-3 | Dagon's Rest | region_drowned | 2084, -344 | 2112 | S5 | 0.88 | 2052, -339 | 2103 | dagon | silent |
| loc_harbour_isle_of_vel | 19,4 | Isle of Vel | region_drowned | 2093, 450 | 2141 | S5 | 0.9 | 2092, 482 | 2155 | fishing | choir |
| loc_harbour_isle_of_gala | -10,-17 | Isle of Gala | region_drowned | -1102, -1868 | 2169 | S5 | 0.91 | -1124, -1840 | 2115 | fishing | whitewash |
| loc_harbour_isle_of_taa | -19,5 | Isle of Taa | region_drowned | -2114, 563 | 2188 | S5 | 0.92 | -2132, 527 | 2205 | thatch | whitewash |
| loc_harbour_rest_of_cal | 17,11 | Rest of Cal | region_drowned | 1883, 1192 | 2229 | S5 | 0.93 | 1909, 1216 | 2263 | terraced | choir |
| loc_harbour_rest_of_sala | -5,-21 | Rest of Sala | region_drowned | -548, -2324 | 2388 | S5 | 1 | -541, -2348 | 2326 | fishing | silent |
| loc_harbour_isle_of_sala | -20,9 | Isle of Sala | region_drowned | -2222, 1001 | 2437 | S5+ | 1 | -2214, 1027 | 2464 | wreckers | bells |
| loc_harbour_rest_of_pell | -20,-11 | Rest of Pell | region_drowned | -2182, -1191 | 2486 | S5+ | 1 | -2189, -1159 | 2456 | market | laundry |
| loc_harbour_isle_of_belel | 10,-20 | Isle of Belel | region_drowned | 1121, -2220 | 2487 | S5+ | 1 | 1129, -2251 | 2431 | fishing | bells |
| loc_harbour_the_peri | -16,-17 | The Peri | region_drowned | -1766, -1889 | 2586 | S5+ | 1 | -1801, -1899 | 2540 | thatch | nochildren |
| loc_harbour_little_toia | -11,-22 | Little Toia | region_drowned | -1190, -2411 | 2689 | S5+ | 1 | -1209, -2442 | 2632 | farm | lanterns |
| loc_harbour_isle_of_slia | -15,20 | Isle of Slia | region_drowned | -1668, 2183 | 2748 | S5+ | 1 | -1705, 2173 | 2798 | shrine | silent |
| loc_harbour_rest_of_beel | 17,-19 | Rest of Beel | region_drowned | 1873, -2102 | 2815 | S5+ | 1 | 1898, -2095 | 2769 | fishing | kites |
| loc_harbour_rest_of_pra | -19,18 | Rest of Pra | region_drowned | -2079, 1979 | 2871 | S5+ | 1 | -2056, 1999 | 2914 | wreckers | choir |
| loc_harbour_isle_of_taell | -22,-15 | Isle of Taell | region_drowned | -2403, -1650 | 2914 | S5+ | 1 | -2364, -1640 | 2880 | market | laundry |
| loc_harbour_the_moar | -19,-21 | The Moar | region_drowned | -2095, -2309 | 3118 | S5+ | 1 | -2066, -2331 | 3071 | thatch | nightboats |

Resident stories (one harbour each, from `harbourlife.js homes()` [R]): bakers Tama, dog Velto, widow Port Velay, counter Port Monia, keeper (Old Sabe) Haven Monar, bride Caravan Reef, boat Saltwrack Point, singer Harbour Lorow. NOTE: CLAUDE.md says Hesper "knew Sabe of Galra"; the code picks Sabe's harbour from the seed (`arcHome('keeper')`), which is **Haven Monar** on seed 1337 under this run. `[UNVERIFIED / OPEN QUESTION]` which the writer intends.
Every harbour of the four waters and Tama has one patron with a three-step story (`patrons.js`). 40% of harbours (15 of them) have a watcher at dusk looking toward a secret (`secrets.js`).

### 6.2 Hand-made places (`LANDMARKS`, 20 rows) [C]/[R]

| id | code key | name | cell | x, z | r (origin) | dist from Tama pier | stratum | dread | sector region | island kind, r, H | clue(s) |
|---|---|---|---|---|---|---|---|---|---|---|---|
| loc_grey_tooth | crag | The Grey Tooth | 3,1 | 280, 100 | 297 | 324 | S0 | 0.08 | region_free_cays | rocky, 15, 15 | (none; the Kestrel chain: CL-K-a) |
| loc_drowned_bell | bell | The Drowned Bell | 1,2 | 80, 240 | 253 | 313 | S0 | 0.07 | region_home | rocky, 8, 7 | CL-BELL-a; gear CL-G-home |
| loc_hollowgreen | grove | Hollowgreen | -3,2 | -300, 180 | 350 | 386 | S0 | 0.09 | region_lantern | jungle, 17, 5.5 | - |
| loc_wicks_rock | keeper | Wick's Rock | 4,-3 | 430, -320 | 536 | 501 | S1 | 0.16 | region_crown | rocky, 10, 3.5 | - |
| loc_ribs | ribs | The Ribs | -3,3 | -380, 380 | 537 | 584 | S1 | 0.16 | region_reef | sandbar, 15, 0.9 | CL-RIBS-a |
| loc_glass_lagoon | lagoon | Glass Lagoon | 5,3 | 540, 360 | 649 | 686 | S1 | 0.21 | region_free_cays | atoll, 22, 1.1 | CL-LAG-a; gear CL-G-free |
| loc_halved_isle | broken | The Halved Isle | -11,-2 | -1231, -217 | 1250 | 1241 | S3 | 0.49 | region_lantern | rocky, 26, 13 | CL-HALF-a |
| loc_customs_pier | customs | Customs Pier | 1,-5 | 155, -580 | 600 | 540 | S1 | 0.19 | region_crown | sandbar, 12, 1.5 | CL-C1-a |
| loc_teos_sandbar | teo | Teo's Sandbar | 4,1 | 495, 70 | 500 | 513 | S1 | 0.14 | region_free_cays | sandbar, 11, 1 | CL-F1-a |
| loc_ilses_rock | ilse | Ilse's Rock | 8,2 | 880, 190 | 900 | 916 | S2 | 0.33 | region_free_cays | rocky, 9, 4 | CL-F1-a |
| loc_the_cup | cup | The Cup | 6,2 | 611, 222 | 650 | 674 | S1 | 0.21 | region_free_cays | sandbar, 9, 0.9 | CL-F3-a |
| loc_hammock_isle | hammock | The Hammock Isle | 7,-2 | 808, -263 | 850 | 832 | S2 | 0.3 | region_free_cays | jungle, 16, 4 | CL-F2-a |
| loc_name_wall | namewall | The Name Wall | -3,9 | -330, 990 | 1044 | 1103 | S2 | 0.4 | region_reef | rocky, 14, 14 | CL-R1-a |
| loc_governors_fort | archive | The Governor's Fort | -1,-9 | -139, -990 | 1000 | 937 | S2 | 0.38 | region_crown | rocky, 16, 10 | CL-C2-a; gear CL-G-crown |
| loc_oil_press | press | The Oil Press | -9,2 | -1014, 272 | 1050 | 1068 | S2 | 0.4 | region_lantern | rocky, 14, 6 | CL-L1-a; gear CL-G-lantern |
| loc_throwers_wreck | wreck | The Throwers' Wreck | -5,10 | -560, 1100 | 1234 | 1291 | S3 | 0.49 | region_reef | sandbar, 10, 0.5 | CL-R2-a; gear CL-G-reef |
| loc_keepers_ledger | ledger | The Keepers' Ledger | -12,-4 | -1284, -417 | 1350 | 1332 | S3 | 0.54 | region_lantern | rocky, 10, 4 | CL-L2-a |
| loc_dark_tower | tower | The Dark Tower | -13,-7 | -1377, -732 | 1559 | 1531 | S4 | 0.62 | region_lantern | rocky, 8, 12 | CL-L3-a |
| loc_sunken_street | street | The Sunken Street | 13,9 | 1450, 1030 | 1779 | 1816 | S4 | 0.74 (forced) | region_drowned | sandbar, 14, 0.4 | CL-D1-a; gear CL-G-drowned |
| loc_table | table | The Table by the Water | 13,-18 | 1377, -1966 | 2400 | 2349 | S5+ | 1 (forced) | region_drowned | sandbar, 12, 0.8 | - |

Notes: the sector region differs from the Surface/Home Sound radius (Grey Tooth is r 297, S0, but sector Free Cays). The clue places were moved into their own region's water on 2026-11-18 (D3): the Bell into Tama's sector, the Ribs, Name Wall and Throwers' Wreck into Reef, the Sunken Street into the Drowned; `LM_BEFORE` keeps the old positions so the hut and villages roll as before. The Table's dread is forced to 1 (`dread: 1`), the Sunken Street's to 0.74. The Demo build has only crag, bell, grove, keeper, ribs, lagoon, broken (`DEMO_LMS`).

Place detail and gates:

| id | what is there (short) | gate to arrive / to get the clue | environmental storytelling (one wrong detail, ordinary reading) |
|---|---|---|---|
| loc_grey_tooth | basalt columns, gannets, cairn with a tin box listing ships (last crossed out: KESTREL) and a scratched drawing of a white post | none | gannets in a perfect row on the arch lintel, all facing the water (none at dread) |
| loc_drowned_bell | leaning tower on a stack, bell with no clapper, a drowned street under it | none to visit; clue CL-BELL-a; dive needs bell L1 | a light left on in a window under the water |
| loc_hollowgreen | spring, clearing, stone table; heals the hull, +fruit, daily | none | rope swing hangs still while the canopy bobs |
| loc_wicks_rock | red-white lighthouse; Wick lets you up; once copies six places onto the chart | none; **keeper is there on a dead light too, in the dark, and E brings nothing** (CANON 2026-11-18) | one more cloth on the line than there are people |
| loc_ribs | wreck graveyard behind breakers (R 50): gold 40-70, ammo | **hull 2**, or oars in the lull (breakers come in sets: `RIBS_SET` 34 s, `RIBS_LULL` 9 s; after the first throw), or the ship's boat, or following the Reef boat that rows in daily | surf streaks all the same length |
| loc_glass_lagoon | atoll, reef ring R 44, chest (gold 150), coral, stair in the inner shore | **rudder 2**, or under oars at any hour (after the first throw), or the transit (a capped peak kept behind the one capped reef rock: `TRANSIT_HALF` 0.03), or the boat | coral in a fixed four-colour cycle; the stair's wear all goes down |
| loc_halved_isle | half an island: cut cliff, half a house, laid table, half a strongbox (gold 60) | fog bank R 210: **lantern 2**, or the leading light (night, rhythm inked, on the line within 0.06 rad of the bearing from Port Galia), or Haven Hesk restored (fog under density 0.12) | three bone spines on the sunken slabs all pointing at the table (dark mood only) |
| loc_customs_pier | long grey pier, ledger written with THE MERRY GULL before arrival, master line blank | none | the second cup on the desk |
| loc_teos_sandbar / loc_ilses_rock | guitar and violin across 12-15 units of water, "forty years, never met" | **night and no storm (`storm < 0.3`)** else "not now" pencil sign | their fires burn only on a still night |
| loc_the_cup | table laid for two, cup MERRY GULL, the other rubbed out (a K) | always open (no tides since 2026-11-26) | at dread one cup goes sand-coloured |
| loc_hammock_isle | everyone asleep by day, one murmurs numbers | none | every hammock the same height and tilt |
| loc_name_wall | white cliff of names, paint dry at the bottom, wet at the top | none | top row glossier black |
| loc_governors_fort | archive: black days, small numbers never above nine; clerk's slip | none; water gate below needs boat L1 (CL-G-crown) | every other slit dark, counted to match the lit row |
| loc_oil_press | blue-burning lamps, oil that "comes up"; cave under it | none; boat L2 for the cave (CL-G-lantern) | chimney leans against the slope |
| loc_throwers_wreck | the schooner Marigold, a die with no seven, log "Day 31. A 1 at the hut." | **low-water night** (`waterAt() < -0.3`) else bare mast with a rag; hold needs deep bell | the cabin chair turned to the door |
| loc_keepers_ledger | lighthouse lit at noon, a date a long way ahead in another's hand | none (sits on the bank's rim) | beam never rotates |
| loc_dark_tower | black tower, door shut; stair, window at the bottom looking up through the sea | **night and calm (`weather.calm > 0.5`)** else door shut | a second slit above the first at S4 |
| loc_sunken_street | roof peaks, blue door, Mara goes quiet | **low-water night and Mara aboard**; dive needs lamp bell | ridges aligned radially; blue door the last to go |
| loc_table | table, two chairs, a die | stands (and shows on the chart) once `tableOpen`: first throw at the hut, or any three questions at level 2; beyond the 1650 and 1950 walls, so needs a way through (CANON 2026-11-19) | far chair's seat wet-black; no key acts at the Table (RULES 20a) |

### 6.3 The hut, Perrin's isle and the Kestrel

| id | what | position | notes |
|---|---|---|---|
| loc_hut | the dark hut on a "blight" island ("Crag Velay" on this seed): black logs on stilts, ring of leaning stones, the Lady's chair, the die. **Chosen by the world constructor**: ring >= 5, jungle or rocky, the island whose nearest neighbour is furthest away (capped 400), read on the world as rolled before D3 | (131, -754) [R], r 765, S1, dread 0.26, sector Crown, cell 1,-7 | The hut mesh is hidden until the story reaches it (`hutShown`). Inside chapter III's wall (820) [D] `[UNVERIFIED]` exactly which goal opens the way. First throw here sets `state.hut.rolls`, switching the walls to the strata. After it the diver comes once in open water (no shore within 90, no fog). |
| loc_hollow_cay_galen | Perrin's treasure isle (`HOME_ISLE '1,-1'`, FORCED), the first dig | (182, -208) [C], 203 from Tama's centre | the riddle's shore; also (D) the isle the Sunday race rounds: the only non-harbour, non-landmark island 150-220 from Tama off the pier line `[UNVERIFIED]` not executed |
| loc_sandy_cay_belell | forced sandbar | (-112, 30) [C] | race candidate excluded by the pier-angle rule (0.65 rad < 0.8) [D] |
| loc_kestrel | two white daymarks and the sunken Kestrel: lies at (100, 120) [R]; near post (155, 114) on the Grey Tooth line, far post (91, 174) on the Drowned Bell line; "send someone down" when stopped within 14 | home, S0 | the Kestrel chain: CL-K-a (weight 2, pays a lamp that halves a bad throw's shade) |

### 6.4 The six named places (seed 1337 only; each takes over a rolled cell) [C]

| id | cell | x, z | region | kind | what it does (`namedplaces.js`) | gates / notes |
|---|---|---|---|---|---|---|
| loc_saltwrack_point | 5,-1 | 532, -115 | free | harbour, striped lighthouse, two solid stilt huts; ghost ship Lady Lovibond | cheaper stores and sail patches (x0.8); first harbour outside Home Sound; r 544 S1 | none |
| loc_caravan_reef | 4,-6 | 457, -640 | crown | long sandbar of awnings, kites; ghost ship Mary Celeste | only market and stores and the patron board (`services`); no lanterns; prices do not move with standing; the pier always has a rumour | none |
| loc_gloomhaven_isle | 6,-5 | 659, -555 | crown | dark cliff harbour in a sea cave; ghost ship Caleuche | every price follows the moon +-15%; no children (custom) | none |
| loc_shimmering_depths | -11,3 | -1225, 337 | reef | ring of 9 leaning stones R 34 round a dark spit; not a harbour; ghost ship Flying Dutchman; glows dimly at night only | once per voyage, lying still inside the ring with the bell aboard, not at dusk or dark: a relic comes up (a look or a remnant, never a region's gear clue) | needs the bell; S3 |
| loc_corpse_light | -16,-2 | -1744, -203 | lantern | crooked crag, ruined keep, bare trees, Weeping Rocks; ghost ship Octavius | dread runs a little higher near it; two lanterns work only now and then | S4 |
| loc_dagons_rest | 19,-3 | 2084, -344 | drowned | harbour with two carved fish-head guardians, domed monolithic houses; ghost ship Koebenhavn (København) | a Drowned harbour as ever (no coin, low-water nights only); cannot fill water here | S5 r 2112 |

Ghost ships (`ghostships.js`): follow-and-outsail type (Lovibond, Caleuche, Dutchman) or drift-and-dissolve type (Mary Celeste, Octavius, København); not solid, never fight; in the bright waters only after the first throw; seen once each (about 150) and written in the Ship's book.

### 6.5 Haven Hesk complex (the fog harbour) [C]/[R]

| id | what | position | notes |
|---|---|---|---|
| zone_fog_bank | the Halved Isle's fog: nothing to see from afar except a low ragged band from about 480 out (clearest at 300, gone by 140); the scene haze thickens over a ramp from `R + 220` (430) to `0.6 R` and a mist lies on the water round the ship; deep inside you see about 48 (`BANK_FAR`), the sky is overcast, islands and ships beyond the fog are not drawn; the bank is the one exception to lights carrying through night fog (RULES 24d) | centre (-1231, -217), R 210 | bank thins as Haven Hesk fills (`fogDensity`); lifted when density < 0.12; the lens lantern thins the bank only to the "clear pocket" round the isle |
| loc_halved_isle | see 6.2 | (-1231, -217), R 29 | |
| loc_isle_of_calina | the bank's second islet ("one more island in the fog"), jungle R 28 | (-1180, -95), 132 from the isle | forced cell `-11,-1` |
| loc_haven_hesk | harbour, Hesper keeps the light; her people left in the fog; pier faces out of the bank (`dockTh` 3.73, pier head (-1383, -319)) | (-1355, -300), r 1388, S3, Lantern, bermuda family | full game only |
| loc_hesk_light | Hesper's lighthouse on its own rock (tall tapered stone tower, keeper's house, long low range, shed, her rowing boat) | (-1412, -232), 182 from the isle | the rowing boat is gone once she is gone |
| loc_keepers_ledger | on the rim | (-1284, -417), 207 | |

Restoration (`foghaven.js`): stages by restoration r: abandoned 0, flicker 0.2, stirring 0.5 / 0.65, bustling 0.8 / 0.95; `FULL` 24 points (food gift 2, a crew hand who stays 4, a delivery 1.5, a sale 0.5). `havenOpen`: nothing at abandoned and flicker (only Hesper); market and errands at stirring; tavern, shipwright, passengers and local life at bustling. Neglect: grace 8 days after meeting her, span 8 more (gone after about 16 days away) unless restored to 0.8 (`SAFE_AT`); gone = a note under the lamp, fog for good, the harbour lost. The works (`WORKS`): a stone quay (600 gold + 3 coir), glass for the light (350 + 4 glass), a bell for the chapel (800 + 2 silver); all three make Haven Hesk the Gull's home port (`havenHome`). Mid-bank dock, rowers come in from 115 out. Inside the bank there is no way out to see: no far lights, outlines or sky.

### 6.6 The three shallow groups (`shallows.js`, `GROUPS`) [R]

Water too shallow for the Gull, placed by the seed in open water near a bearing and range; the Gull grounds on the shelves (keel pad 1.5), the ship's boat rows over; sandbanks drawn as fixed meshes (`SANDBANKS_ON`).

| id | alias | bearing / range asked | placed at [R] | region | contents | gate |
|---|---|---|---|---|---|---|
| loc_shallows_sandbar_cays | loc_sandbar_cays | 18 deg, 760 | (770, 440), r 887 | free | three low sand cays, a stilt hut, empty, the kettle warm; pepper on jungle isles | boat |
| loc_shallows_mangroves | loc_mangroves | 128 deg, 820 | (-550, 660), r 859 | reef | three dark tangles, channels, fireflies at night, a camp where the count stops; saffron | boat |
| loc_shallows_tide_rocks (= loc_tide_rocks) | loc_tide_rocks | -76 deg, 700 | (330, -880), r 940 | crown | three rocks the low water joins with sand spits; a mooring stone with a knot only the bottom of the tide shows; cloves at low water | boat; **low-water night** for the spits and the knot |

Also in shallows: the boat landings' sandbanks in front of the lagoon's stair, the fort's water gate (two sunk hulks), the Oil Press's rockfall (`siteShelf`).

### 6.7 The six fixed wrecks (`wrecks.js`) [R]

Open cell, nothing within 60 in the nine cells, clear of the groups (220) and of each other (300), within three cells of the bearing; the wreck stands at the cell origin + (18, -12). Heard of on the pier (25% per dock, `wreckRumour`; the wreck is put on the chart as a rumour); the husband's boat by the Patience; the Gull far out.

| id | name | region (design) | bearing / range asked | placed at | r | gold | find |
|---|---|---|---|---|---|---|---|
| loc_wreck_payship | a Crown payship | crown | -64, 820 | (238, -672) | 713 | 140 | coins of a year that has not come yet |
| loc_wreck_tender | a Guild oil tender | lantern | 196, 760 | (-752, -232) | 787 | 90 + oil | one sealed barrel is warm |
| loc_wreck_hulk | an old hulk | reef | 112, 940 | (-312, 868) | 922 | 70 | chains all open, keys hung in a row; dark |
| loc_wreck_husband | the Patience's husband's boat | free | 2, 1000 | (1008, -12) | 1008 | 30 | the Merry Gull carved smaller under a name |
| loc_wreck_brig | a merchant brig | home | 150, 330 | (-422, -12) | 422 | 60 | chart shows a reef that never was |
| loc_wreck_gull | a ship like the Gull, lower in the water | drowned | 40, 1760 | (1338, 1088) | 1725 | 0 | her name on the stern is yours, the paint older; dark |

(The brig lies in the Home Sound radius but in Lantern sector water; the payship's cell is Crown; all [R]).

### 6.8 Rolled secrets [R]

Rolled per island (`secrets.js`), never on hand-made places: tide wrecks about 7% of far (> 260) non-harbour islands (23 on seed 1337; the ribs and mast show only on a low-water night); hermit camps about 5.5% of far jungle and rocky islands (8; smoke about one day in three); watchers at 40% of harbours (15) plus Tama always. Tide-wreck islands inside r 1800:

| cell | island | kind | region | x, z |
|---|---|---|---|---|
| -15,-6 | The Sli | sandbar | region_lantern | -1644, -663 |
| -15,3 | Isle of Dna | jungle | region_lantern | -1637, 314 |
| -14,3 | The Loro | rocky | region_lantern | -1543, 334 |
| -5,-14 | Sandy Cay Brien | sandbar | region_crown | -568, -1531 |
| 2,13 | Crag Marina | rocky | region_reef | 202, 1439 |
| 3,-6 | Spit Marto | sandbar | region_crown | 346, -672 |
| 4,12 | Lagoon Calen | atoll | region_free_cays | 447, 1317 |
| 10,3 | Cay Loris | sandbar | region_free_cays | 1099, 325 |
| 11,-7 | Lost Cay Duna | treasure | region_crown | 1219, -777 |
| 12,1 | Atoll Calia | atoll | region_free_cays | 1339, 120 |

Camps (all):

| cell | island | kind | region | x, z |
|---|---|---|---|---|
| -16,-9 | Rest of Cor | rocky | region_drowned | -1736, -978 |
| 1,-21 | The Vlo | jungle | region_drowned | 125, -2316 |
| 5,5 | Isle of Marina | jungle | region_free_cays | 553, 529 |
| 9,-10 | Green Isle Dunis | jungle | region_crown | 986, -1090 |
| 10,0 | Isle of Tamra | jungle | region_free_cays | 1119, -20 |
| 12,-1 | Isle Pelis | jungle | region_free_cays | 1316, -119 |
| 14,19 | Little Cona | jungle | region_drowned | 1563, 2091 |
| 21,-12 | Little Gan | rocky | region_drowned | 2331, -1303 |

### 6.9 Sea caves (`caves.js`) [R]

One-time, never marked on the chart, optional, no story; tide closes over the mouth afterwards. Three kinds: The Hermit's Larder (`larder`), The Rising Grotto (`grotto`), The Tally Niche (`niche`). Cave isles: rocky, volcano or jungle, 1 in 9 by hash, plus three forced (`force(home, 3)`: the nearest candidates 150-700 from Tama: Grey Tooth, Drowned Bell, Hollowgreen). 14 sites on seed 1337:

| cell | island | region | kind | x, z |
|---|---|---|---|---|
| -17,3 | The Pla | lantern | grotto | -1848, 306 |
| -16,16 | Rest of Beto | drowned | grotto | -1737, 1761 |
| -9,-16 | The Vet | drowned | larder | -997, -1742 |
| -3,2 | Hollowgreen | lantern | niche | -300, 180 |
| 1,2 | The Drowned Bell | home | grotto | 80, 240 |
| 3,1 | The Grey Tooth | free | larder | 280, 100 |
| 5,13 | Spire Monay | reef | larder | 565, 1426 |
| 7,-2 | The Hammock Isle | free | grotto | 808, -263 |
| 10,-13 | Isle of Duna | drowned | larder | 1095, -1409 |
| 11,-8 | The Mrw | crown | niche | 1221, -878 |
| 11,-3 | Rest of Galr | crown | grotto | 1211, -313 |
| 13,16 | The Velo | drowned | larder | 1446, 1759 |
| 15,0 | Skerry Coren | free | niche | 1659, -15 |
| 15,8 | The Sra | drowned | larder | 1637, 893 |

The Colour's Spring (`CAVES.colourspring`) and the other thread scenes (`threadscenes.js`) are thread sites, per save: `[UNVERIFIED / OPEN QUESTION]` coordinates.

### 6.10 Other fixed or per-save features

| id | what | where | gate |
|---|---|---|---|
| loc_lane_tooth_run / loc_lane_green_drift / loc_lane_reef_road | current lanes, width 22/20/24, speed 3.0/2.6/3.0, fade near fog | Map B | none |
| loc_charter_road | lit buoys every 180 from Tama to the Sunken Street (80 wide); storms do half the harm; the Gull is not lost to the deep along it | (0,-60) to (1450, 1030), about 1814 long | all four charters bought (Crown 1400, Cays 1000, Reef 1100, Guild 1200; each needs two deliveries in that water); Ambrose Teague comes aboard |
| loc_bell_below | the Bell Below thread: a bell under the reef at low tide (a wreck); one of 7 threads, 3 awake per save (`pickAwake`; region Lantern) | `[UNVERIFIED / OPEN QUESTION]` fixed coordinates | thread awake; low water per `threadscenes.js` text |
| threads | music (free), bell (lantern), coin (crown), house (crown), captain (reef), colour (drowned), hollow (drowned) | per save | |
| fishers' marks | 3 marks in Home Sound where two tall things line up, boats lie on them 06:00-15:00; bite sooner, snapper/bream/grouper | `[UNVERIFIED]` not computed | the transit |
| Sunday race | Sunday, gather 13:00, start 14:00, committee boat 60 off Tama's shore | off Tama, rounding (D) Hollow Cay Galen | E at the line |
| loc_edge | the Edge: a straight lip pouring into nothing; things far too big in the dark (hooded figure, head with one eye, tower at wrong angles, pillars, arches); sails along the lip, 2 ways out (over: wake off Tama; out against the current: gone for the voyage) | met **once**, `AHEAD` 240 in front of the ship, lip half-length 560 (min 300), pull zone 340, exit at 390; local layout `edgeworld.js PLACES` hood [0,-560], head [330,-700], tower [-340,-820], arches [520,-520], 6+1 pillars | dread >= 0.9, open water, no island on the line, not during a modal or lost-in-fog; `state.story.edge` unset |


## 7. Barriers, passes and chokepoints

### 7.1 The four ways through the 1650 wall (`passes.js`, `mech_pass_*`) [C]

All four are live only after the first throw (`on()` needs `state.hut.rolls`), never in the demo. Any one sets `story.crossed`, which opens the wall as if lantern 2 and hull/sails 3 were fitted. `WALL_R` 1650.

| id | way | constants | needs | where |
|---|---|---|---|---|
| `mech_pass_light` | the still Guild light: a light 40-260 units inside the wall can lie still for a while; steer along its beam | `LINE_HALF` 0.05 rad, `LIGHT_IN` [260, 40] | night, the light's rhythm inked (passing within 45 of it), the ship on the line | Lantern lights (positions per save: `[UNVERIFIED]`) |
| `mech_pass_tune` | the Two Players' tune: five gaps in the wall | `TUNE_GAPS` 5, `GAP_HALF` 24 | tune known (Teo and Ilse), a calm night | on the ring at r 1650 (angles `[UNVERIFIED]`) |
| `mech_pass_slick` | glass-water channels | `SLICK_GAPS` 4, `SLICK_HALF` 16 | open water; slicks seeded | on the ring at r 1650 |
| `mech_pass_lamp` | lamp out, steer for the lit harbour beyond | `LAMP_EYES` 6 s, `LAMP_AIM` 0.1 rad, `LAMP_SEE` 450 | night, lamp out, aim at a harbour's bearing for 6 s | any harbour past the wall |

### 7.2 Other chokepoints

| id | barrier | constants | the ways in | source |
|---|---|---|---|---|
| `mech_ribs_breakers` | the Ribs' breaker ring R 50 | `RIBS_SET` 34 s, `RIBS_LULL` 9 s | hull 2; oars in the lull; ship's boat; `PILOT_NEAR` 22 / `PILOT_WAIT` 40: follow the daily Reef pilot boat | `passes.js` |
| `mech_lagoon_reef` | Glass Lagoon reef ring R 44 | `TRANSIT_HALF` 0.03, `TRANSIT_SEEK` [160, 620] | rudder 2; oars after the first throw; the transit (two marks lined); the boat | `passes.js`, `gearplay.js` |
| `mech_leading_light` | Halved Isle fog bank R 210 | leader Port Galia (-861, -238); `LEAD` bearing tolerance 0.06 rad | lantern 2; the leading light at night; Haven Hesk restored (density < 0.12) | `leadlight.js`, `fogbank.js` |
| `mech_chapter_fog` | chapter wall 430/820/1250/1650 | section 2.3 | goals | `objectives.js` |
| `mech_strata_gate` | 1650 and 1950 walls | section 2.3 | fit; passes; three regions read | `objectives.js` |
| `mech_low_water` | low-water nights | section 9.2 | wait for a night within 1.1 days of a new or full moon, 20:00-05:00 | `calendar.js` |
| `zone_sandbanks` | the three shallow groups; the fort's water gate; Oil Press rockfall; the lagoon landing | keel pad 1.5 | ship's boat (`mech_ships_boat`) | `shallows.js`, `gearplay.js` |
| `mech_slack_current` | the Slack's current `SLACK_V` 2.0 across r 1150-2050 | the way home about 1.6x as long | sail with it | `voyage.js` |
| `loc_edge` | see 6.10 | | | `edge.js` |
| hard world edge | `[UNVERIFIED / OPEN QUESTION]` whether the sea ends at a fixed radius; cells are enumerated to r about 2450 and the Table is at r 2400 | | | |

## 8. Hazards and encounters by zone

| zone | traffic and ships | raiders | other hazards and events | resources |
|---|---|---|---|---|
| `zone_s0_home_sound` | live ships (dread < 0.4); fishers; the Sunday race | threat 0.6 (home); the Patience (dread < 0.5) | calm; Tooth Run lane; Kestrel wreck | fish, coir, fruit at Hollowgreen (heals hull) |
| `zone_s1_shoals` | live ships, Crown and Free traffic | Toll (<0.6), Patience, Red Widow (<0.55 in Reef water) | wrecks payship / husband / brig; Saltwrack; the hut at r 765 | stores x0.8 at Saltwrack; pepper on jungle isles |
| `zone_s2_trade_belt` | busy lanes; galleons | threat by region (up to 1.3 in Drowned pockets) | fire and boarding by raiders alongside a slow ship | cloves at Tide Rocks (low water); saffron in Mangroves |
| `zone_s3_slack` | derelicts begin at dread 0.4; lost sailors from 0.6 | Quiet Hand (dread >= 0.6) | the Slack current; Halved Isle fog; Haven Hesk; named place Shimmering Depths | relic at Shimmering Depths (bell aboard) |
| `zone_s4_dim` | derelicts and ghost ships (>= 0.7) | Quiet Hand | `zone_deep_seas` (>= 0.65), the follower (>= 0.68), founder (>= 0.85 in storm), Corpse Light | |
| `zone_s5_lid` | ghost ships | | Dagon's Rest (Drowned harbour), the Table, the Edge (>= 0.9) | blue salt on shores |
| `zone_fog_bank` | none beyond 50 | | no far lights; mist round the ship | the isle's half strongbox (gold 60) |
| `zone_deep_seas` | | | swell +0.4, green water, towed boat swamps, rowing boat refused above dread 0.75 | |
| `zone_fish_*` | zones `wreck, lagoon, mangrove, harbour, reef, shallows, deep, open, mid` (`fishEnv()` in `main.js`) | | | species by zone and hour |

Danger rules (`danger.js` [C]): a hit can set the deck alight; a raider alongside a slow ship boards and takes gold and a crate; storm wear grows with dread; sinking costs a third of the gold, the hold and the stores (`mech_founder` at deep dread: wake at Tama, never a game over); `followerTick` strikes a ship lying still or dark. Standing (`standing.js`) moves prices and the Crown record. Ghost ships (section 6.4) are not solid.

## 9. Adjacency

### 9.1 Region adjacency [R]

Home touches all four waters (Crown N, Free E, Reef SW, Lantern W) at sector scale. Crown touches Free (sector (2,-1)/(3,-1)) and Lantern (sectors (-1,-2), (-2,-1)). Free touches Reef at (0,2)/(1,2). Reef touches Lantern at (-2,1)/(-3,1). The Drowned surround all four beyond about r 1750, with pockets inside.

### 9.2 Nearest neighbours of each hand-made or named place [R]

| place | nearest three (centre to centre, units) |
|---|---|
| loc_tama | loc_sandy_cay_belell 186; loc_hollow_cay_galen 203; loc_velto 232 |
| loc_velto | loc_sandy_cay_belell 198; loc_tama 232; loc_hollowgreen 315 |
| loc_hollow_cay_galen | loc_tama 203; loc_wicks_rock 272; loc_grey_tooth 323 |
| loc_sandy_cay_belell | loc_tama 186; loc_velto 198; loc_hollowgreen 241 |
| loc_grey_tooth | loc_teos_sandbar 217; loc_drowned_bell 244; loc_hollow_cay_galen 323 |
| loc_drowned_bell | loc_grey_tooth 244; loc_sandy_cay_belell 285; loc_tama 367 |
| loc_hollowgreen | loc_ribs 215; loc_sandy_cay_belell 241; loc_velto 315 |
| loc_wicks_rock | loc_saltwrack_point 229; loc_hollow_cay_galen 272; loc_caravan_reef 321 |
| loc_ribs | loc_hollowgreen 215; loc_sandy_cay_belell 441; loc_drowned_bell 481 |
| loc_glass_lagoon | loc_the_cup 155; loc_teos_sandbar 293; loc_grey_tooth 368 |
| loc_halved_isle | loc_isle_of_calina 132; loc_haven_hesk 149; loc_hesk_light 182 |
| loc_customs_pier | loc_hut 176; loc_caravan_reef 308; loc_hollow_cay_galen 373 |
| loc_teos_sandbar | loc_saltwrack_point 189; loc_the_cup 191; loc_grey_tooth 217 |
| loc_ilses_rock | loc_the_cup 271; loc_glass_lagoon 380; loc_teos_sandbar 403 |
| loc_the_cup | loc_glass_lagoon 155; loc_teos_sandbar 191; loc_ilses_rock 271 |
| loc_hammock_isle | loc_saltwrack_point 313; loc_gloomhaven_isle 328; loc_wicks_rock 382 |
| loc_name_wall | loc_throwers_wreck 255; loc_ribs 612; loc_hollowgreen 811 |
| loc_governors_fort | loc_hut 359; loc_customs_pier 505; loc_caravan_reef 691 |
| loc_oil_press | loc_shimmering_depths 221; loc_isle_of_calina 403; loc_halved_isle 535 |
| loc_throwers_wreck | loc_name_wall 255; loc_ribs 742; loc_oil_press 944 |
| loc_keepers_ledger | loc_haven_hesk 137; loc_halved_isle 207; loc_hesk_light 225 |
| loc_dark_tower | loc_keepers_ledger 328; loc_haven_hesk 433; loc_hesk_light 501 |
| loc_sunken_street | loc_ilses_rock 1015; loc_glass_lagoon 1130; loc_the_cup 1165 |
| loc_table | loc_gloomhaven_isle 1583; loc_caravan_reef 1614; loc_hut 1738 |
| loc_hut | loc_customs_pier 176; loc_caravan_reef 345; loc_governors_fort 359 |
| loc_haven_hesk | loc_hesk_light 89; loc_keepers_ledger 137; loc_halved_isle 149 |
| loc_hesk_light | loc_haven_hesk 89; loc_halved_isle 182; loc_keepers_ledger 225 |
| loc_isle_of_calina | loc_halved_isle 132; loc_hesk_light 269; loc_haven_hesk 270 |
| loc_saltwrack_point | loc_teos_sandbar 189; loc_wicks_rock 229; loc_hammock_isle 313 |
| loc_caravan_reef | loc_gloomhaven_isle 219; loc_customs_pier 308; loc_wicks_rock 321 |
| loc_gloomhaven_isle | loc_caravan_reef 219; loc_wicks_rock 328; loc_hammock_isle 328 |
| loc_shimmering_depths | loc_oil_press 221; loc_isle_of_calina 434; loc_halved_isle 554 |
| loc_corpse_light | loc_hesk_light 333; loc_haven_hesk 401; loc_keepers_ledger 507 |
| loc_dagons_rest | loc_hammock_isle 1279; loc_ilses_rock 1317; loc_gloomhaven_isle 1441 |

### 9.3 Nearest harbour to each place [R]

| place | nearest harbour | dist |
|---|---|---|
| loc_hollow_cay_galen | Harbour Tama (0,-1) | 203 |
| loc_sandy_cay_belell | Harbour Tama (0,-1) | 186 |
| loc_grey_tooth | Saltwrack Point (5,-1) | 331 |
| loc_drowned_bell | Haven Monar (3,4) | 330 |
| loc_hollowgreen | Harbour Velto (-2,-1) | 315 |
| loc_wicks_rock | Saltwrack Point (5,-1) | 229 |
| loc_ribs | Port Velay (-3,5) | 174 |
| loc_glass_lagoon | Haven Monar (3,4) | 205 |
| loc_halved_isle | Haven Hesk (-12,-3) | 149 |
| loc_customs_pier | Caravan Reef (4,-6) | 308 |
| loc_teos_sandbar | Saltwrack Point (5,-1) | 189 |
| loc_ilses_rock | Harbour Lorow (6,0) | 300 |
| loc_the_cup | Harbour Lorow (6,0) | 247 |
| loc_hammock_isle | Harbour Lorow (6,0) | 283 |
| loc_name_wall | Port Velay (-3,5) | 451 |
| loc_governors_fort | Port Monay (1,-10) | 252 |
| loc_oil_press | Port Perto (-11,5) | 331 |
| loc_throwers_wreck | The Sai (-7,12) | 318 |
| loc_keepers_ledger | Haven Hesk (-12,-3) | 137 |
| loc_dark_tower | Haven Hesk (-12,-3) | 433 |
| loc_sunken_street | Harbour Monia (13,7) | 274 |
| loc_table | Isle of Belel (10,-20) | 361 |
| loc_hut | Caravan Reef (4,-6) | 345 |
| loc_hesk_light | Haven Hesk (-12,-3) | 89 |
| loc_isle_of_calina | Haven Hesk (-12,-3) | 270 |
| loc_shimmering_depths | Port Perto (-11,5) | 194 |
| loc_corpse_light | Haven Hesk (-12,-3) | 401 |

Low water (`mech_low_water`, `calendar.js lowWater()`) [C]: true on nights 20:00-05:00 within 1.1 days of a new or a full moon; `waterAt()` is -1 or 0.5 (never smooth). It gates: Throwers' Wreck (`waterAt() < -0.3`), Sunken Street, Tide Rocks spits and knot, the Drowned harbours' exchange, the 23 tide wrecks' ribs and masts, the Bell Below. `?lowwater=1` forces it in testing.

## 10. Environmental storytelling (summary)

The "one wrong detail, ordinary reading" rule is applied per place in section 6.2 (column four). Region-wide: Crown (clean gables, lanes, a record that is always correct, small numbers never above nine); Free Cays (sleep by day, the Two Players keep a lull; fish come into open water at dusk); Reef (salvage, stilts, hard chop; a chain of open keys); Lantern (oil as currency; half the lights dead; every light with its own rhythm; the fog harbour left empty); Drowned (marble, no coin, planks awash; a ship like the Gull lower in the water). Hut (no sign of anyone; the ring of stones). All horror is implied; no place explains itself (RULES).

## 11. Second diagram: strata and gates

```mermaid
flowchart LR
  S0["S0 0-450 dread 0-0.12"] --> S1["S1 450-800"] --> S2["S2 800-1150"] --> S3["S3 Slack 1150-1550"] --> S4["S4 Dim 1550-1950"] --> S5["S5 Lid 1950-2400 dread to 1.0"]
  G0["before first throw: 430 / 430 / 820 / 1250 / 1650 / 1650 by chapter"] -.-> S1
  G1["wall 1650: lens lantern AND hull3 or sails3; OR crossed via 4 passes"] -.-> S4
  G2["wall 1950: 3 regions read by bell/boat clue"] -.-> S5
  S5 --> TABLE["Table 1377,-1966"]
  S5 --> EDGE["Edge at dread >= 0.9"]
```

## 12. Open items (CANON section 8): listed, not filled

- `OPEN` The six ending texts in `src/table.js` (drafts); The Long Sleep's behaviour; the credits.
- `OPEN` Perrin's five letters after the hut (`src/objectives.js`, `perrin_*`); the six `EPILOGUE` lines (`src/table.js`); the seven `CL-T-*` thread clue lines (`src/clues.js`); names for `#credits` in `index.html`.
- Planned in docs but not in code: the Surrender (R3), the Island That Moves (D2). `[UNVERIFIED]` bell's count (D1), hut gold wording (E4).

## 13. UNVERIFIED / OPEN QUESTION list

1. Which goal opens the hut's wall (chapter III 820 vs the hut at r 765).
2. The Bell Below and thread-site coordinates (per save, 3 of 7).
3. Fishers' mark coordinates; race isle (derived, not executed).
4. Edge position (dynamic); existence of a hard world edge; `edgeworld` axis meaning.
5. Old Sabe: CLAUDE.md says "Sabe of Galra"; the seed picks Haven Monar here.
6. Light and tune/slick gap positions on the 1650 ring.
7. Doc drift: WORLD_REDESIGN's tide gates are superseded by moon-based low water.
8. Positions in all generated tables come from running the world functions under a Node stub of three.js (not a browser); they match the code but have not been seen in game.

## 14. ID register

Harbour IDs: `loc_tama`, `loc_velto`, `loc_saltwrack_point`, `loc_caravan_reef`, `loc_gloomhaven_isle`, `loc_haven_hesk`, `loc_dagons_rest` and `loc_harbour_<slug>` (rows of 6.1); source for all: `world.js` island roll plus `namedplaces.js`, `foghaven.js`, `landmarks.js`.

| id | kind | code source |
|---|---|---|
| region_home / region_crown / region_free_cays / region_reef / region_lantern / region_drowned | region | `regions.js`, `world.js sectorInfo`, `WEDGES`, `REGION_FAMILY` |
| zone_s0_home_sound .. zone_s5_lid | stratum | `palette.js STRATA` |
| zone_surface / zone_sub_stratum / zone_abyssal_core | macro zone | `palette.js`, docs |
| zone_fog_bank | zone | `fogbank.js`, `places.js` |
| zone_deep_seas | zone | `deepseas.js` |
| zone_fish_* | zone | `main.js fishEnv()` |
| zone_sandbanks | zone | `core/config.js SANDBANKS_ON`, `shallows.js` |
| loc_tama, loc_hollow_cay_galen, loc_sandy_cay_belell, loc_velto | place | `world.js FORCED`, `HOME_ISLE` |
| loc_grey_tooth, loc_drowned_bell, loc_hollowgreen, loc_wicks_rock, loc_ribs, loc_glass_lagoon, loc_halved_isle, loc_customs_pier, loc_teos_sandbar, loc_ilses_rock, loc_the_cup, loc_hammock_isle, loc_name_wall, loc_governors_fort, loc_oil_press, loc_throwers_wreck, loc_keepers_ledger, loc_dark_tower, loc_sunken_street, loc_table | hand-made | `landmarks.js LANDMARKS` |
| loc_hut | place | `world.js` constructor (hut search) |
| loc_kestrel | wreck and daymarks | `systems/homemarks.js`, `places.js` |
| loc_isle_of_calina, loc_hesk_light | Hesk complex | `world.js heskLight`, `foghaven.js` |
| loc_saltwrack_point, loc_caravan_reef, loc_gloomhaven_isle, loc_shimmering_depths, loc_corpse_light, loc_dagons_rest | named | `namedplaces.js` |
| loc_wreck_payship, _tender, _hulk, _husband, _brig, _gull | wreck | `wrecks.js` |
| loc_shallows_sandbar_cays (loc_sandbar_cays), loc_shallows_mangroves (loc_mangroves), loc_shallows_tide_rocks (loc_tide_rocks) | shallows | `shallows.js GROUPS` |
| loc_lane_tooth_run, loc_lane_green_drift, loc_lane_reef_road | lane | `seaplay.js LANES` |
| loc_charter_road | route | `charter.js` |
| loc_edge | event place | `edge.js`, `edgeworld.js` |
| loc_bell_below | thread site | `threadscenes.js` |
| loc_cave_larder / grotto / niche | caves | `caves.js` |
| mech_low_water | mechanic | `calendar.js` |
| mech_chapter_fog, mech_strata_gate, mech_first_throw | mechanic | `objectives.js`, `hut` state |
| mech_dread | mechanic | `palette.js` |
| mech_diving_bell, mech_ships_boat | gear | `gearplay.js SITES` |
| mech_pass_light / tune / slick / lamp | passes | `passes.js` |
| mech_ribs_breakers, mech_lagoon_reef, mech_leading_light, mech_slack_current | barriers | `passes.js`, `leadlight.js`, `voyage.js` |
| mech_haven_restoration | mechanic | `foghaven.js` |
| mech_charter, mech_standing, mech_founder, mech_follower, mech_lens_lantern | mechanics | `charter.js`, `standing.js`, `deepseas.js`, `danger.js`, `lantern.js` |
| npc_hesper, npc_keeper_wick, npc_teo, npc_ilse, npc_perrin, npc_mara, npc_ambrose_teague, npc_old_sabe | people | `docs/CANON.md` section 7, `landmarks.js`, `charter.js`, `harbourlife.js` |
| quest_perrin_letters, quest_haven_hesk_restoration, quest_captains_charter, quest_sunday_race, quest_resident_stories | quests | `objectives.js`, `foghaven.js`, `charter.js`, `race.js`, `harbourlife.js` |
