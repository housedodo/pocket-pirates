// The paint pot: a grid and a palette for the captain's own mainsail and pennant, opened from the shipyard. Every stroke shows on the
// Gull beside it. Done keeps the design (state.custom.art, sailart.js draws it); Cancel puts the old one back.
import { ART_SIZE, readArt, writeArt, sailWidth, flagMask } from '../sailart.js';
import { state } from '../core/state.js';
import { rt, G } from '../core/runtime.js';
import { $ } from './dom.js';

// sixteen families, four shades each (light to dark): greys, sailcloth and wood, then round the colour wheel
export const PALETTE = [
  'ffffff', 'c4c4c4', '6c6c74', '101014', 'f4ead0', 'd8c090', 'a07040', '5a3418',
  'ffc8b8', 'f06858', 'c0392b', '6a1810', 'ffd0a0', 'f8983c', 'd06818', '7a3808',
  'fff4a0', 'ffd23a', 'd0a018', '786008', 'd8f490', '98d040', '589820', '2c5010',
  'a8f0b0', '48c060', '20803c', '0c4420', 'a8f4e4', '38c8b0', '188878', '084844',
  'b8ecff', '48b8ec', '1878b8', '084068', 'b0c4ff', '5878e8', '2c48b0', '142060',
  'd4b8ff', '9868e0', '6438a8', '301860', 'f4b8f0', 'd860c8', '98288c', '500c4c',
  'ffc0d8', 'f468a0', 'c02868', '6c0c34', 'f0c8a0', 'd09868', '9c6440', '603820',
  'c8d0b0', '889868', '586840', '303c24', 'b0c0cc', '748898', '48586c', '242c3c',
];
const TOOLS = [['pen', 'Brush'], ['fill', 'Fill'], ['rub', 'Rub out'], ['pick', 'Pick up']];

let kind = 'sail', tool = 'pen', size = 1, mirror = false, colour = 'c0392b', art = null, undo = [], stroke = false, open = false, cursor = null;
const cv = () => $('paintCv');
const dims = () => ART_SIZE[kind];
const CELL = () => (kind === 'sail' ? 12 : 14);

/** is this cell on the cloth at all (the flag's shape; the sail's every cell is) */
function onCloth(x, y) {
  if (kind === 'sail') return true;
  const { w, h } = dims(), px = (x + 0.5) / w, py = 1 - (y + 0.5) / h;
  return flagMask(rt.yardTry.flagshape).some(([a, b, c]) => {
    const s = (p, q) => (px - q[0]) * (p[1] - q[1]) - (p[0] - q[0]) * (py - q[1]), d1 = s(a, b), d2 = s(b, c), d3 = s(c, a);
    return !((d1 < 0 || d2 < 0 || d3 < 0) && (d1 > 0 || d2 > 0 || d3 > 0));
  });
}
const rowLen = (y) => (kind === 'sail' ? sailWidth(1 - (y + 0.5) / dims().h) : 1);   // the sail narrows towards its head

function draw() {
  const c = cv(), { w, h } = dims(), n = CELL(), g = c.getContext('2d');
  c.width = w * n; c.height = h * n; g.clearRect(0, 0, c.width, c.height);
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const k = rowLen(y), x0 = Math.round(x * n * k), x1 = Math.round((x + 1) * n * k), v = art[kind][y * w + x];
    g.fillStyle = v ? '#' + v : (x + y) % 2 ? '#e8dcbc' : '#f4ead0'; g.fillRect(x0, y * n, x1 - x0, n);
    if (!onCloth(x, y)) { g.fillStyle = 'rgba(44,26,12,.72)'; g.fillRect(x0, y * n, x1 - x0, n); }
    g.fillStyle = 'rgba(90,56,24,.28)'; g.fillRect(x1 - 1, y * n, 1, n); g.fillRect(x0, y * n + n - 1, x1 - x0, 1);
  }
  if (mirror) { g.fillStyle = '#c8402a'; for (let y = 0; y < h; y++) g.fillRect(Math.round(w / 2 * n * rowLen(y)) - 1, y * n, 2, n / 2); }
  if (cursor) { const k = rowLen(cursor.y), x0 = Math.round(cursor.x * n * k); g.strokeStyle = '#2c1a0c'; g.lineWidth = 2; g.strokeRect(x0 + 1, cursor.y * n + 1, Math.round((cursor.x + 1) * n * k) - x0 - 2, n - 2); }
}

