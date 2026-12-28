// Your Seat, live (owner, 2026-12-20: "2 for when I sit down and take over; the world goes on without the player, a little ominous but
// ignorant of the player's actions, he has no power" + 7, the chair you can only sit in; then: "improve the art so it fits the rest of the
// game, use the stylesheet").
// The room is built the way the rest of the game is built, and stands in the game's own scene: Builder triangle soup with the lighting baked
// into vertex colours, the atlas tiles (planks, wall, roof, bark, rope, stone, white), grime, additive glow for the flames and their pools,
// the same PS1 snap and post pass as the sea. It floats a little above the water off the Table with its one window on the open sea, so the
// sky, the weather and the boats seen through it are the real ones, running faster and faster while you sit. Nothing you do changes any of
// it: the mouse tugs the view a hair and it is pulled back. No new words: the lines are the ending's own (table.js).
// Look follows docs/STYLE.md: crooked, used, dim; at most three glowing things (the three candles); the dread colours come with the game's.
import { PEOPLE_SEEN } from './core/people.js';
import * as THREE from 'three';
import { scene } from './core/engine.js';
import { rt, G } from './core/runtime.js';
import { state } from './core/state.js';
import { Builder } from './builder.js';
import { TILE } from './textures.js';
import { mats, psxMaterial } from './psx.js';
import { dieGeometry, dieTexture } from './hut.js';
import { mulberry32 } from './util.js';
import { LM } from './landmarks.js';
import { hold, releaseLive, caption, clearCaption } from './systems/endscenes.js';
import { $ } from './ui/dom.js';

const WORN = ['#3e2e1e', '#6a5438', '#97805a', '#c2aa80'];
const SKIES = [   // what the weather turns through while you sit (weather.force), one after another
  { cloud: 0, rain: 0, storm: 0, fog: 0 }, { cloud: 0.6, rain: 0, storm: 0, fog: 0 }, { cloud: 0.9, rain: 0.35, storm: 0, fog: 0 },
  { cloud: 0.4, rain: 0, storm: 0, fog: 0 }, { cloud: 0.2, rain: 0, storm: 0, fog: 0, calm: 1 },
];
const KINDS = ['fisher', 'canoe', 'merchant', 'schooner', 'fisher', 'galleon'];
const SPEED = { fisher: 5, canoe: 3.6, merchant: 6, schooner: 8, galleon: 4.5 };

/** the room's one material: the atlas, vertex colours, grime, and the day's light mostly taken out (a room keeps its own dusk; the sky does not
 *  reach it): the same pass the ship's lantern pool uses (ship.js), so the world's own light only breathes a little on it */
let ROOM = null;
function roomMat() {
  if (!ROOM) ROOM = psxMaterial({ map: mats.props.map, vertexColors: true, dark: true, grime: true, haze: false, side: THREE.DoubleSide, alphaTest: 0.5, key: 'SR',
    fragmentColor: { head: '', body: 'diffuseColor.rgb /= mix(1.0, max(uLight, 0.05), 0.95); diffuseColor.rgb *= vec3(1.12, 0.98, 0.8);' } });
  return ROOM;
}
/** the flames and the pools of light: additive and unlit by the day, like the world's own lamps (mats.glow), with nothing divided out */
let FLAME = null;
const flameMat = () => FLAME || (FLAME = psxMaterial({ color: 0xffffff, vertexColors: true, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide, haze: false, fog: false, key: 'SF' }));
const mesh = (B, mat = roomMat()) => { const m = new THREE.Mesh(B.geometry(), mat); m.frustumCulled = false; return m; };
/** a box by its centre (Builder's is by its base) */
const bx = (B, x, y, z, w, h, d, col, tile = TILE.planks, topTile = tile, topCol = col) => B.box(x, y - h / 2, z, w, h, d, col, tile, topTile, topCol);

