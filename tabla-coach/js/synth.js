// Tabla sounds made from scratch with the Web Audio API: no samples, no network. Works with an AudioContext and with an OfflineAudioContext (used by the tests).
//   dayan (right hand, high):  Na (ring finger, ringing), Tin (short, bright), Tun (deep ring), Te (closed tap)
//   bayan (left hand, bass):   Ge (a bass note that bends UP as the heel of the palm presses), Ke (a dry slap)
// The pitch of the dayan (Sa) can be changed; the bayan sits an octave below.

export const SA_NOTES = { 'C': 261.63, 'C#': 277.18, 'D': 293.66, 'D#': 311.13, 'E': 329.63, 'F': 349.23 };
export const DEFAULT_SA = 'D';
const COMP_LAG = 0.006;

// deterministic noise so every render is identical
function noiseBuffer(ctx) {
  if (ctx._noise) return ctx._noise;
  const n = Math.floor(ctx.sampleRate * 0.5), buf = ctx.createBuffer(1, n, ctx.sampleRate), d = buf.getChannelData(0);
  let a = 12345;
  for (let i = 0; i < n; i++) { a = (Math.imul(a, 1664525) + 1013904223) | 0; d[i] = ((a >>> 8) / 8388608) - 1; }
  ctx._noise = buf;
  return buf;
}

export class Synth {
  constructor(ctx, o = {}) {
    this.ctx = ctx;
    this.sa = o.sa || SA_NOTES[DEFAULT_SA];
    this.bus = ctx.createGain(); this.bus.gain.value = 0.9;
    this.comp = ctx.createDynamicsCompressor();
    this.comp.threshold.value = -10; this.comp.knee.value = 12; this.comp.ratio.value = 6; this.comp.attack.value = 0.002; this.comp.release.value = 0.12;
    // a soft limiter so the output can never pass 1.0
    this.lim = ctx.createWaveShaper();
    const curve = new Float32Array(2049);
    for (let i = 0; i < curve.length; i++) { const x = (i / 1024) - 1; curve[i] = Math.tanh(x * 1.4) / Math.tanh(1.4) * 0.97; }
    this.lim.curve = curve; this.lim.oversample = '2x';
    this.master = ctx.createGain(); this.master.gain.value = o.volume ?? 0.8;
    this.bus.connect(this.comp); this.comp.connect(this.lim); this.lim.connect(this.master); this.master.connect(o.destination || ctx.destination);
    this.muted = false; this.volume = o.volume ?? 0.8;
  }
  setVolume(v) { this.volume = v; if (!this.muted) this.master.gain.setTargetAtTime(v, this.ctx.currentTime, 0.01); }
  setMute(m) { this.muted = m; this.master.gain.setTargetAtTime(m ? 0 : this.volume, this.ctx.currentTime, 0.01); }
  setSa(hz) { this.sa = hz; }

  // ---- building blocks
  _tone(t, f0, parts, o = {}) {
    const ctx = this.ctx;
    const g = ctx.createGain(); g.gain.setValueAtTime(0, t);
    const peak = o.gain ?? 1, att = o.attack ?? 0.002;
    g.gain.linearRampToValueAtTime(peak, t + att);
    g.gain.setTargetAtTime(0, t + att, o.tau ?? 0.2);
    g.connect(this.bus);
    const stop = t + att + (o.tau ?? 0.2) * 7 + 0.05;
    for (const [mult, amp, tau] of parts) {
      const osc = ctx.createOscillator(); osc.type = 'sine';
      const pg = ctx.createGain(); pg.gain.setValueAtTime(amp, t);
      if (tau) pg.gain.setTargetAtTime(0, t + att, tau);
      if (o.glide) { // pitch bend: start at f0*from, move to f0*to over `time`
        osc.frequency.setValueAtTime(f0 * mult * o.glide.from, t);
        osc.frequency.exponentialRampToValueAtTime(f0 * mult * o.glide.to, t + o.glide.time);
      } else osc.frequency.setValueAtTime(f0 * mult, t);
      osc.connect(pg); pg.connect(g); osc.start(t); osc.stop(stop);
    }
  }
  _noise(t, freq, q, gain, tau, type = 'bandpass') {
    const ctx = this.ctx;
    const src = ctx.createBufferSource(); src.buffer = noiseBuffer(ctx);
    const f = ctx.createBiquadFilter(); f.type = type; f.frequency.value = freq; f.Q.value = q;
    const g = ctx.createGain(); g.gain.setValueAtTime(gain, t); g.gain.setTargetAtTime(0, t + 0.001, tau);
    src.connect(f); f.connect(g); g.connect(this.bus);
    src.start(t, 0, 0.3); src.stop(t + Math.min(0.3, tau * 9 + 0.02));
  }

