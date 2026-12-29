import { regionAt } from './regions.js';
import { mulberry32, hash2 } from './util.js';
import { nearby, findRumour, bearingName } from './jobs.js';
import { pierOf } from './world.js';
import { WEEK } from './systems/calendar.js';

// Passengers: people who pay for passage to another harbour. On the way they talk, a line every half
// minute or so: little stories, hints about buried treasure, gossip. They talk to the captain; Mara answers; nobody answers her
// (only the captain sees and hears her, CANON 2026-11-12; never said, barely hinted). The captain never says a word.
const PEOPLE = [
  { name: 'Old Wendel', who: 'a retired net-mender', lines: [
    'I mended nets in Tama for forty years. Never once caught a fish myself. Did not like the look in their eyes.',
    'My wife said the sea gives back what it takes. She has been gone eleven years. I am still waiting.',
    'You hold the tiller like my brother did. He was terrible at it too.', 'They say a man in a beard lives on one of the empty islands. I knew a man with a beard. Different man, probably.', 'There is a bell somewhere ahead. A church, I suppose. Out here. Funny.'] },
  { name: 'Pippa Fairweather', who: 'a travelling cartographer\'s apprentice', lines: [
    'Master Perrin sends his maps by bottle now. Nobody has seen him hand one over in years.',
    'I drew this coast three times. It came out different every time. The coast, I mean. Not my drawing.',
    'Did you know islands have handwriting? You can tell who drew them by how they curl.', 'The Guild lamps are blue because of the glass, not the oil. They will tell you it is the oil.', 'I have drawn this coast four times. It is different every time. My master says that is my fault.', 'If two things line up, one behind the other, you are on a line. That is the first thing they teach you. The second is lunch.'] },
  { name: 'Brother Ansel', who: 'a lighthouse monk', lines: [
    'We keep the lamps lit so the ships can find the harbours. And so the harbours can find the ships.',
    'Count the lighthouses on your way. Then count them on your way back. Tell me if the numbers match.',
    'The oil smells of the deep. We do not ask where the guild gets it.', 'Every lighthouse has its own rhythm. I could tell you which one by the blinking, if I were awake at night. I never am.', 'The lamps burn blue because of the oil, captain. Anyone in the Guild will tell you so.', 'We pray for sailors. We do not say which way we face while we do it.'] },
  { name: 'Mags & Tully', who: 'two fish-wives with a lot of luggage', lines: [
    'Tully says I talk too much. Tully, I do NOT talk too much. See, captain? She is not even listening.',
    'We are visiting our cousin. She owes us a goat. It is a long story. The goat is longer.',
    'Best fish soup in the islands is at the far harbour. Worst too. Same pot.', 'Mags says you are handsome. Tully says you are tired. They are both right.', 'We have brought fish to sell. Yes, on a boat. Yes, at sea. Do not look at us like that.'] },
  { name: 'Captain Ruy', who: 'a captain without a ship', lines: [
    'Lost mine on the shallows off the Pearl Banks. Sail round them, never through. Never.',
    'Raiders fly black flags but sail red hulls. If you see red at dusk, put out your lanterns.',
    'A good mate is worth more than a good ship. You want to find yourself one, Captain.', 'I had a ship once. Bigger than this. Slower. Sank on a calm day, which is the worst kind of day to sink.', 'You let the tide do half the work, captain. I approve. I never did, and look at me.'] },
  { name: 'A quiet woman in grey', who: 'going home', lines: [
    'I\'m going home. I\'ll know it when I see it. I always do. It always moves a little.',
    'You have kind hands, captain. Rope-burned. Mine used to be like that.',
    'No, I don\'t need anything to eat. Thank you. I ate, before.', '...', 'I used to know a man who kept a light. He watched the sea from the edge every evening. I never asked what he was looking for.'] },
  { name: 'Pim', who: 'a boy with a lantern', lines: [
    'My mum said keep it lit till we land. She didn\'t say which land.',
    'Do boats dream? I think this one does. It keeps turning left in its sleep.',
    'I\'m not scared of the dark. The dark is scared of the lantern. Mum said.', "Can I hold the tiller? I won't steer. I just want to hold it.", 'My lantern is out of oil. It is fine. I am not scared. I am a little scared.'] },
  { name: 'Master Odo', who: 'a notary with a sealed letter', lines: [
    'I have a document for someone on board. It says "the captain". It doesn\'t say which one.',
    'Everything must be signed, captain. Births, ships, tides. Somebody signs the tides, you know.',
    'Your name, for my records? ...Never mind. I seem to have it already.', 'The letter is sealed. I do not know what it says. I would very much like to know what it says.', 'Contracts, captain, are like tides. They come back around.'] },
];
// The passenger says something to the captain (a story, or a remark about the silent captain) and Mara answers. Nobody ever
// answers her; that is all. Mara never points out that she is there. `hint`: the faintest hints, rare (CANON 2026-11-12).
const MARA_BANTER = [
  { who: 'Old Wendel', p: 'My brother sailed these waters thirty years. Said the fish here bite on Tuesdays and sulk the rest of the week.', m: 'Today is {day}. We\'ll manage.' },
  { who: 'Pippa Fairweather', p: 'Master Perrin drew a whole island once from a sailor\'s description. It turned out the sailor had been describing a whale.', m: 'It moved, I suppose. Bad luck for the map.' },
  { who: 'Captain Ruy', p: 'I lost a ship on the shallows off the Pearl Banks. The cook went down still stirring the soup.', m: 'Somebody had to finish it.' },
  { who: 'Mags & Tully', p: 'Our cousin owes us a goat. The goat has been owed for eleven years. It is a very old goat now.', m: 'Then you\'ll want it quickly.' },
  { who: 'Brother Ansel', p: 'At the lighthouse we count every ship that passes. Last year we counted one more than came back.', m: 'Everyone counts wrong sometimes. Even monks.' },
  { who: 'Pim', p: 'My mum says if you whistle on a boat, the wind comes to see who called.', m: 'Don\'t whistle, then. We have enough wind.' },
  { who: 'Old Wendel', p: 'You don\'t say much, Captain. My wife was the same. Forty years and I never won an argument.', m: 'The captain doesn\'t argue. The captain just steers where they meant to go.' },
  { who: 'Master Odo', p: 'Not a word since we left the pier, Captain. I respect a person who saves their breath.', m: 'It\'s saved for shouting at gulls.' },
  { who: 'Mags & Tully', p: 'Tully thinks you are shy, Captain. I think you are just listening. Are you listening?', m: 'Always. It\'s the worst thing about the captain.' },
  { who: 'Captain Ruy', p: 'A quiet captain is a good captain. The loud ones sink first. I was very loud.', m: 'We\'ll keep it quiet, then.' },
  { who: 'A quiet woman in grey', p: 'You sail alone a great deal, don\'t you, Captain? I can always tell.', m: 'Alone is a strong word.', hint: true },
  { who: 'Pim', p: 'Who do you talk to when there\'s nobody aboard, Captain?', m: 'The ship. She\'s very patient.', hint: true },
];
const SEASICK = [
  'Is this a storm or is the sea just upset with me personally?',
  'I am going to lie down on the deck. If I roll overboard, it was a good trip.',
  'Captain, I think my breakfast wants to go home before I do.',
  'Is the ship supposed to lean like this? Do not answer that.',
  'I will pay double if you make it stop. I will pay triple. I have no more money but I will pay it.',
];
const DARK_LINES = [
  'The water is so quiet here. Is it always this quiet?',
  'I keep hearing my name from under the hull. Probably just the planks. Probably.',
  'Please do not stop the ship out here.',
  'I counted the stars to fall asleep. I got the same number three nights running. That is not how stars work.',
  'You keep nodding at somebody behind me. I do not turn round. I have decided not to.',
  'I packed for one week. I have been aboard for one week every morning.',
];
// and by the water you are in (owner, 2026-11-28, the story review: "only 3 dark lines for the whole deep game")
const DARK_BY = {
  crown: ['The flags on the forts are all at half mast. Every one. Nobody I asked knew who for.', 'The customs men in Port Monay stamped my papers without reading them. Then they kept stamping. I left them at it.'],
  free: ['The music on the beaches has stopped. The dancers have not. You can hear their feet.', 'My cousin in the Cays sets a place for me every night. I wrote to say I was coming. I have not written yet.'],
  reef: ['The wrecks out here all face the same way. Have you noticed? Like they are listening.', 'They say nobody drowns in the Reef any more. They say it like it is good news.'],
  lantern: ['Every lamp on that shore came on at once. Nobody was near them.', 'The Guild keepers have stopped trimming the wicks. The flames stay the same height anyway.'],
  drowned: ['There are roofs under us. I saw a chimney. It was smoking.', 'Please stop saying the name of the next harbour. I do not like how it sounds when you say it twice.'],
};

