// The four leviathans (owner, 2026-12-26: "the anglerfish is one of 4 leviathan fishes that are a sidequest... a place for the other 3, all
// in different regions far from it, and the rewards will work just like the anglerfish... a special equipment that will just be in particular
// for this one catch"). One flow, four of them:
//   the great anglerfish   Lantern waters, Port Galia      the heavy rod         a light at night       greatfish.js
//   the kraken             Reef waters, The Sai            the grapnel           arms out of the sea    leviathanfights.js (the arms)
//   the great shark        Free Cays, Haven Calell         the barrel harpoon    a fin, by day          leviathanfights.js (the harpoon)
//   the colossal crab      Crown waters, Little Fen        the great pot         an isle that walks     leviathanfights.js (the pot)
//   stage 0  it can be seen out there; neighbouring harbours speak of it
//   stage 1  heard in its harbour's tavern: a mark on the chart; the shipwright will make the one thing that takes it
//   stage 2  that is built (its makings left with the shipwright over as many trips as it takes, then the bench)
//   stage 3  taken (its own fight) and in tow. Lose it and it goes down: two days before it shows again
//   stage 4  brought to its harbour: the feast, the pay, the thanks of the water round about
// Before its gear is built, coming close is answered. Only the anglerfish costs planking for it (owner's rule 2026-12-25: storms and raiders
// hurt the ship; the anglerfish's strike is as it was). State: state.story.<id> = { stage, store: { good: n }, day, retry, told, saw }.
// Why any of them is out there is not told.
import { oldPos, oldDist, storyR } from '../layout.js';
import * as THREE from 'three';
import { state } from '../core/state.js';
import { rt, G } from '../core/runtime.js';
import { scene } from '../core/engine.js';
import { mats } from '../psx.js';
import { Builder } from '../builder.js';
import { TILE } from '../textures.js';
import { shoreR } from '../world.js';
import { voice, mara, chip } from '../ui/tell.js';
import { pxi } from '../pixelui.js';
import { openBench } from '../ui/bench.js';
import { cargo, GOODS } from './trade.js';
import { repOf, bearingName } from '../jobs.js';
import { gateRadius } from '../objectives.js';
import { buildAngler, LURE } from '../anglerfish.js';
import { hurtPlayer } from './storybeats.js';
import { LAIRS } from '../lairs.js';
import { waveHeight } from '../ocean.js';
import { greatFish } from '../greatfish.js';
import { armsFight, harpoonFight, potFight } from '../leviathanfights.js';
import { makeKraken, makeShark, makeCrab, TROPHY } from '../leviathanmodels.js';

const PAY = 600, FEAST_DAYS = 3, CAST_R = 58, STRIKE_R = 46;
// a bite wants touching (owner, 2026-12-28): STRIKE_R is only how close before the shark turns in; the blow lands when some part of the
// creature above water is within BITE of her, or she is over or among it (`reach` plus BITE from its middle: the anglerfish shows nearly
// nothing, and the kraken's arms stand in a ring she can sit inside)
const BITE = 10;
function gapTo(obj, S) {
  let best = Infinity; obj.updateMatrixWorld(true);
  obj.traverseVisible((m) => {
    const a = m.geometry && m.geometry.attributes.position; if (!a) return; const e = m.matrixWorld.elements;
    for (let i = 0; i < a.count; i++) {
      const x = a.getX(i), y = a.getY(i), z = a.getZ(i); if (e[1] * x + e[5] * y + e[9] * z + e[13] < 0) continue;
      const d = (e[0] * x + e[4] * y + e[8] * z + e[12] - S.x) ** 2 + (e[2] * x + e[6] * y + e[10] * z + e[14] - S.z) ** 2;
      if (d < best) best = d;
    }
  });
  return Math.sqrt(best);
}
// close in without the gear and any of them bites: one hitpoint a strike, again every STRIKE_EVERY seconds while she stays, and the
// last one sinks her (owner, 2026-12-26). STRIKE_EVERY is under the crew's mending time, so staying is death
const STRIKE_EVERY = 10, STRIKE_DARK = 8;
export const WAIT_DAYS = 2;
const day = () => state.time > 0.25 && state.time < 0.76;
const night = () => state.time > 0.8 || state.time < 0.21;

