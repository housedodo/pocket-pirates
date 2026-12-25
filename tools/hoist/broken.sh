#!/bin/sh
# The main band at full DREAD, for the ten broken seconds (src/systems/sights.js): decodes the s1_* game files, runs them through HOIST
# (HoistLayers, set `broken`) and mixes them to public/audio/bk_band.ogg, one loop of exactly the band's length.
#   sh tools/hoist/broken.sh <path to HoistLayers>
set -e
T=$(mktemp -d); cd "$(dirname "$0")/../.."
for k in bass shaperbox pluck guitar bell drums; do ffmpeg -v error -y -i public/audio/s1_$k.ogg -ar 44100 -c:a pcm_s24le "$T/s1_$k.wav" & done; wait
"$1" "$T" "$T/out" broken
cd "$T/out"
ffmpeg -v error -y -i bk_bass.wav -i bk_shaperbox.wav -i bk_pluck.wav -i bk_guitar.wav -i bk_bell.wav -i bk_drums.wav \
  -filter_complex "amix=inputs=6:normalize=0" -c:a pcm_f32le mix.wav
# as loud as the band it breaks into (about -20 LUFS before the music bus), one plain gain so the loop stays seamless
L=$(ffmpeg -hide_banner -i mix.wav -af ebur128 -f null - 2>&1 | grep "I:" | tail -1 | sed 's/.*I: *//; s/ LUFS.*//')
G=$(awk "BEGIN{print -20 - ($L)}"); cd - >/dev/null
ffmpeg -v error -y -i "$T/out/mix.wav" -af "volume=${G}dB,alimiter=limit=0.95:level=disabled" -c:a libvorbis -q:a 4 public/audio/bk_band.ogg
echo "mix $L LUFS, gain $G dB"; rm -rf "$T"
