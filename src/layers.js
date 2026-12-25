// Stage 1 out on open sea: the instrument stems (public/audio/s1_*.ogg) come in one by one as the main quests are done.
// They are one 16-bar loop at 99 BPM (38.8 s, all the same length, rendered through HOIST at FAIR WEATHER), started at
// the same instant so they stay locked together. Nothing plays before the first quest; quest 1 brings in bass and
// shaperbox, every quest after that one more instrument (order shuffled per voyage). Once three or more are in, the band
// plays in "scenes": the full band, then a line-up of only two or three (bass + pluck, guitar arp + drums + bell ...),
// always a different combination from the last ones, then the full band again, and so on. Scenes change on a 4-bar
// phrase. A newcomer gets a full-band scene while it fades in so you hear it arrive. Each layer also swells gently and
// wanders a little around its place in the stereo field, and all of them sit under a soft low-pass that moves with the swell and closes in strong wind, as if
// the music reached you over the waves. Right by a shore they ease down to 40%.
import { mulberry32 } from './util.js';

// the band (one more per quest) and the battle layer (Raiders, up a semitone to F minor, 8 bars twice): it joins the main theme
// while a fight with raiders is on (cannons out), whatever the quests
const BAND = ['s1_bass', 's1_shaperbox', 's1_pluck', 's1_drums', 's1_bell', 's1_guitar'], BATTLE = 's1_raiders';
// the guitar arp has a second take (4 bars, played four times): one of the two plays in the guitar's place, they swap now and
// then at no set interval, and never sound together (the one leaving is silent before the other comes in)
const ARP2 = 's1_guitar2';
// the counter melody: not part of the scenes. Rarely (every two and a half to five minutes, once four or more instruments are
// in, by day, not in a fight) it fades in slowly on a phrase over the band, plays for three to five phrases and fades out again
const COUNTER = 's1_counter';
// the night: a calmer version of the song (pluck, shaperbox, strings, bell; same length, through HOIST with more space).
// From dusk to daybreak it plays instead of the band, all together, breathing gently; the band comes back at dawn. The pluck (the night's
// main melody, n1_pluck) was taken out (owner, 2026-12-04): the night keeps only the shaperbox, strings and bell, with no tune on top.
const NIGHT = ['n1_shaperbox', 'n1_strings', 'n1_bell'];
// the night pad: one big, slow pad for calm seas, long and peaceful. The night switches between the band (it carries the melody)
// and the pad, crossfading over ~12 s on a phrase; on a calm sea the pad stays longer and comes back sooner, in wind the band does
const PAD = 'n1_pad';
// the night piano (the owner's piano_night, 2026-12-04, through HOIST's calm night settings): a fourth turn of the night, alone, beside the
// first band, the pad and the second band. Stage 1 nights only; in stage 2 its turn goes to the high-dread night band like the others'
const PIANO = 'n3_piano';
// the same night past the bright sea (owner, 2026-11-28: "for the night part just play stage 1 night music but with the hoist plugin out on
// high dread so it sounds more dissonant"): the first night band and its pad again, through HOIST at DREAD 0.58 (tools/hoist set nightdread:
// the detune, the flat drift, the dips). Each one is its twin's double: the same moves, the same breath, but weighed by stage 2 instead of
// stage 1, so the two hand over as the dread rises. Its pluck (nd_pluck) went with n1_pluck (2026-12-04). In stage 2 the second night band's turn goes to this band as well (it has no dark
// version), and at night stage 2's own stems step aside for it.
const DARK = { nd_shaperbox: 'n1_shaperbox', nd_strings: 'n1_strings', nd_bell: 'n1_bell', nd_pad: 'n1_pad' };
const NIGHTD = Object.keys(DARK);
// the second night band (the owner's somber_night stems, 2026-11-15): two Sandbar fiddles, a Serum part and a night bell, through HOIST
// like the first. The night now turns between three: the first band, the pad, and this band. In this band only two or three play at a
// time (now and then all four), the line-up changes every 2-4 phrases, and each part swells louder and quieter on its own. The two night
// bells never ring together: one waits until the other band has gone
const NIGHT2 = ['n2_fiddle', 'n2_fiddle2', 'n2_serum', 'n2_bell'];
// the Free Cays at night: a somber guitar and a somber violin (through HOIST, calm and wide) in place of the night band and pad. They never
// loop audibly: each swells in slowly and fades out, and between the episodes there is silence (only the sea). An episode is the guitar
// alone, the violin alone, both together, or one joining the other (and the first leaving, sometimes); never the same twice in a row
const FCG = 'fc_night', FCV = 'fc_violin', FC = [FCG, FCV];
// the pluck (the main melody) has a second take, the composer's own variation: it swaps with the original like the two arps
const PLUCK2 = 's1_pluck2', PLUCK3 = 's1_pluck3';   // three takes of the main melody: the original, the composer's variation, off the beat
// dread stage 2 (GREY SKIES): bass, drums, guitar arp and pluck, through HOIST with more swell and a little tape wow. Like the
// band it plays on open sea (falls back by the shore, steps aside in harbour); all four together, now and then one of the
// three upper parts rests for a while so it never sits still
const STAGE2 = ['s2_bass', 's2_drums', 's2_guitar', 's2_pluck'];
// dread stage 3 (the owner's stage_3 stems, 2026-11-15, in place of music_3): bass, a bent bell and a pluck, through HOIST between GREY
// SKIES and THE DEEP. The bass holds; the bell and the pluck take turns resting, so it thins rather than adds (horror by removing)
const STAGE3 = ['s3_bass', 's3_bell', 's3_pluck'];
// dread stage 5 (the owner's stage_5 stems, 2026-12-04): sub drone, a low bell and drums, through HOIST past THE DEEP. Only at the very
// top of the dread (owner: "only at the very top"), after the silence that follows stage 3. Like stage 3 the drone holds; the bell and the
// drums take turns resting, so it thins rather than adds
const STAGE5 = ['s5_drone', 's5_bell', 's5_drums'];
export const LAYERS = [...BAND, ARP2, PLUCK2, PLUCK3, BATTLE, COUNTER, ...NIGHT, PAD, PIANO, ...NIGHTD, ...NIGHT2, ...FC, ...STAGE2, ...STAGE3, ...STAGE5];
const FIRST = ['s1_bass', 's1_shaperbox'];   // the first quest brings these two in together
// [home pan -1..1, how far it wanders, how fast]: bass and drums stay near the middle, the rest spread out
const PLACE = {
  s1_bass: [0, 0.1, 0.031], s1_shaperbox: [-0.3, 0.32, 0.023], s1_pluck: [0.42, 0.3, 0.037],
  s1_drums: [-0.08, 0.14, 0.019], s1_bell: [0.58, 0.28, 0.027], s1_guitar: [-0.52, 0.28, 0.041], s1_guitar2: [-0.52, 0.28, 0.041], s1_raiders: [0.1, 0.18, 0.033], s1_counter: [0.2, 0.32, 0.017], s1_pluck2: [0.42, 0.3, 0.037], s1_pluck3: [0.42, 0.3, 0.037], n1_pad: [0, 0.14, 0.008],
  s2_bass: [0, 0.1, 0.029], s2_drums: [-0.1, 0.14, 0.02], s2_guitar: [-0.5, 0.3, 0.037], s2_pluck: [0.45, 0.3, 0.031],
  n2_fiddle: [-0.35, 0.3, 0.019], n2_fiddle2: [0.35, 0.3, 0.023], n2_serum: [0, 0.18, 0.011], n2_bell: [0.55, 0.3, 0.025],
  s3_bass: [0, 0.08, 0.023], s3_bell: [0.5, 0.35, 0.019], s3_pluck: [-0.45, 0.3, 0.027],
  s5_drone: [0, 0.08, 0.017], s5_bell: [-0.5, 0.35, 0.013], s5_drums: [0.3, 0.2, 0.019],
  fc_night: [0.22, 0.2, 0.011], fc_violin: [-0.24, 0.2, 0.013], n1_shaperbox: [-0.35, 0.3, 0.017], n3_piano: [-0.15, 0.25, 0.009], n1_strings: [0, 0.2, 0.013], n1_bell: [0.55, 0.3, 0.025],
};
const FADE_IN = 30;      // seconds for a new instrument to come all the way in
const PHRASE = 4 * 4 * 60 / 99;   // 4 bars at 99 BPM (9.7 s): scenes change on a phrase
const smooth = (x) => x * x * (3 - 2 * x);
const keyOf = (set) => [...set].sort().join('+');

