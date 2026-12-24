// How a named ship calls you (owner, 2026-12-24, "Build signal and bubble"). Far off she does something you can see and hear, in the world and
// nowhere else: the Patience waves a white sheet, the Red Widow puts one ball across your bow, the Toll runs up a checked flag and rings, the
// Quiet Hand's lanterns go out and come back, the floating market runs up its pennants. Close to, she speaks in a bubble (ui/hailbubble.js)
// and E answers her; to say no, sail on. Three do not take no for an answer (mustAnswer): the Red Widow once she is alongside, the Toll when you
// have crossed him before, the Quiet Hand always. The Patience never forces you.
import * as THREE from 'three';
import { Builder } from '../builder.js';
import { mats } from '../psx.js';
import { TILE } from '../textures.js';
import { state } from '../core/state.js';
import { rt, G } from '../core/runtime.js';
import { hailShip } from '../ui/shiptrade.js';

export const SIGNAL_AT = 150, SHOT_AT = 120, SPEAK_AT = 40;   // she signals from this far; the Widow's one shot; she speaks
const READ_T = 2.6, PATIENCE_T = 40;   // s: the line stands this long before the choices open by themselves; the Widow waits this long for you to have your hands free
const named = (s) => (s.crew && !s.crewDerelict && !s.struck) || s.special === 'market';
const crossed = () => !!(state.story.crews && state.story.crews.tollmen && state.story.crews.tollmen.crossed);

/** the Widow comes alongside to look before she fights: until you have answered, fired on her, or kept her waiting too long (raiders.js) */
export const parleys = (s) => s.crew === 'wolves' && s.hostile && !s.met && !s.struck && s.hp >= s.maxHp;
/** does she open the choices herself? */
export const mustAnswer = (s) => !s.met && !s.struck && (parleys(s) || (s.crew === 'tollmen' && !s.hostile && s.asked && s.state === 'none' && crossed()) || (s.crew === 'collectors' && s.state === 'none'));

// ---- the things she signals with
function sheet() {   // a white sheet on an oar, waved from the stern
  const g = new THREE.Group(), pole = new Builder(), cloth = new Builder(); cloth.doubleSided = true;
  pole.box(0, 0, 0, 0.18, 6.4, 0.18, '#8a6a48', TILE.planks); cloth.box(0, 3.9, 1.5, 0.08, 2.4, 2.9, '#f4ead0', TILE.white);
  g.add(new THREE.Mesh(pole.geometry(), mats.props), new THREE.Mesh(cloth.geometry(), mats.props)); return g;
}
function hoist(cols, check) {   // flags on a halyard, run up from the deck
  const b = new Builder(); b.doubleSided = true;
  if (check) for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) b.box(0, j * 0.45, 0.25 + i * 0.5, 0.06, 0.45, 0.5, cols[(i + j) % 2], TILE.white);
  else cols.forEach((c, k) => b.box(0, 2.4 - k * 0.8, 0.7, 0.06, 0.65, 1.3, c, TILE.white));
  return new THREE.Mesh(b.geometry(), mats.props);
}
const put = (s, m) => { s.root.add(m); return m; };
const sound = (key, d, k = 0.5) => G.audio && G.audio.play(key, { vol: k * Math.max(0.15, 1 - d / 190) });

/** what each does while she calls. q: { t, n (times it has sounded), m (the thing) } */
const SIGNAL = {
  beggars(s, q) { q.m = q.m || put(s, sheet()); q.m.position.set(0.5, 1.4, 2.4); q.m.rotation.set(0, s.heading - G.ship.heading - Math.PI / 2, 0); q.m.rotateX(Math.sin(q.t * 4.2) * 0.6); },   // broad side to you
  tollmen(s, q, d) { const top = s.flag.position.y; q.m = q.m || put(s, hoist(['#e8c040', '#2a2622'], true)); q.m.position.set(0, 1.5 + (top - 3.4) * Math.min(1, q.t / 3), s.flag.position.z + 0.4); q.m.rotation.y = s.flag.rotation.y;
    if (q.t > 3 + q.n * 7) { q.n++; sound('bell', d); } },
  market(s, q, d) { const top = s.flag.position.y; q.m = q.m || put(s, hoist(['#d84a3c', '#f0c030', '#3c78c8'])); q.m.position.set(0, 1 + (top - 3.8) * Math.min(1, q.t / 3), s.flag.position.z + 0.4); q.m.rotation.y = s.flag.rotation.y;
    if (!q.n && q.t > 3) { q.n = 1; sound('bell', d, 0.3); } },
  collectors(s, q) { if (s.lamps7) { const k = q.t % 9; s.lamps7.visible = !(k < 2.8 && Math.floor(k / 0.7) % 2 === 0); } },
  wolves(s, q, d) {   // one ball, well ahead of you
    if (q.n || d > SHOT_AT || !parleys(s)) return; q.n = 1;
    const S = G.ship, fx = Math.sin(S.heading), fz = -Math.cos(S.heading), rx = Math.cos(s.heading), rz = Math.sin(s.heading), side = ((S.pos.x - s.x) * rx + (S.pos.z - s.z) * rz) >= 0 ? 1 : -1;
    G.combat.launch(1, s.x + rx * side * 1.5, s.z + rz * side * 1.5, S.pos.x + fx * 17, S.pos.z + fz * 17, fx * S.speed, fz * S.speed, 0, 0); sound('cannon', d, 0.9);
  },
};
function strike(s) { const q = s.sig; if (!q || q.done) return; q.done = true; if (q.m) { s.root.remove(q.m); for (const m of q.m.isMesh ? [q.m] : q.m.children) m.geometry.dispose(); q.m = null; } if (s.lamps7) s.lamps7.visible = true; }

/** each frame, before calls.js callTick (main.js) */
export function signalTick(dt) {
  if (!G.traffic || !rt.started || rt.modal) return;
  const S = G.ship;
  for (const s of G.traffic.ships) {
    if (!named(s) && !s.sig) continue;
    const d = Math.hypot(s.x - S.pos.x, s.z - S.pos.z), q = s.sig || (s.sig = { t: 0, n: 0 });
    if (!q.done && (!named(s) || s.spoke || s.sinking || s.state !== 'none' || (s.hostile && s.crew !== 'wolves'))) strike(s);
    if (!q.done && d < SIGNAL_AT) { q.t += dt; SIGNAL[s.crew || 'market'](s, q, d); }
    if (s.spoke && mustAnswer(s)) {
      s.spokeT = (s.spokeT || 0) + dt;
      if (s.spokeT > READ_T && d < 70 && !rt.dig && !rt.boat && !rt.endLock && !rt.heave && !G.fishing.active) { hailShip(s, true); return; }
      if (s.crew === 'wolves' && s.spokeT > PATIENCE_T) s.met = true;
    }
  }
}
