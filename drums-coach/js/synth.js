// Offline drum synthesiser: every sound is built from oscillators and filtered noise with the Web Audio API. No samples, no network.
// `playVoice(ctx, dest, name, when, vel)` works on a real AudioContext and on an OfflineAudioContext (the tests render with the latter).
// Names: kd (bass drum), sn (snare), hc (closed hi-hat), ho (open hi-hat), hp (hi-hat pedal chick), t1 t2 (rack toms), ft (floor tom),
//        cr (crash), rd (ride), rm (rim click), st (stick click), pd (practice pad). The metronome uses click(ctx, dest, when, accent).
// Audio only starts after a user gesture (DrumSynth.start() is called from a button).

export const VOICES = ['kd', 'sn', 'hc', 'ho', 'hp', 't1', 't2', 'ft', 'cr', 'rd', 'rm', 'st', 'pd'];

// the pitch of each tom (Hz): the steady note after the quick pitch drop
export const TOM_HZ = { t1: 220, t2: 165, ft: 110 };
export const CLICK_HZ = { normal: 1000, accent: 1500 };

const noiseCache = new WeakMap();
function noiseBuf(ctx) {
  let b = noiseCache.get(ctx);
  if (!b) {
    const n = Math.floor(ctx.sampleRate * 2);
    b = ctx.createBuffer(1, n, ctx.sampleRate);
    const d = b.getChannelData(0);
    let seed = 12345; // a fixed seed: the same noise every time
    for (let i = 0; i < n; i++) { seed = (seed * 1664525 + 1013904223) >>> 0; d[i] = (seed / 4294967296) * 2 - 1; }
    noiseCache.set(ctx, b);
  }
  return b;
}

// small helpers: a gain with an exponential decay, started and stopped on time
function env(ctx, dest, when, peak, attack, decay) {
  const g = ctx.createGain();
  g.gain.setValueAtTime(0.0001, when);
  g.gain.linearRampToValueAtTime(peak, when + attack);
  g.gain.exponentialRampToValueAtTime(0.0001, when + attack + decay);
  g.connect(dest);
  return g;
}
function osc(ctx, type, f0, f1, when, dur, out) {
  const o = ctx.createOscillator();
  o.type = type;
  o.frequency.setValueAtTime(f0, when);
  if (f1 !== f0) o.frequency.exponentialRampToValueAtTime(f1, when + Math.min(dur, 0.05));
  o.connect(out); o.start(when); o.stop(when + dur);
  return o;
}
function noise(ctx, when, dur, out, filter) {
  const s = ctx.createBufferSource();
  s.buffer = noiseBuf(ctx);
  let node = s;
  for (const f of filter || []) {
    const bq = ctx.createBiquadFilter();
    bq.type = f[0]; bq.frequency.value = f[1]; if (f[2]) bq.Q.value = f[2];
    node.connect(bq); node = bq;
  }
  node.connect(out);
  s.start(when, 0.1); s.stop(when + dur);
  return s;
}
// six detuned square waves, the classic cymbal recipe
const METAL = [205.3, 304.4, 369.6, 522.7, 540, 812.1];
function metal(ctx, when, dur, out, scale = 1) {
  for (const f of METAL) { const o = ctx.createOscillator(); o.type = 'square'; o.frequency.value = f * scale; o.connect(out); o.start(when); o.stop(when + dur); }
}

