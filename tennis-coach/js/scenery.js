// Procedural scenery: PBR textures (map + roughness + normal), trees, scatter, grass, skyline, hall details.
// Everything is generated in code (no image or model files). Deterministic by seed. three.js r128, global THREE.
/* global THREE */
const T = THREE;
const TAU = Math.PI * 2;
const mod = (a, n) => ((a % n) + n) % n;
const clamp = (x, a = 0, b = 1) => (x < a ? a : x > b ? b : x);
const lerp = (a, b, t) => a + (b - a) * t;

export function rng(seed) {
  let a = (seed >>> 0) || 1;
  return () => { a |= 0; a = (a + 0x6D2B79F5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}
function hash2(x, y, s) {
  let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263) + Math.imul(s | 0, 1442695041);
  h = Math.imul(h ^ (h >>> 13), 1274126177); h ^= h >>> 16;
  return (h >>> 0) / 4294967296;
}
// periodic value noise: x,y in lattice units, periods px,py (integers) so the result tiles
function vnoise(x, y, px, py, s) {
  const x0 = Math.floor(x), y0 = Math.floor(y), fx = x - x0, fy = y - y0;
  const sx = fx * fx * (3 - 2 * fx), sy = fy * fy * (3 - 2 * fy);
  const xa = mod(x0, px), xb = mod(x0 + 1, px), ya = mod(y0, py), yb = mod(y0 + 1, py);
  const a = hash2(xa, ya, s), b = hash2(xb, ya, s), c = hash2(xa, yb, s), d = hash2(xb, yb, s);
  return a + (b - a) * sx + (c - a) * sy + (a - b - c + d) * sx * sy;
}
function fbm(u, v, fx, fy, oct, s) {
  let sum = 0, amp = 0.5, tot = 0;
  for (let o = 0; o < oct; o++) { sum += amp * vnoise(u * fx, v * fy, fx, fy, s + o * 31); tot += amp; fx *= 2; fy *= 2; amp *= 0.5; }
  return sum / tot;
}

// ---------------------------------------------------------------- texture baking
const CACHE = new Map();
function mkTex(data, size, repeat = true) {
  const t = new T.DataTexture(data, size, size, T.RGBAFormat);
  t.wrapS = t.wrapT = repeat ? T.RepeatWrapping : T.ClampToEdgeWrapping;
  t.magFilter = T.LinearFilter; t.minFilter = T.LinearMipmapLinearFilter;
  t.generateMipmaps = true; t.anisotropy = 8; t.needsUpdate = true;
  return t;
}
function pack(e, repeat) {
  return { map: mkTex(e.col, e.size, repeat), roughnessMap: mkTex(e.rgh, e.size, repeat), normalMap: mkTex(e.nor, e.size, repeat) };
}
function normalsFrom(hgt, size, ns, nor) {
  for (let y = 0; y < size; y++) {
    const yu = mod(y + 1, size), yd = mod(y - 1, size);
    for (let x = 0; x < size; x++) {
      const xr = mod(x + 1, size), xl = mod(x - 1, size);
      const gx = hgt[y * size + xr] - hgt[y * size + xl], gy = hgt[yu * size + x] - hgt[yd * size + x];
      let nx = -gx * ns, ny = -gy * ns, nz = 1;
      const l = Math.hypot(nx, ny, nz); nx /= l; ny /= l; nz /= l;
      const i = (y * size + x) * 4;
      nor[i] = (nx * 0.5 + 0.5) * 255; nor[i + 1] = (ny * 0.5 + 0.5) * 255; nor[i + 2] = (nz * 0.5 + 0.5) * 255; nor[i + 3] = 255;
    }
  }
}
// gen(u, v, o, x, y) fills o = {r,g,b (0..255), h (0..1), ro (0..1), a}; v runs up the texture
function bake(key, size, gen, ns) {
  let e = CACHE.get(key);
  if (!e) {
    const n = size * size;
    const col = new Uint8Array(n * 4), rgh = new Uint8Array(n * 4), nor = new Uint8Array(n * 4), hgt = new Float32Array(n);
    const o = { r: 0, g: 0, b: 0, h: 0, ro: 0.5, a: 255 };
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        o.a = 255; gen(x / size, y / size, o, x, y);
        const i = y * size + x, j = i * 4;
        col[j] = clamp(o.r, 0, 255); col[j + 1] = clamp(o.g, 0, 255); col[j + 2] = clamp(o.b, 0, 255); col[j + 3] = o.a;
        hgt[i] = o.h;
        const rv = clamp(o.ro) * 255; rgh[j] = rgh[j + 1] = rgh[j + 2] = rv; rgh[j + 3] = 255;
      }
    }
    normalsFrom(hgt, size, ns, nor);
    e = { col, rgh, nor, size };
    CACHE.set(key, e);
  }
  return pack(e, true);
}
const rgbOf = (c, d) => {
  if (!c) return d;
  if (Array.isArray(c)) return c;
  const k = new T.Color(c); return [k.r * 255, k.g * 255, k.b * 255];
};

function woodGen({ planks = 12, len = 2, base = [178, 140, 100], seed = 3, size = 512, gloss = 0.36 }) {
  return (u, v, o) => {
    const rowf = v * planks, row = Math.floor(rowf), fv = rowf - row;
    const off = hash2(row, 0, seed);
    const uu = u * len + off * len, seg = Math.floor(uu), fu = uu - seg;
    const sid = hash2(row, mod(seg, len), seed + 1);
    const tint = 0.84 + 0.3 * sid;
    const g = fbm(u + sid * 3.7, v + sid, 2, planks * 6, 3, seed + 5);
    const streak = fbm(u, v, 5, planks * 36, 2, seed + 9);
    const k = tint * (0.82 + 0.4 * g) * (1 - 0.14 * streak);
    const dseam = Math.min(Math.min(fv, 1 - fv) * size / planks, Math.min(fu, 1 - fu) * size / len);
    const seam = dseam < 1.5 ? 0.5 : dseam < 3 ? 0.8 : 1;
    o.r = base[0] * k * seam; o.g = base[1] * k * seam; o.b = base[2] * k * seam;
    o.h = clamp(dseam / 4) * 0.5 + g * 0.35 + streak * 0.15;
    o.ro = (dseam < 2 ? 0.75 : gloss + 0.22 * streak + 0.1 * sid);
  };
}
function rubberGen({ base = [58, 130, 100], seed = 41, fine = 1, rough = 0.78, fleck = 0.03 }) {
  return (u, v, o, x, y) => {
    const f = hash2(x, y, seed), p = fbm(u, v, 96, 96, 2, seed + 1), big = fbm(u, v, 4, 4, 3, seed + 2);
    let k = (0.95 + 0.1 * p) * (0.96 + 0.08 * big);
    const fl = hash2(x, y, seed + 7);
    if (fl > 1 - fleck) k *= 1.3; else if (fl < fleck) k *= 0.7;
    o.r = base[0] * k; o.g = base[1] * k; o.b = base[2] * k;
    o.h = (p * 0.7 + f * 0.3 * fine);
    o.ro = rough - 0.12 * p + 0.04 * f;
  };
}