export class SeaLayers {
  constructor(ctx, out) {
    this.ctx = ctx;
    this.lp = ctx.createBiquadFilter(); this.lp.type = 'lowpass'; this.lp.frequency.value = 2200; this.lp.Q.value = 0.5;
    this.bus = ctx.createGain(); this.bus.gain.value = 1;
    this.lp.connect(this.bus).connect(out);
    this.pans = new Map(); this.st = new Map(); this.srcs = new Map();
    this.t = 0; this.bg = 0; this.open = 1;
    this.pace = 1;           // test flag (?dev=1&musicpace=4): everything moves this many times faster
    this.rnd = Math.random;
    this.order = [...BAND]; this.battle = 0; this.night = 0; this.s2rest = null; this.s2next = 30; this.s3rest = null; this.s3next = 40; this.s5rest = null; this.s5next = 45;
    this.rest = { on: true, t: 180 + Math.random() * 60, k: 1, lastN: 0 };   // the music's rests (see the end of update)
    this.counter = { k: 0, phase: 'rest', t: 150 + Math.random() * 120, len: 0 };   // the counter melody's own slow cycle
    this.arp = { which: 0, m: [1, 0], hold: (2 + Math.floor(Math.random() * 6)) * PHRASE, armed: -1, min: 2, span: 6 };   // which arp take plays, and how far each is faded in
    this.pl = { which: 0, m: [1, 0, 0], hold: (3 + Math.floor(Math.random() * 5)) * PHRASE, armed: -1, min: 3, span: 6 };   // the same for the two pluck takes (they hold a little longer)
    this.fc = { phase: 'rest', t: 10, k: [0, 0], want: [0, 0], ep: null, last: [], clock: 0 }; this.freecays = 0;   // the Free Cays night guitar: how far in the region (eased), and its slow cycle
    this.nm = { mode: 0, w: [1, 0, 0, 0], hold: (3 + Math.floor(Math.random() * 3)) * PHRASE, set: new Set(NIGHT2.slice(0, 3)), setHold: 0 };   // the night: first band (0), pad (1), second band (2) or piano (3), each one's crossfade weight; the second band's line-up
    this.scene = new Set(); this.sceneFull = true; this.sceneLeft = 0; this.recent = []; this.lastN = 0; this.t0 = 0; this.phrase = -1; this.smalls = 0;
  }
  get ready() { return this.srcs.size > 0; }

  /** the order the later instruments arrive in: shuffled once per voyage, bass and shaperbox always first */
  setSeed(seed) {
    const r = mulberry32((seed ^ 0x51ea) >>> 0), rest = BAND.filter((k) => !FIRST.includes(k));
    for (let i = rest.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [rest[i], rest[j]] = [rest[j], rest[i]]; }
    this.order = [...FIRST, ...rest];
  }

