# Audio guide

HOIST and its renderer live in `tools/hoist/` (owner, 2026-11-15; see its README). Mentions of Chaos_Grain below say where things
came from; the WAV masters stay with the composer (RULES 27).

**Sound is on.** The game loads only the cues listed in `CUES` (`src/audio.js`): the stage-1 band and battle layer, the tavern,
the dread stems (`s2_*`, `s3_*`), the recorded sea, rain, storm, thunder and forest, the coast and gulls, and thirteen interface effects (still the
synthesised placeholders). Everything else the game asks for is silent on purpose (see "One-shots" below). To use your own sound,
overwrite the file with the same name; to bring a sound back, add its name to `CUES` and its file to `public/audio/`.
`python3 scripts/single.py` builds the single-file games: `pocket-pirates-dev.html` carries every file in `public/audio/` and `volumes.json` (plus the mixer on F8, the sound studio on F9, the dev bar at the top for the hour and the quest, and the test keys 1-4 dawn/noon/dusk/night, , . quest back/forward, F6 weather, F7 finish the quest); the demo files were removed 2026-12-15 (RULES 29 retired). Names must match exactly; `.ogg` preferred (`.mp3`/`.wav` also work).
The pause menu has Sound and Music toggles.

## Music map (what plays where)
| Where / when | Music |
|---|---|
| Before the first quest | nothing (sea, weather, gulls, coast) |
| Stage 1 (dread < ~0.2, within ~440 units of Tama), open sea, day | the stage-1 band `s1_*`, one instrument more per quest, in changing line-ups, silences and solos |
| Same, dusk to daybreak | the night version `n1_*` |
| Free Cays waters, dusk to daybreak | the somber guitar `fc_night` and violin `fc_violin` instead of the night band and pad: alone or together, in slow swells with long silences |
| Stage 2 (dread ~0.25-0.5), open sea | `s2_*` |
| Dread 0.45-0.9 | stage 3: `s3_bass`, `s3_bell` (bent), `s3_pluck` (2026-11-15, in place of `music_3`) |
| Dread 0.9-0.94 | nothing (only the sea) |
| Dread 0.94 up (full by 0.99) | stage 5: `s5_drone`, `s5_bell` (low), `s5_drums` (2026-12-04) |
| Dread over 0.36, anywhere | now and then the dark rustling `rustling_dark` (ambience), 25-60 s at a time |
| Fog down, dread over 0.3 | now and then the dark drone `dark_drone`, one slow swell panning in from a side and out again |
| A raider fight (cannons out) | the battle layer `s1_raiders` on top, the whole band |
| By any shore | the sea music eases down to 40% |
| In a harbour / in the tavern | the tavern tune `tav_*`, muffled (fainter elsewhere in the harbour); the sea music steps aside |
| Near and in the hut, first visit only | the hut's theme `s4_*`, nothing else |
The dev build's dev bar (top) sets the quest, the hour and the dread, so every row can be heard on purpose.

**OST sketches (2026-12-24, not in the game):** `docs/ost/` holds MIDI themes for every harbour and 21 story places, for the composer to rework in FL Studio. Today every harbour still plays the one tavern song.

