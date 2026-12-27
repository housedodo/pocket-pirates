// A voyage saved before the seas were drawn apart (layout.js), carried onto the new map. Run once, from state.js.
import { warp } from '../layout.js';

export function carryOver(state) {
  const st = state.story;
  const spot = (p) => { if (p && Number.isFinite(p.x) && Number.isFinite(p.z)) Object.assign(p, warp(p.x, p.z)); return p; };
  // islands the captain knows, as they lay: things beside one keep their place beside it
  const known = Object.values(state.discovered || {}).filter((e) => e && Number.isFinite(e.x)).map((e) => ({ x: e.x, z: e.z }));
  const beside = (p, reach = 90) => {
    if (!p || !Number.isFinite(p.x)) return p;
    let c = null, bd = reach;
    for (const k of known) { const d = Math.hypot(k.x - p.x, k.z - p.z); if (d < bd) { bd = d; c = k; } }
    if (!c) return spot(p);
    const n = warp(c.x, c.z); p.x += n.x - c.x; p.z += n.z - c.z; return p;
  };
  beside(state.pos);
  for (const f of ['job', 'passenger']) beside(state[f]);
  for (const q of state.quests || []) {
    if (!q) continue;
    if (q.center) { const c = q.center, n = warp(c.x, c.z), dx = n.x - c.x, dz = n.z - c.z; for (const k of q.crates || []) { k.x += dx; k.z += dz; } q.center = n; }
    beside(q);
  }
  beside(st.check); beside(st.ownyard); spot(st.reefStake);
  for (const list of [st.pins, st.bearings, state.board && state.board.guess, st.drift && st.drift.thrown]) for (const p of list || []) spot(p);
  if (st.colour) { beside(st.colour.src); for (const p of st.colour.patches || []) beside(p); }
  for (const t of Object.values(st.tp || {})) { if (!t) continue; spot(t.site); spot(t.target); }
  for (const h of Object.values(st.slickHit || {})) spot(h);
  if (st.edgeRun && st.edgeRun.c) { const n = warp(st.edgeRun.c[0], st.edgeRun.c[1]); st.edgeRun.c = [n.x, n.z]; }
  // the chart's books last: the moves above read where the islands lay
  for (const book of [state.discovered, state.rumoured]) for (const e of Object.values(book || {})) spot(e);
}
