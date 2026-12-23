// The seven seats (owner, 2026-12-23; docs/CANON.md, docs/proposals/SEVEN_SEATS.md): six sailors who were on the sea before the captain, one at
// Tama and one in each of the five waters. Each stopped one errand short; the captain finishes it for them. Each finished errand fills a
// chair at the Table; the seventh is the captain's. First names only. Only the captain deals with them. This file is their words and
// what is known of them; systems/seats.js runs the errands, table.js and systems/lasterrand.js the Table. They are never shown on screen (owner,
// 2026-12-23): seatart.js draws only their places and what they left there.
// Never said: that they are gone, or that the captain is the seventh. Whether Mara can see them is never settled, either way: she never
// says a name, never greets one and never asks who the captain was talking to, and none of them looks at her.
// (no imports: the island builder reads this file, also without a browser (scripts/smoke.cjs lint); core/state.js hands the voyage in)
let voyage = null;
export const bindSeats = (st) => { voyage = st; };

/** at: their harbour; to: where the last errand goes; steps: the errands (jobs.js types), `after`: what is said when it is done, pages of
 *  one or two lines; remark: the one throwaway line, said after errand `remarkAt`; tell: what the harbour says when they are not there;
 *  thing: what the one who waited gives you (chest.js); seat: what they say at the Table; last: how they go (The Last Errand) */
