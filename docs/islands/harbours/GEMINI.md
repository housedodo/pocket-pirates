# Redesigning the harbours with Gemini

These are the 20 harbours the game generates. Tama, Haven Hesk and the four other hand-made harbours are not in here.

In this folder: `stylesheet.png` (attach once per chat), `sprites/` (three pictures of each harbour: day, dark, from above) and the prompts below, ready to copy.

## What to do

1. Open a new Gemini chat, attach `stylesheet.png` and send the **first message**.
2. Attach the harbour's `_day.png` and send its **prompt**. That gives picture 1. Repeat until you like it.
3. Send the **dark**, **top** and **parts** prompts, one at a time.
4. Save the pictures under the names given and send them to me.
5. Start a new chat after 3 harbours, with the first message again. Otherwise the style drifts.

## What I need back

| Picture | Needed? | What I use it for |
|---|---|---|
| 1 Day | always | shape of the land, houses, landmark, colours |
| 2 Dark | **the 12 far harbours**; optional for the other 8 | the far ones are always ruins when the player gets there, so this is what they see |
| 3 Top | very helpful | where each building stands |
| 4 Parts | very helpful | the exact shape of landmark, tavern and houses |

If you only want to do little: picture 1 for the near ones, pictures 1 and 2 for the far ones.

## What happens to your pictures

The game has no picture files in it. I rebuild your design as a 3D model from simple shapes.

- **I take over:** the shape of the land, the landmark, the shape and colours of the houses, how the village is arranged, special things.
- **I cannot take over exactly:** fine texture, small details, soft light, thin things.
- **Please do not leave out:** pier, harbourmaster's desk, tavern, market and shipwright. The player clicks on them; without them the harbour does not work.
- **You are free to change:** the landmark too. If you have a better idea for one, replace that line in the prompt.
- **Not needed:** burnt or broken markets, taverns and sheds. Some harbours start with one; the game already has those.

## Check before you send it

- All five places at the front are visible, and the outer end of the pier is free.
- The landmark is the tallest thing, and you know the harbour from its outline when you squint.
- It does not look like one of the others you made.
- Plain background, no people, no letters, nothing glowing.
- The dark one is clearly the same island.

## The regions

Each prompt already describes its region, so you do not have to add anything. This is the overview, for your own ideas.

| Region | Feeling | Houses | Ground and plants | Light and water | Harbours |
|---|---|---|---|---|---|
| **Home Sound** | the safe water round the player's own village. Warm, green, tidy, a little sleepy. | small wooden Caribbean chattel houses with steep roofs, shutters and a little porch | soft golden sand, fresh grass; coconut palms, sea grape bushes, banana plants, bright flowers | warm morning light, turquoise water | Harbour Velto |
| **The Free Cays** | sunny islands of free people who live by fishing, music and trade among themselves. Easy-going, colourful, homemade. | small wooden Caribbean chattel houses with steep roofs, shutters and a little porch | golden sand, emerald grass; many coconut palms, sea grape, banana plants, orange heliconia flowers | warm golden light, glassy emerald water over pale sand | Marigold Landing, Longnet, Whisker Peak, Tamarind Bay, Little Belll |
| **The Crown** | the rich colonial empire. Orderly, proud, clean, a bit cold. Everything is counted and kept straight. | tall narrow Dutch colonial houses with stepped or curved gables, as in Willemstad | pale sand, trimmed dry grass, grey stone paving; tall straight royal palms, agaves, cactus, few flowers in red and white | clear white light, clean cobalt blue water | Port Monay, Kingsferry, Regent's Quay, Little Fen |
| **The Lantern Guild** | a quiet guild of lamp keepers in smoky, dim water. Careful, devout, white walls against a dusky sky. | low Bermuda houses with white stepped stone roofs | pale sand, dark green grass, cream stone; fan palms, royal palms, sea grape, pink flowers | amber, smoky light, dark blue-green water | Tallow Harbour, Lampwright |
| **The Reef** | a poor, tough coast that lives off wrecks. Everything is salvaged, patched and salt-worn. | wooden huts on posts with thatched roofs | grey-brown sand, dry grass, dark rock; few wind-bent palms, agaves, cactus, dry bushes | flat salt-grey light, jade green water | Barnacle Row, Port Garrick, Ambergris Point, The Sai |
| **The Drowned waters** | the far, sinking edge of the world. A few people live in the ruins of a much older people. Damp, silent, half given up. | worn houses of pale marble with columns and low roofs, left by a much older people | grey sand, thin yellow-grey grass, pale worn stone; almost none: dead fan palms, a single thin palm, reeds | flat pale light, lead-grey water | The Capstn, Isle of Esplnade, The Viadct, Isle of Abaco |

## First message (once per chat, with `stylesheet.png`)

