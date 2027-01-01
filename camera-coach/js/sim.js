// The practice camera: eight drawn scenes (no photos, nothing downloaded), the numbers a shot produces (metrics, no DOM,
// used by the challenges and the tests) and a renderer that turns those numbers into a picture on a canvas.
// A scene is a stack of flat layers at known distances, so depth of field, motion blur and zoom follow optics.js.
import { dofBlurPx, motionBlurPx, shakeBlurPx, noiseLevel, toneOf, SENSORS } from './optics.js';

// ------------------------------------------------------------------ drawing helpers
const rr = (c, x, y, w, h, r) => { c.beginPath(); c.moveTo(x + r, y); c.arcTo(x + w, y, x + w, y + h, r); c.arcTo(x + w, y + h, x, y + h, r); c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r); c.closePath(); };
const circle = (c, x, y, r, fill) => { c.beginPath(); c.arc(x, y, r, 0, Math.PI * 2); c.fillStyle = fill; c.fill(); };
const grad = (c, x0, y0, x1, y1, stops) => { const g = c.createLinearGradient(x0, y0, x1, y1); stops.forEach(([o, col]) => g.addColorStop(o, col)); return g; };
// a simple person: s = height in px, x,y = feet
function person(c, x, y, s, { skin = '#c98b62', shirt = '#d9573b', pants = '#2f3a5a', hair = '#2a1c14', arms = 'down', lean = 0 } = {}) {
  const head = s * 0.13;
  c.save(); c.translate(x, y); c.rotate(lean);
  c.lineCap = 'round';
  c.strokeStyle = pants; c.lineWidth = s * 0.075;
  c.beginPath(); c.moveTo(-s * 0.05, -s * 0.47); c.lineTo(-s * 0.08, 0); c.moveTo(s * 0.05, -s * 0.47); c.lineTo(s * 0.09, 0); c.stroke();
  c.fillStyle = shirt; rr(c, -s * 0.12, -s * 0.78, s * 0.24, s * 0.34, s * 0.06); c.fill();
  c.strokeStyle = shirt; c.lineWidth = s * 0.06; c.beginPath();
  if (arms === 'up') { c.moveTo(-s * 0.1, -s * 0.72); c.lineTo(-s * 0.2, -s * 0.98); c.moveTo(s * 0.1, -s * 0.72); c.lineTo(s * 0.2, -s * 0.98); }
  else if (arms === 'run') { c.moveTo(-s * 0.1, -s * 0.72); c.lineTo(-s * 0.24, -s * 0.55); c.moveTo(s * 0.1, -s * 0.72); c.lineTo(s * 0.22, -s * 0.86); }
  else { c.moveTo(-s * 0.11, -s * 0.72); c.lineTo(-s * 0.15, -s * 0.45); c.moveTo(s * 0.11, -s * 0.72); c.lineTo(s * 0.15, -s * 0.45); }
  c.stroke();
  circle(c, 0, -s * 0.87, head, skin);
  c.fillStyle = hair; c.beginPath(); c.arc(0, -s * 0.89, head * 1.02, Math.PI, Math.PI * 2); c.fill();
  circle(c, -head * 0.35, -s * 0.87, head * 0.1, '#1b1b1b'); circle(c, head * 0.35, -s * 0.87, head * 0.1, '#1b1b1b');
  c.restore();
}
function tree(c, x, y, s, leaf = '#3f7d3a', trunk = '#6b4a2f') {
  c.fillStyle = trunk; c.fillRect(x - s * 0.05, y - s * 0.45, s * 0.1, s * 0.45);
  circle(c, x, y - s * 0.62, s * 0.3, leaf); circle(c, x - s * 0.2, y - s * 0.5, s * 0.22, leaf); circle(c, x + s * 0.2, y - s * 0.52, s * 0.22, leaf);
}
function flower(c, x, y, r, petal = '#e8508a', mid = '#f6c431') {
  c.strokeStyle = '#3c7a2e'; c.lineWidth = r * 0.18; c.beginPath(); c.moveTo(x, y); c.lineTo(x, y + r * 5); c.stroke();
  for (let i = 0; i < 8; i++) { const a = (i / 8) * Math.PI * 2; c.beginPath(); c.ellipse(x + Math.cos(a) * r * 0.9, y + Math.sin(a) * r * 0.9, r * 0.75, r * 0.38, a, 0, Math.PI * 2); c.fillStyle = petal; c.fill(); }
  circle(c, x, y, r * 0.5, mid);
}
const seeded = (n) => { let s = n; return () => ((s = (s * 16807) % 2147483647) / 2147483647); };

