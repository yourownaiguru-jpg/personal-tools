// Pitch detection for the microphone tuner (YIN). Runs on the device only; no audio is stored or sent anywhere.
export const STRINGS = [
  { n: 6, name: 'E', note: 'low E', freq: 82.41 },
  { n: 5, name: 'A', note: 'A', freq: 110.0 },
  { n: 4, name: 'D', note: 'D', freq: 146.83 },
  { n: 3, name: 'G', note: 'G', freq: 196.0 },
  { n: 2, name: 'B', note: 'B', freq: 246.94 },
  { n: 1, name: 'E', note: 'high E', freq: 329.63 },
];

// buf: Float32Array of samples. Returns { freq, clarity } or null when there is no clear pitch.
export function yin(buf, sampleRate, minF = 60, maxF = 520, thresh = 0.15) {
  const N = Math.floor(buf.length / 2);
  const tauMax = Math.min(N - 2, Math.floor(sampleRate / minF));
  const tauMin = Math.max(2, Math.floor(sampleRate / maxF));
  if (tauMax <= tauMin + 2) return null;
  // too quiet to be a plucked string
  let rms = 0; for (let i = 0; i < buf.length; i++) rms += buf[i] * buf[i]; rms = Math.sqrt(rms / buf.length);
  if (rms < 0.004) return null;
  const d = new Float32Array(tauMax + 2);
  for (let tau = 1; tau <= tauMax + 1; tau++) { let s = 0; for (let i = 0; i < N; i++) { const x = buf[i] - buf[i + tau]; s += x * x; } d[tau] = s; }
  const cm = new Float32Array(tauMax + 2); cm[0] = 1; let run = 0;
  for (let tau = 1; tau <= tauMax + 1; tau++) { run += d[tau]; cm[tau] = run ? (d[tau] * tau) / run : 1; }
  let tau = -1;
  for (let t = tauMin; t <= tauMax; t++) {
    if (cm[t] < thresh) { while (t + 1 <= tauMax && cm[t + 1] < cm[t]) t++; tau = t; break; }
  }
  if (tau < 0) return null;
  const a = cm[tau - 1], b = cm[tau], c = cm[tau + 1];
  const den = a - 2 * b + c;
  const shift = den ? (a - c) / (2 * den) : 0;
  return { freq: sampleRate / (tau + shift), clarity: 1 - b };
}

// The nearest guitar string and how far off it is, in cents (+ sharp, - flat).
export function nearestString(freq) {
  let best = null;
  for (const s of STRINGS) {
    const cents = 1200 * Math.log2(freq / s.freq);
    if (!best || Math.abs(cents) < Math.abs(best.cents)) best = { string: s, cents };
  }
  return best;
}

export function advice(cents) {
  const c = Math.round(cents);
  if (Math.abs(c) <= 5) return { text: 'In tune', state: 'ok' };
  return c < 0 ? { text: `${-c} cents flat: tighten the string a little`, state: 'flat' } : { text: `${c} cents sharp: loosen the string a little`, state: 'sharp' };
}