  /** src -> gain (the mixer's level for this cue) -> its own panner -> the shared low-pass; started later, all at once */
  add(key, src, gain) {
    const p = this.ctx.createStereoPanner(); p.pan.value = PLACE[DARK[key] || key][0];   // (a high-dread twin sits where its twin sits)
    src.connect(gain).connect(p).connect(this.lp);
    this.pans.set(key, p); this.srcs.set(key, src); (this.gains || (this.gains = new Map())).set(key, gain);
    this.st.set(key, { intro: 0, breath: 1, swell: 1, next: 8 + this.rnd() * 10, inScene: 0, ph: this.rnd() * 6.283 });
  }
  /** start every loaded stem on the same sample so they stay in time */
  start() { const when = this.ctx.currentTime + 0.15; this.t0 = when; for (const s of this.srcs.values()) s.start(when); }
  /** the band drops a beat (wonders/beat.js): at the next beat every stem jumps on by `beats` beats at the same instant, still locked
   *  together, and the phrase grid moves with them so the scenes keep changing on a phrase. A 6 ms dip on the bus hides the cut. */
  skipBeats(beats = 1) {
    if (!this.srcs.size || !this.gains || this.reversed) return false;
    const ctx = this.ctx, B = 60 / 99, T = ctx.currentTime, when = this.t0 + Math.ceil((T + 0.05 - this.t0) / B) * B, jump = beats * B;
    for (const [key, old] of this.srcs) {
      const len = old.buffer.duration, pos = (((when - this.t0) % len) + len) % len, ns = ctx.createBufferSource();
      ns.buffer = old.buffer; ns.loop = true; ns.playbackRate.value = old.playbackRate.value;
      ns.connect(this.gains.get(key)); ns.start(when, (pos + jump) % len);
      old.stop(when); this.srcs.set(key, ns);
    }
    this.t0 -= jump;
    const g = this.bus.gain, v = g.value;
    g.cancelScheduledValues(when - 0.01); g.setValueAtTime(v, when - 0.008); g.linearRampToValueAtTime(0.0001, when - 0.002); g.linearRampToValueAtTime(v, when + 0.004);
    return true;
  }
  /** the band backwards (systems/sights.js, the fog): every part that is heard now is turned round where it stands, at the levels it has; the
   *  parts that were silent stay silent (audio.js). readyReverse, once a frame beforehand, keeps the music from resting, brings in the whole band (a scene may
   *  have been one player, or nobody) and turns one part a call; true once they are all turned and well heard */
  heard() { return Object.keys(this.levels || {}).filter((k) => this.levels[k] > 0.004 && this.srcs.has(k)); }
  turned(key) {
    if (!this.rev) this.rev = new Map();
    if (!this.rev.has(key)) {
      const b = this.srcs.get(key).buffer, r = this.ctx.createBuffer(b.numberOfChannels, b.length, b.sampleRate);
      for (let c = 0; c < b.numberOfChannels; c++) { const d = Float32Array.from(b.getChannelData(c)); d.reverse(); r.copyToChannel(d, c); }
      this.rev.set(key, r);
    }
    return this.rev.get(key);
  }
  readyReverse() {
    this.awake = this.turning = 2; const k = this.heard().find((x) => !(this.rev && this.rev.has(x))); if (k) { this.turned(k); return false; }
    return this.loudness > 1.8;   // the whole band is about 3
  }
  reverse(on) {
    if (!on && !this.reversed) this.rev = null;   // made ready, and then not needed
    if (!this.srcs.size || !this.gains || on === !!this.reversed) return false;
    const ctx = this.ctx, keys = on ? this.heard() : [...this.reversed], bufs = new Map(keys.map((k) => [k, on ? this.turned(k) : this.fwd.get(k)])), when = ctx.currentTime + 0.05;
    if (on) this.fwd = new Map(keys.map((k) => [k, this.srcs.get(k).buffer]));
    for (const key of keys) {
      const old = this.srcs.get(key), len = old.buffer.duration, pos = (((when - this.t0) % len) + len) % len, ns = ctx.createBufferSource();
      ns.buffer = bufs.get(key); ns.loop = true; ns.playbackRate.value = old.playbackRate.value; ns.connect(this.gains.get(key));
      ns.start(when, on ? (len - pos) % len : pos); old.stop(when); this.srcs.set(key, ns);   // forwards again: where the band would be by now
    }
    if (on) this.reversed = new Set(keys); else { this.reversed = null; this.rev = null; this.fwd = null; }
    const g = this.bus.gain, v = g.value;
    g.cancelScheduledValues(when - 0.01); g.setValueAtTime(v, when - 0.008); g.linearRampToValueAtTime(0.0001, when - 0.002); g.linearRampToValueAtTime(v, when + 0.004);
    return true;
  }
  /** how loud the music of the sea is right now (the sum of the stems' levels as last set) */
  get loudness() { let n = 0; for (const v of Object.values(this.levels || {})) n += v; return n; }
  /** the Table's tune ending (2026-11-13): for `sec` seconds the Two Players' recordings play wherever you are, the guitar first and the
   *  violin answering, and every other part steps back */
  keepTune(sec = 75) { this.kept = sec; const L = sec - 14; this.fc.ep = { kind: 'G>V', clock: 0, end: L, on: [0, 7], off: [L, L] }; this.fc.phase = 'play'; }

  /** the next scene: after a full band a line-up of two or three, never one heard lately and sharing at most one player with the last */
  nextScene(on) {
    const full = new Set(on);
    // now and then nothing at all for a while (only the sea), or one instrument alone (never the drums on their own); never two
    // quiet stretches in a row
    const wasQuiet = !this.sceneFull && this.scene.size <= 1;
    if (on.length < 3) return !wasQuiet && on.length && this.rnd() < 0.15 ? { set: new Set(), full: false, len: 1 + Math.floor(this.rnd() * 2) } : { set: full, full: true, len: 4 };   // early on too: the two first stems are not a plain loop (review 12)
    if (!wasQuiet) {
      const r = this.rnd();
      if (r < 0.17) return { set: new Set(), full: false, len: 1 + Math.floor(this.rnd() * 3) };
      if (r < 0.37) {
        const solos = on.filter((k) => k !== 's1_drums');
        return { set: new Set([solos[Math.floor(this.rnd() * solos.length)]]), full: false, len: 2 + Math.floor(this.rnd() * 2) };
      }
    }
    const wantFull = !this.sceneFull && (this.smalls >= 2 || this.rnd() < 0.5);   // after one or two small line-ups, the whole band again
    if (wantFull) return { set: full, full: true, len: 3 + Math.floor(this.rnd() * 3) };
    const sizes = on.length === 3 ? [2] : [2, 3];
    let best = null, bestScore = -1;
    for (let tries = 0; tries < 40; tries++) {
      const size = sizes[Math.floor(this.rnd() * sizes.length)], pool = [...on], pick = new Set();
      while (pick.size < size) pick.add(pool.splice(Math.floor(this.rnd() * pool.length), 1)[0]);
      const shared = this.sceneFull ? 0 : [...pick].filter((k) => this.scene.has(k)).length;
      const score = (this.recent.includes(keyOf(pick)) ? 0 : 2) + (shared <= 1 ? 1 : 0) + this.rnd() * 0.5;
      if (score > bestScore) { best = pick; bestScore = score; }
    }
    return { set: best, full: false, len: 2 + Math.floor(this.rnd() * 3) };
  }
  setRate(r) { for (const s of this.srcs.values()) s.playbackRate.value = r; }

  /** how many instruments the quests have brought in so far */
  static count(quests) { return quests >= 1 ? Math.min(BAND.length, quests + 1) : 0; }