// ------------------------------------------------------------ the anglerfish on the water: parts of it only, and its light
const SIZE = 1.6, GLOW_D = 240, SEE_R = 1300;
const PARTS = [   // what breaks the surface: how high its middle comes, and the tip of its nose
  { y: -9.6, pitch: -0.05, len: 7 },    // the sails on its back
  { y: -8.4, pitch: 0.22, len: 6 },     // the brow and the stalk
  { y: -9.4, pitch: -0.34, len: 4.5 },  // the tail
];
const lurePoint = (m) => { const c = Math.cos(m.rotation.y), s = Math.sin(m.rotation.y); return [m.position.x + LURE[0] * SIZE * c, m.position.y + LURE[1] * SIZE, m.position.z - LURE[0] * SIZE * s]; };
function makeGlow() {
  const c = document.createElement('canvas'); c.width = c.height = 32;
  const g = c.getContext('2d');
  for (const [r, col] of [[15, 'rgba(255,190,70,0.16)'], [10, 'rgba(255,200,80,0.3)'], [6, 'rgba(255,214,100,0.8)'], [3, '#fff4c0']]) { g.fillStyle = col; g.beginPath(); g.arc(16, 16, r, 0, Math.PI * 2); g.fill(); }
  const tex = new THREE.CanvasTexture(c); tex.magFilter = THREE.NearestFilter; tex.minFilter = THREE.NearestFilter;
  const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, transparent: true, depthWrite: false, fog: false, blending: THREE.AdditiveBlending }));
  s.visible = false; s.renderOrder = 5; scene.add(s); return s;
}

// where the drawn sea stands, for what breaks it
const sea = (t) => (x, z) => waveHeight(x, z, t, rt.seaWave);

