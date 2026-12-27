# What Mara says now that the text boxes are gone

Owner, 2026-12-24: "show me which moments mara should say and remove the text boxes". There are 104 lines. Most are heard once, or rarely.
To change one, edit the sentence here and hand the file back, or write "cut" beside it. In the code they all sit in one file, `src/maralines.js`, under the name in the last column.

The rule: if somebody is there, only they speak. If nobody is there and it matters, Mara says one short line. Everything else is an icon with a number, a sound, or nothing.

## The ship

| When | Mara says | Name |
|---|---|---|
| The sails are about to tear | She is straining, Captain. Reef the sails (S). | `strain` |
| A gale starts to hurt the ship, the first time | It is too much wind! Reef them (S), or put the oars out (G)! | `gale` |
| The first gust you can sail into | Dark patches on the water. That is wind, Captain. Steer for them. | `gust` |
| You enter a named current for the first time | Feel that? She is being carried. We can ride it or fight it. | `current` |
| The lamp is down to a quarter at night | The lamp is getting low, Captain. Oil at any market, or we turn for home. | `lampLow` |
| Once a game, at night: one shadow on deck too few | Captain. One shadow. Count us. | `shadow` |
| You run onto a shallow, the first time | That is the bottom! Too shallow for us, Captain. Back her off. | `grounded` |
| The towed boat fills in heavy sea | The boat filled up and went down. I had to cut the line. | `swamped` |
| The tow line breaks in a storm | The line has parted. The boat is gone, Captain. | `towParted` |
| Aboard the empty Raven, after the page | Hard to sail a boat without crew, Captain. | `ravenCrew` |
| A crate goes overboard in the deep dread | A crate went over the side! It is floating, Captain. | `crateOver` |
| You try to launch the boat in big seas | Not in this, Captain. She would be over before she touched the water. | `rough` |
| You try a night dive by day | Not in daylight. Half the quay would see you come up. | `daylight` |
| You have searched enough wrecks for one day | No more wrecks today, Captain. They will not go. | `wrecksEnough` |
| A wreck sinks while the crew is in it | She is going under! They are all back, Captain. That is all they brought. | `settles` |
| An old delivery that led past the fog is dropped | That one was bound past the fog, Captain. I let it go. | `letGo` |

## Where the ship is not fitted to go

| When | Mara says | Name |
|---|---|---|
| You reach the Glass Lagoon with too small a rudder | We cannot turn sharply enough for that reef, Captain. Not with this rudder. | `reef` |
| You reach the Ribs without the iron hull | Those breakers would go straight through her. She would need iron on her. | `breakers` |
| You reach the Halved Isle without the lens lantern | We went in, and we came out the same side. This lamp is not enough, Captain. | `fogbank` |

## Other ships

| When | Mara says | Name |
|---|---|---|
| A galleon dips her colours | She is dipping her colours to us, Captain. | `salute` |
| A raider gives up | She has struck her colours! Bring us alongside and we can board her (E). | `struck` |
| A raider runs away | She is running. We could let her, Captain. | `runs` |
| You refuse a raider and will fight | All right. Guns are ready, Captain (Space). | `guns` |
| The Patience comes at you at night | That is the Patience, and no lamps. They mean to take it, Captain. | `patienceDark` |
| You have robbed the Patience | They had almost nothing, Captain. The children watched us take it. | `took_beggars` |
| You have boarded the Toll | We are in that ledger. On pages they have not got to yet. | `took_tollmen` |
| The Quiet Hand hold something up | That is our figurehead they are holding. Ours is on the bow. I just looked. | `figurehead` |
| You hail a ghost ship | That was your voice, Captain. | `ghostHail` |
| A harbour is closed by a boom | There is a boom across the harbour mouth. It will be that dark ship, Captain. | `blockade` |

## The crew

| When | Mara says | Name |
|---|---|---|
| A hired hand has gone ashore | *(name)* has gone ashore, Captain. | `crewLeft` |
| A named hand falls sick from hunger | *(name)* is too sick to stand. I put them on a boat for Tama, in your second-best coat. | `crewSick` |
| An unnamed hand falls sick | One of ours is too sick to stand. I put them on a boat for Tama, in your second-best coat. | `crewSickOne` |
| The hollow harbour keeps one of the crew | *(name)* did not come back. Somebody saw them go down to the water. Smiling, they said. | `crewSmiling` |
| Many days without rest | Somebody is counting the crew again. They keep getting one too many. | `counting` |
| After the first throw, you hire a hand | Somebody has scratched a twenty on this oar. For luck? | `oar` |

