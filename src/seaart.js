// Portraits of the catches that are not shaped like a fish, for the catch book (owner, 2026-12-23: "10 new fishes or sea creatures").
// fishart.js calls CREATURE_ART[id](k) in place of its fish body (or TOUCHES[id](k) over it), then adds the dark outline and the eye.
// k: { set(x, y, colour, alpha), disc(cx, cy, rx, ry, colour | (u, v, x, y) => colour), lin(ax, ay, bx, by, colour), mix, dith, eye, C } on
// a 72 x 36 picture, colours as [r, g, b]; C: the species' four colours (dark, main, pale, second), the same order as a fish's.
const WHITE = [255, 255, 255], BLACK = [0, 0, 0];
/** a rounded thing lit from above in three dithered bands, as the fish bodies are */
const lit = (k, dark, main, pale) => (u, v, x, y) => { const q = v + u * 0.12 + (k.dith(x, y) - 0.5) * 0.45; return q < -0.5 ? k.mix(main, pale, 0.65) : q > 0.45 ? dark : main; };
/** a bent limb, thick at the root: points [[x, y], ...], r0 to r1 */
function limb(k, pts, r0, r1, col) {
  const n = pts.length - 1;
  for (let i = 0; i < n; i++) { const [ax, ay] = pts[i], [bx, by] = pts[i + 1], m = Math.ceil(Math.hypot(bx - ax, by - ay)) * 2;
    for (let j = 0; j <= m; j++) { const t = (i + j / m) / n, r = r0 + (r1 - r0) * t, x = ax + (bx - ax) * j / m, y = ay + (by - ay) * j / m; if (r < 0.8) k.set(x, y, typeof col === 'function' ? col(0, 0, x, y) : col); else k.disc(x, y, r, r, col); } }
}

