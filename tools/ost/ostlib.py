"""The OST sketch engine: turns the written themes in themes.py into multi-track MIDI (needs: pip install mido).

Every piece is 24 bars at 99 BPM, 4/4 (58.18 s): six 4-bar phrases, the same phrase the game changes its line-ups on (src/layers.js PHRASE).
Melodies are written by hand as text; only the accompaniment comes from patterns, and most of those patterns are the game's own stems.

Notes: letter + octave . length, in units of the piece's grid (16 = sixteenths, 12 = triplet eighths). The key signature is the game's own:
four flats, so b e a d mean Bb Eb Ab Db. 'n' = natural (dn = D), 'gf' = Gb. r = rest, _ = hold the last note, | = bar line (checked).
Parts: 'instrument:kind mask'. The mask has one sign per phrase: x plays, o soft, < comes in, > goes out, . silent.
"""
import re
import mido

BPM, BARS, PHRASES, PPQ = 99, 24, 6, 480
FLAT = {'c': 0, 'd': 1, 'e': 3, 'f': 5, 'g': 7, 'a': 8, 'b': 10}
NAMES = 'C Db D Eb E F Gb G Ab A Bb B'.split()
SCALE = [0, 1, 3, 5, 7, 8, 10]              # four flats, as pitch classes
QUAL = {'': (0, 4, 7), 'm': (0, 3, 7), '7': (0, 4, 7, 10), 'm7': (0, 3, 7, 10), 'M7': (0, 4, 7, 11), 'dim': (0, 3, 6), 'sus': (0, 5, 7), '5': (0, 7)}
ROOT = {'C': 0, 'Db': 1, 'D': 2, 'Eb': 3, 'E': 4, 'F': 5, 'Gb': 6, 'G': 7, 'Ab': 8, 'A': 9, 'Bb': 10, 'B': 11}

# name: (track label, GM program (0-based), level, whose) . 'yours' = the sound already in your FL project, 'new' = in the SFZ pack
INST = {
    'pluck': ('Pluck', 46, 92, 'yours'), 'shaper': ('Shaperbox chords', 4, 58, 'yours'), 'bass': ('Bass', 32, 104, 'yours'),
    'guitar': ('Guitar arp', 24, 86, 'yours'), 'bell': ('Bell', 14, 62, 'yours'), 'drums': ('Drums', 0, 74, 'yours'),
    'fiddle': ('Fiddle', 110, 74, 'yours'), 'violin': ('Violin', 40, 74, 'yours'), 'strings': ('Strings', 48, 56, 'yours'),
    'pad': ('Pad', 89, 52, 'yours'), 'drone': ('Sub drone', 43, 62, 'yours'),
    'steel': ('Steel drum', 114, 98, 'new'), 'marimba': ('Marimba', 12, 98, 'new'), 'accordion': ('Accordion', 21, 72, 'new'),
    'concertina': ('Concertina', 23, 72, 'new'), 'harmonica': ('Harmonica', 22, 72, 'new'), 'whistle': ('Tin whistle', 72, 56, 'new'),
    'flute': ('Flute', 73, 78, 'new'), 'panflute': ('Pan flute', 75, 68, 'new'), 'ocarina': ('Ocarina', 79, 64, 'new'),
    'shakuhachi': ('Shakuhachi', 77, 66, 'new'), 'clarinet': ('Clarinet', 71, 58, 'new'), 'oboe': ('Oboe', 68, 58, 'new'),
    'bassoon': ('Bassoon', 70, 80, 'new'), 'horn': ('French horn', 60, 68, 'new'), 'tuba': ('Tuba', 58, 78, 'new'),
    'harpsichord': ('Harpsichord', 6, 80, 'new'), 'dulcimer': ('Dulcimer', 15, 96, 'new'), 'banjo': ('Banjo', 105, 88, 'new'),
    'kalimba': ('Kalimba', 108, 106, 'new'), 'celesta': ('Celesta', 8, 74, 'new'), 'musicbox': ('Music box', 10, 76, 'new'),
    'vibes': ('Vibraphone', 11, 96, 'new'), 'harp': ('Harp', 46, 94, 'new'), 'reed': ('Reed organ', 20, 60, 'new'),
    'organ': ('Church organ', 19, 54, 'new'), 'choir': ('Choir', 52, 66, 'new'), 'voice': ('Solo voice', 53, 78, 'new'),
    'cello': ('Cello', 42, 78, 'new'), 'pizz': ('Pizzicato', 45, 96, 'new'), 'glass': ('Glass pad', 92, 56, 'new'),
}
PAN = {'pluck': 78, 'shaper': 44, 'guitar': 34, 'bell': 98, 'drums': 60, 'bass': 64, 'drone': 64, 'strings': 64, 'pad': 64, 'fiddle': 48, 'violin': 48}

