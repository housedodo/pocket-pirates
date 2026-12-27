"""The written themes. One entry per piece; notation in ostlib.py. `idea` is what carries the place, for the composer.
Form: six blocks, one per 4-bar phrase. Keys stay on the game's four flats; each region has its own home note and colour."""
THEMES = []
def T(id, title, group, where, region, idea, chords, blocks, parts, form='AaBbAa', grid=16, key='Fm', pan=None):
    THEMES.append(dict(id=id, title=title, group=group, where=where, region=region, idea=idea, grid=grid, key=key, form=form, pan=pan or {},
                       chords=chords, blocks=blocks, parts=[p for p in parts.split('\n') if p.strip()]))

# ============================================================ Home Sound: A flat major, the bright side of the band's F minor
T('tama', 'Harbour Tama', 'harbour', '0,-1', 'home',
  'Your main pluck theme, bar for bar in shape, turned to A flat major. The band walks in one by one the way it does over the quests; the bell is Tama\'s.',
  {'A': 'Ab Ab/C Db Eb', 'a': 'Ab Fm Db,Eb Ab', 'B': 'Fm Db Ab Eb', 'b': 'Fm Db Bbm Eb', 'V': 'Ab Ab/C Db Eb'},
  {'A': 'c5.4 a4.2 b4.2 c5.4 e5.4 | f5.4 e5.2 c5.2 a4.8 | d5.4 c5.2 b4.2 a4.4 f4.4 | b4.4 c5.2 b4.2 g4.4 e4.4',
   'a': 'c5.4 a4.2 b4.2 c5.4 e5.4 | f5.4 e5.2 c5.2 f5.4 a5.4 | f5.4 d5.2 f5.2 e5.4 g4.4 | a4.12 r.4',
   'B': 'a5.6 g5.2 f5.4 c5.4 | d5.6 e5.2 f5.8 | e5.6 d5.2 c5.4 a4.4 | b4.4 c5.2 d5.2 b4.8',
   'b': 'a5.6 g5.2 f5.4 c5.4 | f5.4 a5.4 f5.4 d5.4 | d5.2 e5.2 f5.4 d5.4 b4.4 | e5.6 d5.2 b4.4 g4.4',
   'V': 'c5.2 r.2 a4.2 b4.2 c5.2 e5.2 r.2 e5.2 | f5.3 g5.1 e5.2 c5.2 a4.4 c5.4 | d5.2 f5.2 c5.2 b4.2 a4.2 r.2 f4.4 | b4.4 c5.2 d5.2 e5.8'},
  '''pluck:mel xx..xx
steel:mel .<xxxo
accordion:guide <xxxxo
guitar:arp@gull .xx.xx
shaper:chop@b24 ..xxxx
bass:bass@half oxxxxx
drums:drum@gull ..xxxo
bell:bell x.x.x.''', form='AaBbVa', key='Ab')

T('velto', 'Harbour Velto', 'harbour', '-2,-1', 'home',
  'The plain harbour: nets, gulls, pie. A jig that trips on the second beat of every other bar ("mind the second step").',
  {'A': 'Ab Db Ab Eb', 'a': 'Ab Db Eb Ab', 'B': 'Fm Db Ab Eb', 'b': 'Fm Db Eb Eb'},
  {'A': 'a4.2 b4.1 r.3 c5.2 e5.1 c5.3 | d5.2 c5.1 b4.3 a4.2 f4.1 a4.3 | e4.2 a4.1 r.3 c5.2 b4.1 a4.3 | b4.2 c5.1 b4.3 g4.2 e4.1 g4.3',
   'a': 'a4.2 b4.1 r.3 c5.2 e5.1 c5.3 | f5.2 e5.1 d5.3 c5.2 b4.1 a4.3 | b4.2 c5.1 r.3 d5.2 b4.1 g4.3 | a4.2 c5.1 e5.3 a4.6',
   'B': 'c5.2 f5.1 f5.3 e5.2 c5.1 a4.3 | d5.2 f5.1 f5.3 a5.2 f5.1 d5.3 | e5.2 c5.1 e5.3 a5.2 e5.1 c5.3 | d5.2 b4.1 g4.3 b4.6',
   'b': 'c5.2 f5.1 f5.3 e5.2 c5.1 a4.3 | d5.2 f5.1 a5.3 f5.2 d5.1 f5.3 | e5.2 g5.1 g5.3 b5.2 g5.1 e5.3 | d5.1 c5.1 b4.1 g4.3 e4.6'},
  '''concertina:mel xx.xxx
whistle:mel+12 ..xo.x
fiddle:third .<x.x>
guitar:chop@jig ..xxxx
bass:bass@half .xxxxo
drums:drum@jigT ..xxx.
bell:bell x.....''', grid=12, key='Ab')

# ============================================================ Free Cays: E flat with a flat seventh, three-three-two, guitar, steel drum, violin
T('saltwrack', 'Saltwrack Point', 'harbour', '5,-1', 'free',
  'Lamps lit already, a kind word. The whistle climbs the bluff in threes and always lands softly; the celesta is the lighthouse glass being polished.',
  {'A': 'Eb Db Ab Eb', 'a': 'Eb Db Ab,Bbm Eb', 'B': 'Cm Ab Eb Bbm', 'b': 'Cm Ab Db Bbm'},
  {'A': 'g4.3 b4.3 e5.6 d5.2 b4.2 | a4.3 d5.3 f5.6 e5.2 d5.2 | c5.3 e5.3 a5.6 g5.2 e5.2 | b4.12 r.4',
   'a': 'g4.3 b4.3 e5.6 d5.2 b4.2 | a4.3 d5.3 f5.6 e5.2 f5.2 | e5.3 c5.3 a4.2 b4.3 d5.3 f5.2 | e5.12 r.4',
   'B': 'g5.6 e5.2 c5.4 e5.4 | e5.3 d5.3 c5.2 a4.8 | g4.3 b4.3 e5.2 g5.6 e5.2 | f5.4 d5.4 b4.8',
   'b': 'g5.6 e5.2 c5.4 g5.4 | a5.6 g5.2 e5.4 c5.4 | f5.3 e5.3 d5.2 a4.8 | b4.4 d5.4 f5.4 d5.4'},
  '''whistle:mel+12 xx.ox.
violin:mel ..xx.x
guitar:arp@tres oxxxxo
celesta:arp@sparse+24 .x..xx
accordion:guide ..<xx>
bass:bass@tres .xxxx.
drums:drum@calypso ..xxx.''', key='Eb')

T('monar', 'Haven Monar', 'harbour', '3,4', 'free',
  'Kites: every bar is thrown up a chord and floats there. Bright steel drum. Its tavern is burned down, so the tavern\'s own chop only comes back halfway: keep that part out until it is mended.',
  {'A': 'Eb Ab Eb Bbm', 'a': 'Eb Ab Bbm Eb', 'B': 'Ab Eb Fm Cm', 'b': 'Ab Eb Fm Bbm'},
  {'A': 'b4.3 e5.3 g5.2 b5.6 g5.2 | a5.3 e5.3 c5.2 e5.8 | b4.3 e5.3 g5.2 b5.4 g5.2 e5.2 | f5.3 d5.3 b4.2 d5.8',
   'a': 'b4.3 e5.3 g5.2 b5.6 g5.2 | a5.3 c6.3 a5.2 e5.8 | d5.3 f5.3 b5.2 a5.3 f5.3 d5.2 | e5.6 b4.2 e5.8',
   'B': 'c5.2 r.1 c5.3 e5.2 a5.4 g5.2 e5.2 | b4.2 r.1 b4.3 e5.2 g5.4 e5.2 b4.2 | a4.2 r.1 a4.3 c5.2 f5.4 e5.2 c5.2 | g4.3 c5.3 e5.2 c5.8',
   'b': 'c5.2 r.1 c5.3 e5.2 a5.4 c6.2 a5.2 | b5.2 r.1 b5.3 g5.2 e5.4 g5.2 b5.2 | a5.2 r.1 a5.3 f5.2 c5.4 f5.2 a5.2 | f5.3 d5.3 f5.2 b5.8'},
  '''steel:mel xxo.xx
pluck:mel ..xx.o
marimba:arp@tres <xxxxo
shaper:chop@cal ...xxx
bass:bass@tres .xxxxx
drums:drum@soca .oxxx.
whistle:third+12 ...ox.''', key='Eb')

T('lorow', 'Harbour Lorow', 'harbour', '6,0', 'free',
  'Ivo mends nets at the end of the quay. The first four notes are a knot, tied and untied in every bar. The last line asks and gets no news: it ends on the open C.',
  {'A': 'Fm Db Ab Eb', 'a': 'Fm Db Eb Fm', 'B': 'Db Ab Bbm Fm', 'b': 'Db Ab Eb C'},
  {'A': 'c5.2 d5.2 c5.2 b4.2 c5.4 f4.4 | a4.2 b4.2 a4.2 g4.2 a4.8 | c5.2 d5.2 c5.2 b4.2 c5.4 e5.4 | b4.12 g4.4',
   'a': 'c5.2 d5.2 c5.2 b4.2 c5.4 f5.4 | f5.2 g5.2 f5.2 e5.2 d5.4 a4.4 | b4.2 c5.2 b4.2 a4.2 b4.4 e4.4 | f4.12 r.4',
   'B': 'f5.8 d5.4 f5.4 | e5.8 c5.8 | d5.4 c5.2 d5.2 f5.4 b4.4 | c5.12 r.4',
   'b': 'f5.8 a5.4 f5.4 | e5.6 f5.2 e5.4 c5.4 | b4.4 a4.2 g4.2 b4.4 e5.4 | c5.8 en4.4 g4.4'},
  '''guitar:mel x..xo.
fiddle:mel .xx.xx
violin:third+12 ....ox
harp:arp@up .<xxx.
strings:pad ..<xxo
bass:bass@tres .oxxx.
drums:drum@shaker ..xxo.''', form='AaBbab')

T('halell', 'Port Halell', 'harbour', '3,12', 'free',
  'A whitewashed shrine far down the Cays. Five notes only in the first phrase, over chords that never say major or minor; the market is gone, so there is air where it stood.',
  {'A': 'Ebsus Db Ebsus Bbm', 'a': 'Ebsus Db Gb Fm', 'B': 'Db Ab Bbm Gb', 'b': 'Db Ab Gb Fm'},
  {'A': 'b4.6 a4.2 e5.8 | f5.3 e5.3 d5.2 a4.8 | b4.6 d5.2 e5.4 a4.4 | b4.16',
   'a': 'b4.6 a4.2 e5.4 f5.4 | a5.3 f5.3 e5.2 d5.8 | d5.4 b4.4 gf4.8 | a4.8 c5.8',
   'B': 'a5.8 f5.8 | e5.6 c5.2 e5.8 | d5.3 f5.3 d5.2 b4.8 | b4.12 r.4',
   'b': 'a5.8 f5.4 d5.4 | c5.6 e5.2 a4.8 | b4.3 d5.3 gf5.2 d5.8 | c5.12 r.4'},
  '''shakuhachi:mel x.xxo.
kalimba:mel .xo.xx
kalimba:arp@sparse x.xxx.
guitar:arp@tres ..x<x.
pad:pad .xxxxo
bass:bass@whole ..xxx.
bell:bell x...x.
drums:drum@rim ..oxx.''', key='Eb')

