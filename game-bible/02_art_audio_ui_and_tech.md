# HOIST Game Developer Master Bible, file 02: Art, Audio, UI/UX and Technical Architecture

Game: HOIST (repository name Pocket Pirates). Three.js 0.186 + Vite 8, native ES modules, no framework. A low-poly, PS1-style
pirate exploration game, played as a cosy Caribbean game that turns, without ever explaining itself, into cosmic horror.
Everything is procedural: no image or model files (single exception, RULES 24: the six ending-card PNGs in
`src/endcards_data.js`). Everything below describes the **full game**; the demo build is noted only where it differs.

Written 2026-12-04 from the docs (CANON, RULES, AREAS, ARCHITECTURE_AND_LORE_GUIDE, STYLE, ART_SPEC, the `hoist-artstyle`
skill, AUDIO, SOUNDTRACK_BRIEF, ARCHITECTURE) and then **checked against the code**. Where code and docs disagree the code is
quoted and the disagreement is listed in section 0.4. Markers: `[UNVERIFIED / OPEN QUESTION]` means I could not confirm it from
code or docs; `[GAP]` means the thing does not exist (accessibility, tooling, budgets).

---

## 0. How to read this file

### 0.1 Authority order (from CLAUDE.md and the guide)
`docs/CANON.md` (what is true) > `docs/RULES.md` (what every change keeps) > `docs/STYLE.md` (the look) > the guide. If this
file disagrees with any of them, they are right and this file has a bug. Nothing here decides canon.

### 0.2 ID convention (shared with the four sibling files)
snake_case prefixes: `mech_` systems, `item_`, `loc_` places, `npc_` people, `region_` waters, `ui_` screens and panels, `sfx_` and
`mus_` audio cues. Every id defined in this file is listed with its code source in the **ID register** (section 7). Ids for regions
follow the code ids: `region_home` (`home`, Home Sound), `region_free_cays` (`free`), `region_crown` (`crown`), `region_lantern`
(`lantern`), `region_reef` (`reef`), `region_drowned` (`drowned`).

### 0.3 Never fill in (CANON section 8 and RULES 4): open, the owner's decision
These touch art, audio or UI only at the edges, but they are listed so nobody fills them in from here:
1. **The six ending texts** in `src/table.js` are drafts awaiting the writer. What each ending *does* is decided (2026-11-18);
   The Long Sleep's behaviour is still open. The credits come last.
2. **Drafts awaiting the writer too**: Perrin's five letters after the hut (`src/objectives.js`, `perrin_*`), the six epilogue lines
   (`EPILOGUE` in `src/table.js`), the seven thread clue lines (`CL-T-*` in `src/clues.js`) and the credits (`#credits` in
   `index.html`: names still to be added; the current credits screen text is placeholder).
3. Also never filled in (guide section 1): what her book says at the very end, whether the hut changes on later visits,
   whether any ending touches what Mara is, every `[IDEA]` slot in `docs/STORY_MASTER.txt`. The ending cards' *pictures* are owner
   approved (2026-11-18); their wording is not.

### 0.4 Stale-doc ledger: where I found code and docs disagreeing (code is truth)
| # | Doc says | Code says | Source |
|---|---|---|---|
| 1 | STYLE 3: the original toon facets stay the default ocean until one is chosen | Default ocean style is index 5, "Chop facets" (`settings.ocean2` else 5) | `src/ui/pause.js:112`, `src/ocean.js:32` |
| 2 | Guide section 3 / STYLE 5 text: "three bookmarks only" | Four: Chart, Orders, Ship's book, Sea chest (RULES 12 is right) | `src/logbook.js:29` `TABS` |
| 3 | AUDIO: keep `public/audio` under about 10 MB | `public/audio` is 19 MB on disk (the full single-file game is 27 MB) | `du -sh public/audio`, `ls -la *.html` |
| 4 | AUDIO music map: stage 2 "dread ~0.25-0.5" | Music bands are `MUSIC_BANDS = [0.36, 0.45, 0.52, 0.64, 0.78, 0.9]` (stage 1 full to 0.36, gone 0.45; stage 2 0.36-0.64; stage 3 0.52-0.9; then nothing) | `src/audio.js:10` |
| 5 | `single.py` `DEMO_SKIP` | lacks `fog_note` that `audio.js` `DEMO_SKIP` has; harmless (a tone, no file) | `scripts/single.py`, `src/audio.js:16` |
| 6 | STYLE 4: Free Cays "most saturated (1.35), warm" | Correct for saturation; the code's light is 1.1 (`LOOKS.free`) | `src/systems/regionlook.js` |
| 7 | Skill: "The Gull is about 8 long" | Hull stations run z +3.0 to -3.9 = 6.9, beam 2.8 (guide is right) | `src/ship.js:13-21` |
| 8 | Title of lamp button in `index.html` reads "Lamp: Lantern" | Code default lamp is index 0 "Candle" (the label is rewritten at boot) `[UNVERIFIED]` which the player first sees | `src/ui/pause.js:118` |
| 9 | RULES 16 / STYLE: "the HUD stays wordless" | True of words; the HUD does carry numbers: clock, weekday, hull points, cannonball count (`#hptxt`, `#ammonum`) | `index.html:917-925` |
| 10 | Rule "nothing below 14 px" (guide) | `.ribbons button em` drops to 10 px under 760 px width (`index.html:434`); dev studio chips are 13 px | `index.html` |
| 11 | CLAUDE.md list of single-file builds | `pocket-pirates-demo*.html` still exist on disk but the demo is no longer tested (2026-11-28) | CLAUDE.md |

---

## 1. Visual identity and art direction

### 1.1 One-sentence identity
A PS1-era, low-poly, **pixelated and slightly dirty** Caribbean world: chunky dithered pixels everywhere (3D and UI alike), flat
faceted shapes, cheerful saturated colour that slides into sickly purple and magenta as the dread rises. (STYLE 1)

### 1.2 Aesthetic pillars (guide section 1, STYLE, ART_SPEC section 1)
1. **Bright reading first.** Every strange thing is first a cosy thing (a baker, a tune, a lamp). The second look is the horror.
2. **Wrongness is repetition and absence**, never a monster: one more cloth than people, evenly spaced forms, no birds, one chair
   wet-black. No text, numerals, eyes, lids or figures on models (ART_SPEC A16 tone lint).
3. **Horror by removing and bending**: colour drains, view shortens, snap coarsens, music loses instruments. Nothing is added to scare.
4. **Chunky, dithered, a little dirty**: low-res 3D and pixel UI on one grid; grime, patches, crooked poles.
5. **The world is polite**: patient, kind, nothing angry.
6. **Light is the narrator**: one light per place with a behaviour (steady, flicker, pulse); friendly = warm yellow, horror = magenta.
7. **No game signs** (owner 2026-11-23, skill section 1): no drawn circles, rings, markers or floating icons in the world. Obstructions
   are natural (shallows, hulks, rockfalls); a place to notice is noticed by what is there, never by a ring.

### 1.3 The PS1 rendering rules, in numbers (all verified in code)

```mermaid
flowchart LR
  A[Scene: Builder meshes + psxMaterial\nvertex snap, baked light, dark colour set colorB] --> B[Low-res render target\nNearestFilter, about 270 lines tall]
  B --> C[PostFX full-screen triangle\nwobble, sat, tint, vignette, Bayer dither, 15-bit colour]
  C --> D[Canvas at CSS size\nimage-rendering: pixelated]
  D --> E[HTML UI above: pixel-art CSS, DotGothic16]
```

| Rule | Value | Source |
|---|---|---|
| Renderer | `WebGLRenderer`, `antialias: false`, `setPixelRatio(1)`, `outputColorSpace = LinearSRGBColorSpace`, no tone mapping, `preserveDrawingBuffer` only with `?shot` | `src/core/engine.js` |
| Colour authoring | Raw sRGB hex, never converted; do not set a colour space on a texture | guide section 3 |
| Internal resolution | `scale = max(2, round(cssHeight / 270))`; target `w = max(160, ceil(cssW / scale))`, `h = max(120, ceil(cssH / scale))`. Examples: 1280x720 -> scale 3 -> 427x240 (one world pixel is 3 CSS px); 1920x1080 -> scale 4 -> 480x270; 640x360 (smoke test) -> scale 2 -> 320x180 | `src/psx.js` `PostFX.resize` |
| Vertex snap (the wobble) | In `psxMaterial` the clip-space `xy` is snapped: `floor(xy/w * uSnap + 0.5) / uSnap * w`. `uSnap = (internalW * 0.5 * stage.snap, internalH * 0.5 * stage.snap)`, so the snap step is `1 / stage.snap` internal pixels | `src/psx.js` (vertex chunk), `src/main.js:1477` |
| Snap by dread | `snap` keyframes 1.0 / 0.9 / 0.7 / 0.5 / 0.32 -> step 1.0 / 1.1 / 1.4 / 2.0 / 3.1 internal pixels (coarser as dread rises) | `src/palette.js` `KEYS` |
| Affine texture warping | Not implemented as a shader effect; the PS1 feel comes from flat shading, 4x4 atlas tiles, snap and dither. `[UNVERIFIED / OPEN QUESTION]` whether affine mapping was ever intended; no code path does it | grep `psx.js` |
| Texturing | One 256 px atlas, 4x4 tiles of 64 px, hand "pixelled" in code (2 px blocks); 16 tiles; **no new tiles** (ART_SPEC) | `src/textures.js` `TILE` |
| Texture filter | Nearest; atlas UV inset `0.6 / (64*4)` to stop bleed | `src/textures.js` `INSET` |
| Dither | Ordered 4x4 Bayer `[0,8,2,10,12,4,14,6,3,11,1,9,15,7,13,5]/16`, applied in the post pass: `c += (bayer - 0.5) / 28 * uDither` (`uDither` 0.8 at Sunny to 1.3 at Cosmic) | `src/psx.js` post fragment |
| Colour depth | "15-bit": `floor(sqrt(c) * 31 + 0.5) / 31`, squared back (stepped in gamma space so night bands keep their steps) | `src/psx.js` |
| Post grade | `mix(luma, c, uSat) * uTint`, vignette `c *= 1 - uVig * dot(q,q) * 1.6` (q = uv - 0.5) | `src/psx.js` |
| Dread wobble | Above dread 0.7: `w = smoothstep(0.7, 1.0, dread) * uWobble`; UV sine wobble (0.0025 x over y freq 38; 0.002 y over x freq 22) plus a red/blue split of 0.0025 UV. `uWobble = 0` when the comfort setting "Wobble" is off | `src/psx.js` |
| Fog | Linear `THREE.Fog`, colour and near/far rewritten every frame from the stage; fog far also multiplied by `VIEW_FAR = 1.25`, near by `VIEW_NEAR = 1.2` (owner 2026-12-02: see islands sooner) | `src/core/engine.js`, `src/main.js:139,1333` |
| Base haze | `uHaze` 0.35 (`?haze=0` off): things below about 9 units and farther than 40 fog sooner (`HAZE_K = 1 + uHaze * (1 - smoothstep(0,9,wy)) * smoothstep(40,130,depth)`); shallows, foam and mist set `haze: false` | `src/psx.js` |
| Water time | Stepped to 12 fps on purpose (`stepT = floor(animT * 12) / 12`) | `src/main.js:1247` |
| Wave height twin | `waveH()` in the ocean vertex shader == `waveHeight()` on the CPU; change both or hulls leave the water | `src/ocean.js` |
| Lights | **No `THREE.Light` in the main scene.** Light is baked into vertex colours by `Builder`, multiplied by the global `uLight`; glow texels ignore it. (The dice scenes are the only exception.) | guide section 3 |
| Dark mood | Second vertex colour set `colorB`; `vColor = mix(color, colorB, smoothstep(0.3, 0.85, uDread))` in dark-capable materials | `src/psx.js` |
| Glow texels | A fragment is "glow" when `r > 0.85, g > 0.62, b < 0.42` (yellow) or the magenta test; glow ignores `uLight` and `farLight()` boosts it | `src/psx.js` |
| Grime | Per-face dirt in `Builder` (`grime = 0.09`) plus a shader world-space speckle and damp band near the waterline (`USE_GRIME`); dark by `1 - dirt*(1 + uDread*0.8)` | `src/builder.js`, `src/psx.js` |
| Shared uniforms `U` | `uSnap, uDread, uTide, uTime, uLight, uSunDir, uSunColor, uMoonPath, uSkyHor, uDeep, uShallow, uWave, uRough, uIsl[20], uMurk, uOcean, uWindDir, uHaze, uRain, uFarLight, uGust[4]`, plus `uSea, uSeaLead, uSeaOn` (`seawater.js`). A new uniform is added to `U`, written in `frame()` step 8, and listed in the guide | `src/psx.js`, `src/seawater.js` |
| Tide uniform | `uTide = calendar.waterAt()`: -1 on a low-water night, 0.5 otherwise (no tides since 2026-11-26) | `src/systems/calendar.js:23` |

**What "PS1" means here, honestly.** The three tells that are actually implemented are vertex snap that gets worse with dread, a
dithered 15-bit low-res output, and flat shading with tiny textures. Affine warping and a PS1 z-sort artefact are not implemented.
The look is closer to "PS1 pixel grid" than to a PS1 hardware emulation, which is a defensible choice (the horror lives in the
snap, fog and palette collapse) but means a reviewer expecting texture swim will not find it.

