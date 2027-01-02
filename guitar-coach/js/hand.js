// One hand in one skin: palm, five fingers, wrist and forearm are a single closed surface (handdata.js) bent by bones, three in every finger.
// Frame of the hand: origin at the wrist, y towards the fingers, z out of the back of the hand, the thumb of a right hand on -x (a left hand is its mirror image).
// Fingers close until they touch what they hold, so they lie on a handle or a ball of any size.
/* global THREE */
import { SHAPE, FINE, PLAIN } from './handdata.js';
const T = THREE, D = Math.PI / 180, { FINGERS, THUMB, BONES } = SHAPE, NB = BONES.length;
const V3 = (x = 0, y = 0, z = 0) => new T.Vector3(x, y, z), of = (a) => V3(...a), clamp = (x, a, b) => Math.min(b, Math.max(a, x));
const raw = (s) => { const b = atob(s), u = new Uint8Array(b.length); for (let i = 0; i < b.length; i++) u[i] = b.charCodeAt(i); return u.buffer; };
const unpack = (m) => m.P ? m : Object.assign(m, { P: Float32Array.from(new Int16Array(raw(m.p)), (x) => x / 1e5), N: Float32Array.from(new Int8Array(raw(m.q)), (x) => x / 127), C: Float32Array.from(new Uint8Array(raw(m.c)), (x) => x / 110), B: new Uint8Array(raw(m.b)), W: Float32Array.from(new Uint8Array(raw(m.w)), (x) => x / 255), F: new Uint16Array(raw(m.f)) });
export const DIG = [...FINGERS, THUMB].map((f) => ({ ...f, b: of(f.b), d: of(f.d), n: of(f.n), h: of(f.h), i: BONES.indexOf(f.k + (f.k === 't' ? '0h' : 'ah')), L: f.len[0] + f.len[1] + f.len[2], rad(t) { const R = f.r; if (t <= R[0][0]) return R[0][1]; for (let i = 1; i < R.length; i++) if (t < R[i][0]) return R[i - 1][1] + (R[i][1] - R[i - 1][1]) * (t - R[i - 1][0]) / (R[i][0] - R[i - 1][0]); return R[R.length - 1][1]; } }));
const FAN = DIG.slice(0, 4).map((f) => Math.atan2(f.d.x, f.d.y));

// Ready-made shapes. Each finger: [bend at the knuckle, middle joint, last joint, (slant, turn towards the others)] in degrees; fan: 1 = spread as built, 0 = side by side.
// thumb: [towards the palm, across the palm, roll, middle joint, last joint]
export const POSE = {
  open: { f: [[8, 12, 7], [7, 13, 8], [9, 15, 9], [12, 17, 10]], fan: 0.55, thumb: [4, 0, 0, 8, 8] },
  flat: { f: [[0, 3, 2], [0, 3, 2], [0, 3, 2], [0, 4, 2]], fan: 0.12, thumb: [-19, 28, -9, -4, 8] },
  relaxed: { f: [[24, 28, 16], [28, 33, 19], [33, 37, 21], [38, 39, 22]], fan: 0.22, thumb: [16, 14, 10, 14, 14] },
  hook: { f: [[60, 36, 20, 0, -17], [66, 32, 18, 0, -5], [66, 35, 20, 0, 9], [62, 46, 26, 0, 24]], fan: 0.0, thumb: [61, -15, -32, 32, -10] },
  fist: { f: [[80, 102, 62], [84, 103, 62], [87, 102, 62], [90, 99, 60]], fan: 0.0, thumb: [53, -12, -19, 31, 62] },
  tucked: { f: [[62, 80, 42], [66, 84, 46], [74, 88, 52], [82, 94, 56]], fan: 0.0, thumb: [44, 48, 20, 26, 30] },
};
export const blend = (a, b, u) => ({ f: a.f.map((x, i) => [0, 1, 2, 3, 4].map((j) => (x[j] || 0) + ((b.f[i][j] || 0) - (x[j] || 0)) * u)), fan: a.fan + (b.fan - a.fan) * u, thumb: a.thumb.map((x, i) => x + (b.thumb[i] - x) * u) });

// things to hold, as the distance from a point to their surface
export const rod = (c, a, r) => { const q = V3(); return (p) => { q.copy(p).sub(c); const t = q.dot(a); return Math.sqrt(Math.max(0, q.lengthSq() - t * t)) - r; }; };
export const ball = (c, r) => (p) => p.distanceTo(c) - r;

