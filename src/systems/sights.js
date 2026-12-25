// The sights (owner, 2026-12-25): "Horror elements i would like at specific points when sailing far out because of a mission". Chapter I has none:
// "everything stays normal". One a chapter after that:
//   night    chapter II, past where the first fog wall stood: for two seconds it is night at noon, stars and all, and then it is not.
//            Mara, after: "I have never stayed awake longer than a day."
//   fog      chapter III, anywhere at sea: the band plays backwards for thirty seconds (the very parts that were playing) and Haven Hesk's fog
//            closes round the ship; both go again. Only while the band can be heard: with the music off it waits (owner, 2026-12-25). Mara, after: "Isn't the sea beautiful today."
//   glitch   chapter IV, in Crown or Free Cays water: the picture tears, and for ten seconds it is the deepest dread; the band goes on from the
//            same bar, chopped up and through HOIST at full DREAD (bk_band.ogg, tools/hoist/broken.sh). Then the cosy sea again.
//   mirror   chapter V, in Lantern or Reef water: a second sea hangs overhead, with the Gull on it, the right way round for herself.
//   eye      chapter VI, on the way out to the Drowned water: the Eye draws itself down the sky, slowly, and is gone just before it opens.
// Each happens once in a voyage (state.story.sights, RULES 8), at its place and never by chance, on open water, by day, in fair weather: "should
// still happen when the weather is nice so the contrast is more intense". So the sea is made lovely first (the lure): the sky clears, the
// region's own murk with it, and the dread sinks almost to nothing, even far out. A gale or the night is waited out. No log entry; only Mara's two lines, afterwards (the owner's own).
// Everything keeps still while one runs (eventQuiet). Comfort: with flashes off the picture does not tear and the dread fades in and out.
// Test: __game.sight('night' | 'fog' | 'glitch' | 'mirror' | 'eye') now, without the lure; __game.sight('reset'); ('at', s) jumps on; no argument: what is up. Check: scripts/sight_checks.cjs
import * as THREE from 'three';
import { rt, G } from '../core/runtime.js';
import { settings } from '../core/config.js';
import { post, scene } from '../core/engine.js';
import { state } from '../core/state.js';
import { MAIN_GOALS, chapterOf } from '../objectives.js';
import { regionAt } from '../regions.js';
import { tod } from '../daynight.js';
import { clamp, smoothstep, lerp } from '../util.js';
import { BROKEN_LEN, TEARS } from '../brokenband.js';
import { mara } from '../ui/tell.js';

/** where each belongs: its goal, the waters of that goal (null: any), and how far from Tama; past the goal, any water that far out will do.
 *  last: the last chapter it may still come in; free: how much open water it wants; mara: her line, afterwards (maralines.js) */
export const SIGHTS = {
  night: { ch: 1, last: 2, goal: null, waters: null, r: 450, len: 2, mara: 'sightNight' },
  fog: { ch: 2, last: 3, goal: null, waters: null, r: 450, len: 30, free: 110, mara: 'sightFog' },
  glitch: { ch: 3, goal: 'writes', waters: ['crown', 'free'], r: 600, len: BROKEN_LEN },
  mirror: { ch: 4, goal: 'left', waters: ['lantern', 'reef'], r: 700, len: 22 },
  eye: { ch: 5, goal: 'street', waters: null, r: 1250, len: 33 },
};
const LURE = 20;            // s the sea takes to turn lovely
const LURE_DREAD = 0.04;
const GAP = 480;            // s between two of them, if one had to wait into the next one's chapter
const FAIR = { cloud: 0.12, rain: 0, storm: 0, fog: 0 };
const CAM_IN = 3.5, CAM_OUT = 3;
const CEIL = 13;            // the middle between the two seas: the other water hangs at twice this
const MIRROR = [CAM_IN, 19];  // s: the second sea is there, all at once, and gone, all at once
const EYE = { from: 3, to: 26, at: 1.22, gone: 28.5 };   // the drawing's own clock (eclipserift.js: it opens at 2.0)

let cur = null, wait = 20, held = null, fair = 0, after = null;
const seen = () => state.story.sights || (state.story.sights = {});
export const sightUp = () => !!cur;
export const sightInfo = () => (cur ? { id: cur.id, phase: cur.phase, t: cur.t } : null);

/** which one is due here, or null: the first that has not been, whose chapter has come. `heard`: the fog is nothing without the band, so it lets the next one go first */
export function sightDue(st, x, z, heard = true) {
  const ch = chapterOf(st), done = st.story.sights || {}, r = Math.hypot(x, z), goal = (MAIN_GOALS[st.goals.i] || {}).id;
  const id = Object.keys(SIGHTS).find((k) => !done[k] && ch <= (SIGHTS[k].last ?? 9) && (k !== 'fog' || heard)); if (!id) return null;
  const S = SIGHTS[id];
  if (ch < S.ch || r < S.r) return null;
  if (ch === S.ch && goal === S.goal && S.waters && !S.waters.includes(regionAt(x, z, st.seed))) return null;
  return id;
}

