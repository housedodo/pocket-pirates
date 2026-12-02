# Six named islands, six ships, and world spacing: Phase 1 plan (proposal, 2026-12-01)

Status: **built (2026-12-01); Caravan Reef sits on Perra's cell `4,-6`, harbour spacing is 160.** Checked by `scripts/spacing_checks.cjs`. Source brief: the owner's "Harbours & Anomalies - A Seaman's Guide" sheet (six islands, six ships,
world-wide spacing). Every name and line here is a draft until the owner says otherwise (RULES 4).

## 0. Where the edits go
The brief names `pocket-pirates-full (2).html`. That is a built single file (`scripts/single.py full`); the game's source is `src/`.
All work goes into `src/` and the single file is rebuilt only when asked (RULES 38).

## 1. Measured: the world as it is (seed 1337, `describeCell`, r < 2500)
Census script: run against the dev server; numbers below are shore-to-shore unless marked "centre".

| Metric | Value |
|---|---|
| Islands within r 2500 | 284 (34 harbours) |
| Shore gap to nearest island | min **25**, p10 46, median 90, p90 184, max 355 |
| Centre to nearest island | min 73, p10 89, median 129, p90 223 |
| Overlapping or touching pairs (gap < 20) | **none** |
| Density by ring (isles per 1,000,000 u²) | 0-300: 21 · 300-600: 12 · 600-900: 11 · 900-1200: 10 · 1200-1500: 20 · 1500-1800: 17 · 1800-2100: 13 · 2100-2400: 15 |
| Widest open water (radius of the biggest empty circle) | S0-S1: 368 at (-225,-550) · S1-S2: 426 at (-475,-700) · S3-S4: 331 · S5: 459 at (-2275,-175) |

Pace: `MAX_SPEED` 11 × wind strength 0.45-1.3 (mean ~0.85) × point of sail gives about **7-9 units/s** cruising. Clear-day fog
far is 330 (stage 1) down to 150 (stage 5); night shorter.

**Reading.** At about 8 u/s, the median hop to the next island (centre 116-189 by ring) is **15-25 s**, and the 90th percentile
(213-252) is **27-32 s**. So the "20-45 s between neighbouring points of interest" target is already met almost everywhere.
Islands never overlap. The next island is nearly always within the day fog (330), so it shows as a silhouette before you
reach it. Two real weak spots: the Shoals and Trade Belt (r 600-1200) are the thinnest rings, at half the density of the
Slack, and there is one dead patch between Tama and the Governor's Fort (around (-475,-700), about 50 s across). The
very large holes at r > 2200 sit beside the Edge and the Lid and are deliberate.

## 2. The rule conflict (needs the owner)
RULES 24b: a new look may **never add an island or move one** (total land within +5%; `scripts/isle_checks.cjs`). The
world is one fixed map per seed. The hand-made places, the six wrecks, the three shallow groups, the planned harbours, the Guild
towers (never two within 420), the walls at 1650 and 1950 and every save's discovered chart are all laid on it. The brief's
"redistribute every island" would move about 280 islands and break all of that, to fix spacing that the numbers say is
already within the target.

**Recommendation:** do not redistribute.
- (a) Turn six existing rolled islands into the six named places, the same way the hand-made places take their cells
  (`landmarks.js forcedCells`). The island count stays the same and land changes only by the size difference.
- (b) Add `scripts/spacing_checks.cjs`, which enforces the rules below on every seed in CI-style runs, so that no future
  change crowds the map.
- (c) Optionally, add one rolled island in the Tama-Fort dead patch. This needs an explicit owner exception to 24b.