const Q = new T.Quaternion(), Q2 = new T.Quaternion(), A = V3(), B = V3();
// the bones of one digit: a list of { q, o } (turn and joint) for its three parts, from its angles in degrees
export function digit(k, a, fan = 1) {
  const f = DIG[k], out = []; let q, o = f.b.clone();
  if (k < 4) q = new T.Quaternion().setFromAxisAngle(A.set(0, 1, 0), (a[4] || 0) * D).multiply(Q2.setFromAxisAngle(A.set(0, 0, 1), FAN[k] * (1 - fan) + (a[3] || 0) * D)).multiply(Q2.setFromAxisAngle(f.h, -a[0] * D));
  else q = new T.Quaternion().setFromAxisAngle(A.set(0, 1, 0), -a[0] * D).multiply(Q2.setFromAxisAngle(A.set(0, 0, 1), -a[1] * D)).multiply(Q2.setFromAxisAngle(f.d, a[2] * D));
  const j = k < 4 ? [a[1], a[2]] : [a[3], a[4]]; out.push({ q: q.clone(), o: o.clone() });
  for (let i = 0; i < 2; i++) { o = o.clone().add(A.copy(f.d).multiplyScalar(f.len[i]).applyQuaternion(q)); q = q.clone().multiply(Q2.setFromAxisAngle(f.h, -j[i] * D)); out.push({ q: q.clone(), o }); }
  return out;
}
export const along = (k, bones, t, out = V3()) => { const f = DIG[k]; let i = 0, s = t; while (i < 2 && s > f.len[i]) s -= f.len[i++]; return out.copy(f.d).multiplyScalar(s).applyQuaternion(bones[i].q).add(bones[i].o); };

// Close the four fingers on something. top: how far each joint may bend; slack: a gap left under the finger (a loose grip)
export function wrap(obj, { top = [96, 108, 72], fan = 0, slack = 0, tilt = 0, press = 0.0006 } = {}) {
  return [0, 1, 2, 3].map((k) => {
    const f = DIG[k], a = [0, 0, 0, tilt], p = V3(), ends = [0, f.len[0], f.len[0] + f.len[1], f.L - 0.003];
    for (let j = 0; j < 3; j++) {
      const gap = (x) => { a[j] = x; const b = digit(k, a, fan); let m = 1; for (let i = 0; i <= 4; i++) { const t = ends[j] + (ends[j + 1] - ends[j]) * (j === 0 ? 0.45 + 0.5 * i / 4 : 0.25 + 0.75 * i / 4); m = Math.min(m, obj(along(k, b, t, p)) - f.rad(t) * (j === 2 ? 1.1 : 1)); } return m - slack + press; };
      let lo = j ? 4 : -12, hi = top[j]; if (gap(lo) < 0) hi = lo; else { let x = lo; while (x < hi && gap(x) > 0) { lo = x; x += 8; } hi = Math.min(x, hi); if (gap(hi) < 0) for (let i = 0; i < 9; i++) { const m = (lo + hi) / 2; if (gap(m) > 0) lo = m; else hi = m; } }
      a[j] = hi;
    }
    return a;
  });
}
// Lay the thumb: its tip and its last joint go to two points (centres of the bone), the pad faces `face`, and no part sinks into obj.
export function layThumb(obj, { tip, joint, face, start = [20, 20, 20, 20, 20], keep = 0.0004, wt = 1, wj = 0.7 }) {
  const f = DIG[4], a = start.slice(), p = V3(), lo = [-25, -30, -60, -12, -18], hi = [85, 70, 110, 62, 72];
  const res = (v) => { const b = digit(4, v), r = []; along(4, b, f.L - 0.009, p).sub(tip); r.push(p.x * 1000 * wt, p.y * 1000 * wt, p.z * 1000 * wt); if (joint) { p.copy(b[2].o).sub(joint); r.push(p.x * 1000 * wj, p.y * 1000 * wj, p.z * 1000 * wj); }
    if (face) r.push(4 * (1 + A.copy(f.n).applyQuaternion(b[2].q).dot(face)) * 2);
    for (const t of [0.02, 0.03, 0.0385, 0.05, 0.06, 0.0685, 0.077, 0.086]) r.push(Math.min(0, obj(along(4, b, t, p)) - f.rad(t) + 0.0006) * 2600);
    v.forEach((x, i) => r.push((x - start[i]) * keep * 60)); return r; };
  let lam = 2, r0 = res(a), e0 = r0.reduce((s, x) => s + x * x, 0);
  for (let it = 0; it < 16; it++) {
    const J = a.map((x, i) => { const v = a.slice(); v[i] += 0.5; const r = res(v); return r.map((y, k) => (y - r0[k]) / 0.5); }), M = a.map((_, i) => a.map((_, j) => J[i].reduce((s, x, k) => s + x * J[j][k], 0) + (i === j ? lam * 0.02 : 0))), g = a.map((_, i) => -J[i].reduce((s, x, k) => s + x * r0[k], 0));
    for (let i = 0; i < 5; i++) for (let k = i + 1; k < 5; k++) { const m = M[k][i] / M[i][i]; for (let j = i; j < 5; j++) M[k][j] -= m * M[i][j]; g[k] -= m * g[i]; }
    const s = [0, 0, 0, 0, 0]; for (let i = 4; i >= 0; i--) { let x = g[i]; for (let j = i + 1; j < 5; j++) x -= M[i][j] * s[j]; s[i] = x / M[i][i]; }
    const v = a.map((x, i) => clamp(x + clamp(s[i], -20, 20), lo[i], hi[i])), r = res(v), e = r.reduce((q, x) => q + x * x, 0);
    if (e < e0) { const done = e0 - e < 1e-5; v.forEach((x, i) => { a[i] = x; }); r0 = r; e0 = e; lam *= 0.4; if (done) break; } else { lam *= 6; if (lam > 1e7) break; }
  }
  return a;
}

