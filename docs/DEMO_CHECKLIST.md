# HOIST demo: final checklist before itch.io

Build it with `python3 scripts/single.py`, ship `pocket-pirates-demo.html` (with sound, no dread, no caves, no mixer or test tools).

## 1. Play-through (do it yourself, fresh save, no dev tools)
- [ ] New voyage: intro cinematic plays, skip works (Esc / click)
- [ ] First minute: only ship, tracker, one Mara line, one control hint
- [ ] Sail goal: Mara explains steering and wind ring, nothing arrives too fast
- [ ] Make landfall: "Nicely done" line comes with the NEW QUEST card
- [ ] Perrin's letter at Tama: "Take it" and the Board sign are marked on the first visit, compass dot points to Tama, Mara asks, log tab marked, riddle shown
- [ ] Dig: probing the shore on the right shore (damp = close, stones, the wet sand sliding back), a wrong shore is a short dig, a failed probe can be retried
- [ ] Spend your loot: Shipwright sign opens and glows, buy an upgrade (sails, rudder, hull, cannons all show prices); the Shipyard (paint, figureheads) opens later, with passengers
- [ ] Dead calm: oars dip into the water, wind returns afterwards
- [ ] Beat to windward (tacking), delivery job, passenger (one is always available), charting counter (x/y)
- [ ] Second harbour Velto reachable inside the first fog
- [ ] Regions: sailing out of Home Sound the sea and sky shift slowly (Crown cobalt, Free Cays emerald, Reef jade, Lantern amber), no sudden change at a border; buoys, stilt houses, coral heads (off with the reefs, 2026-11-26) and lamp floats by the islands; nothing of the Drowned (grey water, roofs in the sea) anywhere in the demo
- [ ] Regional rules: a Crown harbour's delivery shows a deadline and the book of ticks; Free Cays stalls shut by day, open at night (in the demo by the hour, storm or not); Reef coral (off with the reefs, 2026-11-26) stops the ship and costs hull; Lantern harbours buy oil; each region has a harbour in its Shoals
- [ ] Tavern: dice game, rumour, crew hire, a bed (optional now, no quest)
- [ ] Fishing: power meter (short = easy, far = big), bite, the bite ring (green / gold marks, three misses lose it), fisherman's log, "ask the fishers"
- [ ] Raider: fights are not constant, escape works, start ammo 8, ammo only bought
- [ ] Sea encounter card appears at least once and can be skipped
- [ ] Companions: cat at Tama, gull at Velto (optional, ignorable)
- [ ] Dark hut: found via goal chain; on the chart it opens framed and is easy to see; the island is dark, the water round it murky; first throw works, someone speaks the number at the next harbour (once)
- [ ] Interface: at each step only what the quest needs can be clicked; the rest is grey, answers a click with one line, and opens quest by quest (new signs glow teal)
- [ ] Passengers: "Take aboard" is always marked; the first passenger (the Passage goal) goes to the nearest other harbour
- [ ] The diver comes once after the first throw, in open water (no shore close, no fog), even if you dock first; the end card ("To be continued") shows 15 s after he has gone; "Keep sailing" opens nothing new, deliveries etc. still work
- [ ] Nothing about dread, the Eye or later story is visible anywhere
- [ ] Hand-made places: the Grey Tooth, Hollowgreen and the Drowned Bell are reachable in chapter I-II; going ashore works and charts the next place; Wick's Rock charts the rest
- [ ] (The demo is no longer tested, owner 2026-11-28; treat this list as history.) Reef (Glass Lagoon), breakers (the Ribs) and fog bank (the Halved Isle) keep you out and say which upgrade; Rudder 2 / Hull 2 / Lantern 2 let you in
- [ ] Gusts appear and give a burst when sailed into, and the patch thins out over a few seconds instead of vanishing; currents carry the ship and show on the chart once ridden
- [ ] The glimpse happens once on the way back from the hut (silence, flat sea, the figure), then Mara asks why you went quiet
- [ ] Controller: the stick steers by how far it is pushed, A interacts, Y opens the log, Start pauses; B does nothing at sea and backs
  out of a menu; every screen (title, pause, harbour, log, shipyard, cards, the end card) moves its focus by d-pad or stick and A presses;
  prompts say [A], X, RT once the pad is used (test with a real pad in Chrome and Firefox; feel the stick and the rumble)