## Digging and fishing

| When | Mara says | Name |
|---|---|---|
| You dig on the wrong beach | Only sand and crabs. Read me the riddle again, Captain? | `wrongShore` |
| You dig with half a riddle | Half a riddle is half a beach, Captain. The rest is on another arch. | `halfRiddle` |
| Once: a fish somebody hooked before you | There is a hook in it already. Bronze. The line was cut clean. | `oldHook` |
| A fish from the strange colour | It does not smell of anything, Captain. Fish smell of something. | `brightFish` |
| You cast in Still Water | The line is still going down, Captain. | `stillLine` |

## Things on the water

| When | Mara says | Name |
|---|---|---|
| A man sitting on a wreck, far off | There is a man on that wreck, sitting on his trunk. His ticket is for two. | `berth` |
| An empty boat with a cut line | Nobody in that boat. Look at the line, Captain. Cut clean. | `hook` |
| A buoy rings with no wind | No wind, and that buoy is ringing. That is a tune. | `buoy` |
| An empty rowboat drifts alongside | Nobody in it. The tea is still hot. | `rowboat` |
| You stop beside that rowboat | It is very good tea. | `tea` |
| A stowaway has been and gone | The deck has been scrubbed, Captain. It was not me. | `stowaway` |
| The sea goes still round the ship | Do not move, Captain. Listen. Under us. | `singing` |
| You take the letter for the Merry Gull | There is nothing on it, Captain. Somebody has read it a great many times. | `blankSheet` |

## Places, the first time

| When | Mara says | Name |
|---|---|---|
| The Grey Tooth, first visit | The Kestrel. Somebody crossed her out, and left us room underneath. | `crag` |
| The Drowned Bell, first visit | There is no clapper in that bell, Captain. I looked twice. | `bell` |
| The Halved Isle, first visit | The beds are still made. In half a house. | `broken` |
| The table for two, first visit | That cup has our name on it. I did not paint it. | `cup` |
| The Name Wall, first visit | The paint at the top was wet, Captain. | `namewall` |
| The Dark Tower, first visit | A window at the bottom of a stair, looking up. I would like to go now. | `tower` |
| The stilt hut on the Sandbar Cays | Two cups, and the kettle is warm. We should not have been in there. | `kettle` |
| The marks in the mangroves | They stopped in the middle of a mark, Captain. | `marks` |
| The tide rocks | Somebody ties up here. At the bottom of the sea. | `knot` |
| You find the wreck of the Kestrel | That is the Kestrel's bell. It has not stopped ringing. | `kestrel` |
| A place that is empty by day | Nobody here, Captain. Not by daylight. | `not_night` |
| A place that is empty tonight (rough sea) | Nobody tonight, Captain. Perhaps when the sea is quieter. | `not_calm` |
| A place still under water | It is all under water, Captain. We would have to wait for the sea to go out. | `not_low` |
| The sandbar where the Table will stand | There is nothing here. It is very quiet, for nothing. | `not_bare` |
| You come near the ring of stones | It is darker inside those stones than outside, Captain. | `near_depths` |
| You come near the Corpse Light | Those rocks are running with water. It has not rained. | `near_corpse` |
| You come near the hanging pods | Who lights those, Captain? In the roots? | `near_canopy` |
| You come near the still ring | It does not move in there. Look. Not even where we were. | `near_mere` |
| You see the door on the sand | A door, and no house. Who would build that? | `near_bentpalm` |

## The six named wrecks

| When | Mara says | Name |
|---|---|---|
| The pay ship | Look at the year on these coins. We have not had that year. | `payship` |
| The lamp tender | One of these barrels is warm, Captain. Do not ask me. | `tender` |
| The prison hulk | Every chain is open. And somebody hung the keys up after. | `hulk` |
| The Patience's husband's boat | The Patience's colours. And look, under his name. That is ours. | `husband` |
| The survey brig | Her chart says there is a reef here. There is no reef here. | `brig` |
| The other Merry Gull | That is our name on her. Why is the paint older than ours? | `gull` |

