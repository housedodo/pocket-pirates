# The release trailers: mixes the sound from the game's own stems and cuts the frames to the bar (99 BPM).
#   python3 cut.py short    -> Hoist_trailer_20s.mp4   (title, then only sailing in changing weather)
#   python3 cut.py long     -> Hoist_trailer_44s.mp4   (the same, plus the board, a gust, fishing, probing, the chart; the end card)
# Frames come from shots.mjs (OUT, default /tmp/hoist-trailer/frames), overlays from ov.mjs (one folder up from OUT).
import os, sys, subprocess, numpy as np
CUT = sys.argv[1] if len(sys.argv) > 1 else 'short'
ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '../../..'))
OUT = os.environ.get('OUT', '/tmp/hoist-trailer/frames'); D = os.path.dirname(OUT)
A = f'{ROOT}/public/audio'
SR = 44100; F = 30; BAR = 4 * 60 / 99; X = 0.06   # X: a short fade at every musical cut
W, H = 1920, 1080

# ---- the cut: (shot, bars). Each shot starts at its own frame 0.
if CUT == 'short':
    SHOTS = [('w1', 2), ('w2', 1), ('w3', 1), ('w4', 1), ('w5', 1), ('w6', 1), ('w7', 1)]
    END_BARS = 0
else:
    SHOTS = [('w1', 2), ('w2', 2), ('w3', 1), ('g1', 1), ('g5', 1), ('g2', 1), ('g3', 1), ('w6', 1), ('g4', 1), ('w4', 1), ('w5', 1), ('w7', 2)]
    END_BARS = 3
at = {}; t = 0
for s, n in SHOTS: at[s] = (t, t + n * BAR); t += n * BAR
T_SHOTS = t; DUR = T_SHOTS + END_BARS * BAR + (0.6 if CUT == 'short' else 0); N = int(DUR * SR)
B = lambda s, k=0: at[s][0] + k * BAR   # the time of bar k into shot s
E_ = lambda s: at[s][1]

# ---- sound
def rd(p):
    return np.frombuffer(subprocess.run(['ffmpeg', '-v', 'error', '-i', p, '-ac', '2', '-ar', str(SR), '-f', 'f32le', '-'], capture_output=True, check=True).stdout, np.float32).reshape(-1, 2)
def looped(a): return np.tile(a, (int(np.ceil(N / len(a))) + 1, 1))[:N]
def env(pts):
    pts = sorted(pts); t = np.arange(N) / SR; ts, gs = zip(*pts); return np.interp(t, ts, gs).astype(np.float32)[:, None]
st = {k: looped(rd(f'{A}/{k}.ogg')) for k in ['s1_bass', 's1_shaperbox', 's1_pluck', 's1_drums', 's1_bell', 's1_guitar', 'n1_pluck', 'n1_shaperbox', 'n1_strings', 'n1_bell', 's2_drums', 's2_bass']}
night0, night1 = B('w7'), DUR
storm0, storm1 = B('w5'), E_('w5')
rain0, rain1 = B('w4'), E_('w4')
band1 = night0   # the day band plays up to the night
full0 = B('w2')  # the full band from the first noon shot
def day(g, start, out=band1, outfade=0.5):   # a day stem: in at start, out at the night; ducked a little under rain, out under the storm
    pts = [(0, 0), (start - X, 0), (start, g), (rain0, g), (rain0 + 0.2, g * 0.7), (rain1, g * 0.7), (storm0 - 0.05, g * 0.7), (storm0, 0), (storm1 - X, 0), (storm1, g), (out, g), (min(DUR, out + outfade), 0)]
    if CUT == 'long':
        pts += [(T_SHOTS + 0.4, 0), (T_SHOTS + 1.6, g * 0.8), (DUR - 1.4, g * 0.8), (DUR, 0)]
    return pts
E = {
    's1_bass': day(0.9, BAR * 0.5), 's1_shaperbox': day(0.9, 0.3),
    's1_pluck': day(0.9, BAR), 's1_drums': day(0.9, full0), 's1_bell': day(0.85, full0), 's1_guitar': day(0.9, full0),
    's2_bass': [(0, 0), (storm0 - X, 0), (storm0, 1.0), (storm1, 1.0), (storm1 + 0.35, 0)],
    's2_drums': [(0, 0), (storm0 - X, 0), (storm0, 1.0), (storm1, 1.0), (storm1 + 0.35, 0)],
}
for k, g in [('n1_pluck', 1.1), ('n1_shaperbox', 1.1), ('n1_strings', 1.3), ('n1_bell', 1.1)]:
    E[k] = [(0, 0), (night0 - 0.2, 0), (night0 + 0.5, g), (E_('w7') - 0.3, g), (min(DUR, E_('w7') + 1.2), 0)]