// ---- leaf cards drawn with the 2D canvas, then baked into RGBA with colour bled under the transparent area
function leafBake(kind, size, seed) {
  const key = 'leaf' + kind + size + seed;
  let e = CACHE.get(key);
  if (!e) {
    const c = document.createElement('canvas'); c.width = c.height = size;
    const x = c.getContext('2d'); const r = rng(seed + 100);
    const S = size / 256;
    x.lineCap = 'round';
    if (kind === 'broad') {
      const leaf = (px, py, ang, l, hue, lig) => {
        x.save(); x.translate(px, py); x.rotate(ang);
        const w = l * 0.36;
        const gr = x.createLinearGradient(-w, 0, w, 0);
        gr.addColorStop(0, `hsl(${hue},52%,${lig - 5}%)`); gr.addColorStop(0.5, `hsl(${hue + 4},55%,${lig + 6}%)`); gr.addColorStop(1, `hsl(${hue},50%,${lig - 3}%)`);
        x.fillStyle = gr; x.strokeStyle = `hsl(${hue},45%,${lig - 12}%)`; x.lineWidth = 1 * S;
        x.beginPath(); x.moveTo(0, 0); x.quadraticCurveTo(w * 1.5, -l * 0.35, 0, -l); x.quadraticCurveTo(-w * 1.5, -l * 0.35, 0, 0); x.fill(); x.stroke();
        x.strokeStyle = `hsla(${hue + 10},45%,${lig + 18}%,.8)`; x.lineWidth = 1.2 * S; x.beginPath(); x.moveTo(0, 0); x.lineTo(0, -l * 0.92); x.stroke();
        x.lineWidth = 0.7 * S; for (let k = 1; k < 5; k++) { const yy = -l * k * 0.18; x.beginPath(); x.moveTo(0, yy); x.lineTo(w * 0.8, yy - l * 0.12); x.moveTo(0, yy); x.lineTo(-w * 0.8, yy - l * 0.12); x.stroke(); }
        x.restore();
      };
      const n = 70, pts = [];
      for (let i = 0; i < n; i++) { const a = r() * TAU, d = Math.sqrt(r()) * 0.42 * size; pts.push([size / 2 + Math.cos(a) * d, size / 2 + Math.sin(a) * d]); }
      x.strokeStyle = 'rgb(84,64,44)'; x.lineWidth = 1.6 * S;
      for (const [px, py] of pts) { x.beginPath(); x.moveTo(size / 2, size / 2); x.lineTo(px, py); x.stroke(); }
      for (const [px, py] of pts) { const ang = Math.atan2(py - size / 2, px - size / 2) + Math.PI / 2 + (r() - 0.5) * 0.9; leaf(px, py, ang, (30 + r() * 22) * S, 88 + r() * 34, 24 + r() * 14); }
    } else if (kind === 'needle') {
      x.strokeStyle = 'rgb(70,52,36)'; x.lineWidth = 3 * S;
      x.beginPath(); x.moveTo(size * 0.5, size); x.lineTo(size * 0.5, size * 0.1); x.stroke();
      for (let i = 0; i < 520; i++) {
        const t = r(); const by = size * (0.95 - 0.8 * t), bx = size * 0.5 + (r() - 0.5) * 4;
        const side = r() < 0.5 ? -1 : 1, ang = side * (0.5 + r() * 0.9) - Math.PI / 2 + (r() - 0.5) * 0.4, l = (30 + r() * 70) * S * (0.5 + 0.6 * Math.sin(Math.PI * (0.1 + 0.9 * t)));
        x.strokeStyle = `hsl(${128 + r() * 24},${34 + r() * 14}%,${14 + r() * 18}%)`; x.lineWidth = (1.1 + r()) * S;
        x.beginPath(); x.moveTo(bx, by); x.lineTo(bx + Math.cos(ang) * l, by + Math.sin(ang) * l * 0.8 + l * 0.15); x.stroke();
      }
    } else { // frond
      x.strokeStyle = 'rgb(120,130,60)'; x.lineWidth = 3 * S;
      x.beginPath(); x.moveTo(size * 0.5, size); x.lineTo(size * 0.5, size * 0.02); x.stroke();
      for (let i = 0; i < 46; i++) {
        const t = i / 46, y0 = size * (0.97 - 0.93 * t), prof = Math.sin(Math.PI * Math.min(1, 0.12 + 0.95 * t)) * 0.5 + 0.1, l = size * 0.47 * prof;
        for (const s of [-1, 1]) {
          x.strokeStyle = `hsl(${96 + r() * 26},${50 + r() * 14}%,${22 + r() * 14}%)`; x.lineWidth = (3.2 - 1.8 * t) * S;
          x.beginPath(); x.moveTo(size * 0.5, y0); x.quadraticCurveTo(size * 0.5 + s * l * 0.5, y0 - l * 0.1, size * 0.5 + s * l, y0 + l * 0.22); x.stroke();
        }
      }
    }
    const src = x.getImageData(0, 0, size, size).data;
    const col = new Uint8Array(size * size * 4), rgh = new Uint8Array(size * size * 4), nor = new Uint8Array(size * size * 4), hgt = new Float32Array(size * size);
    let ar = 0, ag = 0, ab = 0, an = 0;
    for (let i = 0; i < size * size; i++) if (src[i * 4 + 3] > 200) { ar += src[i * 4]; ag += src[i * 4 + 1]; ab += src[i * 4 + 2]; an++; }
    ar /= an || 1; ag /= an || 1; ab /= an || 1;
    for (let yy = 0; yy < size; yy++) {
      for (let xx = 0; xx < size; xx++) {
        const si = ((size - 1 - yy) * size + xx) * 4, di = (yy * size + xx) * 4, a = src[si + 3];
        if (a < 12) { col[di] = ar; col[di + 1] = ag; col[di + 2] = ab; } else { col[di] = src[si]; col[di + 1] = src[si + 1]; col[di + 2] = src[si + 2]; }
        col[di + 3] = a;
        hgt[yy * size + xx] = (a / 255) * (0.4 + (col[di + 1] / 255));
        const rv = 150 + hash2(xx, yy, seed) * 40; rgh[di] = rgh[di + 1] = rgh[di + 2] = rv; rgh[di + 3] = 255;
      }
    }
    normalsFrom(hgt, size, 3, nor);
    e = { col, rgh, nor, size };
    CACHE.set(key, e);
  }
  return pack(e, false);
}

export function procTextures() {
  return {
    wood(o = {}) {
      const size = o.size || 512, key = 'wood' + JSON.stringify(o);
      return bake(key, size, woodGen({ ...o, size, base: rgbOf(o.color, [178, 140, 100]) }), 5);
    },
    court(o = {}) {
      const size = o.size || 256;
      return bake('court' + JSON.stringify(o), size, rubberGen({ base: rgbOf(o.color, [56, 140, 106]), seed: 51, rough: o.rough ?? 0.52, fleck: 0.02 }), 1.2);
    },
    rubber(o = {}) {
      const size = o.size || 256;
      return bake('rubber' + JSON.stringify(o), size, rubberGen({ base: rgbOf(o.color, [60, 62, 66]), seed: 61, rough: o.rough ?? 0.85, fleck: 0.05 }), 2.5);
    },
    concrete(o = {}) {
      const size = o.size || 256, base = rgbOf(o.color, [158, 158, 152]), joints = o.joints ?? 2;
      return bake('concrete' + JSON.stringify(o), size, (u, v, q, x, y) => {
        const b = fbm(u, v, 5, 5, 4, 31), p = hash2(x, y, 32), fine = fbm(u, v, 64, 64, 2, 33);
        let k = 0.9 + 0.2 * b; if (p > 0.995) k *= 0.75;
        const jd = joints ? Math.min(Math.min(mod(u * joints, 1), 1 - mod(u * joints, 1)), Math.min(mod(v * joints, 1), 1 - mod(v * joints, 1))) * size / joints : 99;
        const j = jd < 1.5 ? 0.78 : 1;
        q.r = base[0] * k * j; q.g = base[1] * k * j; q.b = base[2] * k * j;
        q.h = fine * 0.5 + b * 0.3 + (jd < 1.5 ? -0.3 : 0.2) + 0.2; q.ro = 0.82 - 0.2 * b + 0.1 * fine;
      }, 1.8);
    },
    grass(o = {}) {
      const size = o.size || 512;
      return bake('grass' + JSON.stringify(o), size, (u, v, q, x, y) => {
        const clump = fbm(u, v, 6, 6, 3, 11), bl = fbm(u, v, 128, 32, 2, 12), dry = fbm(u, v, 3, 3, 3, 13), f = hash2(x, y, 14);
        let r = lerp(58, 104, clump), g = lerp(104, 128, clump), b = lerp(34, 48, clump);
        if (dry > 0.62) { const t = clamp((dry - 0.62) * 4); r = lerp(r, 146, t); g = lerp(g, 130, t); b = lerp(b, 70, t); }
        const k = 0.68 + 0.7 * bl + 0.12 * f;
        q.r = r * k; q.g = g * k; q.b = b * k; q.h = bl * 0.7 + f * 0.3; q.ro = 0.86 + 0.1 * f;
      }, 4);
    },
    bark(o = {}) {
      const size = o.size || 256, base = rgbOf(o.color, [96, 76, 60]);
      return bake('bark' + JSON.stringify(o), size, (u, v, q) => {
        const ridge = 1 - Math.abs(2 * fbm(u, v, 8, 3, 3, 22) - 1), cr = fbm(u, v, 5, 24, 2, 23), li = fbm(u, v, 3, 3, 3, 24);
        const h = Math.pow(ridge, 1.5) * 0.8 + cr * 0.2, s = 0.3 + 0.9 * h;
        let r = base[0] * s, g = base[1] * s, b = base[2] * s;
        if (li > 0.62) { const t = clamp((li - 0.62) * 3) * 0.6; r = lerp(r, 112, t); g = lerp(g, 124, t); b = lerp(b, 88, t); }
        q.r = r; q.g = g; q.b = b; q.h = h; q.ro = 0.92 - 0.1 * h;
      }, 6);
    },
    leaf(o = {}) { return leafBake(o.kind || 'broad', o.size || 256, o.seed || 1); },
    brick(o = {}) {
      const size = o.size || 256, base = rgbOf(o.color, [150, 78, 56]);
      return bake('brick' + JSON.stringify(o), size, (u, v, q, x, y) => {
        const rows = 8, rf = v * rows, row = Math.floor(rf), fv = rf - row;
        const cu = u * 4 + (row % 2) * 0.5, seg = Math.floor(cu), fu = cu - seg;
        const id = hash2(row, mod(seg, 4), 71), d = Math.min(Math.min(fv, 1 - fv) * size / rows, Math.min(fu, 1 - fu) * size / 4);
        const mortar = d < 2.2, n = fbm(u, v, 32, 32, 2, 72);
        if (mortar) { q.r = 168 * (0.9 + 0.2 * n); q.g = q.r * 0.98; q.b = q.r * 0.94; q.h = 0; q.ro = 0.95; return; }
        const k = (0.78 + 0.4 * id) * (0.85 + 0.3 * n);
        q.r = base[0] * k; q.g = base[1] * k; q.b = base[2] * k; q.h = 0.7 + n * 0.2; q.ro = 0.88;
      }, 5);
    },
    sand(o = {}) {
      const size = o.size || 256, base = rgbOf(o.color, [214, 190, 142]);
      return bake('sand' + JSON.stringify(o), size, (u, v, q, x, y) => {
        const f = hash2(x, y, 81), rip = fbm(u + 0.2 * fbm(u, v, 6, 6, 2, 82), v, 4, 14, 3, 83), k = 0.86 + 0.2 * rip + 0.1 * f;
        q.r = base[0] * k; q.g = base[1] * k; q.b = base[2] * k; q.h = rip * 0.6 + f * 0.4; q.ro = 0.95;
      }, 4);
    },
  };
}

