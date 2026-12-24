// Loads the game's own modules in Node, without a browser, so a check can read the live goals, clues, seats and endings instead of a copy.
// Nothing is drawn: the page the modules expect is a stand-in that answers everything with itself.
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { createServer } from 'vite';

export const REPO = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../..');
function standIn() {
  const own = Object.create(null);
  const p = new Proxy(function () {}, {
    get: (t, k) => {
      if (k in own) return own[k];
      if (k === Symbol.toPrimitive) return () => 0;
      if (k === Symbol.iterator) return function* () {};
      if (k === 'then') return undefined;
      if (k === 'length' || k === 'width' || k === 'height') return 0;
      if (k === 'getParameter') return () => 'WebGL 2.0';   // enough for three.js to make a renderer that never draws
      if (k === 'data') return new Uint8ClampedArray(4 * 512 * 512);
      return standIn();
    },
    set: (t, k, v) => { own[k] = v; return true; },
    apply: () => standIn(), construct: () => standIn(), has: () => true,
  });
  return p;
}
function set(name, value) { Object.defineProperty(globalThis, name, { value, configurable: true, writable: true }); }

export async function openGame(root = REPO) {
  set('window', globalThis); set('self', globalThis);
  set('document', standIn()); set('navigator', { userAgent: 'node', maxTouchPoints: 0, getGamepads: () => [] });
  set('location', { search: '', hash: '', href: 'http://localhost/', pathname: '/', protocol: 'http:' });
  const kept = new Map(), store = { getItem: (k) => (kept.has(k) ? kept.get(k) : null), setItem: (k, v) => kept.set(k, String(v)), removeItem: (k) => kept.delete(k) };
  set('localStorage', store); set('sessionStorage', store);
  for (const n of ['Image', 'Audio', 'AudioContext', 'OffscreenCanvas', 'MutationObserver', 'ResizeObserver', 'HTMLElement']) if (!globalThis[n]) set(n, standIn());
  set('addEventListener', () => {}); set('removeEventListener', () => {}); set('matchMedia', () => ({ matches: false, addEventListener() {} }));
  set('requestAnimationFrame', () => 0); set('innerWidth', 1280); set('innerHeight', 720); set('devicePixelRatio', 1);
  const vite = await createServer({ configFile: false, root, server: { middlewareMode: true, hmr: false, ws: false, watch: null }, appType: 'custom', logLevel: 'silent', optimizeDeps: { noDiscovery: true }, resolve: { alias: { '@game': path.join(root, 'src') } } });
  await vite.ssrLoadModule('/src/core/state.js');
  return { vite, load: (m) => vite.ssrLoadModule(m.startsWith('/') ? m : `/src/${m}`), close: () => vite.close() };
}
