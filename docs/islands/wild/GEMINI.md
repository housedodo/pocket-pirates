# Redesigning the wild islands with Gemini

This folder has everything: `stylesheet.png` (attach it once), `sprites/` (attach one per island) and the prompts below, ready to copy.

There are 201 wild islands in the game, but only **13 kinds**. The game turns each kind into many islands with different outlines and sizes. So you redesign 13, and all 201 change. The hand-made places, Tama and the harbours are not in here.

## What you do
1. Open a new Gemini chat. Attach `stylesheet.png` and send the **first message**.
2. For each island attach its `_day.png` and send its **prompt**. This gives picture 1.
3. When you like picture 1, send the **dark**, **top** and **parts** prompts, one at a time.
4. Save them under the names given, and send them to me. Start a new chat every 3 or 4 islands, with the first message again, or Gemini forgets the style.

You do not need to do all 13. Picture 1 alone is enough to start with; I can work out the rest, but then I decide how the dark version looks. The most useful ones to do first are those a player sees most: mangrove (32), atoll (26), treasure isle (25), sandbar (22), dune (16).

## What happens to your pictures
The game has no picture files in it; every island is built from simple shapes in code. I rebuild your design as a 3D model. So:
- **I take over:** the overall shape, the one big feature, which objects there are, how they are arranged, and the colours.
- **I cannot take over exactly:** fine texture, single leaves, soft light, very thin things.
- **It will vary:** no two islands of a kind are the same in the game. Your feature is on each of them, but outline and arrangement change.
- **Colours shift by region:** golden in the Free Cays, grey in the Drowned waters. You only need one version.
- **Limit:** about 2,000 triangles an island. That is roughly 12 trees, 8 rocks and one big feature.

## Check before you send it to me
- One island, complete, plain background.
- You recognise it when you squint.
- Everything under "must be on it" is there, and the open spots are really open.
- The dark one is clearly the same island.
- No text, people, chests, markers or glowing things (except in the volcano).

## First message (once per chat, with `stylesheet.png`)

```text
You are a low-poly concept artist for my game HOIST. I will send you pictures of its islands one at a time and you will redesign them. A programmer rebuilds your pictures by hand as simple 3D models, so shapes must be clear and countable. The attached style sheet shows the palette and all islands as they look now. Follow these rules for every picture.

THE GAME: a cosy Caribbean pirate game that slowly turns into cosmic horror. The horror is only hinted at. No gore, no monsters, no faces, no eyes.

STYLE
- PlayStation 1 graphics, about 1997: low-poly, flat-shaded, visible facets, hard edges.
- Chunky pixels, as if drawn 270 pixels high and scaled up. Dithering between flat colours instead of smooth gradients.
- Build everything from simple shapes: boxes, cones, cylinders with 4 to 8 sides, faceted lumps for leaves and rocks. A palm crown is 7 to 9 flat leaves.
- Use only the colours on the style sheet. Warm light from the upper left, cool blue-violet shade.
- Everything slightly crooked and weathered. Never symmetrical, never a perfect circle.
- Few big readable things with calm open ground between them. No tiny clutter.
- One strong feature per island that I recognise from far away as a black shape.

PICTURE
- One single island, complete, centred, nothing cut off, with a little space around it.
- Flat background in exactly #5a8a9a. No sea, no waves, no foam, no sky, no horizon, no shadow on the background.
- The island ends in a clean edge at the waterline.
- No text, labels, numbers, arrows, frames, people, ships or animals unless I ask for them.

FOR EVERY ISLAND I WILL ASK FOR FOUR PICTURES, one after the other:
1. DAY: from the front and slightly above (about 30 degrees), the same angle as the picture I send.
2. DARK: exactly the same island, same angle, same position of everything, but abandoned.
3. TOP: exactly the same island from straight above, like a map.
4. PARTS: every different object on the island shown once, on its own, in a row, not overlapping, same scale.

Pictures 2, 3 and 4 must show the same island as picture 1. Do not redesign it between pictures.

Do not draw anything yet. Answer only "Ready".
```

## The islands

Sizes are in game units. Your ship is about 8 long and its mast about 8 high.

### Sandbar: 22 in the game

![Sandbar](sprites/sandbar_day.png)

