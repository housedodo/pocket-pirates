// HOIST layers: the open-sea instrument stems for the game's stage 1, each run through HOIST on its own.
//   The stems (game_audio/*.wav) are one 16-bar loop at 99 BPM in 4/4 (38.79 s). Each one goes through HOIST at
//   FAIR WEATHER with its own TIDE / MIX (less sway on the bass and drums, more space on the bell), then is cut to
//   a seamless loop of exactly the same length so all six stay locked together in the game.
//   Panning, the slow volume movement and the muffled low-pass are done live in the game (src/audio.js), so they
//   never repeat the same way twice.
//   The other sets (same tempo and length) each have their own folder and HOIST mood:
//     stage1  game_audio/*.wav          -> s1_*   FAIR WEATHER (the band, the second arp, the Raiders battle layer, the counter melody)
//     night   game_audio/night/*.wav    -> n1_*   calm, more space (dusk to daybreak)
//     night2  game_audio/night2/*.wav   -> n2_*   the second night band, the same settings
//     nightdread public/audio/n1_*.ogg (decoded) -> nd_*  the first night band at high dread: past the bright sea, at night
//     broken  public/audio/s1_*.ogg (decoded) -> bk_*  the main band at full DREAD, for the ten broken seconds (tools/hoist/broken.sh)
//     freecays game_audio/freecays/*.wav -> fc_*  the Free Cays at night: Teo's guitar and Ilse's violin, calm, lots of space
//     stage2  game_audio/stage2/*.wav   -> s2_*   GREY SKIES (more swell, tape wow)
//     stage3  game_audio/stage3/*.wav   -> s3_*   between GREY SKIES and THE DEEP (replaces music_3)
//     stage4  game_audio/stage4/*.wav   -> s4_*   THE DEEP (sub octave, ghost tails, whispers: the hut's theme)
//     stage5  game_audio/stage5/*.wav   -> s5_*   past THE DEEP (the owner's stage_5 stems, 2026-12-04: the top of the dread on open sea)
//     piano   game_audio/piano/*.wav    -> n3_piano  the night piano, a fourth turn of the night (calm night settings)
//     tavern  game_audio/tavern/*.wav   -> tav_*  gentle; the game muffles it (heard through the tavern wall)
// Usage:
//   HoistLayers <stemdir> <outdir> [stage1|stage2|stage3|stage4|stage5|piano|tavern|night|night2|nightdread|freecays]   -> <outdir>/<cue>.wav (24-bit, 44.1 kHz, stereo)
#include <juce_audio_processors/juce_audio_processors.h>
#include <juce_audio_formats/juce_audio_formats.h>
#include "../Source/Hoist/HoistProcessor.h"
#include <cstdio>

juce::AudioProcessor* JUCE_CALLTYPE createPluginFilter();

namespace
{
    constexpr double bpm = 99.0, beat = 60.0 / bpm;
    using Buf = juce::AudioBuffer<float>;