```text
You are a low-poly concept artist for my game HOIST. I will send you pictures of its harbour islands one at a time and you will redesign them. A programmer rebuilds your pictures by hand as simple 3D models, so shapes must be clear and countable. The attached style sheet shows the palette and all 20 harbours as they look now. Follow these rules for every picture.

THE GAME: a cosy Caribbean pirate game that slowly turns into cosmic horror. The horror is only hinted at. No gore, no monsters, no faces, no eyes.

STYLE
- PlayStation 1 graphics, about 1997: low-poly, flat-shaded, visible facets, hard edges.
- Chunky pixels, as if drawn 270 pixels high and scaled up. Dithering between flat colours instead of smooth gradients.
- Build everything from simple shapes: boxes, wedges, cones, cylinders with 4 to 8 sides, faceted lumps for leaves and rocks.
- Use the colours on the style sheet plus the house colours I give for each harbour. Warm light from the upper left, cool blue-violet shade.
- Everything slightly crooked, used and weathered. Never symmetrical.
- Few big readable things with calm open ground between them. No tiny clutter.
- The landmark is clearly the tallest thing. I must recognise the harbour by its black silhouette alone.

EVERY HARBOUR HAS THESE FIVE PLACES AT THE FRONT, at the water, because the player clicks on them. They must all be fully visible, not hidden behind each other, and look different from each other:
1. PIER: one long straight wooden pier on posts, coming towards the viewer from the middle of the shore, about as long as two houses. Its outer end is empty, the ship ties up there.
2. HARBOURMASTER'S DESK: beside the pier close to the shore, a small open stand with a blue cloth roof, a table and a notice board with blank papers.
3. TAVERN: on a wooden deck on one side of the pier, the biggest building at the front, with a wide door, two lamps and a porch.
4. MARKET: on a wooden deck on the other side of the pier, two stalls with striped awnings, one red and white, one green and white, with fruit and fish.
5. SHIPWRIGHT: next to the market at the outer end of the deck, an open shed with a roof on four posts and the bare ribs of a small boat inside.
Also a short side jetty with one rowing boat, on the tavern's side. A path or staircase leads from the pier up into the village.
Keep tavern and market on the same sides as in the picture I send.

THE VILLAGE BEHIND: about 10 to 16 small houses, an open square in the middle, the landmark, and trees between the houses. The houses are the same family, but no two are identical.

PICTURE
- One single island, complete, centred, nothing cut off, with a little space around it.
- Flat background in exactly #5a8a9a. No sea, no waves, no foam, no sky, no horizon, no shadow on the background.
- The island ends in a clean edge at the waterline.
- No letters, numbers, labels, arrows, frames, people, animals or big ships.

FOR EVERY HARBOUR I WILL ASK FOR FOUR PICTURES, one after the other:
1. DAY: slightly above and slightly from the side, the same angle as the picture I send.
2. DARK: exactly the same island, same angle, everything in the same position, but abandoned.
3. TOP: exactly the same island from straight above, like a map, pier pointing down.
4. PARTS: the buildings and the landmark, each once, on their own.
Pictures 2, 3 and 4 must show the same island as picture 1. Do not redesign it between pictures.

Do not draw anything yet. Answer only "Ready".
```

## The 8 near harbours

### Harbour Velto

![Harbour Velto](sprites/harbour_velto_day.png)

Attach `sprites/harbour_velto_day.png`. Save as `harbour_velto_1_day.png`.

```text
Picture 1, DAY. Redesign the attached harbour island.

REGION: Home Sound, the safe water round the player's own village. Warm, green, tidy, a little sleepy. Ground: soft golden sand, fresh grass. Plants: coconut palms, sea grape bushes, banana plants, bright flowers. Small things: sandy paths, white picket fences, flower pots, painted shutters. Light: warm morning light, turquoise water (show the mood in the colours, do not draw the water). It must look as if it belongs to this region.

LAND: a round bowl: a flat sandy middle with a high grassy rim behind it, open towards the pier. About 60 units wide, the land about 10 units high. For comparison: the player's ship is 8 units long, a small house is 4 units wide and a door is 1.4 units high.
HOUSES: small wooden Caribbean chattel houses with steep roofs, shutters and a little porch. Walls #a8d4e0, #f4f0e0, #c8e0d0; roofs #5a8aa8; trim #f8f4ea.
VILLAGE: a sleepy fishing village: few houses, boats pulled up on the sand, fish drying racks.
LANDMARK, only this harbour has it: a tall white pole with a huge seagull as a weathervane. About 12 to 16 units high.
ALSO: sand paths that meet at the pole.
FRONT: pier, harbourmaster's desk, tavern, market, shipwright and side jetty, as in the rules. The tavern is built like the houses of this village.

Keep the kind of land, the landmark idea and the house colours. Everything else may change: the outline, the arrangement, the shape of the houses and of the landmark. Make it more interesting and easier to recognise than the attached one. Flat #5a8a9a background, no letters, no people.
```

### Marigold Landing

![Marigold Landing](sprites/marigold_landing_day.png)

Attach `sprites/marigold_landing_day.png`. Save as `marigold_landing_1_day.png`.

```text
Picture 1, DAY. Redesign the attached harbour island.

REGION: the Free Cays, sunny islands of free people who live by fishing, music and trade among themselves. Easy-going, colourful, homemade. Ground: golden sand, emerald grass. Plants: many coconut palms, sea grape, banana plants, orange heliconia flowers. Small things: sandy paths, driftwood fences, painted canoes, hammocks, awnings. Light: warm golden light, glassy emerald water over pale sand (show the mood in the colours, do not draw the water). It must look as if it belongs to this region.

LAND: a round hill with a long staircase from the pier to the village on top. About 50 units wide, the land about 9 units high. For comparison: the player's ship is 8 units long, a small house is 4 units wide and a door is 1.4 units high.
HOUSES: round and square cottages with palm-thatch roofs in warm yellow and orange. Walls #f0b030, #f8d870, #e88a3a; roofs #c8582a; trim #f8f4ea.
VILLAGE: a cheerful village of thatched cottages among palms and flowers.
LANDMARK, only this harbour has it: a high bamboo lookout tower with a little thatched roof. About 12 to 16 units high.
ALSO: four kites in the air above the village.
FRONT: pier, harbourmaster's desk, tavern, market, shipwright and side jetty, as in the rules. The tavern is built like the houses of this village.

Keep the kind of land, the landmark idea and the house colours. Everything else may change: the outline, the arrangement, the shape of the houses and of the landmark. Make it more interesting and easier to recognise than the attached one. Flat #5a8a9a background, no letters, no people.
```