BASS = {   # (position, length, degree) in quarters of a bar; r root, 5 fifth, 3 third, o octave
    'half': [(0, 1.9, 'r'), (2, 1.9, '5')], 'whole': [(0, 3.9, 'r')], 'tres': [(0, 1.4, 'r'), (1.5, 1.4, '5'), (3, .9, 'o')],
    'oom': [(0, .6, 'r'), (2, .6, '5')], 'walk': [(0, .9, 'r'), (1, .9, '3'), (2, .9, '5'), (3, .9, 'o')], 'pulse': [(i / 2, .4, 'r') for i in range(8)],
    'raid': [(0, .7, 'r'), (.75, .2, 'r'), (1, .9, 'r'), (2, .7, 'r'), (2.75, .2, '5'), (3, .9, 'r')], 'hab': [(0, 1.4, 'r'), (1.5, .4, '5'), (2, .9, 'o'), (3, .9, '5')],
    'oar': [(0, 1.8, 'r'), (3, .9, 'r')], 'late': [(0, .9, 'r'), (2.5, 1.4, '5')],
}
CHOP = {'b24': ([1, 3], .5), 'off': ([.5, 1.5, 2.5, 3.5], .25), 'cal': ([1, 1.5, 3, 3.5], .3), 'hab': ([0, 1.5, 2, 3], .4), 'half': ([0, 2], 1.8), 'q': ([0, 1, 2, 3], .3),
        'jig': ([2 / 3, 5 / 3, 8 / 3, 11 / 3], .3), 'sway': ([1, 5 / 3, 3, 11 / 3], .3), 'one': ([1], 1.5)}
ARP = {'gull': [0, 3, 1, 2, 4, 3, 1, 2], 'up': [0, 1, 2, 3, 4, 3, 2, 1], 'alb': [0, 2, 1, 2, 0, 2, 1, 2], 'tres': [0, 2, 3, 0, 2, 3, 1, 2], 'sparse': [0, None, None, 2, None, None, 3, None],
       'drip': [4, None, None, None, None, 2, None, None], 'down': [4, 3, 2, 1, 3, 2, 1, 0], 'roll': [0, 1, 2, 3, 2, 1], 'rock': [0, 2, 1, 3, 2, 1], 'slow': [0, None, 2, None, 3, None]}