## Player volume sliders (pause menu)
The pause menu stays short (Resume, Captain's log, Ask Mara, Settings, Controls, New voyage; **Settings > Sound and music** is the panel below). **Sound and music** opens its own panel with the Sound and Music on/off toggles and three sliders: **Music**, **Sea, rain, gulls** (every loop that is not music: sea, rain, gulls, coast, forest) and **Effects** (one-shot sounds). They are 0-100%, saved in the player's settings, and multiply the mix made in the dev mixer (`AudioBus.userVol`, `ambBus`, `sfxBus`, `musicBus`). The sound plays for a moment while a slider is dragged so the level can be heard even though the game is paused.

## The music rests (`SeaLayers.rest`, end of `update` in `src/layers.js`; 2026-12-04)
Owner: "the music shouldn't play the whole time, especially not later in the dread stages; I want some pauses in between so only the sfx can
be heard". All the sea's music (every stage, day and night, the night piano and pad included) plays for a while, fades out over about 12 s and
leaves only the sea, the weather and the effects, then fades back in over about 15 s. The deeper the dread, the shorter the music and the
longer the rest: bright sea 2.5-4.5 min of music to 30-60 s of rest; top of the dread 50-110 s of music to 1.5-3 min of rest (eased between,
dread 0.2 to 0.95). Not in a fight (the battle layer and band come back at once), not while the tune steers you out of fog (L9), not over the
Free Cays' players or the kept tune; a newly arrived instrument is always heard come in. The tavern and the hut are not touched. The dark drone
and the rustling go on in the rests. Checked headless over a simulated hour: music 83% of the time in stage 1 (with the band's own quiet
scenes), 71% in stages 2-3, 46% in stage 5 (silences up to about 2.5 min), 100% in a fight.

## The sound mixer (testing volumes in the game)
Open the game with `?dev=1` (e.g. `http://localhost:5173/?dev=1`), then press **F8** (or Pause > Sound mixer).
A panel opens on the right while the game keeps running:
- a slider (0-200%) for every sound, plus MASTER and MUSIC for everything at once;
- **play** fires a one-shot; **solo** plays one loop on its own (everything else goes quiet) until you press it again;
- rows turn green and get a bar when the game is playing that loop right now, so you can sail around and hear the mix in context;
- **All to 0%** sets every sound to 0% (MASTER and MUSIC stay) so you can build the mix up one sound at a time; solo and play still let you hear a sound at 0%. **Reset all** puts everything back to 100%;
- slider changes are kept in your browser; **Save volumes.json** downloads them. Put that file in `public/audio/` and they
  become the game's volumes for everyone (100% = the file as it is, so only changed sounds are listed). Rebuild
  the single files afterwards and `pocket-pirates-dev.html` carries your mix.

## Key and theme
**As built (owner, 2026-11-14; RULES 26):** the music is stems from one session, **16 bars at 99 BPM, 4/4, F minor**, all the
same length (38.79 s). A new stem matches that. The D plan below was the earlier intention and is kept only as a record; it is out of date.
- (Earlier plan, superseded) **Home key: D (D minor / D Dorian).** Bass note D, home chord Dm = D F A. The core motif is D - G - B (the B natural is the Dorian lift). Sailor-music feel: a held or repeated D bass, 6/8 or 2/4, accordion, fiddle, tin whistle, ukulele.
- **Every stage loop is written in D** so the cross-fades stay musical: bright stages in D major / D Mixolydian or the same melody over Dm, dark stages stay on the D drone with the third dropped (D - A), a flat 2nd (E flat) or a tritone (A flat) added.
- Chords (D Dorian): Dm, C, G, Am, F, Bb. Shanty: Dm - C - Dm - C. Dorian: Dm - G - Dm - Am. Longing: Dm - Bb - C - Dm.
- (Superseded) Tempo was not fixed then; it is now 99 BPM in 4/4 (above).

## Tone: "shanty that slowly forgets how to be a shanty"
Pick one short, simple melody (8-16 bars). Play it five ways, one per dread stage. The *same* tune
getting stranger is scarier than new horror music.

| Stage | Music | Ambience | SFX flavour |
|---|---|---|---|
| 1 Home | Major key, ~100 bpm, accordion/fiddle/tin whistle, steel drum, light percussion | gulls, bright surf, rigging, distant harbour chatter | wooden, crisp, friendly |
| 2 Off | Same tune, a little slower, one instrument drops out, a note is slightly flat | gulls stop; just surf and a creak | same, a bit too quiet |
| 3 Wrong | Detuned, minor 2nd/tritone creeping in, music-box or toy piano | wind with a faint hum, distant wood knocks | wet, muffled |
| 4 Eerie | Fragments only: slow drone, sparse notes, lots of silence, reverb tails | low foghorn, dripping, breathing-like surf | hollow, long reverb |
| 5 Cosmic | Sub bass (30-45 Hz), reversed/pitched-down shanty, endless descending glissando | deep "whale-like" tones, static, whispers | distorted, pitch-dropped |

## Instruments and FL Studio (soundtrack plan)
(Composer brief from before the stage-1 stems; kept for the later stages.) The game now plays the stage-1 band for the bright sea and `music_3` for the middle; the placeholder `music_1/2/4/5` are gone. New loops for the deep stages would go in as `music_4` / `music_5` (one loop per dread stage, same tempo, cross-faded). Build the dark loops from the **same instruments** as the bright one, detuned and degraded, so the world sounds like it is forgetting the tune.

### By stage
| Stage | Instruments |
|---|---|
| 1 Home (cosy) | **Steel drum** (main melody), ukulele or nylon guitar, marimba/kalimba, accordion or concertina, tin whistle or low flute, upright bass or soft pizzicato cello, light percussion (shaker, bongos, woodblock, cajon) |
| 2 Off | The same, a little slower: drop one instrument, one note slightly flat |
| 3 Wrong | Detuned **music box or toy piano**, bowed vibraphone/crotales, tremolo strings, reversed marimba or steel-drum hits as risers |
| 4 Eerie | Waterphone, singing bowls, glass harmonica, cello/bass drone, filtered "ah" choir pad, a rare distant bell or gong, lots of silence |
| 5 Cosmic | Sub bass drone (30-50 Hz), the shanty pitched down and bitcrushed, granular pad made from waves or gulls, dissonant string clusters (minor 2nd, tritone), pitch-drifting choir, metallic scrapes, low heartbeat drum near the Eye |

### Other moods (cues for later)
- **Night:** celesta, music box, glockenspiel, felt piano, warm pad, long gaps between notes (no night bed in the game at the moment; a night music variant is optional).
- **Dawn / dusk:** solo flute or tin whistle over a soft pad / slower accordion or low strings.
- **Harbours:** one signature instrument per village (mandolin, fiddle, hand pan, banjo, small bells). Tavern: fiddle, accordion, claps, stomped bass drum. Shipyard: woodblock and hammer taps in a gentle waltz.
- **The hut and the Lady:** waterphone, singing bowls, one detuned music-box note, whispered pad.

### FL Studio tips
- Free sound sources: Spitfire LABS (steel drum, music box, celesta, pianos, strings), Vital (pads and drones), FLEX presets.
- Built-in: Sytrus or Harmless (pads), Pitcher / Fruity Pitch Shifter (detune), Gross Beat (stutters, tape stops, slowdown), Fruity Granulizer (textures), Hyper-Reverb or Fruity Reeverb 2, Distructor or Fruity Love Philter for the dark versions.
- Look: PS1 style, so a little lo-fi (bitcrush, 22-32 kHz, faint tape noise) suits it.
- Workflow: one core theme of 4-8 notes, five seamless loops of 1-2 min in the same key, export stems (melody, pad, bass, percussion) if possible so layers can fade later.
- Export: `.ogg` (or mp3/wav), loop-tested with no click, about -14 LUFS for music; then balance in the F8 mixer and save `volumes.json`.
- New music now goes in as stems (16 bars at 99 BPM, F minor, the same length as the rest), rendered through HOIST with `HoistLayers` (`tools/hoist/`, see its README; it came from the Chaos_Grain repository) and encoded to `.ogg` in `public/audio/` (see the sections below for the cue names).

## Stage 1 on open sea: one instrument per quest (`src/layers.js`)
Six stems from one 16-bar loop at **99 BPM, 4/4 (38.79 s)**: `s1_bass`, `s1_shaperbox`, `s1_pluck`, `s1_drums`, `s1_bell`, `s1_guitar`.
They are stage 1's music (the old placeholder `music_1` is gone).
- **Rendered through HOIST** at FAIR WEATHER, one stem at a time, as seamless loops of exactly the same length (`tools/hoist/Tools/HoistLayers.cpp`,
  `HoistLayers <stemdir> <outdir> stage1`; less sway on bass and drums, more space on the bell). WAV masters stay with the composer.
- **The game starts silent.** The first main quest brings in bass and shaperbox; every quest after that one more instrument
  (the order of the last four is shuffled once per voyage). A new one fades in over about 30 s. The band grows a little louder as it fills
  (measured in game 2026-11-15: about -35 LUFS with two, -28 with all six; the sea about -36 slow and -28 at speed) but stays in the
  background. The night follows the same build-up: at the first quests it is no fuller than the day.
- **Never the same twice: scenes.** Once three or more instruments are in, the band plays in scenes that change on a 4-bar phrase
  (9.7 s): the full band (3-5 phrases), then one or two line-ups of only two or three (2-4 phrases each), then the full band again.
  A line-up is never one of the last four and shares at most one player with the one before, so it goes e.g. bass + pluck, then
  guitar arp + drums + bell, then shaperbox + bell. A small line-up plays a little louder than the same voices in the full band.
  A newcomer always arrives in a full-band scene (its fade-in plus three phrases). On top, each stem swells gently (75-100%) and
  wanders slowly around its own place in the stereo field (bass and drums near the middle, the rest spread out).
- **Quiet stretches:** now and then the band stops altogether for 1-3 phrases (only the sea), or one instrument plays alone for 2-3 phrases (never the drums on their own); never two quiet stretches in a row.
- **Two guitar arps:** `s1_guitar2` is a second take of the arp (4 bars, played four times to the loop length, through HOIST with
  the same settings, F minor like the band). One of the two plays in the guitar's place; they swap after 2-7 phrases (chosen at
  random every time, so no pattern), starting just before a phrase so the new take comes in on the downbeat. They never sound
  together: the leaving take fades out in 0.3 s and only then does the other fade in (0.5 s).