T('calell', 'Haven Calell', 'harbour', '10,8', 'free',
  'A farm dance for banjo and fiddle, a long way out. It is a happy tune until bar 12, where a G flat steps on its foot; then it carries on as if nothing happened.',
  {'A': 'Ab Eb Fm Db', 'a': 'Ab Eb Db Ab', 'B': 'Fm Cm Db Gb', 'b': 'Fm Cm Db Eb'},
  {'A': 'a4.2 c5.2 e5.2 c5.2 f5.2 e5.2 c5.4 | b4.2 e5.2 g5.2 e5.2 b4.8 | a4.2 c5.2 f5.2 c5.2 e5.2 c5.2 a4.4 | d5.4 c5.2 a4.2 f4.8',
   'a': 'a4.2 c5.2 e5.2 c5.2 f5.2 e5.2 c5.4 | b4.2 e5.2 g5.2 b5.2 g5.4 e5.4 | f5.2 d5.2 a4.2 d5.2 f5.4 d5.4 | c5.6 b4.2 a4.4 r.4',
   'B': 'c5.4 a4.2 c5.2 f5.8 | e5.4 c5.2 e5.2 g5.8 | f5.4 d5.2 f5.2 a5.4 f5.4 | gf5.4 f5.2 d5.2 b4.8',
   'b': 'c5.4 a4.2 c5.2 f5.4 g5.4 | g5.4 e5.2 c5.2 g4.8 | a4.4 d5.2 f5.2 e5.4 d5.4 | b4.8 r.8'},
  '''fiddle:mel .xx.xo
banjo:mel x...x.
banjo:arp@gull .xxxox
harmonica:mel ...x.x
guitar:chop@off ..xxx.
bass:bass@oom oxxxx.
drums:drum@gull ..xxx.''', key='Ab')

T('sli', 'Isle of Sli', 'harbour', '13,-3', 'free',
  'A night market under lanterns: a slow habanera, clarinet close to your ear, prices said quietly. The E natural is your tavern\'s; the G flat is the deep\'s.',
  {'A': 'Fm C7 C7 Fm', 'a': 'Fm Gb C7 Fm', 'B': 'Bbm Fm Gb C', 'b': 'Bbm Fm Gb C7'},
  {'A': 'f4.3 a4.1 c5.4 b4.2 a4.2 g4.4 | en4.3 g4.1 b4.4 a4.2 g4.2 b4.4 | c5.3 d5.1 c5.4 b4.2 g4.2 en4.4 | f4.6 g4.2 a4.4 c5.4',
   'a': 'f5.3 e5.1 c5.4 d5.2 c5.2 a4.4 | b4.3 d5.1 gf5.4 f5.2 d5.2 b4.4 | c5.3 b4.1 g4.4 b4.2 g4.2 en4.4 | f4.12 r.4',
   'B': 'd5.4 f5.2 d5.2 b4.4 d5.4 | c5.4 f5.2 c5.2 a4.8 | b4.4 d5.2 b4.2 gf4.4 b4.4 | g4.4 b4.4 c5.8',
   'b': 'f5.6 e5.2 d5.4 b4.4 | c5.6 d5.2 c5.4 a4.4 | d5.6 b4.2 gf5.4 d5.4 | c5.4 en5.4 g5.8'},
  '''clarinet:mel xx..xx
violin:mel ..xx.o
guitar:chop@hab oxxxxo
vibes:hold+12 .<x.x>
pizz:arp@alb ..xx..
bass:bass@hab .xxxx.
drums:drum@hab .oxxo.''')

T('tamia', 'Isle of Tamia', 'harbour', '13,-6', 'free',
  'The night boats go out with their lamps: a rowing song. The oar is in the bass; the lamps are the vibraphone, one or two a bar, never where you expect.',
  {'A': 'Fm DbM7 Fm DbM7', 'a': 'Fm DbM7 Gb Fm', 'B': 'Bbm Eb Ab Db', 'b': 'Bbm Eb Cm Fm'},
  {'A': 'c5.3 a4.2 c5.1 f5.6 | e5.3 d5.2 c5.1 a4.6 | c5.3 a4.2 c5.1 g5.3 f5.3 | f5.2 e5.1 c5.3 d5.6',
   'a': 'c5.3 a4.2 c5.1 f5.6 | a5.2 g5.1 f5.3 c5.6 | b4.3 d5.2 b4.1 gf4.6 | a4.9 r.3',
   'B': 'd5.5 c5.1 b4.3 f4.3 | g4.5 b4.1 e5.6 | c5.5 b4.1 a4.3 e4.3 | f4.5 a4.1 d5.6',
   'b': 'd5.5 e5.1 f5.3 d5.3 | b4.5 e5.1 g5.6 | g5.3 e5.3 c5.6 | a4.3 c5.3 f4.6'},
  '''guitar:mel x.x.x.
violin:mel .xoxox
guitar:arp@roll .xxxxo
vibes:arp@drip+24 <.xxxx
pad:pad ..<xxo
bass:bass@oar oxxxxo
drums:drum@oarT ..oxx.''', grid=12)

T('loron', 'Haven Loron', 'harbour', '14,4', 'free',
  'Washing day, every day. The marimba ducks under the blue shirt (A flat) and over the red one; the G flat at the end of the line is the shirt nobody owns.',
  {'A': 'Ab Db Ab Gb', 'a': 'Ab Db Eb Ab', 'B': 'Fm Gb Fm Gb', 'b': 'Fm Gb Db Eb'},
  {'A': 'e5.2 r.2 a4.2 r.2 c5.2 e5.2 a4.4 | f5.2 r.2 a4.2 r.2 d5.2 f5.2 a4.4 | e5.2 r.2 a4.2 r.2 c5.2 e5.2 a5.4 | gf5.2 r.2 d5.2 r.2 b4.8',
   'a': 'e5.2 r.2 a4.2 r.2 c5.2 e5.2 a4.4 | f5.2 r.2 a4.2 r.2 d5.2 f5.2 a5.4 | g5.2 r.2 e5.2 r.2 b4.2 d5.2 e5.4 | a4.2 r.2 c5.2 r.2 a4.8',
   'B': 'c5.4 r.2 f5.2 e5.4 c5.4 | d5.4 r.2 gf5.2 f5.4 d5.4 | c5.4 r.2 a5.2 g5.4 e5.4 | d5.4 r.2 b4.2 gf4.8',
   'b': 'c5.4 r.2 f5.2 a5.4 f5.4 | gf5.4 r.2 f5.2 d5.4 b4.4 | a4.4 r.2 d5.2 f5.8 | g5.4 e5.4 b4.8'},
  '''marimba:mel xx..xx
ocarina:mel ..xx.o
pizz:arp@tres .<xxx.
strings:guide ..xxo.
shaper:chop@cal ...xx.
bass:bass@tres .xxxx.
drums:drum@calypso ..oxo.''', key='Ab')

T('monia2', 'Harbour Anvil', 'harbour', '13,7', 'free',
  'This one plays Port Monia\'s tune, note for note, one beat late and over the wrong chords. Nobody here has heard of the other one.',
  {'A': 'Bbm Gdim Fm Gb', 'a': 'Bbm Gdim Gb Fm', 'B': 'Gb Fm Gb Fm', 'b': 'Gb Cm Db Eb'},
  {'A': 'r.4 f5.6 a5.6 | f5.4 g5.6 b5.6 | g5.4 a5.6 f5.6 | d5.4 e5.8 c5.4',
   'a': 'r.4 f5.6 a5.6 | f5.4 g5.6 e5.6 | b4.4 d5.6 f5.6 | b5.4 a5.8 r.4',
   'B': 'r.4 b4.4 d5.2 f5.2 d5.4 | r.4 a4.4 c5.2 f5.2 c5.4 | r.4 a4.4 d5.2 f5.2 a5.4 | f5.4 c5.4 e5.2 a5.6',
   'b': 'r.4 b4.4 d5.2 f5.2 b5.4 | r.4 g5.4 e5.2 c5.2 g5.4 | r.4 f5.4 d5.2 f5.2 a5.4 | r.4 g5.4 e5.4 b4.4'},
  '''musicbox:mel x..xx.
steel:mel .xo..x
guitar:arp@sparse .xxxxo
pad:pad .<xxx>
cello:hold-12 ..xx..
bass:bass@late ..xxo.
drums:drum@rim ...xx.''')

T('belll', 'Little Belll', 'harbour', '16,-1', 'free',
  'The carved figures face the sea by day and the village after dusk. First phrase down, second phrase the same tune turned to face the other way. Your stage-3 pluck (C-A flat, D flat-G flat) is the seed.',
  {'A': 'Fm Gb Fm Gb', 'a': 'Fm Bbm Fm Bbm', 'B': 'Db Fm Gb C', 'b': 'Db Fm Gb F5'},
  {'A': 'c5.8 a4.8 | d5.8 gf4.8 | c5.4 d5.4 a4.8 | b4.4 gf4.4 d5.8',
   'a': 'c5.8 f5.8 | b4.8 f5.8 | c5.4 b4.4 f5.8 | d5.4 f5.4 b4.8',
   'B': 'a4.12 b4.4 | c5.12 a4.4 | b4.12 d5.4 | c5.16', 'b': 'f5.12 e5.4 | c5.12 f5.4 | d5.12 b4.4 | f4.16'},
  '''pluck:mel x...x.
musicbox:mel .x.x.o
cello:mel-12 ..xo..
strings:pad .<xxx>
bass:bass@whole .xxxo.
bell:bell xx.xx.
drums:drum@grey ..xx..''')

# ============================================================ the Crown: F minor with the tavern's E natural, harpsichord, oboe, horn, a snare
T('caravan', 'Caravan Reef', 'harbour', '4,-6', 'crown',
  'Awnings, three prices and one rumour. Esme\'s tune: sly, F with a flat second and a natural third (the A natural is already in your Sandbar fiddle). The second line is settled in full, on F. Paid.',
  {'A': 'F Gb F Ebm', 'a': 'F Gb Ebm F', 'B': 'Bbm F Bbm F', 'b': 'Bbm Ebm Gb F'},
  {'A': 'c5.3 d5.1 c5.2 b4.2 an4.4 c5.4 | b4.3 c5.1 b4.2 an4.2 gf4.4 b4.4 | an4.3 b4.1 c5.2 d5.2 c5.4 f5.4 | e5.3 d5.1 c5.2 b4.2 gf4.8',
   'a': 'c5.3 d5.1 c5.2 b4.2 an4.4 c5.4 | d5.3 e5.1 d5.2 b4.2 gf5.4 d5.4 | e5.3 d5.1 b4.2 gf4.2 b4.4 gf4.4 | f4.12 r.4',
   'B': 'f5.4 d5.2 e5.2 f5.2 gf5.2 f5.4 | c5.4 an4.2 b4.2 c5.2 d5.2 c5.4 | d5.4 b4.2 c5.2 d5.2 e5.2 f5.4 | an4.4 c5.4 f5.8',
   'b': 'f5.4 d5.2 e5.2 f5.2 a5.2 b5.4 | gf5.4 e5.2 f5.2 gf5.2 f5.2 e5.4 | d5.4 b4.2 c5.2 d5.2 c5.2 b4.4 | an4.6 b4.2 c5.8'},
  '''dulcimer:mel xx..xx
clarinet:mel .oxxox
fiddle:third ...x.x
guitar:chop@cal ..xxxo
bass:bass@raid .xxxx.
drone:drone xxoooo
drums:drum@bazaar .xxxx.''', key='Bbm')