Attach `sprites/sandbar_day.png`. Save as `sandbar_1_day.png`.

```text
Picture 1, DAY. Redesign the attached island: SANDBAR.
A bare low sand island, the emptiest place in the game.
It is about 20 units wide and 1 units high at most. For comparison: the player's ship is 8 units long and a palm is 5 to 7 units high.

MUST BE ON IT: one feature that makes it worth looking at from far away (for example a single leaning palm, or a half-buried old spar); 1 to 3 palms at most; 2 low rocks; a few shells and pieces of driftwood along the tide line; thin beach grass on the highest part.
MUST STAY OPEN: an open grassy patch about 5 units wide where three sheep can stand (do not draw the sheep).
IMPORTANT: It must stay nearly empty. No hill, no rock wall, no hut.

Keep the kind of island, its size and its height. You may change the outline, the arrangement and the shape of everything on it. Make it more interesting and easier to recognise than the attached one. One side of the shore must be low and open so that a boat could land. Flat #5a8a9a background, no text.
```

Dark prompt: the general one below, but with this line added: `- A row of stakes stands in the sand. Nobody put them there.`

### Dune: 16 in the game

![Dune](sprites/dune_day.png)

Attach `sprites/dune_day.png`. Save as `dune_1_day.png`.

```text
Picture 1, DAY. Redesign the attached island: DUNE.
A long, narrow island with one sand ridge running down its length.
It is about 18 units wide and 3.3 units high at most. For comparison: the player's ship is 8 units long and a palm is 5 to 7 units high.

MUST BE ON IT: one clear ridge line with a steep side and a gentle side; beach grass along the crest; one wind-bent small tree or dead trunk on the ridge; driftwood at one end; 2 or 3 rocks.
MUST STAY OPEN: an open grassy patch about 5 units wide for sheep (do not draw the sheep).
IMPORTANT: Clearly longer than wide, about two to one. The ridge is the silhouette.

Keep the kind of island, its size and its height. You may change the outline, the arrangement and the shape of everything on it. Make it more interesting and easier to recognise than the attached one. One side of the shore must be low and open so that a boat could land. Flat #5a8a9a background, no text.
```

### Spit: 14 in the game

![Spit](sprites/spit_day.png)

Attach `sprites/spit_day.png`. Save as `spit_1_day.png`.

```text
Picture 1, DAY. Redesign the attached island: SPIT.
A thin hook of sand, low in the water, longer and curved at one end.
It is about 12 units wide and 0.9 units high at most. For comparison: the player's ship is 8 units long and a palm is 5 to 7 units high.

MUST BE ON IT: a narrow curved tongue of sand; one palm at the thick end; old broken stakes in the sand at the thin end; 2 rocks; a line of seaweed and shells.
MUST STAY OPEN: the inside of the hook must be open water, calm and clear.
IMPORTANT: Very narrow and very low. A wave could nearly cross it.

Keep the kind of island, its size and its height. You may change the outline, the arrangement and the shape of everything on it. Make it more interesting and easier to recognise than the attached one. One side of the shore must be low and open so that a boat could land. Flat #5a8a9a background, no text.
```

### Atoll: 26 in the game

![Atoll](sprites/atoll_day.png)

Attach `sprites/atoll_day.png`. Save as `atoll_1_day.png`.

```text
Picture 1, DAY. Redesign the attached island: ATOLL.
A ring of sand around a turquoise lagoon.
It is about 32 units wide and 1.1 units high at most. For comparison: the player's ship is 8 units long and a palm is 5 to 7 units high.

MUST BE ON IT: a complete, uneven ring of sand; a lagoon in the middle in two shades of turquoise; 6 to 9 palms spread unevenly on the ring, one group closer together; ONE small hut on posts at the inner shore with a ladder; a few shells.
MUST STAY OPEN: the lagoon must be open and empty in the middle, because in the dark version something stands there.
IMPORTANT: The hole in the middle must be readable from the side as well as from above. Do not make the ring a perfect circle.

Keep the kind of island, its size and its height. You may change the outline, the arrangement and the shape of everything on it. Make it more interesting and easier to recognise than the attached one. One side of the shore must be low and open so that a boat could land. Flat #5a8a9a background, no text.
```

