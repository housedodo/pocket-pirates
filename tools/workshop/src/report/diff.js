// Compares two measurements (probe.js) and says in plain sentences what the change does to play. Pure: the page and the command line use it.
//   level 3  play is broken there: a pier that cannot be reached, a place that is gone, a gap the Gull cannot pass
//   level 2  it plays differently: she stops elsewhere, turns wider, E reaches less far
//   level 1  worth trying by hand: something is drawn where the hull goes, or moves further than it did
//   level 0  only the look
export const LEVELS = [['Only the look', 'Looks different; the ship, E and other places are untouched.'], ['Try it by hand', 'Measured, but whether it feels right needs a player.'], ['Plays differently', ''], ['Breaks play', '']];
const LOW = 0.8, SHIP = 4.4, r1 = (x) => (Math.abs(x) < 10 ? Math.round(x * 10) / 10 : Math.round(x));
const more = (d, unit = '') => `${r1(Math.abs(d))}${unit}`;
const SAIL = {   // [what, unit, smallest change worth telling, more is...]
  'speed.0': ['Top speed with the wind behind', '', 0.03, 'faster', 'slower'], 'speed.45': ['Speed on a broad reach', '', 0.03, 'faster', 'slower'], 'speed.90': ['Speed across the wind', '', 0.03, 'faster', 'slower'], 'speed.135': ['Speed close to the wind', '', 0.03, 'faster', 'slower'], 'speed.180': ['Speed straight into the wind', '', 0.03, 'faster', 'slower'],
  toSpeed: ['Time to nine tenths of her speed', ' s', 0.05, 'longer', 'shorter'], turn90: ['Time to turn a quarter', ' s', 0.05, 'longer', 'shorter'], turnWide: ['Room she needs to turn', '', 0.05, 'wider', 'tighter'], anchorStop: ['Way she makes after the anchor drops', '', 0.05, 'longer', 'shorter'], sailStop: ['Way she makes after the sails come in', '', 0.05, 'longer', 'shorter'], row: ['Speed under oars', '', 0.03, 'faster', 'slower'],
  'calm.pitch': ['Nodding in a light sea', '°', 0.12, 'more', 'less'], 'calm.roll': ['Rolling in a light sea', '°', 0.12, 'more', 'less'], 'calm.heave': ['Rising and falling in a light sea', '', 0.12, 'more', 'less'], 'gale.pitch': ['Nodding in a gale', '°', 0.12, 'more', 'less'], 'gale.roll': ['Rolling in a gale', '°', 0.12, 'more', 'less'], 'gale.heave': ['Rising and falling in a gale', '', 0.12, 'more', 'less'],
};
const SO = {   // what a sailing number means for play
  turnWide: (d) => (d > 0 ? 'Piers, the race marks and narrow passages get harder.' : 'Piers and narrow passages get easier.'), anchorStop: (d) => (d > 0 ? 'She may drift out of reach of what E was pressed for (the hold ends after 8).' : 'E catches sooner.'), sailStop: (d) => (d > 0 ? 'She must be brought in earlier at a pier.' : 'She can be brought in later at a pier.'),
  toSpeed: () => 'It changes how a chase starts and how long a mistake costs.', turn90: () => 'It changes how a raider or a rock can be dodged.', row: () => 'Dead calm and the fog lanes are timed for the oars.', 'gale.roll': () => 'The horizon and the deck lines move with it. Try it in a storm.', 'gale.pitch': () => 'The bow meets the sea at another moment. Try it in a storm.',
};

