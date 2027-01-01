// Camera maths shared by the practice camera, the challenges and the tests. No DOM here, so Node can test it.
// Standard formulas, kept simple:
//   exposure value  EV100 = log2(N² / t) − log2(ISO / 100)      (the "sunny 16" rule gives about EV 15)
//   background blur  b = f² / (N · (s − f)) · |d − s| / d        (thin lens; s = focus distance, d = object distance)
//   motion blur      m = v · t · f / d                           (object moving across the frame at speed v)
//   camera shake     grows with focal length × shutter time (the "1 / focal length" rule), less with stabilisation
// Blur is returned in pixels of an 800 px wide picture, so numbers mean the same thing on every screen.

export const IMG_W = 800;

export const SENSORS = {
  aps: { w: 23.5, crop: 1.5, noise: 1, name: 'APS-C' },
  ff: { w: 36, crop: 1, noise: 0.7, name: 'full frame' },
  phone: { w: 6.4, crop: 5.6, noise: 2.2, name: 'phone main camera' },
  phoneSmall: { w: 4.0, crop: 9, noise: 3.0, name: 'phone ultra-wide / tele camera' },
};

export const APERTURES = [1.4, 1.8, 2, 2.8, 3.5, 4, 4.5, 5.6, 8, 11, 16, 22];
export const SHUTTERS = [1 / 4000, 1 / 2000, 1 / 1000, 1 / 500, 1 / 250, 1 / 125, 1 / 60, 1 / 30, 1 / 15, 1 / 8, 1 / 4, 1 / 2, 1, 2];
export const ISOS = [100, 200, 400, 800, 1600, 3200, 6400, 12800];

export const evOf = (N, t, iso) => Math.log2((N * N) / t) - Math.log2(iso / 100);
// + = brighter than a correct exposure (in stops), − = darker
export const exposureOffset = (sceneEV, N, t, iso) => sceneEV - evOf(N, t, iso);

// blur circle of something at distance d (m) when focused at s (m), in px of an IMG_W picture
export function dofBlurPx({ f, N, s, d, sensorW }) {
  const F = f / 1000;
  if (s <= F || d <= F) return 0;
  const b = ((F * F) / (N * (s - F))) * (Math.abs(d - s) / d); // metres on the sensor
  return ((b * 1000) / sensorW) * IMG_W;
}

// streak length of an object crossing the frame at v (m/s), d (m) away, during t (s)
export const motionBlurPx = ({ v, d, f, t, sensorW }) => ((v * t * f) / d / sensorW) * IMG_W;

// handheld shake: at the "1 / (35 mm-equivalent focal length)" shutter speed the blur is about 1.3 px
export const SHAKE_RATE = 0.06; // rad/s, a steady adult hand
export function shakeBlurPx({ fEquiv, t, stabStops = 0, tripod = false }) {
  if (tripod) return 0;
  return ((SHAKE_RATE * t * fEquiv) / 36) * IMG_W / Math.pow(2, stabStops);
}

// grain: grows with the square root of ISO, more on a small sensor; averaging k frames divides it by √k
export const noiseLevel = (iso, sensorNoise = 1, frames = 1) => (0.012 * Math.sqrt(iso / 100) * sensorNoise) / Math.sqrt(frames);

// how bright something of relative luminance lum (0.18 = mid grey) looks, 0..1, after a gain of 2^stops
export function toneOf(lum, stops, hdr = false) {
  const x = lum * Math.pow(2, stops);
  if (!hdr) return Math.min(1, x);
  const a = 1.2; // a gentle shoulder: dark and mid tones stay almost the same, highlights roll off instead of clipping
  return (1 - Math.exp(-a * x)) / a;
}

// helpers for the controls
export const nearestIndex = (arr, v) => arr.reduce((best, x, i) => (Math.abs(Math.log2(x / v)) < Math.abs(Math.log2(arr[best] / v)) ? i : best), 0);
export const shutterLabel = (t) => (t >= 1 ? `${t} s` : `1/${Math.round(1 / t)} s`);
export const apertureLabel = (N) => `f/${N}`;
