// Named poses for a RIGHT-handed player. Directions are in the body frame: x = right, y = up, z = BACK (player faces -z).
// Poses are built with small inverse-kinematics helpers (pure maths, no THREE): you say where the hands and feet go,
// and the helper works out the limb directions the rig needs.
// lean: + bends forward   twist: + turns the chest to the player's left   tilt: + leans to the player's right
// hp: + looks up   hy: + turns the head to the left   lift: metres off the floor (jumps)   rfy/lfy: foot turn (+ = toes to the left)
// hold: 'bat' | 'ball' | 'none' (what the right hand holds)

const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
const add = (a, b) => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
const mul = (a, s) => [a[0] * s, a[1] * s, a[2] * s];
const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const len = (a) => Math.hypot(a[0], a[1], a[2]);
const norm = (a) => { const l = len(a) || 1; return [a[0] / l, a[1] / l, a[2] / l]; };

// Two-bone IK: shoulder/hip S, target W, bone lengths a and b, `pole` = the direction the middle joint bends towards.
function ik2(S, W, a, b, pole) {
  let d = sub(W, S); let L = len(d);
  const maxL = a + b - 0.004;
  if (L > maxL) { d = mul(d, maxL / L); L = maxL; }
  if (L < 0.08) { d = mul(norm(d), 0.08); L = 0.08; }
  const u = norm(d);
  const x = (L * L + a * a - b * b) / (2 * L);
  const hgt = Math.sqrt(Math.max(0, a * a - x * x));
  let p = sub(pole, mul(u, dot(pole, u)));
  if (len(p) < 1e-4) p = [0, -1, 0];
  p = norm(p);
  const E = add(S, add(mul(u, x), mul(p, hgt)));
  return { up: norm(sub(E, S)), fo: norm(sub(add(S, d), E)) };
}

const SH_R = [0.16, 0.36, 0], SH_L = [-0.16, 0.36, 0];
const HIP_R = [0.075, 0, 0], HIP_L = [-0.075, 0, 0];
const THIGH = 0.33, SHIN = 0.31, UPPER = 0.25, FORE = 0.23;

// Build a pose.
//  h: pelvis height above the floor (0.62 = legs straight, lower = knees bent)
//  R, L: ankle position [x, z, y?] relative to the pelvis (y optional: raise a foot, e.g. -0.45 instead of -h)
//  rw, lw: wrist targets in the torso frame; rp, lp: which way the elbows bend
//  bat: { g: right-hand grip point, ax: bat axis (hand to toe), f: face normal, gap: distance between hands, top: false for a one-handed hold }
export function P(o = {}) {
  const h = o.h ?? 0.62;
  const out = {};
  for (const k of ['gl', 'gp', 'gk', 'lean', 'twist', 'tilt', 'hp', 'hy', 'lift', 'rfy', 'lfy']) if (o[k] !== undefined) out[k] = o[k];
  if (o.hold) out.hold = o.hold;
  const kp = o.kp ?? 0.35; // knees bend forward, and a bit outwards
  const R = o.R || [0.13, 0], L = o.L || [-0.13, 0];
  const A_R = [R[0], R[2] ?? -h, R[1]], A_L = [L[0], L[2] ?? -h, L[1]];
  const lr = ik2(HIP_R, A_R, THIGH, SHIN, [kp * 0.6, 0, -1]);
  const ll = ik2(HIP_L, A_L, THIGH, SHIN, [-kp * 0.6, 0, -1]);
  out.rth = lr.up; out.rsh = lr.fo; out.lth = ll.up; out.lsh = ll.fo;
  let rw = o.rw, lw = o.lw;
  if (o.bat) {
    const b = o.bat;
    rw = b.g;
    const ax = norm(b.ax);
    lw = b.top === false ? o.lw : add(b.g, mul(ax, -(b.gap ?? 0.11)));
    out.rr = ax; out.rn = norm(b.f || [-1, 0, 0]);
    out.hold = 'bat'; out.two = b.top === false ? 0 : b.two ?? 1;
  }
  if (rw) { const r = ik2(SH_R, rw, UPPER, FORE, o.rp || [0.5, -1, 0.35]); out.ru = r.up; out.rf = r.fo; }
  if (lw) { const l = ik2(SH_L, lw, UPPER, FORE, o.lp || [-0.5, -1, 0.35]); out.lu = l.up; out.lf = l.fo; }
  for (const k of ['ru', 'rf', 'lu', 'lf', 'rr', 'rn']) if (o[k]) out[k] = norm(o[k]);
  return out;
}

