// Named poses for a RIGHT-handed boxer (orthodox: LEFT foot and LEFT hand lead). Directions are in the body frame: x = right, y = up,
// z = BACK (the player faces -z). Poses are built with two small solvers so feet and fists land exactly where the lesson says:
//   legs: ankle positions on the floor relative to the hips (x, z, foot turn, heel lift) -> thigh and shin directions (two-bone IK)
//   arms: wrist position in the torso frame -> upper-arm and forearm directions
// lean: + bends forward   twist: + turns the chest to the player's left   tilt: + leans to the player's right
// hp: + looks up   lift: metres off the floor (jumps)   rfy/lfy: foot turn (+ = toes to the left)   rheel/lheel: heel lift 0..1
import { LEN, heelRise } from './rig.js';

const n3 = (v) => { const l = Math.hypot(v[0], v[1], v[2]) || 1; return [v[0] / l, v[1] / l, v[2] / l]; };
const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const add = (a, b, k = 1) => [a[0] + b[0] * k, a[1] + b[1] * k, a[2] + b[2] * k];
const len = (a) => Math.hypot(a[0], a[1], a[2]);

// two-bone IK: root point `s`, target `w`, bone lengths A and B, elbow/knee pushed toward `pole`
function ik2(s, w, A, B, pole) {
  let d = sub(w, s), dist = len(d);
  const max = (A + B) * 0.995;
  if (dist > max) { d = d.map((c) => (c * max) / dist); dist = max; }
  const dn = n3(d);
  const a = (A * A - B * B + dist * dist) / (2 * dist), h = Math.sqrt(Math.max(0, A * A - a * a));
  let p = sub(pole, [dn[0] * dot(pole, dn), dn[1] * dot(pole, dn), dn[2] * dot(pole, dn)]);
  if (len(p) < 1e-4) p = [0, 0, -1];
  p = n3(p);
  const joint = add(add(s, dn, a), p, h);
  const end = add(s, d);
  return [n3(sub(joint, s)), n3(sub(end, joint))];
}

// feet: R / L = { x, z (ankle position from the hips, z negative = forward), yaw (+ toes left), heel 0..1 }, h = hip height above the floor
export function legsIK(h, R, L) {
  const out = {};
  for (const [id, f, hipX] of [['r', R, LEN.hipW], ['l', L, -LEN.hipW]]) {
    const heel = f.heel || 0, yaw = ((f.yaw || 0) * Math.PI) / 180;
    const ay = -(h - LEN.sole - heelRise(heel));
    const pole = [-Math.sin(yaw) + (id === 'r' ? 0.12 : -0.12), 0, -Math.cos(yaw)];
    const [th, sh] = ik2([hipX, 0, 0], [f.x, ay, f.z], LEN.thigh, LEN.shin, pole);
    out[id + 'th'] = th; out[id + 'sh'] = sh; out[id + 'fy'] = f.yaw || 0; out[id + 'heel'] = heel;
  }
  return { rth: out.rth, rsh: out.rsh, lth: out.lth, lsh: out.lsh, rfy: out.rfy, lfy: out.lfy, rheel: out.rheel, lheel: out.lheel };
}

// arms: wrist targets in the torso frame (shoulders sit at x = +-0.16, y = 0.36)
export function armsIK(rw, lw, rpole = [0.5, -1, 0.2], lpole = [-0.5, -1, 0.2]) {
  const sy = LEN.torso - 0.06;
  const [ru, rf] = ik2([LEN.shW, sy, 0], rw, LEN.upper, LEN.fore, rpole);
  const [lu, lf] = ik2([-LEN.shW, sy, 0], lw, LEN.upper, LEN.fore, lpole);
  return { ru, rf, lu, lf };
}

// pose builder
export function mk(o = {}) {
  const feet = legsIK(o.h ?? 0.65, o.R || { x: 0.1, z: 0, yaw: -4 }, o.L || { x: -0.1, z: 0, yaw: 4 });
  const arms = o.rw || o.lw ? armsIK(o.rw || [0.2, 0.1, -0.05], o.lw || [-0.2, 0.1, -0.05], o.rpole, o.lpole) : {};
  const p = { ...feet, ...arms };
  for (const k of ['lean', 'twist', 'tilt', 'hp', 'hy', 'lift', 'rfist', 'lfist', 'rpn', 'lpn', 'rope']) if (o[k] !== undefined) p[k] = o[k];
  return p;
}

