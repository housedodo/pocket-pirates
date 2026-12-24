// Starts the game's own modules outside the game. Nothing is copied: the models, materials, light, sea and collision rules are the
// files in src/. The game reads its page (index.html) when its modules load, so its page is kept in a detached document and lookups that
// the workshop's own page cannot answer fall through to it.
import html from 'virtual:gamepage';
import * as THREE from 'three';
import { recordParts } from './record.js';

let started = null;
export function bootGame() {
  return started || (started = start());
}
async function start() {
  const doc = new DOMParser().parseFromString(html, 'text/html');
  for (const s of doc.querySelectorAll('script,style,link')) s.remove();
  const own = document.getElementById.bind(document), qs = document.querySelector.bind(document), qsa = document.querySelectorAll.bind(document);
  const box = document.createElement('div'); box.hidden = true; box.id = 'w-gamepage'; box.append(...doc.body.childNodes);
  const gc = box.querySelector('#game'); if (gc) gc.remove();
  function shelf(id) { return box.querySelector(`#${CSS.escape(id)}`); }
  document.getElementById = (id) => own(id) || shelf(id);
  document.querySelector = (s) => qs(s) || safe(() => box.querySelector(s));
  document.querySelectorAll = (s) => { const r = qsa(s); return r.length ? r : safe(() => box.querySelectorAll(s)) || r; };
  const { Builder } = await import('@game/builder.js');
  recordParts(Builder, THREE);
  await import('@game/core/state.js');   // first, as in the game: its files import each other in a ring, so the order matters
  const [engine, psx, world, runtime, st, palette, day, painted, ocean, ship, solids, fl, tex, util] = await Promise.all([
    import('@game/core/engine.js'), import('@game/psx.js'), import('@game/world.js'), import('@game/core/runtime.js'), import('@game/core/state.js'),
    import('@game/palette.js'), import('@game/daynight.js'), import('@game/painted.js'), import('@game/ocean.js'), import('@game/ship.js'),
    import('@game/solids.js'), import('@game/float.js'), import('@game/textures.js'), import('@game/util.js')]);
  return { THREE, Builder, engine, psx, world, runtime, st, palette, day, painted, ocean, ship, solids, float: fl, tex, util };
}
const safe = (f) => { try { return f(); } catch (e) { return null; } };