### Longnet

![Longnet](sprites/longnet_day.png)

Attach `sprites/longnet_day.png`. Save as `longnet_1_day.png`.

```text
Picture 1, DAY. Redesign the attached harbour island.

REGION: the Free Cays, sunny islands of free people who live by fishing, music and trade among themselves. Easy-going, colourful, homemade. Ground: golden sand, emerald grass. Plants: many coconut palms, sea grape, banana plants, orange heliconia flowers. Small things: sandy paths, driftwood fences, painted canoes, hammocks, awnings. Light: warm golden light, glassy emerald water over pale sand (show the mood in the colours, do not draw the water). It must look as if it belongs to this region.

LAND: a round bowl: a flat middle with a high rim behind it. About 48 units wide, the land about 9 units high. For comparison: the player's ship is 8 units long, a small house is 4 units wide and a door is 1.4 units high.
HOUSES: small wooden Caribbean chattel houses with steep roofs, shutters and a little porch. Walls #6ab8b0, #a8d8c8, #e8e0c0; roofs #3a7a78; trim #f4ead0.
VILLAGE: a village of people who live off wrecks: walls patched with ship planks, an old hull used as a house.
LANDMARK, only this harbour has it: one gigantic fishing net hung between two masts, with a patch in another colour. About 12 to 16 units high.
ALSO: at the end of the pier a small platform with a net frame, a crate and rope (somebody works here).
FRONT: pier, harbourmaster's desk, tavern, market, shipwright and side jetty, as in the rules. The tavern is built like the houses of this village.

Keep the kind of land, the landmark idea and the house colours. Everything else may change: the outline, the arrangement, the shape of the houses and of the landmark. Make it more interesting and easier to recognise than the attached one. Flat #5a8a9a background, no letters, no people.
```

### Tallow Harbour

![Tallow Harbour](sprites/tallow_harbour_day.png)

Attach `sprites/tallow_harbour_day.png`. Save as `tallow_harbour_1_day.png`.

```text
Picture 1, DAY. Redesign the attached harbour island.

REGION: the Lantern Guild, a quiet guild of lamp keepers in smoky, dim water. Careful, devout, white walls against a dusky sky. Ground: pale sand, dark green grass, cream stone. Plants: fan palms, royal palms, sea grape, pink flowers. Small things: cream stone paths, low white walls, lamp posts, strings of paper lanterns (not lit). Light: amber, smoky light, dark blue-green water (show the mood in the colours, do not draw the water). It must look as if it belongs to this region.

LAND: a wide gentle green hill. About 58 units wide, the land about 8 units high. For comparison: the player's ship is 8 units long, a small house is 4 units wide and a door is 1.4 units high.
HOUSES: low Bermuda houses with white stepped stone roofs. Walls #f6e0a0, #f8f0d8, #f0c878; roofs #f4f4f0; trim #b87a2a.
VILLAGE: a quiet farming village: scattered houses, small fields, a windmill, fences.
LANDMARK, only this harbour has it: a giant candle made of pale wax with drips down its sides, NOT lit. About 12 to 16 units high.
ALSO: a few small bells on posts along the path.
FRONT: pier, harbourmaster's desk, tavern, market, shipwright and side jetty, as in the rules. The tavern is built like the houses of this village.

Keep the kind of land, the landmark idea and the house colours. Everything else may change: the outline, the arrangement, the shape of the houses and of the landmark. Make it more interesting and easier to recognise than the attached one. Flat #5a8a9a background, no letters, no people.
```

### Lampwright

![Lampwright](sprites/lampwright_day.png)

Attach `sprites/lampwright_day.png`. Save as `lampwright_1_day.png`.

```text
Picture 1, DAY. Redesign the attached harbour island.

REGION: the Lantern Guild, a quiet guild of lamp keepers in smoky, dim water. Careful, devout, white walls against a dusky sky. Ground: pale sand, dark green grass, cream stone. Plants: fan palms, royal palms, sea grape, pink flowers. Small things: cream stone paths, low white walls, lamp posts, strings of paper lanterns (not lit). Light: amber, smoky light, dark blue-green water (show the mood in the colours, do not draw the water). It must look as if it belongs to this region.

LAND: a green hill cut into terraces with stone walls. About 48 units wide, the land about 10 units high. For comparison: the player's ship is 8 units long, a small house is 4 units wide and a door is 1.4 units high.
HOUSES: low Bermuda houses with white stepped stone roofs. Walls #e8b8a0, #d8c8c0, #f0d8c8; roofs #dcd8d4; trim #b8483a.
VILLAGE: a village round a tall shrine tower with several roofs, on the terraces.
LANDMARK, only this harbour has it: three slim stone markers side by side in different heights, white with one red band each. About 12 to 16 units high.
ALSO: a lighthouse on the back shore; at the end of the pier a small platform with a drawing desk and a lamp.
FRONT: pier, harbourmaster's desk, tavern, market, shipwright and side jetty, as in the rules. The tavern is built like the houses of this village.

Keep the kind of land, the landmark idea and the house colours. Everything else may change: the outline, the arrangement, the shape of the houses and of the landmark. Make it more interesting and easier to recognise than the attached one. Flat #5a8a9a background, no letters, no people.
```

