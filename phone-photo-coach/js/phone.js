// The practice phone camera: a main camera (1×, and 2× by cropping its large sensor) and a 3× telephoto; beyond 3× the
// phone enlarges (digital zoom). The phone sets shutter and ISO itself; you steer it by tapping (focus and metering), the
// exposure slider and the modes. No DOM: the challenges and the tests use it too.
import { evOf, exposureOffset, shutterLabel } from './optics.js';
import { SCENES, metrics } from './sim.js';

export const LENS = {
  main: { f: 4.64, N: 1.8, sensor: 'phone', equiv: 26, name: 'main camera' },
  tele: { f: 8.6, N: 2.8, sensor: 'phoneSmall', equiv: 77, name: '3× telephoto camera' },
};
export const ZOOMS = [1, 2, 3, 5, 10];
export const DEFAULTS = { scene: 'park', zoom: 1, tap: 'auto', exp: 0, hdr: false, night: false, portrait: false, depth: 2.8, action: false, grid: false, tilt: 0, steady: false };

// which camera and how much of the picture is real detail at a given zoom
export function lensFor(z) {
  if (z >= 3) return { lens: 'tele', detail: Math.min(1, 3 / z) };
  return { lens: 'main', detail: Math.min(1, 2 / z) }; // up to 2× the main camera crops its 48 MP sensor with no visible loss
}

// what the phone meters for: the tapped area, or its own guess (good in normal light, fooled by windows and night skies)
export function meterFor(scene, tap) {
  const sub = scene.regions.subject, sky = scene.regions.sky;
  if (tap === 'auto' || !tap) return { stops: scene.meterBias || 0, on: 'the whole scene' };
  const L = scene.layers.find((l) => l.id === tap);
  if (tap === scene.subject) return { stops: Math.log2(0.18 / sub.lum), on: `the ${L.label}` };
  if (sky && L && (L === scene.layers[0] || L.dist >= 30)) return { stops: Math.log2(0.18 / sky.lum), on: `the ${L.label}` };
  return { stops: 0, on: L ? `the ${L.label}` : 'the scene' };
}

export function resolve(s0) {
  const s = { ...DEFAULTS, ...s0 };
  const scene = SCENES[s.scene];
  const z = Math.max(1, Math.min(10, s.zoom));
  const { lens, detail } = lensFor(z), Lz = LENS[lens];
  const meter = meterFor(scene, s.tap);
  const want = Math.max(-4, Math.min(4, meter.stops + s.exp));    // how bright the phone wants the picture (stops vs correct)
  const evS = scene.ev - want;                                    // the EV of the settings it aims for
  const N = Lz.N;
  let t, iso, frames = 1;
  const need = (isoV) => (N * N) / Math.pow(2, evS + Math.log2(isoV / 100));
  if (s.night && scene.ev <= 9) {
    // night mode: many short frames lined up and averaged, up to 3 s in all, at low ISO
    iso = 100; t = need(iso);
    if (t > 3) { iso = Math.min(1600, 100 * (t / 3)); t = need(iso); t = Math.min(3, t); }
    frames = Math.max(1, Math.round(t / (1 / 15)));
  } else {
    const tMax = s.action ? 1 / 250 : 1 / 15;
    iso = 50; t = need(iso);
    if (t < 1 / 8000) t = 1 / 8000;
    if (t > tMax) { t = tMax; iso = Math.max(50, Math.min(3200, 100 * (N * N) / (t * Math.pow(2, evS)))); }
  }
  const focus = s.tap === 'auto' ? scene.subject : s.tap;
  const offset = exposureOffset(scene.ev, N, t, iso);
  return { ...s, z, lens, detail, f: Lz.f, N, t, iso, frames, focus, offset, meterOn: meter.on, evS };
}

export function shot(s0) {
  const r = resolve(s0), scene = SCENES[r.scene], Lz = LENS[r.lens];
  const m = metrics(scene, { expStops: r.offset, f: Lz.f, N: r.N, t: r.t, iso: r.iso, sensor: Lz.sensor, focus: r.focus, tripod: false, stabStops: r.steady ? 4 : 2, zoom: r.z, hdr: r.hdr, frames: r.frames, portrait: r.portrait ? { N: r.depth } : null, detail: r.detail });
  return { r, m, scene };
}

export function advice({ r, m, scene }) {
  const out = [], sub = scene.layers.find((l) => l.id === scene.subject);
  if (m.off > 0.8) out.push(`Too bright by ${m.off.toFixed(1)} stops. Slide the exposure down, or tap on something brighter.`);
  else if (m.off < -0.8 && m.tone.subject < 0.1) out.push(`The ${sub.label} is too dark. Tap on the ${sub.label} to meter for it, or slide the exposure up.`);
  else if (m.tone.subject < 0.08) out.push(`The ${sub.label} is very dark: tap on it so the phone exposes for it.`);
  else out.push('Brightness looks good.');
  if (m.clipped > 0.05) out.push(`About ${Math.round(m.clipped * 100)}% of the picture is pure white. Turn on HDR to keep detail in the bright parts.`);
  if (m.blur[scene.subject] > 2) out.push(`The ${sub.label} is out of focus: tap on it.`);
  if (r.detail < 0.99) out.push(`Digital zoom: only ${Math.round(r.detail * 100)}% of the real detail is left at ${r.z}×. Walk closer, or stay at the 3× lens.`);
  for (const l of scene.layers.filter((l) => l.speed)) if (m.motion[l.id] > 2 && !m.ghost) out.push(`The ${l.label} is blurred by movement at ${shutterLabel(r.t)}. ${l.id === scene.subject ? 'Use Action mode or more light.' : ''}`);
  if (m.ghost && scene.layers.some((l) => l.speed)) out.push('Night mode combines several frames, so moving things can look doubled. Hold still and wait for quiet moments.');
  if (m.shake > 1.5) out.push(`Shaky (${m.shake.toFixed(1)} px): hold the phone with two hands and brace your elbows.`);
  if (m.noise > 0.05) out.push(`Grainy (ISO ${Math.round(r.iso)}). ${scene.ev <= 9 && !r.night ? 'Turn on Night mode.' : 'Find more light.'}`);
  if (Math.abs(r.tilt) > 1) out.push(`The picture is tilted by ${Math.abs(r.tilt)}°. Turn on the grid and level the horizon.`);
  if (r.frames > 1) out.push(`Night mode: ${r.frames} frames over ${shutterLabel(r.t)}, averaged to cut the grain.`);
  return out;
}
export { evOf };