    // stem file -> game cue, and its HOIST settings (stage 1: FAIR WEATHER)
    struct Layer { const char* file; const char* cue; float tide, dread, mix; };
    const Layer stage1[] = {
        { "Bass.wav",       "s1_bass",      0.10f, 0.06f, 0.30f },   // little pitch sway: a swaying bass sounds out of tune
        { "shaperbox.wav",  "s1_shaperbox", 0.26f, 0.08f, 0.50f },
        { "Pluck.wav",      "s1_pluck",     0.22f, 0.08f, 0.50f },
        { "Pluck_variation.wav", "s1_pluck2", 0.22f, 0.08f, 0.50f },   // the composer's own variation of the pluck melody; the game swaps the two, never together
        { "Pluck_off_the_beat.wav", "s1_pluck3", 0.22f, 0.08f, 0.50f },   // a third take of the pluck melody (off the beat); the game rotates the three
        { "Guitar_arp.wav", "s1_guitar",    0.20f, 0.08f, 0.45f },
        { "Guitar_arp_2_x4.wav", "s1_guitar2", 0.20f, 0.08f, 0.45f },   // the second arp (4 bars, played four times); the game swaps the two, never together
        { "Bell.wav",       "s1_bell",      0.32f, 0.10f, 0.62f },   // the most space: a bell far off over the water
        { "drums.wav",      "s1_drums",     0.12f, 0.05f, 0.30f },   // keep the hits
        { "Raiders_x4.wav", "s1_raiders",   0.14f, 0.10f, 0.38f },   // the battle layer (Raiders.wav, F minor, 4 bars played four times)
        { "Counter_melody.wav", "s1_counter", 0.24f, 0.08f, 0.52f },   // the counter melody: comes in rarely, fades in and out on its own
    };
    const Layer night[] = {   // the calm night version of the song: more space, gentle sway
        { "Pluck.wav",        "n1_pluck",     0.16f, 0.05f, 0.55f },
        { "shaperbox.wav",    "n1_shaperbox", 0.20f, 0.05f, 0.55f },
        { "String_night.wav", "n1_strings",   0.22f, 0.06f, 0.60f },
        { "Bell.wav",         "n1_bell",      0.28f, 0.06f, 0.65f },
        { "Night_pad.wav",    "n1_pad",       0.26f, 0.05f, 0.62f },   // the big night pad: calm seas, long and peaceful; the game swaps it with the night band
    };
    const Layer piano[] = {   // the night piano (owner's piano_night, 2026-12-04): a fourth turn of the night, the same calm night settings
        { "piano_night.wav",  "n3_piano",     0.18f, 0.05f, 0.58f },
    };
    const Layer freecays[] = {   // the Free Cays at night: a lone guitar, calm and wide; the game plays it in slow swells with silence between
        { "Somber_guitar.wav", "fc_night", 0.20f, 0.05f, 0.60f },
        { "Somber_violin.wav", "fc_violin", 0.22f, 0.05f, 0.62f },   // its partner: a lone violin, a little more space (they play together, alone or apart)
    };
    const Layer night2[] = {   // the second night band (somber_night stems, 2026-11-15): the same calm night settings; the game rotates the two bands and lets 2 or 3 play at a time
        { "Sandbar_fiddle.wav",   "n2_fiddle",  0.18f, 0.05f, 0.58f },
        { "Sandbar_fiddle_2.wav", "n2_fiddle2", 0.18f, 0.05f, 0.58f },
        { "Serum_night.wav",      "n2_serum",   0.22f, 0.05f, 0.60f },
        { "Bell_night.wav",       "n2_bell",    0.28f, 0.06f, 0.65f },
    };
    const Layer nightdread[] = {   // the first night band again, for the nights past the bright sea (owner, 2026-11-28: "play stage 1 night music but with
        // the hoist plugin out on high dread so it sounds more dissonant"). Input: the n1_* game files decoded to WAV (the dry masters stay with
        // the composer), so the mix is lower than the night set's: they already carry the night's space. DREAD 0.58: SOMETHING'S WRONG almost
        // full (the detune, the flat drift, the dips), THE DEEP not yet (no ghosts, no whispers).
        { "n1_pluck.wav",     "nd_pluck",     0.30f, 0.58f, 0.45f },
        { "n1_shaperbox.wav", "nd_shaperbox", 0.30f, 0.58f, 0.45f },
        { "n1_strings.wav",   "nd_strings",   0.32f, 0.58f, 0.48f },
        { "n1_bell.wav",      "nd_bell",      0.34f, 0.60f, 0.50f },
        { "n1_pad.wav",       "nd_pad",       0.32f, 0.58f, 0.48f },
    };
    const Layer broken[] = {   // the main band with the DREAD knob all the way up (owner, 2026-12-25: "the main band suddenly switches to a broken chopped
        // up sound with the hoist filter all the way to dread for those 10s"). Input: the s1_* game files decoded to WAV. The game mixes them to one
        // cue and chops it (tools/hoist/broken.sh, src/systems/sights.js)
        { "s1_bass.wav",      "bk_bass",      0.45f, 1.00f, 0.85f },
        { "s1_shaperbox.wav", "bk_shaperbox", 0.55f, 1.00f, 0.90f },
        { "s1_pluck.wav",     "bk_pluck",     0.55f, 1.00f, 0.90f },
        { "s1_guitar.wav",    "bk_guitar",    0.55f, 1.00f, 0.90f },
        { "s1_bell.wav",      "bk_bell",      0.60f, 1.00f, 0.95f },
        { "s1_drums.wav",     "bk_drums",     0.40f, 1.00f, 0.80f },
    };
    const Layer stage2[] = {   // dread stage 2, GREY SKIES: more swell, a little tape wow
        { "Bass.wav",       "s2_bass",   0.20f, 0.25f, 0.35f },
        { "drums.wav",      "s2_drums",  0.15f, 0.22f, 0.30f },
        { "Guitar_arp.wav", "s2_guitar", 0.42f, 0.30f, 0.55f },
        { "Pluck.wav",      "s2_pluck",  0.42f, 0.30f, 0.55f },
    };
    const Layer stage3[] = {   // dread stage 3 (the owner's stage_3 stems, 2026-11-15; replace music_3): between GREY SKIES and THE DEEP
        { "Bass.wav",      "s3_bass", 0.25f, 0.45f, 0.40f },
        { "Bell_bent.wav", "s3_bell", 0.45f, 0.50f, 0.65f },
        { "Pluck.wav",     "s3_pluck", 0.45f, 0.50f, 0.60f },
    };
    const Layer stage4[] = {   // dread stage 4, THE DEEP: sub octave, reversed ghost tails, whispers (the hut's theme, first visit)
        { "Pluck.wav",      "s4_pluck",  0.45f, 0.75f, 0.80f },
        { "Subdrone.wav",   "s4_drone",  0.20f, 0.55f, 0.40f },   // already a sub drone: less wet, so it stays a floor rather than mud
        { "drums.wav",      "s4_drums",  0.25f, 0.60f, 0.50f },
    };
    const Layer stage5[] = {   // past THE DEEP (owner's stage_5 stems, 2026-12-04): the most dread, the most space; the drone stays drier as a floor
        { "Subdrone.wav",   "s5_drone",  0.15f, 0.85f, 0.35f },
        { "Bell_low.wav",   "s5_bell",   0.40f, 0.95f, 0.70f },
        { "drums.wav",      "s5_drums",  0.25f, 0.85f, 0.55f },
    };
    const Layer tavern[] = {
        { "Bass.wav",       "tav_bass",      0.06f, 0.04f, 0.25f },
        { "shaperbox.wav",  "tav_shaperbox", 0.14f, 0.05f, 0.40f },
        { "pluck_stab.wav", "tav_pluck",     0.12f, 0.05f, 0.40f },
        { "drums.wav",      "tav_drums",     0.06f, 0.03f, 0.25f },
    };