  /**
   * One frame. s: { quests (main goals done), open (0 by the shore .. 1 open sea), wind (0..1.3), stage (how much of
   * dread stage 1 is left, 0..1), battle (a fight with raiders is on) }. Returns the level (0..1) each stem should play at.
   */
  update(dt, s) {
    const d = dt * this.pace, T = this.ctx.currentTime;
    this.t += d;
    const n = SeaLayers.count(s.quests), on = this.order.filter((k) => this.srcs.has(k)).slice(0, n);
    // the whole band grows a little louder as it fills up, but stays in the background
    this.bg += ((n ? 0.5 + 0.04 * (n - 2) : 0) - this.bg) * (1 - Math.exp(-d / 20));
    this.open += ((s.open ?? 1) - this.open) * (1 - Math.exp(-dt / 8));   // eases down slowly by the shore
    // the swell: two slow waves; the music lifts on the crest and sinks (and darkens) in the trough
    const wave = 0.5 + 0.3 * Math.sin(this.t * 0.61) + 0.2 * Math.sin(this.t * 0.37 + 1.3);
    this.bus.gain.setTargetAtTime(0.82 + 0.18 * wave, T, 0.4);
    const wind = Math.min(1, s.wind || 0);
    // a fight: the battle layer comes in within a few seconds and lingers after; the filter opens a little (still muffled)
    this.battle += ((s.battle ? 1 : 0) - this.battle) * (1 - Math.exp(-d / (s.battle ? 2.5 : 7)));
    // dusk to daybreak: the night version takes over (once the first quest has brought music at all), over about 15 s
    const nightT = n >= 1 ? Math.max(0, Math.min(1, ((s.night || 0) - 0.35) / 0.4)) : 0;
    this.night += (nightT - this.night) * (1 - Math.exp(-d / 6));
    const nk = smooth(this.night);
    // inside Free Cays waters the night belongs to the lone guitar: the night band and pad fade away (~12 s) and leave the silence to it
    this.freecays += ((s.freecays || 0) - this.freecays) * (1 - Math.exp(-d / 10));
    const fk = smooth(Math.max(0, Math.min(1, this.freecays)));
    // stage 2: one of the upper parts rests now and then (never two at once, never the bass)
    this.s2next -= d;
    if (this.s2next <= 0) { if (this.s2rest) { this.s2rest = null; this.s2next = 25 + this.rnd() * 30; } else { this.s2rest = ['s2_drums', 's2_guitar', 's2_pluck'][Math.floor(this.rnd() * 3)]; this.s2next = 15 + this.rnd() * 20; } }
    // stage 3: the bell or the pluck rests now and then, longer than in stage 2 (the deeper, the emptier)
    this.s3next -= d;
    if (this.s3next <= 0) { if (this.s3rest) { this.s3rest = null; this.s3next = 20 + this.rnd() * 25; } else { this.s3rest = ['s3_bell', 's3_pluck'][Math.floor(this.rnd() * 2)]; this.s3next = 20 + this.rnd() * 25; } }
    // stage 5: the bell or the drums rests now and then, as in stage 3 (the drone never)
    this.s5next -= d;
    if (this.s5next <= 0) { if (this.s5rest) { this.s5rest = null; this.s5next = 20 + this.rnd() * 25; } else { this.s5rest = ['s5_bell', 's5_drums'][Math.floor(this.rnd() * 2)]; this.s5next = 20 + this.rnd() * 25; } }
    this.lp.frequency.setTargetAtTime(Math.max(800, (1500 + 1500 * wave) * (1 - 0.35 * wind) * (1 + 0.35 * this.battle)), T, 0.5);

    // scenes: a newcomer brings a full-band scene (long enough to hear it arrive); otherwise a new scene when the last has run out,
    // on the next phrase
    this.sceneLeft -= d;
    const phrase = Math.floor((T - this.t0) / PHRASE), onPhrase = phrase !== this.phrase;
    this.phrase = phrase;
    const kept = this.reversed || this.turning > 0; if (this.turning > 0) this.turning -= d;   // about to be turned round, or turned: the whole band, and nobody changes places
    if (kept) { if (!this.sceneFull && on.length) { this.scene = new Set(on); this.sceneFull = true; this.smalls = 0; } this.sceneLeft = Math.max(this.sceneLeft, 1); this.arp.hold = Math.max(this.arp.hold, 1); this.pl.hold = Math.max(this.pl.hold, 1); }
    if (this.battle > 0.5 && on.length && !this.sceneFull) { this.scene = new Set(on); this.sceneFull = true; this.sceneLeft = 2 * PHRASE; this.smalls = 0; }   // in a fight the whole band plays
    else if (on.length !== this.lastN) {
      this.lastN = on.length;
      this.scene = new Set(on); this.sceneFull = true; this.sceneLeft = on.length ? FADE_IN + 3 * PHRASE : 0; this.smalls = 0;
    } else if (on.length && this.sceneLeft <= 0 && (onPhrase || this.pace !== 1)) {
      const sc = this.nextScene(on);
      this.scene = sc.set; this.sceneFull = sc.full; this.sceneLeft = sc.len * PHRASE;
      this.smalls = sc.full ? 0 : this.smalls + 1;
      if (!sc.full) { this.recent.push(keyOf(sc.set)); if (this.recent.length > 4) this.recent.shift(); }
    }
    // the two arp takes: after holding for 2-7 phrases (chosen at random each time) the swap starts in the last moment of a phrase,
    // so the new take comes in on the downbeat. The leaving one fades out in 0.3 s; only then does the other fade in (0.5 s)
    const A = this.arp;
    const toNext = PHRASE - (((T - this.t0) % PHRASE) + PHRASE) % PHRASE;
    const swap = (S, alt) => {   // two takes of one part: hold min..min+span phrases, swap just before a phrase, never both at once
      S.hold -= d;
      if (S.hold <= 0 && this.srcs.has(alt) && (toNext < 0.35 || this.pace !== 1) && S.armed !== phrase) { S.armed = phrase; S.which = 1 - S.which; S.hold = (S.min + Math.floor(this.rnd() * S.span)) * PHRASE; }
      const a = S.which, b = 1 - a;
      S.m[b] = Math.max(0, S.m[b] - d / 0.3);
      if (S.m[b] === 0) S.m[a] = Math.min(1, S.m[a] + d / 0.5);
    };
    swap(A, ARP2);
    { // the pluck: three takes, one at a time; after 3-8 phrases it moves to another one at random (never the same twice in a row)
      const P = this.pl, takes = [0, this.srcs.has(PLUCK2) ? 1 : -1, this.srcs.has(PLUCK3) ? 2 : -1].filter((i) => i >= 0);
      P.hold -= d;
      if (P.hold <= 0 && takes.length > 1 && (toNext < 0.35 || this.pace !== 1) && P.armed !== phrase) {
        const others = takes.filter((i) => i !== P.which);
        P.armed = phrase; P.which = others[Math.floor(this.rnd() * others.length)]; P.hold = (P.min + Math.floor(this.rnd() * P.span)) * PHRASE;
      }
      const leaving = P.m.some((v, i) => i !== P.which && v > 0);
      for (let i = 0; i < 3; i++) if (i !== P.which) P.m[i] = Math.max(0, P.m[i] - d / 0.3);
      if (!leaving) P.m[P.which] = Math.min(1, P.m[P.which] + d / 0.5);   // the new take comes in only once the old one is gone
    }
    { // the night: the first band, the pad or the second band, switched on a phrase; calm seas favour the pad (it holds longer and comes
      // back sooner), wind the two bands. Never the same twice in a row
      const N = this.nm, calm = wind < 0.45, has2 = NIGHT2.every((k) => this.srcs.has(k)), hasPad = this.srcs.has(PAD), hasPiano = this.srcs.has(PIANO);
      N.hold -= d;
      if (nk > 0.5 && N.hold <= 0 && (onPhrase || this.pace !== 1)) {
        const opts = [0, ...(hasPad ? [1] : []), ...(has2 ? [2] : []), ...(hasPiano ? [3] : [])].filter((m) => m !== N.mode);
        if (opts.length) {
          const wt = opts.map((m) => (m === 1 ? (calm ? 2 : 0.6) : 1)), sum = wt.reduce((a, b) => a + b, 0);
          let r = this.rnd() * sum, i = 0; while (i < opts.length - 1 && (r -= wt[i]) > 0) i++;
          N.mode = opts[i];
          const len = N.mode === 3 ? 3 + this.rnd() * 4 : N.mode === 1 ? (calm ? 5 + this.rnd() * 5 : 2 + this.rnd() * 3) : (calm ? 2 + this.rnd() * 3 : 4 + this.rnd() * 5);
          N.hold = Math.floor(len) * PHRASE;
        }
      }
      if (nk < 0.1) { N.mode = 0; N.hold = Math.min(N.hold, (3 + Math.floor(this.rnd() * 3)) * PHRASE); }   // a night always opens with the first band
      for (let i = 0; i < 4; i++) N.w[i] += ((N.mode === i ? 1 : 0) - N.w[i]) * (1 - Math.exp(-d / 5));   // ~12 s to cross over
      // the second band's line-up: two or three of the four (now and then all four), changing every 2-4 phrases, never the same twice
      N.setHold -= d;
      if (N.setHold <= 0 && (onPhrase || this.pace !== 1)) {
        const r = this.rnd(), size = r < 0.15 ? 4 : r < 0.6 ? 3 : 2, last = [...N.set].sort().join();
        let pick;
        for (let tries = 0; tries < 12; tries++) { const pool = [...NIGHT2]; pick = new Set(); while (pick.size < size) pick.add(pool.splice(Math.floor(this.rnd() * pool.length), 1)[0]); if ([...pick].sort().join() !== last) break; }
        N.set = pick; N.setHold = (2 + Math.floor(this.rnd() * 3)) * PHRASE;
      }
    }
    { // the Free Cays night episodes: silence 25-65 s, then guitar alone / violin alone / both / one joins the other (and the first sometimes leaves)
      // The guitar is Teo's and the violin Ilse's (the Two Players, systems/lullaby.js): near them the silences are short and he starts, she finishes.
      const P = s.players, near = P ? P.near : 0;
      // the guitar kept aboard after the tune (systems/endgame.js, s.guitar): at night it plays wherever the ship is, alone, with short rests
      // (placeholder: Teo's fc_night until its own tune comes)
      const gu = (s.guitar || 0) > 0.5 && nk > 0.5;
      const F = this.fc, ok = (this.kept > 0 || (fk > 0.6 && nk > 0.5) || gu) && FC.every((k) => this.srcs.has(k));
      if (!ok) { F.ep = null; F.want = [0, 0]; if (F.phase !== 'rest') F.phase = 'out'; if (F.phase === 'rest') F.t = Math.min(F.t, 14); }
      else if (F.phase === 'rest') {
        F.t -= d; if (near > 0.5) F.t = Math.min(F.t, 12); if (gu) F.t = Math.min(F.t, 5);
        if (F.t <= 0) {
          const kinds = ['G', 'V', 'B', 'G>V', 'V>G', 'G>V>', 'V>G>'].filter((x) => !F.last.includes(x));
          const kind = gu && fk <= 0.6 && !(this.kept > 0) ? 'G' : near > 0.5 ? (F.last.includes('G>V') ? 'B' : 'G>V') : kinds[Math.floor(this.rnd() * kinds.length)], L = 28 + this.rnd() * 32, dl = 9 + this.rnd() * 14;
          // on / off times (seconds from the start) per voice [guitar, violin]; a trailing ">" means the first voice leaves while the second stays
          const ep = { kind, clock: 0, end: L, on: [0, 0], off: [L, L] };
          if (kind === 'G') ep.on[1] = ep.off[1] = -1;
          else if (kind === 'V') ep.on[0] = ep.off[0] = -1;
          else if (kind === 'B') ep.on[this.rnd() < 0.5 ? 1 : 0] = 2 + this.rnd() * 6;
          else { const lead = kind[0] === 'G' ? 0 : 1, join = 1 - lead; ep.on[join] = dl; if (kind.endsWith('>')) { ep.off[lead] = dl + 10 + this.rnd() * 12; ep.end = Math.max(L, ep.off[lead] + 12); ep.off[join] = ep.end; } }
          F.ep = ep; F.phase = 'play'; F.last.push(kind); if (F.last.length > 2) F.last.shift();
        }
      } else if (F.phase === 'play' && F.ep) {
        F.ep.clock += d;
        for (let i = 0; i < 2; i++) F.want[i] = F.ep.on[i] >= 0 && F.ep.clock >= F.ep.on[i] && F.ep.clock < F.ep.off[i] ? 1 : 0;
        if (F.ep.clock >= F.ep.end) { F.want = [0, 0]; F.phase = 'out'; }
      }
      if (F.phase === 'out') F.want = [0, 0];
      for (let i = 0; i < 2; i++) F.k[i] = Math.max(0, Math.min(1, F.k[i] + (F.want[i] ? d / (i ? 18 : 16) : -d / (i ? 22 : 20))));   // slow in, slower out
      if (F.phase === 'out' && F.k[0] <= 0 && F.k[1] <= 0) { F.phase = 'rest'; F.t = 25 + this.rnd() * 40; }
    }
    const out = {};
    for (const k of LAYERS) {
      const st = this.st.get(k);
      if (!st || k === ARP2 || k === PLUCK2 || k === PLUCK3) continue;   // the second arp and second pluck follow their part's slot (below)
      if (on.includes(k)) st.intro = Math.min(1, st.intro + d / FADE_IN);
      if (STAGE2.includes(k) || STAGE3.includes(k) || STAGE5.includes(k)) {
        const s5 = STAGE5.includes(k), s3 = s5 || STAGE3.includes(k), restT = (s5 ? this.s5rest : s3 ? this.s3rest : this.s2rest) === k ? 0 : 1;   // (s3: stage 3 or 5, the deep ones that keep playing at night)
        st.inScene += (restT - st.inScene) * (1 - Math.exp(-d / 3));
        st.next -= d;
        if (st.next <= 0) { st.swell = 0.75 + 0.25 * this.rnd(); st.next = 10 + this.rnd() * 15; }
        st.breath += (st.swell - st.breath) * (1 - Math.exp(-d / 5));
        const [home, wander, sp] = PLACE[k];
        this.pans.get(k).pan.setTargetAtTime(Math.max(-0.9, Math.min(0.9, home + wander * Math.sin(this.t * sp * 6.283 + st.ph))), T, 1);
        out[k] = (n >= 1 ? 1 : 0) * ((s5 ? s.stage5 : s3 ? s.stage3 : s.stage2) || 0) * st.inScene * st.breath * 0.8 * (0.4 + 0.6 * this.open)
          * (1 - nk * fk)   // on a Free Cays night the Two Players have the water to themselves (review 14)
          * (s3 ? 1 : this.srcs.has('nd_shaperbox') ? 1 - nk : k === 's2_drums' ? 1 - 0.7 * nk : 1);   // at night stage 2 steps aside for the night band at high dread (nd_*); without it, only its drums rest (review 15)
        continue;
      }
      if (FC.includes(k)) {   // the Free Cays night: this voice's level follows the episode (see below)
        const i = FC.indexOf(k), F = this.fc;
        const [home, wander, sp] = PLACE[k];
        const drift = home + wander * Math.sin(this.t * sp * 6.283 + st.ph), there = s.players ? (i ? s.players.vPan : s.players.gPan) : drift, nr = s.players ? s.players.near : 0;
        this.pans.get(k).pan.setTargetAtTime(s.steer != null ? s.steer : Math.max(-0.9, Math.min(0.9, drift + (there - drift) * nr)), T, s.steer != null ? 0.6 : 2);   // near them: from where each of them sits; lost in fog with the tune known: from the way out (L9)
        out[k] = smooth(F.k[i]) * (1 - 0.16 * smooth(F.k[1 - i])) * (this.kept > 0 ? 1 : nk * Math.max(fk, i ? 0 : Math.min(1, s.guitar || 0)) * Math.max(s.stage ?? 1, s.lull || 0, s.guitar || 0) * (0.4 + 0.6 * this.open));   // the kept guitar: its voice anywhere (systems/endgame.js)   // a little lower when both play; the Cays' quiet keeps them playing
        continue;
      }
      if (k === PIANO) {   // the night piano, alone, while its turn holds
        const [home, wander, sp] = PLACE[k];
        this.pans.get(k).pan.setTargetAtTime(s.steer != null ? s.steer : home + wander * Math.sin(this.t * sp * 6.283 + st.ph), T, s.steer != null ? 0.6 : 2);
        out[k] = nk * (1 - fk) * smooth(Math.max(0, Math.min(1, this.nm.w[3]))) * (s.stage ?? 1) * (0.4 + 0.6 * this.open) * Math.min(1, this.bg / 0.66);
        continue;
      }
      if (k === PAD) {   // the night pad, in place of the night band while it holds
        const [home, wander, sp] = PLACE[k];
        this.pans.get(k).pan.setTargetAtTime(s.steer != null ? s.steer : home + wander * Math.sin(this.t * sp * 6.283 + st.ph), T, s.steer != null ? 0.6 : 2);
        out[k] = nk * (1 - fk) * smooth(Math.max(0, Math.min(1, this.nm.w[1]))) * 0.95 * (s.stage ?? 1) * (0.4 + 0.6 * this.open) * Math.min(1, this.bg / 0.66);   // as full as the day band is by now
        continue;
      }
      if (NIGHT2.includes(k)) {   // the second night band: its line-up comes and goes, and each part swells louder and quieter
        const N = this.nm;
        st.inScene += ((N.set.has(k) ? 1 : 0) - st.inScene) * (1 - Math.exp(-d / 4));
        st.next -= d;
        if (st.next <= 0) { st.swell = 0.55 + 0.45 * this.rnd(); st.next = 8 + this.rnd() * 10; }
        st.breath += (st.swell - st.breath) * (1 - Math.exp(-d / 5));
        const [home, wander, sp] = PLACE[k];
        this.pans.get(k).pan.setTargetAtTime(s.steer != null ? s.steer : Math.max(-0.9, Math.min(0.9, home + wander * Math.sin(this.t * sp * 6.283 + st.ph))), T, s.steer != null ? 0.6 : 1);   // steer: the way out of the fog (L9)
        const bellWait = k === 'n2_bell' ? 1 - smooth(Math.min(1, N.w[0] * 3)) : 1;   // its bell waits until the first band's bell has gone
        out[k] = nk * (1 - fk) * smooth(Math.max(0, Math.min(1, N.w[2]))) * st.inScene * st.breath * bellWait * (s.stage ?? 1) * (0.4 + 0.6 * this.open) * Math.min(1, this.bg / 0.66);
        continue;
      }
      if (DARK[k]) {   // the night band at high dread: its twin's moves, weighed by stage 2 (in stage 2 the second band's turn is its turn too)
        st.next -= d;
        if (st.next <= 0) { st.swell = 0.7 + 0.3 * this.rnd(); st.next = 12 + this.rnd() * 16; }
        st.breath += (st.swell - st.breath) * (1 - Math.exp(-d / 6));
        const [home, wander, sp] = PLACE[DARK[k]];
        this.pans.get(k).pan.setTargetAtTime(s.steer != null ? s.steer : Math.max(-0.9, Math.min(0.9, home + wander * Math.sin(this.t * sp * 6.283 + st.ph))), T, s.steer != null ? 0.6 : 1);
        const w = this.nm.w, turn = k === 'nd_pad' ? w[1] : w[0] + w[2] + w[3];
        out[k] = nk * (1 - fk) * (k === 'nd_pad' ? 0.95 : st.breath) * (s.stage2 || 0) * (0.4 + 0.6 * this.open) * smooth(Math.max(0, Math.min(1, turn))) * Math.min(1, this.bg / 0.66);
        continue;
      }
      if (NIGHT.includes(k)) {   // the night version: all four, breathing gently, while the band rests
        st.next -= d;
        if (st.next <= 0) { st.swell = 0.7 + 0.3 * this.rnd(); st.next = 12 + this.rnd() * 16; }
        st.breath += (st.swell - st.breath) * (1 - Math.exp(-d / 6));
        const [home, wander, sp] = PLACE[k];
        this.pans.get(k).pan.setTargetAtTime(s.steer != null ? s.steer : Math.max(-0.9, Math.min(0.9, home + wander * Math.sin(this.t * sp * 6.283 + st.ph))), T, s.steer != null ? 0.6 : 1);   // steer: the way out of the fog (L9)
        out[k] = nk * (1 - fk) * st.breath * 1.0 * (s.stage ?? 1) * (0.4 + 0.6 * this.open) * smooth(Math.max(0, Math.min(1, this.nm.w[0]))) * (k === 'n1_bell' ? 1 - smooth(Math.min(1, this.nm.w[2] * 3)) : 1) * Math.min(1, this.bg / 0.66);   // only while the first band holds the night; its bell steps aside for the second band's; early nights no fuller than early days (review 3)   // as present as the day band (the stems are mastered quieter); steps aside for the pad
        continue;
      }
      if (k === COUNTER) {   // rare: rest a long while, fade in over ~12 s on a phrase, play 3-5 phrases, fade out over ~14 s
        const C = this.counter, ok = n >= 4 && nk < 0.3 && this.battle < 0.3 && this.scene.size >= 2;
        if (C.phase === 'rest') { C.t -= d; if (C.t <= 0 && ok && (onPhrase || this.pace !== 1)) { C.phase = 'in'; C.len = (3 + Math.floor(this.rnd() * 3)) * PHRASE; } }
        else if (C.phase === 'in') { C.k = Math.min(1, C.k + d / 12); if (!ok) C.phase = 'out'; else if (C.k >= 1) { C.phase = 'hold'; C.t = C.len; } }
        else if (C.phase === 'hold') { C.t -= d; if (C.t <= 0 || !ok) C.phase = 'out'; }
        else { C.k = Math.max(0, C.k - d / 14); if (C.k <= 0) { C.phase = 'rest'; C.t = 150 + this.rnd() * 150; } }
        const [home, wander, sp] = PLACE[k];
        this.pans.get(k).pan.setTargetAtTime(Math.max(-0.9, Math.min(0.9, home + wander * Math.sin(this.t * sp * 6.283 + st.ph))), T, 1);
        out[k] = smooth(C.k) * 0.9 * this.bg * (s.stage ?? 1) * (0.4 + 0.6 * this.open) * (1 - nk);
        continue;
      }
      if (k === BATTLE) {   // not part of the scenes: only the fight brings it in, on top of whatever the band plays
        const [home, wander, sp] = PLACE[k];
        this.pans.get(k).pan.setTargetAtTime(home + wander * Math.sin(this.t * sp * 6.283 + st.ph), T, 1);
        out[k] = smooth(this.battle) * 0.7 * Math.max(0.5, s.stage ?? 1) * (0.4 + 0.6 * this.open);
        continue;
      }
      // in or out of the scene: a few seconds to come and go (a small line-up plays a little louder than one voice in the full band)
      const inT = this.scene.has(k) ? (this.sceneFull ? 1 : this.scene.size === 1 ? 1.35 : 1.25) : 0;
      st.inScene += (inT - st.inScene) * (1 - Math.exp(-d / (inT > st.inScene ? 2.5 : 3.5)));
      st.next -= d;
      if (st.next <= 0) { st.swell = 0.75 + 0.25 * this.rnd(); st.next = 10 + this.rnd() * 15; }   // and a gentle swell up or down
      st.breath += (st.swell - st.breath) * (1 - Math.exp(-d / 5));
      const [home, wander, sp] = PLACE[k];
      const pan = home + wander * (Math.sin(this.t * sp * 6.283 + st.ph) * 0.7 + Math.sin(this.t * sp * 14.4 + st.ph * 1.7) * 0.3);
      this.pans.get(k).pan.setTargetAtTime(Math.max(-0.9, Math.min(0.9, pan)), T, 1);
      out[k] = smooth(st.intro) * st.inScene * st.breath * this.bg * (s.stage ?? 1) * (0.4 + 0.6 * this.open) * (1 - nk);   // the band rests at night
      if (k === 's1_pluck') {   // the pluck's slot, shared by its three takes (only one sounds at a time)
        for (const [key, i] of [[PLUCK2, 1], [PLUCK3, 2]]) if (this.pans.has(key)) { out[key] = out[k] * this.pl.m[i]; this.pans.get(key).pan.setTargetAtTime(Math.max(-0.9, Math.min(0.9, pan)), T, 1); }
        out[k] *= this.pl.m[0];
      }
      if (k === 's1_guitar' && this.pans.has(ARP2)) {   // the guitar's slot, split between the two takes (never both at once)
        out[ARP2] = out[k] * A.m[1]; out[k] *= A.m[0];
        this.pans.get(ARP2).pan.setTargetAtTime(Math.max(-0.9, Math.min(0.9, pan)), T, 1);
      }
    }
    // the tune is kept: the other parts step back while the Two Players play (keepTune), and come back slowly after
    this.keptK = Math.max(0, Math.min(1, (this.keptK || 0) + (this.kept > 0 ? d / 6 : -d / 12))); if (this.kept > 0) this.kept -= d;
    if (this.keptK > 0) for (const k in out) if (!FC.includes(k)) out[k] *= 1 - this.keptK;
    // the music rests (owner, 2026-12-04: "the music shouldn't play the whole time, especially not later in the dread stages; I want some
    // pauses in between so only the sfx can be heard"): all the sea's music plays for a while, fades out (~12 s) and leaves only the sea,
    // the weather and the effects, then fades back in (~15 s). The deeper the dread, the shorter the music and the longer the silence:
    // in the bright sea about 2.5-4.5 minutes of music to 30-60 s of rest; at the top of the dread 50-110 s of music to 1.5-3 minutes of
    // rest. Never in a fight (the battle layer and the band come back), never while the tune steers you out of the fog (L9), never over
    // the Free Cays' players (they keep their own silences) or the kept tune
    { const R = this.rest, dk = smooth(Math.max(0, Math.min(1, ((s.dread || 0) - 0.2) / 0.75))), hold = (this.awake = Math.max(0, (this.awake || 0) - d)) > 0 || !!this.reversed || this.battle > 0.3 || s.steer != null || this.kept > 0;
      R.t -= d;
      if (on.length !== R.lastN) { R.lastN = on.length; if (!R.on) { R.on = true; } R.t = Math.max(R.t, FADE_IN + 3 * PHRASE); }   // a newcomer is heard arrive
      if (hold) { if (!R.on) R.on = true; R.t = Math.max(R.t, 40); }
      else if (R.t <= 0) {
        R.on = !R.on;
        const r = this.rnd();
        R.t = R.on ? (150 + 120 * r) * (1 - dk) + (50 + 60 * r) * dk : (30 + 30 * r) * (1 - dk) + (90 + 90 * r) * dk;
      }
      R.k = Math.max(0, Math.min(1, R.k + (R.on ? d / 15 : -d / 12)));
      const g = smooth(R.k);
      for (const k in out) if (k !== BATTLE && !FC.includes(k)) out[k] *= g;
    }
    this.levels = out;
    return out;
  }
}

