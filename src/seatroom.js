// Your Seat, live (owner, 2026-12-20: "2 for when I sit down and take over; the world goes on without the player, a little ominous
// but ignorant of the player's actions, he has no power" + 7, the chair you can only sit in).
// A small room of its own on its own low-resolution canvas (like the dice, dice3d.js): you sit in the near chair, your hands on the table,
// and the far chair is taken by one visitor after another. The lights blink, the window turns through its day, the candles burn down
// and are replaced, somebody else's hand throws the die, and your own hand writes it down. Nothing you do changes any of it: the
// mouse only tugs the view a hair and it is pulled back. No new words: the lines are the ones the ending already had (table.js).
// Pixel-crisp: 400 x 225, shown pixelated; flat shading; no image files (RULES 24).
import * as THREE from 'three';
import { dieGeometry, dieTexture } from './hut.js';
import { mulberry32 } from './util.js';

const W = 400, H = 225;
const WORN = ['#3e2e1e', '#6a5438', '#97805a', '#c2aa80'];
const SKY = [[0.0, '#0a0a1e'], [0.2, '#3a2a40'], [0.35, '#c8946a'], [0.5, '#7aa0b8'], [0.7, '#9ab0b8'], [0.82, '#d08050'], [0.92, '#2a1a38'], [1.0, '#0a0a1e']];   // the window through a day
const skyAt = (t) => {
  t = ((t % 1) + 1) % 1; let a = SKY[0], b = SKY[1];
  for (let i = 0; i < SKY.length - 1; i++) if (t >= SKY[i][0] && t <= SKY[i + 1][0]) { a = SKY[i]; b = SKY[i + 1]; break; }
  return new THREE.Color(a[1]).lerp(new THREE.Color(b[1]), (t - a[0]) / Math.max(1e-6, b[0] - a[0]));
};
const lam = (c, o = {}) => new THREE.MeshLambertMaterial({ color: c, flatShading: true, ...o });
const box = (w, h, d, x, y, z, mat) => { const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat); m.position.set(x, y, z); return m; };

/** the visitors: dark shapes, never a face; what differs is the outline (a hat, a hood, a height, a bundle) */
const VISITORS = [
  { body: '#1e2a22', head: 0.34, hat: 'tri', w: 0.62 }, { body: '#2a1e1e', head: 0.32, hat: 'none', w: 0.56 },
  { body: '#1a1e30', head: 0.36, hat: 'tall', w: 0.7 }, { body: '#221a2a', head: 0.34, hat: 'hood', w: 0.6 },
  { body: '#2a2418', head: 0.3, hat: 'cap', w: 0.5, short: true }, { body: '#161a1a', head: 0.38, hat: 'tri', w: 0.8 },
  { body: '#2a1a14', head: 0.34, hat: 'none', w: 0.58, bundle: true }, { body: '#1a2230', head: 0.34, hat: 'cap', w: 0.64 },
];
function visitorMesh(v) {
  const g = new THREE.Group(), m = lam(v.body), dark = lam('#06050a'), k = v.short ? 0.8 : 1;
  const top = 0.6 + 0.8 * k;                                                                  // the shoulders: from the seat (0.6) up
  g.add(box(v.w, 0.8 * k, 0.42, 0, 0.6 + 0.4 * k, 0, m));                                      // the body
  g.add(box(0.16, 0.12, 0.2, 0, top + 0.05, 0.02, m));                                         // the neck
  const hc = top + 0.1 + v.head / 2, hy = top + 0.1 + v.head;                                  // the head (no face), and where a hat sits
  g.add(box(v.head, v.head, v.head, 0, hc, 0.02, dark));
  if (v.hat === 'tri') g.add(box(v.head + 0.3, 0.06, v.head + 0.3, 0, hy, 0.02, m), box(v.head + 0.04, 0.14, v.head + 0.04, 0, hy + 0.1, 0.02, m));
  if (v.hat === 'tall') g.add(box(v.head + 0.12, 0.04, v.head + 0.12, 0, hy, 0.02, m), box(v.head, 0.34, v.head, 0, hy + 0.19, 0.02, m));
  if (v.hat === 'hood') g.add(box(v.head + 0.12, v.head + 0.14, v.head + 0.12, 0, hc + 0.02, 0.0, m));
  if (v.hat === 'cap') g.add(box(v.head + 0.04, 0.1, v.head + 0.04, 0, hy + 0.02, 0.02, m));
  if (v.bundle) g.add(box(0.34, 0.3, 0.3, 0.1, 1.0, 0.45, lam('#3a2c1c')));                    // something held in the lap
  return g;
}