/** the visitors: dark shapes, never a face; what differs is the outline (a hat, a hood, a height, a bundle, how broad) */
const VISITORS = [
  { coat: '#2e4a3a', head: 0.34, hat: 'tri', w: 0.64 }, { coat: '#4a2e2a', head: 0.32, hat: 'none', w: 0.56 },
  { coat: '#2a3050', head: 0.36, hat: 'tall', w: 0.7 }, { coat: '#3a2a46', head: 0.34, hat: 'hood', w: 0.6 },
  { coat: '#5a4a28', head: 0.3, hat: 'cap', w: 0.5, short: true }, { coat: '#26302e', head: 0.38, hat: 'tri', w: 0.84 },
  { coat: '#4a3020', head: 0.34, hat: 'none', w: 0.58, bundle: true }, { coat: '#2a3a52', head: 0.34, hat: 'cap', w: 0.66 },
];
function visitorMesh(v, seed) {
  const B = new Builder(), k = v.short ? 0.8 : 1, top = 0.62 + 0.76 * k, skin = '#0e0a10';
  bx(B, 0, 0.62 + 0.38 * k, 0, v.w, 0.76 * k, 0.4, v.coat, TILE.white);                                  // the coat
  bx(B, 0, 0.62 + 0.76 * k - 0.04, 0.2, v.w + 0.04, 0.1, 0.06, '#1a1210', TILE.white);                   // a belt of dark cloth
  B.blob(0, top + 0.12 + v.head * 0.5, 0.02, v.head * 0.55, v.head * 0.6, v.head * 0.55, skin, TILE.white, 0.16, seed);   // the head (no face)
  const hy = top + 0.12 + v.head * 1.05;
  if (v.hat === 'tri') { B.cyl(0, hy - 0.1, 0.02, v.head * 1.1, v.head * 0.9, 0.06, 6, v.coat, TILE.white, true); B.cyl(0, hy - 0.05, 0.02, v.head * 0.5, v.head * 0.4, 0.2, 6, v.coat, TILE.white, true); }
  if (v.hat === 'tall') { B.cyl(0, hy - 0.1, 0.02, v.head * 0.85, v.head * 0.85, 0.04, 6, '#1a1620', TILE.white, true); B.cyl(0, hy - 0.08, 0.02, v.head * 0.5, v.head * 0.42, 0.42, 6, '#1a1620', TILE.white, true); }
  if (v.hat === 'hood') B.blob(0, top + 0.1 + v.head * 0.55, -0.02, v.head * 0.75, v.head * 0.8, v.head * 0.72, v.coat, TILE.white, 0.14, seed + 3);
  if (v.hat === 'cap') B.cyl(0, hy - 0.16, 0.02, v.head * 0.62, v.head * 0.5, 0.14, 6, v.coat, TILE.white, true);
  if (v.bundle) bx(B, 0.14, 0.95, 0.42, 0.34, 0.28, 0.3, '#6a4c2e', TILE.planks);
  const m = mesh(B); m.position.set(0, 0.04, 0); return m;
}

