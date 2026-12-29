// The flat hut's knobs: everything to dial the subtlety. Angles in degrees, lengths in world units, times in seconds.
// Bearings are where the SHIP is as seen from the island: 0 north, 90 east, 180 south, 270 west.
export const HUT = {
  // where it works
  full: 110,             // inside this the picture is whole (the trigger radius)
  far: 170,              // outside this there is only the game
  solid: 46,             // the ship cannot come nearer than this
  // the four sides
  blend: 16,             // degrees over which one side gives way to the next (dithered, never a pop)
  shackFollows: 1,       // 1: the shack turns to face you as you circle (the island does not). 0: it stands honestly still
  twist: 5,              // the stilts' twist seen from the west (3..8)
  seamBearing: 250,      // the line in the water runs out from the island along this bearing
  seamWidth: 0.3, seamSpread: 0.0035,   // its width at the island, and how much it gains per unit outward
  seamStrength: 1,
  amber: 1,              // the lit windows from the east (0..1)
  cloneOffset: [2.0, -1.4, -0.6], cloneYaw: 6,   // the second tower seen from the west
  // the laps (counted while you stay near; leaving clears them)
  lap2: { sink: 1.6, amberElsewhere: 0.35, seamEverywhere: 0.3 },
  lap3: { sink: 3.2, twist: 3, boatGone: 1, doubleEverywhere: 0.45, hum: -5 },
  // the eye
  fov: 40, eye: 120, height: 7.2, horizon: 0.415,   // as in the reference pictures
  aside: 12,             // the eye stands this far round from the ship, so she is beside the island and not in front of the tower
  towerLength: 1.38,     // the tower's height under the water
  // sound
  hum: { hz: 55, northHz: 46.2, gain: 0.05 },
  hissDrop: 0.5,         // the sea goes silent for this long when the line is crossed
};
export const COL = {
  sky: 0xd8d2c9, sea: 0x5b7771, seam: 0x3f5a57, sand: 0xdec8a2, grass: 0x8b9f7d,
  wood: 0x594236, woodDark: 0x48352b, front: 0x755a4a, side: 0x675041, roof: 0x57433a, roofLit: 0x6f5545, hole: 0x2f241e,
  uWood: 0x3f534d, uRail: 0x5a4d44, uFront: 0x5d4e45, uSide: 0x34463f, uHole: 0x35504a, amber: 0xc89a55,
  stone: 0x6a635a, stoneDark: 0x3d4a44, stoneBand: 0x827a6c,
  hull: 0x5b4034, hullDark: 0x3a2a22, shadow: 0x47635d, rope: 0x2b2420, sail: 0xe9e2d2, sailShade: 0xd2cbbb,
};