### Barnacle Row

![Barnacle Row](sprites/barnacle_row_day.png)

Attach `sprites/barnacle_row_day.png`. Save as `barnacle_row_1_day.png`.

```text
Picture 1, DAY. Redesign the attached harbour island.

REGION: the Reef, a poor, tough coast that lives off wrecks. Everything is salvaged, patched and salt-worn. Ground: grey-brown sand, dry grass, dark rock. Plants: few wind-bent palms, agaves, cactus, dry bushes. Small things: plank boardwalks, rope fences, piles of salvaged timber, old anchors, nets. Light: flat salt-grey light, jade green water (show the mood in the colours, do not draw the water). It must look as if it belongs to this region.

LAND: a round bowl: a flat muddy middle with a high rim behind it. About 50 units wide, the land about 11 units high. For comparison: the player's ship is 8 units long, a small house is 4 units wide and a door is 1.4 units high.
HOUSES: wooden huts on posts with thatched roofs. Walls #6a7a78, #8a9890, #586866; roofs #8a9478; trim #3a4a48.
VILLAGE: a poor, grey-green village of planks and patched huts, with an old hull used as a house.
LANDMARK, only this harbour has it: a giant old ship anchor standing upright in the ground, crusted with barnacles. About 12 to 16 units high.
ALSO: three or four kites in the air; boardwalks between the huts.
FRONT: pier, harbourmaster's desk, tavern, market, shipwright and side jetty, as in the rules. The tavern is built like the houses of this village.

Keep the kind of land, the landmark idea and the house colours. Everything else may change: the outline, the arrangement, the shape of the houses and of the landmark. Make it more interesting and easier to recognise than the attached one. Flat #5a8a9a background, no letters, no people.
```

### Port Garrick

![Port Garrick](sprites/port_garrick_day.png)

Attach `sprites/port_garrick_day.png`. Save as `port_garrick_1_day.png`.

```text
Picture 1, DAY. Redesign the attached harbour island.

REGION: the Reef, a poor, tough coast that lives off wrecks. Everything is salvaged, patched and salt-worn. Ground: grey-brown sand, dry grass, dark rock. Plants: few wind-bent palms, agaves, cactus, dry bushes. Small things: plank boardwalks, rope fences, piles of salvaged timber, old anchors, nets. Light: flat salt-grey light, jade green water (show the mood in the colours, do not draw the water). It must look as if it belongs to this region.

LAND: a steep hill in stone terraces, white at the edges. About 48 units wide, the land about 9 units high. For comparison: the player's ship is 8 units long, a small house is 4 units wide and a door is 1.4 units high.
HOUSES: wooden red-brown houses on posts with thatched roofs. Walls #b85a42, #c87a58, #9a4a3a; roofs #c8a058; trim #4a2a20.
VILLAGE: houses stacked on the terraces, joined by stairs.
LANDMARK, only this harbour has it: a complete ship mast with two yards, rolled red sails and a crow's nest, standing on top of the hill. About 12 to 16 units high.
ALSO: a lighthouse at the back; small carved stone figures along the pier; at the end of the pier a small platform with church steps and a music stand.
FRONT: pier, harbourmaster's desk, tavern, market, shipwright and side jetty, as in the rules. The tavern is built like the houses of this village.

Keep the kind of land, the landmark idea and the house colours. Everything else may change: the outline, the arrangement, the shape of the houses and of the landmark. Make it more interesting and easier to recognise than the attached one. Flat #5a8a9a background, no letters, no people.
```

### Port Monay

![Port Monay](sprites/port_monay_day.png)

Attach `sprites/port_monay_day.png`. Save as `port_monay_1_day.png`.

```text
Picture 1, DAY. Redesign the attached harbour island.

REGION: the Crown, the rich colonial empire. Orderly, proud, clean, a bit cold. Everything is counted and kept straight. Ground: pale sand, trimmed dry grass, grey stone paving. Plants: tall straight royal palms, agaves, cactus, few flowers in red and white. Small things: paved streets, iron railings, sentry boxes, stacked cannonballs, plain blue flags. Light: clear white light, clean cobalt blue water (show the mood in the colours, do not draw the water). It must look as if it belongs to this region.

LAND: a hill cut into two or three terraces. About 44 units wide, the land about 10 units high. For comparison: the player's ship is 8 units long, a small house is 4 units wide and a door is 1.4 units high.
HOUSES: tall narrow Dutch colonial houses with stepped or curved gables, as in Willemstad. Walls #f2c840, #f6e8c0, #e8a848; roofs #b8503a; trim #f8f6f0.
VILLAGE: a rich little trading town, dense and proud.
LANDMARK, only this harbour has it: a square stone watchtower with battlements and one blue flag without any sign on it. About 12 to 16 units high.
ALSO: a grand staircase up from the pier.
FRONT: pier, harbourmaster's desk, tavern, market, shipwright and side jetty, as in the rules. The tavern is built like the houses of this village.

Keep the kind of land, the landmark idea and the house colours. Everything else may change: the outline, the arrangement, the shape of the houses and of the landmark. Make it more interesting and easier to recognise than the attached one. Flat #5a8a9a background, no letters, no people.
```