- **Three plucks:** `s1_pluck3` ("off the beat", `Pluck_off_the_beat.wav`, +4.5 dB to match before HOIST, -26.6 LUFS) joins the
  rotation: after 3-8 phrases the melody moves to another of the three takes at random, never the same twice in a row, never
  two at once. 20-minute simulation: 302 / 289 / 239 s heard, 22 changes, no overlap.
- **Two plucks:** `s1_pluck2` is the composer's variation of the main melody (`Pluck_variation.wav`, raised 6.3 dB to match the
  original before HOIST, same settings, -26.9 LUFS like `s1_pluck`). It swaps with the pluck exactly like the arps (holds 3-8
  phrases, swaps just before a phrase, never both at once).
- **The counter melody** (`s1_counter`, from `Counter_melody.wav`, 16 bars, through HOIST at FAIR WEATHER with a little more space:
  TIDE 0.24, MIX 0.52; -27 LUFS like the other stems). Not part of the scenes: it rests for 2.5-5 minutes, then (once four or more
  instruments are in, by day, not in a fight, while at least two instruments play) it fades in slowly over ~12 s on a phrase,
  stays 3-5 phrases and fades out over ~14 s. In a 20-minute simulation it came in four times, about a minute each (~18% of the
  time). Its own place in the stereo field: a little right of centre, wandering slowly.
- **Heard over the waves:** all six share one soft low-pass (about 1.5-3 kHz) that moves with a slow swell, together with a small level
  lift on the crest, and closes further in strong wind.
- **Open sea:** right by a shore (within about 60 units) they ease down to 40%, slowly. They carry the whole bright half of the
  sea, day and night: full up to dread 0.36 (about 975 units from Tama, deep in the Trade Belt), then they fade out by 0.45 (the Belt's
  edge, 1150) while stage 2 comes in (owner, 2026-11-27; `audio.js MUSIC_BANDS`).
- All stems start on the same sample (they wait silently until all six have loaded), so they stay locked together; the Music of the Fog
  playback rate applies to them too. The F8 mixer has its own group for them.
- Test: `?dev=1&musicpace=5` makes the fades and swells five times faster.

## Stage 2 (`s2_*`, in `src/layers.js`)
Dread stage 2 (GREY SKIES): `s2_bass`, `s2_drums`, `s2_guitar`, `s2_pluck` (16 bars at 99 BPM, F minor, the band's length; through
HOIST with more swell and a little tape wow: `HoistLayers game_audio/stage2 <outdir> stage2`). Like the band it plays on open sea
only (falls back by the shore, steps aside in harbours and the tavern). All four together, each swelling gently; now and then one of
drums / guitar / pluck rests for 15-35 s (never two, never the bass). The order through the dread: stage-1 band (and its night
version) up to dread 0.36, stage 2 from 0.36-0.45 to 0.52-0.64, then stage 3 (`s3_*`) from 0.52-0.64 until 0.78-0.9 (`MUSIC_BANDS`). F8 mixer: groups "Stage 2" and "Stage 3".

