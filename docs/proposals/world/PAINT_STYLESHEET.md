# Style sheet: how to give an island the painted look

Read this before painting any island. It records what was done to Harbour Tama, which is the standard every island is held to.
Owner, 2026-12-22: "I want a detailed change that fits the style just how you changed tama." The one-pass, keep-it-cheap limit
in `PAINT_ALL_PLAN.md` was for that moment only and no longer applies. **The rebuild still waits for the owner to say "rebuild them".**

## 1. The aim
Pixel-textured low-poly: faceted shapes, painted surfaces with several tones each, a warm lit side and a cool shaded side, and
fewer, larger, readable things. A calm island you can read from the deck. Turning the look on is the **start** of an island, not
the whole of it: each one then gets a pass of its own (section 7).

## 2. What every island gets (automatic, `src/painted.js`)
- **Atlas:** the second atlas, same tile layout as `textures.js`. 2 px texels; lighter at the top of a tile, darker and a little
  violet at the foot. No new tiles.
- **Gradient:** each model's foot darker and cooler, its top warmer (`paintShade`). Flat things on the ground are left alone.
- **Sun:** every face lit from where the sun stands, warm in the light (warmer when low), blue-violet in shade. By night the moon,
  faintly. Cloud takes it away. Glowing texels are never touched.

## 3. Ground
- **Gentle islands:** one painted texture, about 0.22 units to a pixel: deep and wet sand, three dry sand tones with faint ripples,
  a ragged beach edge with a lip under the turf, four turf tones, a dry edge, grass strokes and pebbles.
- **Keep the island's own colours** (sand, wet sand, two turf tones). Only Tama uses the painted palette.
- **Cliffs in layers** of the island's own earth, never a smooth grey wall.
- **Steep islands** (rocky, volcano, mangrove, mesa, arch, peaks, hand-made places) keep the faceted ground. A texture laid from
  above smears down walls.
- **Shadows:** contact shade is painted in. Cast shadows are baked for a morning, noon and evening sun and blended as it moves.

## 4. Palette
| Thing | Colours |
|---|---|
| Turf (Tama) | `#3c7c48` `#4a8e4a` `#5c9e50` `#72ac56` |
| Sand (Tama) | `#dcbc82` `#e8cc92` `#f2dca4`, wet `#bc9c6c`, deep `#9a9a78` |
| Paths | `#f0d49c` `#e4c48c`, edge `#c8a878` |
| Wood | quay `#c89060`, coping `#6b4a2e`, posts `#4a3524` `#5a3e24`, rope `#c8b080` |
| Whitewash and trim | `#f4f0e4` `#f2ead6`, wall `#e0d0b0`, plinth `#a89a80` |
| Painted doors | `#2f8a8a` `#3c6ec8` `#c8402e` `#e8b030` `#3f8a5a` `#f4f0e4` |
| Blooms | `#e8407a` `#f0c030` `#f4f0e8` `#c078e0` `#e85a3a` |
| Rock in bands | `#454552` `#5c5a66` `#3c3c48` `#6a6670` `#50505c` |

Other regions keep their own materials and colours (`housefamilies.js`, `regions.js`). Do not give the Drowned Tama's flowers.

## 5. Clutter
- Thin small things: one cask, crate or coil in three; one rack or fence in two; fewer washing lines, tufts and flower heads.
- Keep what tells you what the place is: its pier, its landmark, one stack by the landing, one line of washing.
- **Never remove by skipping code.** Build the left-out thing into a spare `Builder` that is not drawn, so every random draw and
  everything that stays is where it was (`tamapolish.js V()`, `world.js SPARE`).

## 6. The house and harbour finish (what made Tama look finished)
`tamapolish.js finishHouse` and `tamaPolish`:
- Houses: stone plinth, corner quoins, eave band, framed and painted door with a stone step, flower boxes, ridge and chimney caps,
  a climbing plant on one corner of some houses.
- Ground between them: a path from every door to the square, a street to the landing, low picket fences across front yards.
- Landing: a plank boardwalk with piles and a rope rail; the pier gets stringers, bollards, posts and rope.
- Planting: trees and hedged gardens in the open ground beyond the houses, palms near the shore. Nothing empty, nothing crowded.

Each region needs **its own version** of this list in its own materials: stilt decks and rope on the Reef, gables and tiled stoops
in the Crown, columns and fallen marble in the Drowned. Copying Tama's garden everywhere is wrong.

## 7. The pass for each island (in this order)
1. Capture it as it is, at 150 units and at the pier, by day. Note its one silhouette feature; if it has none, give it one
   (a leaning rock, a tall tree, a tower), as Gloomhaven got its horns.
2. Turn the painted look on. Fix what reads wrong: ground colour, smeared slopes, buried boards, false shadows.
3. Thin the clutter (section 5).
4. Finish houses, paths, landing and planting in the region's materials (section 6).
5. Check the dark mood (dread above 0.5): nothing cheerful left behind, at most the allowed glows.
6. Capture again at morning, noon, evening and night, and in greyscale. Compare with Tama.
7. Record it: a row in `PAINTED.md` with the date, a line in `docs/PROGRESS.md`.

## 8. Rules that still hold
- No rings, circles, markers or game signs. Nothing that explains the horror.
- Canon, pier position, channels, collision and what a place does do not change. New rock stays inside `shoreR` or the ship
  sails through it.
- Own rng for anything new (`mulberry32(d.seed + n)`), so nothing else moves.
- Glow budget and tile rules as in `docs/STYLE.md`.

## 9. Traps already hit
- A finer ground mesh buried Tama's boardwalk: reuse the terrain's own triangles.
- A long beam cast one huge false shadow: cut long triangles up before casting.
- Low islands turned to sand, then tall ones to grey walls: check both.
- `cast` is a reserved word in shaders; a shader error draws nothing and the build still passes. Look at the picture.
- Canvas path filling was far too slow for the shadow sets; they are filled by hand.

## 10. Order and size of the work
Harbours first (region by region, one regional finish built once and reused), then the named isles and landmarks one at a time,
then the wild island kinds (sandbar, atoll, treasure, jungle, rocky, volcano, mangrove), which are generators: one change paints
every island of the kind. Show the owner sheets per group. Load time: a harbour should stay near 150 ms, a wild island under 50.
