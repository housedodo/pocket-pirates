# Legacy remnants (2026-12-15, lane research-cleanup)
Classes: REMOVE (provably dead, harmless), QUARANTINE (behind a flag, default off), FLAG (owner or another lane decides).
Method: grep over `src`, `index.html`, `docs`; Vite build run before each commit; no browser run (not allowed), so nothing here is runtime-verified.

## Done in this lane
| What | Evidence | Class | Status | Commit | Rollback |
|---|---|---|---|---|---|
| Reef: every new day rebuilt all Reef islands (`G.world.refresh`) though the day only seeds coral heads, and each frame ran an island lookup for coral hits | `src/regiondecor.js:22,82` (DAY used only in the coral rng, `n = REEFS_ON ? .. : 0`); `src/systems/reef.js` daily refresh and coral loop (`hitT` only resets on a hit, so the lookup ran every frame under way) | QUARANTINE (now behind `REEFS_ON`, default off) | done, `vite build` ok, not run in a browser | 900327a | `git revert 900327a` |
| Stale statements: reef.js and drowned.js lines in `docs/ARCHITECTURE.md`, ROADMAP playtest line about the belt and coral, DEMO_CHECKLIST coral lines, `drowned.js` header describing the belt as live | `docs/ARCHITECTURE.md:22-23`, `docs/ROADMAP.md:29`, `docs/DEMO_CHECKLIST.md:16,17,29`, `src/systems/drowned.js:1-6` vs `core/config.js:10` `REEFS_ON = false` | REMOVE (doc and comment only) | done | 2971e6a | `git revert 2971e6a` |
No player-facing text changed, so `STORY_MASTER.txt` was not regenerated.

## Checked and already clean
- Whirlpools: no code left. Only a comment at `src/seafeatures.js:156` records their removal (2026-12-14). The stale line `MAIN-0010 "A whirlpool tugs at the keel"` appears in `docs/STORY_MASTER.txt:2932` as "was ..." (history entry of the exporter) and in the tracked `pocket-pirates-full.html` (2 hits; built before the removal).
- Pearl Banks passenger lines (`src/passengers.js:28,49`) already say "shallows", not whirlpool.
- Tides: `calendar.js lowWater()/waterAt()` is the only clock; `uTide` is fed `waterAt()` (`main.js:1565`).

## Flags (not mine to edit, or an owner decision)
| What | Evidence | Class | Owner |
|---|---|---|---|
| Drowned belt: whole `drownedTick` body unreachable (`if (!REEFS_ON) return;`) but still called every frame | `src/systems/drowned.js:40`, call at `src/main.js:1481` | FLAG: delete the body or the call (main.js not mine); RESEARCH R1 | gameplay |
| Coral builders and tide-state props dead with `REEFS_ON` | `src/regiondecor.js:79-102`, `src/regions.js:80-81` (`REEF_SLICK_TIDE`, `REEF_RING_TIDE`) | FLAG (regiondecor/regions not in my list) | design |
| `world.tide` initialised 0 and never set from a clock; `isl.tide` consumers keep three-level tide logic | `src/world.js:2120,2203`; `src/landmarks.js:378-379,432-433,458-460`; `src/places.js:93,108` (`c.tide < -0.3` gates) | FLAG: check the place gates (Cup, Ribs wreck, Sunken Street) actually open on the two-state `tide` they receive | design/gameplay |
| Low-tide wreck secret is passed `tide: -1` permanently (always uncovered), yet the text still speaks of the tide | `src/main.js:1428`; `src/main.js:1022-1028` ("The water is down and the wreck is bare", "From the low water:", note "Some wrecks only show at low water..."); `src/secrets.js:6,86,95`; `docs/DESIGN.md:368` already says "always uncovered" | FLAG player text (main.js is not mine; if reworded run `story_export.py`) | gameplay |
| `strataGate(state, tideFalling)` keeps a tide parameter ("let the Dim be entered") | `src/objectives.js:261-277` | FLAG: confirm the caller no longer has a falling tide | gameplay |
| Five built single-file HTMLs tracked in git (100 MB); full build predates the whirlpool removal | `git ls-files` root; `grep -c whirlpool pocket-pirates-full.html` = 2 | FLAG: stop tracking, build on request (CLAUDE.md "only when asked") | owner |
| Demo-build branches everywhere (101 `__BUILD` references in 50 files), `#demoend` in `index.html:955`, `docs/DEMO_CHECKLIST.md` | `grep -rn __BUILD src index.html` | FLAG: demo no longer tested (2026-11-28); retire per file | owner |
| Reef storm wreck and stake are not tide-bound but their comments still say "next low water" | `src/systems/reef.js` (comments near the storm wreck); `src/seafeatures.js:86` "next low tide" | FLAG (comments; seafeatures not mine; reef.js left alone because the logic is live) | gameplay |
| `docs/DESIGN.md` sections M-REEF-1 and the BARRIERS line (reef 44) describe lagoon "reef" barrier as live; the lagoon barrier text still says "The reef is too tight to thread" while reefs are off | `docs/DESIGN.md:300,465-468`; `src/landmarks.js:49` | FLAG: owner to say whether the Glass Lagoon keeps its reef wording (CANON 2026-11-26 says no shelves or coral) | owner |
| Follower never clearly seen | not found as a code remnant; `danger.js followerTick` strikes unseen; nothing to remove | no action | |
