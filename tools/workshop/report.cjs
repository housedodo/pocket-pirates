// npm run workshop:report            what the change now in src/ (or, if there is none, the last commit that touched it) does to play
// npm run workshop:report -- <rev>   the game now against another version (a commit, a tag, a branch)
// npm run workshop:report -- --dir <folder> [rev]   a copy of the game in another folder against a version of it
// Measures both versions in a real browser, one after the other, and writes docs/workshop/impact.json (the Impact tool shows it) and
// impact.md. A measured commit is kept in node_modules/.cache/workshop, so the next report measures only the new version.
const fs = require('fs'), path = require('path'), { execFileSync, spawn } = require('child_process');
const REPO = path.resolve(__dirname, '../..'), CACHE = path.join(REPO, 'node_modules/.cache/workshop'), OUT = path.join(REPO, 'docs/workshop'), git = (...a) => execFileSync('git', a, { cwd: REPO, maxBuffer: 1 << 28 }).toString().trim();
const crypto = require('crypto');
let playwright; try { playwright = require('playwright'); } catch (e) { console.error('This needs Playwright (it is there in the cloud session).'); process.exit(1); }

/** the tool measures: if the way of measuring changes, old measurements are not used */
const how = crypto.createHash('sha1').update(['src/report/probe.js', 'src/objects/catalogue.js', 'src/boot.js', 'src/record.js', 'lib/game-numbers.mjs'].map((f) => fs.readFileSync(path.join(__dirname, f), 'utf8')).join('')).digest('hex').slice(0, 8);
async function measure(game, rev) {
  const port = 5190 + Math.floor(Math.random() * 400), vite = spawn(process.execPath, [path.join(REPO, 'node_modules/vite/bin/vite.js'), '--config', path.join(__dirname, 'vite.config.js')], { cwd: REPO, env: { ...process.env, WORKSHOP_GAME: game, WORKSHOP_REV: rev, WORKSHOP_PORT: String(port) }, stdio: ['ignore', 'pipe', 'pipe'] });
  let log = ''; vite.stdout.on('data', (d) => { log += d; }); vite.stderr.on('data', (d) => { log += d; }); let browser;
  try {
    const t0 = Date.now(); while (!/Local/.test(log)) { if (Date.now() - t0 > 20000 || vite.exitCode !== null) throw new Error('the measuring server did not start:\n' + log.slice(-800)); await new Promise((r) => setTimeout(r, 100)); }
    browser = await playwright.chromium.launch({ args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
    const p = await browser.newPage(); let err = ''; p.on('pageerror', (e) => { err = err || e.stack || String(e); });
    await p.goto(`http://127.0.0.1:${port}/probe.html`); await p.waitForFunction(() => !!(window.__probe || window.__probe_error), null, { timeout: 60000 }).catch((e) => { throw new Error('the game did not start: ' + (err || e.message)); });
    let timer; const late = new Promise((_, no) => { timer = setTimeout(() => no(new Error('measuring took longer than three minutes')), 180000); });
    try { return await Promise.race([p.evaluate(() => window.__probe).catch((e) => { throw new Error('the game could not be measured: ' + e.message); }), late]); } finally { clearTimeout(timer); }
  } finally { if (browser) await browser.close(); vite.kill(); }
}
/** an older version: its src and page, taken out of git into a folder of its own */
async function old(rev) {
  const id = git('rev-parse', '--short', `${rev}^{commit}`), file = path.join(CACHE, `${id}-${how}.json`); if (fs.existsSync(file)) return JSON.parse(fs.readFileSync(file, 'utf8'));
  const dir = fs.mkdtempSync(path.join(require('os').tmpdir(), `workshop-${id}-`)); fs.mkdirSync(CACHE, { recursive: true });   // not under node_modules: code there is not tagged with its lines
  try { const tar = execFileSync('git', ['archive', id, 'src', 'index.html', 'package.json'], { cwd: REPO, maxBuffer: 1 << 30 }); execFileSync('tar', ['-x', '-C', dir], { input: tar, maxBuffer: 1 << 30 }); process.stdout.write(`Measuring ${id}... `); const r = await measure(dir, id); fs.writeFileSync(file, JSON.stringify(r)); console.log('done'); return r; } finally { fs.rmSync(dir, { recursive: true, force: true }); }
}
const changed = (a, b, at = '') => fs.readdirSync(path.join(b, at), { withFileTypes: true }).flatMap((e) => { const f = path.posix.join(at, e.name); if (e.isDirectory()) return changed(a, b, f); const x = path.join(a, f); return fs.existsSync(x) && fs.readFileSync(x).equals(fs.readFileSync(path.join(b, f))) ? [] : ['src/' + f]; });
(async () => {
  const { compare, reportMarkdown, LEVELS } = await import('./src/report/diff.js');
  const dirty = git('status', '--porcelain', '--', 'src', 'index.html') !== '', argv = process.argv.slice(2), di = argv.indexOf('--dir'), dir = di >= 0 ? path.resolve(argv.splice(di, 2)[1] || '.') : null, want = argv.find((a) => !a.startsWith('-')), base = want || (dirty || dir ? 'HEAD' : `${git('log', '-1', '--format=%h', '--', 'src', 'index.html')}~1`), head = git('rev-parse', '--short', 'HEAD');
  const A = await old(base), B = dir ? (process.stdout.write('Measuring the copy... '), await measure(dir, 'copy').then((r) => (console.log('done'), r))) : dirty ? (process.stdout.write('Measuring the game as it is now... '), await measure(REPO, `${head}+`).then((r) => (console.log('done'), r))) : await old('HEAD');
  const files = dir ? changed(path.join(REPO, 'src'), path.join(dir, 'src')) : [...new Set([...git('diff', '--name-only', A.rev, '--', 'src', 'index.html').split('\n'), ...git('ls-files', '--others', '--exclude-standard', '--', 'src').split('\n')])].filter(Boolean);
  const R = compare(A, B, { files, dirty, at: new Date().toISOString().slice(0, 16).replace('T', ' ') });
  fs.mkdirSync(OUT, { recursive: true }); fs.writeFileSync(path.join(OUT, 'impact.json'), JSON.stringify({ at: Date.now(), data: R }) + '\n'); const md = reportMarkdown(R); fs.writeFileSync(path.join(OUT, 'impact.md'), md); console.log('\n' + md);
  const worst = Math.max(-1, ...R.findings.map((f) => f.level)); console.log(worst < 0 ? 'Nothing it measures has changed.' : `Worst: ${LEVELS[worst][0].toLowerCase()}. Written to docs/workshop/impact.md; the Impact tool shows it with maps.`); process.exit(worst === 3 ? 1 : 0);
})().catch((e) => { console.error(e.message || e); process.exit(2); });
