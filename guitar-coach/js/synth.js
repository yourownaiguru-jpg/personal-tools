// Offline guitar synthesiser (Web Audio API, no samples, no network).
// A plucked string is a Karplus-Strong loop: a burst of noise circulates in a delay line whose length sets the pitch,
// a gentle low-pass in the loop makes the highs die first (like a real string) and a fractional-delay all-pass tunes it exactly.
// The finished note is baked once into an AudioBuffer (cached) and played through a small "guitar body" filter chain.
// Everything here also runs in an OfflineAudioContext, which is how the tests check the pitch and the level.

export const midiToFreq = (m) => 440 * Math.pow(2, (m - 69) / 12);
export const OPEN_MIDI = { 6: 40, 5: 45, 4: 50, 3: 55, 2: 59, 1: 64 }; // E2 A2 D3 G3 B3 E4
const NAMES = ['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B'];
export const noteName = (m) => NAMES[((m % 12) + 12) % 12] + (Math.floor(m / 12) - 1);
export const pitchClass = (m) => NAMES[((m % 12) + 12) % 12];

// small deterministic random numbers so the same note always sounds the same
function rng(seed) {
  let s = (seed >>> 0) || 1;
  return () => { s ^= s << 13; s >>>= 0; s ^= s >> 17; s ^= s << 5; s >>>= 0; return s / 4294967296; };
}

// Bake one plucked note. Returns a Float32Array (mono). vel 0..1.
export function pluckSamples(freq, sr, vel = 0.8, seed = 1) {
  const N = sr / freq;                         // period in samples
  const M = Math.floor(N - 1.0);               // integer part of the loop delay
  const delta = N - M - 0.5;                   // what the all-pass must add (0.5 comes from the two-point average), in [0.5, 1.5)
  const a = (1 - delta) / (1 + delta);         // all-pass coefficient for that delay at low frequencies
  const t60 = Math.min(3.4, 3.4 * Math.pow(110 / freq, 0.3));
  const rho = Math.pow(10, -3 / (t60 * freq)); // per-round-trip loss: -60 dB after t60 seconds
  const dur = Math.min(3.0, t60 * 0.9) + 0.15;
  const total = Math.floor(dur * sr);
  const y = new Float32Array(total);
  const rnd = rng(Math.floor(freq * 7) + seed * 131);
  // excitation: noise, softened for gentle plucks, with a comb for the pick position (about a fifth along the string)
  const e = new Float32Array(M + 2);
  const soft = 0.25 + 0.7 * vel; // one-pole low-pass amount: harder pluck, brighter
  let lp = 0;
  for (let i = 0; i < e.length; i++) { lp += ((rnd() * 2 - 1) - lp) * soft; e[i] = lp; }
  const pos = Math.max(2, Math.round(M * 0.19));
  for (let i = e.length - 1; i >= pos; i--) e[i] -= 0.8 * e[i - pos];
  let pk = 0; for (let i = 0; i < e.length; i++) pk = Math.max(pk, Math.abs(e[i]));
  const g0 = (0.55 * (0.35 + 0.65 * vel)) / (pk || 1);
  for (let i = 0; i < e.length && i < total; i++) y[i] = e[i] * g0;
  // loop
  let apPrevIn = 0, apPrevOut = 0;
  for (let n = M + 1; n < total; n++) {
    const avg = 0.5 * (y[n - M] + y[n - M - 1]);
    const out = a * (avg - apPrevOut) + apPrevIn;  // first-order all-pass
    apPrevIn = avg; apPrevOut = out;
    y[n] = rho * out;
  }
  // short fade-in (no click) and a fade-out at the very end
  const fi = Math.min(total, Math.floor(0.002 * sr)), fo = Math.floor(0.12 * sr);
  for (let i = 0; i < fi; i++) y[i] *= i / fi;
  for (let i = 0; i < fo && i < total; i++) y[total - 1 - i] *= i / fo;
  return y;
}