// ---- common bits. Side-on batting: the pelvis faces the off side, feet along the line to the bowler (right foot = back foot).
const S = { lean: 14, twist: 24, hy: 70, h: 0.57, lfy: 18 };
const feet = (front = 0.2, back = 0.2) => ({ R: [back, 0], L: [-front, 0] });

export const POSES = {
  stand: { hold: 'none' },
  relaxed: P({ lw: [-0.12, -0.2, -0.05], rw: [0.12, -0.2, -0.05], rp: [0.4, -1, 0.2], lp: [-0.4, -1, 0.2] }),

  // ---------------------------------------------------------------- BATTING
  // walking out / standing tall holding the bat down in front
  batCarry: P({ h: 0.62, bat: { g: [0.1, -0.12, -0.12], ax: [0.1, -1, -0.15], f: [-1, 0, 0] } }),
  // grip lesson: bat held up in front of the chest with the blade pointing up, face towards you
  batShow: P({ h: 0.62, lean: 0, gk: 0.2, bat: { g: [0.06, 0.1, -0.3], ax: [0, -0.5, -0.87], f: [-0.7, -0.6, 0.35], gap: 0.12 }, rp: [0.6, -1, 0.2], lp: [-0.6, -1, 0.2] }),
  // the stance: side-on, knees soft, bat resting in front of the back foot, head turned to the bowler
  // grip lesson: the mistake, a gap between the hands
  batGap: P({ h: 0.62, lean: 0, gk: 0.2, bat: { g: [0.06, 0.04, -0.3], ax: [0, -0.5, -0.87], f: [-0.7, -0.6, 0.35], two: 1.75 }, rp: [0.6, -1, 0.2], lp: [-0.6, -1, 0.2] }),
  batLoose: P({ h: 0.62, lean: 0, gl: 1, gk: 0.2, bat: { g: [0.06, 0.1, -0.3], ax: [0, -0.5, -0.87], f: [-0.7, -0.6, 0.35] }, rp: [0.6, -1, 0.2], lp: [-0.6, -1, 0.2] }),
  batStance: P({ ...S, ...feet(), bat: { g: [0.02, 0.0, -0.2], ax: [0.05, -1, -0.3], f: [-1, 0, 0] } }),
  // backlift: hands lift, bat goes back straight towards the stumps, elbows relaxed
  batBacklift: P({ ...S, ...feet(), bat: { g: [0.16, 0.02, -0.24], ax: [0.62, 0.74, -0.1], f: [-0.75, 0.62, 0] }, lp: [-0.4, -0.6, -0.5], rp: [0.8, -0.5, 0.4] }),

  // forward defence: front foot forward, head over the front knee, bat angled down beside the front pad
  defStep: P({ ...S, lean: 20, h: 0.54, R: [0.2, 0.0], L: [-0.4, -0.05], bat: { g: [0.16, 0.02, -0.24], ax: [0.62, 0.74, -0.1], f: [-0.75, 0.62, 0] }, lp: [-0.4, -0.6, -0.5], rp: [0.8, -0.5, 0.4] }),
  defHit: P({ ...S, lean: 24, tilt: -14, twist: 28, h: 0.5, R: [0.4, 0.0], L: [-0.37, -0.05], rfy: 10, hp: 18, bat: { g: [-0.2, -0.04, -0.34], ax: [0.12, -1, -0.05], f: [-1, -0.12, -0.1] }, lp: [-0.6, 0.1, 0.5], rp: [0.6, -0.8, 0.4] }),

  // back-foot defence: step back and across, bat straight in front of the body, high elbow
  backSet: P({ ...S, lean: 8, h: 0.57, R: [0.3, 0.0], L: [-0.12, 0], bat: { g: [0.16, 0.02, -0.24], ax: [0.62, 0.74, -0.1], f: [-0.75, 0.62, 0] }, lp: [-0.4, -0.6, -0.5], rp: [0.8, -0.5, 0.4] }),
  backDefHit: P({ ...S, lean: 10, h: 0.58, R: [0.34, 0.0], L: [-0.06, 0], twist: 30, bat: { g: [-0.05, 0.02, -0.36], ax: [0.0, -1, -0.1], f: [-1, 0, -0.1] }, lp: [-0.6, 0.5, 0.7], rp: [0.7, -0.6, 0.4] }),

  // straight drive: the bat comes down from the top of the backlift, hands lead
  driveBack: P({ ...S, lean: 12, h: 0.57, R: [0.2, 0], L: [-0.22, 0], bat: { g: [0.18, 0.1, -0.24], ax: [0.5, 0.86, 0.0], f: [-0.86, 0.5, 0] }, lp: [-0.4, -0.6, -0.5], rp: [0.8, -0.5, 0.4] }),
  driveHit: P({ ...S, lean: 22, tilt: -12, twist: 24, hy: 62, h: 0.5, R: [0.42, 0.0], L: [-0.34, -0.05], rfy: 20, hp: 12, bat: { g: [-0.2, -0.02, -0.38], ax: [0.05, -1, -0.15], f: [-1, -0.05, -0.1] }, lp: [-0.6, 0.0, 0.5], rp: [0.6, -0.7, 0.4] }),
  // on the way down: hands lead, the bat drops beside the back leg, straight behind the ball
  driveDown: P({ ...S, lean: 20, twist: 16, hy: 66, h: 0.52, R: [0.24, 0.0], L: [-0.45, -0.05], hp: 8, bat: { g: [0.05, 0.0, -0.34], ax: [0.8, -0.58, -0.15], f: [-0.58, -0.8, 0] }, lp: [-0.5, -0.5, 0.3], rp: [0.7, -0.6, 0.4] }),
  // just after the hit: arms long, the bat points at the bowler
  driveThru: P({ ...S, lean: 20, twist: 2, hy: 62, h: 0.52, R: [0.24, 0.0], L: [-0.47, -0.05], hp: 10, bat: { g: [-0.2, 0.08, -0.42], ax: [-0.95, -0.1, -0.2], f: [-0.1, 0.99, 0] }, lp: [-0.5, -0.4, 0.5], rp: [0.6, -0.7, 0.4] }),
  // pull and cut: the bat comes round level with the hands
  pullComing: P({ ...S, lean: 9, twist: 40, hy: 52, h: 0.57, R: [0.32, 0.06], L: [-0.22, -0.05], rfy: 20, lfy: 20, bat: { g: [0.1, 0.14, -0.36], ax: [0.8, 0.25, -0.5], f: [-0.5, 0, -0.85] }, lp: [-0.6, -0.4, 0.4], rp: [0.7, -0.5, 0.4] }),
  cutComing: P({ ...S, lean: 6, twist: 8, hy: 76, h: 0.565, R: [0.34, 0.0], L: [-0.22, 0], bat: { g: [0.18, 0.2, -0.36], ax: [0.75, 0.62, 0.1], f: [-0.4, 0.4, -0.8] }, lp: [-0.6, -0.4, 0.4], rp: [0.7, -0.5, 0.4] }),
  driveFollow: P({ ...S, lean: 10, tilt: -6, twist: 14, hy: 58, h: 0.55, R: [0.36, 0.0], L: [-0.26, -0.05], rfy: 35, bat: { g: [-0.24, 0.3, -0.32], ax: [-0.5, 0.86, 0.1], f: [0.85, 0.5, 0.1] }, lp: [-0.4, 0.4, 0.8], rp: [0.8, -0.2, 0.6] }),

  // pull: rock back and across, bat high; then turn the chest and swing across the line
  pullSet: P({ ...S, lean: 6, twist: 20, h: 0.58, R: [0.34, 0.05], L: [-0.22, 0], bat: { g: [0.2, 0.18, -0.24], ax: [0.45, 0.88, 0.1], f: [-0.88, 0.45, 0] }, lp: [-0.4, -0.6, -0.5], rp: [0.8, -0.5, 0.4] }),
  pullHit: P({ ...S, lean: 12, twist: 62, hy: 40, h: 0.56, R: [0.3, 0.08], L: [-0.22, -0.1], rfy: 40, lfy: 40, bat: { g: [-0.1, 0.14, -0.42], ax: [-0.92, 0.05, -0.38], f: [-0.3, 0, -1] }, lp: [-0.6, -0.3, 0.6], rp: [0.6, -0.5, 0.4] }),
  pullFollow: P({ ...S, lean: 6, twist: 85, hy: 20, h: 0.58, R: [0.28, 0.1], L: [-0.24, -0.1], rfy: 55, lfy: 55, bat: { g: [-0.26, 0.26, -0.28], ax: [-0.75, 0.45, 0.48], f: [0.4, 0.85, 0.1] }, lp: [-0.5, 0.2, 0.7], rp: [0.7, 0.2, 0.4] }),

  // cut: back and across, bat swings down and sideways to a short, wide ball
  cutSet: P({ ...S, lean: 4, twist: 10, h: 0.57, R: [0.34, 0.0], L: [-0.22, 0], bat: { g: [0.2, 0.2, -0.22], ax: [0.35, 0.9, 0.25], f: [-0.9, 0.35, 0] }, lp: [-0.4, -0.6, -0.5], rp: [0.8, -0.5, 0.4] }),
  cutHit: P({ ...S, lean: 12, twist: 6, hy: 76, h: 0.55, R: [0.34, 0.0], L: [-0.22, 0], bat: { g: [0.14, 0.14, -0.4], ax: [0.62, -0.12, -0.78], f: [-0.78, 0.05, -0.62] }, lp: [-0.6, -0.3, 0.6], rp: [0.7, -0.4, 0.4] }),
  cutFollow: P({ ...S, lean: 8, twist: 22, hy: 60, h: 0.56, R: [0.34, 0.0], L: [-0.22, 0], rfy: 15, bat: { g: [-0.16, 0.24, -0.38], ax: [-0.75, 0.5, -0.4], f: [0.2, 0.75, 0.6] }, lp: [-0.5, -0.1, 0.6], rp: [0.7, -0.4, 0.4] }),

  // running between the wickets
  runBatA: P({ h: 0.6, lean: 14, R: [0.1, -0.34, -0.4], L: [-0.1, 0.3], bat: { g: [0.14, -0.2, -0.05], ax: [0, -0.5, -0.85], f: [-1, 0, 0], top: false }, lw: [-0.15, 0.1, 0.2] }),
  runBatB: P({ h: 0.6, lean: 14, R: [0.1, 0.3], L: [-0.1, -0.34, -0.4], bat: { g: [0.14, -0.2, -0.15], ax: [0, -0.5, -0.85], f: [-1, 0, 0], top: false }, lw: [-0.15, 0.0, -0.4] }),
  slideBat: P({ h: 0.36, lean: 30, R: [0.1, 0.5, -0.36], L: [-0.1, -0.5], bat: { g: [0.12, -0.34, -0.36], ax: [0, -0.25, -1], f: [-1, 0, 0], top: false }, lw: [-0.14, -0.3, -0.3] }),
  nonStriker: P({ h: 0.53, lean: 20, hy: 55, R: [0.12, 0.08], L: [-0.12, -0.2], lfy: 10, bat: { g: [0.1, -0.2, -0.2], ax: [0, -1, -0.3], f: [-1, 0, 0], top: false }, lw: [-0.15, -0.22, -0.22] }),
  callYes: P({ h: 0.6, lean: 8, rw: [0.2, 0.05, -0.2], lw: [-0.3, 0.8, -0.1], lp: [-0.7, 0.2, 0.2], hold: 'none' }),
  callStop: P({ h: 0.6, lean: 0, rw: [0.2, 0.05, -0.2], lw: [-0.2, 0.55, -0.45], lp: [-0.7, 0.2, 0.2], hold: 'none' }),

  // ---------------------------------------------------------------- BOWLING
  // the grip: ball held in the fingers, up where everyone can see it
  ballGrip: P({ h: 0.62, lean: 0, rw: [0.1, 0.2, -0.38], lw: [-0.1, 0.05, -0.3], rp: [0.6, -1, 0.2], lp: [-0.6, -1, 0.2], hold: 'ball' }),
  // run-up: ball in both hands in front of the chest, smooth, tall
  runBallA: P({ h: 0.6, lean: 8, R: [0.1, -0.34, -0.4], L: [-0.1, 0.3], rw: [0.1, 0.0, -0.3], lw: [-0.08, 0.0, -0.3], hold: 'ball' }),
  runBallB: P({ h: 0.6, lean: 8, R: [0.1, 0.3], L: [-0.1, -0.34, -0.4], rw: [0.1, 0.0, -0.3], lw: [-0.08, 0.0, -0.3], hold: 'ball' }),
  // the bound / jump before delivery: both feet off the ground, arms high and ready
  bowlBound: P({ h: 0.6, lean: 4, twist: -40, hy: 40, R: [0.14, 0.25, -0.45], L: [-0.14, -0.2, -0.5], rw: [0.2, 0.2, -0.25], lw: [-0.2, 0.62, -0.2], lp: [-0.7, 0.2, 0.3], hold: 'ball' }),
  // loaded side-on: back foot landed pointing across, left arm high at the target, ball hand back and low
  bowlLoad: P({ h: 0.56, lean: 6, twist: -72, hy: 80, R: [0.18, 0.06], L: [-0.2, -0.3], rfy: -80, lfy: -15, rw: [0.3, -0.1, 0.25], lw: [-0.55, 0.62, -0.12], lp: [-0.7, 0.3, 0.2], hold: 'ball' }),
  // delivery: front leg firm, bowling arm straight up beside the ear, left arm pulled in
  bowlDeliver: P({ h: 0.6, lean: 18, twist: -22, hy: 25, hp: 18, R: [0.22, 0.34, -0.5], L: [-0.1, -0.42], lfy: -5, rw: [0.2, 0.88, -0.05], lw: [-0.3, -0.05, -0.3], hold: 'ball' }),
  bowlFollow: P({ h: 0.54, lean: 42, twist: 28, hy: 0, hp: 20, R: [0.1, -0.34], L: [-0.14, 0.28, -0.5], rw: [-0.2, -0.25, -0.38], lw: [-0.46, 0.1, 0.12], hold: 'none' }),
  // front-on action: chest faces the batter at release
  bowlFrontLoad: P({ h: 0.58, lean: 4, twist: -5, hy: 5, R: [0.22, 0.14], L: [-0.14, -0.38], rw: [0.3, 0.2, 0.35], lw: [-0.4, 0.6, -0.3], lp: [-0.7, 0.2, 0.3], hold: 'ball' }),
  // action drill: standing side-on, bowling arm straight up, front arm pointing
  actionDrill: P({ h: 0.58, lean: 4, twist: -62, hy: 75, R: [0.2, 0.0], L: [-0.2, -0.1], rfy: -70, lfy: -15, rw: [0.2, 0.88, 0.0], lw: [-0.6, 0.45, -0.05], hold: 'ball' }),

  // ---------------------------------------------------------------- FIELDING
  fieldReady: P({ h: 0.5, lean: 24, hp: 22, R: [0.22, 0.0], L: [-0.22, 0.0], rw: [0.12, -0.12, -0.3], lw: [-0.12, -0.12, -0.3], rp: [0.7, -1, 0.1], lp: [-0.7, -1, 0.1] }),
  fieldWalk: P({ h: 0.56, lean: 12, hp: 12, R: [0.14, 0.05], L: [-0.14, -0.1], rw: [0.12, -0.15, -0.25], lw: [-0.12, -0.15, -0.25] }),
  pickUp: P({ h: 0.4, lean: 44, hp: 40, R: [0.22, 0.12], L: [-0.18, -0.3], rw: [0.04, -0.3, -0.32], lw: [-0.06, -0.3, -0.32], hold: 'none' }),
  pickUpRise: P({ h: 0.5, lean: 28, hp: 20, R: [0.22, 0.1], L: [-0.2, -0.2], rw: [0.1, -0.05, -0.3], lw: [-0.08, -0.12, -0.3], hold: 'ball' }),
  longBarrier: P({ h: 0.3, lean: 22, hp: 25, R: [0.1, 0.4, -0.3], L: [-0.22, -0.28], rw: [0.04, -0.4, -0.3], lw: [-0.06, -0.4, -0.3] }),
  catchHigh: P({ h: 0.62, lean: -4, hp: 30, rw: [0.07, 0.8, -0.18], lw: [-0.07, 0.8, -0.18], rp: [0.8, 0, 0.2], lp: [-0.8, 0, 0.2] }),
  catchLow: P({ h: 0.54, lean: 18, hp: 15, rw: [0.07, -0.18, -0.34], lw: [-0.07, -0.18, -0.34], rp: [0.7, -1, 0], lp: [-0.7, -1, 0] }),
  catchSoft: P({ h: 0.58, lean: 8, hp: 10, rw: [0.07, 0.1, -0.16], lw: [-0.07, 0.1, -0.16], rp: [0.8, -1, 0], lp: [-0.8, -1, 0], hold: 'ball' }),
  catchLand: P({ h: 0.48, lean: 16, hp: 10, R: [0.16, 0], L: [-0.16, 0], rw: [0.07, 0.08, -0.22], lw: [-0.07, 0.08, -0.22], rp: [0.8, -1, 0], lp: [-0.8, -1, 0] }),
  catchReach: P({ h: 0.56, lean: 14, tilt: 12, hp: 12, rw: [0.55, 0.05, -0.3], lw: [0.4, 0.05, -0.34], rp: [0.4, -1, 0], lp: [0.4, -1, 0] }),
  // throwing: side-on, left arm points at the target, ball hand back
  throwSet: P({ h: 0.56, lean: 6, twist: -62, hy: 75, R: [0.22, 0.05], L: [-0.2, -0.2], rfy: -60, rw: [0.62, 0.3, 0.12], lw: [-0.62, 0.38, -0.05], hold: 'ball' }),
  throwRelease: P({ h: 0.58, lean: 22, twist: 8, hy: 0, hp: 10, R: [0.2, 0.2, -0.5], L: [-0.14, -0.42], rw: [0.3, 0.75, -0.25], lw: [-0.3, 0.0, -0.3], hold: 'ball' }),
  throwFollow: P({ h: 0.56, lean: 40, twist: 38, R: [0.12, -0.3], L: [-0.14, 0.2], rw: [-0.2, -0.2, -0.36], lw: [-0.5, 0.05, 0.1], hold: 'none' }),
  backUp: P({ h: 0.58, lean: 16, hy: 0, R: [0.1, -0.34, -0.4], L: [-0.1, 0.3], rw: [0.14, -0.1, 0.2], lw: [-0.14, 0.08, -0.34], hold: 'none' }),
  // wicketkeeping: deep crouch, gloves low between the knees; take the ball soft; whip the bails off
  keeperStance: P({ h: 0.36, lean: 28, hp: 35, R: [0.2, 0.05], L: [-0.2, 0.05], rw: [0.1, -0.4, -0.3], lw: [-0.1, -0.4, -0.3], rp: [0.8, -1, 0], lp: [-0.8, -1, 0] }),
  keeperTake: P({ h: 0.48, lean: 20, hp: 28, R: [0.2, 0.0], L: [-0.2, 0.0], rw: [0.1, -0.12, -0.42], lw: [-0.1, -0.12, -0.42], rp: [0.8, -1, 0], lp: [-0.8, -1, 0], hold: 'ball' }),
  keeperStump: P({ h: 0.48, lean: 30, hp: 28, R: [0.2, 0.05], L: [-0.2, -0.15], rw: [0.1, -0.35, -0.5], lw: [-0.3, -0.2, -0.3], hold: 'ball' }),
  // parent feeding
  feedSet: P({ h: 0.6, lean: 6, R: [0.12, 0.1], L: [-0.12, -0.15], rw: [0.18, 0.08, -0.42], lw: [-0.18, -0.05, -0.28], hold: 'ball' }),
  feedUnder: P({ h: 0.54, lean: 20, R: [0.12, 0.2], L: [-0.12, -0.3], rw: [0.16, -0.3, -0.42], lw: [-0.28, -0.1, -0.2], hold: 'ball' }),
  feedBack: P({ h: 0.56, lean: 8, R: [0.12, 0.2], L: [-0.12, -0.2], rw: [0.18, -0.2, 0.15], lw: [-0.3, -0.1, -0.2], hold: 'ball' }),

  // ---------------------------------------------------------------- UMPIRE
  umpStand: P({ h: 0.62, rw: [0.1, -0.35, 0.02], lw: [-0.1, -0.35, 0.02], rp: [0.5, -1, 0.3], lp: [-0.5, -1, 0.3] }),
  umpOut: P({ h: 0.62, rw: [0.2, 0.88, -0.02], lw: [-0.1, -0.35, 0.05] }),
  umpFour: P({ h: 0.62, rw: [-0.2, 0.12, -0.42], lw: [-0.1, -0.35, 0.05] }),
  umpFourB: P({ h: 0.62, rw: [0.48, 0.2, -0.42], lw: [-0.1, -0.35, 0.05] }),
  umpSix: P({ h: 0.62, rw: [0.2, 0.88, -0.02], lw: [-0.2, 0.88, -0.02], rp: [0.8, 0, 0.2], lp: [-0.8, 0, 0.2] }),
  umpWide: P({ h: 0.62, rw: [0.64, 0.36, 0], lw: [-0.64, 0.36, 0] }),
  umpNoBall: P({ h: 0.62, rw: [0.64, 0.36, 0], lw: [-0.1, -0.35, 0.05] }),
  umpBye: P({ h: 0.62, rw: [0.2, 0.86, -0.05], lw: [-0.1, -0.35, 0.05], rp: [0.8, 0, 0.2] }),
  umpLegBye: P({ h: 0.62, R: [0.1, 0], L: [-0.12, -0.15, -0.42], lean: 6, rw: [-0.1, -0.2, -0.4], lw: [-0.1, -0.35, 0.05] }),
  umpDead: P({ h: 0.62, rw: [-0.06, -0.2, -0.3], lw: [0.06, -0.2, -0.3], rp: [0.6, -1, 0.5], lp: [-0.6, -1, 0.5] }),

  // ---------------------------------------------------------------- WARM-UP and general
  highKnee: P({ h: 0.6, lean: -2, lift: 0.02, R: [0.1, -0.5, -0.35], L: [-0.1, 0.05], rw: [0.1, -0.1, 0.25], lw: [-0.12, 0.1, -0.35] }),
  highKneeL: P({ h: 0.6, lean: -2, lift: 0.02, R: [0.1, 0.05], L: [-0.1, -0.5, -0.35], rw: [0.12, 0.1, -0.35], lw: [-0.1, -0.1, 0.25] }),
  jackOpen: P({ h: 0.6, lift: 0.12, R: [0.32, 0.0], L: [-0.32, 0.0], rw: [0.4, 0.84, 0], lw: [-0.4, 0.84, 0], rp: [0.8, 0, 0], lp: [-0.8, 0, 0] }),
  armCircle: P({ rw: [0.1, 0.4, -0.4], lw: [-0.4, 0.3, 0.4] }),
  armsUp: P({ rw: [0.1, 0.84, 0], lw: [-0.1, 0.84, 0], rp: [0.8, 0, 0], lp: [-0.8, 0, 0] }),
  armsSide: P({ rw: [0.64, 0.36, 0], lw: [-0.64, 0.36, 0] }),
  lungeWalk: P({ h: 0.42, lean: 2, R: [0.1, 0.5, -0.42], L: [-0.1, -0.5, -0.42], rw: [0.1, 0.84, 0], lw: [-0.1, 0.84, 0], rp: [0.8, 0, 0], lp: [-0.8, 0, 0] }),
  twistStretch: P({ h: 0.6, twist: 45, R: [0.2, 0], L: [-0.2, 0], rw: [0.64, 0.36, 0], lw: [-0.64, 0.36, 0] }),
  quadStretch: P({ R: [0.1, 0.0], L: [-0.1, 0.35, -0.2], rw: [0.4, -0.1, -0.3], lw: [-0.12, -0.35, 0.3], lean: 0 }),
  sitReach: P({ h: 0.6, lean: 70, R: [0.14, 0.0], L: [-0.14, 0.0], rw: [0.1, -0.45, -0.35], lw: [-0.1, -0.45, -0.35] }),
  celebrate: P({ h: 0.6, lift: 0.1, R: [0.15, 0], L: [-0.15, 0], rw: [0.3, 0.84, 0], lw: [-0.3, 0.84, 0], rp: [0.8, 0, 0], lp: [-0.8, 0, 0] }),
  point: P({ rw: [0.1, -0.3, -0.25], lw: [-0.2, 0.2, -0.46], lp: [-0.5, 0, 0] }),
  hands: P({ rw: [0.34, -0.12, -0.12], lw: [-0.34, -0.12, -0.12], rp: [1, 0, 0.3], lp: [-1, 0, 0.3] }),
  ready: P({ h: 0.52, lean: 18, hp: 15, R: [0.2, 0], L: [-0.2, 0], rw: [0.12, -0.15, -0.3], lw: [-0.12, -0.15, -0.3] }),

  // ---------------------------------------------------------------- LEGS AND FEET (clear stepping and body movement)
  kneesBent: P({ h: 0.5, lean: 12, hp: 12, R: [0.14, 0], L: [-0.14, 0], rw: [0.12, -0.12, -0.3], lw: [-0.12, -0.12, -0.3], rp: [0.7, -1, 0.1], lp: [-0.7, -1, 0.1] }),
  splitStep: P({ h: 0.56, lean: 12, hp: 12, R: [0.22, 0], L: [-0.22, 0], rw: [0.12, -0.12, -0.3], lw: [-0.12, -0.12, -0.3], rp: [0.7, -1, 0.1], lp: [-0.7, -1, 0.1] }),
  splitLand: P({ h: 0.5, lean: 14, hp: 12, R: [0.24, 0], L: [-0.24, 0], rw: [0.12, -0.12, -0.3], lw: [-0.12, -0.12, -0.3], rp: [0.7, -1, 0.1], lp: [-0.7, -1, 0.1] }),
  lungeHands: P({ h: 0.42, lean: 6, R: [0.1, 0.5, -0.42], L: [-0.1, -0.5, -0.42], rw: [0.12, 0.0, -0.3], lw: [-0.12, 0.0, -0.3] }),
  stepOut: P({ h: 0.56, lean: 8, R: [0.1, 0.08], L: [-0.1, -0.42], rw: [0.12, -0.12, -0.3], lw: [-0.12, -0.12, -0.3] }),
  crossOver: P({ h: 0.56, lean: 10, hp: 10, R: [-0.12, -0.28], L: [-0.14, 0.2], rw: [0.3, -0.05, -0.2], lw: [-0.3, -0.05, -0.2] }),
  sideWide: P({ h: 0.5, lean: 12, hp: 12, R: [0.44, 0], L: [-0.26, 0], rw: [0.4, -0.1, -0.25], lw: [-0.3, -0.1, -0.25] }),
  sideWideL: P({ h: 0.5, lean: 12, hp: 12, R: [0.26, 0], L: [-0.44, 0], rw: [0.3, -0.1, -0.25], lw: [-0.4, -0.1, -0.25] }), // the same step to the left
  sideClose: P({ h: 0.52, lean: 12, hp: 12, R: [0.21, 0], L: [-0.21, 0], rw: [0.4, -0.1, -0.25], lw: [-0.3, -0.1, -0.25] }),
  squatDeep: P({ h: 0.36, lean: 28, hp: 10, R: [0.18, 0], L: [-0.18, 0], rw: [0.12, 0.1, -0.42], lw: [-0.12, 0.1, -0.42], rp: [0.7, -1, 0.1], lp: [-0.7, -1, 0.1] }),
  oneLegBalance: P({ h: 0.6, R: [0.05, 0], L: [-0.1, 0.0, -0.36], rw: [0.64, 0.36, 0], lw: [-0.64, 0.36, 0] }),
  calfRaise: P({ h: 0.62, lift: 0.07, R: [0.1, 0], L: [-0.1, 0], rw: [0.12, -0.2, -0.05], lw: [-0.12, -0.2, -0.05] }),
  sprintStart: P({ h: 0.5, lean: 34, hp: 20, R: [0.1, 0.3], L: [-0.1, -0.3], rw: [0.1, -0.2, 0.3], lw: [-0.12, 0.1, -0.35] }),
  brakeStep: P({ h: 0.5, lean: 8, hp: 10, R: [0.2, 0.22], L: [-0.2, -0.3], rw: [0.3, -0.1, -0.2], lw: [-0.3, -0.1, -0.2] }),
  hopLand: P({ h: 0.5, lean: 14, hp: 12, R: [0.1, 0], L: [-0.1, 0], rw: [0.3, -0.05, -0.2], lw: [-0.3, -0.05, -0.2] }),
  keeperRise: P({ h: 0.56, lean: 12, hp: 20, R: [0.2, 0.0], L: [-0.2, 0.0], rw: [0.1, -0.05, -0.4], lw: [-0.1, -0.05, -0.4], rp: [0.8, -1, 0], lp: [-0.8, -1, 0] }),
  bowlGather: P({ h: 0.54, lean: 8, hp: 6, twist: -20, R: [0.12, 0.14], L: [-0.12, -0.2], rw: [0.1, 0.0, -0.3], lw: [-0.08, 0.0, -0.3], hold: 'ball' }),
  runBatReady: P({ h: 0.52, lean: 20, hp: 12, R: [0.12, 0.1], L: [-0.12, -0.12], bat: { g: [0.12, -0.2, -0.2], ax: [0, -0.6, -0.8], f: [-1, 0, 0], top: false }, lw: [-0.15, -0.1, -0.3] }),
  throwStride: P({ h: 0.5, lean: 10, twist: -40, hy: 70, R: [0.24, 0.08], L: [-0.1, -0.5], rfy: -60, rw: [0.62, 0.3, 0.12], lw: [-0.62, 0.38, -0.05], hold: 'ball' }),
  // batting foot placements, one at a time (side-on: right = back foot, left = front foot)
  batStanceLow: P({ ...S, lean: 20, h: 0.52, ...feet(), bat: { g: [0.02, 0.0, -0.2], ax: [0.05, -1, -0.3], f: [-1, 0, 0] } }),
  backFirst: P({ ...S, lean: 8, h: 0.56, R: [0.3, 0.0], L: [-0.2, 0], bat: { g: [0.16, 0.02, -0.24], ax: [0.62, 0.74, -0.1], f: [-0.75, 0.62, 0] }, lp: [-0.4, -0.6, -0.5], rp: [0.8, -0.5, 0.4] }),
  driveStep: P({ ...S, lean: 18, h: 0.54, R: [0.22, 0.0], L: [-0.38, -0.05], bat: { g: [0.18, 0.1, -0.24], ax: [0.5, 0.86, 0.0], f: [-0.86, 0.5, 0] }, lp: [-0.4, -0.6, -0.5], rp: [0.8, -0.5, 0.4] }),
};
