// Pixel-art pieces for the HTML interface, so the HUD and menus share the chunky, dithered look of
// the 3D world: tiny textures and icons drawn on canvases, shown pixelated through CSS variables.

const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];

/** an 8x8 dithered tile between two colours, with a few dirt pixels */
function tile(a, b, dirt, seed) {
  const cv = document.createElement('canvas'); cv.width = cv.height = 8;
  const c = cv.getContext('2d');
  let s = seed;
  const rnd = () => ((s = (s * 16807) % 2147483647) / 2147483647);
  for (let y = 0; y < 8; y++) for (let x = 0; x < 8; x++) {
    c.fillStyle = BAYER[(y % 4) * 4 + (x % 4)] < 6 ? b : a;
    if (rnd() < 0.06) c.fillStyle = dirt;
    c.fillRect(x, y, 1, 1);
  }
  return cv.toDataURL();
}
/** ship planks (owner, 2026-12-25): four boards to a 32 pixel tile, with a butt joint and two nails each, and a little grain; shown at 2x */
function planks(base, light, dark) {
  const N = 32, cv = document.createElement('canvas'); cv.width = cv.height = N;
  const c = cv.getContext('2d'); let s = 7;
  const rnd = () => ((s = (s * 16807) % 2147483647) / 2147483647), put = (x, y, k, w = 1, h = 1) => { c.fillStyle = k; for (let i = 0; i < w; i++) c.fillRect((x + i) % N, y, 1, h); };
  put(0, 0, base, N, N);
  for (let y = 0; y < N; y += 8) {
    const x = (y * 5 + 3) % N;
    put(0, y + 7, dark, N); put(0, y, light, N); put(x, y, dark, 1, 8); put(x + 2, y + 3, dark); put(x + 29, y + 3, dark);
    for (let i = 0; i < 6; i++) put(Math.floor(rnd() * N), y + 2 + Math.floor(rnd() * 4), i % 2 ? light : dark, 3 + Math.floor(rnd() * 5));
  }
  return cv.toDataURL();
}

/** an 8x8-style speckle tile: each pixel picks a colour by weight (the rest transparent); `streak` > 0 lays short horizontal streaks (wood grain) instead of single pixels */
function speckle(w, h, seed, mix, streak) {
  const cv = document.createElement('canvas'); cv.width = w; cv.height = h;
  const c = cv.getContext('2d');
  let s = seed;
  const rnd = () => ((s = (s * 16807) % 2147483647) / 2147483647);
  const total = mix.reduce((a, m) => a + m[1], 0), solid = !streak;
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    let r = rnd() * (solid ? total : 100), col = null;
    for (const [k, wt] of mix) { if (r < wt) { col = k; break; } r -= wt; }
    if (!col) continue;
    c.fillStyle = col;
    if (solid) c.fillRect(x, y, 1, 1); else { const n = 2 + Math.floor(rnd() * streak); for (let i = 0; i < n; i++) c.fillRect((x + i) % w, y, 1, 1); }
  }
  return cv.toDataURL();
}