// ------------------------------------------------------------ the four
/** each: at its harbour, lair, gear and words, and how it lies on the water (roam: not on the line; fight; tow; beach) */
export const BEASTS = {
  angler: {
    at: '-8,-2', lair: LAIRS.angler, near: 500, see: 220, strikePart: 1, reach: 12,
    fish: { id: 'greatangler', name: 'the light', diff: 0.9, dark: true }, game: greatFish, when: night,
    gear: { bench: 'rod', icon: 'rod', title: 'THE HEAVY ROD', name: 'The heavy rod', line: 'A rod that will hold it', recipe: { hardwood: 2, iron: 3, coir: 2, brass: 2 }, fee: 150 },
    head: 'A LIGHT OUT THERE', hail: 'A fisherman with a torn net wants a word.', prompt: '[E] Cast for the light', mark: 'A light at night',
    heard: (dir) => `A light far out ${dir}, low on the water. Two boats rowed to it. One came back, with half a stern.`,
    smith: 'No line of yours will hold that. Bring me the makings and I will build one that does.',
    made: 'There. Hardwood butt, iron where it counts. Cast at the light, and hold on.',
    out: (dir) => `Out ${dir}, past the last islands. Go after dark.`, gone: 'Gone down. No light out there.',
    feastSay: 'Lay the tables. All of them. Send the boats round: every harbour eats tonight.',
    before: ['Nets torn clean through. Third time this month.', 'We do not fish after sundown now. Not with that light out there.', 'Something took the whole stern off my cousin\'s boat.'],
    after: ['Nets came up whole. Whole! That is your doing, Captain.', 'The boats are out past dark again.', 'We ate like lords. My children still talk of it.'],
    make: () => { const m = new THREE.Mesh(buildAngler(), mats.props); m.scale.setScalar(SIZE); return m; },
    roam(L, { dt, S, lx, lz, d }) {
      if (d >= this.see) { L.show = null; return false; }
      if (!L.show && (L.nextShow -= dt) <= 0) { L.show = { kind: Math.floor(Math.random() * PARTS.length), t: 0 }; L.nextShow = 12 + Math.random() * 14; }
      if (!L.show) return false;
      const P = PARTS[L.show.kind]; if (!L.show.hold) L.show.t += dt;
      const k = Math.sin(Math.min(1, L.show.t / P.len) * Math.PI), hd = Math.atan2(S.x - lx, -(S.z - lz)) + 1.35;
      place(L, lx - Math.sin(hd) * LURE[0] * SIZE, lz + Math.cos(hd) * LURE[0] * SIZE, hd, -20 + (P.y + 20) * k, P.pitch);
      if (L.show.t >= P.len) { L.show = null; return false; }
      return true;
    },
    fight(L, { S, h, F, k }) {   // more of it as the line comes in, off the starboard side
      const hard = F && F.phase === 'pull' ? 2.6 : 1, f = L.fight, rx = Math.cos(h), rz = Math.sin(h);
      place(L, S.x + rx * 30 + Math.sin(f * 0.7 * hard) * 5, S.z + rz * 30 + Math.cos(f * 0.9 * hard) * 5, h - Math.PI / 2 + Math.sin(f * 0.6 * hard) * 0.5, -8.4 + 6.2 * k + Math.sin(f * 2.3 * hard) * 1.3, Math.sin(f * 1.7 * hard) * 0.18 + k * 0.16);
      const p = lurePoint(L.obj); return { x: p[0], z: p[2] };
    },
    tow(L, { S, h, t }) { const fx = Math.sin(h), fz = -Math.cos(h); place(L, S.x - fx * 9 - fz * 15, S.z - fz * 9 + fx * 15, h, -5.6 + Math.sin(t * 1.3) * 0.3, 0.02); },
    beach: { y: -3.4, roll: 0.55 },
    trophy(B, y) { B.box(-4.2, y, 9, 0.22, 3.6, 0.22, '#5a3a22', TILE.bark); B.box(-3.6, y + 3.4, 9, 1.4, 0.16, 0.16, '#8a6054', TILE.bark); B.blob(-3.0, y + 2.7, 9, 0.45, 0.58, 0.45, '#ffd860', TILE.glow, 0.12, 5); },
  },
  kraken: {
    at: '-7,12', lair: LAIRS.kraken, near: 700, see: 360, reach: 18,
    fish: { id: 'kraken', name: 'the arms', diff: 0.9, dark: true }, game: armsFight, when: () => true,
    gear: { bench: 'grapnel', icon: 'grapnel', title: 'THE KRAKEN GRAPNEL', name: 'The kraken grapnel', line: 'Iron that bites and will not part', recipe: { iron: 4, coir: 4, pitch: 2 }, fee: 200 },
    head: 'SOMETHING UNDER THE BOATS', hail: 'A diver with rope burns on both arms wants a word.', prompt: '[E] Drop the grapnel', mark: 'Black water',
    heard: (dir) => `Out ${dir} the water goes dark and something feels along your keel. Two boats lost. We found one oar.`,
    smith: 'Arms like that want iron that bites. Bring me the makings of a grapnel.',
    made: 'There. Four barbs and a chain it cannot part. Drop it where the arms stand up.',
    out: (dir) => `Out ${dir}, far past the last isles. Day or night, it does not care.`, gone: 'It has gone down. Flat water out there.',
    feastSay: 'Light the fires. It will take every pot we own, and our neighbours\' pots too.',
    before: ['Something plucked the steering oar out of my hands. On a flat sea.', 'The pearl boats stay in. Ask them why and they look at the water.', 'My nets come up in knots no hand could tie.'],
    after: ['The divers are down again. Singing as they go.', 'Best thing I ever ate, and I ate it three days running.', 'Not one knot in my nets since.'],
    make: makeKraken,
    roam(L, { t, S, lx, lz, d }) {   // its arms stand about on the water; now and then they rear
      if (d >= this.see) return false;
      const c = (t % 22) / 22, up = c < 0.45 ? Math.sin(c / 0.45 * Math.PI) : 0;
      place(L, lx, lz, Math.atan2(S.x - lx, -(S.z - lz)), 0, 0);
      L.obj.userData.move(t, 0.15 + up * 0.5, 0.75 + 0.25 * up, 0, sea(t)); return true;
    },
    fight(L, { S, h, t, F, k }) {
      const rx = Math.cos(h), rz = Math.sin(h), x = S.x + rx * 26 + Math.sin(L.fight * 0.7) * 3, z = S.z + rz * 26 + Math.cos(L.fight * 0.9) * 3;
      place(L, x, z, h - Math.PI / 2, Math.sin(L.fight * 2) * 0.4, 0);
      L.obj.userData.move(t, F && F.arms && F.arms.length > 1 ? 1 : 0.7, 0.8 + 0.2 * k, 0, sea(t)); return { x: x - rx * 6, z: z - rz * 6 };
    },
    tow(L, { S, h, t }) { place(L, S.x - Math.sin(h) * 30, S.z + Math.cos(h) * 30, h, Math.sin(t * 1.3) * 0.2, 0); L.obj.userData.move(t * 0.2, 0, 1, 1); },
    beach: { y: 0.4, roll: 0 },
    trophy(B, y) { TROPHY.kraken(B, -4.6, y, 9); },
  },
  shark: {
    at: '10,8', lair: LAIRS.shark, near: 700, see: 360,
    fish: { id: 'greatshark', name: 'the fin', diff: 0.9 }, game: harpoonFight, when: day,
    gear: { bench: 'harpoon', icon: 'harpoon', title: 'THE BARREL HARPOON', name: 'The barrel harpoon', line: 'A harpoon, and casks to tire it', recipe: { hardwood: 3, iron: 3, coir: 2 }, fee: 180 },
    head: 'A FIN OFF THE CAYS', hail: 'An old woman patching half a boat wants a word.', prompt: '[E] Take up the harpoon', mark: 'A tall fin',
    heard: (dir) => `A fin as tall as our mill door, out ${dir}. It comes in the sunshine, Captain. It likes to be seen.`,
    smith: 'A hook will not do for that. I can make a harpoon with barrels to tire it.',
    made: 'Hardwood shaft, iron head, casks on the line. Throw ahead of the fin.',
    out: (dir) => `Out ${dir}, on the open water. It hunts by daylight.`, gone: 'Gone deep. No fin out there.',
    feastSay: 'Roll out the casks! There is enough here to feed the whole of the Cays.',
    before: ['Half my catch gone, and half the boat with it.', 'The children are kept out of the water, shallows and all.', 'I saw its fin go by. I took it for a sail.'],
    after: ['The children are swimming off the quay again.', 'Smoked, salted, stewed. We will be eating it till the rains.', 'We fish the far banks now. Full boats.'],
    make: makeShark,
    roam(L, { dt, t, S, lx, lz, d }) {   // only its fin and the tip of its tail; near, it goes round the ship instead
      if (d >= this.see) return false;
      const close = Math.hypot(lx - S.x, lz - S.z) < 90, cx = close ? S.x : lx, cz = close ? S.z : lz;
      L.r = (L.r ?? 34) + ((L.hunting ? 8 : close ? 24 : 34) - (L.r ?? 34)) * Math.min(1, dt * 0.7); const R = L.r;
      L.a = (L.a || 0) + dt * (close ? 0.55 : 0.32);
      place(L, cx + Math.cos(L.a) * R, cz + Math.sin(L.a) * R, L.a + Math.PI, -4.8 + Math.sin(t * 0.9) * 0.3, 0);
      L.obj.userData.move(t, 0.2); return true;
    },
    fight(L, { S, h, t, F }) {   // where the dial has the fin, the sea has it
      const a = (F ? F.th : 0) + h, R = F ? Math.max(9, F.r * 0.95) : 26, charge = F && F.phase === 'charge', x = S.x + Math.cos(a) * R, z = S.z + Math.sin(a) * R;
      place(L, x, z, charge ? a - Math.PI / 2 : a + (F && F.dir < 0 ? 0 : Math.PI), charge ? -3.6 : -4.6 + Math.sin(L.fight * 3) * 0.4, charge ? 0.08 : 0);
      L.obj.userData.move(t, charge ? 1 : 0.6); return { x, z };
    },
    tow(L, { S, h, t }) { place(L, S.x - Math.sin(h) * 26, S.z + Math.cos(h) * 26, h, -1.6 + Math.sin(t * 1.3) * 0.3, 0, 1.3); L.obj.userData.move(t * 0.15, 0); },
    beach: { y: -0.6, roll: 1.35 },
    trophy(B, y) { TROPHY.shark(B, -4.6, y, 9); },
  },
  crab: {
    at: '0,-15', lair: LAIRS.crab, near: 700, see: 620, solid: 15,
    fish: { id: 'greatcrab', name: 'the isle', diff: 0.9 }, game: potFight, when: () => true,
    gear: { bench: 'pot', icon: 'pot', title: 'THE GREAT POT', name: 'The great pot', line: 'A pot it can walk into', recipe: { timber: 4, iron: 4, coir: 3 }, fee: 160 },
    head: 'AN ISLE THAT WALKS', hail: 'A pot setter with a flattened pot wants a word.', prompt: '[E] Lower the pot', mark: 'A walking isle',
    heard: (dir) => `A little isle out ${dir} that is on no chart. I tied up to it once. It walked off with my anchor.`,
    smith: 'Then you want a pot, Captain. A very large one. Bring me the makings.',
    made: 'Iron hoops and new rope. Lower it beside the thing and let it walk in.',
    out: (dir) => `Out ${dir}, sitting there like any other rock.`, gone: 'No isle out there now.',
    feastSay: 'Find me the biggest kettle in the Crown. Then find me four more.',
    before: ['Every pot I set comes up flat. Flat!', 'The cutters will not anchor out there. Anything like a rock, they run from.', 'My brother lit a fire on an isle out there. The isle objected.'],
    after: ['Pots come up full. Small ones, the right size.', 'The shell is going on the net shed. It is the whole roof.', 'Crab for breakfast, crab for supper. Nobody complains yet.'],
    make: makeCrab,
    roam(L, { t, S, lx, lz, d }) {   // a low green isle; now and then it shifts, and its legs show
      if (d >= this.see) return false;
      const c = (t % 19) / 19, up = c < 0.2 ? Math.sin(c / 0.2 * Math.PI) : 0;
      if (L.hd === undefined) L.hd = 1.2;
      if (up > 0.1) L.hd += 0.002;
      place(L, lx, lz, L.hd, -1.3 + up * 3, 0);
      L.obj.userData.move(t, up * 0.6); return true;
    },
    fight(L, { S, h, t, F, k }) {   // hauled up beside her, higher with every heave
      const rx = Math.cos(h), rz = Math.sin(h), x = S.x + rx * 24, z = S.z + rz * 24 + Math.sin(L.fight * 1.4) * 1.5;
      place(L, x, z, h - Math.PI / 2, -4.5 + 5.5 * k + Math.sin(L.fight * 3) * 0.3, 0, Math.sin(L.fight * 2.2) * 0.08);
      L.obj.userData.move(t, F && F.claw === 'out' ? 1 : 0.45); return { x: x - rx * 9, z: z - rz * 9 };
    },
    tow(L, { S, h, t }) { place(L, S.x - Math.sin(h) * 26, S.z + Math.cos(h) * 26, h, 1.2 + Math.sin(t * 1.3) * 0.3, 0, Math.PI); L.obj.userData.move(t * 0.3, 0.1); },   // on its back, legs to the sky
    beach: { y: 0.4, roll: 0.25 },
    trophy(B, y) { TROPHY.crab(B, -4.6, y, 9); },
  },
};
export const BEAST_IDS = Object.keys(BEASTS);

