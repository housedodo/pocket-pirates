# HOIST: standing rules for every change

Rules that were decided or learned the hard way. They apply to every future change. Each has a reason; if a change seems to
need to break one, stop and ask the owner. `docs/CANON.md` says what is true in the story; this page says how to work.

## Story and writing
1. **Horror is implied, never explained.** A wrong detail and an ordinary reading for it. If a line explains, cut the line.
2. **Bright reading first.** Every strange thing is first a cosy thing (a baker, a tune, a lamp). The second look is the horror.
3. **Never resolve a storyline casually.** New beats go in `PROGRESS.md` with their open questions; decisions go in `CANON.md` with the date.
4. **Only the owner decides canon.** Section 8 of `CANON.md` lists what is open. Ask; never guess; never fill a gap with invented lore.
5. **Only one ending is happy** (the tune). Do not soften the others.
6. **Banned in anything the player reads:** lid, eye, sleeper, Lady, "kept soft", "Mara is from". (One exception, owner 2026-11-18: "the Eye" may be named at the very bottom of the dread only, the player's own word for what they see; it has no true name. A second, owner 2026-12-02: the ghost ship "Lady Lovibond", a real legend's name, `ghostships.js`.) Before the hut is known: no "she", "the hut" or a number about it. `clueLint` in `src/clues.js` checks the clue lines; `python3 scripts/story_export.py` checks every exported line and every short string in the code for the banned words, and warns on plural "eyes", number words and glyphs (`--warn` lists them); hold all text to the same rule.
7. **Mara never explains and never confirms.** One or two short lines. At most one remark per clue. She may shrug a wrong thing off; that is the alibi.
8. **A wrong thing happens once.** One flag in `state.story`, set when it fires. No repeats, no log entry that names it, no achievement.
8a. **The six of the seven seats are never drawn** (owner, 2026-12-23): no figure, face, shadow or hand of Hollis, Ivo, Esme, Greta, Bastien or Dorin, nor of the people who waited, in the world, on a card, at the Table or in an ending. Their places, their things and their words carry them. Whether Mara can see them is never settled.
9. **Lines are short: one idea each.** No emoji or symbol glyphs in text; icons are pixel sprites (`pxi()` in `src/pixelui.js`).
9b. **Nothing explains in a box** (owner, 2026-12-24). Never narrate in the interface. In this order: somebody is there: `voice()`, their words only, no description round them; nobody is and it matters: `mara(id)`, one short line kept in `src/maralines.js` (add it to `docs/MARA_MOMENTS.md`); otherwise `chip(icon, number)`, `coins(n)`, `nope(icon)` when it cannot be done, or nothing. Found writing is `written()`. All in `src/ui/tell.js`. `toast()` is for test tools only and is silent in the full game.
9a. **Flavour goes on the quota** (owner, 2026-11-28). A remark nobody needs (chatter, small talk, a passenger's line, a crew remark, a pier aside) is said with `mate.aside()`, never `mate.say()`: one every 45 s at most, from anyone, and fewer and further apart as dread rises, none at all near the end. Feedback, warnings, clues and story beats are not flavour.
10. **The village's name is never written anywhere**, in code, text or docs.
11. **Goals are found, never marked.** The game never points (owner, 2026-11-19, T5): no dot on the wind ring, no way line and no course on the chart for a goal, an errand's harbour, the regatta or Tama's quay. The dot, the slip's third line and the chart's course follow only a mark the captain set: a pin on the chart, or a rumour pinned from Orders. A goal's slip still names where (`goalWhere` in `ui/hud.js`; `where` in `MAIN_GOALS`). An errand's flag shows on the chart only at a harbour the captain has found.

## Interface
12. **Four bookmarks: Chart, Orders, Ship's book, Sea chest** (owner, 2026-11-19; three until then). The Sea chest is there from the first thing put in it (RULES 13). New pages become sections of one of them, never a fifth bookmark.
13. **Nothing is a locked tab.** A section the story has not reached is not printed. A greyed button stays readable and answers a click with a shake and a knock (RULES 9b).
14. **The slip is always in this order: what, where, which way and how long.** The same on the HUD, on Orders and on the chart. The third line is there only when the captain has a mark of their own (RULES 11, 2026-11-19).
15. **Distances are units** ("west · 232"), the same plain number everywhere the player reads them: the board, the slip, Orders, the chart (`etaText` in `ui/hud.js`). Not minutes: sailing time made it feel like a fetch game (owner, 2026-11-13).
16. **The HUD stays wordless.** The HUD shows time, place and the slip; gold shows only in Orders and where it is spent: the harbour, the shipyard, the ship screen (owner, 2026-12-02). A new gauge names itself once (`nameMeter`), then is silent. Exception (owner, 2026-12-15): the short banners LAND HO, CHAPTER n, NEW ORDERS and Orders kept, and the key-hint lines, may stay; no other words join them.
16a. **Five interface colours** (owner, 2026-12-24; tokens at the top of `index.html`): dark brown `#2c1a0c` (boxes, dark text), wood `#6a4424` lit `#8a5a2c`
    (buttons, frames), cream `#f4ead0` (paper, text, headings, names), gold `#ffd23a` (money and what is chosen, nothing else), red `#c8402a` (danger, what is short).
    **Purple and pink mean the horror** and appear only with it. No blue, teal or green in a calm box; icons, the chart and the region flag keep their own colours.
16b. **Every box is ship planks** (owner, 2026-12-25): the menus, the HUD, Mara's box, whoever speaks at sea or ashore (`pixelui.js planks`, `--pxmenu`, always at 64px). Found writing, letters, the paper and the log stay paper; the horror's stays purple.
16c. **No speech bubbles** (owner, 2026-12-25). A ship with something for you comes alongside without a word: she stops beside you if you lie still, keeps up five seconds if you sail on, and goes. Nobody at sea speaks before E is pressed, except Mara. What is said stands in the speech box (`tell.js voice`).
16d. **A face, not a name** (owner, 2026-12-25). Whoever speaks is shown by a small picture that bobs and moves its mouth while the words come, like Mara's anchor, and by no name. Every new speaker gets an entry in `src/speakers.js`; without one a face is dealt from the name. The six of the seven seats get none (8a).
17. **Mara's box never covers the ship** or the water ahead of the bow: bottom left at sea, under the book in the log.
18. **E works under way.** Anything that needs the ship still drops the anchor first and starts by itself (`HEAVE_KINDS`, `anchorTick`). Never ask the player to stop by hand, and never cancel an action because the ship drifted.
19. **A letter is shown where it is taken.** Do not send the player to another screen to read what they were just handed.
20. **The log's bookmarks never move** between pages, and a click beside the book does not close it.
20a. **At the Table no key acts** (owner, 2026-11-19): not E, not Esc, not a number, not Enter or Space, from the keyboard or the pad. Only the options, chosen by hand, can end a run. The ending screen's buttons stay pinned at the bottom edge in any window; the picture gives way first.
    One exception (owner, 2026-12-20): while the hum of The Tune Is Kept is played (`systems/endscenes.js humGame`) the four arrow keys (and the pad's d-pad, and a tap on the drawn arrows) answer a flame; a wrong arrow only sounds its own note and it cannot be failed, so no accident ends a run. During every played ending (`rt.endLock`) no other key acts.

## Look
21. **`docs/STYLE.md` is the law for looks.** If the look changes on purpose, STYLE.md changes in the same commit.
22. **Two typefaces only:** DotGothic16 for interface text and headings (for now, 2026-11-12), Pirata One for the title logo, harbour names, the chart's harbour labels and the paper's masthead. (The Pirata One + Jersey 10 pairing is switched off, not deleted.) Bundled in `public/fonts`, open licence, no web fonts at run time. Never bold or italic, with one exception (owner, 2026-12-25): a person's name over their story in a harbour, drawn twice a pixel apart (`index.html`, `.sec.who`), never the browser's own bold.
23. **The chart is an inked portolan:** painted means sailed; bare vellum elsewhere; ink sprites, no round badges. The bare paper stays quiet: it is reserved for a drawing in another hand. **Pencil means noticed** (2026-11-19): a place gone ashore on gets a small pencil tick; a place that said "not now" gets a pencil sign for what the sea must be doing (low water, high water, night) until it is seen; a fog wall the ship is not fitted for is drawn in its own slate ink along painted water. No words on any of them.
23a. **The game never marks agreement** (owner, 2026-11-19): two sources that agree are never tied together by the game, not by a mark, a line, a sound or a word. The player makes the connection.
24. **Everything is procedural and pixel-crisp.** No image or model files (one exception, owner 2026-11-18: the six ending cards, small PNGs painted by `tools/endcards/paint.cjs` from the game's own models and shipped in `src/endcards_data.js`). Half-resolution canvases shown pixelated; no anti-aliased strokes, no blur on text.
24b. **Island variety never crowds the map** (owner, 2026-11-15): a new island look may change a rolled island's kind, outline or props,
    never add an island, move one (the one exception: the five clue places moved into their own region's water, owner 2026-11-18, D3; the hut and the harbours still roll as before; and three treasure isles added on seed 1337, owner 2026-12-23), take one away (the one exception: the eight clearings of `src/clearings.js`, 38 rolled isles, owner 2026-12-25; nothing is put in them), add land (total within +5%) or add props beyond the old kinds' range. `node scripts/isle_checks.cjs` checks it.
24c. **The sea's small life stays sparse and harmless** (owner, 2026-11-15; the four monumental places in `systems/megaliths.js` are an exception to this and to 24b, owner 2026-12-10): about two things within 280 units of the ship, none within 35 of a shore,
    nothing solid, nothing to pick up; its wrongness with the dread is shown, never explained. No rocks on the open sea until the owner asks.
24a. **Each region keeps its own light and things on the water** (STYLE 4): crossings are slow and smooth, never a line or a
    sudden change; the deep's dread palette still wins in the deep; regional waves are a multiplier on the sea, never a fixed height.

24d. **Lights carry through the night fog, except in the Halved Isle's bank** (owner, 2026-11-18 lights at night; exception 2026-11-27): any
    lamp, window or lantern stays faintly visible through night fog and in the dark, but inside the bank round the Halved Isle nothing past
    the fog is drawn, lit or not (`main.js BANK_FAR`): there is no way out to see.

24f. **The ship never goes under** (owner, 2026-12-11: "the boat should never sink at all"): in any weather and any dread the Gull's deck and
    rails stay above the sea as it is drawn (`float.js keepDeckDry`, the points in `ship.js hullDeck`); pitch and roll come from the water's
    slope, and when a steep sea would bury a corner the whole hull is lifted, never let under. Other ships' decks the same, except one going down.
    Since 2026-12-15 (the owner's F2 captures) the Gull also keeps her hull's colour line and bowsprit tip clear (`ship.js hullKeep`): a dry deck
    with the water over the whole upper band still read as sunk. `node scripts/float_checks.mjs` fails if either is ever under.

## Sound
24g. **Regions differ by their rules, never by words** (`src/regions.js` holds every number): a region's rule must be readable from
    what the player sees there (STYLE 4) and must not explain the story.
24e. **A named harbour may narrow its services** (2026-12-02): `NAMED.<id>.services` (and `noLamps`) in `namedisles.js`; `havenOpen` and `ui/harbour.js SV` honour it. A patron's story keeps the board it needs.
24h. **The main pier is the captain's** (2026-11-14): nothing is moored at it or placed beside it; a harbour's own boats use its side jetty.
25. **Only cues listed in `CUES.oneShots` (`src/audio.js`) play.** Silence elsewhere is on purpose. Adding a cue means adding it there and to `docs/AUDIO.md`.
26. **The music is stems from one session, all the same length, tempo and key** (16 bars at 99 BPM, 4/4, F minor; `src/layers.js`, `docs/AUDIO.md`): the band, then the stage-2 stems, then the stage-3 stems (`s3_*`, in place of `music_3` since 2026-11-15), then nothing, then only at the very top of the dread the stage-5 stems (`s5_*`, 2026-12-04). **The music rests:** it never plays the whole time; it pauses so only the sea and the effects are heard, longer the deeper the dread (owner, 2026-12-04). Horror by removing and bending, never by adding a scare. (The older "five loops, 6/8, 125 BPM" is out of date: owner, 2026-11-14.)
27. **WAV masters stay with the composer; the game ships ogg** (`scripts/studio_ogg.py`). Everything music-related lives in this repository: the `.ogg` files and HOIST with its renderer (`tools/hoist/`, owner 2026-11-15); from Chaos_Grain only HOIST was taken. Volumes live in `public/audio/volumes.json`.
28. **A sound that carries story needs a silent twin.** What the sound shows must also be visible; a player with the sound off must still be able to notice.

## Code
29. **RETIRED 2026-12-15.** Was: the demo build is a different game. The owner decided on 2026-12-15: "remove that"; the demo build, its code paths (`window.__BUILD === 'demo'`, `DEMO`), its build targets and `docs/DEMO_CHECKLIST.md` are gone. Nothing needs gating out of a demo any more. The number stays so older notes still point at it.
29a. **The chapter alone moves the fog** (owner, 2026-12-25). `objectives.js GATES`; never hold a wall by a ship part, a clue or a count. What a chapter wants from the ship is a goal in it. The sea never closes again: a change to the walls keeps what an old save had open (`story.wall`).
29b. **A thing that is different at Tama is never mentioned** (owner, 2026-12-25): no line, chip, sound or log entry, by anybody. It changes only while the ship is out of sight. The same for the paper's gibberish. A new one goes in `systems/homecoming.js` and needs the owner's yes.
29c. **The hut stands only while it is known** (owner, 2026-12-25): ask `world.hutShown` and `world.hutId`, never `d.hut` (four islands are kept empty for it). New words that tell the way go through `systems/hutword.js told()`.
29d. **Less is more, and the water is empty** (owner, 2026-12-25). Nothing small floats or stands in the sea unless its line in
    `src/seathings.js` is true, and only the owner turns one on. New sea dressing gets a line there first. Animals, ships, wrecks and rocks are free.
29e. **The lines between the lines** (owner, 2026-12-25, over RULES 9b and 16a where they clash). `src/ui/between.js`: a warning says what not to do,
    never why and never about whom. It never takes the focus or a click; a button never does something else than it says; the ones that erase or leave never slip.
29f. **The main story never needs, counts or mentions a side story** (owner, 2026-12-25). Every story is a line in `src/stories.js`: `main`, `side`
    or `off`. A side story gives no sign, no weight at the Table, no ending and opens no fog; it only needs its place to be reachable. Nothing lists
    one before it is met. `npm run workshop:story` fails when the two touch. Keep it simple: a new strange thing belongs to one of the four or it waits.
29g. **A great sight comes at a fixed point of the mission, never by chance, once, by day and in fair weather** (owner, 2026-12-25: "they shouldnt be random but fit the game but should still happen when the weather is nice so the contrast is more intense"). No text, no marker; only Mara's two lines after those of II and III, the owner's words (`src/systems/sights.js`). None in chapter I.
29h. **The dread is a reward of curiosity, not a given** (owner, 2026-12-25). It lies far out, or a mission calls it in slowly (`src/systems/dread.js`). Nothing points a player to it, and nobody has to have seen it: no mission may need it. What is about the place and not the feeling (fish, finds, raiders, how islands are built) goes by distance, `waterDread()`.
29i. **No two harbours alike** (owner, 2026-12-25). A harbour has a name that sounds like no other, its own paints, and one landmark only it has (`src/harbourlooks.js`); no two share a region and a village style. No new harbours in the outer sea. `scripts/harbour_checks.cjs` holds this.
30. **Goals are asked for by id, never by number.** Outside `objectives.js`, "how far along" is `goalReached(state, 'tavern')` (or `goalIdx(id)`); `GATE` in `gates.js` and `OIL_FROM` hold goal ids. The saved `state.goals.i` is still an index: adding, removing or moving a goal needs a save migration (`state.goals.v`, in `src/core/state.js`) so an old save lands on the matching goal; `chapterOf` and the `ch` of each goal decide `GATES` and `UNLOCK`.
31. **Old saves must load.** New state goes in `state.story` with a safe default when absent (a container's empty shape goes in `STORY_SHAPE`, `core/state.js`). Never rename a saved key without a migration.
32. **Clues are the only story ledger.** A clue is a row in `src/clues.js`; seeing it sets `state.story.seen[id]`; what it grants is a capability, never a popup. Question levels are derived, never stored.
32a. **A region is read only through its bell-or-boat clue** (owner, 2026-11-23): `clues.js` rows with `gear: true`, one per region, each reached only by the diving bell or the ship's boat (`systems/gearplay.js` SITES). `regionSeen` and `regionsSeen` count a region only once it is seen. A new region needs one; never a second way to read a region without it.
33. **New player-facing text must reach the story file.** After adding or changing lines run `python3 scripts/story_export.py`. A line keeps its ID while its text is in the code; changed text is a new ID and the old one is retired. To keep an ID, the writer edits the line in `STORY_MASTER.txt` and the change is carried into the code from there.
34. **`main.js` is too large; do not make it larger without need.** A new system gets its own file (as `table.js` did) and a row in `docs/AREAS.md` and `docs/DESIGN.md`.
35. **Trials go behind a URL flag, and the losers are deleted** when one is chosen. No dead variants stay in the tree.
36. **Shared files** (`main.js`, `index.html`, `PROGRESS.md`) are edited in small, local pieces. In `index.html`, a later rule of equal weight wins: add new rules next to the ones they belong with, or raise the selector.
36a. **Docking is silent** (owner, 2026-12-24). Nothing speaks, toasts or opens a box when you tie up. A line somebody has for you goes to `systems/quaytalk.js` (`heard`, or the tavern's one voice a day).
36b. **A ruin is seen, not explained** (owner, 2026-12-24). A broken place has its owner's one line and what it needs. No text says what happened or what you will get.

## Working
37. **After a change:** build (`npx vite build`), look at it in the headless browser, commit, push. Say what was verified and what was not.
38. **The single-file games are rebuilt only when asked** (`npx vite build && python3 scripts/single.py`). After a rebuild, open the full file once and check it starts and the fonts are in.
38a. **The standalone app (Electron, `electron/`) is built only when the owner asks** (2026-11-13). Never pack or send a new app on your own, not even after rebuilding the single-file games. How to build it when asked: `electron/README.md`.
39. **Checks that exist:** `npm run smoke` (`scripts/smoke.cjs`: boots the full game headless with its own dev server, fails on any console error, sails 60 game seconds, opens the log, runs `clueLint`, checks the R1 guard (the demo run was dropped 2026-12-15); about 3 minutes; run it before every commit that touches code), `scripts/world_checks.cjs` (the strata walls; needs the dev server and a quiet machine, it is timing-based) and `scripts/art_checks.cjs`. `node scripts/spacing_checks.cjs` (2026-12-01: shore gap >= 24, harbours >= 160 apart, a named place's ring >= 60 clear, widest open water <= 460, neighbour hop p90 <= 260; four seeds; needs the dev server).
39b. **The chapter chain has its own checks** (2026-12-25): after touching goals, walls, the hut or Tama's changes run, one after the other, `scripts/chapter_checks.cjs` (all seven chapters, about 90 s), `scripts/save_checks.cjs` (old saves, 30 s) and `scripts/world_checks.cjs` (the walls, 3 minutes) against a dev server.
39a. **Only the full game is checked** (owner, 2026-11-28): smoke, screenshots and playthrough checks run the full game. Never run two headless checks at once (they starve each other and time out): run smoke alone, or on a snapshot copy of the repo.
40. **The headless browser runs at about a tenth of real speed.** Wait on game state, not on wall-clock time. Never judge feel, latency or sound from it; say so.
41. **Every change ends in the docs:** `PROGRESS.md` (what landed), and whichever of `CANON.md`, `STYLE.md`, `DESIGN.md`, `AUDIO.md` it touches. A doc that is wrong is a bug.
42. **Story changes go through the story tool first** (owner, 2026-12-24: "this one should always be used to explore the changes in story"). Try the change in `tools/workshop/`, build it, update `links.js`, and `npm run workshop:story` must pass. A storyline that leads nowhere is reported to the owner, who edits or removes it.
43. **A change to a model, an animation or a gameplay number gets an impact report** (owner, 2026-12-24): `npm run workshop:report`. Say in the answer what it found. "Breaks play" is fixed before it goes in.

41a. **A harbour's wants are fixed** (owner, 2026-12-04; adapted 2026-12-24): its two wanted goods come from the harbour's id alone (`systems/trade.js wantsOf`), never from the week, the day or the dread. Never reroll them; the pier book and the player's memory depend on it. Fruit belongs to a water (`fruit.js REGION_FRUIT`); a fruit glut refuses by days, never shows a number.

## Before shipping
- The font licence files are read and kept (Pirata One, Jersey 10, DotGothic16: SIL Open Font License as recorded; not yet opened and checked).