T('gloomhaven', 'Gloomhaven Isle', 'harbour', '6,-5', 'crown',
  'A harbour in a sea cave. Bassoon low, every phrase of the middle part breaks off after one note, as the people do. Drips from the celesta. No drums, no children.',
  {'A': 'Fm Db Gdim C', 'a': 'Fm Db C Fm', 'B': 'Bbm Fm Gdim C', 'b': 'Bbm Fm Gb C'},
  {'A': 'f3.8 a3.4 c4.4 | d4.8 a3.8 | b3.6 a3.2 g3.4 d4.4 | c4.12 r.4',
   'a': 'f3.8 a3.4 c4.4 | f4.8 d4.4 a3.4 | g3.6 a3.2 b3.4 en3.4 | f3.12 r.4',
   'B': 'd4.4 r.4 f4.4 d4.4 | c4.4 r.4 a3.8 | b3.4 r.4 d4.4 g3.4 | c4.8 bn3.8',
   'b': 'd4.4 r.4 b3.4 f4.4 | c4.4 r.4 f4.4 c4.4 | b3.4 r.4 gf3.4 d4.4 | c4.16'},
  '''bassoon:mel xx..xx
cello:mel ..xx.o
celesta:arp@drip+24 <xxxxx
choir:pad ..<xx>
harp:arp@slow ..xxo.
bass:bass@whole .xxxxo
bell:bell-12 x..x..''')

T('monay', 'Port Monay', 'harbour', '1,-10', 'crown',
  'A terraced colonial town under the Fort. The tune goes up the terraces: the same bar three times, one step higher each time, with a snare to keep it in order.',
  {'A': 'Ab Bbm Cm Db', 'a': 'Ab Fm Bbm,C Fm', 'B': 'Fm C Fm C', 'b': 'Db Ab Db C'},
  {'A': 'a4.4 c5.2 b4.2 a4.4 e5.4 | b4.4 d5.2 c5.2 b4.4 f5.4 | c5.4 e5.2 d5.2 c5.4 g5.4 | f5.4 a5.2 g5.2 f5.8',
   'a': 'a5.4 g5.2 f5.2 e5.4 c5.4 | a4.4 c5.2 e5.2 f5.4 c5.4 | d5.4 f5.4 en5.4 g5.4 | f5.12 r.4',
   'B': 'c5.2 f5.2 a5.4 g5.2 f5.2 c5.4 | b4.2 c5.2 en5.4 g5.2 en5.2 c5.4 | a4.2 c5.2 f5.4 e5.2 d5.2 c5.4 | g4.4 c5.4 en5.8',
   'b': 'f5.2 a5.2 f5.4 d5.4 a4.4 | c5.2 e5.2 a5.4 e5.4 c5.4 | d5.2 f5.2 a5.4 g5.2 f5.2 d5.4 | c5.4 b4.4 g4.8'},
  '''harpsichord:mel xxo..x
oboe:mel ..xx.o
horn:mel-12 ....x.
pizz:arp@alb .xxxxx
strings:pad ..<xxo
bass:bass@oom .xxxx.
drums:drum@march ..oxx.''')

T('pelina', 'Port Pelina', 'harbour', '8,-8', 'crown',
  'A choir town, half its houses shut. A four-part hymn; tea for two. In the last phrases the second voice stops and the first goes on alone: one cup goes cold.',
  {'A': 'Ab Eb Fm Db', 'a': 'Ab Eb Bbm C', 'B': 'Fm Cm Db Ab', 'b': 'Fm Cm Db C'},
  {'A': 'e5.8 c5.4 a4.4 | b4.8 g4.4 b4.4 | a4.8 c5.4 f5.4 | f5.8 d5.8',
   'a': 'e5.8 c5.4 e5.4 | g5.8 e5.4 b4.4 | d5.6 c5.2 b4.4 f5.4 | en5.12 r.4',
   'B': 'f5.4 g5.4 a5.4 f5.4 | e5.4 g5.4 c5.8 | d5.4 e5.4 f5.4 a4.4 | c5.12 r.4',
   'b': 'f5.4 g5.4 a5.4 c6.4 | b5.4 g5.4 e5.8 | f5.4 e5.4 d5.4 a4.4 | g4.12 r.4'},
  '''oboe:mel xxxxxx
clarinet:third .xxx..
choir:pad .<xxo.
reed:pad oxx...
harp:arp@slow ..xxx.
cello:guide-12 ..xxxo
bell:bell x...x.''', key='Ab')

T('pelia', 'Harbour Pelia', 'harbour', '-8,-12', 'crown',
  'Another choir town, another shut tavern, further out. Half steps rub against the tavern\'s C major; the second phrase slips through a G flat and nobody corrects it.',
  {'A': 'Fm C Db C', 'a': 'Fm C Gb F5', 'B': 'Bbm Fm C Fm', 'b': 'Bbm Fm Gb C'},
  {'A': 'c5.6 d5.2 c5.4 a4.4 | g4.6 a4.2 b4.4 g4.4 | a4.6 b4.2 a4.4 f4.4 | en4.8 g4.8',
   'a': 'c5.6 d5.2 f5.4 c5.4 | b4.6 a4.2 g4.4 en4.4 | gf4.6 b4.2 d5.4 b4.4 | c5.16',
   'B': 'f5.4 e5.4 d5.8 | e5.4 d5.4 c5.8 | d5.4 c5.4 b4.4 g4.4 | a4.16',
   'b': 'f5.4 a5.4 d5.8 | c5.4 f5.4 a4.8 | b4.4 d5.4 gf4.8 | g4.8 r.8'},
  '''choir:mel x.xxo.
violin:mel .x.o.x
reed:pad .<xxx>
harpsichord:arp@slow ..xxx.
cello:hold-12 .xxxxo
bass:bass@whole ..xxo.
drums:drum@grey ...xx.''')

T('fen', 'Little Fen', 'harbour', '0,-15', 'crown',
  'A farm on a fen. A country dance that keeps stopping to listen after its first note.',
  {'A': 'Fm Fm Gb Fm', 'a': 'Fm Db Gb C', 'B': 'Db Cm Bbm C', 'b': 'Db Cm Gb F5'},
  {'A': 'c5.4 r.4 a4.2 b4.2 c5.4 | f4.4 r.4 a4.8 | b4.4 r.4 gf4.2 a4.2 b4.4 | c5.4 r.4 f4.8',
   'a': 'c5.4 r.4 a4.2 c5.2 f5.4 | d5.4 r.4 a4.8 | b4.4 r.4 d5.2 b4.2 gf4.4 | g4.4 r.4 en4.8',
   'B': 'f5.6 e5.2 d5.8 | e5.6 d5.2 c5.8 | d5.6 c5.2 b4.8 | c5.6 b4.2 g4.8',
   'b': 'f5.6 a5.2 f5.8 | g5.6 e5.2 c5.8 | b4.6 d5.2 gf5.8 | c5.8 r.8'},
  '''pizz:mel xx..xx
bassoon:mel-12 .x..ox
oboe:mel ..xx..
strings:pad ..<xx.
harpsichord:chop@one .xxxxo
bass:bass@late .xxxo.
drums:drum@clock ..oxo.''')

# ============================================================ the Reef: F Dorian and Phrygian, stomps, concertina and fiddle, your raiders' bass
T('velay', 'Port Velay', 'harbour', '-3,5', 'reef',
  'Wreckers with a church that lost its music in the fire. A stamping hymn, square and proud, a little rusty; the D natural is the one from your Sandbar fiddles.',
  {'A': 'Fm Bb Fm Eb', 'a': 'Fm Bb Eb Fm', 'B': 'Ab Eb Fm Bb', 'b': 'Ab Eb Fm Eb'},
  {'A': 'f4.4 f4.2 a4.2 c5.4 f5.4 | dn5.4 b4.2 c5.2 dn5.8 | c5.4 a4.2 c5.2 f5.4 c5.4 | b4.4 g4.4 e4.8',
   'a': 'f4.4 f4.2 a4.2 c5.4 f5.4 | f5.4 dn5.2 f5.2 b5.8 | g5.4 e5.2 g5.2 b4.4 e5.4 | f5.8 r.8',
   'B': 'a5.4 a5.2 g5.2 e5.4 c5.4 | g5.4 g5.2 f5.2 e5.4 b4.4 | f5.4 f5.2 e5.2 c5.4 a4.4 | b4.4 dn5.4 f5.8',
   'b': 'a5.4 c6.2 a5.2 e5.4 a5.4 | g5.4 b5.2 g5.2 e5.4 g5.4 | f5.4 a5.2 f5.2 c5.4 a4.4 | b4.4 g4.4 b4.4 e5.4'},
  '''concertina:mel xx.xxo
fiddle:mel .oxxxx
choir:mel-12 ..x.x.
guitar:chop@b24 .xxxxo
bass:bass@raid ..xxx.
bass:bass@oom ox....
drums:drum@stomp .oxxx.''')

T('galra', 'Harbour Galra', 'harbour', '0,6', 'reef',
  'Bastien\'s choir. Nobody leads it: after every second bar all of them breathe in together, a full beat of nothing. The bell strikes twice for Tama. Twice is plenty.',
  {'A': 'Fm Bbm Eb Ab', 'a': 'Fm Bbm C Fm', 'B': 'Db Ab Bbm Fm', 'b': 'Db Ab Gdim C'},
  {'A': 'c5.4 c5.4 d5.4 c5.4 | f5.6 e5.2 d5.4 r.4 | e5.4 d5.4 c5.4 b4.4 | c5.12 r.4',
   'a': 'c5.4 c5.4 d5.4 f5.4 | b5.6 a5.2 f5.4 r.4 | g5.4 f5.4 en5.4 g5.4 | f5.12 r.4',
   'B': 'a5.6 g5.2 f5.4 a5.4 | e5.6 f5.2 e5.4 r.4 | d5.6 e5.2 f5.4 d5.4 | c5.12 r.4',
   'b': 'f5.6 g5.2 a5.4 f5.4 | e5.4 a5.4 c6.4 r.4 | b5.6 a5.2 g5.4 d5.4 | c5.8 en5.8'},
  '''choir:mel xxxxxx
choir:third .xxxx.
cello:mel-24 ..xxxo
concertina:guide ..<xx.
reed:pad ...xxo
bass:bass@whole ...xx.
bell:bell@2 x..x..''')

