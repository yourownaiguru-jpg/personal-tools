// Builds js/handdata.js: one closed skin for a child's right hand with its wrist and forearm, its bones' weights, soft shading and nails.
// Run: node tools/handgen.mjs > js/handdata.js      (only needed when the shape of the hand changes)
// The hand is described as a distance field (rounded bones melted into a palm) and turned into a mesh once, here, so the page only has to bend it.
// Frame, in metres: origin at the wrist, y towards the fingers, z out of the back of the hand, the thumb on -x. Fingers are straight and spread, so no two touch.
import { SHAPE } from './handshape.mjs';
const { FINGERS, THUMB, BONES } = SHAPE;
const clamp = (x, a, b) => Math.min(b, Math.max(a, x)), mix = (a, b, u) => a + (b - a) * u, ss = (a, b, x) => { const u = clamp((x - a) / (b - a), 0, 1); return u * u * (3 - 2 * u); };
const smin = (a, b, k) => { const h = Math.max(0, k - Math.abs(a - b)) / k; return Math.min(a, b) - h * h * k / 4; };
const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
const table = (T) => (t) => { if (t <= T[0][0]) return T[0][1]; for (let i = 1; i < T.length; i++) if (t < T[i][0]) { const u = (t - T[i - 1][0]) / (T[i][0] - T[i - 1][0]); return mix(T[i - 1][1], T[i][1], u * u * (3 - 2 * u)); } return T[T.length - 1][1]; };

// one digit: a straight row of bones; r(t) swells at the joints and thins between them, the pad is fuller on the palm side, the back flatter under the nail
function digit(f, p) {
  const q = sub(p, f.b), t = dot(q, f.d), x = dot(q, f.h), z = dot(q, f.n), L = f.L, tip = f.tip, rr = f.rad(Math.min(t, L - tip));
  const d3 = f.len[0] + f.len[1], dist = ss(d3 - 0.002, d3 + 0.008, t), pad = f.pad * dist * Math.sin(Math.PI * clamp((t - d3) / (L - d3), 0, 1));
  const zz = z < 0 ? z / (1 + pad) : z / (1 - 0.13 * dist), xx = x / (1 + 0.05 * dist) * (f === THUMB ? 1 : 1 + 0.24 * (1 - ss(0.008, 0.03, t))); // (slimmer at the root, where its neighbours press on it)
  const over = Math.max(0, t - (L - tip)) * rr / tip, under = Math.max(0, -t - (f.back || 0));
  return Math.hypot(xx, zz, over, under) - rr;
}
const capsule = (p, a, b, ra, rb, fl = 1) => { const d = sub(b, a), q = sub(p, a), u = clamp(dot(q, d) / dot(d, d), 0, 1), e = [q[0] - d[0] * u, q[1] - d[1] * u, (q[2] - d[2] * u) / fl]; return (Math.hypot(...e) - mix(ra, rb, u)) * Math.min(1, fl); };
for (const f of [...FINGERS, THUMB]) { f.rad = table(f.r); f.L = f.len[0] + f.len[1] + f.len[2]; }
const WA = table([[-0.24, 0.0372], [-0.13, 0.0362], [-0.05, 0.0292], [-0.014, 0.0252], [0.02, 0.0262]]), WB = table([[-0.24, 0.0372], [-0.13, 0.0355], [-0.05, 0.0255], [-0.012, 0.0188], [0.03, 0.0125]]), WZ = table([[-0.1, 0], [-0.01, -0.0055], [0.03, -0.006]]);
function palm(p) {
  let d = 1;
  FINGERS.forEach((f, i) => { const a = [[-0.0125, -0.012, -0.003], [-0.0045, -0.012, -0.0015], [0.0045, -0.012, -0.0015], [0.0125, -0.012, -0.003]][i]; d = smin(d, capsule(p, a, f.b, 0.0118, [0.0122, 0.0122, 0.0116, 0.0108][i]), 0.014); });
  d = smin(d, capsule(p, [0.0125, 0.014, -0.006], [0.0262, 0.053, -0.0045], 0.0135, 0.012), 0.018); // the fleshy side under the little finger
  d = smin(d, capsule(p, [-0.021, 0.064, -0.0065], [0.018, 0.0575, -0.006], 0.0098, 0.0095), 0.012); // the pads under the fingers
  // wrist and forearm
  const y = clamp(p[1], -0.2395, 0.026), a = WA(y), b = WB(y), e = Math.hypot(p[0] / a, (p[2] - WZ(y)) / b), w = Math.max((e - 1) * Math.min(a, b), 0) + Math.min(0, (e - 1) * Math.min(a, b)), cap = Math.max(0, Math.abs(p[1] - y));
  return smin(d, Math.hypot(Math.max(0, w), cap) + Math.min(0, w), 0.026);
}
export function field(p) {
  let d = palm(p); const th = digit(THUMB, p);
  // knuckles on the back of the hand
  for (const f of FINGERS) d = smin(d, Math.hypot(p[0] - f.b[0], (p[1] - f.b[1] + 0.001) * 0.8, p[2] - f.b[2] - 0.0052) - 0.0078, 0.006);
  d = smin(d, capsule(p, [-0.021, 0.036, -0.005], [-0.0272, 0.064, -0.001], 0.0105, 0.0108), 0.018);
  let fi = 1; for (const f of FINGERS) fi = Math.min(fi, digit(f, p));
  d = smin(d, fi, 0.0085);
  return smin(d, th, 0.013);
}
const grad = (p, e = 4e-4) => { const g = [0, 1, 2].map((i) => { const a = [...p], b = [...p]; a[i] += e; b[i] -= e; return field(a) - field(b); }), l = Math.hypot(...g) || 1; return g.map((x) => x / l); };