// coming back (owner, 2026-11-28: "improve the story"; the review: "passengers have no arc"): four of them remember you. The first thing
// they say on a second, third and fourth voyage carries their own small story on, a step a time; the last step goes a little wrong.
const ARC = {
  'Old Wendel': ['You again. Good. I told my sister about you. She said nobody sails that well, so I must be lying.', 'My sister passed in the spring. I am going to sort her nets. Somebody should.', 'I found a net of hers I never saw before, knotted for fish that do not live here. I brought it. Nobody wants it.'],
  'Pippa Fairweather': ['I drew your ship after last time. I got the sails wrong. Wrong in the right way, my master says.', 'I may sign my own charts now. This is the first one. Your harbour is on it.', 'My chart has one island too many. I have checked it four times. It is still there.'],
  'A quiet woman in grey': ['Home again. It is always a little further than it was.', 'Do you remember where you took me last time? I do not. I only remember the boat.', 'This is the last time, I think. You need not wait at the pier.'],
  'Pim': ['I have a new wick! Mum says I can keep it lit all the way.', 'Mum lives at the other harbour now. I go between them. I am good at it.', 'My lantern went out at sea last time and I was not scared. Something held it up for me until it caught.'],
};
export function makePassenger(world, from, serial, force = false) {
  const rng = mulberry32(hash2(from.seed, serial, 4747));
  if (rng() > 0.55 && !force) return null;                                   // not every day somebody wants to travel
  const list = nearby(world, from.x, from.z, 150, 1100, 'harbour').filter((o) => o.d.id !== from.id);
  if (!list.length) return null;
  // the first passage (the Passage goal forces the offer) goes to the nearest harbour, so the first run is short (owner, 2026-12-02)
  const { d: to, dist } = force ? list.reduce((a, o) => (o.dist < a.dist ? o : a)) : list[Math.floor(rng() * list.length) % list.length];
  const p = PEOPLE[Math.floor(rng() * PEOPLE.length) % PEOPLE.length];
  return { name: p.name, who: p.who, fromId: from.id, toId: to.id, toName: to.name, ...pierOf(to), reward: Math.round(15 + dist * 0.09), said: 0, timer: 12 };
}