T('perto', 'Port Perto', 'harbour', '-11,5', 'reef',
  'Market, tavern and yard all broken. The tune has holes where beats should be. Written so you can mend it: give the gaps to a new instrument for each thing the player repairs.',
  {'A': 'Fm Fm Gb Fm', 'a': 'Fm Fm Eb Fm', 'B': 'Db Eb Fm Gb', 'b': 'Db Eb C Fm'},
  {'A': 'f4.4 r.4 c5.4 r.4 | a4.2 b4.2 c5.4 r.8 | b4.4 r.4 d5.4 r.4 | c5.2 b4.2 a4.4 r.8',
   'a': 'f4.4 r.4 c5.4 f5.4 | e5.2 d5.2 c5.4 r.8 | b4.4 r.4 g4.4 e4.4 | f4.8 r.8',
   'B': 'a4.4 d5.4 f5.4 r.4 | g4.4 b4.4 e5.4 r.4 | a4.4 c5.4 f5.4 a5.4 | gf5.6 f5.2 d5.8',
   'b': 'a4.4 d5.4 f5.4 a5.4 | g5.4 e5.4 b4.4 r.4 | c5.4 en5.4 g5.4 r.4 | f5.12 r.4'},
  '''concertina:mel x.xxx.
fiddle:mel .x..xo
pluck:echo@4 .<xxxo
marimba:arp@sparse ..xxx.
strings:hold ...xxo
bass:bass@late .oxxx.
drums:drum@hammer x.oxxo''')

T('sai', 'The Sai', 'harbour', '-7,12', 'reef',
  'Rowing out at night from a farm shore. Pan flute over one slow oar; the flat second leans on every other bar like a boat taking water.',
  {'A': 'Fm Gb Fm Ebm', 'a': 'Fm Gb Ebm Fm', 'B': 'Bbm Fm Gb Fm', 'b': 'Bbm Fm Ebm C'},
  {'A': 'c5.6 a4.3 c5.3 | d5.6 b4.3 gf4.3 | a4.6 c5.3 f5.3 | e5.6 b4.6', 'a': 'c5.6 a4.3 c5.3 | gf5.6 f5.3 d5.3 | b4.6 gf4.3 e4.3 | f4.9 r.3',
   'B': 'f5.3 d5.3 b4.6 | c5.3 a4.3 f4.6 | b4.3 d5.3 gf5.3 d5.3 | c5.12', 'b': 'f5.3 a5.3 f5.6 | e5.3 c5.3 a4.6 | gf4.3 b4.3 e5.6 | en5.9 r.3'},
  '''panflute:mel xx..xx
fiddle:mel ..xxo.
guitar:arp@rock .xxxx.
cello:guide-12 .<xxxo
bass:bass@oar xxxxxo
drums:drum@oarT .oxxx.''', grid=12)

# ============================================================ the Lantern Guild: D flat, reed organ, celesta, bells. Every tune starts two long, one short
T('monia', 'Port Monia', 'harbour', '-5,-2', 'lantern',
  '"Two long for the Point, one short for the Rock": nearly every bar of the first two phrases is that rhythm. A bright Lydian G over D flat. (Harbour Monia, far east, has the same tune.)',
  {'A': 'Db Eb/Db Db Ab', 'a': 'Db Eb/Db Bbm Ab', 'B': 'Bbm Fm Db Ab', 'b': 'Bbm Cm Db Eb'},
  {'A': 'f5.6 a5.6 f5.4 | g5.6 b5.6 g5.4 | a5.6 f5.6 d5.4 | e5.8 c5.8', 'a': 'f5.6 a5.6 f5.4 | g5.6 e5.6 b4.4 | d5.6 f5.6 b5.4 | a5.12 r.4',
   'B': 'b4.4 d5.2 f5.2 d5.8 | a4.4 c5.2 f5.2 c5.8 | a4.4 d5.2 f5.2 a5.4 f5.4 | e5.4 c5.2 e5.2 a5.8',
   'b': 'b4.4 d5.2 f5.2 b5.8 | g5.4 e5.2 c5.2 g5.8 | f5.4 d5.2 f5.2 a5.4 f5.4 | g5.4 e5.4 b4.8'},
  '''celesta:mel x.xxox
accordion:mel .x..xo
steel:mel ...x.x
reed:pad .<xxxo
guitar:arp@tres ..xxxx
bass:bass@half .xxxx.
bell:bell x.x.x.
drums:drum@gull ..oxo.''', key='Db')

T('galia', 'Port Galia', 'harbour', '-8,-2', 'lantern',
  'Greta draws every fish in the harbour: two long looks and a short one, then three quick strokes of the pencil. A shrine choir behind the shutters.',
  {'A': 'Bbm Db Ab Eb', 'a': 'Bbm Db Eb Fm', 'B': 'Db Eb Fm Cm', 'b': 'Db Eb Cm F5'},
  {'A': 'f5.6 d5.6 b4.4 | a4.2 b4.1 d5.1 f5.12 | e5.6 c5.6 a4.4 | g4.2 a4.1 b4.1 e5.12',
   'a': 'f5.6 d5.6 f5.4 | a5.2 f5.1 d5.1 a4.12 | g4.6 b4.6 e5.4 | c5.12 r.4',
   'B': 'f5.2 g5.2 a5.4 a5.8 | g5.2 a5.2 b5.4 g5.8 | a5.2 g5.2 f5.4 c5.8 | e5.2 d5.2 c5.4 g4.8',
   'b': 'f5.2 g5.2 a5.4 d6.8 | b5.2 a5.2 g5.4 e5.8 | g5.2 f5.2 e5.4 c5.8 | f5.16'},
  '''celesta:mel xxo..x
violin:mel ..xxx.
choir:pad .<xxxo
harp:arp@up ..xxx.
pizz:bass@half+12 .xxxo.
bass:bass@whole ...xx.
bell:bell x..x..''', key='Db')

T('hesk', 'Haven Hesk', 'harbour', '-12,-3', 'lantern',
  'The fog harbour in its own stages: Hesper and her lamp alone, a flicker, stirring, bustling twice over, then the lamp alone again. Cut it by phrase and each stage of the rebuilding has its music.',
  {'A': 'Db Fm Bbm Ab', 'a': 'Db Fm Gb Db', 'B': 'Bbm Eb Ab Db', 'b': 'Bbm Eb Cm Ab'},
  {'A': 'a4.6 d5.6 f5.4 | e5.6 c5.6 a4.4 | b4.6 d5.6 f5.4 | e5.12 r.4', 'a': 'a4.6 d5.6 f5.4 | a5.6 f5.6 c5.4 | d5.6 b4.6 gf4.4 | a4.12 r.4',
   'B': 'd5.4 b4.2 d5.2 f5.4 d5.4 | e5.4 b4.2 e5.2 g5.4 e5.4 | c5.4 e5.2 a5.2 g5.4 e5.4 | f5.4 d5.2 f5.2 a5.8',
   'b': 'f5.4 d5.2 f5.2 b5.4 f5.4 | g5.4 e5.2 g5.2 b5.4 g5.4 | e5.4 c5.2 e5.2 g5.4 e5.4 | c5.4 e5.4 a5.8'},
  '''reed:mel xxo..x
celesta:arp@sparse+24 .<xxx.
accordion:mel ..xxx.
fiddle:mel ...xx.
guitar:arp@gull ..xxx.
shaper:chop@b24 ...xx.
bass:bass@half ..xxx.
bell:bell x..xx.
drums:drum@gull ...ox.''', form='AaBbBA', key='Db')

# ============================================================ the Drowned: F with a G flat, marble and water. Fewer notes than rests; hardly any drums
T('hal', 'Little Hal', 'harbour', '-12,13', 'drowned',
  'Dorin\'s sea wall. The tune is laid in courses: each pair of bars the same shape, one stone higher. One hammer, only the one. The last note is the stone that fits.',
  {'A': 'Fm Fm Gb Gb', 'a': 'Ab Ab Bbm Bbm', 'B': 'Fm Gb Fm Gb', 'b': 'Fm Db Gb F5'},
  {'A': 'f4.8 a4.8 | c5.12 r.4 | gf4.8 b4.8 | d5.12 r.4', 'a': 'a4.8 c5.8 | e5.12 r.4 | b4.8 d5.8 | f5.12 r.4',
   'B': 'c5.4 r.12 | d5.4 r.4 b4.8 | c5.4 r.12 | b4.4 r.4 gf4.8', 'b': 'c5.4 r.4 f5.8 | a5.12 r.4 | gf5.8 d5.8 | c5.16'},
  '''horn:mel xx..x.
cello:mel-12 ..xx.x
strings:pad .<x.x>
harp:arp@slow ..oxo.
drums:drum@hammer xxxxxo
drone:drone o.x.x.''', form='AaBbab')

T('velo', 'Isle of Velo', 'harbour', '9,17', 'drowned',
  'Velto\'s jig, as somebody who once passed through Velto might remember it: the steps are there, the dancers are not.',
  {'A': 'Fm Fm Gb Gb', 'a': 'Fm Fm Gb Gb', 'B': 'Fm Fm Db Db', 'b': 'Ab Ab Gb F5'},
  {'A': 'a4.4 b4.2 r.6 | c5.4 e5.2 c5.6 | d5.4 b4.2 r.6 | b4.4 a4.2 gf4.6', 'a': 'e4.4 a4.2 r.6 | c5.4 b4.2 a4.6 | b4.4 d5.2 r.6 | gf4.12',
   'B': 'c5.4 f5.2 f5.6 | r.6 e5.6 | d5.4 f5.2 a5.6 | r.6 d5.6', 'b': 'e5.4 c5.2 e5.6 | r.6 a4.6 | b4.4 gf4.2 b4.6 | c5.12'},
  '''concertina:mel x..x..
musicbox:mel+12 .x..xo
vibes:echo@6 ..xx..
glass:pad <xxxx>
cello:hold-12 ..xxo.
bell:bell x...x.''', grid=12)

T('dagon', "Dagon's Rest", 'harbour', '19,-3', 'drowned',
  'Two carved heads at the harbour mouth, two low horns answering each other across the water. Nobody looks at you. No drums, and nothing high.',
  {'A': 'F5 F5 Gb F5', 'a': 'F5 Ebm Gb F5', 'B': 'Bbm F5 Bbm C', 'b': 'Gb F5 Ebm F5', 'X': 'F5 F5 Gb F5'},
  {'A': 'f3.12 gf3.4 | f3.16 | b3.12 a3.4 | f3.16', 'a': 'c4.12 d4.4 | b3.16 | gf3.12 a3.4 | f3.16',
   'B': 'd4.8 b3.8 | c4.16 | f3.8 b3.8 | bn3.8 c4.8', 'b': 'd4.8 gf3.8 | c4.16 | b3.8 gf3.8 | f3.16',
   'X': 'r.16 | r.8 b2.4 c3.4 | b2.16 | r.16', 'Y': 'r.16 | r.8 f3.4 gf3.4 | f3.16 | r.16'},
  '''horn:mel xxox.o
tuba:mel/XXYXXX xxxxx.
choir:pad-12 .<xxx>
glass:hold ..x.x.
drone:drone oxxxxo
bell:bell-12 x..x..''', form='AaBbAA')

T('vel', 'Isle of Vel', 'harbour', '19,4', 'drowned',
  '"We call our names on the way in, so the harbour knows who it is getting." One voice calls two notes; two bars later the harbour answers, a little lower than it was asked.',
  {'A': 'Fm Fm Gb Gb', 'a': 'Fm Fm Gb Gb', 'B': 'Db Db Gb Gb', 'b': 'Ebm Ebm F5 F5'},
  {'A': 'c5.4 f5.12 | r.16 | d5.4 gf5.12 | r.16', 'a': 'c5.4 a5.12 | r.16 | b4.4 d5.12 | r.16',
   'B': 'f5.4 e5.4 d5.8 | r.16 | d5.4 b4.12 | r.16', 'b': 'b4.4 gf4.12 | r.16 | c5.4 f4.12 | r.16',
   'X': 'r.16 | b4.4 e5.12 | r.16 | c5.4 f5.12', 'x': 'r.16 | b4.4 gf5.12 | r.16 | a4.4 c5.12', 'Y': 'r.16 | e5.4 c5.12 | r.16 | b4.4 a4.12', 'y': 'r.16 | a4.4 f4.12 | r.16 | r.16'},
  '''voice:mel xxxxx.
choir:mel/XxYyXx .xxxxo
glass:pad .<xxx>
harp:arp@sparse ..oxo.
drone:drone ..xxoo
bell:bell-12 x.....''')

