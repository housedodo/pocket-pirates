"""Reads the owner's icon sheet and bite ring (2026-12-23) into src/iconart.js as text: a palette and one character per pixel.
   python3 tools/iconart/extract.py <icons.jpg> <ring.jpg> <boxes.json> <preview.png>
The pictures are blurred by JPEG, so every art pixel is sampled once at its middle, on the sheet's own grid (1.714 px)."""
import sys, json
import numpy as np
from PIL import Image
icons, ringf, boxes, prev = sys.argv[1:5]
A = np.array(Image.open(icons).convert('RGB')).astype(float); B = json.load(open(boxes)); P = 12 / 7
CH = 'abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789'
HUD = 'coin sun moon dawn dusk cloud cloudn rain storm fog flag hull sail'.split()
TEXT = 'fish banana coconut mango pineapple papaya crate skull dolphin letter ribbon talk ball paint check open next star nostar pip nopip pause tleft tright shot target left right up down bed rod rudder spy crew lamp chain divebell boat'.split()
CHART = dict(anchor=13, cross=11, query=12, cflag=12, cpin=11, ccrate=11, tree=9, palm=10, hill=8, peak=10, house=8, spire=11, root=8, light=13, fleur=17)
LABEL = dict(anchor=606, cross=598, query=604, cflag=602, cpin=598, ccrate=598, tree=598, palm=597, hill=590, peak=594, house=600, spire=606, root=599, light=599)
SEA = 'dolphins flyfish turtles whales migration jelly logbird weed shadow lights'.split()
HOLES = set('open nopip rod chain boat target lamp rudder'.split())      # the paper shows through these

def bilinear(x, y):
    x = np.clip(x - .5, 0, A.shape[1] - 1.01); y = np.clip(y - .5, 0, A.shape[0] - 1.01); i, j = x.astype(int), y.astype(int); f, g = (x - i)[..., None], (y - j)[..., None]
    return (A[j, i] * (1 - f) + A[j, i + 1] * f) * (1 - g) + (A[j + 1, i] * (1 - f) + A[j + 1, i + 1] * f) * g
def phase(b, ax, p):
    x0, y0, x1, y1 = b; r = A[y0 - 2:y1 + 2, x0 - 2:x1 + 2]; g = np.abs(np.diff(r, axis=ax)).sum(2).sum(1 - ax); x = np.arange(len(g)) + 1 + (x0 if ax else y0) - 2
    v = (g * np.exp(-2j * np.pi * x / p)).sum(); return (-np.angle(v) / (2 * np.pi) * p) % p
def cells(b, p, w=None, h=None, over=1):
    x0, y0, x1, y1 = b; px, py = phase(b, 1, P), phase(b, 0, P)
    ox = px + round((x0 - px) / P) * P; oy = py + round((y0 - py) / P) * P
    w = w or max(1, round((x1 - ox) / p)); h = h or max(1, round((y1 - oy) / p)); o = (np.arange(over) + .5) / over
    X, Y = np.meshgrid(ox + (np.arange(w)[:, None] + o).ravel() * p, oy + (np.arange(h)[:, None] + o).ravel() * p)
    c = bilinear(X, Y); return c.reshape(h, over, w, over, 3).mean((1, 3)) if over > 1 else c
def ground(b):
    x0, y0, x1, y1 = b; r = A[y0 - 3:y1 + 3, x0 - 3:x1 + 3]; e = np.concatenate([r[0], r[-1], r[:, 0], r[:, -1]]); return np.median(e, 0)
def mask(c, bg, thr, flood):
    m = np.abs(c - bg).sum(2) < thr
    if not flood: return ~m
    h, w = m.shape; out = np.zeros_like(m); st = [(y, x) for y in range(h) for x in range(w) if (y in (0, h - 1) or x in (0, w - 1)) and m[y, x]]
    while st:
        y, x = st.pop()
        if out[y, x]: continue
        out[y, x] = True
        for dy, dx in ((0, 1), (1, 0), (0, -1), (-1, 0)):
            q, s = y + dy, x + dx
            if 0 <= q < h and 0 <= s < w and m[q, s] and not out[q, s]: st.append((q, s))
    return ~out
def reduce(c, m, n):
    px = c[m]; px = np.concatenate([px, np.repeat(px[(px[:, 0] - px[:, 1] > 40) & (px[:, 2] - px[:, 1] > 15)], 12, 0)])   # a few pink pixels must not be averaged away
    im = Image.fromarray(np.clip(px, 0, 255).astype('uint8')[None]); q = im.quantize(n, method=Image.MEDIANCUT, kmeans=4)
    pal = np.array(q.getpalette()[:n * 3]).reshape(-1, 3); idx = np.array(q)[0][:int(m.sum())]; out = np.full(m.shape, -1); out[m] = idx; return out, pal
