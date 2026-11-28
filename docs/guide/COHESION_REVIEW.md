# Cohesion review of the HOIST field guide (2026-11-28)

An independent read-only review (a Sonnet agent) of `docs/guide/hoist_guide.html` against the code. Its accuracy errors (A) have been
corrected in the guide; its cohesion findings (B) are listed in the guide's "Seams" section and below, for the owner.

**Verdict: 7/10.** The spine holds and is verified in code: Perrin's chapter VI letters point to the gear sites, the gear clues read
the waters, three read waters open the 1950 wall, the Table follows; the motifs recur (ledgers, "lower in the water", the bell, the
blue door). The weakness is the late layer added 24 to 28 November: charters, Haven Hesk's works, patrons, hands, residents and fragments
are loops that feed neither the Table nor the questions, and the Charter Road does not do what it claims.

## A. Guide errors (corrected)
1. Gates: after the first throw only two walls bite, 1650 (Lantern 2 and Hull 3 or Sails 3, or one of four ways) and 1950 (three waters
   read). The ring checks below 1650 are met by sailing there (objectives.js gateRadius: max(strataGate, 1650)).
2. The fourth way through the 1650 wall is a Guild light just inside the wall that lies still at night; the Halved Isle's light is separate.
3. Perrin's regional goals complete on the water's gear clue (regionSeen), not on the places the letters describe.
4. The Kestrel is a rope dive with E, no gear, from the start.
5. The Lid is hinted by Perrin's goal hints, pier rumours and the gear sites' look lines (not "nothing says so").
6. The deep counts as a region for the Lid once any lost-sailor clue is seen.
7. R.'s letters: a bottle in that water is the letter about one time in three (LETTER_P 0.35).
8. The Dark Tower's clue lengthens the time before the Eye opens (140 to 200 s).
9. Mara's memory pieces come in order: the fourth waits on the third (the Sunken Street).
10. Glass Lagoon and the Ribs: the ship's boat is a third way in.
11. The Charter Road's no-foundering never applies (its water never reaches foundering dread).
12. Just past the Sunken Street the ship is silently turned back (storybeats.js).

## B. Cohesion (for the owner)
- **Reachable:** no hard soft-lock found. The Table, the hum and Your Seat are reachable; the Table needs the first throw.
- **Late-only threads:** the Drowned start about 1750 out, behind the 1650 wall; the Colour and the Hollow Harbour pick Drowned sites
  first, so a save that wakes both has two of three threads late-only. Fix: tell the owner, or keep one thread site inside 1650.
- **The Lid's hint:** the gear route is cheap (bell 150, boat 120) but told only through Perrin; a captain who skips him gets only look
  lines. Fix: a pilot's saying for the 1950 wall, as for 1650.
- **Haven Hesk** is lost for good after about 16 days away (by design; never recoverable).
- **Loops that feed nothing:** Q2, Q4, Q5, Q6, Q7 do nothing at the Table beyond the "three at level 2" count; residents, fragments,
  patrons, hands and charters have no payoff beyond their own; the lost sailors and the home wrong things count once per region.
  Real ties: Hesper to Old Sabe; the High House's pact resets the hut; salvage feeds the bell thread; the follower and the blue lamp.
- **Order:** Mara's village painting (a harbour fragment) can come before her memory pieces 1 to 3. Fix: gate it on her third piece.
- **Contradictions:** the Charter Road leads to the Sunken Street, not toward the Table (owner to decide); the upgrade cards still
  promise old gates; Hesper's "Sabe in Galra" is hard-coded while Sabe's harbour is seeded; CANON 2026-11-13's "any clue reads a
  region" is superseded by 2026-11-23 and should be marked.
- **Blocked by CANON section 8:** the ending texts, Perrin's resolution, the epilogue lines, the thread clue lines.

## Top fixes, ranked
1. Correct the guide (done).
2. Decide where the Charter Road leads, or drop its no-foundering claim.
3. A pilot's saying for the Lid that hints at the bell and the boat.
4. Gate Mara's village painting behind her pieces.
5. Give the Drowned threads (or the charter) a payoff or reach inside 1650.
6. Tie residents, fragments, patrons or hands into the question ledger or an ending line, or accept them as flavour.
7. Fix "Galra", the stale upgrade card texts and the stale CANON line.

Not verified by the reviewer: harbour positions and yards for seed 1337, the Colour and Hollow site draws, the Edge and Eye timing near
the Table, the hut and Haven UI.
