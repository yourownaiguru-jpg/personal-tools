// Pure colour maths. No DOM, so it can be imported in Node for tests.
import { NAMES } from "./names.js";

export const clamp = (v, lo, hi) => Math.min(hi, Math.max(lo, v));
const hex2 = n => n.toString(16).padStart(2, "0").toUpperCase();
export const toHex = ([r, g, b]) => "#" + hex2(r) + hex2(g) + hex2(b);
export const fromHex = h => {
  const m = /^#?([0-9a-f]{6})$/i.exec(h.trim());
  if (!m) return null;
  return [0, 2, 4].map(i => parseInt(m[1].slice(i, i + 2), 16));
};

export function toHsl([r, g, b]) {
  r /= 255; g /= 255; b /= 255;
  const mx = Math.max(r, g, b), mn = Math.min(r, g, b), d = mx - mn;
  const l = (mx + mn) / 2;
  let h = 0, s = 0;
  if (d > 0) {
    s = d / (1 - Math.abs(2 * l - 1));
    if (mx === r) h = ((g - b) / d + 6) % 6;
    else if (mx === g) h = (b - r) / d + 2;
    else h = (r - g) / d + 4;
    h *= 60;
  }
  return [Math.round(h) % 360, Math.round(s * 100), Math.round(l * 100)];
}
export function fromHsl([h, s, l]) {
  h = ((h % 360) + 360) % 360; s /= 100; l /= 100;
  const c = (1 - Math.abs(2 * l - 1)) * s, x = c * (1 - Math.abs(((h / 60) % 2) - 1)), m = l - c / 2;
  const [r, g, b] = h < 60 ? [c, x, 0] : h < 120 ? [x, c, 0] : h < 180 ? [0, c, x] : h < 240 ? [0, x, c] : h < 300 ? [x, 0, c] : [c, 0, x];
  return [r, g, b].map(v => Math.round((v + m) * 255));
}

// Simple on-screen estimate (no ICC profile): K = 1 - max, then the rest.
export function toCmyk([r, g, b]) {
  r /= 255; g /= 255; b /= 255;
  const k = 1 - Math.max(r, g, b);
  if (k >= 1) return [0, 0, 0, 100];
  return [(1 - r - k) / (1 - k), (1 - g - k) / (1 - k), (1 - b - k) / (1 - k), k].map(v => Math.round(v * 100));
}

// sRGB <-> CIE Lab (D65)
const lin = v => { v /= 255; return v <= 0.04045 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4); };
const unlin = v => 255 * (v <= 0.0031308 ? 12.92 * v : 1.055 * Math.pow(v, 1 / 2.4) - 0.055);
const WX = 0.95047, WY = 1, WZ = 1.08883;
const f = t => t > 216 / 24389 ? Math.cbrt(t) : (24389 / 27 * t + 16) / 116;
const finv = t => t * t * t > 216 / 24389 ? t * t * t : (116 * t - 16) / (24389 / 27);
export function toLab([r, g, b]) {
  const R = lin(r), G = lin(g), B = lin(b);
  const x = f((0.4124564 * R + 0.3575761 * G + 0.1804375 * B) / WX);
  const y = f(0.2126729 * R + 0.7151522 * G + 0.0721750 * B);
  const z = f((0.0193339 * R + 0.1191920 * G + 0.9503041 * B) / WZ);
  return [116 * y - 16, 500 * (x - y), 200 * (y - z)];
}
export function fromLab([L, a, b]) {
  const fy = (L + 16) / 116, fx = fy + a / 500, fz = fy - b / 200;
  const X = WX * finv(fx), Y = WY * finv(fy), Z = WZ * finv(fz);
  const R = 3.2404542 * X - 1.5371385 * Y - 0.4985314 * Z;
  const G = -0.9692660 * X + 1.8760108 * Y + 0.0415560 * Z;
  const B = 0.0556434 * X - 0.2040259 * Y + 1.0572252 * Z;
  return [R, G, B].map(v => clamp(Math.round(unlin(clamp(v, 0, 1))), 0, 255));
}
export const labDist = (p, q) => Math.hypot(p[0] - q[0], p[1] - q[1], p[2] - q[2]);

// Colour names
const NAME_LABS = NAMES.map(n => toLab(n.rgb));
export function nearestName(rgb) {
  const lab = toLab(rgb);
  let best = 0, bd = Infinity;
  for (let i = 0; i < NAME_LABS.length; i++) {
    const d = labDist(lab, NAME_LABS[i]);
    if (d < bd) { bd = d; best = i; }
  }
  return NAMES[best].name;
}

// WCAG 2.x
export function luminance([r, g, b]) { return 0.2126 * lin(r) + 0.7152 * lin(g) + 0.0722 * lin(b); }
export function contrastRatio(a, b) {
  const la = luminance(a), lb = luminance(b);
  return (Math.max(la, lb) + 0.05) / (Math.min(la, lb) + 0.05);
}
export const textOn = rgb => contrastRatio(rgb, [0, 0, 0]) >= contrastRatio(rgb, [255, 255, 255]) ? "#000000" : "#FFFFFF";
export function wcag(ratio) {
  return { aaNormal: ratio >= 4.5, aaLarge: ratio >= 3, aaaNormal: ratio >= 7, aaaLarge: ratio >= 4.5 };
}