const ICON_COLS = { b: '#3c78c8', g: '#4a9a40', B: '#8a5a30', k: '#8a8e98', K: '#2c2a30', p: '#ff30c8', '#': '#2a1608', y: '#f0c030', Y: '#fff0a0', o: '#b07810', W: '#e8f0ff', w: '#98a8d8', R: '#e04838', r: '#a82a20', S: '#f4ecd0', s: '#c8b890', G: '#5ec45a' };
const ICONS = {
  page: ['.SSSSS.', '.S###S.', '.SSSSS.', '.S###S.', '.SSSSS.', '.S##SS.', '.SSSSs.'],
  coin: ['..###..', '.#yYy#.', '#yYyyy#', '#yyyyo#', '#yyyoo#', '.#ooo#.', '..###..'],
  sun: ['y..y..y', '.yyyyy.', '.yYYYy.', 'yyYYYyy', '.yYYYy.', '.yyyyy.', 'y..y..y'],
  moon: ['..WWW..', '.WWw...', 'WWw....', 'WWw....', 'WWw....', '.WWw...', '..WWW..'],
  // the clock's weather sign (owner 2026-11-18, "like a weather symbol"): dawn, dusk, cloud, rain, storm, fog
  dawn: ['.......', '.y.y.y.', '..yYy..', '.yYYYy.', 'yYYYYYy', 'bbbbbbb', '.b.b.b.'],
  dusk: ['.......', '.......', '..rRr..', '.rRRRr.', 'rRRRRRr', 'bbbbbbb', '.b.b.b.'],
  cloud: ['.y.....', 'yYy.WW.', '.yWWWWW', '.WWWWWW', 'WWWWWWW', 'wwwwwww', '.......'],
  cloudn: ['.WW....', 'Ww.....', 'w.wwww.', '.wwwwww', 'wwwwwww', 'kkkkkkk', '.......'],
  rain: ['..www..', '.wwwww.', 'wwwwwww', 'kkkkkkk', '.b.b.b.', 'b.b.b..', '.b.b.b.'],
  storm: ['..kkk..', '.kkkkk.', 'kkkkkkk', 'KKKKKKK', '...Y...', '..Y....', '.Y.....'],
  fog: ['.......', 'wwwww..', '.......', '..wwwww', '.......', 'wwwww..', '.......'],
  flag: ['#RRRR..', '#RRRRR.', '#rRRR..', '#......', '#......', '#......', '#......'],
  hull: ['.##.##.', '#RR#RR#', '#RRRRR#', '#RRRRr#', '.#RRr#.', '..#r#..', '...#...'],
  sail: ['...#...', '...#S..', '...#SS.', '...#SSs', '...#Ss.', '#######', '.#####.'],
};
// Small 7x7 pixel icons used in text (quests, the log, menus) instead of emoji and symbol glyphs.
// Use pxi('name') to get the markup.
const GLYPHS = {
  // building materials (systems/yard.js)
  m_wool: ['..WWW..', '.WWWWW.', 'WWWwWWW', 'WWWWWWw', '.wWWWw.', '..k.k..', '..k.k..'],
  m_coir: ['..ooo..', '.oBBBo.', 'oBo.oBo', 'oB...Bo', 'oBo.oBo', '.oBBBo.', '..ooo.o'],
  m_cloth: ['.......', 'SSSSSS.', 'SRRRRSS', 'SSSSSSS', 'SRRRRSS', 'SSSSSS.', '.......'],
  m_silk: ['.......', 'bbbbbb.', 'bWWWWbb', 'bbbbbbb', 'bWWWWbb', 'bbbbbb.', '...y...'],
  m_brass: ['..yyy..', '.y...y.', '.y.Y.y.', '.y...y.', '..yyy..', '...y...', '..ooo..'],
  m_glass: ['..www..', '.wWbbw.', 'wWbbbbw', 'wbbbbbw', 'wbbbbbw', '.wbbbw.', '..www..'],
  m_timber: ['.......', 'BBBBBo.', 'bbbbbSo', 'BBBBBo.', '.BBBBBo', '.bbbbbS', '.BBBBBo'],
  m_hardwood: ['.......', 'rrrrro.', 'RRRRRSo', 'rrrrro.', '.rrrrro', '.RRRRRS', '.rrrrro'],
  m_pitch: ['...k...', '..kKk..', '.kKKKk.', 'kKKwKKk', 'kKKKKKk', '.kKKKk.', '..kkk..'],
  m_iron: ['.......', '..kkk..', '.kwwkk.', 'kwkkkKk', 'kkkKKKk', '.kKKKk.', '.......'],
  fish: ['.......', 'b..bbb.', 'bbbbbbb', '.bbbbWb', 'bbbbbbb', 'b..bbb.', '.......'],
  banana: ['......#', '.....y#', '....yy.', '...yy..', '..yy...', 'yyy....', '.......'],
  coconut: ['..BBB..', '.BBBBB.', 'BBoBBBB', 'BBBBBBB', 'BBBBBBB', '.BBBBB.', '..BBB..'],
  mango: ['....g..', '...gg..', '.ooRo..', 'oooRRo.', 'ooooRR.', '.ooooo.', '..ooo..'],
  pineapple: ['..g.g..', '...g...', '..yyy..', '.yoyoy.', '.yyyyy.', '.yoyoy.', '..yyy..'],
  papaya: ['..gg...', '.gooG..', 'gooooG.', 'goooooG', '.goooG.', '..ggg..', '.......'],
  crate: ['#######', '#BBBBB#', '#B#B#B#', '#######', '#BBBBB#', '#BBBBB#', '#######'],
  skull: ['.SSSSS.', 'SSSSSSS', 'S##S##S', 'SSSSSSS', '.SS#SS.', '.S.S.S.', '.......'],
  dolphin: ['...k...', '..kk...', '.kkkkk.', 'kkkkkkk', '.....kk', '......k', '.......'],
  letter: ['.......', '#######', '##SSS##', '#S#S#S#', '#SS#SS#', '#######', '.......'],
  ribbon: ['.......', 'RR...RR', 'RrR.RrR', '.RRRRR.', '..RrR..', '.RR.RR.', '.R...R.'],   // a promise (harbourlife.js)
  talk: ['.SSSSS.', 'SSSSSSS', 'S#S#S#S', 'SSSSSSS', '.SSSSS.', '.SS....', '.S.....'],
  ball: ['..KKK..', '.KkKKK.', 'KkKKKKK', 'KKKKKKK', 'KKKKKKK', '.KKKKK.', '..KKK..'],
  paint: ['.SSSSS.', 'SRSbSgS', 'SSSSSSS', 'SySSS..', 'SSSSS..', '.SSSS..', '.......'],
  check: ['......g', '.....gg', 'g...gg.', 'gg.gg..', '.ggg...', '..g....', '.......'],
  open: ['.......', '..BBB..', '.B...B.', '.B...B.', '.B...B.', '..BBB..', '.......'],
  next: ['.R.....', '.RR....', '.RRR...', '.RRRR..', '.RRR...', '.RR....', '.R.....'],
  star: ['...y...', '..yyy..', 'yyyyyyy', '.yyyyy.', '.yy.yy.', '.y...y.', '.......'],
  nostar: ['...k...', '..k.k..', 'kk...kk', '.k...k.', '.k.k.k.', '.kk.kk.', '.......'],
  pip: ['.......', '.yyyyy.', '.yYYyy.', '.yYyyy.', '.yyyyo.', '.yyooo.', '.......'],
  nopip: ['.......', '.kkkkk.', '.k...k.', '.k...k.', '.k...k.', '.kkkkk.', '.......'],
  pause: ['.......', '.SS.SS.', '.SS.SS.', '.SS.SS.', '.SS.SS.', '.SS.SS.', '.......'],   // light glyphs for dark buttons (P2: no symbol characters)
  tleft: ['....S..', '...SS..', '..SSS..', '.SSSS..', '..SSS..', '...SS..', '....S..'],
  tright: ['..S....', '..SS...', '..SSS..', '..SSSS.', '..SSS..', '..SS...', '..S....'],
  shot: ['.......', '..kkk..', '.kWkkk.', '.kkkkk.', '.kkkkk.', '..kkk..', '.......'],
  target: ['..###..', '.#...#.', '#..#..#', '#.###.#', '#..#..#', '.#...#.', '..###..'],
  left: ['....#..', '...##..', '..###..', '.####..', '..###..', '...##..', '....#..'],
  right: ['..#....', '..##...', '..###..', '..####.', '..###..', '..##...', '..#....'],
  up: ['.......', '...#...', '..###..', '.#####.', '#######', '.......', '.......'],
  down: ['.......', '.......', '#######', '.#####.', '..###..', '...#...', '.......'],
  bed: ['.......', 'B......', 'BSS....', 'BSSRRRR', 'BBBBBBB', 'B.....B', '.......'],
  rod: ['......#', '.....#.', '....#.S', '...#..S', '..#...S', '.#....R', '#......'],
  rudder: ['...#...', '.#.#.#.', '..###..', '###y###', '..###..', '.#.#.#.', '...#...'],
  spy: ['.......', '##.....', '#yB....', '.#yBB..', '..#yBB.', '...#yy#', '....##.'],
  crew: ['..RRR..', '.RRRRR.', '..SSS..', '..SSS..', '.bbbbb.', '.bbbbb.', '.b...b.'],
  lamp: ['..###..', '.#...#.', '#.yYy.#', '#.YYY.#', '#.oyo.#', '.#####.', '..###..'],
  chain: ['.......', '.KK....', 'KkKK...', '.KK.k..', '...k.KK', '...KKkK', '....KK.'],   // chain shot
  divebell: ['...#...', '..ooo..', '.oyyyo.', '.oKyKo.', 'oyyyyyo', 'ooooooo', '.......'],   // the diving bell (systems/gearplay.js)
  boat: ['.......', '.......', '#.....#', 'BB#B#BB', '.BBBBB.', '..BBB..', 'bbbbbbb'],   // the ship's boat
};
// The dread's step, 0 to 4: the curls on the bite ring (fishing.js) and round the wind dial gather with it. The icons themselves do not change.
/** the step of dread the interface shows: 0 is clean, 4 is everything. `now` holds it steady at the borders */
const STEPS = [0.28, 0.42, 0.56, 0.72];
function eerieStep(dread, now = 0) { let s = 0; for (let i = 0; i < 4; i++) if (dread >= STEPS[i] - (now > i ? 0.03 : 0)) s = i + 1; return s; }
let eerie = 0;
/** once a frame (main.js) */
export const eerieTick = (dread) => (eerie = eerieStep(dread, eerie));
export const eerieNow = () => eerie;

