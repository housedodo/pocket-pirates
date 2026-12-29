// The hut at the far end of the sea (owner, 2026-12-29, with a picture: "add this hut as far away as possible and have exactly this
// graphic in it, flat colors, no depth and only in a small region around it"). Near it the game is no longer a world but that one
// picture: traced shape for shape, flat colours, drawn over everything. The picture does not turn or grow; only the Gull moves in
// it. Under the hut the water does not give back a hut. Wordless, like the other strange places.
import { LONELY } from '../lairs.js';
import { smoothstep, clamp } from '../util.js';
import { canvas as game } from '../core/engine.js';

/** opposite the Arch, out at the far end of the Lid */
export const PICTURE = { ...LONELY.picture, r: 30 };
const FULL = 110, FAR = 165;
/** how far from the hut the picture's eye is, and its pixels to one unit there */
const EYE = 134, PX = 10.5;
const SKY = '#d8d2c9', SEA = '#5b7771', SAND = '#dec8a2', GRASS = '#8b9f7d';

let el = null, g = null, shown = 0;
export const inPicture = () => shown > 0.5;

const poly = (c, ...p) => { g.fillStyle = c; g.beginPath(); g.moveTo(p[0], p[1]); for (let i = 2; i < p.length; i += 2) g.lineTo(p[i], p[i + 1]); g.closePath(); g.fill(); };
const rect = (c, x, y, w, h) => { g.fillStyle = c; g.fillRect(x, y, w, h); };
const beam = (c, w, ax, ay, bx, by) => { g.strokeStyle = c; g.lineWidth = w; g.beginPath(); g.moveTo(ax, ay); g.lineTo(bx, by); g.stroke(); };