// ---------------------------------------------------------------- geometry helpers
function mergeGeos(list) {
  let nv = 0, ni = 0, hasCol = false;
  for (const g of list) { nv += g.attributes.position.count; ni += g.index ? g.index.count : g.attributes.position.count; if (g.attributes.color) hasCol = true; }
  const P = new Float32Array(nv * 3), N = new Float32Array(nv * 3), U = new Float32Array(nv * 2), C = hasCol ? new Float32Array(nv * 3).fill(1) : null, I = new Uint32Array(ni);
  let vo = 0, io = 0;
  for (const g of list) {
    const p = g.attributes.position, n = g.attributes.normal, uv = g.attributes.uv, c = g.attributes.color;
    P.set(p.array, vo * 3); if (n) N.set(n.array, vo * 3); if (uv) U.set(uv.array, vo * 2);
    if (c) for (let i = 0; i < p.count; i++) { C[(vo + i) * 3] = c.getX(i); C[(vo + i) * 3 + 1] = c.getY(i); C[(vo + i) * 3 + 2] = c.getZ(i); }
    if (g.index) { for (let i = 0; i < g.index.count; i++) I[io++] = g.index.array[i] + vo; } else { for (let i = 0; i < p.count; i++) I[io++] = vo + i; }
    vo += p.count;
  }
  const out = new T.BufferGeometry();
  out.setAttribute('position', new T.BufferAttribute(P, 3)); out.setAttribute('normal', new T.BufferAttribute(N, 3)); out.setAttribute('uv', new T.BufferAttribute(U, 2));
  if (C) out.setAttribute('color', new T.BufferAttribute(C, 3));
  out.setIndex(new T.BufferAttribute(I, 1));
  return out;
}
const _m = new T.Matrix4(), _q = new T.Quaternion(), _e = new T.Euler(), _v = new T.Vector3(), _s = new T.Vector3();
function placed(geo, x, y, z, rx = 0, ry = 0, rz = 0, sx = 1, sy = sx, sz = sx) {
  const g = geo.clone();
  _q.setFromEuler(_e.set(rx, ry, rz)); _m.compose(_v.set(x, y, z), _q, _s.set(sx, sy, sz)); g.applyMatrix4(_m);
  return g;
}
function tint(geo, r, g, b) {
  const n = geo.attributes.position.count, c = new Float32Array(n * 3);
  for (let i = 0; i < n; i++) { c[i * 3] = r; c[i * 3 + 1] = g; c[i * 3 + 2] = b; }
  geo.setAttribute('color', new T.BufferAttribute(c, 3));
  return geo;
}
// a box whose UVs are in tile units (metres / tile) so textures keep a constant scale
function boxGeo(sx, sy, sz, tile = 1) {
  const g = new T.BoxGeometry(sx, sy, sz), uv = g.attributes.uv;
  const sc = [[sz, sy], [sz, sy], [sx, sz], [sx, sz], [sx, sy], [sx, sy]];
  for (let f = 0; f < 6; f++) for (let i = 0; i < 4; i++) { const k = f * 4 + i; uv.setXY(k, uv.getX(k) * sc[f][0] / tile, uv.getY(k) * sc[f][1] / tile); }
  return g;
}
function tubeGeo(pts, radii, seg, vScale = 0.6, uRep = 2) {
  const n = pts.length, P = [], N = [], U = [], I = [];
  let nrm = new T.Vector3(), tan = new T.Vector3(), bin = new T.Vector3(), dist = 0;
  tan.copy(pts[1]).sub(pts[0]).normalize();
  nrm.set(1, 0, 0); if (Math.abs(tan.x) > 0.9) nrm.set(0, 0, 1);
  nrm.sub(tan.clone().multiplyScalar(nrm.dot(tan))).normalize();
  for (let i = 0; i < n; i++) {
    if (i > 0) {
      const t2 = pts[Math.min(n - 1, i + 1)].clone().sub(pts[i - 1]).normalize();
      dist += pts[i].distanceTo(pts[i - 1]);
      const ax = tan.clone().cross(t2);
      if (ax.length() > 1e-5) { ax.normalize(); const ang = Math.acos(clamp(tan.dot(t2), -1, 1)); nrm.applyAxisAngle(ax, ang); }
      tan.copy(t2);
    } else tan.copy(pts[1]).sub(pts[0]).normalize();
    bin.copy(tan).cross(nrm).normalize();
    for (let j = 0; j <= seg; j++) {
      const a = (j / seg) * TAU, cx = Math.cos(a), sy = Math.sin(a);
      const dx = nrm.x * cx + bin.x * sy, dy = nrm.y * cx + bin.y * sy, dz = nrm.z * cx + bin.z * sy;
      P.push(pts[i].x + dx * radii[i], pts[i].y + dy * radii[i], pts[i].z + dz * radii[i]);
      N.push(dx, dy, dz); U.push((j / seg) * uRep, dist / vScale);
    }
  }
  for (let i = 0; i < n - 1; i++) for (let j = 0; j < seg; j++) {
    const a = i * (seg + 1) + j, b = a + seg + 1;
    I.push(a, b, a + 1, b, b + 1, a + 1);
  }
  const g = new T.BufferGeometry();
  g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new T.Float32BufferAttribute(N, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(U, 2));
  g.setIndex(I);
  return g;
}
function quadGeo(c0, c1, c2, c3, nrm) { // 4 corners (bl, br, tr, tl) and 4 normals
  const g = new T.BufferGeometry();
  g.setAttribute('position', new T.Float32BufferAttribute([c0.x, c0.y, c0.z, c1.x, c1.y, c1.z, c2.x, c2.y, c2.z, c3.x, c3.y, c3.z], 3));
  g.setAttribute('normal', new T.Float32BufferAttribute(nrm, 3));
  g.setAttribute('uv', new T.Float32BufferAttribute([0, 0, 1, 0, 1, 1, 0, 1], 2));
  g.setIndex([0, 1, 2, 0, 2, 3]);
  return g;
}

// wind sway injected into standard / depth materials; `u` = { uTime:{value}, uAmp:{value} }
function windify(mat, u, flutter = 0) {
  const prev = mat.onBeforeCompile;
  mat.onBeforeCompile = (sh, r) => {
    if (prev) prev(sh, r);
    sh.uniforms.uTime = u.uTime; sh.uniforms.uAmp = u.uAmp;
    sh.vertexShader = 'uniform float uTime;\nuniform float uAmp;\n' + sh.vertexShader.replace('#include <begin_vertex>', `#include <begin_vertex>
      #ifdef USE_INSTANCING
      float wph = instanceMatrix[3].x * 0.37 + instanceMatrix[3].z * 0.53;
      #else
      float wph = 0.0;
      #endif
      float wh = max(position.y, 0.0) / 8.0;
      float wsw = uAmp * wh * wh;
      transformed.x += sin(uTime * 1.6 + wph + position.y * 0.5 + position.z * 0.4) * wsw + sin(uTime * 0.7 + wph) * wsw * 0.6;
      transformed.z += cos(uTime * 1.25 + wph * 1.3 + position.x * 0.45) * wsw * 0.7;
      ${flutter ? `transformed += normal * sin(uTime * 6.0 + position.x * 5.0 + position.z * 4.0 + position.y * 3.0) * ${flutter.toFixed(3)} * wh;` : ''}`);
  };
  mat.customProgramCacheKey = () => 'wind' + flutter;
  return mat;
}
// leaf materials: lit from both sides without flipping the normal on back faces
function leafLighting(mat) {
  const prev = mat.onBeforeCompile;
  mat.onBeforeCompile = (sh, r) => { if (prev) prev(sh, r); sh.fragmentShader = sh.fragmentShader.replace('float faceDirection = gl_FrontFacing ? 1.0 : - 1.0;', 'float faceDirection = 1.0;'); };
  return mat;
}

const inRect = (x, z, r) => !!r && x > r.x0 && x < r.x1 && z > r.z0 && z < r.z1;
const excluded = (x, z, ex) => (!ex ? false : Array.isArray(ex) ? ex.some((r) => inRect(x, z, r)) : inRect(x, z, ex));