const half = (q) => new T.Quaternion().slerp(q, 0.5), MM = new T.Matrix4(), ONE = V3(1, 1, 1);
export class Hand {
  // m: the skin material; side: 1 right, -1 left; size; fine: more points, for close-ups (otherwise what the skin material says); arm: length of forearm to show (0: none, cut at the wrist)
  constructor(m, { side = 1, size = 1, fine, arm = 1, glove = null } = {}) {
    const d = this.d = unpack(fine ?? m.userData.fine ?? true ? FINE : PLAIN), g = new T.BufferGeometry(), n = d.n;
    this.side = side; this.size = size; this.armLen = arm;
    g.setAttribute('position', new T.BufferAttribute(new Float32Array(n * 3), 3)); g.setAttribute('normal', new T.BufferAttribute(new Float32Array(n * 3), 3)); g.setAttribute('color', new T.BufferAttribute(d.C, 3)); g.setIndex(new T.BufferAttribute(d.F, 1));
    const mat = m.userData.hand || (m.userData.hand = Object.assign(m.clone(), { vertexColors: true, roughness: 0.62, userData: {} }));
    this.mesh = new T.Mesh(g, mat); this.mesh.castShadow = true; this.mesh.frustumCulled = false; this.mesh.scale.x = side;
    if (glove) { // the same hand in a glove: no nails, its own colour down to a cuff at the wrist, bare skin below
      const c = new Float32Array(d.C), G = new T.Color(glove), S = m.color, k = [G.r / S.r, G.g / S.g, G.b / S.b];
      for (let i = 0; i < n; i++) if (d.P[i * 3 + 1] > -0.026) { const l = Math.min(1, Math.max(0.35, d.C[i * 3 + 1] * 0.97)); for (let q = 0; q < 3; q++) c[i * 3 + q] = l * k[q]; }
      g.setAttribute('color', new T.BufferAttribute(c, 3)); let f = d.F.length; while (f && d.F[f - 1] >= d.nails) f -= 3; g.setDrawRange(0, f);
      const cm = new T.MeshStandardMaterial({ color: glove, roughness: 0.6 }), e = [[0.99, 0.024], [1.16, 0.023], [1.2, 0.012], [1.2, -0.012], [1.16, -0.022], [1.0, -0.023]].map(([x, y]) => new T.Vector2(x * 0.0262, y));
      this.cuff = new T.Mesh(new T.LatheGeometry(e.reverse(), 20), cm); this.cuff.scale.z = 0.8; this.cuff.castShadow = true;
    }
    this.g = new T.Group(); this.g.scale.setScalar(size); if (this.cuff) this.g.add(this.cuff); this.g.add(this.mesh); this.M = new Float32Array(NB * 12); this.set({});
  }
  // pose: see POSE; stretch: the forearm made a little longer or shorter, to reach the elbow; fore: which way the forearm points (towards the hand), in the frame of the hand; twist of the forearm is the smallest possible
  set({ pose = POSE.open, fore = null, stretch = 1 }) {
    const F = fore ? V3(fore.x * this.side, fore.y, fore.z).normalize() : V3(0, 1, 0), key = [F.x, F.y, F.z, stretch, ...pose.f.map((x) => [x[0], x[1], x[2], x[3] || 0, x[4] || 0]).flat(), pose.fan, ...pose.thumb].map((x) => x.toFixed(3)).join(); if (key === this.key) return; this.key = key; this.pose = pose;
    const put = (i, q, o, k = 1, to = o) => { MM.compose(V3(), q, V3(k, k, k)); const e = MM.elements, b = o, M = this.M, j = i * 12; for (let r = 0; r < 3; r++) { M[j + r] = e[r]; M[j + 3 + r] = e[4 + r]; M[j + 6 + r] = e[8 + r]; M[j + 9 + r] = to.getComponent(r) - (e[r] * b.x + e[4 + r] * b.y + e[8 + r] * b.z); } };
    const O = V3(), I = new T.Quaternion(), qa = new T.Quaternion().setFromUnitVectors(A.set(0, 1, 0), F), s = 1 / this.size;
    put(0, qa, O, s * this.armLen * stretch * 0.955); put(1, half(qa), O, (1 + s) / 2); put(2, I, O);
    if (this.cuff) { this.cuff.quaternion.set(qa.x, qa.y * this.side, qa.z * this.side, qa.w); this.cuff.position.copy(F).multiplyScalar(-0.022); this.cuff.position.x *= this.side; }
    this.bones = DIG.map((f, k) => {
      const bs = digit(k, k < 4 ? pose.f[k] : pose.thumb, pose.fan); let prev = I;
      bs.forEach((b, j) => { const rest = f.b.clone().addScaledVector(f.d, j === 0 ? 0 : j === 1 ? f.len[0] : f.len[0] + f.len[1]), h = prev.clone().slerp(b.q, 0.5); put(f.i + j * 2, h, rest, 1, b.o); put(f.i + j * 2 + 1, b.q, rest, 1, b.o); prev = b.q; });
      return bs;
    });
    this.skin();
  }
  skin() {
    const { P, N, B, W, n } = this.d, M = this.M, g = this.mesh.geometry.attributes, p = g.position.array, q = g.normal.array, m = new Float32Array(12);
    for (let i = 0, a = 0, b = 0; i < n; i++, a += 3, b += 4) {
      const w0 = W[b], j0 = B[b] * 12; if (w0 > 0.996) for (let k = 0; k < 12; k++) m[k] = M[j0 + k];
      else { for (let k = 0; k < 12; k++) m[k] = M[j0 + k] * w0; for (let c = 1; c < 4; c++) { const w = W[b + c]; if (!w) break; const j = B[b + c] * 12; for (let k = 0; k < 12; k++) m[k] += M[j + k] * w; } }
      const x = P[a], y = P[a + 1], z = P[a + 2], u = N[a], v = N[a + 1], t = N[a + 2];
      p[a] = m[0] * x + m[3] * y + m[6] * z + m[9]; p[a + 1] = m[1] * x + m[4] * y + m[7] * z + m[10]; p[a + 2] = m[2] * x + m[5] * y + m[8] * z + m[11];
      q[a] = m[0] * u + m[3] * v + m[6] * t; q[a + 1] = m[1] * u + m[4] * v + m[7] * t; q[a + 2] = m[2] * u + m[5] * v + m[8] * t;
    }
    g.position.needsUpdate = g.normal.needsUpdate = true;
  }
}
// where a digit's bones are after set(), for dots and checks: k 0..3 fingers, 4 thumb; t along it in metres
export const pointOn = (hand, k, t) => { const p = along(k, hand.bones[k], t); p.x *= hand.side; return p; };