export const PEOPLE = [
  { id: 'hollis', name: 'Hollis', at: '0,-1', to: '5,-1', job: 'The cook, in the tavern kitchen', place: 'THE KITCHEN',
    meet: '"Hollis. I cook. Mind the step, it\'s wet, it\'s always wet."',
    remarkAt: 0, remark: 'She is already gutting the first one. "Salt your fish before the water goes dark, Captain. After that you won\'t feel like cooking."',
    steps: [
      { type: 'fish', n: 2, ask: '"My daughter marries on Sunday, and the fish this week are small and sad. Two good ones, Captain."', after: ['"Now that is a fish." She holds it up by the tail to show the whole kitchen.'] },
      { type: 'fruit', n: 5, ask: '"Fruit for the cake now. Five, whatever is ripest."', after: ['The cake leans a little. "It has character," says Hollis.', 'She cuts two small pieces to taste, and gives you both. "Is that one going spare?" says Mara.'] },
      { type: 'carry', item: 'a slice of wedding cake, in a tin,', ask: '"This one is for the bride. She is at {to}. I would go myself, only I have something on the stove."',
        after: ['The bride is an old woman. She looks at the tin for a while before she takes it.', '"She said she\'d be back by Sunday."', 'She eats all of it, standing up, and gives you back the tin.'] },
    ],
    mara: 'Cake. We are carrying cake. Best cargo we ever had.',
    tell: { speaker: 'market', text: 'I went to light the tavern stove this morning. It was already warm.' },
    left: 'The kitchen is swept. One apron hangs on the hook, still damp.',
    thing: { id: 'caketin', name: 'A cake tin', text: 'Empty, and washed twice. It still smells of Sunday.' },
    seat: 'Hollis has the tin in her lap. "Have you eaten?"', book: 'Home.',
    last: '"Well," says Hollis. "I\'ve left something on the stove." She takes the tin.' },

  { id: 'ivo', name: 'Ivo', at: '6,0', to: '3,4', job: 'The man who mends the nets, at the end of the quay', place: 'THE END OF THE QUAY',
    meet: '"Ivo. Sit, if you like. I talk better when my hands are busy."',
    remarkAt: 0, remark: 'He is tying off a line while he looks at them. "Old knot, this. For a bronze hook. Nobody ties it now."',
    steps: [
      { type: 'crates', ask: '"My wife\'s boat went over in the squall. Her gear is still out there, floating. Bring it in for me."', after: ['He lays it all out on the quay and touches each thing once.'] },
      { type: 'spot', what: 'dolphins', n: 2, ask: '"She used to say the dolphins came for her boat. Look for them. Tell me if they still come."', after: ['He nods, and does not ask you anything else.'] },
      { type: 'carry', item: 'a letter that was never posted', ask: '"Her sister is at {to}. I wrote this, and then I did not post it. You know how it is."',
        after: ['The sister knows the handwriting before she opens it.', '"He says he\'s going out to look for her. He says he\'ll write when he has news."', '"Well. That\'s the news, then." She had two cups out. She puts them both away, and gives you the line the letter was tied with.'] },
    ],
    mara: 'It\'s very light, for a letter. I keep checking it\'s there.',
    tell: { speaker: 'fisher', text: 'We leave the torn nets at that end of the quay. In the morning they\'re mended. You don\'t ask, with a thing like that.' },
    left: 'A net hangs on the rail, finished. The needle is stuck through the last knot.',
    thing: { id: 'ivoknot', name: 'A knot', text: 'The old kind, for a bronze hook. It came round the letter. It has not come undone.' },
    seat: 'Ivo ties the knot and unties it. "Take your time. We did."', book: 'No news.',
    last: 'Ivo undoes the knot, winds the line round his hand, and goes.' },

  { id: 'esme', name: 'Esme', at: '4,-6', to: '8,-8', job: 'The chandler, behind her counter', place: 'THE CHANDLERY',
    meet: '"Esme. Rope, tar, lamp oil, and no questions. The no questions is free."',
    remarkAt: 0, remark: 'She runs a thumb down her ledger. "The man on the pier left my name out too. I took it for manners."',
    steps: [
      { type: 'crates', ask: '"Some crates of mine went over the side in a hurry. Get them back before the customs men do."', after: ['She puts a cloth over them. "What crates?"'] },
      { type: 'bounty', n: 1, ask: '"There\'s a raider who follows my boats. Sink him and I\'ll stop asking you to fetch things."', after: ['"Good. That was my cousin. He\'ll be furious. Good."'] },
      { type: 'carry', item: 'a box you are not to open', ask: '"A box for a friend at {to}. Don\'t open it. Don\'t shake it. It\'s all paid for, this one. Every penny."',
        after: ['The friend opens it on the spot. Tea, and two cups.', '"She always said she\'d do one honest run, and bring it herself."', 'She pours both, and lets one go cold. Then she dries it and gives it to you.'] },
    ],
    mara: 'I\'m not going to shake it. I\'m only saying it rattles.',
    tell: { speaker: 'harbourmaster', text: 'The chandlery? Shut, that one. There\'s a light in it some nights. I put it down to the glass.' },
    left: 'The shutters are down. On the step, a coil of good rope with your ship\'s name on the label.',
    thing: { id: 'esmecup', name: 'A tea cup', text: 'One of two. Paid for.' },
    seat: 'Esme has one cup in front of her. "You\'ll want to sit down for this. I\'m told the tea is good."', book: 'Paid.',
    last: '"All square, then." Esme takes the cup. She leaves a coin where it stood.' },

  { id: 'greta', name: 'Greta', at: '-8,-2', to: '-5,-2', job: 'The woman who draws the fish', place: 'THE DRAWING DESK',
    meet: '"Greta. Don\'t stand in the light. No, there. Good."',
    remarkAt: 0, remark: 'The pencil does not stop. "They all face the same way when they sleep. I\'ve never liked to ask what at."',
    steps: [
      { type: 'spot', what: 'whales', n: 1, ask: '"I have drawn every fish in this harbour. I want a whale. Find one and tell me how it moved."', after: ['She draws while you talk and does not look up once.'] },
      { type: 'fish', rare: true, n: 1, ask: '"Now something rare. Out deep, where the water goes dark blue."', after: ['She weighs it, measures it, draws it, and tips it back in. "It was only sitting for me."'] },
      { type: 'carry', item: 'a jar with a specimen in it', ask: '"The society at {to} is waiting for this. Carry it upright. They are particular, and so am I."',
        after: ['There is a gap on the shelf, and under it a label, already written, in her hand.', '"We dust round it every spring," says the clerk. "One gets used to a gap."', 'The jar fits. The clerk gives you the drawing that was lying in its place.'] },
    ],
    mara: 'It\'s looking at me. Captain, it\'s a jar and it\'s looking at me.',
    tell: { speaker: 'harbourmaster', text: 'Somebody puts drawings under my door. Good ones. I pin them up. It seems rude not to.' },
    left: 'The desk is clear, and the lamp is trimmed. The whale is on the wall, with your ship beside it for scale.',
    thing: { id: 'gretafish', name: 'A drawing', text: 'A fish you have never caught, drawn very exactly. It is dated, but not the year.' },
    seat: 'Greta is drawing. She does not look up. "Hold still. There."', book: 'Seen.',
    last: 'Greta turns her paper round so you can see it. It is all of you, at the table. She takes the other drawing and leaves this one.' },

  { id: 'bastien', name: 'Bastien', at: '0,6', to: '-3,5', job: 'The choirmaster, on the church steps', place: 'THE CHURCH STEPS',
    meet: '"Bastien. You\'re a baritone. No, don\'t say anything, I can tell from the walk."',
    remarkAt: 1, remark: 'He calls after you from the steps. "If you pass Tama, ring twice for us. Twice is plenty."',
    steps: [
      { type: 'fruit', n: 4, ask: '"Fruit, for the singers\' throats. Four will do. The sweet kind."', after: ['They practise with their mouths full and nobody can tell.'] },
      { type: 'spot', what: 'dolphins', n: 2, ask: '"They say the dolphins sing back. Find them, and listen for me."', after: ['"Higher than my sopranos?" he says, pleased. "Of course they are."'] },
      { type: 'carry', item: 'a bundle of hymn sheets', ask: '"The church at {to} lost its music in the fire. I promised them ours for Sunday."',
        after: ['The hymn number is still up on the board. The paint round it has faded.', '"We never liked to take it down. He was so sure he\'d come."', 'They sing it that night, a little rusty. In the second row they leave a space. They give you one sheet to keep.'] },
    ],
    mara: 'Go on, then. Hum it. Nobody\'s listening but me.',
    tell: { speaker: 'fisher', text: 'Nobody leads the choir. We just all seem to breathe in at once.' },
    left: 'The singing goes on, a little slower. Nobody stands at the front.',
    thing: { id: 'hymnsheet', name: 'A hymn sheet', text: 'One verse is marked in pencil: slower here, they will be tired.' },
    seat: 'Bastien gives the note, very low, and waits.', book: 'Sung.',
    last: '"From the top," says Bastien, to nobody. You can hear him for quite a long way.' },

  { id: 'dorin', name: 'Dorin', at: '-12,13', to: '-7,12', job: 'The mason, up on the sea wall', place: 'THE SEA WALL',
    meet: '"Dorin. Does that look level to you? Don\'t be kind."',
    remarkAt: 1, remark: 'He wipes his hands. "People think a sea wall is for keeping the water out."',
    steps: [
      { type: 'crates', ask: '"Our barge lost its load of tools in the swell. They float, the fools who made them. Fetch them back."', after: ['"Every chisel. You must have counted."'] },
      { type: 'bounty', n: 1, ask: '"A raider takes our timber before it gets here. I can\'t build a wall out of being patient."', after: ['The wall goes up a course a day. You can hear the hammer from the water. Only the one hammer.'] },
      { type: 'carry', item: 'a mason\'s level, wrapped in cloth,', ask: '"My old master is at {to}. Give him this. Tell him the wall is true. Tell him I\'m still looking for the stone."',
        after: ['His apprentice is there, white-haired. The master is under the grass behind the church. The wall is finished, all but one stone at the end.', '"He went to sea for a good one. We said any stone would do. He wouldn\'t have it."', 'He lays the level on top. The bubble slides about, and stops in the middle. "Keep it," he says. "It wants using."'] },
    ],
    mara: 'Everything on this ship leans, Captain. I looked. I wish I hadn\'t.',
    tell: { speaker: 'harbourmaster', text: 'The harbourmaster measures the sea wall with his hand, and then again. It is a course higher than yesterday. He seems grateful to somebody.' },
    left: 'The hammer has stopped. The wall runs on round the point, true all the way, and there is no gap in it.',
    thing: { id: 'dorinlevel', name: 'A mason\'s level', text: 'The bubble sits in the middle, even in a swell.' },
    seat: 'Dorin has a thumb on the table edge. "It\'s level. I checked."', book: 'True.',
    last: 'Dorin lays the level along the table one last time. "True," he says, and sounds surprised.' },
];
export const SEAT_IDS = PEOPLE.map((p) => p.id);
export const personOf = (id) => PEOPLE.find((p) => p.id === id) || null;

