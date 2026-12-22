// The six named places (owner, 2026-12-01; docs/proposals/world/SIX_ISLANDS.md, CANON 2026-12-01). Each takes over an EXISTING rolled
// island on seed 1337 (no island added, moved or removed: RULES 24b): the cell, x and z are the rolled ones; only its look, its name and
// what it does change. World generation only lives here (no state, no UI); what they DO ashore is `systems/namedplaces.js`.
//   Saltwrack Point   free   harbour: a cove under a grassy bluff, a striped lighthouse, timber cottages, curved docks
//   Caravan Reef      crown  harbour: a long low sandbar of awnings, tents and piers
//   Gloomhaven Isle   crown  harbour: a dark cliff with a sea cave, houses on ledges inside and round its mouth
//   The Shimmering Depths  reef  a ring of leaning stones round a dark spit, a faint glow on the water at night only
//   The Corpse Light  lantern  a crooked crag, a ruined keep, bare trees, wet black rocks (the Weeping Rocks)
//   Dagon's Rest      drowned harbour: two carved fish-head guardians at the entrance, domed and monolithic stone houses
// The cells are forced one by one (NOT through landmarks.js place(), which would turn the eight cells round into open water) and are
// never put into world.js BEFORE, so the rolls that decide which neighbouring harbours stand (harbourWins) read the rolled world.
// Lines are drafts (RULES 4), short, never explaining (RULES 1).
import * as THREE from 'three';
import { TILE } from './textures.js';
import { smoothstep as sm, hash2, angleDiff } from './util.js';
import { BENT, bentHeight, bentColor, bentDecor } from './bentpalm.js';
import { gloomRock } from './gloomrock.js';
import { isPainted } from './painted.js';
import { Builder } from './builder.js';
import { RIB, ribHeight, ribColor, ribDecor } from './ribcage.js';

let W = null;   // world.js hands its shoreR over (bindNamed): this file never imports world.js, so the two can load in either order
export const bindNamed = (fns) => { W = fns; };
/** the world they belong to: the cells are the rolled islands of seed 1337 (the default); any other seed is rolled as ever */
export const NAMED_SEED = 1337;

/** the six: id, the ship that belongs to it (islandships.js), its cell (rolled x and z kept), its shape, and the drafts */
export const NAMED = {
  saltwrack: { id: 'saltwrack', ship: 'tidewarden', key: '5,-1', name: 'Saltwrack Point', kind: 'harbour', type: 'harbour', x: 532.012, z: -115.437, r: 25, H: 1.5,
    lobes: [0.05, 0.06, 0.03, 1.2, 2.0, 0.4], dockTh: 2.93, custom: 'lanterns', region: 'free',
    blurb: 'A cove under a grassy bluff. Timber cottages, a striped lighthouse, boats at the side jetty. Cheap stores, and a kind word.',
    lines: { dock: ['A boy polishes the lighthouse glass and waves at your mast.', 'On the low-water nights the whole cove goes down to see what the sea left.', 'The cottages have their lamps lit already. Somebody always does.'] } },
  caravan: { id: 'caravan', ship: 'sunketch', key: '4,-6', name: 'Caravan Reef', kind: 'harbour', type: 'harbour', x: 456.67664441047236, z: -639.9542333814315, r: 30, H: 1.1,
    lobes: [0.03, 0.04, 0.02, 4.2, 1.8, 5.4], dockTh: Math.PI, elong: 0.35, custom: 'kites', region: 'crown',
    noLamps: true, services: ['market', 'stores', 'board', 'patron'],   // (owner, 2026-12-02) no lantern of any kind; a sail-by trading port: the market and the stores, and a board that holds only the patron's story and what is already in hand (ui/harbour.js SV, foghaven.js havenOpen)
    blurb: 'A long low sandbar of awnings and piers. Nobody here keeps score of who you are, and everyone has heard something.',
    lines: { dock: ['A tent sold out by noon. Nobody will say of what.', 'The awnings are faded the same blue as the water, on purpose.', 'Every stall has a stool for you, and a story.'], pier: ['They say the market was moved here from somewhere that no longer sells anything.', 'Ask three stalls and you will hear three different prices, and the same rumour.'] } },
  gloomhaven: { id: 'gloomhaven', ship: 'lanternbound', key: '6,-5', name: 'Gloomhaven Isle', kind: 'harbour', type: 'harbour', x: 659.133, z: -554.565, r: 26, H: 1.3,
    lobes: [0.05, 0.05, 0.03, 3.5, 5.1, 5.7], dockTh: 2.44, custom: 'nochildren', region: 'crown', bare: true,
    blurb: 'A dark cliff with a harbour in a sea cave. The locals are tight-lipped, and the prices follow the moon.',
    lines: { dock: ['The man at the cave mouth looks at the sky before he names a price.', 'Nobody on the ledges calls down. They watch the water in the basin.', 'The cave is deeper than the cliff. Nobody here says by how much.'] } },
  depths: { id: 'depths', ship: 'bathyal', key: '-11,3', name: 'The Shimmering Depths', kind: 'ring', type: 'sandbar', x: -1225.345, z: 336.904, r: 8, H: 0.9,
    lobes: [0.12, 0.06, 0.04, 5.4, 4.3, 5.8], region: 'reef', bare: true, ringR: 34, stones: 9,
    blurb: 'A ring of leaning stones round a dark spit, and buoys. At night the water inside shines a little. Not a harbour.',
    lines: { near: ['The stones stand in a ring. The water inside is darker than the water outside.'], dusk: 'The crew will not go down with the light going.', nobell: 'There is nothing here to go down in.', down: 'Going down...' } },
  corpse: { id: 'corpse', ship: 'gallows', key: '-16,-2', name: 'The Corpse Light', kind: 'crag', type: 'rocky', x: -1743.723, z: -202.552, r: 16, H: 17,
    lobes: [0.12, 0.08, 0.05, 5.7, 3.1, 5.9], region: 'lantern', bare: true,
    blurb: 'A crooked crag under a ruined keep, grey mist, bare trees and wet black rocks at the foot. Nothing to land for.',
    lines: { near: ['Water runs down the black rocks, though it has not rained.'] } },
  dagon: { id: 'dagon', ship: 'silentbarque', key: '19,-3', name: "Dagon's Rest", kind: 'harbour', type: 'harbour', x: 2083.978, z: -344.022, r: 22, H: 3.2,
    lobes: [0.05, 0.06, 0.03, 4.3, 5.7, 6.1], dockTh: 2.98, custom: 'silent', sleepy: true, region: 'drowned', bare: true,
    blurb: 'Two carved fish-heads at the harbour mouth and a quiet quay of stone. Nothing is bought here. The water is not for the casks.',
    lines: { dock: ['Every window faces the water.', 'Nobody on the quay looks at the sea. Nobody looks at you, either.'], water: 'A woman at the well shakes her head at your casks. She does not say why.' } },
  // (owner, 2026-12-20: "replace one of the small islands with this one, the drowned canopy"; then "closeby, not out in the dread zone": the rolled rock at cell 0,5, 530 from home, Reef water)
  canopy: { id: 'canopy', ship: null, key: '0,5', name: 'The Drowned Canopy', kind: 'canopy', type: 'rocky', x: -0.09584203362464905, z: 530.2861769450828, r: 12, H: 13.5,
    lobes: [0.05, 0.04, 0.03, 0.6, 2.2, 4.1], region: 'reef', bare: true, alc: -Math.PI / 2,   // alc: the way the cove and its dark alcove face (towards home)
    blurb: 'A crooked stack of grey rock under mangroves, with broken columns standing in the shallows. Pale pods hang in the roots. Nothing to land for.',
    lines: { near: ['Pale pods hang in the roots like lamps. Nobody lit them.'] } },
  // (owner, 2026-12-20: "build this as well and make both a little bit bigger; replace one of the islands closeby, not out in the dread zone": the rolled cay at cell -5,-1, 560 from home)
  mere: { id: 'mere', ship: null, key: '-5,-1', name: 'The Black Mere', kind: 'mere', type: 'rocky', x: -551.5664064674638, z: -96.34599098004401, r: 16, H: 10,
    lobes: [0.04, 0.04, 0.03, 1.1, 3.0, 5.2], region: 'lantern', bare: true, ent: 0.173, arch: 0.173 + Math.PI, pk: 0.173 + Math.PI + 0.8,   // the gap faces home, the arch lies behind, the peak stands rear-right
    blurb: 'A low ring of grey rock round a flat black pool, crowned with crooked trees and great pale blooms. The water outside is bright. Nothing to land for.',
    lines: { near: ['The water inside the ring does not move.'] } },
  // (owner, 2026-12-20: "build two swappable models ... The Bent Palm Cay": src/bentpalm.js; it takes the rolled jungle isle at cell 5,5, 765 from home)
  bentpalm: { id: 'bentpalm', ship: null, key: BENT.key, name: BENT.name, kind: 'bentpalm', type: 'jungle', x: BENT.x, z: BENT.z, r: BENT.r, H: BENT.H,
    lobes: [0.03, 0.03, 0.02, 0.8, 2.4, 4.4], region: 'free', bare: true,
    blurb: 'A sand crescent round a bright cove, a cliff of palms behind it, and a door standing alone on the sand. Nothing is behind the door.',
    lines: { near: ['A door stands alone on the sand. Nothing is behind it.'], ashore: 'Planks laid round a stone, and on the stone a door, with nothing behind it.' } },
  // (owner, 2026-12-22: "replace an island in the south where dread is not that high yet", concept images; called "the ribcage atoll" by the owner): the rolled jungle isle at cell -1,4, 446 from home
  ribcage: { id: 'ribcage', ship: null, key: RIB.key, name: RIB.name, kind: 'ribcage', type: 'jungle', x: RIB.x, z: RIB.z, r: RIB.r, H: RIB.H,
    lobes: [0.04, 0.03, 0.03, 1.4, 3.3, 5.0], region: 'reef', bare: true,
    blurb: 'A ring of great pale ribs round a black pit on a spit of sand, and a small hut with a purple roof. Nothing to land for.',
    lines: {} },
};
/** for world.js FORCED: the six cells, forced one by one */
export const NAMED_FORCED = Object.fromEntries(Object.values(NAMED).map((n) => [n.key, { type: n.type, x: n.x, z: n.z, r: n.r, named: n.id, name: n.name }]));

/** describeCell hands the rolled descriptor over: the place's own shape, its harbour's look, its name */
export function shapeNamed(d, id) {
  const N = NAMED[id];
  d.nm = id; d.named = id; d.name = N.name; d.r = N.r; d.H = N.H; d.lobes = N.lobes.slice(); d.forced = true; d.form = null; d.nmBare = !!N.bare;
  if (N.elong) { d.elong = N.elong; d.elongTh = N.dockTh + Math.PI / 2; }
  if (N.kind === 'harbour') {
    d.style = id; d.sh = null; d.dockTh = N.dockTh; d.custom = N.custom; d.noLamps = !!N.noLamps; d.services = N.services ? N.services.slice() : null; d.sleepy = !!N.sleepy; d.lively = N.sleepy ? 0.1 : 0.6;
  }
}

