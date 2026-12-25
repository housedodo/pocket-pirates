// The paper comes apart (owner, 2026-12-25: "the newspaper which at the start seems normal and with every return seems more like
// gibberish"). `garble` takes a printed line and how many times the Gull has come home (0..5): first one slip, then letters out of
// order, then words out of order, then words that are nobody's, and at last a page set as neatly as ever with nothing on it that can
// be read. The layout, the price and the seller never change, and nobody remarks on it. Pure: the same line comes out the same way.
const P = [   // the chance, word by word, of each thing going wrong
  { twice: 0, inner: 0, swap: 0, fake: 0 },
  { twice: 0.025, inner: 0.035, swap: 0, fake: 0 },
  { twice: 0.04, inner: 0.24, swap: 0.06, fake: 0 },
  { twice: 0.05, inner: 0.42, swap: 0.2, fake: 0.1 },
  { twice: 0.03, inner: 0.3, swap: 0.15, fake: 0.55 },
  { twice: 0, inner: 0, swap: 0, fake: 1 },
];
const VOW = 'aeiou', V = 'aeeiooua', C = 'thnsrldmwgbfck';
const isV = (c) => VOW.includes(c.toLowerCase());
const like = (from, c) => (from === from.toUpperCase() && from !== from.toLowerCase() ? c.toUpperCase() : c);

/** the same length and the same shape, and not a word */
function fake(w, rng) {
  let out = '', run = 0;
  for (const ch of w) {
    if (!/[a-z]/i.test(ch)) { out += ch; continue; }
    const v = run >= 2 ? !isV(out[out.length - 1] || 'a') : rng() < 0.86 ? isV(ch) : !isV(ch), a = v ? V : C;
    const c = a[Math.floor(rng() * a.length)]; run = out && isV(out[out.length - 1]) === v ? run + 1 : 0;
    out += like(ch, c);
  }
  return out;
}
/** the letters inside a word change places; the first and the last stay */
function inner(w, rng) {
  const L = [...w], at = L.map((c, i) => i).filter((i) => /[a-z]/i.test(L[i])).slice(1, -1); if (at.length < 2) return w;
  const i = Math.floor(rng() * (at.length - 1)), n = at.length > 4 ? 2 : 1;
  for (let k = 0; k < n; k++) { const a = at[(i + k) % (at.length - 1)], b = at[((i + k) % (at.length - 1)) + 1], x = L[a], y = L[b]; L[a] = like(x, y.toLowerCase()); L[b] = like(y, x.toLowerCase()); }
  return L.join('');
}
export function garble(text, returns, rng) {
  const p = P[Math.max(0, Math.min(P.length - 1, returns | 0))]; if (!text || !returns) return text;
  const W = String(text).split(' ');
  for (let i = 0; i < W.length - 1; i++) if (rng() < p.swap) { const cap = /^[A-Z]/.test(W[i]) && !/^[A-Z]/.test(W[i + 1]); [W[i], W[i + 1]] = [W[i + 1], W[i]]; if (cap) W[i] = W[i].charAt(0).toUpperCase() + W[i].slice(1); i++; }
  const out = [];
  for (const w of W) {
    const r = rng(), word = /[a-z]/i.test(w);
    if (!word) out.push(w);
    else if (r < p.fake) out.push(fake(w, rng));
    else if (r < p.fake + p.inner) out.push(inner(w, rng));
    else if (r < p.fake + p.inner + p.twice) out.push(w.replace(/[^a-z']+$/i, ''), w);
    else out.push(w);
  }
  return out.join(' ');
}
/** a whole printed paper (newspaper.js printPaper): the first times only its stories slip, later its labels and its own name */
export function garblePaper(p, returns, rng) {
  if (!returns) return p;
  const g = (t, by = 0) => garble(t, Math.max(0, returns - by), rng);
  p.news = p.news.map((n) => ({ h: g(n.h, 1), t: g(n.t) }));
  p.face = g(p.face); p.notice = g(p.notice); p.market = (p.market || []).map((l) => g(l));
  p.weather = p.weather.map((w) => ({ day: g(w.day, 2), sky: g(w.sky), wind: w.wind === 'none' || !w.wind ? w.wind : g(w.wind) }));
  p.tag = g(p.tag, 1); p.faceHead = g(p.faceHead, 2); p.mast = g(p.mast, 2); p.date = g(p.date, 2);
  if (returns === 1 && !/(\b\w+) \1\b/i.test(p.news.map((n) => n.t).join(' '))) {   // the first time there is always one thing, in the lead story: a word set twice
    const W = p.news[0].t.split(' '), i = W.findIndex((w, k) => k > 1 && /^[a-z]+$/.test(w)); if (i > 0) { W.splice(i, 0, W[i]); p.news[0].t = W.join(' '); }
  }
  p.labels = ['The weather', 'On the quays', 'Notices', 'wind', 'no wind'].map((l) => g(l, 3));
  p.returns = returns;
  return p;
}