## The hut, first visit (`s4_*`, `HutMusic` in `src/layers.js`)
Dread stage 4 (THE DEEP): `s4_pluck`, `s4_drone` (sub drone), `s4_drums`, through HOIST with sub octave, ghost tails and whispers
(`HoistLayers game_audio/stage4 <outdir> stage4`; the drone's own loop point clicked, so its rendered loop has a 15 ms fade at each
end). The first time only: it rises over the last ~280 units as you sail up to the hut, plays inside, and nothing else plays meanwhile
(the sea's music and the tavern step aside). Once you have been inside and sailed ~260 units off, the normal music comes back and
the theme is never heard there again (`state.story.hutMusicDone`, `hutMusicTarget` in main.js). F8 mixer: group "The hut".

## Night (`n1_*`, in `src/layers.js`)
A calmer version of the song: `n1_shaperbox`, `n1_strings`, `n1_bell` (16 bars at 99 BPM, same length as the band, F minor,
through HOIST with more space: `HoistLayers <stemdir> <outdir> night`, `tools/hoist/`; WAV masters with the composer). From dusk
to daybreak it takes over from the stage-1 band (about 15 s cross-fade, all three together, breathing gently, as loud as the day band); the band comes back at
dawn. Only once the first quest has brought music. They start on the same sample as the band, so the hand-over stays in time. The
night is 4 minutes now (the day 11.5), about six times through the song. F8 mixer: group "Night".
- **The night pad** (`n1_pad`, from `Night_pad.wav`, through HOIST night: TIDE 0.26, MIX 0.62; about as loud as the four-part night
  band together). The night switches between the **band** (it carries the melody) and the **pad** (calm, long, peaceful), crossing
  over in ~12 s on a phrase, never both for long. A night always opens with the band. On a **calm sea** (wind under 0.45) the pad
  holds 5-9 phrases and the band only 2-4; in **wind** it is the other way round (pad 2-4, band 4-8). In an 8-minute simulation:
  calm, pad 65% of the time; windy, band 70%.

- **The night piano** (`n3_piano`, the owner's `piano_night`, 2026-12-04; through HOIST night settings, set `piano`: TIDE 0.18, MIX 0.58;
  250% in volumes.json so it sits about as loud as the pad). A fourth turn of the night beside the first band, the pad and the second band,
  alone, 3-6 phrases at a time, picked like the bands (the pad still leads on calm seas). Stage 1 nights only; in stage 2 its turn goes to the
  high-dread night band. Checked headless: in an hour of calm night it led about 21% of the time, the pad 47%, and it overlapped the band only
  in the crossfades. In the demo too (no dread in it). F8 mixer: group "Night".

## The dark rustling (`rustling_dark`, `AudioBus.rustle` in `src/audio.js`; 2026-12-04)
Owner: "a loop in dread that occasionally plays". Past the bright sea (dread over 0.36), anywhere: it fades in over about 10 s, stays 25-60 s
while it drifts from a side toward the middle, and fades out over about 14 s; it rests 5-10 min at the edge of the bright sea, 3.5-7 min in the deep (rare, owner 2026-12-04),
and is louder the deeper (60-100%). It is ambience (the ambience slider), not music. As sent, not through HOIST. Full game only (`DEMO_SKIP`).


## Stage 3 (`s3_*`, in `src/layers.js`; 2026-11-15, in place of `music_3`)
The owner's `stage_3_Bass`, `stage_3_Bell_bent` and `stage_3_Pluck` (16 bars, 99 BPM, F minor, the band's length), through HOIST between
GREY SKIES and THE DEEP (`tools/hoist`: `HoistLayers <stemdir> <outdir> stage3`: bass tide 0.25, dread 0.45, mix 0.40; bell and pluck tide 0.45,
dread 0.50, mix 0.60-0.65). In from dread 0.52-0.64, out by 0.78-0.9 (then nothing). The bass holds; the bell or the pluck rests for
20-45 s now and then, so it thins rather than adds. Levels in `volumes.json` (bass 140%, bell 60%, pluck 180%) bring each to about -26 LUFS
like the stage-2 stems. It is locked to the band, so the battle layer stays on the beat over it.

## Stage 5 (`s5_*`, in `src/layers.js`; 2026-12-04)
The owner's `stage_5_Subdrone`, `stage_5_Bell_low` and `stage_5_drums` (16 bars, 99 BPM, the band's length), through HOIST past THE DEEP
(`tools/hoist`: `HoistLayers <stemdir> <outdir> stage5`: drone tide 0.15, dread 0.85, mix 0.35; bell 0.40 / 0.95 / 0.70; drums 0.25 / 0.85 / 0.55).
Only at the very top of the dread (owner): after stage 3 leaves (0.78-0.9) there is silence, then stage 5 comes in from 0.94 and is full by 0.99
(`MUSIC_BANDS` [6], [7]). Like stage 3 it plays day and night on open sea; the drone holds, the bell or the drums rests for 20-45 s now and then.
Levels in `volumes.json` (drone 40%, bell 60%, drums 130%) bring each to about -26 LUFS. Full game only (`DEMO_SKIP`). F8 mixer: group "Stage 5".

## The dark drone (`dark_drone`, `AudioBus.darkDrone` in `src/audio.js`; 2026-12-04)
Owner: "let the dark drone play when the dread is rising and the fog is down, it should just appear occasionally, slowly panning in and out".
The file is one swell that dies away by itself (about 15 s loud, then silence), so it is played as a one-shot, not a loop. When the dread is
over 0.3 and the fog is down (weather fog over 0.4, the Halved Isle's bank, or the chapter's fog wall), one swell comes rarely (owner, 2026-12-04: "not too often"): every
4-8 min at the edge of the bright sea, every 3-6 min in the deep (1-2 min after the fog comes down at the soonest). It fades in over 5 s (no attack), pitch
0.94-1.02, and pans from one side toward the middle and back out over about 22 s. It goes through the sea's music, so it steps aside in
harbour and at the hut. (Before the owner asked for fewer, it came every 40-200 s.)

