# gameplay-qa audit, 2026-12-15 (branch lane/gameplay-qa)

Static audit only (no browser run). Read: tick order in `src/main.js` (frame, saveData, sinkPlayer, openModal/closeModal),
`src/systems/{voyage,trade,danger,interact,raiders,harbours,patrons,charter,calendar,shallows,wrecks,later,news,race,standing}.js`,
`src/objectives.js`, `src/fishing.js`, `src/threads.js`, `src/clues.js`, parts of `reef.js`, `traffic.js`, `ui/harbour.js`.
Not read in depth: `jobs.js`, `passengers.js`, `combat.js`, `gearplay.js` beyond the dive loop, `foghaven.js`, `hands.js`, `endgame.js`, `table.js`, `world.js`.

## Findings

| id | sev | file:line | what | how found | status |
|---|---|---|---|---|---|
| G1 | high | src/systems/interact.js:212 | Relighting a dead Guild light: the statements that set `state.story.relit[id]` and pay `RELIGHT_PAY` sat after a `//` on the same line, so they never ran. The toast promised 30 gold; none was paid; the light was "dead" again at once (lampDead stayed true), so oil (30) and Guild standing were spent for nothing, and E could be repeated for free standing. | read; comment text contained code | fixed 33464b8 |
| G2 | high | src/main.js:1619 (frame) | `requestAnimationFrame(frame)` is the last line of `frame()`; there is no try/catch and no early return. One exception anywhere in the frame (a `later.js` story closure, any system tick) ends the loop for good: frozen screen, no recovery, no save (saves run inside frame). | read | proposed (main.js, open PR), patch P1 |
| G3 | med | src/systems/raiders.js:160 | Named crews: `s.special = 'crew'; s.maxHp *= 1.4; s.hp = s.maxHp;` were inside the trailing `//` comment. The Red Widow, Toll, Patience and Quiet Hand had ordinary hulls, and counted as ambient traffic (`traffic.js:273 !q.special`). | read | fixed 26370e6 (changes hull balance of the named ships: 1.4x as the code intended) |
| G4 | med | src/main.js:1500 | Same pattern: `mats.beam.uniforms.uTime.value = rt.tNow;` swallowed by `// not drawn by day`. The lighthouse beam's drifting dust never moves (uTime stays 0). | grep for code after `//` | proposed, patch P2 |
| G5 | med | src/systems/reef.js:25 (reefTick) | Every dawn `G.world.refresh(d => d.region==='reef' && !d.lm)` rebuilds all Reef islands, though `REEFS_ON=false` means there is no coral to move. A pointless rebuild hitch once a game day (and `rt.decorDay` churn). Coral hit loop at :28 is dead too. | REEFS_ON audit | proposed, patch P3 (reef.js is not on my list) |
| G6 | med | src/ui/harbour.js:297 vs src/systems/trade.js sellAll | Market sell button shows `round(sellPrice*hm*tk) * have`. The real payout drops 7% per crate sold (`SELL_PUSH`) and is x1.08 with a charter (`charterSell`, not in the display). With 4 crates the button overstates by about 10%. | read | helper `sellQuote` added (99359e2); the button change is proposed, patch P4 |
| G7 | med | src/systems/charter.js:49 | The charter master arrives 6.5 s (wall clock) after the fourth signing and `C().master` is set inside that timeout. A save or reload in the gap left four charters and no master forever (no hold, no Charter Road). | read | fixed f713261 (charterTick sets him quietly if all four are held and none pending) |
| G8 | low | src/systems/trade.js:48 (drift) | Weekly price drift was seeded from `region.length` and `good.length`: home, free and reef (4 letters) drifted identically, and coir with salt, cloth with glass. Arbitrage between those waters never saw drift. | read | fixed 2836d2c (name hash). Changes this week's prices once for existing saves. |
| G9 | low | src/systems/interact.js:269 | Go-between quay line still said "Ines" (renamed Nell Wick, CANON 2026-11-28; Ines is the widow). Player-facing text. | grep | fixed c28a68a. Text changed: `Ines comes back from the quay:` to `Nell comes back from the quay:`. Run `python3 scripts/story_export.py` (not run here, STORY_MASTER not edited). |
| G10 | low | src/systems/clues.js:83-86 `regionsSeen` | Counts the pseudo-region `deep` (any lost-sailor clue CL-X1..3, `regionRead('deep')` is true with any clue) and `home` as regions. The S5 fog wall (`objectives.js strataGate`, "three regions read") can open after only two real regions plus a lost-sailor clue. | read | flagged: owner decision whether `deep` counts |
| G11 | low | src/systems/harbours.js:193 `refuseAt` | Comment says "home is home" but Tama refuses at `friendLevel <= REFUSE_AT` like any harbour, and an unpaid `owed(home)` of up to 300 gold must be paid to dock. A broke captain with a bottomed name at Tama cannot dock home (other harbours still work; a dying harbour never refuses). Rare, not a hard lock. | read | flagged: owner decision |
| G12 | low | src/systems/harbours.js:147,154 | "Lend your crew" (+2 h) and "A morning's work" (+3 h) add to `state.time` clamped at 0.999 and never roll `dayN`. Late evening, the skip is lost and no day tick (stores burn only by dt, so the free skip also costs no food). Flavour only. | read | flagged |
| G13 | low | src/core/state.js / main.js savePos | Nothing guards a NaN ship position: a NaN `pos` is saved and every later load starts in a broken ship. | read | proposed patch P5 |
| G14 | low | src/objectives.js:262-270 | `strataGate(state, tideFalling)`: tides are gone, every caller passes `true`; the S4 clause is just hull/sails 3. Stale comment and parameter. REMARKS `belt` and `coral` (objectives.js ~L324) are never used. | read | flagged (cleanup) |
| G15 | low | src/systems/charter.js:27 | `ROAD` endpoints are hard-coded for seed 1337 (`[1450,1030]` Sunken Street). With `?seed=` the road runs to empty sea. | read | flagged |
| G16 | low | src/threads.js:122-136 `ensure` | When no atoll is found, `ensure()` returns null every frame and re-filters the cached list each frame (cheap but wasteful, and the Colour never wakes). | read | flagged |
| G17 | low | src/systems/shallows.js:174 `build` | `build()` runs on the first `shallowsTick`; if `G.world` is not ready, `placeGroup` finds nothing, `built=true`, groups stay empty for the session. Works today only because of call order. | read | flagged |
| G18 | low | src/systems/raiders.js:314-316 | `cw_water` reads `state.story.stores` unguarded (set by `voyageTick` after start). Safe in practice. | read | flagged |
| G19 | info | save | All `state` keys appear in `saveData()`; story containers default through `STORY_SHAPE`. `pendingdelays` in later.js are not saved by design. No missing-field gap found. | diff of keys | ok |
| G20 | info | time sources | Gameplay systems use `rt.tNow` (frozen in menus). Wall-clock `setTimeout` is used for many toasts and lines after docking (they land inside the harbour menu); consistent with RULES 19. Dive air (`gearplay.js:332`) uses `performance.now`, but only runs while `rt.modal==='dive'`. | grep | ok |

