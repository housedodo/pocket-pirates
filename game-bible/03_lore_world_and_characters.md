# HOIST Game Developer Master Bible, file 03: Lore, World and Characters

Status: written 2026-12-04 from `docs/CANON.md` (the authority), `docs/RULES.md`, `ARCHITECTURE_AND_LORE_GUIDE.md`,
`docs/STORY_MASTER.txt` (built from commit 811e34b, 2026-12-04), `docs/STORY_EXPLORATION.txt`, `docs/PROGRESS.md`,
`docs/QUOTES.md`, the three lore proposals, and the code (`src/`). Read-only research; nothing in the game was changed.
Full game focus. The demo (`window.__BUILD === 'demo'`) is a different game and is no longer tested (CANON/CLAUDE.md, 2026-11-28).

---

## 0. How to read this file

### 0.1 Marks used in every section

| Mark | Meaning |
|---|---|
| `[CANON]` | Stated in `docs/CANON.md` (a dated decision or a section). The owner decided it. |
| `[CODE]` | Verified in `src/` while writing this file (file named). The code is the truth when docs disagree. |
| `[SM XXX-0000]` | A line that is in the game, by its `STORY_MASTER.txt` ID. Quoted lines are exact. `was XXX-0000` means retired (not in the game any more). |
| `[DRAFT]` | Text in the game that the owner or writer has not signed off (CANON section 8 and `docs/WRITER_TODO.txt`). It plays, but may change. |
| `[PROPOSAL]` | Appears only in `docs/proposals/*` or in `STORY_EXPLORATION.txt` as `[IDEA]`. Not canon, not built, unless a CANON row or code says otherwise. |
| `[CUT]` | Removed on purpose. Kept in the docs so nobody suggests it again. |
| `[IN-WORLD CLAIM]` | Something a character says. It may be wrong, and the game never confirms it. Never treat it as canon fact. |
| `[UNVERIFIED / OPEN QUESTION]` | I could not confirm it, or it is open and ONLY the owner decides. Never fill in. |

### 0.2 Authority order

1. `docs/CANON.md` (wins over every other doc; "If this page and another document disagree, this page wins and the other is a bug").
2. `docs/RULES.md` (how to write; the story rules are RULES 1 to 11).
3. The code (what the game does today). `CLAUDE.md` says the code is the truth for the "how the game is now" list.
4. `STORY_MASTER.txt` section J (every shipped line, with IDs) and sections B to I (older hand-written parts; several are stale, see 14.3).
5. `STORY_EXPLORATION.txt`, `PROGRESS.md`, `QUOTES.md` (design history, partly superseded).
6. `docs/proposals/LORE_BIBLE.md`, `LORE_CONNECTIONS.md`, `LORE_EXPANSION.md` (proposals; see 0.4).

### 0.3 The telling rules that bind every lore statement in this bible (RULES 1 to 11)

- Horror is implied, never explained. A wrong detail plus an ordinary reading. If a line explains, cut the line (RULES 1).
- Bright reading first (RULES 2). Never resolve a storyline casually (RULES 3). Only the owner decides canon (RULES 4).
- Only one ending is happy: the tune (RULES 5, CANON 2026-11-11).
- Banned in anything the player reads: **lid, eye, sleeper, Lady, "kept soft", "Mara is from"**. One exception (CANON 2026-11-18): "the Eye" may be
  named only at the very bottom of the dread, as the player's own word for what they see; the thing has no true name. Before the hut is known: no
  "she", "the hut" or a number about it (RULES 6; `clueLint` in `src/clues.js` checks the clue lines). This bible uses those words freely because it is
  backstage; **nothing in section 2 may ever be quoted to a player**.
- Mara never explains and never confirms; one or two short lines; at most one remark per clue (RULES 7).
- A wrong thing happens once (RULES 8). Lines are short, one idea each (RULES 9). The village's name is never written anywhere (RULES 10).
- The game never points at goals (RULES 11) and never marks where two sources agree (RULES 23a): the player makes the connection.

### 0.4 The three lore proposals: what they are

`LORE_BIBLE.md` (L-01 to L-42) was **adopted 2026-11-18** by the owner ("add the lore proposals"); CANON row of that date lists the picks. Every adopted line
is a draft in `src/customs.js` (CUST-xxxx IDs). `LORE_CONNECTIONS.md` (links A to D plus three small things) was **adopted 2026-11-19** (CANON row of that
date); built in `customs.js`, `places.js`, `systems/rletters.js`, `chest.js`. **`LORE_EXPANSION.md` (LX-01 to LX-23 and the shanty "Heave Her Home, Boys",
2026-11-21) is NOT adopted and NOT built**: grep of `src/` finds none of its text, and CANON has no row for it. Treat it as `[PROPOSAL]` only. Its own
architect's review lists seven problems (bell counts, "We were above water once", the ferryman, "It is sleeping", the arrivals log, the shanty chorus
half-answering Q1, the new ship name Plover); none is resolved.

### 0.5 Demo boundary, once

The demo ends at the first throw at the hut and the diver (CANON 2026-11-11, 2026-12-02). It has no dread, no Table, no threads, no Drowned (RULES 24b/29).
Everything in this file is **full game** unless a line says "any" (shown in the demo too). Gates in `customs.js`: `any`, `full`, `hut` (full game, after the first throw).

---

## 1. The two layers: what is true, and what the player is ever told

The whole design is a gap between a short canonical truth (CANON section 2) and a world that only ever shows ordinary details with one flat wrong thing
(ARCHITECTURE guide "the shape of a wrong thing"). The table keeps both explicit.

| Truth (backstage, `[CANON]`) | What the game shows instead (the told layer) | Where it is carried |
|---|---|---|
| The sea is a closed eyelid; something under it is asleep (`lore_sleeper`). Dread is it stirring. | Colour drains, music loses stems, people repeat themselves, the wind drops. Dread follows where you are, never when (CANON "earlier"). The Eye is named only at the very bottom of the dread. | `palette.js` STRATA, `abyss.js`, `layers.js` |
| The world is the sleeper's dream (`lore_dream`), not its first; this is the longest she has slept, so this dream stays (2026-11-12). | "On the old charts" (L-03), a chart in a drawer with islands that are nowhere, a calendar for a year that never was, an old fisher who remembers two moons, deep sectors renamed ", again". | CUST-0006, CUST-0013, HLF-0134 to HLF-0137, `sectors.js` |
| The Lady keeps it asleep with the die (`lore_die`); each low throw is a moment it nearly woke; the world pays somewhere. | A silent old woman, a bone twenty-sided die, candles (one more per low throw), a book. Greeters after a low throw say the sea or weather first, then "a low one". | `hut.js`, `greetings.js`, HUT-0012, GRT-0141 to GRT-0145 |
| Tama is home because it is where the sleeper is kept gentle: the bells ring softly. | "We ring it gently here. It carries further that way." The Crown finds Tama's bell too soft to count by. RING SOFTLY on a bell's rim. | CUST-0001, CUST-0011, HLF-0139 |
| Others sat at the table before you; some did not leave (`lore_previous_sailors`). | Two berths, a bronze hook already in the catch, a hole already dug; later in deep dread a man on a wreck, a cut line, a man digging. The Kestrel crossed off a list. The Marigold's log. R.'s bottles. | `clues.js`, `systems/lostsailors.js`, PLC-0069, PLC-0050 |
| Mara is an entity the sleeper made; her village was part of an earlier dream that came over into this one. She stays a mystery forever (2026-11-12, 2026-11-18). | A cheerful first mate who "remembers" a bell, a street that runs down to the water, a blue door, a name she will not say. Nobody but the captain sees or hears her. | `table.js MARA_MEMORY`, tells: MAIN-0305, 0307, 0308 |
| Who counts? YOU. The Lady does not tell sailors apart; they are all one, "the sailor". Every throw by every sailor was the same one (the player); it mattered here and never in the grand scheme; the dream resets, the next one comes and throws (2026-11-12, 2026-11-18). | Ledgers everywhere with the Gull already in them; a clerk's note that numbers never go above nine; WHO COUNTS? with YOU under it, every line above ending with the same word. | PLC-0022, PLC-0072, MAIN-0311 |
| The Two Players keep the Free Cays asleep with their song; they sailed, refused to throw, and found the tune soothes the sleeper (2026-11-12). | Teo's guitar on a sandbar, Ilse's violin on a rock, forty years, never met; "the dark keeps quiet while somebody plays". Dread there capped on a still night. | PLC-0026, MAIN-0310, `systems/lullaby.js` |
| The Pained Raven (Other Captain's ship) is empty; it was a normal sailor's ship that the dread changed; it is not old, not rotten, as if time never touched it (2026-11-12). | "A ship like yours. The wrong colours. When you look again, it is lower in the water, and still." | TMOD-0038, CL-T-captain |
| Previous sailors who went mad and vanished somewhere in the dread, "a never-ending nightmare" (2026-11-12). | See the three lost sailors (section 8.4). Nothing says they are sailors. | LOST-0010 to LOST-0013 |
| The Eye (the sleeper) awakes if you linger at full dread: you wake off Tama. Not an ending. | A huge eye opens, the screen whites out, "You wake on the deck. Harbour Tama is in sight and the sea is blue." | ABY-0039, `abyss.js` |

**Honest trade-off note (for the lore writer).** The strength of this design is that every wrong thing has an ordinary reading. The cost is that the told layer
cannot be audited by reading the shipped lines alone: the truth is only recoverable from CANON. The proposals in `LORE_CONNECTIONS.md` (links A to D) are the
sanctioned way to add connective tissue without breaking that; each keeps two readings.

---

## 2. Cosmology (backstage truth, never said)

All of this section is `[CANON]` section 2 and 3 unless marked. None of it is said to the player in these words.

### 2.1 The sleeper and the dream

- **`lore_sleeper`**: something under the sea is asleep. The sea is its closed eyelid. In the game's own words the player may only ever reach "the Eye" at the bottom
  of the dread, and the thing "has no true name" (CANON 2026-11-18). It is not a villain with a motive (guide "Do not": no named monsters, no cultists, no tentacles).
- **`lore_dream`**: the world the player sails is the sleeper's dream. It is **not the first dream**. This is the longest she (the sleeper; the pronoun is used in CANON 2026-11-12
  "this is the longest she has slept") has slept, "so it stays" (CANON 2026-11-12, "What the fragments tell").
