// The maths of a hand: how its fingers bend and where their tips are, in plain numbers (no three.js). It uses the same bones as the drawn
// skin (skinhand.js, handdata.js), so a fingertip is drawn exactly where the stroke solver (strokes.js) puts it.
//
// Hand frame: origin at the wrist. +Y runs along the fingers, +Z is the way the palm faces (the side the fingers curl towards), +X = Y x Z.
// For a right hand (side = +1) the thumb is on the +X side, for a left hand (side = -1) on the -X side.
//
// The shape of a hand is 21 angles in degrees: four for each finger from index to little (knuckle, middle joint, last joint, slant to the side)
// and five for the thumb (towards the palm, across it, roll, middle joint, last joint).
import { SHAPE } from './handdata.js';

const D = Math.PI / 180, DIGITS = [...SHAPE.FINGERS, SHAPE.THUMB];
export const HAND = { names: ['thumb', 'index', 'middle', 'ring', 'little'], FAN: 0.35 };   // FAN: how far the fingers are spread before their own slant
const SPLAY = DIGITS.slice(0, 4).map((f) => Math.atan2(f.d[0], f.d[1]) / D);

// ---- tiny vector helpers (arrays of 3)
export const v3 = {
  add: (a, b) => [a[0] + b[0], a[1] + b[1], a[2] + b[2]],
  sub: (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]],
  mul: (a, k) => [a[0] * k, a[1] * k, a[2] * k],
  dot: (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2],
  cross: (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]],
  len: (a) => Math.hypot(a[0], a[1], a[2]),
  norm: (a) => { const l = Math.hypot(a[0], a[1], a[2]) || 1; return [a[0] / l, a[1] / l, a[2] / l]; },
};

// orthonormal hand basis in the outer frame from the finger direction and the palm normal: returns columns [X, Y, Z]
export function basis(dir, nrm) {
  const Y = v3.norm(dir);
  let Z = v3.sub(nrm, v3.mul(Y, v3.dot(nrm, Y)));
  if (v3.len(Z) < 1e-6) Z = Math.abs(Y[1]) < 0.9 ? [0, 1, 0] : [0, 0, 1];
  Z = v3.norm(v3.sub(Z, v3.mul(Y, v3.dot(Z, Y))));
  return [v3.cross(Y, Z), Y, Z];
}
export const toOuter = (B, p) => [B[0][0] * p[0] + B[1][0] * p[1] + B[2][0] * p[2], B[0][1] * p[0] + B[1][1] * p[1] + B[2][1] * p[2], B[0][2] * p[0] + B[1][2] * p[1] + B[2][2] * p[2]];


const turn = (v, k, a) => { // v turned by a (degrees) about the unit axis k
  const c = Math.cos(a * D), s = Math.sin(a * D), x = v3.cross(k, v), e = v3.dot(k, v) * (1 - c);
  return [v[0] * c + x[0] * s + k[0] * e, v[1] * c + x[1] * s + k[1] * e, v[2] * c + x[2] * s + k[2] * e];
};
// The bones of digit i (0 index ... 3 little, 4 thumb) from its angles: three { o: joint, d: direction }. In the frame of the skin: a right hand, z out of the back of it.
function bones(i, a) {
  const f = DIGITS[i], out = [], fix = i < 4 ? (v) => turn(v, [0, 0, 1], SPLAY[i] * (1 - HAND.FAN) + a[3]) : (v) => turn(turn(turn(v, f.d, a[2]), [0, 0, 1], -a[1]), [0, 1, 0], -a[0]);
  let b = i < 4 ? a[0] : 0, o = f.b.slice();
  for (let j = 0; j < 3; j++) {
    if (j) b += i < 4 ? a[j] : a[j + 2];
    const d = fix(turn(f.d, f.h, -b)); out.push({ o, d }); o = v3.add(o, v3.mul(d, f.len[j]));
  }
  return out;
}
const flip = (side, p) => [-side * p[0], p[1], -p[2]];   // from the frame of the skin to the hand frame of this file, and back
function radius(f, t) { const R = f.r; if (t <= R[0][0]) return R[0][1]; for (let i = 1; i < R.length; i++) if (t <= R[i][0]) return R[i - 1][1] + (R[i][1] - R[i - 1][1]) * (t - R[i - 1][0]) / (R[i][0] - R[i - 1][0]); return R[R.length - 1][1]; }

