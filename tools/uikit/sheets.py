#!/usr/bin/env python3
"""Labelled sheets and a text copy of the sprites, from what export.cjs wrote.   python3 tools/uikit/sheets.py <out>"""
import json, os, sys
from PIL import Image, ImageDraw, ImageFont
OUT = sys.argv[1]
S = json.load(open(f'{OUT}/sprites.json'))
def font(n):
    for f in ('/usr/share/fonts/truetype/dejavu/DejaVuSansMono.ttf',):
        if os.path.exists(f): return ImageFont.truetype(f, n)
    return ImageFont.load_default(n)
F, H = font(15), font(26)
NAVY, PAPER = ((27, 21, 56), (244, 234, 208)), ((231, 213, 168), (58, 34, 16))
SHEETS = [  # file, title, groups: (group, heading, scale, theme)
  ('1_icons', 'HOIST UI: icons', [('hud', 'HUD', 6, NAVY), ('icons', 'Icons in text, menus and buttons (7x7)', 8, PAPER), ('board', 'Notice board (8x8)', 8, PAPER), ('chart', 'Sea chart, one ink', 6, PAPER), ('sketches', 'Seen at sea, pencil', 6, PAPER)]),
  ('2_portraits', 'HOIST UI: who is speaking', [('portraits', 'Portraits (16x16, the mate 8x8)', 7, NAVY)]),
  ('3_catch', 'HOIST UI: catch book', [('catch', 'Catch book portraits (72x36)', 4, PAPER)]),
  ('4_things', 'HOIST UI: rings, chests, dice, textures', [('rings', 'Bite rings (120x120)', 2, NAVY), ('chests', 'Buried chests', 3, PAPER), ('finds', 'What comes up', 6, PAPER), ('textures', 'Textures (the small ones repeat, shown tiled)', 2, NAVY), ('dice', 'Die faces', 3, NAVY), ('title', 'Logo', 3, NAVY)]),
]
W = 1600
for name, title, groups in SHEETS:
    plan, y = [], 60
    for g, head, k, th in groups:
        items = [s for s in S if s['group'] == g]; x, rowh, top = 24, 0, y; y += 44; cells = []
        for s in items:
            im = Image.open(f"{OUT}/{s['file']}").convert('RGBA')
            if g == 'textures' and im.width <= 16:
                t = Image.new('RGBA', (64, 64)); [t.paste(im, (a, b)) for a in range(0, 64, im.width) for b in range(0, 64, im.height)]; im = t
            q = 4 if s['name'].startswith('wind_ring') else 14 if s['name'].startswith('mate_') else k
            im = im.resize((im.width * q, im.height * q), 0); w = max(im.width, len(s['name']) * 9) + 26
            if x + w > W: x = 24; y += rowh + 34; rowh = 0
            cells.append((im, x, y, s['name'], w)); x += w; rowh = max(rowh, im.height)
        y += rowh + 40; plan.append((top, y, th, head, cells))
    sh = Image.new('RGB', (W, y), (18, 14, 40)); d = ImageDraw.Draw(sh); d.text((24, 16), title, font=H, fill=(255, 210, 58))
    for top, bot, (bg, fg), head, cells in plan:
        d.rectangle([0, top, W, bot], fill=bg); d.text((24, top + 12), head, font=F, fill=fg)
        for im, x, yy, n, w in cells: sh.paste(im, (x, yy), im); d.text((x, yy + im.height + 6), n, font=F, fill=fg)
    os.makedirs(f'{OUT}/sheets', exist_ok=True); sh.save(f'{OUT}/sheets/{name}.png', optimize=True); print(name, sh.size)
# the small sprites as text: a model can read and write these exactly
L = ['# HOIST UI sprites as text', '', 'Each sprite: a name, its size, its colours, then one character per art pixel. `.` is clear.', '']
CH = '#abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789'
for s in S:
    if s['group'] not in ('hud', 'icons', 'board', 'chart', 'sketches', 'portraits') or s['name'].startswith('wind_ring'): continue
    im = Image.open(f"{OUT}/{s['file']}").convert('RGBA'); key = {}; rows = []
    for yy in range(im.height):
        r = ''
        for x in range(im.width):
            c = im.getpixel((x, yy))
            r += '.' if c[3] < 128 else key.setdefault('#%02x%02x%02x' % c[:3], CH[len(key)])
        rows.append(r)
    L += [f"## {s['group']}/{s['name']} ({im.width}x{im.height}, shown {s['shown']} px wide)", ' '.join(f'{v}={k}' for k, v in key.items()), '```', *rows, '```', '']
open(f'{OUT}/SPRITES_AS_TEXT.md', 'w').write('\n'.join(L))
