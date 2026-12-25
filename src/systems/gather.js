// What is gathered ashore for the Gull's parts (owner, 2026-12-24: "cutting down a tree or shearing sheep or similar things to gain
// resources"): wool off the flocks on the green isles, timber from the jungle isles, hardwood from the marked trees far out, iron out of
// the rocky and burnt isles, pitch from the mangroves. Lie off the shore and press E; it takes a moment and a free place in the hold, and
// the isle needs some days before it gives again. The things themselves stand on the island (built here only while you are near: nothing
// in world.js moves). State: state.story.gathered = { 'isle:good': dayN }.
import * as THREE from 'three';
import { state } from '../core/state.js';
import { rt, G } from '../core/runtime.js';
import { scene } from '../core/engine.js';
import { mats } from '../psx.js';
import { Builder } from '../builder.js';
import { TILE } from '../textures.js';
import { terrainHeight, shoreR } from '../world.js';
import { mulberry32, hash2 } from '../util.js';
import { chip, nope } from '../ui/tell.js';
import { GOODS, cargo, carried, room, DECK } from './trade.js';
import { UPGRADES } from '../upgrades.js';
import { recipe, have } from './yard.js';

// days before an isle gives again, how much it gives, how long it takes, and what the work sounds like
const KIND = {
  wool:     { regrow: 9, n: 2, need: 2.4, prompt: '[E] Shear the flock', label: 'Shearing...', sound: 'oar', every: 0.6 },
  timber:   { regrow: 9, n: 2, need: 3.2, prompt: '[E] Fell a tree', label: 'Felling...', sound: 'dig', every: 1 },
  hardwood: { regrow: 18, n: 2, need: 4.2, prompt: '[E] Fell the marked tree', label: 'Felling...', sound: 'dig', every: 1 },
  iron:     { regrow: 12, n: 2, need: 3.4, prompt: '[E] Break out the ore', label: 'Breaking ore...', sound: 'stone', every: 0.8 },
  pitch:    { regrow: 6, n: 2, need: 2.6, prompt: '[E] Tap the mangroves', label: 'Tapping...', sound: 'catch', every: 1.2 },
};
// (owner, 2026-12-25: "make gathering scarcer": the days are three times what they were, and beyond BARE_R about half the isles give nothing)
export const HARDWOOD_R = 600, BARE_R = 1200, REACH = 16, SEE = 220;
const TYPES = ['jungle', 'sandbar', 'rocky', 'volcano', 'mangrove'];

/** what this island has to give, by its kind and its seed */
export function sourcesAt(d) {
  if (d.lm || d.nm || d.blight || d.fogHaven || d.heskLight) return [];   // the hand-made places are left as they are
  const h = hash2(d.seed, 41, 3), far = Math.hypot(d.x, d.z), out = [];
  if (far > BARE_R && hash2(d.seed, 59, 7) & 1) return out;
  if (d.type === 'jungle') { out.push('timber'); if (h % 3 === 0) out.push('wool'); if (far > HARDWOOD_R && h % 2 === 0) out.push('hardwood'); }
  else if (d.type === 'sandbar') { if (h % 2 === 0 || far < 200) out.push('wool'); }   // the flock off Tama is always there
  else if (d.type === 'rocky' || d.type === 'volcano') out.push('iron');
  else if (d.type === 'mangrove') out.push('pitch');
  return out;
}
/** how much an isle gives. Until the first sails are built one flock gives all the wool they take (owner, 2026-12-25: the start is a tutorial and should go fast) */
export const gives = (k) => (k === 'wool' && !(state.upgrades.sails > 0) ? Math.max(KIND.wool.n, (recipe('sails') || {}).wool || 0) : KIND[k].n);
const taken = () => state.story.gathered || (state.story.gathered = {});
const ripe = (d, k) => { const t = taken()[d.id + ':' + k]; return t == null || state.dayN - t >= KIND[k].regrow; };
/** is the captain short of this for something still to be built? */
const wanted = (k) => UPGRADES.some((u) => { const r = recipe(u.id); if (!r || !r[k]) return false; const stored = Math.max(0, ...Object.values(state.story.yard?.store || {}).map((s) => s[k] || 0)); return have(k, '') + stored < r[k]; });

