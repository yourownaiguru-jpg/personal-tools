// Named poses for a RIGHT-handed child. Directions are in the body frame: x = right, y = up, z = BACK (the child faces -z).
// Each pose only lists what differs from BASE_POSE (standing, arms relaxed at the sides).
// Stances are built with a leg solver: you give the ANKLE spots [x, z] (x right, z back) and the hip height above the ankle ("drop":
// 0.64 = legs straight, smaller = knees bent), so the feet land exactly where the footprints say and the knees bend the right amount.
// Key meanings are listed in rig.js (lean, twist, tilt, pel = hips yaw, rfy/lfy = foot yaw, rfp/lfp = foot pitch, rc/lc = fist, rro/lro = forearm roll).
import { legIK } from './rig.js';

const leg = (R, L, drop, rfy = 0, lfy = 0, extra = {}) => {
  const r = legIK(1, R, drop, rfy), l = legIK(-1, L, drop, lfy);
  return { rth: r.th, rsh: r.sh, lth: l.th, lsh: l.sh, rfy, lfy, ...extra };
};
// mirror a pose left <-> right (for a left-handed child, or the other leg)
const SW = { r: 'l', l: 'r' };
export function mirror(p) {
  const o = {};
  for (const [k, v] of Object.entries(p)) {
    const m = /^([rl])(u|f|th|sh|fy|fp|fr|c|ro)$/.exec(k);
    let nk = k, nv = v;
    if (m) { nk = SW[m[1]] + m[2]; }
    if (Array.isArray(v)) nv = [-v[0], v[1], v[2]];
    else if (['twist', 'tilt', 'pel', 'hy'].includes(k) || /^[rl](fy|fr|ro)$/.test(k)) nv = -v;
    o[nk] = nv;
  }
  return o;
}

// ---- stances (legs only)
export const ST = {
  together: leg([0.055, 0], [-0.055, 0], 0.636),
  parallel: leg([0.11, 0], [-0.11, 0], 0.632),
  walking: leg([0.1, -0.27], [-0.1, 0.27], 0.60),                   // ap seogi, right foot forward
  front: leg([0.11, -0.34], [-0.11, 0.40], 0.52, 0, 25),            // ap kubi, right foot forward
  horse: leg([0.25, 0], [-0.25, 0], 0.50),                           // juchum seogi
  back: leg([0.1, 0.22], [-0.1, -0.2], 0.54, -80, 0),               // dwit kubi, left foot forward, right foot back turned out
  fight: leg([0.13, 0.25], [-0.09, -0.25], 0.56, -50, -15),         // gyeorugi stance, left foot forward
  fightWide: leg([0.14, 0.32], [-0.1, -0.32], 0.53, -50, -15),
  fightStepL: leg([0.13, 0.20], [-0.09, -0.40], 0.54, -50, -15),   // lead foot slid forward
  fightStepR: leg([0.13, 0.04], [-0.09, -0.40], 0.54, -45, -15),   // back foot followed half way
};