export const pxi = (name) => `<i class="pxi ${name}"></i>`;

const SPRITES = { // Mara's portrait, 8x8, shown at 4x (the world's pixel size)
  anchor: ['...SS...', '..S..S..', '...SS...', '.SSSSSS.', '...SS...', 'S..SS..S', 'SS.SS.SS', '.SSSSSS.'],
  guest: ['..BBBB..', '.BBBBBB.', 'BBBBBBBB', '.SSSSSS.', '.S#SS#S.', '.SSSSSS.', '..S##S..', '..SSSS..'],
  eye: ['........', '..####..', '.#WWWW#.', '#WWppWW#', '#WWppWW#', '.#WWWW#.', '..####..', '........'],
  // the Harbourmaster's pinned-notices board (HB-SKIN, 2026-12-02): shown by CSS as --px-pin etc.
  pin: ['..####..', '.#RRRR#.', '#RWRRRr#', '#RRRRRr#', '#RRRRrr#', '#rRRrrr#', '.#rrrr#.', '..####..'],   // a round red pin (head seen from the front)
  seal: ['..rrrr..', '.rRRRRr.', 'rRRrrRRr', 'rRrRRrRr', 'rRrRRrRr', 'rRRrrRRr', '.rRRRRr.', '..rrrr..'],   // a red wax seal with a stamped ring
  twine: ['B......B', '.B....B.', '..B..B..', '...##...', '...##...', '..B..B..', '.B....B.', 'B......B'],   // twine crossed over a nail
};
function icon(rows) {
  const cv = document.createElement('canvas'); cv.width = rows[0].length; cv.height = rows.length;
  const c = cv.getContext('2d');
  rows.forEach((row, y) => [...row].forEach((ch, x) => { if (ICON_COLS[ch]) { c.fillStyle = ICON_COLS[ch]; c.fillRect(x, y, 1, 1); } }));
  return cv.toDataURL();
}