## Changes

| commit | files | why |
|---|---|---|
| 33464b8 | src/systems/interact.js | G1: put the relit/gold statements on their own line |
| c28a68a | src/systems/interact.js | G9: Nell, not Ines (text change listed above) |
| 26370e6 | src/systems/raiders.js | G3: restore `special`, hull x1.4 for named crews |
| 2836d2c | src/systems/trade.js | G8: name hash in `drift` |
| f713261 | src/systems/charter.js | G7: master cannot be lost to a save in the gap |
| 99359e2 | src/systems/trade.js | G6 helper: `sellQuote(region, good, mul)` |

`npx vite build` passed before each commit. Nothing was run in a browser.

## Rollback

`git revert 33464b8`, `c28a68a`, `26370e6`, `2836d2c`, `f713261`, `99359e2` (each independent; revert in reverse order if reverting several in trade.js).

## Proposed patches for files I do not own

P1, src/main.js frame (G2). Wrap the body so an exception cannot stop the loop; keep one log line per burst.
```js
function frame() { try { frameBody(); } catch (e) { rt.frameErr = (rt.frameErr || 0) + 1; if (rt.frameErr < 6) console.error('frame', e); } requestAnimationFrame(frame); }
function frameBody() { /* the existing body of frame(), with its final requestAnimationFrame(frame) line removed */ }
```
(No top-level early returns exist in frame, checked lines 1236-1620.)