export const TIP = 0.0085;     // the round end of a finger: the middle of it is this far from the end of the bone
// points down the middle of finger i: [{ p, r }], the last one is the middle of the round tip
export function spine(side, i, a, n = 6) {
  const f = DIGITS[i], bs = bones(i, a), L = f.L - TIP, out = [];
  for (let q = 0; q <= n; q++) { let t = L * (0.25 + 0.75 * q / n), s = t, j = 0; while (j < 2 && s > f.len[j]) s -= f.len[j++]; out.push({ p: flip(side, v3.add(bs[j].o, v3.mul(bs[j].d, s))), r: radius(f, t) }); }
  return out;
}

// A hand shape from five curls (thumb to little; 0 long and straight, 0.3 relaxed, 1 a fist) and a spread (0 side by side, 1 wide open)
const FLAT = [[0, 3, 2], [0, 3, 2], [0, 3, 2], [0, 4, 2]], EASY = [[24, 28, 16], [28, 33, 19], [33, 37, 21], [38, 39, 22]], FIST = [[80, 102, 62], [84, 103, 62], [87, 102, 62], [90, 99, 60]];
const THUMB = [[-6, 2, 0, 2, 4], [16, 14, 10, 14, 14], [53, -12, -19, 31, 62]];
const three = (T, c) => { const u = c < 0.3 ? c / 0.3 : Math.min(1, (c - 0.3) / 0.65), A = c < 0.3 ? T[0] : T[1], B = c < 0.3 ? T[1] : T[2]; return A.map((x, j) => x + (B[j] - x) * u); };
export function fingersFrom(curls, spread = 0.1) {
  const out = [];
  for (let i = 0; i < 4; i++) out.push([...three([FLAT[i], EASY[i], FIST[i]], curls[i + 1]), -SPLAY[i] * (0.1 + 0.9 * spread - HAND.FAN)]);
  out.push(three(THUMB, curls[0]));
  return out;
}

// Angles that bring the tip of finger i to `at` (the middle of its round end, in the hand frame). `start`: the shape to begin from and stay near.
// floor(p) gives the height of a point over the skin of the drum: no part of the finger may go below it. Returns { a, miss } (miss in metres).
const LO = [-30, 2, 0, -24], HI = [88, 105, 60, 24];
export function fingerTo(side, i, at, { start = EASY[i], floor = null } = {}) {
  const s0 = [start[0], start[1], start[2], start[3] || 0], clamp = (x, k) => Math.min(HI[k], Math.max(LO[k], x));
  const res = (v) => {
    const sp = spine(side, i, v), e = v3.sub(sp[sp.length - 1].p, at), r = e.map((x) => x * 4000);
    if (floor) for (const q of sp.slice(1, -1)) r.push(Math.min(0, floor(q.p) - q.r) * 2500);
    v.forEach((x, k) => r.push((x - s0[k]) * (k === 3 ? 0.03 : 0.012))); r.push((v[2] - 0.6 * v[1]) * 0.02);
    return r;
  };
  const sq = (r) => r.reduce((s, x) => s + x * x, 0);
  let a = s0.map(clamp), r0 = res(a), e0 = sq(r0), lam = 0.05;
  for (let it = 0; it < 40 && lam < 1e6; it++) {
    const J = a.map((x, k) => { const v = a.slice(); v[k] += 0.2; return res(v).map((y, j) => (y - r0[j]) / 0.2); });
    const M = a.map((_, m) => a.map((_, n) => J[m].reduce((s, x, q) => s + x * J[n][q], 0) * (m === n ? 1 + lam : 1))), g = J.map((c) => -c.reduce((s, x, q) => s + x * r0[q], 0));
    for (let m = 0; m < 4; m++) for (let q = m + 1; q < 4; q++) { const k = M[q][m] / M[m][m]; for (let n = m; n < 4; n++) M[q][n] -= k * M[m][n]; g[q] -= k * g[m]; }
    const d = [0, 0, 0, 0]; for (let m = 3; m >= 0; m--) { let x = g[m]; for (let n = m + 1; n < 4; n++) x -= M[m][n] * d[n]; d[m] = x / M[m][m]; }
    const v = a.map((x, k) => clamp(x + Math.max(-20, Math.min(20, d[k])), k)), r = res(v), e = sq(r);
    if (e < e0) { const done = e0 - e < 1e-5; a = v; r0 = r; e0 = e; lam *= 0.3; if (done) break; } else lam *= 5;
  }
  return { a, miss: Math.hypot(r0[0], r0[1], r0[2]) / 4000 };
}

// The wrist, the fingers and the pad: where the heel of the palm touches when a hand lies down
export const HEEL = [0, 0.012, 0.027];
