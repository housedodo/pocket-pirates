import { isKnown } from './clues.js';
import * as THREE from 'three';
import { mulberry32 } from './util.js';
import { sfx } from './sfx.js';
import * as S from './tables/scene.js';   // the room is drawn like the tavern tables (owner, 2026-12-29)
import * as Rooms from './tables/rooms.js';
import { rt } from './core/runtime.js';

const REST = new THREE.Vector3(0, 0.56, 0.4), SIZE = 0.56;   // where the die lies

// The dark hut: an old woman who says nothing, a table, and one twenty-sided die.
// One throw per in-game day. 11+ wins a small prize, 10 is nothing, 9 or lower she writes something
// down and the world flickers into the dread. Every throw is remembered (state.hut) for the story.

const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];

/** 5x4 atlas of carved numbers on old, stained bone */
export function dieTexture(pal = ['#6e5a40', '#a8926a', '#cdb88e', '#e4d4ae'], ink = '#2a1608', one = '#5a0a2a') {
  const S = 32, cv = document.createElement('canvas'); cv.width = S * 5; cv.height = S * 4;
  const c = cv.getContext('2d'), r = mulberry32(2020);
  for (let y = 0; y < cv.height; y++) for (let x = 0; x < cv.width; x++) {
    const u = (x % S) / S, v = (y % S) / S, edge = Math.min(v - 0.06, (u - 0.5) * 1.8 + (0.98 - v) * 0.9, (0.5 - u) * 1.8 + (0.98 - v) * 0.9);
    const k = 2.6 + (r() - 0.5) * 0.9 - (edge < 0.08 ? 1.2 : 0) + BAYER[(y % 4) * 4 + (x % 4)] / 16 - 0.5;
    c.fillStyle = pal[Math.max(0, Math.min(3, Math.round(k)))]; c.fillRect(x, y, 1, 1);
  }
  for (let i = 0; i < 70; i++) { c.fillStyle = 'rgba(60,40,20,0.45)'; c.fillRect(r() * cv.width | 0, r() * cv.height | 0, 1 + (r() * 2 | 0), 1); } // grime
  c.font = '16px "DotGothic16", monospace'; c.textAlign = 'center'; c.textBaseline = 'middle';
  for (let n = 1; n <= 20; n++) {
    const cx = ((n - 1) % 5) * S + S / 2, cy = Math.floor((n - 1) / 5) * S + S * 0.58;
    c.fillStyle = 'rgba(255,240,210,0.35)'; c.fillText(String(n), cx + 1, cy + 1); // carved: light lip below
    c.fillStyle = n === 1 ? one : ink; c.fillText(String(n), cx, cy);
    if (n === 6 || n === 9) { c.fillStyle = '#2a1608'; c.fillRect(cx - 4, cy + 7, 8, 1); }
  }
  // a hard pixel look: remove the soft edges of the text
  const img = c.getImageData(0, 0, cv.width, cv.height), d = img.data;
  for (let i = 0; i < d.length; i += 4) for (let k = 0; k < 3; k++) d[i + k] = Math.round(d[i + k] / 40) * 40;
  c.putImageData(img, 0, 0);
  const tex = new THREE.CanvasTexture(cv);
  tex.magFilter = tex.minFilter = THREE.NearestFilter; tex.generateMipmaps = false;
  return tex;
}

export function dieGeometry() {
  const g = new THREE.IcosahedronGeometry(1, 0).toNonIndexed();
  const pos = g.attributes.position, uv = new Float32Array(pos.count * 2), normals = [], ups = [];
  // slightly uneven, worn: nudge each corner a little (same corner = same nudge)
  const r = mulberry32(7), bump = new Map();
  for (let i = 0; i < pos.count; i++) {
    const key = `${pos.getX(i).toFixed(3)},${pos.getY(i).toFixed(3)},${pos.getZ(i).toFixed(3)}`;
    if (!bump.has(key)) bump.set(key, 0.93 + r() * 0.1);
    const k = bump.get(key); pos.setXYZ(i, pos.getX(i) * k, pos.getY(i) * k, pos.getZ(i) * k);
  }
  for (let f = 0; f < 20; f++) {
    const col = f % 5, row = Math.floor(f / 5), u0 = col / 5, v1 = 1 - row / 4, du = 1 / 5, dv = 1 / 4;
    // vertex 0,1 along the bottom of the cell, vertex 2 at the top: the number stands upright toward vertex 2
    const tri = [[u0 + du * 0.06, v1 - dv * 0.96], [u0 + du * 0.94, v1 - dv * 0.96], [u0 + du * 0.5, v1 - dv * 0.06]];
    tri.forEach(([a, b], k) => { uv[(f * 3 + k) * 2] = a; uv[(f * 3 + k) * 2 + 1] = b; });
    const p = [0, 1, 2].map((k) => new THREE.Vector3(pos.getX(f * 3 + k), pos.getY(f * 3 + k), pos.getZ(f * 3 + k)));
    const n = new THREE.Vector3().subVectors(p[1], p[0]).cross(new THREE.Vector3().subVectors(p[2], p[0])).normalize();
    const cen = p[0].clone().add(p[1]).add(p[2]).multiplyScalar(1 / 3);
    normals.push(n); ups.push(p[2].clone().sub(cen).normalize());
  }
  g.setAttribute('uv', new THREE.BufferAttribute(uv, 2));
  g.computeVertexNormals();
  return { g, normals, ups };
}

