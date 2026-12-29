# The strange places

The wrong places of the open sea, as the code has them on 2026-12-29 (seed 1337). Four places: the tower, the Arch, Still Water and the
flat hut. Only the tower is built as non-Euclidean (bigger inside than out); the Lattice, the Colonnade, the Treads and the Lintel were
taken out.

Rules they all keep: no text, no chart mark, no goal, no line from Mara about what they are (RULES 24b and 24c do not hold for
them). What they are is never said. One unit is about 1.3 m; the Gull is 6.9 long and her masthead 7.9 above the water.

| Place | Where (x, z) | Water | What it does |
|---|---|---|---|
| The tower (code: the Cistern) | -250, -1975 | the Lid, north | trades with you |
| The Arch | -2752, 275 | the Drowned, past the Lid | a way home |
| The flat hut | 2175, -1049 | the Drowned, past the Lid | nothing |
| Still Water | 780, -1299 | the Slack | fish from other seas |

The Arch and the flat hut stand alone: nothing within about 700 of either.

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

## 2. The Arch
One long rounded arch of dark basalt, worn and broken, grown over old masonry that shows through where the rock has split. It stands
where the Colonnade was meant to be, out of place but of the sea it is in. As you come near, the picture turns sharp and still, with its
own pale evening. Under the water are stairs, piers and arches, with a light at the bottom and no lamp. Knobs: `systems/arch/params.js`.

**What it does.** With the ship's lamp out, a small light shows beyond the opening. Sail through and you are off Tama.

## 3. Still Water
**What is there.** Nothing. A patch 320 across in mid-ocean where the sea lies dead flat, with no wind, foam, glitter or small life.

**The lie.** On about half of your visits one ring of ripple spreads a long way off, with nothing to make it.

**What it does.** A line let down does not find the bottom. It brings up fish from other seas, at any hour, with new species a little
likelier.

## 4. The flat hut
A sandbar, a shack on stilts and a rowing boat, in flat colour with no light and no waves. It can be sailed all the way round: the
island never moves, the shack keeps its face to you, and under the water there is something that depends on the side you look from.

| From | What is different |
|---|---|
| South | a dark inverted house hangs under the shack; the boat is on your right |
| East | mirrored; amber windows under the water; the boat is on your left |
| North | a blank back wall and a broken stair; under the water a stone lighthouse; no boat |
| West | the stilts are twisted; the house below is doubled; a straight dark line runs in the water, and crossing it cuts the sea's sound |

It grows over three laps: deeper below, a faint amber, then no boat at all and a rope holding nothing. Leaving clears it.
Details and knobs: `docs/DESIGN.md` and `systems/picture/params.js`.

**What it does.** Nothing.

## Still open
- What any of them is, and who ties up the boat at the tower.
- Whether any of them becomes a clue.

## Visiting them (dev builds)
- `__game.goDeep('cistern' | 'arch' | 'picture' | 'still')` puts the ship at the approach.
- `__game.deep()` lists the rare events; for example `__game.deep('cistern-wake')`.
- Code: `systems/deepforms.js` (tower), `systems/arch.js`, `systems/picture.js`, `systems/megaliths.js` (their solids and calm water,
  and Still Water), `systems/deepuse.js` (what they do), `systems/deepbeats.js` (the ring).
