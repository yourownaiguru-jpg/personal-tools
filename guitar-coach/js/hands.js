// Hands for the guitar. The hand itself is one skin bent by bones (hand.js). Here the fingers are solved so that their pads sit where they must:
// on a string just behind a fret, on the back of the neck, or on the pick.
// All positions are in the child's TORSO space (the same space the arms are posed in).
/* global THREE */
import { mat } from './rig.js';
import { makeLabel } from './world.js';
import { FINGER_COLOR } from './guitar.js';
import { Hand, POSE, DIG, digit, along, layThumb } from './hand.js';
const T = THREE;

export const PALM = 0.0745;   // from the wrist to the knuckles
const PAD = 0.0018;           // how much thicker the fingertip is than the point it is asked to reach

const _v = (x = 0, y = 0, z = 0) => new T.Vector3(x, y, z);
const tmp = { a: _v(), b: _v(), c: _v(), d: _v(), n: _v(), e: _v() };

// two bones a -> knee -> end. The end is pulled in (or out) if it is out of reach. pole: the way the knee bulges.
export function ik2(a, end, L1, L2, pole, knee) {
  const d = tmp.a.copy(end).sub(a);
  let D = d.length();
  const lo = Math.abs(L1 - L2) + 0.0005, hi = L1 + L2 - 0.0003;
  if (D < 1e-6) { d.set(0, 1, 0); D = 1e-6; }
  d.multiplyScalar(1 / D);
  const Dc = Math.min(hi, Math.max(lo, D));
  const x = (L1 * L1 - L2 * L2 + Dc * Dc) / (2 * Dc);
  const h = Math.sqrt(Math.max(0, L1 * L1 - x * x));
  const n = tmp.n.copy(pole).addScaledVector(d, -pole.dot(d));
  if (n.lengthSq() < 1e-10) n.set(0, 0, 1).addScaledVector(d, -d.z);
  if (n.lengthSq() < 1e-10) n.set(1, 0, 0);
  n.normalize();
  knee.copy(a).addScaledVector(d, x).addScaledVector(n, h);
  end.copy(a).addScaledVector(d, Dc);
  return D - Dc; // > 0: the target was out of reach by this much
}

const clamp = (x, a, b) => Math.min(b, Math.max(a, x));
// Angles that bring the pad of finger k to `tip`, the last bone pointing along `dir` as far as it can (both in the frame of the hand, metres).
// Returns { a, miss }: miss = how far the pad stays from its place.
const LO = [-32, 3, 0, -36], HI = [95, 116, 78, 36];
export function fingerTo(k, tip, dir, start = [38, 48, 30, 0]) {
  const L = DIG[k].L - 0.0085, p = _v(), d = _v(), a = start.slice();
  const res = (v) => {
    const b = digit(k, v, 0.35); along(k, b, L, p).sub(tip); d.copy(DIG[k].d).applyQuaternion(b[2].q);
    return [p.x * 4000, p.y * 4000, p.z * 4000, (d.x - dir.x) * 3, (d.y - dir.y) * 3, (d.z - dir.z) * 3, (v[2] - 0.6 * v[1]) * 0.03, v[3] * 0.03];
  };
  const sq = (r) => r.reduce((s, x) => s + x * x, 0);
  let r0 = res(a), e0 = sq(r0), lam = 0.05;
  for (let it = 0; it < 24 && lam < 1e6; it++) {
    const J = a.map((x, i) => { const v = a.slice(); v[i] += 0.3; return res(v).map((y, j) => (y - r0[j]) / 0.3); });
    const M = a.map((_, i) => a.map((_, j) => J[i].reduce((s, x, q) => s + x * J[j][q], 0) * (i === j ? 1 + lam : 1) + (i === j ? 1e-4 : 0))), g = J.map((c) => -c.reduce((s, x, q) => s + x * r0[q], 0));
    for (let i = 0; i < 4; i++) for (let q = i + 1; q < 4; q++) { const m = M[q][i] / M[i][i]; for (let j = i; j < 4; j++) M[q][j] -= m * M[i][j]; g[q] -= m * g[i]; }
    const s = [0, 0, 0, 0]; for (let i = 3; i >= 0; i--) { let x = g[i]; for (let j = i + 1; j < 4; j++) x -= M[i][j] * s[j]; s[i] = x / M[i][i]; }
    const v = a.map((x, i) => clamp(x + clamp(s[i], -25, 25), LO[i], HI[i])), r = res(v), e = sq(r);
    if (e < e0) { const done = e0 - e < 1e-4; v.forEach((x, i) => { a[i] = x; }); r0 = r; e0 = e; lam *= 0.3; if (done) break; } else lam *= 5;
  }
  return { a, miss: Math.hypot(r0[0], r0[1], r0[2]) / 4000 };
}