## The 12 far harbours (pictures 1 and 2 are both needed)

Whisker Peak (once Conch Haven) is done: it is built from your pictures (`redesigns/`).

### Kingsferry

![Kingsferry](sprites/kingsferry_day.png)

Attach `sprites/kingsferry_day.png`. Save as `kingsferry_1_day.png`.

```text
Picture 1, DAY. Redesign the attached harbour island.

REGION: the Crown, the rich colonial empire. Orderly, proud, clean, a bit cold. Everything is counted and kept straight. Ground: pale sand, trimmed dry grass, grey stone paving. Plants: tall straight royal palms, agaves, cactus, few flowers in red and white. Small things: paved streets, iron railings, sentry boxes, stacked cannonballs, plain blue flags. Light: clear white light, clean cobalt blue water (show the mood in the colours, do not draw the water). It must look as if it belongs to this region.

LAND: a round bowl: a flat sandy middle with a high rim behind it. About 46 units wide, the land about 10 units high. For comparison: the player's ship is 8 units long, a small house is 4 units wide and a door is 1.4 units high.
HOUSES: tall narrow Dutch colonial houses with stepped or curved gables, as in Willemstad. Walls #4a8ad0, #a8c8e8, #e8e4d8; roofs #4a5a78; trim #f8f6f0.
VILLAGE: a working fishing port with crates, barrels and racks.
LANDMARK, only this harbour has it: an enormous wooden harbour crane on a round stone base with a crate on its rope. About 12 to 16 units high.
ALSO: a paved round square in the middle.
FRONT: pier, harbourmaster's desk, tavern, market, shipwright and side jetty, as in the rules. The tavern is built like the houses of this village.

Keep the kind of land, the landmark idea and the house colours. Everything else may change: the outline, the arrangement, the shape of the houses and of the landmark. Make it more interesting and easier to recognise than the attached one. Flat #5a8a9a background, no letters, no people.
```

### Regent's Quay