// ---------------------------------------------------------------------------------------------------------------- ground
const CC = {};
const col = (h) => CC[h] || (CC[h] = new THREE.Color(h));
// Gloomhaven's cave: its back wall (in shore radii, behind the isle's middle) and its half-width along it, wider towards the mouth
const GLOOM_BACK = -0.45, GLOOM_W = (a) => 0.14 + 0.12 * sm(0.0, 1.0, a);
/** height at polar t (0 centre, 1 shore) and angle th; n = noise 0..1; null = the kind's own */
export function nmHeight(d, t, th, n, lx, lz) {
  switch (d.nm) {
    case 'saltwrack': {   // a cove with a low village shelf, and a bluff behind it that ends in a cliff on the sea side
      const dd = Math.abs(angleDiff(th, d.dockTh)), ramp = 1 - sm(0.35, 1.0, dd);
      const vh = d.H * (1 - sm(0.8 - 0.18 * ramp, 0.99, t));
      const k = sm(-0.15, 0.7, Math.cos(th - (d.dockTh + 2.7))), core = 1 - sm(0.6, 0.97, t);
      return Math.max(vh, 13 * k * core * (0.9 + 0.2 * n), 0.5 * (1 - sm(0.85, 1, t)));
    }
    case 'caravan': return Math.max(0.12, d.H * (1 - sm(0.82, 1.0, t))) * (0.85 + 0.3 * n) + 0.5 * (1 - sm(0.0, 0.6, t)) * (0.5 + n * 0.5);   // low sand, a slight rise down the middle
    case 'gloomhaven': {   // a sheer, lumpy cliff, higher at the back; a deep sea cave cut into it on the pier side, running in past the middle of the
      // isle (owner, 2026-12-02: "make the cave deeper"): a channel of even width, a little wider at the mouth, quay floor inside, water in the basin at the mouth
      const u = Math.abs(angleDiff(th, d.dockTh)), ridge = 1 - Math.abs(n * 2 - 1), back = 0.78 + 0.22 * (0.5 - 0.5 * Math.cos(Math.min(Math.PI, u)));
      const a = t * Math.cos(u), lat = t * Math.sin(u), w = GLOOM_W(a);   // along the cave (1 at the mouth, negative behind the middle) and across it
      const c = Math.max(sm(w, w + 0.1, lat), 1 - sm(GLOOM_BACK - 0.14, GLOOM_BACK, a));
      const cliff = 22 * (0.55 + 0.75 * ridge) * back * (1 - sm(0.76, 1.0, t)) * (0.55 + 0.45 * sm(0.0, 0.35, t));
      const floor = 1.3 * (1 - sm(0.45, 0.62, a)) - 0.9 * sm(0.55, 0.75, a);
      return floor + (cliff - floor) * c;
    }
    case 'corpse': {   // a crooked crag, a flat crown for the keep, steep ground below it, black wet rock at the foot
      const ridge = 1 - Math.abs(n * 2 - 1), lean = 0.5 + 0.5 * Math.cos(th - 1.0);
      const cone = d.H * Math.pow(Math.max(0, 1 - t * (0.85 + 0.25 * lean)), 0.85) * (0.4 + 0.85 * ridge);
      return Math.max(cone, d.H * 0.72 * (1 - sm(0.4, 0.54, t)) * (0.95 + 0.1 * n), 0.4 * (1 - sm(0.9, 1, t)));
    }
    case 'dagon': {   // a stone island with a high plinth for the houses, steps down to a flat quay at the pier
      const dd = Math.abs(angleDiff(th, d.dockTh)), ramp = 1 - sm(0.3, 0.9, dd);
      const plinth = d.H * (1 - sm(0.52 + 0.22 * ramp, 0.94, t));
      const quay = 1.15 * (1 - sm(0.7, 0.99, t)) * ramp;
      return Math.max(plinth * (0.94 + 0.12 * n), quay, 0.5 * (1 - sm(0.85, 1, t)));
    }
    case 'bentpalm': return bentHeight(d, t, th, n, lx, lz);
    case 'ribcage': return ribHeight(d, t, th, n, lx, lz);
    case 'canopy': {   // a stepped, crooked stack: base ledges, a mid terrace, a peak off the middle; a cove cut into the front; shallows all round
      const u = Math.abs(angleDiff(th, NAMED.canopy.alc)), tp = Math.hypot(lx - 1.55, lz + 1.2) / d.r;
      const tt = t * (1 + 0.13 * Math.sin(th * 3 + 1.3) + 0.06 * Math.sin(th * 7 + n));   // each tier's edge is crooked
      const rock = Math.max(4.7 * (1 - sm(0.69, 0.76, tt)), 9 * (1 - sm(0.45, 0.51, tt)), d.H * (1 - sm(0.2, 0.27, tp))) * (0.92 + 0.16 * n);
      const nf = -0.6 + 0.9 * (1 - sm(0.28, 0.5, t)), c = (1 - sm(0.2, 0.3, t * Math.sin(u))) * sm(0.24, 0.3, t * Math.cos(u)) * (u < 1.6 ? 1 : 0);   // the cove: a channel of even width in from the front, water at its mouth, a shelf at its back
      const sea = -0.55 + 0.85 * (1 - sm(0.72, 0.86, t));
      return Math.max(rock * (1 - c) + nf * c, sea);
    }
    case 'mere': {   // a broken ring of low rock round a black pool; a gap facing home, an arch behind, a peak rear-right; shallows all round
      const M = NAMED.mere, rr = t * d.r, ue = Math.abs(angleDiff(th, M.ent)), ua = Math.abs(angleDiff(th, M.arch));
      let ring = (2.6 + 2.2 * n) * (1 - sm(0.12, 0.2, Math.abs(t - 0.72)));
      const dp = Math.hypot(lx - Math.cos(M.pk) * 0.72 * d.r, lz - Math.sin(M.pk) * 0.72 * d.r);
      ring = Math.max(ring, d.H * (1 - sm(1.8, 4.4, dp)) * (0.92 + 0.16 * n));
      const gap = Math.max(ue < 1.5 ? 1 - sm(2.1, 3.0, rr * Math.sin(ue)) : 0, ua < 1.5 ? 1 - sm(1.9, 2.8, rr * Math.sin(ua)) : 0);
      ring = ring * (1 - gap) - 0.8 * gap;
      return Math.max(ring, -3 + 2.45 * sm(0.42, 0.5, t));   // the pool is deep at once; outside the ring the shallows lie at -0.55
    }
    default: return null;   // the Depths keep the sandbar's own: a bare dark spit
  }
}
/** ground colour of a face; null = the kind's own */
export function nmColor(d, hc, slope, noise) {
  switch (d.nm) {
    case 'saltwrack':
      if (hc < 0.12) return col('#8a7c60');
      if (hc < 0.55) return col('#e2cc8c');
      if (slope > 0.5 && hc > 1.8) return noise > 0.5 ? col('#7a7a74') : col('#6a6a66');   // the bluff's cliff
      if (hc < 2.0) return noise > 0.55 ? col('#cdb27c') : col('#c0a870');
      return noise > 0.6 ? col('#7aa858') : noise > 0.3 ? col('#5d9a44') : col('#4d8a3c');
    case 'caravan': return hc < 0.2 ? col('#b8a478') : noise > 0.55 ? col('#ecd69c') : col('#e2c88a');
    case 'gloomhaven':
      if (hc < 0.12) return col('#2e2e32');
      if (hc < 1.7 && slope < 0.3) return noise > 0.5 ? col('#6a6866') : col('#5a5a5c');   // the cave's quay
      if (hc > 9 && slope < 0.45) return noise > 0.5 ? col('#3f5a3a') : noise > 0.25 ? col('#34483a') : col('#44444a');
      if (isPainted(d) && hc > 1.7) return hc > 10 && slope < 0.8 && noise > 0.45 ? col(noise > 0.62 ? '#5a7a44' : '#3f5f3c') : col(['#454552', '#5c5a66', '#3c3c48', '#6a6670', '#50505c'][Math.floor(hc * 0.42 + noise * 0.8) % 5]);
      return slope > 0.45 ? (Math.floor(hc * 0.7) % 2 ? col('#3a3a42') : col('#4a4a52')) : (noise > 0.5 ? col('#4a4a50') : col('#3c3c44'));
    case 'canopy':
      if (hc < 0.0) return col('#6f8078');                                    // the seabed in the shallows
      if (hc < 0.9) return col('#2e2a38');                                    // damp, dark at the waterline
      if (slope > 0.45) return noise > 0.62 ? col('#7a7290') : noise > 0.3 ? col('#6a6280') : col('#5a5268');
      if (hc > 1.5 && noise > 0.66) return noise > 0.85 ? col('#4a9a40') : col('#3f7a38');   // a little moss on the flat tops
      return noise > 0.5 ? col('#6a6280') : col('#5a5268');
    case 'bentpalm': { const c = bentColor(d, hc, slope, noise); return c ? col(c) : null; }
    case 'ribcage': { const c = ribColor(d, hc, slope, noise); return c ? col(c) : null; }
    case 'mere':
      if (hc < -1) return col('#07050c');
      if (hc < 0.0) return col('#6f8078');
      if (hc < 0.8) return col('#2e2a38');
      if (slope > 0.45) return noise > 0.62 ? col('#7a7290') : noise > 0.3 ? col('#6a6280') : col('#5a5268');
      if (hc > 1.2 && noise > 0.5) return noise > 0.82 ? col('#4a9a40') : col('#3f7a38');
      return noise > 0.5 ? col('#6a6280') : col('#5a5268');
    case 'depths': return hc < 0.15 ? col('#26292b') : noise > 0.55 ? col('#3a3e40') : col('#34383a');
    case 'corpse':
      if (hc < 0.6) return col('#1f1f23');
      if (hc < 3.5) return noise > 0.5 ? col('#2a2c2e') : col('#232427');
      if (hc > 10.5 && slope < 0.5) return noise > 0.5 ? col('#5c5c5a') : col('#4e4e4e');
      return slope > 0.55 ? col('#34363a') : noise > 0.6 ? col('#4a5046') : noise > 0.3 ? col('#3c4038') : col('#30343a');
    case 'dagon':
      if (hc < 0.12) return col('#4a5654');
      if (hc < 1.4) return noise > 0.5 ? col('#98a39e') : col('#8a958f');   // the quay
      return slope > 0.5 ? col('#667570') : noise > 0.55 ? col('#7d8a86') : col('#6f7c78');
    default: return null;
  }
}

// ---------------------------------------------------------------------------------------------------------------- models
const rr = (rng, a, b) => a + rng() * (b - a);
const pk = (rng, a) => a[Math.floor(rng() * a.length) % a.length];
const poseRy = (fx, fz) => Math.atan2(fx, fz);   // rotation that turns local +z to (fx, fz)

