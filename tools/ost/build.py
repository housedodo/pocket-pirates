"""Writes the MIDI files (python3 build.py [outdir], default docs/ost/midi). Two of each piece: arranged/ (parts come and go) and
all_parts/ (every part plays all the way through, for exporting stems the game can switch on and off)."""
import os, re, sys
from themes import THEMES
from ostlib import midi, INST
ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..')
def name(i, P):
    t = re.sub(r"\(.*?\)|'", '', P['title']).strip().lower()
    return f"{i + 1:02}_{P['region']}_{re.sub(r'[^a-z0-9]+', '_', t).strip('_')}"
HOME = {'Ab': 'A flat major', 'Eb': 'E flat, flat seventh', 'Fm': 'F minor', 'Bbm': 'B flat minor', 'Db': 'D flat major'}
def sheet(path):
    """the list of every piece, from themes.py: the idea, the chords per phrase, who plays when"""
    o = ['# Every piece', '', 'Written by `tools/ost/build.py` from `themes.py`; change it there. One column per 4-bar phrase (9.7 s):',
         '`x` plays, `o` soft, `<` comes in, `>` goes out, `.` silent. **Bold** = a new instrument (in the SFZ pack), plain = yours.', '']
    for i, P in enumerate(THEMES):
        if i == 0: o += ['# Harbours', '']
        if P['group'] == 'place' and THEMES[i - 1]['group'] != 'place': o += ['# Places', '']
        if P['group'] == 'sea' and THEMES[i - 1]['group'] != 'sea': o += ['# The six seas', '']
        o += [f"## {i + 1:02} {P['title']}", f"{P['region'].capitalize()} water, {P['where']} · {HOME[P['key']]} · " + ('triplet feel (12/8 inside the 4/4)' if P['grid'] == 12 else 'straight'), '', P['idea'], '',
              '| Phrase | ' + ' | '.join('123456') + ' |', '|---|' + '---|' * 6, '| Chords | ' + ' | '.join(P['chords'][k] for k in P['form']) + ' |']
        rows = {}
        for p in P['parts']:
            head, mask = p.split(); inst, kind = head.split(':'); r = rows.setdefault(inst, ['.'] * 6)
            alt = kind.split('/')[1][:6] if '/' in kind else 'xxxxxx'
            for j, c in enumerate(mask):
                if c != '.' and alt[j] != '-' and (r[j] == '.' or 'xo<>'.index(c) < 'xo<>'.index(r[j])): r[j] = c
        for inst, r in rows.items():
            label = INST[inst][0]; o.append(f"| {'**' + label + '**' if INST[inst][3] == 'new' else label} | " + ' | '.join(f'`{c}`' for c in r) + ' |')
        o.append('')
    open(path, 'w').write('\n'.join(o))
if __name__ == '__main__':
    out = sys.argv[1] if len(sys.argv) > 1 else os.path.join(ROOT, 'docs', 'ost', 'midi')
    for sub in ('arranged', 'all_parts'): os.makedirs(os.path.join(out, sub), exist_ok=True)
    for i, P in enumerate(THEMES):
        midi(P, os.path.join(out, 'arranged', name(i, P) + '.mid')); midi(P, os.path.join(out, 'all_parts', name(i, P) + '.mid'), full=True)
    print(len(THEMES), 'pieces ->', os.path.relpath(out))
    if len(sys.argv) < 2: sheet(os.path.join(ROOT, 'docs', 'ost', 'PIECES.md'))
