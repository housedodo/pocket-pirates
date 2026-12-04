// Ship upgrades bought at harbour shipwrights. 3 levels each.
export const UPGRADES = [
  { id: 'sails', name: 'Sails', cost: [120, 300, 650], text: ['Fine canvas: +12% top speed, bites better upwind', 'Double-stitched sails: +24% speed', 'Storm-silk sails: +36% speed, handles headwinds'] },
  { id: 'rudder', name: 'Rudder', cost: [100, 250, 500], text: ['Oiled tiller: turns 22% faster', 'Broad rudder: turns 44% faster', 'Whale-bone rudder: turns 66% faster'] },
  { id: 'lantern', name: 'Lantern', cost: [80, 200, 450], text: ['Brass lantern: see 15% further at night and in fog', 'Lens lantern: see 30% further', 'Beacon lantern: 45% further, and keeps the dark back'] },
  { id: 'spyglass', name: 'Spyglass', cost: [100, 250, 500], text: ['Brass spyglass: see further, zoom out wider', 'Long glass: even further', 'Captain\'s glass: sees almost to the horizon'] },
  { id: 'hull', name: 'Hull', cost: [100, 260, 520], text: ['Oak reinforcement: +30 hull strength', 'Iron-banded hull: +60 hull strength', 'Ironwood hull: +90 hull strength'] },
  { id: 'cannons', name: 'Cannons', cost: [140, 320, 640], text: ['Better powder: +4 damage, reload a little faster', 'Long guns: +8 damage, faster reload', 'Master gunners: +12 damage, much faster reload'] },
  { id: 'crew', name: 'Crew', cost: [150, 350, 700], text: ['Seasoned diggers: dig 20% faster, +20% loot value', 'Treasure hounds: 40% faster, +40% value', 'Veteran crew: 60% faster, +60% value'] },
];
export const MAX_LEVEL = 3;
// the shop card: what you start with, a pixel icon, and what a level opens up (shown as a tag)
export const UP_CARD = {
  sails: { icon: 'sail', stock: 'Patched canvas', opens: { 3: 'With the lens lantern, the far fog wall' } },
  rudder: { icon: 'rudder', stock: 'A stiff old tiller', opens: { 2: 'Threads the gap into Glass Lagoon' } },
  lantern: { icon: 'lamp', stock: 'A candle in a jar', opens: { 1: 'Holds more oil', 2: 'Cuts through fog banks; with hull or sails 3, the far fog wall' } },
  spyglass: { icon: 'spy', stock: 'Your own two eyes' },
  hull: { icon: 'hull', stock: 'Old planks: 100 strength', opens: { 2: 'Takes the breakers at the Ribs; storms hurt less', 3: 'With the lens lantern, the far fog wall' } },
  cannons: { icon: 'ball', stock: 'Two rusty guns' },
  crew: { icon: 'crew', stock: 'Green hands' },
};

// The masterwork bench (owner, 2026-12-05: "do the Masterwork bench for the late game when Haven Hesk works again or is lively again"):
// a fourth level of each part, not bought at a shipwright but built at Haven Hesk once the harbour is bustling (systems/foghaven.js
// benchRows). Each needs its part at level 3 first, gold, and crates of goods carried from other waters, the fine goods among them,
// which only a thriving or chartered harbour sells (trade.js). Kept in state.story.master = { [part]: dayBuilt + 1 } (so it is never 0).
export const MASTER = {
  sails:    { name: 'Whale-silk sails', cost: 3200, needs: { cloth: 4, saffron: 2 }, text: 'Hesper\'s sailmaker cuts them from the old lamp-room silk and the saffron-dyed cloth. A tenth faster again.', done: 'They hang the sails on the quay to dry. In the wind they make a sound like a long breath.' },
  rudder:   { name: 'A rudder of the Reef', cost: 2800, needs: { coir: 3, powder: 2 }, text: 'Bound with rope and blacked with powder, the way the Brotherhood does it. Turns faster again.', done: 'The yard hands set it with a mallet and do not say whose design it is.' },
  lantern:  { name: 'A Guild beacon', cost: 3000, needs: { candles: 3, glass: 4 }, text: 'A lens ground here from Guild glass and lit with Guild candles. Sees further through fog.', done: 'They light it once in the yard. The wall opposite does not seem to be quite there while it burns.' },
  hull:     { name: 'Drowned oak', cost: 4000, needs: { bluesalt: 2, salt: 4 }, text: 'Timber salted in blue salt the way the old harbours did. A third stronger again, and two crates more room in the hold.', done: 'The planks are cold to the hand, and warm by evening. The carpenter says that is what they do.' },
  cannons:  { name: 'Bell-metal guns', cost: 3200, needs: { silver: 3, glass: 2 }, text: 'Cast from Crown plate and glass sand. A harder shot and a quicker reload.', done: 'They test one into the fog. It comes back a long time later, like a bell.' },
  crew:     { name: 'The old hands', cost: 2500, needs: { tobacco: 3, linen: 2 }, text: 'Old Hesk men who know the shore: digging is quicker and finds are worth a fifth more.', done: 'Three of them are on the quay at dawn with their own spades. They have not been asked what they want.' },
};
export const masterOf = (state) => (state && state.story && state.story.master) || {};
export function computeMods(lv, m = {}) {
  return {
    speed: 1 + 0.12 * (lv.sails || 0) + (m.sails ? 0.1 : 0),
    floor: 0.2 + 0.07 * (lv.sails || 0),
    turn: 1 + 0.22 * (lv.rudder || 0) + (m.rudder ? 0.2 : 0),
    lantern: lv.lantern || 0,
    zoomMax: 70 + 16 * (lv.spyglass || 0),
    fogBonus: 40 * (lv.spyglass || 0) + (m.lantern ? 30 : 0),
    digTime: 1 - 0.2 * (lv.crew || 0) - (m.crew ? 0.1 : 0),
    lootMul: 1 + 0.2 * (lv.crew || 0) + (m.crew ? 0.2 : 0),
    sailScale: 1 + 0.07 * (lv.sails || 0),
    maxHp: 100 + 30 * (lv.hull || 0) + (m.hull ? 30 : 0),
    dmg: 14 + 4 * (lv.cannons || 0) + (m.cannons ? 4 : 0),
    reload: 1.9 - 0.3 * (lv.cannons || 0) - (m.cannons ? 0.2 : 0),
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