/** a faded market awning on four posts: canvas in two colours, a counter, goods on it. Local +z faces the lane. */
function awning(A, x, y, z, ry, rng, k) {
  const C = [['#5f7f9a', '#e8dcc0'], ['#c49a4a', '#e8dcc0'], ['#8a9a80', '#e8dcc0'], ['#b0704a', '#e8dcc0'], ['#5f7f9a', '#c49a4a']][k % 5], w = 4.2, dep = 2.8;
  A.push(x, y, z, ry);
  for (const sx of [-1, 1]) { A.box(sx * w / 2, 0, dep / 2, 0.16, 2.2, 0.16, '#6b4a2e', TILE.bark); A.box(sx * w / 2, 0, -dep / 2, 0.16, 3.0, 0.16, '#6b4a2e', TILE.bark); }
  for (let i = 0; i < 4; i++) {   // the canvas: strips, higher at the back, sagging between the poles
    const x0 = -w / 2 + i * (w / 4), x1 = x0 + w / 4, sag = (i % 2) * 0.06;
    A.quad([x0, 2.2 - sag, dep / 2 + 0.5], [x1, 2.2 - sag, dep / 2 + 0.5], [x1, 3.0, -dep / 2], [x0, 3.0, -dep / 2], C[i % 2], TILE.sail);
    A.quad([x0, 3.0, -dep / 2], [x1, 3.0, -dep / 2], [x1, 2.2 - sag, dep / 2 + 0.5], [x0, 2.2 - sag, dep / 2 + 0.5], C[i % 2], TILE.sail);
  }
  A.box(0, 0, dep / 2 - 0.5, w - 0.4, 0.9, 0.7, '#8a6238', TILE.planks);
  for (let i = 0; i < 4; i++) {
    const g = i + k;
    if (g % 3 === 0) A.blob(-1.4 + i * 0.95, 1.1, dep / 2 - 0.5, 0.3, 0.22, 0.3, pk(rng, ['#d8a838', '#b04a30', '#6a8a48', '#e8dcc0']), TILE.white, 0.2, i);   // fruit, loaves, cloth
    else if (g % 3 === 1) A.box(-1.4 + i * 0.95, 0.9, dep / 2 - 0.5, 0.5, 0.35, 0.4, '#a07040', TILE.planks);
    else A.cyl(-1.4 + i * 0.95, 0.9, dep / 2 - 0.5, 0.25, 0.22, 0.45, 6, '#7a4a2a', TILE.planks);
  }
  A.pop();
}
/** a round tent of faded canvas */
function tent(A, x, y, z, s, c, rng) {
  A.cyl(x, y, z, 2.6 * s, 2.5 * s, 1.1 * s, 8, c, TILE.sail, false);
  A.cyl(x, y + 1.1 * s, z, 2.5 * s, 0.1, 2.4 * s, 8, c, TILE.sail, true);
  A.cyl(x, y + 3.45 * s, z, 0.07, 0.07, 0.8, 4, '#6b4a2e', TILE.bark);
  A.box(x + 0.4 * s, y, z + 2.45 * s, 0.9 * s, 1.0 * s, 0.1, '#2a2018', TILE.white);   // the door flap
  if (rng() < 0.6) A.box(x - 3.4 * s, y, z + 0.4, 0.5, 0.35, 0.5, '#a07040', TILE.planks);
}
/** a wooden walk of planks on piles from a to b (local x,z), deck at y */
function walk(A, ax, az, bx, bz, w, deck = 0.55) {
  const dx = bx - ax, dz = bz - az, len = Math.hypot(dx, dz);
  A.push((ax + bx) / 2, 0, (az + bz) / 2, poseRy(dx, dz));
  A.box(0, deck, 0, w, 0.2, len + 0.15, '#8a6238', TILE.planks);
  for (const sx of [-w / 2 + 0.15, w / 2 - 0.15]) A.cyl(sx, -1.8, -len / 2, 0.14, 0.12, 2.7, 5, '#5a3e24', TILE.bark);
  A.pop();
}
/** a giant carved fish head rising out of the water, its mouth shut on a dark line. Local +z is where it looks. No pupils: dark blank sockets. */
function fishHead(A, x, y, z, ry, s = 1) {
  const st = TILE.stone, g0 = '#9db4aa', g1 = '#8aa196', g2 = '#748c82', lip = '#b4c8c0', dk = '#0a1212';
  A.push(x, y, z, ry, s);
  A.cyl(0, -3.2, -0.8, 4.0, 3.3, 6.8, 8, g2, st, false);                      // the neck, out of the water
  A.blob(0, 4.0, -0.6, 3.1, 3.3, 3.6, g0, st, 0.1, 3);                        // the skull
  A.blob(0, 2.7, 3.4, 2.3, 1.9, 3.4, g1, st, 0.1, 4);                         // the snout
  A.blob(0, 1.0, 3.2, 2.3, 0.9, 3.2, g2, st, 0.1, 5);                         // the lower jaw
  A.box(0, 1.55, 6.4, 4.6, 0.5, 0.5, dk, TILE.white);                         // the mouth
  A.box(0, 1.95, 6.3, 4.2, 0.4, 0.9, lip, st); A.box(0, 0.95, 6.3, 3.8, 0.4, 0.9, lip, st);   // thick lips
  for (const sx of [-1, 1]) {
    A.push(sx * 2.9, 4.3, 1.8, 0, 1, 1, 1, 0, Math.PI / 2); A.cyl(0, 0, 0, 1.5, 1.5, 0.5, 10, lip, st, true); A.cyl(0, 0.2, 0, 0.95, 0.95, 0.4, 10, dk, TILE.white, true); A.pop();   // a round socket in a pale ring, blank
    A.blob(sx * 2.6, 5.6, 1.4, 1.5, 0.7, 1.7, g1, st, 0.1, 6 + sx);          // the brow
    for (let k = 0; k < 3; k++) A.box(sx * 3.2, 1.8 + k * 1.2, -2.0 - k * 0.2, 0.55, 3.2 - k * 0.4, 2.2, k % 2 ? g1 : g2, st);   // the gill plates
    A.push(sx * 3.6, 1.8, 0.4, 0, 1, 1, 1, 0, sx * 0.5); A.box(0, -0.5, 0, 0.35, 2.2, 3.2, g1, st); A.pop();   // a fin
  }
  for (let k = 0; k < 6; k++) A.box(0, 6.8 - Math.abs(k - 2.5) * 0.25, -3.0 + k * 1.1, 0.36, 2.9 - Math.abs(k - 2.5) * 0.4, 0.75, k % 2 ? g1 : g0, st);   // the crest
  for (let k = 0; k < 4; k++) A.blob(((k % 2) ? 1 : -1) * 1.5, 6.9 - k * 0.2, -1.4 + k * 1.2, 1.0, 0.3, 0.9, '#4a6a48', TILE.white, 0.3, k);   // weed
  A.blob(0, 0.12, 0.8, 5.4, 0.18, 7.2, '#f2f6f6', TILE.white, 0.3, 9);        // the wash at its foot
  A.pop();
}
/** a leaning standing stone (a box shaft, a cap, a pale band); local +z is its inner face. h tall, lean in radians outward. */
function standing(A, G, x, z, ry, h, w, lean, rng) {
  const dk = rr(rng, 0, 1) > 0.5 ? '#3a4246' : '#343c40';
  A.push(x, -2.5, z, ry, 1, 1, 1, lean, 0);
  A.box(0, 0, 0, w, h, w * 0.72, dk, TILE.stone, TILE.stone, '#566066');
  A.box(0, h, 0, w * 0.72, 0.9, w * 0.5, '#3e484c', TILE.stone);
  A.box(0, h + 0.9, 0, w * 0.4, 0.8, w * 0.3, '#46525a', TILE.stone);
  A.box(0, h * 0.62, 0, w + 0.06, 0.5, w * 0.72 + 0.06, '#4a5a5a', TILE.stone);
  A.blob(0, 2.4, w * 0.2, w * 0.7, 0.35, w * 0.5, '#4a5a44', TILE.white, 0.3, Math.floor(x));   // weed at the tide line
  A.blob(0, 2.6, 0, w * 1.1, 0.2, w * 0.9, '#f2f6f6', TILE.white, 0.3, 2);                        // foam
  A.pop();
  if (G) { G.push(x, -2.5, z, ry, 1, 1, 1, lean, 0); G.box(0, h * 0.3, w * 0.36 + 0.03, w * 0.13, h * 0.45, 0.05, '#12504c', TILE.white); G.box(0, h * 0.82, w * 0.36 + 0.03, w * 0.13, h * 0.12, 0.05, '#12504c', TILE.white); G.pop(); }
}
/** a buoy: a faded drum, a cage, no lamp */
function buoy(A, x, z, c) { A.cyl(x, -0.5, z, 0.6, 0.45, 1.3, 6, c, TILE.planks, true); A.cyl(x, 0.8, z, 0.12, 0.12, 0.9, 4, '#2a2622', TILE.bark); A.blob(x, 0.1, z, 0.9, 0.12, 0.9, '#f2f6f6', TILE.white, 0.3, 1); }
const night = (i) => !!(i.tod && i.tod.night > 0.45);   // dim glow on the water: the night only

// ---------------------------------------------------------------------------------------------------------------- harbours
const polar = (S, th, f) => { const R = S.shoreR(S.d, th) * f; return [Math.cos(th) * R, Math.sin(th) * R]; };
const sideJetty = (d) => dockTh2jetty(d.seed, d.dockTh);
function dockTh2jetty(seed, dockTh) { const s = hash2(seed, 31, 7) & 1; return { jTh: dockTh + (s ? 0.7 : -0.7), sTh: dockTh - (s ? 1 : -1) * 1.05 }; }
/** points for houses: on ground at a height in [lo, hi], not steep, clear of the pier, jetty and stair and of each other */
function sites(S, n, t0, t1, lo, hi, gap, avoid = []) {
  const { d, rng } = S, { jTh, sTh } = sideJetty(d), out = [];
  for (let i = 0; i < 900 && out.length < n; i++) {
    const th = rng() * Math.PI * 2, t = t0 + rng() * (t1 - t0), [x, z] = polar(S, th, t), y = S.terrainHeight(d, x, z);
    if (y < lo || y > hi) continue;
    if (Math.abs(S.angleDiff(th, d.dockTh)) < 0.55 || Math.abs(S.angleDiff(th, jTh)) < 0.3 || Math.abs(S.angleDiff(th, sTh)) < 0.3) continue;
    const g = Math.max(Math.abs(S.terrainHeight(d, x + 1.5, z) - S.terrainHeight(d, x - 1.5, z)), Math.abs(S.terrainHeight(d, x, z + 1.5) - S.terrainHeight(d, x, z - 1.5))) / 3;
    if (g > 0.9) continue;
    if (out.some((p) => Math.hypot(p[0] - x, p[1] - z) < gap) || avoid.some((p) => Math.hypot(p[0] - x, p[1] - z) < gap)) continue;
    out.push([x, z, y, th]);
  }
  return out;
}
/** a house on a footing that hides the slope; front towards (tx, tz) */
function perched(S, x, z, y, tx, tz, kind, foot = 2.4) {
  const { A, B, rng } = S, ry = poseRy(tx - x, tz - z) + (rng() - 0.5) * 0.25;
  if (foot > 0.1) { A.push(x, y - 0.1, z, ry); A.box(0, -foot, 0, 3.8, foot, 3.6, '#8a867c', TILE.stone, TILE.stone); A.pop(); }
  S.houseKind(A, B, x, y - 0.1, z, ry, rng, kind);
  return ry;
}
const lampPost = (A, x, y, z, h = 2.4) => { A.box(x, y, z, 0.14, h, 0.14, '#5a3e24', TILE.bark); A.box(x, y + h, z, 0.28, 0.3, 0.28, '#ffd890', TILE.glow); };