- [ ] Chart pins: click to pin, the compass follows it, it clears when you arrive
- [ ] Lamp oil: full until the Market opens, then burns only at night (never by day, fog or storm included); with it out a moonlit night still shows the islands, a moonless one is dark but not black; Mara warns at a quarter; empty = dark, no fishing; Market refill and Wick refill work
- [ ] Fishing rings: wreck (snags), night (fading), swell (surging), deep (hold), reef (darting) each show their name and play right
- [ ] The Friday paper (Market, Friday): always the cosy one in the demo (no stains, no "for those still awake"), even near the fog wall
- [ ] Torn sails: full sail in a gale warns, then tears (66% speed, visible holes); patch kit at sea (stop, E), or dock for the sailmaker; kits at the Market
- [ ] Counter melody fades in now and then over the stage-1 band (rare), never at night or in a fight
- [ ] Beaches: shingle (stone dots, three cracks), dunes (holes refill), mud (squares sink) on different treasure isles

## 2. Softlocks and edge cases
- [ ] Accept a delivery before the passenger goal: never stuck
- [ ] Do goals out of order (docking early, skipping the letter)
- [ ] Close and reopen the page mid-game: save loads, tutorial state intact
- [ ] Clear site data: game starts clean
- [ ] Esc / pause / log with every menu open; fullscreen toggles back
- [ ] Hull at 0 hearts: sensible recovery
- [ ] Fog wall turns you around, no stuck position at the edge

- [ ] Harbours: the main pier has nothing moored at it; the rowboat and the fishing boat are at the side jetty; you can sail in, moor
  and leave from every side without getting stuck

## 3. Text and feel
- [ ] Read every Mara line aloud once: short, charming, no spoilers
- [ ] Typos pass on harbours, rumours, bottles, encounter cards
- [ ] HUD text stays minimal (no gold on the HUD: it is in Orders and at harbours); toasts never overlap important text
- [ ] No test tools: no dev bar, F6-F9 and `?dev=1` do nothing in the demo file
- [ ] `?dev=1&dread=0.9&threads=all` on the demo file changes nothing: no dev bar, the sea stays sunny, no thread wakes
- [ ] Only the seven early hand-made places exist (the Grey Tooth, the Drowned Bell, Hollowgreen, Wick's Rock, the Ribs, Glass Lagoon,
  the Halved Isle); where the Sunken Street, the Customs Pier, the Fort and the rest stand in the full game there is open water
- [ ] Going ashore at the Drowned Bell, the Ribs, Glass Lagoon or the Halved Isle adds the place's note to the log and no line in another hand

## 4. Technical
- [ ] Open the demo html in Chrome, Firefox and Safari (desktop) and on a phone
- [ ] Console has no errors during a 15-minute run
- [ ] Frame rate acceptable on a normal laptop (no GPU spikes in harbours)
- [ ] File size of the zip is reasonable (< 10 MB); loads in a few seconds
- [ ] Fullscreen works inside the itch.io embed (set viewport 1280x720, enable fullscreen button)
- [ ] Mouse capture / keyboard focus works in the embed (click inside first)

## 5. Sound (decide now)
- [ ] The demo ships with sound (decided). Final mix done in the dev build (F8), `volumes.json` saved, demo rebuilt
- [ ] Listen through the whole demo once with headphones: loops are seamless, no clipping, gulls/coast/rain are not annoying
- [ ] Music: silent until the first quest, then the band builds up one instrument per quest, plays in changing line-ups, the two guitar arps never overlap; muffled tune in taverns; battle layer during a raider fight
- [ ] Noon near Tama: the swell lies down for a few seconds while the bell swings, then comes back
- [ ] Noon at Tama: the bell in the belfry swings once and you hear one stroke of the band's bell; no other bell sounds anywhere
- [ ] Weather: light rain and a storm look and sound clearly different; distant thunder now and then in strong rain
- [ ] Voice blips are soft enough not to notice after a minute
- [ ] Pause > Settings: Shake, Wobble and Flashes switch and are remembered after a reload; with reduced motion set in the system they start Off
- [ ] Sound and Music toggles and the three volume sliders (Music, Sea/rain/gulls, Effects) in Pause > Settings > Sound and music work, and are remembered; first click starts audio in the itch embed
- [ ] Say "sound on" on the page

## 6. Naming and branding
- [ ] Title everywhere says HOIST (tab title, file name, page title); repo/internal names do not matter
- [ ] Short description (one sentence) and tagline
- [ ] Cover image 630x500 and screenshots (intro, sailing, harbour, shipyard, encounter, hut)
- [ ] Optional: GIF of the intro cinematic