export function compare(A, B, meta = {}) {
  const out = [], add = (level, area, text, x = {}) => out.push({ level, area, text, ...x }), ids = Object.keys(B.objects), isle = (S, id) => (S.objects[id] || {}).isle, nm = (id) => (B.objects[id] || A.objects[id] || { name: id }).name;
  /** the same finding at many places is one sentence */
  const pile = new Map(), at = (key, level, area, id, amount, x = {}) => { const p = pile.get(key) || { level, area, list: [], ...x }; p.list.push({ id, amount, ...(x.per ? x.per : {}) }); pile.set(key, p); };

  // ---- things that came or went
  const gone = Object.keys(A.objects).filter((id) => !B.objects[id]), came = ids.filter((id) => !A.objects[id]);
  for (const id of gone) at('gone', isle(A, id) ? 3 : 1, 'Other places', id, 0); for (const id of came) at('came', 1, 'Other places', id, 0);
  for (const [id, why] of B.failed || []) if (!(A.failed || []).some(([x]) => x === id)) add(3, 'Other places', `${nm(id)} cannot be built any more: ${why}`, { places: [id] });

  // ---- the numbers of the game
  for (const [k, b] of Object.entries(B.numbers.named)) {
    const a = A.numbers.named[k]; if (!a || a.v === b.v) continue;
    if (b.v === null) { add(1, b.area, `${b.what}: the rule is written differently now, so it could not be read. Check src/${b.file}.`, { src: [b.file] }); continue; } if (a.v === null) continue;
    const so = k === 'ship.radius' ? (b.v > a.v ? 'She stops further from everything, and passages narrower than ' + r1(b.v * 2) + ' are shut to her.' : 'She comes closer to everything before she stops; her hull is 1.4 to each side.') : k.startsWith('reach.') ? (b.v < a.v ? 'Players have to come closer than they are used to.' : 'It answers sooner, and may cover another action nearby.') : 'It counts at every island.';
    add(b.area === 'Interaction' && b.v < 6 ? 3 : 2, b.area, `${b.what} is ${b.v} now, it was ${a.v}. ${so}`, { from: a.v, to: b.v, src: [b.file] });
  }
  const other = []; for (const [k, b] of Object.entries(B.numbers.other)) { const a = A.numbers.other[k]; if (a && a.v !== b.v) other.push({ k, from: a.v, to: b.v, note: b.note }); }
  for (const o of other) { const [f, n] = o.k.split(' '); if (n === 'MAX_SPEED' || n === 'ROW_SPEED') continue; add(1, 'Numbers', `${n} is ${o.to} now, it was ${o.from}.${o.note ? ` In the code: "${o.note}"` : ''}`, { from: o.from, to: o.to, src: [f] }); }

  // ---- how the Gull sails
  if (A.ship && B.ship) for (const [k, [what, unit, tol, up, down]] of Object.entries(SAIL)) {
    const a = A.ship[k], b = B.ship[k]; if (a == null || b == null) { if (a !== b) add(3, 'Movement', `${what}: she no longer gets there in the trial.`, { src: ['ship.js'] }); continue; }
    if (Math.abs(b - a) <= Math.max(Math.abs(a) * tol, 0.05)) continue; const big = Math.abs(b - a) > Math.abs(a) * 0.2;
    add(/^(calm|gale)/.test(k) ? 1 : 2, 'Movement', `${what} is ${r1(b)}${unit}, it was ${r1(a)}${unit}: ${big ? 'much ' : ''}${b > a ? up : down}. ${SO[k] ? SO[k](b - a) : ''}`.trim(), { from: a, to: b, src: ['ship.js'] });
  }

  // ---- islands and harbours
  for (const id of ids) {
    const a = isle(A, id), b = isle(B, id); if (!a || !b) continue;
    const moved = Math.hypot(a.x - b.x, a.z - b.z); if (moved > 0.5) { at('moved', 2, 'Other places', id, moved); }
    if (a.type !== b.type) at('type', 2, 'Other places', id, 0);
    const far = b.shore.map((r, i) => r - a.shore[i]), up = Math.max(...far), dn = Math.min(...far);
    if (up > 0.3) at('shore+', 2, 'Collision', id, up); if (dn < -0.3) at('shore-', 2, 'Collision', id, -dn);
    const key = (s) => s.what, As = new Map(), Bs = new Map(); for (const s of a.solids) As.set(key(s) + (As.has(key(s)) ? '2' : ''), s); for (const s of b.solids) Bs.set(key(s) + (Bs.has(key(s)) ? '2' : ''), s);
    for (const [k, s] of Bs) { const o = As.get(k); if (!o) { at(`new:${s.what}`, 2, 'Collision', id, s.r, { what: s.what }); continue; } const len = ((s.hl || 0) - (o.hl || 0)) * 2, wide = s.r - o.r, mv = Math.hypot(s.x - o.x, s.z - o.z) - Math.abs(len) / 2; if (Math.abs(len) > 0.3) at(`${len > 0 ? 'long' : 'short'}:${s.what}`, 2, 'Collision', id, Math.abs(len), { what: s.what }); if (Math.abs(wide) > 0.1) at(`${wide > 0 ? 'wide' : 'slim'}:${s.what}`, 2, 'Collision', id, Math.abs(wide), { what: s.what }); if ((s.bare || 0) > 1.2 && (s.bare || 0) - (o.bare || 0) > 0.8) at(`bare:${s.what}`, 2, 'Collision', id, s.bare, { what: s.what }); if (mv > 0.3) at(`shift:${s.what}`, 2, 'Collision', id, mv, { what: s.what }); }
    for (const [k, s] of As) if (!Bs.has(k)) at(`lost:${s.what}`, 2, 'Collision', id, 0, { what: s.what });
    if (b.dock && a.dock) { const reach = (B.numbers.named['reach.pier'] || {}).v || 22, was = (A.numbers.named['reach.pier'] || {}).v || 22, ra = was - a.dock.off, rb = reach - b.dock.off; if (rb <= 0.5 && ra > 0.5) at('dock-shut', 3, 'Interaction', id, rb); else if (Math.abs(rb - ra) > 1) at(rb < ra ? 'dock-less' : 'dock-more', rb < 5 ? 2 : 1, 'Interaction', id, rb); const ms = Math.hypot(a.dock.x - b.dock.x, a.dock.z - b.dock.z); if (ms > 0.5) at('dock-moved', 2, 'Interaction', id, ms); } else if (a.dock && !b.dock) at('dock-gone', 3, 'Interaction', id, 0);
    if (a.near && b.near && Math.abs(a.near.gap - b.near.gap) > 1) { const w = b.near.gap; at(w < SHIP && a.near.gap >= SHIP ? 'gap-shut' : w < a.near.gap ? 'gap-less' : 'gap-more', w < SHIP ? 3 : w < 14 && w < a.near.gap ? 2 : 1, 'Other places', id, w); }
    const T = new Map((a.through || []).map((t) => [t.src.replace(/:\d+$/, '') + t.kind, 0])); for (const t of a.through || []) { const k = t.src.replace(/:\d+$/, '') + t.kind; T.set(k, Math.max(T.get(k), t.out)); }
    const seen = new Set(); for (const t of b.through || []) { const k = t.src.replace(/:\d+$/, '') + t.kind, o = T.get(k); if (seen.has(k) || !(o === undefined || t.out > o + 0.6)) continue; seen.add(k); at(`thru:${t.kind}:${t.src}`, t.kind === 'hull' ? 2 : 1, 'Collision', id, t.out, { src: [t.src], kind: t.kind }); }
  }
  const many = (l) => (l.length === 1 ? nm(l[0].id) : `${l.length} places`), span = (l) => { const v = l.map((x) => x.amount), a = Math.min(...v), b = Math.max(...v); return r1(a) === r1(b) ? `${r1(b)}` : `${r1(a)} to ${r1(b)}`; };
  const SAY = {
    gone: (l) => `${many(l)} ${l.length === 1 ? 'is' : 'are'} gone. Old saves, the chart and errands may still name ${l.length === 1 ? 'it' : 'them'}.`, came: (l) => `${many(l)} ${l.length === 1 ? 'is' : 'are'} new.`, moved: (l) => `${many(l)} moved by ${span(l)}. Charts in old saves, letters and riddles that give the way may point wrong.`, type: (l) => `${many(l)} changed kind.`,
    'shore+': (l) => `The shore the ship stops at reaches up to ${span(l)} further out at ${many(l)}.`, 'shore-': (l) => `The ship can come up to ${span(l)} closer to the shore at ${many(l)}.`,
    'dock-shut': (l) => `The pier cannot be reached any more at ${many(l)}: the ship is stopped before E answers.`, 'dock-less': (l) => `E at the pier has less room at ${many(l)}: ${span(l)} left between where the ship is stopped and where E ends.`, 'dock-more': (l) => `E at the pier has more room at ${many(l)}: ${span(l)}.`, 'dock-moved': (l) => `The mooring moved by ${span(l)} at ${many(l)}. The camera, the crew walking ashore and boats lying there follow it.`, 'dock-gone': (l) => `${many(l)} lost ${l.length === 1 ? 'its' : 'their'} pier.`,
    'gap-shut': (l) => `The Gull no longer fits between ${many(l)} and the next island: ${span(l)} wide, she needs ${SHIP}.`, 'gap-less': (l) => `The passage to the next island is narrower at ${many(l)}: ${span(l)}.`, 'gap-more': (l) => `The passage to the next island is wider at ${many(l)}: ${span(l)}.`,
  };
  const SOLID = { bare: (w, l) => `${w} stops the ship where nothing is drawn at ${many(l)}: ${span(l)} past the last thing to see.`, new: (w, l) => `The ship now hits ${w} at ${many(l)}.`, lost: (w, l) => `The ship now sails through ${w} at ${many(l)}: it is not solid any more.`, long: (w, l) => `${w} is ${span(l)} longer for the ship at ${many(l)}.`, short: (w, l) => `${w} is ${span(l)} shorter for the ship at ${many(l)}.`, wide: (w, l) => `${w} stops the ship ${span(l)} earlier at ${many(l)}.`, slim: (w, l) => `${w} lets the ship ${span(l)} closer at ${many(l)}.`, shift: (w, l) => `${w} moved by ${span(l)} for the ship at ${many(l)}.` };
  for (const [key, p] of pile) {
    p.list.sort((a, b) => b.amount - a.amount); const [k, ...rest] = key.split(':'); let t = SAY[key] ? SAY[key](p.list) : null;
    if (!t && SOLID[k]) { t = SOLID[k](p.what, p.list); t = t[0].toUpperCase() + t.slice(1); }
    if (!t && k === 'thru') t = p.kind === 'hull' ? `Something is drawn at hull height where nothing is solid, at ${many(p.list)}: the Gull sails through it, ${span(p.list)} out from the solid edge.` : `Something hangs at mast height past the solid edge at ${many(p.list)}: the rigging goes through it.`;
    void rest; add(p.level, p.area, t || key, { places: p.list.map((x) => x.id), src: p.src });
  }

  // ---- objects by themselves: size, motion, cost, look
  const looks = [], size = (b) => (b ? [b[3] - b[0], b[4] - b[1], b[5] - b[2]] : [0, 0, 0]);
  const O = new Map(), pileO = (key, id, x) => { const p = O.get(key) || { ids: [], ...x }; p.ids.push(id); O.set(key, p); };
  for (const id of ids) {
    const a = A.objects[id], b = B.objects[id]; if (!a) continue; if (a.shape === b.shape && a.skin === b.skin && JSON.stringify([a.box, a.sweep]) === JSON.stringify([b.box, b.sweep])) continue;
    const sa = size(a.box), sb = size(b.box), d = sb.map((v, i) => v - sa[i]), grew = d.some((v) => Math.abs(v) > 0.25);
    if (grew && !b.isle) { const w = ['wider', 'higher', 'deeper'], l = ['narrower', 'lower', 'shallower'], t = d.map((v, i) => (Math.abs(v) > 0.25 ? `${more(v)} ${v > 0 ? w[i] : l[i]}` : null)).filter(Boolean).join(', '); pileO(`size:${t}`, id, { t, cat: b.cat }); }
    const wa = a.sweep || a.box, wb = b.sweep || b.box; if (wa && wb && b.sweep) { const g = Math.max(...wb.map((v, i) => (i < 3 ? wa[i] - v : v - wa[i]))), st = Math.max(...b.box.map((v, i) => (i < 3 ? a.box[i] - v : v - a.box[i]))); if (g > 0.3 && g > st + 0.2) pileO('sweep', id, { g }); }
    const cap = b.isle ? (b.cat === 'Hand-made places' ? 3500 : 2000) : 0; if (cap && b.tris > cap && a.tris <= cap) pileO('cost', id, { cap });
    if (!b.isle && b.tris > a.tris * 1.5 && b.tris - a.tris > 300) pileO('heavy', id, {});
    if (!grew && (a.skin !== b.skin || !out.some((f) => (f.places || []).includes(id)))) looks.push(id);
  }
  const CATSAY = { 'The Merry Gull': (t) => `Her own collision stays a circle of ${B.numbers.named['ship.radius'].v}, set in src/main.js. Look at her beside a pier.`, Ships: () => 'Other ships are hit as circles set per kind in src/traffic.js; the circle does not grow with the drawing.', Buildings: () => 'On a quay the ship hits a circle set by the place, not by the house. Look at it beside its neighbour.' };
  for (const [key, p] of O) {
    const names = p.ids.length === 1 ? nm(p.ids[0]) : `${p.ids.length} objects`, many1 = p.ids.length > 1;
    if (key.startsWith('size')) add(['The Merry Gull', 'Ships', 'Buildings'].includes(p.cat) ? 1 : 0, 'Size', `${names} ${many1 ? 'are' : 'is'} ${p.t}. ${CATSAY[p.cat] ? CATSAY[p.cat](p.t) : ''}`.trim(), { places: p.ids });
    else if (key === 'sweep') add(1, 'Movement', `Moving parts reach further than before at ${names}: up to ${r1(p.g)}. Check that they stay clear of the ship's masts and of people.`, { places: p.ids });
    else if (key === 'cost') add(1, 'Cost', `${names} ${many1 ? 'go' : 'goes'} over the limit of ${p.cap} triangles.`, { places: p.ids });
    else add(1, 'Cost', `${names} ${many1 ? 'cost' : 'costs'} half as much again to draw.`, { places: p.ids });
  }
  if (looks.length) add(0, 'Look', `${looks.length === 1 ? nm(looks[0]) : `${looks.length} objects`} ${looks.length === 1 ? 'looks' : 'look'} different in colour, texture or detail.`, { places: looks });

  // code that decides play and changed without a number or a model to show for it: said, not guessed at
  const RULES = { 'systems/interact.js': 'what E does', 'systems/danger.js': 'raiders, fire, boarding', 'systems/passes.js': 'the ways through the fog wall', 'systems/gearplay.js': 'the bell and the boat', 'solids.js': 'what pushes the ship out', 'float.js': 'how hulls ride', 'ship.js': 'how the Gull sails', 'weather.js': 'wind and storms', 'combat.js': 'fighting', 'traffic.js': 'other ships', 'systems/shallows.js': 'the shallows', 'systems/race.js': 'the race', 'main.js': 'the main loop', 'input.js': 'the controls' };
  const told = new Set(out.flatMap((f) => (f.src || []).map((s) => s.replace(/^src\//, '').replace(/:\d+$/, '')))), quiet = (meta.files || []).map((f) => f.replace(/^src\//, '')).filter((f) => RULES[f] && !told.has(f));
  if (quiet.length) add(1, 'Rules', `The code changed for ${quiet.map((f) => `${RULES[f]} (${f})`).join(', ')}, with no number or shape to show for it. Run the smoke test and play it.`, { src: quiet });
  out.sort((a, b) => b.level - a.level || (b.places || []).length - (a.places || []).length);
  // outlines before and after, for the maps
  const maps = {}; for (const f of out) if (f.level && ['Collision', 'Interaction', 'Other places'].includes(f.area)) for (const id of (f.places || []).slice(0, 3)) if (!maps[id] && (isle(A, id) || isle(B, id)) && Object.keys(maps).length < 40) { const cut = (i) => i && { x: i.x, z: i.z, shore: i.shore, solids: i.solids, dock: i.dock, through: (i.through || []).slice(0, 6) }; maps[id] = { a: cut(isle(A, id)), b: cut(isle(B, id)) }; }
  const names = {}; for (const f of out) for (const id of (f.places || []).slice(0, 60)) names[id] = nm(id);
  return { from: A.rev, to: B.rev, ...meta, measured: ids.length, findings: out.map((f) => ({ ...f, count: (f.places || []).length, places: (f.places || []).slice(0, 60) })), names, maps, standing: standing(B) };
}
/** what is already so in this version, change or no change: drawn at hull height, not solid */
export function standing(S) {
  const by = new Map(); for (const [id, o] of Object.entries(S.objects)) for (const t of (o.isle || {}).through || []) if (t.kind === 'hull' && t.out > 2.2) { const f = t.src.replace(/^src\//, '').replace(/:\d+$/, ''), p = by.get(f) || { file: f, places: new Set(), out: 0, worst: '' }; p.places.add(id); if (t.out > p.out) { p.out = t.out; p.worst = id; } by.set(f, p); }
  return [...by.values()].map((p) => ({ file: p.file, count: p.places.size, out: r1(p.out), worst: p.worst, name: (S.objects[p.worst] || {}).name })).sort((a, b) => b.count - a.count).slice(0, 8);
}
export function reportMarkdown(R) {
  const L = [`# What the change does to play`, '', `${R.from} against ${R.to}${R.dirty ? ' with uncommitted changes' : ''}. ${R.measured} objects and places measured.`, ''];
  if (R.files && R.files.length) L.push(`Changed files: ${R.files.slice(0, 30).join(', ')}${R.files.length > 30 ? ` and ${R.files.length - 30} more` : ''}`, '');
  if (!R.findings.length) L.push('Nothing measurable changed: collision, reach, sailing, sizes and looks are the same.', '');
  for (const lv of [3, 2, 1, 0]) { const f = R.findings.filter((x) => x.level === lv); if (!f.length) continue; L.push(`## ${LEVELS[lv][0]}`, ''); for (const x of f) L.push(`- **${x.area}.** ${x.text}${x.count > 1 ? ` (${x.places.slice(0, 5).map((i) => R.names[i] || i).join(', ')}${x.count > 5 ? ` and ${x.count - 5} more` : ''})` : ''}${x.src ? ` \`${x.src.join('`, `')}\`` : ''}`); L.push(''); }
  L.push('Not measured: sound, feel, story and anything that only happens over time in the running game.', '');
  return L.join('\n');
}
