// Every story in the game and what it is (owner, 2026-12-25: "those 4 as the main story endings and sidestories as a seperate endeavour,
// that are not tied to the main story and can be played without it"; docs/proposals/FOUR_AND_SIDE.md). One list, read by the game, the
// log and the Workshop's story map.
//   main   leads to one of the four endings (line: rises | seat | captains | tune). `from`: the chapter it wakes in (0 = I)
//   side   stands alone: it gives no sign, no weight at the Table and opens no fog; its place only has to be reachable
//   off    not in the game. Turn it to 'side' and it is back as it was; what an old save has finished stays finished
// The main story never needs, counts or mentions a side story: `npm run workshop:story` fails if it does.
export const STORIES = {
  // the four
  rises: { kind: 'main', line: 'rises' }, seat: { kind: 'main', line: 'seat' }, captains: { kind: 'main', line: 'captains' }, tune: { kind: 'main', line: 'tune' },
  // the threads that belong to them (threads.js), awake in every game from their chapter on
  music: { kind: 'main', line: 'tune', from: 4 }, bell: { kind: 'main', line: 'rises', from: 4 }, captain: { kind: 'main', line: 'seat', from: 4 }, colour: { kind: 'main', line: 'rises', from: 5 },
  // side stories
  hesk: { kind: 'side' }, patience: { kind: 'side' }, widow: { kind: 'side' }, residents: { kind: 'side' },
  // resting
  coin: { kind: 'off' }, house: { kind: 'off' }, hollow: { kind: 'off' }, toll: { kind: 'off' }, quiet: { kind: 'off' }, charter: { kind: 'off' },
  ghosts: { kind: 'off' }, fragments: { kind: 'off' }, edge: { kind: 'off' }, diver: { kind: 'off' },
};
export const storyOn = (id) => !!STORIES[id] && STORIES[id].kind !== 'off';
export const isMain = (id) => !!STORIES[id] && STORIES[id].kind === 'main';