## 7. Feedback and survey
- [ ] A form that really collects answers (Google Form / itch comments); the survey artifact can only copy answers
- [ ] Link on the itch page and in the end card (optional)
- [ ] Note that saves live in the browser; clearing data erases them

## 8. itch.io page
- [ ] Zip with `index.html` (rename the demo file), kind of project: HTML, "played in the browser"
- [ ] Viewport 1280x720, fullscreen on, mobile off (or "best on desktop")
- [ ] Description: what it is, how long (about 30-60 min), controls, tips, known issues
- [ ] Controls table (A/D steer, W/S sails, E interact, M log, Esc pause)
- [ ] Tags: pirate, sailing, exploration, low-poly, ps1, horror (hint only), cozy
- [ ] Visibility: draft, test on a private link first, then public

## 9. Launch
- [ ] One test run from the live itch page, by someone who has never seen it
- [ ] Reddit post (see earlier notes), reply to comments in the first hours
- [ ] Keep a list of feedback; tag blockers for a quick patch

## 10. Added since the last checklist pass (check each once)
- [ ] Handling: the rudder barely turns at a standstill, turns slide briefly, the hull carries a little after letting go; oars still turn easily
- [ ] The ship floats with weight (lags waves, heels, bow lifts, spray in troughs); wake V and bow wave; other ships float and leave wakes
- [ ] Waves low by islands, bigger in open sea; sets of bigger and smaller waves in calm weather
- [ ] Ocean design Chop facets by default; Ocean / Night / Lamp buttons in Pause > Settings > Display work and are remembered
- [ ] Night: moon phases (new moon pitch dark with no moon, full moon moonlit); candle lamp by default; L puts the lantern out
- [ ] Lantern upgrades let you see further at night and in fog while lit
- [ ] Storms: readable sea and horizon, storm wall rising upwind before and during a storm, sail strain only in real storms
- [ ] Shores: breaking foam lines, seabed and fish shadows in the shallows, rain rings; sun/moon glints twinkle in place (no racing)
- [ ] Fog wall and fog bank: lost in fog (white-out, no helm), the ship drifts back out; no current leads into fog
- [ ] World hints: the Kestrel (posts line up on the Tooth and the Bell; cairn drawing, tales), a wreck on a lonely isle, smoke on some days, the dusk watcher at Tama, birds at dusk/dawn
- [ ] Dig beach: the arch's shadow follows the sun; on a noon-riddle isle the chest is under the noon tip
- [ ] Shops: shipwright cards (now/next, opens tags, short-by, buy flash), market gauge and kit pips, scroll
- [ ] Passengers and bottles: new lines appear; nothing explains the horror


## 11. Interface fixes after the UI critique (check each once)
- [ ] Log: the tab row is in the same place on the Map page and the book pages; clicking beside the book does not close it
- [ ] E at a shore, wreck or landmark while still moving: "Dropping anchor...", the ship stops in a few lengths, then the action starts by itself
- [ ] Dig, fishing, salvage, patching: the ship does not drift; the dig is never cancelled by drift
- [ ] Perrin's letter: "Take it" lays the letter open on the board; M then opens the log on the Riddles tab
- [ ] Greyed signs, buttons and log tabs can be read, and a click gives one line
- [ ] Mara's box is bottom left while sailing; Sails, Wind, Hull, Cannonballs and Lamp oil each show their name once

## 12. Three small wrong things (each once per voyage; the third oar was cut, CANON 2026-11-12)
- [ ] First passenger: fare doubled as "two berths", the harbourmaster asks for the other one
- [ ] A night catch with a hook already in it; the fishmonger's line when it is sold
- [ ] Second treasure beach: one hole there already, over the chest; Mara's "Lucky us"

## 13. Shorter chain (check once)
- [ ] Chapter IV has four goals (tavern, Perrin's note, carry his sealed letter to a harbour, the second riddle); Odd jobs, Salvage rights and the raider are in the log under Optional and complete themselves
- [ ] A save from before the change loads on a sensible goal

## 14. Three bookmarks and the slip (check once)
- [ ] Log: Chart, Orders, Ship's book; at the very start only Chart and Orders; nothing greyed
- [ ] The tracker and the first entry on Orders say the same three lines: what, where, which way and how long
- [ ] After taking Perrin's letter, M opens Orders with the riddle on the right page and Mara answers
- [ ] The Catch book (Ship's book): caught fish show their portrait and numbers, heard-of fish a shadow and the hint, unknown ones a faint
  shadow; no dark fish card before one is caught