- **Dread is the sleeper stirring** (CANON 2). The worst full-dread effects are "its dreams leaking" (`STORY_MASTER` B; original seeds in `PROGRESS` 4).
- **`lore_previous_dream`**: an earlier dream. Mara's village belonged to it and "came over" into this one (CANON 2026-11-12). What else came over is not stated.
  The Edge's far shapes (a hooded figure with nothing in the hood, a head on its side with one eye open, a tower at wrong angles, pillars that never get smaller, sunk
  arches) are placed past the lip (CANON 2026-11-12). STORY_MASTER K4 c ("the statues are what is left of the earlier dreams") was an assistant suggestion,
  not a decision, per `LORE_BIBLE` A-03. `[UNVERIFIED / OPEN QUESTION]` what the Edge's shapes are.
- **`lore_loop`**: the table loop. WHO COUNTS / YOU means every throw by every sailor was the same one, the player. "It mattered here and never in the grand scheme: the dream
  resets, the world changes, the next one comes and throws, the loop repeats. Never said." (CANON 2026-11-18, "The Table by the Water, arriving").

### 2.2 The die, the Lady, the book, the table

- **`lore_die`**: a bone twenty-sided die, yellowed, in a hut on an island four to six cells from Tama (the hut), and again at the Table by the Water. The die is
  "still the die": understanding changes what you can do, never the number (CANON 1; guide X1-7).
- **`npc_lady`** (the Lady, also "the woman at the table"): never speaks (CANON earlier, 2026-11-13: "She may be seen"; "she nods", "she does not look up"). Throws the d20
  to keep the sleeper asleep; writes every low throw in a ledger (`lore_book`). Her face and voice are never shown.
- **`lore_book`**: "her book" is the Lady's ledger; every throw is kept with its day (`state.hut.rolls`). It is read once, in Your Seat; elsewhere stays closed (CANON 2026-11-18).
  What the book says "at the very end" is `[UNVERIFIED / OPEN QUESTION]` (STORY_MASTER H, LORE_BIBLE B-06).
- **`lore_table`**: there is no founding story of the table (L-04, adopted as a rule only). The table appears at the hut (inside a hut "too big for the hut") and, painted, as the
  Table by the Water; sources disagree where "her table" is (STORY_EXPLORATION X11 SET-4, a `[PROPOSAL]`-era design set).
- **`lore_candles`**: "one more for every low throw" (`hut.js candles()`; CANON 7). **`lore_far_chair`**: a dark shape in the far chair, "the first time she is seen in the game" (CANON 2026-11-18).

### 2.3 Cosmological rules of the dread (`[CODE]`)

- Dread is derived from distance by stratum and the worst-ever reached lingers (`palette.js STRATA`; CANON "Dread follows where you are, never time"). Home Sound is exempt: the floor
  that keeps dread at 85 percent of the worst ever fades out between 600 and 450 from Tama (CANON 2026-11-23, "Home Sound is home again").
- A low hut throw adds dread everywhere for two days and shifts prices (guide matrix row 2: `dreamShift`), but "a low throw's dread is not felt inside Home Sound" (`homeShift`). The trial
  that lands the cost on one other harbour (`?landing=1`) waits on the owner (LORE_BIBLE B-13). `[UNVERIFIED / OPEN QUESTION]` whether it ships.
- The Cays' night quiet: `systems/lullaby.js LULL_CAP = 0.45`; the Two Players cap the Free Cays' dread below it on a still, stormless night.
- "After Good Dreams there is no dread at all, anywhere" (CANON 2026-11-19; `main.js dreamsKept`).

---

## 3. Era timeline

**Honesty first.** The game never orders the earlier sailors (L-01, adopted) and "the past is measured in people, then in things" (L-02). CANON gives a *relative* order of layers, not
dates. The table below is an ordering of layers, not a calendar. In-world numbers ("forty years", "two hundred years") are `[IN-WORLD CLAIM]`s.

