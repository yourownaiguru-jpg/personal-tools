// Named poses for a RIGHT-handed player (a left-handed child mirrors them). Body frame: x = right, y = up, z = BACK (player faces -z).
// A pose only lists what differs from BASE_POSE (standing, arms hanging).
//   lean: + bends forward   twist: + turns the chest to the player's left   tilt: + leans to the player's right
//   hp: + looks up   lift: metres off the floor (jumps)   rfy/lfy: foot turn (+ = toes to the left)
// Limbs can be written in two ways:
//   directions:  ru/rf (right upper arm / forearm), lu/lf, rth/rsh (right thigh / shin), lth/lsh
//   targets:     rH / lH = hand centre in the torso frame, with rE / lE = a hint for where the elbow points
//                rA / lA = ankle position relative to the hips, with rK / lK = a hint for where the knee points
// Targets are solved into directions below (two-bone IK), so holding a ball in the right place is easy.
// Ball hold modes (see viewer.js): 'two' = ball between both hands, 'r' / 'l' = ball resting on that palm,
// 'rt' / 'lt' = hand on top of the ball (dribbling).

// Arm and leg lengths: keep in step with LEN in rig.js (hand = wrist + 0.02).
const UP_ARM = 0.27, FORE = 0.27, THIGH = 0.33, SHIN = 0.31, SHOULDER = [0.16, 0.36, 0], HIP = 0.075, SOLE = 0.06;

const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
const add = (a, b) => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
const mul = (a, k) => [a[0] * k, a[1] * k, a[2] * k];
const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const len = (a) => Math.hypot(a[0], a[1], a[2]);
const norm = (a) => { const l = len(a) || 1; return [a[0] / l, a[1] / l, a[2] / l]; };

function twoBone(S, H, L1, L2, hint) {
  let v = sub(H, S), d = len(v);
  const reach = (L1 + L2) * 0.995;
  if (d > reach) { v = mul(v, reach / d); d = reach; }
  d = Math.max(d, 0.06);
  const u = norm(v);
  const a = (L1 * L1 - L2 * L2 + d * d) / (2 * d);
  const hgt = Math.sqrt(Math.max(0, L1 * L1 - a * a));
  let hn = sub(hint, mul(u, dot(hint, u)));
  if (len(hn) < 1e-4) hn = [0, 0, 1];
  hn = norm(hn);
  const E = add(add(S, mul(u, a)), mul(hn, hgt));
  return { E, H: add(S, v) };
}

function bake(p) {
  const o = { ...p };
  for (const side of ['r', 'l']) {
    const sgn = side === 'r' ? 1 : -1;
    if (p[side + 'H']) {
      const S = [sgn * SHOULDER[0], SHOULDER[1], 0];
      const hint = p[side + 'E'] || [sgn * 0.6, -1, 0.4];
      const { E, H } = twoBone(S, p[side + 'H'], UP_ARM, FORE, hint);
      o[side + 'u'] = norm(sub(E, S)); o[side + 'f'] = norm(sub(H, E));
    }
    if (p[side + 'A']) {
      const S = [sgn * HIP, 0, 0];
      const hint = p[side + 'K'] || [sgn * 0.25, 0.1, -1];
      const { E, H } = twoBone(S, p[side + 'A'], THIGH, SHIN, hint);
      o[side + 'th'] = norm(sub(E, S)); o[side + 'sh'] = norm(sub(H, E));
    }
    delete o[side + 'H']; delete o[side + 'E']; delete o[side + 'A']; delete o[side + 'K'];
  }
  return o;
}

// legs: both feet planted. hh = hip height above the floor; r / l = [x, z] of each foot relative to the hips (z < 0 is forward).
const stance = (hh, r, l, kr, kl) => ({ rA: [r[0], SOLE - hh, r[1]], lA: [l[0], SOLE - hh, l[1]], rK: kr, lK: kl });
// one ankle given in full (for raised feet): [x, y, z]
const arms = (rH, lH, rE, lE) => ({ rH, lH, rE, lE });

const OUT_R = [1, -0.3, 0.2], OUT_L = [-1, -0.3, 0.2];
const ballTwo = (x, y, z, rE = [0.8, -0.8, 0.4], lE = [-0.8, -0.8, 0.4]) => arms([x + 0.125, y, z], [x - 0.125, y, z], rE, lE);
// both hands on the ball from opposite sides along direction u (unit, body frame): the shooting hand on +u, the guide hand
// on -u. The viewer puts a 'two' ball midway between the hands, so the ball centre is c.
const ballGrip = (c, u, rE, lE) => { const k = 0.135 / Math.hypot(...u); return arms(add(c, mul(u, k)), sub(c, mul(u, k)), rE, lE); };
const FLAT = { rth: [0.05, -1, 0], rsh: [0, -1, 0.02], lth: [-0.05, -1, 0], lsh: [0, -1, 0.02] };