export const NAMED_STYLES = {
  saltwrack: {
    name: 'Cove village', shapes: ['flat'], ground: null, rMul: 1, lobeMul: 1, paint: { walls: ['#e8d4a8', '#d8b888', '#c8a070', '#a9d6ee', '#f0b3a0'], roofs: ['#b8503a', '#8a4a30', '#3c6a78'] },
    build(S) {
      const { d, rng, A, extra, dockTh } = S, R = (th) => S.shoreR(d, th), { jTh, sTh } = sideJetty(d);
      const dockX = Math.cos(dockTh) * R(dockTh), dockZ = Math.sin(dockTh) * R(dockTh), bTh = dockTh + 2.7;
      // the lighthouse on the bluff: red and white, its keeper's cottage beside it
      const lp = polar(S, bTh, 0.3), lh = S.terrainHeight(d, lp[0], lp[1]);
      S.lighthouse(A, extra, lp[0], lh - 0.3, lp[1], 1.15, null, 'classic'); d.lhPos = { x: lp[0], z: lp[1] };
      { const cp = [lp[0] + Math.cos(bTh + 1.2) * 6, lp[1] + Math.sin(bTh + 1.2) * 6]; S.houseKind(A, S.B, cp[0], S.terrainHeight(d, cp[0], cp[1]) - 0.1, cp[1], poseRy(-cp[0], -cp[1]), rng, 'cottage'); }
      // the cottages, the nearest the quay a tavern, each facing the cove
      const pts = sites(S, 12, 0.28, 0.84, 1.0, 9.5, 4.6, [lp]).sort((a, b) => Math.hypot(a[0] - dockX, a[1] - dockZ) - Math.hypot(b[0] - dockX, b[1] - dockZ));
      pts.forEach(([x, z, y], i) => {
        const ry = perched(S, x, z, y, dockX, dockZ, i === 0 ? 'tavern' : pk(rng, ['cottage', 'cottage', 'thatch', 'colonial', 'townhouse']), y > 2.4 ? 2.6 : 0.2);
        if (i === 0) extra.tavern = { x, z, ry };
      });
      // the timber docks, in a curve round the cove either side of the pier; the pier itself and the ground in front of it stay clear
      const arc = (a0, a1) => {
        const n = Math.max(2, Math.round(Math.abs(a1 - a0) / 0.2));
        for (let i = 0; i < n; i++) {
          const t0 = a0 + (a1 - a0) * (i / n), t1 = a0 + (a1 - a0) * ((i + 1) / n), tm = (t0 + t1) / 2;
          if (Math.abs(S.angleDiff(tm, sTh)) < 0.28) continue;
          const p0 = polar(S, t0, 1.0), p1 = polar(S, t1, 1.0), o0 = [p0[0] + Math.cos(t0) * 1.8, p0[1] + Math.sin(t0) * 1.8], o1 = [p1[0] + Math.cos(t1) * 1.8, p1[1] + Math.sin(t1) * 1.8];
          walk(A, o0[0], o0[1], o1[0], o1[1], 2.2);
        }
      };
      arc(dockTh + 0.66, dockTh + 1.5); arc(dockTh - 0.66, dockTh - 1.5);
      for (const f of [0.78, 1.0, 1.22]) for (const sg of [1, -1]) { const th = dockTh + sg * (0.66 + f), p = polar(S, th, 1.0); if (Math.abs(S.angleDiff(th, sTh)) > 0.3) lampPost(A, p[0] + Math.cos(th) * 1.0, 0.65, p[1] + Math.sin(th) * 1.0, 2.2); }
      // moored boats, only along the side jetty's docks (never the main pier)
      for (const [th, k] of [[jTh + 0.19, 0], [jTh - 0.2, 1], [jTh + 0.36, 2]]) { const p = polar(S, th, 1.0), q = [p[0] + Math.cos(th) * 4.6, p[1] + Math.sin(th) * 4.6]; if (Math.abs(S.angleDiff(th, dockTh)) > 0.55) S.boatAt(A, q[0], q[1], poseRy(-Math.sin(th), Math.cos(th)), k === 0); }
      for (let i = 0; i < 3; i++) { const th = bTh - 0.9 + i * 0.5, p = polar(S, th, 0.97), y = S.terrainHeight(d, p[0], p[1]); S.barrel(A, p[0], Math.max(0.3, y), p[1], 1); }
    },
  },
  caravan: {
    name: 'Market sandbar', shapes: ['flat'], ground: null, rMul: 1, lobeMul: 1, paint: { walls: ['#e8dcc0', '#d8c8a0', '#a8b8c0'], roofs: ['#8a5a3a', '#b89a6a', '#5f7f9a'] },
    build(S) {
      const { d, rng, A, B, D, extra, dockTh } = S, e = [Math.cos(d.elongTh), Math.sin(d.elongTh)], p = [-e[1], e[0]], L = S.shoreR(d, d.elongTh);
      const ds = Math.sign(Math.cos(dockTh) * p[0] + Math.sin(dockTh) * p[1]) || 1, at = (s, lat) => [e[0] * s + p[0] * lat, e[1] * s + p[1] * lat], hy = (x, z) => Math.max(0.3, S.terrainHeight(d, x, z));
      let k = 0;
      for (let s = -L * 0.78; s <= L * 0.78; s += 6.4) {   // two rows of awnings facing the lane down the middle
        for (const side of [1, -1]) {
          if (side === ds && Math.abs(s) < 6.5) continue;   // the pier's landing stays clear
          const [x, z] = at(s, side * 5.4); if (Math.hypot(x, z) > S.shoreR(d, Math.atan2(z, x)) * 0.8) continue;
          awning(A, x, hy(x, z) - 0.15, z, poseRy(-p[0] * side, -p[1] * side), rng, k++);
        }
      }
      for (const [s, lat, c] of [[-L * 0.86, 0.6, '#c49a4a'], [L * 0.9, -0.4, '#5f7f9a'], [-L * 0.5, -8.6 * ds, '#e0d4b0'], [L * 0.45, -8.4 * ds, '#8a9a80']]) {   // tents at the ends and the back
        const [x, z] = at(s, lat); if (Math.hypot(x, z) < S.shoreR(d, Math.atan2(z, x)) * 0.92) tent(A, x, hy(x, z) - 0.1, z, 0.9 + rng() * 0.3, c, rng);
      }
      { const [x, z] = at(L * 0.3, -ds * 8.8); S.houseKind(A, B, x, hy(x, z) - 0.1, z, poseRy(p[0] * ds, p[1] * ds), rng, 'warehouse'); }   // a second warehouse behind the stalls (no tavern here: owner, 2026-12-02)
      { const [x, z] = at(-L * 0.3, -ds * 9); S.houseKind(A, B, x, hy(x, z) - 0.1, z, poseRy(p[0] * ds, p[1] * ds), rng, 'warehouse'); }
      for (let i = 0; i < 10; i++) {   // crates and barrels behind the rows
        const s = rr(rng, -L * 0.8, L * 0.8), lat = i % 2 ? -ds * 7.2 : ds * 8.4, [x, z] = at(s, lat);
        if (Math.abs(s) < 7 && lat * ds > 0) continue;
        if (Math.hypot(x, z) < S.shoreR(d, Math.atan2(z, x)) * 0.9) { if (i % 3) S.crateBox(A, x, hy(x, z), z, rng() * 3); else S.barrel(A, x, hy(x, z), z, 1); }
      }
      for (let i = 0; i < 8; i++) { const sg = i < 4 ? -1 : 1, [x, z] = at(sg * (L * (0.62 + rng() * 0.3)), rr(rng, -9, 9)); const th = Math.atan2(z, x), y = S.terrainHeight(d, x, z); if (Math.hypot(x, z) < S.shoreR(d, th) * 0.92 && y > 0.3) S.palm(A, B, D, x, y, z, rng, 0.9 + rng() * 0.5); }
      // extra wooden piers off the far flank, with their boats (the main pier is the captain's: RULES 24c)
      for (const [s, len] of [[-L * 0.55, 10], [L * 0.1, 8], [L * 0.62, 11]]) {
        const q0 = at(s, -ds * 10), th = Math.atan2(q0[1], q0[0]), a = polar(S, th, 0.96), dir = [Math.cos(th), Math.sin(th)], q = [a[0] + dir[0] * len, a[1] + dir[1] * len];
        walk(A, a[0], a[1], q[0], q[1], 1.9);
        S.boatAt(A, q[0] - dir[1] * 2.4 - dir[0] * 2.5, q[1] + dir[0] * 2.4 - dir[1] * 2.5, poseRy(dir[0], dir[1]), false);
      }
      // (no lamp posts: Caravan Reef has no lantern of any kind, owner 2026-12-02)
    },
  },
  gloomhaven: {
    name: 'Cave harbour', shapes: ['flat'], ground: null, rMul: 1, lobeMul: 1, paint: { walls: ['#8a8680', '#767a7c', '#6a6a68', '#9a9690'], roofs: ['#3a3a44', '#4a4048', '#5a3a2a'] },
    build(S) {
      const { d, rng, A, B, extra, dockTh } = S, R = S.shoreR(d, dockTh), ry0 = Math.PI / 2 - dockTh, dock = [Math.cos(dockTh) * R, Math.sin(dockTh) * R];
      // the redesigned rock (gloomrock.js). The old roof, jambs and spires are still built, into a buffer nobody draws (OLD),
      // so every random draw, and with it the village, is as it was. ?painted=0 shows the old rock.
      const redo = isPainted(d), OLD = new Builder(), Rk = redo ? OLD : A;
      A.push(0, 0, 0, ry0);
      if (redo) gloomRock(A, d, R, GLOOM_BACK, GLOOM_W, (th) => S.shoreR(d, th), dockTh);
      const NR = 9, z00 = R * GLOOM_BACK, step = (R * 0.84 - z00) / NR, deep = ['#121216', '#18181e', '#202026', '#2a2a32', '#34343c', '#3e3e46', '#4a4a52', '#56565e', '#62626a'];
      for (let i = 0; i < NR; i++) {   // the cave's roof: thick rock over the channel, from the back wall to the mouth; darker the deeper in
        const z0 = z00 + i * step, z1 = z0 + step + 0.2, zc = (z0 + z1) / 2, hw = R * (GLOOM_W(z1 / R) + 0.1) + 1.2, y0 = 7.0 - 0.25 * (NR - 1 - i) / (NR - 1);
        Rk.box(0, y0, zc, hw * 2, 8.5 + (i % 2) * 0.6, z1 - z0, deep[i], TILE.stone, TILE.stone, '#4a4a52');
      }
      { const hw = R * GLOOM_W(GLOOM_BACK) + 1.6; A.box(0, 0.6, z00 - 0.4, hw * 2, 7.2, 1.2, '#0c0c10', TILE.stone); }   // the back wall, barely seen
      for (const f of [-0.3, -0.05, 0.15]) for (const sx of [-1, 1]) { const x = sx * (R * GLOOM_W(f) - 1.0); A.box(x, 1.3, R * f, 0.14, 2.4, 0.14, '#3a2a1c', TILE.bark); A.box(x, 3.7, R * f, 0.26, 0.28, 0.26, '#ffc870', TILE.glow); }   // a few lamps far in: the cave runs on past them
      for (const [row, y, ry, n] of [[0, 8.6, 1.6, 5], [1, 12.0, 2.6, 4], [2, 15.2, 2.2, 3]]) for (let k = 0; k < n; k++) {   // the lintel and the rock face above it: lumps, so the roof never reads as a slab
        const lx = (k - (n - 1) / 2) * (row ? 6.2 : 5.2) + rr(rng, -0.8, 0.8), c = ['#5a5a62', '#4e4e56', '#46464e'][row];
        Rk.blob(lx, y + rr(rng, -0.3, 0.5), R * (0.92 - row * 0.04), rr(rng, 3.0, 3.8) + row * 0.4, ry + rr(rng, 0, 0.6), rr(rng, 2.6, 3.2), k % 2 ? c : '#606068', TILE.stone, 0.28, k + 11 + row * 7);
      }
      for (let k = 0; k < 4; k++) Rk.blob((k - 1.5) * 6.5 + rr(rng, -1, 1), 16.0, R * rr(rng, 0.45, 0.8), rr(rng, 3.2, 4.2), 1.2, rr(rng, 4, 6), k % 2 ? '#3f5a3a' : '#34483a', TILE.stone, 0.3, k + 41);   // moss over the roof's top
      for (const sx of [-1, 1]) Rk.blob(sx * (R * 0.96 * Math.sin(0.3) + 2.6), 2.4, R * 0.9, 2.0, 2.6, 2.0, '#5a5a62', TILE.stone, 0.25, 21 + sx);   // the mouth's jambs
      for (const sx of [-1, 1]) {   // timber props under the roof's lip
        A.box(sx * (R * 0.96 * Math.sin(0.24) + 0.7), 1.3, R * 0.95, 0.4, 5.7, 0.4, '#4a3424', TILE.bark);
        A.box(sx * (R * 0.96 * Math.sin(0.24) + 0.7), 6.7, R * 0.95, 0.9, 0.35, 0.9, '#4a3424', TILE.bark);
      }
      for (const f of [0.34, 0.52, 0.7, 0.88]) for (const sx of [-1, 1]) { const x = sx * (R * f * Math.sin(0.24) - 0.5); A.box(x, 1.3, R * f, 0.14, 2.6, 0.14, '#5a3e24', TILE.bark); if (f !== 0.88) A.box(x, 3.9, R * f, 0.3, 0.32, 0.3, '#ffd890', TILE.glow); }   // lamps along the quay: the cave's own light
      A.pop();
      // the houses: inside the mouth on platforms beside the quay (under the roof), and round the mouth on ledges of the cliff face
      const placed = [];
      for (const f of [0.3, 0.42, 0.54, 0.66, 0.78, 0.9]) for (const sx of [-1, 1]) {
        const th = dockTh + sx * Math.atan2(R * f * Math.sin(0.24) + 1.9, R * f), r = Math.hypot(R * f * Math.sin(0.24) + 1.9, R * f), x = Math.cos(th) * r, z = Math.sin(th) * r;
        A.push(x, 0, z, ry0); A.box(0, 0, 0, 3.8, 1.55, 3.6, '#5a5a5c', TILE.stone, TILE.stone); A.pop();
        const ry = ry0 + (sx > 0 ? -1 : 1) * Math.PI / 2; S.houseKind(A, B, x, 1.45, z, ry, rng, f > 0.8 && sx > 0 ? 'tavern' : pk(rng, ['townhouse', 'colonial', 'warehouse']));
        if (f > 0.8 && sx > 0) extra.tavern = { x, z, ry }; placed.push([x, z]);
      }
      const out = sites(S, 9, 0.8, 0.94, 3.0, 9.5, 4.8, placed).filter((q) => Math.abs(S.angleDiff(q[3], dockTh)) > 0.62);
      out.forEach(([x, z, y, th]) => {
        const ry = Math.PI / 2 - th + (rng() - 0.5) * 0.3;
        A.push(x, y - 0.1, z, ry); A.box(0, -3.4, 0, 3.9, 3.4, 3.6, '#4a4a52', TILE.stone, TILE.stone); for (const sx of [-1.5, 1.5]) A.box(sx, -3.4, 1.9, 0.3, 3.0, 0.3, '#4a3424', TILE.bark); A.pop();   // a ledge on props
        S.houseKind(A, B, x, y - 0.1, z, ry, rng, pk(rng, ['townhouse', 'colonial', 'cottage']));
      });
      for (let i = 0; i < 16; i++) {   // boulders at the cliff's foot, half in the water, and a few spires on its crown
        const th = dockTh + 0.5 + (i / 16) * (Math.PI * 2 - 1.0), r = S.shoreR(d, th) * rr(rng, 0.97, 1.1), s0 = rr(rng, 1.4, 3.0);
        A.blob(Math.cos(th) * r, s0 * 0.2, Math.sin(th) * r, s0, s0 * 0.8, s0 * 0.9, i % 2 ? '#34343a' : '#3e3e46', redo ? TILE.white : TILE.stone, 0.3, i + 3);
      }
      for (let i = 0; i < 5; i++) { const th = dockTh + Math.PI + (rng() - 0.5) * 2.4, [x, z] = polar(S, th, rr(rng, 0.2, 0.6)), y = S.terrainHeight(d, x, z); Rk.cyl(x, y - 0.5, z, rr(rng, 1.4, 2.2), 0.3, rr(rng, 5, 9), 5, '#3a3a42', TILE.stone, true, '#4a5a44'); }
      for (let i = 0; i < 4; i++) S.barrel(A, Math.cos(dockTh + 0.09) * R * (0.6 + i * 0.07), 1.3, Math.sin(dockTh + 0.09) * R * (0.6 + i * 0.07), 1);
      for (let i = 0; i < 3; i++) S.crateBox(A, Math.cos(dockTh - 0.08) * R * (0.5 + i * 0.1), 1.3, Math.sin(dockTh - 0.08) * R * (0.5 + i * 0.1), rng() * 3);
    },
  },
  dagon: {
    name: 'Stone harbour', shapes: ['flat'], ground: null, rMul: 1, lobeMul: 1, paint: { walls: ['#b8c4be', '#a8b4ae', '#c4ccc6'], roofs: ['#8f9c97', '#7e8c87'] },
    build(S) {
      const { d, rng, A, extra, dockTh } = S, R = S.shoreR(d, dockTh), pale = ['#a4b8ae', '#98ada3', '#aebfb6'], at = (x, z) => Math.max(0.6, S.terrainHeight(d, x, z));
      const face = (x, z) => poseRy(-x, -z);
      A.darkSame = true;   // the marble keeps its colour in the dark mood (the Drowned are always in it): pale stone against dark water
      // the two guardians flank the harbour's mouth, a little turned in
      A.push(0, 0, 0, Math.PI / 2 - dockTh);
      fishHead(A, 12.5, 0, R + 15, -0.95, 1); fishHead(A, -12.5, 0, R + 15, 0.95, 1);   // turned in towards each other, as on the sheet
      A.pop();
      // the steps down to the quay: wide, shallow, plain
      A.push(0, 0, 0, Math.PI / 2 - dockTh);
      for (let i = 0; i < 4; i++) A.box(0, 0.3 + i * 0.5, R * 0.42 - i * 1.9, 9.2 - i * 0.4, 0.5, 1.9, i % 2 ? '#98a39e' : '#a6b0ab', TILE.stone, TILE.stone);
      for (const sx of [-1, 1]) { A.cyl(sx * 5.4, 0.2, R * 0.48, 0.55, 0.45, 3.2, 6, '#8a958f', TILE.stone, true); A.box(sx * 5.4, 3.4, R * 0.48, 0.5, 0.45, 0.5, '#bcd0cc', TILE.glow); }
      A.pop();
      // the town: domes, blocks with stepped tops, tall slabs. All pale, none with a window that looks out to sea on its own.
      const pts = sites(S, 13, 0.14, 0.66, 2.4, 4, 5.4);
      pts.forEach(([x, z, y], i) => {
        const ry = face(x, z), k = i % 4, c = pk(rng, pale);
        A.push(x, y - 0.1, z, ry);
        if (k === 0 || k === 3) {   // a domed house: a drum, a dome of stacked rings, a finial, a dark door
          A.cyl(0, 0, 0, 2.9, 2.8, 2.2, 8, c, TILE.stone, false); A.cyl(0, 2.2, 0, 2.9, 2.2, 0.9, 8, c, TILE.stone, false);
          A.cyl(0, 3.1, 0, 2.2, 1.4, 0.9, 8, '#a0b4aa', TILE.stone, false); A.cyl(0, 4.0, 0, 1.4, 0.3, 0.8, 8, '#92a69c', TILE.stone, true); A.box(0, 4.7, 0, 0.18, 0.9, 0.18, '#7a8e86', TILE.stone);
          A.box(0, 0, 2.8, 1.1, 1.9, 0.2, '#142020', TILE.white);
        } else if (k === 1) {   // a block with stepped tops
          A.box(0, 0, 0, 4.6, 3.6, 4.2, c, TILE.stone, TILE.stone); A.box(0, 3.6, 0, 3.6, 1.0, 3.2, '#a8bab0', TILE.stone); A.box(0, 4.6, 0, 2.2, 0.9, 2.0, '#9aaea4', TILE.stone);
          A.box(0, 0, 2.15, 1.0, 2.0, 0.2, '#142020', TILE.white); for (const sx of [-1.5, 1.5]) A.box(sx, 1.8, 2.12, 0.35, 1.2, 0.1, '#142020', TILE.white);
        } else {   // a slab: tall, narrow, one dark door
          A.box(0, 0, 0, 2.6, 7.6, 2.6, '#aabcb2', TILE.stone, TILE.stone, '#bccbc3'); A.box(0, 7.6, 0, 3.2, 0.6, 3.2, '#92a69c', TILE.stone); A.box(0, 0, 1.35, 0.9, 1.8, 0.1, '#142020', TILE.white);
        }
        A.pop();
        if (i === 0) extra.tavern = { x, z, ry };
      });
      for (let i = 0; i < 5; i++) { const th = dockTh + 0.9 + i * 1.0, [x, z] = polar(S, th, 0.84), y = S.terrainHeight(d, x, z); if (y > 1.2 && Math.abs(S.angleDiff(th, dockTh)) > 0.55) { A.box(x, y - 0.2, z, 1.2, 4.2 + (i % 2) * 2.2, 1.2, '#92a69c', TILE.stone, TILE.stone, '#a8bab0'); } }   // standing blocks on the rim
      A.darkSame = false;
    },
  },
};