Dark prompt: the general one below, but with this line added: `- In the middle of the lagoon stands one black stone post, taller than the palms. The hut is still there, its door open.`

### Jungle hill: 9 in the game

![Jungle hill](sprites/jungle_day.png)

Attach `sprites/jungle_day.png`. Save as `jungle_1_day.png`.

```text
Picture 1, DAY. Redesign the attached island: JUNGLE HILL.
One green hill covered in palms and undergrowth.
It is about 34 units wide and 8.6 units high at most. For comparison: the player's ship is 8 units long and a palm is 5 to 7 units high.

MUST BE ON IT: one rounded hill, off centre; 8 to 12 palms of different heights leaning different ways; one tree much taller than the others; bushes, ferns, a few bright flowers; one fallen log and one stump; a strip of beach; a bare rock face on one side of the hill.
MUST STAY OPEN: one clear flat spot with a single straight tree a captain could fell, and a rocky spot at the shore where a cave mouth can sit.
IMPORTANT: Palms stand on the slopes. Leave the very top open so that the hill shape is visible.

Keep the kind of island, its size and its height. You may change the outline, the arrangement and the shape of everything on it. Make it more interesting and easier to recognise than the attached one. One side of the shore must be low and open so that a boat could land. Flat #5a8a9a background, no text.
```

### Twin peaks: 6 in the game

![Twin peaks](sprites/twin_day.png)

Attach `sprites/twin_day.png`. Save as `twin_1_day.png`.

```text
Picture 1, DAY. Redesign the attached island: TWIN PEAKS.
Two green peaks with a low saddle between them.
It is about 32 units wide and 10.7 units high at most. For comparison: the player's ship is 8 units long and a palm is 5 to 7 units high.

MUST BE ON IT: two pointed peaks, one clearly higher; a low pass between them where you can see through to the sky; dense green in the pass; bare rock at both tips; 6 to 10 palms low down; a strip of beach.
MUST STAY OPEN: one clear flat spot in the pass with a single tree to fell, and a rocky spot at the shore for a cave mouth.
IMPORTANT: The gap between the peaks is the silhouette. It must read as two at first glance.

Keep the kind of island, its size and its height. You may change the outline, the arrangement and the shape of everything on it. Make it more interesting and easier to recognise than the attached one. One side of the shore must be low and open so that a boat could land. Flat #5a8a9a background, no text.
```

### Low canopy: 14 in the game

![Low canopy](sprites/canopy_day.png)

Attach `sprites/canopy_day.png`. Save as `canopy_1_day.png`.

```text
Picture 1, DAY. Redesign the attached island: LOW CANOPY.
A flat, shady island under a few broad trees.
It is about 38 units wide and 3.1 units high at most. For comparison: the player's ship is 8 units long and a palm is 5 to 7 units high.

MUST BE ON IT: flat ground; 5 to 7 broad trees with wide flat crowns that nearly touch; ONE giant tree that rises above them; grass, bushes and flowers in the light between the shadows; a strip of beach all round.
MUST STAY OPEN: one open clearing about 5 units wide that is visible from above.
IMPORTANT: No palms here. The broad flat crowns are what makes it different from the jungle hill.

Keep the kind of island, its size and its height. You may change the outline, the arrangement and the shape of everything on it. Make it more interesting and easier to recognise than the attached one. One side of the shore must be low and open so that a boat could land. Flat #5a8a9a background, no text.
```

### Mangrove: 32 in the game

![Mangrove](sprites/mangrove_day.png)

Attach `sprites/mangrove_day.png`. Save as `mangrove_1_day.png`.

```text
Picture 1, DAY. Redesign the attached island: MANGROVE.
Mud, roots and dark water. The most common island far out.
It is about 32 units wide and 1.8 units high at most. For comparison: the player's ship is 8 units long and a palm is 5 to 7 units high.

MUST BE ON IT: 7 to 10 mangrove trees on arched stilt roots, some standing in the water past the shore; low wide dark green crowns; brown-green mud with puddles; two narrow channels of water cutting into the island; reeds at the edge; a white heron or two in the shallows.
MUST STAY OPEN: one group of three small trunks at the shore that can be tapped for pitch (no bucket, no tools).
IMPORTANT: There is NO beach and no yellow sand. The shore is mud and roots, and the edge is broken up.

Keep the kind of island, its size and its height. You may change the outline, the arrangement and the shape of everything on it. Make it more interesting and easier to recognise than the attached one. One side of the shore must be low and open so that a boat could land. Flat #5a8a9a background, no text.
```