![Regent's Quay](sprites/regents_quay_day.png)

Attach `sprites/regents_quay_day.png`. Save as `regents_quay_1_day.png`.

```text
Picture 1, DAY. Redesign the attached harbour island.

REGION: the Crown, the rich colonial empire. Orderly, proud, clean, a bit cold. Everything is counted and kept straight. Ground: pale sand, trimmed dry grass, grey stone paving. Plants: tall straight royal palms, agaves, cactus, few flowers in red and white. Small things: paved streets, iron railings, sentry boxes, stacked cannonballs, plain blue flags. Light: clear white light, clean cobalt blue water (show the mood in the colours, do not draw the water). It must look as if it belongs to this region.

LAND: a hill with the town on top and a broad staircase up to it. About 50 units wide, the land about 7 units high. For comparison: the player's ship is 8 units long, a small house is 4 units wide and a door is 1.4 units high.
HOUSES: tall narrow Dutch colonial houses with stepped or curved gables, as in Willemstad. Walls #e8708a, #f0b0b8, #d05a50; roofs #8a3a42; trim #f8f6f0.
VILLAGE: a market town in straight rows round a square with a well and red awnings.
LANDMARK, only this harbour has it: a triumphal stone arch with two golden balls on top and red banners without any sign on them. About 12 to 16 units high.
ALSO: the arch stands where everybody sees it from the sea.
FRONT: pier, harbourmaster's desk, tavern, market, shipwright and side jetty, as in the rules. The tavern is built like the houses of this village.

Keep the kind of land, the landmark idea and the house colours. Everything else may change: the outline, the arrangement, the shape of the houses and of the landmark. Make it more interesting and easier to recognise than the attached one. Flat #5a8a9a background, no letters, no people.
```

### Little Fen

![Little Fen](sprites/little_fen_day.png)

Attach `sprites/little_fen_day.png`. Save as `little_fen_1_day.png`.

```text
Picture 1, DAY. Redesign the attached harbour island.

REGION: the Crown, the rich colonial empire. Orderly, proud, clean, a bit cold. Everything is counted and kept straight. Ground: pale sand, trimmed dry grass, grey stone paving. Plants: tall straight royal palms, agaves, cactus, few flowers in red and white. Small things: paved streets, iron railings, sentry boxes, stacked cannonballs, plain blue flags. Light: clear white light, clean cobalt blue water (show the mood in the colours, do not draw the water). It must look as if it belongs to this region.

LAND: a wide green hill. About 56 units wide, the land about 7 units high. For comparison: the player's ship is 8 units long, a small house is 4 units wide and a door is 1.4 units high.
HOUSES: small Dutch colonial houses with stepped or curved gables, as in Willemstad. Walls #5ab878, #c8dca0, #f0e8c8; roofs #a86a32; trim #f8f6f0.
VILLAGE: a farming village: fields, orchards, fences, a windmill.
LANDMARK, only this harbour has it: a big round dovecote with a cone roof and two rings of small openings. About 12 to 16 units high.
ALSO: washing lines between poles; a lighthouse at the back shore.
FRONT: pier, harbourmaster's desk, tavern, market, shipwright and side jetty, as in the rules. The tavern is built like the houses of this village.

Keep the kind of land, the landmark idea and the house colours. Everything else may change: the outline, the arrangement, the shape of the houses and of the landmark. Make it more interesting and easier to recognise than the attached one. Flat #5a8a9a background, no letters, no people.
```

### Tamarind Bay

![Tamarind Bay](sprites/tamarind_bay_day.png)

Attach `sprites/tamarind_bay_day.png`. Save as `tamarind_bay_1_day.png`.

```text
Picture 1, DAY. Redesign the attached harbour island.

REGION: the Free Cays, sunny islands of free people who live by fishing, music and trade among themselves. Easy-going, colourful, homemade. Ground: golden sand, emerald grass. Plants: many coconut palms, sea grape, banana plants, orange heliconia flowers. Small things: sandy paths, driftwood fences, painted canoes, hammocks, awnings. Light: warm golden light, glassy emerald water over pale sand (show the mood in the colours, do not draw the water). It must look as if it belongs to this region.

LAND: a low sandy island. About 56 units wide, the land about 3 units high. For comparison: the player's ship is 8 units long, a small house is 4 units wide and a door is 1.4 units high.
HOUSES: small wooden Caribbean chattel houses with steep roofs, shutters and a little porch. Walls #9ad070, #d8e8a0, #f0d8a0; roofs #5a7a38; trim #f4ead0.
VILLAGE: a market village: two straight rows of houses with a wide lane full of stalls between them.
LANDMARK, only this harbour has it: one enormous old tamarind tree with a wooden deck round its trunk. About 12 to 16 units high.
ALSO: strings of paper lanterns, NOT glowing.
FRONT: pier, harbourmaster's desk, tavern, market, shipwright and side jetty, as in the rules. The tavern is built like the houses of this village.

Keep the kind of land, the landmark idea and the house colours. Everything else may change: the outline, the arrangement, the shape of the houses and of the landmark. Make it more interesting and easier to recognise than the attached one. Flat #5a8a9a background, no letters, no people.
```

### Little Belll

![Little Belll](sprites/little_belll_day.png)

Attach `sprites/little_belll_day.png`. Save as `little_belll_1_day.png`.

```text
Picture 1, DAY. Redesign the attached harbour island.

REGION: the Free Cays, sunny islands of free people who live by fishing, music and trade among themselves. Easy-going, colourful, homemade. Ground: golden sand, emerald grass. Plants: many coconut palms, sea grape, banana plants, orange heliconia flowers. Small things: sandy paths, driftwood fences, painted canoes, hammocks, awnings. Light: warm golden light, glassy emerald water over pale sand (show the mood in the colours, do not draw the water). It must look as if it belongs to this region.

LAND: a low, wide green meadow. About 60 units wide, the land about 3 units high. For comparison: the player's ship is 8 units long, a small house is 4 units wide and a door is 1.4 units high.
HOUSES: small wooden Caribbean chattel houses with steep roofs, shutters and a little porch. Walls #c8a8e8, #e0d0f0, #f0e0c8; roofs #7a6a8a; trim #f8f4ea.
VILLAGE: a farming village: a few houses far apart, fields, fences, an orchard.
LANDMARK, only this harbour has it: a big brick pottery kiln shaped like a bottle, with stacks of bricks beside it. About 12 to 16 units high.
ALSO: small carved stone figures along the pier.
FRONT: pier, harbourmaster's desk, tavern, market, shipwright and side jetty, as in the rules. The tavern is built like the houses of this village.

Keep the kind of land, the landmark idea and the house colours. Everything else may change: the outline, the arrangement, the shape of the houses and of the landmark. Make it more interesting and easier to recognise than the attached one. Flat #5a8a9a background, no letters, no people.
```

### Ambergris Point

![Ambergris Point](sprites/ambergris_point_day.png)

Attach `sprites/ambergris_point_day.png`. Save as `ambergris_point_1_day.png`.

```text
Picture 1, DAY. Redesign the attached harbour island.

REGION: the Reef, a poor, tough coast that lives off wrecks. Everything is salvaged, patched and salt-worn. Ground: grey-brown sand, dry grass, dark rock. Plants: few wind-bent palms, agaves, cactus, dry bushes. Small things: plank boardwalks, rope fences, piles of salvaged timber, old anchors, nets. Light: flat salt-grey light, jade green water (show the mood in the colours, do not draw the water). It must look as if it belongs to this region.

LAND: a low sandy island. About 54 units wide, the land about 3 units high. For comparison: the player's ship is 8 units long, a small house is 4 units wide and a door is 1.4 units high.
HOUSES: wooden huts on posts with thatched roofs. Walls #d8c8a0, #c8b080, #e8dcc0; roofs #d8b868; trim #6a5238.
VILLAGE: a village of whalers: thatched huts in a ring round a wooden boardwalk.
LANDMARK, only this harbour has it: the jaw bones of a whale set up as a tall gate. About 12 to 16 units high.
ALSO: three or four kites in the air.
FRONT: pier, harbourmaster's desk, tavern, market, shipwright and side jetty, as in the rules. The tavern is built like the houses of this village.

Keep the kind of land, the landmark idea and the house colours. Everything else may change: the outline, the arrangement, the shape of the houses and of the landmark. Make it more interesting and easier to recognise than the attached one. Flat #5a8a9a background, no letters, no people.
```

### The Sai

![The Sai](sprites/the_sai_day.png)

Attach `sprites/the_sai_day.png`. Save as `the_sai_1_day.png`.

```text
Picture 1, DAY. Redesign the attached harbour island.

REGION: the Reef, a poor, tough coast that lives off wrecks. Everything is salvaged, patched and salt-worn. Ground: grey-brown sand, dry grass, dark rock. Plants: few wind-bent palms, agaves, cactus, dry bushes. Small things: plank boardwalks, rope fences, piles of salvaged timber, old anchors, nets. Light: flat salt-grey light, jade green water (show the mood in the colours, do not draw the water). It must look as if it belongs to this region.

LAND: a low, wide green meadow. About 52 units wide, the land about 3 units high. For comparison: the player's ship is 8 units long, a small house is 4 units wide and a door is 1.4 units high.
HOUSES: wooden huts on posts with thatched roofs. Walls #5a7a9a, #7a98b0, #4a6480; roofs #a89868; trim #2e3e50.
VILLAGE: a farming village: a few huts, fields, fences.
LANDMARK, only this harbour has it: a whole blue fishing boat standing high up on wooden stilts, out of reach of the sea. About 12 to 16 units high.
ALSO: two or three rowing boats moored round the shore.
FRONT: pier, harbourmaster's desk, tavern, market, shipwright and side jetty, as in the rules. The tavern is built like the houses of this village.

Keep the kind of land, the landmark idea and the house colours. Everything else may change: the outline, the arrangement, the shape of the houses and of the landmark. Make it more interesting and easier to recognise than the attached one. Flat #5a8a9a background, no letters, no people.
```

### The Capstn

![The Capstn](sprites/the_capstn_day.png)

Attach `sprites/the_capstn_day.png`. Save as `the_capstn_1_day.png`.

```text
Picture 1, DAY. Redesign the attached harbour island.

REGION: the Drowned waters, the far, sinking edge of the world. A few people live in the ruins of a much older people. Damp, silent, half given up. Ground: grey sand, thin yellow-grey grass, pale worn stone. Plants: almost none: dead fan palms, a single thin palm, reeds. Small things: broken marble slabs, toppled columns, kerbs with gaps. Light: flat pale light, lead-grey water (show the mood in the colours, do not draw the water). It must look as if it belongs to this region.

LAND: a low, long sandy island. About 42 units wide, the land about 3 units high. For comparison: the player's ship is 8 units long, a small house is 4 units wide and a door is 1.4 units high.
HOUSES: worn houses of pale marble with columns and low roofs, left by a much older people. Walls #cfd8d0, #bcc8c0, #dce2da; roofs #6a7a78; trim #4e7a6a.
VILLAGE: a quiet fishing village, half given up.
LANDMARK, only this harbour has it: a huge wooden frame with a small roof, built for a great bell. There is a rope and NO bell. About 12 to 16 units high.
ALSO: a lighthouse at the back; at the end of the pier a small stone platform with a piece of sea wall that somebody is building.
FRONT: pier, harbourmaster's desk, tavern, market, shipwright and side jetty, as in the rules. The tavern is built like the houses of this village.

Keep the kind of land, the landmark idea and the house colours. Everything else may change: the outline, the arrangement, the shape of the houses and of the landmark. Make it more interesting and easier to recognise than the attached one. Flat #5a8a9a background, no letters, no people.
```

### Isle of Esplnade

![Isle of Esplnade](sprites/isle_of_esplnade_day.png)

Attach `sprites/isle_of_esplnade_day.png`. Save as `isle_of_esplnade_1_day.png`.

```text
Picture 1, DAY. Redesign the attached harbour island.

REGION: the Drowned waters, the far, sinking edge of the world. A few people live in the ruins of a much older people. Damp, silent, half given up. Ground: grey sand, thin yellow-grey grass, pale worn stone. Plants: almost none: dead fan palms, a single thin palm, reeds. Small things: broken marble slabs, toppled columns, kerbs with gaps. Light: flat pale light, lead-grey water (show the mood in the colours, do not draw the water). It must look as if it belongs to this region.

LAND: a steep hill with the town on top and a long staircase up to it. About 50 units wide, the land about 9 units high. For comparison: the player's ship is 8 units long, a small house is 4 units wide and a door is 1.4 units high.
HOUSES: worn houses of pale marble with columns and low roofs, left by a much older people. Walls #e8dcc0, #d8c8a8, #f0e8d4; roofs #b0805a; trim #8a6a3a.
VILLAGE: a market town in straight rows round a square with a well.
LANDMARK, only this harbour has it: the broken legs of a gigantic stone statue on a base, one up to the knee, one only up to the ankle. About 12 to 16 units high.
ALSO: the pier is stone, not wood.
FRONT: pier, harbourmaster's desk, tavern, market, shipwright and side jetty, as in the rules. The tavern is built like the houses of this village.

Keep the kind of land, the landmark idea and the house colours. Everything else may change: the outline, the arrangement, the shape of the houses and of the landmark. Make it more interesting and easier to recognise than the attached one. Flat #5a8a9a background, no letters, no people.
```

### The Viadct

![The Viadct](sprites/the_viadct_day.png)

Attach `sprites/the_viadct_day.png`. Save as `the_viadct_1_day.png`.

```text
Picture 1, DAY. Redesign the attached harbour island.

REGION: the Drowned waters, the far, sinking edge of the world. A few people live in the ruins of a much older people. Damp, silent, half given up. Ground: grey sand, thin yellow-grey grass, pale worn stone. Plants: almost none: dead fan palms, a single thin palm, reeds. Small things: broken marble slabs, toppled columns, kerbs with gaps. Light: flat pale light, lead-grey water (show the mood in the colours, do not draw the water). It must look as if it belongs to this region.

LAND: a steep hill in stone terraces. About 44 units wide, the land about 10 units high. For comparison: the player's ship is 8 units long, a small house is 4 units wide and a door is 1.4 units high.
HOUSES: worn houses of pale marble with columns and low roofs, left by a much older people. Walls #d8c4bc, #c8b0a8, #e4d4cc; roofs #8a5a58; trim #6a4a5a.
VILLAGE: houses stacked on the terraces, joined by stairs.
LANDMARK, only this harbour has it: two high arches of a broken stone bridge that leads nowhere. About 12 to 16 units high.
ALSO: a lighthouse at the back; the pier is stone, not wood.
FRONT: pier, harbourmaster's desk, tavern, market, shipwright and side jetty, as in the rules. The tavern is built like the houses of this village.

Keep the kind of land, the landmark idea and the house colours. Everything else may change: the outline, the arrangement, the shape of the houses and of the landmark. Make it more interesting and easier to recognise than the attached one. Flat #5a8a9a background, no letters, no people.
```

### Isle of Abaco

![Isle of Abaco](sprites/isle_of_abaco_day.png)

Attach `sprites/isle_of_abaco_day.png`. Save as `isle_of_abaco_1_day.png`.

```text
Picture 1, DAY. Redesign the attached harbour island.

REGION: the Drowned waters, the far, sinking edge of the world. A few people live in the ruins of a much older people. Damp, silent, half given up. Ground: grey sand, thin yellow-grey grass, pale worn stone. Plants: almost none: dead fan palms, a single thin palm, reeds. Small things: broken marble slabs, toppled columns, kerbs with gaps. Light: flat pale light, lead-grey water (show the mood in the colours, do not draw the water). It must look as if it belongs to this region.

LAND: a low sandy island. About 46 units wide, the land about 3 units high. For comparison: the player's ship is 8 units long, a small house is 4 units wide and a door is 1.4 units high.
HOUSES: worn houses of pale marble with columns and low roofs, left by a much older people. Walls #b8bcc8, #a4a8b8, #ccd0d8; roofs #5a5a70; trim #3e4a6a.
VILLAGE: a village of people who live off wrecks: marble walls patched with ship planks, an old hull used as a house.
LANDMARK, only this harbour has it: the front half of a big ship standing upright in the ground, bow to the sky. About 12 to 16 units high.
ALSO: a lighthouse at the back; the pier is stone; small bells on posts.
FRONT: pier, harbourmaster's desk, tavern, market, shipwright and side jetty, as in the rules. The tavern is built like the houses of this village.

Keep the kind of land, the landmark idea and the house colours. Everything else may change: the outline, the arrangement, the shape of the houses and of the landmark. Make it more interesting and easier to recognise than the attached one. Flat #5a8a9a background, no letters, no people.
```

## Then for every harbour: dark, top, parts

### Dark: save as `<harbour>_2_dark.png`

```text
Picture 2, DARK. Take the harbour you just drew and keep the same shape, the same angle and every building in the same place. Now it has been empty for a very long time.
- Roofs have holes, shutters hang loose, some walls have fallen in. Planks are missing from the decks. The pier still stands.
- Trees are dead: bare or broken trunks, a few brown leaves. No green anywhere.
- Colours: mostly the four "Dark version" colours. A little of the old house colour may still show on the walls. Keep it bright enough that I can see every shape.
- Flat grey light, no sun, no purple, no fog, no lit windows, nothing glowing.
- The landmark is still standing and almost undamaged.
- Add exactly two quiet signs that people stopped in the middle of something (for example a laid table outside, a half painted boat, washing still on the line). No bodies, no skulls, no writing.
Same flat #5a8a9a background.
```

### Top: save as `<harbour>_3_top.png`

```text
Picture 3, TOP. Show the day version of the same harbour from straight above, like a map, with the pier pointing straight down. Same outline and every building in the place where it stands in picture 1. No perspective, no tilt. Same flat #5a8a9a background.
```

### Parts: save as `<harbour>_4_parts.png`

```text
Picture 4, PARTS. Show these things from the day version once each, on their own, in rows, not touching each other, at the same scale and from the same angle as picture 1: the landmark (large, from the front and from the side), the tavern, three different houses, and anything special that only this harbour has. No ground under them, no text. Same flat #5a8a9a background.
```

## If Gemini gets it wrong

| Problem | Send this |
|---|---|
| Too smooth or realistic | `Same harbour, but simpler: fewer and bigger flat faces, chunky pixels, no smooth shading, 1997 PlayStation graphics.` |
| It drew sea or sky | `Same harbour. Remove all water and sky. Flat #5a8a9a background only.` |
| A place at the front is missing or hidden | `Same harbour. The pier, desk, tavern, market and shipwright must all stand at the front by the water, side by side, fully visible.` |
| Too crowded | `Same harbour. Remove a third of the houses and all small objects. Keep the landmark and an open square.` |
| The dark one is a different island | `Go back to picture 1. Change only the damage, the colours and the plants. Do not move anything.` |
| It looks like a toy or a cartoon | `Same harbour, but older and weathered. Crooked, worn by the sea, no cartoon style.` |
