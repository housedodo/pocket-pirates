# code-architect lane report, 2026-12-15

Baseline 304f325. Branch lane/code-architect. Not pushed.

## Module audit (my files)

| file | lines | what it does | coupling |
|---|---|---|---|
| src/world.js | 2226 -> 1909 | seed -> cell descriptors, terrain mesh, houses, villagers, lighthouses, island decor, Island and World classes | imported by about everything; owns module state (CUR_KIT, PAINT, DSTYLE, HUT_SHOWN, CUR_WORLD, TAMA_GATE) which makes terrain/decor hard to split without a refactor |
| src/logbook.js | 753 | log UI | not touched |
| src/ui/harbour.js | 590 | harbour panels | not touched; many exports only used inside |
| src/studio.js | 439 | dev studio | not touched |
| src/chartstyles.js | 354 | chart look | not touched |
| src/villagestyles.js | 421 | village styles | not touched |
| src/layers.js, sky.js, abyss.js | 429 / 454 / 460 | harbour layers, sky, abyss | not touched |
| src/namedisles.js | 514 -> 511 | six named places | two dead exports removed |

Still-oversized in world.js: `decorate` (about 320 lines, 1581-1905 before the moves), `houseKind` (about 130), `Island` class (170), terrain block (shoreR, terrainHeight, faceColor, buildTerrain, palm, about 190 lines). These read the mutable module state, so moving them is not a pure move; left alone on purpose. The lighthouse builders (heskLight, lighthouse, abyssForms, deadTree, hasLighthouse) were not touched, as instructed.

## Changes (one commit each; revert newest first)

1. 9f1ec5b + a0d6b69 (fix-up of the first, revert both together): new `src/worldprops.js` (118 lines): barrel, crateBox, ropeCoil, fishRack, washing, fence, beachedBoat, driftwood, shell, fern, flowers, stump, fallenLog, mossRock, BUNT, flagLine, floatLantern, boatAt, bigSmoke, shipSil, plus pickCol and SHIRTS (the props call them). world.js imports them. Pure move.
2. 81e6b98: new `src/tamapolish.js` (215 lines): Tama's garden-harbour finish (TAMA_LOOK, TAMA_FIN, TAMA_GROUND, finCol, doorFrame, awning, finishHouse, lampPost, hibiscus, tuft, bloomTree, picketFence, tamaPolish). Two non-move edits needed to avoid a circular import: `FIN` (was a `let` in world.js) now lives in tamapolish.js with `setFin()`, and world.js passes `terrainHeight, palm, shoreR` on the `S` object given to `tamaPolish`. Depends on commit 1 (imports worldprops.js).
3. (this branch tip before the report) namedisles.js: removed `NAMED_BY_KEY` and `NAMED_ISLES` (zero readers anywhere in src, scripts or the html builds; docs/DESIGN.md only mentions them).

world.js: 2226 -> 1909 (-317). New files +333. Net +13 lines overall (a split, not a shrink).

## Verification

- `npx vite build` passed before every commit.
- Node-side generation check (/tmp/chk.mjs, with a stub window/document; the module graph loads under node once stubbed): for seed 1337, cells -6..6 squared, md5 of every `describeCell` result and md5 of every vertex attribute of every `new Island(d)` (27 islands, including Tama at 0,-1, which runs tamaPolish). Baseline (git archive of 304f325) and branch tip give identical hashes: describeCell 9bddb9bb..., geometry 1bce5f43.... This check caught one real bug mid-way (FLORA not imported in tamapolish.js), fixed before the commit.
- Not verified: anything at runtime in a browser (no Playwright by instruction); World class streaming, Tama's lamps/animations, or the dark-mood branches (the check builds at default dread only). Island geometry only; `extra`/anim lists not hashed.

## Dead code (listed, not deleted outside my files). Evidence: token search of src, scripts, html, json; counts equal the definition only.

Zero references: SYNTH_EXTRA_LOOPS, SYNTH_EXTRA_SHOTS (synth.js); fishById (fishing.js); FACE_IDS (faces.js); SPEAKER_IDS (greetings.js); FISH_ART_IDS (fishart.js); DREAD_RANGE (palette.js); passesSea (systems/passes.js); towState, diveState, siteOut (systems/gearplay.js); harbourOverride (systems/harbours.js); patronDone (systems/patrons.js); handsHint (systems/hands.js); seacraftInfo, seacraftCue (systems/seacraft.js); latticeAt (systems/deepforms.js); uncannyInfo, uncannyCue (systems/uncanny.js); roadBuoyCount (systems/charter.js); PER_LEVEL (systems/standing.js). Caveat: a name could be reached by string in a build not scanned; none found.

Exported but used only inside their own file (could lose `export`, about 250 names): the full scan listed them; in my files: abyss.js corrupt; world.js plannedHarbours, VSCALE, villagePhase, darkStyle; ui/harbour.js upCost, UP_MUL, SHORT_MIN, shortOf, acceptCommission, REST_LINES, REST_DARK, restAtTavern, passengerAt, tutorialMarks, addCompanion, postBadges, greetText; chartstyles.js UI_FONT, FONTS, SPR; villagestyles.js STYLE_IDS; studio.js SITUATIONS; logbook.js WATER_NAMES. Left as is: harmless, and a window.__game or dev tool might want them.

Files nothing imports: none (every src file is imported somewhere other than main.js).

## Duplication

- `hsh` (world.js) and `hashXZ` (tamapolish.js) are the same hash, both also equal in effect to a third inline copy elsewhere; could share one util. Not merged: float-identical but touches call order risk nil; deferred.
- The `ids from describeCell` family palettes (WALLS, ROOFS, TERRACOTTA...) partially duplicate housefamilies.js palettes.
- `shipSil`/`boatAt` (worldprops.js) vs ship silhouettes in islandships.js: same idea, different shapes.

## Rollback

`git revert` newest first: namedisles commit, then 81e6b98, then a0d6b69, then 9f1ec5b. Reverting 81e6b98 without the others is fine; reverting the worldprops commits requires 81e6b98 reverted first.

## Risks

- tamapolish.js reads `FIN` as a live ES binding; world.js must keep using `setFin`, never assign it.
- Any new code in world.js that uses the moved helpers must import from worldprops.js/tamapolish.js (re-exports were not needed: none of the moved names were exported before).
- Tama only: the headless run should open Tama (0,-1) once.

## Proposed docs lines

PROGRESS.md: "2026-12-15 code-architect: world.js split: builder props to worldprops.js, Tama's finish to tamapolish.js (world.js 2226 -> 1909). Same seed-1337 generation hashes before and after."

Code map (ARCHITECTURE_AND_LORE_GUIDE.md): "worldprops.js: small builder props (barrel, crate, fence, bunting, boats, smoke) and pickCol/SHIRTS; tamapolish.js: Tama's garden-harbour finish (FIN via setFin; takes terrainHeight, palm, shoreR on S)."