// ---------------------------------------------------------------- trees
const H0 = 8; // nominal height of every base tree geometry
function grow(r, start, dir, len, segs, up = 0.25, wob = 0.18) {
  const pts = [start.clone()], d = dir.clone().normalize();
  for (let i = 1; i <= segs; i++) {
    d.x += (r() - 0.5) * wob; d.z += (r() - 0.5) * wob; d.y += up / segs; d.normalize();
    pts.push(pts[i - 1].clone().addScaledVector(d, len / segs));
  }
  return pts;
}

function buildBroadleaf(r) {
  const trunks = [], clusters = [], blobs = [];
  const tr = H0 * 0.03;
  const tp = [];
  const ph = r() * 6;
  for (let i = 0; i <= 6; i++) { const t = i / 6; tp.push(new T.Vector3(Math.sin(t * 2.2 + ph) * 0.18 * t, t * H0 * 0.52, Math.cos(t * 1.7 + ph) * 0.15 * t)); }
  trunks.push(tubeGeo(tp, [tr * 1.5, tr * 1.1, tr * 0.98, tr * 0.9, tr * 0.82, tr * 0.74, tr * 0.65], 10, 0.7, 2));
  const trunkAt = (t) => { const f = t * 6, i = Math.min(5, Math.floor(f)); return tp[i].clone().lerp(tp[i + 1], f - i); };
  const tips = [];
  const branch = (start, dir, len, r0, depth) => {
    const segs = depth === 0 ? 6 : 4, pts = grow(r, start, dir, len, segs, depth === 0 ? 0.3 : 0.1, 0.2);
    const rad = pts.map((_, i) => lerp(r0, Math.max(0.018, r0 * 0.28), i / segs));
    trunks.push(tubeGeo(pts, rad, 6, 0.6, 2));
    tips.push(pts[pts.length - 1].clone());
    if (depth >= 1) tips.push(pts[Math.ceil(segs / 2)].clone());
    if (depth < 2) {
      const nc = depth === 0 ? 3 : 2;
      for (let k = 0; k < nc; k++) {
        const idx = 2 + Math.floor(r() * (segs - 2)), p = pts[idx];
        const d2 = pts[Math.min(segs, idx + 1)].clone().sub(p).normalize();
        d2.applyAxisAngle(new T.Vector3(0, 1, 0), (r() < 0.5 ? -1 : 1) * (0.6 + r() * 0.7)); d2.y += 0.25; 
        branch(p, d2, len * (0.5 + r() * 0.15), rad[idx] * 0.7, depth + 1);
      }
    }
  };
  const nb = 6 + Math.floor(r() * 3), az0 = r() * TAU;
  for (let k = 0; k < nb; k++) {
    const t = 0.55 + 0.45 * (k / nb) + r() * 0.05, az = az0 + k * 2.4, el = 0.45 + r() * 0.6;
    const dir = new T.Vector3(Math.sin(el) * Math.cos(az), Math.cos(el), Math.sin(el) * Math.sin(az));
    branch(trunkAt(Math.min(1, t)), dir, H0 * (0.3 + r() * 0.14) * (1.1 - 0.3 * t), tr * 0.62 * (1.1 - 0.4 * t), 0);
  }
  const top = tp[6].clone();
  const center = new T.Vector3(0, H0 * 0.72, 0);
  const csz = H0 * 0.27;
  const addCluster = (p, s) => { clusters.push({ p: p.clone(), s }); };
  for (const t of tips) addCluster(t, csz * (0.8 + r() * 0.5));
  addCluster(top, csz);
  for (let i = 0; i < 70; i++) { // fill: random points inside the canopy ellipsoid
    const a = r() * TAU, b = Math.acos(2 * r() - 1), rr = Math.cbrt(r());
    addCluster(new T.Vector3(Math.sin(b) * Math.cos(a) * H0 * 0.36 * rr, H0 * 0.74 + Math.cos(b) * H0 * 0.27 * rr, Math.sin(b) * Math.sin(a) * H0 * 0.36 * rr), csz * (0.9 + r() * 0.5));
  }
  const cards = [];
  for (const c of clusters) {
    const out = c.p.clone().sub(center);
    for (let q = 0; q < 3; q++) {
      const yaw = r() * Math.PI, tilt = q === 0 ? 1.2 + r() * 0.3 : (r() - 0.5) * 0.7, s = c.s * 0.5;
      const ex = new T.Vector3(Math.cos(yaw), 0, Math.sin(yaw)).multiplyScalar(s);
      const ey = new T.Vector3(0, Math.cos(tilt), 0).multiplyScalar(s).add(new T.Vector3(-Math.sin(yaw), 0, Math.cos(yaw)).multiplyScalar(Math.sin(tilt) * s));
      const corners = [c.p.clone().sub(ex).sub(ey), c.p.clone().add(ex).sub(ey), c.p.clone().add(ex).add(ey), c.p.clone().sub(ex).add(ey)];
      const nr = [];
      for (const k of corners) { const n = k.clone().sub(center).normalize().multiplyScalar(0.75); n.y += 0.55; n.normalize(); nr.push(n.x, n.y, n.z); }
      cards.push(quadGeo(corners[0], corners[1], corners[2], corners[3], nr));
    }
  }
  for (let i = 0; i < 12; i++) { // dark inner mass so the canopy has body and shadow
    const a = r() * TAU, rr = Math.sqrt(r());
    blobs.push(placed(new T.IcosahedronGeometry(1, 1), Math.cos(a) * H0 * 0.22 * rr, H0 * (0.6 + r() * 0.2), Math.sin(a) * H0 * 0.22 * rr, 0, r() * 6, 0, H0 * 0.07 * (0.8 + r() * 0.5), H0 * 0.06, H0 * 0.07 * (0.8 + r() * 0.5)));
  }
  return { trunk: mergeGeos(trunks), leaves: mergeGeos(cards), blobs: mergeGeos(blobs) };
}

function buildConifer(r) {
  const tp = [new T.Vector3(0, 0, 0), new T.Vector3(0.03, H0 * 0.3, 0.02), new T.Vector3(-0.02, H0 * 0.65, 0), new T.Vector3(0, H0 * 0.98, 0)];
  const trunk = tubeGeo(tp, [0.2, 0.14, 0.08, 0.015], 9, 0.7, 2);
  const tiers = [], cards = [];
  const N = 11;
  for (let i = 0; i < N; i++) {
    const t = i / N, y = H0 * (0.1 + 0.84 * t), R = H0 * 0.21 * Math.pow(1 - t, 0.85) + 0.18, hh = H0 * (0.17 - 0.05 * t), m = 16;
    const P = [], U = [], I = [];
    P.push(0, y + hh, 0); U.push(0.5, 0.5);
    for (let k = 0; k < m; k++) { const a = (k / m) * TAU, rr = R * (0.82 + 0.3 * r()); P.push(Math.cos(a) * rr, y + (r() - 0.5) * 0.12, Math.sin(a) * rr); U.push(0.5 + Math.cos(a) * rr * 0.9 / R * 0.5, 0.5 + Math.sin(a) * rr * 0.9 / R * 0.5); }
    for (let k = 0; k < m; k++) { const a = (k / m) * TAU, rr = R * 0.5; P.push(Math.cos(a) * rr, y - hh * 0.15, Math.sin(a) * rr); U.push(0.5 + Math.cos(a) * 0.25, 0.5 + Math.sin(a) * 0.25); }
    for (let k = 0; k < m; k++) { const k2 = (k + 1) % m; I.push(0, 1 + k2, 1 + k); I.push(1 + k, 1 + k2, 1 + m + k2, 1 + k, 1 + m + k2, 1 + m + k); }
    I.push(); 
    const g = new T.BufferGeometry();
    g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(U.map((v) => v * 2.4), 2)); g.setIndex(I);
    g.computeVertexNormals();
    tiers.push(g);
    // drooping branch cards around the rim
    const nc = Math.round(6 + R * 2);
    for (let k = 0; k < nc; k++) {
      const a = r() * TAU, rr = R * (0.55 + 0.4 * r()), w = 0.5 + R * 0.28, len = 0.7 + R * 0.5;
      const out = new T.Vector3(Math.cos(a), 0, Math.sin(a)), side = new T.Vector3(-Math.sin(a), 0, Math.cos(a));
      const base = out.clone().multiplyScalar(rr).add(new T.Vector3(0, y + 0.05, 0));
      const tip = base.clone().addScaledVector(out, len * 0.8).add(new T.Vector3(0, -len * 0.5, 0));
      const nn = new T.Vector3(out.x * 0.6, 0.8, out.z * 0.6).normalize();
      const nr = [nn.x, nn.y, nn.z, nn.x, nn.y, nn.z, nn.x, nn.y, nn.z, nn.x, nn.y, nn.z];
      // texture runs bottom (stem) -> top (tip): swap so the stem is at the base
      cards.push(quadGeo(base.clone().addScaledVector(side, -w * 0.15), base.clone().addScaledVector(side, w * 0.15), tip.clone().addScaledVector(side, w * 0.5), tip.clone().addScaledVector(side, -w * 0.5), nr));
    }
  }
  return { trunk, tiers: mergeGeos(tiers.map((g) => { if (!g.attributes.normal) g.computeVertexNormals(); return g; })), leaves: mergeGeos(cards) };
}