// ---------------------------------------------------------------- the boxing stance (orthodox), measured on the floor from the hips
// feet are about shoulder-width apart (x), and the back foot is one foot-length behind the front foot (z)
export const FEET = {
  R: { x: 0.15, z: 0.17, yaw: -42, heel: 0.55 },  // back (right) foot: toes out about 45 degrees, heel up
  L: { x: -0.15, z: -0.17, yaw: -8, heel: 0 },    // front (left) foot: toes almost straight at the target, heel down
};
const H = 0.65; // hip height in the stance: knees soft
const GUARD = { rw: [0.11, 0.52, -0.1], lw: [-0.13, 0.5, -0.27] };
const PALMS_IN = { rpn: [-0.7, 0.2, 0.75], lpn: [0.7, 0.2, 0.75] };
const stanceBase = { h: H, R: FEET.R, L: FEET.L, twist: -28, lean: 6, hp: -6 };
const guard = { ...stanceBase, ...GUARD, ...PALMS_IN, rfist: 1, lfist: 1 };
const armsLow = { rw: [0.2, -0.1, -0.02], lw: [-0.2, -0.1, -0.02] };
const feetTogether = { R: { x: 0.09, z: 0, yaw: -6 }, L: { x: -0.09, z: 0, yaw: 6 } };
const front = { R: { x: 0.1, z: 0, yaw: -4 }, L: { x: -0.1, z: 0, yaw: 4 } };
const handsFront = { rw: [0.12, 0.42, -0.38], lw: [-0.12, 0.42, -0.38], rpn: [-0.3, 0.9, 0.2], lpn: [0.3, 0.9, 0.2], rpole: [0.3, -1, 0], lpole: [-0.3, -1, 0] };
const mitt = { h: 0.67, R: { x: 0.14, z: 0.14, yaw: -35, heel: 0.4 }, L: { x: -0.14, z: -0.14, yaw: -5 } };