// ---------------------------------------------------------------------------------------------------------------- Saltwrack's two huts
/** Saltwrack's two stilt huts on the water (owner, 2026-12-02, "The Sunken Span"): off the cove on the side AWAY from the side jetty, past the
 *  back stair, a rope-and-plank walk between them, a rowing boat tied seaward of the first. Local to the island: each hut's centre and the way its
 *  local +z faces (towards the other), the walk, the boat. regiondecor.js draws them; namedplaces.js reads the same to make them solid. */
export function saltHuts(d, shoreR = W && W.shoreR) {
  const jsign = (hash2(d.seed, 31, 7) & 1) ? 1 : -1, t0 = d.dockTh - jsign * 2.0, t1 = d.dockTh - jsign * 2.36;
  const pt = (th) => { const r = shoreR(d, th) + 6.5; return [Math.cos(th) * r, Math.sin(th) * r]; };
  const a = pt(t0), b = pt(t1), dx = b[0] - a[0], dz = b[1] - a[1], len = Math.hypot(dx, dz), ux = dx / len, uz = dz / len;
  return {
    huts: [{ x: a[0], z: a[1], ry: poseRy(ux, uz) }, { x: b[0], z: b[1], ry: poseRy(-ux, -uz) }], len, ux, uz,
    boat: { x: a[0] + Math.cos(t0) * 3.9 - ux * 0.4, z: a[1] + Math.sin(t0) * 3.9 - uz * 0.4, ry: poseRy(ux, uz) },
  };
}
/** what the ship bumps into at Saltwrack, in world units: the two huts, the walk between them, the boat (namedplaces.js namedSolids) */
export function saltSolids(d) {
  const H = saltHuts(d), out = [];
  for (const h of H.huts) out.push({ x: d.x + h.x, z: d.z + h.z, r: 2.9 });
  const mx = (H.huts[0].x + H.huts[1].x) / 2, mz = (H.huts[0].z + H.huts[1].z) / 2;
  out.push({ x: d.x + mx, z: d.z + mz, ax: H.ux, az: H.uz, hl: Math.max(0, H.len / 2 - 2), r: 1.0 });
  out.push({ x: d.x + H.boat.x, z: d.z + H.boat.z, r: 1.6 });
  return out;
}

