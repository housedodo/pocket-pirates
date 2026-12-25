// What each region puts on the water round its islands (2026-11-13, owner; docs/proposals/REGIONS.md, the bolder prototype sheet
// region_looks_bold.png: sizes and placement follow it). It goes with the region's own light (systems/regionlook.js): from a distance
// you can tell whose waters these are, and what they are like, without a word.
//   Crown:    a buoyed lane into every harbour (red to port, green to starboard, lit at night) and a tall signal mast with a pennant string
//   Free:     a few small houses on stilts over the shallows, on one side of the way in, canoes, coloured lantern strings at night
//   Reef:     black coral heads in white breakers across the way in, a mast leaning out of the water
//   Lantern:  two rows of lamps on floats lining the way in, lit day and night; a tall dark tower with a light on top
//   Drowned:  roofs to the ridge and chimneys along the way in, a leaning belfry: a street under the water
// Since 2026-12-25 most of it is switched off (seathings.js): what still stands is the Guild's towers and the Drowned's roofs.
// "The way in" is the harbour's approach (its pier direction) or, for other islands, one side picked from the island's seed.
// Built once with the island (world.js Island), in the island's own frame. Home Sound and the hand-made places are left alone.
// Lamps are drawn with the game's glow material (additive, never fogged), so they read at night.
import { TILE } from './textures.js';
import { hash2 } from './util.js';
import { mats } from './psx.js';
import { mulberry32 } from './util.js';
import { customProps } from './customprops.js';
import { REEFS_ON } from './core/config.js';
import { REEF_SLICK_TIDE, REEF_RING_TIDE, drownedOpen } from './regions.js';
import { saltHuts } from './namedisles.js';
import { SEA_THINGS } from './seathings.js';

const NIGHT = (i) => i.tod && i.tod.night > 0.45;
let DAY = 0;   // the Reef's shoals are laid out again each dawn (main.js sets the day; world.refresh rebuilds the Reef islands)
export const setDecorDay = (n) => { DAY = n; };
let pennantsOf = () => 6;   // M-CROWN-1: how many pennants a Crown harbour's mast flies (systems/crown.js sets it)
export const setPennants = (fn) => { pennantsOf = fn; };
const ALWAYS = () => true;