mix = np.zeros((N, 2), np.float32)
for k, pts in E.items(): mix += st[k] * env(pts)
mix *= 0.22
sea = looped(rd(f'{A}/sea.ogg')); mix += sea * env([(0, 0), (0.8, 0.55), (DUR - 1, 0.5), (DUR, 0)]) * 0.6
gul = looped(rd(f'{A}/gulls.ogg')); mix += gul * env([(0, 0), (0.8, 0.35), (E_('w3') - 0.5, 0.3), (E_('w3') + 0.8, 0)]) * 0.5
rain = looped(rd(f'{A}/rain_storm.ogg')); mix += rain * env([(0, 0), (rain0 - 0.2, 0), (rain0 + 0.1, 0.45), (storm0, 0.8), (storm1, 0.8), (storm1 + 0.6, 0)]) * 0.5
th = rd(f'{A}/thunder.ogg')
i = int((B('w5') + 22 / F + 0.25) * SR); seg = th[:max(0, min(len(th), N - i))]; mix[i:i + len(seg)] += seg * 0.55 * np.linspace(1, 0.2, len(seg))[:, None]
if CUT == 'long':   # the little sounds of the gameplay shots, quiet
    for name, when, g in [('card', B('g1') + 0.1, 0.5), ('cast', B('g2') + 0.05, 0.5), ('catch', E_('g2') - 0.6, 0.45), ('dig', B('g3') + 12 / F, 0.5), ('dig', B('g3') + 25 / F, 0.5), ('dig', B('g3') + 38 / F, 0.5), ('dig', B('g3') + 51 / F, 0.5), ('card', B('g4') + 0.05, 0.45)]:
        s = rd(f'{A}/{name}.ogg'); i = int(when * SR); s = s[:max(0, min(len(s), N - i))]; mix[i:i + len(s)] += s * g * 0.6
mix *= np.minimum(1, np.arange(N) / (0.25 * SR))[:, None]
wav = f'{D}/audio_{CUT}.wav'
subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 'f32le', '-ar', str(SR), '-ac', '2', '-i', '-', '-af', 'loudnorm=I=-15:TP=-1.5:LRA=14', '-ar', '48000', wav], input=mix.astype(np.float32).tobytes(), check=True)

# ---- picture
args = ['ffmpeg', '-y', '-loglevel', 'error']; fc = []; n = 0
for s, bars in SHOTS:
    a, b = round(at[s][0] * F), round(at[s][1] * F)
    args += ['-framerate', str(F), '-start_number', '0', '-i', f'{OUT}/{s}/%04d.jpg']
    fc.append(f'[{n}:v]scale={W}:{H},setsar=1,tpad=stop_mode=clone:stop_duration=3,trim=end_frame={b - a},setpts=PTS-STARTPTS[v{n}]'); n += 1
parts = ''.join(f'[v{i}]' for i in range(len(SHOTS))); cnt = len(SHOTS)
if END_BARS:   # the end card over the noon sail, slowed
    ENDC = DUR - T_SHOTS
    args += ['-framerate', str(F), '-start_number', '0', '-i', f'{OUT}/w2/%04d.jpg']
    fc.append(f'[{n}:v]scale={W}:{H},setsar=1,setpts=2.0*PTS,fps={F},tpad=stop_mode=clone:stop_duration=8,trim=duration={ENDC:.3f},setpts=PTS-STARTPTS,fade=in:st=0:d=0.8[bg]'); n += 1
    parts += '[bg]'; cnt += 1
elif DUR > T_SHOTS:
    fc.append(f'color=black:s={W}x{H}:r={F}:d={DUR - T_SHOTS:.3f}[blk]'); parts += '[blk]'; cnt += 1
fc.append(f'{parts}concat=n={cnt}:v=1:a=0[base]')
OV = [('title', 0.5, at['w1'][1] - 0.5, 0.7, 0.6)]
if END_BARS: OV.append(('end', T_SHOTS + 0.5, DUR, 0.8, 0))
last = 'base'
for k, (c, a, b, fi, fo) in enumerate(OV):
    args += ['-loop', '1', '-framerate', str(F), '-i', f'{D}/ov-{c}.png']
    fade = f'fade=in:st={a}:d={fi}:alpha=1' + (f',fade=out:st={b - fo}:d={fo}:alpha=1' if fo else '')
    fc.append(f'[{n}:v]scale={W}:{H},format=rgba,trim=duration={DUR:.3f},{fade}[o{k}]')
    fc.append(f"[{last}][o{k}]overlay=enable='between(t,{a},{b})':shortest=0[m{k}]"); last = f'm{k}'; n += 1
fc.append(f'[{last}]fade=in:st=0:d=0.5,fade=out:st={DUR - 0.9:.3f}:d=0.9,trim=duration={DUR:.3f},format=yuv420p[vout]')
mp4 = f'{D}/Hoist_trailer_{"20s" if CUT == "short" else "44s"}.mp4'
args += ['-i', wav, '-filter_complex', ';'.join(fc), '-map', '[vout]', '-map', f'{n}:a', '-c:v', 'libx264', '-crf', '18', '-preset', 'medium', '-c:a', 'aac', '-b:a', '192k', '-shortest', '-movflags', '+faststart', mp4]
subprocess.run(args, check=True)
print(mp4, f'{DUR:.2f} s', {s: round(at[s][0], 2) for s, _ in SHOTS})
