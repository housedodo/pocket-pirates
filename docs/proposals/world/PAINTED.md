# The painted look: what each island has had

Every island is painted (`src/painted.js`): the second atlas, the gradient up each model, the sun, fewer small props, and on
gentle islands a painted ground. `?painted=0` shows the old look (not in the full game). Seed 1337. How to do it:
`PAINT_STYLESHEET.md`.

| Islands | Finish | Where it lives | Date |
|---|---|---|---|
| Harbour Tama | the garden harbour, by hand | `tamapolish.js` | 2026-12-22 |
| Gloomhaven Isle | redesigned rock | `gloomrock.js`; pier finish | 2026-12-22 |
| Other harbours | a finish per water: paving, yards, landing, pier rails, lamps, planting, one feature | `harbourfinish.js` | 2026-12-22 |
| Named places that are harbours | pier finish only; hand-made otherwise | `harbourfinish.js` | 2026-12-22 |
| Sandbar, atoll, treasure, jungle, rocky, volcano, mangrove | a pass per kind: wrack and drift, undergrowth, a tall tree, roots and reeds, rock ribs | `wildfinish.js` | 2026-12-22 |
| Landmarks and the other named isles | shore stones and tufts only; their shapes are as they were | `wildfinish.js` | 2026-12-22 |
| Haven Hesk, the dark hut island, Hesper's rock | textures and shading only (story places, left bare) | | |

Velto, Little Belll, Little Fen, Port Monia and Port Perto were painted first (`painted_five.png`) and now have their water's
finish too.

## Still to do by hand
Landmarks and named isles one at a time (the style sheet's full pass, one silhouette and finish each); the tall banks under
stepped harbours; each harbour's houses (families have their trim, not yet Tama's door frames, sills and climbers).
