// The test tools of the dev file (owner, 2026-12-27: "only include a teleport to the seas, weather, add money and a debug window... and
// choose what missions to do or what is already finished"). The dev file is the full game plus this panel and nothing else
// (scripts/single.py: __BUILD 'full', __TOOLS). Its save is its own (core/config.js), so it never touches the playtest save.
import { state } from '../core/state.js';
import { rt, G } from '../core/runtime.js';
import { camera } from '../core/engine.js';
import { MAIN_GOALS, SIDE_GOALS, gateRadius } from '../objectives.js';
import { waterAtPos, storyR } from '../layout.js';
import { shoreR } from '../world.js';
import { lowWater, WEEK, weekday } from '../systems/calendar.js';

const NOTES_KEY = 'hoist-debug-notes', FILE = 'hoist-debug.md';
const SEAS = [['home', 'Home'], ['free', 'Free Cays'], ['crown', 'Crown'], ['reef', 'Reef'], ['lantern', 'Lantern'], ['drowned', 'Drowned']];
const SKIES = { Auto: null, Clear: { cloud: 0, rain: 0, storm: 0, fog: 0 }, Cloudy: { cloud: 0.85, rain: 0, storm: 0, fog: 0 }, Rain: { cloud: 0.8, rain: 0.7, storm: 0, fog: 0.1 },
  Storm: { cloud: 1, rain: 1, storm: 0.9, fog: 0 }, Fog: { cloud: 0.4, rain: 0, storm: 0, fog: 0.95 } };

const CSS = `
#tt-tab, #tt { position: fixed; z-index: 1000; font: 14px/1.35 ui-monospace, Consolas, monospace; color: #f4ead0; }
#tt-tab { left: 8px; bottom: 8px; background: #2c1a0c; border: 2px solid #c9a85c; padding: 5px 10px; cursor: pointer; }
#tt { display: none; left: 8px; top: 8px; bottom: 48px; width: 360px; overflow-y: auto; background: #2c1a0cf2; border: 2px solid #c9a85c; padding: 8px 10px; }
#tt.open { display: block; }
#tt h4 { margin: 10px 0 4px; font-size: 14px; color: #ffd23a; }
#tt button { font: inherit; color: #f4ead0; background: #6a4424; border: 1px solid #c9a85c; padding: 3px 8px; margin: 0 4px 4px 0; cursor: pointer; }
#tt button.on { background: #ffd23a; color: #2a1608; }
#tt textarea { box-sizing: border-box; width: 100%; height: 90px; font: inherit; color: #2a1608; background: #f4ead0; border: 0; padding: 6px; }
#tt .q { display: flex; align-items: center; gap: 4px; margin-bottom: 2px; } #tt .q span { flex: 1; } #tt .q button { margin: 0; padding: 1px 6px; }
#tt .q.done span { opacity: .55; } #tt .q.now span { color: #ffd23a; }
#tt label { display: block; } #tt small { opacity: .8; display: block; }`;

const errors = [];
const keep = (m) => { errors.push(`${new Date().toISOString().slice(11, 19)} ${String(m).slice(0, 300)}`); if (errors.length > 8) errors.shift(); };

const notes = () => { try { return JSON.parse(localStorage.getItem(NOTES_KEY)) || []; } catch (e) { return []; } };
const document_ = () => `# HOIST debug notes\n\n${notes().join('\n\n')}\n`;

