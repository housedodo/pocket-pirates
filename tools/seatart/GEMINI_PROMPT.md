# Prompt for Gemini: the art of the seven seats

Make the base pictures first: `node tools/seatart/export.cjs <folder>`. Then work in one chat: paste **Part 1** once with
`sheet_all.png` attached, then one block of **Part 2** at a time with that person's pictures attached. Ask for one picture at a time.

---

## Part 1: paste this first

You are redrawing small story pictures for HOIST, a cosy Caribbean sailing game that slowly turns strange. I attach the game's own
rough pictures. Keep each picture's layout, camera and objects. Improve the drawing, the light and the materials.

**The look**
- Low-poly pixel art, like a PlayStation 1 game: chunky flat-sided objects, big visible pixels, a little dirty and used.
- Shape every picture on a grid of 320 x 180 pixels (16:9) and deliver it enlarged by a whole number: 1280 x 720. Every pixel is a clean
  square of one colour. No blur, no smooth gradients, no thin lines finer than one pixel, no soft glow.
- Shade with 3 to 4 tones per material. Where two tones meet, use an ordered 4x4 dither in a narrow strip.
- About 48 colours a picture, warm and slightly muted. Wood #8a5428 #a0662e #5a3418, stone #a8a496, paper #e8dec2, cream #f4ecd0,
  sand #ecd69c, sea #4fe0d0 to #1b86c6, brass #b08a3a, lamplight #ffc060.
- One light source, the one in the picture (window, stove, lamp or sky).

**Never**
- No people. No face, hand, shadow, silhouette, reflection, footprint or statue of a person. Nobody has just walked out of frame. The one
  exception is the dark shape in the far chair in the Table pictures: keep it exactly as it is, black, with no features.
- No animals except the fish that lie on the table or are drawn on paper.
- No readable text, letters or numbers. Writing is small dark dashes.
- Nothing frightening. No blood, cobwebs, ghosts, skulls or eyes. The feeling comes from ordinary things: something left ready,
  something finished, a second cup.
- No frame, border, caption, logo or signature.

**The same place stays the same.** Pictures of one person show one room at different times. The camera, the furniture, the walls and the light must
match from picture to picture. Only what I name changes.

Answer "ready" and wait for the first picture.

---

## Part 2: one block per person

### 1 Hollis, a cook. Warm, busy, kind
A harbour kitchen: a brick stove on the left, a long work table, ladles on the wall, a small window with evening sun.
- `1_hollis_home_0`: the stove is lit, a pot steams. A mug, a chopping board and a head of garlic. She has just turned round for something.
- `1_hollis_home_1`: two good fish lie on the board.
- `1_hollis_home_2`: a wedding cake that leans a little, fruit on top. Beside it two small plates, a slice on each.
- `1_hollis_home_3`: the stove is cold and swept. One apron hangs on the hook. The table is bare except for a folded cloth.
- `1_hollis_far_door_0` to `_2`: a green front door in another town, two flower pots, a stone step with a red cake tin on it. The door is a
  hand's width open, then wide open and dark inside, then a small empty plate lies beside the tin.

### 2 Ivo, who mends nets. Slow, patient
The end of a wooden quay, open sea and a pale sky behind. A net hangs on a wooden frame, a crate to sit on, cork floats on the boards.
- `2_ivo_home_0`: a big hole in the net, a heap of loose twine.
- `2_ivo_home_1`: the same, and washed-up things laid in a careful row: folded sailcloth, an oar, a basket.
- `2_ivo_home_2`: the net is whole. A letter lies on the crate.
- `2_ivo_home_3`: the net is finished, the crate is bare, the wooden needle is stuck through the last knot.
- `2_ivo_far_door_0` to `_2`: a plain room with a table, two stools and an iron pot. An open letter and two cups are out. Then the letter's old line lies beside it. Then both
  cups are back on the shelf.

### 3 Esme, a chandler who sells rope and lamp oil. Dry, quick
A shop counter seen from the front, shelves of jars and rope coils, brass lamps. **None of the lamps is ever lit.** Light comes from the door.
- `3_esme_home_0`: an open ledger on the counter.
- `3_esme_home_1`: something square under a grey cloth, next to the ledger.
- `3_esme_home_2`: a small wooden box tied with cord.
- `3_esme_home_3`: the ledger is closed. A coil of good rope with a blank label.
- `3_esme_far_door_0` to `_2`: a store room with a table, crates and a window. A teapot and two cups. Then steam from one cup. Then one cup is
  upside down on its saucer, washed.

