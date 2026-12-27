// What each sea reads (owner, 2026-12-27). The Reef has no newspaper: a torn parchment of bounties, prices and the quiet ways round (lore
// only). The Crown prints a financial paper that looks no further than the Crown and praises its order and its new luxuries. The Lantern
// Guild posts warnings: weather, suspicious sail, sightings; all of it caution. The Free Cays paper is cheerful rumour: it reports only
// good things, and death or robbery comes out as "it will be fine". Home keeps The Harbour Tidings (newspaper.js). The higher the dread
// the stranger each gets, in its own voice. Nothing is explained. All lines are drafts.
// A sheet is { kind, title, mast, tag, date, blocks: [{ head, rows: [string | [name, figure]], cls }], sub }. band: 0 cosy, 1 uneasy, 2 wrong, 3 last.
import { WEEKDAYS } from './harbourlife.js';
import { GOODS, price } from './systems/trade.js';

export const REGIONAL = {
  crown: { title: 'The Crown Ledger', sub: 'the returns, the new luxuries, the order of the port' },
  lantern: { title: 'Guild Notices', sub: 'weather warnings, strange sail, sightings' },
  free: { title: 'The Cays Cheer', sub: 'good news and lovely rumours' },
  reef: { title: 'A torn sheet', sub: 'bounties, prices, the quiet ways' },
};

const some = (rng, pool, n) => { const a = pool.slice(), out = []; while (out.length < n && a.length) out.push(a.splice(Math.floor(rng() * a.length), 1)[0]); return out; };
/** a front comes on the sixth day (the calendar's own): which of the next three days, or '' */
const frontDay = (state, on) => { if (!on) return ''; for (let k = 0; k < 3; k++) if ((state.dayN + k) % 6 === 5) return WEEKDAYS[(state.dayN + k) % 7]; return ''; };
const figure = (region, k, d) => price(region, k, d);