/** what lies under: the legs, the stair and the rail as they are above, and then a tall house going down */
function below() {
  const wood = '#3f534d', rail = '#5a4d44';
  for (const [a, b] of [[622, 618], [664, 664], [692, 694], [722, 730]]) beam(wood, 7, a, 400, b, 470);
  for (const [a, b] of [[622, 664], [664, 722]]) { beam(wood, 5, a, 408, b, 458); beam(wood, 5, b, 408, a, 458); }
  beam(wood, 4, 620, 434, 728, 434);
  beam(wood, 6, 576, 405, 626, 492); beam(wood, 6, 600, 404, 646, 478); beam(wood, 3, 576, 424, 622, 502);
  for (let i = 0; i < 9; i++) beam(wood, 3, 578 + i * 5.4, 409 + i * 9.3, 602 + i * 5.1, 406 + i * 8.4);
  // the tower: its face, its side, its windows, and the roof it stands on, upside down
  poly('#314640', 620, 478, 666, 494, 666, 722, 620, 692);
  poly('#5d4e45', 666, 494, 722, 478, 722, 700, 666, 722);
  for (let row = 0; row < 4; row++) for (const x of [678, 702]) {
    const y = 508 + row * 51 - (x > 690 ? 5 : 0);
    g.fillStyle = '#35504a'; g.beginPath(); g.moveTo(x, y); g.lineTo(x + 11, y - 2); g.lineTo(x + 11, y + 18); g.arc(x + 5.5, y + 19, 5.5, 0, Math.PI); g.closePath(); g.fill();
  }
  for (let row = 0; row < 4; row++) rect('#4a655f', 633, 520 + row * 52, 4, 16);
  poly('#31453f', 606, 690, 666, 722, 672, 770); poly('#594a41', 666, 722, 737, 699, 672, 770);
  // the gallery round it
  poly('#34453f', 596, 466, 668, 476, 751, 466, 720, 456, 626, 456);
  for (const x of [598, 626]) beam(rail, 5, x, 470, x, 500);
  beam(rail, 4, 596, 482, 668, 494); beam(rail, 4, 596, 497, 668, 509);
  for (const x of [668, 696, 724, 749]) beam(rail, 5, x, x === 668 ? 476 : 470, x, x === 668 ? 511 : 499);
  beam(rail, 4, 668, 494, 750, 483); beam(rail, 4, 668, 509, 750, 497);
}
function island() {
  poly(SAND, 318, 381, 345, 371, 420, 362, 505, 357, 585, 352, 705, 352, 790, 357, 905, 366, 992, 374, 962, 381, 880, 385, 800, 388, 740, 396, 650, 403, 590, 403, 520, 396, 430, 393, 345, 388);
  for (const [x0, x1, y] of [[486, 520, 364], [524, 580, 366], [622, 682, 374], [696, 758, 362], [752, 812, 364], [812, 842, 362]]) {
    const p = [x0, y];
    for (let x = x0, i = 0; x < x1; x += 7, i++) p.push(x + 2, y - 5 - ((i * 7) % 11), x + 5, y - 3, x + 7, y - 9 - ((i * 5) % 9));
    p.push(x1 + 8, y, (x0 + x1) / 2, y + 5);
    poly(GRASS, ...p);
  }
}
function hut() {
  const wood = '#594236', dark = '#48352b';
  // the legs and their braces
  for (const [a, b] of [[626, 620], [664, 664], [690, 692], [720, 730]]) beam(wood, 7, a, 290, b, a === 690 ? 352 : 362);
  beam(wood, 5, 626, 298, 662, 352); beam(wood, 5, 662, 298, 624, 352); beam(wood, 5, 668, 298, 728, 356); beam(wood, 5, 722, 298, 668, 356);
  beam(dark, 4, 622, 338, 730, 338); beam(dark, 4, 622, 322, 664, 322);
  // the house
  poly('#675041', 626, 221, 642, 198, 667, 220, 667, 284, 626, 284);
  poly('#755a4a', 667, 220, 720, 224, 720, 284, 667, 284);
  poly('#3d2e26', 638, 228, 654, 227, 654, 280, 638, 280);
  rect('#2f241e', 685, 227, 17, 21); rect(SKY, 690, 232, 8, 12);
  poly('#6f5545', 614, 220, 640, 190, 646, 195, 621, 224);
  poly('#57433a', 640, 190, 708, 196, 734, 222, 665, 219);
  beam('#46342c', 2, 640, 190, 666, 219);
  for (let i = 1; i < 6; i++) beam('#4a382f', 1.5, 640 + i * 11.3, 191 + i, 665 + i * 11.5, 219 + i * 0.5);
  // the gallery
  poly(dark, 596, 284, 751, 284, 751, 291, 596, 291);
  for (const x of [598, 624]) beam(wood, 5, x, 252, x, 290);
  beam(wood, 4, 596, 256, 627, 256); beam(wood, 4, 596, 270, 627, 270);
  for (const x of [668, 694, 722, 748]) beam(wood, 5, x, 251, x, 290);
  beam(wood, 4, 666, 255, 751, 255); beam(wood, 4, 666, 270, 751, 270);
  // the stair up to it
  beam(dark, 7, 576, 369, 627, 284); beam(dark, 7, 600, 370, 646, 286);
  for (let i = 0; i < 10; i++) beam(wood, 4, 579 + i * 5, 364 - i * 8.3, 602 + i * 4.7, 364 - i * 8.2);
  beam(wood, 4, 574, 342, 624, 256); beam(wood, 4, 576, 368, 574, 340); beam(wood, 4, 600, 328, 598, 300);
}
function rowboat() {
  poly('#47635d', 792, 404, 842, 414, 906, 415, 898, 430, 842, 431, 798, 418);
  poly('#5b4034', 790, 373, 806, 372, 856, 385, 908, 391, 899, 412, 868, 415, 820, 405, 795, 391);
  poly('#3a2a22', 801, 377, 852, 387, 895, 393, 866, 398, 812, 388);
  poly('#6d4c3d', 878, 393, 908, 391, 899, 412, 880, 414);
  g.strokeStyle = '#2b2420'; g.lineWidth = 2; g.beginPath(); g.moveTo(724, 383); g.quadraticCurveTo(752, 384, 766, 392); g.quadraticCurveTo(778, 399, 791, 390); g.stroke();
}
/** the Gull, as this picture would draw her. x, y: where she sits; s: how large; a: which way (-1 left .. 1 right, 0 end on) */
function gull(x, y, s, a) {
  const side = Math.abs(a), dir = a < 0 ? -1 : 1, L = 14.7 + 21.5 * side;   // half length, in the picture's pixels
  g.save(); g.translate(x, y); g.scale(s * dir, s);
  poly('#47635d', -L * 0.9, 3, L * 0.9, 3, L * 0.6, 15, -L * 0.7, 15);   // what the water gives back of her
  poly('#47635d', -2, 14, 2, 14, 2, 62, -2, 62);
  poly('#5b4034', -L, -13, -L * 0.72, -9, L * 0.55, -9, L + 6 * side, -16, L * 0.7, 3, -L * 0.82, 3);
  poly('#6d4c3d', -L, -13, -L * 0.72, -9, -L * 0.7, 2, -L * 0.82, 3);
  rect('#48352b', -1.5, -74, 3, 66);
  const w = 8 + 20 * (1 - side);
  if (side > 0.45) { poly('#e9e2d2', 3, -70, 3, -18, 30 * side, -20); poly('#d2cbbb', -3, -62, -3, -20, -22 * side, -20); }
  else poly('#e9e2d2', -w, -64, w, -64, w * 0.86, -22, -w * 0.86, -22);
  poly('#3a2a22', 0, -74, -12, -71, 0, -68);
  g.restore();
}

