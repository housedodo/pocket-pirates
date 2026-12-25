// Audio: real files in public/audio/<cue>.ogg|mp3|wav win; any cue without a file is
// synthesised on the fly (src/synth.js), so the game always has sound.
// See docs/AUDIO.md for the cue list and design notes.
import { canSynth, synth } from './synth.js';
import { PIECES } from './brokenband.js';
import { SeaLayers, LAYERS, Tavern, TAVERN, HutMusic, HUT } from './layers.js';
import { smoothstep } from './util.js';
import { stageOf } from './palette.js';
/** where each music stage fades (dread): stage 1 full to [0], gone at [1]; stage 2 gone between [2] and [3]; stage 3 between [4] and [5];
 *  then silence, and stage 5 (s5_*) in from [6], full at [7] (only at the very top, owner 2026-12-04).
 *  By the far water alone (palette.js seaDread, 2026-12-25) dread 0.36 is about 1760 units from Tama, 0.45 about 1880, 0.52 about 1970, 0.64 about 2080. */
export const MUSIC_BANDS = [0.36, 0.45, 0.52, 0.64, 0.78, 0.9, 0.94, 0.99];

// Master switch for all sound (files in public/audio/, else the synthesised fallback).
const VARY = new Set(['buy', 'cast', 'bite', 'catch', 'card']);   // one-shots that come in runs: a little pitch drift each time

export const CUES = {
  loops: [
    'sea', 'rain', 'rain_2', 'rain_storm', 'gulls', 'coast', 'forest', 'rustling_dark',   // wind, the stage ambience amb_1..5, amb_night and oars were removed
    ...LAYERS,   // stage 1 on open sea: one instrument more with every quest (src/layers.js)
    ...TAVERN,   // the harbour tavern, muffled through the wall
    ...HUT,      // the hut's theme, on the first visit
  ],
  // only these effects play. Every other effect the game asks for (splash, treasure, cannon, horn ...) is silent on purpose:
  // it is not listed, so it is never loaded and never synthesised. Add a name back here (and its file) to bring one back.
  oneShots: ['ui', 'dig', 'buy', 'pause', 'chapter', 'fail', 'success', 'card', 'roll_d6', 'roll_d20', 'cast', 'bite', 'catch',
    'thunder', 'oar', 'bell', 'deepbell',
    'strike', 'strike_gold', 'strike_miss', 'stone', 'find', 'fog_note', 'dark_drone'],   // tones (TONES below): synthesised notes, no file   // oar: one soft stroke while rowing (synthesised)   // thunder: the recorded distant roll (with rain)   // bell: Tama's noon bell, one stroke of the band's bell (s1_bell), owner 2026-11-14   // deepbell: the Bell Below thread's strokes (the owner's church bell, 2026-11-15)
};
/** the tones: soft bell-like notes made at the moment they play (`chime`), never a file. Each is a cue like any other: listed in
 *  `CUES.oneShots`, on the mixer's Effects row, and in docs/AUDIO.md. A row is a chord or a run: [freq, dur, vol, delay ms] */
export const TONES = {
  strike: [[660, 0.35, 0.07, 0]],                                   // the bite ring: a strike on the mark
  strike_gold: [[880, 0.35, 0.07, 0]],                              // ... on the gold
  strike_miss: [[196, 0.3, 0.06, 0]],                               // ... a miss
  stone: [[1180, 0.35, 0.09, 0], [1530, 0.25, 0.05, 0]],            // the spade on stone (the dig)
  find: [[523, 0.9, 0.12, 0], [659, 0.9, 0.12, 90], [784, 0.9, 0.12, 180]],   // the dig finds the chest
  fog_note: [[349.23, 1.6, 0.2, 0]],                                // the Music out of the Fog: one of three notes (`freq` names it; thread_mods.js)
};
const tick = () => new Promise((r) => setTimeout(r, 0));