/** d: the island; A: its prop builder; extra: its state props; h: { shoreR, terrainHeight } from world.js */
export function regionDecor(d, A, extra, h) {
  const reg = d.region;
  if (!reg || d.lm || d.blight || Math.hypot(d.x, d.z) < 480) return;
  if (d.nm === 'mere' || d.nm === 'canopy' || d.nm === 'bentpalm' || d.nm === 'ribcage') return;   // these two named islands carry their own props (namedisles.js): no lamp lane, no stake, no tower
  const rng = mulberry32((d.seed || 1) * 7919 + 13);
  const st = (b, when, mat) => (extra.states = extra.states || []).push({ b, when, mat });
  const mk = () => { const b = new A.constructor(); b.grime = 0; b.ambient = 1; return b; };   // lamps: flat, full colour
  const harbour = d.type === 'harbour';
  const way = harbour ? d.dockTh : rng() * Math.PI * 2;                     // the way in
  const fx = Math.cos(way), fz = Math.sin(way), sx = -fz, sz = fx;          // out along it, and across it
  const base = h.shoreR(d, way);
  const P = (out, side) => [fx * (base + out) + sx * side, fz * (base + out) + sz * side];   // a point on the water by the way in
  const lane = harbour ? 1 : 0.6;   // other islands get a smaller version
  // keep clear of the side jetty and the fishing boat's berth beside it (world.js d.jetty; owner 2026-11-14: nothing may pin the ship)
  const J = d.jetty, clearOf = (x, z) => { if (!J) return true; const jx = Math.cos(J.th), jz = Math.sin(J.th), t = x * jx + z * jz, q = Math.abs(-x * jz + z * jx); return !(t > J.z0 - 4 && t < J.z1 + 10 && q < 14); };

  if (reg === 'crown') {
    if (harbour) {   // the buoyed lane: five pairs out from the pier head, red to one side, green to the other
      const L = mk();
      const pairs = d.noLamps || !SEA_THINGS.buoys ? 0 : d.nm === 'gloomhaven' ? 1 : 5;   // Gloomhaven keeps only the pair by its mouth, Caravan Reef none at all: no lantern there (owner, 2026-12-02)
      for (let i = 0; i < pairs; i++) {
        const out = 12 + i * 11, [rx, rz] = P(out, 9), [gx, gz] = P(out, -9); if (!clearOf(rx, rz) || !clearOf(gx, gz)) continue;
        A.cyl(rx, -1, rz, 0.6, 0.6, 2.4, 6, '#c8302a'); A.cyl(rx, 0.7, rz, 0.62, 0.62, 0.35, 6, '#f2f2ee', TILE.white, false);   // red can, white band (smaller: owner 2026-11-18)
        A.cyl(gx, -1, gz, 0.75, 0.0, 2.7, 6, '#1f9a48');                                                                          // green cone
        L.box(rx, 1.65, rz, 0.55, 0.55, 0.55, '#ff3a30'); L.box(gx, 1.9, gz, 0.55, 0.55, 0.55, '#30ff70');   // small lamps on the buoys
      }
      if (pairs) st(L, NIGHT, mats.glow);
      if (SEA_THINGS.poles) {
      // the signal mast at the water's edge beside the lane: tall, white, a yard with a string of pennants
      let [mx, mz] = P(-2, 20); if (!clearOf(mx, mz)) [mx, mz] = P(-2, -20);
      // (2026-12-23, the world review: at 27 it was over three of the Gull's masts and hid the town; the yard now lies across the way in, and the
      // pennants are cut from plain cloth, since the red flag tile turned the blue and the white ones black and red)
      A.cyl(mx, -1, mz, 0.34, 0.24, 14.5, 6, '#f2f2ee', TILE.white); A.push(mx, 11.4, mz, Math.atan2(-sz, sx)); A.box(0, 0, 0, 5.8, 0.26, 0.26, '#f2f2ee', TILE.white); A.pop();
      const cols = ['#c8302a', '#f2d020', '#2050c8', '#f2f2ee', '#c8302a', '#2050c8'];
      cols.forEach((c, i) => { const o = -2.35 + i * 0.94, px = mx + sx * o, pz = mz + sz * o, Pn = new A.constructor(); Pn.cyl(px, 9.85, pz, 0.0, 0.5, 1.55, 3, c, TILE.white); st(Pn, (isl) => pennantsOf(isl.desc.id) > i); });   // each its own, struck one by one (M-CROWN-1)
      }
    } else if (SEA_THINGS.buoys && rng() < 0.5) {   // a lone daymark off other Crown isles
      const [x, z] = P(14, 0); A.cyl(x, -1, z, 0.9, 0.9, 5, 6, '#c8302a'); A.cyl(x, 1.6, z, 0.92, 0.92, 0.9, 6, '#f2f2ee', TILE.white, false);
    }
  } else if (reg === 'free') {   // houses on stilts either side of the way in, canoes, lantern strings at night
    const salt = d.nm === 'saltwrack';   // Saltwrack Point has two small huts, solid (namedplaces.js), instead of four (owner, 2026-12-02)
    // (2026-12-23, the world review: four of them, each bigger than the Gull, stood in the same places at every harbour) one to three small
    // ones, together on one side, a different group at each harbour; a lone one off few of the wild isles
    const spots = [];
    if (SEA_THINGS.stilts && !salt && (harbour || rng() < 0.15)) {
      const n = harbour ? 1 + Math.floor(rng() * 3) : 1, sd = rng() < 0.5 ? -1 : 1, o0 = 7 + rng() * 9, s0 = 15 + rng() * 9;
      for (let i = 0; i < n; i++) spots.push([o0 + (i === 1 ? 6.5 : i === 2 ? -1.5 : 0) + rng() * 2, sd * (s0 + (i ? 5.5 + (i - 1) * 4 : 0) + rng() * 2), 0.46 + rng() * 0.1, (rng() - 0.5) * 0.9]);
    }
    const L = mk();
    if (salt) { sunkenSpan(A, L, saltHuts(d, h.shoreR)); st(L, NIGHT, mats.glow); }
    for (const [out, side0, s, turn] of spots) {
      let side = side0, [x, z] = P(out, side); if (!clearOf(x, z)) { side = -side; [x, z] = P(out, side); if (!clearOf(x, z)) continue; }
      A.push(x, 0, z, Math.PI / 2 - way + turn); L.push(x, 0, z, Math.PI / 2 - way + turn);   // local +z looks out to sea
      for (const [ox, oz] of [[-3, -3], [3, -3], [-3, 3], [3, 3]]) A.cyl(ox * s, -2.2, oz * s, 0.17, 0.15, 2.4 + 3 * s, 4, '#5a3a1c', TILE.bark, false);
      A.box(0, 3 * s - 0.16, 0.5, 8 * s, 0.16, 8 * s + 1, '#a07a4a', TILE.planks);                                   // a deck, wider to seaward
      A.box(0, 3 * s, 0, 6.6 * s, 3.4 * s, 6.6 * s, '#c89a5a', TILE.wall);
      A.push(0, 6.4 * s, 0, Math.PI / 4); A.cyl(0, 0, 0, 6.2 * s, 0, 3.8 * s, 4, '#e0c070', TILE.roof); A.pop();
      A.push(1.6 * s, -1.2, 4 * s + 0.95, 0, 1, 1, 1, -0.16, 0); for (const o of [-0.22, 0.22]) A.box(o, 0, 0, 0.08, 1.2 + 3 * s, 0.08, '#6b4a2e', TILE.bark); for (let k = 0; k < 4; k++) A.box(0, 1.1 + k * 0.4, 0, 0.5, 0.07, 0.07, '#8a6a44', TILE.bark); A.pop();   // a ladder down to the water
      for (let k = 0; k < 5; k++) L.box((k - 2) * 1.7 * s, 6.1 * s - Math.sin(k / 4 * Math.PI) * 0.35, 4 * s + 0.6, 0.26, 0.3, 0.26, ['#ffd060', '#ff7040', '#60d0ff', '#ff60c0', '#90ff60'][k]);   // the lantern string, under the eaves
      A.pop(); L.pop();
    }
    if (spots.length) st(L, NIGHT, mats.glow);
    if (harbour && SEA_THINGS.stilts) for (const side of [-12, 14]) { const [x, z] = P(40, side); A.push(x, -0.1, z, way + 0.3);   // canoes: pointed at both ends, a light gunwale, dark inside (they read as floating beams)
      for (const e of [-1, 1]) for (const m of [-1, 1]) { A.push(m * 0.2, 0, e * 0.95, -e * m * 0.2); A.box(0, 0, 0, 0.34, 0.42, 1.95, '#8a4a20', TILE.planks); A.box(m * 0.1, 0.4, 0, 0.1, 0.09, 1.95, '#d8b888', TILE.white); A.pop(); }
      A.box(0, 0.38, 0, 0.5, 0.05, 2.6, '#3a2210', TILE.white); A.pop(); }
  } else if (reg === 'reef') {   // coral heads in white water across the way in, a mast leaning out of the water
    // M-REEF-1 Teeth under the tide (2026-11-17): the heads bite the same at any tide (reef.js), but how they show follows the water:
    // at low and middle tide black teeth in white water; above REEF_SLICK_TIDE only their tips, awash in a pale-green slick; above
    // REEF_RING_TIDE nothing but a faint ripple ring over each head (the floor: there is always a tell)
    const n = REEFS_ON ? Math.round(14 * lane) : 0, F = mk(), S = mk(), R = mk(), T = new A.constructor(), U = new A.constructor(), rd = mulberry32((d.seed || 1) * 31 + DAY * 977 + 5);   // where the heads are today
    d.coral = [];
    for (let i = 0; i < n; i++) {
      const out = 8 + rd() * 60 * lane, side = (rd() < 0.5 ? 1 : -1) * (8 + rd() * 30);
      if (harbour && Math.abs(side) < 10) continue;   // a harbour keeps a channel open
      const [x, z] = P(out, side), r = 1.2 + (i % 3), ht = 2.5 + (i % 4);
      if (!clearOf(x, z)) continue;
      d.coral.push({ x: d.x + x, z: d.z + z, r });   // world position, for grounding (main.js)
      T.cyl(x, 0.6 - ht / 2, z, r, 0, ht, 5, '#14100e', TILE.stone);                                   // the teeth, standing
      U.cyl(x, -ht + 0.75, z, r, 0, ht, 5, '#14100e', TILE.stone);                                      // only the tips, awash
      // the white water breaking on it: a tight collar round the head, then a pale-aqua ring that fades it into the sea (owner 2026-11-18:
      // the wide flat white discs read as plates with a hard edge)
      F.cyl(x, 0.08, z, r + 0.5, r + 0.9, 0.3, 10, '#eef8f2', TILE.white, true);
      F.cyl(x, 0.0, z, r + 0.9, r + 2.2, 0.3, 10, '#9ed8c2', TILE.white, true);
      S.cyl(x, 0.2, z, r + 0.4, r + 1.4, 0.3, 10, '#a6dcc4', TILE.white, true);   // a pale-green slick over the head (raised: the island sinks with the tide)
      R.cyl(x, 0.3, z, r + 1.2, r + 1.2, 0.3, 12, '#cfeadf', TILE.white, false);   // a faint ripple ring (an open band: a line seen from above)
    }
    const tide = (i) => i.tide || 0;
    st(T, (i) => tide(i) <= REEF_SLICK_TIDE); st(F, (i) => tide(i) <= REEF_SLICK_TIDE);
    st(U, (i) => tide(i) > REEF_SLICK_TIDE && tide(i) <= REEF_RING_TIDE); st(S, (i) => tide(i) > REEF_SLICK_TIDE && tide(i) <= REEF_RING_TIDE);
    st(R, (i) => tide(i) > REEF_RING_TIDE);
    if (SEA_THINGS.poles && rng() < 0.8) { const [x, z] = P(48 * lane, 20); A.push(x, -3, z, way, 1, 1, 1, 0, 0.45); A.cyl(0, 0, 0, 0.45, 0.35, 14, 5, '#4a3020', TILE.bark); A.box(0, 11.5, 0, 7, 0.3, 0.3, '#4a3020', TILE.bark); A.pop(); }
  } else if (reg === 'lantern') {   // two rows of lamps on floats lining the way in, lit day and night; a tall dark tower
    const G = mk(), pairs = d.nm === 'corpse' || !SEA_THINGS.lampFloats ? 0 : harbour ? 5 : 3;   // the Corpse Light has no lane: two lanterns on the island itself (namedisles.js)
    for (let i = 0; i < pairs; i++) for (const side of [-11, 11]) {
      const [x, z] = P(8 + i * 16, side); if (!clearOf(x, z)) continue;
      A.cyl(x, -0.2, z, 0.9, 1.0, 0.6, 6, '#2a2018', TILE.planks); A.cyl(x, 0.2, z, 0.14, 0.14, 3.4, 4, '#1a1410', TILE.white, false);   // smaller floats (owner 2026-11-18)
      A.box(x, 3.25, z, 0.62, 0.66, 0.62, '#e8922a', TILE.white); G.box(x, 3.18, z, 0.8, 0.8, 0.8, '#d87c1c'); A.box(x, 3.12, z, 0.74, 0.1, 0.74, '#1a1410');   // the lamp itself is amber, and nothing lies over it: the captain looks down on it (2026-12-23: a black lid hid the light)
    }
    if (pairs) st(G, ALWAYS, mats.glow);
    if (towerHere(d, h)) {   // spaced out (owner, 2026-11-19): never two within TOWER_GAP; which of the three is this island's own
      const [tx, tz] = P(-6, -(h.shoreR(d, way + Math.PI / 2) + 30));
      const T = mk();
      guildTower(TOWER_KINDS[(d.seed >>> 0) % TOWER_KINDS.length], A, T, tx, tz, way);
      st(T, ALWAYS, mats.glow);
    }
  } else if (reg === 'drowned') {   // roofs to the ridge and chimneys along the way in, a leaning belfry
    for (let i = 0; i < (harbour ? 6 : 4); i++) {
      const [x, z] = P(14 + Math.floor(i / 2) * 18, (i % 2 ? 1 : -1) * 16); if (!clearOf(x, z)) continue;
      A.push(x, 0, z, way + (rng() - 0.5) * 0.3);
      A.gable(0, -1.6, 0, 7, 3.6, 11, '#6a6064', TILE.roof, '#5a5256', TILE.white);
      A.box(2.2, -0.5, -2, 1.4, 3.8, 1.4, '#8a6a5a', TILE.stone);
      A.pop();
    }
    if (harbour && d.dockGeom) {   // M-DROWN-4: above DROWNED_OPEN_TIDE a film of water lies over the pier's planks, broken white at its edges
      const { z0, z1 } = d.dockGeom, W = mk(), ry = Math.PI / 2 - d.dockTh, zc = (z0 + z1) / 2;
      W.push(0, 0, 0, ry); W.box(0, 0.86, zc, 3.4, 0.03, z1 - z0 + 0.6, '#6a8088', TILE.white);
      for (let k = 0; k < 6; k++) W.box((k % 2 ? 1 : -1) * 1.6, 0.88, z0 + (k + 0.5) * (z1 - z0) / 6, 0.4, 0.07, 1.6, '#c8d4d4', TILE.white);
      W.pop(); st(W, (i) => !drownedOpen(i.tide || 0));
    }
    if (harbour || rng() < 0.4) { const [x, z] = P(50, -26); A.push(x, -3, z, way, 1, 1, 1, 0, 0.18); A.box(0, 0, 0, 5, 18, 5, '#7a7476', TILE.stone); A.cyl(0, 18, 0, 4, 0, 6, 4, '#4a4446', TILE.roof); A.pop(); }
  }
  customProps(d, A, { P, clearOf, st, mk, harbour });   // a fire for the players, a tide pole (customprops.js, the lore bible)
}