K, RIM, SN, CLAP, HH, OH, TAMB, SHK, WB, WBL, CLV, CGL, CGH, BGH, BGL, FT, TRI, COW = 36, 37, 38, 39, 42, 46, 54, 70, 76, 77, 75, 64, 63, 60, 61, 41, 81, 56
DRUM = {   # per bar on the piece's grid; digits are strength. gull, grey and tavern follow s1_drums, s2_drums and tav_drums
    'gull': {K: '9.......7.......', RIM: '....7.......7...', SHK: '7.3.6.3.7.2.6.3.'}, 'grey': {K: '9...............', SHK: '7..15...5...5...', RIM: '...3............'},
    'tavern': {K: '9.......7.......', CLAP: '....7.......7...', TAMB: '6...7...6...7...', FT: '..........4.....'},
    'calypso': {K: '8.......7..5....', CGH: '...6..6....6..5.', CGL: '....7.......7...', SHK: '6.4.6.4.6.4.6.4.', CLV: '6..6..6...6.6...'},
    'soca': {K: '8...8...8...8...', RIM: '...7..6....7..6.', SHK: '4464446444644464', COW: '....4.......4.4.'},
    'march': {K: '7.......6.......', SN: '6..35...6.355.33'}, 'gavotte': {TAMB: '....5.......5...', SN: '........4..23.3.', K: '6...............'},
    'stomp': {K: '9..5....8.5.....', FT: '....7.......7..4', CLAP: '....7.......7...'}, 'hab': {K: '7.....5.6.......', TAMB: '..4...4...4.4...', CGL: '7..5..5.6...5...'},
    'bazaar': {FT: '8.....6.7.......', BGH: '..5.55....5.55.5', TAMB: '....5.......5...'}, 'hammer': {WBL: '8...........6...'}, 'clock': {WB: '6.......6.......', WBL: '....5.......5...', SN: '..............3.'},
    'press': {FT: '8.......8.......', WBL: '..5...5...5...5.', SHK: '....6.......6...'}, 'heart': {FT: '8..5............'}, 'rim': {RIM: '....5.......5...'}, 'shaker': {SHK: '6.3.5.3.6.3.5.3.'},
    'dice': {WB: '5.5..5......4.4.', CLV: '........5.......'},
    'jigT': {K: '9.....7.....', TAMB: '..5..5..5..5', CLAP: '...6.....6..'}, 'swayT': {SHK: '6.45.46.45.4', FT: '6...........'}, 'oarT': {FT: '8........5..', SHK: '...4.....4..'},
}

def pitch(tok):
    m = re.fullmatch(r'([a-g])(n|f)?(\d)', tok)
    if not m: raise ValueError(tok)
    pc = {'c': 0, 'd': 2, 'e': 4, 'f': 5, 'g': 7, 'a': 9, 'b': 11}[m[1]] - (m[2] == 'f') if m[2] else FLAT[m[1]]
    return 12 * (int(m[3]) + 1) + pc

def line(text, G):
    """a 4-bar phrase -> [(start, length, pitch)] in grid units"""
    out, t = [], 0
    bars = text.split('|')
    if len(bars) != 4: raise ValueError(f'{len(bars)} bars: {text}')
    for i, b in enumerate(bars):
        for tok in b.split():
            n, l = tok.rsplit('.', 1); l = int(l)
            if n == '_': s, ln, p = out[-1]; out[-1] = (s, ln + l, p)
            elif n != 'r': out.append((t, l, pitch(n)))
            t += l
        if t != (i + 1) * G: raise ValueError(f'bar {i + 1} has {t - i * G} of {G}: {b}')
    return out

def chord(c):
    name, _, bs = c.partition('/')
    m = re.fullmatch(r'([A-G]b?)(.*)', name); r = ROOT[m[1]]
    return {'root': r, 'pcs': [(r + x) % 12 for x in QUAL[m[2]]], 'bass': ROOT[bs] if bs else r, 'fifth': (r + QUAL[m[2]][-1 if len(QUAL[m[2]]) < 4 else 2]) % 12, 'name': c}

def chords(text, G):
    """four bars of chords ('Fm Db Ab,Eb C': a comma splits a bar in half) -> [(start, length, chord)]"""
    out = []; bars = text.split()
    if len(bars) != 4: raise ValueError('chords: ' + text)
    for i, b in enumerate(bars):
        cs = b.split(','); w = G // len(cs)
        out += [(i * G + j * w, w, chord(c)) for j, c in enumerate(cs)]
    return out

near = lambda pc, to: min((p for p in range(12, 110) if p % 12 == pc), key=lambda p: (abs(p - to), p))
at = lambda chs, t: next(c for s, l, c in chs if s <= t < s + l)

def third_below(p, c, strong):
    if strong:
        for d in range(3, 10):
            if (p - d) % 12 in c['pcs']: return p - d
    q = p - 3
    return q if q % 12 in SCALE else p - 4