// The tavern in every harbour: four stems from the same session (99 BPM, 38.8 s, through HOIST, gently), muffled as if
// heard through the wall. Inside the tavern (its tab, or the dice game) they play softly with the highs filtered away;
// elsewhere in the harbour they are fainter and duller still, music from down the street. All four start together.
export const TAVERN = ['tav_bass', 'tav_shaperbox', 'tav_pluck', 'tav_drums'];
const TAV_PAN = { tav_bass: 0, tav_shaperbox: -0.25, tav_pluck: 0.3, tav_drums: 0.05 };

export class Tavern {
  constructor(ctx, out) {
    this.ctx = ctx;
    // two low-passes in a row (24 dB/oct): the high notes stay behind the wall
    this.lp1 = ctx.createBiquadFilter(); this.lp1.type = 'lowpass'; this.lp1.Q.value = 0.6;
    this.lp2 = ctx.createBiquadFilter(); this.lp2.type = 'lowpass'; this.lp2.Q.value = 0.6;
    this.lp1.frequency.value = this.lp2.frequency.value = 600;
    this.lp1.connect(this.lp2).connect(out);
    this.srcs = new Map();
    this.k = 0; this.near = 0;
  }
  get ready() { return this.srcs.size > 0; }
  add(key, src, gain) { const p = this.ctx.createStereoPanner(); p.pan.value = TAV_PAN[key] || 0; src.connect(gain).connect(p).connect(this.lp1); this.srcs.set(key, src); }
  start() { const when = this.ctx.currentTime + 0.15; for (const s of this.srcs.values()) s.start(when); }
  setRate(r) { for (const s of this.srcs.values()) s.playbackRate.value = r; }

