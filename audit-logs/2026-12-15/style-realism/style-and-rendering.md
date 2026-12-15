# Style and rendering audit (lane style-render), 2026-12-15

Shots: /home/user/shots-style/ (before_*, after_*; 960x540, scale 1). Matrix: dread 0/0.5/0.9 x time 0.3/0.5/0.78/0.02, at Tama
(default start) and open sea (x=300 z=300). Dev panel (dev=1) overlaps the top of every shot; it is not game UI.
Note: the requested x=600 z=900 lands in a spot where the sea is one flat fog-coloured sheet and no ship is in view
(before_far600_*): not a usable "open sea" view, so x=300 z=300 stands in (before_sea_*).

## What works
- Dread drift reads at once: saturated teal/green at 0, olive-grey "Wrong" at 0.5 (tama_noon_d05), violet-black at 0.9.
- Dither and 15-bit posterise are consistent across sky, water, hulls: sky gradients band in clean Bayer steps, no smooth gradient anywhere.
- HUD (after_hud_sea_noon_d05): chunky pixel panels, dark navy, bitmap font, no thin lines; it sits in the world's look.
- Night keeps lamps and windows as the only light (tama_night_d05); silhouettes of the pier and ships stay readable against the sea glint.
- Horizon haze sinks far islands into the sea colour (tama_noon_d05 lighthouse) as ART_SPEC asks.

## What clashes
- Dusk horizon (sea_dusk_d0, tama_dusk_d0): saturated pink sky over a grey haze band over dark teal sea. Fog was only half dusk-tinted
  (src/daynight.js:44). FIXED, see below.
- Open sea at dread 0.5 and 0.9 (sea_*_d05/d09, far600_*): sea and sky merge into one flat veil, no horizon line at all; at d0.9 noon the
  frame is nearly one grey-violet value. Reads as intended fog drift, but the contrast floor is very low (stage 4-5 fogFar 190/150 in
  src/palette.js:25,30). Proposal only.
- Night d0 (sea_night_d0, tama_night_d0): royal-blue tint is strong (NIGHT_TINT b 1.18, src/daynight.js:21); next to d0.5 grey it is a big jump. Proposal only.
- Wake/spray squares at noon d0.5 (sea_noon_d05): big white chunky squares behind the hull, larger than the 2-pixel grain of foam elsewhere
  (wake.js/spray.js, excluded: PR 20). Report to owner of that PR.
- Dev panel covers the sky in every shot with dev=1 (not shipped).

## Changes
- 1b1cbeb [style-render] src/daynight.js:44 `stage.fog.lerp(DUSK_FOG, tw * 0.5)` -> `tw * 0.8`. The dusk haze now follows the pink horizon
  instead of staying grey; dread still cuts it (tw already scales by 1 - 0.6 dread). before/after_sea_dusk_d0, before/after_tama_dusk_d0
  (subtle: the band under the sky is warmer, less dirty). Other after_* dusk shots exist for d05/d09 (no visible harm).

## Proposals not applied
- Lift the dread-0.9 horizon contrast (a darker far-sea mix in ocean.js:289 at high dread) so a faint line stays.
- Lower NIGHT_TINT blue 1.18 -> 1.1 (taste; owner).
- Wake squares smaller (wake.js, other lane).

## Not verified
Real-GPU look (swiftshader only), motion, feel of dread drift in time, mobile build, demo build.
