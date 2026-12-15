# art-scale audit, 2026-12-15 (lane art-scale, branch lane/art-scale)

Standard: 1 unit = 1.3 m (CANON 2026-12-10). All numbers read from code; nothing was run in a browser.
Wave figures were computed by calling `waveHeight()` (src/ocean.js:60) in node over 400 s x 3 km.

## Scale table
| Object | Units | Metres | Real reference | Verdict |
|---|---|---|---|---|
| Villager with hat | 1.28 (VSCALE 0.74, world.js:448) | 1.66 | adult 1.7 | ok |
| Door, chattel/gable/tavern | 1.4-1.45 x 0.5-0.6 | 1.8-1.9 x 0.7-0.8 | 2.0 x 0.8 | ok |
| Door, church | 1.68-1.8 | 2.2-2.3 | 2.5+ | ok |
| Door, stilt (before) | 1.2 | 1.56 | lower than the villager's hat | outlier, fixed (fe36ab4): 1.4 |
| Chattel wall / ridge | 1.55 + 0.32 base / +1.05 | 2.4 / 3.7 | Barbados chattel 2.4 / 4 | ok |
| Gable house low / tall | 1.9 / 2.9 | 2.5 / 3.8 (storey 1.6 m) | Willemstad 2 storeys 6-8 m | low; "toy-like" accepted |
| Bermuda wall | 1.45 (door 1.35) | 1.9 | real eaves 2.4-2.7 | squat, door 93% of wall; plan only |
| Stilt hut wall (before/after) | 1.35 / 1.55 | 1.75 / 2.0 | | fixed with its door |
| Hesk keeper's house | 2.1x2.3, wall 1.75, ridge +1.15 | 2.7x3.0 m, wall 2.3 | small cottage | ok (owner: "smaller") |
| Hesk range wall | 1.25 | 1.6 | shorter than Hesper (1.28 u) | low on purpose (owner 2026-11-27, "low and narrow"); plan only |
| Hesk shed wall (before/after) | 1.05 / 1.45 | 1.4 / 1.9 | | outlier (below a door), fixed (c58d46e) |
| Lighthouses (to finial), tall=1 | film 14.3, slim 12.0, classic 12.05, brick 10.95, iron 10.9, squat 9.85, pagoda 8.45 | 18.6, 15.6, 15.7, 14.2, 14.2, 12.8, 11.0 | real 20-50 m | CANON "about 1.5 masts (12)": slim/classic exact, film 1.8, pagoda 1.07 masts. Spread accepted; pagoda barely clears the Gull's masthead (7.9), see plans |
| Film tower base | r 1.7 (dia 3.4), 11 high | 4.4 dia x 14 | Eilean Mor ~8 m x 23 m | slender enough, ok |
| Gull | 6.9 long, 2.8 wide, mast 7.9 (STYLE.md) | 9 x 3.6, mast 10.3 | pirate sloop 18-25 m | approved, compressed; report only (ship.js not mine) |
| Island ships (hull L x scale) | tidewarden 7.8, sunketch 8.2, bathyal 9.5, lanternbound 10.1, gallows 13.4, silent barque 14.8 | 10-19 m | brig 25, galleon 40+ | ratios to the Gull 1.1-2.1x; real sloop:galleon ~2.2x. ok |
| Island ship mast / hull length | 0.63-0.72 (Gull: 1.14) | | real 0.9-1.0 | **mismatch**: the island ships' rigs are low against their hulls; barque mast ~9.5 u is only 1.2x the Gull's 7.9 at 2.1x the length. Plan only (per-ship hand numbers) |
| Traffic KINDS scale | fisher 0.75, schooner 0.95, merchant 1.1, galleon 1.3 | | | consistent with the above |
| Rowing boat | 1.4 x 3.2 | 1.8 x 4.2 m | dinghy 3-4 m | ok |
| Palm (world.js palm) | 5 x 0.95 = 4.75 | 6.2 m | coconut 15-25 m | short by 3x; taller than any house (ridge 3.7). Reads as palm beside a cottage; keep |
| Royal palm / fan palm / coconut clump | 7.5 / 3.6+ / 1.8-4.0 | 9.8 / 4.7 / 2.3-5.2 | 20 / 10 / 15 | royal vs fan ratio fine |
| Kadushi / agave stalk / banana | 3.4 / 4.4 / 2.2-3.0 | 4.4 / 5.7 / 2.9-3.9 | 3-6 / 6-9 / 3-7 | ok |
| Island radius / height | sandbar 6-11 r, 0.9 h; jungle 15-23 r, 5.5-9 h; rocky 11-17 r, 8-13 h; harbour 22-27 r, 1.15 h; volcano r 30-36, h 18-24 | jungle r 20-30 m, h 7-12 m; volcano 31 m high on r 43 m | | compressed on purpose (RULES 24b, CANON 2026-12-10); rocky is steeper than 45 deg at the rim, which is the intent |