function buildPalm(r) {
  const lean = (r() - 0.5) * 1.2, ph = r() * 6, pts = [], H = H0 * 0.82;
  for (let i = 0; i <= 10; i++) { const t = i / 10; pts.push(new T.Vector3(lean * t * t * 1.4 + Math.sin(t * 3 + ph) * 0.06, t * H, Math.sin(t * 2 + ph) * 0.08)); }
  const rad = pts.map((_, i) => 0.22 - 0.07 * (i / 10) + (i === 0 ? 0.06 : 0) + (i % 2 ? 0.012 : 0));
  const trunk = tubeGeo(pts, rad, 10, 0.4, 3);
  const crown = pts[10], fr = [], nf = 15;
  for (let i = 0; i < nf; i++) {
    const az = i * 2.4 + r() * 0.3, pitch = lerp(0.9, -0.15, (i % 5) / 4) + (r() - 0.5) * 0.2, len = 2.6 + r() * 0.8;
    const dir = new T.Vector3(Math.cos(az) * Math.cos(pitch), Math.sin(pitch), Math.sin(az) * Math.cos(pitch));
    const side = new T.Vector3(-Math.sin(az), 0, Math.cos(az)), segs = 8, P = [], U = [], I = [];
    for (let s = 0; s <= segs; s++) {
      const t = s / segs, p = crown.clone().addScaledVector(dir, len * t).add(new T.Vector3(0, -t * t * len * 0.55, 0)), w = 0.62 * Math.sin(Math.PI * (0.08 + 0.92 * t)) * (1 - t * 0.35) + 0.04;
      const L = p.clone().addScaledVector(side, -w), R2 = p.clone().addScaledVector(side, w), M = p.clone(); M.y += 0.07 * w * 4;
      P.push(L.x, L.y, L.z, M.x, M.y, M.z, R2.x, R2.y, R2.z); U.push(0, t, 0.5, t, 1, t);
      if (s < segs) { const a = s * 3; I.push(a, a + 3, a + 1, a + 1, a + 3, a + 4, a + 1, a + 4, a + 2, a + 2, a + 4, a + 5); }
    }
    const g = new T.BufferGeometry();
    g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(U, 2)); g.setIndex(I); g.computeVertexNormals();
    fr.push(g);
  }
  return { trunk, leaves: mergeGeos(fr) };
}

export function makeTrees(opts = {}) {
  const { count = 12, area = { x0: -30, x1: 30, z0: -30, z1: 30 }, exclude = null, seed = 7, species = 'broadleaf', height = [7, 10], castShadow = true, spacing = 4.5 } = opts;
  const group = new T.Group(); group.name = 'trees-' + species;
  const r = rng(seed * 977 + 13);
  const uni = { uTime: { value: 0 }, uAmp: { value: species === 'palm' ? 0.55 : species === 'conifer' ? 0.28 : 0.5 } };
  const tex = procTextures();
  const bark = tex.bark({ size: 256, color: species === 'palm' ? [140, 118, 92] : species === 'conifer' ? [92, 62, 46] : [96, 80, 66] });
  const kind = species === 'palm' ? 'frond' : species === 'conifer' ? 'needle' : 'broad';
  const leafT = tex.leaf({ kind, seed });
  for (const k of [bark.map, bark.roughnessMap, bark.normalMap]) k.repeat.set(1, 1);
  const barkMat = windify(new T.MeshStandardMaterial({ map: bark.map, roughnessMap: bark.roughnessMap, normalMap: bark.normalMap, normalScale: new T.Vector2(1.4, 1.4), roughness: 1 }), uni);
  const leafCol = species === 'conifer' ? 0xcfe0d2 : species === 'palm' ? 0xe8f0d6 : 0xffffff;
  const leafMat = windify(leafLighting(new T.MeshStandardMaterial({ map: leafT.map, roughnessMap: leafT.roughnessMap, color: leafCol, side: T.DoubleSide, alphaTest: 0.42, roughness: 1 })), uni, species === 'conifer' ? 0.02 : 0.05);
  const depthMat = windify(new T.MeshDepthMaterial({ depthPacking: T.RGBADepthPacking, map: leafT.map, alphaTest: 0.42 }), uni);
  const coreMat = windify(new T.MeshStandardMaterial({ color: species === 'conifer' ? '#27432f' : '#2f5224', roughness: 0.95 }), uni);
  const tierMat = windify(new T.MeshStandardMaterial({ map: leafT.map, color: 0xb8cfbc, roughness: 0.9, side: T.DoubleSide }), uni);

  const nv = 3, variants = [];
  for (let i = 0; i < nv; i++) variants.push(species === 'palm' ? buildPalm(r) : species === 'conifer' ? buildConifer(r) : buildBroadleaf(r));

  const placedPts = [];
  const per = [[], [], []];
  let tries = 0;
  while (placedPts.length < count && tries++ < count * 60) {
    const x = lerp(area.x0, area.x1, r()), z = lerp(area.z0, area.z1, r());
    if (excluded(x, z, exclude) || placedPts.some((p) => Math.hypot(p.x - x, p.z - z) < spacing)) continue;
    const h = lerp(height[0], height[1], r());
    const p = { x, z, h, ry: r() * TAU, v: placedPts.length % nv, tint: 0.85 + r() * 0.3, hue: r() };
    placedPts.push(p); per[p.v].push(p);
  }
  const m4 = new T.Matrix4(), q = new T.Quaternion(), sc = new T.Vector3(), pos = new T.Vector3(), up = new T.Vector3(0, 1, 0), col = new T.Color();
  const inst = (geo, mat, list, extra) => {
    if (!list.length) return null;
    const im = new T.InstancedMesh(geo, mat, list.length);
    list.forEach((p, i) => {
      const s = p.h / H0;
      q.setFromAxisAngle(up, p.ry); m4.compose(pos.set(p.x, 0, p.z), q, sc.set(s, s, s)); im.setMatrixAt(i, m4);
      if (extra) { col.setRGB(1, 1, 1); extra(col, p); im.setColorAt(i, col); }
    });
    im.instanceMatrix.needsUpdate = true; if (im.instanceColor) im.instanceColor.needsUpdate = true;
    im.frustumCulled = false; im.castShadow = castShadow; im.receiveShadow = true;
    group.add(im); return im;
  };
  const leafTint = (c, p) => { c.setRGB(p.tint * (0.92 + 0.14 * p.hue), p.tint, p.tint * (0.9 - 0.2 * (p.hue > 0.8 ? 1 : 0))); if (p.hue > 0.86 && species === 'broadleaf') c.setRGB(1.25, 1.0, 0.55); };
  variants.forEach((v, i) => {
    const list = per[i];
    inst(v.trunk, barkMat, list);
    const lm = inst(v.leaves, leafMat, list, leafTint); if (lm) lm.customDepthMaterial = depthMat;
    if (v.blobs) inst(v.blobs, coreMat, list, (c, p) => c.setScalar(p.tint));
    if (v.tiers) inst(v.tiers, tierMat, list, (c, p) => c.setScalar(p.tint));
  });
  group.userData.positions = placedPts.map((p) => [p.x, p.z, p.h]);
  group.userData.update = (t) => { uni.uTime.value = t; };
  return group;
}

// ---------------------------------------------------------------- scatter
export function scatter({ geometry, material, count = 100, area = { x0: -10, x1: 10, z0: -10, z1: 10 }, exclude = null, seed = 1, scale = [1, 1], align = 'up', y = 0, colorJitter = 0, castShadow = false }) {
  const r = rng(seed * 131 + 7), im = new T.InstancedMesh(geometry, material, count);
  const m4 = new T.Matrix4(), q = new T.Quaternion(), e = new T.Euler(), sc = new T.Vector3(), pos = new T.Vector3(), col = new T.Color();
  const s0 = Array.isArray(scale) ? scale[0] : scale, s1 = Array.isArray(scale) ? scale[1] : scale;
  for (let i = 0; i < count; i++) {
    let x = 0, z = 0;
    for (let k = 0; k < 24; k++) { x = lerp(area.x0, area.x1, r()); z = lerp(area.z0, area.z1, r()); if (!excluded(x, z, exclude)) break; if (k === 23) { x = z = 9999; } }
    const s = lerp(s0, s1, r());
    if (align === 'random') e.set(r() * TAU, r() * TAU, r() * TAU); else e.set(0, r() * TAU, 0);
    q.setFromEuler(e); m4.compose(pos.set(x, y, z), q, sc.set(s, s, s)); im.setMatrixAt(i, m4);
    if (colorJitter) { const j = 1 - colorJitter * r(); im.setColorAt(i, col.setRGB(j, j, j)); }
  }
  im.instanceMatrix.needsUpdate = true; if (im.instanceColor) im.instanceColor.needsUpdate = true;
  im.frustumCulled = false; im.castShadow = castShadow; im.receiveShadow = true;
  return im;
}