// ---- arms
const A = {
  sides: { ru: [0.14, -1, 0.05], rf: [0.06, -1, -0.12], lu: [-0.14, -1, 0.05], lf: [-0.06, -1, -0.12], rc: 0.7, lc: 0.7 },
  open: { ru: [0.2, -1, 0.05], rf: [0.1, -1, -0.1], lu: [-0.2, -1, 0.05], lf: [-0.1, -1, -0.1], rc: 0.2, lc: 0.2 },
  junbi: { ru: [0.25, -0.9, -0.35], rf: [-0.5, -0.55, -0.65], lu: [-0.25, -0.9, -0.35], lf: [0.5, -0.55, -0.65], rc: 1, lc: 1 },
  chamber: { ru: [0.12, -0.85, 0.5], rf: [0.2, 0.05, -1], lu: [-0.12, -0.85, 0.5], lf: [-0.2, 0.05, -1], rc: 1, lc: 1, rro: 170, lro: -170 },
  guard: { ru: [0.35, -0.75, -0.5], rf: [-0.15, 0.85, -0.5], lu: [-0.3, -0.7, -0.65], lf: [0.2, 0.5, -0.85], rc: 1, lc: 1 },
  guardHigh: { ru: [0.4, -0.65, -0.5], rf: [-0.15, 0.9, -0.4], lu: [-0.35, -0.6, -0.6], lf: [0.15, 0.85, -0.5], rc: 1, lc: 1 },
  punchR: { ru: [0.12, -0.2, -0.97], rf: [0.03, -0.18, -0.98], lu: [-0.12, -0.85, 0.5], lf: [-0.2, 0.05, -1], rc: 1, lc: 1, rro: 0, lro: -170 },
  punchL: { lu: [-0.12, -0.2, -0.97], lf: [-0.03, -0.18, -0.98], ru: [0.12, -0.85, 0.5], rf: [0.2, 0.05, -1], rc: 1, lc: 1, lro: 0, rro: 170 },
  lowBlockR: { ru: [0.12, -0.75, -0.65], rf: [0.05, -0.8, -0.6], lu: [-0.3, -0.5, -0.8], lf: [0.5, 0.05, -0.85], rc: 1, lc: 1, rro: 0 },
  midBlockR: { ru: [0.6, -0.55, -0.55], rf: [0.05, 1, -0.1], lu: [-0.12, -0.85, 0.5], lf: [-0.2, 0.05, -1], rc: 1, lc: 1, lro: -170 },
  highBlockR: { ru: [0.15, 0.55, -0.82], rf: [-0.4, 0.8, -0.35], lu: [-0.12, -0.85, 0.5], lf: [-0.2, 0.05, -1], rc: 1, lc: 1, lro: -170 },
  hipHands: { ru: [0.55, -0.7, 0.1], rf: [-0.6, -0.65, -0.35], lu: [-0.55, -0.7, 0.1], lf: [0.6, -0.65, -0.35], rc: 0.4, lc: 0.4 },
  up: { ru: [0.2, 1, 0], rf: [0.1, 1, 0], lu: [-0.2, 1, 0], lf: [-0.1, 1, 0], rc: 0.1, lc: 0.1 },
  out: { ru: [1, 0.05, 0], rf: [1, 0.05, 0], lu: [-1, 0.05, 0], lf: [-1, 0.05, 0], rc: 0.1, lc: 0.1 },
  hold: { ru: [0.3, -0.55, -0.7], rf: [-0.35, 0.05, -0.95], lu: [-0.3, -0.55, -0.7], lf: [0.35, 0.05, -0.95], rc: 0.3, lc: 0.3 }, // holding a shield
};
export const ARMS = A;
const P = (legs, arms, extra = {}) => ({ ...legs, ...arms, ...extra });

