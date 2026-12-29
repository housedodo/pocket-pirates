// The shipwright's bench (owner, 2026-12-24: "where you build the parts in a minigame"). Three steps, about three quarters of a minute:
//   shape    follow the chalk line with the tool (cut the canvas, score the glass, saw the planks)
//   join     strike as the marker crosses the mark, five times (stitch, tap the brass, drive the nails)
//   finish   press and hold, and let go in the gold (lace the rope edge, trim the wick, caulk the seams)
// Nothing is ever lost: a sloppy step is done again, and walking away costs nothing. Work done very cleanly leaves a small mark on the
// Gull (ship.js), never a number. Once you have shaped a part, the shipwright will do that step for you the next time.
// Drawn like the tavern tables (owner, 2026-12-29): the board lies on a bench in the yard (tables/rooms.js benchRoom).
// Keys: up/down (or W/S) and Space or E; a finger or the mouse on the board; the pad's stick and A. Escape leaves.
import { state } from '../core/state.js';
import { rt, G } from '../core/runtime.js';
import * as S from '../tables/scene.js';
import * as Rooms from '../tables/rooms.js';
const { THREE, M, METAL, GLOW, mesh, box, cyl, group } = S;

export const STEPS = {
  sails:   ['Cut the canvas', 'Stitch the seams', 'Lace the rope edge'],
  lantern: ['Score the glass', 'Tap the brass', 'Trim the wick'],
  hull:    ['Saw the planks', 'Drive the nails', 'Caulk the seams'],
  rod:     ['Shape the butt', 'Seat the iron', 'Whip the line'],   // the heavy rod (systems/leviathans.js, and the three below)
  grapnel: ['Straighten the irons', 'Set the barbs', 'Splice the chain'],
  harpoon: ['Shave the shaft', 'Head the iron', 'Bend on the casks'],
  pot:     ['Cut the staves', 'Rivet the hoops', 'Lace the net'],
};
const LOOK = { sails: { ground: '#e8dcc0', line: '#8a5a2c', tool: '#8a929a' }, lantern: { ground: '#2a5a68', line: '#f4ecd0', tool: '#ffd34a' }, hull: { ground: '#9a6a3a', line: '#f4ecdc', tool: '#c8ccd0' }, rod: { ground: '#7a4a26', line: '#f4ecd0', tool: '#c8ccd0' }, grapnel: { ground: '#4a4a52', line: '#f4ecd0', tool: '#ffd34a' }, harpoon: { ground: '#8a5a30', line: '#f4ecd0', tool: '#c8ccd0' }, pot: { ground: '#6a7a80', line: '#f4ecd0', tool: '#ffd34a' } };
const W = 200, H = 120, HELP = ['Up and down (or drag): keep to the chalk.', 'Space, E or tap when the marker is on the mark.', 'Hold Space, E or the board. Let go in the gold.'];
export const SHAPE_T = 9, SHAPE_OK = 9, SHAPE_CLEAN = 4, HITS = 5, HOLD_T = 2.2, GOLD = [0.72, 0.9], GOLD_CLEAN = [0.78, 0.84];
let el = null, g = null, run = null, room = null, bits = null;