export function installPixelUI() {
  const root = document.documentElement.style;
  root.setProperty('--pxmenu', `url(${planks('#3a2210', '#4a2d16', '#1c0f06')})`);   // every box: the menus, the HUD, whoever speaks
  root.setProperty('--pxbtn', `url(${tile('#6a4424', '#74492a', '#5a3818', 13)})`);   // the phone's pad and the test tools
  const css = Object.entries(ICONS).map(([k, rows]) => `.ico.${k} { background-image: url(${icon(rows)}); }`).join('\n')
    + Object.entries(GLYPHS).map(([k, rows]) => `.pxi.${k} { background-image: url(${icon(rows)}); }`).join('\n')
    + '\n' + Object.entries(ICONS).filter(([k]) => !GLYPHS[k]).map(([k, rows]) => `.pxi.${k} { background-image: url(${icon(rows)}); }`).join('\n');   // the HUD icons (coin, sail, hull...) usable inline too
  root.setProperty('--pxgrain', `url(${speckle(16, 16, 17, [['rgba(0,0,0,.22)', 2.2], ['rgba(255,214,150,.09)', 1.6]], 6)})`);   // wood grain: short dark and pale streaks over the planks
  for (const [k, rows] of Object.entries(SPRITES)) root.setProperty(`--px-${k}`, `url(${icon(rows)})`);
  const st = document.createElement('style'); st.textContent = css; document.head.appendChild(st);
}