    struct Head : juce::AudioPlayHead
    {
        double ppq = 0.0;
        juce::Optional<PositionInfo> getPosition() const override
        {
            PositionInfo p; p.setBpm (bpm); p.setPpqPosition (ppq); p.setIsPlaying (true); p.setTimeSignature (TimeSignature { 4, 4 });
            return p;
        }
    };

    void setP (HoistProcessor& p, const char* id, float v)
    {
        if (auto* q = p.apvts.getParameter (id)) q->setValueNotifyingHost (q->convertTo0to1 (v));
    }

    bool load (const juce::File& f, Buf& out, double& rate)
    {
        juce::AudioFormatManager fm; fm.registerBasicFormats();
        std::unique_ptr<juce::AudioFormatReader> r (fm.createReaderFor (f));
        if (r == nullptr) return false;
        rate = r->sampleRate;
        out.setSize (2, (int) r->lengthInSamples);
        out.clear();
        r->read (&out, 0, out.getNumSamples(), 0, true, true);
        return true;
    }

    void writeWav (const juce::File& f, const Buf& b, double rate)
    {
        f.deleteFile();
        juce::WavAudioFormat wav;
        std::unique_ptr<juce::AudioFormatWriter> w (wav.createWriterFor (new juce::FileOutputStream (f), rate, 2, 24, {}, 0));
        w->writeFromAudioSampleBuffer (b, 0, b.getNumSamples());
    }
}

