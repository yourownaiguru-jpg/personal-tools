// Run: node tests/pitch.mjs  (checks the tuner's pitch detector on synthetic notes)
import { yin, nearestString, advice, STRINGS } from '../js/pitch.js';
let fails = 0; const ok = (n, c) => { console.log((c ? 'PASS ' : 'FAIL ') + n); if (!c) fails++; };
const sr = 48000;
function tone(f, n = 4096, harmonics = [1, 0.5, 0.33, 0.25], noise = 0, phase = 0) {
  const b = new Float32Array(n); let seed = 12345; const rnd = () => (seed = (seed * 1664525 + 1013904223) >>> 0) / 4294967296 - 0.5;
  for (let i = 0; i < n; i++) { let v = 0; harmonics.forEach((a, k) => { v += a * Math.sin(2 * Math.PI * f * (k + 1) * (i / sr) + phase); }); b[i] = 0.2 * v / 2 + noise * rnd(); }
  return b;
}
for (const s of STRINGS) {
  const r = yin(tone(s.freq), sr);
  const cents = r ? 1200 * Math.log2(r.freq / s.freq) : 99;
  ok(`string ${s.n} (${s.note}) detected within 1 cent`, r && Math.abs(cents) < 1);
}
for (const off of [-30, -10, 10, 30]) {
  const f = 110 * Math.pow(2, off / 1200), r = yin(tone(f), sr), n = r && nearestString(r.freq);
  ok(`A string ${off > 0 ? '+' : ''}${off} cents reads ${off} (within 2)`, n && n.string.n === 5 && Math.abs(n.cents - off) < 2);
}
ok('strong fundamental missing (only harmonics 2,3) still finds the pitch', (() => { const r = yin(tone(146.83, 4096, [0, 0.8, 0.6, 0.3]), sr); return r && Math.abs(1200 * Math.log2(r.freq / 146.83)) < 3; })());
ok('noisy low E still detected within 5 cents', (() => { const r = yin(tone(82.41, 4096, [1, 0.5, 0.3, 0.2], 0.02), sr); return r && Math.abs(1200 * Math.log2(r.freq / 82.41)) < 5; })());
ok('silence returns null', yin(new Float32Array(4096), sr) === null);
ok('pure noise returns null or low clarity', (() => { const b = tone(1, 4096, [0], 0.4); const r = yin(b, sr); return r === null || r.clarity < 0.9; })());
ok('works at 44100 Hz', (() => { const b = new Float32Array(4096); for (let i = 0; i < 4096; i++) b[i] = 0.1 * Math.sin(2 * Math.PI * 196 * i / 44100) + 0.05 * Math.sin(2 * Math.PI * 392 * i / 44100); const r = yin(b, 44100); return r && Math.abs(1200 * Math.log2(r.freq / 196)) < 1; })());
ok('advice words', advice(-12).state === 'flat' && advice(9).state === 'sharp' && advice(3).state === 'ok');
console.log(fails ? `${fails} FAILED` : 'all pitch checks passed'); process.exit(fails ? 1 : 0);