### 4 Greta, who draws fish. Exact, unsentimental
A narrow room with a desk, a lit brass lamp and drawings of fish pinned to a plank wall.
- `4_greta_home_0`: paper, a pencil, a gap on the wall in the middle.
- `4_greta_home_1`: a large drawing of a whale fills the gap, with a tiny ship beside it for scale.
- `4_greta_home_2`: a glass jar with something pale and folded inside. No eyes in it.
- `4_greta_home_3`: the desk is clear. The lamp is still lit. The whale is on the wall.
- `4_greta_far_door_0` to `_2`: a museum shelf full of specimen jars, each over a small blank label. One place is empty and clean. In the last
  picture a pale green jar stands in it, and one drawing lies on the counter.

### 5 Bastien, a choirmaster. Grand, funny
The steps of a small stone church, the door half open and dark inside, a music stand, low wooden benches.
- `5_bastien_home_0`: a sheet on the stand. The benches are empty.
- `5_bastien_home_1`: cut fruit left on every bench, half eaten.
- `5_bastien_home_2`: a bundle of sheets tied with a red ribbon leans on the step.
- `5_bastien_home_3`: the stand is bare. The benches are pushed back.
- `5_bastien_far_door_0` and `_1`: inside another church: one long pew, two candles, an old wooden board for the hymn numbers (faded
  marks only). The tied bundle lies on the pew. Then one sheet lies at every place along the pew, with a gap in the middle.

### 6 Dorin, a mason. Stubborn, tired, proud
A grey stone sea wall being built against a flat sea. A bucket of mortar, a hammer, a wooden level.
- `6_dorin_home_0`: the wall is knee high. The level lies on it.
- `6_dorin_home_1`: one course higher. Chisels lie in a row.
- `6_dorin_home_2`: higher again. The level lies on a folded cloth.
- `6_dorin_home_3`: the wall is finished and runs right across. No tools.
- `6_dorin_far_door_0` and `_1`: another, older wall behind a green lawn with small white flowers. One stone is missing at the top right. The level lies on
  the grass on its cloth. Then the empty cloth lies on the grass and the level lies on top of the wall, beside the gap.

### 7 The seventh seat: the captain
A long white table on sand at the edge of a night sea, four candles, an open book. In the far chair sits a black shape without any features.
- `7_table_0_chairs_taken`: three plain chairs on each side, all pushed in.
- `7_table_2_chairs_taken`: two chairs are drawn back. In front of each lies one small thing.
- `7_table_6_chairs_taken`: all six chairs are drawn back, and six things lie on the wood: a cake tin, a knot, a tea cup, a drawing, a hymn
  sheet, a mason's level. **The chairs are empty.** They are turned a little, the way a chair is when somebody is sitting in it.
- `7_your_chair`: the near end of the table from behind an empty chair. A candle, the open book with one blank line, a die.

---

## Part 3: the small things (sprites)

Redraw each attached sprite as one object on a fully transparent background. Grid of 64 x 64 pixels, delivered at 512 x 512, same look and
same angle (from above and in front), light from the top left, one darker tone of its own colour for the outline, no shadow on the ground.
- `1_hollis_a_cake_tin`: a round tin with a red lid, dented, washed twice.
- `2_ivo_a_knot`: an old, thick sailor's knot, very tight.
- `3_esme_a_tea_cup`: a white cup with a blue rim on a saucer.
- `4_greta_a_drawing`: a sheet with one fish, drawn exactly.
- `5_bastien_a_hymn_sheet`: a yellowed sheet, one line marked in pencil.
- `6_dorin_a_mason_s_level`: a wooden level with brass ends and a green glass, the bubble in the middle.
- `7_the_drawing_of_the_table`: a drawing of a long table from above, six small marks round it, and a space.
- `7_the_empty_chair`: a plain wooden chair, turned a little.

---

## When a picture is wrong, answer with one of these
- "There is a person in it. Remove every sign of a person. The room is empty."
- "Too smooth. Redraw on the 320 x 180 grid with square pixels and 4x4 dither, no gradients."
- "The camera moved. Use exactly the framing of the picture I attached."
- "There is text in it. Turn it into small dark dashes."
