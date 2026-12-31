// The hand: its geometry description and plain-maths forward kinematics (no three.js), shared by the 3D model (rig.js) and by the stroke
// solver (strokes.js), so a fingertip is drawn exactly where the maths says it is.
//
// Hand frame: origin at the wrist. +Y runs along the fingers, +Z is the palm normal (the side the fingers curl towards), +X = Y x Z.
// For a right hand (side = +1) the thumb is on the +X side, for a left hand (side = -1) on the -X side.
// A finger is a chain: spread about Z, then bends about X at each joint (all in the finger's own frame).

export const HAND = {
  palmLen: 0.07,      // wrist to the knuckle line
  palmHalfW: 0.036,
  palmHalfT: 0.015,   // half thickness: the palm surface is at z = +palmHalfT
  fingerR: 0.0098,
  names: ['thumb', 'index', 'middle', 'ring', 'little'],
};

const FINGER_X = [0, 0.026, 0.0085, -0.0085, -0.026];         // knuckle x for index..little (times side), thumb handled separately
const SEG = [[0.034, 0.03, 0.025], [0.04, 0.025, 0.021], [0.044, 0.028, 0.022], [0.04, 0.026, 0.021], [0.032, 0.02, 0.018]];
const FAN = [0, 0.2, 0.03, -0.12, -0.28]; // spread angle per finger when the hand is fully spread (radians; positive = towards the thumb side)

// curl c in [0, 1]: 0 = long and straight, 0.25 = a relaxed, gently curved hand, 1 = a fist
export function bends(c) { return [0.17 + 1.15 * c, 0.09 + 1.65 * c, 0.05 + 0.95 * c]; }

// description of finger i (0 = thumb ... 4 = little) for a hand of the given side
export function fingerSpec(side, i, c, spread) {
  if (i === 0) {
    return { base: [side * 0.034, 0.016, 0.004], rz: -side * (0.55 - 0.2 * c) * (0.8 + 0.4 * spread), joints: [0.22 + 0.45 * c, 0.1 + 0.5 * c, 0.05 + 0.8 * c], lens: SEG[0], r: HAND.fingerR * 1.15 };
  }
  return { base: [side * FINGER_X[i], HAND.palmLen, 0], rz: -side * FAN[i] * (0.15 + 0.85 * spread), joints: bends(c), lens: SEG[i], r: HAND.fingerR * (i === 4 ? 0.88 : 1) };
}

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

// forward kinematics of one finger in the hand frame: centre of the tip, the pad (the skin that touches the drum) and the direction of the last segment
export function fingerTip(side, i, c, spread = 0) {
  const sp = fingerSpec(side, i, c, spread);
  const cz = Math.cos(sp.rz), sz = Math.sin(sp.rz);
  let a = 0, y = 0, z = 0; // planar in the finger's own (Y, Z) plane
  sp.joints.forEach((b, k) => { a += b; y += sp.lens[k] * Math.cos(a); z += sp.lens[k] * Math.sin(a); });
  const loc = [-y * 0 + 0, y, z]; // (x, y, z) in the finger frame before spread
  const rot = (p) => [p[0] * cz - p[1] * sz, p[0] * sz + p[1] * cz, p[2]];
  const tip = v3.add(sp.base, rot(loc));
  const nrm = rot([0, -Math.sin(a), Math.cos(a)]); // palm side of the last segment
  const dir = rot([0, Math.cos(a), Math.sin(a)]);
  const pad = v3.add(tip, v3.mul(nrm, sp.r * 0.8));
  return { tip, pad, dir, nrm };
}

// named contact points on the hand, in the hand frame. curls = [c1..c5] (thumb..little)
export function contactLocal(side, what, curls, spread = 0) {
  const f = HAND.names.indexOf(what);
  if (f >= 0) return fingerTip(side, f, curls[f], spread).pad;
  const t = HAND.palmHalfT;
  switch (what) {
    case 'heel': return [0, 0.012, t];            // the base of the palm, next to the wrist
    case 'palm': return [0, 0.04, t];             // the middle of the palm
    case 'flat': return [0, 0.085, t];            // the middle of a flat hand (palm and fingers), for a slap
    case 'sideL': return [-HAND.palmHalfW, 0.045, 0]; // the little-finger edge of the hand
    default: throw new Error('unknown contact ' + what);
  }
}

// a rough "reach" check helper: world position of a hand-frame point for a wrist position and orientation
export function handPoint(wrist, dir, nrm, local) {
  return v3.add(wrist, toOuter(basis(dir, nrm), local));
}

// wrist position that puts the hand-frame contact point exactly at `at`
export function wristFor(at, dir, nrm, local) {
  return v3.sub(at, toOuter(basis(dir, nrm), local));
}