Dark prompt: the general one below, but with this line added: `- Long grey moss hangs from the branches.`

### Rock spires: 10 in the game

![Rock spires](sprites/rocky_day.png)

Attach `sprites/rocky_day.png`. Save as `rocky_1_day.png`.

```text
Picture 1, DAY. Redesign the attached island: ROCK SPIRES.
Bare rock with tall spires, a danger to ships.
It is about 30 units wide and 12.7 units high at most. For comparison: the player's ship is 8 units long and a palm is 5 to 7 units high.

MUST BE ON IT: a steep rock mass with 3 to 5 spires of very different heights, one clearly the tallest; layers of grey in the rock; 1 or 2 separate rock stacks in the water beside it; patches of moss; ONE small stubborn palm or bush; a narrow stony shore.
MUST STAY OPEN: a flat ledge where a small lighthouse can stand on some of them (do not draw it), a dark seam in the rock with rust-coloured ore, and a low spot at the shore for a cave mouth.
IMPORTANT: Squared, blocky rock. No smooth grey cones.

Keep the kind of island, its size and its height. You may change the outline, the arrangement and the shape of everything on it. Make it more interesting and easier to recognise than the attached one. One side of the shore must be low and open so that a boat could land. Flat #5a8a9a background, no text.
```

### Table rock: 9 in the game

![Table rock](sprites/mesa_day.png)

Attach `sprites/mesa_day.png`. Save as `mesa_1_day.png`.

```text
Picture 1, DAY. Redesign the attached island: TABLE ROCK.
A flat-topped rock with steep sides in two big steps.
It is about 30 units wide and 8 units high at most. For comparison: the player's ship is 8 units long and a palm is 5 to 7 units high.

MUST BE ON IT: a flat top, two high steps with nearly vertical sides; layered bands of warm and grey stone; dry grass and one low bush on top; fallen blocks at the foot; a wide rocky shelf round it with a little sand.
MUST STAY OPEN: a dark seam with rust-coloured ore at the foot, and a low spot at the shore for a cave mouth.
IMPORTANT: The top must be flat and wide. Not a pyramid.

Keep the kind of island, its size and its height. You may change the outline, the arrangement and the shape of everything on it. Make it more interesting and easier to recognise than the attached one. One side of the shore must be low and open so that a boat could land. Flat #5a8a9a background, no text.
```

### Sea arch: 9 in the game

![Sea arch](sprites/arch_day.png)

Attach `sprites/arch_day.png`. Save as `arch_1_day.png`.

```text
Picture 1, DAY. Redesign the attached island: SEA ARCH.
A rock island with a natural stone arch reaching into the sea.
It is about 24 units wide and 12.9 units high at most. For comparison: the player's ship is 8 units long and a palm is 5 to 7 units high.

MUST BE ON IT: a natural arch with one foot on the shore and the other in the water, big enough for a small rowing boat to pass under; a rocky hill behind it, lower than the arch is wide; 1 or 2 spires; moss; a narrow stony shore.
MUST STAY OPEN: open water under the arch, and a dark seam with rust-coloured ore on the hill.
IMPORTANT: The arch must look worn by the sea, uneven and heavier on one side. Not two pillars with a beam on top, as it is now.

Keep the kind of island, its size and its height. You may change the outline, the arrangement and the shape of everything on it. Make it more interesting and easier to recognise than the attached one. One side of the shore must be low and open so that a boat could land. Flat #5a8a9a background, no text.
```

Dark prompt: the general one below, but with this line added: `- The arch is whole and clean, as if it was new.`

### Volcano: 9 in the game

![Volcano](sprites/volcano_day.png)

Attach `sprites/volcano_day.png`. Save as `volcano_1_day.png`.

