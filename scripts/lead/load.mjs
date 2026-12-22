// Loads the game's world module in Node (no browser), for the checks on island sizes. `search` stands for the page's URL flags.
import { createServer } from 'vite';
import { fileURLToPath } from 'node:url';

export const ROOT = fileURLToPath(new URL('../..', import.meta.url));

function stubs() {
  const ctx = () => new Proxy({}, {
    get: (t, k) => k in t ? t[k] : k === 'getImageData' || k === 'createImageData' ? (a, b, w, h) => ({ data: new Uint8ClampedArray(4 * (w || a) * (h || b)), width: w || a, height: h || b })
      : k === 'measureText' ? () => ({ width: 0 }) : k === 'createLinearGradient' || k === 'createRadialGradient' || k === 'createPattern' ? () => ({ addColorStop() {} }) : () => {},
    set: (t, k, v) => { t[k] = v; return true; },
  });
  const el = () => ({ width: 1, height: 1, style: { setProperty() {}, removeProperty() {} }, dataset: {}, remove() {}, insertAdjacentHTML() {}, append() {}, classList: { add() {}, remove() {}, toggle() {} }, getContext: ctx, appendChild() {}, addEventListener() {}, removeEventListener() {}, setAttribute() {}, getAttribute: () => null, getBoundingClientRect: () => ({ left: 0, top: 0, width: 1, height: 1 }), focus() {}, blur() {}, toDataURL: () => '' });
  const one = () => { const n = el(); n.querySelector = one; n.querySelectorAll = () => []; return n; };
  globalThis.window = globalThis;
  globalThis.document = { createElement: one, createElementNS: one, getElementById: one, querySelector: one, querySelectorAll: () => [], addEventListener() {}, removeEventListener() {}, body: one(), documentElement: one(), head: one() };
  globalThis.localStorage = { getItem: () => null, setItem() {}, removeItem() {} };
  globalThis.sessionStorage = globalThis.localStorage;
  globalThis.addEventListener = () => {};
  globalThis.removeEventListener = () => {};
}

// the renderer needs a real WebGL context; nothing checked here draws, so it is left out
const noRenderer = {
  name: 'no-renderer', enforce: 'pre',
  load(id) { if (id.endsWith('/src/core/engine.js')) return 'export const canvas = {}, renderer = {}, post = {}, scene = {}, camera = {}, ocean = {}, sky = {}; export function resize() {}'; },
};

export async function load(search = '') {
  stubs();
  globalThis.location = { search, href: 'http://x/' + search, hostname: 'x' };
  const server = await createServer({ root: ROOT, configFile: false, plugins: [noRenderer], logLevel: 'error', server: { middlewareMode: true, hmr: false, ws: false, watch: null }, optimizeDeps: { noDiscovery: true, include: [] }, appType: 'custom' });
  const mod = (p) => server.ssrLoadModule('/src/' + p);
  const W = await mod('world.js');
  return { W, mod, close: () => server.close() };
}