### 1.4 Materials, shaders and lighting rules
- Everything in the world uses `psxMaterial` (`src/psx.js`) through the shared `mats.*`: `terrain` (grit map, dark, grime), `props`
  (atlas, dark, grime, `alphaTest 0.5`, double-sided), `hull` (no tide band: ships float), `flagP`, `sail`, `shallow`, `foam`,
  `murkShallow`, `murkFoam`, `beam` (additive `ShaderMaterial`, the lighthouse cone), `wake`, `glow` (additive lamps), `shipGlow`
  (the ship's own pool, which goes out with the lamp).
- A plain `MeshBasicMaterial` will not snap, will not darken at night and will glow through fog. Use `psxMaterial`; if its colour
  already follows the hour (fog colour, `stage.cloud`) cancel the light with `fragmentColor: { head: '', body: 'diffuseColor.rgb /= max(uLight, 0.05);' }`
  (key `'Lc'`). Sky stars, sun and moon keep plain materials on purpose (they are lights).
- **Light classes** are distinct and never mixed: steady yellow (friendly), flickering orange (fire), steady blue (the Guild's press
  lamp, S2+), magenta (horror; `#ff30c8`, `#ff70d0`; nowhere in S0-S2). At most **3 glowing sources on screen in S0-S2 and 2 in S3+**;
  each place owns at most one steady and one flicker light; at most 4 glow quads per S5 place; steady only in S5.
- **Night is dark** (STYLE 3): light floor 0.17 of day, near-black navy sky and fog, a short view. What you see by is the lantern's
  warm pool, lit windows, lighthouses and the moon. Lit things carry further at night: `farlights.js NIGHT_REACH` 2.4 (windows,
  lanterns and lamps seen through about two and a half times the fog an unlit thing is, lamp lit or not); with the lamp out, lit things
  burn at 1.8 and carry twice as far after about 3 s. Other ships carry a stern lantern (halo, smaller bow halo, pool on the water)
  at night and in a storm; derelicts and ghost ships carry none. Inside the Halved Isle's bank nothing past the fog is drawn, lit or
  not (RULES 24d).
- **Everything obeys the light** (task G2, 2026-11-14): wind wisps, wake and gust foam use `psxMaterial` too; additive things that
  cannot take the fog colour fade out as fog closes in (`windfx.js`); mist, the fog bank and clouds take their colour from the fog or sky.
- The sky dome is **seven flat bands with an ordered-dither seam**, never a smooth gradient. Sun, corona and moon have eight sides.
- Glints: sun and moon sparkle only in a soft path toward the light, single cells twinkling in place; the moon lays a dithered
  silver road (`ocean.js uMoonPath`).

### 1.5 The modelling kit (what you may build with)
- **`Builder`** (`src/builder.js`): `push/pop` (transform stack), `orient(ref)` (wind faces away from a point), `tri`, `quad`, `box`
  (base-centre), `cyl` (4-8 sides), `blob` (icosahedron, jitter, seed), `gable`, `geometry()`. Non-indexed flat-shaded triangles; attributes
  `position, color, colorB, uv`. Flags: `doubleSided`, `darkSame` (keep colour in the dark mood), `ambient` (0.5; higher = flatter light for
  sails and flags), `grime` (0.09; 0 for birds), `uvFn` (terrain). Every model needs a `colorB` (darker, purple-leaning, quieter) or it will
  not change with dread.
- **Atlas tiles** (`TILE`): `planks 0, wall 1, roof 2, stone 3, leaf 4, bark 5, glow 6, white 7, sail 8, skull 9, bone 10, void 11, flag 12, rope 13, spore 14, sand 15`.
  `TILE.white` takes the vertex colour as it is; every other tile multiplies it (a pale paint on `planks` comes out brown: use `map: null`
  or remap). `TILE.skull` never on terrain; `TILE.void` only as small sockets or the tower door.
- **Scale** (guide): adult villager 1.4 units (`VSCALE` 0.74), door 1.8, cottage wall 2-3, the Merry Gull 6.9 long x 2.8 wide with a mast of about 7,
  top speed `MAX_SPEED = 11` units a second (`src/ship.js:12`). Cell 110 (`CELL`, `src/world.js:22`), sector 550 (`SECTOR`, `src/sectors.js:7`).
  Island radius: sandbar 6-11, rocky 11-17, jungle 15-23, harbour 22-27, Tama 38 (guide; `[UNVERIFIED]` against code). Buoy lamp 0.55-0.8 cube, buoy
  about 0.6 across and 2.5 high (STYLE 4).
- **Shapes**: cylinders 4-8 sides, blobs for rocks and heads, things a little crooked, low and chunky beats detailed.
- **Triangle and call budgets** (ART_SPEC section 7, stricter figure wins; `scripts/art_checks.cjs` V15):
  | Thing | Triangles | Draw calls |
  |---|---|---|
  | Rolled island | <= 2,000 | <= 4 (zero new triangles in S0-S2 by new wrongness) |
  | Hand-made place | <= 3,500 (new places), and a new prop group <= 120, <= 3 groups, +600 / +30% over its present count | <= 9 (<= 4, or 7 with beam/glow/mist, for additions) |
  | Everything on screen | <= 120,000 | <= 90 |
  | God-ray cones and mist rings | <= 4 per island (max 2 cones + 2 rings), culled beyond fog far | within the above |
  | S5 glow quads | <= 4 per place | |
  The scene must hold >= 30 fps in swiftshader at the place (ART_SPEC A15). The debug line (backtick) prints `tris`, `calls`, dread, stage, time, position, speed, island count.
- **Streaming**: `LOAD_R = 4` cells (440 units) built, `UNLOAD_R = 6`; `world.update(px, pz, dark, budget = 2)` builds at most 2 islands per frame (200 on the first frame). `src/world.js:26,2153`.

### 1.6 Silhouette, readability and the "bright lie"
Rules (skill section 1, ART_SPEC section 3 to 4, 8):
1. **Silhouette before surface.** Judge every place as a black shape at 150 units and in greyscale before colour is approved.
   A feature reads at 4 px when `D <= 37 * H` (camera 62 degrees, 180 rows: `px = 150 * H / D`).
2. Every place needs a **vertical feature of at least 3.5 units or a lit source**, and one strong silhouette.
3. Nothing under 1 px beyond 150 units. Frequency layering: large form, medium form, small form.
4. **Colour fatigue before new hue**: greens to yellow-grey (`#3c7a32` to `#4a5a40`), sand to grey (`#ecd48f` to `#b0a890`),
   whitewash to bone (`#e4dcc4`), shadow to violet (`#4a2f66`). Magenta is the deep's (S4+).
5. **No clue by colour alone** (ART_SPEC redundancy rule).
6. Redundancy with sound: every sound that carries story has a visible twin (RULES 28, section 3.9 below).
7. Far labels: at most 2 visible, none beyond 85% of fog distance (A9). No names or marks float over islands when sailing past (CANON 2026-11-18),
   except the one-time "LAND HO" banner for a harbour found for the first time (CANON 2026-11-19).

Validation criteria A1-A16 live in ART_SPEC section 4 (gate before block, open vs shut differs without text, contrast at 60% of fog distance
>= 0.08 L by day in S0-S2, >= 4 px high and >= 5 px wide at 170 units, night set >= 3x3 px lights at L >= 0.2, clutter <= 3 bright blobs in a 90-degree
arc at night in S0-S2 and <= 2 in S3+, blind tests A12 strata and A13 regions, tone lint, budgets).

### 1.7 Palettes (actual hex from code)

#### 1.7.1 The dread palette: five keyframes (`src/palette.js` `KEYS`, `sampleStage`)
Piecewise-linear in dread 0..1 (`f = dread * 4`). Across 0.58-0.66 `fogNear` and `fogFar` follow an eased curve ("the ceiling comes down")
between the straight-line values at the two ends, so readability budgets do not move.
| Key | d | Sky top | Sky horizon | Fog | Water deep | Water shallow | Sun | Cloud | Tint | light | sat | vig | dither | fog near/far | wave | snap | sunElev | sunSize | stars |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| 1 Sunny | 0.00 | `#3a86e0` | `#bfeaff` | `#bfeaff` | `#1b86c6` | `#4fe0d0` | `#fff2a8` | `#ffffff` | `#ffffff` | 1.00 | 1.18 | 0.25 | 0.8 | 90 / 330 | 1.0 | 1.0 | 0.62 | 1.0 | 0 |
| 2 Off | 0.25 | `#5490d0` | `#d6e8e0` | `#d2e4dc` | `#1d7a9e` | `#58c4b8` | `#fff6c8` | `#f2f4f0` | `#fffdf4` | 0.96 | 1.00 | 0.35 | 0.9 | 80 / 300 | 1.0 | 0.9 | 0.55 | 1.0 | 0 |
| 3 Wrong | 0.50 | `#5a5f9c` | `#c4d196` | `#a9bb86` | `#1c5a6c` | `#3f8c78` | `#e8ffb8` | `#c9c8b8` | `#f4ffe6` | 0.80 | 0.70 | 0.50 | 1.0 | 55 / 250 | 1.2 | 0.7 | 0.38 | 1.15 | 0 |
| 4 Eerie | 0.75 | `#24243e` | `#6a7c76` | `#4a5a58` | `#0e2c3c` | `#285856` | `#d4dccf` | `#59606a` | `#e0f0ee` | 0.70 | 0.55 | 0.68 | 1.1 | 35 / 190 | 1.45 | 0.5 | 0.22 | 1.3 | 0.5 |
| 5 Cosmic | 1.00 | `#06030e` | `#5a1a50` | `#2a1034` | `#12123a` | `#52287c` | `#000000` | `#2a1030` | `#ffd8ff` | 0.80 | 0.95 | 0.90 | 1.3 | 25 / 150 | 1.9 | 0.32 | 0.30 | 1.9 | 1.0 |

`stageOf(dread) = min(4, floor(dread * 5))`: Sunny, Off, Wrong, Eerie, Cosmic (display "stage n" in docs is `stageOf + 1`). `DARK_THRESHOLD = 0.5`: above it islands swap to the dark builder `D` ("wrong" decor).

#### 1.7.2 Strata: where dread comes from (`STRATA`, `strataDread(distance from Tama)`)
| Id | Name | Radius | Dread band | Zone | Feel |
|---|---|---|---|---|---|
| S0 | Home Sound | 0-450 | 0 - 0.12 | Surface | warm, saturated, rounded |
| S1 | The Shoals | 450-800 | 0.12 - 0.28 | Surface | long, low, bleached |
| S2 | Trade Belt | 800-1150 | 0.28 - 0.45 | Surface | blocky official masses, cream stone and brass, first blue lamp |
| S3 | The Slack | 1150-1550 | 0.45 - 0.62 | Sub-Stratum | sallow, windless, leaning, bone-pale limestone |
| S4 | The Dim | 1550-1950 | 0.62 - 0.82 | Sub-Stratum | bruised teal, lit empty windows, magenta beam |
| S5 | The Lid | 1950-2400 | 0.82 - 1.0 | Abyssal Core | bone on violet-black, everything leans at the Table |
Code name "the Lid" never reaches player text (RULES 6). ART_SPEC fixed palettes per zone are in section 1.8.3.

#### 1.7.3 Time of day (`src/daynight.js`)
- `DAY_LENGTH = 690` real seconds per game day (11.5 min); daylight 06:00-19:00 takes 450 s, night 240 s; the pace eases over two hours
  either side of 06:00 and 19:00 (`PACE_EASE = 2`). Dusk about 90 s, dawn about 75 s (`smoothstep(-0.5, 0.55, sin)`), never a sudden dark.
- Night colours: top `#04061a`, horizon `#111a3a`, fog `#080d22`; tint `(0.78, 0.88, 1.18)`. Dusk: top `#5a5aa0`, horizon `#ff9a5a`, fog `#d8a080`, sun `#ff8a4a`, tint `(1.1, 0.96, 0.86)`.
- Night view settings `NIGHT_VIEWS` (view-distance share left at full night, moonlight): Pitch dark (0.26 / 0.08), Dark (0.45 / 0.17), Moonlit (0.65 / 0.26), Bright moon (0.85 / 0.36). Default "Moon phases" (`NIGHT_SET.auto`): each night is either a new moon (Pitch dark) or a full one (Moonlit).
- Lamp strengths `LAMPS`: Candle 0.5, Lantern 1, Bright 1.6, Beacon 2.4 (code default index 0, see 0.4 #8). Lamp out: view left on a moonless night `LAMP_OUT_FAR = 0.5` (`farlights.js`).
- Moon (`src/systems/moon.js`): `MONTH = 16` days, real phase order, rises later each night; eclipses (lunar at full moon p 0.45, 0.3 of those total; solar at new moon p 0.3, 0.35 total). Low-water nights = night (20:00-05:00) within `SPRING = 1.1` days of a new or full moon (`calendar.js lowWater`).
- Sky (`src/sky.js`): **day moods** (one a day, tint only the zenith): Clear `#1c62ea`, Hazy `#b8d0e6`, Bright `#58aaf2`, Towering `#2a56a8`; **night skies** (one a night, one theme, four colour moods): Calm, Amber, Teal, Violet (`bg #9fb0d8 / #b8b0c8 / #98b8c8 / #a8a0d0`), plus a richness table (`RICHNESS`, share of stars and milky way from about a tenth to a full band); stars in tiers (2, 3, a 9-pixel plus-cross), stepped 3-level flicker, no drawn constellations. Flags `?sky=0..4`, `?rich=0..9`, `?day=0`, `?daymood=0..3`.

#### 1.7.4 Weather colours (`src/weather.js`)
| State | Sky top / horizon | Fog | Water deep / shallow | Notes |
|---|---|---|---|---|
| Light rain (drizzle) | `#8e9aa6` / `#c3cbd0` | `#b4bec4` | `#4c7d92` / `#86b8b6` | milky quiet sea, soft mist swallowing far islands, thin slow near-upright drizzle |
| Overcast grey | `#56626f` / `#9aa5ad` | `#8c979e` | | |
| Storm | `#161c26` / `#3a4450` | `#2c353f` | `#132630` / `#2f4c52` | cloud `#3a414c`, tint `#c8d6e6`, rough sea within seconds, sideways rain, lightning |
| Red sky | `#6a2038` / `#d8402a` | | | ahead of a storm front |
Rain particles `N = 1400` in a 36-unit box, 34 high. Storm wall is a cloud bank in the sky with rain curtains, never a dark mass on the sea. Comfort "Flashes" gates lightning.

#### 1.7.5 Region looks (`src/systems/regionlook.js` `LOOKS`; replaces the palette at full strength, blended slowly)
| Region | Sky top / horizon | Fog | Water deep / shallow | Sun | Tint | Light | Sat | Fog near/far | Wave x |
|---|---|---|---|---|---|---|---|---|---|
| `region_crown` | `#1e5ad0` / `#eaf2ff` | `#e2ecff` | `#0a2f8a` / `#3d8fe8` | `#ffffff` | `#eef4ff` | 1.05 | 1.15 | 120 / 460 | 0.85 |
| `region_free_cays` | `#39a6d8` / `#ffd890` | `#ffe2a8` | `#009a84` / `#8af5c0` | `#ffcc60` | `#fff0d0` | 1.10 | 1.35 | 90 / 330 | 0.60 |
| `region_reef` | `#5c6c7e` / `#dde6e0` | `#cfdcd4` | `#0f6656` / `#b4f6d8` | `#f4f8f0` | `#f2fff8` | 0.95 | 0.95 | 70 / 280 | 1.25 |
| `region_lantern` | `#4a3a30` / `#f0a860` | `#b8784a` | `#142424` / `#3e5e48` | `#ff9a40` | `#ffd8a8` | 0.85 | 1.00 | 35 / 200 | 0.90 |
| `region_drowned` | `#3e4450` / `#a0a6ac` | `#8c9298` | `#262e34` / `#56646a` | `#e0e4e8` | `#e6eef2` | 0.80 | 0.40 | 60 / 260 | 0.45 |
Mechanics: spatial blend `SIGMA = 230` units over the 3x3 sectors around the ship; time blend `TAU = 22` s (a crossing settles in 40-60 s); Home Sound stays plain (`HOME_IN = [380, 620]`
from Tama); the four bright regions give way to the dread palette between dread 0.5 and 0.85 (`fade = 1 - smoothstep(0.5, 0.85, dread)`);
the Drowned's grey is the deep's own and stays (and is off in the demo). Waves are a multiplier on the sea's own swell. Each region's water (`seawater.js`): Crown clean,
Free Cays glassy over sand, Reef white water over hidden heads (off with the reefs), Lantern oil slicks with a dull rainbow edge, the Drowned flat lead-grey.
Region geography (`src/sectors.js` `WEDGES`, angle = atan2(z, x), north is -90): Crown -80 deg half 20; Free Cays 12 deg half 33; Reef 120 deg half 20; Lantern 188 deg half 28; between wedges a seeded pick of the two nearest; sectors beyond dread 0.72 are the Drowned; Tama's own sector (0,0) is plain "Tama Sound".

#### 1.7.6 Harbour house families (`src/housefamilies.js` `FAMILY_PALETTES`, `world.js REGION_FAMILY`)
One palette per harbour (three walls, one roof, one trim), variety per house; tavern, church, bell tower and warehouse built in the family too.
| Family | Region | Walls (three sets of three) | Roofs | Trims |
|---|---|---|---|---|
| chattel (Barbados) | `region_home`, `region_free_cays` | `#e6a8b8 #a8d4e0 #f0e0a0` / `#b8e0c0 #f0c8a0 #c8c0e8` / `#f4d090 #9ad0d8 #f0b0a0` | `#9aa4a8 #b8483a #5a8aa8` | `#f8f4ea #f4ead0` |
| gable (Willemstad) | `region_crown` | `#f2c840 #4a8ad0 #e8708a` / `#5ab878 #f08a40 #58b8d0` / `#e8d050 #d05a50 #7a9ae0` | `#b8503a #a84a32` | `#f8f6f0` |
| bermuda | `region_lantern` | `#f4d4d8 #d8e8f4 #f6f0e4` / `#f8e0c8 #e0f0e4 #f4f0f0` / `#e8d8f0 #f6ead0 #dcecf4` | `#f4f4f0` (white stepped) | `#3a6a9a #3a8a6a #b8483a` |
| stilt | `region_reef` | `#a07850 #8a6440 #b48a5a` / `#9a8060 #7a5a3a #b89a70` | `#c8a860 #b89850 #a88a48` (palm thatch) | `#5a3e24` |
| classical marble | `region_drowned` | `#e4ddcc #d6cfbd #cbc3b0` / `#ddd6c6 #cfc8b6 #e8e2d2` | `#a8735a #9a7a68` | `#5a8a78 #4e7a6a` (green bronze) |
Tama's own kit (`tamaKit()`, owner 2026-11-28 "colourful and welcoming"): walls `#f4a0b8 #6ad0d8 #f8d860 #9ae0a0 #f8a878 #c8a8f0 #80b8f0`, roofs `#d8483a #2f9aa8 #e87a3a #3c78c8 #4aa86a`, trim `#fbf8f0`, painted doors `#2f7ad0 #d83a5a #f0b030 #2a9a7a #8a4ac8`, flower boxes, bunting and a flower arch (bright mood only). `?houses=chattel|gable|bermuda|stilt|classical` forces a family (not in the full playtest build).
Drowned marble is weathered (tide lines, cracks, roofless houses, fallen drums, a headless statue); light parts sit on `TILE.white` because stone multiplies colour brown.
Village styles (`src/villagestyles.js` `STYLE_DEF`; landmarks like windmill, pagoda, torii and hull hall stay): `classic` Painted town, `fishing` Fishing village, `terraced` White town, `thatch` Hut village, `market` Market town, `farm` Farm village, `shrine` Shrine village, `wreckers` Wreckers' cove.
Flora (`src/flora.js` `FLORA`, `REGION_FLORA`): eleven plants beside the coconut palm: `fanPalm, royalPalm, palmClump, seaGrape, agave, cactus, divi, banana, heliconia, kapok, dune` (and a `deadFan` for the Drowned); by region: home and Cays seaGrape/palmClump/dune beach with banana and heliconia low; Crown dune/seaGrape with divi, cactus, agave and royal palms (`palmK` 0.45); Lantern fan and royal palms; Reef agave, cactus, seaGrape; Drowned dune and `deadFan`. Slopes, summits, harbour streets, landmarks and the fog bank (`BANK = {x -1231, z -217, R 230}`) stay bare. Green and flowers belong to the bright mood set (B) and vanish when an island goes dark.

#### 1.7.7 The Merry Gull and customisation (`src/customize.js`, `src/ship.js`)
Default `{ hull: 'oak', sail: 'canvas', flag: 'red', flagshape: 'pennant', figure: 'none' }`. Hull paints (upper/lower): oak `#c4733a/#8a5028` (free), ocean blue `#3c78c8/#25497a`, crimson `#c0392b/#7a241b`, forest `#3f9a4a/#276033`, ivory `#eee4cc/#b9ac90`, midnight `#4a3a6a/#2a2040`. Sails (tint): canvas, sky, rose, sunlit gold, jade, night, plus found-only Patched and Lamp-room canvas. Pennant colours (red `#d63a30`, blue, gold, green, white, violet, orange, teal, pink, black `#2a2a32`), shapes (pennant, swallowtail, banner, long streamer), figureheads (none, parrot, dolphin, mermaid, golden lion, skull, and found-only "From the Ribs"). Upgrades show on the hull (`buildGearLook`: guns through ports, rudder, masthead lamp, crow's nest, hands on deck, sail bands): sails stock = mended patches, 1 clean canvas, 2 stitched seams, 3 gold-bound storm silk plus a flying jib; hull 1 dark oak rubbing strake, 2 iron bands, 3 ironwood strake with iron bow cap. Iron-framed stern lantern (owner picked a of three, 2026-11-26) and bow lantern; the stern flame is a four-sided glow cone 0.6 tall, upright at home and down to 0.45 of its height and leaning up to 0.75 rad at full dread (task L6). Cosmetics are found, never bought (CANON 2026-11-28), apart from the paint shop.

### 1.8 The dread variants of the look

#### 1.8.1 What changes with dread, in order (the look chain)
The chain mutates one per-frame `stage` object in place, in this fixed order (guide section 2; `src/main.js:1331-1370`):
`sampleStage(dread)` -> `stage.wave *= deepSwell` -> `regionLook` -> `fogFar/Near *= VIEW_*` -> `nightViewNow` -> `applyTimeOfDay` -> wind (`wave *= 0.7 + 0.5*wind.strength`) -> `weather.update/apply` -> `homeLook` (noon hush near Tama) -> title tint -> lantern/lens bonus (`fogBonus`) and `ritualLook` -> glimpse (`wave *= 1 - 0.85*glimpse.k`) -> lantern and tea view bonus (+15% a lantern level in dark/fog) -> lamp-out -> fog wall / lost -> Halved Isle bank (`BANK_FAR = 48`, `BANK_NEAR = 4`) -> sky goes to the fog deep in a bank -> `abyss.update` (`waveMul`). A new look modifier is a function of that shape inserted at the right place, **never a second palette**.

| Dread (stage) | Sky / water | Light and view | Snap step | Post | Other tells |
|---|---|---|---|---|---|
| 0.00-0.20 Sunny | turquoise, `#3a86e0` sky | light 1.0, sat 1.18, view 90-330 | 1.0 | vig 0.25 | gulls, flowers, bunting, bright music |
| 0.20-0.40 Off | softer, faintly milky | light 0.96, sat 1.0 | 1.1 | vig 0.35 | gulls fall away (the gull loop is gone by dread 0.35, audio) |
| 0.40-0.60 Wrong | sallow green-grey `#c4d196` horizon, `#a9bb86` fog | light 0.8, sat 0.7, view 55-250 | 1.4 | vig 0.5 | islands swap to dark builder D above 0.5; dark ruin styles; sun low |
| 0.60-0.80 Eerie | `#24243e` / `#6a7c76`, fog `#4a5a58` | light 0.7, sat 0.55, view 35-190 | 2.0 | vig 0.68, dither 1.1 | stars begin (key 0.5); crows gather in the dark-island decor; fog ceiling ramp 0.58-0.66 |
| 0.80-1.00 Cosmic | `#06030e` / `#5a1a50`, fog `#2a1034`, black sun with magenta corona | light 0.8, sat 0.95, view 25-150 | 3.1 | vig 0.9, dither 1.3, wobble + colour split above 0.7, camera tremor above 0.85 | waves x1.9, sun size 1.9, magenta glows only here |
Camera tremor above dread 0.85: `camPos.x/y += sin(...) * (dread - 0.85) * 0.5`, gated by comfort Shake. Dread reaches the player as colour, sound and behaviour only; **no gauge, no sanity bar, no "clue found" popup** (guide "Do not").

#### 1.8.2 Dark islands: run down, not purple orbs (owner 2026-11-23; `darkStyle` in `src/world.js`)
`darkStyle(d)`: base by island dread (`< 0.62` abandoned, `< 0.82` picked, else wrong), with a seeded 15% chance of the next lower and 25% of the next higher, so neighbours differ.
- **abandoned**: dead palms with hanging brown fronds, a fallen-in lean-to, a holed boat on its side, rags on a line, a heap of net, driftwood markers, pale fungus.
- **picked**: snapped palms, crows sitting on them, a bleached ribcage half in the sand, a ring of stakes, cairns, burnt stumps, a burnt-out bonfire in the square.
- **wrong**: claw fronds, glowing pods and caps, black monoliths; the only style where anything glows.
`KIND_DARK` tints the bright kinds toward the dark mood (e.g. sandbar `#b0a890`, jungle `#4a5a40`, rocky `#5a5262`, harbour `#8a8478`, mangrove `#2a3028`, volcano `#2a1034`) at 35% (55% for landmarks, `LM_DARK`). Birds: gulls thin out, then crows gather (5 to 28).

#### 1.8.3 The zones (ART_SPEC section 5; built, full spec in that file)
| Zone | Strata | Palette anchors | Fog | Light | Silhouette | Materials |
|---|---|---|---|---|---|---|
| Surface "the bright lie" | S0-S2 | sky `#3a86e0`/`#bfeaff` easing to `#5490d0`/`#d6e8e0`; sand `#ecd69c`; bone-whitewash `#e4dcc4`; tide-line stain `#8a7a58`; violet shadow `#4a2f66` as `colorB` of any grey | existing curve (330 to 250 far), no change | sun; night lamp pools and windows `#ffd23a`/`#ffc060`; **no magenta** | round, friendly, palms in clumps; "too straight" only at the end of S2 (a row of identical posts) | grime, barnacles, rope; `colorB` pairs push to violet-grey |
| Sub-Stratum "the Slack and the Dim" | S3-S4 | S3: sky `#5a5f9c`/`#c4d196`, fog `#a9bb86`, bone `#c8c0a0`, ribbed stone `#9c9684`, wet-black `#2a2e2c`, mildew `#5a6a3c`, rust `#7a4a30`; S4: sky `#24243e`/`#6a7c76`, fog `#4a5a58`, ground `#6e7468`, wet-black `#1c2224`, bruise `#4a3a5a`, sick lamp `#c8e070` | flat through S3 then steeper ramp 0.58-0.66; never below existing keys | god rays are open additive cones (S3 pale green `#d0e890`, opacity about 0.08); S4 the magenta beam plus at most one fixed shaft | ribs, spines, columns in rows; blind-slit towers; roofs at the waterline; chimneys like throats | `TILE.bone`, `TILE.stone`; wet sheen = dark band on the lower 0.7 units plus a pale highlight row; white barnacle band at the waterline |
| Abyssal Core "the Lid" | S5 | sky `#06030e`/`#5a1a50`, fog `#2a1034`, bone-grey `#8a7e78`, scar `#6a3a40`, rust-black `#241014`, duct violet `#4a2f66`, wet `#12080e`, glow `#ff30c8`/`#ff70d0`, a tiny pale `#e8d8f0` | 25 / 150 (not below 22) | no sun; magenta glow texels in sockets and slits; one flat additive pool disc per place; steady only | flat, horizontal, near-featureless with spines leaning 0.2-0.4 rad toward the centre (the Table), ribbed arches, throat chimneys | colour pairs bone to scar, white to rust-black; `TILE.void` only as small sockets |
Formation vocabulary (all existing `Builder` calls): rib pair (`cyl` r 0.16-0.25, 4 sides, h 2-5, tilted 0.4-0.8, mirrored, about 16 tris), vertebra spine (5-8 squashed blobs alternating bone/scar, about 20 each), throat/pipe (6 sides, r 0.6-1.2, h 3-8, dark cap, about 12), eroded stack (three tapering cylinders banded bone/wet-black, about 36), socket (`box` 0.8x1.1x0.1 `TILE.void` + glow quad 0.3x0.5, about 24), barnacle band (8-12 white blobs, about 200 total), limestone arch (about 40), mist ring (about 24). Islands swap to builder D only above dread 0.5, so S0-S2 never show D: wrongness there lives in `colorB` recolours, glow texels and low-water or night gating.
**State props** (low-water night, night, calm, an upgrade or a clue seen) are separate meshes shown by `extra.states` in `world.js`, never rebuilt.
The twenty hand-made places each have a far silhouette, near detail, light and wrongness table in ART_SPEC section 6 (Grey Tooth, Drowned Bell, Hollowgreen, Wick's Rock, the Ribs, Glass Lagoon, the Halved Isle, Customs Pier, Teo's Sandbar, Ilse's Rock, the Cup, Hammock Isle, the Name Wall, the Governor's Fort, the Oil Press, the Throwers' Wreck, the Keepers' Ledger, the Dark Tower, the Sunken Street, and the Table); they are not duplicated here. Several have since moved or changed (D3 2026-11-18 moved five clue places into their own region's water). `[UNVERIFIED]` whether every ART_SPEC section 6 row still matches `landmarks.js`.

#### 1.8.4 The Halved Isle's fog bank (owner 2026-11-26/27)
Not a shape in the world: the scene haze thickens over a long ramp from 220 outside the bank (R 210; bank constants `BARRIERS.broken`) and a fine low mist (5 layers, `FogBank`, `R = 90`, banded alpha `floor(a*5)/5*0.55`, ship's deck stays clear by `uClear`) lies round the ship. Deep inside, `BANK_FAR = 48`, `BANK_NEAR = 4`, the sky goes overcast and fogged, islands and ships beyond are not drawn (RULES 24d). From outside, a low ragged band on the horizon from about 480 out (`FogWall`). The lens lantern thins it and Haven Hesk's people thin it too. See `loc_halved_isle`, `loc_haven_hesk`.

#### 1.8.5 UI at dread
Horror panels set `--pxedge: #ff70d0`; dark toasts use `.dark`; Mara's box glitches (`#mate.glitch`, border `--horror`, chroma-split text shadow) when she breaks; the Friday paper yellows, stains and its ink runs at stages 2 to 4; hit feedback is a hard red frame `#c8402a` in three 8 px steps (140 ms, no blur). The full-dread effects list (`src/abyss.js` `EFFECTS`, a dev menu in Pause > Dev tools): `calm` Glass calm, `hud` Corrupted HUD, `wind` Mad wind meter, `mara` Mara breaks, `lights` Lighthouses stare, `watchers` Watchers, `map` Living map, `loop` Time loop, `ocean` Wrong ocean, `catch` Wrong catches, `leviathan` Leviathan and the Eye (the Eye may be named only at the very bottom of the dread: RULES 6).

### 1.9 Camera and framing

| Parameter | Value | Source |
|---|---|---|
| Projection | `PerspectiveCamera(62, aspect, near 0.5, far 1600)`; the Edge pushes far to 3200 while it runs | `src/core/engine.js`, STYLE 3 |
| Default zoom (distance behind ship) | 24 (`?zoom=`) | `initCamera1` |
| Default pitch | 0.72 rad (`?pitch=`); player tilt range `PITCH_MIN = 0.06` to 1.35 | `ui/camera.js` |
| Zoom range | `ZOOM_MIN = 14` to `ship.mods.zoomMax = 70 + 16 * spyglassLevel` (70 stock, up to 118 at level 3) | `ui/camera.js`, `upgrades.js:29` |
| Zoom input | wheel (x1.1 steps), `-` / `=` and pad right stick (x1.6 per second, `ZOOM_RATE`), two-finger pinch | `camInput`, `initCamera1` |
| Position | `back = zoom*cos(pitch)`, `up = zoom*sin(pitch)`; camera y = up + 1 + swell, never below 3.2 | `updateCamera` |
| Look point | y = 1.5 + swell*0.7; ahead of the ship by `zoom * lookK`, `LOOK_REST = 0.2` at rest to `LOOK_FULL = 0.32` at speed 11, eased 1 s; anchored stays at rest | `LOOK_*` |
| Swell | camera rises/falls with the slow swell only (`camSwell`, clamped +-4, x0.65); a crest in the way lifts the lens just enough (`camClear`, up quickly, down slowly: owner 2026-11-19) | `updateCamera` |
| Occlusion | when an island hides the deck from the lens, tilt rises up to `OCC_LIFT = 0.25` over `OCC_TIME = 0.5` s | `updateCamera` |
| Orbit | drag sideways or Z / X, V resets; yaw eased at 7/s; drag right swings the view right | `initCamera1` |
| First sight of an island | out about 15% and back over 2 s (`sightPull`) | `updateCamera` |
| Look up (full dread) | `lookUpK` pulls pitch to 0.3 and lifts the look point 9 | `G.abyss.lookUp` |
| Roll | `camera.rotateZ(abyss.roll)` at dread, gated by Shake, never during the Edge | `updateCamera` |
| Shake | `rt.shake` decays 1.8/s; hits 0.25 + 0.03 per point (max 1); bite 0.15; stone 0.12; gated by comfort Shake | STYLE 5, `main.js` |
| Intro | 9 s (`INTRO_DUR`): camera starts at (-34, +78, +52) offset high over Tama and eases down; any key skips after 0.8 s | `ui/title.js`, `updateCamera` |
| Title | Merry Gull alone on open sea, camera orbit slowly (`ts.sc.cam = [angle, distance, height, lookY]`, e.g. morning `[2.3, 15, 2.6, 6]`); six scenes `morning, day, dawn, dusk, night, rain` (random each load; `?title=` picks) | `src/title.js` |
| Harbour | camera rests on the village (a little left of centre), village keeps living, clock stands still; `rt.ashoreCam` eased at 2.2/s | `updateCamera` |
| Shipyard | turntable: radius `11 * yardZoom`, height `3.2 + 2*yardZoom`, spins 0.35 rad/s after 2.5 s idle; drag to turn | `updateCamera` |
| Cave / dive / dice / card | painted pixel scenes on small canvases (`#diveCv` 320x180, `#caveCv` 320x180, `#dieCv` 72x72 shown 216) | `index.html` |
| Concept shots | `rt.camOverride = {pos, look}` or `window.__game.setOverride` | `ui/camera.js` |
Good Dreams hand-back and Your Seat's last look use set framings (`rt.camLeave`, `endcards.js`).

### 1.10 Sea, sky and ships

- **Ocean styles** (`src/ocean.js` `OCEAN_STYLES`): `Toon facets, Soft swell, Painted bands, Wind chop, Deep sheen, Chop facets` (index 5 default, see 0.4 #1); cycled in Pause > Display, remembered as `settings.ocean2`; `?ocean=` forces. `OPEN_SEA = 2.0`, `SWELL_CAP = 9`, `SWELL_SPEED = 0.5`. Waves low by land, bigger in open sea (`seaScale`). The sea is never a flat plane.
- **Sea character** (`src/seawater.js`, `?sea=0` off, `?sea=debug` flat-colour features): half the swell within 40 of a shore, smooth light to about 110, shallows a fine dither; still deeper patches and pale sandy banks (looks only); thin broken current lines with a glassy band. Small life (`sealife.js`): golden floating weed, a log with a resting booby, pink jellyfish; about two in sight, none within 35 of a shore, nothing solid (RULES 24c); each goes quietly wrong with dread (bird turns to watch, log points at you, jellyfish keep pace).
- **Wake** (`wake.js`): a V of broken foam behind the stern, a churned strip, bow white water by speed; flat quads on the waves, never particles. **Foam** ring round every island 0.95 to 1.12 of the shore with a pale wash to 1.42. **Gusts** are ragged darker patches drawn by the water shader (`uGust`); current foam is thin white streaks along the lane; both fade at night.
- **Clouds** are painted into the sky in its own colours, dithered in three tones, thinning into the horizon; a storm rises as a bank from the horizon upwind (CANON 2026-11-25). Eclipses: solar = dusk at noon with stars out, lunar = copper moon.
- **Ships**: the Gull plus traffic (`traffic.js`), raiders as wooden period ships (the Red Widow tarred brigantine with ochre rails and red-brown sails; the Toll a Dutch fluyt in honey oak with yellow-ochre wales and a toll booth; the Patience a sun-bleached sloop with tanned patches; the Quiet Hand a salt-bleached galleon with mildewed sails; CANON 2026-11-25: no grey or unnatural colours), six ghost ships with a PS1 ghost material (`ghostships.js`, built from `islandships.js`). A torn sail shows holes, long rips, the clew corner gone and three loose rags; the sail bar blinks orange while straining and red while torn.
- **People**: villagers (`world.js villager()`) are boxy limbs, 6-sided torsos, blob heads, one strong prop each (hat, basket, cane, crate, ledger); portraits 16x16 hand-drawn per speaker (`faces.js`), shown at 64 px; "someone on the pier" is a black shape with two pale eyes, one a pixel lower.
- **The dark hut and its island** (`darkHut`, `blightDecor`): the loneliest isle 5-7 cells out, r 20-23, black sand `#3a3437`, dead grass `#545238`, sick moss `#454530` / `#33402e`, no palms, flowers or fruit; murky olive-black water (`uMurk`) fading back over about 90 units; the hut is round, black logs on crooked stilts, a crooked hat with a bird skull, small sick-purple windows. The one place that is unpleasant in broad daylight.
- **The Edge** (`edgeworld.js`): a straight lip in 22 bands, pale foam to flat black `#07050c`, threads of white water, spray streaks; things stand 520-820 out at 2.6-3.4x their build in four greys `#3c3848`..`#6a6070`, going black from the bottom up; the head's one eye is magenta `#ff70d0`; white sea mist `#e8eef0` closes the ends.

### 1.11 Art QA and tooling
| Tool | What | Notes |
|---|---|---|
| `scripts/art_checks.cjs` | V1/V2 gate states, V3/V11 low-water/night/calm states, V5 silhouette size, V9 labels, V10 seam, V12 tone lint, V13 palette lint, V14 progression cues, V15 triangle/draw-call budgets | needs dev server; V4 contrast, V6-V8 night/lamp/clutter, V16 chart, V17 blind tests are **not automated** (human) |
| `scripts/isle_checks.cjs` | rolled islands: same cells, land within +5%, <= 2,000 tris / <= 4 calls, region leans; `--blind DIR` writes the A12/A13 blind-test images | `?isles=0` shows the old islands |
| `scripts/spacing_checks.cjs` | shore gap >= 24; harbours >= 160 apart; named place ring >= 60 clear; widest open water <= 460; neighbour hop p90 <= 260; seeds 1337, 11, 2024, 90210 | needs dev server |
| `tools/visualqa/capture.cjs` + `sheet.py` | plan JSON (positions, time, weather, dread, camera) to contact sheets | `deviceScaleFactor: 2` for owner-facing pictures |
| `window.__game` + URL flags | `autostart=1&fresh=1&shot=1&nomate=1&dread=&time=&x=&z=` | headless runs at about 1/10 real speed: wait on state, never judge feel or sound |
| Artbooks | `docs/artbook/hoist_artbook.html` (the look, technical), `hoist_beyond_the_fair_winds.html` (a read that sells the game) | rebuilt by hand from captures when the look changes a lot |
Art checklist for anything new (STYLE 8): drawn small and shown pixelated; no smooth gradients, blurred shadows, thin lines or rounded corners; uses the palette and has a dread version; looks used; pixel font, as little text as possible. If the look changes on purpose, STYLE.md changes in the same commit (RULES 21).

---

## 2. Audio

### 2.1 Direction
- **Tone**: "a shanty that slowly forgets how to be a shanty" (AUDIO). One tune, played five ways; the same tune getting stranger is scarier than new horror music.
- **Horror by removing and bending**: stems drop out, then nothing. No scare stingers, no new instrument arrives to frighten (RULES 26, guide pillar 3). Silence is a cue (`AudioBus.hush(k)` takes every sound away for about nine seconds at the glimpse, once; no sound was added for it).
- **Music is stems from one session**: **16 bars, 99 BPM, 4/4, F minor, 38.79 s**, all the same length, so any crossfade stays musical and every stem stays sample-locked. The earlier "five loops, 6/8, 125 BPM, key D / B minor" plan in AUDIO.md and SOUNDTRACK_BRIEF.md is **out of date** (owner 2026-11-14; RULES 26). Phrase = 4 bars = 9.7 s (`PHRASE = 4*4*60/99`). The sound world: steel-drum-less, built from the composer's own instruments (bass, shaperbox synth, pluck, drums, bell, guitar arp, counter melody, strings, pad, fiddles, Serum pad, somber guitar and violin) rendered through the owner's plugin **HOIST** (sway, tide/space, tape, and with dread darker colours).
- **PS1 flavour** (AUDIO): lo-fi on purpose, the synth fallback is mono 22.05 kHz (`src/synth.js`); production should "get worse in a controlled way as dread rises"; do not over-polish stages 1-2. Format: 44.1 kHz OGG Vorbis about 96-128 kbps; mono SFX, stereo music/ambience; loudness music about -16 LUFS (the in-game stems are about -26 to -27 LUFS each, the full band measures about -28 LUFS in game), ambience -20, SFX peak about -6 dBFS; loops rendered with the tail wrapped into the head.
- **Stereo pan only, no 3D panner.**
- **Never judge sound or feel from the headless browser** (RULES 40).

### 2.2 Diegetic vs non-diegetic
| Layer | Kind | What | Where in code |
|---|---|---|---|
| The sea bed `sea`, rain, storm, thunder, `forest`, `gulls`, `coast` | Diegetic (the world) | Recorded loops/files, follow ship speed, weather, nearness to shore and gulls | `audio.js update`, `rainBeds`, `driftGulls` |
| Tama's noon bell `bell`, the Bell Below `deepbell`, `fog_note`, oars, dig, cast, bite, catch | Diegetic | Played where the thing happens, panned or louder when near | `noonbell.js`, `thread_mods.js`, `main.js` |
| The Two Players' guitar and violin (`fc_night`, `fc_violin`) | **Diegetic music** (a person is playing, placed at Teo's Sandbar and Ilse's Rock within 600) | panned to where each sits | `layers.js`, `lullaby.js playersEar` |
| The tavern tune `tav_*` | Diegetic (heard through a wall) | two low-passes in series, 1.2 kHz inside, 400 Hz elsewhere in the harbour | `layers.js Tavern` |
| The stage-1 band, night bands, stage 2, stage 3, the hut theme `s4_*`, the battle layer | **Non-diegetic score** | adaptive stems; fall to 40% by any shore; step aside in harbours and the tavern | `layers.js SeaLayers`, `HutMusic` |
| Voice blips (`AudioBus.blip`) | Non-diegetic UI | every third letter of Mara's lines (about 470 Hz triangle) and villager greetings (about 360 Hz); dark lines lower (x0.75) and duller; never closer than 60 ms; peaks about -28 dBFS; synthesised live, follows the Effects slider, `volumes.json` key `blip` | `audio.js blip` |
| Interface sounds (`ui`, `pause`, `buy`, `chapter`, `card`, `success`, `fail`, dice, strike tones) | Non-diegetic UI | files and `TONES` | `audio.js` |
The ambiguity is deliberate in one place: the band sits between score and world (it fades by shores and plays through the whole bright sea), and **Tama's bell is the band's own bell** (`s1_bell`, owner 2026-11-14), so the horror of the deep reads as the same music losing parts.

### 2.3 Audio architecture
```mermaid
flowchart TD
  subgraph Sources
    L1[Recorded loops: sea rain rain_2 rain_storm gulls coast forest]
    L2[SeaLayers stems: s1 n1 n2 nd fc s2 s3 + battle + counter]
    L3[Tavern tav_* 2x lowpass]
    L4[HutMusic s4_*]
    L5[One-shots: CUES.oneShots files]
    L6[TONES chime and blip: synthesised live]
  end
  L2 --> SM[seaMusic gain: ducks in tavern or hut]
  SM --> MB[musicBus 0.6 x _music x userVol.music]
  L3 --> MB
  L4 --> MB
  L1 --> AB[ambBus x userVol.amb]
  L5 --> SB[sfxBus x userVol.sfx]
  L6 --> SB
  MB --> M[master 0.8 x _master x 1-hush]
  AB --> M
  SB --> M
  M --> LIM[DynamicsCompressor: threshold -6 dB ratio 12 knee 3 attack 3 ms release 0.25 s]
  LIM --> OUT[destination]
```
- `AudioBus` (`src/audio.js`): buffers by cue key; `.ogg` wins over `.mp3` over `.wav`; a listed cue with no file falls back to `synth.js` (only the placeholder interface effects are synthesised now); a single-file build (`window.__AUDIO`) never fetches a sound it does not carry. Load order: one-shots, ambience, then music, yielding between cues (`tick()`); all stems start on the same sample after the last loads (`layers.start()`).
- Volumes: `public/audio/volumes.json` (100% = the file as it is; only changed sounds listed) < the dev mixer's localStorage overrides (`pocket-pirates-mixer`). Current `volumes.json`: `chapter 0.25, dig 0.4, buy 0.3, bell 1, deepbell 0.85, s4_pluck 4, coast 0.6, rain_storm 0.7, forest 2, sea 2, s1_pluck 1.4, s1_pluck2 1.4, s1_pluck3 1.4, fc_violin 1.3, s1_raiders 1.4, s3_bass 1.4, s3_bell 0.6, s3_pluck 1.8, n2_fiddle 0.6, n2_fiddle2 1, n2_serum 0.2, n2_bell 1.2, nd_bell 0.85`.
- Player sliders (Pause > Settings > Sound and music): Sound on/off, Music on/off, three sliders 0-100% in steps of 5: **Music**, **Sea, rain, gulls** (every non-music loop), **Effects** (one-shots), saved in `settings.vol = { music, amb, sfx }` and `settings.muted`, `settings.musicOff`.
- The window blur opens Pause (`main.js:800`), so the sound stops with the game.
- Stems are mastered quiet; `audio.js` multiplies layer levels by 1.5 (`setLoop(k, lv[k] * 1.5)`).
- The sea loop drifts slowly in pitch (0.97-1.03 every 15-30 s) so it never comes round the same; rain is two recordings cross-faded every 25-65 s.

### 2.4 Adaptive music by dread
`MUSIC_BANDS = [S1_FULL 0.36, S1_GONE 0.45, S2_FULL 0.52, S2_GONE 0.64, S3_FULL 0.78, S3_GONE 0.9]`; `stage = 1 - smoothstep(0.36, 0.45, dread)`; `stage2 = smoothstep(0.36, 0.45, dread) * (1 - smoothstep(0.52, 0.64, dread))`; `stage3 = smoothstep(0.52, 0.64, dread) * (1 - smoothstep(0.78, 0.9, dread))`. About 975 units from Tama is dread 0.36, 1150 (the Belt's edge) 0.45. The bright stage-1 band therefore carries the **whole bright sea** (Home Sound, the Shoals, the Trade Belt: owner 2026-11-27). Above 0.9: **nothing** (sea, wind and silence).

```mermaid
flowchart LR
  A["dread 0 to 0.36\nstage 1 band by day\nn1/n2/pad by night"] --> B["0.36 to 0.45 crossfade\nband out, s2_* in\nnight: nd_* take n1's place"]
  B --> C["0.45 to 0.52\nstage 2 alone\ns2_bass s2_drums s2_guitar s2_pluck"]
  C --> D["0.52 to 0.64 crossfade\ns3_bass s3_bell bent s3_pluck in"]
  D --> E["0.64 to 0.78\nstage 3 alone"]
  E --> F["0.78 to 0.90\nstage 3 thins out"]
  F --> G["above 0.90\nnothing"]
```
| Situation | Music | Cue ids |
|---|---|---|
| Before the first main quest | nothing but the sea, weather, gulls, coast ("the game starts silent"); the title screen plays the full band (`audio.update` is called with `quests: 6, open: 1` on the title) `[UNVERIFIED: that this matches CANON "the title plays the sea's band" in all title scenes]` | |
| Stage 1, open sea, day | `s1_*` band: the first quest brings in `s1_bass` + `s1_shaperbox`; each later quest one more (order of the last four shuffled once per voyage by `state.seed`); a newcomer fades in over `FADE_IN = 30` s | `mus_s1_band` |
| Stage 1, dusk to daybreak | `n1_pluck, n1_shaperbox, n1_strings, n1_bell` (about 15 s cross-fade, all four breathing); the band returns at dawn. Night is 4 min, six times through the song | `mus_s1_night` |
| The night pad | `n1_pad` swaps with the band in about 12 s on a phrase; on calm sea (wind < 0.45) pad holds 5-9 phrases and band 2-4; in wind it is the other way | `mus_n1_pad` |
| The second night band | `n2_fiddle, n2_fiddle2, n2_serum, n2_bell`: the night turns between band, pad and this band, never the same twice in a row; two or three parts at a time, line-up changes every 2-4 phrases, parts swell 55-100% | `mus_n2` |
| Night past the bright sea (2026-11-28) | `nd_pluck, nd_shaperbox, nd_strings, nd_bell, nd_pad`: the first night band through HOIST at DREAD 0.58-0.60 (dissonant, no ghosts); each is its twin's double, weighed by stage 2 instead of stage 1, so the two hand over as dread rises 0.36 to 0.45; stage 2's own stems step aside at night for it | `mus_nd` |
| Stage 2 (GREY SKIES) | `s2_bass, s2_drums, s2_guitar, s2_pluck` all together, each swelling; now and then one of drums/guitar/pluck rests 15-35 s (never two, never the bass); through HOIST with more swell and a little tape wow | `mus_s2` |
| Stage 3 | `s3_bass` (holds), `s3_bell` (bent), `s3_pluck`; the bell or the pluck rests 20-45 s now and then, so it thins rather than adds; locked to the band so the battle layer still lands on the beat; in place of the old `music_3` (2026-11-15) | `mus_s3` |
| A raider fight | `s1_raiders` (4 bars x 4, F minor) joins the whole band while cannons are unlocked and a raider is engaged or within about 110 units (`inBattle()`); the whole band plays (no small line-ups), low-pass opens, lingers and fades over 10-15 s after | `mus_battle` |
| By any shore (within about 60) | sea music eases to 40%, slowly | |
| Harbour / tavern | `tav_*` replaces the sea music (`seaMusic` ducks); inside the tavern tab or dice table about 1.2 kHz low-pass, elsewhere in the harbour about 400 Hz and fainter; the tune keeps running while you are away so the song carries on | `mus_tavern` |
| Hut, first visit only | `s4_pluck, s4_drone, s4_drums` rise over the last about 280 units, play inside, nothing else plays; once inside and sailed about 260 off, the normal music returns and the theme is never heard there again (`state.story.hutMusicDone`) | `mus_hut_s4` |
| Free Cays at night | the somber guitar and violin in place of the night band and pad (below) | `mus_fc_players` |
| Counter melody | `s1_counter` rests 2.5-5 min, then (four or more instruments in, by day, not in a fight, two instruments playing) fades in over about 12 s, stays 3-5 phrases, fades out over about 14 s (about 18% of the time) | `mus_counter` |

#### 2.4.1 The band's "never the same twice" machinery (`src/layers.js` `SeaLayers`)
- **Scenes** change on a phrase once three or more instruments are in: full band (3-5 phrases), then one or two line-ups of only two or three (2-4 phrases), then full again. A line-up is never one of the last four and shares at most one player with the one before; a small line-up plays slightly louder than the same voices in the full band. A newcomer always arrives in a full-band scene.
- **Quiet stretches**: now and then the whole band stops for 1-3 phrases (only the sea) or one instrument plays alone 2-3 phrases (never the drums alone); never two quiet stretches in a row.
- **Alternate takes** that swap on a phrase and never sound together: the two guitar arps (`s1_guitar`, `s1_guitar2`: leaving take out in 0.3 s, then the other in over 0.5 s), the three plucks (`s1_pluck`, `s1_pluck2` the composer's variation, `s1_pluck3` "off the beat"; hold 3-8 phrases).
- **Heard over the waves**: all six band stems share one soft low-pass (about 1.5-3 kHz) that moves with a slow swell and closes further in strong wind; each stem swells 75-100% and wanders in the stereo field (bass and drums near the middle).
- Stereo: `PLACE` table in `layers.js`; tavern pans `tav_bass 0, tav_shaperbox -0.25, tav_pluck 0.3, tav_drums 0.05`; hut `s4_pluck 0.35, s4_drone 0, s4_drums -0.15`.
- Test flag `?dev=1&musicpace=5` makes fades and swells five times faster.

#### 2.4.2 The Two Players (the Free Cays at night)
Canon (2026-11-12): the Two Players are the two who play at night, who refused to throw; **their music keeps the Free Cays asleep**. In Free Cays waters (`freeCaysNow()`) at night the band and pad give way to `fc_night` (Teo's somber guitar, -24 LUFS) and `fc_violin` (Ilse's somber violin, -25 LUFS), both through HOIST with calm night settings (guitar TIDE 0.20 / DREAD 0.05 / MIX 0.60; violin 0.22 / 0.05 / 0.62):
- **Silence first**: 25-65 s of silence between episodes (in a 40-minute simulation the night was silent 45% of the time); **episodes of 28-60 s**, never the same kind twice: guitar alone, violin alone, both (one enters 2-8 s after), one joins the other 9-23 s in, or one joins and the first leaves. Each voice swells in over 16-18 s, fades over 20-22 s; both together are 16% lower; guitar right of centre, violin left, both wander.
- **Near the players**: within 600 of Teo's Sandbar (495, 70) or Ilse's Rock (880, 190) (`playersEar`), each voice is panned to where its player sits; silences are at most 12 s; an episode is "he starts it, she finishes it" (`G>V`).
- **Gameplay link**: on a still night the Cays' dread is held at `LULL_CAP = 0.45` (`lullDread`, `rt.lullK`); raiders and the night market follow the music (`caysQuiet`); `hum` halves being lost in fog. The Two Players' tune also **steers**: lost in fog with the tune known (`hum`), night stems pan to where the way out lies (`tunePan`: -0.8 hard left to 0.8 hard right, eased about 0.6 s); the silent twin is the pennant pointing the same way.
- **Ending link**: "The tune is kept" is the only gentle ending and plays the Two Players' own recordings (CANON 2026-11-13); a guitar fetched at Tama then plays a mellow tune at night wherever the ship is, with no dread at night (its own tune comes later: open).
- The Free Cays branch of `SeaLayers.update` is the template for more factions ("each faction's own instrument (being composed)"): `[UNVERIFIED / OPEN QUESTION]` whether any other faction instrument exists yet; AUDIO.md says it is "being composed".

### 2.5 Ambience loops (`CUES.loops`, all `public/audio/*.ogg`)
| Cue id | File | Behaviour | Levels |
|---|---|---|---|
| `sfx_sea` | `sea` | constant water bed under everything; `0.3 + speed * 0.45`; light ocean waves 19 s seamless | `volumes.json` 2.0 |
| `sfx_rain`, `sfx_rain_2` | `rain`, `rain_2` | light rain, two recordings (39 s, 48 s) cross-faded every 25-65 s; follow rain intensity; give way to storm as it gets heavy | |
| `sfx_rain_storm` | `rain_storm` | heavy rain on the deck (30 s); fades in with storm 0.25-0.6 or rain above 0.75 | 0.7 |
| `sfx_forest` | `forest` | very quiet (30%) ashore on a big forest island; near Hollowgreen up to 80% of that within about 40 of its shore | 2.0 |
| `sfx_gulls` | `gulls` | a recorded colony (53 s mono), **not constant**: calls 5-20 s, then 20-65 s of quiet (nearer the gulls: longer calls, shorter gaps); fades up within about 120 units of a circling gull; quieter at night and in rain; **gone by dread 0.35** | |
| `sfx_coast` | `coast` | soft breeze and small waves (32 s); rises over the last about 110 units before any shore, full while moored or ashore, quieter at night, gone in storms and by dread about 0.4; 30% while docked | 0.6 |
Distant thunder: a long roll (`thunder`, 18.5 s) after lightning (delayed 0.3-2.5 s) and on its own every 30-80 s in strong rain; never closer than 25 s to the last; random pan and pitch (`AudioBus.thunder`).

### 2.6 One-shots and tones: the whole playable cue list (RULES 25)
**Only names in `CUES.oneShots` play** (`src/audio.js:27`): `ui, dig, buy, pause, chapter, fail, success, card, roll_d6, roll_d20, cast, bite, catch, thunder, oar, bell, deepbell, strike, strike_gold, strike_miss, stone, find, fog_note`. Everything else the code asks for is silent on purpose (never loaded, never synthesised). Adding a cue means adding it to `CUES.oneShots` **and** to `docs/AUDIO.md` (and a file or a `TONES` row).

| Cue id | Sound | Triggered by (file:symbol) | Silent twin (RULES 28) |
|---|---|---|---|
| `sfx_ui` | file; synthesised placeholder; vol 0.25-0.5 | every modal except pause: `main.js:609 openModal`; harbour tab and button clicks (`ui/harbour.js`), shipyard swatches (`ui/shipyard.js`), the chart, fishing-log asks | panel opens |
| `sfx_pause` | file | opening the pause menu: `main.js:609`; the window losing focus also opens it | the menu |
| `sfx_buy` | file (coin + hammer) | purchases: harbour market and stores (`ui/harbour.js`), ship trade (`ui/shiptrade.js`), shipyard, `foghaven.js`, `hands.js`, `harbours.js`, `interact.js` | gold counts to the new amount in hard 60 ms steps and flashes cream twice |
| `sfx_dig` | file; vol 0.35 in the dig game | crew starts digging, each dig: `main.js digGame sound`, `interact.js` | holes with thrown-up sand rims |
| `sfx_cast` | file | `main.js:442 onStart` (C) | the line arcs out |
| `sfx_bite` | file | `main.js:444 onBite` with shake 0.15 | "A bite!" toast and the bite ring |
| `sfx_catch` | file | `main.js:449` | the catch book card |
| `sfx_card` | file | an encounter or cave card turns over (`ui/encounters.js:51,63`; `main.js:1053`) | the card |
| `sfx_chapter` | file; 0.25 | a new chapter card (`main.js chapterCard`) | the CHAPTER banner |
| `sfx_success`, `sfx_fail` | file | a skill check passes or fails after the d20 settles (`tabletop.js:91`) | the die's face |
| `sfx_roll_d20` | file | d20: skill checks, haggling, the hut's die pitched down (rate 0.8, `main.js:1067` "the same face again") | the die |
| `sfx_roll_d6` | file | the tavern dice game, every throw (`tabletop.js`) | the die |
| `sfx_thunder` | file | after lightning and in strong rain (`audio.js thunder`) | the lightning flash (Flashes comfort) |
| `sfx_oar` | **synthesised**, vol 0.5 | one soft stroke per pull while rowing (`main.js:1001`) | the oars dip |
| `sfx_bell` | one stroke cut from `s1_bell.ogg` (the stroke at 9.72 s, 7 s long) | Tama's noon bell at the top of its swing, on the band's next beat (`noonbell.js:21`, `toBeat()`), louder nearer (out to 260); also `moon.js` (the bell that rings once in a total lunar eclipse), `seaevents.js`, `voyage.js` | the belfry swings (the swing is its silent twin) |
| `sfx_deepbell` | file (church bell, 4.8 s, played at rate 0.5-0.55 = about 8 s under water) | the Bell Below thread's strokes, 2 s apart (`thread_mods.js`); over the reef at low water, in the scene, on deck at night if the bell was taken; full game only | the belfry rocks once per stroke; the scene dims once per stroke; the stern lantern's flame ducks with each stroke |
| `sfx_strike`, `sfx_strike_gold`, `sfx_strike_miss` | tones 660 / 880 Hz (0.35 s, 0.07) / 196 Hz (0.3 s, 0.06) | the bite ring (fishing `onStrike`) | needle flash, gold flash, red flash |
| `sfx_stone` | tone 1180 + 1530 Hz, 0.35 / 0.25 s, 0.09 / 0.05 | the spade hits stone, with a small shake | grey hole and crack pip |
| `sfx_find` | tone 523, 659, 784 Hz, a run 90 ms apart, 0.9 s, 0.12 | the dig finds the chest | the gold box in the hole |
| `sfx_fog_note` | tone one of F 349.23, B flat 466.16, D 587.33 Hz, 1.6 s, 0.2 x nearness, panned to the house | the Music out of the Fog: one note every 9 s from the house that is not there (`thread_mods.js`); full game only | the house and its one lit window |
**Called but silent** (not in `oneShots`, by design): `splash, treasure, discover, harbour, cannon, hit, horn, gull, dolphin, whale, bottle, bump, knock, ending, whisper, stage_up, villagebell, fogbell, hourbell`. About 16 are called and silent today (guide). `[GAP]` AUDIO.md's "Quest and chapter cues (quieter)" paragraph still describes `discover` at half volume, but `discover` is not listed and is silent; that paragraph is stale. Honest assessment: a game with **no cannon, hit, splash or harbour sound** relies on visuals and screen shake for combat feedback; that is a deliberate minimalism, and it is the single biggest hole if the owner ever wants combat to feel physical.

### 2.7 The mixer and the Sound Studio (dev tools)
- **Mixer** (`src/mixer.js`; `?dev=1` then F8, or Pause > Dev tools > Sound mixer): a 0-200% slider for every cue, plus MASTER and MUSIC; **play** fires a one-shot; **solo** plays one loop alone; rows turn green with a bar when the game is playing that loop; **All to 0%** and **Reset all**; **Save volumes.json** downloads the file to drop into `public/audio/`. Groups: Overall, Stage 1, Tavern, Night, Night (second band), Night past the bright sea, Free Cays at night, Stage 2, Stage 3, The hut, Sea and weather loops, Effects.
- **Sound Studio** (`src/studio.js`; F9, dev only; IndexedDB `pocket-pirates-studio` for clips, localStorage `pocket-pirates-studio` for placements): load wav/ogg/mp3/flac, cut on a waveform, per-sound fades and gain, "Placements" linking a sound to situations (`title, sailing, harbour, yard, hut, cave, chart, log, talk, paused, fishing, combat (raider near), ending (demo end), day, twilight, night, rain, storm, fog, windy, land, open` plus a dread range) and how (music/ambience/effects bus, loop or once, hush amounts); "Test a situation" chips; Export `soundtrack.json` + trimmed WAVs to `public/audio/studio/`, then `python3 scripts/studio_ogg.py` (needs ffmpeg). It does not exist in the demo or the full playtest build.
- `scripts/studio_ogg.py`: WAV to OGG for studio exports.

### 2.8 Production pipeline
1. Composer writes dry stems in a DAW (FL Studio in the brief); WAV masters **stay with the composer** (RULES 27).
2. `tools/hoist/` holds HOIST (the VST3/AU plugin source) and `Tools/HoistLayers.cpp`, the offline renderer: `HoistLayers <stemdir> <outdir> <set>` runs each stem through HOIST with that set's TIDE/DREAD/MIX, cuts to a seamless loop of exactly the same length, writes 24-bit 44.1 kHz stereo WAV. Sets: `stage1` (s1_*), `night` (n1_*), `night2`, `nightdread` (nd_*), `freecays`, `stage2`, `stage3`, `stage4` (the hut), `tavern`, plus the game's own. Moved into this repository 2026-11-15; from Chaos_Grain only HOIST was taken.
3. Encode to OGG (quality about q4-q5) into `public/audio/`; adjust levels in `volumes.json` via the mixer to about -26 LUFS per stem.
4. `python3 scripts/single.py` inlines every file as base64 into the single-file games.
Folder budget: AUDIO says about 10 MB; actual 19 MB (see 0.4 #3), and the full single-file game is about 27 MB, the demo 20.7 MB.

### 2.9 Silent twins (RULES 28): the audio side of accessibility
A sound that carries story needs a visible twin; a player with the sound off must still notice. Existing twins are in the cue table above (belfry swing, belfry rock, lamp-flame duck, scene dim, house with one lit window, pennant that points the way, flashes). `[GAP]` There are no captions or subtitles for any voice-like sound (the blips are not speech), and no visual indicator for an off-screen raider's approach beyond the music layer and the screen (the battle layer is audio-only; the hull panel and cannons are the visual twin).

### 2.10 Audio open items and gaps
- `[UNVERIFIED / OPEN QUESTION]` Whether "The tune is kept" has its own composed melody yet: CANON 2026-11-18 says "its own tune comes later".
- `[UNVERIFIED / OPEN QUESTION]` The brief in AUDIO.md "Brief: sound for the redesigned world (not built)" lists a Slack current tone, a seam swell, a blue-lamp hum, a tower note and murmured numbers from sleepers; none is in `CUES`. Treat as not built.
- Stage 5 "Cosmic" is **nothing**, not a composed sub-bass piece; the SOUNDTRACK_BRIEF's five-stage sub-bass/Shepard-Risset idea was not built.

---

## 3. UI/UX

### 3.1 Principles (RULES 9-20, 22-24; STYLE 5)
1. **The HUD stays wordless**: time, place and the slip; gold only in Orders and where it is spent (the harbour, the shipyard, a ship alongside; owner 2026-12-02). A new gauge names itself once (`nameMeter`: a small gold tag for 7 s) and is then silent. No minimap: the chart (M) is the map (CANON 2026-11-12).
2. **The game never points** (RULES 11, T5): no dot, way line or chart course for a goal; the dot and the slip's third line follow only a mark the captain set (a pin or a pinned rumour). It never marks agreement either (RULES 23a).
3. **Nothing is a locked tab** (RULES 13): a section the story has not reached is not printed; a greyed button stays readable and answers a click with one line.
4. **The slip is always: what, where, which way, how long** (RULES 14); distances are plain units from Tama's pier, never minutes (RULES 15).
5. **Pixel-crisp**: every UI canvas is drawn small and shown `image-rendering: pixelated`; no gradients (Bayer dither between 3-4 colours), no blur, no rounded corners, no hairlines, no smooth easing on pixel things (use `steps(n)`); icons are pixel sprites (`pxi('name')`), never emoji or symbol glyphs (RULES 9).
6. **E works under way** (RULES 18): anything that needs the ship drops the anchor by itself (`HEAVE_KINDS`, `anchorTick`); never ask the player to stop by hand.
7. **Flavour on a quota** (RULES 9a): a remark nobody needs goes through `aside()` / `mate.aside()`: at most one every 45 s from anyone (`ASIDE_GAP`), with chance `talkative()` = 1 below dread 0.3, 0.6 below 0.5, 0.35 below 0.7, 0.15 below 0.85, 0 above. The silence is the point.
8. **At the Table no key acts** (RULES 20a): not E, Esc, number, Enter, Space, nor the pad; only the buttons, chosen by hand. The ending buttons stay pinned to the bottom edge.
9. **A letter is shown where it is taken** (RULES 19); **the log's bookmarks never move** and a click beside the book does not close it (RULES 20); **Mara's box never covers the ship or the water ahead of the bow** (RULES 17).

### 3.2 Typography
- **Two typefaces only** (RULES 22): **DotGothic16** (`public/fonts/dotgothic.woff2`) for all interface text and headings, on a 16 px grid (16, 32, 48); **Pirata One** (`pirataone.woff2`) for the title logo, harbour name banners, chart harbour labels, the Friday paper's masthead and the "LAND HO" name. Never bold or italic (`.txt` sets weight 700 as a fake-bold shadow, but body text is `font-weight: 500 !important` in key places). Bundled, open licence, no web fonts at run time; single-file builds inline them as base64.
- `--pxfont: "DotGothic16", "Courier New", monospace`. `jersey10.woff2` is on disk but **switched off, not deleted** (`UI_FONT = null`; `data-uifont="b"` CSS exists): Jersey 10 overlapped in the HUD and the log (CANON 2026-11-12, "DotGothic16 again for now"). Chart fonts: `FONTS = { disp: Pirata One 22/26 px, body: DotGothic16 16 px }`.
- Sizes: 16 px is the working size; title banner `#landho span` 48 px Pirata One with a 3 px `#5a1612` and 6 px `#1a0606` block shadow; paper headlines 24/34/48. Licence files (Pirata One, Jersey 10, DotGothic16: SIL OFL as recorded) are **not yet opened and checked** (RULES "Before shipping the demo"): `[UNVERIFIED / OPEN QUESTION]`.
- Colour tokens (`index.html` first `:root`): `--ink: #fff7d6` (cream text), `--gold: #ffd23a`, `--gold-dim: #c9a85c`, `--paper: #f4ead0`, `--paper-2: #ecdcb0`, `--ink-dark: #2a1608`, `--ink-brown: #2c1a0c`, `--horror: #ff70d0`, `--edge-navy: #120c1c`, `--shadow: #1a1230`, `--panel: rgba(18,14,40,.62)`. Use tokens, never the hex.
- Z layers: `--z-hit 2, hudtop 3, modal 4, scene 5, fade 6, panel 7, toast 8, notice 9, tool 12, onboard 29, ending 30, credits 31, awaken 40, dev 60`.

### 3.3 Panels, menus and icons
- `.panel`: an 8x8 dithered navy tile (`--pxpanel`, shown at 32 px), **no CSS border**; the frame is four hard 4 px box-shadows in `--pxedge` (notched pixel corners), a 4 px pixel drop shadow and 4 px inset highlight/shade. Horror panels set `--pxedge: #ff70d0`. `.menu`: same idea with a gold inner ring and dark outer ring; buttons are dithered tiles with stepped borders and a gold border on hover/focus.
- Tiles (`src/pixelui.js installPixelUI`): `--pxpanel` (`rgba(20,18,44,.86)` / `rgba(30,28,62,.86)`, dirt `rgba(8,6,18,.9)`), `--pxmenu` (`#1b1538`/`#241c4c`, dirt `#0e0a20`), `--pxbtn` (`#2c2160`/`#352870`, dirt `#1a1240`), cork `--pxcork` (`#66452a` family) and wood grain `--pxgrain` for the harbour board; sprites `--px-anchor/guest/eye/pin/seal/twine` (8x8, Mara's portrait is the anchor, shown at 4x).
- Icons: 7x7 or 8x8 grids in `ICONS` (HUD, `.ico.*`) and `GLYPHS` (inline `pxi`). HUD set: `coin sun moon dawn dusk cloud cloudn rain storm fog flag hull sail`; glyphs: `fish banana coconut mango pineapple papaya crate skull dolphin letter ribbon talk ball paint check open next star nostar pip nopip pause tleft tright shot target left right up down bed rod rudder spy crew lamp chain divebell boat`. A new icon goes in the same format; palette letters in `ICON_COLS`.
- Bars: hard fills with a 4 px stripe (`repeating-linear-gradient(90deg, transparent 0 8px, rgba(0,0,0,.25) 8px 12px)`), 8 px high, stepped dark border.
- **Feedback stays on the pixel grid** (G1): a hit is a hard red frame (`#hit.on` 8/16/24 px stepped inset shadows `#c8402a`, 140 ms, world holds 60-80 ms); gold counts in hard steps; nothing made of pixels is eased or scaled; toasts leave in three steps.
- **Locked interface** (`gates.js`): a sign, button or log tab the story has not reached is grey, dark, half transparent (`.locked`), no hover; a newly opened one pulses teal (`.fresh`); the one the current quest needs pulses gold (`.next` / `.hl`).

### 3.4 Screen flow

```mermaid
stateDiagram-v2
  [*] --> Title: load (unless ?autostart or ?notitle)
  Title --> Fade: Set sail
  Title --> NewVoyage: New voyage (press twice, 4 s window)
  NewVoyage --> Title: erase save, reload
  Title --> ClosedVoyage: story.over (full game)
  Fade --> Intro: first time (9 s cinematic, any key skips)
  Fade --> Sailing: continued voyage
  Intro --> Sailing
  Sailing --> Harbour: E at a pier
  Harbour --> Sailing: Set sail
  Harbour --> Shipyard: Open (market > Shipyard)
  Shipyard --> Harbour
  Sailing --> Log: M / J / pad Y
  Log --> Sailing: M / Esc / Close
  Sailing --> Pause: Esc / P / blur / Start
  Pause --> Settings
  Settings --> Sound
  Settings --> Display
  Settings --> Controls
  Settings --> Keys
  Pause --> DevTools: dev only
  Pause --> Title: Save and exit to title
  Sailing --> Card: encounter or cave
  Sailing --> Hut: first throw (die)
  Sailing --> Table: arriving at the Table by the Water
  Table --> Ending: a chosen option (buttons only)
  Ending --> Sailing: Keep sailing (Good Dreams, tune, etc.)
  Ending --> Credits: End the voyage
  Credits --> Title
```
Closed voyages (She Rises, the Unseen Throw, Your Seat set `state.story.over`): the title then offers only "Begin again" and "Go back to the table" (`systems/endgame.js`). Modals set `rt.modal` (`'chart'`, `'harbour'`, `'pause'`, `'yard'`, `'card'`, `'cave'`, `'hut'`, `'pig'`, `'ship'`...); `dt` is 0 while a modal is open, `vdt` keeps visuals moving ashore and on the title.

### 3.5 HUD layout (sailing)
All elements are in `#hud` (`position: fixed; inset: 0; pointer-events: none`), 16 px type with a 1-2 px shadow outline; `H` hides the whole HUD; `?hud=0` starts hidden.

```
+--------------------------------------------------------------------------------+
| [sun] 08:00 Sun        (top centre: pause button, touch only)     .--------.   |
| [ Place line  ]                                          wind ring |  N     | |
| [ SLIP: what  ]                                          144x144   |   \    | |
| [  where      ]                                          (36x36 px |  (^)   | |
| [  which way  ]                                           x4)      '--------' |
|    (tracker, hidden with Q)                              [sail ####------]    |
|                                                           [hull ###### 87 ]   |
|                                                           [ball 8 ] [reload]  |
|                         (toasts, centre, top 14%)         [oil #####-]        |
|                          LAND HO / CHAPTER (22-32% down)                      |
|                                                                                |
|                                                                                |
|   .------------------------.                                                   |
|   | Mara  "line, typed..." |    (E) prompt, centre, 84 px up                   |
|   '------------------------'                         [saved-ship cue 120x52]   |
|   [help keys, bottom left, fades]                                              |
+--------------------------------------------------------------------------------+
```
| Id | Element (DOM id) | Position and look | Source of truth |
|---|---|---|---|
| `ui_clock` | `#clock`: weather/sun icon, `HH:MM`, weekday (3 letters, always shown) | top-left panel; icon storm/rain/fog/cloud (day or night)/dawn/dusk/sun/moon | `ui/hud.js`, `index.html:919` |
| `ui_placeline` | `#placeline` | panel, 6 px left border; the sea's or island's name | |
| `ui_slip_tracker` | `#tracker` | max-width 280, hidden with Q; rows `main` (gold), `where` (paper), `way` (`#b9b6e0`); flashes gold 8 times on a new order; `.tag` red | `ui/hud.js slipInfo, etaText` |
| `ui_wind_ring` | `#compass` `.windbox` (canvas 36x36 shown 144) | right 8, top 6; a thick gold arc where the ship sails fast, cream slower, a dark-red wedge into the wind; arrow = wind, triangle = bow, N tick; pings orange when a new order lands | `windmeters.js`, `index.html:30` |
| `ui_sailbar` | `#sailbar` | right 12, top 176, width 124; gold fill; blinks orange when straining, red when torn | `index.html:32` |
| `ui_hull_panel` | `#combatbox` | right 12, top 244; hull bar + number, cannonball count, reload bar (`#8fe6ff`), lamp-oil bar (`#oilrow`: flame icon, amber bar, red and blinking below a quarter) | `index.html:534` |
| `ui_enemy_bar` | `#ebar` | a raider's hull while engaged | |
| `ui_mara_box` | `#mate` | below 900 px wide: bottom centre; above: bottom-left (left 12, bottom 96, width min(430, 34vw)) so it never sits across the bow; face 32 px, name, typewriter text with voice blips; `.glitch` and `.dark` variants | `index.html:545,862` |
| `ui_prompt` | `#prompt` | bottom centre, 84 px up (rises above Mara's box on narrow screens); gold progress bar for held actions | `index.html:38` |
| `ui_toasts` | `#toasts` | top 14%, width min(560, 90vw), at most 3 stacked, 5.2 s default; held while the diver, the Edge or the sail home run (`setToastHold`) | `ui/dom.js` |
| `ui_landho` | `#landho` | top 22% (32% overridden): small gold letter-spaced line, then the name in Pirata One 48 px; also CHAPTER cards; plays 4.5 s in 18 steps | `index.html:761` |
| `ui_qbanner` | `#qbanner` | "Orders kept" with reward and "NEW ORDERS" cards | `main.js questCue` |
| `ui_savecue` | `#saveship` | bottom right 120x52: a 20x11 pixel ship sailing over a dashed wave strip; "Voyage saved" | `main.js:380` |
| `ui_help` | `#help` | bottom-left key hint, fades; F1 shows all | `input.js:108` |
| `ui_dig` | `#digui` | top-down pixel beach canvas 200x168, corner-bracket cursor | `digging.js` |
| `ui_fish` | `#fishui` | ring minigame (strike bar with a zone and a mark), tinted by water | `fishing.js` |
Hit frame `#hit`, scene fades `#fade`, intro letterbox `#introbars`, `#introskip` ("any key to skip"), debug line `#debug`, the dev abyss tag `#abyssTag`.

### 3.6 The log (the captain's book) (`ui_logbook`, `src/logbook.js`, `#chart.modal`)
A battered pixel tome: dithered scratched stained leather, brass corners, foxed pages, torn transparent edges, stack of hard pixel shadows; bookmarks are cloth ribbons with frayed ends on the right and pale paper slips on the top edge (`#efe6cf`, ink text, folded corner, open tab pulled out flat and whiter); page text gets the `#roughpx` filter. The book hangs from one top edge on every tab; the wide chart page shifts the row in so a tab is always where it was.
| Bookmark | Id | Holds |
|---|---|---|
| Chart (1) | `ui_log_chart` | the inked portolan on vellum (`chartstyles.js`, `chart.js`): painted means sailed, bare vellum elsewhere, rhumb lines from the compass rose, ink sprites (anchor, cross, query, flag, pin, crate, tree, palm, hill, peak, house, spire, root, light, fleur), pencil means noticed, a slate-ink fog wall where the ship is not fitted; pins; a hover card; harbours labelled in Pirata One. Palette (`TH.a`): paper `[231,213,168]`/`[221,201,152]`, sea wash `[150,190,176]`, rim `[98,146,146]`, ink `[52,32,18]`, soft `[120,92,60]`, red `[158,46,28]`, gold `[164,104,22]`, pencil `[58,58,122]`, fog wall `[70,82,96]`; chart rendered at half resolution and posterised with an ordered dither |
| Orders (2, key J) | `ui_log_orders` | the slip first (cream-gold paper, red edge, "Show on chart"), goals, errands, rumours, gold, standing, crew |
| Ship's book (3) | `ui_log_book` | dateline ("Sunday - day 14", faint, centred), journal, the catch book (one 72x36 pixel portrait per fish; heard-of fish are a brown shadow, unknown a faint shadow), the ship, standing, crew and stores, seen at sea, the half-seen ghost ships; printed only once reached (`shut()`) |
| Sea chest (4) | `ui_log_chest` | keepsakes with a use, ship things, remnants; there from the first thing put in it; not printed before |
New pages become sections of one of the four bookmarks, never a fifth (RULES 12). Autosave: every 4 s (`rt.tNow - rt.lastSave > 4`) and on quest finish or docking, with the saved-ship cue.

### 3.7 Harbour (`ui_harbour_panel`, `ui/harbour.js`, `ui/harbourlayout.js`; layout "signposts on the pier")
No dark overlay: the camera rests on the village (a little left), the village keeps living, the clock stands still, the sailing HUD fades out. Banner (`.hbBanner`): the harbour name in Pirata One across the top, the day, and the last villager line in pale rose. Five wooden signposts along the bottom: **Board, Market, Tavern, Shipwright, Set sail** (keys 1-4, E; arrows step); a red number on a sign means something waits. Services can be narrowed per harbour (`NAMED.<id>.services`, RULES 24e) and open with the goals (CANON 2026-11-19 T3).

```
+------------------------------------------------------------------------------+
|  Haven's name (Pirata One)         Day 14, Sun                                |
|  "last villager line"                                                         |
|                                                                               |
|   (village, alive)              +-----------------------------------------+   |
|                                 | Harbourmaster's board       Gold: 214   |   |
|   messages stack here,          | [Hand in] [Work] [Word] [Info]  (Tab)   |   |
|   under the name                | +-pinned note---------------+ [Hand in] |   |
|                                 | | icon  short title   +12g  |           |   |
|                                 | +---------------------------+           |   |
|                                 |  (about 5 cards a page, pager row)      |   |
|                                 | detail strip: full text of the card     |   |
|                                 | quiet line: the week and the quay       |   |
|                                 +-----------------------------------------+   |
|   [Board] [Market] [Tavern] [Shipwright] [Set sail]    (signposts)            |
+------------------------------------------------------------------------------+
```
- **The panel never scrolls** (2026-12-02): as tall as its content, from under the banner (top 104 px) to above the bottom posts, `overflow: hidden`; sub-tabs `hand` Hand in (groups FINISH HERE, A LETTER, THE HARBOUR), `work` Work, `word` Word (RUMOURS, LOCAL CHART, ON THE PIER), `info` Info; a tab with nothing is not printed, with one left the row goes; paged at `PAGE_CARDS = 5` by a pager row, never a scrollbar; what a card shortens keeps its full text in the strip and a tooltip. CSS between `HB-LAYOUT START/END` in `index.html`.
- **Skin**: a pinned-notices board (owner picked D, then cork and twine, 2026-12-02): cork board in a wood frame (`#5a3a1e`, seams `#3a2412`), each job a paper note with a red pin or wax seal, gold kept for the board's own headers, purple stays on speech. CSS `HB-SKIN START/END`; `paintSkin` in `harbourlayout.js`.
- Market sections: SELL (with price note, market-day and festival notes), BUY (cannonballs, chain shot), stores, SAILCLOTH, LAMP OIL, the Friday paper (`newspaper.js`: newsprint cream, 4 px grain, Pirata One masthead, drop cap, yellows and stains with dread), SHIPYARD (opens the turntable).
- Villager lines use a Mara-style box with a 16x16 portrait (64 px).

### 3.8 Pause, settings and title
| Screen | Id | Content |
|---|---|---|
| Title | `ui_title` | `#title`: logo canvas (`drawTitleLogo`: "Hoist" in Pirata One, bone white `#f4ead0`-`#b8a47c` dithered, dried-blood block shadow `#5a1612`/`#1a0606`) over the live scene (the Gull alone at sea at a random hour); menu `Set sail`, `New voyage` (shown only with a save; "Really? Press again" within 4 s), `Fullscreen`, `Threads (dev)`; red pennant pointer; blink "Enter to choose"; W/S/arrows move, Enter/Space/E choose |
| Pause | `ui_pause` | `Resume, Captain's log, Ask Mara for a hint, Settings, Dev tools (dev only), New voyage (erase save), Save and exit to title, Save and quit (hidden unless packaged)` |
| Settings | `ui_pause_settings` | `Sound and music, Display, Controls, Keys, Fullscreen` |
| Sound and music | | Sound on/off, Music on/off, three sliders (section 2.3) |
| Display | | `Ocean: <style>`, `Night view: <mode>`, `Lamp: <strength>`, `Shake`, `Rumble`, `Wobble`, `Flashes` |
| Controls | | key table (below) and a pad table |
| Keys | | one row per action ("Interact: E"), press a key to rebind (`input.js KEY_ACTIONS`, `settings.keys`), Reset all keys |
| Dev tools | | Full-dread effects (test), Sound mixer (F8), Sound studio (F9) |
| Shipyard | `ui_shipyard` | turntable (`#yardmodal`); tabs Hull, Sails, Colour, Shape, Figurehead (`GROUPS`); swatches with price or "Locked: <requirement>"; `Wear it / Buy Ng`, `Back`; found-only items appear once in the sea chest; drag to turn |
| Other modals | `ui_card`, `ui_dive`, `ui_cave`, `ui_hut_die`, `ui_tavern_dice`, `ui_ship_trade`, `ui_ending`, `ui_credits`, `ui_demoend` | encounter cards (1/2 to choose, "Sail on [E]"), the dive and cave painted scenes 320x180, the hut's die (canvas 72x72 shown 216; Space throws), the tavern pig game, hailing a ship, ending card (`#ending`, a painted PNG, one short line, buttons `Keep sailing` / `End the voyage`), credits roll (`#credits`, placeholder text), the demo's "TO BE CONTINUED" |
Dice: yellowed bone d20 with a dark red 1; the check die starts pale bone and darkens in four steps to stained bone with a blood-dark 1: same numbers, same texture, "never a new colour, only age". The die is twenty-sided in every painted picture (CANON 2026-11-19).

### 3.9 Input map
| Action | Keyboard (default code) | Pad | Touch |
|---|---|---|---|
| Steer | A / D, arrows (`steerL`, `steerR`) | left stick (analogue) | `#tL`, `#tR` |
| Sails out / reef | W / S, up/down (`sailUp`, `sailDown`); with oars: row forward/back | left stick up/down | `#tU`, `#tD` |
| Oars | G | LT | `#tG` |
| Interact (E; works under way) | E | A | `#tE` |
| Fish | C | X | `#tC` |
| Strike, fire, go on | Space | RT | `#tX` (ball) |
| Chain/round shot | B | | `#tB` |
| Captain's log / Orders | M / J | Y | `#tM` |
| Tracker / follow next | Q / T | View tap | |
| Ask Mara | Y | View hold | |
| Hide HUD | H | | |
| Look left / right / ahead | Z / X / V | LB / RB | pinch / drag |
| Tilt | R / F, mouse drag | | one-finger drag |
| Zoom | wheel, `-` / `=` | right stick up/down | two-finger pinch |
| Lamp | L | left-stick press | |
| Pause | Esc, P | Start | `#tP` |
| Help | F1 | | |
| Dev (dev builds only) | 1-4 time of day, `[ ]`, `,` `.` quest, F6 weather, F7 finish quest, F8 mixer, F9 studio, backtick debug, 0 stop test | | |
Rebindable actions (`KEY_ACTIONS`, 22): steerL, steerR, sailUp, sailDown, interact, fish, strike, oars, lamp, log, orders, tracker, follow, hint, hud, camL, camR, camReset, tiltDown, tiltUp, zoomIn, zoomOut. Reserved (cannot be bound): Escape, P, Enter, Tab, arrows, digits, numpad digits, F-keys, Backquote, comma, period, brackets, modifier keys. Pad in a screen: sticks and d-pad move a focus between buttons (the existing gold ring, no new look), A presses, B backs out, LB/RB change tab, Start pauses; rumble exists and starts off with reduced motion.

### 3.10 Accessibility: what exists, what does not
Exists:
- **Comfort settings** (G4, `settings.comfort`): Shake (camera shake, tremor, roll), Wobble (picture wobble and colour split), Flashes (lightning, the hut's bad-throw burst, the hit frame becomes one faint ring), Rumble; all four **default off when the OS asks for reduced motion** (`prefers-reduced-motion`).
- **Full key rebinding**, gamepad support with menu focus, touch controls, two-finger zoom, wheel and key zoom.
- **Independent volume** for music, ambience and effects; mute; silent twins for story sounds (section 2.9).
- Night view and lamp strength options (a player can make nights brighter: "Bright moon", "Beacon"); night is never pitch black by moonlight (owner 2026-12-02).
- A 16 px minimum type grid on desktop, large pixel icons, high-contrast cream-on-navy panels with text shadows; locked controls stay readable.
- Pause on window blur.
Gaps (honest assessment, none are in docs as planned work) `[GAP]`:
- No text-size or UI-scale setting (desktop `zoom` applies only to mobile and 2400x1300+ screens, `index.html:903`); text under 14 px on narrow screens (10 px bookmark labels at under 760 px).
- No colour-blind mode; several cues rely on gold vs red (hull, sail strain) with some redundancy (blinking). The chart separates states by ink and pencil but no colour-blind audit exists.
- No captions or visual indicator for sounds beyond the silent twins; no screen-reader semantics (one `aria-hidden` SVG; no ARIA roles or labels on the book, panels or buttons); focus is a gold ring but tab order is not audited.
- No hold-to-toggle alternatives for held inputs (reel with Space, held E bars); no auto-sail or one-switch mode.
- The wobble, dither and snap are intrinsic to the look and cannot be turned off except wobble (snap and dither stay). Fog and dim nights are readable only via the night-view setting.
- Difficulty is not adjustable; Mara's hint (Y) is the only help.

### 3.11 Mobile build (`pocket-pirates-mobile.html`, `python3 scripts/single.py mobile`)
The full game for phones (owner 2026-11-27): `window.__BUILD='full'; window.__MOBILE=true`. `main.js:816` adds `body.mobile` when `__MOBILE` or `(pointer: coarse)`.
- **Landscape only**: portrait shows `#turnPhone` ("Turn your phone sideways", a rotated rectangle glyph) over everything (`z-index: var(--z-awaken)`).
- **Touch pad always on** (`#touch`, bottom 40% of the screen, 64 px buttons, 56 px under 520 px height): left cluster `#tL #tR` (steer) at the left, `#tU #tD` (sails) at the right, plus E, C (rod), X (ball = strike/fire) in the bottom row, and extra buttons for the log `#tM`, oars `#tG` and shot `#tB`; a pause button `#tP` top centre.
- **Pinch to zoom**, one-finger drag orbits and tilts (as the mouse).
- **A smaller HUD**: under 520 px height `body.mobile #hud { zoom: 0.72 }`, modals `zoom: 0.78`; `#help` hidden on coarse pointers; Mara drops the key letters from her lines.
- URL flags are ignored in the full and mobile builds (`PLAYTEST`), so there are no test tools on the phone.
- Viewport meta `maximum-scale=1, user-scalable=no, viewport-fit=cover`, `theme-color #0b0820`, `mobile-web-app-capable`.
- `[UNVERIFIED / OPEN QUESTION]` Performance on real phones: the render target is small (scale >= 2 gives at most about 320x180 to 480x270), but the whole game is one 27 MB HTML file and no mobile frame-rate figure exists in code or docs.

---

## 4. Technical architecture

### 4.1 Layer map (imports point down only; `docs/ARCHITECTURE.md`, guide section 2)
```mermaid
flowchart TD
  HTML[index.html: DOM, 141 KB CSS layered by override] --> MAIN
  MAIN["src/main.js (about 1,700 lines, 147 KB): boot, G registry, frame(), hut and Table glue, window.__game"]
  MAIN --> UI["Screens src/ui/*.js: hud, camera, title, pause, harbour, harbourlayout, shiptrade, shipyard, encounters, devstudio, dom"]
  MAIN --> SYS["Systems src/systems/*.js (48 files): interact, storybeats, lullaby, edge, regionlook, calendar, moon, foghaven, danger, trade, patrons, charter, endgame, later..."]
  MAIN --> FEAT["Feature modules src/*.js (about 95 files): world, ship, ocean, sky, weather, audio, layers, logbook, objectives, jobs, clues, threads, fishing, chart..."]
  UI --> CORE
  SYS --> CORE
  FEAT --> CORE
  CORE["Core src/core: config (URL flags, storage), state (the saved voyage), runtime (rt and G), engine (renderer, PostFX, scene, camera, ocean, sky)"]
  CORE --> PSX["psx.js, palette.js, textures.js, builder.js, util.js"]
  PSX --> THREE[three 0.186]
```
Hard contracts (guide section 2): never import `main.js`; never import one `ui/` module from another (go through `G`); `main.js` does not grow (a new system is a new file plus a row in `docs/AREAS.md` and `DESIGN.md`); goals by id, never by number; the demo is a different game (gate the system, not just dread); `world.nearest()` has a side effect (`world.lastEdge`), do not reorder callers; old saves load; story delays use `after()` not `setTimeout`; text reaches the story file (`story_export.py`); trials go behind a URL flag and losers are deleted; shared files are edited in small local pieces. Known cycle: `world.js -> harbourlife.js -> jobs.js -> world.js` (works, functions at call time). Nothing imports `main.js`; there is **no event bus** (no store library, no class-for-everything).

### 4.2 Module map by area (`docs/AREAS.md`)
| Area | Owns (code) |
|---|---|
| Design (look and feel) | `psx.js, textures.js, palette.js, builder.js, pixelui.js, ocean.js, seawater.js, sealife.js, sky.js, daynight.js, weather.js, windfx.js, world.js, isleforms.js, villagestyles.js, housefamilies.js, flora.js, ship.js, customize.js, title.js, solids.js, faces.js, cavescene.js, landmarks.js, namedisles.js, wake.js, chart.js, chartstyles.js, regiondecor.js, fishart.js, fogbank.js, windmeters.js, gear.js, islandships.js, endcards.js (+ shared with gameplay), systems/regionlook.js, ui/camera.js, ui/title.js, ui/pause.js (sound rows: audio), ui/shipyard.js, ui/harbourlayout.js, ui/hud.js` |
| Gameplay (systems and story) | `main.js, objectives.js, jobs.js, passengers.js, companion.js, combat.js, traffic.js, fishing.js, fruit.js, upgrades.js, tabletop.js, dice3d.js, hut.js, gates.js, threads.js, thread_mods.js, threadscenes.js, marks.js, caves.js, lore.js, greetings.js, logbook.js, sectors.js, seafeatures.js, fauna.js, abyss.js, places.js, seaplay.js, glimpse.js, gamepad.js, oil.js, secrets.js, digging.js, harbourlife.js, newspaper.js, localgames.js, ui/harbour.js, ui/shiptrade.js, ui/encounters.js` and most of `systems/*` |
| Audio | `audio.js, layers.js, sfx.js, synth.js, mixer.js, studio.js, public/audio/, volumes.json, tools/hoist/`; with gameplay: `systems/lullaby.js` (music placement), `noonbell.js` (the sound) |
| Shared core | `core/config.js, state.js, runtime.js, engine.js, ui/dom.js, systems/calendar.js, systems/storyflags.js` |
Specialist agents live in `.claude/agents/` (`design`, `gameplay`, `audio`); the main session coordinates cross-area tasks; brief each specialist with only its slice.

### 4.3 Boot order
Import order: `core/config` (URL flags, saved voyage), `core/state` (which also runs `installPixelUI()` and the old-save migrations), `core/engine` (renderer, `initMaterials()`, `PostFX`, scene, camera, ocean, sky), `core/runtime`, then `main.js` body. Code that used to run at load time in `main.js` now lives in `initX()` functions of `ui/` modules (`initTitle1/2`, `initPause1/2`, `initHarbour`, `initCamera1/2`...) which `main.js` calls at their original place. Audio is created on the first user gesture (`G.audio.start()` after a click/key; the title also starts it). The boot ends `if (autostart || rt.newVoyage) begin(); else startTitle();` (`main.js:1701`).

### 4.4 The frame (`frame()` in `main.js`)
Variable timestep, `rawDt = min(0.05, delta)`: below 20 fps the game runs in slow motion (this is why headless is about a tenth speed). `dt` is 0 whenever a modal is open or the intro runs; `vdt` keeps visuals moving ashore and on the title.
```mermaid
flowchart TD
  A[1 clock, day rollover, wind, buffs, sector change, glimpse] --> B[2 input, ship.update]
  B --> C[3 story ticks: stormAndCalm tabletopTick seaGate clueTick seamTick tackTick seaTick oilTick sailTick fogLost]
  C --> D[4 rt.tg = getInteract, anchorTick oarTick, edgeTick lostTick lullabyTick - full game only]
  D --> E[5 collision: solids then world.collide]
  E --> F["6 dread and the stage chain: felt, lullDread, homeShift, eased 0.4 per s into rt.dread; sampleStage, regionLook, applyTimeOfDay, weather, homeLook, lantern, fog wall, bank, abyss"]
  F --> G[7 world streaming, ship placement, secrets, wake, fishing, combat, objectives, fauna, threads, traffic, danger, sea features]
  G --> H[8 shader uniforms U, sky, ocean.update]
  H --> I[9 camera: updateCamera]
  I --> J[10 land ho, discovery, prompt from rt.tg, dig]
  J --> K[11 HUD and audio.update]
  K --> L[12 autosave every 4 s]
  L --> M[13 PostFX render]
```
- **Dread: one value, one chain.** Source `strataDread(distance from Tama)` (`palette.js`); `felt()` (`main.js:828`) = `dist + (dreadWithPeak - dist) * atSea + nightK + namedDread`, where `dreadWithPeak = max(dist, 0.85 * peakDread)` holds at sea and lets go inside Home Sound (`HOME_R = 450` to `HOME_OUT = 600`, owner 2026-11-23), `nightK = 0.05 * night` from the Trade Belt out; target = `rt.forced ?? unseenDread(guitarDread(lullDread(clamp(felt() + homeShift(dreamShift(), dist)))))`, eased at `0.4/s` (1.2/s when forced). **A new dread modifier composes at that one target line** (pure function of the target plus an eased `rt` value); never write `rt.dread` from anywhere else. Dread follows where you are, never when. Zero in the demo.
- **Per-frame allocations**: no `new THREE.Color` or `Vector3` inside a tick (R6); use module-level scratch (`C_FOGWALL`, `_tc`); HUD writes go through `setText` / `setWidth` (touch the DOM only on change).
- **Patterns to copy**: a per-frame system = `systems/lostsailors.js` (`xTick({dt, dread, ship, world, quiet})`, called `if (live && dt > 0 && window.__BUILD !== 'demo')`); a delayed line `after(2.5, fn)` (`systems/later.js`, game seconds, never in a menu, waits out `eventQuiet()`); a once-only beat = `systems/edge.js` (`if (state.story.x) return; ...; state.story.x = state.dayN`); a clue = a row in `CLUES` (`clues.js`, id `CL-<region letter><n>-a`, seen with `G.seeClue`); a region rule = a pure function in `regions.js`; a Mara line = `REMARKS` / `MUSINGS` in `objectives.js` once via `state.hints[key]`; a fish = a `FISH` row (`fishing.js`) plus portrait (`fishart.js`); a sound = `CUES.oneShots` + `docs/AUDIO.md`; a chart mark = `chartstyles.js`; a screen = `ui/<name>.js` with `init<Name>()`; a state prop on an island = `extra.states` in `world.js`.

### 4.5 Shared data: the three kinds
| | Where | Lifetime | Rule |
|---|---|---|---|
| `state` | `src/core/state.js` | saved (`pocket-pirates-save-v1`) | mutate fields, never replace the object; a new saved field gets a safe default in `state.js` **and** a line in `saveData()` (`main.js:369`) |
| `state.story` | inside `state` | saved | a free bag of about 90 keys; containers get their empty shape in `STORY_SHAPE`; a plain absent flag means "not yet"; never rename a key without a migration; growing lists get a limit in `KEEP` |
| `rt` | `src/core/runtime.js` (an empty object filled at boot) | this run | `rt.dread, rt.modal, rt.tNow, rt.zoom, rt.pitch, rt.forced, rt.started, rt.titleScene, rt.introT, rt.harbourIsl, rt.hbTab, rt.camOverride...`; initialise where the system boots |
| `G` | `src/core/runtime.js` | this run | getters `main.js` lends modules (`G.ship, G.world, G.audio, G.toast, G.openModal, G.closeModal, G.objectives, G.weather, G.abyss, ...`) in the `// G-REGISTRY START ... END` block; read `G.x` only inside functions, never at import time |

### 4.6 Save format and persisted keys
Storage keys (all `localStorage` unless noted):
| Key | Holds | Source |
|---|---|---|
| `pocket-pirates-save-v1` (`SAVE_KEY`/`REAL_SAVE_KEY`) | the voyage, JSON (below) | `core/config.js`, `main.js saveNow` |
| `pocket-pirates-dev-live` | the Dev Studio sandbox voyage (dev builds, with `sessionStorage hoist-dev-sandbox`) | `core/config.js` |
| `pocket-pirates-settings-v1` | `settings`: `muted, musicOff, vol {music, amb, sfx}, hud, tracker, abyss {}, comfort {shake, wobble, flash, rumble}, keys {}, ocean2, nightMode2, lamp2` | `core/config.js` |
| `pocket-pirates-table-v1` | a copy of the voyage as it was on arriving at the Table (so a closed ending can be gone back to) | `systems/endgame.js` |
| `pocket-pirates-threads-v1` | dev thread choice `{ mode: seeded|chosen|none, ids }` | `core/config.js` |
| `hoist.threadsSeen` | counts of threads this browser has woken (so a new game leans to ones not yet had; `threads.js pickForSave`, 3 of 7) | `threads.js` |
| `pocket-pirates-mixer` | dev mixer volume overrides | `audio.js`, `mixer.js` |
| `pocket-pirates-studio` + IndexedDB `pocket-pirates-studio` | Sound Studio placements and clips | `studio.js` |
| `hoist-devmin` | dev bar folded | `main.js:788` |
| `sessionStorage hoist-new`, `hoist-fs` | "new voyage was just started", "was fullscreen" across the reload | `ui/title.js`, `main.js:1691` |
**Save payload** (`saveData()`, written by `saveNow()` every 4 s and on quest finish or docking; skipped when `?fresh` (outside the sandbox), `session.noSave`, or `PINNED` = any of `seed, x, z, time` in the URL): `seed, gold, dug[], discovered{}, loot[], upgrades{sails, rudder, lantern, spyglass, crew, hull, cannons, bell, boat}, collected[], notes[], board{pos, ties, note, guess}, halves, frags, rumoured, rep, job, serial, sectorsSeen, jobHistory, buffs{speed, dig}, stats{dolphins, whales, fruitPicked, dist, harbours, deliveries, fish, wrecks, bottles, sunk, hails, solved, treasures, cosmetics}, quests[], fruit, harvest, dayN, greet{day}, charts, hp (default 100), ammo (8), oil (100), sailsTorn, patchKits (1), custom{hull, sail, flag, flagshape, figure}, owned[], riddles, attempts, catch[], fishLog, fishHeard, fishAsk, hut{rolls[{n, day, last?}], wins, fails, lastDay, visits}, passenger, story{...}, crew[] (max 2 hands), cardsSeen[], haggle, tracked, life, goals{i, side, started, v}, hints, time (default 0.33), windT, pos{x, z, h}`. `dug`, `collected`, `owned` are `Set`s in memory, arrays on disk. `trimState()` keeps `notes` to 400, `loot` 120, `jobHistory` 60, `catch` 200 and drops day-keyed hints older than yesterday.
`state.story` containers (`STORY_SHAPE`): `seen{}` (the clue ledger: clue id to day), `lm{}`, `secrets{}`, `marks{}`, `keeps[]`, `lost{}`, `relit{}`, `lanes{}`, `lh{}`, `caves{}`, `pets{}`, `placeSet{}`, `tp{}`, `uiSeen{}`, `pins[]`, `notyet{}`, `chest[]`, `tales{}`, `drownedKept[]`, `rhythm{}`, `supper{}`, `gearAt{}`, `named{}`, `ghosts{}`; plain flags seen in code include `peakDread, hutMusicDone, hutKnown, edge, over, threads, lmMoved, shot, chain, perrinNote, demoEnd, lampLights, deeds`. `[UNVERIFIED]` complete list of the roughly 90 keys; `grep -rn "state.story\." src` is the authority.
**Migrations** (`core/state.js`): `state.goals.v` is 3 (v2: goal list without "A bed for the night"; v3: saves from before Odd jobs, Salvage rights and the raider became optional side goals); `state.story.lmMoved` re-homes five clue places moved to their own region's water (D3, 2026-11-18) and drops errands to harbours that are gone. The goal list is 21 goals (0 sail ... 15 hut, 16-20 `perrin_*`), the save stores the index `state.goals.i`; moving a goal needs a migration (RULES 30). **Test any state change against a save made before it** (RULES 31).
The world is **one map per seed; the seed is 1337** unless `?seed=` (the seed is saved). `[GAP]` There is no save versioning on the top-level payload (only `goals.v`), no save export/import button, no cloud sync, and one slot only. Honest trade-off: the free `story` bag makes feature work cheap but means a save can only be validated by running the game.

### 4.7 URL flags (`?name=value`)
`params` is `new URLSearchParams(PLAYTEST ? '' : location.search)`: **in the full (playtest) and mobile builds every flag is ignored**. Some modules read `location.search` directly and guard with `window.__BUILD !== 'full'`.
| Flag | Effect | Source | Notes |
|---|---|---|---|
| `autostart=1` | skip the title and the intro, begin at once (also lets the ship update while "not live") | `ui/title.js`, `main.js:1305,1701` | tests |
| `notitle` | skip the title | `ui/title.js` | |
| `fresh=1` | ignore the stored save and never write it | `core/config.js`, `main.js:370` | |
| `seed=N` | another world (default 1337); stored voyage not written | `core/state.js` | `PINNED` |
| `x=`, `z=`, `h=` | start position and heading | `core/state.js` | `x`/`z` are `PINNED` |
| `time=0..1` | start clock (0.5 noon, 0.25 sunrise, 0.75 sunset) | `core/state.js` | `PINNED` |
| `dread=0..1` | force dread (never in the demo) | `main.js:633` | |
| `shot=1` | screenshot mode: `preserveDrawingBuffer`, camera roll, dread set immediately, no blur-pause | `core/engine.js`, `main.js` | |
| `nomate=1` | no Mara, no intro, no objectives start | `main.js`, `ui/title.js`, `systems/storybeats.js` | |
| `hud=0` | HUD starts hidden | `ui/dom.js` | |
| `zoom=`, `pitch=` | camera distance (24) and tilt (0.72) | `ui/camera.js` | |
| `intro=1` | force the opening cinematic | `ui/title.js` | |
| `title=<id>` | pick a title scene: `morning, day, dawn, dusk, night, rain` | `ui/title.js` | |
| `dev=1` | dev tools: dev bar, test keys, mixer F8, studio F9, Dev Studio, threads chooser; never in the demo; the dev build has them without the flag | `core/config.js` | |
| `musicpace=N` | stage-1 layers move N times faster (needs `dev`) | `main.js:235` | |
| `threads=` | which dark threads are awake | `main.js:280` | |
| `lowwater=1` | force a low-water night | `systems/calendar.js:14` | not in `full` |
| `foghaven=abandoned|flicker|stirring|bustling|forsaken` | Haven Hesk's state | `systems/foghaven.js` | not in `full` |
| `houses=chattel|gable|bermuda|stilt|classical` | force one house family | `world.js:401` | not in `full` |
| `isles=0` | the old islands (no island looks) | `isleforms.js` | |
| `sea=0|debug` | old sea / feature debug colours | `seawater.js` | |
| `ocean=0..5` | force an ocean style | `ui/pause.js` | |
| `nightview=0..3`, `lamp=0..3` | night view and lamp strength | `ui/pause.js` | |
| `sky=0..4`, `rich=0..9`, `day=0`, `daymood=0..3` | night sky mood and richness; old day; day mood | `sky.js` | |
| `haze=0` | switch base haze off | `psx.js` | |
| `eclipse=lunar|lunarnear|solar|solarnear`, `greenflash` | force an eclipse / the green flash | `systems/moon.js` | not in `full` |
| `unseen=N` | shorten the Unseen Throw's wait | `systems/endgame.js` | |
| `landing=1` | trial: a low throw lands on one harbour (L2) | `systems/landing.js` | demo off |
| `econ=1` | the economy meter on the debug line | `systems/econ.js` | demo and full off |
| `cardlayout=` | tabletop card layout (`stack` default) | `tabletop.js:169` | |
`window.__BUILD` (set only by `scripts/single.py`): undefined = the full game with dev allowed (dev server or plain `vite build`); `'demo'`; `'dev'`; `'full'` (playtest/mobile); `window.__SILENT` = no sound; `window.__AUDIO`, `window.__VOLUMES` carry the inlined sounds and mix; `window.__MOBILE`. `DEMO = __BUILD === 'demo'`; `DEV = !DEMO && (?dev or __BUILD==='dev')`; `PLAYTEST = __BUILD === 'full'`.
**Test hook `window.__game`** (`main.js:1610`): `state, ship, teleport, world, audio, weather, fauna, objectives, life, openHarbour(id, tab), renderHarbour, openCard, openTable, edge, setDread(v), dread, setTime(t), setCam(p, z), setOverride, clipSea, setAshoreCam, fogHaven, charter, flora(x, z), regionWeights, lowWater, spawnCrew (dev)...`.

### 4.8 Build targets
| Target | Command | Output | Notes |
|---|---|---|---|
| Dev server | `npx vite --port 5173 --host 127.0.0.1` | HMR; restart after editing a file a running page loaded | `vite.config.js`: `base: './'`, `target es2020`, chunk warning limit 900 KB |
| Production bundle | `npx vite build` (`npm run build`) | `dist/` (about 1.4 MB bundle; `public/` fonts and audio copied) | `npm run preview` serves it |
| Single-file demo | `npx vite build && python3 scripts/single.py` -> `pocket-pirates-demo.html` | 20.7 MB, `__BUILD='demo'`, sound on without dread-stage cues (`DEMO_SKIP`), no mixer/tools | no longer tested (2026-11-28) |
| Silent demo | `pocket-pirates-demo-silent.html` | 2.1 MB, `__SILENT`, no sound files, no synth | |
| Dev | `pocket-pirates-dev.html` | 27.3 MB, every sound and `volumes.json`, mixer F8, Studio F9, test tools | |
| Full (playtest) | `pocket-pirates-full.html`, `single.py full` | 27.3 MB, the whole game, no test tools, URL flags ignored | for playtesting |
| Mobile | `pocket-pirates-mobile.html`, `single.py mobile` | 27.3 MB, `__MOBILE`, landscape only, touch always on | section 3.11 |
| Standalone app | `cd electron && npm install && npm run pack:win|mac|linux` (`node pack.js <platform> [demo|dev]`) | `electron/out/HOIST-<platform>`; Electron 33.2.1, `@electron/packager` 18.3.6; copies a single-file HTML into `game/index.html`; window 1280x760, min 800x480, F11 fullscreen, `autoplay-policy: no-user-gesture-required`, sandboxed, links open in the browser | **built only when the owner asks** (RULES 38a); it currently packs the *demo* by default `[UNVERIFIED: whether the owner wants the full game in Electron]` |
Single-file builds are rebuilt only when asked (RULES 38); after a rebuild, open the demo once and check it starts, the fonts are in and nothing from RULES 29 leaks. Dependencies: `three ^0.186.1`; dev: `vite ^8.3.3`; scripts use `playwright` (Chromium at `/opt/pw-browsers/chromium`, swiftshader flags).

### 4.9 Performance budgets (what exists)
| Budget | Value | Where |
|---|---|---|
| Triangles / draw calls | per island, per place, on screen: section 1.5 | ART_SPEC 7, `art_checks.cjs` V15 |
| Frame rate | >= 30 fps in swiftshader at a place (A15); `rawDt` clamped to 0.05 (slow motion below 20 fps) | ART_SPEC, `main.js` |
| Internal resolution | about 270 lines (160x120 minimum); pixel ratio 1; no antialias | `psx.js` |
| World build | at most 2 islands per frame; load radius 4 cells, unload 6 | `world.js` |
| Audio | folder about 10 MB doc budget (actual 19 MB); master limiter; one `AudioContext` | AUDIO.md |
| Bundle | about 1.4 MB JS (guide); single-file 27 MB | |
| Memory, load time, CPU frame time, GC pauses, mobile fps, battery | `[GAP]` no numbers anywhere; per-frame allocation rule R6 is the only guard |
| Save size | `[UNVERIFIED]` no measurement; lists are trimmed by `KEEP` |

### 4.10 Naming and asset conventions
- Files: lower-case, one word (`regionlook.js`); ticks `xTick`; inits `initX`; uniforms `uCamel`; constant tables `UPPER_SNAKE` (`STRATA, CLUES, FISH, BARRIERS, LOOKS`). Code identifiers that must never reach player text: "the Lid" (S5), "sleeper", `eye` ids.
- Places: definite article and a plain noun (The Ribs, The Cup, The Name Wall) or a possessive (Wick's Rock, Teo's Sandbar). Harbours: short invented two-syllable names. Ships: birds and flowers (Merry Gull, Kestrel, Little Wren, Marigold). People: one short name, often "Old". Names stay unique (CANON 2026-11-13); check `docs/STORY_MASTER.txt` first.
- Clue ids `CL-<region letter><n>-a`, thread clues `CL-T-*`; line ids in the story file (`MAIN-xxxx`, `OBJ-`, `LORE-`, `GRT-`) are issued by `scripts/story_export.py`; a changed line gets a new id, the old one is retired (RULES 33).
- Audio cue names: lower-snake, stem prefixes `s1_` band, `n1_` night, `n2_` second night, `nd_` night past the bright sea, `s2_`, `s3_`, `s4_` hut, `tav_` tavern, `fc_` Free Cays; effect names plain (`ui`, `buy`). Files `public/audio/<cue>.ogg`.
- Goal ids are strings (`'tavern'`, `'perrin_*'`); region ids `home, crown, free, reef, lantern, drowned`; island ids are cell keys `"cx,cz"` (Tama is `"0,-1"`); harbours and named places keyed in `namedisles.js` `NAMED`.
- Commits: end with the attribution lines; docs updated in the same commit (RULES 41); `PROGRESS.md` entry per landed change; decisions to `CANON.md` with their date; new rules to `RULES.md`.
- Code style hazard: many lines are several hundred characters with trailing `//` comments; **never put code after a `//` on the same line** (caused three bugs, task R1).

### 4.11 Testing
| Check | Command | What it does | Cost |
|---|---|---|---|
| Smoke | `npm run smoke` (`scripts/smoke.cjs`) | starts its own Vite server, boots the full game headless (viewport 640x360), fails on any console error or page error, sails 60 game seconds, opens and closes the log, runs `clueLint`, goes ashore on a landmark with no `VISITS` row (the R1 guard), checks story delays wait out the pause menu (R7); the demo only with `SMOKE_DEMO=1` | about 3-6 minutes; run before every commit that touches code |
| World | `node scripts/world_checks.cjs` | scripted playthrough of the strata walls (what holds the ship, what lets it through) | needs dev server, quiet machine, timing based |
| Art | `NODE_PATH=$(npm root -g) node scripts/art_checks.cjs [url]` | section 1.11 | dev server |
| Islands | `node scripts/isle_checks.cjs [url] [--blind DIR]` | crowding and budgets | dev server |
| Spacing | `node scripts/spacing_checks.cjs [url]` | four seeds | dev server |
| Widow chase | `node scripts/widow_chase.cjs [url] [secs]` | the Red Widow must out-pace the Gull (owner 2026-12-02): gap at end < gap at start and she never gives up | dev server |
| Story export | `python3 scripts/story_export.py [--warn]` | rebuilds `docs/STORY_MASTER.txt`, lints banned words (lid, eye, sleeper, Lady, "kept soft", "Mara is from"), warns on plural "eyes", number words and glyphs | after any player-facing text change |
| Clue lint | `clueLint` in `clues.js` (called by smoke) | | |
| Visual QA | `tools/visualqa/capture.cjs`, `sheet.py`; `docs/VISUAL_QA_2026-11-19.md` | | |
| End cards | `tools/endcards/paint.cjs`, `docs/proposals/endcards/make.cjs` | paints the six card PNGs from the game's models | |
Rules: only the **full game** is checked (owner 2026-11-28); **never run two headless browsers at once** (they starve each other and time out; run smoke alone or on a snapshot copy); headless runs at about a tenth of real speed, so wait on state and never judge feel, latency or sound; after a change: build, look at it in the headless browser, commit, push, and say what was verified and what was not (RULES 37). `[GAP]` There are no unit tests, no CI config in the repo, no automated determinism test of the seeded world beyond the spacing checks, no automated save-migration test, and no automated frame-rate or memory gate. The demo checklist (`docs/DEMO_CHECKLIST.md`) is manual.

### 4.12 Technical open questions and risks (honest assessment)
1. `main.js` is 1,700 lines / 147 KB and `index.html` 141 KB of CSS layered by override with `!important`; both are rules-limited ("does not grow") but remain the biggest maintainability risk. A later rule of equal weight wins in CSS, which makes ordering fragile.
2. The free-form `state.story` bag (about 90 keys) has no schema; old-save safety depends on every feature writing defaults.
3. One 27 MB HTML file per target and 19 MB of audio is heavy for the web and phones.
4. The demo is untested but still shipped as a build target; RULES 29 leak checks are manual.
5. No cloud save, single slot, no save export `[GAP]`.
6. Affine mapping, an explicit part of "PS1" for many players, is not implemented (section 1.3).

---

## 5. Open items, unverified items and gaps (consolidated)

### 5.1 CANON section 8 and drafts: owner's decision, never filled in here
See section 0.3. In short: the six ending texts and The Long Sleep's behaviour; Perrin's five letters; the six epilogue lines; the seven `CL-T-*` thread clue lines; the credits names; what her book says at the very end; whether the hut changes on later visits; whether any ending touches what Mara is; every `[IDEA]` slot in `docs/STORY_MASTER.txt`. Re-read `docs/CANON.md` section 8 before touching any of them; this file does not restate its wording.

### 5.2 `[UNVERIFIED / OPEN QUESTION]` items (art, audio, UI, tech)
| # | Item | Where | Why unresolved |
|---|---|---|---|
| U1 | Affine texture warping is not implemented | 1.3 | `psx.js` snaps vertices only; whether the owner wants affine wobble is undecided |
| U2 | Island radius figures versus code | 1.5 | docs and `isleforms.js` not reconciled |
| U3 | ART_SPEC section 6 rows versus `landmarks.js` | 1.8.3 | D3 (2026-11-18) moved five places |
| U4 | Title music | 2.4 | no cue found that names it |
| U5 | A faction instrument per region | 2.4 | not in code or canon |
| U6 | "The tune is kept" melody | 2.4 | text exists, melody not located |
| U7 | Font licences for DotGothic16 and the other bundled fonts | 3.2 | no licence file checked |
| U8 | Mobile performance (fps, memory, battery) | 3.11, 4.9 | never measured |
| U9 | Lamp default label | 3.8 | label versus `lamp2` default not matched |
| U10 | Complete list of the roughly 90 `state.story` keys | 4.6 | `grep -rn "state.story\." src` is the authority |
| U11 | Whether Electron should pack the full game | 4.8 | it packs the demo by default |
| U12 | Save size, load time, GC pauses | 4.9 | no measurement |

### 5.3 `[GAP]` items (known absences, not decisions)
Accessibility: no captions or visual substitutes for sound cues, no colour-blind support, no text-size setting (3.10). Mobile: no fps or memory budget (3.11). Audio: the folder is 19 MB against a 10 MB doc budget (2.10). Tech: no unit tests, no CI, no automated save-migration or frame-rate gate, no save versioning on the top-level payload, no save export or import, one slot, no cloud sync (4.6, 4.11).

### 5.4 Documentation drift
The stale-doc ledger (section 0.4) holds 11 rows where the docs say one thing and the code another. Code wins; fix the doc in the same commit as any related change (RULES 41).

---

## 6. Honest assessment (art, audio, UI and tech in one paragraph each)
**Art.** The look is unusually coherent because one chain mutates one `stage` object and one palette serves every dread level; the main risk is that new modifiers are added in the wrong place (they must join the chain, never fork a palette). **Audio.** The adaptive design is strong in concept (bands fade out as dread rises, silence above 0.9), but 19 MB of stems and an untested-by-ear headless pipeline mean feel is only ever judged by a human with speakers. **UI.** The wordless HUD and no-gold-on-HUD rules are well enforced; accessibility is the weakest area (no captions, no colour-blind mode). **Tech.** A 1,700-line `main.js`, a 141 KB `index.html` and a free `state.story` bag are the maintainability debts; the rules that stop them growing are the control.

---

## 7. ID register

Every id defined in this file, with its code source. Prefix key: `art_` look and render, `aud_` audio architecture, `mus_` music cue, `sfx_` one-shot or loop, `ui_` screen or HUD element, `region_` region look, `loc_` place, `tech_` technical contract or key. Sources are the files read for this document; a path with no line is the whole file.

| ID | Meaning | Code source |
|---|---|---|
| art_pipeline | low-res target, dither post pass | `src/psx.js`, `src/core/engine.js` |
| art_snap | vertex snap step per dread stage | `src/psx.js` |
| art_dread_k0..k4 | the five dread keyframes | `src/palette.js` |
| art_strata | six strata S0-S5 | `src/palette.js strataDread` |
| art_stage_chain | the look chain | `src/main.js` frame step 6 |
| art_camera | camera constants (FOV 62, near 0.5, far 1600) | `src/ui/camera.js`, `src/core/engine.js` |
| art_merry_gull | the player ship and customisation | `src/ship.js`, `src/customize.js` |
| art_house_families | five house families | `src/housefamilies.js` |
| art_flora | eleven flora kinds | `src/flora.js` |
| art_fogbank | Halved Isle fog bank | `src/fogbank.js` |
| region_home | Home Sound look | `src/systems/regionlook.js LOOKS` |
| region_free_cays | Free Cays look | `src/systems/regionlook.js LOOKS` |
| region_crown | Crown look | `src/systems/regionlook.js LOOKS` |
| region_lantern | Lantern look | `src/systems/regionlook.js LOOKS` |
| region_reef | Reef look | `src/systems/regionlook.js LOOKS` |
| region_drowned | Drowned look | `src/systems/regionlook.js LOOKS` |
| loc_halved_isle | Halved Isle | `src/fogbank.js`, `src/places.js` |
| loc_haven_hesk | Haven Hesk | `src/systems/foghaven.js` |
| aud_buses | seaMusic, musicBus, ambBus, sfxBus, master, limiter | `src/audio.js` |
| aud_bands | MUSIC_BANDS | `src/audio.js:10` |
| aud_mixer | mixer F8 | `src/mixer.js` |
| aud_studio | Sound Studio F9 | `src/studio.js` |
| mus_s1_band | stage 1 band | `src/audio.js`, `src/layers.js` |
| mus_s1_night | stage 1 night | `src/layers.js` |
| mus_n1_pad | night 1 pad | `src/layers.js` |
| mus_n2 | night 2 | `src/layers.js` |
| mus_nd | night past the bright sea | `src/layers.js` |
| mus_s2 | stage 2 | `src/layers.js` |
| mus_s3 | stage 3 | `src/layers.js` |
| mus_battle | battle | `src/layers.js` |
| mus_tavern | tavern | `src/layers.js` |
| mus_hut_s4 | hut | `src/layers.js` |
| mus_fc_players | Free Cays guitar and violin (the Two Players) | `src/systems/lullaby.js` |
| mus_counter | counter-line cue | `src/layers.js` |
| sfx_ui | UI tick | `src/audio.js CUES.oneShots` |
| sfx_pause | pause | `src/audio.js CUES.oneShots` |
| sfx_buy | purchase | `src/audio.js CUES.oneShots` |
| sfx_dig | dig | `src/audio.js CUES.oneShots` |
| sfx_cast | fishing cast | `src/audio.js CUES.oneShots` |
| sfx_bite | fish bite | `src/audio.js CUES.oneShots` |
| sfx_catch | fish catch | `src/audio.js CUES.oneShots` |
| sfx_card | card | `src/audio.js CUES.oneShots` |
| sfx_chapter | chapter | `src/audio.js CUES.oneShots` |
| sfx_success | success | `src/audio.js CUES.oneShots` |
| sfx_fail | fail | `src/audio.js CUES.oneShots` |
| sfx_roll_d20 | d20 roll | `src/audio.js CUES.oneShots` |
| sfx_roll_d6 | d6 roll | `src/audio.js CUES.oneShots` |
| sfx_thunder | thunder | `src/audio.js CUES.oneShots` |
| sfx_oar | oar | `src/audio.js CUES.oneShots` |
| sfx_bell | bell | `src/audio.js CUES.oneShots` |
| sfx_deepbell | deep bell | `src/audio.js CUES.oneShots` |
| sfx_strike | cannon strike | `src/audio.js CUES.oneShots` |
| sfx_strike_gold | gold strike | `src/audio.js CUES.oneShots` |
| sfx_strike_miss | missed strike | `src/audio.js CUES.oneShots` |
| sfx_stone | stone | `src/audio.js CUES.oneShots` |
| sfx_find | find | `src/audio.js CUES.oneShots` |
| sfx_fog_note | fog note (tone, no file) | `src/audio.js DEMO_SKIP` |
| sfx_sea | sea loop | `src/audio.js` ambience |
| sfx_rain | rain loop | `src/audio.js` ambience |
| sfx_rain_2 | rain loop 2 | `src/audio.js` ambience |
| sfx_rain_storm | storm rain loop | `src/audio.js` ambience |
| sfx_forest | forest loop | `src/audio.js` ambience |
| sfx_gulls | gull loop | `src/audio.js` ambience |
| sfx_coast | coast loop | `src/audio.js` ambience |
| ui_clock | clock | `index.html` HUD block, `src/ui/hud.js` |
| ui_placeline | place line | `index.html`, `src/ui/hud.js` |
| ui_slip_tracker | the slip | `index.html`, `src/ui/hud.js` |
| ui_wind_ring | wind ring | `index.html`, `src/ui/hud.js` |
| ui_sailbar | sail bar | `index.html`, `src/ui/hud.js` |
| ui_hull_panel | hull panel | `index.html`, `src/ui/hud.js` |
| ui_enemy_bar | enemy bar | `index.html`, `src/ui/hud.js` |
| ui_mara_box | Mara box | `index.html`, `src/ui/hud.js` |
| ui_prompt | interact prompt | `index.html`, `src/ui/hud.js` |
| ui_toasts | toasts | `index.html`, `src/ui/hud.js` |
| ui_landho | land ho banner | `index.html`, `src/ui/hud.js` |
| ui_qbanner | quest banner | `index.html`, `src/ui/hud.js` |
| ui_savecue | save cue | `index.html`, `src/ui/hud.js` |
| ui_help | help | `index.html` |
| ui_dig | dig overlay | `index.html`, `src/digging.js` |
| ui_fish | fishing overlay | `index.html`, `src/fishing.js` |
| ui_logbook | logbook shell | `src/logbook.js` |
| ui_log_chart | Chart bookmark | `src/logbook.js TABS` |
| ui_log_orders | Orders bookmark | `src/logbook.js TABS` |
| ui_log_book | Ship's book bookmark | `src/logbook.js TABS` |
| ui_log_chest | Sea chest bookmark | `src/logbook.js TABS` |
| ui_harbour_panel | harbour panel | `src/ui/harbour.js`, `src/ui/harbourlayout.js` |
| ui_title | title screen | `src/ui/title.js` |
| ui_pause | pause menu | `src/ui/pause.js` |
| ui_pause_settings | settings | `src/ui/pause.js`, `src/core/config.js` |
| ui_shipyard | shipyard | `src/ui/shipyard.js` |
| ui_card | card modal | `src/tabletop.js` |
| ui_dive | dive | `index.html` |
| ui_cave | cave | `src/caves.js`, `src/cavescene.js` |
| ui_hut_die | hut die | `src/hut.js`, `src/dice3d.js` |
| ui_tavern_dice | tavern dice | `src/localgames.js` |
| ui_ship_trade | ship trade | `src/ui/shiptrade.js` |
| ui_ending | ending | `src/table.js`, `src/systems/endgame.js` |
| ui_credits | credits | `index.html #credits` |
| ui_demoend | demo end | `src/systems/storybeats.js`, `index.html` |
| tech_state | saved voyage | `src/core/state.js` |
| tech_rt | run-time bag | `src/core/runtime.js` |
| tech_g | G registry | `src/core/runtime.js`, `src/main.js` |
| tech_save_key | `pocket-pirates-save-v1` | `src/core/config.js` |
| tech_settings_key | `pocket-pirates-settings-v1` | `src/core/config.js` |
| tech_goals_v | `state.goals.v` = 3 | `src/core/state.js` |
| tech_story_shape | `STORY_SHAPE` | `src/core/state.js` |
| tech_keep | `KEEP` trimming | `src/main.js trimState` |
| tech_build_flag | `window.__BUILD` values | `scripts/single.py` |
| tech_game_hook | `window.__game` | `src/main.js:1610` |
| tech_frame | frame loop | `src/main.js frame()` |
| tech_smoke | smoke test | `scripts/smoke.cjs` |