export class AudioBus {
  constructor() {
    this.ctx = null;
    this.buffers = new Map();
    this.loops = new Map();
    this.whisperTimer = 8;
    this.lastStage = 0;
    this.muted = false;
    this.musicOn = true;
    this.ready = false;
    this.studioDuck = 0; this.studioDuckAmb = 0;   // the sound studio hushes the game's own music / ambience while a placement plays
    this.musicRate = 1;      // a thread (the Music out of the Fog) can leave the music a little flat
    this.userVol = { music: 1, amb: 1, sfx: 1 };   // the player's own sliders in the pause menu (0..1), on top of the mix
    this.vol = {};           // per-cue volume (1 = as authored): public/audio/volumes.json, then the mixer's local overrides
    this.preview = null;     // mixer: a loop being auditioned on its own
    this.level = {};         // the level each loop is currently asked to play at (for the mixer's meters)
    this.layerSeed = 0;      // the voyage's seed: the order the stage-1 instruments arrive in
    this.layerPace = 1;      // test flag (?dev=1&musicpace=4): the stage-1 layers move this many times faster
    this.rainMix = 0; this.rainMixT = 0; this.rainSwap = 30;   // the two light-rain recordings cross-fade slowly so the rain never repeats
    this.thunderT = 20; this.lastThunder = -99;                // distant thunder now and then in strong rain
  }
  v(key) { return this.vol[key] != null ? this.vol[key] : 1; }
  setVol(key, x) { this.vol[key] = x; }

  setMuted(m) {
    this.muted = m;
    if (this.master) this.master.gain.value = m ? 0 : 0.8 * this.v('_master') * (1 - (this.hushK || 0));
  }
  /** 0..1: everything goes quiet (the glimpse, glimpse.js) */
  hush(k) { if (k === (this.hushK || 0)) return; this.hushK = k; if (this.master) this.master.gain.value = this.muted ? 0 : 0.8 * this.v('_master') * (1 - k); }
  setMusic(on) {
    this.musicOn = on;
    if (this.musicBus) this.musicBus.gain.value = on ? 0.6 * this.v('_music') * this.userVol.music : 0;
  }
  /** the player's sliders: kind 'music' | 'amb' | 'sfx', x 0..1 */
  setUserVol(kind, x) {
    this.userVol[kind] = x;
    if (kind === 'music') this.setMusic(this.musicOn);
    else { const b = kind === 'amb' ? this.ambBus : this.sfxBus; if (b) b.gain.value = x; }
  }
  setPaused(p) {
    if (!this.ctx) return;
    this.pauseWant = p;
    if (p) setTimeout(() => { if (this.pauseWant && this.ctx) this.ctx.suspend(); }, 250);   // let the pause blip sound first
    else this.ctx.resume();
  }

  async start() {
    if (this.ctx) return;
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return;
    this.ctx = new AC();
    this.master = this.ctx.createGain();
    this.master.gain.value = this.muted ? 0 : 0.8;
    { const lim = this.ctx.createDynamicsCompressor(); lim.threshold.value = -6; lim.ratio.value = 12; lim.attack.value = 0.003; lim.release.value = 0.25; lim.knee.value = 3;
      this.master.connect(lim).connect(this.ctx.destination); }   // a safety net only: a storm, thunder and the band together could reach the top (review 8)
    this.musicBus = this.ctx.createGain();
    this.musicBus.gain.value = this.musicOn ? 0.6 : 0;
    this.musicBus.connect(this.master);
    this.seaMusic = this.ctx.createGain(); this.bandCut = this.ctx.createGain(); this.seaMusic.connect(this.bandCut).connect(this.musicBus);   // the music of the sea (stage loops and layers): ducks while the tavern plays
    this.tavern = new Tavern(this.ctx, this.musicBus);
    this.hut = new HutMusic(this.ctx, this.musicBus); this.tavPresence = 0; this.hutPresence = 0;
    this.layers = new SeaLayers(this.ctx, this.seaMusic); this.layers.setSeed(this.layerSeed); this.layers.pace = this.layerPace;
    this.ambBus = this.ctx.createGain(); this.ambBus.gain.value = this.userVol.amb; this.ambBus.connect(this.master);   // sea, gulls, rain, coast, forest
    this.sfxBus = this.ctx.createGain(); this.sfxBus.gain.value = this.userVol.sfx; this.sfxBus.connect(this.master);   // one-shot effects

    if (window.__VOLUMES) Object.assign(this.vol, window.__VOLUMES);   // the single-file build carries its own
    else try { const r = await fetch('audio/volumes.json'); if (r.ok && !(r.headers.get('content-type') || '').includes('text/html')) Object.assign(this.vol, await r.json()); } catch (e) { /* no volumes file */ }
    try { Object.assign(this.vol, JSON.parse(localStorage.getItem('pocket-pirates-mixer') || '{}')); } catch (e) { /* storage blocked */ }
    this.setMuted(this.muted); this.setMusic(this.musicOn);
    // one-shots first (cheap), then ambience, then music, yielding between cues so the game stays smooth
    const order = [...CUES.oneShots, 'sea', 'rain', 'rain_2', 'rain_storm', 'gulls', 'coast', 'forest', 'rustling_dark', ...LAYERS, ...TAVERN, ...HUT];
    for (const k of order) {
      await this.load(k);
      if (CUES.loops.includes(k)) this.startLoop(k);
      await tick();
    }
    this.layers.start();   // the stage-1 stems all start on the same sample (they waited silently until every one had loaded)
    this.tavern.start();
    this.load('bk_band');   // the ten broken seconds (breakBand); last, nobody waits for it
    this.hut.start();
    this.ready = true;
  }

