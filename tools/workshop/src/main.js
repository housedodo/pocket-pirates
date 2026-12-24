// The Workshop's frame: four tools on one page, each loaded when first opened.
import './style.css';
import { h, fill } from './ui.js';
const TOOLS = { objects: ['Objects', () => import('./objects/view.js').then((m) => m.mountObjects)], story: ['Story', () => import('./story/view.js').then((m) => m.mountStory)], impact: ['Impact', () => import('./report/view.js').then((m) => m.mountImpact)], voyage: ['Voyage', () => import('./voyage/view.js').then((m) => m.mountVoyage)] };
const main = document.getElementById('w-main'), nav = document.getElementById('w-nav'), open = {}; let cur = null;
fill(nav, Object.entries(TOOLS).map(([id, [name]]) => h('a', { href: `#${id}`, 'data-id': id }, name)));
async function go() {
  const id = TOOLS[location.hash.slice(1)] ? location.hash.slice(1) : 'objects'; if (cur === id) return;
  if (cur && open[cur]) { open[cur].box.hidden = true; const t = await open[cur].tool; t && t.hide && t.hide(); } cur = id;
  for (const a of nav.children) a.toggleAttribute('aria-current', a.dataset.id === id);
  if (!open[id]) { const box = h('div.tool', { id: `w-${id}` }); main.append(box); open[id] = { box, tool: TOOLS[id][1]().then((m) => m(box)).catch((e) => { console.error(e); fill(box, h('p.wait', {}, `This tool did not start: ${e.message}`)); }) }; }
  open[id].box.hidden = false; const t = await open[id].tool; if (cur === id && t && t.show) t.show();
}
window.addEventListener('hashchange', go); go();