const CACHE = new WeakMap(); // ctx -> Map(key -> AudioBuffer)
export function pluckBuffer(ctx, midi, vel = 0.8) {
  let m = CACHE.get(ctx); if (!m) { m = new Map(); CACHE.set(ctx, m); }
  const vb = Math.round(vel * 4) / 4;
  const key = midi + ':' + vb;
  let b = m.get(key);
  if (!b) {
    const s = pluckSamples(midiToFreq(midi), ctx.sampleRate, Math.max(0.2, vb));
    b = ctx.createBuffer(1, s.length, ctx.sampleRate);
    b.copyToChannel(s, 0);
    m.set(key, b);
  }
  return b;
}

// master chain: body resonances -> gentle compressor -> volume -> soft limiter (never above +-1)
export function buildGraph(ctx, volume = 0.8) {
  const input = ctx.createGain();
  const peak = (f, g, q) => { const b = ctx.createBiquadFilter(); b.type = 'peaking'; b.frequency.value = f; b.gain.value = g; b.Q.value = q; return b; };
  const body1 = peak(105, 4, 2.5), body2 = peak(210, 3, 3), body3 = peak(2400, 2, 1.2);
  const hs = ctx.createBiquadFilter(); hs.type = 'lowpass'; hs.frequency.value = 7500; hs.Q.value = 0.5;
  const comp = ctx.createDynamicsCompressor();
  comp.threshold.value = -14; comp.knee.value = 12; comp.ratio.value = 6; comp.attack.value = 0.004; comp.release.value = 0.2;
  const vol = ctx.createGain(); vol.gain.value = volume;
  const limit = ctx.createWaveShaper();
  const curve = new Float32Array(2049);
  for (let i = 0; i < curve.length; i++) { const x = (i / 1024) - 1; curve[i] = Math.tanh(x * 1.1) / Math.tanh(1.1) * 0.98; }
  limit.curve = curve;
  input.connect(body1); body1.connect(body2); body2.connect(body3); body3.connect(hs); hs.connect(comp); comp.connect(vol); vol.connect(limit);
  limit.connect(ctx.destination);
  return { input, vol, comp, limit };
}

export function playPluck(ctx, g, midi, when, vel = 0.8) {
  const src = ctx.createBufferSource();
  src.buffer = pluckBuffer(ctx, midi, vel);
  const gain = ctx.createGain();
  gain.gain.value = 0.55 + 0.45 * vel;
  src.connect(gain); gain.connect(g.input);
  src.start(Math.max(0, when));
  return src;
}

export function playClick(ctx, g, when, accent = false) {
  const o = ctx.createOscillator(), e = ctx.createGain();
  o.type = 'square'; o.frequency.value = accent ? 1800 : 1200;
  const t = Math.max(0, when);
  e.gain.setValueAtTime(0.0001, t);
  e.gain.exponentialRampToValueAtTime(accent ? 0.5 : 0.32, t + 0.002);
  e.gain.exponentialRampToValueAtTime(0.0001, t + 0.05);
  o.connect(e); e.connect(g.input);
  o.start(t); o.stop(t + 0.07);
}

// A steady reference tone for tuning by ear: a few harmonics with a slow swell, held for `dur` seconds.
export function playTone(ctx, g, midi, when, dur = 3) {
  const f = midiToFreq(midi), t = Math.max(0, when);
  const e = ctx.createGain();
  e.gain.setValueAtTime(0.0001, t);
  e.gain.linearRampToValueAtTime(0.5, t + 0.05);
  e.gain.setValueAtTime(0.5, t + dur - 0.3);
  e.gain.linearRampToValueAtTime(0.0001, t + dur);
  e.connect(g.input);
  [[1, 1], [2, 0.35], [3, 0.12]].forEach(([k, a]) => {
    const o = ctx.createOscillator(), og = ctx.createGain();
    o.type = 'sine'; o.frequency.value = f * k; og.gain.value = a * 0.6;
    o.connect(og); og.connect(e); o.start(t); o.stop(t + dur + 0.05);
  });
}

