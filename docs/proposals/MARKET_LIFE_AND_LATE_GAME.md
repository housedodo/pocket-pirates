# More life for the trader, the sailor, the fisher and the grinder; and things to work toward late

Drafts for the owner (2026-12-04). Nothing here is decided. Each line says what it adds, what it costs to build (S = a day or less,
M = a few days, L = a week or more) and what it leans on in the code. Every item keeps RULES: wordless HUD, no gold on the HUD, writing short,
horror implied, never explained.

## A. Small changes that make the sea feel lived in

The idea behind all of them: a player who wants no story should still find a reason to go to the next harbour.

### Trade
1. **Crates on deck (S).** Each good you carry stacks on the Gull as its own crate, sack or cask (`ship.js buildGearLook`). A full hold looks full, and a ship low in the water sails a little slower.
2. **A chalk board on every quay (S).** One picture of the good the harbour wants most this week (the two wants, the second one shown only once you have sold it there). It makes the pier book matter when you walk up.
3. **Contract notes (M).** "Four salt to Port Pelina by Friday" on the board, paid over the market price. The same board as crates and fruit; the goods come from the shelves you now have to remember (`jobs.js commissionsFor`).
4. **Sea traders (M).** Some hailed merchant ships carry one good for sale and want one (`ui/shiptrade.js`): a way to fix a bad route at sea, at a price that is never as good as a harbour's.
5. **Customs and smuggling (M).** The Crown checks the hold (its customs already exist): pepper, saffron and blue salt carry a duty or a risk there. The Brotherhood buys them without a question. This gives the found spices a decision.
6. **Harbour events move the wants (S).** A feast wants rum; a fever wants fruit; a fire wants rope. The "wants" gap on the quay already shows the first one.
7. **Weather closes a quay (S).** A storm night shuts the market; the next day the want is higher. Good for the grinder who can plan around it.

### Sailing
8. **Distress at sea (M).** A small boat with a flag, a tow into the next harbour for a fee (uses the oars and the slow speed the Gull already has). A reason to sail between harbours instead of straight.
9. **Quiet records on the quay (S).** A fast run between two harbours is scratched into a post (Crown deadlines already time you). No number on the HUD; the post is where you look.
10. **Pencil on the chart (S).** The player can mark any spot with a small pencil mark and write one word. It is the notebook that the two-goods rule asks for, built into the game, and it fits the Ship's book's hand.
11. **Drift salvage (S).** Crates, casks and fruit float off after storms and wrecks; a crate you pick up is a shelf good at a fair price, which turns bad weather into an opportunity.

### Fishing
12. **A dawn auction (S).** Fish sell for a quarter more in the first hour after dawn on the quay (the market day cue already exists).
13. **Fish by water (S).** Each region has fish it does not catch and pays dear for (the same idea as fruit). One line in `fishing.js`, one in the market row.
14. **A live-well (M).** A cask aboard keeps three fish fresh for three days; they sell at full price, not the usual cut. A reason to buy a better hold.
15. **Fishing contests (M).** On a festival day, the biggest of a species wins a pennant (cosmetics are found, never bought; this is another way to find one).

### The grinder
16. **The Ship's book keeps a ledger line (S).** "Best week: 1,240 gold." No chart, no graph, one line. The `econ.js` meter already knows how to count.
17. **Collections with a cabinet (M).** Fish book, Seen at sea, The quays and the ghost ships: when a page is full a small thing goes into the captain's cabin (a model fish, a glass float, a ship in a bottle). It has no use and everybody wants it.
18. **A crew with a trade (M).** Hands you already hire (the trader, the herbalist) get a standing job while you sail: the trader haggles at sea with passing ships, the herbalist dries the fruit (a dried fruit does not go bad, and is not subject to the glut).

## B. Things to build and buy very late

Gold sinks that are also things to look at, and that give the grinder a reason to keep trading after the story is read. Prices are
guesses set above the charters (1,000 to 1,400) and the works in Haven Hesk (600 to 800); they must be tuned with the `?econ=1` meter before
anything ships. The aim is a few hours of play each, not one run.

### B1. Work from your home port (the "developed" items)
Each needs a standing in the water, goods from the shelves, and a place in Tama or Haven Hesk that shows it.