// The hand as it closes: 0 flat, 0.4 easy, 0.72 a hook, 1 a fist with the thumb over the fingers; tuck: the thumb caught inside (a mistake to show)
export const curled = (c, tuck = false) => {
  const K = [[0, POSE.flat], [0.15, POSE.open], [0.4, POSE.relaxed], [0.72, POSE.hook], [1, tuck ? POSE.tucked : POSE.fist]]; if (tuck) K[3] = [0.72, blend(POSE.hook, POSE.tucked, 0.6)];
  for (let i = 1; i < K.length; i++) if (c < K[i][0]) return blend(K[i - 1][1], K[i][1], (c - K[i - 1][0]) / (K[i][0] - K[i - 1][0]));
  return K[4][1];
};

// A hand at the end of an arm that is free to take any shape. Its frame is the forearm's: y = the way the forearm points, -z = the palm side; its origin is 3 cm past the wrist.
// userData.pose(p): a shape from POSE (or a blend), curl(c): see curled; bend(v): the direction the forearm points, seen from the hand, when the wrist is bent.
export function freeHand(m, { side = 1, size = 1, pose = POSE.relaxed, fine, arm = 1, glove = null } = {}) {
  const g = new T.Group(), h = new Hand(m, { side, size, fine, arm, glove }), u = g.userData; h.g.position.y = -0.03; g.add(h.g); let now = pose, fore = null;
  Object.assign(u, { hand: h, rest: pose, pose(p) { now = p; h.set({ pose: now, fore }); }, curl(c) { u.pose(curled(c, u.tuck)); }, bend(v) { fore = v; h.set({ pose: now, fore }); } }); u.pose(pose);
  return g;
}

