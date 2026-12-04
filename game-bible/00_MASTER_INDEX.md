# HOIST: Game Developer File (Master Bible): index

Written 2026-12-04 from the repository as it stood on branch `ccr-5470f85e-ygkqix`. Five files, each written by one agent
from the code and the docs, then audited against each other here.

**Authority.** This bible ranks *below* the project's own sources and never overrides them:
`docs/CANON.md` > `docs/RULES.md` > `docs/AREAS.md` > `ARCHITECTURE_AND_LORE_GUIDE.md` > the code's comments > this bible.
Where the bible and the code disagree, the code is the truth and the bible is a bug. Nothing listed as open in `CANON.md`
section 8 is filled in anywhere in these files. Only the owner decides those.

---

## 1. Executive overview

**HOIST** (repository and working name *Pocket Pirates*) is a low-poly, PS1-style pirate sailing game built in Three.js and Vite.
Everything in it is procedural: there are no image or model files. You sail the Merry Gull with your first mate Mara, a woman only
you can see. The game plays as a cosy Caribbean game of sailing, fishing, digging, deliveries and harbour talk. The further you sail
from home, Tama, the more the world goes wrong. Behind it all, a Lady in a black hut throws a twenty-sided die to keep something
under the sea asleep. The horror is implied and never explained. What you understood on the way decides what you can do at the
end, at the Table by the Water.

| | |
|---|---|
| Genre / perspective | 3D third-person sailing and exploration, with harbour and story panels |
| Platforms | Web (Vite build). Single-file HTML builds: demo, silent demo, dev, full, mobile (landscape, touch). An Electron app, built only on request |
| World | One seeded world (seed **1337**, unless `?seed=`). Strata ring out from Tama (S0 Home Sound to S5 the Lid), crossed by six regions |
| Core tension | `mech_dread` (0 to 1, `stageOf = floor(dread*5)`), rising with distance, low throws and time spent deep |
| Builds | **Full game** (documented here) and **demo** (`window.__BUILD === 'demo'`; ends after the hut and the diver; no longer tested, 2026-11-28) |

```mermaid
flowchart LR
  IDX[00 Master index] --> M[01 Mechanics & systems]
  IDX --> T[02 Art, audio, UI & tech]
  IDX --> L[03 Lore, world & characters]
  IDX --> W[04 World map & regions]
  IDX --> G[05 Player guide & walkthrough]
  M -- mech_ ids --> G
  M -- mech_ gates --> W
  L -- npc_ / loc_ / ending_ --> G
  W -- loc_ / zone_ / region_ --> M
  W -- loc_ --> L
  T -- region_ looks, ui_ --> M
```

## 2. Navigation

