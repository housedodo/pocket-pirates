# Lead design spec: island sizes, shading, sea, ships and animals

2026-12-22. Asked for by the owner. **Design locked, nothing below is built.** Subagents start when the owner says so.
Measured on seed 1337, 297 islands within 20 cells of home, unless it says otherwise.

## 1. Decision log

| # | Decision | Why |
|---|---|---|
| 1 | **The Ribcage Atoll stays where it is, at radius 45.** | It is at cell 3,7, 848 from home, dread 0.30: the start of the Trade Belt (S2, 0.28 to 0.45). That is already early-to-mid creep and far from S5 (0.82 and up). It is 292 from its nearest neighbour. Its place and part list are the owner's, set today. |
| 2 | **Nothing is added to the atoll, the Bent Palm Cay, the Black Mere or the Drowned Canopy.** | They follow the owner's own images. The all-islands pass had put 518 triangles of stones and grass on the atoll; that is taken out with this spec. |
| 3 | **Sizes change, places do not.** | 109 of 297 islands have a radius of 15 to 20: that is the cookie-cutter feel. RULES 24b forbids adding or moving islands and caps land at +5%. |
| 4 | **Landmarks stay in their dread bands.** | The spread already works: S0 3, S1 10, S2 8, S3 4, S4 2, S5 2 named places and landmarks, from Hollowgreen (0.09) to the Table (1.00). Moving one is a story change. |
| 5 | **The sun lights the world, not a fixed top-left.** | Painted islands already follow the sun. A fixed corner light would contradict the sky. Icons, fish portraits and other flat pictures stay lit from top left. |
| 6 | **Shading is stepped into bands with the 4x4 Bayer dither.** | Today the sun term is smooth. This is the real gap from the brief. |
| 7 | **The wave function is frozen. No Gerstner waves.** | Gerstner moves water sideways. `waveHeight` has a twin on the CPU that every hull, bird and buoy floats on; sideways motion breaks that match. The sea already has two swell trains, chop, sets, a rough-sea blend and a height cap. |
| 8 | **Foam goes in a small texture. Height never does.** | Foam can be wrong by a pixel; height cannot. |
| 9 | **Hull motion is frozen** (`float.js`). | Heave, pitch, roll, bow push, spray and rudder heel exist and were tuned to owner notes. |
| 10 | **No draft from cargo.** | A hull that sits "lower in the water" is a story sign (Vosk, an ending). Only the owner may use it. |
| 11 | **The Eclipse Rift is frozen.** | It belongs to one ending. There is no `eclipse_rift_sheet.png`; the sheet is embedded in `eclipserift_sheet.js`. |

### The brief's dread numbers and the game's
| Brief | Game | Dread | Look |
|---|---|---|---|
| 0 cosy | S0 Home Sound, S1 The Shoals | 0 to 0.28 | warm, saturated |
| (between) | S2 Trade Belt | 0.28 to 0.45 | colour fatigue only |
| 3 cold | S3 The Slack | 0.45 to 0.62 | bone-pale, wet-black foot |
| 4 bruised | S4 The Dim | 0.62 to 0.82 | bruised teal, violet |
| 5 bone | S5 The Lid | 0.82 to 1 | bone on violet-black |

`#ff2a12` only in `eclipserift*.js` and `edgeworld.js`. Horror magenta (`#ff30c8`, `#ff70d0`) not before S4. Flower pinks
(`#e8407a` and kin) are friendly-world colours and are allowed in the bright mood.

### Size tiers
Only rolled jungle, rocky, mangrove, atoll and sandbar islands change: 198 of 297. Harbours, treasure islands, volcanoes,
landmarks, named places and every hand-placed cell are frozen.

| Share | Factor on radius | Reads as |
|---|---|---|
| 18% | 0.5 | sentinel rock, bar awash (radius 4 to 11). Rocky ones keep their full height. |
| 27% | 0.72 | cay |
| 30% | 1 | as now |
| 17% | 1.35 | big island |
| 8% | 1.75, at most 38 | sprawling, Tama's size |

| Radius | 0-5 | 5-10 | 10-15 | 15-20 | 20-25 | 25-30 | 30-35 | 35-40 | 45 |
|---|---|---|---|---|---|---|---|---|---|
| now | 0 | 52 | 54 | 109 | 52 | 16 | 11 | 2 | 1 |
| after | 10 | 53 | 71 | 79 | 41 | 24 | 13 | 5 | 1 |

Simulated: land +1.1%, smallest gap between shores still 37. Distant islets on the horizon come from the small tall rocks; no
islands are added for them.

## 2. Dispatch plan

Files are split so no two running agents share one. Each works in its own worktree on its own branch. **Only one headless
browser runs at a time**, so agents hand over code and the lead runs the checks in turn.

    baseline (E1) --> A sizes  ----+
                      C sea    ----+--> B shading --> D boats, birds --> E2 audit --> owner looks --> main
                      (A and C together)