function begin(id, now = false) {
  cur = { id, phase: now ? 'run' : 'lure', t: 0, pre: rt.dread };
  if (!now) hold(); else strike();
}
function hold() { const w = G.weather; if (w && !w.force) { held = { ...FAIR }; w.force = held; } }
function strike() {
  cur.phase = 'run'; cur.t = 0; cur.pre = rt.dread; seen()[cur.id] = 1; hold();
  if (cur.id === 'glitch') { rt.shake = Math.max(rt.shake || 0, 0.35); G.audio.breakBand(true); }
  if (cur.id === 'fog') G.audio.reverseBand(true);
  if (cur.id === 'night') G.audio.still(0.6);
  if (cur.id === 'eye') { const a = rt.camHeading + rt.camYaw + 0.32; cur.dir = [Math.sin(a), -Math.cos(a)]; }
}
/** end it, whatever it was doing (also for tests, a new voyage, the title) */
export function stopSight() {
  if (cur) {
    if (cur.id === 'glitch' && cur.phase === 'run') { rt.dread = cur.pre; G.audio.breakBand(false); }
    if (cur.id !== 'glitch') G.audio.still(0);
    if (cur.id === 'eye') G.abyss.peek(null);
    if (cur.id === 'fog') { G.audio.reverseBand(false); if (G.places) G.places.extraFog = 0; }
  }
  cur = null; wait = GAP; if (G.weather && held && G.weather.force === held) G.weather.force = null; held = null;
  post.material.uniforms.uTear.value = 0; document.body.classList.remove('tearing'); if (MR) MR.mesh.visible = false;
}

/** once a frame at sea. c: { dt, quiet, fight, fog } */
export function sightTick(c) {
  const s = G.ship;
  if (after && (after.t -= c.dt) <= 0 && !G.objectives.mate.busy) { mara(after.id, '', false); after = null; }
  if (!cur) {
    if ((wait -= c.dt) > 0) return;
    wait = 1;
    const w = G.weather;
    if (c.quiet || c.fight || c.fog > 0.02 || s.anchored || s.speed < 3 || tod.night > 0.05 || state.time < 0.3 || state.time > 0.62) return;
    if (w.force || w.storm > 0.2 || w.front > 0.2 || G.objectives.mate.busy) return;
    const id = sightDue(state, s.pos.x, s.pos.z, G.audio.musicHeard);
    const hut = G.world.hutShown && G.world.hutDesc;
    if (id === 'fog' && hut && Math.hypot(hut.x - s.pos.x, hut.z - s.pos.z) < 700) return;   // never over the hut's own theme
    if (id && !G.world.nearest(s.pos.x, s.pos.z, SIGHTS[id].free || 170)) begin(id);
    return;
  }
  cur.t += c.dt;
  if (cur.phase === 'lure') {
    const band = cur.id !== 'fog' || G.audio.readyReverse();   // the whole band is brought in, and turned round one part a frame
    if (c.fight || c.quiet || G.world.nearest(s.pos.x, s.pos.z, 70)) { stopSight(); wait = 40; return; }   // not here after all: later
    if (cur.t >= LURE) { if (band) strike(); else if (cur.t > LURE + 40) { stopSight(); wait = 40; } }   // the fog waits until the band is heard
    return;
  }
  if (cur.t >= SIGHTS[cur.id].len) { const m = SIGHTS[cur.id].mara; stopSight(); if (m) after = { id: m, t: 2.5 }; return; }
  if (cur.id === 'glitch') {
    const e = TEARS.find(([a, b]) => cur.t >= a && cur.t < b), on = !!e && settings.comfort.flash, u = post.material.uniforms;
    u.uTear.value = on ? e[2] : 0; u.uSlip.value = Math.floor(cur.t * 14); document.body.classList.toggle('tearing', on);
  } else if (cur.id === 'fog') G.places.extraFog = smoothstep(0, 7, cur.t) * smoothstep(0, 6, SIGHTS.fog.len - cur.t);
  else if (cur.id === 'mirror') G.audio.still(cur.t < MIRROR[0] ? 0 : cur.t < MIRROR[1] ? 0.85 : 0);
  else if (cur.id === 'eye') {
    const k = clamp((cur.t - EYE.from) / (EYE.to - EYE.from), 0, 1), up = cur.t > EYE.from && cur.t < EYE.gone;
    G.audio.still(up ? smoothstep(0, 0.6, k) : 0);
    G.abyss.peek(up ? k * EYE.at : null, s.pos, cur.dir);
  }
}