export const POSES = {
  stand: {},
  relaxed: {},
  attention: mk({ h: 0.7, ...feetTogether, ...armsLow }),
  shoulderWidth: mk({ h: 0.7, R: { x: 0.15, z: 0, yaw: -5 }, L: { x: -0.15, z: 0, yaw: 5 }, ...armsLow }),
  stanceStep: mk({ h: 0.67, R: { x: 0.15, z: 0.17, yaw: -5 }, L: { x: -0.15, z: -0.17, yaw: -5 }, ...armsLow }),
  stanceNoHands: mk({ ...stanceBase, ...armsLow }),

  // READY / GUARD: the fighting stance
  ready: mk(guard),
  guardHigh: mk({ ...guard, h: 0.67, lw: [-0.14, 0.54, -0.3] }),
  badStance: mk({ h: 0.7, R: { x: 0.04, z: 0.1, yaw: 0 }, L: { x: -0.04, z: -0.1, yaw: 0 }, rw: [0.2, 0.0, -0.1], lw: [-0.2, -0.05, -0.1], lean: 0, twist: 0, hp: 0 }),

  // JAB (left hand, straight out). Shoulder rotates forward, hand turns palm down, the chin tucks behind the shoulder
  jabOut: mk({ ...guard, twist: -8, lean: 8, hp: -8, lw: [-0.17, 0.4, -0.47], lpn: [0, -1, 0], h: 0.64, lpole: [-0.3, -1, 0] }),
  jabHalf: mk({ ...guard, twist: -18, lw: [-0.15, 0.46, -0.37], lpn: [0.2, -0.7, 0.6] }),
  // CROSS (right hand). Back heel spins, hips and shoulder turn, the rear fist travels straight over the lead one
  crossLoad: mk({ ...guard, twist: -36, lean: 4, h: 0.64 }),
  crossOut: mk({ ...guard, h: 0.64, twist: 14, lean: 12, hp: -10, rw: [0.16, 0.4, -0.47], rpn: [0, -1, 0], rpole: [0.3, -1, 0],
    R: { x: 0.15, z: 0.17, yaw: -12, heel: 1 }, L: { x: -0.15, z: -0.17, yaw: 4 }, lw: [-0.1, 0.5, -0.14] }),
  crossHalf: mk({ ...guard, h: 0.64, twist: -10, rw: [0.14, 0.46, -0.3], rpn: [-0.3, -0.6, 0.6], R: { x: 0.15, z: 0.17, yaw: -28, heel: 0.8 } }),
  // LEAD HOOK: elbow up level with the fist, forearm across, turn on the front foot
  hookLoad: mk({ ...guard, twist: -34, lw: [-0.2, 0.5, -0.2], lpole: [-0.3, -1, 0], h: 0.64 }),
  hookOut: mk({ ...guard, twist: 24, lean: 6, h: 0.64, lw: [-0.03, 0.5, -0.36], lpole: [-1, 0.6, 0], lpn: [0.2, -0.6, 0.5],
    L: { x: -0.15, z: -0.17, yaw: 28, heel: 0.35 } }),
  // UPPERCUT (right): knees dip, then drive up, fist travels up the middle, palm toward the face
  uppercutLoad: mk({ ...guard, h: 0.58, lean: 10, twist: -30, rw: [0.12, 0.22, -0.1], rpole: [0.3, -1, 0.5], rpn: [0, 0.8, 0.5] }),
  uppercutOut: mk({ ...guard, h: 0.67, lean: 2, twist: -6, rw: [0.06, 0.62, -0.3], rpole: [0.3, -1, 0.3], rpn: [-0.1, 0.4, 0.9], R: { x: 0.15, z: 0.17, yaw: -30, heel: 0.9 } }),

  // DEFENCE
  slipRight: mk({ ...guard, tilt: 14, lean: 12, twist: -16, h: 0.62 }),
  slipLeft: mk({ ...guard, tilt: -14, lean: 12, twist: -44, h: 0.62 }),
  bobDown: mk({ ...guard, h: 0.5, lean: 26, twist: -26, hp: 10, rw: [0.1, 0.44, -0.1], lw: [-0.12, 0.44, -0.24] }),
  weaveLeft: mk({ ...guard, h: 0.52, lean: 22, tilt: -10, twist: -34, hp: 8 }),
  weaveRight: mk({ ...guard, h: 0.52, lean: 22, tilt: 14, twist: -14, hp: 8 }),
  parry: mk({ ...guard, lw: [-0.1, 0.5, -0.32], lpn: [0.7, 0, -0.7], lfist: 0, twist: -22 }),
  highGuard: mk({ ...guard, rw: [0.1, 0.6, -0.16], lw: [-0.1, 0.6, -0.2], rpole: [0.3, -1, -0.3], lpole: [-0.3, -1, -0.3], h: 0.62, lean: 12, hp: -12, rpn: [-0.5, 0.2, 0.85], lpn: [0.5, 0.2, 0.85] }),
  blockBody: mk({ ...guard, rw: [0.12, 0.36, -0.14], lw: [-0.14, 0.4, -0.16], rpole: [0.6, -1, 0.5], lpole: [-0.6, -1, 0.5], h: 0.62, lean: 14 }),

  // FOOTWORK: the ankle positions of the base stance moved by one step (the lesson moves the whole body as well)
  stepFwdLead: mk({ ...guard, L: { x: -0.15, z: -0.47, yaw: -8, heel: 0.1 }, h: 0.6 }),
  stepBackRear: mk({ ...guard, R: { x: 0.15, z: 0.47, yaw: -42, heel: 0.8 }, h: 0.6 }),
  stepLeftLead: mk({ ...guard, L: { x: -0.45, z: -0.17, yaw: -8, heel: 0.1 }, h: 0.6 }),
  stepRightRear: mk({ ...guard, R: { x: 0.45, z: 0.17, yaw: -42, heel: 0.7 }, h: 0.6 }),
  pivot90: mk({ ...guard, R: { x: 0.2, z: -0.2, yaw: 40, heel: 0.7 }, L: { x: -0.15, z: -0.17, yaw: 70, heel: 0.3 }, twist: -10, h: 0.64 }),

  // PAD WORK (partner holding mitts): palms face the boxer, elbows in, pads at chin height
  mittsHigh: mk({ ...mitt, twist: 6, lean: 2, rw: [0.12, 0.46, -0.34], lw: [-0.12, 0.46, -0.34], rpole: [0.4, -1, 0.2], lpole: [-0.4, -1, 0.2], rpn: [-0.1, 0.1, -1], lpn: [0.1, 0.1, -1] }),
  mittsSide: mk({ ...mitt, twist: 6, lean: 2, rw: [0.28, 0.46, -0.24], lw: [-0.04, 0.46, -0.34], rpole: [0.6, -1, 0.2], lpole: [-0.4, -1, 0.2], rpn: [-0.9, 0.1, -0.4], lpn: [0.1, 0.1, -1] }),
  mittsLow: mk({ ...mitt, lean: 8, rw: [0.1, 0.28, -0.34], lw: [-0.1, 0.28, -0.34], rpole: [0.4, -1, 0.2], lpole: [-0.4, -1, 0.2], rpn: [0, 0.6, -0.8], lpn: [0, 0.6, -0.8] }),
  holdBag: mk({ h: 0.62, R: { x: 0.16, z: 0.18, yaw: -20, heel: 0.3 }, L: { x: -0.16, z: -0.2, yaw: 5 }, lean: 18,
    rw: [0.22, 0.4, -0.3], lw: [-0.22, 0.4, -0.3], rpole: [0.6, -1, 0], lpole: [-0.6, -1, 0], rpn: [-0.6, 0, -0.8], lpn: [0.6, 0, -0.8] }),

  // FIST lesson: hands out in front
  handsOpenOut: mk({ h: 0.7, ...front, ...handsFront, rfist: 0, lfist: 0 }),
  handsFist: mk({ h: 0.7, ...front, ...handsFront, rfist: 1, lfist: 1 }),
  fistsPunch: mk({ h: 0.7, ...front, rw: [0.12, 0.4, -0.45], lw: [-0.12, 0.4, -0.45], rpn: [-0.1, -1, 0], lpn: [0.1, -1, 0], rpole: [0.3, -1, 0], lpole: [-0.3, -1, 0], rfist: 1, lfist: 1 }),

  // ROPE (skipping): small hop, elbows in, wrists out at hip height
  ropeReady: mk({ h: 0.7, R: { x: 0.09, z: 0, yaw: -4 }, L: { x: -0.09, z: 0, yaw: 4 }, rw: [0.3, 0.14, -0.14], lw: [-0.3, 0.14, -0.14], rpole: [0.4, -1, 0.3], lpole: [-0.4, -1, 0.3], rpn: [-0.5, 0.3, 0.8], lpn: [0.5, 0.3, 0.8], rfist: 1, lfist: 1, rope: 0 }),
  ropeUp: mk({ h: 0.7, lift: 0.1, R: { x: 0.09, z: 0, yaw: -4, heel: 0.9 }, L: { x: -0.09, z: 0, yaw: 4, heel: 0.9 }, rw: [0.3, 0.14, -0.14], lw: [-0.3, 0.14, -0.14], rpole: [0.4, -1, 0.3], lpole: [-0.4, -1, 0.3], rpn: [-0.5, 0.3, 0.8], lpn: [0.5, 0.3, 0.8], rfist: 1, lfist: 1, rope: 180 }),

  // WARM-UP moves
  highKnee: { lean: -2, lift: 0.02, rth: [0.05, -0.15, -0.99], rsh: [0.0, -0.99, 0.05], lth: [-0.05, -0.99, 0.02], lsh: [0, -1, 0.02], ru: [0.3, -0.5, 0.8], rf: [0.05, 0.1, -1], lu: [-0.3, -0.5, -0.8], lf: [-0.05, 0.2, -1] },
  highKneeL: { lean: -2, lift: 0.02, rth: [0.05, -0.99, 0.02], rsh: [0.0, -1, 0.02], lth: [-0.05, -0.15, -0.99], lsh: [0, -0.99, 0.05], ru: [0.3, -0.5, -0.8], rf: [0.05, 0.1, -1], lu: [-0.3, -0.5, 0.8], lf: [-0.05, 0.2, -1] },
  jackOpen: { lift: 0.12, rth: [0.45, -0.89, 0], rsh: [0.1, -1, 0], lth: [-0.45, -0.89, 0], lsh: [-0.1, -1, 0], ru: [0.7, 0.7, 0], rf: [0.5, 0.85, 0], lu: [-0.7, 0.7, 0], lf: [-0.5, 0.85, 0] },
  armsUp: { ru: [0.2, 1, 0], rf: [0.1, 1, 0], lu: [-0.2, 1, 0], lf: [-0.1, 1, 0] },
  armsSide: { ru: [1, 0.05, 0], rf: [1, 0.05, 0], lu: [-1, 0.05, 0], lf: [-1, 0.05, 0] },
  twistStretch: { twist: 40, rth: [0.3, -0.95, 0], rsh: [0.05, -1, 0], lth: [-0.3, -0.95, 0], lsh: [-0.05, -1, 0], ru: [1, 0.05, 0], rf: [1, 0.05, 0.1], lu: [-1, 0.05, 0], lf: [-1, 0.05, 0] },
  quadStretch: { rth: [0.05, -1, 0], rsh: [0, -1, 0], lth: [-0.05, -0.95, 0.1], lsh: [-0.05, 0.2, 0.98], ru: [0.35, -0.8, 0], rf: [0.1, -0.2, -0.9], lu: [-0.3, -0.8, 0.3], lf: [-0.05, -0.1, 0.99] },
  sitReach: { lean: 70, rth: [0.18, -0.97, 0], rsh: [0, -1, 0], lth: [-0.18, -0.97, 0], lsh: [0, -1, 0], ru: [0.15, -0.9, -0.4], rf: [0.05, -1, -0.1], lu: [-0.15, -0.9, -0.4], lf: [-0.05, -1, -0.1] },
  lungeWalk: { lean: 2, rth: [0.08, -0.45, -0.89], rsh: [0, -0.97, 0.25], lth: [-0.05, -0.85, 0.5], lsh: [0, -0.35, 0.94], ru: [0.2, 0.9, 0.0], rf: [0.1, 1, 0], lu: [-0.2, 0.9, 0], lf: [-0.1, 1, 0] },
  squat: mk({ h: 0.42, lean: 30, R: { x: 0.17, z: -0.05, yaw: -12 }, L: { x: -0.17, z: -0.05, yaw: 12 }, rw: [0.12, 0.42, -0.4], lw: [-0.12, 0.42, -0.4] }),
  celebrate: { lift: 0.1, rth: [0.2, -0.95, 0], rsh: [0.05, -1, 0], lth: [-0.2, -0.95, 0], lsh: [-0.05, -1, 0], ru: [0.4, 0.9, 0], rf: [0.2, 1, 0], lu: [-0.4, 0.9, 0], lf: [-0.2, 1, 0] },
  point: { ru: [0.15, -0.9, -0.1], rf: [0.05, -0.8, -0.5], lu: [-0.5, -0.1, -0.85], lf: [-0.3, 0.05, -0.95] },
  hands: { ru: [0.7, -0.6, 0.1], rf: [-0.5, -0.7, -0.3], lu: [-0.7, -0.6, 0.1], lf: [0.5, -0.7, -0.3] },
  bow: { lean: 28, hp: 10 },
  // glove touch: the lead fist reaches out, palm down, the other guards
  gloveTouch: mk({ ...mitt, twist: -14, lw: [-0.14, 0.42, -0.4], lpole: [-0.3, -1, 0], lpn: [0, -1, 0], rw: [0.12, 0.5, -0.1], rfist: 1, lfist: 1 }),
};
