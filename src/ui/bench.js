// The shipwright's bench (owner, 2026-12-24: "where you build the parts in a minigame"). Three steps, about three quarters of a minute:
//   shape    follow the chalk line with the tool (cut the canvas, score the glass, saw the planks)
//   join     strike as the marker crosses the mark, five times (stitch, tap the brass, drive the nails)
//   finish   press and hold, and let go in the gold (lace the rope edge, trim the wick, caulk the seams)
// Nothing is ever lost: a sloppy step is done again, and walking away costs nothing. Work done very cleanly leaves a small mark on the
// Gull (ship.js), never a number. Once you have shaped a part, the shipwright will do that step for you the next time.
// Keys: up/down (or W/S) and Space or E; a finger or the mouse on the board; the pad's stick and A. Escape leaves.
import { state } from '../core/state.js';
import { rt, G } from '../core/runtime.js';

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
let el = null, g = null, run = null;

const mem = () => { const y = state.story.yard || (state.story.yard = { store: {}, pin: null }); return y; };
function make() {
  el = document.createElement('div'); el.id = 'bench';
  el.innerHTML = '<div class="panel txt"><b id="benchstep"></b><canvas width="200" height="120"></canvas><div id="benchmsg"></div><div><button id="benchhelp">Let the shipwright cut it</button> <button id="benchleave">Leave it</button></div></div>';
  document.body.appendChild(el);
  const cv = el.querySelector('canvas'); g = cv.getContext('2d'); g.imageSmoothingEnabled = false;
  const yOf = (e) => { const r = cv.getBoundingClientRect(); return (e.clientY - r.top) / r.height * H; };
  cv.addEventListener('pointerdown', (e) => { if (!run) return; e.preventDefault(); cv.setPointerCapture?.(e.pointerId); run.drag = true; run.aim = yOf(e); press(true); });
  cv.addEventListener('pointermove', (e) => { if (run && run.drag) run.aim = yOf(e); });
  for (const t of ['pointerup', 'pointercancel']) cv.addEventListener(t, () => { if (!run) return; run.drag = false; run.aim = null; press(false); });
  el.querySelector('#benchleave').addEventListener('click', close);
  el.querySelector('#benchhelp').addEventListener('click', () => { if (run && run.step === 0) { run.clean = false; next(); } });
  // the bench takes the keys while it is up (capture, so nothing behind it hears them)
  window.addEventListener('keydown', (e) => key(e, true), true);
  window.addEventListener('keyup', (e) => key(e, false), true);
}
function key(e, down) {
  if (!run) return;
  e.preventDefault(); e.stopImmediatePropagation();
  if (e.code === 'Escape' && down) return close();
  if (e.code === 'ArrowUp' || e.code === 'KeyW') run.up = down;
  if (e.code === 'ArrowDown' || e.code === 'KeyS') run.down = down;
  if ((e.code === 'Space' || e.code === 'KeyE' || e.code === 'Enter') && !e.repeat) press(down);
}
function close() { if (!run) return; run = null; rt.bench = false; el.classList.remove('open'); }

/** ui/harbour.js: build `part` at `level`; `done` runs only when all three steps are finished */
export function openBench(part, level, done) {
  if (!el) make();
  if (document.activeElement && document.activeElement.blur) document.activeElement.blur();
  run = { part, level, done, step: -1, clean: true, t: 0, last: performance.now() };
  rt.bench = true; el.classList.add('open'); next(); requestAnimationFrame(frame);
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
  const L = LOOK[run.part], px = (x, y, w, h, c) => { g.fillStyle = c; g.fillRect(Math.round(x), Math.round(y), w, h); };
  px(0, 0, W, H, L.ground);
  for (let y = 7; y < H; y += 13) px(0, y, W, 1, 'rgba(0,0,0,.14)');   // weave, grain
  if (run.step === 0) {
    const tx = Math.min(1, run.t / SHAPE_T) * W;
    for (let x = 0; x < W; x += 4) px(x, lineY(x), 2, 2, L.line);
    for (let x = 0; x < tx; x += 2) px(x, lineY(x), 2, 1, 'rgba(0,0,0,.55)');
    px(tx - 3, run.y - 3, 7, 7, '#1a0e06'); px(tx - 2, run.y - 2, 5, 5, L.tool);
  } else if (run.step === 1) {
    for (let i = 0; i < HITS; i++) { const x = 40 + i * 30; px(x - 4, 30, 9, 9, '#1a0e06'); px(x - 3, 31, 7, 7, i < run.hits ? L.tool : L.ground); }
    px(14, 70, 172, 10, '#1a0e06'); px(W / 2 - 19, 71, 38, 8, run.flash > 0 ? '#ffd34a' : run.flash < 0 ? '#c8402a' : '#a8824a');
    px(16 + marker() * 166, 62, 4, 26, '#f4ecd0');
  } else {
    px(18, 52, 164, 16, '#1a0e06'); px(20 + GOLD[0] * 160, 54, (GOLD[1] - GOLD[0]) * 160, 12, '#ffd34a');
    px(20, 56, Math.min(1, run.fill) * 160, 8, L.tool); px(20 + Math.min(1, run.fill) * 160 - 1, 50, 3, 20, '#f4ecd0');
  }
}
