// The sea chart's look: an inked portolan on vellum (chosen 2026-11-11 from three trials), and the game's type pairing:
// Pirata One for titles and place names, Jersey 10 for text. The page CSS is the CHART-LOOK block in index.html.
// The rule: painted means sailed. Water within sight of an isle you have charted (or of the ship) is drawn as sea;
// everything else is the bare sheet with the chartmaker's rhumb lines. The fog wall is just where the paint stops.
// Everything is set pixel by pixel at half resolution (no anti-aliased strokes); labels go on the full-resolution layer and
// are cut hard (alpha threshold), like the #crisp filter.
import { farR, storyR } from './layout.js';
import * as life from './harbourlife.js';
import { shoreR, hasLighthouse } from './world.js';
import { sectorInfo, sectorCoord } from './sectors.js';
import { hash2 } from './util.js';
import { LANES } from './seaplay.js';
import { LM } from './landmarks.js';
import { isKnown } from './clues.js';
import { goalReached } from './objectives.js';
import { lightRhythm, RHYTHM_LONG } from './regions.js';
import { bearings, BEARING_LEN } from './systems/seacraft.js';
import { drawOtherHand } from './wonders/otherhand.js';

export const CHART_STYLE = 'a';   // the inked portolan; the two other styles tried were deleted (RULES 35, 2026-11-15)
export const UI_FONT = null;   // the Pirata One / Jersey 10 pairing (data-uifont="b", CSS in index.html) is switched off for now: it overlapped in the HUD and the log
if (typeof document !== 'undefined') { if (UI_FONT) document.documentElement.dataset.uifont = UI_FONT; document.documentElement.dataset.chartstyle = CHART_STYLE; }

/** display face (harbours, the name of the waters) and text face (isles, notes), with the sizes that sit on each font's own grid */
export const FONTS = { disp: '"Pirata One", Georgia, serif', dpx: 22, dbig: 26, body: '"DotGothic16", monospace', bpx: 16 };   // Jersey 10 carries size-adjust 125%: 16px draws at 20, two screen pixels per font pixel
let fontsAsked = false;

// ---- the look
const TH = {
  a: {
    paper: [[231, 213, 168], [221, 201, 152]], fox: [201, 174, 122], edge: [196, 170, 120],
    sea: [[150, 190, 176], [130, 174, 166]], rim: [98, 146, 146], shoal: [190, 216, 190],
    ink: [52, 32, 18], soft: [120, 92, 60], red: [158, 46, 28], gold: [164, 104, 22], pencil: [58, 58, 122], wall: [70, 82, 96],
    rh: [[176, 148, 104], [150, 164, 112], [194, 130, 100]], rhSea: [[98, 132, 122], [92, 140, 110], [150, 122, 104]],
    land: { sand: [240, 224, 176], green: [176, 184, 124], rock: [198, 184, 158], dark: [150, 128, 116], shade: [150, 122, 84] },
    lagoon: [190, 216, 190], current: [244, 236, 208], txt: '#34200f', txtRed: '#9a2c1a', txtSoft: '#6e5236', halo: null,
  },
};

// ---- sprites (character grids, like src/pixelui.js)
export const SPR = {
  anchor: ['....#....', '...#.#...', '....#....', '..#####..', '....#....', '....#....', '#...#...#', '.#..#..#.', '..#####..'],
  cross: ['##.....##', '.##...##.', '..##.##..', '...###...', '..##.##..', '.##...##.', '##.....##'],
  query: ['.####.', '##..##', '....##', '...##.', '..##..', '......', '..##..', '..##..'],
  flag: ['##....', '#####.', '######', '#####.', '##....', '#.....', '#.....', '#.....'],
  pin: ['..###..', '.#...#.', '#..#..#', '#.###.#', '#..#..#', '.#...#.', '..###..'],
  crate: ['#######', '##...##', '#.#.#.#', '#..#..#', '#.#.#.#', '##...##', '#######'],
  tree: ['.##..', '####.', '.###.', '..#..', '..#..'],
  palm: ['#.#.#', '.###.', '#.#.#', '..#..', '.#...'],
  hill: ['...#...', '..#.#..', '.#..##.', '#....##'],
  peak: ['..#.#..', '...#...', '..#.#..', '.#..##.', '#....##'],
  house: ['..#..', '.###.', '#####', '.#.#.', '.###.'],
  spire: ['.#.', '###', '.#.', '.#.', '###', '#.#', '###'],
  root: ['.###.', '#####', '.#.#.', '#.#.#'],
  light: ['.#.', '###', '.#.', '.#.', '.#.', '###'],
  fleur: ['...#...', '..###..', '..###..', '#.###.#', '#######', '#.###.#', '...#...', '.#####.', '...#...'],
};
const DIG = ['###|#.#|#.#|#.#|###', '.#.|##.|.#.|.#.|###', '###|..#|###|#..|###', '###|..#|.##|..#|###', '#.#|#.#|###|..#|..#', '###|#..|###|..#|###', '###|#..|###|#.#|###', '###|..#|..#|.#.|.#.', '###|#.#|###|#.#|###', '###|#.#|###|..#|###'].map((s) => s.split('|'));

