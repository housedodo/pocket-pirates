// The ten broken seconds of the band (systems/sights.js, the glitch): how bk_band.ogg (the main band through HOIST at full DREAD) is cut up.
// One table drives both the sound (audio.js breakBand) and the picture (TEARS), so every stutter is seen as well as heard (RULES 28).
// In beats at 99 BPM: [start, how long, where in the bar it is taken from (beats on from the start), length of the piece that repeats, speed].
// Gaps between rows are silence.
const B = 60 / 99;
const CUTS = [
  [0, 1.75, 0, 1.75, 1],
  [1.75, 0.75, 1.5, 0.25, 1],
  [3, 1.5, 3, 1.5, 1],
  [4.5, 1, 4.5, 0.125, 1],
  [5.5, 1, 5.5, 1, 0.5],
  [7, 1.5, 2, 1.5, 1],
  [8.5, 1, 3.5, 0.25, 1],
  [10, 1.5, 7, 1.5, 0.75],
  [11.5, 1, 8, 0.125, 1],
  [13, 1.25, 4, 1.25, 1],
  [14.25, 1, 5, 0.25, 0.8],
  [15.25, 1.25, 5, 0.0625, 1],
];
export const BROKEN_LEN = 16.5 * B;   // 10.0 s
export const PIECES = CUTS.flatMap(([at, len, from, piece, rate]) => {
  const out = []; for (let b = 0; b < len - 1e-6; b += piece) out.push({ at: (at + b) * B, from: from * B, len: Math.min(piece, len - b) * B, rate }); return out;
});
/** [from s, to s, how badly]: the first jolt, every stutter, every silence, and the way back */
export const TEARS = [[0, 0.45, 1], ...CUTS.filter((c) => c[3] < 0.5).map(([at, len, , piece]) => [at * B, (at + len) * B, piece < 0.2 ? 0.9 : 0.55]),
  [2.5 * B, 3 * B, 0.3], [6.5 * B, 7 * B, 0.3], [9.5 * B, 10 * B, 0.4], [12.5 * B, 13 * B, 0.4]].sort((a, b) => a[0] - b[0]);