const WIN_LINES = ['She pushes something across the table without looking at it.', 'A dry little laugh. She pays.', 'She nods once, as if this was always going to happen.'];
const LOSE_LINES = ['She writes something down. She does not say anything.', 'She does not say anything. Somewhere under the floor, something turns over.', 'She does not look up. The candle leans toward you.', 'She says nothing. You are sure she said your name.'];
const TRINKETS = ['a tooth with a tiny ship carved into it', 'a fishbone needle', 'a jar of very old sand', 'a black pearl that is warm', 'a knot of hair tied in a sailor\'s hitch'];

export class Hut {
  /** d: { state, toast, onFail(roll), onWin(prize), onClose, isDay } */
  constructor(d) {
    this.d = d;
    this.el = document.getElementById('hutmodal');
    this.cv = document.getElementById('dieCv'); this.cx = this.cv.getContext('2d');
    this.txt = document.getElementById('hutTxt');
    this.btn = document.getElementById('hutRoll');
    this.btn.addEventListener('click', () => this.roll());
    // "Set the die down": once the Throwers' Wreck has been read, one throw can be declined (it costs the day, and the book gets no line)
    this.setBtn = document.createElement('button'); this.setBtn.id = 'hutSet'; this.setBtn.textContent = 'Set the die down'; this.setBtn.style.display = 'none';
    this.btn.after(this.setBtn);
    this.setBtn.addEventListener('click', () => this.setDown());
    document.getElementById('hutLeave').addEventListener('click', () => d.onClose());
    this.room = null; this.die = null;
    this.t = 0; this.anim = null;
  }
  get state() { const s = this.d.state; return s.hut || (s.hut = { rolls: [], wins: 0, fails: 0, lastDay: -1, visits: 0 }); }

