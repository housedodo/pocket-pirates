// Three more rooms in the tables' style (owner, 2026-12-29: "redesign the tavern dice, shipwright's bench and hut die"): the dice of
// Tama's water and the Drowned, the table in the dark hut, and the shipwright's bench. The kit, eye and ink are scene.js; how each is
// played stays where it was (tables.js, hut.js, ui/bench.js).
import { THREE, tex, M, METAL, GLOW, mesh, box, cyl, lathe, group, textured, halo, room, seaWindow, bottle, flame, lamp, keyLight, fill, rim, planks, stonework, cloth, pipFace, stack, reseed, DIE } from './scene.js';

// ---------------------------------------------------------------- the dice of Home and the Drowned: one die, two pegs, first to thirty
export const PEG_X = (n) => -2.55 + Math.min(30, n) * 0.17;
export const PEG_Z = { them: -1.05, you: 1.15 };
export function pigRoom(drowned) {
  return () => {
    reseed(67);
    room(drowned
      ? { top: planks('#4a5450', 6), frame: planks('#2a3430', 2), wall: stonework('#3a4a52'), floor: stonework('#1c2830') }
      : { top: planks('#8a5426', 7), frame: planks('#5a3418', 2), wall: planks('#a0743c', 8), floor: planks('#6a4020', 8) });
    box(0, 0, 0.05, 6.4, 0.02, 1.35, textured(cloth(drowned ? '#1c2e3a' : '#7a2c24')));
    // the two tracks: a hole for every point
    const track = textured(planks(drowned ? '#38443e' : '#b88848', 2)), hole = M('#1a0e06'), brass = METAL(drowned ? '#8a9a90' : '#c9a85c');
    for (const z of [PEG_Z.them, PEG_Z.you]) {
      box(0, 0, z, 5.6, 0.09, 0.42, track);
      for (let n = 0; n <= 30; n++) cyl(PEG_X(n), 0.085, z, 0.04, 0.04, 0.012, 6, n % 5 === 0 ? brass : hole);
    }
    const peg = (z, col) => { const g = group(PEG_X(0), 0.09, z); cyl(0, 0, 0, 0.07, 0.06, 0.24, 7, M(col), { to: g }); mesh(new THREE.IcosahedronGeometry(0.095, 0), M(col, { shininess: 50 }), 0, 0.3, 0, { to: g }); return g; };
    const you = peg(PEG_Z.you, '#e8b830'), them = peg(PEG_Z.them, '#c8402a'), ghost = peg(PEG_Z.you, '#f4ead0');
    ghost.scale.setScalar(0.7); ghost.visible = false;
    const die = mesh(new THREE.BoxGeometry(0.62, 0.62, 0.62), [1, 2, 3, 4, 5, 6].map((n) => textured(pipFace(n))), 0.4, 0.33, 0.05);
    die.rotation.y = 0.5;
    const pot = group(-3.3, 0.02, 0.1);
    for (const [x, z, n] of [[3.25, 0.9, 4], [3.55, 0.6, 2]]) stack(x, 0, z, n, '#e8b830', 0.15);
    lathe(3.35, 0, -0.55, [[0, 0], [0.24, 0], [0.28, 0.42], [0.24, 0.42], [0.2, 0.08], [0, 0.08]], 8, METAL('#8a8a80'));
    const lx = -3.0, lz = -1.55, iron = M('#2a2622'), glow = drowned ? '#a8ffd8' : '#ffd27a';
    box(lx, 0, lz, 0.55, 0.1, 0.55, iron); flame(lx, 0.2, lz, glow, 1.4);
    for (const sx of [-1, 1]) for (const sz of [-1, 1]) box(lx + sx * 0.21, 0.08, lz + sz * 0.21, 0.05, 0.62, 0.05, iron, { cast: false });
    cyl(lx, 0.68, lz, 0.33, 0.07, 0.26, 6, iron, { cast: false });
    bottle(2.7, 0, -1.65, drowned ? '#1f4a58' : '#1f6a48', 1.15); bottle(3.15, 0, -1.45, '#7a2038', 0.9);
    if (drowned) {
      for (let i = 0; i < 9; i++) mesh(new THREE.IcosahedronGeometry(0.1 + (i % 3) * 0.05, 0), M('#3a6a58'), -3.6 + i * 0.12, 0.05, 1.55 + (i % 4) * 0.09);
      seaWindow(1.5, 1.15, '#4a5a58', ['#0a1018', '#14222c', '#24404a'], ['#081418', '#1c4a4a', '#4a8a80'], '#b8e8d0');
      fill('#6a90b0', '#081410', 0.65); keyLight('#d0e8ff', 22, -1.2, 4.6, 2.0); lamp('#70ffb0', 6, lx, 1.0, lz + 0.5); rim('#5070c0', 1.0, 4, 2, -2);
    } else {
      seaWindow(1.5, 1.15, '#f4ead0', ['#3a6aa0', '#6aa8d0', '#ffd8a0'], ['#1b86c6', '#4fe0d0', '#ecd69c'], '#fff0c0');
      fill('#ffe0b0', '#3a2010', 0.9); keyLight('#fff0c8', 28, -1.4, 4.6, 2.2); lamp('#ffb050', 8, lx, 1.0, lz + 0.5); rim('#60a0ff', 0.8, 4, 3, -3);
    }
    return { die, you, them, ghost, pot };
  };
}