T('gala', 'Isle of Gala', 'harbour', '-10,-17', 'drowned',
  'Fresh whitewash that never dries. Single drops on the vibraphone; under them a line that sinks by half steps, C, B, B flat, A flat, and later climbs back the same way.',
  {'A': 'Fm Fm Gb Gb', 'a': 'Ab Ab Db Db', 'B': 'Fm F5 Bbm Db', 'b': 'Db Bbm F5 Fm'},
  {'A': 'c5.2 r.6 a4.2 r.6 | f5.2 r.14 | d5.2 r.6 b4.2 r.6 | gf5.2 r.14', 'a': 'e5.2 r.6 c5.2 r.6 | a5.2 r.14 | f5.2 r.6 d5.2 r.6 | a4.2 r.14',
   'B': 'c5.16 | bn4.16 | b4.16 | a4.16', 'b': 'a4.16 | b4.16 | bn4.16 | c5.16'},
  '''vibes:mel/AaAaAa xxoxxo
violin:mel ..xx..
cello:mel-12 ...x..
glass:pad .<xxx>
celesta:arp@drip+24 ..o.xo
drone:drone x.x.x.''')

T('taa', 'Isle of Taa', 'harbour', '-19,5', 'drowned',
  'It says Taa over the pier. It is Tama\'s tune with the middle gone: your main pluck theme in F minor, bars missing, a music box and one far steel drum. Best heard after Tama.',
  {'A': 'Fm Fm/Ab Gb F5', 'a': 'Fm Fm/Ab Db F5', 'B': 'Fm Fm Gb Gb', 'b': 'Fm Db Gb F5'},
  {'A': 'c5.4 a4.2 r.6 e5.4 | f5.4 r.4 a4.8 | d5.4 b4.2 r.6 gf4.4 | r.8 f4.8', 'a': 'c5.4 r.8 e5.4 | f5.4 e5.2 r.10 | d5.4 r.4 f4.8 | r.16',
   'B': 'a5.6 g5.2 r.8 | r.16 | d5.6 b4.2 r.8 | r.16', 'b': 'a5.6 r.10 | d5.16 | b4.6 r.10 | c5.16'},
  '''musicbox:mel xx.xx.
steel:mel ..x.ox
accordion:hold ..<x>.
glass:pad .xxxx>
bass:bass@whole .oo.o.
bell:bell x.x.x.''')

T('cal', 'Rest of Cal', 'harbour', '17,11', 'drowned',
  'Terraces that go down into the water and do not stop there. Every phrase is a stair; none of them is walked back up.',
  {'A': 'Bbm Gb Ebm Fm', 'a': 'Db Bbm Gb F5', 'B': 'Fm Ebm Db Gb', 'b': 'Bbm Gb Ebm F5'},
  {'A': 'f5.8 e5.8 | d5.16 | c5.8 b4.8 | a4.16', 'a': 'a4.8 gf4.8 | f4.16 | e4.8 d4.8 | c4.16',
   'B': 'c5.8 r.8 | b4.8 r.8 | a4.8 r.8 | gf4.16', 'b': 'f5.8 r.8 | d5.8 r.8 | b4.8 r.8 | c5.16'},
  '''choir:mel xx.xxo
organ:pad .<xxx>
cello:mel-12 ..xoxx
harp:arp@down .ox.x.
drone:drone ..xxx.
bell:bell-12 x...x.''')

T('beyond', 'The other Drowned harbours', 'harbour', 'every Drowned harbour past about 2300 from home', 'drowned',
  'One piece for all the harbours further out (there is no end of them, and RULES 26 wants near silence there). Your stage-3 pluck, exactly, with two empty bars after every two notes.',
  {'A': 'Fm Fm Gb Gb', 'a': 'Fm Fm Db Db', 'B': 'F5 F5 Gb Gb', 'b': 'F5 F5 Gb F5'},
  {'A': 'c5.4 a4.12 | r.16 | d5.4 gf4.12 | r.16', 'a': 'r.16 | c5.4 r.12 | r.16 | a4.4 r.12', 'B': 'c5.16 | bn4.16 | r.16 | r.16', 'b': 'r.16 | r.16 | d5.4 gf4.12 | r.16'},
  '''pluck:mel x.xx.x
glass:pad .<x>..
cello:mel/AaBbBa-12 ..x.x.
drone:drone xxoxxo
bell:bell x..x..''')

# ============================================================ PLACES that carry the story
T('players', "The Two Players (Teo's Sandbar, Ilse's Rock)", 'place', '4,1 and 8,2', 'free',
  'He starts, she finishes. The guitar opens with the eight notes the captain hums at the Table (F A flat C B flat C A flat B flat F, from endscenes.js); the violin answers; at the end they play it together, a third apart, and it comes to rest in A flat major. The one piece that ends well.',
  {'A': 'Fm Fm Bbm Fm', 'a': 'Fm Eb Db Fm', 'B': 'Ab Fm Bbm Fm', 'b': 'Db Ab Eb Fm', 'E': 'Fm Fm Bbm Ab'},
  {'A': 'f4.4 a4.4 c5.8 | b4.4 c5.4 a4.8 | b4.4 f4.12 | r.16', 'a': 'c5.4 e5.4 f5.8 | e5.4 c5.4 b4.8 | a4.4 b4.4 c5.4 a4.4 | f4.12 r.4',
   'B': 'a5.8 g5.4 e5.4 | f5.8 c5.8 | d5.4 e5.4 f5.4 d5.4 | c5.12 r.4', 'b': 'f5.8 e5.4 d5.4 | e5.8 c5.8 | b4.4 c5.4 b4.4 g4.4 | a4.8 c5.8',
   'E': 'f4.4 a4.4 c5.8 | b4.4 c5.4 a4.8 | b4.4 f4.12 | a4.12 r.4'},
  '''guitar:mel/A-Bb-E x.xx.x
violin:mel/-aBba- .xxxx.
violin:third ...x.x
guitar:arp@slow oxoxxo
strings:pad ...<xo
harp:arp@up ...ox.
cello:hold-12 ..xxxx''', form='AaBbaE', key='Ab')

T('bell', 'The Drowned Bell', 'place', '1,2', 'home',
  'A leaning tower, near home. The band\'s bell, an octave down, as if from under the water; a slow rise to the C and a pause each time to count.',
  {'A': 'Fm Db Fm Ab', 'a': 'Fm Db Gb F5', 'B': 'Db Cm Bbm Fm', 'b': 'Db Cm Gb F5'},
  {'A': 'f4.6 c5.6 a4.4 | d5.12 c5.4 | a4.6 c5.6 f5.4 | e5.12 r.4', 'a': 'f4.6 c5.6 a4.4 | d5.8 f5.8 | b4.6 gf4.6 d5.4 | c5.12 r.4',
   'B': 'a5.12 f5.4 | g5.12 e5.4 | f5.12 d5.4 | c5.16', 'b': 'a5.8 d5.8 | g5.8 c5.8 | b4.8 d5.8 | f4.16'},
  '''harp:mel xx.x.x
cello:mel-12 ..xxxo
glass:pad .<xxx>
harp:arp@slow .oxxo.
choir:hold ...xx.
bass:bass@whole ..xxo.
bell:bell-12 xxxxxx''')

T('grove', 'Hollowgreen', 'place', '-3,2', 'lantern',
  'A dark green wood on a small isle. Ocarina and marimba, Dorian: the D natural is the light between the trees. The second half goes in under them.',
  {'A': 'Fm Bb Fm Bb', 'a': 'Fm Bb Eb Fm', 'B': 'Ab Eb Bb Fm', 'b': 'Ab Eb Db Eb'},
  {'A': 'c5.3 dn5.1 c5.4 a4.2 c5.2 f5.4 | dn5.12 r.4 | c5.3 dn5.1 c5.4 f4.2 a4.2 c5.4 | b4.12 r.4',
   'a': 'f5.3 g5.1 f5.4 c5.2 e5.2 c5.4 | dn5.4 f5.4 b5.8 | g5.3 f5.1 e5.4 b4.2 g4.2 b4.4 | c5.12 r.4',
   'B': 'c5.8 e5.4 a5.4 | g5.8 b4.8 | dn5.8 f5.4 dn5.4 | c5.12 r.4', 'b': 'e5.8 c5.4 a4.4 | b4.8 g5.8 | f5.8 d5.4 a4.4 | b4.12 r.4'},
  '''ocarina:mel xx.oxx
panflute:mel ..xx.o
marimba:arp@tres .xxxxo
guitar:arp@sparse x.xx.x
pad:pad .<xxx>
bass:bass@whole ..xxx.
drums:drum@shaker ..oxo.''')

T('wick', "Wick's Rock", 'place', '4,-3', 'crown',
  'A lighthouse alone. One long note and a quick turn: the beam coming round. The celesta sweeps under it at an even pace and never waits for the tune.',
  {'A': 'Fm DbM7 Ab Eb', 'a': 'Fm DbM7 Bbm C', 'B': 'Ab Eb Db Ab', 'b': 'Ab Eb Db C'},
  {'A': 'c5.10 b4.2 a4.4 | f4.10 a4.2 c5.4 | e5.10 d5.2 c5.4 | b4.16', 'a': 'c5.10 e5.2 f5.4 | a5.10 f5.2 c5.4 | d5.10 c5.2 b4.4 | g4.8 en4.8',
   'B': 'e5.4 r.4 e5.2 f5.2 e5.4 | b4.4 r.4 e5.2 g5.2 e5.4 | f5.4 r.4 f5.2 e5.2 d5.4 | c5.16', 'b': 'a5.4 r.4 a5.2 g5.2 e5.4 | g5.4 r.4 g5.2 f5.2 b4.4 | d5.4 r.4 f5.2 d5.2 a4.4 | g4.16'},
  '''clarinet:mel xx.xxx
celesta:arp@up+12 oxxxxo
oboe:mel ..xo..
strings:pad ..<xx>
cello:guide-12 .xxxx.
bell:bell x..x..''')

T('lagoon', 'Glass Lagoon', 'place', '5,3', 'free',
  'Water so still you can see what is under it. E flat with an A natural, the two chords of your second night fiddle: beautiful, and slightly too high up.',
  {'A': 'Eb F/Eb Eb F/Eb', 'a': 'Eb F/Eb Ab Eb', 'B': 'Ab Cm Eb Bb', 'b': 'Ab Cm F F'},
  {'A': 'b4.4 e5.4 g5.8 | an5.6 g5.2 f5.8 | b4.4 g5.4 b5.8 | an5.12 r.4', 'a': 'b4.4 e5.4 g5.4 b5.4 | c6.6 b5.2 an5.8 | a5.4 e5.4 c5.8 | b4.12 r.4',
   'B': 'c5.8 e5.4 g5.4 | g5.8 c5.8 | e5.8 g5.4 b5.4 | dn5.8 f5.8', 'b': 'e5.8 c5.4 e5.4 | g5.12 e5.4 | an5.8 f5.4 c5.4 | an4.16'},
  '''vibes:mel xx.xxo
violin:mel ..xx.x
glass:pad <xxxx>
harp:arp@up+12 .xx.x.
kalimba:arp@sparse+12 ..xxxo
bass:bass@whole ..xxx.''', key='Eb')