  async load(key) {
    if (TONES[key]) return;   // a tone is made when it plays, never loaded
    const inl = window.__AUDIO && window.__AUDIO[key];   // single-file build: sounds are inlined
    if (inl) { try { this.buffers.set(key, await this.ctx.decodeAudioData(await (await fetch(inl)).arrayBuffer())); return; } catch (e) { /* fall through */ } }
    for (const ext of window.__AUDIO ? [] : ['ogg', 'mp3', 'wav']) {   // a single-file build carries every file it has: a cue that is not inlined is synthesised, never fetched
      try {
        const res = await fetch(`audio/${key}.${ext}`);
        if (!res.ok) continue;
        if ((res.headers.get('content-type') || '').includes('text/html')) continue; // dev-server fallback page
        const buf = await this.ctx.decodeAudioData(await res.arrayBuffer());
        this.buffers.set(key, buf);
        return;
      } catch (e) { /* missing or undecodable: fall through */ }
    }
    if (canSynth(key)) {
      try { this.buffers.set(key, synth(this.ctx, key)); } catch (e) { console.warn('synth failed', key, e); }
    }
  }

  startLoop(key) {
    const buf = this.buffers.get(key);
    if (!buf || this.loops.has(key)) return;
    const src = this.ctx.createBufferSource();
    src.buffer = buf; src.loop = true;
    const gain = this.ctx.createGain();
    gain.gain.value = 0;
    if (key === 'gulls') {   // far away they are dull and thin; the closer you get, the clearer (low-pass opens with level)
      const lp = this.ctx.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 900; lp.Q.value = 0.4;
      const env = this.ctx.createGain(); env.gain.value = 0;   // the colony comes and goes (see driftGulls)
      src.connect(lp).connect(gain).connect(env).connect(this.ambBus);
      this.tone = lp; this.gullEnv = env; this.gullOn = false; this.gullSwitch = 3 + Math.random() * 6;
    } else if (key === 'rustling_dark') {   // its own slow pan (see rustle)
      const pn = this.ctx.createStereoPanner(); src.connect(gain).connect(pn).connect(this.ambBus); this.rustlePan = pn;
    } else if (LAYERS.includes(key)) this.layers.add(key, src, gain);   // its own panner, the shared low-pass; started with the others
    else if (TAVERN.includes(key)) this.tavern.add(key, src, gain);
    else if (HUT.includes(key)) this.hut.add(key, src, gain);
    else src.connect(gain).connect(key.startsWith('music_') ? this.seaMusic : this.ambBus);
    if (!LAYERS.includes(key) && !TAVERN.includes(key) && !HUT.includes(key)) src.start();
    this.loops.set(key, gain);
    (this.srcs || (this.srcs = new Map())).set(key, src);
    if (this.isMusic(key) && this.musicRate !== 1) src.playbackRate.value = this.musicRate;
  }

  has(key) { return this.buffers.has(key); }