**Rules in every brief.** Read `CLAUDE.md`, `docs/RULES.md`, `docs/STYLE.md` and this file first. Procedural only: no image or
model files, no new atlas tiles. Nearest-neighbour, no blur, bloom or smooth gradient. New random numbers come from their own
seeded generator. No player-facing text, no HUD, no markers or rings. Touch only the files named. Do not run a browser, push,
or edit `docs/CANON.md`. Hand back: the diff, what you did not do, and anything in the brief the code contradicts.

### E1: baseline
> Read-only. Record at commit HEAD: `scripts/isle_checks.cjs` output; triangles and draw calls at Tama's pier, Port Monay, the
> Ribcage Atoll's notch and open sea in S3; mean CPU time of `Ocean`, `Wake` and `Traffic` updates over 300 frames; stills of
> those four places at noon, dusk, night and dread 0.8. Save as `docs/proposals/lead/baseline.json` and one contact sheet.
> Also count the rolled islands' triangles at `31aa3f6`, to see what the all-islands pass added.
> Accept: rerunning gives the same triangles and draw calls.

### A: island sizes
> Files: new `src/islesize.js`; one call in `src/world.js describeCell`, after the island's kind is final and before its outline
> (`form`). Export `sizeFactor(cx, cz, seed, type)` using the shares and factors in section 1, from `hash2(cx, cz, seed + 7171)`.
> Clamp radius to 4..38. Never call the island's own `rng`. If a grown island would leave under 37 between shores, keep its old
> size; decide this without depending on the order islands load. Skip forced, landmark, named, blighted, harbour, treasure and
> volcano cells, and any cell whose id is written in the source or holds a clue, wreck, race, cave or secret (search for them and
> list them). Rocky islands keep height; jungle height scales by the square root of the factor.
> Budget: a 0.5 island uses fewer triangles than now; a 1.75 island at most 1.6 times. Non-goals: moving, adding, renaming.
> Hand back `docs/proposals/lead/layout.json`: id, name, kind, old and new radius, gap.
> Accept: `isle_checks` passes; same ids and positions; land within +5%; frozen cells identical; an old save loads and its ship
> is not inside an island (push it out if it is).

### B: shading
> Files: `src/painted.js`, material set-up in `src/psx.js`, `src/islandships.js`, `src/traffic.js` and `src/fauna.js` only
> where they create a material. Do three things.
> (1) Step the sun term in `sunlit()` to four bands, 4x4 Bayer dithered on `gl_FragCoord`, using the sea's `bay4`.
> (2) Extend it to hulls, sails, flags and animals. **Baked light turns with a moving model**: rotate the `BAKED` vector by the
> model's (and instance's) rotation before dividing it out, or a ship darkens as she turns. Sails and flags are baked at ambient
> 0.8 to 0.85, not 0.5: pass the right value. A sail seen from behind is lit through, not black.
> (3) Leave out glowing texels, sky, sea, foam, Your Seat's room, dive views, the Edge, the Cistern and the ending scenes.
> Budget: no new draw calls, textures or per-frame CPU work beyond uniforms. Non-goals: real-time shadow maps, new colours.
> Accept: turning a ship through 360 degrees under a fixed sun changes which side is lit and not the mean brightness by more than
> 10%; no shader error in the console; `?painted=0` still shows the old look; the palette search in E2 passes.

### C: sea
> Files: new `src/seafoam.js`; `src/ocean.js` (fragment part only); `src/wake.js`; one update call in `src/main.js`. Build
> section 3. **`waveHeight`, `drawnWaveHeight`, `waveH` and `float.js` must stay byte-identical.** `?foam=0` turns it all off.
> Colours: foam `vec3(0.94, 0.97, 0.96)` as the surf has now, bone at S4 and S5; three steps through `bay4`. No new triangles.
> Non-goals: new waves, hull motion, spray, reefs, the Edge's rim foam.
> Accept: those functions unchanged in the diff; CPU cost under 0.3 ms a frame in the headless run; no visible square edge to the
> foam window; no foam on land, in the Ribcage pool, or in the hut's murk; teleporting clears the window.

### D: boats and birds
> Files: new `src/rowboat.js`; the jetty rowboat block in `src/world.js`; `birdModel` in `src/fauna.js`. Build section 4. Same
> places and sizes as now; collision unchanged. Budgets are in section 4. Colours: the harbour family's trim and `gear.js` oaks for
> boats, today's bird colours for birds; shading comes from B, add no dither of your own.
> Non-goals: ship hulls, sails, other animals, new animals, sounds.
> Accept: silhouettes told apart in black at the distances given; flock counts and behaviour unchanged.

### E2: audit
> Compare with E1. Run in turn: build, `isle_checks`, `npm run smoke`, the E1 stills again, then: a ship through the Ribcage
> notch; along a pier; two ships crossing wakes; a teleport; a storm at dread 0.8; all four hours at Tama. Search the source for
> `#ff2a12` and the two magentas and list any use below its stratum. Report pass or fail per item with the still. Do not fix.
> Any failure sends that agent's branch back; the others are not held up unless they build on it.

## 3. Sea and obstacle spec