// ------------------------------------------------------------ state
const Q = (id) => state.story[id] || (state.story[id] = { stage: 0, store: {}, day: 0 });
const now = () => (state.dayN || 0) + state.time;
/** gone down after a lost fight: nothing on the water, no cast, no strike until the days have passed (the gear is kept) */
const down = (id) => now() < (Q(id).retry || 0);
const home = (id) => G.world && G.world.desc(...BEASTS[id].at.split(',').map(Number));
const need = (id, k) => Math.max(0, BEASTS[id].gear.recipe[k] - (Q(id).store[k] || 0));
const complete = (id) => Object.entries(BEASTS[id].gear.recipe).every(([k, n]) => (Q(id).store[k] || 0) + (cargo()[k] || 0) >= n);
/** can the captain sail that far yet? (the chapter fog) */
const reach = (B) => gateRadius(state, true) >= storyR(Math.hypot(B.lair.x, B.lair.z)) + 40;
const atHarbour = (d) => d && BEAST_IDS.find((id) => BEASTS[id].at === d.id);

// ------------------------------------------------------------ the harbour: the tavern's talk and the shipwright's work
export function leviathanRows(d, tab) {
  const id = atHarbour(d); if (!id) return '';
  const B = BEASTS[id], q = Q(id), dir = bearingName(B.lair.x - d.x, B.lair.z - d.z);
  if (tab === 'tavern') {
    if (q.stage === 0 && reach(B)) return `<div class="sec">${B.head}</div><div class="qrow letter"><div><b>${pxi('talk')} ${B.hail}</b></div><button data-lev="hear">Listen</button></div>`;
    if (q.stage === 2 && down(id)) return `<div class="sec">${B.head}</div><small>"${B.gone} Give it ${Math.ceil(q.retry - now()) > 1 ? 'two days' : 'another day'}."</small>`;
    if (q.stage === 1 || q.stage === 2) return `<div class="sec">${B.head}</div><small>"${B.out(dir)}"</small>`;
    return '';
  }
  if (tab !== 'wright' || q.stage !== 1) return '';
  const g = B.gear;
  const list = Object.keys(g.recipe).map((k) => `${q.store[k] || 0}/${g.recipe[k]} ${GOODS[k].name.toLowerCase()}`).join(' · ');
  const toLeave = Object.keys(g.recipe).some((k) => need(id, k) && cargo()[k]);
  return `<div class="sec">${g.title}</div><div class="qrow"><div><b>${pxi(g.icon)} ${g.line}</b><br><small>${list} · ${g.fee} g</small></div><button data-lev="leave" ${toLeave ? '' : 'disabled'}>Leave</button></div>`
    + `<div class="qrow"><div><b>${pxi('paint')} At the bench</b></div><button data-lev="build" ${complete(id) && state.gold >= g.fee ? '' : 'disabled'}>Build</button></div>`;
}
export function leviathanBind(pane, d, redraw) {
  const id = atHarbour(d); if (!id) return;
  const B = BEASTS[id], g = B.gear, q = Q(id), on = (act, fn) => { const b = pane.querySelector(`[data-lev="${act}"]`); if (b) b.addEventListener('click', () => { fn(); redraw(); }); };
  on('hear', () => {
    q.stage = 1;
    state.rumoured[id] = { name: B.mark, x: B.lair.x - 40, z: B.lair.z + 50, source: d.name, found: false };
    G.audio.play('chapter');
    voice('fisher', B.heard(bearingName(B.lair.x - d.x, B.lair.z - d.z)));
    setTimeout(() => voice('The shipwright', B.smith), 5200);
  });
  on('leave', () => {
    const C = cargo();
    for (const k of Object.keys(g.recipe)) { const n = Math.min(C[k] || 0, need(id, k)); if (n) { q.store[k] = (q.store[k] || 0) + n; C[k] -= n; if (C[k] <= 0) delete C[k]; } }
    G.audio.play('buy');
  });
  on('build', () => {
    if (!complete(id) || state.gold < g.fee) return;
    openBench(g.bench, 0, () => {
      const C = cargo();
      for (const k of Object.keys(g.recipe)) { const n = need(id, k); if (n) { C[k] -= n; if (C[k] <= 0) delete C[k]; } }
      q.store = {}; state.gold -= g.fee; q.stage = 2; G.audio.play('treasure'); chip(g.icon, g.name);
      voice('The shipwright', B.made);
      redraw();
    });
  });
}
/** the tavern talk of the water round about (systems/quaytalk.js) */
export function leviathanTalk(d) {
  for (const id of BEAST_IDS) {
    const B = BEASTS[id], b = home(id); if (!b || d.id === B.at || Math.hypot(d.x - b.x, d.z - b.z) > B.near) continue;
    const q = Q(id), told = q.told || (q.told = {}), after = q.stage === 4;
    if (told[d.id] === (after ? 2 : 1)) continue;
    told[d.id] = after ? 2 : 1;
    const L = after ? B.after : B.before;
    return { speaker: 'fisher', text: L[Math.abs(d.seed || 0) % L.length] };
  }
  return null;
}
/** the water round a harbour fishes better once its leviathan is gone */
export function leviathanWait(p) {
  return BEAST_IDS.some((id) => { if (Q(id).stage !== 4) return false; const b = home(id); return b && Math.hypot(p.x - b.x, p.z - b.z) < BEASTS[id].near + 200; }) ? 0.7 : 1;
}