/** the room itself: one mesh for the shell and the furniture, in the order they are met */
function buildRoom() {
  const B = new Builder(), G0 = new THREE.Group();
  // floor, ceiling, walls (the far wall has the window), crooked beams
  bx(B, 0, -0.06, -0.5, 7.2, 0.12, 9.2, '#7a5430', TILE.planks);                                                // floor
  bx(B, 0, 3.66, -0.5, 7.2, 0.12, 9.2, '#4a3220', TILE.planks);                                                 // ceiling
  for (const z of [-3.2, -1.2, 0.8, 2.6]) bx(B, 0.04 * z, 3.5, z, 7.0, 0.24, 0.28, '#4a2e18', TILE.bark);       // the beams, a little off true
  bx(B, -3.55, 1.8, -0.5, 0.12, 3.6, 9.2, '#a08460', TILE.wall); bx(B, 3.55, 1.8, -0.5, 0.12, 3.6, 9.2, '#a08460', TILE.wall);   // side walls
  bx(B, 0, 1.8, 4.1, 7.2, 3.6, 0.12, '#a08460', TILE.wall);                                                     // behind you
  // the far wall round the window (2.6 wide, 1.5 tall, sill at 1.15)
  bx(B, -2.45, 1.8, -4.55, 2.2, 3.6, 0.14, '#a08460', TILE.wall); bx(B, 2.45, 1.8, -4.55, 2.2, 3.6, 0.14, '#a08460', TILE.wall);
  bx(B, 0, 0.57, -4.55, 2.7, 1.15, 0.14, '#a08460', TILE.wall); bx(B, 0, 3.2, -4.55, 2.7, 0.8, 0.14, '#a08460', TILE.wall);
  bx(B, 0, 1.2, -4.45, 2.9, 0.1, 0.3, '#8a5428', TILE.planks);                                                  // the sill
  bx(B, -1.38, 1.95, -4.45, 0.12, 1.6, 0.2, '#5a3418', TILE.bark); bx(B, 1.38, 1.95, -4.45, 0.12, 1.6, 0.2, '#5a3418', TILE.bark); bx(B, 0, 2.76, -4.45, 2.9, 0.12, 0.2, '#5a3418', TILE.bark);   // the frame
  bx(B, 0, 1.97, -4.46, 0.07, 1.5, 0.08, '#5a3418', TILE.bark); bx(B, 0, 2.0, -4.46, 2.7, 0.07, 0.08, '#5a3418', TILE.bark);                                                              // one cross of mullions
  B.push(-1.55, 0, -4.2, 0.5, 1, 1, 1, 0, 0); bx(B, 0, 1.97, 0.0, 0.08, 1.5, 0.7, '#8a5428', TILE.planks); B.pop();   // one shutter hanging open, crooked
  B.push(1.62, 0, -4.15, -0.32, 1, 1, 1, 0, 0); bx(B, 0, 1.97, 0.0, 0.08, 1.5, 0.7, '#a0662e', TILE.planks); B.pop();  // and the other, a different board
  // the table: one too big for the room (the Lady's), a cloth along it, a stain; legs a little splayed
  bx(B, 0, 1.0, 0, 3.4, 0.12, 1.6, '#a0662e', TILE.planks);
  bx(B, 0, 1.062, 0, 3.0, 0.02, 1.1, '#d8ccb0', TILE.white);
  for (const [x, z, r] of [[-1.5, -0.62, 0.04], [1.5, -0.62, -0.03], [-1.5, 0.62, -0.02], [1.5, 0.62, 0.05]]) { B.push(x, 0, z, 0, 1, 1, 1, r, 0); B.cyl(0, 0, 0, 0.09, 0.07, 0.95, 5, '#5a3418', TILE.bark, false); B.pop(); }
  // the chairs: yours (only its back is in the view, behind you) and the far one, a little askew
  const chair = (x, z, ry) => { B.push(x, 0, z, ry, 1, 1, 1, 0, 0); bx(B, 0, 0.55, 0, 0.7, 0.08, 0.7, '#8a5428', TILE.planks); bx(B, 0, 1.05, -0.35, 0.7, 1.0, 0.08, '#8a5428', TILE.planks);
    for (const [dx, dz] of [[-0.3, 0.3], [0.3, 0.3], [-0.3, -0.3], [0.3, -0.3]]) B.cyl(dx, 0, dz, 0.04, 0.035, 0.52, 4, '#5a3418', TILE.bark, false); B.pop(); };
  chair(0, -1.55, 0.05); chair(0, 2.85, Math.PI);
  // used things: a barrel and crates in a corner, a coil of rope on a hook, a shelf of jars, a net, a lantern, a chart gone brown
  B.cyl(-2.7, 0, -3.5, 0.42, 0.38, 0.9, 7, '#8a5428', TILE.planks, true); B.cyl(-2.7, 0.9, -3.5, 0.36, 0.36, 0.04, 7, '#5a3418', TILE.bark, false);
  bx(B, -2.2, 0.28, -3.8, 0.7, 0.56, 0.6, '#a0662e', TILE.planks); bx(B, -2.28, 0.8, -3.78, 0.5, 0.44, 0.46, '#8a5428', TILE.planks);
  B.push(3.45, 1.9, -2.0, 0, 1, 1, 1, 0, 0); B.cyl(0, 0, 0, 0.3, 0.3, 0.16, 6, '#c8a878', TILE.rope, true); B.pop();   // the rope coil on the wall
  bx(B, 3.3, 2.3, 0.4, 0.3, 0.06, 2.4, '#8a5428', TILE.planks);                                                // a shelf
  for (const [z, h, c] of [[-0.4, 0.3, '#3a7a6a'], [0.2, 0.22, '#7a4a2a'], [0.8, 0.34, '#3a5a8a'], [1.3, 0.2, '#8a7a4a']]) B.cyl(3.3, 2.33, z, 0.09, 0.08, h, 5, c, TILE.white, true);
  B.quad([-3.47, 3.0, -0.6], [-3.47, 3.0, -2.6], [-3.47, 1.4, -2.9], [-3.47, 1.4, -0.4], '#7a6a48', TILE.rope);   // a net on the wall, hanging in a bow
  B.quad([-3.49, 2.9, 1.0], [-3.49, 2.9, 2.2], [-3.49, 1.9, 2.2], [-3.49, 1.9, 1.0], '#c8b890', TILE.white);        // a chart, brown at the edges
  bx(B, 0, 3.05, 1.6, 0.34, 0.4, 0.34, '#2a2622', TILE.stone); B.cyl(0, 3.25, 1.6, 0.02, 0.02, 0.3, 4, '#2a2622', TILE.rope, false);   // a lantern hung from a beam, unlit
  G0.add(mesh(B));
  return G0;
}