// ---- Saltwrack Point's two huts ("The Sunken Span", owner's reference, 2026-12-02): weathered timber on log stilts, one under thatch and one under
// rusty tin, plank decks, a rope-and-plank walk between them, a lamp post, nets and crates, a rowing boat tied up. In the island's own frame.
// H: namedisles.js saltHuts(). The same numbers make them solid (saltSolids), so the Gull stops at them.
function sunkenSpan(A, L, H) {
  const log = '#54442f', deck = '#8c7c64', rope = '#c8b080', rail = (x, z) => A.box(x, 1.23, z, 0.1, 1.0, 0.1, log, TILE.bark);
  H.huts.forEach((u, k) => {
    A.push(u.x, 0, u.z, u.ry);
    for (const [sx, sz] of [[-2.0, -1.9], [2.0, -1.9], [-2.0, 1.9], [2.0, 1.9], [0, -1.9], [0, 1.9]]) A.cyl(sx, -2.6, sz, 0.2, 0.17, 3.8, 5, log, TILE.bark, false);   // log stilts
    A.box(0, -0.45, -1.9, 4.2, 0.12, 0.12, log, TILE.bark); A.box(0, -0.45, 1.9, 4.2, 0.12, 0.12, log, TILE.bark);   // the braces just under the water
    A.box(0, 1.05, 0, 4.6, 0.18, 4.4, deck, TILE.planks);                                                            // the plank deck
    A.box(0, 1.23, -0.7, 3.1, 2.0, 2.5, k ? '#9a8a6c' : '#a8987a', TILE.wall);                                       // the cabin
    if (!k) { A.push(0, 3.23, -0.7, Math.PI / 4); A.cyl(0, 0, 0, 2.5, 0, 1.5, 4, '#c4aa62', TILE.roof); A.pop(); }   // thatch
    else { A.gable(0, 3.23, -0.7, 3.6, 1.0, 3.0, '#9b5b3c', TILE.roof, '#6b5040', TILE.planks); A.box(-0.6, 3.5, 0.4, 0.8, 0.04, 0.9, '#7a4430', TILE.roof); }   // rusty tin
    A.box(0.6, 1.23, 0.56, 0.8, 1.5, 0.06, '#2a2018', TILE.white); A.box(-0.85, 1.9, 0.56, 0.5, 0.5, 0.06, '#1a1a20', TILE.white);   // the door and a window
    A.box(1.62, 1.5, -0.7, 0.05, 1.4, 1.8, '#8a7a50', TILE.rope);                                                    // a net hung to dry on the cabin's side
    for (const q of [-0.8, -0.1, 0.6]) A.blob(1.68, 1.4, -0.7 + q, 0.12, 0.12, 0.12, '#c8b890', TILE.white, 0.2, 3);
    A.box(-1.6, 1.23, 1.4, 0.7, 0.6, 0.7, '#a07040', TILE.planks); A.box(-1.55, 1.83, 1.4, 0.55, 0.5, 0.55, '#8a6038', TILE.planks);   // crates
    A.cyl(1.7, 1.23, 1.5, 0.35, 0.3, 0.7, 6, '#7a4a2a', TILE.planks);                                                // a barrel
    for (const x of [-2.2, -0.7, 0.7, 2.2]) rail(x, 2.1);                                                            // the landing's rail, open for the walk
    A.box(-1.45, 2.0, 2.1, 1.5, 0.06, 0.06, rope, TILE.rope); A.box(1.45, 2.0, 2.1, 1.5, 0.06, 0.06, rope, TILE.rope);
    A.pop();
    L.push(u.x, 0, u.z, u.ry); L.box(-0.85, 1.95, 0.6, 0.4, 0.4, 0.04, '#ffd890'); L.pop();                           // a lit window, at night
    if (!k) {   // the lamp post, on the first hut's landing
      A.push(u.x, 0, u.z, u.ry); A.box(-2.05, 1.23, 1.95, 0.12, 2.3, 0.12, '#3a2e22', TILE.bark); A.box(-2.05, 3.5, 1.95, 0.34, 0.1, 0.34, '#2a2622', TILE.bark); A.pop();
      L.push(u.x, 0, u.z, u.ry); L.box(-2.05, 3.15, 1.95, 0.26, 0.32, 0.26, '#ffd890'); L.pop();
    } else {    // a drying line across the second hut's deck
      A.push(u.x, 0, u.z, u.ry); A.box(-1.5, 1.23, 1.1, 0.08, 1.7, 0.08, log, TILE.bark); A.box(1.5, 1.23, 1.1, 0.08, 1.7, 0.08, log, TILE.bark); A.box(0, 2.85, 1.1, 3.0, 0.04, 0.04, rope, TILE.rope);
      for (const x of [-0.8, 0, 0.8]) A.box(x, 2.1, 1.1, 0.4, 0.7, 0.04, ['#b8b0a0', '#7a8a9a', '#a8a090'][Math.round(x * 1.25) + 1], TILE.sail); A.pop();
    }
  });
  const mx = (H.huts[0].x + H.huts[1].x) / 2, mz = (H.huts[0].z + H.huts[1].z) / 2, gap = H.len - 4.4;   // the walk between the decks
  A.push(mx, 0, mz, Math.atan2(H.ux, H.uz));
  A.box(0, 0.98, 0, 1.3, 0.14, gap + 0.5, deck, TILE.planks);
  for (const sx of [-0.55, 0.55]) A.cyl(sx, -2.4, 0, 0.17, 0.15, 3.4, 5, log, TILE.bark, false);
  for (const sx of [-0.62, 0.62]) {
    for (let z = -gap / 2 + 0.2; z <= gap / 2 - 0.1; z += gap / 4) A.box(sx, 1.05, z, 0.1, 0.95, 0.1, log, TILE.bark);
    A.box(sx, 1.95, 0, 0.05, 0.05, gap, rope, TILE.rope);                                                            // the rope rail
  }
  A.pop();
  const b = H.boat; A.push(b.x, 0, b.z, b.ry);   // the rowing boat, tied up seaward of the first hut
  A.box(0, -0.15, 0, 1.5, 0.55, 3.4, '#7a5a3a', TILE.planks); A.box(0, 0.38, 0, 1.1, 0.05, 2.8, '#5a4426', TILE.planks); A.box(0.25, 0.42, 0.2, 0.07, 0.07, 2.2, '#6b4a2e', TILE.bark);
  A.pop();
}

