# OST sketches: a theme for every harbour and for the places that carry the story

Asked for by the owner on 2026-12-24: melodies based on the songs already in the game, to be reworked in FL Studio into the soundtrack.
72 sketches: 33 for the harbours, 21 for places, and 18 for the big seas (2026-12-27: numbers 55 to 72, each sea's tune by day, in harbour and by night; `docs/proposals/seas/SEAS.md`). `PIECES.md` lists each one with its idea, its chords and who plays when.

**Nothing here is in the game**, and nobody has listened to it yet: the notes were checked by a program, not by ear.

## What is in the folder
- `midi/arranged/`: the pieces as they should be heard, 58 seconds each. Instruments come in and go out every 4 bars.
- `midi/all_parts/`: the same notes, but every part plays whenever it has music. Use these to export stems the game can switch on and off.
- `PIECES.md`: the list.
- `tools/ost/`: the written melodies (`themes.py`) and the script that makes the files (`python3 build.py`; needs `pip install mido`).

## The rules every piece keeps
- **99 BPM, 4/4, 24 bars, 58.18 s**: six phrases of 4 bars, the same phrase the game changes its line-ups on.
- **The game's own four flats.** Every piece starts from the notes of your F minor, heard from another home note, so two pieces can cross-fade:

| Water | Home note | Colour | Where it comes from |
|---|---|---|---|
| Home | A flat major | bright, whole band | your main pluck theme, in major |
| Free Cays | E flat with a flat seventh | 3-3-2 rhythm, guitar, violin, steel drum | your Free Cays guitar and violin |
| Crown | F minor with an E natural | harpsichord, oboe, horn, snare | your tavern chords (Fm, E flat, D flat, C) |
| Reef | F minor, sometimes a D natural | stamping bass, concertina, fiddle | your raiders' bass, the Sandbar fiddle |
| Lantern | D flat | reed organ, celesta, bell; "two long, one short" | the children's rhyme in `customs.js` |
| Drowned | F with a G flat | glass, choir, long rests | your stage-3 pluck (C-A flat, D flat-G flat) |

- **The further out, the emptier.** G flat, the deep's note, is rare near home and common far out; the Drowned tunes have the most rests. A few pieces borrow an A or B natural.

## What was read from your stems
There were no MIDI files, so the stems were transcribed by a program. The bass, the pluck and the tavern came out clearly; the violin and the two fiddles only roughly.
- Main theme (`s1_pluck`): C A♭ B♭ C E♭, F E♭ C A♭, D♭ C A♭ F A♭, C B♭ A♭ G, over Fm, Fm/A♭, D♭, D♭/F.
- Tavern: Fm, Fm, E♭, E♭, D♭, D♭, C, C, then A♭, E♭, Fm, C twice, with the chord on beats 2 and 4.
- Bell: F at the top of every 4 bars. Hut: C against B. Stage 3: C-A♭, D♭-G♭.
- The Two Players' piece opens with the eight notes the captain hums at the Table (F A♭ C B♭ C A♭ B♭ F, `endscenes.js`).

## In FL Studio
1. Import a `.mid` (File, Import, MIDI file, one channel per track). Set the project to 99 BPM if it does not follow.
2. The tracks are named. **Your own sounds** go on: Pluck, Shaperbox chords, Bass, Guitar arp, Bell, Drums, Fiddle, Violin, Strings, Pad, Sub drone.
3. **New instruments** have an `.sfz` of the same name in the SFZ pack (sent separately, not kept in the repository). Unpack it, keep the
   `samples` folder beside the `.sfz` files, and drag the `.sfz` onto sforzando. One sforzando per track.
4. Drums use General MIDI notes: 36 kick, 37 rim, 38 snare, 39 clap, 41 low tom, 42 hat, 54 tambourine, 56 cowbell, 60/61 bongos, 63/64 congas, 70 shaker, 75 claves, 76/77 woodblocks.
5. Fades are only in the velocities, so no volume automation is left behind. Everything sits exactly on the grid; the human timing is yours to add.

The SFZ pack is cut from FluidR3 GM (Frank Wen, MIT licence; keep the licence file with it) by `tools/ost/sfzpack.py`. Any other SFZ or SF2 can take a part's place.

## If they go into the game later
- **Length:** RULES 26 says 16 bars for a stem. These have 24, because the owner asked for about a minute. In a harbour the sea's music steps aside, so it does
  not matter there as long as a piece starts on a phrase. To lock one to the 16-bar band, use phrases 2 to 5: 16 bars, 38.79 s.
- **Size:** `public/audio/` is 19 MB today. Eight stems for every harbour would add well over 100 MB. One mix, or two or three grouped stems (tune, chords, rhythm), is the realistic way.
- **Hooks:** today every harbour plays the same tavern song. A theme per harbour needs new code in `audio.js` and `layers.js`.

## For the owner to decide (nothing here is canon)
- **Harbour Monia plays Port Monia's tune** a beat late, over the wrong chords. **Isle of Taa** is Tama's theme with holes, **Isle of Velo** half remembers Velto. The names are the game's; the musical link is only a suggestion.
- **At the Table** the choir sings seven of the eight hummed notes and leaves out the last.
- **The hut** has no new piece: it has your own theme, heard once.
- The Drowned harbours go on without end. The seven nearer ones have their own piece; `33` is one piece for all the rest.