// ---------------------------------------------------------------- grass, flowers, pebbles
function tuftGeo(r, blades = 6) {
  const list = [];
  for (let b = 0; b < blades; b++) {
    const a = r() * TAU, d = Math.sqrt(r()) * 0.07, h = 0.22 + r() * 0.3, w = 0.016 + r() * 0.012, bend = 0.05 + r() * 0.14, segs = 3;
    const dir = new T.Vector3(Math.cos(a), 0, Math.sin(a)), side = new T.Vector3(-Math.sin(a), 0, Math.cos(a));
    const P = [], C = [], N = [], I = [], U = [];
    for (let s = 0; s <= segs; s++) {
      const t = s / segs, wd = w * (1 - t * t * 0.92), ctr = dir.clone().multiplyScalar(d + bend * t * t * (1 + t)).setY(h * t);
      const c = lerp(0.35, 1.05, t);
      if (s < segs) { P.push(ctr.x - side.x * wd, ctr.y, ctr.z - side.z * wd, ctr.x + side.x * wd, ctr.y, ctr.z + side.z * wd); C.push(c * 0.8, c, c * 0.6, c * 0.8, c, c * 0.6); U.push(0, t, 1, t); }
      else { P.push(ctr.x, ctr.y, ctr.z); C.push(c * 0.95, c * 1.05, c * 0.7); U.push(0.5, 1); }
      N.push(0.3 * dir.x, 1, 0.3 * dir.z); if (s < segs) N.push(0.3 * dir.x, 1, 0.3 * dir.z);
    }
    for (let s = 0; s < segs - 1; s++) { const k = s * 2; I.push(k, k + 1, k + 2, k + 1, k + 3, k + 2); }
    const k = (segs - 1) * 2; I.push(k, k + 1, k + 2);
    const g = new T.BufferGeometry();
    g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new T.Float32BufferAttribute(N, 3)); g.setAttribute('color', new T.Float32BufferAttribute(C, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(U, 2));
    g.setIndex(I); list.push(g);
  }
  return mergeGeos(list);
}
function flowerGeo(r) {
  const parts = [];
  const stem = new T.CylinderGeometry(0.004, 0.006, 0.28, 4); stem.translate(0, 0.14, 0); tint(stem, 0.2, 0.5, 0.15); parts.push(stem);
  for (let i = 0; i < 6; i++) {
    const p = new T.CircleGeometry(0.03, 5); p.scale(0.55, 1, 1); p.translate(0, 0.03, 0); p.rotateX(-Math.PI / 2 + 0.3); p.rotateY((i / 6) * TAU); p.translate(0, 0.29, 0);
    tint(p, 1, 1, 1); parts.push(p);
  }
  const c = new T.SphereGeometry(0.014, 6, 4); c.translate(0, 0.292, 0); tint(c, 1, 0.78, 0.15); parts.push(c);
  const gs = parts.map((g) => { g = g.index ? g : g; if (!g.attributes.normal) g.computeVertexNormals(); return g; });
  return mergeGeos(gs);
}
function pebbleGeo(r) {
  const g = new T.IcosahedronGeometry(1, 1), p = g.attributes.position;
  for (let i = 0; i < p.count; i++) { const k = 0.75 + 0.35 * hash2(Math.round(p.getX(i) * 50), Math.round(p.getY(i) * 50) + Math.round(p.getZ(i) * 50), 5); p.setXYZ(i, p.getX(i) * k, p.getY(i) * k * 0.6, p.getZ(i) * k * 1.1); }
  g.computeVertexNormals();
  return g;
}

export function makeGrass(opts = {}) {
  const { area = { x0: -26, x1: 26, z0: -30, z1: 30 }, exclude = null, seed = 3, tufts = 3200, flowers = 220, pebbles = 360, groundSize = 220, quality = 1, y = 0 } = opts;
  const group = new T.Group(); group.name = 'grass';
  const r = rng(seed * 313 + 5), tex = procTextures();
  const uni = { uTime: { value: 0 }, uAmp: { value: 0.6 } };
  const gt = tex.grass({ size: 512 });
  const rep = groundSize / 5;
  for (const t of [gt.map, gt.roughnessMap, gt.normalMap]) t.repeat.set(rep, rep);
  const ground = new T.Mesh(new T.PlaneGeometry(groundSize, groundSize), new T.MeshStandardMaterial({ map: gt.map, roughnessMap: gt.roughnessMap, normalMap: gt.normalMap, normalScale: new T.Vector2(0.8, 0.8), roughness: 1 }));
  ground.rotation.x = -Math.PI / 2; ground.position.y = y - 0.002; ground.receiveShadow = true; group.add(ground);

  const bladeMat = new T.MeshStandardMaterial({ vertexColors: true, side: T.DoubleSide, roughness: 0.75, color: 0xffffff });
  bladeMat.onBeforeCompile = (sh) => { sh.vertexShader = sh.vertexShader.replace('#include <begin_vertex>', `#include <begin_vertex>
    float gw = position.y * position.y * 3.0;
    #ifdef USE_INSTANCING
    float gph = instanceMatrix[3].x * 0.7 + instanceMatrix[3].z * 0.4;
    #else
    float gph = 0.0;
    #endif
    transformed.x += sin(uTime * 2.1 + gph) * 0.03 * gw;
    transformed.z += cos(uTime * 1.7 + gph * 1.2) * 0.02 * gw;`).replace('void main() {', 'uniform float uTime;\nvoid main() {'); sh.uniforms.uTime = uni.uTime; };
  bladeMat.customProgramCacheKey = () => 'grassblade';
  const nT = Math.round(tufts * quality);
  const g = scatter({ geometry: tuftGeo(r, 7), material: bladeMat, count: nT, area, exclude, seed: seed + 1, scale: [0.8, 1.5], y, colorJitter: 0.35 });
  g.name = 'tufts';
  // tint towards warmer / cooler greens
  const col = new T.Color();
  for (let i = 0; i < nT; i++) { g.getColorAt(i, col); const w = r(); col.setRGB(col.r * (0.8 + 0.4 * w), col.g * (0.95 + 0.1 * (1 - w)), col.b * (0.75 + 0.1 * w)); g.setColorAt(i, col); }
  g.instanceColor.needsUpdate = true;
  group.add(g);

  const fm = new T.MeshStandardMaterial({ vertexColors: true, side: T.DoubleSide, roughness: 0.6 });
  const fl = scatter({ geometry: flowerGeo(r), material: fm, count: Math.round(flowers * quality), area, exclude, seed: seed + 2, scale: [0.8, 1.3], y });
  const pal = [[1, 1, 1], [1, 0.92, 0.3], [1, 0.55, 0.7], [0.75, 0.62, 1], [1, 0.62, 0.3]];
  for (let i = 0; i < fl.count; i++) { const p = pal[Math.floor(r() * pal.length)]; fl.setColorAt(i, col.setRGB(p[0], p[1], p[2])); }
  fl.instanceColor.needsUpdate = true; group.add(fl);

  const pm = new T.MeshStandardMaterial({ color: 0xffffff, roughness: 0.85 });
  const pb = scatter({ geometry: pebbleGeo(r), material: pm, count: Math.round(pebbles * quality), area, exclude, seed: seed + 3, scale: [0.025, 0.08], y: y + 0.01, colorJitter: 0.5 });
  for (let i = 0; i < pb.count; i++) { const k = 0.45 + 0.5 * r(); pb.setColorAt(i, col.setRGB(k, k * (0.95 + 0.05 * r()), k * 0.9)); }
  pb.instanceColor.needsUpdate = true; pb.castShadow = false; group.add(pb);
  group.userData.ground = ground;
  group.userData.update = (t) => { uni.uTime.value = t; };
  return group;
}

