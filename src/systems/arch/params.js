// The Arch's knobs. Everything here is read once, when the arch is first built (reload the page after a change).
// Lengths are world units (the Gull is about 8 long). Heights are above the still water.
export const ARCH_LOOK = {
  // shape
  span: 42,            // the opening's width at the water
  springHeight: 9,     // where the opening stops being upright and the half circle begins
  openRise: 1,         // the curve's height over its half width: 1 is a true semicircle, under 1 flatter, over 1 taller
  crownHeight: 45,     // top of the rock
  roundness: 0.8,      // the outer silhouette: 1 a round dome, 0 squarer in the shoulders
  widthLeft: 50,       // middle of the opening to the foot of the great pier (the north's left)
  widthRight: 43,      // and of the lesser one
  depthFoot: 14,       // half thickness at the water
  depthCrown: 8,       // half thickness at the top (thinner upward, so nothing hangs out)
  cell: 1.15,          // size of the rock's facets: bigger is more low-poly and quicker to build
  // the ruins it stands in
  baseHeight: 12,       // how high the masonry climbs the piers
  // the surface
  wetHeight: 2.6,      // top of the slick, dark tide zone
  saltHeight: 9,       // how far the salt crust reaches above that
  salt: 0.95,
  mossSlope: 0.5,      // how level (normal.y) rock must be to hold moss: lower is more moss
  aoStrength: 1,       // dark in the crevices
  texScale: 0.085,     // texture repeats per unit
  // the old console's habits
  snap: [480, 270],    // vertex grid; smaller numbers wobble more
  levels: 40,          // colour steps per channel
  dither: 1,
};