// how much each bone carries a point
const IX = Object.fromEntries(BONES.map((b, i) => [b, i]));
function chain(t, js, names, w, parent, side) { // names: [half, bone] per joint
  const o = {}, add = (k, x) => { if (x > 0) o[k] = (o[k] || 0) + x; };
  let prev = parent;
  for (let j = 0; j < js.length; j++) {
    const u = (t - js[j] - (j === 0 ? side : 0)) / w[j], [h, b] = names[j];
    if (u <= -1) { add(prev, 1); return o; }
    if (u < 0) { add(prev, -u); add(h, 1 + u); return o; }
    if (u < 1) { add(h, 1 - u); add(b, u); return o; }
    prev = b;
  }
  add(prev, 1); return o;
}
function weights(p) {
  const all = new Float64Array(BONES.length), put = (o, k) => { for (const [n, x] of Object.entries(o)) all[IX[n]] += x * k; };
  const info = (f) => { const q = sub(p, f.b); return { t: dot(q, f.d), z: dot(q, f.n), s: digit(f, p) }; };
  const F = FINGERS.map(info), e = F.map((x) => Math.exp(-Math.max(-0.001, x.s) / 0.0022)), sum = e.reduce((a, b) => a + b, 0) + 1e-9, TH = info(THUMB);
  const near = ss(0.0125, 0.0005, TH.s) * (TH.t > 0.05 ? 1 : ss(-0.02, 0.018, TH.t)), rest = 1 - near;
  if (near > 0) put(chain(TH.t, [0.002, THUMB.len[0], THUMB.len[0] + THUMB.len[1]], [['t0h', 't0'], ['t1h', 't1'], ['t2h', 't2']], [0.016, 0.0095, 0.0075], 'palm', 0), near);
  const wr = clamp((p[1] + 0.006) / 0.026, -1, 1), back = wr < 0 ? { arm: -wr, armh: 1 + wr } : { armh: 1 - wr, palm: wr };
  FINGERS.forEach((f, i) => {
    const pal = ss(0.003, -0.007, F[i].z), c = chain(F[i].t, [0, f.len[0], f.len[0] + f.len[1]], ['a', 'b', 'c'].map((k) => [f.k + k + 'h', f.k + k]), [0.0115, 0.0078, 0.0062], 'palm', 0.0065 * pal), pl = c.palm || 0; delete c.palm;
    put(c, rest * e[i] / sum); put(back, rest * (e[i] / sum) * pl);
  });
  return all;
}

