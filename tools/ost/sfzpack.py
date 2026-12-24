"""Cuts the new instruments out of a General MIDI soundfont into small SFZ instruments sforzando can load.
python3 sfzpack.py /usr/share/sounds/sf2/FluidR3_GM.sf2 outdir   (FluidR3 GM is MIT licensed, (c) Frank Wen; needs numpy, soundfile)"""
import os, re, struct, sys
import numpy as np, soundfile as sf
from ostlib import INST
src, out = sys.argv[1:3]; data = open(src, 'rb').read(); ck = {}
def walk(a, b):
    while a + 8 <= b:
        i, n = data[a:a + 4], struct.unpack('<I', data[a + 4:a + 8])[0]
        if i in (b'RIFF', b'LIST'): walk(a + 12, a + 8 + n)
        else: ck[i.decode()] = (a + 8, n)
        a += 8 + n + (n & 1)
walk(0, len(data))
def recs(k, f): a, n = ck[k]; z = struct.calcsize(f); return [struct.unpack(f, data[a + i:a + i + z]) for i in range(0, n - z + 1, z)]
phdr, pbag, pgen = recs('phdr', '<20sHHHIII'), recs('pbag', '<HH'), recs('pgen', '<HH')
inst, ibag, igen, shdr = recs('inst', '<20sH'), recs('ibag', '<HH'), recs('igen', '<HH'), recs('shdr', '<20sIIIIIBbHH')
smp = ck['smpl'][0]; sg = lambda v: v - 65536 if v > 32767 else v
def zones(bags, gens, a, b, last):
    gl, zs = {}, []
    for z in range(a, b):
        g = dict(gens[bags[z][0]:bags[z + 1][0]])
        if last in g: zs.append({**gl, **g})
        elif z == a: gl = g
    return zs
tc = lambda v: 2 ** (sg(v) / 1200); ADD = (5, 8, 9, 17, 48, 51, 52, 33, 34, 35, 36, 37, 38, 43, 44)
os.makedirs(os.path.join(out, 'samples'), exist_ok=True); done = {}
for key, (label, prog, lv, who) in INST.items():
    if who != 'new': continue
    pi = next(i for i, p in enumerate(phdr) if p[1] == prog and p[2] == 0); regs = []
    for pz in zones(pbag, pgen, phdr[pi][3], phdr[pi + 1][3], 41):
        for iz in zones(ibag, igen, inst[pz[41]][1], inst[pz[41] + 1][1], 53):
            g = dict(iz); rng = {}
            for k in (43, 44):
                a, b = [(x[k] & 255, x[k] >> 8) if k in x else (0, 127) for x in (pz, iz)]; rng[k] = (max(a[0], b[0]), min(a[1], b[1]))
            if any(lo > hi for lo, hi in rng.values()): continue
            G = lambda k, d=0: sg(iz.get(k, d & 65535)) + (sg(pz[k]) if k in pz else 0)
            nm, st, en, ls, le, sr, rk, corr, link, typ = shdr[iz[53]]; nm = re.sub(r'[^A-Za-z0-9_-]+', '_', nm.split(b'\0')[0].decode('latin1').replace('#', 's')).strip('_') + f'_{iz[53]}'
            if nm not in done:
                x = np.frombuffer(data[smp + st * 2:smp + en * 2], '<i2'); sf.write(os.path.join(out, 'samples', nm + '.wav'), x, sr, 'PCM_16'); done[nm] = 1
            root = iz.get(58, rk); root = rk if root > 127 else root; o = [f'sample=samples/{nm}.wav', f'lokey={rng[43][0]} hikey={rng[43][1]} lovel={rng[44][0]} hivel={rng[44][1]}',
                 f'pitch_keycenter={root} transpose={G(51)} tune={G(52) + corr} volume={-G(48) * .04:.2f} pan={max(-100, min(100, G(17) / 5)):.0f}']
            if iz.get(56, 100) != 100: o.append(f'pitch_keytrack={iz[56]}')
            m = iz.get(54, 0) & 3
            off = lambda f, c: sg(iz.get(f, 0)) + 32768 * sg(iz.get(c, 0))
            if m in (1, 3): o.append(f"loop_mode={'loop_continuous' if m == 1 else 'loop_sustain'} loop_start={ls - st + off(2, 45)} loop_end={le - st + off(3, 50) - 1}")
            else: o.append('loop_mode=no_loop')
            sus = 100 * 10 ** (-max(0, G(37)) / 200)
            o.append(f'ampeg_attack={tc(G(34, -12000)):.3f} ampeg_hold={tc(G(35, -12000)):.3f} ampeg_decay={tc(G(36, -12000)):.3f} ampeg_sustain={sus:.2f} ampeg_release={min(4, max(.03, tc(G(38, -12000)))):.3f}')
            fc = G(8, 13500)
            if fc < 13000: o.append(f'fil_type=lpf_2p cutoff={8.176 * 2 ** (fc / 1200):.0f} resonance={max(0, G(9)) / 10:.1f}')
            regs.append('<region> ' + ' '.join(o))
    open(os.path.join(out, label + '.sfz'), 'w', newline='\r\n').write(f'// {label}, from FluidR3 GM (MIT licence, (c) Frank Wen), program {prog + 1}\n<group> amp_veltrack=100\n' + '\n'.join(regs) + '\n')
    print(f'{label:14} {len(regs):3} regions')
