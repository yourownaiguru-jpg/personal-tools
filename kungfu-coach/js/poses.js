// Named poses for a RIGHT-handed child. Directions are in the body frame: x = right, y = up, z = BACK (the player faces -z).
// Each pose lists only what differs from BASE_POSE (standing, arms hanging, palms inward).
// lean: + bends forward   twist: + turns the chest to the player's left   tilt: + leans to the player's right   hy: + looks left
// rfy/lfy: foot turn (+ = toes to the left)  rfp/lfp: foot pitch (+ = toes up)  rfr/lfr: foot roll  rfist/lfist: 0 open palm .. 1 fist
// Legs are written with ik(): the ANKLE positions (metres from the pelvis: x right, y up, z back) and the direction the knee points.
// That keeps stances honest: how wide the feet are, how long the step is and how deep the knees bend all come from real numbers.
const LT = 0.33, LS = 0.31, HW = 0.075;
const norm = (v) => { const l = Math.hypot(v[0], v[1], v[2]) || 1; return [v[0] / l, v[1] / l, v[2] / l]; };
const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];

// two-bone leg: returns { th, sh } direction vectors. side +1 right, -1 left. pole = which way the knee points (default forward and a little outward)
export function legIK(side, ankle, pole) {
  const hip = [side * HW, 0, 0];
  let d = sub(ankle, hip);
  let dist = Math.hypot(...d);
  const max = (LT + LS) * 0.999, min = Math.abs(LT - LS) * 1.05;
  if (dist > max) { d = d.map((v) => (v * max) / dist); dist = max; }
  if (dist < min) { d = d.map((v) => (v * min) / dist); dist = min; }
  const dn = d.map((v) => v / dist);
  const x = (LT * LT - LS * LS + dist * dist) / (2 * dist), hgt = Math.sqrt(Math.max(0, LT * LT - x * x));
  const pl = pole || [side * 0.25, 0, -1];
  let pp = pl.map((v, i) => v - dot(pl, dn) * dn[i]);
  if (Math.hypot(...pp) < 1e-4) pp = cross(dn, [1, 0, 0]);
  pp = norm(pp);
  const knee = [hip[0] + dn[0] * x + pp[0] * hgt, hip[1] + dn[1] * x + pp[1] * hgt, hip[2] + dn[2] * x + pp[2] * hgt];
  return { th: norm(sub(knee, hip)), sh: norm(sub([hip[0] + d[0], hip[1] + d[1], hip[2] + d[2]], knee)) };
}
// ik({ r: [x, y, z], l: [x, y, z], rp, lp }) -> { rth, rsh, lth, lsh }
export function ik(o) {
  const out = {};
  if (o.r) { const q = legIK(1, o.r, o.rp); out.rth = q.th; out.rsh = q.sh; }
  if (o.l) { const q = legIK(-1, o.l, o.lp); out.lth = q.th; out.lsh = q.sh; }
  return out;
}
// stand with both feet on the floor: hip height h above the ankles
const feet = (rx, rz, lx, lz, h, o = {}) => ik({ r: [rx, -h, rz], l: [lx, -h, lz], ...o });