export const CREATURE_ART = {
  puffer(k) {   // blown up round, spines all over, a small tail that looks borrowed
    const [dark, main, pale, fin] = k.C;
    for (let i = 0; i < 6; i++) for (let y = -i - 1; y <= i + 1; y++) k.set(19 - i, 18 + y, y % 2 ? fin : k.mix(fin, BLACK, 0.2));
    for (let a = 0; a < 20; a++) { const q = a / 20 * Math.PI * 2, c = Math.cos(q), s = Math.sin(q); k.lin(36 + c * 14, 18 + s * 11, 36 + c * 18.5, 18 + s * 14.8, s > 0.2 ? pale : main); }
    k.disc(36, 18, 15.5, 12.5, (u, v, x, y) => { const q = v + (k.dith(x, y) - 0.5) * 0.2; return q > 0.22 ? k.mix(pale, WHITE, v > 0.6 ? 0.1 : 0.4) : q < -0.45 ? dark : main; });
    for (const [x, y] of [[27, 11], [32, 8], [38, 10], [30, 15], [24, 16], [36, 14], [43, 8]]) k.disc(x, y, 1.3, 1.1, k.mix(dark, BLACK, 0.35));
    for (const [x, y] of [[28, 23], [34, 26], [40, 25], [31, 28], [24, 21]]) { k.set(x, y, dark); k.set(x, y - 1, WHITE); }
    for (let i = 0; i < 5; i++) for (let y = -i * 0.7; y <= i * 0.7; y++) k.set(35 - i, 19 + y, i % 2 ? fin : k.mix(fin, WHITE, 0.3));   // the side fin
    k.disc(51.5, 19, 1.6, 1.8, k.mix(main, WHITE, 0.35)); k.set(52, 19, k.mix(dark, BLACK, 0.6)); k.set(53, 19, k.mix(dark, BLACK, 0.6));
    k.eye(45, 14, 3);
  },
  crab(k) {   // a blue crab from the front: a wide pointed shell, one claw up
    const [dark, main, pale, claw] = k.C, L = lit(k, dark, main, pale);
    for (const s of [-1, 1]) for (let i = 0; i < 3; i++) { const x = 36 + s * (10 - i * 2.5); limb(k, [[x, 21], [36 + s * (20 - i * 3), 20 + i * 2.5], [36 + s * (23 - i * 4), 27 + i * 1.6]], 1.2, 0.5, i % 2 ? k.mix(claw, dark, 0.3) : claw); }
    limb(k, [[27, 16], [19, 14], [16, 9]], 1.6, 1.4, main); k.disc(15, 9, 3.6, 2.8, L); limb(k, [[12, 8], [10, 5], [12, 2]], 1.4, 0.6, main); limb(k, [[17, 8], [19, 5], [16, 2]], 1.2, 0.5, claw);
    limb(k, [[45, 16], [53, 15], [56, 12]], 1.6, 1.4, main); k.disc(57, 11, 4, 3, L); k.lin(59, 9, 63, 7, pale); k.lin(59, 11, 64, 10, claw); k.lin(59, 12, 63, 11, claw);
    k.disc(36, 18, 14, 7, L); for (const s of [-1, 1]) { k.lin(36 + s * 13, 17, 36 + s * 18, 16, main); k.lin(36 + s * 12, 18, 36 + s * 16, 17, dark); for (let i = 0; i < 4; i++) k.set(36 + s * (6 + i * 2), 11.4 + i * 1, pale); }
    for (let x = 29; x <= 43; x++) if (x % 2) k.set(x, 19 + Math.abs(x - 36) * 0.18, dark);
    for (const s of [-1, 1]) { k.lin(36 + s * 4, 12, 36 + s * 5, 9, main); k.disc(36 + s * 5, 8.5, 1.2, 1.2, [14, 10, 14]); k.set(36 + s * 5, 8, WHITE); }
    k.lin(33, 23, 39, 23, k.mix(dark, BLACK, 0.4));
  },
  seahorse(k) {   // upright, ringed, the tail curled round nothing
    const [dark, main, pale, fin] = k.C;
    for (let i = 0; i < 5; i++) k.lin(31, 14 + i * 1.5, 25 + (i === 0 || i === 4 ? 2 : 0), 13 + i * 2, i % 2 ? fin : k.mix(fin, WHITE, 0.3));
    const P = [[38, 7], [35, 10], [34, 15], [36, 20], [36, 25], [33, 29], [36, 32], [40, 31], [40, 28], [38, 28]], R = [3.6, 3, 4.6, 4.6, 3, 2.1, 1.7, 1.3, 1, 0.8];
    let q = 0;
    for (let i = 0; i < P.length - 1; i++) for (let j = 0; j < 12; j++, q++) { const t = j / 12, x = P[i][0] + (P[i + 1][0] - P[i][0]) * t, y = P[i][1] + (P[i + 1][1] - P[i][1]) * t, r = R[i] + (R[i + 1] - R[i]) * t; k.disc(x, y, r, Math.min(r, 3), (u, v, xx, yy) => (u > 0.25 ? k.mix(pale, WHITE, 0.15) : u < -0.55 ? dark : k.dith(xx, yy) < 0.2 ? k.mix(main, dark, 0.4) : main)); }
    for (let y = 11; y < 28; y += 2) { const w = y < 22 ? 4 : 2; for (let x = 35 - w; x <= 35 + w; x++) k.set(x + (y > 18 ? 1 : 0), y, k.mix(dark, main, 0.35)); }   // its rings
    k.disc(39, 7, 3.6, 3.2, lit(k, dark, main, pale)); limb(k, [[42, 8], [48, 10]], 1.4, 1.1, main); k.disc(48.5, 10, 1.2, 1.6, pale);
    for (const [x, y] of [[35, 3], [37, 1], [39, 2], [41, 2]]) k.lin(38, 5, x, y, fin);
    k.eye(40, 7, 2);
  },
  lobster(k) {   // a spiny lobster: no claws, two horns as long as itself
    const [dark, main, pale, leg] = k.C, L = lit(k, dark, main, pale);
    for (let i = 0; i < 5; i++) limb(k, [[38 + i * 3, 21], [36 + i * 4, 26], [33 + i * 4.6, 31]], 1.1, 0.5, i % 2 ? leg : k.mix(leg, dark, 0.3));
    for (let i = 0; i < 5; i++) { const a = -0.7 + i * 0.35; k.disc(9 - Math.cos(a) * 3, 19 + Math.sin(a) * 6, 3.4, 1.8, i % 2 ? main : k.mix(leg, main, 0.4)); }
    for (let i = 0; i < 6; i++) { k.disc(13 + i * 4, 19 - Math.sin((i + 1) / 7 * 3.14) * 2, 3.2, 4 + i * 0.4, L); k.lin(11 + i * 4, 16 - i * 0.3, 11 + i * 4, 23, dark); k.set(13 + i * 4, 16, [255, 240, 190]); k.set(14 + i * 4, 16, [255, 240, 190]); }
    k.disc(43, 17, 9.5, 6.2, L); for (let i = 0; i < 6; i++) { k.set(36 + i * 3, 11 + Math.abs(i - 2) * 0.5, pale); k.set(37 + i * 3, 10 + Math.abs(i - 2) * 0.5, pale); }
    limb(k, [[50, 15], [57, 10], [70, 3]], 1.5, 0.5, leg); limb(k, [[51, 17], [59, 15], [71, 12]], 1.5, 0.5, k.mix(leg, dark, 0.25));
    k.lin(51, 19, 58, 21, leg); k.lin(51, 20, 57, 23, leg);
    k.disc(49, 13, 1.3, 1.3, [14, 10, 14]); k.set(49, 12.6, WHITE);
  },
  octopus(k) {   // the head leans back, the arms go where they like
    const [dark, main, pale, cup] = k.C, L = lit(k, dark, main, pale);
    const arms = [[[30, 22], [22, 28], [12, 26], [8, 31]], [[33, 23], [28, 31], [18, 33]], [[36, 23], [37, 30], [31, 33]], [[39, 22], [44, 30], [41, 34]], [[41, 21], [51, 27], [54, 33], [60, 33]], [[42, 19], [54, 21], [62, 27], [68, 24]], [[42, 17], [55, 15], [62, 18], [65, 13]]];
    arms.forEach((p, i) => { const c = i % 2 ? k.mix(main, dark, 0.35) : main; limb(k, p, 2.5, 0.7, c); p.slice(1).forEach(([x, y], j) => { const [ax, ay] = p[j]; for (const t of [0.25, 0.55, 0.85]) k.set(ax + (x - ax) * t, ay + (y - ay) * t + 1, cup); }); });
    k.disc(30, 12, 11, 9.5, L); k.disc(37, 18, 7, 5.5, L);
    for (const [x, y, r] of [[24, 8, 1.4], [29, 6, 1], [33, 10, 1.3], [23, 14, 1.1], [28, 13, 0.9]]) k.disc(x, y, r, r, k.mix(main, dark, 0.55));
    k.disc(39, 14.5, 2.6, 2.2, k.mix(main, pale, 0.6)); k.lin(38, 14, 41, 14, [14, 10, 14]); k.lin(38, 15, 41, 15, [14, 10, 14]); k.set(38, 13.5, WHITE);
  },
  squid(k) {   // a lamp squid: glassy, its own small lights down the side
    const [dark, main, pale, lamp] = k.C, L = lit(k, dark, main, pale);
    for (let i = 0; i < 12; i++) for (let y = -i * 0.75; y <= i * 0.75; y++) k.set(8 + i, 18 + y, (i + Math.round(y)) % 3 ? main : k.mix(main, pale, 0.5));
    for (let i = 0; i < 9; i++) for (let y = -8 + i; y <= 8 - i; y++) k.set(20 + i, 18 + y, main);
    for (let i = 0; i < 7; i++) limb(k, [[49, 16 + i * 0.7], [57, 11 + i * 2.3], [63 + (i % 2) * 4, 9 + i * 3]], 1.1, 0.5, i % 2 ? main : k.mix(main, dark, 0.35));
    k.disc(31, 18, 17, 5.6, L); k.disc(48, 18, 4.6, 4.4, L);
    for (let i = 0; i < 9; i++) { k.set(17 + i * 3.4, 21, lamp); k.set(17 + i * 3.4, 20, k.mix(lamp, WHITE, 0.6)); }
    for (let i = 0; i < 5; i++) k.set(20 + i * 5, 15 + (i % 2), k.mix(dark, main, 0.3));
    for (const [x, y] of [[63, 8], [67, 12], [63, 15], [67, 18], [63, 21], [67, 24], [63, 27]]) k.set(x, y, lamp);
    k.eye(49, 16, 3);
  },
  thimble(k) {   // a hermit crab; what it lives in was somebody's
    const [dark, main, pale, tin] = k.C, tinD = k.mix(tin, BLACK, 0.45), tinL = k.mix(tin, WHITE, 0.6);
    for (let i = 0; i < 25; i++) { const x = 13 + i, h = 6 + i * 0.27, cy = 17 + i * 0.1; for (let y = -h; y <= h; y++) { const v = y / h + (k.dith(x, y) - 0.5) * 0.3; let c = v < -0.45 ? tinL : v > 0.4 ? tinD : tin; if (i > 2 && i < 19 && x % 3 === 0 && Math.round(y) % 3 === 0) c = k.mix(c, BLACK, 0.4); k.set(x, cy + y, c); } }
    for (let y = -13; y <= 13; y++) { k.set(38, 19.5 + y, tinL); k.set(39, 19.5 + y, tin); k.set(35, 19.3 + y * 0.95, tinD); }
    k.disc(40, 20, 2.2, 10, [26, 16, 20]);
    for (let i = 0; i < 4; i++) limb(k, [[42, 21 + i], [49 + i * 2, 20 + i * 2.4], [50 + i * 3 - (i > 2 ? 4 : 0), 31]], 1.3, 0.6, i % 2 ? main : k.mix(main, dark, 0.35));
    k.disc(44, 19, 4.6, 4, lit(k, dark, main, pale)); limb(k, [[46, 21], [54, 21], [58, 19]], 1.7, 1.5, main); k.disc(60, 18, 4.6, 3.4, lit(k, dark, main, pale)); k.lin(63, 16, 67, 14, pale); k.lin(63, 18, 67, 17, main);
    for (const [x, y] of [[47, 10], [51, 11]]) { k.lin(46, 16, x, y, main); k.disc(x, y, 1.2, 1.2, [14, 10, 14]); k.set(x, y - 0.6, WHITE); }
    k.lin(47, 16, 60, 6, pale); k.lin(47, 17, 63, 9, pale);
  },
};