// ------------------------------------------------------------------ scenes
// ev: the light level (EV at ISO 100) for a correct exposure. headroom: how many stops darker than the truth the layers
// are drawn, so a very bright sky still has detail for the HDR lesson. regions: how bright (0.18 = mid grey) and how big
// (share of the frame) the main areas are, for metering and for the clipping check. Each layer: distance in metres,
// optional speed (m/s across the frame), and a box [x0, y0, x1, y1] (0..1) that a tap can hit.
export const SCENES = {
  park: {
    name: 'Portrait in the park', ev: 14, headroom: 0, subject: 'subject',
    regions: { subject: { lum: 0.2, area: 0.14 }, sky: { lum: 0.45, area: 0.3 } },
    layers: [
      { id: 'sky', label: 'sky', dist: 5000, draw: (c, W, H) => { c.fillStyle = grad(c, 0, 0, 0, H * 0.6, [[0, '#6fa8dc'], [1, '#cfe3f2']]); c.fillRect(0, 0, W, H); } },
      { id: 'far', label: 'trees behind', dist: 40, box: [0, 0.25, 1, 0.62], draw: (c, W, H) => { c.fillStyle = '#8fb86a'; c.fillRect(0, H * 0.58, W, H); const r = seeded(3); for (let i = 0; i < 14; i++) tree(c, (i + 0.3 * r()) * W / 13, H * 0.62, H * (0.3 + 0.12 * r()), i % 2 ? '#4f8a45' : '#3e7a3c'); } },
      { id: 'mid', label: 'bench', dist: 9, box: [0.6, 0.55, 0.95, 0.75], draw: (c, W, H) => { c.fillStyle = '#7a5434'; c.fillRect(W * 0.62, H * 0.64, W * 0.3, H * 0.03); c.fillRect(W * 0.62, H * 0.58, W * 0.3, H * 0.025); c.fillRect(W * 0.64, H * 0.66, W * 0.015, H * 0.07); c.fillRect(W * 0.89, H * 0.66, W * 0.015, H * 0.07); } },
      { id: 'subject', label: 'child', dist: 3, box: [0.4, 0.28, 0.53, 0.74], draw: (c, W, H) => person(c, W * 0.47, H * 0.73, H * 0.42, { shirt: '#e0603f' }) },
    ],
  },
  sport: {
    name: 'Football match', ev: 14, headroom: 0, subject: 'runner',
    regions: { subject: { lum: 0.2, area: 0.1 }, sky: { lum: 0.5, area: 0.25 } },
    layers: [
      { id: 'sky', label: 'sky', dist: 5000, draw: (c, W, H) => { c.fillStyle = grad(c, 0, 0, 0, H * 0.5, [[0, '#5e9bd6'], [1, '#d6e7f4']]); c.fillRect(0, 0, W, H); } },
      { id: 'far', label: 'goal and crowd', dist: 35, box: [0, 0.2, 1, 0.55], draw: (c, W, H) => { c.fillStyle = '#6a7d8f'; c.fillRect(0, H * 0.3, W, H * 0.2); const r = seeded(7); for (let i = 0; i < 120; i++) circle(c, r() * W, H * (0.32 + r() * 0.16), H * 0.012, ['#e9c46a', '#e76f51', '#f4f1de', '#2a9d8f'][i % 4]); c.fillStyle = '#4c9a3f'; c.fillRect(0, H * 0.5, W, H); c.strokeStyle = '#fff'; c.lineWidth = H * 0.012; c.strokeRect(W * 0.38, H * 0.38, W * 0.24, H * 0.13); } },
      { id: 'runner', label: 'player', dist: 10, speed: 5, box: [0.45, 0.42, 0.55, 0.6], draw: (c, W, H) => { person(c, W * 0.495, H * 0.59, H * 0.17, { shirt: '#f2c14e', arms: 'run', lean: 0.12 }); circle(c, W * 0.525, H * 0.585, H * 0.01, '#ffffff'); } },
    ],
  },
  landscape: {
    name: 'Mountain lake', ev: 15, headroom: 0, subject: 'far',
    regions: { subject: { lum: 0.2, area: 0.4 }, sky: { lum: 0.5, area: 0.35 } },
    layers: [
      { id: 'sky', label: 'sky', dist: 5000, draw: (c, W, H) => { c.fillStyle = grad(c, 0, 0, 0, H * 0.5, [[0, '#4f8fd0'], [1, '#e4eef7']]); c.fillRect(0, 0, W, H); } },
      { id: 'far', label: 'mountains', dist: 2000, box: [0, 0.15, 1, 0.5], draw: (c, W, H) => { c.fillStyle = '#6d7f96'; c.beginPath(); c.moveTo(0, H * 0.5); [[0.12, 0.22], [0.27, 0.4], [0.42, 0.16], [0.6, 0.38], [0.78, 0.2], [1, 0.42]].forEach(([x, y]) => c.lineTo(W * x, H * y)); c.lineTo(W, H * 0.5); c.fill(); c.fillStyle = '#f4f6f8'; [[0.42, 0.16], [0.12, 0.22], [0.78, 0.2]].forEach(([x, y]) => { c.beginPath(); c.moveTo(W * x, H * y); c.lineTo(W * (x - 0.04), H * (y + 0.06)); c.lineTo(W * (x + 0.04), H * (y + 0.06)); c.fill(); }); } },
      { id: 'lake', label: 'lake and trees', dist: 150, box: [0, 0.48, 1, 0.7], draw: (c, W, H) => { c.fillStyle = grad(c, 0, H * 0.5, 0, H * 0.75, [[0, '#5b8fb9'], [1, '#2f5e83']]); c.fillRect(0, H * 0.5, W, H * 0.25); const r = seeded(11); for (let i = 0; i < 30; i++) tree(c, r() * W, H * 0.52, H * 0.08, '#2f5d34'); } },
      { id: 'fore', label: 'flowers in front', dist: 1.5, box: [0, 0.72, 1, 1], draw: (c, W, H) => { c.fillStyle = '#4e7d36'; c.fillRect(0, H * 0.75, W, H * 0.25); const r = seeded(5); for (let i = 0; i < 22; i++) flower(c, r() * W, H * (0.8 + r() * 0.12), H * 0.02, ['#f2a541', '#e8508a', '#f7f1e3'][i % 3]); } },
    ],
  },
  night: {
    name: 'Street at night', ev: 4, headroom: 0, meterBias: 1, subject: 'subject',
    regions: { subject: { lum: 0.16, area: 0.1 }, sky: { lum: 0.03, area: 0.3 }, lights: { lum: 3, area: 0.01 } },
    layers: [
      { id: 'sky', label: 'sky', dist: 5000, draw: (c, W, H) => { c.fillStyle = grad(c, 0, 0, 0, H, [[0, '#0b1230'], [1, '#27304f']]); c.fillRect(0, 0, W, H); } },
      { id: 'far', label: 'buildings', dist: 40, box: [0, 0.1, 1, 0.6], draw: (c, W, H) => { const r = seeded(9); for (let i = 0; i < 9; i++) { const x = i * W / 9, h = H * (0.35 + 0.25 * r()); c.fillStyle = '#1b2036'; c.fillRect(x, H * 0.62 - h, W / 9 - 6, h); for (let j = 0; j < 14; j++) if (r() > 0.45) { c.fillStyle = '#f7d27a'; c.fillRect(x + 6 + (j % 3) * (W / 30), H * 0.62 - h + 10 + Math.floor(j / 3) * H * 0.06, W / 60, H * 0.03); } } c.fillStyle = '#2c2f3b'; c.fillRect(0, H * 0.62, W, H); } },
      { id: 'car', label: 'car', dist: 14, speed: 9, box: [0.05, 0.6, 0.35, 0.78], draw: (c, W, H) => { c.fillStyle = '#b8342e'; rr(c, W * 0.08, H * 0.66, W * 0.24, H * 0.08, H * 0.02); c.fill(); rr(c, W * 0.12, H * 0.61, W * 0.14, H * 0.06, H * 0.02); c.fill(); circle(c, W * 0.31, H * 0.7, H * 0.014, '#fff7d6'); circle(c, W * 0.12, H * 0.75, H * 0.02, '#111'); circle(c, W * 0.27, H * 0.75, H * 0.02, '#111'); } },
      { id: 'lamp', label: 'street lamp', dist: 7, box: [0.75, 0.05, 0.85, 0.9], draw: (c, W, H) => { c.fillStyle = '#3a3d46'; c.fillRect(W * 0.8, H * 0.12, W * 0.012, H * 0.78); const g = c.createRadialGradient(W * 0.8, H * 0.12, 2, W * 0.8, H * 0.12, H * 0.16); g.addColorStop(0, 'rgba(255,236,180,1)'); g.addColorStop(1, 'rgba(255,236,180,0)'); c.fillStyle = g; c.fillRect(W * 0.65, 0, W * 0.3, H * 0.3); } },
      { id: 'subject', label: 'friend', dist: 4, box: [0.48, 0.26, 0.62, 0.77], draw: (c, W, H) => person(c, W * 0.55, H * 0.76, H * 0.49, { shirt: '#4f7fbf', skin: '#b07a55' }) },
    ],
  },
  indoor: {
    name: 'Birthday at home', ev: 7, headroom: 0, subject: 'subject',
    regions: { subject: { lum: 0.18, area: 0.16 }, sky: { lum: 0.2, area: 0.3 } },
    layers: [
      { id: 'wall', label: 'wall', dist: 5, box: [0, 0, 1, 0.6], draw: (c, W, H) => { c.fillStyle = grad(c, 0, 0, W, 0, [[0, '#d9c3a0'], [1, '#c9ad85']]); c.fillRect(0, 0, W, H); c.fillStyle = '#8a6d4d'; c.fillRect(W * 0.08, H * 0.12, W * 0.18, H * 0.22); const r = seeded(4); for (let i = 0; i < 10; i++) circle(c, W * (0.35 + 0.06 * i), H * (0.12 + 0.05 * Math.sin(i)), H * 0.035, ['#e63946', '#f4a261', '#2a9d8f', '#e9c46a'][i % 4]); } },
      { id: 'subject', label: 'child', dist: 2.8, speed: 1.2, box: [0.44, 0.2, 0.62, 0.78], draw: (c, W, H) => person(c, W * 0.53, H * 0.8, H * 0.5, { shirt: '#7b5ea7', arms: 'up' }) },
      { id: 'table', label: 'table and cake', dist: 2.2, box: [0.1, 0.62, 0.9, 1], draw: (c, W, H) => { c.fillStyle = '#6b4a31'; c.fillRect(0, H * 0.72, W, H * 0.3); c.fillStyle = '#f7e6d0'; rr(c, W * 0.12, H * 0.62, W * 0.16, H * 0.1, 8); c.fill(); c.fillStyle = '#e76f51'; c.fillRect(W * 0.19, H * 0.55, W * 0.01, H * 0.07); circle(c, W * 0.195, H * 0.54, H * 0.012, '#ffd166'); } },
    ],
  },
  backlit: {
    name: 'Friend against a bright window', ev: 12, headroom: 2, meterBias: -0.5, subject: 'subject',
    regions: { subject: { lum: 0.03, area: 0.22 }, sky: { lum: 1.6, area: 0.45 } },
    layers: [
      { id: 'window', label: 'window', dist: 30, box: [0, 0, 1, 0.7], draw: (c, W, H) => { c.fillStyle = '#2a2622'; c.fillRect(0, 0, W, H); c.fillStyle = grad(c, 0, 0, 0, H * 0.7, [[0, '#bcd6ee'], [1, '#e9f1f8']]); c.fillRect(W * 0.06, H * 0.05, W * 0.88, H * 0.62); c.fillStyle = '#9db67e'; c.fillRect(W * 0.06, H * 0.52, W * 0.88, H * 0.15); c.fillStyle = '#2a2622'; c.fillRect(W * 0.49, H * 0.05, W * 0.02, H * 0.62); } },
      { id: 'subject', label: 'friend', dist: 3, box: [0.38, 0.38, 0.6, 1], draw: (c, W, H) => person(c, W * 0.49, H * 1.08, H * 0.68, { shirt: '#1d1a17', pants: '#0e0d0c', skin: '#2e2119', hair: '#0a0807' }) },
    ],
  },
  flower: {
    name: 'Flower close-up', ev: 13, headroom: 0, subject: 'subject',
    regions: { subject: { lum: 0.22, area: 0.2 }, sky: { lum: 0.3, area: 0.5 } },
    layers: [
      { id: 'garden', label: 'garden behind', dist: 3, box: [0, 0, 1, 1], draw: (c, W, H) => { c.fillStyle = '#5b8a3c'; c.fillRect(0, 0, W, H); const r = seeded(21); for (let i = 0; i < 60; i++) circle(c, r() * W, r() * H, H * (0.02 + r() * 0.05), ['#7fb356', '#466f2e', '#f2d16b', '#d96b8f'][i % 4]); } },
      { id: 'subject', label: 'flower', dist: 0.4, box: [0.3, 0.2, 0.7, 0.8], draw: (c, W, H) => flower(c, W * 0.5, H * 0.42, H * 0.12, '#e8508a') },
    ],
  },
  bird: {
    name: 'Bird on a far branch', ev: 14, headroom: 0, subject: 'subject',
    regions: { subject: { lum: 0.2, area: 0.01 }, sky: { lum: 0.5, area: 0.7 } },
    layers: [
      { id: 'sky', label: 'sky', dist: 5000, draw: (c, W, H) => { c.fillStyle = grad(c, 0, 0, 0, H, [[0, '#7fb1de'], [1, '#e3eef8']]); c.fillRect(0, 0, W, H); } },
      { id: 'subject', label: 'bird', dist: 18, box: [0.44, 0.4, 0.56, 0.56], draw: (c, W, H) => { c.strokeStyle = '#5a3d26'; c.lineWidth = H * 0.006; c.beginPath(); c.moveTo(W * 0.35, H * 0.53); c.lineTo(W * 0.65, H * 0.51); c.stroke(); c.fillStyle = '#c8553d'; c.beginPath(); c.ellipse(W * 0.5, H * 0.495, W * 0.012, H * 0.016, 0, 0, Math.PI * 2); c.fill(); circle(c, W * 0.51, H * 0.478, H * 0.008, '#3d2b1f'); c.fillStyle = '#f2a541'; c.beginPath(); c.moveTo(W * 0.517, H * 0.478); c.lineTo(W * 0.525, H * 0.481); c.lineTo(W * 0.517, H * 0.484); c.fill(); } },
    ],
  },
};

