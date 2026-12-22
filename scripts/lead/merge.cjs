// Put the parts that run.sh measured into <dir>/baseline.json.   node scripts/lead/merge.cjs <dir>
const fs = require('fs'), path = require('path'), { execSync } = require('child_process');
const dir = process.argv[2];
const read = (f) => { const p = path.join(dir, f); return fs.existsSync(p) ? fs.readFileSync(p, 'utf8') : null; };
const json = (f) => JSON.parse(read(f) || 'null');
const out = {
  commit: execSync('git rev-parse --short HEAD', { cwd: __dirname }).toString().trim(),
  method: {
    machine: 'headless Chromium, SwiftShader (no graphics card): CPU times are only comparable with runs on the same kind of machine; nothing here is a frame rate',
    clock: 'virtual, 1/30 s a frame, Math.random seeded (scripts/lead/common.cjs)',
    stills: '960x540, game camera, ship lying still, clear weather, HUD hidden, story.free; noon 0.5, dusk 0.74, night 0.0, dread08 = forced 0.8 at noon; triangles and draw calls are the whole frame (scene and post pass)',
    cpu: '300 frames under sail after 600 frames of warm-up, two separate runs. Wake counts every Wake.update (other ships too), so Traffic includes their share. Ocean.update only moves the mesh: the sea is cost on the graphics card, not measured',
  },
  places: {}, countsRepeat: {}, cpu: {}, isles: {},
};
for (const k of ['tama', 'monay', 'ribcage', 's3']) {
  const a = json(`head/stills_${k}.json`), b = json(`head/counts_${k}.json`);
  if (!a) continue;
  out.places[k] = a;
  if (b) out.countsRepeat[k] = Object.keys(a.shots).every((c) => a.shots[c].triangles === b.shots[c].triangles && a.shots[c].drawCalls === b.shots[c].drawCalls) ? 'same triangles and draw calls' : b.shots;
}
for (const k of ['tama', 's3']) out.cpu[k] = [json(`head/cpu_${k}.json`), json(`head2/cpu_${k}.json`)].filter(Boolean);
for (const [name, sub, txt] of [['head', 'head', 'isle_head.txt'], ['31aa3f6', 'at31', 'isle_31.txt']]) {
  const i = json(`${sub}/isles.json`), t = read(txt);
  if (i || t) out.isles[name] = { isle_checks: t && t.trim().split('\n'), seed1337: i };
}
fs.writeFileSync(path.join(dir, 'baseline.json'), JSON.stringify(out, null, 1) + '\n');
console.log('wrote', path.join(dir, 'baseline.json'));
