// The crew's own life on deck (owner, 2026-12-04, world-life idea 10): the hands mend the sail, fish off the stern at dawn and dusk, sleep
// on deck on calm nights, argue when the crew is sullen, huddle or go below in a storm. They are little low-poly figures that walk, sit and
// lie on the Gull's deck whether or not the captain is watching. As few figures as there are hands (upgrade crew, hired hands, specialists).
// A sullen crew (voyage.js band) slumps, sits apart and walks slowly. At deep dread, rarely, one of them stands at the starboard rail,
// still, facing the water, while the others turn their backs on him. Nothing says who he is or why. Full game only.
// No saved state: everything here is looks, rebuilt each session. Nothing is said (Mara says nothing new).
import { PEOPLE_SEEN } from '../core/people.js';
import * as THREE from 'three';
import { Builder } from '../builder.js';
import { TILE } from '../textures.js';
import { mats } from '../psx.js';
import { state } from '../core/state.js';
import { rt, G } from '../core/runtime.js';
import { tod } from '../daynight.js';
import { band } from './voyage.js';
// Nobody is hired and nobody lives aboard any more (owner, 2026-12-24): there are no hands to show, so the deck stays empty until
// the owner says who should be on it. Put their ids back here and the figures return.
const handsAboard = () => [];

const DEMO = () => typeof window !== 'undefined' && window.__BUILD === 'demo';
export const LIFE = {
  MAX: 6,             // figures at most (upgrade hands 4 + hired 2 + specialists 2 would be 8: the deck is small)
  SCALE: 1.35,        // a hand is about 1.4 tall on a hull 8 long: it has to read from the game camera
  WRONG_AT: 0.78,     // dread from which the still figure may stand at the rail (stage 4, the bruised water)
  WRONG_EVERY: 70,    // s between rolls
  WRONG_P: 0.22,      // chance a roll starts an episode (a little more at night)
  WRONG_LEN: [55, 130],
  REPLAN: [28, 60],   // s between new rolls of who does what
};
const SHIRTS = ['#3a4a6a', '#a8402e', '#d8d0b8', '#4a6a3a', '#8a6a2a', '#5a4a7a'];
const SKIN = '#c89870', TROUSER = '#3a2e24';
const SLUMP = { glad: 0, steady: 0.05, quiet: 0.2, sullen: 0.42 };   // forward lean at rest
const PACE = { glad: 0.95, steady: 0.8, quiet: 0.55, sullen: 0.38 };   // u/s on deck

// ---- the deck (the Gull's SECTIONS in ship.js, thinned): height of the planks and half-beam by z
const DECK = [[3.0, 1.0, 0.95], [2.0, 0.95, 1.25], [0.5, 0.85, 1.4], [-1.0, 0.85, 1.3], [-2.2, 1.0, 0.95], [-3.2, 1.35, 0.45]];
function deckAt(z) { for (let i = 0; i < DECK.length - 1; i++) { const a = DECK[i], b = DECK[i + 1]; if (z <= a[0] && z >= b[0]) { const t = (a[0] - z) / (a[0] - b[0]); return a[1] + (b[1] - a[1]) * t; } } return z > 3 ? 1.0 : 1.35; }

