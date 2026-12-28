# Progress

**Read `docs/CANON.md` for what is true and `docs/RULES.md` for what every change must keep.** This file is the record of what
was built, oldest first; the newest entries are at the bottom. A short state of the game:

## State of the game (2026-11-11)
- **Playable from Tama to an ending.** The demo (chapters I to VI, 16 goals) ends on the first throw at the hut and the diver. After it the sea is open: six strata, 13 hand-made places, 17 clues feeding seven questions, and the Table by the Water with four actions and six endings.
- **Decided this round:** Mara remembers her village slowly; the tune is the only gentle ending; "Turn the table" and the Lady's errands are cut; odd jobs, salvage and the raider are optional.
- **Sky (2026-11-18):** the night sky is four colour moods of one theme (field, milky way, moon ring, no constellations), one a night, each with its own richness (some nights nearly bare); the day has four moods, a dawn and dusk glow, drifting clouds (they used to stand still at the start) and small birds. Look in STYLE; `?sky`, `?rich`, `?day`, `?daymood`. Checked in stills only, not in motion.
- **Night lights and the horizon (2026-11-18):** other ships carry a lantern at night (halo and pool; none on derelicts or ghosts); lit windows, lanterns and lamps carry 2.4 times further through the night fog; far low things sink into the sea haze and islands have a wider foam collar. Seen in stills only; the sailing-past view and dusk and fog are not checked.
- **Camera (2026-11-18):** the orbit view (drag, Z / X) stays where you put it; the old drift back behind the boat after 6 s is gone. V resets it.
- **Interface:** three bookmarks (Chart, Orders, Ship's book), one slip (what, where, how long), sailing time for distances, the anchor on E, letters shown where taken, greyed controls that answer, gauges that name themselves once.
- **Look:** an inked portolan chart; Pirata One with Jersey 10.
- **Story file:** `docs/STORY_MASTER.txt` is generated from the code with stable IDs (1415 lines).
- **Not done:** the six ending texts are drafts; three questions (1, 4, 5) open nothing at the Table; the four small wrong things are not yet clues; the gentle ending hangs on one clue; no fresh playtest since these changes; the new typeface has not been checked on every screen.


A living document. It records what is built, which storylines are started but not resolved yet,
and ideas waiting to be connected. Update it whenever a feature or story beat lands.
For how things must look, see `STYLE.md`; for how systems work, see `DESIGN.md`.

## 1. Where the game is now

**Title:** the game is now called **HOIST** (repo and file names still say pocket-pirates). The title screen is live:
the ship alone on open sea, one of six random scenes (morning, day, misty gold dawn, dusk, night, rain). Only
Set sail (or New voyage) leaves it, with a fade to black; arrows/W S move the pennant, Enter chooses.
New voyage goes straight into the game (no title). A new voyage starts moored alongside Tama's pier, sails furled.
`?title=night` forces a scene, `?notitle=1` skips the live scene.

### Chapters (the main thread, `objectives.js`)
- The story runs in chapters, each a few steps with nudges from Mara (no markers). A chapter card (CHAPTER IV,
  title, act) shows when one begins; Mara gives a gentle hint after ~4 minutes without progress.
  - I Sea legs (sail, dock at Tama) · II Perrin's riddle (dig, shipwright) · III Earn your keep (delivery, chart 8)
  - IV Check my chart (Perrin's note at Tama names a far island and a detail; sail there and look)
  - V Strange notes (two bottles that speak of a black hut; a tavern gossip elsewhere reveals it)
  - VI The table (first throw at the hut) -> demo end card "TO BE CONTINUED", then "Keep sailing" lifts the fog.
- **Unlocks:** fishing from II; oars and passengers from III; crew, tavern dice, haggling and encounter cards from IV.
- **The fog wall:** each chapter allows a radius from Tama (430, 430, 820, 1250, 1650, 1650). Near it the fog closes
  in; past it the ship is turned back. The chart greys out everything beyond.
- **The hut:** physically there all along, but the door does not open and it is not on the chart until chapter V's
  gossip. Then it appears on the chart by itself; the next time the chart opens, Mara asks who drew it.
  The Lady is never seen (the hut text describes only a chair in the dark).

### Core
- Endless procedural Caribbean (Three.js + Vite), deterministic from a seed: islands in 110-unit cells,
  550-unit sectors with factions (Crown Traders, Free Cays, Reef Brotherhood, Lantern Guild, The Drowned).
- PS1 renderer: low-res target, Bayer dither, 15-bit colour, vertex wobble; dirty, low-poly, grimy look.
- **Dread** depends only on distance from home (0 at Tama, full at about 2200 units). Five stages:
  Sunny, Off, Wrong, Eerie, Cosmic. It does not grow with time.
- Sailing with a shifting wind (gusts, efficiency by heading), day/night (10 minutes: 7.5 min of daylight 06-19,
  2.5 min of night; rest at a harbour tavern from 17:00 to sleep until 06:00 and mend the hull), weather
  (rain, storms, fog, lightning, dead calms), lighthouses lit only at night.

### Things to do
- Main goals with Mara (first mate, typewriter dialogue, hints with Y) and side goals.
- Harbours: job board (deliveries), commissions (fish, fruit, lost crates, bounties, spotting animals),
  market (sell fish, fruit), shipwright (upgrades), shipyard (paint, sails, flags, figureheads).
- Treasure islands with riddles on arches; dig on the right shore.
- Fishing minigame (species change with dread), fruit picking, wrecks, barrels, bottles with notes.
- Other ships (5 kinds, factions), hailing (reputation-based), trading, optional combat with raiders.
- Captain's log (M / J): pixel tome with bookmarks (Map, Goals, Quests, Riddles, Rumours, Journal,
  Ship, Standing); rough pixel chart (island names only when zoomed in; the ship has a red "you are here" ring). Mission tracker toggled with Q.

### Horror layer
- No tentacles any more (removed on purpose): the dread should be subtle and slowly horrifying, built from small wrong details (people, boats, tides, wildlife), not monsters. The leviathan arches at the very end remain.
- Islands swap to "wrong" decor above half dread, crows, ghost ships,
  black sun, star-eye constellation.
- **Full dread effects** come one at a time: one creeps in (3-12 s), holds (15-90 s), fades (5-19 s), then nothing
  for 8-120 s before a different one starts; every length is random. Calm, wind, HUD and ocean fade by strength.
  After ~140 s in the worst water the leviathan comes regardless, and the Eye opens at ~170 s. (always on for players; with `?dev=1` the pause menu has a test list to switch or try each one):
  glass calm, corrupted HUD, mad wind meter, Mara breaks, lighthouses stare, watchers (4 looks),
  living map, time loop, wrong ocean, wrong catches, leviathan + "the Eye awakens" ending.

### World layout and feel
- The sea is mostly open: island chance follows a slow noise field (about 5-30% of cells, ~17% on average), so
  there are archipelagos and long lonely stretches. Villages never sit within two cells of each other (median
  ~430 units apart); Tama's waters stay clear. Harbour Tama is the big home island (radius 38) with its pier facing the start.
- "LAND HO!" title card the first time an uncharted island comes within ~150 units (Mara comments on new kinds).
- Harbours are entered only at the end of their pier ("Sail to the pier to go ashore" elsewhere along the shore).
- Villagers stroll slowly between random spots with pauses instead of pacing the dock.

### Errands and passengers
- Only one errand is followed at a time (delivery, passenger or a commission); pick it with "Follow" in the log's
  Quests tab. Only the followed commission's crates float in the sea; the tracker shows "+N more in the log".
- Nothing completes on arrival: dock at the pier and use the top "FINISH HERE" section of the harbour board
  (deliver goods, drop off a passenger, hand in a finished commission).
- Passengers (`src/passengers.js`) sometimes offer to pay for passage to another harbour. While sailing they talk:
  little stories, gossip, treasure hints (added to rumours), dark lines at high dread, and banter where Mara answers.
  The captain never speaks.
- Digging, picking fruit and searching wrecks need the ship completely stopped (S).
- Dolphins never jump across islands.

### Economy (slower on purpose)
- Income roughly halved: treasure pays half its table value, charting +5, goals x0.6, deliveries, passengers,
  commissions, fish and fruit all lower. The first treasure (Hollow Cay Galen) always pays 120 so the
  "Spend your loot" step affords one starter upgrade.
- Shipwright prices x1.3 / x1.6 / x1.9 for levels 1 / 2 / 3 (e.g. sails 156 / 480 / 1235).

### Small things
- Sail and hull upgrades are visible on the ship (patches, seams, flying jib; strake, iron bands, bow cap).
- Cannons and raiders are switched off until after the demo (UNLOCK.cannons = 6): no ammo on the HUD, no cannonballs
  for sale, no hostile raiders. The code is all still there.
- Space or Enter moves Mara's text on / closes it. Fishing casts with a rod animation (back, flick, bobber arcs out).
  The rod is a slim bamboo cane (~1.75 long, a third of the hull) with a cord-wrapped grip.
- The wind never snaps: the felt wind eases toward its new direction over a few seconds.
- Fullscreen: a Fullscreen item on the title menu and in the pause menu (Esc or F11 leave it too); hidden where the browser cannot do it.
- Log: pale paper bookmarks with a bent corner, the open one pulled out flat; legend and page keys on readable strips.

### Sailing into the wind
- Close-hauled (about 45° off the wind) keeps ~65% speed, dead upwind ~20%: zig-zagging (tacking) pays.
- Chapters I-II are gentler: dead upwind ~45%, and around Tama the wind leans across the route to Hollow Cay Galen.
- Mara's one-time tip when you point into the wind; side goal "Beat to windward" for making headway upwind.

### Weather that matters
- Storms shove the ship downwind (more with the sail up); waves hitting the side wear the hull. Turn into them or reef.
- Dead calm: no wind for a while. G puts the oars out (animated: they swing out from the rail and stroke); W rows
  forward slowly, S backs water, wind does not matter. G again stows them and the sail goes back up.
- Thick fog (from day 3 or further out): the compass and tracker blur, Mara rings the bell; trust the lighthouses.
- Deliveries made in a storm pay 60% extra; passengers get seasick in storms.
- Signs instead of HUD text: a red evening sky means a storm is coming; the harbourmaster only says to watch the sky.
- Later: rain makes fruit regrow and rare fish bite, wet decks steer slower.

### Lines
- Every line in the game is collected in `docs/QUOTES.md` (with the odd demo lines in section 2).

### Tabletop (src/tabletop.js)
- **d20 checks:** a low-poly 3D d20 (same build as the Lady's, `src/dice3d.js`, paler bone) tumbles on screen against a number (Seamanship, Talk, Luck); crew traits and standing add
  bonuses, natural 20 always wins, natural 1 always fails. Used by haggling (Market tab, once a day per harbour:
  +30% / +50% on a 20, or -10%) and by encounter cards.
- **Encounter cards:** every 3-6 minutes on open water a card turns over (floating chest, stowaway, peddler, squall,
  castaway, shoal, sails on the horizon, an empty rowboat, a singing buoy, the same gull, and at high dread a patch of glass). Two choices, many with a roll. Keys 1/2.
- **Crew:** up to two hired hands (taverns, Market tab), each silent, with a trait (Lucky, Old salt, Silver tongue,
  Strong rower, Sharp-eyed, Superstitious) and a wish (see a volcano/atoll/mangrove, visit family in a harbour).
  A fulfilled wish adds +1 to their bonus. Castaways can join for free. Listed in the log's Ship tab.
- **Dice at the tavern:** Pig against a local, first to 30, 10g stake (win 20g, sometimes a rumour). Space roll, H hold. A 3D pixel d6 tumbles for every throw, the local's too.
- Not yet: the Lady's die and these checks are deliberately separate; inspiration tokens could link them later.

### Tutorial additions
- **New starting goals:** *Dead calm* (chapter III opens with it: the wind dies until you have rowed about 50 units with the
  oars (G, then W) and caught a fish (stop, C); Mara explains both) and *Meet the locals* (hire a hand, or sit down for a
  game of dice). Goal order is now sail, harbour, dig, upgrade, calm, job, chart, tavern, perrin, checkchart, bottles, gossip,
  hut; saves from older builds may repeat or skip a goal.
- **Tutorial marks:** the harbour sign the current goal needs gets a bobbing gold arrow, and the button inside gets a
  pulsing gold outline (Shipwright's buy button, the Board's accept / deliver buttons, the Tavern's hire / dice buttons).
  Only goals with `tab` / `mark` in `objectives.js` have them (the early ones); later goals carry none.
- **Riddles:** only the first one (Perrin's, `giveMap(..., true)`) names the island and marks it on the chart. Any later riddle
  handed to the player is words only: no island name, no marker, no bearing in the Riddles tab until the island is charted.
- **Fullscreen:** New voyage reloads the page, which always leaves fullscreen; now the first key press or click after the
  reload takes you back in.

### Quest cues (design A, built)
- Finishing a main quest shows a big gold QUEST COMPLETE banner (title and reward), then about 2.7 s later a NEW QUEST card
  with the next quest's title and one line of text. The tracker flashes with a red NEW tag and the wind ring pulses for
  about 8 s. Side goals keep the small toast. The chapter card replaces the banner when a new chapter starts.
- Mara now starts talking at once when a quest completes (it no longer waits for her to finish a line, and the next
  quest's intro follows 0.8 s after she is done instead of 7 s); her lines also hold a little shorter.
- Concepts for the other designs: `docs/concept/quest-cues.html`.

### Lighthouses (six designs)
- Picked from the island's seed (`lighthouseKind` in world.js); Tama always keeps the classic red-and-white one.
  - **classic:** banded tower, red cap; stripes can be red, black, blue or amber on white.
  - **slim:** tall and white, one black band, a green door.
  - **brick:** a square stone tower with the keeper's cottage against it.
  - **iron:** an open iron frame on four legs, a red lantern room.
  - **squat:** short and fat, checkered blue and white, a wide gallery.
  - **pagoda:** a wooden three-tier lantern tower with glowing windows.
- All six light up at night and swing their beam onto the ship at full dread. `__game.lighthouses()` shows them on a raft.
  Picture: `docs/concept/lighthouses.png`.

### World variety
- Six villager designs, seven house kinds (taverns, bell towers, stilt houses...), three new island kinds:
  volcano (rare and big, ~1 in 250 cells), atoll, mangrove (each with a dark-mood detail). All emoji replaced by pixel glyphs.
- **Village life by the hour** (`villagePhase`): dawn 5-8 fishers on the dock and chimney smoke; day 8-18 market
  stalls, full crowd, dockers, laundry; evening 18-22 crowd and lanterns at the tavern; night 22-5 empty streets and
  one watchman with a lantern. Each harbour has a liveliness from its seed; sleepy villages (about 30%) have a
  siesta from 12-15 (hammocks, nobody else) and no night watchman. Atolls have a fisher family by day.
- `__game.scaleShot()` shows villagers next to houses and the ship. `__game.showcase('villagers' | 'houses')` puts a lineup on a raft for screenshots.

### Harbour greetings
- Docking now shows the harbour name across the top of the screen and keeps the menu low and compact.
- Sometimes a villager speaks first, in a typewriter box with an 8x8 portrait (`src/greetings.js`). Space, E,
  Enter or a click finishes the line, then the menu comes up. The line stays under the harbour name while you
  are ashore.
- **Rare on purpose:** always on the first visit to a harbour, then about 1 in 3 dockings, at most once per
  harbour per day and never within 4 minutes of the last one. Story beats (the hut directions) always speak.
- Who speaks depends on the hour (fishers and dockers at dawn, the fish-stall woman by day, the fiddler and
  lamplighter in the evening, the night watchman at night). Each villager has lines of their own; lines also
  come from the hour, the weather (rain, storm, fog, overcast, calm) and the dread stage.
- From stage 2 on, sometimes nobody says anything: a dark figure with pale eyes, and three big pixel dots, one every 1.3 s,
  as if they are just staring. More often the worse it gets.
- The shipwright's line moved to the top of the Shipwright tab.

### Newest: the dark hut
- One island 4-6 cells from home (out of sight of the start) has a crooked black hut on stilts,
  a purple window, bones on poles, a dead tree and a ring of pale stones. On the chart it is a black hut icon.
- Inside: an old woman who never speaks, and an old twenty-sided bone die (rendered low-poly and pixelated).
- One throw per in-game day:
  - **11-20:** a small prize (gold, 10 + 2x the roll, +40 on a 20); 17+ also gives a trinket for the journal.
  - **10:** nothing happens. "She almost smiles."
  - **1-9:** the screen flips to the full-dread look for a moment and back; she says nothing and writes something down.
- Mara comments after the first visit and after the third bad throw.

### After the first demo playtest
- Dice: the d6 now shows the rolled face straight on (the old tilt made you read the top face, which was a different
  number); the d20 leans in on the face that came up, in the checks and at the hut.
- Bottles are bigger and flash a gold glint every couple of seconds (bigger with distance); pickup range 6.5.
- In fullscreen, Esc pauses instead of leaving fullscreen (keyboard lock, Chrome/Edge; hold Esc to leave). P also pauses.
- Messages (quest done, rumours) sit above every menu.
- One villager line per day in total, wherever you dock (story beats excepted).
- The progress bar names the activity: reading the inscription, digging, picking fruit, salvaging the wreck.
- Gulls: about 10 instead of 22, smaller, faster, with wandering circles, swoops and glides.
- **Docking redesign (layout A, signposts on the pier):** the village stays in view and alive while you choose
  (people, gulls, waves keep moving; time stands still). Four places: Board (errands, passage, rumours), Market
  (standing, haggle, sell, shipyard), Tavern (rooms, hands for hire, dice), Shipwright. Red numbers on the signs:
  errands to finish here, goods to sell; "!" when an upgrade is affordable. Messages sit on the left, never covered.
- Later: more biome
  variety, deliberately not close to Dredge's look or structure.

### The die (one die, and her throws change the world)
- **One die:** the haggling and encounter-card checks roll the same bone d20 as hers. It darkens in four steps
  (`setDieWear`: days at sea / 12 + dread x 0.6) to old stained bone with a blood-dark 1. Checks do not touch the
  story yet. Haggling: a fail pays 10% less for your catch; a natural 1 pays 20% less and makes everything else at
  that harbour 10% dearer that day.
- **The day after a throw** (her last throw, that day and the next, `lastThrow()` in main.js): 20 pulls dread down
  0.3, 11-19 down 0.18, 10 nothing, 2-9 up 0.1, 1 up 0.15 (home only a shade darker; the real dark comes late). Prices: 15% up after 1-9, 10% down
  after 17-20; the harbour menus say only "Prices are up today. Nobody says why."
- **Candles:** one more in the hut for every low throw.
- **The world knows:** after the first throw the next pier greeting is about the number; later throws about half
  the time (`rollGreeting` in greetings.js). After a 1, a dark figure says only "One."
- **The bottle knew:** the second hut bottle in chapter V names the first throw (`state.story.fate`, 3-9, fixed per voyage),
  and the throw comes up that number. Mara notices. Then she reacts to the result (thicker water, a good mood, a sigh,
  or silence after a 1). The demo ends on this throw, so every voyage ends differently.
- Days without a throw (once she knows you) are written down too (`state.hut.skips`), never shown.
- The hut's bad-throw flash no longer sets off Mara's deep-water remarks.
- Possible paths (kind sea, stirring, empty table, fated thrower, refuser, tens) are in the story bible, "The die".

### Villages and the week (built: first examples)
- **The week:** Monday to Sunday (`state.dayN % 7`); the weekday shows under the harbour name, nowhere else.
  - **Market day (Wednesday), every harbour:** extra stalls and people; everything sells for a quarter more.
  - **Festival day, one weekday per harbour (Tama: Sunday):** bunting and lamps round the square; fish fetch +50%.
  - **Lantern night (Saturday), every harbour:** little lanterns float on the water round each island after dusk.
  - Mara mentions market day and lantern night in the morning, the first two times only.
  - **The paper (Friday), every market:** *The Harbour Tidings* (3g, one copy a week, `src/newspaper.js`). The region's
    weather for three days (true to the storm-front calendar and the region's character), one face from the harbour,
    the news (one item is something you did, from the gossip), a notice. Printed at the dread you buy it: stage 2 fewer
    gulls and lists kept, stage 3 the tide comes in twice, stage 4 *The Tidings*, "for those still awake", and the face is
    yours. The paper yellows and stains with it. Reread it from the market until the next Friday.
- **Village customs** (one per harbour, from the seed; `CUSTOMS` in world.js), shown, never explained:
  whitewash (white walls, blue roofs), lamps lit all night, no children, a dusk choir (a ring of villagers with
  candles round the pole), fishing boats with lanterns out at night, kites every afternoon, bells (a bell tower,
  and the bells ring at noon when you are near; Tama keeps the bells). Villagers have lines about their custom
  and about the day.
- **Harbours grow with your trade** (deliveries x2 + visits): level 1 more boats at the pier, level 2 a busier quay
  and lamps along the pier, level 3 a gate and bunting the length of the pier.
- **Local charts:** the board sells a hand-drawn chart of a harbour's waters (30g, once): every island within three
  cells goes on your map.
- Screenshots: `docs/concept/village-*.png`.

### World on a schedule, life at sea, false rumours (built)
- **Tides:** two a day, a little later each day. Islands rise and sink about a third of a unit with the water, so the
  beach widens at low tide and drowns at high tide. Low tide: wrecks pay 30% more, the shallows reach further (bigger
  collision radius). The harbour banner shows the tide; Mara mentions the first low tide.
- **Scheduled arrivals:** the floating market (Friday daytime, a hailable ship that buys your hold for a third more,
  sells a hand-drawn chart and oddments), the regatta (Sunday 13-16h, five boats racing past; they wave but do not stop),
  the whale migration (Thursday 7-18h, whales pass often and all head east).
- **Storm front:** every sixth afternoon (after chapter III) a front builds from noon; the evening before, a red sky
  warns of it (Mara says so once). Scaled by dread.
- **Harbour fishing boats:** every harbour has one: out at dawn (6:30-8:00), at its spot all day, home 15:30-17:30. About
  1 day in 11 it does not go out; in wrong water (dread 0.4+) about 1 in 11 it stays out all night and is back by
  itself before dawn, nobody aboard. Villagers mention it.
- **Regional wildlife and weather by faction sector:** flying fish are common in Reef and Free Cays waters and rare in
  Crown; sea turtles drift by in Free Cays, Lantern and a few Crown waters by day; Reef waters have more squalls,
  Lantern and Drowned waters more fog, Free Cays calmer.
- **False rumours:** about one bought harbour rumour in three is false and looks the same. Most lead to nothing (four
  lines); about a third of those lead somewhere stranger (a table laid for two with your ship's name on a cup; a bottle
  with a drawing of the island and a cross where you stand; a cairn of shells with a thank-you note and a warm shell).
- **More customs:** washing day every day (lines of cloth), carved figures along the pier that face the sea by day
  and the village after dusk, and a silent village (nobody speaks; a nod, a shell). Each custom also writes a note in
  the journal when you buy that village's chart (in its own voice).
- Screenshots: `docs/concept/world-schedule.png`, `docs/concept/life-at-sea-customs.png`.

### Biomes and world variety (planned, not built yet)
Concepts: `docs/concept/biome-*.png`, built in-engine with `__game.biome('coral' | 'rain' | 'sunken', x, z)` (dev only,
`src/concepts.js`). Keep clear of Dredge: biomes change how the sea sails and who lives there, not "a zone with a monster".
- **Coral shallows:** turquoise water over coral, sandbars, stilt villages. Read the water (paler = shallower); speed
  scrapes the hull; low tide opens shortcuts. Wrong: the coral rings look like writing from the crow's nest.
- **Rain belt:** steep green islands, waterfalls into the sea, drizzle and rainbows, villages under leaf roofs. Fruit
  regrows, rare fish bite in rain, gusty wind. Wrong: the rain falls upward for a moment; nobody mentions it.
- **Sunken streets:** roofs, chimneys, a bell tower and lamp posts out of shallow water; at low tide the streets show
  and boats pass between houses; salvage from windows. Seeds Mara's village. Wrong: the bell rings with no wind.
- Placement idea: a flavour per compass quarter from Tama, tied to the faction living there; dread still grows with
  distance, so each biome has a bright near version and a wrong far one.

**World on a schedule**
- (Built: the week, tides, floating market, regatta, whale migration, storm fronts.) Later: low-tide-only passages.

**Villages with character**
- (Built: customs, growth with trade, local charts.) Later: more customs, charts drawn in each village's own style.

**Life at sea**
- (Built: harbour fishing boats with routines, regional flying fish and turtles, regional weather by sector.) Later: pelicans and more species per biome, ships with routines between harbours.

**False rumours**
- Not every bought rumour is true. Most lead to nothing ("only sand, and someone else's footprints"); a few lead somewhere
  stranger than treasure.

### Story plan for version one (design, in the Story Bible)
- Version one = the six chapters paced to about an hour (targets, to be timed in playtests): Sea legs 0:00, Perrin's
  riddle 0:08, Earn your keep 0:18, Check my chart 0:30, Strange notes 0:42, The table 0:52, end card about 1:00.
- Five endings: The Long Sleep (final 20), Good Dreams (10-19), She Rises (1-9), Take Her Seat (sit; needs 3 offerings and
  3 strange rumours followed), The Unseen Throw (leave; only for those who stopped throwing after the first).
- The new features carry the story as small odd details (customs as clues, the harbour boat, strange rumours as
  invitations, whales and boats heading east). Their story roles are design only so far; see the Story Bible sections
  "The new features, and what each does for the story", "The first version", "Dread: the hints" and "Forks and endings".

## 2. Open storylines (started, resolved later)

### The Lady in the Hut (main thread)
- **What the player sees:** a silent woman, a die, a ledger she writes in after every low roll.
- **What is recorded:** `state.hut = { rolls: [{n, day}], wins, fails, visits, lastDay }`. Every throw is kept.
- **What it should lead to:**
  - The number of low rolls (her "entries") decides how the ending plays out (see brainstorm below).
  - Later visits: the hut changes (more candles, a second chair, the die gets darker, a page of the
    ledger left open with the player's ship drawn on it).
  - A natural 1 (not yet special) could be the trigger for a one-off event: the hut is empty next time.
  - The trinkets from high rolls (a tooth with a tiny ship carved in it, a warm black pearl...)
    are meant to come back as keys or offerings.
- **Never explained directly.** She never speaks; things are implied through Mara, notes in bottles, the map.

### The Eye
- The star-eye in the sky at full dread; the leviathan arches; the "Eye awakens" ending
  (after ~2.5 minutes at full dread). The ending currently loops you back to Tama with a wake-up line.
- To be linked with the hut: the lady's ledger and the Eye are connected (see brainstorm).

### The ship and her opposite
- Your ship is **the Merry Gull** (small, cheerful, ours).
- Far into the story a ghost ship may appear, or only be mentioned: **the Pained Raven** (working name; maybe the
  Mournful Raven), the Gull's exact opposite. Not in the game yet. Possible seeds already there: the shipwright finds
  another name scratched inside the hull ("Not the Gull. I left it."), and a bottle captain on your exact route.
  Never explain who sails her.

### Mara
- At full dread she forgets her village, says things she should not, stops answering hints.
- Not resolved: what Mara is, and whether she remembers any of it when you are back home.

### Old Perrin's riddles
- The first treasure riddle comes from Old Perrin via the harbourmaster. Perrin himself is never met.

## 3. Side stories (ideas, to be loosely linked)
1. **The Lighthouse Keepers' Ledger:** keepers log passing ships. Some entries are ships that have not
   sailed yet, one of them is yours, dated next week. Collect pages from several lighthouses.
2. **Old Perrin, the cartographer who never left port:** his riddles describe shores he could not have
   seen. His maps are drawn as if from below the water. He once visited the hut.
3. **Mara's village:** she cannot remember its name. A chain of rumours leads to an island that is on no map,
   because it was above water before the sea rose.
4. **The drowned bell:** a bell rings under the water near wrecks. Bring the clappers from five wrecks
   to a sunken belfry. Ringing it calls something up for one night.
5. **The fisherman's debt:** the fisherman who drags you home after a sinking keeps asking to be paid.
   He never wants gold.
6. **Letters in bottles from a captain on your route:** years old, same course, same stops, and the
   handwriting slowly becomes yours.
7. **The twin harbour:** two harbours with the same name on the chart. One of them is wrong, and the
   people there do not blink.
8. **Lantern Guild oil:** the guild's lamp oil comes from a deep fish. Oil deliveries; seen by that light,
   the world shows things it normally hides.
9. **The raider who surrenders:** a raider captain gives up without a fight and warns that the sea
   further out is eating sectors. Becomes an informant who can be found in different harbours.
10. **The other dice:** wrecks sometimes hold other twenty-sided dice, each missing a different number.
    The lady would very much like them back.
11. **The choir of gulls:** a gull follows the ship for days. At high dread the gulls cry in a rhythm
    that spells out the hut's location. The lady keeps one gull, very old.
12. **The island that moves:** one island is in a different place every time it is charted. It is resting
    on something.

### Little harbour quests (for the full game, not built yet)
Random errands offered on arrival. Details in the story bible, "Little harbour quests".
- **The lost kitten:** fetch a child's kitten from a fishing boat off a sandbar. Reward: a shell, standing.
- **The birthday cake:** deliver a cake to the next island before sunset; storms squash it. Reward: gold, a cake
  speed buff, the innkeeper greets you by name.
- **The other kitten:** the same quest, slightly wrong (dry, calm kitten facing your ship, the child repeats the
  first child's words, the same shell twice). Only from Off water on, once, in another harbour. Never explained.

## 4. Main story
The worked-out story (main story, Old Perrin, Mara's village, the island that moves, how they connect and
the build plan in six parts) lives in the shared story doc, which the user edits:
https://claude.ai/code/artifact/577e89fb-db92-4c7b-8108-25b3f56573e4
Read it before building any story part. Decided so far: the final throw of the Lady's d20 decides the ending (20 = she sleeps 100 more years, 10-19 = good dreams, 1-9 = she rises), the hidden ledger adds a bonus or punishment to that roll and is only revealed at the end, the Lady is never seen, Mara is a cheerful survivor (her real name is Mara), no handholding. The seeds below were the starting point.

### Original seeds
- The sea is a closed eyelid. Dread is the Eye stirring in its sleep; the full-dread effects are
  its dreams leaking.
- The lady keeps it asleep by throwing the die. Each low roll is a moment it nearly woke, and she writes it
  down. The player's throws count too: they have been helping her or hurting her without knowing.
- Possible endings driven by the ledger and the trinkets:
  - **Keep it asleep:** enough high rolls and the offerings; the world stays bright, Mara stays Mara.
  - **Wake it:** too many low rolls; the Eye opens and the Caribbean is remembered as something else.
  - **Take her seat:** the player becomes the next one at the table; the hut is now on Tama.
- Act structure idea: (1) sunny sailing and goals, (2) rumours of The Drowned, (3) the lady's errands
  (bring her a gull feather, a bell clapper, Mara's hat), (4) the descent through the Eerie and Cosmic waters,
  (5) the ending at the eye.

## 5. How to test quickly
- Sound mixer: `?dev=1`, then F8. Per-sound volume sliders, play/solo, live meters, Save volumes.json (see docs/AUDIO.md).
- Pause menu > New voyage (erase save), clicked twice, wipes the save and restarts. `?fresh=1` plays without loading or saving.
- Camera: R / drag up lowers it to deck level, where the view tilts up to the sky (it never goes below the waterline).
- `npm run dev`, then use URL flags: `?autostart=1&fresh=1&nomate=1`, `&dread=1`, `&time=0.9`, `&x=..&z=..`.
- Dev keys (only with `?dev=1`): 1-5 force a dread stage, 0 back to automatic, [ ] change the hour, ` shows debug info.
- `window.__game` exposes the game (e.g. `__game.world.hutDesc` for the hut island, `__game.hut`).
- Single-file builds (`python3 scripts/single.py`): `pocket-pirates-demo.html` (silent, no test tools) and
  `pocket-pirates-dev.html` (all sounds, volumes, mixer on F8, test keys and the full-dread menu).

## Autosave cue
- A small, compact (120x52) pixel ship sails across a wave strip (bottom right, "Voyage saved") when the game saves at a quest completion or on docking at a harbour. It appears only when a save really happens (not in `?fresh=1`); the silent periodic save every 4 s continues. Drawn in `main.js` (`SS_ART`), styled in `index.html` (`#saveship`).

## Concepts: log board and encounter scenes (not built)
- `docs/concept/log-board.html` (+ `log-board-a/b.png`): the captain's log as a deduction board. Clue cards on cork, red string for sure and dashed for doubt, pencil notes, "On the map" pencil circles. Nothing is ever marked right or wrong.
- `docs/concept/encounter.html` (+ `encounter-a/b/c.png`): one-time dice scenes at sea (Talk, Sail, Look, Offer, Leave). Once per voyage, remembered by the world, never required.
- Encounters redesigned (smaller, in the game's own box and buttons, not a separate scene) and made rare: about one every 3-4 days at sea, never in harbours, never part of any story. Log-board map guesses are a free memory aid. See `encounter-a..d.png`.

## Log board, sea encounters, treasure die (built)
- The captain's log tabs now sit along the top edge as paper slips: Map, Goals, Quests, Board, Journal, Ship, Standing (keys 1-7). The old Riddles and Rumours tabs are folded into the **Board**: every riddle, rumour, bottle and chart note is a pinned card; drag them, tie two with red string (sure), tie again for a dashed string (doubt), cut strings, pencil a note. "On the map" opens the chart in pencil mode: click an island to circle it (dashed, a second guess fainter). All of it is a free memory aid and never checked. Saved in `state.board`.
- **Sea encounters** reuse the existing cards, redesigned: a rare sign drifts near the ship (`src/sighting.js`: boat, crate, buoy, raft, silver shoal, glass), the usual [E] tag appears, and answering opens the villager-style box at the bottom with the world still visible. Only cards with something to see appear this way (chest, peddler, castaway, rowboat, buoy, stowaway crate, shoal, dark glass). One about every 25-40 minutes of sailing, never near islands, in fog or storms, or while fishing; never part of any story. Sail past and the sign sinks.
- **Treasure die:** a correct dig now throws the d20 for the quality of the find: 1 mostly rot (x0.4), 2-6 thin (x0.7), 7-14 fair, 15-19 rich (x1.4), 20 a king's ransom (x2), plus luck bonuses. Perrin's first chest stays fixed.
- **Advantage and disadvantage** on the d20 (`setAdvProvider` in `tabletop.js`): the die is thrown twice and the better (or worse) stands; they cancel. In now: digging the right shore on the first try and rum rations give advantage on the treasure throw; storms (sea rolls) and the dark without a lantern (sea and luck rolls) give disadvantage.

## Solid sea, a clear start, crew that leave
- **Solids** (`src/solids.js`): other ships, the harbour fishing boats, whales (while their back is out of the water), turtles, half-sunk wrecks, the encounter sign, and now **piers and the rowboat moored beside them** push the ship out instead of letting it sail through. Capsules for long things, circles for small ones.
- **Start:** the voyage begins on the open side of Tama's pier, clear of the fishing boat's berth (it used to spawn on top of it) and the moored rowboat.
- **Crew stay a while:** a hired hand stays 3-5 days (shown in the tavern and in the log), a rescued castaway or a passenger who asks to sail along stays 3 days, and a fulfilled wish adds 2 days. Then they go ashore. Ways to get a hand: the tavern (a different face on different days), a castaway at sea, now and then a passenger you delivered (30%).
- **Advantage sources added:** Mara's mood (`maraMood()` in main.js: cheerful if rested at a tavern within two days, hull at 60% or more and dread under 0.5; rattled if hull under 30% or dread 0.6 or more; else steady) gives advantage or disadvantage on sea and luck rolls, and shows in the log's Ship tab. Standing: talk rolls (haggling, bluffing) have advantage once you are a regular (standing 2 or more) at that harbour, and disadvantage when you are a stranger at its own counter (standing 0).
- **Hull as five planks** (HUD and log): the bar is replaced by five red planks, each a fifth of the hull's strength, so damage reads at a glance. Hull upgrades make every plank stronger. The whirlpool warning fires once per whirlpool (it used to repeat because the "told" flag was shared and reset by any far whirlpool).

## The demo is the whole bright game inside the fog
- **Demo build has no dread** (`dreadAtDistance` returns 0 when `window.__BUILD === 'demo'`; dream shifts too). The dev build keeps dread for testing. Nothing named after the full game shows: chapter acts now read "Fair winds" and "Loose talk" (no "Drowned"), and the Drowned faction/water only exist with dread.
- **New main goals** so every part is touched inside the radius: Passage (carry a passenger), Odd jobs (a board commission), Salvage rights (a wreck), Riddle me this (a second treasure riddle), A bed for the night (tavern sleep), Teach a raider a lesson (cannons now unlock in chapter IV; Mara's raider goal spawns a Reef raider if none is near). The four side goals that duplicated these were removed from the optional list.
- **After the hut and the end card nothing new unlocks:** "Keep sailing" in the demo no longer lifts the fog (the dev build still does); the fog stays at 1650 from Tama, and deliveries, passengers, commissions, treasure, fishing, crew, dice and the side goals all stay available. Cannons used to open after the demo; they now open in chapter IV.
- **The wind returns after the oars goal:** finishing "Dead calm" (or skipping it) cancels the forced calm and bans natural calms for ten minutes (`weather.noCalm`), so the delivery goal starts in a proper breeze. Mara says so.
- **No errands beyond the fog:** deliveries, passengers, commissions and rumours only point at places inside the current fog radius (`setReach` in `jobs.js`, set from `gateRadius` every frame). A delivery or passenger that already points beyond it (old save, or taken earlier) is released with a message, and the Quests tab has a "Give it up" button for both.
- **A second harbour inside the first radius:** Harbour Velto at cell -2,-1 (about 265 from Tama, formerly a jungle isle), so the first deliveries and passengers have somewhere to go. The Passage goal now always offers a passenger (the random "no one wants to travel" roll is skipped while it is the current goal), and the minimum passenger distance dropped from 250 to 150.
- **Goal counters:** a counting goal shows its progress next to its name in the tracker and the log, e.g. "Chart the sea (4/8)", "What the sea says (1/2)" (`count` on a goal, `goalCount` in objectives.js).
- **The demo ends ominously, ashore:** after the first hut throw the end card no longer appears at the hut. It comes at the next harbour you dock at: someone on the pier speaks of your number (always, even if another voice already spoke that day), and when that line is dismissed the end card follows after a beat. Mara's "was that hut always on our chart?" is a deliberate beat (the hut appears on the chart by itself), but it now fires at the next chart opening or within a minute of sailing, and never after the first throw.

## Combat, salvage, riddles, yard (this round)
- **Raiders:** rarer (22% of Reef traffic, one at a time), fire every 4.6-7 s and miss a lot: the faster you sail the more they miss (running well before the wind makes you hard to hit), and now and then a wild shot. They give up the chase past 210 units and never sit idle. You start with 8 cannonballs and **cannonballs are only bought** (sinking a raider pays gold, not ammo).
- **Floating barrels and crates are about three times rarer.**
- **Riddles tab is simple again** (the Board is gone): open riddles only, each with the island and bearing when known, rumours below, and a "Pencil on the map" button. A solved riddle leaves the tab and is listed in the Journal under "Solved riddles". **Half riddles:** some arches (a third of them, never Perrin's first) only hold half a riddle; the card says so and gives the direction of the other arch. Reading the twin arch (its back also carries the end of the other riddle) completes it; digging on half a riddle is refused.
- **Tutorial marks clear** once the goal is done, the moment you press a marked button, and the Board sign is no longer marked once a delivery is accepted.
- **Shipyard:** four new pennant colours (orange, teal, pink, black), four pennant shapes (pennant, swallowtail, banner, long streamer), and smaller figureheads. A 360 preview is designed in `docs/concept/shipyard-preview.html` (three options) and waits for a choice.

## Shipyard turntable, half-riddle icon, tacking goal, lighthouse tidbits
- **Shipyard is now the turntable (option A):** the ship turns slowly on its own in the middle (drag to turn, arrows turn a quarter, wheel zooms), a short panel on the right has tabs (Hull, Sails, Colour, Shape, Figure) and a swatch grid. Anything can be tried on first, owned or not; the line under it says "Trying: X, 30 gold", and Buy or Wear commits just that choice, Put back reverts it. Closing the yard puts back anything only tried on.
- **Half riddles** carry a small "1/2" mark on their card (and a "+" on an arch that holds another riddle's end).
- **New main goal "Beat to windward"** right after the oars goal (zig-zag until you have made 60 units upwind, with a counter); the optional side goal of the same name was removed.
- **Lighthouse tidbits:** the first time you pass within about 40 units of a lighthouse, the keeper calls something across the water: a line about the tower (three per design, six designs), where the nearest harbour lies, or something about the week (market day, floating market, regatta, whales, low tide, red sky, lantern night). Cosy, no spoilers.
- **Fishing variety is designed, not built:** `docs/concept/fishing-where.html` (A fisherman's log by water type, B spots at sea, C harbour talk).

## Fishing: where things bite (designs A and C, no markers)
- **Ten bright species** (four new: cuttlefish, barracuda, sea bream, moonfish) each have a habitat: water type (shallows, harbour, rocky edge, open, deep, over a wreck, atoll lagoon), hour and, for the golden grouper, low tide. The water around the line sets the odds (`fishEnv` in main.js, `habitatFit` in fishing.js); a poor fit is never impossible, so luck still counts. Nothing at sea points at any of it: no spots, no glints.
- **Fisherman's log** (Journal): only what the player has learned. Caught species show where and when they were caught; species a fisher has described show "Told: ..."; the rest stay as one "? ? ? (n more)" line.
- **Ask the fishers** (Tavern tab, "At the quay"): once a day per harbour a fisher describes where one unheard species bites, in their own words. It is the only way to be told.
- **Letters at the harbour:** Perrin's first riddle and his later note no longer arrive by themselves. At Harbour Tama a little letter icon sits on the Board sign (and a toast says a letter waits); inside, a "A letter" row has a "Take it" button. The riddle or note is only handed over when it is taken. The first one is marked for the tutorial (the dig goal), later ones are not.

## A quiet start (from playtest feedback: too much at once)
- The opening is now one thing at a time. The first minute shows only the ship, the goal tracker, one short Mara line and one control hint ("W let the sails out"). Pressing W reveals the sail gauge and Mara says what A and D do (the hint changes to "A / D steer"); once she has turned or sailed a little, the wind ring appears with its one-line explanation and the hint fades.
- The other HUD pieces arrive with what they belong to: gold with the first reward or coin, the place name after the first goal, the clock from the third goal, the hull planks at the first damage or when cannons unlock. Each new piece gets a short gold pulse.
- No "Charted", "Entering ... waters" toasts or "land ho" banner until two goals are done, and no chapter card for the very first goal.
- Mara's goal lines are cut to one or two short lines each. F1 shows the full control list. Old saves past the third goal, and test runs with `nomate`, see everything at once.
- **Slower, gentler opening (playtest round 2):** Mara's charming first line is back (first mate, the Merry Gull). The tide remark no longer comes first (all of Mara's remarks wait until two goals are done; the tide one until the fifth). Her lines stay on screen about twice as long and there is a breath between lines; if the sails stay furled for a while she says so once, kindly. The A/D line comes at least six seconds in, the wind ring ten seconds after that. A finished goal waits six seconds before the next one is announced (early goals), then 2.5.
- **Perrin's letter is quiet:** taking it no longer throws text. Mara asks "What have you got there, Captain?", tells the player to open the log (M) and look under Riddles, the Riddles tab is marked, and when it is opened she answers once. She stays on screen (bottom left) in the harbour and the log while this happens. The second letter works the same way with the Journal tab.
- **Dolphins, whales, sightings and the optional goals (Friends of the sea etc.) wait** until the seventh goal (or old saves and test runs), so the first goals only teach sailing, docking, digging and shopping.
- **No "[E] Visit Harbour Tama" at the very start** (it appears once the first goal is done and Mara sends the player back), and **villagers' arrival lines wait until the seventh goal** (story beats such as the hut gossip, and the line that ends the demo, still come when due).
- **Mara explains first, then sends you back:** the first goal ("Find your sea legs") can only complete once she has explained the steering and the wind ring and has finished speaking; only then does the "return to Tama" goal come. Every later goal waits 8 seconds (early ones) or 5 seconds after Mara's last line before the next is announced.
- **Mara only speaks about the quest in hand early on:** until the seventh goal her unprompted remarks (weather, dusk, tide, red sky, market day, lantern night, regatta, whales, sightings) are held back; only the ones tied to a mechanic the player is using (arch riddles, hiring crew, raiders, ammunition, low hull, storms, the fog wall) come through, and none is ever added on top of a line she is still saying.
- **No redundant letter lines:** goal intros can depend on state. If Perrin's letter is already taken and read when the dig goal is announced (or his second note when the chart goal is), Mara skips "take the letter" and goes straight to what to do next.
- **Opening cinematic:** a brand-new voyage (not a continued one, not test runs) opens with a 9-second shot: letterbox bars, the camera high over Tama easing down and in until it sits behind the ship, then the HUD returns and Mara's first line begins. Any key or click skips it ("any key to skip" fades in after a moment); `?intro=1` forces it for testing.
- **The NEW QUEST card follows Mara:** "QUEST COMPLETE" still shows at once, but the NEW QUEST card, the tracker's new goal and the wind-ring ping now arrive when Mara announces the goal ("Nicely done. Now bring her back to Tama's pier..."), after her outro and the pause. While the next goal is pending the tracker stays empty.
- **Lighthouse keepers wait for the tutorial:** their tidbits no longer fire during the opening goals (same gate as dolphins and sightings, `laterOK()`). Feature Overview now describes the delayed NEW QUEST card too.
- **Start audit:** a fresh headless voyage logged every toast and Mara line. Market and regatta notices and the "wind is shifting" toast now wait for the tutorial too (`laterOK()` / `onbAll()`). Still allowed early: the fog-wall line at the edge of the allowed radius, and bottle/barrel pickups if you sail into them.
- **Gull colony recording:** `public/audio/gulls.ogg` (from the supplied seagulls.mp3) loops as ambience. Its level follows the distance to the nearest circling gull (`fauna.nearBird`, `gullLevel()` in main.js, squared fall-off from ~120 units); a low-pass on the loop opens as it gets louder so distant gulls sound dull and close ones clear. Quieter at night, in rain/storm, off by dread 0.35. Dev build only (the demo is silent).
- **Coast bed:** `public/audio/coast.ogg` (supplied coastal breeze and distant gulls) loops softly near island shores and while moored or in a harbour/greeting/shipyard (`coastLevel()` in main.js, runs every frame so it also plays with a menu open). Fades with night, storms and dread. Dev build only (the demo is silent).
- **Wind recording:** `public/audio/wind.ogg` is now the supplied wind (mono). `AudioBus.driftWind` slowly varies its volume, stereo pan and pitch, so repeats of the 43 s loop don't sound alike. Dev build only.
- **Mixer:** new "All to 0%" button (every cue to silence, MASTER/MUSIC kept) for building the mix from scratch; solo/play audition a sound even at 0%.
- **First custom music:** `music_3.ogg` replaced by the supplied D - G - B "Dread" piece (1:42, melancholic). Plays in the Wrong stage band; dev build only (the demo has no dread and no sound).
- **Soundtrack key decided:** D (Dm / D Dorian), bass D, home chord D F A, motif D - G - B. Written up in `docs/AUDIO.md` ("Key and theme"); tempo still open.
- **Gulls come and go:** the gull loop now fades in for 5-20 s and out for 20-65 s (`AudioBus.driftGulls`), so it is no longer constant even at a gull island; closer means longer calls and shorter gaps.
- **Ship companion sketch (not in the game yet):** `src/companion.js` builds a low-poly ginger cat and a gull that wander between a few deck spots (barrel, crate, rope coil, forward of the mast); the gull also flies off for 40-100 s and returns. Dev hook only: `__game.companion('cat' | 'gull')` (second slot `'_pet2'`). Picture: `docs/concept/ship-companion.png`. Finding: at normal sailing distance both are tiny and the sail hides the deck, so the gull reads best against the sky (bowsprit, mast top) and the cat when docked or zoomed in. Decisions open: cat, gull or both; how it is acquired; sounds (soft mew); behaviour in dread.
- **Companions are in (optional harbour events):** an "On the pier" row at the bottom of the harbour board offers a ginger cat (Tama) and a gull (Velto in the demo; other harbours about two in seven, `petOffer` in main.js). It only appears once `laterOK()` (tutorial well under way); a toast at docking hints at it; ignoring it costs nothing. Taking one saves `state.story.pets`, the `Companion` (src/companion.js) wanders the deck, the gull flies off 40-100 s and returns, and both are hidden from dread 0.6. Not yet: sounds (soft mew), names, a log line.
- **One-time sea caves (new, `src/caves.js`):** a dark cave mouth on a rocky, volcanic or jungle shore (about one such isle in nine; the demo guarantees three near Tama, one of each kind). Press E close to the mouth with the ship stopped. It is a short scene in the sea-encounter card box: each room has 2-3 choices, most with a d20 check (crew bonuses and advantage apply), results can lead to another room or end the visit. Ending, won or lost, makes the tide close over the mouth and it never returns (`state.story.caves`). "Not yet" at the doorway keeps it. Never marked on the chart, never part of any story, appears only once `laterOK()` and below dread 0.5.
  - **The Hermit's Larder** (comic): washing line, a hermit, tea, pickles; talk and luck checks; coin, a note about where big fish wait.
  - **The Rising Grotto** (tense): a chest on a ledge as the tide rises; seamanship and luck; gold, or a bruise.
  - **The Tally Niche** (quiet): marks on a wall, a compass, a tin box; luck; gold, a treasure rumour, or just leaving it alone.
  - Add more by writing a node graph in `CAVES` (format in the file header). Picture: `docs/concept/caves.png`.
- **Cave screen concepts (not built):** the cave becomes its own full screen, the ship waiting at the mouth. Four layouts in `docs/concept/cave-screen.html` (+ `cave-screen-a..d.png`): A the passage (first-person tunnel, tide gauge), B the lantern circle (black screen, one lit circle, greeting-box dialogue with a portrait), C the cutaway (cross-section of the rock, rooms lit one by one), D the gamebook page (framed picture plus parchment with paragraph numbers and a d20 readout). Waiting on a pick.
- **Caves are now their own full screen (built):** `src/cavescene.js` draws the 320x180 dithered picture and `#cave` in index.html holds the title and the blue-and-gold text box. Two looks, as chosen from the concepts: B "lantern circle" for the Hermit's Larder and the Tally Niche (black screen, one lit circle, flickering lamp, the hermit has a portrait in the box), A "passage" for the Rising Grotto (first-person tunnel, shimmering water that rises room by room, a tide gauge on the right). Each room has its own picture (`SCENES` in cavescene.js). After a choice resolves the options fold away so the picture stays visible. Keys: 1-3 choose, E continues. Picture: `docs/concept/cave-screens-built.png`.

## Implemented in the full game only (not in the demo build)
Built and working in the dev build; switched off when `window.__BUILD === 'demo'`.
- **One-time sea caves** (`src/caves.js`, `src/cavescene.js`): three small dice-and-choices side quests on rocky, volcanic and jungle shores, each its own full screen (the Hermit's Larder, the Rising Grotto, the Tally Niche). They appear from the fourth goal on (once `laterOK()` is true) and below half dread, are never marked on the chart, and sink for good after one visit. The demo build never shows them (`caves.update` is disabled there).
- **The demo ships with sound:** `AUDIO_ENABLED` is now always true. The demo file carries every sound except the dread-stage cues (`DEMO_SKIP`: music_3..5, amb_3..5, whisper, stage_up), has the pause menu Sound and Music toggles, and still has no mixer or test tools. Demo 4.6 MB, dev 5.9 MB.
- **Cover images for itch.io:** `docs/concept/cover.html` renders four 630x500 designs (shown at 2x) from in-game shots (`cover-bg-*.jpg`) with the game's own logo: `cover-a-open-sea.png`, `cover-b-harbour.png`, `cover-c-dusk.png`, `cover-d-night.png`.
- **Player volume sliders:** the pause menu now has Music, "Sea, wind, gulls" and Effects sliders (0-100%, saved in settings) on top of the Sound/Music toggles; in the demo and dev build. Audio now routes through `musicBus`, `ambBus` and `sfxBus`.
- **Short pause menu:** the sound toggles and volume sliders moved into their own "Sound and music" panel (Back or Esc returns). The main pause menu is now Resume, Ask Mara, Controls, Fullscreen, Captain's log, Sound and music, New voyage (dev builds add the full-dread test and mixer).
- **Pause menu in bundles:** the main menu is Resume, Captain's log, Ask Mara, Settings, Controls, New voyage. **Settings** holds Sound and music, Display (Ocean, Night view, Lamp) and Fullscreen; dev builds add one **Dev tools** button (full-dread test, mixer, studio). Back and Esc go up one level; the sound toggles no longer throw you back to the main menu. Panels live in `showPause` / `PAUSE_PARENT` in main.js.
- **30 s trailer:** gameplay rendered frame by frame from the real game (virtual clock, 1920x1080 at 30 fps): intro shot over Tama, sailing, the harbour approach, a cave with the d20 roll, night, a storm, dusk end card with "Play the free demo". Captions: Set sail / Make landfall / Roll the dice / Keep the lantern lit / Weather the storm. Two files (with a quiet sea, wind and gull bed, and fully silent). Scripts in `docs/trailer/`. The cave and d20 shot uses a full-game feature.
- **"Multiple paths" (story bible, design only):** seven optional dark threads built on horror tales and sea myths, three of seven awake per voyage: the Drowned Bell, the Ferryman's Coin, the Colour, the Hollow Harbour, the Music out of the Fog, the Strange High House, the Other Captain. Ways in (rumours, objects, places and times, people, dice, calendar, dreams, refusal, caves), new mechanics (marks, listening, the Spread, pact cards, ship swap, Welcome meter, tune playing, unreliable log, lantern oil), repeatability, two possible new endings and a build order. Full game only, nothing built yet. See the Story Bible, section "Multiple paths".
- **The Colour (thread prototype, `src/threads.js`; full game only):** a hidden source atoll (picked from the seed, 450-1300 from Tama, in practice about 950-1100 so it shows once the fog has opened) with a violet dithered patch on the water that grows 4 units a day and jumps toward harbours (max 4 patches). In a patch 70% of bites are the "bright fish" (8-20 kg, worth a lot, unnamed row in the fisherman's log; each catch fades one crew wish). Touched harbours sell fish 15% higher and say the stalls are full of bright ones. Entry: a fisher at a quay may mention it (once, `askFish`), Mara says one line at first sight. Ends: seal the spring (press E at the source: full-screen scene `colourspring` in caves.js / cavescene.js with three checks, costs a little gold and hull; the patches then shrink 7 a day), sell the last of it to a quiet buyer at a market (x2.2 price, Salt mark in `story.marks`), or let it spread (the sea gains a violet tint up to 0.3). Dev hook: `__game.threads`. Not built: the Tide of Threads (always awake in this prototype), Marks on the Standing page, fruit ripening overnight, crew cost, links to other threads. Needs `story.free` or a chapter-3 fog gate (1250) to be reached.
- **Tide of Threads and Marks (built, `src/marks.js`):** the seven threads are listed in `THREAD_DEFS` (only the Colour is built). `threads.setup()` decides which are awake for a voyage: by the seed, 3 of 7 (`pickAwake`, same seed = same three), stored in `state.story.threads`; a voyage from before this had only the Colour. Dev build: the title screen has a **Threads (dev)** panel (By the seed / Choose, with a checkbox per thread, or None; remembered in this browser, applied at Set sail), and `?threads=colour,bell`, `?threads=all`, `none`, `seeded` override it. **Marks** (`story.marks`): Counted (natural 1 on a cave, spring or encounter roll), Called (natural 20), Salt-marked (selling the bright fish); Owed and Quiet are defined for later threads. They show only on the Standing page, under "What is said of you", in the world's words; nothing else reads them yet. Marks and threads are off in the demo build. Hooks: `__game.threads`, `__game.addMark(key)`.
- **All seven threads are built (full game only; `src/thread_mods.js`, `src/threadscenes.js`, hub in `src/threads.js`):** each awake thread is a module the `Threads` hub drives every frame (`update`, `interact`, `harbourRow`, `onDock`, `onRest`, `onSalvage`, `modAdjust`, `clue`, `flag`, `event`). Sites are open water picked from the seed (`threads.pick`, saved in `story.tp.<id>.site`). New in `openCave`: node text/choices as functions, `choice.if: 'thread:flag'`, `node.enter`, `fx.event`. Scenes: `house`, `bellreef`, `ferry`, `hollow`, `musichouse`, `raven` (painters in cavescene.js). Keepsakes (`story.keeps`) show on the Standing page; the tavern has an "Overheard" line per awake thread. Details and how they interact: Story Bible, "Multiple paths: as built".
  - Bug fixed on the way: far-off natural caves could get an undefined kind (negative hash) and stop the frame loop; `AudioBus.tone` was a name clash, the new method is `playTone`.
  - Not built: Take Her Seat (the Hollow only reserves it), lantern-oil and unreliable-log mechanics, Mara going silent on the Raven (she says one line), fruit overnight, Hollow's fishing bonus is a catch-value x1.25.
- **Village styles (new, `src/villagestyles.js`):** harbours were all one ring of cottages on a flat plateau. Now every harbour has a style picked from the seed (Tama stays classic, the second harbour is a fishing village): fishing, terraced white town, thatch huts, market town, fortress, farm with windmill, shrine village, wreckers' cove. Each changes the island outline and size, the ground colours, the house palette and shapes, the street plan, a landmark and the plants (see STYLE.md). Cottages, the tavern and all the crowds, the dock, customs and week layers work as before. Dev: `window.__villageTest = {style}` forces the second harbour's style, `__game.setAshoreCam(pos, look)` aims the harbour camera. Picture: `docs/concept/village-styles.png`. Not done: style-specific villagers and market goods, harbour names that fit the style, hills or cliffs (all villages are still flat plateaus).
- **Village terrain shapes (`SHAPES` in villagestyles.js, `terrainHeight` in world.js):** harbours are no longer flat. Dune, hill, cliff, terraced hillside and bowl (hollow with a ridge); each style draws from two or three of them (fortress mostly cliff, terraced white town on terraces, wreckers' cove in a bowl or on a cliff...). The village keeps one level so crowds, layers and customs work unchanged; the ground falls to the sea around it with a ramp to the pier, finer terrain mesh (30 segments) and rock colour on steep faces. Dock angle is now `desc.dockTh` (fixed per island, so the terrain can ramp toward it). Dev: `__villageTest = {style, shape}` forces the second harbour. Not done: stairs on the ramp, houses on several levels, villagers walking the ramp.
- **Steps and slope houses:** every hill, cliff and terraced harbour now has a stair up the ramp from the pier (lanterns on posts) and the terraced and hill ones have houses on several levels down the slope; terraces are flat treads with short risers. Still not done: villagers walking the ramp, a market or well on a lower terrace.
- **Caribbean houses (inspired by Sid Meier's Pirates!):** four new house kinds, colonial, planter, thatch and church, with hipped terracotta or palm-thatch roofs, verandas, balconies, shutters and a lived-in front yard; every village style now mixes them (classic gets a church in place of a second bell tower). The white town no longer uses tall flat boxes: it is colonial and planter houses with terracotta roofs, a church and a dome chapel, and palms instead of cypresses. Dev: `__game.showcase('houses')` shows all kinds on a raft.
- **Fort, faction flag, washing lines:** every port flies its sector's faction colours from the church tower and from a small stone fort on the shore (Tama and about half of the other ports; fortress towns keep their own walls), and has 2-4 laundry lines between the houses. Bug fixed on the way: the white town's houses had turned into tall towers (a search-and-replace had stretched them). Picture of four finished villages: `docs/concept/village-four.png`.
- **Fortress style and stone fort removed (too medieval):** the fort-town style is gone (eight village styles remain), and the shore fort is replaced by `ruins()`: a few low broken walls of weathered coral stone with ragged tops, rubble, moss, an arch stump and a rusted cannon lying in the sand (Tama and about half the ports). Every port now has the faction flag on a pole at the landing instead of on the fort.
- **Four water styles as 5 s loops (dev tests, not in the game's own sea):** toon facets, retro bands, clear shallows with caustics, dark rollers. They sit in the ocean shader behind `uWStyle` (0 = the current water, unchanged); each repeats exactly every 5 s. Stills and notes: `docs/concept/water/`. Dev hook: `window.__waterLock = {style, t}`. Not done: a CPU twin of the new wave shapes (so the ship would ride them), a setting to pick one, per-region use (shallows near atolls, rollers in the far sea).
- **The sea, decided:** toon facets are the base water, dark rollers blend in with distance, dread, storms and rain (eased over about 25 s, never a switch), and water near any island is lighter, shallower and calmer. Ship, fauna and fishing use the same wave formulas as the shader (`waveHeight`, `WATER` in ocean.js). The two other loop-test styles (retro bands, clear shallows) were dropped. See `docs/concept/water/README.md`.
- **Silent demo:** `python3 scripts/single.py` now also writes `pocket-pirates-demo-silent.html` (the demo with no sound at all: `window.__SILENT` turns `AUDIO_ENABLED` off, nothing embedded, about 1 MB smaller than the demo with sound).
- **Irregular rough water:** the rollers were too regular (a few waves on fixed rows, foam on a grid). Now seven waves of unrelated directions and speeds, a slow envelope that makes sets of bigger and smaller waves, a warp that bends the crests, and foam that is torn into ragged patches by drifting noise instead of grid blocks (calm foam caps too). Same formulas on CPU and GPU. No demo rebuilt this round.
- **Wind wisps broken up:** the drifting wind lines (`src/windfx.js`) were thin, straight and parallel. Now each wisp is two to five short chunky dashes of different lengths, gaps, widths and brightness along a lazy curve that wanders with the gusts, fading in and out over 4-10 s and respawning with new random shapes (flat ribbons, additive, no thin GL lines). No demo rebuilt.

- Sound studio (dev, F9): load own music/sounds, trim on a waveform, place by situation + dread + state (loop/once, fades, hush game music), force situations to test, export soundtrack.json + WAVs. See docs/AUDIO.md.

## Smoother weather and dusk (playtest: sudden fog, everything too fast)
- **Weather easing** (`weather.js`): clouds, rain, storm and fog now chase their target through two stages, an S-curve with a visible lead-in (grey sky, haze) before the weather arrives. Fog is the slowest (90% in about 75 s, was 7 s), rain about 40 s, storm about 55 s. The fog band of the noise is also wider. Forced weather (title scenes, dev) is still fast.
- **Day and night** (`daynight.js`): the sun-height curve is wider (dusk about 90 s, dawn about 75 s, was 49 s and 38 s), twilight is wider, and the clock pace eases between day and night over two hours either side of 06:00 and 19:00 instead of jumping (the day is still exactly 10 minutes).
- Not changed: lighthouse lamps still switch on at once at dusk (`world.setLit`).

## Regions look different (first slice)
- **Village style follows the faction** (`FACTION_WEIGHTS` in `villagestyles.js`, `lookFactionAt` in `sectors.js`): each of the four factions leans on a few looks, every look stays possible so no region is uniform. Crown: colonial classic towns, markets, farms. Free Cays: thatch, fishing. Reef: wreckers' coves, thatch, fishing. Lantern Guild: shrine towns, terraced, markets. The Drowned: wreckers, fishing, shrine. Measured inside the fog limit over 8 seeds: Lantern 57% shrine, Reef 43% wreckers, Crown 46% classic, Free Cays 27% thatch.
- **Soft borders:** within 90 units of a sector edge a village may wear the neighbour's look (up to about 4 in 10 at the edge; never a Drowned look in a bright sector). Tama and Velto are unchanged.
- **Next for regions (not built):** vegetation and water tint, ship silhouettes, market goods and fish per region, village greetings per region, a signature instrument per faction (the composer is making these; same key and meter, see AUDIO.md).

- **Stage 1 music builds with the quests:** six instrument stems (99 BPM, run through HOIST) replace `music_1` on open sea. Silent until the first quest, then bass + shaperbox, then one more instrument per quest; they swell, drop out and come back, wander in the stereo field and sit under a moving low-pass as if heard over the waves. See docs/AUDIO.md and `src/layers.js`.
- **Recorded ambience in:** light ocean waves as the sea bed; light rain from two recordings that cross-fade slowly, and a separate heavy storm bed (rain drumming on the deck) blended by rain and storm strength; a long distant thunder roll that comes now and then in strong rain (and after lightning, never piling up). A quiet `forest` bed waits for the big forest islands (ROADMAP).
- **Light rain and storms look different:** drizzle is a pale grey, misty day on a milky, quieter sea with thin upright rain; a storm turns the sky slate-black, the water dark and heaving (whipped up within seconds), the light cold, the clouds scudding, the rain a dense sideways sheet. See STYLE.md.
- **Tavern music:** four stems through HOIST play in every harbour's tavern, quiet and muffled as if through the wall (fainter and duller elsewhere in the harbour); the sea's music steps aside while it plays.
- **Sound trimmed to the chosen set:** only ui, dig, buy, pause, chapter, fail, success, card, roll_d6, roll_d20, cast, bite, catch and the recorded thunder remain as effects; all other effects, `surf` and the placeholder music (`music_1/2/4/5`) are gone and no longer synthesised. The stage-1 band now lasts longer: full to dread 0.3, only eases to 40% by a shore, and drops instruments out less often.
- **More placeholders out:** the stage ambience beds (`amb_1`..`amb_5`), the night bed (`amb_night`) and the rowing loop (`oars`) are removed and no longer synthesised.
- **Wind loop removed** (it was a synthesised placeholder): storms are now heard through the storm rain and the distant thunder.
- **Stage-1 music in scenes:** the full band alternates with line-ups of two or three instruments (always a different combination), changing on 4-bar phrases (`SeaLayers.nextScene`).
- **Always-marked buttons at the board:** a waiting letter (Perrin's "Take it", from the very first visit to Tama) and "Take aboard" for a passenger are marked every time, along with the Board sign: later there is no other help.
- **Oars in the water:** the blades now dip well under the surface on the pull and lift clear on the return (they used to hover at the waterline).
- **Compass dot to Tama for Perrin's letters:** while a letter from Perrin waits at Tama (the riddle before you have taken it, and "A note from Perrin"), the compass dot points to Harbour Tama.
- **The hut on the chart can be seen:** the first time you open the chart after the hut appears, it opens framed on the ship and the hut, and the hut is drawn bigger, on top of the trees (it was a speck under the palms). If Mara notices before you have looked, she sends you to the chart instead of asking about something you have not seen.
- **Fewer wrecks:** half-sunk wrecks are a rare find now (8% of open sea cells, was 20%).
- **The dark hut is a witch's hut on a blighted island:** the hut's island is bigger and ragged, with black sand, dead grass, bare dead trees, pale fungus, stakes in the shallows and crows; the hut is round, on crooked stilts, under a bent witch's-hat thatch with charms hanging from the eaves (STYLE.md). The chart icon matches.
- **Murky water round the hut:** the sea round the hut's island is olive-black with drifting scum instead of turquoise shallows, fading out over about 90 units (`uMurk`, `mats.murkShallow` / `murkFoam`).
- **Battle music:** the Raiders theme (moved up a semitone to F minor to fit the band, through HOIST) joins the main theme while a fight with raiders is on; the whole band plays and the filter opens a little.
- **Voice blips:** very soft blips while Mara and villagers talk.
- **Villager portraits at 16x16:** every speaker has a detailed face of their own (`src/faces.js`).
- **The interface opens with the story:** at the start only what the current quest needs can be clicked (harbour signs, board buttons, log tabs); the rest is greyed out and opens quest by quest (`src/gates.js`, table in DESIGN.md).
- **"A bed for the night" is no longer a main goal:** it made you wait for 17:00. Beds at the tavern are still there (open with the tavern sign). Old saves past it move back one goal.
- **A second guitar arp:** two takes of the arp swap at irregular times in stage 1, never overlapping (`s1_guitar2`).
- **Feedback round:** fishing has a cast-power meter and line tension (it can snap); digging is a shovel timing game (stones, cave-ins); the band sometimes falls silent or plays one instrument alone; Mara only talks about the quest until the tavern chapter (no tide line, no cat at the start); no "good haul" after you have bought; no repeat of "Perrin left something" once the letter is taken; gulls quieter when docked; the passenger mark only until your first passenger; chapter and dig sounds at 40%, voice blips audible; Perrin's isle a little further from Tama; the hut is not on its island until the story reaches it.
- **Minigames chosen:** fishing is the bite ring (after Dredge), digging is probing the shore (hot and cold with stones and the tide). The Raiders battle layer is a new take (F minor, no pitch shift needed).
- **Playtest fixes:** shipwright Hull/Cannons rows (were "undefined"/NaN on a new save); M opens the log from the harbour; Perrin's notes at the top of the Journal ("Letters and bottles"); the bite ring's misses no longer drain the meter (three misses means three); the right prompt after a tide fail; Mara's side remarks never cut in before a new quest; no villager greeting while Mara is talking, and the greeting line sits in the board panel; your delivery is not listed twice; early deliveries stay within ~420 units; clearer damp shades and a legend on the dig grid; shorter dead-calm line; chapter III renamed "Working waters"; no island named Mara or Tama.
- **Storms hurt:** a gale with the sails out tears at the rigging (6 hull per hit, a warning the first time: reef with S or take the oars), broadsides hurt more (7), and the hull does not mend during a storm.
- **Night music:** a calmer version of the song plays from dusk to daybreak instead of the stage-1 band; the night is longer (4 minutes, the day 11.5).
- **"Dread" (music_3) in the band's key:** shifted from B minor down six semitones to F minor (tempo, length and loudness unchanged), so the cross-fade from the stage-1 band stays in key.
- **Stage 2 music:** four stems through HOIST (grey skies) play on open sea between the stage-1 band and "Dread"; the night version is louder (it was easy to miss under the sea).
- **The hut's theme:** on the first visit only, a dread-stage-4 theme (pluck, sub drone, drums through HOIST) rises as you near the hut and plays inside, alone; sailing away brings the normal music back. The hut's island is smaller and the loneliest one out there, harder to stumble on.
- **Dev bar (dev build only):** a bar at the top sets the hour (dawn, noon, dusk, night; keys 1-4) and jumps to any main quest, back and forth (dropdown, < >, keys , and .); going back rewinds the story flags later quests set. The dread keys are gone (dread follows distance).
- **Dread slider on the dev bar** (`auto` returns to dread by distance); docs brought up to date (README dev tools, AUDIO music map and custom tracks, DESIGN dev tools, checklist).

## Hand-made places, wind play, upgrades that open places, one glimpse, controller, pins (after the critique pass)
From the critique "what goes stale on a long voyage" (compared with Wind Waker, Dredge, Sunless Sea, Sea of Thieves):
- **Seven hand-made islands** (`src/landmarks.js` for the look, `src/places.js` for play). Forced cells with open water in
  the eight cells round them, so each stands alone on the horizon. Each has its own outline, ground colours and props, a
  silhouette you can pick out from far off, and something to find ashore (stop, E, "Go ashore"):
  - **The Grey Tooth** (crag, 280, 100): a bare rock of basalt columns, guano, gannets, a sea arch; a cairn on top with a
    tin box of ship names. Charts the Ribs and the Drowned Bell.
  - **Hollowgreen** (grove, -300, 180): a small, very lush wood, broadleaf trees in layers, a spring falling into a pool,
    a clearing with a stone table and a rope swing. Mends the hull and gives fruit once a day; the forest bed plays near it.
  - **The Halved Isle** (broken, -380, -500): half the island is missing. A clean cliff with the rock layers showing faces
    Tama, half a house on the edge, the missing half lies tilted under the water with one chunk still sticking out.
    Inside a fog bank (a white dome visible from far off). Half a strongbox: 60 gold.
  - Smaller ones: **The Drowned Bell** (60, 320: a sea stack with a leaning bell tower, the roofs of a drowned street at
    the waterline; charts Wick's Rock), **Wick's Rock** (430, -320: a lone brick lighthouse, the keeper's cottage, his
    boat and washing; from his gallery you chart all seven places, the isles round you and every current),
    **The Ribs** (-560, 70: a sandbar of wrecked ships' ribs, a snapped mast, a buried figurehead, behind a ring of
    breakers; salvage every three days) and **Glass Lagoon** (540, 360: an atoll with coral and a chest on the bottom,
    behind a broken reef ring; 150 gold once).
  - Each place is a chain: the Tooth points to the Bell and the Ribs, the Bell to Wick's Rock, Wick charts the rest.
  - Not a storyline: the strange touches stay small (the bell has no clapper; nobody came back for the other half).
- **Upgrades open places** (Dredge-style): Rudder 2 threads the reef round Glass Lagoon, Hull 2 takes the breakers round
  the Ribs (and halves storm damage), Lantern 2 cuts the fog bank round the Halved Isle. Without them the reef stops you,
  the breakers throw you back (a little damage), the fog turns the bow round; each says which upgrade would do it.
  Spyglass: far shapes get a label over them (`?` by eye, "a leaning tower" with a spyglass, the name once charted).
- **Wind play** (`src/seaplay.js`): **gusts** are dark ruffled patches (cat's paws) that come down the wind from upwind
  every 5-11 s; steer into one with the sails up for ~4 s of +32% speed. **Currents**: six lanes and a ring round Tama
  ("the Round") marked by foam streaks drifting along them; they carry the ship (~3 units/s). They link home waters to
  the hand-made places. The first time you meet each, a short toast names it; ridden currents (or all of them, after
  Wick's gallery) are drawn on the chart as dashed arrows.
- **The glimpse** (`src/glimpse.js`): once, about 12 s after you sail more than 150 away from your first throw at the
  hut: for nine seconds the wind drops, the sea goes flat, all sound goes away, the gulls stop and turn to look, any
  lighthouse in sight swings its beam onto the deck, and a tall dark figure with a pale blank face stands on the water
  off the bow (there, then not there). Then everything is normal. Mara: "Captain? You went quiet." It is in the demo too
  (it uses no dread), so the demo ends on one unexplained moment. Never explained, never referred to again.
- **Controller** (`src/gamepad.js`): standard-mapping pads become key presses (see README), so every menu works.
- **Pins on the chart:** click the map (not in pencil mode) to drop a pin, click it again to remove it; up to six. The
  compass dot follows the newest pin until you are within 22 of it, then it is removed ("You reached your pin").

## Lamp oil and minigame varieties (after the critique pass, part 2)
- **Lamp oil** (`src/oil.js`): the one thing a voyage uses up. The lantern burns oil whenever it is lit (night, thick fog,
  a storm): about 0.26 a second, so a full lamp (100, +30 per Lantern level) lasts about a night and a half. The dark is
  hungrier with dread (up to +80%). It counts from main goal 4 ("Dead calm", when the Market opens); before that the lamp
  stays full. HUD: a flame and an amber bar under the cannonballs (red and blinking below a quarter). Mara warns at a
  quarter, once per dark spell. **Empty while lit:** the lantern is out, the fog closes in to a third and goes darker, and
  you cannot fish ("Too dark to see the line"). Never a game over. **Refill:** the Market sells it ("Fill the lantern",
  0.42 g a unit, with harbour discounts); Wick at Wick's Rock fills it for nothing. Saved as `state.oil`.
- **Five ways the fishing ring plays** (`RING_KINDS`, `ringKind` in fishing.js), picked by the water when the fish is
  hooked; the ring's colour and the first line say which:
  - *Wreck water* (by a wreck): red snag marks among the green; a snag costs two strikes and the snags move after each hit.
  - *Night water* (after dark): the marks are invisible except near the needle and in a slow pulse.
  - *Heavy swell* (rain or storm): the needle surges and slows with the waves.
  - *Deep water* (far from land): two long marks, a slow heavy needle; **hold** C / Space while on green to pull, let go
    off it; holding off the mark strains the line (a red ring) and costs a strike.
  - *Reef water* (by rocks, reefs, a lagoon): the marks dart to a new place every 1-1.6 s, flickering just before.
  - *Calm* anywhere else: the ring as before.
- **Three new beaches for digging** (`BEACHES` in digging.js; each treasure isle has one, from its seed; Perrin's first
  chest is always plain sand):
  - *Shingle*: grey ground, three more stones, the shovel takes three cracks, and every hole shows how many stones lie
    next to it (grey dots).
  - *Dunes*: pale sand; every third dig the wind fills your oldest open hole and its colour is lost.
  - *Mud shore*: brown ground, no tide (the light fades instead) and three more digs, but after each dig the mud swallows
    a square beside your holes (never the chest).

## Counter melody, torn sails
- **Counter melody** in stage 1 (`s1_counter`, layers.js `COUNTER`): rare, slow fade in and out over the band (see AUDIO.md).
- **Torn sails:** too much canvas in a strong wind (wind strength over 1.05 or a storm over 0.45, sails over 55%) builds strain;
  the sail bar blinks orange and a toast says to reef (S). Keep going (about 8 s at full sail in a full storm, longer in a plain
  gale, less with better sails) and the mainsail tears: holes, long rips, the clew gone and three rags flapping
  (`Ship.setTorn`), the sail bar turns red, and the ship sails at **66%** speed until mended. **Patch kit:** one aboard at the
  start, room for three, 35 g at any Market (SAILCLOTH); stop anywhere at sea and press E ("Patch the torn sail", 4.5 s).
  **No kit:** any harbour's sailmaker mends it free when you dock. Mara says which. Counts from the Market chapter (like
  oil). Saved as `state.sailsTorn`, `state.patchKits`. The old gale hull damage with the sails out still applies in storms.
- **Night pad and second pluck:** the night switches between the night band and a big calm pad (`n1_pad`; calm seas favour the
  pad), and the main melody swaps between the pluck and the composer's variation (`s1_pluck2`), never together. Quest and chapter
  sounds are quieter. See AUDIO.md.
- **Torn sails only in real storms** (playtest: too sensitive): strain builds only when the storm is over 0.6 and the wind over
  1.0; everyday wind and squalls never tear the sail. In a full storm at full sail: warning after ~4 s, tear after ~12 s.
- **Darker nights** (playtest: too bright). Found the cause: since 21 Oct the line that passes the light level and wave height
  to the shaders sat inside a comment, so the world kept daylight brightness at night (and the waves did not follow the
  weather). Fixed; on top: night light floor 0.17 (was 0.3), darker night sky and fog, the view closes in (fog at 45%), and the
  lantern throws a wider, warmer pool on the water so it matters; with the lamp out it is darker still. The ship's wake no
  longer glows cyan at night.
- **Lantern switch:** L (or click the oil flame, or press the left stick) puts the lantern out or lights it again
  (`state.story.lampOff`). Out, it burns no oil, but the night is as dark as with an empty lamp (short view, no fishing). It
  will not light with no oil.
- **Lost in fog** (playtest: a current carried the ship to the fog bank, which pushed back, and it was stuck): fog no longer
  pushes. Past the chapter fog wall, or inside the fog bank round the Halved Isle without Lantern 2, you are *lost*: the view
  closes to a white-out (about 10 units), the helm and sail keys do not answer, and the ship wanders (a slow weave) while it
  is always drawn back out the way it came (`fogLost` in main.js, `places.lost`, `gateLost`). Control returns as you leave.
- **Fewer, fainter currents:** three lanes now (the Tooth Run, the Green Drift, the Reef Road), all well inside the fog; the
  ring round Tama and the lanes that ran toward fog are gone. Foam streaks are fewer (46), thinner and half as bright. Every
  current fades out near any fog (`fogEdge`), so none can carry the ship into it.
- **Waves by distance from land:** one shared factor (`seaScale` / GLSL `landNear`) for the water and everything that floats:
  0.35 by islands and harbours, about 1 some 120 out, up to 1.7 in open sea 260+ from land. Measured swell at the Tama pier
  0.32, ~120 out 0.78, open sea 1.44.
- **Four ocean designs** (pause menu "Ocean", remembered, or `?ocean=0..4`; `docs/concept/ocean_designs.jpg`): 0 Toon facets
  (the original), 1 Soft swell (smooth light in five dithered tones, lace foam on crests), 2 Painted bands (height bands like a
  sea chart with pale contour lines riding the waves), 3 Wind chop (a small fast chop over the swell, stronger out at sea, sun
  sparkles and whitecap flecks), 4 Deep sheen (dark clear water, the sky's sheen at a slant, long wind-drawn foam streaks).
  Styles 1-4 use smooth normals from the wave function itself (no flat triangles) and an ordered dither so they stay pixel art.
- **Night view and lamp settings** (pause menu "Night view" / "Lamp", or `?nightview=0..3&lamp=0..3`): view distance and
  moonlight together: Pitch dark (28% of day view, light 0.11), Dark (45%, 0.17, default), Moonlit (65%, 0.26), Bright moon
  (85%, 0.36); lamp pool: Candle, Lantern (default), Bright, Beacon. Comparison images in docs/concept.
- **Night = moon phases** (default "Night: Moon phases" in the pause menu; fixed views still selectable): each night (19:00 to
  06:00) is either a new moon (Pitch dark: 20% of the day's view, light 0.065, no moon, dark clouds) or a full moon (Moonlit:
  65%, 0.26), chosen per night from the seed. Fixed a weather floor that kept every clear night at 0.28 light.
- **Lamp default: Candle.** **Ocean default: Chop facets** (new design 5: 70% wind chop over 30% toon facets); the dark rollers
  of a rough sea get the same chop, so storms match. New settings keys (v2) so the new defaults apply.
- **No text over islands while sailing:** the far labels are gone (the spyglass is just view distance and zoom again).
- **Storms easier to read:** less darkening (light x0.82 and x0.7 instead of x0.65 and x0.58), the sea keeps more of its colour,
  the horizon stays lighter, the view shrinks less, the lantern shows in a storm like at night, and lighthouses already burn.
- **Gusts drawn by the water itself** (playtest: the dark scratch lines looked odd): a gust is now a soft, ragged patch of
  darker, finely rippled water in the ocean shader (`uGust`, four patches from seaplay.js), dithered like the rest of the sea.
- **Smoother wind streaks:** wisps are continuous, gently curving lines that taper at both ends (thin and faint, no dashes),
  56 of them, thinner and fainter than before.
- **Every hit shows on the hull:** planks drain partly (a damaged plank fills from the bottom to what is left of it) and the
  row shakes on a hit; before, a storm's 6-7 point hits only removed a plank every third hit, so the red flash looked like
  nothing happened.
- **Wave sets in any weather:** a slow travelling pattern makes the swell bigger and smaller (about 0.5x to 1.45x) with a longer
  roller in the big sets, on the GPU and the CPU alike. Measured in calm water ~60 from Tama: 6-second ranges 0.41 to 0.98.
- **The ship floats with weight and meets resistance** (ship.js): height, pitch and roll follow the water through damped springs
  (a heavy hull that lags the waves and settles with a little overshoot) instead of copying the surface; the bow rides up with
  speed, nods when the ship speeds up or slows down, it heels with the wind in the sails and leans out in a turn, and squats a
  little at speed. Climbing a wave face costs up to 28% speed, running down one gives up to 18%; a hard turn drags; the hull
  keeps its momentum and only slowly follows the bow (turns slide), with a touch of leeway from the wind. When the bow drops
  into a trough at speed it throws spray. `docs/concept/boat_motion.mp4`.
- **Handling like a boat** (playtest: turns too floaty and too easy): the rudder needs water flowing past it (at a standstill
  it barely turns: ~11 deg in 3 s), the swing builds up and dies away (yaw inertia), and very fast it is a little stiffer.
  Sideways the keel bites hard (lateral speed decays at 5.5/s), so a turn slides only briefly. Measured: half sail 95 deg in 3 s
  (+24 after letting go), full sail 71 deg (+19); sideways slide 0.06-0.11. Rowing keeps its own easy turning for docking.

## Look pass: wake, shores, sails, islands, sky, rain, other ships
- **Wake and bow wave** (`src/wake.js`): a trail of points behind the stern opens into a V of broken foam (the arms spread with
  age, thin and fade over ~4 s), a churned strip right behind the stern, and white water peeling off both sides of the bow,
  longer and brighter with speed. The round wake puffs are fewer. Traffic ships within 220 have their own.
- **Shores, seabed, fish, rain** (ocean shader): broken lines of foam roll in and break near every shore (uneven spacing, only
  stretches of each line), a wash at the edge; in the shallows the seabed shows through (sand ripples, darker rock and weed,
  dithered), small fish shadows drift in loops over it by day; rain leaves rings spreading on the surface near the camera.
- **Sails and rigging:** pointed too close to the wind the mainsail and jib go slack and flutter (luff); a gust fills the sail
  fuller; a forestay, two backstays and four shrouds as thin dark lines.
- **Islands vary** (rolled separately, so the world stays put): a slight colour shift per island, a cliff face on one side of
  ~40% of jungle isles, two to four sea stacks off ~70% of rocky ones.
- **Sky:** clouds take the sunrise and sunset colour; a high layer of thin cirrus streaks; a storm wall (a dark cloud bank with
  grey rain curtains under it) rises over the horizon upwind as a storm or a front comes near (`fx.stormWall`).
- **Other ships** float like yours (springs, heel with the wind, squat at speed) and leave wakes.

## World hints: what the sea tells you without words (src/secrets.js, rare and irregular on purpose)
- **The Kestrel (transits).** Two pilot's daymarks (a tarred pole on a black rock, white top with a black band) stand at sea
  south-east of Hollowgreen's waters. From one spot only, the near post sits exactly in front of the Grey Tooth and the far
  post in front of the Drowned Bell's tower; that is where the Kestrel lies. The lines come from the world: the Tooth's cairn
  lid has a scratched drawing of a white post in front of the rock (and KESTREL crossed off the ship list); two pier tales
  (Tama, Velto; rare, once each, after the tavern chapter) disagree about everything (calm noon / night squall) except the
  line each one saw; a third harbour may say there never was a Kestrel. Stopped over the spot a dark shape shows under the
  water and bubbles rise: send someone down (+180 gold, a note). Tama's dusk watcher looks toward it.
- **Low-tide wrecks:** off ~7% of islands far from Tama a wreck's ribs and mast come up only at low tide; salvage once.
- **Smoke:** ~5% of lonely jungle/rocky isles have a man living there; a thin smoke column rises about one day in three. The
  first visit he scratches a treasure isle into your chart; later visits vary (sometimes only a warm fire).
- **The dusk watcher:** Tama and ~40% of harbours have one figure who stands at the water's edge at dusk, on the side that
  faces the nearest secret (smoke isle or low-tide wreck; Tama's faces the Kestrel). Gone once the sea goes wrong.
- **Birds:** at dusk in open water a small V of gulls flies home toward the nearest land; at dawn they fly out from it. With
  dread over 0.55 they fly the wrong way.
- **Cross-swell: cut** after the playtest (the sea here is so full of islands that every point was inside the band: it could not
  hint at anything, and it doubled the water's cost).
- **Dig beach redesign + noon shadow:** the dig is now a little beach seen from above (dithered sand, shells, pebbles, weed,
  waves lapping, the island's edge), with the treasure arch at the top throwing its real sun shadow (long and slanting in the
  morning, short at noon, none at night). On "noon-shadow" isles (riddle ends "At noon, the arch points.") the chest lies
  under the noon tip of the shadow of the arch's top.
- **Playtest fixes (gameplay agent's strict review):** noon-shadow riddles had no eligible isle (the dread limit excluded all
  but Perrin's): the limit is gone, so they are a later-game riddle (12 isles within 25 cells), and the arch is made shorter on
  beaches where a low sun would throw the tip off the sand or sideways off the beach (chest under the noon tip in 100% of 1200
  test starts, sun 0.45-1.0). The dig view was mirrored (fixed). The cross-swell was cut (see above). Smoke is unfogged, darker
  and lies in a low wind-laid trail where the default camera looks. Camp visits: one per day, and the note only says he drew
  an island when he did. No "Stop the ship" prompt gives the Kestrel away while you sail over it; its shape reads from 45 and
  stronger. Birds fly lower (8) and cross the view ahead of the bow. Low-tide salvage goes through the normal wreck path
  (wrong loot, threads, stats). Unloaded secret meshes are disposed. The watcher stands at the water's edge, never above 1.5,
  with a lit lantern. The dig shadow fades under cloud and rain.

## Shop polish and the lantern's sight
- **The lantern lets you see further** while it is lit at night, in fog and in storms: +15% view per level (45% at Beacon).
- **Shipwright redesigned:** a wider panel with one card per upgrade: a pixel icon (new rudder, spyglass and crew icons), level
  pips, "Now:" what you have, the next level's effect, a teal tag for what it opens (reef gaps, breakers, fog banks, more oil),
  a coin price button, "N short" when you cannot afford it, MASTERWORK when maxed. Buying flashes the card gold, pops the new
  pip and flashes the gold counter. Fixed: coin, sail and hull icons did not render inline (only as HUD icons).
- **Market and other harbour tabs:** rows are small cards, buttons wider; lamp oil shows a fill gauge, patch kits three pips;
  the panel scrolls with a visible pixel scrollbar; shops get a wider panel.
- **Glints fixed** (playtest: the sun/moon reflection raced the other way while sailing): the reflection is a soft path toward
  the light, and inside it single cells twinkle in place on their own clock (style 0 and the chop styles), instead of a
  view-dependent threshold that swept across the water as the camera moved.
- **More voices:** two new lines for each of the eight passengers (some quietly point at the world's hints: lines that line up,
  the man on the empty island, the watcher at dusk), three more Mara/passenger exchanges, two more seasick lines; 11 new bottle
  notes across the five dread stages (one mentions the two white posts near the Tooth, one the low tide).


## Harbour life: every harbour its own place (src/harbourlife.js, src/localgames.js)
From playtest feedback: a tester did every errand on every island, ferrying passengers and goods back and forth, and it
went stale. Each harbour now has things only it has. All of it opens with the tavern (chapter III).
- **A resident with a story** (board, top): one named person per harbour, four steps, one step a day. Steps can need a
  fish, fruit, 10 lamp oil, a night visit or the festival day, and some send you to a partner harbour (the nearest one
  the fog allows) and back. Tama has Ada the baker (partner Velto), Velto has Tilda and her dog (partner Tama); other
  harbours get one of: Ines at the lamp, Pim the boatbuilder, Old Sabe, Lune who sings, Marisol the bride, Corvo who
  counts ships. Some end bright, some end quietly wrong (Ines, Sabe, Lune, Corvo). Nothing is explained.
- **The harbour changes for good** when a story ends: a prop by the pier (bunting and a two-name sign, the dog, a cold
  lamp, Pim's little boat with a red sail, Sabe's chair, a ring of candles, a flower arch, a washed wall) and a line on
  the board.
- **The house dish** (tavern): one per village style, lasts until the dawn after next, one at a time. Fish pie (speed),
  fisher's stew (bites), honey bread (sail handling), coconut curry (gusts last longer), spiced rum (less sail strain),
  pepper pot (more fruit), bitter tea (see further at night and in fog, bigger lamp glow), salt pork (mend at sea, even in storms).
- **The week's event:** each harbour's festival day has a name by style (Bell Sunday, Fleet Home, Stone Day, Kite Day,
  The Grand Auction, Harvest Fair, Lantern Vigil, Strongarm Night). The board shows when. The local game pays double that
  day, and a great score on the day gives a keepsake (state.life.keep).
- **Local games** (real low-poly 3D scenes built like the world: Builder meshes, PS1 materials, the real ocean, villagers, drawn by the game renderer and post; a thin 2D layer for meters and pop-up words; tavern, once a day per harbour, stake 5g), one per style: Ring the peal (Simon on four bells),
  Mend the net (stop the shuttle), Skip a stone (power + angle), Fly the kite (hold A/D in the band), The auction (bid or
  pass on lots), Coconut shy (timing), Float the lanterns (through a moving gap), Arm-wrestle (push on the beat).
- **Gossip travels:** finished stories, treasure, a sunk raider and a festival win are talked about in other harbours
  (greetings, once per harbour per piece of news).
- **Fragments of an old story** (tavern, "AN OLD STORY"): one per harbour, once it knows you (two of: a resident step,
  its game, its dish) and from chapter IV on. The source fits the village (the bell's inscription, a fisher's story, a
  terrace painting, a counting rhyme, a dice seller, a ledger page wrapping eggs, a shrine carving, a figurehead) plus
  four spares for a second harbour of the same style. They go into the journal. They point at the table by the water
  and the one who keeps the count, and never name her. 12 in all.
- Test: `__game.life`, `__game.openHarbour(id, tab)`, `__game.localGames.open(id, title, cb)`.

## The sea chart, redesigned (src/chart.js)
Playtest note: the old chart was hard to read (beige land on beige paper, faint labels, clutter). Four directions were mocked
up; the chosen one (D) is built in the game's own style:
- The Map tab now takes nearly the whole screen: the chart plus a parchment side panel.
- Chart: drawn at half resolution and shown pixelated. Dithered teal sea, pale shallows and a foam line round every shore,
  flat sand islands with green or rock interiors and a dark ink coast. Harbours, treasure, rumours, errands and pins are
  9x9 pixel icons on coloured badges (red = places and finds, gold = errands, purple = your pins). Harbour names in Pirata
  One, other names in DotGothic16, cream with a dark rim. The fog wall is a grey dither. A dashed gold line runs to the
  errand you follow; currents you know are dotted lanes. Pixel compass bottom left.
- Hover an island: a parchment card with its kind, faction, your errands there, the resident's story step, its festival,
  a buried chest or rumour.
- Side panel: the sea's name and faction, the errand you follow (bearing and distance), toggles with counts for each
  marker kind and for island names, this week's festivals in known harbours, and the line key.
- The full-dread warp (drifting islands, phantoms, TURN BACK) still works on the new chart.

## Mockups and the 90-second demo video (Nov 2026)
- **Map directions:** `docs/concept/map/` holds mockups A (admiralty chart), B (explorer's parchment), C (clean game UI)
  and D (hybrid), drawn from the real islands round Tama (`mock.html`), plus `map-new*.png` of the built chart (D, in the
  game's style).
- **Quest following (not built yet):** `docs/concept/quests/` holds four mockups over real game frames:
  1. a parchment quest card with the story line above, an edge arrow and a gold wind-ring tick;
  2. on arrival, a marker over the pier and "Dock at the pier";
  3. a "Delivered!" stamp, with TAB cycling to the next errand;
  4. the Quests tab with a FOLLOWING ribbon, distances, progress bars and deadline suns.
  Suggested order to build: 1, 2, then TAB from 3.
- **Tavern games:** `docs/concept/localgames-3d.png` shows all eight 3D scenes; `localgames-2d-old.png` is the earlier
  painted version, for comparison.
- **Video:** `docs/trailer/demo90/Hoist_demo_90s.mp4` is a 90-second gameplay video with no caves, ending at the hut on
  the stage 4 theme. The shot, music and edit scripts sit beside it.

## Calmer water (playtest: water moved back and forth, felt like sailing sideways)
- **Swell at half pace** (`SWELL_SPEED = 0.5` in `ocean.js`, used by the shader and by `waveHeight`, so the ship still rides what you see). Before, crests of different directions ran at 4-6 units/s and slid back and forth.
- **Chop and sparkles slowed:** the wind chop drifts at a third of its old speed, flecks and gust ripples slower, sparkles re-roll every 1.4 s instead of 0.5 s, and the chop's shading contrast is lower.
- Not measured in play yet. If it still tires the eyes: the next step is making the swell travel in one direction (some crests run against each other, `waveH`), or a pause-menu "Calm water" setting.

## Taller, clearer swell
- **Open sea rises and falls twice as high** (`OPEN_SEA = 2.0` in `ocean.js`, shader and CPU twin together; near land the water keeps its old low height, so piers and shores are unchanged). Foam and crest tones are scaled against it so the foam amount stays the same.
- **Easier to see:** crests catch the light and troughs sink into shade (in the toon look and the default chop look), and the highest crests get a pale lip. The swell keeps the slower pace from the calmer-water change.
- The ship rides the taller swell (pitch and roll follow `waveHeight`). If it feels too lively, lower `OPEN_SEA` (1.5 is a good middle).

## The master story file
- `docs/STORY_MASTER.txt` (built by `python3 scripts/story_export.py`) is the file the writer edits and uploads again. Parts: A how to use (IDs, status marks, how to add, delete, move), B premise and rules, C cast, D structure (dread, chapters, acts), E main quest (every goal), F the world atlas (how places are found, the five regions with story slots, the hand-made places, harbours, open slots), G threads and side seeds, H endings, I systems that carry story, J every in-game line (1227, each with a stable ID such as OBJ-0001), K writer's log.
- **Import:** the edited upload is diffed against the file in git by ID; changed lines go into the source file named by the ID's code (OBJ objectives.js, PAS passengers.js, ...). Lines marked `??` are asked about first.
- (Superseded 2026-11-11: part J is now pulled from the code on every export; `docs/STORY_AND_DIALOGUE.txt` is removed.)

## Free Cays night: guitar and violin
- The somber guitar (`fc_night`) and violin (`fc_violin`) play in Free Cays waters at night instead of the night band and pad, in episodes (each alone, both together, or one joining the other) with long silences between (see `docs/AUDIO.md`). Rendered through HOIST like the other night instruments. First regional music; the template for each faction's own instrument.

## The exploration story (draft, for the writer)
- `docs/STORY_EXPLORATION.txt`: the main story carried by exploring instead of fetching (the Act 3 errands are cut). Seven questions answered in different regions, a hidden "understanding" per question, 15 new places (three per region), the existing islands as chapters, the Kestrel chain, the fragments as the spine, second looks, a log that remembers, the world marking the chart, contradictions on purpose, three phases (gather, compare, decide), and endings with options that depend on what was understood (including the Free Cays tune). Everything is a draft for the writer; nothing is built.

## The ship rides the swell; waves with variety
- **Floating** (`src/float.js`, used by the player's ship and every other ship): the water under the hull is read at nine points over a stretch a little longer than the hull and fitted with a plane (mean height, slope along, slope across). Heave is a stiff, well damped spring that also follows the water's own vertical speed, so the hull rises and falls WITH the swell instead of lagging it (a plain damped spring trails a moving target and let the old hull sink into the troughs). The hull cannot be pulled more than 0.35 under its mean waterline or lifted more than 0.75 above it; pitch and roll follow the slope with a little weight and are limited to 0.62 and 0.68 rad. The ship still slows going up a face and speeds up going down (`ship.slope`).
- **Measured** (simulation, 5 minutes under way at speed 8, same water): time with the hull more than 0.3 under its waterline: eerie sea 24.6% -> 0.2%, cosmic 29% -> 0.7%, storm 36% -> 4.3% (stuck at the floor), calm 5.2% -> 0%. Worst dip in a storm was 4.4 units, now 0.35. Heave acceleration and tilt rate stay within about 1.5x of the old values in calm, 1.3x in a storm.
- **Big swells eased** (`SWELL_CAP = 9` in `ocean.js`, GPU and CPU): above about 6 units the height is compressed (the cosmic storm went from +-15 to +-7.7); calm and middle seas are untouched.
- **Waves with variety** (`ocean.js`, GPU and CPU): each wave train is now taller in some stretches and lower in others, varying along its own crest line (three slow patch functions, about 25-60 units across), and a second, shorter warp makes the crests meander. Neighbouring crests now differ in height and strength; no line of waves is the same all along. Top-down height maps: old and new in calm and rough sea were compared (not saved).
- Not done: the ship's horizontal drift with the water (orbital motion), and the camera's own dip in a deep trough. If the new motion is too lively in a storm, the tilt springs are in `float.js` (pitch 2.8, roll 2.3).

## Fix: the ship was often under water (playtest screenshot)
- **Cause:** the first version of `float.js` aimed the hull at the AVERAGE water height over a 7.6-unit stretch. On a crest the average is lower than the crest under the hull's middle, and with the taller swell that was up to about 1 unit: the hull sat down in the wave. (The shader and the CPU wave function were checked against each other in a WebGL test: they agree to 0.001, so it was not a mismatch.)
- **Now:** heave aims at 60% the (smoothed) water under the middle and 40% the average, and the hull may never be more than 0.3 under the water below its middle. Measured against the water at its centre (5 minutes under way at speed 8): below -0.3 in calm 0%, middle 0%, rough 0.5%, cosmic 0.8% (was 3%, 3%, 9%, 14%; worst dip -1.4 before, -0.3 now).
- **Camera** rises and falls with the slow swell (65% of the hull's height, smoothed over about a second), so on a big swell the ship does not sit in a pit with water walls above the lens (`camSwell` in `main.js`).
- If the heave still feels too lively: it follows the swell more exactly than before, so it moves more (heave acceleration about 3x the old, because the old hull lagged). The levers are `OPEN_SEA` in `ocean.js` (1.5 is a good middle) and the heave spring in `float.js` (8 rad/s, 0.9).

## The ship rides higher
- Playtest: still a little low. The hull's lift above the water is now 0.52 (was 0.12; other ships 0.4, was 0.1) and the hull may not go below the water under its middle. Measured: on average 0.45 above the water at its centre in every sea, never below it. If it is too high, `lift` in `ship.js` (and `traffic.js`) is the one number.

## The figure after the first hut throw is now a broken diver
- `src/glimpse.js`: the figure that stands on the water during the glimpse (about 12 s after you sail 150 away from your first throw) is no longer a tall dark pale-faced shape. It is a deep-sea diver, broken: leaning, standing in the water to the knee, a tipped and dented copper helmet with a cracked front window and one side pane missing, a swollen dark suit hanging in torn strips with kelp in it, one arm hanging too low and the other bent the wrong way, and a snapped air hose trailing from the back of the helmet with its brass fitting open. Scale 1.9 (about 12 units tall). Same timing as before: there at 2 s, gone at 6.6 s, no fade; wind, sea, sound, gulls and lighthouses behave as before.
- Not changed: the portrait of "Someone on the pier" (a black shape with pale eyes, used for the staring greeting and for "One.") and the full-dread watchers. If the diver should replace the pier portrait too, it is a 16x16 template in `src/faces.js` (`someone`).
- Story notes: a diver fits the sea theme (someone who went down and was kept there), the Kestrel and the Drowned. Nothing explains it. For the writer: STORY_EXPLORATION.txt does not mention the figure yet; the Q-8 answer (the demo ends after the first throw after the figure appears) now means the diver.
- **Rusted, with more detail** (`src/glimpse.js`): the diver's metal is corroded copper with flaking orange rust patches, verdigris, seam bands, rivet rows (round the window, the collar, the neck ring, the belt and the cuffs) and barnacle clusters on the helmet, breastplate and boots. Long rust streaks run down the canvas suit from the collar and the window frame, with brown stains and seams on the suit. Lead boots and belt are rusted and strapped, with a buckle and two weights. Elbow plate, rusted cuffs, a snapped lifeline chain from the belt, and rust rings on the air hose, ending in a rusted open fitting.
- **Standing on the water, upright** (`src/glimpse.js`, `main.js`): the diver no longer leans or stands to the knee. He is completely straight, helmet level, with the soles of his boots on the surface; his height follows the swell (`waveHeight`) while he is there, so he never sinks or hovers. Scale 1.6 (about 13 units tall). The dent, cracked glass, missing pane, bent arm and snapped hose stay.
- **The diver's face** (`src/faces.js` `someone`, `src/greetings.js`): when he speaks he has a 16x16 portrait like the villagers: a rusted copper helmet, a brass frame with rivets round a cracked dark glass, the left side pane missing, verdigris and orange rust, and the top of a breastplate with bolts. The old black shape with pale eyes is gone. The speaker keeps the id `someone` (so the staring "..." at stage 2 and above and the "One." after a throw of 1 use him) and is now named "A diver on the pier". Per-speaker colour overrides (`pal`) were added to the face painter for his glass and cracks.


## World redesign proposal (2026-11-10)
- `docs/WORLD_REDESIGN.md`: structure-gated strata, tide/night/loop topology, `seen` clue ledger and capabilities. Built in part (strata gates and dread, clue ledger, 13 new places, Slack current, loop seam, tally, set-the-die-down, Kestrel lamp, tone fixes); see section 9 of that file for what is not built. Open: Mara canon (forgets vs remembers), Two Players, demo end.

## Island art specification (2026-11-10)
- `docs/ART_SPEC.md`: zone themes and palettes, 20 per-place specs, formation vocabulary, budgets, readability rules and a 17-check validation list. Specification only; no `src/` change. Gameplay hooks needed: far-label fog fade, Table hidden until `d3Open`, progression cues from `state.story.seen`.
- Art spec built in part: state props (tide/night/calm/upgrade/clue), `KIND_DARK`/`LM_DARK`, sea mist, fog ramp, 13 places reworked; see ART_SPEC.md section 11.
- Deep forms built: S4/S5 wild islands grow bone (ribs, spines, throats, arches, sockets, glow pool), Halved Isle spines; see ART_SPEC.md section 11.
- Art checks: `scripts/art_checks.cjs` (18/18). Far labels now live. Halved Isle shaft, Tooth gannets.
- Round two: clue abilities hum/rest/lookup/cupmark/wreckticks/date/streetline built; `scripts/world_checks.cjs` 12/12; art checks 20/20; audio brief in AUDIO.md; STYLE.md section 9.

## Interface fixes after the UI critique (2026-11-11)
- **The log's tabs hold still** (`index.html`): the book hangs from one top edge on every tab and the chart page shifts the row in, so the bookmarks are in the same place on Map and on the book pages. A click beside the book no longer closes the log.
- **The anchor** (`ship.js` `anchored`, `main.js` `anchorTick`): E at a treasure shore, fruit isle, wreck, landmark, cave, thread or for a patch works while still under way: the prompt reads "Dropping anchor...", the hull stops in a few lengths and the action starts by itself. While digging, salvaging, patching or fishing the ship lies at anchor and cannot drift, so a dig is no longer lost to drift. Secrets still only show when you have stopped by yourself.
- **Perrin's letters open where you take them** (`main.js` `openLetter`): the riddle (or the note) lies open on the board as a paper card until you leave the harbour. M opens the log on the tab Mara marked, so her answer comes when the riddle is in front of you.
- **Locked controls answer** (`gates.js`, `main.js`): greyed signs, board buttons and log tabs are readable and give one line on a click instead of nothing.
- **Mara's box** is bottom left while sailing and under the book in the log. Her "W lets the sails out" nudge is dropped once the sails are out.
- **Gauges name themselves once** (`main.js` `nameMeter`): Sails, Wind, Hull, Cannonballs, Lamp oil.
- Not done (a design decision, not a fix): shortening the main chain so the hut comes sooner.

## Four small wrong things before the hut (2026-11-11)
Each happens once, is never explained, and has an ordinary reading. They are in the demo build too. Flags in `state.story`.
- **The third oar** (`oar3`; `main.js` `oarTick`, `ship.js` `ghostStroke`): in the dead calm of chapter III, about two and a half seconds after you stop rowing with the oars still out, they pull one more stroke by themselves. Mara: "Hm? ... Nothing. Flat water plays tricks." Rowing now has a soft stroke sound (`oar`, synthesised) so the extra one reads as an oar.
- **Two berths** (`berths`): the first passenger's fare is paid double, marked "two berths", and the harbourmaster asks "And the other one?" No crew offer follows that fare.
- **The hook already in it** (`hook`): one catch (at night from the second fish on, or the sixth fish at the latest) has an old bronze hook in its mouth, the line cut clean. Sold at a market, the fishmonger says "Second one this week."
- **The hole that was already there** (`predug`; `digging.js` `predug`): on the second treasure beach one hole is there already, wet, exactly over the chest. The chest is untouched. Mara: "Somebody dug here first, and stopped a spade short. Lucky us."
- Open thread for the writer: who is the other berth, whose hook, who dug. None is answered anywhere. They point at the same thing as the hut's pen (the outcome is written before you arrive) and at the diver (someone below).

## The Table, the endings, Mara's memory, a shorter chain (2026-11-11)
Decided by the owner: Mara remembers her village, slowly; humming the Two Players' tune is the only gentle, happy ending and needs no throw; the demo ends on the first throw and the diver; "Turn the table to the sea" is cut.
- **The Table by the Water ends the voyage** (`src/table.js`, `main.js` `openTable` / `showEnding`; never in the demo build). Going ashore there opens one card with up to four choices:
  - *Throw the die* (always): 20 The Long Sleep, 10-19 Good Dreams, 1-9 She Rises. The book weighs it: each earlier high throw lifts, each low one weighs, at most 3 either way; the Kestrel's lamp halves a bad weight; a natural 1 or 20 stands. She Rises runs the built Eye sequence afterwards.
  - *Hum the tune* (once the Two Players have been heard): The Tune Is Kept.
  - *Sit in the other chair* ("who sat before you" at level 3): Your Seat.
  - *Go back to the boat* (set the die down once, or never threw after the first): The Unseen Throw.
  After Long Sleep, Good Dreams or the tune you wake off Tama in the morning with the sea quiet. `state.story.ending` keeps which one; the Table then only says the chair has not moved. The ending texts are drafts for the writer.
- **Mara's village comes back in four pieces** (`MARA_MEMORY`, `state.story.maraMem`): the bell at home; the street that ran down to the water; "The third house. The door was blue."; and the name, which she will not say aloud. Each comes at least 90 seconds of sailing after what stirred it. This replaces "I like blue doors, I do not know why". At full dread, once the street is back, she says she can see it and wishes she could not.
- **Chapter IV is shorter:** Odd jobs, Salvage rights and Teach a raider a lesson are side goals (same rewards). The chain is 16 goals. Commissions open with the tavern chapter. Old saves are moved to the matching goal (`goals.v` 3). No raider is sent after you any more; they are met in Reef waters.
- Open threads: what the Lady writes if asked who counts; whether Mara may throw for you; whether the Two Players are the same two who play at night; the four small wrong things (oar, berths, hook, hole) are still not tied to a question. The village's name is never shown.

## The log: three bookmarks and the slip (2026-11-11)
- **Three bookmarks instead of seven** (`logbook.js`): Chart, Orders, Ship's book. Orders holds the main goal, deliveries, passengers, commissions, riddles, rumours, optional goals and what is done, on one spread. The Ship's book holds the journal, the ship and standing. A section the story has not reached is not printed, and the Ship's book bookmark only appears with its first page (goal 2). The old tab names still work in code (`ALIAS`), so Mara's marks and `tabOpened` lines fire as before. Keys: 1-3, J opens Orders.
- **The slip** (`main.js` `slipInfo`, `etaText`): what, where, which way and how long. It is the HUD tracker and the first entry on Orders. A goal with one place gives the place, a bearing and sailing time; a goal without one gives a short "where to look" (`where` in `MAIN_GOALS`). One extra line only when the wind is against the course. Only the early goals (landfall, the first riddle, Perrin's letters, a delivery or passenger in hand) have a place: later goals are still found, never marked.
- **Sailing time instead of fathoms** on Orders, riddles and rumours (8 units a second times the sail upgrade; 2.6 under oars).
- Mara now says "in your orders" and "the Ship's book". The chart's own side panel still shows a distance in units: `chart.js` is being redrawn separately and gets the slip when that lands.


## Chart and typeface trials, behind URL flags (2026-11-11)
Trials for the owner to compare; nothing changes without a flag and STYLE.md is not changed yet. Built by the design agent, which stopped before writing its report, so only what is listed here was checked (the build passes; style A with font A opens with the new log and no console errors).
- `?chartstyle=a` inked portolan on vellum: a sea-green wash where you have sailed, bare vellum and rhumb lines elsewhere, a cartouche with a scale bar.
- `?chartstyle=b` engraved pilot chart: black ink on laid paper, water lines round the shores, soundings.
- `?chartstyle=c` indigo and gold: a night chart in the game's navy, gold rhumb lines, the known sea in teal.
- `?uifont=a` Jacquard 12 titles with DotGothic16 text; `?uifont=b` Pirata One titles with Jersey 10 text; `?uifont=c` IM Fell English SC titles with IM Fell DW Pica text. Font files are in `public/fonts/` (from the @fontsource packages; licences still to be confirmed before shipping).
- Code: `src/chartstyles.js`, three lines in `src/chart.js`, and the `CHART-VARIANTS` block at the end of the styles in `index.html`.
- Still open: pick one, then update STYLE.md, put the slip on the chart, and remove the other two.

## The chart and the typefaces are chosen (2026-11-11)
- Owner's choice from the trials: **chart style A** (inked portolan on vellum) and **font pairing B** (Pirata One titles, Jersey 10 text, HUD included). Both are now the default; the URL flags, the other two chart looks, the other two pairings and their font files are gone.
- `src/chartstyles.js` draws the chart. The older drawing in `src/chart.js` is no longer reached and can be deleted in a clean-up; a few `key === 'b'` / `'c'` branches in `chartstyles.js` are dead too.
- The chart's FOLLOWING entry shows sailing time, like the slip.
- Known: the ship marker can sit on top of a harbour's name when you are moored there.


## Housekeeping: one canon, standing rules, a generated story file, a rebuilt demo (2026-11-11)
- **`docs/CANON.md`** (new): what is true in the story on one page, every dated decision, the seven questions, the endings, what is still open. It wins over any other document.
- **`docs/RULES.md`** (new): 41 standing rules for future changes (story, interface, look, sound, code, working), each learned or decided in this round.
- **`docs/STORY_MASTER.txt` is now pulled from the code** (`scripts/story_export.py`): 1415 lines with IDs. A line keeps its ID while its text is in the code; new text gets the next number under "ADDED <date>"; text that left the game stays listed under "RETIRED" so its ID is never reused (46 so far). `docs/STORY_AND_DIALOGUE.txt`, the frozen list it used to read, is removed. The hand-written parts (premise, cast, structure, strata, endings, the writer's log) match the canon.
- **Code clean-up:** the old chart drawing and its helpers are gone from `chart.js`; the unused trial branches are folded in `chartstyles.js` (a few `key === 'b'` blocks remain, unreachable); the unused goals page is gone from `logbook.js`. Mara's memory is gated out of the demo build. A single-file build no longer tries to fetch a sound it does not carry (it synthesises it).
- **Docs brought up to date:** CLAUDE.md, AREAS.md (every source file now has an owner), the three agent briefs, README, ROADMAP (state table and next steps), DESIGN (file table; the slip, the anchor, the Table, the four wrong things), STYLE.
- **Single-file games rebuilt** from this commit: `pocket-pirates-demo.html`, `pocket-pirates-demo-silent.html`, `pocket-pirates-dev.html`. The demo file was opened once from a fresh save: it starts, both typefaces are inside it, the log shows Chart and Orders, the console is clean.


## The Harbour Tidings looks like a newspaper (2026-11-11)
- **Merged into main** (it had only lived on its own branch): the weekly Friday paper, `src/newspaper.js`, its market row and its CSS. One conflict in `docs/AREAS.md`, resolved by keeping the `newspaper.js` entry and main's Scripts line.
- **Front page, not a card:** a blackletter masthead in Pirata One (headline case; the words are unchanged), a motto line, a folio line with the date and the price, a lead story with a drop cap, the other news and the harbour face in one column, the weather and the notices boxed in the other. Headlines use Pirata One at the three sizes of the type pairing; the text stays in the pixel font. On a narrow screen it stacks into one column.
- **Dread still shows in the paper itself:** it yellows (stage 2), stains and goes out of register (stage 3), and at stage 4 the masthead ink runs. No new story text: the only new words are the labels *Notices* and *Price 3g*.
- **Demo fix:** the demo build now always prints the cosy paper (stage 0), whatever the dread near the fog wall (RULES 29). Before, a stage 2 to 4 paper could in principle have been bought there.
- **Verified:** the real `printPaper` and `paperHTML` rendered through the game's own CSS and fonts for every stage, at the market pane's width (480 px) and at a phone width (368 px); the demo gate by calling `printPaper` with `__BUILD = 'demo'` at dread 0.95. **Not verified:** the paper opened inside the running game (no headless playthrough), and how it feels on a real screen.
- **Not done:** the single-file games are not rebuilt (RULES 38: only when asked), so they do not have the paper until the next rebuild.


## Title boat, old font, third oar cut, Perrin's letter line (2026-11-12)
- **Title screen alive again:** the animation clock `vdt` in `main.js` was 0 on the title (not live, not ashore), so the swell, the ship's float, the wake and the sea life all stood still; it now runs while the title scene is up. She bobs and the water moves; the sim clock stays frozen.
- **Old font back:** Pirata One / Jersey 10 pairing is off (`UI_FONT = null` in `chartstyles.js`, so `data-uifont` is not set); text and headings are DotGothic16 again as before 6a1511d, the chart canvas labels too. The CSS block stays in `index.html`, inert, to switch back on later.
- **The third oar is cut** (owner's request): no ghost stroke, no Mara line; rowing keeps its soft stroke sound. CANON dated.
- **Perrin's letter:** Mara's second line is now "He has sent you a riddle. Press M and open your orders to read it." (was "It is in your orders now, Captain: M.").

## Quiet around the hut and the diver; a longer, smaller diver (2026-11-12)
- **Quiet window:** `eventQuiet()` in `main.js` hushes the random voices (remarks, musings, passenger talk, thread lines, week/market/whale/regatta/front/tide/oil comments, Mara's village memories, crew wishes, the stuck-nudge) within ~400 of the hut and for 30 s after leaving it, from the first throw until the diver has gone, and for 30 s after the diver. Remarks are kept for later, not lost. Quest lines and the event's own lines still play.
- **Diver:** waits 45 s (was 12) after you are 150 from the hut; scale 0.95 (was 1.6); in view about 11 s (was 4.6); the whole moment 17 s (was 9).
- **Diver arm designs** (2026-11-12): `buildDiver(style)` in `glimpse.js` ('orig' is the game's; 'a' limp, 'b' one arm too long, 'c' hand on the snapped hose, 'd' reaching with kelp), all with both arms down. Lineup: `docs/concept/diver_arms.png`. Awaiting the owner's pick; the game still uses 'orig'.
- **Diver look A** (both arms hang limp) is now the game's diver (`Glimpse` default style 'a').

## Concepts: the Edge, and Tama redesigns (2026-11-12)
- **The Edge** (`concepts.js` `edge`, `__game.biome('edge', x, z)`, dev only; `docs/concept/edge-sequence.png`): a ~45 s deep-dread beat. The sea runs to a straight lip and pours over into flat black; past it, drawn beyond the fog, stand things too big: a hooded figure with nothing in the hood, a head lying on its side with one eye open, a tower built at the wrong angles, a row of pillars that never gets smaller with distance, half-sunk arches. Rough beats: 0-20 s the current takes the ship, streaks on the water point at the line; 20-35 s at the lip, the camera lowers, the shapes stand up out of the dark; 35-45 s left open. Concept only: nothing in the real world, no story decided.
- **Tama look-polish options** (`world.js` `TAMA_FIN`, `finishHouse`, `tamaPolish`, dev flag `?tama=a|b|c`; `docs/concept/tama-redesigns.png`, `tama-redesign-<a|b|c>-close.png`). The earlier layout trials (`tamaPlan`) were rejected because they moved houses and are deleted. These keep Tama's classic placement exactly (same rng, same kinds, tavern, bell tower, lighthouse, ruins, pier); only the finish changes, and the polish draws from its own rng so nothing after it moves. Shared: the houses get a finish (stone plinth, white quoins and eave band, door frame and a painted door, a stone step, ridge and chimney caps), stepping-slab paths from every door to the square, a street to the landing, the quayside clutter moved off the street, a quay along the shore either side of the pier, dark stringers and bollards on the pier, tufts and hibiscus. A, painted town: pastel walls and one terracotta roof family, flower boxes and pots, meadow grass, pale shell paths, a paved square with a compass rosette and benches, a walk round the island, whitewashed garden plots, a stone quay with a white coping, palms. B, garden harbour: lush grass, sandy paths, a green ringed by flower beds, white picket fences, bougainvillea up the walls, blossom trees (flamboyant, frangipani, pink), hedged kitchen gardens, a plank boardwalk with a rope rail and a roped pier. C, harbour front: a brick street and square, striped awnings on the houses, lamp posts along the street and the island walk, a wide stone quay with a timber crane, a fish stall, barrels and crates, an old cannon, nets drying, boats pulled up on the sand, a railed pier with a lamp at its head. Without the flag Tama is unchanged (checked: same lighthouse position, screenshot diff). Cost: Tama's main mesh grows from about 12k to 45-52k vertices with a flag. Open: the owner picks one (or a mix); the losers are then deleted and STYLE.md gets the chosen look.

## Tama is the garden harbour (2026-11-12)
- The owner chose option B. It is now Tama's look in every build, no flag: `world.js` `TAMA_LOOK = 'b'`, `TAMA_FIN`, `finishHouse`, `tamaPolish`. Houses stand exactly where they did; added are lush grass, sandy stepping-stone paths and a street to the landing, house trim, stone bases, door frames and steps, flower boxes and bougainvillea, white picket fences across the front yards, flowering trees, hedged kitchen gardens, a plank boardwalk either side of the pier with a rope rail, rope rails and bollards on the pier, one lamp at the landing. Options A and C and the `?tama=` flag are deleted. Shots: `docs/concept/tama-final.png`.
- Not checked: night, rising dread, the harbour screen's own camera. Tama's main mesh is about four times heavier than before.

## main.js split, first layer (2026-11-12)
- New modules under main.js: `core/config.js` (URL params, DEV, storage, saved voyage, settings, `session.noSave`), `core/state.js` (the state object and save migrations), `core/engine.js` (renderer, post, scene, camera, ocean, sky, resize), `ui/dom.js` (`$`, HUD elements, `toast`), `systems/calendar.js` (week, tide, moon), `systems/storyflags.js` (marks, keepsakes). Imports point one way only; boot order unchanged. `docs/ARCHITECTURE.md` describes the layers, the rules and the next steps.
- No behaviour change: no player text moved (story-export IDs unchanged). Verified: build; eslint `no-undef` clean (the only other findings were already there); the same headless scripts on the old and new build give identical results (title, set sail, sailing, log, pause, harbour board, a 51-field save, marks) with no console errors.

## main.js split, the rest of the plan (2026-11-12)
- Step 1: the 106 module-level `let`s of main.js are fields of one runtime object, `rt` (`core/runtime.js`), rewritten with a parser and
  scope analysis so shadowed locals were left alone.
- Steps 2-4, moved with the same tool (references to main.js go through the generated `G` registry; load-time code is wrapped in
  `init...()` and called where it used to be): `ui/camera.js`, `ui/title.js`, `ui/pause.js`, `ui/harbour.js`, `ui/shiptrade.js`,
  `ui/shipyard.js`. main.js went from 2,956 to about 2,000 lines; imports it no longer used are pruned (bare `import './x.js'` kept
  where every name went, so load order is unchanged).
- Story export: the MAIN section reads main.js and its ui/ parts together and ignores `rt.`/`G.` inside placeholders; every MAIN ID
  is unchanged (0 added, the same 48 retired).
- Verified: build; eslint `no-undef` clean (only old findings left: 5 duplicate keys in `window.__game`, 3 unused locals); no import
  cycle touches the new modules; three headless A/B scripts against the commit before the split give identical results (title and
  set sail, New voyage, intro, camera zoom/orbit framing, sailing, pause panels and display options, dev/abyss panels, log, every
  harbour tab, upgrade purchase, tavern, shipyard, save); the ship-trade screen opened and rendered by calling it directly.
- Not done: the rest of main.js (frame loop, story beats, HUD, interaction) stays there for now; ARCHITECTURE.md lists the next
  candidates. The old `world.js -> harbourlife.js -> jobs.js` import cycle is left as it was.

## Mara, unseen (2026-11-12)
- **Passengers** (`passengers.js`): the banter is in threes now: the passenger speaks to the captain, Mara answers, the passenger
  carries on as if nobody had spoken. The seasick line too ("Which side is downwind, Captain? Never mind."). In the demo as well:
  it reads as passengers being odd, and is never pointed out.
- **a, Let Mara throw** (`table.js`, `main.js` openTable): once, a choice at the Table; the die does not move for her; she laughs it
  off and the choices come back without it (`story.maraTried`).
- **b, three tells** (`main.js` lateTell, harbour arrival, oilTick; `ui/harbour.js` rest): each once, full game only, after the
  first throw, never in the quiet window: the harbourmaster "will put you down as one" (`tellGreet`, 50% on an eligible visit),
  the innkeeper charged for one head (`tellRoom`), the lamp throws one shadow at night (`tellShadow`).
- **c, earlier dreams** (`harbourlife.js` FRAG_EARLIER): four new old stories, only in harbours more than 600 from Tama, in order,
  full game only: a chart of islands that are nowhere, a calendar for a year that never was, two moons, and a painting of her
  village's street, bell and blue door (then: "Mara does not say anything for a long while."). 16 old stories in all.
- Verified headless: the banter sequence, the Table choice and its return, the greeting, the rest line, the shadow flag, the
  fragment order (far harbours get the four first, then the usual ones; near harbours never get them); no console errors.
  Not checked by eye: how often the tells come up in real play.
- `window.__game.openTable()` added for tests.
- **Passenger talk, final form** (owner-approved lines, 2026-11-12): a pair, not a three: the passenger says something to the captain,
  Mara answers, nothing more. Twelve pairs, each tied to its passenger; the two faint hints ("Alone is a strong word", "The ship. She is
  very patient.") come up one time in five when picked. The seasick line is back to Mara's single answer.

## The Two Players keep the Free Cays asleep; Ask her who counts (2026-11-12)
- **Lullaby** (`src/systems/lullaby.js`, wired in `frame()`): in the Free Cays, at night without storm, `rt.lullK` rises (about 10 s)
  and the dread target is pulled down to 0.45 (below stage 3); by day it lets go. Near Teo or Ilse (600) the eight bars play every 45-75 s
  (placeholder synth, AUDIO.md). Full game only.
- **Pointing at it** (K3 item 2): the first time you dock in a Free Cays harbour (from the tavern chapter), an old salt says "In the
  Cays they say the dark keeps quiet while somebody plays." Teo, on later visits: "Never sat at her table. Never will. We play instead."
- **Ask her who counts** (`table.js`, `openTable`): once, when question 1 is at level 2: she writes WHO COUNTS? and under it YOU; every
  line above ends with the same word. The choices come back.
- Verified headless: the cap (0.8 -> 0.45 at full quiet), lullK rising at night near Teo and falling by day, the tune (15 notes, Teo then
  Ilse an octave up, panned), the old salt's line on docking at Haven Monar (a Free Cays harbour), the Ask choice appearing only at
  level 2 and its text; no console errors. Not heard: the tune itself (headless has no ears).

## The sailors who went mad (2026-11-12)
- `src/systems/lostsailors.js`: in deep dread (0.75+), full game, outside the quiet window and menus, one of three signs at sea shows
  every four to seven minutes until each has been met once: **a wreck, someone aboard** (a man on his trunk with a ticket for two
  berths: "Is this my stop?"), **a rowboat, line out** (a line cut clean, the old knot for a bronze hook; it does not end when hauled),
  **a black sandbar** (a man digging; the sand runs back in; "Nearly there."). Shown by `sighting.js` (three new models), never drawn
  from the random deck. One left behind can come back later.
- `clues.js`: six clues for question 3: the three small wrong things near home (seen when they happen: two berths, the hook, the hole
  already dug) and the three meetings (region `deep`). They pay off toward "Your Seat" (question 3 at level 3).
- Verified headless: each spawns, shows its [E] tag, opens its card, marks its clue and `story.lost`; the clue lint passes; the models
  read at night in deep dread (screenshots). Not checked: how often they turn up in real deep-dread sailing.

## The Edge, in the game (2026-11-12)
- `src/systems/edge.js` (+ `concepts.js` buildEdge, the concept geometry turned to the ship): once per voyage (`story.edge`), full game,
  the first time the dread reaches 0.9 on open water (nothing within reach ahead, not lost in fog, no menu, outside the quiet window).
  0-20 s: the lip appears 200 ahead, the far shapes fade in out of the mist, the helm locks (`rt.edgeLock`), the current draws the ship
  to 7 short of the lip, the sound goes away (`rt.edgeHush` through `audio.hush`). 20-36 s: the camera swings out over the drop looking
  back at the ship and the falls, then low behind the ship looking up at the statues. 35-40 s: white mist (`#fade`, white); behind it
  the edge is removed and the sea un-clipped; the ship is 170 back, turned for home. Then the quiet window for 30 s. Letterbox and no
  HUD while it runs (`body.edge`). Dev: `__game.edge()`.
- Verified headless (full run): it triggers by itself at dread 0.92, every beat renders (screenshots), the helm comes back (sails out
  on W), no console errors. Not judged: the pacing in real time and how it sounds (headless runs at a tenth of real speed).

## Design review fixes (2026-11-12)
- **Log bookmarks** no longer slide: the old side-ribbon rule (`translateX(16px)` on the open tab) out-specified the new one; an equal
  rule now keeps the tabs still (RULES 20). Measured: Chart and Orders at the same x on both pages.
- **Fonts**: STYLE.md and RULES 22 now say what the game does since the owner's revert: DotGothic16 for interface text and headings,
  Pirata One for the logo, harbour names, chart labels and the masthead (the pairing is switched off, not deleted).
- **The Edge**: the dark is wide and deep enough that its ends never show (no slab between the statues); the hood has nothing in it (the
  glowing eyes are gone), is peaked forward, the robe wide at the foot, sleeves over the hands; the head's open eye is larger; the spray is
  pale streaks falling into the dark; the crest foam is low; the fog keeps the ship clear while it runs; the camera does not roll in its
  shots; the shots keep the ship in frame; the white mist comes in stepped.
- **The lost sailors**: proper hulls (pointed bows; the wreck's ragged gunwale and ribs), the rowboat's oars across it and its line ending
  above the water (as the card says), the sandbar sunk and still with a pale scum ring; warm lanterns on the wreck's mast stump and on a
  pole in the empty rowboat; they come closer (38-63) and off the bow, so they show in deep-dread fog.
- **The diver**: the air hose is one run from the helmet into a loop on the water. STYLE.md's glimpse entry now describes the diver.
- **Tama**: the boardwalk sits lower and closer to the beach; the dead branches of options A and C are gone.
- **Title**: the "Enter to choose" hint sits on a dark plate at the bottom (it sat on the bobbing hull). "1 isle charted", singular.
- Not changed (owner's call or another area): distances shown as units on the board and in Orders (RULES 15, gameplay text), the diver's
  night visibility (it is a glimpse), the chart label over the ship marker.
- **Single-file games fixed before they broke**: `__game.biome` imported `concepts.js` dynamically while the Edge imports it statically,
  so the bundle split into three files and `scripts/single.py` (which inlines one) produced games that did not start. It is a static
  import now: one bundle again; the demo and dev single files were built, booted and sailed (then restored: they are rebuilt only when asked).
- Light gameplay check (the gameplay agent was stopped before it reported): the A/B scripts match their earlier results (title, pause,
  camera, harbour tabs, upgrade, tavern, shipyard, save); the lost sailors, Ask, the lullaby, the rumour, the passenger pairs and the full
  Edge pass again after the design fixes; every new beat is gated off in the demo build (checked in the code).

## The Two Players' music is the somber guitar and the violin (2026-11-12)
- Owner: the Free Cays night recordings (`fc_night` guitar, `fc_violin` violin) are the Two Players. `src/layers.js` pans each to its
  player near Teo's Sandbar and Ilse's Rock, shortens the silences there, plays "he starts, she finishes", and keeps them playing where the
  lullaby holds the dread down. The synth placeholder is removed (`systems/lullaby.js` now only holds the quiet and `playersEar`).
- Verified headless (audio running): near Teo at night the episode comes within about 15 s, kind `G>V`, the guitar swelling in first,
  pans following where each player is. Not heard (headless).

## Threads by region (2026-11-12, the owner's mapping)
- `threads.js` THREAD_REGION: music: Free Cays; bell: Lantern; coin and house: Crown; captain: Reef; colour and hollow: Drowned. A voyage
  still wakes three (pickAwake); each now looks for its place in its own region first (`hub.inRegion`), in a wider distance band than
  before (0.8x to 1.5x for open-water sites), and falls back to the old placement only if the region has nothing in reach.
- The Drowned waters begin about 1,500 from Tama, past the old island scan (about 1,300): `hub.scanFar()` (to about 2,500) is used for
  the region searches, the Colour's daily creep and saved-harbour lookups. The Colour's spring and the Hollow Harbour therefore now lie
  1,600 to 2,400 out (late-game water) instead of 450 to 1,500: a change of pacing that follows from the mapping.
- Verified on five seeds with all threads awake: every thread in its region (house, bell, music, captain at their usual distances; the
  coin's passenger asks in Crown harbours). Saved voyages keep the sites they already have.
- **Tama, the open ground** (`tamaPolish`, its own rng so nothing else moves): either side of the street between the pier and the
  square, a washing line, a net rack, a small hedged kitchen patch and a stack of barrels, a crate and a rope coil. Checked by day, at
  dusk, at night (lit windows), at dread 0.6 (the garden harbour withers: bare trees, sallow colours) and from the harbour screen.

## main.js split, step 5 (2026-11-12)
- Moved with the same tool: `ui/hud.js` (compass, tracker, slip), `ui/encounters.js` (cards, pig game, caves, crew wishes) and
  `systems/storybeats.js` (fog wall, lost, sea gates, seams, clues by place, oil, sails, tack, hull, sinking, demo end). main.js is about
  1,630 lines (from 2,956 this morning). The story export reads them with main.js (MAIN IDs unchanged: 0 added, the same retired).
- Verified: build; eslint no-undef clean (the old 5 duplicate keys in `__game` only); the three A/B scripts match their old results; a sign
  at sea plays through its card and dice; a cave opens; the lost sailors, Let Mara throw, the tells (the lamp shadow now lives in
  storybeats), the rest line and the fragments pass.
- **Single-file games rebuilt** (owner asked): `pocket-pirates-demo.html` (19.2 MB), `pocket-pirates-demo-silent.html` (1.5 MB),
  `pocket-pirates-dev.html` (20.0 MB), from the commit after the main.js split step 5. Each was opened from disk and sailed: the demo and
  the silent demo with no console errors; the dev build only with its known Sound Studio fetch (file:// cannot fetch).

## A standalone app to send (2026-11-12)
- `electron/`: an Electron wrapper (33.2.1) that plays the single-file demo in its own window (no menu bar, F11 fullscreen, music may
  start without a click, saves in the app's own storage). `npm run pack:win|pack:mac|pack:linux` (see electron/README.md); `node pack.js
  win32 dev` packs the dev build. Build output (`electron/out`, `electron/game`, `electron/node_modules`) is not committed.
- Built for Windows x64 (HOIST.exe, 128 MB zipped, unsigned). Checked by running the same app on Linux under a virtual display: the
  title scene renders, the menu works, a save carries over between runs, no errors. The Windows .exe itself was not run here.

## A friend's playtest notes (2026-11-12)
- Title menu letters closer (-0.05em: DotGothic16 is monospaced, so narrow letters left wide gaps).
- Music on the title: the sea's stage-1 band (audio starts on the title; a browser lets it sound from the first click or key).
- The log's Done list shows every finished goal (with where it was) and every delivery, not the last few.
- "Earn your keep" slip: "Take a delivery from a harbour Board and deliver it".
- Rammed into a pier: pressed against something, the rudder still bites (`ship.blockT`), so she turns away without the oars.
- Mouse orbit no longer inverted sideways (drag right, the view swings right).
- Deliveries, passengers, hand-ins and Tama/Perrin goals point at the pier (`world.js pierOf`), on the compass, the slip and the chart flag.
- Harbour E reach: 22 from the mooring point (was 13).
- The jib grew without end while paused (its flutter was added every frame): fixed.
- Pause menu: Controls moved under Settings; "Save and exit to title"; "Save and quit" in the standalone app only.
- A minimap: the owner decided against it (CANON 2026-11-12). The title music (the sea's band) and the full Done list stay.

## Distances as units (2026-11-13, owner)
- `etaText` (ui/hud.js) now gives the plain distance, as the harbour board does: the slip, Orders, rumours, riddles and the chart's FOLLOWING line read "west · 232" instead of minutes. RULES 15 and CANON updated.

## Playtest review, batch 4 (2026-11-13)
- **After the hut**: five letters from Perrin, one per region (objectives.js `perrin_*`, `full: true`, never in the demo). Each is done
  when any clue of that region is seen (`clues.js regionSeen`); the slip points at the nearest landmark in those waters, never at what to find.
- **No wall**: the chapter fog holds until the first throw at the hut (`gateRadius`); after it the furthest chapter reach stays and only
  the ship and the clues go past it; at that edge Mara relays what the shipwrights say (hull or sails, a falling tide). Upgrade and chart texts say how far each one takes you.
- **The Table** is open to every captain who has thrown at the hut (`tableOpen`). Its card shows a painted still (`cavescene.js` scene
  `table`, `paintStill`); each ending shows the same table under its own sky, writes an epilogue line in the Ship's book, and offers
  Keep sailing or End the voyage (credits, then the title). The tune ending plays Teo's guitar, then Ilse's violin (`layers.keepTune`),
  with every other part stepped back; checked by driving the layer mixer headless (both voices at 0.84, nothing else above 0.01).
- **Teo and Ilse** only on still nights (no storm), in places.js, landmarks.js and the clue dwell.
- **Threads feed the ledger**: seven clues `CL-T-*`, seen when a thread is first met (`storybeats.threadClues`); the bell thread is a
  second source for Q5 (Lantern waters).
- **A wordless tide glass** beside the clock: the water level is the tide, the notch says rising or falling.
- **Layout**: the quest banner sits at the top edge and the cast meter in the sky above the mast (both were on the ship); Orders rows keep
  their Follow / Give it up buttons inside the row; the page blots are faded so no text sits on black.
- **Raiders** break off and run once the water is deep (dread above 0.55).
- **Ship's book**: the same note found again is one entry with a count; the eight newest, then "+ n more".
- **Names**: Anselm (the groom), Nilo (the boatbuilder boy), Gus (castaway crewman), "The Bell Below" (the thread); "ledger" kept for three
  places only (guest book, logbook elsewhere).
- Drafts for the writer: the letters, the epilogue lines, the thread clue lines, the credits (CANON section 8).

## Each region its own light and its own things on the water (2026-11-13, owner)
- `systems/regionlook.js`: a full palette per region (sky, haze, water, sun, light, saturation, view distance, wave height) laid over
  the dread palette before the time of day, so nights follow. Crown cobalt and clear; Free Cays emerald under golden haze, calm;
  Reef jade, salt-grey sky, a hard chop; Lantern black water under amber smoke, a short view; Drowned lead-grey and flat (full game only).
- **Slow crossings** (owner: smooth and slow): the nearby sectors are blended by distance (a gradient a few hundred units wide, not a line),
  and that blend eases in over time (22 s time constant). Measured headless, sailing from Crown into the Free Cays: the Crown weight went
  0.93 → 0.63 and the Free Cays weight 0 → 0.35 over the whole stretch, without a jump. Home Sound stays the plain sea; the regional
  colours give way to the dread palette only in the deep (dread 0.5 to 0.85); the Drowned's grey is the deep's and stays at full strength.
- `regiondecor.js` (built with each island): Crown buoyed lanes into every harbour (lit red and green at night) and a signal mast with
  pennants; Free Cays houses on stilts beside the harbour approach, lantern strings at night; Reef black coral heads in white breakers, a
  leaning mast; Lantern lamps on floats, lit day and night; Drowned roofs to the ridge and chimneys, a leaning belfry. Home Sound and the
  hand-made places are left alone; the approach to every pier stays clear. Purely visual for now (no collision, no gameplay).
- Not judged headless: how the colours feel over a long sail, and the Lantern lamps at night (small at a distance).
- Matched against the prototype sheet (owner): sizes and placement follow it; the lanes and rows run out along the way in to each
  island (the pier direction at a harbour). Lamps use the game's glow material (the old glow tile only lit near-yellow faces, so the
  red/green buoy lamps and the amber floats stayed dark). Reef breakers flat white above the swell; Free Cays lantern strings larger.
  Compared side by side headless: Crown, Free Cays, Reef and Lantern match by day and night. The Drowned matches at night; by day the
  deep's own effects (it is always deep there) make the sky paler than the prototype, which held the dread low.
- Waves (owner): the regions' wave setting is now a multiplier on the sea's own swell (Crown 0.85, Free Cays 0.6, Reef 1.25, Lantern
  0.9, Drowned 0.45), so wind and storms still move it. Measured at the same spot and time: the Reef went from 2.11 (deep-sea height,
  a jagged faceted horizon) to 1.54, against 1.28 in Home Sound, 1.16 in the Crown and 0.81 in the Cays. Water roughness (the choppy
  wave shape) depends only on dread and storms and is the same in every region.
- A 35 s demo video (7 s per region) was recorded headless by stepping the game clock 1/30 s per frame (not committed).
- Docs: STYLE 4 (each region's look, the law), RULES 24a, ARCHITECTURE, AREAS, DESIGN, the proposal (looks built, gameplay proposed).

## Regions that play differently (2026-11-13, owner: "all of it")
- `src/regions.js` holds every rule and number; `systems/reef.js` and `systems/drowned.js` run the Reef's and the Drowned's waters. The
  table is in DESIGN.md. In short: Crown deadlines, a shared record of arrivals, customs cutters, the buoy lane; Free Cays safe nights,
  night market, dusk fishing; Reef salvage 1.5x, bounties, coral that hurts, shoals that move at dawn, storm wrecks; Lantern oil trade,
  dead lights to relight, the lamp burning by the lights; Drowned shoal belt open at low water, coinless harbours; regional prices.
- Planned harbours (`world.js plannedHarbours`): one in every region's Shoals and a second for the Lantern Guild. Checked on seeds 1337,
  1 and 42: all five planned harbours stand, each in its own region (crown 668-805, free 649-666, reef 622-637, lantern 589-606 and 893-900).
  Old saves: a planned cell that was another island becomes a harbour.
- Fixed on the way: the thread's salvage multiplier was applied after the gold was paid (it only changed the message).
- Verified headless (scratchpad rules.cjs, rules2.cjs, lamp.cjs, lane.cjs): market notes and prices per region (Lantern fish 42 vs 28;
  Cays shut by day, 39 at night; Reef ammo 15 and kits 21); Crown board "by 16:10: 151g, late 57g" for a base 104; customs took dark cargo
  and wrote a black line; raider chances per region and hour; coral cost 15 hull and stopped the ship; a storm wreck surfaced in Reef
  waters; a dead Guild light was dark at night, "Light the lamp (30 oil)" took 30 oil, paid 30g and lit the beam; the belt threw the
  ship back at high water and let it through at low water; the Drowned market filled the lamp and kept a fish; the buoy lane gave one
  clean line a day (pay 1.05x). Full game and demo regression clean.
- Not judged headless: whether the numbers feel right over a real voyage (deadlines, the belt's wait, the coral), and the bounty and
  the lamp burn rates (code paths not driven by a test).

## The catch book (2026-11-13, owner)
- `src/fishart.js` paints a pixel portrait of every fish (the ten bright species, the five dark ones and the Colour's nameless catch).
- The Ship's book's fisherman's log is now the **Catch book**: a card per species. Caught: the portrait, the price, how many, the best,
  where and when, and what the quay told you. Heard of only: its shadow and the hint. Never met: a faint shadow and "? ? ?". Dark fish
  get a card only once caught.
- Checked headless: the sheet of all sixteen portraits, and the book with five caught (one dark), two heard of and the rest unknown.
- Owner: no big eyes, more detail. The eyes are now small hand-placed stamps (rim, iris, pupil, a dot of light); added scales behind the
  gill, a lateral line, a gill cover with a lit rim, fin rays with see-through tips, reflected light along the belly and an outline in
  each fish's own darker colours. (A comment had swallowed the end of the bream's pattern line, so it fell through into the moonfish's
  spots; fixed.)

## Harbour boats on their own jetty (2026-11-14, owner: stuck between the pier and a boat at Haven Calell)
- Every harbour has a small side jetty about 40 degrees round the shore from the main pier (`world.js`, `d.jetty`). The moored rowboat
  and the harbour's fishing boat (`traffic.js` routines) tie up there, on either side of it; the main pier has nothing moored beside it.
  The jetty and the rowboat are solid; the regional things on the water (stilt houses, coral, lamps, roofs, buoys, the signal mast) keep
  clear of the jetty and the boat's berth (`regiondecor.js clearOf`).
- Measured: the fishing boat's berth is now 47 units from the mooring spot at Tama and 18 at the Free Cays harbour (it was 6).
- A ship already stuck in an old save is freed: the boat is no longer there.

## The standing guide and an audit (2026-11-14, owner)
- `ARCHITECTURE_AND_LORE_GUIDE.md` (root): a manual to read before every task. Tone guardrails; the code map, the frame order, the
  dread chain and the patterns a new feature copies; the look in numbers; a table of how each canon fact is carried by the
  mechanics; 25 tasks (9 refactors, 4 gameplay, 9 lore-systemic, 3 polish) with files and "done when"; the working protocol.
  It ranks below CANON, RULES and STYLE. `CLAUDE.md` points at it.
- `docs/AUDIT_2026-11-14.md`: the findings behind it, from four read-only passes (architecture; look, interface and sound; lore;
  how mechanics carry the lore). No game code was changed.
- **Open for the owner:** every lore-systemic task (L1 to L9) is a proposal and asserts nothing until approved; the audit lists
  the demo leaks (R2), the banned words in `src/abyss.js` (P1), the music rule against the code (RULES 26), and the stale doc lines (P3).
- **Verified:** `npx vite build` passes; the swallowed guard at `src/main.js:1115`, the `?dev` and `?dread` demo leaks, the Sunken
  Street's forced dread, the silent `bell` cue, `hut.skips` unread and the 21 goals were read in the code. **Not verified:** the
  demo leaks were not run in a demo build; performance findings were not measured; nothing was play-tested; no feel or sound.
- **Decided by the owner the same day:** RULES 26's "five loops, 6/8, 125 BPM" was out of date (the stems are 16 bars at 99 BPM, 4/4, F minor; the rule and AREAS now say so); Tama's bell uses the band's bell sound (`s1_bell`), to be built as task L3.

## R1: the swallowed guard (2026-11-14, task R1 of the guide)
- `goAshore` (`src/main.js`): `if (!r) return;` was inside the trailing comment after `places.visit(...)`; it is on its own line now,
  so a landmark with no `VISITS` row can be gone ashore on.
- A scan of `src/` for code after `//` on one line found two more, both from the first commit and both now on their own lines:
  `NO_CHILD = d.custom === 'nochildren';` in the harbour builder (`src/world.js`), so a harbour whose custom is "no children" now
  really builds no children (its greeter already says "Children? No, not here."); and `set('tavern', ''); set('wright', canUp ? '!' : '');
  set('sail', '');` in `postBadges` (`src/ui/harbour.js`), so the Shipwright post now shows the red "!" badge when an upgrade is
  affordable, beside the board's and the market's counts. **For the owner:** that badge was never seen in play before; say if it should go.
- **Verified:** `npx vite build`; headless (full game) with `places.visit` stubbed to return null, E at the Grey Tooth goes ashore with
  no error, and with the old line put back the same run throws "Cannot read properties of null (reading 'clue')"; the Shipwright badge
  reads "" with 0 gold and "!" with plenty (state read and screenshot). **Not verified:** the no-children village was not looked at
  (Little Hal lies inside the chapter fog on a fresh save), only read; the demo build was not run (no story, clue or HUD change).

## R2: the demo closed (2026-11-14, task R2 of the guide; RULES 29)
- `core/config.js` has one `DEMO` flag; `DEV` is never on in the demo, so `?dev=1` does nothing there. `?dread` and `?threads` are
  ignored in the demo, and it wakes no thread.
- Only the seven early hand-made places exist in the demo (the Grey Tooth, the Drowned Bell, Hollowgreen, Wick's Rock, the Ribs, Glass
  Lagoon, the Halved Isle): `lmHere(lm)` in `landmarks.js`. The thirteen places of the exploration story (Customs Pier to the Table)
  are open water there, with no far label and no visit. A landmark's forced dread (the Sunken Street's 0.74) is never used in the demo.
- The clue ledger is off in the demo: `markSeen` records nothing (so no line in another hand reaches the log; it did at the Drowned
  Bell), `isKnown` is false, `clueTick` does not run. Sea cards are drawn as at dread 0 and the abyss sees no dread, by the build.
- **Verified** headless with `window.__BUILD = 'demo'` set before load and `?dev=1&dread=0.9&threads=all`: dread 0, no dev bar,
  threads `[]`, no cell at the Street or the Table; at the Street's position dread 0 and no label; ashore at the Drowned Bell the note is
  logged and no clue recorded. The same run in the full game: dread 0.85, the dev bar, seven threads, the Street at 0.74, `CL-BELL-a`
  seen. No console errors in either. **Not verified:** a full demo play-through; the single-file demo was not rebuilt.

## R3: one stage function (2026-11-14, task R3 of the guide)
- `stageOf(dread)` in `src/palette.js` (fifths, 0 Sunny to 4 Cosmic) replaces the inline copies in `main.js` (four), `ui/shiptrade.js`,
  `greetings.js`, `audio.js` (its own `STAGES = 5`) and `newspaper.js` (which had its own `stageOf`). `sampleStage` uses it too.
- Thresholds unchanged. The cuts that are not fifths (Mara's remarks at quarters, the lost sailors at 0.75, decor at 0.5, the abyss,
  the Edge) are listed for the owner in `docs/AUDIT_2026-11-14.md` section 1.
- **Verified:** `npx vite build`; in node, `stageOf` and the old formula and `sampleStage(d).index` agree at 0, 0.2, 0.39, 0.4, 0.8 and 1
  (0, 1, 1, 2, 4, 4). **Not verified:** a run (no behaviour change intended), feel and sound.

## R4: goals by name (2026-11-14, task R4 of the guide)
- `goalIdx(id)` and `goalReached(state, id)` in `src/objectives.js`. Every bare goal number outside it is now an id: `GATE` in
  `gates.js` (harbour posts, buttons, commissions, log tabs), `OIL_FROM = 'calm'`, `onbAll`/`onbQuiet`/`laterOK` and the first
  harbour visit in `main.js`, the first jobs' reach and the fragments in `ui/harbour.js`, the treasure cross in `chartstyles.js`, and
  the slow early goals in `objectives.js`. No goal moved, so no migration. RULES 30 now says so (and that the migration is in `core/state.js`).
- **Verified:** `npx vite build`; in node the old and new `isOpen` agree for every key at every goal 0 to 21 (682 checks); each
  replaced number equals `goalIdx` of its id; a mistyped id throws. Headless (full and demo): stepping `goals.i` 0 to 21 at Tama, the
  locked harbour posts go 3, 3, 3, 2, 1 ... and none from goal 9 on, as before; no console errors. **Not verified:** feel and sound.

## R9: a smoke test (2026-11-14, task R9 of the guide)
- `npm run smoke` (`scripts/smoke.cjs`) starts its own Vite dev server and boots the full game and the demo build (`__BUILD` set before
  load) side by side headless. It fails on any console error; sails 60 game seconds with full sail (waits on `state.time`, not the
  clock) and checks the ship moved; opens and closes the log with M; runs `clueLint`; in the full game goes ashore on the Grey Tooth
  with `places.visit` returning nothing (the R1 guard); in the demo, with `?dev=1&dread=0.9&threads=all`, checks dread 0, no dev bar,
  no thread, the Sunken Street and the Table open water, dread 0 and no label at the Street's position, and no clue recorded ashore at
  the Drowned Bell (R2). About 3 minutes. RULES 39 and `CLAUDE.md` name it.
- **Verified:** passes on a clean tree (180 s). With R1's guard removed and the demo's `?dread` gate removed it fails three checks
  (the null `clue` error; dread 0.9 in the demo, twice). **Not verified:** feel and sound (never judged headless).

## R5: interaction out of main.js (2026-11-14, task R5 of the guide)
- `getInteract`, `tryInteract`, `goAshore`, `anchorTick` and `HEAVE_KINDS` moved verbatim to `src/systems/interact.js` (with acorn: only
  code references to main.js's own things were rewritten to `G.x`; no string was touched). Screens it needs (`openCard`, `openCave`,
  `showGreeting`, `hailShip`, the pets) come through `G` too, since systems sit below `ui/`. Seventeen getters added to the registry;
  eleven imports main.js no longer used were pruned. `main.js` went from 138 to 118 KB.
- The interaction is looked up once a frame (`rt.tg = getInteract()` before the anchor), and the anchor, E and the prompt read that
  one value (it was two lookups a frame of about ten `world.nearest` scans each). `fishEnv()` runs only while a line is out.
- `scripts/story_export.py` reads `systems/interact.js` as part of main's text: every MAIN ID is unchanged (the export's diff is only
  its build stamp).
- **Verified:** `npx vite build`; `npm run smoke` passes; headless, E pressed at speed 12 off the Grey Tooth: the anchor went down while
  she still ran at 9.8, she stopped, and the crew went ashore by itself (the visit was recorded); no console errors.
  **Not verified:** every interaction kind by hand (caves, threads, relighting, hailing, patching); feel and sound.

## R6: a frame that does not allocate (2026-11-14, task R6 of the guide)
- The fixed colours the frame lerps toward (fog wall, lost-in-fog, shallows, the beam, the wake, the fog bank, whirlpools, shoals, the
  sun) are made once at module level; the title's tint reads into one scratch colour. `float.js` keeps its sample points, heights and
  result in module scratch (both callers read the result at once). Found on the way and fixed the same way: the fishing rod (every frame
  a line is out) and the tavern arm-wrestle.
- `setText` and `setWidth` (`ui/dom.js`) write gold, clock, cannonballs and the sail, oil and reload bars only when the value changed
  (bars round to whole percent). The 36 px compass redraws only when wind, heading, floor, wedge or the errand's bearing moved by
  about a tenth of a pixel at its rim (`drawWind` never used its time argument). Islands keep their cell (`isl.cell`), so the unload
  pass no longer parses every key every frame.
- **Verified:** `npx vite build`; `npm run smoke` passes; a whole-tree search finds no `new THREE.Color` / `Vector3` left inside an
  update, tick or draw function; before-and-after screenshots at day, night, dread 0.6 and in Tama's harbour match (only Mara's
  typewriter line is at another letter). **Not verified:** frame time (not measured; headless is not a fair test), feel and sound.

## R7: story delays on the game's clock (2026-11-14, task R7 of the guide)
- `after(seconds, fn)` in `src/systems/later.js`, ticked once a frame right after the clock. It counts game seconds (`rt.tNow`, which
  stands still in every menu), never fires while a menu is open, and by default waits out the quiet window round the hut and the
  diver. Thread modules get it through their api (`threads.bind({ after })`).
- Moved to it, the thirteen delays that land at sea: the hut appearing on the chart (60 s), the lamp going out, the torn sail, the
  regatta, the whales, a tide wreck's thread line, the strange rumour, a false rumour resolving, the glimpse's "Captain? You went
  quiet." (the one allowed inside the quiet, which it answers), the hole already dug, a salvage's thread line, and the two thread
  endings (`thread_mods.js`).
- Left on the wall clock on purpose: animation and transitions (toasts, fades, the hit flash, the dice, the tavern games, thunder),
  and the lines of a screen that is open (a harbour's own lines over the harbour, the arrival notes, Mara's line as the log opens on the
  hut). 45 `setTimeout`s remain, none of them a line at sea.
- **Verified:** `npx vite build`; `npm run smoke` passes, with a new check: a line due in 2 game seconds did not fire during 6 s of the
  pause menu, and fired after it, outside any menu. **Not verified:** each moved line in its own situation; feel and sound.

## R8: a save that stays small and honest (2026-11-14, task R8 of the guide)
- `state.story`'s containers get their empty shape in one table, `STORY_SHAPE` in `core/state.js` (seen, lm, secrets, marks, keeps,
  lost, relit, lanes, lh, caves, pets, placeSet, tp, uiSeen, pins, tales). Plain flags still mean "not yet" when absent; `threads` is
  left out on purpose (absent means "pick this voyage's threads").
- `trimState()` runs before every save and keeps the newest of the lists that grow with play: letters and notes 400, loot 120, jobs
  done 60, fish in the hold 200 (all far above what the log shows); the daily `front:<day>` hints older than yesterday go.
  **For the owner:** the hold limit means a 201st unsold fish pushes out the oldest one; say if the hold should have a real size instead.
- `?seed`, `?x`, `?z` or `?time` (`PINNED`, `core/config.js`) play the stored voyage but never write it back, so a test link cannot
  overwrite a voyage.
- A harbour's "visits" now count in game days (`rep.last`, two minutes of sailing as before); a save from before kept a wall-clock time
  there, which reads as long ago.
- **Verified:** `npx vite build`; `npm run smoke` passes. A save made by the code from before this change (run from a git worktree:
  some gold, a note, a fish, docked at Tama) loads with all of it, gets the story shape, counts one visit and stores `last` in game days.
  A scripted 30-day voyage (30 notes, 25 fish, 8 loot and 4 jobs a day) levels off: 7.4 KB on day 1, 50.7 KB on day 10, 62.6 KB on day
  20, 62.7 KB on day 30. `?seed=2` over a stored voyage writes nothing (byte-identical). **Not verified:** a real 30-day play; feel and sound.

## G1: feedback that stays on the pixel grid (2026-11-14, task G1 of the guide)
- A hit (`hurtPlayer`): a hard stepped red frame (three 8 px rings, no blur, no fade) for 140 ms, 60 to 80 ms of hitstop (the frame's
  `dt` is held at 0), and a camera shake scaled by damage. Gold on the HUD counts to the new amount in hard steps and flashes twice
  (`steps(2)`). The anchor biting dips the bow and throws a foam ring at it (`fauna.splash`). Sheeting in gives the sail a brief bulge.
  A bite and a struck stone give a small shake. The first sight of an island eases the camera out about 15% for two seconds.
- No new sound (RULES 25). STYLE 5 has the numbers. `window.__game.rt` is on the test hook now (state reads in tests).
- **Verified** headless (state reads): the frame's computed shadow has 0 px blur; 20 damage gives shake 0.85 and an 80 ms stop, 5 damage
  0.40 and 65 ms; +60 gold showed 17 steps from 5 to 65 with the pulse class on; bite 0.15, stone 0.12; camera distance 18 to 20.7 at
  the middle of the pull; sail scale 1 to 1.25 when sheeting in; the bow's pitch velocity dropped and the foam was thrown when the anchor
  bit off the Grey Tooth. Screenshots of the frame and of going ashore. `npm run smoke` passes. **Not verified:** how any of it feels at
  real speed (headless runs at about a tenth), and sound.

## G2: everything obeys the light (2026-11-14, task G2 of the guide)
- The wind wisps, the wake and the gust foam move to `psxMaterial`: they snap and darken with the light. The wisps (additive, so the fog
  cannot colour them) fade out as the fog closes in, from the frame's own fog range. Mist, the Halved Isle's fog bank and the clouds
  move to `psxMaterial` for the snap but cancel the light, because their colour already comes from the fog or the sky of the hour.
- The sky dome is seven flat bands with an ordered-dither seam; the sun, its corona and the moon have eight sides. STYLE 4 has the rule.
- **Verified:** `npx vite build`; `npm run smoke` passes; before-and-after screenshots at day, dusk, night, the fog wall by day and by
  night, and dread 0.6: at night and in the night fog the wisps no longer streak across the dark, day and dusk are unchanged in
  character; the sky, looked at with the camera tilted up, shows bands with dithered seams at day and dusk. **Not verified:** the
  Halved Isle's bank and island mist up close (not screenshotted), feel and sound.

## G4: comfort settings (2026-11-14, task G4 of the guide)
- Pause > Settings has three switches, saved with the other settings (`settings.comfort` in `core/config.js`): **Shake** (camera shake,
  the tremor above dread 0.85 and the abyss's roll), **Wobble** (the post pass's wobble and red/blue split, `uWobble`), **Flashes**
  (lightning brightens the sky only a little, the hut's bad throw no longer jumps the picture to full dread, its menu does not flicker,
  and the hit frame is one faint ring). With `prefers-reduced-motion: reduce` all three start Off until the player sets them.
- **Verified** headless: the three buttons read Off after clicking, the setting is stored and survives a reload, and the body takes
  `noflash`; at dread 1 the camera's frame-to-frame jitter is 0.114 with Shake on and 0.001 off, and the screenshot with Wobble off has
  no wobble or colour split (it has both with it on); a browser context with reduced motion starts with all three Off. `npm run smoke`
  passes. **Not verified:** lightning in a real storm, feel and sound.

## P2: one set of interface tokens (2026-11-14, task P2 of the guide, in steps)
- Step 1, tokens: the first `:root` in `index.html` defines `--gold`, `--gold-dim`, `--paper`, `--ink-dark`, `--horror` and
  `--edge-navy`, and all 139 literals of those six colours in the CSS now read the token (`#ffd23a` alone was written 53 times).
  `--ink` already existed as the cream text colour and is kept; the brown ink is `--ink-dark` (the guide is corrected).
  **Verified:** computed styles of every visible element on eleven screens (HUD, the harbour's four posts, the log's three pages, pause,
  shipyard, the Table) before and after: 1,312 elements, the only difference the HUD gold caught mid-flash (G1's count-up), plus the
  screenshots.- Step 2, layers: the page's z-indexes are a named scale in the same `:root` (`--z-hit` 2 up to `--z-dev` 60), each layer keeping its
  value, except the onboarding HUD (`body.onb-mate #hud`), which was 40 and covered the ending and the credits (30, 31) with Mara's
  box; it is 29 now. Local stacking inside the book, the tavern games and the HUD keeps plain numbers. (The audit's "toasts above the
  ending": the toasts are hidden during onboarding and sit at 8 otherwise, so it was Mara's box.) **Verified:** with the onboarding
  class held on and the ending shown, the point over Mara's box hits the ending now and hit her box before; the eleven screens'
  computed styles are unchanged (the one difference again the gold's flash).- Step 3, dead rules: the six gradient icons under the pixel ones (coin, flag, sun, moon, hull, sail: `.ico` forces `clip-path: none`
  and the pixel image replaces them); every Georgia, Palatino and Pixelify Sans family (the interface font is forced with `!important`,
  as are normal style and weight, so `italic 700 13px Georgia` was only ever its size); thirteen `font-size` declarations under 14 px
  that are overridden wherever they appear. **Still under 14 px and live** (left, they change the look): `.windbox 13px`, `.cs-h 12px`, `.cs-row em 13px`, `.cs-line 13px`, `.cs-keys 12px`, `.upc .upnow 12px`, `.upc .upnext 13px`, `.upc .upopen 12px`. 23 more
  rules under 14 px matched nothing on the eleven screens and were left. **Verified:** computed styles of the eleven screens unchanged
  (one HUD name tag that shows for 7 seconds was present in one run only).- Step 4, glyphs: the shipyard's turn buttons (◄ ►), the touch pause button ("II"), the chart's centre button (◎) and the HUD's
  cannonball count (●) use pixel glyphs; four light 7x7 glyphs were added to `pixelui.js` (`pause`, `tleft`, `tright`, `shot`) because
  the dark ones do not read on navy buttons. The count is its own `<b>`, so the "Cannonballs" name tag that `nameMeter` hangs on the row
  is no longer wiped every frame (it never showed before). No symbol characters remain in the interface; the block glyphs in
  `src/abyss.js` (the deep's corrupted text) are left for the owner with task P1. **Verified:** screenshots of the four.- Step 5, the chart: a name that would sit under the ship's marker (drawn last, over the lettering) steps just below its ring, or above
  it near the bottom edge; "Harbour Tama" no longer reads "Harbo..ama". **Verified:** screenshot of the chart at Tama. `npm run smoke`
  passes after all five steps. **Not verified:** feel and sound.

## P3, the plain doc corrections (2026-11-14, task P3 of the guide; the owner's two questions stay open)
- STYLE 2: the target is about 270 lines tall (427x240 at 1280x720, 3 CSS pixels), not 320x180 and 4. STYLE 5: distances are units
  from Tama's pier, never minutes. RULES, DESIGN, ROADMAP and the demo checklist: three small wrong things (the oar was cut), and 16 goals
  in the demo, 21 with Perrin's five. CANON's own dated rows are left as decided.
- AUDIO's "Key and theme" and the soundtrack brief: the old D / 125 BPM / 6/8 / five-loop plan is marked superseded by RULES 26 (16 bars,
  99 BPM, 4/4, F minor); the brief itself is kept as a record.
- QUOTES: 23 lines checked as no longer in the game are marked RETIRED; the file now says STORY_MASTER is the live list.
- The story export now reads the Friday paper (NEWS, 49 lines), the clue log lines (CLUE, all 30) and the ending card, credits and
  demo end card from `index.html` (CARD, 4). STORY_MASTER's C-001 (what Mara is) and C-008 (the Raven) point at CANON's 2026-11-12
  decisions instead of calling them open; the writer's own section K is kept as written (it already holds the answers).
  STORY_EXPLORATION X13 has an "as built" note; WORLD_REDESIGN notes 30 clues.
- **Verified:** `python3 scripts/story_export.py`: 1,560 lines with an ID (83 added, no existing ID moved), no banned word in the
  diff (the one flagged line, ABY-0010, was there before: task P1). **Open for the owner:** "fathoms" on the chart's scale, or units;
  which trials to keep (ocean styles, chart styles, Tama looks, watcher styles).

## L3, sound and sight: Tama's bell (2026-11-14; owner's decision the same day: Tama's bell is the band's bell)
- Embodies: CANON section 2, "Tama is home because it is where the sleeper is kept gentle: the bells ring softly" (questions 4 and 5),
  and RULES 28 (a sound that carries story has a silent twin). No new fact.
- `public/audio/bell.ogg` is one stroke of the band's bell, cut from `s1_bell.ogg`: the stem strikes the same bell every four bars (F,
  with F and A flat partials, so in the band's F minor), each stroke decays to silence long before the next, so one lifts cleanly (the
  stroke at 9.72 s, 7 s long, faded at the end). `bell` is in `CUES.oneShots`, `volumes.json` (100%) and `docs/AUDIO.md`.
- Tama's bell is now its own mesh hung from its crown (`world.js`, Tama's belltower only; every other tower is unchanged), and
  `src/systems/noonbell.js` swings it once per stroke and sounds the stroke at the top of the swing. `noonBells` rings one stroke, as it
  did. The other places that call a bell (the other bell villages at noon, the fog bell, the title's hourly bell, the Bell Below thread)
  now call their own unlisted cue names, so they stay silent as before: **for the owner**, whether any of them should sound.
- **Verified** headless at Tama just before noon: one `bell` play from the real file (its buffer loaded), the bell swings out to 0.34 rad
  and settles, and with the sound muted the swing is the same; no other bell cue fired; a screenshot of the belfry mid-swing.
  `npm run smoke` passes. **Not verified:** how it sounds against the band and whether the stroke is recognisably the band's bell to a
  listener (sound is never judged headless); feel.
- **Still the owner's ([OWNER] in L3):** whether the strokes should equal the last throw, and what that does to the fixed "fourteen" in
  clue `CL-C3-a`.

## L6: the lamp shows how far from home you are (2026-11-14; owner: go)
- Embodies the lamp rule already in the game ("later in the game the dark is hungrier", `oil.js`; the matrix row "the dark is hungry
  for light"). No new fact, no text, no meter.
- The stern lantern has a flame while it burns. `flameShape(dread)` in `oil.js` reads the same dread term as the burn: full height and
  upright at dread 0, 0.45 of its height and leaning 0.75 rad at full dread, wavering only once it leans. Gated by the build: in the
  demo it is always the home flame.
- **Verified** headless at night: dread 0 gives height 1, lean 0; dread 0.8 gives 0.56 and 0.53 rad; the demo build with dread forced
  to 0.8 through the test hook still gives 1 and 0; screenshots of both from astern. `npm run smoke` passes. **Not verified:** feel, sound.

## L5: the Cays are quiet while somebody plays (2026-11-14; owner: go)
- Embodies CANON 2026-11-12 ("The Two Players keep the Free Cays asleep: on a night without storm..."; "In the Cays they say the dark
  keeps quiet while somebody plays"). No new fact, no new text.
- `caysQuiet(lull, hour, demo)` in `regions.js` (threshold `CAYS_PLAYING = 0.5` on `rt.lullK`): the Cays' raiders (`raiderChance`) and
  night market (`sellMul`, the stalls, `marketNote`) follow the music, not the hour. On a storm night nobody plays: raiders can spawn and
  the stalls are shut. The demo has no players, so there the hour still decides (unchanged). Derelicts already follow the dread, which the
  music caps.
- **For the owner/writer:** on a storm night the existing line reads "The stalls are shuttered. The market here opens after dark."
  while it is dark. I left the line (it is player text); it can pass as storm shutters, or the writer may want a storm line.
- **Verified:** the rule table in node; headless at a Free Cays harbour (Lorow) at night: still, lull 0.81, stalls open, the sell button
  there, traffic quiet; storm, lull 0.17, stalls shut, no sell button, traffic not quiet; the demo in a storm, stalls open by the hour.
  `npm run smoke` passes. **Not verified:** a raider actually spawning on a storm night (chance 0.1 per spawn); feel and sound.

## L9: steering by the tune (2026-11-14; owner: go)
- Embodies CANON 2026-11-12 (the Two Players' song soothes; the `hum` capability, which already halved being lost). No new fact, no text.
- Lost in fog with the tune known, `fogLost` records the bearing of the way out (`rt.tuneWay`). The night stems pan toward it (`tunePan`,
  `lullaby.js`; `layers.js` takes it as `steer`) and the pennant points at it, almost still: the pennant is the silent twin (RULES 28).
  Without the tune neither happens; in the demo nothing is known, so never there.
- **Verified** headless in the Halved Isle's fog bank at night: with the tune the pennant points at -3.11 for an exit bearing of -3.14,
  and `n1_pluck`'s pan follows the wanted value within 0.03 over twelve samples with the audio running; without the tune the pennant
  follows the wind and the pan keeps its own place (off by up to 0.97); in the demo with the clue forced, no steering. `npm run smoke`
  passes. **Not verified:** whether the lean can be heard and followed by ear; by day the night stems do not play, so then only the
  pennant shows it; feel.

## L4: home is gentle (2026-11-14; owner: go)
- Embodies CANON section 2 ("Tama is home because it is where the sleeper is kept gentle: the bells ring softly"; question 5). No text.
- `src/systems/home.js`: `homeShift` composes at the dread target line (the `lullDread` pattern): the dread a low throw adds is not felt
  inside Home Sound (450) and is whole again by 600 out; a good throw's ease is untouched; the floor from the worst water reached stays.
  `homeTick` and `homeLook` (after the weather in the look chain) lay the swell down to 40% within 260 of Tama while the noon bell swings,
  and let it come back slowly. The swell part is in the demo too (it is only cosy); the dread part has nothing to act on there.
- **Verified** headless: with a 3 thrown today against no throw, the difference in dread is 0 at 0, 300 and 440 from home, 0.037 at 520
  and 0.1 at 700; at noon the hush peaks at 0.99 forty units off Tama in the full game and in the demo, and stays 0 four hundred units
  off. `npm run smoke` passes. **Not verified:** how the swell lying down looks and feels at real speed; sound.

## Small items the owner settled (2026-11-14: "go")
- The chart's scale bar reads "100 units", not "100 fathoms" (CANON 2026-11-13: distances are units everywhere). The pencil note
  "12 fathoms" on the chart is a depth scribble and stays.
- The eight sizes under 14 px that were live are 14 px now (the chart's side panel: headings, counts, the line key, the key hint; the
  shipwright cards: "Now", the next step, what it opens; the old wind box). Nothing live is under 14 px. The chart panel still fits; on
  the shipwright's Lantern card the teal "opens" line now wraps to two lines.
- The Shipwright "!" badge stays (owner). The hold's limit of 200 fish stays. The other bells stay silent.
- **Verified:** screenshots of the chart panel and the shipwright before and after; the probe finds no live size under 14 px on the
  eleven screens; story export run (one changed line, no banned word).

## P1, the list and the lint (2026-11-14; owner: go for the list only)
- `docs/WRITER_TODO.txt` 2.5 lists, for the owner and the writer to mark KEEP, CUT or rewrite: the three "Eye" strings in
  `src/abyss.js` the player reads; nine stock-horror lines; the glitch block characters, the struck-through "Harbour Tama" and the
  symbols in the gold lies; the hut's "(+N gold...)", "Come back tomorrow" and "Somewhere far below, something is disappointed"; the
  greeters that name a throw's cause (with L2); and two pairs of counts that disagree (the crew of nine or ten; Tama's bell).
  **No line was changed.**
- The story export's tone check now also reads every short string in the code (the "Eye" strings were too short to be exported, so
  the old check never saw them: it reports 5, of which "The Lid" is a stratum's code name that is never shown and "Leviathan & the Eye"
  is in the dev-only test menu), and warns on plural "eyes" (10 lines, innocent on reading), number words (188) and glyphs.

## Trials deleted, and the Cays' market line (2026-11-15, owner)
- RULES 35: the chart styles b and c are gone from `chartstyles.js` (twelve dead branches folded out with a parser; the chart draws
  the same, pixel for pixel, in the map area), the three watcher looks that were not chosen and their dev-menu button are gone from
  `abyss.js` and `ui/pause.js` (the pale villagers stay), and the unused `windStyle` setting is gone. Ocean, Night view and Lamp stay:
  they are the player's settings.
- The Cays' shut-stalls line now ends "Most nights." (owner: say that even the night market does not always hold, never why):
  "The stalls are shuttered. The market here opens after dark. Most nights." The ID is kept (the line was edited in STORY_MASTER).
- **Verified:** `npx vite build`, `npm run smoke`; the chart before and after; six watchers stand on the Grey Tooth with the effect forced
  and the dev menu has no style button; story export (one retired line, the deleted watcher name). **Not verified:** feel and sound.

## The lost sailors from stage 4 (2026-11-15, owner)
- `LOST_FROM = 0.6` in `src/systems/lostsailors.js` (it was 0.75): CANON 2026-11-12 says "stage 4 and up", and the fourth stage starts
  at 0.6. They can now be met in the Slack's outer water and the Dim, not only the far Dim. Mara's remarks keep their quarters.
- **Verified:** build and `npm run smoke`. **Not verified:** a meeting at 0.6 in play.

## G3, `arrivals` (2026-11-15; owner: this one only for now)
- Embodies question 1 (CANON section 4: "Someone has been writing you down since before you arrived") and the design in
  `docs/WORLD_REDESIGN.md` 6.3. No new fact, no word.
- Once the Customs ledger has been read (clue `CL-C1-a`, capability `arrivals`), the Crown's record row on a harbour board ends with one
  more tick, faint: the next line, there before it is earned. `recordMarks(state, pxi, ahead)` in `regions.js`.
- **Verified** headless at Harbour Perra (Crown) with a record of two clean lines and one black: with the clue seen the row has the
  faint tick after them (screenshot); with it unseen, and in the demo with the clue forced, it does not. `npm run smoke` passes.
  **Not verified:** whether a player reads the faint tick as "already written" (that is the thing to look at before `forecast` and `bluelamp`).

## L8: what they kept comes back (2026-11-15; owner: yes, once per item, no text beyond its name)
- Embodies CANON 2026-11-13 (the Drowned's harbours take no coin) and the matrix row "the Drowned keep what they take". No new fact.
- `drownedTake` (`regions.js`) now stores the thing kept (`state.story.drownedKept`, newest 12, shape in `STORY_SHAPE`). In the
  deepest water (`abyss.k` > 0.2, about dread 0.88) the next catch is a kept fish and the next salvage or chest a kept fruit or treasure:
  the very one, with its own name, and then it is gone from the list. Nothing appears that was not taken.
- **Verified** headless: at dread 0.95 with a snapper and a tin cup kept, the first catch is the Snapper and the first loot the tin cup,
  the second of each is ordinary, the list is empty after; at 0.6 and in the demo at 0.95 nothing comes back. Unit check of the taking
  in node (fish, then fruit, then the newest treasure). `npm run smoke` passes. **Not verified:** a whole round trip in play; feel, sound.

## L7: one shadow, really (2026-11-15; owner: only the shadow)
- Embodies CANON 2026-11-12 (nobody sees Mara but the captain; "the lamp throws one shadow" is one of the three tells, each once, after
  the first throw). No new fact; the toast is unchanged.
- Nobody is drawn on the Gull's deck, so the tell is shown as light and shadow: on the night it fires, while the lamp burns, the stern
  lantern lights the main deck warm (an additive pool that ignores the night's darkening) and one long figure's shadow runs forward
  across it, until the night ends (`rt.shadowNight`, `ship.js` `shadowMesh` and `deckLight`). The ordinary reading: the captain's own
  shadow. Never again after that night; never in the demo (the tell needs a throw).
- **Verified** headless: after a throw, at night, the tell fires and both meshes show; at dawn they are gone; with no throw, and in the
  demo, nothing; screenshots from the sailing camera with and without. `npm run smoke` passes. **Not verified:** whether a player notices
  it at real speed; feel and sound.

## L2, a trial: a low throw lands somewhere (2026-11-15; owner: behind a flag, to play first)
- Embodies CANON section 2 ("Each low throw is a moment it nearly woke; the world pays for it somewhere") and question 4. No text.
- With `?landing=1` (full game only, RULES 35: a trial behind a URL flag): on a low throw one discovered harbour that is not home and
  not where the ship is gets written on the throw (`rolls[i].where`). For that day and the next its fishing boat goes out and does not
  come back, its quay is empty (the crowd and the walkers), and only its prices rise (the harbour's "Prices are up today" note follows).
  The dread a low throw used to add to the player everywhere, and the price rise everywhere, are off. A good throw is unchanged.
- **Not built:** the harbour's dark windows: they are baked into each island's one mesh, so one harbour's lights cannot go out without
  rebuilding it. Old saves load (a throw without `where` lands nowhere). The greeter lines that name the cause are untouched (writer).
- **Verified** headless with the flag: a throw of 3 landed on Harbour Lorow; there at 17:00 the boat is out (k 1), crowd and walkers
  hidden, the price note shown; at Velto none of it; dread 700 out 0.234 (0.334 without the flag). Without the flag and in the demo
  nothing changes. `npm run smoke` passes. **Not verified:** whether a player finds the changed harbour; feel and sound.
- **To decide after playing:** keep it (then the flag goes and the old global cost is deleted), or drop it (delete `landing.js`).

## A bell in the dread story: the Bell Below (2026-11-15, owner: the church bell, if the story needs one)
- It does. The Bell Below (the Lantern waters' thread, full game only) asks you to count a sunken bell's strokes ("Slow strokes, one
  after another, with long gaps. You count them. How many?"), and the strokes were on a cue that did not play: the count could only be
  guessed. Now `deepbell` is the owner's church bell (one-shot, not through HOIST; AUDIO.md has how it was cut), listed in
  `CUES.oneShots` at 85%, skipped by the demo.
- The strokes are 2 s apart (they were 1.1 to 1.4 s; the bell rings about 8 s at the game's lowered pitch, so each strike must stand
  out). Silent twins (RULES 28): the belfry rocks once per stroke at sea, and the scene's picture dims once per stroke.
- Embodies CANON 2026-11-12 (Lantern: the Drowned Bell thread) and the thread as written; no new text.
- **Verified** headless (the thread awake, at low water): at sea three strokes played from the real file and the belfry rocked; in the
  scene the five strokes of this voyage played and the picture dimmed five times. `npm run smoke` passes. **Not verified:** how it
  sounds (never judged headless).
- Still silent and unlisted: the fog bell, the other bell villages at noon, the title's hourly bell (owner).- The stolen bell's toll on deck at night now has its twin too: the stern lantern's flame ducks to about 40% and comes back with each
  stroke (found by the audio review, finding 21). Verified headless (the flame dipped to 0.38 with the toll); `npm run smoke` passes.

## Stage 3 stems, and the sound review's fixes (2026-11-15, owner: "keep 1, not 16 yet, fix the rest")
- **Stage 3** (`s3_bass`, `s3_bell` bent, `s3_pluck`): the owner's stage_3 stems through HOIST (a new `stage3` set in Chaos_Grain's
  `HoistLayers`: between GREY SKIES and THE DEEP), in place of `music_3` (its file and code are gone). In from dread 0.45-0.58, out by
  0.75-0.9. The bass holds; the bell or the pluck rests 20-45 s now and then. Measured in game: -31.6 LUFS, a little under stage 2
  (-30.5), thinner when a part rests. Locked to the band, so the battle layer stays on the beat over it. Full game only.
- **Levels** (`volumes.json`, from the measured review): coast 60%, storm 70%, forest 200%, sea 200%, the three stage-1 plucks 140%,
  Ilse's violin 130%, the battle layer 140%, the hut's pluck 400% (it was 32 dB under the drone). The hut's drone is kept as it is
  (owner). The tavern is heard from the street (its floor 0.12 to 0.3).
- **Code:** the night band and pad follow the day band's build-up (early nights no fuller than early days); grey skies stays out of a
  Free Cays night and its drums mostly rest at night; a quiet stretch can come even when only the first two stems play; the sea and
  storm loops drift slowly in pitch; repeated one-shots (buy, cast, bite, catch, card) vary a little in pitch; a safety limiter on the
  master; the pause blip sounds before the suspend; Tama's noon stroke sounds on the band's next beat (at most 0.6 s after the top of
  the swing); the Music out of the Fog's three notes are F, B flat, D (were D, G, B: the old key); the dread stems are left out of the
  demo file. AUDIO.md, RULES 26, the mixer's groups and `single.py` follow.
- Not done: the silent cues (owner: not yet); the second night band (three of its four files arrived silent; waiting on new ones).
- **Verified:** build; `npm run smoke`; stage 3 measured against stage 2 with the code's gains; headless at dread 0.65 the three stems
  load and play, stage 2 and the band are out, `music_3` is not loaded; story export unchanged apart from its stamp. **Not verified:**
  any of it by ear.

## HOIST moves into the repository (2026-11-15, owner: everything music-related here; from Chaos_Grain only HOIST)
- `tools/hoist/`: the HOIST plugin source (with `RetroGfx.h`, which its editor uses), `HoistLayers` (the renderer, now with the
  `stage3` and `night2` sets, and the `freecays` set, which had only ever been a patch file: `docs/audio_patches/` is gone), a CMake build of its own and a README (how to build, render and bring a stem into the game).
- The WAV masters stay with the composer (RULES 27); the game's `.ogg` files were already here. RULES 27, AREAS and AUDIO.md say so.
- **Verified:** built from `tools/hoist` alone (JUCE 8.0.4); re-rendering the stage-3 stems gives byte-identical WAVs to the
  Chaos_Grain build.

## The second night band (2026-11-15, owner's somber_night stems)
- The four stems through HOIST (`tools/hoist`, set `night2`), as `n2_fiddle`, `n2_fiddle2`, `n2_serum`, `n2_bell`; levels set by
  measurement (the Serum part was cut about 10 LU hotter than the rest). The night now turns between three: the first band, the pad
  and this band (`layers.js`: `nm.mode` and a crossfade weight for each). In this band two or three parts play at a time, now and then
  all four, the line-up changing every 2-4 phrases; each part swells louder and quieter. The two bells never ring together.
- **Verified:** measured in game (all four -28.5 LUFS against -27.5 for the first band and -27.3 for the pad); headless with the music
  sped up: 25 night changes, never the same twice in a row, all three options used; 17 line-ups in the second band; the bells never both
  audible (0 of 859 samples). `npm run smoke` passes. **Not verified:** by ear.

## Island looks (2026-11-15, owner: "do it all but make sure the map is not overcrowded")
- `src/isleforms.js`, wired into `world.js` in a few lines. Rolled islands only. **Lean:** each region turns some plain isles into its
  own kinds (Crown sand, Free Cays atolls and mangroves, Reef and Lantern rock, Drowned mangrove and sand). **Forms:** dune and spit
  sandbars, twin-peak and low-canopy jungles, mesa and sea-arch rocky isles, each from the same terrain grid and the same or fewer props.
  **Distance:** loose stone rounded near home, long and low in the Shoals, blocky from the Trade Belt; a ground tint per band.
  `?isles=0` compares with the old islands.
- The regions' things on the water were already on rolled islands (`regiondecor.js`: daymarks, stilt houses, coral, float lamps);
  nothing was added there, to keep the sea from crowding.
- **Verified:** `node scripts/isle_checks.cjs` (new): the same 406 islands in the same cells over three seeds, land on the water down
  4.4%, the new forms at most 3,196 triangles and 11 draw calls (the old rolled isles reach 3,273 / 11; jungles were already over the
  2,000 budget and still are), the regions' mixes of kinds further apart (0.18 to 0.25). Screenshots of every form by day, at night and
  at dread 0.6 and 0.85; blind-test pictures for A12/A13 made. `npm run smoke` passes. **Not verified:** the blind test itself (it
  needs a person), how it feels to sail through.

## The sea: smoother by the islands, character, small life (2026-11-15, owner: "more detailed, more character and variety";
## "yes it should change and no rocks for now, but also the water around the islands should look more smooth")
- `src/seawater.js` (water shader pieces, wired into `ocean.js`; the region's water set from `systems/regionlook.js`): the swell
  halves within 40 units of a shore (CPU twin too, so the ship rides what you see), smooth light by the islands, the shallows a fine
  dithered gradient instead of four hard rings, and the flat pale sheet round each shore dropped (world.js; the hut's murk keeps it).
  Open sea: deep and shallow patches, current lines; each region's water (Crown, Free Cays, Reef, Lantern, Drowned). The cat's paws
  were already there. `?sea=0` compares; `?sea=debug` shows the features in flat colours.
- `src/sealife.js` (run by fauna.js): weed, a log with a bird, jellyfish; each goes quietly wrong with the dread (see STYLE.md).
  Turtles and flying fish were already in fauna.js and are unchanged.
- **Verified:** screenshots old against new by Tama, in the Crown, Free Cays and Reef waters, the debug view, and the small life by
  day, at night, at dread 0.6 and at dread 0.85 at night (bird gone, cold synced jellies at the ship's side); about two things within
  280 units (mean 2.0, at most 4 over 40 spots); frame rate in the software renderer 9.9 against 10.4 with `?sea=0` (the smooth
  water is lit by height, not by extra wave samples: a first version with them made the smoke test time out); `npm run smoke` passes.
  **Not verified:** the Lantern oil and the Drowned lead on screen (the test seed's only Lantern water in reach lies in the Slack,
  where the deep's palette takes over; no Drowned water was found), how it looks in motion, performance on a real GPU.
- **Whole sea checked (2026-11-15, owner: "check it for the whole game")**: `isle_checks` now rolls 45x45 cells (out past the Lid):
  1,075 islands in the same places, land down 4.0%, the new forms at most 3,145 triangles (old rolled isles 3,218), regions further
  apart (0.12 to 0.22). Screenshots in the Slack, the Dim and the Lid at their own dread, day and night, with weed, log and jellyfish
  placed (the deep's palette and dark props win; the bird is gone from the Dim out; the jellies keep pace, lit cold). The Edge run
  with sea life about: the sea life now hides while the Edge runs (it would float over the drop), checked at 9, 19, 27 and 37 s.
  The jellies' night light dimmed (it read as floating blocks in the deep). `npm run smoke` passes.

## The playtest build (2026-11-15, owner: "a game version, not dev but full game without the dev console for playtesting")
- `python3 scripts/single.py full` writes `pocket-pirates-full.html`: the whole game in one file with every sound, no mixer (F8), no
  Sound Studio (F9), no dev keys or bar, and every URL flag ignored (`core/config.js` PLAYTEST: `?dev`, `?dread`, `?seed`, `?sea`...
  do nothing). `single.py` now takes names (`demo`, `silent`, `dev`, `full`) to build only those; the demo and dev files were not rebuilt.
- **Verified:** opened as a file with `?dev=1&dread=0.9&autostart=1&threads=all&sea=debug`: the title screen shows, Enter starts a voyage,
  dread stays at 0.02, no dev bar, F8/F9/5 do nothing, 59 sounds packed, no console errors. **Not verified:** a full playthrough.


## Three proposals for review: lore, systems, regions (2026-11-16, owner: "run through all phases; I review the final outputs")
- Documents only, in `docs/proposals/`. **Nothing here is canon or built**: no code, `CANON.md` or `RULES.md` changed. Each item has
  an ID so it can be approved, tweaked or cut on its own; CANON section 8 and the STORY_MASTER [IDEA] slots were left alone.
  - `LORE_BIBLE.md`: loose-ends audit, timeline, in-between lore (L-01 to L-42), regional ties, 40 sample lines (S-01 to S-40).
  - `SYSTEMS_FEEL.md`: systems inventory with numbers from the code, friction audit (G-01 to G-33, 14 frictions kept on purpose),
    core control rules, feedback matrix. Six items need the owner (G-26, G-28 to G-32).
  - `REGIONAL_CATALOGUE.md`: 25 regional mechanics and 28 small puzzles by region, with the curation checklist at the end.
- **Found on the way, not fixed** (listed in the documents): clue region tags that disagree with the water a place lies in (D-01);
  hut words readable before the hut through visit texts (D-02); the Table's far label and its landing open on different conditions
  (D-10); three numberings of the dread stages (D-16); the gamepad cannot press buttons in any menu (G-02); opening the log cancels a
  dig or a fishing fight (G-01); `audio.playTone` bypasses `CUES.oneShots` in three places (RULES 25).
- **Verified:** IDs agree between each catalogue body and its checklist (53 items); sample lines searched for the banned words.
  **Not verified:** nothing was played; every number is read from the code, and feel proposals marked H need the owner's hands.

## World, combat readability, economy and the six rule-level items (2026-11-16, owner: "do the changes proposed", docs/proposals/SYSTEMS_FEEL.md)
- **The fog wall before the first throw is the chapter's (G-28, CANON 2026-11-13).** `gateRadius` returns `GATES[chapter]` until the
  first throw at the hut, however the ship is fitted; after it the strata decide, never under 1650. The comment on `strataGate` said the
  opposite and is corrected. A save whose ship already lies outside the wall is lost in the fog and drifts back toward Tama like any ship
  past it; an errand bound beyond it is let go as before. `scripts/world_checks.cjs` rewritten for this (its S1 to S4 cases could not
  hold since "the sea never shrinks" set a 1650 floor: they were stale before this change).
- **The Table's far label follows `tableOpen` (G-26),** the same test as going ashore. **The far labels stay (G-29);** DESIGN.md said
  they were removed and now says what `labelsTick` does.
- **No toast at a region's line or on a wind shift (G-32).** The place line and the wind ring show both. Every other word listed stays.
- **A raider's shot has a tell (G-22):** 0.7 s before she fires, a small puff (size 0.5) at her gun side, and she holds her turn until
  the shot. Under half her hull she lists 6 degrees and trails a thin smoke (the cannon puff at 0.32, every 0.3 s); under a quarter she
  runs at her slow speed, turned away, and fires no more (still yours to sink). No bars, no numbers.
- **The Drowned belt at high water pushes, never snaps (G-23):** an outward push of 12 units/s dying over 1 s, the ship's way cut to x0.2
  once per push, the scrape as before (5 hull every 2 s). Full game only.
- **Lantern 3 keeps the dark back (G-24):** the beacon lantern burns its oil x0.8 (`oilRate`). The card's words did not change.
- **Crown deadlines forgive 15 s (G-33):** `onTime` in `regions.js` (pay and the record's clean line). The formula stays distance / 6 + 60.
- **The economy meter (G-25):** `?econ=1` (`src/systems/econ.js`; never in the demo or the playtest build) books every gain of gold to a
  source by what else changed that frame (delivery, passenger, commission, salvage, bounty, treasure, places, relight, fish, fruit, oil,
  goal, other) and shows gold per hour of game time on the debug line and in `__game.econ`. No numbers yet: they wait for an owner run.
- **The tones are cues (RULES 25):** the fishing strike notes, the dig's stone and find, and the Music out of the Fog's notes played
  around `CUES.oneShots`. They are now listed there (`strike`, `strike_gold`, `strike_miss`, `stone`, `find`, `fog_note`), made by
  `AudioBus.chime` from `TONES`, never loaded, on the mixer's Effects row, rows in AUDIO.md. Same notes, same levels.
- **clueLint checks each clue's place against its region (G-30), as a warning only;** nothing retagged or moved (the owner picks per
  clue). It reports: CL-RIBS-a (reef) at the Ribs in Lantern water; CL-D1-a (drowned) at the Sunken Street in Free Cays water;
  CL-BELL-a (home) at the Drowned Bell in Free Cays or Reef water (seeded, just outside Tama's sector); CL-R1-a (reef) at the Name Wall
  and CL-R2-a (reef) at the Throwers' Wreck in Free Cays water on about half the seeds (mixed water between wedges).
- **Docs:** stage n = `stageOf` + 1 written into DESIGN's dread table with the dread numbers (G-31); CANON gives the dread number beside
  its two stage mentions (0.45 for the Cays, 0.6 for the lost sailors) and the main chain's count today (21) beside the 16; DESIGN
  lists seven upgrades; `story_export.py` no longer cuts the Table's "seen from far" line at its apostrophe. RULES 24b and 24c stay
  numbered twice: the second pair is cited by number elsewhere (ARCHITECTURE_AND_LORE_GUIDE.md, the proposals).
- **Verified (headless, a tenth of real speed):** gate 1650 before a throw and 820 in chapter III with a fully fitted ship, 1950 after it;
  a ship placed at 1800 before a throw is lost and drifts in; the Table's label hidden before a throw, shown after one; at high water the
  belt never moves the ship more than 0.4 units a frame, holds her at 1740 and scrapes 5; the raider's puff comes, her heading holds
  exactly, then the shot (screenshot: the puff beside her hull); a hurt raider smokes and leans, a badly hurt one runs at speed 7 and
  stops firing; no "Entering" or wind toast while crossing a sector line with the wind swung; lantern 3 burns 0.8 of lantern 2;
  15 s late is on time, 20 s is not; the meter runs. Smoke: see the commit.
  **Not verified:** how the tell, the list and the push feel in play, and whether 0.7 s is enough (RULES 40); the tones by ear; the
  smoke's look (design may restyle it: it is the cannon puff, small); economy numbers (need an owner run with `?econ=1`).

## Actions, interaction and harbour flow (2026-11-16, owner: "build the changes proposed", SYSTEMS_FEEL package 1)
- **A menu never ends what you were doing** (G-01): Esc, the log, a card, alt-tab: a dig, a fishing line (any stage) and a timed action
  wait under the menu and come back on close (`suspend`/`resume` in `fishing.js`, `digging.js`; the heave survives a menu too).
  A movement key held through a menu steers again from its first key-repeat; actions never repeat (G-12).
- **E forgives** (G-03, G-04, G-13, G-14; numbers at the top of `src/systems/interact.js`): a running action keeps its target until it
  ends (a passing boat or a torn sail no longer cancels a pick); the last thing in reach stays E-able 0.6 s and 6 units; the anchor's
  target holds over 8 more units, so E at the edge of reach at full speed still lands; an E pressed 0.25 s early fires. New order:
  the patch sits above fruit and hails, "sail to the pier" is last. The "bring the ship to a full stop" toasts are gone (six lines
  retired); a plundered isle or a secret under way simply does nothing (the dug-isle bug).
- **C works under way** (G-05): the anchor goes down and the power meter starts at speed 2.5; "Too fast to fish" is retired.
  **The strike forgives 60 ms** either side of a green or gold mark, never a red snag; **C just before the bite hooks it** (0.25 s)
  (G-06). A water's tip is shown twice, then only its name; a beach's rules twice, then nothing (G-21).
- **Space in a raider fight only fires** and never skips Mara; a Space 0.25 s before the reload ends fires when it ends (G-07).
- **Selling keeps what an errand needs** (G-08, `sellable` in `jobs.js`): Sell fish, Sell fruit and the floating market's Sell all.
  One new line, "kept for your errands", when nothing else is aboard.
- **A harbour visit lays her alongside** (G-09): speed 0, sails in. **Hold E 0.8 s on the beach** to pack up (G-10): the prompt bar
  fills; it counts as a failed dig (6 s, the chest moves). **Barrels and crates** are picked up within 6.0 (G-17).
- **Verified** (headless, a throwaway Playwright script on `window.__game` and the runtime modules): each item above in logic: the line
  and the beach survive pause and the log and show again; early hook, both strike-tolerance edges and the snag; C at speed 8 starts
  the meter at 2.2 with the anchor down; a pick survives a torn sail coming in reach and E then patches; E 12.5 off at speed 11
  heading out lands the pick at rest 16.7 off; the 0.25 s buffer fires and runs out; the grace at 15.5 off; hold-E leaves as a fail
  and a tap digs one square; ring and beach tips twice then quiet; W repeats after a menu; Space fires with a raider engaged and Mara
  speaking, and the reload buffer; selling keeps two snapper and three mangoes; docking at speed 8 leaves her at 0. No console errors.
  **Not verified:** feel (60 ms, 0.25 s, 0.6 s, 0.8 s, the docking's tidiness, the 6.0 pick-up: all H, all named constants);
  a held pad direction through a menu (the pad sends one keydown, no repeats: `gamepad.js` belongs to the controller package);
  the touch E button cannot hold to leave a beach.

## Controller, camera and accessibility (2026-11-16, owner: "build the changes proposed", SYSTEMS_FEEL package: controller)
- **A pad reaches every screen** (G-02, `src/gamepad.js`): in the title, pause (every panel), harbour, log, shipyard, cards, caves,
  the hut, the tavern dice and the end cards the d-pad or stick moves a focus between the screen's buttons (spatially; a volume slider
  takes left / right), A presses, B backs out one level then closes, LB / RB change the tab or bookmark. At sea B does nothing and Start
  pauses. A button or stick still held from the screen before waits to be let go, so the Start that opened the pause does not close it.
  The tavern games read the pad as keys (A / RT play, X / Y bid, B leaves).
- **The stick steers by its angle** (G-11): dead zone 0.15, power 1.5, keys win (`rt.padSteer`; `PAD_TUNE` in `gamepad.js`).
- **Prompts follow the device** (G-18, `src/input.js`): "[E]", "press C / Space", "(S)", "Esc" read "[A]", "X / RT", "(stick down)",
  "Start" once the pad was last used, and the player's own key after a remap. One pass over the shown text; the code keeps one line.
- **Rumble** (G-19): Pause > Settings > Display > Rumble, off under reduced motion; bite, catch, hit, coral, the anchor biting, the
  sail-strain warning (`RUMBLE` in `input.js`); never for a horror beat, never at the Edge.
- **Keys** (G-20): Pause > Settings > Keys, one row per action, press-to-set, swaps on conflict, Reset all keys; the Controls page and the
  F1 line name the keys as they are. Saved in `settings.keys` (only the moved actions; an old settings file loads as before).
- **Zoom without a wheel** (G-15): - / = and the right stick, x1.6 a second. **F** no longer snaps a low tilt up to 0.3.
- **Look-ahead** (G-16): 0.2 x zoom at rest to 0.32 at full speed, eased 1/s, at rest when anchored.
- **The ship behind a hill** (G-27): real, measured: in a sweep of 37 harbours (16 headings x 3 zooms x 2 tilts) the ground stood
  between lens and deck in 32 of 3552 views, all at tilt 0.3, none at the default 0.72. While the player's tilt is blocked the tilt
  rises up to 0.25 over 0.5 s and settles back after (`OCC_*` in `ui/camera.js`).
- Docs: DESIGN (Camera, Input with the pad table; the hint is "Y, pad: hold View"), STYLE (Comfort), DEMO_CHECKLIST (the controller row:
  B does not close at sea).
- **Verified** (headless, fake `navigator.getGamepads`, full game and demo): title focus and Set sail by pad; Start opens the pause and
  the same press does not close it; d-pad and A through Settings > Display (Rumble toggles and pulses) and Keys; press-to-set gives
  Interact K, then E does nothing, K opens the harbour and the prompt reads [K] (keyboard) or [A] (pad); A presses a harbour button
  without closing it, B closes; Y opens the log, RB turns the bookmark, B closes; a card chosen and closed by d-pad and A; the shipyard's
  Done by A; stick 0.1 -> 0, 0.5 -> 0.264, 1 -> 1, rudder follows; right stick and = zoom; F from tilt 0.1 rises smoothly; look-ahead 0.31
  at speed 11; View tap Q, hold Y; the bite cue rumbles once; no console errors. The occlusion lift starts at a blocked pier.
- **Not verified:** feel of the stick curve, the look-ahead, the lift and rumble strength (RULES 40); a real pad in Chrome and Firefox;
  RB in a harbour with more than the Board open (a fresh voyage has only the Board); how the pad focus looks on buttons outside
  `.menu` (the log's bookmarks and page arrows, the harbour's signposts, the shipyard's turn buttons) may need design's eye.

## The Edge, sailed (2026-11-16)
- Owner: "a playable sequence instead of a short non playable sequence" (CANON 2026-11-16). `src/systems/edge.js` is rewritten;
  its look moved from `concepts.js` (buildEdge, removed there) to `src/systems/edgeworld.js`. Same place, same things.
- The helm answers throughout: no camera override, no letterbox, no locked keys (`rt.edgeLock` and `body.edge` are gone). The
  sea pulls: `edgePull` moves the ship towards the lip (broad and gentle far out, steep close in, growing after about two and
  a half minutes) and back along it at the ends of the stretch; the wind turns to blow over the lip, so getting out is a beat.
  Read on the water, not told: foam dashes racing to the lip, the wind ring, the lamp's flame leaning to the lip, the sound
  going as the lip nears and coming back as you leave.
- Along the lip each thing comes out of the dark as the ship draws level (the hooded one where the lip is met; the head and
  the arches one way, the tower and the pillars the other). The pillars are scaled with their distance from the ship, so none
  ever gets smaller. Each thing, once looked at and then out of sight, is changed once: the hood turned a little to where the
  ship was, the other eye open, a storey more, a pillar more, an arch fewer. The ends of the stretch close in white mist.
- Two ways out: over the lip (stepped white mist as before, the ship 180 back, heading for Tama, sail slack) or out past 390
  from the lip (the lip goes back into the mist; nothing marks it). `state.story.edgeWay` = 'over' | 'out'; `edgeWay()` reads
  saves without it as 'over' (the watched sequence always went over). Nothing reads it yet.
- Still once a voyage (`story.edge`). `story.edgeRun` (lip, heading, ends, time, changes) picks the Edge up again after a
  reload mid-way. The trigger now looks at the cell descriptors: the stretch ends short of any island on the line of the lip
  (at least 300 each way), and needs the ship's way to the lip clear; islands out in the dark are hidden while it runs.
- Fixes on the way: the trigger's `rt.lostK > 0` (which held the Edge off for a very long time after any spell lost in fog,
  since lostK only decays) is now `> 0.01`; the full-dread clock in `abyss.js` (the Eye awakening) holds while the Edge runs.
- Tuning in `EDGE` at the top of `edge.js`: AHEAD 240, LIP_HALF 560 (LIP_MIN 300), PULL_R 340, EXIT_D 390, C_FAR 2.5,
  C_EDGE 8, HUNGER 0.8 over 150-240 s, END_V 6, FADE_IN 8, REVEAL 120-270, OVER_D 4, LOOK_T 4, AWAY_T 2, HUSH 0.85, REWIND 180.
- Verified headless (scripted runs, dread 0.92, no console errors in any): hands off (carried over in about 12 game seconds at
  full sail with the lip first set 180 ahead; not re-timed at 240, expect about 20; white mist, then 180 back pointing at
  Tama); along the lip both ways (all five things revealed in turn and each changed once on a second look, about 280 game
  seconds end to end and back; the end mist and the water running back held the ship at most 598 along); out under sail (beating, about 55 s) and under
  oars (about 70 s); pause menu and log freeze it and hand it back; save mid-way and reload (picked up at the same lip and
  time, then carried over; a second reload does not start it again); an old save; the demo (nothing starts, the dev hook
  refuses). Screenshots in `docs/proposals/edge/`. Frame rate headless with another run on the machine: 4.63 fps without the Edge,
  4.25 with it (draw calls 63 against 56; triangles 57k against 74k looking at the lip).
- Not verified: feel, how hard the pull is, the pacing in real time and the sound (headless runs at a tenth of speed); how
  often the trigger finds a clear stretch in real deep-dread sailing (islands are dense out there; it retries every 2 s).
- Open (owner): whether the Eye may awaken during the Edge (now: its clock holds); whether 'over' and 'out' should ever mean
  anything (the flag is kept, unused); the tuning numbers above.

## Regional mechanics and puzzles, first set: Home, Crown, Free Cays, Deep (2026-11-17, owner: "build the suggested puzzles", REGIONAL_CATALOGUE section 9 and P-HOME-4)
- **Noon slack** (M-HOME-1, demo too; `systems/home.js`): from 11:30 to 12:30 within 260 of Tama the noon hush holds for the hour (it no
  longer rests on the bell's one stroke, so B-12 can be decided freely): the swell lies down, no new gust patch forms, the Sound's
  current lanes run at half strength and their foam fades with them. The seabed showing in the shallows is not built (design's,
  `seawater.js`).
- **Fishers' marks and the empty mark** (M-HOME-2, P-HOME-2, demo too; `systems/homemarks.js`): three marks a seed, each on the line
  through two tall things (Tama's light, Wick's light, the Grey Tooth, the Drowned Bell, Hollowgreen), past the nearer one, at the most
  open water in the Sound, never on the Kestrel's lines and never by a harbour. A Tama or Velto boat lies at anchor on each from 06:00 to
  15:00 (out from 04:30, in by 16:30). Within 12 of a mark the bite wait is x0.7 and snapper, bream and grouper bite as in their own
  water and hour. On this seed all three marks have Tama's light as the near thing (the shuffle per seed decides which pairs fit).
- **Gulls go home** (M-HOME-3, demo too; `secrets.js`): in Home Sound the dusk gulls fly to Tama's harbour, at dawn out from it, and fly
  60 off a shore (120 elsewhere: the Sound is too crowded for the lesson to show otherwise).
- **The Sunday race** (P-HOME-4, demo too; `systems/race.js`): on a Sunday with the ship in Home Sound the passing regatta stays away and
  its five hulls gather off Tama instead: four boats hove-to beside a committee boat with a large flag, on a course that never leaves along
  the main pier (126 from the pier head on this seed). At 14:00 the flag comes down and they make sail together, round a rolled isle 150 to
  220 out and come back. Start by the committee boat, round behind the isle, pass it again ahead of at least one boat: one row on Tama's
  board, "The regatta purse", 30 to 60. The risk is contained by taking the regatta's own hulls (no extra boats), a start offshore, and
  nothing said; AI is a simple polar (x0.5 close to the wind) with four fixed speeds.
- **Pennants come down** (M-CROWN-1, demo too; `systems/crown.js`, `regiondecor.js`): the destination's signal mast flies one pennant per
  game hour left on a timed run (four for a 110 s run) and strikes one each hour.
- **Rowing the lane** (P-CROWN-1, demo too): it already worked (`inLane` is where, not how); the first time, Mara: "Oars, Captain? In front
  of the whole town?"
- **The line already written** (P-CROWN-5, full game only; `systems/crown.js`): once a voyage, after `arrivals`, the first timed Crown run
  of 350 or more offered shows its faint next line black. Taken, no grace: on time, a clean tick and a faint black mark struck through
  kept in the row (`state.story.lineStruck`); late, the usual black line. One flag (`state.story.lineAhead`), never in the log.
- **Turned-round day** (M-FREE-1, demo too; `regions.js caysAsleep`, `ui/harbour.js`): 07:00 to 17:00 a Cays harbour sleeps: no passengers,
  residents, commissions, rumours, old stories or overheard lines; only deliveries out of the Cays; an empty board reads "The quay is
  asleep. Come back after dark." While the main goal in hand needs a harbour's people (Earn your keep, Passage, Meet the locals, Ask
  around, Perrin's Cays letter) the Cays stay awake. The sleeping figures on the quay are not built (design's).
- **Lamp out to see the shore** (P-FREE-3, demo too; `systems/farlights.js`, `psx.js uFarLight`): at night lights further than 150 burn at
  0.55 with the lamp lit; with it out, after 2.5 s and over 1 s more, they burn at x1.8 and carry twice as far as with the lamp lit. First
  time in Cays water at night, Mara: "Lamp out a moment. There. Lights." Fixed on the way: the ship's lantern pool shared `mats.glow`
  with every lantern string and float lamp and dimmed it to 0.05 with the lamp out, so they all went out with your lamp; the pool now
  has `mats.shipGlow` and the shared material keeps the level it had with the lamp lit.
- **Against the gulls** (P-DEEP-1, full game: the demo has no dread): nothing new; checked that past dread 0.55 the dusk gulls fly away
  from land.
- **Numbers:** all in `src/regions.js` (Home Sound, Crown, Cays and far-light blocks) except the marks' placement rules (top of
  `systems/homemarks.js`) and the race's waypoint radius, pier avoidance and line spacing (top of `systems/race.js`). DESIGN.md has the
  table. CANON 2026-11-17. No lore ID adopted.
- **Verified** (headless, the built game through `vite preview`, `window.__game`): slack: homeSlack and homeCalm reach 1 at 11:45 near Tama,
  no gust patch born in the slack, a ship at rest in the Tooth Run drifts 1.52 units/s against 2.98 after 13:00, it lets go beyond the
  bell's reach and after 12:30; marks: three on the seed, all inside the Sound, the boat on its mark at 10:00 and gone at 16:48 with the
  ship away, waitMul 0.7 on the mark and 1 at 20 off, snapper and grouper x33 and x133 fit on the mark at 15:36, tuna unchanged, the same
  in the demo; gulls: home dusk to Tama (0.15 rad), home dawn out from it (0.10), elsewhere to the nearest land, deep dusk away from it
  (3.04); race: five hulls and no passing regatta, none within 126 of the main pier head, flag down at 14:00, all four move, the start,
  the rounding, a finish ahead of all four gives 60, the row on Tama's board pays once, the same in the demo; pennants 4, 3, 0 over a 110 s
  run and 6 elsewhere; rowing in the buoys sets the lane and the oars flag (it waits out the story quiet near the hut, as it should); the
  line already written: black on a 699 run, on time gives a clean tick and the struck mark, never again on 40 later offers, never in the
  demo; Cays boards at 10:00 over 12 serials: no passage, commissions or residents and no Cays-bound delivery, at 21:00 all of them; no
  gossip by day; the Passage goal keeps them awake; same in the demo; far lights 0.55 lit, 1.8 and twice the lit reach out, 1 by day,
  Mara's line once. No console errors in any run. Screenshots in `docs/proposals/puzzles/`.
  **Not verified:** feel (the slack's calm, the race's fairness and pace, the 350 "tight" run, the 3 s eye adjustment: all H, all named
  constants); whether the far lights read at full resolution on a real screen; a race sailed start to finish in real time (the boats were
  watched to start and move; the captain's legs were placed by teleport); the board strings ("The quay is asleep...", "The regatta purse")
  are not picked up by `story_export.py`, like the board line they sit beside.
- **Touches other areas:** design: `psx.js` (one uniform, the far-light lines in the shared shader, `mats.shipGlow`), `ship.js` (the pool's
  material), `regiondecor.js` (each pennant its own state prop), `index.html` (`.ledgerrow .struck`); STYLE.md updated. Story export:
  `scripts/story_export.py` reads `systems/crown.js`, `farlights.js`, `race.js` as main.js text.


## Regional mechanics and puzzles: Reef, Lantern, Drowned (2026-11-17, owner: "build the suggested puzzles", REGIONAL_CATALOGUE.md 9)
- **M-REEF-1 Teeth under the tide** (`regiondecor.js`; `REEF_SLICK_TIDE` 0.4, `REEF_RING_TIDE` 0.7 in `regions.js`): the coral shows by
  the tide: black teeth in white water, then only the tips awash in a pale-green slick, above 0.7 a faint ripple ring over each head.
  It bites the same at any tide. Three tide states per head, so the look steps at each threshold.
- **P-REEF-2 Before the tide takes it** (`reef.js`): built as it was; `STORM_WRECK_LOW` -0.5 and `STORM_WRECK_WAIT` 60 are named.
- **P-REEF-4 The stake with no wreck** (`reef.js`, full game only, after the first throw, once a voyage, `state.story.reefStake`): a
  stake with a white rag in open Reef water; E finds nothing; the next blow raises its wreck beside it; low water takes the wreck, the
  stake stays. L-16 adopted for this; one stake on the water allowed against RULES 24c (nothing solid). Never explained, no clue.
- **P-LANT-1 Keep in sight of a light**: built as it was (nothing new).
- **M-LANT-1 Every light its rhythm** (new `systems/lantern.js`; `lightRhythm`, `rhythmOn`, `RHYTHM_*` in `regions.js`; chart ink in
  `chartstyles.js`): each lit Guild lighthouse flashes its own pattern; once within 45, the chart inks it in dots and dashes.
- **P-LANT-3 The keeper's supper** (`systems/lantern.js`, `SUPPER_*`; interact kind `supper` after `relight`): at dusk a lone Guild
  light's keeper swings his lantern; anchor under it and a basket trades a fish for 20 oil. One Mara line, once, when the basket
  comes down empty.
- **M-DROWN-4 Low-water hours** (`drownedOpen`, `DROWNED_OPEN_TIDE` 0 in `regions.js`; `ui/harbour.js`; the awash pier in
  `regiondecor.js`): a Drowned harbour gives and keeps only below tide 0; above it the pier lies under a film of water and the market
  says "The planks are under water. Nobody comes down."
- **P-DROWN-2 A fish for the pier**: built as it was; with M-DROWN-4 it waits for low water.
- Small hooks: `main.js` (import, `lanternTick` call, a generic `tgt.prompt`), `interact.js` (target, `HEAVE_KINDS`, range),
  `core/state.js` (`rhythm`, `supper` in `STORY_SHAPE`), `world.js` (`lampAt.y`), `story_export.py` (lantern.js in MAIN_PARTS).
- **Open, for the owner:** whether the stake's second look ever feeds Q3 (no clue added); whether the keeper should come out on a
  dead light (now he does not).


## Final check of the merged round (2026-11-18)
- `npm run smoke` on the merged tree, quiet machine: **passed** (264 s). The run before it failed once on "went ashore on the Grey Tooth"
  (the E press did not land); three direct reproductions (fresh, after the log and the pause, after the 60-second full-sail run at speed 11.8)
  all landed, and the rerun passed: read as a timing flake at very low frame rates, worth watching. The earlier "60-game-second sail"
  timeouts were machine load (five agents' browsers), not code. The owner's guide to all of this is `docs/HOIST_GUIDE.txt`.

## The day, where you can find it (2026-11-18, owner: "use both")
- The clock panel shows the weekday ("Sun", dimmed) after the time while the pointer is on it or any menu is open; at sea it stays
  hidden (RULES 16). The Ship's book opens with "Sunday · day 14". Before this the day was only on a harbour's banner, so the
  Sunday race had no tell at sea. `index.html` (#clockday, .dateline), `main.js` (one line by the clock), `logbook.js` (renderBook).
- **Verified** (headless): hidden at sea, shown with the log open, the book's first line reads "Sunday · day 14"; no console errors.
  Smoke: see the commit.

## Playtest fixes (2026-11-18, owner, from the full playtest build)
- **"A sharp change in the sea where I am":** at dawn far out, the calm sea's three facet tones (by how a face meets the sun) flipped
  whole swell faces of the big open-sea swell at once: flat sheets with straight edges and corners where two swells crossed. The tones
  are now read against flat water (a low sun no longer exaggerates them) and dithered across a band (`ocean.js`). The sea's broad
  blends (smooth water by islands, deep and bank patches, glassy lines, Reef white water, oil, the shallows) fade in 16 dithered steps
  instead of 3 or 4 (`seawater.js`, `ocean.js`), so no blend edge reads as a line in rough water.
- **"Perrin: the Crown waters" pointed at Wick's Rock and nothing happened:** a Perrin letter is done by a clue of its region, but its
  pointer went to the nearest landmark in that region's water (Wick's Rock carries no clue). It now goes to the nearest place whose clue
  counts for the region (Customs Pier or the Governor's Fort for the Crown), the water as a fallback (`ui/hud.js goalTarget`).
- **Lanterns and buoys at harbour entrances were too big:** Crown buoy lamps 1.5 to 0.55, buoys about half size; Cays string lanterns
  1.8 to 0.7; Lantern Guild float lamps 2.0 to 0.8 on shorter poles (`regiondecor.js`; STYLE 4).
- **Reef water:** the wide flat white discs round each coral head are now a tight foam collar fading through a pale-aqua ring into the
  sea; the high-tide slick and ring follow the head's size.
- **Verified** (headless): old against new shader on a frozen frame at dawn in open water (the swell's tones blend instead of flipping
  in sheets); the Crown letter's pointer lands on the Customs Pier (155, -580); screenshots of a Reef, Crown, Lantern and Cays entrance.
  **Not verified:** your exact spot (the seed differs), and how it looks at full speed on a real screen.
- **The tide clock** (owner: "use A"): the upright tide gauge beside the clock read as a battery; it is now a small dial like a harbour
  tide clock (up: high water, down: low; the hand goes round once a tide). Checked headless at low, rising, high and falling water.
  The weekday is always shown beside the time (a pad cannot hover).
- **The tide shows on every shore** (owner: "do the wet band"): the sea stays level; as the water goes out a dark wet band shows on
  beaches, rocks and pier pilings from the sea up to where high water reached (0.35 to 1.7 high), with a thin pale wrack line at its
  top; at high water only a damp hem (`psx.js`, `uTide`; ships use `mats.hull`, no band, they float). Checked headless at Tama, low
  against high water. **For later (owner):** the sea itself rising and falling with the tide (about half a unit) is the more real
  version; it needs piers, shores and the shallows re-tuned to a moving water line.
- **House, post, pier and boat lanterns** are about 40% smaller and warm amber instead of white (`world.js`): they read as bright
  squares. Not checked at night on screen.
- **The clock's sign is a weather symbol** (`main.js skySign`, sprites in `pixelui.js`): storm, rain, fog, cloud (day or night), then
  dawn and dusk (the sun on the horizon, gold or red), then sun or moon. Sprites checked on screen.

## 2026-11-18 The end of HOIST: the arrival and what each ending does (owner's decisions, CANON 2026-11-18; branch wt-endings)
- **Arriving at the Table is a ritual.** Within 340 units the six candles on the table light one by one as the ship comes in, the fog
  draws back, the sound thins (`audio.hush` up to 0.75) and Mara stops remarking. Someone sits in the far chair, in the 3D world and in
  the painted card: the first time she is seen. The card text is new (`ARRIVAL`, a draft); the choices are as they were. On going
  ashore the voyage is copied aside (localStorage `pocket-pirates-table-v1`).
- **A drawing lies on the table** (3D and card): a ship going down a hole if the Edge was gone over, else the Edge alone and "what is
  down there? who is there? why is it there?" in a crude red hand.
- **Good Dreams** changes nothing: the voyage goes on where it was, dread and all (it used to set the ship off Tama with dread cleared).
- **She Rises is the true game over.** The Eye's sequence plays to the white and nobody wakes; a still of the lit sea, only the die on
  the sand; then **Begin again** or **Go back to the table**. The title shows the same two. Gone back, Mara says once, quietly, that she
  is afraid it will not come out above nine, and the die shows the same face as before.
- **The Tune Is Kept** opens an errand: "Something left for you", Tama's quay. Docking there, a bundle in old sailcloth, tied with
  fishing line, no note; Mara: "I did say one of us ought to learn." Aboard, at night it plays wherever the ship is (placeholder: the
  Free Cays night guitar, `fc_night`, guitar alone) and the night keeps no dread. It lies against the rail amidships, with a lamp and a small sway
  while it plays (the sound's silent twin).
- **The Unseen Throw**: four minutes of ordinary sailing, then for two and a half the world turns wherever the ship is: no new sails,
  Tama's bell stops, the blank line in the Ship's book is filled "in a small neat hand" with a number, Mara asks where everybody went.
  Then a table stands on the water ahead, a candle lit, someone in the far chair, the near chair pulled out. It stays ahead. Reaching it
  ends the voyage like She Rises.
- **Your Seat** ends in an epilogue: the book, open, once (pages of rows, tallies and little ships, turning faster, nothing readable),
  then the hut from the far chair: a ship with green sails, someone in the doorway, the hut's first words from your side; the newcomer
  is new, bright and anxious. Credits, then the title (Begin again / Go back to the table).
- **The Long Sleep** is unchanged (open: the owner decides).
- **Mara stays a mystery**: Your Seat's line "Across the table Mara sits down, slowly. She does not ask." (it put her in the newcomer's
  chair and read as knowing) is now "Down at the boat, Mara has lit the lamp. She does not call up." A draft like the rest.
- Every new line is a draft for the writer: `docs/WRITER_TODO.txt` 4.5. Not in the demo (RULES 29). Old saves load (new state is
  `story.over`, `story.again`, `story.againSaid`, `story.guitar`, `story.unseen`, all absent by default).
- Open for the owner: whether Your Seat should also offer "Go back to the table" (built: it does, like the other closed endings);
  the guitar's own tune; the number in the Unseen Throw's book line (built: any of 1 to 9, at random); the credits.

## 2026-11-18: Perrin goes strange; asking around; over the Edge (branch wt-letters)

- **Perrin's five letters rewritten as drafts** (CANON 2026-11-18, the writer's B1): dry and a little smug at the Crown, more
  lost each time, half writing to himself by the Reef and the Drowned; never what to find. Mara's lead-in changes with him
  (underlined, dated tomorrow, the ink has run, no greeting and no name). Goal ids and order unchanged (RULES 30).
- **Asking around** (`src/systems/perrin.js`): Mara's stuck hint now says to tie up at a harbour in the letter's waters and ask
  around. The first dock there while the letter is open, someone on the pier names the nearest place holding that region's clue
  with a bearing, and it goes on the chart as a rumour (red ring, the log's Rumours); it comes off when the letter is done. Once
  a letter (`state.story.letterAsk`). Full game only.
- **Over the Edge** (C1): going over the lip now ends in the white and you wake off Tama as after the waking (`abyss.wake('edge')`);
  Mara says one thing, once (`state.story.edgeWoke`), and never again. `state.story.edgeWay` kept for the Table's drawing.
- **Beating out** (C2): checked: the Edge fades into the mist and is never met again that voyage; the waking clock holds while
  it runs.
- All new lines are drafts: `docs/WRITER_TODO.txt` 4.6.
- Verified headless: each letter's text, lead-in and hint; the rumour in each region names the right place (Governor's Fort,
  Glass Lagoon, the Halved Isle, the Ribs, the Sunken Street), once, not in another region's harbour; a real dock at a Reef
  harbour gives it and marks the chart; the mark clears when the letter is done; over the lip wakes you at Tama with Mara's
  line once; beating out does not bring the Edge back with the dread held at full. Not verified: feel, timing on a real
  machine, smoke (run after the merge).
- Open: the writer's words for every line above; whether "Marked on your chart." stays.
- **Your Seat's last look** (owner, 2026-11-18): after the newcomer's lines, the view rises over the Table's island and circles it while
  the world runs faster and faster (game time up to 30x over 30 s: a night and a day go by in about 20 s, boats cross), then Mara says
  "Captain, I think it is time to leave." (draft) and the credits roll. Nothing else Mara would say is let through during it
  (`Mate.only`). `systems/endgame.js` startPan/seatPanTick; `main.js` scales the simulation step by `rt.seatPan.speed`.
  Checked headless end to end: the speed ramp, the day passing, the one line, the credits; the view itself was not looked at on a voyage
  that truly reached the Table (the test voyage sat in fog).

# Progress entry (to land in docs/PROGRESS.md): the writer's second answers built (2026-11-18)

Spec: `docs/CANON.md` 2026-11-18, "Writer's answers, second batch". Systems: `docs/DESIGN.md` (the keeper's supper; the clue places
stand in their own water; the greeter after a throw; the abyss list). Every new line is a draft: `docs/WRITER_TODO.txt` 4.7.

## What landed
- **C4 the keeper on a dead light** (`systems/lantern.js`): at dusk he stands on a dead light's gallery too, dark, no lantern, not
  waving or following the ship. E calls up; he looks at the dark lamp and nothing comes down. Relighting (night) works as before.
  The keeper's prompt is now "[E] Call up to the keeper" (owner).
- **D3 the clue places move** (`landmarks.js`, `world.js`, `core/state.js`): the Drowned Bell into Tama's sector; the Ribs, the Name
  Wall and the Throwers' Wreck into the Reef wedge; the Sunken Street out to the Drowned. `clueLint` reports no region warnings on
  32 seeds. The world is rolled as before, so the hut and villages do not move (checked on 121 seeds, seed 1337 included). Old saves:
  the chart follows the moved places. Three old salts' lines elsewhere say offhand that a place was not always called that.
- **D2** no line fixes the Gull's crew: Mara's "We only have nine" became "Eleven answered at roll call this morning. I did not call it."
- **E1** "the Eye" shows only at the very bottom (`EYE_K`, abyss k 0.9): the HUD's THE EYE and the chart's The Eye are kept out above
  it; THE EYE OPENS. is the waking itself. `story_export.py` lets exactly these three through (RULES 6 exception) and still checks the rest.
- **E2** the stock lies and Mara's stock lines rewritten in the game's own flat voice; the chart's large TURN BACK is now STILL HERE.
- **E3** broken text at full dread varies per line: blocks, dropped letters, a repeated word, cut mid-word, sometimes two at once;
  about half of Mara's full-dread lines break as she says them.
- **E5** the natural-twenty line is cut.
- **E6** greeters after a later throw speak about one time in three, never two within three days; after a low throw the sea or the
  weather comes first, the throw only aside.

## Open (the owner's)
- After a throw of one the greeter still says only "One."; the mid, ten, high and twenty greeters still open with the number.
- The dev pause menu's effect list still says "Leviathan & the Eye" (a test tool; the export flags it, as before).
- The bell's count (D1) and the hut's gold wording (E4) are for later (CANON).

# Progress entry (to land in docs/PROGRESS.md): the lore bible adopted (2026-11-18)

Owner: "run through lore bible and add the other lore proposals. In case any lore changes too much in the game, write it down and
don't stop before it's over." Every proposal L-01 to L-42 of `docs/proposals/LORE_BIBLE.md` is in (L-16 was already), each in the form
the game can carry; how each went in is marked at its row in the bible's section 1. Decision row: `docs/CANON.md` 2026-11-18, "Lore
adopted from the lore bible". Systems: `docs/DESIGN.md`, "Regional customs".

## What landed
- **`src/customs.js`** (new, gameplay): 34 docking lines by region and moment, each once a voyage (`customLine`, from `systems/interact.js`);
  ON THE QUAY on the harbourmaster's board, one sight a day per harbour from the region's pool, the old hitch once in each region, the
  Drowned's chalk tally of what they really kept, a SHORT DICE sign and the chalk wall washed on market day (`sightsAt`, from
  `ui/harbour.js`); Mara once per region, silent past a dread threshold (`maraAt`, L-34); small one-off customs (the keeper's log at the
  first light relit, the Brotherhood's debt on the bounty, after the hut "a candle" on a low haggle roll and a twenty on a hired hand's oar,
  the customs slip kept in the log).
- **`src/customprops.js`** (new): a fire on a sand spit by each Free Cays harbour, lit on still nights only (L-14, L-15); a tide pole with
  keepers' rings and the weed line above them by each Drowned harbour (L-23). Harbours only, one each; nothing on the open sea.
- **The paper** (`newspaper.js`): five items (a clerk retires, Reckoning Day (full), the figurehead, the tide pole (full), the knot
  contest (full)), two notices (the Guild counts lights; a Crown clerk's line is closed (full)), the press line (L-12); the blue-boats
  face once a voyage (L-40 C).
- **Bottles** (`lore.js`): three notes (gulls carry the news, who came first, a bell where none hangs).
- **Places** (`places.js`): a second visit to Teo or Ilse hears, once, that the other began it (L-38 C).
- **Corvo** (`harbourlife.js`): his wall is washed on market day (L-33).
- **`main.js`** (2 lines and an import): the customs slip in the log; Mara's market-day and lantern-night remarks stop past dread 0.45.
- **Drafts:** 67 new CUST lines, 2 PLC, 1 HLF, 7 NEWS, 3 bottle notes (LORE-0093 to 0095) and 5 headlines, all listed for the writer in
  `docs/WRITER_TODO.txt` 4.8 with "yours:" slots.

## Picks for the options (L-35 to L-42)
The bible recommends only against L-36 C; elsewhere the option that closes off least and contradicts no 2026-11-18 decision was taken.
- L-35 **C** (Perrin's port left unfixed), L-36 **A** (R. an initial only), L-37 **C** (the drowned streets undefined),
  L-38 **C** (Teo and Ilse each say the other began), L-39 **A** (Lune's song unrelated to the tune), L-40 **C** (the blue line said
  once), L-41 **B** (the doc-only ship names kept in reserve), L-42 no reading (the bell count is the owner's, CANON 2026-11-18 "for later").

## Lore that changed a lot
None of these contradicts a dated decision; each went in in its gentlest form, and is listed so the owner can cut it.
- **L-14 Fires for the players**: a new visible thing in every Cays harbour tied to the Two Players. Gentle form: a courtesy only, it
  changes no number; it goes out on a storm night like the music; the fire-sitter's line says "Everyone keeps something", never what for.
- **L-26 A place laid nearest the sea, in every region**: turns the innkeeper's one fragment into a sea-wide custom, and in the Drowned
  the place has "already been eaten from". Gentle form: seen only, never used, nobody says for whom.
- **L-25 The old hitch, once in each region**: ties the earlier sailors' knot (CANON 2026-11-12) across the whole sea. Gentle form: it is
  only ever "an old hitch"; nobody connects it to anyone; full game only.
- **L-10 The Crown finds Tama's bell too soft to count by**: a second region notices that home is different (question 5). Gentle form: a
  townsman's scorn only; no clue row, so question 5's level is unchanged (the C-06 gap stays the owner's).
- **L-28 "A candle" for a low throw, L-31 lucky twenties**: harbourfolk speak of the throws as a common thing. Gentle form: after the
  first throw only, once each, never about the hut itself.
- **L-38 Teo and Ilse each say the other began**: new words for the Two Players. Gentle form: about who began years ago, never about
  who starts each night (he starts, she finishes, CANON 2026-11-12, unchanged); neither line says "she".
- **L-34 Mara's silences**: changes how Mara behaves (her regional remarks and her market-day remarks stop as the dread rises). Gentle
  form: silence only, no new dark line.
- **Changed lines** (new IDs, the old retired): Corvo's after-line (HLF), the Brotherhood's bounty toast (MAIN).

## Verified
`npx vite build`; `python3 scripts/story_export.py`: no new banned-word line (1 and 5 short strings, as before). Headless (Chromium,
module imports on the dev server): every region's lines, sights and Mara remarks come up in the full build; in the demo none of the
full-game or after-the-hut lines, sights, paper items or Mara remarks appear; the new paper items and bottle notes appear; no docking line
or sight contains she, her or hut; the twenty sights appear only after a throw. Velto's board shows ON THE QUAY with no console error.
**Not verified:** the two props were not looked at in a running game (no Cays or Drowned harbour was sailed to); smoke was not run;
feel and pacing (how often a custom line wins over the greeters) not judged.

## Open
- Whether any of these should become a clue row (L-10 for question 5 above all) is the owner's (RULES 32).
- The writer's pass over 4.8.

# The Dev Studio (2026-11-18)
The owner asked for a dev version to go through everything back and forth: pick scenes, missions, change weather and time, add money,
go to the endings and back. `src/ui/devstudio.js`, F10 or the DEV tab on the left edge; dev builds only (`?dev=1`, the dev single file),
never the demo or the playtest build. Sections and keys: `docs/DESIGN.md`, "Dev Studio".

## What landed
- The panel (the mixer's pixel styling): a live readout; money and goods; time, tide, weather, dread and night; the 21 goals back and
  forth, side goals, the fog wall, the first throw; teleports (Tama, the hut, every hand-made place, one harbour per region, a Lantern
  keeper rock, the Reef stake); clues seen or not, question levels, threads woken; every scene, the six endings and what they leave
  behind; five snapshot slots, a sandbox for loaded snapshots, a fresh voyage.
- Small hooks, no duplicated logic: `saveData(raw)` (main.js), `leaveEdge` (systems/edge.js), `startSeat(credits, from)` and
  `endgameReset` (systems/endgame.js; Your Seat's page timers now stop when a newer start or a reset comes), `SAVE_KEY` /
  `DEV_LIVE_KEY` / `session.sandbox` (core/config.js). main.js: one import and one call.
- Scenes copy the voyage aside and pause the autosave; Undo restores it in place. No story beat or player text changed.

## Verified
`npx vite build`; headless (dev server, `?dev=1`): F10 opens it, gold, an upgrade, the hold, the hour, low and rising tide, storm and auto
weather, goals 9 and 16 and back, teleports to Tama, the Drowned Bell and the Reef harbour, the harbour list (all five regions and a keeper
rock); She Rises card and game over, then Undo (no ending, no closed voyage, the book's note gone); the Edge started and left; a
snapshot saved, loaded into the sandbox (gold as saved, real save not written); every other scene started and undone with no console
error. `window.__BUILD` demo and full: no panel, F10 does nothing; dev build without `?dev`: panel works. `npm run smoke` passed (275 s).
`pocket-pirates-dev.html` rebuilt (23.5 MB) and opened from file:// with the panel. **Not verified:** feel; the Sunday race actually
lining up at 14:00; a full playthrough of Your Seat's last look into the credits; pad navigation (not built: mouse and keyboard only).

## Open
- Not reversible in place: the Table's arrival copy (`pocket-pirates-table-v1`) is shared with the real game; chart entries and toasts
  from teleporting through places (they are restored only by Undo or a snapshot); a loaded snapshot of another seed needs the reload it gets.

# Endings, the Edge, the race and the Eye: the owner's second round (2026-11-18)
The owner looked at the endings and set pieces and asked for: Your Seat's last look at the keeper's place, not spinning; a softer,
smoother Edge with taller, unseen-footed things; a race that waits, stops you and says GO, faster boats that do not hit the isle, a
plain finish line; an Eye that is part of the sky; the Edge's three questions said, not shown; the Table card's layout when Mara tries.

## What landed
- **Your Seat** (`systems/endgame.js` `startPan`, `world.js` `hutSpot`): a still view beside the hut's door, the eaves in the corner,
  looking out to sea; boats cross and come in and out; the weather turns through six moods; time up to x30; Mara, then the credits.
- **The Table** (`table.js` `EDGE_ASK`, `cavescene.js` `tableDrawing`, main.js `openTable`): the drawing is the Edge alone, no letters;
  Mara reads the three questions out once on arriving. **The card** (`index.html` `#card.art`, `tabletop.js`): the "Go on" button was
  pinned to a grid column the art card does not have, so the browser made one and squeezed the text into a sliver; fixed. An outcome now
  replaces the card's text and choices under the art (`.out`); the art card scales with the window height; a second layout, art left and
  words right, is behind `?cardlayout=side` (RULES 35: the owner picks, the other is deleted).
- **The Edge** (`systems/edge.js`, `edgeworld.js`): pull softened (DESIGN), slower to come up, the wind slanting over the lip; the lip a
  smooth 22-band curve with thin threads and fine spray (the big falling blocks are gone); a curved wall of dark with no ends; the things
  in the dark 2.6 to 3.4 times bigger, further out, and black from the foot up.
- **The Sunday race** (`systems/race.js`, `regions.js`, `ui/hud.js`, `interact.js`): Mara says they are waiting, the slip points at the
  line, the ship anchors at the line, 3 2 1 GO, a buoyed line with a chequered pin; faster boats; a mark on the isle's other side and a
  keep-off steer so nobody cuts back across it; finishing is crossing the line; Mara says the place.
- **The Eye** (`abyss.js`): coloured from the sky each frame, half see-through, 1350 out behind the horizon, bands of sky across it.

## Verified
Headless, dev server (Chromium, swiftshader; about a tenth of real speed, so no feel or timing judged): the Table card at 960x540 in
both layouts, with Mara's outcome (no sliver); every ending still re-rendered (the questions gone from the drawing); the race on a Sunday
at 14:12: Mara's call, the slip row, the ship stopping at the line, 2 and GO on screen, the flag down, all four boats round the isle's far
side (closest about 13 off its shore) and over the line, the line visible from behind; the Edge from 160 and 30 out and from above (tall
hooded one, foot lost, no wall ends); the Eye by day and by night at 7 s into its sequence; Your Seat's last look at 4, 6, 16, 22, 28 and
36 s (view fixed, 3 to 9 boats, dusk, storm, clear, fog, overcast). **Not verified:** how hard the Edge's pull feels (the owner's hands);
whether a stock ship really escapes; the race against a player who sails it; the Eye in motion; sound.

## Open
- Pick the Table card's layout: stack (default) or side (`?cardlayout=side`); the other is deleted.
- Mara's race lines and `EDGE_ASK` are drafts for the writer.
- **End-card proposals for the next phase** (owner 2026-11-18: rebuild the ending pixel art with the codixel skill, from the game's look):
  the skill is in `.claude/skills/codixel`; six proposals (Long Sleep, Good Dreams, She Rises, Tune Is Kept, Unseen Throw, Your Seat) in the
  game's own ramps are drawn by `docs/proposals/endcards/make.cjs`. Previews only: nothing in the game changed; the chosen ones are
  ported into `cavescene.js` once the owner picks.
- **Fix (2026-11-18):** the guitar on deck (The Tune Is Kept) and the table standing on the water (The Unseen Throw) used three.js
  Lambert materials, which need scene lights; the game lights everything through its own shader, so both drew as flat black. They are now
  built like every prop (Builder, `mats.props`); the lamp, the pool of light and the candle flame stay unlit glows. Found while rendering
  the ending cards from in-game shots. (The regatta's line floats had the same fault and were already flat colours.)

# The ending cards in the game (2026-11-18)
The owner: "the endings have the end cards and then just a short ending description; for Good Dreams the boat is exactly in the game
position of the card, then it turns from pixel art into the game and play goes on from that point."

## What landed
- `src/endcards.js`: on choosing an ending the game frames that ending's scene at the real Table (Long Sleep at first light with the sea
  calm; She Rises at night; the Tune at night, calm, the game's guitar leant on your chair; the Unseen Throw from down the sand; Your Seat
  over the table, the far chair empty), waits ten frames, takes the frame and turns it into pixel art in the browser. No image files.
  The painted still shows for that moment and stays as the fallback (the demo, no Table near).
- The ending screen: the card, the title, one short line (`ENDINGS` in table.js: six one-line drafts for the writer; the longer drafts
  are gone).
- Good Dreams: the card is the live view with the Gull at anchor off the Table, sails in, the follow camera behind her. Keep sailing lays
  the card over the whole screen, then takes the live view again at 480, 720 and 1080 wide and fades into the game; nothing moved, so play
  goes on from there. Mara's line (if any) comes after.

## Verified
Headless (dev server; a tenth of real speed): all six cards made at the Table with no console error and shown with their line; the Long
Sleep at dawn and calm, the night cards lifted so the table, the chairs and the figure read; the guitar stands by your chair; Good Dreams'
card, the hand-back mid-way and the game after it with the Gull in the same place and the HUD back. **Not verified:** how the hand-back
feels at full speed; a Table approached in real play (the cards were made after a teleport); sound.

## Open
- The six short lines are drafts.
- The game-over screens (She Rises after the Eye, the Unseen Throw's table on the water, Your Seat's newcomer) still use the painted stills.

# The ending cards, painted (2026-11-18, later)
The owner, on the live-made cards: "more like the Good Dreams ones, more detailed and coloured, not grey and bland; low quality image files
are fine." The cards are now painted: `tools/endcards/paint.cjs` (codixel) builds all six from the same parts as the Good Dreams
pictures (dithered skies, the moon or the sun and its road, the swell, far lights, glows, reflections) and the game's own models (the
Merry Gull from three angles and the guitar, rendered in the game and cut out: `tools/endcards/refs/`); the Table, its chairs, candles,
book, die and the one in the far chair are drawn in code in the game's colours. They ship as six 320x180 PNGs in `src/endcards_data.js`
(about 49 KB; RULES 24 has this one exception). The live render-and-pixelate cards are gone; `pixelate` stays for Good Dreams' hand-back.
- Long Sleep: first light, the sun's road, the Gull lit warm off shore, the candles out, the old woman asleep over the book.
- Good Dreams: version A (at anchor), as chosen.
- She Rises: the sea lit magenta from below, a shape under it with an opening, the table small on the sand, the Gull dark.
- The Tune Is Kept: the milky way, two lights far off, the guitar against your chair, the Gull under sail with her lamp.
- The Unseen Throw: a grey-violet mist, the table far up the sand with one candle and someone in the far chair, footprints, the Gull waiting.
- Your Seat: inside, her book open under your hand, the candle, the door on the evening, a green-sailed ship, someone in the door.
- Good Dreams' hand-back: the Gull is set side on at anchor off the Table at night with the camera at the card's angle and scale; the
  first two steps draw the live view in the card's own palette, then finer, then the game; the camera eases back behind her over 3 s.

## Verified
Headless: every ending screen shows its card and line; Good Dreams' four stages (card, card-coloured live view, finer, the game) with the
Gull in the same place and pose as on the card. **Not verified:** the hand-back at full speed. **Open:** at the Table the deep water's dread
greys the live world, so after Good Dreams' blue card the game is darker (canon: Good Dreams goes on as it was); the owner may want the
dread there eased for a while after it.
- **Cards, second pass (same day, owner's references):** the Table is now drawn after the owner's reference pictures: a long farmhouse
  table seen at an angle, a whitewashed plank top worn to grey wood (colours measured off the reference), a deep apron, four square chipped
  legs, slatted chairs at the ends, the one in the far chair seated and bent to the book (the old woman asleep on her arm in the Long Sleep).
  The guitar in the Tune is drawn after the reference's dreadnought (tan top darker to the edge, the dark side, a ringed soundhole, a low
  bridge, a dark neck, pegs), leaning on your chair. Your Seat follows the owner's interior reference inside the round hut: curved log
  walls, the thatch's beams overhead, bone charms on strings, a small window glowing purple with torn grey curtains, the door open on the
  night sea (a ship's light, someone coming up the boards), her book open on the table under the candle, a closed red book, the die.


## 2026-11-19: discovery without hand-holding (owner's answers to the architecture audit)
- **T2, hearing of the hut** (`src/systems/hutword.js`): once the `bottles` goal is reached the way to the hut can come from a pier
  voice at any harbour but Tama (certain during "Ask around", 35% a dock before), a bottle (after the bottles goal) or a passenger (12% of
  their lines). First source wins; `state.story.hutHeard` keeps which. `revealHut` no longer re-arms Mara's chart line if it already fired.
  Lines are drafts (WRITER_TODO 4.9). T1 (chapter fog) and T3 (services by goal) unchanged, as the owner asked.
- **T5, no dot from the game** (`ui/hud.js`): `trackTarget` returns only the captain's own active pin; `goalTarget` is gone, a goal's slip
  names its place (`goalWhere`) and has a way line only for the captain's pin. The regatta and the guitar rows name the place, no way.
  Orders lists errands without a bearing; the chart's errand flag shows only at a harbour already found; the chart's side panel says
  "click the chart to pin". A pin dropped on a rumour or a known island takes its name.
- **Item 5, rumours pinned to the HUD** (`logbook.js` Rumours): a Pin button makes the rumour the active pin; the HUD shows its name,
  way and distance, and the wind ring's dot follows it.
- **Item 1, pencil means noticed; K6, "not now" signs; item 6, the wall's ink** (`chartstyles.js`): a pencil tick at every hand-made
  place gone ashore on (`story.lm`); a pencil sign (low water, high water, a crescent for night) at a place that turned the captain away
  (`story.notyet`, set by `places.visit` from each place's `when`) until it is seen; the fog wall drawn as a dotted slate line with
  outward ticks, only along painted water.
- **Item 3, the Ship's book by water** (`logbook.js`): every note is stamped with the water it was taken down in (`stampNotes`, once a
  frame); Letters and bottles are grouped under the water's name, newest water first, all notes shown; old notes go under "Earlier".
- **The Halved Isle by light** (`src/systems/leadlight.js`, trial `?leadlight=1`, full game only): the nearest Guild light within 520 of
  the isle is the leader; at night its beam lies still across the water into the fog bank. In the bank, at night, with the leader lit
  and its rhythm on the chart, a ship within 0.06 rad of the leader's line keeps the helm (fog 0.7 instead of 1); otherwise the fog takes
  the helm as before. Without the rhythm the beam stops at the white inside the bank, so the rule is seen.
- **Verified** (headless, swiftshader): the build; `npm run smoke`; seed 1's leader is Port Galia (about 370 from the isle). On the line
  with the rhythm at night: not lost. Without the rhythm, 30 units off the line, or by day: lost. Screenshots of the beam from outside and
  from inside the bank, the book by water, the chart's pencil tick, the HUD with a pinned rumour. T2's three sources each set `hutKnown`;
  Tama's pier never does. **Not verified:** feel, how the beam reads at real speed, whether a new player finds the line (owner playtest),
  and how the HUD reads with no dot in the first fifteen minutes.
- **Open, proposals first:** T4 (two harder ways past each upgrade gate), T6 (after Perrin's letters), T7 (the questions that cannot reach
  level 3), K5 (events, riddles, letters and remnants that build the picture), T8 (the words at the end).

- **The regatta and the guitar by finding** (owner, same day): `raceTarget` and `guitarTarget` are gone and the HUD has no rows for them.
  At the regatta's line the prompt is `[E] Race` (`raceHere`/`joinRace` in `systems/race.js`, before hails in `getInteract`); E starts the
  count as the automatic stop used to. After the start, `[E] Race (they have started)` joins late until the first boat is in.

## 2026-11-19 (later): land ho for harbours, other ways through, asking around, R.'s letters, the lore file
- **Land ho** (`main.js` discover): a harbour charted for the first time (not Tama, not inside a menu) shows the old `#landho` card with
  LAND HO and its name; other islands keep the quiet "Charted" toast.
- **T4** (`src/systems/passes.js`): four ways through the 1650 wall (light, tune, slick, lamp) and two barrier ways (Glass Lagoon at
  high water under oars, the Ribs in the lull under oars); `seaGate` lets the ship through while a way holds and sets
  `state.story.crossed` once it is 60 past, which opens both the S3 and S4 checks in `strataGate`. Still beams for up to three Guild
  lights 40 to 260 inside the wall (`isl.lead`, world.js); slick strips at four seeded angles, shown near the bottom of the tide, and
  3 hull every 2.5 s in a slick's place at the wrong hour; five tune gaps, and lost in the wall at night the pennant and stems lean to
  the nearest (`rt.tuneGap`, fogLost); a ring of white water at the Ribs that runs high through a 25 s set and lies down for 9 s.
  Pilots' sayings, once each, 30% of docks near the way. The Halved Isle's leading light is kept (the `?leadlight` flag is gone).
  The Shoals/Belt/Dim walls (450, 800, 1550) need nothing: after the throw the wall is never closer than 1650 and the Shoals and Belt
  checks open by distance sailed. Not built: the transit lines, the home boat, the current and the convoy (they have no wall to open).
- **T6** (`systems/perrin.js` placeRumour): after the first throw, 40% of docks name an unvisited clue place in the harbour's own
  water, once per place, as a rumour (keyed by the place's island, so charting it marks it found). Mara's last-goal line fixed.
- **T7** (`clues.js` CL-RL-*, `systems/rletters.js`): R.'s four letters, 35% of bottles in their water after the throw, any order;
  the letter is the note and the clue at once. Q5 reaches 2 without a thread, Q1, Q2 and Q7 reach 3 without one.
- **docs/LORE_TO_WRITE.txt**: every open piece of lore in one file, with context and what is needed.
- **Verified** (headless): build; smoke; slick on (passes) and beside it or at high water (lost); tune gap at night with the tune known
  (passes), without it or by day (lost); a relit still light with its rhythm (passes), without the rhythm (lost); through on the
  light, `crossed` set and the wall moves to 1950; Lagoon only at high water under oars; the Ribs' lull comes and goes.
  **Not verified:** the lamp-out way (needs the lamp's dark held in a live run), how the still beams read at the wall from astern,
  the land-ho card on screen, any feel. The slicks and the Ribs' ring use flat unlit materials, like the race buoys: design should look.

## 2026-11-19 (evening): the sea chest, lost sailors on the water, the cards off, the Lagoon's transit, the Ribs' pilot
- **Sea chest** (`src/chest.js`, `logbook.js` renderChest, the fourth bookmark, digit 4): `state.story.chest` [{id, day, w}]. Finds: the
  Kestrel's lamp (with the Kestrel), the lead line (first time ashore at the Ribs), the figurehead (a later gift visit to the Ribs),
  the shutter (the first jar from a Guild keeper's basket), patched sailcloth (Teo's or Ilse's second line), the clapper (25% of
  catches within 160 of the Drowned Bell after the first throw), the cup (a later visit to the Cup). Uses: the lead line holds the
  ship off a slick's shoal (no damage); the shutter doubles how fast the eyes come up with the lamp out (farlights and the lamp way).
  Found cosmetics: `found` on `customize.js` entries (sail 'patched', figure 'sandmaid' built in `ship.js`), shown in the shipyard
  only once in the chest, free. Remnants: "Offer it at <harbour>" when docked; the cup is refused.
- **Choice cards off** (`ui/encounters.js` CARDS_ON = false; the deck stays in `tabletop.js`). **Lost sailors** (`lostsailors.js`,
  `sighting.js`): spawned as before in deep dread; no E; within 30 the line and the clue, past 70 the after line; the wreck keeps 70
  from the ship for two minutes.
- **T4 b** (`systems/passes.js`): the Glass Lagoon's transit: the rolled rocky or volcano isle nearest 360 from the lagoon, a white
  cap on its highest point, and a white-capped knuckle on the reef ring on the far side; within 0.03 rad of the line from the peak
  through the rock the reef lets the ship in at any tide under sail. The Ribs' pilot: once a day by daylight near the Ribs a Reef
  canoe comes in, holds at 64 for the lull, rows in to 30, waits, and rows out on a later lull; within 22 of her while she goes in or
  out the breakers let the ship through. Once in by any way, the ship may lie inside until it leaves. Two more sayings.
- **The slick's sign** (`chartstyles.js`): where the shoal first bit, the low-water pencil sign (`state.story.slickHit`).
- **Verified** (headless): build; smoke; the chest bookmark absent with nothing in it and present after; the chest page; the transit
  passes on its line and not 25 off it at low tide under sail; the Ribs' canoe comes and goes in; a lost rowboat met by sailing
  close (clue set) with no E prompt. Screenshots of the chest and the capped reef rock. **Not verified:** the figurehead and sails on
  the ship, selling at a harbour, the clapper's catch, the cap on the far peak seen from the transit, feel.

## 2026-11-19 (night): the sea's small events, the lore connections
- **Sea events** (`src/systems/seaevents.js`): `tabletopTick` spawns `eventCard(drawEvent())` on the old card timer; `sighting.js` calls
  `onEvent` each frame and `near` offers E only for chest, dinghy and buoy (`actEvent` in interact.js). Chest: E, and above speed 2.5 it
  hurts 6 and sinks; dinghy: E buys a rumour for 12; buoy: rings (the `bell` cue) within 45, E takes 8 to 19 gold once; castaway within
  16 signs on; stowaway within 14 gives 15; rowboat keeps 30 off for a minute, and lying still within 12 gives the speed buff; shoal
  within 25 makes bites come at 0.15 of the wait; glass patch (dread 0.4 up) slows the ship and six seconds still gives the `shell`
  remnant. The card modal is no longer reached from the sea; `tabletop.js` CARDS stay for now.
- **Lore connections** (adopted): the archive's `second` visit line; seven customs lines (`g: 'full'`, after the hut); two passenger
  lines; `rletters.js` fades R.'s signature (- R., - R, R, none) and `rGreeting` (two harbourmasters, once each, 30% of docks after a
  letter); the `slips` remnant (Wick's Rock, a later visit after the hut); six white notches on the Drowned tide pole above the weed.
- **Verified** (headless): build; smoke; chest hauled slow (+22), buoy coin (+8), castaway aboard, stowaway (+15), shoal line, dinghy
  refused at 5 gold with E prompts only on the three; R.'s four signatures and both harbourmasters. **Not verified:** the rowboat's
  company, the glass patch, the tide pole notches on screen, how the lines read in play.

## 2026-11-19 (late): after the endings playtest
- A Sonnet playtest drove all six endings (state set by hand, the Table's real choices and ending code; screenshots in the session's
  scratchpad). All six run with no console errors; untested: the guitar at Tama, the Unseen Throw's last scene, Your Seat's credits,
  "Go back to the table" after She Rises.
- `bookWeight` (`table.js`): `Math.sign(w) * Math.round(|w| / 2)`, so one low throw weighs one as one high throw lifts one; `|| 0` keeps
  no negative zero. The Table's card always shows Sail on, and Sail on is the Unseen Throw (`openTable` sets `rt.cardNext`).
- Open: the ending buttons sit below the fold in a short window (640x400): four ways to fix it put to the owner.
- **No keys at the Table** (`main.js`: `rt.tableCard`, set in `openTable`, cleared in `closeModal`; the keydown handler returns first).
  Checked: Escape, E, 1, Enter, Space and P change nothing; after a throw E does not go on; only clicking does. "Go on [E]" reads "Go on".
- **The ending's buttons pinned** (`index.html` #ending): the buttons are sticky at the bottom; the picture shrinks to leave 250 px for
  the title, the line and the buttons; under 560 px tall the title is 32 px. Checked at 640x400 (screenshot): all of it fits.

## 2026-11-19 (late): the Table, the die, Your Seat, Good Dreams, the Guild towers
- **The Table** (`landmarks.js` case 'table'): at the island's centre; four table legs and four legs on each chair, each to its own
  ground (`at(x, z)`); the far one sits on the far chair's ground. Screenshot checked.
- **A d20** (`D20` pattern, `die20` in `cavescene.js` and `tools/endcards/paint.cjs`; cards repainted with `node tools/endcards/paint.cjs`).
- **Your Seat**: the newcomer shows `cardFor('sit')`; `PAN` shortened (END 30, Mara at 22) and the camera eases back 26 and up 22 over
  the whole look (`seatPanTick`); skies without fog or storm. Screenshots at t 0 and 18.
- **Good Dreams** (`endcards.js` dreamsSetup): time 0.775 instead of 0.9. Screenshot: the Gull and the sea readable.
- **The Guild's towers** (`regiondecor.js` `guildTower`, trial `?guildtower=a|b|c|d`, default the old column): the bastion light, the keep
  light, the sea-wall light, the martello light. Screenshots for the owner; the losers go once one is chosen.
- **Good Dreams keeps the sea bright** (`main.js` dread target: 0 while `story.ending.id === 'dreams'`). Checked: at (1300, -1800) dread
  0.93 before, 0.00 after.
- **The Guild's tower, A without its drum** (`regiondecor.js`, `?guildtower=a1|a2|a3`): a1 banded with a crenellated parapet, a2 tapering
  bands with a corbelled battlement and a square lamp turret, a3 slim with arrow slits and a corbelled side turret. B, C, D deleted;
  plain stone texture (the house wall tile drew window frames on the shafts). Screenshots for the owner.
- **The towers, all three, spaced** (`regiondecor.js` towerHere: a candidate isle carries one only if no higher-ranked candidate stands
  within TOWER_GAP 420; `world.js` passes a cell lookup in `h.desc`). Seed 1: 19 Lantern isles, 3 towers, nearest two 976 apart. The
  `?guildtower` trial and the old column are deleted.
- **The hull under the water** (owner's report). Measured: in a storm swell (wave 2.2) the bow and stern were never more than 0.28 under
  the water the physics reads, and the drawn sea is the same formula, clock and island list (the mesh can only sit lower between its
  vertices). Not reproduced. Two safeguards added: `float.js` tips, then lifts, the hull until neither end is more than 0.45 under the
  water at it and the low side the same; `ui/camera.js` lifts the lens over a crest between it and the deck (five points on the line
  of sight). Neither changed the numbers in the tests (no crest hid the deck in 540 storm frames before or after). Open: when it happens.

## 2026-11-19 (night): visual QA pass
- See `docs/VISUAL_QA_2026-11-19.md`. Fixed: nights in rain and fog no longer brighter than clear (`weather.js`), the sea's rim and the sky
  below the horizon meet in the fog colour (`ocean.js`, `sky.js`), the Drowned belt's white water softened and lit (`systems/drowned.js`),
  the wake's bow-tie (`wake.js`). Harness in `tools/visualqa/` (test tooling only). Each fix re-captured before/after.

## 2026-11-20: owner's playtest notes
- Orders shows each delivery's and passenger's direction again (a direction word, no distance) (`logbook.js`).
- Stars are depth-tested (they were drawn over the ship) and the night's stars fade out before sunrise (`sky.js`); the dread's daylight
  stars are unchanged.
- The hut's island: its dark water fades smoothly (was five hard bands, `ocean.js` uMurk); the old flat murk sheet that the swell cut
  through is no longer drawn for it (`world.js`). Screenshots before/after.

## 2026-11-23: the diving bell and the ship's boat, designed
- `docs/proposals/DIVE_AND_BOAT.md` (upgrade tables, how each plays, what it opens, a storyboard, owner questions) and pictures in
  `docs/proposals/gear/`. Models in `src/gear.js`, on the Gull behind `?gear=1` (a davit and the bell at the starboard quarter, the
  boat towed astern); nothing plays yet. The dive view is a pixel mock-up, not in the game.

## The diving bell and the ship's boat, played (2026-11-23)
- **Bought at any harbour's shipwright** (a second row of cards under the upgrades, "For going down and in"): the bell in three levels
  (salvage, deep with a pump, lamp), the boat in two (the boat, the boat with a lantern). Aboard, the bell costs 4% speed and the boat 6%;
  "Leave it here" puts it on that quay, and only that harbour gives it back ("Take it aboard"). Shown on the Gull when aboard (the davit
  and bell, the boat towed astern). Full game only.
- **Six bell-or-boat sites, one per region** (`SITES` in `src/systems/gearplay.js`, clues `CL-G-*` in `src/clues.js`, `gear: true`):
  home, under the Drowned Bell (bell 1); the Reef, the Marigold's hold (bell 2); the Drowned, behind the blue door (bell 3); the Free
  Cays, the stair inside Glass Lagoon (boat 1); the Crown, the water gate under the Governor's Fort (boat 1); the Lantern, the cave under
  the Oil Press (boat 2). Each is seen in the world (a ring of bubbles; a mooring post); without the gear, E looks and says what would do.
  Three new remnants for the sea chest (a lamp glass, a ground die, a ledger key).
- **A region is read only through its site's clue** (RULES 32a): `regionSeen` / `regionsSeen` now need it, so the sea past 1950 (three
  regions) and each of Perrin's five letters wait for it. The letters' pier rumour now names the site's place and says plainly whether a
  bell or a small boat is wanted; each letter has a third hint from Mara pointing at the shipwrights.
- **The dive** is its own screen: a painted 320x180 view out of the port (a street, a hold, a dark row of doors under the lamp), panned
  with left and right; the rope on the left is the air (40 s, longer with each level); E on the glint looks closer and finds; E again,
  or the air out, brings it up.
- **The boat**: E near a boat site (or outside the Glass Lagoon's reef or the Ribs' breakers) puts it in the water; you row it, the
  Gull waits at anchor (a copy of her, the save keeps her position). The reef and the breakers let the boat through (the third way in,
  `passes.js barrierPass`). Past 260 from her the boat turns for home. E at the Gull climbs back aboard.
- **Where they are sold** (owner, 2026-11-23): level 1 of each at any harbour; the deep and lamp bells only at Reef yards, the lantern boat
  only at Lantern Guild harbours (elsewhere the card says so in one line, in the shipwright's voice); the plain boat costs seven tenths in
  the Free Cays (`SOLD_IN`, `CHEAP_IN` in `src/systems/gearplay.js`). Pixel icons for both cards (`divebell`, `boat` in `src/pixelui.js`).
- **What towing the boat costs** (owner, 2026-11-23, options 1 and 2): the towed boat drags by the point of sail (`TOW_DRAG` 2% free to
  15% close-hauled, `ship.towDrag`), and in a storm of 0.7 or more under way the line can part (about once in 45 s of such storm): the
  boat comes ashore at the nearest charted harbour, the next harbour docked at says where, and the shipwright's card reads "Washed up at".
  Checked headless: 2% / 4% / 15% with, across and into the wind; the line parting, the dock line once, the boat off the Gull.

## Six systems for the voyage (2026-11-23, owner: "do 4, 6, 7, 8, 9, 10")
- **Seen at sea** (`src/systems/sealog.js`): the first dolphins, flying fish, turtle, whale, the eastward whales, jellyfish, a bird on a
  log and drift weed each get a pencil sketch in the Ship's book with the day and the water. Two frames stay blank until deep water
  (the long shadow: a whale met at dread 0.6+; lights below: jellyfish at 0.5+). Fed by `fauna.onSpot` and `rt.seaSpot` (sealife.js).
- **Food and water, the crew's spirits, night nerves** (`src/systems/voyage.js`): stores in days (6 at most, a day of each a day, more
  with hired hands; a fish or fruit puts a little by; Hollowgreen fills the water; the market's STORES row fills both). Spirits 0..1 in
  four bands (glad, steady, quiet, sullen) moved by time at sea, storms, empty stores, nerves (down) and docking, a night ashore, music in
  the Cays, a raider sunk, a chest dug (up); the band changes dig time and reload (`moodMods`), Mara says when it drops or lifts, and
  below 0.12 a hired hand goes ashore at the next harbour. The Ship's book has "Crew and stores" in words. Nerves: after the first throw,
  at night, more than 140 from land: a light keeping pace astern (gone when the bow or the camera turns to it), a bell with no ship, the
  count one too many; the lamp, a full crew and good spirits slow it, the dawn clears it. None of it in the demo.
- **Trade runs** (`src/systems/trade.js`): cloth (Crown), spice (Cays), rum (Reef), lamp glass (Guild), salt (Tama); each water wants
  another (Crown spice, Cays cloth, Reef salt, Guild rum, Tama glass); made here 0.55, wanted 1.75, a weekly drift of 22%; the hold takes
  4 crates and 2 more per hull level; the market's CARGO rows buy a crate and sell all; a docker on the pier says where a price is good.
- **Two kinds of shot** (`src/combat.js`, `storybeats.onHitEnemy`, `traffic.js`): B loads round or chain shot (the HUD's ball glyph
  changes); chain shot is bought ten at a time (35 g), does 30% of the hull damage and tears 20% of the rigging a ball; she slows with it
  (extra masts first), and with none left she strikes her colours, drifts, stops firing, and E boards her for her hold (gold and
  cannonballs). The broadside bears only within 54 degrees of abeam ("bring your side round"); from upwind (the weather gauge) the shot
  is tighter and a fifth harder.
- **Dev Studio** (2026-11-23): Money and goods has a raider row: spawn a Reef schooner or galleon raider 70 off the beam, heading for the Gull (tops cannonballs up to 10), and +10 chain shot.
- **Home Sound is home again** (2026-11-23): the peak floor (85% of the worst dread reached) fades out from 600 to 450 units from Tama (main.js felt()); checked headless with a peak of 0.7: 120 out 0.03 (stage 1), 380 out 0.10 (stage 1), 520 out 0.32, 700 and 1000 out 0.60.
- **The towed boat, alive** (owner, 2026-11-23: "the towline is very stiff... the boat looks very flat"): a lofted clinker hull (`gear.js`
  buildBoat: sheer rising to the bow, two strakes, dark inside with ribs, transom, stem, rowlocks, oars). Towed, it is its own thing on the
  water (`gearplay.js` towBoat): it glides on and slows by drag, drifts down the wind, rides its own waves, leans into its turns and yaws
  after its way; the line (`TOW_LEN` 10) pulls it taut under way with a small jerk at the bow, and stopped it sags and lies on the water.
  The rowed boat floats the same way and leans into the turns. Checked headless under sail (taut), turning, and stopped (slack).
- **The boat's places look like places** (owner, 2026-11-23: "no drawn circles or other game signs, only natural obstruction"):
  `gearplay.js boatScene`: the lagoon's stair cut in the pale coral of the inner shore; the Governor's Fort's low water gate in a sea
  wall, its grille half raised; the Oil Press's low cave mouth at the cliff foot, in the island's grey; before the gate and the cave a
  bar of rocks just breaking the water. The Gull is held off at the bar (`SHOAL_R` 11, `shoalTick`: a bump, and once per place "The keel
  touches rock. Too shallow for the Gull here."); the lagoon has no bar push (its reef already keeps her out, and Glass Lagoon's own
  landing stays reachable). The mooring post is gone. Screenshots checked for all three.
- **Shallows and three island groups** (owner, 2026-11-23, `src/systems/shallows.js`): shelves are loose chains of discs fed to the sea's
  shallow-water uniform (`uIsl`, now 20 slots: islands first, up to ten shelves) so the sea draws them like any shallows; the Gull grounds
  on one (stops dead at the last place she floated, a bump, once a line), the boat rows over. Crown site: two sunken hulks across the
  water gate; Lantern site: a rockfall (`gearplay.js boatScene`); the rock bar and its push are gone. Three groups placed by the seed in
  nine open cells near a region's bearing: the Sandbar Cays (stilt hut, "[E] Climb the ladder"), the Mangroves (roots, canopies,
  fireflies at night, a camp), the Tide Rocks (spits rise with the low tide and block the boat; the mooring stone only at low water).
  "[E] Take the boat" near each. Checked headless: grounding, all three placed, the boat out and the hut found; screenshots of each.
- **Dark islands with ruin styles; the crows come** (owner, 2026-11-23): `world.js darkStyle(d)` (abandoned below dread 0.62, picked to
  0.82, wrong above; 15% take the style below, 25% the one above), `DSTYLE` steers `palm`'s dark crown, `monolith`, `mushroom`, the
  harbour square, the atoll's centre, the moss spores and the treasure arch; `darkRuins` adds the run-down props from the island's own
  random stream (the bright layout never moves). `crow()` sits on snapped palms and stakes. `fauna.js`: the gulls thin to 5 by dread
  0.32, then the crows grow from 5 to 28 by 0.78. Checked headless with the dark mood on: an abandoned jungle isle and harbour, a picked
  jungle isle, sandbar and harbour, a wrong jungle isle.
- **The circling birds are real birds** (owner, 2026-11-23: "do that with the black ones as well"): `fauna.js birdModel`: a gull (white
  body and head, grey mantle, black wingtips, orange beak, pale tail) and a crow (black, a heavy dark beak, a fanned tail, four fingered
  primaries), each an instanced body and two wings; the flock is crows once the water's crow factor passes one half (dread about 0.43).
  The flat tinted triangles are gone. Checked headless close up at dread 0.1 (gull) and 0.66 (crow).
- **The towed boat relaxes** (owner, 2026-11-24: "pulled the wrong way and never relaxed"): the wind drift that kept it pulling away is a breath now (`TOW_DRIFT` 0.04), it carries its way longer than the Gull (`TOW_DRAG_K` 0.32) so it runs up slack when she slows, the line gives it at most her speed, and once she is nearly stopped it settles straight astern at two thirds of the line (`TOW_REST`). Checked headless with W then S: taut under sail, slack within seconds of furling, the boat 10 astern.

## Raider crews, crew, reputation, spices, wrecks, deep seas (2026-11-24, owner: "do all of them in your suggested order, founders as story")
- **Raider crews** (`src/systems/raiders.js`): four named ships, one at a time, now and then where their water is (`CREW_TRY` 25 s,
  `CREW_P` 0.14, 1.5 days before the same one again), only after the cannons; each its own paint (vertex colours remapped dark to light,
  `recolour`; the Toll and the Quiet Hand without wood grain) and things on deck (a jawbone and a long red streamer; a toll booth, a
  lantern pole and a chain, a black ring on the sail; patched sails, washing and a goat, a leaning mast, low in the water; lanterns down
  both rails, slack sails, no flag). Behaviour: the Widow attacks; the Toll comes alongside and turns hostile if refused or run from;
  the Patience follows if refused and may try at night; the Quiet Hand keeps company and lifts the night nerves. Parley in the ship
  screen (`crewOffers`/`crewOffer`); three story beats each (state.story.crews). A named ship strikes instead of sinking (`crewStruck`),
  boarding gives a beat (`crewBoarded`). Dev Studio: a Crew row spawns each. Checked headless: each ship close up, each parley, the
  Widow struck and boarded.
- **Specialist hands** (`src/systems/hands.js`): six, earned by deeds (`HANDS[id].earned`), two aboard (`HANDS_MAX`), the tavern's
  SPECIALISTS rows (sign on / leave ashore), a sullen crew loses one (`handLeaves`). Effects: gunner reload x0.8 and a line naming a
  raider crew; trader 10% on cargo both ways; herbalist finds spice; pilot lets the Gull 4 further into a shelf; diver air x1.5;
  go-between brings a place rumour from every harbour after the first throw.
- **Standing** (`src/systems/standing.js`, `jobs.js friendLevel` now -2..3): region marks (three points a level), the fade (from 12 days,
  a point every 5), the losses and gains listed in CANON, prices up below zero, the empty quay at -2 (E again pays what is owed: 25 g a
  point), cold piers after the first throw below level 1 (once a day a line), stars become "remembered badly" below zero.
- **Spice** (`src/systems/spice.js`, `trade.js` found goods): the herbalist names a place in view once a day; E searches (4 s), a crate
  or two into the hold, regrows in 3 days. Old saves' 'spice' cargo becomes pepper.
- **Wrecks** (`src/systems/wrecks.js`, `seafeatures.js`): the random wrecks are gone; six named ones, each within three cells of its
  bearing, clear of the island groups and each other; their own find and line; a pier voice in their water marks one (25%).
- **Deep seas** (`src/systems/deepseas.js`): `deepSwell` (up to 40% more swell, applied to the stage's wave so the sea and every hull
  share it), green water, the towed boat swamping (about once in 70 s of deep sailing, more in a storm), no launching in big seas, the
  hull worked in the deepest storms (a point every 6 s), and `founder()` in place of the ordinary sinking there.
- Checked headless: every wreck placed and the brig salvaged with its line; the herbalist earned and signed on; two crates of pepper
  found; a harbour at -2 refusing, 300 g owed and paid, standing back to 0; foundering: next dawn, at Tama's pier, cargo gone.
- **The raider crews' silhouettes and ways** (owner, 2026-11-25, "do 2 and 3"): `raiders.js SHAPE` stretches each hull and rig
  (the Widow long, low, raked; the Toll tall and boxy, short rig; the Patience short with a stump mast; the Quiet Hand too tall and
  narrow); `rig()` sets the rig after traffic.js each frame (the Patience's sail luffs and shakes; the Quiet Hand's sails flat fore and
  aft). Ways: the Widow works round to your stern before she fires (her guns wait) and holds about 18 off it; the Toll keeps station
  one length off your starboard beam, matching you; the Quiet Hand keeps 45 to windward. Checked headless with the Gull at full sail:
  the Toll settles at 16 off the beam, the Widow at 17-25 astern, the Quiet Hand to windward.
- **`angleDiff(a, b)` is b - a**: four places this session had it reversed: the crews' steering, the Toll's heading match, the boat's
  tether turn, and **the towed boat's yaw (it was towed stern-first: the owner's "pulled the wrong way")**. Fixed; the towed boat's bow
  now points down the line (0.01 rad off) and rides 15 astern.
- **The art-style skill** `.claude/skills/hoist-artstyle/SKILL.md`: the look, the kit, the palette, the dread versions, the traps, how to check.
- **The raider crews redesigned in wood** (owner, 2026-11-25: "all look like wooden ships, not grey or an unnatural colour for that
  time; Port Royale and Pirates! as a reference"): `raiders.js LIVERY`, two designs each, period types in tar, oak, ochre, red ochre,
  verdigris, white lead, worn gilt and canvas (natural, tanned, mildewed); the hull keeps its wood grain (`recolour` now maps three paints:
  tar, planking, rails). A: tarred brigantine, Dutch fluyt, weathered sloop, salt-bleached galleon. B: privateer sloop, guarda costa,
  faded pinnace, tarred galleon. A is the default; `?shipstyle=b` shows B (RULES 35: the loser is deleted when the owner picks).
  Preview sheet checked headless at deviceScaleFactor 2.
- **Liveries chosen** (owner, 2026-11-25: "go A on all of them"): the B designs and `?shipstyle` are deleted (RULES 35).

## Harbours that show how they are doing, events from the sea, discovery reports, a morning's work (2026-11-25, owner: "do 1, 2, 3 and 10")
- **Plenty** (`src/systems/harbours.js plentyLevel`, -2..3): deliveries, visits, cargo sold there and help raise it; from 10 days away
  it falls 0.6 a day; trouble seen and left scars it; in deep water it runs backwards (dread 0.55: down one, 0.7: down two). The old
  growth layers follow it (max 0). Shown by `world.js harbourState` layers, all three signal sets (owner, 2026-11-25: "all looks"): A the quay (a crane, cargo, a third boat; or a boat sunk at her mooring, another rotting, the end planks gone), B the
  waterfront market (three stalls with awnings, goods and people; or bare frames, a hanging torn awning, empty crates), C the houses
  (a new house under scaffolding, then finished; or two houses boarded up, then a roof fallen in with weeds). At -2 and in fever nobody
  is about.
- **Events** (`eventOf`, a seeded three-day window, about one harbour in six): fire (a column of black smoke; lend the crew a morning:
  20 g), fever (yellow flags at the pier head and over the square; leave three fruit: 35 g), blockade (nobody comes out; a Reef raider
  lies off the mouth; when she is gone the harbour pays 45 g), feast (a fifth more for everything sold). Each helped: plenty and the
  water's standing up. Tama has only fires and feasts. Looks picked (owner, 2026-11-25; the trial flags and losing looks
  deleted): fire, a house burning under a black column; fever, yellow flags, boats kept at anchor, chalk crosses on doors; blockade, a
  log boom and one big dark ship across the way in; feast, a maypole with bunting.
- **Discovery reports** (Crown harbours' board, THE CUSTOMS HOUSE): isles charted 5 g, wrecks 25 g, sketches 10 g, since the last
  report; after the first throw, once, the same finds already written in your hand, dated next week.
- **A morning's work** (any harbour, under 20 gold, once a day there): three hours, 12 g.
- Checked headless: the previews (`docs/proposals/harbours/`), plenty busy 2 / neglected 0 / deep -2, events over 600 harbour-windows
  (fire 25, fever 37, blockade 13, feast 19), the work, report and fever rows. Not yet checked: a blockade lifted in play.
- **The harbour's state felt ashore** (owner, 2026-11-25): `harbours.js FEEL` per level (-2..3) read by `ui/harbour.js` and `main.js`:
  prices (`costMul` x buy 1.3..0.9; sales x sell 0.75..1.1), the board (jobs 0..3; at -2 no delivery), the market (stores only to 2 or
  4 days, no shot at -2, the harbour's own good gone at -2, its fine goods at 2+: `trade.js` luxury: silver, tobacco, powder, candles,
  linen, 0.8 at home and 1.5 everywhere else), the tavern (no hands below 0, no dice at -2, music x0 / 0.4 / 1 / 1.15 / 1.3), the yard
  (no level-3 work below 0, shut at -2, mending free on docking as before). A line at the top of each tab in the place's own words.
  Slower: neglect from 21 days at 0.25 a day, trouble left 2 a time, and the level moves one step per 3 days toward its target
  (`state.story.plenty`). Checked headless at -2 and 3 on every tab.

## 2026-11-25: the back door, the law, the wants (owner: "do 1, 2 and 4", from the second research pass)
- **The law** (`systems/harbours.js refuseAt/refuses/noQuestions`; Pirates! 1987: struggling towns "trade with almost anyone",
  wealthy ones "follow the letter of the law"): a thriving harbour (plenty 2+) refuses at standing -1 with its own line ("your name
  in his book"); a dying one (-1 and below) never refuses, the cold quay does not apply, and on docking where you would have been
  turned away: "Nobody asks where you have been." In deep water: "They are glad to see you... they are so glad." Tama as before.
- **The back door** (`harbours.js NIGHT`, `gearplay.js` stair, `interact.js openBackDoor`): every harbour has a stone water stair
  on the far side from the jetty, a gate shut at the top (`world.js`, `d.backStair`). Off a harbour that refuses you or is
  blockaded, the boat can be taken; at the stair foot "[E] Go up the stair": by day "Not in daylight"; at night the harbour opens
  as a back door: the board dark, one buyer in the fish shed (sells at 0.8, nothing bought, no stores, oil, kits or paper), the
  kitchen door of the tavern (no hands, no dice, no game, no room, no specialists), the yard locked; the pier's talk as a greeting.
  No visit counted, nothing sold counts toward plenty. Mara names the stair once after a refusal if the boat is aboard.
- **The wants** (`world.js wantsAndMakes`, layers wt_gap / wt_fed / wt_heap / wt_heap2; `harbours.js fedOf/noteSold`): each water's
  wanted good has a place in the harbour that stands empty (Crown: a bare rope walk; Cays: empty drying frames; Reef: bare salting
  rails and empty barrels on their sides; Guild: an empty cask rack and one staved in; Tama: dark empty lamp frames). Sell it there
  and the place is full for 7 days. The good a water makes lies piled near the pier end at plenty 0+, more at 2+ (cloth bales,
  coir coils, rum casks, straw-packed glass crates, salt sacks). Checked headless in all five waters.
- Fixed: a comment from the harbours work had swallowed `world.landedOf`, `lifeDoneOf` and `world.tide` in main.js; restored.
  The FEEL table's `game` flag was never read; it now hides the local game in dying harbours.

## 2026-11-25: news goes stale; days from land (owner: "do 3 and 5 from the ranked list")
- **News goes stale** (`src/systems/news.js`; Pirates! 1987): the chart card of a harbour carries what you last knew of it, with when
  and how: "Seen 3 days ago: smoke over the roofs", "Ashore today: busy", "Heard yesterday: a yellow flag at the pier". It changes only
  when you see the harbour again (within 260 of it, from the ship), dock there (the back door too), or hail a ship: her "Swap news"
  (now always offered once you know a harbour) carries how the two known harbours nearest her were when she left them, one to three
  days back. In deep water (0.55+) her news is dated tomorrow, and the chart says so. Not built: the sighting ladder (masts, hull,
  colours); a visual change to traffic.js, left for a later pass.
- **Days from land** (`voyage.js` health; Uncharted Waters): days without fresh food (`state.story.fresh`; a harbour or a fruit picked
  resets it). From 3 days, fruit carried aboard is eaten (one at a time; Mara says so once). From 6 days, gums bleed: Mara's line, dig
  and reload 15% and 10% slower, spirits fall. At 9, once a voyage, a hand (or an unnamed sailor) too sick to stand goes home on a
  fishing boat. The Ship's book has a Health row in words. Rats: about one game day in five a day of food goes, unless the ship's cat
  is aboard (then now and then a rat on your step). Checked headless; nothing tuned in play.
- **The crew gets into a fruit commission** (owner, 2026-11-25): the crew eats spare fruit first (`jobs.js sellable`); when only a
  commission's fruit is left and they want fresh food, about one try a day (0.45, more when sick) one or two go, the commission
  remembers it (`q.eaten`) and Mara says so. At the giver's board a short delivery shows "N short: the crew got into it": at 60% or
  more it can be handed over for that share of the reward at 0.75 (`ui/harbour.js shortOf/handIn`); below that it is not taken
  until the rest is brought. Checked headless (5 asked, 2 eaten: 27 g of 60; 2 of 5: refused).

## 2026-11-25: clouds that belong to the sky (owner: "make them blend perfectly with the rest of the sky... give me a couple of designs")
Trial behind `?clouds=a|b|c` (RULES 35; default still the old look until the owner picks; preview `docs/proposals/sky/clouds_abc.png`,
rows: now, A, B, C; columns: clear, cloudy, rain, storm, dusk). All three replace the storm wall (a dark blob floating mid-sky) with
a **storm bank drawn in the sky dome**: upwind, rising from the horizon with the weather, a soft ragged top, the sky above darkening
toward it, grey veils of rain under its belly, and its foot dissolving into the haze where the sea ends.
- **A, shaded puffs** (`sky.js` puff shader): the 3D puffs keep their shape; lit top and shaded belly in dithered steps, coloured
  from the sky (the cloud colour toward the horizon's; the shade is the low sky's), and the far and low ones dissolve into the sky
  behind them.
- **B, painted** (dome shader): the clouds are painted into the sky itself: noise on a plane overhead, three tones with a lit side
  toward the sun, dithered edges, thinning into the horizon haze; under full cover the layer goes flat and even.
- **C, streaks**: B stretched along the wind: long banks of stratocumulus.
- **Picked B** (owner, 2026-11-25: "go with B"): the clouds are painted into the sky dome; the old 3D puffs, the old storm wall and
  the trial flag (with A and C) are deleted. The storm bank is drawn in the dome in every weather.
- **Rain blends in** (owner: "make the rain blend in a bit more", `weather.js`): the streaks take the haze's colour (fog and horizon,
  a little lighter) instead of a fixed pale blue, fade toward the tail of each streak, fade out within a few units of the eye (the
  bright radiating spokes in a storm) and toward the edge of the rain round you, and are 15% fainter. Preview:
  `docs/proposals/sky/clouds_b_and_rain.png` (top: before; bottom: now).

## 2026-11-26: reefs off for now; stars that belong to the sky
- **Reefs off** (owner: "the reefs around Little Bell are following me... remove reefs from the game for now, there will be a more
  elaborate solution later"): one switch, `core/config.js REEFS_ON = false`. Off: the shallow shelves (`shallows.js chain`: none drawn,
  no grounding; they followed the ship because the sea draws only the ten nearest within 420, so they came and went as you sailed),
  the Reef's coral heads (`regiondecor.js`: none built, so `reef.js` finds none to hit), the Reef's white water over hidden heads
  (`seawater.js`). Kept: the three island groups (now reachable by the Gull too), the boat landings with their own obstructions (the
  wreck at the fort, the rockfall at the cave), the Glass Lagoon's barrier. The pilot (earned by running aground) is hidden until the
  reefs return (`hands.js off`).
- **Stars** (owner: "redesign the stars so they also blend in like the rest"; `sky.js STAR_VS`): hidden behind the painted clouds (the
  dome's own noise, so they drift out of the clouds together), dimmed into the haze low down, tinted a little toward the sky, and they
  come out one by one at dusk, brightest first; three small cross-stars instead of six large ones. Preview
  `docs/proposals/sky/stars_before_after.png` (top before, bottom now).
- **Drifting, halved and shown** (owner: "do 2 and 3"; `seaplay.js DRIFT_STILL`, main.js): stopped with the sails in, a current (and
  the Slack) carries her at half its rate; while she drifts she leaves a faint wake the way the water takes her, the hull creaks now
  and then (`bump`, low and slow), and Mara says once: "The current has her, Captain. Sails up, or she goes where the water goes."
  Checked headless: a current of 2.6 carries her at 1.0 with the sails in. (Fixed with it: Mara's drift line and the back-stair hint
  were stored as the day number, so on day 0 they would have repeated.)
- **Sandbanks instead of reefs** (owner: "just make shallow water/sandbanks where the boat could strand, and that's where you need the
  rowing boat"; `config.js SANDBANKS_ON`, `shallows.js addBank`): the shelves are back as sandbanks drawn as fixed meshes, a wet rim and
  a pale crest just awash, raised and lowered by the tide; the sea gets one entry per bank (its middle) for the pale shallows round it,
  so nothing comes and goes as you sail. In front of the two boat landings, and broken into patches with channels round the three island
  groups. The Gull grounds on them (checked headless on two banks); the boat rows over. The pilot is back. Coral and the Reef's white
  water stay off. Preview `docs/proposals/sky/sandbanks.png`.
- **Sandbanks are under the water** (owner: "below the islands... where the reefs were, so the water is too shallow for the big ship...
  only at specific positions where it matters for the story or progression... like real islands, where the ship lies further out and
  the approach is by rowboat"): the sand meshes are gone; a bank is only the sea painting pale shallows over it, at the two boat
  landings and over each of the three island groups. A bank is passed to the sea with a negative radius (`ocean.js isd`): its edge
  wanders (no drawn circle) and it has no surf (breakers and wash come from real shores only). The CPU wave twin counts banks too, so the
  ship floats on the water as drawn. Checked headless: the Gull grounds on both banks tried.

## 2026-11-26: no cave mouth; the Tide Rocks; choices at sea
- **The cave mouth is gone** (owner: "remove the cave entrance"; `gearplay.js boatScene`): the Guild boat landing keeps only its
  rockfall; the look line now says the water runs in between the slabs under the cliff (the find inside is unchanged).
- **The Tide Rocks** (owner: "redesign the rocks so there are more varieties"; `shallows.js`): three different rocks: a weathered sea
  stack (blocks each a little off the one below, white where the birds sit), a wide tilted table rock with a pool of still water on top,
  and a split boulder, its halves leaning apart; each with a dark band of weed at the waterline and loose stones round its foot.
- **Choices at sea** (owner: "give 2 or 3 options and only where something needs to be paid, it shows up... sometimes you have to pay
  up, there is no other way"; `ui/shiptrade.js`, `raiders.js`): at most three choices (when there are more, the first two and the last);
  what cannot be done is not shown; no "Free" anywhere: a price (coin and number) only on a choice that costs; one you cannot afford says
  how much you have. The Toll, once you have refused him or failed to bluff him, offers only the toll ("your name is in his ledger now.
  There is no other way past him"); the close button reads "Refuse anyway" and counts as refusing (as does E); paying clears it.
  Number keys 1 to 3. Four looks on trial (`?choices=a|b|c|d`, default a; preview `docs/proposals/ui/choice_looks_abcd.png`):
  a the ship's log (paper, ink, a red wax price), b signal flags (night-blue keys with a pennant each, a gold price tag), c spoken
  (their words in a bubble, your answers as bubbles), d the strip (a band across the foot of the screen, the sea left in view).
- **The strip (D) is the look** (owner: "the choices presented as shown in D"); A, B, C and the `?choices` flag are deleted.
- **They speak first** (owner: "the encounter starts with talk from the party... give me 2 design choices"; `ui/shiptrade.js`):
  their line types out with the villagers' voice blip; E, Space, Enter or a click finishes it, then again brings the choices (until then
  the choices, the gold and the close button are hidden). Two ways on trial (`?talk=1|2`, default 1; preview
  `docs/proposals/ui/talk_1_2.png`): 1 the words in the strip itself, the choices appear under them; 2 the words in a paper bubble over
  their ship (it rides with her, never off the top of the screen), the strip holds only the choices.
- **The Patience ask for two of three** (owner: "vary between the 3 options"; `raiders.js`): food and water, a patch kit or a little coin;
  which one is left out changes with the ship and with each meeting; what you cannot give is not asked.
- **Birds sit** (owner: "they should not be flying the whole time, especially in the dread zones; they can sit on the trees, the beach";
  `fauna.js`): each bird takes turns: gulls fly 14 to 32 s and sit 14 to 40 s on the ground of an island near by (beach, grass, rock),
  and lift off when the ship comes within 22; crows fly 5 to 12 s, sit 30 to 80 s, face you, and do not lift off. At the deepest dread
  two in three sit on the Gull's rail facing outboard, the rest circle slowly. Landing and lifting off with busy wings, folded wings
  when sitting. Checked headless (10 of 10 gulls sitting, 19 of 19 crows, 6 on the rail); preview `docs/proposals/sky/birds_sitting.png`.
- **A hail is a conversation first** (owner: "just like how Mara or a passenger would talk... so the screen isn't covered in text, first a
  conversation, then the options appear at the bottom while the game is visible"; `ui/shiptrade.js startHail/hailTick`): their words go
  through Mara's speech box under their own name (guest portrait), the game running; a click moves it on as with Mara. A beat after the
  line is read the choices come up as the strip across the foot of the screen (only their name above them; the line is not repeated).
  Sail off (90) or sink her before that and the hail is dropped. The two talk trials (`?talk`, the bubble) are deleted. Preview
  `docs/proposals/ui/hail_talk.png`.

## 2026-11-26: the visual audit applied (owner: "do all the changes and then show me what changed"; `docs/proposals/audit/SUMMARY.md`)
Before/after sheets: `docs/proposals/audit/compare/` (world, interface, phone). Done:
- Sky: the sun and moon go to a pale smudge under cover; night clouds are dark shapes (a little lit by the moon); the moon's ring, the
  corona, the Eye and meteors are depth-tested (hidden by ships and islands); the storm bank's noise wraps round the horizon (no seam
  due west); storm clouds drift at `cloudSpeed`; the cirrus are painted in the dome (soft, stepped, gone under cover), their meshes off.
- Rain hardly lighter than the dark at night; rain rings scale with the light. Lighthouse beams take the fog and fade far off. The far
  sea takes the sky's horizon colour at a low angle (dusk pink, the dread's green). Open-sea pale patches are a cooler blue except in the
  Cays, so they never read as a sandbank. The 15-bit step is taken in gamma space (more steps in the dark).
- Birds sit lower; crows replace gulls one by one with the dread; the folded-wing stretch runs on each bird's own clock.
- Interface: the hail strip has the panel edge, no backdrop, a dread look (pink edge) and stacks its choices below 640 px; the [E]
  prompt rises over Mara's box on narrow screens; the enemy nameplate keeps clear of the HUD columns and hides during a hail; toasts and
  menus come and go in three steps; the land-ho banner uses the harbour names' blackletter and red shadow; chart and cave titles are
  Pirata One on purpose (RULES 22) at grid sizes; contrast up on the chart keys and locked harbour tabs; touch buttons and the chart
  badge lose their round corners; dead border rules removed; creams, inks and the stray orange folded into tokens (`--paper-2`,
  `--ink-brown`, `--gold`); the dig legend, "Voyage saved" and the bluff's "(45%)" removed; the banner says "Orders kept" / "NEW ORDERS".
- The interface at 2x on 2400x1300 and larger (at 1920 the 2x crowded the tracker, Mara and the help strip; 1920 stays 1x: owner call).
Not done: one font-size ladder for all ~40 off-grid sizes and the old leather-book CSS (RULES 22 keeps switched-off looks); the chart's
frame and wide map; moon phases and the Eye's shape (not in the summary list).
- **1920 pass and the rest of the audit** (owner, 2026-11-26): the interface is 2x from 1800x1000 up; between 1800 and 2399 wide Mara's
  box is centred under the ship (the tracker keeps the left column), the help strip stays 1x, the prompt rides above Mara. All font sizes
  snapped onto DotGothic's grid (16, 24, 32, 48; 98 declarations; Pirata One and small icon text left alone). The leather-book CSS is gone
  (the texture rule and the always-true `:not(leather)` prefixes). The chart's book is capped at 1600 wide, its side column grows with the
  screen (`minmax(270px, 22vw)`), and its backdrop is darker so the HUD does not show through.
- **Dev panels fold away** (owner: "a dev file where I can minimise the dev panels... also for future builds"; `main.js` dev bar): F4 or
  the [-] at the left of the dev bar folds the bar to a small DEV tab, hides the mixer and the studio, and dims the DEV side tab;
  remembered between sessions (`localStorage hoist-devmin`). Part of every dev build from now on.

## 2026-11-26: the moon's round and eclipses (owner: "make the moon phases fit like in real life, and a random event, a near eclipse or an eclipse")
- `src/systems/moon.js`: a round of 16 days (`MONTH`; the real 29.5 is too long for a voyage), seeded, in the real order. The moon keeps
  her own clock (`moonTime`): a young crescent sets soon after the sun, a full moon rises at sunset, an old moon is up in the morning; by day
  she is pale. The disc (`sky.js discMat`) shows the lit part by phase on the sun's side, the rest a faint earthshine, stepped. The night's
  light follows the lit face (`pause.js nightViewNow`: pitch dark, dark, moonlit, bright; `calendar.fullMoon` is now lit > 0.85).
- Eclipses only where they can be: at a full moon around midnight (45% of full moons, a third of those whole) and at a new moon around
  noon (30% of new moons, about a third whole); near ones take a bite and never close. Roughly one a month of 16 days.
  Whole lunar: she goes old copper and stays in the sky, the night darkens, the sea lies down and the wind drops, a bell rings once with no
  ship near. Whole solar: dusk at noon, the stars out, a pale gold ring round a black sun, every bird comes down; far out (dread 0.4+) the
  ring is the dread's pink and the Eye's stars stand low for as long as it lasts. Mara speaks before, during and after; a Ship's book note;
  the next harbour talks of it once (`eclipseTalk`). Tests: `?eclipse=lunar|lunarnear|solar|solarnear` (sets tonight's phase to match).
- Also: lighthouse beams only at night (by day they read as a bar across the sky). Open: a pale segmented bar sometimes seen across the
  daytime sky looking sunward (in "before" shots too; not the beam or the cirrus; not yet found).
- **Lighthouse beam** (owner: "not a clean triangle, more realistic and fading"; `psx.js mats.beam`, `world.js`): a wider, longer cone
  drawn as light in the air (additive): strongest at the lamp, fading along its length, its edge melting where seen side-on, motes
  drifting through, stepped in dithered bands, gone far off; only at night, swallowed by thick fog.
- **Eclipse fish** (`fishing.js`, `fishart.js`): the Copper moonjack bites only while the moon is being eaten, the Black-noon ray only while
  the sun is; anywhere, near or whole eclipses (k > 0.25); the fishers at the quay tell of them. Checked: 67 of 300 bites during a lunar
  eclipse, none after.
- **Sun and moon sit in the sky** (`sky.js glowMat`): a soft dithered glow round each (the sun's wider and warmer at dusk, dimmed by cover;
  the moon's by how full she is); low down they sink into the haze, take the horizon's colour and flatten a little (the sun more), the low
  moon warm orange. Both discs and glows are depth-tested now (a sail or an island hides them).
- **The green flash** (owner: "a very very rare easter egg"; `moon.js greenTick`): as the sun touches the sea over open water and a clear
  sky, about one sunset in 90 (`FLASH_IN`), the last of her goes green for a breath; Mara: "...My father said that is a soul coming back."
  First time: a Ship's book note. Test: `?greenflash=1`.
- The "pale segmented bar" seen across the sky in some test shots is the Gull's rigging seen from a camera placed near her; not a bug.
- Chart: island names under the cartouche (top left) are not drawn there any more; the cartouche wins (owner, 2026-11-26).
- **Promises in the Orders** (owner: "nowhere does it say in orders that I need to do that... build it like that"): `harbourlife.js promises`
  lists each resident story under way (who, the harbour next, what it needs, what you carry). Orders: Now, Errands (deliveries,
  passages, commissions), Promises (a ribbon icon, Follow), riddles. The tracker: the main goal, the one you follow (a promise shows who →
  where and the bearing), and a row of counts (letters, ribbons) with T to follow the next (`hud.js followNext`; T added to the keys). The
  chart: a small red bow by the harbour where a promise waits, and "X is waiting" on its card. (The board at that harbour already shows
  the step.)
- **Hails**: only what they say goes in the speech box (the narration is dropped); a second E while they speak no longer queues them again
  (that left the choices never coming); the hail prompt hides meanwhile; the choices come a beat after the last word.
- **Fixes from play** (owner, 2026-11-26): the ring could not be taken after the ribbon (the one-step-a-day rule now holds only when the
  next step is in the same harbour); the moon's earthshine (the dark second disc by day) only at night; the sun's glow gone under real
  cover (the big pale disc in a storm) and the moon's ring too; glows and the beam not drawn while invisible.
- **Storms** (owner: "always damage, even at half mast or oars"): side-on to the waves with the sails in or the oars out takes about a
  quarter of what it did; Mara says once to put the bow to the waves; the gale tears at the rigging only above about 60% sail.
- **Sinking in big seas** (`float.js rideWaves`): the hull's float has a floor just under the water drawn there, and pitch and roll are
  capped, so a bouncing sea cannot carry her under.
- **The storm bank** reads as cloud, not mountains: rounder billows, a lit top edge, billows inside, lighter and nearer the sky's colour.
  (It rises from the horizon upwind when a storm or a front is coming.)
- **The Halved Isle's fog** (`places.js`): with the lens lantern lit it is a wall at the edge and thins as you go in, until the isle
  stands in a clear pocket; the bank's walls go thin round you; with the lamp out it stays thick.
- Smoke: the 60-game-second sail gets 12 minutes (the machine after the restart runs both games slower; the last passing commit failed
  the same way at 8).
- **Shallows toward blue** (owner): the shallow tint near islands is bluer, the sand shows through less and cooler, the open-sea banks
  less yellow-green (`ocean.js`, `seawater.js`).
- **How far you see, by weather, after real seas** (owner; `weather.js apply`): clear day full distance; just after rain the air is
  washed (+25%, fading over about four minutes); overcast haze -15%; drizzle -45%; squall or storm about half (lit lighthouses still
  carry); fog -75%, and thick fog takes the near shapes too. Reference: island peaks 15-25 nm on a clear Caribbean day, 5-10 nm in haze,
  2-5 in drizzle, under a mile in a squall, under a kilometre in fog. Preview `docs/proposals/sky/visibility_before_after.png`.
- **Each resident story lives in one harbour** (owner: "I found the ribbon mission on multiple islands"; `harbourlife.js homes()`):
  the eight stories (the bakers, the dog, the bride and her ribbon, the singer, the boat, the keeper, the widow, the counter) are
  given out once per seed to the harbours nearest Tama; harbours further out have none of them. Checked headless: 8 stories, 8 harbours.
- **The Halved Isle's fog, three looks on trial** (owner: "redesign, three possible, the same logic as the rain, clouds and sun";
  `fogbank.js`, `?fogbank=a|b|c`, without it the old dome): drawn in the haze colour, banded and cut pixel by pixel (no soft alpha),
  drifting, opened round the ship by the lens lantern. a the wall (a ragged ring standing off the sea, fraying at the top),
  b the bank (loose curtains of mist turned to you), c the sea mist (low layers on the water; masts and the isle's crown above).
  Preview `docs/proposals/sky/fogbank_trial.png`.
- **Fog bank: look a kept, blended in** (owner: "blend the fog in a bit more and go with a"): the wall is the Halved Isle's fog; the
  old dome, looks b and c and the `?fogbank` flag are gone. Its colour is closer to the haze, it rises out of the sea and fades into the
  sky over a longer dithered ramp, and it is thinner overall. Before/after `docs/proposals/sky/fogbank_a_blend.png`.
- **Encounter audit fixes** (owner: "let a subagent check all the encounters"; audit by a Sonnet agent, headless + code-read):
  a named ship's meeting (the Widow, the Toll, the Patience, the Quiet Hand) and a raider's tribute / bluff / defy now end the talk
  with the choice (before, a paid toll could then be refused and she opened fire); a hail cut short by sailing off can be tried
  again (the ship stayed un-hailable); a blockade no longer lifts and pays when you just sail away from it; the harbourmaster's
  pay for the boom outlasts the 3-day trouble window; the Widow adrift says nothing when hailed. Verified headless (re-ran the audit's tests).
  Left open for the owner: the resident stories run in the demo build too (singer, counter and other dark lines).
- **Encounter audit, the small ones** (owner: "fix the small issues"): refusing the Toll again while she is already after you no
  longer costs Crown standing again; a harbour that refused you asks again on a later visit before E pays (the offer to pay lasts
  30 s); the resident stories and the fever row take only spare fish and fruit, never what an errand needs ("your fish are promised
  to an errand"); the passenger's buried gold line says it is already on your chart.
- **The fog harbour, Haven Hesk** (owner: "Eternal Fog & Harbour Restoration"; decisions 2026-11-26: a new harbour where the Halved Isle
  is, the isle part of it; a new keeper who knew Sabe; if she goes, the harbour is lost; full game only; `systems/foghaven.js`):
  a harbour inside the Halved Isle's fog bank (cell -12,-2, Lantern water), its people gone, only Hesper keeping a light that catches
  and drops. What you bring her (her list in turn: oil, salt, cloth, food, lamp glass, coir rope; and any delivery or sale there)
  brings people back: the houses fill and light (the harbour's plenty is its stage), the bank thins and at last lifts (no lantern
  needed then), and her beam steadies and lengthens. Stages: abandoned, flicker, stirring, bustling, forsaken. Once you have met her,
  16 days away (8 grace + 8) before the harbour is 80% back and she is gone: the fog for good, her light dark (on some nights it
  burns by itself), nobody takes your line, and on docking her note under the lamp goes in the Ship's book. Errands and passengers
  for it are let go. Nothing is shown as a number. Tunables at the top of the file (FULL 24, GRACE 8, SPAN 8, SAFE_AT 0.8,
  LIFT_AT 0.12, POP_MAX 40). Tests: `?foghaven=abandoned|flicker|stirring|bustling|forsaken`, `window.__game.fogHaven.set(stage)`,
  `.away(days)`, `.state()`. Verified headless: every stage's fog, light and plenty; the list row gives and re-renders; neglect
  takes her at 16 days; docking then is refused and files the note once. Preview `docs/proposals/sky/foghaven_stages.png`.
  The Halved Isle itself (its clue, the lantern gate, the other ways in) is unchanged while the fog stands. Draft text: WRITER_TODO 4.9.
- **The race spares a ship lying by an island in it** (owner: "what is damaging me... I lose health the whole time", at the Sala at night;
  `systems/drowned.js`): the Sala (a Guild dead light) stands inside the Drowned belt (radius 1740-1800), so at high water the race
  scraped a ship lying there every 2 s. Now an island in the belt has a lee (30 off its shore) where the race does not run, and the
  race scrapes only a ship driving into it (speed > 1); one lying still is only carried out. Verified headless: no hits at the Sala.
- **Fog at night and in Haven Hesk's streets** (owner: "the fog in the city... more dense and not dots in perfect rows", "why does the
  fog look so odd in the dark"; `fogbank.js`): the bank takes the haze's own colour (it was drawn lighter: a pale block at night); a ring
  seen edge-on fades out, so it has no straight sides; the ordered (Bayer) cut is gone: the clots come from noise in the world and a
  fine random cut frays their edges. The harbour has its own street mist (eight low layers and three upright rings round the houses),
  thinned only by people coming back, not by the lantern (which keeps your own deck clear). Preview `docs/proposals/sky/fog_night_town.png`.
- **The stern lantern, three looks on trial** (owner; `ship.js sternLamp`, `?sternlamp=a|b|c`, without it the old post and cube):
  a an iron-framed lantern with a peaked cap on a curled bracket out over the transom; b a gallows post with an arm reaching aft and a
  small cage lantern on a chain; c two smaller quarter lanterns, one on each corner of the stern. Preview `docs/proposals/ship/sternlamp_trial.png`.
- **Stern lantern: look a kept** (owner: "go with a"): the iron-framed lantern on its curled bracket over the transom; looks b and c,
  the old post and cube and the `?sternlamp` flag are gone.
- **Glass Lagoon's reef shaped like a reef** (owner: "why are those forms not shaped natural"; `landmarks.js`): it was 90 knuckles spaced
  evenly round a near-perfect circle, each second one with a flat white plate (pale slabs at night). Now a lobed outline round the
  barrier's 44, coral in clumps of one to three heads of different sizes, crowding and thinning to irregular gaps, and the surf only as
  thin low streaks along the seaward side in a muted colour. Before/after `docs/proposals/world/lagoon_reef_before_after.png`.
- **The Halved Isle's fog closes in instead of standing there** (owner: "change the fog to something finer, this looks very artificial";
  "the dome shape is too obvious from afar, the fog should slowly come... slowly getting surrounded"; "bigger, cover one more island"):
  the wall, its rings and the town's mist discs are gone (`fogbank.js` rewritten). The fog is the scene's own haze, thickening over a long
  ramp from 220 outside the bank (places.js), so from afar there is nothing to see; deep in it the sky goes too. Round the ship a low
  mist of thin drifting wisps lies on the water, soft-edged in a few bands (no dots), moving with the ship, the deck kept clear (more
  with the lens lantern). The fog's grey (and the lost-in-fog grey) now follows the daylight, so at night it is dark, never a pale
  wall (main.js). The bank is 170 across (was 110) and takes in a new islet north-east of the isle (cell -11,-1, full game only).
  Preview, approaching by day and night (far, near, edge, inside, inside with the lantern, Haven Hesk): `docs/proposals/sky/fog_approach.png`.
- **The Drowned belt is off with the reefs** (owner: "the reefs are still following me, remove them completely"; `systems/drowned.js`):
  the "following reefs" were the belt's white water: 48 foam patches and black teeth laid out each frame round the ship's own bearing
  on the ring (radius 1740-1800), so they moved with her. With REEFS_ON off the whole belt is off: no foam, no teeth, no race (no
  throw-back, no scraping). The Drowned waters are open at any tide until the reefs come back as a proper fixed design. Verified
  headless at high water on the ring: before, the field of patches; after, open water. `docs/proposals/world/drowned_belt_off.png`.
- **No tides** (owner: "remove the tide and tide meter altogether"; "go with your pick, moon and always open"; `systems/calendar.js`):
  the tide and the tide clock beside the time are gone, and so is the tide in the harbour's day line. What waited on low water now
  waits on the moon (`lowWater()`): on the nights (20:00 to 05:00) within a day of a new or a full moon the sea draws back, two nights
  in every eight: the Bell Below rings and can be listened to, the Tide Rocks' stone and spits show (and the cloves there), the
  Throwers' Wreck and the Sunken Street are bare (their clues), the Drowned harbour's planks are above water. Mara says it the first
  such night. Everything else is always open: the Lantern wall's slicks (always there, their shoal no longer bites), rowing into Glass
  Lagoon, the white-cloth clue, the low-tide wrecks on lonely isles, the grouper, the Reef storm wreck (gone the next day once you are
  away), the Dim (no falling tide needed); the low-tide salvage bonus is gone. Lines that taught the tide are rewritten (bell clue,
  slick rumour, clove hint, gate rumour, a bottle, a customs line; digging's "tide" is wet sand sliding back). Dev panel: "Next low
  water night"; tests `?lowwater=1`, `__game.lowWater()`. Verified headless: low water on days 2-3, 10-11, 18-19, 26-27 at night,
  never by day; the planks follow it; no tide meter; no errors.
- **A digital artbook** (owner: "a html file with the game in the form of a digital artbook"): `docs/artbook/hoist_artbook.html`, one
  self-contained page (about 3 MB, 16 captures from the running game embedded): foreword and pillars, the look in numbers, the palette
  by stage, the Merry Gull, Tama, the five waters, sky and weather, the fog and Haven Hesk, the slide (one sea at four dread levels),
  the interface, people, colophon. Horror kept implied (no premise spelled out). Checked at 1280 and 390 wide, no sideways scroll.
- **The bow lantern matches the stern** (owner: "fix the front lantern as well"; `ship.js bowLamp`): the plain glowing cube is now a
  smaller iron lantern with a peaked cap on a short post and arm at the stem. Preview `docs/proposals/ship/bowlamp.png`.
- **A second artbook, for reading** (owner: "an in-depth look, not technical, a good read that sells the idea"):
  `docs/artbook/hoist_beyond_the_fair_winds.html`, "Beyond the Fair Winds": nine chapters on paper (Cast Off, A Harbour Full of
  People, What the Sea Gives Up, Weather You Can Read, The Five Waters, The Harbour in the Fog, Something Is Off, The Hut and the Die,
  Why You Will Keep Sailing) with captures from the game and real lines from it; the dark chapters turn to night. Horror implied, no
  premise or ending spelled out. The technical artbook's ship picture is retaken with both new lanterns.
- **Docs brought up to date with the game** (owner, 2026-11-27: "the game itself is correct"): CLAUDE.md has a short "How the game is
  now" list (one world per seed 1337, no tides and low-water nights, reefs and the Drowned belt off, the closing fog, Haven Hesk, the
  lanterns, the artbooks). Updated to match: the architecture guide (uniforms, systems), DESIGN (digging, dev panel, Reef, Drowned),
  STYLE (Halved Isle fog, Glass Lagoon reef, Reef decor, no tide clock), ART_SPEC (the fog as the gate-visibility exception, low water
  for "tide"), HOIST_GUIDE, ROADMAP, ARCHITECTURE, AREAS, WORLD_REDESIGN (a status note), DEMO_CHECKLIST, QUOTES, WRITER_TODO,
  LORE_TO_WRITE; CANON points to the artbooks; "Beyond the Fair Winds" no longer says every island is fresh per voyage.
  History (PROGRESS, audits, dated CANON rows) is left as written.
- **The stage-1 music reaches further out** (owner: "the stage 1 music, day and night with its variations, should reach further
  out; it is essential for the bright feeling and exploring"; `audio.js MUSIC_BANDS`): the band and all its night and Free Cays
  variations now play full to dread 0.36 (about 975 from Tama, deep in the Trade Belt) and fade out by 0.45 (the Belt's edge, 1150);
  before, full to 0.2 (about 625) and gone by 0.32 (about 890). Stage 2 now runs 0.36-0.45 in to 0.52-0.64 out, stage 3 0.52-0.64 in to
  0.78-0.9 out. AUDIO.md updated. Not judged by ear (headless runs cannot).
- **Haven Hesk is rebuilt with food and hands; the fog has no way out** (owner, 2026-11-27: "no option to take passengers or buy goods,
  since only the lighthouse keeper is there at first; the only possible thing to deliver is food and some workforce, maybe people from
  the crew stay to help out; built Haven Hesk around that idea; make the fog denser, right now lighthouses and shapes from the outside
  are still visible"):
  - Hesper asks for two things only: food for the ones who come back (2 days of stores, or 2 fish, or 3 fruit; 2 points) and hands to
    rebuild (one of your crew stays for good, hired in another harbour's tavern; 4 points; she names them later). Her old list (oil,
    salt, cloth, glass, rope) is gone. `foghaven.js FOOD_PTS, HAND_PTS`.
  - What opens as it comes back (`havenOpen`): abandoned and flicker, the board with Hesper only (no market, tavern or shipwright sign,
    no errands, commissions, passage, rumours, chart, local stories, morning's work, free hull patch); stirring, the market and errands;
    bustling, everything.
  - The fog: the lens lantern no longer clears the bank (0.9 of full, it keeps only your deck clear); deep in it you see about 48 units
    (`main.js BANK_FAR`); islands and ships past the fog are not drawn (lamps and beams ignore fog); the sky goes overcast (sun, moon and
    stars hidden) and takes the fog's colour. People coming back still thin it, and it lifts when the harbour is back.
  Verified headless: the board at abandoned (Hesper, food, hands; signs only Board and Set sail), giving food and a hand (Gus stays),
  bustling with all signs; inside the bank no island past the fog drawn, day and night. Previews `docs/proposals/sky/fog_inside.png`,
  `docs/proposals/world/hesk_board_abandoned.png`.
- **Hesk Light, and the places in the bank spread out** (owner, 2026-11-27: "distance the Halved Isle and Haven Hesk more"; "make the
  lighthouse Hesper upkeeps look like the one in the film The Lighthouse, on a small island, with a rowing boat she used to get
  there"; "this fog is an exception to the light in the dark rule"):
  - Haven Hesk moved to cell -12,-3 (-1355, -300): about 150 from the Halved Isle (was 70), facing away from it. The bank is 210 now
    (was 170): the isle, the islet north-east (-1180, -95), the harbour and the light south-west.
  - Hesk Light (cell -13,-2, -1412, -232, about 90 from the harbour; `world.js heskLight`, lighthouse kind `film`): a low rock of grey
    stone and dark grass; a tall tapered stone tower with slit windows, a black gallery and railing, the lantern room, a dark cupola
    with a vent ball; a long low whitewashed range from its foot; the keeper's house with two dormers and a chimney; a shed by the
    landing; her rowing boat pulled up on the stones; her chair by the tower door with her on it. When she is gone, the boat is gone
    and the chair has a note under a lamp. The harbour no longer has a lighthouse of its own; the stuttering beam is on the rock.
  - RULES 24d: lights carry through the night fog, except in the Halved Isle's bank.
  Verified headless: the distances (isle to harbour 149, light to harbour 89), the rock by day, dusk and night with the bank lifted and
  in the fog, and gone (no boat). Preview `docs/proposals/world/hesk_light.png`.
- **The ones who come back, and a smaller keeper's house** (owner, 2026-11-27: "do 5 and make the house smaller"; `foghaven.js
  rowersTick`, `world.js heskLight`): as Haven Hesk fills, its people row in out of the fog one boat at a time (two to a boat, the oars
  pulling), from about 115 out to a berth along the pier, and the boat stays tied up there: one boat for every 5 people, up to 8. If you
  are not within 190 to see it, the boat is simply there when you come. When Hesper is gone the boats stay, empty. Hesk Light's
  keeper's house is a small cottage now (2.1 x 1.75 x 2.3, was 3.0 x 2.5 x 3.2), the range lower and narrower, the shed smaller.
  Verified headless: a boat rowing in with two people, three moored at the pier, the smaller house. Preview
  `docs/proposals/world/hesk_rowers.png`.
- **House trial: smaller, broken up, finer** (owner, 2026-11-27: "houses should not look too big and chunky"; "build the house trial with
  1, 2 and 3"; `world.js` `?houses=small`, `houseScale`, `houseExtras`): 1 people-sized: footprint x0.8, height x0.78 (a door about 1.45
  for a 1.4 villager; the tavern x0.88); 2 broken up: a plank lean-to with a sloped roof on one side (6 in 10) or a little porch over the
  door on two thin posts; 3 finer: thin corner boards and eave boards. Churches, belfries, warehouses, round huts and stilt houses keep
  their size; the flat-roofed cubes of one village style (`villagestyles.js cube`) are not in the trial yet. The choice per house is
  hashed from its place, so no village moves. Previews `docs/proposals/world/houses_trial_tama.png` (Tama close, before above, after
  below), `docs/proposals/world/houses_trial_harbours.png` (three harbours). Not decided: the owner picks; the loser is deleted.
- **Four house families on trial, one per harbour** (owner, 2026-11-27: "more designs for houses, variations, how to make it look
  uniform per harbour; 4 distinct designs and what you used as inspiration"; `src/housefamilies.js`, `?houses=chattel|gable|bermuda|stilt`
  for every harbour, `?houses=region` for Free Cays chattel, Crown gable, Lantern Bermuda, Reef stilt):
  - chattel (Barbados chattel houses): small wooden boxes on stone blocks, a steep gable, a framed door between jalousie shutters (open
    or shut), board lines, a fretwork band under the eaves, a hood over the door; half get a second unit behind.
  - gable (Willemstad's Handelskade, Curacao): narrow and bright, a white-edged stepped or curved street gable, red tiles behind, white
    cornice and window frames; one or two storeys.
  - bermuda (Bermuda cottages): pale walls, the stepped white limestone roof, a buttress chimney on one end, small windows with shutters
    in the trim colour; some with a low walled step-yard.
  - stilt (Garifuna and Belize coast fishing houses): plank huts on four posts, a front deck and ladder, a steep hipped thatch roof, a net.
  - Uniform per harbour: `harbourKit` rolls one palette from the harbour's seed (three wall colours, one roof, one trim) and every
    ordinary house in it draws from that; the variety is per house (hashed from its place): units, extensions, shutters, size.
  Churches, belfries, warehouses, round huts, the tavern and one style's flat-roofed cubes stay as they are. Preview (a street of four
  from one harbour kit each) `docs/proposals/world/house_families.png`. Not decided.

## Full game for phones (2026-11-27)
- Owner: "Make a full version for mobile phone". `python3 scripts/single.py mobile` builds `pocket-pirates-mobile.html`: the full game
  (`__BUILD = 'full'`, URL flags ignored) with `__MOBILE` set, which turns on `body.mobile` (also on any coarse-pointer screen).
- Touch: the existing pad is always shown; new buttons for the log and chart (M), the oars (G) and the shot (B) send the same keys;
  two fingers pinch the zoom (`ui/camera.js`), one finger still drags the view.
- Fit: on short screens (under 520 high) the HUD is scaled to 0.72 and the modals to 0.78, touch buttons 56 px; in portrait a card asks to
  turn the phone. Web-app meta tags and the notch safe area in `index.html`. Mara's lines lose the "(M)"-style key letters on phones.
- Checked headless as an emulated iPhone 13 (844×390): buttons laid out and visible, the chart opens from its button, portrait card.
  Not checked: a real phone (speed, feel, sound unlock), pinch on a real screen.

## House families everywhere (2026-11-27)
- Owner: "Build the building variations you have shown me, but also apply it to the other buildings of each harbour". The four families
  (`housefamilies.js`) are no longer a trial: every harbour builds in its region's family (`world.js REGION_FAMILY`: home and Free Cays
  chattel, Crown gable, Lantern Bermuda, Reef and Drowned stilt), one palette rolled per harbour.
- New in each family: the tavern (chattel rum shop with a gallery; two gable houses knocked together; long low Bermuda house with
  welcoming-arms steps; stilt hut with a long deck, awning and hammock), the church (board chapel with a belfry; yellow Dutch church with
  a white tower and spire; white chapel with buttresses and a bell-cote; open thatched hall), the bell tower (timber belfry; slim tower
  with an ogee cap; white tower with a stepped cap; pole lookout) and the warehouse (board shed; tall pakhuis with a hoist beam; white
  store; open boat shed). Round huts, stilt huts, flat-roofed cubes and the other old kinds become family houses; the White town's dome
  becomes the bell tower, the hut village's longhouse the warehouse. Tama's noon bell hangs in its family belfry; the faction flag
  tops the church. Taverns keep a chimney where the evening smoke rises.
- Not changed: the windmill, pagoda, torii, hull hall, wells, fountains, the lighthouses, and houses outside harbours (showroom,
  concepts, the wild islands' stilt huts, landmarks). The `?houses=small` trial is removed; `?houses=chattel|gable|bermuda|stilt` still
  shows one family everywhere (not in the full game). Dev: `__game.families(x, z, [fams])` lays out each family's buildings on a raft.

## Tama, a feel-good starter town (2026-11-28)
- Owner: "Make Tama look more colourful and welcoming, since it is the safe zone and first harbour". Tama keeps the chattel family but
  with its own kit (`housefamilies.js tamaKit`): seven bright wall paints, a roof colour per house (red, teal, orange, blue, green), white
  fretwork, doors in a colour of their own, flower boxes under the windows, a potted plant either side of the steps, more door hoods.
- `world.js tamaPolish`: bunting strung across the street every few steps and a canopy of strings from a tall pole on the square, a
  white flower arch with bougainvillea where the street meets the landing, two more lamp posts along the street. The flags and blooms
  are the bright mood's (B), so they go when the town goes dark.

## Flora trial (2026-11-28)
- Owner: "Are there variations in the flora? If not, create multiple different vegetations and suggest how they should be distributed and
  which parts should stay bare". The answer: little (one palm model everywhere; broadleaf, mangroves, bushes, ferns only on some kinds).
- `src/flora.js`: eleven new plants (fan palm, royal palm, young palm clump, sea grape, agave, kadushi cactus, divi-divi, banana,
  heliconia, kapok, dune grass with morning glory), each split A (stays dark) / B (green, flowers) / D (dark extras). Built only in the
  showroom `__game.flora(x, z)` until the owner picks the distribution. Proposal: `docs/proposals/world/FLORA.md`, picture
  `flora_trial.png`.

## Flora grown in the world (2026-11-28)
- Owner: "Change the wall-like roots to something more realistic looking"; "keep the suggestions you made". The kapok's roots are
  curving, tapering buttresses with surface roots; the distribution in `docs/proposals/world/FLORA.md` is built (`flora.js plantIsland`,
  `palmStands`; `world.js decorate`, `palms()`, `tamaPolish`). Details and what stays bare: FLORA.md, "Built".

## After the three reviews (2026-11-28)
- Owner: do the review's danger, economy, ship-look, story and open-sea changes; suggest water hazards (no reefs, no whirlpools) and
  late-game goals; check only the full game from now on.
- **Danger** (`systems/danger.js`, `combat.js`, `traffic.js`, `main.js`): raider threat by water (home 0.6, Cays 0.85, Crown and Guild
  1, Reef 1.25) rising by half over the first 30 days: more hull, 9-13 a shot times the threat (was 7-10 always), truer and faster.
  A hit can set the deck alight (28 %, less per hull level): smoke from the deck, 1.4 hull a second until it is out (rain, hands, hull
  shorten it). A hostile raider within 7.5 of a ship under 3.5 speed for 3.2 s boards: 15 % of the gold and a crate (a raider that sees
  a ship lying still stops circling and comes alongside: `traffic.js`). Checked headless: Reef schooner hull 65 at threat 1.25, the anchored
  Gull boarded (400 to 340 gold), the deck set alight; coir in the Crown 36, four sold, 26. Storm wear
  7 + 8 x dread. Mara calls the fire and the grapnels once.
- **Economy** (`systems/trade.js`): each crate sold lowers that good's price in that water by 7 % (to -45 %), each bought raises it 5 %
  (to +40 %); the push fades 6 % a day. **Mood**: a quiet crew sails at 93 %, a sullen one at 82 % with a slower turn (`voyage.js`).
  **Sinking** costs a third of the gold, the whole hold, the stores down to a day, and the crew's spirits.
- **Upgrades on the ship** (`ship.js buildGearLook`): guns run out through ports (one a side more per level, red lids at 3), a broader
  rudder with iron pintles, a brass lamp at the masthead, a crow's nest (and the glass) for the spyglass, two hands on deck per crew
  level; a red reef band on the sail from level 1, the flying jib from level 2.
- **Story**: threads chosen per save (`threads.js pickForSave`, leaning to ones not yet had in this browser); `story_export.py` now
  reads foghaven, endgame, shallows and danger; the 11 gossip lines that copied greetings word for word are gone; 6 more dark passenger
  lines and 2 per region; explicit lines trimmed (the shrine carving, the counting rhyme, SHE RISES, the second throw, the bottle notes,
  the Eye's "knows your name", Mara's answering-machine line); the Dreams epilogue no longer echoes the Tune; the Perrin errand
  hints each have their own line; PAS "Do you hear the bell" reworded; the hands Bram Coyle (was Hask) and Nell Wick (was Ines) renamed,
  and each hand says one more thing after 8 days aboard.
- **Open sea**: sea life about twice as often (sealife CHANCE 0.25; dolphins, flying fish, whales sooner); the moon lays a dithered
  silver road on the water (`ocean.js`, `uMoonPath`); the fog bank shows as a low ragged band on the horizon from about 480 out and melts
  into the haze by 140 (`fogbank.js FogWall`).
- **Checks**: `npm run smoke` runs the full game only (`SMOKE_DEMO=1` for the demo); RULES 39a.

## Late-game goals, found cosmetics, the Drowned in marble, the Crown market, the Name Wall, the Ribs (2026-11-28)
- **Haven Hesk's great works** (`systems/foghaven.js` WORKS): once the people are back, three works at Hesper's board, each paid in gold
  and goods from other waters: a stone quay (600 and 3 coir: the Gull is made sound free when she ties up), new glass for the light
  (350 and 4 lamp glass: the light burns steady, the bank's horizon band is gone), a bell for the chapel (800 and 2 Crown silver: a
  night ashore cheers the crew more). All three: home port (going under within 1200 brings her here) and Hesper's gift, the
  lamp-room canvas sail (sea chest). The quay and the bell show at the harbour. `__game.fogHaven.works()` for tests.
- **The Captain's Charter** (`systems/charter.js`): four charters (Crown 1400, Cays 1000, Reef 1100, Guild 1200) at any harbour of
  that water once known there (2 deliveries). Each: that water's fine goods sold at any of its harbours, thriving or not, and 8 % more
  for what you sell there. All four: Ambrose Teague, charter master, comes aboard (two more crates of hold), and the Charter Road, red
  and white lit buoys every 180 from Tama's waters to the Sunken Street; on it storms do half the harm and the Gull is not lost to
  the deep. `__game.charter.all()` for tests.
- **Cosmetics are found** (`customize.js`, `chest.js findLook`): every paint, sailcloth, pennant and carving that was sold is a find
  now: a dug chest (45 %), a named wreck (55 %), any salvage (30 %), a taken raider (35 %). It goes in the sea chest; shipyards fit it
  free. Earned figureheads stay earned. The side goal reads "Fit something you found".
- **The Drowned in marble** (`housefamilies.js` classical; `world.js REGION_FAMILY.drowned`): weathered white marble, green bronze, old
  tile. Houses with a portico and pediment (one in three roofless), a stoa tavern with lamps, a temple on a stepped podium with a
  fallen column and a headless statue, a tholos with a green dome for the bell, an arched horreum with amphorae; tide lines and cracks.
- **The Crown market filled** (`villagestyles.js fillMarket`): striped-awning stalls between the house fronts, iron lamps, a bronze
  governor, orange trees in tubs, benches, goods and a handcart, two guns on the sea wall, and back streets of houses (with a stall now
  and then) so the plateau is no longer bare.
- **The Name Wall** (`landmarks.js`): a sheer white chalk cliff out of a low shelf of pale rock, taller than it is deep, a broken
  skyline of buttresses, rain streaks, rows of tiny marks to the top (gaps where some were scraped away), weed and fallen blocks at
  its foot.
- **The Ribs' breakers**: the flat black boards are jagged wet rocks with a dry top and weed at the waterline, and the surf breaks
  round them in broken foam.
- Fixed while testing: a work or charter done on day 0 read as not done.

## Patrons, the follower, region props, the two clue powers, passenger arcs (2026-11-28)
- Owner: "do commissions and explain how they work; do the gameplay changes how you see fit, improve the looks how you see fit; improve
  on the story part on your own as much as works".
- **Patrons** (`systems/patrons.js`, `jobs.js` carry type and `makeCrates`, `ui/harbour.js`): every harbour of the four waters and Tama
  has one named person (seeded, the same every game on a map) with a three-step story, shown on the board above the commissions under
  their name and trade. Six stories (the cook's wedding, the net-mender's widowerhood, the mason's wall, the naturalist's whale, the
  choir, the chandler's boxes). A step is a catch, fruit, lost crates, a raider, a sighting, or a parcel carried to another harbour (done
  when you tie up there). Steps pay 40, 60, 95 (more with the harbour's dread) and take one of the three commission places. The end:
  two deliveries' worth of standing and a find for the ship (else 60 gold); a line of what became of them stays on the board. Where the
  dread is high the last parcel's line goes wrong. Checked headless: Silas Vane at the second harbour, step one taken, done, step two.
- **The follower** (`systems/danger.js followerTick`): at dread 0.68 and over, more than 70 from land and not at dawn, a long dark
  shape comes up under the water behind the ship. A ship under way with the lamp lit it only follows (a better lantern keeps it
  further back); one lying still, anchored, or dark at night it strikes from below every 22 s of exposure: 9 to 16 hull (less per
  hull level), a shake, the crew's spirits. Mara once, then now and then. Checked: an anchored Gull at dread 0.85 lost 12.
  Storm wear is also 12 % less per hull level.
- **The two clue powers that did nothing**: CL-C2-a "Small numbers beside the black days" adds to every harbour's day line how many
  nights until the sea draws back (checked: "the sea draws back in 2 nights"); CL-L1-a "The lamps burn a little blue" turns the ship's
  lamp cold blue while the follower is near.
- **Passengers who come back**: Old Wendel, Pippa Fairweather, the quiet woman in grey and Pim remember you; on their second, third and
  fourth voyage their first line carries a small story on, and the last step goes a little wrong.
- **Story trims**: the Guild lamplighter's "It has to have something to watch" and the Drowned innkeeper's "It was kept" no longer
  explain. `story_export.py` reads charter.js and patrons.js.
- **Looks**: each water's props by the landing (`world.js regionProps`: Crown sentry boxes and shot, Guild paper-lantern strings, Cays
  painted canoes and a hammock, Reef salvage and an anchor, Drowned broken columns and a statue in the shallows); per-island ground
  colour varies more; the stair lanterns are no longer a perfect row; the Oil Press is taller and banded with a second stack, a
  column of smoke and a warm window; the errand tracker text has a shadow on the bright sea; the plenty and trouble houses (a house going
  up, houses shut up) are built in the harbour's family. `docs/STYLE.md` has a section on the harbours, plants and sea as of today.

## The full game rebuilt for playtesting (2026-11-28)
- `pocket-pirates-full.html` rebuilt (`python3 scripts/single.py full`, 23.9 MB). Found while checking it: the dev showrooms in main.js
  (`families`, `flora`) imported their modules dynamically, which split the bundle into a second chunk the single file cannot load from
  disk; they import statically now (one bundle again). Checked: the file boots from disk with no console errors into Tama's intro.

## Cohesion fixes from the review (2026-11-28)
- A pilot's saying for the Lid (`passes.js SAYINGS.lid`): an old salt at a harbour over 1100 out, after the first throw, while fewer
  than three waters are read: "Past the last wall the compass will not settle... A bell or a boat will do it."
- Mara's village painting (harbourlife.js FRAG_EARLIER) waits until her third memory piece (the blue door).
- Hesper names Old Sabe's real harbour (`harbourlife.js arcHome`), not a hard-coded "Galra".
- Upgrade cards name only the gates that stand; the Glass Lagoon saying no longer speaks of high water; CANON 2026-11-13's region rule
  marked superseded. The field guide's seams list is updated.

## Mercy: raiders strike and run (2026-11-28)
- Owner: "make the option that the raiders submit and try to flee and you have the option to let them go or hunt them down. This would
  also count as a negative." (`systems/danger.js` mercy, `traffic.js`, `storybeats.js onHitEnemy`)
- A raider beaten below 30 % of her hull strikes her colours (the flag comes down), stops firing and runs at her best speed. No menu:
  hold your fire until she is 230 away and she is spared (deeds.spared, +1 standing in that water, the crew a little glad); fire on
  her after she struck and sink her and she was hunted (deeds.hunted, half the gold, no Reef bounty, -2 standing in that water, the
  crew's spirits down, Mara once: "She had struck her colours, Captain."). The named crews keep their own ways (raiders.js).
- `state.story.deeds` is the start of the voyage's record of deeds for a reckoning at the Table (owner to choose the design).
- Checked headless: struck and fled with the flag down; got clear, spared 1; a second one sunk after striking, hunted 1, 29 gold.

## The judgement at the Table (2026-11-28)
- `systems/conduct.js`: a record of deeds (parcels and commissions, passengers, raiders spared or run down after they struck, ships fought, the Patience helped or robbed, Haven Hesk restored or lost, patrons' and residents' stories finished, hands who walked off, salt) scored as mercy and harm, never shown as numbers.
- At the Table Mara reads the page aloud first (main.js openTable, card THE BOOK), one line per kind of deed, worded by count.
- Conduct adds -2..2 to the book's weight on the last throw (total still within 3).
- Two new endings: **The Clean Page** (offered when no harm and mercy 30+) and **Lower in the Water** (forced, the only choice, when hunted 3+ or harm 20+; closes the voyage). Drafts.
- Harbours now and then say what is said of you after the first throw (`pierWord`, once per harbour). Hands who walk off are counted (`deeds.left`).
- Tested headless: both readings, both option sets, both ending cards; Lower in the Water sets `story.over` and shows the closed-voyage buttons.

## Less noise (2026-11-28)
- Owner asked whether the game is overfilled; did suggestions 1, 2 and 5.
- **Quota for flavour** (`ui/dom.js aside`, `asideOK`, `talkative`; `objectives.js Mate.aside`): one flavour line per 45 s at most, Mara and toasts sharing it. Moved onto it: passengers' ordinary chatter, seasick and banter lines; crew remarks (ate, rats, cat); the dock line (crew spirits, hands' later word, what is said of you); the cold quay; the buoy arrival; Mara's once-per-region line; regatta, migration, green flash and crew-smile remarks. Warnings, clues, story beats and feedback are unchanged.
- **Quieter with dread:** flavour is said at full rate below dread 0.3, then 60%, 35%, 15%, and not at all from 0.85, with the gap growing; the pier's small talk (tavern gossip, customs, tales, greetings) thins the same way.
- **Long toasts trimmed** to one sentence where they were flavour: Ambrose Teague's arrival, the half riddle, the wreck at low water, sinking, the figurehead, Hesper's canvas, the fisher's rumour, three Haven Hesk lines.
- RULES 9a.

## Night past the bright sea (2026-11-28)
- Owner: at night in stage 2, play the stage-1 night music through HOIST at high dread. New `nd_*` stems (night band + pad, DREAD 0.58,
  `tools/hoist` set `nightdread`, rendered from the decoded `n1_*.ogg`); they take the night band's place as stage 2 comes in, and stage 2's
  own stems rest at night. See `docs/AUDIO.md`. Preview in `docs/audio_previews/`. Not heard in game (headless checks levels only).

## Six named places (2026-12-01)
- Owner approved `docs/proposals/world/SIX_ISLANDS.md`: six rolled islands on seed 1337 become Saltwrack Point, Caravan Reef, Gloomhaven Isle, The Shimmering
  Depths, The Corpse Light and Dagon's Rest. No island added, moved or removed (island census compared with the baseline). `src/namedisles.js` (the places),
  `src/systems/namedplaces.js` (their hooks), one-line hooks in `world.js`, `interact.js`, `main.js`, `harbours.js`, `jobs.js`, `ui/harbour.js`, `voyage.js`,
  `chest.js` (three new remnants of the ring), `flora.js`. Adapted to canon: no tides (low-water nights), the Depths glow only dimly and only at night, no "it
  watches" line. Lines are drafts. Full game only. Ships: `src/islandships.js` (separate).
- **Wiring (2026-12-01).** Caravan Reef moved onto Harbour Perra's cell `4,-6` (x/z kept; patron, story and saved id are Perra's; `3,-6` is Spit Marto again);
  harbour spacing rule is now >= 160 (Saltwrack to Harbour Lorow is 165). The one passenger line naming Perra now names Port Monay. The six ships are moored by
  `traffic.js moorings()` (`main.js` sets `traffic.fleet`; full game, seed 1337): peaceful, solid, a dim night lantern, never in `traffic.ships`. The Ship's book
  reads names and kinds from the world, so old saves show the new names. `scripts/spacing_checks.cjs` added. The two stilt huts seen in the Saltwrack shot are the
  Free Cays' own regional decor (`regiondecor.js`, every Free harbour), left as they are. Gull (`ship.js`) untouched.
- **Gloomhaven's cave is deeper; its buoyed lane is one pair** (owner, 2026-12-02): the sea cave runs as an even channel from the mouth
  in past the isle's middle (`namedisles.js GLOOM_BACK`, `GLOOM_W`), under a thick roof that darkens the deeper it goes, to a black back
  wall; three pairs of lamps far in show how far it runs, and lumps of rock over the mouth replace the old slab. The Crown's buoyed lane
  keeps only the pair nearest the mouth at Gloomhaven (`regiondecor.js`); every other Crown harbour keeps its five.
- **Dev Studio: the six named places** (2026-12-02): F10, Places lists Saltwrack Point, Caravan Reef, Gloomhaven Isle, The Shimmering Depths,
  The Corpse Light and Dagon's Rest; one click puts the Gull off each (dev builds only; seed 1337).
- **Second round on the six places** (owner, 2026-12-02; CANON row of the same day):
  - **Saltwrack Point**: its stilt huts on the water are two, smaller, solid, after the owner's "Sunken Span" picture (thatch and tin
    roofs on log stilts, a rope-and-plank walk, a lamp post, a tied-up boat; `regiondecor.js sunkenSpan`, `namedisles.js saltSolids`).
  - **Caravan Reef** has no lantern of any kind (`noLamps`) and only trades: market and stores, and a board that keeps only the patron's
    story and what is already in hand (`NAMED.caravan.services`; `foghaven.js havenOpen`, `ui/harbour.js SV`).
  - **The Corpse Light**: no lamp lane; two iron lanterns high on the keep (the tower's top, the west wall) that are lit or dark in their
    own slow rhythm (`namedisles.js corpseLit`).
  - **Sea life keeps clear** of shores, piers and every solid (`src/seaclear.js`; `fauna.js`).
  - **The Red Widow outsails the Gull** (`raiders.js WIDOW_PACE`, `traffic.js`), and "not the one" disbelieved opens a second choice.
  - **Ghost ships of legend** (`src/ghostships.js`) replace the moored island ships; the Ship's book's "Half seen" page; Dev Studio summons.
- 2026-12-02: gold removed from the HUD (owner). The purse is one quiet line at the top of Orders; the harbour, shipyard and ship screen still show it. RULES 16, STYLE, DESIGN, DEMO_CHECKLIST updated. Removed `goldShown`, the onboarding 'gold' step and `#gold` CSS.
- **The harbour panel never scrolls** (owner, 2026-12-02): `src/ui/harbourlayout.js` lays the pane out after `renderHarbour` in one of four
  layouts to compare (A ticker, B Jobs/Info tabs with Tab, C accordion with ON THE QUAY folded, D week badges and a lore footer), picked
  with the small A B C D pill in the panel's header (remembered per browser). When the jobs outgrow the panel a ◀ 1/2 ▶ pager pages them,
  never a scrollbar; the shipyard goes two columns. Once the owner picks one, the other three are deleted (RULES 35).
  Also: every place now keeps a festival day (`world.js describeCell`), so a harbour made from another kind of cell no longer prints
  "on undefined (in NaN days)".

- 2026-12-02: the Harbourmaster's panel is now the calm layout the owner chose: Jobs and Info sub-tabs (Tab), one-line cards under small headed groups with counts, a detail strip for the card hovered or focused, one quiet week-and-quay line, at most about five cards a page; the A, C and D trials, the switcher and the `plus`/`minus` sprites are deleted.

- 2026-12-02: the Harbourmaster's board has four sub-tabs instead of two, each grouping what belongs together: Hand in (FINISH HERE, A LETTER, THE HARBOUR), Work (everything else: WORK, DELIVERY, COMMISSIONS, CHARTER, THE CUSTOMS HOUSE, the patron, PASSAGE), Word (RUMOURS, LOCAL CHART, ON THE PIER, the board's mood) and Info (the week and the quay). Each shows a count, an empty tab is not printed (one left: no tab row), Tab cycles, the last choice is kept until the harbour closes, a new docking starts on Hand in (or Work). `src/ui/harbourlayout.js`, STYLE section 5.

- 2026-12-02: the Harbourmaster's board wears the owner's pick D, pinned notices, as three trial looks to compare live (a dim `D1 D2 D3` pill in the header, kept in `localStorage['hoist-hb-skin']`, default D1): nailed notes, cork and twine, iron-bound. Wood board, paper notes with ink and brick-red pay, ruled-ledger detail strip, wood-and-brass buttons, the same skin on Market, Tavern and Shipwright, pink edges at dread; the speech boxes stay purple. CSS `HB-SKIN` in index.html, `paintSkin` in `ui/harbourlayout.js`, new 8x8 sprites (pin, seal, ironpin, twine, iron plates) and cork/grain tiles in `pixelui.js`. STYLE section 5.
- **The harbour panel's look is chosen: cork and twine** (owner, 2026-12-02, D2 of three trials): the other two looks (nailed notes, iron-bound)
  and the D1 D2 D3 pill are deleted (RULES 35); `index.html` HB-SKIN keeps one look, `harbourlayout.js paintSkin` sets `hbs` on `#harbour`
  (not in the demo), and `pixelui.js` keeps the pin, seal and twine sprites and the cork and grain tiles.

- 2026-12-02: **Demo fixes from the owner's play** (six):
  - **The first passenger goes to the nearest harbour** (`passengers.js makePassenger`: the forced offer of the Passage goal takes the closest harbour 150 to 1100 out).
  - **The sea shows further** (`main.js VIEW_FAR` 1.25 and `VIEW_NEAR` 1.2 over the palette and the region looks; `psx.js uHaze` 0.5 to 0.35, so low islands fog later): an island that faded out at about 220 now shows to about 300.
  - **The lamp is for the night only** (`oil.js lanternLit`: night > 0.35; fog and storm by day no longer need it or burn oil). **With the lamp out the night is as dark as the moon lets it be** (`main.js moonSeen`; `LAMP_OUT_FAR` 0.32 to 0.5 on a moonless night, up to 0.9 under a clear full moon; rain, fog and storm cloud take the moon away); the moonless night view (`NIGHT_VIEWS` Pitch dark) 0.2 to 0.26.
  - **The diver always comes, in open water, and the demo ends 15 s after him** (CANON 2026-12-02): the glimpse waits on the first throw, not on `demoEnd`, so docking first no longer loses him (full game too); it needs 30 s of open sailing (`openWater`: no shore within 90, no fog). In the demo the harbour voice speaks the number once (`story.endVoice`) and the end card follows the diver (`DEMO_END_AFTER`).
  - **A caught gust thins out** (`seaplay.js GUST_GONE` 4 s) instead of dropping to a third in one frame.
  - **Perrin's second letter is a sealed letter to carry** (CANON 2026-12-02; goal id `checkchart` kept, now "Carry his letter"): `storybeats.js perrinNote` picks a harbour away from Tama inside chapter IV's fog; docking there hands it over (`perrinLetterDock`, `LETTER_HANDED`). Old saves still checking the island finish as before. New lines (the note, the hand-over, Mara's intro and outro) are drafts for the writer.

- 2026-12-02: **The demo wears the cork-and-twine harbour board too** (`harbourlayout.js paintSkin` no longer skips the demo): the store
  page's harbour screenshot shows the board as it is. Cosmetic only; nothing from after the hut.
- 2026-12-02: **The second night band's bell is the owner's new take** (`public/audio/n2_bell.ogg` from `somber_night_Bell.wav`, through HOIST night2; same length and loudness within 0.3 LU; AUDIO.md).
- 2026-12-02: **The davit shows only with the diving bell aboard** (`gear.js` `H.davit`, `gearplay.js`): before, the empty iron arm stood at the starboard quarter on every ship, the demo's included.
- 2026-12-03: **Release trailers and store stills**: `docs/trailer/release/` holds a 20 s trailer (title, then only sailing through
  dawn, noon, Tama, rain, storm, dusk, night) and a 44 s cut for itch and Reddit (adds the board, a gust, fishing, probing, the chart, and ends
  on a "Free demo" card), all from the demo build with no dread. Seven HUD-on stills in `docs/store/screenshots/`, and the store covers without
  the menu prompt in `docs/store/`. Scripts there rebuild all of it (README).
- 2026-12-03: **At 1080p fullscreen the HUD stays 1x, as in a window** (`index.html`, the big-screen zoom; owner, from itch fullscreen: "no
  bigger hud, i dont want it to take up too much space"): the 2x interface starts at 2400x1300 again (as first decided on 2026-11-26), and the
  1800-2399 layout block is gone. The quest card no longer takes a second 2x of its own inside `#stats` (it drew at 4x on big screens).
- 2026-12-04: **Treasure finds, two new dig clues, and the chest reveal** (owner: "make the treasures more interesting than just money... all of
  them a possibility, so it is not too impactful but adds flavour"; "leave the wet sand for the sandy beaches... bearings and gulls for now";
  "a nice 3s reveal with a realistic but worn chest", three reference chests).
  - `src/finds.js`: about two chests in five hold ONE find besides the coin: a scrap of chart (a wreck goes on the chart as a rumour), a crate for the
    hold (sold on the beach when the hold is full), a patch kit or a plank, a log page (into Orders' notes), a curio (into the sea chest, `chest.js`,
    a remnant: kept or sold), lamp oil or shot; in deep dread, an oddity nobody will buy. The first chest (Perrin's) never holds one; the demo none.
    The words are drafts (RULES 6 and 9 kept; `story_export.py` run).
  - `src/digging.js`: a beach now has a clue, `BEACHES[].clue`: sand `damp` (wet and dry sand, as before), shingle `gulls` (gulls wheel over the chest and their
    shadows circle on the sand; scared up for a moment by every dig; the centre wanders, more when the shore lies), dune and mud `bearing` (each hole shows
    a drag mark pointing to the chest, in one of eight bearings; two holes cross; at depth a mark can point wrong). Tip key is now `tip:beach2:`.
  - The strike is no longer paid at once: for about 3.3 s the beach dims, the chest comes up out of a pit in the sand, the lid opens, the coin glows and the
    find rises out of it with its name under it (`REVEAL_T`; a key or click after `REVEAL_FREE` lets it go; holding E ends it too). It plays before the
    luck roll, which is unchanged. `src/chestart.js` paints it: three makes (oak and brass, iron frame, flaking paint) chosen per isle by its seed, each
    with its own wear. Bug fixed on the way: the old dig screen was closed in the same frame the chest was drawn, so the chest was never seen.
  - Checked in the headless browser (frames of the reveal for all three makes; the real first-chest dig end to end: reveal, +120 gold, no console errors;
    3000 find rolls with `apply()`); `npm run smoke` run (see the commit). Not judged: the feel and the timing of the reveal, and sound (RULES 40).
- 2026-12-04: **The chest, in 3D and in seven makes** (owner: "show me the chest designs in the world, low poly"; "make the chest smaller and give me more designs"):
  `src/chestmodel.js` is the dug-out chest on the island (replaces the plain box in `world.js`, `d.marker`), open, sunk and crooked, at 0.85 scale. Seven makes,
  the same in the dig screen's reveal (`chestart.js`) and on the beach, chosen per isle by `chestLook(d)`: oak and brass, iron frame, flaking paint (barrel lids);
  tarred sea chest, iron strongbox, driftwood crate (flat lids); faded blue coffer (barrel lid). No letters or numerals on any of them (RULES 6, 9).

- 2026-12-04: the lost sailor's wreck (lost_berth) now keeps no further off for 30 s after you meet it, then sinks (was 120 s / 150 s). Dig bearing marks drawn larger, white with a dark edge, so they read on pale sand.
- 2026-12-04: harbour paging (shipwright, market, board) is measured again after the panel and pixel font settle (400 ms, fonts ready): on a first open the pager arrows were left cut off. Not reproduced headless.
- 2026-12-04: the Quiet Hand tires of keeping company: 75 s unanswered (modals do not count), she turns away and asks again at a later meeting (`raiders.js COMPANY_T`; owner chose this over a give-up of another kind). Dev Studio (F10) has a "Digging and finds" section: the dig screen on sand, shingle, dune or mud, with any of the seven chest makes and any find kind (`rollFind force`). Lost-sailor buttons got labels. Dev single-file rebuilt.
- 2026-12-04: Dev Studio dig started a dig with no rt.dig, so main never ran it: the reveal stood still and the screen could not be left. It now sets rt.dig (key 'dev-dig', which main.js lets run without a target), closes the panel, and clears rt.dig when the dig ends.
- 2026-12-04: the Ribs' breakers (landmarks.js 'ribs') were 70 evenly spaced stations on a near-circle with white foam plates; now the lagoon's treatment (owner: too circular, white rectangles out of place): a lobed outline, rock clumps that crowd and thin, a few outliers, thin dim foam streaks. Still bars the ship (passes.js unchanged); checked from above and at sea.
- 2026-12-04: the Ribs' breakers less regular still (owner): stronger lobes, more crowding and thinning, 30% outliers up to 18 off the line, three skerry chains trailing off it; thin rocks everywhere so it still bars the ship all round.
- 2026-12-10: scale audit (owner chose C1 to C4): one unit is about 1.3 m. Rolled hills taller so peaks clear the masthead (jungle base height 4-7 to 5.5-9, rocky 6-10 to 8-13, `world.js`, `isleforms.js` lean; same rng draws, same map); rolled-isle lighthouses at full height (0.8 to 1.0, 12 tall); the hands on deck at villager height (1.0 to 1.26, `ship.js buildGearLook`); STYLE.md and the guide give the measured scale.
- 2026-12-10: the four monumental places (owner: "build them and they are exceptions to the rules"; `systems/megaliths.js`): the Floor in the Slack, the Colonnade and the Treads in the Dim, the Lintel in the Lid. Wordless scenery. Hooks: `ocean.js` calm box and floor shader, main.js (tick, solids, wind, the sky's hour, music hush), `audio.js` hush. Checked headless: screenshots of each, the calm box, the wind and hush in the Colonnade, the Lintel's hour and wind turn, a column pushing the ship out. Not checked: feel, sound.
- 2026-12-10: the Floor is now only still water (owner: "no grid and also no wind in this small part ... a calm water that is unnaturally in the middle of the ocean"): no pavement, shaft, post or kerbs; no waves, foam, streaks or gust patches, and no wind, in its 320 square.
- 2026-12-10: dread birds no longer pop in or out (owner: crows "should slowly arrive if close to an island and not just randomly spawn"; `fauna.js birdEntry/birdExit`): a bird that is wanted flies in from the far side of the island near by (from the horizon with none near), at least 95 away; one no longer wanted flies off 100 out before it is hidden; a gull that turns crow flies off as a gull and a crow comes back; a jump of its place (new island, the ring over the ship) is flown. Checked headless: dread 0.2 to 0.65 to 0.85, every arrival appeared 95 to 236 away, every leaving bird was hidden at 100, no bird changed kind in sight; smoke passed. Not checked: how it feels at real speed.
- 2026-12-10: the slow-burn dread and ten free-roam improvements (owner: "do everything but the ship's bell"; report https://claude.ai/artifact/AcLpMcSistrYB1ZHLsy7uA). New `systems/uncanny.js`: an eased scalar `rt.unc` = ((dread - 0.10) / 0.90)^2.6 on top of the dread, never replacing it. **Drift**, continuous with the dread (owner: "like Dredge"): warm colours drain first (`psx.js uDrain`, 0.07 at dread 0.3, 0.3 at 0.55, 0.55 at 0.8, a little more at night), the middle distance goes milky (fog near pulled in), and every minute or two the light dims for a few seconds under no cloud (`breath`). **Pursuit**, rare and deniable, one cue per few minutes, once a day each: one oar stroke answered late (once, with a ripple), the ghost wake (foam on your own track 4 to 9 s behind, no hull, from 0.33), the holding sail (a dark sloop at the edge of the haze that keeps your pace off a quarter, from 0.47), the mirror sail (sails your course mirrored in the wind, abeam, from 0.62); they stand down when the follower is up (`rt.follow` > 0.3). **Look astern**: what follows is still while the camera looks at it and closes a little while it does not; the follower (`danger.js`) gains up to 4 units unwatched (`rt.followBack`). **The 0.5 cliff spread**: each island turns dark at its own dread, 0.43 to 0.57 (`world.darkOf`); the asides fall off on a slope, not five steps (`ui/dom.js talkative`); weed slows and lies still before it drifts upwind, jellyfish fall into step gradually (`sealife.js`). **Tama's water stair gate** stands open once the captain has been past the Trade Belt (peak dread 0.45), changed while Tama is out of sight (`world.js setTamaGate`, `state.story.unc.gate`). Test flag `?unc=0..1`.
- 2026-12-10: seacraft (`systems/seacraft.js`, owner, same day): **the glass** (hold K): the view goes up to the masthead, narrows to 26 degrees (14 with the captain's glass) inside a round mask (`psx.js uGlass`), sees further through haze (not in the bank), and the far shapes' labels come up (`places.js labelsTick`); E with the glass up takes a bearing, a dashed pencil line on the chart for a week (`state.story.bearings`, `chartstyles.js`; never tied together, RULES 23a). **Working water**: at dawn and dusk below dread 0.3, gulls gather and dive 140 to 260 off; fishing under them bites at once and bigger (`rt.workWait`, `rt.workBonus`). **The wrack**: after a blow, four to six barrels and crates of wrack float downwind for three or four minutes (`seafeatures.js addFloat`). **Running dark**: the lamp out at night, raiders find you at 40% of their range and give up sooner, customs cutters and the Toll miss you (`traffic.js`, `raiders.js`, `rt.darkSight`). **Derelict salvage**: the middle waters' derelicts (dread 0.4 to 0.7) are searched in rounds of 8 s at anchor (E, "Search her", then "Search her deeper"), four rounds at most; each round pays more and may bring a find from the second on, she lists further, and the chance she settles and goes down with the round is 10% times the round; four derelicts a day; aboard one, the follower comes up from dread 0.56 instead of 0.68 (`danger.js`). **One more crate**: two crates past the hold lashed on deck (`trade.js DECK`): 6% slower and 0.12 lower in the water each; in a heavy sea one may go over the side and float 40 s. **Cat's-paw runs** (`seaplay.js`): a paw caught within 6 s of the last one's lift adds 4% (up to 12%) and the next paw comes sooner.
- Not verified headless: feel, timing and sound of any of it (RULES 40). Verified: boots with no console errors; drift values at dread 0, 0.3, 0.55, 0.8; each pursuit cue starts and ends; the glass view; working water; a bearing on the chart; deck cargo slows the ship; a derelict round pays and lists her; Tama's gate open.
- 2026-12-10: **the Edge is a hole** (owner; CANON 2026-12-10). `systems/edgeworld.js` rebuilt: a round hole, `EDGE.HOLE_R` 400 (800 across: 73 s at 11 u/s, 114 s half way
  round), its rim one smooth roll in 192 segments with threads of white water and spray, the wall going pale to black in 60 units and on down to a floor 1100 below.
  The sea inside the rim is cut away by 64 clipping planes in intersection (`ocean.material.clipIntersection`); the swell lies down over 160 units round the rim
  (`ocean.js holeCalm`/`holeCalmF`, `U.uHole`) and the water there draws white lip foam and thin streaks racing in. Eight things, none upright (`THINGS`), with 28
  pairs of red points (`eyesTick`: shut most of the time, open in two steps, may blink once; every 40 to 80 s all in sight at once); the post pass keeps
  saturated red out of the dread's drain while the Edge runs (`psx.js uKeepRed`). `systems/edge.js`: the pull runs to the middle; a thing is clear while it is
  near straight across the hole from the ship (`REVEAL`, in radians), so going round brings each out in turn; white mist first (`MIST_IN`), then plain islands
  within 120 of the rim are hidden and solid to nothing (`isl.gone`: `world.collide`, `main.js` visibility and shallows), ships over it are not drawn;
  `clearFor` refuses harbours, hand-made places, wrecks, shallow groups, the monuments and Haven Hesk, and tries a little to either side. A run saved with the
  old straight lip picks up as the hole. Checked headless (9/9: trigger, swallowed islands, pull, size, red points, out, over, old save, no errors) and
  screenshots by day and night. Not judged: the feel of the pull round a curved rim, and sound (RULES 40).
- 2026-12-10: the barometer dial by the wind ring is removed (owner: "remove the barometer"); the wrack after a storm stays (`seacraft.js tickWrack`).
- 2026-12-10: the Edge's red points flicker and look about (owner: "make them flicker and irregular"; `edgeworld.js eyesTick`): uneven waits (mostly short,
  now and then most of a minute, sometimes again at once), glances and long looks, a stuttering light that dips and drops out every 40 to 160 ms, a shut
  half way through, and the points jump about inside their halos (now and then a long still stare). Fixed on the way: the stair's pair stood at its foot,
  not its top. Checked headless: opacity and position change through a look, no errors; smoke run. Not judged: how it feels at full speed.
- 2026-12-10: the four monumental places spread round the deep sea (owner: "distribute the 4 landmarks better"; `systems/megaliths.js MEGA`):
  the Treads move east to (375, 1875), still Reef water and the Dim; the Lintel moves from the north to the empty east, (2100, 25), still
  the Lid. The Still Water and the Colonnade stay. Each site is open water at least 180 from a shore and 300 from a named place on seed 1337.
  The north (-250, -1975) and the south-west (-925, 1600) are kept for the two new non-Euclidean places (designs with the owner).
- 2026-12-10: two non-Euclidean places (owner: "do the suggested ones", from the design sheet; `systems/deepforms.js`, called from
  `megaliths.js`). **The Cistern** (the Lid, -250, -1975): a stone drum 44 across with one sea gate; through it the inside is a basin 300
  across, walls 124 high, forty arches, and the drum is gone; out through the gate you are back at its door. One more arch shows the hour
  outside on each visit; wind weak and the music thinned inside. **The Lattice** (the Dim, -925, 1600): dark prisms 90 to 150 tall through
  one another, drawn inside out; under sail it keeps its distance (520), it comes in only while the Gull lies still or it is out of view,
  down to 70; leave its water and it is back where it began. Checked headless: in, against the wall, and out of the Cistern; the Lattice
  holds 520 under sail and closes to 337 after a still spell; smoke run. Not judged: feel, sound, the jump at the gate at full speed.
- 2026-12-11: **the Averted** (owner: "add the averted but it slowly moves like a snake and does not just appear but slowly emerges";
  `systems/averted.js`, called from `megaliths.js`): a rare pale neck about 65 high with a hump, bowed away, in the open deep sea. It rises
  out of the water over about a minute, sways and glides slowly like a swimming snake, and is always turned away from you (it turns only
  very slowly in view, at once out of view). It sinks if the Gull lies still near it, and after four minutes anyway. At most once a day,
  two to four days apart, only past dread 0.5, in open water (120 from a shore, 500 from the deep places), with about one chance in four
  minutes while that holds. Checked headless: rises, turns away when you come round it, sinks when you lie still; smoke run. Not judged:
  how the sway looks at full speed.
- 2026-12-11: the Gull never goes under (owner: "it still dives into the water from time to time... the boat should never sink at all"; RULES 24f).
  Measured first: in storms and deep dread her rail sat under the drawn sea 7-20% of the time in a long offline run (2-7% of frames in the
  game), worst 2-7 units, because the float kept only a few sampled points above the true water while the sea is drawn on a 5-unit mesh
  (in a trough the drawn surface lies above the true one) and steep short seas buried the corners between the points. Now, last in
  `float.js rideWaves`, `keepDeckDry` puts the real deck and rails (`ship.js hullDeck`, 31 points) where they are drawn and lifts the
  hull until none is under the sea as drawn (`ocean.js drawnWaveHeight`) or the true water; other ships' decks the same (not one going
  down, not canoes). Pitch and roll are untouched (still up to 36 / 37 degrees in the worst seas). `node scripts/float_checks.mjs`
  checks it in calm, rain, storm and dread: 0% everywhere. Checked headless in the game too (calm, rain, storm, dread 1, dread 1 with
  a storm: 0% of frames). Not judged: how the lift feels at full speed; the founder beat (deepseas.js) is unchanged.
- 2026-12-11: the spyglass is aimed with no button held, and the stare (owner: "one effect that happens randomly once in the game, super rare").
  While the glass is up (K, or hold B on a pad) the mouse moves it with no button held, the cursor against the window's edge keeps it
  turning, a finger drags it, and the pad's right stick aims it analogue (`seacraft.js glassAim`, `GLASS_AIM`); sideways turns the view
  itself so the bearing agrees, up and down is the glass's own and settles level when it comes down. The stare (`systems/stare.js`):
  hold the glass three seconds on one island 170 or more away, near the middle of the view; each such look rolls 1 in 25, once per
  island a day, only from day 3 and past dread 0.15, and at most once a game (`state.story.stared`, RULES 8). It is answered with a blink
  and a silence, and the Gull lies 32 off that shore, bow on, sails in; never past the sea's reach, into a closed barrier or near the
  fog bank. Dev: `__game.stare('arm' | 'now' | 'reset')`, and Dev Studio > Time and sky > Stare. Checked headless: mouse aim, the
  armed stare moves her off the island she was looking at, no console errors; smoke run. Not judged: how the aim feels with a real
  mouse or pad (headless runs at a tenth of speed).
- 2026-12-11: a dead calm is easy to read (owner: "sailing with the wind but not moving"; picked "keep it, make it easy to read"). Becalmed
  (`weather.calm`, the wind down to 8%), the canvas hangs slack, the pennant drops down the mast (`ship.js place`, `ship.calm` from main.js)
  and the wind ring loses its arrow and its gold (`windmeters.js`, `hud.js windView.calm`). Calms come and go as before; G for the oars.
  Checked headless: sail fill 1.0 to 0.2, pennant down, ring redrawn, no errors. Not judged at full speed.
- 2026-12-11: the Cistern's way in can be seen (owner: "make the entry into the tower more visible, currently it's black"; `deepforms.js
  cisternOut`): the gate is framed in pale worn stone (jambs, lintel, a threshold just awash) that keeps its colour as the dread darkens, and
  the opening shows the pale haze of the basin inside, coloured from the fog and lit beyond the day (like the Treads' door), not black. The
  drum's stone is a little lighter too. Checked headless by day, dusk and night; smoke run.
- 2026-12-11: the four dark fallen blocks in the water before the Cistern's gate are gone (owner: "remove the black stones in front of
  the entry"); the way in is clear.
- 2026-12-11: the oars are faster and hold into a storm (owner: "increase the oars speed a little... in strong waters you cannot move with
  the oars at all against the wind"). Rowing speed 2.6 to 3.4 (`ship.js ROW_SPEED`, backing water 0.9 to 1.1); a storm's downwind shove on
  a ship under oars 0.6 to 0.2 of the full (`main.js ROW_HOLD`). Measured headless, rowing 16 game seconds dead into the wind, before to
  after (units/s): calm 3.7 to 4.1, rain 2.4 to 2.8, storm 1.1 to 2.0, dread 0.9 2.2 to 2.5, dread 0.9 with a strong storm 1.4 to 2.6;
  with the wind 3.4 to 4.3. Currents (`seaplay.js`) still carry her as before. Not judged at full speed.
- 2026-12-14: a ship against land or a wall gets off it (owner: "when being close to land, object etc, the oars dont move the ship at
  all", at the black drum). Two causes. (1) The collision (`main.js`, after `world.collide` / `pushOut`) took a tenth of her speed every
  frame whatever her heading, so on a fast screen the slow-building oars barely moved her; now only the way she makes into the obstacle
  is taken off (head-on as before, alongside she slides, turned away or backing water nothing), it is per second rather than per frame,
  and pressed on a shore the oars push off harder (`ship.js`, `blockT`). (2) Lost in the fog past the chapter wall (helm dead), she was
  pulled straight toward Tama; with the drum or an island in the way she lay pinned to it for good. Now she feels round it along its
  face (`storybeats.js fogLost`, `ship.blockN`). Measured headless at the drum: lost, rowing and sailing, she was clear and heading home
  within about 25 game seconds (before: still against the wall after 48). Not judged at full speed.
- 2026-12-14: two control fixes (owner picked 1 and 4 from the controls review). **Oars in sets the sail again**: `ship.setOars` remembers the sail she
  carried when the oars went out and the crew set it again when they come in ("Oars in, sails up" was untrue: she lay still until W); furled before,
  three quarters; in a gale at most half (`OARS_IN_GALE` 0.55, under the tearing lines); W or S takes over at once. **The camera on the pad**: the
  right stick looks round by how far it is pushed (`rt.padLook`), R3 looks ahead (V), and LB or RB held with the right stick up or down tilts the view
  (`rt.padTilt`, up looks up, as a drag) instead of zooming. Checked headless with a fake pad (half push turns, R3 resets, LB + stick tilts without
  zooming or turning, the stick alone still zooms, LB alone still looks) and the sail numbers; smoke passed. Not checked: feel on a real pad.
- 2026-12-14: the whirlpools are gone (owner: "remove the whirlpools from the game"). No spiral on the water, no pull on the keel, no
  warning toast or splash (`seafeatures.js`, `main.js`). The cell roll they used is kept as open water, so every barrel, bottle and shoal
  stays where it was on seed 1337. Nothing was ever saved for them, so old saves load as before. Captain Ruy now lost his ship on the
  shallows off the Pearl Banks, not to a whirlpool (`passengers.js`, `QUOTES.md`); `DESIGN.md` and the story export no longer list them.
- 2026-12-14: the Dev Studio is smaller and easier to search (owner: "add the new buildings as a shortcut, make it more compact so it's easier
  to find different things, add everything that could be useful to test"). A Find box filters every button and row and opens the sections that
  match; Open all / Close all; a quick row always in view (fix all, gold, clear, storm, noon, night, dread 0/1/auto, lift the wall, stop); smaller
  type. New sections: **Ship, oars and sail** (live speed, sail, oars, hull, fire, pressed on land, deck lift; oars out/in, sail 0 to full, tear,
  lamp, hurt, deck alight, bow on the Cistern drum or the nearest shore, a 20 s float check in a storm at dread 1), **Raiders, ghosts and danger**
  (the follower up astern or striking), **Dread and the strange** (dread presets, the stare with its state, summon the Averted with where it is,
  the Edge, the waking, the diver), **Places** (the six deep places, the Halved Isle, Haven Hesk and Hesk Light with the harbour's stages and
  works, the six wrecks, the three shallows, go to x z), **Story flags** (free and hutKnown ticks, set, read or delete any flag, the list of all).
  Checked headless: every new button runs without an error and lands where it should; the search finds the Cistern in both places; smoke passed.

## Sinking capture, F2 (2026-12-14, dev builds only)
- Owner: "a button or hotkey that I can use to capture when the ship is under water... so I can send it to you to analyze". `systems/sinkcapture.js`:
  F2, or the Dev Studio's "Capture sinking (F2)" (quick row and Ship > Float checks), downloads `hoist-sinking-<date>.json` and copies it (without
  the picture) to the clipboard. It holds the screenshot, position/heading/speed, the float state and keepDeckDry lift, weather, dread, time, seed,
  build stamp (`vite.config.js __BUILD_STAMP__`), every deck point against the true sea, the CPU's drawn sea and a JS twin of the shader's sea
  (islands read from `uIsl`, sandbank edges wandering), the hull's own vertices under that sea by height on the hull, the camera and its
  vertex-snap step at the ship, and the last 20 s at 20 a second. Checked headless from the dev single file opened from disk.

## The Gull no longer looks sunk in steep seas (2026-12-15)
- The owner's three F2 captures (dread 0.86-0.97, open sea): the deck never went under (lowest 0.12, the keepDeckDry margin), but the water
  stood over the whole upper colour band of the hull, up to the planking, and the bowsprit and stem dipped 0.4-0.66 into the sea ahead.
  Offline the colour line was under the drawn sea 20-30% of the time in storms and dread, 10% at full speed in a calm.
- `ship.js hullKeep`: the deck points plus the colour line down each side (kept 0.1 clear) and the bowsprit tip; float_checks now reads them
  and passes with 0% in every case. Cost: in the biggest seas the hull hangs clear of a trough a little more often (keel 0.3+ clear 47% -> 51% in full dread).

## 2026-12-15: lead audit and expansion (six lanes; report `audit-logs/2026-12-15/LEAD_REPORT.md`)
- Bugs where code sat after a `//`: the Guild relight now pays and is remembered (`interact.js`), named raider crews get their 1.4x hull
  (`raiders.js`), the lighthouse beam dust moves (`main.js`). The go-between's quay line says Nell. The frame loop asks for the next frame
  first, so one thrown error no longer freezes the game. The harbour sell button shows the true payout (`trade.js sellQuote`). Weekly price
  drift is hashed by name. A save just after the fourth charter no longer loses the charter master. Reef dawn rebuild sits behind `REEFS_ON`.
- `world.js` split: props to `worldprops.js`, Tama's finish to `tamapolish.js` (seed 1337 world identical, node-checked).
- Scale: Hesk Light's shed wall 1.05 -> 1.45, stilt house door 1.2 -> 1.4.
- Wildlife (`wildlife.js`): frigatebird, pelicans plunging on a school, manta leap, a surface school. Six wordless omens (`systems/omens.js`):
  the school that turns to face you, the high horizon, the moonless glitter, hung gulls, the Gull afar, all still. Dev: `__game.omen()`.
- The Cistern and the four places (`systems/deepbeats.js`): wider basin and higher walls each visit, the lagging hour, the old wake, the
  second gate; Still Water's ring, the Colonnade's extra column, the Treads below at night, the Lintel's other hour. Dev: `__game.deep()`.
- Smoke passed; 14 forced scenes ran without console errors; look and feel not yet seen in a real browser.
- Owner follow-ups the same day: S5 counts sea regions only (`clues.js regionsSeen`); Tama never refuses, it remarks (`harbours.js refuseAt`,
  `noQuestions`); the demo build is gone (`single.py` builds dev, full, mobile; RULES 29 retired); the card after the first throw lost
  "TO BE CONTINUED" and "End of the HOIST demo"; the five built HTMLs are untracked (`.gitignore`). Smoke passed.

## 2026-12-15: style and realism audit (report `audit-logs/style_and_realism_audit.md`)
- Rules: no faux bold/italic (`font-synthesis: none`, RULES 22); the passenger tracker uses the pixel arrow; the mangrove camp line no longer
  says "lid"; docs brought in line (demo gone, STYLE's Edge is the round hole, duplicate RULES 24b/24c ids now 24g/24h).
- Look: the dusk haze follows the pink horizon (`daynight.js` 0.5 -> 0.8).
- Realism: the moon crosses the south, opposite the sun (`daynight.js moonAz`); clear days see further (`palette.js` fogNear 90 -> 130,
  80 -> 115); dead calms are glassier (`weather.js` 0.75 -> 0.9); pier piles have a wet, weeded band at the waterline (`world.js`).
- Staged: longer, slower waves and more heel (after PR 20), a higher summer sun at low dread, wind sway, wind chop, shore wash, contact shadows.

## The bow meets the sea (2026-12-15)
- Owner: "make the water and waves interact with the front of the boat ... just like real life boats do"; of seven options he picked the
  spray burst and the living bow wave (no sound, no impact nod, no change to how she floats; RULES 24f untouched, float_checks still 0%).
- `float.js bowSea`: each frame, how deep the stem's foot stands in the drawn sea against its own recent level, and how fast the water climbs
  it. `push` (0..1) swells the bow wave (`wake.js`: longer, wider, brighter, and a lip standing up the stem); a climb past 3.2 u/s at a
  quarter speed or more is a `hit` that throws spray (`spray.js`, 12-46 flecks, one pooled mesh, wind leans them downwind). It replaces the
  three flat foam discs that lay on the water when the bow dropped.
- `node scripts/bow_checks.mjs` (offline, seconds): at full speed about 12 bursts a minute in a calm, 30 in a storm, 27 in the deep,
  43 in the deep in a storm; at 4 u/s almost none. Checked in headless stills in a clear-day rough sea; the motion and feel are not judged.

- Owner, same day ("improve on the wave realism as you see fit and let the followers shadow disappear by day"): `ocean.js` SEA_LONG 0.7
  (main swell and roller trains 1.43x longer), CHOP 0.7 (the short chop), WR 0.628 -> 0.9; heights unchanged. Fair rms slope 16.3 -> 11.7 deg,
  storm 30 -> 23 deg, storm period 18.8 -> 12.8 s; float checks pass, the keel leaves the water far less (storm 46 -> 34% of frames).
  Heel 0.16 -> 0.22 rad (`ship.js`). The follower's shadow fades in only after dusk (`danger.js`, `tod.night`).

## Art direction: weathering and implied horror (2026-12-15)
- Owner's brief: an art, lighting and atmosphere audit, then grounded maritime weathering and wordless, deniable wrongness ("birds
  circling but never landing", "distant lanterns that extinguish when approached", "identical ruined cairns aligned toward an empty patch
  of sea", "abandoned gear left mid-task"). Log, findings and rollback: `audit-logs/art_and_implied_horror_redesign.md`.
- Landed: the weathered waterline (`psx.js`); work left mid-task on abandoned islands (`world.js darkRuins`); the cairn rows and the Mark
  (`systems/mark.js`, `world.js darkRuins`); the gulls over the Mark (`systems/markbirds.js`); the lamp on a lonely shore (`world.js lonelyLamp`).
  CANON's section 3 had merge markers left in it (the slow burn and Edge rows); resolved with both rows kept.
- Open, not decided here: whether the Mark ever becomes a clue (it is scenery, like the monumental places); whether the lamp ever has
  someone beside it. Nothing explains either.
- Verified: build at every commit; `npm run smoke` passed; before/after stills in headless swiftshader. Not verified: a real GPU, motion,
  how the gulls' circling and the lamp going out feel at real speed.
- Seen from the ship (the owner asked whether the world felt more alive and whether the horror could be seen when it should): from the
  game's own camera only the lamp read. Five follow-ups, each its own commit: the Mark's gulls fly low (5 to 8.5) and cast dark chevrons
  on the water by day; the cairns are four, about 3.3 tall and pale, the last one awash at the waterline pointing out to sea; the
  half-mended net and the cold fire stand at the top of the beach facing the water; the lamp goes out once and is never lit again
  (`state.story.lampsOut`, RULES 8); palm fronds sway with the wind (`psx.js` sway, `Builder.sway`, the atlas repeats), the tavern's
  smoke is live puffs that drift downwind, and the shore foam brightens in a band that travels along the wind (`mats.shoreFoam`).
  Verified: build at every commit, `npm run smoke` passed at the end, ship-camera stills (gulls and shadows read at 30 off, the gulls
  alone at 60; the cairn row reads from the side at 30; the gear is small from the high camera and reads from low on the water), the
  lamp's state (lit at 170 and 70, out at 22, still out at 190, the flag saved; a night falling with the ship close never lights it),
  two-frame diffs for the fronds and the foam. Not verified: motion at real speed on a real GPU (the sway's strength and the smoke's
  pace are judged from stills).

## 2026-12-20: three endings played instead of shown
- The Tune Is Kept: `humGame` (eight flames, click, tap, Space or the pad's A; no fail, answers itself after 16 s), then `tuneShot` (a live night shot of the Gull off the Table, the ending's line over it, then the card's buttons over the live view, `#ending.live`). The Unseen Throw: `walkBack` (the ship sails herself away for 24 s with the camera on the aft deck, then the helm and the camera ease back). Your Seat: `seatroom.js`, a room of its own on a 400 x 225 canvas (visitors, the window's day, candles, someone else's die, your hand writing), then the existing last look from the hut.
- Scripted endings set `rt.endLock`: no helm, no HUD, no key, no gate fog, the fog drawn back (`rt.endClear`), Mara quiet (`endQuiet`).
- Open for the owner: the hum's eight notes are a draft; the room's pacing and the number of visitors (6); whether Good Dreams should get the same kind of shot. Verified: build, headless stills of the hum, the Tune shot, the walk-back and the room, no console errors. Not verified: motion, sound and feel at real speed on a real GPU; `npm run smoke`.

## 2026-12-20 (later): a scene for every ending, the hum with arrows, the Seat room in the game's kit
- `systems/endscenes.js SHOTS`: live scenes for tune, dreams, sleep, clean, rises, heavy (time, sky, dread, camera path, ships); the endings' own lines come over them and the card's buttons after (`#ending.live`). Lower in the Water now goes to the game-over still. `rt.endLock` also hides toasts and Mara (`body.endlock`).
- Hum: `humGame` is a minigame: arrows left/up/right/down = F Ab C Bb, tune L U R D R U D L; pad d-pad and on-screen arrows; no fail.
- `seatroom.js` rebuilt with `Builder`, atlas tiles, grime, the game's post pass; it floats over the water off the Table; the window shows the real sky, weather and boats, the clock running 4x to 38x.
- Known: the candle flames and pools read pale, not warm (additive colour in the linear pipeline); Long Sleep's first light is grey, not golden; the Lower in the Water schooner is hard to see at that range. Not verified: motion and sound on a real GPU, the whole flow by hand.

## 2026-12-20: palm fronds striped yellow (fixed), Gemini art prompt
- Bug: the wind-sway marker (commit c928625) was a whole number added to the uv `u`; it interpolated across each frond triangle and swept the texture over whole atlas tiles (yellow, white, brown stripes). Now `Builder` writes a `swayW` vertex attribute (0 = still, 0.25..1 = weight by height) and `psx.js` reads it. Checked headless on Tama (green fronds, no console errors); `npm run smoke` not re-run after this fix.
- `docs/GEMINI_ART_PROMPT.md`: a paste-in art-direction prompt for designing sprites and props with Gemini (look, palette, sizes, scale, dread versions, rules).

## 2026-12-20: The Drowned Canopy (a seventh named island)
- Built from the owner's concept sheet and part list: `src/namedisles.js` `canopy` (cell 13,-11 of seed 1337, replacing a rolled Drowned mangrove isle; `nmHeight` three tiers off the middle plus an even-width cove cut in the front, `nmColor` grey rock and a little moss, `nmDecor` eight mangroves with stilts, vines and pods, ruin columns in the shallows and on the ledges, a lintel across the cove mouth, a flat black face for the alcove, a night glow for the pods). `namedplaces.js` gives it its near line; `spacing_checks.cjs` now expects seven.
- Checked headless on swiftshader (front, cove, back, top views, no console errors; the island clear of its neighbours by 155). The spacing check's other failures (Caravan Reef 22, neighbour hops, seeds 2024 and 90210) are the same as before this change. Not judged: the pod glow at night, how it reads from the Gull's deck at real speed, solid columns (the ship can sail through the ruins in the shallows).

## 2026-12-20: The Black Mere, and both islands moved near home and made bigger
- `namedisles.js`: `mere` (cell -5,-1, a ring of rock with a gap facing home, a slab arch behind, a peak rear-right, a flat black pool disc, 14 gnarled trees, 7 blooms of two petal rings tipped to the pool, lily pads). `canopy` moved from cell 13,-11 (S4) to cell 0,5 (Rock Bela, 530 from home) and both scaled by 1.2 (`K`). `regiondecor.js` leaves both alone (no lamp lane, stake or tower). `namedplaces.js` gives both a near line. `spacing_checks.cjs` expects eight.
- Checked headless on swiftshader (front, three-quarter, top, back; no console errors); the spacing check's only failures are the ones it had before (Caravan Reef 22, neighbour hops, other seeds). Not judged: night, real-speed feel, the blooms' read from the deck. The ruins and the Mere's rim are not solid. The old rolled island at 13,-11 is back.
- The Black Mere's pool now fades in seven flat bands from bright teal at the ring to black at its heart (owner: no cut between dark and bright). Smoke passed.

## 2026-12-20: The Bent Palm Cay (two looks, one footprint)
- `src/bentpalm.js` (new; imported by `namedisles.js`): terrain (`bentHeight`: sand crescent, a cove cut into the front, a plateau on the back arc), colours, and `bentDecor`: shared props always (plank ring, brazier pedestals, vines, cliff wedges, boulders at the cove's mouth) and three pose sets in `extra.states` (palms, drum, door, tipped wedges, dark cove, void plane). `bentStage(i)` picks the pose from `world.gctx.dread` (added in `main.js`) and `isl.isDark`; `setDreadLevel(level)` / `window.__bentDread(level)` overrides it for testing. `regiondecor.js` leaves it alone; `namedplaces.js` gives it a near line; the spacing check expects nine.
- Checked headless on swiftshader: cosy pose, middle pose and (with the dread forced to 0.85) the dark pose; no console errors; 123 clear of its neighbours; the spacing check's failures are those it had before. Not judged: night with the braziers, real-speed feel, how the cove reads for anchoring (nothing stops a boat coming in; nothing is solid on the island's props).
- Known rough edges: the pose change is a switch between three built poses, not a smooth morph; the plateau is a flat table with its rock face hidden by the wedges; the cove reads smaller than the sheets' 20 by 16.

## 2026-12-20: The Bent Palm Cay is dockable
- The five boulders at the cove's mouth are gone. `world.js shoreR` asks `bentpalm.js bentShore` so the shore falls back to the cove's inner edge in front (the foam outlines the sand and `collide` lets the ship in); `bentHeight` now measures against the island's own radius. A timber pier (deck, piles, bollard) runs along the cove's left side, clear of its middle. `namedplaces.js bentInteract / bentAshore` (wired in `interact.js` like the Depths' bell): within 15 of the pier head, "[E] Tie up at the pier", a 2.6 s walk ashore and one line. Seed 1337 only.
- Checked headless: the Gull parked beside the pier head at 17 from the island's middle, the prompt shown, the pier and cove in a screenshot, no console errors. Not judged: steering into the cove by hand, a berth for two or three boats at once (nothing is solid there), the pier in the dark pose.

## 2026-12-22: The Eclipse Rift (She Rises sky)
`src/eclipserift.js`: a 320x180 pixel renderer (nine palette colours, 4x4 Bayer dither, no blur or gradients), nearest-neighbour upscaled. `setEndingPhase('opening'|'loop'|'ending_lock', t)`, `eclipseOpenAmount`, `pinpointActive`; uses `eclipse_rift_sheet.png` (6 frames) if present, else draws procedurally. Shown over the live view in the She Rises ending (`endscenes.js riftOverlay`), locked when the lines end.

The loop and the lock now use the painted six-frame sheet (`src/eclipserift_sheet.js`, embedded as a data URI like the end cards; Gemini's frame timeline); the opening stays procedural and dissolves into it by a 0.5s ordered-dither. The Gull is drawn over the sheet so she keeps her bob.

**The Eye is now the Eclipse Rift, in the world** (2026-12-22, owner: not a separate scene): `abyss.js` draws it on a plane far out behind the sea (the horizon cuts it), as the old Eye was, from `eclipserift.js` in its `sky` mode (no sea, no Gull, a dithered clear edge), 12 frames a second: opening 2s, then the painted loop. The old Eye's meshes are gone; the full-screen overlay in `endscenes.js` is removed. Test: `__game.abyss` (`solo='leviathan'; startEnding(true)`).

The Eye's opening is stretched to 6s and it is fixed in the sky once placed (abyss.js eyeFix), not following the camera. (2026-12-22)

She Rises (2026-12-22, owner): no end picture any more (gameOver 'rises' shows none); after the Eye opens a black spreads from it over 30s (abyss.js blackMesh, dithered, behind the rift) until it is the whole sky, held 1.5s, then the title's two ways. The white flash is for the non-final waking only.

She Rises flow (2026-12-22, owner): no card and no button. The scene and its lines play, the camera eases back to the ship (4s), 5s later the Eye opens (main.js showEnding), the sky goes pure black over 30s and a stepped black dims the whole picture (sea, ship) by the end (abyss.js dim), then the title's two ways.

She Rises (2026-12-22, owner): the Gull is in the scene from its first frame (SHOTS.rises ship: true). The Eye opens slowly as a rift over 10s: a scar draws down the sky, parts into a slit, the eclipse and its rings grow out of the slit (eclipserift.js riftState, the sky mask grows with it). The full-screen black is gone: the eye's own dithered black spreads and its dark rings scale up until they cover the whole sky (sea stays).

She Rises: the black is now a sky dome that rides with the camera (abyss.js dome): covered by angle from the Eye, wandering and dithered, it creeps round both sides and meets behind the player over 30s. (2026-12-22, owner)

She Rises now ends in a waking (2026-12-22, owner: no end screen, no Begin again): the screen goes down into the black, then the ordinary waking: morning off Tama, dread 0, calm clear weather, the voyage open again (st.over cleared; main.js onRise, abyss.js). NOTE for CANON: She Rises is no longer a closed ending.

## 2026-12-22: The Ribcage Atoll
`src/ribcage.js`, built to the owner's images and part list (island 30 across, pit 14.5, 12 ribs up to 14.5, hut 2.6 x 1.8 x 2.2, their colour key, bone and sand set brighter so the baked light lands near it). Takes the rolled jungle isle at cell -1,4 (446 from home, south). A notch lets the sea in to the pit; nothing is solid beyond the shore line. Not built: the list's horizon islet (real islands stand there), a sea of its own colour (the sea is the region's). No near line or ashore: none was given. The chart blurb is Claude's, for the owner to change. Spacing: 97 clear.

**Ribcage Atoll, three times the size** (2026-12-22, owner): 90 across, ribs up to 43.5, pit 43; hut and crates only 1.8x (people-sized); moved to the rolled atoll at cell 3,7 (850 from home, open water); cell -1,4 has its rolled jungle isle back.

**The skull fish** (2026-12-22, owner): `FISH` id `skullfish` (`only: 'pit'`), portrait in `fishart.js`. The Gull sails into the Ribcage Atoll through its notch (`ribcage.js ribCollide`, used by `world.js collide`); the black pool is now drawn and flattened by the sea itself (`ocean.js WATER.pit`, `uPit`), not a disc. Errands never ask for a fish with `only`.

## 2026-12-22: a painted look, trial on Tama
- The owner asked to try the style of two reference pictures (pixel-textured low-poly) on Harbour Tama. `src/painted.js`: a second atlas with the same tiles painted with more tones, a ground texture painted per island (ragged beach, calmer turf, cast and contact shadows baked from what stands on it), and a dark-foot, warm-top gradient on every model. The ground's triangles and every prop are where they were. `?painted=0` shows the old look (not in the full game, where the trial is on).
- Not done in the trial: bigger landmark silhouettes, less clutter, shadows on the water, the ship and people. Not decided: whether it rolls out; `STYLE.md` is unchanged until it is.
- Verified: build, `npm run smoke`, headless stills before and after (`docs/proposals/world/tama_painted_trial.png`, `tama_painted_night_street.png`) by day, dusk, night and high dread. Not verified: motion, shimmer and load time on a real GPU.

## 2026-12-22: Tama calmed, and the painted look goes to main
- The owner: "calm tamas clutter and then push it to main". On Tama only, with the painted look: no grass tufts (the painted turf has its own), half the flowering trees and square flower beds, one hedged garden of three, no vegetable rows, nets, fences or extra stacks, two quayside piles of six, no washing lines between houses (the one by the street stays), no bunting across the street and half of it round the square. What is left out is still built into a buffer nobody draws, so every random draw and everything that stays is where it was. `?painted=0` shows the old, full Tama.
- Verified: build, `npm run smoke`, headless stills (`docs/proposals/world/tama_calm.png`). Not verified: motion, shimmer and load time on a real GPU.

## 2026-12-22: the painted look on five more harbours
- Velto, Little Belll, Little Fen, Port Monia, Port Perto, one a water (not the Drowned). The record: `PAINTED_ISLES` in `src/painted.js` and `docs/proposals/world/PAINTED.md`. Each keeps its own ground colours; their village styles' casks, crates, coils, racks and fences are thinned, and washing lines between houses are gone.
- A painted island costs more to build when it loads: about 80 to 130 ms headless against 25 to 60 before. Watch for a hitch.
- Verified: build, `npm run smoke`, headless stills (`docs/proposals/world/painted_five.png`). Not verified: night and high dread on the five, motion, shimmer and load time on a real GPU.

## 2026-12-22: Gloomhaven redesigned (on main the same day, owner)
- `src/gloomrock.js` replaces the stacked roof lumps with an arched vault with hanging teeth, two curved horns over the mouth (a lantern hung from the whole one), banded stacks round the sides and back, three lanterns in the arch; the cliffs are banded in layers. The village, cave channel, pier and lanes are where they were.
- Verified: build, `npm run smoke`, headless stills (`docs/proposals/world/gloomhaven_redesign.png`). Not verified: high dread, sailing round it by hand (whether the ship or camera clips the horns), motion.

## 2026-12-22: sun shading on the painted islands; a style sheet for the rest
- `src/painted.js`: painted models and ground are lit from where the sun (by night the moon) stands, warm lit side and cool shade; the ground's cast shadows are baked for morning, noon and evening and blended; cloud and deep dread weaken it. Unpainted islands, ships and the sea are as before.
- `docs/proposals/world/PAINT_STYLESHEET.md`: how to paint an island to Tama's standard, for when the owner says "rebuild them".
- Verified: headless stills of Tama and Gloomhaven at four hours and under full cloud; load times (Tama 151 ms, Velto 92 ms headless). Not verified: how the shadows move in real time, frame rate on real hardware, the deep-dread look.

## 2026-12-22: every island painted and finished
- `src/painted.js`: on for all islands; painted ground on gentle ones, sized to the island.
- `src/harbourfinish.js`: per water, paving, front yards, landing, pier rails, two lamps, trees, palms, bank grass and one feature. `src/wildfinish.js`: a pass per wild kind; landmarks and named isles get shore stones and tufts only.
- Verified: all 297 islands within 20 cells build; headless stills of one harbour per water and one island per kind; `npm run smoke`. Load headless: harbours about 150 to 210 ms (worst 297), wild islands 6 to 55 ms. Not verified: the other islands by eye, walking ashore on the changed ones, frame rate on real hardware, motion.


## 2026-12-22: lead design spec (design only), and four named isles left as the owner drew them
- `docs/proposals/LEAD_SPEC.md`: decisions, subagent briefs, sea and foam spec, ships and animals, files and rollback. Nothing in it is built.
- `src/wildfinish.js`: adds nothing to the Ribcage Atoll, the Bent Palm Cay, the Black Mere or the Drowned Canopy. The all-islands pass had put 518 triangles of stones and grass on the atoll.
- Verified: build, `scripts/isle_checks.cjs`, `npm run smoke`. Not verified: the four isles by eye after the removal.

## 2026-12-22: lead spec, parts A, C and E1 (sizes, foam, baseline)
- Five sizes for rolled islands: on seed 1337, within 45x45 cells, 44 grown and 85 shrunk, none moved, land -0.33%. `scripts/lead/check_sizes.mjs` checks it; it fails one line by choice (8 half-size sandbars over three seeds use up to 12% more triangles).
- Sea foam: true coastlines for the surf, churned water behind sterns, foam at posts and stacks. Cut after the first stills: rings round still hulls.
- Baseline before both: `docs/proposals/lead/baseline.json`. It also shows the all-islands painted pass added about 40% triangles to rolled islands (mean 2401 to 3358).
- Before and after: `docs/proposals/lead/`. Not verified: frame rate on a real graphics card, old saves beside a grown island. The biggest mangrove islands look bare in the middle.
- Part B, sun shading in four dithered bands, now also on ships, sails, flags and birds (`painted.js sunModel`). Seen in stills at noon, low sun, night and dread 0.8 on two headings. The Gull's hull is about 16% darker at noon. Not seen: the switch back to baked light at the Edge and in endings; the Cistern does not switch.
- Twin-peaked jungles never grow (one reached 7,736 triangles; the limit in `isle_checks` is 6,790, now at most 6,061). Old saves: 928 spots inside grown islands all end in open water (`world.collide`).
- Part D, jetty rowboats (`rowboat.js`, 117 triangles) and bent wings for gulls and crows (`fauna.js flockModel`, 31 and 38 triangles, no new draw calls). Seen in the game: the boat in calm and storm with no water inside, both birds through a wing beat. The Mark's gulls and the omen's hung gulls keep the old shape on purpose.
- Foam at pier and jetty posts cut after the stills: posts are thinner than a foam texel, and it came out as a blocky white shape.
- Final audit (E2, `docs/proposals/lead/audit.json`, `audit.png`): build, island checks, smoke, triangles, CPU and the edge cases pass. It found one fault, fixed: the Gull's light jumped in one frame as the Edge began; it now drifts over six seconds (`painted.js paintSun`). Not tested: a real graphics card or phone, the light switch in the ending scenes.
- "Green water comes over the bow" showed again and again in a storm on the first day (day 0 read as "not told yet"): fixed in `deepseas.js`, it shows once.
- Look review after the redesign (stills of every landmark, named isle and megalith). Found, not fixed: the Governor's Fort and the Dark Tower are buried in their own hills (built from y 0; hills 11.5 and 14.7 high at the middle, fort 7.5, tower 12), in the old look too. The Oil Press house and Ilse's Rock are generic layered cones. Wrecks at sea, the rowing boat, island ships and named raiders are not sun-lit.
- 2026-12-23, what no longer fitted the painted look (owner: "Do all, but start with the easiest"):
  - Sun shading on wrecks, floating cargo, the ship's boat, the bell and the four named raiders. The island ships are only ever seen as ghosts and keep their ghost look.
  - Six landmarks built again (`landmarkbuilds.js`). The Governor's Fort and the Dark Tower had been buried in their hills since they were made, the press house and the Customs Pier half buried. Their states (second window, slit, shaft, doors, lamps, fires) work as before. The Press's blue lamp can be seen for the first time.
  - Houses in every harbour but Tama and Haven Hesk have their region's own doors, sills, corners and steps (`housefamilies.js FINISH`).
  - Teo's shelter and Ilse's rocks lean the same way, one toward the other: a small echo of how they play, no new story.
- 2026-12-23, the other harbour buildings (owner: "Fix the other buildings and remove the top windows in the free cays houses"): taverns, churches, bell towers and warehouses of all five house families have the painted finish (`housefamilies.js FINISH_B`; not in Tama or Haven Hesk). The Free Cays' houses, taverns, churches and warehouses have plain gables; no other region changed.
- 2026-12-23, lamps in the Free Cays' lower windows after dark (owner: "Light lower windows"), since the windows under the roof are gone: houses and taverns, two drawn layers per harbour (`world.js litWindows`).
- 2026-12-23, no windows under the roof in the Reef and the Drowned either (owner), sunken roofs, wells and Saltwrack Point's tin-roofed hut included. No lamps were added in their place there.

## Ten sea creatures, each in its own water (2026-12-23, owner: "10 new fishes or sea creatures that are found in specific zones and can be caught")
- `src/fishing.js`: a species with `at: { regions, zones }` bites only there (`livesHere`); its hours in `HABITAT` are a liking, as for the others.
  Pufferfish (Home Sound, shallows and harbours, day), flying fish (Free Cays and Reef, open water, day), blue crab (mangroves, late day),
  seahorse (ring-island lagoons, morning), spiny lobster (Crown, rocky shores, night), parrotfish (Reef, shores, midday), octopus (over
  wrecks, evening), lamp squid (Lantern Guild, open water, only at night), hermit crab in a thimble (the Drowned, close to land), oarfish
  (deep water, night).
- Learned as the others are: by fishing, or by asking the fishers at a quay (one line each). Never asked for by a board or a patron.
- Portraits: `src/fishart.js` and the new `src/seaart.js`; sheet `docs/proposals/sea_creatures.png`. The Catch book counts 22 species (the dark ones are not counted);
  a card's picture stands at the left so the price no longer prints over wide ones.
- Checked at real places in the running game: in its water at its hour each is about 8 to 42% of the bites (less for the octopus in high
  dread), and none bit in open Crown water in 4000 tries.

## The interface kit (2026-12-23, owner: "a stylesheet for the ui for gemini as well as all the sprites that are used for UI and HUD")
- `docs/uikit/`: `HOIST_UI_STYLE.md` (the guide), `hoist-ui.css` (the interface distilled into one stand-alone sheet), `demo.html` (its parts).
- `tools/uikit/export.cjs` reads 160 sprites out of the running game (nothing redrawn) and photographs 16 screens; `sheets.py` makes the
  labelled sheets and a text copy of the small sprites. The sprites are not kept in the repository (RULES 24): run the two to make them;
  the stylesheet and the demo expect `sprites/` and `fonts/` beside them. The game itself does not use any of this.

## The owner's icons and bite ring (2026-12-23, owner sent two pictures: "Replace the icons and the fishing ring")
- `src/iconart.js`: 45 icons, the board's three pieces, 15 chart signs, 10 sea sketches, the save ship and the bite ring, as text (a colour list and one
  letter per pixel), read off the owner's pictures by `tools/iconart/extract.py` on their own pixel grid. The game still ships no image files.
- Icons are shown one to one at about 28 px (7x7 at 3x before); stars, pips, ticks and lines of small text use a 14 px drawing of the same icon.
- The bite ring (`fishing.js drawRing`): the brass, ticks, curls and hub are still; the marks, the meter, the needle and the water's colour are drawn
  live, and all of it turns magenta when the catch is wrong. The rules of the ring are unchanged.
- The wind dial has the new needle: its bright end points where the wind goes, the dull end where it comes from (the picture's needle was the same
  at both ends, which would hide the direction). A dead calm shows two faint rings.
- "Whales, going east" was a shoal of fish on the sheet; it is now three of the owner's whale, all heading east (owner: "Yes please").

## The icons turn with the dread (2026-12-23, owner: "have a clean version that slowly gets more eerie with higher dread")
- 16 icons (coin, moon, both clouds, storm, heart, flag, sail, fish, coconut, cannonball, star, lamp, diving bell, boat, crew) have a clean drawing. The
  owner's eerie one comes in piece by piece in four steps, at dread 0.28, 0.42, 0.56 and 0.72, and goes again on the way home; pink only from
  the third step. `src/iconeerie.js`, made by `tools/iconart/eerie.py` (run it after `extract.py`); `pixelui.js eerieIcons` sets `<html data-eerie>`.
- The curls on the bite ring and round the wind dial gather with the same steps. A wrong catch still shows all of the ring's at once, in magenta.
- The lantern's glass has its yellow back (it was lost when the icon was cut out).
- Kept in the coarse, chunky drawing on purpose (owner, 2026-12-23: "keep the low pixel low poly artstyle for the rest, it seems cozy"): the 12 speakers' portraits and Mara's three (4x), the ten things out of a chest (3x),
  the cast meter, the wind dial's rim, and the oil drop.

## The eight fixes from the world review (2026-12-23, owner: "Start the eight fixes")
- **Free Cays, stilt houses** (`regiondecor.js`): about half the size, one to three to a harbour in a group on one side, each harbour's own; off the wild isles
  15% instead of 60%; a deck, a ladder, small lanterns under the eaves. The canoes on the water have pointed ends.
- **Crown signal mast**: 14 high instead of 27, the yard across the way in, the pennants in their own colours (they were cut from the red flag tile);
  still one per game hour left. The Governor's Fort's and the Customs Pier's flags are blue.
- **Lantern Guild at night**: windows front and back, a lantern by most doors and the paper lanterns on the quay burn from dusk to dawn (`world.js litWindows`,
  `housefamilies.js guildPane`); the lamps on floats lost the black lid that hid them. Haven Hesk keeps its own lights.
- **The Ribs**: the ring of 48 equal white bars is now broken water in uneven knots (`passes.js makeRibsRing`); its sets and lulls are unchanged.
- **Teo's Sandbar and the Cup**: bright painted sand; a driftwood mast with a rust-red cloth, a taller pole with a bigger cloth.
- **The camera by the Colonnade, the Treads and the Lintel** sinks toward level by itself (`camera.js megaTilt`): only while the view looks that way, slowly,
  and not for 12 s after the captain has moved the camera.
- **Three more treasure isles** in the inner sea, seed 1337 only (`world.js FORCED`, `only`): cells -4,-4 (Crown), 1,5 (Reef) and 6,-3. Nothing else moved.
- **One story, one harbour** (`patrons.js HOME_OF`): Tama the wedding, Galra the choir, Lorow the widower, Caravan Reef the chandler, Port Galia the
  naturalist, Haven Loron the mason. The other harbours keep their ordinary boards. A story begun in an old save stays where it was, with its name.

## The seven seats, written (2026-12-23)
The owner decided the six sailors and their last errands (CANON, 2026-12-23). `docs/proposals/SEVEN_SEATS.md` holds the stories and every
draft line: meetings, errands, the one remark each, the people who waited, harbour voices, Mara, the Table and the Ship's book. Words only: no code changed, and
the game still plays the older patron stories. Later the same day the owner added
the keepsakes and a ninth ending, The Last Errand (all six seated), and ruled that whether Mara can see the six is never answered.

## The seven seats, built (2026-12-23)
The six stories are in the game and replace the patron stories (`systems/patrons.js` is gone). Each person has a small place of their own beside
the pier, which changes with every errand, and stage pictures on the card, drawn by the game (`seatart.js`); nobody is ever drawn (owner).
The Table has three chairs a side, the six things on the wood, and candles. New ending, **The Last Errand** (`systems/lasterrand.js`): the die goes
round, each says one thing and goes, a candle goes out with each, footprints run down to the water, first light comes in; the last throw is yours. The voyage goes on after.
- The board puts somebody with a story before all other work; it used to sit on the last page.
- Fixed on the way: a ship exactly on a pier's centre line was thrown 3,800 units away (`solids.js pushOut`).
- Checked headless: all six stories from first word to keepsake, the Table with three and six seated, the whole ending through "Keep sailing", the six places by day and at night. Not judged: sound, pace and feel.

### 2026-12-24: the island is the menu (a trial at Tama)
- `src/ui/harbourplaces.js`: at Tama the ashore screen has no panel until you choose a place in the world. A place's button lies over it on the
  screen; its name shows on pointing, on a key, and until you have been inside once (and while an early goal sends you there). Keys: 1 to 5 from left to right, left and right to step,
  F fills up, E or Esc goes back and then sails. The pad moves over the same buttons.
- One place, one small panel: the three offers worth most at that moment (`WORTH`), the rest behind "Everything else", which is the old panel for that place.
  Nothing buys or pays there: `ui/harbour.js` draws its panes as before and the rows are moved, handlers and all.
- The kitchen goes straight to what Hollis has to say; its stove smokes while she has something. Rumours moved from the board to the tavern.
- `src/harbourplaceart.js`: the harbourmaster's desk on the pier across from the kitchen, a tavern, two market stalls and a slip with a hull on the stocks, all by the
  landing. A place the voyage has not opened is shut (canvas down, nobody there, no lamp). The evening crowd meets at the new tavern.
- The lens stands on the pier and leans toward an open place; a ship lying in the way is drawn off to the pier's end. One of the six's cards now keeps the harbour behind it, everywhere.
- Fill up buys food, water and oil. The hull is not in it: it is already mended free on docking.
- Not on a phone, not up the back stair, not at any other harbour. To judge by playing: whether three offers are enough, and whether five places (four and the kitchen) are too many.

### 2026-12-24: two endings cut
- The Clean Page and Lower in the Water are gone: `table.js` (choices, texts, epilogues), `endscenes.js` (their shots and the two ships), `endgame.js`, `main.js`. Seven endings stand.
- `systems/conduct.js` keeps the record, the reading and the weight on the die; `extreme()` now only changes the last line read and `CHAIRS.heavy`.
- A captain with heavy harm gets the ordinary choices, the round of the six included. A save that had ended with one of the two opens at the Table again (`core/state.js`).

### 2026-12-24: four strange places that do something (`src/systems/deepuse.js`)
- **The tower**: `story.tower` keeps what was left, what the sea took (`lostAtSea`, from a sinking, a foundering, a swamped boat) and how far the list is. One press trades: the
  prompt names what you take and what you leave (cheapest crate, else a fish worth 30 or more, else a remnant). Seven things, one a visit; then the lamp (`towerlamp`: no oil needed when the ship's is dry).
- **Still Water**: `fishEnv().still`; any fish but the dark, the eclipse and the pit ones, new ones twice as likely; the plain ring; no wrong catch.
- **The Lintel**: `lintelPass`: only right through; the clock, the day and half a day's stores move, the sky does not jump.
- **The Colonnade**: `rowsTick`: with the lamp put out (L) or dry, the white sheet thins, a light shows behind it, and past it the ship is at `HOME`. The sheet had stood edge-on since it was built; it closes the end now.
- Test: `__game.goDeep('cistern' | 'still' | 'lintel' | 'colonnade')`, `__game.deepUse()`.

### 2026-12-24: ships call out (`src/systems/calls.js`)
- **Before**: E, a chance of being turned away (up to 72% where nobody knew you), a wait, a screen with three of the same six offers whatever the ship, a click, a click to leave.
- **Now**: 17 calls (`CALLS`) picked by ship, water, hour, dread, stores and hold; none comes again within five ships, three come once in a game. Within `CALL_AT` she speaks and keeps
  beside the Gull for `WAIT_T` seconds; E within `ANSWER_AT`. Those who will not talk (`hailChance`, 5 to 55%) wave you off by themselves. The race: `RACE_T` s, who has made more way on the heading.
- A raider asks for gold or, if there is one aboard, a crate. One that has given up the chase says nothing more. A ship with her lamp out at night may be one that needs oil.
- The named crews speak once as they come close; E opens their choices straight away, and the Widow's second line shows as a toast (it was hidden).
- Test: `__game.calls.pickCall(ship, id)`, `startCall(ship, call)`.

### 2026-12-24: the old icons are back
- `src/pixelui.js` holds the 7x7 icons as before 2026-12-23; the chart signs are in `chartstyles.js` and `chart.js`, the sea sketches in `sealog.js`, the save ship in `main.js`.
- Gone: the fine icons, their eerie steps (`iconeerie.js`) and `tools/iconart/`; all in the git history (3df860d, a73cc80). `src/iconart.js` keeps the bite ring only.

### 2026-12-24: every sign at Tama is up from the start
- The places' names stand over them all the time (owner); before, a sign went away once you had been inside. The one pointed at, or chosen with keys or pad, turns gold.
  Signs that would touch are stacked and none leaves the screen (`harbourplaces.js lay`). A place the voyage has not opened yet has no sign.

### 2026-12-24: ships signal, then speak in a bubble
- `src/systems/hailsignal.js`: from 150 units a named ship signals in the world (the Patience a white sheet, the Red Widow one ball across your bow, the Toll a checked flag and a
  bell, the Quiet Hand her lanterns, the market three pennants). `mustAnswer` says who opens the choices herself; a key already pressed does not answer (0.7 s).
- `src/ui/hailbubble.js`: every ship that speaks (calls.js too) does it in one bubble over her mast; the choices open as the same bubble. Mara's box is hers alone again.
  Below the hull when there is no room above, at the edge when she is off the screen. Phones keep the strip for the choices.
- Checked headless: signals, answering, the three forced ships, a fisherman's call, a ship astern. Not judged: feel, sound, a real pad.

## 2026-12-24: every harbour is the menu, broken harbours, a silent pier
- `src/harbourplaceart.js` builds the places of every harbour: Tama's by the landing as before, the others on a timber quay at the foot of the pier (tavern on one side; market and shipwright on the other, away from the jetty). The tavern is a house of the harbour's own family. `World.collide` keeps hulls off the quay.
- `src/ui/harbourplaces.js`: the trial list of harbours is gone; places come from `d.places`, ordered from left to right, and a place that is shut has no sign. A letter waiting shows on the harbourmaster's sign.
- `src/brokenplaces.js` (which harbours, what each needs) and `src/systems/rebuild.js` (what you have given, the lines, the thanks, the log's "Still broken"). On seed 1337: Haven Monar (tavern), Harbour Lorow (shipwright), Port Velay (market), Port Monia (market, shipwright), Port Galia (tavern), Port Monay (market), Port Pelina (shipwright, tavern), Port Perto (all three), Port Halell (market); further out about one harbour in three. Three stages: ruin, going up, whole. A burned market still sells food, water and oil, so nobody is stranded.
- New good: timber (`trade.js`, Free Cays, 16 gold). Prices thanks: `rep.thanks`, 15 per cent off through `jobs.js discount`.
- `src/systems/quaytalk.js`: what the villagers on the pier used to say, asked for only when you walk into the tavern. The greeting box (`#greet`) and its code are removed. The card after the first throw now comes up when you cast off from the next harbour.
- Dropped at docking: the notes about the hull, the sails, the letter and the pet. The mending itself still happens.
- Test: `__game.mend('3,4', 'tavern', 0 | 1 | 2)`.
- Checked headless: 21 harbours by picture (no sign overlaps or leaves the screen), a tavern and a yard mended with real crates, both kinds of thanks, the burned market, "Ask around", the card after the throw, the back stair, the phone panel. Not checked: how it feels, whether the prices are fair, a real gamepad.

## 2026-12-24: no box explains anything
- `src/ui/tell.js`: `chip` / `coins` (sprite and number), `nope` (the button shakes, a knock, what is short in red), `voice` (a person speaks: her box at sea, a card with a face on any screen), `mara(id)`, `written` (paper), and a small page when a note goes into the ship's book. While a scene holds messages back, voices and paper wait.
- `src/maralines.js`: 103 lines by Mara, all in one file; `docs/MARA_MOMENTS.md` lists each with its moment, for the owner to change.
- About 280 text boxes in 35 files are gone. Spoken lines lost the description round them; narration was removed from the data too (`places.js`, `gearplay.js`, `namedisles.js`, `landmarks.js`). `toast()` is kept for the test tools and does nothing in the full build.
- Ship calls answer in the bubble over the mast or with an icon; paying a ship shows the gold leaving.
- Checked headless: all 20 landmarks (three visits each, by day, three of them by night), all eight sea events, every ship call, every choice with the four named crews, five harbour flows, a list of undefined names (none); no old box appeared. Not judged: whether each moment is still understood without words, the sound, a real pad.

## The brown interface (2026-12-24)
- Owner: "Build brown version". Every calm box, button, name and heading in `index.html` moved to five colours (RULES 16a); the panel, menu and button tiles in `src/pixelui.js` are brown. Near-duplicate browns, creams and reds were folded together (229 values in the page's styles down to about 107, horror, endings and test tools included).
- The place name's coloured frame is a small flag in the colour of whoever holds the water (`main.js`, `.wflag`), at open sea only.
- Horror colours, icons, the chart, the log's bookmarks, the endings and the test tools were left as they were.

## 2026-12-24: build, don't buy (docs/proposals/SHIPWRIGHT.md, all seven steps)
- Three parts only (sails, lantern, hull). Materials: coir, cloth, glass, brass, storm silk, pitch, timber bought in their own water; wool, timber, hardwood, iron, pitch gathered ashore (`systems/gather.js`).
- A shipwright keeps what you leave with them; a fee to build; the bench minigame (`ui/bench.js`: shape, join, finish). Very clean work leaves a ribbon at the masthead.
- Nobody is hired. Volunteers and six specialists go to Haven Hesk (`systems/hands.js`). Raiders: stronger, with ways out (`systems/danger.js raiderWatch`).
- Your own yard and trading post (`systems/ownyard.js`).
- Checked headless: shearing, a sail built through all three bench steps, a deed bought, all three yard stages raised, the keeper selling and gathering. Not judged: feel, prices, difficulty of the bench and of the raiders, a real pad, touch, the sound.
- Fix: the market sign now opens with the first sails goal (they need bought coir rope; it could not be finished before). The smoke test checks that every material can be had. Your isle keeps its name on the chart.

## OST sketches for the composer (2026-12-24)
- Owner: melodies for all the harbours and the important places, based on the songs in the game, about a minute each, to be reworked in FL Studio. `docs/ost/` (README, PIECES, MIDI) and `tools/ost/` (the written themes and the script).
- 54 pieces: 25 harbours, 7 Drowned harbours, one for all the Drowned harbours further out, 21 places. 99 BPM, 24 bars (58.18 s) in 4-bar phrases, on the four flats of the band. Two versions each: arranged, and every part all the way through.
- The game's stems were transcribed by a program to get the main theme, the tavern chords, the bell and the stage-3 pluck. Nothing in the game changed.
- Checked by program: bar lengths, notes against chords, playable ranges, stuck notes, levels per phrase. Not judged by ear. The 24 bars are the owner's "about a minute"; RULES 26 (16 bars) stands for the stems in the game.
- Open for the owner: the links between harbours with like names (Monia and Monia, Tama and Taa, Velto and Velo), and the last hummed note left out at the Table.

## 2026-12-24: the Workshop, three tools beside the game
- `tools/workshop/` (`npm run workshop`, its README says what each does): **Objects** (every model of the game by itself, marks, edits, sizes, neighbours, dread), **Story** (what leads to what; edit a part and the rest readapts), **Impact** (what a change does to collision, reach, sailing and other places). Nothing in `src/` changed.
- Command line: `npm run workshop:story` and `npm run workshop:report`.
- Found by the story check, **not changed, for the owner to decide**: the Red Widow, the Quiet Hand, the named wrecks, the pieces of an old story and the ghost ships lead nowhere; the Toll has one loose end; between the fog wall and the Table by the Water no goal or letter says where to go.
- Found by the first impact report (before and after the harbour rebuild, `docs/workshop/impact.md`), **not changed**: the harbourmaster's desk stands over the water at 18 harbours and is not solid (`world.js` makes only the tavern, market and shipwright solid).
- Not judged: whether a sentence in the report matches how the change feels. It measures, a player judges.

## 2026-12-24: the Workshop's fourth tool, Voyage
- `tools/workshop/src/voyage/` and `npm run workshop:voyage`: sails the whole game many times with four kinds of player (follows the story, explores, trades, plays badly) and draws a voyage as a timeline: story, places, finds, purchases, raiders, set-backs, gold, dread, hull, and the quiet stretches. Prices, pay, wages, raiders, speed, day length and distances can be changed; it says what that does and leaves out chance. Edits from the Story tool are sailed too.
- Numbers come from the live code (`lib/voyage-facts.mjs`); the players and how long things take are **assumptions**, shown and editable, to be corrected after a real playtest.
- What it found, **not changed**, all of it simulated: about 3 h 15 for somebody who follows the story; about half an hour of earning before the lens lantern and hull 3; a trader has bought every upgrade after about 9 hours and then has no use for gold; charter goods bring no more a crate than common ones; timber pays only as building material; raiders never sink anybody (the roughest number here); nobody who follows the story needs a rudder, a spyglass, cannons or crew upgrades.

- 2026-12-04: **The night's main melody is gone** (owner: "remove the main melody from night"): `n1_pluck` and its high-dread twin `nd_pluck` are out of `layers.js` (NIGHT, DARK, PLACE); stage 2's night step-aside now checks `nd_shaperbox`. `single.py` no longer embeds the two files (kept in `public/audio` for the trailer scripts). AUDIO.md and CANON updated.
- 2026-12-04: **Stage 5 music** (`s5_drone`, `s5_bell`, `s5_drums`, the owner's stage_5 stems through HOIST, new `stage5` set in `tools/hoist`): in from dread 0.94, full by 0.99, after the silence past stage 3; the drone holds, the bell or drums rests now and then. **The dark drone** (`dark_drone`, `audio.js darkDrone`): in fog past dread 0.3, one slow swell now and then, panned in from a side and out. Checked headless: s5 on and s3 off at dread 0.97, the reverse at 0.8; the drone's timing in fog (see AUDIO.md). Not judged: how they sound.
- 2026-12-04: **The night piano** (`n3_piano`, through HOIST, new `piano` set): a fourth turn of the night. **The dark rustling** (`rustling_dark`, `audio.js rustle`): past dread 0.36, now and then 25-60 s of it. Both checked headless by simulation (AUDIO.md). Not judged: how they sound.
- 2026-12-04: **The music rests** (`layers.js`, `SeaLayers.rest`): all the sea's music pauses now and then so only the sea and the effects are heard; the deeper the dread, the shorter the music and the longer the rests (AUDIO.md). Not in a fight, not while the tune steers you out of fog. RULES 26 updated (stage 5, the rests). Checked headless by simulation; not judged by ear.
- 2026-12-04: **Rest resets the dread near home** (`ui/harbour.js restAtTavern`): a night at an inn within the Shoals (under 800 from Tama, 9 harbours on seed 1337) sets `story.peakDread` to 0, so the 85% floor at sea is gone. Checked headless: Port Monia 0.6 to 0.02, Haven Hesk stays 0.6. The dark drone (4-8 min apart, 3-6 deep) and the rustling (5-10 min, 3.5-7 deep) are rarer.
- 2026-12-04: **Fixed: stuck against an island while lost in fog** (owner: "sometimes I am just stuck to an island"). Lost in the Halved Isle's bank (no lens lantern) or past the chapter's fog wall, the fog takes the helm and drifts the ship straight out (or back toward Tama); an island on that line (Hesk Light, Haven Hesk's island, any isle between the wall and Tama) held the ship pressed to its shore with the helm locked until the fog's wobble happened to slide it off. `storybeats.js fogLost` now steers the drift round any island within 16 that lies across the way out (`aroundIsland`, one side per island until clear). Checked headless from just inside Hesk Light and Haven Hesk's island on the line out: round and out of the bank in about 15 and 26 game seconds (before: still pinned at 15 s).
- 2026-12-04: **World life, owner-approved batch (ideas 1-4, 6-10; 5 the rival captain left out on purpose)**, six agents, merged and smoked; notes in `docs/life/01..06`. (1) `harbourtime.js`: harbours change while you are away (works, festival, a warehouse fire: smoke 3 d, ruin 11 d, rebuild 8 d, then a fresh one), seen in the chart words and in the harbour. (2) `shipping.js`: 12 named merchants on fixed routes that nudge prices, raids on them, dynamic wrecks. (3) `fronts.js`: weather fronts that cross the sea at about 12.7 u/s, the same for the same seed and time. (4) `harbourrhythm.js` and `islandsigns.js`: lit windows, lamplighter, market throng; a castaway's signs on low islands. (6) `crewlife.js`: hired hands keep to the deck (the old hands loop in `ship.js` is off). (7-9) `animalroutes.js`, `drift.js`: animals on routes, flotsam and bottles drifting by the seed. Checked headless: ships, raid, wreck, fronts determinism, harbour state sweep over 120 days. Not seen: the harbour burn and works looks from the game camera, the raid smoke plume, crew from the game camera at deep dread. Not judged: feel.
- 2026-12-04: **World-life follow-ups (owner answers)**: a glutted market lowers a harbour's plenty (`harbourtime.js nudgePlenty`: any traded good at trade pressure -0.25 or lower in that water takes one step off, not while a patron's story runs). **Blockades are off for now** (`harbours.js eventOf`: that slot gives no event; fire, fever and feast keep their days). Flotsam on shores is allowed (RULES 24c stands as is); no bottle to throw; island signs stay on a few islands; harbours far away not reacting to fronts, and ships not avoiding them, are accepted. Smoke passed; not seen by eye.
- 2026-12-06: **Weather fronts rarer and looser** (owner: too often, too straight, out of place): 8 slots, shorter lives (about a third of the weather), and the far wall (`fronts.js FrontWalls`) is now soft noise puffs with a wandering base and a ragged top, muddied toward the fog colour, coming in slowly over 1900 to 1000 away (docs/life/03). Smoke passed; seen once headless at dusk (a loose brown mass over the horizon). Not judged: how often it feels, other hours and stages.

- 2026-12-03: **The Far Isle** (`src/farisle.js`; owner): a small island far out in the Dim (about 1790 from Tama, the widest open water there)
  that always seems a short sail away. Close in and it slides back into the haze faster than you sail at it; back off and it is there again.
  Not a world cell: nothing to strike, no landfall, no name, never charted. Full game, seed 1337. Open: whether Mara or a harbour ever
  mentions it (nothing does now), and how the chase feels at real speed (the headless browser cannot judge it).
- 2026-12-03: **Six wonders on the open sea** (`src/wonders/`; owner: 1, 7, 10, 11, 12 and 13 of the list, spread out, once each for now):
  the second Tama (the Dim), the strait that bends (the Slack), the same island (the Trade Belt), the quiet hour (the Slack), the other
  hand on the chart (to a buoy in the Shoals) and the bell with no tower (the Shoals, at noon). DESIGN.md has where and how. Open: how
  many times each should happen (TIMES, to be set by playtesting), whether Mara or a harbour ever speaks of any of them, and how the
  strait's turn and the mirage's retreat feel at real speed (the headless browser cannot judge feel or sound).
- 2026-12-03: **The band drops a beat** (`src/wonders/beat.js`, `layers.js skipBeats`; owner: "build 5"): once, after the hut, at sea away
  from Tama and the other wonders, while the band is heard, the music skips one beat in time and plays on. Verified headless: all 34 stems
  restart together, the phrase grid moves by exactly one beat, the trigger fires once. Not verified: how it sounds (the headless browser
  cannot judge sound); whether the 6 ms dip is clean on real speakers.
- 2026-12-03: **Five more fish** (`fishing.js` FISH and HABITAT, `fishart.js` SPEC; owner): flying fish (open water, by day; the easiest
  catch, wings on its portrait), parrotfish (rocky shores and reefs, afternoons; a beak and pink-edged scales), bonefish (the shallows at
  first light; small but hard), queen angelfish (wrecks, afternoons; trailing fins and a crown spot), tarpon (the mangroves, which had no
  fish of their own, dusk into the night; big, hard, low price per kg, a dorsal thread). All bright-sea fish (dread up to 0.6 to 0.7), in
  the Catch book (17 bright species now), sold like the rest, asked about at the quay. Flying fish weight 2.5 so they take about a third of
  open-water bites at midday, not most. Fishers' lines are drafts (FSH-0055 to 0064 in STORY_MASTER). Not playtested for feel.


### The fishing panel and the tavern games match the interface (2026-12-03)
- The bite ring (`fishing.js drawRing`) is set pixel by pixel on an 80 px canvas shown at 3x: hard edges, a dithered navy face and
  rims, a Bayer-dithered bevel on the band, fading marks (night, reef) as a dither instead of see-through, a stepped needle, a fish on
  the hub, square misses. Rules and timing unchanged.
- The cast bar: a hard striped gold fill, quarter ticks, a gold post on a dark frame; the empty progress strip that sat under it
  (never used) is gone.
- The tavern games (`localgames.js`): Trebuchet is gone; the HUD uses DotGothic16 only at whole multiples of its 16 px grid, with
  square dithered-navy panels and 4 px notched frames, striped meters, square pips and sparks, stepped arcs and needles. Pop-up words
  rise in whole pixels and are no longer scaled or faded; the result banner no longer wobbles. The title has a hard outline (no
  blur), the line is a `.panel`, Leave is a `.btn`. STYLE 5 has the entry.
- Verified headless (pictures of aim, bite and reel, the auction, kite, bells and arm-wrestle), build, smoke. Not verified: feel
  at real speed, and the other four games (nets, skip, shy, lanterns) by picture: their HUD uses the same helpers.


### 2026-12-04: Made and Wanted, region fruit, the pier book
- **Market (`systems/trade.js`):** every harbour sells exactly two of the five plain goods and wants two; fixed by its id (`shelf`, `roleOf`, `onShelf`). 24 trading harbours checked headless: every good has 8 to 12 sellers except salt and glass (5 to 8 each; the Guild has only two market harbours, Haven Hesk keeping its own). Only shelf goods can be bought (`buy(..., d)`); any good sells anywhere; luxuries and spices keep their rules. Prices: made 0.55, brought 0.95, want 1.75, second want 1.4. Pier rumours only talk of this harbour's own shelf.
- **Pier book (`systems/pierbook.js`, Ship's book "The quays"):** shelf sketched on opening a market, a "dear" line after selling a wanted good, and pier talk (`pierTalk`, after the price rumour) that sketches another quay of the same water, fainter ("heard").
- **Fruit (`fruit.js`, `systems/fruitmarket.js`):** region fruit (banana Tama, mango Cays, pineapple Reef, papaya Crown, coconut everywhere on sandbars and in the Guild's and the Drowned's jungles). Fruit not grown in a water is dear there. A harbour limit of 16 of one fruit (a third of each sale also counts to its water's 48): the price slides to a fifth, then they refuse it 4 days (6 for the water). Market rows are now one per fruit (`data-sfruit`, gated like the old Sell fruit button). Commissions ask for a fruit the giver's water does not grow.
- **Not done:** the zone-by-zone fruit on one island (shore, jungle floor, slope); a fruit rule for patrons' fruit steps (they still ask for any); `story_export.py` not run for the new lines; smoke not run (see the end of this entry for what was verified).
- Proposals for more life and for late-game goals: `docs/proposals/MARKET_LIFE_AND_LATE_GAME.md` (drafts, nothing decided).

### 2026-12-05: customs, towing, dawn auction, the still, the masterwork bench
- **Customs (`systems/customs.js`):** pending on docking at a Crown harbour with spice (`customsDock`, called from interact.js); the row is in the Customs house on the board (`harbours.js`); the market blocks spice sales ("Customs first") until declared or slipped; `spiceMult` (declared 0.7, Reef 1.2). Cutters at sea call `customsAtSea` (40%). Checked headless: declare, slip (about 25%, then 45% once a black line stands), the Reef premium. Fines are 40 gold each, so a long run of trials drains the purse: tune if it feels harsh.
- **Boat in distress (`systems/tow.js`, `traffic.js schedule/update`):** first one 150 to 300 s into the bright waters (after the tavern chapter), then every 7 to 12 minutes, one at a time, never in deep water; E passes the line, `TOW_CAP` slows the Gull, any harbour pays by distance. Checked headless: spawn, tow, follow astern, pay (66 gold for about 20 units; the distance in play is far larger so pay will usually reach the 90 cap). Not checked: sailing it in a real harbour approach, and what the camera does with the boat astern.
- **Dawn auction (`ui/harbour.js dawnFish`):** 05:00 to 08:00, fish x1.25, a line on the market.
- **The still (`systems/still.js`):** new good `fruitrum` (`trade.js GOODS`, `crafted`): never on a shelf, ~1.4 x 55 everywhere. The shed has no model yet (design's job).
- **Masterwork bench:** opens at `bustling` (so before the three great works too). Effects: speed +0.1, turn +0.2, fog sight +30, hull +30 and +2 hold, damage +4 and reload -0.2, dig and loot (+0.1 time, +0.2 loot). Stored as day built plus one in `state.story.master`. No look on the ship yet.
- **Not done:** models for the still shed, the masterwork parts on the ship, the chart press (explained, not built).

### 2026-12-05: models for the still and the masterwork bench
- **`src/workshops.js`** (design): the still shed on Tama's shore (plank shed open at the front, stone footing, copper pot with head and arm, worm tub, stone stack through the roof, casks and a crate; appears when the still is bought) and the masterwork bench in Haven Hesk's yard (a slip on piles over the water with a half-built hull, trestles, a bench, stacked drowned-oak timber, a silk drying on a line; appears at `bustling`). One static mesh each, built once per state change, `workshopsTick` in main.js. Placement constants `STILL_AT`, `BENCH_AT` (Hesk's bench stands on piles at a fixed height because its cliff is too steep for a slip). Checked headless at day and at dusk. Not done: no dread version (the pot and the timber keep their colours in the dark mood); no smoke from the stack.
- **The masterwork parts on the Gull** (`ship.js buildSailLook/buildHullLook/buildGearLook`, `setUpgradeLook(lv, mw)`): whale-silk (pale panels, a saffron seam, silver bindings), drowned oak (a blue-green second strake with a line of dried salt, a pale stem), a Guild beacon (a tall brass cage round a pale lens, never lit), bronze sleeves and rings on the guns, a rope-bound blacked rudder, the old hands' spades at the stern rail. Looked at beside the shipwright's level 3, from two sides.

### 2026-12-05: "On the quays" in the paper
- **`newspaper.js quayLines`:** a boxed item in the weather column: where goods from this harbour's shelf fetch most this week (`trade.js bestRun`, the same sum as the pier rumour) and the shelf of the nearest harbour of this water the pier book does not hold yet (`pierbook.js paperQuay`, put in the book as heard). Dread: plain in stages 0 and 1, "the boats there come in after dark now" at 2, "they count the crates every evening, there is always one over" at 3 (no trade line), nothing at 4. Not in the demo. Old copies already bought have no such box. The chart press was declined by the owner and is dropped.

## 2026-12-24: the four branches that never reached main
- Owner: "All of those changes were supposed to be on main". Merged: the Workshop, the night and world batch (`laughing-tesla`), the wonders batch (`stoic-cannon`) and the market batch (`ccr-d52b1bb1`).
- Adapted to what main had become: no boxes (the new systems use voices and icons), the crew's deck figures are hidden (nobody is hired), only the wanted half of Made and Wanted (`trade.js wantsOf`; what a harbour sells follows from its water since the building materials), the masterwork bench left out (owner, "that way").
- Restored the four named raider crews (`systems/raiders.js CREWS`, deleted by accident with the upgrades change). The tavern games wear the brown interface.

### The Pained Raven, in-engine model (2026-11-18)
`src/ravenship.js` (built live since the boardable version; `__game.raven(x, z, ry)` is the test hook): the empty Raven built from the game's own parts (design C: a hand above the water, no wake,
full sail, lanterns lit, the cabin door open on a desk with one page). Pictures: `docs/concept/raven1_approach.png` to `raven5_page.png`
(the page is the real card UI with the dated rows, the last date blank). **Not built:** boarding, the page as a clue, placement in the world.
**Decided (owner, 2026-11-18, in CANON):** the page is the Raven's captain's; the blank last date means he left before throwing; the ship stays as a warning. **Also decided:** Mara makes one offhand joke aboard ("Hard to sail a boat without crew.", draft); the Other Captain thread stands beside the empty Raven (different captains). **Open:** none for the Raven's concept.

### The empty Raven, boardable (2026-11-18)
`src/ravenhulk.js` (a set piece beside the threads, wired in `threads.js` `hulk()`; not one of the seven, no Tide, no marks). Full game only, and only
once the die is known (a first throw at the hut). One fixed spot per voyage in Reef water, 1,500 to 2,000 from Tama (`pick('raven')`), the model of
`ravenship.js` standing still a hand above the sea (no bob, no wake). E within 40: "E: come alongside" (the anchor goes down first, as for any thread);
E is a narrated sequence (owner: text read like a narrator while the camera shows the empty ship, no walking): three cards over camera cuts (alongside, the cabin door, the desk), the last the page (the game's own card, dated rows, last date blank); reading it once adds the clue `CL-RAV-a` (Reef; Q3 and Q4, weight 1), the
keepsake "A page of dates" in the Ship's book, and 2.5 s later Mara's one offhand line ("Hard to sail a boat without crew, Captain.", draft). A second visit
shows one card, the bare desk. **Verified headless:** not offered before the first throw; offered after; E reads the page; clue and keepsake land; the card closes;
second visit is the bare desk; no console errors. **Not built:** walking aboard (owner: stays text for now),
no sound for the Raven, no mention on the chart or in rumours (a bottle or Mara line pointing at it is the next step).

### Design review fixes (2026-11-18, from the design agent's report)
Done: round badge, glow shadows, blur on the fogged HUD and the touch buttons' round corners and bold monospace removed (`index.html`); the lamp-oil icon is a stepped pixel flame
with hard bands; the Raven imports the Gull's hull table (`ship.js` now exports `SECTIONS`), has one transom light instead of two windows and a door (read as a face), its halos
use the glow material; STYLE section 6 (slips, portolan, HUD line) and a Raven entry; RULES' second 24b/24c renamed 24e/24f. **Left for the owner or later:** the tavern mini-games'
font, bold and full-resolution canvas (`localgames.js`, large); the CANON chart-font row (a dated decision); gradient scrims and vignettes in `index.html`; stale concept images.

## 2026-12-24: the Pained Raven brought in (ccr-0815f4b9)
- Owner: "Yes". The empty Raven is boardable in Reef water (`ravenhulk.js`, `ravenship.js`, `__game.raven`). Adapted: no narration cards (RULES 9b), the camera's three shots carry only their button, the page is the only writing; Mara's line is `ravenCrew`.

## 2026-12-24: cut what caused problems
- Owner: "Your advice". **The voyage tool is cut** (`npm run workshop:voyage`, its Workshop tab): it was built for parts with prices and crashed since they are built. **The masterwork bench's leftover code is cut** (`workshops.js`).
- The Raven's two cards before the page are only their button now (`card.bare`), so the shots are seen whole.
- Left for the owner after playing: the impact report (`workshop:report`, does not start) and the instructions box in the tavern games (covers part of them on a small window).

## 2026-12-24: the impact report runs again
- Two faults in `tools/workshop`: the catalogue threw on a version without the raider crews, and `report.cjs` hid that behind "did not start" (its 30 s start limit also covered the whole measurement). Both fixed; the saved report is main before today's merges against now.
- It finds one new collision: at Port Velay the Gull sails through something drawn at hull height (3.1 out from the solid edge), and the rigging goes through something there. Not fixed.
- The quay collisions of the earlier saved report are gone.

## 2026-12-24: the harbour lots stay on land
- The scaffolding lot (six harbours) and the warehouse lot (one) of `systems/harbourtime.js` lay past the shore; the report caught it at Port Velay. Both are now drawn in toward the middle where the island is narrow. The impact report against main before today no longer lists any collision.

## 2026-12-25: the Raven redrawn
- `src/ravenship.js` rebuilt to the owner's drawing (`docs/concept/raven_owner.jpg`): pale hull and sails, rigging, bowsprit with a hanging lantern, railed stern, the door standing open. The boarding sequence and camera shots are unchanged. The old `raven1`-`raven5` concept pictures show the earlier model.
- Later the same day, to a second drawing (owner): a wreck in raven black, holed and torn, pale green lanterns (CANON 2026-12-25). Replaces the pale model above.

## 2026-12-25: five things from the owner's play
- **Floating house:** the harbour lots are drawn in until the ground under them reaches their floor (`onGround`), not only until inside the shore. Checked by height at all 23 harbours.
- **Chosen place lit:** hovering or focusing a harbour place brightens it (index.html `.hbspot::before`).
- **Ships wait:** the Patience, the Quiet Hand and any ship with something for you heave to beside you until you answer or sail off (`calls.js alongside`).
- **Oil Press E did nothing:** all six boat and bell sites asked for Mara's line by region id (`look_lantern`) instead of place (`look_press`); every one was silent (look, short and find).
- **No wind:** Mara says once when the wind dies with sail set (dead calm, the Colonnade, the still water). The slow night sail in the owner's picture is not reproduced; a dead calm is the likely cause.
- The Colonnade's end stays shut with the lamp lit, on purpose (deepuse.js). Not changed.
- **Damage only from strong storms and raiders** (owner): storm strength above 0.65 (`STRONG_STORM`); raiders' shot, fire and boarding. Removed: the follower's strike (it still thumps the keel), the Sails-less choice and cave failures, barrier bumps, hauling a chest too fast, the Drowned belt and coral (both off anyway). Home water's storms are weaker than 0.65, so they never hurt there.
- **The Lattice removed** (owner, from play): the dark prisms in the Dim that kept their distance. The Far Isle and the second Tama stay.
- **Every island its own name** (`src/isle_names.js`, by cell, seed 1337 only): 236 of 303 renamed. Harbours, hand-made places and Hollow Cay Galen keep theirs (except the second Monia, now Harbour Anvil). Islands added to the world later need a name there.
- **Wind dial:** the arrow is back; the compass needle, its calm rings and the curls round the dial are gone (`windmeters.js`).

## Every sea has its own fishing (2026-12-25)
- Five one-button fights in `src/fishgames.js`, each a brass instrument in the ring's frame: tumblers (Crown), glass (Free Cays), ship's wheel (Reef), beam (Lantern), compass (Drowned); Home Sound keeps the bite ring. They replace a first, plainer set made the same day.
- `scripts/fishgame_checks.mjs` plays them in Node. Not judged by hand yet: the feel and the difficulty need a play.
- Open: the ring's wreck, night, deep and reef variants are now met only in Home Sound; the other seas do not carry them.

## 2026-12-25: four hand-laid harbours, from the owner's pictures
- `src/handlaid.js` (the registry, by cell) and `src/handkit.js` (shared pieces); one file each: `millcay.js`, `crownhill.js`, `lanterntown.js`, `oldcity.js`. Seed 1337 only; names, market, errands and people are the harbour's own.
- On these four the island is drawn by hand: no growth or decline layers, no plants, ruins, laundry or quay clutter from `world.js`. Their dark version is their own.
- Port Monia has a lighthouse now (lamp and beam).
- Checked: build, day and dread screenshots of all four, spacing checks (the same failures as before the change, The Black Mere slightly clearer). Not checked: walking and collisions in play, the lighthouse beam at night, an old save moored at one of these piers.

## 2026-12-25: Isle of Velo as the picture has it
- Owner: "only what i sent you without the sandbank". The old city now rises straight from the sea: no beach, taller steps, one long stair from a stone causeway, the quay against the rock's foot. `d.crag` (an ellipse in the pier's frame) is the coast (`oldcity.js cragShore`, `cragHeight`; `world.js shoreR`, `terrainHeight`), and the region's buoys and wrecked walls are left off it.
- Checked: build, day, dread, top and menu screenshots, mooring at the pier and the visit prompt. Not checked: the side rowboat and back stair up close, an old save moored there.

## 2026-12-25: four more hand-laid harbours, from the owner's pictures
- Isle of Tamia (crag, round thatched houses, lighthouse on its own stack, rope bridge), Port Velay (three cays and bridges), Little Belll (green village, bell tower), The Sai (sand, tents, windmill). `handland.js`: coasts made of ellipses (`d.land`, which also replaces the old city's `d.crag`) and the shared pieces.
- Checked: build, day and dread screenshots, mooring and harbour menu at all four, spacing checks (unchanged). Not checked: feel under sail between the three cays, the lighthouse beam at night, mending the broken markets at Port Velay and The Sai, old saves moored at these piers.

## 2026-12-26: three more hand-laid harbours, from the owner's pictures
- Isle of Sli (salt terraces, red rock, timber windmill), Shipwreck Cove (renamed from Harbour Anvil: a great ship on the sand, coral rock), Little Fen (stone columns round a pool, lighthouse). `handland.js` coasts can now have a `hole` (the pool).
- Checked: build, day and dread screenshots, mooring and harbour menu at all three, spacing checks (unchanged). Not checked: feel under sail, the lighthouse beam at night, old saves moored at these piers or holding the old name.

## 2026-12-26: four more hand-laid harbours, named by the owner
- Ohair Archipelago, Grander Bay, Stickerbrush Haven, Mönch Top (were Port Perto, Port Pelina, Haven Monar, Harbour Pelia). The fish is its own file (`grandfish.js`), built to the owner's sheet: hollow mouth with tiers, sand floor and doors.
- A hand-laid island can set `d.view` for the harbour camera (Mönch Top, Grander Bay).
- Checked: build, day and dread screenshots, mooring and harbour menu at all four, taverns after mending with `__game.mend(.., 2)`, spacing checks. Not checked: feel under sail between the cays, walking on the islands, old saves moored at these piers or holding the old names.

## 2026-12-26: the light far out, short words with ships, a weathered board
- **The great anglerfish** (owner's request and six views): `systems/angler.js`, `anglerfish.js`. A light at night far north-east; parts of the fish surface near it; heard of in the Grander Bay tavern; a heavy rod built there (2 hardwood, 3 iron, 2 coir, 2 brass, 150 g, the bench); three rounds to land it; towed home; a feast, 600 g, standing round about, its lure on a post by the pier. Neighbouring harbours speak of torn nets before, and of full ones after. Grander Bay starts whole.
- **Short actions** with ships (RULES 9c): the prompt is a verb (and a price only where her words gave none); the named crews' choices lost their small print.
- **The board** (`ui/paper.js`): every note its own torn foot, nicks and stains; a split, bleached frame and board.
- Open: the owner may change the lair, numbers and lines; the pacing of the three rounds and the feel of the strike have not been played by hand.

## 2026-12-26: the great fish's own fight; documents brought up to date
- `src/greatfish.js`: a hard one-button fight (line, pull, slack, jaws), three mistakes; a loss sends the fish down for two days, the rod
  kept. Replaces the three borrowed rounds. Balanced by simulated hands (sharp about 77%, slow about 23%, mash and hold never).
- CANON, RULES (21a, the minigame check), DESIGN, STYLE, ART_SPEC, AREAS, the architecture guide, ROADMAP, README, the writer's list and
  CLAUDE.md brought up to the hand-laid harbours, the great fish, short words with ships and the weathered board.
- Not refreshed: the artbooks. Not played by hand: the fight.

## 2026-12-26: four great ones, each out in open water
- **The owner's request:** the anglerfish is one of four leviathan side quests; three more, in other regions far from it, rewarded the
  same way, each with gear and a minigame of its own; a kraken, a shark, and (his pick) a colossal crab. All four far from islands.
- `systems/angler.js` became `systems/leviathans.js`: one flow for all four (state for the anglerfish unchanged, so saves carry on).
  Kraken: The Sai, a grapnel, tear its arms free. Shark: Haven Calell, a barrel harpoon, by day. Crab: Port Galia (its tavern must be
  mended first), a great pot. `leviathanfights.js`, `leviathanmodels.js`; fifteen Mara lines (drafts, MARA_MOMENTS); Workshop links.
- **Open water:** `lairs.js`; `world.js` leaves out small wild islands within 480 of a lair (harbours and hand-made places were never
  that close). Nearest land 451 to 510; on a clear day one far silhouette can show. `scripts/lair_checks.mjs`.
- Checked: build; `fishgame_checks` (sharp hands 61 to 87%, slow 1 to 22%, mash and hold never); the kraken, shark and crab from
  hearing to the delivery, in a headless browser (the fights' wins forced); pictures from each lair; smoke passed. Not played by hand.
- Workshop report: 29 small wild islands are gone (the open water). An old save's treasure map or chart mark may point at one.
- **They bite** (owner): close in without the gear and any of the four takes 18% of the hull, not just the anglerfish; never below 1.

## 2026-12-26: three hitpoints
- **Owner:** the ship starts with 3; every hit takes 1; hull levels add 1 each; the great ones can sink her and she comes back at the
  last harbour. `upgrades.js HULL_HP`, `storybeats.js hurtPlayer` / `sinkPlayer`, `state.story.lastHarbour` (set while a harbour is
  open). Mending is a plank per 30 s of peace (salt pork: 15). Planks on the HUD and in the log. A found plank mends one.
- Great ones: a strike every 10 s close in without the gear; the third sinks a new ship.
- Known and harsh, not changed: a fire ticks every 1.5 s, so one fire sinks a new ship; any three hits do too.

## 2026-12-26: the three great ones rebuilt from the owner's sheets
- `leviathanmodels.js` rewritten from the three design sheets (kraken, shark, crab), trophies included; `leviathans.js` poses them anew
  (the kraken's head rises and sinks, the shark's jaw gapes when it charges, the crab rears its claws). Compared view by view in a
  headless browser. Not judged in motion by hand.

## 2026-12-26: documents brought up to date, and main
- README, DESIGN, STYLE, ROADMAP, the owner's guide (text and page), the writer's list, both artbooks (a spread for the great ones) and
  the story file now match the game: parts are built, three hitpoints, the four great ones. Dated audits and proposals are left as written.

## 2026-12-26: the kraken is its arms
- The kraken rebuilt to the owner's picture and rig (`KrakenRoot > ArmPivot_0..7 > Seg_0..4`, their lengths and radii, the root scaled
  2.2): no head or hood. Four poses, froth riding the swell at each arm, arms flat on the water when towed and beached. The trophy (an
  arm on a drying frame) is unchanged. Seen in a headless browser; motion not judged by hand.

## 2026-12-27: harbour rummy at Port Monay
- A card table in the tavern of Port Monay, the Crown's chief harbour (`rummy.js`, rules in `systems/rummyrules.js`, pictures made at
  run time from the game's models in `rummyart.js`). Stake 10 gold; keys, mouse, touch and pad. The other harbours have no table.
- `node scripts/rummy_checks.mjs` (600 games each): a careful player wins about 64%, random pressing about 1%, a game about 6 turns each.
- Played in a headless browser at 1280x720 and 844x390. Not tried: a real pad, a real phone, and how it feels over many games.
- The table redrawn to the owner's mock-up (Leave by the trader, Knock by the piles, brackets under melds), in a high-class room.
- Port Monay made finer than the others and its dice table removed: `finery` and `finePier` in `crownhill.js`, `look.fine` for its quays
  and stalls (`harbourplaceart.js`). Seen in headless stills, bright and dark.
- Long banners on Port Monay's tower; its burned market moved to Little Fen (`brokenplaces.js`, old saves carried over in `systems/rebuild.js`).

## Big seas, goods and a strict Port Monay: options only (2026-12-27)
- `docs/proposals/seas/SEAS.md` with a map of the seas as they are; nothing in the game changed.
- 18 MIDI sketches, one tune a sea by day, in harbour and by night (`docs/ost/`, 55 to 72). Checked by program, not by ear.

## Layout C: the seas drawn apart (2026-12-27)
- `src/layout.js`: islands are rolled on the old map and set on the new one once (the same for hand-placed things). Ring of home water to
  360, a 500-wide gap, then four archipelagos each drawn narrower round its bearing; the Drowned outside. Neutral 'open' water between:
  plain light and sea, "Open water" in the log, no standing to win or lose there.
- Story distances (chapter fog, dread, strata, errand ranges) still count on the old map (`storyR`, `oldDist`), so the channels add
  sailing time and nothing else. Pay, deadlines and stores used follow the real, longer distance: **not balanced yet**.
- Old saves are carried over once (`core/migrate_layout.js`).
- Some rolled islands took another sea, so their look and decor changed; the crab's lair is drawn a little south.
- Checks: smoke passed; `scripts/layout_checks.cjs` (new) and `lair_checks.mjs` clean; `world_checks.cjs` 7/10, the same three fail
  without the change; `spacing_checks.cjs` fails as it did before, with more open water (meant) and a few closer pairs of isles.
  The workshop report lists new decor drawn past the solid shore on some islands. Two NaN geometry errors at Isle of Velo were there before.
- Not judged: how long the crossings feel, errand reach, the balance of pay and stores.


## Other boats: four ways, small craft keep in, never crowded (2026-12-27)
- `src/npcroutes.js`: fishing boats and canoes stay out of the neutral water between the seas; brig, galleon and schooner cross it.
- Passing sails, the named merchants, harbour fishing boats and the three boats on the marks each pick one of four ways anew, with
  their own pace, waiting and wander. The merchants' timetable is new with every load; decided raids are kept in the save.
- At most two named merchants round the captain, no new sail within 110 of another boat or 120 of a harbour, none while four are near.
- The neutral water runs a higher swell (`regionlook.js OPEN_SWELL`); the Gull's speed and deck cargo take it as the ordinary sea.
- Strollers and the lamplighter no longer repeat to the minute.
- Checks: `node scripts/npc_checks.mjs`, build, smoke, a fast-forwarded browser run (no errors, at most 4 sails near). Not judged: how
  it looks and feels in play, merchants at the quays, small boats turning back.

## What is drawn past the shore is solid (2026-12-27)
- `src/decosolid.js`: each island's prop meshes leave the squares they fill at hull height, and `World.collide` keeps ships out of them.
  Passable: flat things on the water, anything above the hull, the rings round the Ribs and the Lagoon.
- Workshop measure, 299 places: hull-height faults 253 to 29 (nearly all flat); mast-height 255 to 94 (rigging still passes through
  fronds, a yard, stonework). All 324 islands within 22 cells can still be landed on. About 1 ms per island built.
- Harbour spacing measured: the closest two are 138 shore to shore (Saltwrack Point and Lorow); nothing moved.

## The Lantern sea: the vigil and the watched water (2026-12-27)
- `systems/vigil.js`: come into a Guild harbour at night with the lamp dark and only words and oil are left till 07:00. Dark for 12 s in
  Guild water and the watch comes alongside: 15 gold, 15 more each time (what you have if you have less), lamp lit, oil to the nearest
  harbour (more is never taken away). Not past story radius 1400, where the fog-wall ways need the dark, nor while a story goal needs
  the harbour. Whistling and the unnamed drowned are only said (`customs.js`). Lines are drafts.
- Fixed: Isle of Velo's rock had no sideways position, so it had no heights and drew black (the two NaN errors).
- Checked in a browser: the watch, the shut harbour, smoke. Not judged: the grace time and the fee in play.

## Each sea's quayside and paper (2026-12-27)
- `quaykit.js`: pier, jetty, the four places by the landing and what stands round them, by region. Home and Haven Hesk keep the plain
  quay. Drowned generator harbours get one of three ruins behind the town (temple front, aqueduct, round hall). Lantern house walls are
  white now; a Lantern harbour that is not hand-made gets a small light.
- `regionpaper.js`: the Crown Ledger, Guild Notices, the Cays Cheer, the Reef's torn sheet; home keeps the Tidings; the Drowned sell none.
  Routes and bounties on the Reef sheet are lore only. Lines are drafts. The open paper scrolls now (it was cut off).
- Checked in a browser (pictures), smoke, story check, workshop report (no collision faults). Not judged: how it reads in play.

## Reef netting, the docks, the papers' paper (2026-12-27)
- Reef quays: reed matting behind the places and nets on tall poles (`quaykit.js`).
- Piers by sea, two builds each, picked by the harbour's seed (`quaykit.js pierDeck`): Crown causeway or flagged columns; Free Cays
  painted planks or bamboo; Reef gapped planks or log raft; Lantern white stone or white boardwalk; Drowned slabs or paved way. Tama and
  Port Monay keep their own. Deck height and width unchanged.
- `ui/paperskin.js`: each sheet's paper drawn in code (tooth, yellowing, foxing, creases, browned edges), and a thin second layer over the
  print so the ink takes it too. No image files.
- Checked: pictures, smoke, story check, workshop report (look only).


## 2026-12-27: docks from the owner's sheet, a quieter sea, the small dev file

- The four bright seas' piers, roofs and dressing rebuilt after the owner's concept sheet (`quaykit.js`): Crown stone causeway, Free Cays
  painted planks and lantern strings, Reef nets and a low landing (no raft or boat: they could be sailed through), Lantern white stone and a signal tower.
- No storm curtains or storm bank on the horizon; no sail gauge; no speech bubbles over ships (passing ships only offer, at the foot;
  chat-only calls are gone, and with them the news they carried).
- `pocket-pirates-dev.html` is the full game plus `ui/testpanel.js` (F10) and nothing else.
- A poor harbour's pier end is broken planks over water, no longer a black patch (world.js pl_quayPoor).

## 2026-12-27: two harbours change seas
- Grander Bay to the Reef, Gloomhaven Isle to the Lantern Guild (`layout.js MOVED`; ids unchanged, so saves and errands hold). Layout and lair checks, smoke and story check pass; the 12 spacing failures are unchanged from before.
- Open: Grander Bay is now about 3870 from the anglerfish lair (was 630). Owner to decide.

## 2026-12-27: the anglerfish and the crab swap
- Lairs, harbours and lines swapped (`lairs.js`, `leviathans.js BEASTS`, `maralines.js`): anglerfish at Port Galia (waits on its tavern being mended), crab at Little Fen. This settles the long tow noted above. A save already on either quest keeps its old chart mark.

## 2026-12-27: less text
- After a five-part audit of the dialogue: unused and repeated lines removed (about 30 files). Kept: the bugs where a line should be heard and is not, outdated wording, the phone-only "This week" / "On the quay" rows, story text in the raider narration and the two bell clappers. Switching reefs or blockades back on needs their lines written again (git has the old ones).

## 2026-12-27: silent lines heard, one negation
- Fixed: the desk says every overheard thing in turn (click to hurry); a ship with a dry lamp asks aloud; Mara answers Haven Hesk's works; the fruit row is found at the market stall; named ships speak their refusals and payments.
- About 55 lines reworded to one negation.

## 2026-12-28: sea name only, no speaker names
- The top-left place line shows the sea she is in; speech boxes and harbour talk no longer print the speaker's name.

## 2026-12-28: ace high, bite distance, test teleport
- Rummy: Q K A and J Q K A are runs.
- The four great ones bit at 46 from their lair; now when some part is within 10 of her (angler: over her body; kraken: also among its arms). Checked in the browser at set distances.
- The dev file's teleport to a sea clears the remembered peak dread.