// ---------------------------------------------------------------------------------------------------------------- the Corpse Light's lanterns
// Two iron lanterns on the island (owner, 2026-12-02): each is lit or dark in its own slow, irregular rhythm (seconds to minutes), and stutters
// as it fails or comes back. A pure function of the clock, so the island needs no tick of its own (the islands' `extra.states` ask it each frame).
const fl = (n) => { const q = Math.sin(n * 127.1 + 311.7) * 43758.5453; return q - Math.floor(q); };
const vn = (x) => { const i = Math.floor(x), f = x - i, u = f * f * (3 - 2 * f); return fl(i) * (1 - u) + fl(i + 1) * u; };
export function corpseLit(k, ms = Date.now()) {
  const t = ms / 1000, sig = 0.5 * vn(t / 110 + k * 17.3) + 0.35 * vn(t / 27 + k * 5.1 + 3) + 0.15 * vn(t / 6.5 + k * 2.7 + 9);
  if (Math.abs(sig - 0.5) < 0.02) return fl(Math.floor(ms / 120) + k * 31) > 0.5;   // on the edge it stutters
  return sig > 0.5;
}

// ---------------------------------------------------------------------------------------------------------------- the two without a harbour
/** the Depths' stones, local to the island (deterministic: namedplaces.js reads the same ones for the ship to bump into) */
export function ringStone(k) {
  const N = NAMED.depths, h = (j) => (hash2(k, j, 91) % 1000) / 1000, a = (k / N.stones) * Math.PI * 2 + 0.25 + (h(1) - 0.5) * 0.18, R = N.ringR + (h(2) - 0.5) * 4;
  return { x: Math.cos(a) * R, z: Math.sin(a) * R, ry: Math.atan2(-Math.cos(a), -Math.sin(a)), ht: k === 5 ? 6 : 15 + h(3) * 8, w: 2.8 + h(4) };
}
/** Dagon's two guardians in world units: [{ x, z, r }] (the harbour's descriptor says where its pier faces) */
export function guardianSpots(d) {
  const N = NAMED.dagon, th = N.dockTh, R = W.shoreR(d, th) + 15, dx = Math.cos(th), dz = Math.sin(th), px = Math.sin(th), pz = -Math.cos(th);
  return [12.5, -12.5].map((l) => ({ x: d.x + dx * R + px * l, z: d.z + dz * R + pz * l, r: 4.3 }));
}
/** the Depths and the Corpse Light: their props (world.js decorate; h = its helpers) */
export function nmDecor(d, rng, A, B, D, extra, h) {
  const st = (b, when, mat) => (extra.states = extra.states || []).push({ b, when, mat });
  if (d.nm === 'depths') {
    const G = new h.Builder(), N = NAMED.depths, n = N.stones;
    for (let k = 0; k < n; k++) {   // the ring: tall stones leaning out, none the same height, one broken
      const q = ringStone(k);
      standing(A, k === 5 ? null : G, q.x, q.z, q.ry, q.ht, q.w, -(0.05 + ((hash2(k, 5, 91) % 1000) / 1000) * 0.07), rng);
    }
    { const q = ringStone(5); A.blob(q.x * 0.82, 0.1, q.z * 0.82, 2.2, 0.6, 1.6, '#3e484c', TILE.stone, 0.3, 4); }   // the broken one's top, lying in the water
    for (const [a, Rr, c] of [[0.9, 22, '#b8503a'], [2.6, 27, '#e8dcc0'], [4.1, 24, '#b8503a'], [5.5, 44, '#e8dcc0'], [1.9, 46, '#b8503a'], [3.3, 45, '#e8dcc0']]) buoy(A, Math.cos(a) * Rr, Math.sin(a) * Rr, c);
    const disc = new h.Builder(); disc.cyl(0, 0.36, 0, N.ringR - 3, N.ringR - 3, 0.02, 14, '#0e4a50', TILE.white, false);   // the glow on the water: dim, night only
    st(disc, night, h.glow); st(G, night, h.glow);
    return;
  }
  if (d.nm === 'canopy') {   // The Drowned Canopy (owner's design, 2026-12-20): grey stepped rock, mangroves with hanging roots and pods, columns in the shallows
    const ALC = NAMED.canopy.alc, K = 1.2, R = (th) => h.shoreR(d, th), T = (x, z) => h.terrainHeight(d, x, z);
    const P = (th, t) => { const r = R(th) * t, x = Math.cos(th) * r, z = Math.sin(th) * r; return [x, T(x, z), z]; };
    const WOOD = '#7a4a24', WET = '#5a3418', LIT = '#6aa456', SHADE = '#4a9a40', MARB = '#9a92a6', MARBD = '#6a6078', DAMP = '#2e2a38';
    const night = (i) => !!(i.tod && (i.tod.night || 0) + (i.tod.twilight || 0) * 0.8 > 0.22);
    const pods = [];   // [x, y, z]: the pale hanging pods, drawn solid by day and as a glow at night
    const column = (x, z, ht, lean = 0, ry = 0, y0 = Math.min(T(x, z), 0.4)) => {   // a six-sided marble column on a damp foot, a flat cap
      A.push(x, y0 - 0.5, z, ry, K, K, K, lean, 0);
      A.cyl(0, 0, 0, 0.36, 0.4, 0.5 + 0.6, 6, DAMP, TILE.stone, false);
      A.cyl(0, 1.1, 0, 0.28, 0.34, ht - 1.1, 6, MARB, TILE.stone, false);
      A.box(0, ht, 0, 0.8, 0.25, 0.8, '#aaa2b4', TILE.stone);
      A.pop();
    };
    const tree = (x, y, z, s, ph, weep, withPods) => {   // a mangrove on stilt roots: crooked trunk, a lumpy crown, vines and pods under it
      const lean = (rng() - 0.5) * 0.2, ry = rng() * 6.28, ht = ph * s;
      A.push(x, y, z, ry, 1, 1, 1, lean, lean * 0.5);
      A.cyl(0, 0, 0, 0.3 * s, 0.17 * s, ht, 6, WOOD, TILE.bark, false);
      const nr = 5 + Math.floor(rng() * 3);
      for (let k = 0; k < nr; k++) {   // stilts flaring from the trunk's foot down into the water or over the rock
        const a = (k / nr) * 6.283 + rng() * 0.5, rl = (1.5 + rng() * 0.9) * s;
        A.push(0, 0.9 * s, 0, a, 1, 1, 1, 0, -0.62 - rng() * 0.25);
        A.cyl(0, -rl, 0, 0.07 * s, 0.12 * s, rl, 4, k % 2 ? WOOD : WET, TILE.bark, false);
        A.pop();
      }
      A.cyl(0, -0.7, 0, 0.4 * s, 0.4 * s, 0.7, 6, WET, TILE.bark, false);   // the waterlogged foot, darker
      for (let k = 0; k < 4; k++) {   // the crown: three or four lumps, one side heavier
        const a = k * 1.7 + rng(), rx = (0.6 + rng() * 0.8) * s;
        A.blob(Math.cos(a) * rx * 0.9, ht + (0.2 + (k % 2) * 0.5) * s, Math.sin(a) * rx * 0.9, (1.15 + rng() * 0.6) * s, (0.65 + rng() * 0.3) * s, (1.05 + rng() * 0.5) * s, k % 2 ? LIT : SHADE, TILE.white, 0.28, k + Math.floor(x));
      }
      A.blob(0, ht - 0.15 * s, 0, 1.5 * s, 0.4 * s, 1.4 * s, '#3a7a34', TILE.white, 0.22, 9);   // the dark underside
      const nv = weep ? 7 : 3;
      for (let k = 0; k < nv; k++) {   // vines: thin ribbons hanging from the crown
        const a = rng() * 6.283, rv = (0.5 + rng() * 1.0) * s, len = (1.2 + rng() * 1.6) * s;
        A.box(Math.cos(a) * rv - 0.07, ht - len + 0.2 * s, Math.sin(a) * rv, 0.15, len, 0.05, k % 2 ? SHADE : LIT, TILE.leaf);
      }
      if (withPods) for (let k = 0; k < 2 + Math.floor(rng() * 2); k++) {
        const a = rng() * 6.283, rv = (0.4 + rng() * 0.7) * s, py = ht - (0.6 + rng() * 0.5) * s;
        A.box(Math.cos(a) * rv - 0.02, py, Math.sin(a) * rv - 0.02, 0.04, 0.5, 0.04, SHADE, TILE.bark);   // the stem
        // (the pod is built in the tree's frame, so it hangs where the tree leans)
        pods.push([ry, lean, x, y, z, Math.cos(a) * rv, py - 0.3, Math.sin(a) * rv]);
        A.blob(Math.cos(a) * rv, py - 0.3, Math.sin(a) * rv, 0.2, 0.32, 0.2, '#cfe6a0', TILE.white, 0.12, k + 3);
      }
      A.pop();
    };
    // the rock's own: damp bands, ledges of loose stone
    for (let i = 0; i < 6; i++) { const th = 0.4 + i * 1.05 + rng() * 0.4; if (Math.abs(angleDiff(th, ALC)) < 0.5) continue; const [x, , z] = P(th, rr(rng, 1.1, 1.3)), s = rr(rng, 0.8, 1.3); A.blob(x, 0.1 + s * 0.2 * K, z, s * K, s * 0.75 * K, s * K, '#4a4458', TILE.stone, 0.3, i + 11); A.blob(x, 0.02, z, s * 1.4 * K, 0.1, s * 1.4 * K, '#f2f6f6', TILE.white, 0.3, i); }   // offshore boulders in a foam ring
    // the trees: three at the peak, two on the terrace, three at the water
    const spots = [[0.5, 0.06, 1.0, 1.15, 3.2, 1, 1], [3.1, 0.1, 0.9, 1.0, 2.8, 0, 1], [5.2, 0.12, 0.95, 1.05, 3.0, 0, 0], [1.2, 0.38, 0.85, 1.0, 2.4, 1, 1], [4.4, 0.4, 0.9, 0.95, 2.2, 0, 0],
      [3.6, 0.9, 1.0, 1.0, 2.8, 0, 1], [5.9, 0.95, 1.1, 1.1, 2.6, 1, 1], [0.35, 1.12, 1.2, 1.0, 2.6, 0, 0]];
    for (const [th, t, , s, ph, weep, wp] of spots) { const [x, y, z] = P(th, t); tree(x, y < 0 ? -0.5 : y, z, s * K, ph, weep, wp); }
    // the ruins: an arch across the cove's mouth, columns in the shallows, a few on the ledge and one at the top
    { const [cx, , cz] = P(ALC, 1.02), ax = Math.sin(ALC), az = -Math.cos(ALC);
      column(cx + ax * 1.7 * K, cz + az * 1.7 * K, 3.9, 0, ALC); column(cx - ax * 1.7 * K, cz - az * 1.7 * K, 3.4, 0.08, ALC);
      A.push(cx, 3.5 * K, cz, Math.PI / 2 - ALC, 1, 1, 1, 0, 0.06); A.box(0, 0, 0, 3.4 * K, 0.5, 0.6, MARB, TILE.stone, TILE.stone, SHADE); A.pop();   // the lintel, a little down at one end, moss on top
      A.blob(cx + ax * 0.3, 3.95 * K, cz + az * 0.3, 0.9, 0.18, 0.4, SHADE, TILE.white, 0.2, 5);
      for (const [l, f, ht, k] of [[-4.6, 1.12, 3.0, 0], [3.8, 1.2, 2.8, 0], [-6.0, 1.06, 2.6, 0.0], [5.6, 0.98, 3.6, 0.17]]) {   // standing in the water; the last leans, towards the cove
        const x = cx + ax * l * K + Math.cos(ALC) * (f - 1.02) * R(ALC), z = cz + az * l * K + Math.sin(ALC) * (f - 1.02) * R(ALC);
        column(x, z, ht, k ? -k : 0, Math.atan2(cx - x, cz - z) + (k ? 0 : 0.4));
      }
      A.box(cx + Math.cos(ALC) * 0.4, -0.45, cz + Math.sin(ALC) * 0.4 + 0.2, 1.4, 0.35, 0.6, MARBD, TILE.stone);   // a fallen drum under the water
    }
    for (const [th, t, ht] of [[ALC + 0.5, 0.58, 2.8], [ALC + 0.75, 0.62, 3.2], [ALC - 0.7, 0.6, 2.6], [0.4, 0.12, 3.0], [0.9, 0.14, 2.6]]) { const [x, y, z] = P(th, t); column(x, z, ht, (rng() - 0.5) * 0.06, rng() * 6, y); }
    { const [x, y, z] = P(ALC + 0.35, 0.34); A.box(x, y + 0.01, z, 3.0, 0.15, 0.8, '#5a5266', TILE.stone); }   // a worn step to the cove's back
    // the cave: a flat black face at the back of the cove; there is no wall behind it
    { const r0 = R(ALC) * 0.4, x = Math.cos(ALC) * r0, z = Math.sin(ALC) * r0; A.push(x, 0.3, z, Math.PI / 2 - ALC); A.box(0, -0.4, 0, 5.2 * K, 4.8 * K, 0.2, '#07050c', TILE.white); A.pop(); }
    // pods at night: a pale green glow, one group (never more than two glow groups here)
    const Gp = new h.Builder();
    for (const [ry, lean, x, y, z, lx, ly, lz] of pods) { Gp.push(x, y, z, ry, 1, 1, 1, lean, lean * 0.5); Gp.blob(lx, ly, lz, 0.26, 0.4, 0.26, '#d8f0b0', TILE.white, 0.12, 4); Gp.pop(); }
    st(Gp, night, h.glow);
    return;
  }
  if (d.nm === 'bentpalm') { bentDecor(d, rng, A, B, D, extra, h); return; }
  if (d.nm === 'ribcage') { ribDecor(d, rng, A, B, D, extra, h); return; }
  if (d.nm === 'mere') {   // The Black Mere (owner's design, 2026-12-20): a ring of rock round a pool of flat black, gnarled trees, great blooms turned inwards
    const M = NAMED.mere, K = 1.2, R = (th) => h.shoreR(d, th), T = (x, z) => h.terrainHeight(d, x, z);
    const P = (th, t) => { const r = R(th) * t, x = Math.cos(th) * r, z = Math.sin(th) * r; return [x, T(x, z), z]; };
    const WOOD = '#7a4a24', WET = '#5a3418', LIT = '#6aa456', SHADE = '#4a9a40', DRY = '#7a5a30', DAMP = '#2e2a38', ROCK = '#6a6280';
    const clear = (th, w = 0.4) => Math.abs(angleDiff(th, M.ent)) > w && Math.abs(angleDiff(th, M.arch)) > w + 0.1;
    // the pool: flat colour over the water, nothing in it. Black at the heart, and band by band (stepped, never smooth) a deeper and then a lighter teal
    // out to the ring, so the dark comes in from the bright rim instead of being cut out of it (owner, 2026-12-20)
    [[0.54, '#2a8a90'], [0.49, '#1f6f7e'], [0.44, '#17546a'], [0.39, '#103c54'], [0.34, '#0b2638'], [0.29, '#08141f'], [0.22, '#07050c']].forEach(([f, c], i) => {
      A.cyl(0, 0.3 + i * 0.02, 0, R(0) * f, R(0) * f, 0.06, 10, c, TILE.white, true, c);
    });
    const tree = (x, y, z, s) => {   // a gnarled oak: a twisted trunk leaning out or over the pool, two or three branches, small crowns on the tips
      const lean = 0.12 + rng() * 0.2, ry = rng() * 6.28, ht = (2.0 + rng() * 1.2) * s;
      A.push(x, y - 0.3, z, ry, 1, 1, 1, lean, lean * 0.6);
      A.cyl(0, 0, 0, 0.42 * s, 0.22 * s, ht, 5, WOOD, TILE.bark, false);
      A.cyl(0, -0.5, 0, 0.5 * s, 0.5 * s, 0.6, 5, DAMP, TILE.bark, false);
      const nb = 2 + Math.floor(rng() * 2);
      for (let k = 0; k < nb; k++) {
        const a = k * 2.1 + rng() * 0.6, bl = (1.0 + rng() * 0.8) * s;
        A.push(0, ht * (0.78 + 0.12 * k / nb), 0, a, 1, 1, 1, 0, 0.8 + rng() * 0.4);
        A.cyl(0, 0, 0, 0.14 * s, 0.07 * s, bl, 4, k % 2 ? WOOD : WET, TILE.bark, false);
        A.blob(0, bl + 0.1, 0, (0.8 + rng() * 0.4) * s, (0.5 + rng() * 0.25) * s, (0.7 + rng() * 0.35) * s, (k + Math.floor(x)) % 3 === 0 ? DRY : k % 2 ? LIT : SHADE, TILE.white, 0.28, k + 20);
        if (k === 0) A.box(0.05, bl - 1.3 * s, 0.05, 0.12, 1.3 * s, 0.04, SHADE, TILE.leaf);   // a vine off the first branch
        A.pop();
      }
      A.blob(0, ht + 0.1, 0, 1.1 * s, 0.6 * s, 1.0 * s, rng() < 0.4 ? DRY : LIT, TILE.white, 0.28, 30);
      A.pop();
    };
    const lotus = (x, y, z, th, s, bruised) => {   // two rings of flat petals round a small bulb, tipped a little towards the pool
      A.push(x, y, z, Math.atan2(-Math.cos(th), -Math.sin(th)), s, s, s, 0.2, 0);
      A.blob(0, 0.35, 0, 0.32, 0.3, 0.32, '#c8d890', TILE.white, 0.15, 6);
      for (let ring = 0; ring < 2; ring++) {
        const n = ring ? 6 : 8, tilt = ring ? 0.3 : 0.75, len = ring ? 1.0 : 1.4;
        for (let k = 0; k < n; k++) {
          A.push(0, 0.1 + ring * 0.2, 0, (k / n) * 6.283 + ring * 0.4, 1, 1, 1, tilt, 0);
          A.box(-0.3, 0, 0, 0.6, len, 0.07, bruised ? (ring ? '#6a4a6a' : '#5a5266') : (ring ? LIT : SHADE), TILE.white);
          A.pop();
        }
      }
      A.pop();
    };
    // the ring: the entrance's two boulders, the arch behind, the peak's own boulders
    for (const sg of [-1, 1]) { const th = M.ent + sg * 0.34, [x, y, z] = P(th, 0.74); A.blob(x, Math.max(y, 0) + 0.6, z, 1.7 * K, 1.5 * K * 0.8, 1.7 * K, '#6a6280', TILE.stone, 0.3, 7 + sg); }
    { const [ax, , az] = P(M.arch, 0.72), tx = -Math.sin(M.arch), tz = Math.cos(M.arch), ry = Math.PI / 2 - M.arch;
      for (const sg of [-1, 1]) A.box(ax + tx * 2.5 * K * sg - 0.6, -0.3, az + tz * 2.5 * K * sg - 0.6, 1.2 * K, 3.2 * K, 1.2 * K, '#6a6280', TILE.stone, TILE.stone, '#3f7a38');
      A.push(ax, 2.9 * K, az, ry, 1, 1, 1, 0, 0.03); A.box(-3.0 * K, 0, -1.5 * K, 6.0 * K, 1.4, 3.0 * K, '#7a7290', TILE.stone, TILE.stone, '#3f7a38'); A.pop();   // the slab across the rear opening
      for (let i = 0; i < 6; i++) { const l = (i - 2.5) * 0.9 * K, len = 1.0 + rng() * 1.4; A.box(ax + tx * l, 2.9 * K - len, az + tz * l, 0.15, len, 0.05, i % 2 ? SHADE : LIT, TILE.leaf); }   // kelp hanging from its underside
    }
    // the trees, round the crest
    for (let k = 0; k < 14; k++) {
      const th = M.ent + 0.45 + ((k + rng() * 0.5) / 14) * (6.283 - 0.9), t = 0.64 + rng() * 0.16;
      if (!clear(th, 0.34)) continue;
      const [x, y, z] = P(th, t); if (y < 1.2) continue;
      tree(x, y, z, (0.9 + rng() * 0.4) * K);
    }
    // the blooms: some on the inner shoulder of the ring, some at the water's edge; lily pads along the rim
    const bl = [[0.9, 0.56], [1.9, 0.57], [3.0, 0.55], [4.4, 0.56], [5.3, 0.55], [2.5, 0.5], [5.9, 0.5]];
    bl.forEach(([th, t], i) => { if (!clear(th, 0.3)) th += 0.5; const [x, y, z] = P(th, t); lotus(x, Math.max(y, 0.35), z, th, (1.1 + (i % 3) * 0.2) * K * 1.5, i % 2 === 0); });
    for (let i = 0; i < 9; i++) { const th = i * 0.7 + rng() * 0.3; if (!clear(th, 0.3)) continue; const [x, , z] = P(th, 0.47); A.cyl(x, 0.32, z, 0.65 * K, 0.65 * K, 0.04, 6, i % 2 ? '#3f7a38' : SHADE, TILE.white, true); }
    for (let i = 0; i < 6; i++) { const th = M.ent + 0.5 + i * 1.0 + rng() * 0.3; if (!clear(th, 0.5)) continue; const [x, , z] = P(th, rr(rng, 1.12, 1.25)), s = rr(rng, 0.8, 1.3) * K; A.blob(x, 0.1 + s * 0.2, z, s, s * 0.75, s, '#4a4458', TILE.stone, 0.3, i + 3); A.blob(x, 0.02, z, s * 1.4, 0.1, s * 1.4, '#f2f6f6', TILE.white, 0.3, i); }
    return;
  }
  if (d.nm === 'corpse') {
    const R = (th) => h.shoreR(d, th), P = (th, t) => { const r = R(th) * t, x = Math.cos(th) * r, z = Math.sin(th) * r; return [x, h.terrainHeight(d, x, z), z]; };
    const top = h.terrainHeight(d, 0.5, 0.5), sx = 0.5, sz = 0.5, wall = ['#6e6e6a', '#5c5c5a', '#7a7a76'];
    A.push(sx, top - 0.3, sz, 0.5, 1.4, 1.4, 1.4, 0.07, 0.05);   // the whole keep leans
    A.box(-2.4, 0, -2.2, 7.6, 3.6, 0.9, wall[0], TILE.stone, TILE.stone); A.box(-3.4, 3.6, -2.2, 3.4, 1.1, 0.9, wall[1], TILE.stone); A.box(0.5, 3.6, -2.2, 1.6, 2.2, 0.9, wall[2], TILE.stone);   // the north wall, ragged
    A.box(-6.0, 0, 0.0, 0.9, 3.0, 6.0, wall[1], TILE.stone, TILE.stone); A.box(-6.0, 3.0, -1.5, 0.9, 1.8, 2.2, wall[2], TILE.stone);
    A.box(2.0, 0, 1.2, 0.9, 2.0, 4.2, wall[0], TILE.stone);                                                                  // a stub of the east wall
    A.box(3.2, 0, -2.2, 3.6, 8.4, 3.6, wall[2], TILE.stone, TILE.stone, '#8a8a86');                                          // the tower, broken off at an angle
    A.box(3.2, 8.4, -2.2, 3.6, 1.0, 1.8, wall[1], TILE.stone); A.box(3.2, 9.4, -2.2, 1.2, 0.8, 1.0, wall[0], TILE.stone);
    for (const [y, f] of [[2.2, 1], [5.2, 1], [7.0, -1]]) A.box(3.2 + f * 1.82, y, -2.2, 0.1, 1.3, 0.55, '#0e0e10', TILE.white);   // slit windows, black
    A.box(-3.2, 0, -1.7, 1.5, 2.4, 0.25, '#0e0e10', TILE.white);                                                              // the gate, dark
    A.blob(0.4, 0.3, 2.2, 1.6, 0.5, 1.2, '#5c5c5a', TILE.stone, 0.3, 3); A.blob(-4, 0.25, 2.4, 1.0, 0.4, 1.0, '#6e6e6a', TILE.stone, 0.3, 5);   // fallen stone
    // the two lanterns (owner, 2026-12-02): one on the broken tower's top, one on the west wall's top. Iron frames here; the light is
    // drawn in the keep's own frame so it leans with it: bright at dusk and in the dark, a faint ember by day, each when its own rhythm says lit.
    const LAN = [[3.2, 10.25, -2.2, 0], [-6.0, 3.2, 0.9, 1]], night = (i) => !!(i.tod && (i.tod.night || 0) + (i.tod.twilight || 0) * 0.8 > 0.22);
    A.box(3.2, 9.4, -2.2, 0.2, 0.85, 0.2, '#1c1c20', TILE.bark);   // an iron stand on the broken tower's top (2026-12-02: high, so it is seen from all round)
    A.box(-6.0, 3.0, 0.9, 0.2, 0.2, 0.2, '#1c1c20', TILE.bark);    // a bracket on the west wall's top
    for (const [x, y, z, k] of LAN) {
      const q = 1.5;   // big enough to read from the sea (2026-12-02)
      for (const [ox, oz] of [[-0.3, -0.3], [0.3, -0.3], [-0.3, 0.3], [0.3, 0.3]]) A.box(x + ox * q, y, z + oz * q, 0.08 * q, 0.95 * q, 0.08 * q, '#1c1c20', TILE.bark);   // the frame
      A.box(x, y + 0.95 * q, z, 0.8 * q, 0.1 * q, 0.8 * q, '#1c1c20', TILE.bark); A.box(x, y - 0.08 * q, z, 0.7 * q, 0.08 * q, 0.7 * q, '#1c1c20', TILE.bark);   // the cap and the base
      const Gn = new h.Builder(), Gd = new h.Builder();
      // the flame fills the frame (no halo shell: an opaque one hid the light, 2026-12-02); flat glow, so it reads as lit from the sea at night
      for (const [B2, c] of [[Gn, '#ffcc66'], [Gd, '#8a5a26']]) { B2.push(sx, top - 0.3, sz, 0.5, 1.4, 1.4, 1.4, 0.07, 0.05); B2.box(x, y + 0.04, z, 0.58 * q, 0.86 * q, 0.58 * q, c); B2.pop(); }
      st(Gn, (i) => night(i) && corpseLit(k), h.glow); st(Gd, (i) => !night(i) && corpseLit(k), h.glow);
    }
    A.pop();
    for (let i = 0; i < 5; i++) { const th = 0.7 + i * 1.25 + rng() * 0.3, [x, y, z] = P(th, rr(rng, 0.45, 0.8)); A.push(x, y - 0.8, z, rng() * 6, 1, 1, 1, (rng() - 0.5) * 0.5, (rng() - 0.5) * 0.5); A.cyl(0, 0, 0, rr(rng, 1.1, 1.8), 0.15, rr(rng, 5, 8), 5, '#2c2e30', TILE.stone, true); A.pop(); }   // jutting spires
    for (let i = 0; i < 14; i++) {   // gnarled bare trees, clinging to the slope
      const th = rng() * 6.283, t = 0.4 + rng() * 0.5, [x, y, z] = P(th, t);
      if (y > 1.2 && y < 13) h.deadTree(A, x, y, z, rng, 0.8 + rng() * 0.8);
    }
    const drips = [];
    for (let i = 0; i < 16; i++) {   // the Weeping Rocks: wet black stones round the foot
      const th = (i / 16) * 6.283 + rng() * 0.2, t = 0.92 + rng() * 0.28, [x, , z] = P(th, t), s = rr(rng, 1.0, 2.4);
      A.blob(x, 0.3 + s * 0.3, z, s, s * 0.9, s * 0.9, '#17181b', TILE.stone, 0.3, i + 7);
      A.blob(x, 0.05, z, s * 1.3, 0.12, s * 1.3, '#f2f6f6', TILE.white, 0.3, i);
      if (i % 2 === 0) drips.push([x, 0.3 + s * 0.85, z, s]);
    }
    for (let i = 0; i < 5; i++) { const th = rr(rng, 0, 6.283), [x, y, z] = P(th, rr(rng, 0.5, 0.7)); A.blob(x, y + 0.4, z, 1.4, 0.8, 1.3, '#202226', TILE.stone, 0.3, i + 40); drips.push([x, y + 1.0, z, 1.2]); }
    for (let f = 0; f < 3; f++) {   // the dripping: three frames, one after the other, shown and never explained
      const Dr = new h.Builder();
      for (const [x, y, z, s] of drips) { Dr.box(x + 0.3 * s, y - ((f * 0.4 + (x * 3) % 0.5) % 1.3), z + 0.2 * s, 0.07, 0.4, 0.07, '#a8b4b8', TILE.white); Dr.box(x - 0.2 * s, y - 0.5 - ((f * 0.5 + (z * 2) % 0.4) % 1.4), z, 0.06, 0.35, 0.06, '#a8b4b8', TILE.white); }
      st(Dr, () => Math.floor(Date.now() / 380) % 3 === f);
    }
    return;
  }
}