// ------------------------------------------------------------ on the water
const live = {};   // id -> what is on screen for it
const L_ = (id) => live[id] || (live[id] = { obj: null, feast: null, feastOn: null, show: null, nextShow: 8, hitAt: -99, dark: 0, fight: 0 });
let glow = null;
function body(id) {
  const L = L_(id);
  if (!L.obj) { L.obj = BEASTS[id].make(); L.obj.visible = false; L.obj.traverse((o) => { o.frustumCulled = false; }); L.obj.rotation.order = 'YZX'; scene.add(L.obj); }
  return L.obj;
}
/** put it at (x, z), heading h (sailing heading), its middle at y, nose up by pitch, rolled by roll */
function place(L, x, z, h, y, pitch = 0, roll = 0) { L.obj.visible = true; L.obj.position.set(x, y, z); L.obj.rotation.set(roll, Math.PI / 2 - h, pitch); }
const onLine = (id) => !!(G.fishing && G.fishing.bossRun && G.fishing.fish && G.fishing.fish.id === BEASTS[id].fish.id);

export function leviathanTick(dt, t) {
  if (!G.ship || !G.world) return;
  if (!glow) glow = makeGlow();
  for (const id of BEAST_IDS) tickOne(id, dt, t);
}
function tickOne(id, dt, t) {
  const B = BEASTS[id], q = Q(id), S = G.ship.pos, h = G.ship.heading, L = L_(id);
  L.dark = Math.max(0, L.dark - dt);
  feastTick(id, q, L);
  if (q.stage >= 3) {
    if (id === 'angler') glow.visible = false;
    if (q.stage === 3) {   // in tow until she is in its harbour
      const b = home(id); if (!b) return;
      body(id); B.tow(L, { S, h, t });
      if (Math.hypot(S.x - b.x, S.z - b.z) < 120) arrive(id, q, b);
    } else if (L.obj && !(L.feast && L.feast.visible && L.feastOn)) L.obj.visible = false;
    return;
  }
  const lx = B.lair.x + Math.sin(t * 0.05) * (B.solid ? 4 : 26), lz = B.lair.z + Math.cos(t * 0.037) * (B.solid ? 4 : 22), d = Math.hypot(lx - S.x, lz - S.z);
  L.c = [lx, lz];
  const fishing = onLine(id), here = B.when() && !down(id);
  let up = false;
  if (fishing) {
    L.fight += dt; body(id);
    const F = G.fishing.fight;
    G.fishing.pos = B.fight(L, { S, h, t, F, k: F ? F.meter : 0 }); up = true;
  } else if (here && d < B.see + 40 && !rt.gateOnly) { body(id); up = B.roam(L, { dt, t, S, lx, lz, d }); }
  if (!up && L.obj) L.obj.visible = false;
  if (id === 'angler') lightTick(B, q, L, { t, S, lx, lz, d, up, fishing });
  else if (up && d < 200 && !q.saw) { q.saw = 1; mara(id + '_sight'); }
  if (!fishing && up && B.solid && d < B.solid && !rt.boat) {   // an isle that walks is still something to run into
    const k = B.solid / Math.max(1, d); S.x = lx + (S.x - lx) * k; S.z = lz + (S.z - lz) * k;
  }
  // without its gear, close to, it answers
  L.hunting = !fishing && q.stage < 2 && here && !L.dark && d < STRIKE_R && !rt.boat;
  if (L.hunting && t - L.hitAt > STRIKE_EVERY && (d <= (B.reach || 0) + BITE || (up && d < 80 && gapTo(L.obj, S) <= BITE))) {
    L.hitAt = t; L.dark = STRIKE_DARK; rt.shake = Math.max(rt.shake || 0, 0.6); G.audio.play('thunder'); mara(id + '_strike');
    hurtPlayer(20, { beast: true });
    if (B.strikePart !== undefined) L.show = { kind: B.strikePart, t: 0 };
  }
}
// the light: at night, seen from far off; far ones are drawn nearer and smaller, on the same bearing
function lightTick(B, q, L, { t, S, lx, lz, d, up, fishing }) {
  const lit = night() && d < SEE_R && !L.dark && !rt.gateOnly && (!down('angler') || fishing);
  glow.visible = lit;
  if (!lit) return;
  let gx = lx, gy = 2.6 + Math.sin(t * 1.1) * 0.5, gz = lz, s = 6;
  if (up) { const p = lurePoint(L.obj); if (p[1] > 0.6) [gx, gy, gz] = p; }
  if (d > GLOW_D) { const k = GLOW_D / d; gx = S.x + (gx - S.x) * k; gz = S.z + (gz - S.z) * k; gy = 2.2; s = Math.max(2.6, 6 * k * 1.6); }
  glow.position.set(gx, gy, gz); glow.scale.setScalar(s * (1 + Math.sin(t * 2.6) * 0.08));
  if (d < GLOW_D && q.stage < 3 && !q.saw) { q.saw = 1; mara('angler_light'); }
}
/** interact.js: with its gear, close to it, at its hour */
export function leviathanInteract() {
  if (rt.boat || !G.ship || (G.fishing && (G.fishing.active || G.fishing.pending))) return null;
  for (const id of BEAST_IDS) {
    const B = BEASTS[id];
    if (Q(id).stage !== 2 || !B.when() || down(id) || L_(id).dark || Math.hypot(B.lair.x - G.ship.pos.x, B.lair.z - G.ship.pos.z) > CAST_R + 30) continue;
    return { kind: 'leviathan', key: 'leviathan:' + id, id, prompt: B.prompt };
  }
  return null;
}
export function leviathanCast(id) {
  const B = BEASTS[id], L = L_(id);
  L.fight = 0; L.show = null; G.audio.play('cast');
  Q(id).retry = now() + WAIT_DAYS;   // set as the line goes out, so leaving mid-fight is losing it too
  G.fishing.boss(B.fish, B.game, {
    done: (won) => {
      if (won) { const q = Q(id); q.stage = 3; delete q.retry; if (state.rumoured[id]) state.rumoured[id].found = true; G.audio.play('success'); mara(id + '_land'); }
      else { if (L.obj) L.obj.visible = false; G.audio.play('fail'); mara(id + '_lost'); }
    },
  });
}
function arrive(id, q, b) {
  const B = BEASTS[id];
  q.stage = 4; q.day = state.dayN || 0; q.told = {};
  state.gold += PAY; chip('coin', `+${PAY}`);
  repOf(state, B.at).deliveries += 3;
  const ob = oldPos(b), cx = Math.round(ob.x / 110), cz = Math.round(ob.z / 110), n = Math.ceil(B.near / 110) + 1;
  for (let i = -n; i <= n; i++) for (let j = -n; j <= n; j++) { const o = G.world.desc(cx + i, cz + j); if (o && o.type === 'harbour' && o.id !== B.at && !o.fogHaven && oldDist(o, b) < B.near) repOf(state, o.id).deliveries += 2; }
  G.audio.play('treasure');
  voice('harbourmaster', B.feastSay);
  setTimeout(() => mara(id + '_feast'), 6000);
}
/** the feast at its harbour, for some days: the thing drawn up by the shore, long tables, fires and flags. Afterwards its trophy stays */
function feastTick(id, q, L) {
  const B = BEASTS[id];
  if (q.stage !== 4) { if (L.feast) L.feast.visible = false; return; }
  const b = home(id);
  if (!b || Math.hypot(b.x - G.ship.pos.x, b.z - G.ship.pos.z) > 420) { if (L.feast) L.feast.visible = false; return; }
  const on = (state.dayN || 0) - q.day < FEAST_DAYS;
  if (!L.feast || L.feastOn !== on) { if (L.feast) { scene.remove(L.feast); L.feast.geometry.dispose(); } L.feast = buildFeast(B, b, on); L.feastOn = on; scene.add(L.feast); }
  L.feast.visible = true;
  body(id);
  if (!on) { L.obj.visible = false; return; }
  const th = b.dockTh, c = Math.cos(th), s = Math.sin(th);
  if (B.beach.z !== undefined) {   // on its side off the shore to the right of the pier, part of it out of the water
    const { x, z } = B.beach;
    place(L, b.x - z * c + x * s, b.z - z * s - x * c, th - Math.PI / 2 + 1.57, B.beach.y, 0, B.beach.roll);
  } else {   // off the far shore from the pier
    const back = th + Math.PI, r = shoreR(b, back) + 9;
    place(L, b.x + Math.cos(back) * r, b.z + Math.sin(back) * r, th - Math.PI / 2 + 1.57, B.beach.y, 0, B.beach.roll);
  }
  if (L.obj.userData.move) L.obj.userData.move(0, 0, 1, 1);   // the kraken lies dead on the water
}
function buildFeast(beast, d, on) {
  const B = new Builder(), turn = Math.PI / 2 - d.dockTh, y = 0.9;
  B.push(0, 0, 0, turn);
  B.push(0, 0, beast.beach.z !== undefined ? 0 : shoreR(d, d.dockTh) - 9);   // down by the water at the pier's foot (a harbour with spots of its own takes them there)
  if (on) {
    for (const [x, z] of [[-12, 4], [-5, 5.5], [8, 4.5], [13.5, 1.5]]) {   // long tables with what there is to eat, and benches
      B.box(x, y + 0.55, z, 3.4, 0.14, 1.1, '#a8743c', TILE.planks); for (const sx of [-1.4, 1.4]) B.box(x + sx, y, z, 0.18, 0.55, 0.8, '#6a4424', TILE.bark);
      for (const sz of [-0.85, 0.85]) B.box(x, y + 0.25, z + sz, 3.2, 0.12, 0.34, '#8a5a30', TILE.planks);
      for (let i = 0; i < 4; i++) { B.cyl(x - 1.2 + i * 0.8, y + 0.69, z, 0.3, 0.22, 0.1, 7, '#e8dcc0'); B.blob(x - 1.2 + i * 0.8, y + 0.9, z, 0.24, 0.16, 0.18, i % 2 ? '#c8804a' : '#d8b068', TILE.white, 0.3, i + Math.round(x)); }
    }
    for (const [x, z] of [[-8.5, 2], [11, 6.5]]) { for (let i = 0; i < 5; i++) B.box(x + Math.cos(i * 1.26) * 0.55, y, z + Math.sin(i * 1.26) * 0.55, 0.35, 0.25, 0.35, '#7a7268', TILE.stone); for (let i = 0; i < 3; i++) B.cyl(x + (i - 1) * 0.2, y + 0.1, z, 0.28 - i * 0.04, 0.02, 0.8 + (i % 2) * 0.35, 5, ['#ff8a30', '#ffc040', '#ffd860'][i], TILE.glow); }
    for (const x of [-15, -6, 6, 15]) { B.box(x, y, 7.5, 0.16, 3.4, 0.16, '#5a3a22', TILE.bark); B.box(x, y + 3.4, 7.5, 0.42, 0.5, 0.42, '#ffd070', TILE.glow); }
    for (const [x0, x1] of [[-15, -6], [6, 15]]) for (let i = 1; i < 10; i++) { const x = x0 + (x1 - x0) * i / 10; B.box(x, y + 3.0 - Math.sin(i / 10 * Math.PI) * 0.6, 7.5, 0.5, 0.45, 0.06, ['#c8503a', '#e0b040', '#4a78a8'][i % 3], TILE.sail); }
  }
  beast.trophy(B, y);   // by the pier, for good
  B.pop(); B.pop();
  const m = new THREE.Mesh(B.geometry(), mats.props); m.position.set(d.x, 0, d.z); return m;
}
/** tests: window.__game.leviathan.stage('kraken', 2), .lair('kraken'), .cast('kraken'), .obj('kraken'); __game.angler keeps its old calls */
export const leviathanDebug = {
  stage: (id, n) => { const q = Q(id); q.stage = n; delete q.retry; if (n === 4) q.day = state.dayN || 0; return q; },
  lair: (id) => BEASTS[id].lair, home: (id) => home(id), q: (id) => Q(id), cast: (id) => leviathanCast(id), obj: (id) => L_(id).obj, at: (id) => L_(id).c,
};
export const anglerDebug = { stage: (n) => leviathanDebug.stage('angler', n), lair: BEASTS.angler.lair, get q() { return Q('angler'); }, cast: () => leviathanCast('angler'), get mesh() { return L_('angler').obj; }, get glow() { return glow; }, surface: (k) => { L_('angler').show = { kind: k, t: PARTS[k].len / 2, hold: true }; } };