export const POSES = {
  stand: {},
  relaxed: P(ST.parallel, A.open),
  attention: P(ST.together, A.sides),                        // charyeot
  junbi: P(ST.parallel, A.junbi, { lean: 4 }),                // ready stance with fists low in front
  bow: P(ST.together, A.sides, { lean: 32, hp: -20 }),
  bowHalf: P(ST.together, A.sides, { lean: 14 }),
  fistUp: P(ST.together, { ...A.sides, ru: [0.2, -0.2, -0.95], rf: [-0.5, 0.75, -0.5], lu: [-0.12, -0.85, 0.5], lf: [-0.2, 0.05, -1] }),

  // stances
  walkR: P(ST.walking, A.guard, { lean: 3 }),
  walkRsides: P(ST.walking, A.sides),
  frontR: P(ST.front, A.punchR, { lean: 4 }),
  frontRsides: P(ST.front, A.sides, { lean: 4 }),
  horseFists: P(ST.horse, A.chamber),
  horseSides: P(ST.horse, A.sides),
  horsePunchR: P(ST.horse, A.punchR),
  horsePunchL: P(ST.horse, A.punchL),
  backL: P(ST.back, A.guard, { twist: -30, pel: -25 }),
  backBlock: P(ST.back, { ...A.midBlockR, ru: [0.5, -0.5, -0.6] }, { twist: -25, pel: -25 }),
  fight: P(ST.fight, A.guard, { lean: 6, twist: -38 }),
  fightWide: P(ST.fightWide, A.guard, { lean: 6, twist: -38 }),
  fightStepL: P(ST.fightStepL, A.guard, { lean: 8, twist: -38 }),
  fightStepR: P(ST.fightStepR, A.guard, { lean: 8, twist: -38 }),
  fightHigh: P(ST.fight, A.guardHigh, { lean: 6, twist: -38, lift: 0.05 }),

  // punches and blocks
  punchChamber: P(ST.front, A.chamber, { lean: 2 }),
  punchR: P(ST.front, A.punchR, { lean: 4, twist: 10 }),
  punchL: P(ST.front, A.punchL, { lean: 4, twist: -10 }),
  lowBlock: P(ST.front, A.lowBlockR, { lean: 10, twist: 8 }),
  lowBlockPrep: P(ST.front, { ru: [0.1, 0.2, -0.95], rf: [-0.9, 0.2, -0.2], lu: [-0.12, -0.85, 0.5], lf: [-0.2, 0.05, -1], rc: 1, lc: 1, lro: -170 }, { twist: -20 }),
  midBlockPrep: P(ST.front, { ru: [0.1, -0.2, -0.97], rf: [-0.15, -0.1, -0.98], lu: [-0.12, -0.85, 0.5], lf: [-0.2, 0.05, -1], rc: 1, lc: 1, lro: -170 }, { twist: -12 }),
  midBlock: P(ST.front, A.midBlockR, { twist: 6 }),
  highBlockPrep: P(ST.front, { ru: [0.05, -0.2, -0.97], rf: [-0.5, -0.2, -0.85], lu: [-0.12, -0.85, 0.5], lf: [-0.2, 0.05, -1], rc: 1, lc: 1, lro: -170 }, { twist: -12 }),
  highBlock: P(ST.front, A.highBlockR, { twist: 6, hp: 8 }),

  // warm-up and fitness
  armCircle: P(ST.parallel, { ru: [0.2, 0.1, -1], rf: [0.2, 0.1, -1], lu: [-1, 0.1, 0], lf: [-1, 0.1, 0], rc: 0.1, lc: 0.1 }),
  armsUp: P(ST.parallel, A.up),
  armsOut: P(ST.parallel, A.out),
  highKnee: P({ rth: [0.05, -0.1, -0.99], rsh: [0, -0.99, 0.1], lth: [-0.05, -1, 0.02], lsh: [0, -1, 0.02] }, { ru: [0.3, -0.5, 0.8], rf: [0.05, 0.1, -1], lu: [-0.3, -0.5, -0.8], lf: [-0.05, 0.2, -1], rc: 0.5, lc: 0.5, lean: -2, lift: 0.02 }),
  highKneeL: P({ lth: [-0.05, -0.1, -0.99], lsh: [0, -0.99, 0.1], rth: [0.05, -1, 0.02], rsh: [0, -1, 0.02] }, { lu: [-0.3, -0.5, 0.8], lf: [-0.05, 0.1, -1], ru: [0.3, -0.5, -0.8], rf: [0.05, 0.2, -1], rc: 0.5, lc: 0.5, lean: -2, lift: 0.02 }),
  jackOpen: P({ rth: [0.45, -0.89, 0], rsh: [0.1, -1, 0], lth: [-0.45, -0.89, 0], lsh: [-0.1, -1, 0] }, { ...A.up, ru: [0.7, 0.7, 0], rf: [0.5, 0.85, 0], lu: [-0.7, 0.7, 0], lf: [-0.5, 0.85, 0], lift: 0.12 }),
  twistStretch: P(ST.parallel, { ...A.out, rf: [1, 0.05, 0.1] }, { twist: 40 }),
  squat: P(leg([0.17, 0], [-0.17, 0], 0.4), { ru: [0.25, -0.5, -0.8], rf: [-0.1, 0.1, -1], lu: [-0.25, -0.5, -0.8], lf: [0.1, 0.1, -1], rc: 0.3, lc: 0.3 }, { lean: 12 }),
  forwardFold: P(ST.parallel, { ru: [0.1, -1, -0.2], rf: [0.05, -1, -0.15], lu: [-0.1, -1, -0.2], lf: [-0.05, -1, -0.15], rc: 0.2, lc: 0.2 }, { lean: 75, hp: 20 }),
  quadStretch: { ...ST.parallel, lth: [-0.05, -0.95, 0.1], lsh: [-0.05, 0.2, 0.98], ru: [0.2, -0.9, -0.1], rf: [0.1, -0.5, -0.8], lu: [-0.3, -0.8, 0.3], lf: [-0.05, -0.2, 0.98], rc: 0.3, lc: 0.3 },
  lungeStretch: P(leg([0.1, -0.4], [-0.1, 0.45], 0.45, 0, 10), { ru: [0.2, -0.6, -0.7], rf: [0.05, -0.7, -0.7], lu: [-0.2, -0.6, -0.7], lf: [-0.05, -0.7, -0.7], rc: 0.2, lc: 0.2 }, { lean: 6 }),

  // kicks: the kicking leg is the right leg, the left foot is planted (standing leg drawn with the solver)
  kickStand: P(leg([0.09, 0], [-0.09, 0], 0.62), A.guard, { lean: 4 }),
  // ap chagi (front kick)
  apChamber: P({ ...leg([0.09, 0], [-0.09, 0], 0.62), rth: [0.05, 0.12, -0.99], rsh: [0.0, -0.96, 0.28], rfp: 30 }, A.guard, { lean: -4, twist: -25 }),
  apKick: P({ ...leg([0.09, 0], [-0.09, 0], 0.62), rth: [0.06, 0.2, -0.98], rsh: [0.06, 0.3, -0.95], rfp: 40 }, { ...A.guard, ru: [0.55, -0.6, -0.2], lu: [-0.6, -0.4, 0.3] }, { lean: -10, twist: -15 }),
  apKickLow: P({ ...leg([0.09, 0], [-0.09, 0], 0.62), rth: [0.06, -0.35, -0.93], rsh: [0.06, -0.15, -0.99], rfp: 40 }, A.guard, { lean: -2, twist: -20 }),
  // dollyeo chagi (roundhouse): the standing foot pivots, hips turn, the leg swings across
  dollyeoChamber: P({ ...leg([0.09, 0], [-0.09, 0], 0.62, 0, 25), rth: [0.5, 0.1, -0.86], rsh: [0.1, -0.95, 0.3], rfp: -40 }, A.guard, { lean: 2, twist: -10, pel: 35 }),
  dollyeoKick: P({ ...leg([0.09, 0], [-0.09, 0], 0.62, 0, 10), rth: [0.97, 0.2, -0.1], rsh: [0.97, 0.18, -0.15], rfp: -55 }, { ...A.guard, ru: [0.6, -0.5, 0.2], lu: [-0.5, -0.5, -0.1] }, { lean: -4, tilt: -10, twist: 0, pel: 90, hy: -60 }),
  // yeop chagi (side kick): the body turns side-on, the blade of the foot strikes
  yeopChamber: P({ ...leg([0.09, 0], [-0.09, 0], 0.62, 0, 90), rth: [0.15, 0.1, -0.98], rsh: [0.15, -0.95, 0.25], rfp: 25, rfr: -60 }, A.guard, { lean: 4, twist: -10, pel: -40 }),
  yeopKick: P({ ...leg([0.09, 0], [-0.09, 0], 0.62, 0, 90), rth: [0.0, 0.2, -0.98], rsh: [0.0, 0.25, -0.97], rfp: 20, rfr: -90 }, { ...A.guard, ru: [0.8, -0.3, 0.2], lu: [-0.9, 0.1, 0.1] }, { lean: 0, tilt: 22, twist: -10, pel: -70, hy: 60 }),
  // naeryeo chagi (axe kick): leg up, then the heel comes down
  axeUp: P({ ...leg([0.09, 0], [-0.09, 0], 0.62), rth: [0.05, 0.75, -0.65], rsh: [0.05, 0.85, -0.5], rfp: 20 }, { ...A.guard, ru: [0.5, -0.4, -0.3] }, { lean: -14, twist: -10 }),
  axeDown: P({ ...leg([0.09, 0], [-0.09, 0], 0.62), rth: [0.05, 0.1, -0.99], rsh: [0.05, -0.9, -0.4], rfp: 20 }, { ...A.guard }, { lean: 8, twist: -10 }),
  // dwi chagi (back kick): look over the shoulder, turn away, drive the heel back
  backSpin: P({ ...leg([0.09, 0], [-0.09, 0], 0.62, 0, 10), rth: [0.0, -0.1, 0.99], rsh: [0.0, -0.1, 0.99], rfp: 35 }, A.guard, { lean: 25, twist: 40, hy: 70, hp: -5 }),
  backChamber: P({ ...leg([0.09, 0], [-0.09, 0], 0.60, 0, 10), rth: [0.1, -0.1, -0.99], rsh: [0.05, -0.9, 0.4], rfp: 35 }, A.guard, { lean: 20, twist: 35, hy: 70 }),

  // holders (partner)
  holdShield: P(leg([0.12, 0.1], [-0.12, -0.12], 0.58, 0, 0), A.hold, { lean: 4 }),
  holdPads: P(leg([0.13, 0.2], [-0.1, -0.2], 0.56, -30, -20), { ru: [0.4, -0.5, -0.75], rf: [-0.1, 0.5, -0.9], lu: [-0.4, -0.5, -0.75], lf: [0.1, 0.5, -0.9], rc: 0.3, lc: 0.3 }, { lean: 6 }),
  holdPadHigh: P(leg([0.13, 0.2], [-0.1, -0.2], 0.56, -30, -20), { ru: [0.5, 0.3, -0.8], rf: [-0.1, 0.95, -0.3], lu: [-0.4, -0.5, -0.75], lf: [0.1, 0.5, -0.9], rc: 0.3, lc: 0.3 }, { lean: 6 }),
  holdLowShield: P(leg([0.12, 0.1], [-0.12, -0.12], 0.56, 0, 0), { ru: [0.3, -0.6, -0.7], rf: [-0.2, -0.3, -0.95], lu: [-0.3, -0.6, -0.7], lf: [0.2, -0.3, -0.95], rc: 0.3, lc: 0.3 }, { lean: 6 }),
  coach: P(ST.parallel, { ru: [0.6, -0.4, -0.65], rf: [-0.2, 0.6, -0.75], lu: [-0.2, -0.9, 0.0], lf: [-0.05, -1, -0.1], rc: 0.3, lc: 0.3 }),
  celebrate: P({ rth: [0.2, -0.95, 0], rsh: [0.05, -1, 0], lth: [-0.2, -0.95, 0], lsh: [-0.05, -1, 0] }, { ru: [0.4, 0.9, 0], rf: [0.2, 1, 0], lu: [-0.4, 0.9, 0], lf: [-0.2, 1, 0], rc: 1, lc: 1 }, { lift: 0.1 }),
  sitCross: P({ rth: [0.4, -0.2, -0.9], rsh: [-0.5, -0.3, 0.8], lth: [-0.4, -0.2, -0.9], lsh: [0.5, -0.3, 0.8] }, { ...A.hipHands }, { lift: 0 }),
};

// the same moves with the other foot forward
for (const n of ['walkR', 'frontR', 'lowBlock', 'midBlock', 'highBlock', 'punchR', 'punchChamber']) POSES[n.replace(/R$/, '') + 'Left' + (n.endsWith('R') ? '' : '')] = mirror(POSES[n]);
POSES.walkL = POSES.walkLeft; POSES.frontL = POSES.frontLeft; POSES.lowBlockL = POSES.lowBlockLeft; POSES.punchLf = POSES.punchLeft;
POSES.midBlockL = POSES.midBlockLeft; POSES.highBlockL = POSES.highBlockLeft;