def pack(idx, pal):
    used = sorted(set(idx[idx >= 0].tolist())); k = {u: CH[i] for i, u in enumerate(used)}
    return ','.join('%02x%02x%02x' % tuple(int(v) for v in pal[u]) for u in used) + '|' + '/'.join(''.join('.' if v < 0 else k[v] for v in r) for r in idx)
def show(idx, pal):
    o = np.zeros(idx.shape + (4,), 'uint8'); m = idx >= 0; o[m, :3] = pal[idx[m]]; o[m, 3] = 255; return Image.fromarray(o)
big, small, chart, sea, pics = {}, {}, {}, {}, []
for n in HUD + TEXT:
    b = B[n]; paper = n in TEXT; bg = ground(b); w, h = [round((b[i + 2] - b[i]) / P) for i in (0, 1)]; w, h = min(w, 32), min(h, 28)
    c = cells(b, P, w, h); m = mask(c, bg, 75 if paper else 42, paper and n not in HOLES); i, pal = reduce(c, m, 30); big[n] = pack(i, pal); pics.append(('L', n, show(i, pal)))
    s = P * 2 if max(w, h) > 14 else P; c = cells(b, s, min(16, max(1, round(w * P / s))), min(14, max(1, round(h * P / s))), 3 if s > P else 1)
    m = mask(c, bg, 110 if paper else 55, paper and n not in HOLES); i, pal = reduce(c, m, 14); small[n] = pack(i, pal); pics.append(('S', n, show(i, pal)))
for n in ('pin', 'seal', 'twine'):
    b = B[n]; bg = ground(b); c = cells(b, P); i, pal = reduce(c, mask(c, bg, 75, False), 14); big[n] = pack(i, pal); pics.append(('L', n, show(i, pal)))
    c = cells(b, P * 2, over=3); i, pal = reduce(c, mask(c, bg, 100, False), 10); small[n] = pack(i, pal); pics.append(('S', n, show(i, pal)))
b = B['saveship']; c = cells(b, P); i, pal = reduce(c, mask(c, ground(b), 42, False), 14); big['saveship'] = pack(i, pal); pics.append(('L', 'saveship', show(i, pal)))
for n, H in CHART.items():      # one ink on the chart: full (#) and light (+)
    b = list(B[n]); r = A[b[1]:b[3], b[0]:b[2]]; bg = np.array(A[540:546, 300:1100].mean((0, 1)))
    if n != 'fleur':
        b[3] = min(b[3], LABEL[n])      # the names stand right under the drawings
    for _ in range(3):
        r = np.abs(A[b[1]:b[3], b[0]:b[2]] - bg).sum(2) > 90; xs = np.where(r.any(0))[0]; ys = np.where(r.any(1))[0]; b = [int(b[0] + xs[0]), int(b[1] + ys[0]), int(b[0] + xs[-1] + 1), int(b[1] + ys[-1] + 1)]
    s = (b[3] - b[1]) / H; W = max(3, round((b[2] - b[0]) / s)); X, Y = np.meshgrid(b[0] + (np.arange(W * 4) + .5) / 4 * s, b[1] + (np.arange(H * 4) + .5) / 4 * s)
    d = 1 - bilinear(X, Y).sum(2) / bg.sum(); d = d.reshape(H, 4, W, 4).mean((1, 3)); i = np.where(d > .56, 0, np.where(d > .22, 1, -1)); chart[{'cpin': 'pin', 'ccrate': 'crate', 'cflag': 'flag'}.get(n, n)] = '/'.join(''.join('#+.'[0 if v == 0 else 1 if v == 1 else 2] for v in r) for r in i)
    pics.append(('C', n, show(i, np.array([[42, 26, 16], [138, 112, 84]]))))
for n in SEA:
    b = B[n]; c = cells(b, P); i, pal = reduce(c, mask(c, ground(b), 70, False), 8); sea[n] = pack(i, pal); pics.append(('L', n, show(i, pal)))
# "Whales, going east" (owner, 2026-12-23): the sheet had a shoal of fish there; three of the owner's whale instead, all heading right
b = B['whales']; c = cells(b, P * 2, 16, 13, 3); m = mask(c, ground(b), 95, False); pod = np.zeros((28, 32, 3)); pm = np.zeros((28, 32), bool)
for px, py, top in ((0, 0, 0), (16, 5, 5), (3, 15, 0)):      # top: rows left off (no spout on the middle one)
    for y in range(top, 13):
        for x in range(16):
            if m[y, x]: pod[py + y, px + x] = c[y, x]; pm[py + y, px + x] = True
