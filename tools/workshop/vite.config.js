// The Workshop: four tools round the game's own code (objects, story, impact, voyage). See README.md in this folder.
//   npm run workshop          opens it on http://127.0.0.1:5180
//   npm run workshop:build    a static copy in tools/workshop/dist
import { fileURLToPath } from 'node:url';
import path from 'node:path';
import fs from 'node:fs';
import { execSync, execFileSync } from 'node:child_process';
import { gameNumbers } from './lib/game-numbers.mjs';

const HERE = path.dirname(fileURLToPath(import.meta.url));
// WORKSHOP_GAME: another checkout of the game to read instead (the impact report builds one page per version)
const GAME = path.resolve(process.env.WORKSHOP_GAME || path.join(HERE, '../..'));
const SHEETS = path.resolve(HERE, '../../docs/workshop');
let rev = process.env.WORKSHOP_REV || '?'; if (rev === '?') try { rev = execSync('git rev-parse --short HEAD', { cwd: GAME, stdio: ['ignore', 'pipe', 'ignore'] }).toString().trim(); } catch (e) { /* not a checkout */ }

/** every `X.box(` (cyl, blob, gable, quad, tri) in the game's code becomes `__at(X, "file:line").box(`: each piece of a model then knows
 *  the line that made it. Only in the workshop's copy; the game's own build never sees this. */
function sourceTagger() {
  const RE = /(^|[^\w$.)\]])((?:[A-Za-z_$][\w$]*)(?:\.[A-Za-z_$][\w$]*)*)\.(box|cyl|blob|gable|quad|tri)\(/g;
  const root = path.join(GAME, 'src') + path.sep;
  return {
    name: 'workshop-source-tagger', enforce: 'pre',
    transform(code, id) {
      const f = id.split('?')[0];
      if (!f.startsWith(root) || !f.endsWith('.js') || f.endsWith(`${path.sep}builder.js`)) return null;
      const rel = path.relative(GAME, f).split(path.sep).join('/');
      const out = code.split('\n').map((line, i) => (/^\s*(\/\/|\*|\/\*)/.test(line) ? line
        : line.replace(RE, (m, pre, obj, fn) => (obj === 'super' || obj === 'this' ? m : `${pre}__at(${obj},"${rel}:${i + 1}").${fn}(`)))).join('\n');
      return out === code ? null : { code: out, map: null };
    },
  };
}
/** the game's page, as text (boot.js) */
const gamePage = () => ({ name: 'workshop-gamepage', resolveId: (id) => (id === 'virtual:gamepage' ? '\0gamepage' : null), load: (id) => (id === '\0gamepage' ? `export default ${JSON.stringify(fs.readFileSync(path.join(GAME, 'index.html'), 'utf8'))}` : null) });
/** what the story and the voyage tool take from the live game (lib/<name>.mjs, run on its own so its stand-in page never touches Vite's process) */
function facts(name, script) {
  const ID = `\0${name}`; let kept = null;
  return {
    name: `workshop-${name}`, resolveId: (id) => (id === `virtual:${name}` ? ID : null),
    load(id) { if (id !== ID) return null; kept = kept || execFileSync(process.execPath, [path.join(HERE, script), GAME], { maxBuffer: 1 << 26, stdio: ['ignore', 'pipe', 'inherit'] }).toString(); return `export default ${kept}`; },
    handleHotUpdate({ file, server }) { if (!file.startsWith(path.join(GAME, 'src') + path.sep)) return; kept = null; const m = server.moduleGraph.getModuleById(ID); if (m) server.moduleGraph.invalidateModule(m); },
  };
}
/** the numbers of this version of the game, and the last impact report, for a page that has no file system */
const numbers = () => ({ name: 'workshop-numbers', resolveId: (id) => (id === 'virtual:numbers' || id === 'virtual:lastreport' ? '\0' + id : null), load: (id) => {
  if (id === '\0virtual:numbers') return `export default ${JSON.stringify(gameNumbers(path.join(GAME, 'src')))}`;
  if (id === '\0virtual:lastreport') { const f = path.join(SHEETS, 'impact.json'); return `export default ${fs.existsSync(f) ? fs.readFileSync(f, 'utf8') : 'null'}`; } return null;
} });
/** the dev server keeps saved sheets as files in docs/workshop, so they can be committed and read by whoever does the work */
function sheetStore() {
  const safe = (n) => /^[a-z0-9][a-z0-9_-]{0,60}$/i.test(n);
  return {
    name: 'workshop-sheets',
    configureServer(server) {
      server.middlewares.use('/__sheets', (req, res) => {
        const name = decodeURIComponent((req.url || '/').split('?')[0].slice(1));
        const send = (code, body) => { res.statusCode = code; res.setHeader('content-type', 'application/json'); res.end(JSON.stringify(body)); };
        if (req.method === 'GET' && !name) return send(200, fs.existsSync(SHEETS) ? fs.readdirSync(SHEETS).filter((f) => f.endsWith('.json')).map((f) => f.slice(0, -5)) : []);
        if (!safe(name)) return send(400, { error: 'bad name' });
        const file = path.join(SHEETS, `${name}.json`);
        if (req.method === 'GET') return fs.existsSync(file) ? send(200, JSON.parse(fs.readFileSync(file, 'utf8'))) : send(404, null);
        if (req.method !== 'POST' || !/json/.test(req.headers['content-type'] || '')) return send(405, { error: 'POST json' });
        let body = ''; req.on('data', (c) => { body += c; if (body.length > 8e6) req.destroy(); });
        req.on('end', () => { try { const j = JSON.parse(body); fs.mkdirSync(SHEETS, { recursive: true }); fs.writeFileSync(file, JSON.stringify(j, null, 1) + '\n'); send(200, { ok: true }); } catch (e) { send(400, { error: String(e) }); } });
      });
    },
  };
}
export default {
  root: HERE, cacheDir: path.resolve(HERE, '../../node_modules/.cache/workshop/vite'), base: './', publicDir: false,
  resolve: { alias: { '@game': path.join(GAME, 'src') }, dedupe: ['three'] },
  server: { port: +process.env.WORKSHOP_PORT || 5180, strictPort: true, hmr: process.env.WORKSHOP_PORT ? false : undefined, host: '127.0.0.1', fs: { allow: [path.resolve(HERE, '../..'), GAME] } },
  build: { outDir: process.env.WORKSHOP_OUT || path.join(HERE, 'dist'), emptyOutDir: true, target: 'es2020', chunkSizeWarningLimit: 4000 },
  define: { __BUILD_STAMP__: JSON.stringify(rev), __WORKSHOP_REV__: JSON.stringify(rev) },
  plugins: [gamePage(), facts('storyfacts', 'lib/story-facts.mjs'), facts('voyagefacts', 'lib/voyage-facts.mjs'), numbers(), sourceTagger(), sheetStore()],
};