/** called every frame while a passenger is aboard and the ship is sailing */
export function passengerTalk(pass, dt, ctx) {   // ctx: { mate, world, ship, state, dread }
  if (ctx.mate.busy || (ctx.mate.hush && ctx.mate.hush())) return;   // no chatter round the hut or the diver
  pass.timer -= dt;
  if (pass.timer > 0) return;
  pass.timer = 28 + Math.random() * 22;
  const p = PEOPLE.find((x) => x.name === pass.name) || PEOPLE[0];
  const say = (t, dk) => ctx.mate.say(t, dk, pass.name), chat = (t) => ctx.mate.aside(t, false, pass.name);   // chat: on the quota (ui/dom.js)
  if (!pass.arcSaid && ctx.state && ctx.state.story) {   // the first line of a voyage: someone who has sailed with you before carries on
    pass.arcSaid = true; const seen = ctx.state.story.pax || (ctx.state.story.pax = {}), n = seen[pass.name] || 0; seen[pass.name] = n + 1;
    const arc = ARC[pass.name]; if (arc && n >= 1 && arc[n - 1]) { say(arc[n - 1], n >= 3); return; }
  }
  const dk = ctx.dread > 0.55;
  const roll = Math.random();
  if (ctx.storm > 0.4 && roll < 0.6) { if (chat(SEASICK[Math.floor(Math.random() * SEASICK.length)]) && Math.random() < 0.4) ctx.mate.say('Lean over the downwind side. The OTHER side!'); return; }
  if (dk && roll < 0.5) { const own = DARK_BY[regionAt(ctx.ship.pos.x, ctx.ship.pos.z, ctx.state.seed)] || [], pool = pass.said % 2 && own.length ? own : DARK_LINES; say(pool[Math.floor(pass.said++ / 2) % pool.length], true); return; }
  if (ctx.hutWord) { const t = ctx.hutWord(ctx.ship.pos.x, ctx.ship.pos.z); if (t) { say(t, true); return; } }   // the hut's way, now and then (systems/hutword.js, T2)
  if (roll < 0.3) {                                                // a treasure hint: it goes on your chart
    const r = findRumour(ctx.world, { x: ctx.ship.pos.x, z: ctx.ship.pos.z }, ctx.state);
    if (r) {
      ctx.state.rumoured[r.d.id] = { name: r.d.name, x: Math.round(r.d.x), z: Math.round(r.d.z), source: pass.name, found: false };
      say(`My grandfather swore there was gold buried on ${r.d.name}, ${bearingName(r.d.x - ctx.ship.pos.x, r.d.z - ctx.ship.pos.z)} of here. I have put it on your chart. I never had a boat.`);
      return;
    }
  }
  if (roll < 0.55) {   // the passenger says something to the captain; Mara answers. A hint is rare: most times it gives way to an ordinary line
    const mine = MARA_BANTER.filter((x) => x.who === pass.name && (!x.hint || Math.random() < 0.2));
    if (mine.length) { const x = mine[Math.floor(Math.random() * mine.length)]; if (chat(x.p)) ctx.mate.say(x.m.replace('{day}', WEEK[ctx.state.dayN % 7]), false); return; }
  }
  if (chat(p.lines[pass.said % p.lines.length])) pass.said++;
}