// ------------------------------------------------------------------ metrics (no DOM)
// st: { expStops, f (real mm), N, t, iso, sensor, focus (layer id), tripod, stabStops, zoom, hdr, frames, portrait: { N } | null,
//       detail (1 = full resolution, 0.5 = 2× digital zoom) }
export function metrics(scene, st) {
  const S = SENSORS[st.sensor];
  const focusLayer = scene.layers.find((l) => l.id === st.focus) || scene.layers.find((l) => l.id === scene.subject);
  const s = focusLayer.dist;
  const blur = {}, motion = {};
  for (const L of scene.layers) {
    let b = dofBlurPx({ f: st.f, N: st.N, s, d: L.dist, sensorW: S.w });
    // portrait mode: the phone adds the blur a bigger camera would give (35 mm on APS-C at the chosen "f-number")
    if (st.portrait && L.id !== focusLayer.id) b = Math.max(b, dofBlurPx({ f: 35, N: st.portrait.N, s, d: L.dist, sensorW: 23.5 }));
    blur[L.id] = b;
    motion[L.id] = L.speed ? motionBlurPx({ v: L.speed, d: L.dist, f: st.f, t: st.t, sensorW: S.w }) : 0;
  }
  const shake = shakeBlurPx({ fEquiv: st.f * S.crop, t: st.frames > 1 ? 1 / 15 : st.t, stabStops: st.stabStops || 0, tripod: st.tripod });
  const noise = noiseLevel(st.iso, S.noise, st.frames || 1);
  const tone = {};
  for (const [k, r] of Object.entries(scene.regions)) tone[k] = toneOf(r.lum, st.expStops, st.hdr);
  const clipped = Object.values(scene.regions).reduce((a, r) => a + (!st.hdr && r.lum * Math.pow(2, st.expStops) > 1 ? r.area : 0), 0);
  return { off: st.expStops, hdr: !!st.hdr, blur, motion, shake, noise, tone, clipped, detail: st.detail ?? 1, zoom: st.zoom ?? 1, ghost: (st.frames || 1) > 1, subject: focusLayer.id };
}