const mem = () => { const y = state.story.yard || (state.story.yard = { store: {}, pin: null }); return y; };
function make() {
  el = document.createElement('div'); el.id = 'bench';
  el.innerHTML = '<div id="benchstage"><canvas width="480" height="270"></canvas><b id="benchstep"></b><div id="benchmsg"></div><div id="benchbar"><button id="benchhelp">Let the shipwright cut it</button> <button id="benchleave">Leave it <i>Esc</i></button></div></div>';
  document.body.appendChild(el);
  const cv = el.querySelector('canvas'); g = cv.getContext('2d');
  // where on the board (0..120, far to near) the pointer is
  const ray = new THREE.Raycaster(), hit = new THREE.Vector3();
  const yOf = (e) => {
    const r = cv.getBoundingClientRect();
    ray.setFromCamera(new THREE.Vector2((e.clientX - r.left) / r.width * 2 - 1, 1 - (e.clientY - r.top) / r.height * 2), room.camera);
    return ray.ray.intersectPlane(new THREE.Plane(new THREE.Vector3(0, 1, 0), -Rooms.TOP), hit) ? hit.z / Rooms.BK + H / 2 : H / 2;
  };
  cv.addEventListener('pointerdown', (e) => { if (!run) return; e.preventDefault(); cv.setPointerCapture?.(e.pointerId); run.drag = true; run.aim = yOf(e); press(true); });
  cv.addEventListener('pointermove', (e) => { if (run && run.drag) run.aim = yOf(e); });
  for (const t of ['pointerup', 'pointercancel']) cv.addEventListener(t, () => { if (!run) return; run.drag = false; run.aim = null; press(false); });
  el.querySelector('#benchleave').addEventListener('click', close);
  el.querySelector('#benchhelp').addEventListener('click', () => { if (run && run.step === 0) { run.clean = false; next(); } });
  // the bench takes the keys while it is up (capture, so nothing behind it hears them)
  window.addEventListener('keydown', (e) => key(e, true), true);
  window.addEventListener('keyup', (e) => key(e, false), true);
}
/** the bench with this part's stuff on it */
function build(part) {
  if (room) S.dropRoom(room);
  room = S.buildRoom(Rooms.benchRoom(LOOK[part]), rt.dread || 0);
  const camera = new THREE.PerspectiveCamera(34, S.W / S.H, 0.5, 60);
  camera.position.set(0, 7.4, 6.4); camera.lookAt(0, 0, -0.35); camera.layers.enable(1);
  room.camera = camera;
}
/** the things of one step, on the board */
function lay(step) {
  const L = LOOK[run.part], live = room.parts.live, { BX, BZ } = Rooms;
  live.traverse((o) => { if (o.geometry) o.geometry.dispose(); }); live.clear();
  bits = {};
  S.into(room, () => {
    const to = live, dark = M('#1a0e06'), wd = M('#a0662e'), gold = M('#ffd34a', { emissive: 0x6a4a00 }), tool = METAL(L.tool);
    if (step === 0) {
      bits.chalk = []; bits.cut = [];
      const chalk = M(L.line, { emissive: 0x2a2820 });
      for (let x = 0; x < W; x += 4) bits.chalk.push(box(0, 0, 0, 0.075, 0.02, 0.075, chalk, { to, cast: false }));
      for (let x = 0; x < W; x += 2) { const c = box(0, 0, 0, 0.068, 0.03, 0.06, dark, { to, cast: false }); c.visible = false; bits.cut.push(c); }
      const t = bits.tool = group(0, 0, 0); live.add(t);
      box(0, 0, 0, 0.06, 0.3, 0.22, tool, { to: t });
      box(-0.3, 0.3, 0, 0.62, 0.15, 0.16, wd, { to: t, r: [0, 0, -0.45] });
      chalkAt();
    } else if (step === 1) {
      bits.studs = [];
      for (let i = 0; i < HITS; i++) { const x = BX(40 + i * 30), z = BZ(34); cyl(x, 0, z, 0.19, 0.19, 0.02, 10, dark, { to }); bits.studs.push(cyl(x, 0.02, z, 0.1, 0.13, 0.34, 8, tool, { to })); }
      box(0, 0, BZ(75), 172 * Rooms.BK, 0.09, 0.3, dark, { to });
      bits.mark = box(0, 0.09, BZ(75), 38 * Rooms.BK, 0.02, 0.24, M('#a8824a'), { to, cast: false });
      const m = bits.mallet = group(0, 0.3, BZ(75)); live.add(m);
      box(0, 0, 0.55, 0.12, 0.1, 0.95, wd, { to: m }); box(0, -0.08, 0, 0.22, 0.3, 0.42, tool, { to: m });
    } else {
      box(0, 0, BZ(60), 166 * Rooms.BK, 0.07, 0.52, dark, { to });
      for (const z of [-0.3, 0.3]) box(0, 0, BZ(60) + z, 166 * Rooms.BK, 0.15, 0.07, wd, { to });
      box(BX(20 + (GOLD[0] + GOLD[1]) * 80), 0.07, BZ(60), (GOLD[1] - GOLD[0]) * 160 * Rooms.BK, 0.02, 0.5, gold, { to, cast: false });
      bits.fill = box(0, 0.09, BZ(60), 1, 0.08, 0.26, tool, { to });
      const h = bits.head = group(0, 0.09, BZ(60)); live.add(h);
      box(0, 0, 0, 0.09, 0.28, 0.7, M('#f4ecd0'), { to: h }); box(0, 0.26, 0, 0.2, 0.16, 0.2, wd, { to: h });
    }
  });
}
/** the chalk line lies where this try has it */
function chalkAt() {
  bits.chalk.forEach((c, i) => c.position.set(Rooms.BX(i * 4), 0.01, Rooms.BZ(lineY(i * 4))));
  bits.cut.forEach((c, i) => c.position.set(Rooms.BX(i * 2), 0.018, Rooms.BZ(lineY(i * 2))));
  bits.phase = run.phase;
}
function key(e, down) {
  if (!run) return;
  e.preventDefault(); e.stopImmediatePropagation();
  if (e.code === 'Escape' && down) return close();
  if (e.code === 'ArrowUp' || e.code === 'KeyW') run.up = down;
  if (e.code === 'ArrowDown' || e.code === 'KeyS') run.down = down;
  if ((e.code === 'Space' || e.code === 'KeyE' || e.code === 'Enter') && !e.repeat) press(down);
}
function close() { if (!run) return; run = null; G.audio.play('ui', { vol: 0.2 }); rt.bench = false; el.classList.remove('open'); }