// ---- the figure, in shared geometry (one per shirt and prop); lean at the hip, one working arm, legs that waddle
const GEO = {};
function geo(key, make) { return GEO[key] || (GEO[key] = make().geometry()); }
const legsGeo = () => geo('legs', () => { const b = new Builder(); b.box(-0.075, 0, 0, 0.12, 0.4, 0.14, TROUSER, TILE.white); b.box(0.075, 0, 0, 0.12, 0.4, 0.14, TROUSER, TILE.white); return b; });
const upperGeo = (i) => geo('up' + i, () => {   // pivot at the hip: torso, head, cap, the resting arm
  const s = SHIRTS[i % SHIRTS.length], b = new Builder();
  b.box(0, 0, 0, 0.34, 0.42, 0.2, s, TILE.white);
  b.box(-0.22, 0.06, 0, 0.1, 0.34, 0.12, s, TILE.white); b.box(-0.22, 0.0, 0, 0.08, 0.08, 0.1, SKIN, TILE.white);
  b.box(0, 0.42, 0.01, 0.2, 0.2, 0.2, SKIN, TILE.white);
  if (i % 3 === 0) b.box(0, 0.58, 0.01, 0.24, 0.1, 0.24, '#3a2a20', TILE.white);   // a cap
  else if (i % 3 === 1) b.box(0, 0.57, 0.02, 0.23, 0.08, 0.23, '#a8302a', TILE.white);   // a rag round the head
  else b.box(0, 0.58, 0.02, 0.22, 0.06, 0.22, '#d8c898', TILE.white);   // straw
  return b;
});
// the working arm hangs from the shoulder (local 0.22, 0.38 over the hip); variants carry the thing in the hand
const armGeo = (i, v) => geo('arm' + i + v, () => {
  const b = new Builder(); b.box(0, -0.34, 0, 0.1, 0.34, 0.12, SHIRTS[i % SHIRTS.length], TILE.white); b.box(0, -0.42, 0, 0.08, 0.1, 0.1, SKIN, TILE.white);
  if (v === 'rod') { b.push(0, -0.42, -0.04, 0, 1, 1, 1, -0.9, 0); b.box(0, 0, 0, 0.05, 0.05, 1.5, '#6b4a2e', TILE.planks); b.pop(); }   // a pole, up and out ahead of the hand
  if (v === 'cloth') { b.box(0, -0.52, -0.06, 0.36, 0.05, 0.3, '#e8dcb8', TILE.sail); b.box(0.12, -0.5, -0.1, 0.1, 0.06, 0.12, '#a8402e', TILE.white); }   // a patch of canvas, a rag of red
  return b;
});

// ---- places on deck: [x, z, facing]; facing is the yaw (0 bow, PI stern, PI/2 port, -PI/2 starboard)
const P = Math.PI;
// The Gull's deck (ship.js buildHull): the stern cabin's flat roof (y 1.83, x +-1, z 0.9 to 2.9) is the best stage; forward of it the deck has the
// mast (0,-0.3), two barrels (-0.7,0.4) (0.65,0.9), a crate (0.55,-1.8) and the coil and anchor in the bow.
const RAIL = [[0.96, -1.0, -P / 2], [-0.98, -1.2, P / 2], [0.88, 1.25, -P / 2], [-0.88, 2.3, P / 2], [0, -2.9, 0]];   // leaning on the rail, looking at the water
const SIT = [[1.0, -1.2, P / 2], [-0.88, 2.45, -P / 2], [-1.0, -1.5, -P / 2], [0.88, 2.2, P / 2], [0.3, -2.4, P], [-0.2, -2.6, 0]];   // slumped against the rail, as far apart as the deck allows
const MEND = [[-0.45, -1.0, -P / 2], [0.45, -1.0, P / 2]];   // sat by the mast, cloth in the lap
const FISH = [[0.5, 2.65, P], [-0.5, 2.65, P]];   // on the cabin roof, over the stern
const SLEEP = [[0.45, 2.6, P], [-0.45, 2.6, P], [0.8, -1.0, -P / 2]];   // lying (head to the bow, or across the deck)
const HUDDLE = [[0.2, 0.8, P], [-0.15, 0.8, P], [0.0, 0.5, P], [0.2, 0.25, P]];   // in the lee of the cabin's front wall
const ARGUE = [[-0.45, 1.7, -P / 2], [0.45, 1.7, P / 2]];   // face to face on the roof
const HATCH = [0, 0.92];   // down into the cabin
const WATCH = [0.0, 2.2, 0];   // at the helm, on the roof
const WRONG_SPOT = [0.95, -0.15, -P / 2];   // the starboard rail, midships, facing the water
const onRoof = (x, z) => Math.abs(x) < 0.97 && z > 0.97 && z < 2.9;
const surf = (x, z) => (onRoof(x, z) ? 1.83 : deckAt(z));

function mkFigure(i) {
  const root = new THREE.Group(); root.rotation.order = 'YXZ'; root.scale.setScalar(LIFE.SCALE);
  const legs = new THREE.Mesh(legsGeo(), mats.hull), upper = new THREE.Group(), body = new THREE.Mesh(upperGeo(i), mats.hull), arm = new THREE.Mesh(armGeo(i, 'plain'), mats.hull);
  upper.position.y = 0.4; arm.position.set(0.22, 0.38, 0); upper.add(body); upper.add(arm); root.add(legs); root.add(upper);
  return { i, root, legs, upper, arm, armV: 'plain', x: 0, z: 1.5, y: 0.9, ry: 0, lean: 0, sit: 0, lie: 0, below: 0, armA: 0, act: 'stand', tx: 0, tz: 1.5, tf: 0, ph: i * 1.7, walkPh: 0, walking: false, still: false, hold: 0 };
}