  /** the hut as it is today (a candle for every line in her book) */
  build() {
    if (this.room) S.dropRoom(this.room);
    const { g, normals, ups } = dieGeometry();
    this.normals = normals; this.ups = ups;
    const map = dieTexture(); map.colorSpace = THREE.SRGBColorSpace;
    this.die = new THREE.Mesh(g, S.lit(() => new THREE.MeshPhongMaterial({ map, emissiveMap: map, emissive: 0x2c2218, shininess: 30, flatShading: true })));
    this.die.scale.setScalar(SIZE); this.die.position.copy(REST);
    this.room = S.buildRoom(Rooms.hutRoom(this.state.fails, this.die), rt.dread || 0);
    this.camera = this.room.parts.camera; this.room.camera = this.camera;
    this.home = this.camera.position.clone();
  }
  /** rotation that shows face n (1-20) to the eye, number upright */
  faceQuat(n) {
    const f = n - 1, q = new THREE.Quaternion().setFromUnitVectors(this.normals[f], new THREE.Vector3(0, 0, 1));
    const up = this.ups[f].clone().applyQuaternion(q), ang = Math.atan2(up.x, up.y);
    const eye = new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().lookAt(this.home, REST, new THREE.Vector3(0, 1, 0)));
    return eye.multiply(new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 0, 1), ang)).multiply(q);
  }

  open() {
    const h = this.state; h.visits++;
    const used = h.lastDay === this.d.state.dayN;
    this.anim = null; this.build();
    this.die.quaternion.copy(this.faceQuat(20));
    this.die.visible = !used;   // "the die is gone from the table"
    this.txt.textContent = h.visits === 1
      ? 'A table too big for the hut, one candle, and a chair on the far side, deep in the dark. Something there breathes, slow and patient. A yellowed twenty-sided die waits on the wood.'
      : used ? 'The die is gone from the table. She is writing. Come back tomorrow.' : `The die is already on the table, waiting for you.${this.candles()}`;
    this.btn.disabled = used;
    const st = this.d.state.story;
    this.setBtn.style.display = isKnown(this.d.state, 'setdown') && h.rolls.length > 0 && !st.setdownUsed && !used ? '' : 'none';
    this.result = null;
  }
  setDown() {
    const h = this.state, st = this.d.state.story;
    if (this.anim || h.lastDay === this.d.state.dayN || st.setdownUsed) return;
    h.lastDay = this.d.state.dayN; st.setdownUsed = true; st.kept = true;   // a day goes by; nothing is written
    this.btn.disabled = true; this.setBtn.style.display = 'none';
    this.txt.textContent = 'You set the die down, and leave your hand on it a while. The chair does not move. Nothing is written.';
  }

  /** one more candle for every entry in her book; never more than that is said */
  candles() {
    const c = 1 + this.state.fails;
    return c < 2 ? '' : c > 6 ? ' There are more candles than you can count. The book is open near the end.' : ` There are ${['', '', 'two', 'three', 'four', 'five', 'six'][c]} candles now.`;
  }
  roll() {
    const h = this.state;
    if (this.anim || h.lastDay === this.d.state.dayN) return;
    h.lastDay = this.d.state.dayN;
    const fate = this.d.state.story && this.d.state.story.fate;   // a bottle may already have said what the first throw will be
    const n = !h.rolls.length && fate ? fate : 1 + Math.floor(Math.random() * 20);
    this.anim = { t: 0, n, spin: new THREE.Vector3(Math.random() - 0.5, Math.random() - 0.5, Math.random() - 0.5).normalize(), speed: 18, from: null };
    this.btn.disabled = true; this.camera.position.copy(this.home); this.die.visible = true;
    this.txt.textContent = 'The die clatters across the table...';
    sfx.play('roll_d20', { rate: 0.8 });
  }

  update(dt) {
    if (!this.room) return;
    this.t += dt;
    const a = this.anim, D = this.die;
    this.room.parts.flames.forEach((l, i) => { if (l.userData.base == null) l.userData.base = l.intensity; l.intensity = l.userData.base * (0.93 + 0.07 * Math.sin(this.t * (7 + i * 1.7)) * Math.sin(this.t * 3.1 + i)); });
    if (a) {
      a.t += dt;
      if (a.t < 1.4) { // thrown across the table, tumbling, slowing down
        const k = a.t / 1.4, left = 1 - k;
        a.speed *= Math.pow(0.35, dt);
        D.quaternion.premultiply(new THREE.Quaternion().setFromAxisAngle(a.spin, a.speed * dt));
        D.position.set(REST.x - 2.6 * left * left + Math.sin(a.t * 5) * 0.2 * left, REST.y + Math.abs(Math.sin(a.t * 9)) * 1.1 * left, REST.z + 0.7 * left);
      } else {
        if (!a.from) a.from = D.quaternion.clone();
        const k = Math.min(1, (a.t - 1.4) / 0.45), e = 1 - Math.pow(1 - k, 3);
        D.quaternion.slerpQuaternions(a.from, this.faceQuat(a.n), e);
        D.position.copy(REST);
        this.camera.position.copy(this.home).lerp(REST, 0.28 * e);   // lean in on the face that came up
        if (k >= 1) { this.anim = null; this.settle(a.n); }
      }
    }
    S.draw(this.room, 0, (rt.dread || 0) > 0.55);
    this.cx.drawImage(S.canvas(), 0, 0);
  }

  settle(n) {
    const h = this.state, rnd = (arr) => arr[Math.floor(Math.random() * arr.length)];
    h.rolls.push({ n, day: this.d.state.dayN });
    if (n > 10) {
      h.wins++;
      const gold = 10 + n * 2 + (n === 20 ? 40 : 0), trinket = n >= 17 ? rnd(TRINKETS) : null;
      this.d.state.gold += gold;
      if (trinket) this.d.state.loot.push({ name: `From the dark hut: ${trinket}`, value: 0, dark: true });
      this.txt.textContent = `${n}. ${rnd(WIN_LINES)} (+${gold} gold${trinket ? `, and ${trinket}` : ''})`;
      this.d.onWin(n);
    } else if (n === 10) {
      this.txt.textContent = '10. She almost smiles. Nothing happens. That is somehow worse.';
    } else {
      h.fails++;
      this.txt.textContent = `${n}. ${rnd(LOSE_LINES)}`;
      this.d.onFail(n);
    }
  }
}
