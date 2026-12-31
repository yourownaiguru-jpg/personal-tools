// A small offline synthesiser (Web Audio API only: no samples, no network). Voices: piano, electric piano, music box. Plus a metronome click.
// Construct it with a running AudioContext (or an OfflineAudioContext in the tests). Audio may only start after a user gesture.
export const noteFreq = (midi) => 440 * Math.pow(2, (midi - 69) / 12);

const VOICES = {
  piano: { name: 'Piano' },
  epiano: { name: 'Electric piano' },
  box: { name: 'Music box' },
};
export const VOICE_LIST = Object.entries(VOICES).map(([id, v]) => ({ id, name: v.name }));

export class Synth {
  constructor(ctx) {
    this.ctx = ctx;
    this.voice = 'piano';
    this.volume = 0.7; this.muted = false;
    this.master = ctx.createGain();
    this.comp = ctx.createDynamicsCompressor();
    this.comp.threshold.value = -16; this.comp.knee.value = 8; this.comp.ratio.value = 6; this.comp.attack.value = 0.003; this.comp.release.value = 0.2;
    // a soft clipper at the very end: the output can never exceed 1.0
    this.clip = ctx.createWaveShaper();
    const n = 2048, curve = new Float32Array(n);
    for (let i = 0; i < n; i++) { const x = (i / (n - 1)) * 2 - 1; curve[i] = Math.tanh(1.4 * x) * 0.98; }
    this.clip.curve = curve;
    this.master.connect(this.comp); this.comp.connect(this.clip); this.clip.connect(ctx.destination);
    this._applyGain();
    this._noise = null; this._waves = new Map(); this.active = new Set();
  }
  _applyGain() { this.master.gain.value = this.muted ? 0 : this.volume * 0.9; }
  setVolume(v) { this.volume = Math.max(0, Math.min(1, v)); this._applyGain(); }
  setMute(m) { this.muted = !!m; this._applyGain(); }
  setVoice(v) { if (VOICES[v]) this.voice = v; }
  // seconds between "scheduled" and "heard": used to line the sound up with the picture
  get latency() { const c = this.ctx; return Math.max(0, Math.min(0.25, (c.outputLatency || 0) || (c.baseLatency || 0))); }