// ---- the Guild's towers, half fortress and half lighthouse (owner, 2026-11-19). Of four designs the owner kept A, the bastion light,
// without its drum, and then all three of its versions, spread out so the water does not feel crowded: a Guild harbour or (TOWER_P) an
// isle in Lantern water may have one, but never within TOWER_GAP of another; the harbour, then the higher roll, wins. The old dark
// column and the trial flag are gone. Each stands on a few rocks at the waterline.
//   a1  the plain light: a tall banded tower, a crenellated parapet under the lamp, a cone roof
//   a2  the battlemented light: a tapering banded tower, a corbelled ring (machicolations) carrying battlements, a square lamp turret, a pyramid
//   a3  the watch light: a slim tower with arrow slits and a small corbelled turret hung on one side near the top, a crenellated gallery, a cone
export const TOWER_KINDS = ['a1', 'a2', 'a3'], TOWER_P = 0.3, TOWER_GAP = 420;
const towerRoll = (d) => (hash2(d.seed | 0, 41, 7) % 1000) / 1000;
const towerCandidate = (d) => !!d && d.region === 'lantern' && !d.lm && (d.type === 'harbour' || towerRoll(d) < TOWER_P);
const towerRank = (d) => (d.type === 'harbour' ? 2 : 0) + towerRoll(d);
const towerMemo = new Map();
/** does this island carry a tower? Its candidates within TOWER_GAP are compared, so the answer is the same whichever is built first */
export function towerHere(d, h) {
  if (!towerCandidate(d)) return false;
  const key = `${h.seed}:${d.id}`; if (towerMemo.has(key)) return towerMemo.get(key);
  const n = Math.ceil(TOWER_GAP / CELL_W), [cx, cz] = d.id.split(',').map(Number), me = towerRank(d);
  let ok = true;
  for (let dz = -n; dz <= n && ok; dz++) for (let dx = -n; dx <= n && ok; dx++) {
    if (!dx && !dz) continue;
    const o = h.desc(cx + dx, cz + dz);
    if (towerCandidate(o) && Math.hypot(o.x - d.x, o.z - d.z) < TOWER_GAP && towerRank(o) > me) ok = false;
  }
  towerMemo.set(key, ok); return ok;
}
const CELL_W = 110;   // world.js CELL (not imported: world.js imports this file)
function guildTower(kind, A, T, x, z, way) {
  const STONE = '#5a5248', DARK = '#2a2420', LIME = '#e8e2d2', LAMP = '#ffc060';
  const rocks = (r) => { for (let i = 0; i < 6; i++) { const t = (i / 6) * Math.PI * 2 + 0.4; A.blob(x + Math.cos(t) * r, -0.6, z + Math.sin(t) * r, 1.8, 1.2, 1.5, '#3a3634', TILE.stone, 0.3, i); } };
  const merlons = (y, r, n, w = 1.0) => { for (let i = 0; i < n; i++) { const t = (i / n) * Math.PI * 2; A.push(x + Math.cos(t) * r, y, z + Math.sin(t) * r, -t); A.box(0, 0, 0, w, 1.1, 1.2, STONE, TILE.stone); A.pop(); } };
  if (kind === 'a1') {
    rocks(3.4);
    A.cyl(x, -1, z, 3.4, 2.7, 24, 8, LIME, TILE.stone);
    for (const y of [6, 13, 19]) A.cyl(x, y, z, 3.15, 2.95, 0.9, 8, DARK, TILE.white, false);   // black bands
    A.cyl(x, 23, z, 3.6, 3.6, 0.6, 8, STONE, TILE.stone); merlons(23.6, 3.2, 8);   // the parapet
    T.box(x, 24.6, z, 2.6, 2.4, 2.6, LAMP);
    A.cyl(x, 27, z, 2.2, 0.2, 2.2, 8, DARK, TILE.roof);
  } else if (kind === 'a2') {
    rocks(3.8);
    for (let k = 0; k < 4; k++) { const r0 = 3.8 - k * 0.25, r1 = 3.8 - (k + 1) * 0.25; A.cyl(x, -1 + k * 5.5, z, r0, r1, 5.5, 8, k % 2 ? STONE : LIME, TILE.stone, false); }   // banded, tapering
    A.cyl(x, 21, z, 2.8, 3.9, 1.4, 8, DARK, TILE.stone);   // the corbelled ring
    A.cyl(x, 22.4, z, 3.9, 3.9, 0.5, 8, STONE, TILE.stone); merlons(22.9, 3.5, 10, 1.1);   // battlements
    A.box(x, 22.9, z, 2.8, 1.2, 2.8, DARK, TILE.white); T.box(x, 24.1, z, 2.4, 2.2, 2.4, LAMP);   // the square lamp turret
    A.cyl(x, 26.3, z, 2.4, 0.1, 2.4, 4, DARK, TILE.roof);   // a pyramid
  } else {
    rocks(3.0);
    A.cyl(x, -1, z, 3.0, 2.5, 25, 8, LIME, TILE.stone);
    for (const y of [5, 10, 15]) for (const t of [0, Math.PI / 2, Math.PI, Math.PI * 1.5]) A.box(x + Math.cos(t + way) * 2.75, y, z + Math.sin(t + way) * 2.75, 0.3, 1.3, 0.3, '#100c0a');   // arrow slits
    { const bx = x + Math.cos(way) * 3.1, bz = z + Math.sin(way) * 3.1;   // the turret hung on one side near the top
      A.cyl(bx, 16.5, bz, 0.4, 1.3, 1.6, 6, STONE, TILE.stone); A.cyl(bx, 18.1, bz, 1.3, 1.3, 3, 6, STONE, TILE.stone); A.cyl(bx, 21.1, bz, 1.5, 0.1, 1.8, 6, DARK, TILE.roof); }
    A.cyl(x, 24, z, 2.6, 3.4, 0.9, 8, DARK, TILE.stone); merlons(24.9, 3.0, 8, 0.9);   // a crenellated gallery
    T.box(x, 25.4, z, 2.3, 2.3, 2.3, LAMP);
    A.cyl(x, 27.7, z, 2.0, 0.2, 2.2, 8, DARK, TILE.roof);
  }
}