## Sea waves (src/ocean.js; the Gull's float in float.js not touched)
Swell terms: wavenumbers 0.30/0.25/0.8 rad/unit (wavelength 21, 25, 8 u = 27, 33, 10 m), rollers 0.2-0.5 rad/u (31-12 u = 40-16 m), sets/long swell 0.13 (48 u = 62 m). Amplitude multiplier: seaScale 0.35 near land, 3.05 in open sea (OPEN_SEA 2.0), SWELL_CAP 9 u soft cap, times stage.wave (weather, wind, dread).
Computed (open sea, rms x 4 as Hs): calm amp 0.6 Hs 2.0 m; fair amp 1.0 Hs 3.3 m (crest to trough max 9 m); rough 1.0 Hs 4.8 m; storm (rough 1, amp 2.3) Hs 10 m, max crest-trough about 20 m. Near land, amp 0.6-1.0: Hs 1.8-2.9 m.
Real: Caribbean trades Hs 1-2.5 m, wavelength 50-80 m, period 5-7 s; a gale Hs 4-6 m; a hurricane Hs 10-14 m, wavelength 150-250 m.
Verdict: a fair day is about 1.3-2x too tall and 2-3x too short in wavelength (steepness H/L about 0.12, the breaking limit is 0.14; hurricane look at about 0.2). That is the stylised, readable choice, and swell is also tuned for a hull 9 m long, so the Gull rides as a small boat in a real sea of that size. Storm Hs 10 m is a hurricane, a plausible dread peak. The one drawn number worth watching is calm weather: amp 0.6 at 2 m Hs is a moderate sea, not a "calm". Not changed (ocean.js is not in my list and the look is approved).

## Visual consistency findings
- Hesk "film" lighthouse uses TILE.rope for the gallery railing (world.js:~917) while 'slim'/'classic' use TILE.planks for the gallery; harmless, reads as a dark band at PS1 resolution.
- Lighthouse kinds differ widely in lantern-room/cap style, but each ends with a lamp() call at 0.3-0.65 above the gallery; consistent beam origin.
- Hesk range (low 1.25 u) and keeper's house are drawn from `TILE.planks`/`TILE.wall` with a darker bottom colour (4th arg '#5a5650'), the same grime trick as the other harbours: consistent.
- Island ships use `b.doubleSided = true` and fit() to compensate atlas averages; houses use plain palette colours on TILE.white. No lighting divergence found in code; I did not inspect shader files (psx.js) in depth, so lighting consistency is unverified.
- Palette check: family palettes (housefamilies.js:19-24) are within STYLE.md pastel/painted ranges; classical (Drowned) is the only desaturated one, on purpose.

## Changes
| Commit | Change | Before -> after | Why |
|---|---|---|---|
| c58d46e | world.js heskLight shed wall | 1.05 -> 1.45 (gable follows) | lower than a 1.4 door and than Hesper (1.28) |
| fe36ab4 | housefamilies.js stilt(): door and wall | door 1.2 -> 1.4, wall 1.35 -> 1.55 | door was lower than a villager's hat |
Both are one-constant changes, build passes. Rollback: `git revert c58d46e` / `git revert fe36ab4`.

## Plans (not changed)
1. Island-ship masts: raise by about 1.3x (per-ship `mast(b,...,h)` numbers at islandships.js:163,186,213,247,270,297 and the matching sail/yard/jib heights) so the rig:hull ratio is nearer the Gull's. Needs sail and flag heights changed with them and a shot of each ship; kept out as it is a model change.
2. Pagoda lighthouse (8.45 u, 1.07 masts): tall=1.0 -> 1.4 at the call sites, or a taller third tier, to meet "about 1.5 masts". Touches the approved spread, so owner call.
3. Bermuda wall 1.45 -> 1.7 (door 1.35 then has a header); flatters real proportions, changes the roof stack height (roof steps use h). Low priority.
4. Hesk range wall 1.25 vs Hesper at 1.28: only if the owner no longer wants it "low".
5. Waves: if realism is ever wanted, double the wavelength (scale all wavenumbers 0.5) and trim OPEN_SEA; this changes every ship's float and the look of the whole sea, so not a lane-local fix; PR 20 also touches the wake.
6. Trees: the world.js palm (6.2 m) is 3x short of a coconut palm; STYLE.md says toy-like is fine. No change.

## Shots wanted (lead runs these)
Base flags: `?autostart=1&fresh=1&shot=1&nomate=1`
1. Hesk Light with shed and the Gull beside: `&x=-1400&z=-225&time=0.4`, then `__game` teleport/camera as usual; check shed vs range wall vs keeper's house.
2. A stilt-family harbour (Reef region): find with `?houses=stilt` (not full game) or sail to a Reef harbour; look at doors vs villagers on the deck.
3. A harbour street per family (chattel Tama `x=0&z=-100`, gable, bermuda).
4. Lighthouse line-up beside the Gull: slim (landmarks.js:437), brick (landmarks.js:212), pagoda, film.
5. Storm sea: `&dread=0.8&time=0.5` plus `__game` weather storm if available; and a calm sea at the same spot for the wave compare.
6. Island ships beside the Gull: silent barque and gallows (landmark islands) at 40 units.

## Proposed doc lines (not edited)
- PROGRESS.md: "2026-12-15 art-scale audit: Hesk shed wall 1.45, stilt door 1.4 / wall 1.55; island-ship rigs low against their hulls (plan), wave heights/lengths tabulated in audit-logs/2026-12-15/art-scale/REPORT.md."
- STYLE.md Scale paragraph: add "stilt door 1.4, wall 1.55; sea: fair-day Hs about 3 m, storm Hs about 10 m, wavelength 25-60 m (stylised, short and tall)."