  _noiseBuf() {
    if (this._noise) return this._noise;
    const c = this.ctx, b = c.createBuffer(1, Math.floor(c.sampleRate * 0.08), c.sampleRate), d = b.getChannelData(0);
    let s = 12345;
    for (let i = 0; i < d.length; i++) { s = (s * 1664525 + 1013904223) >>> 0; d[i] = (s / 4294967296) * 2 - 1; }
    return (this._noise = b);
  }
  // one periodic wave per register: the strings of a piano are rich in low harmonics, and the top notes are nearly pure
  _wave(midi) {
    const reg = Math.max(0, Math.min(6, Math.floor((midi - 24) / 12)));
    if (this._waves.has(reg)) return this._waves.get(reg);
    const N = Math.max(4, 14 - reg * 2), real = new Float32Array(N + 1), imag = new Float32Array(N + 1);
    for (let n = 1; n <= N; n++) imag[n] = (1 / Math.pow(n, 1.15)) * Math.abs(Math.sin(n * Math.PI * 0.14) + 0.25) * (n % 2 === 0 ? 0.8 : 1);
    const w = this.ctx.createPeriodicWave(real, imag);
    this._waves.set(reg, w); return w;
  }
  // start a note at audio time `when` (seconds, context clock) lasting `dur` seconds; vel 0..1
  noteOn(midi, when, dur = 0.6, vel = 0.8) {
    const c = this.ctx, f = noteFreq(midi), t0 = Math.max(when, c.currentTime);
    const out = c.createGain(); out.gain.value = 1; out.connect(this.master);
    const stop = (nodes, at) => { for (const n of nodes) { try { n.stop(at); } catch (e) { /* already stopped */ } } };
    const all = [];
    if (this.voice === 'piano') {
      const tau = Math.max(0.5, 3.2 - (midi - 36) * 0.04);                 // lower notes ring longer
      const hold = Math.max(0.12, dur), rel = 0.14 + Math.max(0, (60 - midi)) * 0.004, end = t0 + hold + rel * 5;
      const g = c.createGain(), lp = c.createBiquadFilter(); lp.type = 'lowpass'; lp.Q.value = 0.5;
      const bright = Math.min(14000, f * (5 + 9 * vel));
      lp.frequency.setValueAtTime(bright, t0); lp.frequency.setTargetAtTime(Math.max(f * 2.2, 700), t0, 0.35);
      const peak = 0.34 * (0.35 + 0.65 * vel);
      g.gain.setValueAtTime(0.0001, t0); g.gain.linearRampToValueAtTime(peak, t0 + 0.004);
      g.gain.setTargetAtTime(peak * 0.28, t0 + 0.004, tau * 0.25);          // quick drop after the hammer, then a slow fade
      g.gain.setTargetAtTime(peak * 0.0, t0 + 0.05, tau);
      g.gain.cancelScheduledValues(t0 + hold); g.gain.setTargetAtTime(0.0001, t0 + hold, rel);
      for (const det of [-1.6, 1.6]) {
        const o = c.createOscillator(); o.setPeriodicWave(this._wave(midi)); o.frequency.value = f; o.detune.value = det;
        const og = c.createGain(); og.gain.value = 0.55; o.connect(og); og.connect(lp); o.start(t0); stop([o], end); all.push(o);
      }
      lp.connect(g); g.connect(out);
      // hammer: a short burst of filtered noise
      const ns = c.createBufferSource(); ns.buffer = this._noiseBuf();
      const bp = c.createBiquadFilter(); bp.type = 'bandpass'; bp.frequency.value = Math.min(6000, f * 3); bp.Q.value = 0.8;
      const ng = c.createGain(); ng.gain.setValueAtTime(0.09 * vel, t0); ng.gain.exponentialRampToValueAtTime(0.0005, t0 + 0.035);
      ns.connect(bp); bp.connect(ng); ng.connect(out); ns.start(t0); stop([ns], t0 + 0.06);
      this._track(all, end);
    } else if (this.voice === 'epiano') {
      const hold = Math.max(0.12, dur), rel = 0.18, end = t0 + hold + rel * 5;
      const car = c.createOscillator(), mod = c.createOscillator(), mg = c.createGain(), g = c.createGain(), tine = c.createOscillator(), tg = c.createGain();
      car.frequency.value = f; mod.frequency.value = f; mg.gain.setValueAtTime(f * 1.6 * vel, t0); mg.gain.setTargetAtTime(f * 0.18, t0, 0.25);
      mod.connect(mg); mg.connect(car.frequency);
      tine.frequency.value = f * 5.98; tg.gain.setValueAtTime(0.05 * vel, t0); tg.gain.setTargetAtTime(0.0001, t0, 0.05); tine.connect(tg); tg.connect(out);
      const peak = 0.3 * (0.35 + 0.65 * vel);
      g.gain.setValueAtTime(0.0001, t0); g.gain.linearRampToValueAtTime(peak, t0 + 0.006); g.gain.setTargetAtTime(peak * 0.35, t0 + 0.006, 0.5);
      g.gain.cancelScheduledValues(t0 + hold); g.gain.setTargetAtTime(0.0001, t0 + hold, rel);
      car.connect(g); g.connect(out);
      for (const o of [car, mod, tine]) { o.start(t0); stop([o], end); all.push(o); }
      this._track(all, end);
    } else {
      const hold = Math.max(0.1, dur), end = t0 + Math.max(hold, 0.4) + 1.2;
      const g = c.createGain(); g.gain.setValueAtTime(0.0001, t0); g.gain.linearRampToValueAtTime(0.28 * (0.35 + 0.65 * vel), t0 + 0.003); g.gain.setTargetAtTime(0.0001, t0 + 0.003, 0.28);
      for (const [r, a] of [[1, 1], [2.76, 0.25], [5.4, 0.1]]) {
        const o = c.createOscillator(); o.frequency.value = f * r; const og = c.createGain(); og.gain.value = a; o.connect(og); og.connect(g); o.start(t0); stop([o], end); all.push(o);
      }
      g.connect(out); this._track(all, end);
    }
  }
  _track(nodes, end) { const rec = { nodes, end }; this.active.add(rec); nodes[0].onended = () => this.active.delete(rec); }
  // a metronome tick: accent = first beat of the bar
  click(when, accent = false) {
    const c = this.ctx, t0 = Math.max(when, c.currentTime), o = c.createOscillator(), g = c.createGain();
    o.type = 'square'; o.frequency.value = accent ? 1568 : 1046;
    g.gain.setValueAtTime(0.0001, t0); g.gain.linearRampToValueAtTime(accent ? 0.22 : 0.15, t0 + 0.002); g.gain.exponentialRampToValueAtTime(0.0001, t0 + 0.045);
    o.connect(g); g.connect(this.master); o.start(t0); o.stop(t0 + 0.06);
  }
  // fade everything out quickly (pause, seek)
  silence() {
    const c = this.ctx, t = c.currentTime, g = this.master.gain;
    g.cancelScheduledValues(t); g.setValueAtTime(g.value, t); g.linearRampToValueAtTime(0, t + 0.04);
    g.setValueAtTime(this.muted ? 0 : this.volume * 0.9, t + 0.12);
    for (const r of this.active) for (const n of r.nodes) { try { n.stop(t + 0.05); } catch (e) { /* ignore */ } }
  }
}

export function createAudio() {
  const C = window.AudioContext || window.webkitAudioContext;
  if (!C) return null;
  return new Synth(new C({ latencyHint: 'interactive' }));
}
