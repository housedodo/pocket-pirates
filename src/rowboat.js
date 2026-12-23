// The harbour's rowboat, tied up at the side jetty (docs/proposals/LEAD_SPEC.md 4, "boats and birds"): a lofted hull as gear.js
// buildBoat does it, at no more than 120 triangles. About 3.6 long and 1.6 across, bow toward -z, keel at y 0. The sheer rises to the
// bow and a little to the stern; two strakes (the upper in the harbour family's trim, the lower oak), dark inside, a transom, a stem,
// two thwarts and the oars laid along them. It is baked into the island's own Builder: no mesh of its own, and no random numbers.
import { TILE } from './textures.js';
import { hash2 } from './util.js';

const OAK = '#9a6230', PATCH = '#b87a3a', IN = '#6a4220', RIM = '#d8b888', KEEL = '#5a3418';
const FLOOR = 0.34;   // the bottom boards: above the harbour's swell where she lies, so no water shows inside her
// stations, bow to stern: z, half-beam at the gunwale, sheer height
const ST = [[-1.74, 0.03, 0.84], [-1.2, 0.54, 0.63], [-0.2, 0.8, 0.54], [0.9, 0.75, 0.56], [1.8, 0.5, 0.67]];
// a station's cross-section on side sx: keel q, the seam between the strakes m, gunwale g, and the bottom boards' edge f, just inside
// the skin. The seam is high: she floats with her keel under water, and both strakes have to show above it
const skin = ([z, w, h], sx) => {
  const hm = h * 0.62, xm = w * 0.86, out = FLOOR < hm ? (xm * FLOOR) / hm : xm + ((w - xm) * (FLOOR - hm)) / (h - hm);
  return { q: [0, 0, z], m: [sx * xm, hm, z], g: [sx * w, h, z], f: [sx * out * 0.92, FLOOR, z] };
};

/** into Builder b, in its current frame. trim: the upper strake's colour; seed: which side is patched and where */
export function rowboat(b, trim, seed) {
  const k = hash2(seed, 57, 3);
  for (let i = 0; i < ST.length - 1; i++) {
    const zm = (ST[i][0] + ST[i + 1][0]) / 2;
    for (const sx of [-1, 1]) {
      const a = skin(ST[i], sx), c = skin(ST[i + 1], sx);
      b.orient([0, 0.9, zm]);   // outside: away from a point above the middle
      b.quad(a.q, c.q, c.m, a.m, OAK, TILE.planks);
      b.quad(a.m, c.m, c.g, a.g, trim, TILE.white);
      b.orient([sx * 3, 0.6, zm]);   // inside: facing in
      b.quad(a.f, c.f, c.g, a.g, IN, TILE.planks);
    }
    b.orient([0, -3, zm]);
    b.quad(skin(ST[i], -1).f, skin(ST[i], 1).f, skin(ST[i + 1], 1).f, skin(ST[i + 1], -1).f, KEEL, TILE.planks);
  }
  const L = skin(ST[ST.length - 1], -1), R = skin(ST[ST.length - 1], 1);   // the transom
  b.orient([0, 0.4, 0]);
  b.quad(L.m, R.m, R.g, L.g, trim, TILE.white);
  b.tri(L.q, R.m, L.m, OAK, TILE.planks);
  b.orient([0, 0.4, 3]);
  b.quad(L.f, R.f, R.g, L.g, IN, TILE.planks);
  { // one patch on a plank, lying just proud of the lower part of the upper strake
    const sx = k & 1 ? 1 : -1, i = 1 + ((k >>> 1) & 1), a = skin(ST[i], sx), c = skin(ST[i + 1], sx), t0 = 0.18 + ((k >>> 2) % 32) / 100, t1 = t0 + 0.3;
    const on = (t, u) => { const p = [0, 1, 2].map((j) => (a.m[j] + (c.m[j] - a.m[j]) * t) * (1 - u) + (a.g[j] + (c.g[j] - a.g[j]) * t) * u); p[0] += sx * 0.015; return p; };
    b.orient([0, 0.9, (ST[i][0] + ST[i + 1][0]) / 2]);
    b.quad(on(t0, 0.05), on(t1, 0.05), on(t1, 0.6), on(t0, 0.6), PATCH, TILE.planks);
  }
  b.orient(null);
  b.box(0, 0, -1.76, 0.1, 0.94, 0.1, KEEL, TILE.planks);   // the stem, standing a little proud of the bow
  for (const [z, w] of [[-0.5, 1.3], [0.68, 1.32]]) b.box(0, 0.44, z, w, 0.07, 0.26, RIM, TILE.planks);   // two thwarts
  for (const sx of [-1, 1]) {   // the oars laid along them, blades aft
    b.box(sx * 0.22, 0.51, -0.05, 0.07, 0.06, 2.2, RIM, TILE.planks);
    b.quad([sx * 0.22 - 0.1, 0.55, 1.5], [sx * 0.22 + 0.1, 0.55, 1.5], [sx * 0.22 + 0.06, 0.55, 1.03], [sx * 0.22 - 0.06, 0.55, 1.03], RIM, TILE.planks);
  }
  return b;
}