i, pal = reduce(pod, pm, 10); sea['migration'] = pack(i, pal); pics.append(('L', 'migration', show(i, pal)))
R = np.array(Image.open(ringf).convert('RGB')).astype(float); ring = np.median(R.reshape(128, 8, 128, 8, 3)[:, 2:6, :, 2:6].transpose(0, 2, 1, 3, 4).reshape(128, 128, 16, 3), 2)
# the ring without what the game draws live: the marks, the meter arc and the needle come out, the brass under the needle is taken from the other side
yy, xx = np.mgrid[0:128, 0:128]; rr = np.hypot(xx - 63.5, yy - 63.5); mx, mn = ring.max(2), ring.min(2); R_, G_, B_ = ring[..., 0], ring[..., 1], ring[..., 2]
ang = np.arctan2(yy - 63.5, xx - 63.5); needle = -0.575      # the needle's angle in the picture
off = np.abs(np.sin(ang - needle)) * rr; along = np.cos(ang - needle) * rr
live = (rr < 43.8) & (rr > 12) & ((G_ > R_ * 1.15) & (G_ > 60) | (B_ > R_ * 1.15) & (B_ > 90) | (mn > 150) | (R_ > 200) & (G_ > 150) & (B_ < 90)) | (off < 3.2) & (np.abs(along) > 7.5) & (along > -18) & (along < 46)
base = ring.copy(); dark = np.array([18, 12, 28.]); rim = (R_ - B_ > 45) & (G_ - B_ > 15) & ~live
for y, x in zip(*np.where(live)):
    q, s = 127 - y, 127 - x; base[y, x] = ring[q, s] if 30.5 < rr[y, x] < 34.5 and rim[q, s] else dark
grown = live.copy()
for dy, dx in ((0, 1), (1, 0), (0, -1), (-1, 0)): grown |= np.roll(live, (dy, dx), (0, 1))
edge = grown & ~live & ~rim & (rr < 43.8) & (rr > 12); base[edge] = dark
low = (rr < 46) & (np.abs(base - dark).sum(2) < 34); base[low] = dark
out = mask(ring, ring[0:6].mean((0, 1)), 16, True); x0, y0, n = 12, 12, 104
sub, om = base[y0:y0 + n, x0:x0 + n], out[y0:y0 + n, x0:x0 + n]; i, pal = reduce(sub, om, 40); ringart = pack(i, pal); show(i, pal).resize((832, 832), 0).save(prev.replace('.png', '_ring.png'))
line = lambda o: ''.join(f"  {k}: '{v}',\n" for k, v in o.items())
open('src/iconart.js', 'w').write(f"""// The owner's icon art (2026-12-23), as text: 'colours|row/row/...', one letter per pixel into the colour list, '.' is clear.
// Made by tools/iconart/extract.py from the owner's pictures; change the pictures and run it again, or edit the letters by hand.
// BIG is shown one to one (about 28 px high); SMALL is the same icon at half size, for pips, stars and lines of small text.
// the bite ring without its marks, meter and needle (fishing.js draws those): 104 x 104, set at (12, 12) on a 128 canvas
export const RING = '{ringart}';
export const BIG = {{
{line(big)}}};
export const SMALL = {{
{line(small)}}};
// the chart is drawn in one ink: '#' full, '+' light
export const CHART = {{
{line(chart)}}};
// Seen at sea, in pencil (systems/sealog.js)
export const SEA = {{
{line(sea)}}};

/** draw one of these on a canvas context at (x, y) */
export function paint(c, art, x = 0, y = 0) {{
  const [cols, body] = art.split('|'), pal = cols.split(',');
  body.split('/').forEach((row, j) => {{ for (let i = 0; i < row.length; i++) {{ const ch = row.charCodeAt(i); if (ch === 46) continue; c.fillStyle = '#' + pal[ch >= 97 ? ch - 97 : ch >= 65 ? ch - 39 : ch + 4]; c.fillRect(x + i, y + j, 1, 1); }} }});
}}
export const sizeOf = (art) => {{ const rows = art.slice(art.indexOf('|') + 1).split('/'); return [rows[0].length, rows.length]; }};
""")
# after this: python3 tools/iconart/eerie.py (the clean side)
Z = 4; o = Image.new('RGB', (1900, 1500), (232, 214, 168)); x = y = 4; hh = 0
for t, n, im in pics:
    im = im.resize((im.width * Z, im.height * Z), 0)
    if x + im.width > 1890: x = 4; y += hh + 6; hh = 0
    if n in HUD or n == 'saveship': o.paste((27, 21, 56), (x - 3, y - 3, x + im.width + 3, y + im.height + 3))
    o.paste(im, (x, y), im); x += im.width + 8; hh = max(hh, im.height)
o.crop((0, 0, 1900, y + hh + 6)).save(prev); print(y + hh, {k: len(v.split('/')[0].split('|')[1]) for k, v in big.items()})