// ---- arms
const fistWaistR = { ru: [0.22, -0.8, 0.55], rf: [-0.25, 0.25, -0.93], rn: [0, 1, 0], rfist: 1 };
const fistWaistL = { lu: [-0.22, -0.8, 0.55], lf: [0.25, 0.25, -0.93], ln: [0, 1, 0], lfist: 1 };
const fistWaist = { ...fistWaistR, ...fistWaistL };
const punchR = { ru: [0.1, 0.03, -1], rf: [0.04, 0.02, -1], rn: [0, -1, 0], rfist: 1 };
const punchL = { lu: [-0.1, 0.03, -1], lf: [-0.04, 0.02, -1], ln: [0, -1, 0], lfist: 1 };
// guard: both fists up in front of the chest
const guardR = { ru: [0.3, -0.7, -0.6], rf: [-0.2, 0.75, -0.6], rn: [-0.6, 0, -0.8], rfist: 1 };
const guardL = { lu: [-0.3, -0.7, -0.6], lf: [0.2, 0.75, -0.6], ln: [0.6, 0, -0.8], lfist: 1 };
const palmUpR = { ru: [0.3, -0.75, -0.5], rf: [-0.3, 0.1, -0.95], rn: [0, 1, 0], rfist: 0 };
const palmFwdR = { ru: [0.1, 0.1, -1], rf: [0.0, 0.3, -1], rn: [0, 0.2, -1], rfist: 0, rwb: 76 };   // palm strike: heel of the palm leads
const hookR = { ru: [0.3, -0.2, -0.95], rf: [0.2, -0.3, -0.9], rn: [0, -1, 0], rfist: 0.7, rwb: -68 };
const armsDownFlat = { ru: [0.12, -1, 0.05], rf: [0.08, -1, 0.05], rn: [-1, 0, 0], rfist: 0.1, lu: [-0.12, -1, 0.05], lf: [-0.08, -1, 0.05], ln: [1, 0, 0], lfist: 0.1 };
const armsOut = { ru: [1, 0.05, 0], rf: [1, 0.05, 0], rn: [0, -1, 0], lu: [-1, 0.05, 0], lf: [-1, 0.05, 0], ln: [0, -1, 0] };
const armsUp = { ru: [0.2, 1, 0], rf: [0.1, 1, 0], rn: [-1, 0, 0], lu: [-0.2, 1, 0], lf: [-0.1, 1, 0], ln: [1, 0, 0] };
const toePoint = {}; // placeholder so kicks read clearly below

