// Dev hooks and small shared helpers for the wordless beats of the deep places (cistern in deepforms.js, the four in megaliths.js).
// Every beat registers a test call here: __game.deep('cistern-wider'), ... ; __game.deep() lists them. Dev builds only (goDeep exists).
export const DEEP_DEV = {};
let installed = false;
export function deepDevInstall() {
  if (installed || typeof window === 'undefined' || !window.__game || !window.__game.goDeep) return;
  installed = true;
  window.__game.deep = (k, a) => { const f = DEEP_DEV[k]; if (!f) return Object.keys(DEEP_DEV); f(a); return k; };
}
export const OFF = () => typeof window !== 'undefined' && window.__BUILD === 'demo';