// build one hand. side: +1 right hand, -1 left hand.
export function makeHandRig(skin, side, size = 1) {
  const hand = new Hand(mat(skin, 0.55), { side, size });
  return { group: new T.Group().add(hand.g), hand, side, size, fingers: [0, 1, 2, 3].map(() => ({ p: [_v(), _v(), _v(), _v()] })), thumb: { p: _v() }, err: 0, errT: 0, keys: [] };
}

// number badges on the fingers, below the tips so that the tips stay in view (left hand: 1 2 3 4 and T)
export function addFingerLabels(rig, names) {
  rig.labels = [];
  names.forEach((nm, i) => {
    const key = nm.toUpperCase();
    const lab = makeLabel(nm, { size: i < 4 ? 0.0165 : 0.026, bg: FINGER_COLOR[key] || '#2f7de1' });
    lab.visible = false; lab.renderOrder = 30;
    rig.group.add(lab); rig.labels.push(lab);
  });
}

// Stand the hand at the wrist: ey = the way the fingers point, n = the way the palm faces; the forearm comes from the elbow.
function stand(rig, wrist, ey, n, elbow) {
  const g = rig.hand.g, z = tmp.c.copy(n).negate(), x = tmp.b.crossVectors(ey, z).normalize(); z.crossVectors(x, ey);
  g.quaternion.setFromRotationMatrix(new T.Matrix4().makeBasis(x, ey, z)); g.position.copy(wrist);
  const fore = wrist.clone().sub(elbow), stretch = clamp(fore.length() / 0.23, 0.7, 1.3);
  return { fore: fore.normalize().applyQuaternion(g.quaternion.clone().invert()), stretch };
}
// a point of digit k at t metres along it, in torso space
function spotOf(rig, k, t, out) {
  along(k, rig.hand.bones[k], t, out); out.x *= rig.side;
  return out.multiplyScalar(rig.size).applyQuaternion(rig.hand.g.quaternion).add(rig.hand.g.position);
}

// The fretting hand.
// H: { wrist, elbow, ey (finger direction), n (palm normal), tips: [V3 x4], used: [bool x4] (fingers the shape uses: only these get a badge),
//      dist: V3 (way the pads press), thumbTip: V3, thumbFace: V3 (way the thumb's pad faces), labelDir, showLabels }
export function poseHand(rig, H) {
  const { side, size } = rig, arm = stand(rig, H.wrist, H.ey, H.n, H.elbow), g = rig.hand.g, inv = g.quaternion.clone().invert();
  const loc = (p) => { const q = p.clone().sub(g.position).applyQuaternion(inv).divideScalar(size); q.x *= side; return q; };
  const way = (v) => { const q = v.clone().applyQuaternion(inv).normalize(); q.x *= side; return q; };
  const press = H.dist.clone().normalize(), dir = way(press), idle = H.idle && way(H.idle), key = (v) => v.toArray().map((x) => x.toFixed(5)).join();
  rig.err = 0;
  const f = H.tips.map((tip, i) => {
    const to = H.used && !H.used[i] && H.idle ? idle : dir, q = loc(tip.clone().addScaledVector(press, -PAD * size)), k = key(q) + key(to), c = rig.keys[i];
    const s = c && c.k === k ? c.s : fingerTo(i, q, to); rig.keys[i] = { k, s }; rig.err += s.miss * size; return s.a;
  });
  const tt = loc(H.thumbTip), tk = key(tt), face = way(H.thumbFace);
  if (!rig.keys[4] || rig.keys[4].k !== tk) rig.keys[4] = { k: tk, s: layThumb(() => 1, { tip: tt, face, start: [45, 5, 10, 12, 8], keep: 0.0006 }) };
  rig.hand.set({ pose: { f, fan: 0.35, thumb: rig.keys[4].s }, fore: arm.fore, stretch: arm.stretch });
  rig.fore = arm.fore; // for the tests: how far the wrist bends
  rig.fingers.forEach((o, i) => { const l = DIG[i].len; spotOf(rig, i, 0, o.p[0]); spotOf(rig, i, l[0], o.p[1]); spotOf(rig, i, l[0] + l[1], o.p[2]); spotOf(rig, i, DIG[i].L - 0.0085, o.p[3]).addScaledVector(press, PAD * size); });
  rig.errT = spotOf(rig, 4, DIG[4].L - 0.009, rig.thumb.p).distanceTo(H.thumbTip);
  if (!rig.labels) return;
  rig.labels.slice(0, 4).forEach((lab, i) => {
    lab.visible = !!H.showLabels && (H.used ? !!H.used[i] : true); // only a finger that the shape uses gets a number
    if (lab.visible) lab.position.copy(rig.fingers[i].p[1]).lerp(rig.fingers[i].p[2], 0.35).addScaledVector(H.labelDir, 0.016);
  });
  // On a crowded fret two badges can still touch: move them apart along the neck.
  const vis = rig.labels.slice(0, 4).filter((l) => l.visible), gap = 0.0172, d = tmp.d;
  for (let it = 0; it < 12; it++) for (let a = 0; a < vis.length; a++) for (let b = a + 1; b < vis.length; b++) {
    const A = vis[a].position, B = vis[b].position, far = d.copy(B).sub(A).length(); if (far >= gap) continue;
    d.addScaledVector(H.along, -0.004); d.setLength((gap - far) / 2 + 1e-4); B.add(d); A.sub(d);
  }
  // and a strongly curled finger would hide its own tip under its badge: slide the badge down, away from the tip
  rig.labels.slice(0, 4).forEach((lab, i) => {
    if (!lab.visible) return;
    d.copy(lab.position).sub(rig.fingers[i].p[3]); d.addScaledVector(H.labelDir, -d.dot(H.labelDir)); const far = d.length();
    if (far < 0.0125) lab.position.add(d.setLength(0.0125 - far));
  });
  // The thumb sits behind the neck, so its badge is shown only where the thumb is the topic (the fretting-hand lesson).
  const lab = rig.labels[4]; lab.visible = !!H.showLabels && H.showThumb !== false;
  // above the edge of the neck, where it covers no finger
  if (lab.visible) lab.position.copy(H.thumbLabel);
}