## Rumours that were not true

| When | Mara says | Name |
|---|---|---|
| A rumour that led to nothing | Nothing, Captain. Somebody had a laugh at us. | `nothing` |
| A rumour that led to a table for two | Tea for two, and it is warm. One of the cups is ours. | `strange0` |
| A rumour that led to a drawing of the island | It is a drawing of this island. There is a cross where you are standing. | `strange1` |

## Where the bell or the boat could go

| When | Mara says | Name |
|---|---|---|
| The wind dies with the sails set (a calm, or a place that takes it) | The wind has died, Captain. The oars will move us. (G) | `noWind` |
| Drowned Bell, no diving bell yet | Roofs, right under us. A diving bell would go down to that. | `look_bell` |
| The Marigold, no diving bell yet | The Marigold's hold is down there somewhere. It would take a deep bell. | `look_marigold` |
| Sunken Street, no diving bell yet | The street goes on, further down. It is dark, Captain. | `look_street` |
| Glass Lagoon stair, no boat yet | There is a stair in there. The Gull will not fit. A boat would. | `look_lagoon` |
| Gate under the fort, no boat yet | A gate, under the fort. Too low for us. Not for a boat. | `look_fort` |
| Cave under the press, no boat yet | The water goes in under the rock. A boat could follow it, with a light. | `look_press` |
| The bell is not good enough for the Marigold | That is all the chain we have, Captain. | `short_marigold` |
| The bell is not good enough for the street | We would need a lamp on the bell for that. | `short_street` |
| The boat has no lantern for the cave | Not without a lantern on the boat, Captain. | `short_press` |
| You reach the stair in the lagoon | Those steps are worn, Captain. All of it going down. | `find_lagoon` |
| You get in under the fort | The label said tomorrow. | `find_fort` |
| You get in under the press | Something turned over down there. Like somebody in bed. | `find_press` |
| You want to dive near dusk | Not with the light going, Captain. They will not go down. | `duskDive` |
| You want to dive there a second time | They will not go down there twice, Captain. | `divedOnce` |
| A dive that finds nothing | Silt. Cold, too. That is all there was. | `silt` |

## The strange places

| When | Mara says | Name |
|---|---|---|
| The Tower gives your own boat back | That is our boat. That is your knot, Captain. | `ownBoat` |
| The Tower gives your own crates back | Those are ours. That is your chalk on them. | `ownCrates` |

## The threads

| When | Mara says | Name |
|---|---|---|
| The borrowed wind is paid back | Listen. The wind has gone home. | `windOwed` |
| The borrowed hour is paid back | You slept half the day, Captain. I did not like to wake you. | `hourOwed` |
| The grey passenger points somewhere | Our passenger is pointing *(direction)*. They will not say why. | `pointing` |
| The grey passenger is gone | Your passenger is gone, Captain. I did not hear them go. | `coinGone` |
| Third night near the singing | You are humming, Captain. | `humming` |
| A ship like yours, far off | That is us, over there. The wrong colours. ... No. Gone. | `double` |
| You slept at the hollow harbour | Everyone slept so well. They are still smiling. Do they have to smile? | `smiling` |

## Late

| When | Mara says | Name |
|---|---|---|
| The same moment happens twice (deep dread) | We have done this before, Captain. Just now. | `again` |
| The guitar lies on the quay | There is something on the quay for you, Captain. Nobody saw who left it. | `bundle` |
| The Unseen Throw, the line in the book | Captain. The blank line in the book. It is not blank. | `blankLine` |
| The Drowned table takes its share | They fixed everything, and nobody said a word. I would rather have paid. | `drownedTake` |

## Building, raiders and aboard (2026-12-24, drafts)

| When | Mara says | Name |
|---|---|---|
| Food ran out long ago | I cannot feel my feet on the ladder, Captain. Fruit. Today. | `sickBad` |
| The glass finds a raider first | Black flag off there, Captain. They have not seen us. Let us keep it so. | `blackSail` |
| A raider sees you | They have seen us. Close to the wind, Captain. That is where we are quicker. | `seenUs` |
| You shake one off | They have dropped away, Captain. Breathe. | `lostHer` |
| You pay one off | Let them have it. We keep the ship. | `boughtOff` |
| Your yard is finished | Ours, Captain. I never had a roof that was ours. | `ownYard` |