// ---------------------------------------------------------------- skyline
export function makeSkyline(opts = {}) {
  const { radius = 80, seed = 5, haze = '#cfe7e4', city = true, hills = true, cityArc = [2.2, 3.9] } = opts;
  const group = new T.Group(); group.name = 'skyline';
  const hz = new T.Color(haze), r = rng(seed * 71 + 3);
  const layers = hills ? [
    { rad: radius + 12, h: 15, base: '#6d8f86', mix: 0.62, f: 5, o: 0 },
    { rad: radius + 6, h: 11, base: '#5b8077', mix: 0.46, f: 7, o: 3 },
    { rad: radius, h: 7, base: '#4a6f5f', mix: 0.3, f: 9, o: 7 },
  ] : [];
  for (const L of layers) {
    const seg = 220, P = [], C = [], I = [], top = new T.Color(L.base).lerp(hz, L.mix), bot = hz.clone();
    for (let i = 0; i <= seg; i++) {
      const a = (i / seg) * TAU, nz = vnoise(i / seg * L.f, L.o, L.f, 64, seed + L.o) * 0.65 + vnoise(i / seg * L.f * 3, L.o + 2, L.f * 3, 64, seed + 9) * 0.35;
      const h = 2 + L.h * nz;
      P.push(Math.cos(a) * L.rad, -2, Math.sin(a) * L.rad, Math.cos(a) * L.rad, h, Math.sin(a) * L.rad);
      C.push(bot.r, bot.g, bot.b, top.r, top.g, top.b);
      if (i < seg) { const k = i * 2; I.push(k, k + 2, k + 1, k + 1, k + 2, k + 3); }
    }
    const g = new T.BufferGeometry();
    g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.setAttribute('color', new T.Float32BufferAttribute(C, 3)); g.setIndex(I);
    const m = new T.Mesh(g, new T.MeshBasicMaterial({ vertexColors: true, fog: false, side: T.DoubleSide }));
    m.frustumCulled = false; m.renderOrder = -5; group.add(m);
  }
  if (city) {
    const c = document.createElement('canvas'); c.width = c.height = 64; const x = c.getContext('2d');
    x.fillStyle = '#b8c6ca'; x.fillRect(0, 0, 64, 64); x.fillStyle = '#7f98a6';
    for (let j = 0; j < 8; j++) for (let i = 0; i < 4; i++) x.fillRect(i * 16 + 3, j * 8 + 2, 10, 4);
    const tex = new T.CanvasTexture(c); tex.wrapS = tex.wrapT = T.RepeatWrapping; tex.magFilter = T.NearestFilter;
    const n = 46, geo = new T.BoxGeometry(1, 1, 1);
    const mat = new T.MeshBasicMaterial({ map: tex, fog: false });
    const im = new T.InstancedMesh(geo, mat, n);
    const m4 = new T.Matrix4(), col = new T.Color(), top = hz.clone();
    for (let i = 0; i < n; i++) {
      const a = lerp(cityArc[0], cityArc[1], r()), rad = radius + 4 + r() * 8, w = 3 + r() * 6, h = 7 + r() * 22 * (0.4 + 0.6 * Math.sin((a - cityArc[0]) / (cityArc[1] - cityArc[0]) * Math.PI)), d = 3 + r() * 5;
      m4.makeRotationY(-a); m4.setPosition(Math.cos(a) * rad, h / 2 - 1, Math.sin(a) * rad); m4.scale(new T.Vector3(w, h, d));
      im.setMatrixAt(i, m4);
      const t = 0.5 + 0.2 * r(); im.setColorAt(i, col.setRGB(lerp(0.75, hz.r, t), lerp(0.8, hz.g, t), lerp(0.82, hz.b, t)));
    }
    im.frustumCulled = false; im.renderOrder = -4; group.add(im);
  }
  return group;
}

// ---------------------------------------------------------------- fence
export function makeFence({ w = 20, d = 30, h = 2.8, seed = 1, openings = [] } = {}) {
  const group = new T.Group(); group.name = 'fence';
  const hw = w / 2, hd = d / 2;
  const size = 64, data = new Uint8Array(size * size * 4);
  for (let y = 0; y < size; y++) for (let x = 0; x < size; x++) {
    const a = mod(x + y, 32) < 2.4 || mod(x - y, 32) < 2.4, i = (y * size + x) * 4;
    data[i] = 165; data[i + 1] = 172; data[i + 2] = 176; data[i + 3] = a ? 255 : 0;
  }
  const lt = mkTex(data, size);
  const mat = new T.MeshStandardMaterial({ map: lt, transparent: true, alphaTest: 0.06, side: T.DoubleSide, roughness: 0.45, metalness: 0.7, depthWrite: false });
  const metal = new T.MeshStandardMaterial({ color: '#3b4448', roughness: 0.45, metalness: 0.75 });
  group.userData.sides = []; // { group, axis: 'x' | 'z', sign, at }: lets a viewer hide the side the camera stands behind
  const side = (x0, z0, x1, z1) => {
    const posts = [], rails = [], sg = new T.Group();
    const len = Math.hypot(x1 - x0, z1 - z0), g = new T.PlaneGeometry(len, h - 0.1);
    const uv = g.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * len / 0.2, uv.getY(i) * (h - 0.1) / 0.2);
    const m = new T.Mesh(g, mat); m.position.set((x0 + x1) / 2, h / 2 - 0.02, (z0 + z1) / 2); m.rotation.y = -Math.atan2(z1 - z0, x1 - x0); m.renderOrder = 3; sg.add(m);
    const n = Math.ceil(len / 3);
    for (let i = 0; i <= n; i++) { const t = i / n; posts.push(placed(new T.CylinderGeometry(0.035, 0.04, h, 8), lerp(x0, x1, t), h / 2, lerp(z0, z1, t))); }
    const rg = new T.CylinderGeometry(0.02, 0.02, len, 6); rg.rotateZ(Math.PI / 2); rg.rotateY(-Math.atan2(z1 - z0, x1 - x0));
    for (const yy of [h - 0.03, 0.05, h * 0.5]) rails.push(placed(rg, (x0 + x1) / 2, yy, (z0 + z1) / 2));
    const pm = new T.Mesh(mergeGeos(posts.concat(rails)), metal); pm.castShadow = true; pm.receiveShadow = true; sg.add(pm);
    group.add(sg);
    const alongX = Math.abs(z1 - z0) < 1e-6;
    group.userData.sides.push({ group: sg, axis: alongX ? 'z' : 'x', sign: alongX ? Math.sign(z0) : Math.sign(x0), at: alongX ? Math.abs(z0) : Math.abs(x0) });
  };
  side(-hw, -hd, hw, -hd); side(hw, -hd, hw, hd); side(hw, hd, -hw, hd); side(-hw, hd, -hw, -hd);
  return group;
}

// ---------------------------------------------------------------- hall details
function bagGeo(w, h, l) {
  const parts = [];
  const body = new T.CylinderGeometry(h / 2, h / 2, l, 14); body.rotateZ(Math.PI / 2); body.rotateY(Math.PI / 2); body.scale(w / h, 1, 1); parts.push(body);
  for (const s of [-1, 1]) { const cap = new T.SphereGeometry(h / 2, 14, 8); cap.scale(w / h, 1, 1); cap.translate(0, 0, s * l / 2); parts.push(cap); }
  return mergeGeos(parts.map((g) => { if (!g.attributes.normal) g.computeVertexNormals(); return g; }));
}