  /** where: 0 away from any harbour, 0.35 in the harbour, 1 inside the tavern. Returns how loud each stem plays and how present the tavern is (0..1) */
  update(dt, where) {
    this.k += (where - this.k) * (1 - Math.exp(-dt / (where > this.k ? 1.2 : 0.8)));
    const inside = Math.max(0, (this.k - 0.35) / 0.65), T = this.ctx.currentTime;
    const cut = 380 + 820 * inside;   // about 400 Hz from the street, 1.2 kHz inside: still muffled
    this.lp1.frequency.setTargetAtTime(cut, T, 0.3); this.lp2.frequency.setTargetAtTime(cut * 1.15, T, 0.3);
    const lv = this.k < 0.01 ? 0 : 0.3 + 0.12 * inside;   // quiet: the room, not a concert; heard from the street now (review 6: it was 0.12 + 0.3)
    const out = {}; for (const k of TAVERN) out[k] = this.k > 0.01 ? lv * Math.min(1, this.k / 0.35) : 0;
    return { levels: out, presence: Math.min(1, this.k / 0.35) * (0.6 + 0.4 * inside) };
  }
}

// The hut's theme (dread stage 4, THE DEEP, through HOIST): pluck, sub drone and drums, and nothing else. It comes in
// slowly as you sail up to the hut the first time and plays inside; after that first visit, once you have sailed well away, the
// normal music returns and the theme is never heard there again (main.js: hutMusicTarget). All four start with the rest.
export const HUT = ['s4_pluck', 's4_drone', 's4_drums'];
const HUT_PAN = { s4_pluck: 0.35, s4_drone: 0, s4_drums: -0.15 };

export class HutMusic {
  constructor(ctx, out) {
    this.ctx = ctx;
    this.lp = ctx.createBiquadFilter(); this.lp.type = 'lowpass'; this.lp.frequency.value = 2400; this.lp.Q.value = 0.5;
    this.lp.connect(out);
    this.srcs = new Map(); this.k = 0;
  }
  get ready() { return this.srcs.size > 0; }
  add(key, src, gain) { const p = this.ctx.createStereoPanner(); p.pan.value = HUT_PAN[key] || 0; src.connect(gain).connect(p).connect(this.lp); this.srcs.set(key, src); }
  start() { const when = this.ctx.currentTime + 0.15; for (const s of this.srcs.values()) s.start(when); }
  /** target 0..1 (how close to the hut, 1 inside). Slow: about 15 s to come in, 20 s to go. Returns levels and how present it is */
  update(dt, target) {
    this.k += (target - this.k) * (1 - Math.exp(-dt / (target > this.k ? 5 : 7)));
    const k = smooth(Math.max(0, Math.min(1, this.k))), out = {};
    for (const key of HUT) out[key] = this.k > 0.002 ? k * 0.9 : 0;
    return { levels: out, presence: k };
  }
}
