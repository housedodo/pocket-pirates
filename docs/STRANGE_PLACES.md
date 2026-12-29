# The strange places

The wrong-geometry places of the open sea, as the code has them on 2026-12-29 (seed 1337). Five places: the tower, the Treads (the
stairs), the Colonnade, the Lintel and Still Water. Only the tower is built as non-Euclidean (bigger inside than out); the other four
are the "monumental places", which lie in smaller ways. A sixth, the Lattice, was taken out.

Rules all five keep: no text, no chart mark, no goal, no line from Mara about what they are (RULES 24b and 24c do not hold for
them). What they are is never said. One unit is about 1.3 m; the Gull is 6.9 long and her masthead 7.9 above the water.

| Place | Where (x, z) | Water | What it does |
|---|---|---|---|
| The tower (code: the Cistern) | -250, -1975 | the Lid, north | trades with you |
| The Treads | 375, 1875 | the Dim, Reef | nothing yet |
| The Colonnade | -1612, 555 | the Dim, Lantern | a way home |
| The Lintel | 2100, 25 | the Lid, east | takes half a day |
| Still Water | 780, -1299 | the Slack | fish from other seas |

## 1. The tower
**Outside.** A squat stone drum 44 across and about 50 high, a weed line at the water. One sea gate on the south side, framed in pale
worn stone, a little wider than the Gull, hazy white inside, with a ring bolt beside it.

**The lie.** Through the gate you are in a round basin 300 across with walls 124 high and black arches all round. The drum is gone.
Out through the gate and you are back at the drum's door. The wind is weak inside and the music thins.

**It changes each visit**, never while you watch:
- The basin is 3% wider each time, up to 40% wider.
- One more arch shows the hour outside. That light is late: it keeps the light of your last visit and catches up over about a minute.
- The walls go up past the old rim into black, 150 higher per visit, up to 900.
- From the 2nd visit a wake is still circling on the water: yours, from last time.
- From the 3rd visit there is a second gate in the far wall, gone before you reach it.

**What it does.** A pontoon with one lamp and a small boat tied to it, her oars wet, nobody there. One thing lies on it each visit.
You take it and leave something of yours: the cheapest crate, else your best fish, else a remnant from the chest. Never gold.
- What the sea took from you (a sunk hold, a lost towed boat) is there first.
- Then, in order: 2 crates of blue salt, a bottle, a cosmetic, a wet rope, 2 crates of saffron, the backward compass, a cosmetic.
- What you leave stays. The pontoon gains a plank per trade and lies further in each time.
- After the last thing the boat is gone and only the lamp is left to take. It never needs oil.

## 2. The Treads (the stairs)
**What is there.** Nine stone treads, 150 wide, climbing out of the sea, each 9 high and 26 deep. The first is awash, and the Gull
grounds on its edge. On top stands a doorway whose frame reaches 154.

**The lies.**
- The risers keep one pale light at noon and at midnight. At night the fog does not take them, so they are the only shape in sight.
- Through the door it is the other half of the day: warm at night, cold by day.
- With the camera pulled far back there are eleven treads, at the same total height.
- On about two nights in five, more treads go down into the sea, deeper than the sea is.

**At a person's size.** Rope notches up the second riser, an iron ring, an unlit lantern. One fallen block leaves a narrow channel
beside the stair.

**What it does.** Nothing. It was left waiting (2026-12-24).

## 3. The Colonnade
**What is there.** Two rows of twelve six-sided columns, 96 rising to 140, each twisted 30 degrees. The rows close from 44 apart to
14 and lean in until the last pair touch. A mooring ring sits on the last column at the height of the Gull's rail.

**The lies.** The columns stand closer together towards the end, so it looks longer than it is. They are lit from the dead end, not by
the sun. The wind dies by the fourth pair and the music drains away. A white wall closes the end. On about half of your returns from
deep inside, there is one more column than there was, behind you.

**What it does.** Put the ship's lamp out (L, or run dry). The white wall thins and a small light shows behind it. Sail through and
you are off Tama, with the dread eased. With the lamp lit it is a wall.

## 4. The Lintel
**What is there.** Two stone uprights 168 out of the water and a lintel across them to 192. Tally scratches at a person's height,
seven groups, the last unfinished.

**The lies.**
- It always turns to face you, slowly enough that you do not see it turn.
- Its upper half shows as a grey shape far off, through any fog.
- On about one approach in three, the gap under it shows the sky of the other half of the day, gone before you get there.
- In the slot the hour flips and the music stops.
- The first time you come out, the wind has turned right round, and swings back over two minutes.

**What it does.** Sail right through and it is half a day later: clock, day, and half a day's food and water. Back out the way you
came and nothing has happened.

## 5. Still Water
**What is there.** Nothing. A patch 320 across in mid-ocean where the sea lies dead flat, with no wind, foam, glitter or small life.

**The lie.** On about half of your visits one ring of ripple spreads a long way off, with nothing to make it.

**What it does.** A line let down does not find the bottom. It brings up fish from other seas, at any hour, with new species a little
likelier.

## Still open
- What any of them is, and who ties up the boat at the tower.
- Whether any of them becomes a clue.
- What the Treads do.

## Visiting them (dev builds)
- `__game.goDeep('cistern' | 'treads' | 'colonnade' | 'lintel' | 'still')` puts the ship at the approach.
- `__game.deep()` lists the rare events; for example `__game.deep('cistern-wake')` or `__game.deep('treads-below')`.
- Code: `systems/deepforms.js` (tower), `systems/megaliths.js` (the other four), `systems/deepuse.js` (what they do),
  `systems/deepbeats.js` (the ring).