// ---------------------------------------------------------------------------------------------------------------- moorings
/** where the place's own ship lies: { x, z, heading } in world units. Harbours: beside the side jetty, on the far side from the fishing boat and well
 *  clear of the main pier (RULES 24c). The Depths and the Corpse Light have no jetty: an anchorage off the ring and off the rocks. Heading: the bow. */
export function moorAt(id) {
  const N = NAMED[id]; if (!N || !W) return null;
  const head = (fx, fz) => Math.atan2(fx, -fz);
  if (N.kind === 'harbour') {
    const [cx, cz] = N.key.split(',').map(Number), d = W.describe(cx, cz), { jTh } = dockTh2jetty(d.seed, N.dockTh), jR = W.shoreR(d, jTh), j1 = jR + 7, side = Math.sign(angleDiff(jTh, N.dockTh)) || 1;
    const dx = Math.cos(jTh), dz = Math.sin(jTh), px = Math.sin(jTh), pz = -Math.cos(jTh), b = j1 + (id === 'dagon' ? 20 : 3), lat = -side * (id === 'dagon' ? 13 : 7.5);   // (Dagon's ship lies a little further off: the guardians stand at its harbour mouth)
    return { x: N.x + dx * b + px * lat, z: N.z + dz * b + pz * lat, heading: head(dx, dz) };
  }
  if (id === 'depths') { const a = 2.9, R = N.ringR + 12; return { x: N.x + Math.cos(a) * R, z: N.z + Math.sin(a) * R, heading: head(-Math.sin(a), Math.cos(a)) }; }
  const a = 1.0, R = W.shoreR({ r: N.r, lobes: N.lobes }, a) + 20;
  return { x: N.x + Math.cos(a) * R, z: N.z + Math.sin(a) * R, heading: head(-Math.sin(a), Math.cos(a)) };
}