export function initTestPanel(game, { devQuest }) {
  addEventListener('error', (e) => keep(`${e.message} (${String(e.filename || '').split('/').pop().slice(0, 40)}:${e.lineno})`));
  addEventListener('unhandledrejection', (e) => keep(e.reason && (e.reason.stack || e.reason.message) || e.reason));
  const err = console.error.bind(console); console.error = (...a) => { keep(a.map((x) => (x && x.stack) || x).join(' ')); err(...a); };

  const style = document.createElement('style'); style.textContent = CSS; document.head.appendChild(style);
  const tab = document.createElement('button'); tab.id = 'tt-tab'; tab.textContent = 'TOOLS (F10)';
  const el = document.createElement('div'); el.id = 'tt';
  const btn = (a, t) => `<button data-a="${a}">${t}</button>`;
  el.innerHTML = `
  <h4>Report a problem</h4>
  <textarea id="ttNote" placeholder="What is wrong? Where you are is noted when you click in here."></textarea>
  ${btn('save', 'Save note')}${btn('file', `Save into a file...`)}${btn('download', 'Download notes')}${btn('copy', 'Copy all')}${btn('clear', 'Clear notes')}
  <small id="ttSaid"></small>
  <h4>Go to a sea</h4>${SEAS.map(([id, n]) => btn(`sea:${id}`, n)).join('')}<small>Press again for the next harbour there.</small>
  <h4>Weather</h4><div id="ttSky">${Object.keys(SKIES).map((n) => btn(`sky:${n}`, n)).join('')}</div>
  <h4>Money <span id="ttGold"></span></h4>${[100, 1000, 10000].map((n) => btn(`gold:${n}`, `+${n}`)).join('')}
  <h4>Missions</h4><div id="ttQuests"></div>
  <h4>Side missions (ticked = finished)</h4>${SIDE_GOALS.map((s) => `<label><input type="checkbox" data-side="${s.id}"> ${s.title}</label>`).join('')}`;
  document.body.append(el, tab);
  const $ = (s) => el.querySelector(s), said = (t) => { $('#ttSaid').textContent = t; };

  // ---- where she is, for a note
  const where = () => {
    const S = game.ship, x = S.pos.x, z = S.pos.z, isl = game.world.nearest(x, z, 900), d = isl && isl.desc, w = game.weather, g = MAIN_GOALS[state.goals.i];
    const f = (n) => Math.round(n * 10) / 10, mate = game.objectives && game.objectives.mate, prompt = document.getElementById('prompt');
    return [
      `- when: ${new Date().toISOString().slice(0, 19).replace('T', ' ')} UTC, build ${typeof __BUILD_STAMP__ !== 'undefined' ? __BUILD_STAMP__ : '?'}`,
      `- ship: x ${f(x)}, z ${f(z)}, heading ${Math.round(((S.heading * 180 / Math.PI) % 360 + 360) % 360)} deg, speed ${f(S.speed)}; seed ${state.seed}`,
      `- sea: ${waterAtPos(x, z)}; nearest island: ${d ? `${d.name || '(unnamed)'} [${d.id}] ${d.type}, ${d.region}, ${Math.round(Math.hypot(d.x - x, d.z - z))} away${d.handLaid ? ', hand-made' : ''}` : 'none within 900'}`,
      `- screen: ${rt.modal ? `${rt.modal}${rt.harbourIsl ? ` at ${rt.harbourIsl.desc.name} [${rt.harbourIsl.desc.id}], tab ${rt.hbTab}` : ''}` : 'sailing'}`,
      `- camera: pos ${camera.position.toArray().map(f).join(', ')}; looking ${camera.getWorldDirection(camera.position.clone()).toArray().map((n) => Math.round(n * 100) / 100).join(', ')}; window ${innerWidth}x${innerHeight}`,
      `- time: day ${state.dayN} ${WEEK[weekday()]} ${String(Math.floor(state.time * 24)).padStart(2, '0')}:${String(Math.floor(state.time * 1440 % 60)).padStart(2, '0')}${lowWater() ? ', low water' : ''}; weather cloud ${f(w.cloud)} rain ${f(w.rain)} storm ${f(w.storm)} fog ${f(w.fog)}${w.force ? ' (forced)' : ''}; dread ${Math.round((rt.dread || 0) * 100) / 100}`,
      `- state: gold ${state.gold}, hull ${state.hp}, mission ${g ? `${state.goals.i + 1} ${g.id} (${g.title})` : 'all done'}`,
      prompt && prompt.style.display !== 'none' ? `- prompt on screen: ${prompt.innerText.trim()}` : null,
      mate && mate.cur ? `- in the speech box: ${mate.cur.text || mate.cur}` : null,
      errors.length ? `- errors:\n${errors.map((e) => `    - ${e}`).join('\n')}` : '- errors: none seen',
    ].filter(Boolean).join('\n');
  };
  let noted = null, handle = null;
  const writeFile = async () => { const w = await handle.createWritable(); await w.write(document_()); await w.close(); };
  async function save() {
    const t = $('#ttNote').value.trim(); if (!t) { said('Write what is wrong first.'); return; }
    const all = notes(); all.push(`## ${all.length + 1}. ${t.split('\n')[0].slice(0, 80)}\n\n${t}\n\n${noted || where()}`);
    try { localStorage.setItem(NOTES_KEY, JSON.stringify(all)); } catch (e) { said('The browser would not keep it: copy your text.'); return; }
    $('#ttNote').value = ''; noted = null;
    if (!handle) { said(`Note ${all.length} kept in the browser. "Save into a file" or "Download notes" for the file.`); return; }
    try { await writeFile(); said(`Note ${all.length} written to ${handle.name}.`); } catch (e) { said(`Note ${all.length} kept, but the file could not be written: ${e.message}`); }
  }
  function download() {
    const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([document_()], { type: 'text/markdown' })); a.download = FILE; a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 5000); said(`${notes().length} notes downloaded as ${FILE}.`);
  }
  async function pickFile() {
    if (!window.showSaveFilePicker) { download(); return; }
    try { handle = await window.showSaveFilePicker({ suggestedName: FILE }); await writeFile(); said(`Writing to ${handle.name}: every saved note goes in.`); } catch (e) { if (e.name !== 'AbortError') said(e.message); }
  }

  // ---- the seas
  const turn = {}; let harbours = null;
  function sea(id) {
    if (!harbours) {
      harbours = {}; const home = game.world.desc(0, -1);
      for (let cx = -22; cx <= 22; cx++) for (let cz = -23; cz <= 21; cz++) { const d = game.world.desc(cx, cz); if (d && !d.hut && d.type === 'harbour') (harbours[d.region] = harbours[d.region] || []).push(d); }
      for (const L of Object.values(harbours)) L.sort((a, b) => Math.hypot(a.x - home.x, a.z - home.z) - Math.hypot(b.x - home.x, b.z - home.z));
    }
    const L = harbours[id]; if (!L) { said(`No harbour found in ${id}.`); return; }
    const d = L[(turn[id] = ((turn[id] ?? -1) + 1) % L.length)], th = d.dockTh !== undefined ? d.dockTh : Math.atan2(-1 - d.z, -d.x), off = shoreR(d, th) + 24, x = d.x + Math.cos(th) * off, z = d.z + Math.sin(th) * off;
    if (storyR(Math.hypot(x, z)) > gateRadius(state, true) - 20) state.story.free = true;   // past the story's wall: it opens
    if (rt.modal) G.closeModal(true);
    state.story.peakDread = 0;   // a jump is not a voyage: the dread of the furthest water sailed does not come with it
    game.teleport(x, z, Math.atan2(d.x - x, -(d.z - z))); game.ship.speed = 0; rt.yawT = 0; said(`Off ${d.name}.`);
  }

  const ACT = {
    save, file: pickFile, download,
    copy: () => navigator.clipboard.writeText(document_()).then(() => said('All notes copied.'), () => said('The browser would not copy: use Download.')),
    clear: () => { if (confirm('Delete all saved notes?')) { localStorage.removeItem(NOTES_KEY); said('Notes cleared.'); } },
    sea, sky: (n) => { game.weather.force = SKIES[n] ? { ...SKIES[n] } : null; said(`Weather: ${n}.`); },
    gold: (n) => { state.gold += +n; },
    go: (i) => devQuest(+i), done: (i) => devQuest(+i + 1),
  };
  let drawn = '';
  function render() {
    if (!el.classList.contains('open')) return;
    $('#ttGold').textContent = `(${state.gold})`;
    el.querySelectorAll('[data-side]').forEach((c) => { c.checked = !!state.goals.side[c.dataset.side]; });
    if (drawn === String(state.goals.i)) return; drawn = String(state.goals.i);
    $('#ttQuests').innerHTML = MAIN_GOALS.map((g, i) => `<div class="q ${i < state.goals.i ? 'done' : i === state.goals.i ? 'now' : ''}"><span>${i < state.goals.i ? '✓ ' : ''}${i + 1}. ${g.title}</span>${btn(`go:${i}`, i === state.goals.i ? 'now' : 'do this')}${i < state.goals.i ? '' : btn(`done:${i}`, 'finish')}</div>`).join('');
  }
  const toggle = () => { el.classList.toggle('open'); drawn = ''; render(); };
  tab.addEventListener('click', (e) => { e.stopPropagation(); toggle(); tab.blur(); });
  addEventListener('keydown', (e) => { if (e.code === 'F10') { e.preventDefault(); e.stopPropagation(); toggle(); } }, true);
  // nothing done in the panel reaches the game: no steering while you type, no starting the game on a click
  for (const t of ['keydown', 'keyup', 'pointerdown', 'pointerup', 'mousedown', 'wheel']) el.addEventListener(t, (e) => { if (e.code !== 'F10') e.stopPropagation(); });
  el.addEventListener('click', (e) => {
    e.stopPropagation();
    const b = e.target.closest('button[data-a]'); if (!b) return;
    const [a, p] = b.dataset.a.split(':'); b.blur();
    if (!rt.started && !['save', 'file', 'download', 'copy', 'clear'].includes(a)) { said('Start the voyage first.'); return; }
    ACT[a](p); drawn = ''; render();
  });
  el.addEventListener('change', (e) => { const s = e.target.dataset.side; if (!s) return; if (e.target.checked) state.goals.side[s] = true; else delete state.goals.side[s]; e.target.blur(); });
  $('#ttNote').addEventListener('focus', () => { if (!$('#ttNote').value.trim() && rt.started) noted = where(); });
  setInterval(render, 500);
}