// Harmonies from a base colour (hue rotation in HSL)
export function harmonies(rgb) {
  const [h, s, l] = toHsl(rgb);
  const rot = d => fromHsl([h + d, s, l]);
  return {
    Complementary: [rgb, rot(180)],
    Analogous: [rot(-30), rgb, rot(30)],
    Triadic: [rgb, rot(120), rot(240)],
  };
}

// Seeded PRNG so the same photo always gives the same palette.
function mulberry32(a) {
  return () => {
    a |= 0; a = a + 0x6D2B79F5 | 0;
    let t = Math.imul(a ^ a >>> 15, 1 | a);
    t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t;
    return ((t ^ t >>> 14) >>> 0) / 4294967296;
  };
}

/**
 * Dominant colours by k-means in Lab.
 * data: RGBA bytes. Returns [{rgb, share}] sorted by share (descending), shares sum to 1.
 * May return fewer than `count` colours when the image has fewer distinct colours.
 */
export function extractPalette(data, count, seed = 20240229) {
  const labs = [];
  for (let i = 0; i < data.length; i += 4) {
    if (data[i + 3] < 128) continue; // ignore transparent pixels
    labs.push(toLab([data[i], data[i + 1], data[i + 2]]));
  }
  const n = labs.length;
  if (!n) return [];
  const rand = mulberry32(seed);
  const K = Math.min(count + 4, 12, n);

  // k-means++ initialisation
  const cent = [labs[Math.floor(rand() * n)].slice()];
  const d2 = new Float64Array(n).fill(Infinity);
  while (cent.length < K) {
    const c = cent[cent.length - 1];
    let sum = 0;
    for (let i = 0; i < n; i++) {
      const d = labDist(labs[i], c) ** 2;
      if (d < d2[i]) d2[i] = d;
      sum += d2[i];
    }
    if (sum === 0) break; // all remaining pixels equal existing centres
    let r = rand() * sum, pick = n - 1;
    for (let i = 0; i < n; i++) { r -= d2[i]; if (r <= 0) { pick = i; break; } }
    cent.push(labs[pick].slice());
  }

  const assign = new Int32Array(n).fill(-1);
  for (let it = 0; it < 25; it++) {
    let changed = 0;
    const sums = cent.map(() => [0, 0, 0, 0]);
    for (let i = 0; i < n; i++) {
      let b = 0, bd = Infinity;
      for (let k = 0; k < cent.length; k++) {
        const d = labDist(labs[i], cent[k]);
        if (d < bd) { bd = d; b = k; }
      }
      if (assign[i] !== b) { assign[i] = b; changed++; }
      const s = sums[b]; s[0] += labs[i][0]; s[1] += labs[i][1]; s[2] += labs[i][2]; s[3]++;
    }
    sums.forEach((s, k) => { if (s[3]) cent[k] = [s[0] / s[3], s[1] / s[3], s[2] / s[3]]; });
    if (!changed) break;
  }
  const w = new Array(cent.length).fill(0);
  for (let i = 0; i < n; i++) w[assign[i]]++;
  let cl = cent.map((lab, k) => ({ lab, w: w[k] })).filter(c => c.w > 0);

  const merge = (i, j) => {
    const a = cl[i], b = cl[j], t = a.w + b.w;
    cl[i] = { lab: a.lab.map((v, x) => (v * a.w + b.lab[x] * b.w) / t), w: t };
    cl.splice(j, 1);
  };
  const closest = cost => {
    let bi = -1, bj = -1, bv = Infinity;
    for (let i = 0; i < cl.length; i++) for (let j = i + 1; j < cl.length; j++) {
      const v = cost(cl[i], cl[j]);
      if (v < bv) { bv = v; bi = i; bj = j; }
    }
    return { bi, bj, bv };
  };
  // 1) merge near-duplicates (Lab distance under 12)
  for (;;) {
    if (cl.length < 2) break;
    const { bi, bj, bv } = closest((a, b) => labDist(a.lab, b.lab));
    if (bv >= 12) break;
    merge(bi, bj);
  }
  // 2) reduce to the requested count, merging the pair that costs least (Ward)
  while (cl.length > count) {
    const { bi, bj } = closest((a, b) => labDist(a.lab, b.lab) ** 2 * a.w * b.w / (a.w + b.w));
    merge(bi, bj);
  }
  // 3) drop specks under 1% when other colours exist
  cl = cl.filter(c => c.w / n >= 0.01 || cl.length === 1);
  const total = cl.reduce((s, c) => s + c.w, 0);
  return cl.sort((a, b) => b.w - a.w).map(c => ({ rgb: fromLab(c.lab), share: c.w / total }));
}