/** ui/harbour.js: build `part` at `level`; `done` runs only when all three steps are finished */
export function openBench(part, level, done) {
  if (!el) make();
  if (document.activeElement && document.activeElement.blur) document.activeElement.blur();
  run = { part, level, done, step: -1, clean: true, t: 0, last: performance.now() };
  rt.bench = true; el.classList.add('open'); build(part); next(); requestAnimationFrame(frame);
}
G.bench = openBench;
if (window.__BUILD !== 'full') window.__bench = () => run;   // (tests: scripts read the board)
function next() {
  run.step++;
  if (run.step === 3) {
    const { part, clean, done } = run; close();
    if (clean) state.upgrades['clean_' + part] = 1;   // the mark on the Gull (ship.js buildGearLook)
    done(); G.refreshMods?.(); return;
  }
  const s = run.step;
  Object.assign(run, { t: 0, held: false, fill: 0, hits: 0, tries: 0, err: 0, n: 0, y: H / 2, aim: null, drag: false, up: false, down: false, phase: Math.random() * 6, flash: 0, wait: 0.5 });
  el.querySelector('#benchstep').textContent = STEPS[run.part][s];
  lay(s);
  el.querySelector('#benchhelp').style.display = s === 0 && mem().shaped?.[run.part] ? '' : 'none';
  say(HELP[s]);
}
const say = (t) => { el.querySelector('#benchmsg').textContent = t; };
const lineY = (x) => H / 2 + Math.sin(x * 0.045 + run.phase) * 22 + Math.sin(x * 0.11 + run.phase * 2) * (4 + run.level * 3);
const marker = () => (Math.sin(run.t * (2.1 + run.level * 0.35)) + 1) / 2;   // 0..1 across the board
const sound = (k, vol = 0.6) => G.audio.play(k, { vol });