## 3. Spacing rules to enforce (all islands, every seed)
| Rule | Number | Why |
|---|---|---|
| Minimum shore-to-shore gap, any two islands | **>= 24** (today's min is 25) | the Gull's beam plus turning room; no pinched channels |
| Minimum gap round a harbour's pier end | **>= 40** | room to come alongside and leave on any wind |
| Minimum gap round a named place's own ring (dive buoys, fog, keep) | **>= 60** from its ring edge | anomaly perimeters never touch a neighbour |
| No two harbours closer than (centre) | **>= 160** (was 220 in the first plan; 2026-12-01: Saltwrack Point to Harbour Lorow is 165 and has no better cell; today's rolls: `harbourWins`, two cells) | rest stops spaced like rest stops |
| Widest open water inside r 1950, outside the Edge | **radius <= 450** (about 55 s at worst) | no barren quadrant |
| Neighbour hop (centre), 90th percentile, per ring | **<= 260** (about 32 s) | Wind Waker pacing |
| A tall silhouette (H >= 10, lighthouse or tower) visible from | every point of S0-S2 within 330 | breadcrumbs on the horizon |

## 4. The six places: proposed cells (existing rolled islands, seed 1337)
The gradient follows the strata already in `palette.js STRATA`: cosy places in S1-S2, unease in S2, the anomalies in S3-S5.

| Place | Cell (today) | Radius / stratum | Water | Becomes | Hooks (existing systems only) |
|---|---|---|---|---|---|
| Saltwrack Point | `5,-1` rocky "Skerry Torow", gap 116 | 544, S1 | Free Cays edge | harbour in a cove, striped lighthouse on the bluff | repair and stores price multipliers (`harbours.js`/`econ.js`); a lighthouse silhouette, H about 14 |
| Caravan Reef | `4,-6` harbour "Harbour Perra" (2026-12-01: moved off `3,-6`, which was 115 from Perra; `3,-6` stays the rolled sandbar "Spit Marto"), x/z kept | 790, S1 | the Crown and Free Cays boundary (neutral) | sandbar market harbour, awnings, piers (Perra's patron and story stay) | standing (`standing.js`) does not move its prices; an extra rumour on the pier (`news.js`) |
| Gloomhaven Isle | `6,-5` rocky "Rock Fenia", gap 133 | 861, S2 | Crown | cliff harbour round a deep sea cave (it runs in past the middle, 2026-12-02); one buoy pair at its mouth | prices follow the moon (`moon.js litAt` into `trade.js`) |
| The Shimmering Depths | `-11,3` sandbar "Sandy Cay Tamis", gap 150 | 1271, S3 | Reef/Lantern edge | buoyed dive ring round sunk stones, a bare spit | a salvage dive for relics (`chest.js findLook`), **not** a region's gear clue (RULES 32a) |
| The Corpse Light | `-16,-2` rocky "The Sala", gap 276 | 1755, S4 (past the 1650 wall) | Lantern | crooked crag, ruined keep, dead trees, pale mist, the Weeping Rocks | exploration only, no harbour; the existing blight kit (`world.js` dead trees) |
| Dagon's Rest | `19,-3` harbour "Little Tma", gap 260 | 2112, S5 | Drowned | marble harbour with carved fish guardians | Drowned harbours already take no coin; water cannot be filled there (`voyage.js`) |

Triangle legs (centre, measured 2026-12-01 with Caravan Reef on `4,-6`): Saltwrack to Caravan 530, Caravan to Gloomhaven 220, Gloomhaven to Saltwrack 457, so
30-65 s with other islands in between. Each leg crosses the wind differently, so one of them is always a beat.

## 5. Six ships (new hulls; the Merry Gull is not touched)
A new file, `src/islandships.js`, holds one hull per place, built with the same kit and period-wood palette as the raider
crews (`raiders.js LIVERY`, CANON 2026-11-25). Each ship moors at its island's **side jetty**, never the main pier (RULES 24c),
or works a short local loop through `traffic.js`. Natural wood, tar, tanned or faded canvas, iron and brass only.

| Ship | Rig | Hull and sails |
|---|---|---|
| The Tide-Warden | coastal sloop | warm-oiled oak, pine deck, cream and tan canvas |
| The Lantern-Bound | brigantine | dark-stained timber, iron-strapped gunwales, grey-brown canvas |
| The Bathyal Drift | salvage schooner | pitch-black dense timber, deck winches, weighted lines, salt-dark sails |
| The Sun-Bleached Ketch | shallow ketch/lugger | pale teak and driftwood planks, sun-faded canvas, crates on deck |
| The Gallows Hull | barque, half derelict | rot-grey and pitch-black timber, tattered ash-grey sails |
| The Silent Barque | deepwater barque | aged mahogany and oak, tarnished brass, heavy weathered sails |

## 6. Text and canon that need the owner
- **"Shifting tides"** (Saltwrack) and **"the tide turns gentle"** (The Tide-Warden): there are no tides (CANON 2026-11-26). Proposed
  replacement: "the low-water nights" (`calendar.js lowWater`).
- **"Dagon's Rest"** names a real Lovecraft deity. RULES 1 (horror implied, never explained) argues for a plain name; owner's call.
- **"Glowing monoliths" / bioluminescence at the Depths** (S3): CANON 2026-11-23 keeps glow for the deepest, *wrong* dread only.
  Either it is dim and only at night, or the Depths move to S4-S5.
- **"Locals whisper that *it* watches them"**: as written it states the horror. Proposed: show it with no line at all.
- **Saltwrack as "the initial safe haven"**: Tama is home (CANON section 2). Proposed: Saltwrack is the first harbour *outside*
  Home Sound, not a second start.
- All descriptions and lore snippets are drafts. They go through `python3 scripts/story_export.py` (RULES 33), and flavour
  lines use `aside()` (RULES 9a).

## 7. Work split (after the owner's answers)
1. **Islands and lore data** (gameplay plus design): the six places as forced cells in `landmarks.js` (or a new
   `src/namedisles.js`), their looks in `world.js` kits, their rules in the systems named above, and lines in `customs.js`/`lore.js`.
2. **Ships** (design): `src/islandships.js`, and moorings and loops via `traffic.js`. Nothing in `ship.js`'s Gull path changes.
3. **Wiring and checks**: `scripts/spacing_checks.cjs` (section 3), the chart and Ship's book entries, `isle_checks`, smoke, and
   screenshots of each place and ship with `?x=&z=`.
