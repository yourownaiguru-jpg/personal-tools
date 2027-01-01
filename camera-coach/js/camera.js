// The practice DSLR (or mirrorless: the controls are the same): an APS-C body, three lenses and the shooting modes.
// resolve() turns what the learner set into the real aperture, shutter and ISO the camera uses, the way a camera does in
// Auto, P, A (Av), S (Tv) and M. No DOM: the challenges and the tests use it too.
import { APERTURES, SHUTTERS, ISOS, evOf, exposureOffset, nearestIndex, shutterLabel } from './optics.js';
import { SCENES, metrics } from './sim.js';

export const LENSES = {
  kit: { name: '18–135 mm kit zoom', min: 18, max: 135, wide: 3.5, tele: 5.6, stab: true },
  prime: { name: '50 mm f/1.8 prime', min: 50, max: 50, wide: 1.8, tele: 1.8, stab: false },
  tele: { name: '70–300 mm telephoto zoom', min: 70, max: 300, wide: 4.5, tele: 5.6, stab: true },
};
export const MODES = {
  auto: 'Auto: the camera chooses everything',
  P: 'P (Program): the camera picks aperture and shutter, you pick ISO',
  A: 'A / Av (Aperture priority): you pick the aperture, the camera picks the shutter',
  S: 'S / Tv (Shutter priority): you pick the shutter, the camera picks the aperture',
  M: 'M (Manual): you pick all three',
};
export const CROP = 1.5;

export function maxAperture(lens, f) {
  const L = LENSES[lens], raw = L.max === L.min ? L.wide : L.wide + ((L.tele - L.wide) * (f - L.min)) / (L.max - L.min);
  return APERTURES.find((n) => n >= raw - 0.05) || 22;
}
const snapShutter = (t) => SHUTTERS[Math.max(0, Math.min(SHUTTERS.length - 1, nearestIndex(SHUTTERS, t)))];
const snapAperture = (N, lens, f) => { const lo = maxAperture(lens, f); const ok = APERTURES.filter((n) => n >= lo); return ok[nearestIndex(ok, Math.max(lo, Math.min(22, N)))]; };
const tFor = (ev, N, iso) => (N * N) / Math.pow(2, ev + Math.log2(iso / 100));
const NFor = (ev, t, iso) => Math.sqrt(t * Math.pow(2, ev + Math.log2(iso / 100)));

export const DEFAULTS = { scene: 'park', mode: 'auto', lens: 'kit', f: 35, N: 5.6, t: 1 / 125, iso: 200, comp: 0, focus: 'auto', tripod: false, stab: true };

// what the camera really does with these settings
export function resolve(s0) {
  const s = { ...DEFAULTS, ...s0 };
  const scene = SCENES[s.scene], L = LENSES[s.lens];
  const f = Math.max(L.min, Math.min(L.max, s.f));
  const bias = scene.meterBias || 0;                    // how far this scene fools the camera's meter
  const target = scene.ev - bias - (s.mode === 'auto' ? 0 : s.comp); // the EV the camera aims for
  const stab = L.stab && s.stab;
  const handLimit = Math.min(1 / 30, 1 / (f * CROP)) * (stab ? 4 : 1); // slowest shutter the camera likes handheld
  let N = snapAperture(s.N, s.lens, f), t = snapShutter(s.t), iso = ISOS.includes(s.iso) ? s.iso : 200;
  if (s.mode === 'auto' || s.mode === 'P') {
    if (s.mode === 'auto') iso = 100;
    const opts = APERTURES.filter((n) => n >= maxAperture(s.lens, f));
    N = opts.includes(8) ? 8 : opts[0];
    if (tFor(target, N, iso) > 1 / 250) N = opts[0];                 // not bright enough for f/8: open up
    if (s.mode === 'auto') while (tFor(target, N, iso) > handLimit && iso < 6400) iso *= 2; // auto ISO
    t = snapShutter(tFor(target, N, iso));
  } else if (s.mode === 'A') {
    t = snapShutter(tFor(target, N, iso));
  } else if (s.mode === 'S') {
    N = snapAperture(NFor(target, t, iso), s.lens, f);
  }
  const focus = s.focus === 'auto' ? scene.subject : s.focus;
  const offset = exposureOffset(scene.ev, N, t, iso);
  return { ...s, f, N, t, iso, focus, stabOn: stab, offset, meter: offset - bias, handLimit };
}

export function shot(s0) {
  const r = resolve(s0), scene = SCENES[r.scene];
  const m = metrics(scene, { expStops: r.offset, f: r.f, N: r.N, t: r.t, iso: r.iso, sensor: 'aps', focus: r.focus, tripod: r.tripod, stabStops: r.stabOn ? 3 : 0, zoom: r.f / 18, hdr: false, frames: 1, portrait: null, detail: 1 });
  return { r, m, scene };
}

// plain-language feedback on a shot
export function advice({ r, m, scene }) {
  const out = [];
  const sub = scene.layers.find((l) => l.id === scene.subject);
  const mode = r.mode;
  if (m.off > 0.7) out.push(`Too bright by ${m.off.toFixed(1)} stops. ${mode === 'M' ? 'Use a faster shutter, a bigger f-number or a lower ISO.' : mode === 'auto' ? 'Try P or A and set exposure compensation to minus.' : `Set exposure compensation to about −${Math.round(m.off * 3) / 3}.`}`);
  else if (m.off < -0.7) out.push(`Too dark by ${(-m.off).toFixed(1)} stops. ${mode === 'M' ? 'Use a slower shutter, a smaller f-number or a higher ISO.' : mode === 'auto' ? 'Try P or A and set exposure compensation to plus.' : `Set exposure compensation to about +${Math.round(-m.off * 3) / 3}.`}`);
  else out.push('Exposure is good.');
  if (m.blur[scene.subject] > 2 && r.focus !== scene.subject) out.push(`The ${sub.label} is out of focus: focus on the ${sub.label}.`);
  else if (m.blur[scene.subject] > 2) out.push(`Even with focus on the ${sub.label}, the depth of field is very thin here.`);
  const mov = scene.layers.filter((l) => l.speed && m.motion[l.id] > 2);
  for (const l of mov) out.push(`The ${l.label} is a ${m.motion[l.id].toFixed(0)} px streak at ${shutterLabel(r.t)}. ${l.id === scene.subject ? 'To freeze it, try 1/500 s or faster.' : 'Good if you want to show movement.'}`);
  if (m.shake > 1.5) out.push(`Camera shake (${m.shake.toFixed(1)} px): ${shutterLabel(r.t)} is too slow to hold at ${Math.round(r.f * CROP)} mm (35 mm equivalent). Use a faster shutter, a higher ISO, the stabiliser or a tripod.`);
  if (m.noise > 0.07) out.push(`Grainy: ISO ${r.iso} adds visible noise. Use more light or a wider aperture if you can.`);
  if (m.clipped > 0.05) out.push(`About ${Math.round(m.clipped * 100)}% of the picture is pure white (blown highlights); detail there is lost.`);
  const bg = scene.layers.filter((l) => l.dist > sub.dist * 2 && l.dist < 4000).map((l) => m.blur[l.id]);
  if (bg.length && m.blur[scene.subject] <= 2) { const b = Math.max(...bg); out.push(b >= 10 ? `The background is nicely soft (${b.toFixed(0)} px blur).` : b >= 4 ? `The background is a little soft (${b.toFixed(0)} px blur).` : 'The background is sharp too.'); }
  return out;
}
export { evOf };