export const POSES = {
  stand: { ...armsDownFlat, ...feet(0.075, 0, -0.075, 0, 0.62) },

  // ---- salute (bao quan li): feet together, left palm covers the right fist at the chest
  salute: {
    ...feet(0.07, 0, -0.07, 0, 0.62), lean: 3, hp: -4,
    ru: [0.2, -0.45, -0.85], rf: [-0.85, 0.2, -0.45], rn: [0, 0, -1], rfist: 1,
    lu: [-0.35, -0.5, -0.8], lf: [0.9, 0.25, -0.45], ln: [0, 0, -1], lfist: 0,
  },
  attention: { ...armsDownFlat, ...feet(0.075, 0, -0.075, 0, 0.62), ...fistWaist, lean: 0 },   // "ready" at attention, fists at the waist
  // bow with the salute (lean forward)
  saluteBow: { ...armsDownFlat, ...feet(0.07, 0, -0.07, 0, 0.62), lean: 22, hp: -8,
    ru: [0.2, -0.45, -0.85], rf: [-0.85, 0.2, -0.45], rn: [0, 0, -1], rfist: 1, lu: [-0.35, -0.5, -0.8], lf: [0.9, 0.25, -0.45], ln: [0, 0, -1], lfist: 0 },
  readyHands: { ...feet(0.075, 0, -0.075, 0, 0.62), ...guardR, ...guardL, lean: 3 },

  // ---- STANCES. Ankles: x = across, y = down, z = back. Horse stance: feet about two shoulder-widths apart, toes forward, knees over the toes.
  horseHigh: { ...fistWaist, ...ik({ r: [0.34, -0.5, 0], l: [-0.34, -0.5, 0], rp: [0.5, 0, -1], lp: [-0.5, 0, -1] }) },
  horse: { ...fistWaist, ...ik({ r: [0.38, -0.4, 0], l: [-0.38, -0.4, 0], rp: [0.6, 0, -1], lp: [-0.6, 0, -1] }) },
  horseDeep: { ...fistWaist, ...ik({ r: [0.4, -0.34, 0], l: [-0.4, -0.34, 0], rp: [0.7, 0, -1], lp: [-0.7, 0, -1] }) },
  // horse stance with the arms out to the sides (checking the thighs)
  horseArms: { ...armsOut, ...ik({ r: [0.38, -0.4, 0], l: [-0.38, -0.4, 0], rp: [0.6, 0, -1], lp: [-0.6, 0, -1] }) },
  horsePunchR: { ...fistWaistL, ...punchR, twist: -8, ...ik({ r: [0.38, -0.4, 0], l: [-0.38, -0.4, 0], rp: [0.6, 0, -1], lp: [-0.6, 0, -1] }) },
  horsePunchL: { ...fistWaistR, ...punchL, twist: 8, ...ik({ r: [0.38, -0.4, 0], l: [-0.38, -0.4, 0], rp: [0.6, 0, -1], lp: [-0.6, 0, -1] }) },

  // bow stance (gong bu), LEFT foot forward: front knee over the ankle (about 90 degrees), back leg straight, back foot turned in 45 degrees, hips square.
  bowL: { ...fistWaist, lfy: 0, rfy: 40, ...ik({ r: [0.15, -0.44, 0.43], l: [-0.13, -0.44, -0.3], rp: [0.2, 0, -1], lp: [-0.1, 0, -1] }) },
  bowLpunch: { ...fistWaistL, ...punchR, twist: -14, lfy: 0, rfy: 40, ...ik({ r: [0.15, -0.44, 0.43], l: [-0.13, -0.44, -0.3], rp: [0.2, 0, -1], lp: [-0.1, 0, -1] }) },
  bowR: { ...fistWaist, rfy: 0, lfy: -40, ...ik({ l: [-0.15, -0.44, 0.43], r: [0.13, -0.44, -0.3], lp: [-0.2, 0, -1], rp: [0.1, 0, -1] }) },
  bowRpunch: { ...fistWaistR, ...punchL, twist: 14, rfy: 0, lfy: -40, ...ik({ l: [-0.15, -0.44, 0.43], r: [0.13, -0.44, -0.3], lp: [-0.2, 0, -1], rp: [0.1, 0, -1] }) },
  bowLlow: { ...fistWaist, lfy: 0, rfy: 40, ...ik({ r: [0.15, -0.38, 0.5], l: [-0.13, -0.38, -0.33], rp: [0.2, 0, -1], lp: [-0.1, 0, -1] }) },

  // empty stance (xu bu), LEFT foot forward: weight on the back (right) leg, which is bent; the front foot rests lightly on the ball or heel.
  emptyL: { ...guardR, ...guardL, rfy: 40, lfp: 18,
    ...ik({ r: [0.12, -0.42, 0.1], l: [-0.07, -0.42 + 0.06, -0.37], rp: [0.45, 0, -1], lp: [-0.1, 0.1, -1] }), lean: 2 },
  // drop stance (pu bu), LEFT leg stretched out straight to the side-front, right knee deeply bent, both feet flat
  dropL: { ...fistWaistR, ...{ lu: [-0.8, -0.3, -0.5], lf: [-0.7, -0.4, -0.6], ln: [0, -1, 0], lfist: 0 }, lean: 6,
    ...ik({ r: [0.1, -0.24, 0.05], l: [-0.62, -0.24, 0.0], rp: [0.9, 0, -1], lp: [0, 0, -1] }), rfy: 20, lfy: 0, lfr: 0 },
  // cross / twisted stance (xie bu): the back leg crosses behind, sitting low
  crossL: { ...guardR, ...guardL, rfy: 20, lfy: 10,
    ...ik({ r: [-0.01, -0.3, 0.17], l: [-0.2, -0.3, -0.25], rp: [0, 0, -1], lp: [-0.5, 0, -1] }), twist: 10 },

  // ---- HAND SHAPES (shown in a plain stand so the hand is easy to see)
  fistShow: { ...armsDownFlat, ...feet(0.075, 0, -0.075, 0, 0.62), ...{ ru: [0.35, -0.5, -0.8], rf: [-0.3, 0.55, -0.8], rn: [-0.6, 0.3, -0.75], rfist: 1 } },
  palmShow: { ...armsDownFlat, ...feet(0.075, 0, -0.075, 0, 0.62), ...{ ru: [0.35, -0.5, -0.8], rf: [-0.3, 0.55, -0.8], rn: [-0.6, 0.3, -0.75], rfist: 0 } },
  hookShow: { ...armsDownFlat, ...feet(0.075, 0, -0.075, 0, 0.62), ...{ ru: [0.35, -0.5, -0.8], rf: [-0.1, -0.2, -0.95], rn: [0, -1, 0], rfist: 0.75, rwb: -68 } },

  // ---- STRIKES from a stand-in-place horse stance (arms only differ)
  chamberFists: { ...fistWaist, ...ik({ r: [0.38, -0.4, 0], l: [-0.38, -0.4, 0], rp: [0.6, 0, -1], lp: [-0.6, 0, -1] }) },
  palmStrikeR: { ...fistWaistL, ...palmFwdR, twist: -8, ...ik({ r: [0.38, -0.4, 0], l: [-0.38, -0.4, 0], rp: [0.6, 0, -1], lp: [-0.6, 0, -1] }) },
  hookRhorse: { ...fistWaistL, ...hookR, twist: -5, ...ik({ r: [0.38, -0.4, 0], l: [-0.38, -0.4, 0], rp: [0.6, 0, -1], lp: [-0.6, 0, -1] }) },
  // blocks: rising block (forearm up above the forehead), low block (forearm sweeps down across the front), outer block
  blockHighR: { ...fistWaistL, ru: [0.45, 0.3, -0.85], rf: [-0.35, 0.8, -0.5], rn: [0, -0.4, -0.9], rfist: 1, ...ik({ r: [0.38, -0.4, 0], l: [-0.38, -0.4, 0], rp: [0.6, 0, -1], lp: [-0.6, 0, -1] }) },
  blockLowR: { ...fistWaistL, ru: [0.1, -0.8, -0.6], rf: [0.35, -0.7, -0.6], rn: [-0.2, -0.3, -0.9], rfist: 1, lean: 4, ...ik({ r: [0.38, -0.4, 0], l: [-0.38, -0.4, 0], rp: [0.6, 0, -1], lp: [-0.6, 0, -1] }) },
  blockSideR: { ...fistWaistL, ru: [0.5, -0.3, -0.8], rf: [-0.3, 0.85, -0.45], rn: [0, 0, -1], rfist: 1, ...ik({ r: [0.38, -0.4, 0], l: [-0.38, -0.4, 0], rp: [0.6, 0, -1], lp: [-0.6, 0, -1] }) },

  // ---- KICKS (right leg kicks; left leg is the standing leg; the standing foot stays flat and does not move)
  // front kick (zheng ti tui) for kids: knee up, then the straight leg to hip height, toes pulled up; fists at the waist
  frontChamber: { ...fistWaist, lean: 0, ...ik({ r: [0.075, -0.3, -0.22], l: [-0.075, -0.62, 0], rp: [0, 0.4, -1] }), rfp: 20 },
  frontKick: { ...guardR, ...guardL, lean: -4, ...ik({ r: [0.075, -0.12, -0.58], l: [-0.075, -0.62, 0.02], rp: [0, 0.3, -1] }), rfp: 55 },
  // heel thrust (deng tui): knee up, then foot pushes out flat with the heel, toes up
  dengKick: { ...guardR, ...guardL, lean: -6, ...ik({ r: [0.09, -0.18, -0.58], l: [-0.075, -0.62, 0.0], rp: [0.1, 0.4, -1] }), rfp: 80 },
  // side kick (the child stands side-on: hips turned, kicking leg goes out to the side, sole faces the target)
  sideChamber: { ...guardR, ...guardL, lean: 0, ...ik({ r: [0.18, -0.28, -0.2], l: [-0.075, -0.62, 0], rp: [0.4, 0.3, -1] }), rfp: 10 },
  sideKick: { ...guardR, ...guardL, lean: 0, tilt: -14, ...ik({ r: [0.58, -0.2, -0.0], l: [-0.075, -0.62, 0], rp: [0.1, 0.9, -0.6] }), rfp: 0, rfr: 85 },
  // low roundhouse-style swing (hedged: bian lan style low sweep to the thigh target)
  swingChamber: { ...guardR, ...guardL, twist: -15, ...ik({ r: [0.2, -0.3, 0.1], l: [-0.075, -0.62, 0], rp: [0.8, 0.2, -0.6] }) },
  swingKick: { ...guardR, ...guardL, twist: 12, lean: 4, ...ik({ r: [0.12, -0.28, -0.52], l: [-0.075, -0.62, 0], rp: [0.4, 0.7, -0.6] }), rfp: -10 },
  // standing on one leg: knee lifted (balance)
  kneeUp: { ...fistWaist, ...ik({ r: [0.08, -0.3, -0.25], l: [-0.075, -0.62, 0], rp: [0, 0.3, -1] }), rfp: -15 },
  // balance pose "crane" (du li): one leg bent, knee up, hands guarding (and a hook hand at the side)
  crane: { ...ik({ r: [0.08, -0.22, -0.16], l: [-0.075, -0.62, 0], rp: [0.1, 0.3, -1] }), rfp: -25,
    ru: [0.2, -0.2, -0.95], rf: [-0.3, 0.8, -0.5], rn: [0, 0, -1], rfist: 0, lu: [-0.7, -0.7, 0.1], lf: [-0.4, -0.5, -0.7], ln: [0, -1, 0], lfist: 0.8, lwb: -60 },

  // ---- JUMPS (small, safe: both feet, no flips)
  jumpUp: { ...armsUp, lean: -2, ...ik({ r: [0.1, -0.5, 0.06], l: [-0.1, -0.5, 0.06], rp: [0.2, 0, -1], lp: [-0.2, 0, -1] }), rfp: -20, lfp: -20 },
  landSoft: { ...fistWaist, lean: 12, ...ik({ r: [0.2, -0.4, 0], l: [-0.2, -0.4, 0], rp: [0.3, 0, -1], lp: [-0.3, 0, -1] }) },
  crouchLoad: { ru: [0.25, -0.5, 0.7], rf: [0.1, -0.3, 0.9], rn: [-1, 0, 0], lu: [-0.25, -0.5, 0.7], lf: [-0.1, -0.3, 0.9], ln: [1, 0, 0], lean: 18, ...ik({ r: [0.15, -0.36, 0.0], l: [-0.15, -0.36, 0.0], rp: [0.2, 0, -1], lp: [-0.2, 0, -1] }) },

  // ---- WARM-UP and STRETCH
  relaxed: { ...armsDownFlat, ...feet(0.075, 0, -0.075, 0, 0.62) },
  armCircle: { ru: [0.2, 0.15, -1], rf: [0.2, 0.15, -1], rn: [0, -1, 0], lu: [-1, 0.1, 0], lf: [-1, 0.1, 0], ln: [0, -1, 0], ...feet(0.15, 0, -0.15, 0, 0.6) },
  armsUp: { ...armsUp, ...feet(0.1, 0, -0.1, 0, 0.62) },
  armsSide: { ...armsOut, ...feet(0.12, 0, -0.12, 0, 0.62) },
  jackOpen: { ...armsUp, lift: 0.1, ...ik({ r: [0.34, -0.52, 0], l: [-0.34, -0.52, 0], rp: [0.4, 0, -1], lp: [-0.4, 0, -1] }) },
  highKnee: { ...fistWaist, ru: [0.3, -0.5, 0.8], rf: [0.05, 0.1, -1], lu: [-0.3, -0.5, -0.8], lf: [-0.05, 0.2, -1], lift: 0.02, ...ik({ r: [0.09, -0.28, -0.3], l: [-0.075, -0.62, 0], rp: [0, 0.3, -1] }) },
  highKneeL: { ...fistWaist, ru: [0.3, -0.5, -0.8], rf: [0.05, 0.1, -1], lu: [-0.3, -0.5, 0.8], lf: [-0.05, 0.2, -1], lift: 0.02, ...ik({ l: [-0.09, -0.28, -0.3], r: [0.075, -0.62, 0], lp: [0, 0.3, -1] }) },
  twistStretch: { ...armsOut, twist: 40, ...feet(0.2, 0, -0.2, 0, 0.6) },
  sideBend: { ru: [0.3, 1, 0], rf: [0.1, 1, 0], rn: [-1, 0, 0], lu: [-0.9, -0.3, 0], lf: [-0.4, -0.9, 0], ln: [1, 0, 0], tilt: -22, ...feet(0.18, 0, -0.18, 0, 0.6) },
  toeTouch: { lean: 70, ru: [0.1, -1, -0.15], rf: [0.05, -1, -0.1], lu: [-0.1, -1, -0.15], lf: [-0.05, -1, -0.1], rn: [0, 0, -1], ln: [0, 0, -1], ...feet(0.12, 0, -0.12, 0, 0.6, { rp: [0.1, 0.4, -1], lp: [-0.1, 0.4, -1] }) },
  lungeStretch: { ...fistWaist, lean: 2, lfy: 0, ...ik({ r: [0.12, -0.5, 0.5], l: [-0.1, -0.5, -0.4], rp: [0.1, 0, -1], lp: [-0.1, 0, -1] }) },
  quadStretch: { ru: [0.35, -0.8, 0], rf: [0.1, -0.2, -0.9], rn: [0, 1, 0], lu: [-0.3, -0.8, 0.3], lf: [-0.05, -0.1, 0.99], ln: [0, 0, -1], ...ik({ r: [0.075, -0.62, 0], l: [-0.075, -0.2, 0.42], lp: [0, 0.2, -1] }), lfp: 50 },
  breath: { ...armsDownFlat, lean: 0, ...feet(0.15, 0, -0.15, 0, 0.6) },
  breathIn: { ru: [0.65, 0.5, -0.5], rf: [0.7, 0.7, 0], rn: [0, -1, 0], lu: [-0.65, 0.5, -0.5], lf: [-0.7, 0.7, 0], ln: [0, -1, 0], hp: 8, ...feet(0.15, 0, -0.15, 0, 0.6) },
  breathOut: { ru: [0.2, -0.4, -0.9], rf: [-0.3, -0.7, -0.6], rn: [0, -1, 0], lu: [-0.2, -0.4, -0.9], lf: [0.3, -0.7, -0.6], ln: [0, -1, 0], lean: 4, ...feet(0.15, 0, -0.15, 0, 0.6) },
  sitReach: { lean: 70, ru: [0.15, -0.9, -0.4], rf: [0.05, -1, -0.1], rn: [0, 0, -1], lu: [-0.15, -0.9, -0.4], lf: [-0.05, -1, -0.1], ln: [0, 0, -1], ...ik({ r: [0.12, 0.0, -0.64], l: [-0.12, 0.0, -0.64] }) },

  // ---- PARTNER (parent) poses holding gear. n = the way the striking face points (toward the child, so -z for a parent facing them)
  holdMitt: { lean: 4, ru: [0.55, -0.4, -0.75], rf: [-0.3, 0.6, -0.75], rn: [0, 0.1, -1], rfist: 0.6, lu: [-0.5, -0.8, -0.2], lf: [-0.1, -0.9, -0.3], ln: [1, 0, 0], lfist: 0.2, ...feet(0.16, 0, -0.16, 0, 0.58, { rp: [0.2, 0, -1], lp: [-0.2, 0, -1] }) },
  holdPads: { lean: 4, ru: [0.5, -0.55, -0.7], rf: [-0.35, 0.6, -0.72], rn: [0.2, 0, -1], rfist: 0.6, lu: [-0.5, -0.55, -0.7], lf: [0.35, 0.6, -0.72], ln: [-0.2, 0, -1], lfist: 0.6, ...ik({ r: [0.15, -0.54, 0.12], l: [-0.15, -0.54, -0.12], rp: [0.2, 0, -1], lp: [-0.2, 0, -1] }) },
  holdPadsLow: { lean: 6, ru: [0.45, -0.7, -0.5], rf: [-0.2, 0.2, -0.95], rn: [0, 0.6, -0.8], rfist: 0.6, lu: [-0.45, -0.7, -0.5], lf: [0.2, 0.2, -0.95], ln: [0, 0.6, -0.8], lfist: 0.6, ...ik({ r: [0.15, -0.54, 0.12], l: [-0.15, -0.54, -0.12], rp: [0.2, 0, -1], lp: [-0.2, 0, -1] }) },
  holdShield: { lean: 4, ru: [0.35, -0.7, -0.6], rf: [-0.5, 0.2, -0.85], rn: [0, 0, -1], rfist: 0.6, lu: [-0.35, -0.7, -0.6], lf: [0.5, 0.2, -0.85], ln: [0, 0, -1], lfist: 0.6, ...ik({ r: [0.16, -0.54, 0.14], l: [-0.16, -0.54, -0.14], rp: [0.2, 0, -1], lp: [-0.2, 0, -1] }) },
  holdShieldHigh: { lean: 4, ru: [0.35, -0.6, -0.7], rf: [-0.5, 0.45, -0.75], rn: [0, 0.25, -1], rfist: 0.6, lu: [-0.35, -0.6, -0.7], lf: [0.5, 0.45, -0.75], ln: [0, 0.25, -1], lfist: 0.6, ...ik({ r: [0.16, -0.54, 0.14], l: [-0.16, -0.54, -0.14], rp: [0.2, 0, -1], lp: [-0.2, 0, -1] }) },
  point: { ru: [0.15, -0.9, -0.1], rf: [0.05, -0.8, -0.5], rn: [0, -1, 0], lu: [-0.5, -0.1, -0.85], lf: [-0.3, 0.05, -0.95], ln: [0, -1, 0], lfist: 0.5, ...feet(0.075, 0, -0.075, 0, 0.62) },
  celebrate: { ...armsUp, lift: 0.1, ...ik({ r: [0.12, -0.55, 0.05], l: [-0.12, -0.55, 0.05] }) },
  hands: { ru: [0.7, -0.6, 0.1], rf: [-0.5, -0.7, -0.3], rn: [0, 0, -1], lu: [-0.7, -0.6, 0.1], lf: [0.5, -0.7, -0.3], ln: [0, 0, -1], ...feet(0.1, 0, -0.1, 0, 0.62) },
};
void toePoint;

// Plant a foot: returns the actor state { x, z, face, pose } that puts the chosen foot's ankle exactly on (x, z).
// spec is a pose name or [name, overrides] (overrides may hold ik). foot is 'R' or 'L'. Pure maths, so lessons can be checked in node.
export function rawPose(spec) {
  const name = Array.isArray(spec) ? spec[0] : spec;
  const o = { ...(Array.isArray(spec) ? spec[1] || {} : {}) };
  if (o.ik) { Object.assign(o, ik(o.ik)); delete o.ik; }
  return { ...POSES[name], ...o };
}
export function plant(spec, foot, x, z, face = 0) {
  const p = { ...POSES.stand, ...rawPose(spec) };
  const t = foot === 'R' ? [1, p.rth, p.rsh] : [-1, p.lth, p.lsh];
  const ax = t[0] * HW + t[1][0] * LT + t[2][0] * LS, az = t[1][2] * LT + t[2][2] * LS;
  const c = Math.cos(face * Math.PI / 180), s = Math.sin(face * Math.PI / 180);
  const ox = ax * c + az * s, oz = -ax * s + az * c;
  return { x: +(x - ox).toFixed(3), z: +(z - oz).toFixed(3), face, pose: spec };
}