export function build(cell, armCell) {
  const line = (a, b, s) => { const n = Math.ceil((b - a) / s); return Array.from({ length: n + 1 }, (_, i) => a + (b - a) * i / n); };
  const X = line(-0.094, 0.062, cell), Z = line(-0.058, 0.046, cell), Y = [...line(-0.246 - armCell, -0.046, armCell).slice(0, -1), ...line(-0.046, 0.182, cell)];
  const nx = X.length, ny = Y.length, nz = Z.length, at = (i, j, k) => i + nx * (j + ny * k), S = new Float32Array(nx * ny * nz);
  for (let k = 0; k < nz; k++) for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) S[at(i, j, k)] = field([X[i], Y[j], Z[k]]);
  const id = new Int32Array(nx * ny * nz).fill(-1), P = [], F = [];
  const C = [[0, 0, 0], [1, 0, 0], [0, 1, 0], [1, 1, 0], [0, 0, 1], [1, 0, 1], [0, 1, 1], [1, 1, 1]], E = [[0, 1], [2, 3], [4, 5], [6, 7], [0, 2], [1, 3], [4, 6], [5, 7], [0, 4], [1, 5], [2, 6], [3, 7]];
  for (let k = 0; k < nz - 1; k++) for (let j = 0; j < ny - 1; j++) for (let i = 0; i < nx - 1; i++) {
    const v = C.map(([a, b, c]) => S[at(i + a, j + b, k + c)]); let n = 0; const s = [0, 0, 0];
    for (const [a, b] of E) if ((v[a] < 0) !== (v[b] < 0)) { const u = v[a] / (v[a] - v[b]); n++; for (let q = 0; q < 3; q++) { const A = [X, Y, Z][q][[i, j, k][q] + C[a][q]], B = [X, Y, Z][q][[i, j, k][q] + C[b][q]]; s[q] += A + (B - A) * u; } }
    if (n) { id[at(i, j, k)] = P.length; P.push(s.map((x) => x / n)); }
  }
  for (let k = 1; k < nz - 1; k++) for (let j = 1; j < ny - 1; j++) for (let i = 1; i < nx - 1; i++) {
    const a = S[at(i, j, k)] < 0, quad = (p, q, r, s, f) => { const v = f ? [p, q, r, s] : [s, r, q, p]; const d1 = Math.hypot(...sub(P[v[0]], P[v[2]])), d2 = Math.hypot(...sub(P[v[1]], P[v[3]])); if (d1 < d2) F.push([v[0], v[1], v[2]], [v[0], v[2], v[3]]); else F.push([v[1], v[2], v[3]], [v[1], v[3], v[0]]); };
    if (a !== S[at(i + 1, j, k)] < 0) quad(id[at(i, j - 1, k - 1)], id[at(i, j, k - 1)], id[at(i, j, k)], id[at(i, j - 1, k)], a);
    if (a !== S[at(i, j + 1, k)] < 0) quad(id[at(i - 1, j, k - 1)], id[at(i - 1, j, k)], id[at(i, j, k)], id[at(i, j, k - 1)], a);
    if (a !== S[at(i, j, k + 1)] < 0) quad(id[at(i - 1, j - 1, k)], id[at(i, j - 1, k)], id[at(i, j, k)], id[at(i - 1, j, k)], a);
  }
  const nb = P.map(() => new Set()); for (const f of F) for (let i = 0; i < 3; i++) { nb[f[i]].add(f[(i + 1) % 3]); nb[f[i]].add(f[(i + 2) % 3]); }
  // even out the net, then lay every point exactly on the surface
  for (let r = 0; r < 4; r++) { const Q = P.map((p, i) => { const s = [0, 0, 0]; for (const j of nb[i]) for (let q = 0; q < 3; q++) s[q] += P[j][q]; return p.map((x, q) => mix(x, s[q] / nb[i].size, 0.5)); }); Q.forEach((p, i) => { if (Y[1] < p[1]) P[i] = p; for (let n = 0; n < 2; n++) { const g = grad(P[i]), d = clamp(field(P[i]), -0.003, 0.003); P[i] = P[i].map((x, q) => x - g[q] * d); } }); }
  const N = P.map((p) => grad(p));
  let W = P.map(weights);
  // (more evenly where two fingers meet, so the skin between them folds without a jag)
  const meet = P.map((p) => { const s = FINGERS.map((f) => digit(f, p)).sort((a, b) => a - b), t = Math.min(...FINGERS.map((f) => dot(sub(p, f.b), f.d))); return s[1] < 0.011 && t < 0.026 && p[1] > 0.06; });
  for (let r = 0; r < 26; r++) W = W.map((w, i) => { if (r > 1 && !meet[i]) return w; const o = w.slice(); for (const j of nb[i]) for (let b = 0; b < o.length; b++) o[b] += W[j][b] * 0.35; const s = o.reduce((a, b) => a + b, 0); return o.map((x) => x / s); });
  // soft shading painted into the skin: darker and redder in the folds, rosy knuckles and fingertips
  const K = P.map((p, i) => { // how hollow the skin is here, felt at two distances
    const h = (r) => field(p.map((x, q) => x + N[i][q] * r)) / r; return clamp(1 - 0.5 * (h(0.005) + h(0.011)), 0, 1); });
  const col = P.map((p, i) => {
    let fold = 0, rosy = 0;
    for (const f of [...FINGERS, THUMB]) {
      const q = sub(p, f.b), t = dot(q, f.d), z = dot(q, f.n), s = digit(f, p); if (s > 0.0025) continue;
      const js = f === THUMB ? [f.len[0] + 0.001, f.len[0] + f.len[1]] : [0.0175, f.len[0] + 0.0005, f.len[0] + f.len[1]];
      for (const j of js) { const g = Math.exp(-(((t - j) / 0.0021) ** 2)); if (z < -0.001) fold = Math.max(fold, g * 0.75 * ss(0, -0.005, z)); else if (j > 0.02) { fold = Math.max(fold, 0.28 * g * ss(0.003, 0.007, z)); rosy = Math.max(rosy, 0.5 * Math.exp(-(((t - j) / 0.006) ** 2)) * ss(0.002, 0.007, z)); } }
      rosy = Math.max(rosy, 0.75 * ss(f.L - 0.02, f.L - 0.004, t));
    }
    for (const f of FINGERS) rosy = Math.max(rosy, 0.45 * Math.exp(-((Math.hypot(...sub(p, [f.b[0], f.b[1], f.b[2] + 0.012])) / 0.009) ** 2)));
    // the lines of the palm
    if (N[i][2] < -0.35 && p[1] > 0.01 && p[1] < 0.075) {
      const seg = (pts, w) => { let m = 1; for (let k = 0; k + 1 < pts.length; k++) { const a = pts[k], b = pts[k + 1], d = [b[0] - a[0], b[1] - a[1]], u = clamp(((p[0] - a[0]) * d[0] + (p[1] - a[1]) * d[1]) / (d[0] ** 2 + d[1] ** 2), 0, 1); m = Math.min(m, Math.hypot(p[0] - a[0] - d[0] * u, p[1] - a[1] - d[1] * u)); } return Math.exp(-((m / w) ** 2)); };
      fold = Math.max(fold, 0.6 * seg([[0.033, 0.049], [0.018, 0.0535], [0, 0.0605], [-0.012, 0.071]], 0.0017), 0.5 * seg([[0.022, 0.037], [0, 0.046], [-0.02, 0.0535], [-0.036, 0.0555]], 0.0017), 0.6 * seg([[-0.036, 0.0555], [-0.016, 0.049], [-0.004, 0.034], [-0.003, 0.012]], 0.0018));
    }
    const dark = clamp(0.75 * ss(0.1, 0.7, K[i]) + 0.6 * fold, 0, 0.85), pale = N[i][2] < -0.2 && p[1] > 0.005 ? 0.035 : 0;
    return [1 - 0.36 * dark + 0.03 * rosy + pale, 1 - 0.66 * dark - 0.17 * rosy + pale, 1 - 0.7 * dark - 0.12 * rosy + pale];
  });
  // nails: a little curved plate on the back of each last bone
  const nails = P.length;
  for (const f of [THUMB, ...FINGERS]) {
    const last = IX[f.k + (f === THUMB ? '2' : 'c')], n = cell < 0.004 ? 9 : 5, m = n, w = f.nail[0], l = f.nail[1], t0 = f.L - 0.0030 - l, base = P.length, c = (u, v) => { // u -1..1 across, v 0..1 from the root to the free edge
      const r = Math.sqrt(Math.max(0, 1 - ((Math.max(0, 0.34 - v) / 0.34) ** 2) * 0.75)) * Math.sqrt(Math.max(0, 1 - ((Math.max(0, v - 0.72) / 0.28) ** 2) * 0.62)), x = u * w * r, t = t0 + v * l;
      let p = [0, 1, 2].map((q) => f.b[q] + f.d[q] * t + f.h[q] * x + f.n[q] * 0.014), D = f.n.map((q, a) => q * -1); for (let s = 0; s < 40; s++) { const d = field(p); if (d < 1e-5) break; p = p.map((q, a) => q + D[a] * d * 0.9); }
      const edge = Math.max(Math.abs(u), Math.abs(v * 2 - 1)), lift = 0.0012 * (1 - ss(0.82, 1, edge)) + 0.0001 * ss(0.82, 1, edge) + 0.0006 * ss(0.75, 1, v) * (1 - Math.abs(u)); return { p: p.map((q, a) => q + f.n[a] * lift), edge, v };
    };
    for (let j = 0; j <= m; j++) for (let i = 0; i <= n; i++) { const q = c(i / n * 2 - 1, j / m), g = grad(q.p, 0.0015); P.push(q.p); N.push(g); const w2 = new Float64Array(BONES.length); w2[last] = 1; W.push(w2); const e = ss(0.86, 1, q.edge), free = ss(0.84, 0.93, q.v) * (1 - e); col.push([mix(mix(1.1, 1.12, free), 0.94, e), mix(mix(1.0, 1.22, free), 0.74, e), mix(mix(1.3, 1.6, free), 0.82, e)]); }
    for (let j = 0; j < m; j++) for (let i = 0; i < n; i++) { const a = base + j * (n + 1) + i, b = a + n + 1; F.push([a, a + 1, b + 1], [a, b + 1, b]); }
  }
  // the winding must face outwards
  for (const f of F) { const [a, b, c] = f.map((i) => P[i]), u = sub(b, a), v = sub(c, a), g = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]]; if (dot(g, N[f[0]]) + dot(g, N[f[1]]) + dot(g, N[f[2]]) < 0) [f[1], f[2]] = [f[2], f[1]]; }
  return { P, N, W, col, F, nails };
}
const b64 = (a) => Buffer.from(a.buffer, a.byteOffset, a.byteLength).toString('base64');
function pack(m) {
  const n = m.P.length, p = new Int16Array(n * 3), q = new Int8Array(n * 3), c = new Uint8Array(n * 3), b = new Uint8Array(n * 4), w = new Uint8Array(n * 4);
  m.P.forEach((v, i) => { for (let k = 0; k < 3; k++) { p[i * 3 + k] = Math.round(v[k] * 1e5); q[i * 3 + k] = Math.round(m.N[i][k] * 127); c[i * 3 + k] = clamp(Math.round(m.col[i][k] * 110), 0, 255); }
    const s = [...m.W[i]].map((x, j) => [x, j]).sort((a, d) => d[0] - a[0]).slice(0, 4), t = s.reduce((a, x) => a + x[0], 0); let left = 255; s.forEach(([x, j], k) => { const y = k === 3 ? 0 : Math.round(x / t * 255); b[i * 4 + k] = j; w[i * 4 + k] = y; left -= y; }); if (left < 0) w[i * 4] += left; else w[i * 4 + 3] = left; });
  return { n, nails: m.nails, p: b64(p), q: b64(q), c: b64(c), b: b64(b), w: b64(w), f: b64(Uint16Array.from(m.F.flat())) };
}
const hi = build(0.0034, 0.012), lo = build(0.0058, 0.03);
console.error('fine', hi.P.length, 'points', hi.F.length, 'triangles; plain', lo.P.length, lo.F.length);
console.log(`// The skin of the hand (see hand.js), made by tools/handgen.mjs. Do not edit by hand.\nexport const SHAPE = ${JSON.stringify({ FINGERS: FINGERS.map(({ rad, ...f }) => f), THUMB: (({ rad, ...f }) => f)(THUMB), BONES })};\nexport const FINE = ${JSON.stringify(pack(hi))};\nexport const PLAIN = ${JSON.stringify(pack(lo))};`);
