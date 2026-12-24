# Shipping and raids (world life 2 and 8, 2026-12-04)

Code: `src/systems/shipping.js`. Hooks: `main.js` (`shippingTick` just before `traffic.update`), `systems/trade.js` (`nudge`, one line).
Full game only. State: `state.story.shipping = { vis, salv, scar }` (arrival counts per ship, salvaged dynamic wrecks, raids whose scarcity was applied). Everything else is derived from the seed (1337) and the clock (`dayN + time`).

## Merchants
- Up to 12 named hulls (`NAMES`: Marigold, Salt Dove, Tern ...), 2 to 4 harbours each, ping-pong route (A B C B A ...), every leg checked to be open water. Harbours are found by scanning 25x25 cells around Tama once, a row per frame; ships whose route cannot be built are dropped.
- Leg path: berth, approach point 95 off the pier, approach point of the next harbour, berth. 5 to 6.2 units a second (a day is 690 s, so about 3500 units a day); quay dwell 0.07 to 0.13 day. Each ship has a seeded phase: at any clock value she is definite (`posAt`). Cycle lengths are 0.4 to 1.3 days.
- Drawn only within 320 of the captain (built through `traffic.spawnAt`, `special = 'merchant'`, `sched = index`, not counted against random traffic), put away beyond 360. Position and heading are overwritten from the clock each frame.
- Dread: `rank < ceil(N * (1 - (dread - 0.15) / 0.55))` are out; none at 0.7. The random derelicts and ghosts of traffic.js are untouched.
- Market: each arrival unloads the good her last water makes (-0.14 on that water's price pressure, if the waters differ) and loads the local one (+0.06). Bounded by trade.js (-0.45..0.4), fades 0.06 a day. Applies only to arrivals in the last 3 per ship; the first tick of a save only records counts. Note pressure is per water (region), not per harbour.

## Raids out of sight
- Per day k (from day 2): 50 percent, at a seeded hour; picks a merchant sailing in a water where `raiderChance > 0` (Cays, Reef) and local dread < 0.5. One a day at most, so at most a few a week. Not before cannons are unlocked (`traffic.noRaiders`).
- Fight lasts 0.07 day (about 48 s real) then the hull burns 0.2 day. Raider wins with `clamp((threat-0.4)*0.55, .05, .85)`, threat from `REGION_THREAT` times the day growth, using day k (Reef about 0.5 on day 2, 0.8 by month two).
- Seen: dark plume (9 flat puffs, fog off so it shows at the horizon, tinted by the light) plus orange flashes during the fight; within 320 the raider schooner circles the merchant and puffs of smoke show; the loser goes down.
- Merchant lost: gone four days, the water she was bound for is short of her cargo (+0.18 once). Raider lost: nothing else changes.
- Wreck: loser's position, kept 3 days, max 4 at once, added through `sea.addWreck` (the reef.js mechanic: salvage with E, ordinary loot) when the player is within 420 and its cell is loaded; salvaged flag persists in `salv`. The six named wrecks are untouched.
- No sound (RULES: only `CUES.oneShots`). Audio need: a distant, low, muffled thump (gunfire) as a tone or one-shot, played at low volume, panned by bearing, while `shippingDebug().raids` shows a fight in range (fighting window `T..T+0.07`).

## Test
`window.__game`; in the page `const m = await import('/src/systems/shipping.js'); m.shippingDebug(t)` lists the fleet positions at clock t and raids within 6 days. Set `state.dayN` and `state.time` to put the captain beside a ship or into a raid window; unlock cannons (`state.goals.i = 30`).