/** the three candles, their flames and the pools of light on the cloth: the only glowing things in the room (STYLE.md light budget) */
const CANDLES = [[-1.2, -0.45], [0.2, -0.62], [1.25, -0.3]];
function buildCandles() {
  const out = [];
  for (const [x, z] of CANDLES) {
    const g = new THREE.Group(); g.position.set(x, 1.07, z);
    const S = new Builder(); S.cyl(0, 0, 0, 0.065, 0.06, 0.3, 5, '#e8dcb8', TILE.white, true); S.cyl(0, -0.02, 0, 0.1, 0.1, 0.03, 5, '#b08a3a', TILE.white, false);
    const stick = mesh(S); g.add(stick);
    const F = new Builder(); F.darkSame = true; F.grime = 0; F.box(0, 0, 0, 0.1, 0.22, 0.1, '#ff8a20', TILE.glow); F.box(0, 0.03, 0, 0.05, 0.12, 0.05, '#ffd060', TILE.glow);
    const flame = mesh(F, flameMat()); g.add(flame);
    const P = new Builder(); P.darkSame = true; P.grime = 0; P.cyl(0, 0.04, 0, 0.95, 0.95, 0.01, 7, '#6a3c10', TILE.white, false); P.cyl(0, 0.05, 0, 0.5, 0.5, 0.01, 7, '#7a4814', TILE.white, false);
    const pool = mesh(P, flameMat()); g.add(pool);
    scene.add(g); out.push({ g, stick, flame, pool, h: 1, seed: Math.random() * 9 });
  }
  return out;
}