def build(P):
    """-> [(instrument, [(start, len, pitch, vel, phrase)])] in grid units, before the mask"""
    G, tracks = P['grid'], {}
    q = G / 4
    form = P['form']
    ph = [chords(P['chords'][k], G) for k in form]
    for spec in P['parts']:
        head, mask = spec.split(); inst, kind = head.split(':')
        m = re.fullmatch(r'([a-z]+)(?:/([\w-]{6}))?(?:@(\w+))?([+-]\d+)?(!)?', kind)
        kd, alt, pat, sh, stac = m[1], m[2], m[3], int(m[4] or 0), bool(m[5])
        if len(mask) != 6: raise ValueError(spec)
        ev, last = [], None; lv = INST[inst][2]; prev = None; hold = 65 + sh
        for i, k in enumerate(form):
            o = i * 4 * G; chs = ph[i]
            add = lambda t, l, p, v=1.0: ev.append((o + t, l, p, v, i))
            if kd in ('mel', 'third', 'echo'):
                b = (alt or form)[i]
                if b == '-': continue
                d = float(pat or 0) if kd == 'echo' else 0
                for s, l, p in line(P['blocks'][b], G):
                    strong = s % q == 0
                    if kd == 'third': p = third_below(p, at(chs, s), strong)
                    if s + d >= 4 * G and i == 5: continue
                    add(s + d, l * (.55 if stac else .97), p + sh, (1.0 if s % G == 0 else .94 if strong else .84) * (1 if kd == 'mel' else .8))
            elif kd == 'bass':
                for b in range(4):
                    for pos, ln, deg in BASS[pat]:
                        t = b * G + pos * q; c = at(chs, t); r = c['bass'] + 24 + (12 if c['bass'] < 3 else 0)
                        r += 12 if r < 28 else 0
                        third = c['pcs'][1] if len(c['pcs']) > 2 else c['fifth']
                        p = r if deg == 'r' else r + 12 if deg == 'o' else near(c['fifth'] if deg == '5' else third, r + 5)
                        add(t, ln * q, p + sh, 1.0 if pos == 0 else .86)
            elif kd in ('chop', 'pad'):
                for s, l, c in chs:
                    pcs = c['pcs'][-3:] if len(c['pcs']) > 3 else c['pcs']
                    vo = sorted(near(x, (prev[j % len(prev)] if prev else 60 + sh + 4 * j)) for j, x in enumerate(pcs))
                    if sum(vo) / len(vo) > 67 + sh: vo = sorted(x - 12 if x == max(vo) else x for x in vo)
                    if sum(vo) / len(vo) < 55 + sh: vo = sorted(x + 12 if x == min(vo) else x for x in vo)
                    vo = sorted(set(vo)); prev = vo
                    if kd == 'pad':
                        for x in vo: add(s, l * .98, x, .9)
                    else:
                        for b in range(4):
                            for pos in CHOP[pat][0]:
                                t = b * G + pos * q
                                if s <= t < s + l:
                                    for x in vo: add(t, CHOP[pat][1] * q, x, .95 if pos in (1, 3, 0) else .8)
            elif kd == 'arp':
                seq = ARP[pat]; step = G / len(seq) if G == 16 or len(seq) < 7 else G / 8
                if G == 12 and len(seq) == 6: step = 1; seq = seq * 2
                for b in range(4):
                    for j, x in enumerate(seq):
                        if x is None: continue
                        t = b * G + j * step; c = at(chs, t); lo = 48 + sh; pool = [p for p in range(lo, lo + 30) if p % 12 in c['pcs']]
                        r0 = next(n for n, p in enumerate(pool) if p % 12 == c['root'])
                        add(t, step * 1.6, pool[min(r0 + x, len(pool) - 1)], .78 if j == 0 else .64)
            elif kd in ('hold', 'guide'):
                for s, l, c in chs:
                    n = 1 if kd == 'hold' else 2
                    for j in range(n):
                        cand = [p for p in range(int(hold) - 6, int(hold) + 7) if p % 12 in c['pcs'] and (last is None or p != last or n == 1)]
                        want = (last if last is not None else hold) + (hold - (last or hold)) * .25
                        p = min(cand, key=lambda p: (abs(p - want), p)); last = p
                        add(s + j * l / n, l / n * .97, p, .95 if j == 0 else .85)
            elif kd == 'bell':      # the band's own bell: F, struck at the top of each phrase (s1_bell); @2 strikes twice
                for j in range(int(pat or 1)): add(j * 2 * q, 9 * q, 77 + sh, 1.0 - .15 * j)
            elif kd == 'drone': add(0, 4 * G * .99, 29 + 12 + sh, .9)
            elif kd == 'drum':
                for b in range(4):
                    for n, s in DRUM[pat].items():
                        if len(s) != G: raise ValueError(f'{pat} on grid {G}')
                        for j, x in enumerate(s):
                            if x != '.': add(b * G + j, 1, n, int(x) / 9)
            else: raise ValueError(spec)
        t = tracks.setdefault(inst, [])
        t += [(s, l, p, max(12, min(120, v * lv)), i, mask) for s, l, p, v, i in ev]
    return list(tracks.items())