// ---------------------------------------------------------------- the dark hut: a table too big for it, a chair in the dark, one die
/** fails: a candle more for every entry in her book. Nothing sits in the chair that can be seen */
export function hutRoom(fails, dieMesh) {
  return () => {
    reseed(83);
    room({ top: planks('#2c1a12', 11), frame: planks('#160c08', 2), wall: planks('#17101a', 9), floor: planks('#0c0806', 8), w: 9.6, d: 5.6 });
    const wax = M('#d8ceb0', { emissive: 0x3a2c14 }), dish = METAL('#6a5a30');
    const spots = [[-2.2, -0.7, 0.62], [2.55, -1.55, 0.4], [-3.4, 0.9, 0.34], [3.3, 0.5, 0.52], [-1.3, -2.2, 0.3], [1.2, -2.3, 0.46], [-3.9, -1.5, 0.55], [4.0, -0.6, 0.3], [-2.9, -2.1, 0.42], [2.0, 1.7, 0.26], [-1.9, 1.85, 0.22], [3.7, 1.6, 0.36]];
    const n = fails >= 6 ? spots.length : 1 + fails, flames = [];
    for (let i = 0; i < n; i++) {
      const [x, z, h] = spots[i];
      cyl(x, 0, z, 0.22, 0.2, 0.04, 8, dish); cyl(x, 0.04, z, 0.085, 0.08, h, 7, wax, { cast: false }); flame(x, h + 0.09, z, '#ffc060', 1.05);
      mesh(new THREE.IcosahedronGeometry(0.05, 0), wax, x + 0.09, h * 0.6, z + 0.03, { cast: false }).scale.y = 2.2;
      if (i < 3) flames.push(lamp('#ffa040', i ? 3.5 : 9, x, h + 0.5, z + 0.2, i === 0, i ? 6 : 0));
    }
    // the book, open, and the quill in it
    const bk = group(1.55, 0.02, -1.35, -0.25);
    box(0, 0, 0, 1.65, 0.1, 1.05, M('#3a1420'), { to: bk });
    for (const s of [-1, 1]) {
      box(s * 0.39, 0.1, 0, 0.74, 0.05, 0.94, M('#d8c8a0'), { to: bk, r: [0, 0, s * 0.05] });
      for (let i = 0; i < 6; i++) if (s < 0 || i < 2 + fails % 4) box(s * 0.39 + rnd01(i) * 0.04, 0.158, -0.32 + i * 0.13, 0.55 - (i % 3) * 0.08, 0.004, 0.028, M('#3a2a18'), { to: bk, cast: false });
    }
    box(0.66, 0.2, -0.12, 0.05, 0.03, 0.9, M('#e8e0d0'), { to: bk, r: [0.1, 0.5, 0] }); box(0.86, 0.23, -0.44, 0.2, 0.012, 0.42, M('#c8c0b0'), { to: bk, r: [0.1, 0.5, 0] });
    cyl(2.75, 0, -0.75, 0.16, 0.13, 0.2, 7, M('#14101c', { shininess: 80 }));
    // the chair across the table, mostly lost to the dark
    const wood = M('#1c100c');
    for (const x of [-0.62, 0.62]) { box(x, -1.2, -3.25, 0.16, 3.0, 0.16, wood); mesh(new THREE.IcosahedronGeometry(0.13, 0), wood, x, 1.92, -3.25); }
    box(0, 1.42, -3.27, 1.2, 0.34, 0.09, wood); box(0, 0.82, -3.27, 1.2, 0.12, 0.08, wood);   // the back of a chair, nobody to be seen in it
    box(0, -0.25, -3.05, 1.36, 0.14, 0.6, wood);
    // things hung up, and the night outside
    for (const [x, h] of [[-4.6, 1.2], [-4.1, 0.8], [4.5, 1.0]]) { box(x, 3.1 - h, -5.1, 0.02, h + 1, 0.02, M('#4a3a26'), { cast: false }); mesh(new THREE.IcosahedronGeometry(0.16, 0), M('#8a8070'), x, 3.0 - h, -5.1).scale.y = 1.5; }
    seaWindow(-2.6, 1.3, '#2a1a20', ['#05040c', '#0a0818', '#141030'], ['#06081a', '#1a1c40', '#3a3868'], '#b0a8c8');
    lathe(-3.6, 0, -0.35, [[0, 0], [0.3, 0], [0.36, 0.3], [0.24, 0.34], [0, 0.28]], 8, M('#241420'));
    for (let i = 0; i < 5; i++) mesh(new THREE.IcosahedronGeometry(0.06, 0), M('#c8b890'), -3.6 + rnd01(i) * 0.3, 0.34, -0.35 + rnd01(i + 7) * 0.3);
    if (dieMesh) { dieMesh.castShadow = true; group(0, 0, 0).add(dieMesh); }
    fill('#584070', '#0a0608', 0.55); keyLight('#ffc890', 17, -1.4, 4.6, 2.6); rim('#5a3a90', 0.9, 4, 2.5, -2);
    const camera = new THREE.PerspectiveCamera(34, 480 / 270, 0.5, 60);
    camera.position.set(0, 4.5, 5.9); camera.lookAt(0, 0.45, -0.75); camera.layers.enable(1);
    return { flames, camera };
  };
}
const rnd01 = (i) => { const v = Math.sin(i * 91.7 + 3.1) * 43758.5; return v - Math.floor(v) - 0.5; };