// Lay a free hand on a ball: palm on the surface, fingers and thumb spread round it, and the forearm still coming from the elbow.
// c: middle of the ball, R: its radius, n: from the ball to the palm, t: the way the fingers point (both unit, square to each other; all in the world).
const OnBall = {}, PALM_Y = 0.056, PALM_Z = 0.0166;
export function ballPose(R) {
  const k = R.toFixed(4); if (OnBall[k]) return OnBall[k];
  const C = V3(0, PALM_Y, -PALM_Z - R), o = ball(C, R), on = (x, y, e) => { const s = Math.hypot(x, y), a = s / (R + e); return V3(x / s * Math.sin(a), y / s * Math.sin(a), Math.cos(a)).multiplyScalar(R + e).add(C); };
  const fan = 0.95, f = wrap(o, { fan, top: [60, 60, 40] }), tip = on(-0.082, 0.004, 0.0104);
  return (OnBall[k] = { f, fan, thumb: layThumb(o, { tip, joint: on(-0.058, -0.008, 0.0118), face: C.clone().sub(tip).normalize(), start: [20, -20, 10, 8, 8] }) });
}
const qh = new T.Quaternion(), qp = new T.Quaternion(), mh = new T.Matrix4(), xh = V3(), wh = V3(), eh = V3(), sh = V3();
export function layOnBall(g, elbow, c, R, n, t) {
  const h = g.userData.hand, sc = g.parent.getWorldScale(sh).x, k = sc * h.size; mh.makeBasis(xh.crossVectors(t, n), t, n); qh.setFromRotationMatrix(mh);
  wh.copy(c).addScaledVector(n, R + PALM_Z * k).addScaledVector(t, -PALM_Y * k); elbow.getWorldPosition(eh);
  const arm = wh.clone().sub(eh), L = arm.length() / sc; arm.normalize().applyQuaternion(qp.copy(qh).invert());
  h.set({ pose: ballPose(R / k), fore: arm, stretch: clamp(L / 0.23, 0.8, 1.25) });
  g.quaternion.copy(g.parent.getWorldQuaternion(qp).invert().multiply(qh)); g.position.copy(g.parent.worldToLocal(wh.addScaledVector(t, 0.03 * sc))); g.updateMatrixWorld(true);
}

// distance to the closed fingers of a shape, for laying a thumb on a fist
export const fingersOf = (pose) => { const bs = [0, 1, 2, 3].map((k) => digit(k, pose.f[k], pose.fan)), q = V3(); return (p) => { let m = 1; for (let k = 0; k < 4; k++) for (let t = 0.004; t < DIG[k].L - 0.004; t += 0.003) m = Math.min(m, p.distanceTo(along(k, bs[k], t, q)) - DIG[k].rad(t)); return m; }; };
export const spot = (pose, k, t, out) => { const b = digit(k, pose.f[k], pose.fan), p = along(k, b, t); return p.add(out); };
