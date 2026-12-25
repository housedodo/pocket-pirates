# The horror: what there is, and what to add (2026-12-25)

A proposal for the owner. **The five sights of part 2 are built (2026-12-25).** Owner: "not have it be too complicated and intervowen"; "I want it to be a visual
experience so it is not just another sailing game". Read from the code, not played through.

## 1. What is in the game
Chapters and how far they reach: I 430, II and III 820, IV 1250, V 1650, VI 1950, VII no wall.

**Near home, small (from chapter I)**
- Two berths, a hook that is already in it, a hole that was already dug.
- The Friday paper that turns to gibberish; the warnings between the menu lines.
- Five homecomings (chapters II to VI): the chair on the pier, the old post with the Gull's name, the missing house, the greeting as a stranger, the blue door.

**The hut (from chapter III)**
- The black hut, the woman, the die; it stands on another island each time. A bad throw bursts into the dread for a moment.

**The sea going wrong, by itself (grows with the dread)**
- Colours drain, warm ones first; the middle distance goes milky; the light dips under no cloud. Gulls become crows, animals leave, waves grow.
- Omens: a school of fish that turns to look, a sea's edge that stands too high, moon glitter under no moon, gulls hung in the air, the Gull herself far off, six seconds in which every animal stops.
- Being followed: a wake with no ship, a sail that keeps your pace, a sail that copies you, then the follower.
- The Averted: a pale neck 65 high that always has its back to you.
- The three lost sailors; the empty Pained Raven.

**Places**
- Threads: the Bell Below, the Other Captain, the Music out of the Fog (V), the Colour (VI).
- Hand-made: the Drowned Bell, the Halved Isle, the Name Wall, the Table for two, the Sunken Street, the lighthouse lit at noon.
- Giant: Still Water (1515 from Tama), the Colonnade (1705), the stair in the sea (1912), the tower with a sea inside (1990), the gate that turns the day (2100).
- Once each: a bell that answers from below (641), the same island again and again (972), the strait that turns you round (1231), the hour that stops (1531), the second Tama (1641), the island never reached (1789), the route in another hand, the missing beat, the stare through the glass.
- The Mark: gulls over nothing, and the cairns that point at it.

**The deepest water**
- Eleven effects: glass sea, broken HUD, mad wind, Mara breaking, lighthouses that stare, watchers, a chart that draws itself, two black suns and the loop, the wrong ocean, wrong catches, the arches and the Eye.

**The endings**: the sky that opens (She Rises), the chair (Your Seat), the die passed round (The Last Errand), the tune.

## 2. The five sights (the owner's, built 2026-12-25, `src/systems/sights.js`)
| Chapter | Where | The sight |
|---|---|---|
| I | | Nothing: everything stays normal. |
| II | past where the first fog wall stood, 450 or more from Tama | **Night at noon.** For two seconds it is night. Mara, after: "I have never stayed awake longer than a day." |
| III | anywhere at sea, 450 or more | **The backwards fog.** Haven Hesk's fog closes in and the band plays backwards, for thirty seconds. Mara, after: "Isn't the sea beautiful today." |
| IV | Crown or Free Cays water, 600 or more from Tama | **Ten seconds.** The picture tears; the deepest dread, the band chopped up at full DREAD; then the cosy sea again. |
| V | Lantern or Reef water, 700 or more | **The second sea.** The same sea hangs overhead, with the Gull on it, for sixteen seconds. |
| VI | on the way out to the Drowned water, 1250 or more | **The Eye, not yet.** It draws itself down a blue sky for 25 seconds and is gone just before it opens. |

Once each, by day; the weather clears first. Only Mara's two lines are said about them.

## 3. What is wrong with the rest
1. **It is in the wrong place.** Every other giant sight stands past 1500 (chapters V to VII). In chapters I to III the horror is small, or text (since then: the sights of II and III).
2. **Much of it is easy to miss.** Omens and wonders are rare and silent, most are optional.
3. **The deepest water does eleven things.** Several are interface tricks. They take the eye off the sea.

## 4. Proposed and turned down
The shadow under the ship, the sea's breath, the walking hut (owner, 2026-12-25: "None of these"). Not to be brought back unasked.

## 5. Still open
The deepest water does eleven things; five would do. How the dread itself should lie: `DREAD.md`.
