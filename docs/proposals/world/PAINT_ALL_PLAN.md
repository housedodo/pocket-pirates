# Plan: the painted look on every island (not built yet)

Owner, 2026-12-22: "just plan it out, i will tell you when to do it, keep the costs low and when i say rebuild them, then do it".
**Do not build this until the owner says "rebuild them".**

## What changes
Every island gets the painted atlas, the gradient up its models, and (harbours only) fewer small props.
The hand-made rock redesign stays Gloomhaven's alone.

1. `src/painted.js`: `isPainted` is true for every island (`PAINTED_ISLES` goes); add
   `paintsGround(d) = !d.lm && !d.nm && !['rocky','volcano','mangrove'].includes(d.type) && d.cliffTh === undefined && !['mesa','arch','peaks'].includes(d.form)`.
2. `src/painted.js`: size the ground texture to the island: `SIZE = clamp(round(2E / 0.22 / 8) * 8, 128, 512)`, and scale the 2600
   hand strokes by `(SIZE / 512)^2`.
3. `src/world.js`: paint the ground when `painted && paintsGround(d)` (replaces the Gloomhaven-only exception).
4. `PAINTED.md`, `STYLE.md`, `PROGRESS.md`, a row in `CANON.md`.

Steep islands keep the faceted ground: a texture laid from above smears down walls.

## Already tried (then taken out)
Steps 1 to 3 were run once: all 297 islands within 20 cells of home built with no errors. Average build 27 ms (6 ms old);
harbours about 100 ms (worst 212), wild islands 3 to 35 ms. Pictures of the other island kinds were never finished, so
**their look is unchecked**: treasure, atoll, jungle and sandbar grounds most of all.

## To keep the cost low
One pass, no subagents: make the edit, `npx vite build`, `npm run smoke` once, one small sheet with one island each of
sandbar, atoll, treasure, jungle, rocky and one landmark. Fix only what is plainly broken. Push to the branch; main only if asked.

## Still open
- Gloomhaven's redesign is on the branch, not on main.
- Whether this goes to main once built.