1. **The warehouse (2,500 gold, 6 crates of cloth and coir).** A shed on Tama's quay that holds twelve crates ashore; it keeps what you leave. It is the answer to a small hold and a reason to plan a trip.
2. **The counting-house (3,000 gold; the pier book at least 12 quays).** A clerk who sells you one crate of any good in the book at 130 percent, at Tama only. It is the reward for remembering, and the clerk uses the book's own sketches.
3. **The Orchard of Five Waters (2,000 gold; one of each fruit).** A hillside at Tama where the cuttings you brought from each water grow. A daily pick of up to six fruit that sell at full price and are not subject to a glut; with dread it grows the dark names (`fruit.js`, a hollow coconut, a weeping mango). It is the place where the regional fruit pays off.
4. **The ice house (1,800 gold; 4 salt, 2 glass).** Fish and fruit keep for ten days instead of three and the crew's food runs longer. It gives fishers a long haul.
5. **The still (2,200 gold; Reef rum, Cays fruit).** Makes a fine good, "fruit rum", in the shed at Tama: one cask for a batch of rum and six fruit, and it is a fine good everywhere (like silver), so the Cays and the Reef feed each other.
6. **The chart press (2,400 gold; every chart bought).** Prints a copy of any chart you hold; sell it at a Crown harbour. A slow, safe trade that counts the grinder's time.

### B2. Ships and fleets
7. **The tender, *Wren* (4,000 gold; hull 3).** A second, small ship that sails a route you give her between two quays in the pier book, and brings a share home each week through the paper. She is lost in deep water (dread), not by a number: the weeks she does not come back are the weeks the sea is wrong. Needs a fleet screen in the harbour, no new HUD.
8. **A fishing boat, hired (1,500 gold, one-off).** The Cays and Tama fishers go out for you; a few fish come to the quay each day. It does not scale with your skill: a floor for the grinder and the sleepy player.

### B3. The masterwork bench (Haven Hesk, after the works)
Upgrades have three levels (`upgrades.js`). A fourth level for each, found and built rather than bought, so it is a hunt:

| Part | What it needs (found, not sold) | Effect |
|---|---|---|
| Sails IV: *whale-silk* | silk from a wreck in the deep; saffron | +10% speed, torn less |
| Rudder IV: *the Widow's tiller* | a find from a raider's hold | turns faster, a wake that stays a little |
| Lantern IV: *a Guild beacon* | 3 Guild candles; a relit light | the Haven's fog stays back on the Charter Road |
| Hull IV: *drowned oak* | wreck timber; blue salt | storms hurt a third less; the hold is two crates larger |
| Cannons IV: *a bell-metal gun* | a bell from a dead harbour | the longest reach, and the reload is quiet |
| Crew IV: *the old hands* | the hands hired and kept | loot from digging, wrecks and fish +20% |

Cost is gold (2,500 to 5,000 each) plus the found part: the part is the long task, the gold is the sink.

### B4. Reputation items
9. **A share in a harbour (1,500 gold per harbour).** A harbour you have raised to plenty 3 pays a small yield each week while it stays thriving (`systems/harbours.js plentyLevel`); if you neglect it the yield stops, so it is a reason to come back. Your name goes up above the quay.
10. **A flag of your own house (found + 1,000 gold).** After all four charters; the Gull flies it, every harbour's pennants answer it, raiders hail you before they fire. It is the only item here that changes how the sea answers you.

### B5. Things the horror can answer (owner decides, none are in the game)
- The Orchard's dark names appear only where dread is high; the first time one grows, nobody tells you.
- The *Wren* sometimes comes back with a crate nobody loaded. It sells for a good price and is never listed on the quay.
- The warehouse, on the nights after the first throw, holds one more crate than was left. The count is never said.

## C. What I would build first
1. The pencil on the chart (A10), crates on deck (A1) and the chalk board (A2): small, and they make the new shelves easy to live with.
2. The warehouse and the counting-house (B1): they use the pier book and the shelves directly.
3. The Orchard of Five Waters (B1.3): it makes the regional fruit a destination, not a rule.
4. The tender (B2.7): the one large thing that lets a player sail without trading.

## D. Decisions that are the owner's
- Are these allowed to touch the story or only the economy? (The three horror lines in B5 would add to canon.)
- Does a share in a harbour (B4.9) break "the HUD is wordless"? It is shown as a line in the Ship's book, never a number on screen.
- The *Wren* risks something the player owns. Is that welcome, or should she only ever be late?
