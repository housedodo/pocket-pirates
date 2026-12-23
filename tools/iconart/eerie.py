"""The clean side of the icons (owner, 2026-12-23: "a clean version that slowly gets more eerie with higher dread").
   python3 tools/iconart/eerie.py [preview.png]      run after extract.py
Reads BIG in src/iconart.js and writes src/iconeerie.js: for each strange icon its clean drawing and a map that says from which
step of dread (1 to 4) each pixel becomes the owner's drawing. '0' in the map: the same at every step."""
import re, sys
CH = 'abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789'
src = open('src/iconart.js').read(); src = src[src.index('export const BIG'):src.index('export const SMALL')]
def art(n):
    cols, body = re.search(r"  %s: '([^']*)'" % n, src).group(1).split('|'); pal = [tuple(int(c[i:i + 2], 16) for i in (0, 2, 4)) for c in cols.split(',')]
    return [[None if c == '.' else pal[CH.index(c)] for c in r] for r in body.split('/')]
out = {}
class Icon:
    def __init__(s, n): s.n, s.e = n, art(n); s.h, s.w = len(s.e), len(s.e[0]); s.c = [r[:] for r in s.e]; s.m = [[0] * s.w for _ in s.e]; out[n] = s
    def put(s, x, y, col, step):          # the clean pixel here is col; the owner's comes back from this step on
        if 0 <= x < s.w and 0 <= y < s.h: s.c[y][x] = col; s.m[y][x] = step
    def each(s, x0, y0, x1, y1): return [(x, y) for y in range(max(0, y0), min(s.h, y1 + 1)) for x in range(max(0, x0), min(s.w, x1 + 1))]
def lum(c): return (c[0] * .3 + c[1] * .59 + c[2] * .11) / 255
def ramp(cols, v): return cols[max(0, min(len(cols) - 1, int(v * len(cols))))]
def pinkish(c): return c and c[0] > c[1] + 25 and c[2] > c[1] + 8

i = Icon('coin')                                   # the slot in the coin, that looks like a pupil
for x, y in i.each(8, 5, 10, 13): i.put(x, y, i.e[y][7] if x < 10 else i.e[y][11], 2 if x == 9 and 6 <= y <= 11 else 3)
i = Icon('moon')                                   # the curl in the moon's arm
for x, y in i.each(8, 7, 20, 13):
    if i.e[y][x]: i.put(x, y, None, 3)
for x, y in i.each(16, 0, 20, 20):
    if i.e[y][x] and not 7 <= y <= 13: i.put(x, y, None, 2)
i = Icon('cloud')                                  # what hangs under it
for x, y in i.each(0, 18, 30, 30):
    if i.e[y][x]: i.put(x, y, None, 2 if y < 20 else 3)
i = Icon('cloudn')                                 # first one opens, then the other
for x, y in i.each(6, 10, 20, 15):
    c = i.e[y][x]
    if c is None: i.put(x, y, (58, 56, 78), 3)
    elif c[0] > c[1] + 4: i.put(x, y, (64, 60, 84) if y < 14 else (48, 46, 66), 3 if x < 13 else 4)
i = Icon('storm')                                  # yellow lightning, and only rain round it
for x, y in i.each(0, 9, 20, 21):
    c = i.e[y][x]
    if c and (pinkish(c) or c[0] > c[1] + 15): i.put(x, y, ramp([(150, 100, 20), (176, 120, 16), (240, 192, 48), (255, 240, 160)], lum(c) * 1.15), 3 if y > 14 else 4)
    elif c and y > 9: i.put(x, y, None, 2 if y < 15 else 1)
i = Icon('hull')                                   # the smoke round the heart
for x, y in i.each(0, 0, 20, 21):
    c = i.e[y][x]
    if c and c[2] > c[0] - 14: i.put(x, y, None, 4 if y < 5 else 2 if x < 10 else 3)
i = Icon('flag')                                   # whole, then torn from the fly end inwards
for x, y in i.each(2, 0, 16, 10):
    edge = y in (0, 10) or x == 16; c = i.e[y][x]
    col = (64, 14, 22) if edge else ramp([(150, 34, 34), (184, 44, 40), (214, 62, 54), (226, 88, 80)], .95 - y * .07 - (.12 if x % 6 in (4, 5) else 0))
    if x >= 12: i.put(x, y, col, 1 if x >= 15 else 2)
    elif c is None or edge or c[0] < 110 or lum(c) > .42: i.put(x, y, col, 2)