// ------------------------------------------------------------------ rendering
const SRGB2LIN = new Float32Array(256).map((_, i) => { const v = i / 255; return v <= 0.04045 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4); });
const LIN2SRGB = new Uint8ClampedArray(4096).map((_, i) => { const v = i / 4095; return 255 * (v <= 0.0031308 ? v * 12.92 : 1.055 * Math.pow(v, 1 / 2.4) - 0.055); });
const mk = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };
const layerCache = new Map();

function layerCanvas(scene, L, W, H, zoom) {
  const key = `${scene.name}|${L.id}|${W}|${zoom.toFixed(3)}`;
  if (layerCache.has(key)) return layerCache.get(key);
  const c = mk(W, H), x = c.getContext('2d');
  x.translate(W / 2, H / 2); x.scale(zoom, zoom); x.translate(-W / 2, -H / 2);
  L.draw(x, W, H);
  if (layerCache.size > 80) layerCache.clear();
  layerCache.set(key, c);
  return c;
}
// blur: the canvas blur filter where the browser has it (a blur circle of px ≈ a Gaussian of px / 2.5), otherwise shrink and
// enlarge in halving steps, which stays smooth (works in every browser); px is the blur in IMG_W pixels
const HAS_FILTER = (() => { try { const x = document.createElement('canvas').getContext('2d'); x.filter = 'blur(2px)'; return x.filter === 'blur(2px)'; } catch (e) { return false; } })();
function blurred(src, px, W) {
  const p = (px * W) / 800;
  if (p < 0.7) return src;
  const out = mk(src.width, src.height), ox = out.getContext('2d');
  if (HAS_FILTER) {
    const pad = Math.ceil(p);   // draw the edges out a little so the borders do not fade to transparent
    ox.filter = `blur(${(p / 2.5).toFixed(2)}px)`;
    ox.drawImage(src, -pad, -pad, src.width + 2 * pad, src.height + 2 * pad);
    return out;
  }
  let cur = src, w = src.width, h = src.height; const target = Math.max(2, src.width / Math.min(64, p / 1.2));
  while (w / 2 >= target) { w = Math.round(w / 2); h = Math.round(h / 2); const c = mk(w, h), cx = c.getContext('2d'); cx.imageSmoothingQuality = 'high'; cx.drawImage(cur, 0, 0, w, h); cur = c; }
  while (w * 2 <= src.width) { w *= 2; h *= 2; const c = mk(w, h), cx = c.getContext('2d'); cx.imageSmoothingQuality = 'high'; cx.drawImage(cur, 0, 0, w, h); cur = c; }
  ox.imageSmoothingQuality = 'high'; ox.drawImage(cur, 0, 0, src.width, src.height);
  return out;
}
// average copies of a layer along x: a motion streak of px pixels
function streaked(src, px, W, ghosts = 0) {
  const p = (px * W) / 800;
  const out = mk(src.width, src.height), ox = out.getContext('2d');
  if (ghosts) { for (let i = 0; i < ghosts; i++) { ox.globalAlpha = 1 / (i + 1); ox.drawImage(src, (i - (ghosts - 1) / 2) * W * 0.05, 0); } return out; }
  if (p < 0.7) return src;
  const n = Math.min(28, Math.ceil(p));
  for (let i = 0; i < n; i++) { ox.globalAlpha = 1 / (i + 1); ox.drawImage(src, -p / 2 + (p * i) / Math.max(1, n - 1), 0); }
  return out;
}