/** laid over an ordinary fish body, before its outline */
export const TOUCHES = {
  flyfish(k) {   // the wing, spread
    const [dark, , pale, fin] = k.C;
    for (let r = 0; r < 9; r++) { const ex = 20 + r * 2.9, ey = 3 + r * r * 0.14; for (let i = 0; i <= 22; i++) { const t = i / 22; k.set(47 + (ex - 47) * t, 17 + (ey - 17) * t, r % 2 ? fin : k.mix(fin, t > 0.7 ? WHITE : dark, t > 0.7 ? 0.45 : 0.3), 0.92); k.set(47 + (ex - 47) * t + 1, 17 + (ey - 17) * t, k.mix(fin, pale, 0.35), 0.85); } }
    for (let r = 0; r < 4; r++) k.lin(31, 21, 21 + r * 2, 29 - r * 0.6, r % 2 ? fin : pale);
  },
  parrot(k) {   // the beak, and a blush on the cheek and fins
    const [, , pale, fin] = k.C;
    for (const [x, y] of [[43, 15], [45, 17], [43, 19], [46, 14], [47, 20], [44, 22]]) { k.set(x, y, fin); k.set(x + 1, y, fin); }
    k.disc(58.5, 19, 1.6, 2.4, [246, 240, 214]); k.lin(58, 19, 61, 19, [70, 60, 60]); k.lin(24, 23, 40, 25, k.mix(pale, fin, 0.5));
  },
  oarfish(k) {   // the red crest, standing over the head
    const [, , , fin] = k.C;
    for (let i = 0; i < 6; i++) { const x = 63 - i * 1.7; limb(k, [[x, 14], [x - 3, 8 - i * 0.2], [x - 7 - i, 2 + i * 0.9]], 0.5, 0.5, i % 2 ? fin : k.mix(fin, WHITE, 0.25)); }
    k.lin(58, 21, 47, 31, fin); k.set(46, 32, fin); k.set(47, 32, fin); k.set(46, 31, fin);
  },
};
