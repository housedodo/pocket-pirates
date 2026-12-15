# Lead Report: full audit and expansion, 2026-12-15

Branch `claude/project-thread-qybngl`, based on main `bb8b822`. Six Sonnet lanes ran in parallel in separate git worktrees
(one branch each, strict file ownership), then the lead merged each lane as **its own merge commit** and added two lead commits.
Nothing is on main. Each lane's full log sits beside this file (`gameplay-qa/`, `code-architect/`, `art-scale/`,
`wildlife-events/`, `tower-places/`, `research-cleanup/`); the baseline is `BASELINE.md`.

## Verification

| Check | Result |
|---|---|
| `npx vite build` | passes at every lane commit (lane-run) and at the tip (lead) |
| `npm run smoke` (full game) | **passed** at the tip, 173 s, no console errors |
| Seed 1337 world identical after the world.js split | node-side md5 of every `describeCell` and every island's geometry, 27 islands incl. Tama: identical before/after (code-architect) |
| 14 headless scenes (`?dev=1`, dread/time flags, each new beat/omen/creature forced through its dev hook) | all ran with **no console errors**; pictures in project files `lead-audit/shots/` |
| Look, feel, pacing, sound | **not verified**: headless runs at about a tenth of real speed and swiftshader. The omen "Gull afar", the hung gulls and the creatures did not land clearly in frame; they need a look in a real browser |

## Decisions made (lead) and why

1. **The "tower bigger on the inside" is the Cistern** (`systems/deepforms.js`, CANON 2026-12-10 "bigger inside than out"), and the
   **"4 new locations" are the four monumental places** (Still Water, Colonnade, Treads, Lintel; `megaliths.js`). The code agreed.
2. **One branch with one merge per lane** instead of six PRs: the session may push only to this branch; `git revert -m 1 <merge>`
   takes a whole lane out cleanly, and every lane commit can also be reverted alone.
3. **Fixed three "swallowed by a comment" bugs** (code that sat after `//` on the same line): Guild relight never paid or recorded
   (`interact.js`), named raider crews never got their 1.4x hull (`raiders.js`, a balance change but plainly the intent), lighthouse
   beam dust never moved (`main.js`). A repo-wide scan found no others.
4. **Frame loop survives a thrown error** (`main.js frame`: `requestAnimationFrame` asked first). One error used to freeze the game
   for good. Smallest possible diff, chosen over a try/catch so it barely touches PR 20's file.
5. **Sell button shows the true payout** (`ui/harbour.js` + new `trade.js sellQuote`): it showed price × crates, ignoring the
   per-crate price drop and the charter bonus.
6. **Weekly price drift seeded by a name hash**, not name length (home, free and reef drifted together). Prices shift once for old saves.
7. **Charter master can no longer be lost** by a save in the 6.5 s gap after the fourth charter.
8. **Reef code quarantined, not deleted**: the dawn rebuild of every Reef island ran with reefs off. The owner said reefs are off
   "for now, a more elaborate solution later" (PROGRESS 2026-11-26), so deletion (research R1) is rejected.
