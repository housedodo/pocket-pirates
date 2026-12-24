// Where sheets are kept: always in this browser; on the published page also in its private database (so Claude can read them back); on the
// dev server also as files in docs/workshop.
let db = null, dbTried = false; const timers = {};
const LS = 'hoist-workshop:';
async function getDb() { if (dbTried) return db; dbTried = true; try { if (window.claude && window.claude.use) db = await window.claude.use('db'); } catch (e) { db = null; } return db; }
const local = { get(k) { try { return JSON.parse(localStorage.getItem(LS + k)); } catch (e) { return null; } }, set(k, v) { try { localStorage.setItem(LS + k, JSON.stringify(v)); return true; } catch (e) { return false; } } };
const dev = import.meta.env.DEV;
export async function load(name) {
  const mine = local.get(name); let best = mine;
  const newer = (x) => { if (x && (!best || (x.at || 0) > (best.at || 0))) best = x; };
  if (dev) try { const r = await fetch(`/__sheets/${name}`); if (r.ok) newer(await r.json()); } catch (e) { /* offline */ }
  const d = await getDb(); if (d) try { const s = await d.doc(`sheets/${name}`).get(); if (s.exists) { const j = s.data(); newer({ at: j.at, data: JSON.parse(j.json) }); } } catch (e) { console.warn('db', e); }
  return best ? best.data : null;
}
/** keep a sheet; writes are gathered so a dragged slider is one save */
export function keep(name, data, onState = () => {}) {
  const rec = { at: Date.now(), data }; const ok = local.set(name, rec); onState(ok ? 'Saved in this browser' : 'Not saved: this browser refuses storage');
  clearTimeout(timers[name]); timers[name] = setTimeout(async () => {
    if (dev) try { const r = await fetch(`/__sheets/${name}`, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(rec) }); if (r.ok) onState(`Saved to docs/workshop/${name}.json`); } catch (e) { /* offline */ }
    const d = await getDb(); if (d) try { await d.doc(`sheets/${name}`).set({ at: rec.at, json: JSON.stringify(data) }); onState('Saved. Claude can read it'); } catch (e) { onState('Saved in this browser only'); }
  }, 900);
}
