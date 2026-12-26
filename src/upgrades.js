// The Gull's three parts, built at a shipwright (systems/yard.js; owner, 2026-12-24: sails, lantern and hull only). 3 levels each.
export const UPGRADES = [
  { id: 'sails', name: 'Sails', text: ['Fine canvas: +12% top speed, bites better upwind', 'Double-stitched sails: +24% speed', 'Storm-silk sails: +36% speed, handles headwinds'] },
  { id: 'lantern', name: 'Lantern', text: ['Brass lantern: see 15% further at night and in fog', 'Lens lantern: see 30% further', 'Beacon lantern: 45% further, and keeps the dark back'] },
  { id: 'hull', name: 'Hull', text: ['Oak reinforcement: one more plank', 'Iron-banded hull: two more planks', 'Ironwood hull: three more planks'] },
];
export const MAX_LEVEL = 3;
export const HULL_HP = 3;   // what the Gull starts with; each hull level adds one
// the card: what you start with, a pixel icon, and what a level opens up (shown as a tag)
export const UP_CARD = {
  sails: { icon: 'sail', stock: 'Patched canvas', opens: { 1: 'The first wall of the sea', 3: 'With the lens lantern, the far fog wall' } },
  lantern: { icon: 'lamp', stock: 'A candle in a jar', opens: { 1: 'Holds more oil', 2: 'Cuts through fog banks; with hull or sails 3, the far fog wall' } },
  hull: { icon: 'hull', stock: 'Three old planks', opens: { 2: 'Takes the breakers at the Ribs; storms hurt less', 3: 'With the lens lantern, the far fog wall' } },
};
// the parts that were sold and are no more (owner, 2026-12-24): what was paid comes back, once (core/state.js)
export const REFUND = { rudder: [100, 250, 500], spyglass: [100, 250, 500], crew: [150, 350, 700], cannons: [140, 320, 640] };

/** the numbers the Gull sails with. Steering, the glass and digging are fixed at what level 1 of the old upgrades gave. */
export function computeMods(lv) {
  return {
    speed: 1 + 0.12 * (lv.sails || 0),
    floor: 0.2 + 0.07 * (lv.sails || 0),
    turn: 1.22,
    lantern: lv.lantern || 0,
    zoomMax: 86,
    fogBonus: 40,
    digTime: 0.8,
    lootMul: 1.2,
    sailScale: 1 + 0.07 * (lv.sails || 0),
    maxHp: HULL_HP + (lv.hull || 0),   // hitpoints, one plank on screen each; every hit takes one (owner, 2026-12-26)
    dmg: 14,
    reload: 1.9,
  };
}

const SHIPWRIGHT = [
  ['"Best timber this side of the reef, captain."', '"Fair prices, fair winds."'],
  ['"Odd. The planks came in already cut. I never ordered them."', '"Your hull has a name scratched inside. Not the Gull. I left it."'],
  ['"The hull creaks in a rhythm now. Like breathing. Don\'t mind it."', '"Funny wood, this. Grows back where I cut it."'],
  ['"Take what you need. I\'ll stay and mind the lamps. Someone has to."'],
  ['"Upgrade it all. It will not matter, but it will be a comfort."'],
];
export const shipwrightLine = (rng, idx) => SHIPWRIGHT[Math.min(4, idx)][Math.floor(rng() * SHIPWRIGHT[Math.min(4, idx)].length)];