9. **Scale: only two clear outliers fixed**, nothing that contradicts the approved 2026-12-10 numbers: Hesk Light's shed wall
   1.05 → 1.45 (it was lower than a door and than Hesper) and the stilt house door 1.2 → 1.4 (lower than a villager's hat).
10. **Waves kept stylised** (fair-day Hs ≈ 3.3 m vs real 1-2.5 m, steepness near breaking): changing wavenumbers would move every
    ship's float and the PR 20 bow work. Plan only.
11. **Omens and beats are wordless and full-game only**, add no sound (splashes silent, RULES 25/28), and stand down while the
    Averted, ghost wake, holding sail, follower, Edge, spyglass or a menu is up.

## Genuine open questions (owner only)

- **Q1 Story pacing**: `clues.js:83-86 regionsSeen` counts the pseudo-regions `deep` and `home`, so the S5 wall can open with only
  two real regions read. Bug, or wanted?
- **Q2 Tama turns a broke captain away** (`harbours.js:193`) when the name is at the bottom, despite "home is home". Wanted?
- **Q3 Legacy removals that change the project**: stop tracking the five built single-file HTMLs (100 MB, the full one still holds
  whirlpool text), and retire the demo code paths (101 `__BUILD` checks). Both proposed, neither done.

## Gameplay issues (gameplay-qa)

Fixed: relight (33464b8), go-between still called Ines → Nell (c28a68a, STORY_MASTER regenerated), named crews (26370e6), price
drift (2836d2c), charter master (f713261), sell quote (99359e2 + lead 2e061d7), frame loop and beam (lead 2e061d7).
Proposed, not done: NaN guard on the saved ship position (P5). Flagged: fire/work time skips clamp at 0.999 and never roll the
day (`harbours.js:147,154`); `objectives.js:262 tideFalling` dead parameter; `charter.js:27` road hard-coded for seed 1337;
`shallows.js:174 build()` can latch an empty set if the world is not ready. No save gaps found.

## Code (code-architect)

world.js **2226 → 1909** lines: clutter, bunting and sea props → `src/worldprops.js` (118); Tama's garden-harbour finish →
`src/tamapolish.js` (215). Dead `NAMED_BY_KEY`/`NAMED_ISLES` removed. Net repo +13: a split, not a shrink. 22 more dead exports
listed with evidence in `code-architect/REPORT.md` (not deleted: other lanes owned those files); ~250 exports only used inside
their own file. Next split candidates (need a real refactor, not a move): `decorate` (~320 lines) and the terrain block.

## Art and metric scale (art-scale, 1 unit ≈ 1.3 m)

| Thing | Units | Metres | Verdict |
|---|---|---|---|
| Villager | 1.28 | 1.66 | right |
| Doors | 1.4-1.45 | 1.8-1.9 | right (stilt door fixed) |
| Gull hull / masthead | 6.9 / 7.9 | 9 / 10.3 | compressed on purpose (approved) |
| Hesk Light (film) | 14.3 | 18.6 | 1.8 masts, a little over the ~1.5 target |
| Pagoda light | 8.45 | 11 | 1.07 masts, under target: plan |
| Island ships | 7.8-14.8 long | | mast/hull 0.63-0.72 vs Gull 1.14: tall ships look stubby; plan (islandships.js:163-297) |
| Palm | 4.75 | 6.2 | a third of a real palm; STYLE accepts toy-like |
| Fair / storm sea Hs | | 3.3 / ~10 | taller and steeper than real; stylised, kept |
| Bermuda house wall | 1.45 | 1.9 | squat vs real 2.4-2.7: plan |

## Wildlife and text-free events (wildlife-events)

New creatures (`src/wildlife.js`, day, low dread): frigatebird, pelicans that plunge on a fish school, manta leap, a milling
surface school. Six omens (`src/systems/omens.js`, dread 0.25+, never in home water below 0.45, 180-420 s apart): **school** turns
to face you then drops in one frame; **horizon** a band stands a hair above the sea edge; **glitter** a moon path with no moon;
**hung** gulls stopped dead in the wind; **the Gull afar**, a dark copy of your own ship, bow on; **still**, every animal freezes.
Test: `__game.omen('<name>')`, `__game.fauna.wild.force('<creature>', …)`.

## The Cistern and the four places (tower-places)

Cistern (`deepbeats.js` + `deepforms.js`): basin 3% wider each visit (cap +40%, collision follows); arches show the last visit's
hour and drift to the real one; walls go higher each visit into black; an old wake still circling; a second gate that fades before
you reach it. Still Water: one ripple ring with nothing to make it. Colonnade: a 25th column behind you on every other return.
Treads: on ~2 nights in 5, pale steps go down under the sea, lit from below. Lintel: on ~1 approach in 3, the gap shows the other
half of the day. Test: `__game.deep('<name>')` (dev builds; `__game.deep()` lists). Not done: the Gull's lagging reflection (needs ship.js).

## Research: additions and removals proposed (research-cleanup, sources in RESEARCH.md)

Additions (none built): St Elmo's fire as a storm wanes (S); a pocket watch stopped at 11:43 from Port Royal in the Sunken Street (S);
small blue-hole discs in the shallows (S); milky-sea glow on rare new-moon nights (M); Fata Morgana looming of far islands (M);
fogbow and glory in the Halved Isle fog (M); a Flannan-style relief job to a tidy, empty rock light (M); a careening cove (M);
Sargasso drift, a hollow Barbuda-style tower, a rogue-hole trough (L). Removals: tide wording that is now untrue (R3), the tide
state machinery (R2), plus Q3 above. Waterspouts left out on purpose (read as the removed whirlpools).

## Legacy remnants

Quarantined: reef dawn rebuild and coral lookup (900327a). Removed: stale doc and comment statements (2971e6a). Flagged:
`drownedTick` dead but still called (`main.js:1481`); coral builders and tide-state props dead in `regiondecor.js`/`regions.js`;
`world.tide` never set yet `landmarks.js`/`places.js` still gate on `isl.tide`; tide text in `main.js:1022-1028` ("The water is
down and the wreck is bare"); Glass Lagoon barrier text still says "reef" (`landmarks.js:49`). Already clean: whirlpools.

## Rollback guide

Take out a whole lane (newest first if several):

| Lane | Merge commit | Command |
|---|---|---|
| tower-places | bbfadaa | `git revert -m 1 bbfadaa` |
| wildlife-events | 2c7de19 | `git revert -m 1 2c7de19` |
| art-scale | e573b8f | `git revert -m 1 e573b8f` |
| code-architect | 32012fb | `git revert -m 1 32012fb` |
| gameplay-qa | bfa8149 | `git revert -m 1 bfa8149` (revert lead 2e061d7 first: its sell button uses `sellQuote`) |
| research-cleanup | 21586c1 | `git revert -m 1 21586c1` |
| lead fixes | 2e061d7, 020aed4 | `git revert 020aed4 2e061d7` |

Take out one change: `git revert <hash>` with the hash from the lane report. Order constraints: omens dd4a0c5 before creatures
a01ad29; Still Water bbd272e before Cistern-wider cd83783; code-architect ad12461 → 81e6b98 → a0d6b69 → 9f1ec5b.
Everything at once: `git reset --hard 304f325` on this branch (main is untouched).

**PR 20 (bow wave)**: this branch touches `main.js` in three small places (omen import + tick, beam line, frame loop) and no other
PR 20 file. Expect at most a trivial merge in `main.js`.