// draws the shot and returns { hist (64 bins), clipped (share of blown pixels), mean }
export function render(canvas, scene, m, { tilt = 0, grid = false, focusBox = null, seed = 1 } = {}) {
  const W = canvas.width, H = canvas.height, ctx = canvas.getContext('2d');
  const work = mk(W, H), wx = work.getContext('2d');
  for (const L of scene.layers) {
    let c = layerCanvas(scene, L, W, H, m.zoom);
    c = blurred(c, m.blur[L.id], W);
    if (m.ghost && L.speed) c = streaked(c, 0, W, 3);
    else if (m.motion[L.id] > 0.7) c = streaked(c, m.motion[L.id], W);
    wx.drawImage(c, 0, 0);
  }
  let img = work;
  if (m.shake > 0.7) { const s = mk(W, H), sx = s.getContext('2d'); const p = (m.shake * W) / 800, n = Math.min(20, Math.ceil(p)); for (let i = 0; i < n; i++) { sx.globalAlpha = 1 / (i + 1); sx.drawImage(img, -p / 2 + (p * i) / Math.max(1, n - 1), (-p / 2 + (p * i) / Math.max(1, n - 1)) * 0.6); } img = s; }
  if (m.detail < 0.999) { const w = Math.max(8, Math.round(W * m.detail)), h = Math.max(8, Math.round(H * m.detail)); const s = mk(w, h); s.getContext('2d').drawImage(img, 0, 0, w, h); const b = mk(W, H), bx = b.getContext('2d'); bx.imageSmoothingEnabled = false; bx.drawImage(s, 0, 0, W, H); img = b; }
  ctx.save(); ctx.clearRect(0, 0, W, H);
  if (tilt) { const a = (tilt * Math.PI) / 180, k = 1 + Math.abs(Math.sin(a)) * 1.6; ctx.translate(W / 2, H / 2); ctx.rotate(a); ctx.scale(k, k); ctx.translate(-W / 2, -H / 2); }
  ctx.drawImage(img, 0, 0); ctx.restore();
  // exposure, tone and grain, pixel by pixel
  const d = ctx.getImageData(0, 0, W, H), px = d.data, gain = Math.pow(2, m.off + (scene.headroom || 0)), hdr = !!m.hdr;
  const hist = new Array(64).fill(0); let clip = 0, sum = 0;
  let r = seed * 9301 + 49297;
  const rnd = () => ((r = (r * 9301 + 49297) % 233280) / 233280);
  const amp = m.noise;
  // HDR, the way phones do it: bright parts of the scene are blended in from a darker exposure, so a window keeps its
  // colours while the face is brightened. (The clipping check in metrics() uses the same idea: with HDR nothing blows.)
  const lgLo = Math.log2(gain), lgHi = Math.log2(Math.min(gain, 1.7));
  for (let i = 0; i < px.length; i += 4) {
    const gn = amp ? (rnd() + rnd() + rnd() - 1.5) * amp * 2.2 : 0;
    let lum = 0, g = gain;
    if (hdr) { const src = 0.2126 * SRGB2LIN[px[i]] + 0.7152 * SRGB2LIN[px[i + 1]] + 0.0722 * SRGB2LIN[px[i + 2]]; let w = Math.min(1, Math.max(0, (src - 0.02) / 0.38)); w = w * w * (3 - 2 * w); g = Math.pow(2, lgLo + (lgHi - lgLo) * w); }
    for (let k = 0; k < 3; k++) {
      let x = SRGB2LIN[px[i + k]] * g;
      if (hdr && x > 0.9) x = 0.9 + 0.1 * (1 - Math.exp(-(x - 0.9) / 0.1));
      x += gn * (0.6 + 0.4 * Math.sqrt(Math.max(0, x))) + (amp ? (rnd() - 0.5) * amp * 0.6 : 0);
      x = x < 0 ? 0 : x > 1 ? 1 : x;
      const v = LIN2SRGB[(x * 4095) | 0]; px[i + k] = v; lum += v * (k === 1 ? 0.7152 : k === 0 ? 0.2126 : 0.0722);
    }
    if (px[i] > 252 && px[i + 1] > 252 && px[i + 2] > 252) clip++;
    hist[Math.min(63, (lum / 4) | 0)]++; sum += lum;
  }
  ctx.putImageData(d, 0, 0);
  if (grid) { ctx.strokeStyle = 'rgba(255,255,255,.55)'; ctx.lineWidth = 1; ctx.beginPath(); for (const f of [1 / 3, 2 / 3]) { ctx.moveTo(W * f, 0); ctx.lineTo(W * f, H); ctx.moveTo(0, H * f); ctx.lineTo(W, H * f); } ctx.stroke(); }
  if (focusBox) { const [x, y] = focusBox; ctx.strokeStyle = '#ffd33d'; ctx.lineWidth = 2; ctx.strokeRect(x * W - 22, y * H - 22, 44, 44); }
  const n = px.length / 4;
  return { hist, clipped: clip / n, mean: sum / n / 255 };
}

// which layer a tap at (nx, ny) in 0..1 hits, front layers first (zoom taken into account)
export function hitLayer(scene, nx, ny, zoom = 1) {
  const x = 0.5 + (nx - 0.5) / zoom, y = 0.5 + (ny - 0.5) / zoom;
  for (const L of [...scene.layers].reverse()) { const b = L.box; if (b && x >= b[0] && x <= b[2] && y >= b[1] && y <= b[3]) return L; }
  return scene.layers[0];
}