const preview = () => { G.ship.setCustom({ ...rt.yardTry, art: { sail: writeArt(art.sail), flag: writeArt(art.flag) } }); G.ship.showSail(); };

function cellAt(e) {
  const c = cv(), r = c.getBoundingClientRect(), { w, h } = dims();
  const y = Math.floor((e.clientY - r.top) / r.height * h); if (y < 0 || y >= h) return null;
  const x = Math.floor((e.clientX - r.left) / r.width * w / rowLen(y));
  return x >= 0 && x < w ? { x, y } : null;
}
const remember = () => { undo.push([kind, art[kind].slice()]); if (undo.length > 40) undo.shift(); };

function apply({ x, y }) {
  const { w, h } = dims(), cells = art[kind];
  if (tool === 'pick') { const v = cells[y * w + x]; if (v) { setColour(v); setTool('pen'); } return; }
  const to = tool === 'rub' ? null : colour, xs = mirror ? [x, w - 1 - x] : [x];
  for (const sx of xs) {
    if (tool === 'fill') {
      const from = cells[y * w + sx]; if (from === to) continue;
      const q = [[sx, y]];
      while (q.length) {
        const [a, b] = q.pop(); if (a < 0 || b < 0 || a >= w || b >= h || cells[b * w + a] !== from) continue;
        cells[b * w + a] = to; q.push([a + 1, b], [a - 1, b], [a, b + 1], [a, b - 1]);
      }
    } else for (let dy = 0; dy < size; dy++) for (let dx = 0; dx < size; dx++) {
      const a = sx + (sx === x ? dx : -dx) - (sx === x ? (size - 1) >> 1 : -((size - 1) >> 1)), b = y + dy - ((size - 1) >> 1);
      if (a >= 0 && b >= 0 && a < w && b < h) cells[b * w + a] = to;
    }
  }
  draw(); preview();
}

function setColour(c) {
  colour = c.toLowerCase(); $('paintAny').value = '#' + colour; $('paintNow').style.background = '#' + colour;
  for (const b of $('paintPal').children) b.classList.toggle('on', b.dataset.c === colour);
}
function marks() {
  for (const b of $('paintTools').querySelectorAll('[data-tool]')) b.classList.toggle('on', b.dataset.tool === tool);
  for (const b of $('paintKind').children) b.classList.toggle('on', b.dataset.kind === kind);
  $('paintSize').textContent = `Size ${size}`; $('paintMirror').classList.toggle('on', mirror);
}
function setTool(t) { tool = t; marks(); }

function show() {
  if (!rt.yardTry) return;
  const a = rt.yardTry.art || {};
  art = { sail: readArt(a.sail, 'sail'), flag: readArt(a.flag, 'flag') }; undo = []; cursor = null; open = true; kind = 'sail'; tool = 'pen';
  rt.yardYaw = -Math.PI / 2; rt.yardZoom = 1.05; rt.yardIdle = -1e9;   // she lies still, port side to, while you paint
  G.yardEl.classList.add('painting'); marks(); setColour(colour); draw(); preview();
  const right = $('paintPot').getBoundingClientRect().right / window.innerWidth; rt.paintShift = right < 0.7 ? right : 0;   // no room beside it on a narrow screen
}
function hide(keep) {
  if (!open) return;
  open = false; stroke = false; rt.yardIdle = 0; rt.paintShift = 0; G.ship.posed = false; G.yardEl.classList.remove('painting');
  if (keep) {
    const made = { sail: writeArt(art.sail), flag: writeArt(art.flag) };
    state.custom = { ...state.custom, art: made }; rt.yardTry.art = made;
  }
  if (rt.yardTry) G.ship.setCustom(rt.yardTry);
}