  /** every music loop at this playback rate (1 = as authored; 0.944 = one semitone flat) */
  setMusicRate(r) { this.musicRate = r; if (this.srcs) for (const [k, src] of this.srcs) if (this.isMusic(k)) src.playbackRate.value = r; }
  /** the band drops a beat (wonders/beat.js): only while the music runs at its own speed (a changed rate moves the beat off the grid) */
  skipBeats(n = 1) {
    if (!this.ctx || !this.layers || !this.layers.ready || this.musicRate !== 1) return false;
    if (!this.layers.skipBeats(n)) return false;
    if (this.srcs) for (const [k, src] of this.layers.srcs) this.srcs.set(k, src);   // the new sources (setMusicRate reaches them)
    return true;
  }
  isMusic(k) { return k.startsWith('music_') || LAYERS.includes(k) || TAVERN.includes(k) || HUT.includes(k); }

  /** every frame, sailing or ashore. where: 0 at sea, 0.35 in a harbour, 1 inside its tavern (or at its dice table) */
  tavernUpdate(dt, where) {
    if (!this.ctx || !this.tavern.ready) return;
    const t = this.tavern.update(dt, where);
    this.tavPresence = t.presence;
    for (const k of TAVERN) this.setLoop(k, t.levels[k] * (1 - this.hutPresence));
    this.seaMusic.gain.setTargetAtTime((1 - 0.9 * t.presence) * (1 - this.hutPresence), this.ctx.currentTime, 0.5);   // the sea's music steps aside
  }
  /** every frame: target 0..1, how much the hut's theme should play (main.js: hutMusicTarget). While it plays, nothing else does */
  hutUpdate(dt, target) {
    if (!this.ctx || !this.hut.ready) return;
    const h = this.hut.update(dt, target);
    this.hutPresence = h.presence;
    for (const k of HUT) this.setLoop(k, h.levels[k]);
  }

