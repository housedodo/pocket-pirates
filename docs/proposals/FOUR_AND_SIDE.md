# Four main stories, and side stories that stand alone

Proposal, 2026-12-25. The owner's brief: four main story endings (She Rises, Your Seat, the other captains, The Tune Is Kept); side
stories as a separate endeavour, not tied to the main story and playable without it, though progress is still needed to reach
their places; Haven Hesk is a side story. Nothing here is built. What is marked **you decide** is open.

## 1. The one rule

**The main story never needs, counts or mentions a side story. A side story needs only that its place can be reached.**

| | Main story | Side story |
|---|---|---|
| Leads to | one of the four endings | its own last scene |
| Starts | by the chapters | by meeting somebody, never by a message |
| Opens the fog | yes, by chapter | never |
| Gives signs, or weight on the last throw | yes | never |
| Pays in | understanding, and a way to end it | gold, goods, a changed place, something for the ship |
| Can be ignored or left half done | no | yes, at no cost |

The only link that stays is the fog: a chapter opens the water, and the side stories in it can then be sailed to.

## 2. The four main stories through the chapters

| Chapter | She Rises | Your Seat | The other captains | The Tune Is Kept |
|---|---|---|---|---|
| II Working Waters | first wrong thing at Tama | the empty berth, the cut line, the hole dug first | Hollis (Tama) | |
| III Loose Talk | first throw | the Kestrel | | |
| IV What They Write Down | second throw | the table laid for two | Ivo (Free Cays), Esme (Crown) | the Two Players: you learn it |
| V What They Left | third throw, the Bell Below | the Name Wall, the Other Captain | Greta (Lantern), Bastien (Reef) | Music out of the Fog |
| VI The Quiet | fourth throw, the Colour | the lost sailors | Dorin (Drowned) | |
| VII The Table | **throw** | **sit** | **pass the die round** | **hum** |

- She Rises is the spine: everybody plays it. The other three are earned beside it, and any number of them can be open at the Table.
- The Bell Below, the Colour, the Other Captain and Music out of the Fog are awake in every game. Today three of seven are picked at random.
- The six are already spread over the waters in the order the chapters open them, so their errands do not move.
- **You decide: the seventh captain.** There are six people and the seventh chair is the player's. I would keep that: it joins this story to Your Seat.

**You decide: a high throw.** Today a throw can also end in the Long Sleep or Good Dreams, and walking away is the Unseen Throw. I would let
all three stop being endings: she writes it down, you sail on, and the Table is still there. A low throw is She Rises. The die stays a real
risk, and side stories can still be finished after a good throw.

## 3. The side stories

"Less is more" holds here too, so I would start with four and keep the others switched off.

| Side story | Where | What it is | Its own ending |
|---|---|---|---|
| **Haven Hesk** | the fog harbour | bring food and people to an empty harbour. The six specialists and the great works belong to it. | a living home port, or a note under a lamp |
| **The Patience** | open sea, from chapter III | a family on a patched sloop, met three times | their stilt hut is lit |
| **The Red Widow** | open sea, from chapter III | a captain hunting a ship like yours | her ship adrift, and the last line of her log |
| **Harbour people** | harbours, from chapter II | the eight residents, four visits each | their harbour changes for good |

Haven Hesk is the large one and the main use for gold late in the game. The others are short.

**Off, one switch each, to bring back later:** the Ferryman's Coin, the Strange High House, the Hollow Harbour, the Toll, the Quiet Hand, the
Charter, the ghost ships, the pieces of an old story, the Edge, the diver.
**Stays, without a story:** raiders as danger, wrecks as gold, strange places, the Sunday race.

## 4. What ties them together today and has to be cut

| Tie in the code | Change |
|---|---|
| `clues.js`: the threads' signs count towards the seven questions | the four main threads keep theirs; the Coin, High House and Hollow Harbour count for nothing |
| `conduct.js`: a rebuilt Haven Hesk, residents' stories and the Patience move the last throw by up to 2 | they no longer count. The six, parcels, passengers and spared raiders still do |
| `conduct.js reading`: Mara reads those deeds aloud at the Table | those lines go. Each side story gets a page of its own in the Ship's book |
| `threads.js pickForSave`: three random threads a game | the four main ones, always |

## 5. How the player tells them apart

- **The goal on screen is always the main story.** A side story never takes its place.
- **Orders, in the captain's log, gets two parts:** the voyage on top, and below it "Other people's business", one line for each side story you
  have met. Nothing is listed before you meet it, so nothing nags.
- **No side story interrupts.** Somebody speaks once. Sailing on is an answer.
- After any ending but She Rises, the side stories go on. She Rises is the end of the world and stays that way.

## 6. The order I would build it in

1. **A switch for each story** (`src/stories.js`, like `src/seathings.js`): `main`, `side` or `off`. The story map in the Workshop reads the same file.
2. **Cut the ties** of section 4.
3. **A check that keeps them cut:** `workshop:story` fails if a side story feeds the main one, or if the main one needs a side story.
4. **The four main stories** placed in the chapters as in section 2, and the Table with four endings.
5. **The log's two parts** and the side stories' pages.
6. **Two test voyages:** one from the first chapter to all four endings with every side story off, and one that finishes every side story without going to the Table.

Old saves keep what they have finished; a story that is switched off simply stops.

## 7. What it costs

- Kindness to the Patience or to Haven Hesk no longer helps you at the Table. That was a good idea, and it is the price of keeping them apart.
- Games are more alike without the random threads. Variety comes from which side stories you meet.
- Your Seat has fewer signs to be found by. It still needs signs from three waters, so step 6 must show that this is fair.
- Some new lines are needed: the log heading, the side pages, and what is said after a high throw. They would be drafts for you.
