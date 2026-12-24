# Harbours while you are away (2026-12-04, world-life batch, idea 1)

Each harbour lives on without you. Nothing is simulated: `harbourCondition(desc, dayN)` in `src/systems/harbourtime.js` is a pure
function of the harbour's seed, id, region and the day, worked out when it is looked at (world layers, plentyLevel, price, chart).

## What happens (numbers: `harbourtime.js` header)
- **Mood** -1/0/1 from a slow wander (20-day seasons, eased) plus the water's own mood. Nudges `plentyLevel` by one step at most (hook in
  `harbours.js`): a lift never reaches 2 (no earlier refusals), a dip never reaches -2 (yard stays open), no dip while a patron's step is in
  hand, none in deep water (dread 0.55+), none before the first harbour goal. Shows through the existing pl_* layers (shut houses, bare stalls, full stalls).
- **Works**: scaffolding on a house of the harbour's family, timber stacked beside (`bg_works`); 16-day seasons, about 1 in 3.
- **Festival**: bunting pier to square and a banner, lanterns (`bg_fest`); 3 days in 9, about 1 in 4. Hidden while the real feast event is up.
- **Fire**: one season in six, 26-day seasons. Smoke 3 days (`bg_char` + `bg_smoke`), a gutted warehouse 11 days (`bg_char` + `bg_wisp`),
  scaffolded rebuild 8 days (`bg_rebuild`), then a fresh warehouse that stands until the next fire (`bg_done`). Scenery only.
- **Prices**: `priceLean(region, good, day)` leans a water's goods at most 5%, eased, added in `trade.js price()`. Tama's water: none.
- **Gentle**: Tama, Velto, named isles, drowned: no mood, no fire (works and festivals still pass). Haven Hesk: nothing at all (its own rebuild).
- Blockades are left to the existing event system (`harbours.js eventOf`), which already has a gameplay side.

## Stale news
`news.js learn()` now also stores `bg` (what the sea could show). The chart says "scaffolding up", "a burnt warehouse", "bunting out", "smoke
over the roofs" as of when you last knew, never refreshed by itself. `state.story.htime[id] = { day, key, mood, prev }` is written when a
harbour is seen or docked at (not when heard of). `sinceSeen(d)` gives `{ days, changed }` for others to read.

## Code
`src/systems/harbourtime.js` (all logic and the layers). Hooks: `world.js` (import, `...BG_RULES` in LAYER_RULES, `buildTimeLooks` at the
end of the events in `harbourState`), `systems/harbours.js` (`nudgePlenty`), `systems/trade.js` (`priceLean`), `systems/news.js` (bg key, `sighted`).

## Test
`npx vite --port 5181`; in the page `const m = await import('/src/systems/harbourtime.js')`; `m.harbourCondition(desc, day)`; set `__game.state.dayN`
and sail within ~60 of a non-home harbour (e.g. 4,-6 day 32 works; -5,-2 day 29 smoke, day 51 done; -3,5 day 34 ruin, day 45 rebuild).
Needs `state.goals.i >= 1` for the mood nudge.
