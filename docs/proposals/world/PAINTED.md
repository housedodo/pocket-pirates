# The painted look: which islands have it

The list the game reads is `PAINTED_ISLES` in `src/painted.js`. Add a row here and a line there together.
Every island not in this table is still in the old look. Seed 1337.

| Island | Id (cell) | Water | Changed | Pictures |
|---|---|---|---|---|
| Harbour Tama | `0,-1` | home | 2026-12-22 | `tama_calm.png` |
| Harbour Velto | `-2,-1` | home | 2026-12-22 | `painted_five.png` |
| Little Belll | `16,-1` | Free Cays | 2026-12-22 | `painted_five.png` |
| Little Fen | `0,-15` | Crown | 2026-12-22 | `painted_five.png` |
| Port Monia | `-5,-2` | Lantern | 2026-12-22 | `painted_five.png` |
| Port Perto | `-11,5` | Reef | 2026-12-22 | `painted_five.png` |
| Gloomhaven Isle | `6,-5` | Crown | 2026-12-22, **on the branch, not on main until the owner says** | `gloomhaven_redesign.png` |

Gloomhaven is more than painted: its rock is redesigned (`src/gloomrock.js`: one arched vault, two horns, stacks round the back,
hung lanterns) and it keeps the plain ground mesh, since a ground texture laid from above would smear down its cliffs. The cave
channel, the pier, the houses and what the place does are unchanged; `?painted=0` shows the old rock.

Not yet: every other harbour (no Drowned one has it), the wild islands, and the other hand-made places (`landmarks.js`, the other named isles).

What "painted" means: the second atlas, the painted ground with cast and contact shadows (each island keeps its own ground
colours; Tama has its own palette), the gradient up each model, and fewer small props. On the five after Tama the thinning is
lighter (casks, crates, coils, racks, fences, washing lines); only Tama's own garden finish was thinned by hand.
