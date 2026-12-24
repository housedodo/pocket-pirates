"""Checks the written themes: strong-beat notes against their chord, ranges, gaps, and which phrases carry the band's opening shape. python3 check.py"""
import sys, collections
from themes import THEMES
from ostlib import *
STEP = {0: 0, 1: 1, 3: 2, 5: 3, 7: 4, 8: 5, 10: 6, 2: 1, 4: 2, 6: 4, 9: 5, 11: 6}   # scale step, accidentals folded
nm = lambda p: NAMES[p % 12] + str(p // 12 - 1)
seen = collections.Counter(); bad = 0
for P in THEMES:
    G = P['grid']; q = G / 4; warn = []; used = set(P['form'])
    for k, t in P['blocks'].items():
        L = line(t, G)
        for s, l, p in L:
            if not 45 <= p <= 87: warn.append(f'{k} range {nm(p)}')
        if k in P['chords']:
            C = chords(P['chords'][k], G)
            for s, l, p in L:
                c = at(C, s)
                if s % (2 * q) == 0 and l >= q and p % 12 not in c['pcs']: warn.append(f'{k} bar{int(s // G) + 1} {nm(p)} on {c["name"]}')
    tr = build(P)
    for i in range(6):
        n = [inst for inst, ev in tr if any(e[4] == i for e in masked(ev, G))]
        if len(n) < 2 or len(n) > 9: warn.append(f'phrase {i + 1}: {len(n)} parts')
        if P['form'][i] and not any(m.split()[1][i] in 'xo<>' for m in P['parts'] if ':mel' in m): warn.append(f'phrase {i + 1}: no tune')
    first = tuple((p, l) for s, l, p in line(P['blocks'][P['form'][0]], G)); seen[first] += 1
    hi = max(p for _, ev in tr if _ != 'drums' for s, l, p, *_r in ev); lo = min(p for _, ev in tr if _ != 'drums' for s, l, p, *_r in ev)
    print(f"{P['id']:11} {len(tr):2} parts  {nm(lo)}..{nm(hi)}  " + ('; '.join(warn) if warn else 'ok')); bad += len(warn)
print(len(THEMES), 'pieces,', bad, 'notes to look at; repeated first phrases:', [k for k, v in seen.items() if v > 1] and 'yes')
# what a real player could reach (MIDI notes)
RANGE = {'cello': (36, 77), 'bassoon': (34, 74), 'horn': (41, 77), 'tuba': (28, 65), 'oboe': (58, 89), 'clarinet': (50, 91), 'choir': (40, 84), 'voice': (55, 84), 'violin': (55, 100), 'fiddle': (55, 96),
         'whistle': (72, 98), 'panflute': (60, 96), 'ocarina': (64, 89), 'shakuhachi': (62, 90), 'harmonica': (60, 96), 'concertina': (55, 96), 'accordion': (53, 93), 'guitar': (40, 84), 'banjo': (48, 86), 'bass': (28, 60), 'bell': (60, 80)}
for P in THEMES:
    for inst, ev in build(P):
        lo, hi = RANGE.get(inst, (24, 108)); x = [p for s, l, p, v, i, m in masked(ev, P['grid']) if inst != 'drums' and not lo <= p <= hi]
        if x: print('range:', P['id'], inst, f'{nm(min(x))}..{nm(max(x))}', len(x), 'notes')