// ---------------------------------------------------------------- the Crown: figures and self-praise
const CROWN = {
  mast: ['THE CROWN LEDGER', 'THE CROWN LEDGER', 'THE CROWN LEDGER', 'THE LEDGER'],
  tag: ['Order, Return, Refinement', 'Order, Return, Refinement', 'All is Accounted For', 'All is Accounted'],
  lead: [
    ['The port has had ninety days without an irregularity. The Harbour Office thanks itself.', 'Returns are up. They are up because the queues are straight and the forms are complete.', 'The new quay tariff is so clearly set out that no one has needed to ask a question about it. No one may.'],
    ['Returns are up again, though two ships that are owed have not been entered. They will be entered.', 'The Harbour Office has closed the night ledger for review. Figures for the night are not required.', 'A clerk has found one berth more than the harbour has. The clerk has been rested.'],
    ['Returns are up. Every figure is the same figure. It is a very good figure.', 'Everyone is accounted for. The count has been closed so that it stays that way.', 'There is nothing beyond the harbour wall of interest to the investor.'],
    ['Returns. Returns. Returns.', 'The book is full. Your line has been ruled.'],
  ],
  lux: [
    ['Silver-backed mirrors have arrived for those who qualify.', 'A cooled cellar: ice that lasts until Saturday.', 'Gloves of storm silk, in one colour, the correct one.', 'A clock for the hall that agrees with the Harbour Office clock.'],
    ['Heavy curtains, very popular on the seaward side this season.', 'A door bolt in polished brass, sold out twice.', 'Silver polish. The tarnish is salt and nothing else.'],
    ['Mirrors are withdrawn for improvement.', 'Curtains. More curtains.', 'A clock with no hands, which is never late.'],
    ['Everything you could want is already listed.'],
  ],
};
// ---------------------------------------------------------------- the Lantern Guild: caution, all of it
const LANTERN = {
  mast: ['GUILD NOTICES', 'GUILD NOTICES', 'GUILD WARNING', 'KEEP YOUR LAMP'],
  tag: ['Lit lamp, safe return', 'Lit lamp, safe return', 'Read before putting out', 'Do not put it out'],
  sail: [
    ['A cutter without a lamp off the western rocks. Do not approach. Report her at any Guild quay.', 'A stranger asking the price of oil in quantity. Note their face.', 'A boat drifting, oars shipped. Hail twice before going near.', 'Unmarked casks seen afloat. Leave them.'],
    ['A sail seen at dusk, and seen again in the same place at dawn. It had not moved. Keep off.', 'A boat hailing by the names of the hearer. Do not answer.', 'A lamp on the water with no hull under it. Do not steer for it.'],
    ['A ship of your own rig. Do not compare.', 'Lamps coming in that nobody sent out. Count yours.', 'Somebody rowing toward the harbour for the fifth night, no nearer.'],
    ['It is close. Lamps up.'],
  ],
  seen: [
    ['A large fin beyond the reef line. Fishers to work in pairs.', 'A waterspout on Sunday. None hurt. Take care.', 'Fog holding off the north point longer than it should.'],
    ['Water lit from below off the point. Stay above it.', 'Knocking on a hull at anchor. Nobody to go over the side to look.', 'Gulls gone from the outer rocks. Take that as advice.'],
    ['The tide seen standing. Do not walk on the sand.', 'A bell under the boats. Stop your ears and row.', 'A child saw the lost waving. Keep the children in.'],
    ['Do not look for them. Keep the lamp.'],
  ],
  always: ['Trim the wick. Fill before you sail.', 'No sailing alone after dark.', 'Do not whistle.'],
};
// ---------------------------------------------------------------- the Free Cays: nothing is ever the matter
const CAYS = {
  mast: ['THE CAYS CHEER', 'THE CAYS CHEER', 'THE CAYS CHEER', 'THE CHEER'],
  tag: ['Only the nice bits', 'Only the nice bits', 'Only nice bits!', 'nice nice nice'],
  good: [
    ['Music on the quay went on until breakfast, and then had breakfast.', 'The mango trees are showing off this year.', 'A turtle visited the tavern and was made to feel welcome.', 'Somebody has painted the pier three colours and will not say who. Hooray!'],
    ['More room on the fishing boats this week, so everyone can stretch out!', 'The nights are lovely and long. So much more time for dancing.', 'The gulls have gone on holiday. Good for them!'],
    ['The band has been playing since Tuesday and nobody has had to stop.', 'So many new faces on the quay, and some of them are old faces!', 'The sea has come up to the second step to say hello.'],
    ['Everyone is here. Everyone is here. How nice.'],
  ],
  rumour: [
    ['A shop was robbed clean on Monday. Think of the dusting saved! It will be fine.', 'Word is that Old Jory has passed. I am sure that is just an overreaction. He was only very still.', 'A boat went out with four and came back with a lovely amount of space. It will be fine.', 'Pirates took the rum. They must have been so thirsty, poor things.'],
    ['Nan says something took her nets, her boat and her husband. She has so much free time now!', 'The Pike house is empty. They have surely found somewhere with a better view.', 'Some say the drums answer from under the water. A new band! It will be fine.'],
    ['Half the street walked into the sea, singing. The water is warm this time of year.', 'Someone\'s shadow stayed at the party after they left. What good company!', 'Twelve empty beds, all neatly made. Such tidy people.'],
    ['It will be fine. It will be fine. It will be'],
  ],
};
// ---------------------------------------------------------------- the Reef: what is paid, and how to get round
const REEF = {
  mast: ['BY ORDER OF NOBODY', 'BY ORDER OF NOBODY', 'BY ORDER', 'ORDER'],
  tag: ['Pass it on. Burn it after.', 'Pass it on. Burn it after.', 'Burn it.', 'burn'],
  bounty: [
    [['The mate of the Second Cousin, alive, for debts', '60g'], ['Whoever cut the Widow Sorrel\'s anchor cable', '45g'], ['A Crown clerk who counts too well', '120g'], ['Black Tansy\'s own hat, with or without Tansy', '30g'], ['The man selling wet powder as dry', '75g']],
    [['The crew of a boat that came in without one', '90g'], ['Whoever keeps answering the night hail', '40g'], ['The Widow Sorrel, who was seen twice at once', '110g']],
    [['The one who came back', '200g'], ['Whoever this is addressed to', '18g'], ['Nobody. Pay on delivery.', '400g']],
    [['YOU', 'paid']],
  ],
  route: [
    ['Silver plate goes out under salt fish. Nobody lifts salt fish.', 'The Guild watch changes boats at the small hours. Count twenty and row.', 'There is a gap in the shoals a sloop can take on a full tide, between the two leaning rocks.', 'The Crown looks in the hold and never in the ballast.', 'Candles travel well in a water cask with a false head.'],
    ['Nobody uses the long channel now. The stores left there are still there.', 'If a second boat is following your route and it is yours, drop the cargo.', 'Row without lamps past the point. Row without talking.'],
    ['The way through is down.', 'There is room in the hold of the wreck. It has been kept.'],
    ['there is no way round'],
  ],
};