const BAY = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
const h01 = (a, b, s) => ((hash2(a, b, s) >>> 0) % 1000) / 1000;
const vnoise = (x, z) => { const xi = Math.floor(x), zi = Math.floor(z), fx = x - xi, fz = z - zi; const sx = fx * fx * (3 - 2 * fx), sz = fz * fz * (3 - 2 * fz); return (h01(xi, zi, 7) * (1 - sx) + h01(xi + 1, zi, 7) * sx) * (1 - sz) + (h01(xi, zi + 1, 7) * (1 - sx) + h01(xi + 1, zi + 1, 7) * sx) * sz; };
const css = (a) => `rgb(${a[0]},${a[1]},${a[2]})`;
const RHUMB_C = [-190, 170], RHUMB_R = 640;   // the wind rose the chart was ruled from (world units), and its ring of sixteen

export function drawVariant(lb, key) {
  const T = TH[key], { state, world, ship, seed } = lb.d, c = lb.c, v = lb.view, sc = v.sc;
  if (!c || !lb.MW) return;
  if (!fontsAsked && document.fonts && document.fonts.load) { fontsAsked = true; Promise.all([document.fonts.load(`${FONTS.dpx}px ${FONTS.disp}`), document.fonts.load(`${FONTS.bpx}px ${FONTS.body}`)]).then(() => drawVariant(lb, key)).catch(() => {}); }
  const W = lb.MW, H = lb.MH, w2 = c.canvas.width, h2 = c.canvas.height, show = v.show, k2 = sc / 2;
  const X = (wx) => (W / 2 + (wx - v.cx) * sc) / 2, Z = (wz) => (H / 2 + (wz - v.cz) * sc) / 2;   // world -> half-res pixels
  const WX = (x) => v.cx + (x * 2 - W / 2) / sc, WZ = (y) => v.cz + (y * 2 - H / 2) / sc;
  const warp = lb.d.abyss ? lb.d.abyss.mapWarp() : null;
  c.setTransform(1, 0, 0, 1, 0, 0); c.imageSmoothingEnabled = false; c.globalAlpha = 1;

  // ---- islands we know (with the full-dread warp: they drift and phantoms appear), as in chart.js
  const isl = [], known = [];
  let n = 0;
  for (const id of Object.keys(state.discovered)) {
    const [cx, cz] = id.split(',').map(Number), d = world.desc(cx, cz); if (!d) continue;
    known.push(d);
    let ox = 0, oz = 0;
    if (warp) { if (warp.since < n++ * 0.18) continue; const h = hash2(cx, cz, 9) % 100; ox = Math.sin(warp.t * 0.35 + h) * 26 / sc; oz = Math.cos(warp.t * 0.27 + h * 1.7) * 20 / sc; }
    if (X(d.x + ox) < -60 || X(d.x + ox) > w2 + 60 || Z(d.z + oz) < -60 || Z(d.z + oz) > h2 + 60) continue;
    isl.push({ d, ox, oz, a: 1, name: warp && (hash2(cx, cz, Math.floor(warp.t / 3)) % 5 === 0) ? 'not here' : d.name });
  }
  if (warp && warp.since > 1.2) for (const ph of warp.phantoms) isl.push({ d: ph, ox: Math.sin(warp.t * 0.5) * 10 / sc, oz: 0, name: ph.name, ghost: true, a: Math.min(1, (warp.since - 1.2) / 2) });

  // ---- shore field: for every pixel near an island, how far it is from that shore (px, negative on land)
  const N = w2 * h2, shore = new Float32Array(N).fill(99), who = new Int16Array(N).fill(-1), BAND = 13;
  isl.forEach((o, k) => {
    const d = o.d, tab = new Float32Array(65); let rm = 0;
    for (let i = 0; i < 64; i++) { tab[i] = shoreR(d, (i / 64) * Math.PI * 2) * k2; if (tab[i] > rm) rm = tab[i]; }
    tab[64] = tab[0]; o.rm = rm; o.px = X(d.x + o.ox); o.pz = Z(d.z + o.oz);
    const x0 = Math.max(0, Math.floor(o.px - rm - BAND)), x1 = Math.min(w2 - 1, Math.ceil(o.px + rm + BAND)), y0 = Math.max(0, Math.floor(o.pz - rm - BAND)), y1 = Math.min(h2 - 1, Math.ceil(o.pz + rm + BAND));
    for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
      const dx = x + 0.5 - o.px, dy = y + 0.5 - o.pz, dist = Math.hypot(dx, dy); if (dist > rm + BAND) continue;
      let t = Math.atan2(dy, dx) / (Math.PI * 2); if (t < 0) t += 1; t *= 64; const ti = Math.floor(t), s = dist - (tab[ti] + (tab[ti + 1] - tab[ti]) * (t - ti)), i = y * w2 + x;
      if (s < 0 && o.a < 1 && BAY[(y & 3) * 4 + (x & 3)] / 16 >= o.a) continue;   // a phantom fades in as a dither
      if (s < shore[i]) { shore[i] = s; who[i] = k; }
    }
  });

  // ---- what you have seen: water within sight of a charted isle or of the ship, never past the fog wall (coarse grid, then eased)
  const G = 4, gw = Math.ceil(w2 / G) + 2, gh = Math.ceil(h2 / G) + 2, seen = new Float32Array(gw * gh), gate = lb.d.gate ? lb.d.gate() : Infinity;
  for (let gy = 0; gy < gh; gy++) for (let gx = 0; gx < gw; gx++) {
    const wx = WX(gx * G), wz = WZ(gy * G); let D = Math.hypot(wx - ship.pos.x, wz - ship.pos.z) - 115;
    for (const d of known) { const dd = Math.hypot(wx - d.x, wz - d.z) - d.r - 125; if (dd < D) D = dd; }
    D += (vnoise(wx / 75, wz / 75) - 0.5) * 70;
    if (gate !== Infinity) D = Math.max(D, storyR(Math.hypot(wx, wz)) - gate + 6);
    seen[gy * gw + gx] = D;
  }
  const seenAt = (x, y) => { const fx = x / G, fy = y / G, ix = Math.floor(fx), iy = Math.floor(fy), tx = fx - ix, ty = fy - iy, i = iy * gw + ix; return (seen[i] * (1 - tx) + seen[i + 1] * tx) * (1 - ty) + (seen[i + gw] * (1 - tx) + seen[i + gw + 1] * tx) * ty; };

  // ---- the sheet, the paint and the land, pixel by pixel
  const img = c.createImageData(w2, h2), px = img.data, wet = new Uint8Array(N);
  const put = (i, col) => { const j = i * 4; px[j] = col[0]; px[j + 1] = col[1]; px[j + 2] = col[2]; px[j + 3] = 255; };
  const LAND = T.land;
  for (let y = 0; y < h2; y++) for (let x = 0; x < w2; x++) {
    const i = y * w2 + x, wx = WX(x), wz = WZ(y), b = BAY[(y & 3) * 4 + (x & 3)] / 16, s = shore[i];
    if (s < 0) {   // land
      const o = isl[who[i]], d = o.d, ty = d.blight ? 'dark' : d.type, depth = -s / Math.max(3, o.rm);
      let col = ty === 'rocky' ? LAND.rock : ty === 'volcano' || ty === 'dark' ? LAND.dark : LAND.sand;
      const greenish = ty === 'jungle' || ty === 'treasure' || ty === 'harbour' || ty === 'mangrove';
      {
        if (greenish && depth > 0.3 + b * 0.16) col = LAND.green;
        if (ty === 'atoll' && depth > 0.45) col = T.lagoon;
        if (ty === 'rocky' && depth > 0.4 && b > 0.5) col = LAND.sand;
        const se = (x + 0.5 - o.px) + (y + 0.5 - o.pz);   // lit from the top left: the lower right shore is in shade
        if (s > -3.2 && se > 0 && b < 0.5 && !(ty === 'atoll' && depth > 0.45)) col = LAND.shade;
      }
      put(i, col); continue;
    }
    const D = seenAt(x, y) + (vnoise(wx / 13, wz / 13) - 0.5) * 16;
    if (D < 0) {   // sea you have sailed
      wet[i] = 1;
      const nn = vnoise(wx / 150, wz / 150) * 0.7 + vnoise(wx / 38, wz / 38) * 0.3;
      let col = nn + (b - 0.5) * 0.4 > 0.5 ? T.sea[1] : T.sea[0];
      if (key === 'a') {
        if (D > -7 && b < 0.62) col = T.rim;                         // a wash dries darker at its edge
        if (s < 7 && b < 1 - s / 7) col = T.shoal;                   // pale shallows
        if (s >= 1 && s < 5 && ((x * 5 + y * 3) % 7 === 0)) col = T.rim;   // shoal dots hard by the shore
      } else {
        if (D > -6 && b < 0.5) col = T.rim;
        if (s < 8 && b < 1 - s / 8) col = T.rim;
        if (s < 3.4) col = T.shoal;                                   // the game's turquoise shallows, as one hard band
        if (s >= 3.4 && s < 6 && b < 0.3) col = T.shoal;
      }
      put(i, col); continue;
    }
    // bare sheet
    const pn = vnoise(wx / 95, wz / 95) * 0.65 + vnoise(wx / 21, wz / 21) * 0.35;
    let col = pn + (b - 0.5) * 0.35 > 0.52 ? T.paper[1] : T.paper[0];
    if (vnoise(wx / 6 + 31, wz / 6 - 17) > 0.86 && ((x + y) & 1)) col = T.fox;       // foxing
    if (key === 'a' && D < 9 && h01(x, y, 5) > 0.82 + D * 0.02) col = T.sea[0];      // dry brush past the edge of the wash
    const e = Math.min(x, y, w2 - 1 - x, h2 - 1 - y); if (e < 10 && b > 0.35 + e * 0.065) col = T.edge;   // the sheet is darker at its edges
    put(i, col);
  }
  // coast: one ink pixel on the land side; the engraved chart doubles it on the shaded (lower right) shore
  for (let y = 1; y < h2 - 1; y++) for (let x = 1; x < w2 - 1; x++) {
    const i = y * w2 + x; if (shore[i] >= 0) continue;
    const edge = shore[i - 1] >= 0 || shore[i + 1] >= 0 || shore[i - w2] >= 0 || shore[i + w2] >= 0;
    if (edge) put(i, T.ink);
  }
  // rhumb lines from the wind rose and its ring: principal winds, half winds and quarter winds in their own inks
  { const nodes = [[RHUMB_C[0], RHUMB_C[1], 8]];
    for (let k = 0; k < 8; k++) nodes.push([RHUMB_C[0] + Math.sin(k * Math.PI / 4) * RHUMB_R, RHUMB_C[1] - Math.cos(k * Math.PI / 4) * RHUMB_R, 8]);
    for (const [nx, nz, cnt] of nodes) for (let k = 0; k < cnt; k++) {
      const a = (k / cnt) * Math.PI, ux = Math.sin(a), uy = -Math.cos(a), ox = X(nx), oy = Z(nz), cls = cnt === 16 ? (k % 4 === 0 ? 0 : k % 2 === 0 ? 1 : 2) : (k % 2 === 0 ? 0 : k % 4 === 1 ? 1 : 2);
      // clip the endless line to the sheet
      let t0 = -1e9, t1 = 1e9, ok = true;
      for (const [p, u, m] of [[ox, ux, w2 - 1], [oy, uy, h2 - 1]]) { if (Math.abs(u) < 1e-6) { if (p < 0 || p > m) ok = false; } else { let ta = (0 - p) / u, tb = (m - p) / u; if (ta > tb) [ta, tb] = [tb, ta]; t0 = Math.max(t0, ta); t1 = Math.min(t1, tb); } }
      if (!ok || t0 >= t1) continue;
      const step = 1 / Math.max(Math.abs(ux), Math.abs(uy));
      for (let t = Math.ceil(t0 / step) * step; t <= t1; t += step) {
        const x = Math.round(ox + ux * t), y = Math.round(oy + uy * t); if (x < 0 || y < 0 || x >= w2 || y >= h2) continue;
        const i = y * w2 + x, ph = Math.abs(Math.round(t / step)); if (shore[i] < 1.5) continue;
        if (cls === 0 ? ph % 8 === 7 : cls === 1 ? ph % 4 >= 2 : ph % 4 !== 0) continue;   // principal: nearly solid; half winds: dashed; quarter winds: dotted
        put(i, wet[i] ? T.rhSea[cls] : T.rh[cls]);
      }
    } }
  c.putImageData(img, 0, 0);

  // ---- pixel tools for everything drawn on top (no anti-aliased strokes anywhere)
  const dot = (x, y, col) => { c.fillStyle = col; c.fillRect(Math.round(x), Math.round(y), 1, 1); };
  const INK = css(T.ink), RED = css(T.red), GOLD = css(T.gold), SOFT = css(T.soft), PENCIL = css(T.pencil);
  const groundAt = (x, y) => { x = Math.max(0, Math.min(w2 - 1, Math.round(x))); y = Math.max(0, Math.min(h2 - 1, Math.round(y))); return wet[y * w2 + x] ? css(T.sea[0]) : css(T.paper[0]); };
  /** a sprite centred on (cx, cy); `halo` leaves a little clear ground round it, the way a letterer leaves room */
  const spr = (name, cx, cy, col, halo) => {
    const m = SPR[name], w = m[0].length, x0 = Math.round(cx - w / 2), y0 = Math.round(cy - m.length / 2);
    if (halo) { c.fillStyle = halo; m.forEach((row, j) => { for (let i = 0; i < w; i++) if (row[i] === '#') c.fillRect(x0 + i - 1, y0 + j - 1, 3, 3); }); }
    c.fillStyle = col; m.forEach((row, j) => { for (let i = 0; i < w; i++) if (row[i] === '#') c.fillRect(x0 + i, y0 + j, 1, 1); });
  };
  const line = (ax, ay, bx, by, col, on = 1, off = 0) => { const len = Math.max(1, Math.round(Math.max(Math.abs(bx - ax), Math.abs(by - ay)))); c.fillStyle = col; for (let s = 0; s <= len; s++) { if (off && (s % (on + off)) >= on) continue; c.fillRect(Math.round(ax + (bx - ax) * s / len), Math.round(ay + (by - ay) * s / len), 1, 1); } };
  const ring = (cx, cy, r, col, on = 1, off = 0) => { const steps = Math.max(8, Math.round(r * 6.3)); c.fillStyle = col; for (let s = 0; s < steps; s++) { if (off && (s % (on + off)) >= on) continue; const a = (s / steps) * Math.PI * 2; c.fillRect(Math.round(cx + Math.cos(a) * r), Math.round(cy + Math.sin(a) * r), 1, 1); } };
  const digits = (str, x, y, col) => { c.fillStyle = col; let ox = Math.round(x - (str.length * 4 - 1) / 2); for (const ch of str) { const m = DIG[+ch]; if (m) m.forEach((row, j) => { for (let i = 0; i < 3; i++) if (row[i] === '#') c.fillRect(ox + i, Math.round(y) + j, 1, 1); }); ox += 4; } };


  // ---- what stands on the land, drawn in profile as the old charts do: trees, hills, a town
  for (const o of isl) {
    const d = o.d, rp = o.rm; if (o.ghost || rp < 7 || sc < 0.45 || d.hut) continue;
    const landCol = INK, at = (k, rr) => { const a = (hash2(d.x | 0, d.z | 0, 20 + k) % 628) / 100; return [o.px + Math.cos(a) * rp * rr, o.pz + Math.sin(a) * rp * rr * 0.8]; };
    const many = rp > 14 ? 4 : rp > 10 ? 3 : 2;
    if (d.type === 'harbour') { spr('spire', o.px + 1, o.pz - 3, landCol); spr('house', o.px - 4, o.pz, RED); if (rp > 9) spr('house', o.px + 6, o.pz + 1, RED); if (rp > 13) spr('tree', o.px - 1, o.pz + 6, landCol); }
    else if (d.type === 'jungle' || d.type === 'treasure') { for (let k = 0; k < many; k++) { const [x, y] = at(k, 0.42); spr(k % 2 ? 'palm' : 'tree', x, y, landCol); } if (d.type === 'treasure' && rp > 9) spr('hill', o.px, o.pz - 1, landCol); }
    else if (d.type === 'rocky') { spr('hill', o.px - 1, o.pz, landCol); if (rp > 11) spr('hill', o.px + 5, o.pz + 4, landCol); }
    else if (d.type === 'volcano') spr('peak', o.px, o.pz - 1, landCol);
    else if (d.type === 'mangrove') for (let k = 0; k < many; k++) { const [x, y] = at(k, 0.45); spr('root', x, y, landCol); }
    else if (d.type === 'sandbar' && rp > 9) spr('palm', o.px, o.pz - 1, landCol);
  }

  // ---- currents (ridden, or seen from Wick's gallery): a feathered line of ticks with an arrow head
  { const all = state.story && state.story.lm && state.story.lm.keeper !== undefined, rode = (state.story && state.story.lanes) || {}, col = css(T.current);
    for (const L of LANES) if (all || rode[L.name]) {
      const ax = X(L.a[0]), az = Z(L.a[1]), bx = X(L.b[0]), bz = Z(L.b[1]), len = Math.hypot(bx - ax, bz - az), ux = (bx - ax) / len, uz = (bz - az) / len;
      for (let s = 0; s < len; s += 4) for (const o of [-3, 3]) dot(ax + ux * s - uz * o, az + uz * s + ux * o, col);
      for (let k = 0; k < 5; k++) { dot(bx - ux * k - uz * k, bz - uz * k + ux * k, col); dot(bx - ux * k + uz * k, bz - uz * k - ux * k, col); }
    } }
  // ---- a route in another hand, once (wonders/otherhand.js; RULES 23: the bare sheet is kept for it)
  drawOtherHand(state, { X, Z, line, dot });
  // ---- the course to the errand you follow: a dashed line in the errand's ink
  const tr = lb.d.track ? lb.d.track() : null;
  if (tr && show.errand) line(X(ship.pos.x), Z(ship.pos.z), X(tr.x), Z(tr.z), GOLD, 4, 3);
  // lost crates: a dashed ring
  for (const qq of state.quests) if (qq.type === 'crates' && show.errand) { ring(X(qq.center.x), Z(qq.center.z), 35 * sc, GOLD, 3, 3); spr('crate', X(qq.center.x), Z(qq.center.z), INK, groundAt(X(qq.center.x), Z(qq.center.z))); }
  // pencil guesses (the riddle board)
  for (const g of (state.board && state.board.guess) || []) ring(X(g.x), Z(g.z), 13, PENCIL, 2, 2);
  // pencil marks the world has taught (clues.js capabilities)
  if (isKnown(state, 'wreckticks')) for (const k of ['ribs', 'wreck']) { const l = LM[k], x = Math.round(X(l.x)), z = Math.round(Z(l.z)); for (let i = -2; i <= 2; i++) { dot(x + i, z + i - 7, PENCIL); dot(x + i, z - i - 7, PENCIL); } }
  if (isKnown(state, 'cupmark')) { const l = LM.cup, x = Math.round(X(l.x)) + 6, z = Math.round(Z(l.z)) - 8; ['#.#', '#.#', '##.', '#.#', '#.#'].forEach((row, j) => { for (let i = 0; i < 3; i++) if (row[i] === '#') dot(x + i, z + j, PENCIL); }); }
  // ---- pencil means noticed (owner, 2026-11-19, item 1): a hand-made place you have gone ashore on gets a small pencil tick, no words.
  // Painted means sailed; pencil means noticed; the bare sheet stays bare (RULES 23).
  const PEN = PENCIL, NOTED = state.story.lm || {}, NOTYET = state.story.notyet || {};
  for (const l of Object.values(LM)) {
    if (!l || NOTED[l.lm] === undefined) continue;
    const x = Math.round(X(l.x)) - 8, z = Math.round(Z(l.z)) - 7;
    for (const [a, b] of [[0, 2], [1, 3], [2, 4], [3, 3], [4, 2], [5, 1], [6, 0]]) dot(x + a, z + b, PEN);
  }
  // ---- a place that said "not now" (K6, owner 2026-11-19): a pencil sign beside it for what the sea must be doing, no words; it goes
  // when the place has been seen as it should be. low: a wave over an arrow down; high: a wave under an arrow up; night: a crescent.
  const NOTE_SPR = { low: ['#.#.#', '.#.#.', '.....', '#...#', '.#.#.', '..#..'], high: ['..#..', '.#.#.', '#...#', '.....', '#.#.#', '.#.#.'], night: ['.##.', '#...', '#...', '#...', '.##.'] };
  for (const [lm, how] of Object.entries(NOTYET)) {
    const l = LM[lm], m = NOTE_SPR[how]; if (!l || !m || NOTED[lm] !== undefined) continue;
    const x0 = Math.round(X(l.x)) + 7, y0 = Math.round(Z(l.z)) - 9;
    m.forEach((row, j) => { for (let i = 0; i < row.length; i++) if (row[i] === '#') dot(x0 + i, y0 + j, PEN); });
  }
  // ---- where the shoal in a slick's place bit (owner, 2026-11-19): the low-water sign in pencil, so the hour can be learned
  for (const h of Object.values(state.story.slickHit || {})) { const m = NOTE_SPR.low, x0 = Math.round(X(h.x)) - 2, y0 = Math.round(Z(h.z)) - 3; m.forEach((row, j) => { for (let i = 0; i < row.length; i++) if (row[i] === '#') dot(x0 + i, y0 + j, PEN); }); }
  // ---- the wall you are not fitted for (owner, 2026-11-19, item 6): where the paint stops at the fog wall, the edge is drawn in its own
  // slate ink with short ticks outward, a line a chartmaker draws where the ship could not go; unsailed water just stays bare.
  if (gate !== Infinity) {
    const WALL = css(T.wall), R = farR(gate) * sc / 2, cx0 = X(0), cz0 = Z(0), steps = Math.max(64, Math.round(R * 6.3));
    for (let s2 = 0; s2 < steps; s2++) {
      const a = (s2 / steps) * Math.PI * 2, x = cx0 + Math.cos(a) * R, y = cz0 + Math.sin(a) * R;
      if (x < 1 || y < 1 || x >= w2 - 1 || y >= h2 - 1) continue;
      if (seenAt(Math.min(w2 - 2, Math.max(0, x - Math.cos(a) * 8)), Math.min(h2 - 2, Math.max(0, y - Math.sin(a) * 8))) > 20) continue;   // only along water you have painted
      if (s2 % 4 === 3) continue;
      dot(x, y, WALL);
      if (s2 % 8 === 0) { dot(x + Math.cos(a), y + Math.sin(a), WALL); dot(x + Math.cos(a) * 2, y + Math.sin(a) * 2, WALL); }
    }
  }

  // ---- one marker language: anchor = harbour, cross = treasure, question mark = hearsay, pennant = errand, ringed cross = your pin
  const labels = [];
  for (const o of isl) {
    const d = o.d, ix = o.px, iz = o.pz, rpx = Math.max(5, shoreR(d, Math.PI / 2) * k2), rl = Math.max(5, shoreR(d, Math.PI) * k2);
    if (d.type === 'harbour' && show.harbour) spr('anchor', ix - rl - 8, iz + 2, INK, groundAt(ix - rl - 8, iz + 2));
    if (d.type === 'treasure' && !state.dug.has(d.id) && show.treasure && goalReached(state, 'dig')) spr('cross', ix + rpx + 5, iz - rpx - 3, RED, groundAt(ix + rpx + 5, iz - rpx - 3));
    if (d.type === 'harbour' && hasLighthouse(d) && sc >= 0.55) { const lx = ix + Math.max(5, shoreR(d, 0) * k2) + 4; spr('light', lx, iz - 4, INK, groundAt(lx, iz - 4)); dot(lx - 0.5, iz - 7, GOLD === INK ? RED : GOLD); }
    if (state.story && state.story.rhythm && state.story.rhythm[d.id] && sc >= 0.55) {   // a Guild light's rhythm, once sailed close (M-LANT-1): dots and dashes in ink, no words
      let rx = ix + Math.max(5, shoreR(d, 0) * k2) + 3; const ry = Math.round(iz + 3); c.fillStyle = INK;
      for (const f of lightRhythm(d).flashes) { const w = f >= RHYTHM_LONG ? 3 : 1; c.fillRect(Math.round(rx), ry, w, 1); rx += w + 1; }
    }
    if (d.hut && state.story && state.story.hutKnown) { const hx = Math.round(ix + 3), hz = Math.round(iz - 3); c.fillStyle = '#120c0e'; c.fillRect(hx - 4, hz - 2, 8, 6); for (let k = 0; k < 7; k++) c.fillRect(hx - 6 + k, hz - 3 - k, 13 - Math.round(k * 1.9), 1); c.fillRect(hx + 2, hz - 10, 3, 1); c.fillStyle = '#c030a0'; c.fillRect(hx + 1, hz, 2, 2); }
    const big = d.type === 'harbour';
    if (big || (show.names && sc >= 0.5)) labels.push({ t: o.name, x: ix * 2, y: (iz + rpx) * 2 + (big ? 20 : 14), big, gx: ix, gy: iz + rpx + 8 });
  }
  for (const r of Object.values(state.rumoured)) if (!r.found && show.rumour) spr('query', X(r.x) - 9, Z(r.z) - 9, RED, groundAt(X(r.x) - 9, Z(r.z) - 9));
  const flag = (x, y) => { const g = groundAt(x, y); spr('flag', x, y, INK, g); c.fillStyle = GOLD; c.fillRect(Math.round(x - 3) + 1, Math.round(y - 4) + 1, 4, 3); };
  const foundAt = (x, z) => { const n = world.nearest(x, z, 80); return !!(n && state.discovered[n.desc.id]); };   // T5: an errand's harbour shows once you have found it yourself
  if (state.job && show.errand && foundAt(state.job.x, state.job.z)) flag(X(state.job.x) + 10, Z(state.job.z) - 10);
  if (state.passenger && show.errand && foundAt(state.passenger.x, state.passenger.z)) flag(X(state.passenger.x) + 10, Z(state.passenger.z) - 10);
  if (show.errand) for (const p of life.promises(state)) {   // a promise waiting at a harbour: a small red bow (harbourlife.js)
    if (!p.toId || !state.discovered[p.toId]) continue;
    const [cx, cz] = p.toId.split(',').map(Number), d = world.desc(cx, cz); if (!d) continue;
    const bx = Math.round(X(d.x)) - 13, by = Math.round(Z(d.z)) - 12;
    for (const [x, y, k] of [[0, 0, 1], [1, 0, 1], [4, 0, 1], [5, 0, 1], [0, 1, 1], [1, 1, 0], [2, 1, 1], [3, 1, 1], [4, 1, 0], [5, 1, 1], [1, 2, 1], [2, 2, 1], [3, 2, 1], [4, 2, 1], [2, 3, 1], [3, 3, 1], [1, 4, 1], [4, 4, 1], [1, 5, 1], [4, 5, 1]]) { c.fillStyle = k ? RED : INK; c.fillRect(bx + x, by + y, 1, 1); }
  }
  for (const qq of ((state.story && state.story.pins) || [])) if (show.note) spr('pin', X(qq.x), Z(qq.z), qq.on ? PENCIL : SOFT, groundAt(X(qq.x), Z(qq.z)));
  if (show.note) for (const b of bearings()) line(X(b.x), Z(b.z), X(b.x + Math.sin(b.a) * BEARING_LEN), Z(b.z - Math.cos(b.a) * BEARING_LEN), PENCIL, 2, 2);   // your bearings, in pencil (systems/seacraft.js): never tied together (RULES 23a)

  // ---- your ship: a red arrow on her heading inside a ring, with clear ground round it (drawn last, above the lettering)
  const drawShip = (cx, m) => { const sx = Math.round(X(ship.pos.x)), sz = Math.round(Z(ship.pos.z)), h = ship.heading, fx = Math.sin(h), fy = -Math.cos(h), g = groundAt(sx, sz), edge = INK;
    const R = (x, y, w, hh, col) => { cx.fillStyle = col; cx.fillRect(x * m, y * m, w * m, hh * m); };
    for (const [r, col] of [[12, g], [10, g], [11, edge]]) { const steps = Math.round(r * 6.3); for (let s2 = 0; s2 < steps; s2++) { const a = (s2 / steps) * Math.PI * 2; R(Math.round(sx + Math.cos(a) * r), Math.round(sz + Math.sin(a) * r), 1, 1, col); } }
    const cells = []; for (let t = -5; t <= 8; t += 0.5) { const wd = (8 - t) * 0.34; for (let u = -wd; u <= wd; u += 0.5) if (!(t < -2.5 && Math.abs(u) < (-2.5 - t) * 1.1)) cells.push([Math.round(sx + fx * t - fy * u), Math.round(sz + fy * t + fx * u), t]); }
    for (const [x, y] of cells) R(x - 1, y - 1, 3, 3, INK);
    for (const [x, y, t] of cells) R(x, y, 1, 1, RED); };

  // ---- the wind rose, bottom left: an eight-point star, dark and light halves, a fleur-de-lis for north
  { const cx = 27, cz = h2 - 30, R = 15, ground = css(T.paper[0]), lite = css(T.paper[0]), dark = INK, edge = INK;
    for (let y = -R - 3; y <= R + 3; y++) for (let x = -R - 3; x <= R + 3; x++) { const d2 = x * x + y * y; if (d2 <= (R + 3) * (R + 3)) { c.fillStyle = ground; c.fillRect(cx + x, cz + y, 1, 1); } }
    ring(cx, cz, R + 3, edge); ring(cx, cz, R + 1, edge, 1, 2);
    const ray = (a, len, wid, red) => { const ux = Math.sin(a), uy = -Math.cos(a); for (let t = 0; t <= len; t += 0.5) { const wd = wid * (1 - t / len); for (let u = -wd; u <= wd; u += 0.5) { const x = Math.round(cx + ux * t - uy * u), y = Math.round(cz + uy * t + ux * u), onEdge = Math.abs(u) > wd - 0.6 || t > len - 1; c.fillStyle = onEdge ? edge : u < 0 ? (red ? RED : dark) : lite; c.fillRect(x, y, 1, 1); } } };
    for (let k = 0; k < 4; k++) ray(Math.PI / 4 + k * Math.PI / 2, R * 0.62, 2.2, false);
    for (let k = 0; k < 4; k++) ray(k * Math.PI / 2, R, 3, k === 0);
    spr('fleur', cx + 0.5, cz - R - 7, RED, ground); }
  if (warp && warp.since > 2.5 && BAY[0] / 16 < 1) { const a = Math.min(0.75, (warp.since - 2.5) / 3); c.fillStyle = '#7a1a3a'; for (let s = 0; s < 140; s++) { if ((s % 4) / 4 >= a) continue; const th = (s / 140) * Math.PI * 2, x = Math.round(X(ship.pos.x) + Math.cos(th) * 22), y = Math.round(Z(ship.pos.z) + Math.sin(th) * 10); c.fillRect(x, y, 2, 2); } }

  // ---- the cartouche, top left: the name of these waters and a scale in units (the same number as everywhere else: CANON 2026-11-13)
  const [sx0, sz0] = sectorCoord(ship.pos.x, ship.pos.z), waters = sectorInfo(sx0, sz0, seed).name;
  const unit = [20, 50, 100, 200, 500, 1000, 2000].find((u) => u * k2 >= 34) || 2000, barW = Math.round(unit * k2);
  const CW = Math.max(118, barW + 26), CH = 44, CX = 7, CY = 7;
  { const ground = css(T.paper[0]), edge = INK;
    c.fillStyle = css(T.soft); c.fillRect(CX + 2, CY + 2, CW, CH);                // a hard shadow
    c.fillStyle = ground; c.fillRect(CX, CY, CW, CH);
    c.fillStyle = edge; c.fillRect(CX, CY, CW, 1); c.fillRect(CX, CY + CH - 1, CW, 1); c.fillRect(CX, CY, 1, CH); c.fillRect(CX + CW - 1, CY, 1, CH);
    c.fillRect(CX + 2, CY + 2, CW - 4, 1); c.fillRect(CX + 2, CY + CH - 3, CW - 4, 1); c.fillRect(CX + 2, CY + 2, 1, CH - 4); c.fillRect(CX + CW - 3, CY + 2, 1, CH - 4);
    for (const [qx, qy] of [[CX, CY], [CX + CW - 3, CY], [CX, CY + CH - 3], [CX + CW - 3, CY + CH - 3]]) { c.fillStyle = RED; c.fillRect(qx, qy, 3, 3); }   // corner studs
    line(CX + 10, CY + 21, CX + CW - 11, CY + 21, RED);
    // scale bar: four parts, dark and light in turn, feet at the ends
    const bx = CX + Math.round((CW - barW) / 2), by = CY + 26;
    c.fillStyle = edge; c.fillRect(bx, by, barW + 1, 4);
    for (let k = 0; k < 4; k++) if (k % 2) { c.fillStyle = ground; c.fillRect(bx + 1 + Math.round(barW * k / 4), by + 1, Math.round(barW / 4) - 1, 2); }
    c.fillStyle = edge; c.fillRect(bx, by - 2, 1, 7); c.fillRect(bx + barW, by - 2, 1, 7); }
  // ---- the neatline: a double rule; the engraved chart has a graduated border, dark and light in turn
  { const edge = INK; c.fillStyle = edge;
    c.fillRect(0, 0, w2, 2); c.fillRect(0, h2 - 2, w2, 2); c.fillRect(0, 0, 2, h2); c.fillRect(w2 - 2, 0, 2, h2);
    { c.fillRect(3, 3, w2 - 6, 1); c.fillRect(3, h2 - 4, w2 - 6, 1); c.fillRect(3, 3, 1, h2 - 6); c.fillRect(w2 - 4, 3, 1, h2 - 6); } }

  // ---- lettering on the full-resolution layer, cut hard: harbours in the display face (red ink on paper), isles in the text face
  if (isKnown(state, 'date')) labels.push({ t: `Day ${Math.round((state.dayN || 0) + 30)}`, x: W - 70, y: H - 24, big: false, soft: true });   // a date in the margin, in a hand that is not yours
  const tc = document.getElementById('mapTxt'), t = tc && tc.getContext('2d');
  if (t) {
    t.clearRect(0, 0, W, H); t.textAlign = 'center'; t.textBaseline = 'middle'; t.lineJoin = 'round';
    const write = (str, x, y, font, col, halo) => { t.font = font; if (halo) { t.lineWidth = 5; t.strokeStyle = halo; t.strokeText(str, Math.round(x), Math.round(y)); } t.fillStyle = col; t.fillText(str, Math.round(x), Math.round(y)); };
    const dfont = (px) => `400 ${px}px ${FONTS.disp}`, bfont = `400 ${FONTS.bpx}px ${FONTS.body}`;
    // a name under the ship's marker steps just clear of its ring, below it (above it near the bottom edge): the marker is drawn last (P2)
    const shx = X(ship.pos.x) * 2, shy = Z(ship.pos.z) * 2, RING = 28;
    for (const L of labels) {
      t.font = L.big ? dfont(FONTS.dpx) : bfont; const hw = t.measureText(L.t).width / 2 + 4, hh = (L.big ? FONTS.dpx : FONTS.bpx) / 2 + 2;
      let y = L.y; if (Math.abs(L.x - shx) < hw + RING && Math.abs(y - shy) < hh + RING) y = shy + RING + hh < H - 8 ? shy + RING + hh : shy - RING - hh;
      if (L.x + hw > CX * 2 && L.x - hw < (CX + CW) * 2 + 8 && y + hh > CY * 2 && y - hh < (CY + CH) * 2 + 8) continue;   // under the cartouche: the cartouche wins (owner, 2026-11-26)
      write(L.t, L.x, y, L.big ? dfont(FONTS.dpx) : bfont, L.big ? T.txtRed : L.soft ? T.txtSoft : T.txt, T.halo || (L.gx !== undefined ? groundAt(L.gx, L.gy) : null));
    }
    // the cartouche: fit the name of the waters between its rules
    { let px = FONTS.dbig; t.font = dfont(px); while (px > 14 && t.measureText(waters).width > CW * 2 - 20) { px -= 2; t.font = dfont(px); }
      write(waters, (CX + CW / 2) * 2, (CY + 12) * 2, dfont(px), T.txt, null);
      write(`${unit} units`, (CX + CW / 2) * 2, (CY + 37) * 2 - 1, bfont, T.txtSoft, null); }
    if (warp && warp.since > 2.5) { t.globalAlpha = 1; write('STILL HERE', X(ship.pos.x) * 2, Z(ship.pos.z) * 2 - 60, `400 32px ${FONTS.body}`, '#7a1a3a', null); }
    // cut the letters hard (no soft edges): the same idea as the #crisp filter
    const ti = t.getImageData(0, 0, W, H), td = ti.data;
    for (let i = 3; i < td.length; i += 4) td[i] = td[i] > 120 ? 255 : 0;
    t.putImageData(ti, 0, 0);
    drawShip(t, 2);
  } else drawShip(c, 1);
  if (warp && !lb.warpRaf) lb.warpRaf = requestAnimationFrame(() => { lb.warpRaf = 0; if (lb.tab === 'map' && document.getElementById('chart').classList.contains('open')) drawVariant(lb, key); });
}