export function playVoice(ctx, dest, name, when, vel = 0.8) {
  const v = Math.max(0.05, Math.min(1, vel));
  switch (name) {
    case 'kd': {
      const g = env(ctx, dest, when, 0.95 * (0.5 + 0.5 * v), 0.002, 0.42);
      osc(ctx, 'sine', 140, 52, when, 0.5, g);
      const c = env(ctx, dest, when, 0.35 * v, 0.001, 0.025); // the beater click
      noise(ctx, when, 0.04, c, [['highpass', 2500]]);
      const t = env(ctx, dest, when, 0.25 * v, 0.001, 0.09);
      osc(ctx, 'triangle', 90, 60, when, 0.12, t);
      break;
    }
    case 'sn': {
      const b = env(ctx, dest, when, 0.5 * (0.5 + 0.5 * v), 0.001, 0.13);
      osc(ctx, 'triangle', 215, 175, when, 0.16, b);
      const b2 = env(ctx, dest, when, 0.25 * v, 0.001, 0.09);
      osc(ctx, 'sine', 330, 260, when, 0.12, b2);
      const w = env(ctx, dest, when, 0.55 * (0.4 + 0.6 * v), 0.001, 0.19); // the snare wires
      noise(ctx, when, 0.25, w, [['highpass', 1800], ['peaking', 5200, 1]]);
      break;
    }
    case 'rm': { // rim click
      const g = env(ctx, dest, when, 0.5 * v, 0.0008, 0.04);
      osc(ctx, 'square', 1700, 1500, when, 0.06, g);
      const n = env(ctx, dest, when, 0.3 * v, 0.0008, 0.03);
      noise(ctx, when, 0.05, n, [['bandpass', 3500, 1.2]]);
      break;
    }
    case 'hc': case 'ho': case 'hp': {
      const dec = name === 'ho' ? 0.42 : name === 'hp' ? 0.045 : 0.06;
      const lvl = (name === 'hp' ? 0.22 : 0.3) * (0.4 + 0.6 * v);
      const g = env(ctx, dest, when, lvl, 0.001, dec);
      const hp = ctx.createBiquadFilter(); hp.type = 'highpass'; hp.frequency.value = 7200; hp.connect(g);
      const bp = ctx.createBiquadFilter(); bp.type = 'bandpass'; bp.frequency.value = 10000; bp.Q.value = 0.6; bp.connect(hp);
      metal(ctx, when, dec + 0.12, bp, name === 'hp' ? 0.8 : 1);
      break;
    }
    case 't1': case 't2': case 'ft': {
      const f = TOM_HZ[name];
      const g = env(ctx, dest, when, 0.75 * (0.5 + 0.5 * v), 0.002, name === 'ft' ? 0.6 : 0.42);
      osc(ctx, 'sine', f * 1.35, f, when, 0.7, g);
      const g2 = env(ctx, dest, when, 0.2 * v, 0.002, 0.2);
      osc(ctx, 'triangle', f * 2.1, f * 1.9, when, 0.3, g2);
      const n = env(ctx, dest, when, 0.3 * v, 0.001, 0.03);
      noise(ctx, when, 0.05, n, [['bandpass', 1800, 0.8]]);
      break;
    }
    case 'cr': {
      const g = env(ctx, dest, when, 0.32 * (0.5 + 0.5 * v), 0.002, 1.5);
      const hp = ctx.createBiquadFilter(); hp.type = 'highpass'; hp.frequency.value = 3200; hp.connect(g);
      metal(ctx, when, 1.7, hp, 1.18);
      const n = env(ctx, dest, when, 0.28 * v, 0.002, 1.0);
      noise(ctx, when, 1.2, n, [['highpass', 4500]]);
      break;
    }
    case 'rd': {
      const g = env(ctx, dest, when, 0.22 * (0.5 + 0.5 * v), 0.001, 0.9);
      const hp = ctx.createBiquadFilter(); hp.type = 'highpass'; hp.frequency.value = 4800; hp.connect(g);
      metal(ctx, when, 1.0, hp, 1.4);
      const ping = env(ctx, dest, when, 0.2 * v, 0.001, 0.25); // the stick "ping"
      osc(ctx, 'sine', 3100, 3100, when, 0.3, ping);
      break;
    }
    case 'pd': { // practice pad: a quiet, dry "tock"
      const g = env(ctx, dest, when, 0.28 * (0.4 + 0.6 * v), 0.0008, 0.05);
      osc(ctx, 'triangle', 420, 300, when, 0.08, g);
      const n = env(ctx, dest, when, 0.14 * v, 0.0008, 0.025);
      noise(ctx, when, 0.04, n, [['bandpass', 2400, 0.9]]);
      break;
    }
    case 'st': { // stick click (used for counting in)
      const g = env(ctx, dest, when, 0.5 * v, 0.0008, 0.035);
      osc(ctx, 'sine', 1900, 1750, when, 0.05, g);
      break;
    }
    default: break;
  }
}

// metronome click: a pure sine, 1500 Hz on the first beat of the bar, 1000 Hz on the others
export function click(ctx, dest, when, accent = false, gain = 0.5) {
  const f = accent ? CLICK_HZ.accent : CLICK_HZ.normal;
  const g = env(ctx, dest, when, gain, 0.001, 0.04);
  const o = ctx.createOscillator(); o.type = 'sine'; o.frequency.value = f; o.connect(g); o.start(when); o.stop(when + 0.07);
}

// master chain: gain -> gentle compressor -> soft clipper (tanh) so nothing ever goes above 1.0 -> speakers
export function masterChain(ctx, volume = 0.8) {
  const master = ctx.createGain(); master.gain.value = volume;
  const comp = ctx.createDynamicsCompressor();
  comp.threshold.value = -14; comp.knee.value = 12; comp.ratio.value = 5; comp.attack.value = 0.003; comp.release.value = 0.12;
  const shaper = ctx.createWaveShaper();
  const n = 1024, curve = new Float32Array(n);
  for (let i = 0; i < n; i++) { const x = (i / (n - 1)) * 2 - 1; curve[i] = Math.tanh(1.4 * x) * 0.95; }
  shaper.curve = curve;
  const input = ctx.createGain(); input.gain.value = 1;
  input.connect(comp); comp.connect(master); master.connect(shaper); shaper.connect(ctx.destination);
  return { input, master, comp };
}

export class DrumSynth {
  constructor() { this.ctx = null; this.chain = null; this.volume = 0.7; this.muted = false; this.on = false; }
  // must be called from a click or tap
  start() {
    if (this.ctx) { if (this.ctx.state === 'suspended') this.ctx.resume(); this.on = true; return true; }
    const C = window.AudioContext || window.webkitAudioContext;
    if (!C) return false;
    try {
      this.ctx = new C({ latencyHint: 'interactive' });
      this.chain = masterChain(this.ctx, this.muted ? 0 : this.volume);
      this.on = true;
      return true;
    } catch (e) { this.ctx = null; return false; }
  }
  stop() { this.on = false; }
  setVolume(v) { this.volume = Math.max(0, Math.min(1, v)); if (this.chain) this.chain.master.gain.setTargetAtTime(this.muted ? 0 : this.volume, this.ctx.currentTime, 0.01); }
  setMuted(m) { this.muted = !!m; if (this.chain) this.chain.master.gain.setTargetAtTime(this.muted ? 0 : this.volume, this.ctx.currentTime, 0.01); }
  now() { return this.ctx ? this.ctx.currentTime : 0; }
  // seconds between "scheduled" and "heard" (the output latency of this device), capped
  latency() { return this.ctx ? Math.min(0.12, this.ctx.outputLatency || this.ctx.baseLatency || 0) : 0; }
  hit(name, when, vel) { if (this.on && this.ctx) playVoice(this.ctx, this.chain.input, name, Math.max(when, this.ctx.currentTime), vel); }
  tick(when, accent) { if (this.on && this.ctx) click(this.ctx, this.chain.input, Math.max(when, this.ctx.currentTime), accent); }
}