T('customs', 'Customs Pier', 'place', '1,-5', 'crown',
  'A long grey pier where you are written down. Clockwork: every note short, every line ruled off with a tick from the snare. The four equal notes in the middle are a stamp.',
  {'A': 'Fm C Fm C', 'a': 'Fm Bbm C7 Fm', 'B': 'Ab Eb Db C', 'b': 'Ab Eb Fm C'},
  {'A': 'c5.2 r.2 c5.2 r.2 d5.2 c5.2 b4.2 a4.2 | g4.2 r.2 g4.2 r.2 a4.2 g4.2 f4.2 en4.2 | f4.2 r.2 a4.2 r.2 c5.2 b4.2 a4.2 g4.2 | c5.4 r.12',
   'a': 'c5.2 r.2 c5.2 r.2 d5.2 c5.2 b4.2 a4.2 | b4.2 r.2 d5.2 r.2 f5.2 d5.2 b4.2 a4.2 | g4.2 r.2 b4.2 r.2 d5.2 b4.2 g4.2 en4.2 | f4.4 r.12',
   'B': 'e5.4 r.4 c5.4 r.4 | b4.4 r.4 g4.4 r.4 | a4.4 r.4 f4.4 r.4 | g4.2 g4.2 g4.2 g4.2 c5.4 r.4',
   'b': 'c5.4 r.4 e5.4 r.4 | b4.4 r.4 e5.4 r.4 | a4.4 r.4 c5.4 r.4 | en4.2 en4.2 en4.2 en4.2 g4.4 r.4'},
  '''harpsichord:mel xx.oxx
bassoon:mel-12 .xxxox
pizz:mel ..xx..
strings:pad ...<x.
harpsichord:chop@q ..xx..
bass:bass@oom xxxxxo
drums:drum@clock xxxxxx''')

T('cup', 'The Cup', 'place', '6,2', 'free',
  'A lone table on a beach, two cups, one name rubbed out. Your tavern\'s own chords, with a duet written for two and the second part only turning up in two phrases.',
  {'A': 'Fm Eb Db C', 'a': 'Fm Eb Db C', 'B': 'Ab Eb Fm C', 'b': 'Ab Eb Fm C'},
  {'A': 'c5.6 a4.2 f4.4 a4.4 | b4.6 g4.2 e4.4 g4.4 | a4.6 f4.2 d4.4 f4.4 | g4.8 r.8', 'a': 'f5.6 c5.2 a4.4 c5.4 | e5.6 b4.2 g4.4 b4.4 | d5.6 a4.2 f4.4 a4.4 | c5.4 r.12',
   'B': 'e5.4 c5.2 e5.2 a5.4 r.4 | g5.4 e5.2 g5.2 b4.4 r.4 | a4.4 c5.2 f5.2 a5.4 r.4 | g5.4 en5.4 r.8', 'b': 'c5.4 a4.2 c5.2 e5.4 r.4 | b4.4 g4.2 b4.2 e5.4 r.4 | c5.4 a4.2 c5.2 f5.4 r.4 | en5.4 c5.4 r.8'},
  '''harmonica:mel xxxoxx
clarinet:third ..xx..
guitar:chop@b24 xxxx.x
shaper:chop@b24 ....x.
bass:bass@half .xxxxo
drums:drum@tavern ...ox.
drums:drum@dice .xx...''')

T('hammock', 'The Hammock Isle', 'place', '7,-2', 'free',
  'They sleep, and murmur numbers. A lullaby that rocks between two notes; in the middle part one note is said three times over, like counting.',
  {'A': 'Ab Db Ab Eb', 'a': 'Ab Db Eb Ab', 'B': 'Fm Db Ab Eb', 'b': 'Fm Db Eb Bbm'},
  {'A': 'e5.3 c5.3 e5.3 c5.3 | f5.3 d5.3 a4.6 | e5.3 c5.3 a4.3 c5.3 | b4.9 r.3', 'a': 'e5.3 c5.3 e5.3 a5.3 | f5.3 d5.3 f5.6 | e5.3 b4.3 d5.3 g4.3 | a4.9 r.3',
   'B': 'c5.2 c5.1 c5.3 a4.6 | d5.2 d5.1 d5.3 a4.6 | c5.2 c5.1 c5.3 e5.6 | b4.2 b4.1 b4.3 g4.6', 'b': 'c5.2 c5.1 c5.3 f5.6 | f5.2 f5.1 f5.3 d5.6 | e5.2 e5.1 e5.3 b4.6 | d5.2 d5.1 d5.3 b4.6'},
  '''kalimba:mel xx.xxx
ocarina:mel .xo.x.
voice:mel-12 ..xx..
guitar:arp@rock oxxxxo
pad:pad ..<xx>
bass:bass@oar ..xxx.
drums:drum@swayT ..oxo.''', grid=12, key='Ab')

T('namewall', 'The Name Wall', 'place', '-3,9', 'reef',
  'A white cliff of tiny names, the top ones still wet. A litany: one note four times, like a name being read out, and down a step for the next. The bass is the old lament, F E flat D flat C.',
  {'A': 'Fm Eb Db C', 'a': 'Fm Eb Db C', 'B': 'Bbm Fm Bbm C', 'b': 'Bbm Fm Gb C'},
  {'A': 'c5.2 c5.2 c5.2 c5.2 d5.4 c5.4 | b4.2 b4.2 b4.2 b4.2 c5.4 b4.4 | a4.2 a4.2 a4.2 a4.2 b4.4 a4.4 | g4.8 en4.8',
   'a': 'f5.2 f5.2 f5.2 f5.2 g5.4 f5.4 | e5.2 e5.2 e5.2 e5.2 f5.4 e5.4 | d5.2 d5.2 d5.2 d5.2 e5.4 d5.4 | c5.12 r.4',
   'B': 'd5.8 f5.8 | c5.8 a4.8 | b4.8 d5.8 | c5.8 g4.8', 'b': 'f5.8 b5.8 | a5.8 f5.8 | d5.8 gf5.8 | en5.16'},
  '''choir:mel xx.xxx
fiddle:mel ..xx.o
cello:guide-12 .xxxxo
organ:pad ..<xx>
bass:bass@whole xxxxxx
harp:arp@slow ..xx..
drums:drum@heart .oxxo.''')

T('fort', "The Governor's Fort", 'place', '-1,-9', 'crown',
  'A pale fort round an archive that was there first. A French overture, dotted and stiff, on harpsichord and horns; the lit window is the one celesta note over it.',
  {'A': 'Fm C Db Fm', 'a': 'Fm C Bbm C', 'B': 'Ab Eb Bbm C', 'b': 'Ab Eb Db C'},
  {'A': 'f4.6 g4.2 a4.6 b4.2 | c5.6 b4.2 g4.4 en4.4 | f4.6 a4.2 d5.6 c5.2 | c5.8 a4.8', 'a': 'f5.6 e5.2 d5.6 c5.2 | en5.6 c5.2 g4.4 c5.4 | d5.6 c5.2 b4.6 d5.2 | c5.12 r.4',
   'B': 'c5.6 d5.2 e5.4 a5.4 | g5.6 f5.2 e5.4 b4.4 | d5.6 e5.2 f5.4 b5.4 | g5.6 a5.2 g5.4 en5.4', 'b': 'a5.6 g5.2 e5.4 c5.4 | b4.6 c5.2 e5.4 g5.4 | f5.6 e5.2 d5.4 a4.4 | c5.8 en4.8'},
  '''harpsichord:mel xx.xx.
horn:mel-12 .oxxox
strings:pad ..xxx.
harpsichord:chop@half ..xxxo
cello:mel/AaBbAa-24 ...x..
celesta:hold+24 x..x.x
bass:bass@walk .xxxxo
drums:drum@march ..oxx.''')

T('press', 'The Oil Press', 'place', '-9,2', 'lantern',
  '"It comes up. We thank it. We do not go down." Every bar of the tune only ever climbs, over a press that goes round and round in the marimba and bassoon.',
  {'A': 'Bbm Bbm Gb Db', 'a': 'Bbm Ebm Fm Bbm', 'B': 'Gb Db Ebm F', 'b': 'Gb Db Ebm F'},
  {'A': 'b3.4 d4.4 f4.8 | f4.4 a4.4 b4.8 | gf4.4 b4.4 d5.8 | a4.4 d5.4 f5.8', 'a': 'b4.4 d5.4 f5.8 | b4.4 e5.4 gf5.8 | c5.4 f5.4 a5.8 | d5.4 f5.4 b5.8',
   'B': 'b4.6 d5.2 gf5.8 | a4.6 d5.2 f5.8 | b4.6 e5.2 gf5.8 | c5.6 f5.2 an5.8', 'b': 'd5.6 gf5.2 b5.8 | d5.6 f5.2 a5.8 | e5.6 gf5.2 b5.8 | an4.4 c5.4 f5.8'},
  '''bassoon:mel-12 xx..x.
reed:mel .oxx.x
marimba:arp@alb xxxxxo
strings:pad ..<xx.
glass:hold+12 ...xxx
bass:bass@pulse .xxxx.
drums:drum@press oxxxxo''', key='Bbm')

T('wreck', "The Throwers' Wreck", 'place', '-5,10', 'reef',
  'A shanty gone slack on a broken hull. They scratched the seven off their die: there is no seventh note (no E flat) anywhere in the piece, in any part. Woodblocks are the dice.',
  {'A': 'Fm Db Fm C', 'a': 'Fm Db C Fm', 'B': 'Bbm Fm Gb C', 'b': 'Bbm Fm Gb Fm'},
  {'A': 'f4.4 a4.2 c5.2 f5.4 c5.4 | d5.4 f5.2 d5.2 a4.8 | f4.4 a4.2 c5.2 b4.4 a4.4 | g4.8 c5.8', 'a': 'f4.4 a4.2 c5.2 f5.4 a5.4 | f5.4 d5.2 f5.2 d5.4 a4.4 | c5.4 b4.2 a4.2 g4.4 en4.4 | f4.12 r.4',
   'B': 'd5.6 c5.2 b4.4 f5.4 | c5.6 b4.2 a4.4 f4.4 | b4.6 a4.2 gf4.4 d5.4 | c5.12 r.4', 'b': 'f5.6 d5.2 b4.4 d5.4 | c5.6 a4.2 f4.4 c5.4 | d5.6 b4.2 gf4.4 b4.4 | f4.12 r.4'},
  '''concertina:mel xx.xxo
cello:mel ..xx..
fiddle:mel ...ox.
strings:hold .<xxx.
guitar:chop@one .xxxxo
bass:bass@late .xxxx.
drums:drum@dice xoxoxo''')