for x, y in i.each(17, 0, 20, 20):
    if i.e[y][x]: i.put(x, y, None, 1)
i = Icon('sail')                                   # a whole sail, then rags
for x, y in i.each(12, 1, 22, 13):
    r = 13 + (y - 1) * .68; inside = 13 <= x <= r; col = None
    if inside: col = (58, 38, 26) if x + 1 > r else (250, 240, 214) if x < 16 else (232, 216, 184) if x < 18 else (204, 184, 148)
    if y == 13 and 13 <= x <= 20: col = (58, 38, 26)
    if col != i.e[y][x]: i.put(x, y, col, 1 if x >= 18 else 2)
i = Icon('fish')                                   # a rod grows on its brow, then the light on it
for x, y in i.each(20, 0, 32, 8):
    if i.e[y][x] and (y <= 4 or x >= 26): i.put(x, y, None, 4 if x >= 27 and y >= 3 else 2)
i = Icon('coconut')                                # a plain nut; three pores, as a real one has; then they open into a face
BR = [(112, 66, 34), (126, 76, 40), (142, 88, 48), (152, 96, 54)]
for x0, y0, x1, y1, px, py, step in ((6, 5, 13, 13, 10, 9, 2), (15, 5, 23, 13, 18, 9, 2), (10, 13, 19, 21, 14, 15, 3)):
    for x, y in i.each(x0, y0, x1, y1):
        pore = px <= x <= px + 1 and py <= y <= py + 1; g = (x * 7 + y * 5 + x * y) % 5
        i.put(x, y, BR[max(0, min(3, (3 if y < 8 else 2 if y < 16 else 1) - (g == 0) + (g == 3 and y < 16) - (x > 20)))], 1 if pore else step if abs(x - px - .5) < 3 and abs(y - py - .5) < 3 else step + 1)
i = Icon('ball')                                   # barnacles, one more each time
for x, y in i.each(0, 0, 28, 25):
    q = 1 if x >= 18 and y <= 9 else 2 if x <= 8 and y >= 17 else 3 if x >= 18 and y >= 16 else 0; d = ((x - 13) ** 2 + (y - 13) ** 2) ** .5
    if q: i.put(x, y, None if d > 13.9 else (30, 22, 16) if d > 12.2 else (42, 40, 50) if d > 9.5 or q > 1 else (56, 55, 66), q)