// ---------------------------------------------------------------- the live player used by the app
export class Synth {
  constructor() { this.ctx = null; this.g = null; this.volume = 0.8; this.muted = false; this.enabled = false; }
  // must be called from a user gesture (the play button)
  start() {
    if (!this.ctx) {
      const C = window.AudioContext || window.webkitAudioContext;
      if (!C) return false;
      this.ctx = new C({ latencyHint: 'interactive' });
      this.g = buildGraph(this.ctx, this.muted ? 0 : this.volume);
    }
    if (this.ctx.state === 'suspended') this.ctx.resume();
    this.enabled = true;
    return true;
  }
  setVolume(v) { this.volume = v; if (this.g) this.g.vol.gain.value = this.muted ? 0 : v; }
  setMuted(m) { this.muted = m; if (this.g) this.g.vol.gain.value = m ? 0 : this.volume; }
  get now() { return this.ctx ? this.ctx.currentTime : 0; }
  // seconds between "asked to play" and "heard": the output latency the browser reports
  get latency() { return this.ctx ? (this.ctx.outputLatency || 0) + (this.ctx.baseLatency || 0) : 0; }
  pluck(midi, when, vel) { if (this.enabled && this.ctx) playPluck(this.ctx, this.g, midi, when, vel); }
  click(when, accent) { if (this.enabled && this.ctx) playClick(this.ctx, this.g, when, accent); }
  tone(midi, when, dur) { if (this.enabled && this.ctx) playTone(this.ctx, this.g, midi, when, dur); }
  stopAll() { /* notes are short buffers; a new play simply schedules new ones */ }
}

// ---------------------------------------------------------------- offline rendering (tests)
// events: [{ t, midi, vel }] | [{ t, click, accent }] | [{ t, tone, dur }] (seconds). Returns the rendered AudioBuffer.
export async function renderOffline(events, seconds, sr = 44100) {
  const Off = window.OfflineAudioContext || window.webkitOfflineAudioContext;
  const ctx = new Off(1, Math.ceil(seconds * sr), sr);
  const g = buildGraph(ctx, 0.8);
  for (const ev of events) {
    if (ev.click) playClick(ctx, g, ev.t, ev.accent);
    else if (ev.tone) playTone(ctx, g, ev.midi, ev.t, ev.dur || 2);
    else playPluck(ctx, g, ev.midi, ev.t, ev.vel ?? 0.8);
  }
  return ctx.startRendering();
}

// pitch of a signal by autocorrelation with parabolic refinement; returns Hz or 0
export function detectPitch(x, sr, fmin = 70, fmax = 1200) {
  const n = x.length;
  const lo = Math.floor(sr / fmax), hi = Math.floor(sr / fmin);
  let best = -1, bi = 0; const r = new Float64Array(hi + 2);
  let e0 = 0; for (let i = 0; i < n - hi; i++) e0 += x[i] * x[i];
  for (let lag = lo; lag <= hi + 1; lag++) {
    let s = 0; for (let i = 0; i < n - hi - 1; i++) s += x[i] * x[i + lag];
    r[lag] = s;
  }
  for (let lag = lo; lag <= hi; lag++) if (r[lag] > best && r[lag] >= r[lag - 1] && r[lag] >= r[lag + 1]) { best = r[lag]; bi = lag; }
  if (!bi || best < 0.2 * e0) return 0;
  // prefer the shortest lag that is nearly as strong as the strongest (avoids picking a multiple of the period)
  for (let lag = lo; lag < bi; lag++) if (r[lag] >= 0.9 * best && r[lag] >= r[lag - 1] && r[lag] >= r[lag + 1]) { bi = lag; break; }
  const a = r[bi - 1], b = r[bi], c = r[bi + 1];
  const d = a - 2 * b + c;
  const off = d ? 0.5 * (a - c) / d : 0;
  return sr / (bi + off);
}