T('halved', 'The Halved Isle', 'place', '-11,-2', 'lantern',
  'Half a house in the fog. Your main theme cut in two: phrase 1 has only the first half of every bar, phrase 2 only the second. They sound together once, in phrase 5, on two instruments, far left and far right.',
  {'A': 'Fm Fm/Ab Db Db/F', 'a': 'Fm Fm/Ab Db Db/F', 'B': 'Bbm Fm Db C', 'b': 'Bbm Fm Db C'},
  {'A': 'c5.4 a4.2 b4.2 r.8 | f5.4 e5.2 c5.2 r.8 | d5.4 c5.2 a4.2 r.8 | c5.4 b4.2 a4.2 r.8', 'a': 'r.8 c5.4 e5.4 | r.8 a4.8 | r.8 f4.4 a4.4 | r.8 g4.8',
   'B': 'd5.4 f5.4 r.8 | c5.4 a4.4 r.8 | a4.4 d5.4 r.8 | g4.4 c5.4 r.8', 'b': 'r.8 b5.4 f5.4 | r.8 f5.4 c5.4 | r.8 f5.4 d5.4 | r.8 en5.4 g5.4'},
  '''pluck:mel/A-B-A- x.x.x.
violin:mel/-a-baa .x.xxo
glass:pad <xxxx>
cello:hold-12 ..xxx.
guitar:arp@sparse ..oxx.
bell:bell x...x.
drone:drone oo...o''', pan={'pluck': 16, 'violin': 112})

T('depths', 'The Shimmering Depths', 'place', '-11,3', 'reef',
  'A ring of leaning stones and a light under the water, for the diving bell. Harp and vibraphone falling through wide chords; the one dark place in each half is a G flat chord.',
  {'A': 'DbM7 Fm7 DbM7 Cm', 'a': 'DbM7 Fm7 Gb F5', 'B': 'Bbm Cm Db Cm', 'b': 'Bbm Cm Db Gb'},
  {'A': 'a4.2 c5.2 f5.4 a5.8 | g5.2 e5.2 c5.4 g4.8 | a4.2 d5.2 f5.4 c6.8 | b5.2 g5.2 e5.4 c5.8', 'a': 'c6.2 a5.2 f5.4 d5.8 | e5.2 c5.2 a4.4 c5.8 | b4.2 d5.2 gf5.4 b5.8 | c5.16',
   'B': 'f5.12 d5.4 | g5.12 e5.4 | a5.12 f5.4 | g5.16', 'b': 'd5.12 f5.4 | e5.12 g5.4 | f5.12 a5.4 | b5.16'},
  '''harp:mel xx..xx
voice:mel ..xx.o
vibes:echo@6 .xx.x.
glass:pad <xxxx>
harp:arp@down ..xxo.
cello:guide-12 ..xxx.
drone:drone .oxxo.''', key='Db')

T('ledger', "The Keepers' Ledger", 'place', '-12,-4', 'lantern',
  'A lighthouse lit at noon, its beam standing still. One F held through all 24 bars; everything else moves round it. Each line of the middle part is a pen stroke: over, and down.',
  {'A': 'Db/F Fm Gb/F Fm', 'a': 'Db/F Bbm/F C/F Fm', 'B': 'Bbm/F Fm Gb/F Fm', 'b': 'Bbm/F Fm Gb/F F5'},
  {'A': 'a5.12 f5.4 | c5.16 | b4.12 d5.4 | c5.16', 'a': 'f5.12 a5.4 | d5.16 | en5.12 g4.4 | a4.16',
   'B': 'd5.4 c5.4 b4.8 | c5.4 b4.4 a4.8 | b4.4 a4.4 gf4.8 | a4.16', 'b': 'f5.4 d5.4 b4.8 | e5.4 c5.4 a4.8 | gf5.4 d5.4 b4.8 | c5.16'},
  '''reed:mel xx..xo
harpsichord:mel ..xxo.
choir:pad ..<xx>
celesta:arp@slow+24 .xxxx.
drone:drone xxxxxx
drums:drum@rim ..ooo.''')

T('tower', 'The Dark Tower', 'place', '-13,-7', 'lantern',
  'A black tower with the stair going down. The bass takes one half step down every bar, F E E flat D, D flat C B B flat; in the middle the cello looks up and the stair goes on without it.',
  {'A': 'Fm C/E Ebm Bb/D', 'a': 'Db Fm/C Bdim Bbm', 'B': 'Fm C/E Ebm Bb/D', 'b': 'Db Fm/C Bdim Bbm'},
  {'A': 'c5.4 a4.4 f4.8 | c5.4 g4.4 en4.8 | b4.4 gf4.4 e4.8 | b4.4 f4.4 dn4.8', 'a': 'a4.4 f4.4 d4.8 | a4.4 f4.4 c4.8 | a4.4 f4.4 bn3.8 | f4.4 d4.4 b3.8',
   'B': 'c5.16 | c5.8 en5.8 | gf5.16 | f5.16', 'b': 'f5.16 | c5.8 a4.8 | bn4.16 | b4.16'},
  '''harp:mel xx.xxx
cello:mel-12 ..xx.o
organ:pad ..<xx>
celesta:arp@drip+24 .x.xx.
choir:hold ...xx.
bass:bass@whole xxxxxx
drums:drum@heart ..oxo.''')

T('corpse', 'The Corpse Light', 'place', '-16,-2', 'lantern',
  'A ruined keep over the Weeping Rocks. A slow march for low strings, and then the rocks: a half step falling, again and again, over your bell.',
  {'A': 'Bbm Gb Ebm F', 'a': 'Bbm Gb Ebm F', 'B': 'Bbm Fm Gb F', 'b': 'Bbm Fm Ebm F'},
  {'A': 'f4.8 gf4.4 f4.4 | b4.8 d5.4 b4.4 | gf4.8 b4.4 gf4.4 | an4.8 c5.8', 'a': 'd5.8 c5.4 b4.4 | d5.8 b4.4 gf4.4 | gf5.8 e5.4 b4.4 | an4.16',
   'B': 'gf5.4 f5.12 | d5.4 c5.12 | e5.4 d5.12 | b4.4 an4.12', 'b': 'gf4.4 f4.12 | d5.4 c5.12 | c5.4 b4.12 | b4.4 an4.12'},
  '''cello:mel-12 xx..xx
violin:mel ..xx.o
strings:pad .<xxx>
bassoon:mel-12 ....x.
harp:arp@slow ..xx..
bass:bass@whole .xxxxo
bell:bell-12 x.x.x.
drums:drum@heart xx..x.''', key='Bbm')

T('street', 'The Sunken Street', 'place', '13,9', 'drowned',
  'Roof peaks at low water. A small slow tune on a music box, warm and nearly whole, as if from indoors. Ashore the lamps go out one by one: a part leaves in every phrase from the fourth.',
  {'A': 'Db Ab/C Bbm Fm', 'a': 'Db Ab/C Gb F5', 'B': 'Bbm Fm Gb Db', 'b': 'Bbm Fm Gb F5'},
  {'A': 'f5.6 e5.2 d5.4 a4.4 | c5.6 d5.2 e5.8 | d5.6 c5.2 b4.4 f4.4 | a4.16', 'a': 'f5.6 e5.2 d5.4 a5.4 | e5.6 c5.2 a4.8 | b4.6 d5.2 gf5.4 d5.4 | c5.16',
   'B': 'd5.4 r.4 f5.4 d5.4 | c5.4 r.4 f5.4 c5.4 | b4.4 r.4 d5.4 b4.4 | a4.12 r.4', 'b': 'f5.4 r.4 b5.4 f5.4 | a5.4 r.4 f5.4 c5.4 | gf5.4 r.4 d5.4 b4.4 | c5.12 r.4'},
  '''musicbox:mel xxxxxx
strings:pad .<xxx.
violin:mel ..xx..
accordion:guide .xx...
glass:hold+12 ..xxx.
bass:bass@whole .xx...
bell:bell-12 ....xx''', key='Db')

T('edge', 'The Edge', 'place', 'the Edge', 'drowned',
  'Nothing in it is the right way up: this is your main pluck theme turned upside down (each step up is a step down), then slower, then coming apart. No bass line, only the F far below and the C-B rub from the hut.',
  {'A': 'Fm Gb Ebm Fm', 'a': 'Fm Fm Gb F5', 'B': 'Ebm F5 Fm F5', 'b': 'Ebm Gb Fm F5'},
  {'A': 'c5.4 e5.2 d5.2 c5.4 a4.4 | gf4.4 a4.2 c5.2 e5.8 | b4.4 c5.2 e5.2 gf5.4 e5.4 | c5.4 d5.2 e5.2 f5.8', 'a': 'c5.8 e5.4 d5.4 | c5.8 a4.8 | gf4.16 | r.16',
   'B': 'b4.16 | bn4.16 | c5.16 | r.16', 'b': 'e5.16 | d5.16 | c5.16 | bn4.16'},
  '''pluck:mel xo..x.
vibes:echo@3 .xx.xo
choir:mel ..xxoo
cello:mel/AaBbbB-12 ..xxx.
glass:pad <xxxx>
drone:drone xxxxxx
drums:drum@heart ..ox..''')

T('table', 'The Table by the Water', 'place', '13,-18', 'drowned',
  'One table, one die. A bare tune for harp and one cello. In phrases 3 and 5 the choir breathes seven of the eight hummed notes and stops: the last F is the captain\'s to give.',
  {'A': 'Fm Db Bbm C', 'a': 'Fm Db Gb F5', 'B': 'Fm Fm Ab Eb', 'b': 'Db Ab Gb C'},
  {'A': 'c5.8 a4.4 b4.4 | c5.8 f4.8 | d5.8 b4.4 c5.4 | g4.16', 'a': 'c5.8 a4.4 b4.4 | c5.8 f5.8 | d5.8 gf4.8 | f4.16',
   'B': 'f4.8 a4.8 | c5.8 b4.8 | c5.8 a4.8 | b4.12 r.4', 'b': 'a5.8 f5.8 | e5.8 c5.8 | b4.8 gf4.8 | g4.16'},
  '''harp:mel xx.x.x
voice:mel ..x.x.
cello:mel-12 .o.x.x
harp:arp@slow ..xxx.
glass:pad .<xxx>
drone:drone x..xx.
bell:bell x...x.''', form='AaBbBa')

