# Art, atmosphere and implied horror: audit and redesign, 2026-12-15

Owner's brief: audit the art, lighting and atmosphere; elevate grounded maritime weathering; add deniable, wordless wrongness
("birds circling but never landing", "distant lanterns that extinguish when approached", "identical ruined cairns aligned toward an
empty patch of sea", "abandoned gear left mid-task"). Before/after pictures: `art_and_implied_horror_redesign/` beside this file.

## 0. Baseline and method
- Baseline `59f2ae0` (main after PR 22), clean tree. Every change is its own commit; see section 5 to revert any one.
- Read first: CANON, RULES, AREAS, STYLE (via the `hoist-artstyle` skill), the two earlier audits from today
  (`style_and_realism_audit.md`, `2026-12-15/LEAD_REPORT.md`). Their open proposals are **not redone here** (section 1.4).
- Pictures: headless Chromium on swiftshader at 960x600, fixed cameras (`rt.camOverride`), weather forced clear, dread forced per shot,
  seed 1337. The same camera before and after for every pair except the new props (labelled NEW).
- **Verified:** `npx vite build` at every commit; `npm run smoke` passed (201 s, no console errors) after the five feature commits, and
  again at the tip (section 5); `scripts/isle_checks.cjs` (see 1.3); the lamp's on/off logic by state (on at 170, off at 22, on again at 190).
  **Not verified:** a real GPU, motion and feel at real speed (headless runs at about a tenth: RULES 40), the gulls' circling in motion.

## 1. Art and style audit (findings)

### 1.1 Fixed
| # | Finding | Where | Fix |
|---|---|---|---|
| A1 | **Merge markers committed in CANON** section 3 (`<<<<<<< HEAD` ... `>>>>>>> origin/main`): the canon page, which wins over every doc, had two versions of the slow burn row and the Edge row only on one side | `docs/CANON.md:144-150` (before) | `65d63e9`: both rows kept, main's wording of the slow burn, the 2026-12-15 row kept |
| A2 | **The waterline is a ruled line that ignores the sea.** Since tides were removed, `uTide` is `waterAt()` = 0.5 on every ordinary night, so the wet band is a fixed 0.69 above still water on every shore in any weather; its top is a perfect horizontal; no weed, no barnacles, no salt. Under a 2 m swell the band sat below the wave tops: piles and rocks looked dry where the sea was breaking on them | `src/psx.js:114-131`, `src/main.js:1567` | `f821893`: wet band + 0.22 x swell, ragged top, weed hem on stone and timber only, salt bloom above |
| A3 | **Abandoned islands show what was wrecked, never what was interrupted.** The abandoned style (lean-to fallen in, holed boat, rags, a heap of net) reads as storm damage. Nothing says the people stopped in the middle of something | `src/world.js:721-731` (before) | `5e23d72`, `34f3e69` |
| A4 | **A small lamp is invisible past about 100.** A 0.3 glow box is under one pixel at 170 (no warm pixel found in the frame); far lights past 150 are also dimmed to 0.55 while the ship's lamp burns. Ships' lanterns read only because of their halo | `src/systems/farlights.js`, `src/regions.js:61-63`, `src/traffic.js:43` | the new lamp carries a halo; rule written into STYLE |

### 1.2 Checked, kept (with reasons)
| # | Observation | Where | Verdict |
|---|---|---|---|
| K1 | Tall black posts on abandoned islands read like the deepest style's monoliths | `isleforms.js:116 bandSpire` (the stratum's stone), palm trunks via `builder.js:13 darken`, `:68` | The posts are the Dim/Slack band's stone spires (by design, CANON 2026-11-15). I tried bleaching dead trunks (`builder.darkOver`): the bark tile keeps them dark brown either way, difference marginal; **dropped**, not committed |
| K2 | The Colonnade dominates the horizon over the picked islands west of it | `systems/megaliths.js` | Owner's monumental place, exception to the rules; the focal hierarchy there is intended |
| K3 | Crows pass the camera very large (span about 3 units at scale 1.25, 1.7 for watchers) | `fauna.js:286` | Reads as birds close to the lens; not changed |
| K4 | Night view: islands past about 150 are not seen at all; only lights carry | `farlights.js`, fog | By design (RULES 24d); any new night landmark must be a light with a halo |
| K5 | HUD | `index.html`, `ui/hud.js` | Owner settled the banner exception today (RULES 16); nothing added to the HUD here; every new thing is wordless |

### 1.3 Pre-existing check failure (not caused here)
`node scripts/isle_checks.cjs`: **FAIL "the new forms" triangle budget** at baseline too (max 4736 triangles vs budget 2000; the old isles
reach 4485). After this work: 4986 vs 4735 (the dark-mood props add about 250 to the largest dark island, the same on both sides of the
check). The other three checks pass (same islands in the same cells; land -4.0%; region mixes). Left for the owner: the budget or the check.