GAIN = {'x': (1, 1), 'o': (.72, .72), '<': (.4, 1), '>': (1, .35), '.': (0, 0)}
def masked(ev, G):
    """the arrangement: phrases left out, notes growing or fading across a phrase (velocities only, so nothing is stuck low in FL)"""
    out = []
    for s, l, p, v, i, m in ev:
        a, b = GAIN[m[i]]
        if a or b: out.append((s, l, p, max(10, v * (a + (b - a) * min(1, max(0, (s - i * 4 * G) / (4 * G))))), i, m))
    return out

def midi(P, path, full=False):
    G = P['grid']; tick = PPQ * 4 / G; end = int(BARS * 4 * PPQ)
    mf = mido.MidiFile(type=1, ticks_per_beat=PPQ)
    con = mido.MidiTrack(); mf.tracks.append(con)
    con += [mido.MetaMessage('track_name', name=P['title'], time=0), mido.MetaMessage('set_tempo', tempo=mido.bpm2tempo(BPM), time=0),
            mido.MetaMessage('time_signature', numerator=4, denominator=4, time=0), mido.MetaMessage('key_signature', key=P.get('key', 'Fm'), time=0)]
    for i, k in enumerate(P['form']): con.append(mido.MetaMessage('marker', text=f'{i + 1} {k}', time=0 if i == 0 else 16 * PPQ))
    con.append(mido.MetaMessage('end_of_track', time=end - 5 * 16 * PPQ))
    ch = 0; info = []
    for inst, ev in build(P):
        if not full: ev = masked(ev, G)
        if not ev: continue
        label, prog, lv, who = INST[inst]; c = 9 if inst == 'drums' else ch
        if inst != 'drums': ch += 1 + (ch == 8)
        tr = mido.MidiTrack(); mf.tracks.append(tr); tr.append(mido.MetaMessage('track_name', name=label, time=0))
        tr.append(mido.Message('program_change', channel=c, program=prog, time=0))
        tr.append(mido.Message('control_change', channel=c, control=10, value=P['pan'].get(inst) or PAN.get(inst, 40 + 13 * (ch % 5)), time=0))
        by = {}
        for s, l, p, v, *_ in ev:
            a = round(s * tick); b = min(end, max(a + 20, round((s + l) * tick)))
            if a < end: by.setdefault(p, {})[a] = max((b, int(v)), by.get(p, {}).get(a, (0, 0)))
        ms = []
        for p, d in by.items():
            st = sorted(d)
            for j, a in enumerate(st):
                b, v = d[a]
                if j + 1 < len(st): b = min(b, st[j + 1] - 1)
                ms += [(a, 1, p, v), (b, 0, p, 0)]
        ms.sort(key=lambda x: (x[0], x[1])); t = 0
        for a, on, p, v in ms:
            tr.append(mido.Message('note_on' if on else 'note_off', channel=c, note=p, velocity=v if on else 0, time=a - t)); t = a
        tr.append(mido.MetaMessage('end_of_track', time=end - t)); info.append((inst, len(ms) // 2))
    mf.save(path)
    return info
