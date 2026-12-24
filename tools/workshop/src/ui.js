// Small helpers shared by the three tools.
export function h(tag, props = {}, ...kids) {
  const m = /^([a-z0-9]+)?((?:\.[\w-]+)*)$/i.exec(tag), e = document.createElement(m[1] || 'div'); if (m[2]) e.className = m[2].slice(1).split('.').join(' ');
  for (const [k, v] of Object.entries(props || {})) { if (v == null || v === false) continue; if (k.startsWith('on')) e.addEventListener(k.slice(2), v); else if (k === 'class') e.className += ` ${v}`; else if (k === 'style') e.style.cssText = v; else if (k in e && k !== 'list' && typeof v !== 'string') e[k] = v; else e.setAttribute(k, v === true ? '' : v); }
  for (const c of kids.flat(3)) if (c != null && c !== false) e.append(c.nodeType ? c : String(c)); return e;
}
export const fill = (el, ...kids) => { el.replaceChildren(...kids.flat(3).filter((x) => x != null && x !== false).map((x) => (x.nodeType ? x : document.createTextNode(String(x))))); return el; };
export const seg = (label, opts, value, pick) => h('fieldset.seg', { 'aria-label': label }, opts.map(([v, t, title]) => h('button', { type: 'button', title, 'aria-pressed': String(v === value), onclick: (e) => { for (const b of e.currentTarget.parentNode.children) b.setAttribute('aria-pressed', String(b === e.currentTarget)); pick(v); } }, t)));
export function slider(label, { min, max, step = 0.01, value, show = (v) => v, on, done }) {
  const out = h('output', {}, show(value)), inp = h('input', { type: 'range', min: String(min), max: String(max), step: String(step), 'aria-label': label }); inp.value = value;
  inp.addEventListener('input', () => { out.textContent = show(+inp.value); on(+inp.value); }); if (done) inp.addEventListener('change', () => done(+inp.value));
  return h('label.slide', {}, h('span', {}, label), inp, out);
}
export const num = (label, value, on, step = 0.1) => { const i = h('input', { type: 'number', step: String(step), 'aria-label': label }); i.value = value; i.addEventListener('change', () => { const v = parseFloat(i.value); if (Number.isFinite(v)) on(v); }); return h('label.num', {}, h('span', {}, label), i); };
let toastT; export function say(text) { let t = document.getElementById('w-say'); if (!t) { t = h('div', { id: 'w-say', role: 'status' }); document.body.append(t); } t.textContent = text; t.dataset.on = '1'; clearTimeout(toastT); toastT = setTimeout(() => { delete t.dataset.on; }, 2600); }
export async function copy(text, what = 'Copied') { try { await navigator.clipboard.writeText(text); say(what); } catch (e) { sheetBox('Copy this', text); } }
export function sheetBox(title, text, extra) {
  const d = h('dialog.sheet', { onclose: () => d.remove() }, h('header', {}, h('h2', {}, title), h('button', { type: 'button', onclick: () => d.close() }, 'Close')), h('textarea', { readOnly: true, 'aria-label': title }), h('footer', {}, extra || null, h('button.main', { type: 'button', onclick: async () => { const ta = d.querySelector('textarea'); ta.select(); try { await navigator.clipboard.writeText(ta.value); say('Copied'); } catch (e) { say('Selected. Press Ctrl+C to copy'); } } }, 'Copy')));
  d.querySelector('textarea').value = text; document.body.append(d); d.showModal(); return d;
}
/** save a file: the published page asks its host, the local one uses a plain link */
export async function save(name, text, type = 'text/plain') {
  try { if (window.claude && window.claude.use) { const dl = await window.claude.use('downloads'); if (dl) { await dl.save({ filename: name, data: new Blob([text], { type }) }); return; } } } catch (e) { return sheetBox(name, text); }
  if (window.claude) return sheetBox(name, text);
  const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([text], { type })); a.setAttribute('download', name); a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 5000);
}
export function openFile(accept = '.json') { return new Promise((res) => { const i = h('input', { type: 'file', accept }); i.addEventListener('change', async () => res(i.files[0] ? { name: i.files[0].name, text: await i.files[0].text() } : null)); i.click(); }); }