i = Icon('star')                                   # a pale spot, then what is in it
for x, y in i.each(11, 9, 16, 15):
    a, b = i.e[y][9], i.e[y][18]; i.put(x, y, tuple((u + v) // 2 for u, v in zip(a, b)) if y < 15 else a, 3 if lum(i.e[y][x]) < .66 else 2)
i = Icon('lamp')                                   # a warm flame; the glass fills from below, the rays turn last
for x, y in i.each(6, 7, 19, 19):
    if i.e[y][x] is None and 7 <= x <= 18: i.e[y][x] = i.c[y][x] = (250, 224, 140) if 9 <= x <= 16 else (236, 196, 104)
for x, y in i.each(0, 7, 27, 19):
    c = i.e[y][x]; d = abs(x - 12.5) + max(0, 14 - y) * .8
    if c and (x < 5 or x > 20): i.put(x, y, (240, 192, 64), 4)
    elif 8 <= x <= 17 and 12 <= y and c and lum(c) > .3: i.put(x, y, (255, 255, 236) if d < 1 and y >= 15 else (255, 178, 58) if d < 2.6 else (250, 224, 140) if x < 17 else (236, 196, 104), 3 if y >= 16 else 4)
i = Icon('divebell')                               # a round window with the sea in it, that narrows to an eye
for x, y in i.each(7, 10, 19, 17):
    d = ((x - 13) ** 2 + (y - 13.2) ** 2) ** .5; c = i.e[y][x]
    col = (92, 58, 14) if 2.6 < d <= 3.7 else (150, 206, 226) if d <= 2.6 and x + y < 25 else (74, 134, 178) if d <= 2.6 else None
    if d <= 3.7: i.put(x, y, col, 4 if d <= 2.6 and 11 <= x <= 15 else 2)
    elif lum(c) < .3: i.put(x, y, (232, 178, 62) if x < 11 else (206, 144, 36), 2)
i = Icon('boat')                                   # nothing under her; then something
for x, y in i.each(0, 13, 30, 21):
    if i.e[y][x]: i.put(x, y, None, 1 + (y >= 14) + (y >= 16) + (y >= 18))
i = Icon('crew')                                   # a sailor in a red cap and a blue coat; the colour goes, then the face, then the eyes light
for x, y in i.each(0, 0, 22, 28):
    c = i.e[y][x]
    if not c or lum(c) > .6 and not 8 <= y <= 11: continue
    v = lum(c)
    if y <= 7 and v > .13 and c[2] >= c[0] - 6: i.put(x, y, ramp([(110, 28, 28), (150, 40, 36), (196, 58, 48), (224, 84, 68)], v * 2.4), 2)
    elif y >= 15 and v > .13 and c[2] >= c[0] - 6: i.put(x, y, ramp([(28, 48, 100), (40, 74, 140), (60, 104, 176), (232, 220, 190)], v * 2.35), 1)
for x, y in i.each(6, 8, 15, 15):
    col = (222, 168, 122) if y < 12 else (206, 148, 104)
    if y == 8: col = (178, 120, 82)
    if y in (9, 10) and x in (8, 13): col = (42, 22, 12)
    if y == 11 and x in (10, 11): col = (190, 128, 90)
    if y == 13 and 9 <= x <= 12 or y == 12 and x in (8, 13): col = (128, 62, 48)
    if y >= 14: col = (170, 116, 80)
    eyes = i.e[y][x] and lum(i.e[y][x]) > .4
    if y == 15 and not 8 <= x <= 13: continue
    i.put(x, y, col, 4 if eyes else 3)
    if eyes: i.m[y][x] = 5                         # dark at step 3, lit at 4 (iconeerie.js)

def pack(a):
    pal = sorted({c for r in a for c in r if c}); assert len(pal) <= 62, len(pal)
    return ','.join('%02x%02x%02x' % c for c in pal) + '|' + '/'.join(''.join('.' if c is None else CH[pal.index(c)] for c in r) for r in a)
def at(i, s):
    return [[(i.e[y][x] if s >= 4 else (30, 24, 30) if s == 3 else i.c[y][x]) if i.m[y][x] == 5 else i.e[y][x] if i.m[y][x] <= s else i.c[y][x] for x in range(i.w)] for y in range(i.h)]
if __name__ == '__main__':
    body = ''.join(f"  {n}: ['{pack(i.c)}', '{pack(i.e)}', '{'/'.join(''.join(map(str, r)) for r in i.m)}'],\n" for n, i in out.items())
    open('src/iconeerie.js', 'w').write("""// How the icons turn (owner, 2026-12-23: "a clean version that slowly gets more eerie with higher dread"). Made by tools/iconart/eerie.py.
// Each: the clean drawing, the owner's eerie one, and from which step of dread (1 to 4) each pixel is the eerie one ('0': always the same;
// '5': dark at step 3, lit at 4).
export const EERIE = {
""" + body + """};
/** the step of dread the interface shows: 0 is clean, 4 is everything. `now` holds it steady at the borders */
const STEPS = [0.28, 0.42, 0.56, 0.72];
export function eerieStep(dread, now = 0) { let s = 0; for (let i = 0; i < 4; i++) if (dread >= STEPS[i] - (now > i ? 0.03 : 0)) s = i + 1; return s; }
""")
    if len(sys.argv) > 1:
        from PIL import Image
        Z = 5; o = Image.new('RGB', (5 * 170 * 2, ((len(out) + 1) // 2) * 156), (232, 214, 168))
        for k, (n, i) in enumerate(out.items()):
            for s in range(5):
                X, Y = (k % 2) * 850 + s * 168 + 8, k // 2 * 156 + 8
                if n in 'coin moon cloud cloudn storm hull flag sail'.split(): o.paste((27, 21, 56), (X - 6, Y - 6, X + 160, Y + 148))
                for y, r in enumerate(at(i, s)):
                    for x, c in enumerate(r):
                        if c: o.paste(c, (X + x * Z, Y + y * Z, X + x * Z + Z, Y + y * Z + Z))
        o.save(sys.argv[1])