## The night past the bright sea (`nd_*`, in `src/layers.js`; 2026-11-28)
Owner: "for the night part just play stage 1 night music but with the hoist plugin out on high dread so it sounds more dissonant".
`nd_shaperbox`, `nd_strings`, `nd_bell`, `nd_pad` are the first night band and its pad again, through HOIST at DREAD 0.58-0.60
(SOMETHING'S WRONG almost full: the detune, the flat drift, the dips; THE DEEP not yet, so no ghosts or whispers), TIDE 0.30-0.34, MIX
0.45-0.50 (`tools/hoist` set `nightdread`). Input: the game's `n1_*.ogg` decoded to WAV, since the dry masters stay with the composer; so
they carry the night set's space twice, which is why the mix is lower. If the masters come, render them from those instead. Loudness
matches the `n1_*` files within 0.4 LU (the bell came out 1.5 LU hotter: `nd_bell` 85% in volumes.json).
- Each is its twin's double: the same moves, breath and place in the stereo field, but weighed by stage 2 instead of stage 1, so the
  two hand over as the dread rises (dread 0.36 to 0.45). In stage 2 the second night band's turn goes to this band too (it has no dark version).
- At night stage 2's own stems step aside for it (before, only its drums rested); by day stage 2 is unchanged. Stage 3 nights are unchanged.
- F8 mixer: group "Night past the bright sea". Checked headless (levels only, not the sound): stage 1 night
  n1 band, stage 2 night nd band and no s2, stage 2 day s2 band, halfway both bands at about half.
- Preview: `docs/audio_previews/night_vs_night_high_dread.mp3` (20 s of the night band, then 20 s of the same at high dread).

## The second night band (`n2_*`, in `src/layers.js`; 2026-11-15)
The owner's `somber_night` stems: `Sandbar_fiddle`, `Sandbar_fiddle_2`, `Serum_2_8` and `Bell` (16 bars, 99 BPM, F minor), through
HOIST with the night's calm settings (`tools/hoist`, set `night2`: fiddles TIDE 0.18, DREAD 0.05, MIX 0.58; Serum 0.22/0.05/0.60; bell
0.28/0.06/0.65). Levels in `volumes.json` bring each to about -26 LUFS like the first night band (fiddle 60%, fiddle 2 100%, Serum 20%:
it was cut about 10 LU hotter than the rest, bell 120%).
- **The bell was replaced** (owner, 2026-12-02: a new `somber_night_Bell.wav`, the same four strokes, exported dry and 31.5 s long): padded
  with silence to the loop's 38.79 s, rendered through `HoistLayers ... night2` (bell 0.28/0.06/0.65, the other three stems silent stand-ins,
  their output thrown away), encoded at q5. -27.2 LUFS against the old file's -27.5, so `n2_bell` stays at 120%.
- **The night turns between three:** the first night band, the pad and this band, switched on a phrase and never the same twice in a
  row. On a calm sea the pad is likelier and holds longer; in wind the two bands are. A night still opens with the first band.
- **Inside this band** only two or three parts play at a time (now and then all four); the line-up changes every 2-4 phrases, never the
  same twice, each part fading in and out over about 4 s and swelling louder and quieter on its own (55-100%).
- **Never two bells at once:** each band's bell waits until the other band has gone.
- Measured in game: all four -28.5 LUFS (the first band -27.5, the pad -27.3); three parts -28.9, two fiddles -31.4. Like the rest of the
  night it follows the day band's build-up and keeps out of a Free Cays night. F8 mixer: group "Night, the second band".

## Battle (`s1_raiders`, in `src/layers.js`)
`Raiders.wav` (4 bars at 99 BPM, **F minor** like the band) is played four times to the band's 16-bar length and rendered through HOIST like the other stems (`Raiders_x4.wav` in Chaos_Grain `game_audio/`; it replaced an earlier take that had to be shifted up from E minor). It joins the main theme while a fight is on: cannons unlocked and a raider engaged
or within ~110 units (`inBattle()` in main.js). It comes in within a few seconds, the whole band plays for the fight (no small
line-ups), the low-pass opens a little, and after the fight it lingers and fades over 10-15 s. Same panning, swell and filter as the band.

## Voice blips (`AudioBus.blip`)
Very soft blips while words type out: every third letter of Mara's lines and of villagers' greetings, a 70 ms rounded,
low-passed tone (dark lines lower and duller), a little pitch wobble, never closer than 60 ms.
A little higher and brighter than the sea's rumble (Mara ~470 Hz, villagers ~360 Hz) so they are heard without being loud; peaks about -28 dBFS. Synthesised live (no file); follows the Effects slider; `blip` in volumes.json scales it.

## The tavern (`tav_*`, `Tavern` in `src/layers.js`)
Four stems from the same session (99 BPM, 38.79 s): `tav_bass`, `tav_shaperbox`, `tav_pluck` (pluck stab), `tav_drums`, rendered
through HOIST gently (`HoistLayers <stemdir> <outdir> tavern`, `tools/hoist/`; WAV masters with the composer).
- Quiet and **muffled, as if heard through the tavern wall**: two low-passes in a row (24 dB/oct). Inside the tavern (its tab
  in the harbour, or the dice table) about 1.2 kHz; anywhere else in the harbour (other tabs, greeting, shipyard) about 400 Hz
  and fainter, music from down the street. Silent at sea.
- While it plays, the sea's music (stage loops and stage-1 layers, `seaMusic` gain) steps aside; it comes back as you sail off.
- All four start on the same sample and keep running, so the song carries on while you are away. F8 mixer: group "Tavern".