export function runSeatRoom({ lines = [], done }) {
  const ship = G.ship, T = LM.table, rng = mulberry32(2020);
  // where it floats: over the open water off the Table, the window to the sea (away from the island)
  const ax = ship.pos.x - (T ? T.x : 0), az = ship.pos.z - (T ? T.z : 0), al = Math.hypot(ax, az) || 1, o = [ax / al, az / al], sd = [-o[1], o[0]];
  const root = new THREE.Group(); root.position.set(ship.pos.x, 26, ship.pos.z); root.rotation.y = Math.atan2(-o[0], -o[1]);
  const room = buildRoom(); root.add(room);
  const candles = buildCandles(); candles.forEach((c) => { room.add(c.g); });
  // the book and its page, which fills
  const pageCv = document.createElement('canvas'); pageCv.width = 64; pageCv.height = 40; const pc = pageCv.getContext('2d'); pc.fillStyle = '#e4d6b4'; pc.fillRect(0, 0, 64, 40);
  const pageTex = new THREE.CanvasTexture(pageCv); pageTex.magFilter = pageTex.minFilter = THREE.NearestFilter; pageTex.generateMipmaps = false;
  const pageMat = psxMaterial({ map: pageTex, haze: false, side: THREE.DoubleSide, key: 'SP', fragmentColor: { head: '', body: 'diffuseColor.rgb /= mix(1.0, max(uLight, 0.05), 0.82); diffuseColor.rgb *= 0.86;' } });
  { const B = new Builder(); bx(B, 0, 1.095, 0, 0.96, 0.07, 0.66, '#4a2a18', TILE.planks); const cover = mesh(B); const pg = new THREE.Mesh(new THREE.PlaneGeometry(0.88, 0.58), pageMat); pg.rotation.x = -Math.PI / 2; pg.position.y = 1.134; const bk = new THREE.Group(); bk.add(cover, pg); bk.position.set(-0.55, 0, 0.4); bk.rotation.y = 0.12; room.add(bk); }
  let rows = 0; const writeRow = () => { const y = 3 + (rows++ % 12) * 3; pc.fillStyle = '#2a1608'; let x = 4; while (x < 58) { const l = 2 + rng() * 6; pc.fillRect(x, y, l, 1); x += l + 2; } if (rows % 12 === 0) { pc.fillStyle = '#e4d6b4'; pc.fillRect(0, 0, 64, 40); } pageTex.needsUpdate = true; };
  // the die: the same worn one (hut.js), thrown by somebody else
  const dg = dieGeometry(), dieMat = psxMaterial({ map: dieTexture(WORN, '#140a04', '#7a0a2a'), haze: false, key: 'SD', fragmentColor: { head: '', body: 'diffuseColor.rgb /= mix(1.0, max(uLight, 0.05), 0.82); diffuseColor.rgb *= 0.9;' } });
  const die = new THREE.Mesh(dg.g, dieMat); die.scale.setScalar(0.12); die.visible = false; die.frustumCulled = false; room.add(die);
  const faceQ = (n) => { const f = n - 1, q = new THREE.Quaternion().setFromUnitVectors(dg.normals[f], new THREE.Vector3(0, 1, 0)); const up = dg.ups[f].clone().applyQuaternion(q); return new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 1, 0), Math.atan2(up.x, -up.z)).multiply(q); };
  // your hands: dark sleeves on the table's near edge; the right holds the pen and writes without you
  const arm = (x, ry) => { const g = new THREE.Group(), B = new Builder(); bx(B, 0, 0, 0.16, 0.12, 0.09, 0.4, '#1e1a2a', TILE.white); bx(B, 0, -0.01, -0.1, 0.1, 0.06, 0.14, '#a07858', TILE.white); g.add(mesh(B)); g.position.set(x, 1.12, 0.92); g.rotation.y = ry; return g; };
  const handL = arm(-0.95, -0.25), handR = arm(0.15, 0.2); { const P = new Builder(); P.box(0, 0, 0, 0.022, 0.022, 0.24, '#e8e0c8', TILE.white); const pen = mesh(P); pen.position.set(0, 0.0, -0.28); pen.rotation.x = -0.3; handR.add(pen); handR.userData.pen = pen; }
  if (!PEOPLE_SEEN) handL.visible = handR.visible = false;   // your own hands too
  room.add(handL, handR); const armHome = handR.position.clone();
  // the visitors: all built once, one in the far chair at a time
  const folk = VISITORS.map((v, i) => { const m = PEOPLE_SEEN ? visitorMesh(v, i + 1) : new THREE.Group(); m.position.set(0, 0, -1.55 + 0.05); m.visible = false; room.add(m); return m; });
  scene.add(root);
  // the blink: the lights go out for a breath and the next one is there
  let blink = $('seatBlink'); if (!blink) { blink = document.createElement('div'); blink.id = 'seatBlink'; document.body.appendChild(blink); }
  // the lock: no helm, no HUD, no key; the Gull waits out of sight; the world outside runs fast and the sky turns through its moods
  hold(); const wasVisible = ship.root.visible; ship.root.visible = false; ship.speed = 0;
  state.time = 0.74;
  if (G.weather) G.weather.force = { ...SKIES[0] };
  const R = new THREE.Vector3(), cam = { p: new THREE.Vector3(0, 1.62, 2.2), l: new THREE.Vector3(0, 1.0, -1.6) };
  let mx = 0, my = 0, t = 0, pt = 0, cycle = 0, vi = 0, phase = 'in', thrown = null, writing = 0, ended = false, gone = false, bl = 0, skyI = 0, skyT = 6, boats = [], boatT = 1, fadeIn = 1;
  const MAXV = 6, cyc = (i) => Math.max(2.6, 7.6 - i * 1.1);
  const onMove = (e) => { mx = (e.clientX / innerWidth - 0.5) * 2; my = (e.clientY / innerHeight - 0.5) * 2; };
  addEventListener('mousemove', onMove);
  let seated = null; const seat = () => { if (seated) seated.visible = false; seated = folk[vi++ % folk.length]; seated.visible = true; };
  const refill = () => { for (const c of candles) c.h = 0.6 + rng() * 0.4; };
  seat(); refill(); writeRow();
  const startThrow = () => {
    const n = 1 + Math.floor(rng() * 20);
    thrown = { t: 0, n, from: new THREE.Vector3(0.1, 1.45, -0.7), to: new THREE.Vector3(-0.15 + (rng() - 0.5) * 0.7, 1.14, (rng() - 0.5) * 0.4), spin: new THREE.Vector3(rng() - 0.5, rng() - 0.5, rng() - 0.5).normalize(), dur: 1.5 };
    die.visible = true;
  };
  const blinkTo = (fn) => { bl = 1; blink.classList.add('on'); setTimeout(() => { fn(); blink.classList.remove('on'); }, 300); };
  const next = () => { cycle++; seat(); refill(); die.visible = false; thrown = null; phase = 'sit'; pt = 0; writing = 0; };
  // the boats outside, below the window: across the bay one way or the other (the world does not wait)
  const spawnBoat = () => {
    const T2 = G.traffic; if (!T2 || boats.length > 7) return;
    const n = boats.length + Math.floor(t * 5), kind = KINDS[n % KINDS.length], D = 70 + (n * 37) % 190, side = n % 2 ? 1 : -1;
    const x = root.position.x + o[0] * D + sd[0] * 240 * side, z = root.position.z + o[1] * D + sd[1] * 240 * side, h = Math.atan2(-sd[0] * side, sd[1] * side);
    const s = T2.spawnAt(kind, 'free', x, z, h, 'live', SPEED[kind]); s.special = 'seat'; s.state = 'race'; boats.push(s);
  };
  const dropBoat = (s) => { const T2 = G.traffic, i = T2 ? T2.ships.indexOf(s) : -1; if (i < 0) return; T2.scene.remove(s.root); if (s.wake) s.wake.dispose(T2.scene); T2.ships.splice(i, 1); };
  let ci = 0; const showCap = () => { if (gone || ci >= lines.length) return; caption(lines[ci++], 3700, showCap); };
  const finish = () => {
    if (gone) return; gone = true;
    blink.classList.add('on'); clearCaption();
    setTimeout(() => { cleanup(); blink.classList.remove('on'); done && done(); }, 900);
  };
  rt.endSpeed = 4;
  rt.endTick = (dt) => {
    t += dt; pt += dt;
    rt.endSpeed = 4 + 34 * Math.min(1, t / 34);   // the world outside runs on: days and nights in seconds
    if ((skyT -= dt) <= 0) { skyT = 5; skyI = (skyI + 1) % SKIES.length; if (G.weather) G.weather.force = { ...SKIES[skyI] }; }
    if ((boatT -= dt) <= 0) { boatT = Math.max(1.6, 4.2 - t * 0.06); spawnBoat(); }
    boats = boats.filter((s) => (G.traffic && G.traffic.ships.includes(s) && Math.hypot(s.x - root.position.x, s.z - root.position.z) < 330) || (dropBoat(s), false));
    // the candles: lit, burning down, let go at the end
    for (const c of candles) {
      const f = 0.84 + Math.sin(t * 9 + c.seed) * 0.1 + Math.sin(t * 23 + c.seed * 2) * 0.06, lit = c.h > 0.04 ? 1 : 0;
      c.stick.scale.y = Math.max(0.02, c.h); c.flame.position.y = 0.3 * c.h + 0.08; c.flame.scale.set(1, 0.9 + Math.sin(t * 14 + c.seed) * 0.22, 1); c.flame.visible = c.pool.visible = !!lit && bl < 0.5;
      c.pool.scale.setScalar(0.95 * f + 0.1); if (phase !== 'end') c.h = Math.max(0.06, c.h - dt * 0.012 * (1 + cycle * 0.5));
    }
    bl = Math.max(0, bl - dt * 4);
    // the visit: sits, throws, is written down, goes
    if (phase === 'in' && pt > 2.0) { phase = 'sit'; pt = 0; }
    if (phase === 'sit' && pt > 1.3) { phase = 'throw'; pt = 0; startThrow(); }
    if (thrown) {
      const a = thrown; a.t += dt; const k = Math.min(1, a.t / a.dur), e = 1 - Math.pow(1 - k, 2);
      die.position.lerpVectors(a.from, a.to, e); die.position.y = a.to.y + Math.abs(Math.sin(k * 9)) * 0.26 * (1 - k) * (1 - k);
      if (k < 0.82) die.quaternion.premultiply(new THREE.Quaternion().setFromAxisAngle(a.spin, (1 - k) * 14 * dt)); else die.quaternion.slerp(faceQ(a.n), 0.2);
      if (k >= 1) { thrown = null; phase = 'write'; pt = 0; writing = 1; }
    }
    if (phase === 'write') {   // your hand writes it down; you did not move it
      const s = Math.sin(pt * 9), k = Math.min(1, pt / 0.6);
      handR.position.set(armHome.x + (-0.55 - armHome.x) * k + s * 0.03 * k, armHome.y, armHome.z + (0.74 - armHome.z) * k); handR.rotation.y = 0.2 - 0.5 * k; handR.userData.pen.rotation.z = s * 0.2;
      if (writing && pt > 0.7) { writing = 0; writeRow(); }
      if (pt > cyc(cycle) - 1.6) { phase = 'hold'; pt = 0; }
    } else { handR.position.lerp(armHome, Math.min(1, dt * 4)); handR.rotation.y += (0.2 - handR.rotation.y) * Math.min(1, dt * 4); }
    if (phase === 'hold' && pt > 0.5) { if (cycle + 1 >= MAXV) { phase = 'end'; pt = 0; } else { phase = 'gone'; pt = 0; blinkTo(next); } }
    if (phase === 'end') {   // the last: the far chair is empty, the candles are let go one at a time, and then the room is dark
      if (seated && pt > 0.3) { seated.visible = false; seated = null; die.visible = true; }
      candles.forEach((c, i) => { if (pt > 1.2 + i * 1.4) c.h = 0; });
      if (pt > 6 && !ended) { ended = true; finish(); }
    }
    fadeIn = Math.max(0, fadeIn - dt * 0.6); blink.style.opacity = fadeIn > 0 ? String(Math.min(1, fadeIn)) : '';
    // the view: you sit; the mouse tugs it a hair and it is pulled back at once (no power)
    cam.p.set(mx * 0.05, 1.62 - my * 0.035 + Math.sin(t * 1.1) * 0.006, 2.2); cam.l.set(mx * 0.12, 1.0 - my * 0.05, -1.6);
    root.updateMatrixWorld(); R.copy(cam.p); root.localToWorld(R); const L = cam.l.clone(); root.localToWorld(L);
    rt.camOverride = { pos: [R.x, R.y, R.z], look: [L.x, L.y, L.z] };
  };
  rt.endTick(0); rt.seatDbg = { candles, root, camera: null };   // (a handle for the checks)
  setTimeout(showCap, 2200);
  function cleanup() {
    rt.endSpeed = 0; removeEventListener('mousemove', onMove);
    for (const s of boats) dropBoat(s); boats = [];
    scene.remove(root); root.traverse((m) => { if (m.geometry) m.geometry.dispose(); });
    for (const c of candles) { scene.remove(c.g); c.g.traverse((m) => { if (m.geometry) m.geometry.dispose(); }); }
    pageTex.dispose(); pageMat.dispose(); dieMat.dispose(); dg.g.dispose();
    if (G.weather) G.weather.force = null; ship.root.visible = wasVisible; releaseLive(0);
  }
  return { stop() { gone = true; cleanup(); blink.classList.remove('on'); } };
}