  /**
   * A very soft voice blip while somebody's words type out (every third letter): a short, rounded, low-passed tone with a
   * little pitch wobble, soft but clear of the sea's rumble (peaks about -28 dBFS at the output). Mara a little higher; guests lower; dark lines
   * lower and duller. Follows the Effects slider.
   */
  blip(dark = false, guest = false) {
    if (!this.ctx || this.muted || this.ctx.state !== 'running') return;
    const t = this.ctx.currentTime;
    if (t - (this.lastBlip || 0) < 0.06) return;   // never a rattle
    this.lastBlip = t;
    const base = (guest ? 360 : 470) * (dark ? 0.75 : 1), f = base * (1 + (Math.random() - 0.5) * 0.12);   // above the sea's rumble, so it is heard without being loud
    const o = this.ctx.createOscillator(), g = this.ctx.createGain(), lp = this.ctx.createBiquadFilter();
    o.type = 'triangle'; o.frequency.setValueAtTime(f, t); o.frequency.exponentialRampToValueAtTime(f * 0.94, t + 0.06);
    lp.type = 'lowpass'; lp.frequency.value = dark ? 1500 : 2600; lp.Q.value = 0.3;
    const vol = 0.05 * this.v('blip');
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + 0.008); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.07);
    o.connect(lp).connect(g).connect(this.sfxBus || this.master); o.start(t); o.stop(t + 0.09);
  }

  /** a tone cue (TONES): silent unless listed in CUES.oneShots (RULES 25). `vol` scales it like play's; `freq` replaces a
   *  one-note tone's pitch; `pan` -1..1 */
  chime(key, { vol = 1, freq = null, pan = 0 } = {}) {
    const notes = TONES[key]; if (!notes || !CUES.oneShots.includes(key)) return;
    for (const [f, dur, v, delay] of notes) {
      const go = () => this._note(freq || f, { dur, vol: v * vol * this.v(key), pan });
      if (delay) setTimeout(go, delay); else go();
    }
  }
  /** the soft bell-like note under every tone; only `chime` calls it */
  _note(freq, { dur = 1.8, vol = 0.3, pan = 0 } = {}) {
    if (!this.ctx || this.muted || this.ctx.state !== 'running') return;
    const t = this.ctx.currentTime, g = this.ctx.createGain(), p = this.ctx.createStereoPanner(); p.pan.value = Math.max(-1, Math.min(1, pan));
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(Math.max(0.0002, vol), t + 0.03); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    for (const [m, a, type] of [[1, 1, 'sine'], [2.01, 0.35, 'sine'], [3.98, 0.12, 'triangle']]) {
      const o = this.ctx.createOscillator(), og = this.ctx.createGain(); o.type = type; o.frequency.value = freq * m; og.gain.value = a; o.connect(og).connect(g); o.start(t); o.stop(t + dur + 0.1);
    }
    g.connect(p).connect(this.sfxBus || this.master);
  }

  setLoop(key, v) {
    this.level[key] = v;
    const g = this.loops.get(key);
    v *= 1 - (this.isMusic(key) ? this.studioDuck : this.studioDuckAmb);
    if (this.preview) v = key === this.preview ? 0.8 : 0;   // auditioning one loop: everything else hushes
    if (g) g.gain.setTargetAtTime(v * (this.preview && key === this.preview ? Math.max(0.5, this.v(key)) : this.v(key)), this.ctx.currentTime, this.preview ? 0.15 : 0.7);   // a soloed loop is audible even at 0%
    if (key === 'gulls' && this.tone) this.tone.frequency.setTargetAtTime(700 + 9500 * Math.min(1, v) * Math.min(1, v), this.ctx.currentTime, 0.7);
  }

  /** re-apply every loop's gain now (the mixer calls this so solo works even while the game is paused) */
  refreshLoops() { if (!this.ctx) return; for (const k of this.loops.keys()) this.setLoop(k, this.level[k] || 0); }

  play(key, { vol = 1, rate = 1, raw = false, pan = null, delay = 0 } = {}) {
    if (!this.ctx) return;
    if (TONES[key]) { this.chime(key, { vol, pan: pan || 0 }); return; }
    const buf = this.buffers.get(key);
    if (!buf) return;
    const src = this.ctx.createBufferSource();
    if (VARY.has(key)) rate *= 0.96 + Math.random() * 0.08;   // the same sample in a run never sounds identical (review)
    src.buffer = buf; src.playbackRate.value = rate;
    const g = this.ctx.createGain(); g.gain.value = vol * (raw ? Math.max(0.5, this.v(key)) : this.v(key));
    if (pan != null) { const pn = this.ctx.createStereoPanner(); pn.pan.value = Math.max(-1, Math.min(1, pan)); src.connect(g).connect(pn).connect(this.sfxBus || this.master); }
    else src.connect(g).connect(this.sfxBus || this.master);
    src.start(this.ctx.currentTime + Math.max(0, delay));
  }
  /** seconds until the band's next beat (99 BPM, from the moment the stems started), 0 when no stems play */
  toBeat() { const L = this.layers; if (!this.ctx || !L || !L.ready || L.t0 == null) return 0; const b = 60 / 99, x = (this.ctx.currentTime - L.t0) % b; return x < 0.02 ? 0 : b - x; }

  /** the dark drone (owner, 2026-12-04: "let the dark drone play when the dread is rising and the fog is down, it should just appear
   *  occasionally, slowly panning in and out"): past the bright sea (dread over 0.3) and in fog (weather fog, the Halved Isle's bank or the
   *  chapter's fog wall), now and then (rarely: 4-8 min apart, 3-6 in the deep) one slow swell (the file swells and dies away by itself, ~15 s). It comes in from one side, drifts
   *  toward the middle and back out. The rest between grows a little shorter as the dread rises. Through the sea's music (steps aside in harbour and at the hut) */
  darkDrone(dt, s) {
    const dread = s.dread || 0, fog = s.fog || 0, ok = dread > 0.3 && fog > 0.4 && this.buffers.has('dark_drone');
    if (this.droneT == null) this.droneT = 60 + Math.random() * 60;
    if (!ok) { this.droneT = Math.max(this.droneT, 60 + Math.random() * 60); return; }   // fog just come down: a good while before the first
    this.droneT -= dt;
    if (this.droneT > 0) return;
    const dk = smoothstep(0.3, 0.9, dread);
    this.droneT = (240 + Math.random() * 240) * (1 - 0.25 * dk);   // rare (owner, 2026-12-04: "not too often"): 4-8 min apart at the edge of the bright sea, 3-6 min in the deep
    const t = this.ctx.currentTime, buf = this.buffers.get('dark_drone'), len = buf.duration;
    const src = this.ctx.createBufferSource(); src.buffer = buf; src.playbackRate.value = 0.94 + Math.random() * 0.08;
    const g = this.ctx.createGain(), pn = this.ctx.createStereoPanner(), side = Math.random() < 0.5 ? -1 : 1, v = this.v('dark_drone') * (0.6 + 0.4 * dk) * Math.min(1, fog / 0.6);
    g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + 5);   // it appears: no attack
    const P = 64, curve = new Float32Array(P);
    for (let i = 0; i < P; i++) { const x = i / (P - 1); curve[i] = side * (0.9 - 0.75 * Math.sin(Math.PI * x)); }   // in from the side, toward the middle, back out
    pn.pan.setValueCurveAtTime(curve, t, Math.min(len, 22));
    src.connect(g).connect(pn).connect(this.seaMusic);
    src.start(t);
  }

  /** the dark rustling (owner, 2026-12-04: "a loop in dread that occasionally plays"): past the bright sea (dread over 0.36), now and then
   *  it fades in slowly (~10 s), stays 25-60 s, drifting a little across the stereo field, and fades out (~14 s). Rests 5-10 min at the edge
   *  of the bright sea, 3.5-7 min in the deep (rare, owner 2026-12-04). Anywhere (it is ambience, not music) */
  rustle(dt, s) {
    if (!this.loops.has('rustling_dark')) return;
    const R = this.rus || (this.rus = { on: false, t: 120 + Math.random() * 120, k: 0, ph: Math.random() * 6.283, side: 1 });
    const dread = s.dread || 0, ok = dread > 0.36, dk = smoothstep(0.36, 0.9, dread);
    R.t -= dt;
    if (!ok) { R.on = false; R.t = Math.max(R.t, 120 + Math.random() * 120); }
    else if (R.t <= 0) {
      R.on = !R.on;
      R.t = R.on ? 25 + Math.random() * 35 : (300 + Math.random() * 300) * (1 - 0.3 * dk);   // rare (owner, 2026-12-04): 5-10 min apart at the edge of the bright sea, 3.5-7 min in the deep
      if (R.on) { R.side = Math.random() < 0.5 ? -1 : 1; R.ph = 0; }
    }
    R.k = Math.max(0, Math.min(1, R.k + (R.on ? dt / 10 : -dt / 14)));
    R.ph += dt;
    if (this.rustlePan) this.rustlePan.pan.setTargetAtTime(R.side * (0.6 - 0.45 * Math.sin(Math.min(1, R.ph / 60) * Math.PI)), this.ctx.currentTime, 1.5);   // in from a side, across toward the middle
    this.setLoop('rustling_dark', R.k * R.k * (3 - 2 * R.k) * (0.6 + 0.4 * dk));
  }

  /** the gulls are not constant: they call for a few seconds, then go quiet for a good while (closer to them: longer calls, shorter gaps) */
  driftGulls(dt, near) {
    if (!this.gullEnv) return;
    this.gullSwitch -= dt;
    if (this.gullSwitch <= 0) {
      this.gullOn = !this.gullOn;
      this.gullSwitch = this.gullOn ? 5 + Math.random() * 7 + near * 8 : (22 + Math.random() * 45) * (1.4 - near * 0.7);
    }
    this.gullEnv.gain.setTargetAtTime(this.gullOn ? 1 : 0, this.ctx.currentTime, this.gullOn ? 1.2 : 2.2);
  }

  /**
   * Rain in two kinds: light rain (two recordings, `rain` and `rain_2`, cross-faded every half minute or so) and a proper
   * storm (`rain_storm`, heavy rain drumming on the deck), blended by how hard it rains and blows. In strong rain a distant
   * thunder rolls in now and then.
   */
  rainBeds(dt, s) {
    const sm = (a, b, x) => { const t = Math.max(0, Math.min(1, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
    const heavy = this.has('rain_storm') ? Math.max(sm(0.25, 0.6, s.storm), sm(0.75, 1, s.rain)) : 0;
    const wet = Math.max(s.rain, s.storm * 0.8);
    this.rainSwap -= dt;
    if (this.rainSwap <= 0) { this.rainMixT = this.rainMixT > 0.5 ? Math.random() * 0.3 : 0.7 + Math.random() * 0.3; this.rainSwap = 25 + Math.random() * 40; }
    this.rainMix += (this.rainMixT - this.rainMix) * (1 - Math.exp(-dt / 6));
    const x = this.has('rain_2') ? this.rainMix : 0, light = wet * 0.85 * (1 - heavy * 0.8);
    this.setLoop('rain', light * Math.cos(x * Math.PI / 2));
    this.setLoop('rain_2', light * Math.sin(x * Math.PI / 2));
    this.setLoop('rain_storm', wet * heavy * 0.9);
    const strong = Math.max(sm(0.55, 0.8, s.rain), sm(0.3, 0.5, s.storm));
    if (strong > 0.05) {
      this.thunderT -= dt * strong;
      if (this.thunderT <= 0) { this.thunder(0.55 + 0.4 * strong); this.thunderT = 30 + Math.random() * 50; }
    }
  }

  /** the band breaks (systems/sights.js, the glitch): from the very bar it is in, the same music through HOIST at full DREAD, cut up as
   *  brokenband.js says; the band itself plays on unheard, so it comes back in time. The sea and the gulls step far back meanwhile. */
  breakBand(on) {
    if (!this.ctx || !this.bandCut) return;
    const T = this.ctx.currentTime + 0.01, L = this.layers, buf = this.buffers.get('bk_band');
    if (this.broken) { for (const s of this.broken.src) try { s.stop(T); } catch (e) { /* already over */ } this.broken = null; }
    this.stillK = 0; this.ambBus.gain.cancelScheduledValues(T); this.ambBus.gain.setValueAtTime(this.userVol.amb, T);
    this.bandCut.gain.cancelScheduledValues(T); this.bandCut.gain.setValueAtTime(on && buf ? 0 : 1, T);
    if (!on) return;
    this.ambBus.gain.cancelScheduledValues(T); this.ambBus.gain.setValueAtTime(this.userVol.amb * 0.2, T);
    if (!buf) return;
    const out = this.ctx.createGain(), len = buf.duration, pos = L && L.ready ? (((T - L.t0) % len) + len) % len : 0;
    out.gain.value = this.v('bk_band'); out.connect(this.musicBus); this.broken = { src: [] };
    for (const p of PIECES) {
      const s = this.ctx.createBufferSource(), g = this.ctx.createGain(), at = T + p.at, e = at + p.len;
      s.buffer = buf; s.loop = true; s.playbackRate.value = p.rate;
      g.gain.setValueAtTime(0, at); g.gain.linearRampToValueAtTime(1, at + 0.002); g.gain.setValueAtTime(1, e - 0.003); g.gain.linearRampToValueAtTime(0, e);   // cut hard, without a click
      s.connect(g).connect(out); s.start(at, (pos + p.from) % len); s.stop(e + 0.01); this.broken.src.push(s);
    }
  }
  /** the band backwards, from where it is, and forwards again in time (systems/sights.js, the fog) */
  reverseBand(on) {
    if (!this.ctx || !this.layers || !this.layers.ready || !this.layers.reverse(on)) return;
    if (this.srcs) for (const [k, src] of this.layers.srcs) this.srcs.set(k, src);
  }
  readyReverse() { return this.musicHeard && this.layers.readyReverse(); }
  /** can the player hear the sea's music at all: loaded, running, and not switched off or turned down to nothing */
  get musicHeard() { return !!(this.ctx && this.ctx.state === 'running' && !this.muted && this.musicOn && this.userVol.music > 0.05 && this.layers && this.layers.ready); }
  /** the music and the sea's own sounds go quiet, k 0 (as always) .. 1 (nothing): the second sea, the Eye (systems/sights.js) */
  still(k) {
    if (!this.ctx || !this.bandCut || k === (this.stillK || 0)) return;
    this.stillK = k; const T = this.ctx.currentTime;
    for (const [g, v] of [[this.bandCut.gain, 1 - k], [this.ambBus.gain, this.userVol.amb * (1 - 0.85 * k)]]) { g.cancelScheduledValues(T); g.setTargetAtTime(v, T, 0.03); }
  }

  /** a distant roll of thunder (lightning asks for one too); never two on top of each other */
  thunder(vol = 0.9) {
    if (!this.ctx) return;
    const t = this.ctx.currentTime;
    if (t - this.lastThunder < 25) return;   // the roll is long (about 18 s): from time to time, not every flash
    this.lastThunder = t;
    this.play('thunder', { vol: vol * (0.75 + Math.random() * 0.25), rate: 0.9 + Math.random() * 0.15, pan: (Math.random() * 2 - 1) * 0.7 });
  }

  /** s: { dread, speed (0..1), night (0..1), wind (0..1.3), rain, storm, quests (main goals done), open (0 by the shore .. 1 open sea) } */
  update(dt, s) {
    if (!this.ctx) return;
    const dread = s.dread;
    const layered = this.layers.ready;   // the stage-1 stems are the music of the bright sea
    if (layered) {
      // the stage-1 band (day and night, every variation) carries the bright sea out through the Trade Belt (owner, 2026-11-27: "reach
      // further out, it is essential for the bright feeling and exploring"): full to S1_FULL (about 975 from Tama), gone at S1_GONE (the
      // Belt's edge, 1150); stage 2 to S2_GONE, stage 3 (s3_*) on to the deep (0.9), then nothing (numbers: MUSIC_BANDS at the top)
      const [S1_FULL, S1_GONE, S2_FULL, S2_GONE, S3_FULL, S3_GONE, S5_IN, S5_FULL] = MUSIC_BANDS;
      const lv = this.layers.update(dt, { dread, quests: s.quests || 0, open: s.open, wind: s.wind, stage: 1 - smoothstep(S1_FULL, S1_GONE, dread), stage2: smoothstep(S1_FULL, S1_GONE, dread) * (1 - smoothstep(S2_FULL, S2_GONE, dread)), stage3: smoothstep(S2_FULL, S2_GONE, dread) * (1 - smoothstep(S3_FULL, S3_GONE, dread)), stage5: smoothstep(S5_IN, S5_FULL, dread), battle: !!s.battle, night: s.night, freecays: s.freecays, players: s.players, lull: s.lull, steer: s.steer ?? null });   // stage 1 band, then stage 2, then stage 3
      for (const k of LAYERS) if (k in lv) this.setLoop(k, this.layers.reversed && !this.layers.reversed.has(k) ? 0 : lv[k] * 1.5 * (1 - (s.hush || 0)));   // the stems are mastered quiet (about -25 LUFS each); measured in game the full band is about -28 LUFS (review 2026-11-15)
    }
    this.setLoop('sea', 0.3 + s.speed * 0.45);
    this.driftT = (this.driftT || 0) - dt;   // the sea (19 s) and the storm (30 s) loops drift slowly in pitch so they never come round the same (review)
    if (this.driftT <= 0 && this.srcs) { this.driftT = 15 + Math.random() * 15; for (const k of ['sea', 'rain_storm']) { const sr = this.srcs.get(k); if (sr) sr.playbackRate.setTargetAtTime(0.97 + Math.random() * 0.06, this.ctx.currentTime, 6); } }
    this.darkDrone(dt, s);
    this.rustle(dt, s);
    this.rainBeds(dt, s);
    this.setLoop('gulls', (s.gulls || 0) * 0.9);
    this.driftGulls(dt, s.gulls || 0);
    const stage = stageOf(dread);
    if (stage > this.lastStage) this.play('stage_up');
    this.lastStage = stage;
    if (dread > 0.45) { // occasional whispers once things get strange
      this.whisperTimer -= dt;
      if (this.whisperTimer <= 0) { this.play('whisper', { vol: 0.35 + dread * 0.4, rate: 0.85 + Math.random() * 0.3 }); this.whisperTimer = 6 + Math.random() * 14 * (1.2 - dread); }
    }
  }
}