P2, src/main.js:1500 (G4). Split the swallowed statement:
```js
  mats.beam.uniforms.uOp.value = 0.55 * smoothstep(0.35, 0.8, tod.night) * (1 - 0.6 * Math.min(1, weather.fog || 0)); mats.beam.visible = mats.beam.uniforms.uOp.value > 0.01;   // not drawn by day
  mats.beam.uniforms.uTime.value = rt.tNow;   // only at night; thick fog swallows it
```

P3, src/systems/reef.js:25 (G5):
```js
import { REEFS_ON } from '../core/config.js';
...
  if (REEFS_ON && rt.decorDay !== state.dayN) { rt.decorDay = state.dayN; setDecorDay(state.dayN); G.world.refresh((d) => d.region === 'reef' && !d.lm); }
```
Check first that `world.refresh` has no other duty on a new day.

P4, src/ui/harbour.js:297 (G6). Import `sellQuote` from trade.js and replace the `ps * have` figure on the sell button with the quote at the same multiplier the click uses:
```js
const sm = hm * (handOn('trader') ? 1.1 : 1) * charterSell(d.region);
... `<button data-tsell="${k}">+${sellQuote(d.region, k, sm)}g</button>`
```
and pass `sm` to `sellAll` so the two cannot drift apart.

P5, src/main.js savePos or saveData (G13): `const p = savePos(); if (!isFinite(p.x) || !isFinite(p.z) || !isFinite(p.h)) p = { x: 0, z: 0, h: 0 };` (or skip the save that frame). On load `src/core/state.js`: `pos` likewise, fall back to Tama's pier.

## Shots and diagnostics wanted (lead runs these serially)

1. Relight (G1): `?autostart=1&fresh=1&shot=1&nomate=1&time=0.9&x=<a Lantern light>&z=<..>`, full build. Use a Guild lighthouse isle `isl.desc.lampAt`; then `__game.state.story.relit`, `__game.state.gold`, `__game.state.oil` before and after E; the light should stay lit that night.
2. Named crew (G3): `__game` hook to spawn (`spawnCrew` is exported from raiders.js; if not on `__game`, sail `?dread=0.2&x=...` in Reef water with cannons unlocked), then check `ship.special === 'crew'` and `maxHp` of a Red Widow against an ordinary schooner.
3. Charter (G7): `__game.charterDebug`: set three of four with `charterDebug.state()`, sign the fourth in the Crown harbour board, reload within 6 s, check `charterDebug.state().master` is true after the first frame.
4. Trade (G8): `__game` console: `price('free','coir')`, `price('reef','coir')`, `price('home','coir')` over several `state.dayN += 7` steps; they should differ week to week and between waters. `sellQuote('crown','coir')` against the gold gained by selling.
5. Frame loop (G2): throw once from a `after(1, () => { throw 1 })` callback and confirm the loop dies on the current main.js (and not with P1).

## Proposed PROGRESS.md lines

- 2026-12-15 gameplay QA: relighting a Guild light now records the night and pays the keeper's 30 gold (it had been commented out); named raider crews get their 1.4x hull and leave the ambient traffic count; the charter master can no longer be lost to a save inside his arrival gap; the weekly trade drift differs between waters; `trade.sellQuote` added; the go-between's quay line says Nell.
- Open for the owner: whether `regionsSeen` should count the deep and home pseudo-regions (S5 wall); whether Tama may ever refuse a captain who cannot pay what is owed.