## Cue list (`public/audio/<name>.ogg`)
**Loops** (seamless; all music loops the **same length and tempo** so cross-fades stay musical)
| File | Notes |
|---|---|
| `sea` | constant water bed under everything; louder as the ship speeds up. Now light ocean waves (Cymatics LIFE Waves Light 3, 19 s seamless loop, about -30 LUFS) |
| `rain`, `rain_2` | **light rain**: two recordings (Cymatics LIFE Rain Light 12 and 2, 39 s / 48 s loops, about -26 LUFS) that cross-fade slowly every 25-65 s so the rain never repeats. Follow rain intensity; they give way to `rain_storm` as it gets heavy |
| `rain_storm` | **a proper storm**: heavy rain drumming on the deck (Cymatics LIFE Rain on Roof 1, 30 s loop, about -20 LUFS). Fades in with storm 0.25-0.6 or rain above 0.75 |
| `forest` | forest bed (Cymatics LIFE Forest 2, 28 s loop), very quiet (30%) while you are ashore on a big forest island (`desc.forest`), and now near **Hollowgreen** (the hand-made forest isle): up to 80% of that level within ~40 of its shore (`forestLevel` in main.js) |
| (`music_3`) | removed 2026-11-15: the stage-3 stems took its place (see "Stage 3" above). Its masters stay in Chaos_Grain `game_audio/dread/`. |
| `gulls` | recorded gull colony (53 s, mono), **not constant**: it calls for about 5-20 s, then goes quiet for roughly 20-65 s (closer to the gulls: longer calls, shorter gaps), with slow fades (`driftGulls` in audio.js). Silent far off, fades up within ~120 units of the nearest circling gull and gets clearer (low-pass opens) as you close in; quieter at night, in rain and storms, gone by dread 0.35. |
| `coast` | soft coastal breeze, small waves and far-off gulls (32 s). Rises over the last ~110 units before any island shore, full while moored or ashore (harbour, greeting, shipyard). Quieter at night, gone in storms and by dread ~0.4 |

**One-shots**
Only these effects (and the tones below) play. Everything else the game asks for (splash, treasure, discover, harbour, cannon, hit, horn, gull, dolphin, whale, bottle, creak, bump, whisper, stage_up, knock, ending, and the other bells: `villagebell` at noon in the other bell villages, `fogbell` in thick fog, `hourbell` on the title) is **silent on purpose**: not in `CUES.oneShots`, so never loaded and never synthesised. To bring one back, add its name to `CUES.oneShots` in `src/audio.js` and put its file in `public/audio/`.

A single-file build (`window.__AUDIO` set) never fetches a sound it does not carry: a listed cue with no inlined file is synthesised.

**Tones** (2026-11-16, audit: these played around the list before, against RULES 25; now they are cues like the rest). Soft
bell-like notes made when they play (`TONES` and `AudioBus.chime` in `src/audio.js`), never a file and never loaded. Each is listed in
`CUES.oneShots`, so the mixer's Effects row has it and taking a name out silences it. They sound as they did.
| Cue | Notes (Hz, length s, level) | Where | Silent twin (RULES 28) |
|---|---|---|---|
| `strike` | 660, 0.35, 0.07 | the bite ring: a strike on the mark (`main.js`, fishing `onStrike`) | the needle flash |
| `strike_gold` | 880, 0.35, 0.07 | the bite ring: a strike on the gold | the gold flash |
| `strike_miss` | 196, 0.3, 0.06 | the bite ring: a miss | the red flash |
| `stone` | 1180 + 1530, 0.35 / 0.25, 0.09 / 0.05 | the dig: the spade hits stone (with a small shake) | the grey hole and the crack pip |
| `find` | 523, 659, 784 a run 90 ms apart, 0.9, 0.12 | the dig finds the chest | the gold box in the hole |
| `fog_note` | 349.23, 466.16 or 587.33 (F, B flat, D), 1.6, 0.2 x nearness, panned to the house | the Music out of the Fog: one note every 9 s from the house that is not there (`thread_mods.js`) | the house and its one lit window |

`bell` (owner, 2026-11-14: Tama's bell is the band's bell): one stroke of the band's own bell, cut from `s1_bell.ogg` (the stem strikes
the same F, with F and A flat partials, every four bars; the stroke at 9.72 s was taken with 5 ms before it, 7 s long, the last 0.8 s faded;
`ffmpeg -ss 9.715 -t 7.0 -i s1_bell.ogg -af afade=t=out:st=6.2:d=0.8 -c:a libvorbis -q:a 4 bell.ogg`). It plays only for Tama's noon bell, at
the top of the bell's swing (`src/systems/noonbell.js`; the swing is its silent twin, RULES 28), louder the nearer you are (out to 260).
One other use (2026-12-03): the bell with no tower (`src/wonders/answer.js`), once, far out in the Shoals at noon: two strokes at rate 0.8
(lower) and 75%, from under the ship; rings spreading on the water from the hull are its silent twin. No new cue.

**The band drops a beat** (2026-12-03, `src/wonders/beat.js`): once a voyage, after the hut, the sea's music skips one beat. `SeaLayers.skipBeats`
(`src/layers.js`) restarts every stem at the next beat, 0.606 s further on, all on the same sample so they stay locked; `t0` moves back by the
same beat so the scenes still change on a phrase; a 6 ms dip on the layers' bus hides the cut. `audio.skipBeats` refuses while the music rate is
not 1 (the beat would be off the grid). No new cue, no file.

