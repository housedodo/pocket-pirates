# Build, don't buy: materials, the shipwright's bench, your own yard

**Status: proposal, 2026-12-24. Nothing here is built. Names and numbers are drafts.**

## 1. The idea
You no longer buy an upgrade. You find its parts, carry them to a shipwright and build it yourself. Three upgrades remain:
**Sails, Lantern, Hull**, three levels each. Late in the game you can put up your own yard and trading post on an island.

The loop: **see what a part needs → sail for it (gather or buy) → store it at the yard → pay the yard fee → build it → see it on the Gull.**

It gives the islands and the regions a reason beyond quests. The cost is a slower game: today an upgrade is one click once you
have the gold. Nine builds (3 parts x 3 levels) is the right amount; many more would turn a cosy voyage into a shopping list.

## 2. What goes, what stays
| Today | Proposal |
|---|---|
| Sails, Lantern, Hull upgrades | Stay, now built |
| Rudder | Removed. Turning is fixed at about today's level 1, so the Gull does not feel stiff |
| Spyglass upgrade | Removed. The glass itself (K) stays at one middle strength: the stare and the far shapes' names need it |
| Crew upgrade (dig speed, loot) | Removed. Digging is fixed at about level 1. Mara, hired hands and specialists stay |
| Cannons upgrade | Removed, as it is not on your list. The two guns stay. Raiders must be made a little weaker late on |
| Diving bell, ship's boat | **Stay as they are.** Six story clues can only be reached with them |

"Stay" and "removed" for the spyglass, crew, cannons, bell and boat are my reading of your message. See section 9.

## 3. Materials
Two kinds: **gathered** (free, costs time) and **bought** (costs gold, costs a voyage). Every part above level 1 needs both, from
at least two different waters.

| Material | How you get it | Where |
|---|---|---|
| Wool | **New:** shear sheep (hold E) | Small flocks on green islands. They need a few days to grow it back |
| Wood | **New:** fell a tree (hold E, three chops). A stump stays, then regrows | Jungle islands |
| Hardwood | Same, on a marked old tree | Jungle islands far from home |
| Pitch | **New:** tap it | Mangrove islands |
| Iron | **New:** break ore | Rocky islands |
| Coir rope | Buy | Free Cays markets (exists) |
| Cloth | Buy | Crown markets (exists) |
| Lamp glass | Buy | Lantern Guild markets (exists) |
| Brass fittings | **New good**, buy | Crown markets |
| Storm silk | **New good**, buy | Only from a thriving Crown harbour |

Gathering works like today's fruit picking: walk up, hold, get 1 to 3, and that spot is spent for some days. No tools, no new menu.

### Recipes (first draft)
| Part | Level 1 | Level 2 | Level 3 |
|---|---|---|---|
| **Sails** | 3 wool, 1 coir | 3 cloth, 2 wool, 2 coir | 3 storm silk, 3 coir, 2 wool |
| **Lantern** | 1 brass, 1 glass | 2 glass, 2 brass, 1 pitch | 3 glass, 2 brass, 2 iron |
| **Hull** | 3 wood, 1 pitch | 3 wood, 3 iron, 2 pitch | 4 hardwood, 4 iron, 2 pitch |
| **Yard fee** | 40 gold | 110 gold | 250 gold |

With the bought materials the total should come close to today's prices (80 to 650 gold), so money still matters.

**The hold is small** (4 crates, plus 2 on deck), so a shipwright **keeps what you bring**, as broken harbours already do. You
deliver over several visits. That storage belongs to the harbour where you left it, which makes the choice of yard matter.

## 4. At the shipwright
Click the shipwright on the island. You see three bench drawings: sail, lamp, hull. Under each are icons with numbers, red while
short. No explaining text (RULES 9b). Pin a drawing and its missing materials appear in Orders with where they are found.

## 5. The building minigame
One half-size pixel screen, like the digging game, about 45 seconds, playable with mouse, keys, pad and touch.
Three steps each time, with different pictures per part:

| Step | What you do | Sails | Lantern | Hull |
|---|---|---|---|---|
| **Shape** | Follow a chalk line | Cut the canvas | Score the glass | Saw the plank |
| **Join** | Strike or pull in rhythm | Stitch the seam | Tap the brass frame | Drive the nails |
| **Finish** | One careful press-and-hold | Lace the rope edge | Trim and light the wick | Caulk and pitch |

**You cannot fail and lose materials.** A sloppy step just asks to be done again. Very clean work earns a small visual mark on the
Gull (a stitched emblem, a polished cap), never extra strength. Otherwise players would feel forced to replay for stats. The
second time you build the same part, the shipwright offers to do the shaping step for you.

## 6. Your own yard and trading post
**Unlocks** when either:
- you have finished all the main goals, or
- one harbour thinks as highly of you as it can (the top of its standing).

Its harbourmaster then offers you the right to build on one of the empty islands in that water.

**Building it** takes materials and gold over three visible stages (pegs and string, a frame, a roofed yard with a jetty):
about 8 wood, 3 iron, 3 cloth, 2 pitch and 400 gold.

**What it does:**
- Build parts there with no fee.
- A large store: materials no longer have to be split between harbours.
- Paint and figureheads, as at any shipwright.
- **Trading post:** you hire a keeper. Leave goods, and they sell them over the following days at that water's prices. The market
  memory already lowers the price of whatever you flood it with, which limits easy money.
- Optionally the keeper gathers one material you choose, slowly, up to a small cap.

**One yard per game.** Several would need a management screen, which this game does not have and should not get. The yard earns
less than sailing does, or the best way to play becomes waiting.

## 7. What breaks if this goes in carelessly
1. **Gates that hang on upgrades.** The Glass Lagoon needs rudder 2: it becomes oars or boat only, which already works. The first
   sea wall accepts rudder 2 or a chart: it becomes sails 1 or a chart.
2. **Softlocks.** The sea walls need lantern and hull levels. Every material for a level must be reachable in water the ship can
   already enter. This is the biggest risk, and needs an automatic check on the fixed seed, not a playthrough.
3. **The opening.** "Spend your loot" becomes "build your first part". The first one should use materials found beside Tama
   (wool and a little coir), so the minigame is learnt in the first half hour.
4. **Old saves.** Built levels stay. Removed upgrades are refunded in gold. The goal is renamed with a save migration (RULES 30, 31).
5. **Balance.** Without cannon levels, raiders and late water need retuning. Lost cargo at sinking now also loses materials, so
   what is stored at a yard must be safe.

## 8. Order of building
| Step | What | Why this order |
|---|---|---|
| 1 | Remove rudder, spyglass, crew, cannon upgrades; move the gates; migrate saves | Small, and the game stays playable |
| 2 | Materials, storage at the shipwright, recipes, gold fee (no minigame yet) | The economy can be judged on its own |
| 3 | Gathering: trees first, then sheep, pitch, iron (new models and sounds) | Most of the new art |
| 4 | The bench minigame: hull first, then sails and lantern | Built once the loop is known to be fun |
| 5 | Own yard and trading post | The largest piece, and late game only |

Stop after step 2 and play it. If sailing for parts feels like fetching, shorten the recipes before building the rest.

## 9. To decide
1. **Spyglass:** remove only its upgrade (proposed), or the whole spyglass? Removing it also removes the stare.
2. **Crew:** only the upgrade (proposed), or hired hands too? Removing hands touches Haven Hesk's rebuilding and the specialists.
3. **Cannons:** remove the upgrade (proposed, not on your list), or keep it as a fourth built part?
4. **Own yard:** is "all main goals **or** top standing at one harbour" the right bar?
5. **Horror:** should your yard change as the dread rises (a sheep shorn yesterday that has its full wool, a stump that was never
   cut)? It would fit the game, but it is story, so nothing is written until you say so.