const RAW = {
  stand: {},
  // athletic stance without the ball: knees bent, weight on the balls of the feet, hands ready
  ready: { lean: 14, hp: 10, ...stance(0.56, [0.26, -0.04], [-0.26, 0.04]), rH: [0.3, 0.15, -0.42], rE: [1, -0.5, 0.4], lH: [-0.3, 0.15, -0.42], lE: [-1, -0.5, 0.4] },
  relaxed: { ru: [0.12, -1, 0.05], rf: [0.05, -0.85, -0.5], lu: [-0.12, -1, 0.05], lf: [-0.05, -0.85, -0.5] },

  // ---------------------------------------------------------------- ball handling
  // triple threat: ball on the shooting-side hip, knees bent, one foot a little ahead, head up
  // the grip is not a mirror image: the shooting hand sits behind and on top of the ball (ready to shoot), the guide hand
  // in front and to the side (to protect it), with the ball out by the shooting-side hip
  tripleThreat: { lean: 12, hp: 8, ...stance(0.58, [0.16, -0.17], [-0.2, 0.02]), ...ballGrip([0.17, 0.1, -0.2], [0.55, 0.4, 0.73], [0.6, -0.6, 0.8], [-0.9, -0.6, 0.1]) },
  // ball in two hands in front of the chest, elbows in (the ready-to-pass position)
  chestSet: { lean: 8, hp: 5, ...stance(0.6, [0.17, -0.16], [-0.2, 0.02]), ...ballTwo(0, 0.24, -0.27) },
  // ball held up by the chin / head high (rebound grab, protect)
  ballHigh: { lean: 4, hp: 4, ...stance(0.58, [0.24, -0.04], [-0.24, 0.04]), ...ballTwo(0, 0.52, -0.2, OUT_R, OUT_L) },
  // ball held up over the head, arms bent, ready to pass or shoot
  ballOver: { lean: -4, hp: 12, ...stance(0.62, [0.2, -0.08], [-0.2, 0.06]), ...ballTwo(0, 0.78, -0.06, [0.6, 0.3, 0.6], [-0.6, 0.3, 0.6]) },
  // the ball is protected low, body turned sideways, free arm out as a guard
  protect: {
    lean: 18, twist: -22, hp: 5, ...stance(0.52, [0.3, -0.06], [-0.3, 0.1]),
    rH: [0.22, 0.02, -0.34], rE: [0.5, -1, 0.3], lH: [-0.45, 0.35, -0.38], lE: [-0.6, 0.2, 0.4],
  },

  // DRIBBLING. The "Low" twin is the hand pushing the ball down; viewer.js moves between them in time with the ball.
  dribbleR: { lean: 16, hp: 8, ...stance(0.58, [0.2, 0.06], [-0.2, -0.14]), rH: [0.26, 0.1, -0.42], rE: [0.9, -0.5, 0.5], lH: [-0.4, 0.3, -0.36], lE: [-0.8, 0.1, 0.5] },
  dribbleRLow: { lean: 16, hp: 8, ...stance(0.58, [0.2, 0.06], [-0.2, -0.14]), rH: [0.26, -0.2, -0.46], rE: [0.9, -0.5, 0.5], lH: [-0.4, 0.3, -0.36], lE: [-0.8, 0.1, 0.5] },
  dribbleL: { lean: 16, hp: 8, ...stance(0.58, [0.2, -0.14], [-0.2, 0.06]), lH: [-0.26, 0.1, -0.42], lE: [-0.9, -0.5, 0.5], rH: [0.4, 0.3, -0.36], rE: [0.8, 0.1, 0.5] },
  dribbleLLow: { lean: 16, hp: 8, ...stance(0.58, [0.2, -0.14], [-0.2, 0.06]), lH: [-0.26, -0.2, -0.46], lE: [-0.9, -0.5, 0.5], rH: [0.4, 0.3, -0.36], rE: [0.8, 0.1, 0.5] },
  // low, hard dribble: crouched, body between the ball and the defender
  dribbleProtect: { lean: 24, twist: -25, hp: 10, ...stance(0.5, [0.32, 0.04], [-0.32, -0.1]), rH: [0.3, 0.0, -0.3], rE: [0.9, -0.5, 0.6], lH: [-0.5, 0.4, -0.45], lE: [-0.5, 0.5, 0.2] },
  dribbleProtectLow: { lean: 24, twist: -25, hp: 10, ...stance(0.5, [0.32, 0.04], [-0.32, -0.1]), rH: [0.3, -0.2, -0.34], rE: [0.9, -0.5, 0.6], lH: [-0.5, 0.4, -0.45], lE: [-0.5, 0.5, 0.2] },
  // running dribble (speed dribble): ball pushed ahead
  dribbleRun: { lean: 22, hp: 10, ...stance(0.6, [0.14, 0.14], [-0.14, -0.3]), rH: [0.28, 0.1, -0.48], rE: [0.9, -0.5, 0.5], lH: [-0.5, 0.0, 0.1], lE: [-0.8, -0.3, 0.8] },
  dribbleRunLow: { lean: 22, hp: 10, ...stance(0.6, [0.14, 0.14], [-0.14, -0.3]), rH: [0.28, -0.14, -0.58], rE: [0.9, -0.5, 0.5], lH: [-0.5, 0.0, 0.1], lE: [-0.8, -0.3, 0.8] },
  // between two dribbles in a crossover: ball low and out in front
  crossMid: { lean: 20, hp: 8, ...stance(0.54, [0.26, 0.0], [-0.26, -0.08]), rH: [0.12, -0.12, -0.48], rE: [0.6, -0.8, 0.4], lH: [-0.12, -0.12, -0.48], lE: [-0.6, -0.8, 0.4] },
  // stationary: ball behind the back / between legs would be here (not used); ball low "pound" dribble with both knees bent
  dribbleStand: { lean: 14, hp: 8, ...stance(0.6, [0.2, -0.02], [-0.2, 0.0]), rH: [0.26, 0.08, -0.4], rE: [0.9, -0.5, 0.5], lH: [-0.4, 0.3, -0.34], lE: [-0.8, 0.1, 0.5] },
  dribbleStandLow: { lean: 14, hp: 8, ...stance(0.6, [0.2, -0.02], [-0.2, 0.0]), rH: [0.26, -0.18, -0.44], rE: [0.9, -0.5, 0.5], lH: [-0.4, 0.3, -0.34], lE: [-0.8, 0.1, 0.5] },

  // ---------------------------------------------------------------- passing and catching
  chestPass: { lean: 14, ...stance(0.6, [0.17, -0.34], [-0.2, 0.08]), ...ballTwo(0, 0.28, -0.6, [0.8, -0.5, 0.2], [-0.8, -0.5, 0.2]) },
  bouncePass: { lean: 24, ...stance(0.58, [0.17, -0.38], [-0.2, 0.1]), ...ballTwo(0, -0.06, -0.58, [0.8, -0.5, 0.2], [-0.8, -0.5, 0.2]) },
  overheadPass: { lean: 10, hp: 8, ...stance(0.62, [0.17, -0.3], [-0.2, 0.1]), ...ballTwo(0, 0.82, -0.36, [0.9, 0.2, 0.2], [-0.9, 0.2, 0.2]) },
  // hands out as a target: "show me your hands"
  catchReady: { lean: 10, hp: 6, ...stance(0.58, [0.22, -0.06], [-0.22, 0.04]), rH: [0.15, 0.4, -0.52], rE: [0.8, -0.6, 0.3], lH: [-0.15, 0.4, -0.52], lE: [-0.8, -0.6, 0.3] },
  // hands high as a target (for an overhead or lob pass)
  catchHigh: { lean: 2, hp: 14, ...stance(0.6, [0.2, -0.04], [-0.2, 0.04]), rH: [0.14, 0.84, -0.22], rE: [0.8, 0.2, 0.3], lH: [-0.14, 0.84, -0.22], lE: [-0.8, 0.2, 0.3] },
  // target low for a bounce pass, a "basket" with two hands
  catchLow: { lean: 20, hp: 8, ...stance(0.54, [0.24, -0.08], [-0.24, 0.06]), rH: [0.15, 0.0, -0.44], rE: [0.8, -0.8, 0.3], lH: [-0.15, 0.0, -0.44], lE: [-0.8, -0.8, 0.3] },

  // ---------------------------------------------------------------- shooting (BEEF: Balance, Eyes, Elbow, Follow-through)
  // set point: feet shoulder-width, shooting-side foot a little ahead, ball at the forehead, elbow under the ball, guide hand on the side
  shootSet: {
    lean: 4, hp: 20, ...stance(0.58, [0.14, -0.14], [-0.14, 0.02]),
    rH: [0.19, 0.5, -0.3], rE: [0.2, -1, 0.5], lH: [0.045, 0.6, -0.3], lE: [-0.7, -1, 0.35],   // guide hand flat on the side of the ball
  },
  // the dip: knees bend, ball drops to the chest pocket before it rises (rhythm)
  shootDip: {
    lean: 12, hp: 14, ...stance(0.5, [0.14, -0.14], [-0.14, 0.02]),
    rH: [0.17, 0.2, -0.25], rE: [0.3, -1, 0.3], lH: [0.025, 0.3, -0.25], lE: [-0.7, -1, 0.3],
  },
  // release: legs straighten, arm extends up toward the rim, wrist snaps, guide hand falls away
  shootRelease: {
    lean: -2, hp: 28, lift: 0.08, ...stance(0.7, [0.14, -0.1], [-0.14, 0.02]),
    rH: [0.17, 0.88, -0.26], rE: [0.9, 0.0, 0.5], lH: [-0.32, 0.55, -0.2], lE: [-0.8, -0.5, 0.4],
  },
  // follow-through: arm stays up, wrist floppy, "hand in the cookie jar"
  shootFollow: {
    lean: 6, hp: 24, ...stance(0.66, [0.14, -0.12], [-0.14, 0.02]),
    rH: [0.17, 0.82, -0.4], rE: [0.9, 0.0, 0.5], lH: [-0.3, 0.2, -0.2], lE: [-0.8, -0.8, 0.4],
  },
  // jump shot: released at the top of the jump
  jumpShot: {
    lean: -2, hp: 28, lift: 0.34,
    rA: [0.12, -0.46, -0.04], lA: [-0.12, -0.46, 0.0], rK: [0.2, 0.1, -1], lK: [-0.2, 0.1, -1],
    rH: [0.17, 0.88, -0.26], rE: [0.9, 0.0, 0.5], lH: [-0.32, 0.55, -0.2], lE: [-0.8, -0.5, 0.4],
  },
  // free throw: deep, calm set with a slightly lower ball and a bent knee
  freeThrowSet: {
    lean: 6, hp: 22, ...stance(0.56, [0.12, -0.14], [-0.14, 0.02]),
    rH: [0.18, 0.46, -0.3], rE: [0.2, -1, 0.5], lH: [-0.1, 0.54, -0.3], lE: [-0.6, -1, 0.5],
  },

  // ---------------------------------------------------------------- layup (right-hand: the last step is the LEFT foot)
  layupGather: { lean: 14, hp: 14, ...stance(0.6, [0.12, -0.34], [-0.14, 0.2]), ...ballTwo(0.08, 0.2, -0.3) },
  // step 1 (right foot, long): ball gathered at the right hip
  layupStep1: { lean: 16, hp: 18, ...stance(0.62, [0.1, -0.5], [-0.12, 0.3]), ...ballTwo(0.1, 0.2, -0.32) },
  // step 2 (left foot) pushes off; right knee drives up, ball lifts to the right shoulder
  layupDrive: {
    lean: 4, hp: 28, lift: 0.28,
    rA: [0.1, -0.28, -0.36], lA: [-0.1, -0.66, 0.08], rK: [0.2, 0.3, -1], lK: [-0.1, 0, -1],
    rH: [0.2, 0.62, -0.22], rE: [0.6, 0.1, 0.8], lH: [-0.15, 0.5, -0.2], lE: [-0.8, -0.5, 0.4],
  },
  // release: right arm stretched up and forward to lay the ball on the board
  layupRelease: {
    lean: -6, hp: 30, lift: 0.36,
    rA: [0.1, -0.28, -0.38], lA: [-0.1, -0.6, 0.12], rK: [0.2, 0.3, -1], lK: [-0.1, 0, -1],
    rH: [0.16, 0.9, -0.14], rE: [0.9, 0.2, 0.5], lH: [-0.4, 0.4, -0.15], lE: [-0.9, -0.3, 0.3],
  },
  layupLand: { lean: 14, hp: 16, ...stance(0.6, [0.2, -0.1], [-0.2, 0.08]), rH: [0.3, 0.3, -0.3], rE: [0.9, -0.3, 0.4], lH: [-0.3, 0.3, -0.3], lE: [-0.9, -0.3, 0.4] },

  // ---------------------------------------------------------------- footwork
  // jump stop: land on two feet at the same time, low, ball held tight
  jumpStop: { lean: 14, hp: 12, ...stance(0.52, [0.24, -0.04], [-0.24, 0.04]), ...ballTwo(0.0, 0.14, -0.3, OUT_R, OUT_L) },
  // running with the ball held (used to show too many steps)
  carryRun: { lean: 14, hp: 8, ...stance(0.62, [0.12, 0.22], [-0.12, -0.34]), ...ballTwo(0.0, 0.22, -0.32, OUT_R, OUT_L) },
  carryRunB: { lean: 14, hp: 8, ...stance(0.62, [0.12, -0.34], [-0.12, 0.22]), ...ballTwo(0.0, 0.22, -0.32, OUT_R, OUT_L) },
  // a pivot: left (pivot) foot stays, the right foot steps around
  pivotOut: { lean: 14, hp: 10, ...stance(0.54, [0.26, 0.08], [-0.16, -0.06]), ...ballTwo(0.08, 0.16, -0.3, OUT_R, OUT_L) },

  // ---------------------------------------------------------------- defence
  // stance: low, wide, one foot a little ahead, hands out and active, head between ball and basket
  defStance: { lean: 16, hp: 12, ...stance(0.5, [0.3, -0.08], [-0.3, 0.06]), rH: [0.55, 0.26, -0.28], rE: [1, -0.5, 0.4], lH: [-0.55, 0.26, -0.28], lE: [-1, -0.5, 0.4] },
  defStanceUp: { lean: 14, hp: 12, ...stance(0.5, [0.3, -0.08], [-0.3, 0.06]), rH: [0.46, 0.64, -0.2], rE: [1, 0.2, 0.4], lH: [-0.5, 0.02, -0.34], lE: [-1, -0.6, 0.3] },
  defSlideR: { lean: 16, hp: 12, ...stance(0.5, [0.52, 0.0], [-0.08, 0.04]), rH: [0.55, 0.26, -0.28], rE: [1, -0.5, 0.4], lH: [-0.55, 0.26, -0.28], lE: [-1, -0.5, 0.4] },
  defSlideL: { lean: 16, hp: 12, ...stance(0.5, [0.08, 0.04], [-0.52, 0.0]), rH: [0.55, 0.26, -0.28], rE: [1, -0.5, 0.4], lH: [-0.55, 0.26, -0.28], lE: [-1, -0.5, 0.4] },
  // closeout: sprint, then chop the feet and raise a hand to the shooter
  closeoutRun: { lean: 20, hp: 10, ...stance(0.58, [0.14, 0.16], [-0.14, -0.34]), rH: [0.4, 0.5, -0.4], rE: [1, 0.3, 0.3], lH: [-0.5, 0.0, 0.1], lE: [-1, -0.3, 0.8] },
  closeoutHand: { lean: 12, hp: 14, ...stance(0.52, [0.28, -0.04], [-0.28, 0.06]), rH: [0.18, 0.92, -0.14], rE: [1, 0.3, 0.3], lH: [-0.5, 0.2, -0.34], lE: [-1, -0.5, 0.3] },
  // help defence: "I see both": one arm toward the ball, one toward my player
  helpStance: { lean: 12, hp: 10, ...stance(0.52, [0.3, -0.04], [-0.3, 0.04]), rH: [0.6, 0.3, -0.3], rE: [1, -0.4, 0.4], lH: [-0.5, 0.36, -0.46], lE: [-1, -0.4, 0.4], twist: 8 },
  // box out: back to the basket, wide low base, arms up and bent, bottom back
  boxOut: { lean: 10, twist: 0, hp: -4, ...stance(0.5, [0.34, 0.1], [-0.34, 0.1]), rH: [0.46, 0.46, -0.1], rE: [1, 0.1, 0.5], lH: [-0.46, 0.46, -0.1], lE: [-1, 0.1, 0.5] },
  // rebound jump: both arms reaching up
  reboundJump: { lean: -4, hp: 34, lift: 0.3, rA: [0.14, -0.5, 0.0], lA: [-0.14, -0.5, 0.02], rK: [0.2, 0.1, -1], lK: [-0.2, 0.1, -1], rH: [0.16, 0.92, -0.1], rE: [1, 0.1, 0.4], lH: [-0.16, 0.92, -0.1], lE: [-1, 0.1, 0.4] },
  // the contest: one long arm up
  blockJump: { lean: 0, hp: 28, lift: 0.26, rA: [0.14, -0.5, 0.0], lA: [-0.14, -0.52, 0.04], rK: [0.2, 0.1, -1], lK: [-0.2, 0.1, -1], rH: [0.14, 0.92, -0.12], rE: [1, 0.1, 0.4], lH: [-0.4, 0.2, -0.3], lE: [-1, -0.5, 0.4] },

  // ---------------------------------------------------------------- rules and referee
  // illegal push: both arms straight out into the other player
  pushFoul: { lean: 18, hp: 6, ...stance(0.58, [0.2, -0.2], [-0.2, 0.1]), rH: [0.2, 0.34, -0.54], rE: [1, 0, 0.3], lH: [-0.2, 0.34, -0.54], lE: [-1, 0, 0.3] },
  // the one who got pushed: rocked back, arms flung out
  pushed: { lean: -18, tilt: 4, hp: 24, ...stance(0.64, [0.2, 0.12], [-0.2, -0.08]), rH: [0.55, 0.45, 0.2], rE: [1, 0.4, 0.2], lH: [-0.55, 0.3, 0.2], lE: [-1, 0.2, 0.2] },
  // holding foul: arm hooked onto the other player
  holdFoul: { lean: 16, ...stance(0.54, [0.26, -0.1], [-0.26, 0.08]), rH: [0.1, 0.25, -0.5], rE: [0.3, -1, 0.3], lH: [-0.5, 0.3, -0.28], lE: [-1, -0.5, 0.3] },
  // referee: fist up = stop the clock, a foul has happened
  refFoul: { ru: [0.15, 1, 0], rf: [0.05, 1, 0], lu: [-0.2, -1, 0.05], lf: [-0.1, -0.8, -0.5] },
  // referee: both arms up and out = three points (or a "count" signal)
  refThree: { ru: [0.3, 1, 0], rf: [0.2, 1, 0], lu: [-0.3, 1, 0], lf: [-0.2, 1, 0] },
  // referee: one arm out to the side = point to the team getting the ball
  refPoint: { ru: [1, 0.05, 0], rf: [1, 0.05, -0.1], lu: [-0.2, -1, 0.05], lf: [-0.1, -0.8, -0.5] },
  // referee: rolling the fists = travelling
  refRoll: { rH: [0.12, 0.3, -0.38], rE: [0.8, -0.5, 0.4], lH: [-0.12, 0.3, -0.38], lE: [-0.8, -0.5, 0.4] },
  // referee: hands out flat = no basket / "safe"
  refSafe: { ru: [0.7, -0.4, -0.1], rf: [0.9, -0.2, -0.3], lu: [-0.7, -0.4, -0.1], lf: [-0.9, -0.2, -0.3] },


  // ---------------------------------------------------------------- V2: clear stepping poses
  // layup step 2: the LEFT foot has just landed ahead, the right foot trails and is about to swing up
  layupPlant: { lean: 12, hp: 20, ...stance(0.56, [0.12, 0.34], [-0.12, -0.16]), ...ballTwo(0.1, 0.26, -0.3) },
  // jump stop in the air: both feet off the floor, knees bent, ball held in two hands
  jumpStopAir: { lean: 10, hp: 10, lift: 0.16, rA: [0.2, -0.44, -0.04], lA: [-0.2, -0.44, 0.04], rK: [0.2, 0.1, -1], lK: [-0.2, 0.1, -1], ...ballTwo(0.0, 0.2, -0.32, OUT_R, OUT_L) },
  // stride (one-two) stop: left foot lands first, ahead
  strideA: { lean: 14, hp: 10, ...stance(0.6, [0.12, 0.3], [-0.12, -0.3]), ...ballTwo(0.0, 0.2, -0.32, OUT_R, OUT_L) },
  // stride stop: right foot lands second, both now planted (left is the pivot foot)
  strideB: { lean: 14, hp: 10, ...stance(0.52, [0.22, -0.12], [-0.2, -0.04]), ...ballTwo(0.0, 0.16, -0.3, OUT_R, OUT_L) },
  // split step: a tiny hop so both feet land at the same time, wide, knees bent, ready to push off either way
  splitStep: { lean: 14, hp: 10, lift: 0.07, rA: [0.26, -0.5, -0.04], lA: [-0.26, -0.5, 0.04], rK: [0.3, 0.1, -1], lK: [-0.3, 0.1, -1], rH: [0.3, 0.15, -0.42], rE: [1, -0.5, 0.4], lH: [-0.3, 0.15, -0.42], lE: [-1, -0.5, 0.4] },
  // slide, step 1: lead (left) foot out to the side, back foot still
  slideStep1: { lean: 16, hp: 12, ...stance(0.5, [0.27, 0.0], [-0.5, 0.0]), rH: [0.55, 0.26, -0.28], rE: [1, -0.5, 0.4], lH: [-0.55, 0.26, -0.28], lE: [-1, -0.5, 0.4] },
  // slide, step 2: the other foot follows, back to a wide stance
  slideStep2: { lean: 16, hp: 12, ...stance(0.5, [0.27, 0.0], [-0.27, 0.0]), rH: [0.55, 0.26, -0.28], rE: [1, -0.5, 0.4], lH: [-0.55, 0.26, -0.28], lE: [-1, -0.5, 0.4] },
  // closeout chop steps: tiny quick steps, one hand high (A and B are the two feet)
  chopA: { lean: 12, hp: 14, ...stance(0.5, [0.28, -0.12], [-0.28, 0.1]), rH: [0.18, 0.92, -0.14], rE: [1, 0.3, 0.3], lH: [-0.5, 0.2, -0.34], lE: [-1, -0.5, 0.3] },
  chopB: { lean: 12, hp: 14, ...stance(0.5, [0.28, 0.1], [-0.28, -0.12]), rH: [0.18, 0.92, -0.14], rE: [1, 0.3, 0.3], lH: [-0.5, 0.2, -0.34], lE: [-1, -0.5, 0.3] },
  // carioca / grapevine: step 1 = left foot crosses IN FRONT of the right
  cariocaF: { twist: 20, lean: 6, ...stance(0.58, [0.14, 0.04], [0.2, -0.3]), ...{ ru: [1, 0.05, 0], rf: [1, 0.05, 0], lu: [-1, 0.05, 0], lf: [-1, 0.05, 0] } },
  // carioca: step 3 = left foot crosses BEHIND the right
  cariocaB: { twist: -20, lean: 6, ...stance(0.58, [0.14, -0.04], [0.2, 0.3]), ...{ ru: [1, 0.05, 0], rf: [1, 0.05, 0], lu: [-1, 0.05, 0], lf: [-1, 0.05, 0] } },
  // carioca: step 2 = the right foot steps out to the side
  cariocaSide: { twist: 0, lean: 6, ...stance(0.58, [0.45, 0.0], [0.05, 0.0]), ...{ ru: [1, 0.05, 0], rf: [1, 0.05, 0], lu: [-1, 0.05, 0], lf: [-1, 0.05, 0] } },
  // backpedal: facing forward, small quick steps backwards, low
  backpedal: { lean: 10, hp: 10, ...stance(0.55, [0.16, 0.34], [-0.16, -0.14]), rH: [0.35, 0.2, -0.4], rE: [1, -0.5, 0.4], lH: [-0.35, 0.2, -0.4], lE: [-1, -0.5, 0.4] },
  // drop step: the back foot swings back and round, hips turn, ready to run the other way
  dropStep: { twist: 28, lean: 14, hp: 8, ...stance(0.52, [0.4, 0.36], [-0.2, -0.16]), rH: [0.55, 0.2, -0.2], rE: [1, -0.5, 0.4], lH: [-0.4, 0.3, -0.4], lE: [-1, -0.5, 0.4] },
  // jab step: a short, quick step of the right foot towards the hoop (ball by the hip)
  jabStep: { lean: 12, hp: 10, ...stance(0.54, [0.12, -0.46], [-0.16, 0.14]), ...ballTwo(0.08, 0.12, -0.36, OUT_R, OUT_L) },
  // one-leg balance (stork): left knee up, arms out
  stork: { lean: 0, hp: 6, rth: [0.05, -1, 0], rsh: [0, -1, 0.02], lth: [-0.05, -0.05, -1], lsh: [-0.05, -1, 0.1], ru: [1, 0.05, 0], rf: [1, 0.05, 0], lu: [-1, 0.05, 0], lf: [-1, 0.05, 0] },
  // rise onto the toes (calf raise), arms up
  calfRaise: { lift: 0.09, ru: [0.3, 1, 0], rf: [0.1, 1, 0], lu: [-0.3, 1, 0], lf: [-0.1, 1, 0] },
  // jump and stick the landing: both feet, knees over toes, arms forward, hold still
  landStick: { lean: 20, hp: 8, ...stance(0.46, [0.22, -0.02], [-0.22, 0.02], [0.3, 0.1, -1], [-0.3, 0.1, -1]), rH: [0.28, 0.3, -0.5], rE: [1, -0.5, 0.2], lH: [-0.28, 0.3, -0.5], lE: [-1, -0.5, 0.2] },
  // jump: explode up with arms up
  jumpUp: { lean: -2, hp: 18, lift: 0.3, rA: [0.12, -0.5, 0.02], lA: [-0.12, -0.5, 0.02], rK: [0.2, 0.1, -1], lK: [-0.2, 0.1, -1], ru: [0.2, 1, 0], rf: [0.1, 1, 0], lu: [-0.2, 1, 0], lf: [-0.1, 1, 0] },
  // skater hop: weight on the right leg, left leg swept behind, body leaning over the knee
  skater: { tilt: 8, lean: 22, hp: 8, rA: [0.14, -0.5, -0.04], lA: [0.12, -0.3, 0.5], rK: [0.2, 0.1, -1], lK: [-0.2, -0.4, -0.4], rH: [-0.2, 0.0, -0.4], rE: [0.2, -1, 0.3], lH: [0.35, 0.1, -0.25], lE: [-0.6, -1, 0.1] },
  skaterL: { tilt: -8, lean: 22, hp: 8, lA: [-0.14, -0.5, -0.04], rA: [-0.12, -0.3, 0.5], lK: [-0.2, 0.1, -1], rK: [0.2, -0.4, -0.4], lH: [0.2, 0.0, -0.4], lE: [-0.2, -1, 0.3], rH: [-0.35, 0.1, -0.25], rE: [0.6, -1, 0.1] },
  // pick the ball up from the floor with a squat (back straight), not by bending the back
  pickUp: { lean: 30, hp: 14, ...stance(0.34, [0.26, -0.12], [-0.26, -0.12], [0.4, 0.1, -1], [-0.4, 0.1, -1]), rH: [0.12, -0.5, -0.46], rE: [1, -0.5, 0.3], lH: [-0.12, -0.5, -0.46], lE: [-1, -0.5, 0.3] },
  // wall sit / chair squat: thighs flat, back straight, hands on knees
  chairSit: { lean: 2, hp: 6, ...stance(0.3, [0.18, -0.34], [-0.18, -0.34], [0.2, 0.1, -1], [-0.2, 0.1, -1]), rH: [0.14, 0.0, -0.4], rE: [1, -0.3, 0.3], lH: [-0.14, 0.0, -0.4], lE: [-1, -0.3, 0.3] },
  // box-out turn: after the pivot, back to the attacker, wide base
  boxTurn: { lean: 12, hp: 8, twist: 25, ...stance(0.52, [0.34, 0.1], [-0.3, -0.08]), rH: [0.5, 0.3, -0.2], rE: [1, 0, 0.4], lH: [-0.4, 0.1, -0.4], lE: [-1, -0.4, 0.4] },

  // ---------------------------------------------------------------- warm-up moves and general
  highKnee: { lean: -2, lift: 0.02, rth: [0.05, -0.15, -0.99], rsh: [0, -0.99, 0.05], lth: [-0.05, -0.99, 0.02], lsh: [0, -1, 0.02], ru: [0.3, -0.5, 0.8], rf: [0.05, 0.1, -1], lu: [-0.3, -0.5, -0.8], lf: [-0.05, 0.2, -1] },
  highKneeL: { lean: -2, lift: 0.02, lth: [-0.05, -0.15, -0.99], lsh: [0, -0.99, 0.05], rth: [0.05, -0.99, 0.02], rsh: [0, -1, 0.02], lu: [-0.3, -0.5, 0.8], lf: [-0.05, 0.1, -1], ru: [0.3, -0.5, -0.8], rf: [0.05, 0.2, -1] },
  jackOpen: { lift: 0.12, rth: [0.45, -0.89, 0], rsh: [0.1, -1, 0], lth: [-0.45, -0.89, 0], lsh: [-0.1, -1, 0], ru: [0.7, 0.7, 0], rf: [0.5, 0.85, 0], lu: [-0.7, 0.7, 0], lf: [-0.5, 0.85, 0] },
  armCircle: { ru: [0.2, 0.15, -1], rf: [0.2, 0.15, -1], lu: [-1, 0.1, 0], lf: [-1, 0.1, 0] },
  armsUp: { ru: [0.2, 1, 0], rf: [0.1, 1, 0], lu: [-0.2, 1, 0], lf: [-0.1, 1, 0] },
  armsSide: { ru: [1, 0.05, 0], rf: [1, 0.05, 0], lu: [-1, 0.05, 0], lf: [-1, 0.05, 0] },
  lungeWalk: { lean: 2, rth: [0.08, -0.45, -0.89], rsh: [0, -0.97, 0.25], lth: [-0.05, -0.85, 0.5], lsh: [0, -0.35, 0.94], ru: [0.2, 0.9, 0], rf: [0.1, 1, 0], lu: [-0.2, 0.9, 0], lf: [-0.1, 1, 0] },
  twistStretch: { twist: 40, rth: [0.3, -0.95, 0], rsh: [0.05, -1, 0], lth: [-0.3, -0.95, 0], lsh: [-0.05, -1, 0], ru: [1, 0.05, 0], rf: [1, 0.05, 0.1], lu: [-1, 0.05, 0], lf: [-1, 0.05, 0] },
  quadStretch: { rth: [0.05, -1, 0], rsh: [0, -1, 0], lth: [-0.05, -0.95, 0.1], lsh: [-0.05, 0.2, 0.98], ru: [0.35, -0.8, 0], rf: [0.1, -0.2, -0.9], lu: [-0.3, -0.8, 0.3], lf: [-0.05, -0.1, 0.99] },
  sitReach: { lean: 70, rth: [0.18, -0.97, 0], rsh: [0, -1, 0], lth: [-0.18, -0.97, 0], lsh: [0, -1, 0], ru: [0.15, -0.9, -0.4], rf: [0.05, -1, -0.1], lu: [-0.15, -0.9, -0.4], lf: [-0.05, -1, -0.1] },
  // shoulder stretch: right arm pulled across the chest
  armAcross: { ...FLAT, rH: [-0.3, 0.3, -0.3], rE: [0.2, -1, 0.5], lH: [0.08, 0.3, -0.3], lE: [-0.5, -0.5, 0.6] },
  // bodyweight squat, arms forward
  squat: { lean: 20, ...stance(0.42, [0.24, -0.12], [-0.24, -0.12]), rH: [0.2, 0.36, -0.5], rE: [1, -0.5, 0.2], lH: [-0.2, 0.36, -0.5], lE: [-1, -0.5, 0.2] },
  // calf / hip: long lunge forward with hands on the front knee
  lungeStretch: { lean: 12, ...stance(0.5, [0.1, -0.56], [-0.1, 0.34], [0.2, 0.1, -1], [-0.1, -0.8, 0.2]), rH: [0.3, 0.1, -0.3], rE: [1, -0.3, 0.3], lH: [-0.3, 0.1, -0.3], lE: [-1, -0.3, 0.3] },
  // parent feeding: ball held out low, ready to roll or toss
  feed: { lean: 8, hp: 6, ...stance(0.62, [0.17, -0.12], [-0.2, 0.02]), ...ballTwo(0, 0.12, -0.34, OUT_R, OUT_L) },
  celebrate: { lift: 0.1, rth: [0.2, -0.95, 0], rsh: [0.05, -1, 0], lth: [-0.2, -0.95, 0], lsh: [-0.05, -1, 0], ru: [0.4, 0.9, 0], rf: [0.2, 1, 0], lu: [-0.4, 0.9, 0], lf: [-0.2, 1, 0] },
  point: { ru: [0.15, -0.9, -0.1], rf: [0.05, -0.8, -0.5], lu: [-0.5, -0.1, -0.85], lf: [-0.3, 0.05, -0.95] },
  hands: { ru: [0.7, -0.6, 0.1], rf: [-0.5, -0.7, -0.3], lu: [-0.7, -0.6, 0.1], lf: [0.5, -0.7, -0.3] },
};

export const POSES = Object.fromEntries(Object.entries(RAW).map(([k, v]) => [k, bake(v)]));