/** what the Table and the ending say (table.js, main.js, systems/lasterrand.js) */
export const CHAIRS = {
  title: 'THE OTHER CHAIRS',
  some: 'There are more chairs than there were. Some of them are taken.',
  all: 'There are more chairs than there were, three a side, and all of them are taken. Yours has been pulled out.',
  heavy: 'Nobody looks at you. They look at the wood in front of them.',
  mara: 'Mara stays on her feet. "Don\'t mind me, Captain. I like to stand."',
  book: (names) => `In the book, on lines of their own, in other hands: ${names.join(' ')} Under them, one empty line.`,
};
export const LAST = {
  open: 'You pass the die to Hollis. It goes from chair to chair. Each of them throws once, and looks at nobody.',
  yours: 'There is one candle, and one empty line. The die is warm from the others.',
  press: 'Throw',
  after: 'Where to, Captain?',
};
/** what is left in the sea chest when they have taken their own things back */
export const LAST_DRAWING = { id: 'tabledrawing', name: 'A drawing of a table', text: 'Six people and you. She has left a space beside your chair.' };
export const KEEP = 'That\'s somebody\'s, Captain. I\'d hang on to it.';

// ---- state: state.story.seats = { hollis: { met, step, told, mara, paid }, ... }
const all = (st) => st.story.seats || (st.story.seats = {});
export const prog = (id, st = voyage) => all(st)[id] || (all(st)[id] = { step: 0 });
export const seatDone = (id, st = voyage) => !!(st.story && st.story.seats && st.story.seats[id] && st.story.seats[id].step >= 3);
/** who is seated: six booleans, in the order they sit */
export const seated = (st = voyage) => SEAT_IDS.map((id) => seatDone(id, st));
export const seatCount = (st = voyage) => seated(st).filter(Boolean).length;
export const allSeated = (st = voyage) => seatCount(st) === SEAT_IDS.length;
/** the lines on arriving at the Table, or '' with nobody seated */
/** a page for the card: a line each */
export function chairLines(heavy, st = voyage) {   // one or two pages: three chairs on each, so the card never runs off a small screen
  const on = PEOPLE.filter((p) => seatDone(p.id, st)); if (!on.length) return [];
  const full = on.length === PEOPLE.length;
  const head = full ? CHAIRS.all : CHAIRS.some, l = on.map((p) => p.seat);
  return heavy ? [`${head}\n${CHAIRS.heavy}`] : [[head, ...l.slice(0, 3)].join('\n'), ...(l.length > 3 ? [l.slice(3).join('\n')] : [])];
}
/** the second page, all six seated: what they wrote, the empty line, and Mara, who has no chair */
export const bookLines = (st = voyage) => (allSeated(st) ? `${CHAIRS.book(PEOPLE.map((p) => p.book))}\n${CHAIRS.mara}` : '');