// ---------------------------------------------------------------- the shipwright's bench
/** the board of ui/bench.js (200 by 120) laid on the bench */
export const BK = 0.03, TOP = 0.16, BX = (x) => (x - 100) * BK, BZ = (y) => (y - 60) * BK;
export function benchRoom(look) {
  return () => {
    reseed(97);
    room({ top: planks('#9a6630', 7), frame: planks('#5a3418', 2), wall: planks('#7a5228', 9), floor: planks('#4a2c14', 8), w: 10, d: 6 });
    // the work: what the part is made of, with its grain
    const work = tex(200, 120, (px, w, h) => {
      px(0, 0, w, h, look.ground);
      for (let y = 7; y < h; y += 13) px(0, y, w, 1, shade(look.ground, 0.8));
      for (let i = 0; i < 700; i++) px(Math.abs(rnd01(i) * 2) * w, Math.abs(rnd01(i + 900) * 2) * h, rnd01(i + 3) > 0 ? 3 : 1, 1, shade(look.ground, rnd01(i + 5) > 0 ? 0.85 : 1.15));
    });
    box(0, 0, 0, 200 * BK + 0.16, TOP - 0.004, 120 * BK + 0.16, textured(work));
    const clamp = METAL('#5a5a62');
    for (const [x, z] of [[-3.05, -1.3], [3.05, -1.3], [-3.05, 1.3], [3.05, 1.3]]) { box(x, 0, z, 0.3, 0.26, 0.22, clamp); cyl(x, 0.26, z, 0.07, 0.07, 0.14, 6, clamp); }
    // tools lying by
    const wd = M('#a0662e'), iron = METAL('#9aa0a0');
    const saw = group(-4.1, 0.02, -0.5, 0.25);
    box(0, 0, 0.35, 0.5, 0.03, 1.5, iron, { to: saw }); for (let i = 0; i < 11; i++) box(-0.27, 0, -0.32 + i * 0.13, 0.08, 0.03, 0.06, iron, { to: saw }); box(0, 0, -0.62, 0.42, 0.14, 0.4, wd, { to: saw });
    const ham = group(4.15, 0.02, 0.35, -0.35);
    box(0, 0, 0.25, 0.14, 0.11, 1.2, wd, { to: ham }); box(0, 0, -0.45, 0.62, 0.26, 0.28, iron, { to: ham });
    for (let i = 0; i < 3; i++) mesh(new THREE.TorusGeometry(0.44 - i * 0.04, 0.075, 5, 11), M(i % 2 ? '#b09858' : '#c4ac6c'), -4.0, 0.07 + i * 0.12, 1.5, { r: [Math.PI / 2, 0, i] });
    for (let i = 0; i < 14; i++) box(3.7 + rnd01(i) * 1.4, 0, -1.5 + rnd01(i + 20) * 1.0, 0.03, 0.03, 0.22, iron, { r: [0, rnd01(i + 40) * 6, 0] });
    lathe(4.5, 0, 1.5, [[0, 0], [0.3, 0], [0.34, 0.45], [0.28, 0.5], [0, 0.46]], 9, M('#2a2622'));
    for (let i = 0; i < 26; i++) box(rnd01(i + 60) * 9, 0.001, rnd01(i + 90) * 5.4, 0.1, 0.02, 0.05, M('#d8b078'), { r: [0, rnd01(i) * 6, 0], cast: false });
    const lx = -4.3, lz = -2.2;
    box(lx, 0, lz, 0.5, 0.1, 0.5, M('#2a2622')); flame(lx, 0.18, lz, '#ffd27a', 1.5); cyl(lx, 0.66, lz, 0.32, 0.07, 0.24, 6, M('#2a2622'), { cast: false });
    // the yard outside the window
    seaWindow(2.4, 1.25, '#5a3418', ['#3a6aa0', '#6aa8d0', '#ffd8a0'], ['#1b86c6', '#4fe0d0', '#ecd69c'], '#fff0c0');
    for (const [x, y] of [[-3.4, 1.5], [-2.5, 1.2], [-1.6, 1.55]]) { box(x, y, -5.2, 0.1, 1.0, 0.06, wd, { cast: false }); box(x, y + 1.0, -5.2, 0.42, 0.22, 0.08, iron, { cast: false }); }
    fill('#ffe0b0', '#2a1a0c', 0.85); keyLight('#fff0d0', 30, -1.6, 5.0, 2.0); lamp('#ffb050', 7, lx + 0.5, 1.2, lz + 0.5); rim('#70a0e0', 0.8, 4, 3, -3);
    return { live: group(0, TOP, 0) };
  };
}
const shade = (hex, k) => '#' + new THREE.Color(hex).multiplyScalar(k).getHexString();
export { GLOW, halo, DIE };