/** interact.js: the nearest isle with something ready, or null. `needed` puts it before the fruit */
export function gatherInteract() {
  const isl = G.world.nearest(G.ship.pos.x, G.ship.pos.z, REACH, TYPES);
  if (!isl) return null;
  const d = isl.desc, ready = sourcesAt(d).filter((k) => ripe(d, k));
  if (!ready.length) return null;
  const good = ready.find(wanted) || ready[0];
  return { kind: 'gather', key: 'gather:' + d.id + ':' + good, isl, good, needed: wanted(good), prompt: KIND[good].prompt };
}
export function gather(tg) {
  const d = tg.isl.desc, k = tg.good, K = KIND[k], free = room() + DECK - carried();
  if (free <= 0) { nope('crate'); return; }
  let next = 0;
  rt.dig = { key: tg.key, t: 0, label: K.label, need: K.need * (state.buffs.dig > 0 ? 0.7 : 1), tick: (g) => { if (g.t >= next) { next += K.every; G.audio.play(K.sound, { vol: 0.7 }); } }, done: () => {
    const n = Math.min(gives(k), room() + DECK - carried()); if (n <= 0) { nope('crate'); return; }
    cargo()[k] = (cargo()[k] || 0) + n; taken()[d.id + ':' + k] = state.dayN; state.stats.gathered = (state.stats.gathered || 0) + n;
    chip('m_' + k, `+${n} ${GOODS[k].one}`);
    G.autosave();
  } };
}