int main (int argc, char** argv)
{
    juce::ScopedJuceInitialiser_GUI init;
    if (argc < 3) { std::puts ("usage: HoistLayers <stemdir> <outdir> [stage1|stage2|stage3|stage4|stage5|piano|tavern|night|night2|nightdread|freecays|broken]"); return 2; }
    const juce::String set = argc > 3 ? juce::String (argv[3]) : "stage1";
    const bool ndr = set == "nightdread", tav = set == "tavern", nig = set == "night", ng2 = set == "night2", fcs = set == "freecays", st3 = set == "stage3", st2 = set == "stage2", st4 = set == "stage4", st5 = set == "stage5", pno = set == "piano";
    const bool brk = set == "broken";
    const Layer* first = brk ? std::begin (broken) : ndr ? std::begin (nightdread) : tav ? std::begin (tavern) : nig ? std::begin (night) : ng2 ? std::begin (night2) : fcs ? std::begin (freecays) : st3 ? std::begin (stage3) : st2 ? std::begin (stage2) : st4 ? std::begin (stage4) : st5 ? std::begin (stage5) : pno ? std::begin (piano) : std::begin (stage1);
    const Layer* last = brk ? std::end (broken) : ndr ? std::end (nightdread) : tav ? std::end (tavern) : nig ? std::end (night) : ng2 ? std::end (night2) : fcs ? std::end (freecays) : st3 ? std::end (stage3) : st2 ? std::end (stage2) : st4 ? std::end (stage4) : st5 ? std::end (stage5) : pno ? std::end (piano) : std::end (stage1);
    const juce::File inDir (argv[1]), outDir (argv[2]);
    outDir.createDirectory();
    const int block = 512;

    for (const Layer* it = first; it != last; ++it)
    {
        const Layer& L = *it;
        Buf stem; double rate = 44100.0;
        if (! load (inDir.getChildFile (L.file), stem, rate)) { std::printf ("missing %s\n", L.file); return 1; }
        const int len = stem.getNumSamples();

        // three copies back to back through HOIST: the middle one has the reverb tail of the first wrapped into its head
        Buf run (2, len * 3 + block);
        run.clear();
        for (int k = 0; k < 3; ++k)
            for (int ch = 0; ch < 2; ++ch) run.copyFrom (ch, k * len, stem, ch, 0, len);

        Head head;
        std::unique_ptr<HoistProcessor> hoist (static_cast<HoistProcessor*> (createPluginFilter()));
        hoist->setPlayHead (&head);
        hoist->setPlayConfigDetails (2, 2, rate, block);
        hoist->prepareToPlay (rate, block);
        setP (*hoist, "tide", L.tide); setP (*hoist, "dread", L.dread); setP (*hoist, "mix", L.mix);

        Buf blk (2, block);
        juce::MidiBuffer mb;
        for (int pos = 0; pos + block <= run.getNumSamples(); pos += block)
        {
            for (int ch = 0; ch < 2; ++ch) blk.copyFrom (ch, 0, run, ch, pos, block);
            hoist->processBlock (blk, mb);
            head.ppq += block / rate / beat;
            for (int ch = 0; ch < 2; ++ch) run.copyFrom (ch, pos, blk, ch, 0, block);
        }

        // keep the middle copy; cross-fade its first 0.5 s with what follows its end (HOIST's moving parts never line
        // up exactly with the loop, so this hides the seam)
        const int xf = (int) (0.5 * rate);
        Buf out (2, len);
        for (int ch = 0; ch < 2; ++ch)
            for (int i = 0; i < len; ++i)
            {
                float v = run.getSample (ch, len + i);
                if (i < xf)
                {
                    const float f = (float) i / (float) xf;
                    v = v * std::sin (f * 1.5708f) + run.getSample (ch, 2 * len + i) * std::cos (f * 1.5708f);
                }
                out.setSample (ch, i, v);
            }
        const float pk = juce::jmax (out.getMagnitude (0, 0, len), out.getMagnitude (1, 0, len));
        writeWav (outDir.getChildFile (juce::String (L.cue) + ".wav"), out, rate);
        std::printf ("%-15s -> %s.wav  tide %.2f dread %.2f mix %.2f  peak %.1f dBFS\n", L.file, L.cue, L.tide, L.dread, L.mix,
                     juce::Decibels::gainToDecibels (pk, -100.0f));
    }
    return 0;
}