## Where nobody says anything, on purpose

- **The Sunken Street.** Mara goes quiet there, so there is no line. The ship's book keeps "a blue door. Mara did not say why."
- **Hollowgreen, Wick's Rock, the Ribs, Glass Lagoon.** You get fruit, a chart, gold or shot, and see the place. Nothing dark happens, so nothing is said.
- **Every later visit to a place** where no person speaks.
- **The Merry Gull goes under, the bell rings, you wake at Tama.** Black screen, the bell, morning.

## Who speaks for themselves now

Only what they said in the old boxes was kept, without the description round it: Teo, Ilse, the clerk, the keeper, the man in the blue coat, the sleeping woman, the man at the press, Hesper, Tansy, Coyle, Ambrose Teague, the innkeeper, the harbourmaster, the market woman, the customs officer, the peddler, the lamp-keeper, the man by the fire, and all ships (in the bubble over their mast). A few who were only described got a short line of their own: the fisherman who pulls you out, the customs officer, the innkeeper, a man off a raft, the peddler, and ships you help.

## What became an icon

Gold, crates, cannonballs, oil, fish with their weight, fruit, new places on the chart, new hands and passengers, finished errands, things for the sea chest, upgrades. When something cannot be done, the button shakes, a dull knock sounds, and the thing you are short of shows in red.

## What you read as paper

Riddles on the arches, bottle letters, the note at Haven Hesk, pages of a log, the old stories.

## What is gone with nothing in its place

- Oars out, line cast, lamp lit or out, anchor, controller connected, goal skipped, mark reached.
- Why a fish got away (a red fish shows).
- How you slept, what the baker's bread smells of, that the cat came aboard.
- The refusal of a ship that does not want to talk: she sails on.
- Fog closing or thinning, green water, fire out: you see these.

A line that belongs in the ship's book is still written there; a small page shows when that happens.

## The light far out (2026-12-26, `systems/leviathans.js`)
| id | When | Line |
|---|---|---|
| angler_light | the light is first seen up close | "A light, low on the water. No boat carries one like that." |
| angler_strike | it strikes a ship without the rod | "Something hit us from below! Pull back, Captain!" |
| angler_lost | the fight is lost | "It has gone down, Captain. We will not see that light for a couple of days." |
| angler_land | it is landed | "We have it! Tow it in, Captain. Grander Bay, and slowly." |
| angler_feast | after the harbourmaster calls the feast | "Every boat in these waters can go out tonight, Captain." |

## The kraken, the shark and the crab (2026-12-26, `systems/leviathans.js`; drafts, not yet approved by the owner)
| id | when | line |
|---|---|---|
| kraken_sight | it is first seen | "Arms, Captain. Standing up out of the water." |
| kraken_strike | it strikes a ship without the gear | "Something has the keel! Get us off, Captain!" |
| kraken_lost | the fight is lost | "It has let go and gone down. Two days before it comes up again." |
| kraken_land | it is taken | "It is done! Take it in to The Sai, Captain." |
| kraken_feast | after the harbourmaster calls the feast | "Listen to them. Those boats will be out tomorrow." |
| shark_sight | it is first seen | "That fin is taller than our boat, Captain." |
| shark_strike | it strikes a ship without the gear | "It rammed us! Sheer off, Captain!" |
| shark_lost | the fight is lost | "Gone, and our casks with it. Two days before it shows again." |
| shark_land | it is taken | "Got it! Take it home to Haven Calell, Captain." |
| shark_feast | after the harbourmaster calls the feast | "Nobody in that village goes hungry this month." |
| crab_sight | it is first seen | "That isle is not on the chart, Captain. And it has just moved." |
| crab_strike | it strikes a ship without the gear | "The island has claws! Back, Captain!" |
| crab_lost | the fight is lost | "It has walked off under the sea. Give it two days." |
| crab_land | it is taken | "Up it comes! Port Galia, Captain, and gently." |
| crab_feast | after the harbourmaster calls the feast | "They are already arguing over who gets the claws." |
| vigilDark | first time each night that the lamp is dark in Lantern water | "They keep their lamps lit in these waters, Captain. Maybe light ours." |
