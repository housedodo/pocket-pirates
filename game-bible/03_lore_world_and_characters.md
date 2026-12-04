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

<!-- PART_B -->