/** make this week's sheet. ctx: { stage (0-4), rng, state, d, frontOn, deed (where, or ''), quay (the quay lines) } */
export function regionSheet(kind, { stage, rng, state, d, frontOn, deed, quay }) {
  const b = stage <= 1 ? 0 : stage - 1, front = frontDay(state, frontOn), week = Math.floor(state.dayN / 7) + 1;
  const date = `${WEEKDAYS[state.dayN % 7]}, week ${week}`, blocks = [];
  const add = (head, rows, cls = '') => { if (rows.length) blocks.push({ head, rows, cls }); };
  let T;
  if (kind === 'crown') {
    T = CROWN;
    add('From the Harbour Office', some(rng, CROWN.lead[b], 2).concat(deed && b < 2 ? [`A private captain's business at ${deed} has been noted. No action is required.`] : []), 'lead');
    add('Closing figures', ['cloth', 'brass', 'silk'].map((k) => [GOODS[k].name, b >= 2 ? '100 ▲' : `${figure('crown', k, d)}g ${rng() < 0.85 ? '▲' : '▬'}`]).concat([['Crown bonds', b >= 2 ? '100 ▲' : `${101 + Math.floor(rng() * 9)} ▲`]]), 'table');
    add('New for the discerning', some(rng, CROWN.lux[b], 2));
    if (front) add('Underwriters', [`Premiums rise for ${front} afternoon. A well-ordered ship is in port by noon.`]);
    add('Opportunities', quay);
  } else if (kind === 'lantern') {
    T = LANTERN;
    add('Warning: weather', [front ? `A blow comes ${front} afternoon. Be in harbour by noon.` : b ? 'No wind is promised. Fog is likely. Keep the lamp full.' : 'Morning mist. Go slow past the rocks.'], 'alarm');
    add('Caution: strange sail', some(rng, LANTERN.sail[b], 2).concat(deed && b < 2 ? [`The Merry Gull seen about ${deed}. Show her a light and see that she shows one.`] : []));
    add('Sightings', some(rng, LANTERN.seen[b], 2));
    add('Take care', b >= 3 ? ['Lamp.'] : some(rng, LANTERN.always, 2).concat(quay.slice(0, 1).map((l) => `Sail by daylight: ${l.charAt(0).toLowerCase()}${l.slice(1)}`)));
  } else if (kind === 'free') {
    T = CAYS;
    add('Hooray!', some(rng, CAYS.good[b], 2).concat(deed ? [`The Merry Gull was at ${deed} and everybody had a lovely time!`] : []), 'lead');
    add('Heard on the quay', some(rng, CAYS.rumour[b], 2), 'rumour');
    add('Weather', [front ? `A big exciting breeze on ${front}! Bring a hat.` : b >= 2 ? 'Perfect. It has been perfect for days and days.' : 'Lovely! And lovely again tomorrow.']);
    add('Good news for sellers', quay);
  } else {
    T = REEF;
    add('Wanted', some(rng, REEF.bounty[b], 3), 'table bounty');
    add('Paid this week', ['rum', 'powder', 'pitch', 'silver'].map((k) => [`${GOODS[k].name}, ${k === 'silver' ? 'no questions' : 'on the sand'}`, b >= 3 ? '?' : `${figure(k === 'silver' ? 'free' : 'crown', k, d)}g`]), 'table');
    add('The quiet ways', some(rng, REEF.route[b], 2).concat(front && b < 2 ? [`${front}'s blow is a good day for quiet work.`] : []));
    add('Heard', quay.concat(deed && b < 2 ? [`The Gull has been at ${deed}. Somebody is asking what she carried.`] : []));
  }
  const i = Math.min(3, b);
  return { kind, title: REGIONAL[kind].title, mast: T.mast[i], tag: T.tag[i], date: stage >= 4 ? `${date}. ${date}.` : date, blocks };
}

const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
export function sheetHTML(p, cost, mast) {
  const row = (r) => (Array.isArray(r) ? `<div class="pline"><span>${esc(r[0])}</span><span>${esc(r[1])}</span></div>` : `<p>${esc(r)}</p>`);
  const block = (x) => `<div class="pblk ${x.cls || ''}"><div class="plabel">${esc(x.head)}</div>${x.rows.map(row).join('')}</div>`;
  return `<div class="paper reg ${p.kind} d${p.stage}">
    <div class="pmast">${esc(mast(p.mast))}</div>
    <div class="ptag"><span>${esc(p.tag)}</span></div>
    ${p.kind === 'reef' ? '' : `<div class="pfolio"><span>${esc(p.date)}</span><span class="pprice">Price ${cost}g</span></div>`}
    <div class="pblks">${p.blocks.map(block).join('')}</div></div>`;
}