export function runSeatRoom({ lines = [], done, reduced = false }) {
  const cv = document.createElement('canvas'); cv.id = 'seatRoom';
  cv.style.cssText = 'position:fixed;inset:0;width:100vw;height:100vh;object-fit:cover;image-rendering:pixelated;z-index:var(--z-ending);background:#05040a;opacity:0;transition:opacity 1.6s steps(8);cursor:default';
  document.body.appendChild(cv);
  const cap = document.createElement('div'); cap.id = 'seatCap'; cv.after(cap);
  const r = new THREE.WebGLRenderer({ canvas: cv, antialias: false }); r.setPixelRatio(1); r.setSize(W, H, false);
  const scene = new THREE.Scene(); scene.background = new THREE.Color('#05040a'); scene.fog = new THREE.Fog('#05040a', 4, 12);
  const cam = new THREE.PerspectiveCamera(56, W / H, 0.05, 30);
  const base = { pos: new THREE.Vector3(0, 1.55, 2.05), look: new THREE.Vector3(0, 1.02, -1.3) };
  scene.add(new THREE.AmbientLight(0x2a2038, 2.2));

  // the room: walls that only the candles and the window reach
  const room = new THREE.Mesh(new THREE.BoxGeometry(8, 4.4, 9), lam('#1c1424', { side: THREE.BackSide })); room.position.set(0, 2.2, -0.5); scene.add(room);
  const floor = box(8, 0.1, 9, 0, -0.05, -0.5, lam('#2a1c14')); scene.add(floor);
  // the window on the far wall: the sky, and a strip of sea
  const sky = new THREE.Mesh(new THREE.PlaneGeometry(2.6, 1.6), new THREE.MeshBasicMaterial({ color: '#0a0a1e', fog: false })); sky.position.set(0, 2.3, -4.95); scene.add(sky);
  const sea = new THREE.Mesh(new THREE.PlaneGeometry(2.6, 0.55), new THREE.MeshBasicMaterial({ color: '#10182a', fog: false })); sea.position.set(0, 1.78, -4.94); scene.add(sea);
  for (const [w, h, x, y] of [[2.9, 0.15, 0, 3.17], [2.9, 0.15, 0, 1.43], [0.15, 1.9, -1.4, 2.3], [0.15, 1.9, 1.4, 2.3], [0.08, 1.6, 0, 2.3], [2.6, 0.06, 0, 2.3]]) scene.add(box(w, h, 0.12, x, y, -4.9, lam('#2a1c10')));
  const moon = new THREE.PointLight(0x8aa0d0, 0.0, 9, 1.6); moon.position.set(0, 2.4, -4.4); scene.add(moon);

  // the table, the chairs
  const wood = lam('#4a3220'), cloth = lam('#d8d0bc');
  scene.add(box(3.4, 0.12, 1.6, 0, 1.0, 0, cloth));
  for (const [x, z] of [[-1.5, -0.6], [1.5, -0.6], [-1.5, 0.6], [1.5, 0.6]]) scene.add(box(0.14, 1.0, 0.14, x, 0.5, z, wood));
  const farChair = new THREE.Group(); farChair.position.set(0, 0, -1.55);
  farChair.add(box(0.7, 0.08, 0.7, 0, 0.55, 0, wood), box(0.7, 1.0, 0.08, 0, 1.05, -0.35, wood), box(0.08, 0.55, 0.08, -0.3, 0.27, 0.3, wood), box(0.08, 0.55, 0.08, 0.3, 0.27, 0.3, wood)); scene.add(farChair);
  scene.add(box(0.7, 1.0, 0.08, 0, 1.05, 2.45, wood), box(0.7, 0.08, 0.7, 0, 0.55, 2.8, wood));   // your own chair's back, behind you
  // the book, and the page that fills
  const pageCv = document.createElement('canvas'); pageCv.width = 64; pageCv.height = 40; const pc = pageCv.getContext('2d'); pc.fillStyle = '#e4d6b4'; pc.fillRect(0, 0, 64, 40);
  const pageTex = new THREE.CanvasTexture(pageCv); pageTex.magFilter = pageTex.minFilter = THREE.NearestFilter; pageTex.generateMipmaps = false;
  const book = new THREE.Mesh(new THREE.BoxGeometry(0.9, 0.05, 0.6), [lam('#3a2418'), lam('#3a2418'), new THREE.MeshLambertMaterial({ map: pageTex, flatShading: true }), lam('#3a2418'), lam('#3a2418'), lam('#3a2418')]);
  book.position.set(-0.55, 1.085, 0.35); book.rotation.y = 0.12; scene.add(book);
  let rows = 0; const rng = mulberry32(2020);
  const writeRow = () => { const y = 3 + (rows++ % 12) * 3; pc.fillStyle = '#2a1608'; let x = 4; while (x < 58) { const l = 2 + rng() * 6; pc.fillRect(x, y, l, 1); x += l + 2; } pageTex.needsUpdate = true; if (rows % 12 === 0) { pc.fillStyle = '#e4d6b4'; pc.fillRect(0, 0, 64, 40); pageTex.needsUpdate = true; } };
  // candles: three, shortening; each with a flame that flickers, and a light
  const candles = [];
  for (const [x, z] of [[-1.2, -0.45], [0.2, -0.62], [1.25, -0.3]]) {
    const stick = box(0.12, 0.3, 0.12, x, 1.21, z, lam('#e8e0c4')), flame = box(0.07, 0.14, 0.07, x, 1.44, z, new THREE.MeshBasicMaterial({ color: '#ffe08a', fog: false }));
    const light = new THREE.PointLight(0xffa850, 3.2, 7, 1.7); light.position.set(x, 1.6, z); scene.add(stick, flame, light);
    candles.push({ stick, flame, light, h: 1, x, z, seed: rng() * 9 });
  }
  // the die: the same worn one; thrown by the far chair's hand, settling on a face
  const dg = dieGeometry(), die = new THREE.Mesh(dg.g, new THREE.MeshLambertMaterial({ map: dieTexture(WORN, '#140a04', '#7a0a2a'), flatShading: true }));
  die.scale.setScalar(0.17); die.position.set(0.25, 1.15, -0.35); scene.add(die);
  const faceQ = (n) => { const f = n - 1, q = new THREE.Quaternion().setFromUnitVectors(dg.normals[f], new THREE.Vector3(0, 1, 0)); const up = dg.ups[f].clone().applyQuaternion(q); return new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 1, 0), Math.atan2(up.x, -up.z)).multiply(q); };
  // your hands: two dark sleeves resting on the table's near edge; the right one holds the pen and writes without you
  const sleeve = lam('#1a1622'), skin = lam('#6a5446'), pen = box(0.018, 0.018, 0.22, 0, 0, 0, lam('#e8e0c8'));
  const mkArm = (x, ry) => { const g = new THREE.Group(); g.add(box(0.11, 0.08, 0.4, 0, 0, 0.16, sleeve), box(0.1, 0.05, 0.14, 0, -0.01, -0.12, skin)); g.position.set(x, 1.09, 0.9); g.rotation.y = ry; return g; };
  const handL = mkArm(-0.95, -0.25), handR = mkArm(0.15, 0.2); handR.add(pen); pen.position.set(0, 0.0, -0.3); pen.rotation.x = -0.3; scene.add(handL, handR);
  const armHome = handR.position.clone();

  // ---- the show
  let visitor = null, vi = 0, dayT = 0.9, t = 0, phase = 'in', pt = 0, cycle = 0, thrown = null, mx = 0, my = 0, gone = false, blink = 0;
  const cyc = (i) => Math.max(2.4, 7.6 - i * 1.15);   // the visits come faster: the world does not wait
  const MAXV = 6;
  const seat = () => { if (visitor) farChair.remove(visitor); visitor = visitorMesh(VISITORS[vi++ % VISITORS.length]); visitor.position.set(0, 0, 0.05); farChair.add(visitor); };
  const refill = () => { for (const c of candles) c.h = 0.55 + rng() * 0.45; };
  seat(); refill(); writeRow();
  const blinkTo = (fn) => { blink = 1; setTimeout(() => { if (!gone) fn(); }, reduced ? 0 : 260); };
  const startThrow = () => {
    const n = 1 + Math.floor(rng() * 20), qa = new THREE.Quaternion().setFromEuler(new THREE.Euler(rng() * 6, rng() * 6, rng() * 6));
    thrown = { t: 0, n, from: new THREE.Vector3(0.1, 1.4, -0.7), to: new THREE.Vector3(-0.15 + (rng() - 0.5) * 0.7, 1.095, 0.0 + (rng() - 0.5) * 0.4), spin: new THREE.Vector3(rng() - 0.5, rng() - 0.5, rng() - 0.5).normalize(), qa, dur: 1.5 };
    die.visible = true;
  };
  die.visible = false;
  let writing = 0;
  const next = () => {   // the world turns on: the window moves, the candles are renewed, the next one sits down
    cycle++; dayT += 0.19 + cycle * 0.03; seat(); refill(); die.visible = false; thrown = null; phase = 'sit'; pt = 0; writing = 0;
  };
  const finish = () => {
    if (gone) return; gone = true; cv.style.opacity = '0';
    setTimeout(() => { cleanup(); done && done(); }, reduced ? 50 : 1600);
  };

  // captions: the ending's own lines, one every few seconds
  let ci = 0; const showCap = () => {
    if (gone) return;
    if (ci >= lines.length) return;
    cap.textContent = lines[ci++]; cap.classList.add('on'); setTimeout(() => { cap.classList.remove('on'); setTimeout(showCap, 900); }, 3700);
  };

  // the view: the mouse tugs it a hair and it is pulled back at once (no power)
  const onMove = (e) => { mx = (e.clientX / innerWidth - 0.5) * 2; my = (e.clientY / innerHeight - 0.5) * 2; };
  const swallow = (e) => { e.stopImmediatePropagation(); e.preventDefault(); };
  addEventListener('mousemove', onMove);
  addEventListener('keydown', swallow, true); addEventListener('keyup', swallow, true);
  const eat = (e) => { e.stopPropagation(); };
  cv.addEventListener('mousedown', eat); cv.addEventListener('click', eat);

  let last = performance.now(), raf = 0, ended = false;
  const tick = (ts) => {
    raf = requestAnimationFrame(tick);
    const dt = Math.min(0.05, (ts - last) / 1000); last = ts; t += dt; pt += dt;
    // the window's day
    dayT += dt * (0.012 + cycle * 0.006);
    const sc = skyAt(dayT), night = sc.r + sc.g + sc.b < 0.55;
    sky.material.color.copy(sc); sea.material.color.copy(sc).multiplyScalar(0.45).lerp(new THREE.Color('#0a1830'), 0.4);
    moon.intensity = night ? 0.8 : 0.35 + (sc.r + sc.g + sc.b) * 0.8; moon.color.copy(sc).lerp(new THREE.Color('#ffffff'), 0.3);
    // the blink: the lights go out for a breath, and the next one is there
    blink = Math.max(0, blink - dt * 4.2);
    const lit = 1 - Math.min(1, blink * 1.6);
    for (const c of candles) {
      const f = 0.82 + Math.sin(t * 9 + c.seed) * 0.1 + Math.sin(t * 23 + c.seed * 2) * 0.06;
      c.light.intensity = 3.2 * f * lit * (c.h > 0.02 ? 1 : 0); c.stick.scale.y = Math.max(0.01, c.h); c.stick.position.y = 1.06 + 0.15 * c.h;
      c.flame.position.y = 1.06 + 0.3 * c.h + 0.07; c.flame.visible = c.h > 0.02 && lit > 0.3; c.flame.scale.y = 0.9 + Math.sin(t * 14 + c.seed) * 0.2;
      if (phase !== 'end') c.h = Math.max(0.05, c.h - dt * 0.012 * (1 + cycle * 0.5));
    }
    // the visit: sits, throws, is written down, goes
    if (phase === 'in' && pt > 1.4) { phase = 'sit'; pt = 0; }
    if (phase === 'sit' && pt > 1.3) { phase = 'throw'; pt = 0; startThrow(); }
    if (thrown) {
      const a = thrown; a.t += dt; const k = Math.min(1, a.t / a.dur), e = 1 - Math.pow(1 - k, 2);
      die.position.lerpVectors(a.from, a.to, e); die.position.y = a.to.y + Math.abs(Math.sin(k * 9)) * 0.28 * (1 - k) * (1 - k);
      if (k < 0.82) die.quaternion.premultiply(new THREE.Quaternion().setFromAxisAngle(a.spin, (1 - k) * 14 * dt)); else die.quaternion.slerp(faceQ(a.n), 0.2);
      if (k >= 1) { thrown = null; phase = 'write'; pt = 0; writing = 1; }
    }
    if (phase === 'write') {   // your hand writes it down; you did not move it
      const s = Math.sin(pt * 9); const k = Math.min(1, pt / 0.6); handR.position.set(armHome.x + (-0.55 - armHome.x) * k + s * 0.03 * k, 1.09, armHome.z + (0.72 - armHome.z) * k); handR.rotation.y = 0.2 - 0.5 * k; pen.rotation.z = s * 0.2;
      if (writing && pt > 0.7) { writing = 0; writeRow(); }
      if (pt > cyc(cycle) - 1.6) { phase = 'hold'; pt = 0; }
    } else { handR.position.lerp(armHome, Math.min(1, dt * 4)); handR.rotation.y += (0.2 - handR.rotation.y) * Math.min(1, dt * 4); }
    if (phase === 'hold' && pt > 0.5) { phase = 'gone'; pt = 0; if (cycle + 1 >= MAXV) { phase = 'end'; pt = 0; } else blinkTo(next); }
    if (phase === 'end') {   // the last: the candles are let go one at a time, the far chair is empty, the window dims
      if (visitor && pt > 0.3) { farChair.remove(visitor); visitor = null; die.visible = true; }
      candles.forEach((c, i) => { if (pt > 1.2 + i * 1.4) c.h = 0; });
      if (pt > 5.8 && !ended) { ended = true; finish(); }
    }
    // the view: pulled back toward the sitting place, and a little weight for the breath
    cam.position.set(base.pos.x + mx * 0.05, base.pos.y - my * 0.035 + Math.sin(t * 1.1) * 0.006, base.pos.z);
    cam.lookAt(base.look.x + mx * 0.12, base.look.y - my * 0.05, base.look.z); r.render(scene, cam);
  };
  raf = requestAnimationFrame(tick);
  requestAnimationFrame(() => { cv.style.opacity = '1'; });
  setTimeout(showCap, 1800);
  function cleanup() {
    cancelAnimationFrame(raf); removeEventListener('mousemove', onMove); removeEventListener('keydown', swallow, true); removeEventListener('keyup', swallow, true);
    r.dispose(); cv.remove(); cap.remove();
  }
  return { stop() { gone = true; cleanup(); } };
}
