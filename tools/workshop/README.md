# The HOIST Workshop

Four tools on one page, built from the game's own code. The game does not have to run, and nothing here changes the game by itself.

```bash
npm run workshop
```

opens it on http://127.0.0.1:5180. `npm run workshop:build` makes the version that is published as a page.

## Objects
Every ship, building, harbour, island, hand-made place, person and animal the game can draw (about 550), taken live from `src/`.
- Look: the game's own rendering, sharp, colour only, clay, wire, shadow; the hour, the sea, dread as a slider and as five pictures side by side.
- Put as many as you like on the stage, with the Gull or a person for size. It says what touches, how wide the gap is, and where the ship would be pushed off.
- Mark an object or a single piece: keep, needs work, ask. Write a note.
- Change pieces: colour, texture, size, shape, place; add details; take pieces away. Alike pieces can be changed together.
- **The change sheet** lists all of it with the file and line that draws each piece. That is what gets built into `src/`.

## Story
The story as beats joined by "needs" and "leads to". Goals, clues, places, endings and the like are read from the game; the joins between them are written in `src/story/links.js`, each with a `proof`: a piece of code that must still be there.
- Map, play it through (choose, see what opens and what closes), decisions, loose ends, changes.
- Change, move, add or remove a beat and the others readapt: chains close up, parts move later, thresholds come down, names follow. What cannot be decided by a rule is flagged "read again", with a proposal.
- `npm run workshop:story` checks it: every beat can happen, every ending can be reached, which storylines lead nowhere, and whether the code still matches. `--sheet` checks the saved changes, `--try` thousands of random edits.
- It proposes. Only the owner decides canon (RULES 1), and open items in CANON section 8 are not filled in.
- **Not in it:** ambience and omens, most named islands' small stories, the newspaper, single lines of dialogue. A new storyline has to be added to `links.js` by hand.

## Impact
What a change to a model, an animation or a number does to play: collision, reach of E, how the Gull sails, neighbouring places, size and cost.
- **My changes in Objects** measures the edits made in the first tool at once, and names the other places drawn by the same code.
- **The game, before and after** shows the last report. Make one with

```bash
npm run workshop:report
```

  It compares uncommitted changes with the last commit or, if there are none, the last commit that touched `src/` with the one before it. Add a commit to compare with that. It writes `docs/workshop/impact.md` and `.json` and fails if something breaks play. It needs Playwright and starts its own browser: do not run it beside `npm run smoke`.
- **Not measured:** feel, sound, story, and what only happens over time in the running game. It names changed rule files, and says when a number changed whose effect it cannot know.

## Voyage
Sails the whole game many times in a second or two, with four kinds of player (follows the story, explores, trades, plays badly), and shows how it paces, pays and hurts.
- One voyage as a timeline: story, places, finds, purchases, raiders, set-backs, gold, dread, hull. Stretches of more than 8 minutes with nothing new are shaded.
- All players side by side, what stands out, what each kind of work and each crate brings, which harbours anybody reaches.
- Change prices, pay, wages, raiders, speed, the length of a day or the distances: it sails again and says what that does, leaving out what is only chance.
- Changes saved in the Story tool are sailed too, so a story edit shows what it does to the pace.
- `npm run workshop:voyage` does the same on the command line: `-- --set good:timber=1.25 --set upgrades=0.8` (factors), `--sheet` (what is saved), `--runs 48`.
- **Read from the code:** the map, prices, costs, rewards, what the boards offer, raiders, stores. If a number is no longer found, the page and the check say so.
- **Invented:** the players and everything under "What is assumed" (how long a riddle takes, how often a shot hits). Correct them after a real playtest; the results are only as good as these.
- **Left out:** steering and wind in detail, hands and their wages, dice, haggling by a harbour's mood, the follower, the floating market, local life. It cannot tell cosy from dull.

## Where things are kept
In the browser, and with the dev server also as `docs/workshop/<objects|story|impact|voyage>.json`. The published page keeps them in its private database.

## Files
`lib/` reads the game without a browser; `src/objects`, `src/story`, `src/report` and `src/voyage` are the tools; `src/story/engine.js`, `src/report/diff.js`, `src/voyage/model.js` and `summary.js` are pure and shared with the command line; `probe.html` is the page the report measures in.
