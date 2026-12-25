# python3 scripts/cat_sprites.py: the white cat's sprites (docs/sprites), from her model (cat_sprites.mjs). Transparent; 64 px a cell, and the same 8 times as large
import base64, json, os, subprocess, tempfile
from PIL import Image
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); OUT = os.path.join(ROOT, 'docs/sprites'); os.makedirs(OUT, exist_ok=True)
with tempfile.TemporaryDirectory() as t:
    subprocess.run(['node', os.path.join(ROOT, 'scripts/cat_sprites.mjs'), t], check=True); d = json.load(open(os.path.join(t, 'white_cat.json')))
N = d['N']; cells = {k: Image.frombytes('RGBA', (N, N), base64.b64decode(v)) for k, v in d['out'].items()}
sheet = Image.new('RGBA', (N * 4, N * 2))
for i, im in enumerate(cells.values()): sheet.paste(im, (i % 4 * N, i // 4 * N))
sheet.save(f'{OUT}/white_cat_sheet_64.png'); sheet.resize((N * 32, N * 16), Image.NEAREST).save(f'{OUT}/white_cat_sheet.png')
cells['sit'].resize((N * 16, N * 16), Image.NEAREST).save(f'{OUT}/white_cat.png')
print({k: im.getbbox() for k, im in cells.items()})