export function initSailPaint() {
  $('paintPal').innerHTML = PALETTE.map((c) => `<button data-c="${c}" style="background:#${c}" title="#${c}"></button>`).join('');
  $('paintTools').innerHTML = TOOLS.map(([id, label]) => `<button data-tool="${id}">${label}</button>`).join('') + '<button id="paintSize"></button><button id="paintMirror">Mirror</button><button id="paintUndo">Undo</button><button id="paintClear">Clear</button>';
  $('yardPaint').addEventListener('click', () => { G.audio.play('ui', { vol: 0.4 }); show(); });
  $('paintPal').addEventListener('click', (e) => { const b = e.target.closest('button'); if (!b) return; setColour(b.dataset.c); if (tool === 'rub' || tool === 'pick') setTool('pen'); });
  $('paintAny').addEventListener('input', (e) => { setColour(e.target.value.slice(1)); if (tool === 'rub' || tool === 'pick') setTool('pen'); });
  $('paintKind').addEventListener('click', (e) => { const b = e.target.closest('button'); if (!b) return; kind = b.dataset.kind; cursor = null; marks(); draw(); });
  $('paintTools').addEventListener('click', (e) => {
    const b = e.target.closest('button'); if (!b) return;
    if (b.dataset.tool) setTool(b.dataset.tool);
    else if (b.id === 'paintSize') { size = (size % 3) + 1; marks(); }
    else if (b.id === 'paintMirror') { mirror = !mirror; marks(); draw(); }
    else if (b.id === 'paintUndo') { const u = undo.pop(); if (u) { art[u[0]] = u[1]; kind = u[0]; marks(); draw(); preview(); } }
    else if (b.id === 'paintClear') { remember(); art[kind].fill(null); draw(); preview(); }
  });
  cv().addEventListener('pointerdown', (e) => { const at = cellAt(e); if (!at) return; e.preventDefault(); cv().setPointerCapture(e.pointerId); if (tool !== 'pick') remember(); stroke = tool === 'pen' || tool === 'rub'; apply(at); });
  cv().addEventListener('pointermove', (e) => { const at = cellAt(e); if (stroke && at) apply(at); });
  for (const ev of ['pointerup', 'pointercancel']) cv().addEventListener(ev, () => { stroke = false; });
  // the grid takes the keys and the pad's d-pad too: arrows move, Enter or Space puts paint down
  cv().addEventListener('blur', () => { cursor = null; if (open) draw(); });
  $('paintDone').addEventListener('click', () => hide(true));
  $('paintCancel').addEventListener('click', () => hide(false));
  // while the pot is open, no key reaches the game (E, M, J would leave the yard, and Esc would lose the drawing)
  window.addEventListener('keydown', (e) => {
    if (!open) return;
    if (rt.modal !== 'yard') { open = false; rt.paintShift = 0; G.ship.posed = false; G.yardEl.classList.remove('painting'); return; }
    e.stopImmediatePropagation();
    if (e.code === 'Escape') { e.preventDefault(); hide(false); }
    else if (e.code === 'KeyZ') { e.preventDefault(); $('paintUndo').click(); }
    else if (document.activeElement === cv()) {
      const step = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[e.code];
      if (step) { e.preventDefault(); const { w, h } = dims(), c = cursor || { x: w >> 1, y: h >> 1 }; cursor = { x: Math.max(0, Math.min(w - 1, c.x + step[0])), y: Math.max(0, Math.min(h - 1, c.y + step[1])) }; draw(); }
      else if ((e.code === 'Enter' || e.code === 'Space') && cursor) { e.preventDefault(); if (tool !== 'pick') remember(); apply(cursor); draw(); }
    }
  }, true);
  // the yard shut by something else (the pause button on a phone): the pot shuts with it, keeping nothing
  new MutationObserver(() => { if (open && !G.yardEl.classList.contains('open')) { open = false; rt.paintShift = 0; G.ship.posed = false; G.yardEl.classList.remove('painting'); } }).observe(G.yardEl, { attributes: true, attributeFilter: ['class'] });
}
