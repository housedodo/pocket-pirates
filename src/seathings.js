// What may stand or float in the water (owner, 2026-12-25: "remove the small items, lanterns and poles in the water (except the animals),
// i want to slowly build up on that again. Less is more is the new plan"). The one list: turn a line to true and that thing is back as it
// was; nothing else has to change. Animals, ships, wrecks, rocks, islands and piers are not on it.
export const SEA_THINGS = {
  buoys: false,        // the Crown's red and green lanes and daymarks, the Charter Road, the Depths' ring, the Other Hand's cross
  lampFloats: false,   // the Guild's rows of lamps on floats, lantern night's little lanterns
  poles: false,        // signal masts, the Reef's leaning masts, tide poles, the hut's black stakes, the Reef stake with its rag
  stilts: false,       // the Free Cays' small houses on stilts and their canoes, the players' fire on its spit (Saltwrack's huts are a place, and stay)
  daymarks: false,     // the Kestrel's two white posts (false: two rocks with white tops stand there, so she can still be found)
  regattaLine: false,  // the row of red and white floats on a race Sunday (the one buoy that ends the line stays: the race needs it)
  flotsam: false,      // barrels, planks and bottles adrift or washed ashore, the wrack after a storm
  weedAndLogs: false,     // drift weed and logs (the bird that sat on the log rides the water by itself)
  signs: false,        // a chest, a ringing buoy or a crate that moves, met as a small event
  looseBottles: false, // false: a bottle floats only while it has something to say (main.js bottleSpeaks)
};
