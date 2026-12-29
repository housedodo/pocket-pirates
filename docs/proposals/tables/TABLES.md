# Tavern tables, one per sea (proposal, 2026-12-29)

The owner's ask: Crown is high class, so fancy cards; Reef is smuggling, so gambling; the Lantern Guild is careful, so
ball under cup; the Cays are fun, so roulette. **Designs only: nothing here is in the game.** The rules below are
suggestions, not decisions.

Pictures: `crown.png`, `free.png`, `reef.png`, `lantern.png`, and `*_dread.png` (the same table with the dread high: only
the light changes; nothing wrong is added to the table). Source: `index.html` + `tables.js`, rendered by `shoot.cjs`.

| Sea | Table | Play (suggested) | Decides it | Buttons |
|---|---|---|---|---|
| Crown | The Governor's hand | Five cards each, change some once, better hand than the house takes it; the house wins ties | luck and a little judgement | Change, Stand |
| Free Cays | The fruit wheel | 13 pockets: six things twice each and the house's crown; bet a thing (6x) or a colour (2x) | luck | Spin, Leave |
| Reef | Short dice | Liar's dice, three each; raise or call; the stake can be cargo | bluff | Raise, Liar |
| Lantern | Three cups | Follow the ball through the swaps; faster at higher stakes | eye | Left, Middle, Right |

## Trade-offs
- **Wheel:** both bets return 12/13 (92%) on average, so the house slowly wins. No skill at all.
- **Cups:** a player who can follow the ball cannot lose. Without a cap (once a day, or a small top stake) it is a gold
  tap. It must pass simulated hands like the fishing games (RULES).
- **Liar's dice:** the most work (an opponent who bluffs believably) and the most replay. Cargo as a stake touches the
  trade economy.
- **Cards:** its house edge is not worked out yet; simulate it before any number goes in.
- **Existing games:** every harbour already has a local game by village style (`harbourlife.js GAMES`) and "Dice with the
  locals". Four more in one tavern is a lot; replacing the dice in these four seas is the cleaner fit.

## Open, for the owner
- Home Sound and the Drowned: keep the dice they have, or a table of their own?
- Do these replace "Dice with the locals" in their seas, or stand beside it?
- Stakes: gold only, or cargo at the Reef?
- The house's crown on the wheel and the court cards (crown, anchor) are new pictures; no figures or faces are used.

## To put one in the game
The scene becomes a modal canvas like the dice (`ui`), the rules a small file with no imports so Node can simulate it,
and the tavern row one line in `ui/harbour.js`. The trial's renderer uses its own lights and ink pass, not `psx.js`.