// The picking hand: the pick lies on the side of the curled first finger, the thumb presses it from above, the other fingers stay loose.
// Everything is fixed in the frame of the hand, so the hand is simply carried to where the tip of the pick has to be.
const GRIP = (() => {
  const f = [[34, 52, 26, 0, 0], [52, 66, 36], [60, 72, 40], [64, 72, 42]], fan = 0.1, b = digit(0, f[0], fan);
  const u = _v(-0.86, 0.12, -0.35).normalize();                                     // from the finger to the thumb, through the pick
  const c = along(0, b, DIG[0].L - 0.017), at = c.clone().addScaledVector(u, 0.0096), tip = at.clone().addScaledVector(u, 0.0112);
  const thumb = layThumb((p) => p.distanceTo(c) - 0.0085, { tip, face: u.clone().negate(), start: [35, -5, 0, 15, 10], keep: 0.0006 });
  const ax = _v(0.1, 0.62, -0.78); ax.addScaledVector(u, -ax.dot(u)).normalize();    // the way the pick points
  return { pose: { f, fan, thumb }, at, ax, u };
})();
const PICK_OUT = 0.025;   // from the middle of the grip to the tip of the pick
export const pickReach = (ey, n, size) => { // from the wrist to the tip of the pick, in torso space
  const z = n.clone().negate(), x = _v().crossVectors(ey, z).normalize(); z.crossVectors(x, ey);
  return GRIP.at.clone().addScaledVector(GRIP.ax, PICK_OUT).multiplyScalar(size).applyMatrix4(new T.Matrix4().makeBasis(x, ey, z));
};
export function posePick(rig, pick, { wrist, elbow, ey, n }) {
  const arm = stand(rig, wrist, ey, n, elbow), g = rig.hand.g; rig.hand.set({ pose: GRIP.pose, fore: arm.fore, stretch: arm.stretch });
  const y = GRIP.ax, z = GRIP.u, x = _v().crossVectors(y, z);
  pick.quaternion.copy(g.quaternion).multiply(new T.Quaternion().setFromRotationMatrix(new T.Matrix4().makeBasis(x, y, z)));
  pick.position.copy(GRIP.at).addScaledVector(GRIP.ax, PICK_OUT).multiplyScalar(rig.size).applyQuaternion(g.quaternion).add(g.position).addScaledVector(_v(0, 1, 0).applyQuaternion(pick.quaternion), -0.026);
}

// arm solver in torso space: shoulder -> elbow -> wrist. Returns directions for the rig's pose arrays and how far the wrist was out of reach.
export function solveArm(shoulder, wrist, upper, fore, pole) {
  const w = wrist.clone(), elbow = new T.Vector3();
  const err = ik2(shoulder, w, upper, fore, pole, elbow);
  return { elbow, wrist: w, u: elbow.clone().sub(shoulder).normalize().toArray(), f: w.clone().sub(elbow).normalize().toArray(), err };
}
