# World life 05: animals that leave first, and things on the currents (2026-12-04)

Owner's brief, ideas 6 and 7. Full game only for drift (`window.__BUILD !== 'demo'`); the animal fade also runs in the demo, where dread is 0 and changes nothing.

## 1. Animals leave first (`src/systems/animalroutes.js`, hooks in `src/fauna.js`, `src/sealife.js`)

**Fade.** `animalFade(dread) = 1 - smoothstep(0.25, 0.6, dread)`. Every animal has its own stable mark `u` in 0..1 and stays while `u < fade`, so they go one by one, not all at once: about 75 in a hundred remain at dread 0.35, half at 0.425, 10 in a hundred at 0.5, none at 0.6. This is before anything else changes: gulls start turning to crows at 0.3 (they are the first wrong thing), the dolphins' silent circle comes at 0.3, the pale tail-first dolphins at 0.6, the whale's shadow at 0.7.
Affected: gulls (per bird; crows are a wrong thing, not an animal, and are not faded), dolphin pods, whale pods, turtles and flying fish (their timers run at `fade` speed), the bird on a drifting log (`sealife.js`).
Not changed on purpose: the dolphin 'ghost' mood (0.6 and up), the whale's shadow (0.7 and up), jellyfish and weed (not animals that leave; they go wrong).

**Pods (dolphins, whales).** Pure functions of seed and clock, no `Math.random`:
- dolphin pod: one in a 160-unit cell (60 in a hundred); loops 70 units round its home once a game day, loop start its own; rests on two weekdays (per pod; it is simply elsewhere).
- whale pod: one in a 420-unit cell (70 in a hundred); one loop of 260 units per lunar month (`moon.js MONTH`, 16 days), so it stands at the same place at every new moon.
- `fauna.js`: a dolphin run starts only where a dolphin pod within 100 of the ship is today (starts at the pod, or 38 units toward it, heading along its loop); none in range, none shown. The circling mood needs a pod too. A whale surfaces only at a whale pod 45 to 150 from the ship. The Thursday migration (existing) keeps its own lane and is thinned by the fade.
- `?` test: `import('/src/systems/animalroutes.js')` then `podsNear('dolphin', x, z, range, day, 1337, dread, [])`.

**Gulls and boats, birds and wrecks (fauna.js `pickAnchor`).** Gulls circle an island; now, by day, about 45 in a hundred take a harbour fishing boat that is out (`traffic.rboats`, `k > 0.35`) as the middle of their circle and follow it; at night about half take a named wreck within 230 (`fixedWrecks`) and settle on it (sit height 1.7), and leave it at dawn (night below 0.3). They lift off when the ship comes within 22 as before. Wrecks are read only through `fixedWrecks(world)`; if the traffic agent adds an accessor for live wrecks, change `roostAnchor` in animalroutes.js.

## 2. Drift (`src/systems/drift.js`, hook in `src/main.js`, `src/finds.js`)

A pure field: where a thing is at game day D is computed, nothing is stored but what the player took.
- Each 220-unit sea cell lets go of one thing on about one day in eight (`P_RELEASE` 0.12); a bottle (30 in a hundred), a plank (45) or a barrel (25). Not within `r*1.6+30` of any island.
- `flowAt`: a slow wandering current from the seed (0.08 to 0.18 units/s, the angle drifting over days), the three named lanes and the Slack at a tenth of their strength, and a pull toward land within 130 units of a shore. Integrated in quarter-day steps; reaching a shore puts it on that beach (97 in a hundred of the way in). Lost after 6 days afloat; lies ashore 3 days.
- At most 300 live candidates; at most 40 drawn per kind, all within 230 of the ship; instanced (`InstancedMesh`, one material, `key 'Dft'`); nothing solid, no marker. Path work is capped (24 new paths per second).
- Taken by sailing close (6 afloat, 16 ashore): a bottle gives a note (`bottleNote`, the existing pool; stage from the dread where it was let go) and does not count in `stats.bottles` (the story's bottle goal is untouched); a plank mends 8; a barrel gives gold (`barrelLoot`).
- Beach finds: `rollFind` (finds.js) adds a `drift` kind (weight 6) when something lies on the dug island's beach today; taking it marks it taken.
- A thrown bottle: `throwBottle(x, z, text)` writes `state.story.drift.thrown`; its path lasts 18 days and it stays on its beach until taken. Nothing in the game calls it yet: no wordless way to throw has been chosen (the owner decides: a key, a shortcut at the Ship's book, a moment at a pier). `G.drift.thrownFate(id)` says where and when it will land (tests).

State: `state.story.drift = { got: [ids, newest last, 300 at most], thrown: [{ id, x, z, day, text }] }`, created on first use; old saves load.
Test: `?autostart=1&fresh=1&shot=1&nomate=1`, then `G.drift.near(x, z, r)` lists what is afloat or ashore; set `state.dayN` to move the clock; teleport the ship to a beach object.