```text
Picture 1, DAY. Redesign the attached island: VOLCANO.
The biggest and highest wild island: a black cone that smokes.
It is about 62 units wide and 22.4 units high at most. For comparison: the player's ship is 8 units long and a palm is 5 to 7 units high.

MUST BE ON IT: a broad black cone with a crater; a small glowing orange pool in the crater; 2 or 3 thin glowing cracks running down one side; a few chunky puffs of grey smoke; ribs of dark rock down the flanks; burnt dead tree trunks; a strip of green with 2 palms at one side of the foot; black sand.
MUST STAY OPEN: a dark seam with rust-coloured ore at the foot, and a low spot at the shore for a cave mouth.
IMPORTANT: The glow in the crater and the cracks is the only light on the island. The cone leans a little, it is not symmetrical.

Keep the kind of island, its size and its height. You may change the outline, the arrangement and the shape of everything on it. Make it more interesting and easier to recognise than the attached one. One side of the shore must be low and open so that a boat could land. Flat #5a8a9a background, no text.
```

Dark prompt: the general one below, but with this line added: `- The crater has gone out. The smoke still rises.`

### Treasure isle: 25 in the game

![Treasure isle](sprites/treasure_day.png)

Attach `sprites/treasure_day.png`. Save as `treasure_1_day.png`.

```text
Picture 1, DAY. Redesign the attached island: TREASURE ISLE.
A friendly sandy island with an old ruined stone arch. A riddle leads to a buried chest here.
It is about 34 units wide and 4 units high at most. For comparison: the player's ship is 8 units long and a palm is 5 to 7 units high.

MUST BE ON IT: ONE ruined stone gateway near the middle: two uneven pillars with a cracked lintel, clearly very old; 5 to 7 palms, ONE of them much bigger than all the others; 3 bushes; 3 rocks; a tree stump; shells and driftwood on the beach; sand with patches of grass.
MUST STAY OPEN: a lot of open sand to dig in, on every side of the gateway.
IMPORTANT: The gateway and the one giant palm are used in riddles, so both must be easy to spot. Do NOT draw a chest, an X, a flag or a hole.

Keep the kind of island, its size and its height. You may change the outline, the arrangement and the shape of everything on it. Make it more interesting and easier to recognise than the attached one. One side of the shore must be low and open so that a boat could land. Flat #5a8a9a background, no text.
```

Dark prompt: the general one below, but with this line added: `- The gateway is the only thing that has not changed at all.`

## Then for every island: dark, top, parts

### Dark: save as `<island>_2_dark.png`

```text
Picture 2, DARK. Take the island you just drew and keep the same shape, the same angle and every object in the same place. Now it has been abandoned for a very long time.
- Palms and trees are dead: bare or broken trunks, a few brown leaves hanging down. No green anywhere.
- Ground is grey-brown and black, using the four "Dark version" colours. Keep it bright enough that I can still see every shape.
- Flat grey light, no sun, no purple, nothing glowing, no fog.
- Add exactly two quiet signs that somebody was here and stopped in the middle of something (for example a cold fire with the pot still on it, a small boat on its side with a hole, a net half mended). No bodies, no skulls, no writing.
Same flat #5a8a9a background.
```

### Top: save as `<island>_3_top.png`

```text
Picture 3, TOP. Show the day version of the same island from straight above, like a map. Same outline and every object in the place where it stands in picture 1. No perspective, no tilt. Same flat #5a8a9a background.
```

### Parts: save as `<island>_4_parts.png`

```text
Picture 4, PARTS. Show every different object from the day version once, on its own, in rows, not touching each other, at the same scale and from the same angle as picture 1. For trees show two variants (a tall and a small one). Also show the two abandoned objects from the dark version. No ground under them, no text. Same flat #5a8a9a background.
```

## If Gemini gets it wrong

| Problem | Send this |
|---|---|
| Too smooth or realistic | `Same island, but simpler: fewer and bigger flat faces, chunky pixels, no smooth shading, 1997 PlayStation graphics.` |
| It drew sea or sky | `Same island. Remove all water and sky. Flat #5a8a9a background only.` |
| Too much on it | `Same island. Remove half of the small objects. Keep the main feature and leave calm open ground.` |
| The dark one is a different island | `Go back to picture 1. Change only the colours and the plants. Do not move or reshape anything.` |
| It looks cute or like a toy | `Same island, but older and weathered. Crooked, worn by the sea, no cartoon style.` |
