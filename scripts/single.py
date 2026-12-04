"""Build the single-file games from dist/ (run after `npx vite build`):  python3 scripts/single.py
  pocket-pirates-demo.html  for playing and sharing: sound on (without the dread-stage cues), no mixer, no test tools
  pocket-pirates-demo-silent.html  the demo with no sound at all (no files, no synth), small
  pocket-pirates-dev.html   for working: every sound in public/audio + volumes.json, the mixer (F8) and test tools on
  pocket-pirates-full.html  for playtesting the whole game: every sound, no mixer, no test tools, URL flags ignored
  pocket-pirates-mobile.html  the full game for phones (touch controls always on, a smaller interface, pinch to zoom)
With names (demo, silent, dev, full) only those are built, e.g. `python3 scripts/single.py full`."""
import base64, json, os, re, sys

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
P = lambda p: os.path.join(ROOT, 'dist', p.lstrip('./'))
b64 = lambda path: base64.b64encode(open(path, 'rb').read()).decode()
MIME = {'.ogg': 'audio/ogg', '.mp3': 'audio/mpeg', '.wav': 'audio/wav'}

h = open(P('index.html')).read()
# sounds: one data URI per cue (same priority as the game: ogg, then mp3, then wav)
adir, sounds = os.path.join(ROOT, 'public', 'audio'), {}
for ext in ['.wav', '.mp3', '.ogg']:
    for f in sorted(os.listdir(adir)):
        if f.endswith(ext):
            sounds[f[:-len(ext)]] = f'data:{MIME[ext]};base64,{b64(os.path.join(adir, f))}'
# stems kept on disk for the trailer scripts but no longer played by the game (the night's pluck, owner 2026-12-04): not shipped
for k in ('n1_pluck', 'nd_pluck'): sounds.pop(k, None)
vpath = os.path.join(adir, 'volumes.json')
volumes = json.load(open(vpath)) if os.path.exists(vpath) else {}
def build(boot):
  out = re.sub(r'<script type="module" crossorigin src="([^"]+)"></script>',
               lambda m: boot + '<script type="module">' + open(P(m.group(1))).read().replace('</script', '<\\/script') + '</script>', h)
  out = re.sub(r'<link rel="stylesheet" crossorigin href="([^"]+)">', lambda m: '<style>' + open(P(m.group(1))).read() + '</style>', out)
  return re.sub(r'url\((fonts/[^)]+\.woff2)\)', lambda m: 'url(data:font/woff2;base64,' + b64(os.path.join(ROOT, 'public', m.group(1))) + ')', out)

# cues the demo never plays (no dread there): not shipped in the demo file
DEMO_SKIP = {'deepbell', 's2_bass', 's2_drums', 's2_guitar', 's2_pluck', 'nd_shaperbox', 'nd_strings', 'nd_bell', 'nd_pad', 's3_bass', 's3_bell', 's3_pluck', 's5_drone', 's5_bell', 's5_drums', 'dark_drone', 'rustling_dark'}   # keep in step with DEMO_SKIP in src/audio.js
demo_sounds = {k: v for k, v in sounds.items() if k not in DEMO_SKIP}
for name, boot in [
    ('pocket-pirates-demo.html', f"<script>window.__BUILD='demo';window.__AUDIO={json.dumps(demo_sounds)};window.__VOLUMES={json.dumps(volumes)};</script>"),
    ('pocket-pirates-demo-silent.html', "<script>window.__BUILD='demo';window.__SILENT=true;window.__AUDIO={};window.__VOLUMES={};</script>"),
    ('pocket-pirates-dev.html', f"<script>window.__BUILD='dev';window.__AUDIO={json.dumps(sounds)};window.__VOLUMES={json.dumps(volumes)};</script>"),
    ('pocket-pirates-full.html', f"<script>window.__BUILD='full';window.__AUDIO={json.dumps(sounds)};window.__VOLUMES={json.dumps(volumes)};</script>"),
    ('pocket-pirates-mobile.html', f"<script>window.__BUILD='full';window.__MOBILE=true;window.__AUDIO={json.dumps(sounds)};window.__VOLUMES={json.dumps(volumes)};</script>"),   # the full game for phones: touch controls, a smaller interface, pinch to zoom
]:
  want = sys.argv[1:]
  if want and not any(name == f'pocket-pirates-{w}.html' or (w == 'silent' and name.endswith('demo-silent.html')) for w in want): continue
  out = build(boot)
  open(os.path.join(ROOT, name), 'w').write(out)
  print(f'{name}: {len(out) / 1e6:.1f} MB')
print(f'({len(sounds)} sounds in the dev build, {len(demo_sounds)} in the demo, {len(volumes)} volume settings)')