### 1.4 Carried from today's earlier audits, still open (not repeated here)
High-dread sea and sky as one veil with no horizon line (`ocean.js` far-sea mix); night at dread 0 jumps blue against dread 0.5
(`NIGHT_TINT`); a higher noon sun at low dread (`daynight.js`); wind sway for palms and smoke (`uSway`); contact shadows; shore wash
following the swell. See `style_and_realism_audit.md` section 3.

## 2. Visual and atmosphere bible (concise, applied)
- **Palette:** cosy saturated warmth near home; warm colours drain first with dread (the slow burn), then milky middle distance, then
  bruised teal and violet-black. New props use the world's own browns and greys; nothing new glows except the one lamp (warm `#ffd890`,
  the friendly-world colour), and only on islands still in the bright mood.
- **Fog and light:** unchanged curves (`palette.js` strata, `daynight.js`); a new light must carry a halo (two crossed diamonds, faint
  outside, `mats.glow`) or it vanishes past about 100.
- **Weathering standard:** every grimed surface that meets the sea shows three bands: weed hem (0 to 0.34 above it, grey stone and
  timber only), wet band (to 0.69 + 0.22 x swell, ragged top), salt bloom (sparse, 0.15 to 0.7 above the wet). Hulls keep their own
  steady waterline; sand and bright faces stay clean.
- **Silhouette hierarchy:** far: monumental places and lighthouses; middle: island mass, spires, palms; near: props at a person's scale.
  The new things are near-scale only (cairns 1.6 tall, the frame 1.8, the lamp post 2.4, gulls 3 across): they are found, never seen from afar,
  except the lamp at night, which is the point.
- **Implied horror rules kept:** one ordinary reading first; no text, numerals, eyes or figures on models; no sound added (RULES 25);
  nothing marked on the chart or logged (RULES 11, 23a); no story flag (none of it is a beat: RULES 8 is not touched).

## 3. Implied horror: what was added and why each works without text
| Thing | Where | Ordinary reading | The second look |
|---|---|---|---|
| **Work left in the middle** | abandoned islands (`world.js darkRuins`): a net half mended on its frame, the needle in it, the stool pushed back; a cold fire with the pot still hanging and a bowl set down | a fisher called away | everywhere it is the same moment: people stopped, they did not leave. Nobody took the pot |
| **The cairn rows** | every picked island that is not a harbour: three identical cairns down to the shore, the seaward one capped with a long flat stone along the row | landing marks, a fisher's line | from any island in the deep the row points the same way; near the Mark rows on neighbouring islands converge on open water with nothing there |
| **The Mark and its gulls** | (-1594, -427), open sea in the Dim's west (`systems/mark.js`, `markbirds.js`) | gulls over a shoal | out here the gulls gave way to crows long ago; these are pale gulls, they never dive, never land, never leave, make no sound; one circles the other way |
| **The lamp on a lonely shore** | about one quiet island in three in the Trade Belt and the Slack (16 of 51 on seed 1337), bright mood only, night only | someone's camp lamp, blown out | it is always out by the time you arrive (45 off the shore); sail away and it is lit again behind you (140). Nobody is ever there |