  // ---- the strokes
  stroke(name, when, vel = 1) {
    // the compressor holds the sound back by about 6 ms (its look-ahead), so start that much early to land on the beat
    const sa = this.sa, ba = sa * 0.5, t = Math.max(when - COMP_LAG, this.ctx.currentTime), v = 0.55 * vel;
    switch (name) {
      case 'na': // index finger on the kinar: a clear, long ring with a few overtones (1 : 2 : 3)
        this._tone(t, sa, [[1, 1, 0.5], [2, 0.5, 0.3], [3, 0.24, 0.18]], { gain: v, tau: 0.25 });
        this._noise(t, 3200, 1.2, 0.35 * vel, 0.01); break;
      case 'tin': // index finger where the syahi meets the maidan, ring finger resting: it rings like Na, softer and rounder
        this._tone(t, sa, [[1, 0.5, 0.3], [2, 0.9, 0.34], [3, 0.16, 0.14]], { gain: v * 0.72, tau: 0.2 });
        this._noise(t, 2600, 1.2, 0.2 * vel, 0.009); break;
      case 'tun': // index finger on the syahi, left to ring: a deeper, rounder ring
        this._tone(t, sa, [[1, 1, 0.55], [2, 0.3, 0.3], [3, 0.1, 0.15]], { gain: v, tau: 0.3 });
        this._noise(t, 2000, 1.0, 0.25 * vel, 0.01); break;
      case 'te': // fingers stay on the syahi: a closed, dry tap
        this._tone(t, sa, [[1, 0.5, 0.03], [2, 0.55, 0.025]], { gain: v * 0.85, tau: 0.03 });
        this._noise(t, 2400, 1.6, 0.55 * vel, 0.012); break;
      case 'ge': // bayan: a bass note that bends up as the heel presses (the voice of the bayan)
        this._tone(t, ba, [[1, 1, 0.55], [2, 0.32, 0.3], [2.7, 0.12, 0.12]], { gain: v * 1.05, tau: 0.4, attack: 0.004, glide: { from: 1.0, to: 1.3, time: 0.22 } });
        this._noise(t, 500, 0.8, 0.5 * vel, 0.02, 'lowpass'); break;
      case 'ke': // flat hand slap on the bayan: dry, no ring
        this._noise(t, 1500, 0.7, 0.7 * vel, 0.03);
        this._tone(t, ba, [[1.5, 0.25, 0.03]], { gain: v * 0.6, tau: 0.04 }); break;
      default: throw new Error('unknown stroke ' + name);
    }
  }
  // a bol is a list of strokes played together (Dha = Na + Ge)
  bol(strokes, when, vel = 1) { for (const s of strokes) this.stroke(s, when, vel / Math.sqrt(strokes.length) * (strokes.length > 1 ? 1.2 : 1)); }
  clap(when, vel = 1) {
    const t = Math.max(when - COMP_LAG, this.ctx.currentTime);
    for (const dt of [0, 0.006, 0.013]) this._noise(t + dt, 1300, 0.6, 0.35 * vel, 0.02);
  }
  click(when, accent = false, vel = 1) {
    const t = Math.max(when - COMP_LAG, this.ctx.currentTime), ctx = this.ctx;
    const o = ctx.createOscillator(), g = ctx.createGain();
    o.type = 'triangle'; o.frequency.value = accent ? 1500 : 1000;
    g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(0.35 * vel, t + 0.002); g.gain.setTargetAtTime(0, t + 0.004, 0.012);
    o.connect(g); g.connect(this.bus); o.start(t); o.stop(t + 0.1);
  }
}

// the stroke played for each hand voice of a bol event from the viewer: { kind:'drum', stroke:'Na' } -> 'na'
export const VOICE = { Na: 'na', Tin: 'tin', Tun: 'tun', Te: 'te', Re: 'te', Ge: 'ge', Ke: 'ke' };

// live audio controller: starts only after a click or tap, with volume, mute, tuning, metronome
export class AudioCtl {
  constructor() { this.ctx = null; this.synth = null; this.volume = 0.8; this.muted = false; this.metronome = false; this.saName = DEFAULT_SA; this.nudge = 0; }
  ensure() {
    if (!this.ctx) {
      const C = window.AudioContext || window.webkitAudioContext;
      if (!C) return false;
      this.ctx = new C({ latencyHint: 'interactive' });
      this.synth = new Synth(this.ctx, { volume: this.volume, sa: SA_NOTES[this.saName] });
      this.synth.setMute(this.muted);
    }
    if (this.ctx.state === 'suspended') this.ctx.resume();
    return true;
  }
  // output latency in seconds (what the browser reports), used to line the sound up with the picture
  latency() { const c = this.ctx; if (!c) return 0; return Math.min(0.25, (c.outputLatency || 0) + (c.baseLatency || 0)); }
  setVolume(v) { this.volume = v; if (this.synth) this.synth.setVolume(v); }
  setMute(m) { this.muted = m; if (this.synth) this.synth.setMute(m); }
  setSa(name) { this.saName = name; if (this.synth) this.synth.setSa(SA_NOTES[name]); }
  // called by the viewer for each event, `delay` seconds from now
  event(e, delay) {
    if (!this.ctx || this.ctx.state !== 'running') return;
    const t = this.ctx.currentTime + Math.max(0, delay - this.latency() * 0.5 + this.nudge);
    if (e.kind === 'drum') this.synth.stroke(VOICE[e.stroke], t, e.vel ?? 1);
    else if (e.kind === 'clap') this.synth.clap(t, e.sam ? 1 : 0.8);
    else if (e.kind === 'click' && this.metronome) this.synth.click(t, e.accent);
  }
  tick(accent, delay = 0) { if (this.ensure()) this.synth.click(this.ctx.currentTime + delay, accent); }
  // a single sound for the bol table, played from a button
  playBol(strokes) { if (this.ensure()) this.synth.bol(strokes.map((s) => VOICE[s]), this.ctx.currentTime + 0.02); }
}