`deepbell` (owner, 2026-11-15: the church bell, `Church_bell.wav`, 4.8 s, faded over its last 0.5 s, not through HOIST: it is a
one-shot, and the loop renderer would wrap its tail into its head): the Bell Below thread's strokes, which the story asks you to
count. Played at rate 0.5 to 0.55 (under water: about 8 s long), 2 s apart. Over the reef at low tide, in the scene, and on deck at night
if you took the bell. Its silent twins: the belfry rocks once per stroke at sea, the scene's picture dims once per stroke, and on deck the stern lantern's flame ducks with each stroke. 85% in
`volumes.json` (1.4 dB louder than Tama's `bell` as cut).

`oar` (synthesised, no file yet): one soft stroke per pull while rowing, at half volume (PROGRESS: four small wrong things). A recorded `oar.ogg` in `public/audio/` replaces it.

| File | When |
|---|---|
| `dig` | crew starts digging |
| `ui` | opening the chart |
| `buy` | buying a ship upgrade (coin + hammer) |
| `pause` | opening the pause menu |
| `thunder` | a long distant roll (Cymatics LIFE Thunder Distant 9, the rumble and its tail, 18.5 s): after lightning (delayed 0.3-2.5 s) and, on its own, every 30-80 s in strong rain; never closer than 25 s to the last one, random pan and pitch (`AudioBus.thunder`) |
| `cast` | casting a fishing line (C) |
| `bite` | a fish bites |
| `catch` | a fish landed |
| `roll_d20` | a d20 tumbling: skill checks, haggling, and (pitched down) the Lady's die at the hut |
| `roll_d6` | the d6 at the tavern dice game, every throw |
| `success` | a skill check passes (after the d20 settles) |
| `fail` | a skill check fails |
| `card` | an encounter card turns over at sea |
| `chapter` | a new chapter begins (the CHAPTER card) |

## Format guidelines
- 44.1 kHz, OGG Vorbis ~96-128 kbps; mono for SFX, stereo for music/ambience.
- Loudness: music about -16 LUFS, ambience -20, SFX peak around -6 dBFS. The game cross-fades loops, so keep stems similar in level.
- Loop points: render loops with the tail wrapped into the head (no click, no reverb cut-off).
- Budget: keep the whole folder under ~10 MB (it ships with the page).
- Check loops with headphones; low-end (< 60 Hz) is a feature in stage 5, but leave headroom.

## PS1 flavour
- Low-fi on purpose: 22 kHz or 16 kHz sample rate, 8-12 bit crunch, short spring/plate reverb (the PS1 SPU reverb sound).
- General-MIDI/soundfont-style instruments (SC-55-ish brass, harp, pan flute) sound right. Tracker/chip feel is fine.
- Don't over-polish stage 1-2; let the production get *worse* in a controlled way as dread rises.

## Horror toolbox
- **Pitch your friendly sounds down**: gull -> something huge; the harbour bell at 50% speed.
- **Reverse + reverb** on a bell or a voice.
- **Silence is a cue**: drop the sea bed for a second before a stage change.
- **Detune over time**: slow wow/flutter on the shanty (tape-stop feel).
- **Shepard-Risset glissando**: an endless falling tone for stage 5.
- **Whispers**: 2-3 layered voices, one reversed, one pitched down; keep them under -24 dB so they are "maybe" heard.
- **Wholesome tells**: a music box playing the shanty, getting slower.

## Free tools
Audacity, Reaper (free trial), LMMS, BeepBox / Bosca Ceoil (quick chip tunes), jsfxr/sfxr (SFX), Vital/Surge XT (drones), a phone mic for foley (rope, wood, water in a bucket).

### Custom tracks in
All the music is now the user's own, from one session (F minor, 99 BPM, 16-bar loops of 38.79 s), rendered through HOIST in the
Chaos_Grain repo (`HoistLayers`, masters in `game_audio/`): the stage-1 band and its night version, stage 2, the hut's theme, the
battle layer, the tavern and the stage-3 stems (since 2026-11-15 every piece is from that session). See the music map above.

## Sound

Load your own music and sounds, cut them, and say where each plays. Open the game with `?dev=1`, press **F9** (or pause menu, "Sound studio").
- **Load sounds**: wav / ogg / mp3 / flac, by button or drag and drop. They are kept in this browser (IndexedDB), so they survive a reload.
- **Cut**: drag on the waveform to pick the part you keep, drag an edge to trim, or type start / end. Fade in / out and gain per sound. Preview once or as a loop; "Save trimmed .wav" writes the cut file.
- **Placements**: each one links a sound to *where* (situations that must be on / off: title screen, sailing, in harbour, shipyard, hut, cave, chart, log, talking, paused, fishing, raider near, end card, day, dawn/dusk, night, rain, storm, fog, strong wind, near land, open sea, plus a dread range) and *how* (music / ambience / effects bus, loop or once, volume, fade in / out, how much it hushes the game's own music and ambience). Several can play together; a green row is playing right now.
- **Test a situation**: the chip bar shows the live situation. Click a chip to force a situation (and the dread slider) without moving the ship; "Back to live" returns. "hear" on a placement plays it whatever the situation.
- **Keep it**: "Export soundtrack" downloads `soundtrack.json` (the placements) and the trimmed WAVs. Put them in `public/audio/studio/` and the studio loads them at start-up when nothing is saved in the browser. "Import soundtrack.json" restores placements.
- The studio is dev only: it does not exist in the full or mobile builds. Shipping a placement for real means turning it into a cue (or moving the loader out of dev) once the placements are final.

- Final placements to ogg: put the exported soundtrack.json + WAVs in public/audio/studio/, run `python3 scripts/studio_ogg.py` (needs ffmpeg); it writes .ogg files and updates soundtrack.json.
- Pop out: the studio header has "Pop out", which moves the panel into its own window (second screen). The game keeps playing and keeps focus behaviour (no auto-pause while it is open); "Dock back" or closing the window returns it. Allow pop-ups for the page.
- "preview in game" on a placement sets the forced situation to that placement's conditions (and the middle of its dread range), so it plays the way it will in the game; press again for live.

## Mix defaults (`public/audio/volumes.json`)
`chapter` and `dig` at 40% (they were too loud). `bell` is listed at 100% (as cut, the level of the band's own bell stem). Change them in the F8 mixer and save a new volumes.json.

## The glimpse: silence
`AudioBus.hush(k)` scales the master gain (0 = normal, 1 = silent) on top of mute and the master level. The glimpse
(`glimpse.js`) uses it to take every sound away for about nine seconds, once. No new sound was added for it: the
silence is the effect.

## Quest and chapter cues (quieter)
The quest-complete and new-quest cards play `discover` at half volume (charting an island keeps it at full); `chapter` is at 0.25
in `public/audio/volumes.json` (was 0.4).
- `buy` is at 0.3 in volumes.json; the `coast` bed drops to 30% while you are docked (was 85%).

## The Free Cays at night (`fc_night` guitar, `fc_violin` violin, in `src/layers.js`)
`Somber_guitar.wav` and `Somber_violin.wav` (the composer's, 16 bars at 99 BPM, 38.79 s, the band's length) rendered through HOIST with calm night settings (guitar TIDE 0.20, DREAD 0.05, MIX 0.60; violin TIDE 0.22, DREAD 0.05, MIX 0.62; `HoistLayers <stemdir> <outdir> freecays`) and set to -24 LUFS (guitar) and -25 LUFS (violin). In Free Cays sectors (`freeCaysNow()` in main.js, the faction of the sector the ship is in) the night band and pad fade away over about 12 s and the two voices take the night, once the first quest has brought music.
- **Silence first.** They never play all the time. Between episodes there is **25-65 s of silence** (only the sea); in a 40-minute simulation the night was silent 45% of the time (31-70 s at a stretch).
- **Episodes of 28-60 s**, never the same kind twice in a row: the guitar alone, the violin alone, both together (one comes in 2-8 s after the other), one joining the other 9-23 s in, or one joining and the first then leaving while the second stays. Simulation: 23 episodes in 40 minutes, all seven kinds; guitar alone 14%, violin alone 14%, both 28%.
- Each voice swells in over 16-18 s and fades over 20-22 s. When both play each is a little lower (16%). Guitar pans right of centre, violin left, both wander gently.
- Leaving the Free Cays: both fade away while the band and pad return. By day nothing changes. F8 mixer: group "Free Cays at night".
- Rendered with `HoistLayers <stemdir> <outdir> freecays` (`tools/hoist/`; the set was a patch file until 2026-11-15, now it is in the renderer). WAV masters with the composer.
- More factions: each faction's own instrument (being composed) can follow the same pattern: cues, a faction check in `SeaLayers.update`, an episode pattern (the Free Cays branch is the template).


## Steering by the tune (2026-11-14, task L9)
Lost in fog with the tune known (`hum`), the night stems (`n1_*`, the pad, and the Free Cays' guitar and violin) pan to where the way out
lies from the bow (`tunePan` in `src/systems/lullaby.js`: -0.8 hard left to 0.8 hard right, eased over about 0.6 s). The silent twin is
the pennant, which points the same way and nearly stops fluttering. Without the tune, neither happens.

## Brief: sound for the redesigned world (not built; from docs/WORLD_REDESIGN.md and docs/ART_SPEC.md)
- **Strata, not just dread stages:** the six strata (S0-S5) change at radii 450/800/1150/1550/1950. Keep the stems (same length, tempo, meter and key: 16 bars, 99 BPM, 4/4, F minor) but cross-fade on stratum edges, and let the Slack (S3, windless) thin the mix to almost nothing before the Dim.
- **The Slack's current:** a low, steady outward drift tone while the ship is in S3-S4, stronger when sailing home (the way back is 1.6x longer).
- **The seam:** a 4 s swallowed-fog swell as the helm is lost, then silence, then the west-side bed.
- **Two Players:** the guitar (Teo) and violin (Ilse) answer each other across 350-450 units on calm nights; the bar they play together at dawn after a night's listening. Near Teo the guitar is louder and stops while he talks.
- **Light classes have voices:** the steady blue lamp (Oil Press) a faint hum; the fire pair a crackle at each end; the Ledger's lamp lit at noon with no beam sweep.
- **Tower:** at the open door on a calm night, a low note from far below, once.
- **Sleepers (Hammock Isle):** murmured numbers by day, never above nine; none at night.
- **Capabilities that should sound:** "Set the die down" (no dice sound, a held breath), the tally in the Journal (soft tick per mark), Look up (the sea's hush).

## The Two Players are the Free Cays night music (2026-11-12, owner's decision)
The somber guitar `fc_night` is Teo's and the violin `fc_violin` is Ilse's. `src/layers.js` already plays them in slow episodes with
long silences in Free Cays waters at night; now, near Teo's Sandbar and Ilse's Rock (`playersEar` in `src/systems/lullaby.js`, within
600), each voice is panned to where its player sits, the silences are short (12 s at most), and an episode is "he starts it, she
finishes it" (`G>V`, or both). Where the Two Players keep the Cays quiet (`rt.lullK`), their music keeps playing past dread stage 1.
The synth placeholder of the eight bars is gone.

## The ten broken seconds (`bk_band`; 2026-12-25)
The glitch (`src/systems/sights.js`): the bright sea's band (bass, shaperbox, pluck, guitar, bell, drums, from the `s1_*` files) through HOIST at DREAD 1.0
(set `broken`; `sh tools/hoist/broken.sh <HoistLayers>` renders and mixes it, -20 LUFS, exactly the band's length). `audio.breakBand` starts it at the bar the
band is in and cuts it up by `src/brokenband.js`; the band plays on unheard and comes back in time. `audio.still(k)` quiets music and sea for the other two sights.