Already in the game and **not duplicated** (the brief's other examples): mirror-calm water (the Floor, the Slack), steps and a doorway too
tall (the Treads), something that is nearer when you look away (the Lattice), bigger inside than out (the Cistern), tally scratches (the
Lintel), half-submerged foundations and statues (the Drowned's marble in the shallows), a gate that is suddenly open (Tama's water stair).
**Not built, and why:** docks facing open deep water (a second pier on a rolled island clashes with RULES 24h and the harbours' layout;
better proposed to the owner as a hand-made place); fish avoiding a trench (no visible fish layer to subtract from at the surface: it
would need sealife work, and an invisible absence cannot be noticed: RULES 28's spirit); structures that grow between visits (the Lattice
already owns that trick; a second would cheapen it).

## 4. Applied changes (files)
| Commit | Change | Files |
|---|---|---|
| `65d63e9` | CANON merge markers resolved | `docs/CANON.md` |
| `f821893` | Weathered waterline | `src/psx.js` |
| `5e23d72` | Work left mid-task (net frame, stool, cold fire, pot, bowl) | `src/world.js` |
| `8786d5b` | Cairn rows towards the Mark | `src/world.js`, `src/systems/mark.js` (new) |
| `0ceecc7` | The gulls over the Mark | `src/systems/markbirds.js` (new), `src/main.js` (one import, one call) |
| `51304a7` | The lamp on a lonely shore | `src/world.js` |
| `34f3e69` | The net drawn as cord (the rope tile read as a slatted screen) | `src/world.js` |
| docs commit | STYLE, PROGRESS, CANON row, AREAS, DESIGN, this log and its pictures | `docs/*`, `audit-logs/*` |

Measurements: waterline band before 0.69 fixed; after 0.69 + 0.22 x swell (about 0.85 to 0.95 on a fair day) with a ragged top of ±0.14.
Dark-mood props per island: about +250 triangles at most (isle_checks). The gulls: 7 x 3 meshes, drawn only within 700 of the Mark.
The lamp: 6 boxes by day, 2 boxes and 4 halo quads at night. No player text changed, so `story_export.py` was not needed.

## 5. Rollback guide
Each change is one commit and touches nothing the others depend on, except: **revert `0ceecc7` (gulls) before or with `8786d5b`
(cairns)** if you remove the Mark entirely, because `markbirds.js` imports `systems/mark.js`; and `34f3e69` sits on top of `5e23d72`.
| To undo | Command |
|---|---|
| The waterline | `git revert f821893` |
| Work left mid-task | `git revert 34f3e69 5e23d72` |
| The cairn rows only (keep the gulls) | revert `8786d5b`, then restore `src/systems/mark.js` from it: `git revert --no-commit 8786d5b && git checkout 8786d5b -- src/systems/mark.js && git commit` |
| The gulls only | `git revert 0ceecc7` |
| The whole Mark | `git revert 0ceecc7 8786d5b` |
| The lamp | `git revert 51304a7` |
| The CANON merge fix | `git revert 65d63e9` (it would bring the markers back; not advised) |
| Everything here | `git revert` the commits above newest first, or reset the branch to `59f2ae0` |
After any revert: `npx vite build`, `npm run smoke`, and take the docs rows out (STYLE "Weathering and quiet wrongness", the PROGRESS
section, the CANON row of 2026-12-15 "Implied horror in the scenery", the AREAS and DESIGN rows).

## 6. Seen from the ship: five follow-ups (2026-12-15)
The owner asked whether the world felt more alive, and whether the horror could be seen when it was meant to be. Checked from the
game's own ship camera (no override, `playcam`): only the lamp read. The gulls flew above the frame, the cairn rows were
too small and grey to read as a row, the gear stood inland at random angles. Not more alive, only more lived-in. Five fixes, each one commit:

| Commit | Change | Files | Checked from the ship |
|---|---|---|---|
| `872cdbc` | Gulls lower (5 to 8.5), fauna's watcher size, a dark chevron shadow each on the water along the sun (day only, unfogged, fading 140 to 260 off) | `src/systems/markbirds.js` | gulls and shadows read at 30 off (`6_mark_gulls_shipcam_30.png`); at 60 the gulls read, the shadows faintly |
| `e779e1f` | Cairns: four of seven pale stones (about 3.3 tall), from 6.5 inland to the waterline; the last awash, capped with a long stone pointing out to sea | `src/world.js` | the row reads from the side at 30 (`7_cairns_tall_awash_side.png`, `7_cairns_shipcam_30.png`); from straight down the bearing it foreshortens |
| `67149e2` | Net frame and cold fire at the top of the beach, square to the water, the stool on the land side | `src/world.js` | face on from low on the water (`8_gear_beach_top_from_sea.png`); small from the high ship camera at 12 to 22 off |
| `9602f33` | The lamp goes out once and is never lit again (`state.story.lampsOut`, RULES 8); only after it has been seen lit from more than 60 off | `src/world.js`, `src/core/state.js`, `src/main.js` (one line) | state: lit at 170 and 70, out at 22, still out at 190, flag saved; night falling with the ship close never lights it |
| `c928625` | Palm fronds sway with the wind (`Builder.sway`, the atlas repeats, `psx.js` sway on `mats.props`) | `src/builder.js`, `src/textures.js`, `src/psx.js`, `src/world.js`, `src/flora.js` | two-frame diff on Tama: the fronds move, nothing else in the props does |
| `9cf8abd` | Tavern smoke: six live puffs rising, bending downwind, shrinking away (evening six, dawn four) | `src/world.js` | two frames at dusk on the nearest harbour (`9_tavern_smoke_puffs.png`) |
| `9b08c66` | Shore foam: its own material (same colour), a bright band travelling along the wind, whiter in a heavy sea | `src/psx.js`, `src/world.js` | two-frame diff on Tama: the collar changes, spouts and splashes untouched |

`npm run smoke` passed after all of them (201 s, no console errors). Not verified: motion at real speed on a real GPU (sway strength,
smoke pace and foam beat are judged from stills and diffs); how far off the gull shadows read on a bright day in other water.

### Rollback (follow-ups)
Each is one commit. `872cdbc` sits on `0ceecc7`, `e779e1f` on `8786d5b`, `67149e2` on `34f3e69`, `9602f33` on `51304a7`: revert the
follow-up first to go back to the first version, or both to remove the thing. `c928625`, `9cf8abd` and `9b08c66` stand alone.
| To undo | Command |
|---|---|
| Gulls back high, no shadows | `git revert 872cdbc` |
| Cairns back to three, short, inland | `git revert e779e1f` |
| Gear back inland | `git revert 67149e2` |
| Lamp relights again at 140 | `git revert 9602f33` (the `lampsOut` key left in old saves is harmless) |
| Fronds still | `git revert c928625` |
| Smoke back to a still stack | `git revert 9cf8abd` |
| Foam back to the sea foam's single beat | `git revert 9b08c66` |
After any revert: `npx vite build`, `npm run smoke`, and correct the STYLE, PROGRESS, CANON and DESIGN lines of 2026-12-15.