// ---- what stands on the island
function build(d, list) {
  const b = new Builder(), rng = mulberry32(hash2(d.seed, 43, 5)), flock = [];
  const at = (i, f) => { const th = (hash2(d.seed, 47, i) % 628) / 100 + i * 2.1, r = shoreR(d, th) * f, x = Math.cos(th) * r, z = Math.sin(th) * r; return [x, Math.max(0.1, terrainHeight(d, x, z)), z, th]; };
  list.forEach(([k, full], i) => {
    const [x, y, z, th] = at(i, k === 'pitch' ? 0.85 : 0.7);
    if (k === 'wool') {
      for (let j = 0; j < 3; j++) { const sx = x + (rng() - 0.5) * 5, sz = z + (rng() - 0.5) * 5, m = sheep(full); m.position.set(sx, Math.max(0.1, terrainHeight(d, sx, sz)), sz); m.rotation.y = rng() * 6.28; flock.push(m); }
    } else if (k === 'timber' || k === 'hardwood') {
      const hw = k === 'hardwood', bark = hw ? '#4a2a22' : '#7a5430', h = hw ? 6.5 : 4.6, w = hw ? 0.75 : 0.5;
      if (full) {
        b.cyl(x, y - 0.3, z, w, w * 0.6, h, 6, bark, TILE.bark);
        b.blob(x, y + h, z, 2.2, 1.5, 2.2, hw ? '#2f5a34' : '#4a8a3a', TILE.leaf, 0.35, i + 3); b.blob(x + 0.8, y + h + 1, z - 0.4, 1.4, 1, 1.4, hw ? '#3a6a3c' : '#5a9a42', TILE.leaf, 0.35, i + 9);
        if (hw) b.box(x, y + 1.3, z, w * 1.9, 0.35, w * 1.9, '#e8dcc0', TILE.bark);   // the pale blaze cut into its bark
      } else { b.cyl(x, y - 0.3, z, w, w * 0.85, 0.9, 6, bark, TILE.bark, true, '#d0a870'); b.push(x + 1.2, y + 0.1, z, th); b.box(0, 0, 0, 0.5, 0.35, 2.4, bark, TILE.bark); b.pop(); }
    } else if (k === 'iron') {
      b.blob(x, y + 0.2, z, 1.5, 1.1, 1.3, '#4a4240', TILE.stone, 0.4, i + 5); b.blob(x + 1.2, y, z + 0.6, 0.9, 0.7, 0.8, '#3a3634', TILE.stone, 0.4, i + 11);
      if (full) for (let j = 0; j < 6; j++) b.blob(x + (rng() - 0.5) * 2, y + 0.5 + rng() * 0.8, z + (rng() - 0.5) * 1.8, 0.24, 0.2, 0.24, '#c8743a', TILE.white, 0.3, j + 21);   // rust in the seams
    } else if (k === 'pitch') {
      for (let j = 0; j < 3; j++) { const px = x + (rng() - 0.5) * 3, pz = z + (rng() - 0.5) * 3; b.cyl(px, -0.6, pz, 0.28, 0.18, 2.8, 5, '#5a4030', TILE.bark); b.blob(px, 2.4, pz, 1.1, 0.7, 1.1, '#3a6a3a', TILE.leaf, 0.35, j + 31); if (full) b.box(px + 0.3, 0.6, pz, 0.4, 0.45, 0.4, '#6a4a28', TILE.planks); }
    }
  });
  const root = new THREE.Group();
  if (b.p.length) root.add(new THREE.Mesh(b.geometry(), mats.props));
  for (const m of flock) root.add(m);
  root.position.set(d.x, 0, d.z);
  return { root, flock };
}
let woolly = null, shorn = null;
function sheepGeo(full) {
  const b = new Builder();
  b.blob(0, 0.75, 0, full ? 0.62 : 0.42, full ? 0.55 : 0.36, full ? 0.85 : 0.68, full ? '#f4efe2' : '#d8c0a8', TILE.white, full ? 0.22 : 0.06, 4);
  b.box(0, 0.75, 0.75, 0.38, 0.42, 0.45, '#3a302c', TILE.white); b.box(-0.24, 1.08, 0.7, 0.14, 0.1, 0.18, '#3a302c'); b.box(0.24, 1.08, 0.7, 0.14, 0.1, 0.18, '#3a302c');
  for (const [lx, lz] of [[-0.25, -0.4], [0.25, -0.4], [-0.25, 0.4], [0.25, 0.4]]) b.box(lx, 0, lz, 0.14, 0.5, 0.14, '#3a302c', TILE.white);
  return b.geometry();
}
const sheep = (full) => new THREE.Mesh(full ? (woolly || (woolly = sheepGeo(true))) : (shorn || (shorn = sheepGeo(false))), mats.props);

const shown = new Map();   // isle id -> { sig, root, flock }
const drop = (id) => { const s = shown.get(id); if (!s) return; scene.remove(s.root); s.root.children.forEach((m) => { if (m.geometry !== woolly && m.geometry !== shorn) m.geometry.dispose(); }); shown.delete(id); };
/** main.js, each frame: the flocks, trees and ore of the isles near the ship; the sheep graze */
export function gatherTick(dt, t) {
  if (!G.world || !G.ship) return;
  const near = new Set();
  for (const isl of G.world.islands.values()) {
    const d = isl.desc;
    if (!TYPES.includes(d.type) || isl.gone || Math.hypot(d.x - G.ship.pos.x, d.z - G.ship.pos.z) > SEE) continue;
    const list = sourcesAt(d).map((k) => [k, ripe(d, k)]); if (!list.length) continue;
    near.add(d.id);
    const sig = list.join();
    if (shown.get(d.id)?.sig !== sig) { drop(d.id); const s = build(d, list); s.sig = sig; scene.add(s.root); shown.set(d.id, s); }
    shown.get(d.id).flock.forEach((m, i) => { m.rotation.x = Math.max(0, Math.sin(t * 0.7 + i * 2.3)) * 0.14; });   // head down to the grass
  }
  for (const id of shown.keys()) if (!near.has(id)) drop(id);
}