| File | Lines | Owns | Open it for |
|---|---|---|---|
| [`01_mechanics_and_systems.md`](01_mechanics_and_systems.md) | ~1030 | Every system and its numbers: the loops, sailing, dread, calendar and low water, weather, oil, the economy, jobs, gathering, combat, the deep seas and the follower, crew, gear, the hut, clues and gates, the objectives, the Table, the late game, saves, controls, edge cases, a 35-row interaction matrix | "What is the formula / constant / condition for X?" |
| [`02_art_audio_ui_and_tech.md`](02_art_audio_ui_and_tech.md) | ~1030 | The PS1 render pipeline, palettes (hex) by dread, region and house family, camera, audio buses and adaptive stems (16 bars, 99 BPM, F minor), the cue table, UI flows and ASCII wireframes, the layer map, the frame loop, the save schema, URL flags, build targets, budgets, testing | "How does it look, sound or display, and how is the code put together?" |
| [`03_lore_world_and_characters.md`](03_lore_world_and_characters.md) | ~580 | The truth under the game against what the player is told, the cosmology, a timeline, regions as cultures, mysteries (the seven questions, the threads, the lost sailors, the Edge, the fragments, the letters), characters with STORY_MASTER line ids, the endings' narrative, a glossary, cut content | "What is true, who is this, what does it mean (and what must never be said)?" |
| [`04_world_map_and_regions.md`](04_world_map_and_regions.md) | ~845 | Coordinates for seed 1337, strata and dread bands, the region grid, three ASCII maps, the gate diagrams, a catalogue of 43 harbours, the hand-made places, wrecks, shallows, caves and lanes, the barriers and passes, hazards by zone, adjacency | "Where is it, what is near it, what gates it?" |
| [`05_player_guide_and_walkthrough.md`](05_player_guide_and_walkthrough.md) | ~1240 | Player guide (onboarding, controls, sailing, trade, upgrades, survival, pitfalls, tips) and a walkthrough (21 main goals, the hut, walls, Perrin's letters, the seven questions, side content, decisions, challenges, the Table, the post-game, checklists) | "How does a player get from a new game to each ending?" |

### Where to look for specific answers

| Question | Go to |
|---|---|
| Dread formula, stages, `LULL_CAP` (0.45), music bands | 01 §4; 02 §2 (`MUSIC_BANDS`) |
| Low-water nights (new or full moon), `lowWater()`, `waterAt()` | 01 §5; 04 §9 |
| Market pressure, prices, gold sources and sinks | 01 §8; 05 A5 |
| Raiders, fire, boarding, sinking (a third of the gold, the hold, the stores) | 01 §11; 05 A7 |
| The 21 main goals (ids, triggers, rewards; 461 gold total) and 9 side goals | 01 §17; 05 B1 |
| Last-throw book weighting and the 8 Table choices | 01 §18; 05 B9; 03 §11 |
| The seven threads and `pickForSave` | 01 §19.3; 03 §8.6; 05 B6 |
| The seven questions and their clue ids (`CL-*`) | 03 §8; 05 B5; 01 §16 |
| Coordinates (hut island Crag Velay at (131, -754), r 765), maps | 04 §1, §4, §6 |
| Haven Hesk stages and works, Hesk Light | 04 §6; 01 §19; 05 B6 |
| Palettes, PS1 parameters, camera, fog numbers (`BANK_FAR = 48`) | 02 §1 |
| Save format, storage keys, URL flags (`?seed`, `?lowwater`, `?foghaven` …) | 02 §4; 01 §20 |
| Controls (keyboard, gamepad, touch) | 01 §21; 02 §3; 05 A3 |
| Characters' voices and sample lines | 03 §9 |
| What is cut | 03 §13 |

## 3. ID convention (canonical across all five files)

snake_case with a prefix. Where the code has a key, the id is built from it.

| Prefix | Meaning | Canonical source | Examples |
|---|---|---|---|
| `mech_` | system or mechanic | 01 | `mech_dread`, `mech_low_water`, `mech_trade_pressure`, `mech_die_throw` |
| `quest_` | main or side goal: `quest_<objectives.js id>`; thread: `quest_thread_<threads.js key>`; patron: `quest_patron_<harbour>` | 01 §17 / 05 D1 | `quest_hut`, `quest_perrin_reef`, `quest_thread_bell` |
| `ending_` | `ending_<ENDINGS key in table.js>` | 01 §18 | `ending_sleep`, `ending_dreams`, `ending_rises`, `ending_tune`, `ending_sit`, `ending_leave`, `ending_clean`, `ending_heavy` |
| `region_` | the six regions (05 adds `region_deep` for the deep seas) | all | `region_home`, `region_free_cays`, `region_crown`, `region_lantern`, `region_reef`, `region_drowned` |
| `zone_` | strata and zones | 04 §2 | `zone_s0_home_sound` … `zone_s5_lid`, `zone_fog_bank`, `zone_deep_seas` |
| `loc_` | places; harbours are `loc_harbour_<slug of seeded name>`, wrecks `loc_wreck_<key>` | 04 §14 | `loc_tama`, `loc_hut`, `loc_table`, `loc_haven_hesk`, `loc_hesk_light`, `loc_halved_isle` |
| `npc_` | people and entities: full name where the code gives one | 03 §15 | `npc_mara`, `npc_lady`, `npc_perrin`, `npc_hesper`, `npc_nell_wick`, `npc_keeper_wick` |
| `item_` | goods, gear, keepsakes, cosmetics | 05 D6 | `item_die`, `item_diving_bell`, `item_ships_boat`, `item_kestrel_lamp` |
| `fac_`, `lore_` | factions, lore concepts | 03 only | `fac_lantern_guild`, `lore_sleeper` |
| `art_`, `aud_`, `mus_`, `sfx_`, `ui_`, `tech_` | look, sound, interface, tech | 02 only | `ui_hud`, `mus_*`, `tech_*` |
| `CL-*` | clue ids, kept exactly as in `src/clues.js` | 03 §8.2 | |

**Note.** Almost all `npc_`, `loc_` and `item_` ids were assigned by this bible: the code has no such ids. Each file's register says
which code symbol or name each one was derived from.

## 4. Consistency and cross-reference audit

### 4.1 Resolved during the audit (edits made to the five files)

| # | Issue | Resolution |
|---|---|---|
| 1 | 03 named the endings descriptively (`ending_long_sleep`, `ending_your_seat` …); 01 and 05 used the code keys | 03 renamed to the `table.js ENDINGS` keys: `sleep, dreams, rises, tune, sit, leave, clean, heavy` |
| 2 | 03 used short `npc_` ids (`npc_bram`, `npc_juno`, `npc_sabe` …); 01, 04 and 05 used full names | 03 renamed to the full-name ids: `npc_bram_coyle`, `npc_odile_marr`, `npc_old_tansy`, `npc_juno_cray`, `npc_teodor_sill`, `npc_nell_wick`, `npc_old_sabe`, `npc_ambrose_teague`, `npc_captain_vosk` |
| 3 | 04's `npc_wick` could be read as Nell Wick the go-between | Renamed to `npc_keeper_wick`: the keeper of Wick's Rock (`landmarks.js` `lm: 'keeper'`), a different person |
| 4 | Three ids for the Table's place (`loc_table`, `loc_table_by_water`, `loc_table_by_the_water`) | All are now `loc_table` |
| 5 | `loc_cup` and `loc_the_cup`; `loc_kestrel_site` and `loc_kestrel` | Now `loc_the_cup` and `loc_kestrel` (04's forms) |
| 6 | 03's `loc_stratum_home_sound` | Now `zone_s0_home_sound` (04's zone id) |
| 7 | 03's `item_bell_gear` | Now `item_diving_bell` |
| 8 | 01 said "Let Mara throw" was an untraced dice roll | Checked in `main.js` (`ch.id === 'mara'`): there is no roll. It sets `story.maraTried`, shows one line, and the Table opens again without that choice. 01 is corrected |
| 9 | 01 §9.4 said "five stories" and then six | Six: `feast, widower, mason, naturalist, choir, smuggler` |

### 4.2 Cross-references checked and consistent
- **Regions:** the same six `region_` ids in all five files. 05 adds `region_deep` for the deep seas, a stratum and not a region.
- **Main goals:** 21 `MAIN_GOALS` in 01 and 05, with ids matching `src/objectives.js`; reward total 461 (checked against the code). 01 records that older docs say 16.
- **Threads:** the same seven `quest_thread_` keys in 01, 03 and 05 (`bell, coin, colour, hollow, music, house, captain`).
- **Dread:** `stageOf = min(4, floor(dread*5))` (`palette.js:63`) and `LULL_CAP = 0.45`, the same everywhere they appear.
- **The fog bank:** R 210 in every file, and `BANK_FAR = 48` (`main.js:1225`). CLAUDE.md's "about 50" agrees.
- **The hut's distance:** 04 (r 765, Crag Velay) and 05 ("5 to 7 cells", cell about 110) agree; both note that `HOIST_GUIDE` says 4 to 6.
- **Places:** 30+ `loc_` ids are shared by three or four files (`loc_tama`, `loc_hut`, `loc_halved_isle`, `loc_haven_hesk`, `loc_hesk_light`, `loc_sunken_street`, `loc_throwers_wreck`, `loc_ribs`, `loc_glass_lagoon`, the six named places …) with no spelling drift left.
- **Walkthrough against mechanics:** every walkthrough step in 05 B1 points to a `quest_` id that exists in 01 §17 and in `objectives.js`. Perrin's five letters (`perrin_crown/free/lantern/reef/drowned`) are done by each region's gear clue (CANON 2026-11-23) in 01 §14, 04 §5 and 05 B4.
- **Safety:** all five files were scanned for injected instructions, URLs and secrets. None were found.

### 4.3 Possible code issues found (reported, not fixed: the code was not touched)

| # | Where | What | Evidence |
|---|---|---|---|
| C1 | `src/systems/interact.js:265` | The go-between's toast still says **"Ines comes back from the quay"**. CANON 2026-11-24/28 renamed the go-between Nell Wick (Ines is the widow in `harbourlife.js`) | `hands.js:32` `gobetween: { name: 'Nell Wick' … }` |
| C2 | Full-game end card | CANON 2026-12-02: "The full game keeps its harbour end card". In the code, `showDemoEnd` is reached only in the demo branch, so the full game shows no end card after the diver | 05 B2, C2 |
| C3 | `seaGate` | `tideFalling = true` is passed, so the S4 tide condition is always met (a remnant of the tides) | 01 §25 |
| C4 | `drownedOpen(tide)` | Uses `tide < 0` against `waterAt()`, so the Drowned planks open only on low-water nights. Possibly intended; confirm | 01 §25 |
| C5 | `regions.js` comments | Stale tide wording (`REEF_SLICK_TIDE`, "below half") | 01 §25 |
| C6 | `regionsSeen` | Counts `deep` and `home`. Intended? | 01 §25 |
| C7 | Electron | `electron/package.json` describes and packs the **demo** by default | 02 U11 |

### 4.4 Docs that disagree with the code (the code wins; the docs are stale)
- `docs/STORY_MASTER.txt` says the threads come "from the seed". They are picked per save (`threads.js pickForSave`, CANON 2026-11-28).
- `docs/STORY_MASTER.txt` says there are 12 fragments. The code has **16**.
- `docs/HOIST_GUIDE.txt` puts the hut 4 to 6 cells out. The code has 5 to 7.
- `docs/WORLD_REDESIGN.md` has tide gates. These are superseded by moon low water (`calendar.js lowWater()`).
- Older docs say 16 main goals. There are 21.
- 02 §0.4 has an 11-row doc-against-code ledger for the look and the sound (for example: the default ocean style is index 5, "Chop facets"; the log has four bookmarks, not three; `public/audio` is 19 MB against a 10 MB doc budget).
- `companion.js` is the deck cat or gull, not Mara (a trap for readers going by the AREAS list).

## 5. Remaining open and unverified items, by category

### 5.1 Owner only (CANON §8 and owner-reserved): listed, never filled in
- The six ending texts in `src/table.js` are drafts. **What The Long Sleep does to the world is open** (the code today wakes you on a morning off Tama).
- Drafts for the writer: Perrin's five letters (`perrin_*`), the six `EPILOGUE` lines, the seven `CL-T-*` thread clue lines, the credits (`#credits` names).
- The truth behind four of the seven threads (`coin`, `colour`, `hollow`, `house`): the canon and code state truths only for `music`, `captain` and `bell` (03 §8.6).
- `docs/proposals/LORE_BIBLE.md` owner-reserved items B-01 to B-21 (listed one line each in 03 §14).
- Also left unfilled (`ARCHITECTURE_AND_LORE_GUIDE.md` §1): what her book says at the very end, whether the hut changes on later visits, whether any ending touches what Mara is, and the 18 `[IDEA]` slots in `STORY_MASTER.txt`.
- Never to be resolved casually: Perrin's nature, the diver's identity, what the Edge's shapes are, whether the ghost ships are earlier sailors.
- C2 above (the full-game end card) needs the owner: is CANON or the code right?

### 5.2 Source conflicts awaiting a decision
- **Tama's bell count:** sources say "fourteen", one stroke, two strokes, "twelve, every day", and "two strokes every hour". The noon-bell stroke count is open (01 §25, 03 §14).
- **Old Sabe:** CANON 2026-11-26 says Hesper "knew Sabe of Galra". On seed 1337 the seeded code puts Sabe at Haven Monar; Harbour Galra exists on this seed as a separate harbour. The harbour names are seeded, so the CANON line may not hold on every seed.
- **ABY-0010 and ABY-0037** contain "Eye" and "It has watched you since the first harbour". Whether these are ever shown to the player is unverified (RULES on never explaining).

### 5.3 Mechanics not traced in depth (01, 05)
- Whirlpool parameters; harbour sleep and sale formulas; `abyss.js` effects; the ghost ships' behaviour (CANON 2026-12-02); all six `namedplaces` effects.
- Whether a throw of exactly 10 shifts dread. What the diver scene says. Mara's village-memory lines.
- The Charter Road's "no founder" claim never applies in practice (`docs/guide/COHESION_REVIEW.md`). Questions 2, 4, 5, 6 and 7 have thin payoff seams (same source).
- Dead or trial code: the `tabletop.js` encounter cards (out of play, CANON 2026-11-19) and `landing.js` (`?landing=1`).
- **Seed-1337 forced first throw = 5** (`story.fate`). This was found by re-implementing `hash2` and `mulberry32` by hand, not by running the game.

### 5.4 World (04)
- Which goal opens the wall the hut lies behind (the hut is at r 765; chapter III's wall is at 820).
- Coordinates not resolved: the Bell Below, the thread sites, the fishers' marks, the still Guild light, the tune and slick gaps on the 1650 ring.
- The Edge's position is dynamic; whether a hard world edge exists; the meaning of the `edgeworld` axis; the race isle (derived, not run).
- Planned in docs but not built: the Surrender (R3) and the Island That Moves (D2). `LORE_EXPANSION` LX-01 to LX-23 and the shanty are proposals only.
- The coordinates came from the world functions run under a Node stub of three.js, not from the game. Grid cells are exact; rings, lanes and the Charter Road line are schematic.

### 5.5 Look, sound, interface, tech (02 U1 to U12 and gaps)
- Unverified: affine texture warping looks unimplemented (`psx.js` has no affine path); island radii against ART_SPEC; ART_SPEC §6 against `landmarks.js`; the title music; the "tune is kept" melody; font licences; mobile performance; the lamp's default label; the full list of `state.story` keys; save size and load time.
- Gaps: no captions, no colour-blind support, no text-size setting, no mobile fps or memory budget, no unit tests, CI or save-migration test, no top-level save version, no save export or import, a single save slot.

## 6. File summaries

**01 Mechanics & systems.** Starts from the loops (sail and trim in 30 s; a delivery run in 5 min; a region and its clues in an hour; the endgame
at the Table) and goes system by system with constant names and `file:symbol` references. Strongest: dread, low water, economy and
trade pressure, combat and sinking, the Table (book weighting: earlier throws ±3, the Kestrel lamp halves a bad weight, deeds ±2, a total
within 3, a natural 1 or 20 stands), and the 35-row coupling matrix. Thinner: the whirlpool, the named places, harbour sleep and sale.

**02 Art, audio, UI & tech.** The PS1 pipeline in numbers, five dread keyframes with hex, palettes by region and house family, camera
specs; audio buses, stems by dread band (`MUSIC_BANDS [0.36, 0.45, 0.52, 0.64, 0.78, 0.9]`), the Two Players' placed music, a full cue
table with silent twins; UI flows and ASCII HUD and harbour-board wireframes (no gold on the HUD, CANON 2026-12-02); the layer map, the
boot and frame loop, the save schema and migrations, URL flags, build targets, budgets, testing. Ends with an honest per-discipline
assessment.

**03 Lore, world & characters.** Keeps two layers side by side: the truth under the game (the sleeper, the dream that is not its first, the
die) and what the player is ever told. Has a timeline, the regions as cultures with sayings and house families, the mysteries (seven
questions with clue ids, small wrong things, lost sailors, the Edge, the threads, fragments, R.'s and Perrin's letters), the cast with
voice samples by STORY_MASTER id, relationship diagrams, the endings, a glossary and cut content.

**04 World map & regions.** Seed-1337 coordinates in state units, measured from Tama. Covers the strata with their dread bands and walls,
the sector-to-region grid, three ASCII maps (the whole sea, Home Sound, the Halved Isle's bank) with scale and legend, two Mermaid
gate diagrams, a catalogue of 43 harbours and every hand-made place, wreck, shallow group, cave and lane, the barriers and passes,
hazards by zone, adjacency and environmental storytelling.

**05 Player guide & walkthrough.** Part A teaches play from the first minutes with Mara up to advanced trade and survival. Part B walks the
21 goals in order, then the opened sea, Perrin's letters, the seven questions, side content (patrons, threads, wrecks, hands,
Haven Hesk, the Charter Road, the Sunday race, tavern games), decisions, challenges, every Table ending and a post-game checklist. Spoiler
levels are marked on every section.

## 7. How this bible was made and verified
- Five agents wrote one file each, reading the code (grep and excerpts) and the docs. 04 ran the world-generation functions under a
  three.js stub to get the seed-1337 coordinates. No game build, browser or smoke test was run, so nothing about feel, timing,
  rendering or sound was checked.
- The audit compared the id sets across the five files, the shared numbers (dread, fog, goals, the hut's distance, rewards) and the
  walkthrough-to-mechanics links, and spot-checked claims against the code (the ENDINGS keys, the `mara` choice, `BANK_FAR`, `stageOf`,
  the hands' names).
- The Mermaid blocks (19 in all) were not rendered, so a syntax slip is possible. The ASCII maps were not checked against a screenshot.
- Keep it fresh: when `CANON.md` gains a decision or the code changes a system, update the matching file and this index's §4 and §5.