let group = null, figs = [], countKey = '', nextPlan = 0, nextCount = 0, anim = 0;
let envKey = -1, wrongT = 0, wrongRoll = LIFE.WRONG_EVERY, wrongIx = -1;
export const crewLifeDebug = { acts: () => figs.map((f) => f.act), wrong: () => wrongIx, count: () => figs.length, force: null };

const rnd = (a, b) => a + Math.random() * (b - a);
const pick = (arr) => arr[Math.floor(Math.random() * arr.length)];
function shuffled(n) { const a = []; for (let i = 0; i < n; i++) a.push(i); for (let i = n - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; }
export const crewCount = () => !PEOPLE_SEEN ? 0 : Math.min(LIFE.MAX, Math.min(4, (state.upgrades.crew || 0) * 2) + ((state.crew && state.crew.length) || 0) + handsAboard().length);

export function crewLifeInit(ship) {
  if (DEMO()) return;
  group = new THREE.Group(); group.name = 'crewlife'; ship.root.add(group);
}

function setAct(f, act, spot, v = 'plain') { f.act = act; f.tx = spot[0]; f.tz = spot[1]; f.tf = spot[2] == null ? f.ry : spot[2]; if (f.armV !== v) { f.armV = v; f.arm.geometry = armGeo(f.i, v); } }

/** who does what, from the hour, the weather, the crew's spirits and the sail; again every half minute or so, or when the day changes */
function plan(st) {
  const n = figs.length, order = shuffled(n), b = band(), day = tod.night < 0.4 && tod.twilight < 0.35;
  let wrongIx2 = wrongIx;
  const free = (k) => (wrongIx2 >= 0 && figs[k].i === wrongIx2);   // the still one is not planned
  const act = (k) => { const f = figs[order[k]]; return free(order[k]) ? null : f; };
  let slot = { rail: 0, sit: Math.floor(Math.random() * SIT.length), sleep: 0, huddle: 0, mend: 0, fish: 0 };
  for (let k = 0; k < n; k++) {
    const f = act(k); if (!f) continue;
    if (st.storm > 0.45) {   // a storm: huddled low, or gone below
      if ((st.storm > 0.8 && k % 2 === 0) || slot.huddle >= HUDDLE.length) setAct(f, 'below', [HATCH[0], HATCH[1], f.ry]);
      else setAct(f, 'huddle', HUDDLE[slot.huddle++ % HUDDLE.length]);
    } else if (st.night && st.calm) {   // calm night: all asleep on deck but one at the helm
      if (k === 0 && (n > 1 || Math.random() < 0.5)) setAct(f, 'watch', WATCH);
      else if (slot.sleep < SLEEP.length) setAct(f, 'sleep', SLEEP[slot.sleep++]);
      else setAct(f, 'sit', SIT[(slot.sit += 2) % SIT.length]);   // no room to lie: dozing sat up
    } else if (b === 'sullen' && n >= 2 && k < 2 && Math.random() < 0.5) setAct(f, 'argue', ARGUE[k]);
    else if (b === 'sullen' || (b === 'quiet' && Math.random() < 0.5)) setAct(f, 'sit', SIT[(slot.sit += 2) % SIT.length]);
    else if (b === 'quiet' && n >= 2 && k < 2 && Math.random() < 0.3) setAct(f, 'argue', ARGUE[k]);
    else if (st.torn && day && slot.mend < Math.min(2, Math.max(1, n >> 1))) setAct(f, 'mend', MEND[slot.mend++], 'cloth');
    else if (st.twi && st.calm && slot.fish < 2 && Math.random() < 0.7) setAct(f, 'fish', FISH[slot.fish++], 'rod');
    else if (day && !st.torn && slot.mend < 1 && Math.random() < 0.22) setAct(f, 'mend', MEND[slot.mend++], 'cloth');   // a seam always wants a stitch
    else if (Math.random() < 0.45) setAct(f, 'stand', RAIL[(slot.rail++ + k) % RAIL.length]);
    else setAct(f, 'stroll', [pick([-1, 1]) * rnd(0.25, 0.5), rnd(-2.2, 0.2), 0]);
  }
  nextPlan = anim + rnd(LIFE.REPLAN[0], LIFE.REPLAN[1]);
}

function wrongTick(dt, ok) {
  const n = figs.length;
  if (wrongIx >= 0) {
    wrongT -= dt;
    if (!ok || wrongT <= 0 || rt.dread < LIFE.WRONG_AT - 0.1 || wrongIx >= n) { wrongIx = -1; nextPlan = 0; }
    return;
  }
  if (!ok || n < 1 || rt.dread < LIFE.WRONG_AT) { wrongRoll = LIFE.WRONG_EVERY; return; }
  if ((wrongRoll -= dt * (crewLifeDebug.force ? 60 : 1)) > 0) return;   // (the test flag hurries the roll)
  wrongRoll = LIFE.WRONG_EVERY;
  if (Math.random() < LIFE.WRONG_P * (0.7 + 0.8 * tod.night) || crewLifeDebug.force) { wrongIx = Math.floor(Math.random() * n); wrongT = rnd(LIFE.WRONG_LEN[0], LIFE.WRONG_LEN[1]); nextPlan = 0; }
}

/** main.js, once a frame after crewTick */
export function crewLifeTick(dt, ship, storm) {
  if (!group || DEMO() || !(dt > 0)) return;
  dt = Math.min(dt, 0.1); anim += dt;
  if (anim >= nextCount) {   // the crew changes at harbours: look once a second
    nextCount = anim + 1;
    const n = crewCount(), key = n + '/' + handsAboard().join();
    if (key !== countKey) { countKey = key; for (const f of figs) group.remove(f.root); figs = []; for (let i = 0; i < n; i++) { const f = mkFigure(i); f.x = f.tx = (i % 2 ? -0.35 : 0.35); f.z = f.tz = -1.5 + 0.3 * i; group.add(f.root); figs.push(f); } nextPlan = 0; wrongIx = -1; }
  }
  group.visible = figs.length > 0;
  if (!figs.length) return;
  const eng = G.traffic && G.traffic.ships.some((x) => x.hostile && x.engaged), harbour = !!(rt.modal || rt.harbourIsl || rt.over || rt.introT >= 0);
  wrongTick(dt, !eng && !harbour);
  const st = { storm, night: tod.night > 0.75, twi: tod.twilight > 0.3, calm: storm < 0.35, torn: !!state.sailsTorn };
  const mk = (st.storm > 0.8 ? 3 : st.storm > 0.45 ? 2 : 0) + (st.night ? 4 : 0) + (st.twi ? 8 : 0) + (st.torn ? 16 : 0) + (st.calm ? 32 : 0) + band().charCodeAt(0) * 64;
  if (mk !== envKey) { envKey = mk; nextPlan = Math.min(nextPlan, anim + 1.5 + Math.random() * 4); }   // the day turns: they notice and shift
  if (anim >= nextPlan) plan(st);
  const b = band(), slump = SLUMP[b], pace = PACE[b], k = 1 - Math.exp(-dt * 3.5);
  const W = wrongIx >= 0 ? figs[wrongIx] : null;
  for (let q = 0; q < figs.length; q++) {
    const f = figs[q], isW = f === W;
    if (isW) { f.act = 'wrong'; f.tx = WRONG_SPOT[0]; f.tz = WRONG_SPOT[1]; f.tf = WRONG_SPOT[2]; }
    // walk to the spot, a sullen crew slowly and not straight
    let ax = f.tx, az = f.tz;
    if (onRoof(f.tx, f.tz) !== onRoof(f.x, f.z) && !f.viaDone) { ax = Math.max(-0.7, Math.min(0.7, f.tx)); az = 0.7; if (Math.hypot(ax - f.x, az - f.z) < 0.08) f.viaDone = true; }   // up and down by the cabin's front
    else if (onRoof(f.tx, f.tz) === onRoof(f.x, f.z)) f.viaDone = false;
    const dx = ax - f.x, dz = az - f.z, d = Math.hypot(dx, dz);
    f.walking = d > 0.06 || (ax !== f.tx || az !== f.tz);
    let want = f.tf;
    if (f.walking) { const s = Math.min(d, pace * dt * (f.act === 'below' ? 1.4 : 1)); f.x += dx / d * s; f.z += dz / d * s; want = Math.atan2(-dx, -dz); f.walkPh += dt * (3 + 6 * pace); }
    else if (!isW && W && f.act !== 'sleep' && f.act !== 'below') {   // turns their back on the one at the rail
      const vx = -Math.sin(want), vz = -Math.cos(want), wx = W.x - f.x, wz = W.z - f.z, wl = Math.hypot(wx, wz) || 1;
      if ((vx * wx + vz * wz) / wl > 0.35 && wl < 3.2) want += P;
    }
    if (f.act === 'argue' && !f.walking && Math.sin((anim + f.ph) * 0.21) > 0.9) want += 2.2;   // one turns half away, then back
    let dy = want - f.ry; dy = Math.atan2(Math.sin(dy), Math.cos(dy)); f.ry += dy * (1 - Math.exp(-dt * (f.walking ? 6 : 2.2)));
    // pose targets by what they do
    let lean = slump, sit = 0, lie = 0, below = 0, arm = 0.05, sway = 0.5, bob = 0;
    const a = f.walking && f.act !== 'wrong' ? 'walk' : f.act, t = anim + f.ph;
    if (a === 'walk') { bob = Math.abs(Math.sin(f.walkPh)) * 0.05; arm = Math.sin(f.walkPh) * 0.35; }
    else if (a === 'mend') { sit = 1; lean = 0.38; arm = 0.9 + Math.sin(t * 3.2) * 0.45; }
    else if (a === 'fish') { lean = slump * 0.5; arm = 0.9 + Math.sin(t * 0.9) * 0.05 + (Math.sin(t * 0.37) > 0.93 ? 0.35 : 0); }
    else if (a === 'sleep') { lie = 1; lean = 0; arm = 0; sway = 0; }
    else if (a === 'sit') { sit = 1; lean = 0.3 + slump; arm = 0.3; sway = 0.15; }
    else if (a === 'argue') { lean = 0.1 + slump * 0.3; arm = 0.9 + Math.sin(t * 7.3) * 0.5; bob = Math.max(0, Math.sin(t * 5.1)) * 0.03; }
    else if (a === 'huddle') { sit = 1; lean = 0.55; arm = 0.6; bob = Math.sin(t * 29) * 0.012; }
    else if (a === 'below') { below = f.walking ? 0 : 1; lean = 0.1; }
    else if (a === 'watch') { lean = slump * 0.5; arm = 0.35; }
    else if (a === 'wrong') { lean = 0.03; arm = 0; sway = 0; }
    else { arm = 0.15 + Math.sin(t * 0.8) * 0.1; lean = slump + (a === 'stand' ? 0.04 : 0); }
    if (b === 'glad' && a === 'stroll') bob += Math.abs(Math.sin(t * 2)) * 0.02;
    f.lean += (lean - f.lean) * k; f.sit += (sit - f.sit) * k; f.lie += (lie - f.lie) * k; f.below += (below - f.below) * Math.min(1, dt * 1.6); f.armA += (arm - f.armA) * k;
    // the transforms: root on the deck, hip lean, sat legs, lying, the working arm
    const r = f.root, br = a === 'sleep' ? Math.sin(t * 1.1) * 0.012 : 0;
    r.visible = f.below < 0.97;
    f.y += (surf(f.x, f.z) - f.y) * Math.min(1, dt * 9);
    r.position.set(f.x, f.y - 0.02 + bob + 0.12 * f.lie - 1.5 * f.below, f.z);
    r.rotation.set(f.lie * P / 2, f.ry, a === 'walk' ? Math.sin(f.walkPh * 0.5) * 0.06 : sway * Math.sin(t * 0.6) * 0.03);
    r.scale.set(LIFE.SCALE, LIFE.SCALE * (1 + br), LIFE.SCALE);
    f.legs.scale.y = 1 - 0.58 * f.sit; f.legs.rotation.z = a === 'walk' ? Math.sin(f.walkPh) * 0.16 : 0;
    f.upper.position.y = 0.4 * f.legs.scale.y; f.upper.rotation.x = -f.lean;
    f.arm.rotation.x = f.armA;
  }
}