| Layer | What is true or claimed | Source | Status |
|---|---|---|---|
| E0 earlier dream(s) | The sleeper has dreamed before. This is not the first dream. Mara's village belonged to the previous dream. | CANON 2026-11-12 | `[CANON]` (how many dreams, how they ended: `[UNVERIFIED / OPEN QUESTION]`) |
| E0b the "old charts" | The world speaks of what was before as "the old charts" or "older than the lamps". Places were not always called what they are now. | L-03; CUST-0006, CUST-0013; GRT-0146 to GRT-0148; NEWS-0019 | `[CANON]` (adopted draft lines) |
| E1 the table | The table and the die exist; no founding story is ever told. | L-04 (rule) | `[CANON]` as a rule of telling |
| E2 earlier sailors, never ordered | The Kestrel (crossed off the Grey Tooth's list), the Marigold's captain ("Day 31. A 1 at the hut. Nothing happened. I was relieved and ashamed."), R. (bottle thrower), the three lost sailors, the Other Captain / Pained Raven's captain, whoever K. was. "Ask three people which went down first. You will get four answers." | PLC-0069, PLC-0050, CUST-0004, L-01 | `[CANON]` that they existed; order `[UNVERIFIED / OPEN QUESTION]` by design |
| E2b the Two Players "sailed too", refused to throw | They played the song entering the dread and found it soothed the sleeper; they keep the Free Cays asleep. | CANON 2026-11-12 | `[CANON]` |
| E3 the current dream | The longest sleep; "this dream stays". Mara's village has come over. | CANON 2026-11-12 | `[CANON]` |
| E3b in-world figures | "Forty years, never met" (Teo and Ilse). "Going back two hundred years" (the farm's egg-wrapper ledger page). "Older than my grandmother, older than the lamps." | PLC-0026, HLF-0101, CUST-0005 | `[IN-WORLD CLAIM]` only |
| E4 this voyage | A captain and Mara sail the Merry Gull from Tama. Day counter and a weekday (Sun) drive the harbour weeks; the moon runs 16 days; low-water nights follow the new and full moon. | CANON 2026-11-18, 2026-11-26 | `[CANON]`/`[CODE]` |
| E5 after the Table | Endings (section 11). Her book is "read once" in Your Seat: "every voyage, every dream before, the horror and the happiness, all of it; nothing is described." | CANON 2026-11-18 | `[CANON]` |

```mermaid
timeline
    title HOIST layers (ordering only, no dates are canon)
    section Before this dream
        Earlier dream(s) : the sleeper dreamed before : Mara's village stands in one of them
        The table and the die : no founding story is ever told
    section Sailors who came before you (never put in order)
        Earlier sailors : the Kestrel crossed off a list : the Marigold's captain : R. throws bottles : two berths, a hook, a hole : the three who went mad : the Other Captain
        The Two Players : sailed too : refused to throw : found a song that keeps one water asleep
    section This dream (the longest sleep, it stays)
        Mara's village comes over : Mara is made, never said
        The voyage begins at Tama : Perrin's riddle : the hut : the first throw : the diver
        The voyage goes outward : seven questions : the Edge once : the Table by the Water
    section After
        An ending : close the voyage or go on : Your Seat reads the whole book
```

---

## 4. The shape of the world

### 4.1 Strata and the dread stages (`[CODE]` `src/palette.js`)

`stageOf(dread) = min(4, floor(dread*5))` (index 0 to 4). **CANON's "stage n" means stageOf + 1** (CANON 2026-11-12/16 notes): so "stage 3" is dread 0.4 to 0.6 (index 2) and "stage 4" starts at dread 0.6; "below stage 3" is the cap 0.45.
Tone names (STORY_MASTER B): 0 Sunny, 1 Off, 2 Wrong, 3 Eerie, 4 Cosmic.

| Stratum | Radius from Tama | Dread | What opens it | Tone |
|---|---|---|---|---|
| S0 Home Sound (`loc_stratum_home_sound`) | 0 to 450 | 0 to 0.12 | nothing | cosy; dread is not felt here |
| S1 The Shoals | 450 to 800 | 0.12 to 0.28 | Rudder 2 or any bought chart | harbours write things down |
| S2 Trade Belt | 800 to 1150 | 0.28 to 0.45 | Lantern 1, Hull 2 | |
| S3 The Slack | 1150 to 1550 | 0.45 to 0.62 | Lantern 2 | other people's traces |
| S4 The Dim | 1550 to 1950 | 0.62 to 0.82 | Hull or Sails 3 (and the walls after the throw) | sources disagree on purpose |
| S5 The Lid | 1950 to 2400 | 0.82 to 1.0 | three regions read (a region is "read" through its diving-bell or ship's-boat clue, CANON 2026-11-23) | the Sunken Street, the Table at (1377, -1966), 2400 from Tama |

Walls (CANON 2026-11-19): the chapter fog holds until the first throw; after it, a fog wall at 1650 (opened by the lens lantern and hull or sails of 3, or by four other ways: a still-beam Guild light at night, the tune on a still night at a gap, a slick of glass water, the lamp out at night steering for a harbour beyond) and at 1950.
The word "Lid" in the strata table is a developer name; never player text (RULES 6).
Source for the names: `STORY_MASTER` D4 (some details in that block are stale: it says tides; there are no tides, CANON 2026-11-26).

### 4.2 Time and calendar (`[CANON]`, `systems/calendar.js`)

No tides, no tide clock. The sea draws back only on the nights round a new or a full moon ("low water nights": Bell Below, Tide Rocks, Throwers' Wreck, Sunken Street, Drowned planks). The moon goes round in 16 days
in the real order; eclipses happen now and then (copper full moon; a black sun at noon; far out a black sun brings "the Eye's stars"). The weekday shows beside the clock ("Sun"); the Ship's book dateline reads "Sunday · day 14".
Weekly rhythms: Wednesday market day (+25% sell), Thursday whale migration, Friday floating market and the paper, Saturday lantern night, Sunday regatta off Tama (CANON 2026-11-17/19).

### 4.3 The map in one table (regions are wedges round Tama, `[CODE]` `sectors.js`)

Tama's own sector reads `home`; beyond it the wedge decides, with mixed water between wedges. Crown north (a = -80), Free Cays east (12), Reef south-west (120), Lantern west (188); the Drowned sit beyond dread 0.72 (about 1580 out).
Haven Hesk and the Halved Isle stand in the Lantern (west) water at about (-1231, -217).

---

## 5. Regions as cultures and factions

Each region (CANON 2026-11-13) has its own light, things on the water, customs, a house family, a thread, a bell-or-boat clue, and rules readable from what is seen. Faction ids and colours `[CODE]` `sectors.js FACTIONS`.

### 5.0 The shared facts

- **The one pronoun problem.** Every region is told apart by what it *keeps*: the Crown keeps books, the Cays keep a tune, the Reef keeps wrecks, the Guild keeps lights, the Drowned keep things (and "are never thanked").
- **House families** (`housefamilies.js`, `world.js REGION_FAMILY`, CANON 2026-11-27): home and Free Cays: chattel houses; Crown: Willemstad gables; Lantern: Bermuda cottages; Reef and Drowned: stilt houses (the Drowned built in the marble of a lost civilisation: temples, stoa, tholos, broken columns; "who built it is not said", CANON 2026-11-28). One palette per harbour; tavern, church, tower, warehouse follow the family. Village-style landmarks (windmill, pagoda, torii, hull hall) and lighthouses stay.
- **Flora by region** (CANON 2026-11-28): home and Cays lush; Crown dry and windswept; Lantern planted (fan palms, royal palms); Reef scrub; Drowned almost bare; nothing green in the fog bank.
- **Mara's one remark per region** (L-34, `customs.js MARA`/`HUSH`): she stops making it once the dread rises past a per-region threshold (home 0.3, Crown 0.3, Cays 0.45, Reef 0.35, Lantern 0.35, Drowned never).

### 5.1 Home Sound and Tama (`region_home`, `loc_tama`, `loc_velto`)

- **Culture.** The control group. It is where "normal" is learned so every other region can be told apart (STORY_MASTER F3; L-05: Velto stays "the plain harbour", with no clue and no earlier-dream fragment).
- **Tama** (`0,-1`, "Harbour Tama"): a red-and-white lighthouse, long wooden pier, the harbourmaster who hands out Perrin's letters, the shipwright, a bell that rings gently. Sunday festival. Resident: Ada the baker. Not a Crown town though its sector's faction defaults to Crown (`sectors.js`: `home ? FACTIONS.crown`); `regionAt` reads `home`.
- **Velto** (`-2,-1`): fishing village, about 265 from Tama, "the partner of several home stories"; resident Tilda and her dog.
- **Sayings.** CUST-0001 (Tama netmender) "We ring it gently here. It carries further that way." CUST-0002 (Velto harbourmaster) "Velto. Nets, gulls, pie. Mind the second step." CUST-0003 (old salt) "In my day you did not go past hearing. Past where the bell carries." CUST-0004 (fisher) "Old wrecks? Ask three people which went down first. You will get four answers."
- **Customs that carry lore.** The noon hush: from 11:30 to 12:30 within the bell's reach the Sound's lanes run at half strength (M-HOME-1). Tama's bell swings at noon, one stroke (guide matrix; `systems/noonbell.js`). Three fishers' marks where two tall things line up (M-HOME-2). Dusk gulls fly to Tama (M-HOME-3). A Sunday race for a purse (P-HOME-4). Starter treasure isle: Hollow Cay Galen (`1,-1`).
- **Thread.** None (the bell thread belongs to the Lantern; the clue CL-T-bell gives Q5 away from home).
- **Places in this water:** the Grey Tooth, the Drowned Bell (in Tama's own sector since 2026-11-18), Hollowgreen, Wick's Rock, the Glass Lagoon sits in the Free Cays side (`CL-LAG-a` is region `free`), the Kestrel's wreck (offshore, `secrets.js`).
- **Mara's remark:** CUST-0057 "Velto again? Good. I like a place that stays where we left it." (at Velto, second visit, below dread 0.3).

### 5.2 Crown Traders (`region_crown`, `fac_crown_traders`, colour `#4a7fd8`)

- **Role / question.** Region of records: Q1 (who counts), Q4 (what a throw costs). "Tidy, official, proud. The clues are paperwork" (STORY_EXPLORATION). Where the Gull is already written down.
- **Culture.** Talks in lines, books and buoys: a clean line, a black line, the master's line left blank. Between the buoys "you are in the book"; outside them "you are weather". Loud bells you can count from the next island; they find Tama's bell "too soft to count by". Reckoning Day (a paper item). Prints the Friday paper (CUST: "SET AND PRINTED in the Crown", NEWS-0056). Shared record (`regions.js crownRec`): +5 percent pay per clean line up to +25, -15 percent per black line.
- **Sayings.** CUST-0009 "Between the buoys you are in the book, Captain. Outside them you are weather." CUST-0010 "Clean lines, calm water. My father said it, and his." CUST-0011 "Tama? Your bell is too soft to count by. Ours you can count from the next island." CUST-0012 "Out past the lanes? That is off the book, Captain." CUST-0013 "On the old charts this quay had another name. The old charts are wrong about a lot." CUST-0014 "Fog bell? Ours hangs on the Fort. You can count by it." CUST-0068 "The archive was here before the Fort. We built the Fort round it." CUST-0069 "A governor started the archive. Nobody can find his portrait. Nobody can find his name." (the two disagree on purpose: link A, every ledger may be a copy).
- **Sights on the quay.** CUST-0036 painted buoys, outermost still wet. CUST-0037 "two cups. He only ever drinks from one." CUST-0038 (after the hut) a small twenty stamped in the margin, "For luck, he says." CUST-0050 the old hitch on the customs bollard.
- **Mara.** CUST-0058 "Another stamp, Captain. I am starting a collection."
- **Mechanics as lore.** Timed deliveries with deadlines and a pennant struck per hour (M-CROWN-1); customs cutters (MAIN-0313 black line, 0314); the Crown's almanac counts the nights to low water; one run whose line is already written black (P-CROWN-5, once, full game).
- **Threads (CANON 2026-11-12):** the Ferryman's Coin (`quest_thread_coin`) and the Strange High House (`quest_thread_house`).
- **Places:** Customs Pier (`loc_customs_pier`), the Governor's Fort (`loc_governors_fort`, archive), Caravan Reef and Gloomhaven Isle (named places, 7), the Tide Rocks (sandbank group), Wick's Rock is home-adjacent. Gear clue: under the fort (the water gate): CL-G-crown "Under the fort the oldest books are kept dry. The newest is tied with tomorrow."
- **Charter.** The Crown Charter, from the Board of Trade, 1400 gold: "A clerk unrolls it without looking up. 'Sign, and the Crown sells you its plate at any of its harbours.'" (MAIN-0461; `systems/charter.js`).
- **House family:** Willemstad gables. **Flora:** divi-divi, cactus, agave, royal palms.

### 5.3 Free Cays (`region_free_cays`, `fac_free_cays`, colour `#4eb86a`)

- **Role / question.** The region where the player relaxes; "its secrets should be small, warm and slightly wrong" (STORY_MASTER F3). Q2 (what is the Eye) and Q7 (can it end): the tune lives here.
- **Culture.** Night hours: a Cays harbour sleeps from 07:00 to 17:00 (no passengers, residents, commissions or gossip; `regions.js CAYS_SLEEP`), unless the current main goal needs it awake. They say "morning" at dusk (L-13), keep a fire on a sand spit on still nights "for the players" that does nothing (L-14), and sit up on storm nights (L-15). "In the Cays we do not count" (CUST-0070). A night market pays more for fish and fruit (1.4x). Raiders do not come while somebody plays (`raiderChance`).
- **Sayings.** CUST-0015 "Fish after dark, fruit after dark, sleep after breakfast!" CUST-0016 "Morning, Captain! We are only just up." CUST-0017 "Nobody plays, nobody sleeps. Pull up a stool." CUST-0018 "Hush now. Somebody is playing. Sleep while they play." CUST-0019 "I keep the fire. They keep the tune. Everyone keeps something." CUST-0020 "Past the last cay is where nobody plays. We do not fish there." CUST-0021 "Bells in the fog? Not here. Not while somebody plays." MAIN-0310 "In the Cays they say the dark keeps quiet while somebody plays."
- **Sights.** CUST-0039 "By the fire, nearest the water, a mat nobody sits on." CUST-0040 shuttered stalls at noon. CUST-0051 a canoe tied with the old hitch, "it came that way."
- **Mara.** CUST-0059 (still night, full game) "Listen. They are at it again."
- **Threads:** the Music out of the Fog (`quest_thread_music`).
- **Places:** Teo's Sandbar, Ilse's Rock, the Cup, the Hammock Isle, Glass Lagoon (bell/boat clue: "A stair in the lagoon goes down into the water. All the wear on it goes down."), the Sandbar Cays (a stilt hut, empty, the kettle warm), Saltwrack Point (named place, 7).
- **Charter.** The Cays Charter, from the Council of the Cays, 1000 gold: "No paper in the Cays. We shake on it, and you pay the musicians." (MAIN-0462).
- **House family:** chattel houses. **Flora:** lush (banana, heliconia, sea grape).

### 5.4 Reef Brotherhood (`region_reef`, `fac_reef_brotherhood`, colour `#d8484a`)

- **Role / question.** "The region that costs the ship something. Story here is about debts, wrecks and what the sea gives back" (STORY_MASTER F3). Q3 (who sat before you).
- **Culture.** Wreckers' coves, rough harbours, wrecks everywhere; salvage 1.5x (`SALVAGE_MUL`); powder and sailcloth cheap. A wreck belongs to whoever claims it (L-16): the stake with a white rag, "CLAIMED. Named and painted. The Brotherhood." (CUST-0041). The Brotherhood "remembers a debt both ways, Captain" (CUST-0067). The Reef scratches the seven off any die found, "so it cannot come up" (CUST-0072).
- **Sayings.** CUST-0022 "A name goes up the day a ship does not come in. Nobody sees the day it sinks." CUST-0073 "The sea goes out a long way under a new moon, and a full one. Salvage then. Be back before it remembers." CUST-0024 "Out there is the quiet water. Nothing to wreck, nothing to take." CUST-0025 "In fog the old wreck rings. Nobody has ever found the wreck." CUST-0026 "The stool at the sea end is not for sitting. Ask anyone."
- **Sights.** CUST-0042 a stool nobody sits on. CUST-0043 (after the hut) a wrecker's oar with a twenty scratched on it. CUST-0052 a bell rope in the old hitch, "The wreckers will not untie it."
- **Mara.** CUST-0060 "That is another wreck by the way in. I have stopped counting them. Nearly."
- **Raiders.** The Red Widow (Captain Vosk) hunts a ship "lower in the water" (see 9.6). Reefs themselves are off (`REEFS_ON = false`, CANON 2026-11-26): no coral heads, no white-water race round the Drowned.
- **Threads:** the Other Captain (`quest_thread_captain`). Bounty gold paid at the next Reef harbour (`BOUNTY = 40`).
- **Places:** the Ribs, the Name Wall, the Throwers' Wreck (with the schooner Marigold), the Mangroves (camp where the count stops), the Shimmering Depths (named place). Gear clue: the Marigold's hold (bell): CL-G-reef "In the Marigold's hold, a row of dice. The same face ground off every one."
- **Charter.** The Brotherhood's Mark, 1100 gold, "A brand, a small one, burnt into your rail." (MAIN-0463).
- **House family:** stilt houses. **Flora:** scrub.

### 5.5 Lantern Guild (`region_lantern`, `fac_lantern_guild`, colour `#e8b838`)

- **Role / question.** "Where light is a currency. Story here is about what the lamps are for and what the light shows" (STORY_MASTER F3). Q2 (what is the Eye), Q1, Q3, Q5 and Q6 via the bell.
- **Culture.** The Guild counts lights, not ships (L-19): a notice at every Guild quay (CUST-0044, NEWS-0055), every light's flash learned as a children's rhyme (CUST-0027), no nets on the quay (CUST-0045), the pressers' grace (CUST-0028), charts stop where the lights stop (CUST-0029). Half the Guild's lighthouses are dark at night until a captain brings oil (`regions.js lampDead`; relight costs 30 oil, pays 30 gold). Guild towers (three versions of design A, one per towered isle by seed). A lamplighter: "Keep it burning. Never mind why. Keep it burning." (CUST-0074; the first draft CUST-0071 "It has to have something to watch" was retired: it explained). Passengers disagree whether the blue is the oil or the glass (PAS-0120, PAS-0121).
- **Sayings.** CUST-0027 "Two long for the Point, one short for the Rock. Count them home." CUST-0028 "It comes up. We thank it. We do not go down." CUST-0029 "Past the last light the water is anyone's. The Guild does not chart it." CUST-0030 "In fog you hear a bell under the water. The Guild says it is the Point's. The Point has no bell."
- **Sights.** CUST-0044, CUST-0045, CUST-0046 "A lamp burns in the window of an empty house, the one nearest the sea." CUST-0053 a lamp-float moored in the old hitch, "The Guild ties a different knot."
- **Mara.** CUST-0061 "Long, long, short. That one is the Point. I think." CUST-0063 (first light relit) "There. Now the harbour can find us." CUST-0064 keeper's log: "Relit at dusk by a passing captain. Ships seen: all. Ships expected: all but one."
- **The lighthouse keeper** is also there on a dead light, "in the dark; E there brings nothing, as if he can do nothing while the light is out" (CANON 2026-11-18; MAIN-0338 "The keeper looks at his dark lamp. Nothing comes down.").
- **Threads:** the Drowned Bell, in-game "The Bell Below" (`quest_thread_bell`).
- **Places:** the Oil Press, the Keepers' Ledger, the Dark Tower, the Halved Isle, Haven Hesk and Hesk Light, the Corpse Light (named place). Gear clue: in the cave under the Oil Press, CL-G-lantern "In the cave under the press the oil comes up warm. Something turns over below."
- **Charter.** The Guild Warrant, 1200 gold: "The Guild warrants your lamps and your name." (MAIN-0464).
- **House family:** Bermuda cottages. **Flora:** planted fan and royal palms.

### 5.6 The Drowned (`region_drowned`, `fac_drowned`, colour `#a050d0`)

- **Role / question.** "The far sea. The bright game is over; the world is the same, only wrong" (STORY_MASTER F3). Q6 (what is Mara), Q2, Q1 via the hollow harbour. Full game only (the demo never gets the Drowned, RULES 24b).
- **Culture.** They call their names home on the way in (L-22). Their harbours take no coin: they take one thing from the hold and it comes back once, out of the deep (`regions.js drownedTake`, `keptBack`; a chalk board shows KEPT: x, CUST-0047 area, `sightsAt`). Nothing is "taken", only "kept", and nobody is thanked (L-24). Tide poles painted with rings, the weed line above all of them. Every mooring in the old hitch (CUST-0054). Built in the marble of a lost civilisation.
- **Sayings.** CUST-0031 "We call our names on the way in. So the harbour knows who it is getting." CUST-0075 "Thank us? No. We did not do anything. We never do anything." CUST-0033 "The harbourmaster follows your look out to sea, then points down at the pier. Politely." CUST-0034 "On fog nights we stop rowing and listen. Then we row on."
- **Sights.** CUST-0047 tide pole; CUST-0048 "At the end of the table nearest the sea, a place is laid. Someone has already eaten from it."; CUST-0049 "At dusk the boats come in. Each rower calls out a name: their own."
- **Mara.** CUST-0062 "Everyone is very kind here. I keep checking my pockets." Her hush threshold is 1 (she says almost nothing).
- **Threads:** the Colour (`quest_thread_colour`) and the Hollow Harbour (`quest_thread_hollow`).
- **Places:** the Sunken Street (Mara's village? never said; the blue door), Dagon's Rest (named place). Gear clue: behind the blue door, CL-G-drowned "Behind the blue door the table is laid, and the chair pushed in."
- **House family:** stilt houses, marble. **Flora:** almost bare.
- **The streets are undefined by design** (L-37 C): `[UNVERIFIED / OPEN QUESTION]` whether the Sunken Street is "the" drowned village or one of many.

### 5.7 Haven Hesk and the Halved Isle (`loc_haven_hesk`, `loc_halved_isle`, `loc_hesk_light`)

- **The Halved Isle** (`-11,-2`, 1249 from Tama, Lantern water): "half a house on a clean cliff; half a strongbox" (PLC-0017, PLC-0018, "Nobody has come back for the other half." PLC-0019). Inside a fog bank: the scene haze thickens over a long ramp from 220 outside the bank (radius 210); about 50 visible deep inside even with the lens lantern; sky overcast; ships and islands beyond not drawn. It answers Q7 (STORY_EXPLORATION). `[CODE]` `places.js`, `fogbank.js`.
- **Haven Hesk** (`foghaven.js`, id `-12,-3`, centre (-1355, -300)): the fog harbour, full game only (CANON 2026-11-26/27). Its people left in the fog, one at a time; only Hesper stayed. Services return with restoration: abandoned, flicker, stirring (market, errands), bustling (tavern, shipwright, passengers, local life). It is "rebuilt, not traded with": bring food and crew who stay. Stay away too long (GRACE 8 days, then SPAN 8 days of neglect) before it is well and she is gone, a note under the lamp, the harbour lost for good, a quay nobody comes down to. Late-game works (a stone quay, glass for the lens, a bell) make it the Gull's home port.
- **Hesk Light** (`loc_hesk_light`, `-13,-2`): Hesper's lighthouse on a small rock of its own, tall tapered stone tower, keeper's house, long low range, a shed; her rowing boat. The bank is the one exception to "lights carry through night fog" (RULES 24d).
- **The note** (MAIN-0419, `foghaven.js NOTE`): "Captain. The oil ran out and I lit the lamp anyway, and it burned. They are all down at the water now, the ones who left, in their good clothes, calling me by my name. I am going down to ask them where they have been. Do not light the lamp. H."
- **What it is for, in story terms.** A resident story at world scale: a harbour whose people were taken by something that calls by name; the player can bring them back or lose them. Its explicit canon is only: "Its people left in the fog; only the keeper, Hesper, stayed (she knew Sabe of Galra)". `[UNVERIFIED / OPEN QUESTION]` where Galra is: the name appears only in CANON; Old Sabe's harbour in the code is chosen by the seed (`harbourlife.js homes`, `foghaven.js sabeAt`).

### 5.8 Sandbank groups and the six named places (7 in section 7)

Three shallow island groups for the boat (CANON 2026-11-23, 2026-11-26): the Sandbar Cays (Free Cays: a stilt hut, empty, the kettle warm, MAIN-0434/0435), the Mangroves (Reef: channels, fireflies, a camp where the count stops, MAIN-0436/0437), the Tide Rocks (Crown: sand spits at low water; a mooring stone with an iron ring worn bright on one side, MAIN-0438/0439). Drafts.

---

## 6. The structure of a voyage (narrative side)

| Part | Where | What happens (CANON section 5; objectives `[CODE]`) |
|---|---|---|
| Chapters I to III "Fair winds" | Home Sound | Learn the ship; Perrin's riddle (first treasure at Hollow Cay Galen); work the waters. Two berths, the hook. |
| Chapters IV to VI "Loose talk" | out to 1650 | Perrin's sealed letter (carried to a harbourmaster who burns it), the second riddle (the hole), bottles, gossip, the hut, the first throw, the diver. **Demo ends.** |
| Gather | Shoals, Trade Belt | Harbours write things down: bells, ledgers, names. |
| Compare | Slack, Dim | Other people's traces; sources disagree on purpose. |
| Decide | Lid | The Sunken Street, the Table by the Water, an ending. |

Main goals in `src/objectives.js MAIN_GOALS` (21 today; CANON counts 16 plus Perrin's five post-hut letters): `quest_sail`, `quest_harbour`, `quest_dig`, `quest_upgrade`, `quest_calm`, `quest_tack`, `quest_job`, `quest_passenger`, `quest_chart`, `quest_tavern`, `quest_perrin`, `quest_checkchart`, `quest_riddle2`, `quest_bottles`, `quest_gossip`, `quest_hut`, then `quest_perrin_crown`, `quest_perrin_free`, `quest_perrin_lantern`, `quest_perrin_reef`, `quest_perrin_drowned`. Fog radii per chapter: 430, 430, 820, 1250, 1650, 1650 (`GATES`).
Optional side goals (not the main chain, CANON 2026-11-11): fish, hail, bottle, paint, fruit, dolphin; and Odd jobs, Salvage rights, "Teach a raider a lesson".

The hut is heard of from several sources (CANON 2026-11-19, T2): a voice on any pier but Tama's (MAIN-0344 to MAIN-0347), a bottle (MAIN-0206/0207/0298/0348, all signed R.), or a passenger. Mara before it: OBJ-0087 "I would rather not go there. But you are the captain." Her hint: "Look at the chart. Was it always there?" (OBJ-0088). After the first throw "Mara notices the hut on the chart" (MAIN-0214 "Captain... was that hut always on our chart? I did not draw it. Did you draw it?"; `storybeats.js hutNod`).

## 7. Named places and ghost ships (`namedisles.js`, `systems/namedplaces.js`)

Six named places take over six rolled islands on seed 1337 (owner 2026-12-01; full game only; lines are drafts). Source: `NAMED` in `src/namedisles.js`; ashore behaviour in `src/systems/namedplaces.js` (dock lines when you land, `near` asides when you sail close, never a region's gear clue, RULES 32a).

| Place | Region | Cell | Ship | Kind | Lines (by key in `NAMED[id].lines`) |
|---|---|---|---|---|---|
| Saltwrack Point | free | 5,-1 | tidewarden | harbour, striped lighthouse | `dock`: "A boy polishes the lighthouse glass and waves at your mast."; "On the low-water nights the whole cove goes down to see what the sea left." (more in file) |
| Caravan Reef | crown | 4,-6 | sunketch | sandbar market harbour, no lamps | `dock`: "A tent sold out by noon. Nobody will say of what."; "The awnings are faded the same blue as the water, on purpose."; "Every stall has a stool for you, and a story."; plus `pier` lines (rumour fallback) |
| Gloomhaven Isle | crown | 6,-5 | lanternbound | harbour in a sea cave | `dock`: "The man at the cave mouth looks at the sky before he names a price."; "Nobody on the ledges calls down. They watch the water in the basin."; "The cave is deeper than the cliff. ..." (line cut off in my read) |
| The Shimmering Depths | reef | -11,3 | bathyal | ring of stones, not a harbour | `near`: "The stones stand in a ring. The water inside is darker than the water outside."; `dusk`: "The crew will not go down with the light going."; `nobell`: "There is nothing here to go down in."; `down` (not read) |
| The Corpse Light | lantern | -16,-2 | gallows | crag, ruined keep | `near`: "Water runs down the black rocks, though it has not rained." |
| Dagon's Rest | drowned | 19,-3 | silentbarque | harbour, carved fish-heads | `dock`: "Every window faces the water."; "Nobody on the quay looks at the sea. Nobody looks at you, either."; `water`: "A woman at the well shakes her head at your casks. She does not say why." |

`[UNVERIFIED / OPEN QUESTION]` the STORY_MASTER ID of each line (not mapped), and the truth behind each place: none is stated in CANON; do not infer. Ships come from `islandships.js`.

Ghost ships (`ghostships.js`, GHO-0001..0008): the Lovibond, the Caleuche, the Flying Dutchman, the Mary Celeste, the Octavius, the Kobenhavn. They are real-world sea legends used as sightings, never explained and not tied to the sleeper in any line. Whether they are "earlier sailors" is not decided.

---

## 8. Mysteries and foreshadowing

### 8.1 The seven questions (`[CANON]` section 4; the level is derived, never stored, never shown)

| Q | Question (never player text in these words) | Answer, never stated | Where the world shows it |
|---|---|---|---|
| 1 | Who counts? | Someone has been writing you down since before you arrived | Customs Pier, Governor's Fort, Keepers' Ledger |
| 2 | What is the Eye? | Something is under the sea, and it dreams | Two Players, Glass Lagoon, Oil Press, Dark Tower |
| 3 | Who sat before you? | You are the latest, not the first | Kestrel, Cup, Name Wall, Marigold, Ribs |
| 4 | What does a throw cost? | Your numbers land on other people | Tama's bells, the archive, Hammock Isle, the Marigold's log |
| 5 | Why is Tama home? | Home is where it is kept soft | Tama's bells, the Drowned Bell |
| 6 | What is Mara? | Someone who survived something | The Drowned Bell, the Sunken Street |
| 7 | Can it end? | You choose what to do with the last throw | The Two Players' tune, the Halved Isle |

A question is understood when sources from two or three regions agree (CANON 4). `[CODE]` `clues.js`: level per region is the max clue weight seen, summed across regions, capped at 3; `d3Open` = any three questions at level 2 or more; `tableOpen` = `d3Open` or a throw at the hut. Each region has one `gear` clue reachable only by diving bell or ship's boat (RULES 32a). The ledger is `state.story.seen`.

### 8.2 Clue ledger (ids from `src/clues.js`; the line text lives in that file and in STORY_MASTER CLUE-xxxx)

Mainline clue ids: CL-C3-a, CL-C1-a, CL-K-a, CL-R2-a, CL-R1-a, CL-C2-a, CL-F2-a, CL-F1-a, CL-F3-a, CL-L1-a, CL-L2-a, CL-L3-a, CL-D1-a, CL-BELL-a, CL-LAG-a, CL-RIBS-a, CL-HALF-a.
Thread clues: CL-T-music, CL-T-bell, CL-T-coin, CL-T-house, CL-T-captain, CL-T-colour, CL-T-hollow (seven thread clue lines are `[DRAFT]`, CANON 8).
Region clues: CL-RL-reef, CL-RL-crown, CL-RL-free, CL-RL-drowned. Gear (bell or boat) clues: CL-G-home, CL-G-reef, CL-G-drowned, CL-G-free, CL-G-crown, CL-G-lantern.
Small wrong things: CL-H1-berth, CL-H2-hook, CL-H3-hole (and CL-X1-berth, CL-X2-hook, CL-X3-hole, the same set read after the hut).
Capabilities a clue can grant: tally, arrivals, lamp, setdown, forecast, rest, hum, cupmark, bluelamp, date, lookup, streetline, wreckticks. `[UNVERIFIED / OPEN QUESTION]` exact capability per clue id (not mapped here).

### 8.3 The three small wrong things before the hut (the third oar is cut)

1. Two berths on the first fare (`ui/harbour.js`; CL-H1-berth).
2. A bronze hook already in a catch (`main.js`; CL-H2-hook).
3. A pre-dug hole on the second chest (`interact.js`; CL-H3-hole).
Each happens once (RULES 8). Reading: a clerk's slip, a lost hook, an old dig. Truth: the player is not the first.

### 8.4 Lost sailors (`systems/lostsailors.js`, LOST-0010..0013; dread 0.6 or more; things on the water, no choice cards since 2026-11-19)

A man on a wreck with a ticket for two berths; a rowboat with a cut line; a man digging in black sand ("Nearly there"). Nothing says they are sailors who threw. CANON 2026-11-12: they went mad and vanished somewhere in the dread.

### 8.5 The Edge (`systems/edge.js`)

Played since 2026-11-16; triggers once at dread 0.9 or more. Two ways out. Over the lip: you wake off Tama; Mara's once-only line "You slept the whole way home, Captain. Kicked like someone falling." (MAIN-0337). Beat out against the current: the Edge is gone for the voyage. The far shapes past the lip are in CANON 2026-11-12 (section 2.1; what they are is open). At the Table the drawing is "ship falling down a hole" if you went over, otherwise the Edge alone; Mara reads once "What is down there? Who is there? Why is it there?" (TBL-0046).

### 8.6 The seven threads (`marks.js THREAD_IDS`; `threads.js pickForSave`)

| Thread id | In-game name | Region | Truth-side meaning |
|---|---|---|---|
| quest_thread_music | the Music out of the Fog | Free Cays | the Two Players' tune (CANON 2026-11-12) |
| quest_thread_bell | the Drowned Bell / Bell Below | Lantern | a way into Q5 (why Tama is home) and Q6 (CANON 4); the rest `[OPEN — owner]` |
| quest_thread_coin | the Ferryman's Coin | Crown | `[OPEN — owner]` |
| quest_thread_house | the Strange High House | Crown | `[OPEN — owner]` |
| quest_thread_captain | the Other Captain | Reef | the empty Pained Raven |
| quest_thread_colour | the Colour | Drowned | `[OPEN — owner]` |
| quest_thread_hollow | the Hollow Harbour | Drowned | `[OPEN — owner]` (the Drowned "place set" trade waits on it, B-17) |

Three wake per save (not per seed; leans to ones this browser has not had; CANON 2026-11-28). STORY_MASTER G1 still says "from the seed": stale. Lines: TSC-0001..0067, TMOD-0001..0052. Only the Other Captain's truth is stated in CANON (empty ship, changed by dread, not old).

### 8.7 Fragments, letters, notes

- **Fragments (`harbourlife.js`)**: 16 in code (8 by style, 4 spare, 4 earlier) in HLF-0095..0143; STORY_MASTER's "12" is stale. Examples: HLF-0139 "RING SOFTLY. TWO STROKES, NEVER THREE." (on a bell's rim). The older "closed eye" fragment lines are retired.
- **R.'s letters**: bottles signed R. (MAIN-0206 "If you find the black hut, do not sit down. I sat down. - R."; MAIN-0207, 0298, 0348; CLUE-0031..0034); the signature fades (`systems/rletters.js`). R.'s fate: MAIN-0298. Per LORE_CONNECTIONS, R. may be the earlier sailor or you (adopted 2026-11-19); never resolved.
- **Perrin's letters** (`systems/perrin.js`, objectives): five after the hut (`perrin_crown`, `perrin_free`, `perrin_lantern`, `perrin_reef`, `perrin_drowned`): OBJ-0173, 0178, 0182, 0186, 0190; `[DRAFT]` (CANON 8). The first sealed letter (MAIN-0585 "It is about the weather. It is not about the weather.") is carried to a harbourmaster who burns it in the lamp (CANON 2026-12-02). Perrin's chart slips (LORE_CONNECTIONS). "Old Perrin's port" is deliberately not fixed (L-35 C).
- **The Kestrel** (`secrets.js`): a wreck offshore of Tama, crossed off the Grey Tooth's list (PLC-0069); tales SEC-0001..0005. Wreck details beyond the code `[UNVERIFIED / OPEN QUESTION]`.
- **The Marigold** (Reef; PLC-0050): "Day 31. A 1 at the hut. Nothing happened. I was relieved and ashamed."
- **"Never above nine"** motif: a clerk's note that numbers never go above nine (PLC-0072); the Reef scratches the seven (CUST-0072). Ledgers are copies (LORE_CONNECTIONS A).

### 8.8 Small wrong things in the world (examples, all `[CODE]` customs.js)

CUST-0036..0049 sights (two cups, a mat nobody sits on, a lamp in an empty house, a place laid at the end of the table); the old hitch once per region (CUST-0050..0054); archive/ledger disagreements (CUST-0068, 0069, 0070); the lamp that explains too much was retired (CUST-0071) and replaced by CUST-0074.

---

## 9. Characters and NPCs

Voice samples are exact STORY_MASTER lines. Motivations are only what the text supports; deeper motives `[UNVERIFIED / OPEN QUESTION]`.

### 9.1 Mara (`npc_mara`)
- **Role.** First mate, the player's companion; visible and audible only to the captain. Truth (CANON): an entity the sleeper made; her village came over from an earlier dream; she stays a mystery forever (2026-11-12, 2026-11-18). Q6 answer: "someone who survived something".
- **Voice.** Cheerful, brief, never explains or confirms (RULES 7). OBJ-0002 "Morning, Captain! I am Mara, your first mate, and this is the Merry Gull. She is small, but she is ours." At the hut: MAIN-0026 "She never blinked"; MAIN-0028 "what is she writing down?". Pre-hut: OBJ-0087 "I would rather not go there. But you are the captain." Chart: MAIN-0214.
- **Tells after the first throw** (once each, `G.lateTell()`): MAIN-0305 harbourmaster "Captain. Just yourself again? I will put you down as one."; MAIN-0308 innkeeper counts one head; MAIN-0307 the lamp throws one shadow.
- **Village memory, four pieces** (`table.js MARA_MEMORY`, each after 90 s at sea): TBL-0020 the bell ("We had a bell at home, Captain. Two strokes, every hour. I had forgotten the bell.", needs CL-C3-a or CL-BELL-a); TBL-0021 the street down to the water (two regions seen); TBL-0022 the blue door (needs CL-D1-a); TBL-0023 the name she will not say (needs `d3Open`). The village is never named (RULES 10).
- **Stage remarks:** OBJ-0118..0121; OBJ-0121 "I cannot remember the name of my own village" at stage 5. Near full dread ABY-0044/0047 ("Her coat is. Her boots are. Mara is not."). Banter with passengers PAS-0107..0118 (PAS-0116 "Alone is a strong word."; PAS-0118 "The ship. She's very patient.").
- **Relationships.** Captain (player), the Lady (the Table; "Let Mara throw" once, she cannot lift the die), the sleeper (maker; never said).
- **Arc.** Cheerful, then tells, then four memory pieces, then goes quiet at depth (HUSH thresholds). Her ending beats are in section 11.

### 9.2 The Lady (`npc_lady`)
Silent old woman at the table; throws, writes. Never speaks. HUT-0007, 0012..0014, 0018, 0021, 0022, 0024. Motive: keep it asleep. Her name, age, nature `[UNVERIFIED / OPEN QUESTION]` (not for the player).

### 9.3 Perrin (`npc_perrin`)
Old Perrin, the riddler: the first riddle at Tama (Hollow Cay Galen), the second riddle, letters that follow the player to each region after the hut. Motivation hidden; "about the weather. It is not about the weather." Whether Perrin is an earlier sailor `[UNVERIFIED / OPEN QUESTION]`.

### 9.4 The Two Players (`npc_teo`, `npc_ilse`)
Teo (guitar, a sandbar) and Ilse (violin, a rock); forty years, never met (PLC-0026, 0030). PLC-0067 "Never sat at her table. Never will. We play instead." MAIN-0310 "In the Cays they say the dark keeps quiet while somebody plays." They sailed, refused to throw, and found the tune soothes the sleeper (CANON 2026-11-12). Their ages and what became of the throw they refused `[UNVERIFIED / OPEN QUESTION]`.

### 9.5 Haven Hesk's keeper (`npc_hesper`)
Hesper, the only one who stayed; lit the lamp when the oil ran out and it burned. Lines MAIN-0419 (note), 0423..0425, 0428, 0429, 0432, 0447, 0455..0458, 0460. Knew Sabe (CANON). The harbour's rebuilding and loss are mechanical (section 5.7).

### 9.6 Antagonists and raiders (`systems/danger.js`; RAID-0001..0044)
Captain Vosk, the Red Widow (Reef; "Not the one"); the Toll ledger ("every toll already paid. The hand is yours."); the Patience; the Quiet Hand. They scale with region and days (`REGION_THREAT`). The follower (dread 0.68 or more, away from land) strikes a ship lying still or dark (`danger.js followerTick`). The faces behind them are not explained.

### 9.7 Crew you can hire (`systems/hands.js`)
Bram Coyle (gunner), Odile Marr (trader), Old Tansy (herbalist), Juno Cray (pilot), Teodor Sill (diver), Nell Wick (go-between), Wick's niece. Backstory lines exist in WRK/HAND IDs; `[UNVERIFIED / OPEN QUESTION]` each arc.

### 9.8 Charter-giver and patrons
Ambrose Teague (`systems/charter.js`): the four charters (Crown 1400, Cays 1000, Reef 1100, Lantern 1200). Patrons (`systems/patrons.js`): six three-step stories (feast, widower, mason, naturalist, choir, smuggler) with seeded names; none in the Drowned or Haven.

### 9.9 Harbour residents (`harbourlife.js ARCS`)
Ada (baker, Tama), Tilda (dog, Velto), Ines (widow), Nilo (boat), Old Sabe (keeper), Lune (singer), Marisol (bride), Corvo (counter). Lines HLF-0024..0086; Corvo HLF-0079..0086; Lune HLF-0064..0070, 0138. Their relation to the sleeper is not stated.

### 9.10 The diver
The figure seen at the end of the demo chapter (`faces.js`, `glimpse.js`); who it is `[UNVERIFIED / OPEN QUESTION]`.

### 9.11 Others
The diving-bell sailors, Kestrel's captain (named K.), and the Other Captain: all anonymous. Mr. Hale (STORY_EXPLORATION X-C1) is an idea only; the built line PLC-0022 is an unnamed man in a blue coat.

---

## 10. Diagrams

### 10.1 Relationships

```mermaid
graph TD
  Sleeper["the sleeper (never named)"] -->|dreams| World["the world"]
  Sleeper -->|made| Mara
  Lady["the Lady (silent)"] -->|keeps asleep with the die| Sleeper
  Player["the captain"] -->|throws as every sailor| Lady
  Mara -->|first mate| Player
  Two["Teo and Ilse"] -->|tune soothes| Sleeper
  Perrin -->|letters, riddles| Player
  R["R. (bottles)"] -->|warns| Player
  Hesper -->|keeps Hesk Light| Haven["Haven Hesk"]
  Player -->|restores| Haven
  Earlier["earlier sailors, Kestrel, Marigold, Other Captain"] -.->|sat before| Lady
```

### 10.2 Regions and factions

```mermaid
graph LR
  Tama["Home Sound / Tama (home)"] --- Crown["Crown Traders (north)"]
  Tama --- Free["Free Cays (east)"]
  Tama --- Reef["Reef Brotherhood (south-west)"]
  Tama --- Lantern["Lantern Guild (west)"]
  Lantern --- Haven["Haven Hesk / Halved Isle"]
  Crown & Free & Reef & Lantern --- Drowned["The Drowned (far, dread 0.72+)"]
```

---

## 11. Endings (narrative side; `[CANON]` section 6; texts are `[DRAFT]` per CANON 8)

All at the Table by the Water (1377, -1966). Hut: a roll over 10 wins, 10 is neutral, 9 or below is low. Table total: 20 or more is sleep, 10 or more dreams, else rises. Book weight in total within 3 either way; natural 1 and 20 stand.

| Ending id | How | Needs | Tone |
|---|---|---|---|
| ending_long_sleep | Throw, 20 | nothing | still. World effect `[UNVERIFIED / OPEN QUESTION]` (CANON 8); code resets to a morning off Tama |
| ending_good_dreams | Throw, 10 to 19 | nothing | warm, a little uneasy; no dread anywhere after |
| ending_she_rises | Throw, 1 to 9 | nothing | dark; the Eye sequence follows |
| ending_tune | Hum the tune | the Two Players heard | the only gentle, happy one |
| ending_your_seat | Sit in the other chair | Q3 fully understood | dark; the book is read |
| ending_unseen_throw | Go back to the boat or Sail on | set the die down once, or never threw after the first; Sail on always | uneasy |
| ending_clean_page | Let her close the book | no harm, mercy 30 or more | eerie, gentle |
| ending_lower_in_water | Take the book turned round to you | harm 20 or 3 hunted; only choice offered | dark |

Other Table options: Hum (needs `hum`), Let Mara throw (once), Ask who counts (once, Q1 level 2 or more; she writes WHO COUNTS? / YOU), Leave. At the Table no key acts (RULES 20a). Ending text lines: TBL-0003, 0011, 0012, 0024..0056 (TBL-0032 AGAIN; TBL-0041..0045 SEAT). Epilogue (six lines) and credits are drafts and the credits come last (CANON 8). Waking off Tama after the Eye is not an ending.

---

## 12. Glossary

**Items:** `item_die` the bone d20; `item_book` the Lady's ledger; `item_lens_lantern` opens the 1650 wall; `item_bell_gear` the diving bell; `item_chart` bought charts; Perrin's sealed letter; R.'s bottles; cosmetics (chests, wrecks, raiders' holds, never bought; `chest.js findLook`).
**Factions:** `fac_crown_traders`, `fac_free_cays`, `fac_reef_brotherhood`, `fac_lantern_guild`, `fac_drowned`, `fac_haven_hesk`.
**Terms:** dread (place-based, never time-based); strata; stage (stageOf + 1 in CANON); low water night; the hut; the Table; the Edge; the follower; the old hitch; the Guild's grace; kept (not taken).
Banned player words: lid, eye (exception at bottom of dread), sleeper, Lady, "kept soft", "Mara is from".

---

## 13. Cut or superseded

- The third oar (small wrong thing) `[CUT]`. Tides and the tide clock `[CUT]` (2026-11-26). Reefs and the Drowned race `[CUT]` (`REEFS_ON = false`). Lost-sailor choice cards `[CUT]` (2026-11-19). CUST-0032 (replaced by CUST-0075), CUST-0071 (replaced by CUST-0074). The "closed eye" fragment lines. Perrin's retired MAIN-0212. The "Lady never seen" rule (removed 2026-11-13). Demo ending beyond the diver.

---

## 14. Open and unverified

### 14.1 CANON section 8, owner only (never fill in)
- The six ending texts in `src/table.js` are drafts awaiting the writer (what each ending does is decided; The Long Sleep's is still open). Credits last.
- Drafts awaiting the writer: Perrin's five letters (`perrin_*`), the six epilogue lines (`EPILOGUE`), the seven thread clue lines (`CL-T-*`), the credits.
- LORE_BIBLE section 2(b) "Reserved for owner/writer" (all owner-reserved; never fill in):
  - B-01 the six ending texts (TBL drafts)
  - B-02 Perrin's five letters after the hut (OBJ-0152..0167, drafts)
  - B-03 the six epilogue lines (TBL-0024..0029)
  - B-04 the seven thread clue lines `CL-T-*`
  - B-05 the credits
  - B-06 what her book says at the very end (SM H: empty)
  - B-07 whether the hut changes on later visits (candles you can count, a second chair)
  - B-08 whether any ending touches what Mara is
  - B-09 the writer's general rules
  - B-10 the tone list: "THE EYE" in `abyss.js`, stock horror, glitch glyphs, the hut's gold-slot phrasing
  - B-11 counts that disagree: "counting to eleven. We only have nine." (ABY-0014) beside "Eleven. We are ten" (LORE-0047)
  - B-12 the bell counts (HLF-0139, GRT-0076, CLUE-0001 against Tama's one stroke) and whether strokes should equal something
  - B-13 whether a low throw lands on one harbour (`?landing=1` trial) and whether greeters keep naming the cause
  - B-14 the capabilities `forecast` and `bluelamp`
  - B-15 every `[IDEA]` slot in STORY_MASTER F3, F6, G2, G3; Perrin's hooks in C-002
  - B-16 STORY_EXPLORATION X16 Q-1, Q-2, Q-5, Q-7
  - B-17 the Drowned "place set" trade, waiting on the Hollow Harbour thread
  - B-18 which of Mara's tells become things seen beyond the shadow
  - B-19 whether the lost sailors become part of the sea rather than cards
  - (the file also lists B-20 whether the fog bell, other noon bells and the title's hourly bell ever sound, and B-21 what the Halved Isle's other half is and where; both owner-reserved)

### 14.2 Unverified in this bible
- Bell count: CLUE-0001 "fourteen", noonbell one stroke, HLF-0139 "two strokes, never three", GRT-0076 "Twelve, every day", TBL-0020 "two strokes every hour" (B-12 / L-42).
- "Sabe of Galra" (CANON 2026-11-26): no Galra in code.
- ABY-0010 and ABY-0037 contain "Eye" and "It has watched you since the first harbour."; whether player-visible.
- Mara's line on going over the Edge: only MAIN-0337 exists.
- Capability per clue id; named-place line mapping; ghost ships as earlier sailors; Perrin's nature; the diver; Kestrel details; Edge shapes.
- LORE_EXPANSION LX-01..LX-23 and the shanty are proposal only, not built.

### 14.3 Stale sources
STORY_MASTER G1 (threads "from the seed"), "12 fragments", D4 tides, stage numbering, X7 closed-eye fragments, X11 "never seen". Hut nuance: natural 10 is neutral at the hut but Good Dreams at the Table.

---

## 15. ID register

| ID | Meaning | Source | Origin |
|---|---|---|---|
| npc_mara | Mara, first mate | OBJ-0002, table.js | bible-assigned id; person is code-derived |
| npc_lady | the Lady | HUT-0007.., CANON 2 | bible-assigned (name derived from code/STORY_MASTER, id not in code) |
| npc_perrin | Old Perrin | OBJ-0173.., perrin.js | bible-assigned (name derived from code/STORY_MASTER, id not in code) |
| npc_teo, npc_ilse | the Two Players | PLC-0026, 0030, 0067 | bible-assigned (name derived from code/STORY_MASTER, id not in code) |
| npc_hesper | Haven Hesk keeper | MAIN-0419.., foghaven.js | bible-assigned id; person is code-derived |
| npc_vosk | Captain Vosk | RAID-0001..0044 | bible-assigned (name derived from code/STORY_MASTER, id not in code) |
| npc_teague | Ambrose Teague | charter.js | bible-assigned id; person is code-derived |
| npc_bram, npc_odile, npc_tansy, npc_juno, npc_teodor, npc_nell | hirable hands | hands.js | bible-assigned (name derived from code/STORY_MASTER, id not in code) |
| npc_ada, npc_tilda, npc_ines, npc_nilo, npc_sabe, npc_lune, npc_marisol, npc_corvo | harbour residents | harbourlife.js | bible-assigned (name derived from code/STORY_MASTER, id not in code) |
| npc_r | R. | MAIN-0206.. | bible-assigned (name derived from code/STORY_MASTER, id not in code) |
| loc_tama, loc_velto, loc_hollow_cay_galen | home waters | CUST-0001, 0002 | bible-assigned (name derived from code/STORY_MASTER, id not in code) |
| loc_customs_pier, loc_governors_fort, loc_oil_press, loc_dark_tower, loc_keepers_ledger | Q1/Q2 places | PLC | bible-assigned (name derived from code/STORY_MASTER, id not in code) |
| loc_hut, loc_table_by_water, loc_sunken_street, loc_halved_isle, loc_haven_hesk, loc_hesk_light | key places | landmarks.js, foghaven.js | bible-assigned (name derived from code/STORY_MASTER, id not in code) |
| loc_name_wall, loc_ribs, loc_throwers_wreck, loc_hammock_isle, loc_glass_lagoon, loc_the_cup, loc_grey_tooth, loc_drowned_bell | Q3/Q4/Q5 places | CANON 4 | bible-assigned (name derived from code/STORY_MASTER, id not in code) |
| loc_saltwrack_point, loc_caravan_reef, loc_gloomhaven_isle, loc_shimmering_depths, loc_corpse_light, loc_dagons_rest | named places | namedisles.js | bible-assigned (name derived from code/STORY_MASTER, id not in code) |
| region_home, region_crown, region_free_cays, region_reef, region_lantern, region_drowned | regions | sectors.js | code/CANON-derived (id string bible-assigned) |
| fac_crown_traders, fac_free_cays, fac_reef_brotherhood, fac_lantern_guild, fac_drowned, fac_haven_hesk | factions | sectors.js, foghaven.js | code/CANON-derived (id string bible-assigned) |
| quest_thread_music, _bell, _coin, _house, _captain, _colour, _hollow | threads | marks.js | code/CANON-derived (id string bible-assigned) |
| quest_sail .. quest_hut (16), quest_perrin_crown/_free/_lantern/_reef/_drowned | main goals | objectives.js | code/CANON-derived (id string bible-assigned) |
| ending_long_sleep, _good_dreams, _she_rises, _tune, _your_seat, _unseen_throw, _clean_page, _lower_in_water | endings | CANON 6 | code/CANON-derived (id string bible-assigned) |
| lore_sleeper, lore_dream, lore_previous_dream, lore_loop, lore_die, lore_book, lore_table, lore_candles, lore_far_chair, lore_previous_sailors | cosmology | CANON 2, 3 | code/CANON-derived (id string bible-assigned) |
| ship_tidewarden, ship_sunketch, ship_lanternbound, ship_bathyal, ship_gallows, ship_silentbarque | named-place ships | namedisles.js | code/CANON-derived (id string bible-assigned) |
| item_die, item_book | die and ledger | hut.js | bible-assigned (name derived from code/STORY_MASTER, id not in code) |
| clue_CL-* | every clue id in 8.2 | clues.js | code/CANON-derived (id string bible-assigned) |

Approximate ID count: about 150 ids (clues counted individually from 8.2: about 41).


Note: no `npc_`, `loc_` or `item_` id above exists in code; all are bible-assigned labels. Code-derived ids are the underlying keys (e.g. `saltwrack`, `HAVEN_ID '-12,-3'`, `perrin_crown`, `THREAD_IDS`).