/** main.js, each frame. Returns how much of the picture there is (0..1) */
export function pictureFrame(ship, wind) {
  const dx = ship.pos.x - PICTURE.x, dz = ship.pos.z - PICTURE.z, k = 1 - smoothstep(FULL, FAR, Math.hypot(dx, dz));
  shown = k;
  document.getElementById('hud').classList.toggle('flat', k > 0.5);
  if (k <= 0) { if (el && el.style.display !== 'none') el.style.display = 'none'; return 0; }
  if (!el) { el = document.createElement('canvas'); el.id = 'picture'; el.style.cssText = 'position:fixed;inset:0;width:100%;height:100%;pointer-events:none;'; game.after(el); g = el.getContext('2d'); }
  el.style.display = 'block'; el.style.opacity = k.toFixed(3);
  const dpr = Math.min(2, window.devicePixelRatio || 1), W = Math.round(window.innerWidth * dpr), H = Math.round(window.innerHeight * dpr);
  if (el.width !== W || el.height !== H) { el.width = W; el.height = H; }
  const s = Math.max(W / 1344, H / 756), hor = Math.round(H * 0.415);
  g.setTransform(1, 0, 0, 1, 0, 0);
  rect(SKY, 0, 0, W, hor); rect(SEA, 0, hor, W, H - hor);
  g.setTransform(s, 0, 0, s, W / 2 - 672 * s, hor - 314 * s);
  g.lineCap = 'butt';
  // where the Gull is in it: the eye looks outward, from the side of the world the captain came from
  const n = Math.hypot(PICTURE.x, PICTURE.z), fx = PICTURE.x / n, fz = PICTURE.z / n;
  const depth = dx * fx + dz * fz, across = dx * -fz + dz * fx, m = EYE / Math.max(EYE * 0.42, EYE + depth);
  const h = ship.heading, turn = Math.sin(h) * -fz + -Math.cos(h) * fx;   // how much of her heading lies across the picture
  const at = [672 + across * PX * m, 314 + 61 * m * m, 0.72 * m, clamp(turn, -1, 1)];   // nearer the eye she drops fast, so she does not stand in front of the hut
  below();
  if (depth > 0) gull(...at);
  island(); hut(); rowboat();
  if (depth <= 0) gull(...at);
  if (wind && k > 0.5) compass(W, dpr, wind.dir - Math.atan2(fx, -fz));
  return k;
}
/** the wind, in the compass's corner: a disc and an arrow that points where it blows, up being further into the picture */
function compass(W, dpr, a) {
  g.setTransform(dpr, 0, 0, dpr, W - 62 * dpr, 62 * dpr);
  g.fillStyle = SAND; g.beginPath(); g.arc(0, 0, 40, 0, Math.PI * 2); g.fill();
  g.rotate(a);
  poly('#594236', 0, -28, 11, -6, 3.5, -6, 3.5, 24, -3.5, 24, -3.5, -6, -11, -6);
}