export function makeHallDetails(opts = {}) {
  const { width = 26, depth = 34, height = 10, seed = 4, windows = true, bleachers = true, rafters = true, fixtures = true, props = true, kind = 'indoor' } = opts;
  const group = new T.Group(); group.name = 'hall-details';
  const r = rng(seed * 29 + 1), tex = procTextures();
  const hw = width / 2, hd = depth / 2;
  const lights = [];
  const steel = new T.MeshStandardMaterial({ color: '#4a5258', roughness: 0.5, metalness: 0.8 });
  const addMesh = (geos, mat, cast = true, recv = true) => { if (!geos.length) return null; const m = new T.Mesh(mergeGeos(geos), mat); m.castShadow = false; m.receiveShadow = recv; group.add(m); return m; };

  if (kind === 'indoor' && rafters) {
    const parts = [];
    const nTruss = 8, step = depth / nTruss;
    for (let i = 0; i <= nTruss; i++) {
      const z = -hd + i * step, yT = height - 0.12, yB = height - 1.3;
      parts.push(placed(boxGeo(width, 0.14, 0.22), 0, yT, z)); parts.push(placed(boxGeo(width, 0.1, 0.18), 0, yB, z));
      const nd = 14;
      for (let k = 0; k < nd; k++) {
        const x0 = -hw + (k / nd) * width, x1 = -hw + ((k + 1) / nd) * width, up = k % 2 === 0;
        const dx = x1 - x0, dy = yT - yB, L = Math.hypot(dx, dy), ang = Math.atan2(up ? dy : -dy, dx);
        parts.push(placed(boxGeo(L, 0.06, 0.08), (x0 + x1) / 2, (yT + yB) / 2, z, 0, 0, ang));
      }
    }
    for (let k = 0; k < 7; k++) parts.push(placed(boxGeo(0.12, 0.12, depth), -hw + 0.6 + k * (width - 1.2) / 6, height - 0.2, 0));
    addMesh(parts, steel);
    // ductwork along the ceiling
    const duct = placed(new T.CylinderGeometry(0.4, 0.4, depth - 2, 16), hw - 3.2, height - 1.9, 0, Math.PI / 2, 0, 0);
    const dm = new T.Mesh(duct, new T.MeshStandardMaterial({ color: '#b9c0c4', roughness: 0.4, metalness: 0.85 })); group.add(dm);
  }

  if (kind === 'indoor' && fixtures) {
    const housing = [], cables = [], panelGeo = [];
    const rows = [-3.2, 3.2], zs = [-12, -6, 0, 6, 12];
    for (const x of rows) for (const z of zs) {
      const y = height - 3.4;
      housing.push(placed(boxGeo(2.1, 0.14, 0.4), x, y, z));
      housing.push(placed(boxGeo(0.06, 0.04, 0.5), x, y + 0.08, z));
      panelGeo.push(placed(new T.PlaneGeometry(1.95, 0.3), x, y - 0.075, z, Math.PI / 2, 0, 0));
      for (const sx of [-0.8, 0.8]) cables.push(placed(new T.CylinderGeometry(0.008, 0.008, 3.2, 4), x + sx, y + 1.6, z));
      lights.push([x, y - 0.1, z]);
    }
    addMesh(housing, new T.MeshStandardMaterial({ color: '#2b3034', roughness: 0.4, metalness: 0.7 }));
    addMesh(cables, steel);
    // emissive diffusers (see-through side faces down)
    for (const g of panelGeo) { g.attributes.normal.array.fill(0); for (let i = 1; i < g.attributes.normal.array.length; i += 3) g.attributes.normal.array[i] = -1; }
    const pm = addMesh(panelGeo, new T.MeshBasicMaterial({ color: new T.Color(2.2, 2.1, 1.85), side: T.DoubleSide }), false, false);
  }

  if (kind === 'indoor' && windows) {
    const frames = [], panes = [];
    const skyTex = (() => { const c = document.createElement('canvas'); c.width = 4; c.height = 64; const x = c.getContext('2d'); const g = x.createLinearGradient(0, 0, 0, 64); g.addColorStop(0, '#9fcdf0'); g.addColorStop(1, '#f4fbff'); x.fillStyle = g; x.fillRect(0, 0, 4, 64); return new T.CanvasTexture(c); })();
    const nW = 7, pitch = (depth - 4) / nW, ww = 2.6, wh = 2.1, wy = height - 3.3;
    for (const s of [-1, 1]) for (let i = 0; i < nW; i++) {
      const z = -hd + 2 + pitch * (i + 0.5), x = s * (hw - 0.04);
      frames.push(placed(boxGeo(0.14, 0.12, ww + 0.2), x, wy + wh / 2 + 0.06, z)); frames.push(placed(boxGeo(0.14, 0.12, ww + 0.2), x, wy - wh / 2 - 0.06, z));
      for (const k of [-1, 0, 1]) frames.push(placed(boxGeo(0.12, wh, 0.07), x, wy, z + k * ww / 2));
      frames.push(placed(boxGeo(0.12, 0.05, ww), x, wy, z));
      const p = new T.PlaneGeometry(ww, wh); p.rotateY(-s * Math.PI / 2); p.translate(x + s * 0.02, wy, z); panes.push(p);
    }
    addMesh(frames, new T.MeshStandardMaterial({ color: '#d7dcdf', roughness: 0.45, metalness: 0.5 }));
    const pm = addMesh(panes, new T.MeshBasicMaterial({ map: skyTex, color: new T.Color(1.35, 1.35, 1.35), side: T.DoubleSide }), false, false);
    group.userData.windowMesh = pm;
    group.userData.windowPositions = [];
    for (const s of [-1, 1]) for (let i = 0; i < nW; i++) group.userData.windowPositions.push([s * hw, wy, -hd + 2 + pitch * (i + 0.5)]);
  }

  if (kind === 'indoor' && bleachers) {
    const wt = tex.wood({ size: 256, planks: 6, len: 2, color: [176, 128, 82], seed: 9 });
    const wm = new T.MeshStandardMaterial({ map: wt.map, roughnessMap: wt.roughnessMap, normalMap: wt.normalMap, roughness: 1 });
    wm.map.repeat.set(1, 1);
    const seats = [], frame = [];
    const x0 = -hw + 0.1, L = 12, tiers = 4;
    for (let t = 0; t < tiers; t++) {
      const y = 0.42 * (t + 1), x = x0 + 0.5 + (tiers - 1 - t) * 0.0 + t * 0.85;
      seats.push(placed(boxGeo(0.7, 0.06, L, 1.8), x - 0.0, y, 0)); // seat plank
      seats.push(placed(boxGeo(0.04, 0.38, L, 1.8), x - 0.33, y - 0.2, 0)); // riser
      for (let k = 0; k <= 6; k++) frame.push(placed(boxGeo(0.05, y, 0.05), x + 0.28, y / 2, -L / 2 + k * L / 6));
    }
    // handrail along the front of the bottom tier
    frame.push(placed(boxGeo(0.04, 0.04, L), x0 + 0.2, 1.2, 0));
    for (let k = 0; k <= 4; k++) frame.push(placed(boxGeo(0.04, 0.8, 0.04), x0 + 0.2, 0.8, -L / 2 + k * L / 4));
    addMesh(seats, wm); addMesh(frame, steel);
    for (const m of group.children.slice(-2)) m.castShadow = true;
  }

  if (props) {
    const benchWood = (() => { const t = tex.wood({ size: 256, planks: 4, len: 2, color: [150, 106, 70], seed: 21 }); return new T.MeshStandardMaterial({ map: t.map, roughnessMap: t.roughnessMap, normalMap: t.normalMap, roughness: 1 }); })();
    const benchPos = kind === 'indoor' ? [[5.4, -8.5, Math.PI / 2], [-5.4, 8.5, -Math.PI / 2], [5.4, 6.5, Math.PI / 2]] : [[6.2, -5, Math.PI / 2], [-6.2, 5.5, -Math.PI / 2]];
    const slats = [], legs = [];
    for (const [x, z, ry] of benchPos) {
      const c = Math.cos(ry), s = Math.sin(ry), at = (lx, ly, lz) => [x + lx * c + lz * s, ly, z - lx * s + lz * c];
      for (let k = 0; k < 3; k++) slats.push(placed(boxGeo(0.14, 0.04, 1.8, 1.8), ...at(-0.17 + k * 0.17, 0.46, 0), 0, ry, 0));
      slats.push(placed(boxGeo(0.5, 0.02, 0.02, 1.8), ...at(0, 0.38, 0.8), 0, ry, 0));
      for (const lz of [-0.78, 0.78]) { legs.push(placed(boxGeo(0.05, 0.46, 0.4), ...at(0, 0.23, lz), 0, ry, 0)); }
    }
    for (const m of [addMesh(slats, benchWood), addMesh(legs, steel)]) if (m) m.castShadow = true;
    // bags, bottles, a stray shuttle tube
    const cols = ['#e2572b', '#2a64b8', '#1d1f24', '#d9a521'];
    const fab = tex.rubber({ size: 128, color: [255, 255, 255], rough: 0.8 });
    benchPos.forEach(([x, z, ry], i) => {
      const c = Math.cos(ry), s = Math.sin(ry), at = (lx, ly, lz) => [x + lx * c + lz * s, ly, z - lx * s + lz * c];
      const bag = new T.Mesh(bagGeo(0.34, 0.3, 0.78), new T.MeshStandardMaterial({ color: cols[i % cols.length], map: fab.map, normalMap: fab.normalMap, roughnessMap: fab.roughnessMap, roughness: 1 }));
      bag.position.set(...at(0, 0.48 + 0.15, -0.35)); bag.rotation.y = ry + 0.15 * (i - 1); bag.castShadow = true; bag.receiveShadow = true; group.add(bag);
      const strap = new T.Mesh(new T.TorusGeometry(0.12, 0.012, 6, 14, Math.PI), new T.MeshStandardMaterial({ color: '#15171a', roughness: 0.7 })); strap.position.copy(bag.position).add(new T.Vector3(0, 0.15, 0)); strap.rotation.y = ry + Math.PI / 2; group.add(strap);
      const bt = new T.Mesh(new T.CylinderGeometry(0.036, 0.036, 0.2, 12), new T.MeshStandardMaterial({ color: ['#7cc7e8', '#e8e8e8', '#9be0a0'][i % 3], roughness: 0.12, transparent: true, opacity: 0.82 }));
      bt.position.set(...at(0.1, 0.58, 0.45)); bt.castShadow = true; group.add(bt);
      const cap = new T.Mesh(new T.CylinderGeometry(0.02, 0.026, 0.045, 10), new T.MeshStandardMaterial({ color: '#202428', roughness: 0.5 })); cap.position.set(bt.position.x, bt.position.y + 0.12, bt.position.z); group.add(cap);
    });
    // water bottles standing on the floor beside the court posts
    const floorBottles = kind === 'indoor' ? [[-3.7, 0.2, 0xe6f2ff], [3.8, -0.4, 0xbfe9c8], [-3.9, 1.6, 0xffe2b5]] : [[-3.6, 0.1, 0xe6f2ff], [3.7, -0.5, 0xffe2b5]];
    const bm = new T.MeshStandardMaterial({ color: 0xffffff, roughness: 0.12, transparent: true, opacity: 0.8 });
    const bgeo = new T.CylinderGeometry(0.036, 0.036, 0.22, 12), cgeo = new T.CylinderGeometry(0.02, 0.026, 0.05, 10), capM = new T.MeshStandardMaterial({ color: '#1e2226', roughness: 0.5 });
    for (const [x, z, c] of floorBottles) {
      const m = new T.Mesh(bgeo, bm.clone()); m.material.color.setHex(c); m.position.set(x, 0.11, z); m.castShadow = true; group.add(m);
      const cp = new T.Mesh(cgeo, capM); cp.position.set(x, 0.245, z); group.add(cp);
    }
  }
  group.userData.lights = lights;
  return group;
}

export { mergeGeos, placed, boxGeo };
