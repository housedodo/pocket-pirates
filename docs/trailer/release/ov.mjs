// Renders the two overlays (the title, the long cut's end card) to transparent 1920x1080 PNGs in OUT/..
import { createRequire } from 'module'; import path from 'path'; import { fileURLToPath } from 'url';
const pw = createRequire(import.meta.url)('playwright');
const HERE = path.dirname(fileURLToPath(import.meta.url)), D = path.dirname(process.env.OUT || '/tmp/hoist-trailer/frames');
const b = await pw.chromium.launch({ executablePath: '/opt/pw-browsers/chromium', args: ['--no-sandbox', '--allow-file-access-from-files'] });
const p = await b.newPage({ viewport: { width: 1920, height: 1080 } });
p.on('pageerror', (e) => console.log('ERR', e.message));
await p.goto(`file://${HERE}/overlays.html`);
await p.waitForSelector('body[data-ready]'); await p.waitForTimeout(600);
for (const id of ['title', 'end']) await p.locator('#' + id).screenshot({ path: `${D}/ov-${id}.png`, omitBackground: true });
await b.close();