T('lasterrand', 'The Last Errand (all six seated)', 'place', 'the Table', 'drowned',
  'One phrase for each chair, in the instrument and the tune of their own harbour: Hollis (Tama), Ivo (Lorow), Esme (Caravan), Greta (Galia), Bastien (Galra), Dorin (Little Hal). Each stays at the table, playing very little, when the next sits down. Calm and sad.',
  {'H': 'Ab Ab/C Db Eb', 'I': 'Fm Db Ab Eb', 'E': 'Fm Gb Fm Ebm', 'G': 'Bbm Db Ab Eb', 'S': 'Fm Bbm Eb Ab', 'D': 'Fm Fm Gb F5'},
  {'H': 'c5.4 a4.2 b4.2 c5.4 e5.4 | f5.4 e5.2 c5.2 a4.8 | d5.4 c5.2 b4.2 a4.4 f4.4 | b4.4 c5.2 b4.2 g4.4 e4.4',
   'I': 'c5.2 d5.2 c5.2 b4.2 c5.4 f4.4 | a4.2 b4.2 a4.2 g4.2 a4.8 | c5.2 d5.2 c5.2 b4.2 c5.4 e5.4 | b4.12 g4.4',
   'E': 'c5.3 d5.1 c5.2 b4.2 a4.4 c5.4 | b4.3 c5.1 b4.2 a4.2 gf4.4 b4.4 | a4.3 b4.1 c5.2 d5.2 c5.4 f5.4 | e5.3 d5.1 c5.2 b4.2 gf4.8',
   'G': 'f5.6 d5.6 b4.4 | a4.2 b4.1 d5.1 f5.12 | e5.6 c5.6 a4.4 | g4.2 a4.1 b4.1 e5.12',
   'S': 'c5.4 c5.4 d5.4 c5.4 | f5.6 e5.2 d5.4 r.4 | e5.4 d5.4 c5.4 b4.4 | c5.12 r.4',
   'D': 'f4.8 a4.8 | c5.12 r.4 | d5.8 b4.8 | c5.16'},
  '''pluck:mel/H----- x.....
steel:hold .oooo.
fiddle:mel/-I---- .x....
fiddle:hold+4 ..ooo.
dulcimer:mel/--E--- ..x...
dulcimer:arp@slow ...oo.
celesta:mel/---G-- ...x..
celesta:arp@drip+24 ....oo
choir:mel/----S- ....x.
choir:hold .....o
horn:mel/-----D .....x
strings:pad ..ooxo
bell:bell x....x''', form='HIEGSD')

# ============================================================ The six seas (owner, 2026-12-27: "make only 5 or 6 big seas ... create small
# variations or themes musicwise for them"). One tune a sea, three ways: open water, in one of its harbours, by night. Drafts, not in the game.
def sea(id, name, region, idea, chords, blocks, key, day, harbour, night):
    for suffix, title, note, parts in (('', 'open water', 'Open water by day.', day), ('_harbour', 'in harbour', 'The same tune ashore: closer, more hands.', harbour), ('_night', 'by night', 'The same tune after dark: fewer players, more room.', night)):
        T('sea_' + id + suffix, name + ', ' + title, 'sea', 'the whole sea', region, idea + ' ' + note, chords, blocks, parts, key=key)

sea('home', 'Home Sound', 'home', 'A wide, easy tune that falls home at the end of every other line.',
  {'A': 'Ab Db Ab Eb', 'a': 'Ab Db Eb Ab', 'B': 'Db Ab Bbm Eb', 'b': 'Db Ab Eb Ab'},
  {'A': 'e5.6 c5.2 a4.4 c5.4 | f5.6 e5.2 d5.8 | c5.4 e5.4 a5.4 e5.4 | g5.4 e5.4 b4.8',
   'a': 'e5.6 c5.2 a4.4 c5.4 | f5.4 a5.4 f5.4 d5.4 | e5.4 g5.4 b5.4 g5.4 | a5.12 r.4',
   'B': 'f5.8 a5.4 f5.4 | e5.8 c5.8 | d5.4 f5.4 b5.4 f5.4 | g5.4 f5.4 e5.8',
   'b': 'f5.8 a5.4 f5.4 | e5.4 c5.4 e5.4 a5.4 | g5.4 e5.4 b4.4 e5.4 | a4.12 r.4'}, 'Ab',
  """pluck:mel xxxxxx
strings:pad .<xxx.
guitar:arp@gull xxxxxx
bass:bass@half .xxxxx
drums:drum@gull ..xxx.""",
  """accordion:mel xxxxxx
whistle:mel+12 ..xx.x
guitar:chop@b24 xxxxxx
bass:bass@half xxxxxx
drums:drum@tavern .xxxx.
bell:bell x...x.""",
  """musicbox:mel x.xx.x
pad:pad xxxxxx
harp:arp@sparse .xxxx.
bass:bass@whole ..xx..""")

sea('crown', 'Crown water', 'crown', 'A procession: dotted steps up to the top note, then a full stop on the Crown\'s own E natural.',
  {'A': 'Fm Eb Db C', 'a': 'Fm Eb Db,C Fm', 'B': 'Ab Eb Fm C', 'b': 'Ab Eb C Fm'},
  {'A': 'f5.6 g5.2 a5.4 f5.4 | g5.6 f5.2 e5.8 | f5.4 e5.4 d5.4 f5.4 | en5.4 g5.4 c5.8',
   'a': 'f5.6 g5.2 a5.4 c6.4 | b5.6 a5.2 g5.8 | a5.4 f5.4 g5.4 en5.4 | f5.12 r.4',
   'B': 'c5.4 e5.4 a5.8 | b4.4 e5.4 g5.8 | a4.4 c5.4 f5.8 | en5.4 c5.4 g4.8',
   'b': 'c5.4 e5.4 a5.4 c6.4 | b5.4 g5.4 e5.8 | g5.4 en5.4 c5.4 en5.4 | f5.12 r.4'}, 'Fm',
  """horn:mel-12 xxxxxx
strings:pad xxxxxx
harpsichord:arp@alb .xxxx.
bass:bass@half xxxxxx
drums:drum@march ..xxx.""",
  """harpsichord:mel xxxxxx
oboe:mel ..xx.x
strings:pad .xxxxx
bass:bass@walk xxxxxx
drums:drum@gavotte .xxxx.""",
  """oboe:mel xx.x.x
harp:arp@up xxxxxx
strings:pad .<xxx.
bass:bass@whole ..xxx.""")

sea('free', 'Free Cays water', 'free', 'Three, three and two, thrown up and left hanging; it never quite comes down on the beat.',
  {'A': 'Eb Db Ab Eb', 'a': 'Eb Db Bbm Eb', 'B': 'Cm Ab Db Bbm', 'b': 'Cm Ab Db Eb'},
  {'A': 'b4.3 e5.3 g5.2 e5.3 g5.3 b5.2 | a5.3 f5.3 d5.2 f5.8 | e5.3 c5.3 a4.2 c5.3 e5.3 a5.2 | g5.6 e5.2 b4.8',
   'a': 'b4.3 e5.3 g5.2 e5.3 g5.3 b5.2 | a5.3 f5.3 d5.2 a5.8 | f5.3 d5.3 b4.2 d5.3 f5.3 b5.2 | g5.12 r.4',
   'B': 'g5.6 e5.2 c5.8 | e5.6 c5.2 a4.8 | d5.6 f5.2 a5.8 | f5.6 d5.2 b4.8',
   'b': 'g5.6 e5.2 g5.4 c6.4 | e5.6 c5.2 e5.4 a5.4 | f5.3 a5.3 f5.2 d5.8 | e5.12 r.4'}, 'Eb',
  """steel:mel xxxxxx
guitar:arp@tres xxxxxx
marimba:arp@sparse .xx.x.
bass:bass@tres .xxxxx
drums:drum@calypso ..xxx.""",
  """steel:mel xxxxxx
violin:third ..xx.x
guitar:chop@cal xxxxxx
bass:bass@tres xxxxxx
drums:drum@soca .xxxx.""",
  """violin:mel x.xx.x
guitar:arp@tres xxxxxx
pad:pad .xxxx.
drums:drum@shaker ..xx..""")

sea('reef', 'Reef water', 'reef', 'A working song with the weight on the first beat: short, stamped, and always back down to F.',
  {'A': 'Fm Fm Db Eb', 'a': 'Fm Db Eb Fm', 'B': 'Bbm Fm Db C', 'b': 'Bbm Fm Eb Fm'},
  {'A': 'f4.3 f4.1 c5.4 a4.4 f4.4 | c5.3 c5.1 f5.4 c5.8 | d5.4 f5.4 d5.4 a4.4 | b4.4 g4.4 e4.8',
   'a': 'f4.3 f4.1 c5.4 f5.4 c5.4 | d5.4 a5.4 f5.4 d5.4 | e5.4 g5.4 b4.4 e5.4 | f5.12 r.4',
   'B': 'b4.6 d5.2 f5.8 | c5.6 a4.2 f4.8 | d5.4 f5.4 a5.4 f5.4 | g5.4 en5.4 c5.8',
   'b': 'b4.6 d5.2 f5.4 b5.4 | c6.6 a5.2 f5.8 | g5.4 e5.4 b4.4 g4.4 | f4.12 r.4'}, 'Fm',
  """concertina:mel xxxxxx
strings:pad ..xxx.
bass:bass@raid xxxxxx
drums:drum@stomp .xxxxx""",
  """concertina:mel xxxxxx
fiddle:third .xxx.x
guitar:chop@off xxxxxx
bass:bass@raid xxxxxx
drums:drum@stomp xxxxxx""",
  """harmonica:mel x.xx.x
guitar:arp@down xxxxxx
drone:pad .xxxx.
drums:drum@heart ..xx..""")

sea('lantern', 'Lantern water', 'lantern', 'Two long and one short, like a light answering: the children\'s rhyme made wide.',
  {'A': 'Db Ab Gb Db', 'a': 'Db Bbm Ab Db', 'B': 'Bbm Gb Db Ab', 'b': 'Bbm Gb Ab Db'},
  {'A': 'f5.6 a5.6 f5.2 r.2 | e5.6 c5.6 e5.2 r.2 | d5.6 b4.6 gf4.2 r.2 | a4.6 f4.6 d4.2 r.2',
   'a': 'f5.6 a5.6 f5.2 r.2 | f5.6 d5.6 b4.2 r.2 | c5.6 e5.6 a5.2 r.2 | f5.12 r.4',
   'B': 'd5.8 f5.8 | b4.8 d5.8 | f5.8 a5.8 | e5.12 r.4',
   'b': 'd5.8 f5.4 b5.4 | b5.8 gf5.8 | e5.8 c5.8 | d5.12 r.4'}, 'Db',
  """flute:mel xxxxxx
reed:pad xxxxxx
celesta:arp@sparse .xxxx.
bass:bass@half ..xxx.
bell:bell x.x.x.""",
  """clarinet:mel xxxxxx
celesta:mel+12 ..xx.x
reed:pad xxxxxx
pizz:arp@alb .xxxx.
bass:bass@half xxxxxx
drums:drum@clock ..xxx.""",
  """celesta:mel x.xx.x
reed:pad xxxxxx
drone:pad ..xxx.
bell:bell x...x.""")

sea('drowned', 'Drowned water', 'drowned', 'Half a tune with the rest of it under water: more silence than notes, and the G flat that does not belong.',
  {'A': 'Fm Gb Fm Db', 'a': 'Fm Gb Db Fm', 'B': 'Db Gb Bbm Fm', 'b': 'Db Gb Gb Fm'},
  {'A': 'c5.8 r.8 | d5.4 b4.4 r.8 | a4.8 r.8 | a4.4 f4.4 r.8',
   'a': 'c5.8 r.4 f5.4 | gf5.8 r.8 | f5.4 d5.4 r.8 | c5.12 r.4',
   'B': 'r.4 a5.12 | r.4 b5.12 | f5.8 d5.8 | c5.12 r.4',
   'b': 'r.4 f5.12 | r.4 d5.12 | b4.8 gf4.8 | f4.12 r.4'}, 'Fm',
  """glass:pad xxxxxx
voice:mel x.xx.x
drone:pad .xxxx.
vibes:mel+12 ..xo.x""",
  """choir:mel xxxxxx
organ:pad .xxxx.
bell:bell x..x..
bass:bass@whole ..xx..""",
  """voice:mel x..x.x
drone:pad xxxxxx
glass:pad ..xx..""")
