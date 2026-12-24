// The numbers that decide how the game plays, read out of the source text of one version of the game. NAMED ones have a plain meaning and
// a file; every other constant written in capitals is kept too, so a changed number is never missed, only described less well.
import fs from 'node:fs';
import path from 'node:path';

export const NAMED = [
  // [key, area, what it is, file, pattern with the number in brackets, unit]
  ['ship.radius', 'Collision', "The Gull's own collision circle", 'main.js', /world\.collide\(ship\.pos, ([\d.]+)\)/],
  ['shore.grow', 'Collision', 'How far past the drawn shore the ship is stopped (times the radius)', 'world.js', /shoreR\(d, Math\.atan2\(dz, dx\)\) \* ([\d.]+) \+ radius/],
  ['pier.r', 'Collision', 'Half width of a pier the ship hits', 'world.js', /ax, az, hl: \(z1 - z0\) \/ 2, r: ([\d.]+) \}\]/],
  ['jetty.r', 'Collision', 'Half width of a side jetty the ship hits', 'world.js', /hl: \(j\.z1 - j\.z0\) \/ 2, r: ([\d.]+) \}/],
  ['quay.r', 'Collision', 'How far a quay place reaches past its half width', 'world.js', /r: p\.w \/ 2 \+ ([\d.]+) \}/],
  ['reach.pier', 'Interaction', 'E works this far from a pier', 'systems/interact.js', /d\.z \+ dk\.z\)\) < ([\d.]+)\)/],
  ['reach.hut', 'Interaction', 'E works this far from the hut', 'systems/interact.js', /const hi = G\.world\.nearest\([^)]*?, ([\d.]+)\)/],
  ['reach.landmark', 'Interaction', 'E works this far from a hand-made place', 'systems/interact.js', /const lmI = G\.world\.nearest\([^)]*?, ([\d.]+)\)/],
  ['reach.treasure', 'Interaction', 'E works this far from a treasure isle', 'systems/interact.js', /([\d.]+), \['treasure'\]/],
  ['reach.fruit', 'Interaction', 'E works this far from a fruit isle', 'systems/interact.js', /([\d.]+), \['jungle', 'sandbar'\]/],
  ['reach.hail', 'Interaction', 'E works this far from a passing ship', 'systems/interact.js', /nearestHail\([^)]*?, ([\d.]+)\)/],
  ['reach.board', 'Interaction', 'E boards a beaten ship from this far', 'systems/interact.js', /s\.z - G\.ship\.pos\.z\) < ([\d.]+)\) return \{ kind: 'board'/],
  ['reach.lamp', 'Interaction', 'E relights a lamp from this far', 'systems/interact.js', /const li = G\.world\.nearest\([^)]*?, ([\d.]+)\)/],
];
const LINE = /^\s*(?:export )?(?:const|let) (.+)$/, NUM = /(?:^|, )([A-Z][A-Z0-9_]{2,}) = (-?\d*\.?\d+(?:e-?\d+)?)(?=\s*[,;]|\s*$|\s*\/\/)/g, OBJ = /(?:^|, )([A-Z][A-Z0-9_]{2,}) = \{([^{}]*)\}/g, ARR = /(?:^|, )([A-Z][A-Z0-9_]{2,}) = \[([-\d., ]+)\]/g;

export function gameNumbers(src) {
  const out = { named: {}, other: {} }, text = {};
  const read = (f) => (f in text ? text[f] : (text[f] = fs.existsSync(path.join(src, f)) ? fs.readFileSync(path.join(src, f), 'utf8') : ''));
  for (const [key, area, what, file, re] of NAMED) { const m = re.exec(read(file)); out.named[key] = { area, what, file, v: m ? +m[1] : null }; }
  const walk = (dir) => { for (const e of fs.readdirSync(path.join(src, dir), { withFileTypes: true }).sort((a, b) => (a.name < b.name ? -1 : 1))) { const f = path.posix.join(dir, e.name); if (e.isDirectory()) walk(f); else if (f.endsWith('.js') && !/devstudio|studio|mixer|_data|_sheet/.test(f)) one(f); } };
  const one = (f) => {
    for (const raw of read(f).split('\n')) {
      const m = LINE.exec(raw); if (!m) continue; const note = (/\/\/\s*(.+)$/.exec(raw) || [])[1] || ''; const put = (k, v) => { out.other[`${f} ${k}`] = { v, note: note.slice(0, 160) }; }; let x;
      for (NUM.lastIndex = 0; (x = NUM.exec(m[1]));) put(x[1], +x[2]);
      for (ARR.lastIndex = 0; (x = ARR.exec(m[1]));) put(x[1], x[2].replace(/\s/g, ''));
      for (OBJ.lastIndex = 0; (x = OBJ.exec(m[1]));) for (const p of x[2].split(',')) { const y = /^\s*'?([\w-]+)'?: (-?\d*\.?\d+)\s*$/.exec(p); if (y) put(`${x[1]}.${y[1]}`, +y[2]); }
    }
  };
  walk('.'); return out;
}
