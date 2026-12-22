"""The 16 baseline stills on one sheet, at the game's own 480x270 pixels (the stills are 2x, so nearest-neighbour loses nothing).
python3 scripts/lead/sheet.py <dir of stills> <out.png>"""
import sys
from PIL import Image, ImageDraw
src, out = sys.argv[1], sys.argv[2]
sheet = Image.new('RGB', (480 * 4, 270 * 4))
d = ImageDraw.Draw(sheet)
for row, place in enumerate(['tama', 'monay', 'ribcage', 's3']):
    for col, cond in enumerate(['noon', 'dusk', 'night', 'dread08']):
        x, y, name = col * 480, row * 270, f'{place}_{cond}'
        sheet.paste(Image.open(f'{src}/{name}.png').convert('RGB').resize((480, 270), Image.NEAREST), (x, y))
        d.rectangle([x, y, x + 7 * len(name) + 8, y + 13], fill=(0, 0, 0))
        d.text((x + 4, y + 1), name, fill=(255, 230, 120))
sheet.save(out, optimize=True)
print('wrote', out, sheet.size)