/** the dread the sea should have now (main.js, before it is eased): the lure pulls it down to a fair day */
export const sightTarget = (d) => (cur ? Math.min(d, LURE_DREAD) : d);
/** the dread as drawn: all of it for the ten seconds */
export function sightDread(d) {
  if (!cur || cur.id !== 'glitch' || cur.phase !== 'run') return d;
  if (settings.comfort.flash) return 1;
  return lerp(cur.pre, 1, Math.min(1, cur.t / 1.5, (BROKEN_LEN - cur.t) / 1.5));
}
/** the hour as drawn: noon is midnight for two seconds; the clock on the wall knows it too. With flashes off the sky wheels over instead of jumping */
export function sightHour(t) {
  if (!cur || cur.id !== 'night' || cur.phase !== 'run') return t;
  const k = settings.comfort.flash ? 1 : smoothstep(0, 0.6, cur.t) * smoothstep(0, 0.6, SIGHTS.night.len - cur.t);
  return (t + (1 - t) * k) % 1;
}
/** the dread for everything that is not the picture (the music, Mara, the deepest water's own effects): the ten seconds are not real water */
export const sightReal = (d) => (cur && cur.id === 'glitch' && cur.phase === 'run' ? cur.pre : d);
/** how far the water has the open sea's own bright colours instead of its region's (0..1): Lantern's smoke and the Reef's grey clear away with the lure */
export function sightFair(dt) { return (fair += clamp((cur ? 1 : 0) - fair, -dt / 12, dt / 12)); }
/** the sea lies down a little for the two that are looked at */
export const sightWave = () => 1 - 0.45 * camK();

const camK = () => (!cur || cur.phase !== 'run' || (cur.id !== 'mirror' && cur.id !== 'eye') ? 0 : smoothstep(0, CAM_IN, cur.t) * smoothstep(0, CAM_OUT, SIGHTS[cur.id].len - cur.t));
/** the lens sinks and looks level, so there is sky to see; which way it looks stays the player's (ui/camera.js) */
export function sightCam(pos, look, fx, fz) {
  const k = camK(); if (k <= 0) return;
  const s = G.ship.pos, m = cur.id === 'mirror', back = m ? 34 : 27, y = m ? CEIL - 0.4 : 5.5, ly = m ? CEIL - 0.4 : 12;
  pos.set(lerp(pos.x, s.x - fx * back, k), lerp(pos.y, y, k), lerp(pos.z, s.z - fz * back, k));
  look.set(lerp(look.x, s.x + fx * 30, k), lerp(look.y, ly, k), lerp(look.z, s.z + fz * 30, k));
}

// ---- the other sea: the world drawn a second time as its reflection in a level sheet at CEIL, and laid on that sheet, which only shows from below.
// So a mast or an island in front of it hides it as it should, and the two seas meet at the horizon.
let MR = null;
function mirror() {
  if (MR) return MR;
  const target = new THREE.WebGLRenderTarget(320, 180, { minFilter: THREE.NearestFilter, magFilter: THREE.NearestFilter, depthBuffer: true });
  target.texture.colorSpace = THREE.NoColorSpace;
  const mat = new THREE.ShaderMaterial({ uniforms: { tM: { value: target.texture }, uRes: { value: new THREE.Vector2() } }, fog: false,
    vertexShader: 'void main(){ gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
    fragmentShader: 'uniform sampler2D tM; uniform vec2 uRes; void main(){ vec2 p = gl_FragCoord.xy / uRes; gl_FragColor = vec4(texture2D(tM, vec2(p.x, 1.0 - p.y)).rgb, 1.0); }' });
  const mesh = new THREE.Mesh(new THREE.PlaneGeometry(2800, 2800).rotateX(Math.PI / 2), mat);   // facing down
  mesh.frustumCulled = false; mesh.visible = false; mesh.renderOrder = 5; scene.add(mesh);
  MR = { target, mesh, cam: new THREE.PerspectiveCamera() };
  return MR;
}
/** just before the frame is drawn (main.js) */
export function sightRender(renderer, camera) {
  const on = !!cur && cur.id === 'mirror' && cur.phase === 'run' && cur.t >= MIRROR[0] && cur.t < MIRROR[1];
  if (!on) { if (MR) MR.mesh.visible = false; return; }
  const M = mirror(), c = M.cam, q = camera.quaternion, { w, h } = post.internal;
  if (M.target.width !== w || M.target.height !== h) M.target.setSize(w, h);
  M.mesh.material.uniforms.uRes.value.set(w, h); M.mesh.position.set(camera.position.x, CEIL, camera.position.z);
  c.projectionMatrix.copy(camera.projectionMatrix); c.projectionMatrixInverse.copy(camera.projectionMatrixInverse);
  c.position.set(camera.position.x, 2 * CEIL - camera.position.y, camera.position.z); c.quaternion.set(-q.x, q.y, -q.z, q.w);   // the camera's own reflection, its picture upside down
  c.updateMatrixWorld();
  M.mesh.visible = false; renderer.setRenderTarget(M.target); renderer.clear(); renderer.render(scene, c); renderer.setRenderTarget(null); M.mesh.visible = true;
}

/** tests and the dev panel */
export function sightDebug(id, to = 0) {
  if (id === 'at') { if (cur) cur.t = Math.max(cur.t, to); return sightInfo(); }   // jump on to that second of it
  if (!id) return { up: sightInfo(), seen: { ...seen() }, due: sightDue(state, G.ship.pos.x, G.ship.pos.z) };
  stopSight(); wait = 1; after = null;
  if (id === 'reset') { state.story.sights = {}; return true; }
  if (!SIGHTS[id]) return false;
  begin(id, true); fair = 1; return true;
}
