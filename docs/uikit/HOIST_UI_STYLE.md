# HOIST: interface style guide

You are drawing or coding interface for HOIST, a low-poly, PS1-style pirate game: a cosy Caribbean voyage that slowly goes wrong.
Follow this guide exactly. Where the guide and your habits disagree, the guide wins.

Files that belong with it: `hoist-ui.css` (the working stylesheet), `SPRITES_AS_TEXT.md` (every small sprite, one letter per pixel),
`sheets/` (all sprites, labelled), `sprites/` (each one as a transparent PNG at its real size), `screens/` (the game as it looks now).

## 1. In one sentence
Chunky, dithered pixels on a 4 px grid: navy night panels at sea, wood, cork and torn paper ashore, a battered book for everything you own.

## 2. Rules that are never broken
1. **Hard pixels.** Draw small, enlarge by whole numbers with nearest neighbour. No anti-aliasing, blur, glow or soft shadow.
2. **No rounded corners.** Corners are notched: the frame's four sides stop one step short of the corner.
3. **No smooth gradients.** Two to four flat tones, mixed with the 4x4 Bayer dither (section 6).
4. **No emoji, no symbol characters, no vector or line icons.** Every icon is a pixel sprite of about 28x28.
5. **Two typefaces.** DotGothic16 for everything, at 16, 24, 32 or 48 px. Pirata One for the logo, place names and the newspaper masthead only. Never bold or italic.
6. **Gold is never written on paper.** On paper: dark ink, and brick red for pay and counts.
7. **The HUD is nearly wordless.** Time, place, the current goal. No numbers the player did not ask for.
8. **The game never points.** No quest markers, arrows to goals, rings on the ground or floating icons.
9. **Things look used.** Torn edges, a missing stitch, a stain. One flaw per object, not ten.
10. **Horror is never explained.** When the world is wrong, only the edge of a panel turns pink. No skulls, blood or eyes added for mood.

## 3. Colours
| Use | Colours |
|---|---|
| Text on navy | cream `#fff7d6`; shadow `#1a1230` |
| Headings, focus, progress | gold `#ffd23a`, dim gold `#c9a85c` |
| Navy panels | `#1b1538`, `#241c4c`; button `#2c2160`, `#352870`; button under the mouse `#4a38a0` |
| Panel edge, inside of a bar | `#120c1c`, `#0b0716` |
| Paper | `#f4ead0`, `#ecdcb0`; ink `#2a1608`, `#2c1a0c`; brick `#7a2a1a` |
| Wood | `#5a3a1e`, light `#8a5a30`, dark `#3a2412`; brass edge `#d8b05a` |
| Cork | `#66452a`, `#76563a`, `#523622`, `#3c2410` |
| States | good `#5ec45a`, miss `#ff6a4a`, hull `#e8483c`, alert `#c8402a` |
| Something is wrong | pink `#ff70d0`, on edges only |

**Icon palette** (icons use only these): outline `#2a1608` · gold `#f0c030` `#fff0a0` `#b07810` · blue `#3c78c8` · green `#4a9a40` `#5ec45a` ·
wood `#8a5a30` · grey `#8a8e98` `#2c2a30` · red `#e04838` `#a82a20` · cream `#f4ecd0` `#c8b890` · pale blue `#e8f0ff` `#98a8d8` · pink `#ff30c8` (only when something is wrong).

## 4. Sizes
| Thing | Drawn at | Shown at |
|---|---|---|
| Icon in text | about 28x28 | 28 px, one to one; stars, ticks and pips have their own 14x14 drawing |
| Notice-board sprite | 8x8 | 16 px |
| First mate's mark | 8x8 | 32 px |
| Portrait | 16x16 | 64 px |
| Wind ring | 36x36 | 144 px |
| Catch portrait | 72x36 | 144 x 72 px |
| Bite ring | 120x120 | 240 px |
| Panel texture | 8x8, repeats | 32 px |
| Frame | | 4 px a side; buttons and bars 3 px |

## 5. The parts
- **HUD panel** (`.panel`): navy dither, dark notched frame, a light line inside the top, a dark one inside the foot, a hard shadow down and right.
- **Menu and speech box** (`.menu`): the same with a dim gold frame and a dark ring outside it. Speech: 64 px portrait left, name in gold, one or two short lines.
- **Button** (`.btn`): violet dither; under the mouse or in focus the frame turns gold. That gold frame is the only focus sign.
- **Bar** (`.bar`): 8 px, near-black well, flat fill with a dark stripe every 12 px.
- **Sign** (`.sign`): a wooden board per place in a harbour; the chosen one lifts 8 px and gets a gold frame; a red tag counts what waits.
- **Notice board** (`.board`, `.note`): cork in a wood frame; each job is a paper note torn along the foot and tied with twine; wooden buttons with a brass top edge.
- **Book** (`.book`, `.page`, `.entry`): stained leather with brass corners, two pages, entries with an ink edge on the left. Unknown things are a faint shadow and `? ? ?`.
- **Chart**: ink on vellum. Painted sea means sailed; bare paper means not yet. Small one-colour ink sprites.

Where things sit at sea: time, place and goal top left; wind ring top right with sail and hull bars under it; the mate's box bottom left;
messages top centre; the prompt bottom centre. The middle of the screen stays empty: that is where the ship is.

## 6. How a sprite is drawn
- Silhouette first: it must be known as one flat shape at its real size.
- Light comes from the top left. A light tone up there, the main tone, a dark tone low and right.
- Icons, 28x28: a dark brown outline (`#2a1608`), two or three tones of each colour, light from the top left. Each also has a 14x14 drawing for small places.
- Portraits: dark outline, skin in three flat tones, both eyes, a nose shadow, a mouth; one thing that tells who it is (hat, pipe, scarf).
- Animals and fish face right. Outline in a darker version of their own colour, not black. Eyes small and real, never cartoon eyes.
- Dither: compare the tone with this 4x4 table (0 to 15) and pick the lighter or darker colour: `0 8 2 10 / 12 4 14 6 / 3 11 1 9 / 15 7 13 5`.

A sprite written as text (the best way to give or get one exactly):
```
coin 7x7   #=#2a1608 y=#f0c030 Y=#fff0a0 o=#b07810
..###..
.#yYy#.
#yYyyy#
#yyyyo#
#yyyoo#
.#ooo#.
..###..
```

## 7. Movement
Everything moves in hard steps: a menu rises 8 px in three steps over 0.18 s; blinking is on or off. Nothing made of pixels is eased, scaled or faded smoothly.

## 8. Words
One idea a line. Plain, dry, a little warm. Buttons are verbs ("Set sail", "Follow"). No exclamation marks in menus.
Good: `A stone under the sand.` Bad: `You have discovered a mysterious rock!`

## 9. Prompts to start from
**A picture of a screen:** "Use the attached sheets and screens as the only style reference. Draw a 1280x720 game screen of [what]. Pixel art on a
4 px grid, nearest neighbour, notched navy panels with a 4 px dark frame, DotGothic16 lettering, no rounded corners, no gradients, no glow, no emoji."

**A new icon:** "Answer in the text format of section 6. A 28x28 sprite of [what], and a 14x14 one,, only colours from the icon palette, readable as a silhouette. Give three versions."

**A screen in code:** "Use `hoist-ui.css` as it is and add no new colours or fonts. Build [what] with the classes `.panel .menu .btn .bar .board .note .book .page .entry`."

## 10. Check before you hand it over
Hard edges everywhere? Notched corners? Only colours from section 3? Icons 28x28? No gold on paper? Centre of the sea view empty? Fewer words possible?
