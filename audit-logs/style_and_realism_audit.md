# Style and realism audit, 2026-12-15

Baseline `3c974fa` (PR 21 branch after the owner's follow-ups). Three Sonnet lanes in separate worktrees, each merged as its own
merge commit; the lead then applied seven small fixes, one commit each. Lane logs: `audit-logs/2026-12-15/style-realism/`
(`rules-vs-reality.md`, `style-and-rendering.md`, `realism-opportunities.md`).

**Verified:** `npx vite build` at every commit; `npm run smoke` passed (177 s, no console errors); before/after shots of the same views
from a worktree at `6dab92c` (before the lead fixes) and the tip, side by side in project files `style-realism/ba_*.png`; the lane's
48-shot style matrix (dread 0/0.5/0.9 × morning/noon/dusk/night × Tama/sea). **Not verified:** a real GPU, motion, feel.

## 1. Rules vs reality

| Id | Where the game drifts | Status |
|---|---|---|
| RR-02 | RULES 22, no faux bold/italic: 27 bold/italic uses, no `font-synthesis` | **fixed** `4b7c5ee` |
| RR-07 | Font arrow glyph in the passenger tracker (`ui/hud.js:97`) | **fixed** `9892d5d` (pixel arrow) |
| RR-06 | Banned word "lid" in the mangrove camp line (MAIN-0436) | **fixed** `450ffdd` |
| RR-08..13 | Docs: demo mentions after the removal, STYLE's Edge was the old lip, duplicate RULES 24b/24c ids, stale RULES 29 comments | **fixed** in lane `e221e99`, `07f4a39` |
| RR-03 | The HUD is not wordless: "LAND HO", "CHAPTER n", "NEW ORDERS", key hints (`main.js:411,1167,590`) vs RULES 16 | **owner** (exception or remove) |
| RR-05 | The follower's shadow shows by day (`danger.js:123`, 0.42 opacity) vs "never clearly seen" | **owner** (open since 2026-12-10) |
| RR-01 | Mara: "Something struck the keel. From underneath... keep the lamp lit" (`danger.js:122`) | **kept**: it names nothing, and it is the only hint that the lamp matters |
| RR-04 | Ship's boat and ghost hulls pass no `deck` to the float keeper (RULES 24f covers the Gull) | kept, low value |
| — | `.ribbons em` 10 px on narrow screens (`index.html:436`) | kept: 14 px overflows the 80 px button; needs a layout change |
| — | STYLE "light floor 0.17 of day" vs four night views 0.08-0.36 (`daynight.js:27`) | doc drift, noted |

## 2. Visual styling and atmosphere

Works: the dread drift reads clearly (teal at 0, olive-grey at 0.5, violet-black at 0.9); dither, posterise and PS1 snapping hold across
sky, water and hulls; the HUD's chunky panels fit; night keeps lamps as the only light; far islands sink into haze as ART_SPEC says.

| Clash | Change |
|---|---|
| Dusk: pink sky over a grey haze band | **fixed** `1b1cbeb`: `daynight.js` dusk fog lerp 0.5 → 0.8 (dread still cuts it) |
| High dread: sea and sky one flat veil, no horizon | proposed: a faint horizon line from the far-sea mix (`ocean.js:289`) |
| Night at dread 0 is strongly blue and jumps against dread 0.5 grey | proposed: `NIGHT_TINT` blue 1.18 → 1.1 (taste) |
| Wake and spray squares coarser than the foam grain | PR 20 files, left to that PR |

## 3. Realism upgrades

Implemented (ranked by value, none touches PR 20's files):

| # | Change | File, before → after | Why it helps |
|---|---|---|---|
| 1 | The moon crosses the south, opposite a summer sun | `daynight.js` moonAz `(0.5-mt)·2π` → `mt·2π` | A full moon at midnight stood high in the north, on the sun's road. A sky that is right makes the eclipses and the moonless glitter omen land harder |
| 2 | Clear days see further | `palette.js` fogNear 90 → 130 (dread 0), 80 → 115 (0.25); fogFar unchanged (sea mesh ends at 375) | The cosy sea opens up, so the closing-in with dread is a longer fall |
| 3 | Dead calms are glassier | `weather.js` calm wave cut 0.75 → 0.9 | A real calm is a mirror with a long low swell; keeps the owner's "dead calms, readable" |
| 4 | Pier piles get a wet, weeded band at the waterline | `world.js` pier: one dark cylinder per pile, no rng (layout unchanged) | Piles no longer read as floating posts; the sea has a line it stains |

Proposed, staged (measurements in `realism-opportunities.md`):
5. Waves: fair-day Hs 3.3 m with 17° rms slope (real 1-2.5 m, 8-10°); storm rollers have a 20 s period where real dispersion gives 4-5 s.
   `ocean.js` `WR` 0.628 → 1.1 and the first two wavenumbers × 0.7. **After PR 20**, because the whole float and bow tune sits on them.
6. Noon sun 57° → about 77° at dread 0, easing back to 57° by dread 0.5 (`daynight.js:65`): the June sun at 18°N is 85°. The dread curve
   that keeps the sun low stays.
7. Wind sway: a `uSway` uniform so palms and chimney smoke lean downwind (`psx.js`, `world.js:542`). Today nothing on land moves with the wind.
8. A wind-aligned short chop (~10 m) on top of the fixed swell trains (`ocean.js sw`), so the wind shows on the water.
9. Shore: foam opacity and wash height follow the swell; a wider, darker wet-sand band (`world.js:1652`).
10. Heel 0.16 → 0.28 and a softer roll spring (`ship.js:594`), after PR 20.
11. Blob contact shadows under houses, boats and the Gull (there are no shadows anywhere).
12. Gust fronts seen on the water 4-6 s before the speed change; a speed FOV cue behind the comfort setting; a downwind gull flock on clear days.

## 4. Rollback guide

| Change | Command |
|---|---|
| A whole lane | `git revert -m 1 8733156` (rules-reality), `0a3a61b` (style-render), `6dab92c` (realism log only) |
| Moon | `git revert eac8eb9` |
| Glassy calms | `git revert 7dd7a93` |
| Clear-day haze | `git revert 6f89d47` |
| Pier waterline band | `git revert e77694a` |
| font-synthesis | `git revert 4b7c5ee` |
| Pixel arrow | `git revert 9892d5d` |
| "unopened" line | `git revert 450ffdd` (then `python3 scripts/story_export.py`) |
| Dusk haze | `git revert 1b1cbeb` |
| All of this audit | `git revert -m 1` the three merges and the seven lead commits, or reset the branch to `3c974fa` |