function press(down) {
  if (!run || run.wait > 0) { if (run && !down) run.held = false; return; }
  if (run.step === 1 && down) {
    const off = Math.abs(marker() - 0.5);
    run.tries++;
    if (off < 0.11) { run.hits++; run.flash = 0.2; sound('strike'); if (off > 0.05) run.clean = false; if (run.hits >= HITS) { if (run.tries > HITS + 1) run.clean = false; next(); } }
    else { run.flash = -0.2; sound('strike_miss'); run.clean = false; }
  }
  if (run.step === 2) {
    if (down) run.held = true;
    else if (run.held) {
      run.held = false;
      if (run.fill >= GOLD[0] && run.fill <= GOLD[1]) { if (run.fill < GOLD_CLEAN[0] || run.fill > GOLD_CLEAN[1]) run.clean = false; sound('success'); next(); }
      else { run.clean = false; say(run.fill < GOLD[0] ? 'Too soon. Again.' : 'Too far. Again.'); run.fill = 0; sound('strike_miss'); }
    }
  }
}
function frame(now) {
  if (!run) return;
  const dt = Math.min(0.05, (now - run.last) / 1000); run.last = now;
  if (run.wait > 0) run.wait -= dt;
  else if (run.step === 0) {
    run.t += dt;
    if (run.aim != null) run.y += Math.max(-90 * dt, Math.min(90 * dt, run.aim - run.y));
    run.y = Math.max(6, Math.min(H - 6, run.y + ((run.down ? 1 : 0) - (run.up ? 1 : 0)) * 62 * dt));
    const x = Math.min(1, run.t / SHAPE_T) * W;
    run.err += Math.abs(run.y - lineY(x)) * dt; run.n += dt;
    if (run.t >= SHAPE_T) {
      const e = run.err / run.n;
      if (e <= SHAPE_OK) { if (e > SHAPE_CLEAN) run.clean = false; (mem().shaped || (mem().shaped = {}))[run.part] = 1; sound('success'); next(); }
      else { run.clean = false; say('That one wandered. Again.'); run.t = 0; run.err = 0; run.n = 0; run.wait = 0.8; run.phase += 1.7; }
    }
  } else { run.t += dt; if (run.step === 2 && run.held) { run.fill += dt / HOLD_T; if (run.fill > 1.02) press(false); } }
  if (!run) return;
  if (run.flash) run.flash = run.flash > 0 ? Math.max(0, run.flash - dt) : Math.min(0, run.flash + dt);
  draw(); requestAnimationFrame(frame);
}
function draw() {
  const { BX, BZ } = Rooms;
  if (run.step === 0) {
    if (bits.phase !== run.phase) chalkAt();
    const tx = Math.min(1, run.t / SHAPE_T) * W;
    bits.cut.forEach((c, i) => (c.visible = i * 2 < tx));
    bits.tool.position.set(BX(tx), 0.02 + (run.t && run.wait <= 0 ? Math.abs(Math.sin(run.t * 14)) * 0.05 : 0), BZ(run.y));
  } else if (run.step === 1) {
    bits.studs.forEach((s, i) => { const in_ = i < run.hits; s.scale.y = in_ ? 0.2 : 1; s.position.y = in_ ? 0.054 : 0.19; });
    bits.mark.material = run.flash > 0 ? bits.lit || (bits.lit = S.lit(() => GLOW('#ffd34a'))) : run.flash < 0 ? bits.bad || (bits.bad = S.lit(() => GLOW('#c8402a'))) : bits.plain || (bits.plain = bits.mark.material);
    bits.mallet.position.x = BX(18 + marker() * 166);
    bits.mallet.position.y = 0.55 - Math.abs(run.flash) * 2;
  } else {
    const f = Math.min(1, run.fill), w = Math.max(0.001, f * 160 * Rooms.BK);
    bits.fill.scale.x = w; bits.fill.position.x = BX(20) + w / 2; bits.fill.visible = f > 0;
    bits.head.position.x = BX(20 + f * 160);
  }
  S.draw(room, 0, (rt.dread || 0) > 0.55);
  g.drawImage(S.canvas(), 0, 0);
}