**Height: unchanged.** Calm places already have their own terms: `shoreCalm`, `megaCalm`, `holeCalm` (the Edge), `pitCalm`
(the Ribcage pool, 6% of normal height). These are the "dead calm near rifts"; no new ones are needed.

**Shore foam follows the coast.** Today the shader treats every island as a circle, so surf ignores bays and points.
- One 64 x 20 texture: a row per near island (the sea already tracks 20), 64 shore radii round it, rewritten when the list changes.
- In the near-land block only: pick the nearest island as now, then one texture read for its true radius at that angle.
- Swell damping keeps its circles, so the hulls' twin stays right.
- The Ribcage Atoll's inner shore and notch are not in the outline: its pool stays black and foamless.

**The foam window.** 128 x 128 texels, one byte each, 1 unit to a texel, moving with the Gull in whole texels.

| Stamp | Shape | Strength |
|---|---|---|
| Gull's stern | 2 x 2 texels each tick | speed / top speed |
| Other ships within 60 | the same, smaller | half |
| Pier posts, sea stacks, rib feet in the water | ring one texel wide, pulsing with the local swell | 0.3 to 0.6 |
| Hull lying still | thin ring at the waterline | 0.25 |

Ticks 15 times a second; fades over 4 seconds; edge texels are always zero. Drawn in three dithered steps over the sea's
colour. The V wake, bow wave and spray stay as quads (`wake.js`, `spray.js`); the window adds the churned water they leave.

**Dread.** Foam only, shown and never explained.
- S0 to S2: as above.
- S3: foam lingers half as long again.
- S4 and S5: it lingers twice as long and its colour drops to bone.
- Inside a calm place at S3 or deeper: the ring round a still hull closes inward instead of opening.

**Cost limits.** One 16 KB upload at 15 Hz, one 64 x 20 texture, two extra texture reads a pixel near land and one elsewhere,
no draw calls. The headless machine cannot measure a real graphics card: the owner's own frame rate, phone included, is the gate.

## 4. Ships and animals

| Asset | Change | Budget |
|---|---|---|
| The Gull | shading only. Her shape is the owner's. | 0 new triangles |
| Coastal traders and unnamed raiders | shading only | 0 |
| **Jetty rowboat, every harbour** | **new shape**: today it is a plain box with a post in it | 120 triangles |
| **Gull and crow** | **new wings**: two-part, bent at the wrist; the crow's tips fingered | 40 triangles each |
| Pelican, frigatebird, manta | shading only | 0 |
| Fish, fins, jellyfish, fish shadows | frozen: they read as dark shapes, which is right | |
| Six ghost ships, named raiders, the towed boat, the Mark's seven gulls | frozen: story things with their own shader or look | |
| New dockside animals | none | |

    ROWBOAT  now             after (side)                 after (end)
             ________        \_                  _/       \      /
            |________|         \___====___====__/          \_==_/
             a box             sheer rises to the bow,     two strakes, dark inside,
                               two thwarts, a stem         oars laid along them

    GULL     now  \__o__/    after   _/\_o_/\_       CROW   after   ,/\_o_/\,
             flat wings              wrist bend             fingered tips, wedge tail

- Rowboat: 3.6 long, 1.6 across, lofted hull as `gear.js buildBoat` does it, in the harbour family's trim colour. It keeps its berth.
- Wings: inner and outer part, the outer lagging the inner by a quarter beat; gliding holds a shallow M. Told apart in black at 60.
- Water contact: moored boats get the foam window's still-hull ring. Nothing new floats.
- Inspect: a strip per asset, old above new, at eight headings, plus a black silhouette row, in `docs/proposals/lead/`.

## 5. Files and rollback

| Agent | New | Changed |
|---|---|---|
| A | `islesize.js`, `lead/layout.json` | `world.js` (one call) |
| B | | `painted.js`, `psx.js`, material lines in `traffic.js`, `islandships.js`, `fauna.js` |
| C | `seafoam.js` | `ocean.js` (fragment), `wake.js`, `main.js` (one call) |
| D | `rowboat.js` | `world.js` (one block), `fauna.js` (`birdModel`) |
| E | `lead/baseline.json`, sheets | |

**Frozen:** `float.js`, the wave functions, `ribcage.js`, `eclipserift.js`, `eclipserift_sheet.js`, `systems/edge*.js`,
`ghostships.js`, `systems/raiders.js`, `systems/megaliths.js`, `namedisles.js`, `landmarks.js`, `palette.js`, all text, all audio.

**Rollback:** one merge commit per agent, so `git revert -m 1 <merge>` takes out one part. Revert in reverse order: D, B, C, A.
Switches for comparing without a revert (dev only): `?painted=0`, `?foam=0`, `?sizes=0`. Before A merges, tag the commit
`before-sizes`: sizes are the one part that changes the map in existing saves.

**Known before starting:** `isle_checks` passes, but rolled islands average 2,000 to 4,800 triangles against the 2,000 in
`ART_SPEC.md`. How much of that the painted pass added is not measured: E1 also counts them at `31aa3f6`, the commit before it.
