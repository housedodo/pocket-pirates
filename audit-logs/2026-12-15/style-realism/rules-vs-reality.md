# Rules vs reality (lane rules-reality, 2026-12-15)

Method: read CLAUDE.md, RULES, CANON, STYLE, AREAS, AUDIO, ARCHITECTURE_AND_LORE_GUIDE, config.js; grep and read the code for each checkable statement. No browser run. Commits: e221e99 (docs), 07f4a39 (comments; `npx vite build` passed).
Class: OK / VIOLATED / UNIMPLEMENTED / DRIFT / CONTRADICTION. Severity: H/M/L by player impact.

## Findings (not OK)
| id | rule / spec (source) | code evidence | class | sev | fix / commit |
|---|---|---|---|---|---|
| RR-01 | Mara never explains or confirms (RULES 7), horror implied (RULES 1); follower "never shows itself" (danger.js:13) | src/systems/danger.js:143-144 Mara says "Something struck the keel. From underneath. Keep her moving, Captain, and keep the lamp lit." and "Again. It is still there." | VIOLATED | H | Replace with one wrong-but-ordinary line, no cause: `'The hull knocked, Captain.'` and drop the 40% repeat line (also RULES 8: a wrong thing happens once). Tell the lamp/keep-moving rule by the world (the shape only follows a moving, lit ship) not by Mara. |
| RR-02 | RULES 22: never bold or italic; DotGothic16 has no bold/italic | index.html: 27 `font-weight:600-800` / `font-style:italic` (e.g. :19, :60, :65-66, :70, :75); no `font-synthesis` anywhere, so the browser fakes bold and slant | VIOLATED | M | One line in the first `:root`/`html` rule of index.html: `html { font-synthesis: none; }` (kills faux bold/italic everywhere, no per-rule edits). |
| RR-03 | RULES 16 "HUD stays wordless"; STYLE 5 "time, place"; ARCH 3 "HUD is wordless" | index.html:921-939 HUD holds words: `#landho` "LAND HO"/"CHAPTER n" (main.js:411,1167), `#qbanner` "Orders kept"/"NEW ORDERS", `#help` key sentences ("W let the sails out", main.js:590), `#prompt`, `#ename` (enemy name), `title="Sails/Hull/Wind"` tooltips | CONTRADICTION | M | Owner call: either RULES 16 gains "transient banners, key hints and prompts excepted" (what ships), or the banners go. Doc wording is the cheap fix; not done (rule is owner's). |
| RR-04 | RULES 9: no emoji/symbol glyphs in text, icons are `pxi()` | src/ui/hud.js:97 `${p.who} → ${p.to}` (U+2192 in the tracker) | VIOLATED | L | `${p.who} ${pxi('right')} ${p.to}` (`right` exists, pixelui.js:83). |
| RR-05 | RULES 6 bans "Lady" in anything the player reads | src/ghostships.js:29 name 'Lady Lovibond'; CANON 2026-12-02 names it (owner); story_export.py check does not see ghost names | CONTRADICTION | L | Fixed in docs: RULES 6 now lists the Lovibond exception (e221e99). Also exporter flags MAIN-0436 "tin of biscuit with the lid on" (rule 6 word "lid"): reword to "with the top on" in the text source. |
| RR-06 | RULES 24f + STYLE: other ships' decks the same except one going down | traffic.js:322 passes `deck` except canoes (`K.canoe`) ; ghostships.js:192 and systems/gearplay.js:393 (the ship's boat) call `rideWaves` with no `deck` so nothing keeps them dry | VIOLATED | L | Pass a deck: `deck: hullDeck(1,1,1)` in gearplay.js:393 for the boat and ghostships.js:192 (ghosts are half-seen, may stay exempt: owner call); canoes are small, note the exception in RULES 24f. `scripts/float_checks.mjs` checks only the Gull. |
| RR-07 | RULES 24b / 24c duplicated (island variety / small life vs regions-differ / main pier); code cites "24c" for both meanings | RULES.md:38,40,56,59; homemarks.js:21 meant the pier | CONTRADICTION | M | Fixed: second pair renumbered 24g, 24h; homemarks.js comment 24h (e221e99, 07f4a39). |
| RR-08 | Demo build removed 2026-12-15 (CLAUDE.md:20, RULES 29) | DESIGN.md:87,160,216,219,242,421,448-461,517,554,586; AUDIO.md:10,159,171,237,248,303,306,338; STYLE.md:302; ARCHITECTURE.md:17; skill hoist-artstyle:61; 5 src comments "RULES 29" | DRIFT | M | Fixed all of these (e221e99, 07f4a39). Left on purpose: CANON.md lines 27,30,81,135,151,171 (dated history; CANON is the owner's), PROGRESS, ROADMAP, QUOTES, WORLD_REDESIGN, VISUAL_QA, AUDIT (history), scripts/story_export.py:426 (text of a retired roadmap item). |
| RR-09 | STYLE.md Edge section: straight lip, 22 bands, wall 2400 out, things 520-820 out, SIZE 2.6-3.4 | edgeworld.js:1-34, edge.js:27-30: a round hole, HOLE_R 400, 192 segments, THINGS sizes 1-3, camera far 3200 | DRIFT | M | Section rewritten from the code (e221e99). CANON 2026-11-12/16/18 rows still describe the old lip (owner's file; they are dated history, but a 2026-12-10 Edge row is the current one). |
| RR-10 | CLAUDE.md: "followers never clearly seen" / STYLE: long dark shape under the water | danger.js:92-99,121-123: black ellipsoid 4.8 x 22, opacity 0.42, 14-24 astern, drawn over turquoise day water; a Mara line names it (RR-01) | OK as shape / note | L | Shape fits "under the water"; to keep it unclear lower opacity to 0.28 in daylight (`0.42 * rt.follow * (1 - 0.35 * (1 - night))`). Owner taste call. |
| RR-11 | ARCH 3 Interface "Nothing below 14 px" | index.html:436 `.ribbons button em { font-size: 10px }` (narrow screens); localgames.js:204,390 canvas fonts 8-9 px (canvas, shown scaled) | DRIFT | L | Set media-query size to 14px or reword the guide ("14 px on screen; minigame canvases are scaled"). |
| RR-12 | STYLE 3 "Night is dark: light floor 0.17 of day" | daynight.js:27 four night views, light 0.08 / 0.17 / 0.26 / 0.36 | DRIFT | L | Reword STYLE: "0.08 to 0.36 by night (`NIGHT_VIEWS`), 0.17 the usual Dark". Not done (design owns wording; one-line). |
| RR-13 | AREAS.md lists Gameplay `docs/DESIGN.md` etc.; AUDIO.md mentioned `DEMO_SKIP` | no `DEMO_SKIP` in src or scripts | DRIFT | L | Removed from AUDIO.md (e221e99). |
| RR-14 | Rings on the water: "no game signs" (CANON 2026-11-23, skill) | systems/uncanny.js:99, systems/deepbeats.js:18 RingGeometry ripples (white, fading) | OK (effects, not markers) | L | Note only: they are story effects; keep them out of any gameplay pointer role. |

## Checked and OK (no change)
- RULES 25/28 splashes silent: `audio.js:22-26` `CUES.oneShots` omits `splash`; `audio.play` returns for unlisted keys (the 3 `play('splash')` calls are inert, harmless dead calls in fauna.js:345, main.js:348, 447).
- RULES 24f: `float.js keepDeckDry`, `ship.js hullDeck/hullKeep` (ship.js:26-50, 595); `float_checks.mjs` exists. Gull 6.9 long (ship.js SECTIONS, mast 6.9), STYLE scale line matches (VSCALE 0.74, camera 62 / 0.5 / 1600, uSnap half-res, 270 lines).
- Palette KEYS (palette.js:5-37) equal ARCH 3 palette table, five stages; weather colours (weather.js:12-15) equal STYLE 4; regionlook.js LOOKS equal STYLE region table (Free Cays "1.35" is saturation; light is 1.1, drift-free but ambiguous).
- Far lights 150 / 0.55 / 1.8 / x2, NIGHT_REACH 2.4 (regions.js:61-65, farlights.js:17); BANK_FAR 48 (CLAUDE.md says "about 50"); REEFS_ON false and SANDBANKS_ON true; no tides (`calendar.js waterAt`); seed 1337; 3-of-7 threads; sinking 0.33 of gold; `__game.edge`, `__game.stare`; music 16 bars at 99 BPM (layers.js:2); aside gap 45 s (ui/dom.js:10); sun and moon 8 sides; glimpse scale 0.95.
- Edge hood kept empty: edgeworld.js:112-114 void blob "and nothing in it"; eyes "two points low in the back of the robe, never in the hood".
- Banned words: `story_export.py` flags only MAIN-0436 (see RR-05); "The Lid" is only a stratum name (palette.js:75), not shown to the player in any string I found (dev/comment use).
- No image files, no `THREE.Light` in the main scene, `PLAYTEST` flag ignores URL flags (config.js:6).

## Top 10 by player impact
1. RR-01 Mara explains and confirms the follower (danger.js:143-144): breaks the core promise at the deepest-dread moment.
2. RR-02 faux bold/italic across the UI (index.html, add `font-synthesis: none`): visible blur on a pixel font, every screen.
3. RR-03 HUD banners and key lines vs "wordless HUD": owner must pick; affects every session.
4. RR-06 ship's boat and ghost hulls can sit in the swell (gearplay.js:393, ghostships.js:192): the "never looks sunk" rule on secondary hulls.
5. RR-10 follower shape strength in daylight (danger.js:123): tune for "never clearly seen".
6. RR-05 "lid" in MAIN-0436 and Lovibond exception: tone check hits.
7. RR-04 arrow glyph in the tracker (hud.js:97).
8. RR-11 10 px text on narrow screens (index.html:436).
9. RR-09 STYLE Edge section was a different Edge (fixed): a wrong spec would mislead the next Edge change; CANON rows 2026-11-12/16/18 still describe the old lip (owner).
10. RR-07/08 duplicate rule ids and demo mentions (fixed): wrong doc is a bug (RULES 41).
